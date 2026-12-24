# Code Review: fix/stage-1-ui-followups

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/stage-1-ui-followups

- **Reviewed commit:** 88aaedd
- **Date:** 2026-12-24
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (the branch changes no endpoint)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 148 passed, 0 failed`; at 320x700 `RESULT: 50 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:** `git log --oneline main..HEAD` shows one commit, `88aaedd`. `git diff --name-only --no-renames main...HEAD` lists 11 files: `README.md`, `specs/stage-1-checks.md`, `specs/stage-1.md`, `specs/ui-polish-checks.md`, `specs/ui-polish.md`, `src/components/PostCard.tsx`, `src/components/TagPicker.tsx`, `src/pages/FeedPage.tsx`, `src/pages/PostDetailPage.tsx`, `src/pages/ProfilePage.tsx` and `src/styles/Feed.css`. No instruction file changed (the diff of `.claude/agents/code-reviewer.md` is 0 lines), so I did a full review. I did not need the rule change check.
- **TypeScript:** `npm run typecheck` exit 0, with no errors from either config.
- **Build:** `npm run build` exit 0, `51 modules transformed`.
- **Dependencies:**
  - The branch does not touch `package.json` or `package-lock.json` (0 diff lines).
  - Runtime packages: `react`, `react-dom`, `express`, `@prisma/client`, `@prisma/adapter-pg`. Dev packages: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `prisma`, `@types/express`, `@types/node`. Every version is exact.
  - `overrides`: `effect` 3.22.6 and `mysql2` 3.27.0. Both are transitive (`npm ls`: under `prisma@7.10.1`, marked "overridden"), and `specs/stage-2.md:79-80` gives the reason for each.
  - Imports in `src/` that are not relative paths: only `react` (29) and `react-dom/client` (1).
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:** `npm run test:api`: `tests 61`, `pass 61`, `fail 0`. The branch changes nothing in `server/`, `prisma/` or `tests/` (`git diff --name-status` is empty), so no contract rows change.
- **Security:**
  - No `$queryRawUnsafe`, `$executeRawUnsafe`, `$queryRaw(` or `$executeRaw(` in `server/`, `prisma/` or `tests/` (grep exit 1).
  - `server/index.ts:26` calls `app.listen(port, HOST, ...)` with `HOST = '127.0.0.1'`.
  - No `dangerouslySetInnerHTML` in `src/`.
- **Secrets:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` prints nothing.
  - The branch diff contains 0 `postgresql://` strings.
  - Masked scan of `git log -p --all -S "postgresql://"`: the only form with a user and password is the known placeholder already recorded in earlier reviews (3 lines, 1-character user and password, `127.0.0.1:1`). There is no password.
  - `.env.example` has empty values only. `test -f .env` is true and `git check-ignore .env` prints `.env`.
- **Responsive layout:** the three-part sideways check printed `"none"` for all 7 routes (`/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`) at 1280x800, 768x1024 and 375x667. At 375px, a scan of every link, button and input found nothing under 44x44 on `/` (57 controls), `/posts/p1` (12), `/profile/alex_ai` (16) and `/posts/p3` (8). `get box`: `.like-btn` 132.5x44, `.comment-btn` 164.5x44, `.filter-chip` 117.9x44, `.tag-pill` 44x44, `Back to Feed` 141x44, `Submit comment` 44x44.
- **Touch size (UP-2):**
  - `set device "iPad"`: 820x1180, `coarse=true`, `fine=false`. `set device "iPad Pro"`: 1024x1366, `coarse=true`. `set viewport 768 1024` then gives `coarse=false`.
  - iPad and iPad Pro on `/`: 13 tag controls, smallest 44 wide and 44 tall. Expanded with `More tags (+13)`, iPad shows 26 controls, all at least 44x44.
  - `/posts/p1` edit form, 7 pills: `44x44 100x44 110x44 61x44 90x44 99x44 112x44`.
  - With `/api/tags` aborted, `Try again` measured 79.8x44 with touch and 79.8x27.2 with a mouse at 1280px.
  - Mouse at 768 and 1280: chips 28.19px and pills 25px tall. Phones (375 and 320): chips and pills 44px.
  - Unchanged from `main`: I injected a style that makes `.chip-label` inline, as the label was on `main`. The heights stayed 25/28.1875, so the new block label does not change the mouse sizes.
- **Long tags (UP-3):**
  - I created one post through `POST /api/posts` with tags `WWWWWWWWWWWWWWWWWWWWWWWW` and `AI` (`201`).
  - **320x700:** filter chip 296x44, post tag 262x24.4 and edit pill 262x44. Each is as wide as its parent and cut (`scrollWidth > clientWidth`, `text-overflow: ellipsis`).
  - **375, 768, 1280 and iPad (touch):** each fits whole. Chip 337.4, post tag 306.4, pill 307.5. On iPad the chip and the pill are 44 tall.
  - **Every size:** no element passes the right edge, the sideways check gives `"none"`, and every `title` is `#WWWWWWWWWWWWWWWWWWWWWWWW`. A screenshot at 320px shows "..." on the chip and on the post tag.
  - **Cleanup:** `DELETE` answered `204`, then `GET` answered `404`. `/api/tags` shows `total 20` and no long tag, and the feed chip reads `All Pulses (20)`. I created nothing else.
- **Wording (UP-1):**
  - `grep -rni pulse src`, leaving out `DevPulse` and `skeleton-pulse`, finds only `Publish Pulse` (`CreatePostForm.tsx:88`), `All Pulses` (`FeedPage.tsx:71`) and two code comments.
  - `/profile/sara_codes`: "Sara Lin hasn't published any posts to the community feed yet."
  - `/posts/nope`: "The requested post (ID: nope) does not exist or has been removed."
  - Both show at 375 and 1280.
  - With `/api/posts` mocked empty: "No posts found / The community feed is currently clear. Be the first to publish a post!"
- **Router:**
  - Clicks: feed, then the comments link to `/posts/p1`, then the author link to `/profile/alex_ai`.
  - `back` gives `/posts/p1`, then `/` (10 posts). `forward` gives `/posts/p1`, then `/profile/alex_ai` (3 posts).
  - Deep link `/posts/p3` and `reload`: same post. Deep link `/profile/b_montgomery_wellington` and `reload`: same profile.
- **Edge cases:**
  - At 375px the long name wraps to 261x46 (right edge 346 of 375).
  - `/profile/elena_dev` shows an `avatar-fallback` with `role=img`, `aria-label="Elena Rostova avatar"` and text `ER`.
  - `/posts/p3`: "No comments yet. Start the conversation!"
  - Empty filter (tag posts mocked empty): "No posts currently match the #AI topic filter." with `Clear filter`. Clicking it brought back 10 posts and `All Pulses (20)`.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exit 0, `PASS  console: 0 warnings, 0 errors`, `RESULT: 148 passed, 0 failed`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh` exit 0, `RESULT: 50 passed, 0 failed`. No `FAIL` lines.
- **Console:** `console` has 224 lines and 0 at error or warning level. Apart from the Vite `[debug] [vite] connecting...` / `connected.` lines, the only entries are the React DevTools info banner (50 times). I ignored both banners. `errors`: empty.
- **Checks file facts:** I checked every fact in `specs/ui-polish-checks.md` and they all match:
  - Node `v24.15.0`, npm `11.14.1`, `agent-browser 0.45.1`, and Chrome for Testing `chrome-159.0.8154.112` (the installed browser folder).
  - Seed counts: 20 posts, 43 comments and 66 likes (summed through the API), and the 9 seed usernames all answer `200`.
  - The touch-tablet list of other controls matches what I measured on the `iPad` emulation: logo 138x39, `Feed` 58x38, profile 111x38, like 53-55x29, comment 53-55x32, `Back to Feed` 141x36, `Edit` 45x27, `Delete` 62x27, input 622x30, send 32x32, author links 22 tall, `Publish Pulse` 148x35, `Load more` 160x37.
  - "Done in Stage 2 on `feature/frontend-api`": `VISIBLE_TAGS_PHONE` comes from `4beb863`, which is in `1279d3d^2` (the `feature/frontend-api` merge), and `specs/stage-2.md:240` (section 4.7) describes it.
  - The tag rule is in `specs/stage-2.md` section 4.4 (line 203).
  - Every relative link in the changed Markdown resolves. The added lines contain no em dashes, home paths or email addresses. The only non-ASCII characters are the README tree's box-drawing characters, which match the existing tree.
- **Cleanup:** I closed the `code-review` session. The servers were started by the main agent, and I left them running as instructed. `git status --porcelain` is empty.

### Findings & Feedback

1. **Minor.** `specs/ui-polish.md:37` (UP-1) says "no text on the screens says 'pulse'". The seed post `p3` (`prisma/seed-data.ts:108`) shows "No comments yet on this exploratory pulse" on the feed and on `/posts/p3`. That is post content, not app text, so the result is right, but the criterion is broader than what was checked. Fix: say "no label or message of the app".
2. **Minor.** Some text in other specs now disagrees with the "Done" marks in `specs/stage-1-checks.md`:
   - `specs/stage-2.md:30` lists "The Stage 1 UI follow-ups ... (the tall phone filter bar and the others)" as out of scope for Stage 2. The new text says the filter bar item was done in Stage 2 on `feature/frontend-api`.
   - `specs/stage-1.md:25` still calls the tall filter bar "a known follow-up in `stage-1-checks.md`".
   - Fix: one short note in each, for example "(done in Stage 2, section 4.7)".
3. **Minor.** `specs/ui-polish.md:24` says that with a mouse the tag controls stay "about 28px tall". The pills are 25px and `Try again` is 27px; only the filter chips are 28px. Fix: "about 25 to 28px tall".
4. **Minor (record only).** `specs/ui-polish-checks.md` records that the nav links, like and comment buttons, `Edit`/`Delete`, the comment send button and others are under 44px on a touch tablet. Nothing tracks them as a follow-up. Consider adding them to the Stage 3 list, so the record does not get lost in a checks file.
5. **Minor (optional).** `CLAUDE.md:82` ("Where things are") lists only the Stage 1 and Stage 2 specs and checks. Adding the `ui-polish` files there would change an instruction file, which would trigger the rule change check on review. Leaving it for a separate branch is fine.

### Verdict

APPROVED
