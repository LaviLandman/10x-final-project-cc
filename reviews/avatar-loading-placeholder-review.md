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

---

## Review 2

### Review Summary: fix/avatar-loading-placeholder

- **Reviewed commit:** 5e4b3d1
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS (only `/` is built. `/posts/:id` and `/profile/:username` are still placeholders, so I skipped their content checks and checked only routing, refresh and overflow.)
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - The branch has 3 commits: `2eb1bf9` (placeholder gradient), `50dad45` (review 1), and `5e4b3d1 fix(avatar): keep avatars circular next to long names; quieter, faster avatars`.
  - `git diff --stat main...HEAD` shows 6 files: `Avatar.tsx` (+25/-?), `CreatePostForm.tsx`, `Navbar.tsx`, `PostCard.tsx` (1 line each), `base.css` (+4), and the review file.
  - `git status --short` returned 0 lines after the review, so the working tree was not changed.
- **TypeScript:** `npx tsc --noEmit` returned `tsc exit 0` with no output.
- **Build:** `npm run build` exited 0 (`29 modules transformed`, `built in 64ms`).
- **Dependencies:**
  - `dependencies` contains only `react` and `react-dom`.
  - `devDependencies` contains only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - The only non-relative imports in `src/` are `react` (12) and `react-dom/client` (1).
  - `dangerouslySetInnerHTML` appears 0 times.
- **Finding 1 (flex-shrink), fixed:**
  - `base.css` now sets `flex-shrink: 0` on `.avatar-img` (line 136) and `.avatar-fallback` (line 142). Every avatar reports computed `flexShrink: "0"`.
  - At 375, `get box "a.post-author-link[href='/profile/b_montgomery_wellington'] .avatar-img"` returned `width: 44, height: 44` (review 1 measured 29.33x44).
  - At 1280 the same selector also returned 44x44.
  - Elena's fallback (`a.post-author-link[href='/profile/elena_dev'] .avatar-fallback`) is 44x44 at 375.
  - All avatars at both widths are square at their size class: `avatar-sm 28x28`, and 5 x `avatar-md 44x44` (4 images and 1 fallback).
  - In the 375 screenshot the long-name card shows a round photo next to the wrapped name.
  - The long name wraps without overflow: `scrollWidth 261 = clientWidth 261`.
- **Finding 2 (loading prop), fixed:**
  - On a cold load, the navbar `avatar-sm` and the composer `avatar-md` have `loading="eager"`.
  - The 3 post-card images have `loading="lazy"`.
  - The prop defaults to `'lazy'` (`Avatar.tsx:23`).
- **Finding 3 (decorative prop), fixed:**
  - All 5 images render `alt=""`. Elena's fallback renders `aria-hidden="true"`, with `role` = null and `aria-label` = null.
  - `snapshot -i` shows the author links without the "avatar" duplicate:
    - `link "Alex Rivera @alex_ai AI Research Engineer · 45m ago"`
    - `link "Elena Rostova @elena_dev Principal Systems Architect · 4h ago"` (her hidden fallback is excluded, and the link still names her)
    - `link "Dr. Bartholomew Montgomery-Wellington III @b_montgomery_wellington ..."`
  - The navbar pill keeps `link "View your profile (@alex_ai)"`.
  - **Non-decorative default (code read only):** `decorative` defaults to `false` (`Avatar.tsx:22`). In that case the image gets `alt="${displayName} avatar"` (line 41), and the fallback spreads `{ role: 'img', 'aria-label': '${displayName} avatar' }` (lines 52-54). The inner initials `<span>` stays `aria-hidden`. No current usage is non-decorative, so I did not check this in the browser.
- **Cold-load placeholder:**
  - Right after `open` at 375, all 5 `.avatar-img` returned `complete:false, nw:0`.
  - All 6 avatars had computed `backgroundImage` = `linear-gradient(135deg, rgb(71, 85, 105), rgb(51, 65, 85) ...)`.
- **After the photos load:**
  - All images returned `complete && naturalWidth>0` = `true`.
  - I took a screenshot with the CSS unchanged, then one with `style.background='none'` on every `.avatar-img`, and compared the pixels.
  - 1280: `bbox None`, 0 changed pixels.
  - 375: 188 changed pixels, all on the anti-aliased circle edge (navbar: 72 edge / 0 interior; composer: 116 edge / 0 interior). The largest channel difference was 11 out of 255. See Minor finding 1.
- **onError fallback:**
  - I set the composer image `src` to a missing local URL. The element changed to `avatar-fallback avatar-md`, text `AR`, 44x44, with `aria-hidden="true"` (it is decorative) and no role or label.
- **Overflow:** `scrollWidth <= innerWidth` returned `true` on `/` at 1280 (1280/1280) and at 375 (375/375). It also returned `true` on all 7 routes after a deep-link reload at both widths.
- **Touch targets at 375:**
  - 42 visible links, buttons and text fields were measured. The number under 44px in either dimension was 0 (`"small":[]`).
  - `get box` results: `.like-btn` 148.5x44, `.comment-btn` 148.5x44, `.nav-profile-pill` 44x44, `.nav-link` 57.97x44, `.brand-logo` 137.69x44, submit 148.42x44.
- **Router:**
  - Clicking "View discussion with 2 comments" went to `/posts/p1 | h1=Post`. `back` returned to `/` (6 avatars), and `forward` returned to `/posts/p1`.
  - Clicking the long-name author link went to `/profile/b_montgomery_wellington | h1=Profile`. Back and forward followed the same way.
  - `open` + `reload` at 375 and at 1280 rendered the same screen for `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes` and `/`.
- **Empty state:**
  - With `devpulse_posts_v1 = []` the feed showed `No pulses found` and `The community feed is currently clear. Be the first to publish a pulse!`, with overflow-ok `true`. The mock data was restored afterwards with `localStorage.clear()`, which brought back 4 posts.
  - The 0-comments and empty-filter states belong to placeholder or unchanged screens, so I did not exercise them on this branch.
- **Console:**
  - The `console` output had 102 lines. Lines matching warn or error: `0`. `errors` printed nothing (exit 0).
  - The only lines were the ignored banners: `[debug] [vite] connecting...`, `[debug] [vite] connected.` and `[info] Download the React DevTools for a better development experience`.
- **Cleanup:**
  - `agent-browser --session code-review close` returned `Browser closed`.
  - The Vite PID was killed. `lsof -iTCP:3000 -sTCP:LISTEN` returned exit 1, so nothing is listening on port 3000.

### Findings & Feedback

1. **Minor. Faint edge difference at 375px from the placeholder background.** Location: `src/styles/base.css:138`.
   - **What I saw:** With the photos loaded, removing the gradient changed 188 pixels at 375px, all on the anti-aliased rim of the navbar and composer circles (largest difference 11/255, 0 interior pixels). At 1280 nothing changed.
   - **Correction:** This contradicts review 1, which reported 0 changed pixels at 375.
   - **Impact:** A difference this small is very unlikely to be visible, so this does not block.
   - **Optional fix:** Clear the background once the image loads, for example with an `onLoad` that adds an `avatar-loaded` class that sets `background: none`. Otherwise accept it as is.
2. **Minor. The accessible (non-decorative) avatar path is not used anywhere yet.** Location: `src/components/Avatar.tsx:50-55`.
   - All 3 current usages pass `decorative`. On `/` that is correct, because each one sits next to visible name text or inside a labelled link.
   - When the Profile screen is built, keep its large avatar on the default (`decorative={false}`). A missing avatar then still gets the accessible initials badge (`role="img"`, `aria-label`) that checklist item 5 requires.
   - The decorative fallback still has `title={displayName}`. This is harmless, but it is not needed when the badge is hidden.

### Verdict

APPROVED
