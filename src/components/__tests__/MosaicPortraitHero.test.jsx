import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MosaicPortraitHero, {
  buildBackgroundMask,
} from '@/components/MosaicPortraitHero';
import { PreferencesProvider } from '@/context/PreferencesContext';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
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

  it('renders clean 2-column metadata top bar (Based in and Focus only) without Currently, small top signature, top theme toggle, or Explore the work button', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    expect(screen.queryByText(/^currently$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AI-First Builder/i)).not.toBeInTheDocument();
    expect(screen.getByText(/^based in$/i)).toBeInTheDocument();
    expect(screen.getByText(/^focus$/i)).toBeInTheDocument();

    // Desktop 2-column metadata grid stays anchored at sm+
    const desktopMeta = container.querySelector('dl');
    expect(desktopMeta.className).toMatch(/hidden/);
    expect(desktopMeta.className).toMatch(/sm:grid/);
    expect(desktopMeta.className).toMatch(/sm:grid-cols-2/);

    // Mobile-only seamless edge-to-edge marquee shows only Based in and Focus without truncation
    const mobileMarquee = container.querySelector('[data-mobile-marquee="true"]');
    expect(mobileMarquee).toBeInTheDocument();
    expect(mobileMarquee.className).toMatch(/sm:hidden/);
    const trackCopies = mobileMarquee.querySelectorAll('[data-marquee-copy="true"]');
    expect(trackCopies).toHaveLength(2);
    expect(trackCopies[0].textContent).not.toContain('AI-First Builder');
    expect(trackCopies[0].textContent).not.toContain('Currently');
    expect(trackCopies[0].textContent).toContain('Antique, PH');
    expect(trackCopies[0].textContent).toContain('Full-Stack Web Developer');
    expect(trackCopies[0].querySelector('.truncate')).toBeNull();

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
    expect(bgSignature).toHaveAttribute('aria-hidden', 'true');
    expect(bgSignature.className).toMatch(/pointer-events-none/);
    expect(bgSignature.className).toMatch(/text-\[var\(--text-primary\)\]\/(20|22|25)\b/);
    expect(
      bgSignature.compareDocumentPosition(canvas) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    const heading = screen.getByRole('heading', { level: 1, name: 'Nathaniel Yu' });
    expect(heading.className).toMatch(/font-pixel/);

    const hero = screen.getByRole('banner');
    const heroHeadline = screen.getByText('Web Developer & AI Engineer');
    const heroSubcopy = screen.getByText(
      'Fourth-year IT student focused on software engineering and applied AI—building practical web apps for everyday use.'
    );
    expect(hero).toContainElement(heroHeadline);
    expect(hero).toContainElement(heroSubcopy);
    expect(hero.textContent).not.toMatch(/junior developer/i);

    // Clear vertical separation, width constraint, line-height, and WCAG AA foreground contrast
    expect(heroHeadline.className).toMatch(/mb-2(\.5)?\b/);
    expect(heroSubcopy.className).toMatch(/max-w-xl/);
    expect(heroSubcopy.className).toMatch(/leading-relaxed/);
    expect(heroSubcopy.className).toMatch(/text-\[var\(--text-secondary\)\]/);
    expect(heroSubcopy.className).not.toMatch(/sm:text-\[var\(--text-muted\)\]/);

    // Mobile intro wrapper has frosted canvas scrim for legibility over white shirt tiles, while keeping sm+ desktop open
    const introBox = container.querySelector('[data-hero-intro="true"]');
    expect(introBox).toBeInTheDocument();
    expect(introBox.className).toMatch(/backdrop-blur/);
    expect(introBox.className).toMatch(/sm:bg-transparent/);
  });

  it('removes real multi-cell profile.jpg yellow-cream spotlight halos (chroma 36, r-g=3) while preserving warm skin, dark suit, and white shirt collar', () => {
    const cols = 10;
    const rows = 6;
    const pixels = new Uint8ClampedArray(cols * rows * 4);

    const setPx = (col, row, r, g, b) => {
      const i = (row * cols + col) * 4;
      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
      pixels[i + 3] = 255;
    };

    // Real corner studio backdrop RGB from public/profile.jpg
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        setPx(c, r, 203, 202, 174);
      }
    }

    // Multi-cell bright yellow-cream side halo RGB from public/profile.jpg (chroma=36, r-g=3)
    for (let r = 1; r <= 3; r++) {
      setPx(1, r, 245, 242, 209);
      setPx(2, r, 245, 242, 209);
      setPx(7, r, 244, 241, 208);
      setPx(8, r, 244, 241, 208);
    }

    // Real warm skin / ear RGB from public/profile.jpg (cols 3..6, rows 1..3)
    for (let r = 1; r <= 3; r++) {
      for (let c = 3; c <= 6; c++) {
        setPx(c, r, 234, 198, 162);
      }
    }

    // Real dark suit shoulders & lapels enclosing white shirt collar
    for (let r = 4; r <= 5; r++) {
      for (let c = 1; c <= 8; c++) {
        setPx(c, r, 45, 39, 41);
      }
    }
    setPx(4, 4, 236, 231, 211);
    setPx(5, 4, 236, 231, 211);
    setPx(4, 5, 236, 231, 211);
    setPx(5, 5, 236, 231, 211);

    const bgMask = buildBackgroundMask(pixels, cols, rows);

    // Multi-cell yellow-cream spotlight halos MUST ALL be removed (1), including 2-hop inner cells
    expect(bgMask[2 * cols + 1]).toBe(1);
    expect(bgMask[2 * cols + 2]).toBe(1);
    expect(bgMask[3 * cols + 2]).toBe(1);
    expect(bgMask[2 * cols + 7]).toBe(1);
    expect(bgMask[3 * cols + 7]).toBe(1);
    expect(bgMask[2 * cols + 8]).toBe(1);

    // Skin face, dark suit, and white shirt MUST be kept (0)
    expect(bgMask[2 * cols + 4]).toBe(0);
    expect(bgMask[4 * cols + 2]).toBe(0);
    expect(bgMask[4 * cols + 4]).toBe(0);
  });

  it('opens a deliberate 220dvh scroll-driven rift and completes right as #projects arrives', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const runway = container.querySelector('[data-rift-runway="true"]');
    const header = screen.getByRole('banner');
    expect(runway).toBeInTheDocument();
    expect(runway.className).toMatch(/h-\[220dvh\]/);
    // Outer scroll runway MUST always be pointer-events-none so it never blocks clicks on #projects below
    expect(runway.className).toMatch(/pointer-events-none/);
    expect(header.className).toMatch(/pointer-events-auto/);
    expect(runway).toHaveAttribute('data-rift-progress', '0');

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 1000,
    });

    // Mid-scroll (520px out of 1200px sticky travel): rift is noticeably ~50% open
    runway.getBoundingClientRect = () => ({
      top: -520,
      bottom: 1680,
      height: 2200,
      left: 0,
      right: 1200,
      width: 1200,
    });
    fireEvent.scroll(window);

    const midProgress = Number(runway.getAttribute('data-rift-progress'));
    expect(midProgress).toBeGreaterThan(0.4);
    expect(midProgress).toBeLessThan(0.6);

    // At 1050px (87.5% of 1200px sticky travel = exact arrival of #projects): rift is 100% done & hidden
    runway.getBoundingClientRect = () => ({
      top: -1050,
      bottom: 1150,
      height: 2200,
      left: 0,
      right: 1200,
      width: 1200,
    });
    fireEvent.scroll(window);

    expect(Number(runway.getAttribute('data-rift-progress'))).toBe(1);
    expect(header.className).toMatch(/invisible/);
    expect(header.className).toMatch(/pointer-events-none/);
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
