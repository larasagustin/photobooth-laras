export const FRAME_THEMES = [
  {
    id: 'pastel-pink',
    name: 'Strawberry Milk',
    bg: '#FFE4EC',
    border: '#FB7185',
    text: '#9F1239',
    accent: '#F43F5E',
    pattern: 'dots',
    dotColor: 'rgba(244, 63, 94, 0.16)',
  },
  {
    id: 'matcha',
    name: 'Matcha Mint',
    bg: '#E8F7EE',
    border: '#34D399',
    text: '#065F46',
    accent: '#10B981',
    pattern: 'dots',
    dotColor: 'rgba(16, 185, 129, 0.16)',
  },
  {
    id: 'sky-cloud',
    name: 'Sky Cloud',
    bg: '#E0F2FE',
    border: '#38BDF8',
    text: '#075985',
    accent: '#0284C7',
    pattern: 'stripes',
    dotColor: 'rgba(2, 132, 199, 0.12)',
  },
  {
    id: 'y2k-retro',
    name: 'Y2K Lavender',
    bg: '#F3E8FF',
    border: '#C084FC',
    text: '#6B21A8',
    accent: '#9333EA',
    pattern: 'checker',
    dotColor: 'rgba(147, 51, 234, 0.12)',
  },
  {
    id: 'polaroid',
    name: 'Classic Cream',
    bg: '#FFFDF7',
    border: '#CBD5E1',
    text: '#0F172A',
    accent: '#334155',
    pattern: 'solid',
    dotColor: 'transparent',
  },
  {
    id: 'midnight',
    name: 'Midnight Star',
    bg: '#0F172A',
    border: '#F472B6',
    text: '#F8FAFC',
    accent: '#F472B6',
    pattern: 'stars',
    dotColor: 'rgba(244, 114, 182, 0.25)',
  },
];

export const FILTERS = [
  { id: 'none', name: 'Natural', css: 'none' },
  {
    id: 'soft-glow',
    name: 'Soft Glow',
    css: 'brightness(1.08) contrast(0.95) saturate(1.12)',
  },
  {
    id: 'film-warm',
    name: 'Film Warm',
    css: 'sepia(0.18) saturate(1.22) brightness(1.04) contrast(1.05)',
  },
  {
    id: 'bw-classic',
    name: 'B&W Classic',
    css: 'grayscale(1) contrast(1.18) brightness(1.04)',
  },
  {
    id: 'vintage',
    name: 'Vintage 90s',
    css: 'sepia(0.36) contrast(1.08) brightness(0.98)',
  },
  {
    id: 'pastel-cool',
    name: 'Pastel Cool',
    css: 'hue-rotate(-8deg) saturate(1.16) brightness(1.06)',
  },
];

export const LAYOUTS = [
  { id: '4-cut', name: '4-Cut Strip', count: 4 },
  { id: '3-cut', name: '3-Cut Strip', count: 3 },
  { id: '2x2', name: '2×2 Cute Grid', count: 4 },
];

export const STICKER_PACKS = [
  { id: 'none', name: 'Polos', emojis: [] },
  { id: 'sparkle', name: 'Sparkles ✨', emojis: ['✨', '⭐', '💫', '🌟'] },
  { id: 'love', name: 'Sweet Love 💖', emojis: ['💖', '🎀', '🌸', '💕'] },
  { id: 'kawaii', name: 'Kawaii 🍓', emojis: ['🍓', '🧸', '🍒', '☁️'] },
  { id: 'y2k', name: 'Y2K Cool 🦋', emojis: ['🦋', '💿', '⚡', '🎧'] },
];
