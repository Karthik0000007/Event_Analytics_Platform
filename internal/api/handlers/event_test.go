package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/Karthik0000007/Event_Analytics_Platform/internal/logging"
)

// fakePublisher records what the handler publishes, so no Kafka is needed.
type fakePublisher struct {
	err       error
	published []EventRequest
}

func (f *fakePublisher) Publish(_ context.Context, _ string, event any) error {
	if f.err != nil {
		return f.err
	}
	f.published = append(f.published, event.(EventRequest))
	return nil
}

const validID = "550e8400-e29b-41d4-a716-446655440000"

func postEvent(t *testing.T, pub Publisher, body string) *httptest.ResponseRecorder {
	t.Helper()
	h := HandleEvent(pub, logging.NewWriter("test", io.Discard))
	req := httptest.NewRequest(http.MethodPost, "/v1/events", strings.NewReader(body))
	rec := httptest.NewRecorder()
	h(rec, req)
	return rec
}

func TestHandleEvent_Validation(t *testing.T) {
	ev := func(typ string) string { return `{"event_id":"` + validID + `","event_type":"` + typ + `"}` }
	tests := []struct {
		name       string
		body       string
		wantStatus int
		wantError  string
		wantCode   string
	}{
		{"valid event", `{"event_id":"` + validID + `","event_type":"click","payload":{"page":"/"}}`, http.StatusAccepted, "", ""},
		{"valid without payload", ev("click"), http.StatusAccepted, "", ""},
		{"Japanese event_type", ev("購入"), http.StatusAccepted, "", ""},
		{"invalid JSON", `{"event_id":`, http.StatusBadRequest, "valid JSON", CodeInvalidJSON},
		{"not an object", `[1,2,3]`, http.StatusBadRequest, "valid JSON", CodeInvalidJSON},
		{"two JSON objects", ev("a") + `{}`, http.StatusBadRequest, "single JSON object", CodeMultipleJSONValues},
		{"missing event_id", `{"event_type":"click"}`, http.StatusBadRequest, "event_id is required", CodeEventIDRequired},
		{"event_id not a UUID", `{"event_id":"abc","event_type":"click"}`, http.StatusBadRequest, "UUID", CodeEventIDInvalid},
		{"missing event_type", `{"event_id":"` + validID + `"}`, http.StatusBadRequest, "event_type is required", CodeEventTypeRequired},
		{"blank event_type", ev("   "), http.StatusBadRequest, "event_type is required", CodeEventTypeRequired},
		{"full-width space event_type", ev("\u3000"), http.StatusBadRequest, "event_type is required", CodeEventTypeRequired},
		{"event_type 64 chars", ev(strings.Repeat("a", 64)), http.StatusAccepted, "", ""},
		{"event_type 64 Japanese chars", ev(strings.Repeat("購", 64)), http.StatusAccepted, "", ""},
		{"event_type 65 chars", ev(strings.Repeat("a", 65)), http.StatusBadRequest, "at most 64", CodeEventTypeTooLong},
		{"event_type 65 Japanese chars", ev(strings.Repeat("購", 65)), http.StatusBadRequest, "at most 64", CodeEventTypeTooLong},
		{"Shift_JIS body", `{"event_id":"` + validID + `","event_type":"` + "\x8dw\x93\xfc" + `"}`, http.StatusBadRequest, "UTF-8", CodeBodyNotUTF8},
		{"body over 64 KB", `{"event_id":"` + validID + `","event_type":"big","payload":"` + strings.Repeat("x", MaxBodyBytes) + `"}`, http.StatusRequestEntityTooLarge, "64 KB", CodeBodyTooLarge},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			pub := &fakePublisher{}
			rec := postEvent(t, pub, tc.body)

			if rec.Code != tc.wantStatus {
				t.Fatalf("status: want %d, got %d (body %s)", tc.wantStatus, rec.Code, rec.Body.String())
			}
			if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
				t.Errorf("Content-Type: want application/json, got %q", ct)
			}

			var resp map[string]string
			if err := json.Unmarshal(rec.Body.Bytes(), &resp); err != nil {
				t.Fatalf("response is not JSON: %v", err)
			}

			if tc.wantError == "" {
				if resp["event_id"] != validID || len(pub.published) != 1 {
					t.Errorf("expected event %s published once, got resp=%v published=%d", validID, resp, len(pub.published))
				}
				return
			}
			if !strings.Contains(resp["error"], tc.wantError) {
				t.Errorf("error: want it to contain %q, got %q", tc.wantError, resp["error"])
			}
			if resp["code"] != tc.wantCode {
				t.Errorf("code: want %q, got %q", tc.wantCode, resp["code"])
			}
			if len(pub.published) != 0 {
				t.Error("invalid input must not be published")
			}
		})
	}
}

func TestHandleEvent_NormalizesEventType(t *testing.T) {
	tests := []struct{ in, want string }{
		{"ｃｌｉｃｋ", "click"},  // full-width Latin
		{"ｸﾘｯｸ", "クリック"},    // half-width katakana
		{"\u3000購入 ", "購入"}, // surrounding full-width and ASCII spaces
	}
	for _, tc := range tests {
		pub := &fakePublisher{}
		rec := postEvent(t, pub, `{"event_id":"`+validID+`","event_type":"`+tc.in+`"}`)
		if rec.Code != http.StatusAccepted || len(pub.published) != 1 {
			t.Fatalf("%q: expected 202 and one publish, got %d (%s)", tc.in, rec.Code, rec.Body.String())
		}
		if got := pub.published[0].Type; got != tc.want {
			t.Errorf("%q: published type %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestHandleEvent_JapanesePayloadPublishedUnchanged(t *testing.T) {
	payload := `{"商品":"抹茶ラテ","店舗":"渋谷"}`
	pub := &fakePublisher{}
	req := httptest.NewRequest(http.MethodPost, "/v1/events",
		strings.NewReader(`{"event_id":"`+validID+`","event_type":"購入","payload":`+payload+`}`))
	req.Header.Set("Content-Type", "application/json; charset=utf-8")
	rec := httptest.NewRecorder()
	HandleEvent(pub, logging.NewWriter("test", io.Discard))(rec, req)

	if rec.Code != http.StatusAccepted || len(pub.published) != 1 {
		t.Fatalf("expected 202 and one publish, got %d (%s)", rec.Code, rec.Body.String())
	}
	if got := string(pub.published[0].Payload); got != payload {
		t.Errorf("payload changed: got %s, want %s", got, payload)
	}
}

func TestHandleEvent_MissingPayloadBecomesEmptyObject(t *testing.T) {
	pub := &fakePublisher{}
	postEvent(t, pub, `{"event_id":"`+validID+`","event_type":"click","payload":null}`)

	if len(pub.published) != 1 || string(pub.published[0].Payload) != "{}" {
		t.Fatalf("expected payload {} to be published, got %+v", pub.published)
	}
}

func TestHandleEvent_KafkaDownReturns503(t *testing.T) {
	pub := &fakePublisher{err: errors.New("kafka: broker not available")}
	rec := postEvent(t, pub, `{"event_id":"`+validID+`","event_type":"click"}`)

	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected 503 when publish fails, got %d", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), `"code":"`+CodeQueueUnavailable+`"`) {
		t.Errorf("expected code %s, got %s", CodeQueueUnavailable, rec.Body.String())
	}
}
