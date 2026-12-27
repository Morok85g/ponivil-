/**
 * Базовые константы игры «Понивилль — Полянка Дружбы» (Бета 2).
 *
 * Система координат — настоящая 2.5D:
 *  - x   : координата по горизонтали вдоль всего Понивилля (3 полных экрана = 3840 px).
 *  - z   : глубина на травяной полянке (526 — дальний край у домиков, 694 — ближний край).
 *          От z зависят порядок перекрытия (Y-сортировка) и лёгкий масштаб перспективы.
 *  - alt : высота над плоскостью z (0 = стоит на траве, >0 = в прыжке, на платформе или в полёте).
 *          Экранная координата копыт: screenY = z - alt.
 */

export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;

/** Ширина всего мира: 16 богатых зон (20 480 px) — от густого Вечнозелёного леса до огромного Понивилля и Звёздной опушки! */
export const ZONE_WIDTH = 1280;
export const ZONE_COUNT = 16;
export const WORLD_WIDTH = ZONE_WIDTH * ZONE_COUNT; // 20480 px
export const WORLD_LEFT_MARGIN = 76;
export const WORLD_RIGHT_MARGIN = 76;

/** Параметры плавного приближения/удаления камеры (зум двумя пальцами, колесом или кнопками +/−). */
export const ZOOM_MIN_OUTDOOR = 0.54;
export const ZOOM_MIN_INDOOR = 0.85;
export const ZOOM_MAX = 1.85;
export const ZOOM_ANCHOR_Y = 556;

/** Сколько добрых звёздочек-сюрпризов нужно собрать до большого радужного салюта! */
export const STAR_GOAL = 5;

/** Размеры и глубина пола внутри каждого из 6 домиков. */
export const INTERIOR_WIDTH = 1280;
export const INTERIOR_MARGIN = 86;
export const INTERIOR_Z_MIN = 552;
export const INTERIOR_Z_MAX = 692;
export const INTERIOR_MAX_ALT = 335;

/**
 * Геометрия домиков INTERIORS зафиксирована в мировых координатах (зум-фикс, как в замке):
 *  - INTERIOR_CEIL_Y — верх стены / низ потолка (мировой y). Потолок занимает y < INTERIOR_CEIL_Y.
 *  - INTERIOR_FLOOR_Y — линия стыка стены и пола (мировой y). Пол занимает y от INTERIOR_FLOOR_Y вниз.
 *  Высота стены = INTERIOR_FLOOR_Y - INTERIOR_CEIL_Y = 890 (как у замка: 590 - (-300)).
 *  Зум меняет только камеру и масштаб; эти константы от viewport не зависят.
 *  Всё, что стоит у пола (enterSpawn, платформы, props, двери, ковры), привязано к INTERIOR_FLOOR_Y:
 *  ходьба вглубь начинается с INTERIOR_FLOOR_Y + 14 (= INTERIOR_Z_MIN).
 */
export const INTERIOR_CEIL_Y = -352;
export const INTERIOR_FLOOR_Y = INTERIOR_Z_MIN - 14;

/** Стартовая координата камеры (Зона 5 — Парк пикников и аттракционов, центр 7040 — удобно идти далеко в обе стороны!). */
export const START_CAMERA_X = 6400;

/** Глубина прогулочной полянки (ось Z — куда пони могут ходить вверх/вниз по траве!). */
export const GROUND_Z_MIN = 528;
export const GROUND_Z_MAX = 930;

/** Опорная глубина для обратной совместимости (середина полянки). */
export const GROUND_Y = 612;

/**
 * Верхний предел полёта пегасов (screenY копыт относительно viewport.visTop).
 * Голова пони примерно на 115–125 px выше копыт, поэтому по бокам (вне панели портретов)
 * пегасы взлетают прямо под самую верхнюю кромку экрана (122 px), а строго под центральной
 * панелью портретов аккуратно держатся чуть ниже иконок (216 px), чтобы их всегда было видно!
 * В вертикальной ориентации оставляем комфортный зазор под верхний ряд портретов (228 px).
 */
export const FLY_TOP_MARGIN_SIDE = 122;
export const FLY_TOP_MARGIN_DOCK = 216;
export const FLY_TOP_MARGIN_PORTRAIT = 228;

/** Ограничение максимального dt (защита от рывков физики при сворачивании вкладки). */
export const MAX_DT = 0.05;

/** Максимальный DPR (баланс чёткости и плавных 60 FPS на Android-планшетах). */
export const MAX_DPR = 2;

/** Параметры физики и движения пони. */
export const PHYSICS = Object.freeze({
  gravity: 1380,
  walkSpeed: 148,
  trotSpeed: 248,
  runSpeed: 405,
  /** Скорость перемещения вглубь/назад по полянке (пропорционально перспективе). */
  depthSpeedRatio: 0.56,
  flySpeed: 395,
  flyAccel: 9.8,
  jumpVelocity: 620, // Положительная, т.к. alt растёт вверх! Обычная высота H1 = v0^2 / (2g) ≈ 139 px
  pinkieJumpBonus: 62,
  /** Множители скорости батута по цепочке прыжков (1.20->1.44x, 1.42->2.02x, 1.59->2.53x, sqrt(3)->3.00x H1!). */
  trampolineMults: Object.freeze([1.2, 1.42, 1.59, Math.sqrt(3)]),
  groundFriction: 13,
  airFriction: 2.0,
  /** Пороги дистанции: шаг -> рысь -> галоп. */
  trotDistanceThreshold: 190,
  runDistanceThreshold: 360,
  /** Порог двойного тапа (мс) для мгновенного галопа или быстрого полёта. */
  doubleTapMs: 340,
  /** Время «прозрачности» платформ при спрыгивании вниз. */
  dropThroughDuration: 0.30,
  /** Максимальная высота прыжка наземной пони на платформу. */
  maxJumpReachAlt: 155,
});

/** Размеры хитбокса и масштаба пони. */
export const PONY_BODY = Object.freeze({
  halfWidth: 32,
  height: 118,
  /** Увеличенная зона касания для 5-летнего ребёнка (тап по подруге отправляет к ней общаться!). */
  touchHalfWidth: 56,
  touchHeight: 152,
  /** Перспективный масштаб от дальнего края полянки (zMin) к ближнему (zMax). */
  scaleFar: 0.84,
  scaleNear: 1.06,
});

/** Перечисление всех состояний конечного автомата (FSM) пони. */
export const PONY_STATE = Object.freeze({
  IDLE: 'idle',
  WALK: 'walk',
  TROT: 'trot',
  RUN: 'run',
  JUMP: 'jump',
  FLY: 'fly',
  SIT: 'sit',
  LIE: 'lie',
  SILLY: 'silly',
  INTERACT: 'interact',
});

/** 7 видов социальных сцен при сближении (или когда дочка отправляет одну пони к другой!). */
export const INTERACTION_TYPE = Object.freeze({
  CHAT: 'chat',
  PLAY: 'play',
  NUZZLE: 'nuzzle',
  HOOFBUMP: 'hoofbump',
  DANCE: 'dance',
  SHARE: 'share',
  TIFF: 'tiff',
});

/** 4 времени суток по кругу: утро -> день -> вечер/закат -> ночь. */
export const TIME_MODES = Object.freeze(['morning', 'day', 'sunset', 'night']);

/** Параметры системы взаимодействий. */
export const INTERACTION_CFG = Object.freeze({
  /** Дистанция автоматического срабатывания триггера сближения. */
  triggerRadiusX: 134,
  triggerRadiusZ: 46,
  triggerMaxAltDiff: 48,
  /** Удобная дистанция между пони во время сцены (чтобы не перекрывались). */
  comfortSpacing: 156,
  /** Более близкая дистанция во время «носик к носику» / «дай копытце». */
  closeSpacing: 122,
  /** Перезарядка (сек) для автоматических сцен (ручной тап по подруге игнорирует паузу!). */
  ponyCooldown: 9.5,
  pairCooldown: 20,
  /** Вероятности сцен (в сумме 1.0). */
  weights: {
    chat: 0.30,
    play: 0.25,
    nuzzle: 0.17,
    hoofbump: 0.14,
    tiff: 0.14,
  },
});

/** Вычисляет перспективный масштаб 2.5D для заданной глубины z. */
export function getDepthScale(z) {
  const t = Math.max(0, Math.min(1, (z - GROUND_Z_MIN) / (GROUND_Z_MAX - GROUND_Z_MIN)));
  return PONY_BODY.scaleFar + (PONY_BODY.scaleNear - PONY_BODY.scaleFar) * t;
}
