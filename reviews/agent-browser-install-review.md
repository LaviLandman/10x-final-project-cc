# Code Review: docs/agent-browser-install

Reports from the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`), saved word for word. Newest review last.

---

## Review 1

### Review Summary: docs/agent-browser-install

- **Reviewed commit:** 641ff03
- **Date:** 2026-12-17
- **Review type:** Text-only (only Markdown files changed). The branch changes `CLAUDE.md`, which is an instruction file. So I took the procedure and the review type from `main`'s version (`git show main:.claude/agents/code-reviewer.md`), and I also did its rule change check.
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

- **Context:**
  - The branch is `docs/agent-browser-install` and HEAD is `641ff03`.
  - `git log --oneline main..HEAD` shows one commit: `641ff03 docs: add the agent-browser install steps for the navigation test`.
  - The merge base is `99c2a20`, which is also `main`.
  - `git status --short` is empty.
- **Review type:**
  - `git diff --name-only --no-renames main...HEAD` lists `CLAUDE.md`, `README.md` and `specs/stage-1-checks.md`.
  - All three end in lowercase `.md`, so this is a text-only review.
  - `CLAUDE.md` is an instruction file, so the rule change check applies.
  - `git diff --stat`: 3 files changed, 18 insertions, 3 deletions.
  - The branch's `.claude/agents/code-reviewer.md` is the same as `main`'s (`diff` exit 0).
- **Claim 1: install steps in all three files.**
  - `CLAUDE.md:21-26` gives `npm install -g agent-browser@0.45.1` and `agent-browser install`, with the Linux `--with-deps` note. It also says the tool is "not part of `npm ci`; the app runs without it".
  - `README.md:62-69` gives the same two commands and the Linux note, and says "The app itself runs without it."
  - `specs/stage-1-checks.md:35` gives the same two commands. It does not have the Linux note or the "runs without it" sentence (see Finding 1).
  - The "runs without it" statement is true:
    - `package.json` lists only `react` and `react-dom` as dependencies and `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript` and `vite` as devDependencies.
    - `grep -c agent-browser package-lock.json` returns `0`.
    - `grep -rn agent-browser src` finds nothing.
- **Claim 2: 0.45.1 is the version the recorded results used.**
  - `agent-browser --version` prints `agent-browser 0.45.1` (exit 0).
  - Every recorded version in the repo is 0.45.1:
    - `specs/stage-1-checks.md:7` and `:36`.
    - `reviews/feed-screen-review.md:118` and `:239`.
    - `reviews/stage-1-checks-review.md:75` ("agent-browser 0.45.1").
  - A grep for any other `agent-browser 0.x` version in `reviews/` and `specs/` finds nothing (exit 1).
- **The `install` subcommands exist.**
  - `agent-browser --help` lists `install    Install browser binaries` and `install --with-deps    Also install system dependencies (Linux)`.
  - Its own Install section shows `npm install -g agent-browser` and `agent-browser install  # Download Chrome (first time)`.
  - `agent-browser install --help` printed only its usage text (`Usage: agent-browser install [--with-deps]`, "Also install Linux system dependencies") and mentions "downloading Chrome for Testing". This supports the comment "download Chrome for Testing".
  - Nothing was installed.
- **Claim 3: the "@mastra/agent-browser" note.**
  - The note in `CLAUDE.md:24` and `README.md:65` says only "(the unscoped package, not @mastra/agent-browser)".
  - It names the other package so readers can tell the two apart. It does not call any package malicious and makes no claim beyond the commit message, which gives the malicious-version report as the reason.
  - As instructed, I did not check this online.
- **Claim 4: the review table.**
  - The `docs/remove-pi-reviewer` row now reads "1 (text-only review, approved with 1 optional minor finding: a local untracked `.agents/` folder, deleted afterwards) | APPROVED". I checked it against `reviews/remove-pi-reviewer-review.md`:
    - There is one review (Review 1, commit `e98e284`).
    - It was a text-only review.
    - It has 1 finding, "Minor, optional", about the untracked `.agents/` folder.
    - Its verdict is `APPROVED`.
  - `ls -d .agents` returns "No such file or directory" (exit 1), so the folder is gone, as "deleted afterwards" says.
  - The new `docs/agent-browser-install` row links to `../reviews/agent-browser-install-review.md`. That file does not exist yet, which is allowed because it is this branch's own review file. "see report" matches how earlier rows looked before their review was saved.
- **Links:** the only link in the changed lines that was already there is the README link to npmjs.com, which is unchanged. Every relative link in the changed lines points to a file that exists, except this branch's own review file, which is allowed.
- **Commands:**
  - The two commands are written the same way in all three files.
  - The test commands they sit next to (`npm run dev`, `npm run preview`, `HEADED=0`, `BASE_URL=http://localhost:4173`) match the `package.json` scripts (`dev`, `build`, `preview`, `typecheck`) and the options in the `tests/navigation-headed.sh` header (lines 20-29).
- **Rendering:** the code fences are balanced (`CLAUDE.md` 4, `README.md` 10, `specs/stage-1-checks.md` 2). The README's new "Then run the test:" line leads correctly into the existing test code block.
- **Consistency:** I grepped tracked files outside `reviews/` for `agent-browser (install|@)`, `npm install -g`, `installed globally`, `mastra`, `with-deps` and `0.45`.
  - The only matches are the changed lines and the existing 0.45.1 version records.
  - No install instruction elsewhere is left stale.
  - `tests/navigation-headed.sh:20` still says only "Needs: `agent-browser` on PATH", which is accurate.
- **Run results:** the changed lines report no new run result. "the version the recorded results used" is backed by the existing records quoted above.
- **Remote:** `git ls-remote origin` shows `refs/heads/main` at `99c2a20`, the same as local `main`. The changed lines make no claim about GitHub.
- **Text hygiene:**
  - The 18 added lines have no non-ASCII characters (`LC_ALL=C grep '[^ -~]'` exit 1), so no em dashes.
  - They have no home paths, emails or secrets (pattern grep exit 1).
  - The commit message has 0 non-ASCII characters.
- **Cleanup:** I deleted my one temporary scratchpad file and started no servers. `lsof` shows nothing listening on ports 3000 or 4173.

### Findings & Feedback

**Rule changes**

- **Checks removed, narrowed, made optional or moved to the text-only review:** none. The `CLAUDE.md` diff is a single hunk that adds 7 lines under "How to run it".
- **Frontmatter changes:** none. No agent file changed, and `.claude/agents/code-reviewer.md` is the same as on `main`.
- **`CLAUDE.md` workflow steps:** no change. Steps 1 to 10 and the "Where things are" list have no diff, as the commit message says ("run commands only; no workflow step changes").
- **Weakening not stated openly:** none. Nothing here is Blocking.

**Other findings**

1. **`specs/stage-1-checks.md:35` gives less than the other two files. Minor.**
   - It gives both commands, but not the Linux `agent-browser install --with-deps` note or the "the app runs without it" sentence that `CLAUDE.md:21,25` and `README.md:62,66` have.
   - The line is not wrong, just shorter. The branch claim that all three files "say the app runs without it" is therefore only true for `CLAUDE.md` and `README.md`.
   - Suggested fix (optional): add "(on Linux: `agent-browser install --with-deps`)" to line 35, or leave it as it is, since the checks file records how the test was run rather than serving as setup docs.

### Verdict

APPROVED
