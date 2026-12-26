# Stage 3 Specification - DevPulse

This document specifies accounts, sign-in, permissions, profile editing, following and the personal feed for Stage 3 of DevPulse. It answers the questions in the course's Stage 3 spec guidelines. It builds on [`stage-2.md`](stage-2.md): what this file does not change stays as described there. Each later Stage 3 branch updates this file first, before its code, when it makes a decision this file leaves to it.

---

## 1. Goal

A person signs up and signs in with an email and password or with a Google account, writes under their own name, changes only their own content, edits their own profile, follows other members, and reads a feed of the people they follow. The server checks every one of these rules.

---

## 2. Scope

### 2.1 In scope
- Sign-up and sign-in with email and password; sign-in with Google (a new user is created at the first sign-in); sign-out.
- A signed token (JWT) that the server issues for both ways of signing in and checks on every request.
- Permissions on the server for every action that changes data and every address that returns private data (section 4.6).
- Editing your own name, picture and description.
- Follow and Unfollow, and a personal feed of the followed users' posts, in pages.
- Permission tests that run together with the API tests.

### 2.2 Out of scope
- Password recovery and checking that an email address belongs to the person who signs up.
- The course's bonuses: changing the password, limiting failed sign-in attempts, and cancelling a token on the server at sign-out. Limiting sign-in attempts must be added before the system goes online (Stage 5).
- Editing a comment, changing a username, email or role, deleting an account, joining a Google account with a password account.
- Lists of followers and followed users, chat and notifications (Stage 4).
- A database index for the tag filter: no gain at this number of posts.

---

## 3. User scenarios

1. **Visitor.** Someone who is not signed in reads the feed, posts and profiles. The navigation bar shows `Sign in` and `Sign up`. In place of the post composer and the comment box there is a line that invites them to sign in. Clicking like or `Follow` opens the sign-in screen.
2. **Sign up.** The person enters an email, a password, a username and a name. They are signed in at once and return to the screen they came from. **Error:** a registered email, a taken username or a short password shows a message next to the form, and everything except the password stays.
3. **Sign in.** With the right email and password the person is signed in and returns to the screen they came from. **Error:** a wrong email and a wrong password show the same message: `Email or password is wrong.`
4. **Sign in with Google.** The person clicks Google's button and chooses an account. The first time, a user is created with the name from Google; after that, the same user is signed in. **Error:** if the email belongs to an account with a password, the message says to sign in with the password.
5. **Refresh.** After a page refresh, or after the server restarts, the person is still signed in. Each browser tab has its own sign-in, and closing the tab ends it.
6. **Write.** Posts, comments and likes carry the signed-in user's name. `Edit` and `Delete` show only on the user's own posts.
7. **Moderate.** A user can delete their own comments, and any comment on their own post.
8. **Someone else's content.** A direct request to change it answers `403`, and nothing changes.
9. **The hour is over.** The next request after the token expires signs the person out and opens the sign-in screen with `Your session has ended. Please sign in again.` Text that was not sent yet is lost (section 4.7).
10. **Edit profile.** On `/settings` the user changes their name, picture link and description. The new name shows on the profile and on every post and comment.
11. **Follow.** On another member's profile the user clicks `Follow`; the button becomes `Following`, and a second click unfollows. The feed's `Following` view shows the posts of the people they follow, newest first.
12. **Empty personal feed.** Someone who follows no one sees a short message and up to 3 people to follow.
13. **Sign out.** The token is deleted from the browser and the visitor's feed shows.

---

## 4. Technical requirements

### 4.1 Stack

| Part | Choice | Why |
| :--- | :--- | :--- |
| Password hash | `argon2` (Argon2id) | The course's recommendation. It creates the salt itself and stores it, with the settings, in the hash text. |
| Token | `jose` | The course's recommendation; signs and checks the JWT. |
| Google sign-in | `google-auth-library` | The course's recommendation; checks Google's ID token on the server. |
| Google button | Google's own script, `https://accounts.google.com/gsi/client?hl=en` | Google requires its script for the button. It is the only outside script in the app and loads only on the sign-in and sign-up screens. |

The three packages are runtime `dependencies` of the server, and the frontend never imports them. The branch that installs a package vets it first (as in `stage-2.md` section 4.1) and records its exact version here:
- `argon2` 0.45.3 (MIT) and `jose` 6.3.1 (MIT): added by `feature/auth-api`. `argon2` brings a ready-made binary for macOS on Apple silicon, Linux, Windows on x64 and FreeBSD; on other systems, for example an Intel Mac, `npm ci` compiles it and needs a C++ compiler and Python.
- `google-auth-library` 11.4.1 (Apache-2.0): added by `feature/google-sign-in`. It brings 20 more packages.

### 4.2 Data model

**User** gets three fields. All three are empty for a seeded user without a password.

| Field | Type | Rules |
| :--- | :--- | :--- |
| `email` | text | Optional, unique, stored trimmed and in lower case, up to 254 characters. Private (section 4.4). |
| `passwordHash` | text | Optional. The Argon2id hash text. Never leaves the server. Empty for a Google user. |
| `googleSub` | text | Optional, unique. Google's fixed id of the account (`sub`). Never leaves the server. |

A user created in Stage 3 has an email and exactly one of `passwordHash` and `googleSub`. A new user gets an empty `bio`, no picture, the role `Member`, and today's date (UTC) as `joinedAt`.

The database client leaves `passwordHash`, `googleSub` and `email` out of every read by default. Only the sign-in and `/api/me` code asks for the ones it needs, so a hash cannot reach an answer by mistake.

**Follow** (new table)

| Field | Type | Rules |
| :--- | :--- | :--- |
| `followerId` | text | Required, foreign key to `User.id`: who follows. |
| `followedId` | text | Required, foreign key to `User.id`: who is followed. |
| `createdAt` | timestamp with time zone | Required, set by the database. |

Primary key: (`followerId`, `followedId`), so a double follow is impossible. A database check refuses a row where both are the same user. Index: `followedId`, for counting followers. A follow is deleted with either of its users (`ON DELETE CASCADE`); it means nothing without both.

**Migrations.** Two new ones: `feature/auth-api` adds the three `User` fields, and `feature/profile-follow-feed` adds `Follow`. Both only add, so existing rows stay as they are and no reset is needed.

### 4.3 Sign-up and sign-in

**Sign-up fields**

| Field | Rule | Message (`400 VALIDATION_ERROR`) |
| :--- | :--- | :--- |
| `email` | Text up to 254 characters after trimming, one `@`, no spaces or control characters, and a dot in the part after the `@`. | "Enter a valid email address." |
| `password` | Text of 8 to 128 characters, used exactly as typed (not trimmed). No rule about digits, capitals or symbols. | "Password must be 8 to 128 characters." |
| `username` | 3 to 32 characters, `a-z`, `0-9` and `_`. Capital letters are turned into lower case. | "Username must be 3 to 32 letters (a-z), digits or underscores." |
| `displayName` | 1 to 80 characters after trimming, no control characters. | "Name must be 1 to 80 characters." |

OWASP recommends at least 15 characters when there is no second factor. The minimum here is the course's 8; the form suggests a longer one.

The checks run in the order of this table, after the ones for the body and unknown fields; the first broken rule answers.

**A registered email** answers `409 EMAIL_TAKEN`, "This email is already registered. Sign in instead.", and **a taken username** `409 USERNAME_TAKEN`, "This username is taken." When both are taken, the answer is `EMAIL_TAKEN`. The unique keys in the database decide, so two sign-ups at the same moment cannot both succeed. This tells a stranger that an email is registered. The course asks for a fitting message here, and hiding it would need email messages, which are out of scope.

**Password hash.** Argon2id with OWASP's settings: 19 MiB of memory, 2 passes, 1 thread.

**Sign-in** trims the email and turns it into lower case, as sign-up does; the password is used as typed. An email or password that is missing, empty or not text answers `400`; any other wrong value, also one that breaks a sign-up rule, counts as wrong.

**Wrong email or password** both answer `401 INVALID_CREDENTIALS`, "Email or password is wrong." When the email is unknown, or belongs to a user without a password, the server still checks the password against the hash of a random text, made with the same settings when the server starts, so the time of the answer does not tell which of the two was wrong.

**Google users**
- The browser sends Google's ID token to the server. The server checks its signature, issuer, expiry and that it was made for this app's Client ID, and requires Google to have verified the email.
- The check needs Google's public keys, which the server loads from Google and keeps until they expire. If they do not arrive within 5 seconds, the answer is `503 GOOGLE_UNAVAILABLE`.
- Saved: `sub`, the email, and the name (cut to 80 characters; the username is used when Google sends no name). The picture is not saved: the user can add one on `/settings`.
- The user is recognized at the next sign-in by `sub` only, never by the email. A changed Google email does not change the saved one.
- The username is made from the name: lower case, other characters turned into `_`, up to 24 characters. If fewer than 3 usable characters are left (for example a name in Hebrew letters), it starts with `member`. If it is taken, `_` and 4 random digits are added, and if that is taken too, `_` and 7 random digits, tried up to 5 times. It never uses the email, which is private.
- **Two first sign-ins at the same moment** create one user. Both carry the same email, so the database can report any of the unique keys: after any such conflict the server first looks for the `googleSub` again, and signs that user in if it exists.
- **The email already belongs to another user:** `409 EMAIL_TAKEN`. With a password account the message is "This email is registered with a password. Sign in with your password." With another Google account, or a user who has neither, it is "This email is already registered with another account." The accounts are not joined: sign-up does not check who owns an email, so someone could register another person's address first and then share the account that this person opens with Google.

### 4.4 API contract

`User`, `Post`, `Comment` and `Error` are as in `stage-2.md` section 4.3. `User` never contains the email. New shapes:
- `Me`: `User` plus `email` (text or null). Only the user themselves gets it.
- `Session`: `{ "token": string, "user": Me }`

**New endpoints**

| Method and address | Request | Success | Errors |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | `{ email, password, username, displayName }` | `201 Session` | `400 VALIDATION_ERROR`, `409 EMAIL_TAKEN`, `409 USERNAME_TAKEN` |
| `POST /api/auth/login` | `{ email, password }` | `200 Session` | `400 VALIDATION_ERROR` "Enter your email and password." (either is missing, empty or not text), `401 INVALID_CREDENTIALS` |
| `POST /api/auth/google` | `{ credential }` (Google's ID token) | `200 Session` | `400 VALIDATION_ERROR` "Send Google's credential." (missing, empty or not text), `401 GOOGLE_SIGN_IN_FAILED`, `409 EMAIL_TAKEN`, `503 GOOGLE_UNAVAILABLE` (Google cannot be reached, or no Client ID is set) |
| `PATCH /api/me` | `{ displayName?, bio?, avatarUrl? }`, at least one | `200 Me` | `400`, `401` |
| `GET /api/me/suggestions` | - | `200 { "users": User[] }`: up to 3 users, without the current user and those they already follow, most posts first, then by username | `401` |
| `GET /api/feed?limit=&cursor=` | As `GET /api/posts`, without `tag` | `200 { "posts": Post[], "nextCursor" }` | `400`, `401` |
| `PUT /api/users/:username/follow` | - | `200 { "followersCount": number, "isFollowedByCurrentUser": true }` | `400` (yourself), `401`, `404` |
| `DELETE /api/users/:username/follow` | - | `200 { "followersCount": number, "isFollowedByCurrentUser": false }` | `401`, `404` |

**Changed endpoints**
- `GET /api/me` returns `Me` and needs a token.
- `POST`, `PATCH`, `PUT` and `DELETE` on posts, comments and likes need a token (section 4.6). Their requests and success answers stay the same.
- `GET /api/users/:username` adds `followersCount` and `followingCount` to `stats`, and `isFollowedByCurrentUser` next to `user`.
- For a visitor, `isLikedByCurrentUser` and `isFollowedByCurrentUser` are `false`.

**Profile checks:** `displayName` as in section 4.3. `bio` 0 to 300 characters after trimming ("Description must be up to 300 characters."). `avatarUrl` is `null` or an `https://` address of up to 500 characters without a username or password in it ("Picture must be a link that starts with https://."). A body without any of the three answers "Send displayName, bio or avatarUrl." An unknown field, such as `username` or `role`, is refused as in Stage 2.

**The user is never taken from the request.** No endpoint accepts a user id for "who am I"; a body with `authorId` or `userId` answers `400` "Unknown field".

### 4.5 The token (JWT)

- **Content:** `sub` (the user's id), `iat` (when it was issued), `exp` (when it ends), `iss` (`devpulse`) and `aud` (`devpulse-api`). Nothing private: the content is encoded, not encrypted.
- **Signing:** HS256 with `JWT_SECRET`. The server accepts only HS256 and requires all five fields. It does not start when `JWT_SECRET` is missing or shorter than 32 characters; the message names the variable and never its value.
- **Valid for one hour.** It is not renewed; after that the user signs in again.
- **Sent only** in the `Authorization: Bearer <token>` header. Never in a cookie or an address.
- **No header** means a visitor. **A header with a token that is changed, expired, signed otherwise or malformed, or whose user no longer exists,** answers `401 INVALID_TOKEN`, also on addresses that a visitor may read. A bad token is never treated as a visitor. `/api/health` and `/api/auth/...` do not look at the header.
- **A visitor on an address that needs sign-in** gets `401 UNAUTHENTICATED`.
- Every `401` from a missing or bad token carries the header `WWW-Authenticate: Bearer`.
- **Sign-out** deletes the token from the browser. The server keeps no list of tokens, so a copy of the token made before the sign-out works until its hour ends.
- **After a server restart** tokens stay valid, because the key is in `.env`. A new `JWT_SECRET` ends every session.

| Code | Status | Message |
| :--- | :--- | :--- |
| `UNAUTHENTICATED` | 401 | "Sign in to do this." |
| `INVALID_TOKEN` | 401 | "Your session has ended. Please sign in again." |
| `INVALID_CREDENTIALS` | 401 | "Email or password is wrong." |
| `GOOGLE_SIGN_IN_FAILED` | 401 | "Google sign-in did not work. Please try again." |
| `GOOGLE_UNAVAILABLE` | 503 | "Google sign-in is not available right now." |

**Never in an answer:** a password, a hash, `googleSub`, `JWT_SECRET`. The token is only in the `Session` answers. **Never in the log:** any of these, a token, or Google's ID token. The server log keeps the rules of `stage-2.md` section 4.4.

### 4.6 Permissions table

One row for each endpoint that changes data or returns private data. "Visitor" means no token. Every address except `/api/health` and `/api/auth/...` also answers `401 INVALID_TOKEN` to a bad token (section 4.5).

| Action | Who may | Visitor | Signed-in user who may not |
| :--- | :--- | :--- | :--- |
| Publish a post: `POST /api/posts` | Any signed-in user, under their own name | `401` | - |
| Edit a post: `PATCH /api/posts/:id` | Its author | `401` | `403` |
| Delete a post: `DELETE /api/posts/:id` | Its author | `401` | `403` |
| Comment: `POST /api/posts/:id/comments` | Any signed-in user, under their own name | `401` | - |
| Delete a comment: `DELETE /api/comments/:id` | The comment's author, and the author of the post it is on | `401` | `403` |
| Like, unlike: `PUT`, `DELETE /api/posts/:id/like` | Any signed-in user, only their own like | `401` | - |
| Follow, unfollow: `PUT`, `DELETE /api/users/:username/follow` | Any signed-in user, only their own follow | `401` | `400` for following yourself |
| Read your account: `GET /api/me` | The user themselves | `401` | - (it always answers about the token's user) |
| Edit your profile: `PATCH /api/me` | The user themselves | `401` | - (no address edits another user) |
| Personal feed: `GET /api/feed` | The user themselves | `401` | - |
| Suggestions: `GET /api/me/suggestions` | The user themselves | `401` | - |
| Sign up, sign in: `POST /api/auth/...` | Everyone | allowed | allowed |

Reading posts, comments, tags and profiles is public.

**Order of the checks.** When one request breaks several rules, the first in this order answers: the body checks for every endpoint (`415`, `413`, `INVALID_JSON`), then the token (`401`), then not found (`404`), then not allowed (`403`), then the input (`400`). So a visitor cannot learn from a write which posts exist, and learns nothing about the input rules. The server refuses every visitor's request that is not a read, whatever its address (except under `/api/auth/`), so a new endpoint that writes is protected before it has a row here; an unknown address therefore answers a visitor's write with `401` too. The message of the `403` for a comment is "You can only delete your own comments and comments on your own posts."; the other `403` keeps its Stage 2 text.

### 4.7 Screens

- **Routes:** `/auth/login`, `/auth/register` and `/settings`. A signed-in user who opens the first two goes on to `next` (see "Coming back"), or to the feed. A visitor who opens `/settings` goes to `/auth/login`.
- **Where the token lives:** `sessionStorage`. It stays after a refresh and is deleted when the tab closes. If the browser blocks storage, the sign-in lasts until the next refresh. Any code that runs in the page could read it, so user text is always shown as text, never as HTML. When Back brings a whole page back from the browser's memory and the stored token has changed since, the page loads again, so a page from before a sign-out is never signed in.
- **Who is signed in:** when the app opens with a token it asks `GET /api/me`. Without a token it does not ask, and shows the visitor's screens. The rules of `stage-2.md` section 4.7 for a slow or failed `/api/me` stay.
- **Coming back:** a link to sign-in carries the current screen as `?next=/posts/p1`. Only an address inside the app is accepted. The check looks at the result: `new URL(next, location.origin)` must have the app's own origin, only its path, query and hash are used, and that path must start with exactly one `/`. Anything else leads to the feed: `//evil.example`, the same with a tab inside, `/.//evil.example` (its origin is the app's, but the path that is left is an outside address), and a value that `new URL` cannot read. So do the two sign-in addresses themselves. A sign-in that was opened from that screen goes back in the history instead of adding the screen a second time. `feature/auth-screens` teaches the router to separate the path from the query, which it does not do before.
- **A `401 INVALID_TOKEN`, from any request,** deletes the token and opens `/auth/login` with the session message and `next`, but only if the token that request carried is still the current one. A late answer to a request from an older session changes nothing. Text that was typed and not sent is lost; keeping drafts is not part of this stage.
- **Forms:** real labels, `autocomplete` values (`email`, `username`, `name`, `new-password`, `current-password`) so password managers work, a button that shows `Signing in...` or `Creating account...` and is disabled while it waits, and errors in a `role="alert"` line. After a failed sign-in or sign-up the password field is emptied and gets the focus. An answer that arrives after the person has left the form is ignored.
- **Google's button** shows below the form on both screens, only when a Client ID is set. The script loads when one of these screens opens. Google draws the button with a fixed width of 200 to 400 pixels, so the app draws it again when the width of the form changes (a rotated phone, a resized window). Its text, and the name a screen reader reads for it, are always English, like the app. Google also sets its height: about 40 pixels, an exception to the 44-pixel rule for phones. If the script does not load, "Google sign-in is not available right now." shows in its place. After a refusal the message shows in the form, and what was typed stays.
- **Google not available:** a `503` with the code `GOOGLE_UNAVAILABLE` shows its own message on the sign-in and sign-up screens. This is the one exception to the rule of `stage-2.md` section 4.7 that a `5xx` shows `Could not reach the server.`
- **Navigation bar:** a visitor sees `Sign in` and `Sign up`; a signed-in user sees their profile pill. `Sign out` is on the user's own profile, next to `Settings`, and on `/settings`.
- **Feed:** a signed-in user sees the switch `Everyone` / `Following` above the posts. `Following` shows `GET /api/feed` without the tag filter. The user's own posts are not in it, so a post published there switches the feed to `Everyone`, where it shows. The tag bar shows only in `Everyone`. Like the tag filter, the choice is not kept when the person leaves the screen.
- **Empty personal feed:** following no one, or people without posts, shows a message and up to 3 suggestions, each with a `Follow` button. After a follow the list stays, so several people can be followed, and `Show their posts` loads the feed.
- **`/settings`:** the name, the picture link and the description in one form with `Save`; an empty picture link means no picture. `Saved.` or the server's message shows below it, and the navigation bar shows the new name and picture at once. A picture that does not load shows the initials; the browser does not tell the picture's site which screen is open (`referrerpolicy`).
- **`Follow` button:** it changes to `Following` when the server has answered. After a failure it stays as it was, with "This was not saved. Please try again." The profile shows the number of followers and followed users.
- **Buttons that would be refused are not shown,** with one exception: a visitor sees like and `Follow`, which open the sign-in screen. Your own profile has no `Follow` button. This is for convenience only; the server decides.

### 4.8 Follow and personal feed

- Following yourself answers `400 VALIDATION_ERROR` "You cannot follow yourself."
- Following twice and unfollowing someone you do not follow change nothing and answer `200` with the current state, like the likes.
- The personal feed has the posts of followed users only, newest first, in the pages and with the cursor of `stage-2.md` section 4.6. An unfollow removes that user's posts from the next load.

### 4.9 Runtime environment

New variables in `.env`; `.env.example` lists the names only:

| Variable | Required | Use |
| :--- | :--- | :--- |
| `JWT_SECRET` | Yes | The key that signs the tokens. A long random value; `.env.example` has the command that prints one. `feature/auth-api` adds it to the setup steps in `CLAUDE.md` and `README.md`. |
| `SEED_USER_PASSWORD` | No | The password of the seeded users, set when the seed runs. Empty: the seed removes it, and they cannot sign in (section 4.10). |
| `VITE_GOOGLE_CLIENT_ID` | No | Google's Client ID, used by the browser and the server. Not a secret. Empty: the Google button is not shown. |

Only names that start with `VITE_` reach the browser, so no secret may have that prefix.

**Google Client ID:** the user creates it in Google Cloud Console (type "Web application") with the origins `http://localhost`, `http://localhost:3000` (development) and `http://localhost:4173` (preview).

### 4.10 Seed users

- The 9 seeded users and all their content stay.
- When `SEED_USER_PASSWORD` is set (8 to 128 characters), `npm run db:seed` gives each seeded user the email `<username>@example.com` and a hash of that password. `example.com` is reserved for examples, so no real person has these addresses. Running the seed again with another value changes the password.
- When it is empty, the seed removes the emails and hashes of the seeded users, so they cannot sign in, also when an earlier seed had set a password. The change takes effect when the seed runs, not when the variable changes; a token that was already issued works until its hour ends.
- With any other value outside 8 to 128 characters the seed stops with a fixed message before it writes anything.
- If someone else already signed up with one of these addresses, the seed leaves that seeded user without an email and a password, prints the username, and goes on.
- The fixed current user of Stage 2 (`server/currentUser.ts`) is removed by `feature/permissions`. Until then, a request without a token still acts as `@alex_ai`, so `main` keeps working between the branches. A bad token already answers `401`.

### 4.11 Tests

- `npm run test:api` runs the API and permission tests together. They need no `JWT_SECRET`: the app is built with a random test key.
- Each test file signs up its own users, with made-up `example.com` addresses, and deletes exactly the rows it created, users included. The row counts of all tables, now with users and follows, are the same before and after.
- Every row of section 4.6 has a test for a visitor (`401`), for a user who may not (`403`, and the row is unchanged), and for the user who may.
- Tokens: changed in the middle, expired, signed with another key, signed with another algorithm, unsigned (`alg: none`), a wrong issuer or audience, and a user who no longer exists.
- No answer contains a password, a hash or a private field; no log line contains a password or a token.
- **Signed-in checks in the browser** (by the agent and the reviewer) use a user they sign up themselves in the app: a username that starts with `review_`, an `example.com` address and a made-up password. `npm run test:remove-user -- <username>` (added by `feature/auth-screens`) deletes that user with their posts, comments, likes and follows. It refuses a username that does not start with `review_`, an email outside `example.com`, and a seeded user. Nobody needs `SEED_USER_PASSWORD` for this.
- Google: the app receives its Google check as a parameter, and the endpoint's tests pass a stand-in. The check itself is tested with Google's library and a key made in the test. The tests never contact Google. The real sign-in is checked by hand.

---

## 5. Planning decisions (the course's questions)

| Question | Decision |
| :--- | :--- |
| What does someone who is not signed in see? | They read everything public; every change leads to sign-in (sections 3 and 4.6). |
| A Google account whose email is already registered? | Refused with a message; the accounts are not joined (section 4.3). |
| The Stage 2 seed users and their content? | They stay. They can sign in only when the last seed ran with `SEED_USER_PASSWORD` set (section 4.10). |
| The Stage 2 way of knowing the current user? | Removed; the token decides (section 4.10). |
| Who may delete a comment? | Its author and the post's author (section 4.6). |
| The personal feed of someone who follows no one? | A message and up to 3 people to follow (section 4.7). |
| The token expires during use? | Signed out, sent to sign-in with a message (section 4.7). |

---

## 6. Acceptance criteria

The results go in `specs/stage-3-checks.md`.

| ID | Criterion |
| :--- | :--- |
| AC3-1 | A person can sign up with email and password, sign out, and sign in again. |
| AC3-2 | A registered email, a short password and a wrong password each show a fitting message; a wrong email and a wrong password give the same answer. |
| AC3-3 | Signing in with Google works; several sign-ins with one account create one user. |
| AC3-4 | A Google account whose email belongs to a password account is refused, and neither account changes. |
| AC3-5 | After a page refresh and after a server restart the user is still signed in; after sign-out the token is gone from the browser. |
| AC3-6 | The `User` table holds only Argon2id hashes, no answer contains a password or a hash, and no log line contains a password, a hash or a token. |
| AC3-7 | Every row of the permissions table answers as written, for a visitor, a user who may not and a user who may. |
| AC3-8 | A request to delete another user's post answers `403`, and the post stays. |
| AC3-9 | A visitor changes no data. |
| AC3-10 | A token that was changed, has expired, or uses another algorithm answers `401`. |
| AC3-11 | The token is only in `sessionStorage` and in the `Authorization` header, never in an address or a cookie. |
| AC3-12 | New posts, comments and likes carry the signed-in user, whatever the request body says. |
| AC3-13 | A user edits only their own name, picture and description, and the change shows on their posts. |
| AC3-14 | After Follow the person's posts are in the personal feed, and after Unfollow they are not. Following yourself is refused, and a double follow leaves one row. |
| AC3-15 | The personal feed comes in pages of 10, newest first; an empty one shows a message and suggestions. |
| AC3-16 | `npm run test:api` passes with one command, contacts no Google server, and leaves the row counts unchanged. |
| AC3-17 | `git log --all --oneline -- .env` prints nothing, and `git grep "JWT_SECRET="` shows no value. |
| AC3-18 | Every screen works at 320, 375, 768 and 1280px with nothing scrolling sideways, `tests/navigation-headed.sh` passes, and the console shows no errors or warnings in normal use. |
| AC3-19 | A fresh clone starts with the steps in `CLAUDE.md` plus a `.env` file. |
| AC3-20 | Every Stage 3 change went through a branch, a saved review that ends in `APPROVED`, and a `--no-ff` merge, and GitHub's `main` matches. |

---

## 7. How to test

| ID | Action | Expected result |
| :--- | :--- | :--- |
| AC3-1, 2 | In the app: sign up, sign out, sign in; repeat with the same email, a 7-character password and a wrong password. API tests for the same cases. | Signed in; the messages of section 4.3; equal answers for a wrong email and a wrong password. |
| AC3-3, 4 | By hand with a real Google account, twice; then count the users with that `googleSub`. API tests with the stand-in, also for the email clash. | One user; `409` for the clash and unchanged rows. |
| AC3-5 | Sign in, refresh, restart `npm run dev:server`, refresh, sign out; look at Session storage in DevTools. | Signed in until the sign-out; then no token. |
| AC3-6 | A script that prints only how many hashes start with `$argon2id$` and how many do not; API tests that search every answer and the log. | 0 others; nothing found. |
| AC3-7, 8, 9, 12 | API tests, one group per row of section 4.6. By hand, as in the course's checklist: two accounts in two tabs, "Copy as fetch" of a delete, another user's post id, then without the `authorization` line. | As in the table; `403`, the post stays; `401`. |
| AC3-10 | API tests with the tokens of section 4.11. | `401 INVALID_TOKEN` each time. |
| AC3-11 | DevTools: Application tab and the addresses in the Network tab. | Only in Session storage and the header. |
| AC3-13 to 15 | API tests; in the app: edit the profile, follow, open `Following`, unfollow. | As in the criteria. |
| AC3-16 | Read the counts, run `npm run test:api`, read them again. | All pass; equal counts. |
| AC3-17 | Run the two commands. | No lines; only empty values or text about the command. |
| AC3-18 | The navigation test at its three sizes and at 320x700, as a visitor and signed in (`SIGNED_IN=1`); use every screen with the console open. | All pass; 0 errors, 0 warnings. |
| AC3-19 | Clone into a new folder and follow `CLAUDE.md`. | The app opens and a sign-in works. |
| AC3-20 | `git log --oneline --graph`, `reviews/`, `git ls-remote origin main`. | One merge and one approved report per branch; the remote matches. |

---

## 8. Branches

In this order, except that 6 was built before 5; each follows the workflow in `CLAUDE.md`.

1. `chore/stage-3-setup`: this spec, `product.md`, `CLAUDE.md`, `.env.example` and the reviewer's Stage 3 checks. No app code.
2. `feature/auth-api`: `argon2` and `jose`, the `User` migration, sign-up, sign-in, the token check, the seed passwords, and their tests.
3. `feature/auth-screens`: sign-in and sign-up screens, the token in the browser, and `/settings` with `Sign out` only. Without a token the app still asks `/api/me` and shows `@alex_ai`'s screens, as before, now with `Sign in` and `Sign up` in the navigation bar.
4. `feature/permissions`: the fixed user is removed; `401` and `403` on every write; the visitor's screens, and no `/api/me` without a token; a test for every row of section 4.6.
5. `feature/google-sign-in`: `google-auth-library`, the endpoint and the button.
6. `feature/profile-follow-feed`: the `Follow` migration, profile editing on `/settings`, following and the personal feed.
7. `feature/profile-sign-out` and `fix/google-button-english`: `Sign out` on the own profile, and Google's button in English. Both came from the user's own check of the app.
8. `chore/stage-3-checks`: the full checklist, recorded in `specs/stage-3-checks.md`, and the README.
