# Stage 2 Specification - DevPulse

This document specifies the server, the database, the REST API, and the changes to the Stage 1 screens for Stage 2 of DevPulse. It answers the questions in the course's Stage 2 spec guidelines. Each later Stage 2 branch updates this file first, before its code, when it makes a decision this file leaves to it.

---

## 1. Goal

A community member reads, writes, edits and deletes posts, comments and likes that are saved in a PostgreSQL database through a Node.js server, so the data stays after the server restarts and is the same in every browser.

---

## 2. Scope

### 2.1 In scope
- A Node.js server with a REST API under `/api` for users, posts, comments, likes and tags.
- A PostgreSQL database (Neon, free plan), reached only through the Prisma ORM, with its structure kept in Prisma migrations.
- A seed that loads the Stage 1 mock data (9 users, 20 posts, 43 comments, 66 likes) into the database.
- Posts: create, show, edit and delete. Comments: add and show, and delete your own comment (the course's bonus). Likes: like and unlike, one like per user per post.
- The feed in pages of 10 (newest first) with a `Load more` button; the tag filter runs on the server.
- The Stage 1 screens read from and write to the API, with loading, error and empty states. The mock data, the `localStorage` copy and the `Reset` button leave the frontend.
- Automated API tests that run with one command and delete only the data they created.

### 2.2 Out of scope (later stages)
- Sign-up, sign-in and Google accounts (Stage 3). Until then the current user is fixed (section 4.5).
- Following users (Stage 3, [`stage-3.md`](stage-3.md)), live chat and live notifications over WebSockets (Stage 4).
- Putting the system online (Stage 5). The server and the frontend run on the developer's computer.
- Images in posts, user search and groups (optional extensions, not planned yet).
- Editing a comment, editing a profile. (Pages for comments were out of scope too; they were added on 2026-12-30, sections 4.3, 4.6 and 4.7.)
- The Stage 1 UI follow-ups in `specs/stage-1-checks.md` about the "pulse" wording, the size of the tag controls on touch screens, and long tags (done after Stage 2, [`ui-polish.md`](ui-polish.md) section 1).

---

## 3. User scenarios

Each scenario lists the action and its result. "The current user" is `@alex_ai` (section 4.5).

1. **Open the feed.** The first 10 posts appear, newest first, while placeholders in the shape of post cards show until they arrive. `Load more` adds the next 10. When no posts are left, the button disappears.
2. **Filter by tag.** Choosing `#Rust` shows the first page of posts with that tag, and `Load more` continues within the filter. The `All Pulses (N)` chip shows the number of all posts.
3. **Publish a post.** The user writes text, picks tags and clicks `Publish Pulse`. The button shows `Publishing...`. When the server answers, the post appears first in the feed. **Error:** if the server refuses the post (for example text over 2000 characters sent by a script) or does not answer, the text stays in the box and a message explains that the post was not saved.
4. **Edit a post.** On the post screen of their own post, the user clicks `Edit`, changes the text or tags and clicks `Save`. The post shows the new text. `Cancel` restores the old text. **Error:** an empty text cannot be saved; the `Save` button is disabled.
5. **Delete a post.** On their own post, the user clicks `Delete`, then confirms in the inline question `Delete this post?`. The post, its comments and its likes are deleted, and the user lands on the feed. `Cancel` keeps the post. No browser dialog (`window.confirm`) is used.
6. **Like.** Clicking the like button changes the count and color at once (optimistic). If the server fails, the count and color go back and a short message says the like was not saved.
7. **Comment.** The user writes a reply and sends it. The comment appears at the end of the discussion when the server answers. The user can delete their own comment, with the same inline question as for a post.
8. **Someone else's content.** `Edit` and `Delete` do not appear on other users' posts and comments. A direct API call to change them returns `403`.
9. **Server down.** With the server stopped, each screen shows `Could not reach the server.` with a `Try again` button, not a blank page and not a technical message.
10. **Unknown address.** `/posts/nope` and `/profile/nobody` show the Stage 1 "Not Found" screens, now based on the server's `404`.
11. **After a restart, in another browser.** A post created before the server restarts is still there, and it also appears in another browser.

---

## 4. Technical requirements

### 4.1 Stack

| Part | Choice | Why |
| :--- | :--- | :--- |
| Server runtime | Node.js 24 | The course's recommendation. The server code is TypeScript, run directly by Node's built-in type stripping, so no build step or extra tool is needed for the server. |
| HTTP framework | Express | The course's recommendation; a small, common library for routes, JSON bodies and error handling. |
| Database | PostgreSQL on Neon (free plan) | The course's recommendation. Nothing to install on the computer; one database is enough. |
| ORM and migrations | Prisma 7 with the `@prisma/adapter-pg` driver adapter | The course's recommendation; it gives both the ORM and the migrations. Its queries are parameterized, so user text never becomes SQL. Prisma 7 requires a driver adapter; `@prisma/adapter-pg` is Prisma's standard one for a long-running Node.js server, and it brings the `pg` driver with it. |
| API tests | Node's built-in test runner (`node --test`) and `fetch` | No test library to add. |
| Frontend | React 19, TypeScript 7, Vite 8 (unchanged) | Stage 1 stack. Vite forwards `/api` to the server during development. |

**Allowed packages.** Stage 2 adds only these packages to the Stage 1 frontend packages:
- Runtime (`dependencies`): `express`, `@prisma/client`, and, only if the Prisma version in use requires a driver adapter, `@prisma/adapter-pg` and `pg`.
- Development (`devDependencies`): `prisma`, `@types/express`, `@types/node`, and `@types/pg` (only together with `pg`).

The list that the reviewer enforces is the one in `.claude/agents/code-reviewer.md` (step 4), not this section. A package outside the list needs the user's approval first, and the branch that adds it changes the reviewer file too, so it gets the rule change check. The branch that installs a package records its exact version here in the same commit.

**Node version.** The branch that first runs TypeScript with Node (`feature/db-schema`) sets `engines.node` in `package.json` to `>=24` and commits an `.npmrc` with `engine-strict=true`. Without that setting npm only warns; with it, `npm ci` on an older Node version (without built-in type stripping) stops with an error.

**Prisma setup** (from `feature/db-schema`):
- `prisma.config.ts` holds the schema path, the migrations folder, the seed command, and the database address for the Prisma commands (Prisma 7 reads it there, not from the schema).
- Prisma 7 no longer loads `.env` by itself. The project uses Node's built-in loader, not the `dotenv` package: `process.loadEnvFile()` in `prisma.config.ts`, and `node --env-file=.env` for the scripts that Node runs.
- The generated Prisma client is TypeScript, written to `prisma/generated/` (git-ignored). `npm ci` makes it (`postinstall`), and `npm run db:generate` makes it again after a schema change.
- The TypeScript that Node runs (`prisma/`, and `server/` and `tests/api/` from later branches) is type checked by its own `tsconfig.node.json`. `npm run typecheck` and `npm run build` check both it and the frontend's `tsconfig.json`.
- Versions installed by `feature/db-schema`: `prisma` 7.10.1 (development), `@prisma/client` 7.10.1, `@prisma/adapter-pg` 7.10.1, `@types/node` 24.19.5 (development). `pg` comes with `@prisma/adapter-pg` and is not listed in `package.json`.
- `package.json` `overrides` sets `effect` (used only by the Prisma command-line tool, through `@prisma/config`) to 3.22.6: `@prisma/config` 7.10.1 pins `effect` 3.20.0, which `npm audit` reports as high severity (GHSA-7589-6fvf-x4pw, a slow regular expression fixed in 3.22.1). Remove the override when a Prisma release ships a fixed `effect`.
- `package.json` `overrides` also sets `mysql2` (used only by the Prisma command-line tool; this project never connects to MySQL) to 3.27.0 (from `chore/stage-2-checks`): `prisma` 7.10.1 pins `mysql2` 3.24.4, which `npm audit` reports as high severity (GHSA-f763-mv98-7rv9, SQL injection under MySQL's `NO_BACKSLASH_ESCAPES` mode, fixed in 3.25.0). Vetted on 2026-12-22: MIT, no install script, no known vulnerabilities in 3.27.0 on security.snyk.io, no malware reports; it needs one package fewer than 3.24.4 (`named-placeholders` is gone), and `npm audit` reports 0 vulnerabilities. Remove the override when a Prisma release ships a fixed `mysql2`.

**Server setup** (from `feature/api-posts`):
- Versions installed by `feature/api-posts`: `express` 5.3.0 and `@types/express` 5.0.6 (development). Vetted on 2026-12-21: no direct vulnerabilities on security.snyk.io, no malware reports, MIT. Together they add 72 packages (MIT, ISC and BSD-3-Clause, none with an install script), and `npm audit` reports 0 vulnerabilities.
- The server code is in `server/`: `app.ts` builds the Express app (the API tests use it directly), and `index.ts` starts it. Node runs it with `--env-file=.env`; `npm run dev:server` adds Node's built-in `--watch`, so no restart tool is needed.
- Opening a database connection waits at most 10 seconds (Neon's free plan sleeps when idle and takes a few seconds to wake). The server does not retry by itself; the screens offer `Try again` (section 4.7). This limit covers reaching the database, not a query that hangs on a connection that is already open: in Stage 2 such a query is not cut off by the server, and the screens' own 10 second limit (section 4.7) shows `Could not reach the server.`

Every new package is vetted before it is installed: security.snyk.io, the npm registry, a search for "<package> <version> malicious", an approved license (MIT, Apache-2.0, BSD, ISC, MPL-2.0), and `npm audit`. Versions are pinned exactly. The frontend still has no runtime library other than React.

The frontend and the backend live in the same repository: the server in `server/`, the database schema, migrations and seed in `prisma/`, the API tests in `tests/api/`.

### 4.2 Data model

All ids are text. Seeded rows keep the Stage 1 ids (`u1`, `p1`, `c1`, `l1` and so on), so links such as `/posts/p1` keep working. New rows get a random UUID from the database.

**User**

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | text | Primary key. |
| `username` | text | Required, unique, stored in lower case, `a-z`, `0-9` and `_`, 1 to 32 characters. |
| `displayName` | text | Required, 1 to 80 characters. |
| `bio` | text | Required, may be empty, up to 300 characters. |
| `avatarUrl` | text | Optional (`NULL` means the initials badge). |
| `role` | text | Required, 1 to 60 characters. |
| `joinedAt` | date | Required. The screens show it as month and year (`March 2026`). |

**Post**

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | text | Primary key. |
| `authorId` | text | Required, foreign key to `User.id`. |
| `content` | text | Required, 1 to 2000 characters after trimming. |
| `tags` | text array | Required, 0 to 6 tags (rules in section 4.4). Default: no tags. Prisma creates list columns without `NOT NULL`, so the database itself would accept `NULL`; the Prisma client cannot write it, and the server never does. |
| `createdAt` | timestamp with time zone | Required, set when the post is created. The server sets it itself, in whole milliseconds (the database's default `now()` keeps microseconds, which the page cursor of section 4.6 cannot carry exactly). |
| `updatedAt` | timestamp with time zone | Required, set on every edit. Not shown on screen in Stage 2. |

Index: (`createdAt` descending, `id` descending) for the feed pages, and `authorId` for the profile list.

**Comment**

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | text | Primary key. |
| `postId` | text | Required, foreign key to `Post.id`. |
| `authorId` | text | Required, foreign key to `User.id`. |
| `content` | text | Required, 1 to 1000 characters after trimming. |
| `createdAt` | timestamp with time zone | Required, set when the comment is created. The server sets it itself, in whole milliseconds, as for a post (the database's default, `now()`, stays as a fallback). |

Index: (`postId`, `createdAt`).

**Like**

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | text | Primary key. |
| `userId` | text | Required, foreign key to `User.id`. |
| `postId` | text | Required, foreign key to `Post.id`. |
| `createdAt` | timestamp with time zone | Required, set by the database. |

Unique key: (`userId`, `postId`), so a user likes a post at most once, enforced by the database. A user may like their own post (as in Stage 1). Index: `postId`, for counting a post's likes.

**What is deleted with what**
- Deleting a post deletes its comments and its likes (`ON DELETE CASCADE` on `Comment.postId` and `Like.postId`). No comment or like is ever left without its post.
- Users are not deleted in Stage 2. The foreign keys to `User` use `ON DELETE RESTRICT`, so a user with posts, comments or likes cannot be deleted by mistake.

**Counts.** A post stores no like or comment count. Every read counts the `Like` and `Comment` rows of the post in the same query that loads the post (Prisma `_count`), so the counts can never disagree with the records. The profile's `likesReceived` is counted the same way.

### 4.3 API contract

**Extended in Stage 3:** every write and `GET /api/me` need a sign-in, `GET /api/me` also returns the email, the profile has more fields, and there are new addresses ([`stage-3.md`](stage-3.md) sections 4.4 to 4.6). The table below describes Stage 2.

All addresses start with `/api`. Requests and responses are JSON (`Content-Type: application/json`). Times are ISO 8601 strings in UTC.

**Shapes used in responses**

- `User`: `{ id, username, displayName, bio, avatarUrl (string or null), role, joinedAt }`
- `Post`: `{ id, content, tags, createdAt, updatedAt, author: User, likesCount, commentsCount, isLikedByCurrentUser }`
- `Comment`: `{ id, postId, content, createdAt, author: User }`
- `Error`: `{ "error": { "code": "<CODE>", "message": "<text for a person>" } }`

| Method and address | Request | Success | Errors |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | - | `200 { "status": "ok" }` when the database answers | `503 SERVICE_UNAVAILABLE` |
| `GET /api/me` | - | `200 User` (the current user) | - |
| `GET /api/posts?limit=&cursor=&tag=` | Query: `limit` 1 to 50 (default 10), `cursor` from the previous page, `tag` optional | `200 { "posts": Post[], "nextCursor": string or null }` | `400 VALIDATION_ERROR` (bad `limit`, `cursor` or `tag`) |
| `GET /api/tags` | - | `200 { "total": number, "tags": [{ "name", "count" }] }` | - |
| `POST /api/posts` | `{ "content": string, "tags"?: string[] }` | `201 Post` | `400 VALIDATION_ERROR` |
| `GET /api/posts/:id` | - | `200 Post` | `404 NOT_FOUND` |
| `PATCH /api/posts/:id` | `{ "content"?: string, "tags"?: string[] }`, at least one | `200 Post` | `400 VALIDATION_ERROR`, `403 FORBIDDEN`, `404 NOT_FOUND` |
| `DELETE /api/posts/:id` | - | `204` (no body) | `403 FORBIDDEN`, `404 NOT_FOUND` |
| `GET /api/posts/:id/comments?limit=&cursor=` | As `GET /api/posts`, without `tag` | `200 { "comments": Comment[], "nextCursor": string or null }`, oldest first | `400 VALIDATION_ERROR`, `404 NOT_FOUND` |
| `POST /api/posts/:id/comments` | `{ "content": string }` | `201 Comment` | `400 VALIDATION_ERROR`, `404 NOT_FOUND` |
| `DELETE /api/comments/:id` | - | `204` | `403 FORBIDDEN`, `404 NOT_FOUND` |
| `PUT /api/posts/:id/like` | - | `200 { "likesCount": number, "isLikedByCurrentUser": true }` | `404 NOT_FOUND` |
| `DELETE /api/posts/:id/like` | - | `200 { "likesCount": number, "isLikedByCurrentUser": false }` | `404 NOT_FOUND` |
| `GET /api/users/:username` | - | `200 { "user": User, "stats": { "postsCount", "likesReceived" } }` | `404 NOT_FOUND` |
| `GET /api/users/:username/posts?limit=&cursor=` | As `GET /api/posts`, without `tag` | `200 { "posts": Post[], "nextCursor": string or null }` | `400 VALIDATION_ERROR`, `404 NOT_FOUND` |

Notes:
- **Like and unlike are idempotent.** `PUT` on a post the user already likes, and `DELETE` on a post the user does not like, change nothing and return `200` with the current state. So a double click can never create two likes. A like that already exists is skipped by the database (it inserts only when the unique key is free), so two `PUT` requests that arrive at the same moment both answer `200` and leave one like. `likesCount` is counted after the change.
- **Comments** come oldest first, in pages (section 4.6); comments with the same time are ordered by id. An unknown post answers `404` before a wrong `limit` or `cursor` answers `400`.
- **A post deleted at the same moment.** Liking it or commenting on it answers `404` "Post not found.", and deleting a comment that is already gone answers `404` "Comment not found.". Editing or deleting a post that is already gone answers `404` "Post not found.". Unliking it and reading its comments answer the current, empty state (`likesCount` 0, no comments), which is harmless.
- **Endpoints without a request body** (`DELETE` of a post or a comment, `PUT` and `DELETE` of a like) still apply the body checks that apply to every endpoint (`415`, `413`, `INVALID_JSON`) and otherwise ignore a JSON body.
- **`GET /api/tags`** lists every tag in use with its number of posts, ordered by the newest post that has the tag (the order of the Stage 1 filter bar). `total` is the number of all posts (the `All Pulses (N)` chip).
- **`:username`** is matched without regard to letter case.
- **`tag` in `GET /api/posts`** matches a post tag exactly as it is stored, letter case included (the names that `GET /api/tags` returns).
- **Errors that apply to every endpoint:** `400 INVALID_JSON` (a body that is not valid JSON), `400 VALIDATION_ERROR` "Request body must be a JSON object." (valid JSON that is not an object, such as an array or `null`), `413 PAYLOAD_TOO_LARGE` (a body over 16 KB), `415 UNSUPPORTED_MEDIA_TYPE` (a request that has a body whose `Content-Type` is not `application/json`; this also refuses forms that another website posts to the server), `404 NOT_FOUND` (an unknown `/api` address), `503 SERVICE_UNAVAILABLE` "The server cannot reach the database. Please try again." (the database cannot be reached within 10 seconds, or refuses the connection), `500 INTERNAL_ERROR` (anything unexpected).
- **Headers on every response:** `Cache-Control: no-store` (the browser never shows an old copy of the data), `X-Content-Type-Options: nosniff`, and no `X-Powered-By`.

| Code | Message |
| :--- | :--- |
| `INVALID_JSON` | "The request body is not valid JSON." |
| `PAYLOAD_TOO_LARGE` | "The request body is too large (16 KB at most)." |
| `UNSUPPORTED_MEDIA_TYPE` | "Send the request body as JSON (Content-Type: application/json)." |
| `NOT_FOUND` (unknown address) | "Unknown API address." |

### 4.4 Input checks and error messages

The server checks every input, whatever the frontend already checked. The frontend checks are only for convenience.

| Input | Rule | Error |
| :--- | :--- | :--- |
| Post `content` | A string, 1 to 2000 characters after trimming. The trimmed text is saved. | `400 VALIDATION_ERROR`, "Post text must be 1 to 2000 characters." |
| Post `tags` | An array of 0 to 6 strings, each 1 to 24 letters or digits (`A-Z`, `a-z`, `0-9`), no duplicates (letter case ignored). Missing on create means no tags. | `400 VALIDATION_ERROR`, "Tags must be up to 6 words of 1 to 24 letters or digits, without duplicates." |
| Comment `content` | A string, 1 to 1000 characters after trimming. | `400 VALIDATION_ERROR`, "Comment text must be 1 to 1000 characters." |
| Edit body | At least one of `content` and `tags`. | `400 VALIDATION_ERROR`, "Send content, tags, or both." |
| Any body | Only the fields listed in section 4.3. | `400 VALIDATION_ERROR`, "Unknown field: <name>." |
| `limit` | A whole number from 1 to 50. | `400 VALIDATION_ERROR`, "limit must be a whole number from 1 to 50." |
| `cursor` | A value returned as `nextCursor`. | `400 VALIDATION_ERROR`, "cursor is not valid." |
| `tag` (query) | Same rule as one post tag. | `400 VALIDATION_ERROR`, "tag is not valid." |
| `:id`, `:username` | An id is 1 to 64 letters, digits or `-`; a username follows the `User.username` rule. Anything else is treated as not found, including an address part that cannot be decoded (such as `%ZZ`): it answers the message of what the address names (a comment under `/api/comments/`, a post under `/api/posts/:id`, also in its `/comments` and `/like` addresses, a user under `/api/users/`). | `404 NOT_FOUND`, "Post not found." / "Comment not found." / "User not found." |
| Change to someone else's post or comment | Only the author may edit or delete. Since Stage 3 the author of a post may also delete the comments on it, and a refused comment delete has its own message ([`stage-3.md`](stage-3.md) section 4.6). | `403 FORBIDDEN`, "You can only change your own posts and comments." |

Lengths are counted as the browser's `maxlength` counts them (UTF-16 code units), so a character outside the basic range, such as most emoji, counts as 2.

When one request breaks several rules, the first one in this order answers: the body checks that apply to every endpoint (section 4.3: `415`, `413`, `INVALID_JSON`), then not found (`404`), then not the author (`403`), then the input checks of this table (`400`). So someone who may not edit a post never learns which of their inputs would have been refused. Within the input checks, the order is: the body is an object, unknown fields, the edit body has a field, `content`, `tags`.

**What error messages never contain:** the connection string, database or Prisma error text, SQL, file paths or stack traces. Unexpected errors answer `500 INTERNAL_ERROR`, "Something went wrong. Please try again." The server console logs only these unexpected errors (and the `503` database errors), one line each: the method, the address, the error's class name and, for a Prisma error, its code (such as `P2002`). It never logs the error message (a database error message can contain the database host), the connection string or the request body. Ordinary requests are not logged.

A text with a NUL character (U+0000), which PostgreSQL cannot store, is refused with the message of its row (added in Stage 3).

User text is stored as typed (trimmed) and shown by React as text, never as HTML, so it cannot run as code in the browser.

### 4.5 The current user

**Replaced in Stage 3:** the sign-in token decides who the user is, and a visitor has no user ([`stage-3.md`](stage-3.md) section 4.5). What follows describes Stage 2.

There is no sign-in until Stage 3. The current user is the seeded `@alex_ai`, fixed in the server code, not sent by the browser. The server uses it to create posts, comments and likes, to decide `isLikedByCurrentUser`, and to allow edits and deletes only on that user's own posts and comments. The browser learns who it is from `GET /api/me`. In Stage 3 the session replaces this fixed value.

### 4.6 Pagination

- The feed and the profile list come in pages of 10 posts (the default `limit`), newest first. Posts with the same `createdAt` are ordered by `id`, so the order is stable.
- `nextCursor` marks the last post of the page; the next request sends it back as `cursor`. It is `null` on the last page. A cursor (not a page number) means a post published between two requests never appears twice or gets skipped.
- The cursor is an opaque code: the last post's `createdAt` and `id`, encoded as base64url. The next page is every post older than that point (an earlier `createdAt`, or the same `createdAt` and a smaller `id`). Because the code carries both values, it still works after its post is deleted. A code that does not decode to a valid time and id answers `400 VALIDATION_ERROR`, "cursor is not valid." The browser treats the code as text and never reads it.
- With the seeded data the feed has 2 pages (10 and 10 posts).
- **A post's comments** come in pages of 10 (the default `limit`) too, but oldest first: the next page is every comment newer than the cursor's point (a later `createdAt`, or the same `createdAt` and a larger `id`). Added after the tutor's review of 2026-12-30: until then all comments came in one list, which would be heavy for a post with hundreds of them.

### 4.7 Loading, errors and empty states (frontend)

- **Loading:** until its first request answers, each screen shows grey placeholders in the shape of what is coming (post cards on the feed and the profile, the post and its comments on the post screen, the profile card), drawn with CSS only, and one visually hidden text `Loading...` with `role="status"` for screen readers. The placeholders pulse gently, and stand still when the system asks for reduced motion. The screen's `<h1>` is there while it loads only where it does not depend on the data (`Community feed`); the post and profile screens show their `<h1>` when the data arrives. `Load more` shows `Loading...` and is disabled while it waits. On the feed, while the tag list loads, the filter bar shows `All Pulses` and grey chip placeholders where the tags and the `More tags (+N)` button will be, so the bar keeps about its height when the chips arrive ([`ui-polish.md`](ui-polish.md) section 3).
- **Server error or no answer:** after 10 seconds without an answer, or on a `5xx`, a network error, a `4xx` without the error body of section 4.3, or a `2xx` whose body is not JSON (or is empty, other than a `204`, or is `null`), the screen shows `Could not reach the server.` and a `Try again` button, which repeats the request. A failed `Load more` keeps the posts already shown and offers `Try again` below them. The same 10-second limit applies to every request the app sends. The current user (`GET /api/me`) loads once when the app opens; if it fails, or its answer has no text `id`, `username` or `displayName`, the same message and `Try again` show in place of the screen, and the navigation bar stays, with a grey placeholder instead of the profile link. The API never answers a `GET` with `204`; if one did, the screen would fail while it is drawn, as below. Any other `2xx` whose JSON does not have the shape in the contract can make a screen fail while it is drawn; the same message and `Try again` then show in place of that screen, never a blank page, and the navigation bar stays. In that case `Try again`, or any navigation (a link, also one to the screen already shown, Back or Forward), draws the screen again with a new request.
- **Publish, comment, edit and delete:** the button shows `Publishing...`, `Sending...`, `Saving...` or `Deleting...` and is disabled while it waits (the comment's send button is an icon, so `Sending...` is its accessible name). On a refused input (`400`) the form shows the server's message; on no answer or a `5xx` it shows `Could not reach the server. Your post was not saved.` (or `comment`, or `changes`, or for a delete `Could not reach the server. Nothing was deleted.`). In every case the form keeps what the user typed.
- **Like:** the count and the color change at once. Every click sends the new state (`PUT` to like, `DELETE` to unlike); the screen takes the count from the answer to the last click. If that request fails, the count and the color go back to the last state the server confirmed (the answer to the newest click that got one; an answer to an older click that arrives late does not replace it), and a line under the like button says `Your like was not saved.` (`role="status"`) for about 4 seconds. If an answer to an older click arrives after the last click failed, the screen shows that answer, because it is then the newest state the server confirmed.
- **Edit and delete (own posts and comments only):** on the post screen, the user's own post shows `Edit` and `Delete`. `Edit` turns the post into a form with the text and the composer's tag pills (the six suggested tags plus the post's own tags), `Save` (disabled while the text is empty after trimming or while nothing changed) and `Cancel` (restores the old text and tags). `Delete` shows the inline question `Delete this post?` with `Delete` and `Cancel`; after the delete the feed replaces the post screen in the browser history, so Back does not return to the deleted post. The user's own comments show `Delete` with the inline question `Delete this comment?`. Other users' posts and comments show neither button.
- **Deleting a post** opens the feed, but only when the post is still on the screen: a user who went elsewhere before the answer came stays there.
- **Comments in pages:** the post screen shows the 10 oldest comments. `Load more` below them adds the next 10, with `Loading...` and `Try again` as in the feed, and disappears after the last page.
  - The number in `Discussion (N)` and the one on the post are the post's total, not the number of comments on the screen. When the last page is loaded, the number is what the screen shows.
  - A comment the user just sent shows at once, after the comments on the screen. Pages loaded later go above it, and it never shows twice.
  - Deleting a comment lowers the number by one. When every comment on the screen is deleted and more are left, `Load more` stays and the empty state does not show.
  - Going to another post, or to another list in the feed, while `Load more` is waiting: the late answer never changes what is shown there, and coming back starts with a working button.
  - Only the newest `Load more` request of a list changes its button or shows an error; an older one that answers or fails later is ignored.
  - If the post was deleted in the meantime, `Load more` leads to the "Post Not Found" screen.
- **Tag filter bar:** it shows `All Pulses (N)`, the tags of the newest posts (3 at phone width, 640px or less; 5 on wider screens), and a `More tags (+N)` button (with `aria-expanded`) that shows the rest in the same place and turns into `Fewer tags`. A chosen tag that is not among the first ones stays visible when the list is collapsed. On phones every chip is 44px high (touch target), and with the seeded tags 5 chips took three rows (148px) and pushed the first post below the first screen at 375x667; with 3 the bar takes two rows (96px) and the first post starts on the first screen. Long tag names, or a narrower phone (320px), can still need one more row; nothing scrolls sideways. If only the tag list fails to load, the bar shows `All Pulses` without a count, and a line under it says `Could not load the tags.` with a `Try again` button (44px high on phones); the posts still show. When the posts fail too, the posts' `Try again` loads both, and the tag line is not shown.
- **A link to the screen already shown** (for example `Feed` on `/`): the router replaces the current browser history entry instead of adding one, so Back does not have to be pressed twice. It still counts as a navigation, so a screen that failed while it was drawn is drawn again with a new request (see above); a screen that is working stays as it is and scrolls to the top.
- **Changes on one screen and the others:** each screen loads its data when it opens, so going back to the feed after a like, a comment or an edit shows the new state. A new post appears first in the feed at once, and the tag counts are read again.
- **Refused input (`400`):** the form shows the server's message and keeps what the user typed.
- **Not found (`404`):** the Stage 1 "Not Found" screens.
- **Empty lists:** the Stage 1 empty states. They can now be reached in the app: a profile with no posts, a post with no comments, a feed with no posts (after deleting all of them), and a tag filter with no posts.
- The screens load their data when they open, so a refresh always shows what is in the database. There is no `localStorage` copy.

### 4.8 Runtime environment

**Environment variables** (in `.env`, which is git-ignored; `.env.example` lists the names only):

| Variable | Required | Use |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | Neon's pooled connection string (its address contains `-pooler`), with its password. Used by the server, the seed and the API tests. Never printed, logged or committed. |
| `DATABASE_URL_UNPOOLED` | Yes | Neon's direct connection string ("Connection pooling" off in Neon's Connect dialog), with its password. Used only by the Prisma migration commands, because Prisma Migrate needs a direct connection. Never printed, logged or committed. |
| `PORT` | No (default `3001`) | The server's port. The server listens on `127.0.0.1` only. `vite.config.ts` always forwards `/api` to port 3001, so with another value here the app does not reach the server unless that file changes too. |

**Commands.** These are the planned names. Each is added, and documented in `CLAUDE.md`, by the branch that builds it.

| Command | What it does | Added by |
| :--- | :--- | :--- |
| `npm run db:generate` | Generates the Prisma client into `prisma/generated/` (also run by `npm ci`). | `feature/db-schema` |
| `npm run db:migrate` | Applies the migrations to the database in `DATABASE_URL_UNPOOLED` (`prisma migrate deploy`). | `feature/db-schema` |
| `npm run db:seed` | Loads the seed data. Safe to run again (section 4.9). | `feature/db-schema` |
| `npm run db:reset` | Deletes all data, applies the migrations, then runs the seed (Prisma 7 no longer seeds by itself after a reset). Asks before it deletes. | `feature/db-schema` |
| `npm run dev:server` | Starts the server on `http://127.0.0.1:3001` (`node --watch --env-file=.env server/index.ts`), restarting on code changes. | `feature/api-posts` |
| `npm run dev` | Starts the frontend on `http://localhost:3000`; `/api` requests go to the server. | `feature/frontend-api` (the proxy) |
| `npm run preview` | Serves the production build on `http://localhost:4173`; `/api` requests go to the server, as with `npm run dev`. | `feature/frontend-api` (the proxy) |
| `npm run test:api` | Runs the API tests against the database in `DATABASE_URL` (`node --env-file=.env --test --test-concurrency=1 "tests/api/*.test.ts"`: one test file at a time, so a page test never sees rows that another file is creating). | `feature/api-posts` |

**The two servers in development:** the app needs both, each in its own terminal: `npm run dev:server` (the API on `127.0.0.1:3001`) and `npm run dev` (or `npm run preview`). Vite's proxy (`server.proxy` and `preview.proxy` in `vite.config.ts`) forwards every `/api` request from the page to `http://127.0.0.1:3001`, so the browser only talks to `localhost` and needs no CORS. Vite itself stays on `localhost` (no `--host`). With the API server stopped, the proxy answers a `5xx`, and the screens show `Could not reach the server.`

**When the migrations and the seed run:** once after cloning (`npm ci`, then create `.env`, then `npm run db:migrate` and `npm run db:seed`), again after pulling a branch that adds a migration (`npm run db:migrate`), and `npm run db:reset` whenever a clean database is wanted.

### 4.9 Seed

- The seed loads the Stage 1 data: 9 users, 20 posts, 43 comments, 66 likes, with the same ids, texts and tags. Post, comment and like times are set relative to the moment of the first seed, as in Stage 1. The seed reads them from `prisma/seed-data.ts`. Until `feature/frontend-api` this file was `src/data/mockData.ts`, which the Stage 1 screens used; that branch moved it to `prisma/`, so no mock data is left in `src/`. It is still typed with the `User`, `Post`, `Comment` and `Like` entities in `src/types/`.
- **How Node loads the data file:** Node's type stripping cannot follow the file's current `import { User, Post, Comment, Like } from '../types'` (a folder import; Node stops with `ERR_UNSUPPORTED_DIR_IMPORT`). `feature/db-schema` changes that line to `import type { ... } from '../types/index.ts'`: Node removes a type-only import before running, and the explicit file name is what `tsconfig.node.json` (Node's module rules) requires even for a type-only import. The screens' type check and build accept it unchanged. The seed imports the data file with its full name and extension (now `./seed-data.ts`; the data file imports `../src/types/index.ts`). Checked on Node 24.15.0 with a copy of the file: it loads 9 users and 20 posts.
- **Data shape:** `joinedAt` text such as `March 2026` becomes the date of the first day of that month (`2026-03-01`); a missing `avatarUrl` becomes `NULL`.
- **Output:** at the end the seed prints the row count of each of the four tables, and nothing else from the database (no connection string). When it fails, it prints a fixed message, never the database's error text (which can contain the database host): "Could not reach the database. Check DATABASE_URL in .env." when the database does not answer, otherwise "Seed failed." with the error's class name and, for a Prisma error, its code.
- **Run a second time:** every row is written with "insert if missing" by its fixed id. Rows that already exist are left as they are, rows added through the app are kept, and nothing is duplicated. A seeded row that was deleted through the app comes back. Its times are then counted back from that later run, not from the first seed (for example `p1` shows `45m ago` again and is near the top of the feed).

### 4.10 API tests

- `npm run test:api` runs every test with Node's test runner. The tests start the server in the same process on a free port of `127.0.0.1`, so no server needs to be running.
- They use the database in `DATABASE_URL` (one database is enough). Each test records the ids of the rows it creates and deletes exactly those rows at the end, even when the test fails. The tests never delete or change seeded rows.
- They cover every row of the contract in section 4.3, every rule in section 4.4, the pages in section 4.6, and the cascade in section 4.2. Each branch adds the tests for the endpoints it builds.
- The failure answers (`503`, `500`, and the body checks that come before not found) are tested without the real database: `tests/api/failures.test.ts` points the app at an address where nothing listens (no credentials), at a stand-in database whose every call fails, or at a stand-in database whose lookups succeed and whose writes fail as if the row had just been deleted (the `404` answers for a post or comment deleted at the same moment, section 4.3), so it reads and writes no rows.
- The comments and likes tests read comments of seeded posts but write only on posts the test itself created, so their comments and likes go with them when the test deletes them (cascade). They cover two likes sent at the same moment, a second like row inserted directly through Prisma (refused by the unique key), and a comment by another user (made through Prisma on the test's own post), which answers `403` and stays.
- The page tests read the current number of posts first and compute the expected pages from it, so they also pass when the database holds posts created through the app, not only the 20 seeded ones.

---

## 5. Planning decisions (the course's four questions)

| Question | Decision |
| :--- | :--- |
| Who is the current user while there is no sign-in? | The seeded `@alex_ai`, fixed on the server (section 4.5). |
| What is shown while loading, and when the server returns an error or does not answer? | Placeholders in the shape of the content (with a `Loading...` text for screen readers); then `Could not reach the server.` with `Try again` after 10 seconds, a network error or a `5xx`; the server's message for a `400` (section 4.7). |
| What happens to comments and likes when a post is deleted? | They are deleted with it (cascade, section 4.2). |
| What happens when the seed runs a second time? | Nothing is duplicated; existing and user-created rows are kept (section 4.9). |

---

## 6. Acceptance criteria

Each criterion is a yes or no question. The results go in `specs/stage-2-checks.md`.

| ID | Criterion |
| :--- | :--- |
| AC2-1 | A post created in the app is still there after the server is stopped and started again. |
| AC2-2 | `npm run test:api` passes, and the row counts of all four tables are the same before and after the run. |
| AC2-3 | Every endpoint answers as in section 4.3, including the errors, with invalid input. |
| AC2-4 | `npm run db:reset` on the database gives exactly 9 users, 20 posts, 43 comments and 66 likes. |
| AC2-5 | Running `npm run db:seed` twice in a row leaves the same counts, and a post created in the app is still there. |
| AC2-6 | After a post is deleted, no comment or like points to it. |
| AC2-7 | Liking the same post twice adds one like only; the database refuses a second like by the same user. |
| AC2-8 | The feed shows 10 posts, newest first; `Load more` adds the other 10 and then disappears; the tag filter returns only posts with that tag. |
| AC2-9 | Editing or deleting another user's post or comment returns `403`, and the screens do not offer it. |
| AC2-10 | No mock data is left in `src/`, and the `Reset` button and the `localStorage` copy are gone. |
| AC2-11 | A refresh shows the changes that were made, and a post created in one browser appears in another. |
| AC2-12 | The loading, error (server stopped) and empty states are shown as in section 4.7. |
| AC2-13 | In normal use, the browser's Network tab shows no failed requests and the console shows no errors or warnings. |
| AC2-14 | No error response contains the connection string, database or Prisma error text, SQL, a file path or a stack trace. |
| AC2-15 | A fresh clone starts with the steps in `CLAUDE.md` plus a `.env` file. |
| AC2-16 | `git log --all --oneline -- .env` prints nothing; `git grep "postgresql://"` shows no password; every commit listed by `git log --all --oneline -S "postgresql://"` has no password. |
| AC2-17 | Nothing scrolls sideways at 320px, 375px, 768px or desktop width, and `tests/navigation-headed.sh` passes at all three of its sizes. |
| AC2-18 | The server listens on `127.0.0.1` only, not on the network. |
| AC2-19 | Every Stage 2 feature or fix went through a branch, a saved `code-reviewer` report ending in `APPROVED`, and a `--no-ff` merge, and GitHub's `main` matches the local `main`. |
| AC2-20 | A post's comments load in pages of 10, oldest first: none is missing or shown twice, the number of comments is the post's total, and a comment just sent shows at once. |

---

## 7. How to test

| ID | Action | Expected result |
| :--- | :--- | :--- |
| AC2-1 | Create a post in the app, stop `npm run dev:server`, start it again, refresh. | The post is still first in the feed. |
| AC2-2 | Read the four table counts, run `npm run test:api`, read the counts again. | All tests pass; the counts are equal. |
| AC2-3 | `npm run test:api`. | The contract tests pass, one or more per row of section 4.3 and per rule of section 4.4. |
| AC2-4 | `npm run db:reset`, then read the four counts. | 9, 20, 43, 66. |
| AC2-5 | Create a post, run `npm run db:seed` twice, read the counts. | The seeded counts plus the one new post; no duplicates. |
| AC2-6 | API test: create a post, comment and like it, delete it, count its comments and likes. | 0 and 0. |
| AC2-7 | API test: `PUT /api/posts/:id/like` twice; also insert a second like row directly through Prisma. | `likesCount` rises by 1 only; the direct insert fails on the unique key. |
| AC2-8 | Open `/`, count the cards, click `Load more`, check the order; choose a tag. | 10 cards, then 20 and no button; dates newest first; every card has the chosen tag. |
| AC2-9 | API test: `PATCH` and `DELETE` on a post and a comment by another user; open that post in the app. | `403` each time; no `Edit` or `Delete` buttons on the screen. |
| AC2-10 | `grep` `src/` for the seeded texts, `INITIAL_`, `localStorage` and `Reset`. | No matches. |
| AC2-11 | Like a post and refresh; open the feed in a second browser (or a private window). | The like stays; the same posts appear in both. |
| AC2-12 | Open the feed and watch it load; stop the server and refresh; open `/profile/sara_codes` and `/posts/p3`; for the empty feed and the 10-second limit, put a stand-in on `127.0.0.1:3001` (Node's built-in `http` module) that answers an empty list or never answers. | Placeholders, then the error with `Try again`, then the empty states; with no answer, the error appears after 10 seconds. |
| AC2-13 | Use every screen with the browser's DevTools open (Network and Console tabs). | No failed request, no console error or warning. |
| AC2-14 | API test: send bad JSON, a huge body, a wrong type and unknown addresses, and check every error body. | Only the codes and messages of section 4.4; none of the listed internal details. |
| AC2-15 | Clone the repository into a new folder, follow `CLAUDE.md`, add `.env`. | The app opens and shows the seeded feed. |
| AC2-16 | Run the three commands. | As stated in AC2-16. |
| AC2-17 | With the servers running: `tests/navigation-headed.sh` (its three sizes), then `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`. | All checks pass; no sideways scrolling. |
| AC2-18 | `lsof -nP -iTCP:3001 -sTCP:LISTEN` while the server runs. | Only `127.0.0.1:3001`. |
| AC2-19 | `git log --oneline --graph`, the files in `reviews/`, `git ls-remote origin main`. | One merge and one approved report per branch; the remote matches. |
| AC2-20 | API tests for the pages. In the app, on a post with 25 comments: `Load more` twice; send and delete a comment between two pages; block the request for a failed `Load more`. | 10, 20, then 25 comments and no button; the number always fits; `Try again` after the failure. |

---

## 8. Development workflow for this stage

Branches, in this order. Each one follows the work cycle in `CLAUDE.md`: spec change first, then code, then the checks, a saved `code-reviewer` report ending in `APPROVED`, and a `--no-ff` merge after the user agrees.

1. `chore/stage-2-setup`: this spec, the `.env` rules in `.gitignore` and `.env.example`, `CLAUDE.md` for Stage 2, the product spec's future screens, and the reviewer's Stage 2 checks. No app code.
2. `feature/db-schema`: Prisma, the schema, the first migration and the seed.
3. `feature/api-posts`: the server, the posts, tags, users and me endpoints, and their tests.
4. `feature/api-comments-likes`: the comments and likes endpoints, and their tests.
5. `feature/frontend-api`: the screens use the API; mock data, `localStorage` and `Reset` removed; edit and delete in the UI; the navigation test updated.
6. `chore/stage-2-checks`: the full checklist run, recorded in `specs/stage-2-checks.md`, and the README updated for Stage 2. The submission note is kept outside the repository (in the git-ignored `artifacts/`).
7. `feature/comment-pages` (2026-12-30, after Stage 3): comments in pages, from the tutor's review.

Before `feature/db-schema` starts, the user creates the Neon project and `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are written into `.env` (which is already git-ignored by then). The agent never reads `.env`.
