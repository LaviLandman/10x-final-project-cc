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

---

## Review 2

### Review Summary: chore/reviewer-ui-polish-scope

- **Reviewed commit:** 1f5768a
- **Date:** 2026-12-24
- **Review type:** Text-only (only Markdown files changed). The branch changes instruction files, so I took the procedure from `main`'s reviewer file (`git show main:.claude/agents/code-reviewer.md`) and did the rule change check.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Dependency Rules & `npm audit`:** SKIPPED (text-only change)
- **API Tests (`npm run test:api`) & Contract:** SKIPPED (text-only change)
- **Security & Secrets Scan:** SKIPPED (text-only change). The text hygiene secrets checks and a masked scan of every credential-shaped match (tree and full history) were still run.
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** PASS

### Evidence

- **Context:**
  - Branch `chore/reviewer-ui-polish-scope`, HEAD `1f5768a`. `main` and the merge base are both `cd05e95`.
  - `git log --oneline main..HEAD` shows 3 commits: `208007f` (the reviewed change), `41e9d6c` (Review 1 report), `1f5768a` (fix for Review 1 finding 2).
  - `git diff --stat main...HEAD`: 5 files changed, 115 insertions, 5 deletions.
  - `git status --short` printed nothing, so the working tree is clean.
- **Review type:** `git diff --name-only --no-renames main...HEAD` printed:
  ```
  .claude/agents/code-reviewer.md
  CLAUDE.md
  README.md
  reviews/reviewer-ui-polish-scope-review.md
  specs/stage-2-checks.md
  ```
  - Every file ends in `.md`, so this is a text-only review.
  - `.claude/agents/code-reviewer.md` and `CLAUDE.md` are instruction files, so `main`'s reviewer file was the procedure. `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` differs on line 25 only, so the procedure is the same as the branch's apart from the spec list.
- **Request 5, rest of the branch unchanged since Review 1:**
  - `git diff 208007f 1f5768a --stat`: only `reviews/reviewer-ui-polish-scope-review.md` (106 insertions) and `specs/stage-2-checks.md` (4 insertions, 2 deletions).
  - `git show --stat 41e9d6c`: only the review file. `git show --stat 1f5768a`: only `specs/stage-2-checks.md`.
  - The changes to `.claude/agents/code-reviewer.md`, `CLAUDE.md` and `README.md` are therefore exactly the ones Review 1 checked at `208007f`.
- **Request 1, every credential-shaped match is covered:**
  - `git grep -nE 'postgresql://[^:@/ ]+:[^@ ]+@'` matches 5 lines: `reviews/api-comments-likes-review.md:99`, `reviews/api-posts-review.md:53`, `reviews/api-posts-review.md:108`, `reviews/reviewer-ui-polish-scope-review.md:61`, `reviews/spec-index-wording-review.md:66`.
  - Masked view (every letter and digit replaced by `x`): the first three are `xxxxxxxxxx://x:x@xxx.x.x.x:x`. The last two are `xxxxxxxxxx://xxxx:xxxxxxxx@`, followed by a quote or the end of the line, so there is no host.
  - Per-line classification with `grep -oE`/`grep -oF` (counts only, nothing printed):
    - The 3 listed lines each have `oneLetter127=1` (a one-letter user, a one-letter password, `127.0.0.1:1`) and `userPassword=0`.
    - The 2 new lines each have `userPassword=1` (literal `postgresql://user:password@`) and `oneLetter127=0`.
    - Each line has exactly 1 credential-shaped match. `api-comments-likes-review.md:99` has 2 scheme occurrences, but only 1 is credential-shaped.
  - Full history: `git log -p --all -S 'postgresql://'` gives 5 added or removed credential-shaped matches: `oneLetter127=3 userPassword=2 other=0`.
  - Every match is one of the two placeholders the section describes.
- **Request 2, cited line numbers:**
  - `reviews/spec-index-wording-review.md` line 66 and `reviews/reviewer-ui-polish-scope-review.md` line 61 are exactly the two `userPassword=1` lines above.
  - Line 61 of the Review 1 report is the bullet quoting `sed -n 66p ... | grep -cF '<pattern>'`, which is a reviewer quoting its own search pattern, as the section says.
- **Request 4, the lines 1f5768a adds:**
  - 4 added lines. `postgresql://` occurrences: `0`. The new paragraph says "the scheme" instead of writing it out.
  - Non-ASCII bytes (`LC_ALL=C grep -c $'[\x80-\xff]'`): `0`, so there are no em dashes. Home folder paths: `0`. Email addresses: `0`. The commit message has 0 non-ASCII bytes.
  - Lines added in `41e9d6c` (106): 4 scheme occurrences, which are the Review 1 report quoting its own scan. Only line 61 is credential-shaped, and it is covered above. Non-ASCII, home paths and emails: `0`.
  - `git grep -c 'postgresql://'` totals 57 on the branch and 53 on `main`. The difference of 4 is exactly the 4 occurrences in the new review file.
- **Secrets hygiene:**
  - `test -f .env`: exists. `git check-ignore .env`: prints `.env`.
  - `git ls-files | grep -iE '(^|/)\.env'`: only `.env.example`. `git log --all --oneline -- .env`: 0 lines.
- **Facts in the changed text:**
  - "After Stage 2" for the second placeholder was confirmed in Review 1 (line 64 of the report): the line dates to `7229e3c`, which descends from `cbf4ccb`, the 2026-12-22 merge of `chore/stage-2-checks`.
  - The commit message of `1f5768a` matches its diff: the placeholder rule is now general within `reviews/`, and the closing line reads "Any match not covered in this section would be a finding."
- **Links and commands:** the 1f5768a lines add no links and no commands. The paths they name (`reviews/spec-index-wording-review.md`, `reviews/reviewer-ui-polish-scope-review.md`) are tracked.
- **GitHub:** `git ls-remote origin` returns `cd05e95` for `main`, the same as local `main`. The branch is not on the remote.

### Findings & Feedback

**Rule changes**

The branch removes, narrows, makes optional or moves no reviewer check.

- `.claude/agents/code-reviewer.md`:
  - Unchanged since Review 1. Its 1 changed line (line 25) only adds `specs/ui-polish.md` to the specs to compare against.
  - Frontmatter is identical to `main`: `name: code-reviewer`, `tools: Read, Grep, Glob, Bash`. It grants no edit or write tool.
  - It is still the only agent file. The only tracked instruction files are `.claude/agents/code-reviewer.md` and `CLAUDE.md`.
- `CLAUDE.md`:
  - Unchanged since Review 1. Workflow step 3 adds `specs/ui-polish-checks.md` as a destination for check results and removes nothing.
  - Line 82 ("Where things are") is a wording update.
- `specs/stage-2-checks.md` "Known non-secret matches" (request 3). This is not an instruction file, but it was assessed here as asked:
  - **Before:** an exemption for one listed line (spec-index-wording-review.md:66).
  - **After:** a general exemption for any line in `reviews/` that quotes the scheme followed by exactly the words `user` and `password` with no host.
  - **Narrow:** it is limited to `reviews/` and to those two exact words. It does not cover any other user, password, host or folder.
  - **Closing rule kept:** "Any match not covered in this section would be a finding" still holds. It now sits after both placeholders, which fixes Review 1 finding 2.
  - **Reviewer rule still governs:** the reviewer file's own rule ("show no password (an example without a password is fine)") still decides. A checks file cannot relax it.
  - **Stated openly:** the commit message of `1f5768a` says the rule is now general.
  - **Not a weakening:** none beyond the exact two-word placeholder, so nothing is Blocking.

**Other findings**

1. **Minor:** `specs/stage-2-checks.md:81` names "with no host" when it describes the pattern. The condition at the end of the sentence restates only "as long as the user and the password are exactly those two words". A reader could take a `user:password@somehost` line as covered. Suggested fix (optional): end the sentence with "as long as the user and the password are exactly those two words and no host follows".
2. **Minor:** `specs/stage-2-checks.md:75` still says the scans "match one example with a user and password ... quoted in three places". With line 81 the section now covers two placeholders in five places. The section is accurate as a whole, because line 81 says "a second placeholder". Suggested fix (optional): change line 75 to say the scans match two placeholder forms, described below.
3. **Note (no action):** Review 1 finding 1 (the commit message wording of `208007f`) stays as it is, by the user's choice. It is a commit message, so it cannot change without rewriting history.

### Verdict

APPROVED

---

## Review 3

### Review Summary: chore/reviewer-ui-polish-scope

- **Reviewed commit:** 22d0df1
- **Date:** 2026-12-24
- **Review type:** Text-only (only Markdown files changed). The branch changes instruction files, so I took the procedure from `main`'s reviewer file (`git show main:.claude/agents/code-reviewer.md`) and did the rule change check.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Dependency Rules & `npm audit`:** SKIPPED (text-only change)
- **API Tests (`npm run test:api`) & Contract:** SKIPPED (text-only change)
- **Security & Secrets Scan:** SKIPPED (text-only change). I still ran the text hygiene secrets checks and a masked scan of every credential-shaped match, in the tree and in the full history.
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text Accuracy (text-only review):** PASS

### Evidence

- **Context:**
  - Branch `chore/reviewer-ui-polish-scope`. HEAD is `22d0df1`. `main` and the merge base are both `cd05e95`.
  - `git log --oneline main..HEAD` shows 5 commits: `208007f`, `41e9d6c`, `1f5768a`, `0185a1a`, `22d0df1`.
  - `git diff --stat main...HEAD`: 5 files changed, 216 insertions, 6 deletions.
  - `git status --short` printed nothing, so the working tree is clean.
- **Review type:** `git diff --name-only --no-renames main...HEAD` printed:
  ```
  .claude/agents/code-reviewer.md
  CLAUDE.md
  README.md
  reviews/reviewer-ui-polish-scope-review.md
  specs/stage-2-checks.md
  ```
  - Every file ends in `.md`, so this is a text-only review.
  - `.claude/agents/code-reviewer.md` and `CLAUDE.md` are instruction files, so `main`'s reviewer file was the procedure.
  - `git show main:.claude/agents/code-reviewer.md | diff - .claude/agents/code-reviewer.md` differs on line 25 only.
- **Request 5, what changed since Review 2:**
  - `git log --oneline 1f5768a..HEAD` shows only `0185a1a` (Review 2 report) and `22d0df1`.
  - `git diff --stat 1f5768a HEAD` shows only 2 files:
    - `reviews/reviewer-ui-polish-scope-review.md`: 100 insertions.
    - `specs/stage-2-checks.md`: 2 insertions, 2 deletions.
  - `git show --stat 0185a1a` lists only the review file.
  - `git diff --quiet 208007f HEAD -- .claude/agents/code-reviewer.md CLAUDE.md README.md` exited `0`, and `git log 208007f..HEAD` on those paths lists 0 commits. All three files are unchanged since `208007f`.
- **Request 1, both Review 2 findings are fixed:**
  - Finding 1 is fixed: `specs/stage-2-checks.md:81` now ends "as long as the user and the password are exactly those two words and no host follows."
  - Finding 2 is fixed: `specs/stage-2-checks.md:75` now says the scans "match two placeholder forms with a user and password, both described below and both only in review reports". It then names the one-letter form at `127.0.0.1:1` as "The first".
  - I read lines 73 to 84. Each part agrees with the others:
    - Line 75 announces two forms and calls the one-letter form the first.
    - Lines 76-77 list that form's three places.
    - Line 79 says it is not a secret.
    - Line 81 calls the "user"/"password" form "a second placeholder".
    - Line 83 ends with "Any match not covered in this section would be a finding."
  - The commit message of `22d0df1` matches its diff: 2 changed lines, 75 and 81.
- **Request 2, every credential-shaped match is covered:**
  - `git grep -nE 'postgresql://[^:@/ ]+:[^@ ]+@'` matches 6 lines:
    - `reviews/api-comments-likes-review.md:99`
    - `reviews/api-posts-review.md:53` and `:108`
    - `reviews/reviewer-ui-polish-scope-review.md:61` and `:155`
    - `reviews/spec-index-wording-review.md:66`
  - Masked view (every letter and digit replaced by `x`), with the characters that follow each match:
    - The first three lines show `xxxxxxxxxx://x:x@xxx.x.x.x:x`, followed by `` ` `` or `/`.
    - The last three show `xxxxxxxxxx://xxxx:xxxxxxxx@`, followed by `'`, `` ` `` or `` `) ``. No host follows.
  - Per-line classification by counts (nothing unmasked printed):
    - Each line has `credShaped=1`.
    - The 3 listed lines each match the one-letter placeholder at `127.0.0.1:1` once (`grep -oF`), with `userPassword=0`.
    - Lines 61 and 155 of the review file and `spec-index-wording-review.md:66` each have `userPassword=1` (the scheme, then the literal words user and password), `userPasswordWithHost=0` and one-letter `=0`.
  - Review file line 155 is a Review 2 bullet. It describes that reviewer's own classification pattern, so it is a reviewer quoting its search pattern. It is not one of the two examples named on line 81, but line 81 says "for example" and "wherever it appears in `reviews/`". The general rule therefore covers it.
  - Full history check: `git log -p --all -S 'postgresql://'` gives 6 added or removed credential-shaped matches: `oneLetter127=3 userPassword=3 userPasswordHost=0 other=0`.
- **Request 3, "both only in review reports":**
  - All 6 tree matches are under `reviews/`.
  - All 6 history matches are additions under `reviews/`, and there are no removals:
    - `b413fd1` (2x) in `api-posts-review.md`
    - `e6e2a00` in `api-comments-likes-review.md`
    - `7229e3c` in `spec-index-wording-review.md`
    - `41e9d6c` and `0185a1a` in `reviewer-ui-polish-scope-review.md`
  - No credential-shaped match exists outside `reviews/`, now or in the history.
- **Request 4, the lines `22d0df1` adds:**
  - 2 added lines with 1 scheme occurrence. It is the existing `git grep "postgresql://"` command text on line 75, which is not credential-shaped. `specs/stage-2-checks.md` is not among the 6 matches.
  - Non-ASCII bytes (`LC_ALL=C grep -c $'[\x80-\xff]'`): `0`, so there are no em dashes. Home folder paths: `0`. Email addresses: `0`. The commit message has 0 non-ASCII bytes.
  - Lines 73-84 of the section: 0 non-ASCII bytes.
  - Lines added in `0185a1a` (86 non-empty):
    - 5 scheme occurrences. Only 1 is credential-shaped (line 155, covered above).
    - Non-ASCII, home paths and emails: `0`.
  - `git grep -c 'postgresql://'` totals:
    - 62 on HEAD, 62 at `0185a1a` and 53 on `main`.
    - The difference of 9 is the 4 occurrences in Review 1 plus the 5 in Review 2.
    - `22d0df1` adds no new occurrence.
- **Secrets hygiene:**
  - `git ls-files` lists no `.env` file other than `.env.example`.
  - The working tree is clean.
  - `.env` was not read.
- **Links and commands:** the `22d0df1` lines add no links and no commands. The paths they name (`reviews/spec-index-wording-review.md`, `reviews/reviewer-ui-polish-scope-review.md`) are tracked, and the line numbers they cite (66 and 61) are credential-shaped matches of the "user"/"password" form.
- **GitHub:** `git ls-remote origin` returns `cd05e95` for `main`, the same as local `main`. The branch is not on the remote.

### Findings & Feedback

**Rule changes**

The branch removes, narrows, makes optional or moves no reviewer check.

- `.claude/agents/code-reviewer.md`:
  - Unchanged since `208007f`. Its 1 changed line (line 25) only adds `specs/ui-polish.md` to the specs to compare against.
  - Frontmatter is identical to `main`: `name: code-reviewer`, `tools: Read, Grep, Glob, Bash`. It grants no edit or write tool.
  - It is the only agent file. The only tracked instruction files are `.claude/agents/code-reviewer.md` and `CLAUDE.md`.
- `CLAUDE.md`:
  - Unchanged since `208007f`.
  - Workflow step 3 (line 67) adds `specs/ui-polish-checks.md` as a destination for check results and removes nothing.
  - Line 82 ("Where things are") is a wording update.
- `specs/stage-2-checks.md` "Known non-secret matches" is not an instruction file:
  - `22d0df1` makes the "user"/"password" exemption narrower, because it now also requires that no host follows.
  - The closing rule is unchanged.
  - Nothing is weakened, so nothing is Blocking.

**Other findings**

1. **Note (no action):** Review 1 finding 1 (the commit message wording of `208007f`) stays as it is, by the user's choice. It is a commit message and cannot change without rewriting history.

No other findings.

### Verdict

APPROVED
