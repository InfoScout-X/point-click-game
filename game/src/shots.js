// The Lamplighter's Last Night — screenshot staging (?shot=start|play|end).
// Staging only drives the game to a real state through its own rules; it
// never changes the rules. main.js calls stageShot on load when the query
// asks for it, then sets window.__shotReady once the frame is drawn.

import { applyOutcome, examineHotspot, INTRO_LINES } from './story.js';
import { HOTSPOTS } from './hotspots.js';

function clickThrough(game, id) {
  const outcome = examineHotspot(id, game.state);
  const text = applyOutcome(outcome, game.state);
  game.say('You', text);
  return outcome;
}

export function stageShot(game, name) {
  const state = game.state;
  if (name === 'start') {
    game.screen = 'title';
    game.state.dialogueShown = { speaker: 'Mira', text: 'The lamp went out at midnight, and the ships are out there in the dark.' };
    return;
  }
  if (name === 'play') {
    game.screen = 'play';
    state.startedAt = Date.now() - 45000;
    state.dialogue = [...INTRO_LINES];
    clickThrough(game, 'logbook');
    clickThrough(game, 'window');
    // leave the player mid-puzzle: page + key in hand, chest ahead
    game.hover = HOTSPOTS.find((h) => h.id === 'chest');
    game.mouse = { x: 810, y: 500 };
    game.say('Mira', 'That key opens the sea-chest under the window. The oil is in there — I can smell it.');
    game.state.selectedItem = 'key';
    return;
  }
  if (name === 'end') {
    game.screen = 'play';
    state.startedAt = Date.now() - 132000;
    clickThrough(game, 'logbook');
    clickThrough(game, 'window');
    clickThrough(game, 'chest');
    const outcome = examineHotspot('lantern', state);
    applyOutcome(outcome, state);
    state.clicks = 4;
    game.say('Mira', 'Look at it burn. You did it, lamplighter.');
    game.screen = 'won';
    return;
  }
}
