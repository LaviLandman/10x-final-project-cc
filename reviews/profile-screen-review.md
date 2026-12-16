# Code Review: feature/profile-screen

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/profile-screen

- **Reviewed commit:** bd64da5
- **Date:** 2026-12-16
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop and 375px):** PASS
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS

### Evidence

- **Context:**
  - `git branch --show-current` returned `feature/profile-screen`.
  - `git log --oneline main..HEAD` showed 1 commit: `bd64da5 feat(profile): add profile screen with header, stats, and authored posts`.
  - `git diff --stat main...HEAD` showed 6 files, +329/-43: `specs/stage-1.md`, `src/App.tsx`, `src/pages/ProfilePage.tsx` (new), `src/styles/PostDetail.css`, `src/styles/Profile.css` (new), `src/styles/base.css`.
  - I read the full diff and the code it depends on: `AppContext.tsx`, `Avatar.tsx`, `PostCard.tsx`, `Navbar.tsx`, `Link.tsx`, `useRouter.ts`, `mockData.ts`.
  - The diff matches `specs/stage-1.md` Screen 3 (hero card, stats bar, `Activity & Posts`, empty state) and the new item 3 (User Not Found, username only, case-insensitive).
- **TypeScript:** `npx tsc --noEmit` gave `tsc exit=0` with no output.
- **Build:** `npm run build` gave `build exit=0`, `36 modules transformed`, CSS 15.48 kB, JS 247.04 kB.
- **Dependencies:**
  - `package.json` lists `dependencies` = `react`, `react-dom` only.
  - `devDependencies` = `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite` only.
  - The grep of `src/` for non-relative imports other than `react`/`react-dom` found nothing (exit 1). So did the grep for side-effect imports (exit 1).
  - The grep for `dangerouslySetInnerHTML|innerHTML|eval(` found nothing (exit 1). The grep for em dashes in `src/` and `specs/stage-1.md` found nothing (exit 1).
  - `mockData.ts` is not touched. `ProfilePage` reads users and posts only through `useApp()`.
- **Responsive:** `scrollWidth <= innerWidth` returned `true` at 1280 and at 375 on all 12 routes I tested: `/`, `/posts/p1`, `/posts/p3`, `/posts/nope`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington`, `/profile/sara_codes`, `/profile/nobody`, `/profile/u1`, `/profile/ALEX_AI`, `/nope`.
- **Touch targets at 375 (`get box` and bounding boxes):**

  | Control | Size |
  | :--- | :--- |
  | Profile `.back-btn` | 141x44 |
  | Profile `.like-btn` | 148.5x44 |
  | Profile `.comment-btn` | 148.5x44 |
  | Profile `.post-author-link` | 317x44 (317x116.2 for the long name) |
  | User Not Found "Return to Feed" | 136.1x44 |
  | Navbar pill / Feed / Reset / logo | 44x44, 58x44, 44x44, 137.7x44 |
  | Post `/posts/p1`: comment author links | 170.5x44, 249.4x66.2 |
  | Post `/posts/p1`: submit | 44x44 |

- **Back-link CSS move:**
  - The moved `.back-nav-bar`, `.back-btn` and `.back-btn:hover` rules are identical to main's `PostDetail.css` apart from the new comment line (checked with `diff`).
  - The phone `min-height: 44px` rule is now in `base.css` inside `@media (max-width: 640px)`.
  - I ran main's tree, extracted with `git archive` to a temp dir outside the repo, on port 3000. I compared the computed style of `.back-btn` on `/posts/p1` with this branch:
    - At 1280, main and branch both gave `141.00x36.39`, padding `6.4px 12.8px`, font `14.4px/600`, colour `rgb(148, 163, 184)`, background `rgb(30, 41, 59)`, radius `10px`, border `1px solid rgb(51, 65, 85)`, `min-height: auto`.
    - At 375, main gave `141.00x44.00` with `min-height: 44px`. The branch gave `141x44`.
- **Profiles and stats (mock data, after `localStorage.clear()`):**

  | Profile | Pulses | Likes received | Joined | Posts shown |
  | :--- | :--- | :--- | :--- | :--- |
  | `alex_ai` | `2 Pulses` | `23` (p1 14 + p4 9) | `March 2026` | `2 posts`, p1 and p4 |
  | `elena_dev` | `1 Pulse` (singular) | `38` | `January 2026` | `1 post` |
  | `b_montgomery_wellington` | `1 Pulse` | `7` | `November 2025` | 1 post |
  | `sara_codes` | `0 Pulses` | `0` | `December 2026` | empty state: "No posts yet - Sara Lin hasn't published any pulses to the community feed yet." |
  | `ALEX_AI` | same as `alex_ai` | same | same | same |

  - `/profile/nobody` and `/profile/u1` both showed h1 "User Not Found" with "No builder profile matches the username @nobody" / "@u1". So the `u1` id does not resolve; profiles resolve by username only.
- **Likes received stays in sync:**
  - Liking p1 on the feed gave `15 pressed=true`. Alex's profile then showed `24 LIKES RECEIVED`.
  - Liking p4 on `/posts/p4` gave `10 pressed=true`. Back on the profile it showed `25`.
  - Unliking p1 on the profile itself gave `24`. After a reload it was still `24`.
  - Unliking p2 on Elena's profile gave `37`.
  - Publishing a post from the composer gave Alex `3 PULSES`, `3 posts`, with the new card first. A 90-character unspaced string in it caused no overflow at 375 (`noH=true`).
- **Missing avatar (review 2 request):**
  - On `/profile/elena_dev` the large avatar is `DIV role=img label=Elena Rostova avatar hidden=null text=ER 80x80`.
  - The accessibility snapshot lists `image "Elena Rostova avatar"` inside `region "Elena Rostova"`. So it is not decorative and is announced.
  - The other profiles render `IMG` with alt `<name> avatar`.
- **Long name:**
  - At 375, `/profile/b_montgomery_wellington` h1 measures 309x46 (two lines), with `nameFits=true cardFits=true`. At 1280 it is 594x28.
  - The screenshot at 375 shows a clean wrap ("Dr. Bartholomew Montgomery- / Wellington III").
- **Long post and empty states:**
  - Elena's long p2 card wraps at 317px wide with `noHScroll=true`.
  - Setting `devpulse_posts_v1` to `[]` gave this feed message: "No pulses found - The community feed is currently clear. Be the first to publish a pulse!" Alex's profile then showed `0 PULSES 0 LIKES RECEIVED`, `0 posts`, and the "No posts yet" card.
- **Router, click chain (1280):**
  - The chain, all by clicking: feed, then Elena's author link (`/profile/elena_dev | Elena Rostova`), then her post body (`/posts/p2 | Post by Elena Rostova`), then the comment author "Alex Rivera @alex_ai" (`/profile/alex_ai | Alex Rivera`).
  - Back x3 gave `/posts/p2`, `/profile/elena_dev`, `/ | FEED cards=4`. A 4th Back left the chain to my earlier `open` entry, as expected.
  - Forward x4 gave `/`, `/profile/elena_dev`, `/posts/p2`, `/profile/alex_ai`. Reload kept `/profile/alex_ai | Alex Rivera`.
  - "Back to Feed" on the profile went to `/ | FEED`.
  - The navbar badge "View your profile (@alex_ai)" went to `/profile/alex_ai`.
  - On `/profile/nobody`, "Return to Feed" went to `/`, and Back returned to `/profile/nobody | User Not Found`.
- **Deep links:** `open` then `reload` on 11 routes at both widths returned `same` every time (22 of 22). This covers `/posts/p1`, `/posts/p3`, all profile URLs, `/profile/nobody`, `/profile/u1`, `/profile/ALEX_AI`, `/nope` (h1 "Page Not Found") and `/`.
- **Input handling:** `/profile/%3Cscript%3Ealert(1)%3C%2Fscript%3E` rendered "User Not Found" with `code=@<script>alert(1)</script>` as text and `scripts=0` in `main`. React escapes it.
- **Console:**
  - `agent-browser --session code-review console` showed only the `[debug] [vite] connecting...` and `[vite] connected.` messages and the `[info] Download the React DevTools` banner. These are the allowed Vite/React DevTools banners, and I ignored them.
  - There were 0 `[error]` and 0 `[warn]` lines. `errors` was empty, and the Vite log had no warnings.
  - This was checked after all navigation and interaction above, before the extra malformed-URL probe in Finding 1.
- **Cleanup:**
  - `agent-browser --session code-review close` returned `Browser closed`.
  - The branch and main Vite PIDs were killed.
  - `lsof -iTCP:3000 -sTCP:LISTEN` returned nothing (exit 1).
  - The temp copy of main was deleted. `git status --porcelain` shows 0 changes.

### Findings & Feedback

1. **Minor (pre-existing, now reachable through profile and post URLs).** A malformed percent-encoded URL blanks the whole app, at `src/router/useRouter.ts:39`.
   - **Problem:** I ran `history.pushState(..., '/profile/%E0%A4%A')` and fired `popstate`. `decodeURIComponent` threw `URIError: URI malformed` in `matchPath`, and the root unmounted (`rootChildren=0`). The Vite dev server rejects such a URL on direct load (`ERR_HTTP_RESPONSE_CODE_FAILURE`), but an SPA host with a fallback would not.
   - **Fix:** Wrap the decode in `try/catch` and treat a failure as no match, so the 404 screen renders.
2. **Minor.** The navbar profile badge is not marked active on the case-insensitive URL, at `src/router/Link.tsx:22`.
   - **Problem:** `/profile/ALEX_AI` renders Alex's profile, but `pillActive=false`. On `/profile/alex_ai` it is `true`. `startsWith` would also match a future `/profile/alex_ai2`.
   - **Fix:** Either compare path segments case-insensitively in `isActive`, or have `ProfilePage` `navigate(`/profile/${user.username}`, true)` when the casing differs. The second option also enforces the spec's "exactly one URL" per profile.
3. **Minor.** The two post counts on the profile use different words, at `src/pages/ProfilePage.tsx:79` vs `:97`.
   - **Problem:** The stats bar says `1 PULSE`, while the section header says `1 post`. The spec calls this stat "Total Posts count".
   - **Fix:** Use one term in both places.
4. **Minor.** The stats bar has no semantic structure, at `src/pages/ProfilePage.tsx:73-88`.
   - **Problem:** The accessibility snapshot reads the stats as loose text: `1`, `PULSE`, `38`, `LIKES RECEIVED`.
   - **Fix:** Use a `<dl>` with `<dt>`/`<dd>` pairs, label first, so screen readers pair each value with its label.
5. **Minor.** The back-link markup is duplicated, at `src/pages/ProfilePage.tsx:22-27` and `:49-54`, and the same block is in `PostDetailPage.tsx`.
   - **Fix:** Now that the CSS is shared in `base.css`, consider a small `BackToFeedLink` component.
6. **Minor (carried over from the post-detail review, Finding 3).** The Post screen not-found view still has no `h1`, at `src/pages/PostDetailPage.tsx:31`.
   - **Problem:** This branch changed the 404 and User Not Found headings to `h1`, but `<h2>Post Not Found</h2>` remains. The `/posts/nope` probe returned `h1count: 0`. The Feed screen also has no `h1` (`h1count: 0` on `/`).
   - **Fix:** Make it `h1` for consistent heading structure across routes.

### Verdict

APPROVED
