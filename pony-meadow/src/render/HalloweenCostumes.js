/**
 * Костюмы Хэллоуина (осенний праздник) — этап H1: прототип для art-preview.
 * См. docs/HALLOWEEN_COSTUMES_SPEC.md.
 *
 * Модуль импортируется ТОЛЬКО art-preview.html: игровой бандл (PonyRenderer.js → PonyCostumes.js)
 * на этапе H1 не меняется. В мире (H2) PonyRenderer вызовет drawHalloweenCostume /
 * drawSpikeHalloweenCostume по тем же слоям, что и зимние костюмы: 'body', 'skirt', 'head'.
 *
 * Ноги: дальние — в слое 'body' (корпус уже нарисован → покрываем от колена), ближние — в слое 'skirt'
 * (до подола). Геометрия повторяет _drawSmoothLeg по углам pony.pose — правки PonyRenderer не нужны.
 * Всё процедурно: без PNG/base64, без Unicode-эмодзи, без Math.random и частиц.
 * Верхнеуровневые имена с префиксом hc/HC_ — уникальны (check-globals 0 дублей).
 */

const HC_OUTLINE = '#2a1b33';

// ---------------------------------------------------------------------------
// Базовые формы и мелкие помощники
// ---------------------------------------------------------------------------

/** Силуэт корпуса (тот же, что у зимних: x −33..28, y −31..12). */
function hcTorsoPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-31, -14);
  ctx.bezierCurveTo(-26, -26, -10, -31, 8, -29);
  ctx.bezierCurveTo(18, -28, 26, -24, 28, -16);
  ctx.lineTo(27, 1);
  ctx.bezierCurveTo(24, 9, 12, 12, -2, 11);
  ctx.bezierCurveTo(-16, 12, -28, 10, -33, 3);
  ctx.closePath();
}

/** Круг с заливкой и обводкой. */
function hcDot(ctx, x, y, r, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Звезда (n лучей). */
function hcStar(ctx, cx, cy, R, n = 5, rot = -Math.PI / 2, inner = 0.46, fill = null, stroke = null, lw = 1) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? R : R * inner;
    const a = rot + (i * Math.PI) / n;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Сердце (path). */
function hcHeart(ctx, cx, cy, s, fill, stroke = null, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.82);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.12, cx - s * 0.92, cy - s * 0.78, cx - s * 0.34, cy - s * 0.62);
  ctx.bezierCurveTo(cx - s * 0.12, cy - s * 0.56, cx, cy - s * 0.36, cx, cy - s * 0.2);
  ctx.bezierCurveTo(cx, cy - s * 0.36, cx + s * 0.12, cy - s * 0.56, cx + s * 0.34, cy - s * 0.62);
  ctx.bezierCurveTo(cx + s * 0.92, cy - s * 0.78, cx + s * 1.15, cy + s * 0.12, cx, cy + s * 0.82);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Гранёный бриллиант. */
function hcDiamond(ctx, x, y, s, colA, colB, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colA;
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.lineTo(s * 0.86, -s * 0.22); ctx.lineTo(0, s); ctx.lineTo(-s * 0.86, -s * 0.22);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (colB) {
    ctx.fillStyle = colB;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.86, -s * 0.22); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.86, -s * 0.22); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.moveTo(-s * 0.86, -s * 0.22); ctx.lineTo(s * 0.86, -s * 0.22); ctx.stroke();
  ctx.restore();
}

/** Бантик (две петли + узел). */
function hcBow(ctx, x, y, s, fill, edge, knot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(-5.4, 0, 5.8, 3.8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(5.4, 0, 5.8, 3.8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  hcDot(ctx, 0, 0.4, 2.5, knot || fill, edge || HC_OUTLINE, 1.1);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-6.6, -1.4, 2.2, 1.1, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6.6, -1.4, 2.2, 1.1, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Цветок (5 лепестков + серединка). */
function hcFlower(ctx, x, y, s, petal, center) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.fillStyle = petal;
    ctx.strokeStyle = 'rgba(42,27,51,0.4)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.56, s * 0.4, a, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  hcDot(ctx, 0, 0, s * 0.36, center || '#ffd23f', 'rgba(42,27,51,0.5)', 0.8);
  ctx.restore();
}

/** Лист (эллипс с прожилкой). */
function hcLeaf(ctx, x, y, s, rot, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(0, -s * 0.8, s, 0);
  ctx.quadraticCurveTo(0, s * 0.8, -s, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
  ctx.restore();
}

/** Заплатка с нитками-крестиками. */
function hcPatch(ctx, x, y, w, h, fill, stitch, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stitch || HC_OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 1.8); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 1.6, -h / 4); ctx.lineTo(-w / 2 + 2, -h / 4);
  ctx.moveTo(-w / 2 - 1.6, h / 4); ctx.lineTo(-w / 2 + 2, h / 4);
  ctx.moveTo(w / 2 + 1.6, -h / 4); ctx.lineTo(w / 2 - 2, -h / 4);
  ctx.moveTo(w / 2 + 1.6, h / 4); ctx.lineTo(w / 2 - 2, h / 4);
  ctx.stroke();
  ctx.restore();
}

/** Шов: линия с поперечными стежками. */
function hcStitchLine(ctx, x1, y1, x2, y2, col, n = 4) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  ctx.save();
  ctx.strokeStyle = col || HC_OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x1 + dx * t, py = y1 + dy * t;
    ctx.moveTo(px - nx * 2.2, py - ny * 2.2); ctx.lineTo(px + nx * 2.2, py + ny * 2.2);
  }
  ctx.stroke();
  ctx.restore();
}

/** Молния (зигзаг) — для броши/шарфа. */
function hcBolt(ctx, x, y, s, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s); ctx.lineTo(s * 0.75, -s * 0.1); ctx.lineTo(s * 0.18, -s * 0.05);
  ctx.lineTo(s * 0.5, s); ctx.lineTo(-s * 0.75, s * 0.05); ctx.lineTo(-s * 0.12, s * 0.05);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Маленькая мышка-заколка (силуэт: тельце + два уха-крыла). */
function hcBat(ctx, x, y, s, fill, edge, eye) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || HC_OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-s * 1.5, -s * 0.9, -s * 1.6, s * 0.2);
  ctx.quadraticCurveTo(-s * 0.9, s * 0.1, -s * 0.4, s * 0.7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(s * 1.5, -s * 0.9, s * 1.6, s * 0.2);
  ctx.quadraticCurveTo(s * 0.9, s * 0.1, s * 0.4, s * 0.7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  hcDot(ctx, 8, 0, s * 0.26, fill, edge || HC_OUTLINE, 1.1);
  hcDot(ctx, 16, 0, s * 0.30, fill, edge || HC_OUTLINE, 1.2);
  if (eye) { hcDot(ctx, 16.6, -0.4, 0.9, eye, null); hcDot(ctx, 8.6, -0.4, 0.8, eye, null); }
  ctx.restore();
}

/** Псевдослучайное 0..1 по индексу (без Math.random). */
function hcHash(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Радужная диагональная заливка текущего клипа. */
function hcRainbowStripes(ctx, x0, y0, x1, y1, cols) {
  const n = cols.length;
  const total = (x1 - x0) + (y1 - y0);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(x0 + (total / n) * i, y1);
    ctx.lineTo(x0 + (total / n) * i + 7, y1);
    ctx.lineTo(x0 + (total / n) * (i + 1) + 7, y0);
    ctx.lineTo(x0 + (total / n) * (i + 1), y0);
    ctx.closePath();
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// Ноги: рама по углам pony.pose (повтор _drawSmoothLeg) + накладки костюма
// ---------------------------------------------------------------------------

function hcLegFrames(pony) {
  const p = (pony && pony.pose) || {};
  if (p.sitBlend >= 0.78 || p.lieBlend >= 0.72) return null;
  const mk = (sx, sy, a1, a2, isBack) => {
    const L1 = isBack ? 23.5 : 22.5;
    const L2 = 27.5;
    const kx = sx + Math.sin(a1) * L1;
    const ky = sy + Math.cos(a1) * L1;
    const hx = kx + Math.sin(a2) * L2;
    const hy = ky + Math.cos(a2) * L2;
    return { kx, ky, hx, hy, a2, isBack };
  };
  return {
    br: mk(-10, -2, p.br1 ?? -0.24, p.br2 ?? 0.02, true),
    fr: mk(21, 1, p.fr1 ?? -0.06, p.fr2 ?? 0.04, false),
    bl: mk(-21, 0, p.bl1 ?? -0.34, p.bl2 ?? 0.06, true),
    fl: mk(13, 2, p.fl1 ?? 0.04, p.fl2 ?? 0.02, false),
  };
}

/** Контур ноги от колена до копыта (как _drawSmoothLeg, с масштабом толщины m). */
function hcLegTrace(ctx, fr, m) {
  const rMid = (fr.isBack ? 5.3 : 4.5) * m;
  const rBot = (fr.isBack ? 9.4 : 9.1) * m;
  const hockPush = fr.isBack ? 2.4 : 0;
  const a2 = fr.a2;
  const n2x = Math.cos(a2), n2y = -Math.sin(a2);
  const d2x = Math.sin(a2), d2y = Math.cos(a2);
  const { kx, ky, hx, hy } = fr;
  const midF = { x: kx + n2x * rMid, y: ky + n2y * rMid };
  const midB = { x: kx - n2x * (rMid + hockPush), y: ky - n2y * (rMid + hockPush) };
  const botF = { x: hx + n2x * (rBot + 1.4) - d2x * 3.4, y: hy + n2y * (rBot + 1.4) - d2y * 3.4 };
  const botB = { x: hx - n2x * (rBot - 0.6) - d2x * 3.4, y: hy - n2y * (rBot - 0.6) - d2y * 3.4 };
  const soleF = { x: hx + n2x * (rBot - 2.2) + d2x * 0.5, y: hy + n2y * (rBot - 2.2) + d2y * 0.5 };
  const soleB = { x: hx - n2x * (rBot - 2.8) + d2x * 0.5, y: hy - n2y * (rBot - 2.8) + d2y * 0.5 };
  ctx.beginPath();
  ctx.moveTo(midF.x, midF.y);
  ctx.quadraticCurveTo(kx + n2x * rMid, ky + n2y * rMid, botF.x, botF.y);
  ctx.quadraticCurveTo(hx + n2x * (rBot + 1.5) + d2x * 0.7, hy + n2y * (rBot + 1.5) + d2y * 0.7, soleF.x, soleF.y);
  ctx.lineTo(soleB.x, soleB.y);
  ctx.quadraticCurveTo(hx - n2x * (rBot - 0.3) + d2x * 0.7, hy - n2y * (rBot - 0.3) + d2y * 0.7, botB.x, botB.y);
  ctx.quadraticCurveTo(midB.x, midB.y, midB.x, midB.y);
  ctx.lineTo(midF.x, midF.y);
  ctx.closePath();
}

/**
 * Накладка костюма на ногу: pants | boots | bandage | stockings | leaves | bone | paws.
 * Палитра p — общая палитра образа.
 */
function hcLegCover(ctx, fr, kind, p) {
  if (!fr) return;
  const m = 1.08;
  const fill = kind === 'pants' ? (p.pants || '#6a5a7a')
    : kind === 'boots' ? (p.boot || '#1b1b2c')
      : kind === 'bandage' ? (p.wrap || '#f2ead7')
        : kind === 'stockings' ? (p.legA || '#6a3be0')
          : kind === 'bone' ? (p.bone || '#f4efd9')
            : kind === 'paws' ? (p.fur || '#23233a')
              : (p.leaf || '#2fae4a');
  const edge = p.outline || p.dark || HC_OUTLINE;
  const a = fr.a2;
  const nx = Math.cos(a), ny = -Math.sin(a);
  const dx = Math.sin(a), dy = Math.cos(a);
  ctx.save();

  if (kind === 'leaves') {
    // Лиственный манжет у копыта: полоска + 3 листа.
    const cx = fr.kx + dx * 27.5 * 0.74;
    const cy = fr.ky + dy * 27.5 * 0.74;
    ctx.strokeStyle = p.body2 || '#ffb056';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - nx * 8, cy - ny * 8); ctx.lineTo(cx + nx * 8, cy + ny * 8); ctx.stroke();
    hcLeaf(ctx, cx - nx * 7 + dx * 1, cy - ny * 7 + dy * 1, 7.4, a - 0.5 + Math.PI, p.leaf || '#2fae4a', p.rib || '#1b6b2a');
    hcLeaf(ctx, cx + dx * 5, cy + dy * 5, 8.4, a + Math.PI, p.leaf2 || p.leaf || '#3fc45a', p.rib || '#1b6b2a');
    hcLeaf(ctx, cx + nx * 7 + dx * 1, cy + ny * 7 + dy * 1, 7.4, a + 0.5 + Math.PI, p.leaf || '#2fae4a', p.rib || '#1b6b2a');
    ctx.restore();
    return;
  }

  hcLegTrace(ctx, fr, m);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  hcLegTrace(ctx, fr, m);
  ctx.clip();

  if (kind === 'bandage') {
    ctx.strokeStyle = p.shade || '#c9b78f';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const y = fr.ky - 6 + i * 5.6;
      ctx.beginPath();
      ctx.moveTo(fr.kx - 22, y + (fr.hy - fr.ky) * 0.16);
      ctx.lineTo(fr.hx + 24, y);
      ctx.stroke();
    }
    ctx.strokeStyle = p.wrap2 || '#fff8e8';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) {
      const y = fr.ky - 3.6 + i * 5.6;
      ctx.beginPath();
      ctx.moveTo(fr.kx - 22, y + (fr.hy - fr.ky) * 0.16);
      ctx.lineTo(fr.hx + 24, y);
      ctx.stroke();
    }
  } else if (kind === 'stockings') {
    ctx.strokeStyle = p.legB || '#ffd23f';
    ctx.lineWidth = 4.2;
    for (let i = 0; i < 9; i++) {
      const y = fr.ky + 2 + i * 5.0;
      ctx.beginPath();
      ctx.moveTo(fr.kx - 24, y);
      ctx.lineTo(fr.hx + 26, y);
      ctx.stroke();
    }
  } else if (kind === 'paws') {
    ctx.strokeStyle = 'rgba(255,255,255,0.26)';
    ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(fr.hx + nx * i * 4.0 + dx * 1, fr.hy + ny * i * 4.0 + dy * 1);
      ctx.lineTo(fr.hx + nx * i * 4.0 + dx * 7, fr.hy + ny * i * 4.0 + dy * 7);
      ctx.stroke();
    }
  } else if (kind === 'bone') {
    ctx.strokeStyle = p.shade || '#c9b78f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fr.kx + nx * 1 + dx * 1, fr.ky + ny * 1 + dy * 1);
    ctx.lineTo(fr.hx + nx * 1 + dx * 5, fr.hy + ny * 1 + dy * 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(fr.hx - nx * 9 - dx * 2, fr.hy - ny * 9 + dy * 2);
    ctx.lineTo(fr.hx + nx * 9 - dx * 2, fr.hy + ny * 9 + dy * 2);
    ctx.stroke();
  } else if (kind === 'pants') {
    // Рваные штаны: ткань до середины голени, ниже — «голая» нога; зубчатый край + заплатка.
    const yy = fr.ky + (fr.hy - fr.ky) * 0.58;
    ctx.fillStyle = fill;
    ctx.fillRect(fr.kx - 30, fr.ky - 14, 64 + Math.abs(fr.hx - fr.kx), yy - fr.ky + 16);
    ctx.beginPath();
    ctx.moveTo(fr.kx - 26, yy);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const px = fr.kx + (fr.hx - fr.kx) * t + nx * (i % 2 ? 9 : -1);
      ctx.lineTo(px, yy + (i % 2 ? 6 : 0));
    }
    ctx.lineTo(fr.hx + 30, yy - 6);
    ctx.lineTo(fr.hx + 30, fr.ky - 6);
    ctx.lineTo(fr.kx - 26, fr.ky - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.stitch || HC_OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fr.kx - 26, yy);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const px = fr.kx + (fr.hx - fr.kx) * t + nx * (i % 2 ? 9 : -1);
      ctx.lineTo(px, yy + (i % 2 ? 6 : 0));
    }
    ctx.stroke();
    hcPatch(ctx, (fr.kx + fr.hx) * 0.5, fr.ky + 4, 9, 8, p.patch || '#e8c95a', p.stitch || HC_OUTLINE, 0.12);
  } else if (kind === 'boots') {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fr.kx + dx * 4 - nx * 1, fr.ky + dy * 4 - ny * 1);
    ctx.lineTo(fr.hx + dx * 1 - nx * 1, fr.hy + dy * 1 - ny * 1);
    ctx.stroke();
  }
  ctx.restore();

  // Манжета у колена.
  if (kind === 'boots' || kind === 'stockings' || kind === 'paws' || kind === 'bandage') {
    const hw = (fr.isBack ? 7.4 : 6.2) * m;
    const cuff = kind === 'boots' ? (p.boot2 || '#c9a6ff')
      : kind === 'stockings' ? (p.legB || '#ffd23f')
        : kind === 'paws' ? (p.fur2 || '#3a3a5a')
          : (p.wrap2 || '#fff8e8');
    ctx.strokeStyle = cuff;
    ctx.lineWidth = kind === 'paws' ? 3.2 : 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fr.kx - nx * hw, fr.ky - ny * hw);
    ctx.lineTo(fr.kx + nx * hw, fr.ky + ny * hw);
    ctx.stroke();
  }

  hcLegTrace(ctx, fr, m);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  if (kind === 'bone') {
    hcDot(ctx, fr.kx + nx * 3.4, fr.ky + ny * 3.4, 3.4, fill, edge, 1.3);
  }
  if (kind === 'boots') {
    // Острый носок сапожка.
    ctx.fillStyle = fill;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fr.hx + dx * 5 - 1, fr.hy + dy * 5 + 3);
    ctx.lineTo(fr.hx + dx * 14, fr.hy + dy * 14 - 1);
    ctx.lineTo(fr.hx + dx * 6 + 4, fr.hy + dy * 6 + 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ОБЩИЕ ОБРАЗЫ (8) — каждый рисует слои body / skirt / head; варианты отличаются формой
// ---------------------------------------------------------------------------

function hcZombie(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'pants', p); hcLegCover(ctx, frames.fr, 'pants', p); }
    ctx.save();
    hcTorsoPath(ctx);
    ctx.fillStyle = p.jacket;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Рубашка-прореха клином.
    ctx.fillStyle = p.shirt;
    ctx.beginPath(); ctx.moveTo(-6, -32); ctx.lineTo(12, -30); ctx.lineTo(4, 2); ctx.lineTo(-13, 4); ctx.closePath(); ctx.fill();
    // Заплатка на боку и шов на плече.
    hcPatch(ctx, -23, -12, 11, 9, p.patch, p.stitch, -0.15);
    hcStitchLine(ctx, 12, -25, 22, -17, p.stitch, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    // Оторванный лацкан.
    ctx.fillStyle = p.jacket2; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(16, -30); ctx.lineTo(26, -22); ctx.lineTo(18, -15); ctx.lineTo(11, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'pants', p); hcLegCover(ctx, frames.fl, 'pants', p); }
    const hem = o.fem ? 27 : 22;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-34, -3);
    ctx.lineTo(29, -3);
    const n = 7;
    for (let i = n; i >= 0; i--) {
      const x = -34 + (63 / n) * i;
      const tip = i % 2 === 0;
      const y = tip ? hem + 3 + hcHash(i + (o.fem ? 5 : 0)) * 5 : hem - 6;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = p.jacket2;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 13, -4); ctx.lineTo(i * 15, 34); ctx.stroke();
    }
    hcPatch(ctx, 16, 10, 12, 10, p.patch, p.stitch, 0.2);
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
    for (let i = n; i >= 0; i--) {
      const x = -34 + (63 / n) * i;
      const tip = i % 2 === 0;
      const y = tip ? hem + 3 + hcHash(i + (o.fem ? 5 : 0)) * 5 : hem - 6;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (o.fem) hcBow(ctx, -4, 2, 0.9, p.patch, p.outline, p.shirt);
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.fem) {
      // Кривой бант на макушке.
      hcBow(ctx, -9, -35, 1.0, p.patch, p.outline, p.shirt);
      hcPatch(ctx, 4, -33, 8, 6, p.jacket2, p.stitch, 0.2);
    } else {
      // Росток-травинка и пластырь на макушке.
      ctx.strokeStyle = p.leaf; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -36); ctx.quadraticCurveTo(-17, -44, -11, -49); ctx.stroke();
      hcLeaf(ctx, -9, -49, 5.4, -0.5, p.leaf, p.outline);
      hcLeaf(ctx, -16, -44, 4.6, -2.4, p.leaf2, p.outline);
      hcPatch(ctx, 2, -35, 9, 6, p.patch, p.stitch, -0.15);
    }
    ctx.restore();
  }
}

function hcVampire(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'boots', p); hcLegCover(ctx, frames.fr, 'boots', p); }
    ctx.save();
    // Низкие отвороты воротника плаща — лежат вдоль шеи/спины (не торчат вверх и не закрывают морду/шляпу).
    ctx.fillStyle = p.cape; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-12, -24); ctx.quadraticCurveTo(-20, -18, -24, -8); ctx.lineTo(-14, -6); ctx.quadraticCurveTo(-10, -14, -12, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -26); ctx.quadraticCurveTo(18, -20, 20, -10); ctx.lineTo(10, -8); ctx.quadraticCurveTo(8, -16, 12, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Подкладка отворотов.
    ctx.fillStyle = p.lining;
    ctx.beginPath(); ctx.moveTo(-11, -22); ctx.quadraticCurveTo(-17, -15, -20, -9); ctx.lineTo(-14, -8); ctx.quadraticCurveTo(-12, -14, -11, -22); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -24); ctx.quadraticCurveTo(16, -17, 17, -11); ctx.lineTo(11, -10); ctx.quadraticCurveTo(10, -15, 12, -24); ctx.closePath(); ctx.fill();
    // Жилет/корсет.
    hcTorsoPath(ctx); ctx.fillStyle = p.vest; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = p.shirt;
    ctx.beginPath(); ctx.moveTo(9, -34); ctx.lineTo(1, -12); ctx.lineTo(15, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(9, -32); ctx.lineTo(1, -12); ctx.lineTo(15, -22); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    for (let i = 0; i < 3; i++) hcDot(ctx, 6.6 - i * 0.5, -9 + i * 6.2, 2.2, p.trim, p.outline, 1);
    // Брошь: бриллиант / сердце / молния / мышка.
    if (o.gem) hcDiamond(ctx, 11, -15, 5.6, '#ffffff', o.gem, p.outline);
    else if (o.hearts) hcHeart(ctx, 11, -15, 5.4, p.trim, p.outline, 1.2);
    else if (o.bolt) hcBolt(ctx, 11, -15, 6.4, p.trim, p.outline);
    else if (o.batPin) hcBat(ctx, 5, -16, 5.6, p.trim, p.outline, p.lining);
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'boots', p); hcLegCover(ctx, frames.fl, 'boots', p); }
    ctx.save();
    // Плащ: широкий, с фестончатым/острым подолом.
    const hem = o.fem ? 28 : 25;
    const n = o.fem ? 7 : 6;
    ctx.beginPath();
    ctx.moveTo(-34, -3);
    ctx.quadraticCurveTo(-50, 8, -54, hem);
    for (let i = 0; i <= n; i++) {
      const x = -54 + (100 / n) * i;
      const y = i % 2 === 0 ? hem + (o.fem ? 1 : 4) : hem - 7;
      ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(48, 8, 30, -3);
    ctx.closePath();
    ctx.fillStyle = p.cape;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Подкладка (полоса слева/спереди) или радужные полосы.
    ctx.beginPath();
    ctx.moveTo(-16, -6); ctx.lineTo(-6, -6); ctx.lineTo(-9, hem + 6); ctx.lineTo(-26, hem + 6); ctx.closePath();
    if (o.capeStripes) {
      ctx.save(); ctx.clip();
      hcRainbowStripes(ctx, -28, -8, -4, hem + 6, o.capeStripes);
      ctx.restore();
    } else {
      ctx.fillStyle = p.lining; ctx.fill();
    }
    // Вторая узкая полоса подкладки спереди.
    ctx.beginPath();
    ctx.moveTo(24, -6); ctx.lineTo(30, -6); ctx.quadraticCurveTo(36, 8, 34, hem + 4); ctx.lineTo(28, hem + 4); ctx.quadraticCurveTo(30, 8, 24, -6); ctx.closePath();
    ctx.fillStyle = p.lining; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(-30, 4, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.1; ctx.stroke();
    // Передние фалды жилета.
    ctx.fillStyle = p.vest; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(4, 0); ctx.lineTo(1, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(16, 0); ctx.lineTo(9, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = p.trim; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(0, 13); ctx.moveTo(15, 2); ctx.lineTo(9, 13); ctx.stroke();
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    // Аккуратные маленькие клыки у рта.
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(42,27,51,0.55)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(23.2, 10.6); ctx.lineTo(25.2, 10.6); ctx.lineTo(24.2, 14.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28.6, 10.2); ctx.lineTo(30.4, 10.2); ctx.lineTo(29.5, 13.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (o.fem) hcBow(ctx, -11, -34, 0.85, p.lining, p.outline, p.trim);
    else hcBat(ctx, -14, -35, 5.6, p.cape, p.outline, p.lining);
    ctx.restore();
  }
}

function hcMummy(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'bandage', p); hcLegCover(ctx, frames.fr, 'bandage', p); }
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.wrap; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2.2;
    for (let i = 0; i < 11; i++) {
      ctx.beginPath(); ctx.moveTo(-46, -40 + i * 7.4); ctx.lineTo(36, -48 + i * 7.4); ctx.stroke();
    }
    ctx.strokeStyle = p.wrap2; ctx.lineWidth = 1.1;
    for (let i = 0; i < 11; i++) {
      ctx.beginPath(); ctx.moveTo(-46, -37.6 + i * 7.4); ctx.lineTo(36, -45.6 + i * 7.4); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    if (o.amulet) {
      // Золотой солнечный диск с камнем.
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.strokeStyle = '#c98f00'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(11 + Math.cos(a) * 7.4, -14 + Math.sin(a) * 7.4); ctx.lineTo(11 + Math.cos(a) * 10.4, -14 + Math.sin(a) * 10.4); ctx.stroke();
      }
      hcDot(ctx, 11, -14, 7.0, p.accent, p.outline, 1.4);
      hcDot(ctx, 11, -14, 3.8, p.gem || '#32c8ff', '#0d5a6b', 1.1);
      hcDot(ctx, 9.8, -15.4, 1.2, '#ffffff', null);
    }
    if (o.rope) {
      ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-31, 3); ctx.quadraticCurveTo(-6, 10, 26, 3); ctx.stroke();
      ctx.strokeStyle = '#7a5524'; ctx.lineWidth = 1.2;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10 - 1, 1.5 + (i % 2) * 1.5); ctx.lineTo(i * 10 + 3, 8.5 + (i % 2)); ctx.stroke(); }
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'bandage', p); hcLegCover(ctx, frames.fl, 'bandage', p); }
    const hem = o.sash ? 25 : 23;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
    ctx.quadraticCurveTo(38, 8, 34, hem - 6);
    ctx.quadraticCurveTo(0, hem + 5, -38, hem - 6);
    ctx.quadraticCurveTo(-43, 8, -34, -3);
    ctx.closePath();
    ctx.fillStyle = p.wrap; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(-48, -8 + i * 6.4); ctx.lineTo(42, -14 + i * 6.4); ctx.stroke();
    }
    ctx.strokeStyle = p.wrap2; ctx.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(-48, -5.6 + i * 6.4); ctx.lineTo(42, -11.6 + i * 6.4); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.1; ctx.stroke();
    // Свисающие концы бинта (или пояс с узлом).
    if (o.sash) {
      ctx.fillStyle = p.accent; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-34, -4, 63, 9, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, 2); ctx.quadraticCurveTo(34, 8, 32, 22); ctx.lineTo(25, 20); ctx.lineTo(26, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, 3); ctx.quadraticCurveTo(40, 4, 42, 15); ctx.lineTo(36, 14); ctx.lineTo(30, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      hcDot(ctx, 26, 2, 4.2, p.accent, p.outline, 1.4);
    } else {
      ctx.fillStyle = p.wrap; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-32, 14); ctx.quadraticCurveTo(-40, 24, -36, 34); ctx.lineTo(-30, 32); ctx.lineTo(-27, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.shade; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-33, 20); ctx.lineTo(-29, 21); ctx.moveTo(-35, 26); ctx.lineTo(-31, 27); ctx.stroke();
      if (o.rope) {
        ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-33, -2); ctx.quadraticCurveTo(-6, 6, 29, -2); ctx.stroke();
        ctx.beginPath(); ctx.arc(-30, 8, 6, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  } else if (layer === 'head') {
    // Повязка только по верху головы (лицо и глаза открыты) + свисающий конец.
    ctx.save();
    ctx.translate(-4, -33);
    ctx.rotate(-0.12);
    ctx.fillStyle = p.wrap; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-16, -5.5, 31, 9, 4.2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(-10, 1.5); ctx.moveTo(-1, -3.5); ctx.lineTo(-1, 1.5); ctx.moveTo(8, -3.5); ctx.lineTo(8, 1.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15, 1); ctx.quadraticCurveTo(-24, 6, -22, 14); ctx.lineTo(-17.5, 11); ctx.lineTo(-15, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (o.amulet) {
      ctx.fillStyle = p.accent; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-13, -7, 24, 4, 2); ctx.fill(); ctx.stroke();
      hcDot(ctx, -1, -5, 2.6, p.gem || '#32c8ff', p.outline, 1);
    }
    ctx.restore();
  }
}

function hcWitch(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'stockings', p); hcLegCover(ctx, frames.fr, 'stockings', p); }
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.dress; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = p.dress2;
    ctx.beginPath(); ctx.moveTo(-6, -32); ctx.lineTo(14, -30); ctx.lineTo(9, 12); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    // Пояс-кушак.
    ctx.strokeStyle = p.trim; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-6, 9, 25, 1); ctx.stroke();
    // Брошь.
    if (o.stars) hcStar(ctx, 10, -14, 6.2, 5, -Math.PI / 2, 0.46, p.trim, p.outline, 1.2);
    else if (o.gems) hcDiamond(ctx, 10, -14, 6.2, '#ffffff', p.trim, p.outline);
    else if (o.flowers) hcFlower(ctx, 10, -14, 5.4, p.trim, '#ffd23f');
    else hcDot(ctx, 10, -14, 4.0, p.trim, p.outline, 1.4);
    // Пелерина (короткая накидка на плечах).
    if (!o.noCapelet) {
      ctx.fillStyle = p.dress2; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-22, -29); ctx.quadraticCurveTo(-2, -36, 18, -29); ctx.quadraticCurveTo(27, -20, 24, -10);
      ctx.quadraticCurveTo(4, -4, -26, -11); ctx.quadraticCurveTo(-28, -20, -22, -29);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-25, -13); ctx.quadraticCurveTo(4, -6, 23, -12); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'stockings', p); hcLegCover(ctx, frames.fl, 'stockings', p); }
    ctx.save();
    // Метёлка за спиной (если есть).
    if (o.broom) {
      ctx.save();
      ctx.translate(-34, 6);
      ctx.rotate(-0.42);
      ctx.strokeStyle = '#7a4f24'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-36, 0); ctx.stroke();
      ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 2.2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-52, i * 4.2 - 1); ctx.stroke();
      }
      ctx.strokeStyle = p.trim; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-36, -5); ctx.lineTo(-36, 5); ctx.stroke();
      if (o.flowers) hcFlower(ctx, -38, -6, 4.2, p.trim, '#ffd23f');
      ctx.restore();
    }
    const hem = o.long ? 38 : 28;
    const n = 7;
    ctx.beginPath();
    ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
    ctx.quadraticCurveTo(40, 10, 38, hem - 6);
    for (let i = n; i >= 0; i--) {
      const x = 38 - (78 / n) * i;
      const y = i % 2 === 0 ? hem : hem - 6;
      ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(-46, 10, -34, -3);
    ctx.closePath();
    ctx.fillStyle = p.dress;
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = p.dress2;
    for (let i = -3; i <= 2; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * 10 - 2, -5); ctx.lineTo(i * 10 + 3, -5);
      ctx.lineTo(i * 14 + 8, hem + 6); ctx.lineTo(i * 14 - 6, hem + 6);
      ctx.closePath(); ctx.fill();
    }
    if (o.stars) {
      for (const [sx, sy, sr] of [[-26, 8, 4.2], [-4, 13, 3.4], [16, 8, 4.6], [26, 18, 3.0], [-14, 19, 2.6]]) {
        hcStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.trim, null);
      }
    } else if (o.gems) {
      for (const [dx, dy, ds] of [[-26, 9, 5.0], [-4, 14, 4.2], [16, 9, 5.2], [27, 17, 3.4]]) hcDiamond(ctx, dx, dy, ds, '#ffffff', p.trim, p.outline);
    } else if (o.flowers) {
      for (const [fx, fy, fr] of [[-26, 9, 4.6], [-6, 14, 4.2], [14, 9, 4.8], [27, 17, 3.8]]) hcFlower(ctx, fx, fy, fr, p.trim, '#ffd23f');
    }
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 2.1; ctx.stroke();
    ctx.strokeStyle = p.trim; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-38, hem - 8); ctx.quadraticCurveTo(0, hem - 1, 38, hem - 8); ctx.stroke();
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.noHat) {
      // Венец-ободок со звездой и полумесяцем (тиара Каденс рисуется отдельно, рог свободен).
      ctx.strokeStyle = p.trim; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-21, -36); ctx.quadraticCurveTo(-8, -44, 8, -37); ctx.stroke();
      ctx.strokeStyle = 'rgba(42,27,51,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-21, -34.4); ctx.quadraticCurveTo(-8, -42.4, 8, -35.4); ctx.stroke();
      hcStar(ctx, -7, -42, 6.2, 5, -Math.PI / 2, 0.46, p.trim, p.outline, 1.2);
      ctx.fillStyle = p.trim; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-21, -37, 6.2, 0.6, 5.1, false); ctx.arc(-18, -37, 5.2, 4.6, 1.1, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      hcStar(ctx, 3, -38, 3.0, 5, -Math.PI / 2, 0.46, p.trim, p.outline, 1);
    } else {
      ctx.translate(-6, -33);
      ctx.rotate(o.tilt ?? 0.04);
      // Поля шляпы.
      ctx.fillStyle = p.hat; ctx.strokeStyle = p.outline; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Конус (прямой или загнутый).
      const tipX = o.bent ? 17 : 2;
      const tipY = o.bent ? -17 : -32;
      const cone = () => {
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.quadraticCurveTo(-10, -18, tipX, tipY);
        ctx.quadraticCurveTo(10, -16, 15, 0);
        ctx.closePath();
      };
      cone(); ctx.fillStyle = p.hat; ctx.fill();
      ctx.save(); ctx.clip();
      if (o.stars) {
        for (const [sx, sy, sr] of [[-6, -9, 3.4], [6, -18, 3.8], [-1, -24, 2.6]]) hcStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.trim, null);
      } else if (o.gems) {
        for (const [dx, dy, ds] of [[-7, -9, 3.6], [5, -17, 3.8], [0, -23, 2.8]]) hcDiamond(ctx, dx, dy, ds, '#ffffff', p.trim, p.outline);
      } else if (o.flowers) {
        hcFlower(ctx, -6, -10, 4.2, p.trim, '#ffd23f');
        hcFlower(ctx, 6, -18, 4.6, '#ffffff', '#ffd23f');
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath(); ctx.ellipse(-6, -12, 3.6, 8, 0.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = p.outline; ctx.lineWidth = 2; cone(); ctx.stroke();
      // Лента и пряжка.
      ctx.fillStyle = p.hatBand; ctx.strokeStyle = p.outline; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-14, -3.5, 29, 7, 3.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.hatBuckle || p.trim;
      ctx.beginPath(); ctx.roundRect(-3.4, -3, 7, 6.4, 1.6); ctx.fill(); ctx.stroke();
      if (o.bent) hcDot(ctx, tipX + 1, tipY - 1.5, 3.0, p.trim, p.outline, 1.2);
    }
    ctx.restore();
  }
}

function hcGhost(ctx, layer, el, o) {
  const p = o.pal;
  const print = (ctx, x0, y0, x1, y1, n, seed) => {
    if (o.print === 'stars') {
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * hcHash(seed + i * 2.3);
        const y = y0 + (y1 - y0) * hcHash(seed + i * 4.7 + 3);
        hcStar(ctx, x, y, 2.6 + hcHash(seed + i) * 1.6, 5, -Math.PI / 2, 0.46, p.trim, null);
      }
    } else if (o.print === 'candies') {
      const cols = ['#ff45a8', '#32c8ff', '#ffe23f', '#2fffc4', '#ffffff'];
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * hcHash(seed + i * 2.3);
        const y = y0 + (y1 - y0) * hcHash(seed + i * 4.7 + 3);
        if (i % 3 === 0) hcDot(ctx, x, y, 3.2, cols[i % cols.length], 'rgba(42,27,51,0.35)', 0.8);
        else {
          ctx.save(); ctx.translate(x, y); ctx.rotate(hcHash(seed + i) * 3.1 - 1.5);
          ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.lineTo(2.6, 0); ctx.stroke();
          ctx.restore();
        }
      }
    } else if (o.print === 'flowers') {
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * hcHash(seed + i * 2.3);
        const y = y0 + (y1 - y0) * hcHash(seed + i * 4.7 + 3);
        hcFlower(ctx, x, y, 3.2 + hcHash(seed + i) * 1.4, i % 2 ? p.trim : '#ffe86b', '#ffd23f');
      }
    }
  };
  if (layer === 'body') {
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.sheet; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-18, -32); ctx.quadraticCurveTo(-23, -12, -17, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -32); ctx.quadraticCurveTo(-3, -10, 1, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17, -30); ctx.quadraticCurveTo(21, -10, 18, 12); ctx.stroke();
    print(ctx, -28, -26, 24, 8, o.print === 'flowers' ? 5 : 7, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2.1; hcTorsoPath(ctx); ctx.stroke();
    // Оборка-воротничок у шеи.
    ctx.fillStyle = p.sheet; ctx.strokeStyle = p.shade; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(-14 + i * 9, -29.5 + (i % 2) * 0.8, 5.2, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    if (o.bow) hcBow(ctx, 10, -14, 0.9, o.bow, p.dark, p.trim);
    ctx.restore();
  } else if (layer === 'skirt') {
    const bottom = 51;
    const waves = 6;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
      ctx.quadraticCurveTo(41, 16, 40, bottom - 10);
      for (let i = 0; i < waves; i++) {
        const xa = 40 - (86 / waves) * i;
        const xb = 40 - (86 / waves) * (i + 1);
        const dip = bottom + (i % 2 ? 3.5 : -1.5);
        ctx.quadraticCurveTo((xa + xb) / 2, dip + 5.5, xb, bottom - 3 + (i % 2 ? 2 : 0));
      }
      ctx.quadraticCurveTo(-49, 16, -34, -3);
      ctx.closePath();
    };
    ctx.save();
    trace(); ctx.fillStyle = p.sheet; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.moveTo(-24, -4); ctx.quadraticCurveTo(-32, 22, -26, bottom + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-10, 24, -4, bottom + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(16, 24, 11, bottom + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(27, -4); ctx.quadraticCurveTo(34, 22, 30, bottom + 4); ctx.stroke();
    print(ctx, -34, 6, 32, bottom - 8, o.print === 'flowers' ? 7 : 9, 41);
    ctx.fillStyle = 'rgba(42,27,51,0.07)';
    ctx.beginPath(); ctx.ellipse(0, bottom - 2, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    trace(); ctx.strokeStyle = p.shade; ctx.lineWidth = 2.1; ctx.stroke();
    if (o.hemTrim) {
      trace(); ctx.strokeStyle = p.trim; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.crown) {
      ctx.strokeStyle = '#2e9e5a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-17, -31); ctx.quadraticCurveTo(-3, -45, 12, -32); ctx.stroke();
      const arc = [[-16, -32, 4.2, p.trim], [-9, -38, 4.6, '#ffe86b'], [-1, -41, 4.8, '#ffffff'], [7, -38, 4.6, p.trim], [14, -32, 4.2, '#ffe86b']];
      for (const [fx, fy, fr, fc] of arc) hcFlower(ctx, fx, fy, fr, fc, '#ffd23f');
    } else if (o.flower) {
      hcFlower(ctx, -13, -34, 5.6, p.trim, '#ffd23f');
      hcLeaf(ctx, -18, -30, 5.0, 0.7, '#4fbf6a', '#1f6b3a');
    } else if (o.candy) {
      ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-18, -48); ctx.stroke();
      hcDot(ctx, -19, -51, 6.2, '#ff45a8', p.dark, 1.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-19, -51, 3.4, 0.4, 4.4); ctx.stroke();
      hcBow(ctx, -8, -35, 0.8, '#32c8ff', p.dark, '#ffe23f');
    }
    ctx.restore();
  }
}

function hcPumpkin(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  const ribs = (ctx, x0, x1, y0, y1) => {
    ctx.strokeStyle = p.body2; ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const x = x0 + ((x1 - x0) / 3) * i;
      const bow = (i === 0 || i === 3 ? 5 : 2) * Math.sign(x - (x0 + x1) / 2 || 1);
      ctx.beginPath();
      ctx.moveTo(x + bow * 0.2, y0);
      ctx.quadraticCurveTo(x + bow * 1.6, (y0 + y1) / 2, x + bow * 0.2, y1);
      ctx.stroke();
    }
  };
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'leaves', p); hcLegCover(ctx, frames.fr, 'leaves', p); }
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.body; ctx.fill();
    ctx.save(); ctx.clip();
    ribs(ctx, -26, 24, -34, 14);
    if (o.jack) {
      // Добрая рожица на животе (выше линии тыквенной юбки): треугольные глазки и улыбка с зубками.
      ctx.fillStyle = p.rib;
      ctx.beginPath(); ctx.moveTo(-15, -25); ctx.lineTo(-6, -25); ctx.lineTo(-10.5, -17); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(11, -26); ctx.lineTo(6.5, -18); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = p.rib; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-2, -17, 6.8, 0.3, 2.84); ctx.stroke();
      ctx.fillStyle = p.rib;
      ctx.fillRect(-4.6, -12.6, 2.2, 2.8);
      ctx.fillRect(-0.4, -12.6, 2.2, 2.8);
    }
    if (o.confetti) {
      const cols = p.confetti || ['#ff45a8', '#32c8ff', '#ffe23f', '#ffffff'];
      for (let i = 0; i < 9; i++) {
        const x = -26 + 50 * hcHash(50 + i * 2.1);
        const y = -26 + 34 * hcHash(50 + i * 4.3 + 7);
        if (i % 2) hcStar(ctx, x, y, 2.8, 5, -Math.PI / 2, 0.46, cols[i % cols.length], null);
        else hcDot(ctx, x, y, 2.0, cols[i % cols.length], null);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath(); ctx.ellipse(-19, -22, 10, 5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.rib; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    // Листья у шеи и стебель.
    hcLeaf(ctx, -14, -29, 8.6, -2.6, p.leaf, p.rib);
    hcLeaf(ctx, 2, -34, 8.2, -1.3, p.leaf2 || p.leaf, p.rib);
    hcLeaf(ctx, 15, -29, 7.6, -0.4, p.leaf, p.rib);
    ctx.strokeStyle = p.stem; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(4, -32); ctx.quadraticCurveTo(11, -39, 6, -44); ctx.stroke();
    ctx.strokeStyle = p.rib; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(5, -36); ctx.lineTo(8, -35.4); ctx.stroke();
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'leaves', p); hcLegCover(ctx, frames.fl, 'leaves', p); }
    ctx.save();
    // Листья под тыквой (по бокам).
    hcLeaf(ctx, -40, 22, 10.5, 2.7, p.leaf, p.rib);
    hcLeaf(ctx, 36, 21, 10.0, 0.45, p.leaf2 || p.leaf, p.rib);
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3);
      ctx.bezierCurveTo(-50, 5, -54, 22, -30, 29);
      ctx.quadraticCurveTo(0, 36, 27, 29);
      ctx.bezierCurveTo(46, 22, 42, 5, 29, -3);
      ctx.closePath();
    };
    trace(); ctx.fillStyle = p.body; ctx.fill();
    ctx.save(); ctx.clip();
    ribs(ctx, -40, 36, -6, 38);
    if (o.confetti) {
      const cols = p.confetti || ['#ff45a8', '#32c8ff', '#ffe23f', '#ffffff'];
      for (let i = 0; i < 10; i++) {
        const x = -38 + 74 * hcHash(80 + i * 2.1);
        const y = 0 + 30 * hcHash(80 + i * 4.3 + 7);
        if (i % 2) hcStar(ctx, x, y, 2.8, 5, -Math.PI / 2, 0.46, cols[i % cols.length], null);
        else hcDot(ctx, x, y, 2.0, cols[i % cols.length], null);
      }
    }
    if (o.patchGingham) {
      // Заплатка-клетка (в стиле Эпплджек).
      ctx.save();
      ctx.translate(-18, 10); ctx.rotate(-0.06);
      ctx.fillStyle = '#fff5e8'; ctx.strokeStyle = p.rib; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-9, -8, 18, 16, 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.roundRect(-9, -8, 18, 16, 2); ctx.clip();
      ctx.strokeStyle = '#ff2a3a'; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.8;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * 6, -9); ctx.lineTo(i * 6, 9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, i * 6); ctx.lineTo(10, i * 6); ctx.stroke();
      }
      ctx.restore(); ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(-16, 3, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    trace(); ctx.strokeStyle = p.rib; ctx.lineWidth = 2.2; ctx.stroke();
    if (o.straw) {
      ctx.strokeStyle = '#f2d36b'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (const [sx, sy, ex, ey] of [[-44, 20, -53, 24], [-41, 25, -48, 33], [41, 19, 51, 22], [39, 25, 47, 32]]) {
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      }
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.stem) {
      ctx.strokeStyle = p.stem; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-9, -34); ctx.quadraticCurveTo(-13, -42, -6, -46); ctx.stroke();
      // Усик-завиток.
      ctx.beginPath(); ctx.moveTo(-11, -40); ctx.quadraticCurveTo(-21, -42, -20, -34); ctx.quadraticCurveTo(-19, -30, -15, -33); ctx.stroke();
      hcLeaf(ctx, 0, -45, 6.6, -0.6, p.leaf, p.rib);
    }
    if (o.balloons) {
      const b = o.balloons;
      for (const [bx, by, br, col] of [[-27, -52, 8.2, b[0]], [8, -54, 7.2, b[1]]]) {
        ctx.strokeStyle = 'rgba(42,27,51,0.6)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-6, -37); ctx.quadraticCurveTo((bx - 6) / 2 - 6, -44, bx, by + br); ctx.stroke();
        ctx.fillStyle = col; ctx.strokeStyle = HC_OUTLINE; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(bx, by, br, br * 1.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 2.4, by + br * 1.1); ctx.lineTo(bx, by + br * 1.1 + 3.4); ctx.lineTo(bx + 2.4, by + br * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.ellipse(bx - br * 0.34, by - br * 0.36, br * 0.26, br * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
}

function hcSkeleton(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'bone', p); hcLegCover(ctx, frames.fr, 'bone', p); }
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.bone; ctx.fill();
    ctx.save(); ctx.clip();
    // Рёбра и позвоночник.
    ctx.strokeStyle = p.shade; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-22, -22 + i * 7.4);
      ctx.quadraticCurveTo(-2, -15 + i * 7.4, 20, -23 + i * 6.8);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-6, -31); ctx.quadraticCurveTo(-2, -10, -4, 12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(-20, -24, 8, 4.4, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.dark; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    // Плечевые суставы и шейные позвонки.
    hcDot(ctx, -25, -25, 4.4, p.bone, p.dark, 1.6);
    hcDot(ctx, 21, -23, 4.2, p.bone, p.dark, 1.6);
    hcDot(ctx, 15, -33, 3.0, p.bone, p.dark, 1.3);
    hcDot(ctx, 18, -29, 2.8, p.bone, p.dark, 1.3);
    if (o.bowtie) hcBow(ctx, 10, -14, 1.0, p.accent, p.dark, '#ffffff');
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'bone', p); hcLegCover(ctx, frames.fl, 'bone', p); }
    ctx.save();
    // Таз: две округлые косточки.
    ctx.beginPath();
    ctx.moveTo(-32, -3); ctx.lineTo(27, -3);
    ctx.quadraticCurveTo(31, 8, 22, 14);
    ctx.quadraticCurveTo(12, 18, 4, 10);
    ctx.lineTo(-2, 6);
    ctx.lineTo(-8, 10);
    ctx.quadraticCurveTo(-18, 18, -28, 13);
    ctx.quadraticCurveTo(-35, 7, -32, -3);
    ctx.closePath();
    ctx.fillStyle = p.bone; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-20, 6, 8, 4, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.shade; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-2, 6); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = p.dark; ctx.lineWidth = 2.1; ctx.stroke();
    if (o.ribbon) {
      ctx.fillStyle = o.ribbon; ctx.strokeStyle = p.dark; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-33, -3, 62, 8, 3); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.hat) {
      // Маленький цилиндр.
      ctx.translate(-11, -33);
      ctx.rotate(-0.08);
      ctx.fillStyle = p.hat; ctx.strokeStyle = p.dark; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 4.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-8, -14, 16, 14, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.roundRect(-8, -4.4, 16, 4.4, 0); ctx.fill();
      ctx.strokeStyle = p.dark; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-8, -4.4); ctx.lineTo(8, -4.4); ctx.stroke();
    } else {
      // Костяной бантик.
      hcBow(ctx, -10, -35, 0.9, p.bone, p.dark, p.shade);
    }
    ctx.restore();
  }
}

function hcCat(ctx, layer, el, o) {
  const p = o.pal;
  const frames = hcLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { hcLegCover(ctx, frames.br, 'paws', p); hcLegCover(ctx, frames.fr, 'paws', p); }
    ctx.save();
    hcTorsoPath(ctx); ctx.fillStyle = p.fur; ctx.fill();
    ctx.save(); ctx.clip();
    if (o.fluffy) {
      // Пушистая манишка: три яруса «облачков».
      ctx.fillStyle = p.bib;
      for (const [bx, by, br] of [[10, -22, 9], [3, -16, 8], [16, -15, 8], [8, -8, 8.4], [-3, -9, 6.4], [19, -6, 6.2]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(42,27,51,0.1)';
      ctx.beginPath(); ctx.arc(4, -12, 5, 0.2, 2.6); ctx.fill();
    } else {
      // Гладкая белая манишка.
      ctx.fillStyle = p.bib;
      ctx.beginPath(); ctx.ellipse(12, -15, 9.6, 8.4, 0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(-19, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.fur2; ctx.lineWidth = 2.2; hcTorsoPath(ctx); ctx.stroke();
    // Ошейник с бубенчиком.
    ctx.strokeStyle = p.collar; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, -29); ctx.quadraticCurveTo(10, -23, 23, -25); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,27,51,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(1, -27); ctx.quadraticCurveTo(10, -21, 23, -23); ctx.stroke();
    hcDot(ctx, 9, -20.6, 4.2, p.bell, p.outline, 1.4);
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(7, -19.4); ctx.lineTo(11, -19.0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(7.6, -22, 1.3, 0, Math.PI * 2); ctx.fill();
    if (o.bow) hcBow(ctx, -1, -28, 1.0, o.bow, p.outline, p.bell);
    // Шарф-лента (если есть): полосатый пояс по талии.
    if (o.scarfCols) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-32, -2); ctx.lineTo(28, -2); ctx.lineTo(27, 7); ctx.lineTo(-32, 8); ctx.closePath();
      ctx.clip();
      hcRainbowStripes(ctx, -34, -4, 30, 10, o.scarfCols);
      ctx.restore();
      ctx.strokeStyle = p.outline; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-32, -2); ctx.lineTo(28, -2); ctx.moveTo(-32, 8); ctx.lineTo(27, 7); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { hcLegCover(ctx, frames.bl, 'paws', p); hcLegCover(ctx, frames.fl, 'paws', p); }
    ctx.save();
    // Подол: гладкий (v1) или пушистый зубцами (v2).
    const n = 6;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
      ctx.quadraticCurveTo(42, 8, 40, 17);
      for (let i = n; i >= 0; i--) {
        const x = 40 - (86 / n) * i;
        if (o.fluffy) {
          ctx.quadraticCurveTo(x + 3.6, 17 + (i % 2 ? 4 : 0), x, 17 + (i % 2 ? 10 : 2));
          ctx.quadraticCurveTo(x - 3.6, 17 + (i % 2 ? 4 : 0), x - 6.4, 19);
        } else {
          ctx.lineTo(x, 18 + (i % 2 ? 1.5 : 0));
        }
      }
      ctx.quadraticCurveTo(-48, 9, -34, -3);
      ctx.closePath();
    };
    if (o.scarfCols) {
      // Свисающий конец радужного шарфа сбоку.
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-46, 12, -42, 30); ctx.lineTo(-33, 27); ctx.lineTo(-28, 6); ctx.closePath();
      ctx.clip();
      hcRainbowStripes(ctx, -48, 0, -24, 32, o.scarfCols);
      ctx.restore();
      ctx.strokeStyle = p.outline; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-46, 12, -42, 30); ctx.lineTo(-33, 27); ctx.lineTo(-28, 6); ctx.stroke();
    }
    trace(); ctx.fillStyle = p.fur; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    if (o.scarfCols) {
      ctx.beginPath(); ctx.moveTo(-34, -4); ctx.lineTo(30, -4); ctx.lineTo(29, 7); ctx.lineTo(-34, 8); ctx.closePath();
      ctx.save(); ctx.clip();
      hcRainbowStripes(ctx, -36, -6, 32, 10, o.scarfCols);
      ctx.restore();
    }
    ctx.restore();
    trace(); ctx.strokeStyle = p.fur2; ctx.lineWidth = 2.1; ctx.stroke();
    if (o.fluffy) hcBow(ctx, 22, 17, 0.85, o.bow || p.bib, p.outline, p.bell);
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    // Ободок с кошачьими ушками (рог справа свободен).
    ctx.strokeStyle = p.fur; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -36); ctx.quadraticCurveTo(-7, -43, 7, -36); ctx.stroke();
    const ear = (x0, tipX, tipY, x1, side) => {
      ctx.beginPath(); ctx.moveTo(x0, -36); ctx.lineTo(tipX, tipY); ctx.lineTo(x1, -36); ctx.closePath();
      ctx.fillStyle = p.fur; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = p.earIn;
      ctx.beginPath(); ctx.moveTo((x0 + tipX) / 2 + side * 0.4, -38); ctx.lineTo(tipX, tipY + 5); ctx.lineTo((tipX + x1) / 2 + side * 0.4, -38); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = p.fur2; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x0, -36); ctx.lineTo(tipX, tipY); ctx.lineTo(x1, -36); ctx.stroke();
    };
    ear(-21, -15, -51, -6, -1);
    ear(-7, -1, -50, 7, 1);
    if (o.bow) hcBow(ctx, -7, -39, 0.85, o.bow, p.outline, p.bell);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// КОНФИГИ ОБЩИХ ОБРАЗОВ (2 варианта на образ; g: 'm' | 'f' | 'a')
// ---------------------------------------------------------------------------

const hcZombiePal = (fem) => fem
  ? { jacket: '#5a4a8a', jacket2: '#4a3a78', shirt: '#cfe0b0', pants: '#7a5a9a', patch: '#2fffc4', stitch: '#2a1b33', outline: '#2a1b33', leaf: '#4fbf6a', leaf2: '#7de08a' }
  : { jacket: '#6a7a5a', jacket2: '#58684a', shirt: '#e8d9b8', pants: '#6a5a4a', patch: '#e8c95a', stitch: '#2a1b33', outline: '#2a1b33', leaf: '#4fbf6a', leaf2: '#7de08a' };

const HC_COMMON = {
  zombie: {
    label: 'Зомби',
    variants: [
      { v: 1, g: 'm', label: 'Зомби-бродяга', build: hcZombie, o: { pal: hcZombiePal(false), fem: false } },
      { v: 2, g: 'f', label: 'Зомби-модница', build: hcZombie, o: { pal: hcZombiePal(true), fem: true } },
    ],
  },
  vampire: {
    label: 'Вампир',
    variants: [
      { v: 1, g: 'm', label: 'Граф', build: hcVampire, o: { pal: { cape: '#2a2038', lining: '#e0263f', vest: '#4a4a5e', shirt: '#f4ecff', trim: '#ffd23f', boot: '#1b1b2c', boot2: '#ffd23f', outline: '#1a0f24' }, batPin: true, wingRecolor: { wing: '#1b1b2c', wingFar: '#141424', wingOutline: '#1a0f24', wingInnerShade: '#e0263f' } } },
      { v: 2, g: 'f', label: 'Вампирша', build: hcVampire, o: { pal: { cape: '#5a2a7a', lining: '#ff59c7', vest: '#8a3aa8', shirt: '#ffe6f6', trim: '#ffd23f', boot: '#2b1640', boot2: '#ff84d6', outline: '#2a0f3a' }, gem: true, fem: true, wingRecolor: { wing: '#2b1640', wingFar: '#201030', wingOutline: '#2a0f3a', wingInnerShade: '#ff59c7' } } },
    ],
  },
  mummy: {
    label: 'Мумия',
    variants: [
      { v: 1, g: 'a', label: 'Классика', build: hcMummy, o: { pal: { wrap: '#f2ead7', wrap2: '#fff8e8', shade: '#c9b78f', accent: '#ffd23f', outline: '#5a4a3a' } } },
      { v: 2, g: 'a', label: 'Путешественник', build: hcMummy, o: { pal: { wrap: '#efe0c2', wrap2: '#fff4dc', shade: '#c2a878', accent: '#ffd23f', gem: '#32c8ff', outline: '#5a4a3a' }, amulet: true, sash: true } },
    ],
  },
  witch: {
    label: 'Ведьма',
    variants: [
      { v: 1, g: 'f', label: 'Ведьмочка', build: hcWitch, o: { pal: { dress: '#5a2a9a', dress2: '#7a3ec8', trim: '#ffb02e', legA: '#ffb02e', legB: '#5a2a9a', hat: '#4a2088', hatBand: '#ffb02e', hatBuckle: '#ffe23f', outline: '#2a1048' }, stars: true, broom: true } },
      { v: 2, g: 'm', label: 'Колдун', build: hcWitch, o: { pal: { dress: '#234a3a', dress2: '#2f6a52', trim: '#ff8a2e', legA: '#2a2a3a', legB: '#ff8a2e', hat: '#1f3f32', hatBand: '#ff8a2e', hatBuckle: '#ffd23f', outline: '#0f241c' }, bent: true, noCapelet: true, tilt: 0.06 } },
    ],
  },
  ghost: {
    label: 'Привидение',
    variants: [
      { v: 1, g: 'a', label: 'Классика', build: hcGhost, o: { pal: { sheet: '#ffffff', shade: '#b8c4e0', trim: '#ff59c7', dark: '#2a1b33' }, bow: '#32c8ff', print: 'stars', hemTrim: true } },
      { v: 2, g: 'a', label: 'С цветком', build: hcGhost, o: { pal: { sheet: '#e6fff4', shade: '#9ad9c2', trim: '#ff87c7', dark: '#1c5a4a' }, print: 'flowers', flower: true } },
    ],
  },
  pumpkin: {
    label: 'Тыква',
    variants: [
      { v: 1, g: 'a', label: 'Классик', build: hcPumpkin, o: { pal: { body: '#ff8a1f', body2: '#ffb04a', rib: '#8a4a00', leaf: '#2fae4a', leaf2: '#5fd46a', stem: '#3a8f3a' } } },
      { v: 2, g: 'a', label: 'Джек-конфетка', build: hcPumpkin, o: { pal: { body: '#ffa42e', body2: '#ffc860', rib: '#7a3f00', leaf: '#2fae4a', leaf2: '#5fd46a', stem: '#3a8f3a' }, jack: true } },
    ],
  },
  skeleton: {
    label: 'Скелет',
    variants: [
      { v: 1, g: 'a', label: 'Скелетик', build: hcSkeleton, o: { pal: { bone: '#f4efd9', shade: '#b9a688', dark: '#5a4a3a', accent: '#ff59c7' } } },
      { v: 2, g: 'a', label: 'Щёголь', build: hcSkeleton, o: { pal: { bone: '#f4efd9', shade: '#b9a688', dark: '#5a4a3a', accent: '#8a3dff', hat: '#2a1b33' }, bowtie: true, hat: true } },
    ],
  },
  cat: {
    label: 'Чёрный кот',
    variants: [
      { v: 1, g: 'a', label: 'Гладкий кот', build: hcCat, o: { pal: { fur: '#2a2a3a', fur2: '#44446a', bib: '#ffffff', earIn: '#ff8ac0', bell: '#ffd23f', collar: '#e0263f', outline: '#141420' } } },
      { v: 2, g: 'a', label: 'Пушистый кот', build: hcCat, o: { pal: { fur: '#232338', fur2: '#4a4a78', bib: '#ffffff', earIn: '#ff8ac0', bell: '#ffd23f', collar: '#32c8ff', outline: '#141420' }, fluffy: true, bow: '#ff59c7' } },
    ],
  },
};

const HC_ARCH_ORDER = ['zombie', 'vampire', 'mummy', 'witch', 'ghost', 'pumpkin', 'skeleton', 'cat'];

const HC_RAINBOW = ['#ff1f2e', '#ff8a1f', '#ffe81f', '#29d948', '#1fa8ff', '#8a3dff'];

// ---------------------------------------------------------------------------
// ИНДИВИДУАЛЬНЫЕ (8 играбельных × 2 варианта, фиксированные)
// ---------------------------------------------------------------------------

const HC_INDIV = {
  'twilight:1': { build: hcWitch, o: { pal: { dress: '#3a1f9e', dress2: '#6a3be0', trim: '#ffd23f', legA: '#4a2bd0', legB: '#c9a6ff', hat: '#3a1f9e', hatBand: '#ffd23f', hatBuckle: '#ffd23f', outline: '#1a0b52' }, stars: true, tilt: 0.02 } },
  'twilight:2': { build: hcWitch, o: { pal: { dress: '#2b1a7a', dress2: '#4b2fb0', trim: '#ffd23f', legA: '#22146b', legB: '#ffd23f', hat: '#2b1a7a', hatBand: '#7be8ff', hatBuckle: '#ffe23f', outline: '#140a3a' }, noHat: true, stars: true, long: true, tilt: 0 } },
  'pinkie:1': { build: hcGhost, o: { pal: { sheet: '#ffd6ec', shade: '#ff9ad0', trim: '#ff45a8', dark: '#5a1a44' }, print: 'candies', candy: true, bow: '#32c8ff', hemTrim: true } },
  'pinkie:2': { build: hcPumpkin, o: { pal: { body: '#ff7a3d', body2: '#ffb056', rib: '#8a3a2a', leaf: '#2fffc4', leaf2: '#7dffe0', stem: '#2fa35a', confetti: ['#ff45a8', '#32c8ff', '#ffe23f', '#ffffff'] }, confetti: true, balloons: ['#ff7ac4', '#32c8ff'], stem: true } },
  'rainbow:1': { build: hcVampire, o: { pal: { cape: '#232338', lining: '#ff2f5e', vest: '#2c2c48', shirt: '#ffe6f6', trim: '#ffe81f', boot: '#1b1b2c', boot2: '#ffe81f', outline: '#101018' }, bolt: true, capeStripes: HC_RAINBOW, wingRecolor: { wing: '#1b1b2c', wingFar: '#141424', wingOutline: '#101018', wingInnerShade: '#ff2f5e' } } },
  'rainbow:2': { build: hcCat, o: { pal: { fur: '#23233a', fur2: '#3f3f66', bib: '#ffffff', earIn: '#ff45a8', bell: '#ffe81f', collar: '#ff2f5e', outline: '#101018' }, scarfCols: HC_RAINBOW } },
  'fluttershy:1': { build: hcGhost, o: { pal: { sheet: '#fff2f6', shade: '#ffc9de', trim: '#ff87c7', dark: '#6a2a4a' }, print: 'flowers', crown: true, bow: '#7dffcf', hemTrim: true } },
  'fluttershy:2': { build: hcWitch, o: { pal: { dress: '#a8d88a', dress2: '#e8f8c8', trim: '#ff87c7', legA: '#f4d9c0', legB: '#ffb3d6', hat: '#b9dba0', hatBand: '#ff87c7', hatBuckle: '#fff2c8', outline: '#3a5a2a' }, flowers: true, broom: true, tilt: -0.03 } },
  'rarity:1': { build: hcVampire, o: { pal: { cape: '#2a2340', lining: '#9b5cff', vest: '#d7c7ff', shirt: '#ffffff', trim: '#ffffff', boot: '#3d2a8a', boot2: '#d7c7ff', outline: '#1a1238' }, gem: '#5fe0ff', fem: true, capeStripes: ['#9b5cff', '#d7c7ff', '#ff7ad9', '#5fe0ff'], wingRecolor: { wing: '#3d2a8a', wingFar: '#2a1e6a', wingOutline: '#1a1238', wingInnerShade: '#9b5cff' } } },
  'rarity:2': { build: hcWitch, o: { pal: { dress: '#8c74d6', dress2: '#c9b8ff', trim: '#ff7ad9', legA: '#8c74d6', legB: '#ffffff', hat: '#6f58c0', hatBand: '#ff7ad9', hatBuckle: '#ffffff', outline: '#2a1a5a' }, gems: true, tilt: -0.02 } },
  'applejack:1': { build: hcMummy, o: { pal: { wrap: '#f4ead4', wrap2: '#fff8e8', shade: '#c9b78f', accent: '#ffd23f', outline: '#5a4a3a' }, rope: true } },
  'applejack:2': { build: hcPumpkin, o: { pal: { body: '#ff9a2e', body2: '#ffc45a', rib: '#7a3f00', leaf: '#1fb84a', leaf2: '#5fd46a', stem: '#6b3a1e' }, patchGingham: true, straw: true } },
  'cadance:1': { build: hcWitch, o: { pal: { dress: '#ff4fa3', dress2: '#ff84c2', trim: '#ffd23f', legA: '#c03a86', legB: '#ffe066', hat: '#ff4fa3', hatBand: '#ffd23f', hatBuckle: '#ffffff', outline: '#6a0f3a' }, noHat: true, stars: true, long: true, tilt: 0 } },
  'cadance:2': { build: hcVampire, o: { pal: { cape: '#ff2f8e', lining: '#ffe066', vest: '#8a1450', shirt: '#fff0f6', trim: '#ffe066', boot: '#5e0a3a', boot2: '#ffe066', outline: '#3a0a24' }, hearts: true, fem: true, wingRecolor: { wing: '#5e0a3a', wingFar: '#4a0830', wingOutline: '#3a0a24', wingInnerShade: '#ffe066' } } },
};

// ---------------------------------------------------------------------------
// Спайк (отдельный силуэт: голова −110..−52, туловище −58..−8, хвост x −45..8)
// ---------------------------------------------------------------------------

export function drawSpikeHalloweenCostume(ctx, elapsed, opts) {
  if (!opts || opts.set !== 'spikeHalloween') return;
  const v = opts.variant || 1;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const wob = Math.sin(elapsed * 1.6) * 2;
  if (v === 1) {
    // Зомби-дракончик: рваный жилет с заплатками, бинт на хвосте, росток у гребня.
    ctx.beginPath();
    ctx.moveTo(-10, -56 + wob * 0.2);
    ctx.quadraticCurveTo(4, -62 + wob * 0.2, 20, -54 + wob * 0.2);
    ctx.quadraticCurveTo(28, -46, 26, -30);
    ctx.lineTo(25, -15);
    ctx.lineTo(18, -11);
    ctx.lineTo(13, -17);
    ctx.lineTo(5, -12);
    ctx.lineTo(-2, -18);
    ctx.lineTo(-9, -13);
    ctx.quadraticCurveTo(-16, -30, -10, -56 + wob * 0.2);
    ctx.closePath();
    ctx.fillStyle = '#7a6a9a';
    ctx.fill();
    ctx.strokeStyle = '#3a2f52';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Прореха-рубашка.
    ctx.fillStyle = '#cfe0b0';
    ctx.beginPath(); ctx.moveTo(4, -56 + wob * 0.2); ctx.lineTo(17, -53 + wob * 0.2); ctx.lineTo(11, -34); ctx.lineTo(2, -40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2f52'; ctx.lineWidth = 1.2; ctx.stroke();
    // Заплатки и шов.
    hcPatch(ctx, 17, -39, 11, 10, '#e8c95a', '#3a2f52', 0.15);
    hcPatch(ctx, -6, -26, 9, 8, '#ff8a5a', '#3a2f52', -0.1);
    hcStitchLine(ctx, 0, -49, 13, -45, '#3a2f52', 4);
    // Бинт на хвосте.
    ctx.strokeStyle = '#f2ead7'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-36, -27); ctx.lineTo(-31, -15); ctx.stroke();
    ctx.strokeStyle = '#c9b78f'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-38, -24); ctx.lineTo(-33, -22); ctx.moveTo(-36, -19); ctx.lineTo(-31, -17); ctx.stroke();
    // Росток у основания гребня (не на лице).
    ctx.strokeStyle = '#3a8f3a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-16, -114); ctx.quadraticCurveTo(-22, -124, -14, -128); ctx.stroke();
    hcLeaf(ctx, -12, -129, 5.4, -0.5, '#5fd46a', '#2a5a2a');
    hcLeaf(ctx, -21, -122, 4.6, -2.4, '#4fbf6a', '#2a5a2a');
  } else {
    // Маленький скелетик: костяная грудка с рёбрами, манжеты лапок, кольца на хвосте.
    ctx.beginPath();
    ctx.moveTo(-8, -56 + wob * 0.2);
    ctx.quadraticCurveTo(6, -62 + wob * 0.2, 20, -54 + wob * 0.2);
    ctx.quadraticCurveTo(27, -46, 24, -32);
    ctx.lineTo(22, -15);
    ctx.quadraticCurveTo(8, -8, -6, -15);
    ctx.quadraticCurveTo(-15, -30, -8, -56 + wob * 0.2);
    ctx.closePath();
    ctx.fillStyle = '#f4efd9';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#b9a688'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(0, -50 + i * 8.4); ctx.quadraticCurveTo(11, -45 + i * 8.4, 22, -48 + i * 8.4); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-3, -56); ctx.quadraticCurveTo(1, -34, -2, -12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-7, -46, 5, 3, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 2; ctx.stroke();
    hcDot(ctx, -8, -52 + wob * 0.2, 3.4, '#f4efd9', '#5a4a3a', 1.3);
    // Кольца-позвонки на хвосте.
    ctx.strokeStyle = '#f4efd9'; ctx.lineWidth = 4.2;
    for (const [tx, ty] of [[-36, -24], [-27, -21], [-18, -18]]) {
      ctx.beginPath(); ctx.moveTo(tx, ty - 5); ctx.lineTo(tx + 3, ty + 4); ctx.stroke();
    }
    // Костяные манжеты на лапках.
    ctx.strokeStyle = '#f4efd9'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(23, -7); ctx.stroke();
    ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(12, -13); ctx.lineTo(23, -10); ctx.moveTo(12, -7); ctx.lineTo(23, -4); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Публичный API
// ---------------------------------------------------------------------------

/** Зафиксированные индивидуальные варианты (после утверждения на витрине; пока — вариант 1). */
export const HALLOWEEN_COSTUME_FIXED = Object.freeze({
  twilight: 1,
  pinkie: 1,
  rainbow: 1,
  fluttershy: 1,
  rarity: 2,
  applejack: 1,
  cadance: 2,
  spike: 2,
});

/** FNV-1a: стабильный хэш id + seed (без Math.random в рендере). */
function hcSeedHash(str, seed) {
  let h = (2166136261 ^ (seed >>> 0)) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Костюм Хэллоуина для пони (этап H2 подключит это к PonyRenderer при осени):
 *  - играбельные (def.isNPC !== true) → фиксированный индивидуальный вариант;
 *    Спайк → { set: 'spikeHalloween', variant };
 *  - NPC: gender female/male → образ = hash(id|'hc', seed) % 8, вариант — из подходящих по gender;
 *  - без gender и Дискорд → null (без костюма).
 */
export function resolveHalloweenCostume(pony, seed) {
  if (!pony) return null;
  const rawId = pony.id;
  const id = (rawId === 'cadence' || rawId === 'cadance') ? 'cadance' : rawId;
  const def = pony.def || {};
  if (id === 'spike' && def.isNPC !== true) {
    return { set: 'spikeHalloween', variant: HALLOWEEN_COSTUME_FIXED.spike, wingRecolor: null };
  }
  if (def.isNPC !== true && HALLOWEEN_COSTUME_FIXED[id]) {
    const v = HALLOWEEN_COSTUME_FIXED[id];
    const cfg = HC_INDIV[id + ':' + v];
    return { set: 'individual', id, variant: v, wingRecolor: (cfg && cfg.o && cfg.o.wingRecolor) || null };
  }
  if (id === 'discord') return null;
  const rawGender = def.gender;
  const gender = rawGender === 'female' || rawGender === 'f' ? 'f'
    : rawGender === 'male' || rawGender === 'm' ? 'm'
    : null;
  if (!gender) return null;
  const arch = HC_ARCH_ORDER[hcSeedHash(String(id) + '|hc', seed) % HC_ARCH_ORDER.length];
  const variants = (HC_COMMON[arch] && HC_COMMON[arch].variants) || [];
  if (!variants.length) return null;
  const cands = variants.filter((v) => v.g === 'a' || v.g === gender);
  const pool = cands.length ? cands : variants;
  const pick = pool[hcSeedHash(String(id) + '|' + arch + '|v', seed) % pool.length];
  if (!pick) return null;
  return { set: arch, variant: pick.v, wingRecolor: (pick && pick.o && pick.o.wingRecolor) || null };
}

/**
 * Главная точка входа (как drawPonyCostume): рисует один слой костюма.
 * opts = { set: <образ> | 'individual', variant: 1..2, id?: 'twilight' и т.д. }
 */
export function drawHalloweenCostume(ctx, layer, pony, elapsed, opts) {
  if (!opts) return;
  let cfg = null;
  if (opts.set === 'individual') {
    cfg = HC_INDIV[opts.id + ':' + (opts.variant || 1)] || null;
  } else if (HC_COMMON[opts.set]) {
    const vs = HC_COMMON[opts.set].variants || [];
    cfg = vs.find((v) => v.v === (opts.variant || 1)) || vs[0] || null;
  }
  if (!cfg) return;
  const o = Object.assign({ pony }, cfg.o);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  try {
    cfg.build(ctx, layer, elapsed, o);
  } finally {
    ctx.restore();
  }
}

/** Палитра перекраски родных крыльев для данного костюма (хук для рендера пони в мире). */
export function halloweenCostumeWingRecolor(costume) {
  if (!costume) return null;
  if (costume.set === 'individual') {
    const cfg = HC_INDIV[costume.id + ':' + (costume.variant || 1)];
    return (cfg && cfg.o && cfg.o.wingRecolor) ? cfg.o.wingRecolor : null;
  }
  if (costume.set === 'spikeHalloween') return null;
  if (HC_COMMON[costume.set]) {
    const vs = HC_COMMON[costume.set].variants;
    const cfg = vs.find((v) => v.v === (costume.variant || 1)) || vs[0];
    return (cfg && cfg.o && cfg.o.wingRecolor) ? cfg.o.wingRecolor : null;
  }
  return null;
}

/** Наборы для витрины art-preview (подписи и число вариантов). */
export const HALLOWEEN_SHOWCASE = Object.freeze({
  order: HC_ARCH_ORDER.slice(),
  labels: Object.fromEntries(HC_ARCH_ORDER.map((k) => [k, HC_COMMON[k].label])),
  variants: Object.fromEntries(HC_ARCH_ORDER.map((k) => [k, HC_COMMON[k].variants.map((v) => ({ v: v.v, g: v.g, label: v.label }))])),
  individual: Object.freeze({
    twilight: ['Ведьмочка-звездочёт', 'Звездочёт'],
    pinkie: ['Привидение с конфетами', 'Тыква с шариками'],
    rainbow: ['Вампир в плаще', 'Чёрный кот-спринтер'],
    fluttershy: ['Привидение с цветами', 'Добрая ведьма с метёлкой'],
    rarity: ['Вампирша в плаще', 'Ведьма-модница'],
    applejack: ['Мумия с верёвками', 'Тыква-пугало'],
    cadance: ['Королева-ведьма', 'Вампирша-королева'],
    spike: ['Зомби-дракончик', 'Маленький скелетик'],
  }),
});
