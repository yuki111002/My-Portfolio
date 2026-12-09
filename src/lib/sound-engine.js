let audioContext = null;
const bufferCache = new Map();

export function getAudioContext() {
  if (!audioContext) {
    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext || window.webkitAudioContext
        : AudioContext;
    audioContext = new AudioCtx();
  }
  return audioContext;
}

export async function decodeAudioData(dataUri) {
  const cached = bufferCache.get(dataUri);
  if (cached) return cached;

  const ctx = getAudioContext();
  const base64 = dataUri.split(",")[1];
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
  bufferCache.set(dataUri, audioBuffer);
  return audioBuffer;
}

function warmSilentBuffer(ctx) {
  try {
    if (
      typeof ctx?.createBuffer === "function" &&
      typeof ctx?.createBufferSource === "function"
    ) {
      const silentBuffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(ctx.destination);
      source.start(0);
    }
  } catch {
    // Ignore environments where buffer playback isn't supported yet
  }
}

export async function unlockAudio(preloadUris = []) {
  try {
    const ctx = getAudioContext();
    warmSilentBuffer(ctx);

    for (const uri of preloadUris) {
      decodeAudioData(uri).catch(() => {});
    }

    if (ctx?.state === "suspended" && typeof ctx.resume === "function") {
      await ctx.resume();
    }

    return ctx?.state === "running";
  } catch {
    return false;
  }
}

export async function playSound(dataUri, options = {}) {
  const { volume = 1, playbackRate = 1, onEnd } = options;
  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return null;
    }
    if (ctx.state !== "running") {
      return null;
    }
  }

  const buffer = await decodeAudioData(dataUri);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();

  source.buffer = buffer;
  source.playbackRate.value = playbackRate;
  gain.gain.value = volume;

  source.connect(gain);
  gain.connect(ctx.destination);

  source.onended = () => {
    onEnd?.();
  };

  source.start(0);

  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        // No-op if already stopped.
      }
    },
  };
}
