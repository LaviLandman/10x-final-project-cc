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
