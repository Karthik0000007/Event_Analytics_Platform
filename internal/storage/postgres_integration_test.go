package storage

import (
	"context"
	"database/sql"
	"os"
	"strings"
	"testing"
	"time"
)

// These tests need a real PostgreSQL. They run only when TEST_DATABASE_URL is set
// (CI sets it), for example:
//
//	TEST_DATABASE_URL=postgres://events_user:events_password@localhost:15432/events_db?sslmode=disable
//
// Each test works in its own schema, so it never touches the real events table.

// integrationDB returns a *DB whose search_path points at a fresh, empty schema.
func integrationDB(t *testing.T) *DB {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("TEST_DATABASE_URL not set; skipping PostgreSQL integration test")
	}
	schema := "it_" + strings.ToLower(strings.ReplaceAll(t.Name(), "/", "_"))
	admin, err := sql.Open("postgres", dsn)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = admin.Exec("DROP SCHEMA IF EXISTS " + schema + " CASCADE")
		_ = admin.Close()
	})
	setup := []string{
		"DROP SCHEMA IF EXISTS " + schema + " CASCADE",
		"CREATE SCHEMA " + schema,
		"CREATE TABLE " + schema + `.events (
			event_id UUID PRIMARY KEY, event_type VARCHAR(255) NOT NULL,
			payload JSONB NOT NULL DEFAULT '{}', received_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
	}
	for _, q := range setup {
		if _, err := admin.Exec(q); err != nil {
			t.Fatalf("%s: %v", q, err)
		}
	}
	sep := "?"
	if strings.Contains(dsn, "?") {
		sep = "&"
	}
	db, err := New(dsn + sep + "search_path=" + schema)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db.Close() })
	return db
}

func insertAt(t *testing.T, db *DB, id, at string) {
	t.Helper()
	q := `INSERT INTO events (event_id, event_type, payload, received_at) VALUES ($1, '購入', '{}', $2)`
	if _, err := db.conn.Exec(q, id, at); err != nil {
		t.Fatal(err)
	}
}

func TestIntegration_CountTodayUsesTokyoMidnight(t *testing.T) {
	db := integrationDB(t)
	// 2026-12-10 01:00 JST: today in Tokyo, but still "yesterday" in UTC.
	insertAt(t, db, "11111111-1111-1111-1111-111111111111", "2026-12-09T16:00:00Z")
	// 2026-12-09 23:00 JST: yesterday in Tokyo.
	insertAt(t, db, "22222222-2222-2222-2222-222222222222", "2026-12-09T14:00:00Z")

	now := time.Date(2026, 12, 10, 3, 0, 0, 0, time.UTC) // 12:00 JST
	ctx := context.Background()

	got, err := db.countToday(ctx, "Asia/Tokyo", now)
	if err != nil {
		t.Fatal(err)
	}
	if got != 1 {
		t.Errorf("Asia/Tokyo: want 1 event today, got %d", got)
	}

	got, err = db.countToday(ctx, "UTC", now)
	if err != nil {
		t.Fatal(err)
	}
	if got != 0 {
		t.Errorf("UTC: want 0 events today (both are on 2026-12-09 UTC), got %d", got)
	}
}
