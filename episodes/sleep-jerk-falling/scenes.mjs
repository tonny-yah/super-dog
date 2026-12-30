/**
 * Episode (Vietnamese): "Vì sao thiu thiu ngủ lại giật mình?"
 * Bed hook with a dream misstep, how common it is, a dive to the brainstem and a leg muscle, the
 * unproven falling theory, triggers, reassurance, and a glitch_rewind loop.
 * Pure stateless seek(t) PixelBuffer(180x320) art: no Math.random(), no cross-frame state.
 *
 * Facts (sleepfoundation.org/parasomnias/hypnic-jerks): up to 70% of people have them at some point;
 * the cause is not certain, a misfire in the reticular brainstem is the leading account; stress, lack
 * of sleep, caffeine, nicotine and late hard exercise may make them likelier; generally harmless.
 * The "brain thinks you are falling" idea is presented as an unproven hypothesis.
 */

import { clamp, easeOutCubic, lerp } from '../../engine/core/easing.mjs';
import { seededValue } from '../../engine/core/random.mjs';
import { ellipsePoints, limbPolygons, smoothClosedPath } from '../../engine/gfx/shading.mjs';
import { PAPER, WOOD, drawPixelText, drawVignette, tone } from '../../engine/gfx/workshop.mjs';
import {
  BANG, BONE, LETTER_Z, NERVE, QUESTION, SKIN,
  drawBed, drawBedroom, drawBlanket, drawBrain, drawBubble, drawInnerSpace, drawNightstand, drawRoute, drawSleeper,
} from '../../engine/gfx/homelife.mjs';

const MUSCLE = tone('#7d1c34', '#cc4256', '#ff9a90');
const JOLT = 0.42;

/** Tiny stairs in the dream bubble, with a ball-headed dreamer missing the last step. */
function drawDream(gfx, p, cx, cy, k) {
  for (let i = 0; i < 4; i += 1) gfx.solid([[[cx - 32 + i * 11, cy - 6 + i * 6], [cx - 21 + i * 11, cy - 6 + i * 6], [cx - 21 + i * 11, cy + 17], [cx - 32 + i * 11, cy + 17]]], WOOD, { outlineHex: p.outline, roundness: 3 });
  const step = Math.min(3.99, k * 5);
  const i = Math.floor(step);
  const fall = clamp(k * 5 - 4, 0, 1);
  const x = cx - 27 + i * 11 + fall * 13;
  const y = cy - 12 + i * 6 - Math.sin((step % 1) * Math.PI) * 3 + fall * 9;
  gfx.solid([ellipsePoints(x, y, 3, 4)], tone('#a8342f', '#e4603b', '#ffa55c'), { outlineHex: p.outline });
  gfx.solid([ellipsePoints(x, y - 6, 3.6, 3.6)], SKIN, { outlineHex: p.outline });
}

function drawHook(buf, state) {
  const { gfx, palette: p, t, beatProgress: k, seed } = state;
  drawBedroom(buf, gfx, p, t, seed);
  drawBed(gfx, p);
  if (k < JOLT) {
    drawSleeper(gfx, p, 10, 108, t);
    drawBlanket(buf, gfx, p, t);
    drawBubble(gfx, p, 104, 116, 42, 27, [[70, 148, 2.5], [77, 141, 4]]);
    drawDream(gfx, p, 104, 116, k / JOLT);
    for (let i = 0; i < 2; i += 1) {
      const u = (t * 0.45 + i / 2) % 1;
      gfx.sprite(LETTER_Z, { Z: '#dfe4ff' }, Math.round(20 + u * 14), Math.round(128 - u * 34), { scale: u > 0.5 ? 2 : 1, outlineHex: p.outline });
    }
  } else {
    const since = (k - JOLT) / (1 - JOLT);
    const hop = Math.max(0, Math.sin(clamp(since * 5, 0, 1) * Math.PI)) * 12;
    gfx.character({ x: 58, y: 208 - hop, t, talking: state.isSpeaking, expression: 'shock', pose: 'shock', rim: '#a9b8ff', shadow: false, outlineHex: p.outline });
    drawBlanket(buf, gfx, p, t, Math.max(0, 1 - since * 3));
    gfx.solid([smoothClosedPath([[30, 186], [58, 180], [90, 184], [96, 200], [60, 204], [26, 201]])], tone('#235a72', '#37929f', '#7fd8cf'), { outlineHex: p.outline, roundness: 10 });
    gfx.solid([[[14, 203], [152, 203], [152, 214], [14, 214]]], tone('#4a2a34', '#83503f', '#bd8058'), { outlineHex: p.outline, roundness: 5 });
    for (let i = 0; i < 9; i += 1) {
      const a = Math.PI * (1 + i / 8);
      const r = 44 + ((t * 40 + i * 5) % 10);
      buf.drawLine(58 + Math.cos(a) * r, 142 + Math.sin(a) * r, 58 + Math.cos(a) * (r + 7), 142 + Math.sin(a) * (r + 7), '#ffe45e', 2);
    }
    gfx.sprite(BANG, { Q: '#ff7a70' }, 108, 120 + Math.round(Math.sin(t * 9)), { scale: 4, outlineHex: p.outline });
  }
  drawVignette(gfx);
}

function drawCommon(buf, state) {
  const { gfx, palette: p, t, beatProgress, seed } = state;
  drawBedroom(buf, gfx, p, t, seed);
  gfx.ditherFill(0, 60, 180, 136, null, '#0d0a24aa', 0.6);
  const looks = [tone('#a8342f', '#e4603b', '#ffa55c'), tone('#235a72', '#37929f', '#7fd8cf'), tone('#5a3a9a', '#8f6ad8', '#d0b8ff')];
  for (let i = 0; i < 10; i += 1) {
    const x = 26 + (i % 5) * 27;
    const y = 118 + Math.floor(i / 5) * 50;
    const lit = i < 7 && beatProgress > 0.12 + i * 0.06;
    const hop = lit ? Math.max(0, Math.sin(t * 7 + i * 1.3)) * 5 : 0;
    const grey = tone('#3a3c60', '#5c6088', '#8a90b8');
    gfx.groundShadow(x, y + 33, 11, 3);
    gfx.solid([smoothClosedPath([[x - 10, y + 32 - hop], [x - 8, y + 16 - hop], [x, y + 12 - hop], [x + 8, y + 16 - hop], [x + 10, y + 32 - hop]])], lit ? looks[i % 3] : grey, { outlineHex: p.outline });
    gfx.solid([ellipsePoints(x, y + 4 - hop, 9.5, 9.5)], lit ? SKIN : grey, { outlineHex: p.outline });
    gfx.solid([smoothClosedPath([[x - 10, y + 3 - hop], [x - 8, y - 6 - hop], [x, y - 9 - hop], [x + 9, y - 5 - hop], [x + 10, y + 3 - hop], [x + 4, y - 2 - hop], [x - 4, y - 1 - hop]])], lit ? tone('#1d1830', '#3a3052', '#6a5a8c') : tone('#2a2c4a', '#444870', '#666c98'), { outlineHex: p.outline });
    for (const s of [-1, 1]) buf.fillRect(x + s * 4 - 1, Math.round(y + 4 - hop), 2, lit ? 3 : 1, p.outline);
    if (lit) buf.fillRect(x - 1, Math.round(y + 9 - hop), 3, 3, '#8c2030');
  }
  drawPixelText(buf, '70%', 54, 78, 5, p.outline);
  drawPixelText(buf, '70%', 53, 76, 5, '#ffe45e');
  drawVignette(gfx);
}

function drawInside(buf, state) {
  const { gfx, palette: p, t, beatProgress, beatIndex, seed } = state;
  drawInnerSpace(buf, gfx, t, seed);
  if (beatIndex === 2) {
    // A thigh and shin kicked straight by one hard contraction
    const kick = Math.max(0, Math.sin(clamp((beatProgress - 0.25) * 4, 0, 1) * Math.PI));
    const knee = [92, 126 - kick * 8];
    const a = lerp(1.35, 0.25, kick);
    const foot = [knee[0] + Math.cos(a) * 62, knee[1] + Math.sin(a) * 62];
    gfx.solid(limbPolygons([[4, 138], knee], 48, 34), SKIN, { outlineHex: p.outline });
    gfx.solid([...limbPolygons([knee, foot], 32, 20), ellipsePoints(foot[0] + 5, foot[1] + 2, 14, 9)], SKIN, { outlineHex: p.outline });
    gfx.solid(limbPolygons([[-6, 143], [knee[0] - 3, knee[1] + 3]], 8, 8), BONE, { outlineHex: '#6b2346' });
    const fat = 10 + kick * 9;
    gfx.solid([smoothClosedPath([[2, 128], [36, 124 - fat], [66, 120 - fat * 0.7], [knee[0] - 4, knee[1] - 9], [60, 128], [30, 135]])], MUSCLE, { outlineHex: p.outline, roundness: 8 });
    for (let i = 0; i < 4; i += 1) buf.drawLine(18 + i * 5, 131 - i * 4 - kick * 3, 74 - i * 3, 124 - i * 3 - kick * 4, MUSCLE.shadow);
    drawRoute(buf, [[6, 82], [28, 92], [48, 108]], t, NERVE.highlight, { spots: 4, speed: 1.4 });
    if (kick > 0.2) for (let i = 0; i < 5; i += 1) buf.drawLine(112 + i * 7, 172 - i * 9, 118 + i * 7, 180 - i * 9, '#ffe45e', 2);
    drawVignette(gfx);
    state.ui.callout({ label: 'CƠ CO GIẬT', targetX: 50, targetY: 114, labelX: 66, labelY: 74, color: MUSCLE.highlight });
    return;
  }
  const fire = beatIndex === 1;
  drawRoute(buf, [[84, 146], [86, 176], [78, 204], [74, 240]], fire ? t : 0, fire ? '#ffe45e' : '#7d7896', { spots: fire ? 7 : 2, speed: 1.3, r: 3 });
  drawBrain(buf, gfx, p, 76, 116, t, { talking: fire && state.isSpeaking, mood: fire ? 'worried' : 'sleepy' });
  if (fire) {
    gfx.radarPulse(84, 150, 32, (t * 1.2) % 1, '#ffe45e');
    gfx.sprite(BANG, { Q: '#ffe45e' }, 110, 146, { scale: 3, outlineHex: p.outline });
    state.ui.callout({ label: 'THÂN NÃO', targetX: 84, targetY: 150, labelX: 18, labelY: 172, color: '#ffe45e' });
  } else {
    // A dimmer slides from awake to asleep
    const s = easeOutCubic(clamp(beatProgress * 1.4, 0, 1));
    gfx.solid([[[30, 184], [130, 184], [130, 192], [30, 192]]], tone('#232845', '#454d7a', '#8791c4'), { outlineHex: p.outline, roundness: 3 });
    gfx.solid([ellipsePoints(lerp(122, 38, s), 188, 8, 8)], tone('#c9a04e', '#ffe39a', '#fffbe0'), { outlineHex: p.outline });
    for (let i = 0; i < 3; i += 1) {
      const u = (t * 0.4 + i / 3) % 1;
      gfx.sprite(LETTER_Z, { Z: '#dfe4ff' }, Math.round(112 + u * 20), Math.round(110 - u * 34), { scale: u > 0.5 ? 2 : 1, outlineHex: p.outline });
    }
    state.ui.callout({ label: 'NGỦ', targetX: 38, targetY: 188, labelX: 24, labelY: 200, color: '#c3c6f7' });
    state.ui.callout({ label: 'THỨC', targetX: 122, targetY: 188, labelX: 116, labelY: 200, color: '#ffe39a' });
  }
  drawVignette(gfx);
}

function drawTheory(buf, state) {
  const { gfx, palette: p, t, beatProgress, seed } = state;
  for (let y = 0; y < 320; y += 16) gfx.ditherFill(0, y, 180, 16, '#141a4a', '#6a4a9c', y / 320);
  for (let i = 0; i < 26; i += 1) buf.fillRect(Math.floor(seededValue(`${seed}:s`, i) * 180), Math.floor(320 - ((seededValue(`${seed}:s`, i + 40) * 320 + t * 60) % 320)), 1, 2, '#ffffff', 0.7);
  for (let i = 0; i < 5; i += 1) {
    const y = 330 - ((t * 90 + i * 80) % 400);
    gfx.gasCloud({ x: i % 2 ? 24 : 140, y, radius: 15, t, phase: i, tone: tone('#7a6cc0', '#b8b0ea', '#f4f0ff') });
  }
  for (let i = 0; i < 12; i += 1) {
    const x = 14 + i * 12;
    const y = 214 - ((t * 190 + i * 53) % 170);
    buf.drawLine(x, y, x, y - 14, '#e6eaff', 1, 0.7);
  }
  gfx.character({ x: 76 + Math.sin(t * 3) * 4, y: 206 + Math.sin(t * 5) * 4, t, talking: state.isSpeaking, expression: 'shock', pose: 'shock', shadow: false, rim: '#c9a4ff', outlineHex: p.outline });
  if (beatProgress > 0.45) gfx.sprite(QUESTION, { Q: '#ffe45e' }, 118, 116 + Math.round(Math.sin(t * 6) * 2), { scale: 5, outlineHex: p.outline });
  drawVignette(gfx);
  state.ui.callout({ label: 'NÃO TƯỞNG ĐANG RƠI?', targetX: 76, targetY: 126, labelX: 20, labelY: 84, color: '#ffe45e' });
}

function drawMug(gfx, buf, p, x, y, t) {
  gfx.solid([[[x + 10, y - 16], [x + 19, y - 15], [x + 19, y - 5], [x + 10, y - 3], [x + 10, y - 7], [x + 15, y - 8], [x + 15, y - 12], [x + 10, y - 12]]], PAPER, { outlineHex: p.outline });
  gfx.solid([[[x - 12, y - 20], [x + 12, y - 20], [x + 10, y], [x - 10, y]]], PAPER, { outlineHex: p.outline, roundness: 6 });
  gfx.solid([ellipsePoints(x, y - 20, 12, 3.5)], tone('#2c1414', '#5a2e20', '#8c5438'), { outlineHex: p.outline });
  for (let i = 0; i < 2; i += 1) for (let d = 0; d < 20; d += 1) buf.blendPixel(Math.round(x - 4 + i * 8 + Math.sin(d * 0.35 + t * 3 + i) * 2), y - 26 - d, '#ffffff', 0.7 - d * 0.03);
}

function drawTriggers(buf, state) {
  const { gfx, palette: p, t, beatProgress, seed } = state;
  drawBedroom(buf, gfx, p, t, seed);
  drawNightstand(buf, gfx, p, t, '3:07');
  gfx.character({ x: 84, y: 213, t, talking: state.isSpeaking, expression: 'pain', pose: 'think', rim: '#a9b8ff', outlineHex: p.outline });
  // Scribble of worry over the head
  for (let i = 0; i < 90; i += 1) buf.fillRect(Math.round(84 + Math.cos(i * 0.31 + t) * (9 + (i % 7))), Math.round(108 + Math.sin(i * 0.37 + t * 1.4) * (5 + (i % 4))), 2, 1, '#ff7a70');
  gfx.solid([[[118, 188], [152, 188], [152, 193], [118, 193]]], WOOD, { outlineHex: p.outline, roundness: 2 });
  gfx.solid([[[132, 193], [138, 193], [138, 213], [132, 213]]], WOOD, { outlineHex: p.outline, roundness: 2 });
  drawMug(gfx, buf, p, 133, 187, t);
  drawVignette(gfx);
  state.ui.callout({ label: 'THIẾU NGỦ', targetX: 30, targetY: 160, labelX: 12, labelY: 136, color: '#ff7a70' });
  if (beatProgress > 0.25) state.ui.callout({ label: 'CĂNG THẲNG', targetX: 84, targetY: 106, labelX: 50, labelY: 78, color: '#ffe45e' });
  if (beatProgress > 0.5) state.ui.callout({ label: 'CÀ PHÊ', targetX: 133, targetY: 168, labelX: 118, labelY: 132, color: '#dea468' });
}

function drawCalm(buf, state, { callouts = true } = {}) {
  const { gfx, palette: p, t, seed } = state;
  drawBedroom(buf, gfx, p, t, seed);
  drawBed(gfx, p);
  drawSleeper(gfx, p, 10, 108, t);
  drawBlanket(buf, gfx, p, t);
  for (let i = 0; i < 3; i += 1) {
    const u = (t * 0.45 + i / 3) % 1;
    gfx.sprite(LETTER_Z, { Z: '#dfe4ff' }, Math.round(76 + u * 26 + Math.sin(u * 9) * 3), Math.round(140 - u * 44), { scale: u > 0.5 ? 2 : 1, outlineHex: p.outline });
  }
  drawVignette(gfx);
  if (callouts) state.ui.callout({ label: 'THƯỜNG VÔ HẠI', targetX: 48, targetY: 140, labelX: 14, labelY: 98, color: '#7ce0d3' });
}

const sleepMeter = (from, to) => [{ label: 'BUỒN NGỦ', from, to, color: '#8583cf' }];

export const episode = {
  scenes: [
    {
      id: 'jolt-hook',
      transitionIn: 'none',
      hudTime: { icon: 'clock', label: 'SẮP NGỦ' },
      meters: sleepMeter(0.95, 0.1),
      dialogue: 'ĐANG THIU THIU NGỦ, TỰ NHIÊN GIẬT BẮN NHƯ BƯỚC HỤT?!',
      ttsText: 'Đang thiu thiu ngủ, tự nhiên giật bắn như bước hụt?',
      minDuration: 3.8,
      sfxCues: [{ at: 0.42, name: 'jab' }, { at: 0.5, name: 'alert' }],
      draw: drawHook,
    },
    {
      id: 'how-common',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'play', label: 'AI CŨNG BỊ?' },
      meters: [],
      dialogue: 'KHÔNG RIÊNG BẠN ĐÂU! CÓ THỂ TỚI 70% NGƯỜI TỪNG BỊ.',
      ttsText: 'Không riêng bạn đâu! Có thể tới bảy mươi phần trăm người từng bị.',
      minDuration: 3.8,
      sfxCues: [{ at: 0.15, name: 'pop' }, { at: 0.55, name: 'ding' }],
      draw: drawCommon,
    },
    {
      id: 'inside-brainstem',
      transitionIn: 'zoom_dive',
      beats: [
        {
          id: 'drift',
          hudTime: { icon: 'pause', label: 'TRONG NÃO' },
          meters: sleepMeter(0.4, 0.8),
          dialogue: 'LÚC CHỚM NGỦ, NÃO ĐANG CHUYỂN DẦN TỪ THỨC SANG NGỦ.',
          ttsText: 'Lúc chớm ngủ, não đang chuyển dần từ thức sang ngủ.',
          minDuration: 3.8,
          sfxCues: [{ at: 0.05, name: 'zoom_whoosh' }],
        },
        {
          id: 'misfire',
          hudTime: { icon: 'play', label: 'PHÁT NHẦM' },
          meters: sleepMeter(0.8, 0.7),
          dialogue: 'CÓ LẼ THÂN NÃO PHÁT NHẦM MỘT TÍN HIỆU XUỐNG CƠ BẮP,',
          ttsText: 'Có lẽ thân não phát nhầm một tín hiệu xuống cơ bắp,',
          minDuration: 3.8,
          sfxCues: [{ at: 0.2, name: 'spark' }],
        },
        {
          id: 'twitch',
          hudTime: { icon: 'ff', label: 'GIẬT!' },
          meters: sleepMeter(0.7, 0.05),
          dialogue: 'CƠ CO GIẬT MỘT CÁI. THẾ LÀ BẠN TỈNH NGỦ LUÔN!',
          ttsText: 'Cơ co giật một cái. Thế là bạn tỉnh ngủ luôn!',
          minDuration: 3.6,
          sfxCues: [{ at: 0.27, name: 'jab' }],
        },
      ],
      draw: drawInside,
    },
    {
      id: 'falling-theory',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'pause', label: 'GIẢ THUYẾT' },
      meters: [],
      dialogue: 'CÓ NGƯỜI ĐOÁN NÃO TƯỞNG BẠN ĐANG RƠI. CHƯA AI CHỨNG MINH!',
      ttsText: 'Có người đoán não tưởng bạn đang rơi. Nhưng chưa ai chứng minh được!',
      minDuration: 4,
      sfxCues: [{ at: 0.05, name: 'zoom_whoosh' }, { at: 0.45, name: 'pop' }],
      draw: drawTheory,
    },
    {
      id: 'triggers',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'DỄ BỊ HƠN KHI' },
      meters: [],
      dialogue: 'THIẾU NGỦ, CĂNG THẲNG, CÀ PHÊ CÓ THỂ LÀM BẠN DỄ BỊ HƠN.',
      ttsText: 'Thiếu ngủ, căng thẳng, cà phê có thể làm bạn dễ bị hơn.',
      minDuration: 4,
      sfxCues: [{ at: 0.05, name: 'pop' }, { at: 0.25, name: 'pop' }, { at: 0.5, name: 'pop' }],
      draw: drawTriggers,
    },
    {
      id: 'calm-ending',
      transitionIn: 'hard_cut',
      hudTime: { icon: 'clock', label: 'NGỦ NGON' },
      meters: sleepMeter(0.3, 0.95),
      dialogue: 'THƯỜNG VÔ HẠI THÔI. GIẬT LIÊN TỤC THÌ HỎI BÁC SĨ NHÉ!',
      ttsText: 'Thường vô hại thôi. Giật liên tục thì hỏi bác sĩ nhé!',
      minDuration: 3.8,
      sfxCues: [{ at: 0.4, name: 'ding' }],
      draw: drawCalm,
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
        drawCalm(buf, state, { callouts: false });
      },
    },
  ],
};
