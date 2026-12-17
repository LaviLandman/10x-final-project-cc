# CLAUDE.md - DevPulse

## What this product is

DevPulse is a small social network for people who build software and AI tools. Members post updates, like posts, comment, and look at each other's profiles.

We are in **Stage 1**: three screens (Feed, Post, Profile) in the browser, using mock data. There is no server and no database yet. The full product description is in `specs/product.md`. The screens, routes, and test criteria are in `specs/stage-1.md`.

## How to run it

```bash
npm ci            # install exact dependencies from package-lock.json
npm run dev       # start the dev server on http://localhost:3000
npx tsc --noEmit  # type check only
npm run build     # type check + production build into dist/
npm run preview   # serve the production build on http://localhost:4173
tests/navigation-headed.sh  # navigation test in a visible browser (needs agent-browser and npm run dev;
                            # BASE_URL=http://localhost:4173 tests the production build from npm run preview)
```

The navigation test needs `agent-browser`, installed once per machine (not part of `npm ci`; the app runs without it):

```bash
npm install -g agent-browser@0.45.1  # the browser automation CLI (the unscoped package, not @mastra/agent-browser)
agent-browser install                # download Chrome for Testing (on Linux: agent-browser install --with-deps)
```

## Ground rules for the code

- React 19 + TypeScript 7 + Vite 8, pinned to exact versions in `package.json`. No other runtime libraries.
- Before adding or upgrading any package: check it on security.snyk.io and the npm registry, search for "<package> <version> malicious", and confirm an approved license (MIT, Apache-2.0, BSD, ISC, MPL-2.0).
- Never start the dev server with `--host` (or `server.host`). It must stay on localhost only.
- No UI, CSS, or router libraries (no Tailwind, Bootstrap, MUI, `react-router-dom`). The router lives in `src/router/`.
- All mock data lives in `src/data/mockData.ts`, typed with the `User`, `Post`, `Comment`, and `Like` entities in `src/types/`. Screens never define their own data.
- Every screen must work at phone (375px), tablet (768px) and desktop width. Nothing may scroll sideways at any width: neither the page nor anything inside it (no rows that swipe sideways).
- Handle the edge cases: empty lists, long names, long posts, users without an avatar.
- No secrets or personal details in code. No em dashes in text; use a normal hyphen.

## How we work (workflow for the agent)

Follow these steps for every feature or fix, in this order. Do not skip any.

1. **Start from `main`.** Make sure it is clean and up to date.
2. **Make a branch** for the one feature or fix, for example `feature/feed-screen` or `fix/avatar-fallback`. Never write feature code directly on `main`.
3. **Build it** on the branch. Keep the specs in `specs/` in line with what you build.
4. **Check it yourself:** `npx tsc --noEmit` and `npm run build` must pass.
5. **Commit** on the branch with a clear message (`feat(...)`, `fix(...)`, `docs(...)`). Ask the user before committing unless they already approved the commit as part of a plan.
6. **Ask for a code review.** Dispatch the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on `git diff main...HEAD`. It runs the type check, the build, a dependency check, and browser checks at desktop and phone widths. When the branch changes only Markdown (`.md`) files, it does a text-only review instead: it checks every fact, link and command in the changed text against the repository, and skips the type check, build, dependency, browser and navigation checks, except to repeat a run whose result the changed text reports. A branch that changes an instruction file (any file under `.claude/` or `.agents/`, or any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth; folder and file names in any letter case) is reviewed under `main`'s version of the reviewer instructions: when you dispatch that review, tell the reviewer to take its procedure from `git show main:.claude/agents/code-reviewer.md` and to do its rule change check. The review lists every check the branch removes or narrows. Known limit: the session works from the copies of this file and of the reviewer file that it loaded, which can be the branch's own version or an older one, not necessarily `main`'s. A branch that changes these safeguards can therefore be reviewed under its own rules; the user's go-ahead in step 9 is the last check.
7. **Save the review.** Save the subagent's report, word for word, to `reviews/<branch-name-without-prefix>-review.md` and commit it on the branch.
8. **Fix and re-review.** If the verdict is `CHANGES REQUESTED`, fix the findings on the same branch, commit, and run the review again. Append the new report to the same review file.
9. **Merge only when approved.** When the verdict is `APPROVED`, ask the user for the go-ahead, then merge with `git merge --no-ff <branch>` so the branch is visible in `git log --oneline --graph`.
10. **Never push** to GitHub without the user's explicit OK.

A branch is never merged without a saved review report that ends in `APPROVED`.

## Where things are

- `specs/` - product spec, Stage 1 spec, and checklist results (`stage-1-checks.md`).
- `reviews/` - one review report per merged branch.
- `.claude/agents/code-reviewer.md` - the code review subagent.
- `tests/navigation-headed.sh` - click-through navigation test (Back/Forward, refresh, no sideways scrolling, console) at desktop, tablet and phone size.
- `src/` - the app: `pages/` (screens), `components/`, `context/` (state), `router/`, `data/`, `types/`, `styles/`.
