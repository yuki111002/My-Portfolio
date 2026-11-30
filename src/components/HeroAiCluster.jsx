'use client';

import { Cpu, Terminal } from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';

function GeminiSparkleIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.5C12.5 7.2 16.8 11.5 22.5 12C16.8 12.5 12.5 16.8 12 22.5C11.5 16.8 7.2 12.5 1.5 12C7.2 11.5 11.5 7.2 12 1.5Z" />
    </svg>
  );
}

function GroqEmblemIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.5 12a5.5 5.5 0 1 1-1.6-3.9" />
      <path d="M17.5 12H12.5" />
      <path d="M17.5 12v6.5" />
    </svg>
  );
}

const AI_TILES = [
  {
    id: 'gemini',
    label: 'Gemini',
    rotateClass: '-rotate-6',
    marginClass: '',
    Icon: GeminiSparkleIcon,
  },
  {
    id: 'groq',
    label: 'Groq',
    rotateClass: 'rotate-3',
    marginClass: '-ml-1.5',
    Icon: GroqEmblemIcon,
  },
  {
    id: 'agents',
    label: 'AI Agents',
    rotateClass: '-rotate-3',
    marginClass: '-ml-1.5',
    Icon: Cpu,
  },
  {
    id: 'prompting',
    label: 'Prompting',
    rotateClass: 'rotate-2',
    marginClass: '-ml-1.5',
    Icon: Terminal,
  },
];

export default function HeroAiCluster() {
  const { playHoverTick } = usePreferences();

  return (
    <span className="mx-1 inline-flex shrink-0 items-center align-middle whitespace-nowrap">
      {AI_TILES.map(({ id, label, rotateClass, marginClass, Icon }) => (
        <span
          key={id}
          tabIndex={0}
          role="img"
          aria-label={label}
          onMouseEnter={playHoverTick}
          onFocus={playHoverTick}
          className={`group/ai relative inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--squircle-bg)] text-[var(--squircle-text)] shadow-md ring-1 ring-black/15 transition-transform duration-200 ease-out hover:z-20 hover:-translate-y-1 hover:scale-110 focus-visible:z-20 focus-visible:-translate-y-1 focus-visible:scale-110 ${rotateClass} ${marginClass}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span
            role="tooltip"
            className="pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-md border border-[var(--border-frame)] bg-[var(--card-deck)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-all duration-200 ease-out group-hover/ai:translate-y-0 group-hover/ai:opacity-100 group-focus-visible/ai:translate-y-0 group-focus-visible/ai:opacity-100"
          >
            {label}
          </span>
        </span>
      ))}
    </span>
  );
}
