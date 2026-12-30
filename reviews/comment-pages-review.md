# Code Review: feature/comment-pages

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/comment-pages

- **Reviewed commit:** 6a1d5e1
- **Date:** 2026-12-30
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes)
- **Router & Deep Links:** FAIL (finding 1: a history jump between two posts can leave `Load more` stuck; plain Back, Forward and refresh work)
- **Edge Cases Tested:** FAIL (finding 1; all other edge cases pass)
- **Console Hygiene:** FAIL (duplicate React keys, only in finding 1's second scenario; otherwise 0 errors and 0 warnings)
- **Text Accuracy (text-only review):** N/A (full review)

### Evidence

**Scope**
- 14 files changed, 355 insertions and 86 deletions. No instruction file, package file, migration or navigation test changed.

**Type check, build, dependencies**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `68 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`.
- All packages are on the allowed list at exact versions. The `effect` and `mysql2` overrides have their reasons in `specs/stage-2.md:79-80`.
- `src/` imports only relative paths, `react` and `react-dom/client`.

**API tests**
- `npm run test:api`, run whole, once, before any database write of mine: `tests 155`, `pass 155`, `fail 0`, exit 0. The 6 new paging tests are in it.

**API contract**
- Read against `specs/stage-2.md` sections 4.3, 4.4 and 4.6: the unknown-post check comes first (`404`), then `limit` and `cursor` (`400`), and the order is `createdAt`, then `id`.
- The new tests set their own timestamps, so I also walked comments created through the API. For posts with 25, 12, 5 and 2 comments, at limits 1, 3 and 10, every walk returned each comment once, in order, matching `commentsCount`.
- A repeated `limit` answers `400`.
- Reading comments stays public, as in `specs/stage-3.md` section 4.6. Permission, token and password code is unchanged.

**Security and secrets**
- Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history.
- `JWT_SECRET=` shows no value. The `postgresql://` strings with a user part are placeholder-shaped, with the real text masked in my scan.
- There are no raw SQL calls and no `dangerouslySetInnerHTML`. `lsof` shows the API server on `127.0.0.1:3001` only.

**Comment pages in the browser** (Chrome for Testing 159, temporary `review_` user, requests held back to force the timing)

| Scenario | Result |
| :--- | :--- |
| Comment sent while page 2 is loading | 11 shown, `(26)`; page 2 then goes above it; no repeat |
| Loaded comment deleted while page 2 is loading | `(25)`, still right after the page arrives |
| Sent comment deleted while the page that contains it is loading | It does not come back; `(24)`, 24 shown |
| Answer to the sent comment arrives after the last page that contains it | Shown once, `(25)` |
| A page of post A arrives while post B is shown | B is unchanged |
| Request blocked | `Could not reach the server.` and `Try again`; the 10 comments stay |
| All 10 shown comments deleted, 2 left | `(2)`, no empty state, the button stays; it then loads the last 2 |
| Post deleted, then `Load more` | "Post Not Found" |
| Visitor | `Load more` works |
| History jump between two posts during a load | **Fails, finding 1** |

**Layout**
- The sideways check printed `"none"` for `/`, `/posts/p1`, `/posts/p3`, the four profiles and `/settings` at 375, 768 and 1280px.
- It also printed `"none"` for a 25-comment post, signed in, at 320, 375, 768 and 1280px.
- At 375px: `Load more` 160x44, send 44x44, back 141x44, like 233x44, delete 62x44.

**Other edge cases**
- `/posts/p3` shows the empty comments state after a refresh. `/profile/sara_codes` shows "No posts yet". The long name does not overflow.

**Console**
- Ignored: the Vite `connecting` and `connected` lines and the React DevTools banner.

**Not repeated**
- I could not repeat the Safari, Firefox and by-hand Google results in `specs/stage-3-checks.md` section 8, so this report does not confirm them. That includes the Firefox sideways scrolling and its fix. I read the `min-width: 0` change and saw no overflow at 320px in Chrome only.

**Cleanup**
- The temporary user was removed (its address now answers `404`), and no review posts are left. My browser sessions are closed. The user's two servers were not stopped or restarted. `git status` shows only the untracked `.claude/launch.json`.

### Findings & Feedback

1. **Blocking.** `src/hooks/useCommentPages.ts:50` and `:62` (stuck button), `:55` (duplicates), with `src/App.tsx:60`. Going directly from one post to another during a `Load more` breaks the paging.
   - **Cause:** `App.tsx` reuses the same `PostDetailPage` when only the post id changes. When a late answer is ignored, `more` keeps `{ postId: A, status: 'loading' }`. The merge also never checks new comments against those already in `data.comments`.
   - **Scenario 1, stuck button (reproduced with real links and `history.go`):**
     1. Open post A, then the feed, then post C, and jump back to A (the browser's history menu does this).
     2. Click `Load more` on A and jump to C before the answer arrives.
     3. Jump back to A after the answer has arrived.
     - Result: the button stays disabled on `Loading...`, still so more than 12 seconds later. The other 15 comments cannot be reached until the user refreshes or leaves the screen.
   - **Scenario 2, duplicates (reproduced with simulated navigation events):**
     1. Click `Load more` on A, then go to B before the answer arrives.
     2. Use `Load more` on B, return to A and click `Load more` again.
     3. The first answer arrives late.
     - Result: 30 cards for 20 different comments, a count of `(30)` on a post with 25, and React "two children with the same key" errors.
   - **How likely:** rare. It needs a history jump while a request is waiting, so a slow server makes it easier. I still rate it Blocking because it breaks AC2-20 ("none is missing or shown twice") and the console check, and the fix is small.
   - **Fix:** render `<PostDetailPage key={postMatch.params.id} postId={postMatch.params.id} />`, so each post gets fresh state and late answers go to an unmounted screen. `currentPostId` and the `postId` inside `more` may then be unnecessary. Skipping ids already in `data.comments` would be a cheap extra guard. Then repeat both scenarios.

2. **Minor (already on `main`, not caused by this branch).** `src/hooks/usePostPages.ts:42`. The feed has the same stuck button, and it is easier to reach.
   - **Scenario (reproduced):** click `Load more` on the feed, choose a tag before the answer arrives, then return to `All Pulses` after it has arrived. The feed shows 10 posts and a disabled `Loading...` button.
   - **Fix:** clear the loading status when a late answer is ignored, or reset it when `key` changes. This can go on this branch or its own `fix/` branch.

3. **Minor.** `tests/api/comments.test.ts:82`. The multi-page tests insert comments with fixed whole-second times.
   - **Scenario:** the column stores microseconds. If comments ever got the database's own time, a cursor cut to milliseconds would repeat the last comment of each page, and these tests would still pass. It works today, as my walk shows.
   - **Fix:** add one test that creates 3 comments through `POST` and walks them with `limit=1`.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/comment-pages

- **Reviewed commit:** 9fd136b
- **Date:** 2026-12-30
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS (one Minor finding in the feed)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Findings of review 1

| Review 1 finding | Status | How I checked it |
| :--- | :--- | :--- |
| 1. Blocking: stuck button and duplicates on the post screen | **Resolved** | Repeated both scenarios with the answers held back; results below |
| 2. Minor: stuck button in the feed | **Resolved** | Tag, personal feed and profile list, each with late answers and failures. A smaller problem remains (finding 1 below) |
| 3. Minor: no paging test with server-given times | **Resolved** | The new test sends 3 comments through `POST`, walks them with `limit=1`, and passed. By reading: a cursor that repeats a comment would fail its "came twice" check |

### Evidence

**Scope**
- 17 files changed, 497 insertions and 101 deletions. No instruction file, package file, migration or navigation test changed.

**Type check, build, dependencies**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `68 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`.
- All packages are on the allowed list at exact versions. The reasons for both overrides are in `specs/stage-2.md:79-80`.
- `src/` imports only relative paths, `react` and `react-dom/client`.

**API tests and contract**
- `npm run test:api`, run whole, once, before any database write of mine: `tests 156`, `pass 156`, `fail 0`, exit 0. All 7 paging tests are in it, as `specs/stage-2-checks.md` says.
- `server/pages.ts` and `server/routes/comments.ts` match `specs/stage-2.md` sections 4.3, 4.4 and 4.6. With `curl`, an unknown post with `limit=0` answered "Post not found.", and a repeated `limit` answered `VALIDATION_ERROR`.
- Reading comments stays public. No permission, token or password code changed.

**Security and secrets**
- Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
- In the history, every `postgresql://` string with a user part is a short placeholder, either with no host or on the local address.
- There is no raw SQL and no `dangerouslySetInnerHTML`. The API server listens on `127.0.0.1:3001` only.

**Review 1, finding 1** (temporary `review_` user, two posts with 25 comments each)

| Check | Result |
| :--- | :--- |
| Stuck button, with real links and `history.go`: `Load more` on A, jump to C, answer arrives, jump back | C unchanged. A has a working button, then shows 20 and 25 comments |
| Duplicates: `Load more` on A, `Load more` on C, back to A, `Load more`, then the old answer arrives | 20 cards, all different, `(25)`. Then 25 and no button |
| The old request fails while C is shown | No error on C or on A |

**Nothing lost in the simplification**

| Check | Result |
| :--- | :--- |
| Edit mode and the delete question | Neither carries over to the other post, nor back again. Save and Cancel work |
| Sent comment | Shows at once as the 11th, `(26)`. Later pages go above it, and it shows once |
| Loaded comment deleted while a page is loading | It does not come back; `(25)`, order correct |
| Sent comment deleted | `(24)`, 24 shown |
| All 10 shown comments deleted, 2 left | `(2)`, no empty state; the button loads the last 2 |
| Post deleted, then `Load more` | "Post Not Found" |
| Own post deleted in the app | The feed opens |
| Request blocked | `Could not reach the server.` and `Try again`; the 10 comments stay, and `Try again` loads 10 more |

**Review 1, finding 2** (feed with a tag, personal feed and profile list)
- A late answer or a late failure while another list is shown: that list is unchanged, and coming back gives 10 posts and a working button.
- Two requests waiting for the same page: no post appears twice, in either order of arrival.
- Request blocked: the error and `Try again` show, and `Try again` loads the next page.

**Layout and routes**
- The sideways check printed `"none"` at 320, 375, 768 and 1280px for `/`, `/posts/p1`, `/posts/p3` and the four profiles, and for a signed-in post with 25 comments.
- At 375px: `Load more` 160x44, send 44x44, back 141x44, like 233x44, delete 62x44.
- Each of the seven routes showed the same heading after a refresh. The empty comments and "No posts yet" messages show, and the missing avatar's badge has a label.

**Console**
- 0 errors and 0 warnings. Ignored: the Vite `connecting` and `connected` lines and the React DevTools banner.

**Not repeated**
- I could not repeat the Safari, Firefox and by-hand Google results in `specs/stage-3-checks.md` section 8, including the Firefox run after the fixes. This report does not confirm them. For the Firefox scrolling fix, I read the CSS and saw no overflow at 320px in Chrome only.
- I did not repeat three timing checks from review 1: a comment sent while a page is loading, a sent comment deleted while its page is loading, and the answer to a sent comment arriving after the last page. The fix does not change the code that merges, adds or removes comments. A visitor's `Load more` on comments was checked only through the API tests.

**Cleanup**
- I created two temporary users, because my first setup attempt timed out. Both were removed, and their addresses answer `404`.
- My browser sessions are closed. The user's two servers are still running. `git status` shows only the untracked `.claude/launch.json`.

### Findings & Feedback

1. **Minor.** `src/hooks/usePostPages.ts:50` (the `catch`) and `:48`. An old request for the same list can still change the button after the user has come back to it.
   - **Scenario (reproduced on the feed and the personal feed):**
     1. Click `Load more`, choose a tag, and return to `All Pulses` before the first answer arrives.
     2. Click `Load more` again. It works, and 20 posts show.
     3. The first request then fails.
     - Result: `Could not reach the server.` and `Try again` appear although nothing the user is waiting for failed.
   - **Impact:** small. No post is lost or repeated, and the next click loads the next page. It needs a slow request that fails after a newer one succeeded.
   - **Related:** an old answer that succeeds sets the button back to `Load more` while a newer request is still waiting. An extra click then sends the same request again, which is harmless.
   - **Fix:** number the requests in a ref, raise the number when `key` changes, and ignore any answer or failure that is not from the newest request.

2. **Minor (already on `main`; found by reading, not reproduced).** `src/pages/PostDetailPage.tsx`, the `navigate('/', true)` at the end of `handleDelete`. It runs even when the user has left the post.
   - **Scenario:** confirm `Delete` on post A over a slow connection, then jump to post C before the answer arrives. When it arrives, the app replaces C with the feed.
   - **Fix:** navigate only while the screen is still shown. This can go on its own `fix/` branch.

### Verdict

APPROVED
