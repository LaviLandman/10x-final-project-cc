# Code Review: chore/stage-3-setup

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: chore/stage-3-setup

- **Reviewed commit:** dfeb765 (one commit on top of `main` at 78eb6d0)
- **Date:** 2026-12-25
- **Review type:** Full, under `main`'s version of the reviewer instructions, with the rule change check (`.env.example` is not a Markdown file)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (no endpoint changed; the new contract is reviewed as text below)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (not repeated; stands from Review 3 of `reviews/micro-animations-review.md`)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (not repeated; that review recorded `RESULT: 197 passed, 0 failed`)
- **Router & Deep Links:** PASS (not repeated; same review)
- **Edge Cases Tested:** PASS (not repeated; same review)
- **Console Hygiene:** PASS (not repeated; `console: 0 warnings, 0 errors` in the same review)
- **Text Accuracy (text-only review):** N/A (full review; the text was still checked, see findings 1 to 5)
- **Spec Match & Readability (checklist item 9):** FAIL (findings 1 to 5)

The spec is close. Every requirement and question in the course brief has an answer, and the approved plan is followed. Five statements in `specs/stage-3.md` are wrong, contradict each other, or do not hold against the existing code. Each is a small text fix, best made before the code branches build on them.

### Evidence

**Static checks**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `51 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`, exit 0. `package.json` is unchanged and its versions are exact.
- `npm run test:api`: exit 0, `tests 61`, `pass 61`, `fail 0`.
- Search for unsafe raw SQL calls in `server/`, `prisma/*.ts` and `tests/`: no match.

**Secrets**
- Only `.env.example` is tracked, and all its values are empty. `.env` exists, is ignored, and has no history.
- `git grep "JWT_SECRET="` shows no value.
- The `postgresql://` matches are the empty example address, search patterns, and the placeholders already recorded in `specs/stage-2-checks.md`. The history search was masked and showed no real credential.

**Browser checks**
- I did not run them. `git diff --stat af50c9d HEAD` over the app code, tests and config is empty, so the results of Review 3 still apply to the same code.
- The two running servers were left as they were.

**Text hygiene**
- `git diff --check` is clean. The only non-ASCII added line is the README file tree, which already uses those characters.
- The relative links in `specs/stage-3.md`, and the README links to `specs/`, exist.

**Course brief against `specs/stage-3.md`**
- **Functional and technical requirements:** all covered (sections 2.1 and 4.1 to 4.11).
- **The 7 planning questions:** all answered in section 5.
- **Spec-guideline questions:** all answered.
  - Sign-up and sign-in: 4.3.
  - JWT: 4.5 and 4.7.
  - Permissions table: 4.6.
  - Data model, endpoints, Follow and feed: 4.2, 4.4 and 4.8.
  - Acceptance and testing: 4.11, 6 and 7.
- **Not answered:** none. One troubleshooting hint is not carried over: the `Referrer-Policy: no-referrer-when-downgrade` header for the Google button on `localhost`. The brief marks it "if needed".

**`specs/ui-polish-checks.md` section 4 against Review 3**
- The UP-12 addition matches finding 1 and its suggested fix.
- The "Known and accepted" paragraph matches finding 2, including that `main` already behaved this way. Both are accurate.

**Consistency across files**
- Follow is in Stage 3 in `product.md`, `stage-2.md`, `CLAUDE.md` and `README.md`. I found no leftover "Follow in Stage 4".
- `README.md` and `CLAUDE.md` are right that requests still act as `alex_ai` today.
- Exceptions: findings 1, 2 and 7.

**GitHub**
- `git ls-remote origin main` gives 5e31f9b. The local `main` is 7 commits ahead, so it has not been pushed. This is information only.

### Findings & Feedback

**Rule changes** (`main` compared with the branch)

No change is Blocking.
- **Allowed packages widened:** `argon2`, `jose` and `google-auth-library` are added. The commit message says so.
- **Comment deletion relaxed:** from `feature/permissions` on, the post's author may also delete a comment. The commit message says so.
- **Source of the current user:** it may now also be "the checked token". `CLAUDE.md` states this in its Permissions rule.
- **Override reasons:** section 4.1 of `stage-3.md` is now accepted as well as `stage-2.md`. The commit message does not mention it. I do not count it as a weakening, because a written reason in a stage spec is still required.
- **Contract source extended:** `stage-3.md` is added, and it wins where the two specs differ.
- **Checklist item 8:** "only the author changes their content" became "permissions and token as in step 4", which is stricter overall.
- **Checks added:** permissions table, token, passwords, no contact with Google, and the `JWT_SECRET=` scan.
- **Nothing** moved from the full to the text-only review.
- **Frontmatter:** unchanged. `tools:` is still `Read, Grep, Glob, Bash`. There is no other agent file.
- **Workflow steps in `CLAUDE.md`:** unchanged.

**Blocking**

1. **The spec points to a command that is not there.** `specs/stage-3.md:216`. Severity: Blocking (wrong fact).
   - It says "`CLAUDE.md` has the command that prints one". `git grep randomBytes` over `CLAUDE.md`, `README.md`, `.env.example` and `specs/` finds it only in `.env.example:15`.
   - The setup steps in `CLAUDE.md` also mention only Neon's two connection strings, so AC3-19 would fail once the server requires `JWT_SECRET`.
   - **Fix:** say "`.env.example` has the command", or add the command to `CLAUDE.md`. Also state that `feature/auth-api` adds `JWT_SECRET` to the setup steps in `CLAUDE.md` and `README.md`.

2. **The spec contradicts itself on an empty `SEED_USER_PASSWORD`.** `specs/stage-3.md:217` and `:248`, `.env.example:19`, against `specs/stage-3.md:228`. Severity: Blocking (a false security statement).
   - Three places say that with an empty value the seeded users cannot sign in. Line 228 says the seed then leaves the fields as they are.
   - So after one seed with a password, emptying the variable does not stop those sign-ins, even after seeding again.
   - **Fix:** either the seed clears `passwordHash` when the variable is empty, or all three places say "Empty: the seed sets no password; one set earlier stays".

3. **The permissions table contradicts the token rules.** `specs/stage-3.md:170` against `:152`. Severity: Blocking (two different contracts).
   - Line 170 says every address answers `401 INVALID_TOKEN` to a bad token. Line 152 says `/api/health` and `/api/auth/...` do not look at the header, and `/api/auth/...` is a row in that table.
   - Line 152 is the right behavior: an old token must not block a new sign-in.
   - **Fix:** in line 170 write "Every address except `/api/health` and `/api/auth/...`".

4. **The "Google is not available" message can never be shown.** `specs/stage-3.md:129` and `:164`, against `src/api/client.ts` (`request`, the `response.status >= 500` branch) and `specs/stage-2.md:236`. Severity: Blocking (conflict with existing code and spec).
   - The frontend turns every `5xx` into `Could not reach the server.` and drops the server's code and message. The user would never see "Google sign-in is not available right now."
   - **Fix:** add to section 4.7 that a `503` with the code `GOOGLE_UNAVAILABLE` keeps its own message on the sign-in and sign-up screens, as an exception to `stage-2.md` section 4.7.

5. **The rule for `next` lets an outside address through.** `specs/stage-3.md:196`. Severity: Blocking (the stated check does not do what it claims).
   - The rule is one `/` that no `/` or `\` follows. Browsers remove tabs and line breaks from addresses. I ran the rule in Node: `"/\t/evil.example"` is accepted and resolves to the origin `http://evil.example`.
   - With the current router, `pushState` should refuse another origin and throw, so the likely result is a failed sign-in screen, not a redirect. Any code that uses `location` would redirect.
   - **Fix:** define the check by result: `new URL(next, location.origin).origin` must equal `location.origin`, and only its path, query and hash are used. Add a check with a tab in the value.

**Minor**

6. **The router cannot open an address with a query.** `specs/stage-3.md:196`, `src/router/useRouter.ts` (`navigate`). `navigate(to)` stores the full text as the path, so `/auth/login?next=/posts/p1` matches no route and shows "Page Not Found" until a refresh. **Fix:** state in section 4.7 that `feature/auth-screens` makes the router separate the path from the query.

7. **The reviewer file still has the old rule in step 6.** `.claude/agents/code-reviewer.md:63` says "only the author changes their content". That conflicts with step 4, which lets a post's author delete comments. **Fix:** "permissions as in step 4".

8. **"Buttons that would be refused are not shown" conflicts with scenario 1.** `specs/stage-3.md:202` against `:34`. A visitor does see like and `Follow`, which open the sign-in screen. **Fix:** name that exception. Also say that your own profile shows no `Follow` button.

9. **Suggestions can include yourself.** `specs/stage-3.md:131`. "Users the current user does not follow" includes the current user, and following them answers `400`. **Fix:** add "other than themselves", and an order for ties (for example by username).

10. **Some answers are not defined.** `specs/stage-3.md:98-134`. **Fix:** add these to sections 4.3 and 4.4:
    - Sign-in trims and lowercases the email, as sign-up does.
    - What an empty email or password text answers at sign-in.
    - The `400` messages for an empty `PATCH /api/me` and for a missing `credential`.
    - The order of the sign-up checks, and which `409` answers when both the email and the username are taken.

11. **Google sign-in has three gaps.** `specs/stage-3.md:110-115`. **Fix:** define each one:
    - The `EMAIL_TAKEN` message when the email belongs to another Google account. Only the password case has a message.
    - Two first sign-ins at the same moment: the one that loses on `googleSub` should sign in the existing user, not answer `500`.
    - Trying again when the username with 4 random digits is also taken.

12. **A late answer can sign out a new session.** `specs/stage-3.md:197`. A `401 INVALID_TOKEN` to a request sent with an old token would delete a newer token. **Fix:** delete the token only if it is still the one that request carried.

13. **The seed can fail on an email that is already taken.** `specs/stage-3.md:227`. Sign-up does not check who owns an address, so someone can register `alex_ai@example.com` before the seed sets it, and the unique key then refuses the update. **Fix:** say what the seed does, for example skip that user and print the username.

14. **The state between branches is unclear on screen.** `specs/stage-3.md:195`, `:199`, `:229` and `:311-314`. **Fix:** add one line per branch in section 8 for these two points:
    - `Sign out` is on `/settings`. It is needed in branch 3, but profile editing comes in branch 6.
    - Without a token the app does not ask `/api/me`, but the visitor's screens come only in branch 4.

15. **Later reviews have no safe way to test signed-in screens.** `.claude/agents/code-reviewer.md`, step 5. The reviewer may not read `SEED_USER_PASSWORD`, and signing up in the browser leaves a user it may not delete. **Fix:** before `feature/auth-screens`, define a method, for example answers replaced in the page or a test script that creates and removes its own user.

### Verdict

CHANGES REQUESTED
