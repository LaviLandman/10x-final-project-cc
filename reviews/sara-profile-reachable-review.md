# Code Review: fix/sara-profile-reachable

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/sara-profile-reachable

- **Reviewed commit:** 36d1a9c
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 112 passed, 0 failed`; at `SIZES="320x700"`: `RESULT: 38 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** branch `fix/sara-profile-reachable`, 1 commit (`36d1a9c`). It changes 4 files, 33 insertions and 20 deletions: `specs/stage-1-checks.md`, `specs/stage-1.md`, `src/data/mockData.ts`, `tests/navigation-headed.sh`. I read the full diff, plus `src/context/AppContext.tsx`, `src/components/CommentCard.tsx` and `src/components/BackToFeedLink.tsx`.
- **The data matches the claim:** `mockData.ts` has new comment `c4` with `postId: 'p4'` and `authorId: 'u4'`, posted 20 hours ago. Post p4 was posted 28 hours ago, so the comment comes after it. p4 `commentsCount` is now 1. p3 still has `commentsCount: 0` and no comments. No post has `authorId: 'u4'`. The count on screen is worked out from the comments themselves (`AppContext.tsx:112`), so the stored `commentsCount` only keeps the data consistent.
- **`npx tsc --noEmit`:** exit 0, no output.
- **`npm run build`:** exit 0. Vite built 37 modules into `dist/` (JS 247.07 kB).
- **Dependencies:** `package.json` has `dependencies` = `react` and `react-dom` only, and `devDependencies` = `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. The import grep in `src/` found 0 imports that are not relative or `react`/`react-dom`. The grep for `react-router|tailwind|bootstrap|@mui` found nothing (exit 1). The grep for `dangerouslySetInnerHTML` found nothing (exit 1).
- **New comment on screen (localStorage cleared first, 1280px):**
  - The feed card's comment link for p4 has `aria-label` "View discussion with 1 comment".
  - `/posts/p4` shows `h1` "Post by Alex Rivera", `Discussion (1)`, 1 `.comment-card`, and the author link `/profile/sara_codes` = "Sara Lin @sara_codes". The comment says "20h ago" and the post says "1d ago". There is no "No comments yet".
- **Sara's profile reached by clicking:** from the feed I clicked the p4 post text (snapshot ref), then the "Sara Lin @sara_codes" link (ref).
  - Result: `/profile/sara_codes | Sara Lin | marker 1 | No posts yet: true`. Marker 1 means there was no page reload.
  - Browser Back went to `/posts/p4`, then Forward to `/profile/sara_codes`. Back x2 went to `/` and Forward x2 to `/profile/sara_codes`. The marker stayed 1 every time.
- **Sideways check (the command from the instructions):** I opened and then reloaded each of 8 routes at 1280x800, 768x1024 and 375x667: `/`, `/posts/p1`, `/posts/p3`, `/posts/p4`, and the profiles `alex_ai`, `elena_dev`, `b_montgomery_wellington`, `sara_codes`.
  - All 24 runs printed `"none"`.
  - At every width: `/posts/p4` showed `Discussion (1)`, `/posts/p3` showed `Discussion (0)` plus the "No comments yet" empty state, `/profile/sara_codes` showed "No posts yet", and the p4 card on `/` and on `/profile/alex_ai` said "View discussion with 1 comment".
- **Touch targets at 375px:**
  - On `/posts/p4`, `get box`: `a.back-btn` 141x44, `a.comment-author-link` (Sara) 138x44, `button[type=submit]` 44x44. The like button is 244x44 and the post author link 317x44.
  - "none under 44" for every link and button on `/posts/p4`, `/`, `/profile/sara_codes`, `/posts/p3`, `/profile/elena_dev` and `/profile/b_montgomery_wellington`.
- **Router and deep links:** the click and Back/Forward results are above. Opening and then reloading `/posts/p4` and the other 7 routes rendered the same `h1` each time. The navigation test also refreshes 7 direct links at each size, all PASS.
- **Edge cases (375px):**
  - Long name: the `h1` on `/profile/b_montgomery_wellington` is 46px high (2 lines), with scrollWidth 309 = clientWidth 309 and right edge 342 ≤ 375.
  - Long post: `/posts/p2` has 0 paragraphs wider than their box.
  - Missing avatar: on `/profile/elena_dev` the badge reads `Elena Rostova avatar=ER`.
  - New comment text: `#comment-c4 .comment-text` has scrollWidth 249 ≤ clientWidth 249, so it wraps.
  - Empty feed: with `devpulse_posts_v1 = []` saved in storage, the feed shows "No pulses found".
  - Not checked: the empty filter state (no UI path reaches it; see `specs/stage-1.md` line 31).
- **Navigation test, default sizes:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 112 passed, 0 failed`. There were 0 `FAIL` lines and 0 "click failed" lines.
  - New steps at each size: `PASS 02 post text -> /posts/p4 (h1=Post by Alex Rivera)`, `PASS 03 comment author -> /profile/sara_codes (0 posts) (h1=Sara Lin)`, `PASS 04 Back to Feed -> Feed`.
  - 15 click-chain PASS lines at 375x667. `Back 7` ends on `/profile/elena_dev` and `Forward 7` on `/posts/p3`. `PASS console: 0 warnings, 0 errors`.
- **Navigation test, 320x700:** `HEADED=0 SIZES="320x700" tests/navigation-headed.sh` exited 0 with `RESULT: 38 passed, 0 failed`.
- **Test totals checked against the code:** per size, 1 viewport + 15 clicks + 14 Back/Forward + 7 direct links = 37 checks. 3 x 37 + 1 console = 112. Screen steps: 3 x 36 = 108. At 320x700: 37 + 1 = 38. All of these match `stage-1-checks.md`.
- **Back/Forward paths still match the chain:** `Back to Feed` is a `Link to="/"` (`BackToFeedLink.tsx`), so it adds a new history entry and does not go back. Step 05 (p1) followed by browser Back (step 06) leaves step 07 to replace the forward entry. That keeps the last 7 history entries the same as before. `back_paths` and `forward_paths` (`tests/navigation-headed.sh:220-222`) are correct and unchanged.
- **Docs that might rely on the old counts:** I grepped every tracked file outside `reviews/` for `3 comments`, `0 comments`, `no comments`, `commentsCount`, `Posts 3 and 4`, `p4`, `Post 4`, `sara`, and the old totals `103`, `99`, `34`, `35`, `12 / 12`, `12-step`.
  - Old totals: 0 stale hits.
  - Remaining hits are still correct: `README.md:13` ("a post with no comments" = p3), the spec's p3 "Zero Comments Post", and the stage-1-checks empty states (p3, Sara "No posts yet").
  - The code does not depend on the order of the comment list: `getPostComments` sorts by `createdAt`.
- **Saved-data follow-up (`stage-1-checks.md:207`):** from the code, the saved posts, likes and comments are each read from `localStorage` at startup and override the mock data whenever a saved value exists (`AppContext.tsx:36-64`). Reset removes the 3 keys and sets the state back to `INITIAL_*` (`AppContext.tsx:203-214`).
  - Browser test: I saved comments without `c4` (stored=3) and reloaded `/posts/p4`. It showed `Discussion (0)` and the empty state. After clicking "Reset mock data" it showed `Discussion (1)` and the stored comments were 4.
  - The follow-up is accurate.
- **Text hygiene of the 33 added lines:** em dashes (U+2014) 0, en dashes 0, any non-ASCII characters 0, home paths 0, emails 0. No personal names except the fictional mock users.
- **Console (review session after all navigation, reloads, Reset and the storage edits):** 183 lines, made up of 122 `[debug]` (the Vite `connecting...`/`connected.` messages) and 61 `[info]` (the React DevTools "Download the React DevTools" banner). Both are ignored as the instructions allow. 0 `[warn]`/`[error]` lines. `agent-browser errors`: 0 lines.
- **Cleanup:** `agent-browser --session code-review close` printed "Browser closed". The Vite PID was killed (exit 0). `lsof -iTCP:3000 -sTCP:LISTEN` exited 1 (nothing listening). `curl` returned `000`. `pgrep -f "vite --port 3000"` exited 1. `agent-browser session list` printed "No active sessions". `git status --short` was empty: no repository files changed. Vite was started with `--port 3000 --strictPort` and without `--host`.
- **Routes skipped:** none from the instructions' list. I also checked `/posts/p4` because this branch changes it.

### Findings & Feedback

1. **`specs/stage-1-checks.md:207`, Minor.** "A data version in the storage keys would handle this" reads as if the keys have no version. They already end in `_v1` (`src/context/AppContext.tsx:24-26`). Suggested wording: "Bumping the `_v1` suffix of the storage keys when the mock data changes would handle this (planned for Stage 2)."
2. **`tests/navigation-headed.sh:220-222`, Minor (coverage).** The 7 x Back / 7 x Forward walk stops at `/profile/elena_dev`, so the script never goes Back from Sara's profile to `/posts/p4`. I checked it by hand (Back to `/posts/p4`, Forward to `/profile/sara_codes`, no page reload). Optional: lengthen the walk to cover the new steps. That would change the totals.
3. **`tests/navigation-headed.sh:226`, Minor (coverage).** The direct-link list does not include `/posts/p4`, the only screen whose content changed. I checked open and reload of `/posts/p4` at all 3 widths (`Discussion (1)`, sideways `"none"`). Optional: add it to the list, which would also change the totals in `stage-1-checks.md`.

No blocking findings.

### Verdict

APPROVED

---

## Review 2

### Review Summary: fix/sara-profile-reachable (Review 2)

- **Reviewed commit:** 350b0f5
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`; at 320x700 `RESULT: 49 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** branch `fix/sara-profile-reachable`. Commits since `main`: 36d1a9c, 1cf09d2, a3625e5, 350b0f5. The diff touches 7 files, 130 insertions and 35 deletions. The fix commits (a3625e5^..HEAD) change only `tests/navigation-headed.sh`, `specs/stage-1-checks.md` and the two reviewer files. The working tree was clean before and after the review.
- **TypeScript:** `npx tsc --noEmit` returned `tsc-exit=0` with no output.
- **Build:** `npm run build` returned `build-exit=0` with "37 modules transformed". The log has 0 lines matching `error|warn`.
- **Dependencies:** `dependencies` = `react` 19.3.1 and `react-dom` 19.3.1. `devDependencies` = `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. Non-relative imports in `src/`: 17 x `react` and 1 x `react-dom/client`, nothing else. `grep dangerouslySetInnerHTML src` found nothing (exit 1).
- **Verify 1, history lists:** I worked out the history from the code. `Link` calls `navigate(to, replace)` with `replace = false` by default, which runs `history.pushState` (`src/router/useRouter.ts`). `BackToFeedLink` (`a.back-btn`), `a.brand-logo`, `a.comment-btn`, `a.post-body-link`, `a.post-author-link` and `a.comment-author-link` are all `Link` elements without `replace`. The only `replace` is the profile URL case fix in `ProfilePage.tsx:21-26`, and it does not fire for the lowercase usernames in the chain.
  - Resulting history: E0 `/`, E1 p4, E2 sara, E3 `/` (Back to Feed pushes), E4 p1. Step 06 Back goes to E3. Step 07's push drops the old E4 and adds a new E4 p1. Then E5 elena, E6 p2, E7 elena, E8 alex, E9 `/`, E10 long-name, E11 `/`, E12 p3.
  - That is 13 entries, the same as the script comment.
  - 12 x Back from E12 gives `/ long / alex elena p2 elena p1 / sara p4 /`, which equals `back_paths` (`tests/navigation-headed.sh:223`).
  - 12 x Forward from E0 gives `p4 sara / p1 elena p2 elena alex / long / p3`, which equals `forward_paths` (`:226`).
  - The run agrees: `PASS  Back 10 (path=/profile/sara_codes ...)`, `PASS  Back 11 (path=/posts/p4 ...)`, `PASS  Back 12 (path=/ ...)`, all with `marker=1`.
- **Verify 2, counts against the code:**
  - Click chain: steps 01-15, so 15.
  - Back and Forward: `{0..11}` twice, so 12 + 12 = 24.
  - Direct links: the `for p in` list at `:231` has 8 paths (5 real screens, 3 Not Found).
  - Per size: 1 + 15 + 24 + 8 = 48. Three sizes give 144, plus 1 console = 145. Screen steps: 47 x 3 = 141. At 320x700: 48 + 1 = 49.
  - Log counts from the default run: 45 click-chain PASS lines, 72 Back/Forward, 24 direct links and 3 viewport. 45 + 72 + 24 = 141.
  - Unique `path=` values in the log: 12.
  - `specs/stage-1-checks.md:43-49`, the script header (`:7-9`) and both reviewer files (12 routes) all match these numbers.
- **Verify 3, stale totals:** I grepped the 39 tracked files outside `reviews/` (lockfile excluded) for 112, 115, 108, 111, 103, 99, 34, 35, 37, 38, 39, 21, `7 direct`, `7 x Back/Forward`, `14 / 14`, `7 / 7`, `12 / 12`, `12-step`, `21 in total`, `11 route`. What remains:
  - The historical manual "7 x Back" check (`specs/stage-1-checks.md:27`). It now also points to the 15-step walk in the test, which is correct.
  - "The 11 routes in the layout table below" (`:28`). The Display table does have 11 rows, so this is correct.
  - `likesCount: 38` in mock data and SVG path numbers, which are unrelated.
  - No stale test totals remain.
- **Verify 4, navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and 0 `FAIL` lines. All 141 screen steps show an empty `sideways=`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh` exited 0 with `RESULT: 49 passed, 0 failed` and 0 `FAIL` lines.
- **Verify 5, follow-up wording (`specs/stage-1-checks.md:207`):** it matches `src/context/AppContext.tsx`.
  - The storage keys are `devpulse_posts_v1`, `devpulse_likes_v1` and `devpulse_comments_v1` (`:23-27`).
  - The comments state uses the saved value whenever the key exists, and falls back to `INITIAL_COMMENTS` only when it is missing (`:57-64`). So a browser with old saved data does not get comment `c4`.
  - `resetToDefaultMockData` removes the keys and restores the mock data (`:202-213`). The Navbar button for it shows the text "Reset".
  - The card count comes from the comments (`enrichPost`, `:112`), so an old saved `commentsCount: 0` on p4 has no effect.
- **Verify 6, text hygiene:** the added lines outside `reviews/` have 0 non-ASCII characters (which rules out em dashes), 0 home paths and 0 email addresses. No personal names were found.
- **Sideways check:** the three-part `eval` returned `"none"` on 24 of 24 route and width pairs: `/`, `/posts/p1`, `/posts/p3`, `/posts/p4` and the 4 profiles, at 1280x800, 768x1024 and 375x667. Each had exactly 1 `h1` with the expected text.
- **Touch targets at 375px (`get box` and `getBoundingClientRect`):**
  - On `/posts/p4`: `a.back-btn` 141x44, `a.comment-author-link` (Sara) 138x44, comment submit 44x44, like 244x44.
  - Feed card for p4: like 149x44, comment link 149x44.
- **Router:**
  - From `/` I clicked p4's text, then Sara Lin through snapshot ref `@e14`. The screen showed `/profile/sara_codes | Sara Lin`.
  - Back took me to `/posts/p4`, then to `/`. Forward took me to `/posts/p4`, then to `/profile/sara_codes`. The marker stayed `true` the whole time, so nothing reloaded.
  - Opening `/profile/sara_codes` and `/posts/p4` directly and then reloading showed the same screen with `marker=false`, which proves a real reload.
- **Edge cases at 375px:**
  - The long name `h1` is 46px high with scrollWidth 309 = clientWidth 309, and its right edge is at 342.
  - Elena's avatar is `role=img` with label "Elena Rostova avatar" and text `ER`.
  - On `/posts/p2`, 0 paragraphs are wider than their box.
  - Sara's profile shows "No posts yet". `/posts/p3` shows "Discussion (0)" and "No comments yet. Start the conversation!".
  - With `devpulse_posts_v1 = []` the feed shows "No pulses found". After clearing storage it shows 4 posts again.
  - `/posts/p4` shows "Discussion (1)" with Sara's comment linking to `/profile/sara_codes`.
- **Console (session `code-review`, after all navigation):** 126 lines: 84 `[debug]` (Vite "connecting..."/"connected" messages) and 42 `[info]` (React DevTools download banner). 0 warnings and 0 errors. `errors` was empty. The Vite server log had 0 lines matching `warn|error`. The navigation test's own console check also passed.
- **Dev server:** started only with `npx vite --port 3000 --strictPort`. It listened on `[::1]:3000`, which is localhost only.
- **Cleanup:** `agent-browser --session code-review close` printed "Browser closed". `kill` of the saved PID exited 0. Afterwards `lsof` found no listener on port 3000 (exit 1) and `curl` returned `000`. The navigation test closes its own `devpulse-nav` session through its exit trap.
- **Skipped:** none of the listed routes. `/posts/p2` was checked as part of the edge cases.

### Findings & Feedback

1. **Minor:** `reviews/sara-profile-reachable-review.md:43` and `:46` contain the non-ASCII character `≤`. They come from the Review 1 report, which was saved word for word, not from the fix commits. Nothing to change unless the project wants ASCII-only review files. In that case, write `<=` in future reports.
2. **Minor:** the Display table in `specs/stage-1-checks.md` (lines 55-67) still lists the 11 routes measured at the time, without `/posts/p4`. The text around it describes that table correctly, and `/posts/p4` is now covered by the navigation test at every size. Optional: add a note under the table that `/posts/p4` is covered by the headed test.

### Verdict

APPROVED
