# Code Review: fix/google-button-english

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/google-button-english

- **Reviewed commit:** e524c86
- **Date:** 2026-12-26
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review); one statement in the changed spec is not fully true, see finding 1

### Evidence

- **Scope:** one commit on `main` at `9dab05d`. `git diff --name-only --no-renames main...HEAD` lists `specs/stage-3-checks.md`, `specs/stage-3.md` and `src/api/googleScript.ts`. No instruction file changed, so no rule change check was needed.
- **Type check and build:** both exit 0; the build says `66 modules transformed`.
- **Dependencies:** `package.json` is unchanged. Every package is on the allowed list at an exact version, and both overrides have a reason in `specs/stage-2.md` section 4.1. `src/` imports only `react` and `react-dom` from outside. `npm audit`: `found 0 vulnerabilities`.
- **API tests:** the first and only run passed: `tests 149`, `pass 149`, `fail 0`, exit 0. The branch changes no endpoint, permission, token or password code, so I did not audit those again.
- **Security:**
  - Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
  - The `postgresql://` matches are rule text, review text, known placeholders and a test address without a user.
  - There is no unsafe raw SQL and no `dangerouslySetInnerHTML`. No migration changed.
- **Google's real button (port 4173, browser language `en-US`):**
  - The visible text and the button's own name are English: `Sign in with Google` on `/auth/login`, `Sign up with Google` on `/auth/register`, at 320, 375, 768 and 1280px.
  - The sideways check gives `none` at all four widths on both screens. It also gives `none` right after narrowing 1280 to 375, 768 to 320 and 667 to 375px, and again after the redraw.
  - The iframe is 44px high. The visible button in the screenshots is about 40px high, as the spec says.
  - **The title of Google's iframe is still Hebrew** at every width and on both screens (finding 1).
- **Language comparison:** on another page of the app I loaded Google's script myself and drew the button with four combinations. No repository file was changed.

  | Script address | `locale` | Iframe title | Button text |
  | :--- | :--- | :--- | :--- |
  | `/gsi/client` (`main`) | none | Hebrew | Hebrew |
  | `/gsi/client` (this branch) | `en` | **Hebrew** | English |
  | `/gsi/client?hl=en` | `en` | English: `Sign in with Google Button` | English |
  | `/gsi/client?hl=en` | none | English | Hebrew |

- **Routes:** `/`, `/posts/p1`, `/posts/p3` and the profiles `alex_ai`, `elena_dev`, `b_montgomery_wellington` and `sara_codes`, at 1280, 768 and 375px: the sideways check gives `none` in all 21 cases.
- **Touch targets at 375px:** every measured link, field and button is at least 44px high, except the text link of a one-line post in the feed (finding 2).
- **Router:** the navigation test covers clicks, Back, Forward, direct links and refresh. The link from sign-in to sign-up shows the right button text, also after Back and Forward. That link replaces the history entry, as the code intends.
- **Edge cases:** the long name renders without overflow, `Sara Lin` shows `No posts yet`, and `/posts/p3` shows `No comments yet. Start the conversation!`. I did not separately check the initials badge or the empty tag filter; the branch does not touch them.
- **Console:** 0 errors and 0 warnings. I ignored only the Vite connection lines and the React DevTools banner.
- **The changed text:**
  - The "Not checked yet" item is replaced honestly. The real sign-in and the button height now have results, and the two cases still open with a real account are named.
  - My runs confirm the button's fit, its height, the clean console, the sign-in text, and the type check, build and test results.
- **Not verified by me:** the sign-in with a real Google account, the one user with a `googleSub`, and the complete focus outline. These rest on the user's and the author's reports. I also skipped a signed-in browser check, because nothing signed-in changed.
- **Cleanup:** my browser sessions are closed. The servers on 3005 and 4173 still run. `git status --short` is empty.

### Findings & Feedback

1. **Blocking: part of Google's button is still Hebrew for people who use a screen reader.** `src/api/googleScript.ts:6` and `:58`, `specs/stage-3.md:205`.
   - **Failure:** `locale: 'en'` changes the button's text, but not the `title` of the iframe around it. That title is the frame's accessible name. In the same browser it is still the Hebrew for "Button for signing in with a Google account", on a page marked `lang="en"`.
   - **Why it blocks:** the branch exists to fix this language problem, and the spec now says "Its text is always English, like the app". That is not true for the frame's name.
   - **Fix:** load the script from `https://accounts.google.com/gsi/client?hl=en` and keep `locale: 'en'`. Both are needed, as the table above shows. Update the code comment to say what each one does. After the fix, record in `specs/stage-3-checks.md` that the iframe title is English too.

2. **Minor: "the one exception to the 44-pixel rule for phones" is not exact.** `specs/stage-3.md:205`.
   - **Failure:** at 375px, the text link of a one-line post in the feed (`.post-body-link`, `src/components/PostCard.tsx:53`) is 317x24px. This is older than the branch, and the comment button on the same card also opens the post.
   - **Fix:** write "an exception to the 44-pixel rule for phones". Whether to enlarge that link is a separate change.

3. **Minor: the check result names only the sign-in screen.** `specs/stage-3-checks.md:143`.
   - The row does not mention the sign-up screen. I checked it: it says `Sign up with Google` at all four widths.
   - **Fix:** add the sign-up screen to the row when you re-check after finding 1.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: fix/google-button-english

- **Reviewed commit:** a00fd23
- **Date:** 2026-12-26
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Findings of Review 1

| Finding | Status | Evidence |
| :--- | :--- | :--- |
| 1. The frame's title was still Hebrew (Blocking) | Fixed | The script loads from `/gsi/client?hl=en`, and `locale: 'en'` stays. The title is now `Sign in with Google Button` on both screens at every width I measured. The new comment matches what I found in Review 1: `hl` sets the frame's title, `locale` sets the button's text. |
| 2. "the one exception" was not exact (Minor) | Fixed | `specs/stage-3.md:205` now says "an exception to the 44-pixel rule for phones". |
| 3. The check row named only the sign-in screen (Minor) | Fixed | The row names both screens, the frame's title and the widths 320, 375, 667 and 1280px. My measurements agree with it. |

### Evidence

- **Scope:** two commits on `main` at `9dab05d`. Changed: `src/api/googleScript.ts`, `specs/stage-3.md` and `specs/stage-3-checks.md`. Added: `reviews/google-button-english-review.md`. No instruction file changed, so no rule change check was needed.
- **Type check and build:** both exit 0; the build says `66 modules transformed`.
- **Dependencies:** `package.json` and the lockfile are unchanged, so the package check from Review 1 still holds. `npm audit`: `found 0 vulnerabilities`.
- **API tests:** one run, passed: `tests 149`, `pass 149`, `fail 0`, exit 0. No file in `server/` or `prisma/` changed, so I did not audit the endpoints, permissions, token or passwords again.
- **Security:**
  - Only `.env.example` is tracked, with 0 non-empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
  - Every current `postgresql://` match with a user part is a placeholder in an earlier review. The branch adds one mention, in the saved review text, without a password.
  - There is no unsafe raw SQL and no `dangerouslySetInnerHTML`.
- **Google's real button (port 4173):**
  - At 320, 375, 667, 768 and 1280px the button's name starts with `Sign in with Google` on `/auth/login` and `Sign up with Google` on `/auth/register`. No Hebrew is left in the frame's title or the button's name.
  - The sideways check gives `none` in all 10 cases. It also gives `none` right after narrowing 1280 to 375, 768 to 320 and 667 to 375px, and after the redraw, when the button fits the form again.
- **Script loading:** after moving from sign-in to sign-up, the page still has exactly one Google script. With the script blocked, `Google sign-in is not available right now.` shows. My first blocking pattern did not match the new address, so I repeated this with two patterns that did (`net::ERR_FAILED`).
- **Router:** the navigation test covers 12 direct links with refresh, clicks, Back and Forward, and the sideways check at three sizes.
- **Touch targets at 375px:** on `/`, `/posts/p1` and two profiles, only the known one-line post link is lower than 44px. It is older than this branch.
- **Edge cases:** the long name and `No posts yet` render correctly. I did not separately check the initials badge or the empty tag filter; the branch does not touch them.
- **Console:** 0 errors and 0 warnings. I ignored only the Vite connection lines and the React DevTools banner.
- **Saved report:** I read the saved Review 1 against the report I sent and saw no difference.
- **Not verified by me:** the sign-in with a real Google account, the one user with a `googleSub`, and the complete focus outline. These rest on the user's and the author's reports. I skipped a signed-in browser check, because nothing signed-in changed.
- **Cleanup:** my browser sessions are closed. The servers on 3005 and 4173 still run. `git status --short` is empty.

### Findings & Feedback

1. **Minor: the technology table still shows the script's address without the language.** `specs/stage-3.md:59`.
   - **Failure:** the table names `https://accounts.google.com/gsi/client`, while the app now loads it with `?hl=en`. It is the same script, so this is not wrong, only less exact.
   - **Fix (optional):** add `?hl=en` there, for example on `chore/stage-3-checks`.

### Verdict

APPROVED
