// The Lamplighter's Last Night — tuning, palette and fixed layout.
// One painted room, 1280x800: the scene fills the top, a dialogue bar sits
// over its foot, and the inventory strip runs along the bottom.

export const VIEW = { width: 1280, height: 800 };
export const SCENE_BOTTOM = 560;
export const DIALOGUE = { x: 48, y: 564, width: 1184, height: 96 };
export const INVENTORY = { x: 48, y: 668, width: 1184, height: 132, slot: 96, gap: 14 };

export const PALETTE = {
  wallTop: '#33505f',
  wallBottom: '#1c2f3c',
  wainscot: '#5d4128',
  wainscotEdge: '#7a5a38',
  floor: '#6e4a2c',
  floorDark: '#54371f',
  floorLight: '#8a613c',
  skyTop: '#0d1828',
  skyBottom: '#2c5468',
  moon: '#f2e6c4',
  sea: '#14324a',
  wood: '#5d3f26',
  woodDark: '#412a17',
  woodLight: '#7d5a35',
  brass: '#c9973f',
  brassDark: '#8a6a24',
  brassLight: '#e8c169',
  page: '#e9dcbd',
  pageDark: '#cbb98d',
  parchment: '#efe3c2',
  parchmentEdge: '#a98f5f',
  ink: '#2b2118',
  rug: '#7a2e2e',
  rugEdge: '#a34a3a',
  rugGold: '#c9973f',
  miraDress: '#33526e',
  miraApron: '#e8ddc8',
  miraScarf: '#b03a2e',
  miraHair: '#241608',
  miraSkin: '#e8b98d',
  glow: '#ffb347',
  glowSoft: 'rgba(255, 179, 71, 0.35)',
  night: 'rgba(10, 18, 30, 0.55)',
  dawn: '#f7c873',
};

// Where things stand in the room, in scene coordinates.
export const LAYOUT = {
  window: { x: 946, y: 70, w: 252, h: 240 },
  keyNail: { x: 912, y: 180 },
  desk: { x: 64, y: 400, w: 372, h: 120 },
  logbook: { x: 150, y: 360, w: 190, h: 56 },
  chest: { x: 700, y: 440, w: 220, h: 120 },
  lanternTable: { x: 520, y: 420, w: 180, h: 120 },
  lantern: { x: 580, y: 330, w: 64, h: 104 },
  mira: { x: 452, y: 163 },
  rug: { x: 300, y: 516, w: 380, h: 40 },
  chart: { x: 96, y: 80, w: 180, h: 130 },
  cat: { x: 1010, y: 528 },
};

export const ITEMS = {
  page: { id: 'page', name: 'Torn Page', color: '#e9dcbd', glyph: 'page' },
  key: { id: 'key', name: 'Brass Key', color: '#c9973f', glyph: 'key' },
  oil: { id: 'oil', name: 'Oil Flask', color: '#7fb069', glyph: 'flask' },
};
