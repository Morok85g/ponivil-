/**
 * Мягкие тени для всего основного мира.
 *
 * Единое направление света для всей сцены: солнце и луна светят сверху-слева,
 * поэтому тени ложатся чуть правее предмета. Все тени рисуются одним заранее
 * закешированным спрайтом-градиентом (radial gradient создаётся один раз),
 * а в кадре выполняется только drawImage — быстро и без «чёрных пятен».
 *
 * Ночью тени слабее и мягче: сила умножается на коэффициент от времени суток.
 */

let shadowSprite = null;
let sceneNight = 0;

/** Обновляет ночной коэффициент сцены (0 = день, 1 = ночь). */
export function setSceneNight(night) {
  sceneNight = Math.max(0, Math.min(1, night || 0));
}

export function getSceneNight() {
  return sceneNight;
}

/** Общий дневной коэффициент: делает тени заметнее, но без чёрных пятен. */
const DAY_GAIN = 1.5;

/** Сила тени с учётом времени суток: ночью слабее. */
export function shadowStrength(strength = 1) {
  if (typeof strength !== 'number' || !Number.isFinite(strength)) strength = 1;
  if (strength <= 0) return 0;
  return Math.min(0.85, strength * DAY_GAIN) * (1 - sceneNight * 0.45);
}

/** Один закешированный спрайт мягкой тени (128×128, круглая, растягивается в эллипс). */
function getShadowSprite() {
  if (shadowSprite) return shadowSprite;
  if (typeof document === 'undefined') return null;
  const size = 128;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const c = cv.getContext('2d');
  if (!c) return null;
  const r = size / 2;
  const grad = c.createRadialGradient(r, r, r * 0.04, r, r, r);
  grad.addColorStop(0, 'rgba(24, 42, 36, 0.92)');
  grad.addColorStop(0.45, 'rgba(24, 42, 36, 0.74)');
  grad.addColorStop(0.78, 'rgba(26, 46, 38, 0.32)');
  grad.addColorStop(1, 'rgba(26, 46, 38, 0)');
  c.fillStyle = grad;
  c.fillRect(0, 0, size, size);
  shadowSprite = cv;
  return cv;
}

/**
 * Рисует мягкую тень-эллипс на земле.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x точка опоры предмета по X
 * @param {number} y точка опоры предмета по Y (уровень земли)
 * @param {number} rx полуось тени по X
 * @param {number} ry полуось тени по Y
 * @param {number} strength сила тени (0..1), до поправки на ночь
 * @param {number} [shift] насколько тень сдвинута вправо от источника света
 */
export function drawSoftShadow(ctx, x, y, rx, ry, strength = 0.32, shift = 0) {
  if (!(rx > 0.6) || !(ry > 0.4)) return;
  const alpha = shadowStrength(strength);
  if (alpha <= 0.012) return;
  const sprite = getShadowSprite();
  if (!sprite) return;
  const dx = shift || rx * 0.2;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite, x - rx + dx, y - ry, rx * 2, ry * 2);
  ctx.restore();
}
