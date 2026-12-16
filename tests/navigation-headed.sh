#!/usr/bin/env bash
# Navigation test for DevPulse in a visible (headed) Chrome for Testing window.
#
# What it checks, at each screen size:
#   1. A 12-step click chain through Feed, Post and Profile screens.
#   2. 7 x browser Back, then 7 x Forward, along the same chain.
#   3. 7 direct links (4 real screens, 3 Not Found cases), each opened and refreshed.
#   4. Console: 0 warnings and 0 errors for the whole run.
# Every step must show the expected URL, exactly one <h1>, and no sideways scrolling of
# any kind: the page is not wider than the window, an attempt to scroll the page sideways
# leaves it at 0, and no element on the page scrolls sideways inside itself.
# Click and Back/Forward steps must also keep a marker set on `window` at the start,
# which proves the app changed screens without reloading the page.
#
# Needs: `agent-browser` on PATH, and the dev server running (`npm run dev`).
#
# Usage (from any folder):
#   tests/navigation-headed.sh                        # 1280x800, 768x1024 and 375x667, visible window
#   HEADED=0 tests/navigation-headed.sh               # same test, no window
#   SIZES="320x700" tests/navigation-headed.sh        # other sizes, space separated
#   RECORD=artifacts/nav.webm tests/navigation-headed.sh   # also save a video
#   BASE_URL=http://localhost:3000 tests/navigation-headed.sh
#
# Exit code: 0 when every check passes, 1 otherwise.

set -u

BASE_URL="${BASE_URL:-http://localhost:3000}"
SIZES="${SIZES:-1280x800 768x1024 375x667}"
HEADED="${HEADED:-1}"
RECORD="${RECORD:-}"
PAUSE="${PAUSE:-1}"
SESSION="devpulse-nav"

pass=0
fail=0
recording=0

# Only test a local dev server.
if [[ ! "$BASE_URL" =~ ^http://(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$ ]]; then
  echo "BASE_URL must be http://localhost[:port] or http://127.0.0.1[:port], got: $BASE_URL" >&2
  exit 1
fi
if [[ ! "$PAUSE" =~ ^[0-9]+(\.[0-9]+)?$ ]]; then
  echo "PAUSE must be a number of seconds, got: $PAUSE" >&2
  exit 1
fi
if ! command -v agent-browser >/dev/null 2>&1; then
  echo "agent-browser is not on PATH." >&2
  exit 1
fi
code=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "$BASE_URL/")
if [[ "$code" != "200" ]]; then
  echo "The dev server does not answer on $BASE_URL (HTTP $code). Start it with: npm run dev" >&2
  exit 1
fi

ab() { agent-browser --session "$SESSION" "$@"; }

cleanup() {
  if [[ $recording == 1 ]]; then ab record stop >/dev/null 2>&1; fi
  ab close >/dev/null 2>&1
}
trap cleanup EXIT

# Prints: path=<path>|h1count=<n>|marker=<0|1>|noscroll=<0|1>|sideways=<what scrolls>|h1=<text>
# noscroll=1 only when nothing scrolls sideways: the page is not wider than the window,
# window.scrollTo(200, y) leaves scrollX at 0, and no element with overflow-x auto or scroll
# has content wider than itself. `sideways` names what failed (empty when nothing).
SIDEWAYS_JS='(() => {
  const found = [];
  if (document.documentElement.scrollWidth > window.innerWidth) found.push("page " + document.documentElement.scrollWidth + ">" + window.innerWidth);
  const y = window.scrollY;
  window.scrollTo(200, y);
  if (window.scrollX !== 0) found.push("page scrollX " + window.scrollX);
  window.scrollTo(0, y);
  for (const el of document.querySelectorAll("body *")) {
    const o = getComputedStyle(el).overflowX;
    if ((o === "auto" || o === "scroll") && el.scrollWidth > el.clientWidth + 1) {
      found.push((el.className || el.tagName) + " " + el.scrollWidth + ">" + el.clientWidth);
    }
  }
  return found;
})()'
state() {
  local s
  s=$(ab eval "(() => { const sideways = $SIDEWAYS_JS; return 'path=' + location.pathname + '|h1count=' + document.querySelectorAll('h1').length + '|marker=' + (window.__navMarker === 1 ? 1 : 0) + '|noscroll=' + (sideways.length === 0 ? 1 : 0) + '|sideways=' + sideways.join(', ') + '|h1=' + (document.querySelector('h1')?.textContent ?? ''); })()")
  s="${s#\"}"
  echo "${s%\"}"
}

# check <label> <expected path> <1 = must keep the marker (no reload) | 0 = after a reload>
check() {
  sleep "$PAUSE"
  local s ok=1
  s=$(state)
  [[ "$s" == "path=$2|h1count=1|"* ]] || ok=0
  [[ "$s" == *"|noscroll=1|"* ]] || ok=0
  if [[ "$3" == 1 ]]; then [[ "$s" == *"|marker=1|"* ]] || ok=0; fi
  if [[ $ok == 1 ]]; then
    pass=$((pass + 1)); echo "PASS  $1  ($s)"
  else
    fail=$((fail + 1)); echo "FAIL  $1  expected path $2  ($s)"
  fi
}

click() {
  if ! ab click "$1" >/dev/null; then echo "      click failed: $1"; fi
}

# Start a fresh browser session, so the HEADED choice takes effect.
ab close >/dev/null 2>&1
if [[ "$HEADED" == 1 ]]; then
  agent-browser --session "$SESSION" --headed open "$BASE_URL/" >/dev/null || exit 1
else
  ab open "$BASE_URL/" >/dev/null || exit 1
fi
echo "Browser: $(ab eval 'navigator.userAgent')"
if [[ -n "$RECORD" ]]; then
  [[ "$RECORD" == /* ]] || RECORD="$PWD/$RECORD"
  ab record start "$RECORD" >/dev/null && recording=1 && echo "Recording to $RECORD"
fi
ab console --clear >/dev/null
ab errors --clear >/dev/null

for size in $SIZES; do
  if [[ ! "$size" =~ ^[0-9]{3,4}x[0-9]{3,4}$ ]]; then
    echo "Skipping size '$size': use WIDTHxHEIGHT, for example 375x667." >&2
    fail=$((fail + 1)); continue
  fi
  ab set viewport "${size%x*}" "${size#*x}" >/dev/null
  ab open "$BASE_URL/" >/dev/null
  ab eval "localStorage.clear()" >/dev/null
  ab reload >/dev/null
  sleep "$PAUSE"
  ab eval "window.__navMarker = 1" >/dev/null

  echo "== $size: click chain =="
  check "01 Feed loads" "/" 1
  click 'a.post-body-link[href="/posts/p1"]';                           check "02 post text -> /posts/p1" "/posts/p1" 1
  ab back >/dev/null;                                                  check "03 browser Back -> Feed" "/" 1
  click 'a.comment-btn[href="/posts/p1"]';                             check "04 comment count -> /posts/p1" "/posts/p1" 1
  click 'a.comment-author-link[href="/profile/elena_dev"]';             check "05 comment author -> /profile/elena_dev" "/profile/elena_dev" 1
  click 'a.post-body-link[href="/posts/p2"]';                           check "06 post on profile -> /posts/p2" "/posts/p2" 1
  click 'a.post-author-link[href="/profile/elena_dev"]';                check "07 post author -> /profile/elena_dev" "/profile/elena_dev" 1
  click 'nav a[href="/profile/alex_ai"]';                              check "08 Navbar badge -> /profile/alex_ai" "/profile/alex_ai" 1
  click 'a.back-btn';                                                  check "09 Back to Feed -> Feed" "/" 1
  click 'a.post-author-link[href="/profile/b_montgomery_wellington"]';  check "10 author link -> long-name profile" "/profile/b_montgomery_wellington" 1
  click 'a.brand-logo';                                                check "11 logo -> Feed" "/" 1
  click 'a.post-body-link[href="/posts/p3"]';                           check "12 post text -> /posts/p3 (0 comments)" "/posts/p3" 1

  echo "== $size: 7 x Back, then 7 x Forward =="
  back_paths=(/ /profile/b_montgomery_wellington / /profile/alex_ai /profile/elena_dev /posts/p2 /profile/elena_dev)
  for i in 0 1 2 3 4 5 6; do ab back >/dev/null; check "Back $((i + 1))" "${back_paths[$i]}" 1; done
  forward_paths=(/posts/p2 /profile/elena_dev /profile/alex_ai / /profile/b_montgomery_wellington / /posts/p3)
  for i in 0 1 2 3 4 5 6; do ab forward >/dev/null; check "Forward $((i + 1))" "${forward_paths[$i]}" 1; done

  echo "== $size: direct links + refresh =="
  for p in /posts/p1 /posts/p3 /profile/elena_dev /profile/sara_codes /posts/nope /profile/nobody /no-such-page; do
    ab open "$BASE_URL$p" >/dev/null
    ab reload >/dev/null
    check "open + refresh $p" "$p" 0
  done
done

echo "== Console =="
warnings=$(ab console | grep -c -E '^\[(warn|warning|error)\]')
page_errors=$(ab errors | grep -c -v -E '^\s*$')
if [[ "$warnings" == 0 && "$page_errors" == 0 ]]; then
  pass=$((pass + 1)); echo "PASS  console: 0 warnings, 0 errors"
else
  fail=$((fail + 1)); echo "FAIL  console: $warnings warning/error lines, $page_errors page errors"
fi

echo "RESULT: $pass passed, $fail failed"
[[ $fail == 0 ]]
