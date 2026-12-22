# Code Review: chore/stage-2-checks

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: chore/stage-2-checks

- **Reviewed commit:** 4cffc0a
- **Date:** 2026-12-22
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Procedure source:** the branch changes `.claude/agents/code-reviewer.md`, so the procedure, review type and checks come from `git show main:.claude/agents/code-reviewer.md`. Main's copy differs from the branch's: its step 2 is `npx tsc --noEmit`, it has no `overrides` rule and no Environment rule, and its step 6 names the seed file `src/data/mockData.ts`.
- **Context:**
  - `git log --oneline main..HEAD` shows one commit, `4cffc0a`. Main is at `2b49768`.
  - `git diff --name-only --no-renames main...HEAD` lists `.claude/agents/code-reviewer.md`, `README.md`, `package-lock.json`, `package.json`, `specs/stage-2-checks.md`, `specs/stage-2.md`, `src/api/client.ts`, `src/context/AppContext.tsx` and `src/router/useRouter.ts`.
  - Non-Markdown files changed, so this is a full review.
- **TypeScript:**
  - `npx tsc --noEmit` (main's command): exit 0.
  - `npm run typecheck` (both configs): exit 0.
- **Production build:** `npm run build`: exit 0, `51 modules transformed`, `built in 102ms`.
- **Dependency rules:**
  - `dependencies` are `@prisma/adapter-pg`, `@prisma/client`, `express`, `react` and `react-dom`. `devDependencies` are `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript` and `vite`. All are in the allowed list, and every version is exact.
  - `overrides`: `effect` 3.22.6 and `mysql2` 3.27.0. `npm ls` shows both are transitive dependencies of `prisma@7.10.1` (`mysql2@3.27.0 overridden`, `effect@3.22.6 overridden`). Each one's reason is in `specs/stage-2.md` section 4.1. Main's rules say nothing about `overrides`; the branch's new rule is also met.
  - Lockfile: `mysql2` changed from 3.24.4 to 3.27.0 and `named-placeholders` was removed. The new lower bounds are met (`lru.min` 1.1.5, `sql-escaper` 1.10.5). `npm ls --all` shows nothing invalid or missing.
  - `mysql2` 3.27.0 is MIT and has no install scripts. The prisma entry in the lockfile still pins `"mysql2": "3.24.4"`.
  - Branch `npm audit`: `found 0 vulnerabilities`.
  - Main's lockfile, audited in a scratch folder with `npm audit --package-lock-only`: `mysql2 <=3.24.6`, `Severity: high`, GHSA-f763-mv98-7rv9, through `prisma`, `2 high severity vulnerabilities`. This matches what the branch says.
  - Frontend imports: only `react` (29) and `react-dom/client` (1).
  - The branch adds no package name to section 4.1 that is outside the allowed list.
- **API tests:** `npm run test:api`: exit 0, `tests 61`, `pass 61`, `fail 0`. The branch adds or changes no endpoint.
- **Server security:**
  - The raw-SQL grep matches only the generated Prisma client (`prisma/generated/internal/*`, type declarations and doc comments). There are none in `server/`, `tests/` or the hand-written `prisma/` files.
  - `server/index.ts:26`: `app.listen(port, HOST, ...)`.
  - `lsof`: `127.0.0.1:3001` and `[::1]:3000` only.
  - `git diff --name-status main...HEAD -- prisma/migrations` is empty.
- **Secrets scan:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`, and `.env.example` has empty values.
  - `git log --all --oneline -- .env` is empty.
  - `test -f .env` passes, and `git check-ignore .env` prints `.env`.
  - `git grep -n "postgresql://"` shows rule text, review text, `tests/api/failures.test.ts:14` (no user part), and the known one-letter placeholder at `reviews/api-posts-review.md:53,108` and `reviews/api-comments-likes-review.md:99`.
  - Masked scan of `git log -p --all -S "postgresql://"`: every string with a user and password has the same 17-character placeholder form. There is no password.
- **Responsive:** I ran main's three-part sideways check on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`, at 1280x800, 768x1024 and 375x667. All 21 runs printed `"none"`.
- **Touch targets at 375px:**
  - `get box .like-btn`: 242x44. `.comment-submit-btn`: 44x44. `.back-btn`: 141x44.
  - Every other visible control on `/posts/p1` (Edit 45x44, Delete 62x44, reply input 209x44, nav links at least 44 high) is at least 44x44.
  - On `/`, no visible button or discussion link is under 44x44 (`"all >= 44x44"`).
- **Router (the branch's change):**
  - I clicked the profile badge on `/profile/alex_ai` twice, after scrolling to y=600. `history.length` stayed 3, and `scrollY` went to 0.
  - One `back` led to `/` (`Community feed`). `forward` led to `/profile/alex_ai`, and a second `forward` stayed there.
  - Crashed screen: I patched the page's `fetch` so `/api/posts` returned a `200` with a malformed post. Clicking `Feed` from the profile showed `Could not reach the server.` and `Try again`, and the navigation bar stayed.
  - I then restored `fetch` and clicked `Feed` on `/` (the same path). The feed redrew with 10 cards and no error, and `history.length` stayed 4. One `back` returned to `/profile/alex_ai`.
  - Click chain: feed, `/posts/p1`, `/profile/elena_dev`, then Back, Back, Forward, Forward. The URL and `<h1>` followed each step.
  - `open` plus `reload` on `/posts/p3` and `/profile/b_montgomery_wellington` drew the same screens. `/posts/nope` showed `Post Not Found`.
- **Edge cases:**
  - The long-name `<h1>` at 375px is 309x46 (scrollWidth equals clientWidth, right edge 342 of 375).
  - The long post `p2` at 375px: right edge 346, height 657, scrollWidth equals clientWidth.
  - `/profile/elena_dev` shows the initials badge `role="img"`, `aria-label="Elena Rostova avatar"`, `ER`.
  - `/profile/sara_codes` shows `0 posts` and `No posts yet`. `/posts/p3` shows `Discussion (0)` and `No comments yet. Start the conversation!`.
  - I could not reach the empty-filter state with seeded data, because every tag has a post. `FeedPage.tsx:123` has `No pulses found`.
- **Navigation test:**
  - `HEADED=0 tests/navigation-headed.sh`: exit 0, `RESULT: 145 passed, 0 failed`, no `FAIL` lines.
  - `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: exit 0, `RESULT: 49 passed, 0 failed`.
  - `git status --porcelain` was empty afterwards.
- **Console:**
  - The first buffer held one `[error]`: React's report of the crash I forced on purpose.
  - After `console --clear` I did a clean pass: Load more (20 cards, no button), the `#Architecture` chip (4 cards, all tagged), More tags/Fewer tags (`aria-expanded` true), like and unlike on `/posts/p1` (5, 6, 5), the click chain with Back/Forward, and the deep-link reloads. Result: 14 `[debug]` lines (`[vite] connecting...` / `[vite] connected.`), 7 `[info]` React DevTools download banners, 0 warnings, 0 errors. `errors` was empty.
  - `/api/posts/p1` afterwards: `likes 5 liked false`, as before.
- **agent-browser notice:** `Chrome 159.0.8154.107 is behind the current stable release 159.0.8154.112, which fixes 16 CVEs ... run agent-browser install`. I did not run it, as instructed.
- **Cleanup:**
  - `agent-browser --session code-review close`: `Browser closed`.
  - I started no servers. The servers on 3000 and 3001 belong to the main agent and are still running. Nothing listens on 4173.
- **`specs/stage-2-checks.md` facts I checked:**
  - Main at `2b49768`. Node `v24.15.0`, npm `11.14.1`, `agent-browser 0.45.1`, and Chrome 159.0.8154.107 (from the notice).
  - Test files and the test names for AC2-6 and AC2-7 (`posts.test.ts:320`, `comments.test.ts:168`, `likes.test.ts:26,64`).
  - What `assertError` and `assertNoInternals` check (`helpers.ts:142-155`).
  - Seed message format (`prisma/seed.ts:89`) and the migration `20261221095354_init`.
  - Data through the API: 20 posts, 43 comments, 66 likes; `seed-data.ts` has 9 usernames.
  - AC2-8: 10 cards, then 10 more with `nextCursor null`, newest first; `?tag=Architecture` gives 4, all tagged.
  - AC2-9: `p1` is by `alex_ai` with comments by `elena_dev` and `b_montgomery_wellington`. `p2` is by `elena_dev` with one comment by `alex_ai`.
  - AC2-11: `p2` has 7 likes and is liked.
  - AC2-12: sara has 0 posts, `p3` has 0 comments, and the navbar placeholder has 2 `.skeleton` spans (`Navbar.tsx:42-44`).
  - AC2-14: all six curl results match word for word (`INVALID_JSON` 400, `PAYLOAD_TOO_LARGE` 413, `VALIDATION_ERROR` 400, `Unknown API address.`, `Post not found.`, `User not found.`).
  - AC2-1: `502` is what Vite 8's proxy returns on errors (`node_modules/vite/dist/node/chunks/node.js:21551`).
  - AC2-10: each grep finds 0 matches, and `src/data` is gone.
  - AC2-13: 360 + 41 + 1 + 1 = 403.
  - AC2-16: 14 commits on `main`, or 15 with `4cffc0a`.
  - AC2-17: the script runs its sideways check in every `check` call.
  - AC2-18: matches `lsof`.
  - AC2-19: 27 first-parent merges on `main`, each with 2 parents. The 6 Stage 2 branches are as listed. Each branch's last verdict at merge time is `APPROVED`. `git log main --first-parent --no-merges` lists 3 commits from 2026-12-16. `git ls-remote origin refs/heads/main` returned `2b49768f434044a5ded5ea9e90689cf729c17c1c`, which equals `main` and `origin/main`.
  - `.npmrc` has `engine-strict=true`, and `engines` is `>=24`.
  - Anchors `#dependency-audit`, `#nodejs-version-check` and `#known-non-secret-matches` match headings. `stage-2.md` exists, and the `../reviews/stage-2-checks-review.md` link is this branch's own review.
- **Runs recorded but not repeated:** the reset (AC2-4), the two seed runs (AC2-5), the server restart (AC2-1), the second browser (AC2-11), the stand-in servers and the stopped-server view (AC2-12), the network log (AC2-13), the fresh clone (AC2-15), EBADENGINE, `prisma validate` and `prisma migrate status`. I repeated none of them, per the rules and the caller. Their outcomes agree with everything I could check: today's counts, the data, Vite's 502, and main's audit. I could not check "prisma 7.10.1, the newest Prisma 7 release" or "fixed in 3.25.0" without a registry query. The advisory range `<=3.24.6` agrees with them.
- **README:** I checked every listed path (all exist). `package.json` has every command shown, and `SIZES`, `HEADED` and `BASE_URL` are options of the script (lines 41-43). The `origin` URL matches the clone line. `preview` proxies `/api` (`vite.config.ts`). The current user is `CURRENT_USERNAME = 'alex_ai'` (`server/currentUser.ts:7`). Counts come from `_count` (`server/serialize.ts:54,69-70`). There are no em dashes, and the only non-ASCII is the box-drawing tree, the same style as main's README. No home paths and no emails.
- **4.7 wording and the comments, checked against the code:**
  - `client.ts:78-88`: a non-`204` `2xx` with null, empty or non-JSON data, every `5xx`, and a `4xx` without `{error:{code,message}}` all become `UNREACHABLE`.
  - Only DELETE routes send `204` (`posts.ts:79/91`, `comments.ts:44/57`), so "the API never answers a GET with 204" holds.
  - Nothing reads the status of a failed `/api/me`: `App.tsx:27-28` only renders `LoadError`.
  - The navigation bar sits outside the boundary, with the skeleton pill when `me` is not ready (`Navbar.tsx:31-44`).
  - The doc comments for `ErrorBoundary` and `GuardedRoutes` match the router change.

### Findings & Feedback

**Rule changes** (`git diff main...HEAD -- .claude/agents/code-reviewer.md`; `CLAUDE.md` is unchanged, and there are no other agent files)

- Added Rules bullet **Environment**: never assign `HOME`, `PATH`, `TMPDIR` or other tool variables. This tightens the rules.
- Step 2 and checklist 1: `npx tsc --noEmit` becomes `npm run typecheck`. That script is `tsc --noEmit && tsc --noEmit -p tsconfig.node.json`, so it covers more than before, not less.
- Step 4: adds the `overrides` rule (only exact pins of transitive dependencies of allowed packages, each with a reason in section 4.1). This tightens the rules.
- Step 6: the seed-file path changes from `src/data/mockData.ts` (the file no longer exists) to `prisma/seed-data.ts`. The check stays the same and now names the current file.
- Checklist 2: renamed from "Zero-Dependency Architecture Compliance" to "Dependency Rules Compliance". It now also covers the package list, exact versions, overrides, frontend imports and `npm audit`. This widens it.
- Frontmatter (`name`, `description`, `tools`): unchanged. `tools: Read, Grep, Glob, Bash` grants no edit or write tool. Only `.claude/agents/code-reviewer.md` has `name: code-reviewer`.
- Nothing is removed, narrowed, made optional or moved to the text-only review. The commit message states every change and says "No check is removed or narrowed", which matches what I found.

**Findings**

1. **Minor.** `specs/stage-2-checks.md:38`: "The 14 commits listed by `git log --all --oneline -S "postgresql://"`" is true for `main` at `2b49768`. Run on this branch now, the command lists 15, because `4cffc0a` adds the text. I checked that `4cffc0a` adds no user-and-password form. Fix: say "14 commits up to `main` at `2b49768`; this branch's commit adds a 15th with no connection string".
2. **Minor.** `specs/stage-2-checks.md:24`: the helper does not check "at the end of each run". `finish()` in `tests/api/helpers.ts:118-121` checks at the end of each test file, against that file's start counts. Fix: write "at the end of each test file".
3. **Minor.** `specs/stage-2-checks.md:28`: `deleting a post through the API (AC2-6)` is a `describe` suite name (`comments.test.ts:168`). The test in it is `its comments and likes made through the API are deleted with it`. Fix: name the test, or say "suite".
4. **Minor.** `specs/stage-2-checks.md:41`: "each one's file in `reviews/` ends in `APPROVED`". `reviews/stage-1-polish-review.md` ends with an author note after its `APPROVED` verdict. The report itself does end in `APPROVED`. Fix: say "each one's last report ends in `APPROVED`".
5. **Minor.** `specs/stage-2.md:368` (section 8, item 6) lists "the submission note" for `chore/stage-2-checks`. Neither the commit nor the checks file names one. Fix: point to the README rewrite as the submission note, or drop the words.
6. **Minor.** `README.md:15` says "every feature and fix was built on its own branch". The first three commits on `main` (2026-12-16, including the base setup with the router and shared UI) were direct commits, as `stage-2-checks.md:41` itself records. Fix: add "since the workflow started", or similar.
7. **Minor.** `src/router/useRouter.ts:79`: no automated test covers the same-path `replaceState` behavior. `tests/navigation-headed.sh` never clicks a link to the screen already shown. I confirmed the behavior by hand (see Evidence). Fix: add a step to the navigation test, such as clicking `Feed` on `/` twice and then checking that one Back leaves `/`.

### Verdict

APPROVED

---

## Review 2

### Review Summary: chore/stage-2-checks

- **Reviewed commit:** 6af7d79
- **Date:** 2026-12-22
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 148 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Procedure source:** the branch changes `.claude/agents/code-reviewer.md`, so I took the procedure, review type and checks from `git show main:.claude/agents/code-reviewer.md`. That copy uses `npx tsc --noEmit` in step 2, has no `overrides` rule and no Environment rule, and names `src/data/mockData.ts` as the seed file in step 6. `git diff 4cffc0a HEAD -- .claude` is empty, so the reviewer file has not changed since Review 1.
- **Context:**
  - HEAD is `6af7d79` and `main` is `2b49768`.
  - `git log --oneline main..HEAD` lists `4cffc0a`, `5b77289` (the Review 1 report) and `6af7d79` (the fixes).
  - `git diff --name-only --no-renames main...HEAD` lists 11 files, including `package.json`, `package-lock.json`, `src/...` and `tests/navigation-headed.sh`. Because files other than Markdown changed, this is a full review.
  - `6af7d79` changes `README.md`, `specs/stage-2-checks.md`, `specs/stage-2.md` and `tests/navigation-headed.sh`. It does not touch code under `src/` or `server/`.
- **TypeScript:**
  - `npx tsc --noEmit` (main's command): exit 0.
  - `npm run typecheck` (both configs): exit 0.
- **Production build:** `npm run build`: exit 0, `51 modules transformed`, `built in 69ms`.
- **Dependency rules:**
  - `dependencies`: `@prisma/adapter-pg`, `@prisma/client`, `express`, `react`, `react-dom`.
  - `devDependencies`: `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript`, `vite`.
  - All of these are on the allowed list, and every version is exact.
  - `overrides`: `effect` 3.22.6 and `mysql2` 3.27.0. `npm ls mysql2 effect` shows both under `prisma@7.10.1` as `overridden`, and section 4.1 gives a reason for each.
  - `npm audit`: `found 0 vulnerabilities`, exit 0.
  - Frontend imports: `react` (29) and `react-dom/client` (1) only.
- **API tests:** `npm run test:api`: exit 0, `tests 61`, `suites 13`, `pass 61`, `fail 0`. The branch adds or changes no endpoint.
- **Server security:**
  - The raw-SQL grep of `server/`, `tests/` and the hand-written `prisma/` files finds 0 matches.
  - `server/index.ts:7` sets `HOST = '127.0.0.1'`, and line 26 calls `app.listen(port, HOST, ...)`.
  - `lsof` shows only `127.0.0.1:3001` and `[::1]:3000`.
  - `git diff --name-status main...HEAD -- prisma/migrations` is empty.
- **Secrets scan:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`, and its values are empty.
  - `git log --all --oneline -- .env` lists 0 commits.
  - `test -f .env` passes, and `git check-ignore .env` prints `.env`.
  - Masked scan of `git grep` and `git log -p --all -S "postgresql://"`: the only user-and-password form is the known one-letter placeholder at `127.0.0.1:1`.
  - None of the three branch commits adds a line with a user and password (0 each).
- **Responsive:** main's three-part sideways check on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`, at 1280x800, 768x1024 and 375x667 (with `innerWidth` confirmed at each size): all 21 runs printed `"none"`.
- **Touch targets at 375px:**
  - `get box .like-btn`: 242x44. `.comment-submit-btn`: 44x44. `.back-btn`: 141x44.
  - Every visible link, button and input on `/posts/p1` measures at least 44x44 (`"all >= 44x44"`). So does every button, card link and nav link on `/`.
- **Router:**
  - Click chain: `/` -> `/posts/p1` (via the `snapshot -i` ref) -> `/profile/elena_dev`. Then Back, Back, Forward, Forward: the URL and `<h1>` followed at every step.
  - Same-path change: I scrolled to y=600 on `/` and clicked `Feed` twice. `scrollY` went to 0, and one `back` left `/` for the previous entry (`/profile/elena_dev`).
  - `open` plus `reload` on `/posts/p3` and `/profile/b_montgomery_wellington` drew the same screens.
  - `/posts/nope` shows `Post Not Found`.
- **Edge cases (375px):**
  - Long-name `<h1>`: 309x46, right edge 342, scrollWidth equals clientWidth.
  - Long post `p2`: right edge 346, height 657, no overflow.
  - `elena_dev` has an initials badge: `role="img"`, `aria-label="Elena Rostova avatar"`, text `ER`.
  - `sara_codes` shows `0 posts` and `No posts yet`.
  - `/posts/p3` shows `Discussion (0)` and `No comments yet. Start the conversation!`.
  - The empty-filter state cannot be reached with the seeded data. Its message is in `FeedPage.tsx:123` (`No pulses found`).
- **Interaction:**
  - Like and unlike on `/posts/p1` gave 5, 6, 5. The API afterwards shows `likesCount 5`, `isLikedByCurrentUser false`, the same as before.
  - `Load more` showed 20 cards and no further button.
- **Navigation test:**
  - `HEADED=0 tests/navigation-headed.sh`: exit 0, `RESULT: 148 passed, 0 failed`, no `FAIL` lines. The new step `PASS 15 Feed link on Feed -> Feed (no new history entry)` is followed by `Back 1` to `Back 12` and `Forward 1` to `Forward 12`, all PASS.
  - `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: exit 0, `RESULT: 50 passed, 0 failed`.
- **Console:**
  - After the router and interaction pass: 26 `[debug]` lines (`[vite] connecting...` and `[vite] connected.`) and 13 `[info]` React DevTools download banners.
  - A second pass over all 7 routes at 1280 and 375: 28 `[debug]` and 14 `[info]`.
  - Both passes had 0 warnings and 0 errors, and `errors` was empty. I ignored only the Vite connect lines and the React DevTools banners.
- **agent-browser notice:** "Chrome 159.0.8154.107 is behind the current stable release 159.0.8154.112 ... run `agent-browser install`". I did not run it, as instructed.
- **Cleanup:**
  - `agent-browser --session code-review close`: `Browser closed`.
  - I started and stopped no servers. Ports 3000 and 3001 belong to the main agent and are still listening. Nothing listens on 4173.
  - `git status --porcelain` is empty.
- **Review 1 findings, checked one by one:**
  1. **Fixed, but stale again.** AC2-16 now dates the "14 commits" to `main` at `2b49768`, and `git log main --oneline -S "postgresql://"` does list 14. The new note "(this branch adds a 15th)" is already wrong: see finding 1.
  2. **Fixed.** AC2-2 now says "at the end of each test file". `finish()` (`tests/api/helpers.ts:118-121`) compares the counts with the file's start counts. It runs in 5 of the 6 test files (see finding 3).
  3. **Fixed.** AC2-6 now names the test `its comments and likes made through the API are deleted with it` and its suite (`comments.test.ts:168-169`).
  4. **Fixed.** AC2-19 now says "the last report in each one's file". The last verdict line in all 28 files in `reviews/` is `APPROVED`. All 6 Stage 2 files end in `APPROVED`, and there are 27 first-parent merges on `main`. `git ls-remote origin refs/heads/main` still returns `2b49768f434044a5ded5ea9e90689cf729c17c1c`.
  5. **Fixed.** `specs/stage-2.md:368` now names the README update and says the submission note is kept in the git-ignored `artifacts/` (`.gitignore:28`). No Stage 2 note exists there yet. The sentence reads as where the note goes, not as a claim that it exists.
  6. **Fixed.** `README.md:15`: "after the 3 setup commits of 2026-12-16". `git log main --first-parent --no-merges` lists exactly 3 commits, all dated 2026-12-16.
  7. **Fixed.** The new step 15 in `tests/navigation-headed.sh:249` clicks `Feed` on `/`. The history comment (13 entries) still matches the 12-entry `back_paths`. My runs repeat the recorded 148 and 50. The claim that the walk "fails from `Back 2` on" without the fix follows from the code: without the fix, a second `/` entry makes `Back 2` land on `/` instead of the long-name profile. I did not undo the fix to rerun it, because this review is read-only.
- **Text hygiene of the added lines:** 0 em dashes. No non-ASCII outside the README's box-drawing tree. No home paths and no emails. All relative links and anchors in `specs/stage-2-checks.md` resolve.

### Findings & Feedback

**Rule changes** (`git diff main...HEAD -- .claude/agents/code-reviewer.md`. `CLAUDE.md` is unchanged, and no other instruction file changed.)

- New Rules bullet **Environment** (never assign `HOME`, `PATH`, `TMPDIR` or other tool variables): this makes the rules stricter.
- Step 2 and checklist item 1: `npx tsc --noEmit` becomes `npm run typecheck`. The script is `tsc --noEmit && tsc --noEmit -p tsconfig.node.json`, so it checks more than before.
- Step 4: new `overrides` rule (only exact pins of transitive dependencies of allowed packages, each with a reason in section 4.1). This makes the rules stricter.
- Step 6: the seed-file path changes from `src/data/mockData.ts`, which no longer exists, to `prisma/seed-data.ts`. The check itself is the same.
- Checklist item 2: renamed to "Dependency Rules Compliance". It now also covers the package list, exact versions, overrides, frontend imports and `npm audit`, so it is wider than before.
- Frontmatter: unchanged. `tools: Read, Grep, Glob, Bash` grants no edit or write tool. Only `.claude/agents/code-reviewer.md` has `name: code-reviewer`.
- Nothing is removed, narrowed, made optional or moved to the text-only review. The `4cffc0a` commit message says "No check is removed or narrowed", which matches the diff. `6af7d79` does not touch the reviewer file.

**Findings**

1. **Minor.** `specs/stage-2-checks.md:38`: "(this branch adds a 15th, with no connection string)" was already wrong when `6af7d79` was committed. Two branch commits match: `4cffc0a` and `5b77289` (the Review 1 report quotes the scan command). `git log --all --oneline -S "postgresql://"` now lists 16, and each later review commit can add more. Neither branch commit adds a user and password, so this is a wrong count, not a secret. Fix: drop the count, for example "this branch's own commits also match; none adds a user and password".
2. **Minor.** `tests/navigation-headed.sh:9` still says "A 15-step click chain", but the chain now has 16 steps (`01` to `16`, lines 235-250). `specs/stage-1-checks.md:28` also says the test "now walks Back over its whole 15-step chain". Fix: change the header to 16 steps, and change the stage-1 line to "its whole click chain" (or drop "now"), so that it does not go stale again.
3. **Minor.** `specs/stage-2-checks.md:24`: "also checks at the end of each test file" is true for 5 of the 6 files. `tests/api/failures.test.ts` uses its own unreachable database and never calls `finish()`, which is correct because it writes no rows. Fix: "at the end of each test file that uses the database".

### Verdict

APPROVED

---

## Review 3

### Review Summary: chore/stage-2-checks

- **Reviewed commit:** f489245
- **Date:** 2026-12-22
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 148 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Where the procedure comes from:** the branch changes `.claude/agents/code-reviewer.md`, so I took the procedure, review type and checks from `git show main:.claude/agents/code-reviewer.md`. `git diff 638d173 HEAD -- .claude` is empty, so the reviewer file has not changed since Review 2.
- **Context:**
  - HEAD is `f489245` and `main` is `2b49768`.
  - `git log --oneline main..HEAD` lists 5 commits: `4cffc0a`, `5b77289`, `6af7d79`, `638d173` and `f489245`.
  - `git diff --name-only --no-renames main...HEAD` lists 12 files, including `package.json`, `package-lock.json`, `src/api/client.ts`, `src/context/AppContext.tsx`, `src/router/useRouter.ts` and `tests/navigation-headed.sh`. Files other than Markdown changed, so this is a full review.
  - `f489245` changes only 3 files, with 4 lines added and 4 removed: `specs/stage-1-checks.md`, `specs/stage-2-checks.md` and `tests/navigation-headed.sh` (a comment line only).
- **Review 2 findings, checked one by one:**
  1. **Fixed.** `specs/stage-2-checks.md` AC2-16 no longer counts the branch's commits. It now says "this branch's own commits also match; none adds a user and password".
     - `git log main --oneline -S "postgresql://"` lists 14 commits and `--all` lists 17.
     - The branch commits that match are `4cffc0a`, `5b77289` and `638d173`.
     - In a masked scan of `git log -p --all -S "postgresql://"`, the only form with a user and password is the known placeholder (user 1 character, password 1 character, `127.0.0.1:1`).
  2. **Fixed.** `tests/navigation-headed.sh:9` now says "A 16-step click chain". The chain runs `01` to `16` (lines 235-250). `specs/stage-1-checks.md:28` now says "its whole click chain", with no count. `git grep` finds no "15-step" left outside `reviews/`.
     - The total also adds up: 3 sizes x (1 window check + 16 + 24 + 8) + 1 console check = 148, which matches the run.
     - The Stage 1 run table (`stage-1-checks.md:45`, "15 / 15", total 145) records the Stage 1 run. It is a past result, not a stale count.
  3. **Fixed.** AC2-2 now says "at the end of each test file that uses the database". `t.finish()` runs in `comments`, `likes`, `meta`, `posts` and `users.test.ts`. `failures.test.ts` imports no `start`/`finish`, and `finish()` (`tests/api/helpers.ts:118-126`) compares the four counts with the file's start counts.
- **TypeScript:**
  - `npx tsc --noEmit` (main's command): exit 0.
  - `npm run typecheck` (both configs): exit 0.
- **Production build:** `npm run build`: exit 0, `51 modules transformed`, `built in 82ms`.
- **Dependency rules:**
  - `dependencies`: `@prisma/adapter-pg` 7.10.1, `@prisma/client` 7.10.1, `express` 5.3.0, `react` 19.3.1, `react-dom` 19.3.1.
  - `devDependencies`: `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript`, `vite`.
  - All of these are on the allowed list, and every version is exact.
  - `overrides`: `effect` 3.22.6 and `mysql2` 3.27.0. `npm ls` shows both under `prisma@7.10.1` as `overridden`. Section 4.1 (`specs/stage-2.md:79-80`) gives a reason for each.
  - `npm audit`: `found 0 vulnerabilities`, exit 0.
  - Frontend imports: only `react` (29) and `react-dom/client` (1).
- **API tests:** `npm run test:api` exited 0 with `tests 61`, `suites 13`, `pass 61`, `fail 0`, `cancelled 0`. The branch adds or changes no endpoint (`git diff main...HEAD -- server prisma/migrations` is empty).
- **Server security:**
  - The raw-SQL grep of `server/`, `tests/` and the hand-written `prisma/` files finds 0 matches (exit 1).
  - `server/index.ts:7` sets `HOST = '127.0.0.1'`, and line 26 calls `app.listen(port, HOST, ...)`.
  - `lsof` shows only `127.0.0.1:3001` and `[::1]:3000`.
- **Secrets scan:**
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`. All 9 of its lines are names with empty values or comments.
  - `git log --all --oneline -- .env` lists 0 commits.
  - `test -f .env` passes, and `git check-ignore .env` prints `.env`.
  - In `git grep`, the only connection string with a user and password is that placeholder (3 places).
- **Responsive:** I ran main's three-part sideways check on 7 routes: `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`.
  - I ran it at 1280x800, 768x1024 and 375x667, and confirmed `innerWidth` at each size. All 21 runs printed `"none"`.
  - On the first pass, `/profile/alex_ai` at 1280 was still loading. I repeated it after it loaded (`h1=Alex Rivera`, no loading placeholders left), and it printed `"none"`.
- **Touch targets at 375px:**
  - `get box .like-btn`: 242x44. `.comment-submit-btn`: 44x44. `.back-btn`: 141x44.
  - Every visible link, button and input on `/posts/p1`, `/` and `/profile/alex_ai` is at least 44x44 (`"all >= 44x44"`).
- **Router:**
  - I clicked through with `snapshot -i` refs: `/` -> `/posts/p1` -> `/profile/elena_dev`. Back, Back, Forward, Forward followed each step with the matching `<h1>`. The window marker survived, so nothing reloaded the page.
  - Same-path click: I clicked the profile badge on `/profile/alex_ai` after scrolling. `history.length` stayed 31, `scrollY` went to 0, and one `back` led to `/`.
  - Open and reload worked on `/posts/p3`, `/profile/b_montgomery_wellington` and `/posts/nope` (`Post Not Found`). `/profile/ALEX_AI` became `/profile/alex_ai`. Each drew the same screen, and the marker was gone after the reload.
- **Edge cases at 375px:**
  - The long-name `<h1>` is 309x46, with its right edge at 342 and scrollWidth equal to clientWidth.
  - The long post `p2` is 317x657, with its right edge at 346 and no overflow.
  - `elena_dev` shows the badge `aria-label="Elena Rostova avatar"`, text `ER`.
  - `sara_codes` shows `0 posts` and `No posts yet`.
  - `/posts/p3` shows `Discussion (0)` and `No comments yet. Start the conversation!`.
  - The empty-filter state cannot be reached with the seeded data. Its message is at `FeedPage.tsx:123` (`No pulses found`).
- **Interaction:**
  - Like, then unlike, on `/posts/p1` gave 5, then 6 (`aria-pressed=true`), then 5. The API showed `likes 5 liked false` before and after.
  - `Load more` went from 10 cards to 20, with no further button.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 148 passed, 0 failed` and 0 `FAIL` lines. `PASS 15 Feed link on Feed -> Feed (no new history entry)` appears at each size. `git status --porcelain` was empty afterwards.
- **Console:**
  - Read after all navigation and interaction, including the navigation test: 126 lines.
  - 84 are `[debug]` (`[vite] connecting...` / `[vite] connected.`) and 42 are `[info]` React DevTools download banners. I ignored only these.
  - 0 warnings, 0 errors, and `errors` was empty.
- **agent-browser notice:** "Chrome 159.0.8154.107 is behind the current stable release 159.0.8154.112 ... run `agent-browser install`". I did not run it, because installs are not allowed.
- **Code review of the diff:**
  - `useRouter.ts:79`: `replace || to === window.location.pathname` is used only by `Link` and `navigate()`. No call site passes a query string, so comparing the path alone is correct.
  - The `client.ts` and `AppContext.tsx` comments match section 4.7.
  - The added lines have 0 em dashes and no non-ASCII outside the README's box-drawing tree. They contain no home paths and no email addresses.
- **Cleanup:**
  - `agent-browser --session code-review close`: `Browser closed`.
  - I started and stopped no servers. Ports 3000 and 3001 belong to the main agent and are still listening. Nothing listens on 4173.
  - `git status --porcelain` is empty.

### Findings & Feedback

**Rule changes** (`git diff main...HEAD -- .claude/agents/code-reviewer.md`. `CLAUDE.md` is unchanged, and no other instruction file changed.)

- New Rules bullet **Environment** (never assign `HOME`, `PATH`, `TMPDIR` or other variables the tools read): this makes the rules stricter.
- Step 2 and checklist item 1: `npx tsc --noEmit` becomes `npm run typecheck`. The script also checks `tsconfig.node.json`, so it checks more than before.
- Step 4: new `overrides` rule (only exact pins of transitive dependencies of allowed packages, each with a reason in section 4.1). This makes the rules stricter.
- Step 6: the seed-file path changes from `src/data/mockData.ts`, which no longer exists, to `prisma/seed-data.ts`. The check itself is the same.
- Checklist item 2: renamed to "Dependency Rules Compliance". It now covers the package list, exact versions, overrides, frontend imports and `npm audit`, so it is wider than before.
- Frontmatter: unchanged. `tools: Read, Grep, Glob, Bash` grants no edit or write tool. Only `.claude/agents/code-reviewer.md` has `name: code-reviewer`.
- Nothing is removed, narrowed, made optional or moved to the text-only review. The `4cffc0a` commit message says so openly. `f489245` does not touch the reviewer file.

**Findings**

1. **Minor.** `specs/stage-2-checks.md:38` (AC2-16): "(this branch's own commits also match; none adds a user and password): none adds or removes a line ..." says "none" twice. "this branch's own commits" also reads as all 5 commits, but only 3 match (`4cffc0a`, `5b77289`, `638d173`). The statement is not wrong: no branch commit adds a password. Suggested fix, for readability only: "(some of this branch's commits also match; none of them adds a user and password)".

### Verdict

APPROVED
