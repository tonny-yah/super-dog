/**
 * Shared sets for everyday-life episodes: bedroom, bed, kitchen, a sliced-open head, brain and
 * thought bubbles. Pure functions of (t, seed): no Math.random(), no cross-frame state.
 */

import { seededValue } from '../core/random.mjs';
import { drawCharacter } from './characters.mjs';
import { ellipsePoints, limbPolygons, smoothClosedPath } from './shading.mjs';
import { PAPER, STEEL, WOOD as OAK, tone } from './workshop.mjs';

export const SKIN = tone('#d98a78', '#f5bd9c', '#ffe0c2');
export const FLESH = tone('#8c3048', '#c4586a', '#f0929a');
export const BONE = tone('#a08c86', '#ddd0bf', '#fffaf0');
export const NERVE = tone('#a8641c', '#f0b93a', '#fff0a0');
export const LINEN = tone('#7f8dbb', '#cbd6ee', '#ffffff');
export const BLANKET = tone('#235a72', '#37929f', '#7fd8cf');
export const BRAIN = tone('#a8446c', '#ec86a0', '#ffc6cc');
export const PLASTIC = tone('#232845', '#454d7a', '#8791c4');
const WOOD = tone('#4a2a34', '#83503f', '#bd8058');
const MOON = tone('#c9a04e', '#ffe39a', '#fffbe0');

export const LETTER_Z = ['ZZZZZ', '...Z.', '..Z..', '.Z...', 'ZZZZZ'];
export const QUESTION = ['.QQQ.', 'QQ.QQ', '...QQ', '..QQ.', '..QQ.', '.....', '..QQ.'];
export const BANG = ['QQ', 'QQ', 'QQ', 'QQ', '..', 'QQ'];
const DIGITS = {
  3: ['###', '..#', '###', '..#', '###'],
  7: ['###', '..#', '..#', '..#', '..#'],
  0: ['###', '#.#', '#.#', '#.#', '###'],
  ':': ['.', '#', '.', '#', '.'],
};


/** Moonlit bedroom. Floor line sits at y = 196. */
export function drawBedroom(buf, gfx, p, t, seed) {
  for (let y = 0; y < 194; y += 8) gfx.ditherFill(0, y, 180, 8, '#1b1a3d', '#363674', y / 194);
  // Striped wallpaper with small stars
  for (let x = 4; x < 180; x += 16) {
    gfx.ditherFill(x, 0, 6, 192, null, '#4a4a9055', 0.45);
    for (let y = 12 + (x % 32); y < 186; y += 30) {
      buf.blendPixel(x + 10, y, '#9a9ae0', 0.55);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) buf.blendPixel(x + 10 + dx, y + dy, '#7a7ac4', 0.35);
    }
  }
  // Skirting board and plank floor
  gfx.ditherFill(0, 190, 180, 6, '#5a3a4c', '#7d5560', 0.4);
  buf.drawLine(0, 189, 179, 189, p.outline);
  gfx.ditherFill(0, 196, 180, 124, '#3c2438', '#54324a', 0.45);
  for (let y = 204; y < 320; y += 14) {
    buf.drawLine(0, y, 179, y, '#26152a', 1, 0.9);
    buf.drawLine(0, y + 1, 179, y + 1, '#7a4c60', 1, 0.4);
    for (let x = ((y * 7) % 50); x < 180; x += 50) buf.drawLine(x, y - 13, x, y, '#26152a', 1, 0.7);
  }
  // Moonlit window, kept right of the HUD meters
  const wx = 100;
  const wy = 52;
  gfx.solid([[[wx - 4, wy - 4], [wx + 50, wy - 4], [wx + 50, wy + 52], [wx - 4, wy + 52]]], WOOD, { outlineHex: p.outline, roundness: 3 });
  gfx.ditherFill(wx, wy, 46, 48, '#11153c', '#28408a', 0.45);
  for (let i = 0; i < 16; i += 1) {
    const sx = wx + 1 + Math.floor(seededValue(`${seed}:star`, i * 2) * 44);
    const sy = wy + 1 + Math.floor(seededValue(`${seed}:star`, i * 2 + 1) * 45);
    buf.blendPixel(sx, sy, '#ffffff', 0.5 + 0.4 * Math.sin(t * 3 + i * 1.7));
  }
  gfx.solid([ellipsePoints(wx + 31, wy + 14, 8.5, 8.5)], MOON, {});
  buf.fillCircle(wx + 34, wy + 12, 1, '#d9b465');
  buf.fillCircle(wx + 29, wy + 17, 1, '#d9b465');
  buf.fillRect(wx + 22, wy, 3, 48, WOOD.mid);
  buf.fillRect(wx + 24, wy, 1, 48, WOOD.shadow);
  buf.fillRect(wx, wy + 23, 46, 3, WOOD.mid);
  buf.fillRect(wx, wy + 25, 46, 1, WOOD.shadow);
  // Slanted moonbeam and drifting dust
  for (let i = 0; i < 80; i += 1) gfx.ditherFill(wx - 6 - Math.round(i * 0.5), wy + 54 + i, 48, 1, null, '#a9b8ff44', 0.3);
  for (const f of gfx.flakes({ seed: `${seed}:dust`, t, bounds: { x: 58, y: 100, w: 92, h: 90 }, count: 16, vy: -4, driftAmp: 4 })) {
    buf.blendPixel(Math.round(f.x), Math.round(f.y), '#e6eaff', 0.55);
  }
}

export function drawClock(buf, gfx, p, x, y, t, time) {
  gfx.solid([[[x, y], [x + 30, y], [x + 32, y + 17], [x - 2, y + 17]]], PLASTIC, { outlineHex: p.outline, roundness: 4 });
  buf.fillRect(x + 3, y + 3, 24, 10, '#160a16');
  let cx = x + 6;
  for (const ch of time) {
    if (ch !== ':' || Math.floor(t * 2) % 2 === 0) {
      DIGITS[ch].forEach((row, dy) => [...row].forEach((v, dx) => v === '#' && buf.setPixel(cx + dx, y + 6 + dy, '#ff6a5e')));
    }
    cx += DIGITS[ch][0].length + 2;
  }
}

export function drawNightstand(buf, gfx, p, t, time = '3:00') {
  gfx.groundShadow(30, 214, 22, 4);
  gfx.solid([[[14, 178], [46, 178], [46, 213], [14, 213]]], WOOD, { outlineHex: p.outline, roundness: 4 });
  gfx.solid([[[10, 173], [50, 173], [50, 179], [10, 179]]], WOOD, { outlineHex: p.outline, roundness: 3 });
  buf.drawLine(17, 195, 43, 195, p.outline);
  for (const y of [187, 204]) buf.fillRect(28, y, 4, 2, '#ffd98a');
  drawClock(buf, gfx, p, 15, 155, t, time);
}

export function drawSleeper(gfx, p, dx, dy, t) {
  const upright = gfx.createLayer(104, 104);
  // t = 2.95 sits inside the rig's blink window, which holds the eyes shut.
  drawCharacter(upright, { x: 52, y: 98, t: 2.95, expression: 'neutral', outlineHex: p.outline, shadow: false });
  const lying = gfx.createLayer(104, 104);
  for (let y = 0; y < 57; y += 1) {
    for (let x = 0; x < 104; x += 1) {
      const from = (y * 104 + x) * 4;
      const to = (x * 104 + y) * 4;
      for (let k = 0; k < 4; k += 1) lying.data[to + k] = upright.data[from + k];
    }
  }
  gfx.composite(lying, dx, Math.round(dy + Math.sin(t * 1.8) * 0.8));
}

export function drawBrain(buf, gfx, p, x, y, t, { talking = false, mood = 'worried' } = {}) {
  const r = (a) => 0.96 + 0.09 * Math.abs(Math.sin(a * 5)) + 0.015 * Math.sin(t * 3);
  const lobe = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2;
    return [x + Math.cos(a) * 41 * r(a), y + Math.sin(a) * 30 * r(a)];
  });
  gfx.solid([limbPolygons([[x + 6, y + 22], [x + 9, y + 40]], 13, 9)].flat(), BRAIN, { outlineHex: p.outline });
  gfx.solid([smoothClosedPath(lobe, 3)], BRAIN, { outlineHex: p.outline, ambient: 0.25 });
  // Folds: short wavy grooves with a lit lower lip
  for (const [fx, fy, len, ph] of [[-26, -13, 17, 0], [-6, -21, 16, 1], [13, -15, 17, 2], [-33, 1, 9, 3], [27, 0, 9, 4], [-9, -9, 15, 5], [-25, 17, 11, 6], [15, 18, 11, 7]]) {
    for (let i = 0; i < len; i += 1) {
      const gy = Math.round(y + fy + Math.sin(i * 0.6 + ph) * 2.4);
      buf.fillRect(x + fx + i, gy, 1, 2, BRAIN.shadow);
      buf.setPixel(x + fx + i, gy + 2, BRAIN.highlight);
    }
  }
  buf.drawLine(x, y - 30, x + 1, y - 12, BRAIN.shadow);
  for (const s of [-1, 1]) {
    if (mood === 'sleepy') {
      buf.fillRect(x + s * 12 - 4, y + 5, 9, 2, p.outline);
      continue;
    }
    buf.fillCircle(x + s * 12, y + 4, 5, p.outline);
    buf.fillCircle(x + s * 12, y + 4, 4, '#ffffff');
    buf.fillRect(x + s * 12, y + 3, 3, 4, p.outline);
    if (mood === 'worried') buf.drawLine(x + s * 17, y - 3, x + s * 8, y - 6, p.outline, 2);
  }
  const open = talking ? 2 + Math.round(2 * Math.abs(Math.sin(t * 12))) : 2;
  buf.fillRect(x - 4, y + 13, 9, open + 1, p.outline);
  if (open > 2) buf.fillRect(x - 2, y + 12 + open, 5, 1, '#f0626e');
}

/** Bed frame, mattress and pillow. Draw the person next, then `drawBlanket`. */
export function drawBed(gfx, p) {
  gfx.groundShadow(82, 216, 74, 4);
  gfx.solid([smoothClosedPath([[8, 142], [15, 132], [22, 142], [22, 214], [8, 214]], 4)], WOOD, { outlineHex: p.outline, roundness: 5 });
  gfx.solid([[[14, 203], [152, 203], [152, 214], [14, 214]]], WOOD, { outlineHex: p.outline, roundness: 5 });
  gfx.solid([[[18, 184], [152, 184], [152, 204], [18, 204]]], LINEN, { outlineHex: p.outline, roundness: 7 });
  gfx.solid([smoothClosedPath([[19, 170], [32, 162], [60, 164], [77, 172], [79, 185], [46, 189], [18, 187]])], LINEN, { outlineHex: p.outline });
}

/** Breathing blanket; `kick` 0..1 throws its foot end into the air. */
export function drawBlanket(buf, gfx, p, t, kick = 0) {
  const b = Math.sin(t * 1.8) * 1.4;
  const k = kick * 22;
  gfx.solid(
    [smoothClosedPath([[73, 164 - b], [84, 154 - b], [112, 153 - b - k * 0.5], [140, 161 - k], [152, 176 - k * 0.4], [153, 198], [110, 201], [76, 197], [70, 182]])],
    BLANKET,
    { outlineHex: p.outline, roundness: 16 },
  );
  for (const [x, y] of [[92, 172], [108, 178], [126, 175], [92, 188], [126, 189], [142, 184]]) {
    buf.fillRect(x - 1, y, 3, 1, '#c8fff0');
    buf.fillRect(x, y - 1, 1, 3, '#c8fff0');
  }
}

/** Thought or speech bubble; `tail` lists the small trailing puffs as [x, y, r]. */
export function drawBubble(gfx, p, cx, cy, rx, ry, tail = [], fill = PAPER) {
  for (const [x, y, r] of tail) gfx.solid([ellipsePoints(x, y, r, r)], fill, { outlineHex: p.outline });
  gfx.solid([ellipsePoints(cx, cy, rx, ry, 2.6)], fill, { outlineHex: p.outline, roundness: 5 });
}

/** Warm tiled kitchen with a shelf of pots. Floor line sits at y = 196. */
export function drawKitchen(buf, gfx, p, t, seed) {
  for (let y = 0; y < 198; y += 8) gfx.ditherFill(0, y, 180, 8, '#4a3350', '#a0655c', y / 210);
  for (let y = 2; y < 196; y += 14) {
    buf.drawLine(0, y, 179, y, '#33213c', 1, 0.7);
    buf.drawLine(0, y + 1, 179, y + 1, '#ffcf9e', 1, 0.2);
    for (let x = 6; x < 180; x += 14) {
      buf.drawLine(x, y, x, y + 13, '#33213c', 1, 0.6);
      if (seededValue(`${seed}:tile`, x * 13 + y) > 0.72) buf.drawLine(x + 4, y + 7, x + 7, y + 4, '#ffe9c8', 1, 0.45);
    }
  }
  gfx.solid([[[70, 104], [158, 104], [158, 109], [70, 109]]], OAK, { outlineHex: p.outline, roundness: 2 });
  for (const [x, w, c] of [[84, 9, tone('#8c1c2c', '#e0364a', '#ff9a94')], [110, 11, STEEL], [137, 9, tone('#235a72', '#37929f', '#7fd8cf')]]) {
    gfx.solid([[[x - w, 88], [x + w, 88], [x + w - 1, 103], [x - w + 1, 103]]], c, { outlineHex: p.outline, roundness: 5 });
    gfx.solid([ellipsePoints(x, 87, w + 1, 3)], c, { outlineHex: p.outline });
    buf.fillRect(x - 1, 82, 3, 3, p.outline);
  }
  gfx.ditherFill(0, 196, 180, 124, '#4c2c30', '#6d4038', 0.45);
  for (let y = 204; y < 320; y += 14) buf.drawLine(0, y, 179, y, '#2c1820', 1, 0.8);
  for (const f of gfx.flakes({ seed: `${seed}:dust`, t, bounds: { x: 0, y: 60, w: 180, h: 130 }, count: 16, vy: -4, driftAmp: 4 })) buf.blendPixel(Math.round(f.x), Math.round(f.y), '#ffe9c8', 0.5);
}

/** Dark, softly dithered inside-the-body backdrop with a drifting neural web. */
export function drawInnerSpace(buf, gfx, t, seed, low = '#1a1436', high = '#4a2a5e') {
  for (let y = 0; y < 320; y += 16) gfx.ditherFill(0, y, 180, 16, low, high, y / 300);
  const nodes = Array.from({ length: 17 }, (_, i) => [seededValue(`${seed}:web`, i * 2) * 180, 44 + seededValue(`${seed}:web`, i * 2 + 1) * 180]);
  nodes.forEach(([x, y], i) => {
    const [nx, ny] = nodes[(i + 5) % nodes.length];
    buf.drawLine(x, y, nx, ny, '#6a4c9c', 1, 0.5);
    const k = (t * 0.5 + i * 0.13) % 1;
    buf.fillRect(Math.round(x + (nx - x) * k), Math.round(y + (ny - y) * k), 2, 2, '#c9a4ff');
    buf.fillCircle(x, y, 2, '#8a68c4');
  });
}

/** Landmarks of `drawHeadSection`, for signals and callouts. */
export const HEAD = Object.freeze({ brain: [66, 106], palate: [104, 139], lips: [126, 150], ear: [50, 152], cochlea: [64, 145], throat: [84, 188], forehead: [116, 96] });

/**
 * A big head in profile, facing right and sliced open: skull, brain, mouth and inner ear.
 * `open` 0..1 opens the jaw, `tongueUp` 0..1 presses the tongue to the roof of the mouth.
 */
export function drawHeadSection(buf, gfx, p, t, { open = 0, tongueUp = 0, ear = false, talking = false, mood = 'calm', shake = 0 } = {}) {
  const j = open * 7;
  const s = Math.round(Math.sin(t * 40) * shake);
  gfx.solid(
    [smoothClosedPath([[72 + s, 60], [102 + s, 67], [121 + s, 90], [124 + s, 108], [123 + s, 118], [138 + s, 134], [127 + s, 140], [131 + s, 146], [122, 150 + j * 0.3], [130, 155 + j], [123, 161 + j], [126, 172 + j], [112, 182 + j], [97, 188], [96, 220], [102, 330], [32, 330], [40, 210], [38, 178], [22 + s, 150], [15 + s, 112], [32 + s, 76]])],
    SKIN,
    { outlineHex: p.outline, roundness: 8, ambient: 0.2 },
  );
  gfx.solid([smoothClosedPath([[72, 72], [98, 77], [112, 98], [113, 126], [114, 142], [116, 164 + j], [106, 175 + j], [88, 181], [88, 330], [46, 330], [52, 182], [40, 160], [26, 140], [24, 112], [38, 82]])], FLESH, { outlineHex: '#6b2346', roundness: 12 });
  gfx.solid([ellipsePoints(68, 107, 47, 38, 2.2)], BONE, { outlineHex: '#6b2346', roundness: 5 });
  gfx.solid([ellipsePoints(68, 107, 42, 33, 2.2)], tone('#3a1840', '#5a2450', '#7d3a64'), {});
  // Jaw bone, mouth cavity, tongue, teeth
  gfx.solid([limbPolygons([[70, 158], [80, 172 + j * 0.5], [112, 170 + j]], 7, 7)].flat(), BONE, { outlineHex: '#6b2346' });
  gfx.solid([smoothClosedPath([[126, 148], [116, 141], [100, 139], [86, 143], [80, 156], [84, 166], [104, 162 + j], [122, 155 + j]])], tone('#2c0c20', '#4a1630', '#6b2346'), { outlineHex: '#34122a' });
  const lift = tongueUp * 10;
  gfx.solid([smoothClosedPath([[82, 164], [88, 154 - lift * 0.6], [101, 151 - lift + j * 0.4], [113, 153 - lift * 0.8 + j * 0.7], [116, 157 - lift * 0.4 + j], [104, 163 + j], [90, 166]])], tone('#b03a5a', '#ee7a8a', '#ffc0c0'), { outlineHex: '#34122a' });
  for (const [x, y] of [[111, 143], [112, 154 + j]]) buf.fillRect(x, Math.round(y), 4, 5, '#fffaf0');
  drawBrain(buf, gfx, p, HEAD.brain[0] + s, HEAD.brain[1], t, { talking, mood });
  if (!ear) return;
  gfx.solid([smoothClosedPath([[38, 144], [44, 136], [53, 139], [55, 150], [48, 164], [41, 160]])], SKIN, { outlineHex: p.outline });
  buf.drawLine(44, 144, 49, 148, SKIN.shadow, 2);
  buf.drawLine(49, 148, 46, 156, SKIN.shadow, 2);
  gfx.solid([ellipsePoints(66, 148, 9, 9)], tone('#4c3aa0', '#8f7ae8', '#d4c8ff'), { outlineHex: p.outline });
  for (let i = 0; i < 44; i += 1) buf.setPixel(Math.round(66 + Math.cos(i * 0.28) * (7 - i * 0.14)), Math.round(148 + Math.sin(i * 0.28) * (7 - i * 0.14)), '#2c1f70');
}

/** Dots travelling along a polyline; `spots` of them at `speed` lengths per second. */
export function drawRoute(buf, points, t, color, { spots = 6, speed = 0.5, r = 2 } = {}) {
  const seg = points.slice(1).map((q, i) => Math.hypot(q[0] - points[i][0], q[1] - points[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const at = (d) => {
    let i = 0;
    while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const u = Math.min(1, d / seg[i]);
    return [points[i][0] + (points[i + 1][0] - points[i][0]) * u, points[i][1] + (points[i + 1][1] - points[i][1]) * u];
  };
  for (let d = 0; d < total; d += 4) buf.fillRect(Math.round(at(d)[0]), Math.round(at(d)[1]), 1, 1, color, 0.7);
  for (let i = 0; i < spots; i += 1) {
    const [x, y] = at(((t * speed + i / spots) % 1) * total);
    buf.fillCircle(x, y, r + 1, '#170f1d');
    buf.fillCircle(x, y, r, color);
    buf.fillRect(Math.round(x), Math.round(y - 1), 1, 1, '#ffffff');
  }
}

/** Ice cream cone; (x, y) is the point of the cone. */
export function drawIceCream(gfx, p, x, y, scale = 1, bitten = 0) {
  const at = (dx, dy) => [x + dx * scale, y + dy * scale];
  gfx.solid([[at(-7, -20), at(7, -20), at(1, 0), at(-1, 0)]], tone('#a5602a', '#e0a050', '#ffd890'), { outlineHex: p.outline, roundness: 4 });
  gfx.solid([ellipsePoints(...at(0, -25), 9 * scale, 8 * scale)], tone('#c94f86', '#ff9cc4', '#ffe0ee'), { outlineHex: p.outline });
  if (bitten < 0.5) gfx.solid([ellipsePoints(...at(0, -34), 7 * scale, 6.5 * scale)], tone('#4aa090', '#9ceed8', '#eafff8'), { outlineHex: p.outline });
}
