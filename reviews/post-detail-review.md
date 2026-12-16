# Code Review: feature/post-detail-screen

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/post-detail-screen

- **Reviewed commit:** eb73cb3
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS (checked `/`, `/posts/p1`, `/posts/p2`, `/posts/p3` and `/posts/nope`. `/profile/:username` is still a placeholder on this branch, so I checked only that links reach it and that Back returns from it. I skipped its content checks.)
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - `git branch --show-current` returned `feature/post-detail-screen`.
  - `git log --oneline main..HEAD` shows 1 commit, `eb73cb3 feat(post-detail): add post screen with full post, likes, and discussion`.
  - `git diff --stat main...HEAD` shows 11 files, +520/-23.
  - I read the full diff and the code it touches: `AppContext.tsx`, `Avatar.tsx`, `PostCard.tsx`, `Link.tsx`, `useRouter.ts`, `mockData.ts`, the button and action-bar rules in `base.css` and `Feed.css`, and `specs/stage-1.md` section 1.1, Screen 2. The spec edits match the build: the header is `Discussion (N)`, the composer is a single-line input with a 1000-character limit, and there is a "Post Not Found" view.
- **TypeScript:** `npx tsc --noEmit` returned `tsc exit=0` with no output.
- **Build:** `npm run build` returned `build exit=0`, with `34 modules transformed` and JS at 244.15 kB (75.76 kB gzip). `git status --short` is empty afterwards, because `dist/` is git-ignored.
- **Dependencies:**
  - `package.json` has `dependencies` = `react`, `react-dom` only, and `devDependencies` = `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite` only.
  - A grep of `src/` for non-relative imports found only `'react'` (15) and `'react-dom/client'` (1).
  - No `dangerouslySetInnerHTML` and no em dashes in `src/` or `specs/stage-1.md`.
- **Responsive layout:** `document.documentElement.scrollWidth <= window.innerWidth` returned `true` on `/posts/p1`, `/posts/p2`, `/posts/p3` and `/posts/nope`, at both 1280x800 and 375x667. A scan for elements inside `main` that extend past the viewport found none (`overflowing: []`) on every route and width.
- **Touch targets at 375px (measured on each post route):**

  | Control | Size (px) |
  | :--- | :--- |
  | Back to Feed | 141x44 |
  | Like | 149x44 (`get box`: width 148.5, height 44) |
  | Reply input | 209x44 |
  | Submit (send) | 44x44 |
  | Post author link | 317x44 (317x116 for the long name on p3) |
  | Comment author links | 171x44, 249x66, 132x44 |
  | Not-found "Return to Feed" | 136x44 |
  | Navbar controls | 138x44, 58x44, 44x44, 44x44 |

  The `.comment-submit-btn` is 32x32 on desktop. At 375px the existing `.btn { min-width/min-height: 44px }` phone rule raises it to 44x44.
- **Router:**
  - Clicking "View discussion with 2 comments" on the feed opened `/posts/p1`.
  - "Back to Feed" returned to `/`.
  - Browser `back` / `back` / `forward` / `forward` gave `/posts/p1 | Discussion (4)`, `/ | FEED`, `/posts/p1 | Discussion (4)`, `/ | FEED`. The like state stayed `true` throughout.
  - Feed post body went to `/posts/p2`. The comment author link went to `/profile/alex_ai`, and `back` returned to `/posts/p2 Discussion (1)`.
  - On `/posts/nope`, "Return to Feed" went to `/`.
- **Deep links:** `open` then `reload` on each route rendered the same screen at both widths:
  - `/posts/p1`: h1 "Post by Alex Rivera", "Discussion (4)" after my replies.
  - `/posts/p2`: "Discussion (1)".
  - `/posts/p3`: "Discussion (0)".
  - `/posts/nope`: "Post Not Found", "The requested pulse (ID: nope) does not exist or has been removed."
- **Comment order:** `/posts/p1` lists `Elena Rostova (25m ago)` and then `Dr. Bartholomew Montgomery-Wellington III (10m ago)`, oldest first. New replies are added at the end.
- **Reply composer:**
  - Whitespace only: filling `"     "` made `is enabled` on Submit return `false`. Pressing Enter left `2 cards; heading=Discussion (2)`.
  - Length limit: the input reports `1000 maxLength`. Filling 1200 characters gave a value length of `1000`. After submitting, there were `3 cards; lastLen=1000; heading=Discussion (3); inputValue=""`.
  - The unspaced 1000-character comment wraps at 249px wide with `noHScroll=true`. It is shown as `Alex Rivera`, `Just now`.
  - Padded text `"  Great results, thanks for sharing.  "` was saved trimmed, giving `Discussion (4)`.
- **Like toggle and feed sync:**
  - On `/posts/p1`, `aria-pressed` went from `false` to `true` and the count from 14 to 15.
  - Back on the feed, card p1 showed `pressed=true likes=15 comments=4 label=View discussion with 4 comments`.
  - After a reload, the state persisted (`liked: true`, `likes: 15`).
- **Edge cases:**
  - Long name on p3: the avatar stays 44x44, the name wraps (height 46px, scrollWidth <= clientWidth `true`), and the author link grows to 317x116 at 375px.
  - Long post p2: it wraps with no overflow at 375px.
  - Missing avatar (Elena, c1): the initials badge `ER` (28x28) is `aria-hidden=true` with no `role` or `title`, because it sits next to a visible name link. The duplicate avatar link has `aria-hidden=true` and `tabindex=-1`. The snapshot exposes only the named link "Elena Rostova @elena_dev".
  - 0 comments (p3): "No comments yet. Start the conversation!"
- **Time helper:** In the UI I saw "45m ago", "4h ago", "18h ago", "1d ago", "25m ago", "10m ago", "2h ago" and "Just now". Calling the module directly with a fixed `now` returned `["Just now","45m ago","4h ago","1d ago","Dec 8, 2026","Recently","Just now"]` for 30s, 45m, 4h, 26h, 8d, an invalid date, and a date 5 minutes in the future.
- **Console:** `console` showed only `[debug] [vite] connecting...` / `[vite] connected.` and the `[info]` "Download the React DevTools" banner, which I ignored as allowed. Lines starting with `[error` or `[warn` numbered `0`. `errors` was empty. The Vite log had no warnings.
- **Cleanup:**
  - `agent-browser --session code-review close` returned `Browser closed`.
  - The Vite PID was killed.
  - `lsof -iTCP:3000 -sTCP:LISTEN` returned nothing (exit 1).
  - The working tree is clean.

### Findings & Feedback

1. **Minor.** The comment avatar link is a small extra tap target, at `src/components/CommentCard.tsx:16`.
   - **Problem:** The avatar link measures 28x28 at 375px. It is hidden from assistive tech and the keyboard, and the 44px-tall name link next to it does the same thing (WCAG 2.5.8 "equivalent" exception), so this does not block. Touch users can still tap a 28px target.
   - **Fix:** Optionally move the avatar inside the author name link, as `PostCard` and the post header already do. That gives one larger target.
2. **Minor.** A static comment count looks like a button, at `src/pages/PostDetailPage.tsx:103`.
   - **Problem:** The `<span class="action-btn comment-btn comment-count-static">` takes the 149x44 button styling at 375px but does nothing when tapped.
   - **Fix:** Make it a control that focuses the reply input or jumps to the discussion, or give it a visibly non-button style.
3. **Minor.** The not-found view has no `h1`, at `src/pages/PostDetailPage.tsx:31`.
   - **Problem:** The found view has a hidden `h1`, but the not-found view starts at `<h2>Post Not Found</h2>`.
   - **Fix:** Use an `h1` (styling can stay the same) so every route has a top-level heading.
4. **Minor.** The reply is cut to length before it is trimmed, at `src/components/CommentList.tsx:23`.
   - **Problem:** `commentText.slice(0, MAX_COMMENT_LENGTH)` runs before `addComment` trims, so leading spaces count toward the 1000-character limit. `maxLength` already limits the input, so the effect is small.
   - **Fix:** Use `commentText.trim().slice(0, MAX_COMMENT_LENGTH)`.
5. **Minor.** The comment count has two sources, at `src/components/PostCard.tsx:80,83` vs `src/pages/PostDetailPage.tsx:105`.
   - **Problem:** The feed card shows `post.commentsCount`. The Post screen shows `comments.length`. They agree today: the mock data matches, and `addComment` updates both (verified 4 = 4). They will drift if someone edits the mock data without updating the stored count.
   - **Fix:** In a follow-up, derive the count from `comments` in `AppContext`.

### Verdict

APPROVED
