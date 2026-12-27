import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  MAX_DPR,
  ZOOM_ANCHOR_Y,
  ZOOM_MAX,
  ZOOM_MIN_INDOOR,
  ZOOM_MIN_OUTDOOR,
} from '../config/constants.js';

/**
 * Адаптивный Viewport для телефонов и планшетов в ЛЮБОЙ ориентации + плавный зум/анзум!
 *
 * - `scale`, `offsetX/Y`, `visLeft/Right/Top/Bottom` — экранные координаты (для HUD,
 *   чтобы кнопки портретов и управления всегда оставались одного удобного размера).
 * - `worldScale = scale * zoom`, `worldVisLeft/Right/Top/Bottom` — мировые координаты
 *   с якорем в точке `(640, ZOOM_ANCHOR_Y)` (область полянки, чтобы при приближении
 *   пони оставалась в центре внимания, а при отдалении открывались небо и весь Понивилль!).
 */

export class Viewport {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });

    this.cssWidth = DESIGN_WIDTH;
    this.cssHeight = DESIGN_HEIGHT;
    this.dpr = 1;

    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    /** Плавное приближение/удаление мира (1.0 = стандартный вид). */
    this.zoom = 1.0;
    this.targetZoom = 1.0;
    this.minZoom = ZOOM_MIN_OUTDOOR;
    this.maxZoom = ZOOM_MAX;
    this.worldScale = 1;
    this.worldOffsetX = 0;
    this.worldOffsetY = 0;

    /** Границы видимой области в экранных логических координатах (HUD). */
    this.visLeft = 0;
    this.visRight = DESIGN_WIDTH;
    this.visTop = 0;
    this.visBottom = DESIGN_HEIGHT;

    /** Границы видимой области в мировых координатах (с учётом zoom, без cameraX). */
    this.worldVisLeft = 0;
    this.worldVisRight = DESIGN_WIDTH;
    this.worldVisTop = 0;
    this.worldVisBottom = DESIGN_HEIGHT;

    this.isPortrait = false;
    this._isIndoors = false;
    this.resize();
  }

  setZoomBounds(isIndoors, isCastle) {
    this._isIndoors = Boolean(isIndoors);
    this._isCastle = Boolean(isCastle);
    const uiW = this.cssWidth / this.scale;
    if (this._isIndoors) {
      // Внутри комнаты (1280 px): на телефоне разрешаем отдалить, чтобы увидеть почти всю комнату!
      const indoorMin = isCastle ? 1.0 : ZOOM_MIN_INDOOR;
      this.minZoom = Math.min(1.0, Math.max(ZOOM_MIN_OUTDOOR, Math.min(indoorMin, uiW / 1180)));
    } else {
      this.minZoom = ZOOM_MIN_OUTDOOR;
    }
    this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.targetZoom));
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom));
    this._recomputeWorldMetrics();
  }

  setZoom(value, instant = false) {
    const clamped = Math.max(this.minZoom, Math.min(this.maxZoom, value));
    this.targetZoom = clamped;
    if (instant) {
      this.zoom = clamped;
      this._recomputeWorldMetrics();
    }
  }

  adjustZoom(factor) {
    this.setZoom(this.targetZoom * factor, false);
  }

  update(dt) {
    const diff = this.targetZoom - this.zoom;
    if (Math.abs(diff) > 0.0008) {
      this.zoom += diff * (1 - Math.exp(-11 * dt));
      this._recomputeWorldMetrics();
    } else if (diff !== 0) {
      this.zoom = this.targetZoom;
      this._recomputeWorldMetrics();
    }
  }

  _recomputeWorldMetrics() {
    this.worldScale = this.scale * this.zoom;
    this.worldOffsetX = this.offsetX + DESIGN_WIDTH * 0.5 * this.scale * (1 - this.zoom);
    this.worldOffsetY = this.offsetY + ZOOM_ANCHOR_Y * this.scale * (1 - this.zoom);
    this.worldVisLeft = -this.worldOffsetX / this.worldScale;
    this.worldVisRight = (this.cssWidth - this.worldOffsetX) / this.worldScale;
    this.worldVisTop = -this.worldOffsetY / this.worldScale;
    this.worldVisBottom = (this.cssHeight - this.worldOffsetY) / this.worldScale;
  }

  /**
   * Начало кадра: сбрасывает трансформацию в identity, очищает весь backing-store
   * (включая самые нижние строки) и заливает его базовым цветом неба.
   * Заодно синхронизирует размер буфера с текущим CSS-размером и DPR
   * (адресная строка, поворот, смена монитора), чтобы канвас не растягивался CSS-ом.
   */
  beginFrame(clearColor = '#7edcf2') {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || window.innerWidth || DESIGN_WIDTH);
    const cssH = Math.max(1, rect.height || window.innerHeight || DESIGN_HEIGHT);
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const pixelW = Math.max(1, Math.round(cssW * dpr));
    const pixelH = Math.max(1, Math.round(cssH * dpr));
    if (
      this.canvas.width !== pixelW ||
      this.canvas.height !== pixelH ||
      this.cssWidth !== cssW ||
      this.cssHeight !== cssH ||
      this.dpr !== dpr
    ) {
      this.resize();
    }
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = clearColor;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Пересчитывает размер буфера Canvas и матрицу масштабирования. */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width || window.innerWidth);
    const h = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);

    this.cssWidth = w;
    this.cssHeight = h;
    this.dpr = dpr;
    this.isPortrait = h > w * 1.02;

    const pixelW = Math.max(1, Math.round(w * dpr));
    const pixelH = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }

    if (this.isPortrait) {
      const targetLogicalW = w < 520 ? 520 : 660;
      this.scale = Math.min(w / targetLogicalW, h / 740);
      this.offsetX = (w - DESIGN_WIDTH * this.scale) * 0.5;
      this.offsetY = Math.max(12, h * 0.88 - 700 * this.scale);
    } else {
      this.scale = Math.min(w / DESIGN_WIDTH, h / DESIGN_HEIGHT);
      this.offsetX = (w - DESIGN_WIDTH * this.scale) * 0.5;
      const extraY = h - DESIGN_HEIGHT * this.scale;
      this.offsetY = extraY * 0.62;
    }

    this.visLeft = -this.offsetX / this.scale;
    this.visRight = (w - this.offsetX) / this.scale;
    this.visTop = -this.offsetY / this.scale;
    this.visBottom = (h - this.offsetY) / this.scale;

    this.setZoomBounds(this._isIndoors, this._isCastle);
  }

  /** Трансформация мировых координат с учётом камеры и зума! */
  applyTransform(cameraX = 0, cameraY = 0) {
    const s = this.worldScale * this.dpr;
    this.ctx.setTransform(
      s,
      0,
      0,
      s,
      (this.worldOffsetX - cameraX * this.worldScale) * this.dpr,
      (this.worldOffsetY - cameraY * this.worldScale) * this.dpr
    );
  }

  /** Трансформация для фонового параллакса (с учётом зума, но без сдвига cameraX). */
  applyWorldScreenTransform() {
    const s = this.worldScale * this.dpr;
    this.ctx.setTransform(s, 0, 0, s, this.worldOffsetX * this.dpr, this.worldOffsetY * this.dpr);
  }

  /** Сбрасывает трансформацию к экранным логическим координатам (без зума — для HUD!). */
  applyScreenTransform() {
    const s = this.scale * this.dpr;
    this.ctx.setTransform(s, 0, 0, s, this.offsetX * this.dpr, this.offsetY * this.dpr);
  }

  /** Переводит CSS px в экранные логические координаты (для HUD). */
  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const lx = (clientX - rect.left - this.offsetX) / this.scale;
    const ly = (clientY - rect.top - this.offsetY) / this.scale;
    return { x: lx, y: ly };
  }

  /** Переводит CSS px в мировые координаты с учётом камеры и зума! */
  clientToWorld(clientX, clientY, camera) {
    const rect = this.canvas.getBoundingClientRect();
    const wx = (clientX - rect.left - this.worldOffsetX) / this.worldScale + camera.x;
    const wy = (clientY - rect.top - this.worldOffsetY) / this.worldScale + camera.y;
    return { x: wx, y: wy };
  }
}
