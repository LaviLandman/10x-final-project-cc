# Code Review: fix/stage-1-feedback

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/stage-1-feedback

- **Reviewed commit:** eea553d
- **Date:** 2026-12-17
- **Review type:** Full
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

- **Context:** `git diff --name-only --no-renames main...HEAD` lists 10 files: `specs/product.md`, `specs/stage-1-checks.md`, `specs/stage-1.md`, `src/components/CommentCard.tsx`, `src/components/PostCard.tsx`, `src/context/AppContext.tsx`, `src/data/mockData.ts`, `src/pages/PostDetailPage.tsx`, `src/styles/base.css`, `src/types/index.ts`. There is no instruction file, so no rule change check is needed. The list has non-Markdown files, so this is a full review. 7 commits, from 1e6611e to eea553d.
- **TypeScript:** `npx tsc --noEmit` gave exit 0 with no output.
- **Build:** `npm run build` gave exit 0 (`37 modules transformed`, `built in 82ms`).
- **Dependencies:** `package.json` lists only `react` and `react-dom` 19.3.1 as runtime dependencies. The devDependencies are `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`. `package.json` and `package-lock.json` did not change on this branch. Non-relative imports in `src/` are only `'react'` (17) and `'react-dom/client'` (1). There is no `dangerouslySetInnerHTML`.
- **Single source of truth for counts:** `git grep "likesCount\|commentsCount" HEAD -- src` finds them in only two kinds of place. They are written in `enrichPost` (`AppContext.tsx:113-114`, counted from `likes` and `comments`), and they are read in PostCard, PostDetailPage, ProfilePage and the `EnrichedPost` type. `Post` no longer has the fields. `toggleLike` calls only `setLikes`, `addComment` calls only `setComments`, and `createPost` stores no counts. Browser check after liking p1: `JSON.parse(localStorage.devpulse_posts_v2).some(p => 'likesCount' in p || 'commentsCount' in p)` gave `false`. Like records went from 66 to 67 after liking and back to 66 after unliking.
- **Mock data facts:** I ran `src/data/mockData.ts` under Node with type stripping, using a copy in a temp folder. Results:
  - `users 9 posts 20 comments 43 likes 66`, 18 distinct tags (the 13 from `main` plus MLOps, Security, Rust, Mobile and SRE).
  - Every count in the specs matches the data:
    - Post 14 has 0 likes and Post 10 has 8 likes with 5 comments, so likes run 0 to 8 per post.
    - Posts 5 to 20 have 2 to 5 comments each.
    - Posts 15 to 20 are 192h to 1080h old (8 to 45 days) and show `Dec 9, 2026` down to `Nov 2, 2026`.
    - Priya has 5 posts, Grace has 3 (all full dates), Bartholomew has 1 and Sara has 0. Sara comments on p4, p6, p10 and p19.
    - Alex likes `['p2','p10']`.
  - The data is internally consistent:
    - No self-likes and no duplicate likes.
    - No like and no comment is dated before its post or in the future.
    - Posts are sorted newest first, and there are 0 duplicate ids.
  - p1 to p4 and c1 to c4 are unchanged.
- **Counts in the running app (storage cleared):**
  - Each feed card shows the same like and comment counts as the records, for example `/posts/p1:5/2 /posts/p2:7/1 /posts/p10:8/5 /posts/p14:0/2`.
  - `/posts/p2` shows `7 | true` and `/posts/p10` shows `8 | true | 5 | Discussion (5)`.
  - Priya's profile: Posts 5, Likes Received 12 (4+2+1+2+3).
- **AC-5, AC-6, filter and reply (re-run):**
  - p1 like: `5 false`, then after the click `6 true`, still `6 true` after a reload on `/posts/p1`, and `5 false` after unliking.
  - Publish is disabled for spaces-only text. After publishing, the chip goes from `All Pulses (20)` to `All Pulses (21)`, and the count is still 21 after a reload. Reset brings back `All Pulses (20)`, with 66 likes and 43 comments.
  - `#Edge` shows 1 post (`/posts/p3`), and a second click shows 20.
  - A reply on p3 is trimmed to `"a reply with spaces"`. The heading becomes `Discussion (1)`, and the feed card label reads `View discussion with 1 comment`.
- **Sideways check:** I ran the three-part check from my instructions on 33 routes at 4 widths: `/`, `/posts/p1` to `/posts/p20`, all 9 profiles (including `priya_ml`, `tomas_rs`, `grace_sre`, `marco_mobile` and `hana_sec`), `/posts/nope`, `/profile/nobody` and `/nope`, at 1280x800, 768x1024, 375x667 and 320x700. That is 132 of 132 results `"none"`. I also checked 5 routes at 641px and 700px, just above the breakpoint: all `"none"`.
- **Touch targets at 375px:** an `eval` over every link, button and input on all 33 routes gave `h1=1 small=none` on every route. `get box` on `/posts/p1` gave:
  - `.back-btn` 141x44
  - `.like-btn` 242x44
  - `button[type=submit]` (Submit comment) 44x44
- **Middle dot:** on `/posts/p1`, at 375px each `.meta-time` dot is `display: none`. Each time sits on its own line (for example, the meta-time top is 977 and the author link bottom is 970 for the long-name comment). At 768px and 641px the dot is shown, and the dot and time share one top (`193,193`, `738,738`) with `white-space: nowrap`.
- **Not Found fix:** I used a 120-letter address on `/posts/...`, `/profile/...` and `/...` at 1280, 768, 375 and 320. All 12 gave the right `h1` and `"none"`. With the new rule forced off (`overflow-wrap: normal !important`), the page was `scrollWidth` 1075 at 375px. That matches the "about 1075px" claim in the checks file.
- **Filter bar (phone):**
  - 414px: 304px tall, first post at 829
  - 375px: 356px, first post at 881
  - 360px: 356px, first post at 932
  - 320px: 408px, first post at 991
  - 19 chips at every width. The widest chip at 1280 is `#WebStandards` at 127px.
- **Edge cases:**
  - Tomas: the `avatar-fallback avatar-lg` badge `TN`, with `role="img"` and `aria-label="Tomas Novak avatar"`.
  - Grace's profile times: `["Dec 9, 2026","Dec 5, 2026","Nov 22, 2026"]`.
  - Sara: `0 posts | No posts yet`.
  - `/posts/p3`: `Discussion (0) / No comments yet. Start the conversation!`.
  - Priya's profile has 5 cards and is 2524px tall at a 667px window, so it scrolls.
- **Navigation test selectors:** I opened each of the 13 click selectors in `tests/navigation-headed.sh:206-219` on the page where it is clicked. Each one matches exactly 1 element, for example `a.post-author-link[href="/profile/b_montgomery_wellington"]` on `/` -> 1 and `a.comment-author-link[href="/profile/elena_dev"]` on `/posts/p1` -> 1.
- **Router (manual, 375px):**
  - Clicking from `/profile/grace_sre` to `/posts/p15`, then Back to `/profile/grace_sre`, then Forward to `/posts/p15`, then a comment author to `/profile/priya_ml` kept `m=1` the whole way, so there was no reload.
  - Opening and reloading `/posts/p10` shows `Post by Marco Bellini`, and `/profile/tomas_rs` shows `Tomas Novak`.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` gave exit 0, `RESULT: 145 passed, 0 failed`, `PASS  console: 0 warnings, 0 errors`, and no FAIL lines. `HEADED=0 SIZES="320x700"` gave exit 0, `RESULT: 49 passed, 0 failed`.
- **Console:** `agent-browser --session code-review console` returned 582 lines: 194 x `[info]` React DevTools banner, 194 x `[debug] [vite] connecting...` and 194 x `[debug] [vite] connected.`. These are the ignored Vite and React DevTools banners. There were 0 warnings and 0 errors, and `errors` was empty.
- **Cleanup:** `agent-browser --session code-review close` printed `Browser closed`. The dev server was killed by its pid. `lsof -iTCP:3000 -sTCP:LISTEN` gave exit 1, so nothing is listening. `agent-browser session list` printed `No active sessions`. `git status --short` is empty. The dev server listened on `[::1]:3000` only (no `--host`).

### Findings & Feedback

1. **Blocking. `specs/stage-1-checks.md:226` states a wrong fact that this branch introduced.** The branch changed "the widest chip is 127px" to "the widest chip, `#ThreatModeling`, is 134px". Commit eb7e96c then removed the `#ThreatModeling` tag: the 18 tags now in the data do not include it. Measured, the widest chip is `#WebStandards` at 127px.
   - Fix: change the text back to "the widest chip, `#WebStandards`, is 127px".

2. **Blocking. `specs/stage-1.md:25` is stale because of this branch's data change.** It says the phone filter bar "takes 5 lines (252px) at 375px and 414px, and 6 lines (304px) at 360px and narrower". With 19 chips it now measures 304px at 414px, 356px at 375px and 360px, and 408px at 320px. The checks file (line 227) and the commit message eb7e96c already give the new 356px figure, so the spec and the checks file now disagree.
   - Fix: update the sentence to the measured heights, or drop the exact pixel numbers and point to the known follow-up.

3. **Minor. `specs/stage-1-checks.md:224` has a dangling "Same report".** The branch deleted the first follow-up bullet, the only one that named the report ([stage-1-polish-review.md](../reviews/stage-1-polish-review.md), finding 1). The "pulse" bullet now ends with "(Same report, finding 2.)", and that report is no longer named anywhere above it.
   - Fix: write "(From [stage-1-polish-review.md](../reviews/stage-1-polish-review.md), finding 2.)".

4. **Minor. `src/context/AppContext.tsx:24-28`.** Moving the storage keys to `_v2` correctly ignores old data. However, a returning browser keeps the three orphaned `devpulse_*_v1` entries forever.
   - Optional fix: remove the old keys once at startup, or in `resetToDefaultMockData`. This does not affect behaviour.

5. **Minor. `src/styles/base.css:298`.** The phone rule hides the dot with `.meta-time > [aria-hidden='true']`. That ties the layout to an accessibility attribute: a future hidden icon inside `.meta-time` would also disappear.
   - Optional fix: target `.comment-separator, .post-separator` (or a shared `.meta-dot` class) instead.

6. **Note (not a finding).** "with `main`'s 14 chips it was 777px" (`stage-1-checks.md:227`) was not re-measured on `main`. It does agree with the 252px bar on `main` (881 - 104 = 777). Every other changed count and fact in the three spec files matches the code and the running app, including the 1075px Not Found width and the 145-pass result.

The code itself is correct. Counts come only from the records, and no path writes a counter. The hook rules are respected (no hooks were added or moved). The new markup uses `aria-hidden` on the decorative dot. Mock data stays in `src/data/mockData.ts`. Findings 1 and 2 are wrong facts in the specs, which the project treats as part of the deliverable.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: fix/stage-1-feedback

- **Reviewed commit:** ce78f47
- **Date:** 2026-12-17
- **Review type:** Full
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

- **Context:** `git diff --name-only --no-renames main...HEAD` lists 11 files: `reviews/stage-1-feedback-review.md`, `specs/product.md`, `specs/stage-1-checks.md`, `specs/stage-1.md`, `src/components/CommentCard.tsx`, `src/components/PostCard.tsx`, `src/context/AppContext.tsx`, `src/data/mockData.ts`, `src/pages/PostDetailPage.tsx`, `src/styles/base.css`, `src/types/index.ts`. None is an instruction file, so no rule change check is needed. Some files are not Markdown, so this is a full review. There are 9 commits, from 1e6611e to ce78f47. Review 2 focuses on ce78f47, which changes 7 files (19 insertions, 8 deletions), and then repeats the full checks.
- **Fix 1 (widest chip):** `specs/stage-1-checks.md:226` now reads "the widest chip, `#WebStandards`, is 127px". At 1280px the three widest chips measured `#WebStandards 127, #Benchmarking 125, All Pulses (20) 118`, and `ThreatModeling present: false`. A grep for `ThreatModeling` or `134px` in the tracked files outside `reviews/` finds nothing.
- **Fix 2 (filter bar heights):** `specs/stage-1.md:25` now gives 6 lines (304px) at 414px, 7 lines (356px) at 375px and 360px, and 8 lines (408px) at 320px. Measured (19 chips at every width):
  - 414px: `bar 304px, 6 lines, first post top 829`
  - 375px: `bar 356px, 7 lines, first post top 881`
  - 360px: `bar 356px, 7 lines, first post top 932`
  - 320px: `bar 408px, 8 lines, first post top 991`
  - A grep for `252px` outside `reviews/` finds nothing, so the old figure is not left anywhere.
- **Fix 3 ("pulse" follow-up):** `stage-1-checks.md:224` now ends "(From [stage-1-polish-review.md](../reviews/stage-1-polish-review.md), finding 2.)". The file exists, and its finding 2 is the "pulse" wording finding (`reviews/stage-1-polish-review.md:122`).
- **Note 6 (the 777px figure):** I repeated the measurement at 375x667 by removing the `#MLOps`, `#Security`, `#Rust`, `#Mobile` and `#SRE` chips on the page. The result was `5 removed, 14 left, bar 252, first post 777`. `main`'s mock data has 13 distinct tags, so `main` has 14 chips with "All Pulses". The figure is correct.
- **Fix 4 (old storage keys):** `AppContext.tsx:30-31,70-76` adds a mount-only `useEffect` (`[]` deps, inside try/catch) that removes `devpulse_posts_v1`, `devpulse_likes_v1` and `devpulse_comments_v1`. These are exactly the keys on `main` (`git show main:src/context/AppContext.tsx` lines 24-26). Browser test:
  - I set the three `_v1` keys and an unrelated `devpulse_other` key. I also added an extra like record (`lx` on p14) to `devpulse_likes_v2`, then reloaded.
  - Keys after the reload: `devpulse_comments_v2,devpulse_likes_v2,devpulse_other,devpulse_posts_v2 | 67 | 20 | 43 | true`.
  - So the `_v1` keys are gone. The `_v2` data is untouched (67 likes including `lx`, 20 posts, 43 comments). The unrelated key is kept.
  - `/posts/p14` then showed `1 true`, so the saved `_v2` like was still used.
- **Fix 5 (`.meta-dot`):** `base.css:298` now uses `.meta-dot { display: none; }` inside `@media (max-width: 640px)`. All three dots carry `meta-dot` (`CommentCard.tsx:27`, `PostCard.tsx:36`, `PostDetailPage.tsx:60`). `.post-separator` (`Feed.css:208`) and `.comment-separator` (`PostDetail.css:156`) set no `display`, so nothing overrides the rule. Measured:
  - `/posts/p1`, 1280px, 768px and 641px: `3 dots`, every dot `block`, and dot top = time top (for example `dotTop738=timeTop738` at 768px and `dotTop823=timeTop823` at 641px).
  - `/posts/p1`, 640px and 375px: every dot `none`, and each time starts below the element before it (`top977/prevBottom970` for the long-name comment at 375px).
  - `/`: `20 dots block sameLine=true ws=nowrap` at 1280px, 768px and 641px, and `20 dots none` at 640px and 375px.
  - Every `aria-hidden` child of `.meta-time` has the `meta-dot` class (`true`).
- **TypeScript:** `npx tsc --noEmit` gave exit 0 with no output.
- **Build:** `npm run build` gave exit 0 (`37 modules transformed`, `built in 63ms`).
- **Dependencies:** `package.json` lists only `react` and `react-dom` 19.3.1 as runtime dependencies. The devDependencies are `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`. `git diff main...HEAD -- package.json package-lock.json` is empty. The only non-relative imports in `src/` are `'react'` (17) and `'react-dom/client'` (1). There are 0 uses of `dangerouslySetInnerHTML`.
- **Single source of truth (re-check):** on `/posts/p1` the like count went `5 false recs=66`, then `6 true recs=67` after the click, `6 true recs=67` after a reload, and `5 false recs=66` after unliking. `JSON.parse(localStorage.devpulse_posts_v2).some(p => 'likesCount' in p || 'commentsCount' in p)` gave `false`.
- **Sideways check:** I ran the three-part check from my instructions on 33 routes at 1280x800, 768x1024, 375x667 and 320x700:
  - The routes: `/`, `/posts/p1` to `/posts/p20`, all 9 profiles, `/posts/nope`, `/profile/nobody` and `/nope`.
  - Result: `sideways: 132/132 none`.
- **Touch targets at 375px:** an `eval` over every visible link, button, input and textarea gave `small=none` on 10 routes: `/` (111 controls), `/posts/p1`, `/posts/p3`, `/posts/p10`, four profiles plus `grace_sre`, and `/posts/nope`. `get box` on `/posts/p1` gave:
  - `.back-btn` 141x44
  - `.like-btn` 242x44
  - `button[type=submit]` 44x44
- **Router (manual, 375px, with a page marker set):**
  - I clicked from `/profile/grace_sre` to `/posts/p15` (`Post by Grace Okafor`), went Back to `/profile/grace_sre`, then Forward to `/posts/p15`.
  - I clicked the comment author to `/profile/priya_ml`, went Back to `/posts/p15`, then clicked "Back to Feed" to `/`.
  - The marker stayed `m=1` the whole way, so there was no reload.
  - Deep links `/posts/p10`, `/profile/tomas_rs` and `/posts/p19` show the same heading after `open` and after `reload` (for example `Post by Marco Bellini`).
- **Edge cases (375px):**
  - Tomas: `avatar-fallback avatar-lg | TN | role=img | label=Tomas Novak avatar`.
  - Long name heading: `41 chars, h 46, right 342<=375`, so it wraps inside the window.
  - Grace's post times: `["Dec 9, 2026","Dec 5, 2026","Nov 22, 2026"]` (full dates).
  - Sara: `No posts yet Sara Lin hasn't published any pulses to the community feed yet.`
  - `/posts/p3`: `Discussion (0) / No comments yet. Start the conversation!`
  - Feed: `20 cards, longest text 817, overflowing 0`.
- **Navigation test:** with the dev server running, `HEADED=0 tests/navigation-headed.sh` gave exit 0, `PASS  console: 0 warnings, 0 errors` and `RESULT: 145 passed, 0 failed`, with no FAIL lines.
- **Console:** `agent-browser --session code-review console` returned 504 lines, all of them ignored banners:
  - 168 x `[info]` React DevTools download banner
  - 168 x `[debug] [vite] connecting...`
  - 168 x `[debug] [vite] connected.`
  - There were 0 warnings and 0 errors. `errors` was empty, and the Vite log has no error or warning lines.
- **Cleanup:**
  - `agent-browser --session code-review close` printed `Browser closed`.
  - I stopped the dev server by its pid and its child process. `lsof -iTCP:3000 -sTCP:LISTEN` gave exit 1, so nothing is listening.
  - `agent-browser session list` printed `No active sessions`, and `git status --short` is empty.
  - The server had listened on `[::1]:3000` only (no `--host`).

### Findings & Feedback

All five findings from review 1 are fixed and verified, and note 6 is confirmed by re-measurement. The fixes introduced no regressions.

1. **Minor. `src/components/CommentCard.tsx:25`.** The comment says "on phones the dot is hidden (see .meta-time)". The rule that hides the dot is now `.meta-dot` (`base.css:298`). The comment is not wrong, because the explanation sits next to `.meta-time`, but it no longer points straight at the rule.
   - Optional fix: "(see .meta-time and .meta-dot in base.css)".
2. **Minor. `src/context/AppContext.tsx:30,70`.** "Removed once at startup" means once per app load. The effect runs on every mount (twice in development under StrictMode). It does nothing when the keys are absent, so this is harmless.
   - No change needed. Optionally, reword the comment to "removed at startup".

The code is otherwise correct:
- The new effect follows the hook rules (top-level, constant deps, storage errors caught).
- Only the `_v1` keys are touched.
- The decorative dot keeps `aria-hidden`, and layout no longer depends on that attribute.
- Mock data stays in `src/data/mockData.ts`.

### Verdict

APPROVED
