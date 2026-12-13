"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_BIRTHDAY_CONFIG } from "@/data/birthdayConfig";
import { decodeCardConfig } from "@/lib/cardCodec";
import { musicBox, resolveCustomAudio } from "@/lib/musicBox";
import { getTheme } from "@/lib/themes";
import ConfettiBurst from "./ConfettiBurst";
import CustomizerDrawer from "./CustomizerDrawer";
import IntroStage from "./IntroStage";
import { PolaroidIllustrationSVG, WaxSealSVG, getRecipientInitial } from "./KeepsakeArtwork";
import {
  EndBouquetSection,
  GiftsSection,
  HangingNotesSection,
  LettersSection,
  MemoriesSection,
  TitleSection,
} from "./ScrapbookSections";
import WishesWall from "./WishesWall";

const PETALS = [
  { left: "10%", delay: "0s", duration: "13s", size: 10 },
  { left: "34%", delay: "3.5s", duration: "15s", size: 8 },
  { left: "62%", delay: "1.8s", duration: "12s", size: 11 },
  { left: "84%", delay: "5.2s", duration: "14s", size: 9 },
];

/**
 * Mobile-centric Birthday Keepsake Card inside a 440px phone-frame stage.
 */
export default function BirthdayExperience({ initialEncodedCard = "", initialConfig = null }) {
  const isSharedCard = Boolean(initialEncodedCard);
  const [config, setConfig] = useState(() =>
    initialConfig ||
      (initialEncodedCard ? decodeCardConfig(initialEncodedCard) : DEFAULT_BIRTHDAY_CONFIG)
  );
  const [introDone, setIntroDone] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);
  const [activeEnvelope, setActiveEnvelope] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const audioRef = useRef(null);

  const activeTheme = getTheme(config.theme);
  const resolvedCustom =
    config.music?.preset === "custom-audio"
      ? resolveCustomAudio(config.music?.customUrl)
      : { type: "empty" };

  useEffect(() => {
    musicBox.attachAudioElement(audioRef.current);
    musicBox.setTrack(config.music);
  }, [config.music]);

  useEffect(() => {
    musicBox.attachAudioElement(audioRef.current);
    musicBox.setErrorHandler((msg) => {
      setMusicError(msg);
      setMusicPlaying(false);
    });
    return () => {
      musicBox.setErrorHandler(null);
      musicBox.stop();
      musicBox.attachAudioElement(null);
    };
  }, []);

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState !== "hidden") return;
      musicBox.stop();
      setMusicPlaying(false);
    };

    const stopOnPageHide = () => {
      musicBox.stop();
      setMusicPlaying(false);
    };

    document.addEventListener("visibilitychange", stopWhenHidden);
    window.addEventListener("pagehide", stopOnPageHide);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      window.removeEventListener("pagehide", stopOnPageHide);
    };
  }, []);

  useEffect(() => {
    if (!activePhoto && !activeEnvelope) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActivePhoto(null);
        setActiveEnvelope(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto, activeEnvelope]);

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3600);
  };

  const handleStartMusic = () => {
    setMusicError("");
    const started = musicBox.start();
    if (started) setMusicPlaying(true);
  };

  const handleIntroComplete = () => {
    setIntroDone(true);
    triggerConfetti();
    if (!musicBox.isPlaying) {
      handleStartMusic();
    }
  };

  const handleToggleMusic = () => {
    setMusicError("");
    const playing = musicBox.toggle();
    setMusicPlaying(playing);
  };

  const handlePlayMusic = (track = config.music) => {
    setMusicError("");
    musicBox.stop();
    musicBox.setTrack(track);
    const started = musicBox.start();
    setMusicPlaying(started);
  };

  const handleReplayIntro = () => {
    setIntroDone(false);
    setIntroKey((k) => k + 1);
    setScrollProgress(0);
    musicBox.stop();
    setMusicPlaying(false);
  };

  const handleCardScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  return (
    <main className="card-stage">
      <ConfettiBurst active={showConfetti} />

      <div style={activeTheme.vars} className="card-viewport paper-texture">
        <div
          className="pointer-events-none absolute inset-0 z-[1] opacity-35"
          style={{
            backgroundImage: "url('/flower-background.jpg')",
            backgroundPosition: "55% center",
            backgroundSize: "cover",
            maskImage: "radial-gradient(ellipse at center, transparent 18%, black 92%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, transparent 18%, black 92%)",
          }}
          aria-hidden="true"
        />

        {/* Persistent DOM <audio> element for iOS Safari / Mobile playback */}
        <audio ref={audioRef} playsInline loop preload="auto" className="hidden" />

        {/* Keep YouTube audio playback hidden, like the built-in music controls. */}
        {musicPlaying && resolvedCustom.type === "youtube" ? (
          <iframe
            key={resolvedCustom.videoId}
            src={`https://www.youtube.com/embed/${resolvedCustom.videoId}?autoplay=1&loop=1&playlist=${resolvedCustom.videoId}&playsinline=1`}
            title="Birthday background music"
            allow="autoplay; encrypted-media; picture-in-picture"
            aria-hidden="true"
            tabIndex={-1}
            className="pointer-events-none absolute h-[200px] w-[200px] opacity-0"
          />
        ) : null}

        {/* Top gold reading progress hairline */}
        {introDone ? (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-50 h-[2.5px]"
            style={{ backgroundColor: "rgba(168,130,58,0.14)" }}
            aria-hidden="true"
          >
            <div
              className="h-full transition-[width] duration-150 ease-out"
              style={{ width: `${scrollProgress}%`, backgroundColor: "var(--gold)" }}
            />
          </div>
        ) : null}
        {/* Ambient drifting rose petals inside the card */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          {PETALS.map((petal, idx) => (
            <span
              key={idx}
              className="animate-petal absolute -top-6 rounded-full"
              style={{
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 1.4}px`,
                backgroundColor: idx % 2 === 0 ? "var(--rose)" : "var(--gold)",
                opacity: 0.24,
                borderRadius: "60% 40% 60% 40%",
                animationDelay: petal.delay,
                animationDuration: petal.duration,
              }}
            />
          ))}
        </div>

        {/* Minimal Floating Card Controls */}
        <div className="pointer-events-none absolute inset-x-0 top-3 z-50 flex flex-col items-end gap-1.5 px-3.5">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={musicPlaying ? "Mute music" : "Play music"}
              className="pointer-events-auto rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-sm shadow-xs transition-colors cursor-pointer"
              style={{
                borderColor: "var(--border-paper)",
                backgroundColor: musicPlaying ? "var(--rose-strong)" : "rgba(255,253,248,0.88)",
                color: musicPlaying ? "#ffffff" : "var(--ink-on-light)",
              }}
            >
              {musicPlaying ? "♪ On" : "♪ Tune"}
            </button>

            {introDone ? (
              <button
                type="button"
                onClick={handleReplayIntro}
                className="pointer-events-auto rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-sm shadow-xs cursor-pointer"
                style={{
                  borderColor: "var(--border-paper)",
                  backgroundColor: "rgba(255,253,248,0.88)",
                  color: "var(--ink-on-light)",
                }}
              >
                Replay
              </button>
            ) : null}

            {!isSharedCard ? (
              <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-medium text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: "var(--gold)" }}
              >
                Customize
              </button>
            ) : null}
          </div>

          {isSharedCard && musicError ? (
            <button
              type="button"
              onClick={handleToggleMusic}
              className="pointer-events-auto max-w-[260px] rounded-full border px-3 py-1 text-[10px] font-medium shadow-xs cursor-pointer"
              style={{
                borderColor: "var(--rose)",
                backgroundColor: "rgba(255,253,248,0.95)",
                color: "var(--rose)",
              }}
            >
              {musicError}
            </button>
          ) : null}
        </div>

        {/* 2-Stage Intro Cover & Candle Polaroid */}
        {!introDone ? (
          <IntroStage
            key={introKey}
            config={config}
            onStartMusic={handleStartMusic}
            onComplete={handleIntroComplete}
          />
        ) : null}

        {/* Scrollable 6-Chapter Mobile Keepsake */}
        <div
          onScroll={handleCardScroll}
          className={`card-scroll ${!introDone ? "pointer-events-none" : ""}`}
        >
          <TitleSection config={config} />
          <MemoriesSection config={config} onSelectPhoto={setActivePhoto} />
          <LettersSection config={config} onSelectMiniEnvelope={setActiveEnvelope} />
          <HangingNotesSection notes={config.hangingNotes} />
          <GiftsSection tickets={config.giftTickets} onReveal={triggerConfetti} />
          <EndBouquetSection endNote={config.endNote} />

          {isSharedCard ? (
            <>
              <WishesWall
                cardId={config.cardId}
                initialWishes={config.initialWishes}
                senderName={config.senderName}
              />
              <div className="pb-10" />
            </>
          ) : (
            <footer className="px-5 pt-6 pb-10 text-center">
              <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="min-h-[42px] w-full rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
                style={{
                  borderColor: "var(--gold)",
                  backgroundColor: "#FFFDF8",
                  color: "var(--ink-on-light)",
                }}
              >
                Customize &amp; Share Mobile Link
              </button>
            </footer>
          )}
        </div>

        {/* Polaroid Lightbox Modal (contained inside 440px phone card) */}
        {activePhoto ? (
          <div
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-xs"
            onClick={() => setActivePhoto(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
          >
            <div
              className="w-full max-w-[350px] rounded-xl border p-4 animate-fade-up"
              style={{
                backgroundColor: "#FFFDF8",
                borderColor: "var(--border-paper)",
                boxShadow: "var(--card-shadow)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--muted)" }}>
                  {activePhoto.date}
                </span>
                <button
                  type="button"
                  onClick={() => setActivePhoto(null)}
                  className="rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border-paper)", color: "var(--ink-on-light)" }}
                >
                  Close
                </button>
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border" style={{ borderColor: "var(--border-paper)" }}>
                {activePhoto.imageUrl ? (
                  <Image src={activePhoto.imageUrl} alt={activePhoto.title} fill unoptimized className="object-cover" />
                ) : (
                  <PolaroidIllustrationSVG type={activePhoto.illustration} />
                )}
              </div>
              <h3
                className="mt-3 text-xl font-medium"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-on-light)" }}
              >
                {activePhoto.title}
              </h3>
              <p
                className="mt-1.5 text-base leading-relaxed"
                style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
              >
                {activePhoto.caption}
              </p>
            </div>
          </div>
        ) : null}

        {/* Open When Mini-Envelope Modal */}
        {activeEnvelope ? (
          <div
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-xs"
            onClick={() => setActiveEnvelope(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeEnvelope.title}
          >
            <div
              className="stationery-ruled w-full max-w-[350px] rounded-2xl border p-6 animate-fade-up"
              style={{
                borderColor: "var(--border-paper)",
                boxShadow: "var(--card-shadow)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border-paper)" }}>
                <div className="flex items-center gap-2">
                  <WaxSealSVG initial={getRecipientInitial(config)} className="w-7 h-7" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>
                    {activeEnvelope.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEnvelope(null)}
                  className="rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border-paper)", color: "var(--ink-on-light)" }}
                >
                  Close
                </button>
              </div>
              <h3
                className="mt-4 text-2xl font-medium"
                style={{ fontFamily: "var(--font-display)", color: "var(--rose-on-light)" }}
              >
                {activeEnvelope.title}
              </h3>
              <p
                className="mt-3 text-lg leading-relaxed"
                style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
              >
                {activeEnvelope.message}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {!isSharedCard ? (
        <CustomizerDrawer
          open={customizerOpen}
          onClose={() => setCustomizerOpen(false)}
          config={config}
          onChangeConfig={setConfig}
          musicPlaying={musicPlaying}
          musicError={musicError}
          onClearMusicError={() => setMusicError("")}
          onToggleMusic={handleToggleMusic}
          onPlayMusic={handlePlayMusic}
        />
      ) : null}
    </main>
  );
}
