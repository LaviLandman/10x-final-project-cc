# CLAUDE.md - DevPulse

## What this product is

DevPulse is a small social network for people who build software and AI tools. Members post updates, like posts, comment, and look at each other's profiles.

**Stage 2 is complete**: a Node.js server with a REST API and a PostgreSQL database (Neon) replace the Stage 1 mock data, and the three screens (Feed, Post, Profile) read from and write to the server. Small UI changes after it are in `specs/ui-polish.md`. **Stage 3 is complete** (`specs/stage-3.md`): sign-up and sign-in (also with Google), permissions, profile editing, Follow and a personal feed. A request without a sign-in is a visitor, who reads everything and changes nothing. The full product description is in `specs/product.md`. The Stage 2 data model, API contract, and acceptance criteria are in `specs/stage-2.md`; the Stage 1 screens and routes are in `specs/stage-1.md`.

## How to run it

```bash
npm ci            # install exact dependencies (Node 24 or newer; also generates the Prisma client)
test -f .env || cp .env.example .env   # once (never overwrites an existing .env): then write into .env Neon's two
                                       # connection strings, DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct), and
                                       # JWT_SECRET (the API server does not start without it; .env.example has the command)
                                       # and, optionally, SEED_USER_PASSWORD (lets you sign in as the seeded users)
                                       # and VITE_GOOGLE_CLIENT_ID (shows the Google button; .env.example says where it comes from)
npm run db:migrate   # apply the migrations to the Neon database (after cloning, and after pulling a new migration)
npm run db:seed      # load the seed data (safe to run again: nothing is duplicated); sets or removes the seeded users' password
npm run db:reset     # delete ALL data, re-apply the migrations and re-seed (asks first)
npm run db:generate  # regenerate the Prisma client after a change to prisma/schema.prisma
npm run dev       # start the dev server on http://localhost:3000 (/api goes to the API server)
npm run dev:server  # start the API server on http://127.0.0.1:3001 (restarts on code changes)
npm run test:api  # API tests against the database in DATABASE_URL (they delete only the rows they create)
npm run test:remove-user -- review_x  # delete a user you signed up in the app for a check: only a username that starts
                  # with review_ and has an example.com address (specs/stage-3.md section 4.11)
npm run typecheck # type check only: the frontend (tsconfig.json) and the Node code (tsconfig.node.json)
npm run build     # both type checks + production build into dist/
npm run preview   # serve the production build on http://localhost:4173 (/api goes to the API server)
tests/navigation-headed.sh  # navigation test in a visible browser (needs agent-browser, npm run dev:server and npm run dev;
                            # BASE_URL=http://localhost:4173 tests the production build from npm run preview;
                            # SIGNED_IN=1 walks as a user that the test signs up and deletes again;
                            # with a different SESSION=<name> each, sizes can run in parallel)
```

The commands are described in `specs/stage-2.md` section 4.8. The app needs both servers, each in its own terminal: `npm run dev:server` and `npm run dev` (or `npm run preview`). Vite forwards every `/api` request to the API server on `127.0.0.1:3001`; with the API server stopped, the screens show `Could not reach the server.`

The navigation test needs `agent-browser`, installed once per machine (not part of `npm ci`; the app runs without it):

```bash
npm install -g agent-browser@0.45.1  # the browser automation CLI (the unscoped package, not @mastra/agent-browser)
agent-browser install                # download Chrome for Testing (on Linux: agent-browser install --with-deps)
```

## Ground rules for the code

- Frontend: React 19 + TypeScript 7 + Vite 8, pinned to exact versions in `package.json`. No other runtime libraries in the frontend.
- Server: Node.js 24 running TypeScript with its built-in type stripping, Express, and Prisma (ORM and migrations) on PostgreSQL. Any other server package needs the user's approval first.
- Before adding or upgrading any package: check it on security.snyk.io and the npm registry, search for "<package> <version> malicious", confirm an approved license (MIT, Apache-2.0, BSD, ISC, MPL-2.0), and run `npm audit`. Pin exact versions.
- Never start the dev server with `--host` (or `server.host`). It must stay on localhost only. The API server listens on `127.0.0.1` only.
- No UI, CSS, or router libraries (no Tailwind, Bootstrap, MUI, `react-router-dom`). The router lives in `src/router/`.
- Screens never define their own data. In Stage 2 the data comes from the API. The seed data lives in one file, `prisma/seed-data.ts`, typed with the `User`, `Post`, `Comment`, and `Like` entities in `src/types/`. All server requests go through `src/api/`.
- The server checks every input, whatever the frontend checked, and answers every error with the status code and message in `specs/stage-2.md` and `specs/stage-3.md`. Error responses never show the connection string, database or Prisma error text, SQL, file paths, or stack traces.
- Permissions (`specs/stage-3.md` sections 4.5 and 4.6): the server decides who the user is from the signed token only, never from a value in the request. A new endpoint that changes data or returns private data gets a row in the permissions table and a test for a visitor (`401`), a user who may not (`403`) and a user who may. Hiding a button is not a permission check.
- The token goes only in the `Authorization` header and in `sessionStorage`, never in a cookie or an address. User text is never put into the page as HTML.
- The database is reached only through Prisma; never build SQL from user text. A schema change gets a new migration in `prisma/migrations/`; a migration already on `main` is never edited.
- `npm run db:reset` (and `prisma migrate reset`) deletes all data. The agent runs it only after the user agrees in that moment; Prisma itself refuses it from an AI agent without that consent.
- Every screen must work at phone (375px), tablet (768px) and desktop width. Nothing may scroll sideways at any width: neither the page nor anything inside it (no rows that swipe sideways).
- Handle the edge cases: empty lists, long names, long posts, users without an avatar, loading, and a server that fails or does not answer.
- No personal details in code. No em dashes in text; use a normal hyphen.

## Secrets (the repository is public)

- Never put a password or a password hash in an API answer, and never log a password, a hash, a token or `JWT_SECRET`. A token leaves the server only in the sign-up and sign-in answers. Tests use only made-up `example.com` addresses and made-up passwords.
- The database connection string and any password or key live only in `.env`, which is git-ignored. `.env.example` lists the variable names with empty values and is committed.
- Never commit `.env`, and never write a connection string, password, or key into code, specs, reviews, commit messages, logs, or command output.
- The agent never reads or prints `.env`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET` or `SEED_USER_PASSWORD`. The user writes these values into `.env` (the command that prints a `JWT_SECRET` is in `.env.example`; the agent does not run it for them). To check that `.env` exists and is ignored, use `test -f .env` and `git check-ignore .env`.
- Before every commit, `git grep "postgresql://"` must show no password, and `git grep "JWT_SECRET="` no value.
- If a secret ever reaches a commit: stop and tell the user. The password must be changed in Neon (Reset password), or a new `JWT_SECRET` made; deleting the file is not enough, because it stays in the history.

## How we work (workflow for the agent)

Follow these steps for every feature or fix, in this order. Do not skip any.

1. **Start from `main`.** Make sure it is clean and up to date.
2. **Make a branch** for the one feature or fix, for example `feature/api-posts` or `fix/avatar-fallback`. Never write feature code directly on `main`.
3. **Write the spec first.** On the branch, before any code, update the spec in `specs/` with the requirements and acceptance criteria this change needs. The spec change and the checks results (`specs/stage-N-checks.md`, or `specs/ui-polish-checks.md` for a change described in `specs/ui-polish.md`) go on the same branch as the code they describe, not on a separate `docs/` branch. A branch with only Markdown changes is for a change that stands alone (for example a correction to a spec).
4. **Plan and get approval.** Propose a plan: the files to change and what changes in each. Wait for the user to approve it before writing code.
5. **Build it** on the branch, following the approved plan. Keep the specs in `specs/` in line with what you build.
6. **Check it yourself:** `npm run typecheck`, `npm run build` and `npm run test:api` must pass. Check each acceptance criterion the change touches.
7. **Commit** on the branch with a clear message (`feat(...)`, `fix(...)`, `docs(...)`, `chore(...)`). Ask the user before committing unless they already approved the commit as part of a plan.
8. **Ask for a code review.** Dispatch the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on `git diff main...HEAD`. It runs the type check, the build, a dependency check with `npm audit`, the API tests and contract check (once the server exists), a secrets scan, and browser checks at desktop and phone widths. When the branch changes only Markdown (`.md`) files, it does a text-only review instead: it checks every fact, link and command in the changed text against the repository, and skips the type check, build, dependency, browser and navigation checks, except to repeat a run whose result the changed text reports. A branch that changes an instruction file (any file under `.claude/` or `.agents/`, or any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth; folder and file names in any letter case) is reviewed under `main`'s version of the reviewer instructions: when you dispatch that review, tell the reviewer to take its procedure from `git show main:.claude/agents/code-reviewer.md` and to do its rule change check. The review lists every check the branch removes or narrows. Known limit: the session works from the copies of this file and of the reviewer file that it loaded, which can be the branch's own version or an older one, not necessarily `main`'s. A branch that changes these safeguards can therefore be reviewed under its own rules; the user's go-ahead in step 11 is the last check.
9. **Save the review.** Save the subagent's report, word for word, to `reviews/<branch-name-without-prefix>-review.md` and commit it on the branch.
10. **Fix and re-review.** If the verdict is `CHANGES REQUESTED`, fix the findings on the same branch, commit, and run the review again. Append the new report to the same review file.
11. **Merge only when approved.** When the verdict is `APPROVED`, ask the user for the go-ahead, then merge with `git merge --no-ff <branch>` so the branch is visible in `git log --oneline --graph`.
12. **Never push** to GitHub without the user's explicit OK.

A branch is never merged without a saved review report that ends in `APPROVED`.

## Where things are

- `specs/` - product spec, Stage 1, Stage 2 and Stage 3 specs, and checklist results (`stage-1-checks.md`, `stage-2-checks.md` and `stage-3-checks.md`). `ui-polish.md` holds the UI changes made after Stage 2 (section 1: the Stage 1 UI follow-ups), and `ui-polish-checks.md` their check results.
- `reviews/` - one review report per merged branch.
- `.claude/agents/code-reviewer.md` - the code review subagent.
- `tests/navigation-headed.sh` - click-through navigation test (Back/Forward, refresh, no sideways scrolling, console) at desktop, tablet and phone size.
- `src/` - the app: `pages/` (screens), `components/`, `context/` (the current user and the session), `api/` (the requests to the API server, and the token in `session.ts`), `hooks/`, `router/`, `types/`, `styles/`.
- `.env.example` - the names of the environment variables (`.env` itself is git-ignored).
- `prisma/` - `schema.prisma` (the data model), `migrations/` (the SQL migrations), `seed.ts`, `seed-data.ts` (the seed data), `seed-passwords.ts` (sign-in for the seeded users), and `generated/` (the Prisma client; git-ignored, made by `npm ci` and `npm run db:generate`).
- `prisma.config.ts` - the Prisma command settings (schema, migrations, seed, and the direct database address from `.env`).
- `tsconfig.node.json` - the type check for the TypeScript that Node runs (`prisma/`, `server/` and `tests/api/`); `tsconfig.json` is the frontend's.
- `.npmrc` - `engine-strict=true`, so `npm ci` stops on a Node version older than 24.
- `server/` - the API server: `app.ts` (the Express app), `index.ts` (starts it on `127.0.0.1`), `currentUser.ts` (the token check on every request), `tokens.ts` and `passwords.ts`, `google.ts` (the check of Google's token) and `googleUsers.ts`, `routes/` (the endpoints), `validate.ts` (the input checks), `errors.ts` (the error answers).
- `tests/api/` - the API tests (Node's test runner), one file per group of endpoints, with `helpers.ts`, and `remove-user.ts` (the command that deletes a check's user).
