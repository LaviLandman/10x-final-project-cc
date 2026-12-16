import { User, Post, Comment, Like } from '../types';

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
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    authorId: 'u1',
    content: `Just wrapped up benchmarking 4-bit vs 8-bit quantization on local edge devices.\n\nThe surprising outcome: for reasoning tasks under 14B parameters, AWQ quantization preserved 98.4% of evaluation perplexity while reducing VRAM memory footprints by 43%!\n\nAre you prioritizing memory bandwidth or raw token throughput in your local deployments?`,
    tags: ['AI', 'Quantization', 'Benchmarking'],
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
    likesCount: 14,
    commentsCount: 2,
  },
  {
    id: 'p2',
    authorId: 'u2',
    content: `Deep dive: Why we chose a zero-dependency client router for our high-criticality dashboard.\n\nThird-party routing suites frequently introduce unnecessary bundle bloat, complex context re-renders, and breaking API changes between major releases.\n\nBy leveraging the native Browser History API directly (pushState + popstate event listeners), we achieved:\n1. 0 KB external dependency footprint.\n2. Sub-millisecond route transitions.\n3. Complete transparency over deep-link hydration.\n4. Bulletproof Back/Forward browser history behavior.\n\nSometimes the best dependency is no dependency at all. Keep your foundational architecture simple and inspect what the standard web platform gives you for free.`, // Extreme long post edge case
    tags: ['Architecture', 'TypeScript', 'WebStandards', 'Performance'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
    likesCount: 38,
    commentsCount: 1,
  },
  {
    id: 'p3',
    authorId: 'u3',
    content: `Testing edge cache invalidation across 12 worldwide edge nodes using lightweight HTTP stale-while-revalidate headers. Consistent latency drops across all regions.\n\nNo comments yet on this exploratory pulse - feel free to chime in with your experience.`, // Tests zero comments edge case
    tags: ['Cloud', 'Networking', 'Edge'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hours ago
    likesCount: 7,
    commentsCount: 0,
  },
  {
    id: 'p4',
    authorId: 'u1',
    content: `Pro-tip for building accessible interfaces in pure React: always verify your interactive controls respond cleanly to keyboard focus, preserve native tab order, and provide ARIA fallbacks for screen readers.`,
    tags: ['React', 'Accessibility', 'A11y'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(), // 28 hours ago
    likesCount: 9,
    commentsCount: 1,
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
];

export const INITIAL_LIKES: Like[] = [
  {
    id: 'l1',
    userId: 'u1',
    postId: 'p2',
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];
