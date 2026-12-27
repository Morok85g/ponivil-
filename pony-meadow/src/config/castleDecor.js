// Каталог отделки замка (Этап 2a). Только данные, без отрисовки.
const CastleDecorImpl = (() => {
  const CASTLE_ZONES = [
    { id: 'walls', name: 'Стены', supportsColor: true },
    { id: 'floor', name: 'Пол', supportsColor: true },
    { id: 'ceiling', name: 'Потолок/свод', supportsColor: true },
    { id: 'windows', name: 'Окна/витражи', supportsColor: true },
    { id: 'lighting', name: 'Освещение', supportsColor: true },
    { id: 'wallDecor', name: 'Настенный декор', supportsColor: true },
  ];

  const CASTLE_FASONS = {
    walls: [
      { id: 'stone_medieval', name: 'Средневековый камень', texture: 'stone', tone: 'medieval' },
      { id: 'wood_panels', name: 'Деревянные панели', texture: 'wood', tone: 'warm' },
      { id: 'brick', name: 'Кирпич', texture: 'brick', tone: 'red' },
    ],
    floor: [
      { id: 'perspective_stone', name: 'Каменная плитка (перспектива)', texture: 'stone', tone: 'medieval' },
      { id: 'parquet', name: 'Паркет', texture: 'wood', tone: 'warm' },
      { id: 'marble', name: 'Мрамор', texture: 'marble', tone: 'light' },
    ],
    ceiling: [
      { id: 'vault_dark', name: 'Тёмный свод', texture: 'stone', tone: 'dark' },
      { id: 'wood_beams', name: 'Деревянные балки', texture: 'wood', tone: 'warm' },
      { id: 'painted', name: 'Роспись', texture: 'paint', tone: 'bright' },
    ],
    windows: [
      { id: 'stained_glass', name: 'Витраж', texture: 'glass', tone: 'colorful' },
      { id: 'plain_glass', name: 'Простое стекло', texture: 'glass', tone: 'clear' },
      { id: 'shutters', name: 'Ставни', texture: 'wood', tone: 'warm' },
    ],
    lighting: [
      { id: 'torches_chandelier', name: 'Факелы + люстра', texture: 'fire', tone: 'warm' },
      { id: 'candles', name: 'Свечи', texture: 'fire', tone: 'soft' },
      { id: 'crystal', name: 'Хрусталь', texture: 'crystal', tone: 'bright' },
    ],
    wallDecor: [
      { id: 'banners_armor', name: 'Знамёна и доспехи', texture: 'fabric', tone: 'medieval' },
      { id: 'tapestries', name: 'Гобелены', texture: 'fabric', tone: 'rich' },
      { id: 'paintings', name: 'Картины', texture: 'art', tone: 'classic' },
    ],
  };

  const CASTLE_PALETTES = {
    mane6: ['#6b5ca5', '#f472b6', '#60a5fa', '#fbbf24', '#34d399', '#f87171'],
    neutral: ['#9ca3af', '#d1d5db', '#4b5563', '#1f2937'],
    royal: ['#b45309', '#7f1d1d', '#1e293b', '#fbbf24'],
  };

  const MEDIEVAL_DEFAULT = {
    walls: { fason: 'stone_medieval', color: '#7f1d1d' },
    floor: { fason: 'perspective_stone', color: '#8a6c54' },
    ceiling: { fason: 'vault_dark', color: '#3f3859' },
    windows: { fason: 'stained_glass', color: '#b45309' },
    lighting: { fason: 'torches_chandelier', color: '#fbbf24' },
    wallDecor: { fason: 'banners_armor', color: '#7f1d1d' },
  };

  const CASTLE_PRESETS = {
    knight_hall: { name: 'Рыцарский зал', zones: MEDIEVAL_DEFAULT },
    pink_bedroom: {
      name: 'Розовая спальня',
      zones: {
        walls: { fason: 'wood_panels', color: '#f472b6' },
        floor: { fason: 'parquet', color: '#fbcfe8' },
        ceiling: { fason: 'painted', color: '#fce7f3' },
        windows: { fason: 'plain_glass', color: '#f9a8d4' },
        lighting: { fason: 'candles', color: '#fbbf24' },
        wallDecor: { fason: 'paintings', color: '#ec4899' },
      },
    },
    starry_night: {
      name: 'Звёздная ночь',
      zones: {
        walls: { fason: 'stone_medieval', color: '#1e293b' },
        floor: { fason: 'marble', color: '#334155' },
        ceiling: { fason: 'vault_dark', color: '#0f172a' },
        windows: { fason: 'stained_glass', color: '#60a5fa' },
        lighting: { fason: 'crystal', color: '#93c5fd' },
        wallDecor: { fason: 'tapestries', color: '#4338ca' },
      },
    },
    garden: {
      name: 'Сад',
      zones: {
        walls: { fason: 'brick', color: '#86efac' },
        floor: { fason: 'perspective_stone', color: '#bbf7d0' },
        ceiling: { fason: 'wood_beams', color: '#dcfce7' },
        windows: { fason: 'plain_glass', color: '#86efac' },
        lighting: { fason: 'candles', color: '#fde68a' },
        wallDecor: { fason: 'paintings', color: '#22c55e' },
      },
    },
    royal: {
      name: 'Королевский',
      zones: {
        walls: { fason: 'stone_medieval', color: '#7f1d1d' },
        floor: { fason: 'marble', color: '#fbbf24' },
        ceiling: { fason: 'vault_dark', color: '#1e293b' },
        windows: { fason: 'stained_glass', color: '#b45309' },
        lighting: { fason: 'crystal', color: '#fbbf24' },
        wallDecor: { fason: 'banners_armor', color: '#7f1d1d' },
      },
    },
  };

  const DEFAULT_PRESET_ID = 'knight_hall';

  function getZone(id) {
    return CASTLE_ZONES.find((z) => z.id === id) || null;
  }
  function getFason(zoneId, fasonId) {
    const list = CASTLE_FASONS[zoneId] || [];
    return list.find((f) => f.id === fasonId) || null;
  }
  function getPalette(name) {
    return CASTLE_PALETTES[name] || null;
  }
  function getPreset(id) {
    return CASTLE_PRESETS[id] || null;
  }

  return {
    CASTLE_ZONES,
    CASTLE_FASONS,
    CASTLE_PALETTES,
    CASTLE_PRESETS,
    DEFAULT_PRESET_ID,
    DEFAULT: MEDIEVAL_DEFAULT,
    getZone,
    getFason,
    getPalette,
    getPreset,
  };
})();

export const CASTLE_ZONES = CastleDecorImpl.CASTLE_ZONES;
export const CASTLE_FASONS = CastleDecorImpl.CASTLE_FASONS;
export const CASTLE_PALETTES = CastleDecorImpl.CASTLE_PALETTES;
export const CASTLE_PRESETS = CastleDecorImpl.CASTLE_PRESETS;
export const DEFAULT_PRESET_ID = CastleDecorImpl.DEFAULT_PRESET_ID;
export const DEFAULT_CASTLE_DECOR = CastleDecorImpl.DEFAULT;
export const getCastleZone = CastleDecorImpl.getZone;
export const getCastleFason = CastleDecorImpl.getFason;
export const getCastlePalette = CastleDecorImpl.getPalette;
export const getCastlePreset = CastleDecorImpl.getPreset;
