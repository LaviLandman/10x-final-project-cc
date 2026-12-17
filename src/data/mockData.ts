import { User, Post, Comment, Like } from '../types';

/** ISO time a number of hours before the page loaded (fractions allowed). */
const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    username: 'alex_ai',
    displayName: 'Alex Rivera',
    bio: 'AI researcher and open-source enthusiast. Building small models that punch above their weight. Exploring quantization and local edge inference.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'AI Research Engineer',
    joinedAt: 'March 2026',
  },
  {
    id: 'u2',
    username: 'elena_dev',
    displayName: 'Elena Rostova',
    bio: 'Distributed systems architect. Obsessed with zero-latency streaming pipelines, zero-dependency tools, and clean TypeScript boundaries.',
    avatarUrl: undefined, // Missing avatar edge case -> tests initials fallback badge "ER"
    role: 'Principal Systems Architect',
    joinedAt: 'January 2026',
  },
  {
    id: 'u3',
    username: 'b_montgomery_wellington',
    displayName: 'Dr. Bartholomew Montgomery-Wellington III', // Extreme long name edge case
    bio: 'Cloud infrastructure fellow, distributed systems veteran, and author of High-Throughput Microkernels. Investigating cache coherence over multi-region deployments.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Distinguished Infrastructure Fellow',
    joinedAt: 'November 2025',
  },
  {
    id: 'u4',
    username: 'sara_codes',
    displayName: 'Sara Lin',
    bio: 'Frontend developer and accessibility advocate. Learning browser internals, canvas rendering, and reactive state stores.',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'Junior Frontend Developer',
    joinedAt: 'December 2026',
  },
  {
    id: 'u5',
    username: 'priya_ml',
    displayName: 'Priya Natarajan',
    bio: 'ML platform engineer. Data checks, feature pipelines, and repeatable training runs.',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    role: 'ML Platform Engineer',
    joinedAt: 'October 2026', // Prolific poster: 5 posts, so her profile list scrolls
  },
  {
    id: 'u6',
    username: 'tomas_rs',
    displayName: 'Tomas Novak',
    bio: 'Systems programmer. Rust, WebAssembly, and tests that find the bugs I did not think of.',
    avatarUrl: undefined, // Second user without an avatar (initials "TN")
    role: 'Systems Programmer',
    joinedAt: 'November 2026',
  },
  {
    id: 'u7',
    username: 'grace_sre',
    displayName: 'Grace Okafor',
    bio: 'Site reliability engineer. Runbooks, alerts that matter, and blameless postmortems.',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    role: 'Staff Site Reliability Engineer',
    joinedAt: 'September 2026', // All her posts are over a week old, so her profile shows full dates
  },
  {
    id: 'u8',
    username: 'marco_mobile',
    displayName: 'Marco Bellini',
    bio: 'Mobile developer. Offline-first apps, fast start times, and phones that are five years old.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'Senior Mobile Developer',
    joinedAt: 'November 2026', // Author of the busiest discussion (5 comments on p10)
  },
  {
    id: 'u9',
    username: 'hana_sec',
    displayName: 'Hana Kim',
    bio: 'Application security engineer. Threat models, dependency hygiene, and secure defaults.',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    role: 'Application Security Engineer',
    joinedAt: 'August 2026',
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    authorId: 'u1',
    content: `Just wrapped up benchmarking 4-bit vs 8-bit quantization on local edge devices.\n\nThe surprising outcome: for reasoning tasks under 14B parameters, AWQ quantization preserved 98.4% of evaluation perplexity while reducing VRAM memory footprints by 43%!\n\nAre you prioritizing memory bandwidth or raw token throughput in your local deployments?`,
    tags: ['AI', 'Quantization', 'Benchmarking'],
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
  },
  {
    id: 'p2',
    authorId: 'u2',
    content: `Deep dive: Why we chose a zero-dependency client router for our high-criticality dashboard.\n\nThird-party routing suites frequently introduce unnecessary bundle bloat, complex context re-renders, and breaking API changes between major releases.\n\nBy leveraging the native Browser History API directly (pushState + popstate event listeners), we achieved:\n1. 0 KB external dependency footprint.\n2. Sub-millisecond route transitions.\n3. Complete transparency over deep-link hydration.\n4. Bulletproof Back/Forward browser history behavior.\n\nSometimes the best dependency is no dependency at all. Keep your foundational architecture simple and inspect what the standard web platform gives you for free.`, // Extreme long post edge case
    tags: ['Architecture', 'TypeScript', 'WebStandards', 'Performance'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
  },
  {
    id: 'p3',
    authorId: 'u3',
    content: `Testing edge cache invalidation across 12 worldwide edge nodes using lightweight HTTP stale-while-revalidate headers. Consistent latency drops across all regions.\n\nNo comments yet on this exploratory pulse - feel free to chime in with your experience.`, // Tests zero comments edge case
    tags: ['Cloud', 'Networking', 'Edge'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hours ago
  },
  {
    id: 'p4',
    authorId: 'u1',
    content: `Pro-tip for building accessible interfaces in pure React: always verify your interactive controls respond cleanly to keyboard focus, preserve native tab order, and provide ARIA fallbacks for screen readers.`,
    tags: ['React', 'Accessibility', 'A11y'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(), // 28 hours ago
  },
  // Posts below p4 are all older, so the first four feed cards stay p1 to p4
  {
    id: 'p5',
    authorId: 'u5',
    content: `We moved our feature store from nightly batch jobs to streaming updates. Training-serving skew dropped to almost zero, but the on-call load went up. Worth it so far.\n\nHas anyone found a clean way to backfill features without replaying a week of events?`,
    tags: ['MLOps', 'Python'],
    createdAt: hoursAgo(32),
  },
  {
    id: 'p6',
    authorId: 'u9',
    content: `Reminder after this week's package incident: commit your lockfile, install with npm ci in CI, and pin exact versions for anything that runs at build time.\n\nA caret range is a promise that someone else's next release is safe.`,
    tags: ['Security', 'npm'],
    createdAt: hoursAgo(40),
  },
  {
    id: 'p7',
    authorId: 'u6',
    content: `Ported our image diff tool from JavaScript to Rust compiled to WebAssembly. Same output, 6x faster on large screenshots, and the bundle grew by only 90 KB.`,
    tags: ['Rust', 'WebAssembly'],
    createdAt: hoursAgo(52),
  },
  {
    id: 'p8',
    authorId: 'u2',
    content: `Backpressure lesson of the week: if your consumer cannot keep up, slow the producer down on purpose. Silent queue growth turns a small delay into an outage two hours later.`,
    tags: ['Streaming', 'Kafka'],
    createdAt: hoursAgo(72),
  },
  {
    id: 'p9',
    authorId: 'u5',
    content: `Our model eval harness now runs on every pull request. 200 fixed prompts, scored against the last release. It caught two regressions in its first week that nobody had noticed by hand.`,
    tags: ['MLOps', 'Evaluation'],
    createdAt: hoursAgo(80),
  },
  {
    id: 'p10',
    authorId: 'u8',
    content: `Offline-first sync for our mobile app is finally stable. Every change is stored locally with a timestamp, and the server merges by field, not by record.\n\nConflicts dropped from dozens a day to about one a week.`,
    tags: ['Mobile', 'OfflineFirst'],
    createdAt: hoursAgo(96), // Busiest discussion: 5 comments
  },
  {
    id: 'p11',
    authorId: 'u1',
    content: `Distilled a 7B model into a 1.5B student for one narrow task: tagging support tickets. The student keeps 96% of the accuracy and answers in a quarter of the time.`,
    tags: ['AI', 'Distillation'],
    createdAt: hoursAgo(110),
  },
  {
    id: 'p12',
    authorId: 'u5',
    content: `We cut our GPU bill by 30% with one change: shut down idle training nodes after 15 minutes instead of 2 hours.`,
    tags: ['GPU', 'Cost'],
    createdAt: hoursAgo(120),
  },
  {
    id: 'p13',
    authorId: 'u9',
    content: `Ran our first threat-modeling session for a new feature before writing any code. One hour, five people, a whiteboard. We found two data flows that nobody had planned to protect.`,
    tags: ['Security', 'ThreatModeling'],
    createdAt: hoursAgo(144),
  },
  {
    id: 'p14',
    authorId: 'u6',
    content: `Property-based tests found a bug in our date parser that 300 example tests had missed. Leap years, of course.`,
    tags: ['Testing', 'Rust'],
    createdAt: hoursAgo(155), // No likes: a 0 like count
  },
  {
    id: 'p15',
    authorId: 'u7',
    content: `Rewrote our on-call runbooks so that each one starts with a single command to check the current state. Average time to the first useful action dropped from 12 minutes to 3.`,
    tags: ['SRE', 'OnCall'],
    createdAt: hoursAgo(192), // 8 days: from here on, posts show a full date
  },
  {
    id: 'p16',
    authorId: 'u7',
    content: `Our postmortems no longer name a single root cause. We list the contributing factors instead. The discussions got shorter and more honest.`,
    tags: ['SRE', 'Postmortems'],
    createdAt: hoursAgo(288),
  },
  {
    id: 'p17',
    authorId: 'u5',
    content: `Shared GPU clusters need a queue that people trust. We publish the queue and the expected start time for every job. Complaints dropped once people could see where they stood.`,
    tags: ['GPU', 'Scheduling'],
    createdAt: hoursAgo(432),
  },
  {
    id: 'p18',
    authorId: 'u7',
    content: `Deleted 40% of our alerts last quarter. If nobody acted on an alert in 90 days, it went. Pages per week halved, and we missed nothing.`,
    tags: ['SRE', 'Alerting'],
    createdAt: hoursAgo(600),
  },
  {
    id: 'p19',
    authorId: 'u8',
    content: `App start time went from 2.8s to 1.1s on older phones. Most of the gain came from loading one screen at a time instead of everything at launch.`,
    tags: ['Mobile', 'Performance'],
    createdAt: hoursAgo(792),
  },
  {
    id: 'p20',
    authorId: 'u5',
    content: `First post here. I work on ML platforms, mostly the less glamorous parts: data checks, feature pipelines, and making training runs repeatable. Looking forward to learning from you all.`,
    tags: ['MLOps', 'DataQuality'],
    createdAt: hoursAgo(1080), // Oldest post
  },
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'c1',
    postId: 'p1',
    authorId: 'u2',
    content: 'Fascinating findings Alex! Did you observe any degraded token streaming speeds when running AWQ compared to GGUF on ARM-based silicon?',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: 'c2',
    postId: 'p1',
    authorId: 'u3',
    content: 'Memory bandwidth is almost always the hard bottleneck on low-power inference hardware. A 43% VRAM reduction gives headroom to bump batch sizes significantly.',
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: 'c3',
    postId: 'p2',
    authorId: 'u1',
    content: 'Completely agree Elena. Web standards have evolved tremendously over the last decade. Native pushState with React state feels incredibly clean and lightweight.',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'c4',
    postId: 'p4',
    authorId: 'u4', // Sara has 0 posts; this comment gives her profile a link (via her name)
    content: 'Great tip, Alex. I would add one more check: run through every screen with a screen reader at least once before release, and make sure focus outlines stay visible in high-contrast mode.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
  {
    id: 'c5',
    postId: 'p5',
    authorId: 'u2',
    content: 'We snapshot the stream state daily and replay only from the last snapshot. Backfills went from hours to minutes.',
    createdAt: hoursAgo(30),
  },
  {
    id: 'c6',
    postId: 'p5',
    authorId: 'u7',
    content: 'Track the on-call load per pipeline, not per team. It shows which streams are worth the cost.',
    createdAt: hoursAgo(26),
  },
  {
    id: 'c7',
    postId: 'p5',
    authorId: 'u1',
    content: 'Did the skew show up in offline metrics first, or only in production?',
    createdAt: hoursAgo(20),
  },
  {
    id: 'c8',
    postId: 'p6',
    authorId: 'u4',
    content: 'Saving this. Is npm audit enough, or do you check each new package by hand too?',
    createdAt: hoursAgo(38),
  },
  {
    id: 'c9',
    postId: 'p6',
    authorId: 'u9',
    content: 'Both. npm audit for known issues, and a quick look at the maintainers and release history before adding anything new.',
    createdAt: hoursAgo(37),
  },
  {
    id: 'c10',
    postId: 'p6',
    authorId: 'u6',
    content: 'We also block install scripts by default and allow them per package.',
    createdAt: hoursAgo(30),
  },
  {
    id: 'c11',
    postId: 'p7',
    authorId: 'u8',
    content: 'Did you have to change how the images are passed in? Copying big buffers across the boundary used to eat most of the gain for us.',
    createdAt: hoursAgo(50),
  },
  {
    id: 'c12',
    postId: 'p7',
    authorId: 'u6',
    content: 'Yes, we pass a shared buffer now. The first version copied everything and was barely faster.',
    createdAt: hoursAgo(49),
  },
  {
    id: 'c13',
    postId: 'p8',
    authorId: 'u3',
    content: 'Same lesson here, learned at 3am. Alert on consumer lag, not on queue size.',
    createdAt: hoursAgo(70),
  },
  {
    id: 'c14',
    postId: 'p8',
    authorId: 'u5',
    content: 'We cap the queue and reject new work with a clear error. Callers retry, and nothing piles up.',
    createdAt: hoursAgo(60),
  },
  {
    id: 'c15',
    postId: 'p9',
    authorId: 'u1',
    content: 'How do you keep the 200 prompts from going stale?',
    createdAt: hoursAgo(78),
  },
  {
    id: 'c16',
    postId: 'p9',
    authorId: 'u5',
    content: 'We review them once a month and swap out any that every model gets right.',
    createdAt: hoursAgo(77),
  },
  {
    id: 'c17',
    postId: 'p10',
    authorId: 'u2',
    content: 'Field-level merge is the right call. Did you need a clock per device, or are server timestamps enough?',
    createdAt: hoursAgo(94),
  },
  {
    id: 'c18',
    postId: 'p10',
    authorId: 'u8',
    content: 'Server timestamps plus a per-device counter. Device clocks were too far off to trust.',
    createdAt: hoursAgo(93),
  },
  {
    id: 'c19',
    postId: 'p10',
    authorId: 'u4',
    content: 'This is really clear. Is there a write-up I can read about the merge rules?',
    createdAt: hoursAgo(80),
  },
  {
    id: 'c20',
    postId: 'p10',
    authorId: 'u6',
    content: 'We tried record-level merge first and lost edits every day. Field-level fixed it.',
    createdAt: hoursAgo(70),
  },
  {
    id: 'c21',
    postId: 'p10',
    authorId: 'u1',
    content: 'Great result. One conflict a week is low enough to resolve by hand.',
    createdAt: hoursAgo(50),
  },
  {
    id: 'c22',
    postId: 'p11',
    authorId: 'u5',
    content: 'How much labelled data did the student need?',
    createdAt: hoursAgo(108),
  },
  {
    id: 'c23',
    postId: 'p11',
    authorId: 'u1',
    content: 'About 20,000 examples, all labelled by the 7B teacher.',
    createdAt: hoursAgo(107),
  },
  {
    id: 'c24',
    postId: 'p11',
    authorId: 'u9',
    content: 'Did you test the student on tickets with personal data? Smaller models sometimes repeat what they saw in training.',
    createdAt: hoursAgo(90),
  },
  {
    id: 'c25',
    postId: 'p12',
    authorId: 'u7',
    content: 'Simple and effective. Did start-up time become a problem?',
    createdAt: hoursAgo(118),
  },
  {
    id: 'c26',
    postId: 'p12',
    authorId: 'u5',
    content: 'A little. Nodes take 4 minutes to come back, which the team accepted.',
    createdAt: hoursAgo(116),
  },
  {
    id: 'c27',
    postId: 'p13',
    authorId: 'u7',
    content: 'We do the same, and we keep the diagram next to the code so it stays current.',
    createdAt: hoursAgo(140),
  },
  {
    id: 'c28',
    postId: 'p13',
    authorId: 'u2',
    content: 'Which method did you use, or was it free-form?',
    createdAt: hoursAgo(130),
  },
  {
    id: 'c29',
    postId: 'p14',
    authorId: 'u3',
    content: 'Leap years and time zones. The two classic traps.',
    createdAt: hoursAgo(150),
  },
  {
    id: 'c30',
    postId: 'p14',
    authorId: 'u8',
    content: 'Which library do you use for property-based tests in Rust?',
    createdAt: hoursAgo(140),
  },
  {
    id: 'c31',
    postId: 'p15',
    authorId: 'u2',
    content: 'Starting with a check command is a great rule. Do the runbooks live next to the code?',
    createdAt: hoursAgo(190),
  },
  {
    id: 'c32',
    postId: 'p15',
    authorId: 'u7',
    content: 'Yes, in the same repository as the service, so they are reviewed with every change.',
    createdAt: hoursAgo(189),
  },
  {
    id: 'c33',
    postId: 'p15',
    authorId: 'u5',
    content: 'Copying this for our ML pipelines.',
    createdAt: hoursAgo(170),
  },
  {
    id: 'c34',
    postId: 'p16',
    authorId: 'u9',
    content: 'Interesting. Did the action items change too?',
    createdAt: hoursAgo(280),
  },
  {
    id: 'c35',
    postId: 'p16',
    authorId: 'u7',
    content: 'Yes. Fewer \'be more careful\' items, and more changes to tools and alerts.',
    createdAt: hoursAgo(279),
  },
  {
    id: 'c36',
    postId: 'p17',
    authorId: 'u8',
    content: 'Visibility fixes half of most scheduling problems.',
    createdAt: hoursAgo(430),
  },
  {
    id: 'c37',
    postId: 'p17',
    authorId: 'u1',
    content: 'Do you let people jump the queue for urgent jobs?',
    createdAt: hoursAgo(420),
  },
  {
    id: 'c38',
    postId: 'p18',
    authorId: 'u2',
    content: 'Bold move. Did you keep the deleted alerts anywhere, just in case?',
    createdAt: hoursAgo(598),
  },
  {
    id: 'c39',
    postId: 'p18',
    authorId: 'u7',
    content: 'They are in version control, so any of them can come back in a minute.',
    createdAt: hoursAgo(597),
  },
  {
    id: 'c40',
    postId: 'p19',
    authorId: 'u6',
    content: 'Loading screens on demand is the most underrated trick in mobile apps.',
    createdAt: hoursAgo(790),
  },
  {
    id: 'c41',
    postId: 'p19',
    authorId: 'u4',
    content: 'Did you measure on real old phones or in an emulator?',
    createdAt: hoursAgo(700),
  },
  {
    id: 'c42',
    postId: 'p20',
    authorId: 'u1',
    content: 'Welcome Priya! The less glamorous parts are where most of the real work is.',
    createdAt: hoursAgo(1070),
  },
  {
    id: 'c43',
    postId: 'p20',
    authorId: 'u2',
    content: 'Welcome! Repeatable training runs is a topic I would love to read more about.',
    createdAt: hoursAgo(1060),
  },
];

/**
 * Who liked each post. At most one like per user per post, and nobody likes their own post.
 * The like counts on screen are counted from the Like records built below (see enrichPost in AppContext).
 * Alex (u1, the active user) likes only p2 and p10, so the liked state shows on first load and p1 starts unliked.
 */
const LIKED_BY: Record<string, string[]> = {
  p1: ['u2', 'u3', 'u5', 'u8', 'u9'],
  p2: ['u1', 'u3', 'u4', 'u5', 'u6', 'u8', 'u9'],
  p3: ['u2'],
  p4: ['u2', 'u4', 'u9'],
  p5: ['u2', 'u3', 'u8', 'u9'],
  p6: ['u2', 'u3', 'u5', 'u6', 'u7', 'u8'],
  p7: ['u2', 'u5'],
  p8: ['u3', 'u5', 'u6', 'u7', 'u9'],
  p9: ['u6', 'u8'],
  p10: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u9'],
  p11: ['u2', 'u4', 'u5', 'u9'],
  p12: ['u9'],
  p13: ['u2', 'u3', 'u7'],
  p14: [], // 0 likes
  p15: ['u2', 'u3', 'u5', 'u8'],
  p16: ['u2', 'u6', 'u9'],
  p17: ['u6', 'u8'],
  p18: ['u3', 'u9'],
  p19: ['u5'],
  p20: ['u6', 'u8', 'u9'],
};

/** One Like record per entry above, 5 minutes apart, starting 5 minutes after the post. */
export const INITIAL_LIKES: Like[] = INITIAL_POSTS.flatMap((post) =>
  (LIKED_BY[post.id] ?? []).map((userId, i) => ({
    userId,
    postId: post.id,
    createdAt: new Date(new Date(post.createdAt).getTime() + (i + 1) * 5 * 60_000).toISOString(),
  }))
).map((like, i) => ({ id: `l${i + 1}`, ...like }));
