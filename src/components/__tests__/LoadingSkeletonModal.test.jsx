import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import LoadingSkeletonModal, {
  InitialLoadingOverlay,
} from '@/components/LoadingSkeletonModal';

describe('NY favicon, Geist Pixel titles, theme-aware cursor, and centered loader', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('provides an NY SVG favicon in src/app/icon.svg', () => {
    const iconPath = path.resolve(process.cwd(), 'src/app/icon.svg');
    expect(fs.existsSync(iconPath)).toBe(true);
    const svg = fs.readFileSync(iconPath, 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('NY');
  });

  it('loads Geist_Pixel and sets tab title strictly to Portfolio', () => {
    const layoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/layout.js'),
      'utf8'
    );
    expect(layoutSrc).toMatch(/Geist_Pixel/);
    expect(layoutSrc).toMatch(/--font-pixel/);
    expect(layoutSrc).toMatch(/title:\s*['"]Portfolio['"]/);

    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/globals.css'),
      'utf8'
    );
    expect(css).toContain('--font-pixel');
    expect(css).toContain('--cursor-default');
    expect(css).toContain('--cursor-pointer');
  });

  it('renders a clean centered Geist Pixel "loading portfolio" indicator with center dot and custom signature mark', () => {
    const { container } = render(<LoadingSkeletonModal />);
    const overlay = screen.getByRole('status', { name: /loading portfolio/i });
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute('aria-busy', 'true');

    const label = screen.getByText(/loading portfolio/i);
    expect(label.className).toMatch(/font-pixel/);

    // Minimal center dot + custom signature mark using currentColor
    expect(container.querySelector('[data-preloader-dot="true"]')).toBeInTheDocument();
    const signatureSvg = container.querySelector('svg[data-signature-mark="true"]');
    expect(signatureSvg).toBeInTheDocument();
    expect(signatureSvg).toHaveAttribute('stroke', 'currentColor');

    // No boxed skeleton card or gray skeleton pulse bars
    expect(container.querySelector('.animate-pulse')).toBeNull();
  });

  it('transitions from dot expansion into top-left settle and dismisses InitialLoadingOverlay cleanly', () => {
    vi.useFakeTimers();
    const { container } = render(<InitialLoadingOverlay />);

    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(220);
    });

    const settlingMark = container.querySelector('[data-preloader-phase="settle"]');
    expect(settlingMark).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
  });
});
