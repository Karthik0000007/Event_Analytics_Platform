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
