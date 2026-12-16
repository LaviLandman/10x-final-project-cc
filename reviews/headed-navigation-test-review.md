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
