# Code Review: docs/stage-1-checks

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/stage-1-checks

- **Reviewed commit:** 79c4cf1
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Scope:** `git diff --stat main...HEAD` shows 3 files: `specs/product.md` (+2/-2 plus a note), `specs/stage-1-checks.md` (+135), `specs/stage-1.md` (+12/-12). `git diff main...HEAD --stat -- src package.json` is empty, so the branch does not change any code. Working tree clean before and after the review.
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Build:** `npm run build` exited 0 (`37 modules transformed`, `built in 86ms`).
- **Dependencies:** `package.json` dependencies are only `react` 19.3.1 and `react-dom` 19.3.1. devDependencies are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. Grepping `src/` for non-relative imports other than react/react-dom, and for `dangerouslySetInnerHTML`, found nothing (exit 1).
- **Changed spec statements checked against code (all match):**
  - Profile entry triggers: the post card author link wraps avatar and name (`PostCard.tsx`). The comment has a name link only. The Navbar pill links to `/profile/${currentUser.username}`.
  - Post screen comment count: `<span className="comment-count-static">` is plain text, not a link (`PostDetailPage.tsx`). In the browser, the `.post-actions-bar a` count is 0.
  - Comment avatar is not a link: `CommentCard.tsx` renders `<Avatar decorative>` outside the `Link`. In the browser on `/posts/p1`: 2 comment cards, 0 links in `.comment-avatar-col`.
  - Stats labels: `Post`/`Posts`, `Likes Received`, `Joined`. With `flex-direction: column-reverse` (`Profile.css:110`) the value renders above its label (`dd.top < dt.top` = `true` for all 3). Elena shows `Post=1`, Alex `Posts=2` and `Likes Received=23`.
  - Mixed-case URL: `ProfilePage.tsx` calls `navigate(..., true)`, which uses `replaceState`. Browser path: open `/` then `/profile/ALEX_AI` gives `/profile/alex_ai`, reload gives `/profile/alex_ai`, and Back goes straight to `/`, so the upper-case entry was replaced.
  - Roles and users in section 3.2 match `mockData.ts`: AI Research Engineer, Principal Systems Architect, Distinguished Infrastructure Fellow, Junior Frontend Developer. Elena has `avatarUrl: undefined`. Sara has 0 posts.
  - Post 1 is by `u1` with tags AI/Quantization/Benchmarking and has 2 comments. Post 2 is by `u2`, is 695 characters, and has 4 numbered lines.
  - The six composer tags in `SUGGESTED_TAGS` match exactly.
  - Navbar diagram: `Navbar.tsx` has the brand, `Feed`, the `Reset` button, and the `@alex_ai` pill. The Not Found note matches `PostDetailPage`, `ProfilePage` and the `App.tsx` 404, all of which have a feed link. The Post and Profile screens use `Back to Feed`. The 404 button reads `Return to Feed`.
- **Layout (agent-browser, cleared storage):** I measured 11 routes (`/`, `/posts/p1`, `p2`, `p3`, `nope`, `/profile/alex_ai`, `elena_dev`, `b_montgomery_wellington`, `sara_codes`, `nobody`, `/nope`). `noScroll: true` on all 11 at 1280 and all 11 at 375. Each route has exactly one `h1`, and the texts match the checks table. Visible links and buttons under 44x44 at 375: `[]` on every route.
- **Touch targets at 375 (`get box`):**
  - `.back-btn` 141x44, `/posts/p1 .like-btn` 242x44, `.comment-submit-btn` 44x44, `.comment-author-link` 170x44.
  - `.nav-profile-pill` 44x44, `.nav-action-btn` 44x44.
  - Feed: `#post-p1 .like-btn` 148x44, `.comment-btn` 148x44, `.post-author-link` 317x44, Publish 148x44, `.filter-chip` 110x44.
- **Router click chain at 375:**
  - Clicks: post text to `/posts/p1`, Back to `/`, comment count to `/posts/p1`, comment author to `/profile/elena_dev`, post text to `/posts/p2`, post author to `/profile/elena_dev`, Navbar pill to `/profile/alex_ai`, `Back to Feed` to `/`, card author to `/profile/elena_dev`.
  - Each step showed the right path and `h1`, and the `window.__marker` stayed `m1` throughout.
  - Back retraced 7 in-app entries in exact reverse order with the marker kept. The 8th and 9th Back left the SPA document (marker `null`).
  - Forward replayed the chain to `/profile/elena_dev`.
- **Deep links:** `open` plus `reload` on `/posts/p1` gives "Post by Alex Rivera" both times. `/profile/alex_ai` gives "Alex Rivera" both times.
- **Like toggle (feed, p1):**
  - Start: `14`, `rgb(148, 163, 184)`, `aria-pressed=false`.
  - Click: `15`, `rgb(239, 68, 68)`, `true`.
  - Click again: `14`, `false`. Color was grey once the pointer left the button. While hovered it stays red because of the `.like-btn:hover` rule.
  - On `/posts/p1` a like survived a reload (`15`, `true`).
- **Post creation:**
  - Whitespace-only text gives Publish `disabled=true`.
  - After publishing, the chip went from `All Pulses (4)` to `All Pulses (5)` and the new post was first. It was still there after reload.
  - A long unbroken string caused no overflow.
  - `Reset` brought back `All Pulses (4)`.
- **Edge cases:**
  - Long name on `/profile/b_montgomery_wellington`: 46px high (two lines), inside the card, no page overflow at both 375 and 320.
  - `/posts/p2` at 375 and 320: `white-space: pre-line`, no `p` wider than its box.
  - Elena's badge: `role="img"`, `aria-label="Elena Rostova avatar"`, text `ER`.
- **Empty states:**
  - `/posts/p3`: "Discussion (0)" and "No comments yet. Start the conversation!".
  - `/profile/sara_codes`: "No posts yet".
  - Posts storage set to `[]`: "No pulses found" plus "Be the first to publish a pulse!" and `All Pulses (0)`.
  - `#Edge` filter: 1 card, then 4 cards on the second click.
  - Reply `"   review reply   "` on p3 was saved as `"review reply"`. The heading became `Discussion (1)` and the feed aria-label read "View discussion with 1 comment". After Reset it read "0 comments".
- **Checks file vs repo:**
  - `git log --oneline --graph main` matches the pasted block line for line up to `613e833`.
  - The review count and final verdict per file are correct: feed-screen 3 (CR, CR, APPROVED), avatar-loading-placeholder 2 (CR, APPROVED), post-detail 1 APPROVED, profile-screen 1 APPROVED, stage-1-polish 1 APPROVED.
  - All relative links resolve, except the expected-pending `../reviews/stage-1-checks-review.md`. The `#acceptance-criteria` anchor resolves to `## Acceptance criteria`.
  - `git ls-files | grep -c node_modules` returns `0`. `.gitignore` lists `node_modules/` and `dist/`.
  - `0096e03` contains only specs, `CLAUDE.md`, README, `.gitignore` and the two reviewer files. App code starts at `1095df3`.
  - The known follow-ups match stage-1-polish findings 1 and 2.
  - Tool versions confirmed: Node v24.15.0, npm 11.14.1, agent-browser 0.45.1.
  - Not re-verified: the fresh `git clone` plus `npm ci` claim (line 78), because it requires a package install, which this review may not do. I also did not check the Chrome for Testing version.
- **Text rules:** an em dash grep over `specs/`, `CLAUDE.md` and `reviews/` found nothing (exit 1). An email regex over `specs/*.md` found nothing (exit 1). A grep for real-person and company names in `specs/` found nothing (exit 1). The persona names in product.md (Alex, Maya, Liam) and the mock user names are fictional.
- **Console:** `agent-browser console` returned 189 lines: 126 `[debug]` (`[vite] connecting...` / `[vite] connected.`) and 63 `[info]` (React DevTools download banner). Both are ignored banners. 0 warnings and 0 errors. `agent-browser errors` was empty. The Vite server log showed no warnings.
- **Cleanup:** `localStorage.clear()` left 0 keys, so the app loads the default mock data. Reset had also been clicked before that. `agent-browser --session code-review close` printed "Browser closed". I killed my own Vite process (pid from the pid file, with its child); `lsof -iTCP:3000 -sTCP:LISTEN` then returned nothing (exit 1). `git status --short` was empty.

### Findings & Feedback

All Minor. The changed statements are accurate, but several unchanged statements still do not match the code. That makes the checks file's "Both specification files ... match what was built. PASS" (`specs/stage-1-checks.md:19`) overstated. Fixing them on this branch before merge is cheap and recommended.

1. **Minor.** `specs/stage-1-checks.md:27`: "9 x Back retraced the chain". The described chain leaves 7 in-app history entries behind the final page, and my run of the same chain shows exactly 7 in-app Backs. The 8th and 9th Back leave the SPA document. The list that follows starts with the current page, `/profile/elena_dev`. Fix: say "7 x Back (then 7 x Forward)" and drop the leading `/profile/elena_dev`, or state the starting page explicitly.
2. **Minor.** `specs/stage-1.md:63`: "`768px` main content container" does not match `src/index.css:36` (`--container-max-width: 800px`). Also, "Mobile (< 640px)" / ">= 640px" disagree with the CSS `@media (max-width: 640px)`, which counts 640 as mobile. Fix: say 800px, and "<= 640px" / "> 640px".
3. **Minor.** `specs/stage-1.md:162`: `reviews/<branch>-review.md` does not match the real naming (`reviews/<branch-name-without-prefix>-review.md`, as in `CLAUDE.md` and the existing files). Fix: align the wording.
4. **Minor.** `specs/stage-1.md:34`: the spec calls `< Back to Feed` a "button", but it is a link (`BackToFeedLink.tsx` renders `Link`). Fix: say "link".
5. **Minor.** `specs/stage-1.md:12`: "Clicking a Post Card" is not accurate. Only the post text (`.post-body-link`) and the comment count link to the post. The card padding and tags are not clickable, which the checks file itself reflects ("post text"). Fix: say "clicking the post text or the comment icon/count on a post card".
6. **Minor.** The `specs/product.md` entity diagram does not match the types:
   - The `User` box (lines 92-98) and the User field list (lines 114-120) omit `joinedAt`, which exists in `src/types/index.ts` and is shown on the profile.
   - The arrow `Like <--1:N-- Comment` (lines 102-103) is wrong. `Like` has `userId` and `postId` and is unrelated to `Comment`.
   - Fix: add `joinedAt`, and draw Like as related to User (1:N) and Post (1:N).
7. **Minor.** `specs/product.md` describes features the app does not have:
   - Line 15: "threaded replies". Comments are flat, and line 38 lists threaded comments as future scope.
   - Line 24: "content snippets". Feed cards show the full content, with no truncation or line-clamp in the CSS.
   - Line 125: "code highlights". Content is plain text.
   - Line 120: role examples `AI Researcher`, `Full-Stack Dev` do not exist in the mock data.
   - Fix: reword to "flat replies", "full post text", "plain text with line breaks", and use real role values.
8. **Minor.** `specs/stage-1-checks.md:63`: "click again: 14 and grey" is only true once the pointer leaves the button. While hovered, `.like-btn:hover` (`src/styles/Feed.css:269`) keeps it red (`rgb(239, 68, 68)` measured right after the second click). Not a defect. Optionally add "(after the pointer leaves)" for precision.

### Verdict

APPROVED
