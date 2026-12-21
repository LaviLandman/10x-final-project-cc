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
