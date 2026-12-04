import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PreferencesProvider } from '@/context/PreferencesContext';

const resumeMock = vi.fn();
const decodeMock = vi.fn().mockResolvedValue({});
const fakeCtx = {
  state: 'suspended',
  resume: (...args) => resumeMock(...args),
};

vi.mock('@/lib/sound-engine', () => ({
  getAudioContext: () => fakeCtx,
  decodeAudioData: (...args) => decodeMock(...args),
  playSound: vi.fn().mockResolvedValue({ stop: vi.fn() }),
}));

describe('PreferencesProvider initial audio unlock reliability', () => {
  beforeEach(() => {
    fakeCtx.state = 'suspended';
    resumeMock.mockReset();
    decodeMock.mockClear();
    window.AudioContext = vi.fn();
  });

  it('preloads sound buffers on mount and retries AudioContext.resume across gestures until state becomes running', async () => {
    // First attempt (mount) & second attempt (pointerdown during touch-scroll) stay suspended;
    // third attempt (click) successfully transitions AudioContext to running
    resumeMock
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockImplementationOnce(async () => {
        fakeCtx.state = 'running';
      });

    render(
      <PreferencesProvider>
        <div>App</div>
      </PreferencesProvider>
    );

    // Preloads audio buffers immediately on mount so first sound has zero decode delay
    expect(decodeMock).toHaveBeenCalled();

    // First gesture didn't unlock yet (e.g. non-activation pointerdown)
    fireEvent.pointerDown(window);
    await Promise.resolve();
    expect(fakeCtx.state).toBe('suspended');

    // Listener must NOT have unregistered prematurely — next click unlocks cleanly without mute/unmute
    fireEvent.click(window);
    await Promise.resolve();
    expect(fakeCtx.state).toBe('running');
  });
});
