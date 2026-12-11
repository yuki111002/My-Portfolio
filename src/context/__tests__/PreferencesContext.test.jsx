import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  PreferencesProvider,
  usePreferences,
} from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';
import { impactMetalMedium000Sound } from '@/lib/impact-metal-medium-000';

const warmUpMock = vi.fn().mockResolvedValue(true);
const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  getAudioContext: vi.fn(() => ({ state: 'suspended', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
  warmUpSoundEngine: (...args) => warmUpMock(...args),
  playSound: (...args) => playSoundMock(...args),
}));

function SoundTestHarness() {
  const { theme, resolvedTheme, isMuted, soundEnabled, playClickTick, playHoverTick } =
    usePreferences();
  return (
    <div>
      <span data-testid="theme-state">{theme}</span>
      <span data-testid="resolved-theme-state">{resolvedTheme}</span>
      <span data-testid="muted-state">{String(isMuted)}</span>
      <span data-testid="enabled-state">{String(soundEnabled)}</span>
      <button
        type="button"
        onMouseEnter={playHoverTick}
        onClick={playClickTick}
      >
        Test Sound Target
      </button>
    </div>
  );
}

describe('PreferencesProvider cold-start audio playback & gesture-only document unlockers', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
    warmUpMock.mockClear();
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to light mode with no dark class when localStorage is empty, and hydrates saved dark mode when present', () => {
    const { unmount } = render(
      <PreferencesProvider>
        <SoundTestHarness />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('theme-state').textContent).toBe('light');
    expect(screen.getByTestId('resolved-theme-state').textContent).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.theme).toBe('light');
    unmount();

    localStorage.setItem('portfolio-theme', 'dark');
    render(
      <PreferencesProvider>
        <SoundTestHarness />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('theme-state').textContent).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('defaults to unmuted (isMuted === false), does not spawn a blocked AudioContext on mount, and invokes playSound cleanly on hover and click', () => {
    render(
      <PreferencesProvider>
        <SoundTestHarness />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('muted-state').textContent).toBe('false');
    expect(screen.getByTestId('enabled-state').textContent).toBe('true');

    // Must NOT call warmUpSoundEngine on mount before a real user gesture (avoids Chrome autoplay lock)
    expect(warmUpMock).not.toHaveBeenCalled();

    const btn = screen.getByRole('button', { name: /test sound target/i });

    // Hover passes requireUnlocked: true so pre-gesture hovers never create a blocked AudioContext
    fireEvent.mouseEnter(btn);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({
        volume: expect.any(Number),
        requireUnlocked: true,
      })
    );

    playSoundMock.mockClear();
    warmUpMock.mockClear();

    // Click warms up sound engine inside the trusted gesture and calls playSound without requireUnlocked
    fireEvent.click(btn);
    expect(warmUpMock).toHaveBeenCalledWith([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: 0.65 })
    );
  });

  it('attaches capture+passive pointerdown, click, touchstart, and keydown unlockers on document and keeps retrying until AudioContext runs', async () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const removeSpy = vi.spyOn(document, 'removeEventListener');

    // First pointerdown stays suspended; subsequent click unlocks
    warmUpMock
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    const { unmount } = render(
      <PreferencesProvider>
        <div>App</div>
      </PreferencesProvider>
    );

    expect(warmUpMock).not.toHaveBeenCalled();

    for (const evt of ['pointerdown', 'click', 'touchstart', 'keydown']) {
      expect(addSpy).toHaveBeenCalledWith(
        evt,
        expect.any(Function),
        expect.objectContaining({ capture: true, passive: true })
      );
    }

    // Non-activating pointerdown does NOT prematurely remove listeners
    fireEvent.pointerDown(document);
    await Promise.resolve();
    expect(warmUpMock).toHaveBeenCalledTimes(1);

    // Subsequent click unlocks and detaches listeners
    fireEvent.click(document);
    await Promise.resolve();
    expect(warmUpMock).toHaveBeenCalledTimes(2);

    unmount();
    for (const evt of ['pointerdown', 'click', 'touchstart', 'keydown']) {
      expect(removeSpy).toHaveBeenCalledWith(evt, expect.any(Function), true);
    }
  });
});
