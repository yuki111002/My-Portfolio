import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PreferencesProvider } from '@/context/PreferencesContext';

const resumeMock = vi.fn();
const decodeMock = vi.fn().mockResolvedValue({});
const createBufferMock = vi.fn(() => ({ length: 1 }));
const startMock = vi.fn();
const fakeCtx = {
  state: 'suspended',
  destination: {},
  resume: (...args) => resumeMock(...args),
  createBuffer: (...args) => createBufferMock(...args),
  createBufferSource: () => ({
    buffer: null,
    connect: vi.fn(),
    start: startMock,
  }),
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
    createBufferMock.mockClear();
    startMock.mockClear();
    window.AudioContext = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('preloads sound buffers on mount and retries AudioContext.resume across gestures until state becomes running', async () => {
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

    expect(decodeMock).toHaveBeenCalled();

    fireEvent.pointerDown(window);
    await Promise.resolve();
    expect(fakeCtx.state).toBe('suspended');

    fireEvent.click(window);
    await Promise.resolve();
    expect(fakeCtx.state).toBe('running');
  });

  it('registers capture+passive pointerdown, touchstart, and keydown unlock listeners, unlocks on first gesture without mute toggle, and cleans up on unmount', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    resumeMock
      .mockResolvedValueOnce(undefined) // initial mount attempt
      .mockImplementationOnce(async () => {
        fakeCtx.state = 'running';
      });

    const { unmount } = render(
      <PreferencesProvider>
        <div>App</div>
      </PreferencesProvider>
    );

    for (const evt of ['pointerdown', 'touchstart', 'keydown']) {
      expect(addSpy).toHaveBeenCalledWith(
        evt,
        expect.any(Function),
        expect.objectContaining({ capture: true, passive: true })
      );
    }

    // First keydown anywhere unlocks AudioContext + warms silent buffer before mute/unmute is ever touched
    fireEvent.keyDown(window, { key: 'Tab' });
    await Promise.resolve();
    expect(fakeCtx.state).toBe('running');
    expect(startMock).toHaveBeenCalled();

    unmount();
    for (const evt of ['pointerdown', 'touchstart', 'keydown']) {
      expect(removeSpy).toHaveBeenCalledWith(evt, expect.any(Function), true);
    }
  });
});
