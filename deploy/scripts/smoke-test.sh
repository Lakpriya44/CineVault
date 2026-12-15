#!/usr/bin/env bash
# Remote smoke test: frontend, API health, and a real database round trip
# (register -> login -> list films). Usage: smoke-test.sh http://host
set -euo pipefail

URL="${1:?Usage: smoke-test.sh <app-url>}"
URL="${URL%/}"
JAR="$(mktemp)"
trap 'rm -f "$JAR"' EXIT

fail() { echo "SMOKE FAIL: $*" >&2; exit 1; }

echo "Waiting for $URL ..."
for i in $(seq 1 30); do
  curl -fsS -o /dev/null --max-time 5 "$URL/" && break
  [ "$i" -eq 30 ] && fail "frontend not reachable at $URL/"
  sleep 5
done
echo "OK  frontend $URL/"

# The backend only starts listening after it has connected to MongoDB and
# seeded the films, so give it time (nginx answers 502 until then).
for i in $(seq 1 30); do
  BODY=$(curl -sS --max-time 5 "$URL/api/health" || true)
  printf '%s' "$BODY" | grep -q '"status":"ok"' && break
  [ "$i" -eq 30 ] && fail "/api/health did not return ok (last response: $BODY)"
  sleep 5
done
echo "OK  backend /api/health"

USER_NAME="smoke_$(date +%s)$((RANDOM % 1000))"
PASS="Smoke-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')"
RESP="$(mktemp)"
trap 'rm -f "$JAR" "$RESP"' EXIT
CODE=$(curl -sS -o "$RESP" -w '%{http_code}' --max-time 10 \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$USER_NAME\",\"email\":\"$USER_NAME@example.com\",\"password\":\"$PASS\"}" \
  "$URL/api/auth/register")
[ "$CODE" = "201" ] || fail "register returned HTTP $CODE: $(cat "$RESP")"
echo "OK  register test user (MongoDB write)"

CODE=$(curl -sS -o "$RESP" -w '%{http_code}' --max-time 10 -c "$JAR" \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$USER_NAME\",\"password\":\"$PASS\"}" \
  "$URL/api/auth/login")
[ "$CODE" = "200" ] || fail "login returned HTTP $CODE: $(cat "$RESP")"
echo "OK  login"

FILMS=$(curl -fsS --max-time 10 -b "$JAR" "$URL/api/films")
COUNT=$(printf '%s' "$FILMS" | grep -o '"title"' | wc -l)
[ "$COUNT" -gt 0 ] || fail "/api/films returned no films"
echo "OK  /api/films returned $COUNT films (MongoDB read)"

echo "SMOKE TEST PASSED for $URL"
