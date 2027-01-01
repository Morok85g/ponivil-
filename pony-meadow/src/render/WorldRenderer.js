import {
  drawPvBubbleMachine,
  drawPvCarousel,
  drawPvGeyser,
  drawPvLogBridge,
  drawPvMailbox,
  drawPvPartyCannon,
  drawPvSeesaw,
  drawPvSlide,
  drawPvSwingFrame,
  drawPvTelescope,
  drawPvTrampoline,
} from './PonyvilleArchitecture.js?v=motion-2';
import { renderSixteenZones } from './WorldZones16.js?v=motion-2';
import { holidayHooks, drawHolidayWinterWorld, drawHolidaySpringWorld, drawHolidaySummerWorld, drawHolidayAutumnWorld, drawWinterSeasonWorld } from './HolidayDecor.js';

import { GROUND_Z_MIN, WORLD_WIDTH } from '../config/constants.js';
import { APPLE_TREES, OUTDOOR_DOORS, SKY_PALETTES, WISHING_WELL, WORLD_PROPS } from '../config/world.js';
import { animTime, reducedMotion, setAnimTime, swayWave } from '../core/Motion.js';
import { blendPalette, colorAlpha, darkenColor, lerpColor } from './colorUtils.js';
import {
  SEASON_KEYS,
  TILE_SEASONS,
  DECID_SPRING,
  DECID_AUTUMN,
  DECID_WINTER,
  SAKURA_SPRING,
  SAKURA_AUTUMN,
  SAKURA_WINTER,
  APPLE_SPRING,
  APPLE_AUTUMN,
  APPLE_WINTER,
  BUSH_SPRING,
  BUSH_AUTUMN,
  BUSH_WINTER,
  mixSeason,
  seasonGroundPalette,
} from '../config/seasons.js';
import {
  WEATHER_KEYS,
  WEATHER_DIM,
  WEATHER_LIMITS,
} from '../config/weather.js';
import { WIND_LIMITS, windVector } from '../config/wind.js';
import { setWindScene, windTreeBend, windCrownWave, windGrassLean } from './WindWorld.js';

// Палитра летящих по ветру листьев/лепестков/пыльцы по сезонам: весна, лето, осень.
const WIND_LEAF_PALETTE = [
  ['#ffb7dc', '#ffffff', '#ff9ed2', '#ffd3e6'],
  ['#8fdc5e', '#5ec447', '#ffe066', '#a4e67a'],
  ['#e0902f', '#c96a2e', '#d9a83a', '#b9542f'],
];
import { drawSoftShadow, setSceneNight } from './LightShadow.js?v=shadow-3';
import {
  drawSeasonBareTree,
  drawSeasonSnowBlob,
  drawSeasonSnowStrip,
  drawSeasonFallenLeaves,
  drawSeasonLeafDabs,
  drawSeasonBlossoms,
  drawSeasonSnowMound,
} from './SeasonNature.js?v=season-5';
import {
  drawBunting,
  drawCloudominium,
  drawInteractiveWorldProp,
  drawMarketStall,
  drawRainbowLift,
  drawStreetLamp,
  drawTownFountain,
  drawTownHall,
} from './PonyvilleLandmarks.js?v=motion-2';

const FOREGROUND_GRASS_TUFTS = [[-12, 22], [0, 29], [11, 20]];

/** Ключи палитры неба/облаков/холмов, которые приглушаются при пасмурности/осадках. */
const SKY_DIM_KEYS = [
  'skyTop', 'skyMid', 'skyBottom', 'cloudFill', 'cloudShade', 'swirlCloud', 'swirlStroke',
  'mountainFar', 'mountainMid', 'mountainSnow', 'castle', 'castleRoof',
  'hillFar', 'hillMid', 'hillNear', 'sunColor', 'moonColor',
];

/** Опорные точки для зимних сугробов: у домов Понивилля, под деревьями и у ключевых построек. */
const SNOW_DRIFT_HOUSES_FRONT = [9120, 9380, 9935, 10185, 10490, 10885, 11215, 11460, 11610, 12760, 12950, 14030, 14250, 14865, 15175, 15495, 15740, 16510, 18060, 18595, 19120];
const SNOW_DRIFT_HOUSES_BACK = [9180, 9420, 9910, 10160, 10390, 10680, 11040, 11380, 11640, 11920, 12420, 12720, 12960, 13220, 13840, 14040, 14280, 14880, 15180, 15520, 15790, 16290, 16560];
const SNOW_DRIFT_TREES = [
  [60, 538, 44], [210, 538, 38], [390, 540, 42], [720, 538, 40], [940, 540, 44], [1160, 538, 40],
  [140, 542, 38], [470, 540, 36], [860, 542, 36], [1090, 540, 34],
  [1340, 538, 42], [1510, 538, 38], [1780, 540, 40], [2140, 538, 42], [2350, 538, 38], [2510, 538, 42],
  [1420, 542, 36], [1710, 540, 34], [2190, 540, 36], [2420, 542, 38],
  [2620, 536, 38], [2840, 536, 36], [3560, 536, 36], [3780, 536, 38],
  [3910, 530, 40], [4180, 532, 40], [4560, 532, 40], [4880, 530, 40],
  [6480, 540, 40], [6860, 538, 36], [7380, 538, 38], [7620, 540, 42],
  [7800, 540, 40], [8880, 540, 40],
  [16710, 542, 44], [16920, 540, 40], [17100, 540, 42], [17410, 540, 40], [17680, 542, 42], [17860, 542, 44],
  [18240, 542, 40], [18880, 542, 42], [19580, 542, 42],
  [19280, 538, 40], [19480, 538, 38], [19820, 538, 40], [20120, 538, 42], [20360, 538, 44],
];
const SNOW_DRIFT_LANDMARKS = [
  [3200, 534, 60, 14], [9660, 540, 58, 14], [12160, 544, 70, 15], [12485, 536, 62, 14],
  [13520, 534, 60, 14], [16020, 536, 60, 14], [17260, 538, 44, 12], [5760, 534, 62, 14],
];
const SNOW_DRIFT_FENCES = [
  [3880, 528, 1200], [6660, 530, 320], [7180, 530, 260],
];
const SNOW_DRIFT_PATHS = [1960, 5477, 8030, 14620];

const TIME_KEYS = ['morning', 'day', 'sunset', 'night'];
const FLOWER_PALETTE = ['#fff59d', '#ff9ec7', '#b3e5fc', '#ffffff', '#e1bee7', '#ffd59e'];

/** Кешированный тайл деталей земли (трава, цветы, камни, клевер, грибочки). */
const GROUND_TILE_W = 640;
const GROUND_TILE_H = 240;
const GROUND_TILE_RES = 2;
const GROUND_TILE_TOP = 506;

/** Быстрый детерминированный генератор 0..1 по двум целым (без Math.random). */
function hash2(i, j = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * Рендерер огромного сказочного Понивилля (Бета 4 — 11 520 px, 9 зон, 6 каноничных домиков!).
 *
 *  - Зона 0 (0..1280):    Шепчущий лес и Домик Флаттершай (изумрудный лес, пруд с уточкой,
 *                         скворечник, прыгающий кролик, замшелый пенёк, большой домик Флаттершай!).
 *  - Зона 1 (1280..2560): Яблочная аллея (большой красный амбар, ветряк, тележка с яблоками,
 *                         тюки сена, две яблони, корзинки).
 *  - Зона 2 (2560..3840): Центральная полянка (старт!) — яблоня, домик с соломенной крышей,
 *                         скамейка, большой «Сахарный уголок» с крышей-кексом и вишенкой!
 *  - Зона 3 (3840..5120): Ручеёк и Библиотека «Золотой Дуб» — искристый ручей с кувшинками и
 *                         камушками, лавандовый мостик, колодец желаний, большая библиотека Искорки!
 *  - Зона 4 (5120..6400): Кристально-цветочный сад и Бутик «Карусель» — цветущие сакуры,
 *                         белая балюстрада, 2 сверкающих кристалла, большой нарядный бутик Рарити!
 *
 * Бесшовно дорисовывает высокое небо (до visTop ≈ -340) и траву/ручей (до visBottom) для
 * комфортной игры как в вертикальной (телефон), так и в горизонтальной (планшет) ориентации!
 */

const WORLD_STARS = Array.from({ length: 165 }, (_, i) => ({
  x: ((i * 211 + 53) % 3000) - 860,
  y: ((i * 97 + 17) % 1020) - 720,
  r: 1.4 + (i % 3) * 0.9,
  phase: i * 1.13,
}));

const SWIRL_CLOUDS = [
  { x: -380, y: 108, s: 1.0, speed: 5.5 },
  { x: 60, y: 112, s: 1.05, speed: 6.5 },
  { x: 420, y: 68, s: 0.92, speed: 5.0 },
  { x: 820, y: 124, s: 1.15, speed: 7.4 },
  { x: 1180, y: 84, s: 0.88, speed: 5.8 },
  { x: 1580, y: 118, s: 1.0, speed: 6.2 },
  { x: 1980, y: 78, s: 1.08, speed: 5.4 },
  { x: 260, y: -62, s: 1.12, speed: 4.4 },
  { x: 960, y: -96, s: 0.96, speed: 5.2 },
  { x: 610, y: -148, s: 1.08, speed: 4.0 },
  { x: 1460, y: -112, s: 1.02, speed: 4.8 },
  { x: 180, y: -275, s: 1.05, speed: 3.6 },
  { x: 780, y: -385, s: 0.94, speed: 4.2 },
  { x: 1320, y: -490, s: 1.08, speed: 3.8 },
];

function drawDoorSparkle(ctx, x, y, r, color = '#fff08a') {
  ctx.save();
  ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
  halo.addColorStop(0, 'rgba(255, 250, 195, 0.72)');
  halo.addColorStop(1, 'rgba(255, 250, 195, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.36;
    const a = (i * Math.PI) / 4;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export class WorldRenderer {
  constructor(sound = null) {
    this.sound = sound;
    this.timeOfDay = 1; // 0 = утро, 1 = день (старт!), 2 = вечер/закат, 3 = ночь
    this.targetTimeOfDay = 1;
    this.treeShake = new Map();
    for (const t of APPLE_TREES) this.treeShake.set(t.id, 0);
    this.propPulse = new Map();
    this.flowerStage = new Map();
    this.swingAmp = new Map();
    this.seesawTilt = new Map();
    this.seesawTarget = new Map();
    this.carouselBoost = 0;
    for (const p of WORLD_PROPS) {
      this.propPulse.set(p.id, 0);
      if (p.kind === 'grow_flower') this.flowerStage.set(p.id, 0);
      if (p.kind === 'swing') this.swingAmp.set(p.id, 0.06);
      if (p.kind === 'seesaw') {
        this.seesawTilt.set(p.id, -0.2);
        this.seesawTarget.set(p.id, -0.2);
      }
    }
    this.wellGlow = 0;
    // Буфер стоячих объектов для сортировки по глубине вместе с пони (без аллокации каждый кадр).
    this._depthItems = [];
    // Фоновая радуга неба (этап 0: переключатель в меню «Действия»).
    this.rainbowVisible = true;
    // Кеш градиентов фона: пересоздаём только при смене цветов/времени суток или размера вида.
    this._skyGrad = null;
    this._skyGradKey = '';
    this._morningGrad = null;
    this._groundGrad = null;
    this._groundGradKey = '';
    this._biomeTintGrad = null;
    this._groundTiles = new Map();
    this._cityTiles = [[null, null, null], [null, null, null], [null, null, null], [null, null, null]];
    this._cityDecor = null;
    this._groundPatterns = new Map();
    // Сезон: 0 весна, 1 лето (старт/дефолт), 2 осень, 3 зима — единый источник для мира.
    this.seasonPhase = 1;
    this.targetSeason = 1;
    this._seasonWeights = [0, 1, 0, 0];
    this._seasonWeightsPhase = 1;
    this._groundDepthGrad = null;
    this._groundDepthGradKey = '';
    this._hazeGrad = null;
    this._hazeGradKey = '';
    // Праздник (меню «Действия»): флаг в памяти, декор рисуется отдельным проходом и не кэшируется.
    this.holidayOn = false;
    // Погода (этап 1): clear/cloudy/rain/snow. Состояние — здесь; UI-цикл в main.js.
    this.weather = 'clear';
    this.weatherAmt = 0; // 0..1 общая «непогода» (облака/пасмурность) — плавный вход/выход
    this._precipAmt = 0; // 0..1 осадки (дождь/снег) — прозрачность частиц
    this._rainAmt = 0; // 0..1 только дождь — дополнительная плотная облачность
    this._weatherDim = 0; // 0..0.30 приглушение палитры неба
    this._wxType = null; // 'rain' | 'snow' — тип последних осадков (для плавного затухания)
    this._wxPool = [];
    this._wxActive = 0;
    this._wxRect = { left: -400, right: 1600, top: -300, bottom: 900 };
    this._wxW = 1000; // ширина зоны осадков в экранно-локальных координатах
    this._wxH = 1000; // высота зоны осадков
    this._wxPal = null;
    this._wxPalKey = '';
    // Летящие по ветру листья/лепестки (этап 3b): статические сиды, позиция аналитически.
    this._leafSeeds = [];
    for (let i = 0; i < WIND_LIMITS.leafCount; i++) {
      this._leafSeeds.push({
        ox: hash2(i, 501),
        oy: hash2(i, 502),
        size: 3.6 + hash2(i, 503) * 2.6,
        phase: hash2(i, 504) * 6.28,
        spin: (hash2(i, 505) - 0.5) * 4.2,
        speed: 0.65 + hash2(i, 506) * 0.8,
        col: i % 4,
      });
    }
    // Ветер (этап 2): сила 0..3 и направление ±1; сглаженные амплитуда и разворот.
    this.windStrength = 0;
    this.windDir = 1;
    this.windAmt = 0; // 0..1 плавная амплитуда (сила / 3)
    this.windDirSm = 1; // -1..1 плавный разворот
    this._windDrift = 0; // накопленный дрейф облаков (секунды полного ветра)
    // Салют: динамическое состояние, без кэша.
    this._fw = {
      next: 7 + Math.random() * 5,
      queue: [],
      rockets: [],
      particles: [],
      smoke: [],
      flashes: [],
      pressCount: 0,
      pressWindow: 0,
      soundQueue: [],
      activeSounds: 0,
    };
  }

  /** Единый угол качания качелей — используется и для рамы, и для сидящей на них пони! */
  getSwingAngle(propId, elapsed) {
    const amp = this.swingAmp.get(propId) ?? 0.06;
    return Math.sin(elapsed * 3.2) * amp;
  }

  pushSwing(propId, boost = 0.28) {
    const cur = this.swingAmp.get(propId) ?? 0.06;
    this.swingAmp.set(propId, Math.min(0.68, cur + boost));
  }

  flipSeesaw(propId) {
    const cur = this.seesawTarget.get(propId) ?? -0.26;
    this.seesawTarget.set(propId, cur < 0 ? 0.28 : -0.28);
  }

  setSeesawTarget(propId, angle) {
    this.seesawTarget.set(propId, angle);
  }

  boostCarousel() {
    this.carouselBoost = 1.0;
  }

  carouselAngle(elapsed) {
    // Общая плавная фаза для карусели и всадницы — без рассинхрона и резких рывков.
    return elapsed * (0.9 + this.carouselBoost * 0.9);
  }

  cycleTimeOfDay() {
    this.targetTimeOfDay = (Math.round(this.targetTimeOfDay) + 1) % 4;
    return this.targetTimeOfDay;
  }

  setTimeMode(mode) {
    const map = { morning: 0, day: 1, sunset: 2, night: 3 };
    if (mode in map) {
      this.targetTimeOfDay = map[mode];
      this.timeOfDay = map[mode];
    }
  }

  getTimeMode() {
    const idx = ((Math.round(this.targetTimeOfDay) % 4) + 4) % 4;
    return ['morning', 'day', 'sunset', 'night'][idx];
  }

  /** Бакет фазы суток 0..3 (утро/день/вечер/ночь) — единый для всех кэшей мира. */
  getPhaseBucket() {
    return ((Math.round(this.timeOfDay) % 4) + 4) % 4;
  }

  /** Переключает сезон по кругу: весна → лето → осень → зима. */
  cycleSeason() {
    this.targetSeason = (Math.round(this.targetSeason) + 1) % 4;
    return this.targetSeason;
  }

  /** Устанавливает сезон по имени или индексу; плавный переход идёт в update(dt). */
  setSeason(season) {
    let idx = typeof season === 'number' ? season : SEASON_KEYS.indexOf(String(season).toLowerCase());
    idx = ((Math.round(idx) % 4) + 4) % 4;
    this.targetSeason = idx;
    this.seasonPhase = idx;
    this._seasonWeightsPhase = NaN;
    return idx;
  }

  getSeasonIndex() {
    return ((Math.round(this.targetSeason) % 4) + 4) % 4;
  }

  getSeasonName() {
    return SEASON_KEYS[this.getSeasonIndex()];
  }

  /** Флаг «Праздник» из меню «Действия» (декор по сезону; сейчас только зима — Новый год). */
  setHolidayOn(on) {
    this.holidayOn = !!on;
  }

  getHolidayOn() {
    return !!this.holidayOn;
  }

  /** Устанавливает погоду (любой ключ WEATHER_KEYS; для отладки/теста — setWeather('snow') и т.п.). */
  setWeather(key) {
    const k = WEATHER_KEYS.includes(key) ? key : 'clear';
    if (this.weather === k) return;
    this.weather = k;
    // При осадках пересобираем пул под новый тип; при clear/cloudy пул доживает затухание.
    if (k === 'rain' || k === 'snow') {
      this._wxType = k;
      this._initWeatherParticles();
    }
  }

  getWeather() {
    return this.weather;
  }

  getWeatherDim() {
    return this._weatherDim;
  }

  getWeatherAmt() {
    return this.weatherAmt;
  }

  /** Устанавливает ветер (сила 0..3, направление -1/1) — для UI и отладки. */
  setWind(strength, dir = this.windDir) {
    const v = windVector(strength, dir);
    this.windStrength = v.strength;
    this.windDir = v.dir;
    return this.getWind();
  }

  setWindStrength(strength) {
    return this.setWind(strength, this.windDir);
  }

  setWindDir(dir) {
    return this.setWind(this.windStrength, dir);
  }

  getWind() {
    return { strength: this.windStrength, dir: this.windDir };
  }

  getWindStrength() {
    return this.windStrength;
  }

  getWindDir() {
    return this.windDir;
  }

  /** Полный вектор для визуала и будущих этапов: сила, направление, плавные amt/dirSm. */
  getWindVector() {
    return { strength: this.windStrength, dir: this.windDir, amt: this.windAmt, dirSm: this.windDirSm };
  }

  /** Плавное сглаживание ветра (~0.6–1.0 с) и накопление дрейфа облаков. */
  _updateWind(dt) {
    const targetAmt = this.windStrength / WIND_LIMITS.strengthMax;
    const targetDir = this.windDir;
    const k = 1 - Math.exp(-dt * WIND_LIMITS.transitionRate);
    this.windAmt += (targetAmt - this.windAmt) * k;
    if (Math.abs(targetAmt - this.windAmt) < 0.002) this.windAmt = targetAmt;
    this.windDirSm += (targetDir - this.windDirSm) * k;
    if (Math.abs(targetDir - this.windDirSm) < 0.002) this.windDirSm = targetDir;
    if (this.windAmt > 0.0001) this._windDrift += this.windDirSm * this.windAmt * dt;
    // Общее визуальное состояние ветра для деревьев/флажков/травы (без кэша статики).
    setWindScene(this.windAmt, this.windDirSm, this.windStrength);
  }

  /**
   * Палитра с лёгким приглушением неба/облаков/холмов при непогоде (0.85–0.95, не чёрный).
   * Ключи земли/персонажей не трогаем. Кэшируем по ключу, чтобы не пересобирать каждый кадр.
   */
  getWorldPalette() {
    const base = this.getPalette();
    const dim = this._weatherDim;
    if (dim <= 0.001) return base;
    const key = `${base.skyTop}|${base.skyMid}|${base.skyBottom}|${base.cloudFill}|${base.cloudShade}|${base.hillFar}|${base.hillMid}|${base.hillNear}|${dim.toFixed(3)}`;
    if (this._wxPalKey === key) return this._wxPal;
    const out = Object.assign({}, base);
    const f = 1 - dim;
    for (const k of SKY_DIM_KEYS) {
      if (typeof base[k] === 'string') out[k] = darkenColor(base[k], f);
    }
    this._wxPal = out;
    this._wxPalKey = key;
    return out;
  }

  /** Веса сезонов [весна, лето, осень, зима] по плавной фазе (сумма = 1). */
  getSeasonWeights() {
    const p = ((this.seasonPhase % 4) + 4) % 4;
    if (this._seasonWeightsPhase === p) return this._seasonWeights;
    const w = [0, 0, 0, 0];
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      let d = Math.abs(p - k);
      d = Math.min(d, 4 - d);
      w[k] = Math.max(0, 1 - d);
      sum += w[k];
    }
    if (sum <= 0.0001) {
      w[0] = 0; w[1] = 1; w[2] = 0; w[3] = 0;
      sum = 1;
    }
    for (let k = 0; k < 4; k++) w[k] /= sum;
    this._seasonWeights = w;
    this._seasonWeightsPhase = p;
    return w;
  }

  /** Пара соседних сезонов и доля перехода — для тайлов, которые нельзя смешивать по цвету. */
  getSeasonMix() {
    const p = ((this.seasonPhase % 4) + 4) % 4;
    const from = Math.floor(p) % 4;
    return { from, to: (from + 1) % 4, t: p - Math.floor(p) };
  }

  shakeTree(treeId) {
    this.treeShake.set(treeId, 1.0);
  }

  pulseProp(propId) {
    this.propPulse.set(propId, 1.0);
  }

  growFlower(propId) {
    this.flowerStage.set(propId, ((this.flowerStage.get(propId) || 0) + 1) % 4);
    this.propPulse.set(propId, 1.0);
  }

  triggerWellGlow() {
    this.wellGlow = 1.0;
  }

  // Ручной запуск салюта (кнопка): накопление ярусов за 7.5 с.
  launchFirework() {
    if (reducedMotion()) return;
    const fw = this._fw;
    const night = this.getNightFactor();
    if (fw.pressWindow <= 0) fw.pressCount = 0;
    fw.pressCount++;
    fw.pressWindow = 7.5;
    let maxTier = 1;
    if (fw.pressCount >= 4) maxTier = 3;
    else if (fw.pressCount >= 2) maxTier = 2;
    // Каждое нажатие запускает залпы всех ярусов до текущего уровня.
    for (let t = 1; t <= maxTier; t++) this._launchVolley(night, t);
  }

  _phaseDist(target) {
    const d = Math.abs((((this.timeOfDay - target + 6) % 4) - 2));
    return d;
  }

  getMorningFactor() {
    return Math.max(0, 1 - this._phaseDist(0) * 1.15);
  }

  getSunsetFactor() {
    return Math.max(0, 1 - this._phaseDist(2) * 1.15);
  }

  getNightFactor() {
    return Math.max(0, 1 - this._phaseDist(3) * 1.15);
  }

  getPalette() {
    const t = ((this.timeOfDay % 4) + 4) % 4;
    const keys = ['morning', 'day', 'sunset', 'night'];
    const i0 = Math.floor(t) % 4;
    const i1 = (i0 + 1) % 4;
    const base = blendPalette(SKY_PALETTES[keys[i0]], SKY_PALETTES[keys[i1]], t - Math.floor(t));
    return seasonGroundPalette(base, this.getSeasonWeights(), SKY_PALETTES.day);
  }

  // ---- Погода (этап 1): пул частиц осадков, без аллокаций в кадре ----
  _initWeatherParticles() {
    const w = this._wxType;
    let count = 0;
    if (w === 'rain') count = Math.min(WEATHER_LIMITS.rainMax, Math.max(WEATHER_LIMITS.rainMin, WEATHER_LIMITS.rainCount));
    else if (w === 'snow') count = Math.min(WEATHER_LIMITS.snowMax, Math.max(WEATHER_LIMITS.snowMin, WEATHER_LIMITS.snowCount));
    this._wxActive = count;
    while (this._wxPool.length < count) {
      this._wxPool.push({ x: 0, y: 0, vy: 0, len: 10, angle: 0.3, phase: 0, amp: 0, size: 3 });
    }
    const width = Math.max(200, this._wxW);
    const height = Math.max(200, this._wxH);
    for (let i = 0; i < count; i++) {
      this._resetWxParticle(this._wxPool[i], w, width, height);
    }
  }

  /**
   * Сброс частицы в экранно-локальных координатах [0..width) × [0..height).
   * Зона осадков следует за камерой, поэтому частицы не отстают при беге/полёте.
   */
  _resetWxParticle(p, w, width, height) {
    if (w === 'rain') {
      p.vy = 420 + Math.random() * 240; // 420..660 px/с (в пределах 400..700)
      p.len = 8 + Math.random() * 8; // штрих 8..16 px
      p.angle = ((10 + Math.random() * 15) * Math.PI) / 180; // наклон 10..25°
      p.size = 1.1 + Math.random() * 0.6;
      p.phase = 0; p.amp = 0;
    } else {
      p.vy = 45 + Math.random() * 70; // 45..115 px/с (в пределах 40..120)
      p.len = 0; p.angle = 0;
      p.size = 2 + Math.random() * 3; // 2..5 px
      p.phase = Math.random() * Math.PI * 2;
      p.amp = 14 + Math.random() * 16; // покачивание синусом
    }
    p.x = Math.random() * width;
    p.y = Math.random() * height;
  }

  _updateWeather(dt, viewport, camera) {
    const r = this._wxRect;
    if (viewport && camera) {
      const visW = Math.max(200, viewport.worldVisRight - viewport.worldVisLeft);
      const visH = Math.max(200, viewport.worldVisBottom - viewport.worldVisTop);
      // Зона осадков — вся видимая область + запас с наветренной и подветренной сторон (30–40% ширины).
      const mx = visW * (0.30 + 0.10 * this.windAmt);
      r.left = camera.x + viewport.worldVisLeft - mx;
      r.right = camera.x + viewport.worldVisRight + mx;
      r.top = camera.y + viewport.worldVisTop - visH * 0.32;
      r.bottom = camera.y + viewport.worldVisBottom + visH * 0.18;
    }
    const width = Math.max(200, r.right - r.left);
    const height = Math.max(200, r.bottom - r.top);
    this._wxW = width;
    this._wxH = height;

    const nonClear = this.weather === 'clear' ? 0 : 1;
    const precip = (this.weather === 'rain' || this.weather === 'snow') ? 1 : 0;
    const rainTarget = this.weather === 'rain' ? 1 : 0;
    const k = Math.min(1, dt * 2.0);
    this.weatherAmt += (nonClear - this.weatherAmt) * k;
    if (Math.abs(nonClear - this.weatherAmt) < 0.002) this.weatherAmt = nonClear;
    this._precipAmt += (precip - this._precipAmt) * k;
    if (Math.abs(precip - this._precipAmt) < 0.002) this._precipAmt = precip;
    this._rainAmt += (rainTarget - this._rainAmt) * k;
    if (Math.abs(rainTarget - this._rainAmt) < 0.002) this._rainAmt = rainTarget;
    const dimTarget = WEATHER_DIM[this.weather] || 0;
    this._weatherDim += (dimTarget - this._weatherDim) * k;
    if (Math.abs(dimTarget - this._weatherDim) < 0.0005) this._weatherDim = dimTarget;

    const w = this._wxType;
    if (!w || this._wxActive <= 0 || this._precipAmt <= 0.003) return;
    const isRain = w === 'rain';
    // Ветер (этап 2b): наклон/снос осадков; при ветре 0 — поведение как раньше.
    const wAmt = this.windAmt;
    const wSm = this.windDirSm;
    const windTilt = wSm * wAmt * WIND_LIMITS.rainTilt;
    const fallMul = 1 + wAmt * WIND_LIMITS.fallBoost;
    const snowPush = wSm * wAmt * WIND_LIMITS.snowPush;
    const snowPhaseRate = 1.7 + wAmt * WIND_LIMITS.snowPhaseBoost;
    const snowSwayMul = 1 - wAmt * WIND_LIMITS.snowSwayShrink;
    // Частицы живут в экранно-локальных координатах и переносятся (wrap) на противоположную
    // сторону при выходе за границу зоны — равномерное покрытие и никаких «кучек в углу».
    for (let i = 0; i < this._wxActive; i++) {
      const p = this._wxPool[i];
      if (isRain) {
        const ang = p.angle + windTilt;
        p.y += (wAmt > 0.0001 ? Math.cos(ang) * fallMul : 1) * p.vy * dt;
        p.x += Math.sin(ang) * p.vy * dt;
      } else {
        p.y += p.vy * fallMul * dt;
        p.phase += dt * snowPhaseRate;
        p.x += (Math.sin(p.phase) * p.amp * snowSwayMul + snowPush) * dt;
      }
      if (p.y >= height || p.y < 0) p.y = ((p.y % height) + height) % height;
      if (p.x >= width || p.x < 0) p.x = ((p.x % width) + width) % width;
    }
  }

  /** Отрисовка осадков поверх пони/частиц, но под передней травой и HUD (мировые координаты). */
  renderWeather(ctx, viewport, camera) {
    const alpha = this._precipAmt;
    if (alpha <= 0.01 || !this._wxType || this._wxActive <= 0) return;
    const night = this.getNightFactor();
    const nightMul = 1 - night * 0.35;
    const ox = this._wxRect.left;
    const oy = this._wxRect.top;
    ctx.save();
    if (this._wxType === 'rain') {
      const a = 0.55 * alpha * nightMul;
      const windTilt = this.windDirSm * this.windAmt * WIND_LIMITS.rainTilt;
      const fallMul = 1 + this.windAmt * WIND_LIMITS.fallBoost;
      ctx.strokeStyle = `rgba(196, 222, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < this._wxActive; i++) {
        const p = this._wxPool[i];
        const ang = p.angle + windTilt;
        const dx = Math.sin(ang) * p.len;
        const dy = Math.cos(ang) * p.len * fallMul;
        const px = ox + p.x;
        const py = oy + p.y;
        ctx.moveTo(px - dx, py - dy);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      const a = 0.8 * alpha * nightMul;
      ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < this._wxActive; i++) {
        const p = this._wxPool[i];
        const px = ox + p.x;
        const py = oy + p.y;
        ctx.moveTo(px + p.size, py);
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  update(dt, viewport, camera) {
    const diff = ((this.targetTimeOfDay - this.timeOfDay + 6) % 4) - 2;
    if (Math.abs(diff) > 0.002) {
      this.timeOfDay = (this.timeOfDay + diff * Math.min(1, dt * 3.0) + 4) % 4;
    } else {
      this.timeOfDay = this.targetTimeOfDay;
    }
    // Плавный переход сезона (~1.5 с) по кратчайшему циклическому пути.
    const sdiff = ((this.targetSeason - this.seasonPhase + 6) % 4) - 2;
    if (Math.abs(sdiff) > 0.002) {
      this.seasonPhase = (this.seasonPhase + sdiff * Math.min(1, dt * 2.2) + 4) % 4;
    } else {
      this.seasonPhase = this.targetSeason;
    }
    for (const [id, val] of this.treeShake.entries()) {
      if (val > 0) this.treeShake.set(id, Math.max(0, val - dt * 2.4));
    }
    for (const [id, val] of this.propPulse.entries()) {
      if (val > 0) this.propPulse.set(id, Math.max(0, val - dt * 2.1));
    }
    for (const [id, amp] of this.swingAmp.entries()) {
      this.swingAmp.set(id, 0.05 + (amp - 0.05) * Math.pow(0.72, dt));
    }
    for (const [id, tilt] of this.seesawTilt.entries()) {
      const target = this.seesawTarget.get(id) ?? -0.2;
      this.seesawTilt.set(id, tilt + (target - tilt) * (1 - Math.exp(-5.8 * dt)));
    }
    if (this.carouselBoost > 0) this.carouselBoost = Math.max(0, this.carouselBoost - dt * 0.22);
    if (this.wellGlow > 0) {
      this.wellGlow = Math.max(0, this.wellGlow - dt * 1.1);
    }
    // Ночью тени мягче и слабее — общий коэффициент для всей сцены.
    setSceneNight(this.getNightFactor());
    this._updateWind(dt);
    this._updateWeather(dt, viewport, camera);
    this._updateFireworks(dt);
  }

  // ---- Салют (ярусы: нижний/средний/верхний, накопление за окно) ----
  _fwColors() {
    return ['#ff3b6b', '#ffd23f', '#3cffa6', '#4fd8ff', '#b388ff', '#ff8a3d', '#ffffff', '#ff6fb5', '#7dff7a', '#ffe066'];
  }

  // Параметры яруса: высота, размер взрыва, вспышка, разлёт.
  _tierParams(tier, night) {
    if (tier === 1) return { peakBase: 295, peakVar: 40, countBase: night > 0.55 ? 38 : (night > 0.2 ? 30 : 24), flashR: 42, spMin: 110, spMax: 195 };
    if (tier === 2) return { peakBase: 175, peakVar: 35, countBase: night > 0.55 ? 54 : (night > 0.2 ? 44 : 36), flashR: 64, spMin: 160, spMax: 265 };
    return { peakBase: 78, peakVar: 30, countBase: night > 0.55 ? 72 : (night > 0.2 ? 58 : 48), flashR: 90, spMin: 210, spMax: 345 };
  }

  // Запуск одного залпа (3 направления) выбранного яруса.
  _launchVolley(night, tier) {
    const fw = this._fw;
    if (reducedMotion()) return;
    const colors = this._fwColors();
    const t = this._tierParams(tier, night);
    const dayScale = night > 0.55 ? 1.0 : (night > 0.2 ? 0.85 : 0.72);
    const zones = [
      { x0: 170, x1: 260, vx0: 6, vx1: 26 },
      { x0: 590, x1: 690, vx0: -10, vx1: 10 },
      { x0: 1020, x1: 1110, vx0: -26, vx1: -6 },
    ];
    let delayCursor = 0;
    for (const z of zones) {
      const pattern = Math.floor(Math.random() * 4);
      fw.queue.push({
        delay: delayCursor + Math.random() * 0.16,
        x: z.x0 + Math.random() * (z.x1 - z.x0),
        peakY: t.peakBase + Math.random() * t.peakVar,
        color: colors[Math.floor(Math.random() * colors.length)],
        count: Math.round(t.countBase * dayScale) + Math.floor(Math.random() * 10),
        vx: z.vx0 + Math.random() * (z.vx1 - z.vx0),
        pattern,
        twinkle: Math.random() < 0.45,
        tier,
        flashR: t.flashR,
        spMin: t.spMin,
        spMax: t.spMax,
      });
      delayCursor += 0.14 + Math.random() * 0.18;
    }
  }

  // Авто-салют: случайный ярус или комбинация.
  _autoFirework(night) {
    const combos = [
      [1], [2], [3],
      [1, 2], [2, 3], [1, 3],
      [1, 2, 2], [2, 2, 1], [1, 2, 3],
      [1, 3, 2],
    ];
    const combo = combos[Math.floor(Math.random() * combos.length)];
    for (const tier of combo) this._launchVolley(night, tier);
  }

  // Совместимость: авто-таймер вызывает этот метод.
  _scheduleFirework(night) {
    this._autoFirework(night);
  }

  // Отложенный звук взрыва (по ярусам, с лимитом).
  _scheduleFireworkSound(tier) {
    const fw = this._fw;
    if (!this.sound) return;
    const t = tier || 1;
    // Лимит одновременных хлопков.
    if (fw.activeSounds >= 4) return;
    // Лимит очереди; при переполнении — вытесняем самый низкий ярус.
    if (fw.soundQueue.length >= 6) {
      let minIdx = -1, minTier = 99;
      for (let i = 0; i < fw.soundQueue.length; i++) {
        if (fw.soundQueue[i].tier < minTier) { minTier = fw.soundQueue[i].tier; minIdx = i; }
      }
      if (minIdx >= 0 && t > minTier) fw.soundQueue.splice(minIdx, 1);
      else return;
    }
    const delay = t === 1 ? (0.06 + Math.random() * 0.04)
      : (t === 2 ? (0.12 + Math.random() * 0.06)
        : (0.20 + Math.random() * 0.06));
    const volume = t === 1 ? 0.5 : (t === 2 ? 0.7 : 0.9);
    fw.soundQueue.push({ delay, tier: t, volume });
  }

  _makeRocket(q) {
    // vy зависит от яруса: выше ярус — сильнее бросок.
    const vyBase = q.tier === 1 ? 300 : (q.tier === 2 ? 360 : 420);
    return {
      x: q.x,
      y: 532 + Math.random() * 12,
      px: q.x,
      py: 532 + Math.random() * 12,
      vx: q.vx,
      vy: -(vyBase + Math.random() * 60),
      age: 0,
      life: 1.9,
      color: q.color,
      peakY: q.peakY,
      count: q.count,
      pattern: q.pattern,
      twinkle: q.twinkle,
      tier: q.tier,
      flashR: q.flashR,
      spMin: q.spMin,
      spMax: q.spMax,
    };
  }

  _explodeRocket(r, night) {
    const fw = this._fw;
    const count = r.count;
    const col2 = this._fwColors()[Math.floor(Math.random() * this._fwColors().length)];
    const spMin = r.spMin || 120;
    const spMax = r.spMax || 220;
    for (let k = 0; k < count; k++) {
      let a;
      let sp;
      if (r.pattern === 1) { // кольцо
        a = (k / count) * Math.PI * 2;
        sp = spMin + Math.random() * (spMax - spMin) * 0.5;
      } else if (r.pattern === 2) { // искры-штрихи
        a = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        sp = spMin + Math.random() * (spMax - spMin);
      } else if (r.pattern === 3) { // двойное кольцо
        const ring = k % 2;
        a = (Math.floor(k / 2) / (count / 2)) * Math.PI * 2;
        sp = ring === 0 ? spMin + Math.random() * 20 : spMax - 30 + Math.random() * 30;
      } else { // сфера
        a = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        sp = spMin + Math.random() * (spMax - spMin);
      }
      const useWhite = Math.random() < 0.18;
      const useAlt = !useWhite && Math.random() < 0.22;
      fw.particles.push({
        x: r.x,
        y: r.y,
        px: r.x,
        py: r.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        age: 0,
        life: 1.5 + Math.random() * 1.0,
        color: useWhite ? '#ffffff' : (useAlt ? col2 : r.color),
        size: r.pattern === 2 ? (1.4 + Math.random() * 1.2) : (1.8 + Math.random() * 1.4),
        twinkle: r.twinkle && Math.random() < 0.5,
        twinklePhase: Math.random() * Math.PI * 2,
        streak: r.pattern === 2,
      });
    }
    // Вспышка (размер зависит от яруса).
    const fr = r.flashR || 60;
    fw.flashes.push({ x: r.x, y: r.y, age: 0, life: 1.0 + Math.random() * 0.5, color: r.color, radius: fr + Math.random() * (fr * 0.35) });
    this._scheduleFireworkSound(r.tier || 1);
    // Дымка после взрыва (больше для высоких ярусов).
    const smokeN = r.tier === 3 ? 16 : (r.tier === 2 ? 13 : 10);
    for (let k = 0; k < smokeN; k++) {
      fw.smoke.push({
        x: r.x,
        y: r.y,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 60,
        age: 0,
        life: 1.6 + Math.random() * 1.0,
        size: (r.tier === 3 ? 20 : (r.tier === 2 ? 17 : 14)) + Math.random() * 12,
      });
    }
  }

  _updateFireworks(dt) {
    const fw = this._fw;
    const night = this.getNightFactor();
    // Окно накопления нажатий кнопки.
    if (fw.pressWindow > 0) {
      fw.pressWindow -= dt;
      if (fw.pressWindow <= 0) { fw.pressWindow = 0; fw.pressCount = 0; }
    }
    if (reducedMotion()) {
      fw.queue.length = 0;
      fw.rockets.length = 0;
      fw.particles.length = 0;
      fw.smoke.length = 0;
      fw.flashes.length = 0;
      fw.soundQueue.length = 0;
      fw.activeSounds = 0;
      return;
    }
    // Авто-салют — только при включённом празднике и ясной погоде; ручной запуск (launchFirework) работает всегда.
    fw.next -= dt;
    if (fw.next <= 0) {
      if (this.holidayOn && this.weather === 'clear') {
        this._scheduleFirework(night);
        const scale = night > 0.55 ? 1.0 : (night > 0.2 ? 1.25 : 1.5);
        fw.next = (7 + Math.random() * 5) * scale;
      } else {
        // Праздник выключен: авто-залпов нет, таймер ждёт (после включения первый залп — через 1.5–3 с).
        fw.next = 1.5 + Math.random() * 1.5;
      }
    }
    // Очередь.
    for (let i = fw.queue.length - 1; i >= 0; i--) {
      const q = fw.queue[i];
      q.delay -= dt;
      if (q.delay <= 0) {
        fw.rockets.push(this._makeRocket(q));
        fw.queue[i] = fw.queue[fw.queue.length - 1];
        fw.queue.pop();
      }
    }
    // Ракеты (гравитация меньше — выше поднимаются).
    const g = 150;
    for (let i = fw.rockets.length - 1; i >= 0; i--) {
      const r = fw.rockets[i];
      r.px = r.x; r.py = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += g * dt;
      r.age += dt;
      // дымный след у ракеты
      if (Math.random() < 0.75) {
        fw.smoke.push({ x: r.x, y: r.y, vx: (Math.random() - 0.5) * 6, vy: 8 + Math.random() * 6, age: 0, life: 0.55 + Math.random() * 0.3, size: 2.0 + Math.random() * 1.6 });
      }
      if (r.vy >= 0 || r.y <= r.peakY || r.age >= r.life) {
        this._explodeRocket(r, night);
        fw.rockets[i] = fw.rockets[fw.rockets.length - 1];
        fw.rockets.pop();
      }
    }
    // Частицы.
    const drag = Math.pow(0.96, dt * 60);
    for (let i = fw.particles.length - 1; i >= 0; i--) {
      const p = fw.particles[i];
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= drag;
      p.vy = p.vy * drag + 32 * dt;
      p.age += dt;
      if (p.twinkle) p.twinklePhase += dt * 9;
      if (p.age >= p.life) {
        fw.particles[i] = fw.particles[fw.particles.length - 1];
        fw.particles.pop();
      }
    }
    // Дым.
    for (let i = fw.smoke.length - 1; i >= 0; i--) {
      const s = fw.smoke[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.age += dt;
      if (s.age >= s.life) {
        fw.smoke[i] = fw.smoke[fw.smoke.length - 1];
        fw.smoke.pop();
      }
    }
    // Вспышки.
    for (let i = fw.flashes.length - 1; i >= 0; i--) {
      const fl = fw.flashes[i];
      fl.age += dt;
      if (fl.age >= fl.life) {
        fw.flashes[i] = fw.flashes[fw.flashes.length - 1];
        fw.flashes.pop();
      }
    }
    // Отложенные звуки взрывов.
    for (let i = fw.soundQueue.length - 1; i >= 0; i--) {
      const s = fw.soundQueue[i];
      s.delay -= dt;
      if (s.delay <= 0) {
        if (fw.activeSounds < 4 && this.sound) {
          this.sound.playFirework(s.tier, s.volume);
          fw.activeSounds++;
          const fwRef = fw;
          setTimeout(() => { fwRef.activeSounds = Math.max(0, fwRef.activeSounds - 1); }, 420);
        }
        fw.soundQueue[i] = fw.soundQueue[fw.soundQueue.length - 1];
        fw.soundQueue.pop();
      }
    }
    // Ограничения.
    if (fw.smoke.length > 500) fw.smoke.length = 500;
    if (fw.particles.length > 800) fw.particles.length = 800;
    if (fw.flashes.length > 25) fw.flashes.length = 25;
    if (fw.rockets.length > 24) fw.rockets.length = 24;
  }

  _drawFireworks(ctx, night) {
    const fw = this._fw;
    if (reducedMotion()) return;
    // Дым.
    ctx.save();
    for (let i = 0; i < fw.smoke.length; i++) {
      const s = fw.smoke[i];
      const t = s.age / s.life;
      const a = (1 - t) * 0.42;
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(210, 215, 230, 1)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1 + t * 1.0), 0, Math.PI * 2);
      ctx.fill();
    }
    // Вспышки.
    for (let i = 0; i < fw.flashes.length; i++) {
      const fl = fw.flashes[i];
      const t = fl.age / fl.life;
      const a = (1 - t) * (0.98 + night * 0.02);
      if (a <= 0) continue;
      const rad = fl.radius * (1 + t * 1.8);
      const grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rad);
      grad.addColorStop(0, colorAlpha('#ffffff', a));
      grad.addColorStop(0.25, colorAlpha(fl.color, a * 0.9));
      grad.addColorStop(0.6, colorAlpha(fl.color, a * 0.35));
      grad.addColorStop(1, colorAlpha(fl.color, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ракеты.
    ctx.lineCap = 'round';
    for (let i = 0; i < fw.rockets.length; i++) {
      const r = fw.rockets[i];
      const t = r.age / r.life;
      const a = 1 - t * 0.35;
      ctx.globalAlpha = a * (0.75 + night * 0.25);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.8;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(r.px, r.py);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Частицы.
    const baseAlpha = 0.82 + night * 0.18;
    for (let i = 0; i < fw.particles.length; i++) {
      const p = fw.particles[i];
      const t = p.age / p.life;
      let a = Math.pow(1 - t, 1.3) * baseAlpha;
      if (p.twinkle) {
        const flick = 0.65 + 0.35 * Math.sin(p.twinklePhase);
        a *= flick;
      }
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.streak ? 6 : 9;
      ctx.fillStyle = p.color;
      if (p.streak) {
        ctx.lineWidth = p.size * 1.3;
        ctx.strokeStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.0, 0, Math.PI * 2);
      ctx.fill();
      // хвост-штрих
      ctx.shadowBlur = 0;
      ctx.globalAlpha = a * 0.55;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.9;
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  /** Вертикальная привязка дальнего плана к линии горизонта (528) с ослабленным zoom < 1. */
  _adjustFarY(y, zoom) {
    const z = Math.max(0.001, zoom || 1);
    const factor = Math.max(1, z) / z; // 1 при zoom>=1, 1/zoom при zoom<1
    return 528 + (y - 528) * factor;
  }

  _farVerticalScale(zoom) {
    const z = Math.max(0.001, zoom || 1);
    return Math.max(1, z) / z;
  }

  renderBackground(ctx, viewport, camera, elapsed) {
    const pal = this.getWorldPalette();
    const morning = this.getMorningFactor();
    const night = this.getNightFactor();
    setAnimTime(elapsed);
    setSceneNight(night);
    const sunset = this.getSunsetFactor();
    const b = {
      left: viewport.worldVisLeft,
      right: viewport.worldVisRight,
      top: viewport.worldVisTop,
      bottom: viewport.worldVisBottom,
      width: viewport.worldVisRight - viewport.worldVisLeft,
      height: viewport.worldVisBottom - viewport.worldVisTop,
    };
    const camX = camera.x;
    const viewLeft = camX + b.left - 340;
    const viewRight = camX + b.right + 340;

    // 1. Небесный градиент (бесшовно покрывает даже максимальное отдаление zoom = 0.54!).
    ctx.save();
    const skyTop = Math.min(-260, b.top - 80);
    const skyKey = `${skyTop}|${pal.skyTop}|${pal.skyMid}|${pal.skyBottom}|${this.weather}|${this._weatherDim.toFixed(2)}`;
    if (this._skyGradKey !== skyKey) {
      const skyGrad = ctx.createLinearGradient(0, skyTop, 0, GROUND_Z_MIN + 20);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(0.4, pal.skyMid);
      skyGrad.addColorStop(0.72, pal.skyMid);
      skyGrad.addColorStop(1, pal.skyBottom);
      this._skyGrad = skyGrad;
      this._skyGradKey = skyKey;
    }
    ctx.fillStyle = this._skyGrad;
    const skyBottom = Math.max(GROUND_Z_MIN + 240, b.bottom + 240);
    ctx.fillRect(b.left - 120, b.top - 120, b.width + 240, skyBottom - (b.top - 120));

    // Нежное золотисто-розовое утреннее сияние у горизонта!
    if (morning > 0.04) {
      if (!this._morningGrad) {
        const mGrad = ctx.createLinearGradient(0, 220, 0, GROUND_Z_MIN + 10);
        mGrad.addColorStop(0, 'rgba(255, 214, 170, 0)');
        mGrad.addColorStop(1, 'rgba(255, 224, 178, 0.42)');
        this._morningGrad = mGrad;
      }
      ctx.save();
      ctx.globalAlpha = morning;
      ctx.fillStyle = this._morningGrad;
      ctx.fillRect(b.left - 120, 220, b.width + 240, GROUND_Z_MIN - 200);
      ctx.restore();
    }

    // 2. Мерцающие звёзды.
    if (night > 0.05) {
      for (const st of WORLD_STARS) {
        if (st.x < b.left - 40 || st.x > b.right + 40 || st.y < b.top - 40 || st.y > 410) continue;
        const tw = 0.5 + 0.5 * Math.sin(elapsed * 2.8 + st.phase);
        ctx.fillStyle = `rgba(255, 252, 232, ${(night * tw * 0.92).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r * (0.85 + tw * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const fs = this._farVerticalScale(viewport.zoom); // единый масштаб дальнего плана
    // 3. Солнце / восходящее утреннее солнышко / полумесяц.
    const celBaseX = viewport.isPortrait ? 510 : 250;
    const baseTop = -viewport.offsetY / Math.max(0.001, viewport.scale);
    const celBaseYRaw = (viewport.isPortrait ? Math.max(baseTop + 195, 18) : 118) + morning * 46;
    const celBaseY = this._adjustFarY(celBaseYRaw, viewport.zoom);
    const celX = celBaseX - (camX - 4480) * 0.018 + morning * 90;
    // При непогоде солнце/луна плавно скрываются (прозрачность × (1 − weatherAmt)).
    const celVis = Math.max(0, 1 - this.weatherAmt);
    if (celVis > 0.02) {
      this._drawCelestial(ctx, celX, celBaseY, night, Math.max(sunset, morning * 0.62), elapsed, viewport.zoom, celVis);
    }

    // 4. Нежная пастельная радуга (особенно свежая утром и днём!); при непогоде скрывается.
    if (this.rainbowVisible && celVis > 0.02) {
      const rbAlpha = Math.max(0.06, 0.38 - night * 0.32 + sunset * 0.08 + morning * 0.14) * celVis;
      this._drawRainbow(ctx, 790 - (camX - 4480) * 0.032, this._adjustFarY(498, viewport.zoom), 465, rbAlpha, viewport.zoom);
    }

    // 5. Далёкие заснеженные горы и замок Кантерлот.
    this._drawMountainsAndCanterlot(ctx, pal, night, camX * 0.024, b, viewport.zoom);
    // 5а. Мягкая искорка-подсказка на воротах замка: клик/тап по башне → холл замка.
    {
      const cr = this.getCastleTowerRect(viewport, camera);
      const fs = this._farVerticalScale(viewport.zoom || 1);
      const topY = 528 - 528 * fs;
      const gateX = cr.x0 + (1038 - (1038 - 95 * 0.88)) * fs;
      const gateY = topY + (198 + 13 * 0.88) * fs;
      const pulse = 0.7 + 0.3 * Math.sin(elapsed * 3.4);
      ctx.save();
      const glow = ctx.createRadialGradient(gateX, gateY, 1, gateX, gateY, 34 * fs);
      glow.addColorStop(0, `rgba(255, 238, 168, ${(0.5 * pulse).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 238, 168, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gateX, gateY, 34 * fs, 0, Math.PI * 2);
      ctx.fill();
      const r = (4 + pulse * 2.2) * fs;
      ctx.fillStyle = '#fff6c8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.36;
        const a = (i * Math.PI) / 4 + elapsed * 0.6;
        const px = gateX + Math.cos(a) * rad;
        const py = gateY + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5б. Высокие перистые облака и мягкая гряда облаков у горизонта — глубина неба.
    this._drawHighClouds(ctx, b, camX, pal, elapsed, viewport.zoom);
    this._drawDistantCloudBanks(ctx, b, camX, pal, elapsed, viewport.zoom);

    // 6. Плывущие облака-завитки (широкий цикл 2700 px под zoom = 0.54!).
    // При prefers-reduced-motion облака стоят на месте.
    const cloudElapsed = reducedMotion() ? 0 : elapsed;
    const windDrift = reducedMotion() ? 0 : this._windDrift;
    const cloudSizeMul = 1 + this._rainAmt * 0.28;
    for (const cl of SWIRL_CLOUDS) {
      if (cl.y < b.top - 100) continue;
      const span = 2700;
      const cx = ((((cl.x + cloudElapsed * cl.speed + windDrift * cl.speed * WIND_LIMITS.swirlDrift - camX * 0.14 + 680) % span) + span) % span) - 680;
      this._drawSwirlCloud(ctx, cx, this._adjustFarY(cl.y, viewport.zoom), cl.s * fs * cloudSizeMul, pal.cloudFill, pal.cloudShade, night);
    }
    // При дожде — дополнительный плотный тёмный слой туч, чтобы дождь шёл из облаков.
    this._drawRainClouds(ctx, b, camX, pal, elapsed, viewport.zoom);

    // 7. Дальние и средние холмы Понивилля (с лесной грядой и домиками).
    this._drawRollingHills(ctx, pal, night, camX * 0.24, b);

    // 7б. Лёгкая дымка у подножия холмов — мягкий переход от неба к полянке.
    const hazeKey = `${pal.skyBottom}|${pal.hillMid}|${Math.round(night * 10)}`;
    if (this._hazeGradKey !== hazeKey) {
      const hg = ctx.createLinearGradient(0, 430, 0, 552);
      hg.addColorStop(0, colorAlpha(pal.skyBottom, 0));
      hg.addColorStop(0.6, colorAlpha(pal.skyBottom, 0.1 * (1 - night * 0.5)));
      hg.addColorStop(1, colorAlpha(pal.skyBottom, 0.32 * (1 - night * 0.45)));
      this._hazeGrad = hg;
      this._hazeGradKey = hazeKey;
    }
    ctx.fillStyle = this._hazeGrad;
    ctx.fillRect(b.left - 120, 430, b.width + 240, 130);

    // Салют поверх неба и облаков, за персонажами/UI.
    this._drawFireworks(ctx, night);

    ctx.restore();

    // === Мировое пространство (камера смещена на -camX, -camera.y) ===
    ctx.save();
    ctx.translate(-camX, -camera.y);

    // Нижняя граница в мировых координатах (с учётом camera.y!) + запас 240 px,
    // чтобы земля/трава всегда перекрывали нижний край экрана при любом зуме и панораме.
    const bottomWorld = camera.y + b.bottom + 240;

    // 8. Глубокая 2.5D-полянка 9 биомов + дорожка + брусчатка Понивилля!
    this._drawMeadowGround(ctx, pal, night, viewLeft, viewRight, bottomWorld);

    // 9. Декорации всех 16 богатых зон (густой лес, огромный 2-рядный Понивилль, сакуры, звёздная опушка!).
    // Праздничный декор (флаг + сезон: зима — Новый год, весна — День святого Валентина, лето — День города,
    // осень — Хэллоуин): крючки внутри отрисовки домов/елей, без кэша статики.
    const holidaySw = this.getSeasonWeights();
    const holidayWin = this.holidayOn && holidaySw[3] > 0.5;
    const holidaySpring = this.holidayOn && holidaySw[0] > 0.5;
    const holidaySummer = this.holidayOn && holidaySw[1] > 0.5;
    const holidayAutumn = this.holidayOn && holidaySw[2] > 0.5;
    holidayHooks.active = holidayWin || holidaySpring || holidaySummer || holidayAutumn;
    holidayHooks.kind = holidaySpring ? 'spring' : holidaySummer ? 'summer' : holidayAutumn ? 'autumn' : 'winter';
    holidayHooks.time = elapsed;
    renderSixteenZones(this, ctx, pal, night, elapsed, viewLeft, viewRight, bottomWorld);
    holidayHooks.active = false;
    // 9а. Зимние сезонные объекты (зима всегда, не только праздник): снеговики, сани с подарками,
    // ледяные фигуры, снегири на фонарях. В праздник — нарядные; не в кэше, при смене сезона исчезают сразу.
    // Стоячие объекты (снеговики, сани, ледяные фигуры, ёлка/арка/шатёр/тыква) собираются в depthItems
    // и рисуются вместе с пони в порядке глубины (renderDepthSorted) — ближний перекрывает дальнего.
    this._depthItems.length = 0;
    const depthItems = this._depthItems;
    if (holidaySw[3] > 0.5) drawWinterSeasonWorld(ctx, night, elapsed, viewLeft, viewRight, holidayWin, depthItems);
    // 9б. Отдельный праздничный проход поверх статики (ёлка/арка/тыква/шатёр на площади, гирлянды, снежинки/сердечки/флажки/листья).
    // Не в кэше: при выключении или смене сезона исчезает в том же кадре. Стоячие объекты идут в depthItems.
    if (holidayWin) drawHolidayWinterWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems);
    else if (holidaySpring) drawHolidaySpringWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems);
    else if (holidaySummer) drawHolidaySummerWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems);
    else if (holidayAutumn) drawHolidayAutumnWorld(ctx, night, elapsed, viewLeft, viewRight, depthItems);

    // 10. Интерактивные яблони!
    for (const tree of APPLE_TREES) {
      if (tree.x + 260 >= viewLeft && tree.x - 260 <= viewRight) {
        this._drawAppleTree(ctx, tree, pal, this.treeShake.get(tree.id) || 0, night);
      }
    }

    // 11. Все интерактивные предметы и физические аттракционы мира!
    for (const prop of WORLD_PROPS) {
      if (prop.x + 200 < viewLeft || prop.x - 200 > viewRight) continue;
      const pulse = this.propPulse.get(prop.id) || 0;
      if (['bunny', 'birdhouse', 'crystal', 'duck', 'fountain', 'clock', 'rainbow_lift', 'trampoline'].includes(prop.kind)) continue;
      if (prop.kind === 'slide') drawPvSlide(ctx, prop, night);
      else if (prop.kind === 'swing') drawPvSwingFrame(ctx, prop, this.getSwingAngle(prop.id, elapsed), night);
      else if (prop.kind === 'carousel') drawPvCarousel(ctx, prop, elapsed, this.carouselBoost, night);
      else if (prop.kind === 'seesaw') drawPvSeesaw(ctx, prop, this.seesawTilt.get(prop.id) || 0, night);
      else if (prop.kind === 'party_cannon') drawPvPartyCannon(ctx, prop, pulse, night);
      else if (prop.kind === 'bubble_machine') drawPvBubbleMachine(ctx, prop, pulse, elapsed, night);
      else if (prop.kind === 'geyser') drawPvGeyser(ctx, prop, pulse, elapsed);
      else if (prop.kind === 'mailbox') drawPvMailbox(ctx, prop, pulse, night);
      else if (prop.kind === 'telescope_star') drawPvTelescope(ctx, prop, pulse, night);
      else drawInteractiveWorldProp(ctx, prop, pulse, this.flowerStage.get(prop.id) || 0, elapsed, night);
    }

    // 12. Мягкие золотистые искорки-подсказки на всех 6 входных дверях (включая небесную дверь Клаудоминиума!).
    for (const door of OUTDOOR_DOORS) {
      if (door.x + 120 < viewLeft || door.x - 120 > viewRight) continue;
      const pulse = 9.2 + Math.sin(elapsed * 4.2 + door.x * 0.01) * 2.6;
      drawDoorSparkle(ctx, door.x + door.width * 0.24, door.y + 8, pulse, door.accent || '#fff08a');
    }

    // 13. Листья/лепестки/пыльца, сдуваемые сильным ветром (сезонно, только при силе ≥ 2).
    this._drawWindLeaves(ctx, viewLeft, viewRight, night, elapsed);

    ctx.restore();
  }

  _drawPlatform(ctx, plat, py, pal, night, elapsed) {
    if (plat.visual === 'cloud') {
      this._drawCloudPlatform(ctx, plat, py, pal, elapsed);
    } else if (plat.bouncy || plat.visual?.startsWith('tramp_')) {
      drawPvTrampoline(ctx, plat, py, elapsed, night);
    } else if (plat.visual === 'log_bridge') {
      drawPvLogBridge(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'cloud_terrace') {
      ctx.fillStyle = pal.cloudFill;
      ctx.strokeStyle = pal.cloudShade;
      ctx.lineWidth = 3;
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const cx = plat.x + 18 + (i * (plat.width - 36)) / steps;
        const r = i === 0 || i === steps ? 28 : 34 + (i % 2) * 8;
        ctx.beginPath(); ctx.arc(cx, py + 16, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillRect(plat.x + 14, py - 2, plat.width - 28, 30);
    } else if (plat.visual === 'stump') {
      this._drawMossyStump(ctx, plat.x, py, plat.width, night);
    } else if (plat.id === 'cart_farm' || plat.visual === 'cart') {
      this._drawCiderCart(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'bench') {
      this._drawBench(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'balcony' || plat.id === 'branch_library') {
      this._drawLibraryBalcony(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'branch') {
      this._drawBranch(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'hay') {
      this._drawHayBales(ctx, plat.x, py, plat.width, night);
    } else if (plat.visual === 'patio') {
      this._drawBakeryPatio(ctx, plat.x, py, plat.width, plat.id === 'terrace_boutique', night);
    } else if (plat.visual === 'bridge') {
      this._drawLavenderBridge(ctx, plat.x, py, plat.width, night);
    }
  }

  /**
   * Единый проход по глубине: пони и стоячие декор-объекты (ёлка, снеговики, сани, ледяные фигуры,
   * арка/тыква/шатёр и т.п.) сортируются по базовой точке на земле (z), дальние — раньше, ближние — позже.
   * Глубина пони берётся по её z (точка опоры/тень), а не по высоте прыжка (y = z - alt).
   * @param {CanvasRenderingContext2D} ctx
   * @param {Array} ponies видимые пони (отсортированные или нет — пересортируются здесь)
   * @param {object} ponyRenderer
   * @param {number} elapsed
   * @param {number} viewLeft
   * @param {number} viewRight
   * @param {Array} platforms активные платформы
   */
  renderDepthSorted(ctx, ponies, ponyRenderer, elapsed, viewLeft, viewRight, platforms) {
    const items = this._depthItems;
    for (const pony of ponies) {
      if (pony.x + 190 < viewLeft || pony.x - 190 > viewRight) continue;
      items.push({ z: pony.z, pony });
    }
    // Стабильная сортировка по глубине: при равном z пони остаётся после декора (как раньше).
    for (let i = 0; i < items.length; i++) items[i]._ord = i;
    items.sort((a, b) => (a.z - b.z) || (a._ord - b._ord));
    for (const it of items) {
      if (it.pony) ponyRenderer.render(ctx, it.pony, elapsed, platforms);
      else it.draw(ctx);
    }
    items.length = 0;
  }

  /** Отрисовка всех 2.5D-платформ (пенёк, скамейки, тюки сена, тележка, террасы, мостик, ветки, балкон, облака). */
  renderPlatforms(ctx, platforms, elapsed, viewLeft, viewRight, depthItems = null) {
    const pal = this.getPalette();
    const night = this.getNightFactor();
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (const plat of platforms) {
      if (plat.x + plat.width + 60 < viewLeft || plat.x - 60 > viewRight) continue;
      const py = plat.z - plat.alt;
      if (depthItems) {
        depthItems.push({ z: plat.z, draw: (c) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; this._drawPlatform(c, plat, py, pal, night, elapsed); c.restore(); } });
        continue;
      }
      this._drawPlatform(ctx, plat, py, pal, night, elapsed);
    }
    ctx.restore();
  }

  _drawCelestial(ctx, x, y, night, sunset, elapsed, zoom = 1, vis = 1) {
    const fs = this._farVerticalScale(zoom);
    const r = 42 * fs;
    const sunAlpha = Math.max(0, 1 - night * 1.45) * vis;
    if (sunAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = sunAlpha;
      const sunY = y + sunset * 78 * fs;
      const glow = ctx.createRadialGradient(x, sunY, r * 0.4, x, sunY, r * 2.8);
      glow.addColorStop(0, sunset > 0.3 ? 'rgba(255, 198, 128, 0.72)' : 'rgba(255, 250, 200, 0.78)');
      glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, sunY, r * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = lerpColor('#fff6b3', '#ffbd6e', sunset);
      ctx.beginPath();
      ctx.arc(x, sunY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (night > 0.15) {
      const mAlpha = ((night - 0.15) / 0.85) * vis;
      const mx = x + 28 * fs;
      const my = y + 4 * fs;
      const R = 35 * fs;
      ctx.save();
      ctx.globalAlpha = mAlpha;
      const glow = ctx.createRadialGradient(mx, my, 10 * fs, mx, my, (102 + Math.sin(elapsed * 2) * 5) * fs);
      glow.addColorStop(0, 'rgba(232, 238, 255, 0.56)');
      glow.addColorStop(1, 'rgba(180, 200, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, 108 * fs, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(mx, my, R, 1.118, Math.PI * 2 - 1.118, false);
      ctx.arc(mx + 0.4 * R, my, 0.9 * R, -1.529, 1.529, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  _drawRainbow(ctx, cx, cy, r, alpha, zoom = 1) {
    if (!this.rainbowVisible) return;
    const fs = this._farVerticalScale(zoom);
    const R = r * fs;
    const band = 9.2 * fs;
    const colors = ['#ff6b78', '#ffad52', '#fff066', '#6be07d', '#5ec8ff', '#a87dff'];
    // Мягкое свечение вокруг радуги.
    ctx.save();
    ctx.globalAlpha = alpha * 0.22;
    ctx.lineWidth = 26 * fs;
    ctx.lineCap = 'round';
    for (let i = 0; i < colors.length; i++) {
      ctx.strokeStyle = colors[i];
      ctx.beginPath();
      ctx.arc(cx, cy, R - i * band, Math.PI * 1.07, Math.PI * 1.93);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 10 * fs;
    ctx.lineCap = 'round';
    for (let i = 0; i < colors.length; i++) {
      ctx.strokeStyle = colors[i];
      ctx.beginPath();
      ctx.arc(cx, cy, R - i * band, Math.PI * 1.07, Math.PI * 1.93);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawMountainsAndCanterlot(ctx, pal, night, px, b, zoom = 1) {
    const cache = this._getMountainBackdropCache(pal, night);
    const fs = this._farVerticalScale(zoom); // единый коэффициент для X и Y
    const MW = cache.canvas.width;
    const MH = cache.canvas.height;
    const width = MW * fs;
    const height = MH * fs;
    // Вертикальная привязка к горизонту: при zoom<1 сдвигаем весь блок вверх (трансляция),
    // размер масштабируется равномерно по обеим осям (без растяжения).
    const topY = 528 - 528 * fs;
    ctx.drawImage(cache.canvas, -px, topY, width, height);
  }

  /**
   * Прямоугольник башни замка Кантерлот в экранных логических координатах (фоновый слой).
   * Замок нарисован в кэше фона в точке (1038, 198) с масштабом 0.88; кэш 3200x560
   * выводится со сдвигом параллакса -camera.x * 0.024 и масштабом fs (как в renderBackground).
   */
  getCastleTowerRect(viewport, camera) {
    const zoom = (viewport && viewport.zoom) || 1;
    const fs = this._farVerticalScale(zoom);
    const topY = 528 - 528 * fs;
    const px = ((camera && camera.x) || 0) * 0.024;
    const x0 = -px + (1038 - 95 * 0.88) * fs;
    const x1 = -px + (1038 + 95 * 0.88) * fs;
    const y0 = topY + (198 - 172 * 0.88) * fs;
    const y1 = topY + (198 + 62 * 0.88) * fs;
    return { x0, y0, x1, y1 };
  }

  hitTestCastleTower(sx, sy, viewport, camera) {
    if (!viewport || !camera) return false;
    const r = this.getCastleTowerRect(viewport, camera);
    return sx >= r.x0 && sx <= r.x1 && sy >= r.y0 && sy <= r.y1;
  }

  _getMountainBackdropCache(pal, night) {
    const MW = 3200;
    const MH = 560;
    // Грубый фиксированный бакет (0..3 = утро/день/вечер/ночь) — кэш не пересобирается во время плавного перехода.
    const bucket = this.getPhaseBucket();
    const key = `mb|${bucket}|${MW}x${MH}`;
    if (this._mountainBackdropCache && this._mountainBackdropCache.key === key) {
      return this._mountainBackdropCache;
    }
    const c = document.createElement('canvas');
    c.width = MW;
    c.height = MH;
    const cc = c.getContext('2d');
    cc.save();
    cc.setTransform(1, 0, 0, 1, 0, 0);
    cc.clearRect(0, 0, MW, MH);
    cc.restore();

    const drawPeak = (x, baseY, w, h, color, snowColor) => {
      cc.save();
      cc.fillStyle = colorAlpha('#1a1230', 0.12 + night * 0.08);
      cc.beginPath();
      cc.ellipse(x, baseY + 4, w * 0.46, 8, 0, 0, Math.PI * 2);
      cc.fill();
      cc.fillStyle = color;
      cc.beginPath();
      cc.moveTo(x - w * 0.5, baseY);
      cc.quadraticCurveTo(x - w * 0.17, baseY - h * 0.96, x, baseY - h);
      cc.quadraticCurveTo(x + w * 0.17, baseY - h * 0.96, x + w * 0.5, baseY);
      cc.closePath();
      cc.fill();
      cc.save();
      cc.clip();
      cc.strokeStyle = colorAlpha('#000000', 0.12 + night * 0.06);
      cc.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        const t = (i + 1) / 6;
        cc.beginPath();
        cc.moveTo(x - w * (0.42 - t * 0.35), baseY - h * t * 0.85);
        cc.lineTo(x - w * (0.05 + t * 0.12), baseY - h * (t * 0.85 + 0.08));
        cc.stroke();
      }
      cc.strokeStyle = colorAlpha('#ffffff', 0.16 - night * 0.08);
      cc.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const t = (i + 1) / 5;
        cc.beginPath();
        cc.moveTo(x + w * (0.08 + t * 0.1), baseY - h * t * 0.7);
        cc.lineTo(x + w * (0.28 + t * 0.08), baseY - h * (t * 0.7 + 0.1));
        cc.stroke();
      }
      cc.restore();
      if (snowColor) {
        cc.save();
        cc.beginPath();
        cc.moveTo(x - w * 0.5, baseY);
        cc.quadraticCurveTo(x - w * 0.17, baseY - h * 0.96, x, baseY - h);
        cc.quadraticCurveTo(x + w * 0.17, baseY - h * 0.96, x + w * 0.5, baseY);
        cc.closePath();
        cc.clip();
        cc.fillStyle = snowColor;
        cc.globalAlpha = 0.9;
        const sw = w * 0.46;
        const capY = baseY - h + h * 0.22;
        cc.beginPath();
        cc.moveTo(x - sw, baseY - h - 6);
        cc.lineTo(x + sw, baseY - h - 6);
        cc.lineTo(x + sw, capY + 24);
        cc.quadraticCurveTo(x + 70, capY - 2, x + 40, capY + 16);
        cc.quadraticCurveTo(x + 18, capY + 28, x, capY + 4);
        cc.quadraticCurveTo(x - 18, capY + 28, x - 40, capY + 16);
        cc.quadraticCurveTo(x - 70, capY - 2, x - sw, capY + 24);
        cc.closePath();
        cc.fill();
        cc.fillStyle = colorAlpha('#ffffff', 0.55 - night * 0.3);
        cc.beginPath();
        cc.ellipse(x - w * 0.08, baseY - h + 12, w * 0.16, 6, -0.4, 0, Math.PI * 2);
        cc.fill();
        cc.restore();
      }
      cc.restore();
    };

    cc.save();
    cc.globalAlpha = 0.42 - night * 0.08;
    cc.fillStyle = pal.mountainFar;
    cc.beginPath();
    cc.moveTo(0, MH);
    for (let x = 0; x <= MW; x += 60) {
      const y = 386 + Math.sin(x * 0.0026 + 0.7) * 46 + Math.cos(x * 0.0013 + 1.2) * 20;
      cc.lineTo(x, y);
    }
    cc.lineTo(MW, MH);
    cc.closePath();
    cc.fill();
    cc.restore();

    const haze1 = cc.createLinearGradient(0, 360, 0, 470);
    haze1.addColorStop(0, colorAlpha(pal.mountainFar, 0));
    haze1.addColorStop(0.5, colorAlpha(pal.mountainFar, 0.16 * (1 - night * 0.5)));
    haze1.addColorStop(1, colorAlpha(pal.mountainFar, 0));
    cc.fillStyle = haze1;
    cc.fillRect(0, 360, MW, 110);

    const farPeaks = [
      [300, 508, 520, 250],
      [760, 504, 560, 285],
      [1220, 508, 500, 240],
      [1700, 510, 580, 300],
      [2200, 506, 540, 265],
    ];
    for (const [x, base, w, h] of farPeaks) {
      cc.globalAlpha = 0.72;
      drawPeak(x, base, w, h, pal.mountainFar, pal.mountainSnow);
      cc.globalAlpha = 1;
    }

    const midPeaks = [
      [260, 518, 500, 200],
      [680, 520, 540, 225],
      [1120, 518, 480, 210],
      [1560, 522, 560, 230],
      [2040, 518, 520, 220],
    ];
    for (const [x, base, w, h] of midPeaks) {
      drawPeak(x, base, w, h, pal.mountainMid, null);
    }

    cc.save();
    cc.translate(1038, 198);
    cc.scale(0.88, 0.88);
    cc.globalAlpha = 0.94;
    cc.lineJoin = 'round';
    cc.lineWidth = 1.6;
    this._drawCanterlotCastleDetail(cc, pal, night);
    cc.restore();

    cc.save();
    cc.fillStyle = colorAlpha('#9fd6f5', 0.35 - night * 0.15);
    cc.beginPath();
    cc.ellipse(1040, 524, 130, 18, 0, 0, Math.PI * 2);
    cc.fill();
    cc.fillStyle = colorAlpha('#ffffff', 0.25 - night * 0.12);
    cc.beginPath();
    cc.ellipse(1010, 522, 46, 5, 0, 0, Math.PI * 2);
    cc.fill();
    cc.restore();

    cc.save();
    cc.fillStyle = pal.cloudFill;
    cc.globalAlpha = 0.45;
    for (const [cx, cy, w, h] of [[900, 150, 150, 24], [1180, 120, 180, 26], [1420, 170, 140, 20]]) {
      cc.beginPath();
      cc.ellipse(cx, cy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      cc.ellipse(cx - w * 0.25, cy + 3, w * 0.3, h * 0.4, 0, 0, Math.PI * 2);
      cc.ellipse(cx + w * 0.25, cy + 2, w * 0.3, h * 0.4, 0, 0, Math.PI * 2);
      cc.fill();
    }
    cc.restore();

    const baseHaze = cc.createLinearGradient(0, 490, 0, MH);
    baseHaze.addColorStop(0, colorAlpha(pal.skyBottom, 0));
    baseHaze.addColorStop(0.5, colorAlpha(pal.skyBottom, 0.18 * (1 - night * 0.5)));
    baseHaze.addColorStop(1, colorAlpha(pal.skyBottom, 0.35 * (1 - night * 0.4)));
    cc.fillStyle = baseHaze;
    cc.fillRect(0, 490, MW, MH - 490);

    this._mountainBackdropCache = { key, canvas: c };
    return this._mountainBackdropCache;
  }

  _drawCanterlotCastle(ctx, cx, cy, pal, night) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.88, 0.88);
    ctx.globalAlpha = 0.94;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.6;

    // Грубый фиксированный бакет (0..3) — кэш не пересобирается во время плавного перехода.
    const bucket = this.getPhaseBucket();
    const key = `castle|${bucket}|400x320`;
    if (!this._castleCache || this._castleCache.key !== key) {
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 320;
      const cctx = c.getContext('2d');
      cctx.save();
      cctx.setTransform(1, 0, 0, 1, 0, 0);
      cctx.clearRect(0, 0, c.width, c.height);
      cctx.restore();
      cctx.save();
      cctx.translate(200, 270);
      this._drawCanterlotCastleDetail(cctx, pal, night);
      cctx.restore();
      this._castleCache = { key, canvas: c };
    }
    ctx.drawImage(this._castleCache.canvas, -200, -270);
    ctx.restore();
  }

  _drawCanterlotCastleDetail(ctx, pal, night) {
    const wall = pal.castle;
    const wallShade = lerpColor(wall, '#5a4a7a', 0.22);
    const wallHi = lerpColor(wall, '#ffffff', 0.35);
    const roof = pal.castleRoof;
    const roofDark = lerpColor(roof, '#3a2a5a', 0.35);
    const stroke = lerpColor('#8ca4cc', '#4c5280', night * 0.65);
    const gold = lerpColor('#ffd966', '#ffe9a8', night * 0.2);
    const winGlow = lerpColor('#b2d0f5', '#ffe28a', Math.min(1, night * 1.4));
    const haze = colorAlpha('#ffffff', 0.08 + night * 0.04);

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = stroke;

    // Мягкая тень под замком (радиальный градиент, без чёрного прямоугольника).
    ctx.save();
    const cShadow = ctx.createRadialGradient(0, 26, 4, 0, 26, 92);
    cShadow.addColorStop(0, colorAlpha('#2a1f3d', 0.07 + night * 0.03));
    cShadow.addColorStop(1, colorAlpha('#2a1f3d', 0));
    ctx.fillStyle = cShadow;
    ctx.beginPath();
    ctx.ellipse(0, 26, 90, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();


    const tower = (x, y, w, h, fill) => {
      ctx.fillStyle = fill || wall;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
    };

    const coneRoof = (x, y, w, h, flag = true) => {
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x, y - h);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = colorAlpha(roofDark, 0.5);
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const t = i / 4;
        const yy = y - h * t;
        const hw = w * (1 - t);
        ctx.beginPath();
        ctx.moveTo(x - hw, yy);
        ctx.lineTo(x + hw, yy);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = colorAlpha('#ffffff', 0.25);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.35, y - h * 0.15);
      ctx.lineTo(x - w * 0.05, y - h * 0.85);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(x, y - h - 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
      if (flag) {
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y - h - 2);
        ctx.lineTo(x, y - h - 9);
        ctx.stroke();
        ctx.fillStyle = lerpColor('#ff7aa2', '#ffd966', 0.3);
        ctx.beginPath();
        ctx.moveTo(x, y - h - 9);
        ctx.lineTo(x + 6, y - h - 6);
        ctx.lineTo(x, y - h - 3);
        ctx.closePath();
        ctx.fill();
      }
    };

    const battlements = (x, y, w, step = 8) => {
      ctx.fillStyle = wall;
      for (let i = 0; i < w; i += step) {
        ctx.fillRect(x + i, y - 6, step * 0.55, 6);
      }
    };

    const windowArch = (x, y, w = 6, h = 10, glow = false) => {
      ctx.save();
      ctx.fillStyle = glow ? winGlow : lerpColor('#9fb7e8', '#cfe0ff', 0.4);
      ctx.globalAlpha = glow ? (0.75 + night * 0.2) : 0.7;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, [w * 0.5, w * 0.5, 2, 2]);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - w * 0.5, y - h * 0.5, w, h);
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.5);
      ctx.lineTo(x, y + h * 0.5);
      ctx.stroke();
    };

    // Основание — в цвет стен, без тёмного цоколя.
    tower(-78, 18, 156, 16, wall);

    // Боковые башни (не затемнённые, чтобы не было чёрных силуэтов).
    tower(-74, -52, 26, 70, wall);
    tower(48, -58, 26, 76, wall);

    // Средние башни.
    tower(-46, -72, 22, 90, wall);
    tower(24, -76, 22, 94, wall);

    // Центральный донжон.
    tower(-24, -108, 48, 126, wall);

    // Передняя стена-галерея.
    tower(-44, -16, 88, 34, wall);

    // Галереи между башнями убраны: полупрозрачные горизонтальные полосы давали дублирование при пересборке кэша.
    // (базовые стены и зубцы сохраняют силуэт замка)

    // Зубцы.
    battlements(-78, -52, 26);
    battlements(-46, -72, 22);
    battlements(24, -76, 22);
    battlements(-24, -108, 48);
    battlements(-44, -16, 88);

    // Крыши.
    coneRoof(-61, -52, 16, 26);
    coneRoof(61, -58, 16, 28);
    coneRoof(-35, -72, 14, 24);
    coneRoof(35, -76, 14, 26);
    coneRoof(0, -108, 28, 40);

    // Главный шпиль — цвет крыши, без затемнения, чтобы не чернел при пересборке кэша.
    ctx.save();
    ctx.strokeStyle = lerpColor(stroke, '#ffffff', 0.35);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-6, -148);
    ctx.lineTo(0, -170);
    ctx.lineTo(6, -148);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(0, -172, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Окна.
    const glow = night > 0.25;
    windowArch(0, -86, 8, 12, glow);
    windowArch(0, -58, 8, 12, glow);
    windowArch(-35, -48, 7, 10, glow);
    windowArch(35, -52, 7, 10, glow);
    windowArch(-61, -34, 6, 9, glow);
    windowArch(61, -36, 6, 9, glow);

    // Витражные акценты.
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (const [wx, wy, col] of [[-12, -30, '#f6a7d2'], [12, -30, '#a7d2f6'], [0, -14, '#ffe28a']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(wx - 3, wy - 4, 6, 8, 2);
      ctx.fill();
    }
    ctx.restore();

    // Ворота и ступени.
    ctx.save();
    ctx.fillStyle = lerpColor('#6b4a7a', '#3a2a4a', night * 0.6);
    ctx.beginPath();
    ctx.roundRect(-12, 4, 24, 18, [12, 12, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.stroke();
    // Ступени убраны: горизонтальные полосы дублировались при пересборке кэша.
    ctx.restore();

    // Лёгкая дымка расстояния (мягкая, без прямоугольного края).
    ctx.save();
    const hazeGrad = ctx.createRadialGradient(0, -70, 10, 0, -70, 150);
    hazeGrad.addColorStop(0, haze);
    hazeGrad.addColorStop(1, colorAlpha('#ffffff', 0));
    ctx.fillStyle = hazeGrad;
    ctx.beginPath();
    ctx.ellipse(0, -70, 120, 150, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Пышные кучевые облака у основания замка: скрывают резкий нижний/боковой срез,
    // вход/ворота в центре остаются видны. Рисуются после всех элементов замка.
    ctx.save();
    // Больше облаков: боковые кластеры и «море» снизу, центральный вход не закрыт.
    const puffClusters = [
      [-92, 16, 18], [-78, 22, 24], [-62, 18, 20], [-66, 34, 22],
      [-46, 24, 16], [-40, 42, 18], [-24, 44, 16],
      [0, 46, 14],
      [24, 44, 16], [40, 42, 18], [46, 24, 16],
      [62, 18, 20], [66, 34, 22], [78, 22, 24], [92, 16, 18],
      [-30, 30, 14], [30, 30, 14],
    ];
    const seaBumps = [
      [-80, 52, 16], [-55, 56, 18], [-30, 58, 20], [0, 60, 22],
      [30, 58, 20], [55, 56, 18], [80, 52, 16],
      [-95, 46, 14], [95, 46, 14],
    ];
    const shadowCol = pal.cloudShade;
    const baseCol = pal.cloudFill;
    const hiAlpha = 0.62 - night * 0.34;
    const drawPuff = (cx, cy, r, shadeAlpha) => {
      // Тень снизу/внутри.
      ctx.fillStyle = shadowCol;
      ctx.globalAlpha = shadeAlpha;
      ctx.beginPath();
      ctx.arc(cx + r * 0.15, cy + r * 0.4, r * 0.95, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.45, cy + r * 0.5, r * 0.7, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.5, cy + r * 0.45, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      // Основа: несколько округлостей.
      ctx.fillStyle = baseCol;
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.6, cy + r * 0.12, r * 0.78, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.6, cy + r * 0.08, r * 0.76, 0, Math.PI * 2);
      ctx.arc(cx, cy - r * 0.3, r * 0.68, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.3, cy - r * 0.45, r * 0.5, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy - r * 0.4, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      // Внутренняя тень для объёма.
      ctx.fillStyle = shadowCol;
      ctx.globalAlpha = 0.16 + night * 0.05;
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.15, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      // Блик сверху.
      ctx.fillStyle = colorAlpha('#ffffff', hiAlpha);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(cx - r * 0.25, cy - r * 0.5, r * 0.38, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.2, cy - r * 0.45, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Дымка по краю.
      ctx.globalAlpha = 0.28;
      const g = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.4);
      g.addColorStop(0, colorAlpha(baseCol, 0));
      g.addColorStop(0.65, colorAlpha(baseCol, 0.2));
      g.addColorStop(1, colorAlpha(baseCol, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const [cx, cy, r] of puffClusters) {
      drawPuff(cx, cy, r, 0.4 + night * 0.06);
    }
    for (const [cx, cy, r] of seaBumps) {
      drawPuff(cx, cy, r, 0.34 + night * 0.06);
    }
    ctx.restore();
  }

  /** Высокие перистые облака — самый дальний небесный план (лёгкий параллакс и очень медленный дрейф). */
  _drawHighClouds(ctx, b, camX, pal, elapsed = 0, zoom = 1) {
    const fs = this._farVerticalScale(zoom);
    const px = camX * 0.055;
    const span = 2600;
    const drift = reducedMotion() ? 0 : (((elapsed * 1.5 + this._windDrift * WIND_LIMITS.highDrift) % span) + span) % span;
    ctx.save();
    ctx.fillStyle = pal.cloudFill;
    ctx.globalAlpha = 0.3 + this.weatherAmt * 0.32;
    for (const [wx, wy, w, h] of [
      [120, 34, 150, 12], [540, 62, 190, 14], [980, 22, 130, 10], [1420, 78, 170, 13], [1880, 46, 160, 11],
      [260, -128, 180, 12], [820, -84, 150, 10], [1320, -156, 200, 13], [1760, -102, 140, 10],
    ]) {
      const x = ((((wx - px + drift + 300) % span) + span) % span) - 300;
      if (x + w * fs < b.left - 60 || x - w * fs > b.right + 60) continue;
      const y = this._adjustFarY(wy, zoom);
      const W = w * fs;
      const H = h * fs;
      ctx.beginPath();
      ctx.ellipse(x, y, W * 0.5, H * 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(x - W * 0.26, y + 3 * fs, W * 0.3, H * 0.38, 0, 0, Math.PI * 2);
      ctx.ellipse(x + W * 0.3, y + 2 * fs, W * 0.3, H * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Далёкая мягкая гряда облаков у горизонта (лёгкий параллакс и медленный дрейф). */
  _drawDistantCloudBanks(ctx, b, camX, pal, elapsed = 0, zoom = 1) {
    const fs = this._farVerticalScale(zoom);
    const px = camX * 0.06;
    const period = 2100;
    const drift = reducedMotion() ? 0 : (((elapsed * 1.1 + this._windDrift * WIND_LIMITS.bankDrift) % period) + period) % period;
    const banks = [
      { x: 120, y: this._adjustFarY(420, zoom), w: 330, h: 34 },
      { x: 760, y: this._adjustFarY(446, zoom), w: 400, h: 40 },
      { x: 1420, y: this._adjustFarY(410, zoom), w: 300, h: 30 },
      { x: 1880, y: this._adjustFarY(438, zoom), w: 280, h: 32 },
    ];
    const puffs = [
      [-0.28, -6, 0.44, 0.9], [0.06, -12, 0.5, 1.15], [0.34, -4, 0.34, 0.8], [-0.6, 2, 0.26, 0.6], [0.62, 2, 0.24, 0.58],
    ];
    const startTile = Math.floor((b.left - 400 + px) / period);
    const endTile = Math.ceil((b.right + 400 + px) / period);
    ctx.save();
    for (let tile = startTile; tile <= endTile; tile++) {
      for (let i = 0; i < banks.length; i++) {
        const bank = banks[i];
        const x = tile * period + bank.x - px + drift;
        const W = bank.w * fs;
        const H = bank.h * fs;
        if (x + W < b.left - 100 || x - W > b.right + 100) continue;
        ctx.fillStyle = pal.cloudFill;
        ctx.globalAlpha = 0.5 + this.weatherAmt * 0.3;
        ctx.beginPath();
        ctx.ellipse(x, bank.y + 6 * fs, W * 0.5, H * 0.5, 0, 0, Math.PI * 2);
        for (const [dx, dy, ww, hh] of puffs) {
          ctx.ellipse(x + W * dx, bank.y + dy * fs, W * ww * 0.5, H * hh * 0.55, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.fillStyle = pal.cloudShade;
        ctx.globalAlpha = 0.3 + this.weatherAmt * 0.25;
        ctx.beginPath();
        ctx.ellipse(x, bank.y + H * 0.34, W * 0.44, H * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /** Дополнительный плотный тёмный слой облаков при дожде (плавно по _rainAmt). */
  _drawRainClouds(ctx, b, camX, pal, elapsed = 0, zoom = 1) {
    const amt = this._rainAmt;
    if (amt <= 0.01) return;
    const fs = this._farVerticalScale(zoom);
    const px = camX * 0.19;
    const span = 2300;
    const drift = reducedMotion() ? 0 : (((elapsed * 4.5 + this._windDrift * WIND_LIMITS.rainDrift) % span) + span) % span;
    const fill = darkenColor(pal.cloudFill, 0.8);
    const shade = darkenColor(pal.cloudShade, 0.76);
    const clouds = [
      [90, 86, 1.55], [430, 148, 1.9], [840, 58, 1.45], [1230, 132, 1.75], [1660, 92, 1.65], [2010, 156, 1.8],
      [300, 236, 1.35], [980, 220, 1.5], [1480, 250, 1.4], [1900, 226, 1.45],
    ];
    const left = b.left - 600;
    const right = b.right + 600;
    ctx.save();
    ctx.globalAlpha = amt;
    const startTile = Math.floor((left - px - drift) / span) - 1;
    const endTile = Math.ceil((right - px - drift) / span) + 1;
    for (let tile = startTile; tile <= endTile; tile++) {
      for (let i = 0; i < clouds.length; i++) {
        const [cx, cy, s] = clouds[i];
        const x = tile * span + cx + drift - px;
        if (x < left || x > right) continue;
        // night = 1 приглушает белые блики — тучи выглядят темнее.
        this._drawSwirlCloud(ctx, x, this._adjustFarY(cy, zoom), s * fs, fill, shade, 1);
      }
    }
    ctx.restore();
  }

  _drawSwirlCloud(ctx, x, y, s, fill, shade, night = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(0, 12, 66, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    for (const [cx, cy, r] of [[-42, 4, 22], [-18, -10, 28], [16, -14, 30], [44, 0, 22], [6, 6, 26], [-58, 11, 13], [60, 9, 12]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Мягкие блики сверху — облака выглядят объёмнее.
    ctx.fillStyle = 'rgba(255,255,255,' + (0.5 - night * 0.32).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(-16, -24, 18, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(20, -30, 14, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shade;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-20, 4, 6, 0, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, -4, 7, Math.PI * 0.2, Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  _drawRollingHills(ctx, pal, night, px, b) {
    const midPx = px * 1.35;
    ctx.fillStyle = pal.hillFar;
    ctx.beginPath();
    ctx.moveTo(b.left - 80, GROUND_Z_MIN + 40);
    for (let x = b.left - 80; x <= b.right + 160; x += 64) {
      const y = 446 + Math.sin((x + px) * 0.0038) * 38 + Math.cos((x + px) * 0.0019) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(b.right + 160, GROUND_Z_MIN + 40);
    ctx.closePath();
    ctx.fill();

    // Лесная гряда на дальних холмах: две тональности силуэтов для глубины.
    const farTreeDark = darkenColor(pal.hillFar, 0.84 - night * 0.28);
    const farTreeMid = darkenColor(pal.hillFar, 0.93 - night * 0.28);
    const farStep = 44;
    const farFirst = Math.floor((b.left + px) / farStep) - 1;
    const farLast = Math.ceil((b.right + px) / farStep) + 1;
    for (let k = farFirst; k <= farLast; k++) {
      const x = k * farStep - px;
      const id = k;
      const r = hash2(id, 71);
      if (r < 0.3) continue;
      const wx = k * farStep;
      const y = 446 + Math.sin(wx * 0.0038) * 38 + Math.cos(wx * 0.0019) * 20 + 3;
      const h = 15 + hash2(id, 72) * 17;
      if (r > 0.68) {
        ctx.fillStyle = farTreeDark;
        ctx.beginPath();
        ctx.moveTo(x - h * 0.34, y);
        ctx.lineTo(x, y - h);
        ctx.lineTo(x + h * 0.34, y);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - h * 0.26, y - h * 0.42);
        ctx.lineTo(x, y - h * 1.28);
        ctx.lineTo(x + h * 0.26, y - h * 0.42);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = farTreeMid;
        ctx.beginPath();
        ctx.arc(x - h * 0.26, y - h * 0.36, h * 0.34, 0, Math.PI * 2);
        ctx.arc(x + h * 0.26, y - h * 0.4, h * 0.32, 0, Math.PI * 2);
        ctx.arc(x, y - h * 0.62, h * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = pal.hillMid;
    ctx.beginPath();
    ctx.moveTo(b.left - 80, GROUND_Z_MIN + 40);
    for (let x = b.left - 80; x <= b.right + 160; x += 48) {
      const y = 482 + Math.sin((x + midPx + 220) * 0.0052) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(b.right + 160, GROUND_Z_MIN + 40);
    ctx.closePath();
    ctx.fill();

    // Купы деревьев и живые изгороди на среднем холме.
    const midTreeDark = darkenColor(pal.hillMid, 0.84 - night * 0.28);
    const midTreeMid = darkenColor(pal.hillMid, 0.93 - night * 0.28);
    const midStep = 38;
    const midOffset = midPx + 220;
    const midFirst = Math.floor((b.left + midOffset) / midStep) - 1;
    const midLast = Math.ceil((b.right + midOffset) / midStep) + 1;
    for (let k = midFirst; k <= midLast; k++) {
      const x = k * midStep - midOffset;
      const id = k;
      const r = hash2(id, 83);
      if (r < 0.5) continue;
      const wx = k * midStep;
      const y = 482 + Math.sin(wx * 0.0052) * 24 + 3;
      const h = 11 + hash2(id, 84) * 12;
      if (r > 0.82) {
        ctx.fillStyle = midTreeDark;
        ctx.beginPath();
        ctx.moveTo(x - h * 0.32, y);
        ctx.lineTo(x, y - h);
        ctx.lineTo(x + h * 0.32, y);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - h * 0.24, y - h * 0.44);
        ctx.lineTo(x, y - h * 1.32);
        ctx.lineTo(x + h * 0.24, y - h * 0.44);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = midTreeMid;
        ctx.beginPath();
        ctx.arc(x - h * 0.24, y - h * 0.34, h * 0.32, 0, Math.PI * 2);
        ctx.arc(x + h * 0.24, y - h * 0.38, h * 0.3, 0, Math.PI * 2);
        ctx.arc(x, y - h * 0.58, h * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Далёкие силуэтные домики на среднем холме — согласованы с midPx и покрывают всю ширину при любом зуме!
    const period = 1600;
    const houses = [180, 620, 1080, 1460];
    const startTile = Math.floor((b.left - 160 + midPx) / period);
    const endTile = Math.ceil((b.right + 160 + midPx) / period);
    for (let tile = startTile; tile <= endTile; tile++) {
      for (const hx of houses) {
        const x = tile * period + hx - midPx;
        if (x < b.left - 120 || x > b.right + 120) continue;
        const y = 480 + Math.sin((x + midPx + 220) * 0.0052) * 22;
        ctx.fillStyle = lerpColor('#fff3dc', '#7d7ea8', night * 0.65);
        ctx.fillRect(x - 16, y - 20, 32, 22);
        ctx.fillStyle = lerpColor('#d98eb8', '#68598a', night * 0.65);
        ctx.beginPath();
        ctx.moveTo(x - 22, y - 18);
        ctx.quadraticCurveTo(x, y - 38, x + 22, y - 18);
        ctx.closePath();
        ctx.fill();
        if (night > 0.35) {
          ctx.fillStyle = `rgba(255, 224, 130, ${(night * 0.8).toFixed(2)})`;
          ctx.fillRect(x - 5, y - 12, 10, 8);
        }
      }
    }
  }

  /** Глубокая 2.5D-полянка с мягкой цветовой окраской 5 биомов и бесшовной дорожкой! */
  /** Зимние сугробы: группируются у дорожек, заборов, деревьев, домов и построек (не россыпь по полю). */
  _drawSnowDrifts(ctx, night, viewLeft, viewRight, weight) {
    const inView = (x) => x > viewLeft - 100 && x < viewRight + 100;
    // 1. Вдоль извилистой дорожки (по краям, не на середине).
    const startX = Math.max(340, Math.floor((viewLeft - 100) / 150) * 150);
    const endX = Math.min(20100, viewRight + 100);
    for (let x = startX; x <= endX; x += 150) {
      const idx = Math.round(x / 150);
      if (x > 9020 && x < 16640) continue;
      let nearBrook = false;
      for (const bx of SNOW_DRIFT_PATHS) if (Math.abs(x - bx) < 130) nearBrook = true;
      if (nearBrook) continue;
      const side = hash2(idx, 301) > 0.5 ? 1 : -1;
      const half = 40 * (0.86 + Math.sin(x * 0.005) * 0.14);
      const py = this._pathCenterY(x);
      const z = py + side * (half + 12 + hash2(idx, 303) * 16);
      const rx = 34 + hash2(idx, 305) * 30;
      drawSeasonSnowBlob(ctx, x + (hash2(idx, 307) - 0.5) * 60, z, rx, 8 + hash2(idx, 309) * 5, night, weight * 0.95);
      if (hash2(idx, 311) > 0.55) {
        drawSeasonSnowBlob(ctx, x + 40 + hash2(idx, 313) * 30, z - side * 8, rx * 0.48, 6, night, weight * 0.85);
      }
    }
    // 2. Вдоль заборов.
    for (const [fx, fz, fw] of SNOW_DRIFT_FENCES) {
      if (fx + fw < viewLeft - 120 || fx > viewRight + 120) continue;
      for (let x = fx + 30; x <= fx + fw - 20; x += 96) {
        const i = Math.round(x / 96);
        drawSeasonSnowBlob(ctx, x + (hash2(i, 331) - 0.5) * 26, fz + 6, 28 + hash2(i, 333) * 12, 7 + hash2(i, 335) * 3, night, weight * 0.9);
      }
    }
    // 3. Под деревьями.
    for (let i = 0; i < SNOW_DRIFT_TREES.length; i++) {
      const [tx, tz, tr] = SNOW_DRIFT_TREES[i];
      if (!inView(tx)) continue;
      drawSeasonSnowBlob(ctx, tx + (hash2(i, 351) - 0.5) * 22, tz + 2, tr + 8, 11 + hash2(i, 353) * 4, night, weight * 0.92);
      drawSeasonSnowBlob(ctx, tx + tr * 0.8, tz + 6, tr * 0.46, 7, night, weight * 0.82);
    }
    // 4. У домов и ключевых построек (по краям основания, не у двери).
    for (let i = 0; i < SNOW_DRIFT_HOUSES_FRONT.length; i++) {
      const hx = SNOW_DRIFT_HOUSES_FRONT[i];
      if (!inView(hx)) continue;
      drawSeasonSnowBlob(ctx, hx - 58 - hash2(i, 371) * 10, 536, 34 + hash2(i, 373) * 12, 9 + hash2(i, 375) * 3, night, weight * 0.95);
      drawSeasonSnowBlob(ctx, hx + 60 + hash2(i, 377) * 10, 536, 32 + hash2(i, 379) * 12, 9 + hash2(i, 381) * 3, night, weight * 0.92);
    }
    for (let i = 0; i < SNOW_DRIFT_HOUSES_BACK.length; i++) {
      const hx = SNOW_DRIFT_HOUSES_BACK[i];
      if (!inView(hx)) continue;
      drawSeasonSnowBlob(ctx, hx - 48, 520, 26 + hash2(i, 391) * 10, 7 + hash2(i, 393) * 2, night, weight * 0.82);
      drawSeasonSnowBlob(ctx, hx + 50, 520, 25 + hash2(i, 395) * 10, 7 + hash2(i, 397) * 2, night, weight * 0.8);
    }
    for (let i = 0; i < SNOW_DRIFT_LANDMARKS.length; i++) {
      const [lx, lz, rx, ry] = SNOW_DRIFT_LANDMARKS[i];
      if (!inView(lx)) continue;
      drawSeasonSnowBlob(ctx, lx - rx, lz, rx * 0.62, ry, night, weight * 0.95);
      drawSeasonSnowBlob(ctx, lx + rx, lz, rx * 0.58, ry * 0.95, night, weight * 0.92);
    }
  }

  _drawMeadowGround(ctx, pal, night, viewLeft, viewRight, bottomY) {
    const startX = Math.max(-320, viewLeft - 60);
    const endX = Math.min(WORLD_WIDTH + 320, viewRight + 60);
    const topY = GROUND_Z_MIN - 14;
    const h = bottomY - topY;

    const groundBottom = Math.max(760, bottomY);
    const groundKey = `${groundBottom}|${pal.grassTop}|${pal.grassMid}|${pal.grassDeep}`;
    if (this._groundGradKey !== groundKey) {
      const grad = ctx.createLinearGradient(0, topY, 0, groundBottom);
      grad.addColorStop(0, pal.grassTop);
      grad.addColorStop(0.32, pal.grassMid);
      grad.addColorStop(1, pal.grassDeep);
      this._groundGrad = grad;
      this._groundGradKey = groundKey;
    }
    ctx.fillStyle = this._groundGrad;
    ctx.fillRect(startX, topY, endX - startX, h);

    // Плавный оттенок 9 биомов (глубокий Вечнозелёный лес -> Флаттершай -> ферма -> пикник -> радужная долина -> Понивилль -> сакуры!).
    // Градиент кешируется один раз (альфа при дневном свете), а ночное затемнение даёт globalAlpha.
    if (!this._biomeTintGrad) {
      const biomeTint = ctx.createLinearGradient(0, 0, WORLD_WIDTH, 0);
      const a = 0.25;
      biomeTint.addColorStop(0.0, `rgba(18, 108, 74, ${(a * 1.18).toFixed(3)})`);
      biomeTint.addColorStop(0.11, `rgba(28, 128, 86, ${a.toFixed(3)})`);
      biomeTint.addColorStop(0.22, `rgba(214, 198, 56, ${(a * 0.72).toFixed(3)})`);
      biomeTint.addColorStop(0.34, 'rgba(0, 0, 0, 0)');
      biomeTint.addColorStop(0.48, `rgba(92, 212, 196, ${(a * 0.45).toFixed(3)})`);
      biomeTint.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
      biomeTint.addColorStop(0.88, `rgba(176, 148, 232, ${(a * 0.82).toFixed(3)})`);
      biomeTint.addColorStop(1.0, `rgba(196, 152, 238, ${(a * 0.94).toFixed(3)})`);
      this._biomeTintGrad = biomeTint;
    }
    ctx.save();
    ctx.globalAlpha = 1 - night * 0.55;
    ctx.fillStyle = this._biomeTintGrad;
    ctx.fillRect(startX, topY, endX - startX, h);
    ctx.restore();

    // Мягкие солнечные пятна-лужайки.
    ctx.fillStyle = pal.grassPatch;
    ctx.globalAlpha = 0.32;
    for (let x = 220; x < WORLD_WIDTH; x += 520) {
      if (x + 260 < viewLeft || x - 260 > viewRight) continue;
      if (x > 9020 && x < 16620) continue;
      ctx.beginPath();
      ctx.ellipse(x, 598 + Math.sin(x * 0.01) * 18, 210, 38, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Плавная глубина полянки: чуть темнее у дальнего края и у самого зрителя.
    const depthKey = `${groundBottom}|${pal.grassDeep}`;
    if (this._groundDepthGradKey !== depthKey) {
      const dg = ctx.createLinearGradient(0, topY, 0, groundBottom);
      dg.addColorStop(0, colorAlpha(pal.grassDeep, 0.34));
      dg.addColorStop(0.22, colorAlpha(pal.grassDeep, 0));
      dg.addColorStop(0.72, colorAlpha(pal.grassDeep, 0));
      dg.addColorStop(1, colorAlpha(pal.grassDeep, 0.26));
      this._groundDepthGrad = dg;
      this._groundDepthGradKey = depthKey;
    }
    ctx.fillStyle = this._groundDepthGrad;
    ctx.fillRect(startX, topY, endX - startX, h);

    // Богатая фактура травы из кешированного тайла-паттерна: травинки, клевер,
    // цветы разных форм, камешки, грибочки. Рисуется один раз в тайл — в кадре только один fillRect!
    const modeIdx = this.getPhaseBucket();
    const seasonMix = this.getSeasonMix();
    const drawGroundPattern = (seasonIdx, alpha) => {
      const pat = this._getGroundPattern(ctx, modeIdx, seasonIdx);
      if (!pat) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pat;
      ctx.translate(0, GROUND_TILE_TOP);
      ctx.fillRect(startX, 0, endX - startX, groundBottom - GROUND_TILE_TOP + 80);
      ctx.restore();
    };
    drawGroundPattern(seasonMix.from, 1);
    if (seasonMix.t > 0.002 && seasonMix.to !== seasonMix.from) drawGroundPattern(seasonMix.to, seasonMix.t);

    // Живые покачивающиеся травинки и цветочки поверх кешированного тайла (только в видимой области).
    this._drawSwayingGrass(ctx, pal, night, viewLeft, viewRight);

    // Уютная извилистая дорожка через весь 20 480-пиксельный мир (от 320 до 20 120)!
    const yLeft = this._pathCenterY(320);
    const yRight = this._pathCenterY(20120);
    ctx.save();
    ctx.fillStyle = pal.pathEdge;
    this._traceWindingPath(ctx, 320, 20120, 48);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(320, yLeft, 102, 42, 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20120, yRight, 118, 44, -0.06, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = pal.pathColor;
    this._traceWindingPath(ctx, 320, 20120, 40);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(320, yLeft, 94, 35, 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20120, yRight, 110, 37, -0.06, 0, Math.PI * 2); ctx.fill();

    // Фактура дорожки: мягкие края, вытоптанная серединка, камешки, песчинки и травинки у кромки.
    ctx.save();
    ctx.globalAlpha = 0.1 * (1 - night * 0.7);
    ctx.fillStyle = '#8b6f42';
    this._traceWindingPath(ctx, 320, 20120, 32);
    ctx.fill();
    ctx.globalAlpha = 0.24 * (1 - night * 0.7);
    ctx.fillStyle = '#fff6dc';
    this._traceWindingPath(ctx, 320, 20120, 18);
    ctx.fill();
    const pebbleFrom = Math.max(320, Math.floor((viewLeft - 60) / 44) * 44);
    const pebbleTo = Math.min(20120, viewRight + 60);
    const pebbleCols = ['#cbb997', '#e9dcc0', '#b6a383'];
    const pebbleAlpha = 1 - night * 0.6;
    for (let x = pebbleFrom; x <= pebbleTo; x += 44) {
      const idx = Math.round(x / 44);
      const py = this._pathCenterY(x);
      const a = hash2(idx, 5);
      const b2 = hash2(idx, 9);
      const px = x + (a - 0.5) * 36;
      const pz = py + (b2 - 0.5) * 50;
      ctx.globalAlpha = pebbleAlpha * (0.55 + a * 0.35);
      ctx.fillStyle = pebbleCols[((idx % 3) + 3) % 3];
      ctx.beginPath();
      ctx.ellipse(px, pz, 2.4 + a * 3, 1.4 + b2 * 1.6, a * 1.2, 0, Math.PI * 2);
      ctx.fill();
      if (b2 > 0.55) {
        ctx.fillStyle = pebbleCols[(((idx + 1) % 3) + 3) % 3];
        ctx.beginPath();
        ctx.ellipse(px + 7 + a * 4, pz + (b2 - 0.5) * 8, 1.8 + b2 * 1.4, 1.1 + a, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (a > 0.32) {
        const half = 40 * (0.86 + Math.sin(x * 0.005) * 0.14);
        const gy = py - half * 0.68;
        ctx.globalAlpha = pebbleAlpha * 0.9;
        ctx.fillStyle = idx % 2 === 0 ? pal.grassMid : pal.grassTop;
        ctx.beginPath();
        ctx.moveTo(x - 4, gy + 2);
        ctx.quadraticCurveTo(x - 2, gy - 5, x + 1, gy - 8);
        ctx.quadraticCurveTo(x, gy - 2, x + 3, gy + 2);
        ctx.closePath();
        ctx.fill();
        if (b2 > 0.5) {
          ctx.beginPath();
          ctx.moveTo(x + 2, gy + 2);
          ctx.quadraticCurveTo(x + 5, gy - 4, x + 7, gy - 6);
          ctx.quadraticCurveTo(x + 6, gy - 1, x + 6, gy + 2);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Зима: объёмные сугробы у домов, заборов, дорожки и под деревьями (не россыпь по полю).
    const snowWeight = this.getSeasonWeights()[3];
    if (snowWeight > 0.02) this._drawSnowDrifts(ctx, night, viewLeft, viewRight, snowWeight);

    // Серо-голубая каменная брусчатка по всему центру Понивилля (9080..16580)!
    if (viewRight > 9020 && viewLeft < 16640) {
      const cx0 = 9080;
      const cx1 = 16580;
      ctx.fillStyle = lerpColor('#c8d2e0', '#5a637d', night * 0.12);
      ctx.strokeStyle = lerpColor('#98a5ba', '#3e455c', night * 0.12);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx0, topY + 2, cx1 - cx0, h, 38);
      ctx.fill();
      ctx.stroke();
      // Вариативная плитка города: 3 варианта (обычная / узор / акценты),
      // раскладка по координате тайла через hash — без мигания и без швов.
      const cityTileW = 112;
      const cityTileH = 168;
      const modeIdx = this.getPhaseBucket();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx0, topY + 2, cx1 - cx0, h, 38);
      ctx.clip();
      const firstCol = Math.floor(cx0 / cityTileW);
      const lastCol = Math.ceil(cx1 / cityTileW);
      const firstRow = Math.floor((topY + 2) / cityTileH);
      const lastRow = Math.ceil((bottomY + 24) / cityTileH);
      for (let col = firstCol; col <= lastCol; col++) {
        for (let row = firstRow; row <= lastRow; row++) {
          const x = col * cityTileW;
          const y = row * cityTileH;
          if (x + cityTileW < cx0 || x > cx1) continue;
          if (y + cityTileH < topY + 2 || y > bottomY + 24) continue;
          const r = hash2(col * 37 + row * 97, 777);
          let v = 0;
          if (r < 0.62) v = 0;
          else if (r < 0.84) v = 1;
          else v = 2;
          const tile = this._getCityTileCanvas(modeIdx, v);
          ctx.drawImage(tile, x, y, cityTileW, cityTileH);
        }
      }
      // Узорная структура городской брусчатки: бордюр, дорожки, крупные вставки.
      // Рисуется поверх тайлов, под люками; детерминированно, без швов.
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx0, topY + 2, cx1 - cx0, (bottomY + 24) - (topY + 2), 38);
      ctx.clip();

      // 1. Бордюрный камень: аккуратная полоса по краям мощёной зоны.
      {
        // Бордюрный камень: ряд округлых камней по краям мощёной зоны.
        const stoneR = 10;
        const step = 24;
        const borderCol = lerpColor('#eaf0f8', '#7a8298', night * 0.12);
        const shadowCol = lerpColor('#7a8498', '#2a2f44', night * 0.12);
        ctx.save();
        // Верхняя и нижняя границы.
        for (const by of [topY + 2 + stoneR + 2, bottomY + 24 - stoneR - 2]) {
          for (let bx = cx0 + stoneR + 4; bx <= cx1 - stoneR - 4; bx += step) {
            // Тень.
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = shadowCol;
            ctx.beginPath();
            ctx.ellipse(bx + 1, by + 2, stoneR + 1, stoneR * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Камень.
            ctx.globalAlpha = 0.92;
            ctx.fillStyle = borderCol;
            ctx.beginPath();
            ctx.ellipse(bx, by, stoneR, stoneR * 0.75, 0, 0, Math.PI * 2);
            ctx.fill();
            // Блик.
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = lerpColor('#ffffff', '#b0b8cc', night * 0.12);
            ctx.beginPath();
            ctx.ellipse(bx - 2, by - 2, stoneR * 0.4, stoneR * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Левая и правая границы.
        for (const bx of [cx0 + stoneR + 4, cx1 - stoneR - 4]) {
          for (let by = topY + 2 + stoneR + 4 + step; by <= bottomY + 24 - stoneR - 4 - step; by += step) {
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = shadowCol;
            ctx.beginPath();
            ctx.ellipse(bx + 1, by + 2, stoneR + 1, stoneR * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = borderCol;
            ctx.beginPath();
            ctx.ellipse(bx, by, stoneR, stoneR * 0.75, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.4;
            ctx.fillStyle = lerpColor('#ffffff', '#b0b8cc', night * 0.12);
            ctx.beginPath();
            ctx.ellipse(bx - 2, by - 2, stoneR * 0.4, stoneR * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Дорожки/крупные вставки убраны: светлые полосы и ромбы выглядели
      // чужеродными наклейками. Оставлены только бордюр + редкие акценты.

      ctx.restore();

      // Редкие люки/решётки водостока: разреженное случайное размещение,
      // не привязанное к сетке тайлов (без рядов и скоплений).
      const manholeCellW = 220;
      const manholeCellH = 190;
      const mFirstCol = Math.floor(cx0 / manholeCellW);
      const mLastCol = Math.ceil(cx1 / manholeCellW);
      const mFirstRow = Math.floor((topY + 2) / manholeCellH);
      const mLastRow = Math.ceil((bottomY + 24) / manholeCellH);
      for (let mc = mFirstCol; mc <= mLastCol; mc++) {
        for (let mr = mFirstRow; mr <= mLastRow; mr++) {
          if (hash2(mc * 7919 + mr * 104729, 424242) >= 0.15) continue;
          const ox = 40 + hash2(mc * 13 + mr * 31, 1001) * (manholeCellW - 80);
          const oy = 40 + hash2(mc * 17 + mr * 43, 1002) * (manholeCellH - 80);
          const mx = mc * manholeCellW + ox;
          const my = mr * manholeCellH + oy;
          if (mx < cx0 + 30 || mx > cx1 - 30) continue;
          if (my < topY + 2 + 30 || my > bottomY + 24 - 30) continue;
          this._drawCityManhole(ctx, mx, my, modeIdx === 3 ? 1 : 0);
        }
      }
      ctx.restore();

      // Декор нижней части улицы: кустики, камешки, цветочки, листики, лужицы, светлячки.
      this._drawCityDecor(ctx, pal, night, viewLeft, viewRight, topY, bottomY, cx0, cx1);
    }
    ctx.restore();

    // Нежные лепестки сакуры и лаванды на траве восточных зон (16640..19200).
    for (let x = 16660; x < 19200; x += 58) {
      if (x < viewLeft - 10 || x > viewRight + 10) continue;
      if (Math.abs(x - 17520) < 100) continue; // горка в парке сакуры
      const idx = Math.round(x / 58);
      const fy = GROUND_Z_MIN + 14 + hash2(idx, 31) * 156;
      ctx.fillStyle = x > 17920
        ? (idx % 2 === 0 ? '#d6b8ff' : '#ff9ed2')
        : (idx % 3 === 0 ? '#ffffff' : '#ffb3dc');
      ctx.globalAlpha = 0.8 * (1 - night * 0.45);
      ctx.beginPath();
      ctx.ellipse(x + (hash2(idx, 33) - 0.5) * 26, fy, 2.6, 1.7, hash2(idx, 34) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /**
   * Летящие по ветру листья (осень), лепестки (весна), листья/пыльца (лето).
   * Только при силе ветра ≥ 2; зимой не рисуются (снег уже есть). Позиции аналитические — без аллокаций.
   */
  _drawWindLeaves(ctx, viewLeft, viewRight, night, elapsed) {
    if (reducedMotion()) return;
    if (this.windStrength < WIND_LIMITS.leafMinStrength || this.windAmt < 0.5) return;
    const w = this.getSeasonWeights();
    if (w[3] > 0.45) return;
    const season = w[2] >= w[0] && w[2] >= w[1] ? 2 : w[0] >= w[1] ? 0 : 1;
    const pal = WIND_LEAF_PALETTE[season];
    const span = Math.max(400, viewRight - viewLeft + 200);
    const amt = this.windAmt;
    const dir = this.windDirSm;
    ctx.save();
    for (let i = 0; i < this._leafSeeds.length; i++) {
      const s = this._leafSeeds[i];
      const speed = (WIND_LIMITS.leafSpeed * s.speed + 30) * (0.55 + amt * 0.75);
      const x = viewLeft - 100 + ((s.ox * span + dir * speed * elapsed) % span + span) % span;
      const y = 360 + s.oy * 130 + ((s.oy * 240 + elapsed * WIND_LIMITS.leafFall * (0.5 + s.speed)) % 240) * 0.5
        + Math.sin(elapsed * (1.7 + s.speed) + s.phase) * 16;
      const size = s.size * (0.8 + amt * 0.35);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(elapsed * s.spin + s.phase);
      ctx.globalAlpha = (0.82 - night * 0.3) * (0.55 + amt * 0.45);
      ctx.fillStyle = pal[s.col % pal.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Живые травинки и цветочки, которые плавно покачиваются на ветру поверх кешированного тайла земли.
   * Рисуются только в видимой области камеры; при prefers-reduced-motion стоят неподвижно.
   */
  _drawSwayingGrass(ctx, pal, night, viewLeft, viewRight) {
    const t = animTime();
    const calm = reducedMotion();
    const w = this.getSeasonWeights();
    const flowerAlpha = Math.max(0, Math.min(1, 1 - 0.7 * w[2] - 1.0 * w[3]));
    const autumnLeaf = w[2];
    const winterSnow = w[3];
    const x0 = Math.max(20, Math.floor((viewLeft - 60) / 112) * 112);
    const x1 = Math.min(20100, viewRight + 60);
    if (x1 < x0) return;
    const bladeA = lerpColor(pal.grassMid, pal.grassDeep, 0.22);
    const bladeB = lerpColor(pal.grassTop, pal.grassPatch, 0.35);
    const leafCols = ['#e0902f', '#c96a2e', '#d9a83a', '#b9542f'];
    const snowCol = lerpColor('#f7fbff', '#8e9bb8', night * 0.55);
    ctx.save();
    ctx.lineCap = 'round';
    for (let x = x0; x <= x1; x += 112) {
      const idx = Math.round(x / 112);
      if (x > 9080 && x < 16580) continue; // мощёная площадь Понивилля
      if (Math.abs(x - 1960) < 70 || Math.abs(x - 5477) < 80 || Math.abs(x - 8030) < 90 || Math.abs(x - 14620) < 100) continue;
      const a = hash2(idx, 101);
      const b2 = hash2(idx, 102);
      const c2 = hash2(idx, 103);
      const bx = x + (a - 0.5) * 56;
      const gy = GROUND_Z_MIN + 30 + b2 * 128;
      // Два мягких колебания разной частоты дают естественную волну ветра без рывков.
      // Ветер 0..3 (этап 3b): при 0 — как раньше; 2–3 — заметный снос и волна травы по ветру.
      const windAmpMul = 1 + this.windAmt * WIND_LIMITS.grassWindAmp;
      const wind = calm
        ? 0
        : (Math.sin(t * 1.65 + a * 6.28 + x * 0.012) * 3.0 + Math.sin(t * 2.85 + b2 * 5.1) * 1.1) * windAmpMul + windGrassLean(x, b2);
      for (let k = 0; k < 3; k++) {
        const hk = 9 + hash2(idx, 110 + k) * 7;
        const ox = (k - 1) * 5 + (c2 - 0.5) * 4;
        const lean = (hash2(idx, 120 + k) - 0.5) * 5;
        ctx.fillStyle = k === 1 ? bladeB : bladeA;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(bx + ox - 2.2, gy);
        ctx.quadraticCurveTo(bx + ox + lean * 0.4 + wind * 0.4, gy - hk * 0.55, bx + ox + lean + wind, gy - hk);
        ctx.quadraticCurveTo(bx + ox + 2 + lean * 0.3 + wind * 0.3, gy - hk * 0.45, bx + ox + 2.2, gy);
        ctx.closePath();
        ctx.fill();
      }
      // Каждый второй пучок — с маленьким цветочком на тонком стебельке.
      if (idx % 2 === 0 && flowerAlpha > 0.02) {
        const fh = 13 + c2 * 6;
        const fx = bx + wind * 1.25;
        const fy = gy - fh;
        ctx.globalAlpha = 0.62 * flowerAlpha;
        ctx.strokeStyle = bladeA;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(bx, gy);
        ctx.quadraticCurveTo(bx + wind * 0.35, gy - fh * 0.55, fx, fy);
        ctx.stroke();
        ctx.globalAlpha = 0.94 * flowerAlpha;
        ctx.fillStyle = lerpColor(FLOWER_PALETTE[((idx % FLOWER_PALETTE.length) + FLOWER_PALETTE.length) % FLOWER_PALETTE.length], '#3a4460', night * 0.42);
        for (let p = 0; p < 5; p++) {
          const pa = (p * Math.PI * 2) / 5 + a;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(pa) * 3.4, fy + Math.sin(pa) * 2.6, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lerpColor('#ffe066', '#6f6247', night * 0.42);
        ctx.beginPath();
        ctx.arc(fx, fy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Осень: статичные опавшие листья на траве (не частицы).
      if (autumnLeaf > 0.02 && hash2(idx, 151) > 0.42) {
        const lx = bx + (hash2(idx, 152) - 0.5) * 42;
        const ly = gy + 6 + hash2(idx, 153) * 14;
        ctx.globalAlpha = 0.85 * autumnLeaf;
        ctx.fillStyle = leafCols[((idx % 4) + 4) % 4];
        ctx.beginPath();
        ctx.ellipse(lx, ly, 5.2, 2.4, hash2(idx, 154) * 1.6 - 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Зима: приглушённая трава — редкие сухие травинки без белых овалов (снег дают покров и сугробы).
      if (winterSnow > 0.02 && idx % 3 === 1) {
        const dx = bx + (hash2(idx, 161) - 0.5) * 26;
        const dh = 8 + hash2(idx, 162) * 6;
        ctx.globalAlpha = 0.7 * winterSnow;
        ctx.strokeStyle = lerpColor('#8a7648', '#3c3a4a', night * 0.5);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(dx, gy + 2);
        ctx.quadraticCurveTo(dx + 2, gy - dh * 0.6, dx + (a - 0.5) * 8, gy - dh);
        ctx.moveTo(dx + 4, gy + 2);
        ctx.quadraticCurveTo(dx + 5, gy - dh * 0.5, dx + 3 + (b2 - 0.5) * 8, gy - dh * 0.8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Строит (и кеширует по сезону) тайл деталей земли для времени суток; лето = прежний вид. */
  _getGroundTileCanvas(modeIdx, seasonIdx = 1) {
    const season = ((seasonIdx % 4) + 4) % 4;
    const tileKey = `${modeIdx}|${season}`;
    const cachedTile = this._groundTiles.get(tileKey);
    if (cachedTile) return cachedTile;
    const tcfg = TILE_SEASONS[season] || null;
    const base = SKY_PALETTES[TIME_KEYS[modeIdx]];
    const night = modeIdx === 3 ? 1 : 0;
    const cv = document.createElement('canvas');
    cv.width = GROUND_TILE_W * GROUND_TILE_RES;
    cv.height = GROUND_TILE_H * GROUND_TILE_RES;
    const c = cv.getContext('2d');
    c.scale(GROUND_TILE_RES, GROUND_TILE_RES);
    const W = GROUND_TILE_W;
    const H = GROUND_TILE_H;

    const bladeDark = tcfg ? lerpColor(tcfg.blades[0], '#0d2a1c', night * 0.4) : lerpColor(base.grassDeep, '#0d2a1c', night * 0.4);
    const bladeMid = tcfg ? lerpColor(tcfg.blades[1], '#153524', night * 0.4) : lerpColor(base.grassMid, '#153524', night * 0.4);
    const bladeLight = tcfg ? lerpColor(tcfg.blades[2], '#1d4030', night * 0.45) : lerpColor(base.grassPatch, '#1d4030', night * 0.45);
    const bladeCount = tcfg ? tcfg.bladeCount : 92;
    const cloverCount = tcfg ? tcfg.clover : 9;
    const flowerCount = tcfg ? tcfg.flowers : 16;
    const flowerPal = tcfg && tcfg.flowerPal.length ? tcfg.flowerPal : FLOWER_PALETTE;
    const stoneLight = lerpColor('#e6ebf2', '#6f7791', night * 0.55);
    const stoneMid = lerpColor('#c9d2de', '#5a627b', night * 0.55);
    const stoneDark = lerpColor('#a9b5c6', '#474e66', night * 0.55);
    const yellow = lerpColor('#ffd54f', '#6f6247', night * 0.45);
    const white = lerpColor('#ffffff', '#7c84a3', night * 0.45);

    // 1. Травинки-пучки разных оттенков и высоты.
    const tuft = (x, y, h, col, lean) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - h * 0.42, y);
      c.quadraticCurveTo(x - h * 0.3 + lean, y - h * 0.6, x - h * 0.1 + lean, y - h);
      c.quadraticCurveTo(x - h * 0.12, y - h * 0.45, x, y);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(x - h * 0.08, y);
      c.quadraticCurveTo(x + h * 0.1, y - h * 0.65, x + h * 0.36 + lean, y - h * 1.08);
      c.quadraticCurveTo(x + h * 0.24, y - h * 0.5, x + h * 0.3, y);
      c.closePath();
      c.fill();
    };
    for (let i = 0; i < bladeCount; i++) {
      const x = 8 + hash2(i, 1) * (W - 16);
      const y = 12 + hash2(i, 2) * (H - 18);
      const h = 5 + hash2(i, 3) * 7;
      const col = i % 3 === 0 ? bladeDark : i % 3 === 1 ? bladeMid : bladeLight;
      tuft(x, y, h, col, (hash2(i, 4) - 0.5) * 5);
      if (hash2(i, 5) > 0.55) tuft(x + 5 + hash2(i, 6) * 4, y + 1, h * 0.75, i % 2 ? bladeMid : bladeDark, 2);
    }

    // 2. Клеверные островки.
    for (let i = 0; i < cloverCount; i++) {
      const x = 18 + hash2(i, 11) * (W - 36);
      const y = 20 + hash2(i, 12) * (H - 30);
      c.fillStyle = bladeLight;
      for (const [dx, dy, r] of [[-3, 0, 2.2], [3, -1, 2.1], [0, -4, 2.4]]) {
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 3. Цветы четырёх форм с стебельками и листиками.
    for (let i = 0; i < flowerCount; i++) {
      const x = 16 + hash2(i, 21) * (W - 32);
      const y = 20 + hash2(i, 22) * (H - 28);
      const r = 2.2 + hash2(i, 23) * 1.3;
      const type = i % 4;
      const col = lerpColor(flowerPal[i % flowerPal.length], '#3a4460', night * 0.45);
      c.strokeStyle = bladeMid;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x, y + r * 2.2);
      c.quadraticCurveTo(x + 1.5, y + r * 1.2, x, y + r * 0.4);
      c.stroke();
      if (type === 0) {
        // ромашка: 6 белых лепестков и жёлтая серединка
        c.fillStyle = white;
        for (let p = 0; p < 6; p++) {
          const a = (p * Math.PI) / 3 + i;
          c.beginPath();
          c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r * 0.62, r * 0.42, a, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = yellow;
        c.beginPath();
        c.arc(x, y, r * 0.5, 0, Math.PI * 2);
        c.fill();
      } else if (type === 1) {
        // пятилистник
        c.fillStyle = col;
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
          c.beginPath();
          c.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = yellow;
        c.beginPath();
        c.arc(x, y, r * 0.36, 0, Math.PI * 2);
        c.fill();
      } else if (type === 2) {
        // колокольчик-бутон с двумя листиками
        c.fillStyle = col;
        c.beginPath(); c.ellipse(x, y, r * 0.7, r * 1.05, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(x - r * 0.72, y + r * 0.35, r * 0.55, r * 0.8, -0.5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(x + r * 0.72, y + r * 0.35, r * 0.55, r * 0.8, 0.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = bladeLight;
        c.beginPath(); c.ellipse(x - r * 1.15, y + r * 1.5, r * 0.8, r * 0.38, -0.5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(x + r * 1.15, y + r * 1.5, r * 0.8, r * 0.38, 0.5, 0, Math.PI * 2); c.fill();
      } else {
        // звёздочка из 4 лепестков
        c.fillStyle = col;
        for (let p = 0; p < 4; p++) {
          const a = (p * Math.PI) / 2 + 0.6;
          c.beginPath();
          c.ellipse(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.54, r * 0.52, r * 0.34, a, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = lerpColor('#fff3b0', '#6f6247', night * 0.45);
        c.beginPath();
        c.arc(x, y, r * 0.3, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 4. Камешки и маленькие группки камней.
    for (let i = 0; i < 18; i++) {
      const x = 12 + hash2(i, 41) * (W - 24);
      const y = 16 + hash2(i, 42) * (H - 22);
      const rx = 2.4 + hash2(i, 43) * 3.2;
      const ry = 1.5 + hash2(i, 44) * 1.8;
      c.fillStyle = [stoneMid, stoneLight, stoneDark][i % 3];
      c.beginPath();
      c.ellipse(x, y, rx, ry, hash2(i, 45) - 0.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = stoneLight;
      c.globalAlpha = 0.7;
      c.beginPath();
      c.ellipse(x - rx * 0.25, y - ry * 0.35, rx * 0.4, ry * 0.35, 0, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      if (hash2(i, 46) > 0.6) {
        c.fillStyle = i % 2 ? stoneDark : stoneMid;
        c.beginPath();
        c.ellipse(x + rx + 2.5, y + 1.5, rx * 0.42, ry * 0.6, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 5. Маленькие сказочные грибочки.
    for (let i = 0; i < 4; i++) {
      const mx = 24 + hash2(i, 61) * (W - 48);
      const my = 28 + hash2(i, 62) * (H - 40);
      c.fillStyle = lerpColor('#fff3dc', '#6d6f8c', night * 0.5);
      c.fillRect(mx - 1.1, my - 4, 2.2, 4.5);
      c.fillStyle = lerpColor(['#ff9ec7', '#ffb38a', '#b3e5fc'][i % 3], '#4b4a70', night * 0.5);
      c.beginPath();
      c.ellipse(mx, my - 4, 4.6, 3.1, 0, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillStyle = lerpColor('#ffffff', '#8b8eab', night * 0.5);
      c.beginPath(); c.arc(mx - 1.4, my - 5.2, 0.8, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(mx + 1.5, my - 4.6, 0.65, 0, Math.PI * 2); c.fill();
    }

    // 6. Осень: статичные опавшие листья на траве.
    if (season === 2) {
      const leafCols = ['#e0902f', '#c96a2e', '#d9a83a', '#b9542f'];
      for (let i = 0; i < (tcfg.leaves || 0); i++) {
        const x = 14 + hash2(i, 71) * (W - 28);
        const y = 18 + hash2(i, 72) * (H - 26);
        c.save();
        c.translate(x, y);
        c.rotate(hash2(i, 73) * 2.4 - 1.2);
        c.globalAlpha = 0.88;
        c.fillStyle = lerpColor(leafCols[i % 4], '#3a2a1e', night * 0.45);
        c.beginPath(); c.ellipse(0, 0, 5.6, 2.7, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(90,50,20,0.45)';
        c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-4.6, 0); c.lineTo(4.6, 0); c.stroke();
        c.restore();
      }
    }

    // 7. Зима: мягкие снежные покровы с градиентом (без белых овалов и швов на тайле).
    if (season === 3) {
      const snowLight = lerpColor('#ffffff', '#9fb0cf', night * 0.5);
      const snowShade = lerpColor('#dbe8f6', '#7e90b2', night * 0.5);
      c.save();
      for (let i = 0; i < 7; i++) {
        const x = 90 + hash2(i, 81) * (W - 180);
        const y = 60 + hash2(i, 82) * (H - 120);
        const rx = 54 + hash2(i, 83) * 38;
        const ry = rx * (0.28 + hash2(i, 84) * 0.08);
        c.save();
        c.translate(x, y);
        c.scale(1, ry / rx);
        const g = c.createRadialGradient(-rx * 0.18, -rx * 0.22, rx * 0.1, 0, 0, rx);
        g.addColorStop(0, colorAlpha(snowLight, 0.78));
        g.addColorStop(0.6, colorAlpha(snowShade, 0.48));
        g.addColorStop(1, colorAlpha(snowShade, 0));
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.restore();
    }

    this._groundTiles.set(tileKey, cv);
    return cv;
  }

  /** Возвращает (и кеширует по времени суток и сезону) CanvasPattern для тайла деталей земли. */
  _getGroundPattern(ctx, modeIdx, seasonIdx = 1) {
    const season = ((seasonIdx % 4) + 4) % 4;
    const key = `${modeIdx}|${season}`;
    const cached = this._groundPatterns.get(key);
    if (cached && cached.ctx === ctx) return cached.pattern;
    const tile = this._getGroundTileCanvas(modeIdx, season);
    let pattern = null;
    if (typeof DOMMatrix !== 'undefined') {
      pattern = ctx.createPattern(tile, 'repeat');
      if (pattern && pattern.setTransform) {
        pattern.setTransform(new DOMMatrix([1 / GROUND_TILE_RES, 0, 0, 1 / GROUND_TILE_RES, 0, 0]));
      } else {
        pattern = null;
      }
    }
    if (!pattern) {
      // Резервный путь без setTransform: уменьшаем тайл до логического размера.
      const small = document.createElement('canvas');
      small.width = GROUND_TILE_W;
      small.height = GROUND_TILE_H;
      const sc = small.getContext('2d');
      sc.drawImage(tile, 0, 0, GROUND_TILE_W, GROUND_TILE_H);
      pattern = ctx.createPattern(small, 'repeat');
    }
    this._groundPatterns.set(key, { ctx, pattern });
    return pattern;
  }

  _getCityTileCanvas(modeIdx, variant = 0) {
    if (this._cityTiles[modeIdx][variant]) return this._cityTiles[modeIdx][variant];
    const W = 112;
    const H = 168;
    const RES = 2;
    const cv = document.createElement('canvas');
    cv.width = W * RES;
    cv.height = H * RES;
    const c = cv.getContext('2d');
    c.scale(RES, RES);
    const night = modeIdx === 3 ? 1 : 0;
    const dark = night * 0.14;
    const stoneTones = [
      lerpColor('#b8c2d4', '#4a5268', dark),
      lerpColor('#c2ccdc', '#525a72', dark),
      lerpColor('#aeb8cc', '#424a62', dark),
    ];
    const mortar = lerpColor('#c6ceda', '#3a4055', dark);
    const hi = lerpColor('#eaf0f8', '#7a8298', night * 0.10);
    const sh = lerpColor('#7a8498', '#2a2f44', dark);

    // Фон (раствор между камнями).
    c.fillStyle = mortar;
    c.fillRect(0, 0, W, H);

    const stoneW = 50;
    const stoneH = 24;
    const stepX = 56;
    const stepY = 28;
    const radius = 5;

    const drawStone = (x, y, toneIdx, lightBoost = 0) => {
      const tone = stoneTones[(toneIdx + 3) % 3];
      // Мягкая тень снизу.
      c.save();
      c.globalAlpha = 0.28;
      c.fillStyle = sh;
      c.beginPath();
      c.roundRect(x + 2, y + stoneH - 2, stoneW - 4, 4, 2);
      c.fill();
      c.restore();
      // Тело камня с градиентом (светлый верх -> средний низ).
      const g = c.createLinearGradient(x, y, x, y + stoneH);
      g.addColorStop(0, lerpColor(tone, '#ffffff', 0.16 + lightBoost));
      g.addColorStop(0.5, tone);
      g.addColorStop(1, lerpColor(tone, '#000000', 0.12));
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(x, y, stoneW, stoneH, radius);
      c.fill();
      // Светлая полоска-блик сверху.
      c.save();
      c.globalAlpha = 0.32;
      c.fillStyle = hi;
      c.beginPath();
      c.roundRect(x + 4, y + 2, stoneW - 8, 3, 2);
      c.fill();
      c.restore();
      // Тонкий светлый контур.
      c.save();
      c.globalAlpha = 0.35;
      c.strokeStyle = lerpColor('#ffffff', '#6a7288', night * 0.15);
      c.lineWidth = 0.6;
      c.beginPath();
      c.roundRect(x, y, stoneW, stoneH, radius);
      c.stroke();
      c.restore();
    };

    // Кладка: чётные ряды без сдвига, нечётные со сдвигом 28 (кирпич).
    for (let row = 0; row < 6; row++) {
      const y = 4 + row * stepY;
      const shift = (row % 2 === 0) ? 0 : 28;
      const cols = shift === 0 ? [0, 1] : [-1, 0, 1];
      for (const i of cols) {
        const x = 6 + shift + i * stepX;
        const toneIdx = (i * 3 + row * 2) % 3;
        let boost = 0;
        if (variant === 1 && ((i + row) % 2 === 0)) boost = 0.26;
        drawStone(x, y, toneIdx, boost);
      }
    }

    // Вариант 1 — узор: ромб из светлых камней в центре тайла.
    if (variant === 1) {
      c.save();
      c.globalAlpha = 0.32;
      c.fillStyle = hi;
      const cx = W / 2;
      const cy = H / 2;
      c.beginPath();
      c.moveTo(cx, cy - 26);
      c.lineTo(cx + 20, cy);
      c.lineTo(cx, cy + 26);
      c.lineTo(cx - 20, cy);
      c.closePath();
      c.fill();
      c.restore();
    }

    // Вариант 2 — акценты: потёртости, листики, цветочки, камешки (без трещин).
    if (variant === 2) {
      // Потёртости.
      c.save();
      c.globalAlpha = 0.16;
      c.fillStyle = hi;
      for (let i = 0; i < 2; i++) {
        const px = 18 + hash2(i, 201) * (W - 36);
        const py = 20 + hash2(i, 202) * (H - 40);
        c.beginPath();
        c.ellipse(px, py, 8 + hash2(i, 203) * 6, 5 + hash2(i, 204) * 4, hash2(i, 205) * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      // Опавшие листики.
      c.save();
      for (let i = 0; i < 3; i++) {
        const lx = 14 + hash2(i, 211) * (W - 28);
        const ly = 16 + hash2(i, 212) * (H - 32);
        const col = lerpColor(['#d9a066', '#c88a5a', '#e6b87a', '#b87a4a'][i % 4], '#5a4a3a', night * 0.12);
        c.fillStyle = col;
        c.globalAlpha = 0.85;
        c.beginPath();
        c.ellipse(lx, ly, 5.2, 2.6, hash2(i, 213) * Math.PI, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 0.4;
        c.strokeStyle = lerpColor('#8a5a30', '#3a2a1c', night * 0.12);
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(lx - 3, ly);
        c.lineTo(lx + 3, ly);
        c.stroke();
      }
      c.restore();
      // Маленькие цветочки.
      c.save();
      for (let i = 0; i < 1; i++) {
        const fx = 20 + hash2(i, 221) * (W - 40);
        const fy = 24 + hash2(i, 222) * (H - 48);
        const petal = lerpColor(FLOWER_PALETTE[(i + 1) % FLOWER_PALETTE.length], '#3a4460', night * 0.10);
        c.fillStyle = petal;
        c.globalAlpha = 0.9;
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          c.beginPath();
          c.arc(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 2.8, 1.9, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = lerpColor('#ffe066', '#6f6247', night * 0.10);
        c.beginPath();
        c.arc(fx, fy, 1.2, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      // Маленькие камешки.
      c.save();
      c.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        const sx = 12 + hash2(i, 231) * (W - 24);
        const sy = 14 + hash2(i, 232) * (H - 28);
        c.fillStyle = stoneTones[i % 3];
        c.beginPath();
        c.ellipse(sx, sy, 2.6 + hash2(i, 233) * 1.6, 1.7 + hash2(i, 234) * 1.2, hash2(i, 235) * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    this._cityTiles[modeIdx][variant] = cv;
    return cv;
  }

  _drawCityManhole(ctx, cx, cy, night) {
    const n = night ? 1 : 0;
    const r = 22;
    ctx.save();
    // Мягкая тень под крышкой.
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = lerpColor('#3a4055', '#0f1320', n * 0.12);
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.75, r * 1.2, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Внешний ободок (рамка люка).
    ctx.fillStyle = lerpColor('#9aa2b4', '#5a6278', n * 0.12);
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lerpColor('#c0c8d8', '#6a7288', n * 0.12);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    // Крышка с объёмом (светлый верх -> тёмный низ).
    const g = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, r);
    g.addColorStop(0, lerpColor('#8a92a8', '#4a5068', n * 0.08));
    g.addColorStop(0.6, lerpColor('#6a7288', '#2f3448', n * 0.12));
    g.addColorStop(1, lerpColor('#4a5268', '#1f2438', n * 0.12));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Внутренний ободок.
    ctx.strokeStyle = lerpColor('#5a6278', '#2a3044', n * 0.12);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
    ctx.stroke();
    // Фактура крышки: концентрические кольца + болты (как люк).
    ctx.strokeStyle = lerpColor('#3a4055', '#12161f', n * 0.12);
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.7;
    for (const rr of [r * 0.78, r * 0.52, r * 0.26]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = lerpColor('#5a6278', '#2a3044', n * 0.12);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Блик-ручка сверху.
    ctx.strokeStyle = lerpColor('#d8e0f0', '#8a92a8', n * 0.12);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.18, cy - r * 0.18, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  getCityDecor() {
    return this._cityDecor || [];
  }

  _getCityDecor(topY, bottomY, cx0, cx1) {
    if (this._cityDecor) return this._cityDecor;
    const items = [];
    const types = ['pebble', 'pebble', 'flower', 'leaf', 'puddle', 'bush', 'firefly', 'firefly'];
    const cellW = 170;
    const cellH = 1;
    const firstCell = Math.floor(cx0 / cellW);
    const lastCell = Math.floor(cx1 / cellW);
    for (let ci = firstCell; ci <= lastCell; ci++) {
      const seed = ci * 131;
      if (hash2(seed, 1) >= 0.42) continue; // редко
      const x = ci * cellW + 30 + hash2(seed, 2) * (cellW - 60);
      const y = bottomY - 18 - hash2(seed, 3) * 74;
      if (x < cx0 + 20 || x > cx1 - 20) continue;
      if (y < topY + 40 || y > bottomY + 10) continue;
      const tIdx = Math.floor(hash2(seed, 4) * types.length);
      const type = types[tIdx];
      // Светлячки — только в нижней зоне (ниже середины мощёной зоны).
      if (type === 'firefly' && y < (bottomY + topY) * 0.5) continue;
      items.push({ x, y, type, phase: hash2(seed, 6) * Math.PI * 2, tapUntil: 0, r: 6 + hash2(seed, 7) * 4 });
    }
    // Пара скамеек у краёв мощёной зоны (на траве у края).
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? cx0 - 30 : cx1 + 30;
      const y = bottomY - 26;
      items.push({ x, y, type: 'bench', phase: i, tapUntil: 0, r: 18 });
    }
    this._cityDecor = items;
    return items;
  }

  _drawCityDecor(ctx, pal, night, viewLeft, viewRight, topY, bottomY, cx0, cx1) {
    const items = this._getCityDecor(topY, bottomY, cx0, cx1);
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    ctx.save();
    for (const it of items) {
      if (it.x < viewLeft - 40 || it.x > viewRight + 40) continue;
      const anim = it.tapUntil > now ? (it.tapUntil - now) / 500 : 0;
      const s = 1 + anim * 0.25;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.scale(s, s);
      if (it.type === 'pebble') {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = lerpColor('#b8c2d4', '#4a5268', night * 0.12);
        ctx.beginPath();
        ctx.ellipse(0, 0, it.r, it.r * 0.62, it.phase, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = lerpColor('#ffffff', '#6a7288', night * 0.12);
        ctx.beginPath();
        ctx.ellipse(-1, -1, it.r * 0.35, it.r * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.type === 'flower') {
        ctx.globalAlpha = 0.95;
        const petal = lerpColor('#ff9ec7', '#3a4460', night * 0.10);
        ctx.fillStyle = petal;
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5 + it.phase;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 4.2, Math.sin(a) * 3.2, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lerpColor('#ffe066', '#6f6247', night * 0.10);
        ctx.beginPath();
        ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.type === 'leaf') {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = lerpColor('#d9a066', '#5a4a3a', night * 0.12);
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 3, it.phase, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = lerpColor('#8a5a30', '#3a2a1c', night * 0.12);
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.stroke();
      } else if (it.type === 'puddle') {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = lerpColor('#9fd6f5', '#2a3a55', night * 0.12);
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 5, it.phase, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = lerpColor('#ffffff', '#6a7288', night * 0.12);
        ctx.beginPath();
        ctx.ellipse(-3, -1, 4, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // ripple при тапе
        if (anim > 0) {
          ctx.globalAlpha = anim * 0.6;
          ctx.strokeStyle = lerpColor('#ffffff', '#9fd6f5', night * 0.12);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 12 + (1 - anim) * 16, 5 + (1 - anim) * 7, it.phase, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (it.type === 'bush') {
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = lerpColor('#6bbf7a', '#2a4a32', night * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.arc(-6, 2, 7, 0, Math.PI * 2);
        ctx.arc(6, 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = lerpColor('#9ae6a8', '#3a5a42', night * 0.12);
        ctx.beginPath();
        ctx.arc(-2, -3, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.type === 'firefly') {
        const glow = night * 0.9 + 0.08;
        ctx.globalAlpha = glow;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
        g.addColorStop(0, lerpColor('#fff7a0', '#ffe066', 0));
        g.addColorStop(1, 'rgba(255,230,120,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = glow;
        ctx.fillStyle = lerpColor('#fff7a0', '#ffe066', night * 0.1);
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
        if (anim > 0) {
          ctx.globalAlpha = anim;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 4 + (1 - anim) * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (it.type === 'bench') {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = lerpColor('#8a6a4a', '#3a2a1c', night * 0.12);
        ctx.fillRect(-14, -4, 28, 8);
        ctx.fillRect(-12, 4, 4, 6);
        ctx.fillRect(8, 4, 4, 6);
      }
      // лёгкое покачивание при тапе для куста/цветка/листа
      ctx.restore();
    }
    ctx.restore();
  }

  _pathCenterY(x) {
    return 616 + Math.sin((x - 1280) * 0.0029) * 30;
  }

  _traceWindingPath(ctx, x0, x1, halfH) {
    ctx.beginPath();
    ctx.moveTo(x0, this._pathCenterY(x0) - halfH * 0.7);
    for (let x = x0; x <= x1; x += 80) {
      const h = halfH * (0.86 + Math.sin(x * 0.005) * 0.14);
      ctx.lineTo(x, this._pathCenterY(x) - h * 0.65);
    }
    for (let x = x1; x >= x0; x -= 80) {
      const h = halfH * (0.86 + Math.sin(x * 0.005) * 0.14);
      ctx.lineTo(x, this._pathCenterY(x) + h * 0.75);
    }
    ctx.closePath();
  }

  // ============================================================================
  // ЗОНА 0: ШЕПЧУЩИЙ ЛЕС И ДОМИК ФЛАТТЕРШАЙ (0..1280) — НОВЫЙ БИОМ!
  // ============================================================================

  /** Зона 0 (0..1280): Опушка Вечнозелёного леса — густые изумрудные деревья, гриб-батут, растущий цветок, кристалл! */
  _drawZoneEverfree(ctx, pal, night, elapsed) {
    this._drawForestTree(ctx, 110, 540, 1.32, '#2d8f56', '#175234', night);
    this._drawForestTree(ctx, 310, 534, 1.18, '#349e5e', '#1c5e3a', night);
    this._drawForestTree(ctx, 680, 532, 1.12, '#3ba65e', '#1f633b', night);
    this._drawForestTree(ctx, 1040, 534, 1.16, '#369c5b', '#1c5c38', night);
    this._drawForestTree(ctx, 1235, 538, 1.05, '#42ab59', '#246636', night);
    this._drawFlowerBush(ctx, 430, 534, 34, '#7de8ff', night);
    this._drawFlowerBush(ctx, 780, 534, 30, '#d6a3ff', night);
    this._drawCrystalCluster(ctx, 1110, 530, '#8ce8ff', '#2c8eb5', this.propPulse.get('crystal_ef') || 0, elapsed + 0.7);
  }

  /** Зона 1 (1280..2560): Домик Флаттершай (дверь x = 1920!), кролик, скворечник, прудик с уточкой! */
  _drawZoneFluttershy(ctx, pal, night, elapsed) {
    ctx.save();
    ctx.translate(1300, 0);
    // Прудик, деревья, скворечник (2112) и кролик (1732), домик чуть правее (+30 -> ровно 1920!).
    this._drawForestTree(ctx, 130, 534, 1.15, '#46ab4a', '#266b30', night);
    this._drawForestTree(ctx, 370, 526, 0.92, '#54ba52', '#2d7835', night);
    this._drawForestTree(ctx, 975, 526, 0.95, '#4db350', '#297032', night);
    this._drawForestTree(ctx, 1175, 536, 1.08, '#46ab4a', '#266b30', night);
    // Прудик с уточкой (2330, 662) + реакция на клик!
    const dp = this.propPulse.get('duck_pond') || 0;
    ctx.save();
    ctx.translate(1030, 662);
    ctx.fillStyle = lerpColor('#b8f0e8', '#426685', night * 0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 98, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.waterTop;
    ctx.beginPath(); ctx.ellipse(0, 0, 88, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lerpColor('#4fb856', '#245930', night * 0.6);
    ctx.beginPath(); ctx.ellipse(-48, 8, 16, 7, 0, 0.3, Math.PI * 1.9); ctx.lineTo(-48, 8); ctx.closePath(); ctx.fill();
    const dx = Math.sin(elapsed * 0.9) * 24;
    const dy = -Math.sin(dp * Math.PI) * 18;
    ctx.fillStyle = '#ffe55c'; ctx.strokeStyle = '#c4961a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(dx, -2 + dy, 12, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(dx + 8, -11 + dy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath(); ctx.ellipse(dx + 15, -10 + dy, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    this._drawFluttershyCottage(ctx, 620, 528, night);
    // Скворечник (2128) и кролик Энджел (1732).
    const bp = this.propPulse.get('birdhouse_forest') || 0;
    ctx.save();
    ctx.translate(828, 530);
    ctx.fillStyle = lerpColor('#8c5a34', '#422d1e', night * 0.6);
    ctx.fillRect(-5, -112, 10, 112);
    ctx.translate(0, -122);
    ctx.rotate(Math.sin(bp * Math.PI * 5) * 0.14 * bp);
    ctx.fillStyle = lerpColor('#fffef5', '#a8acc9', night * 0.55);
    ctx.strokeStyle = '#8c6848'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-22, -14, 44, 36, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor('#ff9ec9', '#7d4b6b', night * 0.55);
    ctx.beginPath(); ctx.moveTo(-29, -12); ctx.lineTo(0, -34); ctx.lineTo(29, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#473024';
    ctx.beginPath(); ctx.arc(0, 4, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const rp = this.propPulse.get('bunny_forest') || 0;
    const hop = Math.sin(rp * Math.PI) * 20;
    ctx.save();
    ctx.translate(432, 526 - hop);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a89eb8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(-5, -30, 4.2, 13, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5, -30, 4.2, 13, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -9, 15, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -19, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath(); ctx.arc(0, -17, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    this._drawFlowerBush(ctx, 358, 530, 28, '#fff07a', night);
    this._drawFlowerBush(ctx, 790, 530, 34, '#ff9ec9', night);
    ctx.restore();
  }

  /** Зона 2 (2560..3840): Ферма «Сладкое яблоко» (дверь амбара x = 3120!) + купол-флюгер! */
  _drawZoneFarm9(ctx, pal, night, elapsed) {
    ctx.save();
    ctx.translate(1360, 0);
    this._drawZoneFarm(ctx, pal, night, elapsed);
    // Каноничный купол с золотым флюгером-яблоком поверх красного амбара (1760)!
    ctx.save();
    ctx.translate(1760, 212);
    ctx.fillStyle = lerpColor('#9b6fb8', '#4f3866', night * 0.55);
    ctx.strokeStyle = '#5e3b78'; ctx.lineWidth = 2.6;
    ctx.fillRect(-16, -24, 32, 24); ctx.strokeRect(-16, -24, 32, 24);
    ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(0, -44); ctx.lineTo(22, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /** Зона 3 (3840..5120): Солнечный парк пикников (СТАРТОВАЯ полянка!). */
  _drawZonePicnic(ctx, pal, night) {
    this._drawForestTree(ctx, 4180, 528, 0.94, '#5ec758', '#2e7d36', night);
    this._drawForestTree(ctx, 4960, 532, 1.04, '#54bf52', '#2a7532', night);
    this._drawWoodFence(ctx, 4260, 528, 220, night);
    this._drawWoodFence(ctx, 4740, 528, 180, night);
    this._drawFlowerBush(ctx, 4040, 530, 30, '#fff07a', night);
    this._drawFlowerBush(ctx, 4490, 530, 28, '#ff9ec9', night);
    this._drawFlowerBush(ctx, 4880, 530, 32, '#b3e5fc', night);
  }

  /** Зона 4 (5120..6400): Радужная долина — ручеёк под лавандовым мостиком (5477), Колодец желаний и КЛАУДОМИНИУМ! */
  _drawZoneRainbow(ctx, pal, night, elapsed, bottomY) {
    const endY = Math.max(920, bottomY);
    ctx.save();
    ctx.fillStyle = lerpColor('#b8f0e8', '#446888', night * 0.6);
    this._traceBrook(ctx, 5477, 514, endY, 74);
    ctx.fill();
    ctx.fillStyle = pal.waterTop;
    this._traceBrook(ctx, 5477, 514, endY, 62);
    ctx.fill();
    for (const [lx, ly] of [[5450, 668], [5505, 604]]) {
      ctx.fillStyle = lerpColor('#52bf5a', '#266134', night * 0.6);
      ctx.beginPath(); ctx.ellipse(lx, ly, 16, 8, 0.1, 0.25, Math.PI * 1.9); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9ec7';
      ctx.beginPath(); ctx.arc(lx, ly - 3, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    this._drawForestTree(ctx, 5260, 532, 0.98, '#58c45e', '#2c7838', night);
    this._drawForestTree(ctx, 6240, 532, 1.02, '#54bd62', '#287038', night);
    this._drawWishingWell(ctx, WISHING_WELL.x, WISHING_WELL.z, night, elapsed);
    // Радужный лифт от полянки до облачной террасы Радуги Дэш (`5880`, пол террасы `317`)!
    drawRainbowLift(ctx, 5880, 552, 317, elapsed, this.propPulse.get('rainbow_lift') || 0);
    // Бело-голубой Клаудоминиум Радуги Дэш высоко на облаках!
    drawCloudominium(ctx, 5880, 317, night, elapsed);
    this._drawFlowerBush(ctx, 5395, 530, 28, '#fff176', night);
    this._drawFlowerBush(ctx, 6090, 530, 30, '#ff9ec9', night);
  }

  /** Зона 5 (6400..7680): Окраина Понивилля — фахверковый домик (6610), растущий цветок, Библиотека «Золотой Дуб» (7100)! */
  _drawZoneOutskirts(ctx, pal, night) {
    this._drawForestTree(ctx, 6420, 532, 0.96, '#56c25b', '#2b7536', night);
    this._drawCottage(ctx, 6610, 530, night);
    this._drawGoldenOakLibrary(ctx, 7100, 534, night);
    drawStreetLamp(ctx, 7440, 534, night);
    this._drawFlowerBush(ctx, 6490, 530, 28, '#fff176', night);
    this._drawFlowerBush(ctx, 7360, 530, 30, '#d6b8ff', night);
  }

  /** Зона 6 (7680..8960): Центральная площадь Понивилля — фонтан (7960), Ратуша (8340), фонари, флажки! */
  _drawZoneTownSquare(ctx, pal, night, elapsed) {
    drawMarketStall(ctx, 7740, 534, '#ff8c42', '#fff3c4', night);
    drawTownFountain(ctx, 7960, 538, night, elapsed, this.propPulse.get('fountain_pv') || 0);
    drawTownHall(ctx, 8340, 542, night, elapsed, this.propPulse.get('clock_townhall') || 0);
    this._drawCottage(ctx, 8780, 534, night);
    drawStreetLamp(ctx, 7855, 536, night);
    drawStreetLamp(ctx, 8115, 536, night);
    drawStreetLamp(ctx, 8565, 536, night);
    drawStreetLamp(ctx, 8920, 536, night);
    drawBunting(ctx, 7855, 368, 8115, 368, elapsed);
    drawBunting(ctx, 8565, 368, 8920, 368, elapsed + 1.2);
  }

  /** Зона 7 (8960..10240): Рыночная площадь Понивилля — палатки, шарики, Сахарный уголок (9640), кексики! */
  _drawZoneMarket(ctx, pal, night, elapsed) {
    drawMarketStall(ctx, 9080, 534, '#4cc9b0', '#ffffff', night);
    this._drawHeartFence(ctx, 9310, 532, 160, night);
    this._drawSugarcubeCorner(ctx, 9640, 528, night);
    this._drawHeartFence(ctx, 9820, 532, 150, night);
    drawMarketStall(ctx, 10140, 534, '#70c458', '#fff08a', night);
    drawStreetLamp(ctx, 9290, 536, night);
    drawStreetLamp(ctx, 9990, 536, night);
    drawBunting(ctx, 8920, 368, 9290, 368, elapsed + 0.5);
    drawBunting(ctx, 9990, 368, 10280, 392, elapsed + 1.8);
  }

  _drawZoneForest(ctx, pal, night, elapsed) {
    // 1. Высокие пышные лесные деревья на фоне!
    this._drawForestTree(ctx, 130, 534, 1.15, '#46ab4a', '#266b30', night);
    this._drawForestTree(ctx, 370, 526, 0.92, '#54ba52', '#2d7835', night);
    this._drawForestTree(ctx, 945, 526, 0.95, '#4db350', '#297032', night);
    this._drawForestTree(ctx, 1145, 536, 1.08, '#46ab4a', '#266b30', night);

    // 2. Уютный лесной прудик с жёлтой уточкой!
    ctx.save();
    ctx.translate(1040, 668);
    ctx.fillStyle = lerpColor('#b8f0e8', '#426685', night * 0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 98, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.waterTop;
    ctx.beginPath(); ctx.ellipse(0, 0, 88, 22, 0, 0, Math.PI * 2); ctx.fill();
    // Кувшинка и плывущая уточка!
    ctx.fillStyle = lerpColor('#4fb856', '#245930', night * 0.6);
    ctx.beginPath(); ctx.ellipse(-48, 8, 16, 7, 0, 0.3, Math.PI * 1.9); ctx.lineTo(-48, 8); ctx.closePath(); ctx.fill();
    const dx = Math.sin(elapsed * 0.9) * 24;
    ctx.fillStyle = '#ffe55c';
    ctx.strokeStyle = '#c4961a';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(dx, -2, 12, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(dx + 8, -11, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath(); ctx.ellipse(dx + 15, -10, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 3. Большой уютный ДОМИК ФЛАТТЕРШАЙ (можно зайти через дверь x = 590!).
    this._drawFluttershyCottage(ctx, 590, 528, night);

    // 4. Интерактивный белый скворечник на шесте (x = 812, y = 408).
    const bp = this.propPulse.get('birdhouse_forest') || 0;
    ctx.save();
    ctx.translate(812, 530);
    ctx.fillStyle = lerpColor('#8c5a34', '#422d1e', night * 0.6);
    ctx.fillRect(-5, -112, 10, 112);
    ctx.translate(0, -122);
    ctx.rotate(Math.sin(bp * Math.PI * 5) * 0.14 * bp);
    ctx.fillStyle = lerpColor('#fffef5', '#a8acc9', night * 0.55);
    ctx.strokeStyle = '#8c6848';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-22, -14, 44, 36, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor('#ff9ec9', '#7d4b6b', night * 0.55);
    ctx.beginPath(); ctx.moveTo(-29, -12); ctx.lineTo(0, -34); ctx.lineTo(29, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#473024';
    ctx.beginPath(); ctx.arc(0, 4, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 5. Интерактивный белый кролик Энджел у домика (x = 432, y = 516).
    const rp = this.propPulse.get('bunny_forest') || 0;
    const hop = Math.sin(rp * Math.PI) * 20;
    ctx.save();
    ctx.translate(432, 526 - hop);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#a89eb8';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(-5, -30, 4.2, 13, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5, -30, 4.2, 13, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -9, 15, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -19, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath(); ctx.arc(0, -17, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Цветочные кустики (сдвинуты, чтобы белый кролик Энджел был полностью виден!).
    this._drawFlowerBush(ctx, 358, 530, 28, '#fff07a', night);
    this._drawFlowerBush(ctx, 772, 530, 34, '#ff9ec9', night);
  }

  _drawForestTree(ctx, x, y, s, leafCol, darkCol, night) {
    drawSoftShadow(ctx, x, y + 2, 84 * s, 24 * s, 0.34);
    const w = this.getSeasonWeights();
    const variant = Math.abs(Math.round(x / 53)) % 4;
    const spring = DECID_SPRING[variant % DECID_SPRING.length];
    const autumn = DECID_AUTUMN[variant % DECID_AUTUMN.length];
    const leafMix = mixSeason(w, [spring.leaf, leafCol, autumn.leaf, DECID_WINTER.leaf]);
    const darkMix = mixSeason(w, [spring.dark, darkCol, autumn.dark, DECID_WINTER.dark]);
    const lightMix = mixSeason(w, [spring.light, '#a4e67a', autumn.light, '#b8c9da']);
    const bare = w[3];
    const thinning = w[2];
    const blossom = w[0];
    const crownBase = Math.max(0, 1 - bare);
    const detail = Math.max(blossom * 0.8, thinning) * crownBase;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Ветер: наклон всего дерева вокруг основания (плавно, по силе и направлению).
    const treeWind = windTreeBend(x, 0.2, 1);
    if (treeWind !== 0) ctx.rotate(treeWind);
    // Ствол: летом/весной/осенью — прежний; зимой его заменяет цельный ствол-дерево ниже.
    const barkMix = lerpColor('#6f4a2e', '#2a1c14', night * 0.62);
    if (bare < 0.98) {
      ctx.save();
      ctx.globalAlpha *= 1 - bare;
      ctx.fillStyle = lerpColor('#7d4e2d', '#3b261b', night * 0.62);
      ctx.strokeStyle = '#472a16';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-18, -95, -20, -210);
      ctx.lineTo(20, -210); ctx.quadraticCurveTo(18, -95, 28, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (bare > 0.02) {
      drawSeasonBareTree(ctx, {
        trunkOnly: true, seed: variant * 3 + 2, forkY: -188, baseHalfW: 29, topHalfW: 15,
        lean: (variant - 1.5) * 4, bark: barkMix, night, alpha: bare,
      });
    }

    // Осень: статичные опавшие листья под деревом; зима: сугроб у ствола.
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, 0, 4, 98, 11, DECID_AUTUMN.map((a) => a.leaf), night, thinning, variant + 1);
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, 2, 3, 78, 16, night, bare);
      drawSeasonSnowBlob(ctx, -50, 1, 36, 9, night, bare * 0.9);
      drawSeasonSnowBlob(ctx, 48, 1, 32, 8, night, bare * 0.85);
    }

    // Крона мягко колышется на ветру вокруг макушки ствола (без рывков, отключается при reduced-motion).
    const swing = swayWave(1.15, x * 0.011) * 0.022 + swayWave(2.05, x * 0.017 + 1.3) * 0.008 + windCrownWave(x, 0.4, 1);
    ctx.save();
    ctx.translate(0, -160);
    ctx.rotate(swing);
    ctx.translate(0, 160);
    const puffs = [[-64, -215, 52, 0], [-28, -268, 62, 1], [28, -266, 60, 1], [64, -212, 50, 0], [0, -220, 62, 1]];
    // Ветки: цельное дерево от развилки (ствол уже нарисован выше). Скелет виден только зимой (по winter weight).
    const forestBranchAlpha = Math.max(0, Math.min(1, (bare - 0.5) / 0.5));
    if (forestBranchAlpha > 0.02) {
      drawSeasonBareTree(ctx, {
        noTrunk: true, seed: variant * 5 + 3 + Math.abs(Math.round(x / 53)), forkY: -188, topHalfW: 15,
        spread: 116, crownCY: -56, crownRY: 92, forkSpan: 16, lean: (variant - 1.5) * 4,
        bark: barkMix, night, alpha: forestBranchAlpha, snow: bare,
      });
    }
    // Листва: осенью боковые кластеры опадают (видны ветки), зимой кроны нет.
    if (crownBase > 0.02) {
      ctx.fillStyle = lerpColor(darkMix, '#143620', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, keep] = puffs[i];
        const a = crownBase * (keep ? 1 : 1 - thinning * 0.1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr + 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(leafMix, '#245733', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, keep] = puffs[i];
        const a = crownBase * (keep ? 1 : 1 - thinning * 0.1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Осень/весна: живые мазки-листочки по кроне.
      if (detail > 0.02) {
        drawSeasonLeafDabs(ctx, puffs, lightMix, night, detail, variant + 1);
      }
      // Весна: бело-розовые облачка цветов.
      if (blossom > 0.02) {
        const spots = [[-42, -246, 8], [8, -282, 9], [44, -238, 8], [-16, -214, 7], [30, -208, 7], [-60, -212, 7], [64, -236, 7], [0, -258, 8]];
        drawSeasonBlossoms(ctx, spots, night, blossom * crownBase * 0.95, variant + 3);
      }
    }
    ctx.restore();
    ctx.restore();
  }

  _drawFluttershyCottage(ctx, x, y, night) {
    const w = this.getSeasonWeights();
    const bare = w[3];
    const thinning = w[2];
    const blossom = w[0];
    const crownBase = Math.max(0, 1 - bare);
    const variant = Math.abs(Math.round(x / 43)) % DECID_AUTUMN.length;
    const autumn = DECID_AUTUMN[variant];
    const roofDark = mixSeason(w, ['#2c6e3a', '#328238', autumn.dark, '#5c3f2a']);
    const roofMid = mixSeason(w, ['#68c85a', '#63c24a', autumn.leaf, '#a67244']);
    const roofLight = mixSeason(w, ['#b0ee8c', '#8fe060', autumn.light, '#c9985e']);
    const snowMid = lerpColor('#e7f1fc', '#909ebc', night * 0.5);
    const snowLight = lerpColor('#ffffff', '#b6c2dc', night * 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;

    // Высокая ветвь-труба справа (дымок выходит на x = 695, y = 202!).
    ctx.fillStyle = lerpColor('#966038', '#4a3022', night * 0.62);
    ctx.strokeStyle = '#523018';
    ctx.beginPath();
    ctx.moveTo(74, -220);
    ctx.quadraticCurveTo(96, -276, 86, -326);
    ctx.lineTo(122, -326);
    ctx.quadraticCurveTo(128, -268, 114, -210);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Большой уютный округлый фасад!
    ctx.fillStyle = lerpColor('#fff6d9', '#8a8cb5', night * 0.62);
    ctx.strokeStyle = lerpColor('#8f6848', '#423640', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-162, 0);
    ctx.quadraticCurveTo(-174, -108, -148, -178);
    ctx.lineTo(148, -178);
    ctx.quadraticCurveTo(174, -108, 162, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Деревянные балки-фахверк.
    ctx.strokeStyle = lerpColor('#a87448', '#4d3a30', night * 0.62);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-154, -138); ctx.lineTo(154, -138);
    ctx.moveTo(-110, -138); ctx.lineTo(-116, 0);
    ctx.moveTo(110, -138); ctx.lineTo(116, 0);
    ctx.stroke();

    // Осень: опавшие листья у дома; зима: сугробы у стен (не закрывают дверь).
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, -62, 8, 128, 11, DECID_AUTUMN.map((a) => a.leaf), night, thinning, 4);
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, -120, 4, 62, 15, night, bare);
      drawSeasonSnowBlob(ctx, 120, 4, 60, 15, night, bare);
      drawSeasonSnowBlob(ctx, -170, 6, 30, 9, night, bare * 0.9);
      drawSeasonSnowBlob(ctx, 172, 6, 28, 8, night, bare * 0.9);
    }

    // Пышная сказочная крыша-холм: лето — как раньше; осенью крона того же объёма, что летом
    // (меняется только цвет); зимой — мягкая белая снежная шапка по форме крыши, без веток.
    const roofPuffs = [[-136, -182, 58, 0], [-68, -242, 76, 1], [8, -268, 86, 2], [84, -238, 74, 1], [140, -180, 56, 0], [0, -206, 92, 2]];
    if (bare > 0.02) {
      drawSeasonSnowMound(ctx, roofPuffs, night, bare);
    }
    const roofAlpha = (k) => crownBase * (k === 0 ? 1 - thinning * 0.06 : k === 2 ? 1 : 1 - thinning * 0.03);
    if (crownBase > 0.02) {
      ctx.fillStyle = lerpColor(roofDark, '#143822', night * 0.62);
      for (const [px, py, pr, k] of roofPuffs) {
        const a = roofAlpha(k);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr + 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(roofMid, '#265c36', night * 0.62);
      for (const [px, py, pr, k] of roofPuffs) {
        const a = roofAlpha(k);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(roofLight, '#387547', night * 0.62);
      ctx.globalAlpha = crownBase * Math.max(0.15, 1 - thinning * 0.22);
      for (const [px, py, pr] of [[-58, -258, 42], [12, -288, 48], [80, -252, 40]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      const detail = Math.max(blossom * 0.75, thinning) * crownBase;
      if (detail > 0.02) {
        drawSeasonLeafDabs(ctx, roofPuffs.map((p) => [p[0], p[1], p[2]]), roofLight, night, detail, variant + 2);
      }
    }

    // Зима: снег на трубе (белая шапка по форме крыши нарисована выше).
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, 84, -336, 40, 10, night, bare);
    }

    // Весна: бело-розовые цветочные облачка на крыше.
    if (blossom > 0.02) {
      drawSeasonBlossoms(ctx, [[-120, -224, 12], [-62, -272, 14], [6, -302, 15], [78, -268, 14], [132, -220, 12], [-20, -232, 11], [40, -236, 11]], night, blossom * crownBase * 0.95, variant + 3);
    }

    // Цветы прямо на травяной крыше домика Флаттершай (осенью гаснут, весной ярче, зимой нет).
    const roofFlowers = [[-104, -208, '#ff9ec9'], [-36, -248, '#fff07a'], [38, -256, '#ff9ec9'], [108, -214, '#fff07a'], [4, -214, '#ffffff']];
    const flowerA = Math.max(0, Math.min(1, (1 + 0.2 * blossom) * (1 - 0.85 * thinning - 1.0 * bare)));
    if (flowerA > 0.02) {
      ctx.save();
      ctx.globalAlpha = flowerA;
      for (const [fx, fy, fc] of roofFlowers) {
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(fx, fy, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Приглашающая большая арочная дверь Флаттершай (с ковриком и золотой ручкой!).
    ctx.fillStyle = lerpColor('#8fe060', '#34663c', night * 0.55);
    ctx.beginPath(); ctx.ellipse(0, 6, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lerpColor('#f2a6c9', '#6e405e', night * 0.58);
    ctx.strokeStyle = '#8c4b6e';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-34, -104, 68, 104, [34, 34, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lerpColor('#fff8cc', '#ffe282', Math.min(1, 0.35 + night));
    ctx.beginPath(); ctx.arc(0, -68, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe052';
    ctx.beginPath(); ctx.arc(19, -46, 5, 0, Math.PI * 2); ctx.fill();

    // Уютные круглые окошки!
    for (const [wx, wy, wr] of [[-86, -68, 22], [86, -68, 22], [0, -182, 24]]) {
      ctx.fillStyle = lerpColor('#a8ecff', '#ffe282', Math.min(1, night * 1.45));
      ctx.strokeStyle = '#8f6036';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wx - wr, wy); ctx.lineTo(wx + wr, wy);
      ctx.moveTo(wx, wy - wr); ctx.lineTo(wx, wy + wr);
      ctx.stroke();
    }

    // Зима: снежные дуги на круглых окошках (не закрывают стёкла).
    if (bare > 0.02) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const [wx, wy, wr] of [[-86, -68, 22], [86, -68, 22], [0, -182, 24]]) {
        ctx.globalAlpha = bare * 0.95;
        ctx.strokeStyle = snowMid;
        ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.arc(wx, wy, wr + 1.5, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
        ctx.strokeStyle = snowLight;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(wx, wy, wr + 2.0, -Math.PI * 0.76, -Math.PI * 0.34); ctx.stroke();
      }
      ctx.restore();
    }
    // Праздник (зима): огоньки по карнизу, венок над дверью, снежинки на крыше домика Флаттершай.
    if (holidayHooks.active) holidayHooks.landmark(ctx, 'fluttershy', night);
    ctx.restore();
  }

  // ============================================================================
  // ЗОНА 1: ЯБЛОЧНАЯ АЛЛЕЯ (1280..2560)
  // ============================================================================

  _drawZoneFarm(ctx, pal, night, elapsed) {
    // 1. Ветряная мельница.
    ctx.save();
    ctx.translate(2075, 520);
    ctx.strokeStyle = lerpColor('#8c5838', '#4f3a36', night * 0.6);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-8, -225);
    ctx.moveTo(26, 0); ctx.lineTo(8, -225);
    ctx.lineWidth = 3;
    for (const hy of [-50, -110, -170]) {
      const w = 22 * (1 + hy / 260);
      ctx.moveTo(-w, hy); ctx.lineTo(w, hy);
    }
    ctx.stroke();
    ctx.translate(0, -228);
    ctx.rotate(elapsed * 0.48);
    ctx.fillStyle = lerpColor('#f2d6a2', '#8e849e', night * 0.55);
    ctx.strokeStyle = '#7d5033';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -54); ctx.lineTo(10, -54); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#c43b3b';
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. Увеличенный Красный амбар (1.14x, дверь x = 1760 — можно зайти внутрь!).
    ctx.save();
    ctx.translate(1760, 528);
    ctx.scale(1.14, 1.14);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = lerpColor('#7a2020', '#3a1a24', night * 0.6);

    ctx.fillStyle = lerpColor('#e04343', '#7a2b3d', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-148, 0); ctx.lineTo(-148, -142); ctx.lineTo(-110, -218);
    ctx.lineTo(0, -264); ctx.lineTo(110, -218); ctx.lineTo(148, -142); ctx.lineTo(148, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.strokeStyle = lerpColor('#c23232', '#5c1f30', night * 0.62);
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.55;
    for (let bx = -124; bx <= 124; bx += 22) {
      if (Math.abs(bx) < 58) continue;
      ctx.beginPath(); ctx.moveTo(bx, -2); ctx.lineTo(bx, Math.abs(bx) > 108 ? -140 : -208); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = lerpColor('#fff5e4', '#9aa0c4', night * 0.65);
    ctx.beginPath();
    ctx.moveTo(-162, -138); ctx.lineTo(-118, -228); ctx.lineTo(0, -278);
    ctx.lineTo(118, -228); ctx.lineTo(162, -138); ctx.lineTo(144, -140);
    ctx.lineTo(108, -216); ctx.lineTo(0, -260); ctx.lineTo(-108, -216); ctx.lineTo(-144, -140);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Большие входные белые крестовые ворота.
    ctx.fillStyle = lerpColor('#fff9ee', '#b2b6d6', night * 0.6);
    ctx.fillRect(-58, -112, 116, 112); ctx.strokeRect(-58, -112, 116, 112);
    ctx.fillStyle = lerpColor('#c93434', '#632233', night * 0.62);
    ctx.fillRect(-50, -104, 46, 100); ctx.fillRect(4, -104, 46, 100);
    ctx.strokeStyle = lerpColor('#fff9ee', '#b2b6d6', night * 0.6);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-50, -104); ctx.lineTo(-4, -4); ctx.moveTo(-4, -104); ctx.lineTo(-50, -4);
    ctx.moveTo(4, -104); ctx.lineTo(50, -4); ctx.moveTo(50, -104); ctx.lineTo(4, -4);
    ctx.stroke();

    ctx.fillStyle = lerpColor('#9ee0ff', '#ffe28a', Math.min(1, night * 1.4));
    ctx.strokeStyle = '#fff9ee';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -174, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Праздник (зима): гирлянды по скатам, венки на стенах, бант над воротами амбара Эпплджек.
    if (holidayHooks.active) holidayHooks.landmark(ctx, 'barn', night);
    ctx.restore();

    this._drawWoodFence(ctx, 1380, 526, 200, night);
    this._drawWoodFence(ctx, 1940, 526, 540, night);
    this._drawAppleBasket(ctx, 1580, 534, night);
    this._drawAppleBasket(ctx, 1940, 534, night);
  }

  _drawAppleBasket(ctx, x, y, night) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = lerpColor('#e03b3b', '#872936', night * 0.6);
    for (const [ax, ay] of [[-12, -22], [0, -25], [12, -22], [-6, -18], [6, -18]]) {
      ctx.beginPath(); ctx.arc(ax, ay, 7.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lerpColor('#d99b52', '#7a5838', night * 0.6);
    ctx.strokeStyle = '#7d4e21';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(20, -18); ctx.lineTo(15, 0); ctx.lineTo(-15, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  _drawWoodFence(ctx, x, y, w, night) {
    ctx.save();
    ctx.fillStyle = lerpColor('#d69f66', '#745640', night * 0.6);
    ctx.strokeStyle = lerpColor('#8c5b2f', '#423026', night * 0.6);
    ctx.lineWidth = 2.4;
    ctx.fillRect(x, y - 34, w, 9); ctx.strokeRect(x, y - 34, w, 9);
    ctx.fillRect(x, y - 16, w, 9); ctx.strokeRect(x, y - 16, w, 9);
    for (let px = x; px <= x + w; px += 48) {
      ctx.beginPath(); ctx.roundRect(px - 6, y - 48, 12, 48, 4); ctx.fill(); ctx.stroke();
    }
    // Зима: снежная полоса на верхней перекладине и шапки на столбиках.
    const bare = this.getSeasonWeights()[3];
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, x, y - 38, w, 6, night, bare, 3);
      for (let px = x; px <= x + w; px += 48) {
        drawSeasonSnowBlob(ctx, px, y - 50, 7, 4, night, bare * 0.95);
      }
    }
    ctx.restore();
  }

  // ============================================================================
  // ЗОНА 2: ЦЕНТРАЛЬНАЯ ПОЛЯНКА ПОНИВИЛЛЯ (2560..3840)
  // ============================================================================

  _drawZoneCenter(ctx, pal, night) {
    this._drawHeartFence(ctx, 2660, 526, 290, night);
    this._drawHeartFence(ctx, 3200, 526, 210, night);
    this._drawCottage(ctx, 3070, 526, night);
    // Увеличенный «Сахарный уголок» (x = 3570, дверь полностью открыта — можно зайти внутрь!).
    this._drawSugarcubeCorner(ctx, 3570, 528, night);
    this._drawFlowerBush(ctx, 2944, 526, 36, '#ff8fc4', night);
    this._drawFlowerBush(ctx, 3194, 526, 34, '#fff176', night);
    this._drawFlowerBush(ctx, 3750, 526, 38, '#f48fb1', night);
  }

  _drawCottage(ctx, x, y, night) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = lerpColor('#8f6848', '#423640', night * 0.6);

    ctx.fillStyle = lerpColor('#d9a396', '#6d5466', night * 0.6);
    ctx.beginPath(); ctx.roundRect(52, -282, 30, 82, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#fff3d9', '#8a8cb5', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-108, 0); ctx.quadraticCurveTo(-116, -92, -98, -148);
    ctx.lineTo(98, -148); ctx.quadraticCurveTo(116, -92, 108, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#f7d5d8', '#7d75a6', night * 0.62);
    ctx.beginPath(); ctx.moveTo(-76, -142); ctx.quadraticCurveTo(0, -252, 76, -142); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#f5c85b', '#876f4b', night * 0.62);
    ctx.strokeStyle = lerpColor('#a8791d', '#4d3e28', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-128, -126); ctx.bezierCurveTo(-110, -218, -42, -264, 0, -274);
    ctx.bezierCurveTo(42, -264, 110, -218, 128, -126);
    ctx.quadraticCurveTo(64, -148, 0, -138); ctx.quadraticCurveTo(-64, -148, -128, -126);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.strokeStyle = lerpColor('#c99424', '#5c4b2f', night * 0.62);
    ctx.lineWidth = 2.0; ctx.globalAlpha = 0.52;
    for (const [x1, y1, cx1, cy1, x2, y2] of [
      [-86, -158, -56, -214, -14, -264], [-42, -148, -24, -206, -4, -268],
      [42, -148, 24, -206, 4, -268], [86, -158, 56, -214, 14, -264],
    ]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx1, cy1, x2, y2); ctx.stroke(); }
    ctx.restore();

    ctx.strokeStyle = lerpColor('#b3845d', '#4d3e4a', night * 0.62);
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-104, -124); ctx.lineTo(104, -124); ctx.stroke();

    ctx.fillStyle = lerpColor('#b388eb', '#5e4b8a', night * 0.6);
    ctx.strokeStyle = '#6f4b9e';
    ctx.beginPath();
    ctx.moveTo(-24, 0); ctx.lineTo(-24, -68); ctx.arc(0, -68, 24, Math.PI, 0); ctx.lineTo(24, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(13, -34, 4, 0, Math.PI * 2); ctx.fill();

    for (const [wx, wy, wr] of [[-62, -68, 20], [62, -68, 20], [0, -172, 18]]) {
      ctx.fillStyle = lerpColor('#a8ecff', '#ffe282', Math.min(1, night * 1.45));
      ctx.strokeStyle = '#8f6848'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx - wr, wy); ctx.lineTo(wx + wr, wy); ctx.moveTo(wx, wy - wr); ctx.lineTo(wx, wy + wr); ctx.stroke();
    }
    ctx.restore();
  }

  _drawSugarcubeCorner(ctx, x, y, night) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.14, 1.14);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.8;

    ctx.fillStyle = lerpColor('#ff9ec7', '#824d6f', night * 0.6);
    ctx.strokeStyle = '#b34d7a';
    ctx.beginPath(); ctx.roundRect(62, -296, 28, 86, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#fff6e5', '#8b8db5', night * 0.62);
    ctx.strokeStyle = lerpColor('#c27ca0', '#544061', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-124, 0); ctx.lineTo(-136, -138); ctx.lineTo(136, -138); ctx.lineTo(124, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#8ce3e0', '#4f7f8a', night * 0.6);
    for (const sx of [-98, -56, 56, 98]) ctx.fillRect(sx - 8, -134, 16, 130);

    ctx.fillStyle = lerpColor('#ff8ec6', '#8a4674', night * 0.62);
    ctx.strokeStyle = lerpColor('#c24885', '#52284a', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-148, -134); ctx.bezierCurveTo(-152, -238, -74, -276, 0, -280);
    ctx.bezierCurveTo(74, -276, 152, -238, 148, -134);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#7de8e8', '#4c8294', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-150, -142);
    for (let dx = -150; dx <= 150; dx += 30) {
      ctx.quadraticCurveTo(dx + 15, -108 - ((Math.abs(dx) * 7) % 16), dx + 30, -142);
    }
    ctx.lineTo(148, -158); ctx.lineTo(-148, -158); ctx.closePath(); ctx.fill(); ctx.stroke();

    const sprinkles = [
      [-82, -202, '#fff066', 0.4], [-34, -224, '#7de8e8', -0.5], [28, -230, '#fff066', 0.3],
      [84, -198, '#b388ff', -0.4], [-58, -180, '#ffffff', 0.6], [52, -182, '#ffffff', -0.3],
      [0, -206, '#ff5c8d', 0.1],
    ];
    ctx.lineWidth = 4.5;
    for (const [sx, sy, sc, sr] of sprinkles) {
      ctx.strokeStyle = sc;
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(sr) * 8, sy - Math.sin(sr) * 8);
      ctx.lineTo(sx + Math.cos(sr) * 8, sy + Math.sin(sr) * 8);
      ctx.stroke();
    }

    ctx.strokeStyle = '#3b8c3b'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, -304); ctx.quadraticCurveTo(10, -332, 24, -336); ctx.stroke();
    ctx.fillStyle = '#ff3b5c'; ctx.strokeStyle = '#9e1932'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, -296, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath(); ctx.ellipse(-6, -303, 5, 3.2, -0.5, 0, Math.PI * 2); ctx.fill();

    // Нарядная открытая входная дверь-арка!
    ctx.fillStyle = lerpColor('#ff69a8', '#7d335c', night * 0.6);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-28, -88, 56, 88, [28, 28, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe052';
    ctx.beginPath(); ctx.arc(14, -40, 4.5, 0, Math.PI * 2); ctx.fill();

    for (const wx of [-78, 78]) {
      ctx.fillStyle = lerpColor('#b3f2ff', '#ffe282', Math.min(1, night * 1.45));
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(wx, -68, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wx - 21, -68); ctx.lineTo(wx + 21, -68);
      ctx.moveTo(wx, -89); ctx.lineTo(wx, -47);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawHeartFence(ctx, x, y, w, night) {
    ctx.save();
    ctx.fillStyle = lerpColor('#fff9fb', '#a6a8c7', night * 0.6);
    ctx.strokeStyle = lerpColor('#d49bb8', '#5e5070', night * 0.6);
    ctx.lineWidth = 2.2;
    ctx.fillRect(x, y - 34, w, 8); ctx.strokeRect(x, y - 34, w, 8);
    ctx.fillRect(x, y - 16, w, 8); ctx.strokeRect(x, y - 16, w, 8);
    for (let px = x; px <= x + w; px += 30) {
      ctx.beginPath(); ctx.roundRect(px - 6, y - 48, 12, 48, [6, 6, 1, 1]); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // ============================================================================
  // ЗОНА 3: РУЧЕЁК, МОСТИК И БИБЛИОТЕКА «ЗОЛОТОЙ ДУБ» (3840..5120)
  // ============================================================================

  _drawZoneEast(ctx, pal, night, elapsed, bottomY) {
    const endY = Math.max(900, bottomY);
    ctx.save();
    ctx.fillStyle = lerpColor('#b8f0e8', '#446888', night * 0.6);
    this._traceBrook(ctx, 4198, 514, endY, 74);
    ctx.fill();
    ctx.fillStyle = pal.waterTop;
    this._traceBrook(ctx, 4198, 514, endY, 62);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.58)';
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const wy = 536 + ((i * 44 + elapsed * 18) % 340);
      const wx = 4198 + Math.sin(wy * 0.015) * 18 + (i % 2 === 0 ? -16 : 14);
      ctx.beginPath(); ctx.moveTo(wx - 14, wy); ctx.quadraticCurveTo(wx, wy + 3, wx + 14, wy); ctx.stroke();
    }

    ctx.fillStyle = lerpColor('#e8e4d8', '#7d7f9c', night * 0.6);
    ctx.strokeStyle = lerpColor('#a8a396', '#4c4e69', night * 0.6);
    ctx.lineWidth = 2.2;
    for (const [sx, sy, rx, ry] of [
      [4152, 628, 17, 10], [4190, 636, 20, 11], [4230, 628, 18, 10], [4264, 632, 15, 9],
    ]) {
      ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    for (const [lx, ly] of [[4170, 668], [4228, 594], [4206, 704]]) {
      ctx.fillStyle = lerpColor('#52bf5a', '#266134', night * 0.6);
      ctx.beginPath(); ctx.ellipse(lx, ly, 16, 8, 0.1, 0.25, Math.PI * 1.9); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9ec7';
      ctx.beginPath(); ctx.arc(lx, ly - 3, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    this._drawFlowerBush(ctx, 4136, 526, 28, '#fff176', night);
    this._drawFlowerBush(ctx, 4258, 526, 28, '#ff9ec7', night);
    this._drawWishingWell(ctx, WISHING_WELL.x, WISHING_WELL.z, night, elapsed);
    // Увеличенная Библиотека «Золотой Дуб» (x = 4870, дверь — можно зайти внутрь!).
    this._drawGoldenOakLibrary(ctx, 4870, 534, night);
  }

  _traceBrook(ctx, cx, y0, y1, baseHalfW) {
    ctx.beginPath();
    ctx.moveTo(cx - baseHalfW * 0.52, y0);
    for (let y = y0; y <= y1; y += 32) {
      const t = (y - y0) / (y1 - y0);
      const w = baseHalfW * (0.52 + t * 0.9);
      ctx.lineTo(cx + Math.sin(y * 0.015) * 18 - w, y);
    }
    for (let y = y1; y >= y0; y -= 32) {
      const t = (y - y0) / (y1 - y0);
      const w = baseHalfW * (0.52 + t * 0.9);
      ctx.lineTo(cx + Math.sin(y * 0.015) * 18 + w, y);
    }
    ctx.closePath();
  }

  _drawWishingWell(ctx, x, y, night, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.8;
    ctx.fillStyle = lerpColor('#dcd8ec', '#686a8c', night * 0.6);
    ctx.strokeStyle = '#6b6587';
    ctx.beginPath(); ctx.roundRect(-40, -44, 80, 44, [8, 8, 12, 12]); ctx.fill(); ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = lerpColor('#b2adc7', '#4e5070', night * 0.6);
    ctx.beginPath();
    ctx.moveTo(-38, -28); ctx.lineTo(38, -28); ctx.moveTo(-38, -14); ctx.lineTo(38, -14);
    ctx.moveTo(-14, -42); ctx.lineTo(-14, -28); ctx.moveTo(14, -42); ctx.lineTo(14, -28);
    ctx.moveTo(0, -28); ctx.lineTo(0, -14);
    ctx.moveTo(-22, -14); ctx.lineTo(-22, -2); ctx.moveTo(22, -14); ctx.lineTo(22, -2);
    ctx.stroke();

    ctx.fillStyle = lerpColor('#6ed8f5', '#4b86b8', night * 0.55);
    ctx.beginPath(); ctx.ellipse(0, -43, 30, 6.5, 0, 0, Math.PI * 2); ctx.fill();

    if (this.wellGlow > 0.02) {
      const g = ctx.createRadialGradient(0, -48, 4, 0, -64, 76 * this.wellGlow);
      g.addColorStop(0, `rgba(140, 240, 255, ${(this.wellGlow * 0.88).toFixed(2)})`);
      g.addColorStop(1, 'rgba(140, 235, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -64, 76 * this.wellGlow, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = lerpColor('#b37b4b', '#5e402b', night * 0.6);
    ctx.strokeStyle = '#633c1e'; ctx.lineWidth = 2.2;
    ctx.fillRect(-31, -96, 8, 54); ctx.strokeRect(-31, -96, 8, 54);
    ctx.fillRect(23, -96, 8, 54); ctx.strokeRect(23, -96, 8, 54);
    ctx.fillRect(-32, -80, 64, 6);

    const sway = Math.sin(elapsed * 2.0) * 2.5;
    ctx.strokeStyle = '#d9c29c'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(sway, -58); ctx.stroke();
    ctx.fillStyle = lerpColor('#c98c53', '#6e4a2d', night * 0.6);
    ctx.strokeStyle = '#633c1e';
    ctx.beginPath();
    ctx.moveTo(sway - 9, -58); ctx.lineTo(sway + 9, -58);
    ctx.lineTo(sway + 7, -45); ctx.lineTo(sway - 7, -45);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#9b72cf', '#4e3a73', night * 0.6);
    ctx.strokeStyle = '#53357a'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-52, -88); ctx.quadraticCurveTo(-18, -104, 0, -128);
    ctx.quadraticCurveTo(18, -104, 52, -88);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const bare = this.getSeasonWeights()[3];
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, 0, -116, 24, 8, night, bare * 0.95);
      drawSeasonSnowBlob(ctx, 0, 4, 52, 11, night, bare * 0.9);
    }
    ctx.restore();
  }

  _drawGoldenOakLibrary(ctx, x, y, night) {
    const w = this.getSeasonWeights();
    const bare = w[3];
    const thinning = w[2];
    const blossom = w[0];
    const crownBase = Math.max(0, 1 - bare);
    const variant = Math.abs(Math.round(x / 61)) % DECID_AUTUMN.length;
    const autumn = DECID_AUTUMN[variant];
    const spring = DECID_SPRING[variant % DECID_SPRING.length];
    const crownDark = mixSeason(w, [spring.dark, '#328538', autumn.dark, '#5c3f2a']);
    const crownMid = mixSeason(w, [spring.leaf, '#63c44b', autumn.leaf, '#a67244']);
    const crownLight = mixSeason(w, [spring.light, '#8fe060', autumn.light, '#c9985e']);
    const snowMid = lerpColor('#e7f1fc', '#909ebc', night * 0.5);
    const snowLight = lerpColor('#ffffff', '#b6c2dc', night * 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.12, 1.12);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.0;

    ctx.fillStyle = lerpColor('#9e663b', '#4d3324', night * 0.62);
    ctx.strokeStyle = lerpColor('#5c361a', '#291a12', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(-140, 0); ctx.bezierCurveTo(-110, -46, -102, -140, -112, -238);
    ctx.lineTo(118, -238); ctx.bezierCurveTo(106, -140, 114, -46, 152, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Осень: опавшие листья у корней; зима: сугробы у основания (не закрывают дверь).
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, -52, 6, 140, 12, DECID_AUTUMN.map((a) => a.leaf), night, thinning, 5);
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, -128, 4, 70, 16, night, bare);
      drawSeasonSnowBlob(ctx, 138, 4, 66, 15, night, bare);
      drawSeasonSnowBlob(ctx, -176, 6, 34, 10, night, bare * 0.9);
      drawSeasonSnowBlob(ctx, 184, 6, 32, 9, night, bare * 0.9);
    }

    // Ветки библиотеки-дерева: выходят из ВЕРХНЕЙ ЧАСТИ ствола-дома (ниже кромки стен),
    // расходятся вверх по объёму кроны; основание веток перекрыто округлой верхушкой ствола.
    // Скелет виден только зимой (по winter weight), как у лиственных.
    const libBark = lerpColor('#6a4630', '#2a1c14', night * 0.62);
    const winterWeight = bare;
    const branchAlpha = Math.max(0, Math.min(1, (winterWeight - 0.5) / 0.5));
    if (branchAlpha > 0.02) {
      drawSeasonBareTree(ctx, {
        noTrunk: true, seed: 21, forkY: -232, topHalfW: 24, spread: 222, crownCY: -70, crownRY: 132,
        forkSpan: 42, forkRise: 14, lean: 2,
        bark: libBark, night, alpha: branchAlpha, snow: bare,
      });
      // Округлая верхушка ствола поверх оснований веток: плавный переход ствол → развилка.
      ctx.save();
      ctx.globalAlpha *= branchAlpha;
      ctx.fillStyle = libBark;
      ctx.strokeStyle = lerpColor('#4a2c17', '#20130e', night * 0.62);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-114, -234);
      ctx.bezierCurveTo(-108, -254, -64, -266, 2, -266);
      ctx.bezierCurveTo(68, -266, 108, -252, 118, -234);
      ctx.quadraticCurveTo(4, -224, -114, -234);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Зима: снежная шапка на верхушке ствола маскирует стык веток (окна не закрыты).
      if (bare > 0.02) {
        drawSeasonSnowBlob(ctx, 2, -262, 88, 13, night, bare);
        drawSeasonSnowBlob(ctx, -66, -254, 34, 9, night, bare * 0.9);
        drawSeasonSnowBlob(ctx, 74, -254, 32, 9, night, bare * 0.9);
      }
    }
    const puffs = [
      [-155, -245, 72, 0], [-88, -305, 86, 1], [0, -335, 98, 1], [94, -300, 88, 1],
      [158, -242, 74, 0], [-40, -250, 78, 2], [48, -248, 80, 2],
    ];
    const crownAlpha = (k) => crownBase * (k === 0 ? 1 - thinning * 0.06 : k === 2 ? 1 - thinning * 0.03 : 1);
    if (crownBase > 0.02) {
      // Крона библиотеки-дуба мягко наклоняется/волнуется по ветру вокруг развилки.
      ctx.save();
      ctx.translate(0, -232);
      ctx.rotate(windCrownWave(x, 0.3, 1.4));
      ctx.translate(0, 232);
      ctx.fillStyle = lerpColor(crownDark, '#143822', night * 0.62);
      for (const [px, py, pr, k] of puffs) {
        const a = crownAlpha(k);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr + 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(crownMid, '#275c36', night * 0.62);
      for (const [px, py, pr, k] of puffs) {
        const a = crownAlpha(k);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(crownLight, '#387547', night * 0.62);
      ctx.globalAlpha = crownBase * Math.max(0.15, 1 - thinning * 0.2);
      for (const [px, py, pr] of [[-78, -324, 48], [6, -356, 56], [88, -318, 46]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      const detail = Math.max(blossom * 0.75, thinning) * crownBase;
      if (detail > 0.02) {
        drawSeasonLeafDabs(ctx, puffs.map((p) => [p[0], p[1], p[2]]), crownLight, night, detail, variant + 6);
      }
      // Весна: бело-розовые цветы на кроне.
      if (blossom > 0.02) {
        drawSeasonBlossoms(ctx, [[-140, -268, 14], [-82, -324, 16], [-24, -360, 16], [34, -362, 16], [96, -320, 16], [156, -264, 14], [0, -300, 14], [-52, -286, 12], [58, -284, 12]], night, blossom * crownBase * 0.95, variant + 7);
      }
      ctx.restore();
    }
        ctx.strokeStyle = lerpColor('#784824', '#382217', night * 0.62);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-88, -14); ctx.quadraticCurveTo(-76, -80, -82, -162);
    ctx.moveTo(86, -14); ctx.quadraticCurveTo(78, -92, 84, -172);
    ctx.moveTo(-42, -110); ctx.quadraticCurveTo(-36, -160, -44, -210);
    ctx.stroke();

    ctx.fillStyle = lerpColor('#c98d4f', '#6b492c', night * 0.6);
    ctx.strokeStyle = '#5c361a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(-30, -98, 60, 98, [30, 30, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(15, -46, 4.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = lerpColor('#fff0a8', '#ffd24d', Math.min(1, 0.4 + night));
    ctx.strokeStyle = '#5c361a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -116, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    for (const [wx, wy, wr] of [[-58, -166, 20], [64, -124, 21], [8, -198, 23]]) {
      ctx.fillStyle = lerpColor('#ffe999', '#ffd452', Math.min(1, 0.35 + night));
      ctx.strokeStyle = '#5c361a'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx - wr, wy); ctx.lineTo(wx + wr, wy); ctx.moveTo(wx, wy - wr); ctx.lineTo(wx, wy + wr); ctx.stroke();
    }
    // Зима: снежные дуги на круглых окошках и снег на порожке-ветви.
    if (bare > 0.02) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const [wx, wy, wr] of [[-58, -166, 20], [64, -124, 21], [8, -198, 23]]) {
        ctx.globalAlpha = bare * 0.95;
        ctx.strokeStyle = snowMid;
        ctx.lineWidth = 5.2;
        ctx.beginPath(); ctx.arc(wx, wy, wr + 1.5, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
        ctx.strokeStyle = snowLight;
        ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.arc(wx, wy, wr + 2.0, -Math.PI * 0.76, -Math.PI * 0.34); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ============================================================================
  // ЗОНА 4: КРИСТАЛЬНО-ЦВЕТОЧНЫЙ САД И БУТИК «КАРУСЕЛЬ» (5120..6400) — НОВЫЙ БИОМ!
  // ============================================================================

  _drawZoneGarden(ctx, pal, night, elapsed) {
    // 1. Цветущие нежно-розовые деревья сакуры!
    this._drawSakuraTree(ctx, 5190, 534, 1.05, night);
    this._drawSakuraTree(ctx, 6265, 534, 1.12, night);

    // 2. Белая мраморная балюстрада с золотыми шарами.
    this._drawGardenBalustrade(ctx, 5260, 526, 330, night);
    this._drawGardenBalustrade(ctx, 5930, 526, 310, night);

    // 3. Большой роскошный БУТИК «КАРУСЕЛЬ» Рарити (x = 5760, дверь — можно зайти внутрь!).
    this._drawCarouselBoutique(ctx, 5760, 528, night);

    // 4. Два интерактивных кластера сверкающих кристаллов!
    this._drawCrystalCluster(ctx, 5295, 528, '#7de8ff', '#2ca0cc', this.propPulse.get('crystal_left') || 0, elapsed);
    this._drawCrystalCluster(ctx, 6225, 528, '#ff9ed2', '#c24885', this.propPulse.get('crystal_right') || 0, elapsed + 1.4);

    // Нежные цветочные кусты.
    this._drawFlowerBush(ctx, 5570, 528, 32, '#d6b8ff', night);
    this._drawFlowerBush(ctx, 5950, 528, 34, '#8ce8ff', night);
  }

  _drawSakuraTree(ctx, x, y, s, night) {
    drawSoftShadow(ctx, x, y + 2, 94 * s, 26 * s, 0.32);
    const w = this.getSeasonWeights();
    const variant = Math.abs(Math.round(x / 47)) % SAKURA_AUTUMN.length;
    const autumn = SAKURA_AUTUMN[variant];
    const darkMix = mixSeason(w, [SAKURA_SPRING.dark, '#d46ca0', autumn.dark, SAKURA_WINTER.dark]);
    const leafMix = mixSeason(w, [SAKURA_SPRING.leaf, '#ffb3dc', autumn.leaf, SAKURA_WINTER.leaf]);
    const lightMix = mixSeason(w, [SAKURA_SPRING.light, '#ffe0f2', autumn.light, SAKURA_WINTER.light]);
    const bare = w[3];
    const thinning = w[2];
    const blossom = w[0];
    const crownBase = Math.max(0, 1 - bare);
    const detail = Math.max(blossom * 0.75, thinning) * crownBase;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const sakuraWind = windTreeBend(x, 0.6, 1);
    if (sakuraWind !== 0) ctx.rotate(sakuraWind);
    // Ствол: летом/весной/осенью — прежний; зимой — цельный ствол-дерево ниже.
    const sakuraBark = lerpColor('#6a4638', '#2c1f1c', night * 0.62);
    if (bare < 0.98) {
      ctx.save();
      ctx.globalAlpha *= 1 - bare;
      ctx.fillStyle = lerpColor('#8c5b4f', '#422c2e', night * 0.62);
      ctx.strokeStyle = '#4f2f2b'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-16, -90, -18, -195);
      ctx.lineTo(18, -195); ctx.quadraticCurveTo(16, -90, 26, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (bare > 0.02) {
      drawSeasonBareTree(ctx, {
        trunkOnly: true, seed: variant * 3 + 5, forkY: -176, baseHalfW: 27, topHalfW: 13,
        lean: (variant - 1) * 4, bark: sakuraBark, night, alpha: bare,
      });
    }
    // Осень: опавшие листья под сакурой; зима: сугроб у ствола.
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, 0, 4, 108, 12, SAKURA_AUTUMN.map((a) => a.leaf), night, thinning, variant + 2);
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, 2, 3, 84, 17, night, bare);
      drawSeasonSnowBlob(ctx, -56, 1, 38, 9, night, bare * 0.9);
      drawSeasonSnowBlob(ctx, 54, 1, 34, 8, night, bare * 0.85);
    }

    // Пышная крона плавно покачивается на ветру.
    const swing = swayWave(1.05, x * 0.013) * 0.02 + swayWave(1.9, x * 0.02 + 0.6) * 0.007 + windCrownWave(x, 0.9, 1);
    ctx.save();
    ctx.translate(0, -150);
    ctx.rotate(swing);
    ctx.translate(0, 150);
    const puffs = [[-68, -198, 52, 0], [-30, -250, 62, 1], [30, -248, 60, 1], [68, -196, 50, 0], [0, -206, 62, 1]];
    // Ветки: цельное дерево от развилки (ствол нарисован выше). Скелет виден только зимой (по winter weight).
    const sakuraBranchAlpha = Math.max(0, Math.min(1, (bare - 0.5) / 0.5));
    if (sakuraBranchAlpha > 0.02) {
      drawSeasonBareTree(ctx, {
        noTrunk: true, seed: variant * 5 + 9 + Math.abs(Math.round(x / 47)), forkY: -176, topHalfW: 13,
        spread: 120, crownCY: -53, crownRY: 86, forkSpan: 14, lean: (variant - 1) * 4,
        bark: sakuraBark, night, alpha: sakuraBranchAlpha, snow: bare,
      });
    }
    if (crownBase > 0.02) {
      ctx.fillStyle = lerpColor(darkMix, '#5e2e52', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, keep] = puffs[i];
        const a = crownBase * (keep ? 1 : 1 - thinning * 0.1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr + 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(leafMix, '#8f4f7d', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, keep] = puffs[i];
        const a = crownBase * (keep ? 1 : 1 - thinning * 0.1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = Math.min(1, crownBase) * 0.9;
      ctx.fillStyle = lerpColor(lightMix, '#b578a6', night * 0.62);
      for (const [px, py, pr] of [[-26, -264, 30], [28, -262, 28]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (detail > 0.02) {
        drawSeasonLeafDabs(ctx, puffs, lightMix, night, detail, variant + 5);
      }
      // Весна: белые цветочные облачка поверх светло-розовой кроны.
      if (blossom > 0.02) {
        const spots = [[-52, -222, 10], [-12, -274, 12], [32, -270, 11], [-78, -200, 9], [78, -200, 9], [10, -214, 10], [50, -230, 9], [-30, -240, 10]];
        drawSeasonBlossoms(ctx, spots, night, blossom * crownBase * 0.95, variant + 6);
      }
    }
    ctx.restore();
    ctx.restore();
  }

  _drawGardenBalustrade(ctx, x, y, w, night) {
    const sw = this.getSeasonWeights();
    const bare = sw[3];
    const thinning = sw[2];
    ctx.save();
    ctx.fillStyle = lerpColor('#ffffff', '#9da0c4', night * 0.6);
    ctx.strokeStyle = lerpColor('#b8a4d4', '#584e75', night * 0.6);
    ctx.lineWidth = 2.2;
    ctx.fillRect(x, y - 34, w, 9); ctx.strokeRect(x, y - 34, w, 9);
    for (let px = x; px <= x + w; px += 38) {
      ctx.beginPath(); ctx.roundRect(px - 6, y - 46, 12, 46, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd966';
      ctx.beginPath(); ctx.arc(px, y - 50, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lerpColor('#ffffff', '#9da0c4', night * 0.6);
    }
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, x + w * 0.5, y + 2, w * 0.45, 8, ['#e0902f', '#c96a2e', '#d9a83a', '#b9542f'], night, thinning, 6);
    }
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, x, y - 38, w, 6, night, bare, 3);
    }
    ctx.restore();
  }

  _drawCarouselBoutique(ctx, x, y, night) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.0;

    // Две боковые изящные башенки!
    for (const side of [-1, 1]) {
      const tx = side * 142;
      ctx.fillStyle = lerpColor('#fff9ff', '#8785b0', night * 0.62);
      ctx.strokeStyle = lerpColor('#9b72cf', '#4c3a70', night * 0.62);
      ctx.beginPath(); ctx.roundRect(tx - 34, -182, 68, 182, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lerpColor('#9b72cf', '#4e3a73', night * 0.62);
      ctx.beginPath(); ctx.moveTo(tx - 44, -180); ctx.lineTo(tx, -258); ctx.lineTo(tx + 44, -180); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd966';
      ctx.beginPath(); ctx.arc(tx, -262, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Главный круглый белый фасад!
    ctx.fillStyle = lerpColor('#ffffff', '#8f8cb8', night * 0.62);
    ctx.strokeStyle = lerpColor('#9b72cf', '#4c3a70', night * 0.62);
    ctx.beginPath(); ctx.roundRect(-132, -168, 264, 168, [12, 12, 0, 0]); ctx.fill(); ctx.stroke();

    // Полосатый купол-шатёр «Карусель»!
    const traceDome = () => {
      ctx.beginPath();
      ctx.moveTo(-152, -164);
      ctx.bezierCurveTo(-148, -264, -68, -304, 0, -328);
      ctx.bezierCurveTo(68, -304, 148, -264, 152, -164);
      ctx.closePath();
    };
    ctx.save();
    traceDome();
    ctx.clip();
    const stripeCols = ['#ff8ec6', '#ffffff', '#9b72cf', '#ffffff', '#ff8ec6', '#ffffff', '#9b72cf'];
    for (let i = 0; i < stripeCols.length; i++) {
      ctx.fillStyle = lerpColor(stripeCols[i], '#503d70', night * 0.56);
      ctx.fillRect(-156 + i * 45, -334, 46, 176);
    }
    ctx.restore();
    ctx.strokeStyle = lerpColor('#7a4ca8', '#3c2a59', night * 0.62);
    traceDome(); ctx.stroke();

    // Золотой ободок купола и высокий шпиль со звёздочкой!
    ctx.fillStyle = '#ffd966'; ctx.strokeStyle = '#b3861b'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-156, -172, 312, 12, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -326); ctx.lineTo(0, -366); ctx.stroke();
    drawDoorSparkle(ctx, 0, -372, 14, '#ffe875');

    // Красная ковровая дорожка и большая двойная дверь!
    ctx.fillStyle = lerpColor('#e04372', '#732645', night * 0.55);
    ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.lineTo(48, 16); ctx.lineTo(-48, 16); ctx.closePath(); ctx.fill();

    ctx.fillStyle = lerpColor('#8c5ec9', '#4a326e', night * 0.58);
    ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(-36, -108, 72, 108, [36, 36, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -106); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#ffd966';
    ctx.beginPath(); ctx.arc(10, -48, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -48, 4.5, 0, Math.PI * 2); ctx.fill();

    // Витринные арочные окна!
    for (const wx of [-84, 84]) {
      ctx.fillStyle = lerpColor('#c2f2ff', '#ffe282', Math.min(1, night * 1.45));
      ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(wx - 24, -108, 48, 72, [24, 24, 4, 4]); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  _drawCrystalCluster(ctx, x, y, fill, stroke, pulse, elapsed) {
    const glow = 0.25 + Math.sin(elapsed * 2.6) * 0.12 + pulse * 0.65;
    const sc = 1 + Math.sin(pulse * Math.PI) * 0.14;
    drawSoftShadow(ctx, x, y + 1, 46 * sc, 13 * sc, 0.24);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    const g = ctx.createRadialGradient(0, -34, 4, 0, -34, 64);
    g.addColorStop(0, `rgba(255, 255, 255, ${glow.toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -34, 64, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.6;
    const shard = (dx, h, w, rot) => {
      ctx.save(); ctx.translate(dx, 0); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w * 0.7, -h * 0.65); ctx.lineTo(0, -h); ctx.lineTo(w * 0.7, -h * 0.65); ctx.lineTo(w, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    shard(-18, 48, 12, -0.26);
    shard(18, 44, 11, 0.28);
    shard(0, 72, 16, 0);
    ctx.restore();
  }

    _drawFlowerBush(ctx, x, y, r, petalColor, night) {
    drawSoftShadow(ctx, x, y + 1, r * 1.38, r * 0.4, 0.3);
    ctx.save();
    ctx.translate(x, y);
    // Лёгкое колыхание куста: поворот вокруг основания на пару градусов.
    ctx.rotate(swayWave(1.35, x * 0.02) * 0.02 + swayWave(2.3, x * 0.031 + 0.7) * 0.008 + windTreeBend(x, 0.9, 0.65));
    const seed = Math.abs(Math.round(x / 7)) % 3;
    const puffs = seed === 0
      ? [[-r * 0.72, -r * 0.3, r * 0.52], [-r * 0.1, -r * 0.6, r * 0.66], [r * 0.66, -r * 0.34, r * 0.56], [r * 0.16, -r * 0.2, r * 0.5]]
      : seed === 1
        ? [[-r * 0.6, -r * 0.36, r * 0.58], [0, -r * 0.52, r * 0.7], [r * 0.62, -r * 0.28, r * 0.5]]
        : [[-r * 0.66, -r * 0.3, r * 0.54], [-r * 0.16, -r * 0.62, r * 0.64], [r * 0.38, -r * 0.56, r * 0.56], [r * 0.74, -r * 0.26, r * 0.46]];
    // Сезонные цвета листвы (лето = прежние цвета).
    const w = this.getSeasonWeights();
    const bvariant = Math.abs(Math.round(x / 31)) % BUSH_AUTUMN.length;
    const bAutumn = BUSH_AUTUMN[bvariant];
    const bDark = mixSeason(w, [BUSH_SPRING.dark, '#2c7c36', bAutumn.dark, BUSH_WINTER.dark]);
    const bLeaf = mixSeason(w, [BUSH_SPRING.leaf, '#4fb143', bAutumn.leaf, BUSH_WINTER.leaf]);
    const bLight = mixSeason(w, [BUSH_SPRING.light, '#7fd957', bAutumn.light, BUSH_WINTER.light]);
    const bare = Math.max(0, Math.min(1, w[3]));
    const leafAlpha = Math.max(0, 1 - bare);
    // Зима: компактные ветки куста со снегом вдоль веток (без «палок»).
    // Скелет виден только зимой: при winterWeight > 0.5.
    const bushBranchAlpha = Math.max(0, Math.min(1, (bare - 0.5) / 0.5));
    if (bushBranchAlpha > 0.02) {
      drawSeasonBareTree(ctx, {
        noTrunk: true, seed: bvariant * 7 + 4 + Math.abs(Math.round(x / 31)), forkY: -2,
        topHalfW: Math.max(3.2, r * 0.1), spread: r * 1.22, crownCY: -r * 0.62, crownRY: r * 0.62,
        forkSpan: r * 0.3, forkRise: 0,
        bark: lerpColor('#6b4b32', '#2a1c14', night * 0.6), night, alpha: bushBranchAlpha, snow: bare * 0.95,
      });
    }
    if (leafAlpha > 0.02) {
      // Тёмная подложка листвы.
      ctx.save();
      ctx.globalAlpha = leafAlpha;
      ctx.fillStyle = lerpColor(bDark, '#143a22', night * 0.6);
      for (const [bx, by, br] of puffs) { ctx.beginPath(); ctx.arc(bx, by, br + 3, 0, Math.PI * 2); ctx.fill(); }
      // Основная листва.
      ctx.fillStyle = lerpColor(bLeaf, '#225a33', night * 0.6);
      for (const [bx, by, br] of puffs) { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); }
      // Светлые листочки-блики сверху.
      ctx.fillStyle = lerpColor(bLight, '#32783f', night * 0.6);
      for (const [bx, by, br] of puffs) {
        ctx.beginPath();
        ctx.ellipse(bx - br * 0.24, by - br * 0.3, br * 0.44, br * 0.3, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const dabs = Math.max(w[2], w[0] * 0.8);
      if (dabs > 0.02) drawSeasonLeafDabs(ctx, puffs, bLight, night, dabs * leafAlpha, bvariant + 4);
      ctx.restore();
    }
    // Зима: снежный сугробик у основания куста.
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, 0, 2, r * 1.1, r * 0.24, night, bare * 0.9);
    }
    // Цветочки с жёлтой серединкой на каждом кустике листвы (весной ярче, осенью меньше, зимой нет).
    const flowerA = Math.max(0, Math.min(1, (1 + 0.25 * w[0]) * (1 - 0.55 * w[2] - 1.0 * w[3])));
    if (flowerA > 0.02 && leafAlpha > 0.02) {
      ctx.globalAlpha = flowerA;
      const petalNight = lerpColor(petalColor, '#3a4460', night * 0.45);
      for (let i = 0; i < puffs.length; i++) {
        const [bx, by, br] = puffs[i];
        const fx = bx + (i % 2 ? br * 0.18 : -br * 0.16);
        const fy = by - br * 0.32 + (seed - 1) * 1.5;
        ctx.fillStyle = petalNight;
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5 + i;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 4.2, fy + Math.sin(a) * 3.2, 2.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(fx, fy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

    _drawAppleTree(ctx, tree, pal, shake, night) {
    const tx = tree.trunkX ?? tree.x;
    const ty = tree.groundZ ?? 550;
    drawSoftShadow(ctx, tx, ty + 2, 108, 30, 0.34);
    const w = this.getSeasonWeights();
    const variant = Math.abs(Math.round(tx / 59)) % APPLE_AUTUMN.length;
    const autumn = APPLE_AUTUMN[variant];
    const darkMix = mixSeason(w, [APPLE_SPRING.dark, '#2f8536', autumn.dark, APPLE_WINTER.dark]);
    const leafMix = mixSeason(w, [APPLE_SPRING.leaf, '#5ec447', autumn.leaf, APPLE_WINTER.leaf]);
    const lightMix = mixSeason(w, [APPLE_SPRING.light, '#8fe060', autumn.light, APPLE_WINTER.light]);
    const bare = w[3];
    const thinning = w[2];
    const blossom = w[0];
    const crownBase = Math.max(0, 1 - bare);
    const detail = Math.max(blossom * 0.75, thinning) * crownBase;
    const applesAlpha = Math.max(0, 1 - 1.0 * blossom - 1.0 * bare) * (1 - 0.4 * thinning);
    ctx.save();
    ctx.translate(tx, ty);
    const appleWind = windTreeBend(tx, 0.5, 1);
    if (appleWind !== 0) ctx.rotate(appleWind);
    if (shake > 0) ctx.rotate(Math.sin(shake * Math.PI * 7) * 0.045 * shake);

    // Ствол: летом/весной/осенью — прежний; зимой — цельный ствол-дерево ниже.
    const appleBark = lerpColor('#6a4a30', '#2a1c14', night * 0.62);
    if (bare < 0.98) {
      ctx.save();
      ctx.globalAlpha *= 1 - bare;
      ctx.fillStyle = lerpColor('#965e36', '#4a3022', night * 0.62);
      ctx.strokeStyle = lerpColor('#593318', '#291a12', night * 0.62);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-22, -74, -24, -172);
      ctx.lineTo(24, -172); ctx.quadraticCurveTo(22, -74, 38, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (bare > 0.02) {
      drawSeasonBareTree(ctx, {
        trunkOnly: true, seed: variant * 3 + 11, forkY: -158, baseHalfW: 38, topHalfW: 16,
        lean: (variant - 1) * 4, bark: appleBark, night, alpha: bare,
      });
    }

    // Осень: опавшие листья и яблоки под яблоней; зима: сугроб у ствола.
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, 0, 5, 116, 13, APPLE_AUTUMN.map((a) => a.leaf), night, thinning, variant + 7);
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, 2, 3, 86, 17, night, bare);
      drawSeasonSnowBlob(ctx, -58, 1, 40, 9, night, bare * 0.9);
      drawSeasonSnowBlob(ctx, 56, 1, 36, 8, night, bare * 0.85);
    }

    // Листва яблони мягко колышется (яблоки качаются вместе с ветками).
    const swing = swayWave(1.1, tx * 0.012) * 0.02 + swayWave(2.0, tx * 0.019 + 1.1) * 0.007 + windCrownWave(tx, 0.7, 1);
    ctx.save();
    ctx.translate(0, -160);
    ctx.rotate(swing);
    ctx.translate(0, 160);
    const puffs = [[-72, -182, 54, 0], [-38, -228, 60, 1], [18, -234, 62, 1], [68, -196, 54, 2], [48, -158, 46, 0], [-28, -158, 48, 2], [6, -188, 58, 1]];
    // Ветки: цельное дерево от развилки (ствол нарисован выше). Скелет виден только зимой (по winter weight).
    const appleBranchAlpha = Math.max(0, Math.min(1, (bare - 0.5) / 0.5));
    if (appleBranchAlpha > 0.02) {
      drawSeasonBareTree(ctx, {
        noTrunk: true, seed: variant * 5 + 13 + Math.abs(Math.round(tx / 59)), forkY: -158, topHalfW: 16,
        spread: 124, crownCY: -46, crownRY: 92, forkSpan: 17, lean: (variant - 1) * 4,
        bark: appleBark, night, alpha: appleBranchAlpha, snow: bare,
      });
    }
    if (crownBase > 0.02) {
      ctx.fillStyle = lerpColor(darkMix, '#143822', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, kind] = puffs[i];
        const a = crownBase * (kind === 0 ? 1 - thinning * 0.1 : kind === 2 ? 1 - thinning * 0.04 : 1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr + 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lerpColor(leafMix, '#265c36', night * 0.62);
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr, kind] = puffs[i];
        const a = crownBase * (kind === 0 ? 1 - thinning * 0.1 : kind === 2 ? 1 - thinning * 0.04 : 1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = Math.min(1, crownBase) * 0.95;
      ctx.fillStyle = lerpColor(lightMix, '#387547', night * 0.62);
      for (const [px, py, pr] of [[-36, -240, 32], [20, -246, 36], [62, -206, 26]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (detail > 0.02) {
        drawSeasonLeafDabs(ctx, puffs, lightMix, night, detail, variant + 8);
      }
    }

    // Яблоки (лето — как раньше; осенью — частично; весной — цветы; зимой — нет).
    const appleSpots = [[-58, -178], [-12, -214], [42, -202], [18, -162], [68, -172]];
    if (applesAlpha > 0.02) {
      ctx.globalAlpha = applesAlpha;
      for (const [ax, ay] of appleSpots) {
        ctx.fillStyle = '#e83333'; ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(ax, ay, 8.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.ellipse(ax - 2.6, ay - 2.8, 2.2, 3.2, -0.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (blossom > 0.02) {
      ctx.globalAlpha = Math.min(1, blossom * 0.95) * crownBase;
      for (let i = 0; i < appleSpots.length; i++) {
        const [ax, ay] = appleSpots[i];
        ctx.fillStyle = lerpColor(i % 2 === 0 ? '#fff2f8' : '#ffd3e6', '#9a9cc0', night * 0.5);
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5 + i;
          ctx.beginPath();
          ctx.arc(ax + Math.cos(a) * 4.4, ay + Math.sin(a) * 3.4, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(ax, ay, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Весной — дополнительные бело-розовые цветочные облачка на кроне.
      drawSeasonBlossoms(ctx, [[-46, -212, 8], [8, -238, 9], [46, -212, 8], [-20, -170, 7], [30, -172, 7]], night, blossom * crownBase * 0.9, variant + 9);
    }
    ctx.restore();
    ctx.restore();
  }

  // ============================================================================
  // 2.5D ПЛАТФОРМЫ
  // ============================================================================

  _drawMossyStump(ctx, x, y, w, night) {
    drawSoftShadow(ctx, x + w * 0.5, y + 62, w * 0.7, 9, 0.26);
    const bare = this.getSeasonWeights()[3];
    ctx.fillStyle = lerpColor('#8f5932', '#452d1f', night * 0.6);
    ctx.strokeStyle = '#4f2d16'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 64); ctx.quadraticCurveTo(x + 6, y + 28, x + 4, y + 4);
    ctx.lineTo(x + w - 4, y + 4); ctx.quadraticCurveTo(x + w - 6, y + 28, x + w + 6, y + 64);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Светлый срез пенька сверху и мягкий зелёный мох по краю!
    ctx.fillStyle = lerpColor('#e8c38c', '#827158', night * 0.55);
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + 4, w * 0.49, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor('#63c24a', '#265c36', night * 0.6);
    for (const [mx, my, mr] of [[x + 18, y + 10, 10], [x + 36, y + 12, 8], [x + w - 24, y + 11, 9]]) {
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    }
    if (bare > 0.02) {
      drawSeasonSnowBlob(ctx, x + w * 0.5, y - 2, w * 0.44, 9, night, bare * 0.95);
    }
  }

  _drawCloudPlatform(ctx, plat, py, pal) {
    const cx = plat.x + plat.width * 0.5;
    const bounce = Math.sin((plat.bounce || 0) * Math.PI) * 10;
    const cy = py + 12 + bounce;
    const hw = plat.width * 0.5;
    const puffs = [
      [-hw * 0.66, 2, 24], [-hw * 0.34, -8, 29], [0, -11, 32],
      [hw * 0.34, -8, 29], [hw * 0.66, 2, 24], [0, 8, 26],
    ];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = pal.cloudShade;
    for (const [px, y, r] of puffs) { ctx.beginPath(); ctx.arc(px, y + 3, r + 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = pal.cloudFill;
    for (const [px, y, r] of puffs) { ctx.beginPath(); ctx.arc(px, y, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  _drawBench(ctx, x, y, w, night) {
    drawSoftShadow(ctx, x + w * 0.5, y + 72, w * 0.58, 10, 0.24);
    ctx.fillStyle = lerpColor('#6b482f', '#30221c', night * 0.6);
    ctx.strokeStyle = '#3d2616'; ctx.lineWidth = 2.0;
    ctx.fillRect(x + 20, y - 36, 12, 112); ctx.strokeRect(x + 20, y - 36, 12, 112);
    ctx.fillRect(x + w - 32, y - 36, 12, 112); ctx.strokeRect(x + w - 32, y - 36, 12, 112);
    ctx.fillStyle = lerpColor('#d99b5e', '#755336', night * 0.6);
    ctx.strokeStyle = '#754822'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(x, y - 4, w, 16, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + 6, y - 34, w - 12, 18, 6); ctx.fill(); ctx.stroke();
    // Зима: снег на сиденье и спинке скамейки.
    const bare = this.getSeasonWeights()[3];
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, x + 3, y - 8, w - 6, 6, night, bare, 3);
      drawSeasonSnowStrip(ctx, x + 9, y - 38, w - 18, 6, night, bare, 3);
    }
  }

  _drawBranch(ctx, x, y, w, night) {
    const sw = this.getSeasonWeights();
    const bare = sw[3];
    const thinning = sw[2];
    const blossom = sw[0];
    const variant = Math.abs(Math.round(x / 37)) % DECID_AUTUMN.length;
    const autumn = DECID_AUTUMN[variant];
    const spring = DECID_SPRING[variant % DECID_SPRING.length];
    const leafMix = mixSeason(sw, [spring.leaf, '#5ec447', autumn.leaf, '#6a4a30']);
    const darkMix = mixSeason(sw, [spring.dark, '#2f8536', autumn.dark, '#3d2a1c']);
    const leafA = Math.max(0, 1 - bare);
    ctx.save();
    ctx.fillStyle = lerpColor('#965e36', '#4a3022', night * 0.62);
    ctx.strokeStyle = lerpColor('#593318', '#291a12', night * 0.62);
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 4);
    ctx.bezierCurveTo(x + w * 0.35, y - 10, x + w * 0.72, y - 4, x + w - 4, y + 1);
    ctx.quadraticCurveTo(x + w + 5, y + 6, x + w - 6, y + 13);
    ctx.bezierCurveTo(x + w * 0.65, y + 14, x + w * 0.3, y + 20, x - 10, y + 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Листья/цветы на ветке-платформе: летом — как раньше; осенью — тёплые, редеют; весной — почки и цветы; зимой — снег.
    const spots = [[x - 8, y + 6, 20], [x + 10, y - 4, 14], [x + w - 2, y - 4, 10], [x + w + 8, y + 2, 8]];
    if (leafA > 0.02) {
      const leafCol = lerpColor(leafMix, '#265c36', night * 0.62);
      const leafDark = lerpColor(darkMix, '#143822', night * 0.62);
      ctx.fillStyle = leafDark;
      for (let i = 0; i < spots.length; i++) {
        const [lx, ly, lr] = spots[i];
        const a = leafA * (i === 3 ? 1 - thinning * 0.15 : i === 2 ? 1 - thinning * 0.05 : 1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(lx, ly, lr + 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = leafCol;
      for (let i = 0; i < spots.length; i++) {
        const [lx, ly, lr] = spots[i];
        const a = leafA * (i === 3 ? 1 - thinning * 0.15 : i === 2 ? 1 - thinning * 0.05 : 1);
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Осенью — опавшие листья на ветке-платформе.
      if (thinning > 0.02) {
        drawSeasonFallenLeaves(ctx, x + w * 0.5, y + 6, w * 0.36, 4, DECID_AUTUMN.map((a) => a.leaf), night, thinning * leafA, 2);
      }
      // Весной — цветы/почки на ветке.
      if (blossom > 0.02) {
        drawSeasonBlossoms(ctx, [[x - 8, y - 6, 9], [x + 12, y - 12, 8], [x + w * 0.62, y - 10, 7], [x + w - 4, y - 6, 6]], night, blossom * leafA * 0.95, 9);
      }
    }
    // Зима: снежная шапка вдоль ветки-платформы (хит-зона/платформа не меняется).
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, x + 2, y - 5, w * 0.94, 9, night, bare, 5);
      drawSeasonSnowBlob(ctx, x - 4, y - 2, 22, 8, night, bare * 0.95);
      drawSeasonSnowBlob(ctx, x + w * 0.42, y - 8, 30, 8, night, bare * 0.95);
      drawSeasonSnowBlob(ctx, x + w - 6, y - 3, 18, 7, night, bare * 0.95);
    }
    ctx.restore();
  }

  _drawLibraryBalcony(ctx, x, y, w, night) {
    const sw = this.getSeasonWeights();
    const bare = sw[3];
    const thinning = sw[2];
    const blossom = sw[0];
    ctx.save();
    ctx.strokeStyle = lerpColor('#5c361a', '#291a12', night * 0.62);
    ctx.lineWidth = 2.6;
    ctx.fillStyle = lerpColor('#87522c', '#422b1e', night * 0.62);
    ctx.beginPath();
    ctx.moveTo(x + w + 4, y + 12); ctx.lineTo(x + 24, y + 12);
    ctx.quadraticCurveTo(x + w * 0.68, y + 24, x + w + 4, y + 54);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#d49a5a', '#705032', night * 0.62);
    for (let bx = x + 14; bx <= x + w - 10; bx += 22) {
      ctx.beginPath(); ctx.roundRect(bx - 3.5, y - 28, 7, 30, 3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = lerpColor('#b8783e', '#5e4028', night * 0.62);
    ctx.beginPath(); ctx.roundRect(x - 2, y - 34, w + 8, 9, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - 4, y, w + 12, 14, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#fff2a6', '#ffd44d', Math.min(1, 0.35 + night));
    ctx.beginPath(); ctx.arc(x + 14, y - 42, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Сезонность балкона-ветки: осенью — листья, весной — цветы, зимой — снег на перилах и полу.
    if (thinning > 0.02) {
      drawSeasonFallenLeaves(ctx, x + w * 0.5, y + 5, w * 0.4, 5, DECID_AUTUMN.map((a) => a.leaf), night, thinning, 8);
    }
    if (blossom > 0.02) {
      drawSeasonBlossoms(ctx, [[x + w * 0.2, y - 40, 6], [x + w * 0.48, y - 42, 7], [x + w * 0.76, y - 40, 6]], night, blossom * 0.9, 11);
    }
    if (bare > 0.02) {
      drawSeasonSnowStrip(ctx, x - 1, y - 38, w + 6, 7, night, bare, 4);
      drawSeasonSnowStrip(ctx, x + 2, y + 2, w + 4, 6, night, bare * 0.9, 3);
    }
    ctx.restore();
  }

  _drawHayBales(ctx, x, y, w, night) {
    drawSoftShadow(ctx, x + w * 0.5, y + 62, w * 0.62, 11, 0.26);
    ctx.fillStyle = lerpColor('#f2c94c', '#8c7233', night * 0.6);
    ctx.strokeStyle = '#a37a18'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(x, y, w, 62, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c49623'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.32, y + 2); ctx.lineTo(x + w * 0.32, y + 60);
    ctx.moveTo(x + w * 0.68, y + 2); ctx.lineTo(x + w * 0.68, y + 60);
    ctx.stroke();
  }

  _drawCiderCart(ctx, x, y, w, night) {
    drawSoftShadow(ctx, x + w * 0.5, y + 60, w * 0.64, 14, 0.3);
    ctx.save();
    ctx.strokeStyle = lerpColor('#7a4520', '#3d2515', night * 0.6);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + w - 4, y + 28); ctx.lineTo(x + w + 34, y + 18); ctx.stroke();

    ctx.fillStyle = lerpColor('#e03b3b', '#872936', night * 0.6);
    for (let ax = x + 20; ax <= x + w - 20; ax += 20) {
      ctx.beginPath(); ctx.arc(ax, y + 2, 8.5, Math.PI, 0); ctx.fill();
    }

    ctx.fillStyle = lerpColor('#d48648', '#6b4228', night * 0.6);
    ctx.strokeStyle = '#6e3d1a'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(x, y, w, 46, 8); ctx.fill(); ctx.stroke();

    ctx.lineWidth = 2.0; ctx.strokeStyle = lerpColor('#9e5a26', '#4a2c1a', night * 0.6);
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 16); ctx.lineTo(x + w - 4, y + 16);
    ctx.moveTo(x + 4, y + 32); ctx.lineTo(x + w - 4, y + 32);
    ctx.stroke();

    for (const wx of [x + 36, x + w - 36]) {
      ctx.fillStyle = lerpColor('#96582a', '#4d2f1c', night * 0.6);
      ctx.strokeStyle = '#5c3114'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(wx, y + 54, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(a) * 20, y + 54 - Math.sin(a) * 20);
        ctx.lineTo(wx + Math.cos(a) * 20, y + 54 + Math.sin(a) * 20);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(wx, y + 54, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  _drawBakeryPatio(ctx, x, y, w, isBoutique, night) {
    ctx.fillStyle = lerpColor(isBoutique ? '#f2ebff' : '#ffe3ef', '#8a6b80', night * 0.6);
    ctx.strokeStyle = isBoutique ? '#9b72cf' : '#c77aa0'; ctx.lineWidth = 2.6;
    ctx.fillRect(x + 14, y + 10, 12, 62); ctx.strokeRect(x + 14, y + 10, 12, 62);
    ctx.fillRect(x + w - 26, y + 10, 12, 62); ctx.strokeRect(x + w - 26, y + 10, 12, 62);
    ctx.fillStyle = lerpColor(isBoutique ? '#d6b8ff' : '#8ce8e6', '#4f628f', night * 0.6);
    ctx.beginPath(); ctx.roundRect(x, y - 2, w, 16, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor(isBoutique ? '#ffd966' : '#ff9ec7', '#82466b', night * 0.6);
    for (let sx = x + 16; sx <= x + w - 16; sx += 24) {
      ctx.beginPath(); ctx.arc(sx, y + 14, 6.5, 0, Math.PI); ctx.fill();
    }
  }

  _drawLavenderBridge(ctx, x, y, w, night) {
    const cx = x + w * 0.5;
    ctx.save();
    ctx.fillStyle = lerpColor('#e8dcff', '#746c9c', night * 0.62);
    ctx.strokeStyle = lerpColor('#8f75bd', '#473e66', night * 0.62);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 84); ctx.quadraticCurveTo(x + 12, y, x + 52, y);
    ctx.lineTo(x + w - 52, y); ctx.quadraticCurveTo(x + w - 12, y, x + w + 18, y + 84);
    ctx.lineTo(cx + 68, y + 84); ctx.quadraticCurveTo(cx, y + 18, cx - 68, y + 84);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lerpColor('#ffffff', '#b8b2d6', night * 0.6);
    for (let bx = x + 36; bx <= x + w - 36; bx += 28) {
      ctx.beginPath(); ctx.roundRect(bx - 4, y - 28, 8, 28, 3); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.roundRect(x + 20, y - 34, w - 40, 10, 5); ctx.fill(); ctx.stroke();

    for (const lx of [x + 26, x + w - 26]) {
      ctx.fillStyle = lerpColor('#fff3b0', '#ffda59', Math.min(1, 0.3 + night));
      ctx.beginPath(); ctx.arc(lx, y - 42, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  renderForegroundGrass(ctx, elapsed, viewLeft, viewRight, bottomY = 728) {
    const pal = this.getPalette();
    const night = this.getNightFactor();
    const w = this.getSeasonWeights();
    const flowerAlpha = Math.max(0, Math.min(1, 1 - 0.7 * w[2] - 1.0 * w[3]));
    // Ветер (этап 2c): лёгкий постоянный наклон к существующему sway; при 0 — как раньше.
    const noMotion = reducedMotion();
    const windLean = noMotion ? 0 : this.windDirSm * this.windAmt * WIND_LIMITS.grassLean;
    const windFreq = 1 + this.windAmt * WIND_LIMITS.grassFreqBoost;
    const windAmp = 1 + this.windAmt * WIND_LIMITS.grassAmpBoost;
    ctx.save();
    const firstTuft = Math.max(0, Math.ceil(viewLeft / 96));
    const lastTuft = Math.min(214, Math.floor((viewRight + 80) / 96));
    for (let i = firstTuft; i <= lastTuft; i++) {
      const x = -40 + i * 96;
      if (Math.abs(x - 1960) < 95 || Math.abs(x - 8030) < 120 || Math.abs(x - 14620) < 130) continue;
      if (x > 9060 && x < 16600) continue;
      // Плавная волна ветра; при prefers-reduced-motion трава стоит неподвижно.
      const sway = noMotion ? 0 : (Math.sin(elapsed * 1.75 * windFreq + x * 0.03) * 3.6 + Math.sin(elapsed * 2.9 + x * 0.011) * 1.3) * windAmp + windLean;
      // Задний тёмный ряд травинок (форма как раньше).
      ctx.fillStyle = pal.grassDeep;
      ctx.globalAlpha = 0.62;
      for (const [dx, h] of FOREGROUND_GRASS_TUFTS) {
        ctx.beginPath();
        ctx.moveTo(x + dx - 5, bottomY);
        ctx.quadraticCurveTo(x + dx + sway * 0.6, bottomY - h * 0.55, x + dx + sway, bottomY - h);
        ctx.quadraticCurveTo(x + dx + 4 + sway * 0.4, bottomY - h * 0.45, x + dx + 5, bottomY);
        ctx.closePath();
        ctx.fill();
      }
      // Передний ряд: разные высоты и наклон травинок.
      ctx.fillStyle = pal.grassMid;
      ctx.globalAlpha = 0.82;
      for (let k = 0; k < 3; k++) {
        const bx = x - 16 + hash2(i, k + 5) * 34;
        const bh = 16 + hash2(i, k + 9) * 16;
        const lean = (hash2(i, k + 13) - 0.5) * 10;
        ctx.beginPath();
        ctx.moveTo(bx - 4, bottomY);
        ctx.quadraticCurveTo(bx + lean * 0.4 + sway * 0.4, bottomY - bh * 0.55, bx + lean + sway, bottomY - bh);
        ctx.quadraticCurveTo(bx + 3 + lean * 0.3 + sway * 0.3, bottomY - bh * 0.4, bx + 4, bottomY);
        ctx.closePath();
        ctx.fill();
      }
      // Редкие мелкие цветочки в передней траве (весной/летом; осенью — мало, зимой — нет).
      if (i % 3 === 0 && flowerAlpha > 0.02) {
        const fx = x + 22 + sway * 0.6;
        const fy = bottomY - 12;
        ctx.fillStyle = lerpColor(FLOWER_PALETTE[i % FLOWER_PALETTE.length], '#3a4460', night * 0.4);
        ctx.globalAlpha = 0.92 * flowerAlpha;
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 3, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = lerpColor('#ffd54f', '#6f6247', night * 0.4);
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Осень: статичные опавшие листья в передней траве.
      if (w[2] > 0.02 && hash2(i, 211) > 0.5) {
        const lx = x + hash2(i, 212) * 44 - 10;
        const ly = bottomY - 3 - hash2(i, 213) * 6;
        ctx.globalAlpha = 0.85 * w[2];
        ctx.fillStyle = ['#e0902f', '#c96a2e', '#d9a83a', '#b9542f'][((i % 4) + 4) % 4];
        ctx.beginPath();
        ctx.ellipse(lx, ly, 5.4, 2.6, hash2(i, 214) * 1.6 - 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Зима: мягкие объёмные сугробики у нижнего края передней травы (редко, с градиентом).
      if (w[3] > 0.02 && i % 4 === 0) {
        drawSeasonSnowBlob(ctx, x + 14 + hash2(i, 221) * 30, bottomY - 2, 34 + hash2(i, 222) * 16, 9 + hash2(i, 223) * 3, night, w[3] * 0.9);
      }
    }
    ctx.restore();
  }
}
