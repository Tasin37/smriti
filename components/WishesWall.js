"use client";

import { useState, useSyncExternalStore } from "react";
import { STATIONERY_PALETTE } from "@/lib/stationeryPalette";
import { WaxSealSVG } from "./KeepsakeArtwork";

const MOODS = ["🎂", "✨", "💌", "🌸", "🥂"];
const EMPTY_ARRAY = [];

let cachedRaw = null;
let cachedParsed = EMPTY_ARRAY;

function subscribeToWishes(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("smriti-wishes-updated", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("smriti-wishes-updated", handler);
  };
}

function readWishesSnapshot(storageKey) {
  if (typeof window === "undefined") return EMPTY_ARRAY;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return EMPTY_ARRAY;
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = parsed;
      return parsed;
    }
    return EMPTY_ARRAY;
  } catch {
    return EMPTY_ARRAY;
  }
}

/**
 * Compact mobile-first reply-back & wishes note card inside the 440px phone stream.
 */
export default function WishesWall({ cardId, initialWishes = [], senderName }) {
  const storageKey = `smriti_wishes_${cardId || "default"}`;
  const localWishes = useSyncExternalStore(
    subscribeToWishes,
    () => readWishesSnapshot(storageKey),
    () => EMPTY_ARRAY
  );

  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [mood, setMood] = useState(MOODS[0]);
  const [copiedReply, setCopiedReply] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [storageError, setStorageError] = useState("");

  const allWishes = [...localWishes, ...initialWishes];
  const localWishIds = new Set(localWishes.map((wish) => wish.id));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    const newWish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      author: author.trim(),
      relation: "Reply",
      mood,
      message: message.trim(),
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };

    const nextLocal = [newWish, ...localWishes];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextLocal));
      window.dispatchEvent(new Event("smriti-wishes-updated"));
      setStorageError("");
    } catch {
      setStorageError("Could not save your reply in this browser. Please try again.");
      return;
    }

    setAuthor("");
    setMessage("");
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3200);
  };

  const handleDeleteWish = (wishId) => {
    const nextLocal = localWishes.filter((wish) => wish.id !== wishId);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextLocal));
      window.dispatchEvent(new Event("smriti-wishes-updated"));
      setStorageError("");
    } catch {
      setStorageError("Could not delete this reply from this browser. Please try again.");
    }
  };

  const latestReplyText = localWishes[0]
    ? `Reply from ${localWishes[0].author}: "${localWishes[0].message}" ${localWishes[0].mood}`
    : "";

  const handleCopyLatestReply = async () => {
    if (!latestReplyText) return;
    try {
      await navigator.clipboard.writeText(latestReplyText);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSendWhatsApp = () => {
    if (!latestReplyText) return;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(latestReplyText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="px-5 py-6">
      <form
        onSubmit={handleSubmit}
        className="relative space-y-3.5 overflow-hidden rounded-2xl border p-5"
        style={{
          background:
            "linear-gradient(145deg, color-mix(in srgb, var(--rose) 12%, var(--section-paper)) 0%, color-mix(in srgb, var(--gold) 9%, var(--section-paper-2)) 55%, color-mix(in srgb, var(--ink-2) 7%, var(--section-paper)) 100%)",
          borderColor: "color-mix(in srgb, var(--rose) 34%, var(--section-paper))",
          boxShadow: "0 12px 26px rgba(56,22,18,0.15), 0 3px 7px rgba(56,22,18,0.1)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-2.5 rounded-xl border opacity-55"
          style={{ borderColor: "var(--border-paper)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-1 rounded-b-full"
          style={{ backgroundColor: "var(--gold)", opacity: 0.75 }}
          aria-hidden="true"
        />
        <div className="relative z-10 text-center">
          <WaxSealSVG initial={senderName?.trim().charAt(0) || "S"} className="mx-auto mb-2 h-9 w-9" />
          <h3
            className="text-xl font-medium"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-on-light)" }}
          >
            Write a Reply Back
          </h3>
          <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
            Send a note back to {senderName}
          </p>
        </div>

        <input
          type="text"
          required
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          aria-label="Your name"
          placeholder="Your name"
          className="relative z-10 w-full rounded-xl border px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
          style={{
            borderColor: "var(--border-paper)",
            backgroundColor: "var(--section-paper)",
            color: "var(--ink)",
          }}
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
            Mood:
          </span>
          <div className="flex gap-1.5">
            {MOODS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMood(item)}
                aria-label={`Mood ${item}`}
                aria-pressed={mood === item}
                className="flex h-9 w-9 items-center justify-center rounded-full border text-sm transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] cursor-pointer"
                style={{
                  borderColor: mood === item ? "var(--rose)" : "var(--border-paper)",
                  backgroundColor: mood === item ? "var(--paper)" : "transparent",
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-label="Reply message"
          placeholder="Write your birthday reply..."
          className="relative z-10 w-full rounded-xl border px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] resize-none"
          style={{
            borderColor: "var(--border-paper)",
            backgroundColor: "var(--section-paper)",
            color: "var(--ink)",
          }}
        />

        <button
          type="submit"
          className="relative z-10 min-h-[44px] w-full rounded-full py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] cursor-pointer"
          style={{ backgroundColor: "var(--rose)" }}
        >
          Save Reply Note
        </button>

        {submittedNotice ? (
          <p className="text-center text-xs font-medium" style={{ color: "var(--sage)" }}>
            Saved! Send it straight to {senderName} on WhatsApp below.
          </p>
        ) : null}
        {storageError ? (
          <p role="alert" className="text-center text-xs font-medium" style={{ color: "var(--rose-on-light)" }}>
            {storageError}
          </p>
        ) : null}

        {localWishes.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--sage)",
                color: "var(--sage)",
                backgroundColor: "var(--paper)",
              }}
            >
              Send on WhatsApp
            </button>
            <button
              type="button"
              onClick={handleCopyLatestReply}
              className="min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium cursor-pointer"
              style={{
                borderColor: "var(--border-paper)",
                color: "var(--muted)",
              }}
            >
              {copiedReply ? "Copied!" : "Copy Reply"}
            </button>
          </div>
        ) : null}
      </form>

      {allWishes.length > 0 ? (
        <div className="mt-4 space-y-3">
          {allWishes.map((wish, index) => {
            const stationery = STATIONERY_PALETTE[index % STATIONERY_PALETTE.length];
            return (
              <article
                key={wish.id}
                className="rounded-2xl border p-4"
                style={{
                  background: stationery.background,
                  borderColor: stationery.border,
                  boxShadow: "0 8px 18px rgba(56,22,18,0.12)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span>{wish.mood || "💌"}</span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "var(--ink-on-light)" }}
                    >
                      {wish.author}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                      {wish.createdAt}
                    </span>
                    {localWishIds.has(wish.id) ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteWish(wish.id)}
                        aria-label={`Delete reply note from ${wish.author}`}
                        className="rounded-full border px-2 py-1 text-[10px] font-medium cursor-pointer"
                        style={{
                          borderColor: "var(--border-paper)",
                          color: "var(--rose-on-light)",
                        }}
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </div>
                <p
                  className="mt-2 text-base leading-relaxed"
                  style={{ fontFamily: "var(--font-hand)", color: "var(--ink-2)" }}
                >
                  &ldquo;{wish.message}&rdquo;
                </p>
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
