### Review Summary: fix/feed-filter-wrap

- **Reviewed commit:** 9639a21
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** the branch is `fix/feed-filter-wrap` with 1 commit ahead of `main` (`9639a21 fix(feed): wrap filter chips on tablet and desktop`). `git diff --stat main...HEAD` shows 2 files changed, 13 insertions(+), 4 deletions(-): `specs/stage-1.md` (1 line) and `src/styles/Feed.css`.
  - In the base rules, `overflow-x: auto` was removed from `.feed-filter-bar` and `flex-wrap: wrap` was added to `.feed-filter-tags`.
  - Inside the existing `@media (max-width: 640px)` block, `.feed-filter-bar { overflow-x: auto }` and `.feed-filter-tags { flex-wrap: nowrap }` were added.
  - No TSX changes. `src/pages/FeedPage.tsx` uses the same class names (`feed-filter-bar`, `feed-filter-tags`, `filter-chip`).
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Build:** `npm run build` exited 0 (37 modules transformed, built in 66ms). `git status --porcelain` showed 0 changes afterwards.
- **Dependencies:**
  - `package.json`: dependencies are only `react` 19.3.1 and `react-dom` 19.3.1. devDependencies are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - A grep for non-relative imports in `src/` found only `'react'` (17) and `'react-dom/client'` (1).
- **`@media` count:** `grep -rn "@media" src` finds 5 rules on the branch and 5 on `main` (`git grep`). All 5 are `max-width: 640px` (index.css:88, Feed.css:283, PostDetail.css:206, base.css:279, Profile.css:154). The count did not change.
- **Em dashes:** a byte-level grep for U+2014 in `git diff main...HEAD` returned 0.
- **Spec vs behavior:** the spec says chips wrap above 640px with no sideways scroll, and stay on one swipeable row at 640px and below without page scroll. The browser measurements below match this exactly.
- **Filter bar at 641, 768, 820, 1024 and 1280:**
  - `bar.scrollWidth <= bar.clientWidth` was `true` at every width: 609/609, 736/736, 768/768, 768/768, 768/768.
  - `overflow-x` was `visible` and `flex-wrap` was `wrap`.
  - All 14 chips sat on 3 rows, with 0 chips outside the bar's left or right edge.
  - Page `scrollWidth <= innerWidth` was `true` at every width (docSW equal to innerWidth).
- **Filter bar at 640, 375 and 320:**
  - `overflow-x` was `auto`, `flex-wrap` was `nowrap`, and the 14 chips sat on 1 row.
  - The bar scrolls inside itself: scrollWidth/clientWidth were 1465/616, 1465/351 and 1465/296.
  - Page `scrollWidth <= innerWidth` was `true` at all three widths.
  - Smallest chip at every phone width was 49.8 x 44 px.
  - At 375, setting `bar.scrollLeft = 10000` gave 1114, which equals the maximum, so the last chip is reachable. `window.scrollX` stayed 0.
  - At 375, `get box` gave "All Pulses (4)" 110.25 x 44 and "#A11y" 65 x 44.
- **Wrapped-row chips filter the feed:**
  - At 1280, "#Cloud" (row 2) cut the list from 4 posts to 1 with `aria-pressed` on "#Cloud". Clicking it again restored 4 posts with "All Pulses (4)" pressed.
  - Same result at 1280 for "#A11y" (row 3, top=492): 4 to 1, then back to 4.
  - Same result at 1280 for "#Accessibility" (row 2).
  - "All Pulses" resets the filter.
  - At 768, "#A11y" (row 3) went from 4 to 1 and back to 4.
  - At 375, after scrolling it into view, "#A11y" went from 4 to 1 and back to 4.
- **All routes at 1280 and 375:** page `scrollWidth <= innerWidth` was `true` on all of these: `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/posts/nope` ("Post Not Found"), `/profile/nobody` ("User Not Found"), `/does-not-exist` ("Page Not Found"). `/posts/p2` at 375 was also `true`.
- **Touch targets at 375:** smallest sizes on all routes were like 148.5x44, comment 148.5x44, back 141x44, comment submit 44x44, tag pill 44x44 and nav button 44x44.
- **Router:**
  - Clicking "View discussion with 2 comments" opened `/posts/p1` ("Post by Alex Rivera"). `back` returned to `/` ("Community feed").
  - Clicking the Elena Rostova link opened `/profile/elena_dev`. Then `back` went to `/`, `forward` to `/profile/elena_dev`, and a later `forward` to `/`. URL and h1 followed each step.
  - Deep links `/posts/p1` and `/profile/b_montgomery_wellington` opened directly and rendered the same h1 after `reload`.
- **Edge cases at 375:**
  - The long display name h1 wraps to 2 lines (309px wide, right edge at 342 of 375).
  - Long posts (`/`, `/posts/p1`, `/posts/p2`) have 0 elements past the right edge outside the filter bar.
  - The missing avatar on `/profile/elena_dev` renders `role="img"` with `aria-label="Elena Rostova avatar"` and the text "ER".
  - The 0 comments state on `/posts/p3` shows "No comments yet. Start the conversation!".
  - The 0 posts state on `/profile/sara_codes` shows "No posts yet".
  - Empty filter state: by code read only, `FeedPage.tsx:53-68` shows "No posts currently match the #tag topic filter." and a "Clear filter" button. It cannot be reached in the browser, because chips are built from the tags of existing posts.
- **Console:**
  - `agent-browser console` after all navigation showed 76 `[debug]` and 38 `[info]` lines, with 0 warnings and 0 errors.
  - The ignored lines are only the Vite HMR messages ("[vite] connecting..." / "[vite] connected.") and the React DevTools banner ("Download the React DevTools...").
  - `agent-browser errors` returned 0 lines.
  - The Vite log shows only the startup banner.
- **Cleanup:** the `code-review` browser session was closed and the Vite PID was killed. `lsof -iTCP:3000 -sTCP:LISTEN` exited 1, so nothing is listening. The working tree is clean (0 changes).

### Findings & Feedback

1. `src/styles/Feed.css:114-124` (`.filter-chip`): Minor. Above 640px the bar no longer has `overflow-x: auto`, but chips still use `flex-shrink: 0` and `white-space: nowrap`. A single chip wider than the bar (609px at 641) would now push past the bar and could cause page-level horizontal scroll. Today this cannot happen: the widest chip is "#Accessibility" at about 110px, and the composer only offers six fixed tags. Suggested fix if free-form tags are added later: add `max-width: 100%` to `.filter-chip` and either `overflow: hidden; text-overflow: ellipsis` or `white-space: normal`.
2. `src/styles/Feed.css:101-105` (`.feed-filter-bar`): Minor. `padding-bottom: 0.25rem` was there to leave room for the scrollbar. Above 640px there is no scrollbar now, so this padding could move into the 640px media block. This is cosmetic only.

### Verdict

APPROVED
