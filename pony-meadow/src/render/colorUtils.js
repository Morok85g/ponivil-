/**
 * Вспомогательные функции работы с цветом и плавного смешивания палитр времени суток.
 */

const _hexCache = new Map();

/** Разбирает #rrggbb в [r, g, b]. */
export function hexToRgb(hex) {
  let cached = _hexCache.get(hex);
  if (cached) return cached;
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  cached = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  _hexCache.set(hex, cached);
  return cached;
}

/** Плавная линейная интерполяция двух HEX-цветов. */
export function lerpColor(hexA, hexB, t) {
  const k = Math.max(0, Math.min(1, t));
  if (k <= 0.001) return hexA;
  if (k >= 0.999) return hexB;
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r},${g},${bl})`;
}

/** Возвращает rgba-строку из HEX-цвета и прозрачности. */
export function hexAlpha(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

/** Линейная интерполяция чисел. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Плавная кривая smoothstep. */
export function smoothstep(t) {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

/** Смешивает два объекта-палитры (цвета-строки и числа). */
export function blendPalette(palA, palB, t) {
  const out = {};
  for (const key of Object.keys(palA)) {
    const va = palA[key];
    const vb = palB[key];
    if (typeof va === 'number' && typeof vb === 'number') {
      out[key] = lerp(va, vb, t);
    } else if (typeof va === 'string' && va.startsWith('#')) {
      out[key] = lerpColor(va, vb, t);
    } else {
      out[key] = t < 0.5 ? va : vb;
    }
  }
  return out;
}
