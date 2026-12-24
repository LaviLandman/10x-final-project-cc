# Stage 1 Checks - DevPulse

Results of the Stage 1 checklist and of every acceptance criterion in [`stage-1.md`](stage-1.md) section 4.

- **Date:** 2026-12-16
- **Code checked:** `main` at `613e833` (all three screens and the polish fixes merged), plus the spec corrections on branch `docs/stage-1-checks`.
- **Tools:** Node 24.15.0, npm 11.14.1, `agent-browser` 0.45.1 (Chrome for Testing 159), dev server `npx vite --port 3000 --strictPort` on localhost only. These checks ran headless (the browser reported `HeadlessChrome/159.0.0.0`). The navigation checks were later repeated in a visible window; see [Headed navigation test](#headed-navigation-test).
- **Widths:** desktop 1280x800, phone 375x667, narrow phone 320x700.
- **Data:** browser storage cleared before the run, so the run started from the mock data in `src/data/mockData.ts`.
- **Update 2026-12-17 (`fix/stage-1-feedback`):** the mock data grew to 9 users, 20 posts, 43 comments and 66 like records, and the like and comment counts are now counted from the records. Only the checks whose facts changed were run again, on the dev server with storage cleared: AC-5, AC-6 and the `#Edge` filter (new numbers below), the 375px layout table (all 11 routes, plus `/profile/priya_ml`, `/profile/grace_sre`, `/profile/tomas_rs` and `/posts/p10`: one `h1` each, no side scroll, nothing under 44x44px), and the [navigation test](#headed-navigation-test) at all three sizes (145 passed, 0 failed). This branch also fixed a sideways scroll found during these checks: a long unbroken address (120 letters) on the three Not Found screens made the page about 1075px wide at 375px; the address now breaks across lines, with no side scroll at 1280, 768, 375 and 320px. Every other row is from the 2026-12-16 run.

Each check below was run by the agent with `agent-browser`, which measures the page in the browser (for example `document.documentElement.scrollWidth` against `innerWidth`, and the size of every link and button).

---

## Specification

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Both specification files exist and match what was built. | PASS | `specs/product.md` and `specs/stage-1.md` exist. During this run the agent compared them with the code and fixed what had drifted: the comment avatar is no longer a link, the profile stats labels (`Post` / `Posts`, `Likes Received`, `Joined`), the plain-text comment count on the post screen, the redirect of mixed-case profile URLs, the role names in the mock data list, the six suggested composer tags, and the Navbar in the screen diagram (`Reset` and the `@alex_ai` badge, plus the Not Found screens). The code review of this branch found more drift in older text, which was then fixed: the container width (800px) and the 640px breakpoint, the `Back to Feed` link, which part of a post card opens the post (screen matrix, AC-1 and the screen diagram), the review file naming, the entity diagram (`joinedAt` added, Like linked to User and Post), and features the app does not have (threaded replies, snippets, code highlighting). Review 2 found a few more, also fixed: the `joinedAt` format, the Not Found link names, the Navbar on phones, the feed order (newest first), and "long titles" (posts have no titles). A full read of both specs against the code then fixed, among others, the post card role badge, the Post 2 and Post 3 descriptions, the layout breakpoint text, the phone Navbar and like/comment lines, the Profile entry triggers, persona and routing wording, and the `fix/...` branches in the workflow. Review 3 listed the last items, also fixed: the order of the Discussion section (reply box above the comments), "mobile-first" and "Grid" in the styling text (the CSS is desktop-first Flexbox), the screen diagram arrows, the Feed entry links, the avatar fallback on a failed image, the feed empty states that only edited storage can reach, and `docs/...` branches in the workflow. |
| Every acceptance criterion was checked and a result was recorded. | PASS | See [Acceptance criteria](#acceptance-criteria) below: AC-1 to AC-9, all PASS. |

## Screens and navigation

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Each screen opens and can be reached through navigation. | PASS | Click chain at 375px: Feed, post text to `/posts/p1`, Back, comment count to `/posts/p1`, comment author to `/profile/elena_dev`, post text on her profile to `/posts/p2`, post author to `/profile/elena_dev`, Navbar badge to `/profile/alex_ai`, `Back to Feed` to `/`, author avatar link to `/profile/elena_dev`. Every step showed the right screen and `h1`. Repeated in a visible browser window at 1280px, 768px and 375px with [`tests/navigation-headed.sh`](../tests/navigation-headed.sh): see [Headed navigation test](#headed-navigation-test). Every profile can be reached by clicking: Sara Lin (`/profile/sara_codes`, 0 posts) through her comment on `/posts/p4`, added in `fix/sara-profile-reachable` (before that, her profile opened only by its address). |
| The browser's Back button works. | PASS | Starting on `/profile/elena_dev`, 7 x Back retraced the chain in exact reverse order (`/`, `/profile/alex_ai`, `/profile/elena_dev`, `/posts/p2`, `/profile/elena_dev`, `/posts/p1`, `/`), then 7 x Forward replayed it back to `/profile/elena_dev`. A marker set on `window` at the start survived every in-app step, so no step reloaded the page. The [Headed navigation test](#headed-navigation-test) now walks Back over its whole click chain at each size, including from Sara Lin's profile to `/posts/p4`. |
| Refreshing the page on an internal screen displays the same screen. | PASS | Open + reload on `/posts/p1`, `/profile/alex_ai` and `/profile/ALEX_AI` (which becomes `/profile/alex_ai`) shows the same screen and `h1`. The 11 routes in the layout table below were each loaded directly. The same holds on the production build: see [Production build check](#production-build-check). |
| There are no errors in the Console tab of Chrome DevTools. | PASS | Console for the whole session (all navigations and interactions): 183 lines, 122 `debug` (Vite connect messages) and 61 `info` (React DevTools banner). 0 warnings, 0 errors. `agent-browser errors`: empty. On the production build the console was completely empty: see [Production build check](#production-build-check). |

## Headed navigation test

The navigation checks above ran in a headless browser (no window). On 2026-12-16 they were repeated in a visible (headed) Chrome for Testing window with the script [`tests/navigation-headed.sh`](../tests/navigation-headed.sh), so anyone can run the same test again.

- **How to run:** start `npm run dev`, then run `tests/navigation-headed.sh` in another terminal. It needs `agent-browser` (npm package `agent-browser`, Apache-2.0) installed globally: `npm install -g agent-browser@0.45.1`, then `agent-browser install` to download Chrome for Testing. `HEADED=0` runs the same test without a window, `SIZES="320x700"` picks other sizes, and `RECORD=<file>.webm` saves a video. `BASE_URL=http://localhost:4173` runs it against the production build (`npm run preview`).
- **Browser:** `agent-browser` 0.45.1, Chrome for Testing 159. The user agent was `Chrome/159.0.0.0` (no `HeadlessChrome`), which confirms a visible window.
- **Data:** browser storage is cleared and the page refreshed at the start of each size, so each run starts from the mock data. The script proves this reset: it sets a marker on the page and a test key in storage, clears the storage, refreshes, and checks that both are gone. If they are not, the size fails and its steps are not run.
- **What every step checks:** the URL, exactly one `h1`, and the exact `h1` text expected for that URL (for example `Post Not Found` on `/posts/nope`), so a wrong screen under the right URL fails. Click and Back/Forward steps also check that a marker set on `window` at the start is still there, which proves the screen changed without a page reload. Direct-link steps open the URL, set the marker again, refresh, and check that the marker is gone, which proves the refresh really reloaded the page (with only the direct-link refresh turned off on purpose, all 8 direct-link steps failed at every size, 24 in total; with every refresh turned off, each size fails at the reset). Before the steps at each size, the script checks that the window really has that size (`window.innerWidth` and `innerHeight`); when the resize was skipped on purpose, the size failed and its steps were not run.
- **No sideways scrolling, of any kind, at every step:** the page is not wider than the window (`scrollWidth <= innerWidth`), `window.scrollTo(200, y)` leaves `scrollX` at 0, and no element with `overflow-x: auto` or `scroll` has content wider than itself. The last check was added because the earlier page-only check missed the Feed's tag filter bar, which scrolled sideways inside the page at every width (14 chips in a box of at most 768px). [`fix/feed-filter-wrap`](../reviews/feed-filter-wrap-review.md) made the chips wrap at every width. Before the run, the check was proven to fail on purpose: with the old filter bar style forced back it reported `feed-filter-bar 1465>768`, and with a 3000px element added it also reported `page 3000>1280` and `page scrollX 200`.

| Part | Steps | 1280x800 | 768x1024 | 375x667 |
| :--- | :--- | :--- | :--- | :--- |
| Window size | `window.innerWidth` x `innerHeight` equals the size | 1 / 1 PASS | 1 / 1 PASS | 1 / 1 PASS |
| Click chain | Feed; post text to `/posts/p4`; comment author to `/profile/sara_codes` (0 posts); `Back to Feed`; post text to `/posts/p1`; browser Back; comment count to `/posts/p1`; comment author to `/profile/elena_dev`; post text to `/posts/p2`; post author to `/profile/elena_dev`; Navbar badge to `/profile/alex_ai`; `Back to Feed`; author link to `/profile/b_montgomery_wellington`; logo to `/`; post text to `/posts/p3` | 15 / 15 PASS | 15 / 15 PASS | 15 / 15 PASS |
| Back and Forward | 12 x Back retraces the whole chain in reverse to the first Feed (including Back from `/profile/sara_codes` to `/posts/p4`), then 12 x Forward replays it to `/posts/p3` | 24 / 24 PASS | 24 / 24 PASS | 24 / 24 PASS |
| Direct links + refresh | Open and reload `/posts/p1`, `/posts/p3`, `/posts/p4` (Sara's comment), `/profile/elena_dev`, `/profile/sara_codes`, and three Not Found cases: `/posts/nope` (`Post Not Found`), `/profile/nobody` (`User Not Found`), `/no-such-page` (`Page Not Found`) | 8 / 8 PASS | 8 / 8 PASS | 8 / 8 PASS |
| Console | `agent-browser console` and `errors` for the whole run | 0 warnings, 0 errors (PASS) | (same run) | (same run) |

**Result:** 145 passed, 0 failed, exit code 0 (3 sizes x 48 checks, plus 1 console check). Every one of the 141 screen steps found nothing that scrolls sideways. A headless run of the same script at 320x700 also passed (49 passed, 0 failed). The script exits with code 1 on any failure; this was checked with an invalid size and a non-local `BASE_URL`, which are both rejected before a browser opens. The console step also fails if `agent-browser console` or `errors` cannot run. The video and the full output of the headed run are kept outside the repository (the git-ignored `artifacts/` folder).

## Production build check

The checks above ran on the dev server. On 2026-12-16 the same navigation test, and a separate console read, ran on the production build served by `npm run preview` (`main` at `ac55d66`).

- **Setup:** `npm run build`, then `npx vite preview --port 4173 --strictPort`. It listened on `[::1]:4173` only (localhost; no `--host`).
- **Direct addresses:** `curl` got HTTP 200 and `text/html` for `/`, `/posts/p3`, `/posts/p4`, `/profile/sara_codes`, `/profile/ALEX_AI`, `/posts/nope` and `/no-such-page`, so the preview server sends the app for these inner addresses and the app picks the screen. The page's script and stylesheet answered `200 text/javascript` and `200 text/css`; a missing file would get the app page instead (`text/html`). The icon is written into the page itself (a `data:` address), so it needs no icon file.
- **Navigation test:** `BASE_URL=http://localhost:4173 tests/navigation-headed.sh` in a visible window: 145 passed, 0 failed (the same 48 checks per size as the [Headed navigation test](#headed-navigation-test), plus the console check). All 24 open + refresh steps passed, for example `/posts/p3` at each size, and none of the 141 screen steps found anything that scrolls sideways. Headless at 320x700: 49 passed, 0 failed.
- **Refresh on inner screens:** in a separate browser session with storage cleared, open and then reload of `/posts/p3`, `/posts/p4`, `/profile/sara_codes`, `/posts/nope` and `/no-such-page` showed the same screen and `h1`. `/profile/ALEX_AI` became `/profile/alex_ai` with `h1` `Alex Rivera`.
- **Console:** after those reloads, `agent-browser console` had 0 lines of any kind (on the dev server it also shows Vite connect messages and the React DevTools banner). `agent-browser errors` was empty, and no loaded file had an HTTP status of 400 or more (`performance.getEntriesByType('resource')`).
- **Limit:** the status check sees only files from the app's own server that answer with an error. The preview server answers a missing file with the app page and status 200, and the external avatar images report status 0, so the check would miss both. That is why the script and stylesheet were checked by content type (above); the review of `docs/preview-checks` also saw the avatar image load. In that review a request that really returned 404 left `agent-browser console` and `errors` empty, which suggests this tool does not show Chrome's own network messages.

## Display

Layout at both widths, measured on every route:

| Route | Screen (`h1`) | 1280px no side scroll | 375px no side scroll | 375px links and buttons under 44px |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Community feed (hidden heading) | PASS | PASS | none |
| `/posts/p1` | Post by Alex Rivera | PASS | PASS | none |
| `/posts/p2` | Post by Elena Rostova | PASS | PASS | none |
| `/posts/p3` | Post by Dr. Bartholomew Montgomery-Wellington III | PASS | PASS | none |
| `/posts/nope` | Post Not Found | PASS | PASS | none |
| `/profile/alex_ai` | Alex Rivera | PASS | PASS | none |
| `/profile/elena_dev` | Elena Rostova | PASS | PASS | none |
| `/profile/b_montgomery_wellington` | Dr. Bartholomew Montgomery-Wellington III | PASS | PASS | none |
| `/profile/sara_codes` | Sara Lin | PASS | PASS | none |
| `/profile/nobody` | User Not Found | PASS | PASS | none |
| `/nope` | Page Not Found | PASS | PASS | none |

**Note:** the side scroll columns above measured the page only (`scrollWidth <= innerWidth`). At the time, the Feed's tag filter bar did scroll sideways inside the page at every width, which that check could not see. [`fix/feed-filter-wrap`](../reviews/feed-filter-wrap-review.md) made the chips wrap. The stronger check in the [Headed navigation test](#headed-navigation-test) (the page, its scroll position, and every element inside it) then found nothing that scrolls sideways at 1280px, 768px, 375px and 320px.

| Check | Result | Evidence |
| :--- | :--- | :--- |
| Screens are readable at desktop and phone widths. | PASS | Table above: 22 of 22 route and width checks have no side scroll (page only; see the note under the table), every route has exactly one `h1`, and no link or button is smaller than 44x44px at 375px. |
| A long name, a long post, and an empty state display properly. | PASS | **Long name:** on `/profile/b_montgomery_wellington` the name wraps to two lines (46px high) inside the card at 375px and at 320px. **Long post:** `/posts/p2` (695 characters, 4 numbered lines) keeps its line breaks, and no paragraph is wider than its box at 375px or 320px. **No image:** `/profile/elena_dev` shows the `ER` initials badge, labelled "Elena Rostova avatar". **Empty states:** `/profile/sara_codes` shows "No posts yet"; `/posts/p3` shows "Discussion (0)" and "No comments yet. Start the conversation!"; with no posts in storage the feed shows "No pulses found". |

## Acceptance criteria

| Criterion | Result | What was done and seen |
| :--- | :--- | :--- |
| **AC-1: Route Navigation** | PASS | Clicking the post text and the comment count on the feed opens `/posts/p1` with the post and its 2 comments. |
| **AC-2: Profile Navigation** | PASS | Clicking the author on a post card (avatar and name are one link), the author on the post screen, and a comment author name opens `/profile/:username` with that user's posts. |
| **AC-3: Browser Back / Forward** | PASS | See "The browser's Back button works" above: Back and Forward retrace the history with no page reload. |
| **AC-4: Page Refresh Persistence** | PASS | Reload on `/posts/p1` and `/profile/alex_ai` shows the same screen. |
| **AC-5: Interactive Post Creation** | PASS | The publish button is disabled while the text is empty or only spaces. After publishing, the new post is first in the feed, the chip changes from `All Pulses (20)` to `All Pulses (21)`, and the post is still there after a reload. `Reset` brings back the original 20 posts. |
| **AC-6: Interactive Like Toggle** | PASS | Feed, post p1: 5 and grey (`rgb(148, 163, 184)`), click: 6, red (`rgb(239, 68, 68)`), `aria-pressed="true"`; click again: 5 and grey (measured after the pointer leaves the button; while hovered, the hover style keeps it red). On `/posts/p1` the like is kept after a reload. |
| **AC-7: Mobile Responsiveness** | PASS | See the layout table: no side scroll at 375px and 320px, all links and buttons at least 44x44px at 375px. That table measured the page only (see the note under it); the [Headed navigation test](#headed-navigation-test) found nothing that scrolls sideways, the page or anything inside it, at 768px, 375px and 320px. |
| **AC-8: Edge-Case Handling** | PASS | See "A long name, a long post, and an empty state" above. |
| **AC-9: Console Hygiene** | PASS | 0 warnings and 0 errors across the whole session. |

Extra behaviour checked: the `#Edge` tag filter shows 1 post (`/posts/p3`) and a second click shows all 20 again; a reply on `/posts/p3` is saved without its outer spaces, the heading becomes `Discussion (1)`, and the feed card reads "View discussion with 1 comment".

## Git and GitHub

| Check | Result | Evidence |
| :--- | :--- | :--- |
| `CLAUDE.md` contains the workflow instructions, and the agent followed them. | PASS | `CLAUDE.md` section "How we work" listed 10 steps in Stage 1 (12 from Stage 2, which added "Write the spec first" and "Plan and get approval"). The specs, `CLAUDE.md` and the `code-reviewer` subagent were committed to `main` before any app code (`0096e03`). Every branch has a saved review report and was merged with `--no-ff` only after an `APPROVED` verdict and the user's go-ahead. One naming exception: the report for `feature/post-detail-screen` is `reviews/post-detail-review.md` (the name used in the course's corrections document) instead of `post-detail-screen-review.md`. It was left as it is because it is already merged and linked. |
| Every feature or fix was made on a separate branch, reviewed by a code review subagent, and merged. | PASS | See the review table and `git log --oneline --graph` below. |
| The GitHub repository is up to date. | PASS | Published on 2026-12-16 with the user's approval to https://github.com/LaviLandman/10x-final-project-cc (public, owner `LaviLandman`). After the first push, `git ls-remote origin main` returned `86da4f3`, the same commit as the local `main`. `docs/stage-1-github-check` was pushed next (`941f9b2`). The work after that (the navigation test, the filter bar fix, Sara Lin's comment, the production build check) was pushed later that day, again with the user's approval: `git ls-remote origin main` returned `6b965f6`, the same commit as the local `main`. `docs/github-push-sync` was pushed next (`ab22b9f`). Only `main` is on GitHub. The feature branches stay local, by the user's choice; their commits are part of `main`'s history because every branch was merged (with `--no-ff`, so each branch stays visible in `git log --graph`). Each later push, including the one for the branch that changed this row, is checked the same way. |
| The `node_modules` folder is not in the repository. | PASS | `git ls-files \| grep -c node_modules` returns `0`. `.gitignore` lists `node_modules/` and `dist/`. |
| A fresh download of the repository runs according to the instructions in `CLAUDE.md`. | PASS | `git clone` from GitHub (https://github.com/LaviLandman/10x-final-project-cc, `main` at `6b965f6`, 2026-12-16) into an empty folder, then `npm ci` (0 vulnerabilities), `npx tsc --noEmit` (no errors), `npm run build` (built), and the dev server on port 3000 (`/`, `/profile/alex_ai` and `/posts/p4` answer HTTP 200 on `http://localhost:3000`). Earlier runs from local clones of `be1e10d` and `613e833` gave the same result. |

### Review reports

| Branch | Report | Reviews | Final verdict |
| :--- | :--- | :--- | :--- |
| `feature/feed-screen` | [feed-screen-review.md](../reviews/feed-screen-review.md) | 3 (changes requested, changes requested, approved) | APPROVED |
| `fix/avatar-loading-placeholder` | [avatar-loading-placeholder-review.md](../reviews/avatar-loading-placeholder-review.md) | 2 (changes requested, approved) | APPROVED |
| `feature/post-detail-screen` | [post-detail-review.md](../reviews/post-detail-review.md) | 1 | APPROVED |
| `feature/profile-screen` | [profile-screen-review.md](../reviews/profile-screen-review.md) | 1 | APPROVED |
| `fix/stage-1-polish` | [stage-1-polish-review.md](../reviews/stage-1-polish-review.md) | 1 | APPROVED |
| `docs/stage-1-checks` (this file) | [stage-1-checks-review.md](../reviews/stage-1-checks-review.md) | 5 (all approved, with 8, 6, 12, 1 and 0 minor findings; each round's findings were fixed) | APPROVED |
| `docs/stage-1-github-check` (GitHub row above) | [stage-1-github-check-review.md](../reviews/stage-1-github-check-review.md) | 1 | APPROVED |
| `fix/feed-filter-wrap` (tag filter bar wraps, no sideways scroll) | [feed-filter-wrap-review.md](../reviews/feed-filter-wrap-review.md) | 2 (approved, approved; the second for the wrap-at-every-width version) | APPROVED |
| `docs/headed-navigation-test` (headed test above) | [headed-navigation-test-review.md](../reviews/headed-navigation-test-review.md) | 2 (approved with 5 minor findings, fixed; approved with 2 minor findings, fixed in `fix/nav-test-reload-check`) | APPROVED |
| `fix/nav-test-reload-check` (refresh proof and window size check) | [nav-test-reload-check-review.md](../reviews/nav-test-reload-check-review.md) | 3 (all approved; the minor findings of reviews 1 and 2 were fixed, those of review 3 in `docs/sync-after-nav-tests`) | APPROVED |
| `docs/sync-after-nav-tests` (reviewer instructions, wording, snapshots) | [sync-after-nav-tests-review.md](../reviews/sync-after-nav-tests-review.md) | 2 (approved with 1 minor finding, fixed; approved) | APPROVED |
| `fix/sara-profile-reachable` (Sara Lin's profile reachable by clicking) | [sara-profile-reachable-review.md](../reviews/sara-profile-reachable-review.md) | 2 (approved with 3 minor findings, all fixed; approved with 2 minor findings, both optional and not changed) | APPROVED |
| `docs/preview-checks` (production build check above) | [preview-checks-review.md](../reviews/preview-checks-review.md) | 1 (approved with 3 minor findings, fixed in `docs/github-push-sync`) | APPROVED |
| `docs/github-push-sync` (GitHub row after the push of `6b965f6`) | [github-push-sync-review.md](../reviews/github-push-sync-review.md) | 1 (approved with 2 minor findings, fixed in `docs/github-row-wording`) | APPROVED |
| `docs/github-row-wording` (every push listed in the GitHub row) | [github-row-wording-review.md](../reviews/github-row-wording-review.md) | 1 (text-only review, approved with 2 optional minor findings, not changed) | APPROVED |
| `docs/reviewer-text-only-mode` (text-only review for branches that change only Markdown files) | [reviewer-text-only-mode-review.md](../reviews/reviewer-text-only-mode-review.md) | 2 (changes requested with 3 blocking and 6 minor findings, all fixed; full review, approved with 4 minor findings, fixed in `docs/reviewer-guard-fixes`) | APPROVED |
| `docs/reviewer-guard-fixes` (rule change check for every instruction file) | [reviewer-guard-fixes-review.md](../reviews/reviewer-guard-fixes-review.md) | 1 (text-only review, approved with 3 minor findings: 2 fixed in `docs/reviewer-name-guard`, 1 recorded as a known limit in `CLAUDE.md` step 6, now step 8) | APPROVED |
| `docs/reviewer-name-guard` (instruction file names in any letter case; a second `code-reviewer` agent is Blocking) | [reviewer-name-guard-review.md](../reviews/reviewer-name-guard-review.md) | 2 (text-only reviews: changes requested with 1 blocking and 2 minor findings, all fixed; approved with no findings) | APPROVED |
| `docs/remove-pi-reviewer` (remove the Pi copy of the reviewer; Claude Code only) | [remove-pi-reviewer-review.md](../reviews/remove-pi-reviewer-review.md) | 1 (text-only review, approved with 1 optional minor finding: a local untracked `.agents/` folder, deleted afterwards) | APPROVED |
| `docs/agent-browser-install` (install steps for the navigation test's `agent-browser`) | [agent-browser-install-review.md](../reviews/agent-browser-install-review.md) | 1 (text-only review, approved with 1 optional minor finding: the install line here lacks the Linux note; left as is) | APPROVED |
| `fix/stage-1-feedback` (tutor feedback: likes and comments counted from their records, 20 posts, the middle dot) | [stage-1-feedback-review.md](../reviews/stage-1-feedback-review.md) | 2 (changes requested with 2 blocking and 3 minor findings, all fixed; approved with 2 optional minor findings, not changed) | APPROVED |

This table is closed: it lists the Stage 1 branches only. From Stage 2 on, each branch's reviews are in its own report in [`reviews/`](../reviews/) (`reviews/<branch-name-without-prefix>-review.md`), and no branch edits this table.

### `git log --oneline --graph` (main at `be1e10d`, before `docs/sync-after-nav-tests` was merged)

```text
*   be1e10d Merge branch 'fix/nav-test-reload-check' into main
|\
| * 028d5a7 docs(review): add code-reviewer report 3 for nav test reload check (approved)
| * 3f1efbd fix(nav-test): prove the per-size reset clears storage and reloads
| * 4aab87e docs(review): add code-reviewer report 2 for nav test reload check (approved)
| * b47ee4c fix(nav-test): fail the size when the setup refresh does not run; clarify spec wording
| * 0f744c2 docs(review): add code-reviewer report 1 for nav test reload check (approved)
| * 4c931d0 fix(nav-test): prove the refresh reloads, check the window size
|/
*   6229221 Merge branch 'docs/headed-navigation-test' into main
|\
| * 757c6a9 docs(review): add code-reviewer report 2 for headed navigation test (approved)
| * 8afbd09 test(nav): check h1 text, reload proof, console failures, sizes up front
| * b60f796 docs(review): add code-reviewer report 1 for headed navigation test (approved)
| * 44ea6cd test(nav): fail on any sideways scrolling, add tablet size
| * ca2d895 docs(checks): add headed navigation test script and results
|/
*   22d0497 Merge branch 'fix/feed-filter-wrap' into main
|\
| * 7fb77d8 docs(review): add code-reviewer report 2 for feed filter wrap (approved)
| * 8f1ffe7 fix(feed): wrap filter chips on phones too, no sideways scroll anywhere
| * c9cdf02 docs(review): add code-reviewer report 1 for feed filter wrap (approved)
| * 9639a21 fix(feed): wrap filter chips on tablet and desktop
|/
*   941f9b2 Merge branch 'docs/stage-1-github-check' into main
|\
| * 6a6b562 docs(review): add code-reviewer report 1 for stage-1 github check (approved)
| * 432ccbe docs(checks): mark the GitHub item as passed after publishing
|/
*   86da4f3 Merge branch 'docs/stage-1-checks' into main
|\
| * ebd8645 docs(review): add code-reviewer report 5 for stage-1 checks (approved)
| * 6b7346a docs(specs): describe how the feed empty states are tested (review 4 finding 1)
| * 36a0545 docs(review): add code-reviewer report 4 for stage-1 checks (approved, 1 minor)
| * 211e010 docs(specs): fix the 12 findings from stage-1 checks review 3
| * 12fce37 docs(review): add code-reviewer report 3 for stage-1 checks (approved, 12 minor)
| * 2e485a7 docs(specs): fix review 2 findings and remaining spec drift found in a full read
| * cf80d85 docs(review): add code-reviewer report 2 for stage-1 checks (approved, 6 minor)
| * aa9ffff docs(specs): fix the 8 minor findings from stage-1 checks review 1
| * 306d51d docs(review): add code-reviewer report 1 for stage-1 checks (approved, 8 minor)
| * 79c4cf1 docs(specs): record stage 1 check results and align specs with the built screens
|/
*   613e833 Merge branch 'fix/stage-1-polish' into main
|\
| * 8f0c055 docs(review): add code-reviewer report 1 for stage-1 polish (approved)
| * 260700f fix: address the 11 minor findings from the post-detail and profile reviews
|/
*   04d268a Merge branch 'feature/profile-screen' into main
|\
| * 19b3f69 docs(review): add code-reviewer report 1 for profile screen (approved)
| * bd64da5 feat(profile): add profile screen with header, stats, and authored posts
|/
*   f86e42c Merge branch 'feature/post-detail-screen' into main
|\
| * 6ee1166 docs(review): add code-reviewer report 1 for post detail screen (approved)
| * eb73cb3 feat(post-detail): add post screen with full post, likes, and discussion
|/
*   0cf8331 Merge branch 'fix/avatar-loading-placeholder' into main
|\
| * 08391aa docs(review): add code-reviewer report 2 for avatar placeholder fix (approved)
| * 5e4b3d1 fix(avatar): keep avatars circular next to long names; quieter, faster avatars
| * 50dad45 docs(review): add code-reviewer report 1 for avatar placeholder fix (changes requested)
| * 2eb1bf9 fix(avatar): show a placeholder background while avatar photos load
|/
*   3c95b79 Merge branch 'feature/feed-screen' into main
|\
| * 9247098 docs(review): add code-reviewer report 3 for feed screen (approved)
| * 67741d4 fix(feed): stop filter chips shrinking; 44px navbar links on phones
| * a099fd5 docs(review): add code-reviewer report 2 for feed screen (changes requested)
| * f82a245 fix(feed): address code-reviewer findings from review 1
| * 8dd1548 docs(review): add code-reviewer report 1 for feed screen (changes requested)
| * 94bbc1e feat(feed): add feed screen with composer, tag filter, post cards, and likes
|/
* 1095df3 chore: base setup with types, mock data, state, router, and shared UI
* fd40a30 docs: move stack to React 19, Vite 8, TypeScript 7
* 0096e03 docs: add specs, CLAUDE.md workflow, and code-reviewer subagent
```

---

## Known follow-ups (not blocking Stage 1)

- The word "pulse" is used on the feed and in two empty-state messages; elsewhere the app says "post". A wording choice, not a defect. (From [stage-1-polish-review.md](../reviews/stage-1-polish-review.md), finding 2.) **Done** on `fix/stage-1-ui-followups`: the messages say "post"; only `Publish Pulse` and `All Pulses (N)` keep "Pulse" ([`ui-polish.md`](ui-polish.md) section 1.1).
- A tag label too long for the filter bar is clipped on phones without an ellipsis ("..."), because the chip is a flex container there. No current tag comes close (the widest chip, `#WebStandards`, is 127px). Fix by wrapping the label in a `<span>` with `text-overflow: ellipsis` if free-form tags are added. (From [feed-filter-wrap-review.md](../reviews/feed-filter-wrap-review.md), review 2, finding 1.) **Done** on `fix/stage-1-ui-followups`, for tags of up to 24 characters ([`ui-polish.md`](ui-polish.md) section 1.3).
- On phones the tag filter bar sits above the posts and is 356px tall at 375px (19 chips), so the first post starts below the first screen (881px on a 667px-high phone; with only `main`'s 14 chips, measured by removing the 5 new chips on the page, it was 777px). Showing a few chips with a "More tags" button on phones would fix this. (Measured during `fix/stage-1-feedback`.) **Done** in Stage 2 on `feature/frontend-api`: the bar shows 3 tags on phones and a `More tags (+N)` button ([`stage-2.md`](stage-2.md) section 4.7).
- Above 640px the filter chips are 28px tall. That is fine for a mouse but small for a finger on a touch tablet; the 44px rule in this project covers phones only. (Noted during the `fix/feed-filter-wrap` work.) **Done** on `fix/stage-1-ui-followups`: on a touch screen the tag controls are at least 44px at any width ([`ui-polish.md`](ui-polish.md) section 1.2).
