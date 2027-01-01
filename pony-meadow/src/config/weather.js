/**
 * Погода мира (этап 1 — база): ясно / пасмурно / дождь / снег.
 * Чистые данные и помощники; состояние погоды живёт в WorldRenderer + actionsState (main.js).
 * Все имена с префиксом WEATHER_/weather/nextWeightInCycle/... уникальны (check-globals 0 дублей).
 */

export const WEATHER_KEYS = ['clear', 'cloudy', 'rain', 'snow'];

export const WEATHER_LABELS = {
  clear: 'Ясно',
  cloudy: 'Пасмурно',
  rain: 'Дождь',
  snow: 'Снег',
};

/** Цвета чипа в меню «Действия» (в стиле HUD, без эмодзи). */
export const WEATHER_CHIPS = {
  clear: { bg: '#e6f7ff', fg: '#2f6f8f' },
  cloudy: { bg: '#eceff4', fg: '#55607a' },
  rain: { bg: '#e2ecff', fg: '#2f5fa8' },
  snow: { bg: '#eef8ff', fg: '#2f6f8f' },
};

/** Множитель приглушения неба/палитры (0 = без изменений, 0.15 = 0.85 яркости; не чёрный). */
export const WEATHER_DIM = {
  clear: 0,
  cloudy: 0.10,
  rain: 0.30,
  snow: 0.10,
};

/** Лимиты частиц и параметры перехода (этап 1). */
export const WEATHER_LIMITS = {
  rainMin: 60,
  rainMax: 200,
  rainCount: 170,
  rainSpeedMin: 400,
  rainSpeedMax: 700,
  rainLenMin: 8,
  rainLenMax: 16,
  rainSlantMin: 10,
  rainSlantMax: 25,
  snowMin: 40,
  snowMax: 140,
  snowCount: 120,
  snowSpeedMin: 40,
  snowSpeedMax: 120,
  snowSizeMin: 2,
  snowSizeMax: 5,
  transitionSec: 1.0,
  poolMax: 200,
};

/** Осадки по сезону: зима — снег, остальные сезоны — дождь. */
export function weatherForSeason(seasonKey) {
  return seasonKey === 'winter' ? 'snow' : 'rain';
}

/** Следующее состояние в UI-цикле: clear → cloudy → осадки(сезон) → clear. */
export function nextWeatherInCycle(current, seasonKey) {
  if (current === 'clear') return 'cloudy';
  if (current === 'cloudy') return weatherForSeason(seasonKey);
  return 'clear';
}

/** Коррекция при смене сезона: дождь ↔ снег; clear/cloudy не меняются. */
export function adjustWeatherForSeason(weather, seasonKey) {
  const winter = seasonKey === 'winter';
  if (weather === 'rain' && winter) return 'snow';
  if (weather === 'snow' && !winter) return 'rain';
  return WEATHER_KEYS.includes(weather) ? weather : 'clear';
}
