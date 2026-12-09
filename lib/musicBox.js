/**
 * Music controller supporting:
 * 1. Built-in Web Audio celesta melodies (with iOS Safari unlock & interrupted-state resume)
 * 2. Direct audio URLs (.mp3, .wav, .ogg, .m4a) & uploaded data:audio/* clips
 * 3. Google Drive & Dropbox share links (auto-converted to direct stream URLs)
 * 4. YouTube links (detected and played via embedded iframe in BirthdayExperience)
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
    beatMs: 460,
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
    beatMs: 520,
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
    beatMs: 430,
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
};

export function resolveCustomAudio(rawUrl = "") {
  const url = String(rawUrl || "").trim();
  if (!url) return { type: "empty", url: "", label: "" };

  if (url.startsWith("data:audio/")) {
    return { type: "audio", url, label: "Uploaded audio clip" };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch) {
    return {
      type: "youtube",
      videoId: ytMatch[1],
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
      label: "Google Drive audio link",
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

class MusicBoxController {
  constructor() {
    this.ctx = null;
    this.audioEl = null;
    this.isPlaying = false;
    this.timerId = null;
    this.stepIndex = 0;
    this.preset = "happy-birthday";
    this.customUrl = "";
    this.onError = null;
    this.unlocked = false;
  }

  setErrorHandler(handler) {
    this.onError = typeof handler === "function" ? handler : null;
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

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended" || this.ctx.state === "interrupted") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Call synchronously inside an early mobile tap gesture (like untying the ribbon)
   * to unlock iOS Safari & Chrome Android Web Audio before later playback begins.
   */
  unlock() {
    const ctx = this.ensureContext();
    if (!ctx || this.unlocked) return;
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      this.unlocked = true;
    } catch {
      // Ignore unlock errors on restricted contexts
    }
  }

  playTone(freq, durationSec) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.05, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(durationSec * 1.15, 0.45));

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durationSec + 0.3);
    harmonic.stop(now + durationSec + 0.3);
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const track = MUSIC_PRESETS[this.preset] || MUSIC_PRESETS["happy-birthday"];
    const idx = this.stepIndex % track.melody.length;
    const [freq, beats] = track.melody[idx];
    const durationMs = beats * track.beatMs;

    this.playTone(freq, durationMs / 1000);
    this.stepIndex = (idx + 1) % track.melody.length;

    const pauseExtra = this.stepIndex === 0 ? 850 : 0;
    this.timerId = setTimeout(() => this.scheduleNext(), durationMs + pauseExtra);
  }

  startSynth() {
    this.unlock();
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.isPlaying = true;
    this.stepIndex = 0;
    this.scheduleNext();
    return true;
  }

  start() {
    if (this.isPlaying) return true;

    if (this.preset === "custom-audio") {
      const resolved = resolveCustomAudio(this.customUrl);

      if (resolved.type === "youtube") {
        this.isPlaying = true;
        return true;
      }

      if (resolved.type === "audio" && typeof window !== "undefined") {
        try {
          const audio = new window.Audio();
          audio.loop = true;
          audio.volume = 0.55;
          audio.preload = "auto";
          audio.setAttribute("playsinline", "");
          audio.setAttribute("webkit-playsinline", "");
          audio.src = resolved.url;

          audio.onerror = () => {
            if (this.audioEl !== audio) return;
            this.stopAudioElement();
            this.isPlaying = false;
            this.onError?.(
              "Could not stream this audio link. Check that it's a public MP3/WAV/YouTube link, or upload an audio clip."
            );
          };

          this.audioEl = audio;
          this.isPlaying = true;
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch((err) => {
              if (this.audioEl !== audio) return;
              if (err?.name === "AbortError") return;
              this.stopAudioElement();
              this.isPlaying = false;
              this.onError?.(
                err?.name === "NotAllowedError"
                  ? "Tap ♪ Tune at the top to start music on your phone."
                  : "Could not play this link (blocked or unsupported audio format). Try a YouTube link, direct MP3 URL, or Upload Audio Clip."
              );
            });
          }
          return true;
        } catch {
          this.stopAudioElement();
          this.isPlaying = false;
          this.onError?.("Invalid audio URL.");
          return false;
        }
      }
    }

    return this.startSynth();
  }

  stopAudioElement() {
    if (this.audioEl) {
      this.audioEl.onerror = null;
      this.audioEl.pause();
      this.audioEl.removeAttribute("src");
      this.audioEl = null;
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.stopAudioElement();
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
