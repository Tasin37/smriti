"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { STATIONERY_PALETTE } from "@/lib/stationeryPalette";
import {
  BouquetSVG,
  ClothespinSVG,
  CornerFiligreeSVG,
  DrapeRibbonSVG,
  FountainNibSVG,
  PaperclipSVG,
  PolaroidIllustrationSVG,
  PostageStampSVG,
  RibbonBowSVG,
  WashiTapeSVG,
  WaxSealHalfSVG,
  WaxSealSVG,
  getRecipientInitial,
} from "./KeepsakeArtwork";

function ScrollHint({ targetId, label = "Scroll down" }) {
  const scrollToSection = () => {
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <button
      type="button"
      onClick={scrollToSection}
      className="mx-auto mt-7 flex flex-col items-center gap-1.5 py-2 text-[10px] uppercase tracking-[0.24em] opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
      style={{ color: "var(--muted)" }}
    >
      <span
        className="flex h-6 w-4 items-start justify-center rounded-full border p-1"
        style={{ borderColor: "var(--muted)" }}
      >
        <span
          className="h-1.5 w-1 rounded-full animate-bounce"
          style={{ backgroundColor: "var(--rose)" }}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}

function ChapterHeader({ chapter, title, subtitle }) {
  return (
    <header className="mb-7 text-center">
      <div className="mb-2 flex items-center justify-center gap-2">
        <span className="h-px w-7" style={{ backgroundColor: "var(--gold)", opacity: 0.65 }} />
        <p className="text-[10px] uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
          Chapter {chapter}
        </p>
        <span className="h-px w-7" style={{ backgroundColor: "var(--gold)", opacity: 0.65 }} />
      </div>
      <h2
        className="text-3xl font-medium"
        style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
          {subtitle}
        </p>
      ) : null}
      <div className="mx-auto mt-3 flex w-16 items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1" style={{ backgroundColor: "var(--border-paper)" }} />
        <span className="h-1.5 w-1.5 rotate-45" style={{ backgroundColor: "var(--rose)" }} />
        <span className="h-px flex-1" style={{ backgroundColor: "var(--border-paper)" }} />
      </div>
    </header>
  );
}

/** Section 1: Title Page with archival double-line filigree frame */
export function TitleSection({ config }) {
  return (
    <section
      id="sec-title"
      className="relative flex min-h-full flex-col items-center justify-between px-6 pt-12 pb-8 text-center"
    >
      {/* Subtle archival border & filigree corners */}
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl border opacity-45"
        style={{ borderColor: "var(--gold)" }}
      />
      <CornerFiligreeSVG className="pointer-events-none absolute top-5 left-5 w-10 h-10 opacity-70" />
      <CornerFiligreeSVG className="pointer-events-none absolute bottom-5 right-5 w-10 h-10 rotate-180 opacity-70" />

      {/* Top Bow & Postmark Stamp */}
      <div className="relative z-10 flex w-full items-start justify-between">
        <div className="-ml-1 -mt-1 -rotate-6">
          <RibbonBowSVG className="w-24 h-16 drop-shadow-xs" />
        </div>
      </div>

      {/* Center Dedication */}
      <div className="relative z-10 my-auto py-4 space-y-3">
        <p className="text-[11px] uppercase tracking-[0.26em]" style={{ color: "var(--muted)" }}>
          {config.fromLine}
        </p>

        <div className="relative inline-block">
          <h1
            className="text-5xl leading-none"
            style={{ fontFamily: "var(--font-script)", color: "var(--rose)" }}
          >
            Happy Birthday
          </h1>
          <svg viewBox="0 0 220 18" className="mx-auto mt-1 w-48" fill="none" aria-hidden="true">
            <path
              d="M8 12 Q110 2 212 11"
              stroke="var(--gold)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p
          className="text-xl italic"
          style={{ fontFamily: "var(--font-hand)", color: "var(--ink-2)" }}
        >
          {config.dedicationLine}
        </p>

        <p
          className="pt-1 text-4xl font-semibold tracking-wide"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
        >
          {config.recipientName}
        </p>

        <div className="pt-1 space-y-1 text-xs" style={{ color: "var(--muted)" }}>
          <p className="font-medium tracking-wide">
            {config.turningAge > 0 ? `Turning ${config.turningAge} · ` : ""}
            {config.formattedDate}
          </p>
          {config.subDateLine ? <p className="italic">{config.subDateLine}</p> : null}
        </div>
      </div>

      {/* Bottom Seal & Scroll Hint */}
      <div className="relative z-10 flex flex-col items-center">
        <WaxSealSVG initial={getRecipientInitial(config)} className="w-16 h-16" />
        <ScrollHint targetId="sec-memories" />
      </div>
    </section>
  );
}

/** Section 2: Memory Polaroids & Vintage Postal Milestone Card */
export function MemoriesSection({ config, onSelectPhoto }) {
  return (
    <section id="sec-memories" className="px-5 py-12">
      <ChapterHeader
        chapter="I"
        title="Memory Pages"
        subtitle="Tap a photograph to revisit the moment"
      />

      {/* Staggered Scrapbook Spread */}
      {config.polaroids?.length ? (
        <div
          className={`grid gap-4 ${
            config.polaroids.length === 1 ? "grid-cols-1 max-w-[205px] mx-auto" : "grid-cols-2"
          }`}
        >
          {config.polaroids.map((item, idx) => {
            const stationery = STATIONERY_PALETTE[idx % STATIONERY_PALETTE.length];
            return (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => onSelectPhoto(item)}
                style={{
                  background: stationery.background,
                  borderColor: stationery.border,
                  transform: `rotate(${item.rotation ?? (idx % 2 === 0 ? -3 : 2.5)}deg)`,
                  boxShadow: "0 10px 24px rgba(56,22,18,0.16), 0 2px 5px rgba(56,22,18,0.1)",
                }}
                className={`group relative flex flex-col rounded-sm border p-2 pb-3 text-left transition-transform duration-300 hover:z-10 hover:rotate-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] cursor-pointer ${
                  config.polaroids.length > 1 && idx % 2 === 1 ? "mt-6" : ""
                }`}
              >
                {idx === 0 ? (
                  <div className="pointer-events-none absolute -top-4 left-3 z-10 -rotate-12">
                    <PaperclipSVG className="w-5 h-9" />
                  </div>
                ) : (
                  <div className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-3">
                    <WashiTapeSVG
                      variant={idx % 2 === 0 ? "rose" : "gold"}
                      className="w-14 h-4"
                    />
                  </div>
                )}

                <div
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border"
                  style={{ borderColor: "var(--border-paper)" }}
                >
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <PolaroidIllustrationSVG type={item.illustration} />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ boxShadow: "inset 0 0 12px rgba(40,15,10,0.16)" }}
                  />
                </div>

                <div className="mt-2 flex items-end justify-between gap-1 px-0.5">
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm leading-snug"
                      style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
                    >
                      {item.title}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--muted)" }}>
                      {item.date}
                    </p>
                  </div>
                  <span
                    className="font-mono text-[9px] opacity-50"
                    style={{ color: "var(--muted)" }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Vintage Postal Milestone Card */}
      {config.milestoneCount ? (
        <div
          className="relative mx-auto mt-10 flex max-w-[290px] items-center justify-between gap-3 overflow-hidden rounded-2xl border px-4 py-3.5 shadow-sm"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in srgb, var(--rose) 12%, var(--section-paper)) 0%, color-mix(in srgb, var(--gold) 10%, var(--section-paper-2)) 52%, color-mix(in srgb, var(--ink-2) 8%, var(--section-paper)) 100%)",
            borderColor: "color-mix(in srgb, var(--gold) 40%, var(--section-paper))",
            boxShadow: "0 10px 24px rgba(56,22,18,0.14)",
          }}
        >
          <PostageStampSVG className="w-12 h-14 shrink-0" />
          <div className="text-left flex-1">
            <p
              className="text-3xl font-semibold leading-none"
              style={{ fontFamily: "var(--font-display)", color: "var(--rose)" }}
            >
              {config.milestoneCount}
            </p>
            <p className="mt-1 text-xs font-medium" style={{ color: "var(--muted)" }}>
              {config.milestoneLabel}
            </p>
          </div>
          {/* Wavy cancellation lines */}
          <svg viewBox="0 0 40 44" className="w-8 h-9 opacity-35 shrink-0" fill="none" aria-hidden="true">
            <path d="M2 10 Q12 4 22 10 T38 10 M2 20 Q12 14 22 20 T38 20 M2 30 Q12 24 22 30 T38 30" stroke="var(--muted)" strokeWidth="1.4" />
          </svg>
        </div>
      ) : null}

      <ScrollHint targetId="sec-letters" />
    </section>
  );
}

/** Section 3: Main Sealed Letter (with breaking wax seal) + "Open When" Mini Envelopes */
export function LettersSection({ config, onSelectMiniEnvelope }) {
  const [sealState, setSealState] = useState("sealed"); // 'sealed' | 'breaking' | 'opened'
  const [writtenCharacters, setWrittenCharacters] = useState(0);
  const paragraphs = Array.isArray(config.letter.paragraphs) ? config.letter.paragraphs : [];
  const letterSegments = [
    config.letter.salutation || "",
    ...paragraphs,
    config.letter.closing || "",
    config.letter.signature || "",
  ];
  const totalCharacters = letterSegments.reduce((total, segment) => total + segment.length, 0);

  useEffect(() => {
    if (sealState !== "opened") return undefined;
    if (!totalCharacters) return undefined;

    let currentCharacter = 0;
    const timer = window.setInterval(() => {
      currentCharacter += 1;
      setWrittenCharacters(currentCharacter);
      if (currentCharacter >= totalCharacters) window.clearInterval(timer);
    }, 12);

    return () => window.clearInterval(timer);
  }, [sealState, totalCharacters]);

  const getVisibleSegment = (index) => {
    const start = letterSegments
      .slice(0, index)
      .reduce((total, segment) => total + segment.length, 0);
    const segment = letterSegments[index] || "";
    const visibleLength = Math.max(0, Math.min(segment.length, writtenCharacters - start));
    return {
      text: segment.slice(0, visibleLength),
      isWriting: writtenCharacters >= start && visibleLength < segment.length,
    };
  };

  const handleBreakSeal = () => {
    if (sealState !== "sealed") return;
    setWrittenCharacters(0);
    setSealState("breaking");
    setTimeout(() => {
      setSealState("opened");
    }, 520);
  };

  return (
    <section id="sec-letters" className="px-5 py-12">
      <ChapterHeader chapter="II" title={config.letter.heading} />

      {/* Interactive Sealed Envelope -> Unfolded Letter Sheet */}
      {sealState !== "opened" ? (
        <div className="py-3 text-center">
          <div
            className="relative mx-auto w-full overflow-hidden rounded-2xl border px-6 py-12"
            style={{
              background:
                "linear-gradient(145deg, color-mix(in srgb, var(--rose) 13%, var(--section-paper)) 0%, color-mix(in srgb, var(--gold) 9%, var(--section-paper-2)) 58%, color-mix(in srgb, var(--ink-2) 7%, var(--section-paper)) 100%)",
              borderColor: "color-mix(in srgb, var(--rose) 35%, var(--section-paper))",
              boxShadow: "var(--card-shadow)",
            }}
          >
            {/* Diagonal bottom envelope fold lines */}
            <svg
              viewBox="0 0 360 220"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              fill="none"
              aria-hidden="true"
            >
              <path d="M0 220 L180 108 L360 220" stroke="var(--gold)" strokeWidth="1.3" />
              <path d="M0 0 L180 120 L360 0" stroke="var(--gold)" strokeWidth="1.3" />
            </svg>

            {/* Top envelope flap */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 transition-transform duration-500 origin-top"
              style={{
                backgroundColor: "color-mix(in srgb, var(--rose) 18%, var(--section-paper-2))",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                transform: sealState === "breaking" ? "rotateX(140deg)" : "rotateX(0deg)",
                opacity: 0.92,
              }}
            />

            <div className="relative z-10 flex flex-col items-center pt-7">
              <button
                type="button"
                onClick={handleBreakSeal}
                aria-label={config.letter.sealHint}
                className="group flex flex-col items-center gap-3 rounded-xl px-5 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] cursor-pointer"
              >
                {sealState === "sealed" ? (
                  <span className="transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
                    <WaxSealSVG
                      initial={getRecipientInitial(config)}
                      className="w-20 h-20"
                    />
                  </span>
                ) : (
                  <div className="flex items-center justify-center">
                    <div className="-translate-x-5 -rotate-12 opacity-85 transition-all duration-500">
                      <WaxSealHalfSVG side="left" className="w-10 h-20" />
                    </div>
                    <div className="translate-x-5 rotate-12 opacity-85 transition-all duration-500">
                      <WaxSealHalfSVG side="right" className="w-10 h-20" />
                    </div>
                  </div>
                )}
                <span
                  className="text-xl"
                  style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
                >
                  {sealState === "breaking" ? "Unfolding letter..." : config.letter.sealHint}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <article
          className="stationery-ruled relative rounded-2xl border px-6 py-8 animate-fade-up"
          style={{
            backgroundColor: "var(--section-paper)",
            borderColor: "var(--border-paper)",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div className="sr-only">
            <p>{config.letter.salutation}</p>
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
            <p>{config.letter.closing}</p>
            <p>{config.letter.signature}</p>
          </div>
          <div
            className="pointer-events-none absolute inset-2.5 rounded-xl border opacity-45"
            style={{ borderColor: "var(--border-paper)" }}
          />
          <div
            aria-hidden="true"
            className="relative z-10 mb-4 flex items-center justify-between border-b pb-3"
            style={{ borderColor: "var(--border-paper)" }}
          >
            <span
              className="text-lg font-medium italic"
              style={{ fontFamily: "var(--font-display)", color: "var(--rose-on-light)" }}
            >
              {getVisibleSegment(0).text}
              {getVisibleSegment(0).isWriting ? (
                <span className="letter-writing-cursor" />
              ) : null}
            </span>
            <FountainNibSVG className="w-6 h-6" />
          </div>

          <div
            aria-hidden="true"
            className="relative z-10 space-y-4 text-[17px] leading-[1.8]"
            style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
          >
            {paragraphs.map((paragraph, idx) => {
              const visibleSegment = getVisibleSegment(idx + 1);
              return (
                <p key={idx}>
                  {visibleSegment.text}
                  {visibleSegment.isWriting ? <span className="letter-writing-cursor" /> : null}
                </p>
              );
            })}
          </div>

          <div aria-hidden="true" className="relative z-10 mt-6 pt-2 text-right">
            <p className="text-sm italic" style={{ color: "var(--muted-on-light)" }}>
              {getVisibleSegment(paragraphs.length + 1).text}
              {getVisibleSegment(paragraphs.length + 1).isWriting ? (
                <span className="letter-writing-cursor" />
              ) : null}
            </p>
            <p
              className="mt-1 text-3xl"
              style={{ fontFamily: "var(--font-script)", color: "var(--rose-on-light)" }}
            >
              {getVisibleSegment(paragraphs.length + 2).text}
              {getVisibleSegment(paragraphs.length + 2).isWriting ? (
                <span className="letter-writing-cursor" />
              ) : null}
            </p>
          </div>
        </article>
      )}

      {/* Open When Mini Envelopes with real triangular flap lines */}
      {config.openWhenEnvelopes?.length ? (
        <div className="mt-10">
          <p
            className="mb-4 text-center text-lg"
            style={{ fontFamily: "var(--font-hand)", color: "var(--ink-2)" }}
          >
            A few more envelopes...
          </p>
          <div
            className={`grid gap-2.5 ${
              config.openWhenEnvelopes.length === 1
                ? "grid-cols-1 max-w-[150px] mx-auto"
                : config.openWhenEnvelopes.length === 2
                ? "grid-cols-2 max-w-[290px] mx-auto"
                : "grid-cols-3"
            }`}
          >
            {config.openWhenEnvelopes.map((env, idx) => {
              const angles = [-3, 1.5, 3.5, -2, 2.5, -1.5];
              const stationery = STATIONERY_PALETTE[idx % STATIONERY_PALETTE.length];
              return (
                <button
                  key={env.id || idx}
                  type="button"
                  onClick={() => onSelectMiniEnvelope(env)}
                  style={{
                    background: stationery.background,
                    borderColor: stationery.border,
                    transform: `rotate(${angles[idx % angles.length]}deg)`,
                    boxShadow: "var(--card-shadow)",
                  }}
                  className="relative flex flex-col items-center justify-between overflow-hidden rounded-xl border px-2 pt-5 pb-3.5 text-center transition-transform hover:-translate-y-1 hover:rotate-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] cursor-pointer"
                >
                  {/* Mini envelope flap */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-7"
                    style={{
                      backgroundColor: stationery.flap,
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    }}
                  />
                  <div className="relative z-10">
                    <WaxSealSVG
                      initial={getRecipientInitial(config)}
                      className="w-8 h-8"
                    />
                  </div>
                  <span
                    className="relative z-10 mt-2 text-[11px] leading-tight font-medium"
                    style={{ color: "var(--ink-on-light)" }}
                  >
                    {env.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <ScrollHint targetId="sec-notes" />
    </section>
  );
}

/** Section 4: Hanging Notes on Curved Draped Ribbon Lines */
export function HangingNotesSection({ notes = [] }) {
  const [activeId, setActiveId] = useState(null);
  if (!notes.length) return null;

  const rows = [];
  for (let i = 0; i < notes.length; i += 2) {
    rows.push(notes.slice(i, i + 2));
  }

  const renderRow = (rowNotes, rowIndex) => (
    <div key={rowIndex} className="relative pt-2">
      <DrapeRibbonSVG className="w-full h-6" />
      <div
        className={`grid gap-3.5 px-1 -mt-3 ${
          rowNotes.length === 1 ? "grid-cols-1 max-w-[190px] mx-auto" : "grid-cols-2"
        }`}
      >
        {rowNotes.map((note, idx) => {
          const isSelected = activeId === note.id;
          const stationery = STATIONERY_PALETTE[(rowIndex * 2 + idx) % STATIONERY_PALETTE.length];
          return (
            <button
              key={note.id || idx}
              type="button"
              onClick={() => setActiveId(isSelected ? null : note.id)}
              style={{
                animationDelay: `${idx * 0.45}s`,
                background: stationery.background,
                borderColor: isSelected ? "var(--rose)" : stationery.border,
                boxShadow: "0 10px 22px rgba(56,22,18,0.14), 0 2px 5px rgba(56,22,18,0.09)",
              }}
              className="animate-sway gift-tag-shape relative flex flex-col items-center border px-3.5 pt-7 pb-4 text-center transition-all hover:-translate-y-1 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] cursor-pointer"
            >
              {/* Clothespin + eyelet hole */}
              <div className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                <ClothespinSVG className="w-4 h-9" />
              </div>
              <span
                className="mb-1.5 h-2.5 w-2.5 rounded-full border"
                style={{ borderColor: "var(--gold)", backgroundColor: "var(--paper)" }}
              />
              <h3
                className="text-base font-medium"
                style={{ fontFamily: "var(--font-display)", color: "var(--rose-on-light)" }}
              >
                {note.title}
              </h3>
              <p
                className="mt-1.5 text-sm leading-snug"
                style={{ fontFamily: "var(--font-hand)", color: "var(--ink-on-light)" }}
              >
                {note.body}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section id="sec-notes" className="px-5 py-12">
      <ChapterHeader
        chapter="III"
        title="Little Notes"
        subtitle="Wishes for this year — tap a note to read"
      />

      <div className="space-y-8">
        {rows.map((rowNotes, idx) => renderRow(rowNotes, idx))}
      </div>

      <ScrollHint targetId="sec-gifts" />
    </section>
  );
}

/** Section 5: Scalloped Vintage Gift Tickets with Curled-Corner Peel Stickers */
export function GiftsSection({ tickets = [], onReveal }) {
  const [peeledMap, setPeeledMap] = useState({});
  if (!tickets.length) return null;

  const handlePeel = (id) => {
    if (peeledMap[id]) return;
    setPeeledMap((prev) => ({ ...prev, [id]: true }));
    onReveal?.();
  };

  return (
    <section id="sec-gifts" className="px-5 py-12">
      <ChapterHeader chapter="IV" title="Gifts" subtitle="Lift the seal to reveal a little surprise" />

      <div className="space-y-5">
        {tickets.map((ticket, idx) => {
          const id = ticket.id || `gt-${idx}`;
          const isPeeled = Boolean(peeledMap[id]);
          return (
            <div
              key={id}
              className="ticket-notches relative overflow-hidden rounded-2xl border px-7 py-6"
              style={{
                background: STATIONERY_PALETTE[idx % STATIONERY_PALETTE.length].background,
                borderColor: STATIONERY_PALETTE[idx % STATIONERY_PALETTE.length].border,
                boxShadow: "0 12px 26px rgba(56,22,18,0.16), 0 3px 7px rgba(56,22,18,0.1)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed"
                style={{ borderColor: "var(--border-paper)" }}
              />

              {/* Revealed Ticket Content */}
              <div className="relative z-10 py-1 text-center">
                <div className="flex items-center justify-center gap-2">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: "var(--gold)" }}
                  >
                    Admit One · No. {String(idx + 1).padStart(3, "0")}
                  </span>
                </div>
                <h3
                  className="mt-1.5 text-xl font-medium"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink-on-light)" }}
                >
                  {ticket.title}
                </h3>
                <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                  {ticket.subtitle}
                </p>
              </div>

              {/* Peelable Sticker Cover with curled bottom-right corner */}
              <button
                type="button"
                onClick={() => handlePeel(id)}
                aria-label={`Reveal ${ticket.title}`}
                className={`group absolute inset-0 z-20 flex items-center justify-center transition-all duration-700 focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-[var(--gold)] cursor-pointer ${
                  isPeeled
                    ? "pointer-events-none translate-x-full rotate-12 opacity-0"
                    : "opacity-100"
                }`}
                style={{
                  background:
                    "radial-gradient(circle at 16% 50%, rgba(255,255,255,0.08), transparent 22%), linear-gradient(135deg, var(--rose-strong) 0%, color-mix(in srgb, var(--rose-strong) 65%, var(--ink-on-light)) 100%)",
                }}
              >
                <span
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed border-white/25"
                  aria-hidden="true"
                />
                <span className="flex flex-col items-center gap-2">
                  <span className="text-[9px] uppercase tracking-[0.28em] text-white/70">
                    A birthday surprise
                  </span>
                  <span
                    className="rounded-full border border-white/45 bg-white/10 px-5 py-2 text-sm font-medium text-white shadow-sm transition-transform group-hover:scale-105"
                    style={{ fontFamily: "var(--font-hand)" }}
                  >
                    {ticket.stickerText || "Peel to reveal →"}
                  </span>
                </span>
                {/* Curled corner fold visual */}
                <span
                  className="pointer-events-none absolute right-0 bottom-0 h-7 w-7"
                  style={{
                    background: "linear-gradient(225deg, var(--section-paper) 48%, rgba(0,0,0,0.28) 50%, transparent 52%)",
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      <ScrollHint targetId="sec-end" />
    </section>
  );
}

/** Section 6: Bouquet Closing Note */
export function EndBouquetSection({ endNote }) {
  return (
    <section id="sec-end" className="px-5 pt-10 pb-4 text-center">
      <div className="mx-auto mb-5 flex w-48 items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1" style={{ backgroundColor: "var(--border-paper)" }} />
        <span className="h-2 w-2 rotate-45" style={{ backgroundColor: "var(--gold)" }} />
        <div className="h-px flex-1" style={{ backgroundColor: "var(--border-paper)" }} />
      </div>

      <div className="mx-auto flex justify-center">
        <BouquetSVG className="w-32 h-32 drop-shadow-sm" />
      </div>
      <h2
        className="mt-3 text-3xl font-medium"
        style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      >
        {endNote.heading}
      </h2>
      <p
        className="mx-auto mt-2 max-w-[320px] text-base leading-relaxed"
        style={{ fontFamily: "var(--font-hand)", color: "var(--ink-2)" }}
      >
        {endNote.message}
      </p>
      <p
        className="mt-3 text-2xl"
        style={{ fontFamily: "var(--font-script)", color: "var(--rose)" }}
      >
        {endNote.signature}
      </p>
    </section>
  );
}
