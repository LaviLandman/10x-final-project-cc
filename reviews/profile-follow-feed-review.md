# Code Review: feature/profile-follow-feed

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/profile-follow-feed

- **Reviewed commit:** f5248ab
- **Date:** 2026-12-26
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** FAIL (long usernames, finding 1)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of 4 sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** FAIL (findings 1 and 2)
- **Console Hygiene:** PASS (0 errors and 0 warnings in normal use; the injected answer of finding 2 does cause an error)
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Scope:** one commit on `main` at `4e1be7c`, 31 files. No instruction file changed: the name search printed nothing, and the reviewer file equals `main`'s.
- **Type check and build:** `npm run typecheck` reported no errors. `npm run build` completed: 64 modules, `built in 64ms`.
- **Dependencies:** `package.json` and the lockfile are unchanged. All packages are on the allowed list at exact versions. `src/` imports only `react` and `react-dom`. `npm audit`: `found 0 vulnerabilities`.
- **API tests:** exit 0, `tests 131`, `pass 131`, `fail 0`. Nothing else wrote to the database during the run.
- **Migration:**
  - The only change under `prisma/migrations` is one added file. It creates one table, one index and two foreign keys with `ON DELETE CASCADE`, plus the check against following yourself.
  - `prisma migrate diff` from the database to `schema.prisma`: `No difference detected`.
  - The API tests prove that the database itself refuses a self-follow.
- **Permissions, by direct requests:**
  - A visitor gets `401 UNAUTHENTICATED` with `WWW-Authenticate: Bearer` on all five new endpoints, also for an unknown username, a bad `limit` and a bad body value.
  - A bad token gets `401 INVALID_TOKEN` on the feed, the suggestions and a profile.
  - `userId` in `PATCH /api/me` is refused. `?id=` of another user changed only the caller. `PATCH /api/users/:username` is `404`.
  - `followerId` and `userId` in the body of a follow are ignored: the other user's `followingCount` stayed 0.
- **Order of checks:** malformed JSON `400`, then `401`, then `404`, then `400` for following yourself (also with the username in capitals).
- **Private fields:** suggestions, feed and profile contain no email, hash or Google id. Only `PATCH /api/me` returns the caller's own email. `Cache-Control: no-store` was present on that answer.
- **`avatarUrl`:**
  - Refused: other schemes, user info (also encoded), backslash, tab, line break, U+0085, U+007F, port 99999, empty host, 501 characters, arrays, objects and booleans.
  - Accepted: an empty user info (`https://@example.com/`), quotes, U+202E, and local addresses. All fit the written rule, and React sets the value as an attribute, so a quote cannot break out.
  - A picture that does not load shows the initials. The image has `referrerPolicy="no-referrer"`.
- **HTML in name and description:** shown as text. No image or bold element was created.
- **Paging while unfollowing:** page 1 had 10 posts of the followed user. After an unfollow, page 2 held only the other followed user's 3 posts, status 200.
- **Following everyone:** suggestions answer `{"users":[]}`. Eight mixed follow and unfollow requests at once all answered 200.
- **Follow button in the browser:**
  - Two Enter presses during a 1.5 s answer sent one `PUT` and kept the focus.
  - A failed unfollow kept `Following` and showed the message.
  - A visitor went to sign-in, signed up, and came back to the profile.
  - Leaving during a slow unfollow and going back showed the right state.
- **Everyone / Following:**
  - The tag bar is hidden in `Following`, and the chosen tag is still active on return.
  - A post published in `Following` switched to `Everyone` with `All Pulses` active and the post first.
  - A failed first load and a failed `Load more` in the personal feed both recover with `Try again`.
- **Settings:**
  - The server's message shows for an `http://` link. A `500` shows `Could not reach the server.`
  - A `401 INVALID_TOKEN` on Save or Follow deletes the token and opens sign-in with the message and the right `next`.
  - Signing out during a slow save does not bring the old user back.
  - Tab order is name, picture link, description, Save, Sign out, and every field has a label.
- **Widths:**
  - With a name of 80 `W` and a description of 300 `W`, the empty personal feed with its suggestions (also after a failed follow) and `/settings` returned `none` at 320, 375, 768 and 1280px.
  - At 320 and 375px all new controls are at least 44x44px.
  - The feed and the profile fail with a long username (finding 1).
- **Navigation test:** run at 320x700, 375x667, 768x1024 and 1280x800. Each: exit 0, `54 passed, 0 failed`, `console: 0 warnings, 0 errors`. It covers Back, Forward, deep links and refresh.
- **Secrets and server rules:** only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` has no value. The connection strings in the current files are placeholders, and the branch adds none. There is no raw SQL, and the server listens on `127.0.0.1`.
- **`specs/stage-3-checks.md` section 4:** the test total, the schema comparison, the audit and the navigation results match my runs. The Widths row does not hold for long usernames (finding 1). I did not repeat the row fingerprint or the first application of the migration.
- **Cleanup:** all 11 `review_` users were removed. The post total is back to 20, and `alex_ai` has 0 followers. My browser sessions are closed, both given servers still answer, and the working copy is clean.
- **Skipped:** Google sign-in (a later branch). I did not start servers on ports 3000 and 3001, because I used the ones provided.

### Findings & Feedback

1. **Blocking.** `src/styles/Profile.css:71` (`.profile-handle`) and `src/styles/Feed.css:332` (`.post-author-username`, used in `src/components/PostCard.tsx:36`): a long username makes the page scroll sideways on phones.
   - A valid username of 32 characters (`review_` plus 22 `m` and 3 more) gives `page 417>375; page scrollX 42` at 375px, on that user's profile and on the feed. It also fails at 320px (`417>320`) and 390px (`417>390`).
   - A second 32-character username, mostly `w`, gives `page 365>320` at 320px. On the profile the display name is then cut off too.
   - One such member with a recent post breaks the feed for every phone reader.
   - The two CSS rules are older than this branch. But it breaks AC3-18 and the rule in `CLAUDE.md` on screens this branch changes, and the Widths row in `specs/stage-3-checks.md:105` says these screens pass.
   - Fix: let both handles wrap (`overflow-wrap: anywhere` with `min-width: 0` on the flex parents, as `.suggestion-names` does). Check every place that shows a username, the post screen and comments included. Repeat the width check with a 32-character username of `m` and update the row.

2. **Blocking.** `src/context/AppContext.tsx:82` (`updateMe`): the answer to `PATCH /api/me` is stored without a check, so an answer without the user fields blanks the whole app.
   - Reproduced by answering Save with `200 {}`: the root element was empty and the navigation bar was gone (`TypeError ... reading 'trim'` in `Avatar`).
   - `specs/stage-2.md` section 4.7 says such an answer gives the message, "never a blank page, and the navigation bar stays". The comment above `unusable` in the same file says the navigation bar "must never get one".
   - The real server does not send this today, but the branch opens a path that the sign-in code guards.
   - Fix: in `updateMe`, `if (!isUsableUser(me)) throw unusable();` before the update. `ProfileForm` then shows `Could not reach the server.`

3. **Minor.** `src/components/ProfileForm.tsx:20-33`: `Saved.` can show over text that was not saved.
   - Reproduced with a 1.5 s answer: I typed a description while `Saving...` showed. The form then said `Saved.`, and after a reload the description was empty.
   - `change` clears the status only when it is already `saved`.
   - Worth fixing in this round. Fix: remember that a field changed after the submit, and then do not show `Saved.`

4. **Minor.** `src/pages/FeedPage.tsx:174`: a late answer to a follow in the suggestions reloads the wrong list.
   - Reproduced with a 5 s answer: click `Follow`, switch to `Everyone`, `Load more`. The list fell from 21 to 11 items and the scroll position jumped from 5410 to 2311.
   - `feed.retry` reloads whichever list is shown at that moment.
   - Fix: reload only if `Following` is still the view.

5. **Minor.** `src/components/EmptyFollowingFeed.tsx:31`: after one follow succeeds, the feed reloads and removes the suggestions.
   - If a second follow is still waiting and then fails, no message shows. I reproduced this.
   - From reading the code, the focused button also disappears, so keyboard users lose their place.
   - Fix: move the focus to the feed (for example the `Following` switch) after the reload, and keep the failure visible.

6. **Minor.** `src/styles/Profile.css:87` (`.profile-bio`): line breaks in the description are saved but shown as spaces (`line one line two`). The form is a multi-line field, and post text keeps its breaks with `white-space: pre-line`. Fix: use the same rule here.

7. **Minor.** `tests/api/failures.test.ts:126-130`: the two new "deleted in the meantime" answers have no test. They are `404` at `server/routes/follows.ts:27` and `401` at `server/routes/meta.ts:44`. The stand-in database there already does this for posts, comments and likes. Fix: add `follow.createMany` with `P2003` and `user.update` with `P2025`.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/profile-follow-feed

- **Reviewed commit:** bcbab2b
- **Date:** 2026-12-26
- **Review type:** Full (scope: the fix commit on top of f5248ab; unchanged parts rest on Review 1)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (full run reported by the author, not repeated; I ran the changed test file)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (my run in Review 1; the author reports `54 passed, 0 failed` at four sizes after the fixes; not repeated)
- **Router & Deep Links:** PASS (router code unchanged since Review 1)
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Scope:** one commit, 10 files. No instruction file, package, server or migration file changed. The working copy is clean.
- **Type check, build, audit:** no type errors, the build completed, `found 0 vulnerabilities`.
- **API tests:** the commit changes one test file, `tests/api/failures.test.ts`, which uses no real database. I ran it: `tests 10`, `pass 10`, `fail 0`. It adds one test, which fits the step from 131 (my run in Review 1) to the recorded 132.
- **Finding 1 (long usernames): resolved.** With usernames of 32 characters, mostly `m`, and names of 80 wide letters, the sideways check returned `none` at 320, 375, 768 and 1280px on:
  - the feed with the composer and the navigation bar;
  - the suggestions, before and after a follow;
  - the personal feed;
  - another user's profile and the own profile;
  - `/settings`;
  - a post with that user's comment;
  - the Not Found profile.

  At 320px the post's edit form and both delete questions also returned `none`. Screenshots at 320px show the username wrapping inside the card.
- **Finding 2 (unusable answer to Save): resolved.** With `200 {}` injected, the form shows `Could not reach the server.` and the navigation bar stays with the user's name.
- **Finding 3 (`Saved.` over unsaved text): resolved.** Text typed during a 1.5 s answer leaves the status line empty. A second Save, without typing, shows `Saved.`
- **Finding 4 (late answer reloads the wrong list): resolved.** I repeated the test with a 4 s answer, a switch to `Everyone` and `Load more`. The list stayed at 20 posts and the scroll position at 5434, with no extra request. `Following` then showed the followed user's posts.
- **Finding 5 (several follows in the empty feed): resolved.**
  - Three quick follows with the third failing: two show `Following`, the third shows `Follow` with "This was not saved. Please try again.", and the focus stays on the clicked button.
  - A retry of the failed one works.
  - A failed unfollow keeps `Following` and shows the message.
  - When all three are undone, `Show their posts` disappears.
  - `Show their posts` loads the feed (10 posts) and moves the focus to the `Following` switch, also with Enter.
  - When that load fails, the error with `Try again` shows, the focus stays on `Following`, and `Try again` loads the posts.
  - At 320 and 375px all controls there, the new button included, are at least 44x44px.
- **Finding 6 (line breaks in the description): resolved.** A three-line description shows on three lines on the profile.
- **Finding 7 (missing tests): resolved.** The new test proves `404` for a follow of a user who was just deleted and `401 INVALID_TOKEN` for a profile edit of a deleted user, with nothing logged.
- **Console:** 0 errors and 0 warnings in every session. My filter left out the Vite and React DevTools lines and, in the width runs, lines containing `404` (from the Not Found page).
- **Texts:**
  - `specs/stage-3.md` section 4.7 describes the new behavior of the empty feed correctly.
  - The changed Follow and Widths rows and the new "Found and fixed in code review 1" list in `specs/stage-3-checks.md` match what I saw. The API row's total fits the evidence above. I did not repeat the row fingerprint.
  - The added lines have no em dash, connection string, token or absolute path.
- **Cleanup:** all 7 `review_` users were removed, and the post total is back to 20. My browser sessions are closed, and both servers still answer 200.

### Findings & Feedback

None.

### Verdict

APPROVED
