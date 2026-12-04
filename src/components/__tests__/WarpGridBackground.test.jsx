import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import WarpGridBackground, {
  computeWarpOffset,
} from '@/components/WarpGridBackground';
import { PreferencesProvider } from '@/context/PreferencesContext';

function mockMatchMedia(matches) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe('WarpGridBackground gravity-well wireframe grid', () => {
  beforeEach(() => {
    mockMatchMedia(false);
    document.documentElement.className = 'dark';
    document.documentElement.dataset.theme = 'dark';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('bends grid vertices smoothly toward the gravity well and leaves distant vertices undisturbed', () => {
    const near = computeWarpOffset(160, 100, 100, 100, 260, 0, null);
    // Vertex to the right of well (160 > 100) pulls leftward (dx < 0) into the well
    expect(near.dx).toBeLessThan(-4);
    expect(Math.abs(near.dy)).toBeLessThan(0.01);
    expect(near.intensity).toBeGreaterThan(0.3);

    // Vertex well outside influence radius stays completely flat
    const far = computeWarpOffset(700, 700, 100, 100, 260, 0, null);
    expect(far.dx).toBe(0);
    expect(far.dy).toBe(0);
    expect(far.intensity).toBe(0);

    // Expanding pulse ripple adds noticeable radial energy along its wavefront
    const pulsed = computeWarpOffset(220, 100, 100, 100, 260, 0, {
      x: 100,
      y: 100,
      radius: 120,
      strength: 1,
    });
    const unpulsed = computeWarpOffset(220, 100, 100, 100, 260, 0, null);
    expect(pulsed.intensity).toBeGreaterThan(unpulsed.intensity);
  });

  it('renders a non-interactive fixed full-viewport canvas layer', () => {
    const { container } = render(
      <PreferencesProvider>
        <WarpGridBackground />
      </PreferencesProvider>
    );

    const canvas = container.querySelector('canvas[data-warp-grid="true"]');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas.className).toMatch(/fixed/);
    expect(canvas.className).toMatch(/pointer-events-none/);
  });

  it('respects prefers-reduced-motion and skips animation frame loops', () => {
    mockMatchMedia(true);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const { container } = render(
      <PreferencesProvider>
        <WarpGridBackground />
      </PreferencesProvider>
    );

    const canvas = container.querySelector('canvas[data-warp-grid="true"]');
    expect(canvas).toHaveAttribute('data-reduced-motion', 'true');
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('starts animation loop when 2d context exists and cleans up rAF and listeners on unmount', () => {
    mockMatchMedia(false);
    const fakeCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      setTransform: vi.fn(),
      createRadialGradient: vi.fn(() => ({
        addColorStop: vi.fn(),
      })),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(() => fakeCtx);

    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementationOnce((cb) => {
        cb(16);
        return 88;
      })
      .mockReturnValue(88);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(
      <PreferencesProvider>
        <WarpGridBackground />
      </PreferencesProvider>
    );

    expect(rafSpy).toHaveBeenCalled();
    // Pure wireframe grid: no radial lighting glow/halo fill and single uniform stroke pass
    expect(fakeCtx.createRadialGradient).not.toHaveBeenCalled();
    expect(fakeCtx.fillRect).not.toHaveBeenCalled();
    expect(fakeCtx.stroke).toHaveBeenCalledTimes(1);

    fireEvent.pointerMove(window, { clientX: 300, clientY: 240 });
    fireEvent.pointerDown(window, { clientX: 300, clientY: 240 });

    unmount();

    expect(cancelSpy).toHaveBeenCalledWith(88);
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function));

    HTMLCanvasElement.prototype.getContext = origGetContext;
  });
});
