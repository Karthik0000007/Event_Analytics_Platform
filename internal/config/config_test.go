package config

import "testing"

func TestLoad_TimezoneDefaultsToTokyo(t *testing.T) {
	t.Setenv("APP_TIMEZONE", "")
	if got := Load().AppTimezone; got != "Asia/Tokyo" {
		t.Errorf("AppTimezone: want Asia/Tokyo, got %q", got)
	}
	t.Setenv("APP_TIMEZONE", "UTC")
	if got := Load().AppTimezone; got != "UTC" {
		t.Errorf("AppTimezone: want UTC from env, got %q", got)
	}
}

func TestLoad_DefaultDBPortMatchesComposeHostPort(t *testing.T) {
	for _, k := range []string{"DB_USER", "DB_PASSWORD", "DB_HOST", "DB_PORT", "DB_NAME"} {
		t.Setenv(k, "")
	}
	want := "postgres://events_user:events_password@localhost:15432/events_db?sslmode=disable"
	if got := Load().DatabaseDSN; got != want {
		t.Errorf("DatabaseDSN:\n got %s\nwant %s", got, want)
	}
}
