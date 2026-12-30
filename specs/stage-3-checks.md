# Stage 3 Checks - DevPulse

Results of the checks for [`stage-3.md`](stage-3.md), run by the agent. Each branch has its own section. The full checklist (AC3-1 to AC3-20) is in section 7. Safari and Firefox are in section 8.

## 1. Sign-up, sign-in and the token on the server (`feature/auth-api`)

- **Date:** 2026-12-25 and 2026-12-26.
- **Code checked:** branch `feature/auth-api`, made from `main` at `2db0f25`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1. The API server ran with a temporary random `JWT_SECRET`.

### Packages

| Package | License | Checks |
| :--- | :--- | :--- |
| `argon2` 0.45.3 | MIT; the C code inside it is CC0-1.0 or Apache-2.0, at our choice (Apache-2.0) | No known vulnerabilities on security.snyk.io. The web search found no malware report for this package, only for others with a similar name, such as `@aspect-security/argon2`. npm holds signed build provenance. Its install script only looks for the ready-made binary, or compiles one. |
| `jose` 6.3.1 | MIT | No known vulnerabilities on security.snyk.io. The web search found no malware report; the newest scan it showed was of 6.3.0, without findings. Signed build provenance, no dependencies, no install script. |
| Brought by `argon2`: `cross-env` 10.1.0, `node-addon-api` 8.9.2, `node-gyp-build` 4.8.4, `@phc/format` 1.0.0, `@epic-web/invariant` 1.0.0 | MIT | No known vulnerabilities in these versions on security.snyk.io. |

`npm audit`: `found 0 vulnerabilities`.

### Results

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Type check, build | PASS | `npm run typecheck` without errors; `npm run build`: `51 modules transformed`. |
| API tests | PASS | `npm run test:api`: `tests 80`, `pass 80`, `fail 0`, with a random test key. The fingerprint of all rows (users without the three new private fields, posts, comments, likes) was the same before and after. |
| Migration | PASS | `20261225090000_user_accounts` only adds three empty columns and two unique keys. After it, the fingerprint of the existing rows was unchanged. |
| Bad tokens (part of AC3-10) | PASS | API test: 14 kinds of bad token and 4 malformed headers answer `401 INVALID_TOKEN`; the tokens were also tried on `GET /api/posts`, which anyone may read. |
| Hashes only (part of AC3-6) | PASS | API tests: hashes start with `$argon2id$v=19$m=19456,t=2,p=1$`; no answer and no log line contains the password or a hash. |
| Same answer for a wrong email and a wrong password (part of AC3-2) | PASS | API test: equal answers. Time on a running server, median of 25 each: 87.4 ms for a wrong password, 86.2 ms for an unknown email. |
| Restart (part of AC3-5) | PASS | A token still worked after a restart with the same key (`200`) and not with a new key (`401`). |
| `JWT_SECRET` missing or 31 characters | PASS | The server stops with exit code 1 and a message that names the variable, not its value. |
| Seed | PASS | With an empty `SEED_USER_PASSWORD`: "The seeded users cannot sign in", rows unchanged. With 5 characters: stops before it writes. Setting, changing and removing the password, and an address someone else has: API test with its own users. |
| Navigation test | PASS | `50 passed, 0 failed` and `console: 0 warnings, 0 errors` at each of 1280x800, 768x1024, 375x667 and 320x700. |

### Found and fixed during the checks

A NUL character (U+0000) in a post answered `500`, because PostgreSQL cannot store it. `main` did this before this branch. It now answers `400` with the message of the field (`stage-2.md` section 4.4).

## 2. The sign-in screens (`feature/auth-screens`)

- **Date:** 2026-12-26.
- **Code checked:** branch `feature/auth-screens`, made from `main` at `7b39305`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless. The API server ran with a temporary random `JWT_SECRET`.
- **Users:** each walk-through signed up its own `review_` user and deleted it with `npm run test:remove-user`.

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Type check, build, audit | PASS | No errors; `npm audit`: `found 0 vulnerabilities`. |
| API tests | PASS | `tests 85`, `pass 85`, `fail 0`. The fingerprint of all rows, now with the three private fields, was the same before and after. |
| Sign up, sign out, sign in (AC3-1) | PASS | Walk-through at 320x700 and 1280x800. From a post, both screens lead back to that post. |
| Messages (part of AC3-2) | PASS | A 7-character password and a wrong password show the messages of section 4.3. After the refused sign-up the other fields stay; after the refused sign-in the password is emptied and the email stays. |
| Refresh and sign-out (part of AC3-5) | PASS | Signed in after a refresh; after `Sign out` the token is gone from `sessionStorage` and the feed shows. |
| Where the token is (AC3-11) | PASS | No cookie, and no request address contains the token. |
| Return address | PASS | `next=/.//evil.example` leads to the feed. API test run: 4 addresses kept, 23 refused. |
| Ended session | PASS | A `401 INVALID_TOKEN` deletes the token and opens `/auth/login?next=...` with the message, which does not show again on a later visit. |
| Back after a sign-out | PASS | Signed in on `/`, then `/settings` as a new page load, `Sign out`, and Back twice: the browser restored the first page from memory (`persisted=true`), it loaded again, and it showed no trace of the user. |
| Slow answers | PASS | A sign-in as A that answered after a sign-up as B did not replace B's session. Two submits in one script sent one request. |
| History | PASS | Feed, post, sign-up: back on the post, and one Back leads to the feed. |
| Long name | PASS | A name of 80 `W`: nothing scrolls sideways on the feed, on a post with that user's comment, on their empty profile and on `/settings` at 320, 375, 768 and 1280px. |
| Late answer of an older session | PASS | A `401` for a request with the old token, answered after a new sign-in: still signed in. With the check in `client.ts` removed for the test, the same steps signed the user out. |
| Widths (part of AC3-18) | PASS | `/`, `/posts/p1`, `/auth/login`, `/auth/register` and `/settings` at 320, 375, 768 and 1280px: nothing scrolls sideways. At 320 and 375px every link, field and button of the bar and the forms is at least 44x44px. |
| Navigation test | PASS | `50 passed, 0 failed` and `console: 0 warnings, 0 errors` at each of the four sizes. |

### Found and fixed in code review 1

- A page that Back restored from the browser's memory was still signed in after a sign-out.
- A long name without spaces made the feed, a post with that user's comment and their empty profile scroll sideways. The styles are older, but only sign-up lets a person choose such a name.
- A late sign-in answer acted after the person had left the form; Back had to be pressed twice after a sign-in; `next` was lost with an expired token; the focus was lost after a refused form.

## 3. Permissions (`feature/permissions`)

- **Date:** 2026-12-26.
- **Code checked:** branch `feature/permissions`, made from `main` at `7ac64f6`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless. The API server ran with a temporary random `JWT_SECRET`.
- **Users:** as in section 2.

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Type check, build, audit | PASS | No errors; `npm audit`: `found 0 vulnerabilities`. |
| API tests | PASS | `tests 111`, `pass 111`, `fail 0`. The fingerprint of all rows was the same before and after. |
| Every row of section 4.6 that exists so far | PASS | `tests/api/permissions.test.ts`: a visitor (`401`), a user who may not (`403`) and a user who may, with the rows compared before and after a refusal. The file's last test compares its table, and a list of the reads that are open to everyone, with all routes of the server. |
| The tests notice a missing check | PASS | `permissions.test.ts` alone: with the three ownership checks taken out of the code, 5 tests fail; with the sign-in checks taken out, 9 fail. Both were put back. |
| Visitor's screens | PASS | At 320x700 and 1280x800: no request to `/api/me`, no composer, reply box, `Edit` or `Delete`; the invitation shows instead. A click on like opens the sign-in screen, and signing up there leads back to the post. |
| Signed-in screens | PASS | `Edit` and `Delete` on the user's own post only. On that post, another user's comment has `Delete`, and it works. After `Sign out`, nothing shows as liked. |
| Navigation test | PASS | As a visitor: `54 passed, 0 failed` and `console: 0 warnings, 0 errors` at 320x700, 375x667, 768x1024 and 1280x800. The chain no longer clicks the profile pill, which a visitor does not have; the signed-in run of AC3-18 is part of `chore/stage-3-checks`. |

## 4. Profile editing, Follow and the personal feed (`feature/profile-follow-feed`)

- **Date:** 2026-12-26.
- **Code checked:** branch `feature/profile-follow-feed`, made from `main` at `4e1be7c`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless. The API server ran with a temporary random `JWT_SECRET`.
- **Users:** as in section 2.

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Migration | PASS | `npm run db:migrate` applied `20261226010000_follow`, which only adds a table. `prisma migrate diff` between the database and the schema: `No difference detected`. |
| Type check, build, audit | PASS | No errors; `npm audit`: `found 0 vulnerabilities`. |
| API tests | PASS | `tests 132`, `pass 132`, `fail 0`. The fingerprint of all rows of the older tables was the same before and after, and the tests compare the number of follows. |
| Profile editing (AC3-13) | PASS | API: the new name shows on the user's posts and comments; every wrong value is refused and changes nothing. In the app: an `http://` picture link shows the server's message; after `Save` the navigation bar shows the new initials at once; the name `<b>New</b>` shows as text. |
| Follow (AC3-14) | PASS | API: a double follow, also at the same moment, leaves one row; following yourself is refused by the server and by the database. In the app: `Follow` in the empty feed, then `Show their posts`, loads that person's posts; `Following` on the profile unfollows, the count goes down by one, and the personal feed is empty again. |
| Personal feed (AC3-15) | PASS | API: 12 posts in pages of 10 and 2, newest first, without the reader's own posts. In the app: an empty feed shows the message and 3 people. A post published there shows in `Everyone`. |
| Failed follow, double click | PASS | A failed request leaves `Follow` and shows the message. Two clicks during a slow answer end as one follow, and the button keeps the focus. |
| Visitor | PASS | `Follow` opens the sign-in screen and signing up leads back to the profile. |
| Widths | PASS | The profile, the feed, the empty personal feed and `/settings` at 320, 375, 768 and 1280px, with a 32-character username of `m` too: nothing scrolls sideways, also not on a post with that user's comment; at 320 and 375px the new buttons, links and fields are at least 44x44px. |
| Navigation test | PASS | `54 passed, 0 failed` and `console: 0 warnings, 0 errors` at the four sizes. |

### Found and fixed in code review 1

- A username of 32 wide letters made the feed and the profile scroll sideways on phones. The styles are older, but only sign-up lets a person choose such a name.
- An unusable answer to `Save` on `/settings` blanked the page; it now shows the message.
- `Saved.` could show over text typed after the click. A follow in the empty feed reloaded whatever list was shown when the answer came; the list now stays until `Show their posts`. Line breaks in a description show.

## 5. Sign in with Google (`feature/google-sign-in`)

- **Date:** 2026-12-26.
- **Code checked:** branch `feature/google-sign-in`, made from `main` at `090ef97`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless.
- **Not checked with a real account:** an email that already belongs to a password account (AC3-4, covered by the API tests), and changing the window's width while Google's own window is open.

### Packages

| Package | License | Checks |
| :--- | :--- | :--- |
| `google-auth-library` 11.4.1 | Apache-2.0 | No known vulnerabilities on security.snyk.io. The web search found no malware report. No install script. |
| The 20 packages it brings | MIT, Apache-2.0, BSD-3-Clause | No install scripts, no malware report found. On security.snyk.io only `node-fetch` 3.3.2 has an entry, of low severity and without a fixed version (SNYK-JS-NODEFETCH-23982455): private headers are kept on a redirect to another port. The key download sends no such header. |

`npm audit`: `found 0 vulnerabilities`.

### Results

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Type check, build | PASS | No errors; `66 modules transformed`. |
| API tests | PASS | `tests 149`, `pass 149`, `fail 0`. |
| The check of the ID token | PASS | `tests/api/google-check.test.ts`, with Google's library and a test key: a valid token gives the account; 12 bad ones are refused (another app, no audience, another issuer, expired, no expiry, another key, an unknown key id, a changed payload, unsigned, signed with the public key as a password, and two that are no token). |
| Google's real public keys | PASS | On a running server with a made-up Client ID, a made-up credential answers `401 GOOGLE_SIGN_IN_FAILED` after the keys were loaded. With an empty Client ID: `503 GOOGLE_UNAVAILABLE`. The server log shows no credential. |
| The endpoint (part of AC3-3 and AC3-4) | PASS | API tests with a stand-in: several sign-ins, also at the same moment, create one user; an email that belongs to a password account answers `409` and changes nothing. |
| The button | PASS | With a stand-in for Google's script: success, `409`, `500`, `503` and a blocked script show the right screen or message, and what was typed stays. |
| Widths | PASS | With a stand-in that keeps its fixed width: opened at 320, 667 and 768px, then changed from 667 to 375, 768 to 320 and 320 to 1280px. Nothing scrolls sideways, also not during the change, and the button is drawn again to fit the form. |
| By hand with a real Google account (AC3-3) | PASS | On 2026-12-26 the user signed in, signed out and signed in again, and got the same profile. Afterwards the database held one user with a `googleSub`. With the Tab key, the outline around the button is complete. |
| Google's real button | PASS | At 320, 375, 667 and 1280px, and after 667 to 375px: it fits the form, nothing scrolls sideways, and the console is clean. The visible button is about 40px high, which Google sets. |
| English button (`fix/google-button-english`) | PASS | In the same browser, Google first chose Hebrew. With `hl=en` in the script's address and `locale: 'en'`, at 320, 375, 667 and 1280px, the sign-in screen says `Sign in with Google` and the sign-up screen `Sign up with Google`, and the title of Google's frame is English too. Type check and build without errors; `tests 149`, `pass 149`, `fail 0`. |

### Found and fixed in code review 1

- The button kept its first width, so the screen scrolled sideways after a phone was rotated or a window made narrower.
- The time limit did not cover a second download of Google's keys. One check now loads them at most once.
- A test for a server without a Client ID was missing.

## 6. `Sign out` on the own profile (`feature/profile-sign-out`)

- **Date:** 2026-12-26.
- **Why:** the user could not find `Sign out`, which was only on `/settings`.
- **Code checked:** branch `feature/profile-sign-out`, made from `main` at `5d8e036`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless, with users signed up for the check and removed after it.

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Type check, build, audit | PASS | No errors; `66 modules transformed`; `found 0 vulnerabilities`. |
| API tests | PASS on the second run | Second run: `tests 149`, `pass 149`, `fail 0`. The first run had 3 failures while the user was using the app on the same database. A post published in the app during that run may explain the failed `POST /posts` test, which compares row counts. The other two were `follows.test.ts` and `meta.test.ts` as whole files. The full output was not kept, so no cause is proven. The reviewer's own run passed too. |
| The button (part of AC3-1) | PASS | At 320x700, 375x667, 768x1024 and 1280x800: `Settings` and `Sign out` show side by side on the own profile and not on another one. A click on `Sign out` deletes the token and opens the visitor's feed; Back shows the profile without the two buttons. |
| Widths | PASS | Nothing scrolls sideways at the four sizes; at 320 and 375px both buttons are at least 44px high. |

## 7. The full checklist (`chore/stage-3-checks`)

- **Date:** 2026-12-26.
- **Code checked:** `main` at `830b7a2`, plus this branch's changes (the navigation test's signed-in mode and text files).
- **Tools:** Node 24.15.0, `agent-browser` 0.45.1, headless. The servers used the `.env` file, which was never read or printed.
- **Data:** the user's own database. Before and after all checks: 10 users, 21 posts, 43 comments, 67 likes, 0 follows. Users signed up for a check were removed after it.

| AC | Result | Evidence |
| :--- | :--- | :--- |
| AC3-1 | PASS | In the app: sign up, `Sign out` on the profile, sign in again. |
| AC3-2 | PASS | In the app: `This email is already registered. Sign in instead.`, `Password must be 8 to 128 characters.`, and `Email or password is wrong.` for both a wrong password and an unknown email. |
| AC3-3 | PASS | By hand with a real Google account, twice (section 5): one user with a `googleSub`. |
| AC3-4 | PASS | API test with a stand-in for Google: `409`, and the password account's row is unchanged. Not tried with a real Google account. |
| AC3-5 | PASS | Still signed in after a refresh, and after the API server was stopped, started and the page refreshed. After `Sign out`, `sessionStorage` is empty. |
| AC3-6 | PASS | The table holds 9 hashes that start with `$argon2id$` and 0 others; the Google user has none. The API tests search the answers and the log. The logs of the two servers used here hold no token and no hash. |
| AC3-7 | PASS | `tests/api/permissions.test.ts`, one group per row of section 4.6. |
| AC3-8 | PASS | Two accounts in two browser sessions: a `DELETE` request from the second account's page on the first account's post answers `403 FORBIDDEN`, and the post stays. |
| AC3-9 | PASS | The same request without the `authorization` header: `401 UNAUTHENTICATED`. The API tests do this for every write. |
| AC3-10 | PASS | The same request with a changed token: `401 INVALID_TOKEN`. The API tests cover the expired token and the other algorithms. |
| AC3-11 | PASS | Signed in, on two screens: the only key in `sessionStorage` is the token, `localStorage` is empty, and none of about 70 request addresses holds the token. The server sets no cookie. Google's script sets its own cookie, `g_state`, which does not hold the token. |
| AC3-12 | PASS | API tests. |
| AC3-13 to AC3-15 | PASS | API tests, and in the app in section 4. |
| AC3-16 | PASS | `npm run test:api`: `tests 149`, `pass 149`, `fail 0`. The row counts of the five tables were equal before and after. The tests pass their own stand-ins for Google. |
| AC3-17 | PASS | `git log --all --oneline -- .env` prints nothing. `JWT_SECRET=` is empty in `.env.example`; the other matches are text about the command. |
| AC3-18 | PASS | `tests/navigation-headed.sh` at 320x700, 375x667, 768x1024 and 1280x800, as a visitor and with `SIGNED_IN=1`: `54 passed, 0 failed` and `console: 0 warnings, 0 errors` in all 8 runs. |
| AC3-19 | PASS | A fresh clone of the local `main` in a new folder: `npm ci` (0 vulnerabilities, Prisma client made), `npm run db:migrate` (`No pending migrations to apply`), both servers started, the feed shows, and sign-up, sign-out and sign-in work. The ports 3006 and 3018 were used, because the user's own servers held 3000 and 3001. For that, Vite ran with a separate configuration file instead of `npm run dev`, because `vite.config.ts` always forwards to port 3001. `npm run db:seed` was not run in the clone: the database already had the seed data. |
| AC3-20 | PASS | The 9 Stage 3 branches (`chore/stage-3-setup`, `feature/auth-api`, `feature/auth-screens`, `feature/permissions`, `feature/profile-follow-feed`, `feature/google-sign-in`, `feature/profile-sign-out`, `fix/google-button-english`, `chore/stage-3-checks`) are `--no-ff` merges, and the last report of each in `reviews/` ends in `APPROVED`. After the push on 2026-12-26, `git ls-remote origin` shows GitHub's `main` and the tag `stage-3` at `5a1a57d`, the same commit as the local `main`. |

Type check and build pass (`66 modules transformed`), and `npm audit` finds 0 vulnerabilities.

## 8. Safari and Firefox (`feature/comment-pages`)

The tutor's review noted that Safari, Firefox and a real phone were not checked. Until this section, every browser check used Chrome for Testing.

- **Date:** 2026-12-30.
- **Code checked:** branch `feature/comment-pages` at `061950f`, on the dev server (`http://localhost:3000`) and the API server.
- **After review 1:** the fixes for late `Load more` answers came after `061950f`. The Firefox checklist (without Google sign-in by hand) was run again with them, in Firefox 162.0.2, and passed. Safari was not run again.
- **Browsers:** Firefox 161.0.1 (headless, with a new temporary profile) and Safari 27.2 (in its own automation window), on macOS.
- **How:** one script outside the repository ran the same checklist in both, through each browser's built-in remote control, with real mouse clicks and typed text. Each run signed up a temporary `review_` user and removed it at the end. Google sign-in was done by hand by the user.

| Check | Firefox | Safari |
| :--- | :--- | :--- |
| The feed shows 10 posts; `Load more` adds more | PASS | PASS (note 1) |
| A post and a profile open; Back, Forward and refresh; "Post Not Found" for an unknown post | PASS | PASS |
| Sign-up by form; a refresh keeps the sign-in | PASS | PASS |
| Publish a post, like it, comment on it, follow a user; the like and the follow are there after a refresh | PASS | PASS |
| A post with 12 comments: 10, then all 12 after `Load more`; deleting one gives `(11)` | PASS | PASS |
| No sideways scrolling on the feed, a post, a profile and `/settings` | PASS at 320, 375 and 768px (note 2) | PASS at 600 and 768px; narrower was not tested |
| `Sign out`; a wrong password is refused; sign-in with a password | PASS | PASS |
| No console errors or warnings from the app | PASS | Not checked: Safari's remote control does not report them |
| Google sign-in with a real account, refresh, `Sign out` (by hand) | PASS | PASS |
| A real phone | Not checked, planned for Stage 5 | Not checked, planned for Stage 5 |

1. In one Safari run, the feed's first `Load more` click had no effect. The cause was not found. It then worked 8 times out of 8 in a separate test that recorded each click, and in the next full run.
2. **Found and fixed on this branch:** for a signed-in user, the post screen scrolled sideways in Firefox at 320 and 340px. The comment box could not shrink below Firefox's default width for a text field, which is wider than Chrome's. The fix is `min-width: 0` on the box and its field in `PostDetail.css`.

A real phone cannot open the app yet: both servers accept connections only from this computer.
