/**
 * Ветер мира (этап 2 — база): сила 0..3 (нет/слабый/средний/сильный) и направление -1/1 (влево/вправо).
 * Чистые данные и помощники; состояние ветра живёт в WorldRenderer + actionsState (main.js).
 * Все имена с префиксом WIND_ или wind, а также nextWindStrengthInCycle/toggleWindDir уникальны (check-globals 0 дублей).
 */

/** Силы ветра по кругу UI: нет → слабый → средний → сильный. */
export const WIND_STRENGTHS = [0, 1, 2, 3];

export const WIND_LABELS = {
  0: 'Нет',
  1: 'Слабый',
  2: 'Средний',
  3: 'Сильный',
};

/** Цвета чипа в меню «Действия» (в стиле HUD, без эмодзи). */
export const WIND_CHIPS = {
  0: { bg: '#eceff4', fg: '#55607a' },
  1: { bg: '#e4f6ee', fg: '#2f7f62' },
  2: { bg: '#e2f2ff', fg: '#2f5fa8' },
  3: { bg: '#e9e6ff', fg: '#4b3fa8' },
};

/** Направление ветра: -1 влево, 1 вправо. */
export const WIND_DIRS = {
  left: -1,
  right: 1,
};

/** Лимиты и амплитуды влияния (сила 3 = сильный, амплитуда 1). */
export const WIND_LIMITS = {
  strengthMax: 3,
  transitionRate: 4.0, // скорость сглаживания (1/с), ~0.6–1.0 с до цели
  rainTilt: 0.75, // доп. наклон капель при сильном ветре, рад (~43°)
  fallBoost: 0.12, // ускорение падения при сильном ветре
  snowPush: 120, // горизонтальная скорость снега при сильном ветре, px/с
  snowPhaseBoost: 0.6, // ускорение покачивания снега
  snowSwayShrink: 0.35, // ослабление собственного покачивания при ветре
  swirlDrift: 4.5, // доп. дрейф облаков-завитков
  highDrift: 13.0, // доп. дрейф высоких перистых облаков
  bankDrift: 10.0, // доп. дрейф гряды облаков у горизонта
  rainDrift: 6.0, // доп. дрейф тёмных туч при дожде
  grassLean: 5.5, // постоянный наклон передней травы, px
  grassFreqBoost: 0.35, // прибавка частоты волны травы
  grassAmpBoost: 0.25, // прибавка амплитуды волны травы
  // Этап 3b: реакция мира на ветер (деревья, кусты, флажки, трава, листья).
  treeLean: 0.17, // наклон дерева/куста при ветре 3, рад (~10°)
  crownWave: 0.05, // доп. волна кроны/листвы, рад
  flagLean: 0.55, // угол полотнища флажка при ветре 3, рад
  flagShift: 7.0, // снос полотнища/гирлянды при ветре 3, px
  grassWindLean: 15.0, // снос травинки по ветру при ветре 3, px
  grassWindAmp: 1.9, // усиление обычной волны травы на ветру
  leafCount: 16, // одновременно летящих листьев/лепестков (лимит 8–20)
  leafMinStrength: 2, // листья летят только при среднем/сильном ветре
  leafSpeed: 95, // базовая скорость полёта листьев по ветру, px/с
  leafFall: 16, // лёгкое опускание листьев, px/с
};

/** Ограничение силы ветра 0..3. */
export function clampWindStrength(value) {
  const n = Math.round(Number(value) || 0);
  return Math.max(0, Math.min(WIND_LIMITS.strengthMax, n));
}

/** Ограничение направления ветра: только -1 или 1. */
export function clampWindDir(value) {
  return Number(value) < 0 ? -1 : 1;
}

/** Следующая сила в UI-цикле: 0 → 1 → 2 → 3 → 0. */
export function nextWindStrengthInCycle(current) {
  const s = clampWindStrength(current);
  return s >= WIND_LIMITS.strengthMax ? 0 : s + 1;
}

/** Переключение направления: влево ↔ вправо. */
export function toggleWindDir(dir) {
  return clampWindDir(dir) < 0 ? 1 : -1;
}

/** Вектор ветра для визуала: сила, направление и плавные цели амплитуды. */
export function windVector(strength, dir) {
  const s = clampWindStrength(strength);
  const d = clampWindDir(dir);
  return { strength: s, dir: d, amt: s / WIND_LIMITS.strengthMax, dirSm: d };
}
