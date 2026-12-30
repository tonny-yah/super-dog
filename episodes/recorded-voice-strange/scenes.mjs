/**
 * Episode (Vietnamese): "Vì sao nghe lại giọng mình thấy lạ?"
 * Phone playback hook, the wrong suspect, a sliced-open head with the air and bone routes, the
 * recording that keeps only one of them, friends, an ear-plugging test, and a glitch_rewind loop.
 * Pure stateless seek(t) PixelBuffer(180x320) art: no Math.random(), no cross-frame state.
 *
 * Facts (T. Hullar, scientificamerican.com/article/why-does-my-voice-sound-different): your own voice
 * reaches the cochlea by air and through the head; the head enhances the deeper vibrations; a recording
 * drops the bone-conducted part; plugging the ears leaves mostly bone-conducted sound.
 */

import { ellipsePoints } from '../../engine/gfx/shading.mjs';
import { CROSS, drawVignette, tone } from '../../engine/gfx/workshop.mjs';
import { BANG, PLASTIC, SKIN, drawBubble, drawHeadSection, drawInnerSpace, drawRoute } from '../../engine/gfx/homelife.mjs';

const AIR = '#7fe8ff';
const DEEP = '#ffc24a';

function drawStudio(buf, gfx, t) {
  for (let y = 0; y < 196; y += 8) gfx.ditherFill(0, y, 180, 8, '#16283a', '#2f6470', y / 210);
  // Acoustic foam wedges
  for (let y = 58; y < 190; y += 18) {
    for (let x = (y / 18) % 2 < 1 ? 0 : 9; x < 180; x += 18) {
      buf.fillPolygon([[x, y + 16], [x + 8, y + 3], [x + 16, y + 16]], '#1b3b4a');
      buf.drawLine(x, y + 16, x + 8, y + 3, '#5fa3a8', 1, 0.6);
      buf.drawLine(x + 8, y + 3, x + 16, y + 16, '#0e1f2c', 1, 0.8);
    }
  }
  gfx.ditherFill(0, 192, 180, 4, '#0e1f2c', '#25505c', 0.4);
  gfx.ditherFill(0, 196, 180, 124, '#2a2438', '#43344c', 0.45);
  for (let y = 204; y < 320; y += 14) buf.drawLine(0, y, 179, y, '#191424', 1, 0.8);
  for (const f of gfx.flakes({ seed: 'studio', t, bounds: { x: 0, y: 60, w: 180, h: 130 }, count: 16, vy: -4, driftAmp: 4 })) buf.blendPixel(Math.round(f.x), Math.round(f.y), '#c8fff6', 0.5);
}

/** Bars of a sound wave; `low` 0..1 is how strong the deep part looks. */
function drawBars(buf, x, y, n, t, color, height = 10, low = 1) {
  for (let i = 0; i < n; i += 1) {
    const deep = low * Math.abs(Math.sin(t * 5 + i * 0.7));
    const fine = 0.45 * Math.abs(Math.sin(t * 13 + i * 2.1));
    const h = Math.max(1, Math.round((deep + fine) * height * 0.7));
    buf.fillRect(x + i * 3, Math.round(y - h), 2, h * 2, color);
    buf.fillRect(x + i * 3, Math.round(y - h), 1, 1, '#ffffff');
  }
}

function drawPhone(buf, gfx, p, x, y, w, h, t, { low = 0.3, playing = true } = {}) {
  gfx.solid([[[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]]], PLASTIC, { outlineHex: p.outline, roundness: 4 });
  gfx.ditherFill(x - w + 3, y - h + 6, w * 2 - 6, h * 2 - 14, '#10243a', '#1f4c60', 0.5);
  buf.fillRect(x - 4, y - h + 3, 8, 1, p.outline);
  gfx.solid([ellipsePoints(x, y + h - 11, 6, 6)], tone('#8c1c2c', '#e0364a', '#ff9a94'), { outlineHex: p.outline });
  const n = Math.floor((w * 2 - 10) / 3);
  drawBars(buf, x - Math.floor(n * 1.5) + 1, y - 6, n, playing ? t : 0, AIR, h * 0.5, low);
}

const lead = (state, o) => state.gfx.character({ y: 213, t: state.t, talking: state.isSpeaking, rim: '#8ff0e0', outlineHex: state.palette.outline, ...o });

function soundArcs(buf, x, y, t, color, dir = 1) {
  for (let i = 0; i < 3; i += 1) {
    const u = (t * 1.1 + i / 3) % 1;
    for (let a = -0.7; a <= 0.7; a += 0.06) buf.blendPixel(Math.round(x + dir * Math.cos(a) * (8 + u * 30)), Math.round(y + Math.sin(a) * (8 + u * 30)), color, 1 - u);
  }
}

function drawHook(buf, state) {
  const { gfx, palette: p, t, beatProgress } = state;
  drawStudio(buf, gfx, t);
  lead(state, { x: 46, expression: beatProgress < 0.25 ? 'neutral' : 'shock', pose: beatProgress < 0.25 ? 'idle' : 'shock' });
  soundArcs(buf, 100, 150, t, AIR, -1);
  drawPhone(buf, gfx, p, 122, 150 + Math.round(Math.sin(t * 22)), 22, 42, t);
  if (beatProgress > 0.25) gfx.sprite(BANG, { Q: '#ff7a70' }, 82, 98 + Math.round(Math.sin(t * 9)), { scale: 3, outlineHex: p.outline });
  drawVignette(gfx);
  state.ui.callout({ label: 'GIỌNG MÌNH?!', targetX: 122, targetY: 112, labelX: 92, labelY: 80, color: AIR });
}

function drawSuspect(buf, state) {
  const { gfx, palette: p, t, beatProgress } = state;
  drawStudio(buf, gfx, t);
  lead(state, { x: 48, expression: 'think', pose: 'think' });
  drawPhone(buf, gfx, p, 122, 158, 20, 38, t);
  if (beatProgress > 0.3) gfx.sprite(CROSS, { R: '#ff4a55' }, 104, 136, { scale: 4, outlineHex: '#ffffff' });
  if (beatProgress > 0.55) {
    gfx.radarPulse(48, 146, 36, (t * 1.1) % 1, DEEP);
    state.ui.callout({ label: 'HỘP SỌ!', targetX: 48, targetY: 130, labelX: 22, labelY: 94, color: DEEP });
  }
  drawVignette(gfx);
}

function drawRoutes(buf, state) {
  const { gfx, palette: p, t, beatIndex, seed } = state;
  drawInnerSpace(buf, gfx, t, seed, '#10243a', '#28506a');
  const open = 0.35 + 0.35 * Math.abs(Math.sin(t * 7));
  drawHeadSection(buf, gfx, p, t, { open, ear: true, talking: state.isSpeaking });
  if (beatIndex === 0 || beatIndex === 2) {
    soundArcs(buf, 132, 154, t, AIR);
    drawRoute(buf, [[134, 156], [142, 172], [132, 192], [104, 202], [60, 196], [34, 180], [32, 160], [44, 151]], t, AIR, { spots: 9, speed: 0.4 });
  }
  if (beatIndex > 0) {
    drawRoute(buf, [[92, 186], [80, 172], [70, 162], [66, 156]], t, DEEP, { spots: 4, speed: 0.9 });
    drawRoute(buf, [[104, 140], [112, 118], [106, 88], [68, 72], [32, 88], [28, 120], [44, 142], [58, 148]], t, DEEP, { spots: 9, speed: 0.35 });
    gfx.radarPulse(66, 148, 20, (t * 1.4) % 1, DEEP);
  }
  drawVignette(gfx);
  if (beatIndex === 0) {
    state.ui.callout({ label: 'QUA KHÔNG KHÍ', targetX: 120, targetY: 197, labelX: 88, labelY: 206, color: AIR });
    state.ui.callout({ label: 'TAI', targetX: 46, targetY: 150, labelX: 10, labelY: 124, color: SKIN.highlight });
  } else if (beatIndex === 1) {
    state.ui.callout({ label: 'QUA XƯƠNG', targetX: 108, targetY: 92, labelX: 108, labelY: 66, color: DEEP });
    state.ui.callout({ label: 'TAI TRONG', targetX: 66, targetY: 150, labelX: 88, labelY: 198, color: '#d4c8ff' });
  } else {
    gfx.solid([[[10, 184], [70, 184], [70, 212], [10, 212]]], PLASTIC, { outlineHex: p.outline, roundness: 4 });
    drawBars(buf, 14, 198, 18, t, DEEP, 12, 1);
    state.ui.callout({ label: 'TIẾNG TRẦM RÕ HƠN', targetX: 40, targetY: 190, labelX: 78, labelY: 200, color: DEEP });
  }
}

function drawMic(gfx, buf, p, x, y) {
  gfx.solid([[[x - 2, y + 14], [x + 2, y + 14], [x + 2, 208], [x - 2, 208]]], PLASTIC, { outlineHex: p.outline });
  gfx.solid([ellipsePoints(x, 210, 14, 4)], PLASTIC, { outlineHex: p.outline });
  gfx.solid([[[x - 6, y], [x + 6, y], [x + 4, y + 18], [x - 4, y + 18]]], PLASTIC, { outlineHex: p.outline, roundness: 4 });
  gfx.solid([ellipsePoints(x, y - 5, 9, 11)], tone('#4a5f7a', '#9eb6cf', '#eef6ff'), { outlineHex: p.outline });
  for (let d = -8; d <= 8; d += 3) for (let e = -7; e <= 7; e += 3) if (d * d + e * e < 64) buf.setPixel(x + d, y - 5 + e, '#4a5f7a');
}

function drawRecord(buf, state) {
  const { gfx, palette: p, t } = state;
  drawStudio(buf, gfx, t);
  lead(state, { x: 40, view: 'right', expression: 'neutral', pose: 'idle', talking: true });
  drawMic(gfx, buf, p, 90, 162);
  drawRoute(buf, [[60, 160], [70, 156], [80, 157]], t, AIR, { spots: 3, speed: 1.2 });
  // Two level strips: the air part arrives, the deep part is missing
  for (const [y, color, on] of [[112, AIR, true], [142, DEEP, false]]) {
    gfx.solid([[[104, y - 12], [152, y - 12], [152, y + 12], [104, y + 12]]], PLASTIC, { outlineHex: p.outline, roundness: 4 });
    if (on) drawBars(buf, 108, y, 14, t, color, 10, 0.5);
    else {
      buf.drawLine(108, y, 148, y, color, 1, 0.6);
      gfx.sprite(CROSS, { R: '#ff4a55' }, 119, y - 9, { scale: 2, outlineHex: '#ffffff' });
    }
  }
  drawVignette(gfx);
  state.ui.callout({ label: 'KHÔNG KHÍ', targetX: 128, targetY: 104, labelX: 104, labelY: 82, color: AIR });
  state.ui.callout({ label: 'MẤT ĐƯỜNG XƯƠNG', targetX: 128, targetY: 152, labelX: 96, labelY: 166, color: DEEP });
}

function drawFriends(buf, state) {
  const { gfx, palette: p, t } = state;
  drawStudio(buf, gfx, t);
  lead(state, { x: 42, view: 'right', expression: 'shock', pose: 'point', talking: false });
  lead(state, { x: 118, view: 'left', expression: 'happy', pose: 'wave', hairStyle: 'ponytail', hair: 'brown', top: tone('#5a3a9a', '#8f6ad8', '#d0b8ff'), seed: 1.4 });
  drawBubble(gfx, p, 108, 104, 34, 16, [[116, 123, 3]]);
  drawBars(buf, 86, 104, 15, t, '#2f8f9c', 9, 0.6);
  drawVignette(gfx);
  state.ui.callout({ label: 'VẪN VẬY MÀ!', targetX: 108, targetY: 94, labelX: 84, labelY: 74, color: '#b8ff9e' });
}

function drawTry(buf, state, { callouts = true } = {}) {
  const { gfx, palette: p, t, beatProgress } = state;
  drawStudio(buf, gfx, t);
  const x = 78;
  for (const o of [0, 0.5]) gfx.radarPulse(x, 150, 58, (t * 0.7 + o) % 1, DEEP);
  lead(state, { x, expression: 'happy', pose: beatProgress > 0.15 ? 'shock' : 'idle' });
  drawVignette(gfx);
  if (callouts) state.ui.callout({ label: 'NGHE TRẦM HẲN!', targetX: x, targetY: 130, labelX: 50, labelY: 88, color: DEEP });
}

const deepMeter = (from, to) => [{ label: 'TIẾNG TRẦM', from, to, color: DEEP }];

export const episode = {
  scenes: [
    {
      id: 'phone-hook',
      transitionIn: 'none',
      hudTime: { icon: 'play', label: 'NGHE LẠI' },
      meters: [],
      dialogue: 'GIỌNG AI ĐÂY? MÌNH NÓI CHUYỆN NGHE KỲ VẬY SAO?!',
      ttsText: 'Giọng ai đây? Mình nói chuyện nghe kỳ vậy sao?',
      minDuration: 3.6,
      sfxCues: [{ at: 0.05, name: 'pop' }, { at: 0.25, name: 'alert' }],
      draw: drawHook,
    },
    {
      id: 'wrong-suspect',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'pause', label: 'THỦ PHẠM' },
      meters: [],
      dialogue: 'ĐỪNG VỘI TRÁCH ĐIỆN THOẠI. LÝ DO CHÍNH LÀ HỘP SỌ CỦA BẠN!',
      ttsText: 'Đừng vội trách điện thoại. Lý do chính là hộp sọ của bạn!',
      minDuration: 3.8,
      sfxCues: [{ at: 0.3, name: 'crack' }, { at: 0.55, name: 'ding' }],
      draw: drawSuspect,
    },
    {
      id: 'two-routes',
      transitionIn: 'zoom_dive',
      beats: [
        {
          id: 'air',
          hudTime: { icon: 'play', label: 'ĐƯỜNG THỨ NHẤT' },
          meters: deepMeter(0.35, 0.35),
          dialogue: 'KHI NÓI, TIẾNG ĐI HAI ĐƯỜNG. MỘT: QUA KHÔNG KHÍ VÀO TAI.',
          ttsText: 'Khi nói, tiếng đi hai đường. Một: qua không khí vào tai.',
          minDuration: 4,
          sfxCues: [{ at: 0.05, name: 'zoom_whoosh' }, { at: 0.5, name: 'pulse' }],
        },
        {
          id: 'bone',
          hudTime: { icon: 'play', label: 'ĐƯỜNG THỨ HAI' },
          meters: deepMeter(0.35, 0.7),
          dialogue: 'HAI: RUNG QUA XƯƠNG ĐẦU, ĐI THẲNG VÀO TAI TRONG.',
          ttsText: 'Hai: rung qua xương đầu, đi thẳng vào tai trong.',
          minDuration: 3.8,
          sfxCues: [{ at: 0.15, name: 'pulse' }],
        },
        {
          id: 'deep',
          hudTime: { icon: 'play', label: 'CỘNG LẠI' },
          meters: deepMeter(0.7, 1),
          dialogue: 'ĐƯỜNG XƯƠNG LÀM TIẾNG TRẦM RÕ HƠN, NGHE ẤM HƠN HẲN.',
          ttsText: 'Đường xương làm tiếng trầm rõ hơn, nghe ấm hơn hẳn.',
          minDuration: 3.8,
          sfxCues: [{ at: 0.5, name: 'ding' }],
        },
      ],
      draw: drawRoutes,
    },
    {
      id: 'recording',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'play', label: 'ĐANG GHI ÂM' },
      meters: deepMeter(1, 0.35),
      dialogue: 'MÁY CHỈ THU ĐƯỜNG KHÔNG KHÍ. THIẾU PHẦN TRẦM NÊN NGHE LẠ!',
      ttsText: 'Máy chỉ thu đường không khí. Thiếu phần trầm nên nghe lạ!',
      minDuration: 4,
      sfxCues: [{ at: 0.1, name: 'pop' }, { at: 0.55, name: 'crack' }],
      draw: drawRecord,
    },
    {
      id: 'friends',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'MỖI NGÀY' },
      meters: [],
      dialogue: 'CÒN BẠN BÈ VẪN NGHE GIỌNG GẦN NHƯ VẬY MỖI NGÀY MÀ!',
      ttsText: 'Còn bạn bè vẫn nghe giọng gần như vậy mỗi ngày mà!',
      minDuration: 3.8,
      sfxCues: [{ at: 0.3, name: 'pop' }],
      draw: drawFriends,
    },
    {
      id: 'try-it',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'play', label: 'THỬ NGAY' },
      meters: deepMeter(0.35, 1),
      dialogue: 'THỬ BỊT TAI RỒI NÓI XEM: ĐÓ LÀ TIẾNG ĐI QUA XƯƠNG!',
      ttsText: 'Thử bịt tai rồi nói xem: đó là tiếng đi qua xương!',
      minDuration: 3.8,
      sfxCues: [{ at: 0.25, name: 'pulse' }, { at: 0.7, name: 'ding' }],
      draw: drawTry,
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
        drawTry(buf, { ...state, beatProgress: 0.95 }, { callouts: false });
      },
    },
  ],
};
