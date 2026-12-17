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
4. **Publish Insights (Interactive Demo):** Users compose and publish plain-text technical thoughts (with optional topic tags) and immediately see them rendered in the feed.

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

### 2.2 Future Scope (Stages 2 and Beyond)
- Server-side REST / GraphQL API endpoints.
- Persistent relational database storage (PostgreSQL).
- User authentication and session management (JWT / OAuth2).
- Image and file asset uploads to S3.
- Real-time notification streams via WebSockets.
- Direct messaging and threaded comment hierarchies.

---

## 3. Screen Flow & Transitions Diagram

```text
+-------------------------------------------------------------------------------+
|                                   NAVIGATION                                  |
|            [ DevPulse ]   [ Feed ]   [ Reset ]   [ @alex_ai badge ]           |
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

"Click Author" from the post screen covers the post author and every comment author name. On every screen the browser Back and Forward buttons move through this history without a page reload. The `@alex_ai` badge in the Navbar opens the active user's profile, and the `Back to Feed` / `Return to Feed` links return to the feed. An unknown post id, an unknown username, or any other unknown URL shows a "Not Found" message with a link back to the feed (`Back to Feed` on the post and profile screens, `Return to Feed` on all three).

### Future Planned Screens (Stages 2 & 3)
- `/auth/login` and `/auth/register`: Authentication and onboarding.
- `/settings`: Profile management and notification preferences.
- `/notifications`: Mentions, comment alerts, and like activity.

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
```

| Relationship | Kind | Linked by |
| :--- | :--- | :--- |
| User writes Post | 1:N | `Post.authorId` |
| User writes Comment | 1:N | `Comment.authorId` |
| Post has Comment | 1:N | `Comment.postId` |
| User gives Like | 1:N | `Like.userId` |
| Post receives Like | 1:N | `Like.postId` |

### Entity Field Descriptions
1. **User:** Represents community participants.
   - `id`: Unique identifier (e.g. `u1`, `u2`).
   - `username`: Unique handle used in profile routing (e.g. `alex_ai`).
   - `displayName`: Human-readable full name.
   - `bio`: Short professional profile description.
   - `avatarUrl`: Optional HTTPS image URL. If omitted, or if the image fails to load, the UI shows an accessible initials-based fallback badge.
   - `role`: Professional badge (e.g. `AI Research Engineer`, `Junior Frontend Developer`).
   - `joinedAt`: Month and year the user joined, stored as display text (e.g. `March 2026`) and shown as `Joined` on the profile.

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
- **Database (Stage 2 Target): PostgreSQL:** Relational database ideal for structured social graphs, relational joins across users, posts, and comments. The `likes` and `comments` tables stay the source of truth for the counts, with one like per user per post (a unique key on `userId` and `postId`). How the counts are read (counted per request, or a stored count kept in the same transaction as the record) is decided in the Stage 2 spec before coding.
