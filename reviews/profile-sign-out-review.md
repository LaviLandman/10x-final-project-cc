# Code Review: feature/profile-sign-out

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/profile-sign-out

- **Reviewed commit:** 46d436b
- **Date:** 2026-12-26
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (first run; the branch changes no endpoint)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (320px too)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of four sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review); the changed text was checked anyway, see finding 1

### Evidence

- **Scope:** `git diff main...HEAD` changes 4 files: `specs/stage-3-checks.md`, `specs/stage-3.md`, `src/pages/ProfilePage.tsx` and `src/styles/Profile.css`. There is no server, package, migration or instruction-file change. `main` is `5d8e036`.
- **Type check and build:** both exit 0. The build prints `66 modules transformed`.
- **Dependencies:**
  - `package.json` is unchanged. Every package is on the allowed list at an exact version.
  - Both `overrides` have their reason in `specs/stage-2.md:79-80`.
  - `npm audit`: `found 0 vulnerabilities`.
  - `src/` imports only relative paths and React.
- **API tests:** one full run, exit 0: `tests 149`, `pass 149`, `fail 0`. No count comparison failed, so I did not run it again. The type check, build, audit and navigation tests ran at the same time. None of them writes to the database.
- **The author's first run (3 failures):** I found nothing that suggests a defect in `follows.test.ts` or `meta.test.ts`.
  - Both files pass in my run, and the branch changes no code they use.
  - Each file's closing step compares five table counts with those at its start (`tests/api/helpers.ts`, `finish`). In a small stand-alone test, a failure in such a step was reported as the whole file failing, which is how section 6 describes these two.
  - Outside use of the shared database is therefore a plausible cause. It is not proven, because the output was not kept.
- **Security:**
  - No server code changed, so I did not re-audit the token and password code. Their API tests pass.
  - Searches for unsafe raw SQL calls and for `dangerouslySetInnerHTML` found nothing. The server listens on `127.0.0.1`.
  - Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
  - Tracked strings shaped like a connection string with a password are only in the four review files that already hold known placeholders. This branch adds none.
- **Own profile and others:**
  - `Settings` and `Sign out` show on the user's own profile, also when it is opened with an uppercase address.
  - `/profile/alex_ai` shows only `Follow`. A visitor on the review user's profile sees only `Follow`.
- **Widths:** the three-part sideways check printed `"none"` at 320x700, 375x667, 768x1024 and 1280x800 in all of these cases:
  - the user's own profile with a name of 80 `W`;
  - the user's own profile with a 32-character username;
  - another user's profile, and the visitor's view.

  Six seeded screens also printed `"none"` at 375, 768 and 1280px: `/`, `/posts/p1`, `/posts/p3`, and the profiles `elena_dev`, `b_montgomery_wellington` and `sara_codes`.
- **Touch targets:** at 320 and 375px both buttons are 95x44, side by side. The back link is 141x44, the profile pill 44x44 and the like button at least 105x44. At 768 and 1280px with a mouse the two buttons are 95x41, which the spec allows.
- **Sign out:** the token is gone from `sessionStorage`, and the visitor's feed shows at `/`. The button on `/settings` still works.
- **Back, Forward, refresh:** Back shows the profile as a visitor, without the two buttons. Forward and a refresh keep the visitor's state. Back after separate page loads never showed a signed-in screen.
- **Keyboard:** Tab goes from `Settings` to `Sign out` with a visible focus outline, and Enter signs out.
- **Double click:** a fast double click ends on the visitor's feed at all four widths.
- **Late answers:** a like that answered 2.5 seconds late, after the sign-out, changed nothing and showed no liked post. A late `401 INVALID_TOKEN` did not open the sign-in screen or the session message.
- **Empty state and missing picture:** `No posts yet` shows, and the initials badge is labelled `Review M avatar`.
- **Console:** 0 errors and 0 warnings. I ignored only the Vite connection lines and the React DevTools banner.
- **Not tested separately:** an empty tag filter and a post without comments. The branch does not touch them.
- **Changed text:**
  - True: the spec sentence, the base commit, the tool versions, `66 modules`, `149` tests, the audit result, and the button and width rows.
  - The public posts list has one post created at 09:41:47 (+0200), just before the feature commit at 09:43:08. That fits "a post published in the app" around the first run.
  - The added lines contain only ASCII characters. No reference to the removed class `profile-settings-link` is left.
- **Cleanup:** all three review users were removed with `test:remove-user`, and the browser sessions are closed. No test or review rows show in the newest 50 posts. `git status` is clean. The servers on 3005 and 3017 still run, and I did not touch 3000 or 3001.

### Findings & Feedback

1. **Minor:** `specs/stage-3-checks.md:158`.
   - **Failure:** the text says a published post "explains" the failed `POST /posts` test. That is stronger than the evidence. The row-count comparison named `POST /posts` is in `tests/api/permissions.test.ts`. A post that appears there and stays should also fail that file's closing count check. In my stand-alone test, the runner reported such a failure separately, next to the failed test. The text lists `follows.test.ts` and `meta.test.ts` as the other two failures, not `permissions.test.ts`. So the list or the explanation is probably incomplete.
   - **Fix:** write "may explain" instead of "explains", and say that the full output of that run was not kept.

2. **Minor (observation, no change needed on this branch):** `src/pages/ProfilePage.tsx:125`.
   - **Failure:** a slow second click on `Sign out` can land on a post that has loaded at the same spot in the feed, and opens a post or a profile. At 1280px a post was under the pointer 200 ms after the click. The person is already signed out, so nothing can be changed. At 1280px the existing button on `/settings` does the same.
   - **Fix:** none needed. If it bothers users, handle it once in `signOut` for both buttons.

3. **Minor (observation, no change needed on this branch):** `src/context/AppContext.tsx`, `signOut`.
   - **Failure:** after a sign-out by keyboard the focus falls back to the page body, so a screen reader is not told that the screen changed. The next Tab reaches `Sign in`, so keyboard use still works. `signOut` is shared code that this branch does not change.
   - **Fix:** in a later change, move the focus to the new screen's heading after a sign-out.

### Verdict

APPROVED
