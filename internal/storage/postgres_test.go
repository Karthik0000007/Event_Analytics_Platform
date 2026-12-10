package storage

import (
	"strings"
	"testing"
)

func TestTodaySQL_UsesAppTimezone(t *testing.T) {
	if strings.Contains(todaySQL, "CURRENT_DATE") {
		t.Error("todaySQL must not use CURRENT_DATE: Postgres runs in UTC, so the day would start at 09:00 JST")
	}
	if !strings.Contains(todaySQL, "AT TIME ZONE $1") {
		t.Errorf("todaySQL must convert to the app time zone ($1), got:\n%s", todaySQL)
	}
	if !strings.Contains(todaySQL, "$2::timestamptz") {
		t.Errorf("todaySQL must take now as $2 so it can be tested, got:\n%s", todaySQL)
	}
}
