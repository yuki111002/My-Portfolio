import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import LoadingSkeletonModal, {
  InitialLoadingOverlay,
} from '@/components/LoadingSkeletonModal';

describe('NY favicon, strict Portfolio title, and skeleton loading modal', () => {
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

  it('sets tab title strictly to Portfolio without name or subtitle overrides', () => {
    const layoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/layout.js'),
      'utf8'
    );
    expect(layoutSrc).toMatch(/title:\s*['"]Portfolio['"]/);

    const projectsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/projects/page.js'),
      'utf8'
    );
    const stackSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/stack/page.js'),
      'utf8'
    );
    expect(projectsSrc).not.toMatch(/title:\s*`Projects/);
    expect(stackSrc).not.toMatch(/title:\s*`Tech Stack/);
  });

  it('renders LoadingSkeletonModal as an accessible status overlay', () => {
    render(<LoadingSkeletonModal />);
    const overlay = screen.getByRole('status', { name: /loading portfolio/i });
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute('aria-busy', 'true');
  });

  it('dismisses InitialLoadingOverlay cleanly after load completes', () => {
    vi.useFakeTimers();
    render(<InitialLoadingOverlay />);

    expect(
      screen.getByRole('status', { name: /loading portfolio/i })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(
      screen.queryByRole('status', { name: /loading portfolio/i })
    ).not.toBeInTheDocument();
  });
});
