import { WEATHER_COVER_LIMITS } from '../config/weatherCover.js';

/**
 * Мультяшный зонтик-атрибут (не костюм): купол + ручка/спица.
 * Дождь — яркая расцветка; снег — зимний бело-голубой вариант.
 * Рисуется в мировых координатах пони, чтобы следовать за прыжком/полётом и
 * не зависеть от слоёв головы/костюма. Все пути — базовые Canvas-команды.
 */

export const UMBRELLA_RAIN_PALETTES = Object.freeze([
  Object.freeze({ color: '#ff7eb8', color2: '#fff3c4' }),
  Object.freeze({ color: '#66d9ff', color2: '#ffffff' }),
  Object.freeze({ color: '#ffd644', color2: '#ff9ec9' }),
  Object.freeze({ color: '#9b8cff', color2: '#d8f4ff' }),
  Object.freeze({ color: '#7ae582', color2: '#fff3a8' }),
  Object.freeze({ color: '#ff9a62', color2: '#fff2dc' }),
]);

export const UMBRELLA_SNOW_PALETTE = Object.freeze({ color: '#f8fdff', color2: '#9edcff' });
const UMBRELLA_SNOW_DOTS = Object.freeze([[14, -18, 2.2], [22, -9, 1.8], [-21, -13, 2.0]]);

/** Детерминированная палитра по seed 0..1 и стилю погоды. */
export function pickUmbrellaPalette(seed, style) {
  if (style === 'snow') return UMBRELLA_SNOW_PALETTE;
  const list = UMBRELLA_RAIN_PALETTES;
  const v = Math.max(0, Math.min(0.999999, Number(seed) || 0));
  return list[Math.floor(v * list.length)];
}

/** Купол: локальное начало — нижняя точка купола (0,0), вершина выше по -Y. */
function drawUmbrellaCanopy(ctx, style, color, color2) {
  const snow = style === 'snow';
  const outline = snow ? '#5b86a6' : '#5a4166';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = color;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.quadraticCurveTo(-27, -30, 0, -34);
  ctx.quadraticCurveTo(27, -30, 32, 0);
  ctx.quadraticCurveTo(24, 7, 16, 0);
  ctx.quadraticCurveTo(8, 7, 0, 0);
  ctx.quadraticCurveTo(-8, 7, -16, 0);
  ctx.quadraticCurveTo(-24, 7, -32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Спицы купола.
  ctx.strokeStyle = snow ? '#9edcff' : color2;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-16, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(16, 0);
  ctx.stroke();

  // Верхняя ручка-наконечник.
  ctx.fillStyle = color2;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -36, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (snow) {
    // Зимний вариант: снежная шапка и снежинки-точки на куполе.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-8, -27, 11, 4.2, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color2;
    for (let i = 0; i < UMBRELLA_SNOW_DOTS.length; i++) {
      const d = UMBRELLA_SNOW_DOTS[i];
      ctx.beginPath();
      ctx.arc(d[0], d[1], d[2], 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Дождевой вариант: мягкий блик на куполе.
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.ellipse(-11, -21, 9, 3.8, -0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Зонтик в «руке» пони: x,y — точка хвата в мире, scale — глубина пони,
 * facing — ±1, tilt — локальный наклон по ветру, style — 'rain'|'snow'.
 */
export function drawWeatherUmbrella(ctx, x, y, scale, facing, tilt, style, color, color2, alpha = 1) {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const f = facing < 0 ? -1 : 1;
  const t = Number.isFinite(tilt) ? tilt : 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(f * s, s);
  ctx.rotate(t);
  // Ручка с крючком внизу и спица вверх.
  ctx.strokeStyle = '#6a4a3e';
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.quadraticCurveTo(0, 10, 3.5, 2);
  ctx.quadraticCurveTo(4.5, -4, 0, -9);
  ctx.lineTo(0, -WEATHER_COVER_LIMITS.umbrellaLength);
  ctx.stroke();
  ctx.translate(0, -WEATHER_COVER_LIMITS.umbrellaLength);
  drawUmbrellaCanopy(ctx, style, color, color2);
  ctx.restore();
}

/** Короткий полёт вырванного зонтика: только купол + обломок спицы, с затуханием. */
export function drawTornUmbrella(ctx, x, y, scale, rotation, style, color, color2, alpha = 1) {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.rotate(Number.isFinite(rotation) ? rotation : 0);
  ctx.scale(s, s);
  ctx.strokeStyle = '#6a4a3e';
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 12);
  ctx.stroke();
  drawUmbrellaCanopy(ctx, style, color, color2);
  ctx.restore();
}
