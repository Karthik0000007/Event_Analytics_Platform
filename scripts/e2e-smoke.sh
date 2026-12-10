#!/usr/bin/env bash
# End-to-end smoke test: proves a fresh `docker compose up --build` works with
# Japanese data, the way a recruiter would try it.
#   1. wait for the API
#   2. POST a Japanese event (購入 / 抹茶ラテ), expect 202
#   3. poll GET /v1/events/{id} until the consumer has stored it
#   4. the stored payload equals the sent payload (no mojibake)
#   5. ?type=購入 finds the event
#   6. a Shift_JIS body is rejected with 400 and code body_not_utf8
#   7. the summary reports timezone Asia/Tokyo
#
# Needs a running stack (docker compose up --build -d), curl and jq.
# Usage: ./scripts/e2e-smoke.sh   (Linux, macOS or Git Bash; CI runs it too)
set -euo pipefail

API_URL="${API_URL:-http://localhost:8080}"
TIMEOUT="${TIMEOUT:-180}"

fail() { echo "FAIL: $*" >&2; exit 1; }

# Request bodies go through a file, not a command-line argument: Git Bash on
# Windows re-encodes arguments to native programs (curl.exe) in the ANSI code
# page, which would turn 購入 into ?? before it is even sent.
body_file=$(mktemp)
trap 'rm -f "$body_file"' EXIT

step() { printf '\n==> %s\n' "$*"; }

new_uuid() {
  local h
  h=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')
  printf '%s-%s-4%s-%x%s-%s\n' "${h:0:8}" "${h:8:4}" "${h:13:3}" \
    $(( (0x${h:16:1} & 0x3) | 0x8 )) "${h:17:3}" "${h:20:12}"
}

# wait_for URL SECONDS: poll until the URL answers 200.
wait_for() {
  local deadline=$((SECONDS + $2))
  until [ "$(curl -s -o /dev/null -w '%{http_code}' "$1")" = "200" ]; do
    [ "$SECONDS" -lt "$deadline" ] || fail "$1 did not answer 200 within $2 s"
    sleep 2
  done
}

step "1. Waiting for $API_URL/healthz"
wait_for "$API_URL/healthz" "$TIMEOUT"

step "2. Sending a Japanese event"
id=$(new_uuid)
payload='{"商品":"抹茶ラテ","店舗":"渋谷","金額":580}'
printf '{"event_id":"%s","event_type":"購入","payload":%s}' "$id" "$payload" >"$body_file"
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API_URL/v1/events" \
  -H 'Content-Type: application/json; charset=utf-8' --data-binary "@$body_file")
[ "$code" = "202" ] || fail "POST /v1/events answered $code, want 202"
echo "202 accepted, event_id $id"

step "3. Waiting for the consumer to store it"
wait_for "$API_URL/v1/events/$id" 60
stored=$(curl -s "$API_URL/v1/events/$id")

step "4. Comparing the stored event"
[ "$(echo "$stored" | jq -r .event_type)" = "購入" ] || fail "event_type changed: $stored"
[ "$(echo "$stored" | jq -cS .payload)" = "$(echo "$payload" | jq -cS .)" ] || fail "payload changed: $stored"
echo "event_type and payload are identical"

step "5. Filtering by ?type=購入"
found=$(curl -s "$API_URL/v1/events?type=%E8%B3%BC%E5%85%A5&limit=200" | jq --arg id "$id" '[.events[] | select(.event_id == $id)] | length')
[ "$found" = "1" ] || fail "?type=購入 did not return the event"
echo "found"

step "6. Sending a Shift_JIS body"
# event_type 購入 encoded as Shift_JIS: 8D 77 93 FC
printf '{"event_id":"%s","event_type":"\x8dw\x93\xfc"}' "$(new_uuid)" >"$body_file"
resp=$(curl -s -w '\n%{http_code}' -X POST "$API_URL/v1/events" \
  -H 'Content-Type: application/json' --data-binary "@$body_file")
[ "$(echo "$resp" | tail -n1)" = "400" ] || fail "Shift_JIS body answered $(echo "$resp" | tail -n1), want 400"
[ "$(echo "$resp" | head -n1 | jq -r .code)" = "body_not_utf8" ] || fail "unexpected error body: $resp"
echo "400 body_not_utf8"

step "7. Checking the summary time zone"
tz=$(curl -s "$API_URL/v1/analytics/summary" | jq -r .timezone)
[ "$tz" = "${APP_TIMEZONE:-Asia/Tokyo}" ] || fail "summary timezone is $tz"
echo "timezone $tz"

printf '\nPASS: Japanese event stored unchanged, Shift_JIS rejected, "today" counted in %s\n' "$tz"
