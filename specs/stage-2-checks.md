# Stage 2 Checks - DevPulse

Results of every acceptance criterion in [`stage-2.md`](stage-2.md) section 6, run as section 7 describes.

- **Date:** 2026-12-21 and 2026-12-22 (one run, across midnight).
- **Code checked:** branch `chore/stage-2-checks`: `main` at `2b49768`, plus this branch's changes:
  - the same-path router fix in `src/router/useRouter.ts`;
  - the comment fixes in `src/api/client.ts` and `src/context/AppContext.tsx`;
  - the `mysql2` override (see [Dependency audit](#dependency-audit)).

  The checks ran on the working tree before the first commit of this branch.
- **Tools:**
  - Node 24.15.0 and npm 11.14.1.
  - `agent-browser` 0.45.1 with Chrome for Testing 159.0.8154.107, headless.
  - The API server (`npm run dev:server`, 127.0.0.1:3001) and the dev server (`npm run dev`, localhost:3000).
- **Data:** the Neon database, reset and seeded at the start (AC2-4). The posts, like and comment created during the checks were removed through the app at the end. After that, the counts were 9 users, 20 posts, 43 comments and 66 likes, the seeded numbers.
- **How the counts were read:** a small Prisma script outside the repository counted the rows of the four tables. It read the database address from `.env` through `node --env-file=.env` and never printed it.

## Acceptance criteria

| AC | Result | Evidence |
| :--- | :--- | :--- |
| AC2-1 | PASS | Created the post `Stage 2 check AC2-1: this post must survive a server restart.` in the app. Stopped the API server: nothing listened on port 3001, and `/api/health` through the dev server answered `502`. Started it again (`/api/health` `200`) and refreshed. The post was still first in the feed. |
| AC2-2 | PASS | Counts before `npm run test:api`: 9, 20, 43, 66. Result: `tests 61`, `pass 61`, `fail 0`, exit code 0. Counts after: 9, 20, 43, 66. The run was repeated after the `mysql2` override, with the same result. The test helper in `tests/api/helpers.ts` also checks, at the end of each test file that uses the database, that the counts are back to their start values. |
| AC2-3 | PASS | The 61 tests in `tests/api/` cover the endpoints of section 4.3 and the rules of section 4.4. They are in `comments.test.ts`, `failures.test.ts`, `likes.test.ts`, `meta.test.ts`, `posts.test.ts` and `users.test.ts`. Every error answer is checked by `assertError` for its status, its `{ error: { code, message } }` shape, its code and, where given, its exact message. |
| AC2-4 | PASS | With the user's consent given at that moment, the database was reset. Prisma refuses `npm run db:reset` in a shell that cannot answer its question ("the environment is non-interactive... Use --force"). The same two steps the script runs were therefore run as `npx prisma migrate reset --force` (with Prisma's consent variable holding the user's answer), then `npm run db:seed`. `Database reset successful`, the migration `20261221095354_init` applied, then `Seed done. Rows now: 9 users, 20 posts, 43 comments, 66 likes.` The separate count script read 9, 20, 43, 66. |
| AC2-5 | PASS | Created the post `Stage 2 check AC2-5: this post must survive two seed runs.` in the app: counts 9, 21, 43, 66. Ran `npm run db:seed` twice. Each run printed `Rows now: 9 users, 21 posts, 43 comments, 66 likes.`, and the counts after were 9, 21, 43, 66. After a refresh the new post was still first, and the filter bar showed `All Pulses (21)`. |
| AC2-6 | PASS | API tests `deleting a post deletes its comments and likes (cascade, AC2-6)` (`posts.test.ts`) and `its comments and likes made through the API are deleted with it` (suite `deleting a post through the API (AC2-6)`, `comments.test.ts`): passed in the 61. |
| AC2-7 | PASS | API tests `like twice adds one like; unlike twice removes it; the post agrees each time (AC2-7)` and `the database refuses a second like row by the same user (unique key, AC2-7)` (`likes.test.ts`): passed in the 61. |
| AC2-8 | PASS | `/`: 10 cards and a `Load more` button. After `Load more`: 20 cards and no button. The 20 cards' dates (`time[datetime]`) were in order, newest first. The filter bar's `#Architecture` showed 4 cards, all with `#Architecture`; `GET /api/posts?tag=Architecture` also returned 4 posts, all with that tag. |
| AC2-9 | PASS | **API tests:** another user's comment is 403 (`comments.test.ts`), and `PATCH` and `DELETE` on another user's post are 403 (`posts.test.ts`); all passed. **In the app:** `/posts/p2` (by `elena_dev`) showed no `Edit`. Its one `Delete` belongs to its only comment, which is by `alex_ai`, the current user. `/posts/p1` (by `alex_ai`) showed `Edit` and `Delete` for the post, and no `Delete` on its two comments (by `elena_dev` and `b_montgomery_wellington`). |
| AC2-10 | PASS | `grep -rn` in `src/` found 0 matches each for `INITIAL_`, `localStorage`, `Reset`, `mockData`, and three seeded texts (`AWQ quantization`, `zero-dependency client router`, `Montgomery-Wellington`). `src/data/` no longer exists. |
| AC2-11 | PASS | **Like and refresh:** on `/posts/p2` the like was on (count 7). One click turned it off (6), and after a refresh it was still off at 6. A second click restored it (7, still 7 after a refresh). **Second browser:** a second `agent-browser` session (`--session`), opened after the changes, showed `/posts/p2` liked with 7. On `/` it listed the same 10 posts in the same order as the first session, including the two posts created in the first. |
| AC2-12 | PASS | **Server stopped:** opening `/` showed `Could not reach the server.` with one `Try again` and the navigation bar. **Empty list:** a stand-in on 127.0.0.1:3001 (Node's `http` module) answered the current user, `{"posts":[],"nextCursor":null}` and `{"total":0,"tags":[]}`. `Try again` then showed the feed with `All Pulses (0)` and the empty state `No pulses found`. **No answer:** a stand-in that never answers. At 2 s and 8 s the page showed 14 grey placeholders and the hidden status text `Loading...`. By 12 s it showed `Could not reach the server.`; the 2 placeholders left were the navigation bar's profile placeholder, because `/api/me` had not answered. **Empty states with the real server:** `/profile/sara_codes` showed `0 posts` and `No posts yet`. `/posts/p3` showed `Discussion (0)` and `No comments yet. Start the conversation!`. |
| AC2-13 | PASS | In a fresh browser session:<br>- **Feed:** `Load more`, a tag filter, and `Feed`.<br>- **`/posts/p1`:** like and unlike; add a comment, then delete it; `Edit`, then `Cancel`.<br>- **Profiles:** a comment author's profile, then the profile badge.<br>- **Direct opens:** `/profile/b_montgomery_wellington`, `/profile/sara_codes` and `/posts/p3`, then Back, Back and Forward.<br><br>**Network log:** 403 requests: 360 `200`, 41 `304`, one `201` (the comment) and one `204` (the comment delete), none failed. **Console:** 14 `[debug]` Vite connect lines and 7 `[info]` React DevTools banners, 0 warnings, 0 errors. `agent-browser errors` was empty. |
| AC2-14 | PASS | Every `assertError` in the API tests also runs `assertNoInternals`, which fails on Prisma or Postgres text, the Neon host, SQL, file paths, stack lines, `.ts` names and Prisma error codes. Live check with `curl` against 127.0.0.1:3001:<br>- **Bad JSON:** `400 INVALID_JSON`.<br>- **20 KB body:** `413 PAYLOAD_TOO_LARGE`.<br>- **`{"content":5}`:** `400 VALIDATION_ERROR`.<br>- **`/api/nope`:** `404 NOT_FOUND` (`Unknown API address.`).<br>- **`/api/posts/p999`:** `404` (`Post not found.`).<br>- **`/api/users/%E0%A4%A`:** `404` (`User not found.`).<br><br>Each body was only `{ error: { code, message } }`. |
| AC2-15 | PASS | **Setup:** cloned `https://github.com/LaviLandman/10x-final-project-cc.git` (`main` at `2b49768`) into a new folder outside the repository and ran `npm ci` (exit 0). Copied `.env` into it with `cp`, unread (`git check-ignore` confirmed it is ignored there).<br>**Steps:** stopped the project's own servers, then ran the CLAUDE.md steps in the clone. `npm run db:migrate`: `No pending migrations to apply.` `npm run db:seed`: 9, 20, 43, 66. Then `npm run dev:server` and `npm run dev`. Both listening processes ran from the clone's folder.<br>**Result:** the feed showed `Community feed`, 10 cards, `All Pulses (20)` and the `@alex_ai` profile badge, with no page errors.<br>**After:** the clone was deleted after the [engine check](#nodejs-version-check). `npm ci` in the clone also reported the 2 high findings described under [Dependency audit](#dependency-audit). |
| AC2-16 | PASS | `git log --all --oneline -- .env`: empty. The 14 commits listed by `git log --all --oneline -S "postgresql://"` up to `main` at `2b49768` were each checked (this branch's own commits also match; none adds a user and password): none adds or removes a line with a user and password before `@`, apart from the known placeholder (see [Known non-secret matches](#known-non-secret-matches)). `git grep -n "postgresql://"` shows no password. |
| AC2-17 | PASS | `HEADED=0 tests/navigation-headed.sh` (1280x800, 768x1024, 375x667): `RESULT: 145 passed, 0 failed`, before and again after the `mysql2` override. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: `RESULT: 49 passed, 0 failed`. After review 1, step 15 was added (a `Feed` link clicked on `/`, which must not add a history entry; the Back and Forward walk checks it). The runs then gave `RESULT: 148 passed, 0 failed` and, at 320x700, `RESULT: 50 passed, 0 failed`. With the same-path fix in `src/router/useRouter.ts` undone, the walk fails from `Back 2` on. The script checks for sideways scrolling at every step. |
| AC2-18 | PASS | `lsof -nP -iTCP -sTCP:LISTEN`: the API server on `127.0.0.1:3001` only, and the dev server on `[::1]:3000` (localhost) only. |
| AC2-19 | PASS (up to `main` at `2b49768`) | **Merges:** the 6 Stage 2 branches merged so far (`chore/stage-2-setup`, `feature/db-schema`, `feature/api-posts`, `feature/api-comments-likes`, `feature/frontend-api`, `fix/frontend-review-2`) are `--no-ff` merges on `main`, and the last report in each one's file in `reviews/` ends in `APPROVED`. The same holds for all 27 merges on `main` since the start of the project. **No direct commits:** `git log main --first-parent --no-merges` lists only the 3 setup commits of 2026-12-16, made before the workflow started. **GitHub:** `git ls-remote origin refs/heads/main` returned `2b49768f434044a5ded5ea9e90689cf729c17c1c`, equal to the local `main`. This branch itself gets its review in [`reviews/stage-2-checks-review.md`](../reviews/stage-2-checks-review.md) and is merged only after an `APPROVED` report. |
| AC2-20 | PASS (2026-12-30, branch `feature/comment-pages`) | **API tests:** the 7 tests in `GET /api/posts/:id/comments in pages (section 4.6)` (`comments.test.ts`) passed in the 156 of `npm run test:api`; the table counts were the same before and after each test file.<br>**In the app** (Chrome for Testing 159, a temporary `review_` user, a post with 25 comments): 10, 20, then 25 comments in order and no button, with `(25)` throughout. A comment sent after the first page showed at once as the 11th, with `(26)`; the next pages went above it, and it showed once. Deleting a comment between two pages gave `(25)`.<br>**Failure:** with the request blocked, `Could not reach the server.` and `Try again`, and the 10 comments stayed; `Try again` then loaded the next 10.<br>**Edge cases:** a post with 12 comments, the 10 shown ones deleted: `Load more` stayed, no empty state, and it loaded the last 2. A post deleted in the meantime: `Load more` led to "Post Not Found". A visitor can load more too.<br>**Late answers** (after review 1, with the answers held back): going to another post while `Load more` waits left that post unchanged, and the first post then had a working button and no comment twice. The same for the feed with a tag and `All Pulses`.<br>**Late answers, continued** (branch `fix/late-answers`, 2026-12-30): in the feed, an old request that failed after a newer one had succeeded showed no error, and an old answer left the button on `Loading...` while the newer request waited; a failure of the newest request still showed `Try again`. A post's delete that finished after a jump to another post left that post on the screen; a normal delete still opened the feed.<br>**Widths:** no sideways scrolling at 320, 375, 768 and 1280px; the button is at least 44px high at 320 and 375px. No console errors or warnings. `tests/navigation-headed.sh`: 54 passed, 0 failed at each of its three sizes. |

## Node.js version check

`.npmrc` has `engine-strict=true`, and `package.json` has `"engines": { "node": ">=24" }`.

To prove that `npm ci` stops on a Node version that does not match, the fresh clone's `package.json` was changed to `"node": ">=99"` (only in the clone, never in the repository). `npm ci` then stopped with exit code 1:

```text
npm error code EBADENGINE
npm error engine Unsupported engine
npm error notsup Required: {"node":">=99"}
npm error notsup Actual:   {"node":"v24.15.0","npm":"11.14.1"}
```

## Dependency audit

`npm ci` in the fresh clone reported 2 high-severity vulnerabilities. `npm audit` showed one advisory, [GHSA-f763-mv98-7rv9](https://github.com/advisories/GHSA-f763-mv98-7rv9): an SQL injection in `mysql2` up to 3.24.6 under MySQL's `NO_BACKSLASH_ESCAPES` mode. It is reached through `prisma` 7.10.1, the newest Prisma 7 release, which pins `mysql2` 3.24.4. The project never connects to MySQL, but the audit has to be clean.

**Fix (user decision 2026-12-22):** a `package.json` `overrides` entry sets `mysql2` to 3.27.0. The reason is in [`stage-2.md`](stage-2.md) section 4.1.
- **Vetting:** MIT, no install script, and no known vulnerabilities in 3.27.0 on security.snyk.io. A web search found no malware reports for it.
- **Lockfile:** `mysql2` 3.24.4 became 3.27.0, and `named-placeholders` was removed, because 3.27.0 no longer needs it.
- **After the fix:**
  - `npm audit`: `found 0 vulnerabilities`.
  - `npm ls mysql2`: `mysql2@3.27.0 overridden`.
  - `npx prisma validate`: the schema is valid.
  - `npm run db:generate`: `Generated Prisma Client (7.10.1)`.
  - `npx prisma migrate status`: `Database schema is up to date!`.
  - `npm run build`: passed.
  - `npm run test:api`: 61 of 61 passed, with the same counts before and after.
  - The navigation test: 145 passed, 0 failed.

## Known non-secret matches

The secrets scans (`git grep "postgresql://"` and `git log -p --all -S "postgresql://"`) match two placeholder forms with a user and password, both described below and both only in review reports. The first is a placeholder with a one-letter user and a one-letter password at `127.0.0.1:1`, quoted in three places:
- `reviews/api-posts-review.md` lines 53 and 108;
- `reviews/api-comments-likes-review.md` line 99.

It is not a secret. Each of these places was checked with every letter and digit masked, and each has that one-letter form.

After Stage 2, review reports also quote a second placeholder. When a reviewer describes its own scan, it may quote the search pattern: the scheme, then the literal word "user" as the user and the literal word "password" as the password, with no host (for example `reviews/spec-index-wording-review.md` line 66 and `reviews/reviewer-ui-polish-scope-review.md` line 61). Such a match is not a secret either, wherever it appears in `reviews/`, as long as the user and the password are exactly those two words and no host follows.

Any match not covered in this section would be a finding.
