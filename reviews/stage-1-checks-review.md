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
