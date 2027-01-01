/**
 * Реакции пони на ветер и лёгкие реакции на погоду (этап 3).
 * Чистые константы и помощник; состояние реакций считает ReactionSystem и хранит Pony.
 * Все имена с префиксом REACTION_ или windRelation уникальны (check-globals 0 дублей).
 */

export const REACTION_LIMITS = {
  windStrongAt: 2, // сила ветра, с которой реакции заметны
  windLightAt: 1, // при 1 — только лёгкий наклон гривы/корпуса
  speedAgainst: 0.70, // наземные против ветра (сила ≥2)
  speedAgainstFly: 0.75, // пегасы в полёте против ветра
  speedWith: 1.30, // по ветру
  speedAgainstSoft: 0.83, // играбельная пони против ветра — мягче
  speedWithSoft: 1.18, // играбельная пони по ветру — мягче
  groundLean: 0.24, // доп. наклон корпуса вперёд при упоре в ветер (рад)
  flyLean: 0.28, // то же в полёте (пегасы сильнее наклоняются)
  crossLean: 0.09, // боковой ветер — лёгкий наклон по ветру
  lightLean: 0.05, // порог 1 — лёгкий наклон
  hairAgainst: 0.52, // вклад ветра в гриву/хвост (против ветра — назад)
  hairWith: 0.42, // по ветру — вперёд
  hairCross: 0.28, // боком/стоя — лёгкое развевание
  lightHair: 0.24, // порог 1
  flapAgainst: 0.48, // частота и амплитуда крыльев против ветра (+48%)
  flapWith: -0.20, // по ветру — плавнее и реже
  shiver: 0.60, // дрожь при упоре в сильный ветер (0..1)
  snowShiver: 0.75, // дрожь на снегу (0..1)
  shiverAmpPx: 1.7, // амплитуда видимой дрожи корпуса, px (1–2)
  shiverHeadPx: 1.1, // амплитуда дрожи головы, px
  shiverHz: 11.5, // частота дрожи, Гц (10–14)
  breathEvery: 1.05, // период выдоха пара на снегу, с
  breathEveryCold: 0.72, // период выдоха при сильном ветре и снеге, с
  bubbleMax: 6, // одновременно облачков-реакций в кадре (≤6–8)
  bubbleEveryMin: 4.0, // пауза между облачками одной пони, с
  bubbleEveryMax: 8.0,
  bubbleEveryRainMin: 4.0, // дождь: облачко «wet» чаще
  bubbleEveryRainMax: 6.0,
  bubbleDuration: 2.7,
  bubbleFirstDelay: 1.8, // первое облачко после смены условий, с
};

/**
 * Связь направления движения пони с ветром.
 * moveX/moveZ — вектор движения (или направление взгляда, если пони стоит).
 * windDirSm — плавное направление ветра (-1 влево, 1 вправо).
 * Возвращает: 'with' (по ветру), 'against' (против), 'cross' (боком) или 'idle' (стоит).
 */
export function windRelation(moveX, moveZ, windDirSm, moving) {
  if (!moving) return 'idle';
  const ax = Math.abs(moveX);
  const az = Math.abs(moveZ);
  const len = Math.hypot(ax, az);
  if (len < 0.001) return 'idle';
  // Движение преимущественно вглубь/на зрителя (по Z) — ветер дует в бок.
  if (ax < len * 0.4) return 'cross';
  const same = (moveX >= 0) === (windDirSm >= 0);
  return same ? 'with' : 'against';
}
