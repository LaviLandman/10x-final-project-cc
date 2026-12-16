# Code Review: docs/sync-after-nav-tests

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/sync-after-nav-tests

- **Reviewed commit:** 265a7dc
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 103 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - Branch `docs/sync-after-nav-tests`, one commit `265a7dc` on top of main `be1e10d`.
  - `git diff --stat main...HEAD`: 5 files, 70 insertions, 17 deletions. The files are `.agents/subagents/code-reviewer.md`, `.claude/agents/code-reviewer.md`, `CLAUDE.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`.
  - `git diff --stat main...HEAD -- src tests package.json package-lock.json` printed nothing, so this is a docs-only change.
  - Working tree before and after the review: `git status --porcelain` printed 0 lines.
- **Claim 1 (reviewer instructions):**
  - I stripped the frontmatter from both reviewer files and ran `diff` on the bodies: exit 0, so they are identical.
  - Each file keeps its own frontmatter: `tools: Read, Grep, Glob, Bash` in the `.claude` file and `tools: ["read", "bash"]` in the `.agents` file.
  - The new text has the 3 viewports (`1280 800`, `768 1024`, `375 667`), the three-part `eval`, the Navigation test step and the `Navigation Test` header line.
  - Checklist item 3 now matches the procedure, and I found nothing that contradicts another part of the file.
- **Claim 2 (CLAUDE.md and AC-7):**
  - The CLAUDE.md ground rule now says: "Nothing may scroll sideways at any width: neither the page nor anything inside it", at 375px, 768px and desktop width.
  - `specs/stage-1.md` AC-7 now covers 375px and 768px, says "neither the page nor anything inside it", and requires 44x44px buttons at 375px.
  - Both match the headed test section and the spec's filter bar text (`specs/stage-1.md:25`: "nothing scrolls sideways, neither the page nor the bar").
- **Claim 3 (Display note):**
  - I verified the note against the old code. At `613e833`, `.feed-filter-bar` had `overflow-x: auto` and `.feed-filter-tags` had no `flex-wrap` (`git show 613e833:src/styles/Feed.css`).
  - `src/` did not change between `613e833` and `941f9b2` (`git diff --stat` printed nothing). So the bar did scroll inside itself at every width when the Display table was measured.
  - `reviews/feed-filter-wrap-review.md` shows the same thing: the bar measured 1465 wide inside boxes of 616, 351 and 296. The headed section reports `feed-filter-bar 1465>768`.
  - The readability row and the AC-7 row both point to the note. In the diff, only the Evidence cells changed; every `PASS` mark is unchanged.
  - The `#headed-navigation-test` anchor matches the heading `## Headed navigation test`.
- **Claim 4 (review 3 wording and review table):**
  - Line 37 now reads "it sets a marker on the page and a test key in storage...". That is the exact wording suggested by review 3, finding 1 (`reviews/nav-test-reload-check-review.md`).
  - Line 38 now reads "with only the direct-link refresh turned off on purpose, ... 21 in total; with every refresh turned off, each size fails at the reset". That is finding 2's suggestion.
  - The `fix/nav-test-reload-check` row says "3 (all approved...)". `grep` of that review file found 3 `Review Summary` headings (commits 4c931d0, b47ee4c, 3f1efbd), each ending in `APPROVED`.
  - The findings from reviews 1 and 2 are reflected in the current text: the "21 in total" wording, the "fixed in `fix/nav-test-reload-check`" note on the headed-test row, and the reset proof.
  - A "see report" row for `docs/sync-after-nav-tests` was added. Its link target, `reviews/sync-after-nav-tests-review.md`, does not exist yet; step 7 of the workflow creates it.
- **Claim 5 (fresh download and graph):**
  - Graph: I extracted the graph block from `specs/stage-1-checks.md` and compared it with `git log --oneline --graph be1e10d | sed 's/[[:space:]]*$//'`. Both have 76 lines, and `diff` exited 0.
  - Fresh download, repeated by me:
    - `git clone --branch main` into an empty scratch folder gave HEAD `be1e10d`.
    - `npm ci`: "found 0 vulnerabilities". `npx tsc --noEmit`: exit 0. `npm run build`: exit 0 ("built in 284ms").
    - `npx vite --port 3000 --strictPort`: `/` returned 200 and `/profile/alex_ai` returned 200.
    - I stopped Vite by its PID (`lsof` on port 3000: exit 1) and deleted the clone (`ls` reports "No such file or directory").
- **TypeScript:** `npx tsc --noEmit` exit 0, no output.
- **Production build:** `npm run build` exit 0 ("37 modules transformed", "built in 68ms").
- **Zero-dependency check:**
  - `package.json` dependencies: only `react` 19.3.1 and `react-dom` 19.3.1.
  - devDependencies: only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - Non-relative imports in `src/`: 17 `from 'react'` and 1 `from 'react-dom/client'`, nothing else.
- **Sideways check (the new `eval`, extracted byte for byte from `.claude/agents/code-reviewer.md:33`):**
  - I ran it on 11 routes at 3 viewports: `/`, `/posts/p1`, `/posts/p2`, `/posts/p3`, `/posts/nope`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/nobody` and `/nope`.
  - The viewports were `1280x800`, `768x1024` and `375x667`, each confirmed with `innerWidth+"x"+innerHeight`.
  - All 33 results were `"none"`.
- **Sideways check fails when a problem is planted** (live page only, at 768x1024 on `/`):
  - Baseline: `"none"`.
  - I injected a style tag with `.feed-filter-tags{flex-wrap:nowrap}` and `.feed-filter-bar{overflow-x:auto}`. Result: `"feed-filter-bar 1465>736"`.
  - I also added a 3000px-wide div. Result: `"page 3000>768; page scrollX 200; feed-filter-bar 1465>736"`, so all three parts fire.
  - After removing both plants: `"none"`. After `reload`: `"none"`.
- **Touch targets at 375px (`get box`):**
  - Feed: `.like-btn` 148.5x44, `.comment-btn` 148.5x44, `a.brand-logo` 137.7x44, `.filter-chip` 110.25x44.
  - `/posts/p1`: `a.back-btn` 141x44, `.like-btn` 242.4x44, `.comment-submit-btn` 44x44.
  - A scan of every visible `a, button, input, textarea` on `/posts/p1` returned `"0 small"`.
- **Router (1280x800):**
  - I clicked snapshot ref `@e30` (post text) and got `/posts/p1 | h1=Post by Alex Rivera`. I then clicked `@e53` (comment author) and got `/profile/elena_dev | h1=Elena Rostova`.
  - Back, Back gave `/posts/p1`, then `/ | h1=Community feed`. Forward, Forward gave `/posts/p1`, then `/profile/elena_dev`.
  - A `window` marker stayed `1` throughout, so there was no reload.
  - Deep link + `reload` rendered `/posts/p3 | h1=Post by Dr. Bartholomew Montgomery-Wellington III`, `/profile/b_montgomery_wellington | h1=Dr. Bartholomew Montgomery-Wellington III` and `/posts/nope | h1=Post Not Found`. The marker was `undefined` each time, which proves a real reload.
- **Edge cases at 375px:**
  - Long name: h1 scrollWidth/clientWidth 309/309, height 46 (two lines), `fit=true`.
  - Missing avatar: `/profile/elena_dev` shows `.avatar-fallback` with `img|Elena Rostova avatar|ER` (role, aria-label, initials).
  - Long post: `/posts/p2` has 0 text blocks wider than their box, and the page scrollWidth is 375.
  - 0 posts on a profile: `/profile/sara_codes` "No posts yet" `true`.
  - 0 comments: `/posts/p3` "No comments yet" `true`, "Discussion (0)" `true`.
  - 0 posts in the feed: with `devpulse_posts_v1` set to `[]`, "No pulses found" `true`. After `localStorage.clear()` and `reload`, the feed showed 4 posts again.
  - Empty filter: every chip matches at least one post, so I did not test this in the UI. The empty state shares the "No pulses found" block (`src/pages/FeedPage.tsx:57`).
- **Navigation test:**
  - `HEADED=0 tests/navigation-headed.sh` exit 0, `RESULT: 103 passed, 0 failed`, 0 `FAIL` lines.
  - The sections ran at 1280x800, 768x1024 and 375x667, plus the console check.
  - 11 distinct `path=` values appeared in the output, which matches "11 routes" in the new instruction.
  - The script's `SIDEWAYS_JS` has the same three checks as the instructions `eval`.
- **Console:**
  - `agent-browser --session code-review console` exit 0: 258 lines, 0 `[warn|warning|error]`.
  - Lines: 172 `[debug]` (`[vite] connecting...` / `[vite] connected.`) and 86 `[info]` (React DevTools download banner). I ignored the banner and the Vite messages as allowed.
  - `errors` exit 0, 0 lines.
- **Text hygiene (75 added lines):** 0 U+2014 (em dash), 0 U+2013, 0 home paths (`/Users/`, `/home/`, `~/`), 0 email addresses, 0 occurrences of the owner's name.
- **Cleanup:**
  - `agent-browser --session code-review close` printed "Browser closed", and `session list` printed "No active sessions". The script's `devpulse-nav` session is closed by its EXIT trap.
  - I stopped both Vite runs (the repo and the clone) by their saved PIDs: `ps -p` exit 1, `lsof -iTCP:3000 -sTCP:LISTEN` exit 1.
  - Temporary files are only in the session scratchpad.
- **Skipped:** none. The branch changes no screens, so I ran the screen checks against the current app as a regression check.

### Findings & Feedback

1. **.claude/agents/code-reviewer.md:32-33 and .agents/subagents/code-reviewer.md:32-33 (Minor, optional):** the sideways check is given as bare JavaScript, not as a ready-to-run command, and it says it "must return `none`". `agent-browser eval` prints JSON, so the actual output is `"none"` with quotes. A future reviewer can still work this out, but the step would be fully copy-paste ready if it said: run `agent-browser --session code-review eval "<the code below>"`, which must print `"none"`. The code uses only single quotes, so it is safe inside the double quotes.

### Verdict

APPROVED

---

## Review 2

### Review Summary: docs/sync-after-nav-tests

- **Reviewed commit:** bf7f93d
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 103 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - The branch is `docs/sync-after-nav-tests` with 3 commits on top of main: `265a7dc`, `f03ef13` (review 1 report) and `bf7f93d` (new).
  - `git diff --stat main...HEAD` shows 6 files, 181 insertions and 17 deletions. The files are both reviewer files, `CLAUDE.md`, `reviews/sync-after-nav-tests-review.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`.
  - `git diff --stat main...HEAD -- src tests package.json package-lock.json` printed nothing, so this is still a docs-only branch.
  - `git status --porcelain` printed 0 lines before and after the review.
  - I followed the instructions in `.claude/agents/code-reviewer.md` as they are on this branch (HEAD `bf7f93d`).
- **Review 1 finding 1 is fixed, and nothing else changed (`git show bf7f93d`):**
  - The commit changes 2 files with 4 insertions and 4 deletions. In each reviewer file it changes only lines 32 and 33.
  - Line 32 now says: "Run this command; it must print `"none"` (with the quotes, because `eval` prints JSON)".
  - Line 33 is now a full command: `agent-browser --session code-review eval "(...)"`.
  - The only change to the code itself is `if (scrollX !== 0)` becoming `if (scrollX)`. `scrollX` is always a number, so any nonzero value, negative included, is still reported. The logic is the same.
  - `grep -c '!'` on the extracted command printed `0`.
  - Line 33 is byte-identical in both files (`cmp` exit 0).
  - With the frontmatter removed, the two bodies are identical (`diff` exit 0).
  - Each file keeps its own frontmatter: `tools: Read, Grep, Glob, Bash` in the `.claude` file and `tools: ["read", "bash"]` in the `.agents` file.
  - The rest of the branch diff (CLAUDE.md, AC-7, the Display note, the review table, the graph) is the same as in review 1.
- **The line-33 command, run as-is:**
  - I extracted line 33 with `sed -n 33p`, removed only the leading and trailing backtick, saved it to a scratch file, and ran it with `bash <file>`.
  - Routes: `/`, `/posts/p1`, `/posts/p2`, `/posts/p3`, `/posts/nope`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/nobody` and `/nope`.
  - Viewports: 1280x800, 768x1024 and 375x667, each confirmed with `innerWidth+"x"+innerHeight`.
  - All 33 runs printed `"none"` with exit 0.
  - On `/` at 768x1024 the same file also printed `"none"` under `zsh` and under `bash -i` with history expansion turned on (`set -o history -H`).
  - One run of my own loop was invalid: zsh did not split `"$vp"`, so the viewport stayed at 1280x577. I did not count that run and repeated it with explicit width and height. The 33 results above come from the repeat.
- **The check reports all three parts when a problem is planted** (live page only, `/` at 768x1024):
  - Baseline: `"none"`.
  - With a style tag setting `.feed-filter-tags{flex-wrap:nowrap}` and `.feed-filter-bar{overflow-x:auto}`, the result was `"feed-filter-bar 1465>736"`.
  - With a 3000px-wide div added as well, the result was `"page 3000>768; page scrollX 200; feed-filter-bar 1465>736"`. All three parts fired, with the same output in bash and zsh.
  - After removing both plants: `"none"`. After `reload`: `"none"`.
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Production build:** `npm run build` exited 0 ("37 modules transformed", "built in 65ms").
- **Zero-dependency check:**
  - `dependencies`: only `react` 19.3.1 and `react-dom` 19.3.1.
  - `devDependencies`: only `@types/react` 19.3.4, `@types/react-dom` 19.3.0, `@vitejs/plugin-react` 6.3.1, `typescript` 7.0.2 and `vite` 8.4.4.
  - Non-relative imports in `src/`: 17 `from 'react'` and 1 `from 'react-dom/client'`, nothing else.
  - `dangerouslySetInnerHTML` appears 0 times in `src/`.
- **Touch targets at 375px (`get box`):**
  - Feed: `.like-btn` 148.5x44, `.comment-btn` 148.5x44, `a.brand-logo` 137.7x44, `.filter-chip` 110.25x44.
  - `/posts/p1`: `a.back-btn` 141x44, `.like-btn` 242.4x44, `.comment-submit-btn` 44x44.
  - I also scanned every visible `a, button, input, textarea` on 7 routes (`/`, `/posts/p1`, `/posts/p3`, and the profiles of alex_ai, elena_dev, b_montgomery_wellington and sara_codes). Each route returned `"0 small"`.
- **Router (1280x800, with a `window` marker set to 1 on the feed):**
  - Clicking `@e38` (the p3 post text) gave `/posts/p3 | h1=Post by Dr. Bartholomew Montgomery-Wellington III | m=1`.
  - Clicking `@e50` (the author link) gave `/profile/b_montgomery_wellington | m=1`.
  - Back, Back gave `/posts/p3`, then `/ | h1=Community feed`. Forward, Forward gave `/posts/p3`, then `/profile/b_montgomery_wellington`.
  - The marker stayed `1` throughout, so the page never reloaded.
  - Deep link plus `reload` on `/posts/p3`, `/profile/b_montgomery_wellington`, `/posts/p1` and `/profile/elena_dev` rendered the same `h1` each time. The marker went from `2` to `undefined`, which proves a real reload.
- **Edge cases at 375px:**
  - Long name: the h1 has scrollWidth/clientWidth 309/309, height 46 (two lines) and right edge 342, `fit=true`.
  - Missing avatar: `/profile/elena_dev` shows `img|Elena Rostova avatar|ER` (role, aria-label, initials).
  - Long post: `/posts/p2` has 0 text blocks wider than their box, and the page scrollWidth is 375.
  - Empty states:
    - `/profile/sara_codes` "No posts yet": `true`.
    - `/posts/p3` "No comments yet" and "Discussion (0)": `true true`.
    - With `devpulse_posts_v1` set to `[]`, the feed shows "No pulses found": `true`. After `localStorage.clear()` and `reload`, the feed had 4 articles again.
  - Empty filter: every chip matches at least one post, so I could not test this in the UI. It uses the same "No pulses found" block (`src/pages/FeedPage.tsx:57`).
- **Navigation test:**
  - `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 103 passed, 0 failed` and 0 lines containing `FAIL`.
  - It ran sections at 1280x800, 768x1024 and 375x667, and printed `PASS  console: 0 warnings, 0 errors`.
  - The output has 11 distinct paths: `/`, `/posts/p1`, `p2`, `p3`, `nope`, `/profile/alex_ai`, `b_montgomery_wellington`, `elena_dev`, `nobody`, `sara_codes` and `/no-such-page`. Every step shows `sideways=` empty and `noscroll=1`.
- **Console:**
  - `agent-browser --session code-review console` exited 0 with 288 lines. There were 0 `[warn]` or `[error]` lines.
  - The 192 `[debug]` lines are the Vite messages `[vite] connecting...` and `[vite] connected.`. The 96 `[info]` lines are the React DevTools "Download the React DevTools..." banner. I ignored both, as the instructions allow.
  - `errors` exited 0 with 0 lines.
  - The Vite log had 0 lines matching `warn` or `error`.
- **Text hygiene (added lines in `git diff main...HEAD`):**
  - 0 U+2014 (em dash), 0 email addresses, and 0 matches for the owner's name.
  - The only `/Users/` match is in review 1's saved text, where it names the search pattern. It is not a real path.
  - In `bf7f93d` alone: 0 em dashes and 0 `!` characters.
- **Cleanup:**
  - I started Vite only with `npx vite --port 3000 --strictPort` (no `--host`).
  - `agent-browser --session code-review close` printed "Browser closed", and `session list` printed "No active sessions".
  - I stopped Vite by its saved PID: `kill` exit 0, `ps -p` exit 1, `lsof -iTCP:3000 -sTCP:LISTEN` exit 1.
  - Temporary files are only in the session scratchpad.
- **Skipped:** none. The branch changes no screens, so I ran all screen checks against the current app as a regression check.

### Findings & Feedback

None.

### Verdict

APPROVED
