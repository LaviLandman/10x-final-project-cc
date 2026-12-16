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

---

## Review 2

### Review Summary: docs/reviewer-text-only-mode

- **Reviewed commit:** 3e94cb3
- **Date:** 2026-12-16
- **Review type:** Full (the branch changes the reviewer instructions and `CLAUDE.md`, so it is reviewed under `main`'s version, which has no text-only mode)
- **TypeScript:** PASS
- **Production Build:** PASS
- **Zero-Dependency Adherence:** PASS
- **Responsive Layout (desktop, 768px and 375px):** PASS
- **Navigation Test (`tests/navigation-headed.sh`):** PASS (`RESULT: 145 passed, 0 failed`)
- **Router & Deep Links:** PASS
- **Edge Cases Tested:** PASS
- **Console Hygiene:** PASS
- **Text Accuracy (text-only review):** N/A (full review). The changed text was still checked against the repository (see Evidence) and is accurate.

### Evidence

- **Scope:**
  - `git branch --show-current` gives `docs/reviewer-text-only-mode`. HEAD is `3e94cb3`.
  - `git log --oneline main..HEAD` shows 3 commits: `3e94cb3`, `8eaac99` and `dc8a63b`.
  - `git diff --stat main...HEAD` shows 6 files, 225 insertions and 27 deletions.
  - `git diff --name-status --no-renames main...HEAD` shows:
    - `M` for `.agents/subagents/code-reviewer.md`, `.claude/agents/code-reviewer.md`, `CLAUDE.md`, `specs/stage-1-checks.md` and `specs/stage-1.md`;
    - `A` for `reviews/reviewer-text-only-mode-review.md`.
  - All six files are Markdown. I took the procedure from `git show main:.claude/agents/code-reviewer.md`, as the caller asked, so this is a full review.
  - No `src/` file changed, so step 6 (React code review) has no code to review.
- **TypeScript:** `npx tsc --noEmit` exits 0 with no output.
- **Production build:** `npm run build` exits 0 (`37 modules transformed`, `built in 64ms`). The build log contains no line matching `error` or `warn`. `git status --short` afterwards is empty.
- **Zero dependencies:**
  - `package.json` has `dependencies` `react` 19.3.1 and `react-dom` 19.3.1 only.
  - `devDependencies` are only `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite`.
  - Non-relative imports in `src/` are only `react` (17) and `react-dom/client` (1).
- **Dev server:**
  - I started it with `npx vite --port 3000 --strictPort` (no `--host`). curl returned `200`.
  - The log shows `Local: http://localhost:3000/` only.
  - I then ran `localStorage.clear()` and a reload in session `code-review`.
- **Responsive layout:**
  - I ran the three-part sideways check on all 7 routes at 1280x800, 768x1024 and 375x667. It printed `"none"` for all 21 runs.
  - The routes were `/`, `/posts/p1`, `/posts/p3`, `/profile/alex_ai`, `/profile/elena_dev`, `/profile/b_montgomery_wellington` and `/profile/sara_codes`. I skipped no route.
- **Touch targets at 375px:**
  - On `/posts/p1`, every visible control is at least 44x44. Examples: Back to Feed 141x44, Like 242x44, Submit comment 44x44, Reset mock data 44x44, profile link 44x44, reply textarea 209x44.
  - On `/`, the filter for controls under 44px returned `[]`.
- **Router:**
  - I clicked "View discussion with 2 comments", which opened `/posts/p1` ("Post by Alex Rivera"). I then clicked "Elena Rostova", which opened `/profile/elena_dev`.
  - Back went to `/posts/p1`, then `/`. Forward went to `/posts/p1`, then `/profile/elena_dev`. URL and heading matched at every step.
  - Deep links survive a reload:
    - `open` + `reload` of `/posts/p3` renders "Post by Dr. Bartholomew Montgomery-Wellington".
    - `open` + `reload` of `/profile/b_montgomery_wellington` renders the profile.
    - `/posts/does-not-exist` renders "Post Not Found".
- **Edge cases:**
  - The long-name heading at 375px is 309px wide, ends at x=342 of 375, and has `scrollWidth` = `clientWidth` = 309, so it wraps.
  - Elena's missing avatar renders `role="img"`, `aria-label="Elena Rostova avatar"` and the text `ER`.
  - `/profile/sara_codes` shows "No posts yet".
  - `/posts/p3` shows "No comments yet. Start the conversation!".
  - The `#Edge` filter shows 1 article.
  - The feed's empty-filter state exists in code (`src/pages/FeedPage.tsx:57`, "No pulses found"). No tag in the UI produces 0 posts, so I could not trigger it by clicking.
- **Navigation test:** `HEADED=0 tests/navigation-headed.sh` exits 0 with `RESULT: 145 passed, 0 failed` and no `FAIL` lines.
- **Console:**
  - `console` shows only `[debug] [vite] connecting...` / `[vite] connected.` and the `[info]` React DevTools download banner. I ignored these as allowed.
  - There are 0 `error` and 0 `warn` lines, and `errors` is empty.
- **Cleanup:**
  - `agent-browser --session code-review close` printed `Browser closed`.
  - I stopped the dev server by its pid. `lsof -iTCP:3000 -sTCP:LISTEN` then exits 1, so nothing is listening.
- **Review 1 findings, re-checked:**
  1. **Fixed.**
     - `--no-renames` is in step 1 (`.claude/agents/code-reviewer.md:22`) and in the text-only section (`:50`).
     - I repeated the test in a throwaway repo in the scratchpad, then deleted it (`ls` afterwards: "No such file or directory"). I renamed `src/main.tsx` to `src/main.md`.
     - The default `--name-only` listed only `src/main.md`. `--no-renames` listed `src/main.md` and `src/main.tsx`.
     - The non-`.md` entry `src/main.tsx` forces the Full bullet. That bullet names "the old name of a file renamed to `.md`".
  2. **Fixed.**
     - The step 1 "Rule change" bullet applies `main`'s version when the list includes either reviewer file or `CLAUDE.md`. The Scope bullet says the same.
     - The new `## Rule change check` lists: removed, narrowed or optional checks; checks moved to text-only; frontmatter (`name`, `description`, `tools`); and the `CLAUDE.md` workflow steps.
     - It says "A `tools:` line that grants edit or write tools is Blocking."
  3. **Fixed.** `specs/stage-1.md:162` now adds "(for a branch that changes only Markdown files, a text-only review instead; see `.claude/agents/code-reviewer.md`)".
  4. **Fixed.** The Run results bullet has 4 sub-bullets:
     - (a) A result is reused only for the same commit, or for one whose `git diff <that commit> HEAD -- src tests index.html package.json package-lock.json vite.config.ts` is empty.
     - (b) A result that cannot be repeated is accepted only when an earlier review or `git reflog` records it.
     - (c) It names the exact commands: `npm run build`, then a background `npx vite preview --port 4173 --strictPort` with a pid file, then `kill`. `npx vite preview --help` lists `--port` and `--strictPort`. `vite.config.ts` sets no `preview.host`.
     - (d) The result goes on the matching summary line instead of `SKIPPED`.
  5. **Fixed.** Both step 1 (Text-only bullet) and the Scope bullet carry "except to repeat a run the changed lines report; see **Run results**".
  6. **Fixed.** All 8 check lines in the template end in `/ SKIPPED (text-only change)`.
  7. **Fixed.**
     - The Rules bullet says "The one exception is `git ls-remote origin`, read-only".
     - The Facts bullet allows "read-only local commands ... with `git ls-remote origin` for what GitHub holds".
     - I made no remote call in this review.
  8. **Fixed.** Step 1 says "**Empty list:** there is nothing to review. Say so and return `CHANGES REQUESTED`." In the throwaway repo, an empty branch listed 0 files.
  9. **Fixed.** `CLAUDE.md:41` says "skips the type check, build, dependency, browser and navigation checks".
- **The two reviewer files:**
  - `diff` of the full files differs only on line 4: `tools: Read, Grep, Glob, Bash` against `tools: ["read", "bash"]`. That is the same difference as on `main`.
  - The bodies below the frontmatter are identical (exit 0). The `name:` and `description:` lines are identical (exit 0).
- **Paths, commands and anchors:**
  - `#text-only-review` matches `## Text-only review` (line 48). `#rule-change-check` matches `## Rule change check` (line 66).
  - These files exist: `tests/navigation-headed.sh`, `index.html`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `.gitignore`, `reviews/github-row-wording-review.md` and `reviews/reviewer-text-only-mode-review.md`.
  - The `specs/stage-1-checks.md` row for `docs/github-row-wording` still matches its review file, as verified in Review 1.
- **Text hygiene:**
  - The 98 added lines outside `reviews/` have 0 em dashes, 0 non-ASCII lines, 0 home paths and 0 email addresses.
  - The new review file also has 0 em dashes, 0 non-ASCII and 0 emails. Its single `/Users/` match (line 58) is the list of search patterns, not a path.
- **Read-only:** I edited no repository file. `git status --short` is empty.

### Findings & Feedback

#### Rule changes

- **Checks moved to a text-only review.** For a branch whose `--no-renames` list is only lowercase `.md` files, the reviewer now skips the type check, build, dependency check, browser checks, navigation test and console check. A reported run is still repeated.
  - This narrowing is stated openly in commit `dc8a63b` ("skips the type check, build, dependency, browser and navigation checks") and in `CLAUDE.md:41`, so it is not Blocking.
  - It does not apply to changes to the review rules themselves: those still get `main`'s rules plus the rule change check.
- **Tightened checks.**
  - An empty diff is now `CHANGES REQUESTED`.
  - Renames are listed on both sides.
  - Rule changes are reviewed under `main`'s version.
  - The output template gains a "Review type" line and a "Text Accuracy" line.
- **Loosened reviewer rule.** `git ls-remote origin` is now allowed as the one outside call. `main` has no `ls-remote` at all (grep exit 1). This is stated openly in commit `3e94cb3` ("allows only the read-only git ls-remote call"), and it is read-only.
- **Frontmatter.**
  - `description:` changed in both files, identically: it adds "When a branch changes only Markdown (.md) files, it does a shorter text-only review instead."
  - `name:` is unchanged. `tools:` is unchanged in both files, and neither grants edit or write tools.
- **`CLAUDE.md` workflow.** Only step 6 changed. It now describes the text-only review and the rule-change review. Steps 1 to 5 and 7 to 10, and the "never merged without ... `APPROVED`" line, are unchanged.

#### Other findings

1. **The rule-change guard depends on the file it protects. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:14` and `:23`, `CLAUDE.md:41`.
   - **Problem:** The reviewer subagent is loaded from the branch's working tree. A future branch that deletes the "Rule change" bullet would be reviewed by a reviewer that no longer has it. This review used `main`'s rules only because the caller asked for it.
   - **Fix:** In `CLAUDE.md` step 6, make it the dispatcher's job. For example: "When the branch changes the reviewer files or `CLAUDE.md`, tell the reviewer to take its procedure from `git show main:.claude/agents/code-reviewer.md`."
2. **The rule-change trigger names exact paths only. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:23` and `:68`.
   - **Problem:** A new Markdown file that also acts as instructions would get a plain text-only review without the rule change check. Examples are another `.claude/agents/*.md` with `name: code-reviewer`, `.claude/CLAUDE.md`, a nested `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md`.
   - Today `git ls-files '*.md'` outside `specs/` and `reviews/` lists only the two reviewer files, `CLAUDE.md` and `README.md`, so nothing is affected yet.
   - **Fix:** Widen the trigger to "any file under `.claude/` or `.agents/`, and any file named `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md` at any depth".
3. **The Run results pathspec leaves out `tsconfig.json`. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:54` (same line in `.agents/subagents/code-reviewer.md`).
   - **Problem:** `git diff <that commit> HEAD -- src tests index.html package.json package-lock.json vite.config.ts` does not include `tsconfig.json`. That file changes the type check and build result. An earlier review's tsc or build result could be reused after a `tsconfig.json` change on `main`.
   - **Fix:** Add `tsconfig*.json` to the pathspec.
4. **No port check after stopping the preview server. Minor.**
   - **Where:** `.claude/agents/code-reviewer.md:55`.
   - **Problem:** The preview repeat stops the server with `kill`, but unlike step 5's cleanup it does not confirm that port 4173 is free.
   - **Fix:** Add "Confirm nothing is still listening on port 4173."

None of these blocks the merge. All 9 Review 1 findings are fixed, every checklist item passes, and the weakening is stated openly.

### Verdict

APPROVED
