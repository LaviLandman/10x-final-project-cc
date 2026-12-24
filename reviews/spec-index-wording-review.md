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

---

## Review 2

### Review Summary: docs/spec-index-wording

- **Reviewed commit:** c6b6c1a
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

- **Where the procedure came from:** I followed `git show main:.claude/agents/code-reviewer.md`. Its `diff` against the working copy printed nothing (`SAME_AS_MAIN`).
- **Context:**
  - Branch `docs/spec-index-wording`, HEAD `c6b6c1a`, `main` at `46f71ba`.
  - `git log --oneline main..HEAD` lists 3 commits: `5e99803`, `7229e3c` and `c6b6c1a`.
  - `git diff --stat main...HEAD`: `3 files changed, 92 insertions(+), 3 deletions(-)`.
  - `git status --short` printed 0 lines, so the working tree is clean.
- **Review type:** `git diff --name-only --no-renames main...HEAD` printed:
  ```
  CLAUDE.md
  reviews/spec-index-wording-review.md
  specs/stage-2.md
  ```
  All three files end in `.md`, so this is a text-only review. `CLAUDE.md` is an instruction file, so the rule change check applies. The instruction-file grep on the changed list matched only `CLAUDE.md`.
- **Fix 1 (`specs/stage-2.md:30`, "touch tablets" to "touch screens"):**
  - `specs/ui-polish.md:20` says: "On a touch screen of any width, the tag controls are also at least 44x44px ... (the CSS media feature `pointer: coarse`)".
  - `specs/stage-1-checks.md:230` closes that follow-up with: "on a touch screen the tag controls are at least 44px at any width ([`ui-polish.md`] section 1.2)".
  - The new wording matches both. The fix is correct.
- **Rest of `specs/stage-2.md:30`:**
  - The line is in `### 2.2 Out of scope (later stages)` (line 24).
  - `stage-1-checks.md` "Known follow-ups" (lines 227 to 230) marks 3 items **Done** on `fix/stage-1-ui-followups`: "pulse" wording, long tags, and touch size. It marks the fourth, the tall phone filter bar, done in Stage 2 (`stage-2.md` 4.7).
  - The line names exactly those three items.
  - The link `ui-polish.md` resolves to `specs/ui-polish.md`. That file has `## 1. Stage 1 UI follow-ups` with 1.1 Wording, 1.2 Touch size and 1.3 Long tags.
  - The plain path `specs/stage-1-checks.md` exists.
- **Fix 2 (`CLAUDE.md:7`, "Stage 2 is complete"):**
  - **Merge:** `git log --graph main` shows `cbf4ccb Merge branch 'chore/stage-2-checks'`.
  - **Checks file:** `specs/stage-2-checks.md` has 19 `AC2-` rows and all 19 say `PASS` (`grep -c` gives `19` both times). `specs/stage-2.md` has 38 `AC2-` rows: 19 criteria in section 6 and 19 test rows in section 7.
  - **Review:** `reviews/stage-2-checks-review.md` ends in `APPROVED`.
  - **Added sentence:** "Before Stage 3, small UI changes follow in `specs/ui-polish.md`." matches `specs/ui-polish.md:3`: "small changes to the screens made after Stage 2 and before Stage 3. They change no API, data or package."
  - **Rest of the paragraph:** it is unchanged, including "There is no sign-in yet (Stage 3)".
- **`CLAUDE.md:82` (from `5e99803`, approved in review 1), checked again:**
  - `ls specs` lists `ui-polish.md` and `ui-polish-checks.md`.
  - `specs/ui-polish-checks.md:3` reads "Results of the acceptance criteria in [`ui-polish.md`]". Its section 1 records UP-1 to UP-4.
- **Review 1 file (`reviews/spec-index-wording-review.md`, added in `7229e3c`):**
  - Its facts check out:
    - reviewed commit `5e99803`, `main` at `46f71ba`;
    - `README.md:29-30` lists both ui-polish files;
    - `specs/stage-1.md:25` contains "done in Stage 2: on phones the bar shows 3 tags and a `More tags (+N)` button";
    - `specs/stage-2.md:240` is the section 4.7 "Tag filter bar" bullet, the same on `main` and HEAD;
    - its two Minor findings are the two that `c6b6c1a` fixes.
  - The commit message of `c6b6c1a` names both fixes.
- **Contradiction check for "Stage 2 is complete":**
  - I ran `git grep -niE 'current stage|we are in|stage 2 is|in stage 2\b|end of stage 2|stage-N' -- ':!reviews'`.
  - Its matches in instruction files are `.claude/agents/code-reviewer.md:25` ("the spec of the current stage: `specs/stage-2.md`"), `CLAUDE.md:67` (`specs/stage-N-checks.md`) and `CLAUDE.md:82` ("`stage-2-checks.md` at the end of Stage 2").
  - None states that Stage 2 is still in progress, so none contradicts the new sentence outright. See findings 1 and 2 for the loose wording.
- **Other "touch tablet" wording:** `git grep -niE 'touch tablet' -- ':!reviews'` finds 2 places:
  - `specs/stage-1-checks.md:230`, the original follow-up text, followed by its "touch screen ... at any width" Done note;
  - `specs/ui-polish-checks.md:24`, a heading about tablet emulation results.
  Neither is stale.
- **Links:** the added lines have two link targets, both `(ui-polish.md)`:
  - in `specs/stage-2.md`, where it resolves to `specs/ui-polish.md`, which exists;
  - in review 1's quoted text, where it is shown in backticks.
- **Commands:** the changed lines in `CLAUDE.md` and `specs/stage-2.md` contain no commands. The commands quoted in the review 1 file are read-only `git` and `grep` commands.
- **Text hygiene (92 added lines):**
  - Non-ASCII search (`LC_ALL=C grep '[^ -~]'`): exit 1, so there are no em dashes.
  - Home-folder path search: exit 1. Email search: exit 1.
  - 2 added lines contain `postgresql://`. Both are review 1's descriptions of its own grep: one is the `grep -c` command and the other the `user:password@` search pattern. Neither holds a credential.
  - Repo-wide masked `git grep -nE "postgresql://[^:@/ ]+:[^@ ]+@"` matches only the search-pattern line in review 1 and the known placeholder (a one-character password at `127.0.0.1:1`, 3 occurrences in `reviews/api-posts-review.md` and `reviews/api-comments-likes-review.md`). `specs/stage-2-checks.md` "Known non-secret matches" records that placeholder. There is no password.
  - `test -f .env`: the file exists. `git check-ignore .env`: prints `.env`.

### Findings & Feedback

**Rule changes**

- **Checks:** no check is removed, narrowed, made optional, or moved from the full review to the text-only review. `git diff main...HEAD -- .claude .agents` is empty.
- **Frontmatter:** no `name`, `description` or `tools` line changed. `.claude/agents/code-reviewer.md` is identical to `main` and is the only agent file. No other agent file is named `code-reviewer`.
- **`CLAUDE.md` workflow:** the "How we work" steps 1 to 12 and every rule are unchanged. The branch changes only 2 lines:
  - **Line 7:** a status sentence, "Stage 2 is complete", plus one sentence pointing to `specs/ui-polish.md`.
  - **Line 82:** two file names added to "Where things are".
  - Both commit messages say so openly. Nothing is weakened.

**Findings**

1. **Minor:** `.claude/agents/code-reviewer.md:25` says "Compare against the spec of the current stage: `specs/stage-2.md` ... and `specs/stage-1.md`". This branch does not change that line, and it does not contradict "Stage 2 is complete": no Stage 3 spec exists yet, so `stage-2.md` is still the latest stage spec. But a branch that follows `specs/ui-polish.md` (as `CLAUDE.md:7` now says the next UI changes will) would not be compared against it. Optional fix, on its own branch (it changes the reviewer file, so it gets the rule change check): "Compare against the spec of the current stage: `specs/stage-2.md` ..., `specs/stage-1.md` for the screens and routes, and `specs/ui-polish.md` for the UI changes made after Stage 2."
2. **Minor:** two lines in `CLAUDE.md` still use wording from before Stage 2 was complete. The branch leaves both as they were.
   - `CLAUDE.md:82` says "`stage-2-checks.md` at the end of Stage 2", which reads as a future file; it exists now. Optional fix: "`stage-2-checks.md`".
   - `CLAUDE.md:67` (step 3) names check results only as `specs/stage-N-checks.md`, while ui-polish results go to `specs/ui-polish-checks.md`. This is a workflow step, so changing it belongs to the rule change check.
   - `README.md:5` ("now at **Stage 2: Backend and Database**") is not an instruction file. It can be read as compatible, but it differs from the new `CLAUDE.md` wording.

### Verdict

APPROVED
