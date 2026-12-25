# UI Polish Specification - DevPulse

This document specifies small changes to the screens made after Stage 2 and before Stage 3. They change no API, data or package. The screens and routes are in [`stage-1.md`](stage-1.md); the API and the loading and error states are in [`stage-2.md`](stage-2.md). Results of the checks are in [`ui-polish-checks.md`](ui-polish-checks.md).

## 1. Stage 1 UI follow-ups

Branch `fix/stage-1-ui-followups`. These are the open items of the "Known follow-ups" list in [`stage-1-checks.md`](stage-1-checks.md).

### 1.1 Wording

- "Pulse" is the product's word for a post only on two labels: the composer's `Publish Pulse` button and the filter bar's `All Pulses (N)` chip.
- Every message says "post":
  - the feed's empty state: `No posts found`, and with no filter, "The community feed is currently clear. Be the first to publish a post!";
  - an unknown post id: "The requested post (ID: `...`) does not exist or has been removed.";
  - a profile without posts: "... hasn't published any posts to the community feed yet."

### 1.2 Touch size

- On phones (640px wide or less) every link and button is at least 44x44px ([`stage-1.md`](stage-1.md) section 2.1).
- On a touch screen of any width, the tag controls are also at least 44x44px. A touch screen is one whose main pointer is a finger (the CSS media feature `pointer: coarse`). The tag controls are:
  - the filter chips (`All Pulses (N)`, the tags, `More tags (+N)` / `Fewer tags`);
  - the tag pills in the composer and in the edit form;
  - the `Try again` button after `Could not load the tags.`
- With a mouse, above 640px wide, these controls stay compact (about 25 to 28px tall: the filter chips 28px, the pills 25px, `Try again` 27px).

### 1.3 Long tags

- A tag has 1 to 24 letters or digits ([`stage-2.md`](stage-2.md) section 4.4). Even the longest tag never makes the page, or anything in it, scroll sideways, at any width down to 320px.
- A tag label too long for its control is cut at the end with "...". This covers the filter chips, the composer and edit-form pills, and the tags on post cards and on the post page.
- Every tag label carries its full text as a tooltip (`title`, for example `#Architecture`). Screen readers still read the full label, because the cut is only visual.

### 1.4 Acceptance criteria

| ID | Criterion |
| :--- | :--- |
| UP-1 | Apart from `Publish Pulse` and `All Pulses (N)`, no label or message of the app says "pulse" (text that users write, such as the seed post `p3`, is not app text); the four messages of section 1.1 say "post". |
| UP-2 | On a touch screen at tablet width (820px, the `iPad` emulation) and at 1024px wide (`iPad Pro`), every tag control of section 1.2 is at least 44x44px. With a mouse at 768px and 1280px, the filter chips stay about 28px tall. Phones are unchanged. |
| UP-3 | A post with the 24-character tag `WWWWWWWWWWWWWWWWWWWWWWWW` causes no sideways scrolling at 320, 375, 768 or 1280px wide. The tag fits inside its filter chip, post card, post page and edit-form pill; a cut label ends in "..."; and its `title` holds the full tag. |
| UP-4 | No regressions: `npm run typecheck`, `npm run build` and `npm run test:api` pass; `tests/navigation-headed.sh` passes at its three sizes and at 320x700; the console shows 0 warnings and 0 errors. |

### 1.5 How to test

| ID | Steps | Expected |
| :--- | :--- | :--- |
| UP-1 | `grep -rni pulse src`, leaving out `DevPulse`, the `skeleton-pulse` animation and code comments. Then open `/profile/sara_codes` (0 posts) and `/posts/nope`. | Only `Publish Pulse` and `All Pulses` remain; the screens show the messages of section 1.1. |
| UP-2 | In `agent-browser`, emulate a tablet with `set device "iPad"` and then `set device "iPad Pro"`, and confirm that `matchMedia('(pointer: coarse)').matches` is `true` (`set viewport` turns the touch emulation off again). Measure the tag controls on `/`, in the edit form and in the tags error (`/api/tags` blocked). Repeat without emulation at 768px and 1280px. | 44px or more with touch; about 25 to 28px with a mouse. |
| UP-3 | With both servers running, create a post with that tag through `POST /api/posts` on `127.0.0.1:3001`. Measure at each width, then delete the post through `DELETE /api/posts/:id` and check the counts (9 users, 20 posts, 43 comments, 66 likes). | Nothing wider than its container; "..." where cut; the counts are back. |
| UP-4 | Run the commands and the navigation test, then read the console. | All pass; 0 warnings, 0 errors. |

## 2. Touch targets on tablets

Branch `fix/touch-targets-tablet`. Section 1.2 made the tag controls 44x44px on any touch screen. The checks of that branch listed the other controls that were still smaller on a touch tablet ([`ui-polish-checks.md`](ui-polish-checks.md), "Other controls on a touch tablet"). This section covers them.

### 2.1 Rule

- On a touch screen of any width (`pointer: coarse`, section 1.2), every link and button is at least 44x44px, as on phones. This covers:
  - the navigation bar: the logo, the `Feed` link and the profile pill;
  - the post cards: the like and comment buttons;
  - the post page: `Back to Feed`, `Edit` and `Delete`, the comment author links, and the comment send button;
  - the feed: the composer's `Publish Pulse` button and `Load more`;
  - every other `.btn` (for example `Try again`, `Cancel`, and the buttons of the inline delete question).
- On a touch screen the comment input is at least 44px tall.
- Only the size changes. The tablet layout stays as it is: the navigation bar keeps the `@alex_ai` label, and the like and comment buttons do not stretch across the card as they do on phones.
- With a mouse, above 640px wide, every control keeps its current size. Phones (640px wide or less) are unchanged.

### 2.2 Acceptance criteria

| ID | Criterion |
| :--- | :--- |
| UP-5 | With the `iPad` (820px) and `iPad Pro` (1024px) emulations, no visible link or button on `/`, `/posts/p1` (the current user's post: `Edit`, `Delete`, the delete question, the edit form), `/posts/p2` (another user's post) and `/profile/alex_ai` is smaller than 44x44px, and the comment input is at least 44px tall. Links inside running text, if any, are listed and named. |
| UP-6 | With a mouse at 768px and 1280px, every control measured in UP-5 has the same size as on `main`. At 375px and 320px every control has the same size as on `main`. |
| UP-7 | No regressions: `npm run typecheck`, `npm run build` and `npm run test:api` pass; `tests/navigation-headed.sh` passes at its three sizes and at 320x700; nothing scrolls sideways at the `iPad` and `iPad Pro` emulations; the console shows 0 warnings and 0 errors. |

### 2.3 How to test

| ID | Steps | Expected |
| :--- | :--- | :--- |
| UP-5 | In `agent-browser`, `set device "iPad"` and then `set device "iPad Pro"`, and confirm that `matchMedia('(pointer: coarse)').matches` is `true`. On each route, read the size of every visible `a`, `button` and the comment input. On `/posts/p1`, open the delete question (then `Cancel`) and the edit form (then `Cancel`); nothing is saved. | Every link and button 44x44px or more; the comment input 44px tall or more. |
| UP-6 | Measure the same controls on `main` and on the branch without emulation at 768, 1280, 375 and 320px. | The two lists are identical. |
| UP-7 | Run the commands and the navigation test, check `scrollWidth` against the viewport width at both emulations, and read the console. | All pass; no sideways scroll; 0 warnings, 0 errors. |

## 3. Tag bar placeholders

Branch `feature/tag-bar-skeleton`. The feed loads its posts (`/api/posts`) and its tag list (`/api/tags`) with two requests. While the tag list loads, the filter bar used to show only `All Pulses`; when the tags arrived, the chips appeared at once and pushed the posts down. The loading rule is in [`stage-2.md`](stage-2.md) section 4.7.

### 3.1 Rule

- While `/api/tags` loads (the first time, and after `Try again` in `Could not load the tags.`), the filter bar shows `All Pulses` (without a count, as now) followed by grey chip placeholders: one for each tag that will show (3 at 640px or less, 5 on wider screens) and one for the `More tags (+N)` button. The number is fixed, because the number of tags is not known while they load: with 5 tags or fewer (3 or fewer on phones) there is no `More tags` button, and the bar can get shorter when the chips arrive.
- The placeholders have the size of a filter chip: the same height (about 28px with a mouse above 640px, 44px on phones and touch screens, section 1.2 and section 2) and widths close to the seeded tag names. They pulse like the other placeholders and stand still under `prefers-reduced-motion: reduce`.
- They are not controls: they cannot be clicked or focused, and screen readers skip them (`aria-hidden="true"`). The feed's own `Loading...` status stays the only loading text.
- When the tags arrive, the placeholders are replaced by the chips. When the tags fail, they are replaced by `Could not load the tags.` and `Try again`, as now.
- After a new post is published, the tag list is read again in the background without placeholders, as now: the old chips stay until the new ones arrive. Only if the tag list had failed does publishing load it again with placeholders, as `Try again` does.

### 3.2 Acceptance criteria

| ID | Criterion |
| :--- | :--- |
| UP-8 | With `/api/tags` held back, the filter bar shows `All Pulses` and 4 placeholders at 375px and 320px, and 6 at 768px and 1280px. They pulse, are not focusable, are hidden from screen readers, and stand still under reduced motion. After the tags arrive, no placeholder remains. |
| UP-9 | With the seed data, the height of the filter bar with placeholders differs from its height with the chips by at most one chip row, at 375, 768 and 1280px and on the `iPad` emulation, so the first post moves by at most that much when the tags arrive. |
| UP-10 | No regressions: `npm run typecheck`, `npm run build` and `npm run test:api` pass; `tests/navigation-headed.sh` passes at its three sizes and at 320x700; the tags error (`/api/tags` blocked) still shows `Could not load the tags.` and `Try again`; nothing scrolls sideways; the console shows 0 warnings and 0 errors. |

### 3.3 How to test

| ID | Steps | Expected |
| :--- | :--- | :--- |
| UP-8 | In `agent-browser`, open `/profile/alex_ai`, replace `window.fetch` in the page with one that holds back requests to `/api/tags`, then click `Feed` (a client-side navigation, so the replaced `fetch` stays). Count the placeholders, read their `aria-hidden`, `tabindex` and `animation-name`, and repeat with `set media` for reduced motion. Then let the held request go. | As in UP-8. |
| UP-9 | At each size, read the height of `.feed-filter-bar` while the tags are held back and after they arrive. | The difference is at most one chip row (about 36px with a mouse, 52px on phones and touch screens, gaps included). |
| UP-10 | Run the commands and the navigation test, block `/api/tags` with `network route --abort`, and read the console. | All pass; the error line and `Try again` show; 0 warnings, 0 errors. |

## 4. Small animations

Branch `feature/micro-animations`. Three short movements that confirm what the user just did. They use CSS only (no animation library) and never carry information that is not also shown as text, color or state.

### 4.1 Rule

- **Like:** when the user likes a post, the heart grows to about 1.3 times its size and returns, once, in 0.3 seconds. It does not move on an unlike, when a screen opens with posts already liked, or when the server's answer arrives. If the like fails, the heart goes back to its old state without a movement of its own.
- **New post and new comment:** a post the user just published fades in at the top of the feed while it moves down 8px into place, once, in 0.3 seconds. A comment the user just sent does the same in the discussion. Posts and comments that come from loading a screen, `Load more`, a tag filter or Back do not move.
- **Press:** while a button is pressed, it shrinks to 0.97 of its size. This applies to the main and secondary buttons, the small text buttons, the like and comment buttons on a post, the filter chips and the composer's tag pills. A disabled button does not react.
- **Layout:** the movements change only `transform` and `opacity`, so nothing around them moves. Nobody has to wait: every control works during a movement.
- **Reduced motion:** under `prefers-reduced-motion: reduce` none of the three happens. The new state shows at once.

### 4.2 Acceptance criteria

| ID | Criterion |
| :--- | :--- |
| UP-11 | Liking a post plays the heart movement once, on the feed, the post screen and the profile. Unliking plays nothing. Opening a screen with liked posts plays nothing. Unlike and like again plays it again. |
| UP-12 | A published post and a sent comment fade in once. After choosing a tag filter and clearing it, the same post does not fade in again. The posts and comments of a loaded screen, and those from `Load more`, do not fade in. |
| UP-13 | A pressed button has a scale of 0.97, and a disabled one has none. The position and size of the elements around it do not change. |
| UP-14 | Under reduced motion, a like, a new post, a new comment and a press cause no movement, and each new state still shows. |
| UP-15 | No regressions: `npm run typecheck`, `npm run build` and `npm run test:api` pass; `tests/navigation-headed.sh` passes at its three sizes and at 320x700; nothing scrolls sideways during a movement; the console shows 0 warnings and 0 errors. |

### 4.3 How to test

| ID | Steps | Expected |
| :--- | :--- | :--- |
| UP-11 | In `agent-browser`, listen for `animationstart` in the page, then like, unlike and like a post again on each of the three screens. | One start for each like, none for an unlike or for opening the screen. |
| UP-12 | Replace `window.fetch` in the page with one that answers the publish and comment requests itself, so no data is saved. Publish a post, choose a tag and clear it; send a comment; use `Load more`. Count the `animationstart` events. | One for the post, one for the comment, none for the rest. |
| UP-13 | Hold the mouse down on each kind of button, and read its `transform` and the position of its neighbors. | A scale of 0.97; the neighbors do not move. |
| UP-14 | Repeat UP-11 to UP-13 with `set media` for reduced motion. | No event and no scale; the states change. |
| UP-15 | Run the commands and the navigation test, compare `scrollWidth` with the viewport width, and read the console. | All pass; 0 warnings, 0 errors. |
