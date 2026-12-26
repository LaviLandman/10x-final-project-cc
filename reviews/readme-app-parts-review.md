# Code Review: docs/readme-app-parts

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/readme-app-parts

- **Reviewed commit:** adf47f6
- **Date:** 2026-12-26
- **Review type:** Text-only (only Markdown files changed)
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

- **Scope:** `git diff --name-only --no-renames main...HEAD` prints `README.md` and nothing else. The branch has one commit. The untracked `.claude/launch.json` is not part of the branch and was not reviewed.
- **Port 3000, Vite development server:** `vite.config.ts` has `server.port: 3000`, and the `dev` script in `package.json` is `vite`. The `/api` proxy target is `http://127.0.0.1:3001`.
- **Port 3001, backend:** `server/index.ts` has `HOST = '127.0.0.1'` and `DEFAULT_PORT = 3001`. `package.json` lists `express` 5.3.0. `specs/stage-2.md` section 4.8 gives the same port.
- **PostgreSQL at Neon:** `prisma/schema.prisma` has `provider = "postgresql"`. Section 4.8 describes `DATABASE_URL` as Neon's connection string.
- **"the page still opens but shows `Could not reach the server.`":** checked by reading, not by stopping a server.
  - The text matches `UNREACHABLE_MESSAGE` in `src/api/client.ts:10`, which `src/components/LoadError.tsx` shows.
  - Vite serves the page separately from the API server.
  - Section 4.8 says: "With the API server stopped, the proxy answers a `5xx`, and the screens show `Could not reach the server.`"
  - `src/App.tsx` and `src/components/PostList.tsx` show the message for a failed `GET /api/me` and a failed post list.
- **Definitions (server, development server, service):** these are general explanations, consistent with how this project runs. The repository cannot prove general definitions.
- **Links and commands:** the changed lines contain no links and no commands.
- **Consistency:** the replaced heading "What runs on each port" is not referenced in any tracked file outside `reviews/`. The table agrees with the two port bullets below it and the commands above it.
- **Text hygiene:** the added lines have 0 non-ASCII characters (so no em dash), and no home folder path, email address, connection string or secret. `git diff --check` exits 0. `git grep -n "postgresql://"`, with user parts masked, shows no match in `README.md`. I did not re-examine the older matches in other files, which this branch does not touch.

### Findings & Feedback

1. **Minor (optional):** `README.md:112`. "the page still opens but shows `Could not reach the server.`" holds for the screens that load data (feed, post, profile). The sign-in and sign-up screens load nothing when they open (`src/App.tsx`, `AppRoutes`), so they show their form first. The sentence is fine for a README overview and matches the wording of `specs/stage-2.md` section 4.8. No change is needed.

### Verdict

APPROVED
