# Code Review: docs/github-row-wording

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/github-row-wording

- **Reviewed commit:** 318c99b
- **Date:** 2026-12-16
- **Review type:** Text-only, approved by the user because the branch changes no code. Scope confirmed below.
- **TypeScript:** SKIPPED (text-only change)
- **Production Build:** SKIPPED (text-only change)
- **Zero-Dependency Adherence:** SKIPPED (text-only change)
- **Responsive Layout (desktop, 768px and 375px):** SKIPPED (text-only change)
- **Navigation Test (`tests/navigation-headed.sh`):** SKIPPED (text-only change)
- **Router & Deep Links:** SKIPPED (text-only change)
- **Edge Cases Tested:** SKIPPED (text-only change)
- **Console Hygiene:** SKIPPED (text-only change)
- **Text accuracy against git history and review files:** PASS
- **Text hygiene of added lines:** PASS

### Evidence

- **Scope:**
  - `git branch --show-current` gives `docs/github-row-wording`.
  - `git log --oneline main..HEAD` gives one commit, `318c99b`.
  - `git diff --name-only main...HEAD` lists only `specs/stage-1-checks.md`.
  - `git diff --stat` shows 3 insertions and 2 deletions.
  - The text-only scope holds, so I started no dev server and no browser.
- **Check 1, the push history in the GitHub row (`specs/stage-1-checks.md:109`):**
  - `git reflog show --date=iso origin/main` shows exactly four pushes on 2026-12-16, all marked "update by push":
    - `86da4f3` at 13:34:32
    - `941f9b2` at 13:38:01
    - `6b965f6` at 20:55:13
    - `ab22b9f` at 21:02:41
  - The row names them in the same order: 86da4f3, then 941f9b2, then 6b965f6, then ab22b9f.
  - `git log --first-parent --merges` confirms which branch each merge brought in:
    - `941f9b2` merges `docs/stage-1-github-check`.
    - `6b965f6` merges `docs/preview-checks`.
    - `ab22b9f` merges `docs/github-push-sync`.
  - The branch names in the row match.
  - Between `941f9b2` and `6b965f6` sit the merges of `fix/feed-filter-wrap`, `docs/headed-navigation-test`, `fix/nav-test-reload-check`, `docs/sync-after-nav-tests`, `fix/sara-profile-reachable` and `docs/preview-checks`. This matches "the navigation test, the filter bar fix, Sara Lin's comment, the production build check".
  - `git ls-remote origin refs/heads/main` returns `ab22b9f5127bde90b09ac789065ee29dd96adc82`. Local `main` is `ab22b9f`, so they match.
- **Check 2, the `--no-ff` reason and "Only `main` is on GitHub":**
  - `git ls-remote --heads origin` lists only `refs/heads/main`.
  - `git for-each-ref refs/remotes` shows only `origin/HEAD` and `origin/main`.
  - The repository has 16 local branches. `git merge-base --is-ancestor <b> main` is true for all 15 except this unmerged branch: the 14 merged branches plus `main` itself.
  - All 14 merges on `main`'s first-parent line have two parents, so none was a fast-forward.
  - The new wording is accurate: "their commits are part of `main`'s history because every branch was merged (with `--no-ff`, so each branch stays visible in `git log --graph`)". The merge is the cause, and `--no-ff` only keeps the merge commit visible in the graph. This is word for word the wording suggested in Finding 2 of `reviews/github-push-sync-review.md`.
- **Check 3, the review table (`specs/stage-1-checks.md:130-131`):**
  - The `reviews/github-push-sync-review.md` file has one review ("Review 1") with the verdict `APPROVED`. It has two numbered Minor findings plus a note that the review file did not exist yet. That file now exists.
  - The row "1 (approved with 2 minor findings, fixed in `docs/github-row-wording`) | APPROVED" matches it, and this branch fixes both findings.
  - The new row label "GitHub row after the push of `6b965f6`" is accurate. It answers Finding 1's point that "second push" was wrong.
  - The new row for `docs/github-row-wording` links to `reviews/github-row-wording-review.md`. That file is not in `reviews/` yet, as expected. Workflow step 7 creates it, and it must be committed before the merge.
- **Check 4, claims vs evidence:**
  - Every commit id, branch name, date and order in the changed lines is backed by the reflog, the merge list or `ls-remote` above.
  - The row claims `ls-remote` results only for `86da4f3` and `6b965f6`. Those are historical claims recorded in earlier reviews. For `941f9b2` and `ab22b9f` it says only "was pushed", which the reflog supports.
  - "Each later push, including the one for the branch that changed this row, is checked the same way" is unchanged. It is in the present tense and claims no result, so it is acceptable, as the earlier review also found.
- **Check 5, text hygiene of the 3 added lines (taken from `git diff -U0`):**
  - 0 lines with non-ASCII bytes and 0 em dashes.
  - 0 home paths (`/Users/`, `/home/`, `~/`).
  - 0 email addresses.
  - The only URL is the public repository URL, which was already in the row.
- **Read-only:** `git status --short` is empty. I made no push, fetch, merge or GitHub change. My only remote calls were `git ls-remote origin refs/heads/main` and `git ls-remote --heads origin`.

### Findings & Feedback

1. **`specs/stage-1-checks.md:109`, Minor (wording, optional).** The row says "`docs/stage-1-github-check` was pushed next (`941f9b2`)" and "`docs/github-push-sync` was pushed next (`ab22b9f`)". It then says "Only `main` is on GitHub". A careful reader could take the first two sentences to mean the branch refs were pushed. Only `main` was pushed, with those merge commits as its tip. The wording came from the previous reviewer's own suggestion, and nothing in it is false. Suggested fix, if the row is touched again: "`main` was pushed next at `941f9b2` (the merge of `docs/stage-1-github-check`)", and the same pattern for `ab22b9f`.
2. **`specs/stage-1-checks.md:109`, Minor (optional).** The row records an `ls-remote` match only for `6b965f6`. It does not say that `main` on GitHub now matches local `main` at `ab22b9f`. I confirmed that it does (`ls-remote` = `ab22b9f` = local `main`). Suggested fix: you could add "`git ls-remote origin main` returned `ab22b9f`, the same commit as the local `main`". This is not required, because the PASS already rests on verified evidence.
3. **Note, not a defect:** `reviews/github-row-wording-review.md`, linked at `specs/stage-1-checks.md:131`, does not exist yet. Workflow step 7 creates it, and it must be committed on the branch before the merge.

No blocking findings. Both findings from `reviews/github-push-sync-review.md` are fixed correctly.

### Verdict

APPROVED
