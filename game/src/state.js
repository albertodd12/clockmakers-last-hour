// state.js — the puzzle chain of The Clockmaker's Last Hour.
// One room, three locks in a deducible order:
//   search the rug -> iron key -> desk drawer -> screwdriver + ledger
//   screwdriver -> clock panel -> brass key (and the engraved dial order)
//   Lock I   brass key in the keyhole      (opens the keypad shutter)
//   Lock II  keypad 0437, the stopped clock (opens the dial cage)
//   Lock III dial rings moon, star, sun     (the shelf spines remember)
// Every step is clued inside the room; the final lock checks all three
// rings at once, so brute force jams instead of leaking per-ring feedback.

export const CLOCK_TIME = { hour: 4, minute: 37 };
export const KEYPAD_CODE = "0437";
export const DIAL_ORDER = ["moon", "star", "sun"];
export const DIAL_SYMBOLS = ["moon", "star", "sun", "key", "gear", "bell"];

export function newGame() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    inventory: [],            // item ids in pickup order
    selected: null,           // selected inventory item id
    rugSearched: false,
    drawerOpen: false,
    panelOpen: false,
    bookPulled: false,
    locks: { key: false, keypad: false, dial: false },
    panel: null,              // 'keypad' | 'dial' | 'ledger' | 'clock' | null
    keypadEntry: "",
    keypadWrong: 0,
    keypadLockedUntil: 0,
    dialRings: [1, 2, 0],     // indices into DIAL_SYMBOLS, starts scrambled
    dialJammedUntil: 0,
    dialAttempts: 0,
    toast: "Dawn is coming and the door holds three locks. Search the room — begin where feet have worn the rug.",
    toastUntil: Infinity,
    lastProgressAt: performance.now(),
    hintTier: 0,
    hintPulse: false,
    searches: 0,
    hintsUsed: 0,
    escaped: false,
    escapeTime: 0,
    shake: 0,
    sparkle: null,            // {x, y, until} pickup feedback
    hover: null,
    mouse: { x: -99, y: -99 },
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id, x, y) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.selected = id;
  state.sparkle = { x, y, until: performance.now() + 900 };
  progress(state);
}

export function progress(state) {
  state.lastProgressAt = performance.now();
  state.hintTier = 0;
  state.hintPulse = false;
}

export function say(state, text, seconds = 7) {
  state.toast = text;
  state.toastUntil = performance.now() + seconds * 1000;
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

// The next deducible step, for tiered hints. Tier 1 nudges a place,
// tier 2 names the clue, tier 3 states the action. Hints only ever
// describe what the room already shows.
export function nextStep(state) {
  if (!state.rugSearched) return ["Something glints where the rug curls.", "The rug corner is folded back, in plain sight.", "Click the folded rug corner: an iron key hides under it."];
  if (!state.drawerOpen) return ["The desk drawer has a small iron lock.", "Your iron key is the drawer's size. Select it, then click the drawer.", "Select the iron key (key 1), then click the desk drawer."];
  if (!state.panelOpen) return ["Four screws hold the clock's pendulum panel.", "The screwdriver fits those screws; the ledger explains the locks.", "Select the screwdriver, then click the clock panel."];
  if (!state.locks.key) return ["Lock I is a brass keyhole, first of three.", "The brass key from the clock fits Lock I. I, then II, then III.", "Select the brass key, then click Lock I on the door."];
  if (!state.locks.keypad) return ["Lock II counts. What in this room counts?", "The ledger: hour then minute, zero-padded. The clock stopped at 4:37.", "Click the keypad and enter 0437."];
  if (!state.locks.dial) return ["Lock III winds through three symbols.", "The shelf spines and the clock panel agree: moon, star, sun.", "Click the dial ring; set the rings to moon, star, sun, then seat them."];
  return ["The door is open.", "Walk into the dawn.", "You escaped."];
}

export function askHint(state) {
  const steps = nextStep(state);
  const tier = Math.min(state.hintTier, 2);
  say(state, "Hint: " + steps[tier], 9);
  state.hintTier = Math.min(state.hintTier + 1, 3);
  state.hintsUsed++;
  state.hintPulse = false;
  state.lastProgressAt = performance.now();
}

// Stall detection: the hint button only pulses after 45s without
// progress, never while a panel is being read.
export function updateStall(state, now) {
  if (state.escaped || state.panel) { state.hintPulse = false; return; }
  state.hintPulse = now - state.lastProgressAt > 45000;
}

export function locksOpen(state) {
  return (state.locks.key ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

// Dawn progress 0..1: the room's light answers every solved lock.
export function dawnAmount(state) {
  return locksOpen(state) / 3;
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}
