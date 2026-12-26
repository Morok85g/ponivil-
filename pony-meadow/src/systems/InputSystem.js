import {
  GROUND_Z_MAX,
  GROUND_Z_MIN,
  PHYSICS,
  PONY_BODY,
  WORLD_LEFT_MARGIN,
  WORLD_RIGHT_MARGIN,
  WORLD_WIDTH,
} from '../config/constants.js';
import { APPLE_TREES, WISHING_WELL, WORLD_PROPS } from '../config/world.js';
import { findPlatformAtScreenPoint, getFlyMinScreenY } from '../physics/Physics.js';

/**
 * Модуль сенсорного управления (Бета 5):
 *  - НАДЁЖНЫЙ pinch-to-zoom двумя пальцами на всех телефонах (Android Chrome, WebView,
 *    iOS Safari, встроенный iframe): использует нативные `touchstart`/`touchmove`/`touchend`
 *    с `{ passive: false }` + `gesturestart`/`gesturechange` (iOS) + `pointer*` fallback
 *    + `wheel` на ПК. Во время щипка движение пони и браузерный зум полностью блокируются,
 *    а масштаб обновляется мгновенно и без рывков.
 *  - Лопание шариков и мыльных пузырей пальчиком.
 *  - Переключение персонажа — СТРОГО через 6 круглых портретов на верхней панели!
 *  - Тап по ДРУГОЙ пони отправляет активную пони к ней взаимодействовать.
 *  - Тап по ДВЕРИ, аттракциону (батут, горка, качели, карусель, балансир) или игрушке.
 */

export class InputSystem {
  constructor(canvas, viewport, camera, callbacks) {
    this.canvas = canvas;
    this.viewport = viewport;
    this.camera = camera;
    this.cb = callbacks;

    this._activePointerId = null;
    this._draggingWorld = false;
    this._pointers = new Map();

    // Удержание пальца / кнопки ◀ ▶ для непрерывного бега, пока экран прокручивается!
    this._holdClientX = 0;
    this._holdClientY = 0;
    this._holdStartTime = 0;
    this._holdingExploreDir = 0; // -1 | 0 | 1
    this._pendingEdgeHold = false; // Если в краю экрана попали на цветочек/проп, но палец держат — всё равно начинаем бег!
    this._activeTouchCount = 0;

    // Панорамирование камеры в свободном просмотре (2D).
    this._panningCamera = false;
    this._panStartClientX = 0;
    this._panStartClientY = 0;
    this._panStartCamX = 0;
    this._panStartCamY = 0;
    this._lastPanTouchX = 0;
    this._lastPanTouchY = 0;
    this._touchPanningCamera = false;

    // Состояние щипка (pinch-to-zoom).
    this._pinchActive = false;
    this._touchPinchActive = false;
    this._gesturePinchActive = false;
    this._pinchDist = 0;
    this._pinchZoomStart = 1;
    this._pinchCenter = null;
    this._pinchCooldownUntil = 0;

    this._lastTapTime = 0;
    this._lastTapX = 0;
    this._lastTapY = 0;
    this._lastDragEmit = 0;
    // Кандидат на клик по башне замка в free-режиме: тащат → панорама, клик → вход.
    this._castleTap = null;

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onGestureStart = this._onGestureStart.bind(this);
    this._onGestureChange = this._onGestureChange.bind(this);
    this._onGestureEnd = this._onGestureEnd.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onContext = (e) => e.preventDefault();
    this._onBlur = () => {
      // Потеря фокуса не должна засчитываться как клик по башне замка.
      this._castleTap = null;
      this._releaseHold();
    };

    // Touch-события вешаем прямо на canvas (и move/end на window) с passive: false,
    // чтобы на Android Chrome и iOS Safari щипок ВСЕГДА перехватывался до нативного скролла!
    canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('touchend', this._onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', this._onTouchEnd, { passive: false });

    // Safari / iOS WebKit gesture-события.
    canvas.addEventListener('gesturestart', this._onGestureStart, { passive: false });
    canvas.addEventListener('gesturechange', this._onGestureChange, { passive: false });
    canvas.addEventListener('gestureend', this._onGestureEnd, { passive: false });

    // Pointer-события (одиночный тап, мышь, стилус + резервный pinch).
    canvas.addEventListener('pointerdown', this._onDown, { passive: false });
    window.addEventListener('pointermove', this._onMove, { passive: false });
    window.addEventListener('pointerup', this._onUp, { passive: true });
    window.addEventListener('pointercancel', this._onUp, { passive: true });

    canvas.addEventListener('wheel', this._onWheel, { passive: false });
    canvas.addEventListener('contextmenu', this._onContext);
    window.addEventListener('blur', this._onBlur);
  }

  destroy() {
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('touchend', this._onTouchEnd);
    window.removeEventListener('touchcancel', this._onTouchEnd);

    this.canvas.removeEventListener('gesturestart', this._onGestureStart);
    this.canvas.removeEventListener('gesturechange', this._onGestureChange);
    this.canvas.removeEventListener('gestureend', this._onGestureEnd);

    this.canvas.removeEventListener('pointerdown', this._onDown);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);

    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('contextmenu', this._onContext);
    window.removeEventListener('blur', this._onBlur);
  }

  _beginPinch(dist) {
    this._castleTap = null;
    this._pinchActive = true;
    this._pinchDist = Math.max(12, dist);
    this._pinchZoomStart = this.viewport.zoom;
    this._draggingWorld = false;
    this._holdingExploreDir = 0;
    this._pendingEdgeHold = false;
    this._activePointerId = null;
  }

  _applyPinch(dist) {
    if (this._pinchDist <= 0) return;
    const ratio = Math.max(12, dist) / this._pinchDist;
    const center = this._pinchCenter;
    const pony = (!this.camera.free && this.cb.getSelectedPony) ? this.cb.getSelectedPony() : null;
    let worldX = null, worldY = null, screenX = null, screenY = null, isFree = this.camera.free;
    if (pony) {
      isFree = false;
      screenX = (pony.x - this.camera.x) * this.viewport.worldScale + this.viewport.worldOffsetX;
      screenY = (pony.z - this.camera.y) * this.viewport.worldScale + this.viewport.worldOffsetY;
      worldX = pony.x;
      worldY = pony.z;
    } else if (center) {
      isFree = true;
      const rect = this.canvas.getBoundingClientRect();
      screenX = center.x - rect.left;
      screenY = center.y - rect.top;
      worldX = this.camera.x + (screenX - this.viewport.worldOffsetX) / this.viewport.worldScale;
      worldY = this.camera.y + (screenY - this.viewport.worldOffsetY) / this.viewport.worldScale;
    }
    // instant = true: зум следует точно за пальцами без ватной задержки!
    this.viewport.setZoom(this._pinchZoomStart * ratio, true);
    if (worldX !== null) {
      const newCamX = worldX - (screenX - this.viewport.worldOffsetX) / this.viewport.worldScale;
      const newCamY = worldY - (screenY - this.viewport.worldOffsetY) / this.viewport.worldScale;
      const clampedX = this.camera._clampX(newCamX, this.viewport);
      const clampedY = this.camera._clampY(newCamY, this.viewport);
      if (isFree) {
        this.camera.freeTargetX = clampedX;
        this.camera.freeTargetY = clampedY;
      }
      this.camera.x = clampedX;
      this.camera.y = clampedY;
      this.camera.setZoomAnchor(worldX, worldY, screenX, screenY);
    }
    if (this.cb.onPinchZoom) this.cb.onPinchZoom(this.viewport.zoom);
  }

  _endPinch() {
    if (this._pinchActive) {
      this._pinchCooldownUntil = performance.now() + 260;
    }
    this._pinchActive = false;
    this._touchPinchActive = false;
    this._pinchDist = 0;
  }

  _touchPairDist(touches) {
    const t0 = touches[0];
    const t1 = touches[1];
    return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
  }

  _onTouchStart(e) {
    this.cb.onFirstGesture();
    this._activeTouchCount = e.touches.length;
    if (e.touches.length === 1) {
      this._holdClientX = e.touches[0].clientX;
      this._holdClientY = e.touches[0].clientY;
      const free = this.camera.free && !(this.cb.getSelectedPony ? this.cb.getSelectedPony() : null);
      this._touchPanningCamera = free;
      if (free) {
        this._lastPanTouchX = e.touches[0].clientX;
        this._lastPanTouchY = e.touches[0].clientY;
      }
    } else if (e.touches.length >= 2) {
      e.preventDefault();
      e.stopPropagation();
      const t0 = e.touches[0], t1 = e.touches[1];
      this._pinchCenter = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
      this._touchPinchActive = true;
      this._beginPinch(this._touchPairDist(e.touches));
      // Отменяем случайный бег, если 1-й палец успел коснуться чуть раньше 2-го.
      if (this.cb.onCancelPendingMove) this.cb.onCancelPendingMove();
    }
  }

  _onTouchMove(e) {
    this._activeTouchCount = e.touches.length;
    if (e.touches.length === 1) {
      this._holdClientX = e.touches[0].clientX;
      this._holdClientY = e.touches[0].clientY;
      if (this._touchPanningCamera) {
        e.preventDefault();
        // Палец на башне замка: пока не сдвинулся — это тап (вход), сдвинулся — панорама.
        const tap = this._castleTap;
        if (tap && !tap.dragged) {
          const dist = Math.hypot(e.touches[0].clientX - tap.clientX, e.touches[0].clientY - tap.clientY);
          if (dist <= 9) return;
          tap.dragged = true;
        }
        const dx = (this._lastPanTouchX - e.touches[0].clientX) / this.viewport.worldScale;
        const dy = (this._lastPanTouchY - e.touches[0].clientY) / this.viewport.worldScale;
        this.camera.freeTargetX = this.camera._clampX(this.camera.freeTargetX + dx, this.viewport);
        this.camera.freeTargetY = this.camera._clampY(this.camera.freeTargetY + dy, this.viewport);
        this._lastPanTouchX = e.touches[0].clientX;
        this._lastPanTouchY = e.touches[0].clientY;
        return;
      }
    } else if (e.touches.length >= 2) {
      e.preventDefault();
      e.stopPropagation();
      const t0 = e.touches[0], t1 = e.touches[1];
      this._pinchCenter = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
      const d = this._touchPairDist(e.touches);
      if (!this._touchPinchActive) {
        this._touchPinchActive = true;
        this._beginPinch(d);
      } else {
        this._applyPinch(d);
      }
    } else if (this._touchPinchActive) {
      e.preventDefault();
    }
  }

  _onTouchEnd(e) {
    this._activeTouchCount = e.touches.length;
    if (this._touchPinchActive) {
      if (e.touches.length >= 2) {
        // Осталось ещё 2+ пальца — пересчитываем базу, чтобы зум не прыгнул.
        this._beginPinch(this._touchPairDist(e.touches));
      } else {
        this._endPinch();
      }
    } else if (e.touches.length === 0) {
      this._touchPanningCamera = false;
      this._releaseHold();
    }
  }

  _onGestureStart(e) {
    e.preventDefault();
    this._gesturePinchActive = true;
    this._pinchActive = true;
    this._pinchZoomStart = this.viewport.zoom;
    this._pinchCenter = { x: this._holdClientX, y: this._holdClientY };
    this._draggingWorld = false;
    this._holdingExploreDir = 0;
    this._pendingEdgeHold = false;
    this._activePointerId = null;
  }

  _onGestureChange(e) {
    e.preventDefault();
    if (!this._gesturePinchActive) return;
    if (typeof e.scale === 'number' && e.scale > 0) {
      const center = this._pinchCenter;
      const pony = (!this.camera.free && this.cb.getSelectedPony) ? this.cb.getSelectedPony() : null;
      let worldX = null, worldY = null, screenX = null, screenY = null, isFree = this.camera.free;
      if (pony) {
        isFree = false;
        screenX = (pony.x - this.camera.x) * this.viewport.worldScale + this.viewport.worldOffsetX;
        screenY = (pony.z - this.camera.y) * this.viewport.worldScale + this.viewport.worldOffsetY;
        worldX = pony.x; worldY = pony.z;
      } else if (center) {
        isFree = true;
        const rect = this.canvas.getBoundingClientRect();
        screenX = center.x - rect.left;
        screenY = center.y - rect.top;
        worldX = this.camera.x + (screenX - this.viewport.worldOffsetX) / this.viewport.worldScale;
        worldY = this.camera.y + (screenY - this.viewport.worldOffsetY) / this.viewport.worldScale;
      }
      this.viewport.setZoom(this._pinchZoomStart * e.scale, true);
      if (worldX !== null) {
        const newCamX = worldX - (screenX - this.viewport.worldOffsetX) / this.viewport.worldScale;
        const newCamY = worldY - (screenY - this.viewport.worldOffsetY) / this.viewport.worldScale;
        const clampedX = this.camera._clampX(newCamX, this.viewport);
        const clampedY = this.camera._clampY(newCamY, this.viewport);
        if (isFree) { this.camera.freeTargetX = clampedX; this.camera.freeTargetY = clampedY; }
        this.camera.x = clampedX; this.camera.y = clampedY;
        this.camera.setZoomAnchor(worldX, worldY, screenX, screenY);
      }
      if (this.cb.onPinchZoom) this.cb.onPinchZoom(this.viewport.zoom);
    }
  }

  _onGestureEnd(e) {
    e.preventDefault();
    this._gesturePinchActive = false;
    this._endPinch();
  }

  _onWheel(e) {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    if (this.camera.free) {
      const worldX = this.camera.x + (screenX - this.viewport.worldOffsetX) / this.viewport.worldScale;
      const worldY = this.camera.y + (screenY - this.viewport.worldOffsetY) / this.viewport.worldScale;
      this.camera.setZoomAnchor(worldX, worldY, screenX, screenY);
    } else if (this.cb.getSelectedPony) {
      // follow mode: anchor zoom to pony screen position (full 2D)
      const pony = this.cb.getSelectedPony();
      if (pony) {
        const pScreenX = (pony.x - this.camera.x) * this.viewport.worldScale + this.viewport.worldOffsetX;
        const pScreenY = (pony.z - this.camera.y) * this.viewport.worldScale + this.viewport.worldOffsetY;
        this.camera.setZoomAnchor(pony.x, pony.z, pScreenX, pScreenY);
      }
    }
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    this.viewport.adjustZoom(factor);
  }

  _onDown(e) {
    e.preventDefault();
    this.cb.onFirstGesture();

    // Во время активного touch/gesture-щипка (или сразу после него) игнорируем одиночные тапы.
    if (this._touchPinchActive || this._gesturePinchActive) return;
    if (performance.now() < this._pinchCooldownUntil) return;

    this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      if (this.canvas.setPointerCapture) this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Игнорируем для синтетических событий без активного указателя.
    }

    // Резервный pinch через Pointer Events (если touchstart не пришёл, напр. Windows touch / эмулятор).
    if (this._pointers.size === 2) {
      const pts = [...this._pointers.values()];
      this._pinchCenter = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      this._beginPinch(Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      if (this.cb.onCancelPendingMove) this.cb.onCancelPendingMove();
      return;
    }
    if (this._pointers.size > 2) return;

    if (this._activePointerId !== null) return;
    this._activePointerId = e.pointerId;

    this._holdClientX = e.clientX;
    this._holdClientY = e.clientY;
    this._holdStartTime = performance.now();
    this._holdingExploreDir = 0;
    this._pendingEdgeHold = false;

    const screenPt = this.viewport.clientToLogical(e.clientX, e.clientY);
    const worldPt = this.viewport.clientToWorld(e.clientX, e.clientY, this.camera);
    const visLeft = this.viewport.visLeft ?? 0;
    const visRight = this.viewport.visRight ?? 1280;
    const isNearEdge =
      screenPt.x <= visLeft + (visRight - visLeft) * 0.22 ||
      screenPt.x >= visRight - (visRight - visLeft) * 0.22;

    // 1. Кнопки HUD (6 портретов, выход, время, звук, полный экран, зум +/−, колокольчик, мини-карта, стрелки, магия).
    const uiRes = this.cb.onHitUI(screenPt.x, screenPt.y);
    if (uiRes) {
      this._draggingWorld = false;
      if (uiRes && typeof uiRes === 'object' && uiRes.action === 'explore') {
        this._holdingExploreDir = uiRes.dir || 0;
        this._lastDragEmit = this._holdStartTime;
      }
      return;
    }

    if (this.cb.isTransitioning && this.cb.isTransitioning()) {
      this._draggingWorld = false;
      return;
    }

    // 1б. Башня замка в дальнем фоне (только на улице). Хит-тест в экранных координатах
    // фонового слоя (параллакс + zoom), поэтому срабатывает и в follow, и в free.
    // В follow — сразу внутрь; в free — ждём отпускания без сдвига (тащат → панорама).
    // Важно: проверка идёт до пони/пропов, т.к. далёкая башня визуально перекрывается
    // летающими пони и облаками, а вход в замок должен работать по клику на башню.
    if (this.cb.onHitCastleTower && this.cb.onHitCastleTower(screenPt.x, screenPt.y)) {
      this._draggingWorld = false;
      if (this.camera.free) {
        this._castleTap = {
          pointerId: e.pointerId,
          clientX: e.clientX,
          clientY: e.clientY,
          camX: this.camera.x,
          camY: this.camera.y,
          dragged: false,
        };
        return;
      }
      if (this.cb.onTapCastleTower) this.cb.onTapCastleTower();
      return;
    }

    // 2. Пульсирующее сердечко примирения между поссорившимися пони.
    if (this.cb.onHitMakeupHeart(worldPt.x, worldPt.y)) {
      this._draggingWorld = false;
      return;
    }

    // 3. Лопаем парящие шарики и мыльные пузыри (весёлая мини-игра!).
    if (this.cb.onHitPoppable && this.cb.onHitPoppable(worldPt.x, worldPt.y)) {
      this._draggingWorld = false;
      this._pendingEdgeHold = isNearEdge;
      return;
    }

    // 4. Проверка тапа по пони (в текущей локации!).
    const hitPony = this._hitTestPony(worldPt.x, worldPt.y);
    if (hitPony) {
      this.cb.onTapPony(hitPony);
      this._draggingWorld = false;
      return;
    }

    // 5. Проверка тапа по двери (вход в здание на улице или выход обратно внутри!).
    const doors = this.cb.getDoors ? this.cb.getDoors() : [];
    for (const door of doors) {
      if (
        Math.abs(worldPt.x - door.x) <= door.width * 0.54 &&
        Math.abs(worldPt.y - door.y) <= door.height * 0.56
      ) {
        this.cb.onTapDoor(door);
        this._draggingWorld = false;
        this._pendingEdgeHold = isNearEdge;
        return;
      }
    }

    const isIndoors = this.cb.isIndoors ? this.cb.isIndoors() : false;

    if (isIndoors) {
      const props = this.cb.getInteriorProps ? this.cb.getInteriorProps() : [];
      for (const prop of props) {
        if (Math.hypot(worldPt.x - prop.x, worldPt.y - prop.y) <= prop.radius) {
          this.cb.onTapInteriorProp(prop);
          this._draggingWorld = false;
          return;
        }
      }
    } else {
      if (this.cb.onHitButterfly(worldPt.x, worldPt.y)) {
        this._draggingWorld = false;
        this._pendingEdgeHold = isNearEdge;
        return;
      }

      // 6. Интерактивные аттракционы и предметы (батуты, горки, качели, карусель, пушка и др.).
      for (const prop of WORLD_PROPS) {
        const hitY = prop.hitY ?? prop.y;
        if (Math.hypot(worldPt.x - prop.x, worldPt.y - hitY) <= prop.radius) {
          this.cb.onTapWorldProp(prop);
          this._draggingWorld = false;
          this._pendingEdgeHold = isNearEdge;
          return;
        }
      }

      // 6б. Декор нижней части улицы (кустики, цветочки, листики, лужицы, камешки, светлячки).
      const cityDecor = this.cb.getCityDecor ? this.cb.getCityDecor() : [];
      for (const d of cityDecor) {
        if (Math.hypot(worldPt.x - d.x, worldPt.y - d.y) <= (d.r || 8) + 6) {
          if (this.cb.onTapCityDecor) this.cb.onTapCityDecor(d);
          this._draggingWorld = false;
          this._pendingEdgeHold = isNearEdge;
          return;
        }
      }

      // 7. Колодец желаний.
      if (Math.hypot(worldPt.x - WISHING_WELL.x, worldPt.y - (WISHING_WELL.z - 42)) < WISHING_WELL.radius) {
        this.cb.onTapWishingWell();
      }

      // 8. Интерактивные яблони.
      for (const tree of APPLE_TREES) {
        if (Math.hypot(worldPt.x - tree.x, worldPt.y - tree.y) < tree.radius * 0.78) {
          this.cb.onTapAppleTree(tree);
          break;
        }
      }
    }

    const now = performance.now();
    const isDouble =
      now - this._lastTapTime <= PHYSICS.doubleTapMs &&
      Math.hypot(worldPt.x - this._lastTapX, worldPt.y - this._lastTapY) < 95;
    this._lastTapTime = now;
    this._lastTapX = worldPt.x;
    this._lastTapY = worldPt.y;

    // Свободный просмотр: перетаскивание панорамирует камеру по X/Y, а не двигает пони.
    if (this.camera.free && !(this.cb.getSelectedPony ? this.cb.getSelectedPony() : null)) {
      if (isDouble) {
        const cx = worldPt.x - (this.viewport.worldVisLeft + this.viewport.worldVisRight) * 0.5;
        const cy = worldPt.y - (this.viewport.worldVisTop + this.viewport.worldVisBottom) * 0.5;
        this.camera.freeTargetX = this.camera._clampX(cx, this.viewport);
        this.camera.freeTargetY = this.camera._clampY(cy, this.viewport);
        this._draggingWorld = false;
        return;
      }
      this._panningCamera = true;
      this._panStartClientX = e.clientX;
      this._panStartClientY = e.clientY;
      this._panStartCamX = this.camera.x;
      this._panStartCamY = this.camera.y;
      this._draggingWorld = false;
      return;
    }

    this._draggingWorld = true;
    this._lastDragEmit = now;
    this._dispatchMove(worldPt.x, worldPt.y, screenPt.x, isDouble, true);
  }

  _onMove(e) {
    if (this._touchPinchActive || this._gesturePinchActive) return;

    // Палец/мышь на башне замка в free: сдвиг больше 9 px превращает тап в панораму.
    if (this._castleTap && e.pointerId === this._castleTap.pointerId) {
      const t = this._castleTap;
      if (!t.dragged && Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > 9) {
        t.dragged = true;
        this._panningCamera = true;
        this._panStartClientX = t.clientX;
        this._panStartClientY = t.clientY;
        this._panStartCamX = t.camX;
        this._panStartCamY = t.camY;
      }
    }

    if (this._panningCamera && e.pointerId === this._activePointerId) {
      const dx = (this._panStartClientX - e.clientX) / this.viewport.worldScale;
      const dy = (this._panStartClientY - e.clientY) / this.viewport.worldScale;
      const newX = this._panStartCamX + dx;
      const newY = this._panStartCamY + dy;
      this.camera.freeTargetX = this.camera._clampX(newX, this.viewport);
      this.camera.freeTargetY = this.camera._clampY(newY, this.viewport);
      return;
    }

    if (this._pointers.has(e.pointerId)) {
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (this._pointers.size === 2 && this._pinchDist > 0) {
      e.preventDefault();
      const pts = [...this._pointers.values()];
      this._applyPinch(Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      return;
    }
    if (e.pointerId === this._activePointerId) {
      this._holdClientX = e.clientX;
      this._holdClientY = e.clientY;
    }
    if (performance.now() < this._pinchCooldownUntil) return;
    if (!this._draggingWorld || e.pointerId !== this._activePointerId) return;

    const now = performance.now();
    if (now - this._lastDragEmit < 42) return;
    this._lastDragEmit = now;

    this._emitHoldMove(now);
  }

  /**
   * Вызывается на каждом кадре из игрового цикла!
   * Если палец неподвижно зажат у края экрана (или на стрелке ◀ / ▶),
   * непрерывно обновляет цель пони, пока камера прокручивается — вплоть до самого края мира!
   */
  update() {
    if (this._pinchActive || this._touchPinchActive || this._gesturePinchActive) return;
    const now = performance.now();
    if (now < this._pinchCooldownUntil) return;
    if (this.cb.isTransitioning && this.cb.isTransitioning()) return;

    if (this._holdingExploreDir !== 0) {
      if (now - this._lastDragEmit < 55) return;
      this._lastDragEmit = now;
      this._emitExploreHold(this._holdingExploreDir);
      return;
    }

    // Если палец коснулся случайного цветочка/пропа прямо у края экрана, но его не отпускают —
    // через 210 мс переходим в непрерывный бег в край экрана!
    if (this._pendingEdgeHold && now - this._holdStartTime >= 210) {
      this._pendingEdgeHold = false;
      this._draggingWorld = true;
      this._lastDragEmit = now;
      this._emitHoldMove(now);
      return;
    }

    if (this._draggingWorld && now - this._holdStartTime >= 110) {
      if (now - this._lastDragEmit < 48) return;
      this._lastDragEmit = now;
      this._emitHoldMove(now);
    }
  }

  _emitExploreHold(dir) {
    // Стрелки ◀ / ▶ прокручивают мир, а пони остаётся на месте!
    if (this.cb.onExploreHold) this.cb.onExploreHold(dir);
  }

  _emitHoldMove(now) {
    const screenPt = this.viewport.clientToLogical(this._holdClientX, this._holdClientY);
    const worldPt = this.viewport.clientToWorld(this._holdClientX, this._holdClientY, this.camera);
    const visLeft = this.viewport.visLeft ?? 0;
    const visRight = this.viewport.visRight ?? 1280;
    const edgeW = (visRight - visLeft) * 0.22;
    const isLeftEdge = screenPt.x <= visLeft + edgeW;
    const isRightEdge = screenPt.x >= visRight - edgeW;
    const heldLong = now - this._holdStartTime >= 150;

    // Если палец удерживается в крайних 22% экрана — выносим цель с запасом за кромку,
    // чтобы пони не переходила с галопа на шаг и бежала непрерывно, пока прокручивается мир!
    let targetX = worldPt.x;
    if (isLeftEdge) targetX -= heldLong ? 360 : 120;
    else if (isRightEdge) targetX += heldLong ? 360 : 120;

    this._dispatchMove(targetX, worldPt.y, screenPt.x, isLeftEdge || isRightEdge, false);
  }

  _releaseHold() {
    this._panningCamera = false;
    const wasDragging = this._draggingWorld;
    const wasExploreDir = this._holdingExploreDir;
    const heldLong = performance.now() - this._holdStartTime >= 180;
    const castleTap = this._castleTap;
    this._castleTap = null;
    this._activePointerId = null;
    this._draggingWorld = false;
    this._holdingExploreDir = 0;
    this._pendingEdgeHold = false;

    if (this._pinchActive) return;

    // Клик (без перетаскивания) по башне замка в free-режиме → вход в замок.
    if (castleTap && !castleTap.dragged && wasExploreDir === 0) {
      if (this.cb.onTapCastleTower) this.cb.onTapCastleTower();
      return;
    }

    // Отпустили стрелку ◀ / ▶ — прокрутка мира останавливается, пони и не двигалась.
    if (wasExploreDir !== 0) {
      if (this.cb.onExploreRelease) this.cb.onExploreRelease(wasExploreDir);
      return;
    }

    // При отпускании после долгого удержания у края плавно останавливаемся в точке, где убрали палец!
    if (wasDragging && heldLong) {
      const screenPt = this.viewport.clientToLogical(this._holdClientX, this._holdClientY);
      const worldPt = this.viewport.clientToWorld(this._holdClientX, this._holdClientY, this.camera);
      this._dispatchMove(worldPt.x, worldPt.y, screenPt.x, false, false);
    }
  }

  _onUp(e) {
    this._pointers.delete(e.pointerId);
    if (!this._touchPinchActive && !this._gesturePinchActive && this._pinchActive && this._pointers.size < 2) {
      this._endPinch();
    }
    if (e.pointerId === this._activePointerId) {
      // На Android при удержании пальца у самой кромки экрана иногда приходит pointercancel,
      // хотя палец всё ещё на стекле — в этом случае продолжаем бег до реального touchend!
      if (e.type === 'pointercancel' && this._activeTouchCount === 1) return;
      this._releaseHold();
    }
  }

  _hitTestPony(wx, wy) {
    const ponies = this.cb.getVisiblePonies();
    const selected = this.cb.getSelectedPony();
    const sorted = [...ponies].sort((a, b) => b.z - a.z);
    for (const p of sorted) {
      const s = p.depthScale;
      const isSelf = p === selected;
      const special = p.id === 'discord' ? { hw: 82, hh: 89, cy: 87 } : p.id === 'spike' ? { hw: 78, hh: 60, cy: 58 } : null;
      const hw = (isSelf ? 42 : special?.hw || PONY_BODY.touchHalfWidth) * s;
      const hh = (isSelf ? 64 : special?.hh || PONY_BODY.touchHeight * 0.56) * s;
      const cy = p.y - (isSelf ? 58 : special?.cy || PONY_BODY.touchHeight * 0.44) * s;
      if (Math.abs(wx - p.x) <= hw && Math.abs(wy - cy) <= hh) {
        return p;
      }
    }
    return null;
  }

  _dispatchMove(wx, wy, _screenX, isDoubleTap, showRipple) {
    const pony = this.cb.getSelectedPony();
    if (!pony) return;
    const bounds = this.cb.getBounds
      ? this.cb.getBounds()
      : {
          minX: WORLD_LEFT_MARGIN,
          maxX: WORLD_WIDTH - WORLD_RIGHT_MARGIN,
          minZ: GROUND_Z_MIN,
          maxZ: GROUND_Z_MAX,
          maxAlt: 999,
          isIndoors: false,
        };
    const platforms = this.cb.getPlatforms ? this.cb.getPlatforms() : [];
    const tx = Math.max(bounds.minX, Math.min(bounds.maxX, wx));

    const platform = wy < bounds.minZ + 52 ? findPlatformAtScreenPoint(platforms, tx, wy, 48) : null;

    if (showRipple && platform?.surface === 'cloud') {
      platform.bounce = 0.9;
      this.cb.onTapCloud(platform, tx, platform.z - platform.alt);
    }

    let targetZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, wy));
    let targetAlt = 0;
    let wantFly = false;
    let wantJump = false;
    let celebrateJump = false;

    const isInAir = wy < bounds.minZ - 28;

    if (platform) {
      targetZ = platform.z;
      targetAlt = platform.alt;
      if (pony.def.canFly && (platform.surface === 'cloud' || platform.alt > pony.alt + 45)) {
        wantFly = true;
      } else {
        wantJump = platform.alt > pony.alt + 24;
      }
    } else if (pony.def.canFly && isInAir) {
      const worldScreenX = wx - this.camera.x;
      const minY = getFlyMinScreenY(worldScreenX, this.viewport, this.camera);
      const clampedScreenY = Math.max(minY, Math.min(bounds.minZ - 10, wy + 28));
      targetZ = bounds.isIndoors ? bounds.minZ + 18 : 548;
      targetAlt = Math.max(36, targetZ - clampedScreenY);
      if (typeof bounds.maxAlt === 'number') {
        targetAlt = Math.min(targetAlt, bounds.maxAlt - 6);
      }
      wantFly = true;
    } else if (!pony.def.canFly && isInAir) {
      targetZ = bounds.minZ + 10;
      targetAlt = 0;
      celebrateJump = showRipple;
    } else {
      targetZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, wy));
      targetAlt = 0;
      if (pony.def.canFly && pony.alt > 26) {
        wantFly = true;
      }
    }

    const dist = Math.hypot(tx - pony.x, (targetZ - pony.z) / PHYSICS.depthSpeedRatio);
    const run = !bounds.isIndoors ? isDoubleTap || dist > PHYSICS.runDistanceThreshold : isDoubleTap;

    this.cb.onCommandMove(pony, tx, targetZ, targetAlt, {
      run,
      wantFly,
      wantJump,
      celebrateJump,
      platform,
      fromPlayer: true,
      rippleX: wx,
      rippleY: wy,
      showRipple,
    });
  }
}
