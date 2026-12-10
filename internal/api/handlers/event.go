package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/Karthik0000007/Event_Analytics_Platform/internal/logging"
	"github.com/google/uuid"
	"golang.org/x/text/unicode/norm"
)

const (
	// MaxBodyBytes is the largest request body POST /v1/events accepts.
	MaxBodyBytes = 64 << 10 // 64 KB
	// MaxEventTypeLen is the longest event_type accepted, in characters.
	MaxEventTypeLen = 64

	publishTimeout = 5 * time.Second
)

// EventRequest is the body of POST /v1/events. It is also the Kafka message value.
type EventRequest struct {
	EventID string          `json:"event_id"`
	Type    string          `json:"event_type"`
	Payload json.RawMessage `json:"payload"`
}

// Publisher sends an event to the message broker.
// *messaging.Producer implements it; tests use a fake.
type Publisher interface {
	Publish(ctx context.Context, key string, event any) error
}

// HandleEvent validates the request and publishes it to Kafka before answering.
// 202 means Kafka has stored the event, so a crash after the response cannot lose it.
func HandleEvent(publisher Publisher, logger *logging.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		req, apiErr := decodeEvent(w, r)
		if apiErr != nil {
			writeError(w, apiErr.status, apiErr.code, apiErr.msg)
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), publishTimeout)
		defer cancel()
		if err := publisher.Publish(ctx, req.EventID, req); err != nil {
			logger.Error("kafka publish failed", map[string]any{"event_id": req.EventID, "error": err.Error()})
			writeError(w, http.StatusServiceUnavailable, CodeQueueUnavailable, "event could not be queued, please retry")
			return
		}

		writeJSON(w, http.StatusAccepted, map[string]string{
			"status":   "accepted",
			"event_id": req.EventID,
		})
	}
}

// NormalizeType trims an event_type and applies Unicode NFKC, so full-width and
// half-width forms of the same name become one type: "ｃｌｉｃｋ" is "click",
// "ｸﾘｯｸ" is "クリック".
func NormalizeType(s string) string {
	return strings.TrimSpace(norm.NFKC.String(s))
}

// readBody reads the size-limited body and rejects anything that is not UTF-8.
// json.Decoder would silently turn Shift_JIS bytes into U+FFFD, so the event
// would be stored as mojibake; rejecting it gives the client a clear 400 instead.
func readBody(w http.ResponseWriter, r *http.Request) ([]byte, *apiError) {
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, MaxBodyBytes))
	if err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			return nil, &apiError{http.StatusRequestEntityTooLarge, CodeBodyTooLarge, "request body must be at most 64 KB"}
		}
		return nil, &apiError{http.StatusBadRequest, CodeInvalidJSON, "request body could not be read"}
	}
	if !utf8.Valid(raw) {
		return nil, &apiError{http.StatusBadRequest, CodeBodyNotUTF8, "request body must be UTF-8 (Shift_JIS and EUC-JP are not supported)"}
	}
	return raw, nil
}

// decodeEvent reads, normalizes and validates the body.
// A non-nil apiError means the request is invalid.
func decodeEvent(w http.ResponseWriter, r *http.Request) (EventRequest, *apiError) {
	var req EventRequest
	raw, apiErr := readBody(w, r)
	if apiErr != nil {
		return req, apiErr
	}

	dec := json.NewDecoder(bytes.NewReader(raw))
	if err := dec.Decode(&req); err != nil {
		return req, &apiError{http.StatusBadRequest, CodeInvalidJSON, "request body must be valid JSON"}
	}
	if dec.Decode(&struct{}{}) != io.EOF {
		return req, &apiError{http.StatusBadRequest, CodeMultipleJSONValues, "request body must contain a single JSON object"}
	}

	req.Type = NormalizeType(req.Type)
	if apiErr := validateEvent(req); apiErr != nil {
		return req, apiErr
	}
	if len(req.Payload) == 0 || bytes.Equal(req.Payload, []byte("null")) {
		req.Payload = json.RawMessage("{}")
	}
	return req, nil
}

// validateEvent checks the required fields. req.Type is already normalized.
func validateEvent(req EventRequest) *apiError {
	switch {
	case strings.TrimSpace(req.EventID) == "":
		return &apiError{http.StatusBadRequest, CodeEventIDRequired, "event_id is required"}
	case uuid.Validate(req.EventID) != nil:
		return &apiError{http.StatusBadRequest, CodeEventIDInvalid, "event_id must be a UUID"}
	case req.Type == "":
		return &apiError{http.StatusBadRequest, CodeEventTypeRequired, "event_type is required"}
	case utf8.RuneCountInString(req.Type) > MaxEventTypeLen:
		return &apiError{http.StatusBadRequest, CodeEventTypeTooLong, "event_type must be at most 64 characters"}
	}
	return nil
}
