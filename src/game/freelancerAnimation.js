// Presentation-only timing. No changes to GameState, rewards, or contract duration.
export const clamp01 = n => Math.max(0, Math.min(1, n));
export const smooth = n => { const p = clamp01(n); return p * p * (3 - 2 * p); };
export const lerp = (a, b, t) => a + (b - a) * t;
const pulse = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));

// Each idle cycle has a quiet start, a coffee break, then a shoulder stretch.
// The varying breathing/turning phases are independent of this sequence.
export function freelancerPose({time, idleSince, active, clickUntil, completedUntil, reduced = false}) {
  const phase = reduced ? 0 : time / 1000;
  const idle = Math.max(0, (time - idleSince) / 1000) % 29;
  const finished = !active && time < completedUntil;
  const accelerated = active && time < clickUntil;
  const quiet = !active && !finished;
  const coffeeReach = quiet && !reduced ? pulse(idle, 9.0, 10.1, 13.8, 14.8) : 0;
  const coffeeLift = quiet && !reduced ? pulse(idle, 10.1, 11.25, 12.65, 13.8) : 0;
  const stretch = quiet && !reduced ? pulse(idle, 20, 21.2, 22.1, 23.6) : 0;
  const celebration = finished && !reduced ? pulse(2.1 - (completedUntil-time)/1000, 0, .35, .9, 1.65) : 0;
  return {
    active, accelerated, finished, coffeeReach, coffeeLift, stretch, celebration,
    breath: reduced ? 0 : Math.sin(phase * 2.1) * .8,
    lean: reduced ? (active ? 3 : 0) : (active ? 3 + Math.sin(phase * .73) * 1.3 + Number(accelerated)*2 : Math.sin(phase * .82) * 2 - stretch * 5 - celebration * 4),
    glance: reduced ? 0 : active ? Math.sin(phase * .67 + .8)*1.8 : Math.sin(phase*.43)*2.1,
    nod: reduced ? 0 : (active ? Math.sin(phase * 1.4) * .65 : Math.sin(phase * .91) * 1.1) + stretch*2 + celebration*2,
    leftTap: active && !reduced ? (Math.sin(phase * (accelerated ? 24 : 15)) + 1) * 1.05 : 0,
    rightTap: active && !reduced ? (Math.sin(phase * (accelerated ? 23 : 13)+2.4) + 1) * 1.05 : 0,
  };
}

// Keep the cup on the visible (right-hand) side of the silhouette all the way
// from the tabletop to the lips. The arc stays out of the head and chest.
export function coffeeCupPosition(rest, head, lift) {
  const t = clamp01(lift);
  const target = [head[0] + 21, head[1] + 20];
  const bend = [Math.max(rest[0] + 5, head[0] + 35), lerp(rest[1], target[1], .58)];
  return rest.map((v, i) => lerp(lerp(v, bend[i], t), lerp(bend[i], target[i], t), t));
}

// Center the visible isometric floor/walls, not the full transparent canvas.
// A bottom sheet owns its actual rectangle; room art never follows the sheet offscreen.
export function mobileRoomLayout({width, height, sheetTop = null}) {
  const open = sheetTop !== null;
  const availableBottom = open ? Math.min(height, Math.max(0, sheetTop)) : height;
  const header = open && availableBottom < 200 ? 12 : 84;
  const bottom = open ? 8 : 122;
  const areaHeight = Math.max(1, availableBottom - header - bottom);
  const bounds = {left: 125, right: 928, top: 35, bottom: 665};
  const scale = Math.min((width - 20) / (bounds.right - bounds.left), areaHeight / (bounds.bottom - bounds.top), 1.3);
  return {x: width/2 - (bounds.left + bounds.right)/2*scale,
    y: header + (areaHeight - (bounds.bottom-bounds.top)*scale)/2 - bounds.top*scale,
    scale};
}
