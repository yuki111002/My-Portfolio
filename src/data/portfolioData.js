export const PROFILE = {
  name: 'Nathaniel Yu',
  email: '3yunatnat@gmail.com',
  role: 'Full-Stack & Generative AI Engineer',
  basedIn: 'Antique, PH',
  focus: 'Full-Stack Web Developer',
  heroLead: 'Web Developer & AI Engineer',
  heroSubcopy:
    'Fourth-year IT student focused on software engineering and applied AI—building practical web apps for everyday use.',
  portrait: '/profile.jpg',
  portraitAlt: 'Portrait of Nathaniel Yu',
  allProjectsUrl: '/projects',
  allStackUrl: '/stack',
  githubArchiveUrl: 'https://github.com/yuki111002',
  links: [
    { label: 'github', url: 'https://github.com/yuki111002' },
    {
      label: 'linkedin',
      url: 'https://www.linkedin.com/in/nathaniel-yu-987b7a343/',
    },
  ],
};

export const NAV_SECTIONS = [
  { id: 'projects', label: 'Projects', href: '/#projects' },
  { id: 'experience', label: 'Experience', href: '/#experience' },
  { id: 'stack', label: 'Tech Stack', href: '/#stack' },
  { id: 'certifications', label: 'Certifications', href: '/#certifications' },
];

export const PROJECTS = [
  {
    id: 'aics-portal',
    title: 'AICS Portal',
    subtitle: 'PSWDO Antique Pre-Screening & OCR',
    description:
      'Web-based AICS pre-screening and OCR document verification platform for PSWDO Antique.',
    longDescription:
      'Web-based AICS pre-screening and OCR document verification platform for PSWDO Antique.',
    about:
      'Web-based Assistance to Individuals in Crisis Situation (AICS) pre-screening and automated document verification portal built for the Provincial Social Welfare and Development Office (PSWDO) of Antique. It streamlines intake checks, status visibility, and beneficiary guidance so social workers can review crisis aid applications with fewer manual bottlenecks.',
    features: [
      'Automated OCR and computer-vision document verification for applicant IDs and supporting papers',
      'Structured applicant pre-screening workflow with real-time application status tracking',
      'Automated SMS distribution notifications for approval and payout updates',
      '"Ask AICS" virtual assistant answering beneficiary eligibility and requirement questions',
    ],
    badges: ['CAPSTONE', 'WEBSITE'],
    logoUrl: '/AICSl-logo.jpg',
    previewImage: '/AICS-preview.jpg',
    iconType: 'gov',
    visitUrl: 'https://aicsportal.dev',
    techStack: [
      'PHP',
      'MySQL',
      'Tailwind CSS',
      'JavaScript',
      'Python OCR',
      'Gemini API',
      'Groq RAG',
    ],
    screenshots: [
      {
        src: '/AICS-preview.jpg',
        alt: 'AICS Portal landing page',
        caption: 'AICS Portal Landing Page',
      },
      {
        src: '/aics-user-dashboard.jpg',
        alt: 'AICS Portal applicant overview dashboard',
        caption: 'Applicant Overview Dashboard',
      },
      {
        src: '/aics-user-gis.jpg',
        alt: 'AICS Portal General Intake Sheet and request submission',
        caption: 'General Intake Sheet & Request Submission',
      },
      {
        src: '/aics-admin-dashboard.jpg',
        alt: 'PSWDO personnel overview and analytics dashboard',
        caption: 'PSWDO Personnel Overview & Analytics',
      },
      {
        src: '/aics-admin-map.jpg',
        alt: 'Antique assistance heatmap analytics',
        caption: 'Antique Assistance Heatmap Analytics',
      },
    ],
  },
  {
    id: 'studybuddy',
    title: 'StudyBuddy',
    subtitle: 'AI Learning & Quiz Companion',
    description:
      'AI study companion turning PDFs and notes into 10-question quizzes with Neon PostgreSQL and TTS.',
    longDescription:
      'AI study companion turning PDFs and notes into 10-question quizzes with Neon PostgreSQL and TTS.',
    about:
      'Interactive AI-assisted study web application that converts uploaded PDFs and lecture notes into structured practice quizzes and audio study sessions. Built for students reviewing dense coursework, it pairs instant question explanations with persistent study progress in one focused workspace.',
    features: [
      'PDF text extraction from uploaded lecture slides, handouts, and study notes',
      'Generated 10-question multiple-choice quizzes with instant answer explanations',
      'Bilingual neural text-to-speech playback for hands-free audio review sessions',
      'Persistent quiz history and progress tracking backed by Neon PostgreSQL and Prisma',
    ],
    badges: ['PERSONAL PROJECT', 'WEBSITE'],
    logoUrl: '/StudyBuddy-logo.jpg',
    previewImage: '/studybuddy-landing.png',
    iconType: 'edu',
    visitUrl: 'https://studybuddy-ph.vercel.app/',
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Neon PostgreSQL',
      'Prisma',
      'Gemini API',
      'Groq',
    ],
    screenshots: [
      {
        src: '/studybuddy-landing.png',
        alt: 'StudyBuddy dark-mode landing page',
        caption: 'StudyBuddy Landing Page',
      },
      {
        src: '/studybuddy-dashboard.png',
        alt: 'StudyBuddy study dashboard with decks and attempts',
        caption: 'Study Dashboard (Decks & Attempts)',
      },
      {
        src: '/studybuddy-create-quiz.png',
        alt: 'StudyBuddy create a new quiz interface',
        caption: 'Create a New Quiz',
      },
      {
        src: '/studybuddy-quiz.png',
        alt: 'StudyBuddy interactive quiz with Pip reaction',
        caption: 'Interactive Quiz & Pip Reaction',
      },
    ],
  },
];

export const EXPERIENCES = [
  {
    year: '2026',
    title: 'Programmer',
    organization: 'PSWDO Antique · AICS Portal',
  },
  {
    year: '2026',
    title: 'IBM Philippines - Industry Visit & Seminar',
    organization: 'Eastwood City, Quezon City',
  },
  {
    year: '2026',
    title: 'Concentrix - Industry Visit & Seminar',
    organization: 'Bonifacio Global City (BGC)',
  },
  {
    year: '2026',
    title: 'Full-Stack & AI Developer',
    organization: 'Independent · Web & Mobile Systems',
  },
  {
    year: '2023–2027',
    title: "BS in Information Technology - Dean's Lister",
    organization: "St. Anthony's College · San Jose, Antique",
  },
];

export const STACK = [
  'Next.js',
  'React',
  'Tailwind CSS',
  'JavaScript',
  'Node.js',
  'PHP',
  'Python',
  'PostgreSQL (Neon)',
  'MySQL',
  'Firebase',
  'Vercel',
  'Railway',
  'Git & GitHub',
  'Gemini API',
  'Groq RAG',
  'Prompt Engineering',
  'AI Orchestration',
  'TDD Workflows',
];

export const STACK_CATEGORIES = [
  {
    category: 'FRONTEND',
    items: [
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'JavaScript',
      'React',
      'Next.js',
      'Vite',
    ],
  },
  {
    category: 'BACKEND & MOBILE',
    items: ['Node.js', 'PHP', 'Python', 'Java', 'XML'],
  },
  {
    category: 'DATABASES & CLOUD',
    items: [
      'PostgreSQL (Neon)',
      'MySQL',
      'Firebase Firestore',
      'Vercel',
      'Railway',
    ],
  },
  {
    category: 'AI & AGENTIC WORKFLOWS',
    items: [
      'Gemini API',
      'Groq RAG',
      'Prompt Engineering',
      'AI Orchestration',
      'Google Antigravity',
      'Cline',
      'Codex CLI',
      'TDD Workflows',
      'Python OCR',
    ],
  },
  {
    category: 'DEVELOPER TOOLS',
    items: ['Git', 'GitHub', 'VS Code', 'Android Studio'],
  },
];

export const BADGES_AND_CERTIFICATIONS = [
  {
    id: 'ibm-craft-precise-prompts',
    title: 'Craft Precise Prompts for AI Models',
    issuer: 'IBM SkillsBuild',
    issuedDate: '29 NOV 2026',
    verifyUrl: 'https://www.credly.com/go/c6wRaIdw',
    imageUrl: '/CraftPrecisePromptsforAIModels_Badge.webp',
  },
];
