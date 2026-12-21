# Code Review: fix/frontend-review-2

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/frontend-review-2

- **Reviewed commit:** 8f9a474
- **Date:** 2026-12-21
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

- **Context:**
  - The branch is `fix/frontend-review-2`. HEAD is `8f9a474`, with one commit on top of `main` `1279d3d` (the merge base is `1279d3d`).
  - `git diff --name-only --no-renames main...HEAD` lists `specs/stage-2.md`, `src/App.tsx`, `src/components/ErrorBoundary.tsx`, `src/hooks/useLike.ts` and `src/router/useRouter.ts`. That is 5 files, 22 insertions and 9 deletions.
  - The branch changes no instruction file, so no rule change check is needed. Some changed files are not Markdown, so this is a full review.
  - I read the whole diff and the code it depends on: `src/router/Link.tsx`, `src/router/Router.tsx` and `src/components/LikeButton.tsx`, the endpoint paths in `src/api/endpoints.ts`, and the `fetch` call in `src/api/client.ts:53`. I also read the two Minor findings of review 2 in `reviews/frontend-api-review.md`.
- **TypeScript:** `npx tsc --noEmit` exited 0. `npm run typecheck` exited 0.
- **Build:** `npm run build` exited 0 (`51 modules transformed`, `built in 98ms`).
- **Dependencies:**
  - `git diff main...HEAD -- package.json package-lock.json` is empty (0 lines).
  - Runtime packages: `react`, `react-dom`, `express`, `@prisma/client` and `@prisma/adapter-pg`. Dev packages: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `prisma`, `@types/express` and `@types/node`. Every version is exact. All of this is unchanged from `main`.
  - Imports in `src/` that are not relative: 29 from `react` and 1 from `react-dom/client`.
  - `dangerouslySetInnerHTML` appears 0 times.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:**
  - `npm run test:api` exited 0 with `tests 61`, `pass 61`, `fail 0`.
  - The branch changes no endpoint, server, Prisma or test file (`git diff --name-status main...HEAD -- prisma/migrations server tests` is empty).
- **Security and secrets:**
  - The grep for `$queryRawUnsafe|$executeRawUnsafe|$queryRaw(|$executeRaw(` in `server prisma tests` found nothing.
  - `server/index.ts:26` calls `app.listen(port, HOST, ...)`, with `HOST = '127.0.0.1'` (line 7).
  - `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`. `git log --all --oneline -- .env` prints 0 lines.
  - `test -f .env` succeeded. `git check-ignore .env` printed `.env`.
  - `git grep -n "postgresql://"` shows rule text, earlier reviews, `specs/stage-2.md:324` and `tests/api/failures.test.ts:14` (no user part). The branch diff contains 0 `postgresql://` strings.
  - In `git log -p --all -S "postgresql://"`, every connection string with a user part is a known placeholder already recorded in earlier reviews: a one-letter user and password at `127.0.0.1:1`, or a literal placeholder. None is a credential.
  - `.env.example` has empty values only: `DATABASE_URL=`, `DATABASE_URL_UNPOOLED=` and `PORT=`.
- **Row counts:** `users=9 posts=20 comments=43 likes=66` before the work, after `test:api`, and at the end.
- **Servers:** as instructed, I used the main session's running servers and did not start my own. Vite is on `[::1]:3000` and the API on `127.0.0.1:3001`; both answered `200`. Because I did not start Vite, I had no Vite log of my own, so React warnings were checked through the browser console.
- **Responsive layout:** the three-part sideways check printed `"none"` on 7 routes at each width: 1280x800, 768x1024 and 375x667 (`innerWidth x innerHeight` was confirmed at each). The routes were `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`.
- **Touch targets at 375px:**
  - Every visible `button` and `a` in the nav and main areas was at least 44x44: `/` 55 controls, `/posts/p1` 10, `/posts/p3` 6, `/profile/alex_ai` 15, `/profile/sara_codes` 3.
  - `get box`: the like button is 242x44, `Submit comment` 44x44 and `Back to Feed` 141x44. The boundary's `Try again` is 99x44.
- **Navigation test:** with the main session's servers running, `HEADED=0 tests/navigation-headed.sh` exited 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Router:**
  - I clicked links from `/` to `/posts/p1` (`Post by Alex Rivera`) and then to `/profile/elena_dev` (`Elena Rostova`).
  - Back twice and Forward twice showed the right path and `<h1>` each time. The `window` marker stayed `1`, so the page never reloaded.
  - I opened `/posts/p2` and `/profile/b_montgomery_wellington` directly and reloaded each. Both showed the same screen.
- **Edge cases:**
  - The long name `<h1>` at 375px is 309x46 with `right=342`.
  - Elena's avatar is `DIV role=img label=Elena Rostova avatar text=ER`.
  - `/profile/sara_codes` shows `0 posts` and `No posts yet`.
  - `/posts/p3` shows `No comments yet on this exploratory pulse - ...`.
  - With `/api/posts` routed to `{"posts":[],"nextCursor":null}`, the feed shows `No pulses found` with 0 cards.
- **Change 2 and 3 (the boundary resets on any navigation), at 375px:**
  - I routed `/api/posts` to answer `{"posts":[{"oops":1}],"nextCursor":null}`. The navigation bar stayed, with the h1 `Could not reach the server.` and 0 cards.
  - Clicking `Feed` while the bad answer was still in place showed the error again.
  - After removing the route, clicking `Feed` (path still `/`) showed `Community feed` with 10 cards.
  - I crashed the feed again with a reload and removed the route. Clicking the `DevPulse Home` link then showed `Community feed` with 10 cards.
  - Popstate to the same path: I pushed a second `/` entry, crashed the feed with a reload and removed the route. Back to the earlier `/` entry showed `Community feed` with 10 cards.
  - On `/posts/p1` answering `{"oops":1}`: the page showed the error. `Try again` with the bad answer still in place showed the error again. After removing the route, `Try again` loaded `Post by Alex Rivera`. Back went to `/` and Forward to `/posts/p1`, both correct.
- **Change 1 (`useLike`) on `p8`.** The API said `false 5` at the start.
  - **Out of order, the fixed case:** I patched `window.fetch` in the page so that `PUT .../p8/like` waited 1.5 s before being sent and `DELETE` was rejected with `TypeError`. I then clicked like and unlike 50 ms apart.
    - At 0.6 s the screen showed `false/5` with `Your like was not saved.`
    - At 3.1 s it showed `true/6`. The API said `true 6`. The message was gone at 5 s.
  - **Out of order, the old answer must not be shown:** after a reload (state `true/6`), `DELETE` waited 1.5 s and `PUT` waited 3 s. I clicked unlike and like 50 ms apart.
    - At 2.2 s, after the older answer had arrived and while the newer click was still waiting, the screen stayed `true/6`. It did not flip to `false/5`.
    - It ended on `true/6`, and the API agreed.
  - **The checks from before:** like gave `true/6` and unlike `false/5`. Three fast clicks ended on `true/6`, and the API agreed. An aborted unlike rolled back to `true/6` with the message, which was gone after about 5 s. A real unlike then gave `false/5`, and the API said `false 5`.
  - The final state of `p8` is `false 5`, as at the start.
- **The new spec sentence, tested against other errors (see finding 1):**
  - With `/api/posts` aborted, `/` showed h1 `Community feed` and h2 `Could not reach the server.` with 0 cards. After I removed the route, clicking `Feed` still showed the h2 error with 0 cards.
  - With `/api/me` aborted, the whole page showed `Could not reach the server.`, and the only nav link was `Feed`. After I removed the route, clicking `Feed` still showed the error. `Try again` then loaded `Community feed` with 10 cards.
- **Console:**
  - I cleared the console and page errors and reloaded. I then visited 7 routes and clicked `Feed`. I used `Load more` (20 cards) and Back/Forward, then liked and unliked `p8` (ending on `false/5`).
  - `console` showed only `[debug] [vite] connecting...`, `[debug] [vite] connected.` and the React DevTools `[info]` banner (twice, once per page load). All are ignored as the procedure allows.
  - `errors` was empty.
  - The React error reports from the boundary tests came from failures I caused on purpose, and the console was cleared before the clean pass.
- **Cleanup:**
  - `agent-browser --session cr3-fe close` printed `Browser closed`.
  - Ports 3000 and 3001 are still held only by the main session's servers. Nothing listens on 4173.
  - `git status --short` is empty.
- **Incident during the review, already cleaned up:**
  - In one shell call I named a zsh variable `HOME`. That overrode the home folder for that call. `agent-browser` then started a second daemon, which wrote 24 KB of session files into a new untracked folder in the repository. It also launched the installed Google Chrome, headless, with a temporary `--user-data-dir`, instead of Chrome for Testing. Nothing was downloaded.
  - I stopped that daemon and its Chrome, both of which I had started (PIDs 79600 and 79601). I deleted the untracked folder and confirmed that the temporary profile folder no longer exists.
  - The boundary results above come from the correct `cr3-fe` session at 375px, which I re-ran after that call.
- agent-browser warned that its Chrome for Testing 159.0.8154.107 is behind the current stable release. I did not update it, because the instructions forbid downloads.

### Findings & Feedback

1. **Blocking** - `specs/stage-2.md:235` (section 4.7, "Server error or no answer"): the new sentence describes more than the code does.
   - The sentence says: "`Try again` loads the screen again, and so does any navigation: a link (also one to the screen already shown), Back or Forward."
   - The bullet covers three kinds of error: a `5xx` or no answer, a failed `GET /api/me`, and an answer the screen cannot use. Nothing in the sentence limits it to the third kind.
   - The code resets only the error boundary (`src/App.tsx:68`). A screen's own load error does not reload on a link to the same screen, because the screen is not mounted again. Neither does the whole-page `/api/me` error.
   - What I saw:
     - After an aborted `/api/posts`, clicking `Feed` on `/` with the server back still showed `Could not reach the server.` and 0 cards.
     - After an aborted `/api/me`, clicking `Feed` still showed the error.
   - The spec is the contract that later tests will be run against, so as written the code and the spec disagree.
   - Fix, either of:
     - (a) Limit the sentence to the case it is about. For example: "After an answer the screen cannot use, `Try again` or any navigation (a link, also one to the screen already shown, Back or Forward) shows the screen again."
     - (b) Make the code match the wide reading. For example, let the screens' loads (and `retryMe`) also restart when `navigation` changes. That is a larger change.
2. **Minor (already on `main`, not caused by this branch)** - `src/router/Link.tsx:38`, `src/router/useRouter.ts:77-86`: a link to the screen already shown calls `pushState`. It adds a duplicate history entry: `history.length` went 2, 3, 4 on repeated `Feed` clicks on `/`. Back then stays on the same screen. Now that same-screen links matter for the reset, consider calling `navigate(to, true)` (replace) when `to` equals the current path. The counter would still grow, so the reset would keep working.
3. **Minor** - `src/hooks/useLike.ts:21`: the comment "when it equals `lastClick`, no newer click is waiting" is right. It could also say that `failedClick` is only set when the click that failed was the last one at that moment (line 52 returns early otherwise). Wording only.

The two Minor findings of review 2 are fixed, and both fixes work as the commit says:
- **Review 2 finding 1 (late like answer):** `useLike.ts:44-50`. Verified with the delayed `PUT` and rejected `DELETE` test above, plus the reverse test in which a newer click was still waiting.
- **Review 2 finding 2 (the boundary resets on same-path links):** `useRouter.ts:65,70,84`, `App.tsx:66-68`. Verified with the `Feed` and `DevPulse Home` links on `/`, and with Back between two `/` entries.

### Verdict

CHANGES REQUESTED
