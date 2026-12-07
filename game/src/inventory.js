// The Lamplighter's Last Night — the inventory strip.
// Two or more objects live here once found; click one to hold it over a
// hotspot, click it again (or right-click) to put it down.

import { ITEMS, INVENTORY as INV } from './config.js';

export function drawItemGlyph(ctx, glyph, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (glyph === 'page') {
    ctx.fillStyle = '#e9dcbd';
    ctx.fillRect(-14, -18, 28, 36);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-14, -18, 28, 36);
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, -8);
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(-8, 8);
    ctx.lineTo(4, 8);
    ctx.stroke();
  } else if (glyph === 'key') {
    ctx.strokeStyle = '#e8c169';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 18);
    ctx.moveTo(0, 10);
    ctx.lineTo(8, 10);
    ctx.moveTo(0, 18);
    ctx.lineTo(8, 18);
    ctx.stroke();
  } else if (glyph === 'flask') {
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(6, -8);
    ctx.lineTo(14, 8);
    ctx.lineTo(14, 16);
    ctx.lineTo(-14, 16);
    ctx.lineTo(-14, 8);
    ctx.lineTo(-6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8d08a';
    ctx.fillRect(-10, 2, 20, 6);
    ctx.fillStyle = '#5d3f26';
    ctx.fillRect(-7, -22, 14, 5);
  }
  ctx.restore();
}

export function inventorySlots(state) {
  const slots = [];
  for (let i = 0; i < 6; i++) {
    slots.push({
      x: INV.x + 150 + i * (INV.slot + INV.gap),
      y: INV.y + 18,
      w: INV.slot,
      h: INV.slot,
      item: state.inventory[i] ?? null,
    });
  }
  return slots;
}

export function inventorySlotAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

export function drawInventory(ctx, state, time) {
  // strip
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INV.y - 4, 1280, 136);
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(0, INV.y - 4, 1280, 4);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', INV.x, INV.y + 44);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#b09a72';
  ctx.fillText(state.selectedItem ? 'Holding: ' + ITEMS[state.selectedItem].name : 'Click an object', INV.x, INV.y + 66);
  ctx.fillText('Mira talks · R restarts', INV.x, INV.y + 88);

  for (const slot of inventorySlots(state)) {
    const selected = slot.item && state.selectedItem === slot.item;
    ctx.fillStyle = selected ? '#5a4020' : '#171008';
    ctx.strokeStyle = selected ? '#ffe9a8' : '#6a5232';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.rect(slot.x, slot.y, slot.w, slot.h);
    ctx.fill();
    ctx.stroke();
    if (slot.item) {
      const item = ITEMS[slot.item];
      drawItemGlyph(ctx, item.glyph, slot.x + slot.w / 2, slot.y + 42, 1.15);
      ctx.fillStyle = '#e8ddc8';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + 84);
      ctx.textAlign = 'left';
    }
  }
}
