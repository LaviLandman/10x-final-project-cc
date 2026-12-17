# DevPulse - Social Network for AI & Software Builders

DevPulse is a focused social network for AI practitioners, software engineers, and indie builders. Members share project milestones, benchmark findings, and architecture discussions, and react through likes and comments.

This repository is **Stage 1: Specification and Frontend** of the 10x course final project. It has three screens (Feed, Post, Profile) running on mock data, with no server or database.

## Highlights

- **React + TypeScript + Vite**, with no third-party UI, CSS, or router libraries.
- **Custom client-side router** on the browser History API (`pushState`, `popstate`): a separate URL per screen, working Back/Forward, and deep-link refresh.
- **Pure CSS**, responsive from 320px phones to wide desktops, with no horizontal scrolling.
- **Bonus interactivity:** write a post, reply to a post, and toggle likes. State is kept in the browser only.
- **Edge cases covered in the mock data:** a long display name, a long post, a user without an avatar, a user with no posts, and a post with no comments.
- **Reviewed workflow:** every screen was built on its own branch, reviewed by the `code-reviewer` subagent (report in `reviews/`), and merged with `--no-ff`.

## Project Structure

```text
├── CLAUDE.md                     # Product summary, run commands, agent workflow
├── .claude/agents/code-reviewer.md   # Code review subagent (Claude Code)
├── reviews/                      # Saved subagent review report per branch
├── specs/
│   ├── product.md                # Product, community, entities, tech choices
│   ├── stage-1.md                # Screens, routes, mock data, acceptance criteria
│   └── stage-1-checks.md         # Checklist results
├── tests/navigation-headed.sh    # Click-through navigation test (agent-browser)
├── src/
│   ├── components/               # Reusable UI (Navbar, PostCard, Avatar, ...)
│   ├── context/                  # App state (posts, comments, likes)
│   ├── data/mockData.ts          # All mock data, in one place
│   ├── pages/                    # Feed, Post Detail, Profile screens
│   ├── router/                   # Zero-dependency router and Link
│   ├── styles/                   # Per-screen CSS
│   └── types/                    # User, Post, Comment, Like
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

Prerequisites: Node.js 20.19+ or 22.12+ (required by Vite 8; tested on Node 24) and npm.

Stack: React 19, TypeScript 7, Vite 8. Exact versions are pinned in `package.json`.

```bash
git clone https://github.com/LaviLandman/10x-final-project-cc.git
cd 10x-final-project-cc
npm ci            # install the exact locked dependencies
npm run dev       # http://localhost:3000
```

Other commands:

```bash
npx tsc --noEmit  # type check
npm run build     # production build into dist/
npm run preview   # serve the production build (http://localhost:4173)
```

Navigation test in a visible browser window (needs [`agent-browser`](https://www.npmjs.com/package/agent-browser) installed globally, and `npm run dev` running in another terminal). The app itself runs without it. Install it once per machine:

```bash
npm install -g agent-browser@0.45.1   # the version the recorded results used (the unscoped package, not @mastra/agent-browser)
agent-browser install                 # download Chrome for Testing (on Linux: agent-browser install --with-deps)
```

Then run the test:

```bash
tests/navigation-headed.sh            # desktop 1280x800, tablet 768x1024, phone 375x667
HEADED=0 tests/navigation-headed.sh   # same test without a window
BASE_URL=http://localhost:4173 tests/navigation-headed.sh   # against the production build (npm run preview)
```
