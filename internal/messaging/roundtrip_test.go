package messaging

import (
	"context"
	"testing"
)

// A Japanese event must reach the store byte-for-byte: no mojibake, no
// re-encoding of the payload.
func TestProcessor_JapaneseEventRoundTrip(t *testing.T) {
	const payload = `{"商品":"抹茶ラテ","店舗":"渋谷","金額":580}`
	msg := `{"event_id":"550e8400-e29b-41d4-a716-446655440000","event_type":"購入","payload":` + payload + `}`

	h := newHarness(&fakeStore{}, &fakeDLQ{}, 5)
	if err := h.proc.Process(context.Background(), message(3, msg)); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(h.store.types) != 1 || h.store.types[0] != "購入" {
		t.Errorf("event_type: want 購入, got %v", h.store.types)
	}
	if len(h.store.payloads) != 1 || h.store.payloads[0] != payload {
		t.Errorf("payload: want %s, got %v", payload, h.store.payloads)
	}
	if len(h.dlq.kinds) != 0 {
		t.Errorf("nothing should be dead-lettered, got %v", h.dlq.kinds)
	}
}
