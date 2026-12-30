/**
 * Episode (Vietnamese): "Vì sao ăn kem lại buốt lên óc?"
 * Ice cream hook, the frozen-brain myth, a sliced-open head with the palate, nerve and misplaced pain,
 * the open debate, the warm-tongue fix, and a glitch_rewind loop.
 * Pure stateless seek(t) PixelBuffer(180x320) art: no Math.random(), no cross-frame state.
 *
 * Facts: cold on the palate, vessel changes and the trigeminal nerve are the leading account but the
 * mechanism is still debated (PMC6611440; uclahealth.org "The physiology of the ice cream headache");
 * pain is referred to the forehead or temples and usually lasts seconds to under five minutes
 * (houstonmethodist.org, "what causes brain freeze"); pressing a warm tongue to the palate is the
 * common advice (Wake Forest Baptist, Johns Hopkins).
 */

import { clamp, easeOutCubic, lerp } from '../../engine/core/easing.mjs';
import { ellipsePoints, limbPolygons } from '../../engine/gfx/shading.mjs';
import { CROSS, drawVignette, tone } from '../../engine/gfx/workshop.mjs';
import {
  BANG, NERVE, QUESTION, SKIN, drawBrain, drawBubble, drawHeadSection, drawIceCream, drawInnerSpace, drawKitchen, drawRoute,
} from '../../engine/gfx/homelife.mjs';

const ICE = tone('#4a8fc8', '#a4dcf4', '#f4ffff');
const VESSEL = tone('#7d1630', '#d6334a', '#ff8a80');
const COLD = '#a4ecff';
const PAIN = '#ff5a5a';

/** Jagged cold bolts around a point. */
function bolts(buf, x, y, r, t, color, n = 7) {
  for (let i = 0; i < n; i += 1) {
    const a = Math.PI * (1.08 + (i / (n - 1)) * 0.84);
    const d = r + ((t * 16 + i * 3) % 6);
    const c = Math.cos(a);
    const s = Math.sin(a);
    buf.drawLine(x + c * d, y + s * d, x + c * (d + 5) - s * 2, y + s * (d + 5) + c * 2, color, 2);
    buf.drawLine(x + c * (d + 5) - s * 2, y + s * (d + 5) + c * 2, x + c * (d + 11), y + s * (d + 11), color, 2);
  }
}

function snow(buf, gfx, t, seed) {
  for (const f of gfx.flakes({ seed: `${seed}:snow`, t, bounds: { x: 4, y: 58, w: 150, h: 150 }, count: 22, vy: 12, driftAmp: 6 })) {
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    buf.fillRect(x - 1, y, 3, 1, '#eaffff', 0.8);
    buf.fillRect(x, y - 1, 1, 3, '#eaffff', 0.8);
  }
}

const lead = (state, o) => state.gfx.character({ x: 58, y: 213, t: state.t, talking: state.isSpeaking, rim: '#ffcf9e', outlineHex: state.palette.outline, ...o });

/** The lead's arm holding out a big cone; `x` is the cone's point. */
function holdCone(state, x, bitten) {
  const { gfx, palette: p } = state;
  drawIceCream(gfx, p, x, 200, 1.7, bitten);
  gfx.solid(limbPolygons([[x - 37, 181], [x - 24, 189], [x - 9, 186]], 9, 9), tone('#a8342f', '#e4603b', '#ffa55c'), { outlineHex: p.outline });
  gfx.solid([ellipsePoints(x - 1, 185, 7, 6)], SKIN, { outlineHex: p.outline });
}

function drawHook(buf, state) {
  const { gfx, palette: p, t, beatProgress: k, seed } = state;
  drawKitchen(buf, gfx, p, t, seed);
  const hit = k > 0.3;
  if (hit) snow(buf, gfx, t, seed);
  lead(state, { x: 58 + (hit ? Math.round(Math.sin(t * 45)) : 0), expression: hit ? 'pain' : 'happy', pose: 'idle' });
  holdCone(state, 106, hit ? 1 : 0);
  if (hit) {
    bolts(buf, 58, 150, 36, t, COLD);
    state.ui.callout({ label: 'BUỐT QUÁ!', targetX: 58, targetY: 130, labelX: 92, labelY: 116, color: COLD });
  }
  drawVignette(gfx);
}

function drawMyth(buf, state) {
  const { gfx, palette: p, t, beatProgress: k, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#14264a', '#3a5a8c');
  const crack = k > 0.45;
  if (!crack) gfx.solid([ellipsePoints(78, 140, 60, 52, 4.5)], ICE, { outlineHex: p.outline, roundness: 9 });
  drawBrain(buf, gfx, p, 78, 138, t, { mood: crack ? 'calm' : 'worried', talking: crack && state.isSpeaking });
  if (!crack) {
    gfx.ditherFill(24, 94, 108, 92, null, '#a4dcf488', 0.5);
    for (let i = 0; i < 12; i += 1) buf.drawLine(30 + i, 118 - i * 2, 33 + i, 115 - i * 2, '#ffffff', 2);
  } else {
    const u = clamp((k - 0.45) * 3, 0, 1);
    for (const s of gfx.particleBurst({ seed: `${seed}:ice`, t: u * 1.2, originX: 78, originY: 140, count: 34, speed: 80, gravity: 60, life: 1.3, spread: Math.PI * 2, baseAngle: 0 })) buf.fillRect(Math.round(s.x), Math.round(s.y), 3, 3, s.size > 1 ? '#f4ffff' : '#a4dcf4', s.alpha);
    gfx.sprite(CROSS, { R: '#ff4a55' }, 118, 84, { scale: 3, outlineHex: '#ffffff' });
  }
  snow(buf, gfx, t, seed);
  drawVignette(gfx);
  state.ui.callout({ label: crack ? 'NÃO VẪN ẤM' : 'NÃO ĐÔNG ĐÁ?', targetX: 70, targetY: 110, labelX: 20, labelY: 78, color: crack ? '#ffc6cc' : COLD });
}

function drawInside(buf, state) {
  const { gfx, palette: p, t, beatIndex, beatProgress: k, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#1c1840', '#3c3a70');
  drawHeadSection(buf, gfx, p, t, { open: beatIndex === 0 ? 0.9 : 0.25, mood: beatIndex ? 'worried' : 'calm', talking: beatIndex === 2 && state.isSpeaking, shake: beatIndex === 2 && k > 0.35 ? 1 : 0 });
  // Vessels hugging the palate: squeeze, then widen
  const squeeze = beatIndex === 0 ? clamp((k - 0.3) * 4, 0, 1) - clamp((k - 0.6) * 4, 0, 1) * 1.7 : -0.7;
  gfx.solid(limbPolygons([[78, 144], [90, 137], [104, 134], [118, 137]], 5 - squeeze * 2.4, 4 - squeeze * 2), VESSEL, { outlineHex: '#34122a' });
  if (beatIndex === 0) {
    const arrive = easeOutCubic(clamp(k * 3, 0, 1));
    gfx.solid([ellipsePoints(lerp(160, 103, arrive), 149, 11, 7)], tone('#c94f86', '#ff9cc4', '#ffe0ee'), { outlineHex: p.outline });
    for (let i = 0; i < 8; i += 1) {
      const u = (t * 1.1 + i / 8) % 1;
      if (arrive > 0.9) buf.fillRect(Math.round(90 + i * 4), Math.round(144 - u * 12), 1, 3, COLD, 1 - u);
    }
    state.ui.callout({ label: 'VÒM MIỆNG', targetX: 104, targetY: 138, labelX: 100, labelY: 198, color: COLD });
    if (k > 0.35) state.ui.callout({ label: k < 0.62 ? 'MẠCH MÁU CO' : 'RỒI GIÃN RA', targetX: 90, targetY: 137, labelX: 12, labelY: 178, color: VESSEL.highlight });
  } else {
    const path = [[104, 136], [86, 140], [70, 144], [52, 136], [44, 124]];
    gfx.solid(limbPolygons([[108, 137], [86, 142], [70, 145], [53, 137], [45, 126]], 4, 5), NERVE, { outlineHex: p.outline });
    drawRoute(buf, path, t, PAIN, { spots: 5, speed: 0.9, r: 3 });
    if (beatIndex === 1) state.ui.callout({ label: 'DÂY THẦN KINH SỐ 5', targetX: 72, targetY: 145, labelX: 14, labelY: 184, color: NERVE.highlight });
    else {
      gfx.radarPulse(118, 94, 26, (t * 1.3) % 1, PAIN);
      buf.fillCircle(118, 94, 6 + Math.sin(t * 9), PAIN, 0.75);
      gfx.sprite(BANG, { Q: PAIN }, 134, 76, { scale: 3, outlineHex: p.outline });
      state.ui.callout({ label: 'THẤY ĐAU Ở TRÁN', targetX: 118, targetY: 94, labelX: 12, labelY: 66, color: '#ff9a94' });
      state.ui.callout({ label: 'LẠNH Ở ĐÂY MÀ', targetX: 104, targetY: 140, labelX: 92, labelY: 198, color: COLD });
    }
  }
  drawVignette(gfx);
}

function drawDebate(buf, state) {
  const { gfx, palette: p, t, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#1d2a48', '#43608c');
  gfx.ditherFill(0, 196, 180, 124, '#232b44', '#36435f', 0.45);
  const turn = Math.floor(t * 1.4) % 2;
  gfx.character({ x: 42, y: 213, t, view: 'right', talking: turn === 0, expression: turn ? 'think' : 'happy', pose: turn ? 'think' : 'point', outfit: 'labcoat', hairStyle: 'bob', hair: 'brown', rim: '#a9d8ff', outlineHex: p.outline });
  gfx.character({ x: 118, y: 213, t, seed: 1.7, view: 'left', talking: turn === 1, expression: turn ? 'happy' : 'think', pose: turn ? 'point' : 'think', outfit: 'labcoat', hairStyle: 'short', skin: 'tan', rim: '#a9d8ff', outlineHex: p.outline });
  drawBubble(gfx, p, 44, 102, 25, 17, [[46, 122, 3]]);
  drawBubble(gfx, p, 114, 102, 25, 17, [[112, 122, 3]]);
  gfx.solid(limbPolygons([[28, 104], [38, 99], [50, 105], [60, 100]], 7, 7), VESSEL, { outlineHex: p.outline });
  gfx.solid(limbPolygons([[98, 100], [108, 105], [120, 99], [130, 104]], 4, 4), NERVE, { outlineHex: p.outline });
  gfx.sprite(QUESTION, { Q: '#ffe45e' }, 72, 132 + Math.round(Math.sin(t * 5) * 2), { scale: 3, outlineHex: p.outline });
  drawVignette(gfx);
  state.ui.callout({ label: 'DO MẠCH MÁU?', targetX: 44, targetY: 90, labelX: 14, labelY: 72, color: VESSEL.highlight });
  state.ui.callout({ label: 'DO THẦN KINH?', targetX: 114, targetY: 90, labelX: 92, labelY: 72, color: NERVE.highlight });
}

function drawFix(buf, state) {
  const { gfx, palette: p, t, beatProgress: k, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#4a2030', '#8c4a3c');
  const up = easeOutCubic(clamp((k - 0.2) * 3, 0, 1));
  drawHeadSection(buf, gfx, p, t, { open: 0.1, tongueUp: up, mood: up > 0.8 ? 'calm' : 'worried' });
  if (up > 0.6) for (let i = 0; i < 7; i += 1) {
    const u = (t * 0.8 + i / 7) % 1;
    buf.fillCircle(88 + i * 5 + Math.sin(u * 8 + i) * 2, 142 - u * 16, 1.6, i % 2 ? '#ffb347' : '#ffe45e', 1 - u);
  }
  drawVignette(gfx);
  state.ui.callout({ label: 'LƯỠI ẤM ÁP LÊN', targetX: 102, targetY: 144, labelX: 92, labelY: 198, color: '#ffe45e' });
}

function drawEnd(buf, state, { callouts = true } = {}) {
  const { gfx, palette: p, t, seed } = state;
  drawKitchen(buf, gfx, p, t, seed);
  lead(state, { x: 70, expression: 'happy', pose: 'idle' });
  holdCone(state, 118, 0);
  for (let i = 0; i < 5; i += 1) buf.fillRect(Math.round(102 + ((i * 17) % 38)), Math.round(124 + ((i * 29) % 56) + Math.sin(t * 3 + i) * 2), 2, 2, '#fff6c8');
  drawVignette(gfx);
  if (callouts) state.ui.callout({ label: 'ĂN CHẬM THÔI', targetX: 118, targetY: 142, labelX: 94, labelY: 114, color: '#ffe0ee' });
}

const painMeter = (from, to) => [{ label: 'BUỐT', from, to, color: '#a4ecff' }];

export const episode = {
  scenes: [
    {
      id: 'freeze-hook',
      transitionIn: 'none',
      hudTime: { icon: 'ff', label: 'ĂN VỘI' },
      meters: painMeter(0.05, 1),
      dialogue: 'ĂN KEM NHANH MỘT CHÚT MÀ BUỐT LÊN TẬN ÓC?!',
      ttsText: 'Ăn kem nhanh một chút mà buốt lên tận óc?',
      minDuration: 3.6,
      sfxCues: [{ at: 0.05, name: 'pop' }, { at: 0.3, name: 'alert' }],
      draw: drawHook,
    },
    {
      id: 'frozen-myth',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'pause', label: 'TIN ĐỒN' },
      meters: [],
      dialogue: 'YÊN TÂM, NÃO CỦA BẠN KHÔNG HỀ BỊ ĐÔNG ĐÁ ĐÂU!',
      ttsText: 'Yên tâm, não của bạn không hề bị đông đá đâu!',
      minDuration: 3.6,
      sfxCues: [{ at: 0.45, name: 'crack' }],
      draw: drawMyth,
    },
    {
      id: 'inside-head',
      transitionIn: 'zoom_dive',
      beats: [
        {
          id: 'palate',
          hudTime: { icon: 'play', label: 'TRONG MIỆNG' },
          meters: painMeter(0.2, 0.5),
          dialogue: 'KEM CHẠM VÒM MIỆNG, MẠCH MÁU Ở ĐÓ CO LẠI RỒI GIÃN RA.',
          ttsText: 'Kem chạm vòm miệng, mạch máu ở đó co lại rồi giãn ra.',
          minDuration: 4.2,
          sfxCues: [{ at: 0.05, name: 'zoom_whoosh' }, { at: 0.35, name: 'jab' }],
        },
        {
          id: 'nerve',
          hudTime: { icon: 'play', label: 'BÁO TIN' },
          meters: painMeter(0.5, 0.8),
          dialogue: 'DÂY THẦN KINH SINH BA LIỀN GỬI TIN ĐAU VỀ NÃO,',
          ttsText: 'Dây thần kinh sinh ba liền gửi tin đau về não,',
          minDuration: 3.6,
          sfxCues: [{ at: 0.2, name: 'spark' }],
        },
        {
          id: 'mixup',
          hudTime: { icon: 'play', label: 'NHẦM CHỖ' },
          meters: painMeter(0.8, 1),
          dialogue: 'NHƯNG NÃO NHẦM CHỖ: LẠNH Ở MIỆNG MÀ THẤY ĐAU Ở TRÁN!',
          ttsText: 'Nhưng não nhầm chỗ: lạnh ở miệng mà thấy đau ở trán!',
          minDuration: 3.8,
          sfxCues: [{ at: 0.35, name: 'alert' }],
        },
      ],
      draw: drawInside,
    },
    {
      id: 'open-debate',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'pause', label: 'CÃI NHAU' },
      meters: [],
      dialogue: 'ĐÓ LÀ CÁCH GIẢI THÍCH PHỔ BIẾN. CHI TIẾT VẪN CÒN TRANH CÃI!',
      ttsText: 'Đó là cách giải thích phổ biến. Chi tiết vẫn còn tranh cãi!',
      minDuration: 4,
      sfxCues: [{ at: 0.1, name: 'pop' }],
      draw: drawDebate,
    },
    {
      id: 'warm-tongue',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'CHỮA NHANH' },
      meters: painMeter(1, 0.3),
      dialogue: 'BỊ BUỐT THÌ NGỪNG ĂN, ÁP LƯỠI ẤM LÊN VÒM MIỆNG THỬ XEM.',
      ttsText: 'Bị buốt thì ngừng ăn, áp lưỡi ấm lên vòm miệng thử xem.',
      minDuration: 4,
      sfxCues: [{ at: 0.3, name: 'pulse' }, { at: 0.7, name: 'ding' }],
      draw: drawFix,
    },
    {
      id: 'slow-down',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'VÀI PHÚT SAU' },
      meters: painMeter(0.3, 0),
      dialogue: 'THƯỜNG VÀI PHÚT LÀ HẾT. LẦN SAU ĂN CHẬM THÔI NHÉ!',
      ttsText: 'Thường vài phút là hết. Lần sau ăn chậm thôi nhé!',
      minDuration: 3.6,
      sfxCues: [{ at: 0.4, name: 'ding' }],
      draw: drawEnd,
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
        drawEnd(buf, state, { callouts: false });
      },
    },
  ],
};
