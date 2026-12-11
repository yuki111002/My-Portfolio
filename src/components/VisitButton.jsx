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
      className={`group relative inline-flex touch-manipulation items-center justify-center overflow-hidden rounded-lg border border-transparent bg-[var(--btn-primary-bg)] font-mono text-xs font-medium text-[var(--btn-primary-text)] transition-[color,border-color,transform] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#5F765E] hover:text-[#F4F6EE] focus-visible:border-[#5F765E] focus-visible:text-[#F4F6EE] active:scale-[0.98] ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        data-visit-hover-fill="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[#5F765E] transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:translate-x-0 group-focus-visible:translate-x-0"
      />
      <span className="relative z-10">{children}</span>
    </a>
  );
}
