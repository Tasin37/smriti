/**
 * iOS-first Music Controller:
 * - Renders built-in music-box melodies to an in-memory 16-bit PCM WAV Blob URL
 *   played via a real <audio playsInline loop> element, so audio works on iPhone
 *   even when the hardware Silent Switch is ON and inside in-app browsers.
 * - Converts uploaded `data:audio/*` clips to Blob URLs for iOS Safari compatibility.
 * - Supports direct MP3/WAV/OGG/M4A URLs, Dropbox raw links, and YouTube detection.
 */

const NOTES = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

export const MUSIC_PRESETS = {
  "happy-birthday": {
    id: "happy-birthday",
    name: "Happy Birthday",
    subtitle: "Classic celesta music box",
    beatMs: 450,
    melody: [
      [NOTES.G4, 0.75],
      [NOTES.G4, 0.25],
      [NOTES.A4, 1],
      [NOTES.G4, 1],
      [NOTES.C5, 1],
      [NOTES.B4, 2],
      [NOTES.G4, 0.75],
      [NOTES.G4, 0.25],
      [NOTES.A4, 1],
      [NOTES.G4, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 2],
      [NOTES.G4, 0.75],
      [NOTES.G4, 0.25],
      [NOTES.G5, 1],
      [NOTES.E5, 1],
      [NOTES.C5, 1],
      [NOTES.B4, 1],
      [NOTES.A4, 2],
      [NOTES.F5, 0.75],
      [NOTES.F5, 0.25],
      [NOTES.E5, 1],
      [NOTES.C5, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 2.5],
    ],
  },
  "starlight-lullaby": {
    id: "starlight-lullaby",
    name: "Starlight Lullaby",
    subtitle: "Gentle evening chime",
    beatMs: 500,
    melody: [
      [NOTES.C5, 1],
      [NOTES.C5, 1],
      [NOTES.G5, 1],
      [NOTES.G5, 1],
      [NOTES.A5, 1],
      [NOTES.A5, 1],
      [NOTES.G5, 2],
      [NOTES.F5, 1],
      [NOTES.F5, 1],
      [NOTES.E5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 2],
      [NOTES.G5, 1],
      [NOTES.G5, 1],
      [NOTES.F5, 1],
      [NOTES.F5, 1],
      [NOTES.E5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 2],
    ],
  },
  "golden-waltz": {
    id: "golden-waltz",
    name: "Golden Waltz",
    subtitle: "Warm 3/4 nostalgic chime",
    beatMs: 420,
    melody: [
      [NOTES.E5, 1],
      [NOTES.G5, 1],
      [NOTES.C5, 1],
      [NOTES.E5, 2],
      [NOTES.D5, 1],
      [NOTES.C5, 1],
      [NOTES.D5, 1],
      [NOTES.E5, 1],
      [NOTES.G5, 2.5],
      [NOTES.F5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.E5, 2],
      [NOTES.C5, 1],
      [NOTES.A4, 1],
      [NOTES.B4, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 3],
    ],
  },
  "birthday-sparkles": {
    id: "birthday-sparkles",
    name: "Birthday Sparkles",
    subtitle: "Bright, joyful celesta melody",
    beatMs: 360,
    melody: [
      [NOTES.C5, 1],
      [NOTES.E5, 1],
      [NOTES.G5, 1],
      [NOTES.C5, 1],
      [NOTES.G5, 1],
      [NOTES.E5, 1],
      [NOTES.A5, 1],
      [NOTES.G5, 2],
      [NOTES.E5, 1],
      [NOTES.F5, 1],
      [NOTES.G5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.E5, 1],
      [NOTES.F5, 1],
      [NOTES.D5, 2],
      [NOTES.C5, 1],
      [NOTES.D5, 1],
      [NOTES.E5, 1],
      [NOTES.C5, 1],
      [NOTES.G4, 1],
      [NOTES.C5, 2],
    ],
  },
  "moonlit-wishes": {
    id: "moonlit-wishes",
    name: "Moonlit Wishes",
    subtitle: "Soft, slow music-box lullaby",
    beatMs: 620,
    melody: [
      [NOTES.G4, 2],
      [NOTES.D5, 1],
      [NOTES.B4, 2],
      [NOTES.A4, 1],
      [NOTES.G4, 2],
      [NOTES.E4, 1],
      [NOTES.G4, 1],
      [NOTES.C5, 2],
      [NOTES.B4, 1],
      [NOTES.A4, 1],
      [NOTES.G4, 3],
      [NOTES.D4, 1],
      [NOTES.G4, 1],
      [NOTES.B4, 2],
      [NOTES.A4, 1],
      [NOTES.F4, 1],
      [NOTES.G4, 3],
    ],
  },
  "morning-bloom": {
    id: "morning-bloom",
    name: "Morning Bloom",
    subtitle: "Gentle, hopeful music-box tune",
    beatMs: 500,
    melody: [
      [NOTES.C5, 1],
      [NOTES.D5, 1],
      [NOTES.E5, 1],
      [NOTES.G5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 2],
      [NOTES.A4, 1],
      [NOTES.C5, 1],
      [NOTES.F5, 1],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 2],
      [NOTES.G4, 1],
      [NOTES.B4, 1],
      [NOTES.D5, 1],
      [NOTES.G5, 2],
      [NOTES.E5, 1],
      [NOTES.D5, 1],
      [NOTES.C5, 3],
    ],
  },
};

export function resolveCustomAudio(rawUrl = "") {
  const url = String(rawUrl || "").trim();
  if (!url) return { type: "empty", url: "", label: "" };

  if (url.startsWith("data:audio/")) {
    return { type: "audio", url, label: "Uploaded audio clip" };
  }

  let youtubeVideoId = "";
  try {
    const youtubeUrl = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    const hostname = youtubeUrl.hostname.toLowerCase();
    const isYoutubeHost =
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com") ||
      hostname === "youtu.be";

    if (isYoutubeHost) {
      if (hostname === "youtu.be") {
        youtubeVideoId = youtubeUrl.pathname.split("/")[1] || "";
      } else if (youtubeUrl.pathname === "/watch") {
        youtubeVideoId = youtubeUrl.searchParams.get("v") || "";
      } else {
        youtubeVideoId =
          youtubeUrl.pathname.match(/^\/(?:embed|shorts|live|v|e)\/([^/]+)/)?.[1] || "";
      }
    }
  } catch {
    // Not a valid URL; continue resolving it as a direct audio link.
  }

  if (/^[A-Za-z0-9_-]{11}$/.test(youtubeVideoId)) {
    return {
      type: "youtube",
      videoId: youtubeVideoId,
      url,
      label: "YouTube song detected",
    };
  }

  const driveMatch =
    url.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
    url.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (driveMatch) {
    return {
      type: "audio",
      url: `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`,
      label: "Google Drive link (MP3 host recommended for iPhone)",
    };
  }

  if (/dropbox\.com/i.test(url)) {
    const rawDropbox = url.includes("dl=0")
      ? url.replace("dl=0", "raw=1")
      : url.includes("raw=1")
      ? url
      : `${url}${url.includes("?") ? "&" : "?"}raw=1`;
    return {
      type: "audio",
      url: rawDropbox,
      label: "Dropbox audio link",
    };
  }

  return { type: "audio", url, label: "Direct audio link" };
}

/**
 * Synthesizes a built-in music-box preset into a cached 16-bit PCM WAV Blob URL.
 * Playing a real WAV Blob in <audio> ensures iOS plays even with the Silent Switch ON.
 */
const wavCache = new Map();

function buildPresetWavUrl(presetId) {
  if (typeof window === "undefined") return "";
  if (wavCache.has(presetId)) return wavCache.get(presetId);

  const track = MUSIC_PRESETS[presetId] || MUSIC_PRESETS["happy-birthday"];
  const sampleRate = 22050;
  const tailSec = 0.9;
  const totalBeatSec = track.melody.reduce((sum, [, b]) => sum + (b * track.beatMs) / 1000, 0);
  const totalSamples = Math.ceil((totalBeatSec + tailSec) * sampleRate);

  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // Standard RIFF/WAVE PCM header
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  const floatSamples = new Float32Array(totalSamples);
  let cursorSec = 0;

  for (const [freq, beats] of track.melody) {
    const durSec = (beats * track.beatMs) / 1000;
    const noteRingSec = Math.max(durSec * 1.35, 0.55);
    const startIdx = Math.floor(cursorSec * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + Math.floor(noteRingSec * sampleRate));

    for (let i = startIdx; i < endIdx; i += 1) {
      const t = (i - startIdx) / sampleRate;
      const attack = Math.min(1, t / 0.015);
      const decay = Math.exp(-t * 3.4);
      const env = attack * decay;
      const tone =
        0.72 * Math.sin(2 * Math.PI * freq * t) +
        0.22 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.06 * Math.sin(2 * Math.PI * freq * 3 * t);
      floatSamples[i] += tone * env * 0.34;
    }

    cursorSec += durSec;
  }

  for (let i = 0; i < totalSamples; i += 1) {
    const clamped = Math.max(-0.95, Math.min(0.95, floatSamples[i]));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  wavCache.set(presetId, url);
  return url;
}

/**
 * Converts a base64 `data:audio/...` URL into an object Blob URL so iOS Safari
 * can seek and loop it reliably.
 */
const dataBlobCache = new Map();

function dataUrlToBlobUrl(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith("data:")) return dataUrl;
  if (dataBlobCache.has(dataUrl)) return dataBlobCache.get(dataUrl);
  try {
    const [header, base64] = dataUrl.split(",");
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : "audio/mpeg";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
    dataBlobCache.set(dataUrl, blobUrl);
    return blobUrl;
  } catch {
    return dataUrl;
  }
}

class MusicBoxController {
  constructor() {
    this.audioEl = null;
    this.isPlaying = false;
    this.preset = "happy-birthday";
    this.customUrl = "";
    this.onError = null;
    this.currentSrc = "";
  }

  attachAudioElement(el) {
    this.audioEl = el || null;
  }

  setErrorHandler(handler) {
    this.onError = typeof handler === "function" ? handler : null;
  }

  enablePlaybackSession() {
    if (typeof navigator !== "undefined" && navigator.audioSession) {
      try {
        navigator.audioSession.type = "playback";
      } catch {
        // Ignore if unsupported
      }
    }
  }

  setTrack({ preset = "happy-birthday", customUrl = "" } = {}) {
    const changed = this.preset !== preset || this.customUrl !== customUrl;
    this.preset = preset;
    this.customUrl = customUrl;
    if (changed && this.isPlaying) {
      this.stop();
      this.start();
    }
  }

  getResolvedSource() {
    if (this.preset === "custom-audio") {
      const resolved = resolveCustomAudio(this.customUrl);
      if (resolved.type === "youtube") {
        return { mode: "youtube", src: "" };
      }
      if (resolved.type === "audio" && resolved.url) {
        const src = resolved.url.startsWith("data:")
          ? dataUrlToBlobUrl(resolved.url)
          : resolved.url;
        return { mode: "audio", src };
      }
    }
    return { mode: "audio", src: buildPresetWavUrl(this.preset) };
  }

  /**
   * Primes the mounted <audio> element synchronously inside an early mobile tap.
   */
  unlock() {
    this.enablePlaybackSession();
    if (!this.audioEl || this.isPlaying) return;
    const { mode, src } = this.getResolvedSource();
    if (mode !== "audio" || !src) return;
    if (this.currentSrc !== src) {
      this.currentSrc = src;
      this.audioEl.src = src;
      this.audioEl.load();
    }
  }

  start() {
    this.enablePlaybackSession();
    if (this.isPlaying) return true;

    const { mode, src } = this.getResolvedSource();
    if (mode === "youtube") {
      this.isPlaying = true;
      return true;
    }

    if (typeof window === "undefined") return false;
    const audio = this.audioEl || new window.Audio();
    this.audioEl = audio;

    audio.loop = true;
    audio.volume = 0.65;
    audio.muted = false;
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");

    if (this.currentSrc !== src) {
      this.currentSrc = src;
      audio.src = src;
    }

    audio.onerror = () => {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      this.onError?.(
        "Could not play this audio link on your device. Try a direct MP3 URL, YouTube link, or built-in melody."
      );
    };

    this.isPlaying = true;
    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          if (err?.name === "AbortError") return;
          this.isPlaying = false;
          this.onError?.(
            err?.name === "NotAllowedError"
              ? "Tap ♪ Tune at the top to start music."
              : "Could not play this audio link on your device."
          );
        });
      }
      return true;
    } catch {
      this.isPlaying = false;
      this.onError?.("Tap ♪ Tune at the top to start music.");
      return false;
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.onerror = null;
      this.audioEl.pause();
      try {
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded
      }
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const musicBox = new MusicBoxController();
