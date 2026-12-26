# Code Review: feature/google-sign-in

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/google-sign-in

- **Reviewed commit:** 63182db
- **Date:** 2026-12-26
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS (my own malware web search got no results page, see Evidence)
- **API Tests (`npm run test:api`) & Contract:** PASS (one contract case has no test, finding 3)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** FAIL (passes when a page opens at each width; the sign-in screen scrolls sideways after the window gets narrower, finding 1)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of 1280x800, 768x1024, 375x667 and 320x700)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

**Build and packages**
- **Type check, build:** `npm run typecheck` exit 0. `npm run build` exit 0, `66 modules transformed`.
- **Packages:**
  - `google-auth-library` is pinned to exactly `11.4.1`. It is the only new direct dependency and is on the allowed list.
  - The lockfile adds 21 packages: the library and 20 others. All come from registry.npmjs.org with integrity hashes, and none has an install script. The library's integrity hash equals the one in the registry.
  - Licenses, read from the installed packages: MIT, Apache-2.0, BSD-3-Clause.
  - `npm audit`: `found 0 vulnerabilities`.
  - security.snyk.io lists `SNYK-JS-NODEFETCH-23982455` for `node-fetch` 3.3.2 and no entry for `google-auth-library` 11.4.1. I did not confirm the severity myself.
  - **Not repeated:** my "malicious" web searches returned HTTP 202 without results. The "no malware report" statement in the checks file therefore rests on the author's vetting.
  - `src/` imports only React and relative paths.

**API and token check**
- **API tests:** `npm run test:api`, run whole, exit 0: `tests 147, pass 147, fail 0`.
- **Token check (code read, including the library):**
  - The audience is compared strictly with the Client ID.
  - The issuer list is fixed.
  - `iat` and `exp` are required, with 300 seconds of clock tolerance.
  - The signature is always checked as RSA-SHA256 against Google's keys, so `none` and HS256 fail.
  - `email_verified` must be exactly `true`.
- **The tests notice a missing check:** in a private copy of `server/google.ts` I made 7 changes, one at a time:
  - no audience
  - `email_verified` accepted when truthy
  - `email_verified` always true
  - no time limit
  - no separate key load
  - decoding without verification
  - errors rethrown

  Each made `google-check.test.ts` fail (3 pass, 1 fail). The unchanged file passes 4 of 4. I did not mutate `googleUsers.ts`, because its tests need the shared database.
- **Account takeover and races:**
  - Recognition is by `sub` only.
  - A clash with a password account answers `409`, and the test compares that row before and after.
  - An unverified email answers `401`.
  - Three first sign-ins at the same moment create one user (tested).
- **Running server (3004):** a made-up credential answers `401 GOOGLE_SIGN_IN_FAILED`; an empty one `400`; an extra field `400 Unknown field: sub.`; broken JSON `400 INVALID_JSON`. An app built without a Google check answers `503 GOOGLE_UNAVAILABLE`.
- **Logging:** `logError` writes only the method, path, status and error class. The credential is never logged, and a test covers this.

**Secrets and server rules**
- Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
- The `postgresql://` matches are rule text, review text and known placeholders. The branch adds none.
- There is no raw SQL and no migration change. The server listens on `127.0.0.1`. No `dangerouslySetInnerHTML`.

**Browser (port 3016, stand-in for Google's script)**
- **Outside script:** 0 script tags on `/`, two posts and two profiles. It loads on the two auth screens. A signed-in user who opens `/auth/login` is redirected and the script is not loaded.
- **Opened at 320, 375, 768 and 1280:** both auth screens return `"none"` for the sideways check.
- **Clicks and late answers:**
  - A triple click sends one request.
  - An answer that arrives after leaving the form, or after switching from sign-in to sign-up, signs nobody in.
  - An account chosen after leaving sends no request.
  - A script that arrives after leaving draws nothing. The button appears on return, and `initialize` runs once.
- **`next`:** `/posts/p1` works. `//evil.example`, `https://evil.example/x`, `/.//evil.example`, `javascript:alert(1)` and `/auth/login` all lead to `/`.
- **Messages:** `409` and `503 GOOGLE_UNAVAILABLE` show the server's text. `500` and any other `503` show `Could not reach the server.` The typed email and password stay. A blocked script shows the hint with `role="status"`.
- **Refactored password form:** I signed up a `review_` user. A short password and a wrong password show the right message, empty the field and focus it. Sign-up returns to `next`, a refresh keeps the session, and sign-out clears the token. Result of the cleanup: `The user was removed.`
- **Edge cases at 375px:** the long name, the long post, the initials badge (`Elena Rostova avatar`) and the empty profile message are all fine. Like is 242x44, the navigation links are 44px high, and the form's submit button is 44px high.
- **Console:** 0 errors and 0 warnings in the navigation test and in my runs. I ignored the Vite connection lines and the React DevTools banner.

**Limits**
- I did not try a real Google sign-in or load Google's real script. `specs/stage-3-checks.md` states openly that the real sign-in is still open.
- I had no access to the running server's log. The logging result comes from the code and the test.
- The working copy is unchanged. My browser sessions are closed, and the servers on 3000, 3001, 3004 and 3016 are still running.

### Findings & Feedback

1. **Blocking: the sign-in and sign-up screens can scroll sideways after a phone is rotated or a window is narrowed.** `src/api/googleScript.ts:44-46`, `src/components/GoogleSignIn.tsx:19-28`, `src/styles/Auth.css` (`.google-button`).
   - **Failure:** the button's width is measured once and passed to Google as a fixed number of pixels. It is never measured again. With a stand-in that keeps the requested width in an inner frame:
     - 667 to 375: `page 387>375; page scrollX 12`
     - 768 to 320: `page 359>320; page scrollX 39`
   - **Why the author's check missed it:** the existing stand-in puts a plain `<button>` straight into the flex container, where it shrinks. With it the result is `"none"`.
   - **What is not proven:** I did not load Google's real script. That it keeps the fixed width is my inference from the pixel `width` option and from the code's own comment ("Google draws its button 200 to 400 pixels wide").
   - **Rule broken:** `CLAUDE.md`: "Nothing may scroll sideways at any width".
   - **Fix:** draw the button again when the width of its container changes, for example with a `ResizeObserver` that skips equal widths and is disconnected on unmount. Also stop the container from widening the page (`min-width: 0; overflow: hidden`). Check it with a fixed-width stand-in and record the narrowing case in the checks file.

2. **Minor: the 5-second limit does not cover a second key download.** `server/google.ts:27-30`.
   - **Failure:** `loadKeys()` discards its result, and `verifyIdToken` asks for the keys again. The library reuses them only when Google's answer had a `max-age` that has not run out. In my probe with an answer without `max-age`:
     - A second download that hangs left the request waiting (`downloads 2 | still waiting`, stopped after 2 seconds with a 200 ms limit).
     - A second download that fails gave `null`, so the user gets `401` instead of `503`.
   - With `max-age` set there is one download, so this should be rare. The spec promises `503` within 5 seconds without that condition.
   - **Fix:** return the `certs` from `loadKeys()` and pass them to `client.verifySignedJwtWithCertsAsync(credential, certs, clientId, [the two Google issuers])`. Add a test that the keys are loaded once per check.

3. **Minor: no test for the contract case "no Client ID is set".** `server/routes/auth.ts:74`, `tests/api/google.test.ts`.
   - `specs/stage-3.md` section 4.4 lists it as a reason for `503 GOOGLE_UNAVAILABLE`. The behaviour is right (I checked it), but the tests cover only "Google cannot be reached".
   - **Fix:** one test that serves the app without a `googleCheck` and expects `503 GOOGLE_UNAVAILABLE`.

4. **Minor: the button may be lower than 44px on phones.** `src/api/googleScript.ts:46`, `src/styles/Auth.css` (`.google-button`).
   - `min-height: 44px` applies to the container, not to Google's button. The stand-in is 40px high, and from memory Google's `large` size is 40px too. I did not measure the real one.
   - **Fix:** measure it during the hand check. If it is 40px, record it in `specs/stage-3.md` section 4.7 as an exception, because Google controls the size.

The rest of the changed spec and checks text matches what I could verify: 147 tests, 66 modules, 12 bad tokens, 20 packages, the licenses, and the `401` and `503` answers. "At 320px nothing scrolls sideways" is true for a page opened at 320px, but not after narrowing (finding 1).

### Verdict

CHANGES REQUESTED
