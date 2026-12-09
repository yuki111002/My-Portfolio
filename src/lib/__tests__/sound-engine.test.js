import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('sound-engine unlockAudio', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('creates/resumes suspended AudioContext, warms up a silent 1-sample buffer, and pre-decodes sound URIs', async () => {
    const startMock = vi.fn();
    const connectMock = vi.fn();
    const resumeMock = vi.fn().mockImplementation(async function () {
      fakeCtx.state = 'running';
    });
    const decodeAudioDataMock = vi.fn().mockResolvedValue({ duration: 0.1 });
    const createBufferMock = vi.fn(() => ({ length: 1 }));
    const createBufferSourceMock = vi.fn(() => ({
      buffer: null,
      connect: connectMock,
      start: startMock,
    }));

    const fakeCtx = {
      state: 'suspended',
      destination: {},
      resume: resumeMock,
      decodeAudioData: decodeAudioDataMock,
      createBuffer: createBufferMock,
      createBufferSource: createBufferSourceMock,
    };

    window.AudioContext = vi.fn(function () {
      return fakeCtx;
    });

    const { unlockAudio } = await import('@/lib/sound-engine');
    const sampleUri = 'data:audio/wav;base64,UklGRg==';

    const unlocked = await unlockAudio([sampleUri]);

    expect(createBufferMock).toHaveBeenCalledWith(1, 1, 22050);
    expect(createBufferSourceMock).toHaveBeenCalled();
    expect(startMock).toHaveBeenCalledWith(0);
    expect(resumeMock).toHaveBeenCalledTimes(1);
    expect(decodeAudioDataMock).toHaveBeenCalledTimes(1);
    expect(unlocked).toBe(true);
  });
});
