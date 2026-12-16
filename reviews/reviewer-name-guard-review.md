# Code Review: docs/reviewer-name-guard

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/reviewer-name-guard

- **Reviewed commit:** 5302a32
- **Date:** 2026-12-16
- **Review type:** Text-only (only Markdown files changed). The branch changes both reviewer files and `CLAUDE.md`, so I took the procedure and the review type from `main`'s version (`git show main:.claude/agents/code-reviewer.md`) and also did its rule change check.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Zero-Dependency Adherence:** SKIPPED (text-only change)
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** FAIL

### Evidence

- **Scope:**
  - `git branch --show-current` gives `docs/reviewer-name-guard`.
  - `git log --oneline main..HEAD` gives one commit, `5302a32`. The merge base is `30debd2`, which is `main`.
  - `git diff --stat main...HEAD` shows 4 files, 11 insertions and 10 deletions.
  - `git diff --name-only --no-renames main...HEAD` lists:
    - `.agents/subagents/code-reviewer.md`
    - `.claude/agents/code-reviewer.md`
    - `CLAUDE.md`
    - `specs/stage-1-checks.md`
  - The list is not empty. It includes instruction files, so `main`'s "Rule change" bullet applies. All four names end in lowercase `.md`, so `main`'s rules choose a text-only review.
- **Run results:** The changed lines report no run result (no test totals, builds or browser output). The table rows report review verdicts, and I checked those against `reviews/`. I started no server or browser. `lsof -iTCP:3000 -sTCP:LISTEN` and `lsof -iTCP:4173 -sTCP:LISTEN` both exit 1.
- **Claim 1 (Finding 1 of the earlier review, letter case):**
  - Both reviewer files add "; match these folder and file names in any letter case" at line 25 (step 1, Rule change bullet) and line 68 (Rule change check). Those are both trigger places in each file.
  - `CLAUDE.md:41` adds ", in any letter case" to the step 6 trigger list.
  - The reason holds. In the repo root, `ls claude.md` prints `claude.md` (the real file is `CLAUDE.md`). `git config core.ignorecase` gives `true`.
  - The rule fits the text-only rule. A file such as `src/Claude.md` now triggers the rule change check. The review type still comes from the lowercase `.md` test.
- **Claim 2 (Finding 2, frontmatter bullet):**
  - Line 71 of both files now says "The two reviewer files may differ only in their `tools:` line". The two files are named earlier in the same section, so the wording is no longer ambiguous.
  - Line 74 adds "Any agent file other than the two reviewer files whose `name:` is `code-reviewer` is Blocking."
  - Today no such file exists. `git ls-files | xargs grep -l -i '^name: *code-reviewer'` lists only the two reviewer files.
  - `git ls-files` lists 3 instruction files: the two reviewer files and `CLAUDE.md`.
- **Claim 3 (Finding 3, recorded as a known limit):** the step 6 sentence is not accurate. See Finding 1 below.
- **Claim 4 (table rows in `specs/stage-1-checks.md`):**
  - Line 133 now reads "1 (text-only review, approved with 3 minor findings: 2 fixed in `docs/reviewer-name-guard`, 1 recorded as a known limit in `CLAUDE.md` step 6) | APPROVED".
  - This matches `reviews/reviewer-guard-fixes-review.md`:
    - The file has 1 review, and its type line is "Text-only".
    - It has 3 findings, all Minor (Finding 3 is "Minor, optional").
    - Its verdict is `APPROVED`.
    - Findings 1 and 2 are fixed in this diff, as checked above. Finding 3 is the new sentence in step 6.
  - Line 134 adds a row for this branch. It links to `../reviews/reviewer-name-guard-review.md`. `ls` says that file does not exist yet, which `main`'s Links rule allows. The name follows `<branch-name-without-prefix>-review.md`. The description matches the diff.
- **Links and anchors:**
  - `reviews/reviewer-guard-fixes-review.md` exists.
  - `#rule-change-check` matches `## Rule change check` (line 66).
  - `#text-only-review` matches `## Text-only review` (line 48).
- **Commands:** the only command in the changed lines is `git show main:.claude/agents/code-reviewer.md`, which is unchanged. It runs (I used it for this review). No `package.json` script is named.
- **The two reviewer files:**
  - `diff` of the full files differs only on line 4: `tools: Read, Grep, Glob, Bash` against `tools: ["read", "bash"]`.
  - `diff <(tail -n +6 ...) <(tail -n +6 ...)` exits 0, so the bodies are identical. Both files have 116 lines.
  - The `name:` and `description:` lines are identical (exit 0).
  - Lines 1 to 6 of each file match `main` (exit 0 for both), so the frontmatter is unchanged.
- **Consistency:** I ran `git grep` outside `reviews/` and the two reviewer files.
  - `README.md:14,20,21` stay accurate.
  - `specs/stage-1.md:159,162` stay accurate.
  - `specs/stage-1-checks.md:107` still says "the 10 steps", and `CLAUDE.md` still has 10 steps.
  - Nothing else repeats the trigger list.
  - The commit message describes the same changes as the diff.
- **Text hygiene:**
  - The 11 added lines have 0 em dashes, 0 lines with non-ASCII bytes, 0 home paths, 0 email addresses and 0 secret keywords.
  - The 4 changed files have 0 em dashes in total.
  - The commit message has 0 non-ASCII lines.
- **Read-only:**
  - `git status --short` is empty.
  - `git ls-remote origin` returned `30debd2` for `HEAD` and `refs/heads/main`, the same as local `main`. The branch is not on GitHub.
  - I created no files and pushed nothing.

### Findings & Feedback

#### Rule changes

- **Removed, narrowed or optional checks:** none. Each change widens a trigger or adds a Blocking condition. Nothing moved from the full review to the text-only review.
- **Tightened checks:**
  - The instruction folder and file names now match in any letter case (step 1, the Rule change check, and `CLAUDE.md` step 6).
  - Any agent file other than the two reviewer files whose `name:` is `code-reviewer` is now Blocking.
- **Frontmatter:** unchanged in both reviewer files. The `name:` and `description:` lines are identical in the two files. Neither `tools:` line grants edit or write tools.
- **`CLAUDE.md` workflow:** only step 6 changed (1 line). It widens the trigger to any letter case and adds the "Known limit" sentence. Steps 1 to 5 and 7 to 10, and the "never merged without ... `APPROVED`" line, are unchanged.
- No weakening, so nothing here is Blocking.

#### Other findings

1. **The "Known limit" sentence states a mechanism that this review contradicts. Blocking (Text Accuracy).**
   - **Where:** `CLAUDE.md:41`, the sentence "Known limit: you read this step, and the reviewer reads its own file, from the branch that is checked out, so a branch that removes both safeguards at once is not caught by them; the user's go-ahead in step 9 is the last check."
   - **Evidence:**
     - At HEAD, `5302a32` is checked out and the working tree is clean. `grep` finds "Known limit" in `CLAUDE.md:41` and "match these folder and file names in any letter case" in both reviewer files at lines 25 and 68.
     - For this review, I was given `main`'s instructions, not the branch's:
       - My own reviewer instructions say "The two files may differ only in their `tools:` line" and lack the "any letter case" text.
       - The `CLAUDE.md` I was given ends step 6 at "The review lists every check the branch removes or narrows." It has no "Known limit".
       - `git show main:CLAUDE.md | sed -n 41p | grep -c "Known limit"` gives `0`.
     - So the copies that the dispatcher and reviewer actually used were not "from the branch that is checked out".
     - The repo does not show when those copies were loaded. They differ from the checked-out branch.
   - **Why it matters:**
     - The sentence overstates. When the loaded copies are `main`'s, as in this run, a branch that removes both safeguards can still be caught.
     - It also understates. When the loaded copies are the branch's, the reviewer's own file is its instructions. A branch that changes only the reviewer file can tell it to ignore the dispatcher's request, and then the request may not help. So both safeguards do not have to be removed.
   - **Fix:** describe what is known without the wrong mechanism. For example: "Known limit: the session uses the copy of this file and of the reviewer file that it loaded, which can be the branch's own version or an older one, not necessarily `main`'s. A branch that changes these safeguards can therefore be reviewed under its own rules; the user's go-ahead in step 9 is the last check." Also update the `specs/stage-1-checks.md:133` wording if the sentence changes meaning.
2. **"Agent file" is not defined. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:71` and `:74` (same lines in `.agents/subagents/code-reviewer.md`).
   - **Problem:** The new Blocking rule depends on the term "agent file". The term is not defined, so a reviewer must guess which folders count.
   - **Fix:** For example: "any file under `.claude/` or `.agents/` with a `name:` frontmatter line". Optionally match `code-reviewer` in any letter case too, to be consistent with Finding 1 of the earlier review.
3. **`CLAUDE.md` wording is shorter than the reviewer wording. Minor, optional.**
   - **Where:** `CLAUDE.md:41`.
   - **Problem:** The reviewer files say "folder and file names in any letter case". `CLAUDE.md` puts ", in any letter case" after the file names only, and it still lacks "at any depth" (this was already so on `main`).
   - **Note:** The reviewer applies its own wording, so this does not change the result.
   - **Fix (optional):** In `CLAUDE.md`, write "(any file under `.claude/` or `.agents/`, or any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth; folder and file names in any letter case)".

Claims 1, 2 and 4 are verified: both earlier Minor findings are fixed as suggested, the two table rows are accurate, and the two reviewer files keep identical bodies and identical `name:` and `description:` lines. Claim 3 fails. This run contradicts the sentence's mechanism, so Text Accuracy fails.

### Verdict

CHANGES REQUESTED
