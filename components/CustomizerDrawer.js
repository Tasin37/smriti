"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { DEFAULT_BIRTHDAY_CONFIG } from "@/data/birthdayConfig";
import { encodeCardBlobReference } from "@/lib/cardBlobReference";
import { compressImageFile } from "@/lib/imageUtils";
import { MUSIC_PRESETS, musicBox, resolveCustomAudio } from "@/lib/musicBox";
import { THEMES, getTheme } from "@/lib/themes";
import { PolaroidIllustrationSVG } from "./KeepsakeArtwork";

const SHARE_LINKS_STORAGE_KEY = "smriti_share_links";
const DEFAULT_PUBLIC_ORIGIN = "https://smriti-beta-ruby.vercel.app";

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Try the legacy copy method below.
    }
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    field.remove();
  }

  if (!copied) {
    throw new Error("Clipboard access failed. Select the share link below and copy it manually.");
  }
}

function getShareOrigin() {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredOrigin) return new URL(configuredOrigin).origin;
  if (typeof window === "undefined") return DEFAULT_PUBLIC_ORIGIN;

  const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
  return isLocalHost ? DEFAULT_PUBLIC_ORIGIN : window.location.origin;
}

/**
 * Mobile-centric Customizer Studio drawer with photo upload,
 * built-in/custom music selector, WhatsApp/native share, and JSON export.
 */
export default function CustomizerDrawer({
  open,
  onClose,
  config,
  onChangeConfig,
  musicPlaying = false,
  musicError = "",
  onClearMusicError,
  onToggleMusic,
  onPlayMusic,
}) {
  const [activeTab, setActiveTab] = useState("basics");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [photoStatus, setPhotoStatus] = useState({});
  const [audioNote, setAudioNote] = useState("");
  const [savedLinks, setSavedLinks] = useState([]);
  const [shareLinkError, setShareLinkError] = useState("");
  const [manualShareUrl, setManualShareUrl] = useState("");
  const [isCreatingShareLink, setIsCreatingShareLink] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SHARE_LINKS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error("Saved links are not in the expected format.");
      }
      setSavedLinks(parsed.filter((item) => item?.id && item?.url && item?.createdAt));
    } catch {
      setShareLinkError("Could not load saved share links from this browser.");
    }
  }, []);

  if (!open) return null;

  const themeVars = getTheme(config.theme).vars;
  const shareOrigin = getShareOrigin();
  const allowedShareOrigins = new Set([shareOrigin]);
  if (typeof window !== "undefined") allowedShareOrigins.add(window.location.origin);

  const updateField = (key, value) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const updateLetter = (key, value) => {
    onChangeConfig({
      ...config,
      letter: { ...config.letter, [key]: value },
    });
  };

  const updateMusic = (patch, restartIfPlaying = true) => {
    onClearMusicError?.();
    const nextMusic = { ...(config.music || DEFAULT_BIRTHDAY_CONFIG.music), ...patch };
    onChangeConfig({ ...config, music: nextMusic });
    if (restartIfPlaying) {
      musicBox.setTrack(nextMusic);
    }
  };

  const updatePolaroid = (index, key, value) => {
    const next = config.polaroids.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onChangeConfig({ ...config, polaroids: next });
  };

  const addPolaroid = () => {
    const current = config.polaroids || [];
    if (current.length >= 8) return;
    const illustrations = ["sunset", "stars", "coffee", "garden"];
    const next = [
      ...current,
      {
        id: `mem-${Date.now()}`,
        title: "New Memory",
        date: config.formattedDate || "Today",
        caption: "Write the story behind this moment.",
        illustration: illustrations[current.length % illustrations.length],
        imageUrl: "",
        rotation: current.length % 2 === 0 ? -2.5 : 2.5,
      },
    ];
    onChangeConfig({ ...config, polaroids: next });
  };

  const removePolaroid = (index) => {
    const next = (config.polaroids || []).filter((_, idx) => idx !== index);
    onChangeConfig({ ...config, polaroids: next });
  };

  const handlePhotoUpload = async (index, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPhotoStatus((prev) => ({ ...prev, [index]: "Compressing..." }));
    try {
      const dataUrl = await compressImageFile(file, 480, 0.72);
      updatePolaroid(index, "imageUrl", dataUrl);
      const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
      setPhotoStatus((prev) => ({ ...prev, [index]: `Uploaded (${kb} KB)` }));
    } catch (err) {
      setPhotoStatus((prev) => ({
        ...prev,
        [index]: err?.message || "Could not process image.",
      }));
    }
  };

  const handleAudioUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      setAudioNote("Please select an audio file (.mp3, .wav, .ogg, .m4a).");
      return;
    }

    if (file.size > 512 * 1024) {
      setAudioNote("Tip: Clips over 500 KB work locally, but paste a hosted MP3 URL for short share links.");
    } else {
      setAudioNote(`Loaded "${file.name}" (${Math.round(file.size / 1024)} KB).`);
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateMusic({ preset: "custom-audio", customUrl: String(reader.result) });
    };
    reader.readAsDataURL(file);
  };

  const updateGiftTicket = (index, key, value) => {
    const next = config.giftTickets.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onChangeConfig({ ...config, giftTickets: next });
  };

  const addGiftTicket = () => {
    const current = config.giftTickets || [];
    if (current.length >= 6) return;
    const next = [
      ...current,
      {
        id: `gt-${Date.now()}`,
        title: "Special Birthday Treat",
        subtitle: "Redeemable whenever you wish",
        stickerText: "Peel to reveal →",
      },
    ];
    onChangeConfig({ ...config, giftTickets: next });
  };

  const removeGiftTicket = (index) => {
    const next = (config.giftTickets || []).filter((_, idx) => idx !== index);
    onChangeConfig({ ...config, giftTickets: next });
  };

  const updateHangingNote = (index, key, value) => {
    const next = config.hangingNotes.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onChangeConfig({ ...config, hangingNotes: next });
  };

  const addHangingNote = () => {
    const current = config.hangingNotes || [];
    if (current.length >= 6) return;
    const variants = ["tag1", "tag3", "tag2"];
    const next = [
      ...current,
      {
        id: `hn-${Date.now()}`,
        title: "Warm Wish",
        body: "Another wish for your happiest year ahead.",
        variant: variants[current.length % variants.length],
      },
    ];
    onChangeConfig({ ...config, hangingNotes: next });
  };

  const removeHangingNote = (index) => {
    const next = (config.hangingNotes || []).filter((_, idx) => idx !== index);
    onChangeConfig({ ...config, hangingNotes: next });
  };

  const updateMiniEnvelope = (index, key, value) => {
    const next = (config.openWhenEnvelopes || []).map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onChangeConfig({ ...config, openWhenEnvelopes: next });
  };

  const addMiniEnvelope = () => {
    const current = config.openWhenEnvelopes || [];
    if (current.length >= 6) return;
    const next = [
      ...current,
      {
        id: `ow-${Date.now()}`,
        label: "Open when you smile",
        title: "A Little Reminder",
        message: "Write a warm secret note here for them to open whenever they need it.",
      },
    ];
    onChangeConfig({ ...config, openWhenEnvelopes: next });
  };

  const removeMiniEnvelope = (index) => {
    const next = (config.openWhenEnvelopes || []).filter((_, idx) => idx !== index);
    onChangeConfig({ ...config, openWhenEnvelopes: next });
  };

  const buildShareUrl = async () => {
    const response = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(result?.error || "Could not create a shareable card link.");
    }
    if (typeof result?.blobUrl !== "string") {
      throw new Error("Share storage returned an invalid card link.");
    }

    const shareOrigin = getShareOrigin();
    const shareUrl = new URL(window.location.pathname, shareOrigin);
    shareUrl.searchParams.set("card", encodeCardBlobReference(result.blobUrl));
    return shareUrl.href;
  };

  const rememberShareLink = (url) => {
    try {
      const raw = window.localStorage.getItem(SHARE_LINKS_STORAGE_KEY);
      const links = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(links)) {
        throw new Error("Saved links are not in the expected format.");
      }
      const existing = links.find((item) => item.url === url);
      const next = existing
        ? links
        : [
            {
              id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
              url,
              recipientName: config.recipientName || "Birthday card",
              createdAt: new Date().toISOString(),
            },
            ...links,
          ];
      window.localStorage.setItem(SHARE_LINKS_STORAGE_KEY, JSON.stringify(next));
      setSavedLinks(next);
      setShareLinkError("");
    } catch {
      setShareLinkError("Could not save this link in the browser’s saved-links list.");
    }
  };

  const removeSavedShareLink = (id) => {
    try {
      const raw = window.localStorage.getItem(SHARE_LINKS_STORAGE_KEY);
      const links = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(links)) {
        throw new Error("Saved links are not in the expected format.");
      }
      const next = links.filter((item) => item.id !== id);
      window.localStorage.setItem(SHARE_LINKS_STORAGE_KEY, JSON.stringify(next));
      setSavedLinks(next);
      setShareLinkError("");
    } catch {
      setShareLinkError("Could not delete the saved link from this browser.");
    }
  };

  const handleCopyShareUrl = async () => {
    if (isCreatingShareLink) return;
    setIsCreatingShareLink(true);
    setShareLinkError("");
    setManualShareUrl("");

    try {
      const url = await buildShareUrl();
      rememberShareLink(url);
      try {
        await copyTextToClipboard(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2600);
      } catch (error) {
        setManualShareUrl(url);
        setShareLinkError(error.message);
      }
    } catch (error) {
      setShareLinkError(error?.message || "Could not create a shareable card link.");
    } finally {
      setIsCreatingShareLink(false);
    }
  };

  const handleNativeOrWhatsAppShare = async (channel) => {
    if (isCreatingShareLink) return;
    setIsCreatingShareLink(true);
    setShareLinkError("");
    setManualShareUrl("");

    try {
      const url = await buildShareUrl();
      const text = `Happy Birthday ${config.recipientName}! I made a special birthday keepsake card for you:`;
      rememberShareLink(url);

      if (channel === "whatsapp") {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
          "_blank",
          "noopener,noreferrer"
        );
        return;
      }

      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({
            title: `Happy Birthday, ${config.recipientName}!`,
            text,
            url,
          });
          return;
        } catch (error) {
          if (error?.name === "AbortError") return;
        }
      }

      try {
        await copyTextToClipboard(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2600);
      } catch (error) {
        setManualShareUrl(url);
        setShareLinkError(error.message);
      }
    } catch (error) {
      setShareLinkError(error?.message || "Could not create a shareable card link.");
    } finally {
      setIsCreatingShareLink(false);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const inputStyle = {
    borderColor: "var(--border-paper)",
    backgroundColor: "#FFFDF8",
    color: "var(--ink-on-light)",
  };

  const currentMusic = config.music || DEFAULT_BIRTHDAY_CONFIG.music;

  return (
    <div
      style={themeVars}
      className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Customize Birthday Keepsake"
    >
      <aside
        className="customizer-studio flex h-full w-full max-w-[440px] flex-col border-l shadow-2xl"
        style={{
          backgroundColor: "var(--paper)",
          borderColor: "var(--border-paper)",
          color: "var(--ink)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: "var(--border-paper)" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--muted)" }}>
              Mobile Card Studio
            </p>
            <h2 className="text-lg font-semibold" style={{ fontFamily: "var(--font-display)" }}>
              Customize &amp; Share
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer"
            style={{ borderColor: "var(--border-paper)", color: "var(--ink)" }}
          >
            Done
          </button>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-1.5 border-b px-4 py-2.5 overflow-x-auto"
          style={{ borderColor: "var(--border-paper)" }}
        >
          {[
            { id: "basics", label: "Basics" },
            { id: "letter", label: "Letter" },
            { id: "memories", label: "Photos" },
            { id: "music", label: "Music" },
            { id: "gifts", label: "Notes & Gifts" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
              style={{
                backgroundColor: activeTab === tab.id ? "var(--rose-strong)" : "transparent",
                color: activeTab === tab.id ? "#ffffff" : "var(--ink-2)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Fields */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 text-sm">
          {activeTab === "basics" ? (
            <>
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: "var(--muted)" }}>
                  Color Theme
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.values(THEMES).map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => updateField("theme", theme.id)}
                      className="rounded-xl border p-3 text-left transition-all cursor-pointer"
                      style={{
                        borderColor:
                          config.theme === theme.id ? "var(--rose)" : "var(--border-paper)",
                        backgroundColor: "var(--paper-2)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        {theme.swatch.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-semibold">{theme.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={config.recipientName}
                    onChange={(e) => {
                      const val = e.target.value;
                      const initial = val.trim().charAt(0).toUpperCase() || "S";
                      onChangeConfig({
                        ...config,
                        recipientName: val,
                        waxInitials: initial,
                        cover: { ...config.cover, forText: `For ${val}` },
                      });
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sender Name</label>
                  <input
                    type="text"
                    value={config.senderName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangeConfig({
                        ...config,
                        senderName: val,
                        fromLine: `From ${val}`,
                        endNote: {
                          ...config.endNote,
                          signature: `With love, ${val}`,
                        },
                      });
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Turning Age (0 = hide)</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={config.turningAge || 0}
                    onChange={(e) => updateField("turningAge", Number(e.target.value))}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Date Label</label>
                  <input
                    type="text"
                    value={config.formattedDate}
                    onChange={(e) => updateField("formattedDate", e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Dedication Line</label>
                  <input
                    type="text"
                    value={config.dedicationLine}
                    onChange={(e) => updateField("dedicationLine", e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Milestone Number</label>
                  <input
                    type="text"
                    value={config.milestoneCount}
                    onChange={(e) => updateField("milestoneCount", e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>
            </>
          ) : null}

          {activeTab === "letter" ? (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Salutation</label>
                <input
                  type="text"
                  value={config.letter.salutation}
                  onChange={(e) => updateLetter("salutation", e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Letter Paragraphs (blank line between paragraphs)
                </label>
                <textarea
                  rows={7}
                  value={(config.letter.paragraphs || []).join("\n\n")}
                  onChange={(e) =>
                    updateLetter(
                      "paragraphs",
                      e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                    )
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm leading-relaxed"
                  style={inputStyle}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Closing Line</label>
                  <input
                    type="text"
                    value={config.letter.closing}
                    onChange={(e) => updateLetter("closing", e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Signature</label>
                  <input
                    type="text"
                    value={config.letter.signature}
                    onChange={(e) => updateLetter("signature", e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Open When Mini Envelopes */}
              <div className="border-t pt-4 space-y-3" style={{ borderColor: "var(--border-paper)" }}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Open When Envelopes
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--muted)" }}>
                      Customize the mini sealed envelopes below the letter
                    </p>
                  </div>
                  {(config.openWhenEnvelopes || []).length < 6 ? (
                    <button
                      type="button"
                      onClick={addMiniEnvelope}
                      className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                      style={{
                        borderColor: "var(--gold)",
                        backgroundColor: "#FFFDF8",
                        color: "var(--ink-on-light)",
                      }}
                    >
                      + Add
                    </button>
                  ) : null}
                </div>

                {(config.openWhenEnvelopes || []).map((env, idx) => (
                  <div
                    key={env.id || idx}
                    className="rounded-xl border p-3 space-y-2"
                    style={{ borderColor: "var(--border-paper)", backgroundColor: "var(--paper-2)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>
                        Envelope #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMiniEnvelope(idx)}
                        className="text-[11px] underline cursor-pointer"
                        style={{ color: "var(--rose)" }}
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={env.label}
                      onChange={(e) => updateMiniEnvelope(idx, "label", e.target.value)}
                      placeholder="Front label (e.g. Open when you feel low)"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={env.title}
                      onChange={(e) => updateMiniEnvelope(idx, "title", e.target.value)}
                      placeholder="Note heading inside"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                    <textarea
                      rows={2}
                      value={env.message}
                      onChange={(e) => updateMiniEnvelope(idx, "message", e.target.value)}
                      placeholder="Hidden message inside the envelope..."
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {activeTab === "memories" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  Upload photos (auto-compressed) or paste an image URL.
                </p>
                {(config.polaroids || []).length < 8 ? (
                  <button
                    type="button"
                    onClick={addPolaroid}
                    className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                    style={{
                      borderColor: "var(--gold)",
                      backgroundColor: "#FFFDF8",
                      color: "var(--ink-on-light)",
                    }}
                  >
                    + Add
                  </button>
                ) : null}
              </div>

              {(config.polaroids || []).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-xl border p-3.5 space-y-2.5"
                  style={{ borderColor: "var(--border-paper)", backgroundColor: "var(--paper-2)" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>
                      Photo #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePolaroid(idx)}
                      className="text-[11px] underline cursor-pointer"
                      style={{ color: "var(--rose)" }}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="relative h-14 w-16 shrink-0 overflow-hidden rounded-md border"
                      style={{ borderColor: "var(--border-paper)", backgroundColor: "#FFFDF8" }}
                    >
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.title} fill unoptimized className="object-cover" />
                      ) : (
                        <PolaroidIllustrationSVG type={item.illustration} />
                      )}
                    </div>

                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <label
                        className="inline-flex cursor-pointer items-center rounded-full px-3 py-1.5 text-xs font-medium text-white shadow-xs"
                        style={{ backgroundColor: "var(--rose-strong)" }}
                      >
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(idx, e)}
                          className="sr-only"
                        />
                      </label>

                      {item.imageUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            updatePolaroid(idx, "imageUrl", "");
                            setPhotoStatus((prev) => ({ ...prev, [idx]: "" }));
                          }}
                          className="rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          style={{
                            borderColor: "var(--border-paper)",
                            backgroundColor: "#FFFDF8",
                            color: "var(--ink-on-light)",
                          }}
                        >
                          Clear Image
                        </button>
                      ) : null}

                      {photoStatus[idx] ? (
                        <span className="w-full text-[11px]" style={{ color: "var(--sage)" }}>
                          {photoStatus[idx]}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updatePolaroid(idx, "title", e.target.value)}
                      placeholder="Memory title"
                      className="rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={item.date}
                      onChange={(e) => updatePolaroid(idx, "date", e.target.value)}
                      placeholder="Date"
                      className="rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                  </div>
                  <input
                    type="url"
                    value={item.imageUrl?.startsWith("data:") ? "" : item.imageUrl}
                    onChange={(e) => updatePolaroid(idx, "imageUrl", e.target.value)}
                    placeholder={
                      item.imageUrl?.startsWith("data:")
                        ? "Uploaded photo active (paste URL here to replace)"
                        : "Or paste image URL (https://...)"
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                    style={inputStyle}
                  />
                  <textarea
                    rows={2}
                    value={item.caption}
                    onChange={(e) => updatePolaroid(idx, "caption", e.target.value)}
                    placeholder="Story behind this photo..."
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "music" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  Choose a built-in music box melody or add your own song.
                </p>
                {onToggleMusic ? (
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                    style={{
                      borderColor: "var(--rose)",
                      backgroundColor: musicPlaying ? "var(--rose-strong)" : "#FFFDF8",
                      color: musicPlaying ? "#ffffff" : "var(--rose-on-light)",
                    }}
                  >
                    {musicPlaying ? "Stop Preview" : "♪ Preview"}
                  </button>
                ) : null}
              </div>

              <div className="space-y-2.5">
                {Object.values(MUSIC_PRESETS).map((track) => {
                  const selected = currentMusic.preset === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => updateMusic({ preset: track.id })}
                      className="flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? "var(--rose)" : "var(--border-paper)",
                        backgroundColor: selected ? "#FFFDF8" : "var(--paper-2)",
                        color: selected ? "var(--ink-on-light)" : "var(--ink)",
                      }}
                    >
                      <div>
                        <p className="text-sm font-medium">{track.name}</p>
                        <p
                          className="text-[11px]"
                          style={{ color: selected ? "var(--muted-on-light)" : "var(--muted)" }}
                        >
                          {track.subtitle}
                        </p>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          backgroundColor: selected ? "var(--rose-strong)" : "transparent",
                          color: selected ? "#ffffff" : "var(--muted)",
                          border: selected ? "none" : "1px solid var(--border-paper)",
                        }}
                      >
                        {selected ? "Selected" : "Choose"}
                      </span>
                    </button>
                  );
                })}

                {/* Custom Audio Track */}
                <div
                  className="rounded-xl border p-4 space-y-3"
                  style={{
                    borderColor:
                      currentMusic.preset === "custom-audio" ? "var(--rose)" : "var(--border-paper)",
                    backgroundColor:
                      currentMusic.preset === "custom-audio" ? "#FFFDF8" : "var(--paper-2)",
                    color:
                      currentMusic.preset === "custom-audio" ? "var(--ink-on-light)" : "var(--ink)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Custom Song / Audio</p>
                      <p
                        className="text-[11px]"
                        style={{
                          color:
                            currentMusic.preset === "custom-audio"
                              ? "var(--muted-on-light)"
                              : "var(--muted)",
                        }}
                      >
                        Paste YouTube, Google Drive, Dropbox, MP3 link, or upload audio
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateMusic({ preset: "custom-audio" })}
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider cursor-pointer"
                      style={{
                        backgroundColor:
                          currentMusic.preset === "custom-audio"
                            ? "var(--rose-strong)"
                            : "transparent",
                        color: currentMusic.preset === "custom-audio" ? "#ffffff" : "var(--muted)",
                        border:
                          currentMusic.preset === "custom-audio"
                            ? "none"
                            : "1px solid var(--border-paper)",
                      }}
                    >
                      {currentMusic.preset === "custom-audio" ? "Selected" : "Use Custom"}
                    </button>
                  </div>

                  <input
                    type="url"
                    value={currentMusic.customUrl?.startsWith("data:") ? "" : currentMusic.customUrl}
                    onChange={(e) =>
                      updateMusic({ preset: "custom-audio", customUrl: e.target.value }, false)
                    }
                    placeholder={
                      currentMusic.customUrl?.startsWith("data:")
                        ? "Uploaded audio clip active (or paste YouTube / MP3 URL)"
                        : "https://youtu.be/... or https://.../song.mp3"
                    }
                    className="w-full rounded-lg border px-3 py-2 text-xs"
                    style={inputStyle}
                  />

                  {/* Live URL Detection Badge */}
                  {currentMusic.customUrl && !currentMusic.customUrl.startsWith("data:") ? (
                    <p
                      className="text-[11px] font-medium"
                      style={{
                        color:
                          currentMusic.preset === "custom-audio"
                            ? "var(--sage-on-light)"
                            : "var(--sage)",
                      }}
                    >
                      Detected: {resolveCustomAudio(currentMusic.customUrl).label}
                    </p>
                  ) : null}

                  {resolveCustomAudio(currentMusic.customUrl).type === "youtube" ? (
                    <p className="text-[11px] leading-relaxed" style={{ color: "var(--rose-on-light)" }}>
                      Some iPhones block autoplay from hidden YouTube players. Use a direct MP3/audio URL for reliable automatic playback.
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2">
                    {onPlayMusic && currentMusic.customUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          const nextMusic = { ...currentMusic, preset: "custom-audio" };
                          updateMusic({ preset: "custom-audio" }, false);
                          onPlayMusic(nextMusic);
                        }}
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-white shadow-xs cursor-pointer"
                        style={{ backgroundColor: "var(--rose-strong)" }}
                      >
                        ▶ Play Link
                      </button>
                    ) : null}

                    <label
                      className="inline-flex cursor-pointer items-center rounded-full border px-3 py-1.5 text-xs font-medium"
                      style={{
                        borderColor: "var(--gold)",
                        backgroundColor: "#FFFDF8",
                        color: "var(--ink-on-light)",
                      }}
                    >
                      Upload Audio Clip
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="sr-only"
                      />
                    </label>

                    {currentMusic.customUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          updateMusic({ preset: "happy-birthday", customUrl: "" });
                          setAudioNote("");
                        }}
                        className="rounded-full border px-2.5 py-1 text-[11px] cursor-pointer"
                        style={{
                          borderColor: "var(--border-paper)",
                          color:
                            currentMusic.preset === "custom-audio"
                              ? "var(--muted-on-light)"
                              : "var(--muted)",
                        }}
                      >
                        Clear Audio
                      </button>
                    ) : null}
                  </div>

                  {musicError ? (
                    <p
                      className="text-[11px] leading-relaxed font-medium"
                      style={{ color: "var(--rose-on-light)" }}
                    >
                      {musicError}
                    </p>
                  ) : null}

                  {audioNote ? (
                    <p
                      className="text-[11px] leading-relaxed"
                      style={{
                        color:
                          currentMusic.preset === "custom-audio"
                            ? "var(--sage-on-light)"
                            : "var(--sage)",
                      }}
                    >
                      {audioNote}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "gifts" ? (
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Hanging Notes
                  </p>
                  {(config.hangingNotes || []).length < 6 ? (
                    <button
                      type="button"
                      onClick={addHangingNote}
                      className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                      style={{
                        borderColor: "var(--gold)",
                        backgroundColor: "#FFFDF8",
                        color: "var(--ink-on-light)",
                      }}
                    >
                      + Add
                    </button>
                  ) : null}
                </div>
                {(config.hangingNotes || []).map((note, idx) => (
                  <div
                    key={note.id || idx}
                    className="rounded-xl border p-3 space-y-2"
                    style={{ borderColor: "var(--border-paper)", backgroundColor: "var(--paper-2)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>
                        Note #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeHangingNote(idx)}
                        className="text-[11px] underline cursor-pointer"
                        style={{ color: "var(--rose)" }}
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={note.title}
                      onChange={(e) => updateHangingNote(idx, "title", e.target.value)}
                      placeholder="Note title"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                    <textarea
                      rows={2}
                      value={note.body}
                      onChange={(e) => updateHangingNote(idx, "body", e.target.value)}
                      placeholder="Wish message..."
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-3" style={{ borderColor: "var(--border-paper)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Peel-to-Reveal Gift Tickets
                  </p>
                  {(config.giftTickets || []).length < 6 ? (
                    <button
                      type="button"
                      onClick={addGiftTicket}
                      className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                      style={{
                        borderColor: "var(--gold)",
                        backgroundColor: "#FFFDF8",
                        color: "var(--ink-on-light)",
                      }}
                    >
                      + Add
                    </button>
                  ) : null}
                </div>
                {(config.giftTickets || []).map((ticket, idx) => (
                  <div
                    key={ticket.id || idx}
                    className="rounded-xl border p-3 space-y-2"
                    style={{ borderColor: "var(--border-paper)", backgroundColor: "var(--paper-2)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>
                        Ticket #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeGiftTicket(idx)}
                        className="text-[11px] underline cursor-pointer"
                        style={{ color: "var(--rose)" }}
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ticket.title}
                      onChange={(e) => updateGiftTicket(idx, "title", e.target.value)}
                      placeholder="Gift title"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={ticket.subtitle}
                      onChange={(e) => updateGiftTicket(idx, "subtitle", e.target.value)}
                      placeholder="Gift subtitle / note"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Share Actions */}
        <div
          className="border-t p-4 space-y-2.5"
          style={{ borderColor: "var(--border-paper)" }}
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isCreatingShareLink}
              onClick={() => handleNativeOrWhatsAppShare("whatsapp")}
              className="min-h-[42px] rounded-full py-2 text-xs font-medium text-white shadow-xs cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: "var(--sage-strong)" }}
            >
              {isCreatingShareLink ? "Creating link..." : "Share on WhatsApp"}
            </button>
            <button
              type="button"
              disabled={isCreatingShareLink}
              onClick={() => handleNativeOrWhatsAppShare("native")}
              className="min-h-[42px] rounded-full py-2 text-xs font-medium text-white shadow-xs cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: "var(--rose-strong)" }}
            >
              {isCreatingShareLink ? "Creating link..." : "Share / Send Card"}
            </button>
          </div>

          <button
            type="button"
            disabled={isCreatingShareLink}
            onClick={handleCopyShareUrl}
            className="min-h-[40px] w-full rounded-full border py-2 text-xs font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              borderColor: "var(--gold)",
              backgroundColor: "#FFFDF8",
              color: "var(--ink-on-light)",
            }}
          >
            {isCreatingShareLink
              ? "Creating link..."
              : copiedLink
              ? "Mobile Card Link Copied!"
              : "Copy Shareable Card Link"}
          </button>

          {manualShareUrl ? (
            <input
              type="url"
              aria-label="Share link to copy manually"
              readOnly
              value={manualShareUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="w-full rounded-lg border px-3 py-2 text-[10px]"
              style={inputStyle}
            />
          ) : null}

          <details
            className="rounded-xl border p-3"
            style={{ borderColor: "var(--border-paper)", backgroundColor: "var(--paper-2)" }}
          >
            <summary className="cursor-pointer text-xs font-medium" style={{ color: "var(--ink)" }}>
              Saved share links ({savedLinks.length})
            </summary>
            <p className="mt-2 text-[10px] leading-relaxed" style={{ color: "var(--muted)" }}>
              Saved in this browser only. Removing a link here does not disable copies already shared.
            </p>
            {savedLinks.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {savedLinks.map((link) => {
                  let safeUrl = "";
                  try {
                    const parsedUrl = new URL(link.url, window.location.origin);
                    if (allowedShareOrigins.has(parsedUrl.origin)) safeUrl = parsedUrl.href;
                  } catch {
                    safeUrl = "";
                  }
                  if (!safeUrl) return null;

                  return (
                    <li
                      key={link.id}
                      className="flex items-center justify-between gap-2 rounded-lg border p-2"
                      style={{ borderColor: "var(--border-paper)", backgroundColor: "#FFFDF8" }}
                    >
                      <div className="min-w-0">
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block truncate text-[11px] font-medium underline"
                          style={{ color: "var(--ink-on-light)" }}
                        >
                          {link.recipientName || "Birthday card"} · {new Date(link.createdAt).toLocaleDateString()}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSavedShareLink(link.id)}
                        className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer"
                        style={{
                          borderColor: "var(--border-paper)",
                          color: "var(--rose-on-light)",
                        }}
                      >
                        Delete
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
                Links you create will appear here.
              </p>
            )}
          </details>

          {shareLinkError ? (
            <p role="alert" className="text-center text-[11px]" style={{ color: "var(--rose-on-light)" }}>
              {shareLinkError}
            </p>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="rounded-full border py-2 text-xs font-medium cursor-pointer"
              style={{ borderColor: "var(--border-paper)", color: "var(--muted)" }}
            >
              {copiedJson ? "JSON Copied!" : "Copy Config JSON"}
            </button>
            <button
              type="button"
              onClick={() => onChangeConfig(DEFAULT_BIRTHDAY_CONFIG)}
              className="rounded-full border py-2 text-xs font-medium cursor-pointer"
              style={{ borderColor: "var(--border-paper)", color: "var(--muted)" }}
            >
              Reset Defaults
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
