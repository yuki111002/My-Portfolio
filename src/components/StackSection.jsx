'use client';

import { useState } from 'react';
import Link from 'next/link';
import StackIcon from '@/components/StackIcon';
import { usePreferences } from '@/context/PreferencesContext';

const DEFAULT_VISIBLE_COUNT = 10;

export default function StackSection({ items = [] }) {
  const [expanded, setExpanded] = useState(false);
  const { playHoverTick, playClickTick } = usePreferences();

  const visibleItems = expanded ? items : items.slice(0, DEFAULT_VISIBLE_COUNT);
  const hiddenCount = items.length - visibleItems.length;

  return (
    <div
      id="stack"
      className="mt-10 scroll-mt-20 border-t border-[var(--border-hairline)] pt-8 lg:scroll-mt-10"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
          STACK &amp; WORKFLOW
        </h3>

        <Link
          href="/stack"
          onMouseEnter={playHoverTick}
          onClick={playClickTick}
          className="-mr-2 inline-flex min-h-[44px] items-center px-2 font-mono text-xs tracking-wider text-[var(--text-muted)] transition-all duration-200 hover:text-[var(--text-primary)] active:scale-[0.98]"
        >
          VIEW ALL →
        </Link>
      </div>

      <ul
        id="stack-pills-list"
        className="flex flex-wrap items-center gap-2"
        aria-label="Technical stack and workflow"
      >
        {visibleItems.map((item) => (
          <li
            key={item}
            className="inline-flex select-none items-center gap-1.5 rounded-md border border-[var(--border-frame)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] shadow-[var(--pill-shadow)]"
          >
            <StackIcon name={item} className="h-3.5 w-3.5 shrink-0" />
            {item}
          </li>
        ))}

        {!expanded && hiddenCount > 0 && (
          <li>
            <button
              type="button"
              onMouseEnter={playHoverTick}
              onClick={() => {
                playClickTick();
                setExpanded(true);
              }}
              title={`Show ${hiddenCount} more stack items`}
              className="inline-flex items-center rounded-md border border-dashed border-[var(--border-frame)] bg-transparent px-3 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              + more
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
