# Code Review: feature/api-posts

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/api-posts

- **Reviewed commit:** ca9c4dd
- **Date:** 2026-12-21
- **Review type:** Full (plus the rule change check, because `CLAUDE.md` changed; procedure taken from `git show main:.claude/agents/code-reviewer.md`)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** FAIL (34/34 tests pass, but a malformed `:id` or `:username` answers `500` instead of the contract's `404`, and the `503` contract row has no test)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:** on branch `feature/api-posts`, `git log --oneline main..HEAD` lists one commit, `ca9c4dd feat(api): Express server with posts, tags, users and me endpoints, and API tests`. `git diff --stat main...HEAD`: 21 files, 2288 insertions, 21 deletions. `git diff --name-only --no-renames main...HEAD` includes `CLAUDE.md`, `package.json`, `package-lock.json`, `server/*`, `tests/api/*` and `tsconfig.node.json`. That means a full review plus the rule change check. The working copy of `.claude/agents/code-reviewer.md` is identical to main's (`diff` printed nothing), so the procedure used is main's.
- **TypeScript:** `npx tsc --noEmit` exit 0. `npx tsc --noEmit -p tsconfig.node.json` (now covers `server` and `tests/api`) exit 0.
- **Build:** `npm run build` exit 0 (`37 modules transformed`, `built in 69ms`).
- **Dependencies:**
  - `package.json` runtime: `@prisma/adapter-pg`, `@prisma/client`, `express`, `react` and `react-dom`. Dev: `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript` and `vite`. Every package is on main's allowlist, and every version is exact (no `^` or `~`).
  - `specs/stage-2.md` 4.1 adds only `express` and `@types/express`, both on the allowlist.
  - The lockfile diff adds 72 `node_modules/...` entries with licenses MIT 67, ISC 4 and BSD-3-Clause 1.
  - The only added `"hasInstallScript": true` belongs to the root project entry. It reflects main's existing `"postinstall": "prisma generate"`; no new package has one. The root `engines` entry is corrected to `>=24`.
  - `npm audit`: `found 0 vulnerabilities`, exit 0.
  - Non-relative imports in `src/` are only `react` (17) and `react-dom/client` (1).
  - The vetting of express 5.3.0 and @types/express 5.0.6 (Snyk, malware search, license) is parent-reported, not re-run here.
- **API tests:**
  - A read-only count script (`count()` only) before the run gave `users=9 posts=20 comments=43 likes=66`.
  - `npm run test:api`: exit 0, `tests 34`, `suites 5`, `pass 34`, `fail 0`, `cancelled 0`, `skipped 0`.
  - The counts after the run were the same: `users=9 posts=20 comments=43 likes=66`.
  - Parent-reported, not re-run here: two earlier runs (34 passed, same counts), and a mutation check that removed the author check and made the two 403 tests fail without changing seeded rows.
- **Contract (read against spec 4.3, 4.4 and 4.6):**
  - `server/routes/meta.ts`, `posts.ts` and `users.ts` implement health, me, tags, GET/POST `/posts`, GET/PATCH/DELETE `/posts/:id`, `/users/:username` and `/users/:username/posts`, with the specified codes, bodies and messages.
  - The check order is 404, then 403, then 400 (`posts.ts:64-72`), and it is tested (`posts.test.ts:291-304`).
  - The cursor is base64url of the time and the id, with strict re-encoding (`validate.ts:100-116`). The test at `posts.test.ts:112-124` covers a cursor whose post was deleted.
  - Read-only GETs against `npm run dev:server` (real database):
    - `/api/health` gave `{"status":"ok"} [200]`.
    - `/api/me`, `/api/tags` (`"total":20`) and `/api/posts?limit=1` gave 200.
    - The per-author post counts across 20 posts match the profile stats (for example `sara_codes {"postsCount":0,"likesReceived":0}`).
  - **Bug found:** `GET /api/posts/%E0%A4%A`, `GET /api/users/%E0%A4%A` and `GET /api/posts/%ZZ` each gave `{"error":{"code":"INTERNAL_ERROR",...}} [500]`. The server log shows `[api] GET /api/posts/%ZZ -> 500 URIError`. On the fake-database server, `DELETE /api/posts/%ZZ`, `PATCH /api/posts/%ZZ` and `GET /api/users/%ZZ/posts` also gave `[500]`.
- **503 path:** I started a server with `DATABASE_URL=postgresql://u:p@127.0.0.1:1/db PORT=3012`.
  - All seven GET endpoints and `POST /api/posts` gave `{"error":{"code":"SERVICE_UNAVAILABLE","message":"The server cannot reach the database. Please try again."}} [503]`.
  - Bad JSON gave `400 INVALID_JSON`, and `text/plain` on PATCH gave `415`, without any database access.
  - Every log line has the form `[api] GET /api/health -> 503 PrismaClientKnownRequestError P1001`. A grep for `postgresql`, `127.0.0.1:1` or `neon` in both logs gave 0 matches.
  - Headers: `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, no `X-Powered-By`.
- **Author check:**
  - The current user comes from `server/currentUser.ts` (fixed `alex_ai`), never from the request.
  - PATCH and DELETE compare `authorId !== me.id`, then also filter `where: { id, authorId: me.id }` (`posts.ts:68,75,90,93`).
  - An `authorId` field in the body is refused as `Unknown field: authorId.` (test at `posts.test.ts:199`).
- **SQL:** a grep of `server`, `prisma` and `tests` for `$queryRawUnsafe|$executeRawUnsafe|$queryRaw(|$executeRaw(` gave no matches (exit 1).
- **Error bodies:** `errors.ts:99-120` sends only `{ error: { code, message } }` with fixed texts. `assertNoInternals` (`helpers.ts:132-135`) runs on every `assertError`.
- **Listen:** `server/index.ts:26` `app.listen(port, HOST, ...)` with `HOST = '127.0.0.1'`, and `helpers.ts:62` listens on `'127.0.0.1'`. `lsof -nP -iTCP:3001 -sTCP:LISTEN` gave `TCP 127.0.0.1:3001 (LISTEN)`, and port 3012 gave `TCP 127.0.0.1:3012 (LISTEN)`. Express 5.3.0's `app.listen` passes listen errors to the callback (`server.once('error', done)`).
- **Migrations:** `git diff --name-status main...HEAD -- prisma/migrations` prints nothing (no migration changed or added).
- **Secrets scan:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` prints nothing.
  - `git grep -n "postgresql://"` matches only rule and command text in `.claude/agents/code-reviewer.md:41,74`, `CLAUDE.md:58`, `reviews/*` and `specs/stage-2.md:309`.
  - In `git log -p --all`, the pattern `postgres(ql)?://user:pass@` matches 0 lines, and `git grep` for the same pattern and for `npg_` matches nothing.
  - `.env.example` has `DATABASE_URL=`, `DATABASE_URL_UNPOOLED=` and `PORT=`, all empty. `test -f .env` passes, and `git check-ignore .env` prints `.env`.
- **Deferred items from the db-schema review:**
  - Finding 1 is done. `specs/stage-2.md` documents the nullable `tags`, and the migration confirms it: `"tags" TEXT[] DEFAULT ARRAY[]::TEXT[]` has no `NOT NULL`.
  - Finding 3 is done. `prisma/seed.ts:94-101` prints a fixed message, or the class name plus the Prisma code, never the error text.
- **Responsive layout:** I ran the three-part sideways check on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes` at 1280x800, 768x1024 and 375x667. All 21 runs printed `"none"`.
- **Touch targets at 375px:** I measured every visible button, link and input on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai` and `/profile/sara_codes`; none is below 44x44.
  - Post page: `Like post by Alex Rivera 242x44`, `Submit comment 44x44`, `Back to Feed 141x44`.
  - Feed: like buttons `149x44`.
- **Router:**
  - Click path: feed `/`, then the profile link to `/profile/elena_dev`, then `View discussion` to `/posts/p2`.
  - `back` went to `/profile/elena_dev` and then `/`. `forward` went to `/profile/elena_dev` and then `/posts/p2`. The headings matched each time.
  - Deep link plus `reload` rendered the same screen for `/posts/p3`, `/profile/b_montgomery_wellington`, `/posts/nope` (`Post Not Found`) and `/profile/nobody` (`User Not Found`).
- **Edge cases:**
  - Missing avatar: `DIV role=img label=Elena Rostova avatar text=ER`.
  - Long name at 375px: h1 is `309x46`, with scrollWidth equal to clientWidth (309) and right edge at 342 (viewport 375).
  - Long post `/posts/p3`: the furthest right edge inside the article is 346 (viewport 375).
  - 0 posts: `/profile/sara_codes` shows `No posts yet`. 0 comments: `/posts/p3` shows `No comments yet on this exploratory pulse...`.
  - The empty feed and empty filter texts exist in `src/pages/FeedPage.tsx:57-61`. They cannot be reached with mock data because the filter bar only offers tags that have posts. The frontend is unchanged on this branch.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` against the parent's dev server on port 3000: exit 0, `RESULT: 145 passed, 0 failed`, no `FAIL` lines.
- **Console:** `console` shows only `[debug] [vite] connecting...`/`connected.` and the `[info] Download the React DevTools...` banner, both ignored as allowed. `errors` printed nothing: 0 errors, 0 warnings.
- **Cleanup:**
  - `agent-browser --session code-review close` printed `Browser closed`, and `session list` printed `No active sessions`.
  - I stopped exactly the processes I started (npm `dev:server`, its `--watch` parent and child, and the fake-database server). `lsof` then shows nothing on 3001 or 3012.
  - The parent's Vite server on `[::1]:3000` was left running.
  - Process note: I briefly created an empty temporary file at the repository root and deleted it at once. `git status --short` was clean afterwards. The count script lives only in the scratchpad.
  - Environment note: `agent-browser` warned that its Chrome for Testing (159.0.8154.107) is behind the stable release. This is not part of the branch.

### Findings & Feedback

1. **Blocking. A malformed `:id` or `:username` answers `500 INTERNAL_ERROR` instead of `404 NOT_FOUND`.** See `server/errors.ts:99-120`, spec 4.4 row "`:id`, `:username` ... Anything else is treated as not found".
   - Express 5's router fails to decode a bad percent-escape and raises a `URIError`. The error handler does not recognize it, so it answers 500 and logs it as an unexpected error.
   - Reproduced with `GET /api/posts/%ZZ`, `GET /api/posts/%E0%A4%A`, `GET /api/users/%E0%A4%A`, `GET /api/users/%ZZ/posts`, `PATCH /api/posts/%ZZ` and `DELETE /api/posts/%ZZ`. All return `[500]`, and the log shows `-> 500 URIError`.
   - No internal detail leaks, but the contract (AC2-3) is not met.
   - Fix: in `errorHandler`, map a `URIError` (Express gives it `status` 400) to `404 NOT_FOUND`, without logging it. Use "Post not found." for `/api/posts/...`, "User not found." for `/api/users/...`, and "Unknown API address." otherwise. Add these addresses to the 404 tests in `tests/api/posts.test.ts:244-248` and `tests/api/users.test.ts:42-47`.
2. **Blocking. The `503 SERVICE_UNAVAILABLE` contract row has no test.** This is the error column of `GET /api/health` in spec 4.3 and the "applies to every endpoint" rule. Spec 4.10 says the tests "cover every row of the contract", and checklist item 7 requires tests for every error case.
   - I checked the behavior by hand, and it is correct today (see Evidence).
   - It depends on `isDatabaseUnavailable` (`server/errors.ts:52-58`), which matches Prisma codes and pg error text. A Prisma or pg upgrade could change those without any test noticing.
   - Fix: add a test file that builds `createApp(createDb('postgresql://u:p@127.0.0.1:1/db'))` on a free `127.0.0.1` port. It needs no real database and creates no rows. Assert `503 SERVICE_UNAVAILABLE` with the spec message and `assertNoInternals` on `/health` and at least one data endpoint (for example `GET /posts` and `POST /posts`).
3. **Minor. A few ordering and catch-all rules have no test.** The "body checks before 404" order (spec 4.4) is not tested: for example, `PATCH /api/posts/p999999` with invalid JSON should give `400 INVALID_JSON`, and with `text/plain` it should give `415`. The middleware order in `server/app.ts:47-53` guarantees this today. The `500 INTERNAL_ERROR` body is also untested. Consider adding small tests for these.
4. **Minor. The 10-second limit only covers opening a connection.** `server/db.ts:14` sets `connectionTimeoutMillis`, so a database that accepts the connection but never answers a query is not bounded. Spec 4.3 says 503 when "the database does not answer within 10 seconds". Consider a query timeout in the pool options (for example pg's `query_timeout`), or narrow the spec wording to "cannot be reached within 10 seconds".
5. **Minor. Text length is counted in UTF-16 code units, not characters.** `server/validate.ts:49` uses `trimmed.length`, so an emoji counts as 2 toward the 2000 limit. This matches how the browser's `maxlength` counts. One sentence in spec 4.4 saying so would make the rule exact.

**Rule changes** (`CLAUDE.md`, compared with main; no other instruction file changed: `git diff --name-only main...HEAD -- .claude .agents` is empty)
- **Checks removed, narrowed, made optional or moved to the text-only review:** none. The reviewer file is unchanged from main's.
- **Frontmatter changes (`name`, `description`, `tools`):** none. `.claude/agents/code-reviewer.md` is the only tracked agent file, and no other file declares `name: code-reviewer`.
- **Workflow step changes:** step 6 changes from "`npm run test:api` once it exists" to "`npm run typecheck`, `npm run build` and `npm run test:api` must pass". This tightens the step, and the commit message states it openly ("workflow step 6 now always requires `npm run test:api`... No check is removed or narrowed").
- **Other changes, none of them a weakening:**
  - Adds the `dev:server` and `test:api` lines to the command list. Both match `package.json`.
  - Replaces "The server and API test commands ... are planned ... Each Stage 2 branch adds its commands to this list when it builds them." with a pointer to `specs/stage-2.md` 4.8 and a note that the screens still use mock data. The rule that each branch documents its commands still stands in spec 4.8. The mock data note is accurate: `src/` has no `fetch(` or `/api`.
  - Updates the `tsconfig.node.json`, `server/` and `tests/api/` entries in the file map.
- No Blocking rule change.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/api-posts

- **Reviewed commit:** 6fc5c3d
- **Date:** 2026-12-21
- **Review type:** Full. The rule change check is included because `CLAUDE.md` changed. The procedure comes from `git show main:.claude/agents/code-reviewer.md`, which is identical to the working copy.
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

- **Context**
  - `git log --oneline main..HEAD` lists three commits: `6fc5c3d` (fix), `b413fd1` (review 1 report) and `ca9c4dd` (feature).
  - `git diff --stat main...HEAD`: 23 files changed, 2567 insertions, 22 deletions.
  - `--name-only --no-renames` lists `CLAUDE.md`, `package.json`, `package-lock.json`, `prisma/seed.ts`, `server/*`, `tests/api/*`, `specs/stage-2.md`, `tsconfig.node.json` and `reviews/api-posts-review.md`. So this is a full review plus the rule change check.
  - `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` printed nothing.
  - The fix commit `6fc5c3d` changes `server/errors.ts`, `specs/stage-2.md`, `tests/api/failures.test.ts` (new), `tests/api/helpers.ts`, `tests/api/posts.test.ts` and `tests/api/users.test.ts`.
  - No frontend file changed: `git diff main...HEAD --stat -- src index.html vite.config.ts` is empty.
- **TypeScript:** `npx tsc --noEmit` exit 0. `npx tsc --noEmit -p tsconfig.node.json` (covers `server` and `tests/api`) exit 0.
- **Build:** `npm run build` exit 0 (`37 modules transformed`, `built in 87ms`).
- **Dependencies**
  - Runtime: `@prisma/adapter-pg`, `@prisma/client`, `express`, `react`, `react-dom`.
  - Dev: `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript`, `vite`.
  - All of them are on main's allowlist, and all versions are exact. Spec 4.1 adds only `express` and `@types/express`.
  - The lockfile adds 72 `node_modules/` entries. Licenses: MIT 67, ISC 4, BSD-3-Clause 1.
  - The only added `hasInstallScript` is on the root project entry, which comes from main's `postinstall`.
  - Non-relative imports in `src/`: `react` (17) and `react-dom/client` (1).
  - `npm audit`: `found 0 vulnerabilities`, exit 0.
- **API tests**
  - Read-only count script (Prisma `count()` only, kept outside the repository, deleted afterwards). Before the run: `users=9 posts=20 comments=43 likes=66`.
  - `npm run test:api`: exit 0, `tests 39`, `suites 7`, `pass 39`, `fail 0`, `cancelled 0`, `skipped 0`.
  - After the run: `users=9 posts=20 comments=43 likes=66`, the same as before.
  - The test log has 0 matches for `postgres|neon|pooler|password`.
  - This confirms the parent's reported 39 passed and 9/20/43/66.
- **Mutation checks**
  - I ran these on a `git archive` copy outside the repository, using `node --test tests/api/failures.test.ts` with no database. Unchanged, the file gives 5/5 pass.
  - With the `URIError` branch disabled: 1 fail, `a malformed id or username is 404 without a database lookup`, `expected 404, got 500 ... INTERNAL_ERROR`.
  - With `isDatabaseUnavailable` forced to false: 2 fail (the 503 test and the log line test).
  - The copy was deleted afterwards.
- **Contract, live checks**
  - Read-only GETs against `npm run dev:server` (real database):
    - `GET /api/health` gave 200.
    - `/posts/%ZZ` and `/posts/%E0%A4%A` gave `404 "Post not found."`.
    - `/users/%ZZ` and `/users/%E0%A4%A/posts` gave `404 "User not found."`.
    - `/posts?tag=%ZZ` gave `400 "tag is not valid."`, and `/posts?cursor=%ZZ` gave `400 "cursor is not valid."`.
    - `/posts/%ZZ/like` and `/posts/p1/comments` gave `404 "Unknown API address."`. Those endpoints belong to `feature/api-comments-likes` (spec section 8).
    - `/users/ALEX_AI` gave 200, and `/tags` gave `"total":20`.
  - On a second server started with an unreachable database URL (no credentials, port 1):
    - `PATCH /posts/%ZZ` and `DELETE /posts/%ZZ` gave `404 "Post not found."`.
    - `/health` gave `503 SERVICE_UNAVAILABLE` with the spec message.
    - Its log has one line, `[api] GET /api/health -> 503 PrismaClientKnownRequestError P1001`. The 404 answers for undecodable addresses are not logged.
  - Headers: `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`; there is no `X-Powered-By`.
- **Review 1 findings against the fix**
  1. **Blocking, fixed.** `server/errors.ts:120-125` maps `URIError` to 404 with `notFoundMessage(req.originalUrl)` (`errors.ts:77-81`). Tests: `posts.test.ts:245-250` (GET with `%ZZ` and `%E0%A4%A`, PATCH and DELETE with `%ZZ`), `users.test.ts:43-46` (both user endpoints) and `failures.test.ts:80-84`. Verified by mutation and live.
  2. **Blocking, fixed.** `failures.test.ts:29-63` asserts `503 SERVICE_UNAVAILABLE` with the spec message on all 10 endpoints of this branch. It checks each log line against `^\[api\] ... -> 503 PrismaClientKnownRequestError P1001$` and checks that the query is dropped from the log (lines 65-70). The URL has no credentials. Verified by mutation.
  3. **Minor, fixed.** `failures.test.ts:72-78` tests `INVALID_JSON`, 415 and 413 on `PATCH /posts/p999999` (before not found) and a form post on `POST /posts`. Lines 87-113 test the `500 INTERNAL_ERROR` body and log line `[api] GET /api/posts -> 500 Error`, with a stand-in database whose error text holds a host, SQL and a path, none of which appears in the reply.
  4. **Minor, answered by narrowing the spec.** This is acceptable:
     - Spec 4.1 now says the 10 second limit covers reaching the database, not a query that hangs on an open connection.
     - Spec 4.7 already defines the screens' own 10 second limit, so the user still sees `Could not reach the server.`
     - Spec 4.3 says "cannot be reached within 10 seconds, or refuses the connection", which matches `server/db.ts:14` (`connectionTimeoutMillis`).
     - The fix commit message states this openly.
     - Residual risk: a hung query holds a pool connection with no limit. That is acceptable for a localhost-only Stage 2 server. The screen-side limit should be verified in `feature/frontend-api`.
  5. **Minor, fixed.** Spec 4.4 says lengths count UTF-16 code units, which matches `validate.ts:49`.
- **Author check:** the current user is fixed in `server/currentUser.ts:7`. PATCH and DELETE check 404, then 403 (`posts.ts:66-68,88-90`), and the write is also filtered by `authorId: me.id` (`posts.ts:75,93`). The body cannot carry `authorId`, because `readBody` refuses unknown fields.
- **SQL:** a grep of `server`, `prisma/*.ts`, `prisma/migrations` and `tests` for `$queryRawUnsafe|$executeRawUnsafe|$queryRaw(|$executeRaw(` found nothing (exit 1).
- **Error bodies:** `errors.ts:83-85` sends only `{ error: { code, message } }` with fixed texts. `assertError` runs `assertNoInternals` on every error (`helpers.ts:141-154`).
- **Listen:** `server/index.ts:7,26` uses `app.listen(port, '127.0.0.1', ...)`, and the tests use `helpers.ts` `listen(0, '127.0.0.1')`. `lsof` showed `TCP 127.0.0.1:3001 (LISTEN)` and `TCP 127.0.0.1:3013 (LISTEN)`.
- **Migrations:** `git diff --name-status main...HEAD -- prisma/migrations` prints nothing.
- **Secrets scan**
  - `git ls-files | grep -iE '(^|/)\.env'` prints `.env.example` only.
  - `git log --all --oneline -- .env` prints nothing.
  - `test -f .env` passes, and `git check-ignore .env` prints `.env`.
  - `.env.example` has `DATABASE_URL=`, `DATABASE_URL_UNPOOLED=` and `PORT=`, all empty.
  - `git grep -n "postgresql://"` matches rule text (`.claude/agents/code-reviewer.md:41,74`, `CLAUDE.md:58`, `specs/stage-2.md:312`), earlier reviews, `tests/api/failures.test.ts:11` (no credentials, port 1) and `reviews/api-posts-review.md:53,108`.
  - `git log --all --oneline -S "postgresql://"` lists `6fc5c3d`, `b413fd1`, `e6d2409`, `35947ef`, `4d23c60` and `0bfd271`.
  - Every connection string with a user part in `git log -p --all` is one of two kinds: the literal placeholder `postgresql://...@` (3 lines) or a one-letter placeholder user and password at `127.0.0.1:1` (2 lines, both from review 1's text).
  - `npg_` tokens: 0. `neon.tech` with a user part: 0.
  - Judgment: the placeholder is not a secret. It is not a Neon address, nothing listens on port 1, and its values are single letters. See Minor finding 2.
- **Responsive layout:** the three-part sideways check printed `"none"` on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes` at 1280x800, 768x1024 and 375x667 (21 of 21). The viewport was confirmed by `innerWidth`x`innerHeight` each time.
- **Touch targets at 375px:** I checked every visible button, link and input on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai` and `/profile/sara_codes`; all are at least 44x44. Examples: `Like post by Alex Rivera` 242x44, `Submit comment` 44x44, `Back to Feed` link 141x44.
- **Router**
  - Click path: `/`, then the Elena Rostova link (`/profile/elena_dev`, h1 "Elena Rostova"), then `View discussion` (`/posts/p2`, h1 "Post by Elena Rostova").
  - `back` went to `/profile/elena_dev` and then `/`. `forward` went to `/profile/elena_dev` and then `/posts/p2`.
  - Deep link plus `reload` worked for `/posts/p3`, `/profile/b_montgomery_wellington`, `/posts/nope` ("Post Not Found") and `/profile/nobody` ("User Not Found").
- **Edge cases**
  - Long name at 375px: h1 is 309x46, scrollWidth 309 equals clientWidth 309, and its right edge is at 342.
  - Avatar fallback: `DIV label=Elena Rostova avatar text=ER`, with `role=img`.
  - Long post `/posts/p3`: the furthest right edge is 346 of 375.
  - 0 comments: "No comments yet on this exploratory pulse - ...". 0 posts: `/profile/sara_codes` shows "No posts yet".
  - The empty feed and filter states are in `src/pages/FeedPage.tsx:55-60`. The frontend is unchanged on this branch.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` against the parent's dev server on port 3000 gave exit 0 and `RESULT: 145 passed, 0 failed`, with no `FAIL` lines.
- **Console:** the only entries are `[debug] [vite] connecting...`, `[debug] [vite] connected.` and `[info] Download the React DevTools ...`, all ignored as allowed. `errors` printed nothing: 0 errors and 0 warnings.
- **Cleanup**
  - `agent-browser --session code-review close` printed "Browser closed", and `session list` printed "No active sessions".
  - I stopped exactly the processes I started: npm `dev:server`, its `--watch` parent and child, and the unreachable-database server. `lsof` shows nothing on ports 3001 and 3013.
  - The parent's Vite server on `[::1]:3000` was left running.
  - `git status --short` is clean, and no file was created in the repository.
  - Environment note: agent-browser warned that its Chrome for Testing is behind the stable release. This is not part of the branch.

### Findings & Feedback

1. **Minor:** `server/errors.ts:122`. Every `URIError` becomes an unlogged 404, not only Express's route parameter decode failure. If later handler code calls `decodeURIComponent` on bad input, the client would get a silent 404 instead of a logged 500. Fix: also check the status Express sets (`(error as { status?: number }).status === 400`), or add a comment that only the router can raise it.
2. **Minor:** `reviews/api-posts-review.md:53,108`. Review 1's text holds a placeholder connection string with a one-letter user and password at `127.0.0.1` port 1. It is not a credential and must stay as written (the reports are saved word for word). But it fits the literal user:password pattern that AC2-16 and `CLAUDE.md` ("`git grep "postgresql://"` must show no password") screen for. Fix: in `specs/stage-2-checks.md`, record it as a known placeholder when AC2-16 is run. Future reviews should write such examples without a user part, as `failures.test.ts:11` already does.
3. **Minor:** `server/errors.ts:83`. The fix commit introduced a formatting slip, `function send(res:Parameters<...>` (no space after the colon). Fix: `res: Parameters<...>`.

**Rule changes** (procedure from main's reviewer file)
- `git diff --name-only main...HEAD` lists one instruction file, `CLAUDE.md`. `git diff ca9c4dd HEAD -- CLAUDE.md .claude .agents` is empty, so nothing changed since review 1.
- **Checks removed, narrowed, made optional, or moved to the text-only review:** none. The reviewer file is unchanged from main's.
- **Frontmatter changes:** none. The only tracked agent file with `name:` is `.claude/agents/code-reviewer.md` (`tools: Read, Grep, Glob, Bash`, no edit or write tool). No other file declares `name: code-reviewer`.
- **Workflow step changes:** step 6 changes from "`npm run test:api` once it exists" to "`npm run typecheck`, `npm run build` and `npm run test:api` must pass". This tightens the step, and the `ca9c4dd` commit message states it.
- **Other changes:**
  - The `dev:server` and `test:api` command lines match `package.json`.
  - The "screens still use the mock data" note is accurate: `src/` has no `fetch(` or `/api`.
  - The file map entries for `tsconfig.node.json`, `server/` and `tests/api/` match the tree.
- No Blocking rule change.

### Verdict

APPROVED
