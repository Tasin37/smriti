const createStationery = (accent, tint, softTint) => ({
  background: `linear-gradient(145deg, color-mix(in srgb, ${accent} ${tint}%, var(--section-paper)), color-mix(in srgb, ${accent} ${softTint}%, var(--section-paper-2)))`,
  border: `color-mix(in srgb, ${accent} 40%, var(--section-paper))`,
  flap: `color-mix(in srgb, ${accent} 19%, var(--section-paper))`,
});

export const STATIONERY_PALETTE = [
  createStationery("var(--rose)", 15, 8),
  createStationery("var(--sage)", 15, 8),
  createStationery("var(--gold)", 19, 10),
  createStationery("var(--ink-2)", 10, 5),
];
