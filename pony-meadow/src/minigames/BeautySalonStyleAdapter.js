import { DU_HAIR_COLORS, DU_SKINS, DU_EYES } from './DressUpCatalog.js';

// Keep the five original choices, six readable Mane 6 looks and only distinct adaptations
// from the doll catalog. Each option below has its own dedicated silhouette in _face().
const styles = [
  ['hair_long','long','Длинные'], ['hair_bob','bob','Каре'], ['hair_bun','bun','Пучок'],
  ['hair_braid','braid','Одна коса'], ['hair_curls','curls','Мягкие кудри'],
  ['hair_twilight','twilight','Искорка — прямые'], ['hair_pinkie','pinkie','Пинки — пышные кудри'],
  ['hair_dash','dash','Радуга — короткие перья'], ['hair_applejack','applejack','Эпплджек — длинные хвосты'],
  ['hair_rarity','rarity','Рарити — локон набок'], ['hair_flutter','flutter','Флаттершай — волны'],
  ['hair_waves','waves','Волнистое каре'], ['hair_princess','princess','Королевские волосы'],
  ['hair_twintail','twintail','Высокие хвостики'], ['hair_drills','drills','Спиральные локоны'],
  ['hair_pony','pony','Высокий хвост'], ['hair_braids','braids','Две длинные косы'],
  ['hair_sidebraid','sidebraid','Коса через плечо'], ['hair_rapunzel','rapunzel','Очень длинные'],
  ['hair_twobuns','twobuns','Два пучка'], ['hair_halfup','halfup','Полусобранные'],
  ['hair_hime','hime','Химэ — ровная чёлка'], ['hair_pixie','pixie','Короткая пикси'],
];
export const BEAUTY_HAIR_CHOICES = Object.freeze(styles.map(([id]) => id));
export const BEAUTY_HAIR_STYLE = Object.freeze(Object.fromEntries(styles.map(([id, style]) => [id, style])));
export const BEAUTY_HAIR_LABELS = Object.freeze(Object.fromEntries(styles.map(([id,,label]) => [id, label])));
export const BEAUTY_HAIR_MODE = Object.freeze(Object.fromEntries(styles.map(([,style]) => [style, style])));
export const BEAUTY_HAIR_LEGACY = Object.freeze({ long:'hair_long', bob:'hair_bob', bun:'hair_bun', braid:'hair_braid', curls:'hair_curls' });

export const BEAUTY_HAIR_COLORS = Object.freeze([...new Set(DU_HAIR_COLORS.map((color) => color.fill.toLowerCase()))]);
export const BEAUTY_HAIR_COLOR_DATA = Object.freeze(Object.fromEntries(DU_HAIR_COLORS.map((color) => [color.fill.toLowerCase(), color])));
export const BEAUTY_TONE_COLORS = Object.freeze([...new Set(DU_SKINS.map((skin) => skin.fill.toLowerCase()))]);
export const BEAUTY_TONE_COLOR_DATA = Object.freeze(Object.fromEntries(DU_SKINS.map((skin) => [skin.fill.toLowerCase(), skin])));

const makeupColors = [
  ...BEAUTY_HAIR_COLORS, ...DU_EYES, ...BEAUTY_TONE_COLORS,
  '#ffffff', '#fff8f0', '#f4c462', '#dfe3ea', '#f4b6c8', '#9ad6f4', '#b38be6', '#7ed9b4',
  '#e95c78', '#e8738c', '#d64f73', '#f7786a', '#ee8ab4', '#b28ae0', '#f5a25d', '#86cdb4',
];
export const BEAUTY_FULL_PALETTE = Object.freeze([...new Set(makeupColors.map((c) => c.toLowerCase()))]);
export const BEAUTY_EYE_COLORS = Object.freeze([...new Set(DU_EYES.map((c) => c.toLowerCase()))]);
