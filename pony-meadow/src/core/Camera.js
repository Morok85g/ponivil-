import { DESIGN_HEIGHT, DESIGN_WIDTH, GROUND_Z_MAX, GROUND_Z_MIN, START_CAMERA_X, WORLD_WIDTH } from '../config/constants.js';

/** Мировые границы по вертикали (небо..земля) для клампинга камеры. */
const WORLD_TOP = -260;
const WORLD_BOTTOM = GROUND_Z_MAX + 40;

export class Camera {
  constructor() {
    this.x = START_CAMERA_X;
    this.y = 0;
    this.worldWidth = WORLD_WIDTH;
    this.smoothness = 4.8;
    this._lookAhead = 0;
    this.free = false; // Свободная прокрутка мира (камера не следует за пони)
    this.freeTargetX = this.x;
    this.freeTargetY = this.y;
    this.zoomAnchor = null; // { worldX, worldY, screenX, screenY } для зума к точке
    this.minScrollX = 0;
    this.maxScrollX = Math.max(0, WORLD_WIDTH - DESIGN_WIDTH);
    this.minScrollY = 0;
    this.maxScrollY = 0;
  }

  setWorldWidth(width) {
    this.worldWidth = width;
  }

  _computeLimitsX(viewport) {
    const visLeft = viewport ? viewport.worldVisLeft : 0;
    const visRight = viewport ? viewport.worldVisRight : DESIGN_WIDTH;
    const minScroll = -visLeft;
    const maxScroll = this.worldWidth - visRight;
    this.minScrollX = minScroll;
    this.maxScrollX = maxScroll;
    this.minScroll = minScroll;
    this.maxScroll = maxScroll;
    return { visLeft, visRight, minScroll, maxScroll };
  }

  _computeLimitsY(viewport) {
    const visTop = viewport ? viewport.worldVisTop : 0;
    const visBottom = viewport ? viewport.worldVisBottom : DESIGN_HEIGHT;
    const minScroll = WORLD_TOP - visTop;
    const maxScroll = WORLD_BOTTOM - visBottom;
    this.minScrollY = minScroll;
    this.maxScrollY = maxScroll;
    return { visTop, visBottom, minScroll, maxScroll };
  }

  _clampX(desiredX, viewport) {
    const { minScroll, maxScroll } = this._computeLimitsX(viewport);
    if (maxScroll <= minScroll + 0.5) {
      return this.worldWidth * 0.5 - DESIGN_WIDTH * 0.5;
    }
    return Math.max(minScroll, Math.min(maxScroll, desiredX));
  }

  _clampY(desiredY, viewport) {
    const { visTop, visBottom, minScroll, maxScroll } = this._computeLimitsY(viewport);
    if (maxScroll <= minScroll + 0.5) {
      return (WORLD_TOP + WORLD_BOTTOM) * 0.5 - (visTop + visBottom) * 0.5;
    }
    return Math.max(minScroll, Math.min(maxScroll, desiredY));
  }

  /** Задаёт мировую точку, к которой привязан зум (2D). Поддерживает старый вызов (worldX, screenX). */
  setZoomAnchor(worldX, worldYOrScreenX, screenX, screenY) {
    if (screenY === undefined && screenX === undefined) {
      // (worldX, screenX) legacy
      this.zoomAnchor = { worldX, worldY: null, screenX: worldYOrScreenX, screenY: null };
    } else if (screenY === undefined) {
      // (worldX, worldY, screenX) — screenY не задан
      this.zoomAnchor = { worldX, worldY, screenX: screenX, screenY: null };
    } else {
      this.zoomAnchor = { worldX, worldY: worldYOrScreenX, screenX, screenY };
    }
  }

  clearZoomAnchor() {
    this.zoomAnchor = null;
  }

  /** Мгновенно центрирует камеру на указанной пони или точке { x }. */
  snapTo(target, viewport = null) {
    if (!target) return;
    this.free = false;
    this._lookAhead = 0;
    const desiredX = target.x - DESIGN_WIDTH * 0.5;
    this.x = this._clampX(desiredX, viewport);
    this.y = 0;
    this.freeTargetX = this.x;
    this.freeTargetY = this.y;
  }

  /** Прокручивает мир, пока пони остаётся на месте. Поддерживает dx, dy. */
  panBy(dx, dyOrViewport, viewport) {
    let dy = 0;
    let vp = viewport;
    if (viewport === undefined && dyOrViewport && typeof dyOrViewport === 'object' && dyOrViewport.canvas) {
      vp = dyOrViewport;
      dy = 0;
    } else if (typeof dyOrViewport === 'number') {
      dy = dyOrViewport;
    }
    const baseX = this.free ? this.freeTargetX : this.x;
    const baseY = this.free ? this.freeTargetY : this.y;
    this.free = true;
    this.freeTargetX = this._clampX(baseX + dx, vp);
    this.freeTargetY = this._clampY(baseY + dy, vp);
    this._lookAhead = 0;
    return this.freeTargetX - baseX;
  }

  /** Возвращает камеру к слежению за выбранной пони. */
  stopFreePan() {
    this.free = false;
    this.freeTargetX = this.x;
    this.freeTargetY = this.y;
  }

  /** Обновляет позицию камеры с плавным экспоненциальным сглаживанием. */
  update(dt, targetPony, viewport) {
    if (this.free) {
      // Зум к точке: во время анимации зума удерживаем мировую точку под якорем (2D).
      if (this.zoomAnchor) {
        const a = this.zoomAnchor;
        if (a.worldX !== null && a.worldX !== undefined) {
          const desiredX = a.worldX - (a.screenX - viewport.worldOffsetX) / viewport.worldScale;
          this.freeTargetX = this._clampX(desiredX, viewport);
        }
        if (a.worldY !== null && a.worldY !== undefined && a.screenY !== null && a.screenY !== undefined) {
          const desiredY = a.worldY - (a.screenY - viewport.worldOffsetY) / viewport.worldScale;
          this.freeTargetY = this._clampY(desiredY, viewport);
        }
      }
      const clampedX = this._clampX(this.freeTargetX, viewport);
      const clampedY = this._clampY(this.freeTargetY, viewport);
      this.freeTargetX = clampedX;
      this.freeTargetY = clampedY;
      const speed = this.zoomAnchor ? 14 : 9;
      const t = 1 - Math.exp(-speed * dt);
      this.x += (clampedX - this.x) * t;
      this.y += (clampedY - this.y) * t;

      if (this.zoomAnchor) {
        const zoomSettled = Math.abs(viewport.zoom - viewport.targetZoom) < 0.0005;
        const xSettled = Math.abs(clampedX - this.x) < 0.2;
        const ySettled = Math.abs(clampedY - this.y) < 0.2;
        if (zoomSettled && xSettled && ySettled) {
          // Сбросить остаточный дрейф: зафиксировать камеру в расчётной точке,
          // чтобы дальнейший возврат к базовой Y не накапливал смещение.
          this.x = clampedX;
          this.y = clampedY;
          this.freeTargetX = clampedX;
          this.freeTargetY = clampedY;
          this.zoomAnchor = null;
        }
      }
      return;
    }

    // Режим следования за пони.
    const anchorActive = !!this.zoomAnchor;
    if (this.zoomAnchor) {
      // 2D-коррекция: пони остаётся на своей экранной позиции по X и Y при зуме.
      const a = this.zoomAnchor;
      if (a.worldX !== null && a.worldX !== undefined && a.screenX !== null && a.screenX !== undefined) {
        const desiredXa = a.worldX - (a.screenX - viewport.worldOffsetX) / viewport.worldScale;
        const clampedXa = this._clampX(desiredXa, viewport);
        const t = 1 - Math.exp(-14 * dt);
        this.x += (clampedXa - this.x) * t;
      }
      if (a.worldY !== null && a.worldY !== undefined && a.screenY !== null && a.screenY !== undefined) {
        const desiredY = a.worldY - (a.screenY - viewport.worldOffsetY) / viewport.worldScale;
        const clampedY = this._clampY(desiredY, viewport);
        const t = 1 - Math.exp(-14 * dt);
        this.y += (clampedY - this.y) * t;
      }
      const zoomSettled = Math.abs(viewport.zoom - viewport.targetZoom) < 0.0005;
      const ax = (a.worldX !== null && a.worldX !== undefined && a.screenX !== null && a.screenX !== undefined)
        ? a.worldX - (a.screenX - viewport.worldOffsetX) / viewport.worldScale : this.x;
      const ay = (a.worldY !== null && a.worldY !== undefined && a.screenY !== null && a.screenY !== undefined)
        ? a.worldY - (a.screenY - viewport.worldOffsetY) / viewport.worldScale : this.y;
      const xSettled = Math.abs(ax - this.x) < 0.2;
      const ySettled = Math.abs(ay - this.y) < 0.2;
      if (zoomSettled && xSettled && ySettled) {
        // Зафиксировать камеру в расчётной точке перед снятием якоря.
        this.x = (a.worldX !== null && a.worldX !== undefined && a.screenX !== null && a.screenX !== undefined)
          ? (a.worldX - (a.screenX - viewport.worldOffsetX) / viewport.worldScale) : this.x;
        this.y = (a.worldY !== null && a.worldY !== undefined && a.screenY !== null && a.screenY !== undefined)
          ? (a.worldY - (a.screenY - viewport.worldOffsetY) / viewport.worldScale) : this.y;
        this.x = this._clampX(this.x, viewport);
        this.y = this._clampY(this.y, viewport);
        this.zoomAnchor = null;
      }
    }

    let desiredX = this.x;
    if (targetPony && !anchorActive) {
      const maxAhead = viewport?.isPortrait ? 58 : 130;
      const speedAhead = Math.max(-maxAhead, Math.min(maxAhead, (targetPony.vx || 0) * 0.34));
      const laK = 1 - Math.exp(-3.2 * dt);
      this._lookAhead += (speedAhead - this._lookAhead) * laK;
      desiredX = targetPony.x + this._lookAhead - DESIGN_WIDTH * 0.5;
    }

    const clamped = this._clampX(desiredX, viewport);
    const dist = Math.abs(clamped - this.x);
    const spd = targetPony && targetPony.dashTimer > 0 ? 14 : dist > 620 ? 6.2 : this.smoothness;
    const t = 1 - Math.exp(-spd * dt);
    this.x += (clamped - this.x) * t;
    // В режиме следования базовая вертикаль камеры = 0: после завершения зума
    // (якорь снят) плавно возвращаем camera.y к 0, чтобы не накапливался дрейф
    // дальнего фона/параллакса.
    // Возврат camera.y к базовому 0 только когда зум полностью завершён
    // (иначе сброс конфликтует с якорной коррекцией во время зума).
    // Возврат camera.y к базовому 0 только при стандартном зуме (≈1): при приближении
    // camera.y правомерно ненулевая, чтобы пони оставалась на экране.
    if (!anchorActive && Math.abs(viewport.zoom - 1.0) < 0.0015) {
      const yt = 1 - Math.exp(-this.smoothness * dt);
      this.y += (0 - this.y) * yt;
    }
  }

  /** Проверяет, находится ли координата X за пределами текущего экрана. */
  offscreenSide(worldX, viewport) {
    const left = this.x + (viewport ? viewport.worldVisLeft : 0) + 26;
    const right = this.x + (viewport ? viewport.worldVisRight : DESIGN_WIDTH) - 26;
    if (worldX < left) return -1;
    if (worldX > right) return 1;
    return 0;
  }
}
