"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { musicBox } from "@/lib/musicBox";
import { CornerFiligreeSVG, RibbonBowSVG, WaxSealSVG, getRecipientInitial } from "./KeepsakeArtwork";

const PHOTO_BACKGROUND_STYLE = {
  backgroundImage:
    "linear-gradient(color-mix(in srgb, var(--paper) 45%, transparent), color-mix(in srgb, var(--paper) 45%, transparent)), url('/background.jpg')",
  backgroundPosition: "center",
  backgroundSize: "cover",
};

/**
 * 2-Stage Intro Overlay inside the 440px phone card:
 * 1) Ribbon-tied gift cover with gold corner filigree & drag-right to untie
 * 2) Tilted Polaroid with flickering candles + tap OR microphone blow detection
 */
export default function IntroStage({ config, onStartMusic, onComplete }) {
  const [scene, setScene] = useState("cover"); // 'cover' | 'wish' | 'done'
  const [dragOffset, setDragOffset] = useState(0);
  const [untied, setUntied] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [micNote, setMicNote] = useState("");
  const startXRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  const stopMicStream = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopMicStream();
    };
  }, [stopMicStream]);

  const triggerUntie = () => {
    if (untied) return;
    musicBox.unlock();
    setUntied(true);
    setDragOffset(190);
    setTimeout(() => {
      setScene("wish");
    }, 620);
  };

  const handlePointerDown = (e) => {
    musicBox.unlock();
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (startXRef.current === null || untied) return;
    const dx = Math.max(0, e.clientX - startXRef.current);
    setDragOffset(Math.min(dx, 190));
    if (dx > 82) {
      startXRef.current = null;
      triggerUntie();
    }
  };

  const handlePointerUp = () => {
    if (!untied && dragOffset < 82) {
      setDragOffset(0);
    }
    startXRef.current = null;
  };

  const handleBlowCandles = useCallback(() => {
    if (!candlesLit) return;
    // Start music synchronously inside the tap gesture for mobile Safari/Chrome
    onStartMusic?.();
    stopMicStream();
    setMicActive(false);
    setCandlesLit(false);
    setTimeout(() => {
      setScene("done");
      onComplete?.();
    }, 1050);
  }, [candlesLit, onComplete, onStartMusic, stopMicStream]);

  const handleToggleMic = async () => {
    musicBox.unlock();
    setMicNote("");
    if (micActive) {
      stopMicStream();
      setMicActive(false);
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicNote("Tap the photo above to blow out the candles!");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      const listen = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
        if (avg > 44) {
          ctx.close().catch(() => {});
          handleBlowCandles();
          return;
        }
        rafRef.current = requestAnimationFrame(listen);
      };
      rafRef.current = requestAnimationFrame(listen);
    } catch {
      setMicNote("Mic unavailable—tap the photo above instead!");
      setMicActive(false);
    }
  };

  if (scene === "done") return null;

  return (
    <div
      className="absolute inset-0 z-40 overflow-hidden transition-opacity duration-700"
      style={{ backgroundColor: "var(--paper)" }}
    >
      {/* SCENE 1: Ribbon-tied Cover */}
      <div
        className={`paper-texture absolute inset-0 flex flex-col items-center justify-between px-6 py-12 transition-all duration-700 ${
          scene === "cover" ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-110"
        }`}
        style={PHOTO_BACKGROUND_STYLE}
      >
        {/* Gold corner filigree */}
        <CornerFiligreeSVG className="pointer-events-none absolute top-4 left-4 w-12 h-12" />
        <CornerFiligreeSVG className="pointer-events-none absolute top-4 right-4 w-12 h-12 rotate-90" />
        <CornerFiligreeSVG className="pointer-events-none absolute bottom-4 left-4 w-12 h-12 -rotate-90" />
        <CornerFiligreeSVG className="pointer-events-none absolute bottom-4 right-4 w-12 h-12 rotate-180" />

        {/* Crossed satin ribbon bands with central sheen */}
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-9 opacity-22"
          style={{
            background: "linear-gradient(90deg, var(--rose) 0%, color-mix(in srgb, var(--rose) 28%, transparent) 50%, var(--rose) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-9 opacity-22"
          style={{
            background: "linear-gradient(180deg, var(--rose) 0%, color-mix(in srgb, var(--rose) 28%, transparent) 50%, var(--rose) 100%)",
          }}
        />

        {/* Top Recipient Title */}
        <div className="relative z-10 text-center pt-5 animate-fade-up">
          <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: "var(--muted)" }}>
            Birthday Keepsake
          </p>
          <p
            className="mt-2 text-4xl font-medium"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            {config.cover.forText}
          </p>
        </div>

        {/* Interactive Ribbon Pull Zone */}
        <div
          className="relative z-10 flex w-full flex-col items-center justify-center py-6 touch-none select-none cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            className="relative flex flex-col items-center transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${dragOffset}px) rotate(${dragOffset * 0.05}deg)` }}
          >
            <RibbonBowSVG className="w-36 h-24 drop-shadow-md" />
            <div className="-mt-4">
              <WaxSealSVG initial={getRecipientInitial(config)} className="w-16 h-16" />
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="relative h-5 w-32 flex items-center justify-center">
              <span
                className="animate-pull-hint block h-0.5 w-20 rounded-full relative"
                style={{ backgroundColor: "var(--ink)" }}
              >
                <span
                  className="absolute right-0 -top-[4px] h-2.5 w-2.5 rotate-45 border-t-2 border-r-2"
                  style={{ borderColor: "var(--ink)" }}
                />
              </span>
            </div>
            <p className="text-xl" style={{ fontFamily: "var(--font-hand)", color: "var(--ink)" }}>
              {config.cover.hint}
            </p>
          </div>
        </div>

        <div className="relative z-10 pb-2 text-center">
          <button
            type="button"
            onClick={triggerUntie}
            className="min-h-[44px] px-4 text-sm underline underline-offset-4 transition-opacity hover:opacity-80 cursor-pointer"
            style={{ color: "var(--muted)" }}
          >
            {config.cover.fallbackTap}
          </button>
        </div>
      </div>

      {/* SCENE 2: Candle-Blowing Polaroid */}
      <div
        className={`paper-texture absolute inset-0 flex flex-col items-center justify-between px-6 py-10 transition-all duration-700 ${
          scene === "wish" ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-95"
        }`}
        style={PHOTO_BACKGROUND_STYLE}
      >
        <CornerFiligreeSVG className="pointer-events-none absolute top-4 left-4 w-11 h-11 opacity-65" />
        <CornerFiligreeSVG className="pointer-events-none absolute bottom-4 right-4 w-11 h-11 rotate-180 opacity-65" />

        <div
          className="mt-4 -rotate-2 rounded-sm border px-6 py-2 shadow-md"
          style={{
            backgroundColor: "var(--section-paper)",
            borderColor: "var(--border-paper)",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <p
            className="text-3xl font-medium"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-on-light)" }}
          >
            {config.candleStage.heading}
          </p>
        </div>

        <button
          type="button"
          onClick={handleBlowCandles}
          aria-label={config.candleStage.tapHint}
          className="group relative w-[84%] max-w-[330px] -rotate-2 rounded-md border p-4 pb-9 transition-transform duration-300 hover:rotate-0 active:scale-[0.98] focus:outline-none cursor-pointer"
          style={{
            backgroundColor: "var(--section-paper)",
            borderColor: "var(--border-paper)",
            boxShadow: "0 18px 36px rgba(60,25,20,0.24)",
          }}
        >
          <div
            className="relative flex aspect-square w-full flex-col items-center justify-end overflow-hidden rounded-xs pb-5"
            style={{
              background: "radial-gradient(circle at 50% 42%, #4A2331 0%, #200F16 100%)",
              boxShadow: "inset 0 0 24px rgba(0,0,0,0.5)",
            }}
          >
            {candlesLit ? (
              <>
                <div
                  className="pointer-events-none absolute top-9 h-36 w-36 rounded-full blur-2xl"
                  style={{ backgroundColor: "rgba(255, 190, 90, 0.36)" }}
                />
                {/* Warm candlelight sparkles */}
                <span className="absolute top-12 left-12 h-1.5 w-1.5 rounded-full bg-amber-200/80 animate-pulse" />
                <span className="absolute top-16 right-14 h-1 w-1 rounded-full bg-amber-100/75 animate-pulse" />
                <span className="absolute top-24 left-16 h-1 w-1 rounded-full bg-rose-200/70 animate-pulse" />
              </>
            ) : null}

            {/* 5 Candles */}
            <div className="relative z-10 flex items-end justify-center gap-3.5 -mb-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div key={idx} className="relative flex flex-col items-center">
                  {candlesLit ? (
                    <span
                      className="animate-flicker absolute -top-6 left-1/2 h-5 w-3 rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 70%, #FFF7D6 10%, #FFB838 55%, #E85D2A 100%)",
                        boxShadow: "0 0 14px 4px rgba(255, 184, 56, 0.65)",
                        borderRadius: "50% 50% 50% 50% / 68% 68% 32% 32%",
                      }}
                    />
                  ) : (
                    <span className="animate-smoke absolute -top-6 left-1/2 h-4 w-2 rounded-full bg-stone-200/55 blur-[2px]" />
                  )}
                  <span className="h-1.5 w-0.5 bg-stone-300" />
                  <span
                    className="h-10 w-2.5 rounded-t-xs"
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#F4D58D" : "#D96B78",
                    }}
                  />
                </div>
              ))}
            </div>

            <svg viewBox="0 0 220 92" className="relative z-10 w-44" aria-hidden="true">
              <rect x="34" y="10" width="152" height="34" rx="10" fill="#F8E7D2" />
              <path
                d="M34 22 Q48 34 62 22 Q76 36 90 22 Q104 34 118 22 Q132 36 146 22 Q160 34 174 22 L186 22 L186 12 Q186 6 174 6 L46 6 Q34 6 34 12 Z"
                fill="#FFFDF9"
              />
              <rect x="20" y="42" width="180" height="38" rx="10" fill="#DFAA7B" />
              <ellipse cx="110" cy="82" rx="102" ry="8" fill="#EFE3CD" />
            </svg>
          </div>

          <p
            className="mt-4 text-center text-lg"
            style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
          >
            {candlesLit ? config.candleStage.tapHint : config.candleStage.wishSuccess}
          </p>
        </button>

        {/* Bottom Blow Controls */}
        <div className="flex flex-col items-center gap-1.5 pb-2 text-center">
          {candlesLit ? (
            <>
              <button
                type="button"
                onClick={handleToggleMic}
                className="rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  borderColor: micActive ? "var(--rose)" : "var(--border-paper)",
                  backgroundColor: "var(--section-paper)",
                  color: micActive ? "var(--rose)" : "var(--muted)",
                }}
              >
                {micActive ? "Listening... Blow into Mic!" : "Or Use Microphone to Blow"}
              </button>
              {micNote ? (
                <p className="text-[11px]" style={{ color: "var(--rose)" }}>
                  {micNote}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-xs uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>
              Unfolding your keepsake...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
