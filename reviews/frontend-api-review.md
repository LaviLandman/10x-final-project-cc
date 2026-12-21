# Code Review: feature/frontend-api

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/frontend-api

- **Reviewed commit:** 4beb863
- **Date:** 2026-12-21
- **Review type:** Full (the branch also changes an instruction file, `CLAUDE.md`, so it was reviewed under `main`'s reviewer instructions with the rule change check)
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

- **Procedure source:** `git diff main -- .claude/agents/code-reviewer.md` printed 0 lines, so the branch's reviewer file is the same as `main`'s. The procedure was taken from `git show main:.claude/agents/code-reviewer.md`.
- **Context:**
  - The branch has one commit, `4beb863 feat(frontend): connect the screens to the API server`.
  - `git diff --stat`: 37 files changed, 1535 insertions(+), 501 deletions(-).
  - `git diff --name-only --no-renames` lists `CLAUDE.md` (an instruction file) plus `src/`, `prisma/`, `tests/` and `vite.config.ts` files, so this is a full review with the rule change check.
  - `src/data/mockData.ts` was renamed to `prisma/seed-data.ts` (99% similar). The only changed line is the type import, now `../src/types/index.ts`.
- **TypeScript:**
  - `npx tsc --noEmit` exited 0.
  - `npm run typecheck` (frontend and `tsconfig.node.json`) exited 0.
- **Build:** `npm run build` exited 0. Output: `dist/assets/index-5Ko2sTAE.js 254.01 kB`, `✓ built in 89ms`.
- **Dependencies:**
  - `git diff main...HEAD -- package.json package-lock.json` printed 0 lines.
  - Runtime packages are `@prisma/adapter-pg`, `@prisma/client`, `express`, `react` and `react-dom`. Dev packages are `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript` and `vite`. All are on the allowed list and all versions are exact.
  - A grep of `src/` for non-relative imports other than `react`/`react-dom` found nothing (grep exit 1).
  - `fetch(` appears only in `src/api/client.ts:53`.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:**
  - `npm run test:api` exited 0 with `tests 61`, `pass 61`, `fail 0`.
  - Row counts before and after were `users=9 posts=20 comments=43 likes=66`.
  - The branch changes no endpoint. `git diff --name-status main...HEAD -- prisma/migrations server` is empty. `tests/api/failures.test.ts` changes only its header comment.
  - `src/api/endpoints.ts` matches section 4.3 for methods and addresses: `PUT`/`DELETE` `/posts/:id/like`, `PATCH`/`DELETE` `/posts/:id`, `DELETE /comments/:id`, and `GET /users/:username/posts?cursor=`. Every path segment is passed through `encodeURIComponent`.
- **Security:**
  - The server listens with `app.listen(port, HOST, ...)` and `HOST = '127.0.0.1'` (`server/index.ts:7,26`).
  - A grep for `$queryRaw(`, `$executeRaw(` and the `Unsafe` variants in `server`, `prisma` and `tests` found no matches.
  - The Vite proxy (`vite.config.ts`) targets `http://127.0.0.1:3001`, has no `host` setting, and Vite listens on `[::1]:3000` only (`lsof`).
  - `src/` has no `dangerouslySetInnerHTML`.
  - Authorship is not trusted to the client. `Edit`/`Delete` are shown only when `post.author.id === currentUser.id`, where the current user comes from `GET /api/me`. The server's `403` check is unchanged.
- **Secrets:**
  - `test -f .env` succeeded, and `git check-ignore .env` printed `.env`.
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` printed nothing.
  - `.env.example` has `DATABASE_URL=`, `DATABASE_URL_UNPOOLED=` and `PORT=`, all empty.
  - The branch diff contains 0 `postgresql://` strings.
  - Every connection string with a user part in `git log -p --all -S "postgresql://"` is the known placeholder recorded in earlier reviews: 3 lines, a 1-character user and password at `127.0.0.1:1`. It is not a credential.
- **Responsive layout:**
  - The main reviewer file's three-part sideways check printed `"none"` on 11 routes at each of 1280x800, 768x1024 and 375x667. The routes were `/`, `/posts/p1`, `/posts/p3`, `/posts/p2`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/priya_ml`, `/posts/nope` and `/profile/nobody`.
  - The check also printed `"none"` after publishing a post with a 110-character word, and on the profile while `Your like was not saved.` was showing at 375px.
- **Touch targets at 375px:** a script measured every visible `button` and `a`, plus the like, comment, back, submit, filter chip, tag pill, Edit/Delete and Load more controls, on `/`, `/posts/p1` (own post, with Edit and Delete), `/posts/p3`, `/profile/alex_ai` and `/profile/sara_codes`. Every page reported `"all >= 44x44"`.
- **Tag filter bar:**
  - At 375x667: chips `All Pulses (20),#AI,#Quantization,#Benchmarking,More tags (+15)`, bar height 96px, first post card top at 621px (inside the 667px window).
  - At 1280: 5 tags, then `More tags (+13)`.
  - With `#Rust` chosen and the list collapsed, the chosen chip stays visible: `...,#Rust*,More tags (+12)`. The Rust filter shows `post-p7,post-p14`.
- **Router:**
  - Clicked links from snapshot refs. Feed to `/posts/p1` (`Post by Alex Rivera`), then `/profile/alex_ai` (`Alex Rivera`).
  - Back twice and Forward twice gave the right URL and `<h1>` each time. The `window` marker stayed `1`, so no reload happened.
  - `open /posts/p2` and `/profile/elena_dev`, then `reload`, rendered the same screen with the marker `undefined` (a real reload).
  - `/profile/ALEX_AI` is replaced by `/profile/alex_ai`.
- **Edge cases:**
  - Elena's avatar is `DIV role=img label=Elena Rostova avatar text=ER`.
  - The long name wraps without sideways scrolling.
  - `/profile/sara_codes` shows `0 posts / No posts yet`.
  - `/posts/p3` shows `No comments yet. Start the conversation!`.
  - An empty feed, faked with a network route that answers `{"posts":[],"nextCursor":null}`, shows `No pulses found`.
- **Data flows (normal API server, then cleaned up):**
  - Publish: the new post appears first, `All Pulses (21)`, and the textarea empties.
  - Load more: 11, then 21 cards, 21 unique ids, and the button is gone.
  - Comment: `Discussion (1)` and a count of 1.
  - Like and unlike: `true 1`, then `false 0`. Three fast clicks ended on `true 1` and stayed `true 1` after a reload.
  - Edit: Save is disabled at first and with whitespace only. Saving gave `Review check post edited`, with tags `#AI,#React`. Cancel kept the saved text.
  - Comment delete: the inline question appeared with focus on `Cancel`, then `Discussion (0)`.
  - Post delete: the screen went to `/`, `All Pulses (20)`, and the post is gone.
  - Row counts afterwards: `users=9 posts=20 comments=43 likes=66`.
- **Likes Received is not counted twice:** on `/profile/elena_dev`, liking `p8` went `12 → 13`, and unliking went back to `12`.
- **Failure paths (agent-browser network routes):**
  - An aborted `PUT`/`DELETE` on `/api/posts/p8/like` rolled back to `false/5` with `msg=[Your like was not saved.]`. The line was empty again after 5 s.
  - An aborted `/api/me` shows a page-level `<h1>` `Could not reach the server.` with `Try again`. Try again loaded `Community feed` with 10 cards.
  - An aborted Load more kept 10 cards and showed `Could not reach the server. / Try again`. The retry gave 20 cards.
  - An aborted publish kept the text and showed `Could not reach the server. Your post was not saved.`
  - Not re-run: the 10-second no-answer limit. The proxy target is fixed to 3001, and the main session's API server holds that port. I checked it by reading `src/api/client.ts:50-74`: the abort timer also covers reading the body.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Console:** after a reload and a normal-use pass (9 route changes, like/unlike, Load more, Back/Forward):
  - `console` showed only `[debug] [vite] connecting...`, `[debug] [vite] connected.` and the React DevTools `[info]` banner, all ignored as allowed.
  - `errors` was empty.
  - The page errors I caused on purpose are covered in finding 3.
- **AC2-10:** a grep of `src/` for `INITIAL_|localStorage|Reset|sessionStorage|dangerouslySetInnerHTML` and seeded texts (`Alex Rivera`, `Elena Rostova`, `Montgomery`, `unsplash`) found no matches. `src/data` no longer exists.
- **Cleanup:**
  - `agent-browser --session cr-fe-api close` printed `✓ Browser closed`.
  - I started no server. Ports 3000 and 3001 are still held by the main session's servers, as instructed.
  - `git status --short` is empty. `dist/` is git-ignored.

### Findings & Feedback

**Rule changes** (`CLAUDE.md` is the only instruction file changed; `.claude/agents/code-reviewer.md` is unchanged, and no other agent file exists):

- **Removed, narrowed or made optional:** none. No check moved from the full review to the text-only review.
- **Frontmatter:** no changes. The reviewer's `tools:` line on `main` is `Read, Grep, Glob, Bash`, with no edit or write tools. No other file is named `code-reviewer`.
- **Workflow steps ("How we work"):** unchanged. The hunks are at lines 16-29, 42-48 and 83-91, which are the run commands, the ground rules and "Where things are".
- **Tightened:**
  - New ground rule: "All server requests go through `src/api/`."
  - The seed data rule now names one fixed file, `prisma/seed-data.ts`. Before, it named `src/data/mockData.ts` "until `feature/frontend-api`".
- **Information only:**
  - The `npm run dev` and `npm run preview` notes say `/api` goes to the API server.
  - The navigation test now also needs `npm run dev:server`.
  - A new "two servers" paragraph.
  - The `src/` list replaces `data/` with `api/` and `hooks/`.
  - The `prisma/` list adds `seed-data.ts`.
- **Deferred, not a finding:** `main`'s reviewer file (line 58) still names `src/data/mockData.ts`. The user deferred this to master plan task 12. The seed data is still in one file, `prisma/seed-data.ts`.

**Code findings:**

1. **Minor** - `prisma/seed-data.ts:540` and `:3`: two stale comments. Line 540 says "(see enrichPost in AppContext)", but `enrichPost` no longer exists. The server counts likes. Line 3 says "hours before the page loaded", but the times are now set when the seed runs. Fix: point to the server's count and say "before the seed ran".
2. **Minor** - `README.md:30`: lists `data/mockData.ts`, which this branch removed. The README was already Stage 1 only on `main` ("no server or database", line 5). Fix: update it with the Stage 2 README work, or at least the folder tree.
3. **Minor** - `src/api/client.ts:75-79`, `src/pages/PostDetailPage.tsx:84`: a `2xx` answer that is valid JSON but the wrong shape is passed on as typed data. There is no error boundary, so the app goes blank. I faked `{"oops":1}` for `/api/posts/p1`: the root was empty (`innerHTML.length 0`), with `TypeError: Cannot read properties of undefined (reading 'id')`. The real API never sends this, so it is defense in depth only. Fix (optional): add a top-level error boundary that shows `LoadError`.
4. **Minor** - `src/pages/FeedPage.tsx:27-28,47-50`: if only `GET /api/tags` fails, the bar shows `All Pulses` without a count and no tag chips. No message is shown, and nothing offers a retry, because the feed's `Try again` only appears when the posts fail. This is a graceful fallback and the feed works, so it does not block. Fix: show a small retry under the bar, or retry the tags together with the next feed load.
5. **Minor** - `src/hooks/useLike.ts:38`: `confirmed.current = answer` also takes answers to older clicks. Suppose an older click's answer arrives after the newer one, and a later click then fails. The rollback could then restore that older state. This needs out-of-order answers, so it is an unlikely edge case. Fix: update `confirmed` only when `click === lastClick.current`, or keep the confirmed state of the highest click number answered.

### Verdict

APPROVED

---

## Review 2

### Review Summary: feature/frontend-api

- **Reviewed commit:** a88394e
- **Date:** 2026-12-21
- **Review type:** Full. The branch also changes an instruction file (`CLAUDE.md`), so it was reviewed under `main`'s reviewer instructions, with the rule change check.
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

- **Where the procedure came from:** `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` printed `SAME`, so the branch copy matches `main`'s. I followed `main`'s version.
- **Context:**
  - Branch `feature/frontend-api`, HEAD `a88394e`. It has 3 commits: `4beb863` (feat), `2b73e0a` (review 1), and `a88394e` (the fixes).
  - `git diff --stat main...HEAD`: 39 files changed, 1751 insertions(+), 505 deletions(-).
  - `git diff --name-only --no-renames` lists `CLAUDE.md` plus `src/`, `prisma/`, `tests/` and `vite.config.ts` files, so this is a full review with the rule change check.
  - `git show a88394e --stat`: 7 files changed: `prisma/seed-data.ts`, `specs/stage-2.md`, `src/App.tsx`, the new `src/components/ErrorBoundary.tsx`, `src/hooks/useLike.ts`, `src/pages/FeedPage.tsx` and `src/styles/Feed.css`. It does not change `CLAUDE.md` or `.claude/`.
- **TypeScript:**
  - `npx tsc --noEmit` exited 0.
  - `npm run typecheck` (frontend plus `tsconfig.node.json`) exited 0.
- **Build:** `npm run build` exited 0. It produced `dist/assets/index-CkP73qpf.js 254.80 kB` and printed `✓ built in 88ms`.
- **Dependencies:**
  - `git diff main...HEAD -- package.json package-lock.json` printed 0 lines.
  - Runtime packages: `@prisma/adapter-pg`, `@prisma/client`, `express`, `react`, `react-dom`.
  - Dev packages: `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `prisma`, `typescript`, `vite`.
  - All of them are on the allowed list, and every version is exact.
  - A grep of `src/` for imports that are neither relative nor `react`/`react-dom` found nothing (exit 1).
  - `fetch(` appears only at `src/api/client.ts:53`.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests and contract:**
  - `npm run test:api`: `tests 61`, `pass 61`, `fail 0`.
  - Row counts were `users=9 posts=20 comments=43 likes=66` before the run and after all my work.
  - `git diff --name-status main...HEAD -- prisma/migrations server` is empty, so the branch changes no endpoint and no migration.
  - `tests/api/failures.test.ts` changes only its header comment.
  - `src/api/endpoints.ts` matches the methods and addresses in section 4.3, and it passes every path segment through `encodeURIComponent`.
- **Security:**
  - `server/index.ts:7` sets `HOST = '127.0.0.1'`, and line 26 calls `app.listen(port, HOST, ...)`.
  - `git grep -nE 'queryRaw|executeRaw' -- server prisma tests` exited 1. The only matches in the working tree are the Prisma client's own declarations in `prisma/generated/`, which is git-ignored (`git check-ignore` confirms it).
  - `src/` contains no `dangerouslySetInnerHTML`, `localStorage`, `sessionStorage` or `INITIAL_`.
  - Vite listens on `[::1]:3000` only (`lsof`), and its proxy targets `http://127.0.0.1:3001`.
- **Secrets:**
  - `test -f .env` succeeded, and `git check-ignore .env` printed `.env`.
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`.
  - `git log --all --oneline -- .env` printed 0 lines.
  - `.env.example` has `DATABASE_URL=`, `DATABASE_URL_UNPOOLED=` and `PORT=`, all empty.
  - The branch diff mentions `postgresql://` twice, both in review 1's text, and neither has a user part.
  - In `git log -p --all -S "postgresql://"`, exactly 3 lines hold a connection string with a user part. All 3 are the known 17-character placeholder at `127.0.0.1:1` that earlier reviews recorded. It is not a credential.
- **Responsive layout:** the main reviewer file's three-part sideways check printed `"none"` on 9 routes at each width (1280x800, 768x1024, 375x667; `innerWidth x innerHeight` confirmed each). The routes were `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/posts/nope` and `/profile/nobody`.
- **Touch targets at 375px:**
  - A script measured every visible `button` and `a` in the nav and main areas. Results: `/` 56 controls, `/posts/p1` 11, `/posts/p3` 7, `/profile/alex_ai` 16, `/profile/sara_codes` 4. Every page reported `all >= 44x44`.
  - `get box` on Submit comment returned `width: 44`, `height: 44`. The like button measured 242x44.
- **Navigation test:** with the main session's servers running, `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Router:**
  - I clicked links found by snapshot refs: the feed, then `/posts/p1` (`Post by Alex Rivera`), then `/profile/elena_dev` (`Elena Rostova`).
  - Back twice and Forward twice showed the right path and `<h1>` each time. The `window` marker stayed `1`, so the page never reloaded.
  - I opened `/posts/p2` and `/profile/elena_dev` directly, then reloaded each. Both showed the same screen, with the marker `undefined` (a real reload).
- **Edge cases:**
  - Elena's avatar is `DIV label=Elena Rostova avatar text=ER`.
  - The long name `<h1>` at 375px is 309x46 with `right=342`, inside the 375px window.
  - `/profile/sara_codes` shows `0 posts` and `No posts yet`.
  - `/posts/p3` shows `No comments yet on this exploratory pulse...`.
  - A route answering `{"posts":[],"nextCursor":null}` for `/api/posts` makes the feed show `No pulses found`.
- **Fix for finding 3 (error boundary):**
  - I routed `/api/posts/p1` to answer `{"oops":1}` at 375px. The page showed the navigation bar, the `<h1>` `Could not reach the server.` with `role=alert`, and `Try again` at 99x44. The `#root` element was not empty (`innerHTML` length 1520). The sideways check printed `"none"`.
  - `Try again` with the bad answer still in place showed the error again.
  - Clicking the `/` link went to `Community feed` with 10 cards, so a route change clears the error. Back to `/posts/p1` showed the error again.
  - After removing the route, `Try again` loaded `Post by Alex Rivera`.
  - `errors` (uncaught page errors) was empty. The console held React's `The above error occurred in the <PostDetailPage>` reports for the failures I caused on purpose, which matches the component's comment.
- **Fix for finding 4 (tags):**
  - With `/api/tags` aborted at 375px, the feed showed 10 cards and only the `All Pulses` chip (no count). Under it was the line `Could not load the tags.` (`role=alert`) with `Try again` at 80x44. There was no page-level error, and the sideways check printed `"none"`.
  - After removing the route, `Try again` restored `All Pulses (20),#AI,#Quantization,#Benchmarking,More tags (+15)`, and the line was gone.
  - With both `/api/tags` and `/api/posts` aborted, the page showed 0 cards, no tag line and one `Try again` under `H2: Could not reach the server.` After removing the routes, that `Try again` loaded 10 cards and all the chips.
  - Publishing while the tags were in error: at 1280px, with `/api/tags` aborted, the tag line showed. I then removed the route and published `Review 2 check post (tags retry on publish)`. The new post appeared first, the chips came back as `All Pulses (21),...`, and the tag line went away.
  - I then deleted that post through the UI (`Delete this post?`, then `Delete`). The app went to `/` showing `All Pulses (20)`, and the API answered `404` for its id.
- **Fix for finding 5 (likes) on `p8`:** the run started at `false/5`.
  - Like gave `true/6`, and unlike gave `false/5`.
  - Three fast clicks ended on `true/6`, and the API also said `likesCount 6, isLikedByCurrentUser true`.
  - An aborted unlike rolled back to `true/6` with `Your like was not saved.` The message was gone after about 4 seconds.
  - A real unlike then gave `false/5`, and the API agreed.
  - The `confirmedClick` change was checked by reading the code: `useLike.ts:40-43` updates `confirmed` only for a click number higher than the one it already holds. Answers arriving out of order cannot be produced with agent-browser routes, which have no delay option.
- **Not re-run:** the 10-second no-answer limit. The proxy target is fixed to port 3001, which the main session's API server holds. Review 1 checked it by reading `src/api/client.ts:50-74`, and that code is unchanged.
- **Console:** I cleared the console, reloaded, opened 8 routes, used Load more (20 cards) and Back/Forward, then liked and unliked `p8` and added and deleted a comment on it (`Discussion (3)`, then `(2)`).
  - `console` showed only `[debug] [vite] connecting...`, `[debug] [vite] connected.` and the React DevTools `[info]` banner. All are ignored as the procedure allows.
  - `errors` was empty.
- **Cleanup:**
  - `agent-browser --session cr2-fe-api close` printed `✓ Browser closed`.
  - I started no server. Ports 3000 and 3001 are still held by the main session's servers, as instructed.
  - `git status --short` is empty.
  - Final row counts: `users=9 posts=20 comments=43 likes=66`.
  - agent-browser warned that its Chrome for Testing 159.0.8154.107 is behind the current stable release. I did not update it, because the instructions forbid downloads.

### Findings & Feedback

**Rule changes** (`CLAUDE.md` is the only instruction file the branch changes; `.claude/agents/code-reviewer.md` is unchanged, and there is no other agent file):

- **Removed, narrowed or made optional:** none. No check moved from the full review to the text-only review.
- **Frontmatter:** no changes. On `main`, the reviewer's `tools:` line is `Read, Grep, Glob, Bash`, with no edit or write tools. No other file is named `code-reviewer`.
- **Workflow steps ("How we work"):** unchanged. The hunks touch only the run commands, the ground rules and "Where things are". The fix commit `a88394e` does not touch `CLAUDE.md`.
- **Tightened:**
  - A new ground rule: "All server requests go through `src/api/`."
  - The seed data rule now names one fixed file, `prisma/seed-data.ts`.
- **Information only:**
  - The `/api` proxy notes for `npm run dev` and `npm run preview`.
  - The navigation test now also needs `npm run dev:server`.
  - A new paragraph on running the two servers.
  - The `src/` and `prisma/` folder lists are updated.

**Review 1 findings, rechecked at a88394e:**

- **Finding 1, fixed.** `prisma/seed-data.ts:3` now says "before the seed ran", and line 540 points to the server's `likesCount`. `git grep "enrichPost\|page loaded" -- prisma src` finds nothing.
- **Finding 2, deferred by the user to master plan task 12 (not a new finding).** Outside `reviews/`, the only current-state files that still name `src/data/mockData.ts` are `README.md:30` and `main`'s reviewer file at `.claude/agents/code-reviewer.md:58`. `specs/stage-1.md:75` and `specs/stage-1-checks.md:9` also name it, but they describe Stage 1 as it was. `specs/stage-2.md:275` names it only as the file's old name.
- **Finding 3, fixed.** See the error boundary evidence above. The 4.7 bullet "Server error or no answer" matches the behavior.
- **Finding 4, fixed.** See the tags evidence above. The 4.7 bullet "Tag filter bar" matches the behavior.
- **Finding 5, fixed** as review 1 suggested. The 4.7 bullet "Like" matches the code.

**New findings:**

1. **Minor** - `src/hooks/useLike.ts:40-47`: one case of answers arriving out of order is still left open.
   - Suppose click 1 (like) is still waiting, and then click 2 (unlike) fails. The screen rolls back to the state confirmed before both clicks: unliked.
   - Click 1's answer (liked) then arrives. `confirmed` is updated, but the screen is not, because `click !== lastClick.current`. The server says liked, while the screen shows unliked until the next click or a reload.
   - Spec 4.7 says the screen shows "the answer to the newest click that got one". After the late answer, that is click 1's answer.
   - This needs out-of-order answers, and the next click fixes it, because `PUT` and `DELETE` give the same result when repeated.
   - Suggested fix: remember that the last click failed. When a later-arriving answer becomes the new `confirmed`, call `onChangeRef.current(answer)`.
2. **Minor** - `src/App.tsx:67`, `src/components/ErrorBoundary.tsx:24-26`: the boundary resets only when the path changes.
   - After a render error on `/`, clicking the `Feed` or `DevPulse Home` link keeps the error screen, because the path stays `/`.
   - `Try again` still works, so this is cosmetic.
   - Optional fix: also reset on every navigation, for example with a history counter from the router as the key.

### Verdict

APPROVED
