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
