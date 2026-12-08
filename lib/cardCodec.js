import { DEFAULT_BIRTHDAY_CONFIG } from "@/data/birthdayConfig";

function buildDiffPayload(config, base = DEFAULT_BIRTHDAY_CONFIG) {
  const diff = {};
  for (const key of Object.keys(config)) {
    const val = config[key];
    const baseVal = base[key];
    if (
      val &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      baseVal &&
      typeof baseVal === "object" &&
      !Array.isArray(baseVal)
    ) {
      const nested = buildDiffPayload(val, baseVal);
      if (Object.keys(nested).length > 0) {
        diff[key] = nested;
      }
    } else if (JSON.stringify(val) !== JSON.stringify(baseVal)) {
      diff[key] = val;
    }
  }
  return diff;
}

export function encodeCardConfig(config) {
  const payload = buildDiffPayload(config);
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeCardConfig(encoded) {
  if (!encoded || typeof encoded !== "string") {
    return DEFAULT_BIRTHDAY_CONFIG;
  }

  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    return mergeCardConfig(DEFAULT_BIRTHDAY_CONFIG, parsed);
  } catch {
    return DEFAULT_BIRTHDAY_CONFIG;
  }
}

export function mergeCardConfig(base, override) {
  if (!override || typeof override !== "object") {
    return base;
  }

  return {
    ...base,
    ...override,
    cover: {
      ...base.cover,
      ...(override.cover || {}),
    },
    music: {
      ...base.music,
      ...(override.music || {}),
    },
    candleStage: {
      ...base.candleStage,
      ...(override.candleStage || {}),
    },
    letter: {
      ...base.letter,
      ...(override.letter || {}),
      paragraphs: Array.isArray(override.letter?.paragraphs)
        ? override.letter.paragraphs
        : base.letter.paragraphs,
    },
    endNote: {
      ...base.endNote,
      ...(override.endNote || {}),
    },
    polaroids: Array.isArray(override.polaroids) ? override.polaroids : base.polaroids,
    openWhenEnvelopes: Array.isArray(override.openWhenEnvelopes)
      ? override.openWhenEnvelopes
      : base.openWhenEnvelopes,
    hangingNotes: Array.isArray(override.hangingNotes) ? override.hangingNotes : base.hangingNotes,
    giftTickets: Array.isArray(override.giftTickets) ? override.giftTickets : base.giftTickets,
    initialWishes: Array.isArray(override.initialWishes) ? override.initialWishes : base.initialWishes,
  };
}
