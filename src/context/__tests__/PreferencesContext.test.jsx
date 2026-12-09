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
  const { isMuted, soundEnabled, playClickTick, playHoverTick } =
    usePreferences();
  return (
    <div>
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

describe('PreferencesProvider cold-start audio playback & document unlockers', () => {
  beforeEach(() => {
    localStorage.clear();
    warmUpMock.mockClear();
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to unmuted (isMuted === false) and immediately invokes playSound on cold-start hover and click without toggling mute', () => {
    render(
      <PreferencesProvider>
        <SoundTestHarness />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('muted-state').textContent).toBe('false');
    expect(screen.getByTestId('enabled-state').textContent).toBe('true');

    const btn = screen.getByRole('button', { name: /test sound target/i });

    // Cold-start hover immediately calls playSound with tick-001
    fireEvent.mouseEnter(btn);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );

    playSoundMock.mockClear();
    warmUpMock.mockClear();

    // Cold-start click warms up sound engine and calls playSound with tick-001
    fireEvent.click(btn);
    expect(warmUpMock).toHaveBeenCalledWith([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
  });

  it('attaches capture+passive pointerdown, click, touchstart, and keydown unlockers on document from mount and keeps retrying until AudioContext runs', async () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const removeSpy = vi.spyOn(document, 'removeEventListener');

    // Initial mount warm-up stays suspended; first pointerdown stays suspended; click unlocks
    warmUpMock
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    const { unmount } = render(
      <PreferencesProvider>
        <div>App</div>
      </PreferencesProvider>
    );

    // Eagerly invokes warmUpSoundEngine on mount to pre-decode buffers while loader runs
    expect(warmUpMock).toHaveBeenCalledWith([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);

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
    expect(warmUpMock).toHaveBeenCalledTimes(2);

    // Subsequent click unlocks and detaches listeners
    fireEvent.click(document);
    await Promise.resolve();
    expect(warmUpMock).toHaveBeenCalledTimes(3);

    unmount();
    for (const evt of ['pointerdown', 'click', 'touchstart', 'keydown']) {
      expect(removeSpy).toHaveBeenCalledWith(evt, expect.any(Function), true);
    }
  });
});
