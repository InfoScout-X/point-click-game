// The Lamplighter's Last Night — the painted room.
// Everything is drawn in code on one canvas: a dusk cottage interior with a
// window on the black sea, a desk with the logbook, the sea-chest, the brass
// lantern, and Mira waiting by the window. No image files, no network.

import { PALETTE as P, LAYOUT as L, SCENE_BOTTOM } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function planks(ctx, x, y, w, h, base, dark, light) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rows = 5;
  for (let i = 0; i < rows; i++) {
    const py = y + (h / rows) * i;
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(x, py, w, h / rows - 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark;
    ctx.fillRect(x, py + h / rows - 2, w, 2);
  }
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  g.addColorStop(0, P.wallTop);
  g.addColorStop(1, P.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);
  // wainscot
  ctx.fillStyle = P.wainscot;
  ctx.fillRect(0, 400, 1280, 70);
  ctx.fillStyle = P.wainscotEdge;
  ctx.fillRect(0, 400, 1280, 8);
  for (let x = 0; x < 1280; x += 96) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 408, 3, 62);
  }
  // floor
  planks(ctx, 0, 470, 1280, 90, P.floor, P.floorDark, P.floorLight);
}

function drawChart(ctx) {
  const c = L.chart;
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(c.x - 6, c.y - 6, c.w + 12, c.h + 12);
  ctx.fillStyle = P.page;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(c.x + 14, c.y + 100);
  ctx.quadraticCurveTo(c.x + 90, c.y + 30, c.x + 166, c.y + 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(c.x + 30, c.y + 90);
  ctx.lineTo(c.x + 120, c.y + 40);
  ctx.stroke();
  ctx.fillStyle = '#5d3f26';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('THE COAST', c.x + 52, c.y + 24);
  ctx.fillStyle = P.miraScarf;
  ctx.beginPath();
  ctx.arc(c.x + 140, c.y + 52, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3f26';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('LIGHTHOUSE', c.x + 96, c.y + 116);
}

function drawWindow(ctx, time, lit) {
  const w = L.window;
  // night sky and sea
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // stars
  ctx.fillStyle = 'rgba(240,235,210,0.9)';
  const stars = [[30, 26], [80, 60], [140, 30], [200, 70], [60, 110], [170, 110], [220, 30], [110, 90]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(time / 900 + sx));
    ctx.fillRect(w.x + sx, w.y + sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = P.moon;
  ellipse(ctx, w.x + 196, w.y + 52, 26, 26);
  ctx.fill();
  ctx.fillStyle = P.skyTop;
  ellipse(ctx, w.x + 188, w.y + 46, 22, 22);
  ctx.fill();
  // sea
  ctx.fillStyle = P.sea;
  ctx.fillRect(w.x, w.y + 190, w.w, w.h - 190);
  ctx.strokeStyle = 'rgba(220,230,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(w.x + 20 + i * 30, w.y + 210 + i * 18);
    ctx.quadraticCurveTo(w.x + 70 + i * 30, w.y + 204 + i * 18, w.x + 120 + i * 30, w.y + 210 + i * 18);
    ctx.stroke();
  }
  // a ship waiting for the light
  ctx.fillStyle = '#0a1420';
  ctx.beginPath();
  ctx.moveTo(w.x + 60, w.y + 216);
  ctx.lineTo(w.x + 110, w.y + 216);
  ctx.lineTo(w.x + 100, w.y + 228);
  ctx.lineTo(w.x + 70, w.y + 228);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(w.x + 82, w.y + 196, 3, 20);
  // frame and crossbars
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(w.x, w.y, w.w, w.h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y);
  ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 2);
  ctx.lineTo(w.x + w.w, w.y + w.h / 2);
  ctx.stroke();
  // rain streaks on the glass
  ctx.strokeStyle = 'rgba(200,220,240,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const rx = w.x + 14 + ((i * 53) % (w.w - 28));
    const ry = w.y + 10 + ((i * 97) % (w.h - 40));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 16);
    ctx.stroke();
  }
  // brass key on its nail, until taken
  if (!lit) { /* key drawn by caller when present */ }
}

function drawKeyOnNail(ctx, visible) {
  if (!visible) return;
  const n = L.keyNail;
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brassLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(n.x, n.y + 22, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(n.x, n.y + 31);
  ctx.lineTo(n.x, n.y + 52);
  ctx.moveTo(n.x, n.y + 44);
  ctx.lineTo(n.x + 8, n.y + 44);
  ctx.moveTo(n.x, n.y + 52);
  ctx.lineTo(n.x + 8, n.y + 52);
  ctx.stroke();
}

function drawDesk(ctx, logbookOpen) {
  const d = L.desk;
  ctx.fillStyle = P.wood;
  ctx.fillRect(d.x, d.y, d.w, 46);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(d.x, d.y, d.w, 6);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(d.x + 14, d.y + 46, 18, 104);
  ctx.fillRect(d.x + d.w - 32, d.y + 46, 18, 104);
  // open logbook
  const b = L.logbook;
  ctx.fillStyle = '#7a2e2e';
  roundRect(ctx, b.x - 6, b.y - 4, b.w + 12, b.h + 10, 6);
  ctx.fill();
  ctx.fillStyle = P.page;
  roundRect(ctx, b.x, b.y, b.w / 2 - 2, b.h, 4);
  ctx.fill();
  roundRect(ctx, b.x + b.w / 2 + 2, b.y, b.w / 2 - 2, b.h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + 12, b.y + 14 + i * 10);
    ctx.lineTo(b.x + b.w / 2 - 12, b.y + 14 + i * 10);
    ctx.moveTo(b.x + b.w / 2 + 12, b.y + 14 + i * 10);
    ctx.lineTo(b.x + b.w - 12, b.y + 14 + i * 10);
    ctx.stroke();
  }
  if (!logbookOpen) {
    ctx.fillStyle = 'rgba(233,220,189,0.9)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('keeper’s log', b.x + 58, b.y + 30);
  }
  // inkwell and candle
  ctx.fillStyle = '#1c1c22';
  ellipse(ctx, b.x + b.w + 42, b.y + 34, 12, 9);
  ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(b.x + b.w + 78, b.y + 6, 8, 34);
  ctx.fillStyle = '#f7c873';
  ellipse(ctx, b.x + b.w + 82, b.y + 2, 4, 7);
  ctx.fill();
}

function drawChest(ctx, open, time) {
  const c = L.chest;
  ctx.fillStyle = P.woodDark;
  roundRect(ctx, c.x - 8, c.y + c.h - 18, c.w + 16, 22, 6);
  ctx.fill();
  ctx.fillStyle = P.wood;
  roundRect(ctx, c.x, c.y, c.w, c.h, 10);
  ctx.fill();
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(c.x, c.y + 40, c.w, 5);
  ctx.fillRect(c.x, c.y + 84, c.w, 5);
  // brass bands
  ctx.fillStyle = P.brass;
  ctx.fillRect(c.x + 26, c.y, 12, c.h);
  ctx.fillRect(c.x + c.w - 38, c.y, 12, c.h);
  if (open) {
    // lid thrown back
    ctx.fillStyle = P.woodDark;
    ctx.save();
    ctx.translate(c.x + 20, c.y + 6);
    ctx.rotate(-0.5);
    roundRect(ctx, -14, -46, c.w * 0.7, 40, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#0d0a06';
    ctx.fillRect(c.x + 16, c.y + 8, c.w - 32, 26);
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('oilcloth — empty now', c.x + 44, c.y + 58);
  } else {
    // padlock
    ctx.fillStyle = P.brassDark;
    roundRect(ctx, c.x + c.w / 2 - 16, c.y + 52, 32, 30, 5);
    ctx.fill();
    ctx.strokeStyle = P.brassLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(c.x + c.w / 2, c.y + 52, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#241608';
    ellipse(ctx, c.x + c.w / 2, c.y + 66, 3, 5);
    ctx.fill();
  }
}

function drawLanternTable(ctx, lit, time) {
  const t = L.lanternTable;
  ctx.fillStyle = P.wood;
  ctx.fillRect(t.x, t.y, t.w, 16);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(t.x + 16, t.y + 16, 14, 124);
  ctx.fillRect(t.x + t.w - 30, t.y + 16, 14, 124);
  // brass lantern
  const ln = L.lantern;
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(time / 130) * Math.sin(time / 47);
    const glow = ctx.createRadialGradient(ln.x + 32, ln.y + 52, 8, ln.x + 32, ln.y + 52, 190 * flicker);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(ln.x - 170, ln.y - 150, 420, 380);
  }
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(ln.x + 8, ln.y, 48, 10);
  ctx.fillStyle = P.brass;
  ctx.fillRect(ln.x + 4, ln.y + 10, 56, 76);
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fb2bd';
  ctx.fillRect(ln.x + 12, ln.y + 18, 40, 60);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(ln.x + 12, ln.y + 18, 40, 60);
  ctx.beginPath();
  ctx.moveTo(ln.x + 12, ln.y + 38);
  ctx.lineTo(ln.x + 52, ln.y + 38);
  ctx.moveTo(ln.x + 12, ln.y + 58);
  ctx.lineTo(ln.x + 52, ln.y + 58);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(ln.x + 8, ln.y + 86, 48, 8);
  ctx.fillRect(ln.x + 28, ln.y + 94, 8, 10);
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, ln.x + 32, ln.y + 48, 7, 13);
    ctx.fill();
    ctx.fillStyle = '#ffdf6b';
    ellipse(ctx, ln.x + 32, ln.y + 52, 4, 8);
    ctx.fill();
  }
}

function drawMira(ctx, time) {
  const m = L.mira;
  const sway = Math.sin(time / 1100) * 2;
  ctx.save();
  ctx.translate(m.x + sway, m.y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 392, 46, 10);
  ctx.fill();
  // dress
  ctx.fillStyle = P.miraDress;
  ctx.beginPath();
  ctx.moveTo(-34, 392);
  ctx.quadraticCurveTo(-40, 240, -18, 168);
  ctx.lineTo(18, 168);
  ctx.quadraticCurveTo(40, 240, 34, 392);
  ctx.closePath();
  ctx.fill();
  // apron
  ctx.fillStyle = P.miraApron;
  ctx.beginPath();
  ctx.moveTo(-22, 200);
  ctx.lineTo(22, 200);
  ctx.lineTo(28, 380);
  ctx.lineTo(-28, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-20, 220, 40, 140);
  // arms folded, waiting
  ctx.strokeStyle = P.miraDress;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 190);
  ctx.quadraticCurveTo(-26, 250, -6, 262);
  ctx.moveTo(16, 190);
  ctx.quadraticCurveTo(26, 250, 6, 262);
  ctx.stroke();
  ctx.fillStyle = P.miraSkin;
  ellipse(ctx, -4, 264, 7, 7);
  ctx.fill();
  ellipse(ctx, 4, 264, 7, 7);
  ctx.fill();
  // head, hair bun, red scarf
  ctx.fillStyle = P.miraSkin;
  ellipse(ctx, 0, 138, 24, 28);
  ctx.fill();
  ctx.fillStyle = P.miraHair;
  ellipse(ctx, 0, 116, 25, 18);
  ctx.fill();
  ellipse(ctx, 0, 96, 10, 10);
  ctx.fill();
  ctx.fillStyle = P.miraScarf;
  ctx.beginPath();
  ctx.moveTo(-24, 158);
  ctx.quadraticCurveTo(0, 176, 24, 158);
  ctx.lineTo(18, 176);
  ctx.quadraticCurveTo(0, 190, -18, 176);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 172);
  ctx.quadraticCurveTo(34, 200, 26, 232);
  ctx.lineTo(16, 228);
  ctx.quadraticCurveTo(22, 200, 8, 178);
  ctx.closePath();
  ctx.fill();
  // eyes, looking toward the window
  ctx.fillStyle = '#241608';
  ellipse(ctx, 8, 136, 2.4, 3.4);
  ctx.fill();
  ellipse(ctx, -8, 136, 2.4, 3.4);
  ctx.fill();
  ctx.restore();
}

function drawRugAndCat(ctx, time) {
  const r = L.rug;
  ctx.fillStyle = P.rug;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = P.rugEdge;
  ctx.lineWidth = 3;
  ctx.strokeRect(r.x + 8, r.y + 6, r.w - 16, r.h - 12);
  ctx.fillStyle = P.rugGold;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 60 + i * 76, r.y + 20);
    ctx.lineTo(r.x + 70 + i * 76, r.y + 11);
    ctx.lineTo(r.x + 80 + i * 76, r.y + 20);
    ctx.lineTo(r.x + 70 + i * 76, r.y + 29);
    ctx.closePath();
    ctx.fill();
  }
  // sleeping tabby
  const c = L.cat;
  const breathe = Math.sin(time / 700) * 1.5;
  ctx.fillStyle = '#8a6a45';
  ellipse(ctx, c.x, c.y + breathe, 34, 14);
  ctx.fill();
  ellipse(ctx, c.x - 30, c.y - 4 + breathe, 13, 11);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(c.x - 40, c.y - 12 + breathe);
  ctx.lineTo(c.x - 36, c.y - 22 + breathe);
  ctx.lineTo(c.x - 30, c.y - 12 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(c.x - 28, c.y - 12 + breathe);
  ctx.lineTo(c.x - 24, c.y - 22 + breathe);
  ctx.lineTo(c.x - 18, c.y - 12 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(c.x - 8 + i * 12, c.y - 8 + breathe);
    ctx.lineTo(c.x - 8 + i * 12, c.y + 6 + breathe);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3f26';
  ellipse(ctx, c.x + 30, c.y + 2 + breathe, 10, 5);
  ctx.fill();
}

function drawDust(ctx, time) {
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + time * 0.008 * (1 + (i % 3))) % 1280;
    const y = 100 + ((i * 89) % 300) + Math.sin(time / 1500 + i) * 8;
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(time / 800 + i * 2);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

// A soft pulsing glint over a hotspot, so it reads as clickable at a glance.
export function drawHotspotGlint(ctx, shape, time, label) {
  const pulse = 0.55 + 0.45 * Math.sin(time / 350);
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.4 * pulse;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  if (shape.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(shape.x, shape.y, shape.r + 6 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    roundRect(ctx, shape.x - 6, shape.y - 6, shape.w + 12, shape.h + 12, 10);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.restore();
  if (label) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    const lx = Math.min(Math.max(shape.cx - w / 2, 8), 1280 - w - 8);
    ctx.fillStyle = 'rgba(20, 16, 10, 0.85)';
    roundRect(ctx, lx, shape.cy - 46, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, shape.cy - 29);
    ctx.textAlign = 'left';
  }
}

export function drawRoom(ctx, state, time) {
  drawWall(ctx);
  drawChart(ctx);
  drawWindow(ctx, time, state.lanternLit);
  drawKeyOnNail(ctx, state.stage >= 1 && state.stage < 2 && !state.inventory.includes('key'));
  drawDesk(ctx, state.inventory.includes('page'));
  drawChest(ctx, state.chestOpen, time);
  drawLanternTable(ctx, state.lanternLit, time);
  drawRugAndCat(ctx, time);
  drawMira(ctx, time);
  drawDust(ctx, time);
  // when the lantern burns, warm light washes the room
  if (state.lanternLit) {
    const warm = ctx.createRadialGradient(612, 382, 20, 612, 382, 560);
    warm.addColorStop(0, 'rgba(255, 190, 90, 0.20)');
    warm.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);
  }
}
