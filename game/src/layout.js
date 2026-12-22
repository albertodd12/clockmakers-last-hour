// layout.js — one room in a single 1280x800 frame. Every hotspot and
// painted prop shares these rectangles, so what the player sees is
// exactly what can be clicked, and the cover screenshot reads at a glance:
// clock left (the clue), window + shelf + desk centre, door right with
// three big locks, inventory along the bottom.

export const W = 1280;
export const H = 800;
export const HUD_H = 56;
export const INVENTORY_Y = 714;

export const CLOCK = { x: 34, y: 78, w: 208, h: 636 };
export const CLOCK_FACE = { x: 138, y: 196, r: 82 };
export const CLOCK_PANEL = { x: 62, y: 470, w: 152, h: 196 };
export const WINDOW = { x: 272, y: 92, w: 186, h: 344 };
export const SHELF = { x: 486, y: 104, w: 330, h: 302 };
export const DESK = { x: 420, y: 452, w: 400, h: 214 };
export const DRAWER = { x: 560, y: 540, w: 220, h: 92 };
export const RUG = { x: 286, y: 636, w: 470, h: 78 };
export const RUG_CORNER = { x: 300, y: 636, w: 120, h: 66 };
export const DOOR = { x: 852, y: 70, w: 394, h: 644 };
export const LOCK_KEY = { x: 1049, y: 240, r: 56 };       // Lock I escutcheon centre
export const KEYPAD = { x: 952, y: 356, w: 194, h: 188 }; // Lock II
export const DIAL = { x: 1049, y: 630, r: 60 };           // Lock III ring centre
export const HINT_BUTTON = { x: 1112, y: 10, w: 150, h: 38 };

export function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
export function insideCircle(c, x, y, pad = 0) {
  const dx = x - c.x, dy = y - c.y;
  return dx * dx + dy * dy <= (c.r + pad) * (c.r + pad);
}
