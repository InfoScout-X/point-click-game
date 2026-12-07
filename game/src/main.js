// The Lamplighter's Last Night — the loop, input, dialogue and screens.
// A complete point and click game: click the room, talk to Mira, hold an
// inventory object and use it on a hotspot, light the lantern before dawn.

import { VIEW, DIALOGUE, INVENTORY as INV, PALETTE as P } from './config.js';
import { freshState, STAGES, INTRO_LINES, miraLine, examineHotspot, useItemOn, applyOutcome, objectiveLine } from './story.js';
import { drawRoom, drawHotspotGlint } from './scene.js';
import { HOTSPOTS, hotspotAt, glintHotspots } from './hotspots.js';
import { drawInventory, inventorySlotAt } from './inventory.js';
import { ensureAudio, playClick, playPage, playKey, playUnlock, playWin, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const probeEl = document.getElementById('probe');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = {
  screen: 'title', // title | play | won
  state: freshState(),
  mouse: { x: -100, y: -100 },
  hover: null,
  time: 0,
};

function say(speaker, text) {
  game.state.dialogueShown = { speaker, text };
  statusEl.textContent = speaker + ': ' + text;
}
game.say = say;

function queueDialogue(lines) {
  game.state.dialogue = [...lines];
  advanceDialogue();
}

function advanceDialogue() {
  const next = game.state.dialogue.shift();
  if (next) say(next.speaker, next.text);
  return !!next;
}

function startGame() {
  game.state = freshState();
  game.state.startedAt = Date.now();
  game.screen = 'play';
  queueDialogue(INTRO_LINES);
  playClick();
  updateProbe();
}

function restart() {
  game.state = freshState();
  game.state.startedAt = Date.now();
  game.screen = 'play';
  say('Mira', 'Again, from the top. The lamp is out, and the ships are waiting.');
  updateProbe();
}

function toSceneCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function handleHotspotClick(hotspot) {
  const state = game.state;
  state.clicks++;
  let text;
  let sound = playClick;
  if (state.selectedItem) {
    const outcome = useItemOn(state.selectedItem, hotspot.id, state);
    text = applyOutcome(outcome, state);
    state.selectedItem = null;
    if (outcome.light) sound = playWin;
    else if (outcome.openChest) sound = playUnlock;
  } else {
    const outcome = examineHotspot(hotspot.id, state);
    text = applyOutcome(outcome, state);
    if (outcome.give === 'page') sound = playPage;
    else if (outcome.give === 'key') sound = playKey;
    else if (outcome.openChest) sound = playUnlock;
    else if (outcome.light) sound = playWin;
    if (hotspot.id === 'mira') state.miraMet = true;
    if (hotspot.id === 'cat') state.catPetted = true;
  }
  say(hotspot.id === 'mira' ? 'Mira' : 'You', text);
  sound();
  if (state.stage === STAGES.LIT && game.screen === 'play') {
    game.screen = 'won';
    playWin();
  }
  updateProbe();
}

function updateProbe() {
  const s = game.state;
  probeEl.textContent = [
    'screen=' + game.screen,
    'stage=' + s.stage,
    'inventory=' + s.inventory.join(','),
    'chestOpen=' + s.chestOpen,
    'lanternLit=' + s.lanternLit,
    'clicks=' + s.clicks,
  ].join(' ');
}

canvas.addEventListener('mousemove', (event) => {
  const p = toSceneCoords(event);
  game.mouse = p;
  game.hover = p.y < 560 ? hotspotAt(p.x, p.y) : null;
  canvas.style.cursor = game.hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  ensureAudio();
  const p = toSceneCoords(event);
  if (game.screen === 'title') {
    startGame();
    return;
  }
  if (game.screen === 'won') {
    restart();
    return;
  }
  // inventory strip: pick an item up or put it down
  const slot = inventorySlotAt(game.state, p.x, p.y);
  if (slot) {
    if (slot.item) {
      game.state.selectedItem = game.state.selectedItem === slot.item ? null : slot.item;
      playClick();
    }
    return;
  }
  // hotspots answer first: the dialogue bar never blocks the room
  const hotspot = hotspotAt(p.x, p.y);
  if (hotspot) {
    handleHotspotClick(hotspot);
    return;
  }
  // dialogue bar: click to hear the next queued line
  if (p.x >= DIALOGUE.x && p.x <= DIALOGUE.x + DIALOGUE.width && p.y >= DIALOGUE.y && p.y <= DIALOGUE.y + DIALOGUE.height) {
    if (!advanceDialogue()) playClick();
  }
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  game.state.selectedItem = null;
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (game.screen === 'title') startGame();
    else if (game.screen === 'won') restart();
    else advanceDialogue();
  }
  if (event.key === 'r' || event.key === 'R') restart();
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    say('You', muted ? 'Sound off.' : 'Sound on.');
  }
  if (event.key >= '1' && event.key <= '6') {
    const item = game.state.inventory[Number(event.key) - 1];
    if (item) {
      game.state.selectedItem = game.state.selectedItem === item ? null : item;
      playClick();
    }
  }
  // Tab cycles the hotspots; Enter on a focused one is handled above via click.
  if (event.key === 'Tab') {
    event.preventDefault();
    const list = HOTSPOTS;
    const idx = game.hover ? list.indexOf(game.hover) : -1;
    const next = list[(idx + 1) % list.length];
    game.hover = next;
    const s = next.shape;
    game.mouse = { x: s.cx ?? s.x, y: s.cy ?? s.y };
  }
});

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogue() {
  const d = game.state.dialogueShown;
  if (!d) return;
  ctx.fillStyle = 'rgba(24, 18, 10, 0.88)';
  roundRectPath(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.fill();
  ctx.strokeStyle = P.parchmentEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = P.glow;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(d.speaker, DIALOGUE.x + 24, DIALOGUE.y + 28);
  ctx.fillStyle = P.parchment;
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(d.text, DIALOGUE.width - 48);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, DIALOGUE.x + 24, DIALOGUE.y + 56 + i * 26);
  });
  if (game.state.dialogue.length > 0) {
    ctx.fillStyle = P.brassLight;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('click to continue ▸', DIALOGUE.x + DIALOGUE.width - 140, DIALOGUE.y + DIALOGUE.height - 12);
  }
}

function drawTopBar() {
  ctx.fillStyle = 'rgba(16, 22, 30, 0.72)';
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('The Lamplighter’s Last Night', 24, 29);
  ctx.fillStyle = '#c9b98a';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objectiveLine(game.state), 1256, 29);
  ctx.textAlign = 'left';
}

function drawCursorLabel() {
  if (!game.hover || game.screen !== 'play') return;
  const verb = game.hover.verb(game.state, game.state.selectedItem);
  const label = game.state.selectedItem
    ? 'Use ' + game.state.selectedItem + ' — ' + verb
    : verb + ' ' + game.hover.name;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(game.mouse.x + 18, 8), 1280 - w - 8);
  const ly = Math.min(Math.max(game.mouse.y - 34, 52), 600);
  ctx.fillStyle = 'rgba(20, 16, 10, 0.9)';
  roundRectPath(lx, ly, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, lx + 10, ly + 18);
}

function drawTitle() {
  ctx.fillStyle = P.night;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#f2e6c4';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lamplighter’s', 640, 300);
  ctx.fillText('Last Night', 640, 372);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#d8c9a0';
  ctx.fillText('A point-and-click mystery in one small cottage, on the last night before dawn.', 640, 424);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#e8ddc8';
  ctx.fillText('Click the room. Talk to Mira. Light the lantern before the ships are lost.', 640, 470);
  const pulse = 0.6 + 0.4 * Math.sin(game.time / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 536);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawWon() {
  const dawn = ctx.createLinearGradient(0, 0, 0, 800);
  dawn.addColorStop(0, 'rgba(247, 200, 115, 0.78)');
  dawn.addColorStop(1, 'rgba(120, 90, 50, 0.72)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#241608';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', 640, 300);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam sweeps the sea. Out in the dark, a ship turns for home.', 640, 352);
  const seconds = game.state.wonAt && game.state.startedAt
    ? Math.round((game.state.wonAt - game.state.startedAt) / 1000)
    : 0;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Lit in ' + seconds + ' seconds, in ' + game.state.clicks + ' clicks.', 640, 404);
  ctx.fillText('Mira: "Look at it burn. You did it, lamplighter."', 640, 442);
  const pulse = 0.6 + 0.4 * Math.sin(game.time / 400);
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 530);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function frame(now) {
  game.time = now;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, game.state, now);
  if (game.screen === 'play') {
    // glints on the three puzzle hotspots, then the hovered one on top
    for (const h of glintHotspots()) {
      drawHotspotGlint(ctx, h.shape, now, null);
    }
    if (game.hover) drawHotspotGlint(ctx, game.hover.shape, now, null);
    drawTopBar();
    drawDialogue();
    drawInventory(ctx, game.state, now);
    drawCursorLabel();
  } else if (game.screen === 'title') {
    drawTitle();
    drawTopBar();
    drawDialogue();
  } else if (game.screen === 'won') {
    drawWon();
    drawTopBar();
    drawInventory(ctx, game.state, now);
  }
  requestAnimationFrame(frame);
}

// Staging for screenshots: ?shot=start|play|end
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(game, shot);
  if (shot === 'start') game.state.dialogueShown = { speaker: 'Mira', text: 'The lamp went out at midnight, and the ships are out there in the dark.' };
}
updateProbe();
requestAnimationFrame((now) => {
  frame(now);
  if (shot) window.__shotReady = true;
});
