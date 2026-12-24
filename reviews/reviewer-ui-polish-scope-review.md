# Code Review: chore/reviewer-ui-polish-scope

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: chore/reviewer-ui-polish-scope

- **Reviewed commit:** 208007f
- **Date:** 2026-12-24
- **Review type:** Text-only (only Markdown files changed). The branch changes instruction files, so I took the procedure from `main`'s reviewer file and did the rule change check.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Dependency Rules & `npm audit`:** SKIPPED (text-only change)
- **API Tests (`npm run test:api`) & Contract:** SKIPPED (text-only change)
- **Security & Secrets Scan:** SKIPPED (text-only change). The text hygiene secrets checks below were still run.
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** PASS

### Evidence

- **Context:**
  - Branch `chore/reviewer-ui-polish-scope`, HEAD `208007f`. `main` and the merge base are both `cd05e95`.
  - `git log --oneline main..HEAD` shows 1 commit: `208007f chore: point the reviewer and the workflow at specs/ui-polish.md`.
  - `git diff --stat`: 4 files changed, 6 insertions, 4 deletions.
  - `git status --short` printed nothing before or after the review, so the working tree is clean.
- **Review type:** `git diff --name-only --no-renames main...HEAD` printed:
  ```
  .claude/agents/code-reviewer.md
  CLAUDE.md
  README.md
  specs/stage-2-checks.md
  ```
  - Every file ends in `.md`, so this is a text-only review.
  - `.claude/agents/code-reviewer.md` and `CLAUDE.md` are instruction files. I therefore used `git show main:.claude/agents/code-reviewer.md` as the procedure and did the rule change check.
- **Reviewer file, line 25:**
  - `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` differs on line 25 only.
  - The change adds ", and `specs/ui-polish.md` for the UI changes made after Stage 2" to the list of specs to compare against.
  - `specs/ui-polish.md` is tracked. Its line 3 says it covers "small changes to the screens made after Stage 2 and before Stage 3", which matches the new wording.
- **CLAUDE.md, line 67 (step 3):**
  - `specs/ui-polish-checks.md` exists (`test -f` passed) and is tracked.
  - Its line 3 says it holds the "Results of the acceptance criteria in `ui-polish.md`", so the new wording is accurate.
  - Its first section covers `fix/stage-1-ui-followups` and was written on that same branch, which matches the rule that check results go on the code's branch.
- **CLAUDE.md, line 82:**
  - `specs/stage-1-checks.md` and `specs/stage-2-checks.md` both exist.
  - Removing "at the end of Stage 2" is correct. `stage-2-checks.md` exists and its 19 `AC2-` rows are all PASS: 18 plain `PASS` and 1 `PASS (up to main at 2b49768)`.
  - The unchanged rest of the line ("section 1: the Stage 1 UI follow-ups") matches the `specs/ui-polish.md` heading `## 1. Stage 1 UI follow-ups`.
- **README.md, line 5:**
  - The link `specs/ui-polish.md` resolves from the repository root.
  - "Stage 2: Backend and Database" was already on `main`, and `specs/product.md:34` names the stage "Stage 2 - Backend and database".
  - "Stage 2 ... is complete" agrees with `CLAUDE.md:7`, which `main` already has: "**Stage 2 is complete** ... Before Stage 3, small UI changes follow in `specs/ui-polish.md`".
  - The README project tree (lines 25-30) already lists `ui-polish.md` and `ui-polish-checks.md`.
- **specs/stage-2-checks.md, new paragraph (line 81):**
  - Masked view of `reviews/spec-index-wording-review.md:66` (every letter and digit replaced): `xxxxxxxxxx://xxxx:xxxxxxxx@`.
  - `sed -n 66p ... | grep -cF 'postgresql://user:password@'` gives `1`, and the line has exactly 1 scheme occurrence. It holds the literal placeholder words "user" and "password" and no host, so it is no credential.
  - Line 66 belongs to a bullet that describes the reviewer's own masked `git grep` scan, which matches the paragraph's description: "a reviewer's description of its own scan quotes its search pattern".
  - `git grep -nE 'postgresql://[^:@/ ]+:[^@ ]+@'` matches exactly `reviews/api-comments-likes-review.md:99`, `reviews/api-posts-review.md:53`, `reviews/api-posts-review.md:108` and `reviews/spec-index-wording-review.md:66`. These are the three places already listed plus the new one, so the line number is correct and nothing is missing.
  - "After Stage 2" is correct. `git log -S` dates that line to `7229e3c` (2026-12-24). `git merge-base --is-ancestor cbf4ccb 7229e3c` succeeded, and `cbf4ccb` is the 2026-12-22 merge of `chore/stage-2-checks`.
- **No new `postgresql://` match:**
  - Added diff lines containing the scheme: `0`. The only scheme hit in the diff is the unchanged hunk-header context of line 75.
  - Total `git grep -c 'postgresql://'` is 53 on the branch and 53 on `main`.
  - The new paragraph says "the scheme" instead of writing it out.
- **Text hygiene, on the 5 added lines:**
  - Non-ASCII (`grep -P '[^\x00-\x7F]'`): exit 1, so no em dashes or other non-ASCII characters.
  - Home folder paths: exit 1. Email addresses: exit 1.
  - `test -f .env`: exists. `git check-ignore .env`: prints `.env`.
  - `git ls-files | grep -iE '(^|/)\.env'`: only `.env.example`. `git log --all --oneline -- .env`: 0 lines.
- **Commands and run results:** the changed lines contain no commands and no run results, so there was nothing to repeat.
- **Links:** the only new relative link is `specs/ui-polish.md` (README.md:5), and it exists.
- **Consistency:**
  - `git grep` for `stage-N-checks` and `ui-polish-checks` outside `reviews/` finds only `CLAUDE.md:67`, `CLAUDE.md:82`, `README.md:30` and `specs/ui-polish.md:3`, which all agree.
  - No tracked file outside `reviews/` still says "at the end of Stage 2" or calls Stage 2 current. The `git grep` for those phrases matched only `CLAUDE.md:7`, which says "Stage 2 is complete", and the unrelated "currently" wording in `specs/ui-polish-checks.md`, `specs/ui-polish.md` and `src/pages/FeedPage.tsx`.
- **GitHub:** `git ls-remote origin refs/heads/main` returns `cd05e95`, the same as the local `main`.

### Findings & Feedback

**Rule changes**

The intent is confirmed. The branch removes, narrows, makes optional or moves no check.

- `.claude/agents/code-reviewer.md`:
  - 1 changed line (line 25). It only adds `specs/ui-polish.md` as a spec to compare against.
  - Every step, the dependency list, the secrets scan, the text-only rules, the rule change check, the checklist and the output format are unchanged.
  - Frontmatter (lines 1-5) is identical to `main`: `name: code-reviewer`, same `description`, `tools: Read, Grep, Glob, Bash`. It grants no edit or write tool.
  - No other agent file exists: `.claude/agents/code-reviewer.md` is the only tracked file under `.claude/` or `.agents/`.
- `CLAUDE.md`, workflow step 3 (line 67):
  - The only workflow change. It names `specs/ui-polish-checks.md` as where check results go for a change described in `specs/ui-polish.md`.
  - The requirement that the spec change and check results go on the same branch as the code is unchanged. The change adds a destination and removes nothing.
  - The commit message states it ("CLAUDE.md step 3: ui-polish changes keep their check results in specs/ui-polish-checks.md").
- `CLAUDE.md` line 82 is in "Where things are", not a workflow step. It is a wording update only.
- No weakening, so nothing Blocking.

**Other findings**

1. **Minor:** the commit message of `208007f` has the bullet "CLAUDE.md and README.md: Stage 2 is complete". But `CLAUDE.md:7` already said "**Stage 2 is complete**" on `main`. The branch's own `CLAUDE.md` change for this is line 82, which drops "at the end of Stage 2". Suggested fix: none needed now; in later commits, describe only what the branch changes.
2. **Minor:** the first paragraph of `specs/stage-2-checks.md` "Known non-secret matches" (line 75) still reads as if there is one placeholder example in three places, and line 79 says "any other match would be a finding". The new paragraph on line 81 explains the fourth match, so the text is accurate as a whole. Suggested fix (optional): change "any other match would be a finding" to "any match not listed in this section would be a finding".

### Verdict

APPROVED
