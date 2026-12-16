# Code Review: docs/preview-checks

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/preview-checks

- **Reviewed commit:** a842732
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (dev server: `RESULT: 145 passed, 0 failed`; production build on 4173: `RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** branch `docs/preview-checks`, one commit `a842732` on top of `main` at `ac55d66` (merge-base = `ac55d66`). 4 files changed, 23 insertions, 7 deletions: `CLAUDE.md`, `README.md`, `specs/stage-1-checks.md`, `tests/navigation-headed.sh`. `git diff --stat main...HEAD -- src index.html vite.config.ts package.json package-lock.json` is empty, so no app code changed. The script diff touches only header comments and the error message on line 73. `bash -n tests/navigation-headed.sh` exit 0.
- **TypeScript:** `npx tsc --noEmit` exit 0, no output.
- **Build:** `npm run build` exit 0. Output: `dist/index.html` 0.85 kB, `dist/assets/index-zRTOOlVq.css` 15.66 kB, `dist/assets/index-05PuozIO.js` 247.07 kB.
- **Dependencies:** `package.json` has `dependencies` react 19.3.1 and react-dom 19.3.1 only. `devDependencies` are only @types/react, @types/react-dom, @vitejs/plugin-react, typescript and vite. The only non-relative imports in `src/` are `react` (17) and `react-dom/client` (1). `dangerouslySetInnerHTML` appears 0 times.
- **Dev server:** started only with `npx vite --port 3000 --strictPort`. `lsof` showed `TCP [::1]:3000 (LISTEN)`, which is localhost only. curl returned `200`.
- **Sideways check (dev, session `code-review`, storage cleared first):** I ran the three-part eval on `/`, `/posts/p1`, `/posts/p3`, `/posts/p4`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes` at 1280x800, 768x1024 and 375x667. 24/24 printed `"none"`, and `innerWidth` matched each size.
- **Touch targets at 375px:** an eval over all `a, button, input, textarea, select` found none under 44px: `/` 42 controls, `/posts/p1` 11, `/profile/sara_codes` 5. `get box`: `.like-btn` 242x44, `.back-btn` 141x44, `button[type=submit]` 44x44, `a.comment-btn` 148.5x44.
- **Router (dev):** I set a `window` marker, then clicked post text to `/posts/p1` and the comment author to `/profile/elena_dev`. Back, Back, Forward, Forward then gave `/posts/p1`, `/`, `/posts/p1`, `/profile/elena_dev`, each with the right `h1`, and `m=1` every time (no reload). Open and then reload of `/posts/p3`, `/profile/ALEX_AI` (becomes `/profile/alex_ai`, `Alex Rivera`) and `/profile/b_montgomery_wellington` showed the same path and `h1` after the reload.
- **Edge cases (375px):** the long-name `h1` has scrollWidth 309 = clientWidth 309 and right edge 342 < 375. On Elena's profile the badge has `role="img"` and label `Elena Rostova avatar`, with text `ER` (`src/components/Avatar.tsx:54`). The long post body on `/posts/p3` has scrollWidth = clientWidth (317) and `overflow-wrap: break-word`. `/posts/p3` shows `Discussion (0)` and `No comments yet` (`true true`). `/profile/sara_codes` shows `No posts yet` (`true`). With `devpulse_posts_v1 = []`, the Feed showed `No pulses found` and 0 articles. After clearing storage it showed 4 posts again.
- **Navigation test (dev):** `HEADED=0 tests/navigation-headed.sh` exit 0, 145 PASS lines, 0 FAIL lines. `PASS  console: 0 warnings, 0 errors`, `RESULT: 145 passed, 0 failed`.
- **Console (dev session):** 141 lines: 94 `[debug]` (`[vite] connecting...` / `[vite] connected.`) and 47 `[info]` (React DevTools "Download the React DevTools" banner). These are the only ignored lines. 0 warnings, 0 errors. `errors` had 0 lines. The Vite log had 0 lines matching `warn|error`.
- **Error message with nothing on 4173:** `HEADED=0 BASE_URL=http://localhost:4173 tests/navigation-headed.sh` printed `Nothing answers on http://localhost:4173 (HTTP 000). Start it with: npm run dev (or npm run preview, with BASE_URL=http://localhost:4173)` and exited 1.
- **Production build, item 1:** `npm run build` exit 0, then `npx vite preview --port 4173 --strictPort`. `lsof` showed only `TCP [::1]:4173 (LISTEN)`. The preview log said `Network: use --host to expose`, and `http://127.0.0.1:4173/` returned `000`. So it was localhost only.
- **Production build, curl:** `200 text/html` for `/`, `/posts/p3`, `/posts/p4`, `/profile/sara_codes`, `/profile/ALEX_AI`, `/posts/nope`, `/no-such-page`, and also `/profile/some.user` and `/posts/p1.json`. `/assets/index-05PuozIO.js` returned `200 text/javascript` and `/assets/index-zRTOOlVq.css` returned `200 text/css`. `dist/` holds only `index.html` and `assets/`. The icon is a `data:image/svg+xml` link in `dist/index.html`.
- **Production build, item 2:** `HEADED=0 BASE_URL=http://localhost:4173 tests/navigation-headed.sh` exit 0, 145 PASS lines, 0 FAIL lines, 24 `PASS  open + refresh` lines (including `/posts/p3` at each size with `marker=0|noscroll=1`), `RESULT: 145 passed, 0 failed`. A headless run with `SIZES="320x700"` gave `RESULT: 49 passed, 0 failed`, exit 0.
- **Production build, item 3 (fresh `code-review` session, storage cleared, console and errors cleared):** results of open and then reload:
  - `/posts/p3`: `Post by Dr. Bartholomew Montgomery-Wellington III`
  - `/posts/p4`: `Post by Alex Rivera`
  - `/profile/sara_codes`: `Sara Lin`
  - `/profile/ALEX_AI`: path became `/profile/alex_ai`, `Alex Rivera`
  - `/posts/nope`: `Post Not Found`
  - `/no-such-page`: `Page Not Found`
  - Every route had exactly 1 `h1` and kept the same path after the reload, and `reloaded=true` each time (the marker was gone).
  - Full `agent-browser console`: 0 lines, exit 0. Full `errors`: 0 lines, exit 0.
  - Resource entries: the JS and CSS files `200`, the external avatar image `0`, `bad=0`. The navigation entry was `200`. The avatar image had `complete` true and `naturalWidth` 150, so it loaded.
- **Probes for the "Limit" bullet (on 4173, in the browser only):**
  - An `<img src="/missing-probe.png">` and `fetch('/assets/missing-probe.js')` both got status `200`. The preview server answers any GET whose Accept header includes `*/*` with `index.html` (curl with `Accept: */*` on the missing `.js`: `200 text/html`).
  - A request that really returned `404` (`fetch` with `Accept: image/png`) left `agent-browser console` and `errors` at 0 lines.
- **Text hygiene of the 23 added lines:** 0 non-ASCII characters, 0 em or en dashes, 0 home paths (`/Users/`, `/home/`, `~/`), 0 email addresses.
- **Review table row:** `reviews/sara-profile-reachable-review.md` has 2 reviews.
  - Review 1: `APPROVED` with 3 Minor findings, all fixed on that branch. The `_v1` wording is now at `specs/stage-1-checks.md:219`, and the script walks 12 x Back/Forward and refreshes `/posts/p4`.
  - Review 2: `APPROVED` with 2 Minor findings (finding 1: the non-ASCII `≤` in the saved review file; finding 2: the Display table lacks `/posts/p4`). Neither was changed.
- **Code check of the `/profile/ALEX_AI` claim:** `src/pages/ProfilePage.tsx:18-26` matches the username case-insensitively and calls `navigate('/profile/' + user.username, true)`, which uses `history.replaceState` (`src/router/useRouter.ts:75`).
- **Cleanup:**
  - `agent-browser --session code-review close` printed `Browser closed` twice (once after the dev checks, once after the preview checks). The `devpulse-nav` session reported `No session running`.
  - `kill` of the dev server and of the preview server both exited 0.
  - Afterwards `lsof` found no listener on 3000 or 4173 (exit 1 for both), and curl to 3000 and 4173 returned `000`.
  - `git status --short` is empty, so I left no repository changes.
- **Skipped:** none of the routes listed in the instructions. `/posts/p2` is covered by the navigation test.

### Claims in the new "Production build check" section, compared with the evidence

- **Setup:** listening on `[::1]:4173` only, no `--host`. Confirmed.
- **Direct addresses:** 7 addresses with `200 text/html`, script and stylesheet `200`, icon written as a `data:` address. Confirmed. "sends the app for every inner address" generalizes from a sample, but I found the same for dotted paths. Vite preview falls back to `index.html` for any GET whose Accept header includes `text/html` or `*/*`.
- **Navigation test:** 145 passed, 24 open + refresh steps, 141 screen steps with no sideways scrolling, 49 at 320x700. Reproduced headless. 141 = 3 x (15 + 24 + 8) and 48 = 1 + 47, which matches the script. I did not reproduce the headed (visible window) run. I ran `HEADED=0` as instructed.
- **Refresh on inner screens:** confirmed for all 6 addresses.
- **Console 0 lines, React DevTools banner and Vite messages only on the dev server:** confirmed (0 lines on 4173; 94 debug and 47 info lines on 3000).
- **Goes beyond the evidence:** the "Limit" bullet says "the HTTP status check above covers failed file loads". It does not fully, for two reasons:
  - The preview server answers a missing same-origin file with `index.html` and status 200 when the browser's Accept header includes `*/*`, so a missing file would show up as 200, not as >= 400.
  - The external avatar images report `responseStatus` 0 (cross-origin), so the check cannot see them.
  - The conclusion still holds on other evidence: both app files answered 200 with the right content type, and the image loaded (`naturalWidth` 150). Only the stated coverage of the method is overstated. My 404 probe also suggests that `agent-browser console` does not show Chrome's network messages.

### Findings & Feedback

1. **`specs/stage-1-checks.md:60`, Minor (accuracy).** "the HTTP status check above covers failed file loads" overstates the check, for the two reasons in the last bullet above. Suggested wording: "the HTTP status check covers same-origin files that answer with an error. The preview server answers a missing file with the app page (status 200), and external images report status 0, so the script and stylesheet were also checked with curl (`200 text/javascript`, `200 text/css`)." Optionally replace "is not known" with what this review saw: a real 404 from `fetch` left `agent-browser console` and `errors` empty.
2. **`specs/stage-1-checks.md:128`, Minor (accuracy).** The row says `2 (approved with 3 minor findings, all fixed; approved)`, but Review 2 in `reviews/sara-profile-reachable-review.md` was approved with 2 Minor findings, and both are still open. Other rows name such findings, for example the `docs/headed-navigation-test` row says "approved with 2 minor findings, fixed in ...". Suggested: `2 (approved with 3 minor findings, all fixed; approved with 2 minor findings, both optional and not changed)`.
3. **`specs/stage-1-checks.md:56`, Minor (wording).** "The page's script and stylesheet answered HTTP 200" is weak proof on its own, because a missing file would also answer 200 (see finding 1). Suggest adding the content types (`text/javascript`, `text/css`), which only the real files return.
4. **Note, not a defect:** the new row at `specs/stage-1-checks.md:129` links to `reviews/preview-checks-review.md`, which does not exist yet. The project workflow creates it in step 7, so it must be committed on this branch before the merge or the link breaks.

### Verdict

APPROVED
