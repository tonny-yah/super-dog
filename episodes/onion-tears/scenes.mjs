/**
 * Episode (Vietnamese): "Vì sao cắt hành lại chảy nước mắt?"
 * Kitchen hook, a dive into split onion cells, the eye raising the alarm and flushing, the blade
 * experiment, the tip, and a glitch_rewind loop.
 * Pure stateless seek(t) PixelBuffer(180x320) art: no Math.random(), no cross-frame state.
 *
 * Facts: cutting lets enzymes meet sulfur compounds and form volatile propanethial S-oxide, which
 * triggers corneal nerves and tears; blunter or faster blades eject more and faster droplets
 * (Wu et al. 2025, arXiv 2505.06016). That study counted droplets, not tears, so the tip is hedged.
 */

import { clamp, easeOutCubic, lerp } from '../../engine/core/easing.mjs';
import { ellipsePoints, smoothClosedPath } from '../../engine/gfx/shading.mjs';
import { STEEL, WOOD, drawVignette, tone } from '../../engine/gfx/workshop.mjs';
import { NERVE, SKIN, drawInnerSpace, drawKitchen, drawRoute } from '../../engine/gfx/homelife.mjs';

const ONION = tone('#8a3a80', '#d07ac4', '#ffd4f6');
const FLESH = tone('#b8a8c8', '#f0e6f6', '#ffffff');
const STING = tone('#6a9a1e', '#b8e03c', '#f4ffa8');
const TEAR = '#8fe6ff';

function drawCounter(gfx, p, y = 192) {
  gfx.solid([[[-4, y], [184, y], [184, y + 9], [-4, y + 9]]], tone('#8c9ab4', '#dfe8f4', '#ffffff'), { outlineHex: p.outline, roundness: 3 });
  gfx.solid([[[-4, y + 9], [184, y + 9], [184, y + 90], [-4, y + 90]]], WOOD, { outlineHex: p.outline, roundness: 5 });
}

/** Half onion lying cut side up to the viewer. */
function drawOnion(buf, gfx, p, x, y, r) {
  gfx.solid([smoothClosedPath([[x - r, y], [x - r * 0.7, y - r * 0.75], [x - r * 0.15, y - r * 0.95], [x, y - r * 1.3], [x + r * 0.15, y - r * 0.95], [x + r * 0.7, y - r * 0.75], [x + r, y], [x + r * 0.6, y + r * 0.7], [x, y + r * 0.85], [x - r * 0.6, y + r * 0.7]])], ONION, { outlineHex: p.outline });
  for (let i = 0; i < 4; i += 1) {
    const k = 0.84 - i * 0.2;
    gfx.solid([ellipsePoints(x, y, r * k, r * k * 0.82)], FLESH, { outlineHex: i ? '#c47ac0' : '#a050a0', roundness: 3, ambient: 0.4 });
  }
}

function drawKnife(gfx, p, x, y, len, blunt = false) {
  gfx.solid([[[x, y - 9], [x + len, y - 9], [x + len, y], [x + 7, y], [x + (blunt ? 0 : 2), y - 4]]], blunt ? tone('#5a4a44', '#94827a', '#c8b8ac') : STEEL, { outlineHex: p.outline, roundness: 3 });
  gfx.solid([[[x + len, y - 10], [x + len + 20, y - 9], [x + len + 20, y - 2], [x + len, y - 2]]], WOOD, { outlineHex: p.outline, roundness: 3 });
}

/** Sting droplets thrown up from (x, y). */
function spray(buf, gfx, x, y, t, n, reach) {
  for (let i = 0; i < n; i += 1) {
    const u = (t * 0.9 + i / n) % 1;
    const a = -Math.PI / 2 + (((i * 7) % n) / n - 0.5) * 2.2;
    const px = x + Math.cos(a) * reach * u;
    const py = y + Math.sin(a) * reach * u + 14 * u * u;
    buf.fillCircle(px, py, 2, '#40600c');
    buf.fillCircle(px, py, 1.3, i % 3 ? STING.mid : STING.highlight);
  }
}

function drawCook(buf, state, { chop = true, calm = false, callouts = true } = {}) {
  const { gfx, palette: p, t, seed } = state;
  drawKitchen(buf, gfx, p, t, seed);
  const x = 50;
  gfx.character({ x, y: 213, t, talking: state.isSpeaking, expression: calm ? 'happy' : 'pain', pose: calm ? 'wave' : 'idle', rim: '#ffcf9e', outlineHex: p.outline });
  if (!calm) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        const u = (t * 1.3 + i / 3 + (s > 0 ? 0.16 : 0)) % 1;
        gfx.droplet({ x: x + s * (11 + u * 13), y: 158 + u * u * 34 - u * 8, size: 4, t, phase: i, outlineHex: p.outline });
      }
    }
  }
  drawCounter(gfx, p);
  gfx.solid([[[74, 185], [152, 185], [152, 192], [74, 192]]], WOOD, { outlineHex: p.outline, roundness: 2 });
  drawOnion(buf, gfx, p, 100, 170, 17);
  const cut = chop ? Math.abs(Math.sin(t * (calm ? 2 : 7))) * 14 : 8;
  drawKnife(gfx, p, 96, 156 - cut, 32);
  if (!calm) spray(buf, gfx, 100, 152, t, 12, 46);
  drawVignette(gfx);
  if (callouts && !calm) state.ui.callout({ label: 'KHÓC NHƯ MƯA', targetX: 40, targetY: 152, labelX: 14, labelY: 100, color: TEAR });
  if (callouts && calm) state.ui.callout({ label: 'DAO BÉN', targetX: 112, targetY: 144, labelX: 100, labelY: 116, color: '#eef6ff' });
}

function drawCells(buf, state) {
  const { gfx, palette: p, t, beatIndex, beatProgress } = state;
  for (let y = 0; y < 320; y += 16) gfx.ditherFill(0, y, 180, 16, '#4a2050', '#8a4a88', y / 320);
  const cutDepth = beatIndex ? easeOutCubic(clamp(beatProgress * 3, 0, 1)) : 0;
  const part = cutDepth * 11;
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const cx = -4 + c * 48 + (r % 2) * 12;
      const cy = 78 + r * 45;
      const s = cx < 78 ? -1 : 1;
      const x = cx + s * part;
      gfx.solid([ellipsePoints(x, cy, 23, 20.5, 3.4)], ONION, { outlineHex: p.outline, roundness: 5 });
      gfx.solid([ellipsePoints(x, cy, 18.5, 16, 3.2)], tone('#a878b8', '#dcb6e4', '#f8e4ff'), {});
      // Sulfur compound floats in the cell; the enzyme waits in its own sealed sac
      gfx.solid([ellipsePoints(x + 7, cy + 4, 8, 8)], tone('#2a7c98', '#56bcd0', '#d4fbff'), { outlineHex: '#3a2050' });
      buf.fillCircle(x + 7 + Math.sin(t * 3 + c) * 2, cy + 4 + Math.cos(t * 2 + r) * 2, 3, '#fff6a8');
      for (let i = 0; i < 4; i += 1) buf.fillCircle(x - 9 + (i % 2) * 6 + Math.sin(t * 2 + i + c), cy - 8 + i * 5, 2, '#e0364a');
    }
  }
  if (beatIndex) {
    const y = lerp(40, 196, cutDepth);
    gfx.ditherFill(72, 0, 12, Math.max(1, Math.round(y)), '#3a1440', '#5a2460', 0.5);
    gfx.solid([[[69, -10], [87, -10], [86, y - 14], [78, y], [70, y - 14]]], STEEL, { outlineHex: p.outline, roundness: 4 });
    if (cutDepth > 0.6) {
      for (let i = 0; i < 9; i += 1) {
        const u = (t * 0.55 + i / 9) % 1;
        gfx.gasCloud({ x: 78 + (i % 2 ? 1 : -1) * (14 + u * 34), y: 196 - i * 13 - u * 26, radius: 4 + u * 5, t, phase: i, tone: STING });
      }
      state.ui.callout({ label: 'CHẤT CAY MẮT', targetX: 104, targetY: 132, labelX: 92, labelY: 86, color: STING.highlight });
    }
  } else {
    state.ui.callout({ label: 'ENZYME', targetX: 63, targetY: 126, labelX: 84, labelY: 100, color: '#d4fbff' });
    state.ui.callout({ label: 'CHẤT LƯU HUỲNH', targetX: 38, targetY: 164, labelX: 14, labelY: 190, color: '#ff9a94' });
  }
  drawVignette(gfx);
}

function drawEye(buf, state) {
  const { gfx, palette: p, t, beatIndex, beatProgress, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#3a1a34', '#7a3a48');
  const x = 78;
  const y = 140;
  gfx.solid([ellipsePoints(x, y + 4, 72, 58, 2.3)], SKIN, { outlineHex: p.outline, roundness: 16 });
  // Brow
  gfx.solid([smoothClosedPath([[24, 98], [50, 85], [92, 83], [132, 97], [92, 92], [52, 94]])], tone('#1d1830', '#3a3052', '#6a5a8c'), { outlineHex: p.outline });
  const squint = beatIndex ? 0.72 + 0.1 * Math.sin(t * 9) : 1;
  const ry = 26 * squint;
  gfx.solid([smoothClosedPath([[x - 50, y + 4], [x - 26, y - ry * 0.8], [x + 4, y - ry], [x + 32, y - ry * 0.7], [x + 50, y + 2], [x + 28, y + ry * 0.75], [x, y + ry * 0.9], [x - 28, y + ry * 0.7]])], tone('#c8b8cc', '#fff4f4', '#ffffff'), { outlineHex: p.outline, roundness: 8 });
  const irisR = Math.min(17, ry * 0.85);
  gfx.solid([ellipsePoints(x + 2, y, irisR, irisR)], tone('#3a2a7a', '#7a5cc8', '#c4b0ff'), { outlineHex: p.outline });
  buf.fillCircle(x + 2, y, 7, p.outline);
  buf.fillCircle(x - 3, y - 5, 3, '#ffffff');
  // Red veins
  const red = beatIndex ? 1 : clamp(beatProgress * 1.5, 0, 1);
  for (const [dx, dy, s] of [[-42, 2, 1], [-38, 8, 1], [42, 0, -1], [36, 8, -1]]) for (let i = 0; i < 15 * red; i += 1) buf.blendPixel(x + dx + s * i, Math.round(y + dy + Math.sin(i * 0.8) * 2), '#e0364a', 0.85);
  if (!beatIndex) {
    for (let i = 0; i < 6; i += 1) {
      const u = (t * 0.35 + i / 6) % 1;
      gfx.gasCloud({ x: lerp(10 + i * 26, x + (i - 2.5) * 9, u), y: lerp(214, y + 16, u), radius: 6, t, phase: i, tone: STING });
    }
    if (beatProgress > 0.35) {
      drawRoute(buf, [[92, 132], [112, 112], [132, 88], [150, 74]], t, NERVE.highlight, { spots: 5, speed: 1.1, r: 3 });
      state.ui.callout({ label: 'BÁO ĐỘNG!', targetX: 130, targetY: 92, labelX: 104, labelY: 100, color: NERVE.highlight });
    }
  } else {
    // Tear gland above the outer corner, flushing over the eye
    gfx.solid([smoothClosedPath([[100, 98], [118, 94], [134, 104], [130, 116], [114, 114]])], tone('#b04a6a', '#f08ca0', '#ffd0d4'), { outlineHex: p.outline });
    drawRoute(buf, [[116, 110], [104, 126], [84, 142], [60, 154]], t, TEAR, { spots: 7, speed: 0.8, r: 3 });
    for (const dx of [-34, -8, 18]) {
      for (let i = 0; i < 2; i += 1) {
        const u = (t * 0.7 + i / 2 + dx * 0.013 + 1) % 1;
        gfx.droplet({ x: x + dx, y: y + 26 + u * 50, size: 7, t, phase: i + dx, stretch: 1.2, outlineHex: p.outline });
      }
    }
    state.ui.callout({ label: 'TUYẾN LỆ', targetX: 118, targetY: 104, labelX: 108, labelY: 72, color: '#ffd0d4' });
  }
  drawVignette(gfx);
}

function drawTest(buf, state) {
  const { gfx, palette: p, t, seed } = state;
  drawKitchen(buf, gfx, p, t, seed);
  gfx.ditherFill(0, 60, 180, 160, null, '#1a1024cc', 0.75);
  for (const [y, blunt] of [[126, false], [200, true]]) {
    gfx.ditherFill(8, y - 52, 145, 62, '#241a38', '#3a2a50', 0.5);
    buf.drawLine(8, y - 52, 152, y - 52, '#ffcf9e', 1, 0.6);
    gfx.solid([[[8, y + 4], [152, y + 4], [152, y + 10], [8, y + 10]]], WOOD, { outlineHex: p.outline, roundness: 3 });
    drawOnion(buf, gfx, p, 66, y - 10, 15);
    const cut = Math.abs(Math.sin(t * (blunt ? 8 : 2.4))) * 12;
    drawKnife(gfx, p, 60, y - 24 - cut, 40, blunt);
    spray(buf, gfx, 66, y - 24, t * (blunt ? 1.5 : 0.7), blunt ? 26 : 4, blunt ? 44 : 18);
  }
  drawVignette(gfx);
  state.ui.callout({ label: 'BÉN, CHẬM', targetX: 100, targetY: 94, labelX: 110, labelY: 82, color: '#eef6ff' });
  state.ui.callout({ label: 'CÙN, NHANH', targetX: 100, targetY: 168, labelX: 110, labelY: 156, color: '#ff9a94' });
}

const stingMeter = (from, to) => [{ label: 'CAY MẮT', from, to, color: '#b8e03c' }];

export const episode = {
  scenes: [
    {
      id: 'onion-hook',
      transitionIn: 'none',
      hudTime: { icon: 'clock', label: 'NẤU CƠM' },
      meters: stingMeter(0.2, 1),
      dialogue: 'CÓ BUỒN GÌ ĐÂU MÀ CẮT HÀNH CỨ KHÓC NHƯ MƯA?!',
      ttsText: 'Có buồn gì đâu mà cắt hành cứ khóc như mưa?',
      minDuration: 3.6,
      sfxCues: [{ at: 0.1, name: 'jab' }, { at: 0.3, name: 'jab' }, { at: 0.5, name: 'alert' }],
      draw: drawCook,
    },
    {
      id: 'inside-onion',
      transitionIn: 'zoom_dive',
      beats: [
        {
          id: 'sealed',
          hudTime: { icon: 'pause', label: 'TRONG CỦ HÀNH' },
          meters: [],
          dialogue: 'TRONG HÀNH, ENZYME VÀ CHẤT LƯU HUỲNH BỊ NHỐT RIÊNG.',
          ttsText: 'Trong hành, en-zim và chất lưu huỳnh bị nhốt riêng.',
          minDuration: 4,
          sfxCues: [{ at: 0.05, name: 'zoom_whoosh' }],
        },
        {
          id: 'burst',
          hudTime: { icon: 'play', label: 'DAO CẮT XUỐNG' },
          meters: stingMeter(0, 0.6),
          dialogue: 'DAO CẮT VỠ TẾ BÀO, CHÚNG GẶP NHAU TẠO RA CHẤT CAY MẮT.',
          ttsText: 'Dao cắt vỡ tế bào, chúng gặp nhau, tạo ra chất cay mắt.',
          minDuration: 4,
          sfxCues: [{ at: 0.1, name: 'crack' }, { at: 0.4, name: 'spark' }],
        },
      ],
      draw: drawCells,
    },
    {
      id: 'eye-alarm',
      transitionIn: 'hard_cut',
      beats: [
        {
          id: 'nerve',
          hudTime: { icon: 'play', label: 'BAY VÀO MẮT' },
          meters: stingMeter(0.4, 1),
          dialogue: 'CHẤT NÀY BAY TỚI MẮT, DÂY THẦN KINH BÁO ĐỘNG NGAY.',
          ttsText: 'Chất này bay tới mắt, dây thần kinh báo động ngay.',
          minDuration: 3.8,
          sfxCues: [{ at: 0.35, name: 'alert' }],
        },
        {
          id: 'flush',
          hudTime: { icon: 'ff', label: 'XẢ NƯỚC!' },
          meters: stingMeter(1, 0.6),
          dialogue: 'TUYẾN LỆ LIỀN XẢ NƯỚC MẮT ĐỂ RỬA TRÔI NÓ ĐI.',
          ttsText: 'Tuyến lệ liền xả nước mắt để rửa trôi nó đi.',
          minDuration: 3.6,
          sfxCues: [{ at: 0.15, name: 'pop' }, { at: 0.5, name: 'pop' }],
        },
      ],
      draw: drawEye,
    },
    {
      id: 'blade-test',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'ff', label: 'THÍ NGHIỆM' },
      meters: [],
      dialogue: 'THÍ NGHIỆM CHO THẤY DAO CÙN, CẮT NHANH BẮN NHIỀU GIỌT HƠN.',
      ttsText: 'Thí nghiệm cho thấy dao cùn, cắt nhanh, bắn nhiều giọt hơn.',
      minDuration: 4,
      sfxCues: [{ at: 0.15, name: 'jab' }, { at: 0.4, name: 'jab' }],
      draw: drawTest,
    },
    {
      id: 'sharp-tip',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'MẸO NHỎ' },
      meters: stingMeter(0.6, 0.2),
      dialogue: 'MÀI DAO THẬT BÉN RỒI CẮT CHẬM, CÓ THỂ ĐỠ CAY HƠN ĐÓ!',
      ttsText: 'Mài dao thật bén rồi cắt chậm, có thể đỡ cay hơn đó!',
      minDuration: 3.8,
      sfxCues: [{ at: 0.5, name: 'ding' }],
      draw(buf, state) {
        drawCook(buf, state, { calm: true });
      },
    },
    {
      id: 'rewind-loop',
      transitionIn: 'glitch_rewind',
      hudTime: { icon: 'rewind', label: 'TUA LẠI' },
      meters: [],
      dialogue: '',
      minDuration: 1.4,
      sfxCues: [{ at: 0.1, name: 'glitch_rewind' }],
      draw(buf, state) {
        drawCook(buf, state, { calm: true, callouts: false });
      },
    },
  ],
};
