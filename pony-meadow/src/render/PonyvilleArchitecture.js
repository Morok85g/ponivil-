import { swayWave } from '../core/Motion.js';
import { windTreeBend, windCrownWave } from './WindWorld.js';
import { lerpColor, colorAlpha } from './colorUtils.js';
import { drawSoftShadow } from './LightShadow.js?v=shadow-3';
import { holidayHooks } from './HolidayDecor.js';
import { DECID_SPRING, DECID_AUTUMN, DECID_WINTER, mixSeason, safeWeights } from '../config/seasons.js';
import {
  drawSeasonBareTree,
  drawSeasonSnowBlob,
  drawSeasonSnowStrip,
  drawSeasonFallenLeaves,
  drawSeasonLeafDabs,
  drawSeasonBlossoms,
  drawSeasonRoofSnowCap,
  seasonSnowTone,
} from './SeasonNature.js?v=season-5';

/**
 * Богатая архитектура Понивилля, густой многослойный Вечнозелёный лес и
 * анимированные физические аттракционы (Бета 5).
 * Все имена уникальны (префикс `drawPv`), каждая дуга рисуется через свой `beginPath()`.
 */

const PV_RAINBOW = ['#ff595e', '#ff924c', '#ffca3a', '#52e06b', '#4cc9f0', '#9b5de5'];

/** Универсальный уютный фахверковый домик Понивилля (4 типа крыш, лавки, вывески-иконки, башенки!). */
export function drawPvTownHouse(ctx, x, y, opts, night, season = null) {
  const swHouse = safeWeights(season || [0, 1, 0, 0]);
  const snowHouse = swHouse[3];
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
  const snowTone = seasonSnowTone(night);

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

  // Зима: снежные шапки строго внутри контура крыши (мягкие, с градиентом; окна/двери/вывески не перекрыты).
  if (snowHouse > 0.02) {
    const sy = -wallH;
    if (roofType === 'thatch') {
      drawSeasonRoofSnowCap(ctx, [
        [-hw * 0.8, sy - roofH * 0.61], [-hw * 0.55, sy - roofH * 0.72], [-hw * 0.3, sy - roofH * 0.88],
        [0, sy - roofH * 0.98], [hw * 0.3, sy - roofH * 0.88], [hw * 0.55, sy - roofH * 0.72],
        [hw * 0.8, sy - roofH * 0.61],
      ], [
        [hw * 0.46, sy - roofH * 0.56], [hw * 0.26, sy - roofH * 0.68], [hw * 0.08, sy - roofH * 0.58],
        [-hw * 0.08, sy - roofH * 0.58], [-hw * 0.26, sy - roofH * 0.68], [-hw * 0.46, sy - roofH * 0.56],
      ], night, snowHouse);
    } else if (roofType === 'dome') {
      drawSeasonRoofSnowCap(ctx, [
        [-hw * 0.85, sy - roofH * 0.4], [-hw * 0.62, sy - roofH * 0.72], [-hw * 0.32, sy - roofH * 0.95], [0, sy - roofH * 1.04],
        [hw * 0.32, sy - roofH * 0.95], [hw * 0.62, sy - roofH * 0.72], [hw * 0.85, sy - roofH * 0.4],
      ], [
        [hw * 0.48, sy - roofH * 0.44], [hw * 0.22, sy - roofH * 0.58], [0, sy - roofH * 0.48],
        [-hw * 0.22, sy - roofH * 0.58], [-hw * 0.48, sy - roofH * 0.44],
      ], night, snowHouse);
    } else if (roofType === 'tower') {
      drawSeasonRoofSnowCap(ctx, [
        [-hw * 0.3, sy - roofH * 1.0], [-hw * 0.14, sy - roofH * 1.2], [0, sy - roofH * 1.37],
        [hw * 0.14, sy - roofH * 1.2], [hw * 0.3, sy - roofH * 1.0],
      ], [
        [hw * 0.2, sy - roofH * 1.06], [0, sy - roofH * 1.16], [-hw * 0.2, sy - roofH * 1.06],
      ], night, snowHouse);
      // Флажок на вершине остаётся поверх снега.
      ctx.fillStyle = '#ff69a8';
      ctx.beginPath();
      ctx.moveTo(0, sy - roofH * 1.45);
      ctx.lineTo(20, sy - roofH * 1.38);
      ctx.lineTo(0, sy - roofH * 1.3);
      ctx.closePath();
      ctx.fill();
    } else {
      drawSeasonRoofSnowCap(ctx, [
        [-hw * 0.42, sy - roofH * 0.6], [-hw * 0.16, sy - roofH * 0.82], [0, sy - roofH * 0.93],
        [hw * 0.16, sy - roofH * 0.82], [hw * 0.42, sy - roofH * 0.6],
      ], [
        [hw * 0.26, sy - roofH * 0.62], [hw * 0.12, sy - roofH * 0.56], [0, sy - roofH * 0.66],
        [-hw * 0.12, sy - roofH * 0.56], [-hw * 0.26, sy - roofH * 0.62],
      ], night, snowHouse);
    }
    // Маленькие снежные шапочки на свесах крыши (в пределах ширины свеса) и на трубе.
    drawSeasonSnowBlob(ctx, -hw - 2, sy - 1, 10, 5, night, snowHouse * 0.95);
    drawSeasonSnowBlob(ctx, hw + 2, sy - 1, 10, 5, night, snowHouse * 0.95);
    if (chimney !== 0) {
      const chx = chimney * (hw * 0.52);
      drawSeasonSnowStrip(ctx, chx - 13, sy - roofH * 0.96 - 7, 26, 8, night, snowHouse, 4);
    }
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
    if (snowHouse > 0.02) {
      // Снег на подоконнике/оконном выступе (не закрывает стекло).
      drawSeasonSnowStrip(ctx, wx - rw * 0.58, wy + rh * 0.5 - 1.5, rw * 1.16, 5.5, night, snowHouse * (isBack ? 0.8 : 0.95), 3);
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
    if (snowHouse > 0.02) {
      drawSeasonSnowStrip(ctx, -aw * 0.5 + 2, ay - 3, aw - 4, 6, night, snowHouse * 0.95, 3);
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
  // Зима: сугробики у боковых стен (по краям основания, дверь свободна).
  if (snowHouse > 0.02) {
    const baseA = snowHouse * (isBack ? 0.8 : 0.95);
    drawSeasonSnowBlob(ctx, -hw - 4, 2, 28, 9, night, baseA);
    drawSeasonSnowBlob(ctx, hw + 2, 2, 26, 8.5, night, baseA);
  }
  // Праздник (зима): огоньки по карнизу, банты, венок на двери — поверх снега, окна/двери/вывеска свободны.
  if (holidayHooks.active && !isBack) holidayHooks.house(ctx, { wallH, hw, twoStory, sign, w, x, awning: !!awning }, night);
  ctx.restore();
}

/** Доработанный каноничный «Сахарный уголок» с шоколадной крышей-глазурью и башенкой-кексом со свечами! */
export function drawPvSugarcubeCanon(ctx, x, y, night, elapsed, season = null) {
  const snowS = safeWeights(season || [0, 1, 0, 0])[3];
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
  // Зима: снежная шапка на куполе-кексе (до свечек, чтобы не закрывать их).
  if (snowS > 0.02) {
    drawSeasonSnowBlob(ctx, 106, -326, 40, 10, night, snowS * 0.95);
  }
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
  // Зима: снежная шапка на шоколадной крыше, трубе и свесах (строго внутри контура крыши).
  if (snowS > 0.02) {
    drawSeasonRoofSnowCap(ctx, [
      [-148, -164], [-102, -214], [-20, -248], [40, -243],
    ], [
      [10, -218], [-36, -230], [-92, -204], [-138, -160],
    ], night, snowS);
    drawSeasonSnowStrip(ctx, -150, -157, 192, 6, night, snowS * 0.95, 3);
    drawSeasonSnowStrip(ctx, -128, -326, 34, 8, night, snowS, 4);
    drawSeasonSnowBlob(ctx, -168, 2, 30, 9, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, 168, 2, 28, 8.5, night, snowS * 0.92);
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
  // Зима: снежные дуги на круглых окошках.
  if (snowS > 0.02) {
    const tone = seasonSnowTone(night);
    ctx.save();
    ctx.lineCap = 'round';
    for (const wx of [-98, 98]) {
      ctx.globalAlpha = snowS * 0.95;
      ctx.strokeStyle = tone.mid;
      ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.arc(wx, -68, 23.5, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
      ctx.strokeStyle = tone.light;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(wx, -68, 24, -Math.PI * 0.76, -Math.PI * 0.34); ctx.stroke();
    }
    ctx.restore();
  }
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'sugarcube', night);
  ctx.restore();
}

/** Доработанный каноничный Бутик «Карусель» с 2-м ярусом-ротондой, полосатыми козырьками и лошадками! */
export function drawPvBoutiqueCanon(ctx, x, y, night, elapsed, season = null) {
  const snowS = safeWeights(season || [0, 1, 0, 0])[3];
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
  // Зима: снежная шапка на верхней карусельной крыше.
  if (snowS > 0.02) {
    drawSeasonRoofSnowCap(ctx, [
      [-66, -294], [-34, -330], [0, -366], [34, -330], [66, -294],
    ], [
      [38, -314], [0, -328], [-38, -314],
    ], night, snowS);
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
  // Зима: снег по нижнему свесу юбки-крыши (золотая линия остаётся поверх).
  if (snowS > 0.02) {
    drawSeasonSnowStrip(ctx, -160, -162, 320, 7, night, snowS * 0.95, 3);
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
  // Зима: снежные дуги на овальных витринах и сугробики у стен.
  if (snowS > 0.02) {
    const tone = seasonSnowTone(night);
    ctx.save();
    ctx.lineCap = 'round';
    for (const wx of [-92, 92]) {
      ctx.globalAlpha = snowS * 0.95;
      ctx.strokeStyle = tone.mid;
      ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.ellipse(wx, -80, 24.5, 35, 0, -Math.PI * 0.82, -Math.PI * 0.18); ctx.stroke();
      ctx.strokeStyle = tone.light;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(wx, -80, 25, 35.5, 0, -Math.PI * 0.76, -Math.PI * 0.32); ctx.stroke();
    }
    ctx.restore();
    drawSeasonSnowBlob(ctx, -156, 2, 30, 9, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, 156, 2, 28, 8.5, night, snowS * 0.92);
  }
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'boutique', night);
  ctx.restore();
}

/** Праздничная беседка-ротонда / пагода-беседка! */
export function drawPvGazebo(ctx, x, y, night, roofColor = '#ff85c0', season = null) {
  const snowS = safeWeights(season || [0, 1, 0, 0])[3];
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
  if (snowS > 0.02) {
    drawSeasonRoofSnowCap(ctx, [
      [-78, -132], [-46, -152], [0, -162], [46, -152], [78, -132],
    ], [
      [40, -140], [0, -148], [-40, -140],
    ], night, snowS);
    drawSeasonSnowBlob(ctx, -94, 2, 22, 7, night, snowS * 0.92);
    drawSeasonSnowBlob(ctx, 94, 2, 22, 7, night, snowS * 0.92);
  }
  ctx.fillStyle = '#ffd942';
  ctx.beginPath(); ctx.arc(0, -172, 7, 0, Math.PI * 2); ctx.fill();
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'gazebo', night);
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
export function drawPvForestBackdrop(ctx, x0, x1, y, night, season = null) {
  const sw = safeWeights(season || [0, 1, 0, 0]);
  const farBase = mixSeason(sw, ['#489e70', '#3a8c60', '#9c7e3a', '#5e7a8a']);
  const nearBase = mixSeason(sw, ['#2f7a55', '#266b48', '#7a5f2c', '#3f5a68']);
  const step = 68;
  const startX = Math.floor(x0 / step) * step;
  const endX = Math.ceil(x1 / step) * step;
  const traceTop = (baseH, extra) => {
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
  };
  const traceLayer = (baseH, extra, col) => {
    ctx.fillStyle = col;
    traceTop(baseH, extra);
    ctx.fill();
  };
  ctx.save();
  // Два плана леса: дальний — светлее и выше, ближний — темнее и ниже.
  traceLayer(176, 30, lerpColor(farBase, '#163a30', night * 0.65));
  traceLayer(136, 0, lerpColor(nearBase, '#0f2923', night * 0.65));
  // Зима: мягкие снежные шапочки на верхушках дальнего леса — строго внутри силуэта леса.
  if (sw[3] > 0.02) {
    const tone = seasonSnowTone(night);
    ctx.save();
    ctx.globalAlpha = Math.min(1, sw[3] * 0.95);
    traceTop(176, 30);
    ctx.clip();
    for (let x = startX; x <= endX; x += step) {
      const idx = Math.round(x / step);
      const hash = Math.abs((idx * 37 + 19) * 17) % 76;
      const h = 176 + hash + 30;
      const px = x + step * 0.5;
      const py = y - h + 10;
      const rx = 22;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(1, 0.5);
      const sg = ctx.createRadialGradient(-rx * 0.25, -rx * 0.5, 1, 0, 0, rx);
      sg.addColorStop(0, tone.light);
      sg.addColorStop(0.62, tone.mid);
      sg.addColorStop(1, colorAlpha(tone.shade, 0.6));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** Высокая ель: ствол до земли, волнистые ярусы-«лапы» книзу шире, снег — полосами по верхним кромкам и комочками на кончиках. */
export function drawPvPineTree(ctx, x, y, s, col, dark, night, season = null) {
  const sw = safeWeights(season || [0, 1, 0, 0]);
  const bare = sw[3];
  // Индивидуальность: детерминированный хеш по x (высота, ширина, число ярусов).
  let hh = Math.imul((Math.round(x) + 4099) | 0, 2654435761);
  hh ^= hh >>> 15;
  const rnd = (k) => {
    let v = Math.imul((hh ^ Math.imul(k + 17, 374761393)) | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const nTiers = 4 + Math.floor(rnd(1) * 2.99);
  const tall = 0.88 + rnd(2) * 0.3;
  const wide = 0.9 + rnd(3) * 0.26;
  // Сезонные оттенки хвои (лето = базовые цвета, зимой — тёмно-зелёный под снегом).
  const colMix = mixSeason(sw, [lerpColor(col, '#8fd45a', 0.28), col, lerpColor(col, '#8a7a2e', 0.42), '#2f5a4a']);
  const darkMix = mixSeason(sw, [lerpColor(dark, '#2f7a3c', 0.3), dark, lerpColor(dark, '#4a3a1c', 0.45), '#16382f']);
  const tone = seasonSnowTone(night);
  drawSoftShadow(ctx, x, y + 2, 56 * s * wide, 17 * s, 0.32);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Ель покачивается всем ярусом вокруг основания; на ветру — наклон по силе и направлению (праздничные украшения внутри — вместе с елью).
  ctx.rotate(swayWave(1.2, x * 0.014) * 0.014 + swayWave(2.1, x * 0.021 + 0.4) * 0.005 + windTreeBend(x, 0.3, 0.85));
  const H = (192 + (nTiers - 4) * 14) * tall;
  const apexY = -H;
  const bottomY = -(22 + rnd(4) * 8); // низ нижних лап: ствол виден до земли
  // Ствол — целиком до земли, сужается кверху, расширяется у корней.
  const trunkCol = lerpColor('#6b4226', '#2e1d16', night * 0.6);
  const trunkEdge = lerpColor('#4a2b18', '#1c110c', night * 0.6);
  ctx.fillStyle = trunkCol;
  ctx.strokeStyle = trunkEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, 2);
  ctx.quadraticCurveTo(-10, -H * 0.12, -7, -H * 0.34);
  ctx.lineTo(7, -H * 0.34);
  ctx.quadraticCurveTo(10, -H * 0.12, 13, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ярусы перекрывают друг друга (без щелей у ствола), книзу шире и длиннее.
  const step = (bottomY - apexY - 8) / (nTiers + 0.5);
  const maxW = (60 + (nTiers - 4) * 3) * wide;
  const topW = (16 + rnd(5) * 5) * wide;
  // Контур яруса-«лапы»: макушка → выпуклая верхняя кромка → свисающий кончик →
  // волнистый низ с «лапами» → зеркально по левой стороне.
  const traceTier = (ay, w, h) => {
    ctx.beginPath();
    ctx.moveTo(0, ay);
    ctx.bezierCurveTo(w * 0.26, ay + h * 0.16, w * 0.66, ay + h * 0.52, w, ay + h);
    ctx.quadraticCurveTo(w * 0.84, ay + h * 0.66, w * 0.68, ay + h * 0.72);
    ctx.quadraticCurveTo(w * 0.57, ay + h * 0.64, w * 0.47, ay + h * 0.82);
    ctx.quadraticCurveTo(w * 0.35, ay + h * 0.66, w * 0.23, ay + h * 0.84);
    ctx.quadraticCurveTo(w * 0.11, ay + h * 0.72, 0, ay + h * 0.78);
    ctx.quadraticCurveTo(-w * 0.11, ay + h * 0.72, -w * 0.23, ay + h * 0.84);
    ctx.quadraticCurveTo(-w * 0.35, ay + h * 0.66, -w * 0.47, ay + h * 0.82);
    ctx.quadraticCurveTo(-w * 0.57, ay + h * 0.64, -w * 0.68, ay + h * 0.72);
    ctx.quadraticCurveTo(-w * 0.84, ay + h * 0.66, -w, ay + h);
    ctx.bezierCurveTo(-w * 0.66, ay + h * 0.52, -w * 0.26, ay + h * 0.16, 0, ay);
    ctx.closePath();
  };
  // Точка верхней кромки яруса (та же кривая, что в traceTier) — по ней лежит снег.
  const tierEdge = (ay, w, h, t, sgn) => {
    const u = 1 - t;
    const bx = 3 * u * u * t * (w * 0.26) + 3 * u * t * t * (w * 0.66) + t * t * t * w;
    const by = ay + 3 * u * u * t * (h * 0.16) + 3 * u * t * t * (h * 0.52) + t * t * t * h;
    return [sgn * bx, by];
  };
  // Список ярусов снизу вверх: нижний самый широкий, верхушки нижних перекрыты следующими.
  const tierList = [];
  for (let ti = 0; ti < nTiers; ti++) {
    const k = ti / (nTiers - 1);
    const h = step * 1.5 + 8;
    const ay = bottomY - h - (nTiers - 1 - ti) * step;
    const w = Math.max(10, topW + (maxW - topW) * Math.pow(k, 0.9) + (rnd(10 + ti) - 0.5) * 4);
    tierList.push({ ay, w, h, k });
  }
  for (let ti = 0; ti < nTiers; ti++) {
    const { ay, w, h, k } = tierList[ti];
    ctx.fillStyle = lerpColor(lerpColor(colMix, '#5aa864', 0.22 * (1 - k)), '#174030', night * 0.65);
    ctx.strokeStyle = lerpColor(darkMix, '#0d261c', night * 0.65);
    ctx.lineWidth = 2.0;
    traceTier(ay, w, h);
    ctx.fill();
    ctx.stroke();
    // Зима: снег полосой вдоль верхних (боковых) кромок яруса и комочками на кончиках.
    if (bare > 0.02) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, bare * 0.96);
      const g = ctx.createLinearGradient(0, ay, 0, ay + h);
      g.addColorStop(0, tone.light);
      g.addColorStop(0.6, tone.mid);
      g.addColorStop(1, tone.shade);
      for (const sgn of [-1, 1]) {
        const N = 8;
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const [ex, ey] = tierEdge(ay, w, h, t, sgn);
          const th = 0.9 + 5.2 * Math.sin(Math.PI * Math.pow(t, 0.85)) * (0.7 + 0.3 * t);
          pts.push([ex, ey, th]);
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        for (let i = pts.length - 1; i >= 0; i--) {
          const p = pts[i];
          ctx.lineTo(p[0] - sgn * p[2] * 0.55, p[1] + p[2] * 0.76);
        }
        ctx.closePath();
        ctx.fill();
        // Комочек снега на кончике лапы (внутри силуэта яруса).
        ctx.fillStyle = tone.mid;
        ctx.beginPath();
        ctx.ellipse(sgn * (w - 5.5), ay + h - 2.8, 4.4, 2.8, sgn * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colorAlpha(tone.glint, 0.65);
        ctx.beginPath();
        ctx.ellipse(sgn * (w - 6), ay + h - 3.8, 2.2, 1.3, sgn * 0.35, 0, Math.PI * 2);
        ctx.fill();
        // Блик по верхней кромке.
        ctx.strokeStyle = colorAlpha(tone.glint, 0.55);
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      // Маленький снежок на макушке яруса (не сплошная шапка).
      ctx.fillStyle = tone.mid;
      ctx.beginPath();
      ctx.ellipse(0, ay + h * 0.07, Math.min(7, w * 0.26), Math.max(2.4, h * 0.07), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Зима: небольшие сугробики у корней (ствол остаётся виден до земли).
  if (bare > 0.02) {
    drawSeasonSnowBlob(ctx, -27, 4, 23, 7, night, bare * 0.92);
    drawSeasonSnowBlob(ctx, 27, 4, 21, 6.5, night, bare * 0.9);
    drawSeasonSnowBlob(ctx, 0, 6, 30, 6, night, bare * 0.9);
  }
  // Праздник (зима): гирлянды/шары/звезда поверх ярусов и снега; мелкие и дальние ели — без декора.
  if (holidayHooks.active && s >= 0.95) holidayHooks.pine(ctx, tierList, H, night, x);
  ctx.restore();
}

/** Пышное старое лесное дерево с корнями и свисающими лианами/светлячками! */
export function drawPvGnarledTree(ctx, x, y, s, col, dark, night, withVines = false, season = null) {
  const sw = safeWeights(season || [0, 1, 0, 0]);
  const variant = Math.abs(Math.round(x / 41)) % DECID_AUTUMN.length;
  const spring = DECID_SPRING[variant % DECID_SPRING.length];
  const autumn = DECID_AUTUMN[variant];
  const leafMix = mixSeason(sw, [spring.leaf, col, autumn.leaf, DECID_WINTER.leaf]);
  const darkMix = mixSeason(sw, [spring.dark, dark, autumn.dark, DECID_WINTER.dark]);
  const lightMix = mixSeason(sw, [spring.light, '#a4e67a', autumn.light, '#b8c9da']);
  const bare = sw[3];
  const thinning = sw[2];
  const blossom = sw[0];
  const crownBase = Math.max(0, 1 - bare);
  const detail = Math.max(blossom * 0.75, thinning) * crownBase;
  drawSoftShadow(ctx, x, y + 2, 62 * s, 19 * s, 0.32);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const gnarledWind = windTreeBend(x, 0.7, 1);
  if (gnarledWind !== 0) ctx.rotate(gnarledWind);
  // Ствол: летом/весной/осенью — прежний; зимой — цельный ствол-дерево ниже.
  const gnarledBark = lerpColor('#5c3c26', '#261913', night * 0.62);
  if (bare < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - bare;
    ctx.fillStyle = lerpColor('#6e4427', '#2e1e18', night * 0.62);
    ctx.strokeStyle = lerpColor('#3d2414', '#1a110e', night * 0.62);
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-16, -68, -18, -148);
    ctx.lineTo(18, -148); ctx.quadraticCurveTo(16, -68, 26, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (bare > 0.02) {
    drawSeasonBareTree(ctx, {
      trunkOnly: true, seed: variant * 3 + 17, forkY: -132, baseHalfW: 27, topHalfW: 12,
      lean: (variant - 1.5) * 4, bark: gnarledBark, night, alpha: bare,
    });
  }
  // Осень: опавшие листья под деревом; зима: сугроб у ствола.
  if (thinning > 0.02) {
    drawSeasonFallenLeaves(ctx, 0, 4, 76, 9, DECID_AUTUMN.map((a) => a.leaf), night, thinning, variant + 2);
  }
  if (bare > 0.02) {
    drawSeasonSnowBlob(ctx, 2, 3, 62, 14, night, bare);
    drawSeasonSnowBlob(ctx, -40, 1, 30, 8, night, bare * 0.88);
    drawSeasonSnowBlob(ctx, 40, 1, 28, 7, night, bare * 0.85);
  }
  // Крона из 5 мягких облаков листвы плавно покачивается на ветру.
  const swing = swayWave(1.08, x * 0.012) * 0.024 + swayWave(1.95, x * 0.018 + 0.9) * 0.008 + windCrownWave(x, 0.5, 1);
  ctx.save();
  ctx.translate(0, -140);
  ctx.rotate(swing);
  ctx.translate(0, 140);
  const puffs = [[-52, -162, 42, 0], [52, -162, 42, 0], [-28, -206, 48, 1], [28, -206, 48, 1], [0, -178, 54, 1]];
  // Ветки: цельное дерево от развилки (ствол нарисован выше). Скелет виден только зимой (по winter weight).
  const gnarledBranchAlpha = Math.max(0, Math.min(1, (bare - 0.5) / 0.5));
  if (gnarledBranchAlpha > 0.02) {
    drawSeasonBareTree(ctx, {
      noTrunk: true, seed: variant * 5 + 19 + Math.abs(Math.round(x / 41)), forkY: -132, topHalfW: 12,
      spread: 94, crownCY: -56, crownRY: 70, forkSpan: 13, lean: (variant - 1.5) * 4,
      bark: gnarledBark, night, alpha: gnarledBranchAlpha, snow: bare,
    });
  }
  if (crownBase > 0.02) {
    const puffAlpha = (keep) => crownBase * (keep ? 1 : 1 - thinning * 0.1);
    ctx.fillStyle = lerpColor(darkMix, '#0d261d', night * 0.65);
    for (let i = 0; i < puffs.length; i++) {
      const [cx, cy, r, keep] = puffs[i];
      const a = puffAlpha(keep);
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(cx, cy, r + 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lerpColor(leafMix, '#184231', night * 0.65);
    for (let i = 0; i < puffs.length; i++) {
      const [cx, cy, r, keep] = puffs[i];
      const a = puffAlpha(keep);
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = crownBase;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.arc(-20, -212, 32, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (detail > 0.02) {
      drawSeasonLeafDabs(ctx, puffs, lightMix, night, detail, variant + 4);
    }
    // Весна: бело-розовые цветы-облачка.
    if (blossom > 0.02) {
      const spots = [[-34, -190, 7], [6, -224, 8], [36, -190, 7], [-14, -170, 6], [24, -166, 6], [-52, -164, 6], [54, -166, 6]];
      drawSeasonBlossoms(ctx, spots, night, blossom * crownBase * 0.93, variant + 5);
    }
  }
  // Лианы — только в тёплые сезоны (зимой исчезают плавно).
  if (withVines && bare < 0.98) {
    ctx.globalAlpha = Math.max(0, 1 - bare);
    ctx.strokeStyle = lerpColor('#4ca85c', '#1f5233', night * 0.6);
    ctx.lineWidth = 3;
    for (const [vx, vh] of [[-58, 58], [-22, 44], [34, 62], [62, 48]]) {
      ctx.beginPath(); ctx.moveTo(vx, -138); ctx.quadraticCurveTo(vx + 6, -138 + vh * 0.5, vx - 2, -138 + vh); ctx.stroke();
    }
    ctx.globalAlpha = 1;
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
export function drawPvCadancePalace(ctx, x, y, night = 0, elapsed = 0, season = null) {
  const snowS = safeWeights(season || [0, 1, 0, 0])[3];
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
  // Зима: снег на крышах, башенках, балконе и подоконниках (не закрывает окна/дверь/герб).
  if (snowS > 0.02) {
    // Боковые крылья: снег только на свесах вне окон башенок (строго внутри контура крыш).
    drawSeasonSnowBlob(ctx, -188, -203, 9, 4.5, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, -104, -203, 9, 4.5, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, 104, -203, 9, 4.5, night, snowS * 0.95);
    drawSeasonSnowBlob(ctx, 188, -203, 9, 4.5, night, snowS * 0.95);
    drawSeasonRoofSnowCap(ctx, [[-60, -206], [-30, -246], [0, -289], [30, -246], [60, -206]], [[36, -228], [0, -248], [-36, -228]], night, snowS);
    for (const tx of [-148, 148]) {
      drawSeasonRoofSnowCap(ctx, [[tx - 28, -292], [tx, -346], [tx + 28, -292]], [[tx + 18, -305], [tx, -314], [tx - 18, -305]], night, snowS);
    }
    drawSeasonSnowStrip(ctx, -70, -210, 140, 6, night, snowS * 0.95, 3);
    for (const wx of [-92, 92]) {
      drawSeasonSnowStrip(ctx, wx - 26, -83, 52, 5, night, snowS * 0.92, 2.5);
    }
    drawSeasonSnowBlob(ctx, -190, 2, 30, 9, night, snowS * 0.92);
    drawSeasonSnowBlob(ctx, 190, 2, 28, 8, night, snowS * 0.9);
  }
  if (holidayHooks.active) holidayHooks.landmark(ctx, 'palace', night);
  ctx.restore();
}
