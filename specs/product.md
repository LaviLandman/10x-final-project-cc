# Product Specification - DevPulse

## 1. Product & Community Definition

### 1.1 Community Mission
**DevPulse** is a specialized social network engineered for AI practitioners, software developers, and technical indie hackers. Modern developer communities are often fragmented across generic social feeds with high noise-to-signal ratios. DevPulse provides a focused space where engineers can share reproducible insights, project milestones, code architecture dilemmas, benchmark findings, and technical commentary.

### 1.2 Target User Personas
- **The AI / ML Engineer (Alex):** Explores LLMs, runs local inference benchmarks, and shares prompt engineering techniques and fine-tuning results.
- **The Full-Stack Builder (Maya):** Ships SaaS micro-products, shares front-end performance tricks, architecture diagrams, and release changelogs.
- **The Junior Developer / Learner (Liam):** Follows technical discussions, asks clarifying questions in comments, and documents daily learning journeys.

### 1.3 Core User Journeys
1. **Browse Community Knowledge:** Users land on the central Feed, reading engineering posts (newest first) tagged with technical highlights, liking helpful posts, and navigating to detailed discussions.
2. **Deep Dive Discussion:** Users navigate into a dedicated Post View to read the full post and its flat list of replies, and add a reply.
3. **Creator Profile Inspection:** Users click an author's name or avatar to view their developer profile: avatar, display name, handle, role badge, bio, activity stats, and past publication history.
4. **Publish Insights:** Signed-in users compose and publish plain-text technical thoughts (with optional topic tags) and immediately see them rendered in the feed.

---

## 2. Capabilities: Scope Boundaries

### 2.1 In Scope (Stage 1)
- **Central Community Feed:** Listing of all posts with author metadata, timestamps, full post text, tags, like counts, and comment counters.
- **Single Post Detail View:** Dedicated route showing the parent post alongside all attached comments.
- **Author Profile Screen:** Profile header with name, handle, biography, role badge, stats (posts, likes received, join date), and a filtered list of all posts authored by that user.
- **Client-Side Routing:** Direct URL access (`/`, `/posts/:id`, `/profile/:username`), browser back/forward history navigation without full-page reloads, and a refresh keeps the current screen.
- **Interactive State (Bonus):** Instant post creation, comment replies, and like toggling. State lives in browser memory (React Context) and is mirrored to `localStorage` so it survives a refresh. No server is involved. A navbar "Reset" button restores the original mock data.
- **Responsive Viewports:** Fluid responsive layout with one breakpoint at 640px, for screens from 320px (mobile) up to 1440px+ (desktop).
- **Edge Case Resilience:** Graceful display of long display names, lengthy paragraphs, missing avatar fallbacks, and zero-content empty states.

### 2.2 Later Stages (2 to 5)
The course defines the same capabilities for every community: sign-up and sign-in (including a Google account), a user profile, posts in a feed, comments and likes, following users, real-time chat, and real-time notifications. The stages build them in this order; Stages 2 and 3 are complete:
- **Stage 2 - Backend and database** (`specs/stage-2.md`): a Node.js REST API and a PostgreSQL database replace the mock data. Posts can be created, edited and deleted; comments added (and your own deleted); likes given and taken back; the feed loads in pages. The current user was still fixed (`@alex_ai`).
- **Stage 3 - Sign-in and permissions:** sign-up and sign-in with email and password and with a Google account; each user can change only their own content; profile editing; following users, with a personal feed (`specs/stage-3.md`).
- **Stage 4 - Real time with WebSockets:** one-to-one chat, and notifications (a new comment, like, follower or message) that appear without a page refresh.
- **Stage 5 - Quality, security, deploy and hosting:** the system is tested, secured, and runs online.

Optional extensions, not planned yet: images in posts, user search, and groups.

---

## 3. Screen Flow & Transitions Diagram

```text
+-------------------------------------------------------------------------------+
|                                   NAVIGATION                                  |
|        Visitor:    [ DevPulse ]   [ Feed ]   [ Sign in ]   [ Sign up ]        |
|                 Signed in:  [ DevPulse ]   [ Feed ]   [ @me ]                 |
+-------------------------------------------------------------------------------+
                                        |
                                        v
          +-----------------------------------------------------------+
          |                         FEED PAGE                         |
          |                           ( / )                           |
          | - Create Post Form (Interactive)                          |
          | - Tag Filter Bar + Post Cards                             |
          +-----------------------------------------------------------+
               |                                                 |
               | Click Post Text                                 | Click Author
               | or Comment Count                                | or Avatar
               v                                                 v
+-----------------------------+                   +-----------------------------+
|       POST DETAIL PAGE      |   Click Author    |         PROFILE PAGE        |
|        ( /posts/:id )       | ----------------> |    ( /profile/:username )   |
| - Full Post Content         |                   | - Avatar & Bio Details      |
| - Like Button & Counters    | <---------------- | - Author Stats              |
| - Reply Box + Comments      |  Click Post Text  | - Author's Posts            |
+-----------------------------+                   +-----------------------------+
```

"Click Author" from the post screen covers the post author and every comment author name. On every screen the browser Back and Forward buttons move through this history without a page reload. The `@me` pill in the Navbar opens the signed-in user's own profile, and the `Back to Feed` / `Return to Feed` links return to the feed. An unknown post id, an unknown username, or any other unknown URL shows a "Not Found" message with a link back to the feed (`Back to Feed` on the post and profile screens, `Return to Feed` on all three).

### Screens of Stage 3 (built) and Stage 4 (planned)
Stage 2 added no screen: the three screens above read from the server, and the post screen gained `Edit` and `Delete` for the user's own posts and `Delete` for their own comments. Stage 3 added the sign-in, sign-up and settings screens (`specs/stage-3.md` section 4.7). The rows marked Stage 4 are not built yet:

```text
 Navbar (every screen once signed in; Messages and Notifications in Stage 4):
   [ DevPulse ] [ Feed ] [ Messages ] [ Notifications (bell) ] [ @me ]

 Signed out ----> /auth/login <----> /auth/register        (Stage 3)
                   |  email and password, or "Sign in with Google" / "Sign up with Google"
                   v
                 Feed ( / )

 Navbar @me --> own profile --> /settings                  (Stage 3)
                  sign out   edit name, bio, avatar; sign out

 Feed ( / ):    [ Everyone / Following ]                   (Stage 3)

 Profile ( /profile/:username )
   [ Follow / Following ], followers and following counts  (Stage 3)
   [ Message ] --> /messages/:username                     (Stage 4)
   the counts --> /profile/:username/followers             (Stage 4)
                  /profile/:username/following
                    (each row opens that profile)

 Navbar Messages ----------> /messages                     (Stage 4)
                             conversation list --> /messages/:username
                             (live chat, new messages without a refresh)

 Navbar Notifications -----> /notifications                (Stage 4)
                             new comment, like, follower, message;
                             each row opens the post, profile or chat
```

- `/auth/login` and `/auth/register` (Stage 3): sign-in and sign-up, including with a Google account.
- `/settings` (Stage 3): edit your own profile, and sign out. `Sign out` is also on your own profile, next to `Settings`.
- `/profile/:username/followers` and `/profile/:username/following` (Stage 4): who follows the user and whom the user follows. The `Follow` button and the counts themselves are there since Stage 3, with the `Following` view of the feed.
- `/messages` and `/messages/:username` (Stage 4): the conversation list and a one-to-one live chat.
- `/notifications` (Stage 4): comments, likes, new followers and messages, live, with an unread count on the Navbar bell.

---

## 4. Entity Architecture & Data Model

```text
+---------------------+            +-----------------------+
|        User         |            |         Post          |
+---------------------+            +-----------------------+
| id: string          |  1 ---< N  | id: string            |
| username: string    | (authorId) | authorId: string      |
| displayName: string |            | content: string       |
| bio: string         |            | tags: string[]        |
| avatarUrl?: string  |            | createdAt: string     |
| role: string        |            +-----------------------+
| joinedAt: string    |
+---------------------+

+---------------------+            +-----------------------+
|       Comment       |            |         Like          |
+---------------------+            +-----------------------+
| id: string          |            | id: string            |
| postId: string      |            | userId: string        |
| authorId: string    |            | postId: string        |
| content: string     |            | createdAt: string     |
| createdAt: string   |            +-----------------------+
+---------------------+

+---------------------+
|       Follow        |
+---------------------+
| followerId: string  |
| followedId: string  |
| createdAt: string   |
+---------------------+
```

| Relationship | Kind | Linked by |
| :--- | :--- | :--- |
| User writes Post | 1:N | `Post.authorId` |
| User writes Comment | 1:N | `Comment.authorId` |
| Post has Comment | 1:N | `Comment.postId` |
| User gives Like | 1:N | `Like.userId` |
| Post receives Like | 1:N | `Like.postId` |
| User follows User | N:M | `Follow.followerId`, `Follow.followedId` |

### Entity Field Descriptions
1. **User:** Represents community participants.
   - `id`: Unique identifier (e.g. `u1`, `u2`).
   - `username`: Unique handle used in profile routing (e.g. `alex_ai`).
   - `displayName`: Human-readable full name.
   - `bio`: Short professional profile description.
   - `avatarUrl`: Optional HTTPS image URL. If omitted, or if the image fails to load, the UI shows an accessible initials-based fallback badge.
   - `role`: Professional badge (e.g. `AI Research Engineer`, `Junior Frontend Developer`).
   - `joinedAt`: The date the user joined, shown as month and year (e.g. `March 2026`) under `Joined` on the profile. Stage 1 stored the display text; from Stage 2 the database stores a date.

2. **Post:** Represents standalone engineering updates or discussions.
   - `id`: Unique post identifier (e.g. `p1`, `p2`).
   - `authorId`: Foreign key referencing `User.id`.
   - `content`: Plain text with line breaks (multiple paragraphs and numbered lines are kept as typed). No markdown or code highlighting.
   - `tags`: Array of category tags (e.g. `["React", "TypeScript", "AI"]`).
   - `createdAt`: ISO 8601 timestamp string.
   - A post stores no like or comment count. The screens count the post's `Like` and `Comment` records when they show it, so each count always matches its records (one source of truth).

3. **Comment:** Represents responses attached to a post.
   - `id`: Unique comment identifier (e.g. `c1`, `c2`).
   - `postId`: Foreign key referencing `Post.id`.
   - `authorId`: Foreign key referencing `User.id`.
   - `content`: Text body of the reply.
   - `createdAt`: ISO 8601 timestamp string.

4. **Like:** Records an endorsement relationship between a User and a Post.
   - `id`: Unique record identifier (e.g. `l1`).
   - `userId`: Identifier of the liking user.
   - `postId`: Identifier of the target post.
   - `createdAt`: ISO 8601 timestamp string.

5. **Follow** (Stage 3): Records that one user follows another. It has no id of its own: the pair is unique.
   - `followerId`: Identifier of the user who follows.
   - `followedId`: Identifier of the user who is followed.
   - `createdAt`: ISO 8601 timestamp string.

The full Stage 2 database model (types, required and unique fields, indexes, and what is deleted with what) is in `specs/stage-2.md` section 4.2. Stage 3 added the `Follow` record and three private `User` fields for sign-in (`email`, `passwordHash`, `googleSub`), described in `specs/stage-3.md` section 4.2. Stage 4 adds chat `Message` and `Notification` records; its spec will define them.

---

## 5. Technology Stack & Technical Rationale

- **Runtime & Bundler: Node.js + Vite:** Vite delivers near-instant Cold Start development server spin-ups via native ES modules, coupled with Rolldown (Vite 8) for production bundle generation. Exact versions: Vite 8.4.4, React 19.3.1, TypeScript 7.0.2.
- **Language: TypeScript:** Provides static type safety across data models and props, catching schema mismatches before runtime.
- **UI Framework: React 19:** Component-based architecture enabling clean decomposition of Feed, PostCard, Navbar, and Profile views.
- **Router Rationale (Zero-Dependency Custom Router):**
  - While `react-router-dom` is common, implementing a custom router using standard Web APIs (`window.history.pushState`, `window.history.replaceState`, and `window.addEventListener('popstate')`) provides zero bundle bloat and complete transparency.
  - The custom router seamlessly listens to browser popstate events, manages route parameters (`:id`, `:username`), and guarantees consistent Back/Forward behavior.
- **Styling Rationale (Pure Modern CSS, plain global stylesheets):**
  - Zero dependencies on CSS preprocessors or utility frameworks. Design tokens in `src/index.css`, shared components (navbar, avatars, cards, buttons, empty states) in `src/styles/base.css`, and one stylesheet per screen in `src/styles/`.
  - Uses CSS custom properties for cohesive design tokens (colors, spacing, shadows, borders) and Flexbox layouts, with `@media (max-width: 640px)` overrides for phones.
- **Server (from Stage 2): Node.js 24 + Express:** The course's recommended backend. The server code is TypeScript, run by Node's built-in type stripping, so it needs no separate build tool. It listens on `127.0.0.1` only until Stage 5 puts the system online.
- **Database (from Stage 2): PostgreSQL on Neon, through Prisma:** Relational database ideal for structured social graphs, relational joins across users, posts, and comments. Neon's free plan means nothing to install locally; Prisma gives the ORM (parameterized queries) and the migrations. The `Like` and `Comment` tables stay the source of truth for the counts, with one like per user per post (a unique key on `userId` and `postId`). Decided in `specs/stage-2.md`: no stored counter; every read counts the records in the same query that loads the post.
