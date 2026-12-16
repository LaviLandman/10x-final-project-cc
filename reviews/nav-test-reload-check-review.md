# Code Review: fix/nav-test-reload-check

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/nav-test-reload-check

- **Reviewed commit:** 4c931d0
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** branch `fix/nav-test-reload-check`, 1 commit ahead of main (`4c931d0 fix(nav-test): prove the refresh reloads, check the window size`). The diff touches 2 files, 28 insertions and 6 deletions: `specs/stage-1-checks.md` (+5/-3) and `tests/navigation-headed.sh` (+23/-3). No `src/` changes. `bash -n tests/navigation-headed.sh` exit 0. The file is still executable (`-rwxr-xr-x`).
- **TypeScript:** `npx tsc --noEmit` exit 0, no output.
- **Production build:** `npm run build` exit 0 (`37 modules transformed`, `built in 63ms`).
- **Zero-dependency:** `package.json` dependencies are `react` and `react-dom` (19.3.1). devDependencies are `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`, and nothing else. The grep of `src/` for non-relative imports other than `react`/`react-dom` found 0 matches. The grep for `react-router|tailwind|bootstrap|@mui` in `src` and `package.json` exited 1 (no matches).
- **Headless script run at the default sizes:** `HEADED=0 PAUSE=0.3 tests/navigation-headed.sh` gave exit 0 and `RESULT: 103 passed, 0 failed`, with 103 `PASS` lines and 0 `FAIL` lines.
  - It printed `PASS  viewport 1280x800 (window is 1280x800)`, plus the same for `768x1024` and `375x667`, then `PASS  console: 0 warnings, 0 errors`.
  - 78 lines had `marker=1` (3 x 26 click and Back/Forward steps). All 21 `open + refresh` lines had `marker=0`. 99 lines had `noscroll=1|sideways=|`. The user agent was `HeadlessChrome/159.0.0.0`.
  - This confirms 34 checks per size (1 window size + 12 click + 14 Back/Forward + 7 direct links), plus 1 console check.
- **Headless run at 320x700:** `HEADED=0 PAUSE=0.3 SIZES="320x700" tests/navigation-headed.sh` gave exit 0 and `RESULT: 35 passed, 0 failed`. It printed `PASS  viewport 320x700 (window is 320x700)`, 7 out of 7 direct links had `marker=0`, and 33 lines had `noscroll=1|sideways=|`.
- **Saved headed output:** the git-ignored `artifacts/2026-12-16_headed_navigation_test_output.txt` has a timestamp that matches the commit time. It shows the user agent `Chrome/159.0.0.0` (no `HeadlessChrome`), 3 `PASS  viewport` lines, 103 `PASS` lines and `RESULT: 103 passed, 0 failed`. This matches the spec's Result line and its new "Window size" row.
- **Fault proofs:** I put a temporary `agent-browser` wrapper in the scratchpad (outside the repo) first on `PATH`. It forwarded to `/usr/local/bin/agent-browser` and changed one subcommand per mode. I did not edit any repository file.
  - (a) `reload` as a no-op with exit 0: exit 1, `RESULT: 82 passed, 21 failed`. All 21 FAIL lines are `open + refresh` steps, and the script printed the actual state, e.g. `FAIL  open + refresh /posts/p1  expected path=/posts/p1 marker=0 ... (path=/posts/p1|...|marker=1|...)`. There were 0 other FAILs.
  - (b) `set viewport` ignored with exit 0: exit 1, `RESULT: 1 passed, 3 failed`. It printed `FAIL  viewport 1280x800  (window is 1280x577); skipping this size`, and the same for 768x1024 and 375x667. None of their steps ran. The console check still passed.
  - (c) `reload` exits 1: exit 1, `RESULT: 82 passed, 21 failed`. The 21 lines were `FAIL  open + refresh <path>  (agent-browser reload did not run)`, 3 for each of the 7 paths.
  - Extra check, `set viewport` exits 1 at 320x700: exit 1, `FAIL  viewport 320x700: agent-browser set viewport did not run; skipping this size`, `RESULT: 1 passed, 1 failed`.
  - I deleted the wrapper afterwards: `ls` reported "No such file or directory", and `command -v agent-browser` printed `/usr/local/bin/agent-browser`.
- **Marker order (from reading `tests/navigation-headed.sh:160-212`):**
  - At the start of each size, the order is: `set viewport` -> `open /` (a new document) -> `localStorage.clear()` -> `reload` -> window size check -> `window.__navMarker = 1` -> click chain.
  - The click steps (183-193) and the Back/Forward steps (197, 199) still call `check ... 1`, so they need `marker=1`.
  - The marker that a direct-link step sets after `open` lives on that step's document. The next direct-link step's `open`, and the next size's `open /` + `reload`, both replace that document. So it cannot carry into later click steps. The click-chain marker is also always set again after the size's own reload.
  - Each direct-link step sets the marker itself after `open` (line 205). So before `reload` the state is always `marker=1`, whatever the earlier steps did. Run (a) proves this.
  - In the run output, the size changes over cleanly: `PASS viewport 768x1024` is followed by `01 Feed loads ... marker=1`.
- **Spec numbers:** 103 = 3 x 34 + 1, and "99 screen steps" = 3 x 33. The 320x700 run is 35 = 34 + 1. The new "Window size" row shows `1 / 1 PASS` for each size. All of these match the script and my runs.
  - The "What every step checks" text says that with refresh turned off, all 7 direct-link steps failed, and that a skipped resize failed the size and skipped its steps. My runs (a) and (b) back both statements (see Finding 2 on the wording).
  - The `docs/headed-navigation-test` row says "2 (approved with 5 minor findings, fixed; approved with 2 minor findings) | APPROVED". `reviews/headed-navigation-test-review.md` matches this: Review 1 (commit 44ea6cd) has 5 numbered findings and the verdict APPROVED, and Review 2 (commit 8afbd09) has 2 numbered findings and the verdict APPROVED.
  - The new row for this branch links `nav-test-reload-check-review.md` with "see report". That matches the naming rule. The file does not exist yet, which is expected before this report is saved.
  - The old totals (`100 passed`, `34 passed`) now appear only in the historic text of `reviews/headed-navigation-test-review.md`.
- **Text hygiene:** in the added lines (`git diff main...HEAD | grep '^+'`) I found 0 U+2014 em dashes, 0 matches for absolute home paths, emails or personal names, and 0 non-ASCII characters.
- **Dev server:** started on port 3000 in the background. `curl` returned `200`.
- **Responsive (session `code-review`, `localStorage.clear()` + `reload` first):** `document.documentElement.scrollWidth <= window.innerWidth` was `true` at both 1280x800 and 375x667 on all 7 routes (`/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`). I also checked `/posts/p2` (a long post) at 375: `true`.
- **Touch targets at 375px:** `get box a.back-btn` gave width 141, height 44. `get box .comment-submit-btn` gave 44 x 44. Measured on the Feed:
  - `.like-btn`: 149x44
  - `.comment-btn`: 149x44
  - `a.brand-logo`: 138x44
  - Navbar profile badge: 44x44
  - `a.post-author-link`: 317x44
  - filter chip: 110x44

  On `/posts/p1`: the like button was 242x44 and the comment field was 209x44. Every control I measured is at least 44x44.
- **Router:** I clicked from `snapshot -i` refs. Clicking post text went to `/posts/p1 | h1=Post by Alex Rivera`, and clicking the Navbar badge went to `/profile/alex_ai | h1=Alex Rivera`. Two Backs gave `/posts/p1` then `/ | h1=Community feed`. Two Forwards gave `/posts/p1` then `/profile/alex_ai`. Opening a deep link and reloading rendered `/posts/p3 | h1=Post by Dr. Bartholomew Montgomery-Wellington III` and `/profile/b_montgomery_wellington | h1=Dr. Bartholomew Montgomery-Wellington III`.
- **Edge cases at 375px:**
  - Long name: the h1 on `/profile/b_montgomery_wellington` had scrollWidth 309 = clientWidth 309, and the page fit (`true`).
  - Missing avatar: `/profile/elena_dev` shows `avatar-fallback` with `role="img"`, `aria-label="Elena Rostova avatar"` and text `ER`.
  - 0 posts: `/profile/sara_codes` shows "0 posts ... No posts yet".
  - 0 comments: `/posts/p3` shows "No comments yet on this exploratory pulse".
  - Filter: `#Edge` shows 1 article. Every current chip matches at least one post, so I could not produce an empty filter in the UI. I read the "No pulses found" empty state in the code instead (`src/pages/FeedPage.tsx:55-58`).
- **Console:** after all navigation, `agent-browser --session code-review console` had 0 `[warn|warning|error]` lines and `errors` had 0 lines. The only lines were `[debug] [vite] connecting... / connected.` and the `[info]` React DevTools download banner, which I ignored as allowed.
- **Cleanup:** `agent-browser --session code-review close` printed `Browser closed`, and `agent-browser session list` printed `No active sessions`. The script's own `devpulse-nav` session is closed by its EXIT trap. I stopped the Vite process by its saved PID. `lsof -iTCP:3000 -sTCP:LISTEN` exited 1, so nothing is listening.
- **Skipped:** none of the listed routes. The branch changes no screens, so I ran the screen checks against the current app as a regression check.

### Findings & Feedback

1. **tests/navigation-headed.sh:169 (Minor):** the exit status of the setup `ab reload` (after `localStorage.clear()`, at the start of each size) is still not checked. In fault run (c) the wrapper refused 24 reloads but there were only 21 FAILs; the 3 setup reloads failed silently. When that reload does not run, the page keeps its in-memory app state from before the clear, so "each run starts from the mock data" is not guaranteed for that size. The impact is low because the test does no likes or comments. Suggested fix: use the same pattern as line 206, `if ! ab reload >/dev/null; then fail=$((fail + 1)); echo "FAIL  reset $size: agent-browser reload did not run; skipping this size"; continue; fi`.
2. **specs/stage-1-checks.md:38 (Minor):** "with refresh turned off on purpose, all 7 direct-link steps failed" is correct per size, but at the default sizes the fault run gives 21 failures (7 per size x 3). Suggested wording: "all 7 direct-link steps failed at every size (21 in total)". This leaves no doubt about which run the claim refers to.
3. **specs/stage-1-checks.md:112 (Minor, optional):** the `docs/headed-navigation-test` row says "approved with 2 minor findings" but does not say where they were handled. The first row's style ("fixed") suggests adding "(fixed in `fix/nav-test-reload-check`)".

### Verdict

APPROVED
