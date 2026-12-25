# UI Polish Checks - DevPulse

Results of the acceptance criteria in [`ui-polish.md`](ui-polish.md), run by the agent.

## 1. Stage 1 UI follow-ups (`fix/stage-1-ui-followups`)

- **Date:** 2026-12-24
- **Code checked:** branch `fix/stage-1-ui-followups`, made from `main` at `cbf4ccb`, with the changes of this branch before they were committed.
- **Tools:** Node 24.15.0, npm 11.14.1, `agent-browser` 0.45.1 with Chrome for Testing 159.0.8154.112. The API server ran on `127.0.0.1:3001` and the dev server on `localhost:3000`.
- **Touch emulation:** `agent-browser set device "iPad"` (820x1180) and `set device "iPad Pro"` (1024x1366). With either one, `matchMedia('(pointer: coarse)').matches` was `true` and `matchMedia('(pointer: fine)').matches` was `false`. A later `set viewport` turns the emulation off (`coarse` was `false` again at 768px), so the mouse sizes were measured that way.
- **Data:** the seed data (9 users, 20 posts, 43 comments, 66 likes), read with a count script before and after each step that wrote data.

| ID | Result | Evidence |
| :--- | :--- | :--- |
| UP-1 | PASS | **Code:** `grep -rni pulse src`, leaving out `DevPulse`, `skeleton-pulse` and code comments, finds only `Publish Pulse` (`CreatePostForm.tsx`) and `All Pulses` (`FeedPage.tsx`).<br>**Screens**, at 375x667 and 1280x800:<br>- `/profile/sara_codes`: "Sara Lin hasn't published any posts to the community feed yet."<br>- `/posts/nope`: "The requested post (ID: nope) does not exist or has been removed."<br>- `/` with `/api/posts` answered by an empty list (`agent-browser network route`): `No posts found` and "The community feed is currently clear. Be the first to publish a post!" |
| UP-2 | PASS | **Touch:**<br>- `iPad Pro`, 1024px: on `/`, all 13 visible tag controls (the filter chips and the composer pills) were 44px tall or more, and the narrowest was 44x44.<br>- `iPad`, 820px: on `/`, the same 13 controls measured at least 44x44. In the edit form on `/posts/p1`, the 7 pills measured from 44x44 to 112x44. With `/api/tags` blocked (`network route --abort`), `Could not load the tags.` showed a `Try again` of 80x44.<br>**Mouse:** at 768px the filter chips were 28px tall and the composer pills 25px; at 1280px, 28.2px and 25px, as before.<br>**Phones:** at 375 and 320px the filter chips and pills were 44px tall, as before. |
| UP-3 | PASS | Created a test post through `POST /api/posts` with the tags `WWWWWWWWWWWWWWWWWWWWWWWW` and `AI`: counts 9, 21, 43, 66. Measured on `/` (filter chip and post card), the post page and its edit form. Results:<br>- **320x700:** the filter chip (296x44), post tag (262x24) and edit pill (262x44) each fit their container, and each label is cut with "...".<br>- **375x667, 768x1024 and 1280x800:** each fits whole. The filter chip is 337px wide, the post tag 306px and the pill 307px.<br>- **`iPad` with touch (820px):** each fits whole; the chip and the pill are 44px tall.<br>- **Every size:** the page does not scroll sideways, no element passes the right edge, and every `title` is `#WWWWWWWWWWWWWWWWWWWWWWWW`.<br>A screenshot at 320px showed the "..." on the chip and on the post tag. **After:** `DELETE /api/posts/:id` answered `204`, then `GET` answered `404`, the tag was gone from `/api/tags`, and the counts were 9, 20, 43, 66. |
| UP-4 | PASS | `npm run typecheck`: passed. `npm run build`: `51 modules transformed`. `npm run test:api`: `tests 61`, `pass 61`, `fail 0`, counts 9, 20, 43, 66 before and after. `HEADED=0 tests/navigation-headed.sh`: `RESULT: 148 passed, 0 failed`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: `RESULT: 50 passed, 0 failed`. Both runs: `console: 0 warnings, 0 errors`. |

### Found and fixed during the checks

The first UP-3 run at 320px failed in the edit form. The page scrolled sideways because the pill list (`.composer-tags-list`) stayed 307px wide, the width of its widest pill, inside a 262px form. A flex item cannot get narrower than its content unless `min-width: 0` allows it. With `min-width: 0` on the list, it measured 262px, the long pill was cut with "...", and the whole UP-3 run passed.

### Other controls on a touch tablet (not changed here)

For the record, and out of scope for this branch ([`ui-polish.md`](ui-polish.md) section 1.2 covers the tag controls only). On the `iPad` emulation (820px, touch), these controls are under 44px in one dimension. Section 2 below (`fix/touch-targets-tablet`) made them 44px.

- **Navigation bar:** the logo (138x39), the `Feed` link (58x38) and the profile pill (111x38).
- **Post cards:** the like and comment buttons (53 to 55 x 29 to 32).
- **Post page:**
  - `Back to Feed` (141x36);
  - `Edit` (45x27) and `Delete` (62x27);
  - the comment input (622x30) and its send button (32x32);
  - the comment author links (22px tall).
- **Feed:** the composer's `Publish Pulse` button (148x35) and `Load more` (160x37).

## 2. Touch targets on tablets (`fix/touch-targets-tablet`)

- **Date:** 2026-12-24
- **Code checked:** branch `fix/touch-targets-tablet`, made from `main` at `5f8bf5d`, with the changes of this branch before they were committed.
- **Tools:** the same as in section 1. The touch emulation was `set device "iPad"` and `set device "iPad Pro"`; on both, `matchMedia('(pointer: coarse)').matches` was `true`. The mouse and phone sizes were measured with `set viewport` (768x800, 1280x800, 375x667, 320x700), where it was `false`.
- **How the sizes were read:** a script read the size of every visible `a`, `button` and the comment input on `/`, `/posts/p1`, `/posts/p2` and `/profile/alex_ai`, and on `/posts/p1` also with the delete question open and with the edit form open (both closed again with `Cancel`). Each list was read after the loading placeholders were gone. The baseline was read before the stylesheets changed, so with the CSS of `main`.
- **Data:** the seed data, unchanged: 9 users, 20 posts, 43 comments, 66 likes before and after, and the row fingerprint of the four tables was the same before and after `npm run test:api`.

| ID | Result | Evidence |
| :--- | :--- | :--- |
| UP-5 | PASS | **Before**, on `iPad` and `iPad Pro`, the controls under 44px were: 25 on `/`, 11 on `/posts/p1`, 9 on `/posts/p2`, 10 on `/profile/alex_ai`, 11 with the delete question open and 11 with the edit form open. They are the kinds listed under "Other controls on a touch tablet" above, plus `Cancel`, `Delete` and `Save` (36.6px tall) in the delete question and the edit form. **After**, on both emulations, in all 6 page states, 0 controls were under 44x44px. The smallest of each kind (the same at 820 and 1024px):<br>- **Navigation bar:** logo 138x44, `Feed` 58x44, profile pill 111x44.<br>- **Post cards:** like and comment buttons from 53x44.<br>- **Post page:** `Back to Feed` 141x44, `Edit` 45x44, `Delete` 62x44, comment author links 44px tall (from 132px wide), send button 44x44, comment input 44px tall.<br>- **Feed:** `Publish Pulse` 148x44, `Load more` 160x44.<br>- **Delete question and edit form:** `Delete` 81x44, `Cancel` 85x44, `Save` 69x44.<br>No link sits inside running text. On every page state `scrollWidth` equalled the viewport width (820 and 1024). |
| UP-6 | PASS | The lists read with the branch CSS were identical, line by line, to the baseline: 139 lines at 768 and at 1280px, 137 at 375 and at 320px, the page width included. |
| UP-7 | PASS | `npm run typecheck`: passed. `npm run build`: `51 modules transformed`. `npm run test:api`: `tests 61`, `pass 61`, `fail 0`. `HEADED=0 tests/navigation-headed.sh`: `RESULT: 148 passed, 0 failed`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: `RESULT: 50 passed, 0 failed`. Both runs: `console: 0 warnings, 0 errors`. |

### Seen during the checks

On a touch tablet the comment author link is now 44px tall with its text centered, as on phones, so the name and handle sit a little lower next to the avatar than with a mouse. In a screenshot of `/posts/p1` at 820px nothing overlaps.

## 3. Tag bar placeholders (`feature/tag-bar-skeleton`)

- **Date:** 2026-12-24
- **Code checked:** branch `feature/tag-bar-skeleton`, made from `main` at `a068bca`, with the changes of this branch before they were committed.
- **Tools:** the same as in section 1.
- **Holding the tag list back:** `agent-browser` can block or mock a request but not delay it. So each check opened `/profile/alex_ai`, replaced `window.fetch` in the page with one that keeps requests to `/api/tags` waiting (all other requests go through), and clicked `Feed`. The feed loads inside the same page, so its tag request waited while the posts loaded. The check then read the bar, let the held request go, and read it again.
- **Data:** the seed data, unchanged; nothing was saved.

| ID | Result | Evidence |
| :--- | :--- | :--- |
| UP-8 | PASS | While the tags were held: `All Pulses` (no count) and 6 placeholders at 1280x800, 768x800, `iPad` and `iPad Pro`; 4 at 375x667 and 320x700. Every placeholder had `aria-hidden="true"`, none could get focus (`tabIndex` -1), and `animation-name` was `skeleton-pulse`; with `set media dark reduced-motion` it was `none`. Sizes: 96, 112, 96, 112, 96 and 128px wide (4 on phones: 96, 112, 96, 128), 28.2px tall with a mouse above 640px and 44px on phones and the two touch emulations, the height of the chips. After the request went through: 0 placeholders, 7 chips (5 on phones) and `All Pulses (20)`. |
| UP-9 | PASS | Height of the filter bar while the tags were held, then after they arrived: 1280px 64.4 and 64.4; 768px 64.4 and 64.4; 375px 96 and 96; 320px 148 and 148; `iPad` and `iPad Pro` 96 and 96. The first post did not move at any size (for example 500px from the top at 1280 and 768, 621 at 375, 560 on the iPads). |
| UP-10 | PASS | `npm run typecheck`: passed. `npm run build`: `51 modules transformed`. `npm run test:api`: `tests 61`, `pass 61`, `fail 0`, and the row fingerprint of the four tables was the same before and after. `HEADED=0 tests/navigation-headed.sh`: `RESULT: 148 passed, 0 failed`. `HEADED=0 SIZES="320x700" tests/navigation-headed.sh`: `RESULT: 50 passed, 0 failed`. Both runs: `console: 0 warnings, 0 errors`. With `/api/tags` blocked (`network route --abort`) at 1280px, the bar showed `Could not load the tags.` and `Try again`, 0 placeholders, and the 10 posts. After the block was lifted, `Try again` showed the 6 placeholders until the (held) request answered, then the 7 chips and `All Pulses (20)`. Apart from the blocked request itself, the console had no warning or error. `scrollWidth` equalled the viewport width at every size above. |

### Found and fixed during the checks

- The first placeholders were 32.4px tall, not 28.2px like the chips, and they stretched `All Pulses` to 32.4px too. A `span` takes the page's line height, a `button` does not; `line-height: normal` on the placeholder fixed it.
- With the first widths (92 and 108px, 128px for the last), the 6 placeholders fit on one row of the 768px wide tag row at 1280px and on the iPads, while the real chips need two, so the bar grew by one row when the tags arrived. The 5 tag chips shown at 1280px with the seed data are 50 to 125px wide (101px on average); with 96 and 112px the placeholders wrap like the chips at every size measured.

### Not checked in the browser

After a new post is published, the tag list is read again without placeholders (section 3.1). Checking it in the browser means publishing a post, so it was checked in the code: `handleCreated` in `src/pages/FeedPage.tsx` calls `api.getTags()` and replaces the list with `tags.update`, and only `tags.retry` puts the tag list back into its loading state: after `Try again`, or after publishing while the tag list had failed (then there are no old chips to keep).

## 4. Small animations (`feature/micro-animations`)

- **Date:** 2026-12-25, on the working tree of the branch before its first commit, and again after the fixes for code reviews 1 and 2.
- **Browser:** `agent-browser` with Chrome for Testing, against `npm run dev` and `npm run dev:server`.
- **Counting:** the page recorded every `animationstart` event except the loading placeholders' own, from before the feed opened. The same flow ran at 1280x800, at 375x667, and at 1280x800 with reduced motion.
- **Data:** `window.fetch` was replaced in the page with a version that answered likes, publishing and comments itself, and added the made-up post to the first page of the feed. Nothing was saved: a fingerprint of the four tables was the same before and after.

| ID | Result | Evidence |
| :--- | :--- | :--- |
| UP-11 | PASS | At both sizes: a like started `like-pop` once on the feed, the post screen and the profile; an unlike started nothing; like again started it once more. Opening the feed with liked posts on it started nothing. A like whose request failed moved the heart once, on the click; the heart and the count then went back and `Your like was not saved.` showed. With like, unlike and like again in quick succession, the last one failing, the late answer to the first like showed the post as liked and started nothing. |
| UP-12 | PASS | At both sizes: publishing started `enter-new` once, on the new post; choosing `#AI` and then `All Pulses` showed the post again and started nothing. Sending a comment started it once, on the new comment. `Load more` (10 to 20 posts), opening the post screen and opening the profile started nothing. Choosing `#AI` during the fade, and choosing `#Architecture` before the answer to `Publish Pulse` arrived and then `All Pulses`, did not start a fade either. Nor did these: choosing `#AI` before the publish answer, with the `#AI` list arriving after or before that answer; choosing `#AI` and going back to `All Pulses` before the publish answer; and publishing while the feed showed its load error, then `Try again`. In each case the new post showed once. If the publish answer arrives before the list that is loaded again, the post fades in once, because that is the first time it shows (code review 3). |
| UP-13 | PASS | With the mouse held down at 1280px, the like and comment buttons, a filter chip, a tag pill, `Load more`, `Publish Pulse` (with text) and `Edit` each had `transform: matrix(0.97, 0, 0, 0.97, 0, 0)`. `Publish Pulse` without text (disabled) had `none`. The position and size of every other element on the screen stayed the same. |
| UP-14 | PASS | With `set media dark reduced-motion`, the whole flow started 0 animations and every pressed button had `transform: none`. The like showed as pressed, and the new post and comment showed. |
| UP-15 | PASS | `npm run typecheck`: passed. `npm run build`: `51 modules transformed`. `npm run test:api`: `tests 61`, `pass 61`, `fail 0`. Navigation test at 1280x800, 768x1024, 375x667 and 320x700: `RESULT: 50 passed, 0 failed` each, `console: 0 warnings, 0 errors`. During the flow, `scrollWidth` never exceeded the viewport width at 1280 and 375px, and the console had no warning or error. |

The four navigation sizes ran at the same time, from temporary copies of `tests/navigation-headed.sh` that differed only in the browser session name.

### Found and fixed after code reviews 1 and 2

- The feed screen kept the mark on a new post apart from the list of posts, so a tag filter or `Try again` could play the fade on a list that was loaded again. Clearing the mark when the filter changes (after review 1) was not enough: the publish answer could arrive later and set it again. The mark is now part of the loaded list (`src/hooks/usePostPages.ts`), so a list that is loaded again never has it.
- Choosing a tag and going back to `All Pulses` before the publish answer arrived showed the new post twice, with a React error about duplicate keys. The code that caused it was on `main` before this branch. A post that the list already has is no longer added.
- The heart moved without a click when a like failed and a late answer to an older like then showed the post as liked. The mark is now cleared whenever the post shows as not liked.

All three were reproduced in the browser before the fixes and did not happen after them.

### Known and accepted

If the feed is loaded again (a quick tag change) at almost the same moment as a post is published, the older list can replace the new post on the screen until the next load. The post is saved. `main` behaved this way before this branch (code review 3, finding 2).

A pressed button shrinks away from the pointer, so a press on the outermost pixel of a wide button (`Load more`, `Publish Pulse`), held for about 0.2 seconds, is not counted as a click. A press 2px or more inside the edge works (code review 1, finding 3).
