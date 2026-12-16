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
