import {
  siAndroidstudio,
  siCline,
  siCss,
  siFirebase,
  siGit,
  siGithub,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPython,
  siRailway,
  siReact,
  siTailwindcss,
  siVercel,
  siVite,
  siXml,
} from 'simple-icons';
import {
  Code2,
  FlaskConical,
  PenTool,
  ScanText,
  Terminal,
  Workflow,
} from 'lucide-react';

function GroqEmblemIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M17.5 12a5.5 5.5 0 1 1-1.6-3.9" />
      <path d="M17.5 12H12.5" />
      <path d="M17.5 12v6.5" />
    </svg>
  );
}

function JavaCupIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M9 4c0 1.4 1.5 1.9 1.5 3.3S9 9 9 10" />
      <path d="M13 3c0 1.4 1.5 1.9 1.5 3.3S13 8 13 9" />
      <path d="M6 12h10v3.5a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 6 15.5V12Z" />
      <path d="M16 13h1.5a2 2 0 0 1 0 4H16" />
      <path d="M5 22h12" />
    </svg>
  );
}

function VsCodeRibbonIcon({ className, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M17.5 2.2 8.7 10.1 4.1 6.6 2 7.8v8.4l2.1 1.2 4.6-3.5 8.8 7.9 4.5-2.1V4.3l-4.5-2.1Zm0 4.5v10.6L11.7 12l5.8-5.3ZM4.2 14.3V9.7L7.1 12l-2.9 2.3Z" />
    </svg>
  );
}

function AntigravityMarkIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4.5 19.5 12 4.5l7.5 15" />
      <path d="M8.5 14.5c2.2-1.4 4.8-1.4 7 0" />
    </svg>
  );
}

const SIMPLE_ICON_MAP = {
  HTML5: { icon: siHtml5, color: 'text-[#E34F26]' },
  CSS3: { icon: siCss, color: 'text-[#663399] dark:text-[#A78BFA]' },
  'Tailwind CSS': { icon: siTailwindcss, color: 'text-[#0284C7] dark:text-[#38BDF8]' },
  JavaScript: { icon: siJavascript, color: 'text-[#CA8A04] dark:text-[#F7DF1E]' },
  React: { icon: siReact, color: 'text-[#0891B2] dark:text-[#61DAFB]' },
  'Next.js': { icon: siNextdotjs, color: 'text-[var(--text-primary)]' },
  Vite: { icon: siVite, color: 'text-[#646CFF] dark:text-[#818CF8]' },
  'Node.js': { icon: siNodedotjs, color: 'text-[#3C873A] dark:text-[#5FA04E]' },
  PHP: { icon: siPhp, color: 'text-[#5A6096] dark:text-[#8892BF]' },
  Python: { icon: siPython, color: 'text-[#3776AB] dark:text-[#60A5FA]' },
  XML: { icon: siXml, color: 'text-[#EA580C] dark:text-[#FB923C]' },
  'PostgreSQL (Neon)': { icon: siPostgresql, color: 'text-[#336791] dark:text-[#60A5FA]' },
  MySQL: { icon: siMysql, color: 'text-[#00758F] dark:text-[#38BDF8]' },
  Firebase: { icon: siFirebase, color: 'text-[#DD2C00] dark:text-[#FFCA28]' },
  'Firebase Firestore': { icon: siFirebase, color: 'text-[#DD2C00] dark:text-[#FFCA28]' },
  Vercel: { icon: siVercel, color: 'text-[var(--text-primary)]' },
  Railway: { icon: siRailway, color: 'text-[var(--text-primary)]' },
  'Git & GitHub': { icon: siGithub, color: 'text-[var(--text-primary)]' },
  Git: { icon: siGit, color: 'text-[#F05032]' },
  GitHub: { icon: siGithub, color: 'text-[var(--text-primary)]' },
  'Gemini API': { icon: siGooglegemini, color: 'text-[#4E82EE] dark:text-[#8AB4F8]' },
  Cline: { icon: siCline, color: 'text-[var(--text-primary)]' },
  'Android Studio': { icon: siAndroidstudio, color: 'text-[#22A35A] dark:text-[#3DDC84]' },
};

const CUSTOM_ICON_MAP = {
  Java: { Component: JavaCupIcon, color: 'text-[#EA2D2E] dark:text-[#F87171]' },
  'VS Code': { Component: VsCodeRibbonIcon, color: 'text-[#007ACC] dark:text-[#38BDF8]' },
  'Groq RAG': { Component: GroqEmblemIcon, color: 'text-[#F55036]' },
  'Google Antigravity': {
    Component: AntigravityMarkIcon,
    color: 'text-[#4285F4] dark:text-[#60A5FA]',
  },
  'Codex CLI': { Component: Terminal, color: 'text-[var(--text-primary)]' },
  'Prompt Engineering': {
    Component: PenTool,
    color: 'text-[#7C3AED] dark:text-[#A78BFA]',
  },
  'AI Orchestration': {
    Component: Workflow,
    color: 'text-[#0D9488] dark:text-[#2DD4BF]',
  },
  'TDD Workflows': {
    Component: FlaskConical,
    color: 'text-[#16A34A] dark:text-[#4ADE80]',
  },
  'Python OCR': {
    Component: ScanText,
    color: 'text-[#3776AB] dark:text-[#60A5FA]',
  },
};

export default function StackIcon({ name, className = 'h-3.5 w-3.5 shrink-0' }) {
  const simpleEntry = SIMPLE_ICON_MAP[name];
  if (simpleEntry) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        data-stack-icon={name}
        className={`${className} ${simpleEntry.color}`}
      >
        <path d={simpleEntry.icon.path} />
      </svg>
    );
  }

  const customEntry = CUSTOM_ICON_MAP[name];
  if (customEntry) {
    const Icon = customEntry.Component;
    return (
      <Icon
        aria-hidden="true"
        data-stack-icon={name}
        className={`${className} ${customEntry.color}`}
      />
    );
  }

  return (
    <Code2
      aria-hidden="true"
      data-stack-icon={name}
      className={`${className} text-[var(--text-muted)]`}
    />
  );
}
