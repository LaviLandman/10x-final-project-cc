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

---

## Review 2

### Review Summary: docs/stage-1-checks (review 2)

- **Reviewed commit:** aa9ffff
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context.** Branch `docs/stage-1-checks`, HEAD `aa9ffff`, 3 commits ahead of `main`. `git diff --stat main...HEAD` touches only `reviews/stage-1-checks-review.md`, `specs/product.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`. `git diff 306d51d..aa9ffff` changes only the 3 spec files (45 insertions, 37 deletions). There are no `src/` changes.
- **Review 1 findings, checked against the code:**
  1. **Fixed.** In `specs/stage-1-checks.md:27`, "Starting on `/profile/elena_dev`, 7 x Back ..." I re-ran the full click chain at 375px. Back 1 to 7 went to `/`, `/profile/alex_ai`, `/profile/elena_dev`, `/posts/p2`, `/profile/elena_dev`, `/posts/p1`, `/`. Forward 1 to 7 replayed the chain back to `/profile/elena_dev`. A `window.__m` marker stayed `1` at every step, so no step reloaded the page. This matches the text exactly.
  2. **Fixed.** `specs/stage-1.md:62-63` now says `800px`, `<= 640px` and `> 640px`. This matches `src/index.css:36` (`--container-max-width: 800px`) and the `@media (max-width: 640px)` rules.
  3. **Fixed.** `specs/stage-1.md:162` now says `reviews/<branch-name-without-prefix>-review.md`, which matches `CLAUDE.md` and the existing files.
  4. **Fixed.** `specs/stage-1.md:34` now says "link". `src/components/BackToFeedLink.tsx` renders `Link`.
  5. **Partly fixed.** `specs/stage-1.md:12` now names the post text or the comment icon/count. Three other places still use the old wording (Finding 2 below).
  6. **Fixed.** The diagram and relationships table in `specs/product.md:88-118` match `src/types/index.ts`, field by field and in order. `User` now includes `joinedAt`, and `Like` is linked to User (`Like.userId`) and to Post (`Like.postId`) only. All 5 relationships in the table match the foreign keys. The new `joinedAt` field description is wrong, though (Finding 1 below).
  7. **Fixed.** "Flat list of replies" (line 15), "full post text" (line 24), "plain text ... No markdown or code highlighting" (line 133), and the roles `AI Research Engineer` and `Junior Frontend Developer` all match `src/data/mockData.ts:10,37`. The `commentsCount` note (line 137) matches `enrichPost` in `src/context/AppContext.tsx`, which counts the comments.
  8. **Fixed.** `specs/stage-1-checks.md:63` adds the hover caveat. This matches the `.like-btn:hover` rule at `src/styles/Feed.css:269`.
- **TypeScript.** `npx tsc --noEmit` exited 0 with no output.
- **Production build.** `npm run build` exited 0 (`built in 88ms`, JS 246.79 kB, CSS 15.63 kB).
- **Dependencies.** In `package.json`, `dependencies` are only `react` and `react-dom` (19.3.1). `devDependencies` are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` (7.0.2) and `vite` (8.4.4), which match the versions stated in `specs/product.md:156`. The only non-relative imports in `src/` are `react` (17) and `react-dom/client` (1). `dangerouslySetInnerHTML` appears 0 times.
- **Responsive layout.** `scrollWidth <= innerWidth` returned `true` at both 1280x800 and 375x667, after open + reload, on 8 routes: `/`, `/posts/p1`, `/posts/p3`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/posts/nope` and `/nope` (16 of 16 `true`). I did not repeat the 44px touch-target measurements because this is a docs-only change and review 1 already measured them.
- **Deep links.** Every route above showed the right screen after `open` and then `reload`.
- **Not Found links.** `/posts/nope` has the links "Back to Feed" and "Return to Feed". `/nope` has only "Return to Feed".
- **Join date.** The `Joined` value on the profile renders as "January 2026", "November 2025" and "December 2026", not as an ISO 8601 date.
- **Console.** The session produced 102 lines: 68 `[debug]` (Vite "connecting..." / "connected.") and 34 `[info]` (the React DevTools download banner). I ignored only those two. There were 0 warnings and 0 errors, and `agent-browser errors` was empty.
- **Text rules.** I found 0 em dashes in `specs/*.md` and `reviews/stage-1-checks-review.md`, and no email addresses or personal names.
- **Cleanup.** I cleared localStorage and reloaded, so the app is back on the default mock data (4 posts, 1 like, 3 comments). I closed the agent-browser session and stopped only the Vite process I started (by its pid). `lsof` on port 3000 shows nothing listening. `git status --short` is empty.

### Findings & Feedback

All findings are Minor. None is a checklist FAIL or a broken screen. However, Findings 1 to 4 are statements that still do not match the built app. Until they are fixed, the row "Both specification files exist and match what was built: PASS" in `specs/stage-1-checks.md:19` is still overstated. That row also says "which part of a post card opens the post" was fixed, which is only partly true. All of them are one-line text fixes, and I recommend making them before merge.

1. **Minor, introduced in aa9ffff.** `specs/product.md:128` says "`joinedAt`: ISO 8601 date the user joined". The mock values are month-and-year text (`'March 2026'` and others at `src/data/mockData.ts:11,20,29,38`), and `src/pages/ProfilePage.tsx:86` shows them as they are. Fix: "`joinedAt`: month and year as display text (e.g. `March 2026`), shown as `Joined` on the profile."
2. **Minor, left over from review 1 finding 5.** The "Click Post Card" wording is still in three places:
   - `specs/stage-1.md:145` (AC-1): "Click Post Card or Comment count".
   - `specs/product.md:58-59`: "Click Post or Comments".
   - `specs/product.md:69`: "Click Post Card" (from the profile).
   - `specs/stage-1-checks.md:26` also says "post card to `/posts/p2`", although the step clicks the post text.
   - Fix: use "post text or comment count" in all of these.
3. **Minor.** `specs/product.md:77` says any unknown URL "shows a 'Not Found' message with a `Back to Feed` link". The generic 404 (`src/App.tsx:40-45`) has only a "Return to Feed" link, and `/nope` confirmed this in the browser. Fix: "... with a link back to the feed (`Back to Feed` and/or `Return to Feed`)".
4. **Minor.** `specs/stage-1.md:66` says "Navbar switches to a sticky compact bar" on phones. The navbar is sticky at every width (`src/styles/base.css:18`, outside any media query). On phones, only the `Reset` and `@alex_ai` text labels are hidden (`src/styles/base.css:280-286`). Fix: "The Navbar stays sticky at the top; on phones the `Reset` and `@alex_ai` text labels hide, leaving 44px icon buttons."
5. **Minor, optional.** `specs/product.md:14` says "chronologically ordered". The feed is newest first: it is shown in stored order, and new posts are put first (`src/context/AppContext.tsx:161`). Fix: "newest first".
6. **Minor, optional.** `specs/product.md:30` says "long titles", but posts have no titles. Fix: "long display names".

### Verdict

APPROVED

All 6 checklist items pass, and 7 of the 8 review-1 findings are fully fixed. Under the review rules, the 6 findings above are Minor and do not block approval. Fix Findings 1 to 4 on this branch before merge so that the checks file's "match what was built: PASS" is actually true.

---

## Review 3

### Review Summary: docs/stage-1-checks (review 3)

- **Reviewed commit:** 2e485a7
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context.** The branch is `docs/stage-1-checks` at HEAD `2e485a7`, 5 commits ahead of `main`. `git diff --stat main...HEAD` touches only `reviews/stage-1-checks-review.md`, `specs/product.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`. `git diff cf80d85..2e485a7` changes 4 files (22 insertions, 22 deletions). There are no `src/` changes.
- **Review 2 findings, checked against the code:**
  1. **Fixed.** `specs/product.md:128` now calls `joinedAt` month-and-year display text. The mock values are `'March 2026'`, `'January 2026'`, `'November 2025'` and `'December 2026'` (`src/data/mockData.ts:11,20,29,38`). `src/pages/ProfilePage.tsx:86` renders the value as it is. In the browser, `/profile/alex_ai` shows `Joined` = "March 2026".
  2. **Fixed.** The text now says "post text" in AC-1 (`specs/stage-1.md:145`) and in the diagram (`specs/product.md:58-59` "Click Post Text / or Comment Count", and `:69` "Click Post Text"). `specs/stage-1-checks.md:26` now says "post text on her profile to `/posts/p2`". I clicked `.profile-page .post-body-link` on `/profile/elena_dev`, and it opened `/posts/p2`. Only `.post-body-link` and the comment count link to the post (`src/components/PostCard.tsx:46,77`).
  3. **Fixed.** `specs/product.md:77` matches the code. `/nope` (`src/App.tsx:44-46`) has only "Return to Feed". `/posts/nope` (`PostDetailPage.tsx:23,31-33`) and `/profile/nobody` (`ProfilePage.tsx:31,39-41`) each have "Back to Feed" and "Return to Feed". The browser showed the same links at all three widths.
  4. **Fixed.** `specs/stage-1.md:66` matches the code. The navbar is `position: sticky` outside any media query (`src/styles/base.css:18`), and the browser measured `sticky` at 320, 375 and 1280. `.nav-btn-text` and `.nav-profile-name` are `display: none` at `max-width: 640px` (`base.css:280-286`): in the browser they were visible = `false` at 375/320 and `true` at 1280. `.nav-action-btn` and `.nav-profile-pill` have a 44x44 minimum (`base.css:298-303`).
  5. **Fixed.** `specs/product.md:14` says "newest first". `createPost` puts new posts first (`src/context/AppContext.tsx:161`). The mock posts are stored newest first (45m, 4h, 18h, 28h), and the feed rendered in the order `p1, p2, p3, p4`.
  6. **Fixed.** `specs/product.md:30` now says "long display names".
- **Other changed lines, checked against `src/`:**
  - `stage-1.md:13`: the post screen's author is a profile link (`PostDetailPage.tsx:50`). A click on `/posts/p1` opened `/profile/alex_ai`.
  - `stage-1.md:27`: every card has a role badge (`PostCard.tsx:34`). The browser read `AI Research Engineer`, `Principal Systems Architect`, `Distinguished Infrastructure Fellow` and `AI Research Engineer`.
  - `stage-1.md:62-63`: `main` has `max-width: 800px` at every width (`src/index.css:36,83`). Every `a`, `button`, `input` and `textarea` measured at least 44x44 on all 11 routes at 375px and at 320px (list of undersized controls empty: 22 of 22).
  - `stage-1.md:68`: `.action-btn` has `min-height: 44px` on phones (`Feed.css:288-293`), and `.like-btn-active` uses `--accent-like`.
  - `stage-1.md:124-125`: Post 2 uses `white-space: pre-line` (`Feed.css:225`, `PostDetail.css:24`). `p3` is by `u3` and no comment has `postId: 'p3'`.
  - `stage-1.md:161`: `feature/feed-screen`, `feature/post-detail-screen`, `feature/profile-screen`, `fix/avatar-loading-placeholder` and `fix/stage-1-polish` all appear as `--no-ff` merges in `git log --oneline --graph main` (`3c95b79`, `f86e42c`, `04d268a`, `0cf8331`, `613e833`).
  - `product.md:11` and `:27`: comments are flat, and a refresh keeps the screen (see deep links below).
- **Saved review 2 edit.** In `reviews/stage-1-checks-review.md:165`, "Match" became "match". The new wording matches the checks-file row and the rest of review 2. I cannot see the reviewer's original output, so I cannot confirm this restores the exact text.
- **TypeScript.** `npx tsc --noEmit` exited 0 with no output.
- **Production build.** `npm run build` exited 0 (`vite v8.4.4`, JS 246.79 kB, CSS 15.63 kB). `node_modules/vite` depends on `rolldown`, so the "Rolldown (Vite 8)" claim in `product.md:156` is accurate.
- **Dependencies.** `dependencies` in `package.json` are only `react` and `react-dom` (19.3.1). `devDependencies` are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` (7.0.2) and `vite` (8.4.4). The only non-relative imports in `src/` are `react` (17) and `react-dom/client` (1). `dangerouslySetInnerHTML` appears 0 times.
- **Responsive layout.** `scrollWidth <= innerWidth` was `true` on 11 routes at each of 1280, 375 and 320 (33 of 33), checked after `open` and `reload`. The routes were `/`, `/posts/p1`, `/posts/p2`, `/posts/p3`, `/posts/nope`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/nobody` and `/nope`. Every route has exactly one `h1`.
- **Router.** At 375px I clicked through this chain: feed post text to `/posts/p1`, post author to `/profile/alex_ai`, Back to `/posts/p1`, comment author to `/profile/elena_dev`, post text to `/posts/p2`, `Back to Feed` to `/`. Then 3 x Back gave `/posts/p2`, `/profile/elena_dev`, `/posts/p1`, and 3 x Forward replayed them to `/`. A `window.__m` marker stayed `1` throughout, so nothing reloaded the page. `/profile/ALEX_AI` became `/profile/alex_ai`.
- **Stats order.** `dd` sits above `dt` on all 3 stats (`true,true,true`) because of `flex-direction: column-reverse` (`Profile.css:110`).
- **Console.** The session produced 213 lines: 142 `[debug]` (Vite "connecting..." and "connected.") and 71 `[info]` (the React DevTools download banner). I ignored only those two. There were 0 warnings and 0 errors, and `agent-browser errors` was empty.
- **Text rules.** I found 0 em dashes (U+2014) in the 3 spec files and the review file. A search for email addresses and personal names found 0 matches.
- **Cleanup.** I cleared localStorage and reloaded, so storage holds the default data (posts 4, likes 1, comments 3). I closed the agent-browser session and stopped only the Vite pid I started. `lsof` shows nothing listening on port 3000. `git status --short` is empty, and `dist/` is git-ignored. I installed nothing.

### Findings & Feedback

All findings are Minor. None is a checklist FAIL or a broken screen. This is the full list from a complete read of both specs, so no further spec round should be needed.

Findings 1-4 are statements that do not match the built app or the repo. Findings 5-12 are optional precision fixes.

1. **Minor.** `specs/stage-1.md:38-42` (section "Screen Hierarchy & Content Order") lists the Discussion section as header, comment list, empty state, then reply composer. The built order is header > composer > comment list (`src/components/CommentList.tsx:29-69`). The browser DOM confirmed `discussion-header > comment-composer > comments-stream`. Fix: move the "Reply composer" bullet directly after the section header. Optionally also add "Reply Composer" to the Post Detail key components at `stage-1.md:12`.
2. **Minor.** `specs/stage-1.md:162` (and `CLAUDE.md` step 7) name review files `reviews/<branch-name-without-prefix>-review.md`. For `feature/post-detail-screen`, the file is `reviews/post-detail-review.md` (added in `6ee1166`), not `post-detail-screen-review.md`. `specs/stage-1-checks.md:74,86` therefore overstate "the agent followed" the workflow. Fix: either `git mv` the file to `reviews/post-detail-screen-review.md` and update the link at `stage-1-checks.md:86`, or record the exception in the checks file.
3. **Minor.** `specs/product.md:29` says "Fluid mobile-first layout". The CSS is desktop-first. Every breakpoint is a `@media (max-width: 640px)` override (`index.css:88`, `base.css:279`, `Feed.css:283`, `PostDetail.css:206`, `Profile.css:154`), and there is no `min-width` media query. Fix: "Fluid responsive layout with one breakpoint at 640px, from 320px up to 1440px+."
4. **Minor.** `specs/product.md:164` says "modern Flexbox/Grid". CSS Grid is not used: `grep -rn grid src --include=*.css` finds 0 hits. Fix: "Flexbox".
5. **Minor, optional.** `specs/stage-1.md:31`: both feed empty states exist in the code (`FeedPage.tsx:52-68`), but users cannot reach them. Filter chips are built from tags of existing posts (`FeedPage.tsx:13`). Posts cannot be deleted. All 6 composer tags already appear in the mock posts, and `Reset` restores 4 posts. The checks file reached "No pulses found" only by emptying browser storage (`stage-1-checks.md:52`). Fix: add "(only reachable with edited browser storage in Stage 1)" or similar.
6. **Minor, optional.** `specs/product.md:68-74`: in the diagram, Post Detail "Click Author" and Profile "Click Post Text" both point down to "[ Seamless History ]" rather than to the Profile and Post Detail boxes. Fix: draw cross arrows (Post Detail to Profile, Profile to Post Detail), and keep Back/Forward as a separate note.
7. **Minor, optional.** `specs/stage-1.md:11`: the Feed entry triggers omit the `Back to Feed` link (post and profile screens) and the `Return to Feed` link (Not Found screens). Fix: add them.
8. **Minor, optional.** `specs/stage-1.md:19`: "Brand logo with active link to `/`". The brand `Link` has no `activeClassName` (`Navbar.tsx:14`); only `Feed` gets `nav-link-active`. Fix: "with a link to `/`".
9. **Minor, optional.** `specs/product.md:126` and `specs/stage-1.md:47`: the initials badge also appears when an avatar image fails to load (`Avatar.tsx:37,43`), not only when `avatarUrl` is missing. Fix: add "or fails to load".
10. **Minor, optional.** `specs/stage-1.md:67`: the list "(name, username, timestamp)" now leaves out the role badge that line 27 adds to the card header. Fix: "(name, username, role badge, timestamp)".
11. **Minor, optional.** `specs/stage-1.md:161` covers `feature/...` and `fix/...` branches, but not `docs/...` branches like this one. Fix: add "Docs-only changes go on a `docs/...` branch with the same review steps."
12. **Minor, optional.** The list in `specs/stage-1-checks.md:19` of what the full read fixed is incomplete. It leaves out the Post 3 description, the section 2.2 Navbar and like/comment lines, the Profile entry trigger, and the persona and routing wording. Fix: add them, or say "including". Once Findings 1-4 are fixed, the row's "match what was built: PASS" is fully true.

### Verdict

APPROVED

All 6 checklist items pass, and all 6 review-2 findings are fixed. Every changed spec line matches `src/` and the git history. The 12 findings above are Minor. Fix Findings 1-4 before merge so that `specs/stage-1-checks.md:19` is accurate. Findings 5-12 are optional.

---

## Review 4

### Review Summary: docs/stage-1-checks (review 4, narrow scope)

- **Reviewed commit:** 211e010
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** N/A (docs-only branch with no `src/` changes; one desktop scroll check was run on `/posts/p1`)
- **Router & Deep Links:** N/A (docs-only branch; `/posts/p1` and `/posts/p3` were opened directly to check claims in the diff)
- **Edge Cases Tested:** PASS (only the claims in the diff: Discussion order, comment order, empty comments, feed empty states)
- **Console Hygiene:** PASS

### Evidence

- **Context:** branch `docs/stage-1-checks`, HEAD `211e010`, working tree clean. `git diff --stat 12fce37..211e010` shows 3 files: `specs/product.md` (61 lines), `specs/stage-1-checks.md` (4), `specs/stage-1.md` (18). `git diff --name-only main...HEAD -- src` returns 0 files.
- **Review 3 findings, one by one:**
  1. **Fixed.** In `stage-1.md:38-43` the order is now header, then reply composer, then the comment list (oldest first), then the empty state in place of the list. "Reply Composer" was added to the key components at line 12. In the browser, `/posts/p1` gives `discussion-header > comment-composer > comments-stream`. The comment times are in ascending order (10:49, then 11:04). `/posts/p3` gives `empty-comments-notice | 0` inside `comments-stream`. This matches `CommentList.tsx:29-69` and the ascending sort in `AppContext.tsx` `getPostComments`.
  2. **Fixed, and the record is accurate.** `stage-1-checks.md:74` now records the exception. Each part of the claim was checked:
     - The file is `reviews/post-detail-review.md`. It was added in `6ee1166`, and `git ls-tree main reviews/` lists it on `main`, so it is merged.
     - It is linked from `stage-1-checks.md:86` and from `reviews/stage-1-polish-review.md:25` on `main`.
     - The git-ignored course corrections document (`project-details/final-project-phase1-corrections1-english.md:116`) uses exactly `post-detail-review.md`, so "the name used in the course's corrections document" is true.
  3. **Fixed.** `product.md:29` now says "one breakpoint at 640px". There are exactly 5 `@media` rules, all `(max-width: 640px)`: `index.css:88`, `base.css:279`, `Feed.css:283`, `PostDetail.css:206` and `Profile.css:154`.
  4. **Fixed.** `product.md:157` now says "Flexbox layouts, with `@media (max-width: 640px)` overrides". There are 0 grid hits in `src/` (`display: grid` and `grid-template`). The CSS has 52 `flex` / `inline-flex` declarations.
  5. **Fixed, with one inaccuracy** (see Finding 1). The "not reachable through the UI" claim is correct:
     - There is no delete action.
     - `Reset` sets `INITIAL_POSTS` (4 posts).
     - The chips come from the tags of existing posts (`FeedPage.tsx:13`).
     - All 6 composer tags (`CreatePostForm.tsx:8`) already appear in the mock posts.
  6. **Fixed.** The diagram now has cross arrows: Post Detail "Click Author" goes to Profile, and Profile "Click Post Text" goes to Post Detail. Back/Forward moved into the note.
  7. **Fixed.** `stage-1.md:11` lists the logo, `Feed`, `Back to Feed` (post and profile screens, from `BackToFeedLink.tsx`) and `Return to Feed` (Not Found screens in `PostDetailPage.tsx`, `ProfilePage.tsx` and `App.tsx`).
  8. **Fixed.** `stage-1.md:19` now says "with a link to `/`". This matches `Navbar.tsx:14`, where the brand `Link` has no `activeClassName`.
  9. **Fixed.** `product.md:119` and `stage-1.md:47` add "fails to load". This matches `Avatar.tsx`: `onError` sets `imgError`, and the initials fallback renders.
  10. **Fixed.** `stage-1.md:67` now includes the role badge. This matches the `post-role-badge` in `PostCard.tsx`.
  11. **Fixed.** `stage-1.md:161` adds `docs/...` branches.
  12. **Fixed.** The `stage-1-checks.md:19` row now says "among others" and lists the Post 3 description, the phone Navbar and like/comment lines, the Profile entry triggers, and the persona and routing wording. Each of these is present in `git diff cf80d85..2e485a7`. The new "Review 3 listed the last items" sentence matches findings 1, 3-7, 9 and 11 above.
- **Other changed lines checked against `src/`:**
  - Diagram labels:
    - "Click Post Text or Comment Count" matches the `post-body-link` and `comment-btn` in `PostCard.tsx`.
    - "Click Author or Avatar" matches the single author `Link` that wraps the avatar.
    - "Tag Filter Bar + Post Cards" matches `FeedPage.tsx`.
    - "Reply Box + Comments" matches `CommentList.tsx`.
    - "Author Stats" matches the `profile-stats-bar` in `ProfilePage.tsx`.
  - Diagram note:
    - Post author and comment author names both link to the profile (`PostDetailPage.tsx` header `Link`, `CommentCard.tsx` `comment-author-link`).
    - `Link.tsx` navigates without a reload (`preventDefault` + `navigate`).
    - The `@alex_ai` pill links to `/profile/${currentUser.username}`.
- **TypeScript:** `npx tsc --noEmit` exit 0, no output.
- **Build:** `npm run build` exit 0, "37 modules transformed", "built in 89ms".
- **Dependencies:**
  - Runtime `dependencies`: `react` 19.3.1 and `react-dom` 19.3.1 only.
  - `devDependencies`: `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite` only.
  - Non-relative imports in `src/`: `react` (17) and `react-dom/client` (1) only.
- **Browser** (session `code-review`, Vite on 3000, started from `localStorage.clear()`):
  - `/posts/p1` at 1280px: `scrollWidth <= innerWidth` is `true`.
  - Feed empty states: `devpulse_posts_v1 = []` gives "The community feed is currently clear..." with 1 chip, so there is no tag chip to select. Storage with one post tagged `OnlyHere`, then selecting `#OnlyHere`, then `Reset` gives "No posts currently match the #OnlyHere topic filter." with `Clear filter` present.
- **Console:** `errors` is empty. `console` shows only `[debug] [vite] connecting/connected` and the `[info]` React DevTools download banner (ignored, as allowed). There were 0 warnings and 0 errors.
- **Text rules:** 0 em dashes in the added lines and in all 3 spec files. 0 email addresses and 0 personal-name hits in the added lines.
- **Cleanup:**
  - Storage was restored: after `localStorage.clear()` and a reload there are 3 keys, `posts=4`.
  - The browser session is closed.
  - Only the Vite process I started (pid 58303) was killed, and `lsof` on :3000 finds no listener.
  - `git status --short` is clean. Nothing was installed.

### Findings & Feedback

1. **Minor.** `/Users/lavilandman/_Gits-10x/10x-final-project-cc/specs/stage-1.md:31` ends with "so they are tested by emptying browser storage". This is only true for the no-posts state.
   - Emptying storage cannot reach the filter-empty state: with `[]` posts there are no tag chips to select.
   - "Emptying" can also be read as `localStorage.clear()`, which loads the 4 mock posts.
   - In the browser, the filter state was reached only with an extra tag in storage: select that tag, then click `Reset`.

   Suggested fix: "so they are tested by editing browser storage (an empty post list for the no-posts state; a post with an extra tag, selected and then removed with `Reset`, for the filter state)." The checks file row's wording "only edited storage can reach" is already accurate. This does not affect any checklist item.

No other problems in the changed lines. Nothing outside the diff would make a checklist item FAIL.

### Verdict

APPROVED

---

## Review 5

### Review Summary: docs/stage-1-checks

- **Reviewed commit:** 6b7346a
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** N/A (out of scope for review 5; this is a docs-only change to one spec sentence, and `src`, `package.json` and `package-lock.json` are unchanged against main)
- **Router & Deep Links:** N/A (out of scope for review 5; no `src` changes. Skipped all route checks.)
- **Edge Cases Tested:** PASS (only the two feed empty states named in the changed sentence)
- **Console Hygiene:** PASS (only for the empty-state session)

### Evidence

- Context: on branch `docs/stage-1-checks`, HEAD `6b7346a`. Working tree was clean before and after the review.
- `git diff --stat 36a0545..6b7346a`: `specs/stage-1.md | 2 +-` (1 insertion, 1 deletion). Only line 31 changed. The old ending "so they are tested by emptying browser storage." became "so they are tested by editing browser storage: an empty post list (`[]`) for the no-posts state, and a post with an extra tag, selected and then removed with `Reset`, for the filter state."
- `git diff main...HEAD -- src package.json package-lock.json | wc -l`: `0`. The branch as a whole touches only `reviews/stage-1-checks-review.md`, `specs/product.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`.
- Checking the sentence against the code:
  - /Users/lavilandman/_Gits-10x/10x-final-project-cc/src/context/AppContext.tsx:38-39 runs `if (saved) return JSON.parse(saved);`. The string `"[]"` is truthy, so an empty post list in storage loads as 0 posts.
  - The same file at lines 203-212: `resetToDefaultMockData` restores `INITIAL_POSTS` (4 posts) and nothing else.
  - /Users/lavilandman/_Gits-10x/10x-final-project-cc/src/pages/FeedPage.tsx:8 holds `selectedTag` in local state. Line 13 builds the chips only from tags that exist in posts. Lines 59-67 show the filter message and the `Clear filter` button when a tag is selected.
  - The Reset button lives in `Navbar` (src/components/Navbar.tsx:31). Navbar is a sibling of `<main>` in src/App.tsx, so pressing Reset does not remount FeedPage, and `selectedTag` survives. That is why "select, then Reset" reaches the filter empty state.
  - /Users/lavilandman/_Gits-10x/10x-final-project-cc/src/components/CreatePostForm.tsx:8 has `SUGGESTED_TAGS` = AI, React, TypeScript, Architecture, Quantization, WebStandards. All six already exist in the mock data (src/data/mockData.ts:47-74), and the form has no free-text tag input (its only input is the `<textarea>` at line 42). So the UI cannot add a new tag, and the claim that the filter state cannot be reached through the UI holds.
  - No post-delete function exists: grep for `deletePost|removePost` in `src` returned nothing.
- Type check: `npx tsc --noEmit` returned `tsc exit=0` with no output.
- Production build: `npm run build` returned `build exit=0` ("37 modules transformed", "built in 86ms").
- Dependencies: no change to `package.json` or `package-lock.json` against main (0 diff lines). Earlier reviews of this branch already checked dependencies.
- Browser, no-posts state (agent-browser session `code-review`, Vite on port 3000): ran `localStorage.setItem('devpulse_posts_v1','[]')` and reloaded. Result: `"No pulses found | The community feed is currently clear. Be the first to publish a pulse! | clearBtn=false"`.
- Browser, filter state: after `localStorage.clear()` and a reload, storage held 4 posts. I added the tag `ReviewOnly` to post 0 in storage and reloaded. The `#ReviewOnly` chip appeared. Clicking it showed `"#ReviewOnly posts=1"`. Clicking `Reset mock data` then showed `"No pulses found | No posts currently match the #ReviewOnly topic filter. | clearBtn=true | chips=14 | stored=4"`. Clicking `Clear filter` gave `"after clear: posts=4 empty=false active=All Pulses (4)"`.
- Console: the `errors` command printed nothing (0 errors), and the `console` command showed 0 warnings. The only entries were the ignored `[debug] [vite] connecting/connected` lines and the `[info]` "Download the React DevTools" banner.
- Em dashes: `git diff 36a0545..6b7346a | grep -c $'—'` and `sed -n 31p specs/stage-1.md | grep -c $'—'` both returned `0`.
- Cleanup: `localStorage.clear()` returned `0` (storage back to the default, so the mock data is used). The browser closed ("Browser closed"). I stopped only the Vite process I started, PID 59293 ("stopped"). `lsof` on port 3000 found nothing listening. `git status --short` showed a clean tree. I installed nothing.

### Findings & Feedback

1. Review 4 finding 1 (`specs/stage-1.md:31`) is fixed. The new sentence matches the code and the browser behavior for both empty states. No new findings.

None.

### Verdict

APPROVED
