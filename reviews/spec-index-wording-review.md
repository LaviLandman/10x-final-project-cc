# Code Review: docs/spec-index-wording

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/spec-index-wording

- **Reviewed commit:** 5e99803
- **Date:** 2026-12-24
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

- **Procedure source:** I took the procedure from `git show main:.claude/agents/code-reviewer.md`. A `diff` against the working copy printed nothing (`SAME_AS_WORKING`).
- **Context:**
  - `git log --oneline main..HEAD`: one commit, `5e99803 docs: list the ui-polish specs in CLAUDE.md and reword the Stage 2 out-of-scope line`.
  - `git diff --stat main...HEAD`: `2 files changed, 2 insertions(+), 2 deletions(-)`.
  - `main` is at `46f71ba`.
  - The working tree is clean: `git status --short` printed 0 lines.
- **Review type:** `git diff --name-only --no-renames main...HEAD` printed:
  ```
  CLAUDE.md
  specs/stage-2.md
  ```
  Both files end in `.md`, so this is a text-only review. `CLAUDE.md` is an instruction file, so I also did the rule change check.
- **CLAUDE.md "Where things are" (line 82):**
  - Both named files exist: `ls specs` lists `ui-polish.md` and `ui-polish-checks.md`.
  - `specs/ui-polish.md:3` says "small changes to the screens made after Stage 2 and before Stage 3". This matches "the UI changes made after Stage 2".
  - `specs/ui-polish.md:5` is `## 1. Stage 1 UI follow-ups`. This matches "section 1: the Stage 1 UI follow-ups".
  - `specs/ui-polish-checks.md:3` reads "Results of the acceptance criteria in [`ui-polish.md`]". Its section 1 records UP-1 to UP-4. This matches "`ui-polish-checks.md` their check results".
  - `git log --graph` shows that `fix/stage-1-ui-followups` (`88aaedd`, merged in `46f71ba`) came after the Stage 2 close-out merge `cbf4ccb` (`Merge branch 'chore/stage-2-checks'`). `ui-polish-checks.md:8` records the same base, `cbf4ccb`.
- **specs/stage-2.md section 2.2 (line 30):**
  - The section is `### 2.2 Out of scope (later stages)` at line 24.
  - `specs/stage-1-checks.md` "Known follow-ups" (lines 225 to 230) has four items:
    - "pulse" wording: **Done** on `fix/stage-1-ui-followups`, `ui-polish.md` 1.1.
    - Long tag label: **Done** on `fix/stage-1-ui-followups`, 1.3.
    - Tall phone filter bar: **Done in Stage 2** on `feature/frontend-api`, `stage-2.md` 4.7.
    - Chip size on a touch tablet: **Done** on `fix/stage-1-ui-followups`, 1.2.
  - The new line names exactly the three items that were done after Stage 2 and links `ui-polish.md` section 1, which has subsections 1.1 Wording, 1.2 Touch size and 1.3 Long tags.
  - The new line no longer mentions Stage 2 work.
- **No contradiction elsewhere:**
  - `specs/stage-1.md:25` still records the tall phone filter bar as "done in Stage 2 ... [`stage-2.md`] section 4.7".
  - `specs/stage-2.md:240` (section 4.7) describes the `More tags (+N)` behaviour.
  - `git grep -n -i "tall phone filter bar\|Only the tall\|other Stage 1 UI follow-ups" -- ':!reviews'` printed nothing, so no tracked text outside `reviews/` still uses the old wording.
  - `README.md:29-30` already lists `ui-polish.md` and `ui-polish-checks.md`, so it is consistent with `CLAUDE.md`.
- **Links:** the only new link is `[`ui-polish.md`](ui-polish.md)` in `specs/stage-2.md`. It resolves to `specs/ui-polish.md`, which exists. The plain path `specs/stage-1-checks.md` exists.
- **Commands:** the changed lines contain no commands.
- **Text hygiene:**
  - Non-ASCII search on the added lines (`LC_ALL=C grep '[^ -~]'`): exit 1, no matches, so no em dashes.
  - Home-folder path and email search: exit 1, no matches.
  - `git diff main...HEAD | grep -c "postgresql://"`: `0`.
  - A masked `git grep` for `postgresql://user:password@` matches only `reviews/api-comments-likes-review.md:99` and `reviews/api-posts-review.md:53,108`. These hold the known one-letter placeholder at `127.0.0.1:1` that `specs/stage-2-checks.md` "Known non-secret matches" records. There is no password.
  - `test -f .env`: the file exists. `git check-ignore .env`: prints `.env`, so it is ignored.
- **Rule change check:**
  - `git diff main...HEAD -- .claude .agents`: 0 lines.
  - The only changed instruction file is `CLAUDE.md`, at one line in "Where things are".
  - The only agent file is `.claude/agents/code-reviewer.md` (`name: code-reviewer`). It is unchanged.

### Findings & Feedback

**Rule changes**

- Checks removed, narrowed, made optional, or moved from the full review to the text-only review: none.
- Frontmatter changes (`name`, `description`, `tools`): none. No agent file changed. The reviewer's `tools:` line is the same as on `main`.
- Changes to the `CLAUDE.md` workflow steps ("How we work"): none. The only change adds two file names to "Where things are". The commit message says so openly.
- Other agent files named `code-reviewer`: none.

**Findings**

1. **Minor:** `specs/stage-2.md:30`. "the size of the tag controls on touch tablets" follows the wording of the follow-up in `stage-1-checks.md:230`. However, `ui-polish.md` section 1.2 covers touch screens of any width (`pointer: coarse`). Optional fix: "the size of the tag controls on touch screens".
2. **Minor:** `CLAUDE.md:7` (not changed by this branch) still says "We are in **Stage 2**". The new line 82 speaks of "UI changes made after Stage 2". The two can be read as compatible: Stage 2 is the current stage until Stage 3 starts. Optional fix: on a later branch, say that Stage 2 is complete and the UI polish work comes before Stage 3.

### Verdict

APPROVED
