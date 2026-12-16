# Code Review: fix/avatar-loading-placeholder

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/avatar-loading-placeholder

- **Reviewed commit:** 2eb1bf9
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS (only `/` is built; `/posts/:id` and `/profile/:username` are still placeholders, so I skipped their content checks and checked only routing, refresh and overflow)
- **Edge Cases Tested:** FAIL (long-name avatar is squashed at 375px; this bug is older than this branch but sits in the rule this branch changes, see Finding 1)
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - Branch `fix/avatar-loading-placeholder` has 1 commit (`2eb1bf9 fix(avatar): show a placeholder background while avatar photos load`).
  - `git diff --stat main...HEAD`: `src/styles/base.css | 2 ++`. The diff adds a comment and `background: linear-gradient(135deg, #475569, #334155);` to `.avatar-img`. This matches minor finding 1 of review 3 in `reviews/feed-screen-review.md`.
  - `src/components/Avatar.tsx` is unchanged and its `onError` path is intact.
  - `git status --short` showed 0 lines after the review, so the working tree was not modified.
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Build:** `npm run build` exited 0 (`29 modules transformed`, `built in 65ms`).
- **Dependencies:**
  - `package.json` has `dependencies` = `react`, `react-dom`.
  - `devDependencies` = `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`.
  - The only non-relative imports in `src/` are `react` (12) and `react-dom/client` (1).
  - `dangerouslySetInnerHTML` occurrences: 0.
- **Cold load, 1280x800 (fresh session, `eval` right after `open`):**
  - All 5 `.avatar-img` returned `complete:false, naturalWidth:0`.
  - Each had computed `backgroundImage` = `linear-gradient(135deg, rgb(71, 85, 105), rgb(51, 65, 85))`.
  - The screenshot shows filled slate gradient circles in the navbar pill, the composer and the post header. No empty circles and no broken-image icons.
- **Cold load, 375x667 (session closed and reopened):** same result. All 5 had `complete:false` and the gradient `backgroundImage`. The screenshot shows filled circles.
- **After the photos load (no gap or edge from the background):**
  - All images returned `complete:true`, `naturalWidth:150` (natural sizes 150x188 and 150x225), with `object-fit: cover`.
  - Method: two screenshots of the page with the stylesheet unchanged, then one with `style.background='none'` set at runtime on each `.avatar-img`, then a pixel diff of the avatar boxes.
  - 375px: 0 changed pixels on the whole page (`bbox None`, edge px 0, interior px 0).
  - 1280px: 0 changed pixels in every avatar box (edge 0, interior 0).
  - Caveat: the very first 1280 screenshot differed from all later ones in the photo interiors (max delta 49). The repeated with-background vs no-background pair was identical, so I put that first difference down to the page still settling, not to this CSS.
- **Elena fallback:**
  - `.avatar-fallback` has `role="img"`, `aria-label="Elena Rostova avatar"`, text `ER`, the same gradient, 44x44.
  - The CSS for `.avatar-fallback` is unchanged in the diff.
- **onError fallback:**
  - Setting the composer avatar `src` to a missing local URL swapped the element to `avatar-fallback avatar-md` with `role=img`, label `Alex Rivera avatar`, text `AR`.
- **Overflow (`/`):**
  - 1280: `scrollWidth <= innerWidth` returned `true` (1280/1280).
  - 375: returned `true` (375/375).
  - The `/posts/p1` and `/profile/elena_dev` placeholders at 375 also returned `true`.
- **Touch targets at 375 (`/`):**
  - 33 controls measured (like, comment, Publish, filter chips, tag pills, navbar links and buttons). Controls under 44px in either dimension: `0`.
  - `get box .like-btn` 148.5x44. `.comment-btn` 148.5x44. `.nav-profile-pill` 44x44. `.nav-link` 58x44. `.brand-logo` 137.7x44.
- **Router:**
  - Clicking the post body link went to `/posts/p1` (heading `Post`). `back` returned to `/` (6 avatars). `forward` returned to `/posts/p1`.
  - Clicking `/profile/b_montgomery_wellington` went to the `Profile` heading. Back and forward followed the same way.
  - Direct `open` + `reload` rendered the same screen for `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes` and `/`.
- **Long name:**
  - At 375 the name `Dr. Bartholomew Montgomery-Wellington III` wraps (scrollWidth 276 = clientWidth 276), with no page overflow.
  - However, his avatar measured **29.33x44** (`flexShrink: "1"`) and the screenshot shows a narrow pill, not a circle. At 1280 all `.avatar-md` measure 44x44.
- **Console:**
  - `console` filtered for warn and error lines: `0` in both sessions. `errors`: 0 lines.
  - The only messages were the ignored info and debug banners: `[vite] connecting...`, `[vite] connected.` and `Download the React DevTools for a better development experience`.
- **Cleanup:**
  - `agent-browser --session code-review close` returned `Browser closed`.
  - The Vite PID was killed. `lsof -iTCP:3000 -sTCP:LISTEN` exited 1, so nothing is listening.

### Findings & Feedback

1. **Blocking. Long-name author avatar is squashed into an oval at 375px.** Location: `src/styles/base.css:133-139` (`.avatar-img`), inside the flex row `.post-author-link` (`src/styles/Feed.css:151-157`).
   - **Problem:** The avatar keeps the flex default `flex-shrink: 1` and has no `min-width`. The long name squeezes the 44px avatar to 29.33x44, so the photo (and on a cold load, the new placeholder) shows as a narrow pill.
   - **Age:** This bug is older than this branch. `main` has the same `.avatar-img` rule without `flex-shrink`, and review 3 did not catch it. It still fails checklist 5 (long names must not break their containers), and it sits in the rule this branch changes. It also means this fix's goal of showing filled circles is not met for this card.
   - **Fix:** Add `flex-shrink: 0;` to `.avatar-img` and to `.avatar-fallback` (line 141). The fallback badge would be squeezed the same way next to a long name.
   - **Re-check:** At 375, `get box` on `img[alt^='Dr. Bartholomew']` must return 44x44.
2. **Minor. Optional item from review 3 not addressed:** `loading="lazy"` is still on every avatar, including the navbar and composer avatars that are visible on first load (`src/components/Avatar.tsx:30`). The placeholder now hides the delay, so this is optional. Consider a `loading` prop that defaults to `lazy`, and pass `eager` for the navbar and composer.
3. **Minor. Repeated accessible names on author links:** the author link's accessible name reads `Alex Rivera avatar Alex Rivera @alex_ai ...` because the avatar `alt` repeats the visible name (`src/components/Avatar.tsx:27`). This is older code, outside this diff. Consider `alt=""` (and `aria-hidden` on the fallback) when the avatar sits inside a link that already shows the name.

The diff itself (2 CSS lines) is correct. It shows the gradient while images load, it has no visible effect once photos load (0 changed pixels at both widths), and it does not change the fallback or the `onError` path.

### Verdict

CHANGES REQUESTED
