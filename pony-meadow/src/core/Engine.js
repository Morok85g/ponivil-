import { MAX_DT } from '../config/constants.js';

/**
 * Основной игровой цикл на requestAnimationFrame с защитой от скачков dt
 * (например, при сворачивании приложения на планшете или переключении вкладок).
 */

export class Engine {
  constructor({ onUpdate, onRender }) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this._running = false;
    this._paused = false;
    this._rafId = 0;
    this._lastTime = 0;
    this.elapsed = 0;

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._paused = false;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this._running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
  }

  setPaused(paused) {
    this._paused = paused;
    if (!paused) {
      this._lastTime = performance.now();
    }
  }

  _tick(now) {
    if (!this._running) return;
    this._rafId = requestAnimationFrame(this._tick);

    const rawDt = (now - this._lastTime) / 1000;
    this._lastTime = now;

    if (this._paused) return;

    const dt = Math.max(0, Math.min(MAX_DT, rawDt));
    this.elapsed += dt;

    this.onUpdate(dt, this.elapsed);
    this.onRender(this.elapsed);
  }
}
