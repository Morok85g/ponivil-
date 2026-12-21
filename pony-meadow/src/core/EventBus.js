/**
 * Лёгкая шина событий (pub/sub) для слабой связанности систем:
 * физика, FSM, взаимодействия и звук общаются событиями, не ссылаясь друг на друга напрямую.
 */

export class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  /** Подписаться на событие. Возвращает функцию отписки. */
  on(eventName, handler) {
    if (!this._listeners.has(eventName)) {
      this._listeners.set(eventName, new Set());
    }
    const set = this._listeners.get(eventName);
    set.add(handler);
    return () => set.delete(handler);
  }

  /** Отправить событие всем подписчикам. */
  emit(eventName, payload) {
    const set = this._listeners.get(eventName);
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }
}
