import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MosaicPortraitHero, {
  buildBackgroundMask,
} from '@/components/MosaicPortraitHero';
import { PreferencesProvider } from '@/context/PreferencesContext';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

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

describe('MosaicPortraitHero minimal landing composition, halo removal, and scroll rift', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
    localStorage.clear();
    document.documentElement.className = 'dark';
    document.documentElement.dataset.theme = 'dark';
    mockMatchMedia(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders clean 3-column metadata top bar without small top signature, top theme toggle, or Explore the work button', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    expect(screen.getByText(/^currently$/i)).toBeInTheDocument();
    expect(screen.getByText(/^based in$/i)).toBeInTheDocument();
    expect(screen.getByText(/^focus$/i)).toBeInTheDocument();

    // Only the single oversized signature behind the portrait remains
    const signatures = container.querySelectorAll('svg[data-signature-mark="true"]');
    expect(signatures).toHaveLength(1);
    expect(signatures[0]).toHaveAttribute('stroke', 'currentColor');

    // No top theme toggle and no Explore the work CTA in the hero
    expect(
      screen.queryByRole('button', {
        name: /switch to light theme|switch to dark theme/i,
      })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /explore the work/i })
    ).not.toBeInTheDocument();
  });

  it('renders full-bleed B&W mosaic portrait from /profile.jpg with signature behind profile and exact Tagline + Subtext intro', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile.jpg"]'
    );
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('role', 'img');
    expect(canvas).toHaveAttribute('data-color-mode', 'bw');
    expect(canvas.className).toMatch(/inset-0/);

    const bgSignature = container.querySelector('[data-hero-signature="true"]');
    expect(bgSignature).toBeInTheDocument();
    expect(bgSignature).toHaveAttribute('data-layer', 'behind-portrait');
    expect(
      bgSignature.compareDocumentPosition(canvas) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    const heading = screen.getByRole('heading', { level: 1, name: 'Nathaniel Yu' });
    expect(heading.className).toMatch(/font-pixel/);

    const hero = screen.getByRole('banner');
    expect(hero.textContent).toContain(
      'IT student practicing AI-driven web development.'
    );
    expect(hero.textContent).toContain(
      'I orchestrate generative AI and modern web stacks to bridge the gap between ideas and deployment—turning everyday bottlenecks into practical tools people actually use.'
    );
    expect(hero.textContent).not.toMatch(/junior developer/i);
  });

  it('removes bright studio spotlight halos around the cheeks/neck while preserving warm skin, dark suit, and enclosed white shirt', () => {
    // 7x6 synthetic portrait grid:
    // outer corners = darker cream (205,205,188)
    // spotlight halo right beside face/neck = bright off-white (245,245,238)
    // face/skin = warm peach (215,155,120)
    // suit = dark charcoal (34,34,40)
    // enclosed shirt inside suit = pure white (248,248,248)
    const cols = 7;
    const rows = 6;
    const pixels = new Uint8ClampedArray(cols * rows * 4);

    const setPx = (col, row, r, g, b) => {
      const i = (row * cols + col) * 4;
      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
      pixels[i + 3] = 255;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        setPx(c, r, 205, 205, 188);
      }
    }

    // Bright spotlight halo next to cheeks/neck (must be masked as background!)
    setPx(1, 2, 245, 245, 238);
    setPx(5, 2, 245, 245, 238);
    setPx(1, 3, 248, 248, 242);
    setPx(5, 3, 248, 248, 242);

    // Warm skin face (cols 2..4, rows 1..3)
    for (let r = 1; r <= 3; r++) {
      for (let c = 2; c <= 4; c++) {
        setPx(c, r, 215, 155, 120);
      }
    }

    // Dark suit shoulders & lapels (rows 4..5) enclosing white shirt at (3,4) & (3,5)
    for (let r = 4; r <= 5; r++) {
      for (let c = 1; c <= 5; c++) {
        setPx(c, r, 34, 34, 40);
      }
    }
    setPx(3, 4, 248, 248, 248);
    setPx(3, 5, 248, 248, 248);

    const bgMask = buildBackgroundMask(pixels, cols, rows);

    // Bright spotlight halos next to cheeks/neck MUST be removed (1)
    expect(bgMask[2 * cols + 1]).toBe(1);
    expect(bgMask[2 * cols + 5]).toBe(1);
    expect(bgMask[3 * cols + 1]).toBe(1);
    expect(bgMask[3 * cols + 5]).toBe(1);

    // Skin face, dark suit, and enclosed white shirt MUST be kept (0)
    expect(bgMask[2 * cols + 3]).toBe(0);
    expect(bgMask[4 * cols + 2]).toBe(0);
    expect(bgMask[4 * cols + 3]).toBe(0);
  });

  it('opens the scroll-driven rift transition as the user scrolls down', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const runway = container.querySelector('[data-rift-runway="true"]');
    expect(runway).toBeInTheDocument();
    expect(runway).toHaveAttribute('data-rift-progress', '0');

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 1000,
    });
    runway.getBoundingClientRect = () => ({
      top: -400,
      bottom: 1400,
      height: 1800,
      left: 0,
      right: 1200,
      width: 1200,
    });

    fireEvent.scroll(window);

    const progress = Number(runway.getAttribute('data-rift-progress'));
    expect(progress).toBeGreaterThan(0.3);
    expect(progress).toBeLessThan(0.8);
  });

  it('respects prefers-reduced-motion and skips scroll rift / continuous animation frames', () => {
    mockMatchMedia(true);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const bgSignature = container.querySelector('[data-hero-signature="true"]');
    expect(bgSignature).toHaveAttribute('data-reduced-motion', 'true');

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile.jpg"]'
    );
    fireEvent.pointerMove(canvas, { clientX: 120, clientY: 120 });
    expect(rafSpy).not.toHaveBeenCalled();

    const runway = container.querySelector('[data-rift-runway="true"]');
    expect(runway).toHaveAttribute('data-rift-progress', '0');
  });

  it('cancels active animation frames and removes pointer & scroll listeners on unmount', () => {
    mockMatchMedia(false);
    const fakeCtx = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      setTransform: vi.fn(),
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(16) })),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      stroke: vi.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineCap: 'round',
      lineJoin: 'round',
      globalCompositeOperation: 'source-over',
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(() => fakeCtx);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(77);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const winRemoveSpy = vi.spyOn(window, 'removeEventListener');

    const { container, unmount } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile.jpg"]'
    );
    const canvasRemoveSpy = vi.spyOn(canvas, 'removeEventListener');

    fireEvent.pointerMove(canvas, { clientX: 100, clientY: 100 });
    expect(rafSpy).toHaveBeenCalledTimes(1);

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(77);
    expect(canvasRemoveSpy).toHaveBeenCalledWith(
      'pointermove',
      expect.any(Function)
    );
    expect(canvasRemoveSpy).toHaveBeenCalledWith(
      'pointerleave',
      expect.any(Function)
    );
    expect(winRemoveSpy).toHaveBeenCalledWith('scroll', expect.any(Function));

    HTMLCanvasElement.prototype.getContext = origGetContext;
  });
});
