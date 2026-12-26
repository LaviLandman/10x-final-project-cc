# DevPulse - Social Network for AI & Software Builders

DevPulse is a focused social network for AI practitioners, software engineers, and indie builders. Members share project milestones, benchmark findings, and architecture discussions, and react through likes and comments.

This repository is the 10x course final project. **Stage 3: Authentication and Permissions** is complete ([`specs/stage-3.md`](specs/stage-3.md)). It builds on Stage 2 (backend and database) and the small UI changes after it ([`specs/ui-polish.md`](specs/ui-polish.md)). The three screens from Stage 1 (Feed, Post, Profile) read from and write to a Node.js REST API, which keeps the data in PostgreSQL (Neon). You can sign up and sign in with an email and password or with Google, edit your profile, follow other members and read a feed of the people you follow. Without a sign-in you can read everything and change nothing.

## Highlights

- **REST API** on Express 5, run by Node 24 directly from TypeScript (built-in type stripping, no build step for the server). Every input is checked on the server, and every error has a fixed code and message (`specs/stage-2.md` sections 4.3 and 4.4).
- **Accounts and permissions:** passwords are stored only as Argon2id hashes, and a signed token (JWT, valid for 1 hour) tells the server who is asking. The server decides who may change what (`specs/stage-3.md` sections 4.5 and 4.6).
- **PostgreSQL through Prisma 7**: the data model, SQL migrations and a seed of 9 users, 20 posts, 43 comments and 66 likes. Like and comment counts are counted from the rows.
- **React + TypeScript + Vite** frontend, with no third-party UI, CSS, or router libraries. All server requests go through `src/api/`, with loading placeholders, a `Try again` on every failed request, and optimistic likes.
- **Custom client-side router** on the browser History API: a separate URL per screen, working Back/Forward, and deep-link refresh.
- **Pure CSS**, responsive from 320px phones to wide desktops, with no horizontal scrolling.
- **Tests:** API tests with Node's built-in test runner (they delete only the rows they create), and a click-through navigation test in a real browser.
- **Reviewed workflow:** after the 3 setup commits of 2026-12-16, every feature and fix was built on its own branch, reviewed by the `code-reviewer` subagent (report in `reviews/`), and merged with `--no-ff`.

## Project Structure

```text
├── CLAUDE.md                     # Product summary, run commands, agent workflow
├── .claude/agents/code-reviewer.md   # Code review subagent (Claude Code)
├── reviews/                      # Saved subagent review report per branch
├── specs/
│   ├── product.md                # Product, community, entities, tech choices
│   ├── stage-1.md                # Screens, routes, acceptance criteria
│   ├── stage-1-checks.md         # Stage 1 checklist results
│   ├── stage-2.md                # Data model, API contract, acceptance criteria
│   ├── stage-2-checks.md         # Stage 2 checklist results
│   ├── stage-3.md                # Accounts, permissions, Follow, personal feed
│   ├── stage-3-checks.md         # Stage 3 checklist results
│   ├── ui-polish.md              # Screen changes after Stage 2
│   └── ui-polish-checks.md       # Their checklist results
├── server/                       # The API server (Express)
│   ├── app.ts                    # The Express app
│   ├── index.ts                  # Starts it on 127.0.0.1
│   ├── currentUser.ts            # The token check on every request
│   ├── tokens.ts                 # Makes and checks the sign-in token (JWT)
│   ├── passwords.ts              # Password hashes (Argon2id)
│   ├── google.ts                 # Checks Google's sign-in token
│   ├── googleUsers.ts            # Finds or creates the user of a Google account
│   ├── routes/                   # The endpoints
│   ├── validate.ts               # The input checks
│   ├── errors.ts                 # The error answers
│   ├── db.ts                     # The Prisma client
│   ├── lookups.ts                # Finds a user or a post's author, or answers 404
│   ├── pages.ts                  # Pages of posts for the feeds and the profile
│   └── serialize.ts              # The fields that leave the server
├── prisma/
│   ├── schema.prisma             # The data model
│   ├── migrations/               # The SQL migrations
│   ├── seed.ts                   # Loads the seed data
│   ├── seed-data.ts              # All seed data, in one place
│   └── seed-passwords.ts         # Sign-in for the seeded users
├── tests/
│   ├── api/                      # API tests (node --test)
│   └── navigation-headed.sh      # Click-through navigation test (agent-browser)
├── src/
│   ├── api/                      # Every request to the API server, and the sign-in token
│   ├── components/               # Reusable UI (Navbar, PostCard, Avatar, ...)
│   ├── context/                  # The current user and the session
│   ├── hooks/                    # Loading, paging, likes and screen width
│   ├── pages/                    # Feed, Post Detail, Profile, sign-in, sign-up and Settings screens
│   ├── router/                   # Zero-dependency router and Link
│   ├── styles/                   # Per-screen CSS
│   ├── types/                    # User, Post, Comment, Like
│   └── utils/                    # Date formatting
├── .env.example                  # The environment variable names (.env is git-ignored)
├── prisma.config.ts              # Prisma command settings
├── index.html
├── package.json
├── tsconfig.json                 # Frontend type check
├── tsconfig.node.json            # Type check of the code Node runs
└── vite.config.ts                # Dev server; forwards /api to 127.0.0.1:3001
```

## Getting Started

Prerequisites: Node.js 24 or newer (`.npmrc` sets `engine-strict=true`, so `npm ci` stops on an older Node), npm, and a PostgreSQL database on Neon (the free plan is enough).

Stack: React 19, TypeScript 7, Vite 8, Express 5, Prisma 7. Exact versions are pinned in `package.json`.

```bash
git clone https://github.com/LaviLandman/10x-final-project-cc.git
cd 10x-final-project-cc
npm ci                                  # install the exact locked dependencies (also generates the Prisma client)
test -f .env || cp .env.example .env    # then write into .env:
                                        # DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct) from Neon,
                                        # JWT_SECRET (.env.example has the command that prints one), and,
                                        # optionally, SEED_USER_PASSWORD (lets you sign in as the seeded users)
                                        # and VITE_GOOGLE_CLIENT_ID (shows the Google button; see below)
npm run db:migrate                      # create the tables
npm run db:seed                         # load the seed data (safe to run again)
```

The app needs both servers, each in its own terminal:

```bash
npm run dev:server   # the API server on http://127.0.0.1:3001 (restarts on code changes)
npm run dev          # the app on http://localhost:3000 (/api goes to the API server)
```

DevPulse has three parts:

| Part | What it is called | Where it runs |
| :--- | :--- | :--- |
| What you see in the browser | **Frontend**, delivered by the Vite development server | Port 3000 |
| Sign-in, permissions, reading and saving data | **Backend**, or API server | Port 3001 |
| Where the data is stored | **Database** (PostgreSQL) | Online, at Neon |

- **Port 3000: Node.js running Vite.** It turns the React and TypeScript code into something the browser can read, and refreshes the page when the code changes. It also passes every `/api` request on to port 3001.
- **Port 3001: Node.js running our own server** (built with Express). It checks sign-ins and permissions, and reads and writes the database. When it is not running, the page still opens but shows `Could not reach the server.`

A **server** is a program that waits for requests and answers them. A **development server**, such as Vite here, is meant only for building and testing on your own computer: it stops when you close its terminal. A **service** usually means a program that runs in the background all the time, often kept running by someone else, as Neon does with the database.

The API server does not start without a `JWT_SECRET` of at least 32 characters. On a system without a ready-made `argon2` binary, such as an Intel Mac, `npm ci` compiles it and needs a C++ compiler and Python.

With a `SEED_USER_PASSWORD` you sign in as a seeded user with `<username>@example.com`, for example `alex_ai@example.com`. Without one, sign up in the app.

The Google button needs a Client ID of the type "Web application" from the [Google Cloud Console](https://console.cloud.google.com/), with the JavaScript origins `http://localhost`, `http://localhost:3000` and `http://localhost:4173`. Without a Client ID there is no Google button, and everything else works.

Never commit `.env`: it holds the database password and the key that signs the sign-ins, and the repository is public.

Other commands:

```bash
npm run typecheck    # type check the frontend and the Node code
npm run build        # both type checks + production build into dist/
npm run preview      # serve the production build (http://localhost:4173; needs npm run dev:server)
npm run test:api     # API tests against the database in DATABASE_URL
npm run test:remove-user -- review_x   # delete a user signed up for a check (only review_... with an example.com address)
npm run db:reset     # delete ALL data, re-apply the migrations and re-seed (asks first)
npm run db:generate  # regenerate the Prisma client after a change to prisma/schema.prisma
```

Navigation test in a visible browser window. It needs [`agent-browser`](https://www.npmjs.com/package/agent-browser) installed globally, and both `npm run dev:server` and `npm run dev` running in other terminals. The app itself runs without it. Install it once per machine:

```bash
npm install -g agent-browser@0.45.1   # the version the recorded results used (the unscoped package, not @mastra/agent-browser)
agent-browser install                 # download Chrome for Testing (on Linux: agent-browser install --with-deps)
```

Then run the test:

```bash
tests/navigation-headed.sh            # desktop 1280x800, tablet 768x1024, phone 375x667
HEADED=0 tests/navigation-headed.sh   # same test without a window
SIGNED_IN=1 tests/navigation-headed.sh   # as a signed-in user: signs up a review_... user and deletes it at the end
BASE_URL=http://localhost:4173 tests/navigation-headed.sh   # against the production build (npm run preview)
```
