export const PROFILE = {
  name: 'Nathaniel Yu',
  role: 'Full-Stack & Generative AI Engineer',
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
  { id: 'stack', label: 'Stack', href: '/#stack' },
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
    badges: ['CAPSTONE', 'WEBSITE'],
    logoUrl: '/AICSl-logo.jpg',
    previewImage: '/AICS-preview.jpg',
    iconType: 'gov',
    visitUrl: 'https://aicsportal.dev',
    techStack: ['PHP', 'MySQL', 'Python OCR', 'Tailwind CSS'],
  },
  {
    id: 'studybuddy',
    title: 'StudyBuddy',
    subtitle: 'AI Learning & Quiz Companion',
    description:
      'AI study companion turning PDFs and notes into 10-question quizzes with Neon PostgreSQL and TTS.',
    longDescription:
      'AI study companion turning PDFs and notes into 10-question quizzes with Neon PostgreSQL and TTS.',
    badges: ['PERSONAL PROJECT', 'WEBSITE'],
    logoUrl: '/StudyBuddy-logo.jpg',
    previewImage: '/StudyBuddy-preview.png',
    iconType: 'edu',
    visitUrl: 'https://studybuddy-ph.vercel.app/',
    techStack: ['Next.js', 'React', 'Neon PostgreSQL', 'Gemini API', 'TTS'],
  },
  {
    id: 'mt-igbobolo',
    title: 'Mt. Igbobolo Resort',
    subtitle: 'Hike & Pool Reservation Platform',
    description:
      'Hike and pool booking platform in Hamtic, Antique with dynamic pricing and a multilingual AI concierge.',
    longDescription:
      'Hike and pool booking platform in Hamtic, Antique with dynamic pricing and a multilingual AI concierge.',
    badges: ['PERSONAL PROJECT', 'WEBSITE'],
    logoUrl: '/Mt.Igbobolo-logo.jpg',
    previewImage: '/MtIgbobolo-preview.jpg',
    iconType: 'resort',
    visitUrl: 'https://mtigbobolo.vercel.app/',
    techStack: ['Next.js', 'Tailwind CSS', 'Gemini API', 'Multilingual AI'],
  },
  {
    id: 'sac-reserve',
    title: 'SAC Reserve',
    subtitle: 'Campus Venue Reservation App',
    description:
      "Android venue reservation app for St. Anthony's College built with Java, XML, and Firebase.",
    longDescription:
      "Android venue reservation app for St. Anthony's College built with Java, XML, and Firebase.",
    badges: ['ACADEMIC PROJECT', 'ANDROID APP'],
    logoUrl: null,
    previewImage: null,
    iconType: 'mobile',
    visitUrl: 'https://github.com/yuki111002',
    techStack: ['Java', 'Android XML', 'Firebase'],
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
    title: 'IBM Philippines — Industry Visit & Seminar',
    organization: 'Eastwood City, Quezon City',
  },
  {
    year: '2026',
    title: 'Concentrix — Industry Visit & Seminar',
    organization: 'Bonifacio Global City (BGC)',
  },
  {
    year: '2026',
    title: 'AI-First Software Builder',
    organization: 'Independent · Web & Mobile Systems',
  },
  {
    year: '2023–2027',
    title: "BS in Information Technology — Dean's Lister",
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
