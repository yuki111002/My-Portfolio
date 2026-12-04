import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MosaicPortraitHero from '@/components/MosaicPortraitHero';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';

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

describe('MosaicPortraitHero full-bleed B&W portrait, signature-behind-profile, and scroll rift', () => {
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

  it('renders 3-column metadata top bar (Currently, Based in, Focus), custom signature mark, and working theme toggle', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    expect(screen.getByText(/^currently$/i)).toBeInTheDocument();
    expect(screen.getByText(/^based in$/i)).toBeInTheDocument();
    expect(screen.getByText(/^focus$/i)).toBeInTheDocument();

    const signatures = container.querySelectorAll('svg[data-signature-mark="true"]');
    expect(signatures.length).toBeGreaterThanOrEqual(2);
    signatures.forEach((svg) => {
      expect(svg).toHaveAttribute('stroke', 'currentColor');
    });

    const themeToggle = screen.getByRole('button', {
      name: /switch to light theme|switch to dark theme/i,
    });
    await user.click(themeToggle);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('renders full-bleed B&W mosaic portrait from /profile.jpg with the oversized signature positioned BEHIND the portrait canvas', () => {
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

    // Signature layer sits behind the portrait canvas in DOM / z-index stacking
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
    expect(hero.textContent).toMatch(/full-stack/i);
    expect(hero.textContent).toMatch(/AI engineering/i);
    expect(hero.textContent).toMatch(/prompting/i);
    expect(hero.textContent).not.toMatch(/junior developer/i);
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

    // Simulate scrolling halfway through the rift runway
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

  it('triggers @soundcn hover/click feedback on "Explore the work" CTA and smoothly scrolls to #projects', async () => {
    const user = userEvent.setup();
    const scrollIntoViewMock = vi.fn();

    render(
      <PreferencesProvider>
        <MosaicPortraitHero />
        <section id="projects">Projects</section>
      </PreferencesProvider>
    );

    document.getElementById('projects').scrollIntoView = scrollIntoViewMock;

    const cta = screen.getByRole('button', { name: /explore the work/i });
    fireEvent.mouseEnter(cta);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );

    playSoundMock.mockClear();
    await user.click(cta);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth' });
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
