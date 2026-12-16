# Code Review: fix/stage-1-polish

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/stage-1-polish

- **Reviewed commit:** 260700f
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

**Context**
- `git log --oneline main..HEAD`: 1 commit (`260700f fix: address the 11 minor findings ...`). `git diff --stat main...HEAD`: 12 files, +69 / -49. The diff only touches `src/`. `package.json` and `specs/` are unchanged. The working tree was clean before and after the review.
- I read the full diff, the files it touches (`useRouter.ts`, `Link.tsx`, `Router.tsx`, `App.tsx`, `AppContext.tsx`, `ProfilePage.tsx`, `PostDetailPage.tsx`, `CommentCard.tsx`, `CommentList.tsx`, `CreatePostForm.tsx`, `Navbar.tsx`, `Profile.css`, `PostDetail.css`, the `base.css` back-link rules), and the Findings sections of `reviews/post-detail-review.md` and `reviews/profile-screen-review.md`.

**Build and dependency checks**
- `npx tsc --noEmit`: exit 0, no output.
- `npm run build`: exit 0. `vite v8.4.4`, 37 modules, `index-DISAe0Py.js 246.79 kB` (gzip 76.20 kB), `built in 101ms`.
- `package.json`: the `dependencies` are only `react` and `react-dom`. The `devDependencies` are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
- Non-relative imports in `src/`: only `'react'` (17) and `'react-dom/client'` (1).
- `grep dangerouslySetInnerHTML`: 0 hits.
- `INITIAL_*` mock data is referenced only from `src/data/mockData.ts` and `AppContext.tsx`.

**Verification of the earlier findings, by number**
- **Profile 1 (malformed URL):** I ran `pushState('/profile/%E0%A4%A')` and fired `popstate`. Result: `rootKids:1`, `h1:["Page Not Found"]`. Running the same on `/posts/%E0%A4%A` gave `rootKids:1`, `h1:["Page Not Found"]`. In the code, `useRouter.ts:39-44` wraps `decodeURIComponent` in `try/catch` and returns no match. **Fixed.**
- **Profile 2 (URL casing and active state):**
  - From `/`, I pushed `/profile/ALEX_AI` and fired `popstate`. Result: `L0:28, L1:29, added:1`, so only my push added a history entry and the replace did not. The URL ended as `afterReplace:"/profile/alex_ai"`, and `back` returned to `/`.
  - A direct `open /profile/ALEX_AI` gave `path:"/profile/alex_ai"` with pill class `nav-profile-pill nav-profile-active`. A direct `open` plus `reload` of `/profile/Elena_Dev` gave `/profile/elena_dev`.
  - `/profile/alex_ai2` shows "User Not Found" with pill class `nav-profile-pill` (not active).
  - In the code, `Link.tsx:23-25` compares case-insensitively, with `current === target || current.startsWith(`${target}/`)`, so a plain prefix no longer matches.
  - **Fixed.**
- **Profile 3 (one term for the post count):**
  - @alex_ai: stat `Posts=2`, header `2 posts`.
  - @elena_dev: stat `Post=1`, header `1 post`.
  - @sara_codes: stat `Posts=0`, header `0 posts`.
  - **Fixed.**
- **Profile 4 (stats markup):**
  - The DOM has `dl.profile-stats-bar`. Each item has `first:"DT"` with a `dt`/`dd` pair, and `dd` has `marginLeft:"0px"`.
  - The accessibility snapshot shows `DescriptionList > term "POST" / definition "1"`, then `term "LIKES RECEIVED" / definition "38"`, then `term "JOINED" / definition "January 2026"`.
  - `valueAbove:true` for all 3 stats on 3 profiles, at both 1280px and 375px (via `column-reverse`). The 1280px screenshot confirms the value sits above the label.
  - **Fixed.**
- **Profile 5 (shared back link):**
  - `grep back-btn|ArrowLeftIcon` finds them only in `src/components/BackToFeedLink.tsx`.
  - At 375px, `get box .back-btn` gives `width:141 height:44` on `/posts/p1`, `/posts/nope`, `/profile/alex_ai` and `/profile/nobody`.
  - Computed style is identical on all four views: `fs 14.4px`, `pad 6.4px 12.8px`, `color rgb(148,163,184)`, `border 1px solid rgb(51,65,85)`, `href "/"`, icon `aria-hidden`.
  - **Fixed.**
- **Profile 6 / Post-detail 3 (one h1 per route):** Measured at both widths.

  | Route | h1 count | h1 text |
  |---|---|---|
  | `/` | 1 | "Community feed" (visually hidden) |
  | `/posts/p1` | 1 | "Post by ..." |
  | `/posts/nope` | 1 | "Post Not Found" |
  | `/profile/alex_ai` | 1 | display name |
  | `/profile/nobody` | 1 | "User Not Found" |
  | `/nope` | 1 | "Page Not Found" |

  `/posts/p3` and the other three profiles also have exactly 1 h1. **Fixed.**
- **Post-detail 1 (comment avatar):**
  - On `/posts/p1`, `.comment-avatar-col a` count is `0`.
  - At 375px, the name links measure `171x44` and `249x66`. `get box .comment-author-link` gives `height: 44`.
  - **Fixed.**
- **Post-detail 2 (static comment count):**
  - The count is now a `SPAN` with class `comment-count-static` only (no `action-btn`). It has `role:null`, `tabIndex:-1` (not focusable), `cursor:auto`, no background, no border, and height 32.
  - It is no longer in `snapshot -i`. The full snapshot reads `StaticText "2"`, `StaticText "comments"`. After adding a reply on p3, it reads `1comment` (singular).
  - The 375px screenshot shows it as plain muted text.
  - **Fixed.**
- **Post-detail 4 (trim before length cut):**
  - Code: `CommentList.tsx:23` and `CreatePostForm.tsx:25` now call `.trim().slice(0, MAX)`.
  - Reply test: I submitted `"     trimmed reply text     "`. It was stored and rendered as `"trimmed reply text"`, and the input cleared.
  - Whitespace-only reply: the submit button had `disabled:true`.
  - New post test: `"    Review probe post with padding    "` was stored as `"Review probe post with padding"`.
  - **Fixed.**
- **Post-detail 5 (comment count from comments):**
  - Code: `AppContext.tsx:112` derives `commentsCount` from `comments`.
  - Before any reply, p3 showed `0` on the feed card and `0comments` / `(0)` on the post screen.
  - After one reply, p3 showed `1comment` / `(1)` on the post screen, `View discussion with 1 comment` on the feed card, and `... 1 comment | 1` on the profile card.
  - Drift test: I wrote a stale `commentsCount: 99` for p1 into localStorage and reloaded. The feed, the post screen (`2comments`, `(2)`) and the profile card all still showed 2.
  - **Fixed.**

**Full-app regression**
- **Layout:** I opened 10 routes at 1280x800 and 375x667: `/`, `/posts/p1`, `/posts/p3`, `/posts/nope`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/nobody` and `/nope`. `scrollWidth <= innerWidth` was `true` on all 20 checks (`sw:1280/iw:1280` and `sw:375/iw:375`). `rootKids:1` everywhere.
- **Touch targets at 375px:** For each route I listed every visible `a`, `button` and `input` in the header and main area that is under 44px in width or height. The list was empty (`small:[]`) on all 10 routes. Below 44px at 1280px is expected and not part of the check.
- **Router click chain:** feed, then `click @e60` ("View discussion with 2 comments") to `/posts/p1`, then `click @e81` (comment author link) to `/profile/elena_dev`, then `click @e34` (navbar pill) to `/profile/alex_ai` (pill active), then `.back-btn` to `/`.
  - `back` x4 went `/profile/alex_ai`, `/profile/elena_dev`, `/posts/p1`, `/`.
  - `forward` x4 went `/posts/p1`, `/profile/elena_dev`, `/profile/alex_ai`, `/`.
  - Each step showed the matching h1, and `reload` kept `/`.
- **Deep-link refresh:** `open` plus `reload` on `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/posts/nope` and `/profile/nobody` each rendered the same screen and h1.
- **Likes:**
  - On the feed, the p1 like went `["14","false"]`, then `["15","true"]`, then `["14","false"]`.
  - On `/posts/p1`, a like followed by `reload` kept `likes:"15"`, `pressed:"true"`.
  - The profile stats then read `Posts=3`, `Likes Received=24`.
- **New post:** The post appeared first in the feed. Feed cards went from 4 to 5, the chip read `All Pulses (5)`, and the new card showed `View discussion with 0 comments`.
- **Edge cases:**
  - Long name at 375px: the h1 wraps to 46px high and stays inside the card (`inside:true`). The long post `p` has `scrollWidth 317 = clientWidth 317`.
  - Missing avatar on @elena_dev: a `DIV` with label "... avatar" and text `ER`, not `aria-hidden`.
  - 0 posts on @sara_codes: "No posts yet".
  - 0 comments on p3: "No comments yet. Start the conversation!"
  - 0 feed posts (localStorage `[]`): "No pulses found" plus a description, with the h1 still present.
  - Tag filter: `#Edge` showed 1 card, and clicking it again cleared the filter (4 cards).
  - Empty filter result: verified in code only (`FeedPage.tsx:52-65`, "Clear filter"). The UI cannot produce a tag with 0 matches.
- **Console:** `agent-browser console` filtered for anything other than the Vite `[debug] [vite] connecting.../connected.` lines and the React DevTools `[info] Download the React DevTools...` banner returned `0` lines. warn/error lines: `0`. `agent-browser errors`: empty. The Vite server log shows only the startup banner. I ignored only the Vite HMR debug lines and the React DevTools info banner.
- **Cleanup:** `agent-browser --session code-review close` printed "Browser closed". I stopped the Vite PID. `lsof -iTCP:3000 -sTCP:LISTEN` exit=1 (nothing listening), and `curl` returned `000`. `git status --short` was empty.
- **Skipped:** none. All requested routes exist on this branch.

### Findings & Feedback

1. **Minor.** The stored comment count is now unused, at `src/context/AppContext.tsx:198` (and `:158`).
   - **Problem:** `addComment` still increments `post.commentsCount` in `posts` state and localStorage. `enrichPost` always overwrites it with the derived count (`:112`), so the stored value is never shown. The drift test confirms this: a stored 99 is still displayed as 2. The dead write could mislead a future reader.
   - **Fix:** Remove the `setPosts` increment in `addComment`. Optionally add a comment on the `Post.commentsCount` type or in the mock data saying the value is derived at read time.
2. **Minor.** The "pulse" wording is still mixed on the edited screens, at `src/pages/ProfilePage.tsx:108` ("hasn't published any pulses") and `src/pages/PostDetailPage.tsx:29` ("The requested pulse").
   - **Problem:** Profile Finding 3 is fixed: the stats and the list header both say "Post/Posts". The empty-state text on the same screen still says "pulses". "Pulse" is also the feed's term ("All Pulses", "Publish Pulse"), so this is a product-wide wording choice, not a defect.
   - **Fix:** Optionally say "posts" in profile and post-screen text, and keep "Pulse" only as the feed's brand term.
3. **Minor (pre-existing, outside this diff).** The React version in the docs does not match `package.json`.
   - **Problem:** `CLAUDE.md` says "React 18", but `package.json` on both `main` and this branch pins `react`/`react-dom` `19.3.1`. The dependency check still passes, because only the package names are restricted.
   - **Fix:** In a separate docs change, align `CLAUDE.md` (and the specs, if they mention a version) with React 19.

### Verdict

APPROVED

---

## Author note (not part of the reviewer's report)

- Finding 3 is not correct. `CLAUDE.md` line 21 reads "React 19 + TypeScript 7 + Vite 8", and `README.md` and `specs/product.md` also say React 19 (checked with `grep -rn "React 1[89]"` on commit 260700f). No change made.
- Findings 1 and 2 are minor and left for a later change.
