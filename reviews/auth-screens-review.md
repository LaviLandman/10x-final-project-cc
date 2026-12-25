# Code Review: feature/auth-screens

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/auth-screens

- **Reviewed commit:** a2d9ad9 (one commit on top of `main` at 7b39305; the amended commit without the two screenshots)
- **Date:** 2026-12-26
- **Review type:** Full, with the rule change check (procedure from `git show main:.claude/agents/code-reviewer.md`)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** FAIL (finding 2: a page restored with Back is still signed in after sign-out; the secrets scan itself is clean)
- **Responsive Layout (desktop, 768px and 375px):** FAIL (finding 1: a long name without spaces makes three screens scroll sideways)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 50 passed, 0 failed` at each of 4 sizes)
- **Router & Deep Links:** PASS, with minor findings 3 and 4
- **Edge Cases Tested:** FAIL (finding 1)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

**Type check, build, packages**
- `npm run typecheck`: exit 0. `npm run build`: `59 modules transformed`, built.
- `npm audit`: `found 0 vulnerabilities`, exit 0. No package was added, all versions are exact, and the overrides are unchanged. `src/` imports only `react` and `react-dom` besides relative paths.

**API tests**
- `npm run test:api`: `tests 85`, `pass 85`, `fail 0`, `skipped 0`, exit 0.

**Navigation test**
- 1280x800, 768x1024, 375x667 and 320x700: each `50 passed, 0 failed`, `console: 0 warnings, 0 errors`, exit 0. I compared one copy (320x700) with the test: only the session name differs.

**Widths and touch targets**
- Checked at 320x700, 375x667, 768x1024 and 1280x800.
- As a visitor, the sideways check gave `none` on `/`, `/posts/p1`, `/posts/p3`, four seeded profiles, `/auth/login` and `/auth/register`.
- At 320 and 375px, every link, field and button of the bar and the forms is at least 44x44px. The same holds for the settings screen and the profile's Settings link.
- `/settings` with an 80-character name, a 32-character username and an email of more than 200 characters: `none` at all four widths.
- The feed, the post screen and the empty profile with that name: FAIL, see finding 1.

**Sign-up and sign-in**
- Field labels, types and `autocomplete` values match section 4.7, and hints are linked with `aria-describedby`.
- With a 2-second delay the button shows `Creating account...` and is disabled. A real double click sends 1 request. Only two `requestSubmit()` calls in one script sent 2, which a person cannot do.
- With no answer, `Could not reach the server.` shows after 10 seconds. A 500 shows the same text, not the server's own.
- A wrong email and a wrong password both show `Email or password is wrong.` The email stays and the password is emptied.
- `/auth/login?next=/posts/p1` while signed in opens the feed. `/settings` as a visitor opens `/auth/login?next=%2Fsettings`.

**Token and session**
- A late `401` for a request that carried the old token, answered after a new sign-in: still signed in.
- A bad stored token on `/settings`: token deleted, sign-in screen with `next` and the session message. The message is gone on the sign-up screen.
- React StrictMode is on. The second `401` of its double request is ignored, because the token is already gone.
- No cookie, and no request address contains the token. Storage is empty after sign-out, and in the same page load no trace of the former user is left.
- `GET /api/me` returns the public fields and the email only.

**`tests/api/remove-user.ts`**
- It cannot delete anyone other than a `review_` user with an `example.com` address. The username must match `^review_[a-z0-9_]+$`, the stored email must end with `@example.com`, and seeded ids are refused. The deletion uses the one id it just read, and usernames and emails cannot be changed.
- Other people's comments and likes on that user's posts go with the posts, which is expected.

**Secrets**
- Only `.env.example` is tracked, with 0 non-empty values. `.env` is ignored and has no history. `git grep "JWT_SECRET="` shows no value. The `postgresql://` matches are rule text, review text, known placeholders and a test address without a user.
- No raw SQL calls, no `dangerouslySetInnerHTML`, no migration change. The API server listens on `127.0.0.1` only.

**The 6 minor findings of `reviews/auth-api-review.md`**: all resolved
1. `start()` records every `201` from `/auth/register`.
2. The comment says that a failure ends the process on purpose.
3. Section 1 of the checks now says the fingerprint left out the three private fields.
4. The username is tested before it is lower-cased. The live server answers `400` to U+212A.
5. Tests were added for the username race, for tokens without `iat`, `iss` or `aud`, and for NUL in a comment.
6. FreeBSD is listed. The installed package has those binaries.

**`specs/stage-3-checks.md` section 2**
- Confirmed by my own runs: type check, audit, test totals, the wrong-password message, where the token is, ended session, late answer (first half), navigation test, and the tested widths with short names.
- Confirmed by reading: `4 addresses kept, 23 refused` matches the two lists in `tests/api/screens.test.ts`.
- Not repeated: the 7-character password message in the browser, the refresh, the return to the post after a sign-up, the row fingerprint (the tests compare only the four counts), and the run with the check in `client.ts` removed. The code supports them, except that I have no evidence of my own for the fingerprint.
- The widths row is true for the names it was run with, but it does not cover finding 1.

**Cleanup**
- Both walk-throughs removed their users, and my browser session is closed. Both running servers were left as they were, and the working copy is clean.

### Findings & Feedback

1. **Blocking - a long name without spaces makes screens scroll sideways at every width.** `src/styles/Feed.css:16-25` (composer), `src/styles/PostDetail.css:134-145` (comment author), `src/styles/base.css:428` (empty profile text). These styles are older, but this branch is what lets a person choose such a name in the app. Measured with an allowed 80-character name:

   | Screen | Page width at 320 | Page width at 1280 |
   | :--- | :--- | :--- |
   | Feed, own composer | 1276 | 1524 |
   | Post with that user's comment | 1187 | 1667 |
   | That user's profile without posts | 1097 | 1577 |

   At 320px the feed already scrolls with 16 wide letters (`W`) or 28 normal ones (`a`). A comment by such a user breaks the post screen for everyone who opens it. This breaks the `CLAUDE.md` rule on sideways scrolling and AC3-18. **Fix:** add `min-width: 0` and `overflow-wrap: anywhere` to `.composer-author-meta`, `.comment-author-link` and `.comment-author-name` (and to their flex parents where needed), and `overflow-wrap: anywhere` with `max-width: 100%` to `.empty-state-description`. Then repeat the width check with an 80-character name on the feed, a post with a comment, and an empty profile, and record it in the checks.

2. **Blocking - after sign-out, Back can restore a page that is still signed in.** `src/api/session.ts:15`. The token is also kept in a variable, and the browser can keep a whole page in memory and restore it with Back. Steps: signed in on `/`, open `/settings` as a new page load (as when typing the address), `Sign out`, then go back past the new load. The old page came back (`persisted=true`) with the former user's pill while `sessionStorage` had no token. Its Settings screen opened and showed `Signed in as @review_...`. That page still holds a working token in memory for the rest of its hour, so the next person at that tab could act as the former user. This contradicts section 4.7 and AC3-5. The opposite also happened: a page loaded before the sign-in came back as a visitor although a token was stored. **Fix:** on `pageshow` with `event.persisted`, compare the stored token with the variable and reload the page when they differ. Leave out the case where storage is blocked.

3. **Minor - a slow sign-in still acts after the person has left the form.** `src/pages/LoginPage.tsx:24-26`, `src/pages/RegisterPage.tsx:35-37`. Two results with a delayed answer:
   - I submitted, went to the feed and typed a post. When the answer came, the page jumped to `next` and the text was lost.
   - I submitted a sign-in as A, then signed up as B, which finished first. A's late answer replaced B's session, so the next post would carry the wrong name.

   **Fix:** ignore the answer when the form is no longer on the screen (a ref cleared on unmount, set again on mount because of StrictMode), or cancel the request on unmount.

4. **Minor - Back must be pressed twice after signing in from a screen.** `src/pages/LoginPage.tsx:26`, `src/pages/RegisterPage.tsx:37`. The sign-in link adds a history entry, and the sign-in replaces it with the same post. The history is then feed, post, post. `specs/stage-2.md` section 4.7 avoids this for ordinary links. **Fix:** when the sign-in screen was opened from inside the app, go back one entry instead of replacing it, or state in section 4.7 that this is accepted.

5. **Minor - `next` is lost when the stored token has expired.** `src/App.tsx:34`. Opening `/auth/login?next=/posts/p1` with an expired token goes to the feed first, and then to `/auth/login` without `next`. The spec's rule for signed-in users allows this, but the person does not return to the post. **Fix:** redirect to `safeNext(next)` instead of `/` and update the spec line, or accept it.

6. **Minor - keyboard focus is lost after a failed submit with the button.** `src/pages/LoginPage.tsx:55`, `src/pages/RegisterPage.tsx:77`. The button is disabled while it waits, so focus falls to the page (`document.activeElement` was `BODY`). The message is still announced. **Fix:** after a failure, move focus to the password field on sign-in, and to the button or the first field on sign-up.

**Rule changes** (`CLAUDE.md` is the only instruction file changed)
- Checks removed, narrowed, made optional or moved: none.
- Frontmatter changes in agent files: none. `.claude/agents/code-reviewer.md` is identical to `main`'s.
- Workflow steps changed: none.
- What changed: the `npm run test:remove-user` command and three descriptions under "Where things are". All of it matches the code.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/auth-screens

- **Reviewed commit:** 62ebc24 (parent a2d9ad9, the commit of review 1)
- **Date:** 2026-12-26
- **Review type:** Full, limited to the changes since review 1 (procedure from `git show main:.claude/agents/code-reviewer.md`)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (not repeated: `server/`, `prisma/`, `tests/` and `package.json` are unchanged since my own 85/85 run in review 1)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS, not repeated by me (the main agent reports 50 passed, 0 failed at four sizes after the fixes; my own last run was on a2d9ad9)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

**Type check, build, secrets**
- `npm run typecheck`: exit 0. `npm run build`: `60 modules transformed`, built. `npm audit`: `found 0 vulnerabilities`.
- Only `.env.example` is tracked, and `JWT_SECRET=` in it is empty. `.env` has no history. The commit adds one `postgresql://` mention, in the text of review 1, without a password.
- No local path, em dash or other non-ASCII character in the added lines.

**The 6 findings of review 1: all resolved**, each checked in the browser

1. **Long names (was Blocking).** With a name of 80 `W`, a 32-character username and an email of more than 200 characters, the sideways check gave `none` at 320, 375, 768 and 1280px on:
   - the feed
   - a post with that user's comment
   - the profile with and without a post
   - `/settings`

   The post with the comment was also `none` at 700px. The seeded comments I measured at 700px, including the longest seeded name, still take one line. The Not Found screen with a 200-character address does not scroll either.

2. **Back after a sign-out (was Blocking).**
   - I repeated the steps of review 1. The old page loaded again (navigation type `reload`), as a visitor, with no trace of the user.
   - **No loop:** a mark set after the reload was still there 3 seconds later. The code cannot loop, because a reloaded page has `persisted=false` and reads the stored token again.
   - **Same token:** a restored page whose token did not change is not reloaded and stays signed in.
   - **Blocked storage** (simulated by making `sessionStorage` reads and writes throw): the restored page is not reloaded and stays signed in, as the code intends.

3. **Slow answers.**
   - After I left the form, the late answer changed nothing: still a visitor, and the typed draft stayed.
   - A sign-in as A that answered after a sign-up as B left B signed in.
   - Two submits in one script now send 1 request.

4. **History.**
   - Feed, post, sign-in, switch to sign-up, sign-up: back on the post, and one Back leads to the feed.
   - The same holds after a refresh on the form. The remembered address stays through the switch and the refresh.
   - `history.back()` and the redirect for a signed-in user both run, and they end on the same screen. The only trace is one extra Forward entry with the same post, which is harmless.
   - A sign-in address opened directly goes to its `next`, without leaving the app.

5. **`next` with an expired token.** `/auth/login?next=/posts/p1` with a bad token keeps `next` and returns to the post after the sign-in. While signed in, `next=/posts/p2` opens that post and `next=/.//evil.example` opens the feed.

6. **Focus.** After a refused sign-in and a refused sign-up the focus is in the password field, which is empty. The name, username and email stay on sign-up, as section 3, scenario 2 asks.

**Other paths checked**
- An ended session on `/settings` leads to sign-in with the message, and back to `/settings` afterwards.
- Console at the end of the walk-through: no warnings and no errors.

**Specs and checks**
- The changed lines of `specs/stage-3.md` section 4.7 match the code.
- The four new rows in `specs/stage-3-checks.md` section 2 are true: I got the same results. "Found and fixed in code review 1" matches the findings.
- The parts of review 1 that I compared (the summary and all findings) are saved unchanged.

**Cleanup**
- Both `review_` users and the check post were removed, and my browser session is closed. Both running servers were left as they were, and the working copy is clean.

### Findings & Feedback

None.

**Rule changes**
- This commit changes no instruction file. For the branch as a whole, the result of review 1 stands: `CLAUDE.md` gets one command and three descriptions, no check or workflow step is weakened, and `.claude/agents/code-reviewer.md` is identical to `main`'s.

### Verdict

APPROVED
