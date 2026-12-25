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

---

## Review 2

### Review Summary: chore/stage-3-setup

- **Reviewed commit:** b350f9f (scope: the changes since dfeb765; `main` is at 78eb6d0)
- **Date:** 2026-12-25
- **Review type:** Full, under `main`'s version of the reviewer instructions, with the rule change check (`.env.example` is not a Markdown file)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (no endpoint changed; the new contract is reviewed as text)
- **Security & Secrets Scan:** PASS for secrets; the specified check of `next` has a gap (finding 1)
- **Responsive Layout (desktop, 768px and 375px):** PASS (not repeated; stands from Review 3 of `reviews/micro-animations-review.md`)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (not repeated; same review)
- **Router & Deep Links:** PASS (not repeated; same review)
- **Edge Cases Tested:** PASS (not repeated; same review)
- **Console Hygiene:** PASS (not repeated; same review)
- **Text Accuracy (text-only review):** N/A (full review; the text was still checked)
- **Spec Match & Readability (checklist item 9):** FAIL (finding 1)

Of the 15 findings of Review 1, 13 are resolved, and finding 2 is resolved except for one leftover sentence (Minor). Finding 5 is not: the new rule for `next` stops the tab case, but another form of the same address still gets through. The fix is one sentence.

### Evidence

**No app code changed**
- `git diff --stat dfeb765 HEAD` and `git diff --stat af50c9d HEAD`, over the app code, tests and config, are both empty. The browser results above therefore still apply to the same code.
- The two running servers were not started, stopped or restarted.

**Static checks, run again**
- `npm run typecheck`: completed with no errors in its output.
- `npm run build`: `51 modules transformed`, `built in 78ms`.
- `npm audit`: `found 0 vulnerabilities`.
- `npm run test:api`: `tests 61`, `pass 61`, `fail 0`.

**Secrets**
- Only `.env.example` is tracked, and its values are empty. `.env` is ignored and has no history.
- `git grep "JWT_SECRET="` shows no value.
- `git grep "postgresql://"`, with the user part masked, shows rule text, review text, the known placeholders and the test address without a user. I did not repeat the masked search of the full history.

**Text hygiene**
- `git diff --check dfeb765 HEAD` is clean, and the added lines contain no non-ASCII character.

**The rule for `next`**
- **Node, refused as intended:** `//evil.example`, the same with a tab inside, `/\evil.example`, `https://evil.example` and `javascript:1`. `http://[` makes `new URL` throw.
- **Node, accepted but wrong:** `/.//evil.example` and `/x/..//evil.example` have the app's own origin, but their path is `//evil.example`. That path resolves to `http://evil.example`.
- **Browser, on the running app:** for `/.//evil.example` the origin check gives `true`. `history.pushState` with the resulting path throws `SecurityError`, and a link with that path points to `http://evil.example/`.

**Findings of Review 1**

| # | Result | Where |
| :--- | :--- | :--- |
| 1 | Resolved | `specs/stage-3.md:222`; the command is in `.env.example:15` |
| 2 | Resolved, with one leftover (finding 2) | `:223`, `:234`, `.env.example:19-20` |
| 3 | Resolved | `:175` agrees with `:157` |
| 4 | Resolved | `:204`; names the exception to `stage-2.md` section 4.7 |
| 5 | **Not resolved** (finding 1) | `:201` |
| 6 | Resolved | `:201`, last sentence |
| 7 | Resolved | `.claude/agents/code-reviewer.md:64` |
| 8 | Resolved | `:208` |
| 9 | Resolved | `:136` |
| 10 | Resolved, with one small mismatch (finding 4) | `:104-110`, `:133-134`, `:147` |
| 11 | Resolved, with one detail to add (finding 5) | `:118-120` |
| 12 | Resolved | `:202` |
| 13 | Resolved | `:235` |
| 14 | Resolved | `:319-322` |
| 15 | Resolved, with one rule to align (finding 6) | `:245`, `.claude/agents/code-reviewer.md:18` and `:58` |

### Findings & Feedback

**Rule changes** (dfeb765 compared with b350f9f; the changes before that are listed in Review 1)

No change is Blocking.
- **New permission:** the reviewer may run `npm run test:remove-user`, which deletes data. It is limited to a `review_` user that the reviewer created, and the commit message states it.
- **New check:** signed-in screens are tested with a user the reviewer signs up. `SEED_USER_PASSWORD` may not be used or asked for, and no token or password goes into the report.
- **Step 6 wording:** "only the author changes their content" became "permissions as in step 4". This follows finding 7 of Review 1. The relaxation behind it, comment deletion by the post's author, is stated in the message of dfeb765.
- **`CLAUDE.md`:** one addition: the agent does not run the `JWT_SECRET` command for the user. This is stricter. The workflow steps are unchanged.
- **Nothing** was removed or moved to the text-only review. The frontmatter is unchanged, `tools:` is still `Read, Grep, Glob, Bash`, and there is no other agent file.

**Blocking**

1. **The new rule for `next` still lets an outside address through.** `specs/stage-3.md:201`. Severity: Blocking (security weakness; finding 5 of Review 1 is not closed).
   - The rule checks the origin of the full address, then uses only the path, query and hash. `/.//evil.example` passes the check, but the path that is left is `//evil.example`, which is an outside address again.
   - With the current router, `pushState` throws, so a sign-in through such a link would fail on screen. Code that uses `location` or a link would leave the app.
   - My suggested fix in Review 1 had the same gap.
   - **Fix:** add "and the path that is left must not start with `//`", and say that a value `new URL` cannot read also leads to the feed. Name `/.//evil.example` next to the tab example, so that `feature/auth-screens` checks both.

**Minor**

2. **One sentence still has the old statement about the seed password.** `specs/stage-3.md:256`. "They can sign in only when `SEED_USER_PASSWORD` is set" is not exact: line 234 says the change takes effect when the seed runs. **Fix:** "only when the last seed ran with `SEED_USER_PASSWORD` set".

3. **The data model does not match the new seed rule.** `specs/stage-3.md:67` against `:234`. Line 67 says all three fields are empty for a seeded user without a password. Line 234 removes only the hash, so the email stays after an earlier seed with a password. **Fix:** let the seed remove the email too, or write in line 67 that the email may stay. Also say what the seed does with a password outside 8 to 128 characters, for example stop with a fixed message before it writes anything.

4. **Sign-in describes a value that is not text in two ways.** `specs/stage-3.md:110` against `:133`. Line 133 answers `400` for it. Line 110 names only "missing or empty", and says any other wrong value counts as wrong, which is `401`. **Fix:** write "missing, empty or not text" in line 110.

5. **Two first Google sign-ins can also collide on another key.** `specs/stage-3.md:119`. Both requests carry the same email and usually the same username, so the database may report one of those keys instead of `googleSub`. Code that follows the text literally could then answer `409 EMAIL_TAKEN` to the right person. **Fix:** "after any unique conflict, the server first looks for the `googleSub` again and signs that user in if it exists".

6. **The reviewer's list of database commands is not complete.** `.claude/agents/code-reviewer.md:17` against `:18`. Line 17 says the database is reached only through `npm run test:api` and `npm run dev:server`. Line 18 now also allows `npm run test:remove-user`. **Fix:** add it to line 17.

### Verdict

CHANGES REQUESTED

---

## Review 3

### Review Summary: chore/stage-3-setup

- **Reviewed commit:** e703646 (scope: the changes since b350f9f)
- **Date:** 2026-12-25
- **Review type:** Full, under `main`'s version of the reviewer instructions, with the rule change check (`.env.example` is not a Markdown file)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (not repeated, as requested; `61` passed in Review 2 on the same app code)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (not repeated; stands from Review 3 of `reviews/micro-animations-review.md`)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (not repeated; same review, `RESULT: 197 passed, 0 failed`)
- **Router & Deep Links:** PASS (not repeated; same review)
- **Edge Cases Tested:** PASS (not repeated; same review)
- **Console Hygiene:** PASS (not repeated; same review)
- **Text Accuracy (text-only review):** N/A (full review; the changed text was still checked)
- **Spec Match & Readability (checklist item 9):** PASS

All 6 findings of Review 2 are resolved. The fixes introduce no contradiction. Two optional Minor notes remain.

### Evidence

**No app code changed**
- `git diff --stat b350f9f HEAD` lists three files: `.claude/agents/code-reviewer.md`, `reviews/stage-3-setup-review.md` and `specs/stage-3.md`.
- `git diff --stat main HEAD` and `git diff --stat af50c9d HEAD`, over `src server prisma tests index.html package.json package-lock.json vite.config.ts 'tsconfig*.json'`, are both empty. The earlier browser and API test results therefore apply to the same code.
- The running servers were not touched, and no browser check or API test was run.

**Static checks, run again**
- `npm run typecheck`: exit 0. `npm run build`: exit 0, `built in 65ms`. `npm audit`: `found 0 vulnerabilities`.
- `package.json` and the lockfile are unchanged from `main`. No migration was added or edited.

**Secrets**
- Only `.env.example` is tracked, and all its values are empty. `.env` is ignored, and `git log --all --oneline -- .env` prints nothing.
- `git grep "JWT_SECRET="` shows only the empty line in `.env.example` and text about the command.
- `git grep "postgresql://"` and `git log -p --all -S "postgresql://"`, both with the user and password part masked: every address with a host points to `127.0.0.1`. The rest is rule text, review text and patterns. There is no Neon host.

**Text hygiene**
- `git diff --check` is clean for `main...HEAD` and for `b350f9f HEAD`.
- The lines added by this commit contain 0 non-ASCII characters. The whole branch has one such line, a `README.md` folder tree row with box-drawing characters. There is no em dash in the files I checked.

**The rule for `next`, in Node with my own inputs**
- **Refused because of the origin:** `//evil.example`, the same with a tab or a line feed inside, `/\evil.example`, `\\evil.example`, `///evil.example`, `https:evil.example`, `http://localhost:3000@evil.example/`, `javascript:alert(1)`, `data:text/html,x`.
- **Refused by the new `//` rule:** `/.//evil.example`, `/x/..//evil.example`, `/%2e//evil.example`, `/x/%2E%2e//evil.example`, `/.\/evil.example`, `/./\evil.example`, `/.` + tab + `//evil.example`, `http://localhost:3000//evil.example`.
- **Refused as unreadable:** `http://[` and `//`.
- **Accepted, correctly:** `/posts/p1`, `/?tag=ai#x`, `/profile/alex_ai?x=//evil.example`. Also `/%2F/evil.example`, which stays inside the app.
- **Random test:** 2,000,000 values built from slashes, backslashes, dots, encoded characters, control characters, schemes and hosts. 1,601,513 were accepted, and 0 of them resolved to another origin. 82 left a path that does not start with `/` (finding 1); they are harmless.

**Findings of Review 2**

| # | Result | Where |
| :--- | :--- | :--- |
| 1 | Resolved | `specs/stage-3.md:201`: the path may not start with `//`, an unreadable value leads to the feed, and both examples are named |
| 2 | Resolved | `:257`: "only when the last seed ran with `SEED_USER_PASSWORD` set", which agrees with `:234` |
| 3 | Resolved | `:234` removes emails and hashes, which agrees with `:67`; `:235` covers a value of the wrong length |
| 4 | Resolved | `:110` now says "missing, empty or not text", as `:133` does |
| 5 | Resolved | `:119`: after any unique conflict the server looks for the `googleSub` first; agrees with `:120` |
| 6 | Resolved | `.claude/agents/code-reviewer.md:17` names `npm run test:remove-user`, as `:18` does |

### Findings & Feedback

**Rule changes** (b350f9f compared with e703646; earlier changes are listed in Reviews 1 and 2)

No change is Blocking.
- **One change:** line 17 of `.claude/agents/code-reviewer.md` adds `npm run test:remove-user` to the commands that may reach the database. It grants nothing new: line 18 already allowed the command and limits it to a `review_` user that the reviewer created. The commit message states the change.
- **The command does not exist yet.** `specs/stage-3.md:246` says `feature/auth-screens` adds it. This is not a contradiction.
- **Nothing** was removed, narrowed, made optional or moved to the text-only review. The frontmatter is unchanged on the whole branch, `tools:` is still `Read, Grep, Glob, Bash`, and there is no other agent file. This commit does not change `CLAUDE.md`.

**Blocking**

None.

**Minor**

1. **A `blob:` value passes the rule and leaves a full address instead of a path.** `specs/stage-3.md:201`. Severity: Minor. `blob:http://localhost:3000/x` has the app's own origin, and its path is `http://localhost:3000/x`. It cannot leave the app, because that address has the same origin. The current router would match no route for it, so the person would see the "not found" screen instead of the feed. **Suggested fix:** write "that path must start with exactly one `/`" instead of "must not start with `//`". This covers both cases. It can also be done in `feature/auth-screens`.

2. **An empty seed password fits two rules when read literally.** `specs/stage-3.md:235` against `:234`. Severity: Minor. An empty value is also "outside 8 to 128 characters". The order of the lines makes the meaning clear. **Suggested fix:** "With any other value outside 8 to 128 characters the seed stops...".

### Verdict

APPROVED
