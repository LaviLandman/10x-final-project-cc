# Code Review: feature/micro-animations

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: feature/micro-animations

- **Reviewed commit:** d49a9a3
- **Date:** 2026-12-25
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 197 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS for the standing cases (long name, initials badge, empty states). Two of this branch's own rules fail in timing cases: findings 1 and 2.
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)
- **Spec Match (checklist item 9):** FAIL (findings 1 and 2)

The main flows work as reported. Two timing cases break explicit rules in `specs/ui-polish.md` section 4. Both only affect how things look: no data or state is wrong. Both fixes are small.

### Evidence

**Static checks**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `51 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`.
- Dependencies: `package.json` and the lockfile are unchanged on this branch. All packages are allowed and pinned exactly. Both `overrides` have a reason in `specs/stage-2.md:79-80`. `src/` imports nothing except relative paths and `react`/`react-dom`.
- `npm run test:api`: exit 0, `tests 61`, `pass 61`, `fail 0`. The branch changes no server, Prisma or test file.
- Security:
  - Only `.env.example` is tracked, it has no values, and `.env` is ignored and has no history.
  - The only `postgresql://` strings with a user and password are placeholders. The branch adds none.
  - The raw SQL search matches only the git-ignored generated Prisma client.
  - The server binds to `HOST = '127.0.0.1'`.
- The diff adds no non-ASCII characters.

**Navigation and layout**
- Navigation test: `HEADED=0 PAUSE=0.3 SIZES="1280x800 768x1024 375x667 320x700"`, one run, exit 0, `console: 0 warnings, 0 errors`. 197 is 4 x 49 checks plus one console check, which agrees with the author's 50 for each single-size run. It covers Back, Forward, deep links and refresh.
- Sideways check: `"none"` on all 7 routes at 1280, 768 and 375px.
- Touch targets at 375px: like 133x44, comment 165x44, back 141x44, publish 148x44, send comment 44x44.
- The new heart wrapper does not change the like button's size (54.90625x29.1875 with and without it; 242.359375x44 at 375px).
- Edge cases:
  - The long name wraps (309 <= 309).
  - The initials badge has `role="img"` and a label.
  - The messages for 0 posts and 0 comments show.

**Animations** (writes answered in the page, `animationstart` counted)
- **UP-11, main flow, 1280 and 375px:** on the feed, post screen and profile, a like started `like-pop` once. The server's answer, an unlike, and opening a screen with liked posts started nothing. Liking again started it once.
- **UP-12, main flow, both sizes:**
  - A new post and each of two comments started `enter-new` once.
  - Filtering and clearing after the fade, `Load more` (11 to 21 posts), opening a post and returning to the feed started nothing.
- **UP-13:**
  - Real mouse presses gave `matrix(0.97, 0, 0, 0.97, 0, 0)` on like, comment, chip, tag pill, `Load more`, `Publish Pulse` and `Edit`.
  - The disabled `Publish Pulse` gave `none`.
  - Every other element kept its position and size, at both widths.
- **UP-14:** under reduced motion there were 0 animations in the whole flow, every pressed button had `transform: none`, and all new states showed.
- **Failed like (not browser-checked by the author):** matches section 4.1.
  - The heart moves on the click. When the request fails, the heart and count go back (`false/5`) with no further movement, and `Your like was not saved.` shows, then clears.
  - A failed unlike also moves nothing.
- **Fast clicks:** 5 clicks 40ms apart gave 3 movements (one per like) and ended liked with the right count.
- **Second post right after the first:** each post faded in once, in the right order, including with a like during the first fade.
- **Overflow and console:** the page never became wider than the window during the main flow. There were 0 warnings and 0 errors. Ignored: the Vite connect lines and the React DevTools banner.

**Data:** a hash of 10 API answers was the same before and after (`0fe60016...`), and no unexpected write was attempted.

**Not checked**
- The production build was not opened in a browser.
- The two servers were already running, and I left them running.

### Findings & Feedback

1. **A new post can fade in again, or for the first time, because of a tag filter.** `src/pages/FeedPage.tsx:44` and `:128`. Severity: **Blocking** (spec mismatch, visual only).
   - **Cause:** `newPostId` is cleared only when the card's `animationend` fires. If the card leaves the screen first, or was never shown, the id stays set.
   - **Case A:** publish, then choose `#AI` about 60ms into the fade. `enter-new` starts a second time on the same post. This breaks UP-12 and the comment at `FeedPage.tsx:22`.
   - **Case B:** click `Publish Pulse`, choose `#Architecture` before the answer arrives (0.9s in my test), then click `All Pulses`. The post comes from the loaded list but fades in. Section 4.1 says posts from a tag filter do not move. A slow server answer makes this easier to hit.
   - **Fix:** clear the id whenever the tag changes. Use one helper, for example `chooseTag(tag) { setNewPostId(null); setSelectedTag(tag); }`, at lines 74, 86 and 141. By my reading this covers both cases; repeat both after the change.

2. **The heart can move when a server answer arrives.** `src/components/LikeButton.tsx:21` and `:34`. Severity: **Blocking** (spec mismatch, visual only, rare).
   - **Cause:** `justLiked` stays true after a like fails. `useLike` can later show a late answer to an older click, and the heart then moves without a click.
   - **Steps:** like (answer after 1.5s), unlike (3s), like again (fails after 0.3s). The heart goes back. When the first answer arrives, the post shows as liked and `like-pop` starts. Section 4.1 says the heart does not move when the server's answer arrives.
   - **Fix:** reset the flag when the shown state becomes "not liked". For example, pass `useLike` a wrapper: `(s) => { if (!s.isLikedByCurrentUser) setJustLiked(false); onChange(s); }`. Clearing it only on `animationend` is not enough, because a fast failure cancels the animation before that event.

3. **A click on the outermost pixel of a wider button can be lost.** `src/styles/base.css:398-404`. Severity: Minor.
   - The button shrinks away from the pointer, so the release lands outside it.
   - On `Load more` (160px) and `Publish Pulse` (148px), a press 1px inside the left edge held for 0.2s gave 0 clicks. At 2px or more, or with a 0.03s press, it worked. Under reduced motion it always worked.
   - **Fix:** accept it, or scale an inner element so the button's click area keeps its size.

4. **The check results need an update with the fix.** `specs/ui-polish-checks.md:95-97`. Severity: Minor.
   - The failed like can now be recorded as checked in the browser. Its last sentence ("nothing plays") does not hold in the case of finding 2.
   - Add the cases from findings 1 and 2 to the UP-11 and UP-12 rows.

### Verdict

CHANGES REQUESTED

---

## Review 2

### Review Summary: feature/micro-animations

- **Reviewed commit:** 297bb42 (changes since d49a9a3: the saved Review 1 report in 29a725e, and the fix commit 297bb42)
- **Date:** 2026-12-25
- **Review type:** Full, limited to the changes since Review 1
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (navigation test; touch target sizes stand from Review 1, no CSS changed)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 197 passed, 0 failed`)
- **Router & Deep Links:** PASS (covered by the navigation test)
- **Edge Cases Tested:** PASS for the standing cases (stand from Review 1). One timing case of the new-post fade still fails: finding 1.
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review; the statements in `specs/ui-polish-checks.md` section 4 were checked, see findings 1 and 2)
- **Spec Match (checklist item 9):** FAIL (finding 1)

Finding 2 of Review 1 is fixed. Finding 1 is only partly fixed. Cases A and B no longer fail, but choosing a filter that matches the new post, before the publish answer arrives, still plays the fade from the filter's list. Review 1 did not test this variant, and its suggested fix does not cover it. The problem is visual only: no data or state is wrong.

### Evidence

**Static checks**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `51 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`. No package file changed.
- `npm run test:api`: exit 0, `tests 61`, `pass 61`, `fail 0`.
- Text hygiene: the lines added on the branch contain no non-ASCII characters, no home folder paths and no email addresses. `git diff --check` is clean.
- Secrets: only `.env.example` is tracked, and `.env` has no history. The branch adds one `postgresql://` line, in the saved Review 1 text. It describes the scan and holds no credential.
- Since d49a9a3, only `src/pages/FeedPage.tsx`, `src/components/LikeButton.tsx`, `specs/ui-polish-checks.md` and the saved report changed.

**Navigation test**
- One run with `HEADED=0 PAUSE=0.3 SIZES="1280x800 768x1024 375x667 320x700"`: exit 0, `RESULT: 197 passed, 0 failed`, `console: 0 warnings, 0 errors`.

**Browser cases**

`window.fetch` was replaced in the page and `animationstart` events were counted. Results were the same at 1280x800 and 375x667, except for the last two rows, which ran at 375x667 only.

| Case | Result |
| :--- | :--- |
| Normal publish | `enter-new` once |
| `#AI`, then `All Pulses`, after the fade | 0 events |
| Review 1 case A (`#AI` about 60ms into the fade, then `All Pulses`) | 1 event in total, the publish's own. Fixed. |
| Review 1 case B (`#Architecture` before the answer, then `All Pulses`) | 0 events. Fixed. |
| **Case C (new):** publish a post tagged `AI`, choose `#AI` before the answer | **`enter-new` starts on the post in the filter's list.** Finding 1. |
| **Case D (new):** the feed failed to load, publish, then `Try again` | **`enter-new` starts on the post in the loaded list.** Finding 1. |
| Like, unlike, like again | 1, 0, 1 `like-pop` |
| Review 1 finding 2 (answers after 1.5s and 3s, last request fails after 0.3s) | 2 events, one for each like click. After the failure: `false/5`. The late first answer shows `true/6` with 0 events. The end state is `false/5` with 0 events. Fixed. |
| 5 clicks 40ms apart | 3 events, one per like. Ends liked with the right count. |
| Failed like, then like again | 1 event on the click, none when it goes back, then 1 for the new like |
| Failed unlike | 0 events |
| `Load more`; opening the post screen (375px) | 0 events |
| Like, then unlike, on the post screen (375px) | 1, then 0 |

- Console: 0 warnings, 0 errors, and no React warning. Ignored: the Vite connect lines and the React DevTools banner.
- Reading `LikeButton.tsx`: the wrapper calls `setJustLiked` only from click handlers and request answers, never during rendering. `useLike` keeps the latest callback in a ref, so a late answer uses the current one.
- **Data:** a hash of 11 API answers was the same before and after all browser runs (`f9734440...`). Every like and publish was answered in the page.

**Standing from Review 1 (code unchanged)**
- The comment fade: my script failed to type into the comment field, so I did not repeat it.
- The press effect, reduced motion, the profile like, touch targets and the standing edge cases.

**Text of `specs/ui-polish-checks.md` section 4**
- Review 1's finding 3 is recorded truthfully under "Known and accepted". It matches Review 1's measurements (1px inside the edge, 0.2 seconds, 2px works).
- The new sentences in the UP-11 and UP-12 rows are true for the cases they name; I repeated them.
- "Found and fixed after code review 1" says too much about the publish case: see finding 2.
- Not verifiable by me: the author's own four parallel navigation runs and the fingerprint of the four tables. My runs agree with their results.

**Not checked**
- The production build was not opened in a browser.
- The two running servers were left as they were.

### Findings & Feedback

1. **A tag filter can still play the new post's fade.** `src/pages/FeedPage.tsx:41-50`. Severity: **Blocking** (the same rule and the same severity as Review 1 finding 1; visual only, needs a click before the publish answer arrives).
   - **Steps (case C):** with `All Pulses` selected, publish a post tagged `AI` (the default tag) and choose `#AI` before the answer arrives. The publish answer comes first, then the `#AI` list, which already holds the post. The post fades in from the filter's list. It also happened with no added delay on the list request (publish answered after 150ms).
   - **Rule broken:** `specs/ui-polish.md:117` says posts that come from loading a screen or a tag filter do not move. It also contradicts the comment at `FeedPage.tsx:22` ("a filter must not play it").
   - **Cause:** `chooseTag` clears the mark at the click, but the answer arrives later and `handleCreated` sets it again. That `handleCreated` belongs to the old filter, so its `addFirst` adds nothing to the new list, but `setNewPostId` still takes effect.
   - **Case D has the same cause:** publish while the feed shows its load error. `addFirst` does nothing, the mark is set, and the post fades in after `Try again`.
   - **Fix:** never keep the mark while the list is not ready. For example:
     ```tsx
     useEffect(() => {
       if (feed.state.status !== 'ready') setNewPostId(null);
     }, [feed.state.status, newPostId]);
     ```
     By my reading this covers cases A to D and could replace `chooseTag`. I did not run it. Repeat all four cases and a normal publish after the change.

2. **The check results claim more than was fixed.** `specs/ui-polish-checks.md:97` and `:100`. Severity: Minor (update it with finding 1).
   - The text says a tag filter chosen before the publish answer arrived played the fade, and that this "did not happen after" the fix. That is true for `#Architecture` (a filter that does not match the post) followed by `All Pulses`. It is not true for a filter that matches the post.
   - **Fix:** after fixing finding 1, describe the final mechanism, and add cases C and D to the UP-12 row (line 88).

Status of the Review 1 findings:
- **Finding 1:** partly fixed (cases A and B fixed; see finding 1 above).
- **Finding 2:** fixed.
- **Finding 3:** accepted by the user and recorded truthfully.
- **Finding 4:** done, except for the statement in finding 2 above.

### Verdict

CHANGES REQUESTED

---

## Review 3

### Review Summary: feature/micro-animations

- **Reviewed commit:** af50c9d (changes since 297bb42: the saved Review 2 report in 190402f, and the fix commit af50c9d)
- **Date:** 2026-12-25
- **Review type:** Full, limited to the changes since Review 2
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS (navigation test; touch target sizes stand from Review 1, no CSS or component changed since 297bb42)
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 197 passed, 0 failed`)
- **Router & Deep Links:** PASS (covered by the navigation test)
- **Edge Cases Tested:** PASS (standing cases from Review 1; all timing cases below)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review; the changed statements were checked, see finding 1)
- **Spec Match (checklist item 9):** PASS

Both findings of Review 2 are fixed. In every order of answers I tried, a published post faded at most once and never appeared twice. The author's design is better than the fix I suggested: a list that is loaded again cannot carry the mark, so no effect has to clear it. Three Minor findings remain, and none blocks the merge.

### Evidence

**Static checks**
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, `51 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`. No package file changed on the branch.
- `npm run test:api`: exit 0, `tests 61`, `pass 61`, `fail 0`. No server, Prisma or test file changed, so the contract check stands from Review 1.
- Secrets: only `.env.example` is tracked, its values are empty, and `.env` is ignored and has no history. The branch adds two lines containing `postgresql://`, and my search found no real credential in them.
- Text hygiene on the added lines: no non-ASCII characters, home folder paths or email addresses. `git diff --check` is clean.

**Navigation test**
- One run with `HEADED=0 PAUSE=0.3 SIZES="1280x800 768x1024 375x667 320x700"`: `RESULT: 197 passed, 0 failed`, `console: 0 warnings, 0 errors`. My shell line did not capture the exit code; the script exits 0 when the failed count is 0.

**Browser cases**

`window.fetch` was replaced in the page, with a set delay for each kind of request. I counted `animationstart` events, the highest number of copies of any post at any moment, sideways overflow, and console errors. Cases ran at 1280x800 and 375x667 unless noted, with the same results.

| Case | `enter-new` events | Result |
| :--- | :--- | :--- |
| Normal publish | 1 | PASS |
| A: `#AI` about 60ms into the fade, then `All Pulses` | 1, the publish's own | PASS |
| B: `#Architecture` before the publish answer, then `All Pulses` (1280 only; that chip is behind `More tags` at 375) | 0 | PASS |
| C: `#AI` before the answer, `#AI` list arrives after it | 0 | PASS, fixed |
| D: every feed request failed, publish, then `Try again` | 0 | PASS, fixed |
| E: `#AI` list, already holding the post, arrives before the publish answer | 0 | PASS |
| F1: `#AI`, back to `All Pulses`, reloaded list arrives, then the answer | 0 | PASS, post shown once |
| F2: as F1, but the answer arrives before the reloaded list | 1, first showing of the post | PASS, see finding 1 |
| F3: `#AI` list shown, then back, then the answer | 0 | PASS, post shown once |
| G: `#AI` chosen, answer arrives while `#AI` loads, back before it has loaded | 1, first showing of the post | PASS, see finding 1 |
| H: during the fade, `#AI` and straight back | 1, not repeated | PASS |
| I: second post during the first one's fade, then a third | 3, one per post | PASS, right order |
| J: like the new post during its fade | 1, plus 1 `like-pop` | PASS, liked, count 1 |
| K: `Load more` after publishing | 1 | PASS, 10, then 11, then 21 posts, 21 unique |
| L: publish while `Load more` is waiting | 1 | PASS, 21 posts, 21 unique, new post first |
| M: publish with `#AI` chosen, then `All Pulses` (1280 only) | 1 | PASS |
| N: the reloaded list was read before the post was saved (1280 only) | 1 | The post disappears, see finding 2 |

- Every case: at most 1 copy of any post, 0px sideways overflow, 0 React errors or warnings. Ignored: the Vite connect lines and the React DevTools banner.
- **Data:** a hash of 11 API answers was the same before and after the browser runs (`0e5a0450937a062e`). Every publish and like was answered in the page.

**Profile screen**
- `ProfilePage.tsx` uses only the state, `retry`, `loadMore` and `changePost`, never `addFirst` or `clearNew`, so its list never has a mark.
- In the browser a like there started `like-pop` once and nothing faded in. That profile has 3 posts, so `Load more` on a profile was checked by reading only.

**Code**
- `addFirst` and `clearNew` work on the latest stored data and are tied to the list's key. An answer for an older list therefore cannot change or mark another list.
- `loadMore` now spreads `...data`, so a page that arrives during the fade keeps the mark.
- The added functions are pure, so React's double calls in dev mode are safe. The types are correct, and `newPostId` stays inside the hook's own data type and out of the API types.

**Text of `specs/ui-polish-checks.md` section 4**
- The new explanation of the mechanism is true.
- The statement that the duplicate post came from code on `main` is true: `main`'s `addFirst` adds the post without checking the list.
- Not verifiable by me: the author's own reproductions before the fixes. For cases A to D they agree with Reviews 1 and 2.

**Standing from earlier reviews (code unchanged)**
- The comment fade, press effect, reduced motion, failed-like cases, touch targets, and the long name, initials badge and empty states.

**Not checked**
- The production build was not opened in a browser.
- The two running servers were left as they were.

### Findings & Feedback

1. **The UP-12 row leaves out an order of answers in which the fade does play.** `specs/ui-polish-checks.md:88`. Severity: Minor.
   - The row says that choosing `#AI` and going back to `All Pulses` before the publish answer does not start a fade. That is true when the reloaded list arrives first (F1, F3). When the publish answer arrives first (F2), the post fades in once. The same happens in case G.
   - I judge the behavior correct. It is the first time the user sees the post, it comes from publishing and not from a loaded list, and it does not play again. Only the text is incomplete.
   - **Fix:** add, for example: "If the publish answer arrives before the reloaded list, the post fades in once, because that is the first time it shows."

2. **A new post can disappear from the feed until the next load.** `src/hooks/useLoad.ts:28` (unchanged on this branch). Severity: Minor, already on `main`, outside this branch's scope.
   - **Steps (case N):** the feed is being loaded again, and the server reads the list just before it saves the post. The publish answer adds the post, then the older list replaces it. The post is saved, but it is not shown until the feed loads again.
   - It needs a quick filter change and a publish at almost the same moment.
   - **Fix:** none needed here. If wanted, note it as a follow-up, for example keeping a just-published post when an older answer replaces the list.

3. **`clearNew` changes the list even when there is no mark.** `src/hooks/usePostPages.ts:65`. Severity: Minor (style).
   - Every filter click makes a new data object for nothing. The effect is negligible.
   - **Fix (optional):** `update((data) => (data.newPostId ? { ...data, newPostId: undefined } : data))`.

Status of the Review 2 findings:
- **Finding 1:** fixed (cases C and D, and A and B still pass).
- **Finding 2:** fixed. The text describes the final mechanism and includes cases C and D.

### Verdict

APPROVED
