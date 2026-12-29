import { INTERIOR_CEIL_Y, INTERIOR_FLOOR_Y } from '../config/constants.js';
import { CASTLE_CEIL_Y, CASTLE_FLOOR_Y } from '../config/castle.js';
import { lerpColor, colorAlpha, hexToRgb } from './colorUtils.js';
import { paintInteriorFloorPerspective } from './HouseFloor.js';
import { getCastleFloorImage, getCastleFloorVariantId, getCarpetPatternImage, getCastleWallImage, isCastleTextureReady, getCastleTextureSize, paintCastleFloorPerspective } from './CastleTextures.js';

/**
 * Рендерер 5 уютных интерьеров домиков Понивилля (Бета 3).
 *  - Окна показывают реальное текущее время суток (день / закат / ночь со звёздами!).
 *  - Бесшовно заполняет весь экран как в горизонтальной, так и в вертикальной ориентации.
 *  - В каждом домике — своя мебель-платформы, большая дверь выхода со светящейся искоркой
 *    и 3 живых интерактивных предмета/зверька с мягкой анимацией при нажатии!
 */

function drawInteriorSparkle(ctx, x, y, r, color = '#fff08a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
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

// Геометрия окна замка: topY/w/h — внешняя арка; кэш рисуется в прямоугольнике CASTLE_WIN_RECT.
const CASTLE_WIN = Object.freeze({ topY: 208, w: 118, h: 250 });
const CASTLE_WIN_RECT = Object.freeze({ dx: -82, dy: -22, w: 164, h: 314 });

/** Готическая стрельчатая арка: боковины до bottomY, две дуги к вершине apexY. */
function castleArchPath(c, x0, x1, springY, apexY, bottomY) {
  const span = x1 - x0;
  const mid = (x0 + x1) * 0.5;
  c.beginPath();
  c.moveTo(x0, bottomY);
  c.lineTo(x0, springY);
  c.quadraticCurveTo(x0 + span * 0.19, apexY, mid, apexY);
  c.quadraticCurveTo(x1 - span * 0.19, apexY, x1, springY);
  c.lineTo(x1, bottomY);
  c.closePath();
}

function castleHash(n) {
  let h = n | 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
  return (h ^ (h >>> 16)) >>> 0;
}

function mixColor(a, b, t) {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  const r = Math.round(ra[0] + (rb[0] - ra[0]) * t);
  const g = Math.round(ra[1] + (rb[1] - ra[1]) * t);
  const bl = Math.round(ra[2] + (rb[2] - ra[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

/** Бакет темноты интерьера 0..3 по ночному коэффициенту мира (0 = день, 3 = ночь). */
function nightBucket(night) {
  return night < 0.25 ? 0 : night < 0.5 ? 1 : night < 0.75 ? 2 : 3;
}

export class InteriorRenderer {
  constructor() {
    this.propPulse = new Map();
    this._castleWinCache = new Map();
    this._castleStaticCache = new Map();
    this._castleFloorCache = new Map();
    this._houseFloorCache = new Map();
    this.mannequinColors = { primary: '#2f80ed', secondary: '#ffffff', accent: '#ffe066' };
  }

  setMannequinColors(colors) {
    if (colors) this.mannequinColors = { ...this.mannequinColors, ...colors };
  }

  pulseProp(id) {
    this.propPulse.set(id, 1.0);
  }

  update(dt) {
    for (const [id, v] of this.propPulse.entries()) {
      if (v > 0) this.propPulse.set(id, Math.max(0, v - dt * 2.2));
    }
  }

  renderRoom(ctx, interior, viewport, camera, pal, night, elapsed) {
    // Линия пола и верх стены — фиксированные мировые константы (зум-фикс):
    // у замка свои CASTLE_FLOOR_Y / CASTLE_CEIL_Y, у домиков INTERIORS — INTERIOR_FLOOR_Y / INTERIOR_CEIL_Y.
    const floorY = interior.castle ? CASTLE_FLOOR_Y : INTERIOR_FLOOR_Y;
    const bTop = camera.y + viewport.worldVisTop - 80;
    const bBot = camera.y + viewport.worldVisBottom + 90;
    const bLeft = camera.x + viewport.worldVisLeft - 80;
    const bRight = camera.x + viewport.worldVisRight + 80;
    const W = interior.width;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Внешний фон (если экран шире 1280 px) и тёплый потолок сверху.
    ctx.fillStyle = lerpColor(interior.trimColor, '#1f1c33', night * 0.65);
    ctx.fillRect(bLeft, bTop, bRight - bLeft, bBot - bTop);

    // 2. Основные стены комнаты (0..1280).
    const wallGrad = ctx.createLinearGradient(0, 40, 0, floorY);
    wallGrad.addColorStop(0, lerpColor(interior.wallTop, '#564f78', night * 0.45));
    wallGrad.addColorStop(1, lerpColor(interior.wallBot, '#433c61', night * 0.45));
    ctx.fillStyle = wallGrad;
    const wallFillTop = interior.castle ? CASTLE_CEIL_Y : INTERIOR_CEIL_Y;
    ctx.fillRect(0, wallFillTop, W, floorY - wallFillTop);

    // 3. Декор потолка и стен — уникальный для каждого из 5 домиков!
    if (interior.id === 'fluttershy') {
      this._drawFluttershyWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'barn') {
      this._drawBarnWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'sugarcube') {
      this._drawSugarcubeWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'library') {
      this._drawLibraryWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'boutique') {
      this._drawBoutiqueWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'cloudominium') {
      this._drawCloudominiumWalls(ctx, floorY, pal, night, elapsed, bTop);
    } else if (interior.id === 'canterlot_palace') {
      this._drawCanterlotPalaceWalls(ctx, floorY, pal, night, elapsed, bTop);
    }
    // Замок (реестр CASTLE_ROOMS): рисователь по данным комнаты, не по фиксированному id.
    if (interior.castle) {
      this._drawCastleWalls(ctx, interior, floorY, pal, night, elapsed, bTop, viewport);
    }

    // 4. Аккуратные боковые наличники комнаты.
    // Замок: боковых наличников нет — у краёв комнаты просто каменная стена (и плинтус/пол) без жёлтой полосы.
    if (!interior.castle) {
      ctx.fillStyle = lerpColor(interior.trimColor, '#2b2440', night * 0.55);
      ctx.fillRect(-10, bTop, 36, bBot - bTop);
      ctx.fillRect(W - 26, bTop, 36, bBot - bTop);
    }

    // 5. Плинтус. В замке — каменный холодный плинтус с бликом и золотой ниткой: чёткий стык стены и пола.
    if (interior.castle) {
      const pTop = floorY - 22;
      const pGrad = ctx.createLinearGradient(0, pTop, 0, floorY);
      pGrad.addColorStop(0, lerpColor('#7d7882', '#2b2539', night * 0.5));
      pGrad.addColorStop(0.55, lerpColor('#5f5a66', '#221d31', night * 0.5));
      pGrad.addColorStop(1, lerpColor('#403c49', '#191527', night * 0.5));
      ctx.fillStyle = pGrad;
      ctx.fillRect(0, pTop, W, 22);
      // Световой кант сверху и тёмный низ — объём плинтуса.
      ctx.fillStyle = `rgba(255,244,220,${(0.30 * (1 - night * 0.5)).toFixed(3)})`;
      ctx.fillRect(0, pTop, W, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(0, floorY - 3, W, 3);
      // Золотая нитка — цвет замка.
      ctx.fillStyle = lerpColor(interior.trimColor || '#b88a54', '#6b5a78', night * 0.55);
      ctx.fillRect(0, floorY - 9, W, 3.5);
      // Опорные «пяты» плинтуса под пилонами.
      const pylonXs = interior.id === 'castle_hall' ? [300, 640, 980] : [320, 640, 960];
      for (const x of pylonXs) {
        ctx.fillStyle = lerpColor('#6f6a76', '#241f33', night * 0.5);
        ctx.fillRect(x - 36, pTop - 8, 72, 30);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x - 36, pTop - 8, 72, 3);
        ctx.fillStyle = lerpColor(interior.trimColor || '#b88a54', '#6b5a78', night * 0.55);
        ctx.fillRect(x - 36, pTop + 12, 72, 3);
      }
    } else {
      ctx.fillStyle = lerpColor(interior.trimColor, '#332c4d', night * 0.5);
      ctx.fillRect(0, floorY - 12, W, 16);
    }

    // 6. Глубокий 2.5D-пол комнаты (от floorY до bBot, бесшовно в портрете!).
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, Math.max(760, bBot));
    floorGrad.addColorStop(0, lerpColor(interior.floorTop, '#514459', night * 0.42));
    floorGrad.addColorStop(1, lerpColor(interior.floorBot, '#382f42', night * 0.45));
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, bBot - floorY);

    // Детали пола (каменные плиты + ковровая дорожка в замке; прочее — как было).
    this._drawFloorDetails(ctx, interior, floorY, bBot, night, pal, viewport);

    // 7. Двери: в замке — все двери комнаты (выход/соседняя комната/лестница), в домиках — одна выходная.
    if (interior.castle) this._drawCastleDoors(ctx, interior, night, elapsed);
    else this._drawExitDoor(ctx, interior, night, elapsed);

    // 8. Платформы внутри комнаты (диванчики, прилавок, горки сена, полки, подиум).
    for (const plat of interior.platforms) {
      const py = plat.z - plat.alt;
      this._drawInteriorPlatform(ctx, plat, py, night);
    }

    // 9. Живые интерактивные предметы и зверьки!
    // Верх стены фиксирован в мировых координатах (не зависит от viewport/зума):
    // у домиков — INTERIOR_CEIL_Y, у замка — своя высота для подвесов props.
    const ceilY = interior.castle ? 50 : INTERIOR_CEIL_Y;
    for (const prop of interior.props) {
      const pulse = this.propPulse.get(prop.id) || 0;
      this._drawProp(ctx, prop, pulse, elapsed, night, ceilY);
    }

    // 10. Уютное тёплое вечернее свечение лампы вверху по центру!
    if (night > 0.1) {
      const g = ctx.createRadialGradient(640, 260, 40, 640, 380, 680);
      g.addColorStop(0, `rgba(255, 226, 150, ${(night * 0.24).toFixed(3)})`);
      g.addColorStop(1, `rgba(28, 22, 58, ${(night * 0.22).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, bTop, W, bBot - bTop);
    }

    ctx.restore();
  }

  _drawWindowSky(ctx, cx, cy, r, pal, night, elapsed, frameColor) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    g.addColorStop(0, pal.skyTop);
    g.addColorStop(0.65, pal.skyMid);
    g.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Маленькое облачко днём или звёздочки ночью!
    if (night > 0.35) {
      ctx.fillStyle = `rgba(255, 252, 224, ${(night * 0.9).toFixed(2)})`;
      for (const [sx, sy, sr] of [[-r * 0.35, -r * 0.3, 2.8], [r * 0.28, -r * 0.42, 3.4], [0, -r * 0.05, 2.4]]) {
        const tw = 0.7 + 0.3 * Math.sin(elapsed * 3 + sx);
        ctx.beginPath();
        ctx.arc(cx + sx, cy + sy, sr * tw, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.22, cy - r * 0.1, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + r * 0.08, cy - r * 0.16, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Зелёная полоска сада внизу окна.
    ctx.fillStyle = pal.hillMid;
    ctx.fillRect(cx - r, cy + r * 0.42, r * 2, r);
    ctx.restore();

    // Рама и переплёт.
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  _drawFluttershyWalls(ctx, floorY, pal, night, elapsed, bTop) {
    // Потолочный свод из дерева и зелёного плюща: низ потолка фиксирован (INTERIOR_CEIL_Y).
    const ceilY = INTERIOR_CEIL_Y;
    const topY = -1000;
    ctx.fillStyle = lerpColor('#63b848', '#265232', night * 0.55);
    ctx.fillRect(0, topY, 1280, Math.max(0, ceilY - topY));
    ctx.fillStyle = lerpColor('#7a502c', '#362726', night * 0.55);
    for (let x = 30; x <= 1250; x += 64) {
      ctx.beginPath();
      ctx.arc(x, ceilY, 36 + (x % 3) * 6, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    // Розовые и жёлтые цветочки на гирлянде плюща!
    for (let x = 62; x <= 1220; x += 128) {
      ctx.fillStyle = x % 256 === 62 ? '#ff9ec9' : '#fff07a';
      ctx.beginPath();
      ctx.arc(x, ceilY + 20, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Деревянные балки-колонны.
    ctx.fillStyle = lerpColor('#a87444', '#4d372c', night * 0.5);
    for (const bx of [320, 690, 930]) {
      ctx.fillRect(bx, ceilY - 4, 22, floorY - ceilY + 4);
    }
    // Два круглых окна с видом на лес и персиковыми занавесками!
    this._drawWindowSky(ctx, 515, 290, 68, pal, night, elapsed, '#8f5e32');
    this._drawWindowSky(ctx, 825, 290, 58, pal, night, elapsed, '#8f5e32');
    // Занавески на левом окне.
    ctx.fillStyle = lerpColor('#ffb8d2', '#7d4d6b', night * 0.5);
    ctx.beginPath();
    ctx.moveTo(438, 214); ctx.quadraticCurveTo(476, 260, 444, 366); ctx.lineTo(432, 366); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(592, 214); ctx.quadraticCurveTo(554, 260, 586, 366); ctx.lineTo(598, 366); ctx.closePath(); ctx.fill();
    // Занавески на правом окне (единообразие).
    ctx.beginPath();
    ctx.moveTo(748, 214); ctx.quadraticCurveTo(786, 260, 754, 366); ctx.lineTo(742, 366); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(902, 214); ctx.quadraticCurveTo(864, 260, 896, 366); ctx.lineTo(908, 366); ctx.closePath(); ctx.fill();
    // Картинка с бабочкой.
    ctx.fillStyle = '#fffef2';
    ctx.strokeStyle = '#9e6b3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(1040, 195, 76, 62, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ec9';
    ctx.beginPath(); ctx.arc(1070, 226, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1086, 226, 10, 0, Math.PI * 2); ctx.fill();
  }

  _drawBarnWalls(ctx, floorY, pal, night, elapsed, bTop) {
    // Потолочные деревянные стропила и вертикальные доски! Низ потолка фиксирован.
    const ceilY = INTERIOR_CEIL_Y;
    ctx.strokeStyle = lerpColor('#b0753c', '#523929', night * 0.5);
    ctx.lineWidth = 2.4;
    for (let x = 48; x < 1240; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, ceilY - 4); ctx.lineTo(x, floorY); ctx.stroke();
    }
    ctx.fillStyle = lerpColor('#8c4f24', '#38221d', night * 0.55);
    ctx.fillRect(0, bTop, 1280, Math.max(0, ceilY - bTop));
    // Диагональные балки-укосины.
    ctx.strokeStyle = lerpColor('#7a451e', '#331e18', night * 0.55);
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(40, ceilY + 170); ctx.lineTo(220, ceilY);
    ctx.moveTo(1240, ceilY + 170); ctx.lineTo(1060, ceilY);
    ctx.stroke();
    // Большое круглое окно сеновала вверху и два окошка по бокам!
    this._drawWindowSky(ctx, 640, 248, 76, pal, night, elapsed, '#fff6e5');
    this._drawWindowSky(ctx, 295, 275, 52, pal, night, elapsed, '#fff6e5');
    this._drawWindowSky(ctx, 985, 255, 52, pal, night, elapsed, '#fff6e5');
  }

  _drawSugarcubeWalls(ctx, floorY, pal, night, elapsed, bTop) {
    const ceilY = INTERIOR_CEIL_Y;
    // Нежные полосатые обои пекарни!
    ctx.fillStyle = lerpColor('#ffd1e8', '#5e4666', night * 0.48);
    for (let x = 0; x < 1280; x += 64) {
      ctx.fillRect(x, ceilY - 8, 32, floorY - ceilY + 8);
    }
    // Розовый потолок-глазурь с разноцветной посыпкой!
    ctx.fillStyle = lerpColor('#ff7ec0', '#693459', night * 0.55);
    ctx.fillRect(0, bTop, 1280, Math.max(0, ceilY - bTop));
    const spCols = ['#fff066', '#7de8e8', '#ffffff', '#b388ff', '#ff5c8d'];
    ctx.lineWidth = 4.2;
    for (let sx = 70; sx < 1220; sx += 110) {
      const sy = ceilY - 38 - ((sx * 7) % 36);
      const ang = ((sx % 5) - 2) * 0.25;
      ctx.strokeStyle = spCols[Math.floor(sx / 110) % spCols.length];
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(ang) * 9, sy - Math.sin(ang) * 9);
      ctx.lineTo(sx + Math.cos(ang) * 9, sy + Math.sin(ang) * 9);
      ctx.stroke();
    }
    ctx.fillStyle = lerpColor('#7de8e8', '#426e7d', night * 0.55);
    for (let x = 24; x < 1280; x += 48) {
      ctx.beginPath(); ctx.arc(x, ceilY, 26, 0, Math.PI); ctx.fill();
    }
    // Праздничная гирлянда из разноцветных флажков!
    const cols = ['#ff5c93', '#ffea47', '#5ec8ff', '#a87dff', '#72e385'];
    const gY = Math.max(ceilY + 42, 48);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, gY); ctx.quadraticCurveTo(640, gY + 64, 1240, gY);
    ctx.stroke();
    for (let i = 0; i < 15; i++) {
      const t = (i + 1) / 16;
      const fx = 40 + t * 1200;
      const fy = gY + Math.sin(t * Math.PI) * 32;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy); ctx.lineTo(fx + 14, fy); ctx.lineTo(fx, fy + 26); ctx.closePath();
      ctx.fill();
    }
    // Вторая верхняя гирлянда для высокого вертикального экрана!
    if (ceilY < 0) {
      const topGY = ceilY + 52;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, topGY); ctx.quadraticCurveTo(640, topGY + 54, 1240, topGY);
      ctx.stroke();
      for (let i = 0; i < 15; i++) {
        const t = (i + 1) / 16;
        const fx = 40 + t * 1200;
        const fy = topGY + Math.sin(t * Math.PI) * 28;
        ctx.fillStyle = cols[(i + 2) % cols.length];
        ctx.beginPath();
        ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 24); ctx.closePath();
        ctx.fill();
      }
    }
    this._drawWindowSky(ctx, 515, 295, 64, pal, night, elapsed, '#ffffff');
    this._drawWindowSky(ctx, 885, 285, 58, pal, night, elapsed, '#ffffff');
  }

  _drawLibraryWalls(ctx, floorY, pal, night, elapsed, bTop) {
    // Сводчатый зелёно-древесный потолок. Низ потолка фиксирован.
    const ceilY = INTERIOR_CEIL_Y;
    ctx.fillStyle = lerpColor('#5c361a', '#261816', night * 0.55);
    ctx.fillRect(0, bTop, 1280, Math.max(0, ceilY - bTop));
    // Уютные встроенные книжные шкафы с разноцветными корешками!
    const bookCols = ['#e05368', '#528be8', '#5ec269', '#f2be42', '#9d6be8', '#f08243', '#49b8b8'];
    const drawShelf = (sx, sy, sw, rows) => {
      ctx.fillStyle = lerpColor('#784822', '#362116', night * 0.55);
      ctx.strokeStyle = '#472810';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, rows * 44 + 12, 10); ctx.fill(); ctx.stroke();
      for (let r = 0; r < rows; r++) {
        const ry = sy + 8 + r * 44;
        ctx.fillStyle = lerpColor('#4f2e15', '#21130e', night * 0.55);
        ctx.fillRect(sx + 8, ry, sw - 16, 36);
        let bx = sx + 12;
        let idx = r * 7 + Math.floor(sx / 40);
        while (bx < sx + sw - 22) {
          const bw = 11 + (idx % 4) * 3;
          const bh = 26 + (idx % 3) * 4;
          ctx.fillStyle = lerpColor(bookCols[idx % bookCols.length], '#434663', night * 0.45);
          ctx.fillRect(bx, ry + 36 - bh, bw - 2, bh);
          bx += bw;
          idx++;
        }
      }
    };
    drawShelf(305, 195, 185, 5);
    drawShelf(650, 185, 175, 4);
    drawShelf(1015, 195, 165, 3);
    this._drawWindowSky(ctx, 570, 290, 56, pal, night, elapsed, '#5c361a');
    this._drawWindowSky(ctx, 920, 262, 62, pal, night, elapsed, '#5c361a');
  }

  _drawBoutiqueWalls(ctx, floorY, pal, night, elapsed, bTop) {
    // Полосатый роял-купол «Карусель» сверху! Низ купола фиксирован.
    const ceilY = INTERIOR_CEIL_Y;
    const cols = ['#ff9ed2', '#ffffff', '#b388eb', '#ffffff'];
    const ceilH = Math.max(0, ceilY - bTop);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = lerpColor(cols[i % cols.length], '#483b66', night * 0.5);
      ctx.fillRect(i * 80, bTop, 80, ceilH);
    }
    ctx.fillStyle = '#ffd966';
    ctx.fillRect(0, ceilY - 4, 1280, 8);
    // Симметричные золотые настенные рамки и хрустальная люстра!
    ctx.strokeStyle = '#e6bd4e';
    ctx.lineWidth = 3;
    ctx.strokeRect(320, 185, 220, 220);
    ctx.strokeRect(740, 185, 220, 220);
    // Люстра по центру.
    ctx.strokeStyle = '#ffd966';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(640, ceilY); ctx.lineTo(640, 188); ctx.stroke();
    ctx.fillStyle = lerpColor('#b8f2ff', '#ffe999', Math.min(1, 0.4 + night));
    ctx.beginPath(); ctx.ellipse(640, 198, 52, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Два симметричных круглых окна строго по центру золотых рамок!
    this._drawWindowSky(ctx, 430, 295, 62, pal, night, elapsed, '#e6bd4e');
    this._drawWindowSky(ctx, 850, 295, 62, pal, night, elapsed, '#e6bd4e');
  }

  _drawCloudominiumWalls(ctx, floorY, pal, night, elapsed, bTop) {
    const ceilY = INTERIOR_CEIL_Y;
    // Голубой небесный потолок-свод с облачной каймой! Низ свода фиксирован.
    ctx.fillStyle = lerpColor('#9ee2ff', '#2c486e', night * 0.58);
    ctx.fillRect(0, bTop, 1280, Math.max(0, ceilY - bTop));
    ctx.fillStyle = lerpColor('#ffffff', '#7591b8', night * 0.45);
    for (let cx = 24; cx < 1280; cx += 56) {
      ctx.beginPath(); ctx.arc(cx, ceilY, 32, 0, Math.PI * 2); ctx.fill();
    }
    // Античные бело-голубые колонны с ионическими капителями!
    for (const cx of [315, 640, 965, 1210]) {
      ctx.fillStyle = lerpColor('#ffffff', '#8da8cc', night * 0.42);
      ctx.strokeStyle = '#7ecae8';
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 18, ceilY, 36, floorY - ceilY);
      ctx.strokeRect(cx - 18, ceilY, 36, floorY - ceilY);
      ctx.fillStyle = lerpColor('#d9f4ff', '#627ea3', night * 0.42);
      ctx.beginPath(); ctx.roundRect(cx - 26, ceilY + 4, 52, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillRect(cx - 24, floorY - 18, 48, 18);
      ctx.strokeRect(cx - 24, floorY - 18, 48, 18);
    }
    // Два больших круглых небесных окна с видом на текущее время суток!
    this._drawWindowSky(ctx, 478, 295, 68, pal, night, elapsed, '#72c5e8');
    this._drawWindowSky(ctx, 802, 295, 68, pal, night, elapsed, '#72c5e8');

    // Радужная арка-лента над центром комнаты!
    const cols = ['#ff595e', '#ff924c', '#ffca3a', '#52e06b', '#4cc9f0', '#9b5de5'];
    cols.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(640, 320, 142 - i * 6.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    });

    // Герб Радуги Дэш (облачко + золотая молния) на стене!
    ctx.save();
    ctx.translate(1088, 290);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#7ecae8';
    ctx.lineWidth = 2.5;
    for (const [bx, by, br] of [[-18, 6, 16], [0, -2, 20], [18, 6, 16]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffdf38';
    ctx.strokeStyle = '#c48400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 2); ctx.lineTo(-10, 26); ctx.lineTo(0, 26); ctx.lineTo(-8, 52);
    ctx.lineTo(14, 20); ctx.lineTo(4, 20); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  _drawCanterlotPalaceWalls(ctx, floorY, pal, night, elapsed, bTop) {
    const ceilY = INTERIOR_CEIL_Y;
    const rose = lerpColor('#d992bf', '#684868', night * .48);
    const gold = lerpColor('#e5bd68', '#806146', night * .42);
    // A vaulted, pearl-pink royal salon with gold ribs and a crown-like ceiling band.
    // Ceiling above ceilY, wall from ceilY to the floor line: both fixed in world coordinates.
    ctx.fillStyle = lerpColor('#ead4eb', '#51435f', night * .45);
    ctx.fillRect(0, bTop, 1280, Math.max(0, ceilY - bTop));
    ctx.fillStyle = lerpColor('#f8e6f3', '#554662', night * .46);
    ctx.fillRect(0, ceilY, 1280, floorY - ceilY);
    ctx.fillStyle = lerpColor('#ead4eb', '#51435f', night * .45);
    ctx.beginPath(); ctx.moveTo(0, ceilY + 38); ctx.quadraticCurveTo(640, ceilY - 74, 1280, ceilY + 38);
    ctx.lineTo(1280, ceilY + 62); ctx.quadraticCurveTo(640, ceilY - 48, 0, ceilY + 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, ceilY + 56); ctx.quadraticCurveTo(640, ceilY - 54, 1280, ceilY + 56); ctx.stroke();
    for (const x of [70, 210, 1070, 1210]) {
      ctx.fillStyle = lerpColor('#fff7fb', '#6a536d', night * .42); ctx.strokeStyle = gold; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x - 14, ceilY + 50, 28, floorY - ceilY - 50, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rose; ctx.beginPath(); ctx.arc(x, ceilY + 57, 10, 0, Math.PI * 2); ctx.fill();
    }
    // Tall stained-glass lancet windows with a rose heart and crystal rays.
    for (const cx of [365, 915]) {
      ctx.fillStyle = lerpColor('#fff7ff', '#503d66', night * .5); ctx.strokeStyle = gold; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 82, 365); ctx.lineTo(cx - 82, 230); ctx.quadraticCurveTo(cx, 130, cx + 82, 230); ctx.lineTo(cx + 82, 365); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 74, 356); ctx.lineTo(cx - 74, 232); ctx.quadraticCurveTo(cx, 147, cx + 74, 232); ctx.lineTo(cx + 74, 356); ctx.closePath(); ctx.clip();
      ctx.fillStyle = lerpColor('#f8d5eb', '#483b60', night * .42); ctx.fillRect(cx - 75, 155, 150, 205);
      ctx.fillStyle = lerpColor('#c4e8ee', '#445c76', night * .36); ctx.beginPath(); ctx.moveTo(cx - 75, 320); ctx.lineTo(cx, 220); ctx.lineTo(cx + 75, 320); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, 160); ctx.lineTo(cx, 360); ctx.moveTo(cx - 75, 295); ctx.lineTo(cx + 75, 295); ctx.moveTo(cx - 60, 230); ctx.lineTo(cx + 60, 340); ctx.moveTo(cx + 60, 230); ctx.lineTo(cx - 60, 340); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#fff2bd'; ctx.beginPath(); ctx.moveTo(cx, 242); ctx.bezierCurveTo(cx - 24, 218, cx - 34, 252, cx, 274); ctx.bezierCurveTo(cx + 34, 252, cx + 24, 218, cx, 242); ctx.fill();
      ctx.strokeStyle = lerpColor('#c88fb2', '#58476a', night * .4); ctx.lineWidth = 2;
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + side * 89, 205); ctx.quadraticCurveTo(cx + side * 116, 245, cx + side * 94, 334); ctx.lineTo(cx + side * 82, 334); ctx.closePath(); ctx.fillStyle = lerpColor('#e8a9cb', '#6a4a6f', night * .45); ctx.fill(); ctx.stroke(); }
    }
    // Wedding portraits, small fleur-de-lis rosettes and a central chandelier.
    for (const [x,y] of [[160,250],[1120,250]]) {
      ctx.fillStyle = lerpColor('#fffaf4', '#574963', night * .45); ctx.strokeStyle = gold; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(x - 39, y - 48, 78, 96, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = x < 500 ? '#f2b5d2' : '#b8d6ed'; ctx.beginPath(); ctx.ellipse(x, y - 8, 19, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = x < 500 ? '#622b68' : '#294b75'; ctx.beginPath(); ctx.arc(x, y - 30, 19, Math.PI, Math.PI * 2); ctx.fill();
      drawInteriorSparkle(ctx, x + 26, y - 34, 5, '#fff1af');
    }
    ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(640, ceilY); ctx.lineTo(640, 195); ctx.stroke();
    ctx.fillStyle = lerpColor('#fff1be', '#d19acb', night * .4); ctx.strokeStyle = gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(640, 205, 30 + Math.sin(elapsed * 2) * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const dx of [-70, -38, 38, 70]) { ctx.beginPath(); ctx.moveTo(640, 205); ctx.lineTo(640 + dx, 234); ctx.stroke(); ctx.beginPath(); ctx.arc(640 + dx, 238, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    for (const x of [300, 500, 780, 980]) drawInteriorSparkle(ctx, x, 430 + Math.sin(elapsed * 1.7 + x) * 2, 5.5, '#fff0ab');
  }

  // ---------------------------------------------------------------------------
  // Замок: готические витражи (только окна). Геометрия окна — одна на кэш и небо.
  // ---------------------------------------------------------------------------

  /** Динамическая часть окна: небо/светило/звёзды/холмы по времени суток Понивилля. */
  _drawCastleWindowSky(ctx, cx, pal, night, elapsed) {
    const topY = CASTLE_WIN.topY;
    const hw = CASTLE_WIN.w * 0.5 - 8;
    const apexY = topY + 8;
    const sillY = topY + CASTLE_WIN.h;
    const x0 = cx - hw - 8;
    const x1 = cx + hw + 8;
    ctx.save();
    // Небо рисуем строго внутри проёма стекла: углы арки остаются камнем кэша.
    castleArchPath(ctx, cx - hw, cx + hw, topY + 56, apexY, sillY);
    ctx.clip();
    const g = ctx.createLinearGradient(0, apexY, 0, sillY);
    g.addColorStop(0, pal.skyTop);
    g.addColorStop(0.55, pal.skyMid);
    g.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(x0, apexY - 10, x1 - x0, sillY - apexY + 12);

    // Светило: днём солнце, ночью луна с ореолом.
    const orbX = cx - 6;
    const orbY = apexY + 92;
    const isNight = night > 0.42;
    const halo = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 34);
    if (isNight) {
      halo.addColorStop(0, 'rgba(255, 248, 214, 0.7)');
      halo.addColorStop(1, 'rgba(255, 248, 214, 0)');
    } else {
      halo.addColorStop(0, 'rgba(255, 240, 170, 0.7)');
      halo.addColorStop(1, 'rgba(255, 240, 170, 0)');
    }
    ctx.fillStyle = halo;
    ctx.fillRect(orbX - 34, orbY - 34, 68, 68);
    if (isNight) {
      ctx.fillStyle = '#fbf6e0';
      ctx.beginPath(); ctx.arc(orbX, orbY, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(190, 184, 160, 0.8)';
      ctx.beginPath();
      ctx.arc(orbX - 4, orbY - 3, 2.6, 0, Math.PI * 2);
      ctx.arc(orbX + 4, orbY + 3, 2, 0, Math.PI * 2);
      ctx.arc(orbX + 2, orbY - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Мерцающие звёзды.
      ctx.fillStyle = '#fff6c8';
      for (const [sx, sy, sr] of [[-20, 24, 2.1], [14, 36, 1.7], [-6, 54, 2.3], [22, 16, 1.5], [-24, 48, 1.4], [-12, 16, 1.3]]) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(elapsed * 2.6 + sx * 0.7);
        ctx.beginPath(); ctx.arc(cx + sx, apexY + sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = lerpColor('#fff4b8', '#ffb44d', Math.min(1, night * 1.8));
      ctx.beginPath(); ctx.arc(orbX, orbY, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      const cloud = (ox, oy, s) => {
        ctx.beginPath();
        ctx.arc(cx + ox, apexY + oy, 7 * s, 0, Math.PI * 2);
        ctx.arc(cx + ox + 9 * s, apexY + oy + 2, 8.5 * s, 0, Math.PI * 2);
        ctx.arc(cx + ox + 19 * s, apexY + oy + 1, 6 * s, 0, Math.PI * 2);
        ctx.fill();
      };
      cloud(-26, 44, 1);
      cloud(2, 72 + Math.sin(elapsed * 0.5) * 1.5, 0.8);
    }

    // Холмы и дальние башни Кантерлота внизу окна.
    ctx.fillStyle = lerpColor(pal.hillMid || '#7fbf5a', '#26364a', night * 0.6);
    ctx.beginPath();
    ctx.moveTo(x0, sillY + 2);
    ctx.quadraticCurveTo(cx - 12, sillY - 42, x1, sillY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lerpColor('#6a94b8', '#22304a', night * 0.6);
    ctx.beginPath();
    ctx.moveTo(cx + 8, sillY + 2); ctx.lineTo(cx + 8, sillY - 44);
    ctx.lineTo(cx + 12, sillY - 52); ctx.lineTo(cx + 16, sillY - 44); ctx.lineTo(cx + 16, sillY - 38);
    ctx.lineTo(cx + 21, sillY - 38); ctx.lineTo(cx + 21, sillY - 62); ctx.lineTo(cx + 25, sillY - 72);
    ctx.lineTo(cx + 29, sillY - 62); ctx.lineTo(cx + 29, sillY - 32); ctx.lineTo(cx + 34, sillY - 32);
    ctx.lineTo(cx + 34, sillY - 44); ctx.lineTo(cx + 37, sillY - 50); ctx.lineTo(cx + 40, sillY - 44);
    ctx.lineTo(cx + 40, sillY - 24); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Кэш статичной части окна (наличник, витраж, переплёт). Map ограничен 16 записями. */
  _getCastleWindowCache(room, wx, night, ps) {
    if (!this._castleWinCache) this._castleWinCache = new Map();
    const nb = Math.round(night * 20);
    const key = `${room.id}|${wx}|${nb}|${ps}`;
    const cached = this._castleWinCache.get(key);
    if (cached) return cached;
    const R = CASTLE_WIN_RECT;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(R.w * ps));
    canvas.height = Math.max(1, Math.round(R.h * ps));
    const c = canvas.getContext('2d');
    const ox0 = wx + R.dx;
    const oy0 = CASTLE_WIN.topY + R.dy;
    c.setTransform(ps, 0, 0, ps, -ox0 * ps, -oy0 * ps);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    this._drawCastleWindowStatic(c, wx, nb / 20);
    const entry = { canvas, x: ox0, y: oy0, w: R.w, h: R.h };
    if (this._castleWinCache.size >= 16) {
      const oldest = this._castleWinCache.keys().next().value;
      if (oldest !== undefined) this._castleWinCache.delete(oldest);
    }
    this._castleWinCache.set(key, entry);
    return entry;
  }

  /** Статичная часть окна: каменный наличник, витражная кайма, роза, импост, подоконник. */
  _drawCastleWindowStatic(c, cx, night) {
    const topY = CASTLE_WIN.topY;
    const w = CASTLE_WIN.w;
    const h = CASTLE_WIN.h;
    const hw = w * 0.5;
    const ox = hw + 10;
    const oA = topY - 6;
    const oS = topY + 58;
    const oSill = topY + h + 12;
    const gx = hw - 8;
    const gA = topY + 8;
    const gS = topY + 56;
    const gSill = topY + h;
    const N = (col, k = 0.45) => lerpColor(col, '#3a3556', night * k);
    const NJ = (col) => N(col, 0.22);
    const gold = N('#e6bb56', 0.3);

    // 1. Каменный наличник с тенью на стене.
    c.save();
    c.shadowColor = 'rgba(30, 24, 50, 0.35)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 4;
    castleArchPath(c, cx - ox, cx + ox, oS, oA, oSill);
    const fg = c.createLinearGradient(cx - ox, 0, cx + ox, 0);
    fg.addColorStop(0, N('#8d867c'));
    fg.addColorStop(0.28, N('#dad3c4'));
    fg.addColorStop(0.62, N('#b3ab9c'));
    fg.addColorStop(1, N('#7a746d'));
    c.fillStyle = fg;
    c.fill();
    c.restore();
    c.strokeStyle = N('#3d3944');
    c.lineWidth = 3;
    castleArchPath(c, cx - ox, cx + ox, oS, oA, oSill);
    c.stroke();
    // Золотой кант по наличнику.
    c.strokeStyle = colorAlpha(gold, 0.9);
    c.lineWidth = 2;
    castleArchPath(c, cx - ox + 6, cx + ox - 6, oS, oA + 6, oSill - 3);
    c.stroke();
    // Глубокий откос проёма.
    castleArchPath(c, cx - gx, cx + gx, gS, gA, gSill);
    c.strokeStyle = N('#5c5752');
    c.lineWidth = 24;
    c.stroke();
    c.strokeStyle = N('#8f887e');
    c.lineWidth = 8;
    c.stroke();

    // 2. Вырезаем проём под динамическое небо (прозрачная дырка в кэше окна).
    c.save();
    c.globalCompositeOperation = 'destination-out';
    castleArchPath(c, cx - gx, cx + gx, gS, gA, gSill);
    c.fillStyle = '#000';
    c.fill();
    c.restore();

    // 3. Витраж: всё непрозрачное рисуется поверх выреза.
    c.save();
    castleArchPath(c, cx - gx, cx + gx, gS, gA, gSill);
    c.clip();
    const jewel = ['#a52439', '#b8862c', '#2c5aa0', '#2b7f57', '#6a3fa0', '#b8862c'];
    // Синяя кайма по краю проёма (включая арку).
    castleArchPath(c, cx - gx, cx + gx, gS, gA, gSill);
    c.strokeStyle = NJ('#34447f');
    c.lineWidth = 26;
    c.stroke();
    // Цветные стёкла в боковых полосах каймы.
    let ji = 0;
    for (let y = gS + 8; y < gSill - 24; y += 24) {
      c.fillStyle = NJ(jewel[ji % jewel.length]);
      c.fillRect(cx - gx, y, 12, 22);
      c.fillStyle = NJ(jewel[(ji + 2) % jewel.length]);
      c.fillRect(cx + gx - 12, y, 12, 22);
      ji++;
    }
    // Свинцовые перемычки каймы.
    c.strokeStyle = NJ('#15141d');
    c.lineWidth = 2.2;
    for (let y = gS + 8 + 24; y < gSill - 24; y += 24) {
      c.beginPath();
      c.moveTo(cx - gx, y); c.lineTo(cx - gx + 12, y);
      c.moveTo(cx + gx - 12, y); c.lineTo(cx + gx, y);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(cx - gx + 12, gS - 26); c.lineTo(cx - gx + 12, gSill - 24);
    c.moveTo(cx + gx - 12, gS - 26); c.lineTo(cx + gx - 12, gSill - 24);
    c.stroke();
    // Нижний цоколь витража.
    const baseY = gSill - 22;
    const segW = (2 * gx) / 6;
    for (let i = 0; i < 6; i++) {
      c.fillStyle = NJ(jewel[(i + 1) % jewel.length]);
      c.fillRect(cx - gx + i * segW, baseY, segW, 22);
    }
    c.strokeStyle = NJ('#15141d');
    c.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      const px = cx - gx + i * segW;
      c.beginPath(); c.moveTo(px, baseY); c.lineTo(px, gSill); c.stroke();
    }
    c.beginPath(); c.moveTo(cx - gx, baseY); c.lineTo(cx + gx, baseY); c.stroke();
    // Ромбовая свинцовая решётка в светлых стёклах (под розой).
    const roseY = gA + 46;
    const roseR = 23;
    const latTop = roseY + roseR + 10;
    const latBot = baseY;
    c.save();
    c.beginPath();
    c.rect(cx - gx + 12, latTop, 2 * gx - 24, latBot - latTop);
    c.clip();
    c.strokeStyle = colorAlpha(NJ('#15141d'), 0.55);
    c.lineWidth = 1.8;
    for (let k = -10; k <= 10; k++) {
      const d = k * 26;
      c.beginPath();
      c.moveTo(cx - gx + 12 + d, latTop);
      c.lineTo(cx - gx + 12 + d + (latBot - latTop), latBot);
      c.stroke();
      c.beginPath();
      c.moveTo(cx - gx + 12 + d, latTop);
      c.lineTo(cx - gx + 12 + d - (latBot - latTop), latBot);
      c.stroke();
    }
    c.restore();
    // Импост: центральная стойка и перекладина.
    c.fillStyle = N('#3a3740');
    c.fillRect(cx - 5.5, roseY + roseR - 2, 11, baseY - (roseY + roseR - 2));
    c.fillStyle = N('#c4bcae');
    c.fillRect(cx - 3.5, roseY + roseR - 1, 7, baseY - (roseY + roseR - 1) - 2);
    const ty = gS + 88;
    c.fillStyle = N('#3a3740');
    c.fillRect(cx - gx + 10, ty - 4.5, 2 * gx - 20, 9);
    c.fillStyle = N('#c4bcae');
    c.fillRect(cx - gx + 11, ty - 2.8, 2 * gx - 22, 5.6);
    // Готическая роза в вершине арки.
    c.fillStyle = N('#15141d');
    c.beginPath(); c.arc(cx, roseY, roseR + 3.5, 0, Math.PI * 2); c.fill();
    for (let p = 0; p < 8; p++) {
      const a0 = (p * Math.PI) / 4 + 0.2;
      const a1 = a0 + Math.PI / 4 - 0.07;
      c.fillStyle = NJ(['#a52439', '#b8862c', '#2c5aa0', '#2b7f57'][p % 4]);
      c.beginPath();
      c.moveTo(cx, roseY);
      c.arc(cx, roseY, roseR, a0, a1);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = colorAlpha(NJ('#15141d'), 0.9);
    c.lineWidth = 1.6;
    for (let p = 0; p < 8; p++) {
      const a = (p * Math.PI) / 4 + 0.2;
      c.beginPath();
      c.moveTo(cx, roseY);
      c.lineTo(cx + Math.cos(a) * roseR, roseY + Math.sin(a) * roseR);
      c.stroke();
    }
    c.fillStyle = gold;
    c.strokeStyle = NJ('#15141d');
    c.lineWidth = 2.2;
    c.beginPath(); c.arc(cx, roseY, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
    // Блики: только по нарисованным стёклам и переплёту, не по небу.
    c.globalCompositeOperation = 'source-atop';
    const hl = c.createLinearGradient(cx - gx, gA, cx + gx, gSill);
    hl.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    hl.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
    hl.addColorStop(0.68, 'rgba(255, 255, 255, 0)');
    hl.addColorStop(1, 'rgba(255, 255, 255, 0.13)');
    c.fillStyle = hl;
    c.fillRect(cx - gx, gA - 30, 2 * gx, gSill - gA + 34);
    c.restore();

    // 4. Подоконник и замковый камень.
    c.fillStyle = N('#c9c1b2');
    c.strokeStyle = N('#3d3944');
    c.lineWidth = 2.6;
    c.beginPath(); c.roundRect(cx - ox - 8, gSill, ox * 2 + 16, 15, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255, 250, 238, 0.35)';
    c.fillRect(cx - ox - 6, gSill + 2.5, ox * 2 + 12, 3);
    const sg = c.createLinearGradient(0, gSill + 15, 0, gSill + 34);
    sg.addColorStop(0, 'rgba(40, 30, 60, 0.34)');
    sg.addColorStop(1, 'rgba(40, 30, 60, 0)');
    c.fillStyle = sg;
    c.fillRect(cx - ox - 2, gSill + 15, ox * 2 + 4, 19);
    c.fillStyle = N('#d0c8b8');
    c.strokeStyle = N('#3d3944');
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(cx - 9, oA + 3); c.lineTo(cx - 6, oA - 10); c.lineTo(cx + 6, oA - 10); c.lineTo(cx + 9, oA + 3);
    c.closePath(); c.fill(); c.stroke();
  }

  /** Окно замка: динамическое небо + кэш статичной части + мягкое ночное свечение. */
  _drawCastleWindow(ctx, room, cx, night, viewport) {
    const ws = viewport.worldScale * viewport.dpr;
    const ps = ws >= 1.5 ? 2 : ws >= 1.05 ? 1.5 : 1;
    const entry = this._getCastleWindowCache(room, cx, night, ps);
    ctx.drawImage(entry.canvas, entry.x, entry.y, entry.w, entry.h);
    if (night > 0.25) {
      const gx = cx;
      const gy = CASTLE_WIN.topY + 96;
      const gr = ctx.createRadialGradient(gx, gy, 34, gx, gy, 150);
      gr.addColorStop(0, `rgba(255, 238, 176, ${(night * 0.16).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(255, 238, 176, 0)');
      ctx.fillStyle = gr;
      ctx.fillRect(gx - 150, gy - 150, 300, 300);
    }
  }

  /** Рисователь комнат замка: кэшированные каменные стены + свод, затем окна/люстра. */
  _drawCastleWalls(ctx, room, floorY, pal, night, elapsed, bTop, viewport) {
    // Замок: фиксированный верх стены/потолок в мировых координатах (не зависит от viewport/зума).
    const ceilY = room.castle ? CASTLE_CEIL_Y : Math.min(128, bTop + 230);
    const y0 = -850;
    const h = floorY - y0;
    const ws = viewport.worldScale * viewport.dpr;
    const ps = ws >= 1.5 ? 2 : ws >= 1.05 ? 1.5 : 1;
    const bucket = nightBucket(night);
    const nb = [0.12, 0.32, 0.62, 0.88][bucket];
    const key = `${room.id}|b${bucket}|z${ps}|y${y0}`;
    let entry = this._castleStaticCache.get(key);
    if (!entry) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(1280 * ps));
      canvas.height = Math.max(1, Math.round(h * ps));
      const c = canvas.getContext('2d');
      c.setTransform(ps, 0, 0, ps, 0, -y0 * ps);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      this._drawCastleWallStatic(c, room, y0, floorY, ceilY, nb);
      entry = { canvas, x: 0, y: y0, w: 1280, h };
      if (this._castleStaticCache.size >= 8) {
        const first = this._castleStaticCache.keys().next().value;
        this._castleStaticCache.delete(first);
      }
      this._castleStaticCache.set(key, entry);
    }
    ctx.drawImage(entry.canvas, entry.x, entry.y, entry.w, entry.h);

    // Мягкая световая подсветка по времени суток поверх кэша.
    const wash = ctx.createLinearGradient(0, y0, 0, floorY);
    wash.addColorStop(0, colorAlpha(lerpColor(room.ceilingTop || room.wallTop, '#3f3859', nb * 0.5), 0.16));
    wash.addColorStop(1, colorAlpha(lerpColor(room.wallBot, '#433c61', nb * 0.45), 0.12));
    ctx.fillStyle = wash;
    ctx.fillRect(0, y0, 1280, floorY - y0);

    // Факелы: пламя с мерцанием (поверх кэша). Ряды факелов привязаны к линии пола.
    const torchesDyn = Array.isArray(room.torches) ? room.torches : [];
    const wallStart2 = floorY - 440;
    for (const t of torchesDyn) {
      const tx = t.x;
      const ty = wallStart2 + (t.offsetY || 50);
      const flicker = 0.85 + 0.15 * Math.sin(elapsed * 8 + tx * 0.1);
      const flameH = [32, 38, 44, 50][bucket] * flicker;
      const flameW = [20, 24, 28, 32][bucket] * flicker;
      const cupShift = t.side === 'right' ? 6 : -6;
      const flameX = tx + cupShift;
      // Красно-оранжевое пламя.
      const outerG = ctx.createRadialGradient(flameX, ty - 4, 4, flameX, ty - 4, flameW * 1.5);
      outerG.addColorStop(0, `rgba(255, 180, 80, ${0.9})`);
      outerG.addColorStop(0.6, `rgba(255, 100, 40, ${0.7})`);
      outerG.addColorStop(1, 'rgba(220, 60, 30, 0)');
      ctx.fillStyle = outerG;
      ctx.beginPath();
      ctx.moveTo(flameX, ty - 4 - flameH);
      ctx.quadraticCurveTo(flameX - flameW, ty - 4 - flameH * 0.3, flameX - flameW * 0.6, ty - 4);
      ctx.quadraticCurveTo(flameX, ty - 4 + 2, flameX + flameW * 0.6, ty - 4);
      ctx.quadraticCurveTo(flameX + flameW, ty - 4 - flameH * 0.3, flameX, ty - 4 - flameH);
      ctx.closePath();
      ctx.fill();
      // Жёлто-белое ядро.
      const innerG = ctx.createRadialGradient(flameX, ty - 4, 2, flameX, ty - 4, flameW * 0.6);
      innerG.addColorStop(0, `rgba(255, 250, 200, ${0.95})`);
      innerG.addColorStop(0.7, `rgba(255, 220, 120, ${0.8})`);
      innerG.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = innerG;
      ctx.beginPath();
      ctx.moveTo(flameX, ty - 4 - flameH * 0.7);
      ctx.quadraticCurveTo(flameX - flameW * 0.4, ty - 4 - flameH * 0.2, flameX - flameW * 0.25, ty - 4);
      ctx.quadraticCurveTo(flameX, ty - 4 + 1, flameX + flameW * 0.25, ty - 4);
      ctx.quadraticCurveTo(flameX + flameW * 0.4, ty - 4 - flameH * 0.2, flameX, ty - 4 - flameH * 0.7);
      ctx.closePath();
      ctx.fill();
    }

    // Витражные окна (динамическое небо + кэш окна).
    const winXs = Array.isArray(room.windowXs) ? room.windowXs : [420, 735];
    for (const wx of winXs) {
      this._drawCastleWindowSky(ctx, wx, pal, night, elapsed);
      this._drawCastleWindow(ctx, room, wx, night, viewport);
    }

    // Средневековая люстра под сводом: кованая цепь, обруч, свечи с тёплым мерцанием.
    this._drawCastleChandelier(ctx, 640, ceilY, elapsed, night);
    for (const x of [335, 560, 800, 1010]) drawInteriorSparkle(ctx, x, 420 + Math.sin(elapsed * 1.7 + x) * 2, 5, '#fff0ab');
  }

  /** Средневековая кованая люстра: цепь к своду, обруч, свечи в чашах с мерцающим пламенем. */
  _drawCastleChandelier(ctx, cx, ceilY, elapsed, night) {
    const N = (col, k = 0.45) => lerpColor(col, '#2f2a40', night * k);
    const ink = N('#231f1d', 0.35);
    const iron = N('#4b433b', 0.35);
    const ironHi = N('#93897a', 0.35);
    const gold = N('#c9a45a', 0.35);
    const ringY = 172;
    const rx = 62;
    const ry = 16;
    const hubY = 104;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Потолочная розетка у свода.
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(cx, ceilY + 20, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.ellipse(cx, ceilY + 19, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Цепь: чередующиеся звенья (вертикальные/горизонтальные).
    const chainTop = ceilY + 22;
    const linkH = 21;
    const linkStep = 14;
    let li = 0;
    for (let y = chainTop; y < hubY - 6; y += linkStep, li++) {
      const cy = y + linkH * 0.5;
      const long = li % 2 === 0;
      const lrx = long ? 3.6 : 2.2;
      const lry = long ? linkH * 0.5 : linkH * 0.34;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, lrx, lry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = long ? iron : ironHi;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, lrx, lry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Тёплое сияние вокруг люстры (сильнее ночью).
    const glowA = 0.14 + 0.16 * night;
    const glow = ctx.createRadialGradient(cx, ringY - 6, 8, cx, ringY - 6, 150);
    glow.addColorStop(0, `rgba(255, 196, 104, ${glowA.toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(255, 160, 80, ${(glowA * 0.4).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 140, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 150, ringY - 156, 300, 300);

    // Центральный стержень с кованой шишкой и кольцом-обоймой.
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, hubY - 4);
    ctx.lineTo(cx, ringY - ry + 4);
    ctx.stroke();
    ctx.strokeStyle = iron;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx, hubY - 4);
    ctx.lineTo(cx, ringY - ry + 4);
    ctx.stroke();
    ctx.strokeStyle = ironHi;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 1.4, hubY - 2);
    ctx.lineTo(cx - 1.4, ringY - ry);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(cx, hubY + 2, 8.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.ellipse(cx, hubY + 2, 6, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ironHi;
    ctx.beginPath();
    ctx.ellipse(cx - 2, hubY - 1.5, 2.2, 3.4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.fillRect(cx - 5, hubY + 12, 10, 3.4);

    // Кованые спицы-плечики от стержня к обручу.
    for (const s of [-1, 1]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx + s * 5, hubY + 8);
      ctx.quadraticCurveTo(cx + s * 34, hubY + 18, cx + s * rx * 0.92, ringY - 2);
      ctx.stroke();
      ctx.strokeStyle = iron;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx + s * 5, hubY + 8);
      ctx.quadraticCurveTo(cx + s * 34, hubY + 18, cx + s * rx * 0.92, ringY - 2);
      ctx.stroke();
    }

    // Свечи по обручу: задние (выше по эллипсу) — за обручем, передние — перед ним.
    const candles = [];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * (i + 0.5)) / 4;
      candles.push({ x: cx + Math.cos(a) * rx, y: ringY + Math.sin(a) * ry, back: Math.sin(a) < 0, i });
    }
    candles.sort((p, q) => p.y - q.y);
    const drawCandle = (cd) => {
      const { x: px, y: py, i } = cd;
      // Чаша-подсвечник.
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(px - 6.5, py - 2);
      ctx.lineTo(px + 6.5, py - 2);
      ctx.lineTo(px + 4.2, py + 5);
      ctx.lineTo(px - 4.2, py + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = iron;
      ctx.beginPath();
      ctx.moveTo(px - 5, py - 1);
      ctx.lineTo(px + 5, py - 1);
      ctx.lineTo(px + 3.4, py + 3.4);
      ctx.lineTo(px - 3.4, py + 3.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 236, 200, 0.35)';
      ctx.fillRect(px - 5, py - 2, 10, 1.4);
      // Восковая свеча с потёком.
      ctx.fillStyle = N('#f1e2c2', 0.35);
      ctx.beginPath();
      ctx.roundRect(px - 2.8, py - 17, 5.6, 15.4, 1.6);
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 90, 60, 0.35)';
      ctx.fillRect(px + 0.8, py - 16, 1.8, 14);
      ctx.fillStyle = N('#fbf2da', 0.35);
      ctx.beginPath();
      ctx.ellipse(px - 0.4, py - 12.5, 1.4, 3.6, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Фитиль.
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, py - 17);
      ctx.lineTo(px + 0.4, py - 19.4);
      ctx.stroke();
      // Пламя: лёгкое мерцание и покачивание (дёшево, без частиц).
      const fl = 0.86 + 0.14 * Math.sin(elapsed * 9.5 + i * 1.9);
      const sway = Math.sin(elapsed * 6.8 + i * 2.3) * 0.9;
      const fy = py - 20;
      const fh = 13 * fl;
      const fw = 4.2 * (0.9 + 0.1 * fl);
      ctx.fillStyle = 'rgba(255, 150, 60, 0.92)';
      ctx.beginPath();
      ctx.moveTo(px + sway, fy - fh);
      ctx.quadraticCurveTo(px - fw, fy - fh * 0.35, px - fw * 0.62, fy);
      ctx.quadraticCurveTo(px, fy + 1.8, px + fw * 0.62, fy);
      ctx.quadraticCurveTo(px + fw, fy - fh * 0.35, px + sway, fy - fh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 238, 170, 0.95)';
      ctx.beginPath();
      ctx.moveTo(px + sway * 0.6, fy - fh * 0.62);
      ctx.quadraticCurveTo(px - fw * 0.42, fy - fh * 0.2, px - fw * 0.28, fy);
      ctx.quadraticCurveTo(px, fy + 0.8, px + fw * 0.28, fy);
      ctx.quadraticCurveTo(px + fw * 0.42, fy - fh * 0.2, px + sway * 0.6, fy - fh * 0.62);
      ctx.closePath();
      ctx.fill();
      // Маленький тёплый ореол вокруг пламени.
      const hg = ctx.createRadialGradient(px, fy - 5, 1, px, fy - 5, 18);
      hg.addColorStop(0, 'rgba(255, 214, 130, 0.34)');
      hg.addColorStop(1, 'rgba(255, 170, 70, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(px, fy - 5, 18, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const cd of candles) if (cd.back) drawCandle(cd);

    // Кованый обруч (эллипс в лёгкой перспективе) с бликом и заклёпками.
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(cx, ringY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = iron;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.ellipse(cx, ringY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ironHi;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, ringY - 1.4, rx - 1, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const bx = cx + Math.cos(a) * rx;
      const by = ringY + Math.sin(a) * ry;
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(bx, by, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 246, 220, 0.7)';
      ctx.beginPath();
      ctx.arc(bx - 0.6, by - 0.7, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const cd of candles) if (!cd.back) drawCandle(cd);

    // Нижнее навершие-подвеска под обручем.
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, ringY + ry - 2);
    ctx.lineTo(cx, ringY + ry + 20);
    ctx.stroke();
    ctx.strokeStyle = iron;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, ringY + ry - 2);
    ctx.lineTo(cx, ringY + ry + 20);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(cx, ringY + ry + 34);
    ctx.lineTo(cx - 7, ringY + ry + 18);
    ctx.lineTo(cx + 7, ringY + ry + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(cx, ringY + ry + 31);
    ctx.lineTo(cx - 4.4, ringY + ry + 20);
    ctx.lineTo(cx + 4.4, ringY + ry + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 246, 220, 0.45)';
    ctx.beginPath();
    ctx.moveTo(cx - 0.6, ringY + ry + 28);
    ctx.lineTo(cx - 3.4, ringY + ry + 21);
    ctx.lineTo(cx - 1.2, ringY + ry + 21);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Статичная каменная стена + свод для offscreen-кэша. */
  _drawCastleWallStatic(c, room, y0, floorY, ceilY, night) {
    const trim = lerpColor(room.trimColor || '#b88a54', '#2b2440', night * 0.55);
    const gold = lerpColor(room.trimColor || '#b88a54', '#fff1be', night * 0.25);
    const wallTop = lerpColor(room.wallTop, '#564f78', night * 0.45);
    const wallBot = lerpColor(room.wallBot, '#433c61', night * 0.45);
    const ceilTop = lerpColor(room.ceilingTop || room.wallBot, '#3f3859', night * 0.5);
    c.clearRect(0, y0, 1280, floorY - y0 + 100);

    // Фон стены (от самого верха кэша, чтобы не было щели над высокой стеной).
    c.fillStyle = lerpColor(room.wallBot, '#3a3556', night * 0.5);
    c.fillRect(0, y0, 1280, floorY - y0);

    // Свод: глубокий арочный потолок (сокращённая высота).
    const vaultBottom = ceilY + 25;
    const vg = c.createLinearGradient(0, y0, 0, vaultBottom);
    vg.addColorStop(0, ceilTop);
    vg.addColorStop(0.45, lerpColor(ceilTop, wallTop, 0.5));
    vg.addColorStop(1, wallTop);
    c.fillStyle = vg;
    c.fillRect(0, y0, 1280, vaultBottom - y0);

    c.fillStyle = wallTop;
    c.beginPath();
    c.moveTo(0, vaultBottom);
    c.quadraticCurveTo(640, ceilY - 30, 1280, vaultBottom);
    c.lineTo(1280, vaultBottom + 24);
    c.quadraticCurveTo(640, ceilY - 12, 0, vaultBottom + 24);
    c.closePath();
    c.fill();

    // Тень под сводом.
    const shadow = c.createLinearGradient(0, vaultBottom - 8, 0, vaultBottom + 36);
    shadow.addColorStop(0, 'rgba(0,0,0,0.28)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = shadow;
    c.fillRect(0, vaultBottom - 8, 1280, 44);

    // Блик на своде (сверху).
    const shine = c.createLinearGradient(0, y0, 0, vaultBottom);
    shine.addColorStop(0, 'rgba(255,255,255,0.10)');
    shine.addColorStop(0.35, 'rgba(255,255,255,0)');
    c.fillStyle = shine;
    c.fillRect(0, y0, 1280, vaultBottom - y0);

    // Рёбра свода (главная арка).
    c.strokeStyle = trim;
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(0, vaultBottom - 10);
    c.quadraticCurveTo(640, ceilY - 34, 1280, vaultBottom - 10);
    c.stroke();
    c.strokeStyle = gold;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, vaultBottom - 22);
    c.quadraticCurveTo(640, ceilY - 46, 1280, vaultBottom - 22);
    c.stroke();

    // Боковые рёбра (арки) для глубины.
    c.strokeStyle = lerpColor(trim, '#4a3a55', 0.3);
    c.lineWidth = 6;
    for (const [sx, ex, apex] of [[0, 640, ceilY - 20], [640, 1280, ceilY - 20]]) {
      c.beginPath();
      c.moveTo(sx, vaultBottom - 6);
      c.quadraticCurveTo((sx + ex) / 2, apex, ex, vaultBottom - 6);
      c.stroke();
    }

    // Вертикальные рёбра свода.
    c.strokeStyle = lerpColor(room.trimColor || '#b88a54', '#4a3a55', night * 0.4);
    c.lineWidth = 5;
    for (const bx of [190, 430, 750, 960, 1130]) {
      c.beginPath();
      c.moveTo(bx, ceilY - 10);
      c.lineTo(bx, vaultBottom - 18);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx - 2, ceilY - 10);
      c.lineTo(bx - 2, vaultBottom - 18);
      c.stroke();
      c.strokeStyle = lerpColor(room.trimColor || '#b88a54', '#4a3a55', night * 0.4);
      c.lineWidth = 5;
    }

    // Замковый камень.
    const ks = 18;
    c.fillStyle = gold;
    c.beginPath();
    c.moveTo(640, ceilY - 38);
    c.lineTo(640 - ks, ceilY - 10);
    c.lineTo(640 + ks, ceilY - 10);
    c.closePath();
    c.fill();
    c.strokeStyle = trim;
    c.lineWidth = 2.4;
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.moveTo(640, ceilY - 38);
    c.lineTo(640 - ks / 2, ceilY - 24);
    c.lineTo(640 + ks / 2, ceilY - 24);
    c.closePath();
    c.fill();

    // Каменная стена.
    const wallStart = vaultBottom - 6;
    const wallImg = getCastleWallImage();
    if (wallImg && wallImg.complete && wallImg.naturalWidth > 0) {
      const pattern = c.createPattern(wallImg, 'repeat');
      if (pattern) {
        c.fillStyle = pattern;
        c.fillRect(0, wallStart, 1280, floorY - wallStart);
      } else {
        const wg = c.createLinearGradient(0, wallStart, 0, floorY);
        wg.addColorStop(0, wallTop);
        wg.addColorStop(1, wallBot);
        c.fillStyle = wg;
        c.fillRect(0, wallStart, 1280, floorY - wallStart);
      }
      // Лёгкий вертикальный градиент для объёма поверх текстуры.
      c.save();
      c.globalAlpha = 0.22;
      const wg2 = c.createLinearGradient(0, wallStart, 0, floorY);
      wg2.addColorStop(0, wallTop);
      wg2.addColorStop(1, wallBot);
      c.fillStyle = wg2;
      c.fillRect(0, wallStart, 1280, floorY - wallStart);
      c.restore();
    } else {
      const wg = c.createLinearGradient(0, wallStart, 0, floorY);
      wg.addColorStop(0, wallTop);
      wg.addColorStop(1, wallBot);
      c.fillStyle = wg;
      c.fillRect(0, wallStart, 1280, floorY - wallStart);
    }

    // Бордюр под сводом.
    c.fillStyle = trim;
    c.fillRect(0, wallStart - 2, 1280, 14);
    c.fillStyle = gold;
    c.fillRect(0, wallStart + 12, 1280, 4);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, wallStart - 2, 1280, 3);

    // Пилоны/колонны (2-4 на комнату). Высокая стена — шире ствол и база, пропорции сохранены.
    const pylonXs = room.id === 'castle_hall' ? [300, 640, 980] : [320, 640, 960];
    for (const x of pylonXs) {
      // База.
      c.fillStyle = lerpColor(room.wallBot, '#2b2440', night * 0.5);
      c.fillRect(x - 31, floorY - 34, 62, 34);
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fillRect(x - 31, floorY - 34, 62, 4);
      c.fillStyle = 'rgba(0,0,0,0.20)';
      c.fillRect(x - 31, floorY - 4, 62, 4);
      // Ствол.
      const pg = c.createLinearGradient(x - 22, 0, x + 22, 0);
      pg.addColorStop(0, lerpColor(room.wallTop, '#564f78', night * 0.45));
      pg.addColorStop(0.5, lerpColor(room.wallTop, '#ffffff', 0.12));
      pg.addColorStop(1, lerpColor(room.wallTop, '#564f78', night * 0.45));
      c.fillStyle = pg;
      c.fillRect(x - 22, wallStart + 20, 44, floorY - wallStart - 54);
      // Вертикальная грань ствола (объём).
      c.fillStyle = 'rgba(255,255,255,0.10)';
      c.fillRect(x - 15, wallStart + 24, 4, floorY - wallStart - 62);
      // Капитель.
      c.fillStyle = gold;
      c.fillRect(x - 36, wallStart + 8, 72, 15);
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.fillRect(x - 36, wallStart + 8, 72, 4);
      c.fillStyle = trim;
      c.fillRect(x - 30, wallStart + 23, 60, 8);
      // Поддержка свода.
      c.strokeStyle = trim;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, wallStart + 8);
      c.lineTo(x, ceilY - 6);
      c.stroke();
    }

    // Цоколь/плинтус у основания.
    c.fillStyle = lerpColor(room.wallBot, '#2b2440', night * 0.55);
    c.fillRect(0, floorY - 16, 1280, 16);
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fillRect(0, floorY - 16, 1280, 3);
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(0, floorY - 3, 1280, 3);

    // AO: затемнение у пола.
    const aoGrad = c.createLinearGradient(0, wallStart, 0, floorY);
    aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
    c.fillStyle = aoGrad;
    c.fillRect(0, wallStart, 1280, floorY - wallStart);

    // Затемнение в углах.
    for (const [cx, cy] of [[0, wallStart], [1280, wallStart]]) {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, 220);
      g.addColorStop(0, 'rgba(0,0,0,0.20)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(cx - 220, cy - 220, 440, 440);
    }

    // Световые пятна от витражей (цветное/тёплое).
    const winXs = Array.isArray(room.windowXs) ? room.windowXs : [420, 735];
    const spotAlpha = [0.22, 0.18, 0.14, 0.10][nightBucket(night)];
    for (const wx of winXs) {
      const gy = CASTLE_WIN.topY + 96;
      const gr = c.createRadialGradient(wx, gy, 30, wx, gy, 200);
      gr.addColorStop(0, `rgba(255, 220, 140, ${spotAlpha})`);
      gr.addColorStop(0.5, `rgba(255, 200, 100, ${spotAlpha * 0.5})`);
      gr.addColorStop(1, 'rgba(255, 200, 100, 0)');
      c.fillStyle = gr;
      c.fillRect(wx - 200, gy - 200, 400, 400);
    }

    // Факелы (статика: кронштейн, чаша, тёплое пятно).
    const torches = Array.isArray(room.torches) ? room.torches : [];
    const torchAlpha = [0.3, 0.5, 0.7, 0.9][nightBucket(night)];
    for (const t of torches) {
      const tx = t.x;
      const ty = floorY - 440 + (t.offsetY || 50);
      // Пятно света.
      const spotR = 150;
      const gr = c.createRadialGradient(tx, ty, 8, tx, ty, spotR);
      gr.addColorStop(0, `rgba(255, 180, 80, ${torchAlpha * 0.6})`);
      gr.addColorStop(0.5, `rgba(255, 140, 60, ${torchAlpha * 0.3})`);
      gr.addColorStop(1, 'rgba(255, 140, 60, 0)');
      c.fillStyle = gr;
      c.fillRect(tx - spotR, ty - spotR, spotR * 2, spotR * 2);
      // Кронштейн: крепится к колонне (35px от факела), чаша наружу.
      c.fillStyle = lerpColor('#3a3028', '#1a1420', night * 0.5);
      const isRight = t.side === 'right';
      const colX = isRight ? tx - 35 : tx + 35; // позиция колонны/пилона
      const bracketX = isRight ? colX : tx;       // начало кронштейна от колонны к факелу
      c.fillRect(bracketX, ty - 6, 35, 12);
      c.fillRect(colX - 4, ty - 8, 8, 16);     // вертикальная опора на колонне
      // Чаша смещена наружу от колонны.
      const cupShift = isRight ? 6 : -6;
      c.fillStyle = lerpColor('#5a4a3a', '#2b2440', night * 0.5);
      c.beginPath();
      c.moveTo(tx + cupShift - 14, ty - 10);
      c.lineTo(tx + cupShift + 14, ty - 10);
      c.lineTo(tx + cupShift + 10, ty + 12);
      c.lineTo(tx + cupShift - 10, ty + 12);
      c.closePath();
      c.fill();
      c.strokeStyle = lerpColor('#3a3028', '#1a1420', night * 0.5);
      c.lineWidth = 3;
      c.stroke();
      // Огонь в чаше (смещён наружу).
      const flameG = c.createRadialGradient(tx + cupShift, ty - 6, 2, tx + cupShift, ty - 6, 18);
      flameG.addColorStop(0, `rgba(255, 220, 120, ${torchAlpha})`);
      flameG.addColorStop(0.6, `rgba(255, 140, 60, ${torchAlpha * 0.7})`);
      flameG.addColorStop(1, 'rgba(255, 100, 40, 0)');
      c.fillStyle = flameG;
      c.beginPath();
      c.arc(tx + cupShift, ty - 6, 18, 0, Math.PI * 2);
      c.fill();
    }
  }

  _drawCastleFloor(ctx, room, floorY, bBot, night, pal, viewport) {
    // Текстура пола ещё не загрузилась или недоступна — процедурный фолбэк без кэша.
    const floorImg = getCastleFloorImage();
    if (!isCastleTextureReady(floorImg)) {
      this._drawCastleFloorFallback(ctx, room, floorY, bBot, night);
      return;
    }
    // Кэш статики пола + ковровой дорожки в offscreen-canvas.
    const ws = viewport ? (viewport.worldScale * viewport.dpr) : 1;
    const ps = ws >= 1.5 ? 2 : ws >= 1.05 ? 1.5 : 1;
    const bucket = nightBucket(night);
    const sizeKey = viewport ? `${viewport.cssWidth}x${viewport.cssHeight}` : '0x0';
    // Высота полотна пола закрывает весь низ экрана (bBot), но не меньше 640.
    const H = Math.max(640, Math.ceil((Math.max(0, bBot - floorY) + 40) / 40) * 40);
    const floorVariant = getCastleFloorVariantId();
    const key = `${room.id}|b${bucket}|z${ps}|${sizeKey}|h${H}|f${floorVariant}`;
    let entry = this._castleFloorCache.get(key);
    if (!entry) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(1280 * ps));
      canvas.height = Math.max(1, Math.round(H * ps));
      const c = canvas.getContext('2d');
      c.setTransform(ps, 0, 0, ps, 0, -floorY * ps);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.clearRect(0, 0, 1280, H + 10);
      let ok = false;
      try {
        ok = this._drawCastleFloorStatic(c, room, floorY, H, night, bucket, floorVariant);
      } catch (err) {
        ok = false;
      }
      if (!ok) {
        // Не кэшируем пустой/битый результат: рисуем фолбэк и пробуем текстуру в следующем кадре.
        this._drawCastleFloorFallback(ctx, room, floorY, bBot, night);
        return;
      }
      entry = { canvas, x: 0, y: floorY, w: 1280, h: H };
      if (this._castleFloorCache.size >= 6) {
        const first = this._castleFloorCache.keys().next().value;
        this._castleFloorCache.delete(first);
      }
      this._castleFloorCache.set(key, entry);
    }
    ctx.drawImage(entry.canvas, entry.x, entry.y, entry.w, entry.h);
  }

  /** Фолбэк пола: плиты-трапеции в мягкой перспективе (сплошной цвет + швы), если текстура не готова. */
  _drawCastleFloorFallback(ctx, room, floorY, bBot, night) {
    const h = Math.max(0, bBot - floorY);
    if (h <= 0) return;
    const base = lerpColor('#8a6c54', '#2e2738', night * 0.6);
    const tileFill = lerpColor('#c8a57e', '#4a3d50', night * 0.55);
    const seam = lerpColor('#57402f', '#1c1628', night * 0.6);
    const hi = lerpColor('#fff1d6', '#8a7f98', night * 0.6);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, floorY, 1280, h);
    ctx.clip();
    ctx.fillStyle = base;
    ctx.fillRect(0, floorY, 1280, h);
    // Та же геометрия, что и у основного пола: точка схода над полом, ряды в перевязку.
    const VX = 640;
    const VY = floorY - 470;
    const SPAN = floorY - VY;
    const N = 14;
    const STEP = 1280 / N;
    const Q = 1.12;
    let t0 = 1;
    let r = 0;
    while (r < 40) {
      const t1 = t0 * Q;
      const y0 = VY + t0 * SPAN;
      const y1 = VY + t1 * SPAN;
      if (y0 > bBot + 4) break;
      const yA = Math.max(y0 + 2, floorY + 2);
      const yB = y1 - 2.8;
      if (yB > yA + 3) {
        const tA = (yA - VY) / SPAN;
        const tB = (yB - VY) / SPAN;
        const off = (r % 2) * (STEP / 2);
        const hw = STEP / 2 - 1.6;
        for (let ci = -5; ci <= N + 4; ci++) {
          const Xc = off + (ci + 0.5) * STEP;
          const xLT = VX + (Xc - hw - VX) * tA;
          const xRT = VX + (Xc + hw - VX) * tA;
          const xLB = VX + (Xc - hw - VX) * tB;
          const xRB = VX + (Xc + hw - VX) * tB;
          if (xRT < -24 || xLT > 1304 || xRB < -24 || xLB > 1304) continue;
          ctx.beginPath();
          ctx.moveTo(xLT, yA);
          ctx.lineTo(xRT, yA);
          ctx.lineTo(xRB, yB);
          ctx.lineTo(xLB, yB);
          ctx.closePath();
          ctx.fillStyle = tileFill;
          ctx.fill();
          ctx.strokeStyle = seam;
          ctx.lineWidth = 1.0 + 1.0 * tB;
          ctx.stroke();
          ctx.strokeStyle = hi;
          ctx.globalAlpha = 0.30;
          ctx.lineWidth = 1 + 0.9 * tA;
          ctx.beginPath();
          ctx.moveTo(xLT + 1.5, yA + 1.4);
          ctx.lineTo(xRT - 1.5, yA + 1.4);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      t0 = t1;
      r++;
    }
    // Тень-зазор под плинтусом.
    const sh = ctx.createLinearGradient(0, floorY, 0, floorY + 32);
    sh.addColorStop(0, 'rgba(18,12,10,0.45)');
    sh.addColorStop(1, 'rgba(18,12,10,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(0, floorY, 1280, 32);
    ctx.restore();
  }

  /** Статичные каменные плиты (текстура) + ковровая дорожка (текстура) (offscreen). Возвращает false, если паттерн не создан. */
  _drawCastleFloorStatic(c, room, floorY, H, night, bucket, floorVariant) {
    const nb = [0.12, 0.32, 0.62, 0.88][bucket];
    const tileA = lerpColor(room.floorTop, '#514459', nb * 0.42);
    const tileB = lerpColor(room.floorBot, '#382f42', nb * 0.45);
    const trim = lerpColor(room.trimColor || '#b88a54', '#5b4a68', nb * 0.4);
    const mortar = lerpColor('#3a2f4a', '#1f1a2e', nb * 0.5);

    c.fillStyle = mortar;
    c.fillRect(0, floorY, 1280, H);

    const floorImg = getCastleFloorImage();
    if (!isCastleTextureReady(floorImg)) return false;
    {
      const seed = castleHash((room.id || 'castle').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) + 999);
      const size = getCastleTextureSize(floorImg);
      const tw = size.w || 128;
      const th = size.h || 128;
      const offX = seed % tw;
      const offY = (seed >> 9) % th;
      const scales = [0.85, 1.0, 1.15];
      // Бесшовная текстура-основа (мягкие пятна камня); сетку плит в перспективе рисует paintCastleFloorPerspective.
      const sc = scales[seed % 3];
      let pattern = null;
      try {
        pattern = c.createPattern(floorImg, 'repeat');
        if (pattern && pattern.setTransform) {
          pattern.setTransform(new DOMMatrix().translate(offX, offY).scale(sc, sc));
        }
      } catch (err) {
        pattern = null;
      }
      if (!pattern) return false;
      // Пол в мягкой перспективе по области комнаты (x 0..1280, y floorY..floorY+H).
      if (!paintCastleFloorPerspective(c, pattern, room, floorY, H)) return false;
    }

    // Тень-зазор под плинтусом: пол визуально «отходит» от стены.
    const contact = c.createLinearGradient(0, floorY, 0, floorY + 36);
    contact.addColorStop(0, `rgba(22, 14, 10, ${(0.46 + nb * 0.10).toFixed(3)})`);
    contact.addColorStop(1, 'rgba(22, 14, 10, 0)');
    c.fillStyle = contact;
    c.fillRect(0, floorY, 1280, 36);

    const aoTop = c.createLinearGradient(0, floorY, 0, floorY + 150);
    aoTop.addColorStop(0, `rgba(20, 15, 40, ${(0.26 + nb * 0.10).toFixed(3)})`);
    aoTop.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoTop;
    c.fillRect(0, floorY, 1280, 150);
    const aoLeft = c.createLinearGradient(0, 0, 100, 0);
    aoLeft.addColorStop(0, 'rgba(20, 15, 40, 0.20)');
    aoLeft.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoLeft;
    c.fillRect(0, floorY, 100, H);
    const aoRight = c.createLinearGradient(1280, 0, 1180, 0);
    aoRight.addColorStop(0, 'rgba(20, 15, 40, 0.20)');
    aoRight.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoRight;
    c.fillRect(1180, floorY, 100, H);
    const aoBot = c.createLinearGradient(0, floorY + H - 90, 0, floorY + H);
    aoBot.addColorStop(0, 'rgba(20, 15, 40, 0)');
    aoBot.addColorStop(1, `rgba(20, 15, 40, ${(0.14 + nb * 0.08).toFixed(3)})`);
    c.fillStyle = aoBot;
    c.fillRect(0, floorY + H - 90, 1280, 90);
    const floorGrad = c.createLinearGradient(0, floorY, 0, floorY + H);
    floorGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.07 * (1 - nb)).toFixed(3)})`);
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0.04)');
    c.fillStyle = floorGrad;
    c.fillRect(0, floorY, 1280, H);

    // Свет от окон и факелов — вытянутые вдоль пола пятна (горизонтальность плоскости).
    const winXs = Array.isArray(room.windowXs) ? room.windowXs : [];
    for (const wx of winXs) {
      const cx = wx;
      const cy = floorY + 96;
      const rx = 250;
      const ry = 104;
      const dayAlpha = 0.16 * (1 - nb * 0.7);
      c.save();
      c.translate(cx, cy);
      c.scale(1, ry / rx);
      const glow = c.createRadialGradient(0, 0, 16, 0, 0, rx);
      glow.addColorStop(0, `rgba(255, 246, 206, ${dayAlpha.toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 246, 206, 0)');
      c.fillStyle = glow;
      c.fillRect(-rx, -rx, rx * 2, rx * 2);
      c.restore();
    }
    const seenX = new Set();
    const torches = Array.isArray(room.torches) ? room.torches : [];
    for (const t of torches) {
      if (seenX.has(t.x)) continue;
      seenX.add(t.x);
      const tx = t.x;
      const rx = 150;
      const ry = 60;
      const a = 0.14 * (0.35 + nb * 0.65);
      c.save();
      c.translate(tx, floorY + 84);
      c.scale(1, ry / rx);
      const glow = c.createRadialGradient(0, 0, 8, 0, 0, rx);
      glow.addColorStop(0, `rgba(255, 176, 96, ${a.toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 176, 96, 0)');
      c.fillStyle = glow;
      c.fillRect(-rx, -rx, rx * 2, rx * 2);
      c.restore();
    }

    if (nb > 0) {
      c.fillStyle = `rgba(10, 8, 24, ${(nb * 0.35).toFixed(3)})`;
      c.fillRect(0, floorY, 1280, H);
    }

    // Ковровая дорожка в мягкой перспективе пола: дальний край уже, ближний шире,
    // боковые стороны сходятся к точке схода (той же, что у плит пола).
    const carpetBody = lerpColor('#6a3f52', '#2a1828', nb * 0.85);
    const carpetBorder = trim;
    const cvx = 640;
    const cvy = floorY - 470;
    const cspan = floorY - cvy;
    const trackW = 370;   // ширина в плоскости дальнего края (u)
    const trackH = 290;   // длина по глубине
    const halfFar = trackW * 0.5;
    const yFar = floorY + 12;
    const yNear = yFar + trackH;
    const tFar = (yFar - cvy) / cspan;
    const tNear = (yNear - cvy) / cspan;
    const xFL = cvx - halfFar * tFar;
    const xFR = cvx + halfFar * tFar;
    const xNL = cvx - halfFar * tNear;
    const xNR = cvx + halfFar * tNear;
    const carpetTrap = () => {
      c.beginPath();
      c.moveTo(xFL, yFar);
      c.lineTo(xFR, yFar);
      c.lineTo(xNR, yNear);
      c.lineTo(xNL, yNear);
      c.closePath();
    };

    // Тень под ковром убрана для Флаттершай (была видна как полупрозрачный прямоугольник).
    if (interior.id !== 'fluttershy') {
      c.save();
      c.shadowColor = 'rgba(20, 15, 40, 0.34)';
      c.shadowBlur = 16;
      c.shadowOffsetY = 5;
      c.shadowOffsetX = 0;
      c.fillStyle = carpetBody;
      carpetTrap();
      c.fill();
      c.restore();
    }

    // Плоская развёртка ковра (координаты пола): форма, кант, паттерн Kenney.
    const flatW = trackW;
    const flatH = trackH;
    const flat = document.createElement('canvas');
    flat.width = flatW;
    flat.height = flatH;
    const fc = flat.getContext('2d');
    fc.lineJoin = 'round';
    fc.save();
    fc.beginPath();
    fc.roundRect(0, 0, flatW, flatH, 26);
    fc.clip();
    fc.fillStyle = carpetBody;
    fc.fillRect(0, 0, flatW, flatH);
    const carpetImg = getCarpetPatternImage();
    if (carpetImg && carpetImg.complete && carpetImg.naturalWidth > 0) {
      fc.globalCompositeOperation = 'multiply';
      const pat = fc.createPattern(carpetImg, 'repeat');
      if (pat && pat.setTransform) {
        pat.setTransform(new DOMMatrix().scale(0.52, 0.52));
      }
      fc.fillStyle = pat;
      fc.globalAlpha = 0.62;
      fc.fillRect(0, 0, flatW, flatH);
      fc.globalAlpha = 1;
      fc.globalCompositeOperation = 'source-over';
    }
    // Лёгкий блик у дальнего края и тень у ближнего — ковёр «лежит» на полу.
    const cloth = fc.createLinearGradient(0, 0, 0, flatH);
    cloth.addColorStop(0, 'rgba(255, 238, 214, 0.14)');
    cloth.addColorStop(0.22, 'rgba(255, 238, 214, 0)');
    cloth.addColorStop(0.8, 'rgba(18, 10, 18, 0)');
    cloth.addColorStop(1, 'rgba(18, 10, 18, 0.20)');
    fc.fillStyle = cloth;
    fc.fillRect(0, 0, flatW, flatH);
    fc.restore();
    // Тонкий кант для читаемости (по форме ковра, в той же развёртке).
    fc.strokeStyle = carpetBorder;
    fc.lineWidth = 4.5;
    fc.beginPath();
    fc.roundRect(2, 2, flatW - 4, flatH - 4, 25);
    fc.stroke();
    fc.strokeStyle = 'rgba(255, 240, 200, 0.30)';
    fc.lineWidth = 1.4;
    fc.beginPath();
    fc.roundRect(8, 8, flatW - 16, flatH - 16, 20);
    fc.stroke();

    // Проекция на пол построчно: строка развёртки на глубине t растягивается в t раз по ширине.
    c.save();
    carpetTrap();
    c.clip();
    const strip = 2;
    for (let sy = 0; sy < flatH; sy += strip) {
      const sh = Math.min(strip, flatH - sy);
      const t0 = tFar + (sy / flatH) * (tNear - tFar);
      const t1 = tFar + ((sy + sh) / flatH) * (tNear - tFar);
      const yA = cvy + t0 * cspan;
      const yB = cvy + t1 * cspan;
      const tm = (t0 + t1) * 0.5;
      c.drawImage(flat, 0, sy, flatW, sh, cvx - halfFar * tm, yA - 0.5, flatW * tm, (yB - yA) + 1.1);
    }
    c.restore();
    return true;
  }
  _drawCastleDoors(ctx, room, night, elapsed) {
    const floorY = CASTLE_FLOOR_Y;
    const trim = lerpColor(room.trimColor || '#b88a54', '#3b2e4d', night * 0.45);
    const doors = Array.isArray(room.doors) ? room.doors : [];
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const d of doors) {
      const hw = d.width * 0.5;
      if (d.kind === 'stairs') {
        // Каменная лестница замка (заглушка «Скоро»: хит-зона та же — d.x, d.y, d.width, d.height).
        this._drawCastleStairs(ctx, d, floorY, night, elapsed);
        continue;
      }
      const doorH = d.height || 148;
      const baseY = floorY + 3;
      const topY = baseY - doorH;
      // Каменный порог в перспективе пола (вместо зелёного коврика) + тень у порога.
      this._drawCastleThreshold(ctx, d.x, hw, floorY, night);
      // Каменная арка с замковым камнем — общая для всех дверей замка.
      this._drawCastleStoneArch(ctx, d.x, topY, baseY, hw, night);
      if (d.kind === 'exit') {
        // Замковая деревянная дверь: доски, кованые полосы, заклёпки, кольцо, замок.
        this._drawCastleExitDoor(ctx, d, topY, baseY, hw, night, elapsed);
      } else {
        // Дверь в соседнюю комнату: полотно фиолетовое с золотом, в той же каменной арке.
        const x0 = d.x - hw + 3;
        const x1 = d.x + hw - 3;
        const leafTop = topY + 10;
        const springY = topY + 58;
        const doorFill = lerpColor('#b56fb8', '#56436e', night * 0.42);
        const dg = ctx.createLinearGradient(x0, leafTop, x0, baseY);
        dg.addColorStop(0, lerpColor(doorFill, '#e9c6ef', 0.20));
        dg.addColorStop(0.55, doorFill);
        dg.addColorStop(1, lerpColor(doorFill, '#3c2545', 0.24));
        ctx.fillStyle = dg;
        castleArchPath(ctx, x0, x1, springY, leafTop, baseY);
        ctx.fill();
        ctx.strokeStyle = lerpColor(room.trimColor || '#f5dda0', '#8c7ea8', night * 0.3);
        ctx.lineWidth = 3;
        castleArchPath(ctx, x0, x1, springY, leafTop, baseY);
        ctx.stroke();
        // Створки.
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.x, leafTop + 12);
        ctx.lineTo(d.x, baseY - 2);
        ctx.stroke();
        // Окошко-арка с гербом-искоркой.
        const wy = topY + 68;
        ctx.fillStyle = lerpColor('#fff1c4', '#e9c6a0', night * 0.4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(d.x, wy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = lerpColor(room.trimColor || '#f5dda0', '#8c7ea8', night * 0.3);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(d.x, wy, 19, 0, Math.PI * 2);
        ctx.stroke();
        drawInteriorSparkle(ctx, d.x, wy, 6.5 + Math.sin(elapsed * 3.2) * 1.6, '#ffe28a');
        // Золотая ручка и пульсирующая искорка.
        ctx.fillStyle = '#ffe052';
        ctx.beginPath();
        ctx.arc(d.x + hw - 16, topY + 106, 5.5, 0, Math.PI * 2);
        ctx.fill();
        const sPulse = 7 + Math.sin(elapsed * 4.2 + d.x) * 2.2;
        drawInteriorSparkle(ctx, d.x + hw - 16, topY + 92, sPulse, d.accent || '#fff280');
      }
      // Табличка с названием двери (над замковым камнем арки).
      if (d.label) {
        ctx.fillStyle = lerpColor(trim, '#2a2440', night * 0.3);
        ctx.strokeStyle = d.accent || '#ffe28a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(d.x - hw - 6, topY - 64, d.width + 12, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.font = '700 15px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.label, d.x, topY - 50);
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
      }
    }
    ctx.restore();
  }

  /** Каменная лестница замка: ступени с фаской, тенью и бликом, каменное ограждение, тёмный арочный проём и табличка «Скоро». */
  _drawCastleStairs(ctx, d, floorY, night, elapsed) {
    const N = (col, k = 0.5) => lerpColor(col, '#3f3a56', night * k);
    const cx = d.x;
    const xL = cx - 62;
    const xR = cx + 48;
    const nSteps = 5;
    const landW = 46;
    const xLandL = xR - landW;
    const stepRun = (xLandL - xL) / nSteps;
    const rise = 20;
    const bottomTop = floorY - 12;
    const topTop = bottomTop - (nSteps - 1) * rise;
    const archCx = xR - 25;
    const outerHw = 32;
    const openHw = 22;
    const archBase = topTop;
    const archSpring = archBase - 62;
    const archApex = archBase - 150;
    const stoneHi = N('#ddd6c6');
    const stoneMid = N('#b6ae9d');
    const stoneLo = N('#827c72');
    const ink = 'rgba(44, 37, 40, 0.8)';
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Тень-контакт на полу.
    const sh = ctx.createLinearGradient(0, floorY - 8, 0, floorY + 18);
    sh.addColorStop(0, 'rgba(16, 11, 12, 0.4)');
    sh.addColorStop(1, 'rgba(16, 11, 12, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx - 6, floorY + 4, 72, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Тёмный арочный проём на верхней площадке + каменный наличник с замковым камнем.
    ctx.save();
    ctx.shadowColor = 'rgba(18, 13, 28, 0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    const og = ctx.createLinearGradient(archCx - outerHw, 0, archCx + outerHw, 0);
    og.addColorStop(0, stoneLo);
    og.addColorStop(0.28, stoneHi);
    og.addColorStop(0.62, stoneMid);
    og.addColorStop(1, N('#736e66'));
    ctx.fillStyle = og;
    castleArchPath(ctx, archCx - outerHw, archCx + outerHw, archSpring, archApex - 10, archBase);
    ctx.fill();
    ctx.restore();
    // Швы клинчатых камней и стоек.
    ctx.save();
    castleArchPath(ctx, archCx - outerHw, archCx + outerHw, archSpring, archApex - 10, archBase);
    ctx.clip();
    ctx.strokeStyle = 'rgba(52, 46, 52, 0.5)';
    ctx.lineWidth = 1.8;
    const inRy2 = archSpring - (archApex + 2);
    const outRy2 = archSpring - (archApex - 10) - 4;
    for (let k = 1; k <= 5; k++) {
      const a = Math.PI + (k * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(archCx + Math.cos(a) * (openHw + 1), archSpring + Math.sin(a) * inRy2);
      ctx.lineTo(archCx + Math.cos(a) * outerHw, archSpring + Math.sin(a) * outRy2);
      ctx.stroke();
    }
    for (const yy of [archSpring + 18, archSpring + 46]) {
      if (yy < archBase - 4) {
        ctx.beginPath();
        ctx.moveTo(archCx - outerHw, yy);
        ctx.lineTo(archCx - openHw - 1, yy);
        ctx.moveTo(archCx + openHw + 1, yy);
        ctx.lineTo(archCx + outerHw, yy);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Тёмная глубина проёма.
    const dg = ctx.createLinearGradient(0, archApex, 0, archBase);
    dg.addColorStop(0, N('#120f1c', 0.2));
    dg.addColorStop(1, N('#2a2338', 0.2));
    ctx.fillStyle = dg;
    castleArchPath(ctx, archCx - openHw, archCx + openHw, archSpring + 2, archApex + 6, archBase + 2);
    ctx.fill();
    // Контур внешней арки и замковый камень.
    ctx.strokeStyle = 'rgba(44, 37, 40, 0.85)';
    ctx.lineWidth = 2.6;
    castleArchPath(ctx, archCx - outerHw, archCx + outerHw, archSpring, archApex - 10, archBase);
    ctx.stroke();
    ctx.fillStyle = N('#e2dbc9');
    ctx.strokeStyle = 'rgba(44, 37, 40, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(archCx - 8, archApex - 2);
    ctx.lineTo(archCx - 11, archApex - 27);
    ctx.lineTo(archCx + 11, archApex - 27);
    ctx.lineTo(archCx + 8, archApex - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.4)';
    ctx.beginPath();
    ctx.moveTo(archCx - 9, archApex - 24);
    ctx.lineTo(archCx - 6.4, archApex - 4);
    ctx.lineTo(archCx - 3.4, archApex - 4);
    ctx.lineTo(archCx - 5, archApex - 24);
    ctx.closePath();
    ctx.fill();

    // Ступени: снизу вверх, каждая следующая перекрывает предыдущую.
    for (let i = 0; i < nSteps; i++) {
      const xi = xL + i * stepRun;
      const yi = bottomTop - i * rise;
      const sw = xR - xi;
      // Тень под выступом ступени.
      ctx.fillStyle = 'rgba(18, 12, 14, 0.35)';
      ctx.beginPath();
      ctx.roundRect(xi + 1, yi + 19, sw - 2, 7, 3);
      ctx.fill();
      // Каменный блок ступени: верхняя грань светлее, передняя — темнее.
      const sg = ctx.createLinearGradient(0, yi, 0, yi + 22);
      sg.addColorStop(0, stoneHi);
      sg.addColorStop(0.28, stoneMid);
      sg.addColorStop(0.62, N('#9d9686'));
      sg.addColorStop(1, stoneLo);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.roundRect(xi, yi, sw, 21, [4, 4, 3, 3]);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Блик на кромке ступени.
      ctx.strokeStyle = `rgba(255, 250, 238, ${(0.55 * (1 - night * 0.4)).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xi + 4, yi + 2.2);
      ctx.lineTo(xR - 3, yi + 2.2);
      ctx.stroke();
      // Фаска-тень под верхней гранью.
      ctx.strokeStyle = 'rgba(40, 32, 36, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xi + 3, yi + 7.4);
      ctx.lineTo(xR - 3, yi + 7.4);
      ctx.stroke();
      // Швы каменной кладки на передней грани.
      ctx.strokeStyle = 'rgba(48, 41, 46, 0.3)';
      ctx.lineWidth = 1.2;
      for (let j = 1; j <= 3; j++) {
        const jx = xi + (sw * j) / 4 + (i % 2 ? 4 : -3);
        if (jx < xi + 8 || jx > xR - 8) continue;
        ctx.beginPath();
        ctx.moveTo(jx, yi + 8.6);
        ctx.lineTo(jx, yi + 19);
        ctx.stroke();
      }
      // Светлая левая грань и тёмный правый торец.
      ctx.strokeStyle = `rgba(255, 248, 232, ${(0.3 * (1 - night * 0.4)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xi + 2.2, yi + 4);
      ctx.lineTo(xi + 2.2, yi + 18.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(30, 22, 24, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xR - 1.6, yi + 8);
      ctx.lineTo(xR - 1.6, yi + 20);
      ctx.stroke();
    }

    // Каменное ограждение слева: ступенчатые тумбы с карнизом и золочёными шарами.
    for (let i = 0; i < nSteps; i++) {
      const xi = xL + i * stepRun;
      const yi = bottomTop - i * rise;
      const px = xi - 10 + i * 1.2;
      const pw = 19;
      const pTop = yi - 34;
      const pBot = yi + 12;
      // Тень от тумбы на ступени.
      ctx.fillStyle = 'rgba(16, 11, 14, 0.3)';
      ctx.beginPath();
      ctx.roundRect(px + 2, pBot - 3, pw + 2, 6, 3);
      ctx.fill();
      // Тело тумбы.
      const pg = ctx.createLinearGradient(px, 0, px + pw, 0);
      pg.addColorStop(0, stoneHi);
      pg.addColorStop(0.45, stoneMid);
      pg.addColorStop(1, N('#7b756b'));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(px, pTop, pw, pBot - pTop, 3);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Карниз-шапка тумбы со светлой кромкой.
      ctx.fillStyle = stoneHi;
      ctx.beginPath();
      ctx.roundRect(px - 3.5, pTop - 7, pw + 7, 9, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 250, 238, ${(0.6 * (1 - night * 0.4)).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(px - 2, pTop - 6, pw + 4, 2, 1);
      ctx.fill();
      // Резные пояски на тумбе.
      ctx.strokeStyle = 'rgba(48, 41, 46, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px + 3, pTop + 14);
      ctx.lineTo(px + pw - 3, pTop + 14);
      ctx.moveTo(px + 3, pTop + 24);
      ctx.lineTo(px + pw - 3, pTop + 24);
      ctx.stroke();
      // Золочёные шары-навершия на нижней и верхней тумбе.
      if (i === 0 || i === nSteps - 1) {
        const bx = px + pw * 0.5;
        const by = pTop - 15;
        const ball = ctx.createRadialGradient(bx - 2, by - 2.4, 1, bx, by, 7);
        ball.addColorStop(0, N('#fff1be'));
        ball.addColorStop(0.55, N('#d9b25f'));
        ball.addColorStop(1, N('#6f5320'));
        ctx.fillStyle = ball;
        ctx.beginPath();
        ctx.arc(bx, by, 6.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(46, 34, 14, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // Табличка «Скоро» на проёме (читаемая, в золотой рамке).
    const plaqueW = 86;
    const plaqueH = 34;
    const plaqueTop = floorY - 198;
    ctx.fillStyle = N('#2f2738', 0.3);
    ctx.strokeStyle = N('#f0c75e', 0.3);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(archCx - plaqueW * 0.5, plaqueTop, plaqueW, plaqueH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = N('#d9b25f', 0.3);
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(archCx + sx * (plaqueW * 0.5 - 9), plaqueTop + plaqueH * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.font = '700 17px "Nunito", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Скоро', archCx, plaqueTop + plaqueH * 0.5 + 1);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
    // Тёплая искорка в проёме над площадкой.
    const sp = 7 + Math.sin(elapsed * 3.8 + d.x) * 2.2;
    drawInteriorSparkle(ctx, archCx, floorY - 138 + Math.sin(elapsed * 2.6 + d.x) * 2, sp, d.accent || '#ffd166');
    ctx.restore();
  }

  /** Каменный порог двери в мягкой перспективе пола + тень у порога (вместо коврика). */
  _drawCastleThreshold(ctx, cx, hw, floorY, night) {
    const VX = 640;
    const VY = floorY - 470;
    const SPAN = floorY - VY;
    const yFar = floorY - 2;
    const yNear = floorY + 26;
    const tFar = (yFar - VY) / SPAN;
    const tNear = (yNear - VY) / SPAN;
    const halfU = hw + 20;
    const xFL = VX + (cx - halfU - VX) * tFar;
    const xFR = VX + (cx + halfU - VX) * tFar;
    const xNL = VX + (cx - halfU - VX) * tNear;
    const xNR = VX + (cx + halfU - VX) * tNear;
    const stoneTop = lerpColor('#c9c2b4', '#4c4660', night * 0.5);
    const stoneBot = lerpColor('#8d877d', '#35304a', night * 0.5);
    ctx.save();
    // Тень под порогом.
    const sh = ctx.createLinearGradient(0, yNear, 0, yNear + 12);
    sh.addColorStop(0, 'rgba(18, 12, 10, 0.42)');
    sh.addColorStop(1, 'rgba(18, 12, 10, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(xNL - 4, yNear, xNR - xNL + 8, 12);
    // Ступень-плита (трапеция, стороны сходятся к точке схода пола).
    const g = ctx.createLinearGradient(0, yFar, 0, yNear);
    g.addColorStop(0, stoneTop);
    g.addColorStop(0.55, lerpColor(stoneTop, stoneBot, 0.55));
    g.addColorStop(1, stoneBot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(xFL, yFar);
    ctx.lineTo(xFR, yFar);
    ctx.lineTo(xNR, yNear);
    ctx.lineTo(xNL, yNear);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 32, 34, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Светлый дальний край и тёмный ближний — объём ступени.
    ctx.strokeStyle = `rgba(255, 250, 238, ${(0.42 * (1 - night * 0.4)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xFL + 2, yFar + 1.5);
    ctx.lineTo(xFR - 2, yFar + 1.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30, 22, 22, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(xNL + 2, yNear - 1.5);
    ctx.lineTo(xNR - 2, yNear - 1.5);
    ctx.stroke();
    // Шов посередине ступени.
    ctx.strokeStyle = 'rgba(50, 42, 46, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(VX + (cx - VX) * tFar, yFar + 3);
    ctx.lineTo(VX + (cx - VX) * tNear, yNear - 3);
    ctx.stroke();
    ctx.restore();
  }

  /** Каменная готическая арка двери: наличник, клинчатые камни, замковый камень, проём. */
  _drawCastleStoneArch(ctx, cx, topY, baseY, hw, night) {
    const N = (col) => lerpColor(col, '#3f3a56', night * 0.5);
    const ox = hw + 19;
    const oS = topY + 54;
    const oA = topY - 22;
    // Тень на стене вокруг арки.
    ctx.save();
    ctx.shadowColor = 'rgba(24, 18, 34, 0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    castleArchPath(ctx, cx - ox, cx + ox, oS, oA, baseY - 1);
    const sg = ctx.createLinearGradient(cx - ox, 0, cx + ox, 0);
    sg.addColorStop(0, N('#8d867c'));
    sg.addColorStop(0.3, N('#d3ccbd'));
    sg.addColorStop(0.62, N('#b1a99a'));
    sg.addColorStop(1, N('#7d776f'));
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();
    // Швы клинчатых камней (радиальные) и швы на стойках.
    ctx.save();
    castleArchPath(ctx, cx - ox, cx + ox, oS, oA, baseY - 1);
    ctx.clip();
    ctx.strokeStyle = 'rgba(52, 46, 52, 0.5)';
    ctx.lineWidth = 2;
    const inRx = hw + 2;
    const inRy = oS - (topY + 8);
    const outRx = ox;
    const outRy = oS - oA - 6;
    for (let k = 1; k <= 7; k++) {
      const a = Math.PI + (k * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inRx, oS + Math.sin(a) * inRy);
      ctx.lineTo(cx + Math.cos(a) * outRx, oS + Math.sin(a) * outRy);
      ctx.stroke();
    }
    for (const yy of [oS + 26, oS + 62, oS + 98]) {
      if (yy < baseY - 6) {
        ctx.beginPath();
        ctx.moveTo(cx - ox, yy);
        ctx.lineTo(cx - hw - 1, yy);
        ctx.moveTo(cx + hw + 1, yy);
        ctx.lineTo(cx + ox, yy);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Проём (тёмная глубина за полотном).
    castleArchPath(ctx, cx - hw - 1, cx + hw + 1, oS + 4, topY + 7, baseY);
    ctx.fillStyle = N('#2a2333');
    ctx.fill();
    // Контур внешней арки.
    ctx.strokeStyle = N('#3d3944');
    ctx.lineWidth = 3;
    castleArchPath(ctx, cx - ox, cx + ox, oS, oA, baseY - 1);
    ctx.stroke();
    // Замковый камень с гранью и золотой искоркой-гравировкой.
    ctx.fillStyle = N('#dcd5c5');
    ctx.strokeStyle = N('#3d3944');
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 11, topY + 4);
    ctx.lineTo(cx - 15, topY - 30);
    ctx.lineTo(cx + 15, topY - 30);
    ctx.lineTo(cx + 11, topY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,252,240,0.4)';
    ctx.beginPath();
    ctx.moveTo(cx - 12, topY - 26);
    ctx.lineTo(cx - 9, topY + 1);
    ctx.lineTo(cx - 5, topY + 1);
    ctx.lineTo(cx - 7, topY - 26);
    ctx.closePath();
    ctx.fill();
    drawInteriorSparkle(ctx, cx, topY - 13, 5, lerpColor('#f3d27a', '#8c7ea8', night * 0.4));
  }

  /** Замковая деревянная дверь: доски, волокна, кованые полосы, заклёпки, петли, кольцо, замок. */
  _drawCastleExitDoor(ctx, d, topY, baseY, hw, night, elapsed) {
    const cx = d.x;
    const N = (col, k = 0.5) => lerpColor(col, '#2f2a40', night * k);
    const x0 = cx - hw + 2;
    const x1 = cx + hw - 2;
    const springY = topY + 58;
    const apexY = topY + 8;
    const hash = (n) => {
      let h = n | 0;
      h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
      h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    ctx.save();
    castleArchPath(ctx, x0, x1, springY, apexY, baseY);
    ctx.clip();
    // 1. Доски: вертикальные, разного тёплого тона, со швами и волокнами.
    const planks = 6;
    const pw = (x1 - x0) / planks;
    const wood = ['#8a5a33', '#7d502c', '#94623a', '#845530', '#8f5d36', '#7a4d2a'];
    for (let i = 0; i < planks; i++) {
      const px = x0 + i * pw;
      const base = wood[i % wood.length];
      const pg = ctx.createLinearGradient(px, 0, px + pw, 0);
      pg.addColorStop(0, N(base, 0.42));
      pg.addColorStop(0.35, lerpColor(N(base, 0.42), '#f2c48e', 0.16));
      pg.addColorStop(1, N(base, 0.45));
      ctx.fillStyle = pg;
      ctx.fillRect(px, apexY - 4, pw + 0.5, baseY - apexY + 6);
      const vg = ctx.createLinearGradient(0, apexY, 0, baseY);
      vg.addColorStop(0, 'rgba(255, 226, 176, 0.16)');
      vg.addColorStop(0.45, 'rgba(255, 226, 176, 0)');
      vg.addColorStop(1, 'rgba(22, 12, 16, 0.34)');
      ctx.fillStyle = vg;
      ctx.fillRect(px, apexY - 4, pw + 0.5, baseY - apexY + 6);
      if (i > 0) {
        ctx.fillStyle = 'rgba(34, 20, 14, 0.72)';
        ctx.fillRect(px - 1, apexY - 4, 2, baseY - apexY + 6);
        ctx.fillStyle = 'rgba(255, 220, 170, 0.16)';
        ctx.fillRect(px + 1, apexY - 4, 1, baseY - apexY + 6);
      }
      for (let k = 0; k < 7; k++) {
        const gx = px + 3 + hash(i * 97 + k * 13 + 5) * (pw - 6);
        const gy = apexY + 14 + hash(i * 57 + k * 29 + 11) * (baseY - apexY - 30);
        const gl = 8 + hash(i * 31 + k * 17 + 3) * 16;
        ctx.strokeStyle = k % 2 ? 'rgba(58, 34, 18, 0.30)' : 'rgba(255, 214, 158, 0.14)';
        ctx.lineWidth = 1 + hash(i + k * 7) * 0.8;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + (hash(i * 5 + k) - 0.5) * 3, gy + gl * 0.5, gx + (hash(i * 9 + k) - 0.5) * 2, gy + gl);
        ctx.stroke();
      }
      if (hash(i * 41 + 7) > 0.6) {
        const kx = px + pw * 0.5;
        const ky = apexY + 60 + hash(i * 23 + 9) * (baseY - apexY - 110);
        ctx.fillStyle = 'rgba(52, 30, 16, 0.45)';
        ctx.beginPath();
        ctx.ellipse(kx, ky, 2.6, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40, 22, 12, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 4.6, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Тёплый блик сверху-слева по полотну.
    const hl = ctx.createLinearGradient(x0, apexY, x1, baseY);
    hl.addColorStop(0, 'rgba(255, 232, 184, 0.16)');
    hl.addColorStop(0.45, 'rgba(255, 232, 184, 0)');
    hl.addColorStop(1, 'rgba(20, 12, 16, 0.18)');
    ctx.fillStyle = hl;
    ctx.fillRect(x0, apexY - 4, x1 - x0, baseY - apexY + 6);

    // 2. Кованые железные полосы с заклёпками.
    const bandY = [topY + 48, topY + 110];
    const iron = N('#453e38', 0.45);
    for (const by of bandY) {
      const bg = ctx.createLinearGradient(0, by, 0, by + 12);
      bg.addColorStop(0, lerpColor(iron, '#cfc6b8', 0.30));
      bg.addColorStop(0.4, iron);
      bg.addColorStop(1, lerpColor(iron, '#120e12', 0.42));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x0 - 2, by, (x1 - x0) + 4, 12, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 14, 12, 0.7)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      for (let r = 0; r < 6; r++) {
        const rx = x0 + 8 + r * ((x1 - x0 - 16) / 5);
        ctx.fillStyle = 'rgba(18, 14, 12, 0.65)';
        ctx.beginPath();
        ctx.arc(rx, by + 6.4, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = N('#9a9184', 0.4);
        ctx.beginPath();
        ctx.arc(rx, by + 6, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 246, 228, 0.55)';
        ctx.beginPath();
        ctx.arc(rx - 0.7, by + 5.3, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // 3. Тёмные петли слева (на полосах).
    for (const by of bandY) {
      ctx.fillStyle = N('#2c2622', 0.4);
      ctx.strokeStyle = 'rgba(16, 12, 10, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x0 - 3, by - 5, 16, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(190, 180, 160, 0.35)';
      ctx.beginPath();
      ctx.arc(x0 + 5, by + 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // 4. Кольцо-ручка на накладке (левее центра).
    const ringX = cx - 10;
    const ringY = topY + 82;
    ctx.fillStyle = 'rgba(16, 12, 12, 0.55)';
    ctx.beginPath();
    ctx.arc(ringX + 1, ringY + 2, 8.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = N('#4b433b', 0.4);
    ctx.strokeStyle = 'rgba(20, 14, 12, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = N('#8f8578', 0.4);
    ctx.beginPath();
    ctx.arc(ringX, ringY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(18, 13, 12, 0.75)';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.arc(ringX, ringY + 7, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = N('#5c534a', 0.35);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ringX, ringY + 7, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 240, 214, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(ringX, ringY + 7, 9.5, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
    // 5. Накладка-замок с замочной скважиной (правее центра).
    const lx = cx + 19;
    const ly = topY + 86;
    ctx.fillStyle = N('#443d36', 0.42);
    ctx.strokeStyle = 'rgba(18, 13, 12, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(lx - 9, ly - 13, 18, 26, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 214, 0.28)';
    ctx.fillRect(lx - 6, ly - 10.5, 12, 2);
    ctx.fillStyle = '#171218';
    ctx.beginPath();
    ctx.arc(lx, ly - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(lx - 1.6, ly - 1);
    ctx.lineTo(lx + 1.6, ly - 1);
    ctx.lineTo(lx + 2.2, ly + 8);
    ctx.lineTo(lx - 2.2, ly + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = N('#8a8175', 0.4);
    ctx.beginPath();
    ctx.arc(lx, ly - 10, 1.4, 0, Math.PI * 2);
    ctx.arc(lx, ly + 10, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Контур полотна.
    ctx.strokeStyle = 'rgba(28, 18, 14, 0.85)';
    ctx.lineWidth = 3;
    castleArchPath(ctx, x0, x1, springY, apexY, baseY);
    ctx.stroke();
    // Мягкая тёплая искорка-подсветка у двери.
    const sp = 6.5 + Math.sin(elapsed * 4.2 + cx) * 2.2;
    drawInteriorSparkle(ctx, cx + hw - 8, topY + 26, sp, d.accent || '#ffe28a');
  }

  _drawFloorDetails(ctx, interior, floorY, bBot, night, pal, viewport) {
    if (interior.castle) {
      this._drawCastleFloor(ctx, interior, floorY, bBot, night, pal, viewport);
      return;
    }
    if (interior.id === 'fluttershy') {
      // Пилот: перспективный деревянный пол + коврик (только fluttershy). Фолбэк — старый пол ниже.
      if (this._drawHouseFloor(ctx, interior, floorY, bBot, night, viewport)) return;
    }
    if (interior.id === 'canterlot_palace') {
      // Polished marble floor, repeating rose-and-gold inlay, and a royal-heart runner.
      ctx.strokeStyle = lerpColor('#c7a6c8', '#5b4a68', night * .4); ctx.lineWidth = 2;
      for (let x = 40; x < 1280; x += 112) { ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 95, bBot); ctx.stroke(); }
      for (let y = floorY + 46; y < bBot; y += 58) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
      ctx.fillStyle = lerpColor('#f6d9e9', '#564663', night * .4);
      ctx.beginPath(); ctx.roundRect(424, floorY + 16, 432, bBot - floorY - 16, 92); ctx.fill();
      ctx.strokeStyle = lerpColor('#d5ad66', '#806048', night * .4); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(444, floorY + 30, 392, bBot - floorY - 44, 78); ctx.stroke();
      ctx.fillStyle = '#fff4d2'; ctx.beginPath(); ctx.moveTo(640, floorY + 62); ctx.bezierCurveTo(615, floorY + 35, 594, floorY + 67, 640, floorY + 105); ctx.bezierCurveTo(686, floorY + 67, 665, floorY + 35, 640, floorY + 62); ctx.fill();
    } else if (interior.id === 'sugarcube') {
      // Мятно-белая шахматная плитка до самого низа экрана!
      ctx.fillStyle = lerpColor('#b8f2f0', '#416370', night * 0.45);
      const size = 64;
      const rows = Math.ceil((bBot - floorY) / 48) + 1;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < 22; col++) {
          if ((row + col) % 2 === 0) {
            ctx.fillRect(col * size, floorY + row * 48, size, 48);
          }
        }
      }
    } else if (interior.id === 'cloudominium') {
      // Пушистый облачный пол + яркий радужный овальный коврик!
      ctx.strokeStyle = 'rgba(110, 195, 232, 0.25)';
      ctx.lineWidth = 3;
      for (let rx = 80; rx < 1240; rx += 170) {
        ctx.beginPath(); ctx.arc(rx, floorY + 54, 44, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      const cols = ['#ff595e', '#ffca3a', '#52e06b', '#4cc9f0', '#b565f7'];
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(640, 646, 200 - i * 26, 38 - i * 5, 0, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      ctx.strokeStyle = 'rgba(60, 32, 12, 0.16)';
      ctx.lineWidth = 2;
      for (let y = floorY + 28; y < bBot; y += 34) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
      }
    }
    if (interior.id === 'cloudominium') return;
    // Уютный мягкий коврик в центре!
    const rugColors = {
      fluttershy: ['#ffb8d9', '#fff0a6'],
      barn: ['#e8c468', '#c93b3b'],
      sugarcube: ['#ff8ec6', '#ffffff'],
      library: ['#8c5ec9', '#ffd966'],
      boutique: ['#b887e8', '#ffd966'],
      canterlot_palace: ['#d995c1', '#f5dda0'],
    };
    const [rFill, rTrim] = rugColors[interior.id] || ['#ffb8d9', '#ffffff'];
    ctx.fillStyle = lerpColor(rFill, '#4b3d66', night * 0.42);
    ctx.strokeStyle = lerpColor(rTrim, '#8c7ea8', night * 0.45);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(640, 636, 225, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  _drawHouseFloor(ctx, interior, floorY, bBot, night, viewport) {
    const ws = viewport ? (viewport.worldScale * viewport.dpr) : 1;
    const ps = ws >= 1.5 ? 2 : ws >= 1.05 ? 1.5 : 1;
    const bucket = nightBucket(night);
    // Высота полотна пола фиксирована и с запасом, чтобы пол доходил до низа видимой области при любом zoom-out/панораме вниз.
    const H = 2000;
    const key = `${interior.id}|b${bucket}|z${ps}|h${H}|geom11`;
    let entry = this._houseFloorCache.get(key);
    if (!entry) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(1280 * ps));
      canvas.height = Math.max(1, Math.round(H * ps));
      const c = canvas.getContext('2d');
      if (!c) return false;
      c.setTransform(ps, 0, 0, ps, 0, -floorY * ps);
      c.clearRect(0, 0, 1280, H + 10);
      let ok = false;
      try {
        ok = paintInteriorFloorPerspective(c, interior, floorY, H, [0.12, 0.32, 0.62, 0.88][bucket]);
      } catch (err) {
        ok = false;
      }
      if (!ok) return false;
      entry = { canvas, x: 0, y: floorY, w: 1280, h: H };
      if (this._houseFloorCache.size >= 6) {
        const first = this._houseFloorCache.keys().next().value;
        this._houseFloorCache.delete(first);
      }
      this._houseFloorCache.set(key, entry);
    }
    ctx.drawImage(entry.canvas, entry.x, entry.y, entry.w, entry.h);
    return true;
  }

  _drawExitDoor(ctx, interior, night, elapsed) {
    const d = interior.exitDoor;
    const hw = d.width * 0.5;
    const floorY = INTERIOR_FLOOR_Y;
    ctx.save();
    // Коврик у выхода.
    ctx.fillStyle = lerpColor('#8fe060', '#386e42', night * 0.5);
    ctx.beginPath();
    ctx.ellipse(d.x, floorY + 12, hw + 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Арочная деревянная/нарядная дверь.
    ctx.fillStyle = lerpColor(interior.trimColor, '#3b2e4d', night * 0.45);
    ctx.beginPath();
    ctx.roundRect(d.x - hw - 8, d.y - d.height * 0.5 - 6, d.width + 16, floorY - (d.y - d.height * 0.5) + 6, [hw + 8, hw + 8, 2, 2]);
    ctx.fill();

    const doorFill = interior.id === 'sugarcube' ? '#ff69a8' : interior.id === 'boutique' ? '#9b72cf' : '#c9884c';
    ctx.fillStyle = lerpColor(doorFill, '#56436e', night * 0.42);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(d.x - hw, d.y - d.height * 0.5, d.width, floorY - (d.y - d.height * 0.5), [hw, hw, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Окошко-арка в двери со стрелочкой-солнышком (понятно, что это выход!).
    ctx.fillStyle = lerpColor('#9ee8ff', '#ffe28a', Math.min(1, night * 1.4));
    ctx.beginPath();
    ctx.arc(d.x, d.y - 22, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Золотая ручка + мягкая пульсирующая искорка!
    ctx.fillStyle = '#ffe052';
    ctx.beginPath();
    ctx.arc(d.x + hw - 16, d.y + 18, 6, 0, Math.PI * 2);
    ctx.fill();
    const sPulse = 7.5 + Math.sin(elapsed * 4.2) * 2.5;
    drawInteriorSparkle(ctx, d.x + hw - 16, d.y + 4, sPulse, '#fff280');
    ctx.restore();
  }

  _drawInteriorPlatform(ctx, plat, py, night) {
    const { x, width: w, visual } = plat;
    ctx.save();
    ctx.lineWidth = 2.6;
    // Мебель замка: скамья и каменный подиум в средневековом стиле (геометрия/верх на py — как раньше).
    if (String(plat.id || '').startsWith('in_castle_')) {
      this._drawCastlePlatform(ctx, plat, py, night);
      ctx.restore();
      return;
    }
    if (visual === 'sofa_cloud') {
      ctx.fillStyle = lerpColor('#ffffff', '#8da8cc', night * 0.4);
      ctx.strokeStyle = '#7ecae8';
      ctx.lineWidth = 2.6;
      for (let i = 0; i <= 5; i++) {
        ctx.beginPath(); ctx.arc(x + 20 + (i * (w - 40)) / 5, py - 10, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.roundRect(x, py - 2, w, 58, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#c48400';
      ctx.beginPath(); ctx.roundRect(x + w * 0.5 - 26, py - 18, 52, 24, 10); ctx.fill(); ctx.stroke();
    } else if (visual.startsWith('sofa')) {
      const cols = { sofa_fs: '#ff9ec9', sofa_pink: '#ff7eb8', sofa_lib: '#9b72cf', sofa_bt: '#c292f0' };
      const col = lerpColor(cols[visual] || '#ff9ec9', '#523d69', night * 0.45);
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(70, 35, 80, 0.65)';
      ctx.beginPath(); ctx.roundRect(x + 8, py - 38, w - 16, 46, 18); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(x, py - 4, w, 34, 14); ctx.fill(); ctx.stroke();
      // Ножки и подлокотники.
      ctx.fillStyle = lerpColor('#8c5a32', '#3d281c', night * 0.5);
      ctx.fillRect(x + 14, py + 28, 12, 38);
      ctx.fillRect(x + w - 26, py + 28, 12, 38);
    } else if (visual === 'cushion_fs') {
      ctx.fillStyle = lerpColor('#fff08a', '#7d7446', night * 0.45);
      ctx.strokeStyle = '#c49e2b';
      ctx.beginPath(); ctx.roundRect(x, py - 4, w, 62, 26); ctx.fill(); ctx.stroke();
    } else if (visual === 'hay') {
      ctx.fillStyle = lerpColor('#f2c94c', '#826a30', night * 0.5);
      ctx.strokeStyle = '#a37a18';
      ctx.beginPath(); ctx.roundRect(x, py, w, 72, 12); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.33, py + 2); ctx.lineTo(x + w * 0.33, py + 70);
      ctx.moveTo(x + w * 0.67, py + 2); ctx.lineTo(x + w * 0.67, py + 70);
      ctx.stroke();
    } else if (visual === 'counter_sc') {
      ctx.fillStyle = lerpColor('#fff6fb', '#7a6c82', night * 0.45);
      ctx.strokeStyle = '#c77aa0';
      ctx.beginPath(); ctx.roundRect(x + 6, py + 12, w - 12, 66, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lerpColor('#8ce8e6', '#467482', night * 0.45);
      ctx.beginPath(); ctx.roundRect(x, py - 2, w, 18, 8); ctx.fill(); ctx.stroke();
    } else if (visual === 'stage_bt') {
      ctx.fillStyle = lerpColor('#ffd9ec', '#7a5d7d', night * 0.45);
      ctx.strokeStyle = '#e6bd4e';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(x, py, w, 58, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lerpColor('#ff8ec6', '#693c61', night * 0.45);
      ctx.beginPath(); ctx.roundRect(x + 10, py - 4, w - 20, 14, 7); ctx.fill(); ctx.stroke();
    } else if (visual === 'sofa_cloud') {
      ctx.fillStyle = lerpColor('#ffffff', '#8da8cc', night * 0.4);
      ctx.strokeStyle = '#7ecae8';
      ctx.lineWidth = 2.6;
      for (let i = 0; i <= 5; i++) {
        ctx.beginPath(); ctx.arc(x + 20 + (i * (w - 40)) / 5, py - 10, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.roundRect(x, py, w, 64, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#c48400';
      ctx.beginPath(); ctx.roundRect(x + w * 0.5 - 26, py - 16, 52, 24, 10); ctx.fill(); ctx.stroke();
    } else if (visual === 'shelf_cloud') {
      ctx.fillStyle = lerpColor('#ffffff', '#8da8cc', night * 0.4);
      ctx.strokeStyle = '#7ecae8';
      ctx.lineWidth = 2.5;
      for (let i = 0; i <= 5; i++) {
        ctx.beginPath(); ctx.arc(x + 24 + (i * (w - 48)) / 5, py + 12, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else {
      // Настенная деревянная полочка-балкончик на аккуратных кронштейнах (не перекрывает мебель внизу!).
      ctx.fillStyle = lerpColor('#8f592c', '#452c1b', night * 0.5);
      ctx.strokeStyle = '#5c361a';
      ctx.lineWidth = 2.4;
      for (const bx of [x + 26, x + w - 26]) {
        ctx.beginPath();
        ctx.moveTo(bx - 10, py + 12);
        ctx.lineTo(bx + 10, py + 12);
        ctx.lineTo(bx, py + 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = lerpColor('#b8783e', '#593b25', night * 0.5);
      ctx.beginPath(); ctx.roundRect(x, py, w, 16, 6); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /** Мебель замка: скамья (тёмное резное дерево, каменные основания, бордовая обивка) и каменный подиум. */
  _drawCastlePlatform(ctx, plat, py, night) {
    const N = (col, k = 0.5) => lerpColor(col, '#2f2a40', night * k);
    const { x, width: w, visual } = plat;
    const ink = 'rgba(26, 18, 16, 0.85)';
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (visual === 'stage_bt' || String(plat.id).includes('dais')) {
      // Каменный подиум-ступень: верхняя грань в лёгкой перспективе, резной пояс, бордовый коврик с золотым кантом.
      const sh = ctx.createLinearGradient(0, py + 38, 0, py + 54);
      sh.addColorStop(0, 'rgba(16, 11, 14, 0.42)');
      sh.addColorStop(1, 'rgba(16, 11, 14, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.roundRect(x - 4, py + 38, w + 8, 16, 6);
      ctx.fill();
      // Передняя грань (каменные блоки).
      const fg = ctx.createLinearGradient(0, py + 12, 0, py + 42);
      fg.addColorStop(0, N('#a8a090'));
      fg.addColorStop(0.45, N('#8d867a'));
      fg.addColorStop(1, N('#655f57'));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.roundRect(x, py + 10, w, 32, [0, 0, 4, 4]);
      ctx.fill();
      // Швы кладки.
      ctx.strokeStyle = 'rgba(44, 38, 42, 0.45)';
      ctx.lineWidth = 1.4;
      for (let j = 1; j < 4; j++) {
        const jx = x + (w * j) / 4;
        ctx.beginPath();
        ctx.moveTo(jx, py + 14);
        ctx.lineTo(jx, py + 40);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x + 2, py + 27);
      ctx.lineTo(x + w - 2, py + 27);
      ctx.stroke();
      // Верхняя грань (трапеция: дальний край уже) + блик.
      const tg = ctx.createLinearGradient(0, py, 0, py + 13);
      tg.addColorStop(0, N('#e0d9c9'));
      tg.addColorStop(0.6, N('#c2baa8'));
      tg.addColorStop(1, N('#a29b8b'));
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(x + 9, py);
      ctx.lineTo(x + w - 9, py);
      ctx.lineTo(x + w + 2, py + 13);
      ctx.lineTo(x - 2, py + 13);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 250, 238, ${(0.55 * (1 - night * 0.4)).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + 11, py + 2.2);
      ctx.lineTo(x + w - 11, py + 2.2);
      ctx.stroke();
      // Бордовый коврик на верхней грани с золотым кантом.
      ctx.fillStyle = N('#6d2634', 0.5);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5 - 42, py + 2.4);
      ctx.lineTo(x + w * 0.5 + 42, py + 2.4);
      ctx.lineTo(x + w * 0.5 + 48, py + 10.4);
      ctx.lineTo(x + w * 0.5 - 48, py + 10.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = N('#d9b25f', 0.4);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Золотые розетки-заклёпки на передней грани.
      for (const sx of [x + 14, x + w - 14]) {
        ctx.fillStyle = N('#d9b25f', 0.4);
        ctx.beginPath();
        ctx.arc(sx, py + 26, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 246, 220, 0.55)';
        ctx.beginPath();
        ctx.arc(sx - 1, py + 25, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Центральная геральдическая бляха.
      const mx = x + w * 0.5;
      ctx.fillStyle = N('#d9b25f', 0.4);
      ctx.strokeStyle = 'rgba(46, 34, 14, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx, py + 15.5);
      ctx.lineTo(mx + 7, py + 26);
      ctx.lineTo(mx, py + 37);
      ctx.lineTo(mx - 7, py + 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = N('#7a1f30', 0.4);
      ctx.beginPath();
      ctx.moveTo(mx, py + 19.5);
      ctx.lineTo(mx + 3.6, py + 26);
      ctx.lineTo(mx, py + 32.5);
      ctx.lineTo(mx - 3.6, py + 26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // Скамья: тёмное резное дерево, каменные основания, бордовая подушка, кованые накладки.
    // Тень под скамьёй.
    const sh = ctx.createLinearGradient(0, py + 52, 0, py + 78);
    sh.addColorStop(0, 'rgba(16, 11, 14, 0.42)');
    sh.addColorStop(1, 'rgba(16, 11, 14, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.roundRect(x + 4, py + 52, w - 8, 26, 10);
    ctx.fill();
    // Каменные основания-лапы по краям.
    for (const fx of [x + 12, x + w - 46]) {
      const sg = ctx.createLinearGradient(0, py + 28, 0, py + 66);
      sg.addColorStop(0, N('#c9c2b2'));
      sg.addColorStop(0.4, N('#9d9686'));
      sg.addColorStop(1, N('#615c55'));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.roundRect(fx, py + 28, 34, 38, [3, 3, 7, 7]);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 238, 0.35)';
      ctx.beginPath();
      ctx.roundRect(fx + 3, py + 31, 28, 3, 1.5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(44, 38, 42, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fx + 3, py + 46);
      ctx.lineTo(fx + 31, py + 46);
      ctx.stroke();
    }
    // Спинка: резная деревянная рама с бордовой обивкой.
    const backTop = py - 48;
    const bgr = ctx.createLinearGradient(x, backTop, x, py + 4);
    bgr.addColorStop(0, N('#6a4529'));
    bgr.addColorStop(0.5, N('#55351f'));
    bgr.addColorStop(1, N('#3a2213'));
    ctx.fillStyle = bgr;
    ctx.beginPath();
    ctx.roundRect(x + 4, backTop, w - 8, 52, [16, 16, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Верхний резной карниз с бликом.
    ctx.fillStyle = N('#7d5431');
    ctx.beginPath();
    ctx.roundRect(x + 6, backTop + 2, w - 12, 8, [12, 12, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 226, 176, ${(0.32 * (1 - night * 0.35)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 16, backTop + 4);
    ctx.lineTo(x + w - 16, backTop + 4);
    ctx.stroke();
    // Бордовая обивка-панель с золотой окантовкой и стёжкой.
    const padX = x + 22;
    const padW = w - 44;
    const padY = backTop + 14;
    const padH = 30;
    const vg = ctx.createLinearGradient(0, padY, 0, padY + padH);
    vg.addColorStop(0, N('#8a2f40'));
    vg.addColorStop(0.55, N('#6d2233'));
    vg.addColorStop(1, N('#45141f'));
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.roundRect(padX, padY, padW, padH, [9, 9, 3, 3]);
    ctx.fill();
    ctx.strokeStyle = N('#c9a45a', 0.4);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(padX + 4, padY + 4, padW - 8, padH - 8, [7, 7, 2, 2]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30, 12, 16, 0.4)';
    ctx.lineWidth = 1.2;
    for (let dx = padX + 20; dx < padX + padW - 8; dx += 22) {
      ctx.beginPath();
      ctx.moveTo(dx, padY + 4);
      ctx.lineTo(dx + 9, padY + padH * 0.5);
      ctx.lineTo(dx, padY + padH - 4);
      ctx.stroke();
    }
    // Золотая бляха-корона в центре спинки.
    const emX = x + w * 0.5;
    const emY = padY + padH * 0.5;
    ctx.fillStyle = N('#d9b25f', 0.35);
    ctx.strokeStyle = 'rgba(46, 34, 14, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(emX - 11, emY + 5);
    ctx.lineTo(emX - 12, emY - 6);
    ctx.lineTo(emX - 5.5, emY - 1);
    ctx.lineTo(emX, emY - 9);
    ctx.lineTo(emX + 5.5, emY - 1);
    ctx.lineTo(emX + 12, emY - 6);
    ctx.lineTo(emX + 11, emY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Кованые заклёпки на спинке по углам.
    for (const [sx, sy] of [[x + 13, backTop + 12], [x + w - 13, backTop + 12], [x + 13, backTop + 40], [x + w - 13, backTop + 40]]) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = N('#9a9082', 0.35);
      ctx.beginPath();
      ctx.arc(sx, sy - 0.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Сиденье: тёмные доски с резным передним поясом.
    const seatG = ctx.createLinearGradient(0, py - 3, 0, py + 30);
    seatG.addColorStop(0, N('#7a5233'));
    seatG.addColorStop(0.35, N('#5e3c22'));
    seatG.addColorStop(1, N('#33200f'));
    ctx.fillStyle = seatG;
    ctx.beginPath();
    ctx.roundRect(x, py - 2, w, 32, 8);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Бордовая подушечка на сиденье (её верх на уровне py — пони стоит на ней).
    ctx.fillStyle = N('#7a2635', 0.45);
    ctx.beginPath();
    ctx.roundRect(x + 8, py - 2, w - 16, 9, 4);
    ctx.fill();
    ctx.strokeStyle = N('#d9b25f', 0.4);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 11, py + 5.4);
    ctx.lineTo(x + w - 11, py + 5.4);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 232, 190, ${(0.34 * (1 - night * 0.35)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 10, py + 0.4);
    ctx.lineTo(x + w - 10, py + 0.4);
    ctx.stroke();
    // Резьба на переднем поясе: ромбы.
    ctx.strokeStyle = 'rgba(28, 16, 10, 0.55)';
    ctx.lineWidth = 1.6;
    for (let dx = x + 24; dx < x + w - 16; dx += 26) {
      ctx.beginPath();
      ctx.moveTo(dx, py + 14);
      ctx.lineTo(dx + 6.5, py + 21);
      ctx.lineTo(dx, py + 28);
      ctx.lineTo(dx - 6.5, py + 21);
      ctx.closePath();
      ctx.stroke();
    }
    // Золотые гвоздики-розетки на поясе.
    ctx.fillStyle = N('#d9b25f', 0.4);
    for (const gx of [x + 10, x + w - 10]) {
      ctx.beginPath();
      ctx.arc(gx, py + 14, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Подлокотники-стойки с завитками и железными обоймами.
    for (const sideX of [x + 1, x + w - 17]) {
      const ag = ctx.createLinearGradient(sideX, 0, sideX + 16, 0);
      ag.addColorStop(0, N('#74492a'));
      ag.addColorStop(0.5, N('#56351e'));
      ag.addColorStop(1, N('#35200f'));
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.roundRect(sideX, py - 30, 16, 54, 6);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Завиток-навершие.
      ctx.fillStyle = N('#6d4528');
      ctx.beginPath();
      ctx.arc(sideX + 8, py - 30, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 226, 176, 0.28)';
      ctx.beginPath();
      ctx.arc(sideX + 6, py - 32.5, 3, 0, Math.PI * 2);
      ctx.fill();
      // Кованая обойма с заклёпкой.
      ctx.fillStyle = N('#4b433b', 0.35);
      ctx.beginPath();
      ctx.roundRect(sideX - 1.5, py - 6, 19, 8, 2.5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(18, 13, 12, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = N('#9a9082', 0.35);
      ctx.beginPath();
      ctx.arc(sideX + 8, py - 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Королевские предметы замка в средневековом стиле: гербовый портрет, корона, фолианты, букет. Возвращает true, если предмет нарисован. */
  _drawCastleProp(ctx, prop, pulse, elapsed, night) {
    if (!String(prop.id || '').startsWith('castle_')) return false;
    const N = (col, k = 0.45) => lerpColor(col, '#2f2a40', night * k);
    const ink = 'rgba(28, 20, 18, 0.85)';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (prop.kind === 'royal_portrait') {
      // Гербовый портрет в резной деревянной раме с готическим верхом, золотым кантом и щитом-гербом.
      const frame = () => {
        ctx.beginPath();
        ctx.moveTo(-44, 22);
        ctx.lineTo(-44, -46);
        ctx.quadraticCurveTo(-44, -74, 0, -90);
        ctx.quadraticCurveTo(44, -74, 44, -46);
        ctx.lineTo(44, 22);
        ctx.closePath();
      };
      ctx.save();
      ctx.shadowColor = 'rgba(18, 13, 26, 0.45)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      const fg = ctx.createLinearGradient(-44, -90, 44, 22);
      fg.addColorStop(0, N('#6b4526'));
      fg.addColorStop(0.5, N('#4c2e18'));
      fg.addColorStop(1, N('#2e1a0d'));
      ctx.fillStyle = fg;
      frame();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      frame();
      ctx.stroke();
      const inner = () => {
        ctx.beginPath();
        ctx.moveTo(-33, 13);
        ctx.lineTo(-33, -44);
        ctx.quadraticCurveTo(-33, -64, 0, -77);
        ctx.quadraticCurveTo(33, -64, 33, -44);
        ctx.lineTo(33, 13);
        ctx.closePath();
      };
      ctx.save();
      inner();
      ctx.clip();
      const cg = ctx.createLinearGradient(0, -78, 0, 14);
      cg.addColorStop(0, N('#cdb88c'));
      cg.addColorStop(0.55, N('#a8906a'));
      cg.addColorStop(1, N('#7c6848'));
      ctx.fillStyle = cg;
      ctx.fillRect(-36, -82, 72, 100);
      const lig = ctx.createRadialGradient(-14, -40, 4, -14, -40, 70);
      lig.addColorStop(0, 'rgba(255, 244, 214, 0.3)');
      lig.addColorStop(1, 'rgba(255, 244, 214, 0)');
      ctx.fillStyle = lig;
      ctx.fillRect(-36, -82, 72, 100);
      for (const [bx, by, col, mane] of [[-13, -22, '#8a2f40', '#4f1a24'], [15, -20, '#3f5580', '#243553']]) {
        ctx.fillStyle = N(col, 0.4);
        ctx.beginPath();
        ctx.ellipse(bx, by + 8, 17, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = N(mane, 0.4);
        ctx.beginPath();
        ctx.ellipse(bx - 2, by - 10, 14, 12, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = N('#e6cf9a', 0.4);
        ctx.beginPath();
        ctx.ellipse(bx + 2, by + 4, 9.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = N('#e8c05a', 0.35);
        ctx.beginPath();
        ctx.moveTo(bx - 7, by - 9);
        ctx.lineTo(bx - 8, by - 16);
        ctx.lineTo(bx - 3.5, by - 12.5);
        ctx.lineTo(bx, by - 18);
        ctx.lineTo(bx + 3.5, by - 12.5);
        ctx.lineTo(bx + 8, by - 16);
        ctx.lineTo(bx + 7, by - 9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = N('#c9a45a', 0.35);
      ctx.lineWidth = 3;
      inner();
      ctx.stroke();
      // Герб-щит на макушке рамы.
      ctx.fillStyle = N('#e0b955', 0.35);
      ctx.strokeStyle = 'rgba(46, 34, 14, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -96);
      ctx.lineTo(10, -86);
      ctx.lineTo(10, -76);
      ctx.lineTo(0, -68);
      ctx.lineTo(-10, -76);
      ctx.lineTo(-10, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = N('#7a1f30', 0.35);
      ctx.beginPath();
      ctx.moveTo(0, -91);
      ctx.lineTo(5, -85);
      ctx.lineTo(5, -78);
      ctx.lineTo(0, -73);
      ctx.lineTo(-5, -78);
      ctx.lineTo(-5, -85);
      ctx.closePath();
      ctx.fill();
      drawInteriorSparkle(ctx, 33, -66 + Math.sin(elapsed * 3) * 2, 6, '#ffe9a8');
      return true;
    }

    if (prop.kind === 'royal_crown') {
      // Королевская корона: золотой обруч с самоцветами, бордовая бархатная шапка, пять зубцов с шарами.
      const capG = ctx.createLinearGradient(0, -58, 0, -12);
      capG.addColorStop(0, N('#9a2c40'));
      capG.addColorStop(1, N('#5c1725'));
      ctx.fillStyle = capG;
      ctx.beginPath();
      ctx.moveTo(-28, -12);
      ctx.quadraticCurveTo(-32, -44, 0, -60);
      ctx.quadraticCurveTo(32, -44, 28, -12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 16, 18, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 190, 190, 0.22)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.quadraticCurveTo(-16, -42, -2, -53);
      ctx.stroke();
      // Зубцы короны (5 пиков) с золотыми шарами.
      const peaks = [[-29, -44], [-15, -62], [0, -78], [15, -62], [29, -44]];
      ctx.fillStyle = N('#e2b955', 0.35);
      ctx.strokeStyle = 'rgba(46, 32, 12, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-32, -12);
      ctx.lineTo(peaks[0][0], peaks[0][1]);
      ctx.lineTo(-22, -18);
      ctx.lineTo(peaks[1][0], peaks[1][1]);
      ctx.lineTo(-7.5, -18);
      ctx.lineTo(peaks[2][0], peaks[2][1]);
      ctx.lineTo(7.5, -18);
      ctx.lineTo(peaks[3][0], peaks[3][1]);
      ctx.lineTo(22, -18);
      ctx.lineTo(peaks[4][0], peaks[4][1]);
      ctx.lineTo(32, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 246, 214, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-29, -15);
      ctx.lineTo(-28, -40);
      ctx.moveTo(-15, -20);
      ctx.lineTo(-14, -57);
      ctx.moveTo(0, -21);
      ctx.lineTo(0, -72);
      ctx.stroke();
      for (const [px, py2] of peaks) {
        ctx.fillStyle = N('#f3d27c', 0.35);
        ctx.beginPath();
        ctx.arc(px, py2 - 2, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(46, 32, 12, 0.88)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      // Обруч.
      const band = ctx.createLinearGradient(0, -16, 0, 14);
      band.addColorStop(0, N('#f3d27c'));
      band.addColorStop(0.45, N('#d4a84a'));
      band.addColorStop(1, N('#8b6424'));
      ctx.fillStyle = band;
      ctx.beginPath();
      ctx.roundRect(-33, -16, 66, 31, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46, 32, 12, 0.88)';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 226, 0.45)';
      ctx.beginPath();
      ctx.roundRect(-29, -13, 58, 3.4, 1.7);
      ctx.fill();
      // Самоцветы на обруче: рубин, сапфир, изумруд в золотых кастах.
      for (const [gx, col] of [[-18, '#b9243a'], [0, '#2f5fa8'], [18, '#2f7a4a']]) {
        ctx.fillStyle = N('#f7e2a0', 0.3);
        ctx.beginPath();
        ctx.ellipse(gx, 0, 6.8, 8.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(46, 32, 12, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = N(col, 0.3);
        ctx.beginPath();
        ctx.ellipse(gx, 0, 4.4, 5.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.ellipse(gx - 1.5, -2, 1.3, 1.9, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawInteriorSparkle(ctx, 0, -88 + Math.sin(elapsed * 4) * 3, 7, '#fff5ae');
      return true;
    }

    if (prop.kind === 'magic_books') {
      // Стопка старинных фолиантов: кожаные переплёты, золотое тиснение, застёжки, закладка.
      const tome = (bx, by, bw, bh, cover, tilt = 0, hasClasp = true) => {
        ctx.save();
        ctx.translate(bx + bw * 0.5, by + bh * 0.5);
        if (tilt) ctx.rotate(tilt);
        ctx.translate(-bw * 0.5, -bh * 0.5);
        // Страничный блок справа.
        ctx.fillStyle = N('#e6d6ae', 0.4);
        ctx.beginPath();
        ctx.roundRect(bw - 9, 2, 10, bh - 4, [0, 3, 3, 0]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(70, 52, 30, 0.45)';
        ctx.lineWidth = 1;
        for (let yy = 3; yy < bh - 3; yy += 2.6) {
          ctx.beginPath();
          ctx.moveTo(bw - 8, yy);
          ctx.lineTo(bw + 0.4, yy);
          ctx.stroke();
        }
        // Обложка.
        const cg = ctx.createLinearGradient(0, 0, 0, bh);
        cg.addColorStop(0, N(cover, 0.35));
        cg.addColorStop(0.5, N(cover, 0.45));
        cg.addColorStop(1, lerpColor(N(cover, 0.5), '#140b0c', 0.35));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.roundRect(0, 0, bw - 7, bh, [3, 2, 2, 3]);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // Корешок с золотыми полосками.
        ctx.fillStyle = lerpColor(N(cover, 0.4), '#120a0a', 0.3);
        ctx.beginPath();
        ctx.roundRect(0, 0, 9, bh, [3, 0, 0, 3]);
        ctx.fill();
        ctx.strokeStyle = N('#d9b25f', 0.35);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(1.6, 4.6);
        ctx.lineTo(7.4, 4.6);
        ctx.moveTo(1.6, bh - 4.6);
        ctx.lineTo(7.4, bh - 4.6);
        ctx.stroke();
        // Золотое тиснение на крышке.
        ctx.strokeStyle = N('#d9b25f', 0.4);
        ctx.lineWidth = 1.4;
        ctx.strokeRect(15, 3.2, bw - 27, bh - 6.4);
        ctx.fillStyle = N('#e2bd63', 0.35);
        ctx.beginPath();
        ctx.moveTo(bw * 0.5 - 2, bh * 0.5 - 4.6);
        ctx.lineTo(bw * 0.5 + 4.2, bh * 0.5);
        ctx.lineTo(bw * 0.5 - 2, bh * 0.5 + 4.6);
        ctx.lineTo(bw * 0.5 - 8.2, bh * 0.5);
        ctx.closePath();
        ctx.fill();
        // Кованая застёжка.
        if (hasClasp) {
          ctx.fillStyle = N('#9a9082', 0.35);
          ctx.strokeStyle = 'rgba(20, 14, 12, 0.8)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(bw - 14, bh * 0.5 - 3.4, 12, 6.8, 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      };
      tome(-26, 10, 54, 17, '#6d2634', 0, true);
      tome(-23, -6, 51, 16, '#2f4a35', 0.02, false);
      tome(-18, -22, 43, 15, '#3a2c4e', -0.06, true);
      // Алая закладка-лента.
      ctx.fillStyle = N('#a62a38', 0.35);
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(13, -8);
      ctx.lineTo(12, 20);
      ctx.lineTo(10, 16);
      ctx.lineTo(8, 21);
      ctx.closePath();
      ctx.fill();
      drawInteriorSparkle(ctx, 0, -38 + Math.sin(elapsed * 4) * 3, 9, '#ffe08a');
      return true;
    }

    if (prop.kind === 'royal_bouquet') {
      // Бронзовая ваза с золотым поясом и букет из бордовых, алых и кремовых роз.
      // Тень у основания.
      ctx.fillStyle = 'rgba(16, 11, 14, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 42, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Стебли и листья.
      ctx.strokeStyle = N('#3f6b3f', 0.4);
      ctx.lineWidth = 4;
      for (const [ex, ey] of [[-16, -54], [0, -70], [16, -56], [-6, -44], [9, -42]]) {
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.quadraticCurveTo(ex * 0.4, -26, ex, ey);
        ctx.stroke();
      }
      ctx.fillStyle = N('#4a7a45', 0.4);
      for (const [lx, ly, rot] of [[-17, -30, -0.7], [17, -32, 0.7], [-9, -20, -0.9], [11, -18, 0.9]]) {
        ctx.beginPath();
        ctx.ellipse(lx, ly, 10, 4.4, rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(24, 36, 22, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // Ваза: тёмная бронза с золотым поясом.
      const vase = () => {
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(14, -12);
        ctx.quadraticCurveTo(16, -6, 26, -2);
        ctx.quadraticCurveTo(30, 22, 14, 38);
        ctx.quadraticCurveTo(0, 44, -14, 38);
        ctx.quadraticCurveTo(-30, 22, -26, -2);
        ctx.quadraticCurveTo(-16, -6, -14, -12);
        ctx.closePath();
      };
      const vg = ctx.createLinearGradient(-28, 0, 28, 0);
      vg.addColorStop(0, N('#8d7a5f'));
      vg.addColorStop(0.35, N('#6a5843'));
      vg.addColorStop(0.7, N('#4a3c2d'));
      vg.addColorStop(1, N('#2f251b'));
      ctx.fillStyle = vg;
      vase();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Боковой блик вазы.
      ctx.strokeStyle = `rgba(255, 238, 204, ${(0.32 * (1 - night * 0.35)).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-19, 4);
      ctx.quadraticCurveTo(-22, 18, -13, 32);
      ctx.stroke();
      // Золотой пояс с заклёпками.
      ctx.fillStyle = N('#d9b25f', 0.35);
      ctx.beginPath();
      ctx.roundRect(-25, 6, 50, 7, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46, 32, 12, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 246, 220, 0.4)';
      ctx.beginPath();
      ctx.roundRect(-22, 7.4, 44, 1.8, 0.9);
      ctx.fill();
      for (const gx of [-16, 0, 16]) {
        ctx.fillStyle = N('#7a1f30', 0.35);
        ctx.beginPath();
        ctx.arc(gx, 9.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Горлышко с золотым ободком.
      ctx.fillStyle = N('#5a4a38');
      ctx.beginPath();
      ctx.roundRect(-17, -14, 34, 8, 3);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = N('#e2bd63', 0.35);
      ctx.beginPath();
      ctx.roundRect(-18, -15, 36, 4.4, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46, 32, 12, 0.8)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Розы: бордовые, алые, кремовые.
      const rose = (fx, fy, r, outer, mid, inner) => {
        ctx.fillStyle = N(outer, 0.4);
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + fx * 0.05;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * r * 0.62, fy + Math.sin(a) * r * 0.62, r * 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(30, 12, 16, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(fx, fy, r * 1.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = N(mid, 0.4);
        ctx.beginPath();
        ctx.arc(fx, fy, r * 0.66, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = N(inner, 0.35);
        ctx.beginPath();
        ctx.arc(fx - r * 0.1, fy - r * 0.1, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 240, 214, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(fx, fy, r * 0.5, Math.PI * 0.9, Math.PI * 1.6);
        ctx.stroke();
      };
      rose(-16, -56, 11, '#7a1f30', '#a8303f', '#c85a5e');
      rose(16, -58, 11, '#8a2434', '#b23a48', '#d06a68');
      rose(0, -72, 12, '#c9b98f', '#e6d9b8', '#f7efd8');
      rose(-5, -43, 9, '#6d2634', '#98303e', '#c2565a');
      rose(10, -43, 9, '#c9b98f', '#e2d3ae', '#f5ebd0');
      // Золотые ягодки-бусины.
      ctx.fillStyle = N('#e2bd63', 0.35);
      for (const [bx, by] of [[-2, -58], [7, -66], [-10, -68]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    return false;
  }

  _drawProp(ctx, prop, pulse, elapsed, night, ceilY = 128) {
    const hop = pulse > 0 ? Math.sin(pulse * Math.PI) * 16 : 0;
    const sc = 1 + Math.sin(pulse * Math.PI) * 0.14;
    ctx.save();
    ctx.translate(prop.x, prop.y - hop);
    ctx.scale(sc, sc);
    ctx.lineWidth = 2.4;
    // Предметы замка — своя средневековая отрисовка.
    if (this._drawCastleProp(ctx, prop, pulse, elapsed, night)) {
      ctx.restore();
      return;
    }

    if (prop.kind === 'royal_bed') {
      // Shared canopy bed in blush velvet, pearl pillows, gold finials and a heart quilt.
      ctx.fillStyle = '#b981a9'; ctx.strokeStyle = '#845776'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-70, -76, 140, 80, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5ee'; ctx.beginPath(); ctx.roundRect(-57, -72, 114, 30, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e7acd0'; ctx.beginPath(); ctx.roundRect(-64, -48, 128, 42, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e7ca82'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-78, -88); ctx.lineTo(-78, 10); ctx.moveTo(78, -88); ctx.lineTo(78, 10); ctx.moveTo(-78, -83); ctx.quadraticCurveTo(0, -112, 78, -83); ctx.stroke();
      for (const x of [-78, 78]) { ctx.fillStyle = '#f7d978'; ctx.beginPath(); ctx.arc(x, -91, 7, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff0c7'; ctx.beginPath(); ctx.moveTo(0, -38); ctx.bezierCurveTo(-15, -54, -26, -36, 0, -19); ctx.bezierCurveTo(26, -36, 15, -54, 0, -38); ctx.fill();
    } else if (prop.kind === 'royal_portrait') {
      ctx.fillStyle = '#f5e6ef'; ctx.strokeStyle = '#d9b766'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-43, -82, 86, 104, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d992bf'; ctx.beginPath(); ctx.ellipse(-14, -34, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c5dcef'; ctx.beginPath(); ctx.ellipse(15, -34, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff2b6'; ctx.beginPath(); ctx.arc(-14, -63, 6, 0, Math.PI * 2); ctx.arc(15, -63, 6, 0, Math.PI * 2); ctx.fill();
      drawInteriorSparkle(ctx, 31, -70 + Math.sin(elapsed * 3) * 2, 6, '#fff2af');
    } else if (prop.kind === 'royal_crown') {
      ctx.fillStyle = '#e6bd63'; ctx.strokeStyle = '#9e7530'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-34, -8, 68, 35, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, -7); ctx.lineTo(-42, -54); ctx.lineTo(-18, -32); ctx.lineTo(0, -68); ctx.lineTo(18, -32); ctx.lineTo(42, -54); ctx.lineTo(36, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const [x,c] of [[-21,'#74d6e7'],[0,'#f28db9'],[21,'#91d99b']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, -24, 6, 0, Math.PI * 2); ctx.fill(); }
      drawInteriorSparkle(ctx, 0, -78 + Math.sin(elapsed * 4) * 3, 7, '#fff5ae');
    } else if (prop.kind === 'royal_bouquet') {
      ctx.fillStyle = '#d8a0c0'; ctx.strokeStyle = '#9f6689'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-23, -12); ctx.lineTo(-18, 34); ctx.quadraticCurveTo(0, 44, 18, 34); ctx.lineTo(23, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5a9c69'; ctx.lineWidth = 4; for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(dx, -56 - Math.abs(dx)); ctx.stroke(); }
      for (const [x,y,c] of [[-14,-56,'#ff91bd'],[0,-72,'#fff3ce'],[14,-58,'#d6adff'],[0,-48,'#f5a3c9']]) {
        ctx.fillStyle = c; for (let k=0;k<5;k++){const a=k*Math.PI*2/5;ctx.beginPath();ctx.arc(x+Math.cos(a)*8,y+Math.sin(a)*8,6,0,Math.PI*2);ctx.fill();}
        ctx.fillStyle='#f3d26d';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
      }
    } else if (prop.kind === 'bunny') {
      // Пушистый белый кролик Энджел!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b0a6bd';
      ctx.beginPath(); ctx.ellipse(-7, -34, 5, 16, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(7, -34, 5, 16, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -10, 18, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -22, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.arc(0, -20, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b1b24';
      ctx.beginPath(); ctx.arc(-5, -24, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -24, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'teapot') {
      ctx.fillStyle = '#fff08a'; ctx.strokeStyle = '#c49621';
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -18, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(-28, -12); ctx.stroke();
    } else if (prop.kind === 'vanity') {
      // Fluttershy's gentle beauty vanity: mirror, tabletop, drawers and a flower jar.
      ctx.fillStyle = '#f6d6e5'; ctx.strokeStyle = '#a56f8e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-39, -61, 78, 52, 21); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dff5ef'; ctx.beginPath(); ctx.ellipse(0, -35, 24, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#a56f8e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -8); ctx.lineTo(-34, 39); ctx.moveTo(30, -8); ctx.lineTo(34, 39); ctx.stroke();
      ctx.fillStyle = '#fff4da'; ctx.beginPath(); ctx.roundRect(-45, -11, 90, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e9ad76'; ctx.beginPath(); ctx.roundRect(-13, -29, 11, 14, 4); ctx.fill();
      ctx.fillStyle = '#f4a5c8'; ctx.beginPath(); ctx.arc(0, -29, 7, 0, Math.PI * 2); ctx.fill();
      drawInteriorSparkle(ctx, 31, -72 + Math.sin(elapsed * 3) * 2, 6, '#fff08a');
    } else if (prop.kind === 'birdcage') {
      ctx.strokeStyle = '#d9b25f';
      const cordTop = Math.min(-40, ceilY - (prop.y - hop));
      ctx.beginPath(); ctx.moveTo(0, cordTop); ctx.lineTo(0, -28); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.roundRect(-22, -28, 44, 52, [22, 22, 6, 6]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5ec8ff';
      ctx.beginPath(); ctx.arc(0, 4, 10, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'apple_crate') {
      ctx.fillStyle = '#e03b3b';
      for (const [ax, ay] of [[-14, -22], [0, -26], [14, -22], [-7, -18], [7, -18]]) {
        ctx.beginPath(); ctx.arc(ax, ay, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#c98544'; ctx.strokeStyle = '#6e3d1a';
      ctx.beginPath(); ctx.roundRect(-26, -18, 52, 34, 6); ctx.fill(); ctx.stroke();
    } else if (prop.kind === 'cider_barrel') {
      ctx.fillStyle = '#b56e35'; ctx.strokeStyle = '#5c3114';
      ctx.beginPath(); ctx.roundRect(-22, -28, 44, 52, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#4a4e5c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(22, -12); ctx.moveTo(-22, 10); ctx.lineTo(22, 10); ctx.stroke();
    } else if (prop.kind === 'guitar') {
      ctx.fillStyle = '#f2b84b'; ctx.strokeStyle = '#7d4914';
      ctx.fillRect(-4, -38, 8, 28); ctx.strokeRect(-4, -38, 8, 28);
      ctx.beginPath(); ctx.arc(0, 6, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c3114';
      ctx.beginPath(); ctx.arc(0, 6, 5, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'cake_tower') {
      ctx.fillStyle = '#ff8ec6'; ctx.strokeStyle = '#c24885';
      ctx.beginPath(); ctx.roundRect(-34, 4, 68, 26, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8ce8e6';
      ctx.beginPath(); ctx.roundRect(-24, -18, 48, 24, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff08a';
      ctx.beginPath(); ctx.roundRect(-14, -36, 28, 20, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(0, -44, 8, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'gramophone') {
      ctx.fillStyle = '#b5723c'; ctx.strokeStyle = '#5c3114';
      ctx.beginPath(); ctx.roundRect(-22, 6, 44, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd966'; ctx.strokeStyle = '#b3861b';
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-24, -28); ctx.lineTo(20, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (prop.kind === 'candy_jar') {
      ctx.fillStyle = 'rgba(200,245,255,0.75)'; ctx.strokeStyle = '#72b8cc';
      ctx.beginPath(); ctx.roundRect(-16, -24, 32, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff69a8';
      for (const [cx, cy] of [[-6, -4], [6, -2], [0, -12], [-5, 6], [6, 6]]) {
        ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (prop.kind === 'magic_books') {
      const cols = ['#eb3d8e', '#528be8', '#9b59b6'];
      cols.forEach((c, i) => {
        ctx.fillStyle = c; ctx.strokeStyle = '#2d1c42';
        ctx.beginPath(); ctx.roundRect(-24 + i * 2, 4 - i * 14, 48 - i * 4, 13, 4); ctx.fill(); ctx.stroke();
      });
      drawInteriorSparkle(ctx, 0, -34 + Math.sin(elapsed * 4) * 3, 9, '#ff9ed2');
    } else if (prop.kind === 'telescope') {
      ctx.strokeStyle = '#5c361a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, 34); ctx.moveTo(0, 0); ctx.lineTo(18, 34); ctx.stroke();
      ctx.save(); ctx.rotate(-0.45);
      ctx.fillStyle = '#ffd966'; ctx.strokeStyle = '#9e7416'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-28, -9, 58, 18, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (prop.kind === 'owl') {
      // Деревянная напольная жёрдочка-стойка для Совелия!
      ctx.fillStyle = '#8c562c'; ctx.strokeStyle = '#4f2d14'; ctx.lineWidth = 2.4;
      ctx.fillRect(-4, 20, 8, 52); ctx.strokeRect(-4, 20, 8, 52);
      ctx.beginPath(); ctx.roundRect(-24, 16, 48, 7, 3.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-18, 68, 36, 7, 3.5); ctx.fill(); ctx.stroke();
      // Совелий (ушки, тельце, глаза и клювик!).
      ctx.fillStyle = '#a86e3c'; ctx.strokeStyle = '#5c361a';
      ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-16, -28); ctx.lineTo(-4, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(16, -28); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -2, 17, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath(); ctx.arc(-6, -8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b1b24';
      ctx.beginPath(); ctx.arc(-6, -8, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -8, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffae2b';
      ctx.beginPath(); ctx.moveTo(-3.5, -2); ctx.lineTo(3.5, -2); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    } else if (prop.kind === 'mannequin') {
      // Большой нарядный манекен на подиуме Рарити (основание на y=+98 -> ровно 416+98=514)!
      const mc = this.mannequinColors || { primary: '#2f80ed', secondary: '#ffffff', accent: '#ffe066' };
      const glow = 0.22 + 0.08 * Math.sin(elapsed * 2.8);
      // Мягкий луч прожектора от самого потолка!
      const beamTop = ceilY - prop.y;
      const beam = ctx.createLinearGradient(0, beamTop, 0, 102);
      beam.addColorStop(0, `rgba(255, 245, 190, ${glow})`);
      beam.addColorStop(1, 'rgba(255, 225, 250, 0.02)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-36, beamTop); ctx.lineTo(36, beamTop); ctx.lineTo(86, 102); ctx.lineTo(-86, 102);
      ctx.closePath(); ctx.fill();

      // Резная золотая стойка и круглая подставка точно на подиуме.
      ctx.strokeStyle = '#d4a328'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(0, 96); ctx.stroke();
      ctx.fillStyle = '#ffd966'; ctx.strokeStyle = '#9e7210'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 98, 34, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 92, 20, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Пышное многослойное платье на манекене (в цветах текущего наряда куколки!).
      ctx.fillStyle = mc.secondary; ctx.strokeStyle = lerpColor(mc.primary, '#261430', 0.48); ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-22, -2); ctx.lineTo(22, -2);
      ctx.quadraticCurveTo(54, 42, 62, 74);
      ctx.quadraticCurveTo(0, 86, -62, 74);
      ctx.quadraticCurveTo(-54, 42, -22, -2);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = mc.primary;
      ctx.beginPath();
      ctx.moveTo(-24, -58);
      ctx.quadraticCurveTo(0, -48, 24, -58);
      ctx.quadraticCurveTo(22, -26, 20, -4);
      ctx.quadraticCurveTo(50, 32, 54, 62);
      ctx.quadraticCurveTo(0, 74, -54, 62);
      ctx.quadraticCurveTo(-50, 32, -20, -4);
      ctx.quadraticCurveTo(-22, -26, -24, -58);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Поясок с крупным бантиком!
      ctx.fillStyle = mc.accent;
      ctx.beginPath(); ctx.roundRect(-24, -10, 48, 12, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-10, -4, 9, 6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10, -4, 9, 6, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = mc.secondary;
      ctx.beginPath(); ctx.arc(0, -4, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Жемчужные бусики и кремовая шейка-головка манекена с золотой короной!
      ctx.fillStyle = '#fff3e8'; ctx.strokeStyle = '#c49678'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-9, -76, 18, 22, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -90, 14, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const dx of [-14, -7, 0, 7, 14]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(dx, -54 + Math.cos(dx * 0.1) * 4, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffd94a'; ctx.strokeStyle = '#9e7210'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -104); ctx.lineTo(-14, -118); ctx.lineTo(-5, -110);
      ctx.lineTo(0, -122); ctx.lineTo(5, -110); ctx.lineTo(14, -118); ctx.lineTo(12, -104);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Пульсирующая звёздочка-подсказка «нажми, чтобы наряжать!»
      const spR = 11 + 3 * Math.sin(elapsed * 4.2);
      drawInteriorSparkle(ctx, 48, -76 + Math.sin(elapsed * 3) * 5, spR, '#ffe85c');
      drawInteriorSparkle(ctx, -48, -34 + Math.cos(elapsed * 2.6) * 4, spR * 0.65, '#ff8fd0');
    } else if (prop.kind === 'mirror') {
      // Напольные золотые ножки и фиолетовый бантик сверху!
      ctx.strokeStyle = '#e6bd4e'; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-34, 8); ctx.lineTo(-34, 88);
      ctx.moveTo(34, 8); ctx.lineTo(34, 88);
      ctx.moveTo(-40, 88); ctx.lineTo(-26, 88);
      ctx.moveTo(26, 88); ctx.lineTo(40, 88);
      ctx.stroke();
      ctx.fillStyle = lerpColor('#d9f6ff', '#8ea9c9', night * 0.45);
      ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 8, 28, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(8, 2); ctx.stroke();
      ctx.fillStyle = '#a86ee8'; ctx.strokeStyle = '#623699'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-9, -45, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, -45, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -45, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (prop.kind === 'cat') {
      // Пушистая белая кошечка Опал на розовой подушке!
      ctx.fillStyle = '#ff9ed2'; ctx.strokeStyle = '#c2528e';
      ctx.beginPath(); ctx.ellipse(0, 8, 28, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b0a6bd';
      ctx.beginPath(); ctx.arc(0, -6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9b59b6';
      ctx.beginPath(); ctx.arc(0, -19, 5, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'tank') {
      // Черепашка Танк (питомец Радуги Дэш) с очками-пилотами и вертолётиком-пропеллером!
      ctx.translate(0, Math.sin(elapsed * 4.2) * 5 - pulse * 14);
      ctx.fillStyle = '#5ab857';
      ctx.strokeStyle = '#2d662b';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 2, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8ee08a';
      ctx.beginPath(); ctx.arc(22, 2, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#73d8ff';
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(24, -1, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#70c2f0';
      ctx.lineWidth = 4;
      const span = 8 + Math.abs(Math.sin(elapsed * 26)) * 18;
      ctx.beginPath(); ctx.moveTo(-span, -20); ctx.lineTo(span, -20); ctx.stroke();
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -20); ctx.stroke();
    } else if (prop.kind === 'winona') {
      // Щенок Вайнона (питомец Эпплджек) с виляющим хвостиком!
      ctx.fillStyle = '#d98236';
      ctx.strokeStyle = '#6e3b10';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 6, 20, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath(); ctx.ellipse(6, 10, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d98236';
      ctx.beginPath(); ctx.arc(16, -8, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#333';
      ctx.beginPath(); ctx.arc(21, -10, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(26, -6, 3, 0, Math.PI * 2); ctx.fill();
      const wag = Math.sin(elapsed * 9 + pulse * 14) * 10;
      ctx.strokeStyle = '#d98236';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-18, 2); ctx.quadraticCurveTo(-28, -10 + wag, -24, -18 + wag); ctx.stroke();
    } else if (prop.kind === 'bakery') {
      // Пекарский столик Пинки Пай — вход в мини-игру «Пекарня Пинки Пай»!
      ctx.lineWidth = 2.4;
      ctx.fillStyle = '#c98a52'; ctx.strokeStyle = '#7a4a1d';
      ctx.beginPath(); ctx.roundRect(-34, 12, 9, 24, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(25, 12, 9, 24, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb3d6'; ctx.strokeStyle = '#c24885';
      ctx.beginPath(); ctx.roundRect(-44, -4, 88, 20, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6fb'; ctx.strokeStyle = '#d9679f';
      ctx.beginPath(); ctx.ellipse(-16, -14, 21, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd8ea';
      ctx.beginPath(); ctx.ellipse(-16, -17, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b5723c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(10, -46); ctx.stroke();
      ctx.fillStyle = '#ffe28a'; ctx.strokeStyle = '#b3861b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(12, -12); ctx.lineTo(16, -30); ctx.lineTo(34, -30); ctx.lineTo(38, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8ec6';
      ctx.beginPath(); ctx.arc(25, -34, 13, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(25, -48, 6, 0, Math.PI * 2); ctx.fill();
      drawInteriorSparkle(ctx, -34, -44 + Math.sin(elapsed * 3 + prop.x) * 3, 7, '#ffe27a');
      drawInteriorSparkle(ctx, 42, -26 + Math.sin(elapsed * 3.4 + prop.x) * 3, 6, '#ffffff');
    } else if (prop.kind === 'workshop') {
      // Верстак Эпплджек — вход в мини-игру «Стройка Эпплджек»!
      ctx.lineWidth = 2.4;
      ctx.fillStyle = '#c98a52'; ctx.strokeStyle = '#7a4a1d';
      ctx.beginPath(); ctx.roundRect(-36, 16, 9, 22, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(27, 16, 9, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a05b'; ctx.strokeStyle = '#7a4a1d';
      ctx.beginPath(); ctx.roundRect(-46, 4, 92, 16, 6); ctx.fill(); ctx.stroke();
      // чертёж на столе
      ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#b0723c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-22, 8, 42, 9, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#7fb8e8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-17, 12); ctx.lineTo(-5, 12); ctx.moveTo(-17, 12); ctx.lineTo(-17, 8); ctx.stroke();
      // домик-макет на столе
      ctx.fillStyle = '#fff1d6'; ctx.strokeStyle = '#7a4a1d'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(4, -22, 30, 26, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2574c'; ctx.strokeStyle = '#9c3a30';
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(19, -40); ctx.lineTo(38, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7fd3f5'; ctx.fillRect(11, -14, 8, 8);
      ctx.fillStyle = '#b5723c'; ctx.fillRect(24, -12, 7, 16);
      // молоток
      ctx.strokeStyle = '#b5723c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-22, -26); ctx.stroke();
      ctx.fillStyle = '#8a8fa0'; ctx.strokeStyle = '#4a4f60'; ctx.lineWidth = 2;
      ctx.save(); ctx.translate(-21, -28); ctx.rotate(0.35); ctx.beginPath(); ctx.roundRect(-14, -6, 28, 12, 3); ctx.fill(); ctx.stroke(); ctx.restore();
      drawInteriorSparkle(ctx, -40, -34 + Math.sin(elapsed * 3 + prop.x) * 3, 7, '#ffe27a');
      drawInteriorSparkle(ctx, 44, -28 + Math.sin(elapsed * 3.4 + prop.x) * 3, 6, '#ffffff');
    } else if (prop.kind === 'gummy') {
      // Крокодильчик Гамми (питомец Пинки Пай) с забавными большими глазами!
      ctx.fillStyle = '#6bd968';
      ctx.strokeStyle = '#2d7a2b';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 8, 20, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(16, 4, 13, 9, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b97aff';
      ctx.beginPath(); ctx.arc(16, -2, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b1345';
      ctx.beginPath(); ctx.arc(17.5, -2, 2.0, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === 'trophy') {
      // Золотой кубок Чудомолний!
      ctx.fillStyle = '#ffd942';
      ctx.strokeStyle = '#9e6b00';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -26); ctx.lineTo(16, -26); ctx.quadraticCurveTo(14, 0, 0, 4); ctx.quadraticCurveTo(-14, 0, -16, -26);
      ctx.fill(); ctx.stroke();
      ctx.fillRect(-5, 4, 10, 14); ctx.strokeRect(-5, 4, 10, 14);
      ctx.fillStyle = '#5c3c18';
      ctx.beginPath(); ctx.roundRect(-16, 18, 32, 12, 3); ctx.fill(); ctx.stroke();
    } else if (prop.kind === 'rainbow_pool') {
      // Радужный фонтанчик внутри Облачного дворца!
      const cols = ['#ff595e', '#ffca3a', '#52e06b', '#4cc9f0', '#b565f7'];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7ecae8';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 10, 44, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(0, 10, 36 - i * 6, 11 - i * 1.8, 0, 0, Math.PI * 2); ctx.fill();
      });
      const jet = 26 + Math.sin(elapsed * 5) * 6 + pulse * 18;
      ctx.strokeStyle = '#7de8ff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -jet); ctx.stroke();
    }
    ctx.restore();
  }
}
