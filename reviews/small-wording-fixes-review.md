# Code Review: docs/small-wording-fixes

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/small-wording-fixes

- **Reviewed commit:** 35aa690
- **Date:** 2026-12-26
- **Review type:** Text-only (only Markdown files changed), under `main`'s version of the reviewer instructions, with the rule change check
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Dependency Rules & `npm audit`:** SKIPPED (text-only change)
- **API Tests (`npm run test:api`) & Contract:** SKIPPED (text-only change)
- **Security & Secrets Scan:** SKIPPED (text-only change)
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** PASS

### Evidence

- **Scope:** one commit on `main` at `297d136`. `git diff --name-only --no-renames main...HEAD` prints `.claude/agents/code-reviewer.md` and `specs/product.md`. The diff is 6 insertions and 6 deletions.
- **Changed statements, checked by reading the code and specs:**

| Changed text | Result |
| :--- | :--- |
| `specs/product.md:17`: signed-in users publish; "(Interactive Demo)" removed | Correct. `POST /posts` calls `signedInUser(res)`, which refuses a visitor (`server/routes/posts.ts`, `server/currentUser.ts`). `src/pages/FeedPage.tsx` shows the post form only to a signed-in user. |
| `specs/product.md:82`: "Sign in with Google" / "Sign up with Google" | Correct. The pages pass `signin_with` and `signup_with`, and `src/api/googleScript.ts` sets `locale: 'en'`. `reviews/google-button-english-review.md` (Review 2) records both labels in the browser. I did not repeat that run. |
| `specs/product.md:92`: `[ Follow / Following ]` | Correct. `src/components/FollowButton.tsx`: `isFollowed ? 'Following' : 'Follow'`. |
| `specs/product.md:210`: the `Like` and `Comment` tables | Correct. The first migration has `CREATE TABLE "Comment"` and `CREATE TABLE "Like"`; `prisma/schema.prisma` has the same names and no renaming. The unique key on `userId` and `postId` exists. |
| `code-reviewer.md:57`: Google draws its button about 40px high | Supported. `specs/stage-3.md:205`, in section 4.7, says "about 40 pixels, an exception to the 44-pixel rule for phones". Review 1 in `reviews/google-button-english-review.md` saw about 40px in screenshots. |

- **Consistency:** a grep of the tracked files outside `reviews/` finds no remaining `Continue with Google`, `Interactive Demo`, `Follow / Unfollow`, or backticked `likes` or `comments` table names.
- **Links and commands:** the changed lines add no Markdown link or command. The spec section they name exists.
- **Text hygiene:** the added lines have no non-ASCII characters (so no em dash), home folder path, email address, connection string or `JWT_SECRET=`. Outside `reviews/`, no tracked `postgresql://` address has a user and password. `git diff --check` is clean.
- **Read-only:** no server or browser was started. `git status --short` is empty.

### Findings & Feedback

**Rule changes**

- **Narrowed, on purpose:** the 44x44px touch target check, in step 5 (`.claude/agents/code-reviewer.md:57`) and checklist item 3 (`:98`), no longer covers Google's sign-in button. The commit message states it openly: "the 44x44px touch check is narrowed by one exception, Google's sign-in button". `specs/stage-3.md` section 4.7 supports it. It is not Blocking. Every other control is still held to 44x44px.
- No other check is removed, narrowed, made optional or moved to the text-only review.
- The frontmatter is unchanged (`tools: Read, Grep, Glob, Bash`). There is no other tracked agent file under `.claude/` or `.agents/`.
- `CLAUDE.md` is unchanged, so no workflow step changed.

**Findings**

None.

### Verdict

APPROVED
