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

### Other controls on a touch tablet (not changed)

For the record, and out of scope for this branch ([`ui-polish.md`](ui-polish.md) section 1.2 covers the tag controls only). On the `iPad` emulation (820px, touch), these controls are under 44px in one dimension:

- **Navigation bar:** the logo (138x39), the `Feed` link (58x38) and the profile pill (111x38).
- **Post cards:** the like and comment buttons (53 to 55 x 29 to 32).
- **Post page:**
  - `Back to Feed` (141x36);
  - `Edit` (45x27) and `Delete` (62x27);
  - the comment input (622x30) and its send button (32x32);
  - the comment author links (22px tall).
- **Feed:** the composer's `Publish Pulse` button (148x35) and `Load more` (160x37).
