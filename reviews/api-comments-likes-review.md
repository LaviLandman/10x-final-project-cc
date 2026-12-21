# Code Review: feature/api-comments-likes

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/api-comments-likes

- **Reviewed commit:** 4ad7e01
- **Date:** 2026-12-21
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:** I was on branch `feature/api-comments-likes`. HEAD is `4ad7e01` and main is `6ac375a`. There is one commit (`4ad7e01 feat(api): comments and likes endpoints, with API tests`) with 12 files, 475 insertions and 22 deletions.
  - `git diff --name-only --no-renames main...HEAD` lists:
    - `server/app.ts`, `server/errors.ts`, `server/routes/comments.ts`, `server/routes/likes.ts`, `server/routes/posts.ts`, `server/serialize.ts`, `server/validate.ts`
    - `specs/stage-2.md`
    - `tests/api/comments.test.ts`, `tests/api/failures.test.ts`, `tests/api/helpers.ts`, `tests/api/likes.test.ts`
  - Non-Markdown files changed, so this is a full review.
- **Rule change check:** none applies.
  - No changed path is under `.claude/` or `.agents/`, and none is named `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md`.
  - `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` printed nothing, so the reviewer file is the same as on `main`.
- **TypeScript:** `npx tsc --noEmit` exited 0. `npm run typecheck` (frontend and Node configs) also exited 0.
- **Production build:** `npm run build` exited 0 (`✓ 37 modules transformed`, `✓ built in 87ms`).
- **Dependencies:**
  - `git diff main...HEAD -- package.json package-lock.json` is empty (0 lines).
  - Runtime: `react` 19.3.1, `react-dom` 19.3.1, `express` 5.3.0, `@prisma/client` 7.10.1, `@prisma/adapter-pg` 7.10.1.
  - Dev: `typescript` 7.0.2, `vite` 8.4.4, `@vitejs/plugin-react` 6.3.1, `@types/react` 19.3.4, `@types/react-dom` 19.3.0, `prisma` 7.10.1, `@types/express` 5.0.6, `@types/node` 24.19.5.
  - All packages are on the allowed list, all versions are exact, and the branch adds nothing to spec section 4.1.
  - Grep of `src/` for imports that are not relative and not `react`/`react-dom`: none.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:** `npm run test:api` exited 0: `tests 60`, `suites 12`, `pass 60`, `fail 0`, `cancelled 0`.
  - Table counts with a read-only Prisma `count()` script (kept outside the repo, deleted afterwards): `users=9 posts=20 comments=43 likes=66` before the run and the same after it (AC2-2).
  - New suites that passed:
    - `GET /api/posts/:id/comments`, `POST /api/posts/:id/comments`, `DELETE /api/comments/:id`
    - `deleting a post through the API (AC2-6)`
    - `PUT and DELETE /api/posts/:id/like`, including "likes sent at the same moment all answer 200 and leave one row"
- **Contract (section 4.3), read in `server/routes/comments.ts` and `server/routes/likes.ts`:**
  - Method, address and success code match for each endpoint:
    - GET comments returns `200 {comments}`, oldest first, then by id.
    - POST comments returns `201 Comment`.
    - DELETE comment returns `204` with an empty body (tested: `reply.text === ''`).
    - PUT like returns `200 {likesCount, isLikedByCurrentUser:true}`.
    - DELETE like returns `200 {likesCount, isLikedByCurrentUser:false}`.
  - The Comment shape is `author,content,createdAt,id,postId`. This is checked by `assertCommentShape`, and I confirmed it on the live server: `GET /api/posts/p1/comments` returned 2 comments with exactly those keys, plus `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.
  - Live read-only checks:
    - `GET /posts/p999999/comments`, `PUT /posts/p999999/like` and `DELETE /posts/p999999/like` each answered 404 "Post not found.".
    - `DELETE /comments/c999999` answered 404 "Comment not found.".
    - `POST /posts/p999999/comments` answered 404 "Post not found.".
- **Check order (section 4.4):**
  - Body checks come first: middleware in `server/app.ts:47-49`, tested in `failures.test.ts` with `POST /posts/p999999/comments` + bad JSON → `400 INVALID_JSON` and `PUT /posts/p999999/like` + text/plain → `415`.
  - Then 404: `findPostAuthorId` runs before `readBody` in `comments.ts:26-28`, tested with `{ unknown: 1 }` on a missing post → 404.
  - Then 403: `comments.ts:47-51`.
  - Then 400: object, then unknown field, then content.
  - Using a stand-in database (no rows), `POST /posts/p1/comments {bogus:1, content:''}` answered `400 Unknown field: bogus.`. So unknown fields are checked before content.
- **Author only (comment delete):** `comments.ts:50` answers 403 when `comment.authorId !== me.id`, and the delete is also filtered by author (`where: { id, authorId: me.id }`, line 52).
  - The stand-in database recorded the call `comment.delete {"id":"c1","authorId":"u1"}`.
  - Tested: another user's comment on the test's own post and a seeded comment both answer `403` and still exist afterwards.
  - The current user comes from `currentUserLoader` (the fixed `alex_ai`). A body `authorId` is refused as an unknown field, and a body `userId` on PUT like is ignored (tested: the like row belongs to `currentUserId`).
- **Race and P2003 handling:**
  - `node_modules/@prisma/adapter-pg/dist/index.js:500` maps Postgres `23503` to `ForeignKeyConstraintViolation`, and the Prisma runtime maps that to `P2003`. So `isParentGone` matches what the adapter raises.
  - With a stand-in database:
    - `comment.create` throwing P2003 led to `404 Post not found.`.
    - `like.createMany` (called with `skip=true`) throwing P2003 led to `404 Post not found.`.
    - `comment.delete` throwing P2025 led to `404 Comment not found.`.
    - Nothing was logged (`logs: []`), and no Prisma text appeared in the bodies.
  - `createMany({ skipDuplicates: true })` produces `ON CONFLICT DO NOTHING`. The 5-request parallel test leaves 1 row.
  - I did not repeat the author's mutation checks, because that would mean editing repository files.
- **Router URIError fix (review 2, finding 1):** `isRouterDecodeError` requires `URIError` with `status === 400`. A new test serves a stand-in database that throws a plain `URIError` and asserts `500 INTERNAL_ERROR` and the log line `[api] GET /api/posts/p1 -> 500 URIError`. It passed.
- **Review 2, finding 3:** `server/errors.ts:90` now reads `function send(res: Parameters<...>`.
- **Test cleanup:** both new files create posts only through `t.createPost` (tracked for cleanup). Every direct Prisma insert (comments, likes) targets those posts, so cascade removes them. `finish()` asserts that the four counts are back to their starting values. The counts I measured before and after confirm this.
- **Error bodies and logs:**
  - `assertError` runs `assertNoInternals` on every error answer.
  - The new 503 rows (5 new endpoints) assert the log format `^\[api\] [A-Z]+ \/api\/... -> 503 PrismaClientKnownRequestError P1001$`.
  - The `logError` path strips the query and never logs the error message.
  - A `grep -ciE "postgres(ql)?://"` over the test output found `0` matches.
- **SQL:** grep of `server/`, `prisma/` and `tests/` (excluding generated code) for `$queryRawUnsafe|$executeRawUnsafe|$queryRaw(|$executeRaw(`: no matches (exit 1).
- **Listen address:** `server/index.ts:26` calls `app.listen(port, HOST, ...)` with `HOST = '127.0.0.1'`. `lsof` showed `node 73567 127.0.0.1:3001`.
- **Migrations:** `git diff --name-status main...HEAD -- prisma/migrations` is empty.
- **Secrets:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` prints nothing.
  - `.env.example` has empty values only.
  - `test -f .env` passes, and `git check-ignore .env` prints `.env`.
  - `git grep -n "postgresql://"` shows rule text, `tests/api/failures.test.ts:11` (no user part) and the known placeholder `postgresql://u:p@127.0.0.1:1`. That placeholder is in `reviews/api-posts-review.md:53,108`, was already recorded in that review's finding 2, and is not a credential.
  - In `git log -p --all -S "postgresql://"`, the only user:password form is that same placeholder (2 lines).
  - The branch diff contains 0 `postgresql://` strings.
- **Text hygiene:** the added lines contain no non-ASCII characters, no `dangerouslySetInnerHTML`, and no new `console` calls.
- **Spec match:** the spec text on this branch matches the code:
  - Comment `createdAt` set by the server in whole milliseconds (`comments.ts:33`; tested: the row's ISO time equals the answer's).
  - Idempotent likes with a database skip.
  - `likesCount` counted after the change.
  - Comments oldest first, then by id.
  - Concurrent-delete answers.
  - Body checks on endpoints that take no body (tested for DELETE comment and PUT like).
  - The decode-error message per address (`notFoundMessage` regexes at `errors.ts:83-88`).
  - The 4.10 test description.
  - All of plan task 10 is delivered.
- **Browser (dev server on :3000, started by the parent; API server on :3001, started by me):**
  - After `localStorage.clear()` + `reload`, the sideways check printed `"none"` on all 21 combinations: `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`, each at 1280x800, 768x1024 and 375x667.
  - At 375px, a scan of all visible buttons, links and textareas on `/` and `/posts/p1` found none under 44px (`[]`). `get box` measurements:
    - Like button: 242x44.
    - Submit comment: 44x44.
    - Header Feed link: 58x44.
- **Router:**
  - Clicking "View discussion" went to `/posts/p1` ("Post by Alex Rivera"). Clicking the author link went to `/profile/elena_dev`.
  - `back` went to `/posts/p1`, then `/`. `forward` went to `/posts/p1`, then `/profile/elena_dev`.
  - A direct `open` followed by `reload` rendered the same screen for `/posts/p3`, `/profile/b_montgomery_wellington`, `/posts/zzz` ("Post Not Found") and `/profile/nobody` ("User Not Found").
- **Edge cases:**
  - The long name wraps: its text is 261<=261 inside an article of 349/349 at 375px.
  - The initials badge is a `role="img"` with `aria-label="Elena Rostova avatar"`, and its letters are `aria-hidden`.
  - Empty states:
    - `/posts/p3` shows "No comments yet. Start the conversation!".
    - `/profile/sara_codes` shows "No posts yet".
    - The empty tag filter is covered by the navigation test.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Console:** `console` showed 120 lines, with 0 `[error]` or `[warn]` entries. `errors` was empty. The only messages were the Vite `[debug] [vite] connecting.../connected.` lines and the React DevTools `[info]` banner, both ignored as allowed.
- **Cleanup:**
  - `agent-browser --session code-review close` returned `✓ Browser closed`.
  - I stopped the API server I started (npm pid 73541 and node pid 73567 are both gone), and nothing is listening on 3001.
  - The parent's Vite server (pid 3853) is still on :3000, as instructed.
  - My scratch folder was deleted, and `git status --short` is empty.

### Findings & Feedback

1. **Minor:** the concurrent-delete paths are not tested (`server/routes/comments.ts:38`, `server/routes/comments.ts:54`, `server/routes/likes.ts:24`; spec `specs/stage-2.md:180`). This branch adds three rules to the spec note "A post deleted at the same moment":
   - Liking a post that was deleted in the meantime answers 404 (P2003).
   - Commenting on such a post answers 404 (P2003).
   - Deleting a comment that is already gone answers 404 (P2025).
   
   I confirmed all three with a stand-in database, and I confirmed the adapter's 23503 to P2003 mapping in the installed Prisma code. But no test in the suite keeps them working. The same gap exists for the posts endpoints already on `main`.
   - Fix: add a describe block to `tests/api/failures.test.ts`. Use a stand-in database whose `post.findUnique` and `comment.findUnique` resolve, and whose `comment.create` / `like.createMany` reject with `new Prisma.PrismaClientKnownRequestError('x', { code: 'P2003', clientVersion })` and whose `comment.delete` rejects with code `P2025`. Assert each 404 message and that nothing is logged. This reads and writes no rows.
2. **Minor:** the 403 test sends a DELETE to a seeded comment (`tests/api/comments.test.ts:150-153`). The file header (line 1: "Comments of seeded posts are only read") and spec 4.10 (`specs/stage-2.md:279`: "write only on posts the test itself created"; "never delete or change seeded rows") describe a stricter rule. The request is refused today. Even if the author check broke, the earlier assertion on the test's own comment (line 148) would fail first and stop the test. So no seeded row is at risk in practice.
   - Fix: either keep the request and say in the header comment and in spec 4.10 that a refused DELETE is sent to one seeded comment (and why it is safe), or remove that part of the test.
3. **Minor:** for comments, no test checks that unknown fields are checked before content. Spec 4.4 sets the order within the input checks as "the body is an object, unknown fields, ..., `content`", and the code follows it (I verified `{bogus:1, content:''}` → `Unknown field: bogus.` with a stand-in). But `tests/api/comments.test.ts:117` sends a valid `content`, so it cannot catch a swapped order.
   - Fix: add `assertError(await t.api('POST', path, { content: '', extra: 1 }), 400, 'VALIDATION_ERROR', 'Unknown field: extra.')`.
4. **Minor (readability):** `findPostAuthorId` is exported from a route module (`server/routes/posts.ts:23`) and imported by `comments.ts` and `likes.ts`. `posts.ts:32` keeps a one-line alias `findAuthorId` for it.
   - Fix: move the helper to a small shared module (for example `server/lookups.ts`) and call it directly everywhere, removing the alias.
5. **Minor (spec wording):** if a post is deleted between the existence check and the write, `DELETE /api/posts/:id/like` answers `200 {likesCount: 0, isLikedByCurrentUser: false}` (`server/routes/likes.ts:34-35`), and `GET /api/posts/:id/comments` answers `200 {comments: []}`. Both are harmless. But spec 4.3's concurrent-delete note covers only liking, commenting and comment delete.
   - Fix: optionally add one sentence that unlike and the comment list answer the current (empty) state in that case.

No Blocking findings. Every checklist item passed.

### Verdict

APPROVED
