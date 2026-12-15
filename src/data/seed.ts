import { APP_CONFIG } from '../config';
import {
  Booking,
  LedgerEntry,
  Member,
  PlatformState,
  SessionDuration,
  SkillOffer,
  TimeSlot,
} from '../types';

/**
 * Generates rich, realistic, time-relative fictional campus seed data.
 * Every member starts with 10 credits, and every pre-seeded booking / completion
 * has an exact matching ledger entry so every wallet reconciles 100% from millisecond zero.
 */

function addMinutes(base: Date, mins: number): string {
  return new Date(base.getTime() + mins * 60 * 1000).toISOString();
}

function addHours(base: Date, hours: number): string {
  return new Date(base.getTime() + hours * 60 * 60 * 1000).toISOString();
}

function roundToQuarterHour(d: Date): Date {
  const copy = new Date(d);
  copy.setSeconds(0, 0);
  const m = copy.getMinutes();
  copy.setMinutes(Math.ceil(m / 15) * 15);
  return copy;
}

function makeSlot(id: string, start: Date, duration: SessionDuration, bookedByBookingId: string | null = null): TimeSlot {
  return {
    id,
    startTime: start.toISOString(),
    endTime: addMinutes(start, duration),
    bookedByBookingId,
  };
}

export function createInitialSeedState(referenceNow: Date = new Date()): PlatformState {
  const anchor = roundToQuarterHour(referenceNow);

  const members: Member[] = [
    {
      id: 'mem-aarav',
      name: 'Aarav Mehta',
      handle: '@aarav.codes',
      major: 'B.Tech Computer Science',
      year: '3rd Year',
      bio: 'Backend systems nerd & competitive Java coder trying to stop making ugly UIs and learn confident stage pitching.',
      avatarBg: '#7955E8',
      avatarAccent: '#C7F36B',
      initials: 'AM',
      startingCredits: APP_CONFIG.STARTING_CREDITS, // 10
      teachesTags: ['Java & Spring', 'DSA Patterns', 'Git Workflows'],
      wantsToLearnTags: ['Figma UI/UX', 'Public Speaking', 'DaVinci Editing'],
      campusBadge: 'Systems & Backend Lead',
    },
    {
      id: 'mem-maya',
      name: 'Maya Lin',
      handle: '@mayalin.design',
      major: 'B.Des Interaction Design',
      year: '4th Year',
      bio: 'Design lead for the campus hackathon. Obsessed with micro-interactions, design systems, and learning Python automation.',
      avatarBg: '#FF806B',
      avatarAccent: '#33205D',
      initials: 'ML',
      startingCredits: APP_CONFIG.STARTING_CREDITS, // 10
      teachesTags: ['Figma Auto-Layout', 'Design Systems', 'Portfolio Critiques'],
      wantsToLearnTags: ['Python Data Viz', 'React Animations', 'Acoustic Guitar'],
      campusBadge: 'Top Campus Mentor',
    },
    {
      id: 'mem-rohan',
      name: 'Rohan Kapoor',
      handle: '@rohan.ai',
      major: 'B.S. Data Science & AI',
      year: '3rd Year',
      bio: 'Builds PyTorch notebooks at 2 AM. Swapping Python & SQL crash courses for pitch deck storytelling and guitar chords.',
      avatarBg: '#33205D',
      avatarAccent: '#C7F36B',
      initials: 'RK',
      startingCredits: APP_CONFIG.STARTING_CREDITS, // 10
      teachesTags: ['Python & Pandas', 'SQL Interviews', 'Prompt Engineering'],
      wantsToLearnTags: ['Startup Pitching', 'UI Prototyping', 'Spanish'],
      campusBadge: 'Data Lab Fellow',
    },
    {
      id: 'mem-zoya',
      name: 'Zoya Khan',
      handle: '@zoyaspeaks',
      major: 'B.A. Media & Rhetoric',
      year: '4th Year',
      bio: 'National debate finalist & TEDx student curator. Helps engineers pitch without reading slides word-for-word.',
      avatarBg: '#7955E8',
      avatarAccent: '#FF806B',
      initials: 'ZK',
      startingCredits: APP_CONFIG.STARTING_CREDITS, // 10
      teachesTags: ['Public Speaking', 'Hackathon Pitching', 'Video Storytelling'],
      wantsToLearnTags: ['Webflow / React', 'Data Storytelling', 'Notion Systems'],
      campusBadge: 'Debate Captain',
    },
    {
      id: 'mem-leo',
      name: 'Leo Alvarez',
      handle: '@leocuts',
      major: 'B.Sc. Digital Filmmaking & Music',
      year: '2nd Year',
      bio: 'Filmmaker, colorist, and fingerstyle guitarist. Trading DaVinci Resolve & music sessions for coding fundamentals.',
      avatarBg: '#252039',
      avatarAccent: '#FF806B',
      initials: 'LA',
      startingCredits: APP_CONFIG.STARTING_CREDITS, // 10
      teachesTags: ['DaVinci Resolve', 'Acoustic Guitar', 'Conversational Spanish'],
      wantsToLearnTags: ['Java OOP', 'Figma Basics', 'SQL'],
      campusBadge: 'Creator Studio Lead',
    },
  ];

  // Relative future dates over the next 7 days + a couple of specific demo slots:
  // - One slot 75 mins from now (booked by Rohan -> perfect for testing <2h 50% cancellation!)
  // - One slot 26 hours from now (booked by Rohan -> perfect for testing >=2h 100% cancellation!)
  // - One slot that started 40 mins ago (booked by Maya on Aarav's Java offer -> perfect for Aarav testing Mentor Desk "Mark Completed" immediately!)
  const dMinus40m = new Date(anchor.getTime() - 40 * 60 * 1000);
  const dPlus75m = new Date(anchor.getTime() + 75 * 60 * 1000);
  const dPlus4h = new Date(anchor.getTime() + 4 * 60 * 60 * 1000);
  const dPlus6h = new Date(anchor.getTime() + 6 * 60 * 60 * 1000);
  const dDay1A = new Date(anchor.getTime() + 24 * 60 * 60 * 1000);
  const dDay1B = new Date(anchor.getTime() + 27 * 60 * 60 * 1000);
  const dDay2A = new Date(anchor.getTime() + 48 * 60 * 60 * 1000);
  const dDay2B = new Date(anchor.getTime() + 52 * 60 * 60 * 1000);
  const dDay3A = new Date(anchor.getTime() + 72 * 60 * 60 * 1000);
  const dDay3B = new Date(anchor.getTime() + 76 * 60 * 60 * 1000);
  const dDay4A = new Date(anchor.getTime() + 96 * 60 * 60 * 1000);
  const dDay5A = new Date(anchor.getTime() + 120 * 60 * 60 * 1000);
  const dDay6A = new Date(anchor.getTime() + 144 * 60 * 60 * 1000);

  const offers: SkillOffer[] = [
    {
      id: 'ofr-figma-systems',
      title: 'Figma Auto-Layout & UI Systems',
      subtitle: 'Design responsive startup interfaces without fighting frames',
      description:
        'Master Figma Auto-Layout v5, component properties, colour tokens, and developer handoff in one high-energy studio session.',
      mentorId: 'mem-maya',
      mentorName: 'Maya Lin',
      category: 'Design & UI/UX',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      tags: ['Figma', 'Auto-Layout', 'Design Tokens'],
      outcomes: [
        'Build a responsive card & navbar system with Auto-Layout',
        'Set up clean typography & colour variables',
        'Leave with a reusable campus hackathon UI kit',
      ],
      ratings: [
        {
          id: 'rtg-seed-1',
          bookingId: 'SWP-HIST01',
          learnerId: 'mem-zoya',
          learnerName: 'Zoya Khan',
          score: 5,
          comment: 'Maya made Auto-Layout click in 25 minutes. Huge game changer!',
          createdAt: addHours(anchor, -48),
        },
        {
          id: 'rtg-seed-2',
          bookingId: 'SWP-HIST99',
          learnerId: 'mem-leo',
          learnerName: 'Leo Alvarez',
          score: 5,
          comment: 'Super structured and patient.',
          createdAt: addHours(anchor, -72),
        },
      ],
      slots: [
        makeSlot('slt-figma-1', dPlus4h, 60),
        makeSlot('slt-figma-2', dDay1A, 60),
        makeSlot('slt-figma-3', dDay2B, 60),
        makeSlot('slt-figma-4', dDay4A, 60),
      ],
      createdAt: addHours(anchor, -96),
    },
    {
      id: 'ofr-java-oop',
      title: 'Java OOP & Clean Backend Patterns',
      subtitle: 'Crack object-oriented design, collections & Spring fundamentals',
      description:
        'Struggling with interfaces, generics, streams, or structuring a Java backend? We will refactor live code together step by step.',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      tags: ['Java 21', 'OOP', 'Spring Boot'],
      outcomes: [
        'Understand polymorphism, interfaces, and Java Streams cleanly',
        'Debug common concurrency & collection pitfalls',
        'Structure a clean layered REST service',
      ],
      ratings: [
        {
          id: 'rtg-seed-3',
          bookingId: 'SWP-HIST03',
          learnerId: 'mem-rohan',
          learnerName: 'Rohan Kapoor',
          score: 5,
          comment: 'Best explanation of Java generics on campus.',
          createdAt: addHours(anchor, -60),
        },
      ],
      slots: [
        // Started 40m ago, booked by Maya -> ready for Aarav to mark Completed in Mentor Desk!
        makeSlot('slt-java-live', dMinus40m, 60, 'SWP-LIVE01'),
        makeSlot('slt-java-2', dDay1B, 60),
        makeSlot('slt-java-3', dDay3A, 60),
      ],
      createdAt: addHours(anchor, -90),
    },
    {
      id: 'ofr-public-speaking',
      title: 'Hackathon Pitch & Stage Presence',
      subtitle: 'Turn a 3-minute technical demo into an unforgettable story',
      description:
        'Stop reciting bullet points. Learn vocal pacing, hook framing, judge Q&A composure, and body language for live demos.',
      mentorId: 'mem-zoya',
      mentorName: 'Zoya Khan',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 3,
      tags: ['Pitching', 'Storytelling', 'Demo Day'],
      outcomes: [
        'Craft a 20-second problem hook judges remember',
        'Eliminate filler words and nervous pacing',
        'Run a timed 3-minute live rehearsal with feedback',
      ],
      ratings: [
        {
          id: 'rtg-seed-4',
          bookingId: 'SWP-HIST04',
          learnerId: 'mem-maya',
          learnerName: 'Maya Lin',
          score: 5,
          comment: 'We won 1st place at the designathon right after this coaching!',
          createdAt: addHours(anchor, -50),
        },
      ],
      slots: [
        // Starts in 75 mins (< 2 hours!) booked by Rohan -> tests 50% rounded-down refund (3 -> 1 credit)!
        makeSlot('slt-pitch-soon', dPlus75m, 30, 'SWP-SOON02'),
        makeSlot('slt-pitch-2', dPlus6h, 30),
        makeSlot('slt-pitch-3', dDay2A, 30),
      ],
      createdAt: addHours(anchor, -84),
    },
    {
      id: 'ofr-python-data',
      title: 'Python Pandas & Data Storytelling',
      subtitle: 'Clean messy datasets and build publication-grade notebooks',
      description:
        'Go from raw CSV chaos to crisp analytical insights with Pandas vectorization, Seaborn charts, and reproducible notebooks.',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Kapoor',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      tags: ['Python', 'Pandas', 'Data Viz'],
      outcomes: [
        'Replace slow loops with clean Pandas groupby & merge chains',
        'Handle missing values and time-series data effortlessly',
        'Tell a sharp visual story for research or capstone projects',
      ],
      ratings: [
        {
          id: 'rtg-seed-5',
          bookingId: 'SWP-HIST05',
          learnerId: 'mem-zoya',
          learnerName: 'Zoya Khan',
          score: 4,
          comment: 'Super clear walkthrough for my media analytics paper.',
          createdAt: addHours(anchor, -40),
        },
      ],
      slots: [
        makeSlot('slt-py-1', dPlus4h, 60), // Note: same time as slt-figma-1 so learners can also test overlap!
        makeSlot('slt-py-2', dDay2A, 60),
        makeSlot('slt-py-3', dDay5A, 60),
      ],
      createdAt: addHours(anchor, -80),
    },
    {
      id: 'ofr-davinci-edit',
      title: 'Cinematic Video Editing in DaVinci',
      subtitle: 'Cut, rhythm-sync, and color-grade YouTube & launch reels',
      description:
        'Learn fast timeline assembly, J/L audio cuts, speed ramps, and filmic color grading inside the free version of DaVinci Resolve.',
      mentorId: 'mem-leo',
      mentorName: 'Leo Alvarez',
      category: 'Creative Media',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      tags: ['DaVinci Resolve', 'Color Grading', 'Reels'],
      outcomes: [
        'Cut 3x faster with keyboard ripple shortcuts',
        'Balance skin tones and apply clean node color grades',
        'Export crisp high-bitrate vertical & widescreen masters',
      ],
      ratings: [
        {
          id: 'rtg-seed-6',
          bookingId: 'SWP-HIST06',
          learnerId: 'mem-maya',
          learnerName: 'Maya Lin',
          score: 5,
          comment: 'Our product launch video looked like an Apple spot.',
          createdAt: addHours(anchor, -30),
        },
      ],
      slots: [
        // Booked by Rohan 24h from now -> tests >= 2h FULL refund (3 credits)!
        makeSlot('slt-davinci-booked', dDay1A, 60, 'SWP-FULL03'),
        makeSlot('slt-davinci-2', dDay3B, 60),
        makeSlot('slt-davinci-3', dDay6A, 60),
      ],
      createdAt: addHours(anchor, -75),
    },
    {
      id: 'ofr-dsa-clinic',
      title: 'DSA Graph & DP Problem Clinic',
      subtitle: 'Stop memorizing LeetCode — recognize underlying state patterns',
      description:
        'Focused 60-minute whiteboard session breaking down BFS/DFS, topological sort, and 1D/2D dynamic programming transitions.',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      tags: ['Algorithms', 'Interviews', 'Dynamic Programming'],
      outcomes: [
        'Spot memoization states in under 3 minutes',
        'Dry-run graph traversals without off-by-one bugs',
        'Walk away with a 15-problem pattern roadmap',
      ],
      ratings: [
        {
          id: 'rtg-seed-7',
          bookingId: 'SWP-HIST07',
          learnerId: 'mem-rohan',
          learnerName: 'Rohan Kapoor',
          score: 5,
          comment: 'DP transitions finally make intuitive sense.',
          createdAt: addHours(anchor, -28),
        },
      ],
      slots: [
        makeSlot('slt-dsa-1', dDay2A, 60),
        makeSlot('slt-dsa-2', dDay4A, 60),
      ],
      createdAt: addHours(anchor, -70),
    },
    {
      id: 'ofr-design-critique',
      title: 'Portfolio & Resume UX Tear-Down',
      subtitle: 'Sharpen case studies before internship applications close',
      description:
        'Rapid, honest 30-minute critique of your portfolio site, case study narrative, and visual hierarchy from an internship hiring lens.',
      mentorId: 'mem-maya',
      mentorName: 'Maya Lin',
      category: 'Product & Career',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      tags: ['Portfolio', 'Case Studies', 'Internships'],
      outcomes: [
        'Restructure case studies around decisions & impact',
        'Fix typography & spacing friction on your hero fold',
        'Prioritize 3 high-ROI edits for this week',
      ],
      ratings: [
        {
          id: 'rtg-seed-8',
          bookingId: 'SWP-HIST08',
          learnerId: 'mem-leo',
          learnerName: 'Leo Alvarez',
          score: 5,
          comment: 'Got 2 callbacks the week after fixing my case studies!',
          createdAt: addHours(anchor, -25),
        },
      ],
      // INTENTIONALLY FULLY BOOKED OFFER (Requirement A: Offers with no open slots must show "Fully Booked" and cannot be booked!)
      slots: [
        makeSlot('slt-crit-full', dDay1B, 30, 'SWP-BOOK04'),
      ],
      createdAt: addHours(anchor, -68),
    },
    {
      id: 'ofr-sql-mastery',
      title: 'SQL Window Functions & Query Tuning',
      subtitle: 'Write analytical queries that ace data & PM interviews',
      description:
        'Hands-on practice with CTEs, PARTITION BY, RANK, rolling averages, and reading query execution plans.',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Kapoor',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      tags: ['PostgreSQL', 'Window Functions', 'Analytics'],
      outcomes: [
        'Solve top-N-per-group and retention cohort queries cleanly',
        'Avoid subtle JOIN multiplication traps',
        'Practice 4 real interview SQL prompts live',
      ],
      ratings: [
        {
          id: 'rtg-seed-9',
          bookingId: 'SWP-HIST09',
          learnerId: 'mem-maya',
          learnerName: 'Maya Lin',
          score: 4,
          comment: 'Window functions are way less scary now.',
          createdAt: addHours(anchor, -22),
        },
      ],
      slots: [
        makeSlot('slt-sql-1', dPlus6h, 30),
        makeSlot('slt-sql-2', dDay3A, 30),
        makeSlot('slt-sql-3', dDay5A, 30),
      ],
      createdAt: addHours(anchor, -64),
    },
    {
      id: 'ofr-guitar-fingerstyle',
      title: 'Acoustic Guitar: Chords & Fingerstyle',
      subtitle: 'Play your first warm Indie/Lo-Fi progression in 60 minutes',
      description:
        'Relaxed studio jam covering ergonomic fretting, smooth chord transitions, and rhythmic right-hand fingerpicking patterns.',
      mentorId: 'mem-leo',
      mentorName: 'Leo Alvarez',
      category: 'Music & Languages',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      tags: ['Guitar', 'Fingerstyle', 'Music Theory'],
      outcomes: [
        'Transition cleanly between 4 essential open & add9 chords',
        'Learn a versatile Travis-picking groove',
        'Take home a 10-minute daily dorm practice routine',
      ],
      ratings: [
        {
          id: 'rtg-seed-10',
          bookingId: 'SWP-HIST10',
          learnerId: 'mem-zoya',
          learnerName: 'Zoya Khan',
          score: 5,
          comment: 'Best study break on campus, my fingers hurt in a good way!',
          createdAt: addHours(anchor, -20),
        },
      ],
      slots: [
        makeSlot('slt-gtr-1', dDay1B, 60),
        makeSlot('slt-gtr-2', dDay2B, 60),
        makeSlot('slt-gtr-3', dDay5A, 60),
      ],
      createdAt: addHours(anchor, -60),
    },
    {
      id: 'ofr-llm-rag',
      title: 'Build Your First RAG App with Python',
      subtitle: 'Chat over PDFs using embeddings, chunking & structured outputs',
      description:
        'Skip the hype and build a working retrieval-augmented pipeline from scratch: chunking strategies, vector search, and grounding.',
      mentorId: 'mem-rohan',
      mentorName: 'Rohan Kapoor',
      category: 'Data & AI',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      tags: ['LLMs', 'Embeddings', 'AI Engineering'],
      outcomes: [
        'Embed and index custom lecture notes locally',
        'Prevent hallucinations with cited retrieval prompts',
        'Deploy a clean API endpoint for hackathon demos',
      ],
      ratings: [
        {
          id: 'rtg-seed-11',
          bookingId: 'SWP-HIST11',
          learnerId: 'mem-maya',
          learnerName: 'Maya Lin',
          score: 5,
          comment: 'Powered our entire capstone prototype.',
          createdAt: addHours(anchor, -18),
        },
      ],
      slots: [
        makeSlot('slt-rag-1', dDay2B, 60),
        makeSlot('slt-rag-2', dDay4A, 60),
      ],
      createdAt: addHours(anchor, -55),
    },
    {
      id: 'ofr-spanish-espresso',
      title: 'Conversational Spanish Espresso',
      subtitle: '30 minutes of real spoken Spanish — zero textbook boredom',
      description:
        'Fast-paced conversational sprint covering travel, campus life, pronunciation hacks, and natural idioms with a native speaker.',
      mentorId: 'mem-leo',
      mentorName: 'Leo Alvarez',
      category: 'Music & Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      tags: ['Spanish', 'Speaking', 'Language Exchange'],
      outcomes: [
        'Hold a natural 5-minute introduction & small-talk flow',
        'Fix common vowel & rolled-R pronunciation habits',
        'Get a curated Spotify & phrase cheat-sheet',
      ],
      ratings: [
        {
          id: 'rtg-seed-12',
          bookingId: 'SWP-HIST12',
          learnerId: 'mem-rohan',
          learnerName: 'Rohan Kapoor',
          score: 5,
          comment: '1 credit for 30 mins of real speaking confidence — unbeatable.',
          createdAt: addHours(anchor, -16),
        },
      ],
      slots: [
        // Past unbooked slot (started 40m ago) so past-slot booking block can also be tested directly in the UI
        makeSlot('slt-esp-past', dMinus40m, 30),
        makeSlot('slt-esp-1', dPlus4h, 30),
        makeSlot('slt-esp-2', dDay1A, 30),
        makeSlot('slt-esp-3', dDay3B, 30),
      ],
      createdAt: addHours(anchor, -50),
    },
    {
      id: 'ofr-react-motion',
      title: 'React + Tailwind Micro-Interactions',
      subtitle: 'Craft buttery startup UIs that stand out to hackathon judges',
      description:
        'Bridge engineering and design: build tactile cards, keyboard-accessible modals, state transitions, and crisp responsive layouts.',
      mentorId: 'mem-maya',
      mentorName: 'Maya Lin',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      tags: ['React', 'Tailwind CSS', 'UI Engineering'],
      outcomes: [
        'Architect composable Tailwind design tokens',
        'Add purposeful hover, focus, and layout transitions',
        'Audit contrast, spacing rhythm, and mobile ergonomics',
      ],
      ratings: [
        {
          id: 'rtg-seed-13',
          bookingId: 'SWP-HIST13',
          learnerId: 'mem-zoya',
          learnerName: 'Zoya Khan',
          score: 5,
          comment: 'Turned my plain React project into a showcase piece.',
          createdAt: addHours(anchor, -14),
        },
      ],
      slots: [
        makeSlot('slt-react-1', dDay1B, 60),
        makeSlot('slt-react-2', dDay3A, 60),
        makeSlot('slt-react-3', dDay6A, 60),
      ],
      createdAt: addHours(anchor, -45),
    },
    {
      id: 'ofr-pm-prd',
      title: 'Startup PRD & User Interview Sprint',
      subtitle: 'Validate an idea before writing 2,000 lines of unwanted code',
      description:
        'Learn how student founders run 15-minute user discovery calls, scope an MVP, and write a crisp 1-page Product Spec.',
      mentorId: 'mem-zoya',
      mentorName: 'Zoya Khan',
      category: 'Product & Career',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      tags: ['Product Management', 'User Research', 'MVP'],
      outcomes: [
        'Ask non-leading user interview questions (Mom Test style)',
        'Cut scope ruthlessly for a 48-hour build',
        'Leave with a clean Notion PRD template',
      ],
      ratings: [
        {
          id: 'rtg-seed-14',
          bookingId: 'SWP-HIST14',
          learnerId: 'mem-leo',
          learnerName: 'Leo Alvarez',
          score: 4,
          comment: 'Saved our team days of building the wrong feature.',
          createdAt: addHours(anchor, -12),
        },
      ],
      slots: [
        makeSlot('slt-prd-1', dPlus6h, 30),
        makeSlot('slt-prd-2', dDay2B, 30),
        makeSlot('slt-prd-3', dDay5A, 30),
      ],
      createdAt: addHours(anchor, -42),
    },
    {
      id: 'ofr-git-collab',
      title: 'Git Rebasing & Team PR Workflows',
      subtitle: 'Never panic over merge conflicts in a group project again',
      description:
        'Fast 30-minute survival clinic covering branching strategies, interactive rebase, cherry-pick, and clean pull requests.',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      tags: ['Git', 'GitHub', 'Collaboration'],
      outcomes: [
        'Resolve hairy merge conflicts calmly in 60 seconds',
        'Use git stash, rebase, and reflog like a safety net',
        'Set up clean team PR habits for semester projects',
      ],
      ratings: [
        {
          id: 'rtg-seed-15',
          bookingId: 'SWP-HIST15',
          learnerId: 'mem-maya',
          learnerName: 'Maya Lin',
          score: 5,
          comment: 'git reflog alone was worth 10x the 1 credit!',
          createdAt: addHours(anchor, -10),
        },
      ],
      slots: [
        makeSlot('slt-git-1', dPlus6h, 30),
        makeSlot('slt-git-2', dDay1A, 30),
        makeSlot('slt-git-3', dDay3B, 30),
      ],
      createdAt: addHours(anchor, -38),
    },
  ];

  /**
   * Carefully reconciled pre-seeded bookings & ledger entries!
   *
   * NOTICE:
   * - `mem-aarav` (Default selected member!) has 0 ledger entries -> exact 10 starting credits!
   *   Wait: Maya booked Aarav's `ofr-java-oop` (`SWP-LIVE01`), which is still status 'Booked' (started 40m ago).
   *   Per spec: "Credits reach the mentor ONLY when a session is completed, not when it is booked."
   *   So Aarav still has EXACTLY 10 credits right now ("Book a 3-credit session with 10 credits -> Balance becomes 7"),
   *   AND when you switch to Mentor Desk as Aarav, you can click "Mark Completed" on `SWP-LIVE01` immediately to see Aarav's wallet jump from 10 -> 13!
   *
   * - `mem-maya`:
   *   Starts with 10.
   *   1) Completed teaching `SWP-HIST01` (Figma, 3 cr) to Zoya -> +3 earning
   *   2) Booked Aarav's Java `SWP-LIVE01` (3 cr) -> -3 booking
   *   3) Completed learning `SWP-UNRATED1` (Zoya's PRD Sprint, 2 cr) -> -2 booking (UNRATED Completed session so Maya can immediately demo leaving a 1-5 rating!)
   *   Maya Balance = 10 + 3 - 3 - 2 = 8 credits.
   *
   * - `mem-rohan`:
   *   Starts with 10.
   *   1) Booked Zoya's Pitch session `SWP-SOON02` (starts in 75m, <2h! 3 cr) -> -3 booking (Ready to test <2h 50% rounded-down refund -> +1 cr!)
   *   2) Booked Leo's DaVinci session `SWP-FULL03` (starts in 24h, >=2h! 3 cr) -> -3 booking (Ready to test >=2h 100% full refund -> +3 cr!)
   *   Rohan Balance = 10 - 3 - 3 = 4 credits! (ALSO ready to test "Book a 5-credit session with 4 credits -> Blocked: not enough credits"!)
   *
   * - `mem-zoya`:
   *   Starts with 10.
   *   1) Booked & completed Maya's Figma `SWP-HIST01` (3 cr) -> -3 booking
   *   2) Earned from Maya completing `SWP-UNRATED1` (2 cr) -> +2 earning
   *   3) Booked Maya's Portfolio Critique `SWP-BOOK04` (2 cr, makes `ofr-design-critique` Fully Booked!) -> -2 booking
   *   Zoya Balance = 10 - 3 + 2 - 2 = 7 credits.
   *
   * - `mem-leo`:
   *   Starts with 10, 0 ledger entries -> 10 credits.
   */

  const bookings: Booking[] = [
    {
      id: 'SWP-LIVE01',
      offerId: 'ofr-java-oop',
      offerTitle: 'Java OOP & Clean Backend Patterns',
      category: 'Programming',
      slotId: 'slt-java-live',
      learnerId: 'mem-maya',
      learnerName: 'Maya Lin',
      mentorId: 'mem-aarav',
      mentorName: 'Aarav Mehta',
      startTime: dMinus40m.toISOString(),
      endTime: addMinutes(dMinus40m, 60),
      duration: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: addHours(anchor, -12),
    },
    {
      id: 'SWP-SOON02',
      offerId: 'ofr-public-speaking',
      offerTitle: 'Hackathon Pitch & Stage Presence',
      category: 'Communication',
      slotId: 'slt-pitch-soon',
      learnerId: 'mem-rohan',
      learnerName: 'Rohan Kapoor',
      mentorId: 'mem-zoya',
      mentorName: 'Zoya Khan',
      startTime: dPlus75m.toISOString(),
      endTime: addMinutes(dPlus75m, 30),
      duration: 30,
      creditCost: 3,
      status: 'Booked',
      createdAt: addHours(anchor, -8),
    },
    {
      id: 'SWP-FULL03',
      offerId: 'ofr-davinci-edit',
      offerTitle: 'Cinematic Video Editing in DaVinci',
      category: 'Creative Media',
      slotId: 'slt-davinci-booked',
      learnerId: 'mem-rohan',
      learnerName: 'Rohan Kapoor',
      mentorId: 'mem-leo',
      mentorName: 'Leo Alvarez',
      startTime: dDay1A.toISOString(),
      endTime: addMinutes(dDay1A, 60),
      duration: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: addHours(anchor, -6),
    },
    {
      id: 'SWP-BOOK04',
      offerId: 'ofr-design-critique',
      offerTitle: 'Portfolio & Resume UX Tear-Down',
      category: 'Product & Career',
      slotId: 'slt-crit-full',
      learnerId: 'mem-zoya',
      learnerName: 'Zoya Khan',
      mentorId: 'mem-maya',
      mentorName: 'Maya Lin',
      startTime: dDay1B.toISOString(),
      endTime: addMinutes(dDay1B, 30),
      duration: 30,
      creditCost: 2,
      status: 'Booked',
      createdAt: addHours(anchor, -5),
    },
    {
      id: 'SWP-UNRATED1',
      offerId: 'ofr-pm-prd',
      offerTitle: 'Startup PRD & User Interview Sprint',
      category: 'Product & Career',
      slotId: 'slt-hist-prd',
      learnerId: 'mem-maya',
      learnerName: 'Maya Lin',
      mentorId: 'mem-zoya',
      mentorName: 'Zoya Khan',
      startTime: addHours(anchor, -20),
      endTime: addMinutes(new Date(addHours(anchor, -20)), 30),
      duration: 30,
      creditCost: 2,
      status: 'Completed',
      createdAt: addHours(anchor, -26),
      completedAt: addHours(anchor, -19),
      // Intentionally unrated so Maya has a Completed session ready to rate!
    },
    {
      id: 'SWP-HIST01',
      offerId: 'ofr-figma-systems',
      offerTitle: 'Figma Auto-Layout & UI Systems',
      category: 'Design & UI/UX',
      slotId: 'slt-hist-figma',
      learnerId: 'mem-zoya',
      learnerName: 'Zoya Khan',
      mentorId: 'mem-maya',
      mentorName: 'Maya Lin',
      startTime: addHours(anchor, -52),
      endTime: addHours(anchor, -51),
      duration: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addHours(anchor, -60),
      completedAt: addHours(anchor, -50),
      rating: 5,
      reviewComment: 'Maya made Auto-Layout click in 25 minutes. Huge game changer!',
    },
  ];

  const ledger: LedgerEntry[] = [
    // Maya's bookings & earnings
    {
      id: 'ldg-seed-1',
      memberId: 'mem-maya',
      type: 'booking',
      amount: -3,
      bookingId: 'SWP-LIVE01',
      sessionTitle: 'Java OOP & Clean Backend Patterns',
      counterpartyName: 'Aarav Mehta',
      note: 'Booked "Java OOP & Clean Backend Patterns" with Aarav Mehta',
      createdAt: addHours(anchor, -12),
    },
    {
      id: 'ldg-seed-2',
      memberId: 'mem-maya',
      type: 'booking',
      amount: -2,
      bookingId: 'SWP-UNRATED1',
      sessionTitle: 'Startup PRD & User Interview Sprint',
      counterpartyName: 'Zoya Khan',
      note: 'Booked "Startup PRD & User Interview Sprint" with Zoya Khan',
      createdAt: addHours(anchor, -26),
    },
    {
      id: 'ldg-seed-3',
      memberId: 'mem-maya',
      type: 'earning',
      amount: 3,
      bookingId: 'SWP-HIST01',
      sessionTitle: 'Figma Auto-Layout & UI Systems',
      counterpartyName: 'Zoya Khan',
      note: 'Earned from teaching "Figma Auto-Layout & UI Systems" to Zoya Khan',
      createdAt: addHours(anchor, -50),
    },
    // Rohan's two bookings (leaves him with 4 credits)
    {
      id: 'ldg-seed-4',
      memberId: 'mem-rohan',
      type: 'booking',
      amount: -3,
      bookingId: 'SWP-FULL03',
      sessionTitle: 'Cinematic Video Editing in DaVinci',
      counterpartyName: 'Leo Alvarez',
      note: 'Booked "Cinematic Video Editing in DaVinci" with Leo Alvarez',
      createdAt: addHours(anchor, -6),
    },
    {
      id: 'ldg-seed-5',
      memberId: 'mem-rohan',
      type: 'booking',
      amount: -3,
      bookingId: 'SWP-SOON02',
      sessionTitle: 'Hackathon Pitch & Stage Presence',
      counterpartyName: 'Zoya Khan',
      note: 'Booked "Hackathon Pitch & Stage Presence" with Zoya Khan',
      createdAt: addHours(anchor, -8),
    },
    // Zoya's bookings & earnings
    {
      id: 'ldg-seed-6',
      memberId: 'mem-zoya',
      type: 'booking',
      amount: -2,
      bookingId: 'SWP-BOOK04',
      sessionTitle: 'Portfolio & Resume UX Tear-Down',
      counterpartyName: 'Maya Lin',
      note: 'Booked "Portfolio & Resume UX Tear-Down" with Maya Lin',
      createdAt: addHours(anchor, -5),
    },
    {
      id: 'ldg-seed-7',
      memberId: 'mem-zoya',
      type: 'earning',
      amount: 2,
      bookingId: 'SWP-UNRATED1',
      sessionTitle: 'Startup PRD & User Interview Sprint',
      counterpartyName: 'Maya Lin',
      note: 'Earned from teaching "Startup PRD & User Interview Sprint" to Maya Lin',
      createdAt: addHours(anchor, -19),
    },
    {
      id: 'ldg-seed-8',
      memberId: 'mem-zoya',
      type: 'booking',
      amount: -3,
      bookingId: 'SWP-HIST01',
      sessionTitle: 'Figma Auto-Layout & UI Systems',
      counterpartyName: 'Maya Lin',
      note: 'Booked "Figma Auto-Layout & UI Systems" with Maya Lin',
      createdAt: addHours(anchor, -60),
    },
  ];

  return {
    currentMemberId: 'mem-aarav',
    members,
    offers,
    bookings,
    ledger,
    seededAt: referenceNow.toISOString(),
  };
}
