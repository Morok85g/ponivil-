/**
 * Сезоны мира: весна → лето (дефолт) → осень → зима.
 * Чистые данные и помощники смешивания цветов; состояние сезона живёт в WorldRenderer.
 * Все цвета — HEX; смешивание весов даёт плавный переход без мигания.
 */
import { hexToRgb } from '../render/colorUtils.js';

export const SEASON_KEYS = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_LABELS = { spring: 'Весна', summer: 'Лето', autumn: 'Осень', winter: 'Зима' };

export const SEASON_CHIPS = {
  spring: { bg: '#ffe3f0', fg: '#a83a6b' },
  summer: { bg: '#dcf5c8', fg: '#2f6b23' },
  autumn: { bg: '#ffe9cc', fg: '#9a5320' },
  winter: { bg: '#e2f1ff', fg: '#2f5f8f' },
};

/** Сезонная база для газона/холмов (day-цвета; лето = null → берём палитру суток как есть). */
export const GROUND_SEASONS = [
  {
    grassTop: '#93e066', grassMid: '#7bd24f', grassDeep: '#5fbb3c', grassPatch: '#b1f089',
    hillFar: '#8ccf95', hillMid: '#7fcb7d', hillNear: '#95dd6e',
  },
  null,
  {
    grassTop: '#c9b45a', grassMid: '#b39a45', grassDeep: '#8f7a34', grassPatch: '#dcc56d',
    hillFar: '#c2a35e', hillMid: '#b08e4a', hillNear: '#c9ad5c',
  },
  {
    grassTop: '#e8eff5', grassMid: '#cfdce8', grassDeep: '#a9bfd2', grassPatch: '#f5faff',
    hillFar: '#dbe8f4', hillMid: '#c4d7e8', hillNear: '#d2e3f1',
  },
];

/** Лиственные деревья: разные оттенки по вариантам (v = 0..3). Лето — исходные цвета кода. */
export const DECID_SPRING = [
  { leaf: '#8fe062', dark: '#57a840', light: '#c2f59a' },
  { leaf: '#9ee86e', dark: '#61b248', light: '#cdf7a8' },
  { leaf: '#84d75c', dark: '#4f9e3a', light: '#b4ef8c' },
];
export const DECID_AUTUMN = [
  { leaf: '#f0b63c', dark: '#b07a20', light: '#ffd76a' },
  { leaf: '#e98a3a', dark: '#a95622', light: '#f7b05a' },
  { leaf: '#dd6240', dark: '#963526', light: '#f08a62' },
  { leaf: '#f2d24e', dark: '#b58e2c', light: '#f9e37a' },
];
export const DECID_WINTER = { leaf: '#9a7b4f', dark: '#6b5338' };

/** Сакура: весна — бело-розовые облачка, лето — текущая розовая, осень — тёплая, зима — ветки. */
export const SAKURA_SPRING = { dark: '#dc7fb2', leaf: '#ffc6e4', light: '#fff2fa' };
export const SAKURA_AUTUMN = [
  { dark: '#a9482f', leaf: '#e2763f', light: '#f6b05a' },
  { dark: '#a53a4a', leaf: '#e05a63', light: '#f79a8f' },
  { dark: '#9c4a22', leaf: '#e39a33', light: '#f7cb6a' },
];
export const SAKURA_WINTER = { dark: '#8a6472', leaf: '#c99aa8', light: '#dcc2cb' };

/** Яблоня: весна — цветы вместо яблок, осень — золото с яблоками, зима — ветки в снегу. */
export const APPLE_SPRING = { dark: '#4a9b3d', leaf: '#7fd45a', light: '#a8e87c' };
export const APPLE_AUTUMN = [
  { dark: '#b07a20', leaf: '#e8a83a', light: '#f4cf6a' },
  { dark: '#a95622', leaf: '#e08a3a', light: '#f2b366' },
  { dark: '#963526', leaf: '#d9643f', light: '#ee9a6e' },
];
export const APPLE_WINTER = { dark: '#75593c', leaf: '#a8845a', light: '#c2a37e' };

/** Цветочные кусты. */
export const BUSH_SPRING = { dark: '#3f9a4d', leaf: '#68cd60', light: '#97e47c' };
export const BUSH_AUTUMN = [
  { dark: '#9a6b24', leaf: '#d9a13a', light: '#f0c765' },
  { dark: '#8f4a22', leaf: '#cf7a3a', light: '#eaa364' },
  { dark: '#8c3428', leaf: '#c95b3c', light: '#e6876a' },
];
export const BUSH_WINTER = { dark: '#6b5f52', leaf: '#8f8173', light: '#b0a496' };

/** Параметры кешированного тайла земли по сезону (лето = null → прежний код). */
export const TILE_SEASONS = [
  {
    blades: ['#4ea63a', '#6fc44c', '#9ae26a'], bladeCount: 100, clover: 12, flowers: 24, leaves: 0, snow: 0,
    flowerPal: ['#ffd6e8', '#ffffff', '#ffb3d1', '#fff3b0', '#e1bee7', '#ff9ec7'],
  },
  null,
  {
    blades: ['#8a6f2e', '#b39540', '#d8bf62'], bladeCount: 64, clover: 5, flowers: 7, leaves: 16, snow: 0,
    flowerPal: ['#f2e2a0', '#ffffff', '#f0c27a', '#e8d9b0', '#e0b45a', '#f5e8c0'],
  },
  {
    blades: ['#8fa3b5', '#b9cbd9', '#eef5fb'], bladeCount: 34, clover: 0, flowers: 0, leaves: 0, snow: 12,
    flowerPal: [],
  },
];

/** Собирает HEX из каналов RGB (чтобы готовые цвета понимали lerpColor/hexToRgb). */
function seasonHex(r, g, b) {
  const to2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

/** Разбор HEX или rgb(...) в [r, g, b]. */
function parseRgbColor(color) {
  if (typeof color !== 'string') return [0, 0, 0];
  if (color.charAt(0) === '#') return hexToRgb(color);
  const m = color.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}

/** Нормализует веса сезонов [весна, лето, осень, зима]; при сбое — лето. */
export function safeWeights(weights) {
  if (!Array.isArray(weights) || weights.length !== 4) return [0, 1, 0, 0];
  const out = [0, 0, 0, 0];
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const v = Number.isFinite(weights[i]) ? Math.max(0, weights[i]) : 0;
    out[i] = v;
    sum += v;
  }
  if (sum <= 0.0001) return [0, 1, 0, 0];
  for (let i = 0; i < 4; i++) out[i] /= sum;
  return out;
}

/** Смешивает 4 сезонных цвета [весна, лето, осень, зима] по весам. При полном весе отдаёт исходную строку. */
export function mixSeason(weights, cols) {
  const w = safeWeights(weights);
  for (let i = 0; i < 4; i++) if (w[i] >= 0.999) return cols[i];
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < 4; i++) {
    if (w[i] <= 0.0001) continue;
    const rgb = parseRgbColor(cols[i]);
    r += rgb[0] * w[i];
    g += rgb[1] * w[i];
    b += rgb[2] * w[i];
  }
  return seasonHex(r, g, b);
}

/**
 * Сезонная поправка к палитре суток: меняет оттенок травы/холмов, сохраняя яркость времени суток.
 * При полном весе лета возвращает исходную палитру без изменений.
 */
export function seasonGroundPalette(pal, weights, dayPal) {
  try {
    const w = safeWeights(weights);
    if (w[1] >= 0.999) return pal;
    const out = { ...pal };
    const keys = ['grassTop', 'grassMid', 'grassDeep', 'grassPatch', 'hillFar', 'hillMid', 'hillNear'];
    for (const key of keys) {
      const base = pal[key];
      const day = dayPal && dayPal[key];
      if (typeof base !== 'string' || typeof day !== 'string') continue;
      const [br, bg, bb] = parseRgbColor(day);
      const [r, g, b] = parseRgbColor(base);
      const refLum = Math.max(1, 0.299 * br + 0.587 * bg + 0.114 * bb);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const k = Math.max(0.16, Math.min(1.25, lum / refLum));
      let tr = 0, tg = 0, tb = 0;
      for (let s = 0; s < 4; s++) {
        const ws = w[s];
        if (ws <= 0.0001) continue;
        if (s === 1) {
          tr += r * ws; tg += g * ws; tb += b * ws;
          continue;
        }
        const sc = GROUND_SEASONS[s] && GROUND_SEASONS[s][key];
        if (!sc) {
          tr += r * ws; tg += g * ws; tb += b * ws;
          continue;
        }
        const [sr, sg, sb] = parseRgbColor(sc);
        tr += Math.min(255, sr * k) * ws;
        tg += Math.min(255, sg * k) * ws;
        tb += Math.min(255, sb * k) * ws;
      }
      out[key] = seasonHex(tr, tg, tb);
    }
    return out;
  } catch (err) {
    return pal;
  }
}
