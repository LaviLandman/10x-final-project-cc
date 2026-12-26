#!/usr/bin/env bash
# Navigation test for DevPulse in a visible (headed) Chrome for Testing window.
#
# What it checks, at each screen size:
#   0. A refresh of the feed really reloads the page (proven, not counted as a check), and the
#      browser window really has that size (window.innerWidth and innerHeight).
#      Before any size: the API answers through the page's address ($BASE_URL/api/health), and
#      the seeded posts the chain clicks (p1 to p4) are on the first feed page.
#   1. A 16-step click chain through the Feed, Post, Profile and sign-in screens.
#   2. 12 x browser Back, then 12 x Forward, along the whole chain.
#   3. 12 direct links (9 real screens, every profile of the chain included, and 3 Not Found cases), each opened and then refreshed;
#      a marker is set after the open, so the step proves the refresh really reloaded.
#   4. Console: 0 warnings and 0 errors for the whole run.
# Every step must show the expected URL, exactly one <h1>, and no sideways scrolling of
# any kind: the page is not wider than the window, an attempt to scroll the page sideways
# leaves it at 0, and no element on the page scrolls sideways inside itself.
# Every step first waits (up to 10 seconds) until the screen has loaded its data: no element
# with data-loading is left (the loading placeholders), so the step never reads a half-loaded screen.
# Every step also checks the exact <h1> text expected for that URL (so a wrong screen under
# the right URL fails). Click and Back/Forward steps must keep a marker set on `window` at
# the start, which proves the app changed screens without reloading the page; direct-link
# steps must have lost it, which proves a real reload happened.
#
# Needs: `agent-browser` on PATH, the API server running (`npm run dev:server`) on a database with
# the seed data (`npm run db:seed`), and the dev server running (`npm run dev`), or the production
# build served by `npm run preview` (then set BASE_URL=http://localhost:4173). By default the
# test is a visitor: it does not sign in, and it creates, changes and deletes nothing.
# With SIGNED_IN=1 it signs up a made-up review_... user in the app and does the same walk as that user (its own
# profile replaces the sign-in screen, and /settings the sign-up screen). At the end it deletes that user
# with `npm run test:remove-user`, which needs .env. Do not run the API tests at the same time: they count rows.
#
# Usage (from any folder):
#   tests/navigation-headed.sh                        # 1280x800, 768x1024 and 375x667, visible window
#   HEADED=0 tests/navigation-headed.sh               # same test, no window
#   SIZES="320x700" tests/navigation-headed.sh        # other sizes, space separated
#   SESSION=nav-phone SIZES=375x667 HEADED=0 tests/navigation-headed.sh   # own browser session, so sizes can run in parallel
#   SIGNED_IN=1 tests/navigation-headed.sh            # as a signed-in user
#   RECORD=artifacts/nav.webm tests/navigation-headed.sh   # also save a video
#   BASE_URL=http://localhost:3000 tests/navigation-headed.sh
#   BASE_URL=http://localhost:4173 tests/navigation-headed.sh   # production build (npm run preview)
#
# Exit code: 0 when every check passes and the signed-up user (SIGNED_IN=1) is removed, not 0 otherwise.

set -u

BASE_URL="${BASE_URL:-http://localhost:3000}"
SIZES="${SIZES:-1280x800 768x1024 375x667}"
HEADED="${HEADED:-1}"
RECORD="${RECORD:-}"
PAUSE="${PAUSE:-1}"
SESSION="${SESSION:-devpulse-nav}"
SIGNED_IN="${SIGNED_IN:-0}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# What differs between the two modes: the screen that step 11 opens from the navigation bar, and the last two direct links.
nav_user=""
own_path=/auth/login
own_link='nav a[href^="/auth/login"]'
last_links=(/auth/login /auth/register)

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
if [[ "$SIGNED_IN" != 0 && "$SIGNED_IN" != 1 ]]; then
  echo "SIGNED_IN must be 0 or 1, got: $SIGNED_IN" >&2
  exit 1
fi
# Read SIZES as words without glob expansion, and check every size before opening a browser.
read -r -a SIZE_LIST <<< "$SIZES"
if [[ ${#SIZE_LIST[@]} == 0 ]]; then
  echo "SIZES is empty. Use WIDTHxHEIGHT values, for example: SIZES=\"1280x800 375x667\"" >&2
  exit 1
fi
for size in "${SIZE_LIST[@]}"; do
  if [[ ! "$size" =~ ^[0-9]{3,4}x[0-9]{3,4}$ ]]; then
    echo "Invalid size '$size': use WIDTHxHEIGHT, for example 375x667." >&2
    exit 1
  fi
done
if ! command -v agent-browser >/dev/null 2>&1; then
  echo "agent-browser is not on PATH." >&2
  exit 1
fi
code=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "$BASE_URL/")
if [[ "$code" != "200" ]]; then
  echo "Nothing answers on $BASE_URL (HTTP $code). Start it with: npm run dev (or npm run preview, with BASE_URL=http://localhost:4173)" >&2
  exit 1
fi

# The API must answer through the page's address (Vite's proxy), and the first feed page must
# hold the seeded posts the click chain uses. Many posts created in the app push them to page 2.
health=$(curl -s -m 12 "$BASE_URL/api/health")
if [[ "$health" != '{"status":"ok"}' ]]; then
  echo "The API does not answer through $BASE_URL/api (got: ${health:-no answer}). Start it with: npm run dev:server" >&2
  exit 1
fi
first_page=$(curl -s -m 12 "$BASE_URL/api/posts")
for id in p1 p2 p3 p4; do
  if [[ "$first_page" != *"\"id\":\"$id\""* ]]; then
    echo "The seeded post $id is not on the first feed page. Run npm run db:seed, or delete posts created in the app." >&2
    exit 1
  fi
done

ab() { agent-browser --session "$SESSION" "$@"; }

cleanup() {
  local status=$? removal
  if [[ $recording == 1 ]]; then ab record stop >/dev/null 2>&1; fi
  ab close >/dev/null 2>&1
  if [[ -n "$nav_user" ]]; then
    # "No such user": the sign-up itself failed, so there is nothing to remove
    if removal=$(cd "$REPO" && npm run -s test:remove-user -- "$nav_user" 2>&1) || [[ "$removal" == *"There is no such user."* ]]; then
      echo "$removal"
    else
      echo "FAIL  the user $nav_user was not removed. Run: npm run test:remove-user -- $nav_user" >&2
      status=1
    fi
  fi
  exit "$status"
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

# The <h1> each route must show, from the seed data in prisma/seed-data.ts.
h1_for() {
  case "$1" in
    /) echo "Community feed" ;;
    /posts/p1) echo "Post by Alex Rivera" ;;
    /posts/p2) echo "Post by Elena Rostova" ;;
    /posts/p3) echo "Post by Dr. Bartholomew Montgomery-Wellington III" ;;
    /posts/p4) echo "Post by Alex Rivera" ;;
    /profile/alex_ai) echo "Alex Rivera" ;;
    /profile/elena_dev) echo "Elena Rostova" ;;
    /profile/b_montgomery_wellington) echo "Dr. Bartholomew Montgomery-Wellington III" ;;
    /profile/sara_codes) echo "Sara Lin" ;;
    /posts/nope) echo "Post Not Found" ;;
    /profile/nobody) echo "User Not Found" ;;
    /no-such-page) echo "Page Not Found" ;;
    /auth/login) echo "Sign in" ;;
    /auth/register) echo "Create an account" ;;
    /settings) echo "Settings" ;;
    "/profile/$nav_user") echo "Navigation Check" ;;
    *) echo "(no expected h1 for $1)" ;;
  esac
}

# Waits until no loading placeholder is left (data-loading), at most 10 seconds.
wait_loaded() {
  local i
  for i in {1..40}; do
    [[ "$(ab eval "document.querySelector('[data-loading]') === null")" == "true" ]] && return 0
    sleep 0.25
  done
  echo "      still loading after 10 seconds"
}

# check <label> <expected path> <1 = marker kept (no reload) | 0 = marker gone (real reload)>
check() {
  sleep "$PAUSE"
  wait_loaded
  local s ok=1 h1
  h1=$(h1_for "$2")
  s=$(state)
  [[ "$s" == "path=$2|h1count=1|marker=$3|noscroll=1|"* ]] || ok=0
  [[ "$s" == *"|h1=$h1" ]] || ok=0
  if [[ $ok == 1 ]]; then
    pass=$((pass + 1)); echo "PASS  $1  ($s)"
  else
    fail=$((fail + 1)); echo "FAIL  $1  expected path=$2 marker=$3 h1=$h1  ($s)"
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
if [[ "$SIGNED_IN" == 1 ]]; then
  new_user="review_nav_$(openssl rand -hex 5)"
  ab open "$BASE_URL/auth/register" >/dev/null
  wait_loaded
  ab fill 'input[name=displayName]' "Navigation Check" >/dev/null
  ab fill 'input[name=username]' "$new_user" >/dev/null
  ab fill 'input[name=email]' "$new_user@example.com" >/dev/null
  ab fill 'input[name=password]' "$(openssl rand -hex 12)" >/dev/null
  nav_user="$new_user" # from here on, the cleanup removes it
  ab click 'button[type=submit].btn-primary' >/dev/null
  for i in {1..40}; do
    pill=$(ab eval "document.querySelector('.nav-profile-pill')?.getAttribute('href') ?? ''")
    [[ "$pill" == "\"/profile/$nav_user\"" ]] && break
    sleep 0.25
  done
  if [[ "$pill" != "\"/profile/$nav_user\"" ]]; then
    echo "The test user could not sign up." >&2
    exit 1
  fi
  own_path="/profile/$nav_user"
  own_link='nav a.nav-profile-pill'
  last_links=("$own_path" /settings)
  echo "Signed in as $nav_user"
fi
if [[ -n "$RECORD" ]]; then
  [[ "$RECORD" == /* ]] || RECORD="$PWD/$RECORD"
  ab record start "$RECORD" >/dev/null && recording=1 && echo "Recording to $RECORD"
fi
ab console --clear >/dev/null
ab errors --clear >/dev/null

for size in "${SIZE_LIST[@]}"; do
  want_w="${size%x*}"; want_h="${size#*x}"
  echo "== $size: window size =="
  if ! ab set viewport "$want_w" "$want_h" >/dev/null; then
    fail=$((fail + 1)); echo "FAIL  viewport $size: agent-browser set viewport did not run; skipping this size"
    continue
  fi
  # Prove that a refresh really reloads the page: set a marker, refresh, and check it is gone.
  # Any failure skips the size.
  ab open "$BASE_URL/" >/dev/null
  armed=$(ab eval "window.__navMarker = 1; 'm' + window.__navMarker")
  armed="${armed#\"}"; armed="${armed%\"}"
  if [[ "$armed" != "m1" ]]; then
    fail=$((fail + 1)); echo "FAIL  reload $size: could not set the marker (got: $armed); skipping this size"
    continue
  fi
  if ! ab reload >/dev/null; then
    fail=$((fail + 1)); echo "FAIL  reload $size: agent-browser reload did not run; skipping this size"
    continue
  fi
  sleep "$PAUSE"
  wait_loaded
  reloaded=$(ab eval "[location.pathname, window.__navMarker === undefined ? 'reloaded' : 'not-reloaded'].join(' ')")
  reloaded="${reloaded#\"}"; reloaded="${reloaded%\"}"
  if [[ "$reloaded" != "/ reloaded" ]]; then
    fail=$((fail + 1)); echo "FAIL  reload $size: expected '/ reloaded', got '$reloaded'; skipping this size"
    continue
  fi
  got=$(ab eval "window.innerWidth + 'x' + window.innerHeight")
  got="${got#\"}"; got="${got%\"}"
  if [[ "$got" == "$size" ]]; then
    pass=$((pass + 1)); echo "PASS  viewport $size  (window is $got)"
  else
    fail=$((fail + 1)); echo "FAIL  viewport $size  (window is $got); skipping this size"
    continue
  fi
  ab eval "window.__navMarker = 1" >/dev/null

  echo "== $size: click chain =="
  check "01 Feed loads" "/" 1
  click 'a.post-body-link[href="/posts/p4"]';                           check "02 post text -> /posts/p4" "/posts/p4" 1
  click 'a.comment-author-link[href="/profile/sara_codes"]';            check "03 comment author -> /profile/sara_codes (0 posts)" "/profile/sara_codes" 1
  click 'a.back-btn';                                                  check "04 Back to Feed -> Feed" "/" 1
  click 'a.post-body-link[href="/posts/p1"]';                           check "05 post text -> /posts/p1" "/posts/p1" 1
  ab back >/dev/null;                                                  check "06 browser Back -> Feed" "/" 1
  click 'a.comment-btn[href="/posts/p1"]';                             check "07 comment count -> /posts/p1" "/posts/p1" 1
  click 'a.comment-author-link[href="/profile/elena_dev"]';             check "08 comment author -> /profile/elena_dev" "/profile/elena_dev" 1
  click 'a.post-body-link[href="/posts/p2"]';                           check "09 post on profile -> /posts/p2" "/posts/p2" 1
  click 'a.post-author-link[href="/profile/elena_dev"]';                check "10 post author -> /profile/elena_dev" "/profile/elena_dev" 1
  click "$own_link";                                                   check "11 navigation bar -> $own_path" "$own_path" 1
  click 'nav a.nav-link[href="/"]';                                    check "12 Feed link -> Feed" "/" 1
  click 'a.post-author-link[href="/profile/b_montgomery_wellington"]';  check "13 author link -> long-name profile" "/profile/b_montgomery_wellington" 1
  click 'a.brand-logo';                                                check "14 logo -> Feed" "/" 1
  click 'nav a.nav-link[href="/"]';                                    check "15 Feed link on Feed -> Feed (no new history entry)" "/" 1
  click 'a.post-body-link[href="/posts/p3"]';                           check "16 post text -> /posts/p3 (0 comments)" "/posts/p3" 1

  echo "== $size: 12 x Back, then 12 x Forward =="
  # The chain leaves 13 history entries: / p4 sara / p1 elena p2 elena sign-in (or the own profile) / long-name / p3
  # (step 06's Back and step 07's click replace the first /posts/p1 entry, and step 15's link to
  # the screen already shown replaces its entry instead of adding one). 12 x Back walks
  # from p3 to the first Feed, so it covers Back from Sara's profile to /posts/p4.
  back_paths=(/ /profile/b_montgomery_wellington / "$own_path" /profile/elena_dev /posts/p2 /profile/elena_dev
              /posts/p1 / /profile/sara_codes /posts/p4 /)
  for i in {0..11}; do ab back >/dev/null; check "Back $((i + 1))" "${back_paths[$i]}" 1; done
  forward_paths=(/posts/p4 /profile/sara_codes / /posts/p1 /profile/elena_dev /posts/p2 /profile/elena_dev
                 "$own_path" / /profile/b_montgomery_wellington / /posts/p3)
  for i in {0..11}; do ab forward >/dev/null; check "Forward $((i + 1))" "${forward_paths[$i]}" 1; done

  echo "== $size: direct links + refresh =="
  for p in /posts/p1 /posts/p3 /posts/p4 /profile/alex_ai /profile/elena_dev /profile/sara_codes /profile/b_montgomery_wellington /posts/nope /profile/nobody /no-such-page "${last_links[@]}"; do
    ab open "$BASE_URL$p" >/dev/null
    # Set the marker after the open, so only a real refresh can remove it.
    ab eval "window.__navMarker = 1" >/dev/null
    if ! ab reload >/dev/null; then
      fail=$((fail + 1)); echo "FAIL  open + refresh $p  (agent-browser reload did not run)"
      continue
    fi
    check "open + refresh $p" "$p" 0
  done
done

echo "== Console =="
# Read the output first, so a failing agent-browser command fails the check instead of
# looking like an empty console.
console_ok=1
console_out=$(ab console) || console_ok=0
errors_out=$(ab errors) || console_ok=0
warnings=$(printf '%s\n' "$console_out" | grep -c -E '^\[(warn|warning|error)\]')
page_errors=$(printf '%s\n' "$errors_out" | grep -c -v -E '^\s*$')
if [[ $console_ok == 0 ]]; then
  fail=$((fail + 1)); echo "FAIL  console: agent-browser console or errors did not run"
elif [[ "$warnings" == 0 && "$page_errors" == 0 ]]; then
  pass=$((pass + 1)); echo "PASS  console: 0 warnings, 0 errors"
else
  fail=$((fail + 1)); echo "FAIL  console: $warnings warning/error lines, $page_errors page errors"
fi

echo "RESULT: $pass passed, $fail failed"
[[ $fail == 0 ]]
