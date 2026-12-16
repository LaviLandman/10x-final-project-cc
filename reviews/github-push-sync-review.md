# Code Review: docs/github-push-sync

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/github-push-sync

- **Reviewed commit:** 0f71013
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:** I am on branch `docs/github-push-sync`, with one commit (`0f71013`) on top of `main` at `6b965f6`. The diff changes only `specs/stage-1-checks.md`, with 7 insertions and 6 deletions. No app code, scripts or package files changed. I read the full diff and the two review files it cites.
- **TypeScript:** `npx tsc --noEmit` gave `tsc-exit=0` with no output.
- **Build:** `npm run build` gave `build-exit=0` ("37 modules transformed"). The log has 0 lines matching `error|warn`. Output files: CSS 15.66 kB, JS 247.07 kB.
- **Dependencies:**
  - `package.json` has `dependencies` react 19.3.1 and react-dom 19.3.1 only.
  - `devDependencies` are only @types/react, @types/react-dom, @vitejs/plugin-react, typescript and vite.
  - The only non-relative imports in `src/` are `react` (17) and `react-dom/client` (1).
  - `dangerouslySetInnerHTML`: not found (exit 1).
- **Verify 1, GitHub state (read-only):**
  - `git ls-remote origin refs/heads/main` returned `6b965f69f0ed8f7b4b15fc00052b51e8625cc164 refs/heads/main`.
  - `git ls-remote --heads origin` listed only `refs/heads/main`.
  - Local `main` is `6b965f69f0ed...`, so it matches.
  - 14 local branches exist. All 13 that are not this branch are ancestors of `main` (`git merge-base --is-ancestor`), so "their commits are part of `main`'s history" holds.
  - The local reflog for `origin/main` shows three pushes, not two: `86da4f3` (13:34:32), `941f9b2` (13:38:01, the `docs/stage-1-github-check` merge) and `6b965f6` (20:55:13), all "update by push" on 2026-12-16. See Finding 1.
- **Verify 2, fresh clone from GitHub (repeated):**
  - `git clone --branch main` of the GitHub URL into a new empty folder under `$TMPDIR` (0 entries before the clone) gave HEAD `6b965f6`. The clone's branches were only `main` and `origin/main`.
  - In the clone, `node_modules` was absent before install. `npm ci` printed "found 0 vulnerabilities". `npx tsc --noEmit` exit 0. `npm run build` exit 0.
  - `npx vite --port 3000 --strictPort` listened on `TCP [::1]:3000` only. `/`, `/profile/alex_ai` and `/posts/p4` each returned `200`.
  - Cleanup: `kill` exit 0, then `lsof` on 3000 exit 1. The folder was deleted (`ls`: "No such file or directory").
- **Earlier clone runs ("local clones of `be1e10d` and `613e833`"):** the evidence supports this.
  - `613e833` was recorded in commit `79c4cf1`, before the first push.
  - The remote never held `be1e10d`: the reflog jumps from `941f9b2` to `6b965f6`. So that clone could only have been local. `reviews/sync-after-nav-tests-review.md:53` records the `be1e10d` clone run.
- **Verify 3, the three wording fixes compared with `reviews/preview-checks-review.md`:**
  - Finding 1, the "Limit" bullet (`specs/stage-1-checks.md:60`). The new text follows the reviewer's suggestion:
    - The check sees only same-server files that answer with an error.
    - A missing file gets the app page with 200.
    - External avatars report status 0.
    - The fix says why content types were checked.
    - It reports that the avatar loaded (review: `naturalWidth` 150).
    - It reports that a real 404 left `console` and `errors` empty. It is hedged with "suggests".
    - No claim goes beyond the review's probes. One small generalization: the review showed the 200 fallback only for requests whose Accept header includes `*/*`. A request with `Accept: image/png` got a real 404. The reviewer's own suggested wording made the same generalization, so I accept it.
  - Finding 3, the content types (`:56`): `200 text/javascript` and `200 text/css` match the review's curl evidence. "a missing file would get the app page instead (`text/html`)" matches the curl probe (`Accept: */*` on a missing `.js` gave `200 text/html`). Also "every inner address" became "these inner addresses", which answers the review's note about generalizing from a sample.
  - Finding 2, the review row: see Verify 4.
- **Verify 4, review rows:**
  - `fix/sara-profile-reachable` (`:128`), "2 (approved with 3 minor findings, all fixed; approved with 2 minor findings, both optional and not changed)". This matches the review file:
    - Review 1 is APPROVED with 3 Minor findings, which the docs/preview-checks review confirmed were fixed.
    - Review 2 is APPROVED with 2 Minor findings. Finding 1 says "Nothing to change unless..." and finding 2 says "Optional".
  - `docs/preview-checks` (`:129`), "1 (approved with 3 minor findings, fixed in `docs/github-push-sync`)". This matches: the file has 1 review, verdict APPROVED, 3 numbered findings plus a note. The note was about the review file not existing yet, and the file now exists.
  - The new row (`:130`) links to `reviews/github-push-sync-review.md`, which does not exist yet. Workflow step 7 creates it. It must be committed before the merge.
- **Verify 5, "Each later push, including the one for the branch that changed this row, is checked the same way":** I find it acceptable. It is in the present tense and describes the procedure. It does not claim a result, unlike the old wording, which stated in the past tense that the push "was merged and pushed... and checked again" before it had happened. After this branch is merged, local `main` will be ahead of GitHub until the user approves a push. The row's PASS rests on the `6b965f6` evidence, which I reproduced.
- **Verify 6, text hygiene of the 7 added lines:** 0 non-ASCII bytes, so no em dashes. 0 home paths (`/Users/`, `/home/`, `~/`). 0 email addresses. The only URL is the public GitHub repository URL, and the only account name is the public repository owner.
- **Dev server (repository):** started only with `npx vite --port 3000 --strictPort`. It listened on `TCP [::1]:3000` (localhost only), and curl returned `200`.
- **Sideways check:** session `code-review`, storage cleared first. I ran the three-part eval on 8 routes at 1280x800, 768x1024 and 375x667: `/`, `/posts/p1`, `/posts/p3`, `/posts/p4`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`. 24/24 printed `"none"`. `innerWidth` matched each size, and each page had the expected `h1`.
- **Touch targets at 375px:**
  - `get box` gave `a.back-btn` 141x44, `.like-btn` 244x44, `button[type=submit]` 44x44, `a.comment-author-link` 138x44 and the feed `a.comment-btn` 148.5x44.
  - An eval over all `a, button, input, textarea, select` found "none under 44" on `/posts/p4` (10 controls), `/` (42), `/profile/sara_codes` (5) and `/posts/p3` (9).
- **Router:**
  - I set a `window` marker on `/`, then clicked the post text (`@e30`), which went to `/posts/p1`. Then I clicked "Elena Rostova @elena_dev" (`@e53`), which went to `/profile/elena_dev`.
  - Back, Back, Forward, Forward gave `/posts/p1`, `/`, `/posts/p1`, `/profile/elena_dev`, each with the right `h1` and `m=1` (no reload).
  - Open and then reload of `/posts/p3`, `/posts/p4` and `/profile/sara_codes` kept the same path and `h1`, with `m=0` after the reload (a real reload).
  - `/profile/ALEX_AI` became `/profile/alex_ai` with `h1` `Alex Rivera`.
- **Edge cases (375px):**
  - Long name: the `h1` has scrollWidth 309 = clientWidth 309, height 46, right edge 342.
  - Elena's avatar badge has the label `Elena Rostova avatar` and the text `ER`.
  - `/posts/p2`: 0 paragraphs wider than their box.
  - `/posts/p3`: `Discussion (0)` and `No comments yet` (`true true`).
  - `/profile/sara_codes`: `No posts yet` (`true`).
  - With `devpulse_posts_v1 = []`, the feed shows `No pulses found` with 0 articles. After clearing storage it shows 4 articles again.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with 145 PASS lines and 0 FAIL lines. It printed `PASS  console: 0 warnings, 0 errors` and `RESULT: 145 passed, 0 failed`.
- **Console (session `code-review`, after all navigation):**
  - 144 lines: 96 `[debug]` (Vite `[vite] connecting...`/`connected.`) and 48 `[info]` (the React DevTools "Download the React DevTools" banner). These are the only ignored lines.
  - 0 warnings and 0 errors. `agent-browser errors` was empty (exit 0). The Vite log had 0 lines matching `warn|error`.
- **Cleanup:**
  - `agent-browser --session code-review close` printed "Browser closed", and `agent-browser session list` printed "No active sessions".
  - `kill` of the dev server PID exited 0. Then `lsof -iTCP:3000 -sTCP:LISTEN` exited 1 and curl returned `000`.
  - The temporary clone folder is deleted. `git status --short` is empty, so I changed no repository files.
  - I made no push, fetch or GitHub change. My only remote calls were `git ls-remote` and the read-only `git clone`.
- **Skipped:** none of the listed routes. I also checked `/posts/p4` and `/posts/p2`.

### Findings & Feedback

1. **`specs/stage-1-checks.md:130` (and the commit subject), Minor (accuracy).** The row "GitHub row after the second push" and the commit message "record the second GitHub push" do not match the push history. The `origin/main` reflog shows three pushes on 2026-12-16: `86da4f3`, `941f9b2` (the `docs/stage-1-github-check` merge) and `6b965f6`. The GitHub row at `:109` also dropped the old, true statement that `docs/stage-1-github-check` was pushed. Its new text jumps from `86da4f3` straight to `6b965f6`. Nothing in it is false, but it is incomplete. Suggested fix: name the row "GitHub row after the third push" (or "latest push"). In the GitHub row, add: "`docs/stage-1-github-check` was pushed next (`941f9b2`)." The commit message cannot be changed without rewriting history, so leave it.
2. **`specs/stage-1-checks.md:109`, Minor (wording).** "their commits are part of `main`'s history, because every branch was merged with `--no-ff`" gives the wrong cause. Any merge puts the commits into `main`'s history. `--no-ff` only keeps a merge commit, so the branch stays visible in the graph. All 13 merged branches are ancestors of `main` (verified), so the result is true. Suggested: "their commits are part of `main`'s history because every branch was merged (with `--no-ff`, so each branch stays visible in `git log --graph`)."
3. **Note, not a defect:** the new row at `specs/stage-1-checks.md:130` links to `reviews/github-push-sync-review.md`, which does not exist yet. Workflow step 7 creates it, and it must be committed before the merge.

No blocking findings. Verify 5: the "Each later push..." sentence describes a procedure and claims no result, which I find acceptable.

### Verdict

APPROVED
