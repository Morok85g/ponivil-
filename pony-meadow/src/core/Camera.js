import { DESIGN_WIDTH, START_CAMERA_X, WORLD_WIDTH } from '../config/constants.js';

/**
 * Плавная камера следования по широкому Понивиллю (6400 px = 5 биомов) и внутри комнат (1280 px).
 * Корректно работает как в горизонтальной, так и в вертикальной ориентации (когда видимая
 * ширина экрана меньше DESIGN_WIDTH — visLeft > 0, visRight < DESIGN_WIDTH).
 */

export class Camera {
  constructor() {
    this.x = START_CAMERA_X;
    this.y = 0;
    this.worldWidth = WORLD_WIDTH;
    this.smoothness = 4.8;
    this._lookAhead = 0;
    this.free = false; // Свободная прокрутка мира стрелками (камера не следует за пони)
    this.freeTargetX = this.x;
    this.minScroll = 0;
    this.maxScroll = Math.max(0, WORLD_WIDTH - DESIGN_WIDTH);
  }

  setWorldWidth(width) {
    this.worldWidth = width;
  }

  _computeLimits(viewport) {
    const visLeft = viewport ? viewport.worldVisLeft : 0;
    const visRight = viewport ? viewport.worldVisRight : DESIGN_WIDTH;
    const minScroll = -visLeft;
    const maxScroll = this.worldWidth - visRight;
    return { visLeft, visRight, minScroll, maxScroll };
  }

  _clampX(desiredX, viewport) {
    const { minScroll, maxScroll } = this._computeLimits(viewport);
    this.minScroll = minScroll;
    this.maxScroll = maxScroll;
    if (maxScroll <= minScroll + 0.5) {
      // Комната целиком влезает в экран — аккуратно центрируем её!
      return this.worldWidth * 0.5 - DESIGN_WIDTH * 0.5;
    }
    return Math.max(minScroll, Math.min(maxScroll, desiredX));
  }

  /** Мгновенно центрирует камеру на указанной пони или точке { x }. */
  snapTo(target, viewport = null) {
    if (!target) return;
    this.free = false;
    this._lookAhead = 0;
    const desiredX = target.x - DESIGN_WIDTH * 0.5;
    this.x = this._clampX(desiredX, viewport);
    this.y = 0;
  }

  /** Прокручивает мир вбок, пока пони остаётся на месте. */
  panBy(dx, viewport = null) {
    const base = this.free ? this.freeTargetX : this.x;
    this.free = true;
    this.freeTargetX = this._clampX(base + dx, viewport);
    this._lookAhead = 0;
    return this.freeTargetX - base;
  }

  /** Возвращает камеру к слежению за выбранной пони. */
  stopFreePan() {
    this.free = false;
    this.freeTargetX = this.x;
  }

  /** Обновляет позицию камеры с плавным экспоненциальным сглаживанием. */
  update(dt, targetPony, viewport) {
    if (this.free) {
      const clamped = this._clampX(this.freeTargetX, viewport);
      this.freeTargetX = clamped;
      this.x += (clamped - this.x) * (1 - Math.exp(-9 * dt));
      this.y = 0;
      return;
    }
    let desiredX = this.x;
    if (targetPony) {
      // В портрете опережение чуть мягче, чтобы пони всегда оставалась в центре внимания.
      const maxAhead = viewport?.isPortrait ? 58 : 130;
      const speedAhead = Math.max(-maxAhead, Math.min(maxAhead, (targetPony.vx || 0) * 0.34));
      const laK = 1 - Math.exp(-3.2 * dt);
      this._lookAhead += (speedAhead - this._lookAhead) * laK;
      desiredX = targetPony.x + this._lookAhead - DESIGN_WIDTH * 0.5;
    }

    const clamped = this._clampX(desiredX, viewport);
    const dist = Math.abs(clamped - this.x);
    // Во время стремительного рывка Радуги Дэш камера догоняет её быстрее, чтобы она не убегала за край.
    const spd = targetPony && targetPony.dashTimer > 0 ? 14 : dist > 620 ? 6.2 : this.smoothness;
    const t = 1 - Math.exp(-spd * dt);
    this.x += (clamped - this.x) * t;
    this.y = 0;
  }

  /** Проверяет, находится ли координата X за пределами текущего экрана (-1 слева, 1 справа, 0 видно). */
  offscreenSide(worldX, viewport) {
    const left = this.x + (viewport ? viewport.worldVisLeft : 0) + 26;
    const right = this.x + (viewport ? viewport.worldVisRight : DESIGN_WIDTH) - 26;
    if (worldX < left) return -1;
    if (worldX > right) return 1;
    return 0;
  }
}
