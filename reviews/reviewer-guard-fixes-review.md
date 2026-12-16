# Code Review: docs/reviewer-guard-fixes

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/reviewer-guard-fixes

- **Reviewed commit:** f66fcd2
- **Date:** 2026-12-16
- **Review type:** Text-only (only Markdown files changed). The branch changes the reviewer files and `CLAUDE.md`, so I took the procedure and the review type from `main`'s version (`git show main:.claude/agents/code-reviewer.md`) and also did its rule change check.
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
  - `git branch --show-current` gives `docs/reviewer-guard-fixes`.
  - `git log --oneline main..HEAD` gives one commit: `f66fcd2`. The merge base is `67bac6e`, which is `main`.
  - `git diff --stat main...HEAD` shows 4 files, 15 insertions and 14 deletions.
  - `git diff --name-only --no-renames main...HEAD` lists:
    - `.agents/subagents/code-reviewer.md`
    - `.claude/agents/code-reviewer.md`
    - `CLAUDE.md`
    - `specs/stage-1-checks.md`
  - The list is not empty. It includes both reviewer files and `CLAUDE.md`, so `main`'s "Rule change" bullet applies.
  - All four files end in lowercase `.md`, so `main`'s rules choose a text-only review.
- **Run results:** The changed lines report no run result (no test totals, builds or browser output). The table row reports review verdicts, and I checked those against `reviews/`. So I started no dev server, preview server or browser. `lsof -iTCP:3000 -sTCP:LISTEN` and `lsof -iTCP:4173 -sTCP:LISTEN` both exit 1.
- **Fix 1: the guard depends on the file it protects (Review 2, Finding 1):**
  - `CLAUDE.md:41` now says: "when you dispatch that review, tell the reviewer to take its procedure from `git show main:.claude/agents/code-reviewer.md` and to do its rule change check."
  - Both reviewer files (line 25) add: "`CLAUDE.md` tells the agent that dispatches the review to ask for this; follow this bullet even if the request does not."
  - This is the fix Review 2 suggested. The dispatch for this review followed it.
- **Fix 2: the trigger names exact paths only (Review 2, Finding 2):**
  - Step 1 (line 25) and the Rule change check (line 68) now cover "any file under `.claude/` or `.agents/` ..., or any file named `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth". This is the wording Review 2 suggested.
  - The Scope bullet (line 14) now points to step 1. `CLAUDE.md:41` names the same set.
  - The Rule change check adds "a new file counts as new in full". The frontmatter bullet now also covers "any other agent file".
  - Renames are covered: with `--no-renames`, a file moved out of `.claude/` is still listed by its old path.
- **Fix 3: the pathspec leaves out `tsconfig.json` (Review 2, Finding 3):**
  - Line 54 now ends `vite.config.ts 'tsconfig*.json'` in both files.
  - In this repo, `git ls-files 'tsconfig*.json'` gives `tsconfig.json`. `git diff --stat <root commit> HEAD -- 'tsconfig*.json'` shows `tsconfig.json | 20 +++`, so the quoted pathspec matches the real file.
  - `git diff HEAD~1 HEAD -- 'tsconfig*.json'` exits 0 with 0 lines (this commit does not touch it).
  - The full new command, `git diff 3e94cb3 HEAD -- src tests index.html package.json package-lock.json vite.config.ts 'tsconfig*.json'`, gives 0 lines.
  - I also tested it in a throwaway repo in the scratchpad, then deleted the repo (`ls` afterwards: "No such file or directory"):
    - A change to `tsconfig.json` is listed by the new pathspec. The old pathspec lists 0 files.
    - A change to `tsconfig.node.json` is listed.
    - Deleting `tsconfig.node.json` is still listed when the pattern is quoted, in both bash and zsh.
    - Unquoted in bash, the shell expands it to `tsconfig.json` only, and the deletion is missed (empty output). So the quotes in the rule are needed and correct.
    - A docs-only commit gives 0 lines, as expected.
- **Fix 4: no port check after stopping the preview (Review 2, Finding 4):** Line 55 now adds "; then confirm nothing is still listening on port 4173." after the `kill`. This matches step 5's cleanup wording for port 3000.
- **Table row for `docs/reviewer-text-only-mode` (`specs/stage-1-checks.md:132`), checked against `reviews/reviewer-text-only-mode-review.md`:**
  - The file has 2 reviews.
  - Review 1 is `CHANGES REQUESTED`. Its findings 1 to 3 are Blocking and findings 4 to 9 are Minor (9 is "Minor, optional"): 3 Blocking and 6 Minor.
  - Review 2 re-checks all 9 and marks each one "Fixed". It says "All 9 Review 1 findings are fixed".
  - Review 2's type line says "Full". It has 4 numbered Minor findings, and its verdict is `APPROVED` (line 274).
  - "fixed in `docs/reviewer-guard-fixes`" is correct: this review confirms each of the 4 fixes above.
  - The final verdict `APPROVED` matches.
- **New row for this branch (`specs/stage-1-checks.md:133`):**
  - It links to `../reviews/reviewer-guard-fixes-review.md`. That file does not exist yet, which `main`'s Links rule allows.
  - The name follows `<branch-name-without-prefix>-review.md`.
  - The description "rule change check for every instruction file" matches the diff.
- **Links and anchors:**
  - `reviews/reviewer-text-only-mode-review.md` exists.
  - `#rule-change-check` matches `## Rule change check` (line 66).
  - `#text-only-review` matches `## Text-only review` (line 48).
- **Commands in the changed lines:** `git show main:.claude/agents/code-reviewer.md` runs (I used it for this review). The `npx vite preview` command is unchanged from `main`. No `package.json` script is named in the changed lines.
- **The two reviewer files:**
  - `diff` of the full files differs only on line 4: `tools: Read, Grep, Glob, Bash` against `tools: ["read", "bash"]`.
  - The bodies below the frontmatter are identical (exit 0).
  - The `name:` and `description:` lines are identical (exit 0).
  - Lines 1 to 6 of each file are identical to `main` (exit 0 for both), so the frontmatter is unchanged.
- **Consistency (`git grep` outside `reviews/`):**
  - `specs/stage-1.md:162` stays accurate.
  - `README.md:14,20,21` stay accurate.
  - The Consistency bullet (line 61) still names only the two reviewer files. That is correct, because it is about keeping their bodies identical.
  - No stale "reviewer instructions or `CLAUDE.md`" trigger wording is left.
  - The commit message lists the same 4 fixes as the diff.
- **Text hygiene:**
  - The 15 added lines have 0 em dashes, 0 lines with non-ASCII bytes, 0 home paths (`/Users/`, `~/`, `$HOME`), 0 email addresses and 0 secret keywords.
  - The 4 changed files have 0 em dashes in total.
  - The commit message has 0 non-ASCII lines.
- **Read-only:**
  - `git status --short` is empty.
  - The only remote call was `git ls-remote origin`, read-only. It returned `67bac6e` for `HEAD` and `refs/heads/main`, the same as local `main`. The branch is not on GitHub.
  - I pushed nothing.

### Findings & Feedback

#### Rule changes

- **Removed, narrowed or optional checks:** none.
  - `CLAUDE.md:41` used to say a rule-changing branch is reviewed under "`main`'s version of them" (the reviewer instructions or `CLAUDE.md`). It now says "`main`'s version of the reviewer instructions". This matches what `main`'s reviewer file already said ("`main`'s version of these instructions"). No check is lost, because `CLAUDE.md` workflow changes are still listed under the rule change check. "The review lists every check the branch removes or narrows" is kept.
- **Tightened checks:**
  - The rule-change trigger now covers any file under `.claude/` or `.agents/` and any `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth.
  - A new instruction file counts as new in full.
  - Frontmatter changes in any other agent file are listed.
  - The reviewer must use `main`'s rules even if the request does not ask for it.
  - Earlier run results are reused only if `tsconfig*.json` is also unchanged.
  - Port 4173 must be confirmed free after a preview repeat.
- **Frontmatter:** unchanged in both reviewer files. `name:` and `description:` are identical in the two files. Neither `tools:` line grants edit or write tools.
- **`CLAUDE.md` workflow:** only step 6 changed (1 insertion, 1 deletion). It now widens the trigger and makes the dispatcher ask for `main`'s reviewer rules. Steps 1 to 5 and 7 to 10, and the "never merged without ... `APPROVED`" line, are unchanged.
- No weakening, so nothing here is Blocking.

#### Other findings

1. **The file-name trigger is case-sensitive, but this file system is not. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:25` and `:68` (same lines in `.agents/subagents/code-reviewer.md`), `CLAUDE.md:41`.
   - **Problem:** On this machine, `ls claude.md` in the repo root finds `CLAUDE.md`, so the file system ignores letter case. A file committed as `src/claude.md` or `agents.md` would be opened under the name `CLAUDE.md` or `AGENTS.md`. A strict reading of "any file named `CLAUDE.md`" would not trigger the rule change check for it. The same branch would still get a text-only review, because the name ends in lowercase `.md`. No such file exists today: `git ls-files` matches only `CLAUDE.md`.
   - **Fix:** Write "any file named `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` in any letter case, at any depth".
2. **The frontmatter bullet is now ambiguous, and a second `code-reviewer` agent is only listed. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:71` (same line in `.agents/subagents/code-reviewer.md`).
   - **Problem:** The bullet now says "in either reviewer file or in any other agent file. The two files may differ only in their `tools:` line". After "any other agent file", it is unclear which files "the two files" means.
   - **Problem:** A new agent file under `.claude/agents/` with `name: code-reviewer` could replace the real reviewer. Under this rule, it is listed but not called Blocking. It would be Blocking only as an unstated weakening, and only if the reviewer sees it as one.
   - **Fix:** Write "The two reviewer files may differ only in ...". Add: "Any other agent file whose `name:` is `code-reviewer` is Blocking."
3. **The dispatcher's instruction also lives on the branch. Minor, optional.**
   - **Where:** `CLAUDE.md:41`.
   - **Problem:** Fix 1 answers Review 2's Finding 1 as suggested. But a future branch that changes both `CLAUDE.md` step 6 and the reviewer's Rule change bullet could still be reviewed under its own rules. That happens if the dispatching session reads `CLAUDE.md` from that branch.
   - **Fix (optional):** In step 6, add: "check this step against `git show main:CLAUDE.md` before you dispatch." Otherwise, accept this as a known limit and say so in the file.

Each of the 4 Review 2 findings is fixed as suggested. The quoted pathspec works in git. Both table rows are accurate, and the two reviewer files keep identical bodies and identical `name:` and `description:` lines. The added text is clean. None of the findings above blocks the merge.

### Verdict

APPROVED
