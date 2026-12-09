import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tick001Sound } from '@/lib/tick-001';
import { impactMetalMedium000Sound } from '@/lib/impact-metal-medium-000';

describe('sound-engine warmUpSoundEngine & async cold-start playSound', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  function createFakeAudioContext(initialState = 'suspended') {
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
    const createBufferMock = vi.fn((channels, length, sampleRate) => ({
      numberOfChannels: channels,
      length,
      sampleRate,
    }));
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
      state: initialState,
      sampleRate: 44100,
      destination: {},
      resume: resumeMock,
      decodeAudioData: decodeAudioDataMock,
      createBuffer: createBufferMock,
      createBufferSource: createBufferSourceMock,
      createGain: createGainMock,
    };

    const AudioContextCtor = vi.fn(function () {
      return fakeCtx;
    });
    window.AudioContext = AudioContextCtor;

    return {
      AudioContextCtor,
      fakeCtx,
      startMock,
      resumeMock,
      decodeAudioDataMock,
      createBufferMock,
      createBufferSourceMock,
    };
  }

  it('warmUpSoundEngine initializes internal AudioContext, resumes when suspended, plays a 250ms silent hardware wake buffer, and pre-decodes both sound assets into cache', async () => {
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

    // 250ms silent buffer at 44100Hz = 11025 frames to wake OS audio hardware before click fires
    expect(createBufferMock).toHaveBeenCalledWith(1, 11025, 44100);
    expect(startMock).toHaveBeenCalledWith(0);
    expect(resumeMock).toHaveBeenCalledTimes(1);
    expect(decodeAudioDataMock).toHaveBeenCalledTimes(2);
    expect(unlocked).toBe(true);
  });

  it('does NOT create a blocked AudioContext when playSound is called with requireUnlocked: true before a user gesture, and plays immediately once warmed up', async () => {
    const { AudioContextCtor, startMock } = createFakeAudioContext('running');

    const { playSound, warmUpSoundEngine } = await import('@/lib/sound-engine');

    // Hover before any user gesture must not instantiate AudioContext
    const preGestureResult = await playSound(tick001Sound.dataUri, {
      volume: 0.32,
      requireUnlocked: true,
    });
    expect(preGestureResult).toBeNull();
    expect(AudioContextCtor).not.toHaveBeenCalled();

    // First trusted gesture warms up & creates AudioContext
    await warmUpSoundEngine([tick001Sound, impactMetalMedium000Sound]);
    expect(AudioContextCtor).toHaveBeenCalledTimes(1);

    startMock.mockClear();

    // Hover immediately after gesture plays cleanly
    const postGestureResult = await playSound(tick001Sound.dataUri, {
      volume: 0.32,
      requireUnlocked: true,
    });
    expect(postGestureResult).not.toBeNull();
    expect(startMock).toHaveBeenCalledWith(0);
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
    await playSound(tick001Sound.dataUri, { volume: 0.32 });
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
