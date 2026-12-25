import { swayWave } from '../core/Motion.js';
import { lerpColor } from './colorUtils.js';
import { drawSoftShadow } from './LightShadow.js?v=shadow-3';

/**
 * Богатая архитектура Понивилля, густой многослойный Вечнозелёный лес и
 * анимированные физические аттракционы (Бета 5).
 * Все имена уникальны (префикс `drawPv`), каждая дуга рисуется через свой `beginPath()`.
 */

const PV_RAINBOW = ['#ff595e', '#ff924c', '#ffca3a', '#52e06b', '#4cc9f0', '#9b5de5'];

/** Универсальный уютный фахверковый домик Понивилля (4 типа крыш, лавки, вывески-иконки, башенки!). */
export function drawPvTownHouse(ctx, x, y, opts, night) {
  const {
    s = 1.0,
    w = 158,
    h = 112,
    roofH = 92,
    wall = '#fff1d6',
    roof = '#e8b954',
    roofType = 'thatch', // 'thatch' | 'gable' | 'dome' | 'tower'
    door = '#9b6bc9',
    trim = '#7d522e',
    awning = null, // [colA, colB]
    sign = null, // 'cup' | 'book' | 'flower' | 'mail' | 'hat' | 'clock' | 'cone' | 'bow' | 'toy'
    twoStory = false,
    chimney = 1, // -1 | 0 | 1
    isBack = false,
  } = opts || {};

  // Мягкая тень у основания домика (дальний ряд — слабее, он глубже в сцене).
  drawSoftShadow(ctx, x, y + 4 * s, w * 0.6 * s, 16 * s, isBack ? 0.2 : 0.32, w * 0.14 * s);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const dim = isBack ? 0.22 : 0;
  const wallC = lerpColor(lerpColor(wall, '#c7d2e8', dim), '#757599', night * 0.56);
  const roofC = lerpColor(lerpColor(roof, '#9aa5c4', dim), '#4a4369', night * 0.58);
  const trimC = lerpColor(lerpColor(trim, '#6a708a', dim), '#322938', night * 0.6);
  const doorC = lerpColor(door, '#473663', night * 0.56);
  const winC = lerpColor('#7fd4f7', '#ffe285', Math.min(1, night * 1.45));
  const hw = w * 0.5;
  const wallH = twoStory ? h * 1.42 : h;

  // Труба.
  if (chimney !== 0) {
    const chx = chimney * (hw * 0.52);
    ctx.fillStyle = lerpColor('#c97a63', '#5c3c45', night * 0.55);
    ctx.strokeStyle = trimC;
    ctx.lineWidth = 2.4;
    ctx.fillRect(chx - 10, -wallH - roofH * 0.92, 20, roofH * 0.6);
    ctx.strokeRect(chx - 10, -wallH - roofH * 0.92, 20, roofH * 0.6);
    ctx.fillRect(chx - 13, -wallH - roofH * 0.96, 26, 7);
  }

  // Основной корпус стены.
  ctx.fillStyle = wallC;
  ctx.strokeStyle = trimC;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-hw, -wallH, w, wallH, [10, 10, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Каменный цоколь внизу.
  ctx.fillStyle = lerpColor('#c2c7d4', '#4a4e66', night * 0.58);
  ctx.fillRect(-hw, -14, w, 14);

  // Фахверковые деревянные балки!
  ctx.strokeStyle = trimC;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-hw + 12, -wallH); ctx.lineTo(-hw + 12, 0);
  ctx.moveTo(hw - 12, -wallH); ctx.lineTo(hw - 12, 0);
  if (twoStory) {
    const midY = -wallH * 0.52;
    ctx.moveTo(-hw, midY); ctx.lineTo(hw, midY);
    ctx.moveTo(-hw + 12, midY); ctx.lineTo(-hw + 38, -wallH);
    ctx.moveTo(hw - 12, midY); ctx.lineTo(hw - 38, -wallH);
  }
  ctx.stroke();

  // Крыша (4 разных силуэта для настоящего живого Понивилля!).
  ctx.fillStyle = roofC;
  ctx.strokeStyle = trimC;
  ctx.lineWidth = 3.0;
  if (roofType === 'thatch') {
    ctx.beginPath();
    ctx.moveTo(-hw - 18, -wallH + 6);
    ctx.bezierCurveTo(-hw - 6, -wallH - roofH * 0.72, -hw * 0.3, -wallH - roofH, 0, -wallH - roofH * 1.04);
    ctx.bezierCurveTo(hw * 0.3, -wallH - roofH, hw + 6, -wallH - roofH * 0.72, hw + 18, -wallH + 6);
    ctx.quadraticCurveTo(0, -wallH + 16, -hw - 18, -wallH + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Полоски соломы.
    ctx.strokeStyle = 'rgba(110, 74, 24, 0.22)';
    ctx.lineWidth = 2;
    for (const dx of [-0.55, -0.22, 0.22, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(dx * hw, -wallH + 8);
      ctx.quadraticCurveTo(dx * hw * 0.4, -wallH - roofH * 0.55, 0, -wallH - roofH);
      ctx.stroke();
    }
  } else if (roofType === 'dome') {
    ctx.beginPath();
    ctx.moveTo(-hw - 16, -wallH + 4);
    ctx.quadraticCurveTo(-hw - 14, -wallH - roofH, 0, -wallH - roofH * 1.08);
    ctx.quadraticCurveTo(hw + 14, -wallH - roofH, hw + 16, -wallH + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7cf4d';
    ctx.beginPath(); ctx.arc(0, -wallH - roofH * 1.1, 6, 0, Math.PI * 2); ctx.fill();
  } else if (roofType === 'tower') {
    ctx.beginPath();
    ctx.moveTo(-hw - 14, -wallH + 4);
    ctx.lineTo(0, -wallH - roofH * 1.45);
    ctx.lineTo(hw + 14, -wallH + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff69a8';
    ctx.beginPath();
    ctx.moveTo(0, -wallH - roofH * 1.45);
    ctx.lineTo(20, -wallH - roofH * 1.38);
    ctx.lineTo(0, -wallH - roofH * 1.3);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-hw - 20, -wallH + 6);
    ctx.lineTo(0, -wallH - roofH);
    ctx.lineTo(hw + 20, -wallH + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Чердачное круглое оконце.
  ctx.fillStyle = winC;
  ctx.strokeStyle = trimC;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -wallH - roofH * 0.36, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Арочная дверь (только для переднего ряда).
  if (!isBack) {
    ctx.fillStyle = doorC;
    ctx.beginPath(); ctx.roundRect(-20, -64, 40, 64, [20, 20, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd952';
    ctx.beginPath(); ctx.arc(11, -30, 3.6, 0, Math.PI * 2); ctx.fill();
  }

  // Окна со ставнями и цветочными ящиками.
  const drawWin = (wx, wy, rw = 24, rh = 28) => {
    ctx.fillStyle = winC;
    ctx.strokeStyle = trimC;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(wx - rw * 0.5, wy - rh * 0.5, rw, rh, [rw * 0.45, rw * 0.45, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, wy - rh * 0.5); ctx.lineTo(wx, wy + rh * 0.5); ctx.moveTo(wx - rw * 0.5, wy); ctx.lineTo(wx + rw * 0.5, wy); ctx.stroke();
    if (!isBack) {
      // Цветочный ящик под окном.
      ctx.fillStyle = '#9c6234';
      ctx.fillRect(wx - rw * 0.6, wy + rh * 0.48, rw * 1.2, 7);
      ctx.fillStyle = '#ff7eb8';
      for (const fx of [-7, 0, 7]) {
        ctx.beginPath(); ctx.arc(wx + fx, wy + rh * 0.44, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  if (w >= 126) {
    drawWin(-hw * 0.58, -46);
    drawWin(hw * 0.58, -46);
  }
  if (twoStory) {
    drawWin(-hw * 0.48, -wallH * 0.76, 22, 26);
    drawWin(0, -wallH * 0.76, 22, 26);
    drawWin(hw * 0.48, -wallH * 0.76, 22, 26);
  }

  // Полосатый навес (для кафе, кондитерских, цветочной и книжной лавки!).
  if (awning && !isBack) {
    const ay = -78;
    const aw = w + 12;
    const stripes = 6;
    const sw = aw / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = lerpColor(i % 2 === 0 ? awning[0] : awning[1], '#4a4e6b', night * 0.5);
      ctx.beginPath();
      ctx.roundRect(-aw * 0.5 + i * sw, ay, sw, 20, [0, 0, 8, 8]);
      ctx.fill();
    }
  }

  // Вывеска с иконкой (без текста — понятно 5-летнему ребёнку!).
  if (sign && !isBack) {
    const sy = twoStory ? -wallH * 0.54 : -wallH - 2;
    ctx.fillStyle = '#fff9eb';
    ctx.strokeStyle = trimC;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, sy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (sign === 'cup') {
      ctx.fillStyle = '#8c5230'; ctx.beginPath(); ctx.roundRect(-6, sy - 4, 12, 9, [1, 1, 5, 5]); ctx.fill();
    } else if (sign === 'book') {
      ctx.fillStyle = '#6c5ce7'; ctx.fillRect(-7, sy - 6, 14, 12);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(-2, sy - 6, 4, 12);
    } else if (sign === 'flower') {
      ctx.fillStyle = '#ff69a8';
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 5, sy + Math.sin(a) * 5, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffe047'; ctx.beginPath(); ctx.arc(0, sy, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (sign === 'mail') {
      ctx.fillStyle = '#7de8ff'; ctx.fillRect(-8, sy - 5, 16, 10);
      ctx.strokeStyle = '#2576b5'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-8, sy - 5); ctx.lineTo(0, sy + 1); ctx.lineTo(8, sy - 5); ctx.stroke();
    } else if (sign === 'clock') {
      ctx.strokeStyle = '#c48400'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(0, sy - 8); ctx.moveTo(0, sy); ctx.lineTo(6, sy + 2); ctx.stroke();
    } else if (sign === 'cone') {
      ctx.fillStyle = '#e0a96d'; ctx.beginPath(); ctx.moveTo(-5, sy); ctx.lineTo(5, sy); ctx.lineTo(0, sy + 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff85c0'; ctx.beginPath(); ctx.arc(0, sy - 3, 6, 0, Math.PI * 2); ctx.fill();
    } else if (sign === 'hat') {
      ctx.fillStyle = '#9b5de5'; ctx.beginPath(); ctx.ellipse(0, sy + 4, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-6, sy - 6, 12, 10, 4); ctx.fill();
    } else if (sign === 'bow') {
      ctx.fillStyle = '#ff5983';
      ctx.beginPath(); ctx.ellipse(-5, sy, 5, 3.8, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, sy, 5, 3.8, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (sign === 'toy') {
      ctx.fillStyle = '#ffd644';
      ctx.beginPath(); ctx.arc(0, sy, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/** Доработанный каноничный «Сахарный уголок» с шоколадной крышей-глазурью и башенкой-кексом со свечами! */
export function drawPvSugarcubeCanon(ctx, x, y, night, elapsed) {
  drawSoftShadow(ctx, x, y + 4, 116, 24, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const wall = lerpColor('#fff2dc', '#8f849e', night * 0.52);
  const choc = lerpColor('#8f4f32', '#4a2926', night * 0.56);
  const icing = lerpColor('#fffafc', '#b8b3cc', night * 0.48);
  const pink = lerpColor('#ff7ec0', '#7a3b66', night * 0.55);
  const mint = lerpColor('#7de8e0', '#3f6e78', night * 0.55);
  const trim = lerpColor('#7d4930', '#3d2424', night * 0.58);
  const win = lerpColor('#ffb8df', '#ffe694', Math.min(1, night * 1.4));

  // Фиолетовая труба с глазурью слева!
  ctx.fillStyle = lerpColor('#9b6bc9', '#4f3870', night * 0.55);
  ctx.strokeStyle = trim; ctx.lineWidth = 2.6;
  ctx.fillRect(-124, -310, 26, 95); ctx.strokeRect(-124, -310, 26, 95);
  ctx.fillStyle = icing;
  ctx.beginPath(); ctx.roundRect(-130, -318, 38, 14, 7); ctx.fill(); ctx.stroke();

  // Башенка-кекс справа (жёлтая гофра + розовая шапочка + 3 свечки!).
  ctx.fillStyle = pink;
  ctx.beginPath(); ctx.roundRect(52, -262, 108, 124, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lerpColor('#ffe066', '#8c7a38', night * 0.5);
  ctx.beginPath();
  ctx.moveTo(42, -258); ctx.lineTo(170, -258); ctx.lineTo(156, -214); ctx.lineTo(56, -214);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pink;
  ctx.beginPath();
  ctx.moveTo(36, -256); ctx.bezierCurveTo(38, -326, 174, -326, 176, -256);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Посыпка на кексе и 3 горящие свечки!
  const sp = ['#fff066', '#7de8e8', '#ffffff', '#b388ff'];
  sp.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(64 + i * 26, -278 - (i % 2) * 14, 5, 0, Math.PI * 2); ctx.fill();
  });
  for (const cx of [82, 106, 130]) {
    ctx.fillStyle = '#b388ff'; ctx.fillRect(cx - 4, -334, 8, 28); ctx.strokeRect(cx - 4, -334, 8, 28);
    ctx.fillStyle = '#ffe047';
    ctx.beginPath(); ctx.ellipse(cx, -342 + Math.sin(elapsed * 8 + cx) * 1.5, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = win;
  ctx.beginPath(); ctx.roundRect(88, -198, 36, 46, [18, 18, 4, 4]); ctx.fill(); ctx.stroke();

  // Основной пряничный фахверковый 1-й этаж.
  ctx.fillStyle = wall;
  ctx.beginPath(); ctx.roundRect(-146, -152, 292, 152, [14, 14, 2, 2]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = mint;
  ctx.fillRect(-146, -152, 292, 18);

  // Шоколадная покатая крыша с белой волнистой глазурью!
  ctx.fillStyle = choc;
  ctx.beginPath();
  ctx.moveTo(-168, -148); ctx.quadraticCurveTo(-110, -242, -20, -256);
  ctx.lineTo(68, -244); ctx.quadraticCurveTo(130, -220, 168, -148);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = icing;
  for (let ix = -152; ix <= 152; ix += 30) {
    ctx.beginPath(); ctx.arc(ix, -148, 16, 0, Math.PI); ctx.fill();
  }
  // Цветная посыпка-драже на шоколаде.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = sp[i % sp.length];
    ctx.beginPath(); ctx.arc(-110 + i * 32, -188 - (i % 3) * 14, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Две конфетно-полосатые колонны вокруг входной двери (`x=0, y=-56`)!
  for (const sx of [-52, 52]) {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 8, -134, 16, 134); ctx.strokeRect(sx - 8, -134, 16, 134);
    ctx.fillStyle = '#ff5983';
    for (let sy = -126; sy < -8; sy += 22) ctx.fillRect(sx - 7, sy, 14, 9);
  }
  ctx.fillStyle = lerpColor('#e0438a', '#70224a', night * 0.55);
  ctx.strokeStyle = icing; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-38, -112, 76, 112, [38, 38, 0, 0]); ctx.fill(); ctx.stroke();

  // Круглые розовые окошки по бокам.
  ctx.fillStyle = win; ctx.strokeStyle = pink; ctx.lineWidth = 4;
  for (const wx of [-98, 98]) {
    ctx.beginPath(); ctx.arc(wx, -68, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** Доработанный каноничный Бутик «Карусель» с 2-м ярусом-ротондой, полосатыми козырьками и лошадками! */
export function drawPvBoutiqueCanon(ctx, x, y, night, elapsed) {
  drawSoftShadow(ctx, x, y + 4, 112, 24, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const wall = lerpColor('#f2ebff', '#877ea8', night * 0.5);
  const lilac = lerpColor('#a875d9', '#523873', night * 0.55);
  const pink = lerpColor('#ff85c0', '#7a3d66', night * 0.55);
  const gold = '#f5c742';
  const win = lerpColor('#66d9e8', '#ffe694', Math.min(1, night * 1.4));

  // 2-й ярус-ротонда с крошечными висящими карусельными лошадками!
  ctx.fillStyle = wall; ctx.strokeStyle = lilac; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.roundRect(-84, -278, 168, 96, 10); ctx.fill(); ctx.stroke();
  for (let i = -1; i <= 1; i++) {
    const hx = i * 44;
    const hy = -230 + Math.sin(elapsed * 3.5 + i * 1.4) * 5;
    ctx.strokeStyle = gold; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(hx, -274); ctx.lineTo(hx, -184); ctx.stroke();
    ctx.fillStyle = i === 0 ? pink : lilac;
    ctx.beginPath(); ctx.ellipse(hx, hy, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Верхняя полосатая карусельная крыша + золотой шпиль!
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? pink : lilac;
    ctx.beginPath();
    ctx.moveTo(0, -372);
    ctx.lineTo(-98 + i * 32.6, -274);
    ctx.lineTo(-98 + (i + 1) * 32.6, -274);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-100, -274); ctx.lineTo(100, -274); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -372); ctx.lineTo(0, -408); ctx.stroke();
  ctx.fillStyle = '#ff6b6b';
  ctx.beginPath(); ctx.moveTo(0, -408); ctx.lineTo(26, -398 + Math.sin(elapsed * 4) * 3); ctx.lineTo(0, -388); ctx.closePath(); ctx.fill();

  // Главный 1-й этаж с конусной юбкой-крышей.
  ctx.fillStyle = wall; ctx.strokeStyle = lilac; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-146, -158, 292, 158, [16, 16, 2, 2]); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? lilac : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-162 + i * 40.5, -154);
    ctx.lineTo(-104 + i * 26, -196);
    ctx.lineTo(-104 + (i + 1) * 26, -196);
    ctx.lineTo(-162 + (i + 1) * 40.5, -154);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-164, -154); ctx.lineTo(164, -154); ctx.stroke();

  // Овальные витринные окна с золотыми козырьками!
  for (const wx of [-92, 92]) {
    ctx.fillStyle = win; ctx.strokeStyle = gold; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(wx, -78, 24, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pink;
    ctx.beginPath(); ctx.arc(wx, -88, 26, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Фиолетовая входная дверь (`x=0, y=-58`) + золотой щит сверху.
  ctx.fillStyle = lilac; ctx.strokeStyle = gold; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.roundRect(-42, -118, 84, 118, [42, 42, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.arc(0, -140, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5983';
  ctx.beginPath(); ctx.arc(0, -140, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Праздничная беседка-ротонда / пагода-беседка! */
export function drawPvGazebo(ctx, x, y, night, roofColor = '#ff85c0') {
  ctx.save();
  ctx.translate(x, y);
  const white = lerpColor('#fffdf8', '#8e92b0', night * 0.5);
  const roof = lerpColor(roofColor, '#5a3a66', night * 0.55);
  ctx.fillStyle = white; ctx.strokeStyle = '#9aa0b8'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-84, -18, 168, 22, 6); ctx.fill(); ctx.stroke();
  for (const cx of [-68, -24, 24, 68]) {
    ctx.fillRect(cx - 5, -124, 10, 106); ctx.strokeRect(cx - 5, -124, 10, 106);
  }
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(-98, -122); ctx.quadraticCurveTo(0, -214, 98, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd942';
  ctx.beginPath(); ctx.arc(0, -172, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Цветочная арка (ворота Понивилля / бульвар Рарити!). */
export function drawPvFlowerArch(ctx, x, y, w, h, col, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = lerpColor('#ffffff', '#9498b8', night * 0.5);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 0.5, -h * 0.55);
  ctx.arc(0, -h * 0.55, w * 0.5, Math.PI, 0);
  ctx.lineTo(w * 0.5, 0);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    const fx = Math.cos(a) * w * 0.5;
    const fy = -h * 0.55 + Math.sin(a) * w * 0.5;
    ctx.fillStyle = lerpColor('#52b859', '#265c32', night * 0.55);
    ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Силосная башня и столик-зонтик кафе. */
export function drawPvSilo(ctx, x, y, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = lerpColor('#e04c4c', '#732938', night * 0.58);
  ctx.strokeStyle = '#6e2121'; ctx.lineWidth = 2.8;
  ctx.fillRect(-38, -240, 76, 240); ctx.strokeRect(-38, -240, 76, 240);
  ctx.fillStyle = lerpColor('#cfd6e3', '#6b728c', night * 0.55);
  ctx.beginPath(); ctx.arc(0, -240, 38, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 3;
  for (const ry of [-60, -120, -180]) { ctx.beginPath(); ctx.moveTo(-38, ry); ctx.lineTo(38, ry); ctx.stroke(); }
  ctx.restore();
}

export function drawPvCafeTable(ctx, x, y, col, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#6e4c30'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -96); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9aa0b8'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, -34, 28, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lerpColor(col, '#524066', night * 0.5);
  ctx.beginPath(); ctx.arc(0, -84, 42, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Крутящееся деревянное водяное колесо на канале Понивилля! */
export function drawPvWaterWheel(ctx, x, y, night, elapsed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(elapsed * 0.9);
  ctx.strokeStyle = lerpColor('#7d4d27', '#3d281a', night * 0.55);
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.stroke();
  }
  ctx.restore();
}

// ======================== ГУСТОЙ СКАЗОЧНЫЙ ЛЕС ========================

/** Сплошная многослойная стена силуэтов леса на дальнем плане (строго привязана к мировой сетке 68 px — не дёргается!). */
export function drawPvForestBackdrop(ctx, x0, x1, y, night) {
  const step = 68;
  const startX = Math.floor(x0 / step) * step;
  const endX = Math.ceil(x1 / step) * step;
  const traceLayer = (baseH, extra, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(startX, y + 18);
    for (let x = startX; x <= endX; x += step) {
      const idx = Math.round(x / step);
      const hash = Math.abs((idx * 37 + 19) * 17) % 76;
      const h = baseH + hash + extra;
      ctx.lineTo(x + step * 0.5, y - h);
      ctx.lineTo(x + step, y - 55 - extra * 0.3);
    }
    ctx.lineTo(endX + step, y + 18);
    ctx.closePath();
    ctx.fill();
  };
  ctx.save();
  // Два плана леса: дальний — светлее и выше, ближний — темнее и ниже.
  traceLayer(176, 30, lerpColor('#3a8c60', '#163a30', night * 0.65));
  traceLayer(136, 0, lerpColor('#266b48', '#0f2923', night * 0.65));
  ctx.restore();
}

/** Высокая ярусная лесная ель! */
export function drawPvPineTree(ctx, x, y, s, col, dark, night) {
  drawSoftShadow(ctx, x, y + 2, 58 * s, 18 * s, 0.32);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Ель чуть покачивается всем ярусом вокруг основания.
  ctx.rotate(swayWave(1.2, x * 0.014) * 0.016 + swayWave(2.1, x * 0.021 + 0.4) * 0.006);
  ctx.fillStyle = lerpColor('#6b4226', '#2e1d16', night * 0.6);
  ctx.fillRect(-10, -48, 20, 50);
  ctx.fillStyle = lerpColor(col, '#174030', night * 0.65);
  ctx.strokeStyle = lerpColor(dark, '#0d261c', night * 0.65);
  ctx.lineWidth = 2.6;
  for (const [ty, w, h] of [[-38, 72, 74], [-90, 58, 68], [-138, 44, 62]]) {
    ctx.beginPath(); ctx.moveTo(-w, ty); ctx.lineTo(0, ty - h); ctx.lineTo(w, ty); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** Пышное старое лесное дерево с корнями и свисающими лианами/светлячками! */
export function drawPvGnarledTree(ctx, x, y, s, col, dark, night, withVines = false) {
  drawSoftShadow(ctx, x, y + 2, 62 * s, 19 * s, 0.32);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = lerpColor('#6e4427', '#2e1e18', night * 0.62);
  ctx.strokeStyle = lerpColor('#3d2414', '#1a110e', night * 0.62);
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-16, -68, -18, -148);
  ctx.lineTo(18, -148); ctx.quadraticCurveTo(16, -68, 26, 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Крона из 5 мягких облаков листвы плавно покачивается на ветру.
  const swing = swayWave(1.08, x * 0.012) * 0.024 + swayWave(1.95, x * 0.018 + 0.9) * 0.008;
  ctx.save();
  ctx.translate(0, -140);
  ctx.rotate(swing);
  ctx.translate(0, 140);
  const puffs = [[-52, -162, 42], [52, -162, 42], [-28, -206, 48], [28, -206, 48], [0, -178, 54]];
  ctx.fillStyle = lerpColor(dark, '#0d261d', night * 0.65);
  for (const [cx, cy, r] of puffs) {
    ctx.beginPath(); ctx.arc(cx, cy, r + 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = lerpColor(col, '#184231', night * 0.65);
  for (const [cx, cy, r] of puffs) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath(); ctx.arc(-20, -212, 32, 0, Math.PI * 2); ctx.fill();
  if (withVines) {
    ctx.strokeStyle = lerpColor('#4ca85c', '#1f5233', night * 0.6);
    ctx.lineWidth = 3;
    for (const [vx, vh] of [[-58, 58], [-22, 44], [34, 62], [62, 48]]) {
      ctx.beginPath(); ctx.moveTo(vx, -138); ctx.quadraticCurveTo(vx + 6, -138 + vh * 0.5, vx - 2, -138 + vh); ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

export function drawPvLogBridge(ctx, x, y, w, night) {
  ctx.save();
  ctx.fillStyle = lerpColor('#8c5a34', '#3d281a', night * 0.6);
  ctx.strokeStyle = '#472b16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y - 4, w, 24, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5ab857';
  for (const mx of [x + 34, x + w * 0.5, x + w - 42]) {
    ctx.beginPath(); ctx.ellipse(mx, y - 4, 18, 6, 0, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}

// ======================== ФИЗИЧЕСКИЕ АТТРАКЦИОНЫ ========================

/** Настоящие пружинящие батуты (6 стилей, реальный прогиб от plat.bounce!). */
export function drawPvTrampoline(ctx, plat, py, elapsed, night) {
  const cx = plat.x + plat.width * 0.5;
  const hw = plat.width * 0.5;
  const b = plat.bounce || 0;
  const squishY = 1 - Math.sin(b * Math.PI) * 0.28;
  const squishX = 1 + Math.sin(b * Math.PI) * 0.18;
  const baseY = plat.z + 4;
  const h = baseY - py;

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(squishX, squishY);
  ctx.lineJoin = 'round';

  if (plat.visual === 'tramp_rainbow') {
    // Ножки-пружины.
    ctx.strokeStyle = '#5c667d'; ctx.lineWidth = 5;
    for (const lx of [-hw + 16, 0, hw - 16]) {
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, -h + 8); ctx.stroke();
    }
    // Яркий радужный ободок и упругий синий центр со звёздочкой!
    ctx.fillStyle = '#ff5983'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-hw, -h - 2, plat.width, 20, 10); ctx.fill(); ctx.stroke();
    PV_RAINBOW.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(-hw + 10 + i * ((plat.width - 20) / 6), -h, (plat.width - 20) / 6, 10);
    });
    ctx.fillStyle = '#38b6ff';
    ctx.beginPath(); ctx.ellipse(0, -h, hw - 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else if (plat.visual.startsWith('tramp_mushroom')) {
    const cap = plat.visual.endsWith('purple') ? '#a87dff' : plat.visual.endsWith('pink') ? '#ff7ec0' : '#ff4f79';
    ctx.fillStyle = lerpColor('#fff5e0', '#9e97ad', night * 0.5);
    ctx.strokeStyle = '#8c6b58'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-20, -h + 4, 40, h, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lerpColor(cap, '#66385c', night * 0.48);
    ctx.beginPath(); ctx.ellipse(0, -h + 6, hw, 24, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-24, -h - 2, 7], [0, -h - 9, 8.5], [24, -h - 2, 6.5]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (plat.visual === 'tramp_hay') {
    ctx.fillStyle = lerpColor('#f7cf4d', '#8c7432', night * 0.5);
    ctx.strokeStyle = '#996d1a'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(-hw, -h - 4, plat.width, h + 6, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d93838'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-24, -h - 4); ctx.lineTo(-24, 2); ctx.moveTo(24, -h - 4); ctx.lineTo(24, 2); ctx.stroke();
  } else if (plat.visual === 'tramp_cake') {
    ctx.fillStyle = '#ff9ec9'; ctx.strokeStyle = '#b8427c'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(-hw + 4, -h - 2, plat.width - 8, h + 4, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5fa';
    for (let ix = -hw + 16; ix <= hw - 16; ix += 20) {
      ctx.beginPath(); ctx.arc(ix, -h + 6, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ff3b5c';
    ctx.beginPath(); ctx.arc(-20, -h - 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -h - 4, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Гигантская цветочная подушка-батут!
    ctx.fillStyle = '#40b356'; ctx.fillRect(-10, -h + 8, 20, h - 6);
    ctx.fillStyle = '#ff77c4'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(i * 20, -h + 4, 18, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffe047';
    ctx.beginPath(); ctx.ellipse(0, -h, 28, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Маленькая мягкая парящая стрелочка «↑» — понятная без слов подсказка, что здесь можно прыгать!
  const bob = Math.sin(elapsed * 5 + cx) * 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -h - 22 + bob); ctx.lineTo(0, -h - 32 + bob); ctx.lineTo(8, -h - 22 + bob);
  ctx.stroke();
  ctx.restore();
}

/** Яркая детская горка (деревянная, радужная или лепестковая сакура)! */
export function drawPvSlide(ctx, prop, night) {
  const { topX, topAlt, botX, y, style = 'wood' } = prop;
  const topY = y - topAlt;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const frame = lerpColor(style === 'rainbow' ? '#66c2ff' : style === 'sakura' ? '#d988b8' : '#b8763b', '#4d3b52', night * 0.5);
  // Лесенка слева.
  ctx.strokeStyle = frame; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(topX - 42, y); ctx.lineTo(topX - 10, topY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(topX + 4, y); ctx.lineTo(topX + 4, topY); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const lx = topX - 42 + 32 * t;
    const ly = y - topAlt * t;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(topX + 4, ly); ctx.stroke();
  }
  // Верхняя площадка.
  ctx.fillStyle = frame;
  ctx.beginPath(); ctx.roundRect(topX - 18, topY - 8, 38, 14, 5); ctx.fill();
  // Изогнутый жёлоб!
  if (style === 'rainbow') {
    PV_RAINBOW.forEach((col, i) => {
      ctx.strokeStyle = col; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(topX + 12, topY + i * 3);
      ctx.bezierCurveTo(topX + 85, topY + i * 3, botX - 65, y + i * 3 - 10, botX, y + i * 3 - 12);
      ctx.stroke();
    });
  } else {
    ctx.strokeStyle = style === 'sakura' ? '#ff9ed2' : '#ff924c';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(topX + 12, topY + 6);
    ctx.bezierCurveTo(topX + 85, topY + 6, botX - 65, y - 6, botX, y - 6);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

/** А-образная рама настоящих качелей + сиденье, синхронно качающееся под углом `angle`! */
export function drawPvSwingFrame(ctx, prop, angle, night) {
  const { x, y, pivotY, ropeLen, color = '#ffd966' } = prop;
  ctx.save();
  ctx.strokeStyle = lerpColor('#8c5a34', '#422d1e', night * 0.55);
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 54, y + 6); ctx.lineTo(x - 36, pivotY); ctx.lineTo(x + 36, pivotY); ctx.lineTo(x + 54, y + 6); ctx.stroke();
  // Сиденье качелей на верёвках!
  const sx = x + Math.sin(angle) * ropeLen;
  const sy = pivotY + Math.cos(angle) * ropeLen;
  ctx.strokeStyle = '#c9a370'; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(x - 18, pivotY); ctx.lineTo(sx - 18, sy);
  ctx.moveTo(x + 18, pivotY); ctx.lineTo(sx + 18, sy);
  ctx.stroke();
  ctx.fillStyle = color; ctx.strokeStyle = '#6e441f'; ctx.lineWidth = 2.6;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-angle * 0.55);
  ctx.beginPath(); ctx.roundRect(-28, -5, 56, 12, 5); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Роскошная крутящаяся ярмарочная карусель на центральной площади Понивилля! */
export function drawPvCarousel(ctx, prop, elapsed, speedBoost, night) {
  const { x, y } = prop;
  const phase = elapsed * (0.9 + speedBoost * 0.9);
  ctx.save();
  ctx.translate(x, y);
  // Круглый подиум.
  ctx.fillStyle = lerpColor('#ffd9ec', '#705270', night * 0.5);
  ctx.strokeStyle = '#f5c742'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-124, -18, 248, 26, 12); ctx.fill(); ctx.stroke();
  // Центральная колонна.
  ctx.fillStyle = '#fff5fa'; ctx.strokeStyle = '#e6b83e'; ctx.lineWidth = 3;
  ctx.fillRect(-16, -158, 32, 140); ctx.strokeRect(-16, -158, 32, 140);
  // 3 скачущие лошадки на золотых шестах!
  const hCols = ['#ff85c0', '#7de8ff', '#ffe066'];
  for (let i = 0; i < 3; i++) {
    const a = phase + (i * Math.PI * 2) / 3;
    const hx = Math.sin(a) * 92;
    const hy = -68 + Math.sin(a * 2 + i) * 14;
    ctx.strokeStyle = '#f5c742'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(hx, -156); ctx.lineTo(hx, -16); ctx.stroke();
    ctx.fillStyle = hCols[i]; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(hx, hy, 20, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + (Math.cos(a) >= 0 ? 15 : -15), hy - 12, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Полосатый шатёр-купол!
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = lerpColor(i % 2 === 0 ? '#ff69a8' : '#ffffff', '#693b5e', night * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, -242);
    ctx.lineTo(-132 + i * 33, -154);
    ctx.lineTo(-132 + (i + 1) * 33, -154);
    ctx.closePath();
    ctx.fill();
  }
  // Огоньки по ободу купола!
  for (let i = -5; i <= 5; i++) {
    ctx.fillStyle = (Math.floor(elapsed * 4) + i) % 2 === 0 ? '#fff066' : '#7de8ff';
    ctx.beginPath(); ctx.arc(i * 22, -154, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd942';
  ctx.beginPath(); ctx.arc(0, -246, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Яркие парные качели-балансир (два сиденья на ±72 с ручками-держалками!). */
export function drawPvSeesaw(ctx, prop, tilt, night) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = lerpColor('#ff69a8', '#7a3b5e', night * 0.5);
  ctx.strokeStyle = '#6e284c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(0, -30); ctx.lineTo(22, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.translate(0, -28);
  ctx.rotate(tilt);
  ctx.fillStyle = prop.color || '#ffd644';
  ctx.strokeStyle = '#8c6200';
  ctx.beginPath(); ctx.roundRect(-94, -6, 188, 12, 6); ctx.fill(); ctx.stroke();
  // Два сиденья (центры на -72 и +72) и маленькие ручки!
  ctx.fillStyle = '#ff5983';
  ctx.beginPath(); ctx.roundRect(-86, -14, 28, 9, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(58, -14, 28, 9, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6e284c'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-54, -6); ctx.lineTo(-54, -22); ctx.lineTo(-47, -22);
  ctx.moveTo(54, -6); ctx.lineTo(54, -22); ctx.lineTo(47, -22);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawPvPartyCannon(ctx, prop, pulse, night) {
  const sc = 1 + Math.sin(pulse * Math.PI) * 0.24;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(sc, 2 - sc);
  ctx.save();
  ctx.translate(0, -24);
  ctx.rotate(-0.48);
  ctx.fillStyle = lerpColor(prop.color || '#ff5983', '#702944', night * 0.45);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-34, -18, 68, 36, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe047';
  ctx.beginPath(); ctx.arc(-4, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#7de8ff'; ctx.strokeStyle = '#2576b5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -6, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawPvBubbleMachine(ctx, prop, pulse, elapsed, night) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = lerpColor(prop.color || '#7de8ff', '#3a667a', night * 0.5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-24, -36, 48, 42, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff85c0';
  ctx.beginPath(); ctx.arc(0, -44, 12 + Math.sin(elapsed * 4) * 2 + pulse * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawPvGeyser(ctx, prop, pulse, elapsed) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  const h = 48 + Math.sin(elapsed * 6) * 14 + pulse * 145;
  ctx.fillStyle = 'rgba(110, 232, 255, 0.72)';
  ctx.beginPath(); ctx.roundRect(-22, -h, 44, h + 4, 18); ctx.fill();
  ctx.fillStyle = '#e6eef8'; ctx.strokeStyle = '#8b9bb5'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(0, 4, 38, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawPvMailbox(ctx, prop, pulse, night) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = lerpColor('#8c5a34', '#3d281a', night * 0.55);
  ctx.fillRect(-5, -56, 10, 58);
  ctx.fillStyle = '#4cc9f0'; ctx.strokeStyle = '#1f6e8c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(-22, -82, 44, 28, [14, 14, 4, 4]); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.translate(16, -68);
  ctx.rotate(-pulse * 1.4);
  ctx.strokeStyle = '#ff4f6d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.lineTo(10, -18); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawPvTelescope(ctx, prop, pulse, night) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.strokeStyle = lerpColor('#8c5a34', '#422d1e', night * 0.55); ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-26, 4); ctx.lineTo(0, -56); ctx.lineTo(26, 4); ctx.moveTo(0, -56); ctx.lineTo(0, 4); ctx.stroke();
  ctx.save();
  ctx.translate(0, -58);
  ctx.rotate(-0.62 - Math.sin(pulse * Math.PI) * 0.25);
  ctx.fillStyle = '#ffd942'; ctx.strokeStyle = '#9e6b00'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-28, -12, 72, 22, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7de8ff';
  ctx.beginPath(); ctx.ellipse(42, -1, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Princess Cadance and Shining Armor's shared Canterlot-inspired home in Ponyville. */
export function drawPvCadancePalace(ctx, x, y, night = 0, elapsed = 0) {
  drawSoftShadow(ctx, x, y + 4, 200, 32, 0.32);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const wall=lerpColor('#fff4f8','#8f7899',night*.52), trim=lerpColor('#f0d58a','#80654b',night*.48);
  const roof=lerpColor('#c76da9','#654271',night*.50), outline=lerpColor('#80557c','#342b46',night*.50);
  ctx.lineWidth=4; ctx.strokeStyle=outline;
  // Wide pearl-stone palace with a central balcony and two elegant wings.
  ctx.fillStyle=wall;ctx.beginPath();ctx.roundRect(-186,-198,372,198,[20,20,0,0]);ctx.fill();ctx.stroke();
  ctx.fillStyle=lerpColor('#f7e5f1','#796080',night*.46);ctx.beginPath();ctx.roundRect(-154,-168,308,168,[12,12,0,0]);ctx.fill();ctx.stroke();
  // Central rose roof and wing roofs.
  ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(-208,-194);ctx.lineTo(-148,-268);ctx.lineTo(-86,-194);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(86,-194);ctx.lineTo(148,-268);ctx.lineTo(208,-194);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-74,-192);ctx.lineTo(0,-292);ctx.lineTo(74,-192);ctx.closePath();ctx.fill();ctx.stroke();
  // Turrets, conical crystal roofs and gold finials.
  for(const tx of [-148,148]){
    ctx.fillStyle=wall;ctx.beginPath();ctx.roundRect(tx-32,-277,64,82,[18,18,0,0]);ctx.fill();ctx.stroke();
    ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(tx-43,-274);ctx.lineTo(tx,-352);ctx.lineTo(tx+43,-274);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=trim;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(tx,-352);ctx.lineTo(tx,-365);ctx.stroke();
    ctx.fillStyle='#ffe6a0';ctx.beginPath();ctx.arc(tx,-368,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=lerpColor('#b9e9f3','#526a81',night*.4);ctx.strokeStyle=trim;ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(tx-15,-251,30,47,[15,15,4,4]);ctx.fill();ctx.stroke();
  }
  // Three tall arched stained-glass windows.
  for(const wx of [-92,92]){
    ctx.fillStyle=lerpColor('#bfe8ee','#52637d',night*.42);ctx.strokeStyle=trim;ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(wx-24,-158,48,77,[24,24,5,5]);ctx.fill();ctx.stroke();
    ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(wx,-157);ctx.lineTo(wx,-81);ctx.moveTo(wx-22,-120);ctx.lineTo(wx+22,-120);ctx.stroke();
  }
  // Grand entrance with a glowing rose-heart glass panel.
  ctx.fillStyle=lerpColor('#ad6f9a','#493b5e',night*.45);ctx.strokeStyle=trim;ctx.lineWidth=4;
  ctx.beginPath();ctx.roundRect(-36,-104,72,104,[36,36,4,4]);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe4ee';ctx.beginPath();ctx.moveTo(0,-74);ctx.bezierCurveTo(-20,-95,-30,-69,0,-48);ctx.bezierCurveTo(30,-69,20,-95,0,-74);ctx.fill();
  ctx.fillStyle=trim;ctx.beginPath();ctx.arc(23,-50,4,0,Math.PI*2);ctx.fill();
  // Balcony and balustrade, deliberately centered above the entrance.
  ctx.fillStyle=lerpColor('#fff8ef','#78627b',night*.42);ctx.strokeStyle=trim;ctx.lineWidth=4;
  ctx.beginPath();ctx.roundRect(-72,-206,144,14,7);ctx.fill();ctx.stroke();
  for(let bx=-58;bx<=58;bx+=23){ctx.beginPath();ctx.roundRect(bx-4,-230,8,24,4);ctx.fill();ctx.stroke();}
  // Heart-and-crystal crest marks the royal couple's home.
  ctx.fillStyle='#f4c8dd';ctx.strokeStyle=trim;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-236,25,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff3bc';ctx.beginPath();ctx.moveTo(0,-248);ctx.bezierCurveTo(-16,-266,-25,-245,0,-227);ctx.bezierCurveTo(25,-245,16,-266,0,-248);ctx.fill();
  // Rose vines, tiny pennants and welcoming garden flowers.
  ctx.strokeStyle=lerpColor('#77aa72','#476850',night*.42);ctx.lineWidth=3;
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*176,-8);ctx.quadraticCurveTo(side*184,-74,side*173,-140);ctx.stroke();for(const [yy,xx]of [[-32,180],[-71,177],[-111,175]]){ctx.fillStyle='#f4a3c5';ctx.beginPath();ctx.arc(side*xx,yy,7,0,Math.PI*2);ctx.fill();}}
  for(let i=0;i<9;i++){const fx=-170+i*42;ctx.fillStyle=['#f7a8c7','#fff1ca','#c9a5e8'][i%3];ctx.beginPath();ctx.arc(fx,-4+Math.sin(elapsed*1.5+i)*1.2,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e5c35e';ctx.beginPath();ctx.arc(fx,-4,3,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}
