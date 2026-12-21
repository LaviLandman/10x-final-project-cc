# CLAUDE.md - DevPulse

## What this product is

DevPulse is a small social network for people who build software and AI tools. Members post updates, like posts, comment, and look at each other's profiles.

We are in **Stage 2**: a Node.js server with a REST API and a PostgreSQL database (Neon) replace the Stage 1 mock data, and the three screens (Feed, Post, Profile) read from and write to the server. There is no sign-in yet (Stage 3). The full product description is in `specs/product.md`. The Stage 2 data model, API contract, and acceptance criteria are in `specs/stage-2.md`; the Stage 1 screens and routes are in `specs/stage-1.md`.

## How to run it

```bash
npm ci            # install exact dependencies from package-lock.json
test -f .env || cp .env.example .env   # once (never overwrites an existing .env): then write the Neon connection string into DATABASE_URL in .env
npm run dev       # start the dev server on http://localhost:3000
npx tsc --noEmit  # type check only
npm run build     # type check + production build into dist/
npm run preview   # serve the production build on http://localhost:4173
tests/navigation-headed.sh  # navigation test in a visible browser (needs agent-browser and npm run dev;
                            # BASE_URL=http://localhost:4173 tests the production build from npm run preview)
```

The database, server, and API test commands (`db:migrate`, `db:seed`, `db:reset`, `dev:server`, `test:api`) are planned in `specs/stage-2.md` section 4.8. Each Stage 2 branch adds its commands to this list when it builds them.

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
- Screens never define their own data. In Stage 2 the data comes from the API. The seed data lives in one file, typed with the `User`, `Post`, `Comment`, and `Like` entities in `src/types/` (`src/data/mockData.ts` until `feature/frontend-api` moves it to `prisma/`).
- The server checks every input, whatever the frontend checked, and answers every error with the status code and message in `specs/stage-2.md`. Error responses never show the connection string, database or Prisma error text, SQL, file paths, or stack traces.
- The database is reached only through Prisma; never build SQL from user text.
- Every screen must work at phone (375px), tablet (768px) and desktop width. Nothing may scroll sideways at any width: neither the page nor anything inside it (no rows that swipe sideways).
- Handle the edge cases: empty lists, long names, long posts, users without an avatar, loading, and a server that fails or does not answer.
- No personal details in code. No em dashes in text; use a normal hyphen.

## Secrets (the repository is public)

- The database connection string and any password or key live only in `.env`, which is git-ignored. `.env.example` lists the variable names with empty values and is committed.
- Never commit `.env`, and never write a connection string, password, or key into code, specs, reviews, commit messages, logs, or command output.
- The agent never reads or prints `.env` or `DATABASE_URL`. To check that `.env` exists and is ignored, use `test -f .env` and `git check-ignore .env`.
- Before every commit, `git grep "postgresql://"` must show no password.
- If a secret ever reaches a commit: stop and tell the user. The password must be changed in Neon (Reset password); deleting the file is not enough, because it stays in the history.

## How we work (workflow for the agent)

Follow these steps for every feature or fix, in this order. Do not skip any.

1. **Start from `main`.** Make sure it is clean and up to date.
2. **Make a branch** for the one feature or fix, for example `feature/api-posts` or `fix/avatar-fallback`. Never write feature code directly on `main`.
3. **Write the spec first.** On the branch, before any code, update the spec in `specs/` with the requirements and acceptance criteria this change needs. The spec change and the checks results (`specs/stage-N-checks.md`) go on the same branch as the code they describe, not on a separate `docs/` branch. A branch with only Markdown changes is for a change that stands alone (for example a correction to a spec).
4. **Plan and get approval.** Propose a plan: the files to change and what changes in each. Wait for the user to approve it before writing code.
5. **Build it** on the branch, following the approved plan. Keep the specs in `specs/` in line with what you build.
6. **Check it yourself:** `npx tsc --noEmit` and `npm run build` must pass, and `npm run test:api` once it exists. Check each acceptance criterion the change touches.
7. **Commit** on the branch with a clear message (`feat(...)`, `fix(...)`, `docs(...)`, `chore(...)`). Ask the user before committing unless they already approved the commit as part of a plan.
8. **Ask for a code review.** Dispatch the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on `git diff main...HEAD`. It runs the type check, the build, a dependency check with `npm audit`, the API tests and contract check (once the server exists), a secrets scan, and browser checks at desktop and phone widths. When the branch changes only Markdown (`.md`) files, it does a text-only review instead: it checks every fact, link and command in the changed text against the repository, and skips the type check, build, dependency, browser and navigation checks, except to repeat a run whose result the changed text reports. A branch that changes an instruction file (any file under `.claude/` or `.agents/`, or any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth; folder and file names in any letter case) is reviewed under `main`'s version of the reviewer instructions: when you dispatch that review, tell the reviewer to take its procedure from `git show main:.claude/agents/code-reviewer.md` and to do its rule change check. The review lists every check the branch removes or narrows. Known limit: the session works from the copies of this file and of the reviewer file that it loaded, which can be the branch's own version or an older one, not necessarily `main`'s. A branch that changes these safeguards can therefore be reviewed under its own rules; the user's go-ahead in step 11 is the last check.
9. **Save the review.** Save the subagent's report, word for word, to `reviews/<branch-name-without-prefix>-review.md` and commit it on the branch.
10. **Fix and re-review.** If the verdict is `CHANGES REQUESTED`, fix the findings on the same branch, commit, and run the review again. Append the new report to the same review file.
11. **Merge only when approved.** When the verdict is `APPROVED`, ask the user for the go-ahead, then merge with `git merge --no-ff <branch>` so the branch is visible in `git log --oneline --graph`.
12. **Never push** to GitHub without the user's explicit OK.

A branch is never merged without a saved review report that ends in `APPROVED`.

## Where things are

- `specs/` - product spec, Stage 1 and Stage 2 specs, and checklist results (`stage-1-checks.md`; `stage-2-checks.md` at the end of Stage 2).
- `reviews/` - one review report per merged branch.
- `.claude/agents/code-reviewer.md` - the code review subagent.
- `tests/navigation-headed.sh` - click-through navigation test (Back/Forward, refresh, no sideways scrolling, console) at desktop, tablet and phone size.
- `src/` - the app: `pages/` (screens), `components/`, `context/` (state), `router/`, `data/`, `types/`, `styles/`.
- `.env.example` - the names of the environment variables (`.env` itself is git-ignored).
- Added by later Stage 2 branches: `server/` (the API server), `prisma/` (schema, migrations, seed), `tests/api/` (API tests).
