'use client';

import { usePreferences } from '@/context/PreferencesContext';

export default function VisitButton({
  href,
  children,
  className = '',
  onClick,
  onMouseEnter,
  ...props
}) {
  const { playHoverTick, playClickTick } = usePreferences();

  const handleMouseEnter = (event) => {
    playHoverTick();
    onMouseEnter?.(event);
  };

  const handleClick = (event) => {
    playClickTick();
    onClick?.(event);
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
      className={`group relative inline-flex touch-manipulation items-center justify-center overflow-hidden rounded-lg border border-transparent bg-[var(--btn-primary-bg)] font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-[color,border-color,transform] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-white focus-visible:text-white active:scale-[0.98] dark:hover:border-[var(--border-hover)] dark:focus-visible:border-[var(--border-hover)] ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        data-visit-hover-fill="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[#0F62FE] transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:translate-x-0 group-focus-visible:translate-x-0 dark:bg-[#27272A]"
      />
      <span className="relative z-10">{children}</span>
    </a>
  );
}
