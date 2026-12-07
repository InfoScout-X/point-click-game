// The Lamplighter's Last Night — story, dialogue and the puzzle rules.
// The chain is told by the story, not by combining everything with
// everything: read the logbook, find the key it points to, open the chest,
// oil the lantern. Mira remembers what you have already done.

export const STAGES = {
  ARRIVAL: 0, // lamp dead, nothing found yet
  READ_LOG: 1, // torn page in hand
  HAS_KEY: 2, // brass key in hand
  HAS_OIL: 3, // oil flask in hand
  LIT: 4, // the lantern burns again — won
};

export function freshState() {
  return {
    stage: STAGES.ARRIVAL,
    inventory: [], // item ids, in the order found
    selectedItem: null, // id of the inventory item held over a hotspot
    dialogue: [], // queued { speaker, text } lines
    dialogueShown: null, // line currently on screen
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    chestOpen: false,
    lanternLit: false,
    miraMet: false,
    catPetted: false,
  };
}

// Mira's lines change with what you have already done — she remembers.
export function miraLine(state) {
  switch (state.stage) {
    case STAGES.ARRIVAL:
      return state.miraMet
        ? 'Mira: "The logbook on the desk. Keeper always wrote down where things were."'
        : 'Mira: "You came. Good. The lamp went out at midnight, and the ships are out there in the dark."';
    case STAGES.READ_LOG:
      return 'Mira: "A page about oil and a key? Then the key hangs by the window, where Keeper left it."';
    case STAGES.HAS_KEY:
      return 'Mira: "That key opens the sea-chest under the window. The oil is in there — I can smell it."';
    case STAGES.HAS_OIL:
      return 'Mira: "Oil! Pour it in the lantern on the table, quick — dawn is coming and the ships still need us."';
    case STAGES.LIT:
      return 'Mira: "Look at it burn. You did it, lamplighter."';
    default:
      return 'Mira: "..."';
  }
}

export const INTRO_LINES = [
  { speaker: 'Mira', text: 'You came. Good. The lamp went out at midnight, and the ships are out there in the dark.' },
  { speaker: 'Mira', text: 'Keeper is gone to fetch help. All we have is this room, and one dead lantern.' },
  { speaker: 'You', text: 'Then we light it ourselves. Where do we start?' },
];

// What examining a hotspot says, by stage. Returns { text, give?, openChest?, light? }.
export function examineHotspot(id, state) {
  switch (id) {
    case 'logbook':
      if (state.stage === STAGES.ARRIVAL) {
        return {
          text: 'The logbook falls open: "Lamp oil — sea-chest. Key — nail by the window. Mind the dark." You tear out the page.',
          give: 'page',
        };
      }
      return { text: 'The logbook: "Lamp oil — sea-chest. Key — nail by the window." You already tore out the page.' };
    case 'window':
      if (state.stage === STAGES.READ_LOG) {
        return { text: 'There — a brass key hangs on a nail beside the window, just where the logbook said.', give: 'key' };
      }
      if (state.stage === STAGES.ARRIVAL) {
        return { text: 'Rain on the glass, black sea beyond. Somewhere out there a ship is waiting for our light.' };
      }
      return { text: 'The window looks over the black sea. The key is already in your pocket.' };
    case 'chest':
      if (state.chestOpen) return { text: 'The sea-chest stands open, empty now but for the smell of lamp oil.' };
      if (state.stage < STAGES.HAS_KEY) {
        return { text: 'A sea-chest, padlocked. Something sloshes inside — oil, maybe. The lock is rusted shut.' };
      }
      return { text: 'The brass key turns. Inside, wrapped in oilcloth: a flask of lamp oil.', give: 'oil', openChest: true };
    case 'lantern':
      if (state.lanternLit) return { text: 'The lantern burns steady and warm. The light is back.' };
      if (state.stage < STAGES.HAS_OIL) {
        return { text: 'The brass lantern is cold and dry. It needs oil before it will burn.' };
      }
      return { text: 'You pour the oil in, strike the flint — and the lantern catches, warm and gold.', light: true };
    case 'mira':
      return { text: miraLine(state) };
    case 'cat':
      return state.catPetted
        ? { text: 'The cat purrs in its sleep. It has the right idea.' }
        : { text: 'The old tabby sleeps on the rug, undisturbed by dead lanterns. You give it a scratch.' };
    default:
      return { text: 'Nothing more here.' };
  }
}

// Using a held inventory item on a hotspot. The story decides what fits.
export function useItemOn(itemId, hotspotId, state) {
  if (hotspotId === 'chest' && itemId === 'key' && !state.chestOpen && state.stage >= STAGES.HAS_KEY) {
    return { text: 'The brass key turns. Inside, wrapped in oilcloth: a flask of lamp oil.', give: 'oil', openChest: true };
  }
  if (hotspotId === 'lantern' && itemId === 'oil' && !state.lanternLit && state.stage >= STAGES.HAS_OIL) {
    return { text: 'You pour the oil in, strike the flint — and the lantern catches, warm and gold.', light: true };
  }
  if (hotspotId === 'chest' && itemId === 'key' && state.chestOpen) {
    return { text: 'The chest is already open.' };
  }
  if (hotspotId === 'lantern' && itemId === 'key') {
    return { text: 'The key does not fit the lantern. The lantern needs oil, not a key.' };
  }
  if (hotspotId === 'lantern' && itemId === 'page') {
    return { text: 'The torn page is a clue, not fuel. The lantern needs oil.' };
  }
  if (hotspotId === 'chest' && itemId === 'oil') {
    return { text: 'The oil belongs in the lantern, not back in the chest.' };
  }
  return { text: 'That does not work here.' };
}

// Apply an examine/use outcome to the state. Returns the line to show.
export function applyOutcome(outcome, state) {
  if (outcome.give && !state.inventory.includes(outcome.give)) {
    state.inventory.push(outcome.give);
    if (outcome.give === 'page') state.stage = Math.max(state.stage, STAGES.READ_LOG);
    if (outcome.give === 'key') state.stage = Math.max(state.stage, STAGES.HAS_KEY);
    if (outcome.give === 'oil') state.stage = Math.max(state.stage, STAGES.HAS_OIL);
  }
  if (outcome.openChest) state.chestOpen = true;
  if (outcome.light) {
    state.lanternLit = true;
    state.stage = STAGES.LIT;
    state.wonAt = Date.now();
  }
  return outcome.text;
}

export function objectiveLine(state) {
  if (state.stage === STAGES.LIT) return 'The light is back — the ships are safe.';
  if (state.stage === STAGES.HAS_OIL) return 'Objective: pour the oil into the lantern.';
  if (state.stage === STAGES.HAS_KEY) return 'Objective: open the sea-chest with the brass key.';
  if (state.stage === STAGES.READ_LOG) return 'Objective: find the brass key by the window.';
  return 'Objective: find out why the lamp went out.';
}
