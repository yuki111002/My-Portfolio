import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import React from 'react';

vi.mock('next/image', () => ({
  default: ({ fill, priority, unoptimized, ...props }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return React.createElement('img', {
      ...props,
      'data-fill': fill ? 'true' : undefined,
      'data-priority': priority ? 'true' : undefined,
    });
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

// Silence jsdom's unimplemented HTMLCanvasElement.getContext stderr noise
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null;
}
