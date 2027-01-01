import { drawSeasonSnowBlob } from './SeasonNature.js?v=season-5';
import { windFlagAngle, windFlagSway } from './WindWorld.js';

/**
 * Праздничный декор мира (H-1): зима — Новый год; весна — День святого Валентина; лето — День города; осень — Хэллоуин.
 * Рисуется отдельным проходом поверх мира по флагу «Праздник» + сезон; в кэш статики не попадает.
 * Без новых PNG/base64 — только canvas. Без Unicode-эмодзи.
 * Модуль — IIFE-совместимый: только локальные и уникально названные верхнеуровневые объявления.
 */

const HOLIDAY_LIGHT_COLS = ['#ff4d5a', '#ffd23f', '#ff9a3c', '#5fe07a', '#4db8ff'];
const HOLIDAY_ORNAMENT_COLS = ['#e0313f', '#ffc93c', '#3b82f6', '#3fa65a'];
const HOLIDAY_GIFT_COLS = [
  ['#d92b3a', '#ffd23f'], ['#2f9c4e', '#ffe066'], ['#2f6fb5', '#ffd23f'],
  ['#e8b13a', '#c62b3a'], ['#c94a4a', '#fff0a8'], ['#339966', '#ffd23f'],
];
const HOLIDAY_GARLAND_PAIRS = [
  [9825, 10110], [10310, 10640], [11020, 11360], [11600, 11960],
  [12360, 12720], [13010, 13320], [13720, 14010],
];
// Центральная площадь: перед ратушей (12160) — место бывших саней (12040, 662).
// Широкая ёлка: основание ≈ 300 px (полуширина 150) на y 648, середина (y ≈ 410) ≈ 200 px.
// Дверь Каденс (door_cadance_palace, 12485; хит-зона 12427..12543) свободна: запас 237 px от основания.
// Часы ратуши (clock_townhall, 12160, 292, r 54; хит-зона 12106..12214) свободны: кромка ёлки на y 292 — 12088.
const HOLIDAY_TREE_X = 12040;
const HOLIDAY_TREE_Y = 642;
const HOLIDAY_TREE_ORN_COLS = ['#e0313f', '#ffc93c', '#3b82f6', '#3fa65a', '#ff5fa2', '#c6cfdd', '#ff8a3d', '#a259e6'];

/** Общие «крючки» для функций декора (активны только на время праздничного прохода). */
export const holidayHooks = { active: false, kind: 'winter', time: 0, pine: null, house: null, lamp: null, landmark: null };

/** Кэш процедурного спрайта тёплого ореола (радиальный градиент, без PNG/base64). */
let holidayGlowSprite = null;
function holidayGlowImage() {
  if (holidayGlowSprite !== null) return holidayGlowSprite;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    holidayGlowSprite = false;
    return false;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255, 240, 190, 1)');
    rg.addColorStop(0.32, 'rgba(255, 222, 140, 0.58)');
    rg.addColorStop(0.68, 'rgba(255, 206, 116, 0.2)');
    rg.addColorStop(1, 'rgba(255, 200, 110, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    holidayGlowSprite = c;
  } catch (e) {
    holidayGlowSprite = false;
  }
  return holidayGlowSprite;
}

/** Тёплый ореол вокруг лампочки/звезды: спрайт с радиальным градиентом, иначе — круглая подложка. */
function drawHolidayGlow(ctx, x, y, R, alpha) {
  if (alpha <= 0.01 || R <= 0) return;
  const img = holidayGlowImage();
  const prevA = ctx.globalAlpha;
  ctx.globalAlpha = prevA * Math.min(1, alpha);
  if (img && typeof ctx.drawImage === 'function') {
    ctx.drawImage(img, x - R, y - R, R * 2, R * 2);
  } else {
    ctx.fillStyle = 'rgba(255, 224, 150, 1)';
    ctx.beginPath();
    ctx.arc(x, y, R * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prevA;
}

/** Режим мигания нити: 0 — бегущая волна, 1 — попеременное, 2 — плавное дыхание, 3 — случайные вспышки. */
function holidayModeOf(seed) {
  const v = Math.abs((seed * 7.31 + 0.37) % 4);
  return Math.floor(v) % 4;
}

/** Яркость лампочки 0..1 в момент time для режима mode (детерминированно, без Math.random). */
function holidayBulbPulse(mode, i, time, seed) {
  if (mode === 0) return 0.5 + 0.5 * Math.sin(time * 2.9 - i * 0.82 + seed * 3.1);
  if (mode === 1) return 0.5 + 0.5 * Math.sin(time * 3.5 + (i % 2) * Math.PI + seed * 5.7);
  if (mode === 2) return 0.5 + 0.5 * Math.sin(time * 1.15 + seed * 2.3);
  const h = (Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
  const hh = Math.abs(h);
  const w = 0.5 + 0.5 * Math.sin(time * (2.1 + hh * 3.2) + hh * 31.0 + seed);
  return 0.22 + 0.78 * Math.pow(w, 2.4);
}

/** Лампочка с ореолом и своим режимом мигания; ночью ореол ярче, днём слабее. */
function drawHolidayBulb(ctx, x, y, r, col, time, night, mode, idx, seed) {
  const b = holidayBulbPulse(mode, idx, time, seed);
  const glowA = Math.min(1, (0.09 + 0.58 * night) * (0.3 + 0.7 * b));
  drawHolidayGlow(ctx, x, y, r * 4.4, glowA);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.28 + 0.62 * b).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x - r * 0.26, y - r * 0.28, r * 0.44, 0, Math.PI * 2);
  ctx.fill();
}

/** Гирлянда-нить с лампочками между двумя точками (провис sag вниз), свой паттерн мигания. */
function drawHolidayLights(ctx, x1, y1, x2, y2, sag, n, time, night, seedPh = 0, bulk = 1) {
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 + sag;
  ctx.strokeStyle = 'rgba(72, 52, 42, 0.6)';
  ctx.lineWidth = 1.4 + 0.5 * bulk;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const count = Math.max(1, Math.min(28, n | 0));
  const mode = holidayModeOf(seedPh);
  const seed = Math.abs(seedPh) % 7.13;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 + 1.8 + 1.2 * bulk;
    const col = HOLIDAY_LIGHT_COLS[i % HOLIDAY_LIGHT_COLS.length];
    drawHolidayBulb(ctx, px, py, 3.0 * bulk, col, time, night, mode, i, seed);
  }
}

/** Венок из хвои с ягодами, огоньками и красным бантом (радиус r). */
function drawHolidayWreath(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  drawHolidayGlow(ctx, 0, 0, r * 2.3, 0.14 + 0.4 * night);
  ctx.strokeStyle = '#2f7d46';
  ctx.lineWidth = Math.max(4, r * 0.42);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#4aa55e';
  ctx.lineWidth = Math.max(1.8, r * 0.18);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.02, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.stroke();
  // Огоньки по венку (3 шт., попеременное мерцание).
  const mode = 1;
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI * 0.5 + (i - 1) * 1.1;
    drawHolidayBulb(ctx, Math.cos(a) * r, Math.sin(a) * r, Math.max(1.5, r * 0.15),
      HOLIDAY_LIGHT_COLS[i % HOLIDAY_LIGHT_COLS.length], time, night, mode, i, seedPh);
  }
  ctx.fillStyle = '#e0313f';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.6, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawHolidayBow(ctx, x, y + r * 0.94, Math.max(0.7, r / 9.5));
}

/** Бант (две петельки и узелок); по умолчанию красный, цвета можно переопределить (осенний). */
function drawHolidayBow(ctx, x, y, s, fillCol = '#e0313f', edgeCol = '#9e1f2c', knotCol = '#ffd23f') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = edgeCol;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(-5, 0, 5.2, 3.4, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(5, 0, 5.2, 3.4, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.lineTo(-4.5, 8);
  ctx.lineTo(-0.6, 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(4.5, 8);
  ctx.lineTo(0.6, 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = knotCol;
  ctx.beginPath();
  ctx.arc(0, 0.4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Золотая звезда с тёплым сиянием (без текста и эмодзи). */
function drawHolidayStar(ctx, x, y, R, time, night) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 0.86 + 0.14 * Math.sin(time * 2.6);
  const haloA = Math.min(1, (0.36 + 0.42 * night) * pulse);
  drawHolidayGlow(ctx, 0, 0, R * 3.6, haloA);
  ctx.fillStyle = '#ffe066';
  ctx.strokeStyle = '#d99a00';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? R : R * 0.44;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(-R * 0.18, -R * 0.2, R * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ёлочный шар с бликом и золотым креплением. */
function drawHolidayOrnament(ctx, x, y, r, col) {
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(x - r * 0.28, y - r - 1.6, r * 0.56, 2.4);
  ctx.fillStyle = col;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

/** Линия огоньков-фонариков без провиса (для скатов крыш и оконных карнизов). */
function drawHolidayLightLine(ctx, x1, y1, x2, y2, n, time, night, seedPh = 0, bulk = 1) {
  const count = Math.max(1, Math.min(28, n | 0));
  const mode = holidayModeOf(seedPh + 0.7);
  const seed = Math.abs(seedPh) % 7.13;
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    const col = HOLIDAY_LIGHT_COLS[i % HOLIDAY_LIGHT_COLS.length];
    drawHolidayBulb(ctx, px, py, 2.9 * bulk, col, time, night, mode, i, seed);
  }
}

/** Статичная снежинка-декор. */
function drawHolidayFlake(ctx, x, y, r, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= Math.min(1, Math.max(0, alpha));
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? 'rgba(140, 182, 226, 0.6)' : 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = pass === 0 ? 3.2 : 1.5;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const cx = Math.cos(a) * r;
      const cy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      const bx = Math.cos(a) * r * 0.58;
      const by = Math.sin(a) * r * 0.58;
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + sgn * 0.9) * r * 0.3, by + Math.sin(a + sgn * 0.9) * r * 0.3);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Подарочная коробка с лентой и бантом (бант — две петельки и узелок). */
function drawHolidayGift(ctx, gx, gy, gw, gh, boxCol, ribCol, rot = 0) {
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(rot);
  ctx.fillStyle = boxCol;
  ctx.strokeStyle = 'rgba(48, 28, 24, 0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-gw * 0.5, -gh, gw, gh, 2.5);
  ctx.fill();
  ctx.stroke();
  // Крышка и лента.
  ctx.fillStyle = ribCol;
  ctx.fillRect(-gw * 0.5, -gh + 1.2, gw, Math.min(4.5, gh * 0.26));
  ctx.fillRect(-gw * 0.11, -gh + 1.2, gw * 0.22, gh - 1.2);
  ctx.strokeStyle = 'rgba(90, 60, 30, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-gw * 0.5, -gh + Math.min(4.5, gh * 0.26) + 1.2);
  ctx.lineTo(gw * 0.5, -gh + Math.min(4.5, gh * 0.26) + 1.2);
  ctx.stroke();
  // Бант на крышке.
  ctx.fillStyle = ribCol;
  ctx.strokeStyle = 'rgba(90, 60, 30, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-gw * 0.2, -gh - 0.5, gw * 0.2, gh * 0.15, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(gw * 0.2, -gh - 0.5, gw * 0.2, gh * 0.15, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -gh, Math.max(1.6, gw * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Большая новогодняя ёлка перед ратушей (12040, 642): широкая — основание ≈ 300 px,
 *  середина (y ≈ 410) ≈ 200 px, кверху сужается треугольником; 10 ярусов, много шаров и гирлянд,
 *  крупная звезда, 15 подарков, сугробы и тёплое свечение. Верх проходит левее часов ратуши. */
export function drawHolidayBigTree(ctx, x, y, night, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Мягкая тень и двойное тёплое свечение вокруг ёлки (ночью заметнее).
  ctx.fillStyle = 'rgba(34, 34, 58, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 148, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  if (night > 0.03) {
    drawHolidayGlow(ctx, 0, -150, 250, 0.11 + 0.2 * night);
    drawHolidayGlow(ctx, 0, -270, 330, 0.1 + 0.24 * night);
  }

  // Ствол (сужается кверху, расширяется у корней).
  ctx.fillStyle = '#5d3c24';
  ctx.strokeStyle = '#3c2616';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, 5);
  ctx.quadraticCurveTo(-17, -22, -13, -52);
  ctx.lineTo(13, -52);
  ctx.quadraticCurveTo(17, -22, 26, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Десять ярусов сверху вниз: каждый следующий шире и перекрывает низ предыдущего.
  // Полуширина растёт по силуэту: 0 у вершины (-470), 100 на середине (-232), 150 у земли (+8).
  const tierTops = [-470, -436, -398, -358, -314, -266, -216, -162, -104, -76];
  const tierW = [24, 40, 57, 75, 95, 108, 119, 131, 143, 150];
  const tierH = [58, 62, 64, 66, 70, 74, 76, 78, 80, 84];
  const traceTier = (ay, w, h) => {
    ctx.beginPath();
    ctx.moveTo(0, ay);
    ctx.bezierCurveTo(w * 0.34, ay + h * 0.18, w * 0.82, ay + h * 0.62, w, ay + h);
    ctx.quadraticCurveTo(w * 0.7, ay + h * 0.8, w * 0.42, ay + h * 0.93);
    ctx.quadraticCurveTo(w * 0.2, ay + h * 0.8, 0, ay + h * 0.91);
    ctx.quadraticCurveTo(-w * 0.2, ay + h * 0.8, -w * 0.42, ay + h * 0.93);
    ctx.quadraticCurveTo(-w * 0.7, ay + h * 0.8, -w, ay + h);
    ctx.bezierCurveTo(-w * 0.82, ay + h * 0.62, -w * 0.34, ay + h * 0.18, 0, ay);
    ctx.closePath();
  };
  for (let i = 0; i < tierTops.length; i++) {
    const ay = tierTops[i];
    const w = tierW[i];
    const h = tierH[i];
    ctx.fillStyle = i % 2 === 0 ? '#1f7a4c' : '#238a57';
    ctx.strokeStyle = '#124a30';
    ctx.lineWidth = 2.2;
    traceTier(ay, w, h);
    ctx.fill();
    ctx.stroke();
    // Блик хвои по левому краю яруса.
    ctx.strokeStyle = 'rgba(110, 200, 135, 0.5)';
    ctx.lineWidth = Math.max(1.4, Math.min(6, w * 0.055));
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, ay + h * 0.3);
    ctx.quadraticCurveTo(-w * 0.72, ay + h * 0.64, -w * 0.9, ay + h * 0.9);
    ctx.stroke();
    // Гирлянды-нити с лампочками: 2 у верхних ярусов, 3 у широких; у каждой нити свой режим мигания.
    const strings = w >= 70 ? 3 : 2;
    const bulk = 0.95 + w * 0.0018;
    for (let sgi = 0; sgi < strings; sgi++) {
      const f = strings === 2 ? (sgi === 0 ? 0.36 : 0.62) : (0.32 + sgi * 0.15);
      const gy = ay + h * f;
      const gw = w * (0.52 + 0.34 * f);
      const bulbN = Math.max(5, Math.min(20, Math.round(gw / 4.6)));
      drawHolidayLights(ctx, -gw, gy, gw, gy, h * (0.2 + 0.05 * sgi), bulbN, time, night,
        0.9 + i * 1.37 + sgi * 2.41, bulk);
    }
    // Шары: 6–16 на ярус, разные цвета и размеры (крупнее на широких ярусах).
    const orn = Math.max(6, Math.min(16, Math.round(w / 9.2)));
    for (let k = 0; k < orn; k++) {
      const fx = -1 + (2 * (k + 0.5)) / orn;
      const fy = 0.56 + 0.16 * (((k * 3 + i) % 4) / 3);
      const ox = fx * w * 0.84 * fy;
      const oy = ay + h * fy;
      const or = Math.max(3.8, Math.min(9, w * 0.075 + 2 + ((k + i) % 2) * 0.8));
      drawHolidayOrnament(ctx, ox, oy, or, HOLIDAY_TREE_ORN_COLS[(i * 3 + k * 2) % HOLIDAY_TREE_ORN_COLS.length]);
    }
    // Небольшой снежок на верхушке каждого яруса.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(0, ay + h * 0.09, Math.min(20, w * 0.36), Math.max(2.4, h * 0.06), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Снежок на макушке под звездой и большая звезда с тёплым свечением.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(0, -468, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  drawHolidayStar(ctx, 0, -492, 24, time, night);

  // Сугробы у основания (в пределах ±150 px).
  drawSeasonSnowBlob(ctx, -122, 8, 28, 11, night, 0.95);
  drawSeasonSnowBlob(ctx, -72, 10, 40, 13, night, 0.95);
  drawSeasonSnowBlob(ctx, 0, 12, 56, 15, night, 0.95);
  drawSeasonSnowBlob(ctx, 72, 10, 40, 13, night, 0.95);
  drawSeasonSnowBlob(ctx, 122, 8, 28, 11, night, 0.95);

  // Подарки у подножия: 15 коробок разных размеров и цветов с лентами и бантами (в пределах ±145 px).
  const gifts = [
    [-128, 6, 26, 22, -0.08],
    [-98, 9, 30, 26, 0.05],
    [-66, 12, 34, 29, -0.03],
    [-32, 10, 30, 26, 0.04],
    [0, 14, 38, 32, 0.0],
    [36, 10, 32, 27, -0.05],
    [68, 12, 28, 24, 0.06],
    [98, 8, 24, 21, -0.04],
    [126, 7, 22, 19, 0.07],
    [-112, 18, 24, 21, 0.05],
    [-78, 20, 26, 23, -0.04],
    [-46, 22, 24, 21, 0.06],
    [22, 22, 26, 22, -0.05],
    [54, 20, 24, 20, 0.04],
    [84, 21, 22, 18, -0.06],
  ];
  for (let i = 0; i < gifts.length; i++) {
    const [gx, gy, gw, gh, rot] = gifts[i];
    const [boxCol, ribCol] = HOLIDAY_GIFT_COLS[i % HOLIDAY_GIFT_COLS.length];
    drawHolidayGift(ctx, gx, gy, gw, gh, boxCol, ribCol, rot);
  }
  ctx.restore();
}

/** Ёлка (ель): гирлянды, шары и звезда на макушке — поверх ярусов и снега. */
holidayHooks.pine = (ctx, tierList, H, night, x = 0) => {
  if (holidayHooks.kind !== 'winter') return; // весной, летом и осенью ели без украшений
  if (!tierList || !tierList.length) return;
  const time = holidayHooks.time;
  const seed = Math.abs(x) * 0.013 + 0.4;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let ti = 0; ti < tierList.length; ti++) {
    const { ay, w, h } = tierList[ti];
    const gy = ay + h * 0.6;
    const gw = Math.max(6, w * 0.6);
    drawHolidayLights(ctx, -gw, gy, gw, gy, h * 0.3, Math.max(3, Math.min(7, Math.round(gw / 8))),
      time, night, seed + ti * 1.53, 1.0);
    const orn = w > 42 ? 2 : 1;
    for (let k = 0; k < orn; k++) {
      const fx = orn === 2 ? (k === 0 ? -0.62 : 0.62) : 0;
      const ox = fx * w * 0.7;
      const oy = ay + h * (0.8 - Math.abs(fx) * 0.2);
      const or = Math.max(3.4, Math.min(5.6, w * 0.09));
      drawHolidayOrnament(ctx, ox, oy, or, HOLIDAY_ORNAMENT_COLS[(ti + k) % HOLIDAY_ORNAMENT_COLS.length]);
    }
  }
  const topY = tierList[0].ay;
  drawHolidayStar(ctx, 0, topY - 5, 10, time, night);
  ctx.restore();
};

/** Домик: крупные огоньки по карнизу, банты на углах, огоньки над окнами, венок на двери. */
holidayHooks.house = (ctx, o, night) => {
  if (!o) return;
  if (holidayHooks.kind === 'spring') { drawValentineHouse(ctx, o, night); return; }
  if (holidayHooks.kind === 'summer') { drawSummerHouse(ctx, o, night); return; }
  if (holidayHooks.kind === 'autumn') { drawAutumnHouse(ctx, o, night); return; }
  const time = holidayHooks.time;
  const wallH = o.wallH;
  const hw = o.hw;
  const seed = ((o.x ?? hw * 5) * 0.011) + hw * 0.013;
  const y = -wallH + 3;
  const xl = -hw + 10;
  const xr = hw - 10;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const centerGap = !o.twoStory && o.sign ? 20 : 0;
  if (centerGap > 0) {
    drawHolidayLights(ctx, xl, y, -centerGap, y + 1, 7, 6, time, night, seed, 1.12);
    drawHolidayLights(ctx, centerGap, y + 1, xr, y, 7, 6, time, night, seed + 1.9, 1.12);
  } else {
    const n = Math.max(7, Math.min(24, Math.round((xr - xl) / 11)));
    drawHolidayLights(ctx, xl, y, xr, y, 7, n, time, night, seed, 1.12);
  }
  drawHolidayBow(ctx, xl + 4, y + 2, 1.25);
  drawHolidayBow(ctx, xr - 4, y + 2, 1.25);
  // Огоньки над окнами (не закрывают стёкла) + маленькие снежинки-украшения.
  const wFull = o.w ?? hw * 2;
  if (wFull >= 126) {
    for (let side = -1; side <= 1; side += 2) {
      const wx = side * hw * 0.58;
      const wy = -46;
      // Над окном — короткая нить огоньков (если нет навеса, который как раз над окном).
      if (!o.awning) drawHolidayLightLine(ctx, wx - 15, wy - 25, wx + 15, wy - 25, 3, time, night, seed + side * 1.3, 0.95);
      drawHolidayFlake(ctx, wx - 9, wy + 5, 4.4, 0.8);
    }
  }
  if (o.twoStory) {
    for (const fx of [-hw * 0.48, 0, hw * 0.48]) {
      const wy = -wallH * 0.76;
      drawHolidayLightLine(ctx, fx - 12, wy - 19, fx + 12, wy - 19, 3, time, night, seed + fx * 0.07, 0.9);
    }
  }
  // Венок на двери (дверь и ручка свободны).
  drawHolidayWreath(ctx, 0, -44, 12, time, night, seed + 0.5);
  ctx.restore();
};

/** Уличный фонарь: крупный венок с бантом на столбе. */
holidayHooks.lamp = (ctx, night, x = 0) => {
  if (holidayHooks.kind === 'spring') { drawValentineLamp(ctx, night, x); return; }
  if (holidayHooks.kind === 'summer') { drawSummerLamp(ctx, night, x); return; }
  if (holidayHooks.kind === 'autumn') { drawAutumnLamp(ctx, night, x); return; }
  const time = holidayHooks.time;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawHolidayWreath(ctx, 0, -102, 12.5, time, night, Math.abs(x) * 0.017);
  ctx.restore();
};

/** Достопримечательности и домики пони: ратуша, Сахарный уголок, бутик, дворец, беседка,
 *  домик Флаттершай, амбар Эпплджек, Клаудоминиум Радуги Дэш. */
holidayHooks.landmark = (ctx, kind, night) => {
  if (holidayHooks.kind === 'spring') { drawValentineLandmark(ctx, kind, night); return; }
  if (holidayHooks.kind === 'summer') { drawSummerLandmark(ctx, kind, night); return; }
  if (holidayHooks.kind === 'autumn') { drawAutumnLandmark(ctx, kind, night); return; }
  const time = holidayHooks.time;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (kind === 'townhall') {
    drawHolidayLights(ctx, -164, -158, 164, -158, 9, 24, time, night, 0.4, 1.25);
    drawHolidayWreath(ctx, -134, -140, 13, time, night, 0.2);
    drawHolidayWreath(ctx, 134, -140, 13, time, night, 1.6);
    drawHolidayBow(ctx, -64, -126, 1.35);
    drawHolidayBow(ctx, 64, -126, 1.35);
  } else if (kind === 'sugarcube') {
    drawHolidayLights(ctx, -140, -143, 140, -143, 8, 22, time, night, 0.8, 1.25);
    drawHolidayWreath(ctx, 0, -84, 18, time, night, 0.9);
    drawHolidayBow(ctx, -52, -100, 1.35);
    drawHolidayBow(ctx, 52, -100, 1.35);
    drawHolidayFlake(ctx, -96, -196, 9, 0.85);
    drawHolidayFlake(ctx, 92, -200, 9, 0.85);
  } else if (kind === 'boutique') {
    drawHolidayLights(ctx, -158, -150, 158, -150, 9, 24, time, night, 1.1, 1.25);
    drawHolidayLights(ctx, -92, -268, 92, -268, 7, 14, time, night, 2.2, 1.1);
    drawHolidayWreath(ctx, 0, -86, 18, time, night, 1.3);
    drawHolidayBow(ctx, -92, -264, 1.3);
    drawHolidayBow(ctx, 92, -264, 1.3);
    drawHolidayFlake(ctx, -70, -214, 8.5, 0.85);
    drawHolidayFlake(ctx, 70, -214, 8.5, 0.85);
  } else if (kind === 'palace') {
    drawHolidayLights(ctx, -66, -194, 66, -194, 6, 12, time, night, 0.5, 1.15);
    drawHolidayLightLine(ctx, -198, -200, -150, -262, 6, time, night, 0.9, 1.15);
    drawHolidayLightLine(ctx, 150, -262, 198, -200, 6, time, night, 2.4, 1.15);
    drawHolidayWreath(ctx, -92, -216, 12, time, night, 0.6);
    drawHolidayWreath(ctx, 92, -216, 12, time, night, 2.2);
    drawHolidayBow(ctx, -196, -196, 1.3);
    drawHolidayBow(ctx, 196, -196, 1.3);
    drawHolidayFlake(ctx, -148, -300, 9, 0.85);
    drawHolidayFlake(ctx, 148, -300, 9, 0.85);
  } else if (kind === 'gazebo') {
    drawHolidayLights(ctx, -92, -122, 92, -122, 24, 14, time, night, 0.9, 1.2);
    drawHolidayWreath(ctx, 0, -98, 15, time, night, 1.1);
    drawHolidayBow(ctx, -94, -124, 1.2);
    drawHolidayBow(ctx, 94, -124, 1.2);
  } else if (kind === 'fluttershy') {
    // Домик Флаттершай: огоньки по карнизу, венок над дверью, огоньки над окнами, снежинки на крыше.
    drawHolidayLights(ctx, -136, -179, 136, -179, 5, 20, time, night, 3.3, 1.15);
    drawHolidayBow(ctx, -134, -176, 1.35);
    drawHolidayBow(ctx, 134, -176, 1.35);
    drawHolidayWreath(ctx, 0, -133, 15, time, night, 3.7);
    drawHolidayLightLine(ctx, -108, -95, -64, -95, 4, time, night, 4.1, 1.0);
    drawHolidayLightLine(ctx, 64, -95, 108, -95, 4, time, night, 5.2, 1.0);
    drawHolidayFlake(ctx, -104, -214, 8.5, 0.9);
    drawHolidayFlake(ctx, -36, -252, 9, 0.9);
    drawHolidayFlake(ctx, 44, -258, 9, 0.9);
    drawHolidayFlake(ctx, 112, -212, 8.5, 0.9);
    drawHolidayBow(ctx, 104, -318, 1.15);
  } else if (kind === 'barn') {
    // Амбар Эпплджек: гирлянды по скатам крыши, венки на стенах, бант над воротами, снежинки.
    drawHolidayLightLine(ctx, -150, -158, -30, -258, 8, time, night, 1.7, 1.2);
    drawHolidayLightLine(ctx, 30, -258, 150, -158, 8, time, night, 3.1, 1.2);
    drawHolidayWreath(ctx, -104, -96, 15, time, night, 2.3);
    drawHolidayWreath(ctx, 104, -96, 15, time, night, 4.4);
    drawHolidayBow(ctx, 0, -116, 1.4);
    drawHolidayFlake(ctx, -80, -236, 8, 0.9);
    drawHolidayFlake(ctx, 0, -268, 8.5, 0.9);
    drawHolidayFlake(ctx, 80, -236, 8, 0.9);
  } else if (kind === 'cloudominium') {
    // Клаудоминиум Радуги Дэш: огоньки по карнизу, венки на башенках, звёздочки на куполах, бант у входа.
    drawHolidayLights(ctx, -120, -131, 120, -131, 4, 20, time, night, 0.8, 1.15);
    drawHolidayWreath(ctx, -112, -40, 11, time, night, 1.9);
    drawHolidayWreath(ctx, 112, -40, 11, time, night, 3.6);
    drawHolidayBow(ctx, 0, -99, 1.25);
    drawHolidayStar(ctx, -112, -152, 8, time, night);
    drawHolidayStar(ctx, 112, -152, 8, time, night);
    drawHolidayFlake(ctx, -126, -10, 8, 0.9);
    drawHolidayFlake(ctx, 126, -10, 8, 0.9);
    drawHolidayFlake(ctx, -92, -12, 7, 0.85);
    drawHolidayFlake(ctx, 92, -12, 7, 0.85);
  }
  ctx.restore();
};

/**
 * Отдельный праздничный проход по улице (только зима + «Праздник» вкл).
 * Не кэшируется: при выключении или смене сезона исчезает в том же кадре.
 */
export function drawHolidayWinterWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Статичные снежинки-декор над улицей (детерминированно, без частиц).
  for (let z = 6; z <= 14; z++) {
    for (let k = 0; k < 3; k++) {
      const fx = z * 1280 + 180 + k * 360 + ((z * 37 + k * 53) % 90);
      if (fx + 30 < viewLeft || fx - 30 > viewRight) continue;
      const fy = 60 + ((z * 53 + k * 97) % 140);
      const fr = 8 + ((z + k * 3) % 3) * 1.6;
      drawHolidayFlake(ctx, fx, fy, fr, 1);
    }
  }

  // 2. Гирлянды-огоньки между фонарями (пары фонарей центральной части города).
  for (const [lx1, lx2] of HOLIDAY_GARLAND_PAIRS) {
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    const n = Math.max(8, Math.min(24, Math.round((lx2 - lx1 - 40) / 22)));
    drawHolidayLights(ctx, lx1, 378, lx2, 378, 52, n, elapsed, night, lx1 * 0.013, 1.15);
  }

  // 3. Большая новогодняя ёлка на Центральной площади перед ратушей (12040; основание ±150).
  if (HOLIDAY_TREE_X + 165 >= viewLeft && HOLIDAY_TREE_X - 165 <= viewRight) {
    if (depthItems) depthItems.push({ z: HOLIDAY_TREE_Y, draw: (c) => drawHolidayBigTree(c, HOLIDAY_TREE_X, HOLIDAY_TREE_Y, night, elapsed) });
    else drawHolidayBigTree(ctx, HOLIDAY_TREE_X, HOLIDAY_TREE_Y, night, elapsed);
  }

  ctx.restore();
}

// ============================================================================
// ЗИМА БЕЗ ПРАЗДНИКА — сезонные объекты (только зима, winterWeight > 0.5; поверх, не в кэш)
// Снеговики (в праздник — нарядные), сани с подарками, ледяные фигуры, снегири на фонарях.
// ============================================================================
// Снеговики на брусчатке: (x, y) — основание; s — размер; v — вариант (0..2).
const WINTER_SNOWMEN = [
  { x: 3405, y: 640, s: 0.78, v: 0 },   // у домика Флаттершай (маленький)
  { x: 5590, y: 650, s: 0.95, v: 1 },   // у амбара Эпплджек (средний)
  { x: 7350, y: 646, s: 0.86, v: 2 },   // в парке пикников (средний)
  { x: 11470, y: 654, s: 1.3, v: 0 },   // на Центральной площади у ёлки (большой)
  { x: 13180, y: 650, s: 1.0, v: 1 },   // на Рыночной площади (средний)
  { x: 15210, y: 648, s: 0.9, v: 2 },   // у канала (средний)
];
// Сани с подарками.
const WINTER_SLEDS = [
  { x: 11690, y: 664, s: 1.05 },        // на брусчатке перед фонтаном, слева от ёлки (12040) — место освобождено под ёлку
  { x: 9910, y: 648, s: 0.85 },         // у входа в Понивилль
];
// Ледяные фигуры на постаментах: снежинка и звезда.
const WINTER_ICE_SCULPTURES = [
  { x: 11190, y: 648, s: 1.0, kind: 'flake' },   // на площади слева от ёлки
  { x: 14080, y: 646, s: 0.9, kind: 'star' },    // на Рыночной площади
];
// Фонари, на которых сидят снегири (верхушка фонаря — world y ≈ 353).
const WINTER_LAMP_BIRDS = [9265, 10110, 10640, 11360, 11960, 12720, 13320, 14010, 14850, 16600];

/**
 * Модель снеговика (экспорт): используется в art-preview и в мире (drawWinterSeasonWorld).
 * Та же отрисовка, что у снеговиков в мире, с исправленными ведром и ртом:
 *  - ведро (вар.0, праздник): сверху узкое дно (~0.67 ширины обода), снизу широкий обод-валик на голове,
 *    ручка-дужка на ободе свисает вниз по бокам головы; наклон 7°; обод перекрывает ~12% верхнего шара;
 *    сверху ручки/каёмки нет.
 *  - рот — плавная улыбка в средней-нижней части головы (ниже носа, выше подбородка) у всех вариантов
 *    и в обоих состояниях; шарф/гирлянда рот не перекрывают.
 * Заменила drawWinterSnowman в мире.
 */
export function drawSnowmanModel(ctx, x, y, s, variant, decorated, night, time, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Тень и сугроб у основания.
  ctx.fillStyle = 'rgba(28, 36, 62, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 32, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSeasonSnowBlob(ctx, 0, 4, 36, 10, night, 0.95);

  // Руки-ветки (за шарами).
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2.6;
  for (const side of [-1, 1]) {
    const lift = side < 0 ? -16 - variant * 3 : -12 + variant * 3;
    ctx.beginPath();
    ctx.moveTo(side * 14, -50);
    ctx.quadraticCurveTo(side * 27, -53, side * 38, -52 + lift * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 29, -52 + lift * 0.25);
    ctx.lineTo(side * 33, -59 + lift * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 33, -52 + lift * 0.4);
    ctx.lineTo(side * 41, -46 + lift * 0.45);
    ctx.stroke();
  }

  // Три снежных шара (снизу вверх) с мягким объёмом.
  const ball = (cx, cy, r) => {
    const g = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.38, r * 0.12, cx, cy, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.62, '#eef4fc');
    g.addColorStop(1, night > 0.05 ? '#b9c9e2' : '#c9d8ee');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(112, 138, 176, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  ball(0, -21, 22);
  ball(0, -52, 16.5);
  ball(0, -77, 12.5);

  // Лицо: глаза в верхней трети головы (-81.5), нос-морковка по центру между глазами и ртом,
  // рот — плавная улыбка в средней-нижней части головы (y -69.4..-68.4, ~4 px над нижней кромкой -64.5).
  ctx.fillStyle = '#2a2c3e';
  for (const ex of [-4.4, 4.4]) {
    ctx.beginPath();
    ctx.arc(ex, -81.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(-4.9, -82.2, 0.7, 0, Math.PI * 2);
  ctx.fill();
  const noseDir = variant === 1 ? -1 : 1;
  const noseLen = variant === 2 ? 14 : 10.5;
  ctx.fillStyle = '#ff8a2a';
  ctx.strokeStyle = '#b85a12';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(noseDir * 1.5, -77.8);
  ctx.lineTo(noseDir * noseLen, -74.4);
  ctx.lineTo(noseDir * 1.5, -72.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Улыбка: концы на y -69.4, низ дуги на y -68.4; нижняя кромка головы на y -64.5.
  ctx.strokeStyle = '#33334a';
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(-4.6, -69.4);
  ctx.quadraticCurveTo(0, -67.4, 4.6, -69.4);
  ctx.stroke();
  // Пуговицы на среднем шаре (у вариантов разное число и цвет).
  if (variant === 1) {
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = '#33334a';
      ctx.beginPath();
      ctx.arc(0, -57 + i * 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = variant === 2 && i === 0 ? '#c62b3a' : '#33334a';
      const bx = i === 1 && variant === 2 ? 4 : 0;
      ctx.beginPath();
      ctx.arc(bx, -60 + i * 6.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (decorated) {
    // Шарф: лента на шее и свисающий конец с бахромой.
    const scCols = ['#c62b3a', '#2f9c4e', '#e8b13a'];
    const scCol = scCols[variant % scCols.length];
    ctx.fillStyle = scCol;
    ctx.strokeStyle = 'rgba(40, 22, 22, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-14.5, -66.5, 29, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -62);
    ctx.lineTo(15, -60);
    ctx.lineTo(14, -43);
    ctx.lineTo(7.5, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = scCol;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(8.8 + i * 2.2, -43.5);
      ctx.lineTo(8.6 + i * 2.4, -39);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, -63);
    ctx.lineTo(12, -63);
    ctx.stroke();
    // Головной убор: ведро (variant 0) или вязаная шапка с помпоном (variant 1, 2).
    if (variant === 0) {
      // Ведро вверх дном: узкое дно сверху, широкий обод-валик снизу на голове, наклон 7°.
      // Обод перекрывает верхний шар с y -89.5 до -86.6 (~2.9 px, ~12% диаметра 25).
      ctx.save();
      ctx.translate(0, -86.6);
      ctx.rotate(0.12);
      // Тень обода на голове.
      ctx.fillStyle = 'rgba(60, 76, 108, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 1.2, 12.2, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Корпус-трапеция: низ (у обода) 22.4 px, верх (дно) 16.8 px = 0.75 низа и 0.67 обода.
      const bodyGrad = ctx.createLinearGradient(-11, 0, 11, 0);
      bodyGrad.addColorStop(0, '#b9c5d8');
      bodyGrad.addColorStop(0.45, '#9aa7bd');
      bodyGrad.addColorStop(1, '#6f7b92');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#4a5366';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-11.2, -1.2);
      ctx.lineTo(-8.4, -16.5);
      ctx.lineTo(8.4, -16.5);
      ctx.lineTo(11.2, -1.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Блик и тень на металле.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(-8.4, -2.4);
      ctx.lineTo(-6.8, -15.2);
      ctx.lineTo(-3.9, -15.2);
      ctx.lineTo(-5.1, -2.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(52, 62, 82, 0.25)';
      ctx.beginPath();
      ctx.moveTo(5.8, -2.4);
      ctx.lineTo(6.4, -15.2);
      ctx.lineTo(8.2, -15.2);
      ctx.lineTo(9.8, -2.4);
      ctx.closePath();
      ctx.fill();
      // Верх — узкое закрытое дно: только лёгкая тень, без каёмки и ручки.
      ctx.fillStyle = 'rgba(52, 62, 82, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, -16.5, 8.0, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Широкий обод-валик на голове.
      const rimGrad = ctx.createLinearGradient(-12.6, 0, 12.6, 0);
      rimGrad.addColorStop(0, '#cfdaea');
      rimGrad.addColorStop(0.5, '#a8b5ca');
      rimGrad.addColorStop(1, '#7c889e');
      ctx.fillStyle = rimGrad;
      ctx.strokeStyle = '#4a5366';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-12.6, -3.2, 25.2, 3.2, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Ручка-дужка: крепится к краям обода и свисает вниз по бокам головы (низ дуги на y -62.6,
      // рот на y -69.4..-68.4 не перекрывает: на этой высоте дужка на x ±10.8).
      ctx.strokeStyle = '#525c70';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12.3, -89.6);
      ctx.bezierCurveTo(-18.0, -84.0, -17.8, -73.0, -12.0, -67.5);
      ctx.bezierCurveTo(-7.0, -62.5, 7.2, -62.5, 12.4, -66.8);
      ctx.bezierCurveTo(18.0, -72.5, 17.5, -83.2, 12.7, -86.8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-13.0, -88.0);
      ctx.bezierCurveTo(-16.8, -83.0, -16.8, -74.0, -12.4, -68.6);
      ctx.stroke();
    } else {
      const hatCol = variant === 1 ? '#c62b3a' : '#2f9c4e';
      ctx.fillStyle = hatCol;
      ctx.strokeStyle = 'rgba(40, 22, 22, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-13, -88);
      ctx.quadraticCurveTo(-12, -99, 0, -105);
      ctx.quadraticCurveTo(12, -99, 13, -88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff4e0';
      ctx.beginPath();
      ctx.roundRect(-14.5, -91, 29, 6.2, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff4e0';
      ctx.beginPath();
      ctx.arc(0, -108, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Гирлянда-огоньки через нижний шар (своё мигание у каждого снеговика).
    drawHolidayLights(ctx, -20, -43, 20, -43, 17, 5, time, night, seed, 0.95);
    // Подарок у ног (variant 0, 2) или бант на ветке (variant 1).
    if (variant === 1) {
      drawHolidayBow(ctx, -34, -62, 0.95);
    } else {
      const gCol = HOLIDAY_GIFT_COLS[variant % HOLIDAY_GIFT_COLS.length];
      drawHolidayGift(ctx, variant === 0 ? 29 : -29, 5, 16, 14, gCol[0], gCol[1], variant === 0 ? 0.06 : -0.06);
    }
  }
  ctx.restore();
}

/** Сани с подарками (только зима): два полоза, дощатый короб, коробки с лентами. */
function drawWinterSled(ctx, x, y, s, decorated, night, time, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(28, 36, 62, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 38, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSeasonSnowBlob(ctx, -6, 4, 34, 8, night, 0.9);
  // Полозья (дальний чуть выше и темнее) со стойками.
  for (const [ry, col] of [[-1, '#8f3324'], [2, '#b23a26']]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-32, ry - 2);
    ctx.lineTo(24, ry - 2);
    ctx.quadraticCurveTo(38, ry - 4, 36, ry - 15);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    for (const sx of [-24, -6, 12]) {
      ctx.beginPath();
      ctx.moveTo(sx, ry - 2);
      ctx.lineTo(sx, ry - 12);
      ctx.stroke();
    }
  }
  // Дощатый короб.
  ctx.fillStyle = '#b87c42';
  ctx.strokeStyle = '#6e441f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-31, -28, 58, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c98d52';
  ctx.beginPath();
  ctx.roundRect(-31, -30, 58, 5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110, 68, 31, 0.55)';
  ctx.lineWidth = 1;
  for (const lx of [-18, -4, 10]) {
    ctx.beginPath();
    ctx.moveTo(lx, -23);
    ctx.lineTo(lx, -13);
    ctx.stroke();
  }
  // Подарки в санях.
  drawHolidayGift(ctx, -16, -29, 22, 19, HOLIDAY_GIFT_COLS[0][0], HOLIDAY_GIFT_COLS[0][1], -0.05);
  drawHolidayGift(ctx, 8, -29, 20, 17, HOLIDAY_GIFT_COLS[1][0], HOLIDAY_GIFT_COLS[1][1], 0.04);
  drawHolidayGift(ctx, -4, -46, 19, 16, HOLIDAY_GIFT_COLS[2][0], HOLIDAY_GIFT_COLS[2][1], 0.02);
  drawHolidayGift(ctx, 20, -26, 15, 13, HOLIDAY_GIFT_COLS[3][0], HOLIDAY_GIFT_COLS[3][1], -0.07);
  if (decorated) {
    // Праздник: бант на носу саней и огоньки по борту.
    drawHolidayBow(ctx, 30, -14, 1.0);
    drawHolidayLights(ctx, -28, -30, 24, -30, 8, 5, time, night, seed, 0.95);
  }
  ctx.restore();
}

/** Ледяная фигура на снежном постаменте (только зима): снежинка или звезда изо льда. */
function drawWinterIceSculpture(ctx, x, y, s, kind, decorated, night, time, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(28, 36, 62, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSeasonSnowBlob(ctx, 0, 4, 30, 9, night, 0.92);
  // Голубое свечение (ночью сильнее, в праздник — ярче).
  const glowA = Math.min(1, (0.1 + 0.3 * night) * (decorated ? 1.35 : 1));
  ctx.fillStyle = `rgba(170, 222, 255, ${glowA.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, -72, 34, 0, Math.PI * 2);
  ctx.fill();
  // Ледяной постамент.
  ctx.fillStyle = night > 0.05 ? '#a9d6f2' : '#c4e8fb';
  ctx.strokeStyle = '#6fb4dd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-20, -20, 40, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.roundRect(-16, -18, 10, 16, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(111, 180, 221, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, -17);
  ctx.lineTo(15, -5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(15, -17);
  ctx.lineTo(4, -5);
  ctx.stroke();
  // Ледяная фигура: звезда или шестилучевая снежинка.
  const cy = -72;
  if (kind === 'star') {
    ctx.fillStyle = 'rgba(190, 232, 255, 0.95)';
    ctx.strokeStyle = '#5fa9dc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? 28 : 12.5;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? 15 : 7;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#4f9fd6';
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(Math.cos(a) * 29, cy + Math.sin(a) * 29);
      ctx.stroke();
    }
    ctx.strokeStyle = '#bfe8ff';
    ctx.lineWidth = 4.2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(Math.cos(a) * 29, cy + Math.sin(a) * 29);
      ctx.stroke();
      const bx = Math.cos(a) * 17;
      const by = cy + Math.sin(a) * 17;
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + sg * 0.85) * 9, by + Math.sin(a + sg * 0.85) * 9);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Искры-блики (детерминированно, без частиц).
  const tw = 0.55 + 0.45 * Math.sin(time * 2.4 + seed);
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + 0.5 * tw).toFixed(3)})`;
  for (const [sx, sy, sr] of [[-15, cy - 16, 1.8], [14, cy - 6, 1.5], [2, cy + 20, 1.6]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  if (decorated) {
    // Праздник: цветные огоньки у подножия постамента.
    for (let i = 0; i < 3; i++) {
      drawHolidayBulb(ctx, -16 + i * 16, -4, 2.2, HOLIDAY_LIGHT_COLS[(i + 1) % HOLIDAY_LIGHT_COLS.length],
        time, night, 2, i, seed);
    }
  }
  ctx.restore();
}

/** Снегирь на коньке фонаря (только зима): красная грудка, чёрная шапочка, лёгкое покачивание. */
function drawWinterBullfinch(ctx, x, y, s, flip, time, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.rotate(Math.sin(time * 1.3 + phase) * 0.05);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Лапки на коньке фонаря.
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 1.2;
  for (const fx of [-2, 2.5]) {
    ctx.beginPath();
    ctx.moveTo(fx, -3);
    ctx.lineTo(fx, 2);
    ctx.stroke();
  }
  // Хвост.
  ctx.fillStyle = '#3b3340';
  ctx.beginPath();
  ctx.moveTo(-5, -10);
  ctx.lineTo(-15, -5);
  ctx.lineTo(-13.5, -1.5);
  ctx.lineTo(-4, -6);
  ctx.closePath();
  ctx.fill();
  // Тело и грудка.
  ctx.fillStyle = '#d83a3a';
  ctx.beginPath();
  ctx.ellipse(0, -11, 7.5, 8.2, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a0a0';
  ctx.beginPath();
  ctx.ellipse(2.4, -8.6, 4.2, 5.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Крыло с бликом.
  ctx.fillStyle = '#4a3a48';
  ctx.beginPath();
  ctx.ellipse(-2.2, -11.5, 4.6, 6.0, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(-5.4, -14);
  ctx.lineTo(-1.6, -16.4);
  ctx.lineTo(-2.6, -12);
  ctx.closePath();
  ctx.fill();
  // Голова с чёрной шапочкой.
  ctx.fillStyle = '#3b3340';
  ctx.beginPath();
  ctx.arc(4.6, -19.5, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d83a3a';
  ctx.beginPath();
  ctx.ellipse(5.4, -17.2, 4.4, 3.4, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Клюв и глаз.
  ctx.fillStyle = '#4a4a52';
  ctx.beginPath();
  ctx.moveTo(9.6, -20.4);
  ctx.lineTo(14.2, -19.2);
  ctx.lineTo(9.6, -17.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c24';
  ctx.beginPath();
  ctx.arc(6.4, -21.2, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.arc(6.0, -21.6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Зимний сезонный проход (только зима, winterWeight > 0.5): снеговики, сани с подарками,
 * ледяные фигуры, снегири на фонарях. В праздник (decorated) снеговики, сани и фигуры нарядные.
 * Не кэшируется: при смене сезона исчезает в том же кадре.
 */
export function drawWinterSeasonWorld(ctx, night, elapsed, viewLeft, viewRight, decorated = false, depthItems = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // 1. Снегири на коньках фонарей (верхушка фонаря — y ≈ 353).
  for (let i = 0; i < WINTER_LAMP_BIRDS.length; i++) {
    const lx = WINTER_LAMP_BIRDS[i];
    if (lx + 30 < viewLeft || lx - 30 > viewRight) continue;
    drawWinterBullfinch(ctx, lx, 353, 1.0, i % 2 === 1, elapsed, i * 1.7);
  }
  // 2. Снеговики (разные размеры и варианты).
  for (let i = 0; i < WINTER_SNOWMEN.length; i++) {
    const m = WINTER_SNOWMEN[i];
    if (m.x + 70 < viewLeft || m.x - 70 > viewRight) continue;
    const seed = 0.7 + i * 1.9;
    if (depthItems) { depthItems.push({ z: m.y, draw: (c) => drawSnowmanModel(c, m.x, m.y, m.s, m.v, decorated, night, elapsed, seed) }); continue; }
    drawSnowmanModel(ctx, m.x, m.y, m.s, m.v, decorated, night, elapsed, seed);
  }
  // 3. Сани с подарками.
  for (let i = 0; i < WINTER_SLEDS.length; i++) {
    const sl = WINTER_SLEDS[i];
    if (sl.x + 70 < viewLeft || sl.x - 70 > viewRight) continue;
    const seed = 1.3 + i * 2.2;
    if (depthItems) { depthItems.push({ z: sl.y, draw: (c) => drawWinterSled(c, sl.x, sl.y, sl.s, decorated, night, elapsed, seed) }); continue; }
    drawWinterSled(ctx, sl.x, sl.y, sl.s, decorated, night, elapsed, seed);
  }
  // 4. Ледяные фигуры на постаментах.
  for (let i = 0; i < WINTER_ICE_SCULPTURES.length; i++) {
    const sc = WINTER_ICE_SCULPTURES[i];
    if (sc.x + 60 < viewLeft || sc.x - 60 > viewRight) continue;
    const seed = 2.1 + i * 1.4;
    if (depthItems) { depthItems.push({ z: sc.y, draw: (c) => drawWinterIceSculpture(c, sc.x, sc.y, sc.s, sc.kind, decorated, night, elapsed, seed) }); continue; }
    drawWinterIceSculpture(ctx, sc.x, sc.y, sc.s, sc.kind, decorated, night, elapsed, seed);
  }
  ctx.restore();
}

// ============================================================================
// ВЕСНА — ДЕНЬ СВЯТОГО ВАЛЕНТИНА (только декор мира; поверх, не в кэш)
// ============================================================================
const VALENTINE_HEART_COLS = ['#ff4d7a', '#e8324f', '#ff8fb3', '#ffd23f', '#ff5c8a', '#c4203f'];
const VALENTINE_LIGHT_COLS = ['#ff4d7a', '#ff2e4d', '#ffd23f', '#ff9bb8', '#ff6b8b'];
// Центральная площадь: тот же свободный проём между фонарём (11600) и фонтаном (11712).
const VALENTINE_ARCH_X = 11656;
const VALENTINE_ARCH_Y = 642;

/** Кэш процедурного спрайта розового ореола (радиальный градиент, без PNG/base64). */
let valentineGlowSprite = null;
function valentineGlowImage() {
  if (valentineGlowSprite !== null) return valentineGlowSprite;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    valentineGlowSprite = false;
    return false;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255, 196, 218, 1)');
    rg.addColorStop(0.32, 'rgba(255, 140, 182, 0.56)');
    rg.addColorStop(0.68, 'rgba(255, 110, 160, 0.2)');
    rg.addColorStop(1, 'rgba(255, 90, 140, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    valentineGlowSprite = c;
  } catch (e) {
    valentineGlowSprite = false;
  }
  return valentineGlowSprite;
}

/** Розово-красный ореол вокруг сердечка/фонарика; fallback — круглая подложка. */
function drawValentineGlow(ctx, x, y, R, alpha) {
  if (alpha <= 0.01 || R <= 0) return;
  const img = valentineGlowImage();
  const prevA = ctx.globalAlpha;
  ctx.globalAlpha = prevA * Math.min(1, alpha);
  if (img && typeof ctx.drawImage === 'function') {
    ctx.drawImage(img, x - R, y - R, R * 2, R * 2);
  } else {
    ctx.fillStyle = 'rgba(255, 150, 190, 1)';
    ctx.beginPath();
    ctx.arc(x, y, R * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prevA;
}

/** Контур сердца (полуширина ≈ 1.25 r). */
function traceValentineHeart(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 2.0, y + r * 0.1, x - r * 1.35, y - r * 1.5, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 1.35, y - r * 1.5, x + r * 2.0, y + r * 0.1, x, y + r);
  ctx.closePath();
}

/** Сердце с контуром и бликом. */
function drawValentineHeart(ctx, x, y, r, col, edge = 'rgba(150, 24, 54, 0.5)', hiA = 0.55, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.fillStyle = col;
  traceValentineHeart(ctx, 0, 0, r);
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.max(0.8, r * 0.14);
    ctx.stroke();
  }
  if (hiA > 0.02) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, hiA).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(-r * 0.5, -r * 0.42, r * 0.3, r * 0.19, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Сердце с пульсирующим розовым ореолом (свой режим мигания у каждой нити). */
function drawValentineGlowHeart(ctx, x, y, r, col, time, night, mode, idx, seed) {
  const b = holidayBulbPulse(mode, idx, time, seed);
  const glowA = Math.min(1, (0.12 + 0.56 * night) * (0.35 + 0.65 * b));
  drawValentineGlow(ctx, x, y, r * 5.2, glowA);
  drawValentineHeart(ctx, x, y, r, col, 'rgba(140, 20, 50, 0.45)', 0.3 + 0.55 * b);
}

/** Розовый цветок (5 лепестков и золотая серединка). */
function drawValentineFlower(ctx, x, y, r, petalCol, centerCol = '#ffd23f', rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = petalCol;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerCol;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Венок-сердечки из цветов и сердечек с красным бантом (радиус r). */
function drawValentineWreath(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  const b = holidayBulbPulse(2, 0, time, seedPh);
  drawValentineGlow(ctx, 0, 0, r * 2.9, Math.min(1, (0.12 + 0.44 * night) * (0.4 + 0.6 * b)));
  ctx.fillStyle = '#ffb3cb';
  ctx.strokeStyle = '#d6497a';
  ctx.lineWidth = Math.max(1.4, r * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const n = Math.max(5, Math.round(r / 4.2));
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i % 2 === 0) drawValentineHeart(ctx, px, py, r * 0.36 + 1.0, VALENTINE_HEART_COLS[i % 3], 'rgba(150, 24, 54, 0.45)', 0.45);
    else drawValentineFlower(ctx, px, py, r * 0.44, i % 4 === 1 ? '#fff0f6' : '#ff9bb8', '#ffd23f', i * 0.7);
  }
  ctx.restore();
  drawHolidayBow(ctx, x, y + r * 1.02, Math.max(0.75, r / 9.5));
}

/** Гирлянда-сердечки с огоньками (провис sag вниз): ≤ 14 сердечек + ≤ 13 лампочек = ≤ 27 на нить. */
function drawValentineHeartGarland(ctx, x1, y1, x2, y2, sag, n, time, night, seedPh = 0, bulk = 1) {
  const windX = windFlagSway(time, (x1 + x2) * 0.5, seedPh) * 3;
  const mx = (x1 + x2) * 0.5 + windX;
  const my = (y1 + y2) * 0.5 + sag + windFlagSway(time, (x1 + x2) * 0.5, seedPh + 0.7) * 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(150, 52, 86, 0.72)';
  ctx.lineWidth = 1.4 + 0.5 * bulk;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const count = Math.max(1, Math.min(14, n | 0));
  const mode = holidayModeOf(seedPh + 1.3);
  const seed = Math.abs(seedPh) % 7.13;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 + 2.0 + 1.4 * bulk;
    const r = (3.1 + (i % 2) * 1.0) * bulk;
    drawValentineGlowHeart(ctx, px, py, r, VALENTINE_HEART_COLS[i % VALENTINE_HEART_COLS.length], time, night, mode, i, seed);
  }
  for (let i = 0; i < Math.max(0, count - 1); i++) {
    const t = (i + 1) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2;
    drawHolidayBulb(ctx, px, py, 2.2 * bulk, VALENTINE_LIGHT_COLS[(i + 1) % VALENTINE_LIGHT_COLS.length],
      time, night, mode, i + 1, seed + 2.1);
  }
  ctx.restore();
}

/** Большая праздничная арка с сердцем на постаменте (ширина ≤ 86 px, высота ≈ 300 px). */
export function drawValentineArch(ctx, x, y, night, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const glowPulse = 0.88 + 0.12 * Math.sin(time * 1.7);
  // Мягкая тень на брусчатке.
  ctx.fillStyle = 'rgba(74, 30, 54, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Розовое свечение (ночью сильнее).
  if (night > 0.03) drawValentineGlow(ctx, 0, -150, 165, (0.18 + 0.4 * night) * glowPulse);

  const archCy = -156;
  const archRx = 34;
  const archRy = 104;
  // Постамент-ступени.
  ctx.fillStyle = '#ffe6ef';
  ctx.strokeStyle = '#c9365f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-40, -8, 80, 12, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd0e0';
  ctx.beginPath(); ctx.roundRect(-36, -16, 72, 10, 4); ctx.fill(); ctx.stroke();
  // Полосатые бело-розовые колонны.
  for (const sx of [-archRx, archRx]) {
    ctx.fillStyle = '#fff2f7';
    ctx.strokeStyle = '#c9365f';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(sx - 7.5, -158, 15, 146, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5c8a';
    for (let sy = -150; sy < -24; sy += 26) ctx.fillRect(sx - 6, sy, 12, 9);
    ctx.fillStyle = '#ffd0e0';
    ctx.beginPath(); ctx.roundRect(sx - 11, -164, 22, 9, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(sx - 11, -19, 22, 8, 3); ctx.fill(); ctx.stroke();
  }
  // Арка (полуэллипс): контур, розовая лента, светлый блик.
  const traceArch = () => { ctx.beginPath(); ctx.ellipse(0, archCy, archRx, archRy, 0, Math.PI, Math.PI * 2); };
  ctx.strokeStyle = '#b32850'; ctx.lineWidth = 19; traceArch(); ctx.stroke();
  ctx.strokeStyle = '#ff7fa8'; ctx.lineWidth = 15; traceArch(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 226, 236, 0.75)'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, archCy, archRx - 2, archRy - 5, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  // Гирлянда-сердечки по арке (бегущая волна).
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + ((i + 0.5) / 9) * Math.PI;
    const hx = Math.cos(a) * archRx;
    const hy = archCy + Math.sin(a) * archRy;
    drawValentineGlowHeart(ctx, hx, hy, 4.6, VALENTINE_HEART_COLS[i % VALENTINE_HEART_COLS.length], time, night, 0, i, 2.7);
  }
  // Большое сердце в центре арки на золотой ленте.
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -252); ctx.lineTo(0, -204); ctx.stroke();
  const heartPulse = 0.9 + 0.1 * Math.sin(time * 2.2);
  drawValentineGlow(ctx, 0, -186, 54 * heartPulse, Math.min(1, (0.28 + 0.5 * night) * heartPulse));
  drawValentineHeart(ctx, 0, -185, 20, '#e8324f', '#8f1730', 0.5);
  drawValentineHeart(ctx, -4, -190, 4.2, 'rgba(255, 196, 214, 0.9)', null, 0);
  // Гирлянда-сердечки между колоннами (под сердцем).
  drawValentineHeartGarland(ctx, -26.5, -150, 26.5, -150, 18, 4, time, night, 1.9, 0.85);
  // Бант и сердечко-навершие на макушке арки.
  drawHolidayBow(ctx, 0, -270, 1.4);
  const topPulse = 0.86 + 0.14 * Math.sin(time * 2.6 + 1.0);
  drawValentineGlow(ctx, 0, -288, 30 * topPulse, Math.min(1, (0.3 + 0.45 * night) * topPulse));
  drawValentineHeart(ctx, 0, -288, 8.5, '#ff4d7a', '#8f1730', 0.5);
  // Цветы у подножия колонн и на капителях.
  drawValentineFlower(ctx, -34, -170, 4.6, '#fff0f6', '#ffd23f', 0.4);
  drawValentineFlower(ctx, 34, -170, 4.6, '#fff0f6', '#ffd23f', 1.1);
  for (const [fx, flCol] of [[-34, '#ff8fb3'], [-24, '#fff0f6'], [24, '#fff0f6'], [34, '#ff8fb3']]) {
    drawValentineFlower(ctx, fx, -10, 4.6, flCol, '#ffd23f', fx * 0.12);
  }
  ctx.restore();
}

/** Дом весной: гирлянды-сердечки по карнизу, банты, цветы на подоконниках, сердечки над окнами,
 *  венок-сердечки на двери. Окна/двери/вывеска свободны. */
function drawValentineHouse(ctx, o, night) {
  const time = holidayHooks.time;
  const wallH = o.wallH;
  const hw = o.hw;
  const seed = ((o.x ?? hw * 5) * 0.011) + hw * 0.017;
  const y = -wallH + 3;
  const xl = -hw + 10;
  const xr = hw - 10;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const centerGap = !o.twoStory && o.sign ? 22 : 0;
  if (centerGap > 0) {
    drawValentineHeartGarland(ctx, xl, y, -centerGap, y + 1, 6, 5, time, night, seed, 1.35);
    drawValentineHeartGarland(ctx, centerGap, y + 1, xr, y, 6, 5, time, night, seed + 1.9, 1.35);
  } else {
    const n = Math.max(6, Math.min(13, Math.round((xr - xl) / 17)));
    drawValentineHeartGarland(ctx, xl, y, xr, y, 7, n, time, night, seed, 1.4);
  }
  drawHolidayBow(ctx, xl + 4, y + 2, 1.35);
  drawHolidayBow(ctx, xr - 4, y + 2, 1.35);
  const wFull = o.w ?? hw * 2;
  // Окна первого этажа: цветы на подоконниках и сердечко над окном.
  if (wFull >= 126) {
    for (let side = -1; side <= 1; side += 2) {
      const wx = side * hw * 0.58;
      const wy = -46;
      drawValentineFlower(ctx, wx - 9, wy + 20, 4.6, '#ff8fb3', '#ffd23f', 0.4);
      drawValentineFlower(ctx, wx + 1, wy + 21, 5.2, '#fff0f6', '#ffd23f', 1.1);
      drawValentineFlower(ctx, wx + 10, wy + 20, 4.4, '#e8324f', '#ffd23f', 2.0);
      if (!o.awning) drawValentineGlowHeart(ctx, wx, wy - 25, 4.4, side < 0 ? '#ff4d7a' : '#e8324f',
        time, night, 1, side + 1, seed + side * 1.3);
    }
  }
  if (o.twoStory) {
    for (const fx of [-hw * 0.48, 0, hw * 0.48]) {
      const wy = -wallH * 0.76;
      drawValentineFlower(ctx, fx - 8, wy + 18, 4.2, '#ff9bb8', '#ffd23f', 0.7);
      drawValentineFlower(ctx, fx + 1, wy + 19, 4.8, '#fff0f6', '#ffd23f', 1.5);
      drawValentineFlower(ctx, fx + 10, wy + 18, 4.0, '#ff4d7a', '#ffd23f', 2.3);
      drawValentineHeart(ctx, fx, wy - 22, 4.2, VALENTINE_HEART_COLS[fx > 0 ? 0 : fx < 0 ? 1 : 2], 'rgba(150, 24, 54, 0.45)', 0.4);
    }
  }
  // Венок-сердечки на двери (дверь и ручка свободны).
  drawValentineWreath(ctx, 0, -44, 12, time, night, seed + 0.5);
  ctx.restore();
}

/** Уличный фонарь весной: крупный венок-сердечки с бантом и сердечко под плафоном. */
function drawValentineLamp(ctx, night, x = 0) {
  const time = holidayHooks.time;
  const seed = Math.abs(x) * 0.017 + 0.6;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawValentineWreath(ctx, 0, -104, 13, time, night, seed);
  drawValentineGlowHeart(ctx, 0, -128, 4.4, '#ff4d7a', time, night, holidayModeOf(seed), 0, seed);
  ctx.restore();
}

/** Достопримечательности и домики пони весной: гирлянды-сердечки, венки, банты, цветы. */
function drawValentineLandmark(ctx, kind, night) {
  const time = holidayHooks.time;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (kind === 'townhall') {
    drawValentineHeartGarland(ctx, -160, -158, 160, -158, 12, 12, time, night, 0.4, 1.5);
    drawValentineWreath(ctx, -134, -140, 13.5, time, night, 0.2);
    drawValentineWreath(ctx, 134, -140, 13.5, time, night, 1.6);
    drawHolidayBow(ctx, -64, -126, 1.5);
    drawHolidayBow(ctx, 64, -126, 1.5);
    drawValentineGlowHeart(ctx, 0, -137, 5.4, '#e8324f', time, night, 1, 0, 0.8);
    drawValentineFlower(ctx, -74, -40, 5.2, '#ff8fb3', '#ffd23f', 0.3);
    drawValentineFlower(ctx, 74, -40, 5.2, '#ff8fb3', '#ffd23f', 1.3);
  } else if (kind === 'sugarcube') {
    drawValentineHeartGarland(ctx, -138, -143, 138, -143, 10, 11, time, night, 0.8, 1.5);
    drawValentineGlowHeart(ctx, 0, -128, 5.6, '#e8324f', time, night, 0, 0, 0.9);
    drawHolidayBow(ctx, -52, -128, 1.4);
    drawHolidayBow(ctx, 52, -128, 1.4);
    drawValentineGlowHeart(ctx, -98, -104, 4.4, '#ff4d7a', time, night, 1, 1, 1.2);
    drawValentineGlowHeart(ctx, 98, -104, 4.4, '#ff4d7a', time, night, 1, 2, 1.2);
    drawValentineFlower(ctx, -130, -40, 5.2, '#ff8fb3', '#ffd23f', 0.5);
    drawValentineFlower(ctx, 130, -40, 5.2, '#ff8fb3', '#ffd23f', 1.5);
  } else if (kind === 'boutique') {
    drawValentineHeartGarland(ctx, -154, -150, 154, -150, 12, 12, time, night, 1.1, 1.5);
    drawValentineHeartGarland(ctx, -92, -268, 92, -268, 8, 8, time, night, 2.2, 1.25);
    drawValentineWreath(ctx, 0, -86, 18, time, night, 1.3);
    drawHolidayBow(ctx, -92, -264, 1.4);
    drawHolidayBow(ctx, 92, -264, 1.4);
    drawValentineGlowHeart(ctx, -70, -214, 5.2, '#ff4d7a', time, night, 1, 1, 2.9);
    drawValentineGlowHeart(ctx, 70, -214, 5.2, '#ff4d7a', time, night, 1, 2, 2.9);
    drawValentineFlower(ctx, -142, -36, 5.2, '#ff8fb3', '#ffd23f', 0.6);
    drawValentineFlower(ctx, 142, -36, 5.2, '#ff8fb3', '#ffd23f', 1.6);
  } else if (kind === 'palace') {
    drawValentineHeartGarland(ctx, -68, -196, 68, -196, 5, 7, time, night, 0.5, 1.25);
    drawValentineHeartGarland(ctx, -196, -200, -150, -262, 5, 5, time, night, 0.9, 1.25);
    drawValentineHeartGarland(ctx, 150, -262, 196, -200, 5, 5, time, night, 2.4, 1.25);
    drawValentineWreath(ctx, -92, -216, 12.5, time, night, 0.6);
    drawValentineWreath(ctx, 92, -216, 12.5, time, night, 2.2);
    drawHolidayBow(ctx, -196, -196, 1.4);
    drawHolidayBow(ctx, 196, -196, 1.4);
    drawValentineGlowHeart(ctx, -148, -300, 6, '#e8324f', time, night, 0, 1, 3.4);
    drawValentineGlowHeart(ctx, 148, -300, 6, '#e8324f', time, night, 0, 2, 3.4);
  } else if (kind === 'gazebo') {
    drawValentineHeartGarland(ctx, -92, -124, 92, -124, 26, 8, time, night, 0.9, 1.35);
    drawValentineWreath(ctx, 0, -98, 14, time, night, 1.1);
    drawHolidayBow(ctx, -94, -124, 1.3);
    drawHolidayBow(ctx, 94, -124, 1.3);
    drawValentineGlowHeart(ctx, 0, -188, 5.2, '#ff4d7a', time, night, 0, 0, 1.4);
  } else if (kind === 'fluttershy') {
    drawValentineHeartGarland(ctx, -134, -179, 134, -179, 6, 10, time, night, 3.3, 1.35);
    drawHolidayBow(ctx, -134, -176, 1.45);
    drawHolidayBow(ctx, 134, -176, 1.45);
    drawValentineWreath(ctx, 0, -133, 15.5, time, night, 3.7);
    drawValentineHeartGarland(ctx, -108, -95, -64, -95, 4, 3, time, night, 4.1, 1.1);
    drawValentineHeartGarland(ctx, 64, -95, 108, -95, 4, 3, time, night, 5.2, 1.1);
    drawValentineFlower(ctx, -98, -113, 5, '#fff0f6', '#ffd23f', 0.4);
    drawValentineFlower(ctx, 98, -113, 5, '#fff0f6', '#ffd23f', 1.4);
    drawValentineGlowHeart(ctx, -104, -214, 5.6, '#ff4d7a', time, night, 1, 1, 4.6);
    drawValentineGlowHeart(ctx, -36, -252, 5.6, '#e8324f', time, night, 1, 2, 4.6);
    drawValentineGlowHeart(ctx, 44, -258, 5.6, '#e8324f', time, night, 1, 3, 4.6);
    drawValentineGlowHeart(ctx, 112, -212, 5.6, '#ff4d7a', time, night, 1, 4, 4.6);
    drawHolidayBow(ctx, 104, -318, 1.25);
  } else if (kind === 'barn') {
    drawValentineHeartGarland(ctx, -150, -158, -30, -258, 5, 6, time, night, 1.7, 1.35);
    drawValentineHeartGarland(ctx, 30, -258, 150, -158, 5, 6, time, night, 3.1, 1.35);
    drawValentineWreath(ctx, -104, -96, 15.5, time, night, 2.3);
    drawValentineWreath(ctx, 104, -96, 15.5, time, night, 4.4);
    drawHolidayBow(ctx, 0, -116, 1.5);
    drawValentineGlowHeart(ctx, -80, -236, 5.6, '#ff4d7a', time, night, 0, 1, 4.0);
    drawValentineGlowHeart(ctx, 0, -286, 5.8, '#e8324f', time, night, 0, 2, 4.0);
    drawValentineGlowHeart(ctx, 80, -236, 5.6, '#ff4d7a', time, night, 0, 3, 4.0);
  } else if (kind === 'cloudominium') {
    drawValentineHeartGarland(ctx, -120, -131, 120, -131, 5, 10, time, night, 0.8, 1.35);
    drawValentineWreath(ctx, -112, -40, 11.5, time, night, 1.9);
    drawValentineWreath(ctx, 112, -40, 11.5, time, night, 3.6);
    drawHolidayBow(ctx, 0, -104, 1.35);
    drawValentineGlowHeart(ctx, -112, -152, 6, '#ff4d7a', time, night, 0, 1, 2.5);
    drawValentineGlowHeart(ctx, 112, -152, 6, '#ff4d7a', time, night, 0, 2, 2.5);
    drawValentineFlower(ctx, -126, -8, 5.2, '#ff8fb3', '#ffd23f', 0.4);
    drawValentineFlower(ctx, 126, -8, 5.2, '#ff8fb3', '#ffd23f', 1.4);
    drawValentineFlower(ctx, -92, -10, 4.6, '#fff0f6', '#ffd23f', 2.4);
    drawValentineFlower(ctx, 92, -10, 4.6, '#fff0f6', '#ffd23f', 3.4);
  }
  ctx.restore();
}

// --- Весна: новые уникальные уличные объекты (V1–V5 и дополнения). Только декор, без хит-тестов. ---
/** Сердце на постаменте (V1): стоячее, в depthItems; ореол ночью ярче. */
function drawSpringHeartSculpture(ctx, x, y, r, col, time, night, seedPh = 0) {
  const mode = holidayModeOf(seedPh + 0.7);
  const b = holidayBulbPulse(mode, 0, time, seedPh);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(74, 30, 54, 0.2)';
  ctx.beginPath(); ctx.ellipse(0, 4, r * 0.95, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  const pedW = Math.max(18, r * 0.95);
  const pedH = Math.max(20, r * 0.9);
  ctx.fillStyle = '#fff0f5';
  ctx.strokeStyle = '#c9365f';
  ctx.lineWidth = Math.max(1.4, r * 0.07);
  ctx.beginPath(); ctx.roundRect(-pedW * 0.5, -pedH, pedW, pedH, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(-pedW * 0.5, -pedH * 0.62, pedW, Math.max(2, r * 0.1));
  const hy = -(pedH + r * 0.85);
  drawValentineGlow(ctx, 0, hy, r * 3.0, Math.min(1, (0.12 + 0.5 * night) * (0.4 + 0.6 * b)));
  drawValentineHeart(ctx, 0, hy, r, col, 'rgba(140, 20, 50, 0.5)', 0.35 + 0.45 * b);
  ctx.restore();
}

/** Цветочная арка у дома/на площади (V2): ветки + цветы по дуге, стоячая. */
function drawSpringFlowerArch(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(74, 30, 54, 0.18)';
  ctx.beginPath(); ctx.ellipse(0, 3, 30 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 5.5 * s;
  ctx.beginPath();
  ctx.moveTo(-24 * s, 0); ctx.lineTo(-24 * s, -58 * s);
  ctx.moveTo(24 * s, 0); ctx.lineTo(24 * s, -58 * s);
  ctx.ellipse(0, -58 * s, 24 * s, 52 * s, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5fae62'; ctx.lineWidth = 3.2 * s;
  ctx.beginPath(); ctx.ellipse(0, -58 * s, 24 * s, 52 * s, 0, Math.PI, Math.PI * 2); ctx.stroke();
  const cols = ['#ff8fb3', '#fff0f6', '#ffd23f', '#e8324f'];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + ((i + 0.5) / 9) * Math.PI;
    drawValentineFlower(ctx, Math.cos(a) * 24 * s, -58 * s + Math.sin(a) * 52 * s, 4.8 * s,
      cols[i % cols.length], '#ffd23f', i * 0.4 + Math.sin(time * 1.1 + seedPh + i) * 0.08);
  }
  for (const sx of [-24, 24]) {
    drawValentineFlower(ctx, sx * s, -32 * s, 4.2 * s, '#ff9bb8', '#ffd23f', sx + time * 0.2);
    drawValentineFlower(ctx, sx * s, -8 * s, 4.2 * s, '#fff0f6', '#ffd23f', -sx + time * 0.2);
  }
  const hb = 0.85 + 0.15 * Math.sin(time * 1.8 + seedPh);
  drawValentineGlow(ctx, 0, -114 * s, 16 * s, Math.min(1, (0.1 + 0.35 * night) * hb));
  drawValentineHeart(ctx, 0, -114 * s, 6.2 * s, '#e8324f', 'rgba(140, 20, 50, 0.5)', 0.4);
  ctx.restore();
}

/** Корзина/кашпо с цветами и сердечками (V3). */
function drawSpringBasket(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(74, 30, 54, 0.17)';
  ctx.beginPath(); ctx.ellipse(0, 2, 15 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a2f'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.arc(0, -18 * s, 10 * s, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c98a4a';
  ctx.beginPath();
  ctx.moveTo(-14 * s, -18 * s); ctx.lineTo(14 * s, -18 * s); ctx.lineTo(10 * s, 0); ctx.lineTo(-10 * s, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(110, 64, 28, 0.55)'; ctx.lineWidth = 1.1 * s;
  for (const fy of [-13, -8, -3]) {
    ctx.beginPath(); ctx.moveTo(-12 * s + (fy + 18) * 0.16 * s, fy * s); ctx.lineTo(12 * s - (fy + 18) * 0.16 * s, fy * s); ctx.stroke();
  }
  const cols = ['#ff8fb3', '#fff0f6', '#ffd23f', '#e8324f'];
  for (const [fx, flCol] of [[-8, cols[0]], [0, cols[1]], [8, cols[2]], [3, cols[3]]]) {
    drawValentineFlower(ctx, fx * s, (-22 - (fx === 0 ? 5 : 0)) * s, 4.8 * s, flCol, '#ffd23f', fx * 0.2 + Math.sin(time * 1.4 + seedPh + fx) * 0.08);
  }
  const hb = 0.8 + 0.2 * Math.sin(time * 2 + seedPh);
  drawValentineHeart(ctx, -10 * s, -30 * s, 3.4 * s, '#ff4d7a', 'rgba(140, 20, 50, 0.45)', 0.4 + 0.3 * hb, -0.25);
  drawValentineHeart(ctx, 10 * s, -29 * s, 3.2 * s, '#e8324f', 'rgba(140, 20, 50, 0.45)', 0.4 + 0.3 * hb, 0.25);
  ctx.restore();
}

/** Декоративные качели с цветами и гирляндой-сердечками (V4); не интерактивные. */
function drawSpringSwing(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(74, 30, 54, 0.2)';
  ctx.beginPath(); ctx.ellipse(0, 3, 38 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a6a3f'; ctx.lineWidth = 4.2 * s;
  ctx.beginPath();
  ctx.moveTo(-32 * s, 0); ctx.lineTo(-22 * s, -94 * s);
  ctx.moveTo(-10 * s, 0); ctx.lineTo(-20 * s, -94 * s);
  ctx.moveTo(32 * s, 0); ctx.lineTo(22 * s, -94 * s);
  ctx.moveTo(10 * s, 0); ctx.lineTo(20 * s, -94 * s);
  ctx.moveTo(-28 * s, -94 * s); ctx.lineTo(28 * s, -94 * s);
  ctx.stroke();
  ctx.strokeStyle = '#d9a45c'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(-13 * s, -90 * s); ctx.lineTo(-13 * s, -42 * s); ctx.moveTo(13 * s, -90 * s); ctx.lineTo(13 * s, -42 * s); ctx.stroke();
  const sway = Math.sin(time * 1.5 + seedPh) * 0.03;
  ctx.save(); ctx.translate(0, -90 * s); ctx.rotate(sway); ctx.translate(0, 90 * s);
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#b8862c'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.roundRect(-18 * s, -44 * s, 36 * s, 6 * s, 3 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff8fb3'; ctx.beginPath(); ctx.roundRect(-16 * s, -47 * s, 32 * s, 4 * s, 2 * s); ctx.fill();
  ctx.restore();
  drawValentineHeartGarland(ctx, -25 * s, -92 * s, 25 * s, -92 * s, 8 * s, 5, time, night, seedPh + 0.8, 0.8);
  drawValentineFlower(ctx, -28 * s, -96 * s, 4.4 * s, '#fff0f6', '#ffd23f', 0.4);
  drawValentineFlower(ctx, 28 * s, -96 * s, 4.4 * s, '#ff8fb3', '#ffd23f', 1.1);
  ctx.restore();
}

/** «Дерево любви»/куст с сердечками: стоячее, лёгкое покачивание (синус). */
function drawSpringLoveTree(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(74, 30, 54, 0.18)';
  ctx.beginPath(); ctx.ellipse(0, 3, 28 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(Math.sin(time * 0.9 + seedPh) * 0.012);
  ctx.fillStyle = '#8a5a3a';
  ctx.beginPath(); ctx.moveTo(-5 * s, 0); ctx.lineTo(-4 * s, -42 * s); ctx.lineTo(4 * s, -42 * s); ctx.lineTo(5 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#63b45f';
  for (const [cx, cy, cr] of [[0, -62, 25], [-18, -52, 17], [18, -52, 17], [-8, -78, 16], [10, -78, 16]]) {
    ctx.beginPath(); ctx.arc(cx * s, cy * s, cr * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#7fca72';
  for (const [cx, cy, cr] of [[-8, -58, 12], [10, -66, 12], [0, -82, 10]]) {
    ctx.beginPath(); ctx.arc(cx * s, cy * s, cr * s, 0, Math.PI * 2); ctx.fill();
  }
  const hearts = [[-15, -60, 4.6, '#ff4d7a'], [2, -70, 5.2, '#e8324f'], [16, -54, 4.4, '#ff8fb3'], [-4, -84, 4.0, '#ffd23f'], [8, -46, 3.8, '#ff5c8a']];
  for (let i = 0; i < hearts.length; i++) {
    const [hx, hy, hr, col] = hearts[i];
    const b = 0.85 + 0.15 * Math.sin(time * 2 + seedPh + i);
    drawValentineGlow(ctx, hx * s, hy * s, 15 * s, Math.min(1, (0.08 + 0.3 * night) * b));
    drawValentineHeart(ctx, hx * s, hy * s, hr * s, col, 'rgba(140, 20, 50, 0.45)', 0.35 + 0.35 * b, Math.sin(time * 1.2 + i) * 0.08);
  }
  for (const [fx, fy, fcol] of [[-20, -72, '#fff0f6'], [20, -68, '#ffd23f'], [-10, -48, '#fff0f6']]) {
    drawValentineFlower(ctx, fx * s, fy * s, 4.2 * s, fcol, '#ffd23f', fx * 0.2 + time * 0.1);
  }
  ctx.restore();
}

/** Скамейка с цветами/сердечками на спинке: стоячая, не интерактивная. */
function drawSpringBenchFlowers(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(74, 30, 54, 0.18)';
  ctx.beginPath(); ctx.ellipse(0, 3, 32 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a9713f'; ctx.strokeStyle = '#7a4a28'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.roundRect(-28 * s, -24 * s, 56 * s, 7 * s, 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-28 * s, -46 * s, 56 * s, 7 * s, 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-26 * s, -39 * s, 52 * s, 5 * s, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(-25 * s, -17 * s, 5 * s, 17 * s);
  ctx.fillRect(20 * s, -17 * s, 5 * s, 17 * s);
  drawValentineHeartGarland(ctx, -24 * s, -48 * s, 24 * s, -48 * s, 6 * s, 5, time, night, seedPh + 0.6, 0.7);
  drawValentineFlower(ctx, -27 * s, -42 * s, 4.4 * s, '#fff0f6', '#ffd23f', 0.4);
  drawValentineFlower(ctx, 27 * s, -42 * s, 4.4 * s, '#ff8fb3', '#ffd23f', 1.2);
  ctx.restore();
}

/** Флажковая мачта (весенний вариант): высота ≈ 78 px, сердечко и вымпел. */
function drawSpringFlagMast(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(74, 30, 54, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 2, 12 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9365f'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -78 * s); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -80 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
  const wave = Math.sin(time * 2.2 + seedPh) * 0.16 + windFlagAngle(time, x, seedPh);
  ctx.save(); ctx.translate(0, -70 * s); ctx.rotate(wave);
  ctx.fillStyle = '#ff5c8a';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26 * s, 7 * s); ctx.lineTo(0, 14 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff0f6';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26 * s, 7 * s); ctx.lineTo(0, 4 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
  drawValentineGlow(ctx, 0, -56 * s, 15 * s, Math.min(1, (0.08 + 0.3 * night) * (0.6 + 0.4 * Math.sin(time * 2 + seedPh))));
  drawValentineHeart(ctx, 0, -56 * s, 5.2 * s, '#e8324f', 'rgba(140, 20, 50, 0.45)', 0.45);
  ctx.restore();
}

/** Небольшой фонтан с лепестками/цветами на воде (дополнение): стоячий, не интерактивный. */
function drawSpringPetalFountain(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(74, 30, 54, 0.2)';
  ctx.beginPath(); ctx.ellipse(0, 4, r * 1.35, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e8f5'; ctx.strokeStyle = '#b98cc9'; ctx.lineWidth = Math.max(1.6, r * 0.1);
  ctx.beginPath(); ctx.ellipse(0, -4, r * 1.25, r * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9fe6f2';
  ctx.beginPath(); ctx.ellipse(0, -6, r * 1.02, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8d7ee'; ctx.strokeStyle = '#b98cc9';
  ctx.beginPath(); ctx.roundRect(-r * 0.22, -r * 1.5, r * 0.44, r * 1.45, 3); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -r * 1.5, r * 0.62, r * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9fe6f2'; ctx.beginPath(); ctx.ellipse(0, -r * 1.52, r * 0.48, r * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  const petals = [[-8, -5, 4.2, '#ff9bb8'], [3, -8, 3.8, '#fff0f6'], [9, -3, 3.6, '#ff4d7a'], [-2, -3, 3.2, '#ffd23f']];
  for (let i = 0; i < petals.length; i++) {
    const [px, py, pr, col] = petals[i];
    const px2 = px + Math.sin(time * 1.1 + seedPh + i) * 2.2;
    const py2 = py + Math.cos(time * 0.9 + seedPh + i) * 1.0;
    ctx.save(); ctx.translate(px2 * r / 20, py2 * r / 20); ctx.rotate(Math.sin(time * 0.8 + i + seedPh) * 0.4);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.15, pr * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawValentineFlower(ctx, 0, -r * 1.54, r * 0.32, '#ff9bb8', '#ffd23f', Math.sin(time * 0.9 + seedPh) * 0.2);
  ctx.restore();
}

/** Гнездо с птичкой/голубем (плоский декор): лёгкое покачивание крыльев. */
function drawSpringNest(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.8 + seedPh) * 0.035);
  ctx.fillStyle = 'rgba(74, 30, 54, 0.14)';
  ctx.beginPath(); ctx.ellipse(0, 4 * s, 15 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b07a45'; ctx.strokeStyle = '#7d512c'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, 15 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(110, 68, 34, 0.55)'; ctx.lineWidth = 1.1 * s;
  for (const dx of [-9, -2, 6]) {
    ctx.beginPath(); ctx.moveTo(dx * s, -3 * s); ctx.quadraticCurveTo((dx + 2) * s, 2 * s, (dx + 5) * s, -1 * s); ctx.stroke();
  }
  ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(3 * s, -8 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(5.2 * s, -9.5 * s, 1.0 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(8.5 * s, -7.5 * s); ctx.lineTo(12 * s, -6 * s); ctx.lineTo(8.5 * s, -5 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7d7a8'; ctx.strokeStyle = '#b98c5a';
  ctx.beginPath(); ctx.ellipse(0, -7 * s, 5.5 * s, 3.2 * s * (0.7 + 0.3 * Math.abs(Math.sin(time * 3 + seedPh))), -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Птичий домик (плоский декор): лёгкое покачивание. */
function drawSpringBirdhouse(ctx, x, y, s, time, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.9 + phase) * 0.04);
  ctx.fillStyle = '#fff0dc'; ctx.strokeStyle = '#9a6a3f'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.roundRect(-8 * s, -8 * s, 16 * s, 16 * s, 2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8324f';
  ctx.beginPath(); ctx.moveTo(-11 * s, -8 * s); ctx.lineTo(0, -18 * s); ctx.lineTo(11 * s, -8 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9e1f2c'; ctx.stroke();
  ctx.fillStyle = '#4a3226'; ctx.beginPath(); ctx.arc(0, -2 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.moveTo(0, 6 * s); ctx.lineTo(0, 9 * s); ctx.moveTo(-2 * s, 9 * s); ctx.lineTo(2 * s, 9 * s); ctx.stroke();
  ctx.restore();
}

/** Добрая бабочка/птица (плоский декор): глазки, лёгкое движение, без частиц. */
function drawSpringButterfly(ctx, x, y, s, time, phase = 0, col = '#ff8fb3') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.1 + phase) * 0.18);
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(time * 4.2 + phase));
  ctx.fillStyle = col;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side * flap, 1);
    ctx.beginPath(); ctx.ellipse(6 * s, -4 * s, 6.5 * s, 4.6 * s, -0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0f6'; ctx.beginPath(); ctx.ellipse(5 * s, 3 * s, 4.2 * s, 3.2 * s, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col; ctx.restore();
  }
  ctx.fillStyle = '#5a3a5a'; ctx.beginPath(); ctx.ellipse(0, 0, 2.2 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3a5a'; ctx.lineWidth = 1.0 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-1 * s, -5 * s); ctx.quadraticCurveTo(-4 * s, -10 * s, -6 * s, -9 * s); ctx.moveTo(1 * s, -5 * s); ctx.quadraticCurveTo(4 * s, -10 * s, 6 * s, -9 * s); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-1.1 * s, -4.2 * s, 0.9 * s, 0, Math.PI * 2); ctx.arc(1.1 * s, -4.2 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(-1.1 * s, -4.2 * s, 0.42 * s, 0, Math.PI * 2); ctx.arc(1.1 * s, -4.2 * s, 0.42 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSpringFlatPetals(ctx, elapsed, viewLeft, viewRight) {
  const pcols = ['#ffb3cb', '#fff0f6', '#ff7fa8', '#ffe08a'];
  for (let z = 6; z <= 14; z++) {
    for (let k = 0; k < 3; k++) {
      const fx = z * 1280 + 180 + k * 360 + ((z * 37 + k * 53) % 90);
      if (fx + 30 < viewLeft || fx - 30 > viewRight) continue;
      const fy = 60 + ((z * 53 + k * 97) % 140) + 28;
      ctx.save();
      ctx.translate(fx + Math.sin(elapsed * 0.8 + z * 0.6 + k * 1.1) * 8, fy + Math.sin(elapsed * 1.1 + z + k) * 4);
      ctx.rotate(Math.sin(elapsed * 1.3 + z * 0.4 + k * 1.7) * 0.7);
      ctx.fillStyle = pcols[(z + k) % pcols.length];
      ctx.beginPath(); ctx.ellipse(0, 0, 3.0 + (k % 2) * 0.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

// Стоячие весенние объекты (в depthItems): x, z — базовая точка; w — полуширина отсечения.
// Двери Каденс (12427..12543) и интерактивные качели/фонтаны обходятся с запасом.
const SPRING_STANDING = [
  // V1: сердца-скульптуры на постаментах.
  { x: 12310, z: 606, w: 44, draw: (c, t, n) => drawSpringHeartSculpture(c, 12310, 606, 32, '#e8324f', t, n, 0.4) },
  { x: 12100, z: 610, w: 30, draw: (c, t, n) => drawSpringHeartSculpture(c, 12100, 610, 22, '#ff4d7a', t, n, 1.3) },
  { x: 8900, z: 604, w: 26, draw: (c, t, n) => drawSpringHeartSculpture(c, 8900, 604, 18, '#ff5c8a', t, n, 2.2) },
  { x: 13070, z: 604, w: 26, draw: (c, t, n) => drawSpringHeartSculpture(c, 13070, 604, 18, '#ffd23f', t, n, 3.1) },
  // V2: цветочные арки у домов/на площади.
  { x: 10580, z: 590, w: 40, draw: (c, t, n) => drawSpringFlowerArch(c, 10580, 590, 0.95, t, n, 0.2) },
  { x: 11280, z: 590, w: 40, draw: (c, t, n) => drawSpringFlowerArch(c, 11280, 590, 0.9, t, n, 1.1) },
  { x: 15390, z: 592, w: 40, draw: (c, t, n) => drawSpringFlowerArch(c, 15390, 592, 1.0, t, n, 2.0) },
  { x: 17620, z: 590, w: 40, draw: (c, t, n) => drawSpringFlowerArch(c, 17620, 590, 0.9, t, n, 2.9) },
  // V3: корзины/кашпо с цветами и сердечками.
  { x: 3300, z: 588, w: 24, draw: (c, t, n) => drawSpringBasket(c, 3300, 588, 1.0, t, n, 0.3) },
  { x: 4640, z: 594, w: 24, draw: (c, t, n) => drawSpringBasket(c, 4640, 594, 0.95, t, n, 1.0) },
  { x: 5920, z: 590, w: 24, draw: (c, t, n) => drawSpringBasket(c, 5920, 590, 1.0, t, n, 1.7) },
  { x: 7600, z: 592, w: 24, draw: (c, t, n) => drawSpringBasket(c, 7600, 592, 0.95, t, n, 2.4) },
  { x: 8700, z: 590, w: 24, draw: (c, t, n) => drawSpringBasket(c, 8700, 590, 1.0, t, n, 3.1) },
  { x: 13350, z: 594, w: 24, draw: (c, t, n) => drawSpringBasket(c, 13350, 594, 0.95, t, n, 3.8) },
  { x: 16450, z: 590, w: 24, draw: (c, t, n) => drawSpringBasket(c, 16450, 590, 1.0, t, n, 4.5) },
  { x: 17580, z: 590, w: 24, draw: (c, t, n) => drawSpringBasket(c, 17580, 590, 0.9, t, n, 5.2) },
  // V4: декоративные качели с цветами (не интерактивные).
  { x: 4885, z: 602, w: 52, draw: (c, t, n) => drawSpringSwing(c, 4885, 602, 0.95, t, n, 0.5) },
  { x: 13210, z: 608, w: 52, draw: (c, t, n) => drawSpringSwing(c, 13210, 608, 0.95, t, n, 1.7) },
  { x: 17450, z: 604, w: 52, draw: (c, t, n) => drawSpringSwing(c, 17450, 604, 0.95, t, n, 2.9) },
  // Дополнения: деревья любви, скамейки с цветами, мачты, фонтаны с лепестками.
  { x: 7480, z: 612, w: 48, draw: (c, t, n) => drawSpringLoveTree(c, 7480, 612, 1.0, t, n, 0.7) },
  { x: 16850, z: 612, w: 48, draw: (c, t, n) => drawSpringLoveTree(c, 16850, 612, 1.0, t, n, 2.1) },
  { x: 6870, z: 604, w: 38, draw: (c, t, n) => drawSpringBenchFlowers(c, 6870, 604, 0.95, t, n, 1.2) },
  { x: 10820, z: 604, w: 38, draw: (c, t, n) => drawSpringBenchFlowers(c, 10820, 604, 1.0, t, n, 2.4) },
  { x: 17220, z: 604, w: 38, draw: (c, t, n) => drawSpringBenchFlowers(c, 17220, 604, 1.0, t, n, 3.6) },
  { x: 9050, z: 624, w: 34, draw: (c, t, n) => drawSpringFlagMast(c, 9050, 624, 0.95, t, n, 0.8) },
  { x: 12075, z: 628, w: 34, draw: (c, t, n) => drawSpringFlagMast(c, 12075, 628, 1.0, t, n, 1.9) },
  { x: 13180, z: 626, w: 34, draw: (c, t, n) => drawSpringFlagMast(c, 13180, 626, 1.0, t, n, 3.0) },
  { x: 11980, z: 620, w: 36, draw: (c, t, n) => drawSpringPetalFountain(c, 11980, 620, 19, t, n, 0.6) },
  { x: 7160, z: 606, w: 34, draw: (c, t, n) => drawSpringPetalFountain(c, 7160, 606, 18, t, n, 1.8) },
  { x: 16680, z: 604, w: 34, draw: (c, t, n) => drawSpringPetalFountain(c, 16680, 604, 18, t, n, 3.0) },
];

// Плоский весенний декор: гнёзда/птичьи домики на фонарях, добрые бабочки над улицей.
const SPRING_NESTS = [[9825, 350, 1.0, 0.2], [13010, 350, 0.95, 1.9], [16600, 350, 0.95, 3.3]];
const SPRING_BIRDHOUSES = [[11020, 348, 1.0, 0.7], [13720, 348, 0.95, 2.2], [12360, 348, 0.95, 4.1]];
const SPRING_BUTTERFLIES = [
  [3400, 220, 1.0, 0.2, '#ff8fb3'], [6100, 250, 0.9, 1.4, '#ffd23f'], [9300, 210, 1.05, 2.3, '#ff5c8a'],
  [12150, 190, 0.95, 0.8, '#fff0f6'], [15200, 230, 1.0, 3.1, '#ff8fb3'], [17850, 220, 0.9, 4.2, '#ffd23f'],
];

/**
 * Отдельный весенний праздничный проход по улице (весна + «Праздник» вкл).
 * Не кэшируется: при выключении или смене сезона исчезает в том же кадре.
 */
export function drawHolidaySpringWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // 1. Статичные сердечки и цветы-декор над улицей (детерминированно, без частиц).
  for (let z = 6; z <= 14; z++) {
    for (let k = 0; k < 3; k++) {
      const fx = z * 1280 + 180 + k * 360 + ((z * 37 + k * 53) % 90);
      if (fx + 30 < viewLeft || fx - 30 > viewRight) continue;
      const fy = 60 + ((z * 53 + k * 97) % 140);
      const fr = 6.5 + ((z + k * 3) % 3) * 1.3;
      if ((z + k) % 2 === 0) {
        drawValentineGlowHeart(ctx, fx, fy, fr, VALENTINE_HEART_COLS[(z + k) % VALENTINE_HEART_COLS.length],
          elapsed, night, holidayModeOf(z * 0.7 + k), k, z * 0.31);
      } else {
        drawValentineFlower(ctx, fx, fy, fr + 2.2, '#ff9bb8', '#ffd23f', z + k * 0.8);
      }
    }
  }
  // 2. Гирлянды-сердечки между фонарями (7 пар, как зимой).
  for (const [lx1, lx2] of HOLIDAY_GARLAND_PAIRS) {
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    const n = Math.max(6, Math.min(14, Math.round((lx2 - lx1 - 40) / 44)));
    drawValentineHeartGarland(ctx, lx1, 378, lx2, 378, 52, n, elapsed, night, lx1 * 0.013, 1.25);
  }
  // 3. Большая арка с сердцем на Центральной площади (проём между фонарём 11600 и фонтаном 11712).
  if (VALENTINE_ARCH_X + 120 >= viewLeft && VALENTINE_ARCH_X - 120 <= viewRight) {
    if (depthItems) depthItems.push({ z: VALENTINE_ARCH_Y, draw: (c) => drawValentineArch(c, VALENTINE_ARCH_X, VALENTINE_ARCH_Y, night, elapsed) });
    else drawValentineArch(ctx, VALENTINE_ARCH_X, VALENTINE_ARCH_Y, night, elapsed);
  }
  // 4. Лепестки-декор над улицей (статика + лёгкое покачивание, без частиц).
  drawSpringFlatPetals(ctx, elapsed, viewLeft, viewRight);
  // 5. Гнёзда/птичьи домики на фонарях и добрые бабочки (плоский декор).
  for (const [nx, ny, ns, np] of SPRING_NESTS) {
    if (nx + 30 < viewLeft || nx - 30 > viewRight) continue;
    drawSpringNest(ctx, nx, ny, ns, elapsed, night, np);
  }
  for (const [bx, by, bs, bp] of SPRING_BIRDHOUSES) {
    if (bx + 30 < viewLeft || bx - 30 > viewRight) continue;
    drawSpringBirdhouse(ctx, bx, by, bs, elapsed, bp);
  }
  for (const [bx, by, bs, bp, bc] of SPRING_BUTTERFLIES) {
    const x = bx + Math.sin(elapsed * 0.7 + bp) * 42;
    if (x + 40 < viewLeft || x - 40 > viewRight) continue;
    const y = by + Math.sin(elapsed * 1.3 + bp * 1.7) * 14;
    drawSpringButterfly(ctx, x, y, bs, elapsed, bp, bc);
  }
  // 6. Стоячие объекты — через единый проход глубины (пони правильно перекрывается по z).
  for (const it of SPRING_STANDING) {
    if (it.x + it.w + 60 < viewLeft || it.x - it.w - 60 > viewRight) continue;
    if (depthItems) depthItems.push({ z: it.z, draw: (c) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; it.draw(c, elapsed, night); c.restore(); } });
    else it.draw(ctx, elapsed, night);
  }
  ctx.restore();
}

// ============================================================================
// ОСЕНЬ — ХЭЛЛОУИН (только декор мира; поверх, не в кэш). «Прикольно, не страшно»:
// улыбчивые тыквы, добрые фонарики, милые летучие мыши, аккуратная паутина. Без крови и ужасов.
// ============================================================================
const AUTUMN_LIGHT_COLS = ['#ff9a3c', '#ffd23f', '#b05be0', '#ff7a2f', '#ffc24d'];
const AUTUMN_PUMPKIN_COLS = ['#ff8a1f', '#ff9f33', '#f26a12', '#ffb347', '#ff7f24'];
const AUTUMN_LEAF_COLS = ['#e2681a', '#d94a1e', '#f0a02a', '#b8431a', '#e8851f'];
const AUTUMN_BOW = ['#c2531f', '#7a2a12', '#ffd23f'];
// Центральная площадь: тот же свободный проём между фонарём (11600) и фонтаном (11712).
const AUTUMN_ARCH_X = 11656;
const AUTUMN_ARCH_Y = 642;

/** Кэш процедурного спрайта тёплого оранжевого ореола (радиальный градиент, без PNG/base64). */
let autumnGlowSprite = null;
function autumnGlowImage() {
  if (autumnGlowSprite !== null) return autumnGlowSprite;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    autumnGlowSprite = false;
    return false;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255, 226, 150, 1)');
    rg.addColorStop(0.32, 'rgba(255, 176, 84, 0.56)');
    rg.addColorStop(0.68, 'rgba(255, 138, 48, 0.2)');
    rg.addColorStop(1, 'rgba(255, 120, 36, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    autumnGlowSprite = c;
  } catch (e) {
    autumnGlowSprite = false;
  }
  return autumnGlowSprite;
}

/** Тёплый оранжево-жёлтый ореол вокруг тыквы/фонарика; fallback — круглая подложка. */
function drawAutumnGlow(ctx, x, y, R, alpha) {
  if (alpha <= 0.01 || R <= 0) return;
  const img = autumnGlowImage();
  const prevA = ctx.globalAlpha;
  ctx.globalAlpha = prevA * Math.min(1, alpha);
  if (img && typeof ctx.drawImage === 'function') {
    ctx.drawImage(img, x - R, y - R, R * 2, R * 2);
  } else {
    ctx.fillStyle = 'rgba(255, 176, 84, 1)';
    ctx.beginPath();
    ctx.arc(x, y, R * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prevA;
}

/** Тыква без лица: рёбрышки, черенок и листик (r — полуширина). */
function drawAutumnPumpkin(ctx, x, y, r, col = '#ff8a1f', hi = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Черенок и листик.
  ctx.strokeStyle = '#5d6b22';
  ctx.lineWidth = Math.max(1.4, r * 0.2);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.86);
  ctx.quadraticCurveTo(r * 0.1, -r * 1.12, r * 0.26, -r * 1.16);
  ctx.stroke();
  ctx.fillStyle = '#6f9a2a';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 1.0, r * 0.36, r * 0.17, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Тело: две боковые дольки и центральная.
  ctx.strokeStyle = 'rgba(120, 46, 8, 0.5)';
  ctx.lineWidth = Math.max(1, r * 0.09);
  for (const sx of [-1, 1]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.5, 0, r * 0.52, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.58, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (hi > 0.02) {
    ctx.fillStyle = `rgba(255, 238, 196, ${Math.min(1, hi).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.2, r * 0.34, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Добрая тыква-фонарик: круглые глаза, маленький носик, широкая улыбка с двумя зубками,
 *  тёплый жёлтый свет внутри; ореол ночью сильнее, днём слабее. */
function drawAutumnJack(ctx, x, y, r, night, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const pulse = 0.9 + 0.1 * Math.sin(time * 1.8);
  drawAutumnGlow(ctx, 0, 0, r * 2.6, Math.min(1, (0.1 + 0.52 * night) * pulse));
  // Черенок и листик.
  ctx.strokeStyle = '#5d6b22';
  ctx.lineWidth = Math.max(2, r * 0.2);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.84);
  ctx.quadraticCurveTo(r * 0.12, -r * 1.12, r * 0.3, -r * 1.16);
  ctx.stroke();
  ctx.fillStyle = '#6f9a2a';
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 1.0, r * 0.4, r * 0.18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Тело: боковые дольки и центральная.
  ctx.strokeStyle = 'rgba(120, 46, 8, 0.55)';
  ctx.lineWidth = Math.max(1.4, r * 0.08);
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#f27416';
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.52, 0, r * 0.5, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8a1f';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.58, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Тёплый блик сверху.
  ctx.fillStyle = 'rgba(255, 236, 190, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.46, r * 0.18, r * 0.32, 0.35, 0, Math.PI * 2);
  ctx.fill();
  // Лицо: тёплый жёлтый свет, ночью ярче.
  const lit = Math.min(1, (0.7 + 0.3 * night) * pulse);
  const face = `rgba(255, 214, 64, ${lit.toFixed(3)})`;
  for (const sx of [-1, 1]) {
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.3, -r * 0.2, r * 0.17, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(sx * r * 0.3 - r * 0.05, -r * 0.26, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
  // Носик — маленький треугольник.
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.02);
  ctx.lineTo(-r * 0.09, r * 0.12);
  ctx.lineTo(r * 0.09, r * 0.12);
  ctx.closePath();
  ctx.fill();
  // Широкая добрая улыбка.
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, r * 0.26);
  ctx.quadraticCurveTo(0, r * 0.82, r * 0.5, r * 0.26);
  ctx.quadraticCurveTo(r * 0.26, r * 0.44, 0, r * 0.46);
  ctx.quadraticCurveTo(-r * 0.26, r * 0.44, -r * 0.5, r * 0.26);
  ctx.closePath();
  ctx.fill();
  // Два зубка.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#ff8a1f';
    ctx.beginPath();
    ctx.roundRect(sx * r * 0.2 - r * 0.07, r * 0.34, r * 0.14, r * 0.15, r * 0.03);
    ctx.fill();
  }
  // Румянец.
  ctx.fillStyle = 'rgba(255, 120, 120, 0.28)';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.56, r * 0.08, r * 0.1, r * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Милая летучая мышь: круглая мохнатая тельце-голова, ушки, большие глазки, крылья с фестонами.
 *  wing (-1..1) — лёгкое покачивание крыльев. */
function drawAutumnBat(ctx, x, y, r, col = '#4b3568', wing = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= Math.min(1, Math.max(0, alpha));
  ctx.fillStyle = col;
  ctx.strokeStyle = 'rgba(24, 14, 40, 0.55)';
  ctx.lineWidth = Math.max(0.8, r * 0.1);
  // Крылья.
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.scale(sx, 1);
    ctx.rotate(wing * 0.22);
    ctx.beginPath();
    ctx.moveTo(r * 0.4, -r * 0.1);
    ctx.quadraticCurveTo(r * 1.5, -r * (0.9 + wing * 0.2), r * 2.1, -r * 0.3);
    ctx.quadraticCurveTo(r * 1.75, r * 0.05, r * 1.55, r * 0.35);
    ctx.quadraticCurveTo(r * 1.3, r * 0.05, r * 1.05, r * 0.4);
    ctx.quadraticCurveTo(r * 0.85, r * 0.05, r * 0.6, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Ушки.
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * r * 0.22, -r * 0.6);
    ctx.lineTo(sx * r * 0.48, -r * 1.18);
    ctx.lineTo(sx * r * 0.62, -r * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Тело-голова.
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Большие добрые глаза.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#fff6e6';
    ctx.beginPath();
    ctx.arc(sx * r * 0.28, -r * 0.12, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1b3f';
    ctx.beginPath();
    ctx.arc(sx * r * 0.31, -r * 0.1, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx * r * 0.28 - r * 0.03, -r * 0.15, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
  // Улыбка.
  ctx.strokeStyle = '#ffd9a8';
  ctx.lineWidth = Math.max(0.8, r * 0.09);
  ctx.beginPath();
  ctx.arc(0, r * 0.18, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Декоративная паутинка в секторе углов a0..a1 (радианы), полупрозрачная, аккуратная. */
function drawAutumnWeb(ctx, x, y, r, a0, a1, alpha = 0.55) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= Math.min(1, Math.max(0, alpha));
  ctx.strokeStyle = 'rgba(236, 232, 255, 0.9)';
  ctx.lineWidth = Math.max(0.7, r * 0.05);
  const spokes = 5;
  for (let i = 0; i < spokes; i++) {
    const a = a0 + ((a1 - a0) * i) / (spokes - 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  for (let ring = 1; ring <= 3; ring++) {
    const rr = r * (ring / 3.4);
    ctx.beginPath();
    for (let i = 0; i < spokes; i++) {
      const a = a0 + ((a1 - a0) * i) / (spokes - 1);
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else {
        const am = a0 + ((a1 - a0) * (i - 0.5)) / (spokes - 1);
        ctx.quadraticCurveTo(Math.cos(am) * rr * 0.86, Math.sin(am) * rr * 0.86, px, py);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Осенний листик-декор: овал с острым кончиком и прожилкой. */
function drawAutumnLeaf(ctx, x, y, r, col, rot = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= Math.min(1, Math.max(0, alpha));
  ctx.fillStyle = col;
  ctx.strokeStyle = 'rgba(96, 40, 10, 0.45)';
  ctx.lineWidth = Math.max(0.7, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.8, -r * 0.2, 0, r);
  ctx.quadraticCurveTo(-r * 0.8, -r * 0.2, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.7);
  ctx.lineTo(0, r * 0.9);
  ctx.stroke();
  ctx.restore();
}

/** Тёплый бумажный фонарик с ореолом (свой режим мигания у каждой нити). */
function drawAutumnLantern(ctx, x, y, r, time, night, mode, idx, seed, col = '#ff9a3c') {
  const b = holidayBulbPulse(mode, idx, time, seed);
  const glowA = Math.min(1, (0.1 + 0.55 * night) * (0.35 + 0.65 * b));
  drawAutumnGlow(ctx, x, y, r * 4.6, glowA);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 46, 8, 0.6)';
  ctx.lineWidth = Math.max(0.8, r * 0.16);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 236, 150, ${(0.5 + 0.45 * b).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.18, y - r * 0.1, r * 0.34, r * 0.48, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b3a1c';
  ctx.fillRect(x - r * 0.34, y - r * 1.12, r * 0.68, r * 0.22);
  ctx.fillRect(x - r * 0.26, y + r * 0.9, r * 0.52, r * 0.2);
  ctx.restore();
}

/** Гирлянда из тыковок и фонариков (провис sag вниз): ≤ 10 тыковок + ≤ 9 фонариков ≤ 28 на нить. */
function drawAutumnPumpkinGarland(ctx, x1, y1, x2, y2, sag, n, time, night, seedPh = 0, bulk = 1) {
  const windX = windFlagSway(time, (x1 + x2) * 0.5, seedPh) * 3;
  const mx = (x1 + x2) * 0.5 + windX;
  const my = (y1 + y2) * 0.5 + sag + windFlagSway(time, (x1 + x2) * 0.5, seedPh + 0.7) * 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 58, 34, 0.72)';
  ctx.lineWidth = 1.4 + 0.5 * bulk;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const count = Math.max(1, Math.min(10, n | 0));
  const mode = holidayModeOf(seedPh + 1.3);
  const seed = Math.abs(seedPh) % 7.13;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 + 2.6 + 1.2 * bulk;
    const r = (4.2 + (i % 2) * 0.9) * bulk;
    drawAutumnPumpkin(ctx, px, py, r, AUTUMN_PUMPKIN_COLS[i % AUTUMN_PUMPKIN_COLS.length], 0.45);
  }
  for (let i = 0; i < Math.max(0, count - 1); i++) {
    const t = (i + 1) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 + 1.2;
    drawAutumnLantern(ctx, px, py, 2.6 * bulk, time, night, mode, i + 1, seed + 2.1,
      AUTUMN_LIGHT_COLS[(i + 1) % AUTUMN_LIGHT_COLS.length]);
  }
  ctx.restore();
}

/** Венок из осенних листьев и веточек с маленькими тыковками и бантом (радиус r). */
function drawAutumnWreath(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  const b = holidayBulbPulse(2, 0, time, seedPh);
  drawAutumnGlow(ctx, 0, 0, r * 2.4, Math.min(1, (0.1 + 0.38 * night) * (0.4 + 0.6 * b)));
  // Веточки-основа.
  ctx.strokeStyle = '#6b4222';
  ctx.lineWidth = Math.max(4.5, r * 0.46);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  // Листья по кругу.
  const n = Math.max(6, Math.round(r / 3.6));
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n - Math.PI / 2;
    drawAutumnLeaf(ctx, Math.cos(a) * r, Math.sin(a) * r, r * 0.46,
      AUTUMN_LEAF_COLS[i % AUTUMN_LEAF_COLS.length], a + Math.PI / 2 + 0.5, 0.95);
  }
  // Две маленькие тыковки на венке.
  drawAutumnPumpkin(ctx, -r * 0.72, -r * 0.52, r * 0.32, '#ff8a1f', 0.4);
  drawAutumnPumpkin(ctx, r * 0.72, -r * 0.52, r * 0.32, '#ff9f33', 0.4);
  ctx.restore();
  drawHolidayBow(ctx, x, y + r * 1.0, Math.max(0.75, r / 9.5), ...AUTUMN_BOW);
}

/** Милая мышка: округлое тело, большие ушки, глазки-бусинки, улыбка, хвостик. r — полуширина. */
function drawAutumnMouse(ctx, x, y, r, col = '#c9b6a4') {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Хвостик.
  ctx.strokeStyle = '#d99a8a';
  ctx.lineWidth = Math.max(1, r * 0.22);
  ctx.beginPath();
  ctx.moveTo(r * 0.8, r * 0.55);
  ctx.quadraticCurveTo(r * 1.9, r * 0.7, r * 1.7, r * 1.4);
  ctx.stroke();
  // Ушки.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = col;
    ctx.strokeStyle = 'rgba(70, 46, 40, 0.6)';
    ctx.lineWidth = Math.max(0.6, r * 0.1);
    ctx.beginPath();
    ctx.arc(sx * r * 0.62, -r * 0.8, r * 0.56, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb8c8';
    ctx.beginPath();
    ctx.arc(sx * r * 0.62, -r * 0.78, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Тело-голова.
  ctx.fillStyle = col;
  ctx.strokeStyle = 'rgba(70, 46, 40, 0.6)';
  ctx.lineWidth = Math.max(0.7, r * 0.11);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.92, r * 1.0, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Лапки.
  ctx.fillStyle = '#ffc4d2';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * r * 0.36, r * 0.94, r * 0.26, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Глазки-бусинки с бликом.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#3a2a36';
    ctx.beginPath();
    ctx.arc(sx * r * 0.34, -r * 0.12, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx * r * 0.34 - r * 0.06, -r * 0.18, r * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  // Носик и улыбка.
  ctx.fillStyle = '#ff8fa8';
  ctx.beginPath();
  ctx.arc(0, r * 0.16, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 46, 40, 0.85)';
  ctx.lineWidth = Math.max(0.7, r * 0.1);
  ctx.beginPath();
  ctx.arc(0, r * 0.2, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Усики.
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * r * 0.3, r * 0.22); ctx.lineTo(sx * r * 1.0, r * 0.1);
    ctx.moveTo(sx * r * 0.3, r * 0.3); ctx.lineTo(sx * r * 0.98, r * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

/** Милый паучок: круглое тельце, 8 ножек, большие глазки и улыбка. r — радиус тельца. */
function drawAutumnSpider(ctx, x, y, r, time = 0, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3d3358';
  ctx.lineWidth = Math.max(1, r * 0.2);
  const wig = Math.sin(time * 2.2 + phase) * 0.18;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = -0.5 + i * 0.42 + wig * (i % 2 ? 1 : -1);
      ctx.beginPath();
      ctx.moveTo(sx * r * 0.5, 0);
      ctx.quadraticCurveTo(sx * r * (1.2 + 0.1 * i), Math.sin(a) * r * 0.8 - r * 0.2, sx * r * (1.7 + 0.06 * i), Math.sin(a) * r * 1.2 + r * 0.15);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#5d4f86';
  ctx.strokeStyle = '#3d3358';
  ctx.lineWidth = Math.max(0.8, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * r * 0.34, -r * 0.12, r * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2144';
    ctx.beginPath(); ctx.arc(sx * r * 0.36, -r * 0.08, r * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * r * 0.36 - r * 0.05, -r * 0.14, r * 0.05, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#ffd9a8';
  ctx.lineWidth = Math.max(0.7, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, r * 0.22, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Большая декоративная паутина в углу (сектор a0..a1) с милым паучком на ниточке. */
function drawAutumnBigWeb(ctx, x, y, r, a0, a1, time = 0, spiderK = 0.62, phase = 0) {
  drawAutumnWeb(ctx, x, y, r, a0, a1, 0.68);
  const a = a0 + (a1 - a0) * spiderK;
  const px = x + Math.cos(a) * r * 0.8;
  const py = y + Math.sin(a) * r * 0.8;
  const sw = Math.sin(time * 1.6 + phase) * r * 0.06;
  const drop = r * 0.42;
  ctx.save();
  ctx.strokeStyle = 'rgba(236, 232, 255, 0.85)';
  ctx.lineWidth = Math.max(0.7, r * 0.03);
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo(px + sw * 0.4, py + drop * 0.5, px + sw, py + drop);
  ctx.stroke();
  ctx.restore();
  drawAutumnSpider(ctx, px + sw, py + drop + r * 0.12, Math.max(4, r * 0.16), time, phase);
}

/** Гирлянда из милых мышек между фонарями: верёвочка провисает, мышки слегка покачиваются. */
function drawAutumnMouseGarland(ctx, x1, y1, x2, y2, sag, n, time, seedPh = 0) {
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 + sag;
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 58, 34, 0.7)'; 
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const count = Math.max(1, Math.min(6, n | 0));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2 + Math.sin(time * 1.4 + seedPh + i * 1.3) * 1.5;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2;
    drawAutumnMouse(ctx, px, py - 4.0, 4.4, i % 2 ? '#d9c3ae' : '#c7b2cf');
  }
  ctx.restore();
}

/** Милое привидение: белое, с улыбкой и румянцем, волнистый низ, ручки. r — радиус головы. */
function drawAutumnGhost(ctx, x, y, r, time = 0, phase = 0) {
  ctx.save();
  const bob = Math.sin(time * 1.6 + phase) * r * 0.09;
  const tilt = Math.sin(time * 1.2 + phase * 1.7) * 0.06;
  ctx.translate(x, y + bob);
  ctx.rotate(tilt);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawAutumnGlow(ctx, 0, -r * 0.1, r * 2.4, 0.16);
  // Ручки.
  ctx.fillStyle = '#f6f5ff';
  ctx.strokeStyle = 'rgba(150, 146, 190, 0.75)';
  ctx.lineWidth = Math.max(1, r * 0.09);
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * r * 1.02, r * 0.18, r * 0.3, r * 0.22, sx * 0.5 + Math.sin(time * 2 + phase) * 0.12, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  // Тело: округлая голова и волнистый «хвостик».
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(150, 146, 190, 0.8)';
  ctx.lineWidth = Math.max(1.1, r * 0.1);
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.2);
  ctx.arc(0, 0, r, Math.PI, 0, false);
  ctx.lineTo(r, r * 0.95);
  ctx.quadraticCurveTo(r * 0.8, r * 1.42, r * 0.42, r * 1.0);
  ctx.quadraticCurveTo(r * 0.2, r * 0.72, 0, r * 1.06);
  ctx.quadraticCurveTo(-r * 0.2, r * 1.4, -r * 0.44, r * 1.0);
  ctx.quadraticCurveTo(-r * 0.8, r * 0.72, -r, r * 0.95);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Глазки, улыбка, румянец.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#3a3358';
    ctx.beginPath(); ctx.ellipse(sx * r * 0.36, -r * 0.12, r * 0.16, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * r * 0.36 - r * 0.06, -r * 0.2, r * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 150, 170, 0.45)';
    ctx.beginPath(); ctx.ellipse(sx * r * 0.62, r * 0.18, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#3a3358';
  ctx.lineWidth = Math.max(0.9, r * 0.1);
  ctx.beginPath();
  ctx.arc(0, r * 0.14, r * 0.26, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Верхняя кромка крыши домика (как в drawPvTownHouse) слева направо. */
function autumnRoofTopTrace(ctx, roofType, hw, wallH, roofH) {
  if (roofType === 'thatch') {
    ctx.moveTo(-hw - 18, -wallH + 6);
    ctx.bezierCurveTo(-hw - 6, -wallH - roofH * 0.72, -hw * 0.3, -wallH - roofH, 0, -wallH - roofH * 1.04);
    ctx.bezierCurveTo(hw * 0.3, -wallH - roofH, hw + 6, -wallH - roofH * 0.72, hw + 18, -wallH + 6);
  } else if (roofType === 'dome') {
    ctx.moveTo(-hw - 16, -wallH + 4);
    ctx.quadraticCurveTo(-hw - 14, -wallH - roofH, 0, -wallH - roofH * 1.08);
    ctx.quadraticCurveTo(hw + 14, -wallH - roofH, hw + 16, -wallH + 4);
  } else if (roofType === 'tower') {
    ctx.moveTo(-hw - 14, -wallH + 4);
    ctx.lineTo(0, -wallH - roofH * 1.45);
    ctx.lineTo(hw + 14, -wallH + 4);
  } else {
    ctx.moveTo(-hw - 20, -wallH + 6);
    ctx.lineTo(0, -wallH - roofH);
    ctx.lineTo(hw + 20, -wallH + 6);
  }
}

/** Привидение выглядывает из-за крыши: clip оставляет только часть выше кромки крыши. */
function drawAutumnGhostOverRoof(ctx, hx, hy, s, house, lx, ly, r, time, phase) {
  const hw = house.w * 0.5;
  const wallH = house.twoStory ? house.h * 1.42 : house.h;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(s, s);
  ctx.beginPath();
  autumnRoofTopTrace(ctx, house.roofType, hw, wallH, house.roofH);
  ctx.lineTo(hw + 80, -wallH - house.roofH * 2.4 - 80);
  ctx.lineTo(-hw - 80, -wallH - house.roofH * 2.4 - 80);
  ctx.closePath();
  ctx.clip();
  drawAutumnGhost(ctx, lx, ly, r, time, phase);
  ctx.restore();
}

/** Привидение выглядывает из-за угла стены: вырезаем прямоугольник стены (clip evenodd). */
function drawAutumnGhostBehindCorner(ctx, wallL, wallR, wallTop, wallBottom, gx, gy, r, time, phase) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(wallL - 400, wallTop - 400, wallR - wallL + 800, wallBottom - wallTop + 400);
  ctx.rect(wallL, wallTop, wallR - wallL, wallBottom - wallTop);
  ctx.clip('evenodd');
  drawAutumnGhost(ctx, gx, gy, r, time, phase);
  ctx.restore();
}

/** Привидение за боковым углом домика (локальные координаты домика, side = ±1). */
function drawAutumnGhostAtWallCorner(ctx, hx, hy, s, hw, wallH, side, ly, r, time, phase) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(s, s);
  drawAutumnGhostBehindCorner(ctx, -hw, hw, -wallH, 0, side * (hw + 2), ly, r, time, phase);
  ctx.restore();
}

const AUTUMN_BONE = '#f6f1e2';
const AUTUMN_BONE_SH = '#d8cfb6';
const AUTUMN_BONE_LINE = 'rgba(92, 78, 56, 0.85)';

/** Кость скелетика: тёмный контур и светлая середина, скруглённые концы. */
function autumnBoneLine(ctx, x1, y1, x2, y2, w) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = AUTUMN_BONE_LINE;
  ctx.lineWidth = w + 1.6;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = AUTUMN_BONE;
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

/** Дружелюбный скелетик (высота ≈ 92 px при s=1, ступни на y=0). Доброе лицо, без крови.
 *  opt: { pose: 'stand'|'wave'|'sit', hat, scarf, hold: 'pumpkin'|'flower'|null, flip, phase } */
function drawAutumnSkeleton(ctx, x, y, s, time, opt = {}) {
  const pose = opt.pose || 'stand';
  const sit = pose === 'sit';
  const hat = !!opt.hat;
  const scarf = !!opt.scarf;
  const hold = opt.hold || null;
  const flip = opt.flip || 1;
  const phase = opt.phase || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * flip, s);
  ctx.lineJoin = 'round';
  // Мягкая тень.
  ctx.fillStyle = 'rgba(50, 26, 54, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, sit ? 27 : 19, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const hipY = sit ? -17 : -31;
  const shoY = sit ? -47 : -61;
  const headY = (sit ? -64 : -78) + Math.sin(time * 1.8 + phase) * 0.6;
  const wave = Math.sin(time * 2.6 + phase) * 0.5;
  if (sit) {
    // Бревно, на котором сидит скелетик.
    ctx.fillStyle = '#8a5a32'; ctx.strokeStyle = '#553318'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-26, -14, 52, 15, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b07a46';
    ctx.beginPath(); ctx.ellipse(-25, -6.5, 5, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Согнутые ножки и ступни.
    autumnBoneLine(ctx, -3, -15, 15, -9, 4.2);
    autumnBoneLine(ctx, 15, -9, 21, -1, 3.6);
    autumnBoneLine(ctx, 4, -15, 26, -12, 4.2);
    autumnBoneLine(ctx, 26, -12, 33, -4, 3.6);
    ctx.fillStyle = AUTUMN_BONE; ctx.strokeStyle = AUTUMN_BONE_LINE; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(23, -1, 5.2, 2.6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(35, -4, 5.2, 2.6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    autumnBoneLine(ctx, -5, hipY, -8, -5, 4.4);
    autumnBoneLine(ctx, -8, -5, -8, -2, 3.8);
    autumnBoneLine(ctx, 5, hipY, 8, -5, 4.4);
    autumnBoneLine(ctx, 8, -5, 8, -2, 3.8);
    ctx.fillStyle = AUTUMN_BONE; ctx.strokeStyle = AUTUMN_BONE_LINE; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(-11, -2, 6, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(11, -2, 6, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Позвоночник, таз, рёбра.
  autumnBoneLine(ctx, 0, hipY, 0, shoY + 8, 4.6);
  ctx.fillStyle = AUTUMN_BONE; ctx.strokeStyle = AUTUMN_BONE_LINE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-10, hipY - 4, 20, 9, 4); ctx.fill(); ctx.stroke();
  const ribY = (shoY + 8 + hipY - 4) * 0.5;
  ctx.beginPath(); ctx.ellipse(0, ribY, 12.5, 12.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = AUTUMN_BONE_SH; ctx.lineWidth = 1.8;
  for (const ry of [-5, 0, 5]) {
    ctx.beginPath(); ctx.moveTo(-8, ribY + ry); ctx.lineTo(8, ribY + ry); ctx.stroke();
  }
  // Руки.
  const armL = shoY + (sit ? 14 : 16);
  autumnBoneLine(ctx, -11, shoY + 2, -19, armL, 4.0);
  autumnBoneLine(ctx, -19, armL, -21, shoY + (sit ? 24 : 28), 3.6);
  if (pose === 'wave' && !sit) {
    autumnBoneLine(ctx, 11, shoY + 2, 21, shoY - 6, 4.0);
    autumnBoneLine(ctx, 21, shoY - 6, 25 + wave * 3, shoY - 22, 3.6);
    ctx.fillStyle = AUTUMN_BONE; ctx.strokeStyle = AUTUMN_BONE_LINE; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(26 + wave * 3.4, shoY - 25, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    autumnBoneLine(ctx, 11, shoY + 2, 19, shoY + (sit ? 12 : 15), 4.0);
    autumnBoneLine(ctx, 19, shoY + (sit ? 12 : 15), 21, shoY + (sit ? 22 : 26), 3.6);
  }
  // Череп с добрыми глазами и улыбкой.
  ctx.fillStyle = AUTUMN_BONE; ctx.strokeStyle = AUTUMN_BONE_LINE; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, headY, 11.5, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-6, headY + 6, 12, 6, 3); ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#3a2f44';
    ctx.beginPath(); ctx.arc(sx * 4.2, headY - 1.5, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * 4.2 - 0.9, headY - 2.4, 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 140, 150, 0.35)';
    ctx.beginPath(); ctx.ellipse(sx * 7.8, headY + 2.5, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#3a2f44'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, headY + 3.4, 4.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  for (const txx of [-2, 0, 2]) {
    ctx.beginPath(); ctx.moveTo(txx, headY + 6); ctx.lineTo(txx, headY + 8.4); ctx.stroke();
  }
  // Шарфик.
  if (scarf) {
    ctx.fillStyle = '#e2583f'; ctx.strokeStyle = '#8f3324'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-10, shoY - 4, 20, 6.5, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(4, shoY, 6.5, 13, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(4, shoY + 9, 6.5, 2.4);
  }
  // Шляпа с бантом.
  if (hat) {
    const hy0 = headY - 7;
    ctx.fillStyle = '#6f4bab'; ctx.strokeStyle = '#3f2a66'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-10, hy0); ctx.lineTo(2, hy0 - 20); ctx.lineTo(10, hy0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, hy0, 13.5, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.roundRect(-10.5, hy0 - 2.5, 21, 3.2, 1.5); ctx.fill();
    ctx.fillStyle = '#ff7eb8'; ctx.strokeStyle = '#a2366a'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(11.5, hy0 - 3, 4.6, 3.2, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16.5, hy0 - 4.5, 4.2, 3.0, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(14, hy0 - 3.8, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // Что держит в левой руке.
  const hx = -21, hy = shoY + (sit ? 24 : 28);
  if (hold === 'pumpkin') {
    drawAutumnPumpkin(ctx, hx - 4, hy + 2, 6.4, '#ff9f33', 0.45);
  } else if (hold === 'flower') {
    ctx.strokeStyle = '#4e9a3a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx - 3, hy - 9, hx - 2, hy - 17); ctx.stroke();
    ctx.fillStyle = '#ff7eb8';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(hx - 2 + Math.cos(a) * 3.6, hy - 20 + Math.sin(a) * 3.6, 2.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(hx - 2, hy - 20, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

const AUTUMN_ZOMBIE_SKIN = '#9bd68f';
const AUTUMN_ZOMBIE_LINE = 'rgba(48, 86, 52, 0.85)';

/** Милый добрый зомбик (высота ≈ 74 px при s=1, ступни на y=0): зелёный, круглые глаза, улыбка.
 *  opt: { sit, hold: 'pumpkin'|'flower'|null, shirt, phase } */
function drawAutumnZombie(ctx, x, y, s, time, opt = {}) {
  const sit = !!opt.sit;
  const hold = opt.hold || null;
  const shirt = opt.shirt || '#8a6fc9';
  const phase = opt.phase || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(50, 26, 54, 0.24)';
  ctx.beginPath(); ctx.ellipse(0, 2, 22, 5.2, 0, 0, Math.PI * 2); ctx.fill();
  const sway = Math.sin(time * 1.5 + phase) * 0.8;
  const bodyY = sit ? -30 : -50;
  // Ноги.
  if (sit) {
    ctx.fillStyle = '#4f4a86';
    ctx.beginPath(); ctx.roundRect(-11, -9, 22, 8, 4); ctx.fill();
    ctx.fillStyle = AUTUMN_ZOMBIE_SKIN; ctx.strokeStyle = AUTUMN_ZOMBIE_LINE; ctx.lineWidth = 1.6;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sx * 10, -3.5, 8.5, 4.0, sx * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#4f4a86'; ctx.strokeStyle = 'rgba(38, 32, 70, 0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-11, -26, 10, 24, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(1, -26, 10, 24, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3c3558';
    ctx.beginPath(); ctx.ellipse(-7, -2, 8, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -2, 8, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Туловище-рубашка с заплаткой.
  ctx.fillStyle = shirt; ctx.strokeStyle = 'rgba(50, 36, 80, 0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(-13, bodyY, 26, sit ? 24 : 27, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath(); ctx.roundRect(2, bodyY + 8, 7, 7, 1.5); ctx.fill();
  ctx.strokeStyle = 'rgba(50, 36, 80, 0.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(2, bodyY + 8); ctx.lineTo(9, bodyY + 15); ctx.moveTo(9, bodyY + 8); ctx.lineTo(2, bodyY + 15); ctx.stroke();
  // Ручки.
  const armY = bodyY + 6;
  for (const sx of [-1, 1]) {
    const tx = sx * 19;
    const ty = armY + (sx > 0 && hold ? 4 : 10) + (sx < 0 ? 1 : -1) * sway * 0.6;
    ctx.strokeStyle = AUTUMN_ZOMBIE_LINE; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(sx * 11, armY); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = AUTUMN_ZOMBIE_SKIN; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sx * 11, armY); ctx.lineTo(tx, ty); ctx.stroke();
  }
  // Голова.
  const headY = bodyY - 12;
  ctx.fillStyle = AUTUMN_ZOMBIE_SKIN; ctx.strokeStyle = AUTUMN_ZOMBIE_LINE; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.arc(0, headY, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Листик-хохолок на макушке.
  ctx.fillStyle = '#6f9a2a';
  ctx.beginPath(); ctx.ellipse(3, headY - 14.5, 5.5, 2.6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4e7020'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-1, headY - 12); ctx.quadraticCurveTo(2, headY - 17, 6, headY - 15); ctx.stroke();
  // Круглые добрые глаза и румянец.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(sx * 4.8, headY - 2.4, 3.6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = AUTUMN_ZOMBIE_LINE; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#2f3d40';
    ctx.beginPath(); ctx.arc(sx * 4.8 + 0.5, headY - 1.8, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * 4.8 - 0.3, headY - 3.0, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 150, 160, 0.4)';
    ctx.beginPath(); ctx.ellipse(sx * 8.6, headY + 3.4, 2.8, 1.7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Улыбка и пластырь на лбу.
  ctx.strokeStyle = '#2f4a34'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, headY + 3.2, 4.6, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
  ctx.save();
  ctx.translate(-5, headY - 9.5); ctx.rotate(-0.25);
  ctx.fillStyle = '#ffe6a8'; ctx.strokeStyle = 'rgba(140, 110, 50, 0.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(-4.5, -1.8, 9, 3.6, 1.4); ctx.fill(); ctx.stroke();
  ctx.restore();
  // Что держит в правой руке.
  if (hold === 'pumpkin') {
    drawAutumnPumpkin(ctx, 22, armY + 11, 7.2, '#ff9f33', 0.45);
  } else if (hold === 'flower') {
    ctx.strokeStyle = '#4e9a3a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(20, armY + 4); ctx.quadraticCurveTo(24, armY - 6, 22, armY - 14); ctx.stroke();
    ctx.fillStyle = '#ff7eb8';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(22 + Math.cos(a) * 3.8, armY - 17.5 + Math.sin(a) * 3.8, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(22, armY - 17.5, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Доброе пугало в шляпе (высота ≈ 96 px при s=1, основание на y=0): соломенная шляпа, улыбка. */
function drawAutumnScarecrow(ctx, x, y, s, time, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const sway = Math.sin(time * 1.3 + phase) * 1.2;
  ctx.fillStyle = 'rgba(50, 26, 54, 0.24)';
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  // Столб и перекладина.
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -74); ctx.stroke();
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(-27, -54); ctx.lineTo(27, -54); ctx.stroke();
  // Соломенные «руки» на перекладине.
  ctx.strokeStyle = '#e2b34c'; ctx.lineWidth = 1.6;
  for (const sx of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(sx * 26, -54);
      ctx.lineTo(sx * (37 + Math.abs(i) * 0.5), -54 + i * 3.4 + Math.sin(time * 1.7 + i + sx) * 0.8);
      ctx.stroke();
    }
  }
  // Рубаха с заплатками.
  ctx.fillStyle = '#e2703a'; ctx.strokeStyle = '#8f3f1c'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -58); ctx.lineTo(15, -58); ctx.lineTo(20, -26 + sway * 0.3); ctx.lineTo(-20, -26 + sway * 0.3); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4d8fc4';
  ctx.beginPath(); ctx.roundRect(-11, -48, 9, 9, 1.5); ctx.fill();
  ctx.fillStyle = '#f2d16a';
  ctx.beginPath(); ctx.roundRect(4, -40, 8, 8, 1.5); ctx.fill();
  ctx.strokeStyle = 'rgba(70, 40, 20, 0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-2, -32); ctx.lineTo(-2, -26); ctx.moveTo(2, -32); ctx.lineTo(2, -26); ctx.stroke();
  // Голова-мешок с доброй улыбкой.
  const headY = -70;
  ctx.fillStyle = '#f4dca8'; ctx.strokeStyle = '#9a7538'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, headY, 11.5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#3a2a24';
    ctx.beginPath(); ctx.arc(sx * 4.2, headY - 1.5, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * 4.2 - 0.6, headY - 2.2, 0.65, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 140, 140, 0.35)';
    ctx.beginPath(); ctx.ellipse(sx * 7.6, headY + 2.6, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, headY + 2.6, 4.6, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
  for (const txx of [-2.4, 0, 2.4]) {
    ctx.beginPath(); ctx.moveTo(txx, headY + 6.8); ctx.lineTo(txx, headY + 9.6); ctx.stroke();
  }
  // Соломенная шляпа.
  ctx.fillStyle = '#e7bd57'; ctx.strokeStyle = '#96701f'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, headY - 8.4, 19, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, headY - 9); ctx.quadraticCurveTo(-8, headY - 23, 0, headY - 23); ctx.quadraticCurveTo(8, headY - 23, 10, headY - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9552f';
  ctx.beginPath(); ctx.roundRect(-10, headY - 13.5, 20, 3.6, 1.6); ctx.fill();
  ctx.strokeStyle = '#e2b34c'; ctx.lineWidth = 1.5;
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 9, headY - 6); ctx.lineTo(sx * 13, headY - 2.5); ctx.stroke();
  }
  ctx.restore();
}

/** Стог сена с фонариками и тыквами (ширина ≈ 84 px, высота ≈ 96 px при s=1). */
function drawAutumnHaystack(ctx, x, y, s, time, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(50, 26, 54, 0.26)';
  ctx.beginPath(); ctx.ellipse(0, 3, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Стог-«шапка» сена.
  ctx.fillStyle = '#e2b34c'; ctx.strokeStyle = '#a8772a'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-36, -4);
  ctx.bezierCurveTo(-34, -44, -20, -68, 0, -70);
  ctx.bezierCurveTo(20, -68, 34, -44, 36, -4);
  ctx.quadraticCurveTo(0, 6, -36, -4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Пряди сена.
  ctx.strokeStyle = 'rgba(255, 232, 150, 0.6)'; ctx.lineWidth = 2;
  for (const [dx, dy] of [[-22, -20], [-10, -34], [4, -42], [16, -28], [24, -14]]) {
    ctx.beginPath(); ctx.moveTo(dx * 0.5, -8); ctx.quadraticCurveTo(dx * 0.8, dy, dx, dy - 8); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140, 90, 30, 0.45)'; ctx.lineWidth = 1.6;
  for (const [dx, dy] of [[-26, -12], [-14, -30], [0, -50], [12, -34], [26, -10]]) {
    ctx.beginPath(); ctx.moveTo(dx * 0.6, -6); ctx.quadraticCurveTo(dx * 0.9, dy * 0.7, dx, dy * 0.4); ctx.stroke();
  }
  // Фонарики по бокам на палочках.
  for (const sx of [-1, 1]) {
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(sx * 30, -26); ctx.lineTo(sx * 38, -52); ctx.stroke();
    ctx.strokeStyle = 'rgba(70, 44, 26, 0.8)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(sx * 38, -52); ctx.lineTo(sx * 38, -44); ctx.stroke();
    drawAutumnLantern(ctx, sx * 38, -38, 4.6, time, night, 0, sx < 0 ? 0 : 1, 3.1 + sx, sx < 0 ? '#ff9a3c' : '#ffd23f');
  }
  // Тыковка-фонарик на стогу и тыковки у подножия.
  drawAutumnJack(ctx, 0, -34, 6.6, night, time);
  drawAutumnPumpkin(ctx, -22, -2, 9.0, '#ff9f33', 0.45);
  drawAutumnPumpkin(ctx, 20, -1, 7.6, '#f26a12', 0.45);
  drawAutumnPumpkin(ctx, 4, 2, 6.2, '#ffb347', 0.45);
  drawAutumnPumpkin(ctx, -34, 2, 5.4, '#ff8a1f', 0.45);
  ctx.restore();
}

/** Тележка с тыквами, яблоками и мышкой (ширина ≈ 92 px при s=1, колёса на y=0). */
function drawAutumnPumpkinCart(ctx, x, y, s, time, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(50, 26, 54, 0.26)';
  ctx.beginPath(); ctx.ellipse(0, 2, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Ручка.
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(28, -24); ctx.lineTo(46, -38); ctx.stroke();
  // Колёса со спицами.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#8a5a32'; ctx.strokeStyle = '#4f2f16'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(sx * 19, -9.5, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9a45a';
    ctx.beginPath(); ctx.arc(sx * 19, -9.5, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(79, 47, 22, 0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx * 19 - 7, -9.5); ctx.lineTo(sx * 19 + 7, -9.5);
    ctx.moveTo(sx * 19, -16.5); ctx.lineTo(sx * 19, -2.5);
    ctx.stroke();
  }
  // Кузов.
  ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = '#6b4020'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-33, -27); ctx.lineTo(33, -27); ctx.lineTo(28, -9); ctx.lineTo(-28, -9); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(107, 64, 32, 0.6)'; ctx.lineWidth = 1.4;
  for (const bx of [-20, -7, 7, 20]) {
    ctx.beginPath(); ctx.moveTo(bx * 0.96, -27); ctx.lineTo(bx * 0.82, -9); ctx.stroke();
  }
  // Тыквы в кузове: задние, затем тыква-фонарик спереди.
  drawAutumnPumpkin(ctx, -15, -36, 10.5, '#ff9f33', 0.45);
  drawAutumnPumpkin(ctx, 10, -38, 11.5, '#f27416', 0.45);
  drawAutumnPumpkin(ctx, 26, -30, 7.0, '#ffb347', 0.45);
  drawAutumnJack(ctx, -1, -26, 8.2, night, time);
  // Яблочки с листиками.
  for (const [ax, ay] of [[-27, -31], [-21, -29], [20, -46]]) {
    ctx.fillStyle = '#e2453f'; ctx.strokeStyle = '#8f2320'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(ax, ay, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6f9a2a';
    ctx.beginPath(); ctx.ellipse(ax + 2, ay - 3.6, 2.4, 1.1, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  // Мышка выглядывает из тележки.
  drawAutumnMouse(ctx, 22, -24, 4.6, '#c9b6a4');
  ctx.restore();
}

/** Группа тыкв на земле у базовой точки (x, z): face=true — тыква-фонарик, иначе простая тыква. */
function drawAutumnPumpkinPile(ctx, x, z, list, time, night) {
  for (const it of list) {
    const px = x + it.dx;
    const py = z + it.dz - it.r * 0.86;
    if (it.face) drawAutumnJack(ctx, px, py, it.r, night, time);
    else drawAutumnPumpkin(ctx, px, py, it.r, it.col || '#ff9f33', 0.45);
  }
}

/** Добрая ведьмочка в шляпе с метлой и котелком (высота ≈ 98 px при s=1, основание на y=0). */
function drawAutumnWitch(ctx, x, y, s, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const bob = Math.sin(time * 1.6) * 0.7;
  ctx.fillStyle = 'rgba(50, 26, 54, 0.26)';
  ctx.beginPath(); ctx.ellipse(4, 2, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Метла позади платья (палка и пучок прутьев).
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(24, -62); ctx.stroke();
  ctx.strokeStyle = '#e2b34c'; ctx.lineWidth = 2.2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(-42 - Math.abs(i) * 1.2, -2 + i * 4); ctx.stroke();
  }
  ctx.strokeStyle = '#b85c2a'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(-26, -13); ctx.lineTo(-32, -9); ctx.stroke();
  // Котелок у ног (добрый, с зелёными пузырями).
  ctx.fillStyle = '#4a4460'; ctx.strokeStyle = '#2c2740'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(22, -7, 11, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ed48a';
  ctx.beginPath(); ctx.ellipse(22, -13.5, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190, 255, 200, 0.9)';
  for (const [bx, by, br] of [[18, -19, 2.2], [25, -22, 1.6], [21, -25, 1.2]]) {
    ctx.beginPath(); ctx.arc(bx + Math.sin(time * 2 + by) * 0.7, by, br, 0, Math.PI * 2); ctx.fill();
  }
  // Платье-мантия и фартук.
  ctx.fillStyle = '#7b4bb5'; ctx.strokeStyle = '#4a2b78'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -48 + bob); ctx.lineTo(10, -48 + bob); ctx.lineTo(21, 0); ctx.lineTo(-21, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.moveTo(-8, -34 + bob); ctx.lineTo(7, -34 + bob); ctx.lineTo(12, -2); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f28a3a';
  ctx.beginPath(); ctx.roundRect(-21, -4, 42, 5, 2.5); ctx.fill();
  // Ручки: одна машет, другая держит метлу.
  ctx.strokeStyle = '#f6d3b3'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(10, -38 + bob); ctx.lineTo(22, -44 + Math.sin(time * 2.4) * 3); ctx.lineTo(26, -52 + Math.sin(time * 2.4) * 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -38 + bob); ctx.lineTo(-18, -28 + bob); ctx.stroke();
  // Голова.
  const headY = -60 + bob;
  ctx.fillStyle = '#f6d3b3'; ctx.strokeStyle = '#b07a56'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, headY, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Рыжие косички с жёлтыми резинками.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#e07a3a'; ctx.strokeStyle = '#9c4c1c'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(sx * 11.5, headY + 6, 3.6, 8, sx * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(sx * 12.5, headY + 13, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Добрые глаза, улыбка, румянец.
  for (const sx of [-1, 1]) {
    ctx.fillStyle = '#3a2a3a';
    ctx.beginPath(); ctx.ellipse(sx * 4.2, headY - 1.2, 1.9, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx * 4.2 - 0.6, headY - 2.2, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 130, 140, 0.4)';
    ctx.beginPath(); ctx.ellipse(sx * 7.6, headY + 3, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#8f4a3a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, headY + 3.2, 4.0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Шляпа ведьмочки с лентой и звёздочкой.
  ctx.fillStyle = '#4f327f'; ctx.strokeStyle = '#2c1c4c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, headY - 8); ctx.quadraticCurveTo(-4, headY - 28, 6, headY - 34); ctx.quadraticCurveTo(6, headY - 20, 10, headY - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, headY - 8, 18, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.roundRect(-10, headY - 12.5, 20, 3.8, 1.8); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const px = Math.cos(a) * 3.6, py = headY - 15 + Math.sin(a) * 3.6;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Большая улыбчивая тыква-джек на пне под ветвяной аркой с фонариками.
 *  Ширина ≤ 90 px (полуширина ≤ 45), высота ≈ 265 px. */
export function drawAutumnArch(ctx, x, y, night, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const glowPulse = 0.88 + 0.12 * Math.sin(time * 1.7);
  // Мягкая тень на брусчатке.
  ctx.fillStyle = 'rgba(50, 26, 54, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Тёплое оранжевое свечение (ночью сильнее, днём слабее).
  if (night > 0.03) drawAutumnGlow(ctx, 0, -90, 170, (0.16 + 0.42 * night) * glowPulse);

  const archCy = -104;
  const archRx = 36;
  const archRy = 122;
  // Ветвяная арка (полуэллипс): тёмная ветка и светлее поверх.
  const traceArch = () => { ctx.beginPath(); ctx.ellipse(0, archCy, archRx, archRy, 0, Math.PI, Math.PI * 2); };
  ctx.strokeStyle = '#4a2a18'; ctx.lineWidth = 11; traceArch(); ctx.stroke();
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 7; traceArch(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 196, 120, 0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, archCy, archRx - 1, archRy - 4, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  // Осенние листья на арке.
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + ((i + 0.5) / 10) * Math.PI;
    drawAutumnLeaf(ctx, Math.cos(a) * archRx, archCy + Math.sin(a) * archRy, 5.2,
      AUTUMN_LEAF_COLS[i % AUTUMN_LEAF_COLS.length], a + 0.6, 0.95);
  }
  // Фонарики, свисающие с арки (режим «бегущая волна»).
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + ((i + 0.5) / 5) * Math.PI;
    const lx = Math.cos(a) * archRx;
    const ly = archCy + Math.sin(a) * archRy;
    ctx.strokeStyle = 'rgba(70, 44, 26, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 12); ctx.stroke();
    drawAutumnLantern(ctx, lx, ly + 18, 5.6, time, night, 0, i, 2.3,
      AUTUMN_LIGHT_COLS[i % AUTUMN_LIGHT_COLS.length]);
  }
  // Стойки-ветки от арки до пня и листики на них.
  for (const sx of [-archRx, archRx]) {
    ctx.strokeStyle = '#4a2a18'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(sx, archCy); ctx.lineTo(sx, -20); ctx.stroke();
    ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(sx, archCy); ctx.lineTo(sx, -20); ctx.stroke();
    const ox = sx < 0 ? -4 : 4;
    drawAutumnLeaf(ctx, sx + ox, -82, 5, AUTUMN_LEAF_COLS[sx < 0 ? 0 : 2], sx < 0 ? -0.6 : 0.6, 0.95);
    drawAutumnLeaf(ctx, sx + ox, -52, 4.6, AUTUMN_LEAF_COLS[sx < 0 ? 2 : 0], sx < 0 ? -0.5 : 0.5, 0.95);
  }
  // Пень-постамент.
  ctx.fillStyle = '#8a5a32';
  ctx.strokeStyle = '#553318';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(-40, -22, 80, 25, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a9763f';
  ctx.beginPath(); ctx.roundRect(-38, -27, 76, 10, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c99a5e';
  ctx.beginPath(); ctx.ellipse(0, -23, 33, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  // Большая тыква-джек на пне (впереди стоек арки).
  drawAutumnJack(ctx, 0, -78, 32, night, time);
  // Маленькие тыковки у подножия пня.
  drawAutumnPumpkin(ctx, -36, -4, 8.5, '#ff9f33', 0.45);
  drawAutumnPumpkin(ctx, 36, -6, 8, '#f26a12', 0.45);
  drawAutumnPumpkin(ctx, -23, 3, 6, '#ffb347', 0.45);
  drawAutumnPumpkin(ctx, 24, 4, 5.6, '#ff8a1f', 0.45);
  drawAutumnPumpkin(ctx, 0, 6, 7, '#ff9f33', 0.45);
  // Маленькая летучая мышь над аркой (лёгкое покачивание).
  drawAutumnBat(ctx, 0, -244, 7.5, '#4b3568', Math.sin(time * 1.9) * 0.6, 0.98);
  // Милый паучок на ниточке под аркой (мягко покачивается).
  const spX = Math.sin(time * 1.5) * 3.5;
  ctx.strokeStyle = 'rgba(236, 232, 255, 0.85)';
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(spX * 0.4, -172, spX, -190); ctx.stroke();
  drawAutumnSpider(ctx, spX, -196, 5.2, time, 0.4);
  ctx.restore();
}

/** Дом осенью: гирлянды из тыковок и фонариков по карнизу, осенние банты, тыковки на подоконниках,
 *  маленькие летучие мыши над окнами, паутинки в верхних углах под карнизом, венок из листьев на двери. */
function drawAutumnHouse(ctx, o, night) {
  const time = holidayHooks.time;
  const wallH = o.wallH;
  const hw = o.hw;
  const seed = ((o.x ?? hw * 5) * 0.011) + hw * 0.017;
  const y = -wallH + 3;
  const xl = -hw + 10;
  const xr = hw - 10;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const centerGap = !o.twoStory && o.sign ? 22 : 0;
  if (centerGap > 0) {
    drawAutumnPumpkinGarland(ctx, xl, y, -centerGap, y + 1, 6, 4, time, night, seed, 1.3);
    drawAutumnPumpkinGarland(ctx, centerGap, y + 1, xr, y, 6, 4, time, night, seed + 1.9, 1.3);
  } else {
    const n = Math.max(5, Math.min(10, Math.round((xr - xl) / 22)));
    drawAutumnPumpkinGarland(ctx, xl, y, xr, y, 7, n, time, night, seed, 1.35);
  }
  drawHolidayBow(ctx, xl + 4, y + 2, 1.3, ...AUTUMN_BOW);
  drawHolidayBow(ctx, xr - 4, y + 2, 1.3, ...AUTUMN_BOW);
  // Декоративная паутинка в верхних углах под карнизом.
  drawAutumnWeb(ctx, -hw + 4, y + 1, 9, Math.PI * 0.5, Math.PI, 0.5);
  drawAutumnWeb(ctx, hw - 4, y + 1, 9, 0, Math.PI * 0.5, 0.5);
  const wFull = o.w ?? hw * 2;
  // Окна первого этажа: тыковки на подоконниках и маленькая летучая мышь над окном.
  if (wFull >= 126) {
    for (let side = -1; side <= 1; side += 2) {
      const wx = side * hw * 0.58;
      const wy = -46;
      drawAutumnPumpkin(ctx, wx - 10, wy + 22, 4.6, '#ff8a1f', 0.45);
      drawAutumnPumpkin(ctx, wx + 2, wy + 23, 5.6, '#ff9f33', 0.45);
      drawAutumnPumpkin(ctx, wx + 13, wy + 22, 4.2, '#f26a12', 0.45);
      if (!o.awning) drawAutumnBat(ctx, wx, wy - 25, 4.2, '#4b3568', Math.sin(time * 1.6 + wx * 0.07) * 0.5, 0.95);
    }
  }
  if (o.twoStory) {
    for (const fx of [-hw * 0.48, 0, hw * 0.48]) {
      const wy = -wallH * 0.76;
      drawAutumnPumpkin(ctx, fx - 8, wy + 20, 4.0, '#ff9f33', 0.45);
      drawAutumnPumpkin(ctx, fx + 3, wy + 21, 4.8, '#ff8a1f', 0.45);
      drawAutumnBat(ctx, fx, wy - 23, 4.0, '#4b3568', Math.sin(time * 1.5 + fx * 0.09) * 0.5, 0.95);
    }
  }
  // Разнообразие по домику: тыквы разных размеров у крыльца, мышка на крыше, фонарики на втором этаже.
  const hsel = Math.abs(Math.round((o.x ?? hw * 5) * 0.37 + hw)) % 4;
  const gsx = hsel % 2 === 0 ? -1 : 1;
  drawAutumnPumpkin(ctx, gsx * (hw - 24), 3 - 8.6 * 0.86, 8.6, '#ff9f33', 0.45);
  drawAutumnPumpkin(ctx, gsx * (hw - 8), 4 - 5.6 * 0.86, 5.6, hsel === 1 ? '#f26a12' : '#ffb347', 0.45);
  if (hsel !== 3) {
    // Мышка сидит на скате крыши (сбоку от трубы и конька).
    drawAutumnMouse(ctx, (hsel === 0 ? -1 : 1) * hw * 0.46, -wallH - (o.roofH || 90) * 0.26, 4.2, hsel === 0 ? '#c9b6a4' : '#bca8c9');
  }
  if (o.twoStory) {
    drawAutumnLantern(ctx, -hw * 0.76, -wallH * 0.54, 3.4, time, night, 0, 1, seed, '#ff9a3c');
    drawAutumnLantern(ctx, hw * 0.76, -wallH * 0.54, 3.4, time, night, 0, 2, seed, '#ffd23f');
  }
  // Венок из листьев на двери (дверь и ручка свободны).
  drawAutumnWreath(ctx, 0, -44, 12, time, night, seed + 0.5);
  ctx.restore();
}

/** Уличный фонарь осенью: венок из листьев с бантом, маленькая улыбчивая тыковка-фонарик под плафоном, паутинка. */
function drawAutumnLamp(ctx, night, x = 0) {
  const time = holidayHooks.time;
  const seed = Math.abs(x) * 0.017 + 0.6;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawAutumnWreath(ctx, 0, -104, 13, time, night, seed);
  drawAutumnJack(ctx, 0, -128, 6.2, night, time);
  drawAutumnWeb(ctx, -3, -84, 8, Math.PI * 0.5, Math.PI * 1.12, 0.45);
  ctx.restore();
}

/** Достопримечательности и домики пони осенью: гирлянды из тыковок и фонариков, венки из листьев,
 *  осенние банты, тыковки у входа, милые летучие мыши, паутинки. */
function drawAutumnLandmark(ctx, kind, night) {
  const time = holidayHooks.time;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (kind === 'townhall') {
    drawAutumnPumpkinGarland(ctx, -160, -158, 160, -158, 12, 10, time, night, 0.4, 1.45);
    drawAutumnWreath(ctx, -134, -140, 13.5, time, night, 0.2);
    drawAutumnWreath(ctx, 134, -140, 13.5, time, night, 1.6);
    drawHolidayBow(ctx, -64, -126, 1.45, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 64, -126, 1.45, ...AUTUMN_BOW);
    drawAutumnJack(ctx, 0, -137, 7, night, time);
    drawAutumnPumpkin(ctx, -74, -36, 6.5, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 74, -36, 6.5, '#ff8a1f', 0.45);
    drawAutumnBat(ctx, -104, -104, 5.4, '#4b3568', Math.sin(time * 1.6 + 0.4) * 0.5, 0.95);
    drawAutumnBat(ctx, 104, -104, 5.4, '#4b3568', Math.sin(time * 1.6 + 1.9) * 0.5, 0.95);
    // Большая паутина с милым паучком в левом верхнем углу второго яруса (часы и окна свободны).
    drawAutumnBigWeb(ctx, -98, -228, 40, -Math.PI * 0.5, 0, time, 0.62, 0.5);
  } else if (kind === 'sugarcube') {
    drawAutumnPumpkinGarland(ctx, -138, -143, 138, -143, 10, 10, time, night, 0.8, 1.45);
    drawAutumnJack(ctx, 0, -128, 7, night, time);
    drawHolidayBow(ctx, -52, -128, 1.4, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 52, -128, 1.4, ...AUTUMN_BOW);
    drawAutumnPumpkin(ctx, -98, -104, 5.2, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 98, -104, 5.2, '#f26a12', 0.45);
    drawAutumnPumpkin(ctx, -130, -36, 6.5, '#ff8a1f', 0.45);
    drawAutumnPumpkin(ctx, 130, -36, 6.5, '#ff9f33', 0.45);
    drawAutumnBat(ctx, -96, -196, 5.6, '#4b3568', Math.sin(time * 1.7 + 0.8) * 0.5, 0.95);
    drawAutumnBat(ctx, 92, -200, 5.6, '#4b3568', Math.sin(time * 1.7 + 2.2) * 0.5, 0.95);
  } else if (kind === 'boutique') {
    drawAutumnPumpkinGarland(ctx, -154, -150, 154, -150, 12, 10, time, night, 1.1, 1.45);
    drawAutumnPumpkinGarland(ctx, -92, -268, 92, -268, 8, 7, time, night, 2.2, 1.25);
    drawAutumnWreath(ctx, 0, -86, 18, time, night, 1.3);
    drawHolidayBow(ctx, -92, -264, 1.4, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 92, -264, 1.4, ...AUTUMN_BOW);
    drawAutumnBat(ctx, -70, -214, 5.6, '#4b3568', Math.sin(time * 1.6 + 1.2) * 0.5, 0.95);
    drawAutumnBat(ctx, 70, -214, 5.6, '#4b3568', Math.sin(time * 1.6 + 2.8) * 0.5, 0.95);
    drawAutumnPumpkin(ctx, -142, -34, 6.8, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 142, -34, 6.8, '#ff8a1f', 0.45);
  } else if (kind === 'palace') {
    drawAutumnPumpkinGarland(ctx, -68, -196, 68, -196, 5, 6, time, night, 0.5, 1.25);
    drawAutumnPumpkinGarland(ctx, -196, -200, -150, -262, 5, 4, time, night, 0.9, 1.2);
    drawAutumnPumpkinGarland(ctx, 150, -262, 196, -200, 5, 4, time, night, 2.4, 1.2);
    drawAutumnWreath(ctx, -92, -216, 12.5, time, night, 0.6);
    drawAutumnWreath(ctx, 92, -216, 12.5, time, night, 2.2);
    drawHolidayBow(ctx, -196, -196, 1.4, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 196, -196, 1.4, ...AUTUMN_BOW);
    drawAutumnBat(ctx, -148, -300, 6, '#4b3568', Math.sin(time * 1.8 + 0.3) * 0.5, 0.95);
    drawAutumnBat(ctx, 148, -300, 6, '#4b3568', Math.sin(time * 1.8 + 2.0) * 0.5, 0.95);
  } else if (kind === 'gazebo') {
    drawAutumnPumpkinGarland(ctx, -92, -124, 92, -124, 26, 8, time, night, 0.9, 1.35);
    drawAutumnWreath(ctx, 0, -98, 14, time, night, 1.1);
    drawHolidayBow(ctx, -94, -124, 1.3, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 94, -124, 1.3, ...AUTUMN_BOW);
    drawAutumnJack(ctx, 0, -188, 7.5, night, time);
  } else if (kind === 'fluttershy') {
    drawAutumnPumpkinGarland(ctx, -134, -179, 134, -179, 6, 9, time, night, 3.3, 1.35);
    drawHolidayBow(ctx, -134, -176, 1.45, ...AUTUMN_BOW);
    drawHolidayBow(ctx, 134, -176, 1.45, ...AUTUMN_BOW);
    drawAutumnWreath(ctx, 0, -133, 15.5, time, night, 3.7);
    drawAutumnPumpkinGarland(ctx, -108, -95, -64, -95, 4, 2, time, night, 4.1, 1.1);
    drawAutumnPumpkinGarland(ctx, 64, -95, 108, -95, 4, 2, time, night, 5.2, 1.1);
    drawAutumnPumpkin(ctx, -96, -116, 5, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 98, -116, 5, '#ff8a1f', 0.45);
    drawAutumnBat(ctx, -104, -214, 5.6, '#4b3568', Math.sin(time * 1.6 + 0.5) * 0.5, 0.95);
    drawAutumnBat(ctx, -36, -252, 5.6, '#4b3568', Math.sin(time * 1.6 + 1.4) * 0.5, 0.95);
    drawAutumnBat(ctx, 44, -258, 5.6, '#4b3568', Math.sin(time * 1.6 + 2.3) * 0.5, 0.95);
    drawAutumnBat(ctx, 112, -212, 5.6, '#4b3568', Math.sin(time * 1.6 + 3.1) * 0.5, 0.95);
    drawAutumnWeb(ctx, -6, -6, 16, 0, Math.PI * 0.5, 0.4);
  } else if (kind === 'barn') {
    drawAutumnPumpkinGarland(ctx, -150, -158, -30, -258, 5, 5, time, night, 1.7, 1.35);
    drawAutumnPumpkinGarland(ctx, 30, -258, 150, -158, 5, 5, time, night, 3.1, 1.35);
    drawAutumnWreath(ctx, -104, -96, 15.5, time, night, 2.3);
    drawAutumnWreath(ctx, 104, -96, 15.5, time, night, 4.4);
    drawHolidayBow(ctx, 0, -116, 1.5, ...AUTUMN_BOW);
    drawAutumnLantern(ctx, -80, -236, 5.2, time, night, 0, 1, 4.0, '#ff9a3c');
    drawAutumnLantern(ctx, 0, -286, 5.4, time, night, 0, 2, 4.0, '#ffd23f');
    drawAutumnLantern(ctx, 80, -236, 5.2, time, night, 0, 3, 4.0, '#ff9a3c');
    drawAutumnPumpkin(ctx, -22, 2, 7, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 22, 3, 6.6, '#ff8a1f', 0.45);
    // Большая паутина с милым паучком в левом углу фронтона амбара.
    drawAutumnBigWeb(ctx, -132, -128, 44, -Math.PI * 0.5, 0, time, 0.6, 1.7);
  } else if (kind === 'cloudominium') {
    drawAutumnPumpkinGarland(ctx, -120, -131, 120, -131, 5, 9, time, night, 0.8, 1.35);
    drawAutumnWreath(ctx, -112, -40, 11.5, time, night, 1.9);
    drawAutumnWreath(ctx, 112, -40, 11.5, time, night, 3.6);
    drawHolidayBow(ctx, 0, -104, 1.35, ...AUTUMN_BOW);
    drawAutumnBat(ctx, -112, -152, 6, '#4b3568', Math.sin(time * 1.7 + 0.7) * 0.5, 0.95);
    drawAutumnBat(ctx, 112, -152, 6, '#4b3568', Math.sin(time * 1.7 + 2.5) * 0.5, 0.95);
    drawAutumnPumpkin(ctx, -126, -8, 6.4, '#ff9f33', 0.45);
    drawAutumnPumpkin(ctx, 126, -8, 6.4, '#ff8a1f', 0.45);
    drawAutumnPumpkin(ctx, -92, -10, 5.6, '#f26a12', 0.45);
    drawAutumnPumpkin(ctx, 92, -10, 5.6, '#ffb347', 0.45);
  }
  ctx.restore();
}

// Осень: привидения выглядывают из-за крыш/углов домов переднего ряда (hx, база 534, s — из FRONT_HOUSES).
const AUTUMN_GHOSTS_ROOF = [
  { hx: 9935, s: 1.0, w: 162, h: 118, roofH: 98, roofType: 'thatch', twoStory: false, lx: -28, ly: -234, r: 17, phase: 0.3 },
  { hx: 11215, s: 1.02, w: 174, h: 116, roofH: 96, roofType: 'thatch', twoStory: false, lx: -36, ly: -226, r: 16, phase: 1.7 },
];
const AUTUMN_GHOSTS_CORNER = [
  { hx: 10490, s: 1.05, w: 184, h: 120, twoStory: true, side: 1, ly: -86, r: 16, phase: 2.6 },
];
// Стоячие осенние объекты и персонажи (в depthItems): x, z — базовая точка на земле; w — полуширина отсечения по виду.
const AUTUMN_STANDING = [
  // Парк пикников: стог сена, пугало и зомбик с цветочком.
  { x: 6820, z: 624, w: 130, draw: (c, t, n) => drawAutumnHaystack(c, 6820, 624, 1.05, t, n) },
  { x: 6650, z: 634, w: 70, draw: (c, t) => drawAutumnScarecrow(c, 6650, 634, 0.95, t, 0.7) },
  { x: 6880, z: 638, w: 60, draw: (c, t) => drawAutumnZombie(c, 6880, 638, 1.0, t, { hold: 'flower', shirt: '#6fa8dc', phase: 2.4 }) },
  // Сад/ферма: пугало, тележка с тыквами, скелетик с тыковкой.
  { x: 5080, z: 574, w: 70, draw: (c, t) => drawAutumnScarecrow(c, 5080, 574, 0.9, t, 2.1) },
  { x: 5260, z: 572, w: 110, draw: (c, t, n) => drawAutumnPumpkinCart(c, 5260, 572, 1.0, t, n) },
  { x: 5620, z: 570, w: 60, draw: (c, t) => drawAutumnSkeleton(c, 5620, 570, 0.95, t, { pose: 'wave', scarf: true, hold: 'pumpkin', phase: 3.1 }) },
  // Центральная площадь: скелеты, зомби, ведьмочка, тыквы, добрая ведьма.
  { x: 12060, z: 604, w: 60, draw: (c, t) => drawAutumnSkeleton(c, 12060, 604, 1.0, t, { pose: 'wave', hat: true, hold: 'flower', phase: 0.4 }) },
  { x: 11895, z: 606, w: 70, draw: (c, t) => drawAutumnSkeleton(c, 11895, 606, 1.0, t, { pose: 'sit', scarf: true, hold: 'pumpkin', phase: 1.9 }) },
  { x: 12320, z: 602, w: 70, draw: (c, t) => drawAutumnZombie(c, 12320, 602, 1.0, t, { sit: true, hold: 'pumpkin', shirt: '#8a6fc9', phase: 0.8 }) },
  { x: 11540, z: 612, w: 80, draw: (c, t) => drawAutumnWitch(c, 11540, 612, 1.0, t) },
  { x: 11700, z: 606, w: 70, draw: (c, t, n) => drawAutumnPumpkinPile(c, 11700, 606, [{ dx: 0, dz: 0, r: 17, face: true }, { dx: -24, dz: 4, r: 11, col: '#ff9f33' }, { dx: 20, dz: 5, r: 9.5, face: true }], t, n) },
  { x: 12140, z: 594, w: 45, draw: (c, t, n) => drawAutumnPumpkinPile(c, 12140, 594, [{ dx: 0, dz: 0, r: 9, face: true }, { dx: -13, dz: 2, r: 6.5, col: '#ffb347' }, { dx: 11, dz: 3, r: 5.5, col: '#ff8a1f' }], t, n) },
  // Рыночная площадь: тележка с тыквами и горка тыкв.
  { x: 13160, z: 606, w: 110, draw: (c, t, n) => drawAutumnPumpkinCart(c, 13160, 606, 1.0, t, n) },
  { x: 12880, z: 606, w: 55, draw: (c, t, n) => drawAutumnPumpkinPile(c, 12880, 606, [{ dx: 0, dz: 0, r: 14, face: true }, { dx: -19, dz: 3, r: 9, col: '#f26a12' }, { dx: 17, dz: 4, r: 7.5, col: '#ffb347' }], t, n) },
  // Тыквы у домов и дверей (двери свободны: 50+ px в стороне от хит-зоны).
  { x: 3110, z: 574, w: 40, draw: (c, t, n) => drawAutumnPumpkinPile(c, 3110, 574, [{ dx: 0, dz: 0, r: 10, face: true }, { dx: -14, dz: 3, r: 7, col: '#ff9f33' }], t, n) },
  { x: 9555, z: 574, w: 35, draw: (c, t, n) => drawAutumnPumpkinPile(c, 9555, 574, [{ dx: 0, dz: 0, r: 8.5, face: true }, { dx: 13, dz: 2, r: 6, col: '#ffb347' }], t, n) },
  { x: 13615, z: 578, w: 35, draw: (c, t, n) => drawAutumnPumpkinPile(c, 13615, 578, [{ dx: 0, dz: 0, r: 10, face: true }, { dx: 13, dz: 2, r: 7, col: '#ff9f33' }], t, n) },
  { x: 15895, z: 574, w: 40, draw: (c, t, n) => drawAutumnPumpkinPile(c, 15895, 574, [{ dx: 0, dz: 0, r: 12, face: true }, { dx: -15, dz: 3, r: 8, col: '#f26a12' }], t, n) },
  // Восточный пригород: пугало, зомбик и скелетик с шарфиком у коттеджей.
  { x: 18260, z: 570, w: 70, draw: (c, t) => drawAutumnScarecrow(c, 18260, 570, 0.95, t, 3.4) },
  { x: 18505, z: 568, w: 60, draw: (c, t) => drawAutumnZombie(c, 18505, 568, 0.98, t, { hold: null, shirt: '#e08a5a', phase: 4.0 }) },
  { x: 19240, z: 566, w: 60, draw: (c, t) => drawAutumnSkeleton(c, 19240, 566, 1.0, t, { pose: 'stand', hat: true, scarf: true, hold: 'flower', flip: -1, phase: 2.6 }) },
];

/**
 * Отдельный осенний праздничный проход по улице (осень + «Праздник» вкл).
 * Не кэшируется: при выключении или смене сезона исчезает в том же кадре.
 */
export function drawHolidayAutumnWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // 1. Статичные осенние листья и милые летучие мыши над улицей (детерминированно, без частиц).
  for (let z = 6; z <= 14; z++) {
    for (let k = 0; k < 3; k++) {
      const fx = z * 1280 + 180 + k * 360 + ((z * 37 + k * 53) % 90);
      if (fx + 30 < viewLeft || fx - 30 > viewRight) continue;
      const fy = 60 + ((z * 53 + k * 97) % 140);
      if ((z + k) % 2 === 0) {
        drawAutumnBat(ctx, fx, fy, 6.2 + ((z + k * 3) % 3) * 1.1, '#4b3568',
          Math.sin(elapsed * 1.5 + z * 0.43 + k * 1.7) * 0.55, 0.95);
      } else {
        drawAutumnLeaf(ctx, fx, fy, 6.5 + ((z + k * 3) % 3) * 1.3,
          AUTUMN_LEAF_COLS[(z + k) % AUTUMN_LEAF_COLS.length], z * 0.7 + k * 1.1, 0.92);
      }
    }
  }
  // 2. Гирлянды из тыковок и фонариков между фонарями (7 пар, как зимой и весной).
  for (const [lx1, lx2] of HOLIDAY_GARLAND_PAIRS) {
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    const n = Math.max(5, Math.min(10, Math.round((lx2 - lx1 - 40) / 56)));
    drawAutumnPumpkinGarland(ctx, lx1, 378, lx2, 378, 52, n, elapsed, night, lx1 * 0.013, 1.25);
  }
  // 2б. Мыши-гирлянды между фонарями (пары 0, 2, 4, 6 — под тыквенной гирляндой, ниже на столбах).
  for (let pi = 0; pi < HOLIDAY_GARLAND_PAIRS.length; pi += 2) {
    const [lx1, lx2] = HOLIDAY_GARLAND_PAIRS[pi];
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    drawAutumnMouseGarland(ctx, lx1 + 8, 436, lx2 - 8, 436, 20, 4, elapsed, lx1 * 0.011);
  }
  // 3. Большая улыбчивая тыква-джек под ветвяной аркой на Центральной площади
  //    (проём между фонарём 11600 и фонтаном 11712).
  if (AUTUMN_ARCH_X + 120 >= viewLeft && AUTUMN_ARCH_X - 120 <= viewRight) {
    if (depthItems) depthItems.push({ z: AUTUMN_ARCH_Y, draw: (c) => drawAutumnArch(c, AUTUMN_ARCH_X, AUTUMN_ARCH_Y, night, elapsed) });
    else drawAutumnArch(ctx, AUTUMN_ARCH_X, AUTUMN_ARCH_Y, night, elapsed);
  }
  // 4. Привидения выглядывают из-за крыш/углов домов (clip по кромке крыши/стене, окна/двери не перекрываются).
  for (const g of AUTUMN_GHOSTS_ROOF) {
    if (g.hx + 150 < viewLeft || g.hx - 150 > viewRight) continue;
    drawAutumnGhostOverRoof(ctx, g.hx, 534, g.s, g, g.lx, g.ly, g.r, elapsed, g.phase);
  }
  for (const g of AUTUMN_GHOSTS_CORNER) {
    if (g.hx + 150 < viewLeft || g.hx - 150 > viewRight) continue;
    const hw = g.w * 0.5, wallH = g.twoStory ? g.h * 1.42 : g.h;
    drawAutumnGhostAtWallCorner(ctx, g.hx, 534, g.s, hw, wallH, g.side, g.ly, g.r, elapsed, g.phase);
  }
  // Привидение выглядывает из-за левого угла ратуши (стена 12004..12316, 384..542; дверь Каденс 12427..12543 свободна).
  if (12060 + 80 >= viewLeft && 12060 - 80 <= viewRight) {
    drawAutumnGhostBehindCorner(ctx, 12004, 12316, 384, 542, 12000, 462, 16, elapsed, 4.0);
  }
  // 5. Стоячие объекты и новые герои — через единый проход глубины (пони правильно перекрывается по z).
  for (const it of AUTUMN_STANDING) {
    if (it.x + it.w + 60 < viewLeft || it.x - it.w - 60 > viewRight) continue;
    if (depthItems) depthItems.push({ z: it.z, draw: (c) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; it.draw(c, elapsed, night); c.restore(); } });
    else it.draw(ctx, elapsed, night);
  }
  ctx.restore();
}

// ============================================================================
// ЛЕТО — ДЕНЬ ГОРОДА (только декор мира; поверх, не в кэш)
// ============================================================================
const SUMMER_FLAG_COLS = ['#e8323f', '#ffd23f', '#2f7fe0', '#3fb85a', '#ff6fae', '#ff9a3c'];
const SUMMER_BALLOON_COLS = ['#e8323f', '#ffd23f', '#2f7fe0', '#3fb85a', '#ff6fae', '#8a5be0'];
const SUMMER_FLOWER_COLS = ['#ff6fae', '#ffd23f', '#ff8f3a', '#ffffff', '#e8323f', '#8a6fe0'];
const SUMMER_BOW = ['#2f7fe0', '#1a4a8f', '#ffd23f'];
// Центральная площадь: тот же свободный проём между фонарём (11600) и фонтаном (11712).
const SUMMER_ARCH_X = 11656;
const SUMMER_ARCH_Y = 642;

/** Кэш процедурного спрайта тёплого золотистого ореола (радиальный градиент, без PNG/base64). */
let summerGlowSprite = null;
function summerGlowImage() {
  if (summerGlowSprite !== null) return summerGlowSprite;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    summerGlowSprite = false;
    return false;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255, 246, 176, 1)');
    rg.addColorStop(0.32, 'rgba(255, 226, 116, 0.56)');
    rg.addColorStop(0.68, 'rgba(255, 204, 96, 0.2)');
    rg.addColorStop(1, 'rgba(255, 190, 80, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    summerGlowSprite = c;
  } catch (e) {
    summerGlowSprite = false;
  }
  return summerGlowSprite;
}

/** Золотистый ореол вокруг шаров/лампочек; fallback — круглая подложка. */
function drawSummerGlow(ctx, x, y, R, alpha) {
  if (alpha <= 0.01 || R <= 0) return;
  const img = summerGlowImage();
  const prevA = ctx.globalAlpha;
  ctx.globalAlpha = prevA * Math.min(1, alpha);
  if (img && typeof ctx.drawImage === 'function') {
    ctx.drawImage(img, x - R, y - R, R * 2, R * 2);
  } else {
    ctx.fillStyle = 'rgba(255, 236, 150, 1)';
    ctx.beginPath();
    ctx.arc(x, y, R * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prevA;
}

/** Воздушный шарик: овал, блик, узелок. */
function drawSummerBalloon(ctx, x, y, r, col, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.36, r * 0.2, r * 0.3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.98);
  ctx.lineTo(r * 0.2, r * 0.98);
  ctx.lineTo(0, r * 1.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Связка шаров на ниточках (точка привязки x, y; шары поднимаются вверх, лёгкое покачивание). */
function drawSummerBalloonCluster(ctx, x, y, n, time, night, seedPh = 0, bulk = 1) {
  const mode = holidayModeOf(seedPh + 0.5);
  const b = holidayBulbPulse(mode, 0, time, Math.abs(seedPh) % 7.13);
  const count = Math.max(1, Math.min(4, n | 0));
  const r = 5.8 * bulk;
  drawSummerGlow(ctx, x, y - 18 * bulk, 26 * bulk, Math.min(1, (0.08 + 0.34 * night) * (0.35 + 0.65 * b)));
  const offs = [[-7, -19, -0.2], [7, -21, 0.18], [0, -28, -0.04], [12, -12, 0.26]];
  const base = Math.floor(Math.abs(seedPh) * 3);
  for (let i = 0; i < count; i++) {
    const dx = offs[i][0];
    const dy = offs[i][1];
    const bx = x + dx * bulk;
    const by = y + dy * bulk;
    ctx.strokeStyle = 'rgba(84, 58, 40, 0.7)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(bx, by + r * 1.2);
    ctx.quadraticCurveTo((bx + x) * 0.5 + (dx > 0 ? 1.5 : -1.5), (by + y) * 0.5, x, y);
    ctx.stroke();
    drawSummerBalloon(ctx, bx, by, r, SUMMER_BALLOON_COLS[(i + base) % SUMMER_BALLOON_COLS.length],
      offs[i][2] + Math.sin(time * 1.5 + i * 1.1 + seedPh) * 0.07);
  }
}

/** Треугольный флажок (крепёж в точке x, y; свисает вниз). */
function drawSummerFlag(ctx, x, y, w, h, col, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(w * 0.5, 0);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 36, 22, 0.28)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(-w * 0.1, 0);
  ctx.lineTo(0, h * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Маленькая конфетти (статичный прямоугольник с поворотом). */
function drawSummerConfetti(ctx, x, y, w, col, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.fillRect(-w * 0.5, -w * 0.28, w, w * 0.56);
  ctx.restore();
}

/** Гирлянда из разноцветных флажков и лампочек (провис sag вниз): ≤ 14 флажков + ≤ 13 лампочек = ≤ 27 на нить. */
function drawSummerFlagGarland(ctx, x1, y1, x2, y2, sag, n, time, night, seedPh = 0, bulk = 1) {
  const windX = windFlagSway(time, (x1 + x2) * 0.5, seedPh) * 3;
  const mx = (x1 + x2) * 0.5 + windX;
  const my = (y1 + y2) * 0.5 + sag + windFlagSway(time, (x1 + x2) * 0.5, seedPh + 0.7) * 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(84, 58, 40, 0.72)';
  ctx.lineWidth = 1.4 + 0.5 * bulk;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const count = Math.max(1, Math.min(14, n | 0));
  const mode = holidayModeOf(seedPh + 1.3);
  const seed = Math.abs(seedPh) % 7.13;
  const base = Math.floor(Math.abs(seedPh) * 2);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 + 1.2 + 0.8 * bulk;
    const fw = (9.5 + (i % 2) * 1.2) * bulk;
    const fh = (11.5 + (i % 3) * 1.4) * bulk;
    const sway = Math.sin(time * 1.7 + i * 0.9 + seedPh) * 0.1 + windFlagAngle(time, px, i * 0.6 + seedPh);
    drawSummerFlag(ctx, px, py, fw, fh, SUMMER_FLAG_COLS[(i + base) % SUMMER_FLAG_COLS.length], sway);
  }
  for (let i = 0; i < Math.max(0, count - 1); i++) {
    const t = (i + 1) / count;
    const u = 1 - t;
    const px = u * u * x1 + 2 * u * t * mx + t * t * x2;
    const py = u * u * y1 + 2 * u * t * my + t * t * y2 - 1.0;
    drawHolidayBulb(ctx, px, py, 2.2 * bulk, SUMMER_FLAG_COLS[(i + 2) % SUMMER_FLAG_COLS.length],
      time, night, mode, i, seed + 2.1);
  }
  ctx.restore();
}

/** Цветочный венок с бантом (радиус r). */
function drawSummerWreath(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  const b = holidayBulbPulse(2, 0, time, seedPh);
  drawSummerGlow(ctx, 0, 0, r * 2.8, Math.min(1, (0.1 + 0.4 * night) * (0.4 + 0.6 * b)));
  ctx.strokeStyle = '#3f9a52';
  ctx.lineWidth = Math.max(3.4, r * 0.36);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  const n = Math.max(5, Math.round(r / 4.0));
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n - Math.PI / 2;
    drawValentineFlower(ctx, Math.cos(a) * r, Math.sin(a) * r, r * 0.44,
      SUMMER_FLOWER_COLS[i % SUMMER_FLOWER_COLS.length], '#ffd23f', i * 0.8);
  }
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI * 0.5 + (i - 1) * 1.15;
    drawHolidayBulb(ctx, Math.cos(a) * r, Math.sin(a) * r, Math.max(1.4, r * 0.14),
      SUMMER_FLAG_COLS[i], time, night, 1, i, seedPh);
  }
  ctx.restore();
  drawHolidayBow(ctx, x, y + r * 1.02, Math.max(0.75, r / 9.5), ...SUMMER_BOW);
}

/** Ярмарочная арка-шатёр «День города»: полосатый купол-тент на столбиках, прилавок, бунтинг из флажков,
 *  связки шаров, цветы и конфетти. Ширина ≤ 90 px (полуширина ≤ 45), высота ≈ 280 px. */
export function drawSummerArch(ctx, x, y, night, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const glowPulse = 0.88 + 0.12 * Math.sin(time * 1.7);
  // Мягкая тень на брусчатке.
  ctx.fillStyle = 'rgba(70, 46, 24, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Тёплое золотистое свечение (ночью сильнее, днём слабее).
  if (night > 0.03) drawSummerGlow(ctx, 0, -110, 168, (0.15 + 0.42 * night) * glowPulse);

  const poleX = 34;
  const domeCy = -146;
  const domeRx = 40;
  const domeRy = 46;
  // Столбики шатра (белые с цветными полосами и золотыми навершиями).
  for (const sx of [-poleX, poleX]) {
    ctx.fillStyle = '#fff6ea';
    ctx.strokeStyle = '#8a3a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(sx - 4.5, -150, 9, 144, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sx < 0 ? '#e8323f' : '#2f7fe0';
    for (let sy = -142; sy < -16; sy += 24) ctx.fillRect(sx - 3.4, sy, 6.8, 8);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.roundRect(sx - 7, -156, 14, 8, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(sx - 7, -13, 14, 9, 3); ctx.fill(); ctx.stroke();
  }
  // Прилавок у основания шатра (полосатый фасад, золотая столешница).
  ctx.fillStyle = '#fff6ea';
  ctx.strokeStyle = '#8a3a2a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-26, -38, 52, 32, 4); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffd23f' : '#ff6fae';
    ctx.fillRect(-24 + i * 12.4, -35, 10.4, 26);
  }
  ctx.fillStyle = '#fff6ea';
  ctx.strokeStyle = '#8a3a2a';
  ctx.beginPath(); ctx.roundRect(-29, -44, 58, 8, 3); ctx.fill(); ctx.stroke();
  // Полосатый купол-тент (веер из цветных секторов) и фестон по краю.
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 === 0 ? '#e8323f' : '#fff6ea';
    ctx.beginPath();
    ctx.moveTo(0, domeCy);
    ctx.lineTo(Math.cos(a0) * domeRx, domeCy + Math.sin(a0) * domeRy);
    ctx.ellipse(0, domeCy, domeRx, domeRy, 0, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const sx = -33.3 + i * 13.32;
    ctx.fillStyle = i % 2 === 1 ? '#2f7fe0' : '#ffd23f';
    ctx.beginPath();
    ctx.arc(sx, domeCy, 6.6, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a3a2a';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, domeCy, domeRx, domeRy, 0, Math.PI, Math.PI * 2); ctx.stroke();
  // Флажок на верхушке шатра.
  const topY = domeCy - domeRy;
  ctx.strokeStyle = '#8a3a2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, topY); ctx.lineTo(0, topY - 26); ctx.stroke();
  ctx.fillStyle = '#e8323f';
  ctx.beginPath();
  ctx.moveTo(1, topY - 25);
  ctx.lineTo(1, topY - 13);
  ctx.lineTo(16, topY - 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(0, topY - 26, 3.4, 0, Math.PI * 2); ctx.fill();
  // Бунтинг из флажков между столбиками под тентом (режим «бегущая волна» у лампочек).
  drawSummerFlagGarland(ctx, -28, -130, 28, -130, 12, 5, time, night, 1.9, 0.8);
  // Связки шаров у столбиков.
  drawSummerBalloonCluster(ctx, -29, -108, 3, time, night, 0.7, 0.95);
  drawSummerBalloonCluster(ctx, 29, -106, 2, time, night, 2.3, 0.85);
  // Цветы и конфетти у подножия.
  drawValentineFlower(ctx, -40, -2, 4.2, '#ff6fae', '#ffd23f', 0.4);
  drawValentineFlower(ctx, 40, -2, 4.2, '#ff8f3a', '#ffd23f', 1.1);
  for (let i = 0; i < 8; i++) {
    const a = (i * 2.399 + 0.6);
    const rr = 22 + (i % 3) * 7;
    drawSummerConfetti(ctx, Math.cos(a) * rr, -4 - (i % 2) * 4, 3.4, SUMMER_FLAG_COLS[i % SUMMER_FLAG_COLS.length], a);
  }
  ctx.restore();
}

/** Дом летом: гирлянды из флажков по карнизу, синие банты, цветы на подоконниках, шарики у входа,
 *  флажки над окнами, цветочный венок на двери. Окна/двери/вывеска свободны. */
function drawSummerHouse(ctx, o, night) {
  const time = holidayHooks.time;
  const wallH = o.wallH;
  const hw = o.hw;
  const seed = ((o.x ?? hw * 5) * 0.011) + hw * 0.013;
  const y = -wallH + 3;
  const xl = -hw + 10;
  const xr = hw - 10;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const centerGap = !o.twoStory && o.sign ? 20 : 0;
  if (centerGap > 0) {
    drawSummerFlagGarland(ctx, xl, y, -centerGap, y + 1, 6, 4, time, night, seed, 1.15);
    drawSummerFlagGarland(ctx, centerGap, y + 1, xr, y, 6, 4, time, night, seed + 1.9, 1.15);
  } else {
    const n = Math.max(5, Math.min(12, Math.round((xr - xl) / 17)));
    drawSummerFlagGarland(ctx, xl, y, xr, y, 7, n, time, night, seed, 1.2);
  }
  drawHolidayBow(ctx, xl + 4, y + 2, 1.25, ...SUMMER_BOW);
  drawHolidayBow(ctx, xr - 4, y + 2, 1.25, ...SUMMER_BOW);
  const wFull = o.w ?? hw * 2;
  // Окна первого этажа: цветы на подоконниках и огонёк/флажок над окном.
  if (wFull >= 126) {
    for (let side = -1; side <= 1; side += 2) {
      const wx = side * hw * 0.58;
      const wy = -46;
      drawValentineFlower(ctx, wx - 9, wy + 20, 4.4, SUMMER_FLOWER_COLS[side < 0 ? 0 : 3], '#ffd23f', 0.4);
      drawValentineFlower(ctx, wx + 1, wy + 21, 5.0, SUMMER_FLOWER_COLS[side < 0 ? 1 : 4], '#ffd23f', 1.1);
      drawValentineFlower(ctx, wx + 10, wy + 20, 4.2, SUMMER_FLOWER_COLS[side < 0 ? 2 : 0], '#ffd23f', 2.0);
      if (!o.awning) {
        drawHolidayBulb(ctx, wx, wy - 25, 3.0, SUMMER_FLAG_COLS[side < 0 ? 0 : 2], time, night, 1, side + 1, seed + side * 1.3);
      }
    }
  }
  if (o.twoStory) {
    for (const fx of [-hw * 0.48, 0, hw * 0.48]) {
      const wy = -wallH * 0.76;
      drawValentineFlower(ctx, fx - 8, wy + 18, 4.0, SUMMER_FLOWER_COLS[0], '#ffd23f', 0.7);
      drawValentineFlower(ctx, fx + 1, wy + 19, 4.6, SUMMER_FLOWER_COLS[3], '#ffd23f', 1.5);
      drawValentineFlower(ctx, fx + 10, wy + 18, 3.8, SUMMER_FLOWER_COLS[2], '#ffd23f', 2.3);
      drawSummerFlagGarland(ctx, fx - 13, wy - 25, fx + 13, wy - 25, 2, 3, time, night, seed + fx * 0.07, 0.8);
    }
  }
  // Связки шаров по сторонам двери у земли (дверь свободна).
  drawSummerBalloonCluster(ctx, -42, 0, 2, time, night, seed + 0.3, 0.95);
  drawSummerBalloonCluster(ctx, 42, 0, 2, time, night, seed + 1.6, 0.95);
  // Цветочный венок на двери (дверь и ручка свободны).
  drawSummerWreath(ctx, 0, -44, 12, time, night, seed + 0.5);
  ctx.restore();
}

/** Уличный фонарь летом: цветочный венок с бантом и связка шариков под плафоном. */
function drawSummerLamp(ctx, night, x = 0) {
  const time = holidayHooks.time;
  const seed = Math.abs(x) * 0.017 + 0.6;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawSummerWreath(ctx, 0, -104, 13, time, night, seed);
  drawSummerBalloonCluster(ctx, 0, -115, 2, time, night, seed + 0.5, 0.75);
  ctx.restore();
}

/** Достопримечательности и домики пони летом: гирлянды из флажков, цветочные венки, банты, шары, цветы. */
function drawSummerLandmark(ctx, kind, night) {
  const time = holidayHooks.time;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (kind === 'townhall') {
    drawSummerFlagGarland(ctx, -160, -158, 160, -158, 12, 13, time, night, 0.4, 1.35);
    drawSummerWreath(ctx, -134, -140, 13.5, time, night, 0.2);
    drawSummerWreath(ctx, 134, -140, 13.5, time, night, 1.6);
    drawHolidayBow(ctx, -64, -126, 1.4, ...SUMMER_BOW);
    drawHolidayBow(ctx, 64, -126, 1.4, ...SUMMER_BOW);
    drawSummerFlagGarland(ctx, -12, -140, 12, -140, 3, 3, time, night, 0.8, 0.9);
    drawSummerBalloonCluster(ctx, -74, -2, 2, time, night, 1.2, 1.0);
    drawSummerBalloonCluster(ctx, 74, -2, 2, time, night, 2.7, 1.0);
  } else if (kind === 'sugarcube') {
    drawSummerFlagGarland(ctx, -138, -143, 138, -143, 10, 12, time, night, 0.8, 1.35);
    drawSummerWreath(ctx, 0, -124, 11.5, time, night, 0.9);
    drawHolidayBow(ctx, -52, -126, 1.35, ...SUMMER_BOW);
    drawHolidayBow(ctx, 52, -126, 1.35, ...SUMMER_BOW);
    drawValentineFlower(ctx, -98, -101, 4.8, '#ff6fae', '#ffd23f', 0.4);
    drawValentineFlower(ctx, 98, -101, 4.8, '#ffd23f', '#ff8f3a', 1.4);
    drawSummerBalloonCluster(ctx, -130, -2, 2, time, night, 0.6, 1.0);
    drawSummerBalloonCluster(ctx, 130, -2, 2, time, night, 2.1, 1.0);
    drawSummerFlagGarland(ctx, -108, -198, -86, -202, 3, 3, time, night, 3.1, 0.85);
    drawSummerFlagGarland(ctx, 86, -202, 108, -198, 3, 3, time, night, 3.8, 0.85);
  } else if (kind === 'boutique') {
    drawSummerFlagGarland(ctx, -154, -150, 154, -150, 12, 13, time, night, 1.1, 1.35);
    drawSummerFlagGarland(ctx, -92, -268, 92, -268, 8, 8, time, night, 2.2, 1.2);
    drawSummerWreath(ctx, 0, -86, 18, time, night, 1.3);
    drawHolidayBow(ctx, -92, -264, 1.4, ...SUMMER_BOW);
    drawHolidayBow(ctx, 92, -264, 1.4, ...SUMMER_BOW);
    drawSummerFlagGarland(ctx, -58, -212, -82, -216, 3, 3, time, night, 2.9, 0.85);
    drawSummerFlagGarland(ctx, 82, -216, 58, -212, 3, 3, time, night, 3.6, 0.85);
    drawSummerBalloonCluster(ctx, -142, -2, 2, time, night, 1.7, 1.05);
    drawSummerBalloonCluster(ctx, 142, -2, 2, time, night, 3.2, 1.05);
  } else if (kind === 'palace') {
    drawSummerFlagGarland(ctx, -68, -196, 68, -196, 5, 7, time, night, 0.5, 1.2);
    drawSummerFlagGarland(ctx, -196, -200, -150, -262, 5, 5, time, night, 0.9, 1.2);
    drawSummerFlagGarland(ctx, 150, -262, 196, -200, 5, 5, time, night, 2.4, 1.2);
    drawSummerWreath(ctx, -92, -216, 12.5, time, night, 0.6);
    drawSummerWreath(ctx, 92, -216, 12.5, time, night, 2.2);
    drawHolidayBow(ctx, -196, -196, 1.4, ...SUMMER_BOW);
    drawHolidayBow(ctx, 196, -196, 1.4, ...SUMMER_BOW);
    drawSummerBalloonCluster(ctx, -148, -292, 2, time, night, 3.4, 0.9);
    drawSummerBalloonCluster(ctx, 148, -292, 2, time, night, 4.1, 0.9);
  } else if (kind === 'gazebo') {
    drawSummerFlagGarland(ctx, -92, -124, 92, -124, 26, 9, time, night, 0.9, 1.3);
    drawSummerWreath(ctx, 0, -98, 14, time, night, 1.1);
    drawHolidayBow(ctx, -94, -124, 1.3, ...SUMMER_BOW);
    drawHolidayBow(ctx, 94, -124, 1.3, ...SUMMER_BOW);
    drawSummerBalloonCluster(ctx, 0, -184, 3, time, night, 1.4, 1.0);
  } else if (kind === 'fluttershy') {
    drawSummerFlagGarland(ctx, -134, -179, 134, -179, 6, 11, time, night, 3.3, 1.3);
    drawHolidayBow(ctx, -134, -176, 1.4, ...SUMMER_BOW);
    drawHolidayBow(ctx, 134, -176, 1.4, ...SUMMER_BOW);
    drawSummerWreath(ctx, 0, -133, 15.5, time, night, 3.7);
    drawSummerFlagGarland(ctx, -108, -95, -64, -95, 4, 3, time, night, 4.1, 1.05);
    drawSummerFlagGarland(ctx, 64, -95, 108, -95, 4, 3, time, night, 5.2, 1.05);
    drawValentineFlower(ctx, -96, -114, 4.6, '#ff6fae', '#ffd23f', 0.4);
    drawValentineFlower(ctx, 98, -114, 4.6, '#ffd23f', '#ff8f3a', 1.4);
    drawSummerBalloonCluster(ctx, -96, -2, 2, time, night, 4.6, 0.95);
    drawSummerBalloonCluster(ctx, 98, -2, 2, time, night, 5.4, 0.95);
    drawSummerFlagGarland(ctx, -114, -218, -92, -226, 3, 3, time, night, 6.1, 0.85);
    drawSummerFlagGarland(ctx, 46, -258, 72, -250, 3, 3, time, night, 6.8, 0.85);
    drawHolidayBow(ctx, 104, -318, 1.2, ...SUMMER_BOW);
  } else if (kind === 'barn') {
    drawSummerFlagGarland(ctx, -150, -158, -30, -258, 5, 6, time, night, 1.7, 1.3);
    drawSummerFlagGarland(ctx, 30, -258, 150, -158, 5, 6, time, night, 3.1, 1.3);
    drawSummerWreath(ctx, -104, -96, 15.5, time, night, 2.3);
    drawSummerWreath(ctx, 104, -96, 15.5, time, night, 4.4);
    drawHolidayBow(ctx, 0, -116, 1.45, ...SUMMER_BOW);
    drawSummerBalloonCluster(ctx, -80, -232, 2, time, night, 4.0, 0.95);
    drawSummerBalloonCluster(ctx, 0, -282, 2, time, night, 4.6, 0.95);
    drawSummerBalloonCluster(ctx, 80, -232, 2, time, night, 5.2, 0.95);
  } else if (kind === 'cloudominium') {
    drawSummerFlagGarland(ctx, -120, -131, 120, -131, 5, 10, time, night, 0.8, 1.3);
    drawSummerWreath(ctx, -112, -40, 11.5, time, night, 1.9);
    drawSummerWreath(ctx, 112, -40, 11.5, time, night, 3.6);
    drawHolidayBow(ctx, 0, -104, 1.35, ...SUMMER_BOW);
    drawSummerBalloonCluster(ctx, -112, -150, 2, time, night, 2.5, 0.9);
    drawSummerBalloonCluster(ctx, 112, -150, 2, time, night, 3.1, 0.9);
    drawSummerBalloonCluster(ctx, -126, -2, 2, time, night, 0.6, 0.95);
    drawSummerBalloonCluster(ctx, 126, -2, 2, time, night, 2.9, 0.95);
    drawSummerBalloonCluster(ctx, -92, -4, 2, time, night, 1.8, 0.8);
    drawSummerBalloonCluster(ctx, 92, -4, 2, time, night, 3.9, 0.8);
  }
  ctx.restore();
}

// --- Лето: новые уникальные уличные объекты (S1–S5 и дополнения). Только декор, без хит-тестов. ---
/** Уличный зонт со столиком и флажками (S1): стоячий, в depthItems. */
function drawSummerUmbrellaSet(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 38 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30 * s); ctx.stroke();
  ctx.fillStyle = '#fff0d6'; ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.ellipse(0, -30 * s, 26 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c98a4a'; ctx.lineWidth = 2.8 * s;
  ctx.beginPath(); ctx.moveTo(0, -30 * s); ctx.lineTo(0, -80 * s); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, -78 * s, 40 * s, 27 * s, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.clip();
  const cols = ['#e8323f', '#fff6e8', '#2f7fe0', '#fff6e8', '#ffd23f', '#fff6e8'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i];
    ctx.fillRect(-42 * s + i * 14 * s, -108 * s, 14.5 * s, 50 * s);
  }
  ctx.restore();
  ctx.strokeStyle = '#b04a4a'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.ellipse(0, -78 * s, 40 * s, 27 * s, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#b8862c'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(0, -107 * s, 3 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const wave = Math.sin(time * 2 + seedPh) * 0.14;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 38 * s, -79 * s);
    ctx.rotate(wave * side);
    ctx.fillStyle = side < 0 ? '#ffd23f' : '#2f7fe0';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(side * 12 * s, 4 * s); ctx.lineTo(0, 8 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#b8862c'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.ellipse(0, -33 * s, 9 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Большое мороженое-декор (S2): рожок с шариками и добрым личиком, стоячее. */
function drawSummerIceCreamBig(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 22 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  const h = 46 * s;
  ctx.fillStyle = '#e6b36a'; ctx.strokeStyle = '#b47c3a'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(-16 * s, 0); ctx.lineTo(16 * s, 0); ctx.lineTo(0, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(140, 90, 40, 0.5)'; ctx.lineWidth = 1 * s;
  for (const dy of [-10, -20, -30]) {
    const w = 16 * (1 - (-dy) / 50);
    ctx.beginPath(); ctx.moveTo(-w * s, dy * s); ctx.lineTo(w * s, dy * s); ctx.stroke();
  }
  const bob = Math.sin(time * 1.2 + seedPh) * 0.8 * s;
  ctx.fillStyle = '#ff9bb8'; ctx.strokeStyle = '#d9678a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(-9 * s, -h - 8 * s + bob, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff0b8'; ctx.strokeStyle = '#d9b25a';
  ctx.beginPath(); ctx.arc(9 * s, -h - 8 * s - bob, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8e6c8'; ctx.strokeStyle = '#6fae86';
  ctx.beginPath(); ctx.arc(0, -h - 19 * s, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(-4 * s, -h - 21 * s, 1.4 * s, 0, Math.PI * 2); ctx.arc(4 * s, -h - 21 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(0, -h - 18 * s, 4 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#e8323f'; ctx.beginPath(); ctx.arc(0, -h - 31 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a8a3a'; ctx.beginPath(); ctx.moveTo(0, -h - 34 * s); ctx.lineTo(3 * s, -h - 39 * s); ctx.stroke();
  ctx.restore();
}

/** Малое мороженое на фонаре/доме (плоский декор). */
function drawSummerSmallIceCream(ctx, x, y, s, time, phase = 0, col = '#ff9bb8') {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.5 + phase) * 1.6 * s);
  ctx.rotate(Math.sin(time * 1.1 + phase) * 0.06);
  ctx.fillStyle = '#e6b36a'; ctx.strokeStyle = '#b47c3a'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.moveTo(-4.5 * s, 0); ctx.lineTo(4.5 * s, 0); ctx.lineTo(0, 12 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(140, 60, 90, 0.5)';
  ctx.beginPath(); ctx.arc(0, -2 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(-1.8 * s, -3 * s, 0.7 * s, 0, Math.PI * 2); ctx.arc(1.8 * s, -3 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8323f'; ctx.beginPath(); ctx.arc(0, -9 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Флажковая мачта/вымпел (S3): высота ≈ 80 px, два вымпела. */
function drawSummerFlagMast(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 2, 12 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f7fe0'; ctx.lineWidth = 2.8 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80 * s); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -82 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
  const wave = Math.sin(time * 2.2 + seedPh) * 0.16 + windFlagAngle(time, x, seedPh);
  for (const [fy, fcol] of [[-74, '#e8323f'], [-60, '#ffd23f']]) {
    ctx.save(); ctx.translate(0, fy * s); ctx.rotate(wave);
    ctx.fillStyle = fcol;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(27 * s, 7 * s); ctx.lineTo(0, 14 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Небольшой фонтан-поилка/чаша с шарами (S4): стоячий, не интерактивный. */
function drawSummerBallFountain(ctx, x, y, r, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60, 40, 20, 0.18)';
  ctx.beginPath(); ctx.ellipse(0, 4, r * 1.35, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9e4d2'; ctx.strokeStyle = '#9a8f78'; ctx.lineWidth = Math.max(1.6, r * 0.1);
  ctx.beginPath(); ctx.ellipse(0, -4, r * 1.25, r * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8fe3f2';
  ctx.beginPath(); ctx.ellipse(0, -6, r * 1.02, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9e4d2'; ctx.strokeStyle = '#9a8f78';
  ctx.beginPath(); ctx.roundRect(-r * 0.2, -r * 1.1, r * 0.4, r * 1.05, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8fe3f2'; ctx.beginPath(); ctx.ellipse(0, -r * 1.12, r * 0.52, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a8f78'; ctx.stroke();
  const bcols = ['#e8323f', '#ffd23f', '#2f7fe0', '#3fb85a', '#ff6fae'];
  const balls = [[-r * 0.62, -r * 0.45, 0.28], [-r * 0.18, -r * 0.28, 0.3], [r * 0.3, -r * 0.34, 0.27], [r * 0.72, -r * 0.48, 0.24]];
  for (let i = 0; i < balls.length; i++) {
    const [bx, by, br] = balls[i];
    const bob = Math.sin(time * 1.3 + seedPh + i * 1.3) * r * 0.05;
    ctx.fillStyle = bcols[i % bcols.length];
    ctx.beginPath(); ctx.arc(bx, by + bob, r * br, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(bx - r * br * 0.32, by + bob - r * br * 0.32, r * br * 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Велосипед с корзиной цветов (S5): стоячий. */
function drawSummerFlowerBike(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 32 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d3d4a'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(-18 * s, -9 * s, 9 * s, 0, Math.PI * 2); ctx.arc(18 * s, -9 * s, 9 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a8a9a'; ctx.lineWidth = 1 * s;
  for (const dx of [-18, 18]) {
    ctx.beginPath(); ctx.moveTo(dx * s, -18 * s); ctx.lineTo(dx * s, 0); ctx.moveTo((dx - 9) * s, -9 * s); ctx.lineTo((dx + 9) * s, -9 * s); ctx.stroke();
  }
  ctx.strokeStyle = '#2f9c7a'; ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.moveTo(-18 * s, -9 * s); ctx.lineTo(-4 * s, -28 * s); ctx.lineTo(12 * s, -28 * s); ctx.lineTo(18 * s, -9 * s);
  ctx.moveTo(-4 * s, -28 * s); ctx.lineTo(0, -9 * s); ctx.lineTo(12 * s, -28 * s);
  ctx.moveTo(12 * s, -28 * s); ctx.lineTo(14 * s, -36 * s); ctx.lineTo(20 * s, -36 * s);
  ctx.moveTo(-4 * s, -28 * s); ctx.lineTo(-7 * s, -34 * s); ctx.lineTo(2 * s, -34 * s);
  ctx.stroke();
  ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = '#8a5a2f'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.roundRect(13 * s, -38 * s, 15 * s, 13 * s, 2 * s); ctx.fill(); ctx.stroke();
  const fcols = ['#ff6fae', '#ffd23f', '#fff6e8', '#e8323f'];
  for (let i = 0; i < 4; i++) {
    drawValentineFlower(ctx, (15 + (i % 2) * 7) * s, (-40 - (i > 1 ? 4 : 0)) * s, 4.2 * s, fcols[i], '#ffd23f', i * 0.5 + Math.sin(time * 1.3 + seedPh + i) * 0.08);
  }
  ctx.restore();
}

/** Тележка с цветами (S5): стоячая. */
function drawSummerFlowerCart(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 34 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d3d4a'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(-14 * s, -8 * s, 8 * s, 0, Math.PI * 2); ctx.arc(14 * s, -8 * s, 8 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = '#8a5a2f'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.roundRect(-24 * s, -22 * s, 48 * s, 11 * s, 2 * s); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-20 * s, -40 * s, 40 * s, 18 * s, 2 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(110, 64, 28, 0.5)'; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(-20 * s, -31 * s); ctx.lineTo(20 * s, -31 * s); ctx.moveTo(0, -40 * s); ctx.lineTo(0, -22 * s); ctx.stroke();
  ctx.strokeStyle = '#8a5a2f'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(24 * s, -22 * s); ctx.lineTo(34 * s, -38 * s); ctx.stroke();
  const fcols = ['#ff6fae', '#ffd23f', '#fff6e8', '#e8323f', '#8a6fe0'];
  for (let i = 0; i < 5; i++) {
    const fx = -15 + i * 7.5;
    drawValentineFlower(ctx, fx * s, (-42 - (i % 2) * 5) * s, 4.6 * s, fcols[i], '#ffd23f', i * 0.5 + Math.sin(time * 1.3 + seedPh + i) * 0.08);
  }
  ctx.restore();
}

/** Ярмарочный лоток/прилавок (дополнение): стол, тент с флажками, товары. */
function drawSummerMarketStall(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.17)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 40 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(-32 * s, 0); ctx.lineTo(-32 * s, -64 * s); ctx.moveTo(32 * s, 0); ctx.lineTo(32 * s, -64 * s); ctx.stroke();
  ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#9a6a3f'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.roundRect(-34 * s, -34 * s, 68 * s, 34 * s, 2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb3cb'; ctx.fillRect(-32 * s, -22 * s, 64 * s, 6 * s);
  ctx.fillStyle = '#8fd6e8'; ctx.fillRect(-32 * s, -12 * s, 64 * s, 6 * s);
  const acols = ['#e8323f', '#ffd23f', '#2f7fe0', '#3fb85a', '#ff6fae'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = acols[i];
    ctx.fillRect(-36 * s + i * 14.4 * s, -66 * s, 14.6 * s, 15 * s);
    ctx.beginPath(); ctx.arc(-28.8 * s + i * 14.4 * s, -51 * s, 7.3 * s, 0, Math.PI); ctx.fill();
  }
  ctx.strokeStyle = '#9a6a3f'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.moveTo(-36 * s, -66 * s); ctx.lineTo(36 * s, -66 * s); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const gx = -22 + i * 11;
    ctx.fillStyle = ['#e8323f', '#ffd23f', '#3fb85a', '#ff6fae', '#ff9a3c'][i];
    ctx.beginPath(); ctx.arc(gx * s, -37 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
  }
  const wave = Math.sin(time * 2 + seedPh) * 0.12;
  ctx.save(); ctx.translate(0, -68 * s); ctx.rotate(wave);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14 * s); ctx.lineTo(15 * s, -9 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Лимонадный стенд (дополнение): прилавок, кувшин, стаканы, вывеска с лимоном (canvas, без эмодзи). */
function drawSummerLemonadeStand(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 32 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(-24 * s, 0); ctx.lineTo(-24 * s, -58 * s); ctx.moveTo(24 * s, 0); ctx.lineTo(24 * s, -58 * s); ctx.stroke();
  ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.roundRect(-28 * s, -28 * s, 56 * s, 28 * s, 2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-26 * s, -20 * s, 52 * s, 5 * s);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#fff6e8' : '#ffd23f';
    ctx.fillRect(-28 * s + i * 14 * s, -62 * s, 14 * s, 12 * s);
    ctx.beginPath(); ctx.arc(-21 * s + i * 14 * s, -50 * s, 7 * s, 0, Math.PI); ctx.fill();
  }
  ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.moveTo(-28 * s, -62 * s); ctx.lineTo(28 * s, -62 * s); ctx.stroke();
  ctx.fillStyle = '#ff9a3c'; ctx.strokeStyle = '#b86a2a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.roundRect(-15 * s, -46 * s, 14 * s, 18 * s, 3 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff0a8'; ctx.fillRect(-9 * s, -49 * s, 2.4 * s, 8 * s);
  ctx.fillStyle = '#e8323f'; ctx.beginPath(); ctx.roundRect(3 * s, -38 * s, 6 * s, 10 * s, 1.5 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(11 * s, -36 * s, 6 * s, 8 * s, 1.5 * s); ctx.fill();
  ctx.strokeStyle = '#b98c5a'; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.moveTo(0, -62 * s); ctx.lineTo(0, -72 * s); ctx.stroke();
  ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#b98c5a';
  ctx.beginPath(); ctx.roundRect(-12 * s, -86 * s, 24 * s, 14 * s, 3 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -79 * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath(); ctx.moveTo(0, -79 * s); ctx.lineTo(Math.cos(a) * 4.4 * s, -79 * s + Math.sin(a) * 4.4 * s); ctx.stroke();
  }
  ctx.restore();
}

/** Гамак между опорами (дополнение): стоячий, лёгкое покачивание. */
function drawSummerHammock(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 38 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a6a3f'; ctx.lineWidth = 4.2 * s;
  ctx.beginPath(); ctx.moveTo(-34 * s, 0); ctx.lineTo(-34 * s, -42 * s); ctx.moveTo(34 * s, 0); ctx.lineTo(34 * s, -42 * s); ctx.stroke();
  const sway = Math.sin(time * 1.1 + seedPh) * 2.2 * s;
  ctx.fillStyle = '#ffe28a'; ctx.strokeStyle = '#c99a3a'; ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(-31 * s, -36 * s);
  ctx.quadraticCurveTo(0, -4 * s + sway, 31 * s, -36 * s);
  ctx.quadraticCurveTo(0, -20 * s + sway, -31 * s, -36 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff6fae'; ctx.lineWidth = 2.2 * s;
  for (const dx of [-18, -6, 6, 18]) {
    ctx.beginPath(); ctx.moveTo(dx * s, (-36 + (1 - Math.abs(dx) / 34) * 8) * s + sway * 0.4); ctx.lineTo(dx * s, (-22 - (1 - Math.abs(dx) / 34) * 2) * s + sway); ctx.stroke();
  }
  ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#c99a3a'; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.ellipse(-22 * s, -29 * s, 6 * s, 3.4 * s, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Цветочная клумба (дополнение): стоячая, без хит-теста. */
function drawSummerFlowerBed(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3 * s, 30 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a3a'; ctx.strokeStyle = '#6f4428'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.ellipse(0, -2 * s, 28 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath(); ctx.ellipse(0, -4 * s, 23 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4f9a52';
  for (const dx of [-18, -9, 0, 9, 18]) {
    ctx.beginPath(); ctx.ellipse(dx * s, -6 * s, 5 * s, 2.6 * s, dx < 0 ? -0.4 : 0.4, 0, Math.PI * 2); ctx.fill();
  }
  const cols = ['#ff6fae', '#ffd23f', '#fff6e8', '#e8323f', '#8a6fe0'];
  for (let i = 0; i < 5; i++) {
    const fx = -18 + i * 9;
    const fy = -8 - (i % 2) * 5;
    drawValentineFlower(ctx, fx * s, fy * s, 5.2 * s, cols[i], '#ffd23f', i * 0.5 + Math.sin(time * 1.2 + seedPh + i) * 0.08);
  }
  ctx.restore();
}

/** Надувной круг/мяч (дополнение): стоячий на земле, лёгкое покачивание. */
function drawSummerInflatable(ctx, x, y, r, time, night, kind = 'ring', seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60, 40, 20, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 3, r * 1.05, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  const bob = Math.sin(time * 1.2 + seedPh) * 1.6;
  ctx.translate(0, bob);
  if (kind === 'ball') {
    ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#c98a4a'; ctx.lineWidth = Math.max(1.4, r * 0.08);
    ctx.beginPath(); ctx.arc(0, -r, r, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, -r, r - 0.5, 0, Math.PI * 2); ctx.clip();
    const bcols = ['#e8323f', '#ffd23f', '#2f7fe0', '#3fb85a', '#ff6fae'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = bcols[i];
      ctx.beginPath(); ctx.ellipse(0, -r, r * 0.98, r * 0.5, (i * Math.PI * 2) / 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#c98a4a'; ctx.beginPath(); ctx.arc(0, -r, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 1.35, r * 0.24, r * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#ff7f9f'; ctx.strokeStyle = '#c94a6a'; ctx.lineWidth = Math.max(1.4, r * 0.08);
    ctx.beginPath(); ctx.arc(0, -r * 0.72, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff6e8'; ctx.beginPath(); ctx.arc(0, -r * 0.72, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = Math.max(1.6, r * 0.16);
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.22, a1 = a0 + 0.62;
      ctx.beginPath(); ctx.arc(0, -r * 0.72, r * 0.84, a0, a1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 1.2, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Пляжное полотенце на земле (дополнение): стоячее/низкое, в depthItems. */
function drawSummerTowel(ctx, x, y, s, time, night, seedPh = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60, 40, 20, 0.14)';
  ctx.beginPath(); ctx.ellipse(0, 2 * s, 30 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8fe3f2'; ctx.strokeStyle = '#5aa9b8'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(-24 * s, -2 * s); ctx.lineTo(20 * s, -4 * s); ctx.lineTo(26 * s, 3 * s); ctx.lineTo(-18 * s, 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 3.2 * s;
  for (const t of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo((-24 + 44 * t) * s, (-2 - 2 * t) * s);
    ctx.lineTo((-18 + 44 * t) * s, (5 + -2 * t) * s);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.4 * s;
  for (const t of [0.12, 0.9]) {
    ctx.beginPath(); ctx.moveTo((-24 + 44 * t) * s, (-2 - 2 * t) * s); ctx.lineTo((-18 + 44 * t) * s, (5 - 2 * t) * s); ctx.stroke();
  }
  ctx.restore();
}

/** Бумажный змей на нити (плоский декор): лёгкое движение по ветру. */
function drawSummerKite(ctx, x, y, s, time, phase = 0, col = '#ff6fae') {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 1.3 + phase);
  ctx.rotate(sway * 0.18);
  ctx.strokeStyle = 'rgba(90, 70, 60, 0.55)'; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(0, 8 * s); ctx.quadraticCurveTo(sway * 8 * s, 34 * s, sway * 4 * s, 64 * s); ctx.stroke();
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(120, 50, 80, 0.55)'; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.moveTo(0, -13 * s); ctx.lineTo(11 * s, 0); ctx.lineTo(0, 13 * s); ctx.lineTo(-11 * s, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(0, -13 * s); ctx.lineTo(0, 13 * s); ctx.moveTo(-11 * s, 0); ctx.lineTo(11 * s, 0); ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i < 3; i++) {
    const ty = (18 + i * 13) * s;
    const tx = sway * (5 + i * 2) * s;
    ctx.beginPath(); ctx.moveTo(tx, ty - 3 * s); ctx.lineTo(tx + 4 * s, ty); ctx.lineTo(tx, ty + 3 * s); ctx.lineTo(tx - 4 * s, ty); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Добрая чайка (плоский декор): глазки, лёгкий взмах крыльев. */
function drawSummerGull(ctx, x, y, s, time, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.9 + phase) * 0.1);
  const flap = 0.45 + 0.55 * Math.abs(Math.sin(time * 3.4 + phase));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(120, 140, 160, 0.6)'; ctx.lineWidth = 1.2 * s;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side * flap, 1);
    ctx.beginPath(); ctx.moveTo(2 * s, 0); ctx.quadraticCurveTo(14 * s, -10 * s, 24 * s, -2 * s); ctx.quadraticCurveTo(14 * s, 1 * s, 4 * s, 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(0, 2 * s, 9 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(7 * s, -3 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(8.6 * s, -4 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(10.6 * s, -3 * s); ctx.lineTo(15 * s, -1.8 * s); ctx.lineTo(10.6 * s, -0.6 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Добрая рыбка у воды/фонтана (плоский декор): глазки, лёгкое движение. */
function drawSummerFish(ctx, x, y, s, time, phase = 0, col = '#ff9a3c') {
  ctx.save();
  ctx.translate(x + Math.sin(time * 0.8 + phase) * 6 * s, y + Math.sin(time * 1.6 + phase) * 2.5 * s);
  ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(150, 80, 30, 0.55)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(15, -5); ctx.lineTo(15, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(2, -8); ctx.lineTo(5, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -1, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(-4.4, -1, 1.0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Музыкальная нота/табличка (плоский декор, canvas, без эмодзи). */
function drawSummerMusicNote(ctx, x, y, s, time, phase = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.4 + phase) * 2 * s);
  ctx.rotate(Math.sin(time * 1.1 + phase) * 0.12);
  ctx.fillStyle = '#2f4a8f'; ctx.strokeStyle = '#2f4a8f'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.ellipse(-4 * s, 4 * s, 4.2 * s, 3.0 * s, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 3 * s); ctx.lineTo(0, -10 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -10 * s); ctx.quadraticCurveTo(8 * s, -9 * s, 7 * s, -2 * s); ctx.stroke();
  ctx.fillStyle = '#ff6fae'; ctx.beginPath(); ctx.arc(7 * s, -2 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Стоячие летние объекты (в depthItems): x, z — базовая точка; w — полуширина отсечения.
// Двери Каденс (12427..12543) и интерактивные качели/фонтаны обходятся с запасом.
const SUMMER_STANDING = [
  // S1: зонты со столиками.
  { x: 12920, z: 610, w: 50, draw: (c, t, n) => drawSummerUmbrellaSet(c, 12920, 610, 1.0, t, n, 0.3) },
  { x: 14080, z: 612, w: 50, draw: (c, t, n) => drawSummerUmbrellaSet(c, 14080, 612, 0.95, t, n, 1.1) },
  { x: 7110, z: 606, w: 50, draw: (c, t, n) => drawSummerUmbrellaSet(c, 7110, 606, 0.95, t, n, 1.9) },
  { x: 12020, z: 616, w: 50, draw: (c, t, n) => drawSummerUmbrellaSet(c, 12020, 616, 1.0, t, n, 2.7) },
  { x: 17420, z: 612, w: 50, draw: (c, t, n) => drawSummerUmbrellaSet(c, 17420, 612, 0.95, t, n, 3.5) },
  // S2: большие фигуры мороженого.
  { x: 13200, z: 608, w: 34, draw: (c, t, n) => drawSummerIceCreamBig(c, 13200, 608, 1.0, t, n, 0.4) },
  { x: 7530, z: 604, w: 34, draw: (c, t, n) => drawSummerIceCreamBig(c, 7530, 604, 0.95, t, n, 1.6) },
  { x: 16950, z: 608, w: 34, draw: (c, t, n) => drawSummerIceCreamBig(c, 16950, 608, 1.0, t, n, 2.8) },
  // S3: флажковые мачты.
  { x: 9050, z: 624, w: 34, draw: (c, t, n) => drawSummerFlagMast(c, 9050, 624, 0.95, t, n, 0.8) },
  { x: 12120, z: 626, w: 34, draw: (c, t, n) => drawSummerFlagMast(c, 12120, 626, 1.0, t, n, 1.9) },
  { x: 13030, z: 626, w: 34, draw: (c, t, n) => drawSummerFlagMast(c, 13030, 626, 1.0, t, n, 3.0) },
  { x: 13950, z: 622, w: 34, draw: (c, t, n) => drawSummerFlagMast(c, 13950, 622, 0.95, t, n, 4.1) },
  // S4: фонтаны-поилки/чаши с шарами.
  { x: 11950, z: 620, w: 36, draw: (c, t, n) => drawSummerBallFountain(c, 11950, 620, 19, t, n, 0.6) },
  { x: 7320, z: 606, w: 34, draw: (c, t, n) => drawSummerBallFountain(c, 7320, 606, 18, t, n, 1.8) },
  { x: 16720, z: 604, w: 34, draw: (c, t, n) => drawSummerBallFountain(c, 16720, 604, 18, t, n, 3.0) },
  // S5: велосипеды и тележки с цветами.
  { x: 10280, z: 598, w: 36, draw: (c, t, n) => drawSummerFlowerBike(c, 10280, 598, 1.0, t, n, 0.5) },
  { x: 10960, z: 598, w: 36, draw: (c, t, n) => drawSummerFlowerBike(c, 10960, 598, 1.0, t, n, 1.7) },
  { x: 14950, z: 598, w: 40, draw: (c, t, n) => drawSummerFlowerCart(c, 14950, 598, 1.0, t, n, 2.9) },
  { x: 18650, z: 598, w: 40, draw: (c, t, n) => drawSummerFlowerCart(c, 18650, 598, 0.95, t, n, 3.8) },
  // Дополнения: лотки, лимонадные стенды, гамаки, клумбы, круги/мячи, полотенца.
  { x: 13300, z: 604, w: 44, draw: (c, t, n) => drawSummerMarketStall(c, 13300, 604, 1.0, t, n, 0.4) },
  { x: 13860, z: 604, w: 44, draw: (c, t, n) => drawSummerMarketStall(c, 13860, 604, 0.95, t, n, 1.5) },
  { x: 6440, z: 606, w: 44, draw: (c, t, n) => drawSummerMarketStall(c, 6440, 606, 0.95, t, n, 2.6) },
  { x: 13100, z: 604, w: 36, draw: (c, t, n) => drawSummerLemonadeStand(c, 13100, 604, 1.0, t, n, 0.8) },
  { x: 17820, z: 604, w: 36, draw: (c, t, n) => drawSummerLemonadeStand(c, 17820, 604, 0.95, t, n, 2.0) },
  { x: 7460, z: 604, w: 42, draw: (c, t, n) => drawSummerHammock(c, 7460, 604, 1.0, t, n, 0.7) },
  { x: 17150, z: 608, w: 42, draw: (c, t, n) => drawSummerHammock(c, 17150, 608, 1.0, t, n, 1.9) },
  { x: 18780, z: 604, w: 42, draw: (c, t, n) => drawSummerHammock(c, 18780, 604, 0.95, t, n, 3.1) },
  { x: 6090, z: 590, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 6090, 590, 1.0, t, n, 0.4) },
  { x: 9450, z: 590, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 9450, 590, 1.0, t, n, 1.2) },
  { x: 10360, z: 590, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 10360, 590, 0.95, t, n, 2.0) },
  { x: 14160, z: 592, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 14160, 592, 1.0, t, n, 2.8) },
  { x: 16480, z: 590, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 16480, 590, 1.0, t, n, 3.6) },
  { x: 17650, z: 590, w: 36, draw: (c, t, n) => drawSummerFlowerBed(c, 17650, 590, 0.95, t, n, 4.4) },
  { x: 12600, z: 606, w: 24, draw: (c, t, n) => drawSummerInflatable(c, 12600, 606, 14, t, n, 'ring', 0.5) },
  { x: 15600, z: 594, w: 24, draw: (c, t, n) => drawSummerInflatable(c, 15600, 594, 14, t, n, 'ball', 1.7) },
  { x: 18180, z: 592, w: 24, draw: (c, t, n) => drawSummerInflatable(c, 18180, 592, 14, t, n, 'ring', 2.9) },
  { x: 14780, z: 592, w: 32, draw: (c, t, n) => drawSummerTowel(c, 14780, 592, 1.0, t, n, 0.6) },
  { x: 18300, z: 590, w: 32, draw: (c, t, n) => drawSummerTowel(c, 18300, 590, 1.0, t, n, 1.8) },
  { x: 6170, z: 590, w: 32, draw: (c, t, n) => drawSummerTowel(c, 6170, 590, 0.95, t, n, 3.0) },
];

// Плоский летний декор: малые мороженые и ноты на фонарях, связки шаров, змеи, чайки, рыбки.
const SUMMER_SMALL_ICECREAMS = [[10640, 354, 0.9, 0.2, '#ff9bb8'], [11960, 354, 0.85, 1.5, '#ffd23f'], [12720, 354, 0.9, 2.7, '#b8e6c8'], [14010, 354, 0.9, 3.9, '#ffb3cb'], [16640, 354, 0.85, 5.0, '#ff9a3c']];
const SUMMER_MUSIC_NOTES = [[10110, 350, 1.0, 0.4], [11360, 350, 0.95, 1.8], [13320, 350, 0.95, 3.0], [15020, 350, 1.0, 4.3]];
const SUMMER_BALLOON_SPOTS = [[9825, 326, 3, 0.3], [10310, 326, 3, 1.1], [11020, 326, 3, 1.9], [12360, 326, 3, 2.7], [13010, 326, 3, 3.5], [13720, 326, 3, 4.3], [16600, 326, 3, 5.1]];
const SUMMER_KITES = [[3600, 210, 1.0, 0.2, '#ff6fae'], [7700, 190, 0.95, 1.3, '#ffd23f'], [13350, 205, 0.95, 2.4, '#2f7fe0'], [17200, 195, 1.0, 3.6, '#3fb85a']];
const SUMMER_GULLS = [[3400, 245, 0.9, 3.7], [7900, 250, 1.0, 0.3], [14420, 220, 0.95, 1.4], [16520, 235, 0.95, 2.6]];
const SUMMER_FISHES = [[14350, 494, 0.95, 0.2, '#ff9a3c'], [14600, 488, 0.9, 1.5, '#ffd23f'], [7900, 470, 0.9, 2.8, '#ff6fae']];

/**
 * Отдельный летний праздничный проход по улице (лето + «Праздник» вкл).
 * Не кэшируется: при выключении или смене сезона исчезает в том же кадре.
 */
export function drawHolidaySummerWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // 1. Статичные флажки, цветы и конфетти-декор над улицей (детерминированно, без частиц).
  for (let z = 6; z <= 14; z++) {
    for (let k = 0; k < 3; k++) {
      const fx = z * 1280 + 180 + k * 360 + ((z * 37 + k * 53) % 90);
      if (fx + 30 < viewLeft || fx - 30 > viewRight) continue;
      const fy = 60 + ((z * 53 + k * 97) % 140);
      if ((z + k) % 2 === 0) {
        drawSummerFlag(ctx, fx, fy - 8, 10 + ((z + k * 3) % 3) * 1.2, 13 + ((z + k) % 2) * 2,
          SUMMER_FLAG_COLS[(z + k) % SUMMER_FLAG_COLS.length], Math.sin(elapsed * 1.4 + z * 0.4 + k * 1.3) * 0.16);
      } else {
        drawValentineFlower(ctx, fx, fy, 8.6 + ((z + k * 3) % 3) * 1.3,
          SUMMER_FLOWER_COLS[(z + k) % SUMMER_FLOWER_COLS.length], '#ffd23f', z * 0.7 + k * 1.1);
      }
      drawSummerConfetti(ctx, fx + 24 - (k % 2) * 40, fy + 24, 4.2,
        SUMMER_FLAG_COLS[(z * 2 + k) % SUMMER_FLAG_COLS.length], z * 0.5 + k * 1.7);
    }
  }
  // 2. Гирлянды из флажков и лампочек между фонарями (7 пар, как зимой, весной и осенью).
  for (const [lx1, lx2] of HOLIDAY_GARLAND_PAIRS) {
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    const n = Math.max(6, Math.min(14, Math.round((lx2 - lx1 - 40) / 44)));
    drawSummerFlagGarland(ctx, lx1, 378, lx2, 378, 52, n, elapsed, night, lx1 * 0.013, 1.15);
  }
  // 3. Ярмарочный шатёр с флажками и шарами на Центральной площади
  //    (проём между фонарём 11600 и фонтаном 11712).
  if (SUMMER_ARCH_X + 120 >= viewLeft && SUMMER_ARCH_X - 120 <= viewRight) {
    if (depthItems) depthItems.push({ z: SUMMER_ARCH_Y, draw: (c) => drawSummerArch(c, SUMMER_ARCH_X, SUMMER_ARCH_Y, night, elapsed) });
    else drawSummerArch(ctx, SUMMER_ARCH_X, SUMMER_ARCH_Y, night, elapsed);
  }
  // 4. Малые мороженые и музыкальные ноты на фонарях, связки шаров (плоский декор).
  for (const [ix, iy, is, ip, icol] of SUMMER_SMALL_ICECREAMS) {
    if (ix + 30 < viewLeft || ix - 30 > viewRight) continue;
    drawSummerSmallIceCream(ctx, ix, iy, is, elapsed, ip, icol);
  }
  for (const [nx, ny, ns, np] of SUMMER_MUSIC_NOTES) {
    if (nx + 30 < viewLeft || nx - 30 > viewRight) continue;
    drawSummerMusicNote(ctx, nx, ny, ns, elapsed, np);
  }
  for (const [bx, by, bn, bp] of SUMMER_BALLOON_SPOTS) {
    if (bx + 50 < viewLeft || bx - 50 > viewRight) continue;
    drawSummerBalloonCluster(ctx, bx, by, bn, elapsed, night, bp, 0.9);
  }
  // 5. Воздушные змеи, добрые чайки и рыбки (плоский декор, лёгкое движение).
  for (const [kx, ky, ks, kp, kc] of SUMMER_KITES) {
    const x = kx + Math.sin(elapsed * 0.6 + kp) * 28;
    if (x + 50 < viewLeft || x - 50 > viewRight) continue;
    const y = ky + Math.sin(elapsed * 1.1 + kp * 1.6) * 10;
    drawSummerKite(ctx, x, y, ks, elapsed, kp, kc);
  }
  for (const [gx, gy, gs, gp] of SUMMER_GULLS) {
    const x = gx + Math.sin(elapsed * 0.5 + gp) * 34;
    if (x + 50 < viewLeft || x - 50 > viewRight) continue;
    const y = gy + Math.sin(elapsed * 1.2 + gp * 1.5) * 12;
    drawSummerGull(ctx, x, y, gs, elapsed, gp);
  }
  for (const [fx, fy, fs, fp, fc] of SUMMER_FISHES) {
    if (fx + 40 < viewLeft || fx - 40 > viewRight) continue;
    drawSummerFish(ctx, fx, fy, fs, elapsed, fp, fc);
  }
  // 6. Дополнительные нити флажков между фонарями (пары 0, 2, 4, 6 — ниже основной гирлянды).
  for (let pi = 0; pi < HOLIDAY_GARLAND_PAIRS.length; pi += 2) {
    const [lx1, lx2] = HOLIDAY_GARLAND_PAIRS[pi];
    if (lx2 + 80 < viewLeft || lx1 - 80 > viewRight) continue;
    drawSummerFlagGarland(ctx, lx1 + 8, 432, lx2 - 8, 432, 20, 8, elapsed, night, lx1 * 0.011, 0.9);
  }
  // 7. Стоячие объекты — через единый проход глубины (пони правильно перекрывается по z).
  for (const it of SUMMER_STANDING) {
    if (it.x + it.w + 60 < viewLeft || it.x - it.w - 60 > viewRight) continue;
    if (depthItems) depthItems.push({ z: it.z, draw: (c) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; it.draw(c, elapsed, night); c.restore(); } });
    else it.draw(ctx, elapsed, night);
  }
  ctx.restore();
}
