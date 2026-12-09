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

function ClickTestTrigger() {
  const { playClickTick } = usePreferences();
  return (
    <button type="button" onClick={playClickTick}>
      Trigger Click Sound
    </button>
  );
}

describe('PreferencesProvider cold-start audio warm-up', () => {
  beforeEach(() => {
    warmUpMock.mockClear();
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers capture+passive+once pointerdown, touchstart, keydown, and click listeners that invoke warmUpSoundEngine and clean up on unmount', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(
      <PreferencesProvider>
        <div>App</div>
      </PreferencesProvider>
    );

    for (const evt of ['pointerdown', 'touchstart', 'keydown', 'click']) {
      expect(addSpy).toHaveBeenCalledWith(
        evt,
        expect.any(Function),
        expect.objectContaining({ capture: true, passive: true, once: true })
      );
    }

    warmUpMock.mockClear();

    fireEvent.pointerDown(window);
    expect(warmUpMock).toHaveBeenCalledWith([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);

    unmount();
    for (const evt of ['pointerdown', 'touchstart', 'keydown', 'click']) {
      expect(removeSpy).toHaveBeenCalledWith(evt, expect.any(Function), true);
    }
  });

  it('calls warmUpSoundEngine right before playSound inside playClickTick so the very first click plays tick-001 reliably', () => {
    render(
      <PreferencesProvider>
        <ClickTestTrigger />
      </PreferencesProvider>
    );

    warmUpMock.mockClear();
    playSoundMock.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /trigger click sound/i }));

    expect(warmUpMock).toHaveBeenCalledWith([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
  });
});
