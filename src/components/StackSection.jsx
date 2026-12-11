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
  const midpoint = Math.ceil(items.length / 2);
  const mobileRows = [items.slice(0, midpoint), items.slice(midpoint)];

  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="reveal-section reveal-delay-2 scroll-mt-20 border-t border-[var(--border-hairline)] py-8 sm:py-10 lg:scroll-mt-10"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="stack-heading"
          className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]"
        >
          TECH STACK &amp; WORKFLOW
        </h2>

        <Link
          href="/stack"
          onMouseEnter={playHoverTick}
          onClick={playClickTick}
          className="-mr-2 inline-flex min-h-[44px] items-center px-2 font-mono text-xs tracking-wider text-[var(--text-muted)] transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--text-primary)] active:scale-[0.98]"
        >
          VIEW ALL →
        </Link>
      </div>

      {/* Strictly mobile (<sm): 2-row edge-to-edge seamless marquee showing all stack items */}
      <div
        data-mobile-stack-marquee="true"
        aria-label="Technical stack and workflow"
        className="marquee-edge-fade -mx-5 space-y-2.5 overflow-hidden sm:hidden"
      >
        {mobileRows.map((rowItems, rowIndex) => (
          <div
            key={rowIndex}
            data-stack-marquee-row="true"
            className="w-full overflow-hidden"
          >
            <div
              className={`flex w-max items-center hover:[animation-play-state:paused] ${
                rowIndex === 0
                  ? 'mobile-stack-marquee'
                  : 'mobile-stack-marquee-reverse'
              }`}
            >
              {[0, 1].map((copyIndex) => (
                <ul
                  key={copyIndex}
                  data-marquee-copy="true"
                  aria-hidden={copyIndex === 1 ? 'true' : undefined}
                  className="flex shrink-0 items-center gap-2 pr-2"
                >
                  {rowItems.map((item) => (
                    <li
                      key={`${copyIndex}-${item}`}
                      className="inline-flex shrink-0 select-none items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-frame)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[13px] font-medium text-[var(--text-secondary)] shadow-[var(--pill-shadow)]"
                    >
                      <StackIcon name={item} className="h-3.5 w-3.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop (sm+): untouched wrapped stack pill grid with + more toggle */}
      <ul
        id="stack-pills-list"
        className="hidden sm:flex sm:flex-wrap sm:items-center sm:gap-2"
        aria-label="Technical stack and workflow"
      >
        {visibleItems.map((item) => (
          <li
            key={item}
            className="inline-flex select-none items-center gap-1.5 rounded-md border border-[var(--border-frame)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[13px] font-medium text-[var(--text-secondary)] shadow-[var(--pill-shadow)]"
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
              className="inline-flex items-center rounded-md border border-dashed border-[var(--border-frame)] bg-transparent px-3 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-[transform,border-color,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              + more
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
