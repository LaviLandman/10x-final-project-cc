# Code Review: feature/feed-screen

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/feed-screen

- **Reviewed commit:** 94bbc1e
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** FAIL (no horizontal scroll at either width, but the touch targets at 375px are below 44x44px)
- **Router & Deep Links:** PASS (only for `/` and link-driven URL changes. The Post and Profile screens are still placeholders on this branch, so I skipped their content checks.)
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** `git branch --show-current` returned `feature/feed-screen`. `git log --oneline main..HEAD` shows 1 commit (`94bbc1e feat(feed): ...`). `git diff --stat main...HEAD` shows 5 files and +555/-1 lines: `src/App.tsx`, `src/components/CreatePostForm.tsx`, `src/components/PostCard.tsx`, `src/pages/FeedPage.tsx`, `src/styles/Feed.css`. I read the full diff plus the code it depends on: `AppContext.tsx`, `Avatar.tsx`, `router/*`, `mockData.ts`, `base.css` and `specs/stage-1.md` section 1.1.
- **TypeScript:** `npx tsc --noEmit` returned `TSC_EXIT=0`, with no error output.
- **Build:** `npm run build` returned `BUILD_EXIT=0`: "29 modules transformed", JS 238.16 kB (74.86 kB gzip), CSS 9.28 kB. `dist/` is git-ignored (`git check-ignore dist` matched). `git status --porcelain` is empty after the review.
- **Dependencies:** `package.json` has dependencies `react`, `react-dom` only. devDependencies are `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite` only. A grep of `src/` for non-relative imports found only `'react'` (12) and `'react-dom/client'` (1). No `dangerouslySetInnerHTML`, `innerHTML` or `eval(` in `src/` (grep exit 1). The diff adds no mock data; screens read it from `useApp()`. The context imports it from `src/data/mockData.ts`.
- **Dev server:** Vite on port 3000 (`--strictPort`), and `curl` returned `HTTP=200`. Port 3000 was free before start (`lsof` exit 1). The Vite log has no error or warning lines (grep exit 1).
- **Browser:** agent-browser session `code-review`, Chrome for Testing 158. The tool warned that the browser is one major version behind stable. I did not update it, per the no-install rule. I ran `localStorage.clear()` and `reload` before the checks.
- **Desktop 1280x800, `/`:** `scrollWidth <= innerWidth` was `true` (sw 1280, iw 1280). 4 post cards rendered, and the first chip reads `All Pulses (4)`. I checked again at the end after all interactions: `true`.
- **Phone 375x667, `/`:** `scrollWidth <= innerWidth` was `true` (sw 375). The filter chips overflow only inside `.feed-filter-bar`, which scrolls on its own (`overflow-x: auto`, scrollWidth 1465 vs clientWidth 351). That container scrolls, not the page.
- **Touch targets at 375px:** measured with `get box` and `getBoundingClientRect` after CSS transitions settled. All are below the 44px minimum height:
  - `.like-btn`: 148.5x32.4
  - `.comment-btn`: 148.5x35.4
  - Publish submit button: 148.4x34.6
  - `Clear filter` button: 109.9x36.6
  - `.filter-chip`: height 28.2
  - Composer `.tag-pill`: height 25 (40x25 for `#AI`)
  - `.post-author-link`: 317x44, which passes.
  - Navbar controls (not in this diff): 40x30.4 Reset and 38x38 profile badge, also below 44.
- **Composer, whitespace-only content:** `fill` with 5 spaces left the submit button `disabled === true`. Pressing Enter and calling `form.requestSubmit()` both left the card count at `4`.
- **Composer, valid post:** I filled two lines and clicked Publish.
  - The card count went to `5`.
  - The first card is `post-p-<timestamp>` with text "line one\nline two" (line breaks preserved), tag `#AI` and time `Just now`.
  - The textarea was cleared, the chip updated to `All Pulses (5)`, and localStorage holds 5 posts.
- **Like toggle on p1:** the button went from `Like post`/14/not active to `Unlike post`/15/`like-btn-active`, then back to `Like post`/14. The URL stayed `/`. I also liked p3, navigated to `/posts/p3` and went Back: it still showed `Unlike post` with count 8.
- **Tag filter:**
  - `#Cloud` showed only `post-p3`, with active chip `#Cloud`.
  - Clicking `#Cloud` again restored all 5 posts, with `All Pulses` active.
  - `#AI` showed the new post and `post-p1`.
  - `All Pulses` restored all posts.
- **"No posts match" empty state:** I injected a post with the unique tag `ReviewOnly` into localStorage, selected `#ReviewOnly`, then clicked navbar `Reset mock data`. Result: 0 cards and the text "No pulses found / No posts currently match the #ReviewOnly topic filter." with a `Clear filter` button. Clicking it restored 4 cards. No overflow (`true`).
- **Zero-posts empty state:** with `devpulse_posts_v1` set to `[]` and a reload, the page shows "No pulses found / The community feed is currently clear. Be the first to publish a pulse!" and `All Pulses (0)`. No overflow (`true`).
- **Missing avatar:** Elena renders `.avatar-fallback` with text `ER`, `aria-label="Elena Rostova avatar"`, `role=null` and width 44. In the accessibility tree the author link name includes "Elena Rostova avatar".
- **Long name:**
  - 375px: "Dr. Bartholomew Montgomery-Wellington III" wraps to 2 lines (height 45.6, right edge 346), inside the card (12 to 363).
  - 1280px: it fits inside the card (right edge 657.7 vs card right 1024).
- **Long post p2:** `white-space: pre-line` keeps 11 lines.
  - 375px: text right edge 346 vs card right edge 363, height 559.
  - 1280px: scrollWidth 726 equals clientWidth 726.
- **Router:**
  - Clicking the p1 body link went to `/posts/p1` (Post placeholder). `back` returned to `/` with 4 cards, `forward` to `/posts/p1`, and `back` to `/` again.
  - Clicking Elena's author link went to `/profile/elena_dev` (Profile placeholder). Back and forward followed the same way.
  - Clicking the p3 comment link went to `/posts/p3`, and Back returned to `/`.
  - Deep link with `open` plus `reload` rendered the same screen for `/` (4 cards), `/posts/p1` ("Post") and `/profile/alex_ai` ("Profile").
- **Skipped:** content, edge-case and touch-target checks on `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`. These routes render placeholders on this branch.
- **Console:** `console` piped through `grep -ciE "^\[(error|warn|warning)\]"` returned `0`. `errors` returned empty. I ignored only the info banner "Download the React DevTools..." and the debug lines `[vite] connecting...` / `[vite] connected.`.
- **Cleanup:** `agent-browser --session code-review close` printed "Browser closed". I killed the Vite PID from the pid file. `lsof -nP -iTCP:3000 -sTCP:LISTEN` then returned exit 1, so nothing is listening on port 3000.

### Findings & Feedback

1. **Blocking.** Touch targets below 44x44px at 375px, at `src/styles/Feed.css:71`, `:113`, `:252` and `:282-292`.
   - **Problem:** The like button (32.4px tall), comment link (35.4px), Publish button (34.6px), `Clear filter` button (36.6px), filter chips (28.2px) and composer tag pills (25px) all fail the 44x44px rule in the checklist and in `specs/stage-1.md` section 2.1.
   - **Fix:** In the `@media (max-width: 640px)` block, add `min-height: 44px` to `.action-btn`, `.filter-chip` and `.tag-pill`. Add `min-height: 44px; min-width: 44px` to `.btn`, or add a scoped rule for `.composer-actions .btn` and `.empty-state-card .btn`.
   - **Out of scope here:** The navbar Reset (40x30.4) and profile badge (38x38) controls are also below 44px. They are not part of this diff, but they should be fixed in a follow-up, or on this branch if convenient.
2. **Minor.** The composer placeholder does not match the spec, at `src/components/CreatePostForm.tsx:46`. The code says "Share an engineering breakthrough, benchmark result, or architectural insight...". `specs/stage-1.md` section 1.1 says "Share an engineering milestone, code insight, or question...". Align one with the other, as `CLAUDE.md` requires keeping specs in line with the code.
3. **Minor.** The accessible name does not match the visible label, at `src/components/CreatePostForm.tsx:79`. The button shows "Publish Pulse" but `aria-label="Publish post"` (WCAG 2.5.3 Label in Name). Remove the `aria-label`, or set it to "Publish Pulse".
4. **Minor.** The toggle state is not exposed to assistive tech, at `src/components/CreatePostForm.tsx:59-63` and `src/pages/FeedPage.tsx:27-37`. Add `aria-pressed={isSelected}` to the composer tag pills and `aria-pressed={selectedTag === tag}` to the filter chips. Also add `type="button"` to the filter chips for consistency.
5. **Minor.** Like buttons are hard to tell apart, at `src/components/PostCard.tsx:86`. All four are named "Like post"/"Unlike post" with no post context. Consider adding the author, for example `Like post by ${post.author.displayName}`.
6. **Minor.** Pluralization, at `src/components/PostCard.tsx:96`. The label reads "View discussion with 1 comments". Use singular and plural forms.
7. **Minor.** The decorative emoji is announced, at `src/pages/FeedPage.tsx:51`. `<div className="empty-state-icon">📡</div>` lacks `aria-hidden="true"`; the 404 view in `App.tsx` already uses it.
8. **Minor.** Dead state, at `src/components/CreatePostForm.tsx:12`, `:22`, `:25-28` and `:77`. `isSubmitting` is set to `true` and back to `false` synchronously in the same handler, so it never affects a render. Remove it, or keep it only once submission becomes async.
9. **Minor.** Unbounded input, at `src/components/CreatePostForm.tsx:43`. The textarea has no `maxLength`, and content is persisted to localStorage without a size limit. Add a reasonable `maxLength` (for example 2000) and show it in the character counter. React escapes the output, so there is no XSS risk.
10. **Minor, pre-existing, not in diff.** The initials badge semantics, at `src/components/Avatar.tsx:36-41`. `aria-label` sits on a generic `div` without a role, which ARIA 1.2 disallows for naming, and the inner `ER` text is also exposed. Add `role="img"` to the `div` and `aria-hidden="true"` to the inner `span`.
11. **Minor.** The "no posts match" empty state is reachable only if posts change while a filter is active. Every chip comes from existing posts, and nothing in the UI deletes a post. It works when triggered (see Evidence). No change is required.

### Verdict

CHANGES REQUESTED
