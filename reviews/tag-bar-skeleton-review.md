# Code Review: feature/tag-bar-skeleton

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/tag-bar-skeleton

- **Reviewed commit:** 805ae3a
- **Date:** 2026-12-24
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (no endpoint changed)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 148 passed, 0 failed`; with `SIZES="320x700"`: `RESULT: 50 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Context:** branch `feature/tag-bar-skeleton`, 1 commit on top of `main` `a068bca` (`805ae3a feat(feed): chip placeholders in the tag filter bar while the tags load`). `git diff --name-only --no-renames main...HEAD` lists `specs/stage-2.md`, `specs/ui-polish-checks.md`, `specs/ui-polish.md`, `src/components/Skeletons.tsx`, `src/pages/FeedPage.tsx`, `src/styles/Feed.css` (6 files, +97/-2). There are TSX and CSS files, so this is a full review. No instruction file changed, so no rule change check is needed.
- **Environment:** I used the caller's API server (127.0.0.1:3001, `/api/health` 200) and Vite dev server (localhost:3000, 200) and did not start or stop either one. When I finished, both were still listening (`node 127.0.0.1:3001`, `node [::1]:3000`). My `agent-browser` session was `code-review-tagbar`, closed at the end (`Browser closed`).
- **TypeScript:** `npm run typecheck` exited 0 with no errors.
- **Build:** `npm run build` exited 0 with `51 modules transformed` and `built in 69ms`. `dist/` is git-ignored, and `git status --short` was empty afterwards.
- **Dependencies:** `package.json` and `package-lock.json` are unchanged on this branch. `dependencies` are `@prisma/adapter-pg`, `@prisma/client` 7.10.1, `express`, `react` and `react-dom`, all at exact versions. Prisma 7 needs the adapter. `devDependencies` are all on the allowed list and exact. The `overrides` are `effect` 3.22.6 and `mysql2` 3.27.0. Both are transitive dependencies of `prisma` (`npm ls`: `effect@3.22.6 overridden`, `mysql2@3.27.0 overridden`), and `specs/stage-2.md` lines 79-80 give the reason for each. Grepping `src/` for imports that are not relative and not `react`/`react-dom` found nothing (exit 1). `npm audit`: `found 0 vulnerabilities`.
- **API tests:** `npm run test:api` exited 0 with `tests 61`, `pass 61`, `fail 0`. No server route changed, so there is no contract change to check.
- **Server security (unchanged code, rechecked):** no `$queryRawUnsafe`, `$executeRawUnsafe`, `$queryRaw(` or `$executeRaw(` in `server/`, `prisma/` (excluding the git-ignored `generated/`) or `tests/` (exit 1). `server/index.ts:26` calls `app.listen(port, HOST, ...)` with `HOST = '127.0.0.1'`. `git diff --name-status main...HEAD -- prisma/migrations` is empty.
- **Secrets:** `git ls-files | grep -iE '(^|/)\.env'` lists only `.env.example`. `git log --all --oneline -- .env` prints 0 lines. `.env` exists and is ignored (`git check-ignore .env` prints `.env`). `.env.example` has only empty `NAME=` lines. A credential-shaped grep of `git grep` and `git log -p --all -S "postgresql://"` finds only the known placeholders in `reviews/` (`u:p@127.0.0.1:1`, the literal `user:password`) and the search patterns. There is no password. The added lines contain no non-ASCII characters (so no em dashes), no home folder paths and no email addresses.
- **Data:** I counted rows through the API before and after all checks: `{"posts":20,"comments":43,"likes":66}` both times. All 9 seeded usernames answer `200` on `/api/users/:username`. I created no post, comment or like, so nothing had to be deleted.
- **UP-8 (placeholders while `/api/tags` is held):** I opened `/profile/alex_ai` and replaced `window.fetch` with one that holds every request whose URL contains `/api/tags`. On release it calls the original `fetch` without the abort signal. Then I clicked the `Feed` link (`find role link --name "Feed" --exact`). `held` was 2 at every size because `src/main.tsx` uses `React.StrictMode` (dev only). Placeholder counts: 1280x800 `6`, 768x1024 `6`, 768x800 `6`, `iPad` (820, `coarse: true`) `6`, `iPad Pro` (1024, `coarse: true`) `6`, 375x667 `4`, 320x700 `4`. At every size: `ariaHidden ["true"]`, `tabIndex [-1]`, `focusable 0` (calling `.focus()` on each never made it `activeElement`), `anim ["skeleton-pulse"]`, and the first chip read `All Pulses` with no count. Widths were `[96,112,96,112,96,128]` (4 on phones: `[96,112,96,128]`). Height was `28.2` with a mouse above 640px and `44` at 375, 320 and both iPads, the same as `All Pulses`. With `set media dark reduced-motion`, `anim` was `["none"]` at 1280 and 375. After release: `placeholders 0`, `All Pulses (20)`, 7 chips (5 at 375 and 320).
- **UP-9 (bar height and first post, held then released):** 1280: `barH 64.4/64.4`, first post `499.8/499.8`. 768x1024 and 768x800: `64.4/64.4`, `499.8/499.8`. 375: `96/96`, `621.4/621.4`. 320: `148/148`, `731.3/731.3`. `iPad` and `iPad Pro`: `96/96`, `559.8/559.8`. The difference is 0 everywhere.
- **UP-10 (tags error and Try again):** with `network route "**/api/tags" --abort` at 1280 the bar read `Could not load the tags.Try again`, with 0 placeholders and 10 posts. `snapshot -i` showed one `Try again` button. I then ran `unroute` and installed the hold. Clicking `Try again` showed `placeholders 6` with `aria-hidden="true"` and `skeleton-pulse`. After release: 0 placeholders, 7 chips, `All Pulses (20)`.
- **`role="status"`:** the count was 10 both while the tags were held and after they arrived. These are the posts' `like-failed` spans in `LikeButton.tsx:33`, so the placeholders add none. `TagChipsSkeleton` renders only `span`s with `aria-hidden="true"` and no role, `tabindex` or handler. The array-index keys are fine because the list is static and has no state.
- **Sideways scroll (the three-part check):** `"none"` on `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes` at 1280x800, 768x1024 and 375x667. It was also `"none"` on the feed while the tags were held and after release at every size above, including 320, `iPad` and `iPad Pro`.
- **Touch targets at 375:** on `/posts/p1`, the like button is 242.4x44, `Submit comment` 44x44, `Back to Feed` 141x44, `Edit` 44.9x44 and `Delete` 61.8x44. An eval over every visible link and button in `nav`/`main` on `/posts/p1` and `/` found none under 44px (`[]`).
- **Router:** clicking from `/` to `/posts/p1` to `/profile/alex_ai`, then `back` (`/posts/p1`), `back` (`/`) and `forward` (`/posts/p1`), showed the matching `<h1>` each time. Deep link plus `reload` on `/profile/b_montgomery_wellington` and `/posts/p3` rendered `Dr. Bartholomew Montgomery-Wellington III` and `Post by Dr. Bartholomew Montgomery-Wellington III`.
- **Edge cases:** the long name and the long post have no sideways scroll at 375. `elena_dev` shows the badge `avatar-fallback avatar-lg`, `role="img"`, `aria-label="Elena Rostova avatar"`, text `ER`. `sara_codes` shows `No posts yet`. `/posts/p3` shows `Discussion (0)` and `No comments yet. Start the conversation!`. The empty-filter state cannot be reached with the seed data, because every tag has posts. This branch does not touch it.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exited 0 with `PASS  console: 0 warnings, 0 errors` and `RESULT: 148 passed, 0 failed`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh` exited 0 with `RESULT: 50 passed, 0 failed`. There were no `FAIL` lines.
- **Console:** the `console` of my session after all of the above, including the aborted `/api/tags`, has only the `Download the React DevTools` info banner and the `[vite] connecting...` / `[vite] connected.` debug lines. Filtering those out leaves nothing. `errors` printed 0 lines.
- **Spec facts spot-check (`specs/ui-polish-checks.md` section 3):** the UP-8, UP-9 and UP-10 numbers match what I measured: counts, widths, 28.2/44 heights, bar heights 64.4/96/148, first post 500/621/560, `51 modules transformed`, `tests 61`, `pass 61`, `RESULT: 148 passed`, `RESULT: 50 passed`. The 32.4px figure in "Found and fixed" agrees with the body's `line-height: 1.5` (base.css:397): 12.8 x 1.5 + 11.2 padding + 2 border = 32.4. One fact is wrong; see finding 1.
- **"Not checked in the browser" paragraph:** it matches `FeedPage.tsx`. `handleCreated` (lines 39-50) calls `api.getTags()` and `tags.update(() => fresh)` and calls `tags.retry()` only when `tags.state.status === 'error'`. `retry` (lines 52-55) calls `tags.retry()` only on error. The tags `Try again` button calls `tags.retry` (line 104). In `useLoad.ts`, `retry` is the only call after the first one that sets `status: 'loading'` (`update` keeps `ready`, and the key `'tags'` never changes).
- **`specs/stage-2.md` section 4.9 sentence:** `prisma/seed-data.ts` computes every time from `Date.now()` when the script runs (`p1`: `Date.now() - 1000 * 60 * 45`, line 96). `prisma/seed.ts` writes posts, comments and likes with `createMany({ ..., skipDuplicates: true })` and `createdAt: new Date(post.createdAt)`. So a restored row gets times counted back from the later run. `formatRelativeTime` returns `45m ago` for a 45-minute difference. The feed orders by `NEWEST_FIRST = [{ createdAt: 'desc' }, { id: 'desc' }]`, so "near the top" holds. I did not run the seed.

### Findings & Feedback

1. **`specs/ui-polish-checks.md:72` (Minor; a wrong fact as worded, fix before merge).** The line says "The seeded tag chips are 50 to 125px wide (101px on average)". I measured all 18 seeded tag chips at 1280px: 49.8 to 127.1px, average 90.2px (`#WebStandards` is 127.1). The quoted numbers match only the 5 chips visible collapsed at 1280px (`#AI` 49.8, `#Quantization` 115.1, `#Benchmarking` 125.2, `#Architecture` 113.3, `#TypeScript` 103.8, average 101.4). Suggested fix: "The 5 tag chips shown at 1280px with the seed data are 50 to 125px wide (101px on average)".
2. **`src/pages/FeedPage.tsx:75` and `specs/ui-polish.md:88` (Minor, design note).** The count is always `visibleTags + 1`, so the placeholder for `More tags (+N)` is drawn even when the database has 5 tags or fewer (3 or fewer on phones). Then no `More tags` button appears and the bar shrinks when the chips arrive. With the seed data (18 tags) this does not happen, and UP-9 is scoped to the seed data. A short note in section 3.1 that the count is fixed because the tag count is unknown while loading would make the spec exact.
3. **`src/styles/Feed.css:173` and `:178` (Minor, readability).** `:nth-of-type(even)` and `:last-of-type` count every `span` sibling inside `.feed-filter-tags`. Today the placeholders are the only `span` children there (the chip labels sit inside `button`s), so it works. A `span` sibling added later would change which placeholder is "last". A one-line comment noting this dependency, or a modifier class set from `TagChipsSkeleton`, would make it robust.

### Verdict

APPROVED

---

## Review 2

### Review Summary: feature/tag-bar-skeleton

- **Reviewed commit:** 8301568
- **Date:** 2026-12-24
- **Review type:** Full (re-review limited to the changes since Review 1 at 805ae3a)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS (unchanged since 805ae3a; Review 1 result stands)
- **API Tests (`npm run test:api`) & Contract:** PASS (unchanged since 805ae3a; no server, prisma or test file changed; Review 1 result stands)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (CSS change is comment-only; Review 1 result stands)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (Review 1: `RESULT: 148 passed, 0 failed`; no code change since then, not re-run)
- **Router & Deep Links:** PASS (Review 1 result stands; no code change)
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

- **Scope:** `git log --oneline 805ae3a..HEAD` lists only `8301568` (the fixes) and `8419996` (Review 1 report). `git diff 805ae3a HEAD --stat`: `reviews/tag-bar-skeleton-review.md` +59, `specs/ui-polish-checks.md` 1 line, `specs/ui-polish.md` 1 line, `src/styles/Feed.css` +2/-1. `git diff 805ae3a HEAD --stat -- package.json package-lock.json src/pages src/components server prisma tests` is empty.
- **CSS is comment-only:** `git diff 805ae3a HEAD -U0 -- src` changes exactly 3 lines, all inside the `/* ... */` comment above `.skeleton-chip`. No rule, selector or value changed.
- **TypeScript:** `npm run typecheck` (both `tsc --noEmit` runs) exited 0.
- **Build:** `npm run build` exited 0: `51 modules transformed`, `built in 69ms`.
- **Fix 1 (`specs/ui-polish-checks.md:72`):** at 1280x800 on `/`, the 5 collapsed tag chips measure `#AI` 49.8, `#Quantization` 115.1, `#Benchmarking` 125.2, `#Architecture` 113.3, `#TypeScript` 103.8 px. That is 50 to 125px, average 101.4px, as the new text says. After clicking `More tags (+13)`, all 18 tag chips measure 49.8 to 127.1px, average 90.2px, so scoping the sentence to "the 5 tag chips shown at 1280px" was needed and is now correct.
- **Fix 2 (`specs/ui-polish.md:88`):** `FeedPage.tsx:75` renders `<TagChipsSkeleton count={visibleTags + 1} />` whatever the tag count, and `FeedPage.tsx:88` shows the More button only when `tagList.length > visibleTags`, with `visibleTags` 3 at `(max-width: 640px)` and 5 otherwise (lines 16-23). So "the number is fixed" and "with 5 tags or fewer (3 or fewer on phones) there is no `More tags` button" match the code. The claim "the bar gets shorter" does not always hold; see finding 1.
- **Bar height measurements (browser only, `network route` mock of `/api/tags`; no data written):** real seed data at 1280x800: bar 64.4px. Mocked 3 tags at 1280: 28.2px. Mocked 5 tags at 1280: 28.2px (no More button). Mocked 3 tags at 375: 96px (no More button). With the real request held at 375x800: 4 placeholders and bar 96px; after release, 0 placeholders, `All Pulses (20)`, 3 chips and `More tags (+15)`, bar 96px.
- **Fix 3 (`src/styles/Feed.css:161-163`):** the comment is accurate. `:nth-of-type(even)` and `:last-of-type` count `span` siblings. The only direct children of `#feed-filter-tags` are the `button`s and the placeholder `span`s (`FeedPage.tsx:65-98`). The `chip-label` spans sit inside the buttons (line 85), so they are not siblings.
- **Text hygiene (the 63 added lines since 805ae3a):** 0 non-ASCII characters, 0 em dashes, 0 home folder paths, 0 email addresses. 1 line contains `postgresql://`. It is in the saved Review 1 text (`reviews/tag-bar-skeleton-review.md:35`) and only describes the grep command. It holds no credential.
- **Secrets:** `git grep -n "postgresql://"` matches only rule text, review text, `specs/` command text, `tests/api/failures.test.ts:14` (no user part) and the known placeholders already listed in `specs/stage-2-checks.md` "Known non-secret matches". There is no password. `.env` was not read.
- **Console:** in session `code-review-tagbar2`, after all of the navigation above (including the mocked and held tag requests), `console` showed only the `Download the React DevTools` info banner and the `[vite] connecting...` / `[vite] connected.` debug lines. `errors` printed nothing.
- **Cleanup and data:** `agent-browser --session code-review-tagbar2 close` printed `Browser closed`, and the network routes were removed before that. I did not start or stop either server: `/api/tags` still answers with `"total":20` and `localhost:3000` returns 200. Only GET requests were sent, and no data was created or changed. `git status --short` is empty.

### Findings & Feedback

1. **`specs/ui-polish.md:88` (Minor; a wrong fact as worded, fix before merge).** "there is no `More tags` button, and the bar gets shorter when the chips arrive" is not always true. With 3 mocked tags (`AI`, `Quantization`, `Benchmarking`) at 375px, the bar is 96px with the 4 placeholders and still 96px with the chips. It gets shorter only when the chips need fewer rows (for example 64.4px to 28.2px at 1280px with 3 or 5 tags). Suggested fix: "and the bar can get shorter when the chips arrive". Review 1's finding 2 used the same word "shrinks", so the wording came from there.
2. **No other issues found.** Fixes 1 and 3 match their findings and the repository exactly.

### Verdict

APPROVED

---

## Review 3

### Review Summary: feature/tag-bar-skeleton

- **Reviewed commit:** 64269f4
- **Date:** 2026-12-24
- **Review type:** Full (re-review limited to the changes since Review 2 at 8301568; only Markdown changed since then, so the changed text got the text-only checks)
- **TypeScript:** PASS (Review 2 result at 8301568 stands; app code unchanged since then, not re-run)
- **Production Build:** PASS (Review 2 result at 8301568 stands; app code unchanged since then, not re-run)
- **Dependency Rules & `npm audit`:** PASS (unchanged since 805ae3a; Review 1 result stands)
- **API Tests (`npm run test:api`) & Contract:** PASS (unchanged since 805ae3a; Review 1 result stands)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (Review 1 and 2 results stand; no code change)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (Review 1: `RESULT: 148 passed, 0 failed`; no code change since then, not re-run)
- **Router & Deep Links:** PASS (Review 1 result stands; no code change)
- **Edge Cases Tested:** PASS (Review 1 and 2 results stand; no code change)
- **Console Hygiene:** PASS (Review 2 result stands; no code change)
- **Text Accuracy (text-only review):** PASS (text checks on the lines changed since 8301568)

### Evidence

- **Scope:** `git log --oneline 8301568..HEAD` lists only `64269f4` (the fix) and `77ef6ff` (Review 2 report). `git diff 8301568 HEAD --stat`: `reviews/tag-bar-skeleton-review.md` +45, `specs/ui-polish.md` 1 line changed (+1/-1). `git diff --name-only --no-renames 8301568 HEAD` lists only those 2 `.md` files.
- **App code unchanged:** `git diff --stat 8301568 HEAD -- src server prisma tests index.html package.json package-lock.json vite.config.ts 'tsconfig*.json'` is empty. So the type check and build that Review 2 ran at 8301568, and the earlier results that Review 2 carried forward, apply to HEAD unchanged. Per the caller's scope, no server was started and no check was re-run.
- **The spec change is one word:** `git diff --word-diff 8301568 HEAD -- specs/ui-polish.md` shows a single change on line 88, `[-gets-]{+can get+}`: "the bar can get shorter when the chips arrive". Nothing else in the file changed.
- **The new sentence is true:** `src/pages/FeedPage.tsx:75` renders `<TagChipsSkeleton count={visibleTags + 1} />` whatever the tag count. `FeedPage.tsx:88` shows the `More tags` button only when `tagList.length > visibleTags`. `visibleTags` is 3 at `(max-width: 640px)` and 5 otherwise (lines 16-17, 22-23). With 5 or fewer tags (3 or fewer on phones), the bar has 1 item fewer after load than during loading, so it can need fewer rows. Review 2 measured both outcomes. At 1280px the bar went from 64.4px to 28.2px with 3 or 5 tags, so it got shorter. At 375px with 3 tags it was 96px before and after, so it stayed the same. "Can get shorter" covers both outcomes. The old "gets shorter" did not.
- **No other stale claim:** `grep -rniE 'shorter|shrink|taller|height of the bar|bar (gets|becomes)' specs/` matches only `specs/ui-polish.md:88` (the fixed line) and `specs/stage-1-checks.md:212`. That second match is an old commit subject ("stop filter chips shrinking") about chip width, not about the bar's height. `git grep -niE 'gets shorter|shrinks' -- ':!reviews'` prints nothing.
- **Saved Review 2 report (spot-checked facts):** `git diff 805ae3a 8301568 -U0` has 63 added lines, as the report says. `git show 8301568:reviews/tag-bar-skeleton-review.md` has its one `postgresql://` line at line 35, as the report says. That line describes the grep and holds no credential. The commit date of 8301568 is 2026-12-24, which matches the report date. The file's headings are `## Review 1` (line 7) and `## Review 2` (line 63), so the format is the same in both.
- **Text hygiene (the 46 added lines since 8301568):** 0 non-ASCII characters (`LC_ALL=C grep -c '[^ -~]'` gives `0`), 0 em dashes, 0 home folder paths, 0 email addresses. 2 added lines contain `postgresql://`. Both are in the saved Review 2 text, and both only describe the scan. Neither has a user or password.
- **Secrets:** `git grep -nE 'postgresql://[^:@/ ]+:[^@ ]+@'` (exit 0) matches only these:
  - `reviews/api-comments-likes-review.md:99`, `reviews/api-posts-review.md:53,108`: the one-letter placeholder at `127.0.0.1:1`.
  - `reviews/reviewer-ui-polish-scope-review.md:61,155`, `reviews/spec-index-wording-review.md:66`: the literal `user:password` search pattern with no host.

  `specs/stage-2-checks.md` "Known non-secret matches" (lines 73-83) covers all of these. None of them is in a file this branch changes. I did not read `.env` and did not print any environment value.
- **Working tree:** I changed no files. My only temporary file is outside the repository, in the session scratchpad.

### Findings & Feedback

1. **None blocking, none minor.** The fix in `specs/ui-polish.md:88` resolves Review 2's finding 1 exactly as suggested. It agrees with `FeedPage.tsx` and with the Review 2 measurements. No other place in `specs/` says the bar always gets shorter or shrinks.

### Verdict

APPROVED
