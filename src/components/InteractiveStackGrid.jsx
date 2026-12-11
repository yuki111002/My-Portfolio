'use client';

import StackIcon from '@/components/StackIcon';
import { usePreferences } from '@/context/PreferencesContext';

export default function InteractiveStackGrid({ categories = [] }) {
  const { playHoverTick } = usePreferences();

  return (
    <div className="mt-12 space-y-10">
      {categories.map((group) => (
        <section
          key={group.category}
          aria-labelledby={`stack-cat-${group.category}`}
          className="border-t border-[var(--border-hairline)] pt-6 first:border-t-0 first:pt-0"
        >
          <h2
            id={`stack-cat-${group.category}`}
            className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]"
          >
            {group.category}
          </h2>

          <ul className="flex flex-wrap items-center gap-2.5">
            {group.items.map((item) => (
              <li
                key={item}
                onMouseEnter={playHoverTick}
                className="inline-flex cursor-default items-center gap-2 rounded-lg border border-[var(--border-frame)] bg-[var(--surface)] px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)] shadow-[var(--pill-shadow)] transition-[transform,border-color,background-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
              >
                <StackIcon name={item} className="h-3.5 w-3.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
