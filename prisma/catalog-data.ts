/**
 * Demo catalog content — local development only.
 * Used by prisma/seed.ts so the public catalog, course detail and
 * "My Learning" screens have realistic data to render.
 */

export type SeedMaterial = {
  label: string;
  kind: "PDF" | "DOCUMENT" | "LINK" | "OTHER";
  isDownloadable?: boolean;
};

export type SeedLesson = {
  title: string;
  description: string;
  type?: "VIDEO" | "PDF" | "TEXT" | "EXTERNAL";
  durationSeconds: number;
  isPreview?: boolean;
  isDownloadable?: boolean;
  materials?: SeedMaterial[];
};

export type SeedSection = {
  title: string;
  lessons: SeedLesson[];
};

export type SeedCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "ALL_LEVELS";
  type: "SELF_PACED" | "INSTRUCTOR_LED" | "LIVE";
  status: "PUBLISHED" | "DRAFT";
  priceCents: number;
  categorySlug: string;
  instructorId: string;
  publishedDaysAgo: number | null;
  sections: SeedSection[];
};

const PRIYA = "seed-instructor-priya-raman";
const DANIEL = "seed-instructor-daniel-okafor";
const SOFIA = "seed-instructor-sofia-alvarez";

export const seedCategories = [
  {
    name: "Design",
    slug: "design",
    description: "Design systems, interfaces and the craft of making products feel effortless.",
  },
  {
    name: "Development",
    slug: "development",
    description: "Modern web engineering, data skills and building things that hold up in the real world.",
  },
  {
    name: "Business",
    slug: "business",
    description: "Brand, storytelling and the practical skills behind work that gets noticed.",
  },
  {
    name: "Creative Practice",
    slug: "creative-practice",
    description: "Habits and rituals for doing your most original work, one small session at a time.",
  },
  {
    name: "Wellbeing",
    slug: "wellbeing",
    description: "Calmer ways to focus, rest and keep your energy steady while you learn and work.",
  },
] as const;

export const seedInstructors = [
  {
    id: PRIYA,
    name: "Priya Raman",
    title: "Product Design Lead & Systems Thinker",
    bio: "Priya has spent a decade helping product teams turn scattered interfaces into coherent design systems. She teaches with warmth, practical templates and a bias for shipping.",
  },
  {
    id: DANIEL,
    name: "Daniel Okafor",
    title: "Staff Software Engineer",
    bio: "Daniel builds and maintains large web applications, mentors early-career engineers and loves explaining the server side of the web without the jargon.",
  },
  {
    id: SOFIA,
    name: "Sofia Alvarez",
    title: "Brand Strategist & Creative Coach",
    bio: "Sofia helps founders and creatives tell clearer stories. Her courses blend brand strategy, writing prompts and gentle accountability.",
  },
] as const;

export const seedCourses: SeedCourse[] = [
  {
    slug: "design-systems-that-scale",
    title: "Design systems that scale",
    subtitle: "Build a shared design language your whole team can actually use.",
    description:
      "A design system is more than a component library. In this hands-on course you will audit an existing product, define design tokens, document components with a clear point of view, and set up a lightweight process for keeping everything in sync as your team grows. Each section ends with a small worksheet you can reuse at work.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 0,
    categorySlug: "design",
    instructorId: PRIYA,
    publishedDaysAgo: 2,
    sections: [
      {
        title: "Foundations of a design system",
        lessons: [
          {
            title: "What a design system really is",
            description: "Separate the idea of a design system from a UI kit, and see where each one fits.",
            durationSeconds: 780,
            isPreview: true,
          },
          {
            title: "Auditing your current interface",
            description: "A simple inventory exercise that reveals the inconsistencies worth fixing first.",
            durationSeconds: 960,
            materials: [{ label: "Interface audit worksheet", kind: "PDF" }],
          },
          {
            title: "Principles that guide decisions",
            description: "Write three to five principles your team can quote when trade-offs come up.",
            durationSeconds: 1080,
            materials: [{ label: "Principles one-pager", kind: "DOCUMENT" }],
          },
        ],
      },
      {
        title: "Design tokens that travel",
        lessons: [
          {
            title: "From color palette to token set",
            description: "Name colors, spacing and type scales so they survive the hand-off to code.",
            durationSeconds: 1020,
            isPreview: true,
          },
          {
            title: "Naming things people remember",
            description: "Practical naming patterns that stay readable months after you ship them.",
            durationSeconds: 1140,
            materials: [{ label: "Token naming cheatsheet", kind: "PDF" }],
          },
          {
            title: "Documenting tokens without the dust",
            description: "Keep token docs short, visual and close to the place people already look.",
            durationSeconds: 960,
          },
        ],
      },
      {
        title: "Components with a point of view",
        lessons: [
          {
            title: "Anatomy of a reusable component",
            description: "Break a component into slots, states and rules so it bends without breaking.",
            durationSeconds: 1080,
          },
          {
            title: "Accessibility baked in",
            description: "Fold contrast, focus and keyboard rules into the component definition itself.",
            durationSeconds: 1260,
            materials: [{ label: "Accessibility checklist", kind: "PDF" }],
          },
          {
            title: "Writing usage guidelines",
            description: "Show when to use a component, when not to, and what good looks like.",
            durationSeconds: 1080,
            materials: [{ label: "Component page template", kind: "DOCUMENT" }],
          },
        ],
      },
      {
        title: "Shipping and keeping it alive",
        lessons: [
          {
            title: "Rolling out without a big bang",
            description: "Adopt the system one product surface at a time and keep momentum.",
            durationSeconds: 1020,
          },
          {
            title: "Governing contributions fairly",
            description: "A lightweight proposal process that welcomes ideas without endless meetings.",
            durationSeconds: 1140,
            materials: [{ label: "Contribution proposal template", kind: "DOCUMENT" }],
          },
          {
            title: "Measuring whether it helps",
            description: "Pick a few honest signals that show the system is saving time and reducing bugs.",
            durationSeconds: 960,
            materials: [{ label: "System health review", kind: "PDF" }],
          },
        ],
      },
    ],
  },
  {
    slug: "modern-web-development",
    title: "Modern web development",
    subtitle: "Build fast, reliable web apps from the database to the browser.",
    description:
      "Go beyond tutorials and learn how modern web applications are really put together. You will work through the request lifecycle, server and client components, data fetching and caching, authentication, form handling and deployment. By the end you will have a mental model for building production-ready features with confidence.",
    level: "INTERMEDIATE",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 4900,
    categorySlug: "development",
    instructorId: DANIEL,
    publishedDaysAgo: 5,
    sections: [
      {
        title: "The modern web toolbox",
        lessons: [
          {
            title: "How a request becomes a page",
            description: "Follow one URL from the browser through routing, rendering and the response.",
            durationSeconds: 1200,
            isPreview: true,
          },
          {
            title: "Choosing the right rendering strategy",
            description: "Static, dynamic and streamed rendering explained through real trade-offs.",
            durationSeconds: 1500,
            materials: [{ label: "Rendering decision tree", kind: "PDF" }],
          },
        ],
      },
      {
        title: "React foundations that last",
        lessons: [
          {
            title: "Components, props and composition",
            description: "Model interfaces with small components and clear boundaries.",
            durationSeconds: 1800,
          },
          {
            title: "State without the spaghetti",
            description: "Decide what belongs in the URL, the server or local component state.",
            durationSeconds: 2100,
            materials: [{ label: "State placement guide", kind: "DOCUMENT" }],
          },
          {
            title: "Effects, events and the escape hatch",
            description: "When you actually need client-side effects, and how to keep them tidy.",
            durationSeconds: 1800,
          },
        ],
      },
      {
        title: "Data, caching and the server",
        lessons: [
          {
            title: "Fetching data on the server",
            description: "Query your data layer safely and pass only what the page needs to the client.",
            durationSeconds: 2100,
          },
          {
            title: "Caching you can reason about",
            description: "A practical map of caches in a modern app and how to avoid stale surprises.",
            durationSeconds: 1800,
            materials: [{ label: "Caching map", kind: "PDF" }],
          },
          {
            title: "API routes and validation",
            description: "Design small, predictable endpoints with strict input validation.",
            durationSeconds: 2100,
            materials: [{ label: "Endpoint checklist", kind: "DOCUMENT" }],
          },
        ],
      },
      {
        title: "Auth, forms and safety",
        lessons: [
          {
            title: "Sessions, cookies and guards",
            description: "Implement sign-in with secure cookies and protect pages on the server.",
            durationSeconds: 1800,
          },
          {
            title: "Forms that respect people",
            description: "Progressive-enhancement friendly forms with clear errors and pending states.",
            durationSeconds: 2100,
            materials: [{ label: "Form UX checklist", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Testing and shipping",
        lessons: [
          {
            title: "A test plan that fits your app",
            description: "Focus testing effort where mistakes are expensive or invisible.",
            durationSeconds: 1800,
          },
          {
            title: "Deploying with fewer surprises",
            description: "Environment variables, builds and a short pre-launch checklist.",
            durationSeconds: 1500,
            materials: [{ label: "Launch checklist", kind: "PDF" }],
          },
        ],
      },
    ],
  },
  {
    slug: "build-your-personal-brand",
    title: "Build your personal brand",
    subtitle: "A practical workshop for becoming known for what you care about.",
    description:
      "Personal branding is not about shouting louder. It is about being clear, consistent and useful to the right people. In this instructor-led workshop you will define your point of view, shape a simple story, choose your channels and leave with a four-week plan for sharing your work.",
    level: "ALL_LEVELS",
    type: "INSTRUCTOR_LED",
    status: "PUBLISHED",
    priceCents: 1900,
    categorySlug: "business",
    instructorId: SOFIA,
    publishedDaysAgo: 8,
    sections: [
      {
        title: "Find your point of view",
        lessons: [
          {
            title: "What you want to be known for",
            description: "Turn your experience and interests into a clear, repeatable theme.",
            durationSeconds: 900,
            isPreview: true,
            materials: [{ label: "Positioning worksheet", kind: "PDF" }],
          },
          {
            title: "Who you are speaking to",
            description: "Describe the people you want to help, in their words rather than yours.",
            durationSeconds: 1080,
          },
        ],
      },
      {
        title: "Shape your story",
        lessons: [
          {
            title: "A short story that sticks",
            description: "Use a simple three-part structure for your bio, introduction and pitch.",
            durationSeconds: 960,
            materials: [{ label: "Story outline", kind: "DOCUMENT" }],
          },
          {
            title: "Your profile, rewritten",
            description: "Rework your headline and about section so people instantly get it.",
            durationSeconds: 1020,
          },
        ],
      },
      {
        title: "Share consistently",
        lessons: [
          {
            title: "Choosing two channels, not six",
            description: "Pick where to show up based on your audience and the format you enjoy.",
            durationSeconds: 1140,
          },
          {
            title: "Your four-week publishing plan",
            description: "Plan a gentle cadence of useful posts you can realistically sustain.",
            durationSeconds: 900,
            materials: [{ label: "Four-week content planner", kind: "DOCUMENT" }],
          },
        ],
      },
    ],
  },
  {
    slug: "find-your-creative-flow",
    title: "Find your creative flow",
    subtitle: "Gentle practices for doing more of your best, most original work.",
    description:
      "Creativity is a practice, not a personality trait. This short course helps you notice when you do your best work, design a simple creative ritual around it, and get unstuck when ideas feel far away. You will leave with a small toolkit of prompts, constraints and reflection habits.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 0,
    categorySlug: "creative-practice",
    instructorId: SOFIA,
    publishedDaysAgo: 12,
    sections: [
      {
        title: "Make space for ideas",
        lessons: [
          {
            title: "Creativity is a practice",
            description: "Let go of waiting for inspiration and learn to invite it on purpose.",
            durationSeconds: 720,
            isPreview: true,
          },
          {
            title: "Designing a simple creative ritual",
            description: "Set up the time, place and first small step that make starting easy.",
            durationSeconds: 900,
            materials: [{ label: "Ritual planner", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Start before you feel ready",
        lessons: [
          {
            title: "The power of small constraints",
            description: "Use limits on time, tools and scope to make decisions faster.",
            durationSeconds: 840,
            materials: [{ label: "30 creative constraints", kind: "PDF" }],
          },
          {
            title: "Following curiosity, not obligation",
            description: "A daily noticing exercise that surfaces the threads worth pulling.",
            durationSeconds: 960,
          },
        ],
      },
      {
        title: "Stay in the flow",
        lessons: [
          {
            title: "What to do when you feel stuck",
            description: "Three gentle resets that work better than pushing harder.",
            durationSeconds: 900,
            materials: [{ label: "Getting unstuck card", kind: "PDF" }],
          },
          {
            title: "Reflecting on your creative season",
            description: "Look back at what worked and choose your next small experiment.",
            durationSeconds: 1080,
            materials: [{ label: "Creative reflection journal", kind: "DOCUMENT" }],
          },
        ],
      },
    ],
  },
  {
    slug: "calm-productivity",
    title: "Calm productivity for busy minds",
    subtitle: "Do meaningful work without running on stress.",
    description:
      "If your to-do list keeps growing while your energy shrinks, this course is for you. You will learn a calmer approach to planning, protecting your attention, and recovering from busy seasons. Each section pairs a short lesson with one small change to try the same week.",
    level: "ALL_LEVELS",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 2900,
    categorySlug: "wellbeing",
    instructorId: PRIYA,
    publishedDaysAgo: 15,
    sections: [
      {
        title: "Notice what drains you",
        lessons: [
          {
            title: "The hidden cost of multitasking",
            description: "See how task-switching spends energy, and what to do instead.",
            durationSeconds: 1200,
            isPreview: true,
          },
          {
            title: "Mapping your energy, not just your time",
            description: "Match the shape of your day to the kind of work you need to do.",
            durationSeconds: 1320,
            materials: [{ label: "Energy map worksheet", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Plan lightly, finish calmly",
        lessons: [
          {
            title: "Choose three things that matter",
            description: "A daily planning ritual that keeps the important visible.",
            durationSeconds: 1500,
            materials: [{ label: "Daily three planner", kind: "PDF" }],
          },
          {
            title: "Planning buffers that protect you",
            description: "Leave breathing room between commitments so one delay does not derail the day.",
            durationSeconds: 1260,
          },
        ],
      },
      {
        title: "Protect your attention",
        lessons: [
          {
            title: "Flow blocks for busy people",
            description: "Design 60 to 90 minute focus blocks that fit around real life.",
            durationSeconds: 1380,
          },
          {
            title: "Saying no without the guilt",
            description: "Short, kind scripts for protecting your priorities.",
            durationSeconds: 1200,
            materials: [{ label: "Kind scripts for saying no", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Recover and sustain",
        lessons: [
          {
            title: "Micro-breaks that actually reset you",
            description: "Small pauses that restore attention better than scrolling.",
            durationSeconds: 1320,
          },
          {
            title: "Your weekly reset ritual",
            description: "A twenty-minute weekly review to close open loops and plan gently.",
            durationSeconds: 1140,
            materials: [{ label: "Weekly reset checklist", kind: "PDF" }],
          },
        ],
      },
    ],
  },
  {
    slug: "advanced-react-patterns",
    title: "Advanced React patterns",
    subtitle: "Live cohort deep-dive into composable components and maintainable state.",
    description:
      "A live, cohort-based course for developers who are comfortable with React basics and want to level up their architecture. Across four weeks we unpack compound components, headless logic, state machines, performance profiling and testing strategies, with weekly live sessions and code reviews.",
    level: "ADVANCED",
    type: "LIVE",
    status: "PUBLISHED",
    priceCents: 7900,
    categorySlug: "development",
    instructorId: DANIEL,
    publishedDaysAgo: 19,
    sections: [
      {
        title: "Composable component architecture",
        lessons: [
          {
            title: "Compound components in practice",
            description: "Build components that read like HTML and hide their wiring.",
            durationSeconds: 1800,
            isPreview: true,
          },
          {
            title: "Headless logic and presentation",
            description: "Separate behaviour from markup so the same logic powers any UI.",
            durationSeconds: 2100,
            materials: [{ label: "Headless hook starter", kind: "LINK" }],
          },
        ],
      },
      {
        title: "State that stays predictable",
        lessons: [
          {
            title: "State machines for tricky flows",
            description: "Model multi-step interfaces with explicit states and transitions.",
            durationSeconds: 1800,
            materials: [{ label: "State machine example", kind: "LINK" }],
          },
          {
            title: "Server state and client state",
            description: "Draw a clean line between data owned by the server and data owned by the UI.",
            durationSeconds: 2100,
          },
        ],
      },
      {
        title: "Performance without superstition",
        lessons: [
          {
            title: "Profiling before optimising",
            description: "Use the profiler to find the render that actually costs you.",
            durationSeconds: 1800,
          },
          {
            title: "Memoisation, measured",
            description: "When memo and callbacks help, and when they only add noise.",
            durationSeconds: 2100,
            materials: [{ label: "Performance checklist", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Testing and scaling your patterns",
        lessons: [
          {
            title: "Testing behaviour, not implementation",
            description: "Write tests that survive refactors and document intent.",
            durationSeconds: 1800,
          },
          {
            title: "Publishing a shared component kit",
            description: "Package components for reuse across apps and teams.",
            durationSeconds: 2100,
            materials: [{ label: "Publishing checklist", kind: "DOCUMENT" }],
          },
          {
            title: "Live code review and next steps",
            description: "A recorded review of real submissions with ideas to keep practising.",
            durationSeconds: 1800,
            isDownloadable: true,
            materials: [{ label: "Reading list", kind: "LINK" }],
          },
        ],
      },
    ],
  },
  {
    slug: "figma-from-scratch",
    title: "Figma from scratch",
    subtitle: "Go from blank canvas to a polished, interactive prototype.",
    description:
      "New to Figma or tired of guessing your way around it? This friendly course walks through the interface, frames, layout, reusable components and prototyping. You will build a small layout and clickable prototype from start to finish, and learn the shortcuts that make design work feel quick.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 0,
    categorySlug: "design",
    instructorId: PRIYA,
    publishedDaysAgo: 23,
    sections: [
      {
        title: "Getting comfortable",
        lessons: [
          {
            title: "The canvas and the toolbar",
            description: "A quick tour of the Figma interface so nothing feels mysterious.",
            durationSeconds: 780,
            isPreview: true,
          },
          {
            title: "Shapes, text and alignment",
            description: "The core tools you will use in almost every design file.",
            durationSeconds: 960,
          },
        ],
      },
      {
        title: "Layouts that feel tidy",
        lessons: [
          {
            title: "Frames and auto layout",
            description: "Make layouts that adapt instead of nudging every element by hand.",
            durationSeconds: 840,
            materials: [{ label: "Auto layout practise file", kind: "LINK" }],
          },
          {
            title: "Responsive page sections",
            description: "Resize a landing page from desktop to mobile with sensible constraints.",
            durationSeconds: 1020,
          },
        ],
      },
      {
        title: "Components and prototypes",
        lessons: [
          {
            title: "Reusable components with variants",
            description: "Build a button that changes size and tone cleanly.",
            durationSeconds: 900,
          },
          {
            title: "A clickable prototype",
            description: "Connect two screens and run your first walkthrough.",
            durationSeconds: 1140,
            materials: [{ label: "Prototype walkthrough notes", kind: "PDF" }],
          },
        ],
      },
    ],
  },
  {
    slug: "sql-for-analysts",
    title: "SQL for analysts",
    subtitle: "Answer real business questions with clear, dependable queries.",
    description:
      "Stop guessing your way through queries. This course starts with SELECT and joins and builds up to grouping, subqueries and window functions, always grounded in realistic questions you would actually be asked at work. You will finish with a query style that is easy for others to read and review.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 2400,
    categorySlug: "development",
    instructorId: DANIEL,
    publishedDaysAgo: 28,
    sections: [
      {
        title: "Finding and filtering data",
        lessons: [
          {
            title: "SELECT, WHERE and ORDER BY",
            description: "Read a table with confidence and narrow down to exactly what you need.",
            durationSeconds: 1200,
            isPreview: true,
          },
          {
            title: "Nulls, dates and text",
            description: "Handle the everyday gotchas that trip up new analysts.",
            durationSeconds: 1380,
            materials: [{ label: "Practice dataset", kind: "LINK" }],
          },
        ],
      },
      {
        title: "Joining tables",
        lessons: [
          {
            title: "Inner, left and right joins",
            description: "Combine tables without accidentally losing or duplicating rows.",
            durationSeconds: 1500,
          },
          {
            title: "Joining more than two tables",
            description: "Build a multi-table answer step by step and check it as you go.",
            durationSeconds: 1320,
          },
        ],
      },
      {
        title: "Summarising data",
        lessons: [
          {
            title: "GROUP BY and aggregate functions",
            description: "Turn rows into meaningful totals, averages and counts.",
            durationSeconds: 1440,
          },
          {
            title: "HAVING and conditional summaries",
            description: "Filter groups and measure things with filtered conditions.",
            durationSeconds: 1200,
            materials: [{ label: "Aggregate cheatsheet", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Level up with subqueries and windows",
        lessons: [
          {
            title: "Subqueries and CTEs",
            description: "Break complicated questions into readable steps.",
            durationSeconds: 1500,
          },
          {
            title: "Window functions in action",
            description: "Rank, compare and accumulate values over time.",
            durationSeconds: 1260,
            materials: [{ label: "Window function examples", kind: "LINK" }],
          },
        ],
      },
    ],
  },
  {
    slug: "storytelling-for-founders",
    title: "Storytelling for founders",
    subtitle: "Explain what you are building so people lean in and remember.",
    description:
      "Founders tell stories constantly: to customers, investors, teammates and themselves. This course helps you find the heart of your story, structure it simply, and adapt it for pitches, landing pages and everyday conversations. You will leave with a clear narrative you can use right away.",
    level: "INTERMEDIATE",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 5900,
    categorySlug: "business",
    instructorId: SOFIA,
    publishedDaysAgo: 34,
    sections: [
      {
        title: "Find the heart of the story",
        lessons: [
          {
            title: "The change you are trying to make",
            description: "Start with the shift you want to see in your customer's life.",
            durationSeconds: 1320,
            isPreview: true,
          },
          {
            title: "The problem, told with specifics",
            description: "Make the problem vivid and real without exaggerating it.",
            durationSeconds: 1500,
          },
        ],
      },
      {
        title: "Structure your narrative",
        lessons: [
          {
            title: "The simple five-beat story",
            description: "A flexible structure that works for pitches and product pages alike.",
            durationSeconds: 1380,
            materials: [{ label: "Narrative canvas", kind: "PDF" }],
          },
          {
            title: "Evidence that supports the story",
            description: "Choose proof points that build trust instead of overwhelming people.",
            durationSeconds: 1440,
          },
        ],
      },
      {
        title: "Tell it in the room",
        lessons: [
          {
            title: "From script to conversation",
            description: "Internalise your story so you can adapt it and still sound like yourself.",
            durationSeconds: 1500,
          },
          {
            title: "Handling questions and doubt",
            description: "Stay grounded and helpful when someone pokes at your story.",
            durationSeconds: 1260,
            materials: [{ label: "Pitch rehearsal checklist", kind: "PDF" }],
          },
        ],
      },
    ],
  },
  {
    slug: "gentle-guide-to-mindful-rest",
    title: "A gentle guide to mindful rest",
    subtitle: "Small practices to help your mind and body truly switch off.",
    description:
      "Rest is a skill, and most of us were never taught it. This calm, practical course explores why rest can feel hard, how to create small moments of recovery in ordinary days, and how to wind down without reaching for a screen. No experience with meditation is needed.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "PUBLISHED",
    priceCents: 0,
    categorySlug: "wellbeing",
    instructorId: SOFIA,
    publishedDaysAgo: 40,
    sections: [
      {
        title: "Why rest feels hard",
        lessons: [
          {
            title: "The myth of doing nothing",
            description: "Reframe rest as an active, valuable part of a full life.",
            durationSeconds: 1200,
            isPreview: true,
          },
          {
            title: "Listening for your early tired signals",
            description: "Learn to notice tiredness before it turns into exhaustion.",
            durationSeconds: 1380,
            materials: [{ label: "Energy check-in card", kind: "PDF" }],
          },
        ],
      },
      {
        title: "Rest in the middle of the day",
        lessons: [
          {
            title: "Three-minute resets",
            description: "Short breathing and grounding pauses you can do anywhere.",
            durationSeconds: 1500,
          },
        ],
      },
      {
        title: "Rest that lasts",
        lessons: [
          {
            title: "A wind-down routine that suits you",
            description: "Build an evening sequence that signals safety and calm to your mind.",
            durationSeconds: 1320,
            materials: [{ label: "Wind-down planner", kind: "PDF" }],
          },
          {
            title: "Your rest plan for the week",
            description: "Choose a few small commitments to protect your recovery.",
            durationSeconds: 1440,
            materials: [{ label: "Weekly rest plan", kind: "DOCUMENT" }],
          },
        ],
      },
    ],
  },
  {
    slug: "design-portfolios-that-get-replies",
    title: "Design portfolios that get replies",
    subtitle: "Shape your case studies so hiring teams understand your value fast.",
    description:
      "A draft course in progress. It will walk through choosing which projects to show, writing case studies that highlight decisions, and tailoring your portfolio for the roles you actually want.",
    level: "BEGINNER",
    type: "SELF_PACED",
    status: "DRAFT",
    priceCents: 3900,
    categorySlug: "design",
    instructorId: PRIYA,
    publishedDaysAgo: null,
    sections: [
      {
        title: "Choosing your projects",
        lessons: [
          {
            title: "What hiring teams look for",
            description: "Understand how a portfolio is skimmed before it is ever read closely.",
            durationSeconds: 900,
          },
          {
            title: "Quality over quantity",
            description: "Pick three projects that tell a coherent story about how you think.",
            durationSeconds: 1080,
          },
        ],
      },
      {
        title: "Writing the case study",
        lessons: [
          {
            title: "Setting up the problem clearly",
            description: "Give enough context that a reader can appreciate your decisions.",
            durationSeconds: 960,
          },
          {
            title: "Showing the thinking, not just the screens",
            description: "Explain trade-offs and outcomes so your process becomes visible.",
            durationSeconds: 1200,
          },
        ],
      },
    ],
  },
];
