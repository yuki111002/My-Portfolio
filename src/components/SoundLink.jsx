'use client';

import Link from 'next/link';
import { usePreferences } from '@/context/PreferencesContext';

export default function SoundLink({
  href,
  onMouseEnter,
  onClick,
  children,
  ...props
}) {
  const { playHoverTick, playClickTick } = usePreferences();
  const isExternal =
    props.target === '_blank' ||
    /^(?:https?:|mailto:|tel:)/i.test(String(href));

  const handleMouseEnter = (event) => {
    playHoverTick();
    onMouseEnter?.(event);
  };

  const handleClick = (event) => {
    playClickTick();
    onClick?.(event);
  };

  if (isExternal) {
    return (
      <a
        href={href}
        onMouseEnter={handleMouseEnter}
        onClick={handleClick}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Link>
  );
}
