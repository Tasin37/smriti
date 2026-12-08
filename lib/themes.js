/**
 * Heritage & alternate curated palettes mapped to the phone-card CSS variables.
 */
export const THEMES = {
  heritage: {
    id: "heritage",
    name: "Heritage Parchment",
    swatch: ["#F6EDDC", "#4A1020", "#A8823A", "#8E1F33"],
    isDark: false,
    vars: {
      "--paper": "#f6eddc",
      "--paper-2": "#efe3cd",
      "--ink": "#4a1020",
      "--ink-2": "#6e2433",
      "--muted": "#6b4c44",
      "--gold": "#a8823a",
      "--rose": "#8e1f33",
      "--sage": "#5c7159",
      "--border-paper": "#dfcfb5",
    },
  },
  rosewood: {
    id: "rosewood",
    name: "Rosewood Ivory",
    swatch: ["#FCF3F1", "#4A1828", "#C89B6E", "#B54B62"],
    isDark: false,
    vars: {
      "--paper": "#fcf3f1",
      "--paper-2": "#f4e3df",
      "--ink": "#4a1828",
      "--ink-2": "#743449",
      "--muted": "#7d5d66",
      "--gold": "#b68859",
      "--rose": "#b54b62",
      "--sage": "#677c64",
      "--border-paper": "#e7d0cc",
    },
  },
  botanical: {
    id: "botanical",
    name: "Botanical Cream",
    swatch: ["#F2F5EC", "#1F2B22", "#B59449", "#B85D3B"],
    isDark: false,
    vars: {
      "--paper": "#f2f5ec",
      "--paper-2": "#e4eadc",
      "--ink": "#1f2b22",
      "--ink-2": "#415446",
      "--muted": "#66786a",
      "--gold": "#b59449",
      "--rose": "#b85d3b",
      "--sage": "#536e56",
      "--border-paper": "#d2dec6",
    },
  },
  starlight: {
    id: "starlight",
    name: "Midnight Velvet",
    swatch: ["#171C30", "#F5EFE4", "#E3B86B", "#D96875"],
    isDark: true,
    vars: {
      "--paper": "#171c30",
      "--paper-2": "#212842",
      "--ink": "#f5efe4",
      "--ink-2": "#dfd3be",
      "--muted": "#a89d91",
      "--gold": "#e3b86b",
      "--rose": "#d96875",
      "--sage": "#7da38b",
      "--border-paper": "#354066",
    },
  },
};

export function getTheme(themeId) {
  return THEMES[themeId] || THEMES.heritage;
}
