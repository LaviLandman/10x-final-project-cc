# Code Review: chore/stage-2-setup

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: chore/stage-2-setup

- **Reviewed commit:** 0bfd271
- **Date:** 2026-12-21
- **Review type:** Full (`.gitignore` and `.env.example` are not Markdown). The branch changes instruction files, so the procedure, checks and this format come from `git show main:.claude/agents/code-reviewer.md`, with the rule change check.
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:** `git log --oneline main..HEAD` shows one commit, `0bfd271 chore(stage-2): ...`. `git diff --stat main...HEAD`: 7 files, 446 insertions, 42 deletions. `git diff --name-only --no-renames main...HEAD`: `.claude/agents/code-reviewer.md`, `.env.example`, `.gitignore`, `CLAUDE.md`, `specs/product.md`, `specs/stage-1-checks.md`, `specs/stage-2.md`. `server/`, `prisma/` and `tests/api/` do not exist ("No such file or directory").
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Production build:** `npm run build` exited 0: `37 modules transformed`, `built in 123ms`. `dist/` is git-ignored (`git check-ignore dist` printed `dist`), and `git status --short` is empty afterwards.
- **Zero-dependency check (main's rule):** `package.json` has `dependencies` `react` and `react-dom` (19.3.1), and `devDependencies` `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`, all exact. The branch does not change `package.json` or `package-lock.json` (diff is 0 lines). A grep of `src/` for imports that are neither relative nor `react`/`react-dom` found nothing (grep exit 1). `npm audit` was not run: main's rules allow no external service except `git ls-remote`.
- **Secrets scan (extra, read-only):**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` prints nothing.
  - `git grep -n "postgresql://"` matches only command text in `.claude/agents/code-reviewer.md:41,74`, `CLAUDE.md:50` and `specs/stage-2.md:276`. `git log -p --all -S "postgresql://"` lists only `0bfd271`, with 0 lines that match `postgresql://...@`.
  - `.env.example` holds `DATABASE_URL=` and `PORT=` with empty values.
  - `test -f .env` reports it absent. `git check-ignore -v` shows `.env`, `.env.local` and `.env.production` ignored and `.env.example` not ignored.
  - The changed files have no non-ASCII characters (so no em dashes), no home folder paths, and no email addresses.
- **Facts in the new specs, checked against the code:**
  - `src/data/mockData.ts` has 9 users (`u1`-`u9`), 20 posts and 43 comments, and the `LIKED_BY` lists add up to 66 likes, matching `specs/stage-2.md` 2.1 and 4.9.
  - The seeded usernames, display names, bios, roles and tags fit the 4.2 and 4.4 limits. The longest username is 23 characters, `displayName` 41, `role` 35, and the tags are alphanumeric with at most 4 per post.
  - Stage 1 `toggleLike` (`src/context/AppContext.tsx:176`) has no author check, so "A user may like their own post (as in Stage 1)" is correct.
  - `reviews/stage-1-feedback-review.md` has report 1 `CHANGES REQUESTED` (2 Blocking, 3 Minor) and report 2 `APPROVED` (2 Minor), matching the new row in `specs/stage-1-checks.md`.
  - The "step 6, now step 8" and "10 steps ... 12 from Stage 2" texts match `CLAUDE.md`. `git grep` outside `reviews/` found no stale step numbers.
- **Dev server:** a Vite dev server for this repository was already running on port 3000, started by the parent session (`node .../node_modules/.bin/vite`, cwd = the repository, listening on `[::1]:3000`, `curl` returned `200`). Main's step 5 starts one with `--strictPort` on 3000, which would fail while that server runs. I used the running server and did not start or stop one. The working tree is clean, so it serves `0bfd271`. Its terminal log was not visible to me; the browser console below covers React warnings.
- **Responsive layout:** I ran the sideways check at 1280x800, 768x1024 and 375x667 (`innerWidth` confirmed 1280/768/375) on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`. All 21 runs printed `"none"`. A first attempt did not change the viewport (a shell word-splitting slip) and was redone with the viewport confirmed.
- **Touch targets at 375px:** `get box .like-btn` gives 242x44, `.comment-submit-btn` 44x44, `.nav-action-btn` 44x44, and the navbar home link 137x44. A scan of every `main` and `nav` button, link and textarea found nothing under 44px on `/posts/p1`, `/` and `/profile/alex_ai` (`"[]"` each time).
- **Router:** each step printed the URL and the `h1`:
  - Clicked "View discussion" on the feed: `/posts/p1`, "Post by Alex Rivera".
  - Clicked the comment author link: `/profile/elena_dev`, "Elena Rostova".
  - `back`: `/posts/p1`. `back` again: `/` "Community feed". `forward`: `/posts/p1`. `forward` again: `/profile/elena_dev`.
  - `open` then `reload` on `/posts/p3` and on `/profile/b_montgomery_wellington`: the same screen rendered both times.
  - `/posts/nope`: "Post Not Found".
- **Edge cases at 375px:**
  - Long name: 46px high, right edge 342 = parent right edge 342.
  - Missing avatar: `/profile/elena_dev` badge `aria-label` "Elena Rostova avatar", text `ER`.
  - Long post: `/posts/p2` has 2 paragraphs, 0 wider than their box.
  - Empty states: "No posts yet" (`/profile/sara_codes`), "Discussion (0)" and "No comments yet. Start the conversation!" (`/posts/p3`), "No pulses found" (feed with empty stored posts, storage cleared afterwards).
  - Skipped: the empty tag filter. Every mock tag has a post, so it cannot be reached from the UI.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Console:** after navigating, toggling the `#Rust` filter on and off, and liking then unliking a post:
  - `agent-browser console` showed only `[debug] [vite] connecting...` / `connected.` and the React DevTools `[info]` banner ("Download the React DevTools..."), which are ignored as allowed.
  - 0 other lines and 0 `[error]`/`[warn]` lines.
  - `agent-browser errors` printed nothing.
- **Cleanup:** `agent-browser --session code-review close` printed "Browser closed". Nothing listens on 3001 or 4173. Port 3000 is still held by the parent session's Vite (PID 72441), which I did not start and was told not to stop.
- **Rule change check:** `git diff main...HEAD -- .claude/agents/code-reviewer.md CLAUDE.md` was read in full, along with the commit message. `git ls-files` lists only two instruction files, `.claude/agents/code-reviewer.md` and `CLAUDE.md`. The only `name:` line under `.claude/` is `code-reviewer` in `.claude/agents/code-reviewer.md`. The `tools:` line is unchanged (`Read, Grep, Glob, Bash`).

### Findings & Feedback

**Rule changes**

Reviewer file (`.claude/agents/code-reviewer.md`):

- **Frontmatter:** `description` changed: "zero-dependency rules" became "the dependency rules", "mock-data edge cases" became "data edge cases", and API tests, contract, server security and secrets were added. `name` and `tools` are unchanged. `tools: Read, Grep, Glob, Bash` grants no edit or write tool. No other agent file exists.
- **Loosened, stated in the commit message:**
  - The dependency allowlist now also allows the server packages in `specs/stage-2.md` 4.1.
  - The reviewer may run `npm audit` and reach the database through `npm run test:api` and `npm run dev:server`, which create and delete rows.
- **Loosened or removed, NOT stated:** see findings 1 and 2.
- **Reworded, not weakened:**
  - Step 1 compares against `specs/stage-2.md` and `specs/stage-1.md`.
  - The step 6 mock-data rule became "seed data stays in one file (`src/data/mockData.ts` until `feature/frontend-api` moves it to `prisma/`)". `CLAUDE.md` states this move openly.
- **Tightened:** step 6 adds checks for spec match, readability, loading and error states, and author-only changes. The text-only "Run results" diff paths add `server` and `prisma`, and text hygiene adds the `postgresql://` grep. These are added too: exact versions, `npm audit`, the server/API checks, the secrets scan, the Database and Secrets rules, the API server start and cleanup, checklist items 7 to 9, and two new summary lines.

`CLAUDE.md` workflow:

- **Steps:** they go from 10 to 12.
  - New step 3 "Write the spec first": spec and checks results go on the code's branch, and Markdown-only branches are for standalone changes.
  - New step 4 "Plan and get approval".
  - Step 5 "Build it" now follows the approved plan.
  - Step 6 adds `npm run test:api` once it exists and the acceptance criteria.
  - Step 7 adds `chore(...)`.
  - Step 8 is the old step 6, changed only to point to step 11. Steps 9 to 12 are the old 7 to 10, unchanged.
  - The commit message states all of this, and nothing is weakened.
- **Ground rules:**
  - "No other runtime libraries" became frontend-only, plus a server stack whose other packages need the user's approval. This is a loosening stated in `CLAUDE.md` itself and in the commit ("Stage 2 stack and ground rules").
  - "No secrets ... in code" moved into a new, stricter Secrets section.

**Findings**

1. **Blocking (undisclosed weakening). `.claude/agents/code-reviewer.md:32` with `specs/stage-2.md:65-69`.**
   - Under `main`, the dependency allowlist sits in the reviewer file. Adding any package therefore triggers the rule change check and a review under `main`'s rules.
   - The branch moves the allowlist into `specs/stage-2.md` section 4.1. That is a spec, not an instruction file, and section 4.1 itself tells feature branches to edit it ("The branch that installs a package records its exact version here, and names any driver or adapter package it needed, in the same commit").
   - The reviewer reads the branch's copy of the spec. So a feature branch can add any package to `package.json`, add its name to section 4.1, and pass the dependency check with no rule change review.
   - The open-ended entry "a PostgreSQL driver or Prisma adapter package only if the Prisma version in use requires one" also lets an unnamed package through.
   - The commit message presents the list as fixed ("express, @prisma/client, prisma, @types/express, @types/node, and a PostgreSQL driver or Prisma adapter only if required"). It does not say the list can now change outside the instruction files.
   - **Fix:** in step 4, take the allowlist from `git show main:specs/stage-2.md`, not the branch copy. Report any package the branch adds to section 4.1 as a finding that needs the user's recorded approval. Name the possible adapter or driver packages explicitly. Alternatively, keep the package names in the reviewer file itself.

2. **Blocking (undisclosed narrowing). `.claude/agents/code-reviewer.md:58`.**
   - `main`'s step 6 checks "input validation on forms". The branch's step 6 drops it and has only "input checked on the server" (`git show HEAD:.claude/agents/code-reviewer.md | grep -n "on forms"` exits 1).
   - The frontend form checks still matter in Stage 2. `specs/stage-2.md` scenario 4 says the `Save` button is disabled for empty text. Section 4.7 says a `400` keeps what the user typed and shows the server's message.
   - The commit message says "No existing check is removed", which is not accurate.
   - **Fix:** restore "input validation on forms (for convenience; the server check is the real one)" next to the server check. Otherwise, state the removal openly in a commit message on this branch.

3. **Minor. `specs/stage-2.md:303` (AC2-17 "How to test").** It cites "the reviewer's 320px check", but neither `main`'s nor the branch's reviewer has a 320px check. The reviewer runs 1280, 768 and 375 only, and `grep -n 320` in the reviewer file finds nothing. **Fix:** write the actual command, for example `HEADED=0 SIZES="320x700" tests/navigation-headed.sh` (the script accepts `SIZES`, `tests/navigation-headed.sh:26`).

4. **Minor. `specs/stage-2.md:233` with `specs/stage-2.md:58`.** The plan has the seed read `src/data/mockData.ts`, run by Node's built-in type stripping with "no build step or extra tool". As written, that file cannot load that way. `node -e "import('<repo>/src/data/mockData.ts')"` on Node v24.15.0 fails with `ERR_UNSUPPORTED_DIR_IMPORT Directory import '<repo>/types' is not supported`. The file uses `import { User, Post, Comment, Like } from '../types'`, a directory import of type-only names. **Fix:** record in this spec (or in the `feature/db-schema` spec update) how the seed will load the data. For example: `import type` with an explicit `.ts` path plus the matching `tsconfig` options, or the data moved to a file the seed can read directly.

5. **Minor. `CLAUDE.md:13`.** `cp .env.example .env` overwrites an existing `.env`, deleting the saved connection string, if someone runs the "How to run it" block again. **Fix:** `cp -n .env.example .env` or `test -f .env || cp .env.example .env`.

6. **Minor. `CLAUDE.md:64` (step 8).** The summary of what the reviewer runs ("the type check, the build, a dependency check, and browser checks") leaves out the checks this branch adds: `npm audit`, the API tests and contract, and the secrets scan. **Fix:** add them to the sentence.

7. **Minor (for a later branch). `package.json`.** It is unchanged here, but `"engines": { "node": "^20.19.0 || >=22.12.0" }` still allows Node versions without the built-in type stripping that `specs/stage-2.md` 4.1 relies on (Node 24). **Fix:** update `engines` on the branch that adds the server.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: chore/stage-2-setup

- **Reviewed commit:** a48bc04
- **Date:** 2026-12-21
- **Review type:** Full (`.gitignore` and `.env.example` are not Markdown). The branch changes instruction files (`CLAUDE.md`, `.claude/agents/code-reviewer.md`), so the procedure, checks and this format come from `git show main:.claude/agents/code-reviewer.md`, with the rule change check over the whole branch (`main...HEAD`).
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:**
  - `git log --oneline main..HEAD` lists 3 commits: `a48bc04 fix: address code review 1 findings for stage 2 setup`, `4d23c60 docs(review): ...`, `0bfd271 chore(stage-2): ...`.
  - `git diff --stat main...HEAD`: 8 files, 573 insertions, 42 deletions.
  - `git diff --name-only --no-renames main...HEAD`: `.claude/agents/code-reviewer.md`, `.env.example`, `.gitignore`, `CLAUDE.md`, `reviews/stage-2-setup-review.md`, `specs/product.md`, `specs/stage-1-checks.md`, `specs/stage-2.md`.
  - `git diff 4d23c60 a48bc04` (the fix) touches only `.claude/agents/code-reviewer.md` (step 4 and step 6), `CLAUDE.md` (lines 13 and 64) and `specs/stage-2.md` (4.1, 4.9, AC2-17). `git ls-tree HEAD` has no `server/`, `prisma/` or `tests/api/`.
- **TypeScript:** `npx tsc --noEmit` exited 0 with no output.
- **Production build:** `npm run build` exited 0 (`built in 71ms`). `git check-ignore dist` printed `dist`, and `git status --short` is empty afterwards.
- **Zero-dependency check (main's rule):**
  - `package.json` has `dependencies` `react` and `react-dom` (19.3.1). `devDependencies` are `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`, all exact versions.
  - `git diff main...HEAD -- package.json package-lock.json` is 0 lines.
  - A grep of `src/` for imports that are neither relative nor `react`/`react-dom` found nothing (exit 1).
  - I did not run `npm audit`: main's rules allow no external service except `git ls-remote`.
- **Secrets scan (extra, read-only):**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` prints nothing.
  - `git grep -n "postgresql://"` matches only command or rule text: `.claude/agents/code-reviewer.md:41,74`, `CLAUDE.md:50`, `specs/stage-2.md:279`, and `reviews/stage-2-setup-review.md:33,80`.
  - `git log --all -S "postgresql://"` lists `4d23c60` and `0bfd271`. Searching their patches for `postgresql://...@` found exactly 1 line, which is review 1's literal placeholder `postgresql://...@`. A search for a `user:password@` pattern found 0 lines in each commit.
  - `.env.example` holds only `DATABASE_URL=` and `PORT=` with empty values.
  - `test -f .env` reports it absent. `git check-ignore -v` shows `.env` and `.env.local` ignored by `.gitignore:33-34`, and `.env.example` not ignored.
  - All 8 changed files have 0 non-ASCII lines, so no em dashes. They also have no home folder paths and no email addresses (grep exit 1 for each check).
- **Review 1 findings, checked one by one:**
  1. **Fixed.**
     - `.claude/agents/code-reviewer.md:32` now names every allowed package itself. It says a spec listing does not count, and it tells the reviewer to report names added to section 4.1.
     - `specs/stage-2.md:69` points to the reviewer file as the list that is enforced.
     - So a feature branch can only widen the list by changing an instruction file, which triggers the rule change check.
  2. **Fixed.** `.claude/agents/code-reviewer.md:58` again has "input validation on forms (for convenience; the server check is the real one)": `grep -c` gives 1. The a48bc04 message openly corrects the earlier "No existing check is removed".
  3. **Fixed.**
     - `specs/stage-2.md:306` gives `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`.
     - The script accepts `SIZES` (`tests/navigation-headed.sh:26,35`).
     - I ran the command. It exited 0 with `PASS viewport 320x700 (window is 320x700)` and `RESULT: 49 passed, 0 failed`.
  4. **Fixed, and the new claim holds.** `specs/stage-2.md:236` says Node loads a copy of the data file after the import becomes `import type`. I repeated this on a copy of HEAD's `src/` in a scratch folder outside the repository, on Node v24.15.0:
     - The original file fails with `ERR_UNSUPPORTED_DIR_IMPORT`.
     - With `import type { User, Post, Comment, Like } from '../types'`, Node loads it: `INITIAL_USERS 9`, `INITIAL_POSTS 20`, `INITIAL_COMMENTS 43`, `INITIAL_LIKES 66`.
     - On the same copy, `npx tsc --noEmit` exited 0 and `npx vite build` exited 0. So "the screens' build accepts unchanged" holds too.
     - I deleted the scratch copy afterwards.
  5. **Fixed.** `CLAUDE.md:13` is `test -f .env || cp .env.example .env`, which never overwrites an existing `.env`.
  6. **Fixed.** `CLAUDE.md:64` step 8 now lists `npm audit`, the API tests and contract check (once the server exists), and the secrets scan.
  7. **Deferred as review 1 suggested ("for a later branch"), and recorded** in `specs/stage-2.md:71` for `feature/db-schema`. `package.json` still has `"node": "^20.19.0 || >=22.12.0"`, which is correct for this branch. One wording problem in the new sentence is finding 1 below.
  - **New problems from the fix:** none that block. A grep outside `reviews/` for the old wording ("driver or adapter", "320px check", an unguarded `cp .env.example`) finds only the new `CLAUDE.md:13` line. No step numbers are stale.
- **Dev server:** a Vite dev server for this repository was already running, started by the parent session:
  - Process: PID 72441, `node .../node_modules/.bin/vite`, working folder = the repository, listening on `[::1]:3000`. `curl` returned `200`.
  - Main's step 5 starts a server with `--strictPort` on 3000, which would fail while this one runs. I used the running server and did not start or stop one.
  - The working tree is clean, so it serves `a48bc04`. I could not see its terminal log; the browser console below covers React warnings.
- **Responsive layout:** I ran the sideways check at 1280x800, 768x1024 and 375x667 (`innerWidth` confirmed 1280/768/375 each time). The routes were `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`. All 21 runs printed `"none"`.
- **Touch targets at 375px:**
  - `get box`: `.like-btn` 242x44, `.comment-submit-btn` 44x44, `.nav-action-btn` 44x44.
  - A scan of every visible button, link and textarea in `main` and `nav` found nothing under 44px on `/posts/p1`, `/` and `/profile/alex_ai` (`"[]"` each time).
- **Router:**
  - Clicked "View discussion with 2 comments": `/posts/p1`, "Post by Alex Rivera".
  - Clicked "Elena Rostova @elena_dev": `/profile/elena_dev`, "Elena Rostova".
  - `back`: `/posts/p1`. `back` again: `/` "Community feed". `forward`: `/posts/p1`. `forward` again: `/profile/elena_dev`.
  - `open` then `reload` on `/posts/p3`, `/profile/b_montgomery_wellington` and `/posts/nope` showed the same `h1` both times. `/posts/nope` shows "Post Not Found".
- **Edge cases at 375px:**
  - Long name (41 characters): 46px high, right edge 342 = parent right edge 342.
  - Missing avatar: `/profile/elena_dev` badge is a `DIV` with `role="img"`, `aria-label` "Elena Rostova avatar" and text `ER`.
  - Long post: `/posts/p2` has 2 paragraphs, 0 wider than their box.
  - Empty states:
    - `/profile/sara_codes`: "No posts yet".
    - `/posts/p3`: "Discussion (0)" and "No comments yet. Start the conversation!".
    - The feed with `devpulse_posts_v2` set to `[]`: "No pulses found". Storage was cleared afterwards, and the feed showed 20 articles again.
  - Skipped: the empty tag filter, because every mock tag has a post, so the UI cannot reach it.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Console:** I checked it after the navigation above, toggling `#Rust` on (2 articles) and off (20 articles), and liking then unliking a post (`aria-pressed` `true 6`, then `false 5`).
  - `agent-browser console` showed only `[debug] [vite] connecting...` / `connected.` and the React DevTools `[info]` banner ("Download the React DevTools..."). These are ignored as allowed.
  - A grep that removes those lines left nothing (exit 1).
  - `agent-browser errors` printed nothing.
  - When it launched, agent-browser warned that its Chrome for Testing build (159.0.8154.107) is behind the current stable release. That is about this machine's tooling, not the branch.
- **Cleanup:**
  - `agent-browser --session code-review close` printed "Browser closed", and `agent-browser session list` shows "No active sessions".
  - Nothing listens on 3001 or 4173.
  - Port 3000 is still held only by the parent session's Vite (PID 72441), which I did not start and did not stop.
- **Rule change check:**
  - I read `git diff main...HEAD -- .claude/agents/code-reviewer.md CLAUDE.md` in full, along with all three commit messages.
  - `git ls-files` lists only two instruction files: `.claude/agents/code-reviewer.md` and `CLAUDE.md`.
  - The only `name:` line under `.claude/` is `code-reviewer` in `.claude/agents/code-reviewer.md`.
  - The `tools:` line is unchanged: `Read, Grep, Glob, Bash`.

### Findings & Feedback

**Rule changes** (whole branch, `main...HEAD`)

Reviewer file (`.claude/agents/code-reviewer.md`):

- **Frontmatter:**
  - `description` changed: "zero-dependency rules" became "the dependency rules", and "mock-data edge cases" became "data edge cases". API tests and contract, and server security and secrets, were added.
  - `name` and `tools` are unchanged. `tools: Read, Grep, Glob, Bash` grants no edit or write tool.
  - No other agent file exists.
- **Loosened, and stated openly:**
  - The dependency allowlist (step 4, line 32) grows from `react`/`react-dom` plus 5 dev packages to these:
    - `express` and `@prisma/client` at runtime;
    - `@prisma/adapter-pg` and `pg` at runtime, only if the Prisma version requires a driver adapter;
    - `prisma`, `@types/express` and `@types/node` for development;
    - `@types/pg` for development, only with `pg`.
  - Stated in 0bfd271 ("LOOSENED: ... express, @prisma/client, prisma, @types/express, @types/node") and in a48bc04 ("LOOSENED compared with main: ... @prisma/adapter-pg and pg (runtime) and @types/pg (development)").
  - The reviewer may run `npm audit` (an external call) and reach the database through `npm run test:api` and `npm run dev:server`. Stated in 0bfd271 ("The reviewer may also run npm audit and, through test:api and dev:server, reach the database").
- **Loosened or removed, NOT stated:** none.
  - Review 1's two undisclosed items are resolved. The allowlist can no longer be widened through a spec edit (a48bc04, "TIGHTENED compared with 0bfd271"). "Input validation on forms" is restored ("RESTORED").
  - The 0bfd271 claim "No existing check is removed" is openly corrected in a48bc04.
- **Reworded, not weakened:**
  - Step 1 compares against `specs/stage-2.md` and `specs/stage-1.md`.
  - The step 6 mock-data rule became "seed data stays in one file (`src/data/mockData.ts` until `feature/frontend-api` moves it to `prisma/`) with no screen defining its own data". The move is stated openly in `CLAUDE.md` (ground rules) and in `specs/stage-2.md` 4.9.
  - "dead code" moved into the readability item.
  - The summary line "Zero-Dependency Adherence" became "Dependency Rules & `npm audit`".
- **Tightened or added:**
  - Step 4: exact versions, `npm audit`, the frontend-imports-no-server-package grep, and a report of any names added to spec 4.1.
  - Server/API checks: `test:api`, contract, author-only changes, raw SQL grep, error bodies, `127.0.0.1`, added-only migrations.
  - An unconditional secrets scan, and the Database and Secrets rules.
  - Step 5: the API server start and cleanup.
  - Step 6: spec match, readability, and loading and error states.
  - Text-only review: the "Run results" diff paths add `server` and `prisma`, and text hygiene adds the `postgresql://` grep.
  - Checklist items 7 to 9 and two new summary lines.
  - Nothing moved from the full review to the text-only review. The Rule change check section itself is unchanged.

`CLAUDE.md` workflow:

- **Steps:** they go from 10 to 12.
  - New step 3: "Write the spec first".
  - New step 4: "Plan and get approval".
  - Step 5 "Build it" now follows the approved plan.
  - Step 6 adds `npm run test:api` once it exists, and the acceptance criteria.
  - Step 7 adds `chore(...)`.
  - Step 8 is the old step 6. It now points to step 11 and, since a48bc04, lists `npm audit`, the API tests and the secrets scan.
  - Steps 9 to 12 are the old 7 to 10, unchanged.
  - 0bfd271 states the renumbering and the new steps. Nothing in the workflow is weakened.
- **Ground rules:**
  - "No other runtime libraries" became frontend-only, plus a server stack whose other packages need the user's approval. This loosening is stated in `CLAUDE.md` itself and in 0bfd271.
  - "No secrets ... in code" moved into a new, stricter Secrets section.
  - The setup line `test -f .env || cp .env.example .env` (a48bc04) is a safe change.

**Findings**

1. **Minor. `specs/stage-2.md:71`.**
   - The spec says setting `engines.node` to `>=24` means "older Node versions without built-in type stripping are refused". That is not what npm does by default.
   - npm's own docs (`package-json.md` for npm 11.14.1) say: "Unless the user has set the `engine-strict` config flag, this field is advisory only and will only produce warnings".
   - On this machine, `npm config get engine-strict` prints `false`, and the repository has no `.npmrc`.
   - **Fix:** say "warned" instead of "refused". Or have `feature/db-schema` also commit an `.npmrc` with `engine-strict=true`, and check that `npm ci` really stops on an older Node there.
2. **Minor. `.claude/agents/code-reviewer.md:91`.**
   - Checklist item 2 is still titled "Zero-Dependency Architecture Compliance". The branch renamed the matching summary line to "Dependency Rules & `npm audit`" and step 4 to "Dependency check".
   - **Fix:** rename item 2 to match, for example "Dependency Rules Compliance". This is wording only; the item's content is unchanged and still correct.

### Verdict

APPROVED
