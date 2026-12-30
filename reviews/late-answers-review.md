# Code Review: fix/late-answers

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: fix/late-answers

- **Reviewed commit:** 6e7cf28
- **Date:** 2026-12-30
- **Review type:** Full
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes, on the second run; see Evidence)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS (two Minor findings)
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review)

### Findings of `comment-pages` review 2

| Finding | Status |
| :--- | :--- |
| 1. An old `Load more` request changes the button or shows an error | **Resolved** in the feed, the personal feed and the profile list |
| 2. A late delete replaces the screen the user moved to | **Resolved**. One narrow case remains (finding 1 below) |

### Evidence

**Scope**
- One commit, 4 files, 23 insertions and 11 deletions. No instruction, package, server, migration or test file changed.

**Type check, build, dependencies**
- `npm run typecheck`: exit 0. `npm run build`: exit 0, `68 modules transformed`.
- `npm audit`: `found 0 vulnerabilities`, exit 0.
- All packages are on the allowed list at exact versions. `specs/stage-2.md` section 4.1 gives the reasons for both overrides.
- `src/` imports only relative paths and React.

**API tests and contract**
- `npm run test:api`, run whole, once, before any database write of mine: `tests 156`, `pass 156`, `fail 0`, exit 0.
- The branch changes no endpoint, permission, token or password code.

**Security and secrets**
- Only `.env.example` is tracked, with empty values. `.env` is ignored and has no history. `JWT_SECRET=` shows no value.
- The history has 6 `postgresql://` strings with a user part. All are 27 or 28 characters long, and none names a Neon host. Earlier reviews record them as placeholders.
- There is no raw SQL and no `dangerouslySetInnerHTML`. The API server listens on `127.0.0.1:3001` only.

**Load more with answers held back**

I ran the same script on the branch and on a copy of `main` outside the repository (port 3010). Each row was run on the feed, the personal feed and the profile list, and all three gave the same result.

| Scenario | `main` | Branch |
| :--- | :--- | :--- |
| Old request fails after the newer one succeeded | 20 posts, `Try again` and an error | 20 posts, `Load more`, no error |
| Old answer arrives while the newer request waits | The old answer is used and the button is active | 10 posts, button stays on `Loading...`; then 20 |
| Old request fails while the newer one waits | `Try again` and an error | Button stays on `Loading...` |
| Newest request fails | `Try again` and an error | Same; `Try again` then gives 20 |
| Newest fails, then the old answer arrives | 20 posts | Error and `Try again` stay |
| Old request fails while another list is shown | No effect on either list | Same |

**Load more in normal use**
- **Blocked request:** `Could not reach the server.` and `Try again`; `Try again` loaded the next page.
- **To the end:** the feed showed 48 different posts with `All Pulses (48)`. The personal feed and the profile list each showed 25 of 25. No post appeared twice, and no button was left.

**Deleting a post**

| Scenario | Result on the branch |
| :--- | :--- |
| Normal delete, then Back | The feed opens without the post. Back goes to the screen before the post |
| Left for another post, a profile, the feed or Settings before the answer | The user stays there, and the post is gone (`404`). `main` opened the feed from the other post, the profile and Settings |
| Request blocked | `Could not reach the server. Nothing was deleted.`; a second try opens the feed |
| Request fails after leaving | The other screen is unchanged, and the post still exists |
| Post already deleted (`404`) | The feed opens |

**Publishing and StrictMode**
- A post published while `Load more` waited showed first and faded in. The late page then gave 21 different posts, and the form was empty.
- The dev server runs the app in `React.StrictMode`, so the results above include its double effects. By reading, the second effect run sets `onScreen` back to true, and the extra number in `newest` is harmless. I did not repeat the scenarios on the production build.

**Layout and routes**
- The sideways check found nothing at 1280, 768 and 375px on `/`, `/posts/p1`, `/posts/p3` and the four profiles. The signed-in feed and the delete question also passed, at 320px too.
- At 375px: `Load more` 160x44, delete question buttons 80x44 and 85x44, back 141x44, like 242x44, send 44x44.
- The post and profile routes rendered correctly after a direct open and a refresh. Both empty states show, and the missing avatar's badge has a label.

**Navigation test**
- My first run gave `29 passed, 25 failed` at each size, starting at step 13. It ran at the same time as the API tests, which add posts to the same feed. That most likely pushed the seeded post for step 13 off the first page. The later failures followed from the missed step.
- After the API tests ended, all three sizes gave `54 passed, 0 failed`, exit 0. The failures were a fault in my scheduling, not in the branch.

**Console**
- 0 errors and 0 warnings. Ignored: the Vite `connecting` and `connected` lines and the React DevTools banner.

**Cleanup**
- Both temporary `review_` users are removed (their addresses answer `404`), and no review post is on the first feed page.
- My server on port 3010 is stopped and my browser sessions are closed. The user's two servers still run.
- `git status` shows only the untracked `.claude/launch.json`.

### Findings & Feedback

1. **Minor (new on this branch).** `src/pages/PostDetailPage.tsx:97`. A deleted post can stay on the screen if the user leaves it and comes back before the answer.
   - **Scenario (reproduced):**
     1. Confirm `Delete` on post A over a slow connection.
     2. Go to post C, then press Back to A. A loads again, because the server has not deleted it yet.
     3. The delete finishes.
     - Result: A stays on the screen with `Edit` and `Delete`, although the server answers `404` for it. `main` opened the feed here.
   - **Cause:** `onScreen` belongs to the first visit's screen, not to the post. This also differs from the new line in `specs/stage-2.md` section 4.7, which opens the feed when "the post is still on the screen".
   - **Impact:** small. It needs a slow delete and a quick return. Pressing `Delete` again opened the feed, and a refresh should show "Post Not Found".
   - **Fix:** when the delete finishes, check whether the current address is still this post's address, instead of using the ref. That covers both cases and removes the effect. Otherwise, state this exception in the spec.

2. **Minor (already on `main`, not caused by this branch).** `src/hooks/useLoad.ts:24-31`, used by `src/hooks/usePostPages.ts:19`. A late page 1 answer can shorten a list the user has already extended.
   - **Scenario (reproduced on the feed, on both versions):**
     1. Choose a tag and return to `All Pulses` before the tag's posts arrive. The old 10 posts show at once, and page 1 is requested again.
     2. Click `Load more`; 20 posts show.
     3. The page 1 answer arrives, and the list goes back to 10 posts.
   - **Impact:** small. No post is lost or repeated, and `Load more` works again. The user can lose their place in the list.
   - **Fix:** show the placeholders until the new page 1 arrives, or ignore that answer once a later page has been added. This can go on its own `fix/` branch.

### Verdict

APPROVED
