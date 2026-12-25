# Code Review: feature/auth-api

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/auth-api

- **Reviewed commit:** 6ce010b (one commit on top of `main` at 2db0f25)
- **Date:** 2026-12-26
- **Review type:** Full, with the rule change check (procedure from `git show main:.claude/agents/code-reviewer.md`)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (sideways check repeated by the navigation test; touch target sizes not repeated, they stand from `reviews/micro-animations-review.md`)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 50 passed, 0 failed` at each of 4 sizes)
- **Router & Deep Links:** PASS (covered by the navigation test)
- **Edge Cases Tested:** PASS (server cases tested here; the screen cases stand from the same earlier review)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

**Type check, build, packages**
- `npm run typecheck`: exit 0, no errors. `npm run build`: exit 0, `51 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`, exit 0.
- `package.json` adds only `argon2` 0.45.3 and `jose` 6.3.1. Both are on the allowed list and pinned exactly. The overrides are unchanged, and `specs/stage-2.md:79-80` gives their reasons.
- The installed versions and licenses of both packages and the five that `argon2` brings match `specs/stage-3-checks.md`: all MIT. The install script is `node-gyp-build`, as described.
- `src/` imports only `react` and `react-dom` besides relative paths.
- Not repeated: the security.snyk.io, web search and build provenance checks. My instructions do not allow those services.

**API tests**
- `npm run test:api`: `tests 80`, `pass 80`, `fail 0`, exit 0. Every file that uses `start()` also checks that the four table counts are unchanged.

**Live probe**
- I ran this branch's server on port 3011 with a random key, driven by a script outside the repository.
- **Key:** a missing or 31-character `JWT_SECRET` gives exit code 1, and the message does not show the value.
- **Tokens:** each of these answers `401 INVALID_TOKEN`: a token without `iat`, `iss`, `aud`, `exp` or `sub`; `exp` as text; a number as `sub`; an unknown `crit` header; a 9 KB token; an empty header. With two `Authorization` headers, bad then good, the answer is 401.
- **Restart:** the token works after a restart with the same key (200) and not with a new key (401).
- **Races:** two sign-ups with one username give one `201` and one `409 USERNAME_TAKEN`. Three identical sign-ups give one `201` and two `409 EMAIL_TAKEN`.
- **Timing of a refused sign-in, median of 25:** 83.2 ms for a wrong password, 83.5 ms for an unknown email.
- **Slow input:** a 15 KB hostile email took 26 ms and a 16 KB password 86 ms. The email pattern can be quadratic, but the 254-character check runs before it.
- **Load:** 60 sign-ins at once took 733 ms; `/api/health` answered in 68 ms meanwhile. Limiting attempts is planned for Stage 5.
- **Private fields:** the feed, profile, tags and comments answers have no `email`, `passwordHash` or `googleSub`. An author loaded inside a post also comes from the database without them.
- **Log:** the server log contained no key, token, password or hash.
- **Rows:** the probe signed up 6 users with `review_` usernames, `example.com` addresses and a made-up password, then deleted exactly those 6. The user count was the same before and after. The script used `server/db.ts` for the deletion, the two counts and one read of a post.

**Code reading**
- **Token:** HS256 only; the signature, expiry, issuer and audience are required. A database failure during the check answers 503, not 401 (tested).
- **Order of the checks:** body, then token, then not found, not allowed and input, as in section 4.6. The later branches add the `401` for visitors.
- **Answers:** `toUser` and `toMe` copy named fields only. Email is in `Me` and `Session` only.
- **Errors:** Express 5 passes rejected promises from the routes and the token check to the error handler. The one promise outside a request is finding 2.
- **Address:** the server listens on `127.0.0.1` only.
- **SQL:** no raw SQL calls in `server/`, `prisma/` or `tests/`.

**Migration**
- One added file. It adds three nullable columns and two unique keys, and changes no existing column or row. It matches `prisma/schema.prisma`. The extra blank line at its end is harmless.

**Secrets**
- Only `.env.example` is tracked, with empty values. `git log --all --oneline -- .env` prints nothing, and `.env` is ignored.
- `git grep "JWT_SECRET="` shows no value. The `postgresql://` matches, also in the history, are placeholders without a real password.

**Browser**
- `git diff --stat main...HEAD -- src index.html vite.config.ts` is empty. The frontend is also unchanged since af50c9d, which `reviews/micro-animations-review.md` approved.
- The navigation test at 1280x800, 768x1024, 375x667 and 320x700: `50 passed, 0 failed` and `console: 0 warnings, 0 errors` each, exit 0. The copies differ from the test only in the session name.
- The API server on port 3001 answered 401 to a bad token, so it runs this branch's code.

**`specs/stage-3-checks.md` section 1**
- Confirmed by my own runs or by reading: type check, build, test totals, 14 bad tokens and 4 malformed headers, hash settings, equal answers and similar times, restart, `JWT_SECRET`, navigation test, and the NUL fix (`main` has no such check).
- Not repeated: the two seed runs, because the reviewer may not run the seed. The code supports both statements: the length check runs before the database client is made.
- Not repeated: the row fingerprints (finding 3).

### Findings & Feedback

No Blocking findings.

1. **Minor - a failing test can leave a user in the database.** `tests/api/auth.test.ts:66-68`, `:83-85` and `:239`; `tests/api/helpers.ts:3`. These requests expect a refusal, so they do not record a user id. If a check ever broke and the server answered `201`, that user would stay, although the helper says rows are deleted "also when a test fails". The count check would report it but not remove it. **Fix:** in `start()`, let the shared `api` function record the user id of every `201` from `/auth/register`. The separate `trackUser` calls after sign-ups then become unnecessary.

2. **Minor - the made-up hash has no error handling.** `server/routes/auth.ts:22`. `madeUpHash` starts when the app is built, and nothing waits for it until a sign-in needs it. If hashing fails at that moment (for example, no memory), Node ends the process with an unhandled rejection and a raw stack trace. Stopping is acceptable; the raw output is not in line with the other start-up errors. **Fix:** make the hash in `server/index.ts` before `listen` and stop with a fixed message, or add a short comment that stopping is intended.

3. **Minor - the row fingerprint may not cover the new private fields.** `specs/stage-3-checks.md:26`, `:27` and `:33`. The fingerprint script in the working folder reads users through `createDb`, which leaves out `email`, `passwordHash` and `googleSub`. If that script produced these results, "all rows" and "rows unchanged" do not cover those three fields, and they are the ones the seed changes. **Fix:** say "without the three private fields", or repeat the check with them included in the hash and print only the final fingerprint.

4. **Minor - one non-English letter passes the username rule.** `server/validate.ts:110`. The text is turned into lower case before the check, so the Kelvin sign (U+212A) becomes `k`. I confirmed it: the sign-up answered `201` with a username ending in `k`. The stored name is valid and the unique key still holds, so this is harmless, but the spec allows only `a-z`, `0-9`, `_` and capital letters. **Fix:** test the original text with `/^[A-Za-z0-9_]{3,32}$/`, then lower-case it.

5. **Minor - rules without their own test.** `tests/api/auth.test.ts:88` and `:175-190`; `tests/api/posts.test.ts:176`. These worked in my probe or by reading, but nothing guards them: two sign-ups at once with the same username, a token without `iat`, `iss` or `aud`, and a NUL character in a comment. **Fix:** add these cases to the existing lists.

6. **Minor - the list of ready-made `argon2` binaries is not exact.** `specs/stage-3.md:62`. The package also has binaries for FreeBSD (x64 and arm64), so "on other systems `npm ci` compiles it" is too broad. **Fix:** add FreeBSD, or write "for example" as `README.md` does.

**Rule changes** (`CLAUDE.md` is the only instruction file changed)
- Checks removed, narrowed, made optional or moved: none.
- Frontmatter changes in agent files: none. `.claude/agents/code-reviewer.md` is identical to `main`'s.
- Workflow steps changed: none.
- What changed: the setup comments now name `JWT_SECRET` and `SEED_USER_PASSWORD`, the `db:seed` comment says it sets or removes the seeded users' password, and "Where things are" lists the new files. All of it matches the code.

### Verdict

APPROVED
