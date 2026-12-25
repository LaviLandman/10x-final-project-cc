# Stage 3 Checks - DevPulse

Results of the checks for [`stage-3.md`](stage-3.md), run by the agent. Each branch adds its own section; the full checklist (AC3-1 to AC3-20) follows on `chore/stage-3-checks`.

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
| API tests | PASS | `npm run test:api`: `tests 80`, `pass 80`, `fail 0`, with a random test key. The fingerprint of all rows (users, posts, comments, likes) was the same before and after. |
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
