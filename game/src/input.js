// input.js — mouse + keyboard: click a hotspot to search it, select an
// inventory item then click where to use it. Every wrong use answers
// with what the room is telling you, never a dead "nothing happens".

import { inside, insideCircle, CLOCK_FACE, CLOCK_PANEL, SHELF, DRAWER, RUG_CORNER, LOCK_KEY, KEYPAD, DIAL, HINT_BUTTON, WINDOW, DESK } from "./layout.js";
import { hasItem, giveItem, say, progress, askHint } from "./state.js";
import { slotRect } from "./inventory.js";
import { tryKeypadDigit, turnDialRing, seatDial, KEYPAD_KEYS, DIAL_CONTROLS, PANEL_CLOSE } from "./locks.js";
import { sfx } from "./audio.js";

const SLOT_ORDER = ["iron-key", "screwdriver", "ledger", "brass-key"];

export function handleClick(state, x, y) {
  state.searches++;
  if (state.panel) return panelClick(state, x, y);
  if (inside(HINT_BUTTON, x, y)) { sfx.click(); askHint(state); return; }
  for (let i = 0; i < SLOT_ORDER.length; i++) {
    if (inside(slotRect(i), x, y)) {
      const id = SLOT_ORDER[i];
      if (hasItem(state, id)) {
        if (id === "ledger" && state.selected === "ledger") { state.panel = "ledger"; sfx.click(); return; }
        state.selected = state.selected === id ? null : id;
        sfx.click();
        say(state, id === "ledger" ? "Ledger selected — click it again to read the last page." : "Selected. Now click where it belongs.", 4);
      } else {
        say(state, "That slot is empty — the room still hides something.", 4);
      }
      return;
    }
  }
  if (state.escaped) { say(state, "Dawn, birdsong, and an open door. Refresh to play again and beat your time.", 8); return; }

  // Door locks first (they sit above the room)
  if (insideCircle(LOCK_KEY, x, y, 26)) return lockKeyClick(state);
  if (inside(KEYPAD, x, y)) return keypadClick(state);
  if (insideCircle(DIAL, x, y, 30)) return dialClick(state);

  if (inside(RUG_CORNER, x, y)) return rugClick(state);
  if (inside(DRAWER, x, y)) return drawerClick(state);
  if (inside(CLOCK_PANEL, x, y)) return clockPanelClick(state);
  if (insideCircle(CLOCK_FACE, x, y, 14)) { state.panel = "clock"; sfx.click(); return; }
  if (inside(SHELF, x, y)) return shelfClick(state);
  if (inside(WINDOW, x, y)) {
    say(state, state.locks.keypad ? "The sky is paling. One lock between you and that dawn." : "Night, rooftops, one lit window. The moon is not the way out — the door is.", 6);
    sfx.click(); return;
  }
  if (inside(DESK, x, y)) {
    say(state, "Gears, cold tea, a magnifier. The clockmaker left in a hurry — or was locked in, like you.", 6);
    sfx.click(); return;
  }
  say(state, "Nothing there but lamplight and dust. The rug, drawer, clock, shelf and door are worth your hands.", 5);
}

function panelClick(state, x, y) {
  if (inside(PANEL_CLOSE, x, y)) { state.panel = null; sfx.click(); return; }
  if (state.panel === "keypad") {
    for (const key of KEYPAD_KEYS) if (inside(key, x, y)) { tryKeypadDigit(state, key.digit); return; }
  }
  if (state.panel === "dial") {
    for (const btn of DIAL_CONTROLS) {
      if (!inside(btn, x, y)) continue;
      if (btn.seat) seatDial(state); else turnDialRing(state, btn.ring, btn.dir);
      return;
    }
  }
}

function rugClick(state) {
  if (state.rugSearched) { say(state, "Under the rug: dust, and the outline where the iron key lay.", 5); sfx.click(); return; }
  state.rugSearched = true;
  giveItem(state, "iron-key", 344, 680);
  sfx.pickup();
  say(state, "Under the folded rug corner: an IRON KEY, hidden in plain sight. Small — a drawer's size.", 8);
}

function drawerClick(state) {
  if (state.drawerOpen) { say(state, "The drawer is open and empty now. Screwdriver and ledger are yours.", 5); sfx.click(); return; }
  if (state.selected === "iron-key") {
    state.drawerOpen = true;
    giveItem(state, "screwdriver", 670, 586);
    if (!hasItem(state, "ledger")) state.inventory.push("ledger");
    sfx.drawer(); setTimeout(() => sfx.pickup(), 260);
    say(state, "The iron key turns. Inside: a SCREWDRIVER and the clockmaker's LEDGER — “I key, II count, III wind.”", 10);
  } else if (hasItem(state, "iron-key")) {
    say(state, "Locked. Select the iron key in your inventory, then click the drawer.", 6); sfx.click();
  } else {
    say(state, "Locked, with a small iron keyhole. Something small and iron must be hidden nearby.", 6); sfx.click();
  }
}

function clockPanelClick(state) {
  if (state.panelOpen) { state.panel = "clock"; sfx.click(); return; }
  if (state.selected === "screwdriver") {
    state.panelOpen = true;
    giveItem(state, "brass-key", 138, 560);
    sfx.screw(); setTimeout(() => sfx.pickup(), 480);
    say(state, "Four screws out. Inside the clock: a BRASS KEY, and engraved beneath the gears — ☾ ★ ☀.", 10);
  } else if (hasItem(state, "screwdriver")) {
    say(state, "Four screws. Select the screwdriver, then click the panel.", 6); sfx.click();
  } else {
    say(state, "The pendulum panel is screwed shut. You need a screwdriver — perhaps in a locked drawer.", 6); sfx.click();
  }
}

function shelfClick(state) {
  if (!state.bookPulled) {
    state.bookPulled = true;
    progress(state);
    sfx.click();
    say(state, "Three spines never gather dust: ☾ MOON, ★ STAR, ☀ SUN — in that order, hiding in plain sight.", 9);
  } else {
    say(state, "Moon, star, sun. The shelf remembers the dial order so you don't have to guess it.", 7);
    sfx.click();
  }
}

function lockKeyClick(state) {
  if (state.locks.key) { say(state, "Lock I is open; the brass key rests in it. The keypad shutter has snapped up.", 6); sfx.click(); return; }
  if (state.selected === "brass-key") {
    state.locks.key = true;
    progress(state);
    sfx.keyTurn();
    say(state, "The brass key turns with weight — LOCK I OPEN. The keypad shutter snaps up: Lock II wakes.", 9);
  } else if (hasItem(state, "brass-key")) {
    say(state, "A brass keyhole. Select the brass key, then click Lock I.", 6); sfx.click();
  } else {
    say(state, "Lock I: a brass keyhole, first of three. Its key sleeps somewhere in this room — the ledger knows where.", 7); sfx.click();
  }
}

function keypadClick(state) {
  if (!state.locks.key) {
    say(state, "Lock II is shuttered. The ledger's order is strict: I key, then II count. Open Lock I first.", 7);
    sfx.reject(); return;
  }
  if (state.locks.keypad) { say(state, "Lock II is open — 0437, the stopped clock's hour and minute.", 6); sfx.click(); return; }
  state.panel = "keypad";
  sfx.click();
}

function dialClick(state) {
  if (!state.locks.keypad) {
    say(state, "Lock III is caged. Wind comes last: open Lock I (key) and Lock II (count) first.", 7);
    sfx.reject(); return;
  }
  if (state.locks.dial) { say(state, "Lock III is open. Moon, star, sun — the shelf remembered.", 6); sfx.click(); return; }
  state.panel = "dial";
  sfx.click();
}

export function handleKey(state, key) {
  if (key === "Escape") { state.panel = null; return; }
  if (state.panel === "keypad") { tryKeypadDigit(state, key === "Backspace" ? "C" : key); return; }
  if (key === "h" || key === "H") { askHint(state); return; }
  const index = ["1", "2", "3", "4"].indexOf(key);
  if (index >= 0) {
    const id = SLOT_ORDER[index];
    if (hasItem(state, id)) { state.selected = id; sfx.click(); }
  }
}

export function hoverName(state, x, y) {
  if (state.panel) return null;
  if (inside(HINT_BUTTON, x, y)) return "Hint (H) — only after the room stalls";
  if (insideCircle(LOCK_KEY, x, y, 26)) return state.locks.key ? "Lock I — open" : "Lock I · brass keyhole";
  if (inside(KEYPAD, x, y)) return state.locks.key ? "Lock II · keypad" : "Lock II · shuttered keypad";
  if (insideCircle(DIAL, x, y, 30)) return state.locks.keypad ? "Lock III · dial ring ☾★☀" : "Lock III · caged dial ring";
  if (inside(RUG_CORNER, x, y)) return state.rugSearched ? "Folded rug corner" : "Folded rug corner — something glints";
  if (inside(DRAWER, x, y)) return state.drawerOpen ? "Desk drawer — open" : "Desk drawer — small iron lock";
  if (inside(CLOCK_PANEL, x, y)) return state.panelOpen ? "Clock panel — open, ☾★☀ engraved" : "Clock pendulum panel — four screws";
  if (insideCircle(CLOCK_FACE, x, y, 14)) return "Grandfather clock — stopped at 4:37";
  if (inside(SHELF, x, y)) return "Bookshelf — three spines never gather dust";
  if (inside(WINDOW, x, y)) return "Arched window — dawn is coming";
  return null;
}
