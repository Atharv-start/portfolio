export const XP_LEVELS = [
  { threshold: 0, label: 'LVL 1 — Explorer' },
  { threshold: 15, label: 'LVL 2 — Apprentice' },
  { threshold: 35, label: 'LVL 3 — Developer' },
  { threshold: 55, label: 'LVL 4 — Architect' },
  { threshold: 75, label: 'LVL 5 — Veteran' },
  { threshold: 90, label: 'LVL MAX — Legend' },
];

export const TAGLINES = [
  'Full-Stack Developer · Systems Integrator · Open-Source Contributor',
  'Building reliable systems, one commit at a time.',
  'JavaScript & C++ across enterprise and open-source battlegrounds.',
  'CS undergrad with real-world production battle scars.',
];

export const NAV_ITEMS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'Stats' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Quests' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Trophies' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE_BARS = [
  { label: 'Problem Solving', value: 92 },
  { label: 'Full-Stack Dev', value: 88 },
  { label: 'Software Development', value: 78 },
  { label: 'Open Source', value: 90 },
];

export const ABOUT_DETAILS = [
  {
    title: 'Education',
    body: 'SRM Institute of Science and Technology',
    meta: 'B.Tech CSE · 2024–2028 · CGPA 9.53/10',
  },
  {
    title: 'Internship',
    body: 'IT Intern @ Hyundai Motor India (AutoEver)',
    meta: 'SAP ERP · MES Integration · API Architecture',
  },
  {
    title: 'Open-Source Record',
    body: '25+ PRs merged across 5 org repos',
    meta: 'GirlScript Summer of Code 2025',
  },
  {
    title: 'Battle Honors',
    body: 'Hackathon & Ideathon Achievements: Participated in multiple national hackathons and ideathons; secured Top 30 among 600+ teams at the Altruisty Hackathon, became a Finalist at the Brain Brew Ideathon, and achieved National Runner-Up in a national-level hackathon.',
    meta: 'HackElite · Altruisty · Brain Brew',
  },
];

export const SKILL_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'languages', label: 'Languages' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'database', label: 'Databases' },
  { id: 'tools', label: 'Tools' },
  { id: 'concepts', label: 'Concepts' },
];

export const SKILLS = [
  { icon: 'JS', name: 'JavaScript', category: 'languages', level: 90 },
  { icon: 'C++', name: 'C++', category: 'languages', level: 85 },
  { icon: 'SQL', name: 'SQL', category: 'languages', level: 75 },
  { icon: 'Re', name: 'React', category: 'frontend', level: 88 },
  { icon: 'Nx', name: 'Next.js', category: 'frontend', level: 80 },
  { icon: 'H5', name: 'HTML', category: 'frontend', level: 95 },
  { icon: 'CS', name: 'CSS', category: 'frontend', level: 90 },
  { icon: 'Tw', name: 'Tailwind', category: 'frontend', level: 82 },
  { icon: 'No', name: 'Node.js', category: 'backend', level: 87 },
  { icon: 'Ex', name: 'Express.js', category: 'backend', level: 85 },
  { icon: 'AP', name: 'REST APIs', category: 'backend', level: 88 },
  { icon: 'Mg', name: 'MongoDB', category: 'database', level: 83 },
  { icon: 'Fb', name: 'Firebase', category: 'database', level: 80 },
  { icon: 'SL', name: 'SQLite', category: 'database', level: 72 },
  { icon: 'Gt', name: 'Git', category: 'tools', level: 90 },
  { icon: 'GH', name: 'GitHub', category: 'tools', level: 90 },
  { icon: 'Pm', name: 'Postman', category: 'tools', level: 82 },
  { icon: 'DS', name: 'Data Structures', category: 'concepts', level: 88 },
  { icon: 'Al', name: 'Algorithms', category: 'concepts', level: 85 },
  { icon: 'OO', name: 'OOP', category: 'concepts', level: 87 },
  { icon: 'DB', name: 'DB Management', category: 'concepts', level: 80 },
];

export const EXPERIENCES = [
  {
    badge: 'MAIN QUEST',
    badgeClass: '',
    role: 'Information Technology Intern',
    org: 'Hyundai Motor India Limited (AutoEver)',
    date: 'June 2026',
    objectives: [
      {
        prefix: 'Architected SAP ERP data integration (MES-EAI, BOM, routing) across ',
        strong: '8 manufacturing & logistics processes',
        suffix: ', enabling real-time production-data sync with stakeholders.',
      },
      {
        prefix: 'Resolved complex integration challenges connecting SAP ERP, MES, and government tax-compliance APIs (GST e-invoicing, e-way bill), boosting API-driven workflow reliability.',
      },
      {
        prefix: 'Authored end-to-end technical documentation and process diagrams for the order-to-billing workflow across ',
        strong: '4+ integrated systems',
        suffix: ', improving onboarding and operational observability.',
      },
    ],
    tags: ['SAP ERP', 'MES', 'API Integration', 'Documentation'],
    xp: '+950',
  },
  {
    badge: 'SIDE QUEST',
    badgeClass: 'side-quest',
    role: 'Open Source Contributor',
    org: 'GirlScript Summer of Code',
    date: 'Aug 2025 – Oct 2025',
    objectives: [
      {
        prefix: 'Contributed to codebases across ',
        strong: '5 company/org repos',
        suffix: ', rapidly onboarding to unfamiliar architectures and shipping production-quality code.',
      },
      {
        prefix: 'Shipped ',
        strong: '25+ merged pull requests',
        suffix: ' — fixing bugs, optimizing algorithms, and adding feature enhancements via peer-reviewed Git workflows.',
      },
    ],
    tags: ['Open Source', 'Git', 'Code Review', 'Algorithms'],
    xp: '+750',
  },
  {
    badge: 'GUILD QUEST',
    badgeClass: 'guild-quest',
    role: 'Events Associate Lead',
    org: 'QwickLabs Developer Club',
    date: 'Ongoing',
    objectives: [
      {
        prefix: 'Organized technical workshops and hackathons for ',
        strong: '100+ participants',
        suffix: ', managing event planning, logistics, and speaker coordination.',
      },
    ],
    tags: ['Leadership', 'Event Management', 'Community'],
    xp: '+500',
  },
];

export const PROJECTS = [
  {
    id: 'weeverything',
    name: 'WeEverything',
    subtitle: 'Full-Stack Super-App SaaS Platform',
    stars: '★★★★★',
    starsLabel: '5 out of 5 stars',
    tech: [
      'Next.js',
      'TypeScript',
      'NestJS',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Socket.IO',
    ],
    challenge:
      'Users juggle fragmented apps for social networking, real-time messaging, peer-to-peer payments, and daily productivity tools — demanding a unified, fault-tolerant super-app architecture.',
    approach:
      'Engineered a TypeScript monorepo (Next.js + NestJS) backed by PostgreSQL, Prisma, and Redis — delivering Socket.IO real-time messaging with read receipts, Clerk + rotating JWT/Argon2id authentication, and atomic transactional wallet operations over a double-entry ledger.',
    resultPrefix: 'Shipped a ',
    resultStrong: 'production-deployed',
    resultSuffix:
      ' super-app SaaS platform uniting real-time chat, social Moments, ledger-backed wallet transfers, modular mini-apps, and an admin console.',
    links: [
      {
        id: 'proj-weeverything-github',
        label: 'GitHub',
        href: 'https://github.com/Atharv-start/weeverything',
        kind: 'github',
      },
      {
        id: 'proj-weeverything-live',
        label: 'Live Demo',
        href: 'https://weeverything-web-chi.vercel.app',
        kind: 'live',
      },
    ],
  },
  {
    id: 'ai-pam',
    name: 'AI PAM',
    subtitle: 'AI Powered Assistant Manager',
    stars: '★★★★☆',
    starsLabel: '4 out of 5 stars',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'OpenAI API'],
    challenge:
      'Manual task management and email drafting consumed significant time — teams needed an intelligent assistant to streamline daily workflows.',
    approach:
      'Built a full-stack AI assistant integrating the OpenAI API with OOP design patterns, backed by a modular REST API and scalable MongoDB schema.',
    resultPrefix: 'Reduced manual workflow effort by ',
    resultStrong: '~40%',
    resultSuffix: '. Delivered a maintainable, modular codebase that scales.',
    links: [
      {
        id: 'proj-aipam-github',
        label: 'GitHub',
        href: 'https://github.com/Atharv-start/ai-pam',
        kind: 'github',
      },
    ],
  },
  {
    id: 'jannconnect',
    name: 'JannConnect',
    subtitle: 'Government Scheme Discovery Platform',
    stars: '★★★★★',
    starsLabel: '5 out of 5 stars',
    tech: ['React', 'Firebase', 'Tailwind', 'AI Chatbot'],
    challenge:
      'Citizens struggle to discover and verify eligibility for 50+ government and NGO welfare schemes scattered across bureaucratic channels.',
    approach:
      'Built a full-stack discovery platform with eligibility filters, category search, Firebase Firestore for real-time data, and a voice-enabled AI chatbot for guided eligibility checks.',
    resultPrefix:
      'Enabled citizens to discover relevant schemes in seconds. The AI chatbot improved reliability and accessibility of eligibility verification.',
    resultStrong: '',
    resultSuffix: '',
    links: [
      {
        id: 'proj-jannconnect-github',
        label: 'GitHub',
        href: 'https://github.com/Atharv-start/JannConnect',
        kind: 'github',
      },
      {
        id: 'proj-jannconnect-live',
        label: 'Live Demo',
        href: 'https://jannconnect.netlify.app/',
        kind: 'live',
      },
    ],
  },
  {
    id: 'booksbykilo',
    name: 'BooksByKilo',
    subtitle: 'Full Stack Bookstore Platform',
    stars: '★★★★☆',
    starsLabel: '4 out of 5 stars',
    tech: ['Next.js', 'Node.js', 'Express', 'SQLite'],
    challenge:
      'A freelance client needed a production-ready e-commerce bookstore with real inventory management, secure auth, and an admin dashboard.',
    approach:
      'Developed a full-stack platform supporting 100+ product listings with search, cart, and order processing. Implemented JWT auth and a role-based admin dashboard with secure engineering practices.',
    resultPrefix: 'Delivered a ',
    resultStrong: 'production-deployed',
    resultSuffix:
      ' platform for a real client. Clean architecture with separation between frontend and backend.',
    links: [
      {
        id: 'proj-booksbykilo-frontend',
        label: 'Frontend',
        href: 'https://github.com/Atharv-start/booksbykilo-frontend',
        kind: 'frontend',
      },
      {
        id: 'proj-booksbykilo-backend',
        label: 'Backend',
        href: 'https://github.com/Atharv-start/BooksByKilo-Backend',
        kind: 'backend',
      },
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    rarity: 'legendary',
    rarityLabel: 'LEGENDARY',
    title: 'National Runner-Up',
    desc: 'HackElite 2026 National Level Hackathon',
    meta: 'INR 10,000 Prize · Jan 2026',
  },
  {
    rarity: 'epic',
    rarityLabel: 'EPIC',
    title: 'Client Ship',
    desc: 'Designed, developed & deployed BooksByKilo for a freelance client',
    meta: 'Production Deploy · Dec 2025',
  },
  {
    rarity: 'epic',
    rarityLabel: 'EPIC',
    title: 'Top 30 of 600+',
    desc: 'Altruisty Hackathon — outperformed 95% of competing teams',
    meta: 'Aug 2025',
  },
  {
    rarity: 'rare',
    rarityLabel: 'RARE',
    title: 'Top 4 Ideator',
    desc: 'Brain Brew Ideathon — top-tier problem-solving under pressure',
    meta: 'Sep 2025',
  },
  {
    rarity: 'rare',
    rarityLabel: 'RARE',
    title: 'McKinsey Forward',
    desc: 'Completed the McKinsey Forward Program — leadership & problem-solving',
    meta: 'Dec 2025',
  },
];

export const CONTACT_INFO = {
  email: 'atharvraj1122@gmail.com',
  phone: '+91 9890545954',
  githubUrl: 'https://github.com/Atharv-start',
  heroGithubUrl: 'https://github.com/atharvraj1122',
  heroLinkedinUrl: 'https://www.linkedin.com/in/atharvraj1122',
  contactLinkedinUrl:
    'https://www.linkedin.com/in/atharv-raj-pandab-15496a30a?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app',
};
