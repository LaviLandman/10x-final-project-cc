# Stage 1 Specification - DevPulse

This document specifies the screens, client-side routing, mock data architecture, responsive layouts, and acceptance criteria for Stage 1 of DevPulse.

**Stage 1 as it was built.** Later stages replaced parts of it, for example the mock data, the `Reset` button and the fixed user `@alex_ai`. Where [`stage-2.md`](stage-2.md), [`ui-polish.md`](ui-polish.md) or [`stage-3.md`](stage-3.md) says something else, the later document counts.

---

## 1. Screens & Navigation Matrix

| Screen Name | Path / Route | Key Components | Entry Triggers |
| :--- | :--- | :--- | :--- |
| **Feed Screen** | `/` | Navigation Header, Create Post Form, Tag Filter Bar with post count, Post Cards List, Empty State View | App launch, clicking the logo or "Feed" in the Navbar, the `Back to Feed` link (post and profile screens), the `Return to Feed` link (Not Found screens), or browser Back from detail screens. |
| **Post Detail Screen** | `/posts/:id` | Back Navigation Bar, Full Post View, Like Toggle, Comments Section Header, Reply Composer, Comment List, Empty Comments Notice | Clicking the post text or the comment icon/count on a post card. |
| **Profile Screen** | `/profile/:username` | Profile Header (Avatar, Names, Handle, Bio, Role Badge, Metric Counters), Authored Posts Feed, Empty Author Posts Notice | Clicking an author name or avatar on a post card or the post screen, an author name on a comment, or the `@alex_ai` badge in the Navbar. |

### 1.1 Screen Hierarchy & Content Order

#### Screen 1: Feed Screen (`/`)
1. **Global Navbar:**
   - Brand logo (`DevPulse`) with a link to `/`.
   - Navigation links: `Feed`, a `Reset` button that restores the original mock data, and the active user quick-profile badge (`@alex_ai`).
2. **Post Composer (Interactive):**
   - Textarea with placeholder: *"Share an engineering breakthrough, benchmark result, or architectural insight..."* (max 2000 characters, with a live character counter)
   - Tag selection from six suggested tags (`AI`, `React`, `TypeScript`, `Architecture`, `Quantization`, `WebStandards`).
   - "Publish Pulse" action button (disabled when content is whitespace-only).
3. **Tag Filter Bar:** An `All Pulses (N)` chip showing the total post count, followed by one chip per tag. Selecting a tag filters the list; selecting it again clears the filter. At every width the chips wrap onto as many lines as needed, so every chip is visible and nothing scrolls sideways, neither the page nor the bar. On phones (640px and narrower) the chips are 44px tall, so with the 19 chips of the mock data the bar takes 6 lines (304px) at 414px, 7 lines (356px) at 375px and 360px, and 8 lines (408px) at 320px, above the first post (a known follow-up in `stage-1-checks.md`, done in Stage 2: on phones the bar shows 3 tags and a `More tags (+N)` button, [`stage-2.md`](stage-2.md) section 4.7).
4. **Post List:** Vertically stacked post cards. Each card displays:
   - Header: Author avatar (or initials fallback badge), Display Name, `@username`, role badge, time ago (e.g. `2h ago`).
   - Content: Multi-paragraph plain-text body (line breaks preserved).
   - Tags: Category pills.
   - Action Bar: Like button (interactive with live count update) and Comment count badge (clicking navigates to `/posts/:id`).
5. **Empty State:** Icon, title, and message. With no posts it invites the user to publish the first post (wording: [`ui-polish.md`](ui-polish.md) section 1.1); with an active tag filter that matches nothing it offers a `Clear filter` button. In Stage 1 neither state can be reached through the UI (posts cannot be deleted, `Reset` restores the 20 mock posts, and filter chips only list tags that exist), so they are tested by editing browser storage: an empty post list (`[]`) for the no-posts state, and a post with an extra tag, selected and then removed with `Reset`, for the filter state.

#### Screen 2: Post Detail Screen (`/posts/:id`)
1. **Back Navigation Header:** `< Back to Feed` link providing direct return to `/`. It always goes to the feed, even when the post was opened from a profile: this is a deliberate choice, and the browser's Back button returns to the profile.
2. **Expanded Post View:**
   - Author metadata, publication timestamp, tags, and full text content.
   - Prominent interactive like button with like counter, and the comment count shown as plain text next to it.
3. **Discussion Section:**
   - Section header showing total comments (e.g. `Discussion (3)`).
   - Reply composer: single-line input (`Write a constructive reply...`, max 1000 characters) with a send button that adds a comment as the active user (Bonus).
   - Chronological list of comment cards (oldest first): Author avatar/fallback, Display Name, `@username`, relative timestamp, and comment body. The author name links to the profile; the comment avatar is not a separate link.
   - Empty comments state, in place of the list, when a post has 0 comments.
   - Unknown post id (e.g. `/posts/nope`): a "Post Not Found" message with a link back to the feed.

#### Screen 3: Profile Screen (`/profile/:username`)
1. **Profile Hero Banner & Card:**
   - Large avatar display (or high-contrast initials badge if `avatarUrl` is undefined or the image fails to load).
   - Display name, `@username`, and professional role badge.
   - Biography text.
   - Stats summary bar: post count (`Post` / `Posts`), `Likes Received`, and `Joined` date. Each value is shown above its label.
2. **Authored Posts Feed:**
   - Section title: `Activity & Posts`.
   - Filtered stream of all posts authored by this specific user.
   - Empty state message if the user has not authored any posts yet.
3. **Unknown username** (e.g. `/profile/nobody`): a "User Not Found" message with a link back to the feed. Profiles are addressed by username only (case-insensitive), so each profile has exactly one URL. A mixed-case URL such as `/profile/ALEX_AI` is replaced in history with the lower-case `/profile/alex_ai`.

---

## 2. Responsive Layout Behavior (Desktop vs. Mobile Phone)

### 2.1 Viewport Breakpoints
- **Mobile (<= 640px):** Single column of full-width cards, every link and button at least 44x44px, wrapped metadata headers, and a Navbar with icon-only `Reset` and profile buttons.
- **Touch screens (any width):** every link and button is also at least 44x44px; see [`ui-polish.md`](ui-polish.md) sections 1.2 (the tag controls) and 2 (every other control).
- **Tablet / Desktop (> 640px):** The same single column, centered in an `800px` max-width container, with a Navbar that shows the `Reset` and `@alex_ai` text labels.

### 2.2 Mobile Phone Specific Adaptations
- The Navbar stays sticky at the top at every width; on phones the `Reset` and `@alex_ai` text labels hide, leaving 44px icon buttons.
- Post metadata headers (name, username, role badge, timestamp) wrap gracefully on narrow viewports (down to 320px width) without truncation or horizontal overflow.
- Like and comment buttons are at least 44px tall; the Like button shows a red pressed state.
- Long text and unspaced strings use `overflow-wrap: break-word` to guarantee zero horizontal scroll.

---

## 3. Mock Data Architecture & Edge Cases

The application mock database resides centrally in `src/data/mockData.ts`.

### 3.1 Data Schema

```typescript
export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl?: string; // Optional: tests fallback avatar
  role: string;
  joinedAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Like {
  id: string;
  userId: string;
  postId: string;
  createdAt: string;
}

// What the screens receive: the counts are counted from the Like and Comment
// records (one source of truth), never stored on Post.
export interface EnrichedPost extends Post {
  author: User;
  likesCount: number;
  commentsCount: number;
  isLikedByCurrentUser: boolean;
}
```

### 3.2 Standard Dataset & Edge Cases
To thoroughly satisfy verification requirements, the dataset includes:

1. **User 1 (Standard):** `Alex Rivera` (`@alex_ai`), AI Research Engineer, complete avatar and multi-post history.
2. **User 2 (Missing Avatar Edge Case):** `Elena Rostova` (`@elena_dev`), Principal Systems Architect. Has no `avatarUrl` to verify that the UI gracefully renders a stylized initials fallback badge (`ER`).
3. **User 3 (Extreme Long Name Edge Case):** `Dr. Bartholomew Montgomery-Wellington III` (`@b_montgomery_wellington`), Distinguished Infrastructure Fellow. Tests viewport wrapping and layout stability on phone screens.
4. **User 4 (Zero Posts Edge Case):** `Sara Lin` (`@sara_codes`), Junior Frontend Developer, a new member with 0 authored posts to verify profile empty state. Her comment on Post 4 makes her profile reachable by clicking her name (she also comments on Posts 6, 10 and 19).
5. **Post 1 (Standard Post):** Alex's AI quantization benchmark post with multiple tags and two comments.
6. **Post 2 (Extreme Long Content Post):** Elena's multi-paragraph architecture deep dive with a plain-text numbered list, testing line breaks and overflow wrapping.
7. **Post 3 (Zero Comments Post):** Bartholomew's post with 0 comments to test the Post Detail empty comments state.
8. **Post 4 (Second post by Alex):** Gives Alex's profile more than one authored post. Its one comment is by Sara, which links to her profile.
9. **Interactive User (`@alex_ai`):** The default active author for client-side post creation and like tracking. Alex likes Posts 2 and 10, so the liked state shows on first load, and Post 1 starts unliked.
10. **User 5 (Prolific Poster):** `Priya Natarajan` (`@priya_ml`), ML Platform Engineer, with 5 posts, so her profile list is long enough to scroll.
11. **User 6 (Second Missing Avatar):** `Tomas Novak` (`@tomas_rs`), Systems Programmer, no `avatarUrl` (initials `TN`).
12. **User 7 (Older Posts Only):** `Grace Okafor` (`@grace_sre`), Staff Site Reliability Engineer. All 3 of her posts are more than a week old, so her profile shows full dates (for example `Dec 9, 2026`) instead of relative times.
13. **Users 8 and 9:** `Marco Bellini` (`@marco_mobile`, author of Post 10, the busiest discussion with 5 comments) and `Hana Kim` (`@hana_sec`), so posts, comments and likes come from more than a handful of people.
14. **Posts 5 to 20:** All older than Post 4, so the first four feed cards are Posts 1 to 4. Their ages run from 32 hours to 45 days: Posts 15 to 20 are 8 to 45 days old and show a full date. Post 14 has 0 likes; Post 10 has the most (8).
15. **Likes:** One `Like` record per user per post, and nobody likes their own post. The counts on screen are counted from these records, so they run from 0 to 8 (at most 9 users).

### 3.3 Dataset Size

| Entity | Count | Why this many |
| :--- | :--- | :--- |
| User | 9 | The four edge-case users (standard, missing avatar, long name, zero posts) plus five more: a prolific poster, a second user without an avatar, a user with only older posts, and two regular members. |
| Post | 20 | Enough for a feed that scrolls: one standard post, one long post, one with 0 comments, one with 0 likes, one busy discussion, and six posts over a week old (full dates). Every user but Sara has 1 to 5 posts. |
| Comment | 43 | Two on Post 1, one on Post 2, one on Post 4 (by Sara, the link to her profile), none on Post 3 (empty state), and 2 to 5 on each of Posts 5 to 20. |
| Like | 66 | One record per user per post (0 to 8 per post), so the like counts come from real records. Alex's likes on Posts 2 and 10 show the liked state on first load. |


---

## 4. Acceptance Criteria & Test Verification

| Acceptance Criterion | Verification Action | Expected Outcome |
| :--- | :--- | :--- |
| **AC-1: Route Navigation** | Click the post text or the comment count on a post card at `/`. | URL changes to `/posts/:id` and corresponding post and comments render. |
| **AC-2: Profile Navigation** | Click author name or avatar from any post. | URL changes to `/profile/:username` and user profile with authored posts renders. |
| **AC-3: Browser Back / Forward** | Click browser Back button after navigating to a post or profile. | Returns to `/` feed without page reload or broken state. |
| **AC-4: Page Refresh Persistence** | Refresh the browser on `/posts/p1` and `/profile/alex_ai`. | Screen cleanly reloads and maintains exact post/profile view. |
| **AC-5: Interactive Post Creation** | Submit content via the feed post composer. | New post instantly appears at the top of the feed and persists in browser memory. |
| **AC-6: Interactive Like Toggle** | Click the Like button on any post. | Like count increments/decrements with active color state change. |
| **AC-7: Mobile Responsiveness** | Open Chrome DevTools device mode at 375px (iPhone SE) and at 768px (tablet). | Nothing scrolls sideways, neither the page nor anything inside it; at 375px all buttons easily tappable (at least 44x44px); text wrapped cleanly. |
| **AC-8: Edge-Case Handling** | Inspect Dr. Bartholomew's profile and Elena's missing avatar. | Name wraps without breaking containers; initials badge displays properly. |
| **AC-9: Console Hygiene** | Audit Chrome DevTools Console during all navigations. | Zero errors, zero warnings. |

---

## 5. Development Workflow for This Stage

1. Specs, `CLAUDE.md`, and the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) are committed to `main` before any frontend code.
2. The base setup (Vite, types, mock data, context, router, shared components) is committed to `main`.
3. Each screen is built on its own branch: `feature/feed-screen`, `feature/post-detail-screen`, `feature/profile-screen`. Each fix goes on its own `fix/...` branch (for example `fix/avatar-loading-placeholder`, `fix/stage-1-polish`) and follows the same review steps. Docs-only changes go on a `docs/...` branch (for example `docs/stage-1-checks`) with the same review steps.
4. Before merging, the `code-reviewer` subagent reviews `git diff main...HEAD`, runs the type check, build, and browser checks (for a branch that changes only Markdown files, a text-only review instead; see `.claude/agents/code-reviewer.md`), and its report is saved to `reviews/<branch-name-without-prefix>-review.md` on the branch (for example `reviews/feed-screen-review.md`).
5. A branch is merged with `git merge --no-ff` only after the verdict is `APPROVED` and the user confirms.
