/**
 * Single source of truth for everything the site says about Marina.
 * Every fact here comes from her CV or from details she gave directly.
 * Anything not yet confirmed is wrapped in `todo()` so it renders as a visible
 * placeholder and can be found with a search for "todo(".
 * Copy is kept short on purpose: numbers and visuals first, sentences second.
 */

export type Todo = { kind: "todo"; note: string };
export const todo = (note: string): Todo => ({ kind: "todo", note });
export type Text = string | Todo;

/**
 * The site's own address, used for canonical links, the sitemap and social previews.
 * NEXT_PUBLIC_SITE_URL wins (set it when a custom domain is added); on Vercel the
 * production domain is filled in automatically; locally it falls back to localhost.
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const site = {
  url: siteUrl(),
  locale: "en",
};

export const person = {
  name: "Marina Lamey Gendey",
  shortName: "Marina Lamey",
  title: "Senior Full Stack Engineer",
  location: "Cairo, Egypt",
  email: "marinalamey16@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/marina-lamey-03650b225",
    github: "https://github.com/MarinaLamey",
  },
  cv: "/Marina-Lamey-Gendey-CV.pdf",
  portrait: {
    src: "/images/marina-portrait-v2.jpg",
    width: 900,
    height: 1125,
    alt: "Marina Lamey Gendey, smiling, wearing round gold-rimmed glasses and a black blazer, against a deep red background",
  },
};

export const hero = {
  lineInterface: "I build the interface",
  lineSystem: "and the systems behind it.",
  statement: "Nearly six years shipping React, Next.js and Node.js products, from the screen down to the data.",
  now: "Now building fintech products for small and medium businesses at MI Technologies.",
  apps: "15+",
};

export const about = {
  pull: "I studied how people think before I wrote code for them. It still shapes every interface I build.",
};

export type KpiViz =
  | { kind: "dots"; count: number }
  | { kind: "ring"; percent: number }
  | { kind: "beforeAfter"; after: number }
  | { kind: "years"; from: number; to: number }
  | { kind: "threshold"; value: number; max: number };

export type Kpi = {
  id: string;
  /** Counted up from zero on scroll. */
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  how?: string;
  viz: KpiViz;
};

/** Every number here is from the CV. */
export const kpis: Kpi[] = [
  {
    id: "apps",
    value: 15,
    suffix: "+",
    label: "Production apps delivered",
    how: "Full stack, Next.js to PostgreSQL",
    viz: { kind: "dots", count: 15 },
  },
  { id: "lighthouse", value: 95, suffix: "+", label: "Lighthouse performance", viz: { kind: "ring", percent: 95 } },
  {
    id: "lcp",
    value: 1,
    prefix: "<",
    suffix: "s",
    label: "Largest Contentful Paint",
    viz: { kind: "threshold", value: 1, max: 2.5 },
  },
  {
    id: "faster",
    value: 40,
    suffix: "%",
    label: "Faster data fetching",
    how: "Redis + TanStack Query",
    viz: { kind: "beforeAfter", after: 60 },
  },
  {
    id: "errors",
    value: 35,
    suffix: "%",
    label: "Fewer runtime errors",
    how: "Strict TypeScript + Prisma",
    viz: { kind: "beforeAfter", after: 65 },
  },
  {
    id: "years",
    value: 5,
    suffix: "+",
    label: "Years shipping",
    how: "Freelance since 2020, now at MI Technologies",
    viz: { kind: "years", from: 2020, to: 2026 },
  },
];

export type Layer = {
  id: string;
  name: string;
  tools: string[];
};

/** The stack, top to bottom. */
export const layers: Layer[] = [
  { id: "interface", name: "Interface", tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Sass", "Framer Motion"] },
  { id: "state", name: "State & data fetching", tools: ["TanStack Query", "Redux Toolkit", "Zustand", "React Hook Form"] },
  { id: "api", name: "APIs & auth", tools: ["REST", "JWT", "RBAC", "httpOnly cookies", "Firebase Auth", "Postman"] },
  { id: "services", name: "Services", tools: ["Node.js", "NestJS", "Express.js", "Apache Kafka", "Microservices"] },
  { id: "data", name: "Data", tools: ["PostgreSQL", "Prisma", "MySQL", "Redis"] },
  { id: "delivery", name: "Delivery", tools: ["Docker", "Google Cloud", "Vercel", "CI/CD", "Git & GitHub"] },
];

/** Skills that sit across every layer rather than in one. */
export const around = [
  {
    name: "Performance & testing",
    items: ["Critical rendering path", "Lighthouse audits", "SSR, SSG & ISR", "DevTools profiling", "Jest"],
  },
  {
    name: "Product & UX",
    items: ["Figma", "Adobe XD", "Design systems", "Accessibility", "Information architecture"],
  },
  {
    name: "AI-assisted development",
    items: ["AI coding agents", "Reusable agent skills", "LLM code evaluation"],
  },
  {
    name: "Ways of working",
    items: ["Agile (Scrum & Kanban)", "Jira", "Cross-functional teams"],
  },
];

export type Shot = { src: string; width: number; height: number; alt: string; caption?: string };

export type CaseStudy = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  role: string;
  stack: string[];
  links: { label: string; href: string }[];
  metrics?: { value: string; label: string }[];
  highlights: string[];
  architecture?: { layer: string; tools: string[] }[];
  shots?: { desktop: Shot; mobile: Shot; detail?: Shot };
};

export const caseStudies: CaseStudy[] = [
  {
    id: "n-negm-cartilla",
    name: "N-Negm Cartilla",
    kind: "Full-stack e-commerce platform",
    summary: "An online store I designed, built and deployed solo: storefront, admin, API and database.",
    role: "Sole engineer, from interface to database and deployment",
    stack: [
      "Next.js (App Router)",
      "TypeScript",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "TanStack Query",
      "Firebase Auth",
      "Tailwind CSS",
      "Sass",
    ],
    links: [
      { label: "Visit the live store", href: "https://e-commerce-website-next-js-type-scr.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/MarinaLamey" },
    ],
    metrics: [
      { value: "95+", label: "Lighthouse score" },
      { value: "<1s", label: "Page loads" },
      { value: "1", label: "Engineer, front to back" },
    ],
    highlights: [
      "ACID orders + stock",
      "ISR with targeted revalidation",
      "Redis cache on hot reads",
      "RBAC, JWT in httpOnly cookies",
      "Google sign-in via Firebase",
      "Typed data access layer",
    ],
    architecture: [
      { layer: "Storefront & admin", tools: ["Next.js", "TypeScript", "TanStack Query", "Tailwind CSS", "Sass"] },
      { layer: "API & auth", tools: ["Node.js", "Express.js", "Firebase Auth", "JWT + RBAC"] },
      { layer: "Cache", tools: ["Redis"] },
      { layer: "Data", tools: ["Prisma", "PostgreSQL"] },
    ],
    shots: {
      desktop: {
        src: "/images/work/n-negm-product-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "N-Negm Cartilla product page on desktop: an eyeshadow palette with its price, stock count and a note saying 50 more can be added to the cart",
        caption: "Product page: price, stock and how many more can go in the cart.",
      },
      mobile: {
        src: "/images/work/n-negm-category-mobile.jpg",
        width: 1170,
        height: 2532,
        alt: "N-Negm Cartilla beauty category on a phone, with the catalog menu and the first product card",
        caption: "The same catalog on a phone.",
      },
      detail: {
        src: "/images/work/n-negm-category-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "N-Negm Cartilla beauty and personal care category on desktop, showing four product cards with prices and add-to-cart controls",
        caption: "Category page with stock-aware add-to-cart on every card.",
      },
    },
  },
  {
    id: "negmcinema",
    name: "NegmCinema",
    kind: "Film app with a 3D cinema",
    summary:
      "A cinema-style film app: trailers play in the hero, every film has real viewer reviews and its own page, and a 3D cinema shows the view from any seat.",
    role: "Sole developer, design and code",
    stack: [
      "React 19",
      "TypeScript",
      "Redux Toolkit",
      "RTK Query",
      "React Router 7",
      "three.js",
      "Tailwind CSS 4",
      "Vite",
      "Vercel Functions",
      "TMDB API",
    ],
    links: [
      { label: "Open the live app", href: "https://negm-cinema-project.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/MarinaLamey/NegmCinemaProject" },
    ],
    metrics: [
      { value: "154", label: "Seats in the 3D cinema" },
      { value: "8", label: "Pages, each loaded on demand" },
      { value: "0", label: "API keys in the browser" },
    ],
    highlights: [
      "3D seat preview built with three.js",
      "Muted trailers playing in the hero",
      "Discover filters kept in the URL",
      "Real TMDB user reviews on every film",
      "Cast, crew and filmography pages",
      "Prefetch on hover, code-split pages",
      "Server proxy and a Content Security Policy",
    ],
    architecture: [
      { layer: "Interface", tools: ["React 19", "TypeScript", "Tailwind CSS 4", "three.js"] },
      { layer: "State & data", tools: ["Redux Toolkit", "RTK Query cache", "React Router 7"] },
      { layer: "API", tools: ["Vercel Function proxy", "TMDB API and reviews", "Parameter allowlist"] },
      { layer: "Delivery", tools: ["Vite", "Code splitting", "Content Security Policy"] },
    ],
    shots: {
      desktop: {
        src: "/images/work/negmcinema-home-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "NegmCinema home page on desktop: Avengers: Doomsday billed in tall marquee letters between rows of gold bulbs, with Film details, Watch trailer and Add to watchlist buttons",
        caption: "This week's trending films, billed like a cinema marquee, with the trailer playing behind.",
      },
      mobile: {
        src: "/images/work/negmcinema-reviews-mobile.jpg",
        width: 1170,
        height: 2532,
        alt: "NegmCinema reviews for Inception on a phone: 9 reviews by TMDB users, the first from kreetchy rated 10 out of 10, with a link to all reviews on TMDB",
        caption: "Real reviews from TMDB users on every film, newest first.",
      },
      detail: {
        src: "/images/work/negmcinema-seats-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "NegmCinema 3D seat preview: the view of the screen from row C, seat 11, between red velvet curtains under gold bulbs, next to a panel saying Fully immersed, 57 degrees of screen width, 9 degrees off centre, 10.4 metres to the screen",
        caption: "Pick a seat and the camera takes you there, with how big and how straight-on the screen will look.",
      },
    },
  },
  {
    id: "kanban-dashboard",
    name: "Kanban Dashboard",
    kind: "Real-time task board",
    summary: "A drag-and-drop task board where every change shows instantly and syncs in the background.",
    role: "Sole developer, built as a technical assessment",
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "TanStack Query v5",
      "dnd-kit",
      "Material UI",
      "Framer Motion",
      "Axios",
      "json-server",
    ],
    links: [
      { label: "Try the live board", href: "https://kanban-dashboard-rho.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/MarinaLamey/Kanban-Dashboard" },
    ],
    metrics: [
      { value: "3", label: "Optimistic mutations" },
      { value: "4", label: "Columns, each paginated" },
      { value: "1", label: "Hook owns all data logic" },
    ],
    highlights: [
      "Optimistic create, edit and delete",
      "Automatic rollback when a save fails",
      "Background re-sync after every change",
      "Drag across columns with dnd-kit",
      "Instant search, memoized",
      "Spring layout animations",
    ],
    architecture: [
      { layer: "Interface", tools: ["Next.js 16", "React 19", "Material UI", "Framer Motion"] },
      { layer: "Interaction", tools: ["dnd-kit", "Search", "Per-column pagination"] },
      { layer: "Server state", tools: ["TanStack Query", "Optimistic updates", "Rollback"] },
      { layer: "API", tools: ["Next.js route handlers", "json-server locally", "REST"] },
    ],
    shots: {
      desktop: {
        src: "/images/work/kanban-board-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "Kanban Dashboard on desktop: a dark board with Backlog, In progress, Review and Done columns, a task filter and one task card in each column",
        caption: "Four columns. Drag a card and it moves at once; the save happens in the background.",
      },
      mobile: {
        src: "/images/work/kanban-board-mobile.jpg",
        width: 1170,
        height: 2532,
        alt: "Kanban Dashboard on a phone, with the columns stacked and the task filter at the top",
        caption: "Columns stack on a phone.",
      },
      detail: {
        src: "/images/work/kanban-dialog-desktop.jpg",
        width: 2880,
        height: 1800,
        alt: "Kanban Dashboard with the New Task dialog open, showing title and description fields with Cancel and Save buttons",
        caption: "New tasks appear before the server answers, and roll back if it fails.",
      },
    },
  },
];

export const approach = [
  { title: "Types as a safety net", body: "Strict TypeScript + Prisma.", tag: "−35% errors" },
  { title: "Cache close to the user", body: "Redis + TanStack Query.", tag: "40% faster" },
  { title: "Performance is a requirement", body: "SSR, SSG and ISR where they fit.", tag: "95+ Lighthouse" },
  { title: "Secure by default", body: "Server-side RBAC, tokens in httpOnly cookies.", tag: "RBAC" },
  { title: "Design from how people think", body: "A psychology degree, used to cut cognitive load.", tag: "UX" },
  { title: "AI as a working tool", body: "Coding agents daily, reusable agent skills.", tag: "AI" },
];

export type Role = {
  title: string;
  org: string;
  period: string;
  start: string; // ISO month, used for <time>
  place: string;
  note?: string;
  points: string[];
};

export const experience: Role[] = [
  {
    title: "Senior Frontend Engineer",
    org: "MI Technologies",
    period: "May 2026 to present",
    start: "2026-05",
    place: "Cairo, on-site, full-time",
    note: "Fintech for small and medium businesses in the Saudi market.",
    points: [
      "Next.js, React and TypeScript apps",
      "Node.js + NestJS microservices over Kafka",
      "Docker on Google Cloud, features shipped end to end",
      "Certificate of Appreciation from the Managing Director and CTO",
    ],
  },
  {
    title: "Full Stack Software Engineer (AI Training)",
    org: "Outlier",
    period: "April 2026 to May 2026",
    start: "2026-04",
    place: "Remote, contract",
    points: ["Evaluated multi-language code used to train LLMs", "Wrote, optimized and reviewed code solutions"],
  },
  {
    title: "Full Stack Developer (Freelance)",
    org: "Fiverr & Upwork",
    period: "October 2020 to January 2026",
    start: "2020-10",
    place: "Cairo, remote clients",
    points: [
      "15+ production full-stack apps",
      "NestJS microservices, Kafka, Docker, Google Cloud",
      "Requirements, Figma prototypes, then the build",
    ],
  },
];

export const education = [
  { title: "Diploma in Clinical Psychology", org: "Helwan University", year: "2023" },
  { title: "BA in Psychology", org: "Helwan University", year: "2021" },
];

export type CertificateImage = { src: string; width: number; height: number; alt: string };

export type Course = {
  name: string;
  /** ISO date, shown with Intl */
  completed?: string;
  duration?: string;
  image?: CertificateImage;
  /** Code printed on the certificate, checkable with the issuer */
  code?: string;
  /** Public verification page */
  verifyUrl?: string;
};

export type Certificate = {
  id: string;
  issuer: string;
  /** Platform the certificate came through, when it differs from the issuer */
  via?: string;
  mark: string;
  date?: string;
  courses: Course[];
};

/** Every detail below is copied from the certificates Marina supplied. */
export const certificates: Certificate[] = [
  {
    id: "iti",
    issuer: "Information Technology Institute",
    via: "Mahara-Tech",
    mark: "ITI",
    date: "March 2026",
    courses: [
      {
        name: "React JS",
        completed: "2026-03-19",
        duration: "6 h 25 min",
        code: "GGX9VCD6Rv",
        image: {
          src: "/images/certificates/iti-react.webp",
          width: 1030,
          height: 722,
          alt: "ITI Mahara-Tech certificate of completion for React JS, awarded to Marina Lamey, 19 March 2026",
        },
      },
      {
        name: "TypeScript Fundamentals",
        completed: "2026-03-18",
        duration: "2 h 8 min",
        code: "xBhIgJ6BVf",
        image: {
          src: "/images/certificates/iti-typescript.webp",
          width: 1027,
          height: 722,
          alt: "ITI Mahara-Tech certificate of completion for TypeScript Fundamentals, awarded to Marina Lamey, 18 March 2026",
        },
      },
      {
        name: "The Complete Node.js Course: RESTful web services with Node.js, Express and MongoDB",
        completed: "2026-03-23",
        duration: "8 h 5 min",
        code: "reyCMbFpTP",
        image: {
          src: "/images/certificates/iti-nodejs.webp",
          width: 1061,
          height: 752,
          alt: "ITI Mahara-Tech certificate of completion for The Complete Node.js Course, awarded to Marina Lamey, 23 March 2026",
        },
      },
    ],
  },
  {
    id: "ibm",
    issuer: "IBM SkillsBuild",
    via: "Credly",
    mark: "IBM",
    date: "March 2026",
    courses: [
      {
        name: "Web Development Fundamentals",
        completed: "2026-03-26",
        verifyUrl: "https://www.credly.com/badges/3d7f2ce6-f9aa-4d81-bda1-3495773d8a92",
        image: {
          src: "/images/certificates/ibm-web-development.png",
          width: 1876,
          height: 705,
          alt: "IBM SkillsBuild Web Development Fundamentals badge on Credly, issued to Marina Lamey on 26 March 2026",
        },
      },
    ],
  },
  {
    id: "udacity",
    issuer: "Udacity",
    mark: "U",
    courses: [{ name: "Browser Rendering Optimization" }, { name: "Designing RESTful APIs" }, { name: "Relational Databases" }],
  },
];

/** Award from Marina's current employer, from the certificate she supplied. */
export const recognition = {
  title: "Certificate of Appreciation",
  org: "MI Technologies",
  citation:
    "For outstanding dedication and valuable contributions to the successful completion of key initiatives.",
  signedBy: "Signed by the Managing Director and the Chief Technology Officer.",
  image: {
    src: "/images/certificates/mi-appreciation.png",
    width: 790,
    height: 610,
    alt: "MI Technologies Certificate of Appreciation awarded to Marina Lamey for outstanding dedication and valuable contributions to the successful completion of key initiatives",
  } satisfies CertificateImage,
};

export const nav = [
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "experience", label: "Experience" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];
