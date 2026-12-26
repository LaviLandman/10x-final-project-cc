# Code Review: chore/stage-3-checks

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: chore/stage-3-checks

- **Reviewed commit:** 740014b (base `main` 830b7a2)
- **Date:** 2026-12-26
- **Review type:** Full (`tests/navigation-headed.sh` is not Markdown), with the rule change check (`CLAUDE.md` changed). The procedure comes from `main`'s version; the reviewer file is identical on the branch.
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` in all 8 runs)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review). The text was still checked, and one fact is wrong (finding 1).

### Evidence

- **Scope:** 5 files changed: `CLAUDE.md`, `README.md`, `specs/stage-3-checks.md`, `specs/stage-3.md`, `tests/navigation-headed.sh`. No app, server, Prisma, package or lockfile change.
- **Type check and build:** `npm run typecheck` exit 0. `npm run build` exit 0, `66 modules transformed`.
- **Dependencies:**
  - All packages are on the allowed list, at exact versions. The two overrides (`effect`, `mysql2`) have their reasons in `specs/stage-2.md` section 4.1.
  - `src/` imports only relative paths, `react` and `react-dom`.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:** run once, with nothing of mine writing at the same time: `tests 149`, `pass 149`, `fail 0`, exit 0. Each test file also compares the five table counts at its end.
  - Every row of the section 4.6 table has its visitor, refused and allowed tests in `permissions.test.ts`. The last test there compares the table with the server's real routes.
  - No endpoint changed on this branch.
- **Security and secrets:**
  - Only `.env.example` is tracked, with empty values. `git log --all -- .env` prints nothing. `JWT_SECRET=` has no value anywhere.
  - Every `postgresql://` string with a user part, in the tree and in the history, is a short placeholder. None is a password.
  - No raw SQL calls and no `dangerouslySetInnerHTML`. No migration changed. `server/index.ts` listens on `HOST` and was seen on `127.0.0.1` only.
- **Navigation test:** 320x700, 375x667, 768x1024 and 1280x800, each as a visitor and with `SIGNED_IN=1`, against port 3017. All 8 runs: exit 0, `54 passed, 0 failed`, `console: 0 warnings, 0 errors`. The four signed-up users answered `404` afterwards.
- **Visitor mode:** the same paths, order and number of checks as on `main`. Only the label of step 11 changed.
- **Removal after an interruption:** 7 runs. SIGINT to the process group at four moments (one early, around sign-up), SIGTERM to the group and to the script alone, and SIGHUP. Each run ended by that signal within 3 seconds and printed `The user was removed.` The usernames from the six runs that got as far as printing one all answered `404`.
- **Failures of the script:**

| Case | Result |
| :--- | :--- |
| Sign-up answers `500` | Exit 1, `The test user could not sign up.` |
| Sign-up succeeds but its answer is lost | Exit 1, and the user is removed |
| Browser moved to another page during the run | 19 `FAIL` lines, exit 1, and the user is removed |
| Cleanup cannot remove the user | Exit 0 (finding 2) |

- **Only that user is removed:** the name has 10 random hex digits. `remove-user.ts` accepts only a `review_` name with an `example.com` address that is not a seeded user, and `screens.test.ts` tests this.
- **Password in the output:** none. The password is generated inline and never echoed, and a video recording starts only after sign-up.
- **Own browser walk:**
  - The sideways check gave `none` on 9 visitor screens and 5 signed-in screens at 1280, 768, 375 and 320px. At 375px every measured link, field and button is at least 44x44px.
  - Signed in, I published a post, liked it, commented, followed someone, opened `Following`, signed out, and used Back and Forward. All worked. The console held only the Vite connection lines and the React DevTools banner, with 0 page errors.
  - `sessionStorage` held only the token and `localStorage` was empty. The token was in no cookie and no request address.
  - The empty states, the wrapped long name and the labelled initials badge show correctly.
- **Section 7 against its sources:** I read the author's check scripts and logs in the scratchpad folder.
  - They support AC3-1, 2, 5, 8, 9, 10, 11, 16, 18 and 19 (AC3-19 with finding 3).
  - For AC3-6 I read the counting script and the server logs, which hold no token or hash. I did not repeat the database count.
  - AC3-3 rests on the user's own hand check, as recorded. The AC3-4 row says openly that it was not tried with a real account.
- **AC3-20:** `git ls-remote origin main` gives `5e31f9b`, so "GitHub still open" is true. The number of branches is wrong (finding 1).
- **README, `CLAUDE.md` and spec text:** the port descriptions, the Google origins, the one-hour token, the new file descriptions, the script address with `?hl=en` and the branch order match the code and the history.
- **Skipped:** any Google sign-in, as instructed. I did not make a new clone for AC3-19; I read the script and log of the author's run.
- **State afterwards:** the working tree is clean, my browser sessions and helper processes are closed, and the servers on 3000, 3001, 3005 and 3017 still run.

### Findings & Feedback

**Rule changes** (`CLAUDE.md` against `main`)
- Checks removed, narrowed, made optional or moved to the text-only review: none.
- Frontmatter changes: none. No file under `.claude/` or `.agents/` changed.
- Changes to the workflow steps: none.
- The changes are descriptive only: the Stage 3 status, one `.env` line about `VITE_GOOGLE_CLIENT_ID`, one line about `SIGNED_IN=1`, and two file names under `server/`.

1. **Blocking - `specs/stage-3-checks.md`, section 7, row AC3-20: wrong number of branches.**
   - **Failure:** the row says "The 9 Stage 3 branches merged so far". `git log --first-parent 78eb6d0..830b7a2` shows 8 merges: `chore/stage-3-setup`, `feature/auth-api`, `feature/auth-screens`, `feature/permissions`, `feature/profile-follow-feed`, `feature/google-sign-in`, `feature/profile-sign-out` and `fix/google-button-english`. The ninth branch in section 8 of the spec is this one, which is not merged. The rest of the sentence is true for the 8: all are `--no-ff`, and each last report ends in `APPROVED`.
   - **Fix:** write 8, and preferably name them, as `stage-2-checks.md` does for AC2-19.

2. **Minor - `tests/navigation-headed.sh:116-118`: a failed removal still exits 0.**
   - **Failure:** I ran a copy of the script from a folder where the removal command cannot work. It printed `The user ... was not removed`, the user was still in the database (`200`), and the exit code was 0. A caller that looks only at the exit code or the `RESULT:` line misses the leftover user. I removed that user afterwards.
   - **Fix:** in `cleanup`, keep the incoming `$?` and exit 1 when the removal fails. Update the "Exit code" line in the header.

3. **Minor - `specs/stage-3-checks.md`, section 7, row AC3-19: the differences from the documented steps are not all stated.**
   - **Failure:** the row names the other ports, but not that Vite ran with a separate configuration file outside the clone instead of `npm run dev`. That was needed because `vite.config.ts` always forwards `/api` to port 3001. It also does not say that `npm run db:seed` was not run, because the database already had the seed data.
   - **Fix:** add one sentence with both facts.

4. **Minor - `tests/navigation-headed.sh:52,209`: a mistyped mode runs as a visitor without a word.**
   - **Failure:** `SIGNED_IN=true` gave `54 passed, 0 failed` for the visitor walk. Someone could record that as a signed-in result. `PAUSE` and `SIZES` are checked, `SIGNED_IN` is not.
   - **Fix:** stop with a message when the value is not 0 or 1.

5. **Minor - `tests/navigation-headed.sh:117`: a misleading message when the sign-up itself failed.**
   - **Failure:** when the server refused the sign-up, the output was `There is no such user.` followed by `The user ... was not removed. Run: ...`, although nothing was left to remove.
   - **Fix:** treat "no such user" as already clean. This matters more once finding 2 is fixed.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: chore/stage-3-checks

- **Reviewed commit:** 51b85e3 (base `main` 830b7a2; changes since Review 1: `740014b..51b85e3`)
- **Date:** 2026-12-26
- **Review type:** Full, with the rule change check (`CLAUDE.md` changed). The procedure comes from `main`'s version; the reviewer file is identical on the branch.
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` in all 8 runs)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review); the changed text was checked and is correct.

### Evidence

- **Scope:** against `main`, the branch changes `CLAUDE.md`, `README.md`, `specs/stage-3-checks.md`, `specs/stage-3.md` and `tests/navigation-headed.sh`, and adds `reviews/stage-3-checks-review.md`. There is no app, server, Prisma, package or lockfile change. Since Review 1, only the script, two rows of section 7 and the saved review changed.
- **Type check and build:** `npm run typecheck` exit 0. `npm run build` exit 0, `66 modules transformed`.
- **Dependencies:** `package.json` and the lockfile are the same as on `main`, whose packages and overrides I checked in Review 1. `npm audit`: `found 0 vulnerabilities`.
- **API tests:** run whole, with nothing of mine writing at the same time: `tests 149`, `pass 149`, `fail 0`, exit 0. The full output is in `/private/tmp/claude-501/s/900481821481/scratchpad/rev2-t/api.log`. No endpoint changed.
- **Secrets:** only `.env.example` is tracked, and `.env` has no history. `JWT_SECRET=` has no value in any tracked file. The `postgresql://` strings with a user part are the known short placeholders (17 and 27 characters), in the tree and in the history. The added lines hold no token, home folder path or email address.
- **Navigation test, normal runs:** 320x700, 375x667, 768x1024 and 1280x800, each as a visitor and with `SIGNED_IN=1`. All 8 exit 0, with `54 passed, 0 failed` and `console: 0 warnings, 0 errors`. The four signed-in runs printed `The user was removed.`
- **Exit codes in the other cases:**

| Case | Exit | Output |
| :--- | :--- | :--- |
| One failing check (browser moved away during a step) | 1 | `53 passed, 1 failed`; the user is removed |
| Sign-up refused with `500` | 1 | `The test user could not sign up.`, then `There is no such user.`; the misleading "was not removed" line is gone |
| Sign-up succeeds, but its answer is lost | 1 | `The test user could not sign up.`, then `The user was removed.` |
| Removal cannot work (a copy of the script outside the project) | 1 | `54 passed, 0 failed`, then `FAIL  the user ... was not removed. Run: ...` |
| `SIGNED_IN` set to `true`, `yes`, `2` or ` 1` | 1 | `SIGNED_IN must be 0 or 1`, before any browser opens |
| `SIGNED_IN` empty | - | Counts as 0, the default |

- **Interruption by signals:** the new `exit "$status"` does not turn an interruption into a success.
  - SIGINT to the whole process group, as Ctrl+C sends it: 5 moments in the walk and 8 around the sign-up. All 13 ended by SIGINT.
  - SIGTERM (3 runs) and SIGHUP (2 runs), to the group or to the script alone: all ended by that signal.
  - Every run that had reached the sign-up printed `The user was removed.` The 4 earliest stopped before it and had nothing to remove.
  - SIGINT sent to the script process alone does not stop it: it finished normally, exit 0, with the user removed. This is how bash treats a SIGINT that its running command did not die from, and it is not what Ctrl+C does.
  - Tested with the only bash found on this machine, 3.2.57.
- **Leftover users:** every `review_nav_` name that appears in my logs answers `404`. I removed the one user of the "cannot work" case by hand.
- **Own browser walk:**
  - The sideways check gave `none` on 9 visitor screens and 5 signed-in screens at 1280, 768, 375 and 320px. At 375px every measured control is at least 44x44px.
  - Publish, like, comment, follow, `Following`, sign-out, Back and Forward work. The empty states show their messages.
  - The token was only in `sessionStorage`, in no cookie and no request address.
  - The console held only the Vite connection lines and the React DevTools banner, with 0 errors. My user was removed.
- **Section 7:**
  - AC3-20 now says 8 and names the 8 branches. They match the first-parent merges from `2db0f25` to `830b7a2`, and each last report ends in `APPROVED`. GitHub's `main` is still at `5e31f9b`, so "GitHub still open" is true.
  - AC3-19 now states the separate Vite configuration, its reason, and that `db:seed` was not run. This matches the author's script and `vite.config.ts`.
- **Saved review:** `reviews/stage-3-checks-review.md` holds the Review 1 report. The parts I compared (the start of the summary, the end of the evidence, all findings and the verdict) match what I returned.
- **Skipped:** any Google sign-in, as instructed. The clone of AC3-19 was not repeated.
- **State afterwards:** the working tree is clean, my browser sessions and helper processes are closed, and the servers on 3000, 3001, 3005 and 3017 still run. My logs are in `rev2-t` in the scratchpad folder.

### Findings & Feedback

**Rule changes** (`CLAUDE.md` against `main`)
- Checks removed, narrowed, made optional or moved to the text-only review: none.
- Frontmatter changes: none. No file under `.claude/` or `.agents/` changed.
- Changes to the workflow steps: none.
- `CLAUDE.md` did not change since Review 1. Its changes are descriptive only: the Stage 3 status, one `.env` line, one line about `SIGNED_IN=1`, and two file names under `server/`.

**Findings of Review 1**
1. Blocking, number of branches in AC3-20: fixed.
2. Minor, exit code after a failed removal: fixed, and the header says so.
3. Minor, missing facts in AC3-19: fixed.
4. Minor, mistyped `SIGNED_IN`: fixed.
5. Minor, misleading message after a refused sign-up: fixed.

**New findings:** None.

### Verdict

APPROVED
