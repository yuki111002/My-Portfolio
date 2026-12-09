let audioContext = null;
const bufferCache = new Map();
const inFlightDecodes = new Map();
const rawBytesCache = new Map();

function resolveDataUri(assetOrUri) {
  if (typeof assetOrUri === "string") return assetOrUri;
  if (assetOrUri && typeof assetOrUri.dataUri === "string") {
    return assetOrUri.dataUri;
  }
  return null;
}

function getRawBytes(dataUri) {
  let bytes = rawBytesCache.get(dataUri);
  if (!bytes) {
    const base64 = dataUri.split(",")[1];
    const binaryString = atob(base64);
    bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    rawBytesCache.set(dataUri, bytes);
  }
  return bytes.buffer.slice(0);
}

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

function decodeBufferCompat(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    try {
      const maybePromise = ctx.decodeAudioData(arrayBuffer, resolve, reject);
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve, reject);
      }
    } catch (error) {
      reject(error);
    }
  });
}

export async function decodeAudioData(assetOrUri) {
  const dataUri = resolveDataUri(assetOrUri);
  if (!dataUri) return null;

  const cached = bufferCache.get(dataUri);
  if (cached) return cached;

  const pending = inFlightDecodes.get(dataUri);
  if (pending) return pending;

  const decodePromise = (async () => {
    const ctx = getAudioContext();
    const audioBuffer = await decodeBufferCompat(ctx, getRawBytes(dataUri));
    bufferCache.set(dataUri, audioBuffer);
    return audioBuffer;
  })();

  inFlightDecodes.set(dataUri, decodePromise);
  try {
    return await decodePromise;
  } finally {
    inFlightDecodes.delete(dataUri);
  }
}

function warmSilentBuffer(ctx) {
  try {
    if (
      typeof ctx?.createBuffer === "function" &&
      typeof ctx?.createBufferSource === "function"
    ) {
      const sampleRate = ctx.sampleRate || 22050;
      const frameCount = Math.max(1, Math.round(sampleRate * 0.25));
      const silentBuffer = ctx.createBuffer(1, frameCount, sampleRate);
      const source = ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(ctx.destination);
      source.start(0);
    }
  } catch {
    // Ignore environments where buffer playback is not yet allowed
  }
}

export async function warmUpSoundEngine(assets = []) {
  try {
    const ctx = getAudioContext();

    // Start resume synchronously inside the calling gesture turn before any await
    const resumePromise =
      ctx?.state === "suspended" && typeof ctx.resume === "function"
        ? Promise.resolve(ctx.resume()).catch(() => {})
        : Promise.resolve();

    warmSilentBuffer(ctx);

    const decodePromise =
      Array.isArray(assets) && assets.length > 0
        ? Promise.allSettled(assets.map((asset) => decodeAudioData(asset)))
        : Promise.resolve();

    await Promise.all([resumePromise, decodePromise]);

    return ctx?.state === "running";
  } catch {
    return false;
  }
}

export const unlockAudio = warmUpSoundEngine;

export async function playSound(assetOrUri, options = {}) {
  const {
    volume = 1,
    playbackRate = 1,
    onEnd,
    requireUnlocked = false,
  } = options;
  const dataUri = resolveDataUri(assetOrUri);
  if (!dataUri) return null;

  // Never create an autoplay-blocked AudioContext on pre-gesture hover events
  if (requireUnlocked && (!audioContext || audioContext.state !== "running")) {
    return null;
  }

  const ctx = getAudioContext();
  const bufferPromise = decodeAudioData(dataUri);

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

  const buffer = await bufferPromise;
  if (!buffer) return null;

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
