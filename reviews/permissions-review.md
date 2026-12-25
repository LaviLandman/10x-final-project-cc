# Code Review: feature/permissions

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/permissions

- **Reviewed commit:** 7446d15
- **Date:** 2026-12-26
- **Review type:** Full, with the rule change check (procedure from `main`'s `.claude/agents/code-reviewer.md`)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 53 passed, 0 failed` at each of 4 sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review); one false statement in changed text, see finding 1

The code does what the spec asks. I found no write that a visitor or another user can still make, and nothing of one user left on the screen for the next. The verdict rests on finding 1 only: a false sentence in the header of the navigation test.

### Evidence

**Build and dependencies**
- **Type check and build:** `npm run typecheck` and `npm run build` exit 0; `61 modules transformed`.
- **Dependencies:** `package.json` and the lockfile are unchanged. All versions are exact and on the allowed list. `src/` imports only relative paths, `react` and `react-dom/client`. `npm audit`: `found 0 vulnerabilities`.

**API tests**
- **Result:** `tests 111`, `pass 111`, `fail 0`.
- **Permissions table:** every row of section 4.6 whose endpoint exists has a visitor test (`401`, rows unchanged), a `403` test where the table has one, and a test for each user who may.
- **Not built yet:** Follow, profile editing, the personal feed, suggestions and Google sign-in belong to later branches.
- **Do the tests notice a missing check?** I ran them in a copy outside the repository:

| Change in the copy | `permissions.test.ts` | Whole suite |
| :--- | :--- | :--- |
| Three ownership checks removed | 5 fail | 9 fail |
| Sign-in gate and the per-route check removed | 9 fail | 10 fail |
| Only the sign-in gate removed | not run alone | 1 fails (order of the checks); the per-route check still answers `401` |

**Direct requests as a visitor** (`p1` was byte-identical before and after)
- **Other spellings of the address:** `DELETE` on `/API/Posts/p1`, `/api/posts/p1/`, `/api/posts/%701` and `/api//posts/p1` gives `401 UNAUTHENTICATED`. `/%61pi/posts/p1` and `//api/posts/p1` give `404` (no such address).
- **Existing or not:** `p1` and `p99999`, and `c1` and `c9999`, give the same `401`, so a write does not tell which posts or comments exist.
- **Odd methods:** `HEAD /api/me` is `401`. `HEAD` on the like address is `404`. `OPTIONS` only lists methods, the same for an existing and an unknown post. `TRACE` and `PROPFIND` are `401`. An invented method and lower-case `delete` are `400`.
- **Override attempts:** `X-HTTP-Method-Override` and `?_method=DELETE` have no effect. `?userId=` and `X-User-Id` on `/api/me` still give `401`.
- **Order of the checks:** bad JSON is `400` and a non-JSON body is `415`, both before the `401`, as the spec says.
- **Authorization header:** empty, `Basic abc`, `Bearer`, `Bearer null` and `x` all give `401 INVALID_TOKEN` on `/api/me`, on the public feed and on a `DELETE`.
- **`WWW-Authenticate: Bearer`** was on every `401` I received.

**Other server checks**
- **Token and passwords (code read):** HS256 only; signature, expiry, issuer and audience are required. This code is unchanged.
- **Listening address:** `127.0.0.1` only.
- **SQL:** no unsafe raw SQL. No migration changed.
- **Secrets:** only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value. The `postgresql://` matches with a user part are placeholders.

**Browser, as a visitor**
- **Screens:** no request to `/api/me`, no composer, reply box, `Edit` or `Delete`; the invitation shows instead.
- **Like:** the button is labelled `Sign in to like the post by ...`. A click opens `/auth/login?next=%2Fposts%2Fp1`, and signing up from there returns to the post.
- **`/settings`** leads to sign-in.

**Browser, with two signed-up users**
- **Comment rule:** on their own post, the owner sees `Edit`, `Delete`, and `Delete` on the other user's comments, and that delete works. On someone else's post, a user sees `Delete` only on their own comments. On a seeded post without comments of theirs, there are no such buttons.
- **Direct requests by the other user:** `DELETE` and `PATCH` of the post give `403`. `DELETE` of a seeded comment gives `403` with the new message. The post was still there.
- **Session ended with the edit form open and the post liked:** the token is gone and the session message shows. Back shows the visitor's screen without a like, `Edit` or draft. Signing in as the other user on that tab shows none of the first user's draft, like or buttons.
- **Feed draft:** it did not reach the next user either.
- **Sign-out:** nothing shows as liked, and Back shows no trace of the user. After signing in again, the like is back.
- **Bad stored token:** a reload opens sign-in with the session message.

**Layout, edge cases and console**
- **Sideways check:** `none` on the visitor's feed and on a post at 320, 768 and 1280px, and on the visitor and signed-in screens I measured at 375px.
- **Touch targets:** at 375px, every visible control on the visitor's feed and post, and on the signed-in post, including the edit form, is at least 44x44px.
- **Edge cases:** the long name fits at 375px. Empty profile and empty comment texts show. The initials badge shows in the navigation bar, and its label was checked in the code.
- **Console:** 0 errors and 0 warnings in all sessions; only the Vite and React DevTools banners were ignored.

**Navigation test**
- `53 passed, 0 failed` and `console: 0 warnings, 0 errors` at 320x700, 375x667, 768x1024 and 1280x800, in 4 parallel sessions with `PAUSE=0.3`.
- An earlier start of mine stopped at the seed precondition, because I ran it while the API tests were adding posts. That is not a fault of the branch.

**Cleanup**
- All 4 `review_` users were removed, and the feed is back to 20 posts. My browser sessions are closed. Ports 3000 and 3001 are free, the two provided servers still run, and the working copy is clean.
- One of my checks printed the token of a `review_` user into my own command output. That user is deleted, so the token no longer works. It is not in this report.

### Findings & Feedback

**Rule changes**
- `.claude/agents/code-reviewer.md` is identical to `main`'s. No other agent file is added or changed.
- `CLAUDE.md` changes two passages. The sentence about the seeded user now says that a request without a sign-in is a visitor. The comment about the navigation test mentions `SESSION=<name>`. Both are true.
- No workflow step, check or `tools:` line is removed, narrowed or made optional.

1. **Blocking** (false statement): `tests/navigation-headed.sh:11`. The header says the direct links hold "every profile of the chain included". They do not: `/profile/b_montgomery_wellington` is in the chain (step 13) but not in the direct links on line 268. The long-name profile is therefore never opened directly and refreshed by this test, although a reader would think it is. The screen itself works: I opened and reloaded it by hand.
   - Fix: add that address to the list. The header then says 12 direct links and 9 real screens, and the count becomes 54 per size, also in `specs/stage-3-checks.md`. Or correct the sentence.

2. **Minor:** `tests/navigation-headed.sh:248-249`. The chain no longer clicks the navigation bar's profile pill, and no longer goes Back and Forward through the user's own profile. A visitor has no pill, so this is a fair result of the change, and `alex_ai`'s profile is still opened and refreshed. But no automated test covers the pill now, and AC3-18 asks for the test "as a visitor and signed in".
   - Fix: note it in `specs/stage-3-checks.md`, or plan a signed-in run for `chore/stage-3-checks`.

3. **Minor:** `specs/stage-3.md:194` and the comment at `server/currentUser.ts:31`. "The server refuses every visitor's request that is not a read, whatever its address" is too broad. `/api/auth/...` is outside this rule: sign-up and sign-in are open, and an unknown address under it answers `404`. The table just above and section 4.5 already state the exception.
   - Fix: add "except `/api/auth/...`".

4. **Minor:** `specs/stage-3-checks.md:83`. "5 tests fail" and "9 fail" are right for `permissions.test.ts` alone. The whole suite gives 9 and 10.
   - Fix: name the file in that row.

5. **Minor:** `specs/stage-3-checks.md:82`. "The file's last test compares its table with the routes of the server" holds only for routes that write; `GET` routes are filtered out. A later private read, such as `GET /api/feed`, could be added without a row and the test would still pass.
   - Fix: say "the routes that write", or also compare the `GET` routes with a list of public ones.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/permissions

- **Reviewed commit:** bf86abe (parent 7446d15)
- **Date:** 2026-12-26
- **Review type:** Full, limited to the newest commit; the results of Review 1 still stand for the rest of the branch
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS as reported by the main agent (`111 pass, 0 fail`). I did not run them, because this review may not write to the database. I checked the changed test without the database.
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (sideways check of the navigation test; no screen code changed)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of 4 sizes, my own run)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS (the long-name profile is now opened directly and refreshed; the others are as in Review 1)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review); the changed texts are true

All 5 findings of Review 1 are fixed. I found no new problem that blocks the merge.

### Evidence

- **Scope:** 6 files changed: the saved review, one comment in `server/currentUser.ts`, two specs, `tests/api/permissions.test.ts` and `tests/navigation-headed.sh`. Nothing the app runs has changed: no file in `src/`, and in `server/` only a comment.
- **Type check, build, audit:** `npm run typecheck` and `npm run build` exit 0; `61 modules transformed`. `npm audit`: `found 0 vulnerabilities`.
- **Finding 1 (navigation test header): fixed.** `/profile/b_montgomery_wellington` is in the direct links. The list has 12 addresses: 9 real screens and 3 Not Found cases, as the header says. The chain's three profiles are all in it.
- **Navigation test:** I ran it at 320x700, 375x667, 768x1024 and 1280x800, in parallel with `PAUSE=0.3`. Each gave `54 passed, 0 failed` and `console: 0 warnings, 0 errors`. The new step passed at every size.
- **Finding 2 (profile pill): fixed.** `specs/stage-3-checks.md` now says that the chain no longer clicks the pill, and leaves the signed-in run of AC3-18 to `chore/stage-3-checks`. That matches section 8 item 7 of the spec, which puts the full checklist on that branch.
- **Finding 3 (too broad sentence): fixed.** The spec and the code comment both name the `/api/auth` exception. On the running server, a visitor's `DELETE /api/auth/x` gives `404` and `DELETE /api/nothing` gives `401 UNAUTHENTICATED`.
- **Finding 4 (test counts): fixed.** The row names `permissions.test.ts` alone. Its counts, 5 and 9, are the ones I measured in Review 1.
- **Finding 5 (reads without a row): fixed.** The last test now compares all routes, reads included, with the table and two lists of open addresses. A script outside the repository built the app with an empty stand-in database, listed its routes and compared them with the lists in the test file: `17 equal`. With an invented `GET /feed` added, the same comparison failed, as it should.
- **Open reads list:** its 7 addresses are health, tags, posts, one post, its comments, a profile and a profile's posts. Section 4.6 calls these public, and health is open by section 4.5. `GET /me` is in the table, not in the open list.
- **Saved report:** I read the saved Review 1 through and found no change to its findings or its verdict.
- **Secrets and text:** only `.env.example` is tracked, `JWT_SECRET=` in it is empty, and `.env` has no history. The added lines have no token, home folder path, connection string with a user part, or non-ASCII character.
- **State afterwards:** nothing was written to the database. The working copy is clean, my browser sessions are closed, and the two provided servers still run.

### Findings & Feedback

**Rule changes**
- The newest commit changes no instruction file. `.claude/agents/code-reviewer.md` is still identical to `main`'s. The two `CLAUDE.md` changes of the branch are as listed in Review 1: no workflow step or check is removed or narrowed.

1. **Minor:** `server/currentUser.ts:31`. The added words make this comment line much longer than the lines around it.
   - Fix: wrap it when the file is next changed.

2. **Minor:** `tests/api/permissions.test.ts:114-116`. The comment above `OPEN_WRITES` says "each with its own tests in auth.test.ts". `OPEN_READS` follows without a comment of its own, so the sentence can be read as covering both lists, but the reads are tested in other files.
   - Fix: give `OPEN_READS` its own line, for example "Public reads (section 4.6)".

### Verdict

APPROVED
