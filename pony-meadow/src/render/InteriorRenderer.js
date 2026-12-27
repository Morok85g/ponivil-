import { INTERIOR_Z_MIN } from '../config/constants.js';
import { lerpColor, colorAlpha, hexToRgb } from './colorUtils.js';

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
const CASTLE_WIN = Object.freeze({ topY: 174, w: 104, h: 222 });
const CASTLE_WIN_RECT = Object.freeze({ dx: -74, dy: -20, w: 148, h: 282 });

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
  const r = Math.round(ra.r + (rb.r - ra.r) * t);
  const g = Math.round(ra.g + (rb.g - ra.g) * t);
  const bl = Math.round(ra.b + (rb.b - ra.b) * t);
  return `rgb(${r},${g},${bl})`;
}

export class InteriorRenderer {
  constructor() {
    this.propPulse = new Map();
    this._castleWinCache = new Map();
    this._castleStaticCache = new Map();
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
    const floorY = INTERIOR_Z_MIN - 14;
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
    const wallFillTop = interior.castle ? 50 : bTop;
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
    ctx.fillStyle = lerpColor(interior.trimColor, '#2b2440', night * 0.55);
    ctx.fillRect(-10, bTop, 36, bBot - bTop);
    ctx.fillRect(W - 26, bTop, 36, bBot - bTop);

    // 5. Плинтус.
    ctx.fillStyle = lerpColor(interior.trimColor, '#332c4d', night * 0.5);
    ctx.fillRect(0, floorY - 12, W, 16);

    // 6. Глубокий 2.5D-пол комнаты (от floorY до bBot, бесшовно в портрете!).
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, Math.max(760, bBot));
    floorGrad.addColorStop(0, lerpColor(interior.floorTop, '#514459', night * 0.42));
    floorGrad.addColorStop(1, lerpColor(interior.floorBot, '#382f42', night * 0.45));
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, W, bBot - floorY);

    // Детали пола (шахматная плитка в «Сахарном уголке», доски в остальных, коврик!).
    this._drawFloorDetails(ctx, interior, floorY, bBot, night);

    // 7. Двери: в замке — все двери комнаты (выход/соседняя комната/лестница), в домиках — одна выходная.
    if (interior.castle) this._drawCastleDoors(ctx, interior, night, elapsed);
    else this._drawExitDoor(ctx, interior, night, elapsed);

    // 8. Платформы внутри комнаты (диванчики, прилавок, горки сена, полки, подиум).
    for (const plat of interior.platforms) {
      const py = plat.z - plat.alt;
      this._drawInteriorPlatform(ctx, plat, py, night);
    }

    // 9. Живые интерактивные предметы и зверьки!
    // Замок: фиксированный потолок в мировых координатах (не зависит от viewport/зума).
    let ceilY = Math.min(128, bTop + 230);
    if (interior.castle) ceilY = 50;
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
    // Потолочный свод из дерева и зелёного плюща (поднимается выше в портрете!).
    const ceilY = Math.min(128, bTop + 230);
    ctx.fillStyle = lerpColor('#7a502c', '#362726', night * 0.55);
    ctx.fillRect(0, bTop, 1280, ceilY - bTop);
    ctx.fillStyle = lerpColor('#63b848', '#265232', night * 0.55);
    for (let x = 30; x <= 1250; x += 64) {
      ctx.beginPath();
      ctx.arc(x, ceilY, 36 + (x % 3) * 6, 0, Math.PI);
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
    // Потолочные деревянные стропила и вертикальные доски!
    const ceilY = Math.min(130, bTop + 230);
    ctx.strokeStyle = lerpColor('#b0753c', '#523929', night * 0.5);
    ctx.lineWidth = 2.4;
    for (let x = 48; x < 1240; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, ceilY - 4); ctx.lineTo(x, floorY); ctx.stroke();
    }
    ctx.fillStyle = lerpColor('#8c4f24', '#38221d', night * 0.55);
    ctx.fillRect(0, bTop, 1280, ceilY - bTop);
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
    const ceilY = Math.min(126, bTop + 230);
    // Нежные полосатые обои пекарни!
    ctx.fillStyle = lerpColor('#ffd1e8', '#5e4666', night * 0.48);
    for (let x = 0; x < 1280; x += 64) {
      ctx.fillRect(x, ceilY - 8, 32, floorY - ceilY + 8);
    }
    // Розовый потолок-глазурь с разноцветной посыпкой!
    ctx.fillStyle = lerpColor('#ff7ec0', '#693459', night * 0.55);
    ctx.fillRect(0, bTop, 1280, ceilY - bTop);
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
    // Сводчатый зелёно-древесный потолок.
    const ceilY = Math.min(126, bTop + 230);
    ctx.fillStyle = lerpColor('#5c361a', '#261816', night * 0.55);
    ctx.fillRect(0, bTop, 1280, ceilY - bTop);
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
    // Полосатый роял-купол «Карусель» сверху!
    const ceilY = Math.min(132, bTop + 230);
    const cols = ['#ff9ed2', '#ffffff', '#b388eb', '#ffffff'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = lerpColor(cols[i % cols.length], '#483b66', night * 0.5);
      ctx.fillRect(i * 80, bTop, 80, ceilY - bTop);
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
    const ceilY = Math.min(126, bTop + 230);
    // Голубой небесный потолок-свод с облачной каймой!
    ctx.fillStyle = lerpColor('#9ee2ff', '#2c486e', night * 0.58);
    ctx.fillRect(0, bTop, 1280, ceilY - bTop);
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
    const ceilY = Math.min(122, bTop + 228);
    const rose = lerpColor('#d992bf', '#684868', night * .48);
    const gold = lerpColor('#e5bd68', '#806146', night * .42);
    // A vaulted, pearl-pink royal salon with gold ribs and a crown-like ceiling band.
    ctx.fillStyle = lerpColor('#f8e6f3', '#554662', night * .46);
    ctx.fillRect(0, bTop, 1280, floorY - bTop);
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
    ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(640, bTop + 20); ctx.lineTo(640, 195); ctx.stroke();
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
    if (this._castleWinCache.size >= 16) this._castleWinCache.clear();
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
    // Замок: фиксированный потолок в мировых координатах (не зависит от viewport/зума).
    const ceilY = room.castle ? 50 : Math.min(128, bTop + 230);
    const y0 = -850;
    const h = floorY - y0;
    const ws = viewport.worldScale * viewport.dpr;
    const ps = ws >= 1.5 ? 2 : ws >= 1.05 ? 1.5 : 1;
    const bucket = night < 0.25 ? 0 : night < 0.5 ? 1 : night < 0.75 ? 2 : 3;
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

    // Факелы: пламя с мерцанием (поверх кэша).
    const torchesDyn = Array.isArray(room.torches) ? room.torches : [];
    const wallStart2 = ceilY + 19;
    for (const t of torchesDyn) {
      const tx = t.x;
      const ty = wallStart2 + (t.offsetY || 50);
      const flicker = 0.85 + 0.15 * Math.sin(elapsed * 8 + tx * 0.1);
      const flameH = (night < 0.25 ? 32 : night < 0.5 ? 38 : night < 0.75 ? 44 : 50) * flicker;
      const flameW = (night < 0.25 ? 20 : night < 0.5 ? 24 : night < 0.75 ? 28 : 32) * flicker;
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

    // Люстра под сводом.
    const gold = lerpColor(room.trimColor || '#b88a54', '#fff1be', night * 0.25);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, ceilY + 16);
    ctx.lineTo(640, 176);
    ctx.stroke();
    ctx.fillStyle = lerpColor('#fff1be', '#d19acb', night * 0.4);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 186, 28 + Math.sin(elapsed * 2) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const dx of [-64, -34, 34, 64]) {
      ctx.beginPath();
      ctx.moveTo(640, 186);
      ctx.lineTo(640 + dx, 214);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(640 + dx, 218, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    for (const x of [335, 560, 800, 1010]) drawInteriorSparkle(ctx, x, 420 + Math.sin(elapsed * 1.7 + x) * 2, 5, '#fff0ab');
  }

  /** Статичная каменная стена + свод для offscreen-кэша. */
  _drawCastleWallStatic(c, room, y0, floorY, ceilY, night) {
    const trim = lerpColor(room.trimColor || '#b88a54', '#2b2440', night * 0.55);
    const gold = lerpColor(room.trimColor || '#b88a54', '#fff1be', night * 0.25);
    const wallTop = lerpColor(room.wallTop, '#564f78', night * 0.45);
    const wallBot = lerpColor(room.wallBot, '#433c61', night * 0.45);
    const ceilTop = lerpColor(room.ceilingTop || room.wallBot, '#3f3859', night * 0.5);
    c.clearRect(0, y0, 1280, floorY - y0 + 100);

    // Фон стены.
    c.fillStyle = lerpColor(room.wallBot, '#3a3556', night * 0.5);
    c.fillRect(0, 0, 1280, floorY);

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
    const wg = c.createLinearGradient(0, wallStart, 0, floorY);
    wg.addColorStop(0, wallTop);
    wg.addColorStop(1, wallBot);
    c.fillStyle = wg;
    c.fillRect(0, wallStart, 1280, floorY - wallStart);

    // Кладка: блоки с объёмом.
    const blockW = 112, blockH = 48;
    for (let y = wallStart; y < floorY; y += blockH) {
      const row = Math.floor((y - wallStart) / blockH);
      const off = (row % 2) * (blockW / 2);
      for (let x = -blockW; x < 1280 + blockW; x += blockW) {
        const bx = x + off;
        const by = y;
        const h = castleHash(bx * 37 + by * 13);
        const v = (h % 100) / 100;
        const warm = (h % 2) === 0;
        const colBase = warm ? mixColor(wallTop, '#d8c8a8', v * 0.12) : mixColor(wallTop, '#a8b8c8', v * 0.12);
        const col = mixColor(colBase, wallBot, 0.32 + v * 0.22);
        c.fillStyle = col;
        c.fillRect(bx + 2, by + 2, blockW - 4, blockH - 4);
        // Фаска: светлый верхний/левый край.
        c.fillStyle = 'rgba(255,255,255,0.10)';
        c.fillRect(bx + 2, by + 2, blockW - 4, 4);
        c.fillRect(bx + 2, by + 2, 4, blockH - 4);
        // Тёмный нижний/правый край.
        c.fillStyle = 'rgba(30,24,50,0.14)';
        c.fillRect(bx + 2, by + blockH - 6, blockW - 4, 4);
        c.fillRect(bx + blockW - 6, by + 2, 4, blockH - 4);
        // Редкие сколы.
        if (h % 9 === 0) {
          c.fillStyle = 'rgba(30,24,50,0.10)';
          c.beginPath();
          c.moveTo(bx + blockW - 4, by + 2);
          c.lineTo(bx + blockW - 4, by + 12);
          c.lineTo(bx + blockW - 14, by + 2);
          c.closePath();
          c.fill();
        }
      }
    }

    // Швы (углублённые).
    c.strokeStyle = 'rgba(40,30,60,0.32)';
    c.lineWidth = 2.2;
    for (let y = wallStart; y <= floorY; y += blockH) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke();
    }
    for (let y = wallStart; y < floorY; y += blockH) {
      const row = Math.floor((y - wallStart) / blockH);
      const off = (row % 2) * (blockW / 2);
      for (let x = -blockW + off; x < 1280; x += blockW) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + blockH); c.stroke();
      }
    }

    // Бордюр под сводом.
    c.fillStyle = trim;
    c.fillRect(0, wallStart - 2, 1280, 14);
    c.fillStyle = gold;
    c.fillRect(0, wallStart + 12, 1280, 4);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, wallStart - 2, 1280, 3);

    // Пилоны/колонны (2-4 на комнату).
    const pylonXs = room.id === 'castle_hall' ? [300, 640, 980] : [320, 640, 960];
    for (const x of pylonXs) {
      // База.
      c.fillStyle = lerpColor(room.wallBot, '#2b2440', night * 0.5);
      c.fillRect(x - 26, floorY - 30, 52, 30);
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fillRect(x - 26, floorY - 30, 52, 4);
      // Ствол.
      const pg = c.createLinearGradient(x - 18, 0, x + 18, 0);
      pg.addColorStop(0, lerpColor(room.wallTop, '#564f78', night * 0.45));
      pg.addColorStop(0.5, lerpColor(room.wallTop, '#ffffff', 0.12));
      pg.addColorStop(1, lerpColor(room.wallTop, '#564f78', night * 0.45));
      c.fillStyle = pg;
      c.fillRect(x - 18, wallStart + 20, 36, floorY - wallStart - 50);
      // Капитель.
      c.fillStyle = gold;
      c.fillRect(x - 30, wallStart + 8, 60, 14);
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.fillRect(x - 30, wallStart + 8, 60, 4);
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
    const spotAlpha = night < 0.25 ? 0.22 : night < 0.5 ? 0.18 : night < 0.75 ? 0.14 : 0.10;
    for (const wx of winXs) {
      const gy = wallStart + 40;
      const gr = c.createRadialGradient(wx, gy, 30, wx, gy, 200);
      gr.addColorStop(0, `rgba(255, 220, 140, ${spotAlpha})`);
      gr.addColorStop(0.5, `rgba(255, 200, 100, ${spotAlpha * 0.5})`);
      gr.addColorStop(1, 'rgba(255, 200, 100, 0)');
      c.fillStyle = gr;
      c.fillRect(wx - 200, gy - 200, 400, 400);
    }

    // Факелы (статика: кронштейн, чаша, тёплое пятно).
    const torches = Array.isArray(room.torches) ? room.torches : [];
    const torchAlpha = night < 0.25 ? 0.3 : night < 0.5 ? 0.5 : night < 0.75 ? 0.7 : 0.9;
    for (const t of torches) {
      const tx = t.x;
      const ty = wallStart + (t.offsetY || 50);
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

  _drawCastleFloor(ctx, room, floorY, bBot, night) {
    const tileA = lerpColor(room.floorTop, '#514459', night * 0.42);
    const tileB = lerpColor(room.floorBot, '#382f42', night * 0.45);
    const trim = lerpColor(room.trimColor || '#b88a54', '#5b4a68', night * 0.4);
    // Шахматная мраморная плитка в перспективе.
    const size = 80;
    const rows = Math.ceil((bBot - floorY) / 40) + 1;
    for (let row = 0; row < rows; row++) {
      for (let col = -1; col < 18; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? tileA : tileB;
        ctx.fillRect(col * size, floorY + row * 40, size, 40);
      }
    }
    // Лёгкие швы.
    ctx.strokeStyle = `rgba(90, 70, 110, ${(0.18 * (1 - night * 0.4)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    for (let y = floorY; y < bBot; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }
    // Золотая дорожка-ковёр к дверям.
    ctx.fillStyle = lerpColor(room.wallBot, '#564663', night * 0.4);
    ctx.beginPath();
    ctx.roundRect(392, floorY + 14, 496, bBot - floorY - 14, 86);
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(412, floorY + 28, 456, bBot - floorY - 42, 72);
    ctx.stroke();
    ctx.fillStyle = '#fff4d2';
    ctx.beginPath();
    ctx.moveTo(640, floorY + 58);
    ctx.bezierCurveTo(615, floorY + 31, 594, floorY + 63, 640, floorY + 101);
    ctx.bezierCurveTo(686, floorY + 63, 665, floorY + 31, 640, floorY + 58);
    ctx.fill();
  }

  _drawCastleDoors(ctx, room, night, elapsed) {
    const floorY = INTERIOR_Z_MIN - 14;
    const trim = lerpColor(room.trimColor || '#b88a54', '#3b2e4d', night * 0.45);
    const doors = Array.isArray(room.doors) ? room.doors : [];
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const d of doors) {
      const hw = d.width * 0.5;
      if (d.kind === 'stairs') {
        // Лестница на верхний этаж (пока заглушка «Скоро»).
        const baseX = d.x - hw;
        const stepN = 7;
        for (let i = 0; i < stepN; i++) {
          const sx = baseX + (i * d.width) / stepN;
          const sy = floorY - 16 - i * 20;
          ctx.fillStyle = lerpColor(i % 2 === 0 ? room.floorTop : room.floorBot, '#3d3456', night * 0.45);
          ctx.strokeStyle = trim;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(sx, sy, d.width - (i * d.width) / stepN + 4, 20, 4);
          ctx.fill();
          ctx.stroke();
        }
        // Перила-столбик и мягкое сияние-заглушка.
        ctx.strokeStyle = lerpColor(room.trimColor || '#b88a54', '#fff1be', night * 0.3);
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(baseX + 6, floorY - 16);
        ctx.lineTo(baseX + d.width + 6, floorY - 152);
        ctx.stroke();
        ctx.fillStyle = lerpColor(trim, '#2a2440', night * 0.3);
        ctx.strokeStyle = '#ffe28a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(d.x - 46, d.y - 30, 92, 34, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.font = '700 17px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Скоро', d.x, d.y - 12);
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
        const sp = 7 + Math.sin(elapsed * 3.8 + d.x) * 2.2;
        drawInteriorSparkle(ctx, d.x, d.y + 22, sp, d.accent || '#c9b6ff');
        continue;
      }
      // Коврик у двери.
      ctx.fillStyle = lerpColor('#8fe060', '#386e42', night * 0.5);
      ctx.beginPath();
      ctx.ellipse(d.x, floorY + 12, hw + 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Арочная рама.
      const doorH = d.height || 148;
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.roundRect(d.x - hw - 8, d.y - doorH * 0.5 - 6, d.width + 16, floorY - (d.y - doorH * 0.5) + 6, [hw + 8, hw + 8, 2, 2]);
      ctx.fill();
      const doorFill = d.kind === 'exit' ? '#c9884c' : '#b56fb8';
      ctx.fillStyle = lerpColor(doorFill, '#56436e', night * 0.42);
      ctx.strokeStyle = lerpColor(room.trimColor || '#f5dda0', '#8c7ea8', night * 0.3);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(d.x - hw, d.y - doorH * 0.5, d.width, floorY - (d.y - doorH * 0.5), [hw, hw, 2, 2]);
      ctx.fill();
      ctx.stroke();
      // Окошко-арка и ручка.
      ctx.fillStyle = d.kind === 'exit'
        ? lerpColor('#9ee8ff', '#ffe28a', Math.min(1, night * 1.4))
        : lerpColor('#fff1c4', '#e9c6a0', night * 0.4);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(d.x, d.y - 22, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (d.kind === 'room') {
        // Створки и герб-искорка.
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - doorH * 0.5 + 8);
        ctx.lineTo(d.x, floorY - 2);
        ctx.stroke();
        drawInteriorSparkle(ctx, d.x, d.y - 22, 7 + Math.sin(elapsed * 3.2) * 1.8, '#ffe28a');
      }
      ctx.fillStyle = '#ffe052';
      ctx.beginPath();
      ctx.arc(d.x + hw - 16, d.y + 18, 6, 0, Math.PI * 2);
      ctx.fill();
      const sPulse = 7.5 + Math.sin(elapsed * 4.2 + d.x) * 2.5;
      drawInteriorSparkle(ctx, d.x + hw - 16, d.y + 4, sPulse, d.accent || '#fff280');
      // Табличка с названием двери.
      if (d.label) {
        ctx.fillStyle = lerpColor(trim, '#2a2440', night * 0.3);
        ctx.strokeStyle = d.accent || '#ffe28a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(d.x - hw - 6, d.y - doorH * 0.5 - 40, d.width + 12, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.font = '700 15px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.label, d.x, d.y - doorH * 0.5 - 26);
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
      }
    }
    ctx.restore();
  }

  _drawFloorDetails(ctx, interior, floorY, bBot, night) {
    if (interior.castle) {
      this._drawCastleFloor(ctx, interior, floorY, bBot, night);
      return;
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

  _drawExitDoor(ctx, interior, night, elapsed) {
    const d = interior.exitDoor;
    const hw = d.width * 0.5;
    const floorY = INTERIOR_Z_MIN - 14;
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

  _drawProp(ctx, prop, pulse, elapsed, night, ceilY = 128) {
    const hop = pulse > 0 ? Math.sin(pulse * Math.PI) * 16 : 0;
    const sc = 1 + Math.sin(pulse * Math.PI) * 0.14;
    ctx.save();
    ctx.translate(prop.x, prop.y - hop);
    ctx.scale(sc, sc);
    ctx.lineWidth = 2.4;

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
