// The Lamplighter's Last Night — hotspots: what can be clicked, where it is,
// and what the cursor promises when it rests on it.

import { LAYOUT as L } from './config.js';
import { STAGES } from './story.js';

// Each hotspot: id, name, shape, and the verb the cursor shows.
// Verbs answer at once: the cursor always says what will answer back.
export const HOTSPOTS = [
  {
    id: 'logbook', name: 'Logbook',
    shape: { kind: 'rect', x: L.logbook.x - 10, y: L.logbook.y - 10, w: L.logbook.w + 20, h: L.logbook.h + 20, cx: L.logbook.x + L.logbook.w / 2, cy: L.logbook.y + L.logbook.h / 2 },
    verb: (state) => (state.stage === STAGES.ARRIVAL ? 'Read' : 'Read'),
  },
  {
    id: 'window', name: 'Window',
    shape: { kind: 'rect', x: L.window.x, y: L.window.y, w: L.window.w, h: L.window.h, cx: L.window.x + L.window.w / 2, cy: L.window.y + L.window.h / 2 },
    verb: (state) => (state.stage === STAGES.READ_LOG ? 'Take key' : 'Look'),
  },
  {
    id: 'chest', name: 'Sea-chest',
    shape: { kind: 'rect', x: L.chest.x - 8, y: L.chest.y - 8, w: L.chest.w + 16, h: L.chest.h + 16, cx: L.chest.x + L.chest.w / 2, cy: L.chest.y + L.chest.h / 2 },
    verb: (state, selected) => {
      if (state.chestOpen) return 'Look';
      if (selected === 'key') return 'Unlock';
      return 'Open';
    },
  },
  {
    id: 'lantern', name: 'Brass lantern',
    shape: { kind: 'rect', x: L.lantern.x - 16, y: L.lantern.y - 16, w: L.lantern.w + 32, h: L.lantern.h + 32, cx: L.lantern.x + L.lantern.w / 2, cy: L.lantern.y + L.lantern.h / 2 },
    verb: (state, selected) => {
      if (state.lanternLit) return 'Look';
      if (selected === 'oil') return 'Fill & light';
      return 'Examine';
    },
  },
  {
    id: 'mira', name: 'Mira',
    shape: { kind: 'rect', x: L.mira.x - 48, y: L.mira.y + 96, w: 96, h: 300, cx: L.mira.x, cy: L.mira.y + 200 },
    verb: () => 'Talk',
  },
  {
    id: 'cat', name: 'Old tabby',
    shape: { kind: 'circle', x: L.cat.x, y: L.cat.y, r: 44, cx: L.cat.x, cy: L.cat.y },
    verb: () => 'Pet',
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const s = HOTSPOTS[i].shape;
    if (s.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return HOTSPOTS[i];
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return HOTSPOTS[i];
    }
  }
  return null;
}

// The three puzzle hotspots get a visible glint so the scene reads as
// playable at a glance: logbook, sea-chest, lantern.
export function glintHotspots() {
  return HOTSPOTS.filter((h) => h.id === 'logbook' || h.id === 'chest' || h.id === 'lantern');
}
