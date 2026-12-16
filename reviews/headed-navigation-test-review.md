# Code Review: docs/headed-navigation-test

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/headed-navigation-test

- **Reviewed commit:** 44ea6cd
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** I ran `git log --oneline main..HEAD`. It shows 2 commits (ca2d895, 44ea6cd). `git diff --stat main...HEAD` shows 5 files, 212 insertions and 3 deletions: CLAUDE.md, README.md, specs/stage-1-checks.md, specs/stage-1.md and tests/navigation-headed.sh. No file under `src/` changed. The script is committed as executable (git mode `100755`).
- **TypeScript:** `npx tsc --noEmit` exited 0 with 0 `error TS` lines.
- **Build:** `npm run build` exited 0 (37 modules transformed). `git status --porcelain` showed 0 changes afterwards.
- **Dependencies:**
  - `package.json` lists only `react` 19.3.1 and `react-dom` 19.3.1 as dependencies. The devDependencies are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - A grep for imports in `src/` that are not relative and not `react`/`react-dom` found 0 matches.
  - `agent-browser` is not in `package.json`. It is installed globally: `npm ls -g` shows `agent-browser@0.45.1`, and its local `package.json` gives the license `Apache-2.0`.
- **Headless script run at the default sizes:** `HEADED=0 PAUSE=0.3 tests/navigation-headed.sh` printed `RESULT: 100 passed, 0 failed` and exited 0. The browser user agent was `HeadlessChrome/159.0.0.0`. The 3 Not Found screens printed the h1 `Post Not Found`, `User Not Found` and `Page Not Found`.
- **Headless script run at 320x700:** `HEADED=0 PAUSE=0.3 SIZES="320x700" tests/navigation-headed.sh` printed `RESULT: 34 passed, 0 failed` and exited 0.
- **Step counts match the script:** each size runs 12 click steps, 7 Back, 7 Forward and 7 direct links, so 33 steps. 3 sizes x 33 + 1 console check = 100. 1 size x 33 + 1 = 34.
  - I traced the history stack by hand. Back gives `/`, `/profile/b_montgomery_wellington`, `/`, `/profile/alex_ai`, `/profile/elena_dev`, `/posts/p2`, `/profile/elena_dev`. Forward replays it to `/posts/p3`. Both lists equal `back_paths` and `forward_paths` in the script.
  - The saved headed output, `artifacts/2026-12-16_headed_navigation_test_output.txt` (git-ignored), shows user agent `Chrome/159.0.0.0` (no `HeadlessChrome`), 100 `PASS` lines, `RESULT: 100 passed, 0 failed`, and 99 lines with `noscroll=1|sideways=|`.
- **The sideways check can fail:**
  - I copied the script's `SIDEWAYS_JS` (15 lines) and ran it in my `code-review` session on `/`. It returned `[]` at 1280, 768 and 375.
  - Then I forced `.feed-filter-bar` to `overflow-x: auto` and `.feed-filter-tags` to `flex-wrap: nowrap`. Computed styles were `auto` and `nowrap`, with 14 chips. The check then returned `feed-filter-bar 1465>768` at 1280, `feed-filter-bar 1465>736` at 768 and `feed-filter-bar 1465>351` at 375.
  - After adding a 3000px div at 1280, it returned `page 3000>1280`, `page scrollX 200` and `feed-filter-bar 1465>768`. This is exactly what the spec section says. No repository file was edited.
- **Input validation (all exit 1):**
  - `BASE_URL=http://example.com` was rejected before any browser or network call. So were `http://localhost:3000@example.com`, `http://localhost.example.com` and a BASE_URL with an embedded newline.
  - `PAUSE="1;ls"` was rejected, and so was `PAUSE='$(touch <scratch>/pwned)'`. No file was created.
  - `SIZES="bad"` printed `Skipping size 'bad'` and then `RESULT: 1 passed, 1 failed`. `SIZES='$(touch <scratch>/pwned2) 12x12 *'` printed `RESULT: 1 passed, 19 failed`. No file was created; `*` expanded to repo file names, and each was rejected.
  - After these runs, `agent-browser session list` showed `No active sessions`, so the `trap cleanup EXIT` worked.
- **Shell safety (code read):**
  - Every variable is quoted where it is used.
  - Env input never reaches `eval` or `bash -c`. The JS given to `ab eval` is a constant.
  - BASE_URL is checked with an anchored regex before the `curl -m 5` call.
  - Clicks follow only in-app links on localhost.
  - Note: the app under test loads avatar images from `images.unsplash.com` (existing mock data, not part of this diff). So a run still makes external image requests from the browser, though the script itself only targets localhost.
- **The console check can fail:** in a separate probe session (closed afterwards) I triggered `console.warn`, `console.error` and an uncaught throw. `agent-browser console` printed `[warning] probe-warn` and `[error] probe-error`, and the script's regex counted `2`. `agent-browser errors` printed 2 lines, and the script's `grep -c -v` counted `2`. When there are no errors, the `errors` output is 0 bytes.
- **Responsive layout:** `scrollWidth <= innerWidth` was `true` on all 7 routes (`/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`) at 1280x800 and at 375x667.
- **Touch targets at 375:** every control was at least 44x44px:
  - like 148.5x44, comment 148.5x44, filter chip 110.25x44, Publish 148.4x44, logo 137.7x44, Reset 44x44
  - Back to Feed 141x44, like on post 242.4x44, comment submit 44x44
- **Spec sentence for the Tag Filter Bar:**

| Width | Lines | Bar height |
| :--- | :--- | :--- |
| 320 | 6 | 304px |
| 360 | 6 | 304px |
| 375 | 5 | 252px |
| 414 | 5 | 252px |

  - All chips are 44px tall at 640px and below. At 768 and 1280 they are 28.2px tall, which matches the "28px" follow-up. The widest chip is 127.125px, which matches the "127px" follow-up.
  - The bar's inner width (`clientWidth`) is 736 at 768 and 768 at 1280.
- **Router:**
  - I clicked through refs from `snapshot -i` at 375: Feed to `/posts/p1`, then `/profile/elena_dev`, then `Back to Feed` to `/`. Back, Back, Forward, Forward gave `/profile/elena_dev`, `/posts/p1`, `/profile/elena_dev`, `/`. The h1 always matched, and the `window` marker stayed `true`, so no step reloaded the page.
  - Opening `/posts/p1` and `/profile/b_montgomery_wellington` directly and reloading showed the same h1, with the marker `false` (a real reload).
- **Edge cases at 375:**
  - The long-name h1 wraps to 2 lines, 309px wide, right edge at 342 (scrollWidth equals clientWidth, 309).
  - The long post `/posts/p2` (695 characters) wraps: scrollWidth 317 equals clientWidth 317, and the page fits.
  - `/profile/elena_dev` shows the badge `Elena Rostova avatar|ER` with `role=img`.
  - `/posts/p3` shows "No comments yet. Start the conversation!" and `/profile/sara_codes` shows "No posts yet".
  - With `devpulse_posts_v1` set to `[]`, the feed shows "No pulses found".
- **Console in my `code-review` session** (all navigation, interaction and forced-style tests): 105 lines, 70 `[debug]` and 35 `[info]`, 0 warnings and 0 errors. The only lines I ignored were the Vite HMR "[vite] connecting/connected" messages and the React DevTools download banner; filtering them out left 0 lines. `agent-browser errors`: 0 bytes.
- **Text hygiene:**
  - A byte-level count of U+2014 (em dash) in `git diff main...HEAD` gave 0, and so did U+2013. The script also has 0.
  - A grep of added lines for `/Users`, `/home/`, `~/`, company email domains or personal names found 0 matches.
  - The review table row for `docs/headed-navigation-test` says "see report | see report".
- **Review table row for `fix/feed-filter-wrap`:** `reviews/feed-filter-wrap-review.md` has 2 verdicts, both `APPROVED` (lines 81 and 201). This matches "2 (approved, approved ...)".
- **Cleanup:** `agent-browser --session code-review close` and the probe session were closed. The dev server PID was killed, and `lsof -iTCP:3000 -sTCP:LISTEN` found 0 listeners. `agent-browser session list` showed `No active sessions`. `git status --porcelain` showed 0 changes.
- **Skipped:** nothing. All 7 routes exist on this branch, and the branch changes no screen.

### Findings & Feedback

1. **specs/stage-1-checks.md:39 (Minor):** "14 chips in a box of at most 736px" is wrong. The bar is 768px wide at 1280 (measured `clientWidth` 768), and the same bullet's own proof says `feed-filter-bar 1465>768`. 736px is the width at 768 only. Suggested fix: "a box of at most 768px".
2. **tests/navigation-headed.sh:159-163 (Minor):** the three Not Found direct links check only the path and that there is exactly one h1. The h1 text is not checked. If `/posts/nope` rendered the wrong screen under the same URL (for example the Feed, which also has one h1), the step would still pass. The spec table's "(`Post Not Found`)" labels come from reading the output, not from the script. Suggested fix: give `check` an optional expected-h1 argument, at least for the 3 Not Found cases. The direct-link steps could also require `marker=0`, to prove a real reload happened.
3. **tests/navigation-headed.sh:167-168 (Minor):** if `agent-browser console` or `errors` itself fails (for example, the session died), `grep -c` prints `0` and the console step passes. Suggested fix: save the output to a variable and add a FAIL when the command's exit status is not 0.
4. **tests/navigation-headed.sh:126-130 (Minor):**
   - Problem 1: `for size in $SIZES` is unquoted, so glob characters expand. `SIZES='*'` turned into repo file names; each was rejected safely, but `set -f` or `read -ra` is cleaner.
   - Problem 2: SIZES is checked only after the browser has launched.
   - Suggested fix: check every size up front, next to the BASE_URL and PAUSE checks, so a bad value exits 1 without opening a browser.
5. **specs/stage-1-checks.md:109 (Minor, existing row in the table this branch edits):** the `docs/stage-1-github-check` row still says "see report | see report". Its report, `reviews/stage-1-github-check-review.md`, has 1 review ending in `APPROVED`. Suggested fix: "1 | APPROVED", like the `fix/feed-filter-wrap` row added here.

### Verdict

APPROVED

---

## Review 2

### Review Summary: docs/headed-navigation-test

- **Reviewed commit:** 8afbd09
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - `git log --oneline main..HEAD` shows 4 commits: ca2d895, 44ea6cd, b60f796 (review 1) and 8afbd09 (fixes).
  - `git diff --stat main...HEAD` shows 6 files, 345 insertions and 4 deletions: CLAUDE.md, README.md, reviews/headed-navigation-test-review.md, specs/stage-1-checks.md, specs/stage-1.md and tests/navigation-headed.sh.
  - No file under `src/` changed. The script is still git mode `100755`.
  - `#!/usr/bin/env bash` resolves to `/bin/bash` 3.2.57.
- **TypeScript:** `npx tsc --noEmit` exited 0, with 0 `error TS` lines.
- **Build:** `npm run build` exited 0 (37 modules transformed). `git status --porcelain` showed 0 changes afterwards.
- **Dependencies:**
  - `package.json` dependencies are only `react` 19.3.1 and `react-dom` 19.3.1.
  - devDependencies are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - A grep of `src/` for imports that are not relative and not `react`/`react-dom` found 0 matches.
- **Review 1, finding 1 (736px vs 768px): resolved.** `specs/stage-1-checks.md:39` now says "a box of at most 768px", and a grep finds no `736px` in the file.
- **Review 1, finding 2 (h1 text, marker on direct links): resolved, with one gap (see Finding 1).**
  - `check` (lines 125-137) requires `path=$2|h1count=1|marker=$3|noscroll=1|` as a prefix and `|h1=<h1_for path>` as a suffix.
  - Click steps 01-12 and the 14 Back/Forward steps pass `1`. The 7 direct-link steps pass `0`.
  - In the default run, the output has 78 lines with `marker=1` (3 x 26) and 21 with `marker=0` (3 x 7).
- **`h1_for` matches the real h1 for all 11 routes:**
  - By code: `FeedPage.tsx:21` renders "Community feed". `PostDetailPage.tsx:47` renders "Post by {author.displayName}". `ProfilePage.tsx:64` renders `{user.displayName}`.
  - The three Not Found h1 texts are at `PostDetailPage.tsx:27` ("Post Not Found"), `ProfilePage.tsx:35` ("User Not Found") and `App.tsx:40` ("Page Not Found").
  - In `mockData.ts`, p1 is by u1 (Alex Rivera), p2 by u2 (Elena Rostova) and p3 by u3 (Dr. Bartholomew Montgomery-Wellington III). Sara Lin is u4.
  - In the browser, my `code-review` session read the same 11 h1 texts on `/`, `/posts/p1`, `/posts/p2`, `/posts/p3`, the four profiles, `/posts/nope`, `/profile/nobody` and `/no-such-page`, each with `h1` count 1.
- **The h1 check can fail:**
  - I copied the script to a temp folder outside the repo and changed one line: `/posts/nope` now expected "Post Missing". `diff` showed only line 117.
  - `HEADED=0 PAUSE=0.3 SIZES=375x667` printed `FAIL  open + refresh /posts/nope  expected ... h1=Post Missing  (...|h1=Post Not Found)` and `RESULT: 33 passed, 1 failed`, exit 1.
  - The temp copy was deleted afterwards.
- **Review 1, finding 3 (console failures): resolved.**
  - By code read: lines 198-199 use `$(ab console) || console_ok=0` and `$(ab errors) || console_ok=0`.
  - Tested with the unmodified repo script and a temp `agent-browser` wrapper placed first on `PATH`. The wrapper made only the bare `console` call, or only the bare `errors` call, exit 1. Both runs printed `FAIL  console: agent-browser console or errors did not run` and `RESULT: 33 passed, 1 failed`, exit 1.
  - The wrapper was deleted afterwards.
- **Review 1, finding 4 (SIZES): resolved.** I ran these with no dev server running. Each one exited 1 at the validation step (lines 51-61), before the curl check and before any browser opened. `agent-browser session list` showed `No active sessions` before and after.
  - `SIZES='*'` printed `Invalid size '*'`, exit 1.
  - `SIZES=bad` printed `Invalid size 'bad'`, exit 1.
  - `SIZES='375x667 $(touch <scratch>/x)'` printed `Invalid size '$(touch'`, exit 1. `ls <scratch>/x` gave `No such file or directory`.
  - `SIZES=' '` printed `SIZES is empty`, exit 1. `SIZES='375x667 12x12'` and `SIZES=99999x1` also exited 1.
- **Review 1, finding 5 (github-check row): resolved.** The row now says `1 | APPROVED`. `reviews/stage-1-github-check-review.md` has 1 review (`## Review 1`), and line 59 is `APPROVED`.
- **Default headless run:**
  - `HEADED=0 PAUSE=0.3 tests/navigation-headed.sh` printed `RESULT: 100 passed, 0 failed`, exit 0, with 0 `FAIL` lines.
  - The user agent was `HeadlessChrome/159.0.0.0`.
  - 99 lines contain `noscroll=1|sideways=|`.
- **Headless run at 320x700:** `HEADED=0 PAUSE=0.3 SIZES="320x700" tests/navigation-headed.sh` printed `RESULT: 34 passed, 0 failed`, exit 0.
- **The spec text from 8afbd09 matches the script and my runs:**
  - The 12, 14 and 7 step counts per size are correct.
  - The totals are correct: 100 at the default sizes and 34 at 320x700.
  - The h1 examples are correct: `Post Not Found`, `User Not Found`, `Page Not Found`.
  - "Rejected before a browser opens" is true for both an invalid size and a bad `BASE_URL`, since both checks come before line 144.
  - "The console step also fails if ... cannot run" is true; the wrapper test above shows it.
  - One sentence goes too far: "Direct-link steps check that the marker is gone, which proves a real reload happened" (see Finding 1).
- **Responsive layout:** `scrollWidth <= innerWidth` was `true` on all 7 routes at 1280x800 and at 375x667 (`innerWidth` read as 1280 and 375).
- **Touch targets at 375:** every control was at least 44x44.
  - On the Feed: like 148.5x44, comment 148.5x44, logo 137.7x44, filter chip 110.25x44, Publish 148.4x44.
  - On `/posts/p1`: Back to Feed 141x44, like 242.4x44, comment submit 44x44.
- **Router:**
  - At 375 I clicked refs from `snapshot -i`: the author link (@e37) went to `/profile/b_montgomery_wellington`, and "View discussion with 0 comments" (@e52) went to `/posts/p3`.
  - Back, Back, Forward, Forward gave `/profile/b_montgomery_wellington`, `/`, `/profile/b_montgomery_wellington`, `/posts/p3`. The h1 was correct each time, and the `window` marker stayed `true`.
  - Opening `/profile/b_montgomery_wellington` directly and reloading showed the same h1, with the marker `false`.
- **Edge cases at 375:**
  - The long-name h1 is 309px wide, with its right edge at 342, scrollWidth 309 equal to clientWidth 309, on 2 lines.
  - On `/posts/p2`, `.expanded-post-content` has scrollWidth 317 equal to clientWidth 317, and the page is 375 wide.
  - On `/profile/elena_dev`, the avatar is `role=img` with label `Elena Rostova avatar` and text `ER`.
  - Empty states: `/posts/p3` shows "No comments yet" (`true`) and `/profile/sara_codes` shows "No posts yet" (`true`). With `devpulse_posts_v1` set to `[]`, the Feed shows "No pulses found" (`true`). Storage was cleared afterwards.
- **Console in my `code-review` session:**
  - `agent-browser console` exited 0 with 87 lines: 58 `[debug]` and 29 `[info]`.
  - After removing the Vite HMR "[vite] connecting/connected" lines and the React DevTools download banner, 0 lines were left. So: 0 warnings and 0 errors.
  - `agent-browser errors` exited 0 with 0 bytes.
- **Text hygiene:**
  - `git diff main...HEAD` has 0 U+2014 (em dash) and 0 U+2013. The script, the spec and the review file also have 0 em dashes.
  - A grep of added lines for `/Users/`, `/home/`, `~/`, email domains and personal names matched 2 lines. Both are false positives in the saved review 1 text: the `example.com` test input, and the sentence describing the grep itself.
- **Cleanup:**
  - `agent-browser --session code-review close` printed `Browser closed`. `agent-browser session list` showed `No active sessions`.
  - The dev server PID was killed, and `lsof -iTCP:3000 -sTCP:LISTEN` found 0 listeners.
  - The temp script copy and the wrapper were deleted. `git status --porcelain` showed 0 changes.
- **Skipped:** nothing. All 7 routes exist, and the branch changes no screen.

### Findings & Feedback

1. **tests/navigation-headed.sh:187-191 and specs/stage-1-checks.md:38 (Minor):** the direct-link steps do not prove that the refresh happened.
   - The marker is already gone after `ab open`, because opening a URL is itself a full page load. The exit status of `ab reload` is also ignored.
   - Proof: I ran the unmodified repo script with a temp `agent-browser` wrapper that turned `reload` into a no-op (exit 0). It still printed `RESULT: 34 passed, 0 failed`, exit 0, at 375x667.
   - So the spec sentence "Direct-link steps check that the marker is gone, which proves a real reload happened" only holds for the `open`, not for the "+ refresh" part.
   - Suggested fix: after `ab open`, set `window.__navMarker = 1`, then run `ab reload || echo "reload failed"`, then `check ... 0`. Alternatively, change the spec wording to "proves a full page load".
2. **tests/navigation-headed.sh:159 (Minor, by code read):** the exit status of `ab set viewport` is ignored, and the window size is never checked.
   - If the resize failed, the 33 steps would run at the previous size but be reported under the new size heading.
   - Suggested fix: check the exit status, or compare `window.innerWidth` to `${size%x*}` once per size (or inside `state`), and FAIL when they differ.

All 5 findings from review 1 are resolved. Finding 1 above is a remaining gap in the second half of review 1's finding 2 (the reload proof). It does not block approval.

### Verdict

APPROVED
