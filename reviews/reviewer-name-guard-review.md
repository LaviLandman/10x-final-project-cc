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

---

## Review 2

### Review Summary: docs/reviewer-name-guard

- **Reviewed commit:** a13542e
- **Date:** 2026-12-16
- **Review type:** Text-only (only Markdown files changed). The branch changes both reviewer files and `CLAUDE.md`. I took the procedure and the review type from `main`'s version (`git show main:.claude/agents/code-reviewer.md`) and also did its rule change check.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Zero-Dependency Adherence:** SKIPPED (text-only change)
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** PASS

### Evidence

- **Scope:**
  - `git branch --show-current` gives `docs/reviewer-name-guard`.
  - `git log --oneline main..HEAD` gives 3 commits: `a13542e`, `e8fd896` and `5302a32`.
  - The merge base is `30debd2`, which is `main`.
  - `git diff --stat main...HEAD` shows 5 files, 134 insertions and 10 deletions.
  - `git diff --name-only --no-renames main...HEAD` lists:
    - `.agents/subagents/code-reviewer.md`
    - `.claude/agents/code-reviewer.md`
    - `CLAUDE.md`
    - `reviews/reviewer-name-guard-review.md`
    - `specs/stage-1-checks.md`
  - The list is not empty and includes instruction files, so `main`'s "Rule change" bullet applies.
  - All five names end in lowercase `.md`, so `main`'s rules choose a text-only review.
- **Run results:** the changed lines report no build, test or browser result, so I started no server or browser. `lsof -iTCP:3000 -sTCP:LISTEN` and `lsof -iTCP:4173 -sTCP:LISTEN` both exit 1.
- **Review 1, Finding 1 (Blocking, the "Known limit" sentence): FIXED.**
  - `CLAUDE.md:41` now reads: "Known limit: the session works from the copies of this file and of the reviewer file that it loaded, which can be the branch's own version or an older one, not necessarily `main`'s. A branch that changes these safeguards can therefore be reviewed under its own rules; the user's go-ahead in step 9 is the last check."
  - The text is Review 1's suggested fix, with "uses the copy" changed to "works from the copies".
  - The sentence no longer claims a mechanism. It states only what can happen, and this run shows both cases it names:
    - **Reviewer file:** the reviewer instructions I was given match `5302a32`, the branch's own first commit. They match neither `main` nor HEAD.
      - At `5302a32`, line 71 is "in either reviewer file or in any other agent file. The two reviewer files may differ only ...", without the definition that `a13542e` adds.
      - At `5302a32`, line 74 is "... whose `name:` is `code-reviewer` is Blocking.", without "(in any letter case)".
      - My loaded copy has the same text.
    - **`CLAUDE.md`:** the copy I was given matches `main`, an older version than the branch's.
      - `git show main:CLAUDE.md | sed -n 41p | grep -c "Known limit"` gives `0`.
      - Its trigger list ends at "`AGENTS.md`)", and my loaded copy ends the same way.
    - So the loaded copies were neither `main`'s reviewer file nor the checked-out HEAD. "Not necessarily `main`'s" holds.
    - "Can be reviewed under its own rules" is a possibility, and this run shows it can happen. I followed `main`'s procedure because the dispatch request asked for it. `main`'s procedure differs from my loaded copy only in the two tightening additions.
  - The commit message says the same: "It says the session works from the copies it loaded, which may not be main's."
- **Review 1, Finding 2 (Minor, "agent file" not defined): FIXED.**
  - Line 71 of both reviewer files now reads "or in any other agent file (any file under `.claude/` or `.agents/` with a `name:` frontmatter line)".
  - Line 74 now ends "whose `name:` is `code-reviewer` (in any letter case) is Blocking."
  - The same section's first paragraph says folder names match in any letter case, so the definition covers `.Claude/` too.
- **Review 1, Finding 3 (Minor, `CLAUDE.md` wording): FIXED.**
  - `CLAUDE.md:41` trigger now reads "or any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth; folder and file names in any letter case".
  - This matches the reviewer files at lines 25 and 68.
- **The two reviewer files:**
  - `diff` of the full files differs only on line 4: `tools: Read, Grep, Glob, Bash` against `tools: ["read", "bash"]`.
  - `diff <(tail -n +6 A) <(tail -n +6 B)` exits 0, so the bodies are identical.
  - The `name:` and `description:` lines are identical (exit 0).
  - The first 6 lines of each file match `main` (exit 0 for both). Both files have 116 lines.
- **Agent files:**
  - The instruction files in `git ls-files`, matched in any letter case, are the two reviewer files and `CLAUDE.md`.
  - Only the two reviewer files have a `name:` line.
  - `grep -l -i '^name: *code-reviewer'` lists only those two, so no second `code-reviewer` agent exists.
- **`specs/stage-1-checks.md` rows:**
  - **Line 133** reads "1 (text-only review, approved with 3 minor findings: 2 fixed in `docs/reviewer-name-guard`, 1 recorded as a known limit in `CLAUDE.md` step 6) | APPROVED". This matches `reviews/reviewer-guard-fixes-review.md`:
    - It has 1 review, and its type line is "Text-only".
    - It has 3 findings: Minor, Minor, and "Minor, optional".
    - Its verdict is `APPROVED` (line 132).
    - Its Finding 1 (letter case) and Finding 2 (name guard) are fixed on this branch.
    - Its Finding 3 offered "accept this as a known limit and say so in the file", which `CLAUDE.md:41` now does.
  - **Line 134** links `../reviews/reviewer-name-guard-review.md`, which now exists. The description matches the diff. "see report" follows the pattern used before on `main`.
- **Review 1 report (`reviews/reviewer-name-guard-review.md`):** I spot-checked its facts against the repository.
  - `git diff --shortstat main...5302a32` gives "4 files changed, 11 insertions(+), 10 deletions(-)".
  - Both reviewer files at `5302a32` have 116 lines.
  - `git config core.ignorecase` gives `true`, and `ls claude.md` prints `claude.md`.
  - The `CLAUDE.md` workflow still has 10 numbered steps.
  - The `ls-remote` result recorded in that report matches what GitHub still holds now.
- **Links and anchors:**
  - All 6 link targets in the changed table lines exist under `reviews/`.
  - The review file has no Markdown links.
  - `#rule-change-check` matches line 66, and `#text-only-review` matches line 48.
- **Commands:** the only command in the changed lines is `git show main:.claude/agents/code-reviewer.md`, and it works (I used it). No `package.json` script is named.
- **Consistency** (`git grep` outside `reviews/`):
  - "letter case", "Known limit", "agent file" and "at any depth" appear only in the two reviewer files, `CLAUDE.md:41` and `specs/stage-1-checks.md:133-134`.
  - `README.md:14,20,21` stay accurate.
  - `specs/stage-1.md:159,162` stay accurate.
  - `specs/stage-1-checks.md:107` ("the 10 steps") stays accurate.
- **Text hygiene:**
  - The 119 added lines have 0 em dashes, 0 lines with non-ASCII bytes, 0 home paths and 0 email addresses.
  - The one secret-keyword hit is the phrase "0 secret keywords" in the Review 1 report, not a secret.
  - All 5 changed files have 0 em dashes and 0 non-ASCII lines.
  - The branch commit messages have 0 non-ASCII lines.
- **Read-only:**
  - `git status --short` is empty.
  - `git ls-remote origin` returned `30debd2` for `HEAD` and `refs/heads/main`, so the branch is not on GitHub.
  - I deleted my 2 temporary scratchpad files. I edited, committed and pushed nothing.

### Findings & Feedback

#### Rule changes

- **Removed, narrowed or optional checks:** none. Nothing moved from the full review to the text-only review. Across the whole branch:
  - The instruction folder and file names now match in any letter case: step 1 Rule change bullet, the Rule change check, and `CLAUDE.md` step 6.
  - "Agent file" is now defined as any file under `.claude/` or `.agents/` with a `name:` frontmatter line.
  - Any agent file other than the two reviewer files whose `name:` is `code-reviewer` (in any letter case) is now Blocking.
  - "The two files" became "The two reviewer files", which only makes the wording clearer.
- **Frontmatter:** unchanged in both reviewer files. The `name:` and `description:` lines are identical, and neither `tools:` line grants edit or write tools. No other agent file exists.
- **`CLAUDE.md` workflow:** only step 6 changed (1 line). The trigger is wider: "at any depth", and folder and file names in any letter case. The added "Known limit" sentence records a limit and removes no check. Steps 1 to 5 and 7 to 10, and the "never merged without ... `APPROVED`" line, are unchanged.
- There is no weakening, so nothing here is Blocking.

#### Other findings

None. All 3 Review 1 findings are fixed.

### Verdict

APPROVED
