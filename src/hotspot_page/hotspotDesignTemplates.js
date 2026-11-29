// hotspotDesignTemplates.js
// Ready-made full-page designs. `style` is the preset id understood by
// HotspotPageStyles (Ruby); everything else is the normal theme/typography/layout.

const DEFAULT_TAGLINE = 'Connect to the internet';

const gf = (families) =>
  `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`;

export const PRESET_CATEGORIES = [
  ['all', 'All'],
  ['seasonal', 'Seasonal'],
  ['hospitality', 'Hotel & Food'],
  ['business', 'Business & Public'],
  ['modern', 'Modern'],
];

export const PAGE_PRESETS = [
  {
    id: 'classic', style: null, category: 'modern',
    label: 'Classic', description: 'The original look: soft glass card on a dark gradient',
    tagline: null,
    theme: { primary: '#38bdf8', secondary: '#a78bfa', accent: '#34d399', button_primary: '#38bdf8', button_secondary: '#a78bfa', background: '#020617', surface: '#0f172a', text: '#e2e8f0', muted: '#64748b' },
    typography: { font_family: 'Plus Jakarta Sans', heading_font: null, google_font_url: null, base_size: 15, heading_size: 24, weight_heading: 700 },
    layout: { card_width: 420, corner_radius: 24 },
  },
  {
    id: 'christmas', style: 'christmas', category: 'seasonal',
    label: 'Christmas', description: 'Falling snow, string lights, candy-cane card and snowy hills',
    tagline: 'Merry Christmas & Happy New Year 🎄',
    theme: { primary: '#e63946', secondary: '#f4c542', accent: '#7bd88f', button_primary: '#c1121f', button_secondary: '#e63946', background: '#0b1f14', surface: '#12301f', text: '#fff8ee', muted: '#a7c4b0' },
    typography: { font_family: 'Nunito', heading_font: 'Mountains of Christmas', google_font_url: gf(['Mountains+of+Christmas:wght@700', 'Nunito:wght@400;600;800']), base_size: 15, heading_size: 30, weight_heading: 700 },
    layout: { card_width: 420, corner_radius: 22 },
  },
  {
    id: 'halloween', style: 'halloween', category: 'seasonal',
    label: 'Halloween', description: 'Full moon, drifting bats and ghosts, purple fog, glowing pumpkin-orange card',
    tagline: 'Happy Halloween! Stay connected 🎃',
    theme: { primary: '#ff7a1a', secondary: '#8b5cf6', accent: '#a3e635', button_primary: '#ff7a1a', button_secondary: '#ff9f43', background: '#0d0a14', surface: '#1a1226', text: '#fff4e6', muted: '#a99bc0' },
    typography: { font_family: 'Nunito', heading_font: 'Creepster', google_font_url: gf(['Creepster', 'Nunito:wght@400;600;800']), base_size: 15, heading_size: 32, weight_heading: 400 },
    layout: { card_width: 420, corner_radius: 20 },
  },
  {
    id: 'hotel', style: 'hotel', category: 'hospitality',
    label: 'Hotel', description: 'Ivory and gold, serif capitals, thin double frame. Quiet luxury',
    tagline: 'Guest Wi-Fi',
    theme: { primary: '#a8843a', secondary: '#c9a24b', accent: '#1f2937', button_primary: '#c9a24b', button_secondary: '#a8843a', background: '#faf7f2', surface: '#ffffff', text: '#1c1917', muted: '#57534e' },
    typography: { font_family: 'Lato', heading_font: 'Playfair Display', google_font_url: gf(['Playfair+Display:wght@600;700', 'Lato:wght@400;700;900']), base_size: 15, heading_size: 22, weight_heading: 600 },
    layout: { card_width: 440, corner_radius: 4 },
  },
  {
    id: 'restaurant', style: 'restaurant', category: 'hospitality',
    label: 'Restaurant', description: 'Red gingham tablecloth, menu-board card, packages listed like a menu',
    tagline: 'Wi-Fi served fresh',
    theme: { primary: '#d9482b', secondary: '#e9b44c', accent: '#6fbf73', button_primary: '#b3321a', button_secondary: '#d9482b', background: '#1a0f0c', surface: '#261612', text: '#fdf3e7', muted: '#c2a48f' },
    typography: { font_family: 'Lato', heading_font: 'Abril Fatface', google_font_url: gf(['Abril+Fatface', 'Lato:wght@400;700;900']), base_size: 15, heading_size: 28, weight_heading: 400 },
    layout: { card_width: 430, corner_radius: 10 },
  },
  {
    id: 'cafe', style: 'cafe', category: 'hospitality',
    label: 'Cafe', description: 'Chalkboard header, paper-textured cream page, dotted menu lines',
    tagline: 'Sip. Surf. Repeat.',
    theme: { primary: '#8b5a2b', secondary: '#c97b3c', accent: '#5b7f4a', button_primary: '#6f4518', button_secondary: '#8b5a2b', background: '#f4ead8', surface: '#fffaf0', text: '#2b1a0e', muted: '#6b5640' },
    typography: { font_family: 'Nunito', heading_font: 'Pacifico', google_font_url: gf(['Pacifico', 'Nunito:wght@400;600;800']), base_size: 15, heading_size: 28, weight_heading: 400 },
    layout: { card_width: 420, corner_radius: 18 },
  },
  {
    id: 'corporate', style: 'corporate', category: 'business',
    label: 'Corporate', description: 'Navy header band, crisp white card, square-ish blue buttons',
    tagline: 'Secure business Wi-Fi',
    theme: { primary: '#1d4ed8', secondary: '#0f766e', accent: '#0ea5e9', button_primary: '#1d4ed8', button_secondary: '#2563eb', background: '#eef2f7', surface: '#ffffff', text: '#0f172a', muted: '#475569' },
    typography: { font_family: 'Inter', heading_font: null, google_font_url: gf(['Inter:wght@400;600;700;800']), base_size: 15, heading_size: 22, weight_heading: 700 },
    layout: { card_width: 440, corner_radius: 14 },
  },
  {
    id: 'government', style: 'government', category: 'business',
    label: 'Government Public Wi-Fi', description: 'Tricolour top bar, big type, 2px outlines, built for accessibility',
    tagline: 'Public Wi-Fi service',
    theme: { primary: '#006b3f', secondary: '#bb0000', accent: '#1d4ed8', button_primary: '#006b3f', button_secondary: '#0b5d3a', background: '#f5f6f8', surface: '#ffffff', text: '#111827', muted: '#4b5563' },
    typography: { font_family: 'Public Sans', heading_font: null, google_font_url: gf(['Public+Sans:wght@400;600;700;800']), base_size: 16, heading_size: 26, weight_heading: 800 },
    layout: { card_width: 460, corner_radius: 8 },
  },
  {
    id: 'neon', style: 'neon', category: 'modern',
    label: 'Neon Grid', description: 'Synthwave sun and perspective grid, glowing outlines and buttons',
    tagline: 'Get online. Stay lit.',
    theme: { primary: '#00f0ff', secondary: '#ff2bd6', accent: '#b6ff00', button_primary: '#00f0ff', button_secondary: '#ff2bd6', background: '#05030f', surface: '#0c0820', text: '#f4f7ff', muted: '#8a86b0' },
    typography: { font_family: 'Space Grotesk', heading_font: 'Orbitron', google_font_url: gf(['Orbitron:wght@700;800', 'Space+Grotesk:wght@400;600;700']), base_size: 15, heading_size: 24, weight_heading: 800 },
    layout: { card_width: 420, corner_radius: 14 },
  },
  {
    id: 'aurora', style: 'aurora', category: 'modern',
    label: 'Aurora Glass', description: 'Slow-moving northern-lights glow behind a frosted glass card, pill buttons',
    tagline: 'Fast, beautiful internet',
    theme: { primary: '#22d3ee', secondary: '#a78bfa', accent: '#34d399', button_primary: '#22d3ee', button_secondary: '#a78bfa', background: '#070b1a', surface: '#0f1630', text: '#f1f5ff', muted: '#94a3c8' },
    typography: { font_family: 'Outfit', heading_font: null, google_font_url: gf(['Outfit:wght@400;600;700;800']), base_size: 15, heading_size: 28, weight_heading: 700 },
    layout: { card_width: 430, corner_radius: 28 },
  },
  {
    id: 'brutalist', style: 'brutalist', category: 'modern',
    label: 'Neo-Brutalist', description: 'Yellow dots, thick black outlines, hard shadows, sticker-style title',
    tagline: 'Wi-Fi. Pay. Surf.',
    theme: { primary: '#ff5c8a', secondary: '#4cc9f0', accent: '#7cff6b', button_primary: '#ff5c8a', button_secondary: '#ffb3c8', background: '#ffe14d', surface: '#ffffff', text: '#000000', muted: '#222222' },
    typography: { font_family: 'Space Grotesk', heading_font: 'Archivo Black', google_font_url: gf(['Archivo+Black', 'Space+Grotesk:wght@400;600;700']), base_size: 15, heading_size: 26, weight_heading: 400 },
    layout: { card_width: 420, corner_radius: 14 },
  },
  {
    id: 'terminal', style: 'terminal', category: 'modern',
    label: 'Terminal', description: 'Green-on-black command line, scanlines, blinking cursor',
    tagline: 'Authenticate to continue',
    theme: { primary: '#39ff14', secondary: '#00d26a', accent: '#ffd400', button_primary: '#39ff14', button_secondary: '#00d26a', background: '#020a04', surface: '#04140a', text: '#b6ffc8', muted: '#6fbf86' },
    typography: { font_family: 'JetBrains Mono', heading_font: null, google_font_url: gf(['JetBrains+Mono:wght@400;700;800']), base_size: 15, heading_size: 22, weight_heading: 800 },
    layout: { card_width: 440, corner_radius: 6 },
  },
  {
    id: 'safari', style: 'safari', category: 'modern',
    label: 'Safari Sunset', description: 'Savannah sunset sky, acacia silhouettes, drifting fireflies',
    tagline: 'Karibu! Get connected',
    theme: { primary: '#ff8c42', secondary: '#ffc15e', accent: '#c4476b', button_primary: '#ff8c42', button_secondary: '#ffc15e', background: '#1b1033', surface: '#1f0f24', text: '#fff3e0', muted: '#d9b8a0' },
    typography: { font_family: 'DM Sans', heading_font: 'Fraunces', google_font_url: gf(['Fraunces:wght@700;800', 'DM+Sans:wght@400;600;700']), base_size: 15, heading_size: 28, weight_heading: 800 },
    layout: { card_width: 430, corner_radius: 24 },
  },
  {
    id: 'bento', style: 'bento', category: 'modern',
    label: 'Bento Light', description: 'Every section is its own soft tile, black pill buttons, dark hero header',
    tagline: 'Pick a plan and get online',
    theme: { primary: '#111827', secondary: '#6366f1', accent: '#10b981', button_primary: '#111827', button_secondary: '#374151', background: '#f3f2ef', surface: '#ffffff', text: '#111827', muted: '#4b5563' },
    typography: { font_family: 'Manrope', heading_font: null, google_font_url: gf(['Manrope:wght@400;600;700;800']), base_size: 15, heading_size: 26, weight_heading: 800 },
    layout: { card_width: 440, corner_radius: 28 },
  },
];

const STOCK_TAGLINES = new Set([DEFAULT_TAGLINE, '', ...PAGE_PRESETS.map((p) => p.tagline).filter(Boolean)]);

// A tagline is "stock" if the admin never wrote their own: empty, the default,
// or one that came from another preset. Only stock taglines get replaced.
export const isStockTagline = (t) => !t || STOCK_TAGLINES.has(t);

// Applies a preset on top of the current design. Logo, network name, support
// details, feature toggles and section order are kept.
export function mergePreset(design, preset) {
  const header = design.header || {};
  return {
    ...design,
    color_scheme: 'custom',
    theme: { ...preset.theme },
    typography: { ...preset.typography },
    layout: { ...preset.layout, section_order: design.layout?.section_order },
    header: {
      ...header,
      tagline: preset.tagline && isStockTagline(header.tagline) ? preset.tagline : header.tagline,
    },
    style: { preset: preset.style },
  };
}