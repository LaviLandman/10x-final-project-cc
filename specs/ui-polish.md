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
