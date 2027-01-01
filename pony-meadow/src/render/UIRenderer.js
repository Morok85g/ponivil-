import { DESIGN_WIDTH, INTERIOR_WIDTH, WORLD_WIDTH, ZONE_COUNT } from '../config/constants.js';
import { OUTDOOR_DOORS } from '../config/world.js';
import { CASTLE_ROOMS } from '../config/castle.js';
import { SEASON_KEYS, SEASON_LABELS, SEASON_CHIPS } from '../config/seasons.js';
import { WEATHER_KEYS, WEATHER_LABELS, WEATHER_CHIPS } from '../config/weather.js';
import { WIND_STRENGTHS, WIND_LABELS, WIND_CHIPS } from '../config/wind.js';

/**
 * Детский иконочный интерфейс (HUD) — Бета 3 (вертикальный телефон + горизонтальный планшет, улица + домики!).
 *  - Вверху: адаптивный ряд круглых портретов доступных игровых пони (включая временную Каденс).
 *    На узком вертикальном экране панель автоматически становится компактнее, а кнопки
 *    «день/ночь, звук, полный экран» и «выход из домика» переносятся во второй ряд под ней,
 *    чтобы ничего не налезало друг на друга!
 *  - Подсказка поворота убрана — удобно играть и вертикально, и горизонтально!
 *  - Внутри домика появляется крупная кнопка выхода (открытая дверка со стрелочкой `←`).
 */

export class UIRenderer {
  constructor(ponyRenderer) {
    this.ponyRenderer = ponyRenderer;
    this.buttons = [];
  }

  hitTest(x, y) {
    for (const btn of this.buttons) {
      if (btn.shape === 'rect') {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          return { ...btn, ratio: Math.max(0, Math.min(1, (x - btn.x) / btn.w)) };
        }
      } else if (Math.hypot(x - btn.x, y - btn.y) <= btn.hitR) {
        return btn;
      }
    }
    return null;
  }

  render(ctx, state) {
    const {
      viewport,
      camera,
      ponies,
      selectedId,
      activeLocation,
      timeMode,
      muted,
      isFullscreen,
      elapsed,
      stars = 0,
      starGoal = 5,
      actions = { menuOpen: false, rainbow: true, butterflies: true, season: 'summer', weather: 'clear', windStrength: 0, windDir: 1 },
    } = state;

    const b = {
      left: viewport.visLeft,
      right: viewport.visRight,
      top: viewport.visTop,
      bottom: viewport.visBottom,
      width: viewport.visRight - viewport.visLeft,
      height: viewport.visBottom - viewport.visTop,
    };
    const isIndoors = activeLocation !== 'outdoor';
    const isNarrow = viewport.isPortrait || b.width < 780;
    const roomWidth = isIndoors ? INTERIOR_WIDTH : WORLD_WIDTH;
    this.buttons = [];

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Панель 6 круглых портретов (строго по центру — адаптивный размер для телефона!).
    const r = isNarrow ? Math.min(25, Math.max(19, (b.width - 54) / 14.2)) : 30;
    const gap = r * 2 + (isNarrow ? 10 : 14);
    const totalW = (ponies.length - 1) * gap;
    const topY = b.top + r + (isNarrow ? 18 : 18);
    const startX = DESIGN_WIDTH * 0.5 - totalW * 0.5;
    const padX = isNarrow ? 11 : 15;
    const padY = isNarrow ? 8 : 10;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(startX - r - padX, topY - r - padY, totalW + (r + padX) * 2, (r + padY) * 2, r + padY);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < ponies.length; i++) {
      const pony = ponies[i];
      const cx = startX + i * gap;
      const isSel = pony.id === selectedId;
      const pulse = isSel ? 1 + Math.sin(elapsed * 4.5) * 0.045 : 1;
      const drawR = r * pulse;

      this.buttons.push({ id: `select:${pony.id}`, action: 'select', ponyId: pony.id, x: cx, y: topY, hitR: r + 6 });

      ctx.save();
      if (isSel) {
        ctx.fillStyle = pony.colors.ring || '#ffd447';
        ctx.beginPath();
        ctx.arc(cx, topY, drawR + 5, 0, Math.PI * 2);
        ctx.fill();
      }

      this.ponyRenderer.drawPortrait(ctx, pony.def, cx, topY, drawR);

      ctx.strokeStyle = isSel ? '#ffffff' : pony.colors.coatOutline;
      ctx.lineWidth = isSel ? 3.4 : 2.4;
      ctx.beginPath();
      ctx.arc(cx, topY, drawR, 0, Math.PI * 2);
      ctx.stroke();

      // Индикатор местоположения: другая локация (домик/солнышко) или за краем экрана (< / >)!
      if (pony.location !== activeLocation) {
        this._drawLocationPip(ctx, cx + drawR - 4, topY + drawR - 5, pony.location !== 'outdoor');
      } else {
        const side = camera.offscreenSide(pony.x, viewport);
        if (side !== 0) {
          const px = cx + side * (drawR - 2);
          const py = topY + drawR - 5;
          ctx.fillStyle = '#ffcf2e';
          ctx.strokeStyle = '#9e5a00';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(px + side * 6, py);
          ctx.lineTo(px - side * 4, py - 5);
          ctx.lineTo(px - side * 4, py + 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Утилитарные кнопки (день/закат/ночь, звук, полный экран) — в портрете во второй ряд справа!
    const utilR = isNarrow ? 22 : 25;
    const utilGap = isNarrow ? 54 : 62;
    const utilY = isNarrow ? topY + r + padY + utilR + 12 : topY;
    const rightX = b.right - utilR - (isNarrow ? 16 : 21);

    this._drawCircleButton(ctx, rightX - utilGap * 2, utilY, utilR, 'time', timeMode, '#fff8dc');
    this.buttons.push({ id: 'time', action: 'time', x: rightX - utilGap * 2, y: utilY, hitR: utilR + 7 });

    this._drawCircleButton(ctx, rightX - utilGap, utilY, utilR, 'sound', muted ? 'off' : 'on', '#e6f7ff');
    this.buttons.push({ id: 'sound', action: 'sound', x: rightX - utilGap, y: utilY, hitR: utilR + 7 });

    this._drawCircleButton(ctx, rightX, utilY, utilR, 'fullscreen', isFullscreen ? 'exit' : 'enter', '#f3e8ff');
    this.buttons.push({ id: 'fullscreen', action: 'fullscreen', x: rightX, y: utilY, hitR: utilR + 7 });

    // Кнопка ручного запуска салюта (крупная, понятная ребёнку).
    this._drawCircleButton(ctx, rightX - utilGap * 3, utilY, utilR, 'fireworks', 'on', '#ffe8f3');
    this.buttons.push({ id: 'fireworks', action: 'fireworks', x: rightX - utilGap * 3, y: utilY, hitR: utilR + 7 });

    // Кнопка «Действия» (этап 0): открывает всплывающее меню под кнопкой.
    this._drawCircleButton(ctx, rightX - utilGap * 4, utilY, utilR, 'actions', actions.menuOpen ? 'open' : 'closed', '#dcf7e6');
    this.buttons.push({ id: 'actions', action: 'actions', x: rightX - utilGap * 4, y: utilY, hitR: utilR + 7 });

    // 3. Кнопка выхода из домика обратно на полянку (слева вверху, крупная и понятная!).
    if (isIndoors) {
      const exR = isNarrow ? 26 : 30;
      const exX = b.left + exR + (isNarrow ? 16 : 24);
      const exY = isNarrow ? utilY : topY;
      this._drawExitButton(ctx, exX, exY, exR, elapsed);
      this.buttons.push({ id: 'exit_house', action: 'exit', x: exX, y: exY, hitR: exR + 10 });
    }

    // 3b. Полоска 5 золотых звёздочек-сюрпризов (собираются за игры с предметами — без текста!).
    const starR = isNarrow ? 9 : 11;
    const starGap = isNarrow ? 21 : 26;
    const starW = starGoal * starGap + 14;
    const starCx = isNarrow
      ? b.left + (isIndoors ? 92 : 20) + starW * 0.5
      : b.left + (isIndoors ? 104 : 28) + starW * 0.5;
    const starCy = isNarrow ? utilY : topY;
    this._drawStarMeter(ctx, starCx, starCy, starR, starGap, stars, starGoal, elapsed);

    // 4. Полупрозрачные мягкие стрелки ◀ / ▶ у краёв экрана, если туда можно прогуляться!
    const canGoLeft = camera.x + viewport.worldVisLeft > 75;
    const canGoRight = camera.x + viewport.worldVisRight < roomWidth - 75;
    const edgeY = isNarrow ? b.top + b.height * 0.5 : 395;
    const nudge = Math.sin(elapsed * 3.2) * 3.5;

    if (canGoLeft) {
      const lx = b.left + (isNarrow ? 30 : 36) - nudge;
      this._drawExploreArrow(ctx, lx, edgeY, -1, isNarrow ? 20 : 22);
      this.buttons.push({ id: 'explore_left', action: 'explore', dir: -1, x: lx, y: edgeY, hitR: 38 });
    }
    if (canGoRight) {
      const rx = b.right - (isNarrow ? 30 : 36) + nudge;
      this._drawExploreArrow(ctx, rx, edgeY, 1, isNarrow ? 20 : 22);
      this.buttons.push({ id: 'explore_right', action: 'explore', dir: 1, x: rx, y: edgeY, hitR: 38 });
    }

    // 5. Компактная полоска-компас внизу по центру (9 зон на улице!).
    const worldVisW = viewport.worldVisRight - viewport.worldVisLeft;
    if (!isIndoors || worldVisW < roomWidth - 40) {
      const wb = { left: viewport.worldVisLeft, right: viewport.worldVisRight, width: worldVisW };
      this._drawMiniRibbon(ctx, DESIGN_WIDTH * 0.5, b.bottom - 18, ponies, selectedId, activeLocation, roomWidth, camera, wb, isNarrow);
    }

    // 6. Волшебная кнопка фирменного трюка (правый нижний угол) + зум (+ / −) над ней!
    const magicR = isNarrow ? 29 : 34;
    const mx = b.right - magicR - (isNarrow ? 16 : 22);
    const my = b.bottom - magicR - (isNarrow ? 24 : 16);
    const mPulse = 1 + Math.sin(elapsed * 3.8) * 0.05;
    this._drawMagicButton(ctx, mx, my, magicR * mPulse, elapsed);
    this.buttons.push({ id: 'magic', action: 'magic', x: mx, y: my, hitR: magicR + 10 });

    const zR = isNarrow ? 19 : 21;
    const zGap = isNarrow ? 46 : 50;
    const zOutY = my - magicR - zR - 14;
    const zInY = zOutY - zGap;
    const fY = zInY - zGap;
    this._drawCircleButton(ctx, mx, fY, zR, 'freeView', camera.free ? 'on' : 'off', '#e8f4ff');
    this.buttons.push({ id: 'free_view', action: 'freeView', x: mx, y: fY, hitR: zR + 7 });
    this._drawCircleButton(ctx, mx, zInY, zR, 'zoomIn', 'on', '#e8fff4');
    this.buttons.push({ id: 'zoom_in', action: 'zoomIn', x: mx, y: zInY, hitR: zR + 7 });
    this._drawCircleButton(ctx, mx, zOutY, zR, 'zoomOut', 'on', '#fff4e8');
    this.buttons.push({ id: 'zoom_out', action: 'zoomOut', x: mx, y: zOutY, hitR: zR + 7 });

    // 7. Колокольчик «Позвать друзей!» (левый нижний угол) — на улице собирает подружек рядом!
    if (!isIndoors) {
      const cR = isNarrow ? 24 : 26;
      const cx = b.left + cR + (isNarrow ? 16 : 22);
      this._drawCircleButton(ctx, cx, my, cR, 'call', 'on', '#fff3c4');
      this.buttons.push({ id: 'call_friends', action: 'callFriends', x: cx, y: my, hitR: cR + 8 });
    }

    // 8. Всплывающее меню «Действия» (этап 0): поверх HUD и только когда открыто.
    if (actions.menuOpen) {
      const cardW = isNarrow ? 300 : 340;
      const cardX = Math.max(b.left + 10, rightX + utilR - cardW);
      const cardY = utilY + utilR + 12;
      // 9 строк (добавлен «Ветер»): высота подстраивается, чтобы карточка влезла на низком экране.
      const rowCount = 9;
      const availH = b.bottom - cardY - 8;
      const rowH = Math.max(40, Math.min(60, Math.floor((availH - 28 - (rowCount - 1) * 8) / rowCount)));
      this._drawActionsMenu(ctx, cardX, cardY, cardW, rowH, actions, timeMode);
    }

    ctx.restore();
  }

  _drawLocationPip(ctx, x, y, insideHouse) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = insideHouse ? '#ff85c0' : '#ffd447';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (insideHouse) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-4, 0.5); ctx.lineTo(0, -3.5); ctx.lineTo(4, 0.5);
      ctx.lineTo(3, 0.5); ctx.lineTo(3, 4); ctx.lineTo(-3, 4); ctx.lineTo(-3, 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawExitButton(ctx, x, y, r, elapsed) {
    const pulse = 1 + Math.sin(elapsed * 3.4) * 0.04;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    const grad = ctx.createRadialGradient(-4, -6, 4, 0, 0, r);
    grad.addColorStop(0, '#c8ff9e');
    grad.addColorStop(1, '#4dc45e');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Открытая дверка и стрелка выхода влево!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(0, -11, 11, 22, [5, 5, 1, 1]);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(-2, 0);
    ctx.moveTo(-8, -6); ctx.lineTo(-13, 0); ctx.lineTo(-8, 6);
    ctx.stroke();
    ctx.restore();
  }

  _drawExploreArrow(ctx, x, y, dir, r = 22) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.54)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ff69a8';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-dir * 4, -7.5);
    ctx.lineTo(dir * 5.5, 0);
    ctx.lineTo(-dir * 4, 7.5);
    ctx.stroke();
    ctx.restore();
  }

  _drawMiniRibbon(ctx, cx, cy, ponies, selectedId, activeLocation, roomWidth, camera, b, isNarrow) {
    const isIndoors = activeLocation !== 'outdoor';
    const w = isIndoors ? 110 : isNarrow ? 210 : 320;
    const x0 = cx - w * 0.5;
    if (!isIndoors) {
      this.buttons.push({ id: 'mini_map', action: 'miniMap', shape: 'rect', x: x0 - 6, y: cy - 18, w: w + 12, h: 36 });
    }
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(x0, cy - 7, w, 14, 7);
    ctx.fill();
    ctx.stroke();

    if (!isIndoors) {
      // Цветные сегменты биомов: лес (0-2), ферма (3-4), парк (5-6), Понивилль (7-12), сакура/звёзды (13-15)!
      const segs = [
        [0, 3, 'rgba(46, 158, 92, 0.52)'],
        [3, 5, 'rgba(242, 198, 65, 0.52)'],
        [5, 7, 'rgba(102, 217, 255, 0.52)'],
        [7, 13, 'rgba(255, 140, 192, 0.48)'],
        [13, 16, 'rgba(180, 142, 245, 0.52)'],
      ];
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x0 + 1, cy - 6, w - 2, 12, 6); ctx.clip();
      for (const [z0, z1, col] of segs) {
        ctx.fillStyle = col;
        ctx.fillRect(x0 + (w * z0) / ZONE_COUNT, cy - 6, (w * (z1 - z0)) / ZONE_COUNT, 12);
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      for (let i = 1; i < ZONE_COUNT; i++) {
        ctx.fillRect(x0 + (w * i) / ZONE_COUNT - 0.6, cy - 5, 1.2, 10);
      }
    }

    // Окно текущей камеры.
    const vx = x0 + Math.max(0, (camera.x + b.left) / roomWidth) * w;
    const vw = Math.min(w - (vx - x0), (b.width / roomWidth) * w);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.66)';
    ctx.beginPath();
    ctx.roundRect(Math.max(x0 + 1, vx), cy - 5, Math.max(10, Math.min(w - 2, vw)), 10, 5);
    ctx.fill();

    // Цветные точки пони!
    for (const p of ponies) {
      let worldX = p.x;
      if (isIndoors) {
        if (p.location !== activeLocation) continue;
      } else if (p.location !== 'outdoor') {
        const door = OUTDOOR_DOORS.find((d) => d.target === p.location);
        if (door) worldX = door.x;
        // Пони в замке на мини-карте улицы отмечается у порога замка.
        else if (CASTLE_ROOMS[p.location]?.exitSpawnOutdoor) worldX = CASTLE_ROOMS[p.location].exitSpawnOutdoor.x;
      }
      const px = x0 + (worldX / roomWidth) * w;
      const isSel = p.id === selectedId;
      ctx.fillStyle = p.colors.ring || p.colors.coat;
      ctx.strokeStyle = isSel ? '#ffffff' : p.colors.coatOutline;
      ctx.lineWidth = isSel ? 2.0 : 1.2;
      ctx.beginPath();
      ctx.arc(px, cy, isSel ? 4.8 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawCircleButton(ctx, x, y, r, type, mode, bg) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, r - 3.5, 0, Math.PI * 2);
    ctx.fill();

    const s = r / 25;
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (type === 'time') {
      if (mode === 'morning') {
        // Нежное розово-золотое утреннее солнышко с лучиками над голубым горизонтом!
        ctx.fillStyle = '#ff9ec2';
        ctx.beginPath(); ctx.arc(0, 3, 9.5, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(0, 3, 6.2, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffb84d';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (1.1 + i * 0.2);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 11, 3 + Math.sin(a) * 11);
          ctx.lineTo(Math.cos(a) * 14.2, 3 + Math.sin(a) * 14.2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#6cc8f5';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-13, 6); ctx.lineTo(13, 6); ctx.stroke();
      } else if (mode === 'day') {
        ctx.fillStyle = '#ffbe2e';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff9d1c';
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
          ctx.lineTo(Math.cos(a) * 14.5, Math.sin(a) * 14.5);
          ctx.stroke();
        }
      } else if (mode === 'sunset') {
        ctx.fillStyle = '#ff7b54';
        ctx.beginPath();
        ctx.arc(0, 4, 10, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-13, 6);
        ctx.lineTo(13, 6);
        ctx.stroke();
      } else {
        const R = 10.5;
        ctx.fillStyle = '#5c4b9e';
        ctx.beginPath();
        ctx.arc(0, 0, R, 1.118, Math.PI * 2 - 1.118, false);
        ctx.arc(0.4 * R, 0, 0.9 * R, -1.529, 1.529, true);
        ctx.closePath();
        ctx.fill();
      }
    } else if (type === 'sound') {
      ctx.fillStyle = mode === 'on' ? '#2c82c9' : '#9aa5b1';
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-4, -4);
      ctx.lineTo(2, -9);
      ctx.lineTo(2, 9);
      ctx.lineTo(-4, 4);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.4;
      if (mode === 'on') {
        ctx.strokeStyle = '#2c82c9';
        ctx.beginPath();
        ctx.arc(4, 0, 5, -0.7, 0.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4, 0, 9, -0.75, 0.75);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#e05263';
        ctx.beginPath();
        ctx.moveTo(6, -5);
        ctx.lineTo(13, 5);
        ctx.moveTo(13, -5);
        ctx.lineTo(6, 5);
        ctx.stroke();
      }
    } else if (type === 'fullscreen') {
      ctx.strokeStyle = '#7c4dff';
      ctx.lineWidth = 2.8;
      const d = 5;
      const k = 9;
      if (mode === 'enter') {
        ctx.beginPath();
        ctx.moveTo(-k, -k + d); ctx.lineTo(-k, -k); ctx.lineTo(-k + d, -k);
        ctx.moveTo(k - d, -k); ctx.lineTo(k, -k); ctx.lineTo(k, -k + d);
        ctx.moveTo(-k, k - d); ctx.lineTo(-k, k); ctx.lineTo(-k + d, k);
        ctx.moveTo(k - d, k); ctx.lineTo(k, k); ctx.lineTo(k, k - d);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-k, -d); ctx.lineTo(-d, -d); ctx.lineTo(-d, -k);
        ctx.moveTo(d, -k); ctx.lineTo(d, -d); ctx.lineTo(k, -d);
        ctx.moveTo(-k, d); ctx.lineTo(-d, d); ctx.lineTo(-d, k);
        ctx.moveTo(d, k); ctx.lineTo(d, d); ctx.lineTo(k, d);
        ctx.stroke();
      }
    } else if (type === 'freeView') {
      ctx.strokeStyle = mode === 'on' ? '#1f9d6b' : '#6b7c93';
      ctx.lineWidth = 2.6;
      // глаз
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = mode === 'on' ? '#1f9d6b' : '#6b7c93';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (mode === 'on') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (type === 'zoomIn' || type === 'zoomOut') {
      ctx.strokeStyle = type === 'zoomIn' ? '#1f9d6b' : '#d97724';
      ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
      if (type === 'zoomIn') {
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
      }
    } else if (type === 'call') {
      // Весёлый золотой колокольчик с розовым бантиком — позвать всех подружек!
      ctx.fillStyle = '#ffcb38';
      ctx.strokeStyle = '#b07800';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, 7);
      ctx.quadraticCurveTo(-9, -9, 0, -10);
      ctx.quadraticCurveTo(9, -9, 10, 7);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d98a00';
      ctx.beginPath(); ctx.arc(0, 9.5, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff69a8';
      ctx.beginPath(); ctx.arc(0, -10.5, 3.4, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'fireworks') {
      // Ракета и искры фейерверка!
      ctx.fillStyle = '#ff5e7e';
      ctx.beginPath();
      ctx.moveTo(0, 6); ctx.lineTo(-3.5, 12); ctx.lineTo(3.5, 12);
      ctx.closePath();
      ctx.fill();
      const sparkCols = ['#ffd166', '#7bf1a8', '#6ec6ff', '#c792ea', '#ff9f68'];
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.strokeStyle = sparkCols[i % sparkCols.length];
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 4, -2 + Math.sin(a) * 4);
        ctx.lineTo(Math.cos(a) * 9.5, -2 + Math.sin(a) * 9.5);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -2, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'actions') {
      // Волшебная палочка с искрой — открывает меню действий.
      ctx.strokeStyle = '#7a4bd1';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-8, 9);
      ctx.lineTo(5, -5);
      ctx.stroke();
      ctx.fillStyle = mode === 'open' ? '#ff9f1c' : '#ffd23f';
      ctx.strokeStyle = '#c48400';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 === 0 ? 8.2 : 3.4;
        const a = -Math.PI / 2 + (i * Math.PI) / 4;
        const px = 7 + Math.cos(a) * rr;
        const py = -7 + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2f9e6b';
      ctx.beginPath(); ctx.arc(-9, -6, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, 7, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawStarMeter(ctx, cx, cy, r, gap, stars, goal, elapsed) {
    const w = goal * gap + 12;
    const h = r * 2 + 10;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, h * 0.5);
    ctx.fill(); ctx.stroke();

    const startX = cx - ((goal - 1) * gap) * 0.5;
    for (let i = 0; i < goal; i++) {
      const filled = i < stars;
      const sx = startX + i * gap;
      const sc = filled ? 1 + Math.sin(elapsed * 4 + i) * 0.06 : 0.88;
      ctx.save();
      ctx.translate(sx, cy);
      ctx.scale(sc, sc);
      ctx.fillStyle = filled ? '#ffd633' : 'rgba(180, 190, 210, 0.45)';
      ctx.strokeStyle = filled ? '#c48400' : 'rgba(140, 150, 175, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const sr = k % 2 === 0 ? r : r * 0.44;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        if (k === 0) ctx.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
        else ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawMagicButton(ctx, x, y, r, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    const grad = ctx.createRadialGradient(-6, -8, 4, 0, 0, r);
    grad.addColorStop(0, '#fff3a1');
    grad.addColorStop(0.55, '#ff85c0');
    grad.addColorStop(1, '#b56bff');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(Math.sin(elapsed * 2.5) * 0.14);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const sr = i % 2 === 0 ? r * 0.56 : r * 0.25;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * sr;
      const py = Math.sin(a) * sr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Карточка меню «Действия»: крупные строки-кнопки, минимум текста. */
  _drawActionsMenu(ctx, x, y, width, rowH, actions, timeMode) {
    const pad = 14;
    const gap = 8;
    const seasonKey = SEASON_KEYS.includes(actions.season) ? actions.season : 'summer';
    const seasonChip = SEASON_CHIPS[seasonKey] || SEASON_CHIPS.summer;
    const weatherKey = WEATHER_KEYS.includes(actions.weather) ? actions.weather : 'clear';
    const weatherChip = WEATHER_CHIPS[weatherKey] || WEATHER_CHIPS.clear;
    const windStrength = WIND_STRENGTHS.includes(actions.windStrength) ? actions.windStrength : 0;
    const windDir = actions.windDir < 0 ? -1 : 1;
    const windChip = WIND_CHIPS[windStrength] || WIND_CHIPS[0];
    const rows = [
      { id: 'firework', label: 'Салют', bg: '#fff1dc', icon: 'firework' },
      { id: 'rainbow', label: 'Радуга', bg: '#ffe6f1', icon: 'rainbow', on: actions.rainbow },
      { id: 'time', label: 'Время суток', bg: '#e6f2ff', icon: 'time' },
      { id: 'season', label: 'Сезон', bg: '#eaf6e0', icon: 'season', season: seasonKey, chip: SEASON_LABELS[seasonKey] || 'Лето', chipBg: seasonChip.bg, chipFg: seasonChip.fg },
      { id: 'weather', label: 'Погода', bg: '#e8f4ff', icon: 'weather', weather: weatherKey, chip: WEATHER_LABELS[weatherKey] || 'Ясно', chipBg: weatherChip.bg, chipFg: weatherChip.fg },
      { id: 'wind', label: 'Ветер', bg: '#e6f7f2', icon: 'wind', windDir, chip: WIND_LABELS[windStrength] || 'Нет', chipBg: windChip.bg, chipFg: windChip.fg },
      { id: 'holiday', label: 'Праздник', bg: '#eaf1ff', icon: 'holiday', on: !!actions.holidayOn },
      { id: 'bubbles', label: 'Пузыри', bg: '#e3fbf3', icon: 'bubble' },
      { id: 'butterflies', label: 'Бабочки', bg: '#f1e8ff', icon: 'butterfly', on: actions.butterflies },
    ];
    const cardH = pad * 2 + rows.length * rowH + (rows.length - 1) * gap;

    ctx.save();
    ctx.shadowColor = 'rgba(60, 40, 100, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, width, cardH, 24);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    const rx = x + pad;
    const rw = width - pad * 2;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const ry = y + pad + i * (rowH + gap);
      const iy = ry + rowH * 0.5;

      ctx.fillStyle = row.bg;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rowH, rowH * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rx + 32, iy, 19, 0, Math.PI * 2);
      ctx.fill();
      this._drawMenuIcon(ctx, rx + 32, iy, row.icon, timeMode, row.season || seasonKey, row.weather || weatherKey);

      ctx.fillStyle = '#352b57';
      ctx.font = '700 22px "Nunito", "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.label, rx + 60, iy + 1);

      let chipX = 0;
      if (row.chip !== undefined) {
        const isWind = row.id === 'wind';
        const chipW = isWind ? 70 : 86;
        const chipH = Math.min(30, rowH - 16);
        chipX = rx + rw - chipW - 12;
        ctx.fillStyle = row.chipBg || '#ece7f2';
        ctx.beginPath();
        ctx.roundRect(chipX, iy - chipH * 0.5, chipW, chipH, chipH * 0.5);
        ctx.fill();
        ctx.fillStyle = row.chipFg || '#5f5170';
        ctx.font = '700 16px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(row.chip, chipX + chipW * 0.5, iy + 1);
        ctx.textAlign = 'left';
      } else if (row.on !== undefined) {
        const chipW = 58;
        const chipH = 30;
        const chipX = rx + rw - chipW - 12;
        ctx.fillStyle = row.on ? '#c9f3d8' : '#ece7f2';
        ctx.beginPath();
        ctx.roundRect(chipX, iy - chipH * 0.5, chipW, chipH, chipH * 0.5);
        ctx.fill();
        ctx.fillStyle = row.on ? '#145c3c' : '#5f5170';
        ctx.font = '700 17px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(row.on ? 'вкл' : 'выкл', chipX + chipW * 0.5, iy + 1);
        ctx.textAlign = 'left';
      }

      // Строки меню идут первыми в списке — их хит-тест важнее остального HUD.
      this.buttons.unshift({
        id: `menu:${row.id}`,
        action: 'menu',
        menuAction: row.id,
        shape: 'rect',
        x: rx,
        y: ry,
        w: rw,
        h: rowH,
      });

      // Кнопка направления ветра (стрелка влево/вправо) — отдельная маленькая кнопка
      // между подписью и чипом; добавлена после строки, поэтому её хит-тест проверяется первой.
      if (row.id === 'wind') {
        const dirActive = windStrength > 0;
        const bx = chipX - 19;
        ctx.fillStyle = dirActive ? '#d8ecff' : '#ece7f2';
        ctx.beginPath();
        ctx.arc(bx, iy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = dirActive ? '#7fb0de' : '#cfc8da';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = dirActive ? '#2f5fa8' : '#a9a2b8';
        const d = row.windDir;
        ctx.beginPath();
        ctx.moveTo(bx + d * 6.5, iy);
        ctx.lineTo(bx - d * 4, iy - 6);
        ctx.lineTo(bx - d * 4, iy + 6);
        ctx.closePath();
        ctx.fill();
        this.buttons.unshift({
          id: 'menu:windDir',
          action: 'menu',
          menuAction: 'windDir',
          shape: 'rect',
          x: bx - 13,
          y: ry,
          w: 26,
          h: rowH,
        });
      }
    }
    ctx.restore();
  }

  /** Маленькие значки пунктов меню (без эмодзи, в стиле HUD). */
  _drawMenuIcon(ctx, x, y, kind, timeMode = 'day', season = 'summer', weather = 'clear') {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'firework') {
      ctx.fillStyle = '#ff8a3d';
      ctx.strokeStyle = '#c8551a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? 10 : 4.4;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'rainbow') {
      const cols = ['#ff6b78', '#ffd23f', '#5ec8ff'];
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = cols[i];
        ctx.beginPath();
        ctx.arc(0, 6, 11 - i * 3.4, Math.PI, 0);
        ctx.stroke();
      }
    } else if (kind === 'time') {
      if (timeMode === 'night') {
        ctx.fillStyle = '#5c4b9e';
        ctx.beginPath();
        ctx.arc(-1, 0, 9.5, 1.118, Math.PI * 2 - 1.118, false);
        ctx.arc(1.5, 0, 8, -1.53, 1.53, true);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = timeMode === 'sunset' ? '#ff7b54' : timeMode === 'morning' ? '#ffb0cf' : '#ffbe2e';
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e08a1e';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 9.8, Math.sin(a) * 9.8);
          ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
          ctx.stroke();
        }
      }
    } else if (kind === 'bubble') {
      ctx.strokeStyle = '#3aa6d8';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = 'rgba(150, 225, 255, 0.55)';
      ctx.beginPath(); ctx.arc(-3, 2, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, -5, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-5.5, -0.5, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'season') {
      // Деревце по сезону: зелёное летом, жёлтое осенью, в цвету весной, голое в снегу зимой.
      if (season === 'winter') {
        ctx.strokeStyle = '#7a5a3e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 9); ctx.lineTo(0, -3);
        ctx.moveTo(0, -1); ctx.lineTo(-8, -9);
        ctx.moveTo(0, -1); ctx.lineTo(8, -9);
        ctx.moveTo(0, -4); ctx.lineTo(-4, -11);
        ctx.moveTo(0, -4); ctx.lineTo(4, -11);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#b9d6ee';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 10, 10, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-5, -7, 2.2, 0, Math.PI * 2);
        ctx.arc(4, -8, 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#8a5a34';
        ctx.beginPath();
        ctx.roundRect(-2.2, 0, 4.4, 10, 2);
        ctx.fill();
        const cols = season === 'autumn'
          ? ['#c96a2e', '#f2b33d']
          : season === 'spring'
            ? ['#ff9ec9', '#ffe6f3']
            : ['#3f9e3a', '#6cc94e'];
        ctx.fillStyle = cols[0];
        ctx.beginPath(); ctx.arc(0, -5, 8.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = cols[1];
        ctx.beginPath(); ctx.arc(-3.4, -8.4, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -6.2, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'holiday') {
      // Новогодняя ёлочка: зелёные ярусы, красные шарики и золотая звезда (без эмодзи).
      ctx.fillStyle = '#7a4a26';
      ctx.fillRect(-2.4, 6, 4.8, 6);
      ctx.fillStyle = '#2f9a5c';
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(-8, 0); ctx.lineTo(8, 0); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.lineTo(-10, 5); ctx.lineTo(10, 5); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-11, 10); ctx.lineTo(11, 10); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0313f';
      ctx.beginPath(); ctx.arc(-4, 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, 6, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(0, 7, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const sr = i % 2 === 0 ? 5.4 : 2.4;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = Math.cos(a) * sr;
        const py = -12 + Math.sin(a) * sr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'wind') {
      // Иконка ветра: три волнистые линии с завитками (canvas, без эмодзи).
      ctx.strokeStyle = '#3f8f9e';
      ctx.lineWidth = 2.3;
      for (const [y, x0, x1, curl] of [[-6, -11, 5, 1], [0, -8, 10, -1], [6, -11, 3, 1]]) {
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.quadraticCurveTo((x0 + x1) * 0.5, y - 3, x1, y);
        if (curl > 0) ctx.quadraticCurveTo(x1 + 4, y + 2, x1 + 1.5, y + 5);
        else ctx.quadraticCurveTo(x1 + 4, y - 2, x1 + 1.5, y - 5);
        ctx.stroke();
      }
    } else if (kind === 'weather') {
      // Иконка погоды: солнышко / облако / облако с дождём / снежинка (canvas, без эмодзи).
      if (weather === 'clear') {
        ctx.fillStyle = '#ffbe2e';
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e08a1e';
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 8.4, Math.sin(a) * 8.4);
          ctx.lineTo(Math.cos(a) * 11.2, Math.sin(a) * 11.2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = weather === 'rain' ? '#b9c6dc' : '#cfd8e6';
        ctx.strokeStyle = '#8b98b3';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-4.5, 0, 5.6, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(0, -4.2, 6.2, Math.PI, Math.PI * 2);
        ctx.arc(5, 0.4, 5, Math.PI * 1.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (weather === 'rain') {
          ctx.strokeStyle = '#4b9be0';
          ctx.lineWidth = 1.8;
          for (const dx of [-5, 0, 5]) {
            ctx.beginPath();
            ctx.moveTo(dx + 1.4, 6.4);
            ctx.lineTo(dx - 0.6, 10.6);
            ctx.stroke();
          }
        } else if (weather === 'snow') {
          ctx.strokeStyle = '#5aa7e0';
          ctx.lineWidth = 1.5;
          for (const [cx, cy] of [[-5, 8], [0, 9.6], [5, 8]]) {
            for (let i = 0; i < 3; i++) {
              const a = (i * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(cx - Math.cos(a) * 2.2, cy - Math.sin(a) * 2.2);
              ctx.lineTo(cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2);
              ctx.stroke();
            }
          }
        }
      }
    } else if (kind === 'butterfly') {
      ctx.fillStyle = '#9c5be8';
      ctx.strokeStyle = '#6f35c2';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(-5, -3, 6, 4.5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5, -3, 6, 4.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-4, 3.5, 4.2, 3.4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, 3.5, 4.2, 3.4, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4b3a63';
      ctx.beginPath(); ctx.ellipse(0, 0, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
