import { lerpColor } from './colorUtils.js';
import { drawSoftShadow } from './LightShadow.js?v=shadow-3';
import { safeWeights } from '../config/seasons.js';
import { drawSeasonSnowBlob, drawSeasonSnowStrip, drawSeasonRoofSnowCap } from './SeasonNature.js?v=season-5';
import { holidayHooks } from './HolidayDecor.js';
import { windFlagAngle, windFlagSway } from './WindWorld.js';

/**
 * Каноничные архитектурные достопримечательности Понивилля, Клаудоминиум Радуги Дэш
 * и интерактивные предметы 9-зонного мира (созданы по референсам MLP: Friendship is Magic).
 * Важно: все дуги рисуются с отдельным beginPath(), чтобы избежать соединительных линий.
 */

const RAINBOW_COLS = ['#ff595e', '#ff924c', '#ffca3a', '#52e06b', '#4cc9f0', '#9b5de5'];

/**
 * Клаудоминиум (Облачный дворец Радуги Дэш) — ставится прямо на террасу `cloud_rd_terrace`.
 * @param {number} x - центр двери (`5880`)
 * @param {number} y - уровень пола облачной террасы (`317`)
 */
export function drawCloudominium(ctx, x, y, night, elapsed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const wall = lerpColor('#f7fcff', '#8ea8cc', night * 0.48);
  const wallShade = lerpColor('#d4efff', '#6c87ad', night * 0.48);
  const rim = lerpColor('#76c4e6', '#4a688f', night * 0.52);
  const win = lerpColor('#5bc0eb', '#ffe694', Math.min(1, night * 1.35));

  // 1. Два боковых радужных водопада, стекающих с облачной террасы вниз!
  for (const side of [-1, 1]) {
    const wx = side * 148;
    const drop = 112 + Math.sin(elapsed * 2.6 + side) * 8;
    RAINBOW_COLS.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.82 - night * 0.25;
      ctx.fillRect(wx - 15 + i * 5, 18, 5, drop);
    });
    ctx.globalAlpha = 1;
    // Облачко-пена внизу водопада.
    ctx.fillStyle = wall;
    for (const [ox, oy, r] of [[-12, drop + 16, 12], [0, drop + 12, 16], [12, drop + 16, 12]]) {
      ctx.beginPath(); ctx.arc(wx + ox, oy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 2. Радужная арка-водопад позади дворца!
  ctx.save();
  ctx.globalAlpha = 0.78 - night * 0.25;
  RAINBOW_COLS.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, -48, 174 - i * 6.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });
  ctx.restore();

  // 3. Верхний центральный ярус с классическим куполом!
  ctx.fillStyle = wallShade;
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(0, -198, 58, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Золотой шпиль-молния на вершине.
  ctx.strokeStyle = '#ffdf38';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -256); ctx.lineTo(-6, -278); ctx.lineTo(4, -278); ctx.lineTo(-2, -296); ctx.stroke();

  ctx.fillStyle = wall;
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-68, -198, 136, 74, 8); ctx.fill(); ctx.stroke();
  // Верхнее арочное окно.
  ctx.fillStyle = win;
  ctx.beginPath(); ctx.roundRect(-18, -182, 36, 46, [18, 18, 2, 2]); ctx.fill(); ctx.stroke();
  // Маленькие верхние ионические колонны.
  for (const cx of [-52, -28, 28, 52]) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 5, -194, 10, 68);
    ctx.strokeRect(cx - 5, -194, 10, 68);
  }
  ctx.fillStyle = wallShade;
  ctx.beginPath(); ctx.roundRect(-78, -206, 156, 14, 6); ctx.fill(); ctx.stroke();

  // 4. Боковые башенки с маленькими куполами и колоннами.
  for (const side of [-1, 1]) {
    const bx = side * 112;
    ctx.fillStyle = wallShade;
    ctx.beginPath(); ctx.arc(bx, -138, 34, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = wall;
    ctx.beginPath(); ctx.roundRect(bx - 38, -138, 76, 132, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = win;
    ctx.beginPath(); ctx.roundRect(bx - 12, -112, 24, 42, [12, 12, 2, 2]); ctx.fill(); ctx.stroke();
  }

  // 5. Главный античный фасад первого этажа с 4 белыми колоннами.
  ctx.fillStyle = wall;
  ctx.beginPath(); ctx.roundRect(-118, -124, 236, 124, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = wallShade;
  ctx.beginPath(); ctx.roundRect(-130, -134, 260, 16, 6); ctx.fill(); ctx.stroke();
  for (const cx of [-96, -54, 54, 96]) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 8, -118, 16, 114);
    ctx.strokeRect(cx - 8, -118, 16, 114);
    // Капитель с завитками.
    ctx.fillStyle = wallShade;
    ctx.beginPath(); ctx.roundRect(cx - 12, -120, 24, 8, 3); ctx.fill(); ctx.stroke();
  }

  // 6. Синяя арочная входная дверь с золотым греческим ободком и гербом-молнией (`x=0, y=-51`).
  ctx.fillStyle = lerpColor('#2d8fd4', '#1d4f7a', night * 0.5);
  ctx.strokeStyle = '#ffd942';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-34, -98, 68, 98, [34, 34, 2, 2]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffdf38';
  ctx.beginPath();
  ctx.moveTo(4, -72); ctx.lineTo(-9, -48); ctx.lineTo(0, -48); ctx.lineTo(-7, -26);
  ctx.lineTo(13, -54); ctx.lineTo(4, -54); ctx.closePath();
  ctx.fill();

  // 7. Пушистая облачная кромка у основания стен.
  ctx.fillStyle = wall;
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.2;
  for (const [ox, r] of [[-142, 22], [-102, 20], [-64, 16], [64, 16], [102, 20], [142, 22]]) {
    ctx.beginPath();
    ctx.arc(ox, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Праздник (зима): огоньки, венки, звёздочки и снежинки на облачном домике Радуги Дэш.
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'cloudominium', night);
  ctx.restore();
}

/** Радужный воздушный вихрь-лифт (поднимает земных пони и единорогов к Клаудоминиуму!). */
export function drawRainbowLift(ctx, x, groundY, topY, elapsed, pulse) {
  ctx.save();
  const h = groundY - topY;
  // Мягкий вертикальный столб радужного сияния.
  RAINBOW_COLS.forEach((col, i) => {
    const gx = x - 21 + i * 7;
    const grad = ctx.createLinearGradient(0, groundY, 0, topY);
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.24 + pulse * 0.22 + Math.sin(elapsed * 3.5 + i) * 0.06;
    ctx.fillRect(gx, topY + 20, 7, h - 20);
  });
  // Взлетающие вверх стрелочки-колечки облачков!
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 4; i++) {
    const p = ((elapsed * 0.72 + i * 0.25) % 1);
    const cy = groundY - 22 - p * (h - 50);
    const a = Math.sin(p * Math.PI);
    ctx.globalAlpha = a * (0.68 + pulse * 0.3);
    ctx.beginPath();
    ctx.ellipse(x, cy, 24 - p * 4, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 10, cy + 4); ctx.lineTo(x, cy - 8); ctx.lineTo(x + 10, cy + 4);
    ctx.stroke();
  }
  // Облачная подушка-кнопка внизу!
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#73c6e8';
  ctx.lineWidth = 2.6;
  for (const [ox, oy, r] of [[-22, 0, 14], [0, -6, 18], [22, 0, 14]]) {
    ctx.beginPath(); ctx.arc(x + ox, groundY + oy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Ратуша Понивилля (Town Hall) — культовый 2-ярусный круглый замок-ротонда в центре площади!
 * Часы находятся строго в `(x, y - 250)` -> при `y = 542` это `(8340, 292)`!
 */
export function drawTownHall(ctx, x, y, night, elapsed, clockPulse, season = null) {
  const snowS = safeWeights(season || [0, 1, 0, 0])[3];
  drawSoftShadow(ctx, x, y + 5, 178, 34, 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const cream = lerpColor('#f7edd2', '#8f8ba8', night * 0.52);
  const creamShade = lerpColor('#e3d2ab', '#716e8a', night * 0.52);
  const timber = lerpColor('#8c613b', '#47332b', night * 0.55);
  const roof = lerpColor('#c94a53', '#6b293b', night * 0.58);
  const roofDark = lerpColor('#9e333c', '#4f1c2b', night * 0.58);
  const win = lerpColor('#78d0f5', '#ffe28a', Math.min(1, night * 1.45));
  const gold = '#f5c742';

  // 1. Нижняя широкая ротонда.
  ctx.fillStyle = cream;
  ctx.strokeStyle = timber;
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.roundRect(-156, -158, 312, 158, [14, 14, 2, 2]); ctx.fill(); ctx.stroke();

  // Вертикальные и диагональные фахверковые балки.
  ctx.lineWidth = 4;
  for (const bx of [-120, -74, 74, 120]) {
    ctx.beginPath(); ctx.moveTo(bx, -158); ctx.lineTo(bx, 0); ctx.stroke();
  }
  // Высокие арочные окна первого этажа.
  ctx.fillStyle = win;
  ctx.lineWidth = 2.6;
  for (const wx of [-97, 97]) {
    ctx.beginPath(); ctx.roundRect(wx - 15, -118, 30, 56, [15, 15, 2, 2]); ctx.fill(); ctx.stroke();
  }

  // Нижняя терракотовая юбка-крыша (куполообразная).
  ctx.fillStyle = roof;
  ctx.strokeStyle = roofDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-176, -154); ctx.quadraticCurveTo(-150, -210, -104, -222);
  ctx.lineTo(104, -222); ctx.quadraticCurveTo(150, -210, 176, -154);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Первый деревянный балкон с перилами!
  ctx.fillStyle = timber;
  ctx.beginPath(); ctx.roundRect(-168, -166, 336, 16, 4); ctx.fill();

  // 2. Второй круглый ярус с балкончиком-колоннадой.
  ctx.fillStyle = creamShade;
  ctx.strokeStyle = timber;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-98, -304, 196, 86, [10, 10, 0, 0]); ctx.fill(); ctx.stroke();
  for (const cx of [-82, -52, 52, 82]) {
    ctx.fillStyle = cream;
    ctx.fillRect(cx - 5, -304, 10, 86);
    ctx.strokeRect(cx - 5, -304, 10, 86);
  }
  ctx.fillStyle = timber;
  ctx.fillRect(-108, -228, 216, 12);

  // 3. Верхний знаменитый терракотово-малиновый купол с окнами-люкарнами!
  ctx.fillStyle = roof;
  ctx.strokeStyle = roofDark;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-116, -300);
  ctx.bezierCurveTo(-112, -372, -54, -408, 0, -418);
  ctx.bezierCurveTo(54, -408, 112, -372, 116, -300);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // 2 маленькие башенки-оконца на куполе.
  ctx.fillStyle = win;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.6;
  for (const lx of [-58, 58]) {
    ctx.beginPath(); ctx.roundRect(lx - 11, -346, 22, 30, [11, 11, 2, 2]); ctx.fill(); ctx.stroke();
  }

  // Фонарик-шпиль и развевающиеся флажки на вершине!
  ctx.fillStyle = cream;
  ctx.strokeStyle = timber;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(-18, -448, 36, 34, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.moveTo(-22, -448); ctx.lineTo(0, -482); ctx.lineTo(22, -448); ctx.closePath(); ctx.fill(); ctx.stroke();
  const wave = Math.sin(elapsed * 4.2) * 5;
  ctx.fillStyle = '#ff69a8';
  ctx.beginPath(); ctx.moveTo(0, -482); ctx.quadraticCurveTo(18, -490 + wave, 34, -480); ctx.lineTo(0, -468); ctx.closePath(); ctx.fill();

  // 4. Большие интерактивные золотые ЧАСЫ Ратуши (`0, -250`)!
  const cs = 1 + Math.sin(clockPulse * Math.PI) * 0.16;
  ctx.save();
  ctx.translate(0, -256);
  ctx.scale(cs, cs);
  ctx.fillStyle = '#fffef2';
  ctx.strokeStyle = gold;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#5c3c1e';
  ctx.lineWidth = 3.2;
  const spin = clockPulse * Math.PI * 10;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-0.9 + spin * 0.2) * 16, Math.sin(-0.9 + spin * 0.2) * 16);
  ctx.moveTo(0, 0); ctx.lineTo(Math.cos(elapsed * 0.4 + spin) * 23, Math.sin(elapsed * 0.4 + spin) * 23);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // 5. Центральный портик, розовые парадные двери и белая лестница!
  ctx.fillStyle = lerpColor('#f285b3', '#7a3d5a', night * 0.55);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-42, -124, 84, 114, [42, 42, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -124); ctx.lineTo(0, -10); ctx.stroke();
  // Козырёк с 2 флажками.
  ctx.fillStyle = roof;
  ctx.strokeStyle = roofDark;
  ctx.beginPath(); ctx.moveTo(-64, -124); ctx.lineTo(0, -158); ctx.lineTo(64, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Белые ступеньки.
  ctx.fillStyle = lerpColor('#fffdf8', '#a3a8c7', night * 0.55);
  ctx.strokeStyle = '#b0a899';
  ctx.lineWidth = 2;
  ctx.fillRect(-58, -12, 116, 12); ctx.strokeRect(-58, -12, 116, 12);
  ctx.fillRect(-70, -2, 140, 12); ctx.strokeRect(-70, -2, 140, 12);
  // Зима: снег на верхнем куполе, нижней юбке-крыше, балконах и ступенях (часы и дверь свободны).
  if (snowS > 0.02) {
    drawSeasonRoofSnowCap(ctx, [
      [-96, -330], [-62, -384], [-28, -404], [0, -413], [28, -404], [62, -384], [96, -330],
    ], [
      [56, -346], [28, -368], [0, -376], [-28, -368], [-56, -346],
    ], night, snowS);
    drawSeasonRoofSnowCap(ctx, [
      [-162, -170], [-134, -180], [-104, -218], [-40, -218], [0, -218], [40, -218],
      [104, -218], [134, -180], [162, -170],
    ], [
      [126, -176], [86, -196], [42, -190], [0, -202], [-42, -190], [-86, -196], [-126, -176],
    ], night, snowS);
    drawSeasonSnowStrip(ctx, -168, -170, 336, 6, night, snowS * 0.95, 3);
    drawSeasonSnowStrip(ctx, -108, -232, 216, 5, night, snowS * 0.9, 2.5);
    drawSeasonSnowStrip(ctx, -44, -134, 88, 5, night, snowS * 0.8, 2.5);
    drawSeasonSnowBlob(ctx, -170, 2, 32, 10, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, 170, 2, 30, 9, night, snowS * 0.92);
  }
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'townhall', night);
  ctx.restore();
}

/** Мраморный фонтан на центральной площади Понивилля! */
export function drawTownFountain(ctx, x, y, night, elapsed, pulse) {
  drawSoftShadow(ctx, x, y + 6, 100, 26, 0.32);
  ctx.save();
  ctx.translate(x, y);
  const stone = lerpColor('#f2f5fa', '#8791b0', night * 0.55);
  const rim = lerpColor('#98a5bd', '#4f5770', night * 0.55);
  const water = lerpColor('#66d9ff', '#3a7da6', night * 0.48);

  // Нижняя широкая чаша.
  ctx.fillStyle = stone; ctx.strokeStyle = rim; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.roundRect(-78, -22, 156, 30, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = water;
  ctx.beginPath(); ctx.ellipse(0, -22, 70, 11, 0, 0, Math.PI * 2); ctx.fill();

  // Колонна и верхняя чаша.
  ctx.fillStyle = stone;
  ctx.fillRect(-14, -76, 28, 54); ctx.strokeRect(-14, -76, 28, 54);
  ctx.beginPath(); ctx.ellipse(0, -76, 40, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = water;
  ctx.beginPath(); ctx.ellipse(0, -78, 32, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Танцующие струи воды!
  const boost = 1 + pulse * 0.85;
  ctx.strokeStyle = water;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const topJet = -124 * boost + Math.sin(elapsed * 6) * 5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.quadraticCurveTo(side * 12, topJet, side * 26, -78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 34, -74);
    ctx.quadraticCurveTo(side * 56, -66, side * 52, -24);
    ctx.stroke();
  }
  ctx.restore();
}

/** Полосатая рыночная палатка-шатёр Понивилля! */
export function drawMarketStall(ctx, x, y, colA, colB, night) {
  drawSoftShadow(ctx, x, y + 3, 84, 22, 0.28);
  ctx.save();
  ctx.translate(x, y);
  const wood = lerpColor('#b87c42', '#593d25', night * 0.55);
  const dark = lerpColor('#6e441f', '#362314', night * 0.55);
  ctx.strokeStyle = dark; ctx.lineWidth = 2.6;
  // Стойки и деревянный прилавок.
  ctx.fillStyle = wood;
  ctx.fillRect(-52, -96, 8, 96); ctx.strokeRect(-52, -96, 8, 96);
  ctx.fillRect(44, -96, 8, 96); ctx.strokeRect(44, -96, 8, 96);
  ctx.beginPath(); ctx.roundRect(-58, -42, 116, 42, 5); ctx.fill(); ctx.stroke();
  // Конусная полосатая крыша!
  for (let i = 0; i < 6; i++) {
    const x1 = -66 + i * 22;
    const x2 = x1 + 22;
    ctx.fillStyle = lerpColor(i % 2 === 0 ? colA : colB, '#4a4e6b', night * 0.52);
    ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(x1, -92); ctx.lineTo(x2, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** Чёрный кованый уличный фонарь Понивилля (светится в сумерках и ночью!). */
export function drawStreetLamp(ctx, x, y, night) {
  drawSoftShadow(ctx, x, y + 3, 24, 7, 0.24);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2d3142';
  ctx.fillStyle = '#2d3142';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -138); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-10, -10, 20, 12, 4); ctx.fill();
  // Плафон.
  if (night > 0.15) {
    const glow = ctx.createRadialGradient(0, -152, 4, 0, -152, 54);
    glow.addColorStop(0, `rgba(255, 232, 130, ${(night * 0.65).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(255, 232, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -152, 54, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = night > 0.2 ? '#fff099' : '#d6f0ff';
  ctx.strokeStyle = '#2d3142'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(-11, -166, 22, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2d3142';
  ctx.beginPath(); ctx.moveTo(-15, -166); ctx.lineTo(0, -182); ctx.lineTo(15, -166); ctx.closePath(); ctx.fill();
  if (holidayHooks.active) holidayHooks.lamp(ctx, night, x);
  ctx.restore();
}

/** Праздничная гирлянда-флажки Понивилля! Колышется по ветру (при ветре 0 — как раньше). */
export function drawBunting(ctx, x1, y1, x2, y2, elapsed) {
  ctx.save();
  const cols = ['#ff69a8', '#ffd644', '#66d9ff', '#7ae582', '#b388ff'];
  const mx = (x1 + x2) * 0.5 + windFlagSway(elapsed, (x1 + x2) * 0.5, 0.4) * 6;
  const my = (y1 + y2) * 0.5 + 34 + Math.sin(elapsed * 2.2) * 3 + windFlagSway(elapsed, mx, 1.1) * 4;
  ctx.strokeStyle = 'rgba(110, 82, 68, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  const n = 9;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const fx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const fy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    const tilt = windFlagAngle(elapsed, x1 + i * 41, i * 0.7) * 0.9;
    ctx.fillStyle = cols[i % cols.length];
    ctx.save();
    ctx.translate(fx, fy);
    if (tilt) ctx.rotate(tilt);
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Отрисовка новых интерактивных предметов мира (грибы-батуты, цветы-ксилофоны, плед, шарики, кексики!). */
export function drawInteractiveWorldProp(ctx, prop, pulse, growStage, elapsed, night) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const sx = 1 + Math.sin(pulse * Math.PI) * 0.24;
  const sy = 1 - Math.sin(pulse * Math.PI) * 0.16;

  if (prop.kind === 'bounce_mushroom') {
    ctx.scale(sx, sy);
    ctx.fillStyle = lerpColor('#fff5e0', '#9e97ad', night * 0.5);
    ctx.strokeStyle = '#8c6b58'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-16, -24, 32, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor('#ff4f79', '#8a2b46', night * 0.5);
    ctx.beginPath(); ctx.arc(0, -24, 42, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-18, -36, 7], [2, -48, 8], [20, -34, 6]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (prop.kind === 'bounce_hay') {
    ctx.scale(sx, sy);
    ctx.fillStyle = lerpColor('#f5c94c', '#8c7432', night * 0.55);
    ctx.strokeStyle = '#996d1a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-42, -32, 84, 40, 12); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c43e3e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, -32); ctx.lineTo(-22, 8); ctx.moveTo(22, -32); ctx.lineTo(22, 8); ctx.stroke();
  } else if (prop.kind === 'grow_flower') {
    const sc = 0.55 + (growStage % 4) * 0.34;
    ctx.scale(sc * sx, sc * sy);
    ctx.strokeStyle = '#3da34d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(6, -18, 0, -44); ctx.stroke();
    ctx.fillStyle = '#52c463';
    ctx.beginPath(); ctx.ellipse(-12, -14, 12, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -20, 12, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = prop.color || '#ff77c4';
    ctx.strokeStyle = '#9e3b77'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + elapsed * 0.4;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 14, -48 + Math.sin(a) * 14, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffe047';
    ctx.beginPath(); ctx.arc(0, -48, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (prop.kind === 'music_flower') {
    const hop = Math.sin(pulse * Math.PI) * 12;
    ctx.translate(0, -hop);
    ctx.scale(sx, sy);
    ctx.strokeStyle = '#40b356'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -18); ctx.stroke();
    ctx.fillStyle = prop.color || '#ff595e';
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 9, -22 + Math.sin(a) * 9, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#fff394';
    ctx.beginPath(); ctx.arc(0, -22, 6, 0, Math.PI * 2); ctx.fill();
  } else if (prop.kind === 'picnic_blanket') {
    // Клетчатый розовый плед и корзинка для пикника в Парке пикников!
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff69a8'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(0, 0, 78, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 117, 175, 0.35)';
    for (let ix = -52; ix <= 44; ix += 24) {
      ctx.fillRect(ix, -18, 12, 36);
    }
    // Плетёная корзинка с яблоком!
    ctx.save();
    ctx.translate(-32, -8 - Math.sin(pulse * Math.PI) * 10);
    ctx.fillStyle = '#d99b52'; ctx.strokeStyle = '#7d4f1d'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-20, -12, 40, 22, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -12, 16, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ff4d5e';
    ctx.beginPath(); ctx.arc(-4, -10, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (prop.kind === 'balloon_stand') {
    // Тележка с разноцветными парящими шариками!
    ctx.fillStyle = '#ff9ec9'; ctx.strokeStyle = '#a83b72'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-34, -28, 68, 36, 8); ctx.fill(); ctx.stroke();
    const bCols = ['#ff5983', '#ffd644', '#66d9ff', '#b388ff', '#6be07d'];
    bCols.forEach((col, i) => {
      const bx = -32 + i * 16 + Math.sin(elapsed * 2.5 + i) * 4;
      const by = -98 - (i % 2) * 18 + Math.cos(elapsed * 2.1 + i) * 4 - pulse * 10;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(bx, by + 12); ctx.stroke();
      ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx, by, 12, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  } else if (prop.kind === 'cupcake_stand') {
    // Витрина со сладкими кексиками у Сахарного уголка!
    ctx.scale(sx, sy);
    ctx.fillStyle = '#fff0f7'; ctx.strokeStyle = '#c95691'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-36, -34, 72, 42, 8); ctx.fill(); ctx.stroke();
    for (const cx of [-20, 0, 20]) {
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.roundRect(cx - 7, -46, 14, 12, 3); ctx.fill();
      ctx.fillStyle = cx === 0 ? '#7de8e8' : '#ff77b7';
      ctx.beginPath(); ctx.arc(cx, -48, 9, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(cx, -58, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (prop.kind === 'swing') {
    // Лесные верёвочные качели у домика Флаттершай!
    const ang = Math.sin(elapsed * 2.2) * 0.08 + Math.sin(pulse * Math.PI * 5) * 0.42 * pulse;
    ctx.translate(0, -110);
    ctx.rotate(ang);
    ctx.strokeStyle = '#8c5a34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, 110); ctx.moveTo(22, 0); ctx.lineTo(22, 110); ctx.stroke();
    ctx.fillStyle = '#d99b52'; ctx.strokeStyle = '#6e441f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-30, 106, 60, 12, 4); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
