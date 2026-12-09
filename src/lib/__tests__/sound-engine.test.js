import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tick001Sound } from '@/lib/tick-001';
import { impactMetalMedium000Sound } from '@/lib/impact-metal-medium-000';

describe('sound-engine warmUpSoundEngine & async cold-start playSound', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  function createFakeAudioContext() {
    const startMock = vi.fn();
    const connectMock = vi.fn();
    const gainConnectMock = vi.fn();
    const resumeMock = vi.fn().mockImplementation(async () => {
      fakeCtx.state = 'running';
    });
    const decodeAudioDataMock = vi.fn().mockImplementation(async () => {
      await Promise.resolve();
      return { duration: 0.05 };
    });
    const createBufferMock = vi.fn(() => ({ length: 1 }));
    const createBufferSourceMock = vi.fn(() => ({
      buffer: null,
      playbackRate: { value: 1 },
      connect: connectMock,
      start: startMock,
      stop: vi.fn(),
      onended: null,
    }));
    const createGainMock = vi.fn(() => ({
      gain: { value: 1 },
      connect: gainConnectMock,
    }));

    const fakeCtx = {
      state: 'suspended',
      destination: {},
      resume: resumeMock,
      decodeAudioData: decodeAudioDataMock,
      createBuffer: createBufferMock,
      createBufferSource: createBufferSourceMock,
      createGain: createGainMock,
    };

    window.AudioContext = vi.fn(function () {
      return fakeCtx;
    });

    return {
      fakeCtx,
      startMock,
      resumeMock,
      decodeAudioDataMock,
      createBufferMock,
      createBufferSourceMock,
    };
  }

  it('warmUpSoundEngine initializes internal AudioContext, resumes when suspended, plays silent 1-sample warm-up, and pre-decodes both sound assets into cache', async () => {
    const {
      startMock,
      resumeMock,
      decodeAudioDataMock,
      createBufferMock,
    } = createFakeAudioContext();

    const { warmUpSoundEngine } = await import('@/lib/sound-engine');

    const unlocked = await warmUpSoundEngine([
      tick001Sound,
      impactMetalMedium000Sound,
    ]);

    expect(createBufferMock).toHaveBeenCalledWith(1, 1, 22050);
    expect(startMock).toHaveBeenCalledWith(0);
    expect(resumeMock).toHaveBeenCalledTimes(1);
    expect(decodeAudioDataMock).toHaveBeenCalledTimes(2);
    expect(unlocked).toBe(true);
  });

  it('playSound awaits resume and cold-cache decoding before starting AudioBufferSourceNode so the very first playback is never dropped', async () => {
    const { startMock, resumeMock, decodeAudioDataMock } =
      createFakeAudioContext();

    const { playSound } = await import('@/lib/sound-engine');

    const handle = await playSound(tick001Sound, { volume: 0.65 });

    expect(resumeMock).toHaveBeenCalledTimes(1);
    expect(decodeAudioDataMock).toHaveBeenCalledTimes(1);
    expect(startMock).toHaveBeenCalledWith(0);
    expect(handle).toEqual(expect.objectContaining({ stop: expect.any(Function) }));

    // Second playSound call uses cached buffer without re-decoding
    await playSound(tick001Sound.dataUri, { volume: 0.22 });
    expect(decodeAudioDataMock).toHaveBeenCalledTimes(1);
    expect(startMock).toHaveBeenCalledTimes(2);
  });

  it('supports callback-based decodeAudioData (Safari/WebKit) and connects source -> gain -> destination with non-zero gain on first call', async () => {
    const { fakeCtx, startMock } = createFakeAudioContext();
    let capturedGain = null;
    fakeCtx.createGain = vi.fn(() => {
      capturedGain = { gain: { value: 1 }, connect: vi.fn() };
      return capturedGain;
    });
    // Callback-only decodeAudioData returning undefined (legacy WebKit behavior)
    fakeCtx.decodeAudioData = vi.fn((_buf, onSuccess) => {
      onSuccess({ duration: 0.05 });
    });

    const { playSound } = await import('@/lib/sound-engine');
    const handle = await playSound(tick001Sound, { volume: 0.65 });

    expect(fakeCtx.decodeAudioData).toHaveBeenCalledTimes(1);
    expect(capturedGain.gain.value).toBe(0.65);
    expect(capturedGain.connect).toHaveBeenCalledWith(fakeCtx.destination);
    expect(startMock).toHaveBeenCalledWith(0);
    expect(handle).not.toBeNull();
  });
});
