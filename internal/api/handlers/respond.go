package handlers

import (
	"encoding/json"
	"net/http"
)

// Error codes are stable, machine-readable names for each error. The English
// message may change; a client (the dashboard shows Japanese text) keys on the code.
const (
	CodeInvalidJSON        = "invalid_json"
	CodeMultipleJSONValues = "multiple_json_values"
	CodeBodyTooLarge       = "body_too_large"
	CodeBodyNotUTF8        = "body_not_utf8"
	CodeEventIDRequired    = "event_id_required"
	CodeEventIDInvalid     = "event_id_invalid"
	CodeEventTypeRequired  = "event_type_required"
	CodeEventTypeTooLong   = "event_type_too_long"
	CodeQueueUnavailable   = "queue_unavailable"
	CodeInvalidID          = "invalid_id"
	CodeNotFound           = "not_found"
	CodeInternal           = "internal_error"
)

// apiError is an error answer: HTTP status, stable code, English message.
type apiError struct {
	status int
	code   string
	msg    string
}

// writeJSON sends body as JSON with the given status code.
func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

// writeError sends {"error": msg, "code": code} with the given status code.
func writeError(w http.ResponseWriter, status int, code, msg string) {
	writeJSON(w, status, map[string]string{"error": msg, "code": code})
}
