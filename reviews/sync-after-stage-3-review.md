# Code Review: docs/sync-after-stage-3

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/sync-after-stage-3

- **Reviewed commit:** 44abca0 (the only commit in `main..HEAD`; `main` is at 5a1a57d)
- **Date:** 2026-12-26
- **Review type:** Full (`.env.example` is not a Markdown file), under `main`'s version of the reviewer instructions, with the rule change check and a fact check of every changed statement
- **TypeScript:** PASS
- **Production Build:** PASS
- **Dependency Rules & `npm audit`:** PASS
- **API Tests (`npm run test:api`) & Contract:** PASS (149 of 149; no endpoint changed)
- **Security & Secrets Scan:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 54 passed, 0 failed` at each of the three sizes)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** PASS for every changed line (checked in addition to the full review). Unchanged lines that the code contradicts are in the findings.

### Evidence

- **Scope:** `git diff --name-only --no-renames main...HEAD` lists `.claude/agents/code-reviewer.md`, `.env.example`, `CLAUDE.md`, `README.md`, `specs/product.md`, `specs/stage-1.md`, `specs/stage-2.md`, `specs/stage-3-checks.md`. No app code, test, schema or migration changed.
- **Type check:** `npm run typecheck` exit 0, no errors.
- **Build:** `npm run build` exit 0, `66 modules transformed`.
- **Dependencies:**
  - All packages are on the allowed list at exact versions.
  - The two `overrides` (`effect`, `mysql2`) have their reasons in `specs/stage-2.md` section 4.1.
  - `src/` imports only relative paths, `react` and `react-dom`.
  - `npm audit`: `found 0 vulnerabilities`.
- **API tests:** run whole, once, with nothing of mine writing at the same time: `tests 149`, `pass 149`, `fail 0`, exit 0. `tests/api/permissions.test.ts` also has a test that every server route has a permissions row or is on the list of open ones.
- **Security, by reading the code:**
  - The token check accepts HS256 only and requires signature, issuer, audience and expiry. A bad token answers `401`.
  - Passwords are hashed with Argon2id.
  - The server listens on `127.0.0.1`.
  - A search for raw SQL calls and for `dangerouslySetInnerHTML` finds nothing.
- **Secrets:**
  - Only `.env.example` is tracked, and all its values are empty. `.env` is ignored and has no history.
  - `JWT_SECRET=` has no value anywhere.
  - The `postgresql://` strings with a user part, in the files and in the history, are short placeholders.
- **Servers:** ports 3000 and 3001 did not answer, so I started my own and stopped them afterwards. Both ports are free again.
- **Navigation test:** as a visitor, headless, at 1280x800, 768x1024 and 375x667: `54 passed, 0 failed` and `console: 0 warnings, 0 errors` each time. I did not run its `SIGNED_IN=1` mode; I checked the signed-in screens separately.
- **Sideways check:** `"none"` at all three sizes on the 7 listed routes, `/auth/login` and `/auth/register` as a visitor. Also `"none"` on `/`, `/posts/p1`, the own profile, `/profile/alex_ai` and `/settings` signed in.
- **Touch targets at 375px:** back 141x44, like 242x44, comment field 209x44, comment submit 44x44. No measured button, field or navigation link is below 44px.
- **Router:** link, Back, Forward and refresh on `/posts/p1` kept the right address and screen.
- **Edge cases:** the long name does not overflow. The missing avatar shows a badge labelled `Elena Rostova avatar`. `No posts yet`, `No comments yet` and the empty personal feed with suggestions show. I did not try an empty tag filter.
- **Signed-in check:** sign-up, follow and unfollow, comment and delete of the own comment, and the own profile with `Settings,Sign out` all work. The two `review_` users I made were removed (`The user was removed.`, exit 0).
- **Console:** only the Vite connection lines and the React DevTools banner. `errors` is empty.
- **Changed facts, each checked:**

| Changed text | Result |
| :--- | :--- |
| Reviewer step 5: clear `sessionStorage` | Correct. The token is stored under one `sessionStorage` key, and `localStorage` has 0 entries. After the clear and a reload, the visitor's navigation bar shows. |
| `PORT` notes in `.env.example` and `stage-2.md` | Correct. `vite.config.ts` has the fixed target `http://127.0.0.1:3001` for `server` and `preview`; `server/index.ts` reads `PORT`. |
| README: four server files | All exist and the descriptions match. The tree now lists every file in `server/`. |
| `product.md`: navigation bar, `@me`, `Sign out` next to `Settings` | Match the browser. `src/` has no `Reset` button. |
| `product.md`: `Follow` record, N:M, no own id, three private `User` fields | Match `prisma/schema.prisma` (`@@id([followerId, followedId])`; `email`, `passwordHash`, `googleSub`). |
| `product.md`: Stage 4 rows are not built | Correct. `src/App.tsx` has no such routes. |
| `stage-1.md` and `stage-2.md` notes on later stages | Correct against `stage-3.md` sections 4.4 to 4.6 and `server/routes/`. All links open existing files. |
| `stage-3-checks.md` AC3-20 | Correct. There are 9 merge commits, and each last report ends in `APPROVED`. `git ls-remote origin` shows `main` and the tag `stage-3` (its commit) at `5a1a57d`. The reflog records the push on 2026-12-26. |

- **Text hygiene:** the added lines have no em dash, home folder path or email address. The only non-ASCII characters are the tree lines in the README.

### Findings & Feedback

**Rule changes**

- `.claude/agents/code-reviewer.md` step 5: `localStorage.clear()` becomes `sessionStorage.clear()`, and "start from the mock data" becomes "start as a visitor". This is a correction, not a weakening: the old command left a sign-in token in place. The commit message states it.
- `CLAUDE.md` step 8: "(once the server exists)" is removed after "the API tests and contract check". The check is now stated without a condition, so it is not weaker. The commit message states it.
- No check is removed, narrowed, made optional or moved to the text-only review. The frontmatter is unchanged (`tools: Read, Grep, Glob, Bash`). There is no other agent file.

**Findings**

All four are in lines this branch did not change. None blocks approval.

1. **Minor.** `specs/product.md:82` quotes the button as `"Continue with Google"`. The code asks Google for `signin_with` and `signup_with` (`src/pages/LoginPage.tsx:51`, `src/pages/RegisterPage.tsx:73`). `reviews/google-button-english-review.md` records `Sign in with Google` and `Sign up with Google`. I did not see the button myself, because it did not show in my run. The branch now calls this section "built", so this is the finding most worth fixing. In the same diagram, line 92 shows `[ Follow / Unfollow ]`, while the button reads `Follow` or `Following` (`src/components/FollowButton.tsx`). Suggested fix: use the real labels.
2. **Minor.** `specs/product.md:17` still calls publishing an "Interactive Demo". Posts have been saved in the database since Stage 2 and need a sign-in since Stage 3. Suggested fix: remove "(Interactive Demo)" and add "signed-in".
3. **Minor.** `specs/product.md:210` names the tables `likes` and `comments`. The migration creates `"Like"` and `"Comment"`. Suggested fix: use the real names.
4. **Minor.** `.claude/agents/code-reviewer.md:57` and `:98` require 44x44px touch targets on phones without an exception. `specs/stage-3.md` section 4.7 allows Google's button to be about 40px high. A reviewer who sees the button could report a false FAIL. Suggested fix: name that exception, and state it openly in the commit message because it narrows a check.

I found no other statement in `README.md`, `CLAUDE.md`, `specs/product.md` or `.claude/agents/code-reviewer.md` that the code I read contradicts.

### Verdict

APPROVED
