// inventory.js — the bottom inventory bar: four large labelled slots
// (iron key, screwdriver, ledger, brass key), selected item ringed in
// sour lime, empty slots dashed so "what you have found" reads instantly.

import { rr, fillRR, grad, text, drawKeyIcon, drawScrewdriverIcon, drawLedgerIcon, glowPool } from "./paint.js";
import { W, H, INVENTORY_Y } from "./layout.js";

export const ITEMS = {
  "iron-key": { name: "IRON KEY", hint: "fits the desk drawer" },
  "screwdriver": { name: "SCREWDRIVER", hint: "fits the clock panel screws" },
  "ledger": { name: "LEDGER", hint: "I key · II count · III wind" },
  "brass-key": { name: "BRASS KEY", hint: "fits Lock I" },
};
export const SLOT_W = 196;
export const SLOT_X0 = 252;

export function slotRect(index) {
  return { x: SLOT_X0 + index * (SLOT_W + 14), y: INVENTORY_Y + 10, w: SLOT_W, h: H - INVENTORY_Y - 18 };
}

export function paintInventory(ctx, state, now) {
  ctx.fillStyle = grad(ctx, 0, INVENTORY_Y, 0, H, [[0, "#2e1d11"], [1, "#1c1108"]]);
  ctx.fillRect(0, INVENTORY_Y, W, H - INVENTORY_Y);
  ctx.fillStyle = "#e3b34f"; ctx.fillRect(0, INVENTORY_Y, W, 3);
  text(ctx, "INVENTORY", 126, INVENTORY_Y + 32, 22, "#f6e8c8");
  text(ctx, "click item, then click where to use it", 126, INVENTORY_Y + 58, 14, "#c8b490", "center", "normal");
  const order = ["iron-key", "screwdriver", "ledger", "brass-key"];
  order.forEach((id, i) => {
    const s = slotRect(i);
    const owned = state.inventory.includes(id);
    const selected = state.selected === id;
    fillRR(ctx, s.x, s.y, s.w, s.h, 10, owned ? "#3a2a18" : "rgba(255,255,255,0.045)");
    ctx.strokeStyle = selected ? "#b8e06a" : owned ? "#e3b34f" : "rgba(246,232,200,0.30)";
    ctx.lineWidth = selected ? 4 : 2;
    if (!owned) ctx.setLineDash([7, 6]);
    rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, String(i + 1), s.x + 16, s.y + 15, 15, "rgba(246,232,200,0.65)", "center", "bold", "'Courier New', monospace");
    if (!owned) {
      text(ctx, "· · ·", s.x + s.w / 2, s.y + 30, 20, "rgba(246,232,200,0.35)");
      text(ctx, "not found yet", s.x + s.w / 2, s.y + s.h - 13, 13, "rgba(246,232,200,0.40)", "center", "normal");
      return;
    }
    if (selected) glowPool(ctx, s.x + s.w / 2, s.y + 28, 66, "rgba(184,224,106,0.55)", 0.35 + 0.12 * Math.sin(now / 300));
    const cx = s.x + s.w / 2, cy = s.y + 24;
    if (id === "iron-key") drawKeyIcon(ctx, cx, cy, 0.95, "#d7dbe2", "#6a707c");
    if (id === "brass-key") drawKeyIcon(ctx, cx, cy, 0.95, "#f2cd7e", "#8a5c1c");
    if (id === "screwdriver") drawScrewdriverIcon(ctx, cx, cy, 0.95);
    if (id === "ledger") drawLedgerIcon(ctx, cx, cy, 0.82);
    text(ctx, ITEMS[id].name, cx, s.y + s.h - 13, 16, selected ? "#d8f79a" : "#f6e8c8");
  });
  // Selected-item readout at the right end
  const sel = state.selected && ITEMS[state.selected];
  text(ctx, sel ? "USING:" : "HANDS", 1179, INVENTORY_Y + 22, 14, sel ? "#d8f79a" : "#c8b490");
  text(ctx, sel ? sel.name : "EMPTY", 1179, INVENTORY_Y + 44, 15, sel ? "#d8f79a" : "#c8b490");
  text(ctx, sel ? sel.hint : "search the room", 1179, INVENTORY_Y + 66, 12.5, "#c8b490", "center", "normal");
}
