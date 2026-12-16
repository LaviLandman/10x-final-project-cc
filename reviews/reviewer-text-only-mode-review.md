# Code Review: docs/reviewer-text-only-mode

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/reviewer-text-only-mode

- **Reviewed commit:** dc8a63b
- **Date:** 2026-12-16
- **Review type:** Text-only (only Markdown files changed)
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Zero-Dependency Adherence:** SKIPPED (text-only change)
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** FAIL (`specs/stage-1.md:162` is now stale, see Finding 3)

### Evidence

- **Scope:**
  - `git branch --show-current` gives `docs/reviewer-text-only-mode`.
  - `git log --oneline main..HEAD` gives one commit, `dc8a63b`.
  - `git diff --stat main...HEAD` shows 4 files, 41 insertions and 8 deletions.
  - `git diff --name-only main...HEAD` lists `.agents/subagents/code-reviewer.md`, `.claude/agents/code-reviewer.md`, `CLAUDE.md` and `specs/stage-1-checks.md`. All four end in `.md`.
  - `git diff --name-status -M main...HEAD` shows `M` for all four: no renames and no deletions.
  - I followed the branch's own "Text-only review" section. The changed lines report no new run result, so I started no dev server and no browser.
- **Rename and deletion behaviour of the prescribed command (throwaway repo in the scratchpad, since deleted):**
  - I renamed `src/main.tsx` to `src/main.md` on a branch. `git diff --name-only main...HEAD` printed only `src/main.md`.
  - `git diff --name-only --no-renames` printed both `src/main.md` and `src/main.tsx`.
  - `--name-status` printed `R100 src/main.tsx src/main.md`.
  - A plain deletion of `src/main.tsx` was listed as `src/main.tsx`, so a deletion does trigger a full review.
- **Markdown that is imported or executed:**
  - `git grep -lnE '\.md' -- '*.sh' '*.ts' '*.tsx' '*.json' '*.html'` matched only `src/context/AppContext.tsx:135`, and that match is a code comment. No app, test or config file imports or reads a `.md` file today.
  - The only Markdown files that act as instructions are `.claude/agents/code-reviewer.md`, `.agents/subagents/code-reviewer.md` and `CLAUDE.md`. `git ls-files .claude .agents` lists just the two reviewer files.
- **The two reviewer files:**
  - `diff` of the full files shows only line 4: `tools: Read, Grep, Glob, Bash` versus `tools: ["read", "bash"]`. That is the same as on `main`.
  - The bodies below the frontmatter are identical (body `diff` exit 0).
  - The `description:` lines are identical (exit 0), so the change to them is the same in both.
- **Facts in the added lines:**
  - Every path named in step 1 and in the Facts bullet exists: `tests/navigation-headed.sh`, `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `.gitignore`.
  - `package.json` has the scripts `dev`, `typecheck`, `build` and `preview`, so `npm run preview` is valid. No script uses `--host`.
  - The example "145 passed" is a real recorded total: `RESULT: 145 passed, 0 failed` appears 8 times in tracked files.
  - The anchor `#text-only-review` matches the heading `## Text-only review`.
- **Review table row for `docs/github-row-wording` (`specs/stage-1-checks.md:131`):**
  - The row says "1 (text-only review, approved with 2 optional minor findings, not changed) | APPROVED".
  - `reviews/github-row-wording-review.md` has one review ("Review 1"). Its review type is text-only. It has two numbered Minor findings, both marked optional, plus a note that is not a defect. Its verdict is `APPROVED`.
  - "not changed" holds: line 109 still reads "`docs/stage-1-github-check` was pushed next (`941f9b2`)", and this branch does not touch line 109.
  - The new row (line 132) links to `reviews/reviewer-text-only-mode-review.md`. That file does not exist yet. The new rule allows this, and workflow step 7 creates it.
- **Consistency (grep of tracked files outside `reviews/`):**
  - `specs/stage-1.md:162` still says: "Before merging, the `code-reviewer` subagent reviews `git diff main...HEAD`, runs the type check, build, and browser checks". That is no longer true for a Markdown-only branch.
  - `README.md:14` and `specs/stage-1-checks.md:107` stay accurate.
- **Text hygiene of the 41 added lines (from `git diff -U0`):** 0 em dashes, 0 lines with non-ASCII bytes, 0 home paths (`/Users/`, `~/`, `$HOME`) and 0 email addresses.
- **Read-only:**
  - `git status --short` is empty.
  - I made no push, fetch or remote call. I did not need `git ls-remote`.
  - `lsof -iTCP:3000 -sTCP:LISTEN` exits 1, so nothing is listening on port 3000.

### Findings & Feedback

1. **Rename to `.md` gets a text-only review. Blocking.**
   - **Where:** `.claude/agents/code-reviewer.md:14`, `:23` and `:46` (same lines in `.agents/subagents/code-reviewer.md`).
   - **Problem:** The rule's goal (line 14) is a full review "when any changed file is not a Markdown file". The command it uses, `git diff --name-only main...HEAD`, detects renames by default and prints only the new path.
   - **Proof:** Renaming `src/main.tsx` to `src/main.md` was listed as `src/main.md` only. Under this rule that branch gets a text-only review, but it breaks the app. Renaming `tests/navigation-headed.sh` to `.md` would quietly disable the navigation test the same way.
   - **Fix:** Use `git diff --name-only --no-renames main...HEAD` in step 1, the Scope bullet and the text-only section. A rename then lists both its old and new path, and any path not ending in `.md` (including the old side of a rename) forces a full review.
   - **What is already safe:** Deletions are listed. Files without an extension and `.MD` files do not end in `.md`, so they already fall to a full review.

2. **A change to the review rules is reviewed under the changed rules. Blocking.**
   - **Where:** `.claude/agents/code-reviewer.md:46-55` (same lines in `.agents/subagents/code-reviewer.md`).
   - **Problem:** The two reviewer files and `CLAUDE.md` are Markdown, but they act as instructions. A branch that edits them always gets a text-only review. The reviewer then follows the branch's version, as this review did.
   - **What the checks miss:** The text-only checks cover facts, links, commands and hygiene, not whether a check was removed or narrowed. For example, a branch that widened the text-only trigger, or dropped the 44px or console check, could pass on accurate wording alone.
   - **Frontmatter gap:** The Consistency bullet compares only the bodies below the frontmatter. A change to `tools:` (for example adding write tools) in one file is not flagged.
   - **Fix:** Add a bullet along these lines: "If the diff changes `.claude/agents/code-reviewer.md`, `.agents/subagents/code-reviewer.md` or the workflow in `CLAUDE.md`, take the review type and the checks from `main`'s version (`git show main:.claude/agents/code-reviewer.md`). List every check that is removed, narrowed or made optional, and every frontmatter change (`name`, `description`, `tools`), under a 'Rule changes' heading in the Findings. A weakening that the commit message and `CLAUDE.md` do not state is Blocking."
   - **This branch under that test:** It does narrow the checks for Markdown-only branches. It states this openly in `CLAUDE.md:41` and in the commit subject, so the narrowing itself is not the defect. The defect is that the rule has no guard for the next change of this kind.

3. **`specs/stage-1.md:162` is stale. Blocking (Text Accuracy, Consistency).**
   - **Problem:** The Stage 1 workflow spec says the reviewer "runs the type check, build, and browser checks" before every merge. After this branch, that is false for Markdown-only branches. `CLAUDE.md` says "Keep the specs in `specs/` in line with what you build", and this branch's own Consistency bullet requires such stale text to be fixed.
   - **Fix:** Add to that line: "(for a branch that changes only Markdown files, a text-only review instead; see `.claude/agents/code-reviewer.md`)".

4. **Unclear handling of run results. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:48` (Facts bullet).
   - **Problem:** The rule to repeat a reported run leaves four gaps:
     - (a) "not already in an earlier review" should say "for the same commit". An earlier review's total for another commit does not prove a claim about the current one.
     - (b) Some results cannot be repeated, for example what `ls-remote` returned at the time of a past push, or a clone of an old commit. Say these may be accepted only when an earlier review or `git reflog` records them. Otherwise they are a FAIL as a claim beyond the evidence.
     - (c) "the way the full review does (dev server or `npm run preview` ...)": the full review has no `npm run preview` procedure. Name the exact commands, for example `npm run build && npx vite preview --port 4173 --strictPort` in the background with a pid file, then kill it.
     - (d) Say which summary line gets the repeated result. For example, the Navigation Test line gets PASS/FAIL with its `RESULT:` line instead of SKIPPED.
   - **What is already clear:** A repeated run that disagrees with the text is a wrong fact, so it is a FAIL on Text Accuracy.

5. **Step 1 omits the repeat-run exception. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:23` and `:14`.
   - **Problem:** Step 1 says "skip steps 2 to 6" with no exception, and the Scope bullet says the same. The text-only section and `CLAUDE.md:41` both allow repeating a reported run, so the four places do not fully agree.
   - **Fix:** Add "(except to repeat a run the changed lines report; see Text-only review)" in both places.

6. **Output format has no SKIPPED option. Minor.**
   - **Where:** Output Format section of both reviewer files.
   - **Problem:** The eight check lines offer only `PASS / FAIL`. The text-only section and the Evidence placeholder say to write `SKIPPED (text-only change)` there.
   - **Fix:** Add `/ SKIPPED (text-only change)` to those eight lines, so the template matches the rule.

7. **`git ls-remote` conflicts with "no external services". Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:48`.
   - **Problem:** The Facts bullet lists `git ls-remote` as an approved read-only command. That command contacts GitHub, and the Rules section says "do not call external services".
   - **Fix:** State that `git ls-remote origin` is the one allowed read-only remote call.

8. **Empty diff counts as text-only. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:23`.
   - **Problem:** An empty `git diff --name-only` output passes "every file in it ends in `.md`" because there are no files to fail it.
   - **Fix:** Say that an empty diff has nothing to review: report it and do not return `APPROVED`.

9. **`CLAUDE.md` step 6 lists too few skipped checks. Minor, optional.**
   - **Where:** `CLAUDE.md:41`.
   - **Problem:** It says the text-only review "skips the build and browser checks". It also skips the type check, the dependency check and the navigation test.
   - **Fix:** Write "skips the type check, build, dependency, browser and navigation checks".

The other checks passed:
- The two reviewer bodies are identical.
- The `description:` change is the same in both files.
- The `docs/github-row-wording` row matches its review file.
- The added lines are clean.

### Verdict

CHANGES REQUESTED
