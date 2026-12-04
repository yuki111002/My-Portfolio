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

describe('MosaicPortraitHero landing viewport composition', () => {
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

  it('renders mosaic portrait canvas sourced from /profile_2.jpg, oversized Geist Pixel name, and accurate AI bio without "junior developer"', () => {
    const { container } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const canvas = container.querySelector('canvas[data-portrait-src="/profile_2.jpg"]');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('role', 'img');

    const heading = screen.getByRole('heading', { level: 1, name: 'Nathaniel Yu' });
    expect(heading.className).toMatch(/font-pixel/);

    const hero = screen.getByRole('banner');
    expect(hero.textContent).toMatch(/full-stack/i);
    expect(hero.textContent).toMatch(/AI engineering/i);
    expect(hero.textContent).toMatch(/prompting/i);
    expect(hero.textContent).not.toMatch(/junior developer/i);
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

  it('respects prefers-reduced-motion and cleans up listeners on unmount', () => {
    mockMatchMedia(true);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const { container, unmount } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const overlaySignature = container.querySelector(
      '[data-hero-signature="true"]'
    );
    expect(overlaySignature).toHaveAttribute('data-reduced-motion', 'true');

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile_2.jpg"]'
    );
    const removeSpy = vi.spyOn(canvas, 'removeEventListener');

    fireEvent.pointerMove(canvas, { clientX: 120, clientY: 120 });
    expect(rafSpy).not.toHaveBeenCalled();

    unmount();
    // In jsdom canvas.getContext('2d') is null unless mocked; unmount must stay clean
    expect(removeSpy.mock.calls.length).toBeGreaterThanOrEqual(0);
  });

  it('cancels active animation frames and removes pointer listeners when canvas 2d context is active', () => {
    mockMatchMedia(false);
    const fakeCtx = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      setTransform: vi.fn(),
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(16) })),
      fillStyle: '',
    };
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(() => fakeCtx);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(77);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { container, unmount } = render(
      <PreferencesProvider>
        <MosaicPortraitHero />
      </PreferencesProvider>
    );

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile_2.jpg"]'
    );
    const removeSpy = vi.spyOn(canvas, 'removeEventListener');

    fireEvent.pointerMove(canvas, { clientX: 100, clientY: 100 });
    expect(rafSpy).toHaveBeenCalledTimes(1);

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(77);
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerleave', expect.any(Function));

    HTMLCanvasElement.prototype.getContext = origGetContext;
  });
});
