import { animTime, reducedMotion } from '../core/Motion.js';
import { WIND_LIMITS } from '../config/wind.js';

/**
 * Общее визуальное состояние ветра для мира (этап 3b): деревья, кусты, трава, флажки, гирлянды.
 * Мир рисуется без кэша статики, поэтому наклон/волна считаются аналитически в момент отрисовки:
 * без аллокаций, без Math.random, детерминированно по времени и координате x.
 * Все имена верхнего уровня уникальны (check-globals 0 дублей).
 */

const windScene = { amt: 0, dirSm: 1, strength: 0, active: 0 };

/** Обновляет визуальное состояние ветра (вызывается из WorldRenderer._updateWind каждый кадр). */
export function setWindScene(amt, dirSm, strength) {
  windScene.amt = Math.max(0, Math.min(1, Number(amt) || 0));
  windScene.dirSm = Number(dirSm) < 0 ? -1 : 1;
  windScene.strength = Math.max(0, Math.min(3, Math.round(Number(strength) || 0)));
  // При «уменьшить движение» ветер не гнёт мир (доступность), как и раньше для травы/облаков.
  windScene.active = windScene.amt > 0.01 && !reducedMotion() ? 1 : 0;
}

export function getWindScene() {
  return windScene;
}

/**
 * Наклон дерева/куста вокруг основания (рад). Направление — по ветру (dirSm).
 * Сила 0 → 0; 1 → лёгкое покачивание; 2 → заметный наклон; 3 → сильный наклон с волной.
 */
export function windTreeBend(x, phase = 0, scale = 1) {
  if (!windScene.active) return 0;
  const amt = windScene.amt;
  const t = animTime();
  const push = windScene.dirSm * Math.pow(amt, 1.45) * WIND_LIMITS.treeLean * scale;
  const w1 = Math.sin(t * (1.7 + windScene.strength * 0.5) + x * 0.011 + phase);
  const w2 = Math.sin(t * (3.1 + windScene.strength * 0.8) + x * 0.027 + phase * 1.7);
  const gust = 1 + (w1 * 0.45 + w2 * 0.25) * (0.35 + 0.65 * amt);
  return push * gust;
}

/** Дополнительная «волна» кроны/листвы по ветру (рад), для кроны поверх наклона ствола. */
export function windCrownWave(x, phase = 0, scale = 1) {
  if (!windScene.active) return 0;
  const amt = windScene.amt;
  const t = animTime();
  const ripple = Math.sin(t * (2.6 + windScene.strength * 0.7) + x * 0.02 + phase);
  return windScene.dirSm * amt * WIND_LIMITS.crownWave * scale * (0.55 + ripple * 0.45);
}

/** Угол полотнища флажка/флажка гирлянды по ветру (рад); 0 при ветре 0. */
export function windFlagAngle(time, x, phase = 0) {
  if (!windScene.active) return 0;
  const amt = windScene.amt;
  const flutter = 0.55 + 0.45 * Math.sin(time * (3.4 + windScene.strength) + x * 0.03 + phase);
  return windScene.dirSm * amt * WIND_LIMITS.flagLean * (0.4 + 0.6 * flutter);
}

/** Безразмерный снос флажка -1..1 (для сдвига вершин/подвесок); 0 при ветре 0. */
export function windFlagSway(time, x, phase = 0) {
  if (!windScene.active) return 0;
  return windFlagAngle(time, x, phase) / WIND_LIMITS.flagLean;
}

/** Снос травинки/цветка в px по ветру (поверх обычного покачивания); 0 при ветре 0. */
export function windGrassLean(x, phase = 0) {
  if (!windScene.active) return 0;
  const amt = windScene.amt;
  const t = animTime();
  const gust = 0.7 + 0.3 * Math.sin(t * (1.9 + windScene.strength * 0.5) + x * 0.015 + phase * 1.3);
  return windScene.dirSm * amt * WIND_LIMITS.grassWindLean * gust;
}
