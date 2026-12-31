/**
 * Костюмы весны и лета (праздник) — этап 1: прототип для art-preview.
 * См. docs/COSTUMES_SPRING_SUMMER_SPEC.md.
 *
 * Модуль импортируется ТОЛЬКО art-preview.html: игровой бандл (PonyRenderer.js → PonyCostumes.js)
 * на этапе 1 не меняется. В мире (этап 2) PonyRenderer вызовет drawSpringSummerCostume /
 * drawSpikeSpringSummerCostume по тем же слоям, что и зимние костюмы: 'body', 'skirt', 'head'.
 *
 * Ноги: дальние — в слое 'body', ближние — в слое 'skirt'. Геометрия повторяет _drawSmoothLeg
 * по углам pony.pose — правки PonyRenderer не нужны. Крылья не трогаем (wingRecolor не используется).
 * Всё процедурно: без PNG/base64, без Unicode-эмодзи, без Math.random и частиц.
 * Верхнеуровневые имена с префиксом ssc/SSC_ — уникальны (check-globals 0 дублей).
 */

const SSC_OUTLINE = '#2a1b33';

// ---------------------------------------------------------------------------
// Базовые формы и мелкие помощники
// ---------------------------------------------------------------------------

/** Силуэт корпуса (тот же, что у зимних и хэллоуинских: x −33..28, y −31..12). */
function sscTorsoPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-31, -14);
  ctx.bezierCurveTo(-26, -26, -10, -31, 8, -29);
  ctx.bezierCurveTo(18, -28, 26, -24, 28, -16);
  ctx.lineTo(27, 1);
  ctx.bezierCurveTo(24, 9, 12, 12, -2, 11);
  ctx.bezierCurveTo(-16, 12, -28, 10, -33, 3);
  ctx.closePath();
}

function sscDot(ctx, x, y, r, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function sscStar(ctx, cx, cy, R, n = 5, rot = -Math.PI / 2, inner = 0.46, fill = null, stroke = null, lw = 1) {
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

/** Цветок (5 лепестков + серединка). */
function sscFlower(ctx, x, y, s, petal, center) {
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
  sscDot(ctx, 0, 0, s * 0.36, center || '#ffd23f', 'rgba(42,27,51,0.5)', 0.8);
  ctx.restore();
}

/** Лист (эллипс с прожилкой). */
function sscLeaf(ctx, x, y, s, rot, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || SSC_OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(0, -s * 0.8, s, 0);
  ctx.quadraticCurveTo(0, s * 0.8, -s, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = edge || SSC_OUTLINE;
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
  ctx.restore();
}

/** Сердце (path). */
function sscHeart(ctx, cx, cy, s, fill, stroke = null, lw = 1) {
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

/** Бантик (две петли + узел). */
function sscBow(ctx, x, y, s, fill, edge, knot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge || SSC_OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(-5.4, 0, 5.8, 3.8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(5.4, 0, 5.8, 3.8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  sscDot(ctx, 0, 0.4, 2.5, knot || fill, edge || SSC_OUTLINE, 1.1);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-6.6, -1.4, 2.2, 1.1, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6.6, -1.4, 2.2, 1.1, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Псевдослучайное 0..1 по индексу (без Math.random). */
function sscHash(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Радужная диагональная заливка текущего клипа. */
function sscRainbowStripes(ctx, x0, y0, x1, y1, cols) {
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

function sscLegFrames(pony) {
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
function sscLegTrace(ctx, fr, m) {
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
 * Накладка костюма на ногу: slippers | sandals | flippers | splash | paws | stripes |
 * flowercuffs | boots | flowerboots | waffle | hoofstar.
 */
function sscLegCover(ctx, fr, kind, p) {
  if (!fr || !kind || kind === 'none') return;
  const m = 1.06;
  const edge = p.outline || SSC_OUTLINE;
  const a = fr.a2;
  const nx = Math.cos(a), ny = -Math.sin(a);
  const dx = Math.sin(a), dy = Math.cos(a);
  const L = (lx, ly) => [fr.hx + nx * lx + dx * ly, fr.hy + ny * lx + dy * ly];
  ctx.save();
  ctx.lineCap = 'round';

  if (kind === 'slippers') {
    ctx.save();
    ctx.translate(fr.hx + dx * 2, fr.hy + dy * 2);
    ctx.rotate(-a);
    ctx.fillStyle = p.flipSole || '#ffd23f';
    ctx.strokeStyle = edge; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 6.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = p.flipStrap || '#ff5b8a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(3, 1); ctx.lineTo(-9, 1.4); ctx.stroke();
    ctx.restore();
  } else if (kind === 'sandals') {
    ctx.save();
    ctx.translate(fr.hx + dx * 2, fr.hy + dy * 2);
    ctx.rotate(-a);
    ctx.fillStyle = p.sandal || '#7ad46a';
    ctx.strokeStyle = edge; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = p.strap || '#3f9e4a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-7, -4.5); ctx.lineTo(3, 0); ctx.lineTo(-7, 4.5); ctx.stroke();
    ctx.restore();
    const [ax, ay] = L(-8, -4), [bx, by] = L(8, -4);
    ctx.strokeStyle = p.strap || '#3f9e4a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  } else if (kind === 'flippers') {
    ctx.fillStyle = p.flipper || '#3fc7d8';
    ctx.strokeStyle = edge; ctx.lineWidth = 1.6;
    const [x0, y0] = L(-7, -2), [x1, y1] = L(7, -2), [x2, y2] = L(9, 20), [x3, y3] = L(1, 28), [x4, y4] = L(-8, 22);
    const [cx, cy] = L(10, 14), [ex, ey] = L(-9, 10);
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
    ctx.quadraticCurveTo(ex, ey, x0, y0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const [s0x, s0y] = L(-6, -2), [s1x, s1y] = L(6, -2);
    ctx.strokeStyle = p.flipper2 || '#2a9fb8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(s0x, s0y); ctx.lineTo(s1x, s1y); ctx.stroke();
  } else if (kind === 'splash') {
    const cx = fr.kx + dx * 27.5 * 0.66, cy = fr.ky + dy * 27.5 * 0.66;
    ctx.strokeStyle = p.water || '#63d6ff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - nx * 9, cy - ny * 9); ctx.quadraticCurveTo(cx + dx * 5, cy + dy * 5, cx + nx * 9, cy + ny * 9); ctx.stroke();
    ctx.strokeStyle = p.water2 || '#ffffff'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx - nx * 7 + dx * 1.5, cy - ny * 7 + dy * 1.5); ctx.quadraticCurveTo(cx + dx * 6, cy + dy * 6, cx + nx * 7 + dx * 1.5, cy + ny * 7 + dy * 1.5); ctx.stroke();
    for (const [lx, ly, rr] of [[-8, -8, 2.4], [7, -10, 1.9], [0, -13, 2.0]]) {
      const [px, py] = L(lx, ly + 16); sscDot(ctx, px, py, rr, p.water || '#63d6ff', null);
    }
  } else if (kind === 'flowercuffs') {
    const cx = fr.kx + dx * 27.5 * 0.6, cy = fr.ky + dy * 27.5 * 0.6;
    ctx.strokeStyle = p.cuff || '#3fa35a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(cx - nx * 8, cy - ny * 8); ctx.lineTo(cx + nx * 8, cy + ny * 8); ctx.stroke();
    sscFlower(ctx, cx - nx * 8 + dx * 1, cy - ny * 8 + dy * 1, 4.6, p.flower || '#ff8ab8', '#ffd23f');
    sscFlower(ctx, cx + dx * 4, cy + dy * 4, 5.2, p.flower2 || p.flower || '#ffffff', '#ffd23f');
    sscFlower(ctx, cx + nx * 8 + dx * 1, cy + ny * 8 + dy * 1, 4.6, p.flower || '#ff8ab8', '#ffd23f');
  } else if (kind === 'paws') {
    sscLegTrace(ctx, fr, m); ctx.fillStyle = p.fur || '#ffffff'; ctx.fill();
    ctx.save(); sscLegTrace(ctx, fr, m); ctx.clip();
    ctx.strokeStyle = p.fur2 || 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2.4;
    for (const lx of [-4, 0, 4]) {
      const [x0, y0] = L(lx, 14), [x1, y1] = L(lx, 23);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    const [px, py] = L(0, 12); sscDot(ctx, px, py, 3.4, p.pad || '#ffb3c8', null);
    ctx.restore();
    sscLegTrace(ctx, fr, m); ctx.strokeStyle = edge; ctx.lineWidth = 1.7; ctx.stroke();
    const hw = (fr.isBack ? 7.4 : 6.2) * m;
    ctx.strokeStyle = p.fur2 || '#e6e6f0'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(fr.kx - nx * hw, fr.ky - ny * hw); ctx.lineTo(fr.kx + nx * hw, fr.ky + ny * hw); ctx.stroke();
  } else if (kind === 'stripes') {
    sscLegTrace(ctx, fr, m); ctx.fillStyle = p.stripeA || '#ffd23f'; ctx.fill();
    ctx.save(); sscLegTrace(ctx, fr, m); ctx.clip();
    ctx.strokeStyle = p.stripeB || '#2a1b33'; ctx.lineWidth = 4.2;
    for (let i = 0; i < 5; i++) {
      const yy = 2 + i * 6.4; const [x0, y0] = L(-12, yy), [x1, y1] = L(12, yy + 1.5);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
    sscLegTrace(ctx, fr, m); ctx.strokeStyle = edge; ctx.lineWidth = 1.7; ctx.stroke();
  } else if (kind === 'hoofstar') {
    const [sx, sy] = L(0, 9);
    sscStar(ctx, sx, sy, 10.5, 5, -Math.PI / 2 + a, 0.52, p.star || '#ff8a3d', edge, 1.5);
    const [ax, ay] = L(-8, -2), [bx, by] = L(8, -2);
    ctx.strokeStyle = p.strap || '#ffd23f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  } else if (kind === 'boots' || kind === 'flowerboots' || kind === 'waffle') {
    const fill = kind === 'waffle' ? (p.wafer || '#e8b86a') : (p.boot || '#ffd23f');
    sscLegTrace(ctx, fr, m); ctx.fillStyle = fill; ctx.fill();
    ctx.save(); sscLegTrace(ctx, fr, m); ctx.clip();
    if (kind === 'waffle') {
      ctx.strokeStyle = p.wafer2 || '#c98f3a'; ctx.lineWidth = 1.2;
      for (let i = -4; i <= 6; i++) {
        const [x0, y0] = L(-12, i * 7 - 4), [x1, y1] = L(12, i * 7 + 10);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        const [u0, v0] = L(12, i * 7 - 4), [u1, v1] = L(-12, i * 7 + 10);
        ctx.beginPath(); ctx.moveTo(u0, v0); ctx.lineTo(u1, v1); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.8;
      const [hx0, hy0] = L(-3, -2), [hx1, hy1] = L(-3, 18);
      ctx.beginPath(); ctx.moveTo(hx0, hy0); ctx.lineTo(hx1, hy1); ctx.stroke();
    }
    ctx.restore();
    sscLegTrace(ctx, fr, m); ctx.strokeStyle = edge; ctx.lineWidth = 1.7; ctx.stroke();
    const hw = (fr.isBack ? 7.4 : 6.2) * m;
    ctx.strokeStyle = p.boot2 || '#c9a6ff'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(fr.kx - nx * hw, fr.ky - ny * hw); ctx.lineTo(fr.kx + nx * hw, fr.ky + ny * hw); ctx.stroke();
    const [sx0, sy0] = L(-8, 24), [sx1, sy1] = L(8, 24);
    ctx.strokeStyle = p.bootSole || edge; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke();
    if (kind === 'flowerboots') sscFlower(ctx, fr.kx + dx * 16, fr.ky + dy * 16, 4.4, p.flower || '#ff8ab8', '#ffd23f');
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Общие помощники костюма: корпус, юбки, голова, реквизит
// ---------------------------------------------------------------------------

/** Корпус: заливка + узор внутри клипа + обводка. */
function sscTorsoBase(ctx, fill, edge, fn) {
  ctx.save();
  sscTorsoPath(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (fn) fn();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.ellipse(-18, -22, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edge || SSC_OUTLINE;
  ctx.lineWidth = 2.2;
  sscTorsoPath(ctx);
  ctx.stroke();
  ctx.restore();
}

/** Юбка-колокол: заливка + узор + обводка. */
function sscSkirtBell(ctx, fill, edge, hem, fn, topY = -3) {
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(-34, topY);
    ctx.lineTo(29, topY);
    ctx.quadraticCurveTo(41, (topY + hem) / 2 + 3, 37, hem - 6);
    ctx.quadraticCurveTo(0, hem + 6, -41, hem - 6);
    ctx.quadraticCurveTo(-45, (topY + hem) / 2 + 3, -34, topY);
    ctx.closePath();
  };
  trace();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (fn) fn();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.ellipse(-14, topY + 6, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  trace();
  ctx.strokeStyle = edge || SSC_OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.stroke();
}

/** Полосатый узор по текущему клипу (горизонтальные полосы). */
function sscHLines(ctx, col, y0, y1, step, lw = 3.2) {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  for (let y = y0; y <= y1; y += step) {
    ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(60, y); ctx.stroke();
  }
}

/** Пятнышки по текущему клипу (детерминированные, без Math.random). */
function sscDots(ctx, col, n, seed, x0 = -36, x1 = 32, y0 = -30, y1 = 34, r = 2.6) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * sscHash(seed + i * 2.3);
    const y = y0 + (y1 - y0) * sscHash(seed + i * 4.7 + 3);
    ctx.beginPath(); ctx.arc(x, y, r * (0.7 + sscHash(seed + i * 1.3) * 0.6), 0, Math.PI * 2); ctx.fill();
  }
}

/** Вертикальные линии-рёбра (юбка-лепестки, стаканчик). */
function sscFLines(ctx, col, x0, x1, n, y0, y1, lw = 1.6) {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) / n) * i;
    ctx.beginPath(); ctx.moveTo(x + (x - 0) * 0.1, y0); ctx.lineTo(x * 1.28, y1); ctx.stroke();
  }
}

/** Венок/ободок с цветами по дуге головы. */
function sscFlowerCrown(ctx, flowers, bandCol) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = bandCol || '#3fa35a';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(-21, -34); ctx.quadraticCurveTo(-6, -45, 9, -35); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,27,51,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-21, -32.6); ctx.quadraticCurveTo(-6, -43.6, 9, -33.6); ctx.stroke();
  for (const [fx, fy, fr, fc] of flowers) sscFlower(ctx, fx, fy, fr, fc, '#ffd23f');
  ctx.restore();
}

/** Один большой цветок-заколка с листьями. */
function sscFlowerClip(ctx, x, y, s, petal, center, bandCol) {
  ctx.save();
  sscLeaf(ctx, x - s * 1.4, y + s * 0.7, s * 0.95, 0.7, '#4fbf6a', '#1f6b3a');
  sscLeaf(ctx, x + s * 1.5, y + s * 0.5, s * 0.9, -0.6, '#5fd46a', '#1f6b3a');
  sscFlower(ctx, x, y, s, petal, center || '#ffd23f');
  ctx.restore();
}

/** Кошачьи ушки на ободке. */
function sscCatEars(ctx, p, o) {
  ctx.save();
  ctx.strokeStyle = p.fur || '#ffb347';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -36); ctx.quadraticCurveTo(-7, -43, 7, -36); ctx.stroke();
  const ear = (x0, tipX, tipY, x1, side) => {
    ctx.beginPath(); ctx.moveTo(x0, -36); ctx.lineTo(tipX, tipY); ctx.lineTo(x1, -36); ctx.closePath();
    ctx.fillStyle = p.fur || '#ffb347'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = p.earIn || '#ff8ac0';
    ctx.beginPath(); ctx.moveTo((x0 + tipX) / 2 + side * 0.4, -38); ctx.lineTo(tipX, tipY + 5); ctx.lineTo((tipX + x1) / 2 + side * 0.4, -38); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = p.fur2 || '#c97a2a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x0, -36); ctx.lineTo(tipX, tipY); ctx.lineTo(x1, -36); ctx.stroke();
  };
  ear(-21, -15, -50, -6, -1);
  ear(-7, -1, -49, 7, 1);
  ctx.restore();
}

/** Длинные заячьи ушки на ободке. */
function sscBunnyEars(ctx, p, o) {
  ctx.save();
  const tilt = o.tilt || 0;
  const ear = (bx, by, tx, ty, w, rot) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.fillStyle = p.fur || '#ffffff';
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, -w * 1.55, w, w * 1.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.earIn || '#ffb3d1';
    ctx.beginPath(); ctx.ellipse(0, -w * 1.45, w * 0.48, w * 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  ear(-16, -35, 0, 0, 5.6, -0.22 + tilt);
  ear(-5, -36, 0, 0, 5.4, 0.14 + tilt);
  ctx.restore();
}

function edgeC(p) {
  return (p && p.outline) || SSC_OUTLINE;
}

/** Усики бабочки/пчёлки с завитками и шариками на концах. */
function sscAntennae(ctx, p, o) {
  ctx.save();
  ctx.strokeStyle = p.antenna || '#3a2a4a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -36); ctx.quadraticCurveTo(-22, -46, -18, -52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, -37); ctx.quadraticCurveTo(2, -47, -2, -54); ctx.stroke();
  const tipA = p.antennaA || '#ff7ad9';
  const tipB = p.antennaB || p.antennaA || '#ffd23f';
  sscDot(ctx, -18, -53, 3.4, tipA, edgeC(p), 1.2);
  sscDot(ctx, -2, -55, 3.4, tipB, edgeC(p), 1.2);
  if (o.antennaCurl) {
    ctx.strokeStyle = p.antenna || '#3a2a4a';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-20, -51, 4.6, 0.2, 4.8); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -53, 4.2, 0.4, 5.0); ctx.stroke();
  }
  ctx.restore();
}

/** Шляпа-колпак гнома (низкая, с полями; рог/тиару не перекрывает). */
function sscGnomeHat(ctx, p, o) {
  ctx.save();
  ctx.translate(o.hatX ?? -7, -33);
  ctx.rotate(o.hatTilt ?? 0.05);
  ctx.fillStyle = p.hat;
  ctx.strokeStyle = edgeC(p);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 17.5, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const tipX = o.hatBent ? 15 : 1;
  const tipY = o.hatBent ? -17 : -28;
  const cone = () => {
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-11, -17, tipX, tipY);
    ctx.quadraticCurveTo(11, -15, 14, 0);
    ctx.closePath();
  };
  cone(); ctx.fillStyle = p.hat; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.ellipse(-6, -12, 3.6, 7.5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = p.hat2 || 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-13, -3); ctx.lineTo(13, -3); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2; cone(); ctx.stroke();
  ctx.fillStyle = p.hatBand || '#ffd23f';
  ctx.beginPath(); ctx.roundRect(-14, -3.6, 28, 6.4, 3); ctx.fill();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4; ctx.stroke();
  if (o.hatFlower) sscFlower(ctx, -11, -2, 4.2, o.hatFlower, '#ffd23f');
  if (o.hatBent) sscDot(ctx, tipX + 1, tipY - 1.5, 3.2, p.hatBand || '#ffd23f', edgeC(p), 1.2);
  ctx.restore();
}

/** Широкополая солнечная шляпа + очки, сдвинутые на поля (глаза открыты). */
function sscSunHat(ctx, p, o) {
  ctx.save();
  ctx.translate(-6, -33);
  ctx.rotate(o.hatTilt ?? -0.03);
  ctx.fillStyle = p.hat;
  ctx.strokeStyle = edgeC(p);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Тулья.
  ctx.beginPath();
  ctx.moveTo(-14, -1);
  ctx.quadraticCurveTo(-13, -13, -9, -15);
  ctx.quadraticCurveTo(0, -18, 9, -15);
  ctx.quadraticCurveTo(13, -13, 14, -1);
  ctx.closePath();
  ctx.fillStyle = p.hat; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.ellipse(-6, -9, 3.2, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2; ctx.stroke();
  // Лента.
  ctx.fillStyle = p.hatBand || '#ff6b9a';
  ctx.beginPath(); ctx.roundRect(-14.5, -5, 29, 5.4, 2.6); ctx.fill();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.3; ctx.stroke();
  if (o.hatFlower) {
    sscFlower(ctx, -13, -3, 4.6, o.hatFlower, '#ffd23f');
    sscLeaf(ctx, -9, -1, 4.4, 0.5, '#4fbf6a', '#1f6b3a');
  }
  if (o.hatBow) sscBow(ctx, 12, -3, 0.8, o.hatBow, edgeC(p), p.hatBand || '#ffd23f');
  // Очки на полях (сдвинуты наверх, глаза не закрыты).
  if (o.shades !== false) {
    ctx.save();
    ctx.translate(0, 2.2);
    ctx.fillStyle = p.lens || '#2b3150';
    ctx.strokeStyle = p.glasses || '#ff6b9a';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-22, -7.5, 13, 9, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-7, -7.5, 13, 9, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, -4); ctx.quadraticCurveTo(-8, -6.6, -7, -4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-19, -5); ctx.lineTo(-15, -3.4); ctx.moveTo(-4, -5); ctx.lineTo(0, -3.4); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Панама/шапочка рыбака. */
function sscBucketHat(ctx, p, o) {
  ctx.save();
  ctx.translate(-7, -33);
  ctx.rotate(o.hatTilt ?? 0.03);
  ctx.fillStyle = p.hat;
  ctx.strokeStyle = edgeC(p);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 6.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-14, -12, -8, -14);
  ctx.quadraticCurveTo(0, -16, 8, -14);
  ctx.quadraticCurveTo(14, -12, 14, 0);
  ctx.closePath();
  ctx.fillStyle = p.hat; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = p.hatBand || 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-14, i * 4.4 - 2); ctx.lineTo(14, i * 4.4 - 2); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2; ctx.stroke();
  if (o.hatBand) {
    ctx.fillStyle = o.hatBand;
    ctx.beginPath(); ctx.roundRect(-14, -4, 28, 5, 2.4); ctx.fill();
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}

/** Добрый пиратский треугол: широкие поля, золотая кайма, сердечко/звезда (не страшный). */
function sscPirateHat(ctx, p, o) {
  ctx.save();
  ctx.translate(-6, -33);
  ctx.rotate(o.hatTilt ?? -0.04);
  const brim = () => {
    ctx.beginPath();
    ctx.moveTo(-25, 1);
    ctx.quadraticCurveTo(-18, -16, -2, -15);
    ctx.quadraticCurveTo(14, -15, 21, 1);
    ctx.quadraticCurveTo(8, 7, -2, 5);
    ctx.quadraticCurveTo(-12, 7, -25, 1);
    ctx.closePath();
  };
  brim();
  ctx.fillStyle = p.hat;
  ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath(); ctx.ellipse(-9, -9, 8, 4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; brim(); ctx.stroke();
  ctx.strokeStyle = p.hatBand || '#ffd23f'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-22, -0.5); ctx.quadraticCurveTo(-2, 6, 19, 0); ctx.stroke();
  if (o.emblem === 'heart') sscHeart(ctx, -2, -5, 5.2, p.emblem || '#ff5b8a', edgeC(p), 1.2);
  else sscStar(ctx, -2, -5.5, 5.6, 5, -Math.PI / 2, 0.48, p.emblem || '#ffd23f', edgeC(p), 1.2);
  ctx.restore();
}

/** Бандана с узлом и хвостиками на затылке. */
function sscBandana(ctx, p, o) {
  ctx.save();
  ctx.fillStyle = p.bandana || '#ff5b5b';
  ctx.strokeStyle = edgeC(p);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-22, -35);
  ctx.quadraticCurveTo(-6, -46, 10, -36);
  ctx.lineTo(8, -29);
  ctx.quadraticCurveTo(-6, -38, -20, -29);
  ctx.closePath();
  ctx.fill();
  ctx.save(); ctx.clip();
  sscDots(ctx, p.bandanaDot || 'rgba(255,255,255,0.7)', 7, 61, -22, 10, -44, -29, 1.8);
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.8; ctx.stroke();
  // Узел и хвостики слева.
  sscDot(ctx, -21, -33, 3.4, p.bandana || '#ff5b5b', edgeC(p), 1.3);
  ctx.fillStyle = p.bandana || '#ff5b5b';
  ctx.beginPath(); ctx.moveTo(-22, -31); ctx.quadraticCurveTo(-30, -26, -28, -19); ctx.lineTo(-23, -22); ctx.lineTo(-20, -29); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -31); ctx.quadraticCurveTo(-26, -22, -20, -16); ctx.lineTo(-17, -22); ctx.lineTo(-18, -29); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Шапка-капюшон дождевика (низкая, с козырьком-полями). */
function sscRainCap(ctx, p, o) {
  ctx.save();
  ctx.translate(-6, -34);
  ctx.rotate(o.hatTilt ?? 0.02);
  ctx.fillStyle = p.hat || p.coat || '#ffd23f';
  ctx.strokeStyle = edgeC(p);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -1, 21, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-15, -1); ctx.quadraticCurveTo(-13, -13, -4, -15); ctx.quadraticCurveTo(6, -16, 13, -12); ctx.quadraticCurveTo(16, -7, 15, -1); ctx.closePath();
  ctx.fillStyle = p.hat || p.coat || '#ffd23f'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath(); ctx.ellipse(-6, -9, 3.4, 4.6, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = p.hatBand || '#ffffff';
  ctx.beginPath(); ctx.roundRect(-15, -4.6, 30, 4.6, 2.2); ctx.fill();
  ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

/** Шарик мороженого на голове + вишня + посыпка. */
function sscScoopHat(ctx, p, o) {
  ctx.save();
  ctx.translate(-7, -39);
  ctx.rotate(o.hatTilt ?? 0.04);
  const scoop = () => {
    ctx.beginPath();
    ctx.moveTo(-13, 4);
    ctx.quadraticCurveTo(-15, -10, -3, -12);
    ctx.quadraticCurveTo(11, -13, 14, -2);
    ctx.quadraticCurveTo(16, 5, 9, 6);
    ctx.quadraticCurveTo(7, 1, 3, 5);
    ctx.quadraticCurveTo(-2, 10, -6, 4);
    ctx.quadraticCurveTo(-10, 8, -13, 4);
    ctx.closePath();
  };
  scoop(); ctx.fillStyle = p.scoop; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = p.sprinkle || 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  for (const [sx, sy, sa] of [[-8, -4, 0.5], [0, -6, -0.4], [7, -1, 0.9], [-3, 1, -0.2], [9, -7, 0.3]]) {
    ctx.beginPath(); ctx.moveTo(sx - Math.cos(sa) * 2, sy - Math.sin(sa) * 2); ctx.lineTo(sx + Math.cos(sa) * 2, sy + Math.sin(sa) * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-6, -6, 4, 2.6, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  scoop(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; ctx.stroke();
  // Вишня.
  ctx.strokeStyle = '#3a8f3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-1, -11); ctx.quadraticCurveTo(4, -18, 10, -18); ctx.stroke();
  sscDot(ctx, -2, -13, 4.4, p.cherry || '#ff3b5c', edgeC(p), 1.5);
  sscDot(ctx, -3.4, -14.4, 1.2, '#ffffff', null);
  if (o.wafer) {
    ctx.save();
    ctx.translate(13, -6); ctx.rotate(0.55);
    ctx.fillStyle = p.wafer || '#e8b86a'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-3, -14, 6.4, 15, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = p.wafer2 || '#c98f3a'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-3, -11 + i * 4); ctx.lineTo(3.4, -9 + i * 4); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

/** Звезда-морская (толстые лучи с бликом). */
function sscStarfish(ctx, x, y, s, fill, edge, rot = -Math.PI / 2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? s : s * 0.52;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = edge || SSC_OUTLINE; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [dx, dy] of [[0, 0], [-s * 0.32, -s * 0.3], [s * 0.32, -s * 0.28]]) {
    ctx.beginPath(); ctx.arc(dx, dy, Math.max(0.9, s * 0.09), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Гибискус-заколка. */
function sscHibiscus(ctx, x, y, s, fill) {
  sscFlower(ctx, x, y, s, fill || '#ff5b8a', '#ffd23f');
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.7, y - s * 0.7); ctx.stroke();
}

/** Лейка (стоит у передней ноги). */
function sscWateringCan(ctx, x, y, s, col, col2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = col || '#5bc8f5';
  ctx.strokeStyle = SSC_OUTLINE;
  ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.roundRect(-7, -8, 15, 14, 3); ctx.fill(); ctx.stroke();
  // Носик.
  ctx.beginPath();
  ctx.moveTo(8, -5); ctx.lineTo(19, -12); ctx.lineTo(21.4, -9.4); ctx.lineTo(9, -1.4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  sscDot(ctx, 21, -12, 3, col2 || '#ffd23f', SSC_OUTLINE, 1.3);
  // Ручка.
  ctx.strokeStyle = col2 || '#ffd23f'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-7, -1, 6.4, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-4, -5.4); ctx.lineTo(-4, 2.4); ctx.stroke();
  ctx.restore();
}

/** Доска для сёрфинга (стоит слева за пони). */
function sscSurfboard(ctx, p, o) {
  ctx.save();
  ctx.translate(-55, -24);
  ctx.rotate(0.2);
  const board = () => {
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.bezierCurveTo(13, -28, 12, 10, 2, 34);
    ctx.quadraticCurveTo(0, 38, -2, 34);
    ctx.bezierCurveTo(-12, 10, -13, -28, 0, -44);
    ctx.closePath();
  };
  board(); ctx.fillStyle = p.board; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = p.board2 || '#ffffff';
  ctx.beginPath(); ctx.roundRect(-14, -16, 28, 9, 2); ctx.fill();
  if (o.boardStripes) {
    for (const [i, c] of o.boardStripes.entries()) { ctx.fillStyle = c; ctx.fillRect(-14, -6 + i * 5, 28, 5); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath(); ctx.ellipse(-4, -26, 4, 12, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  board(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2; ctx.stroke();
  // Плавник.
  ctx.fillStyle = p.board2 || '#ffffff'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-9, 22); ctx.lineTo(-15, 28); ctx.lineTo(-9, 29); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Удочка с поплавком (справа у передних ног). */
function sscFishingRod(ctx, p) {
  ctx.save();
  ctx.strokeStyle = p.rod || '#8a5a2a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, 8); ctx.lineTo(56, -34); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(18, 6.6); ctx.lineTo(56, -35.2); ctx.stroke();
  // Леска и поплавок.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(56, -34); ctx.quadraticCurveTo(60, -24, 59, -8); ctx.stroke();
  sscDot(ctx, 59, -6, 3.4, '#ff5b5b', SSC_OUTLINE, 1.2);
  sscDot(ctx, 59, -8.4, 1.4, '#ffffff', null);
  ctx.strokeStyle = p.rod || '#8a5a2a'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(17, 9); ctx.lineTo(22, 3.6); ctx.stroke();
  ctx.restore();
}

/** Пляжное ведёрко/горка? Нет: маленькое ведёрко не нужно. */

// ---------------------------------------------------------------------------
// ВЕСЕННИЕ ОБРАЗЫ (8)
// ---------------------------------------------------------------------------

function sscFairy(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.legKind || 'sandals', p); sscLegCover(ctx, frames.fr, o.legKind || 'sandals', p); }
    ctx.save();
    sscTorsoBase(ctx, p.dress, edgeC(p), () => {
      ctx.fillStyle = p.dress2;
      ctx.beginPath(); ctx.moveTo(-34, -8); ctx.quadraticCurveTo(0, -2, 30, -9); ctx.lineTo(30, 14); ctx.lineTo(-34, 14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = p.trim; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-33, -8); ctx.quadraticCurveTo(0, -2, 29, -9); ctx.stroke();
      if (o.stars) {
        for (const [sx, sy, sr] of [[-16, -20, 4.0], [2, -24, 3.2], [16, -17, 3.8]]) sscStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.trim, null);
      } else {
        sscDots(ctx, p.trim, 6, 21, -24, 20, -26, -10, 2.2);
      }
    });
    // Воротничок-лепестки.
    ctx.fillStyle = p.collar || p.dress2; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.36;
      ctx.beginPath(); ctx.ellipse(-16 + i * 8, -28 + (i % 2) * 0.6, 4.6, 3.2, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Брошка/пояс.
    if (o.starBrooch) sscStar(ctx, 12, -15, 5.6, 5, -Math.PI / 2, 0.46, p.trim, edgeC(p), 1.2);
    else if (o.gemBrooch) sscFlower(ctx, 12, -15, 4.8, p.trim, '#5fe0ff');
    else sscFlower(ctx, 12, -15, 4.6, p.accent, '#ffd23f');
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.legKind || 'sandals', p); sscLegCover(ctx, frames.fl, o.legKind || 'sandals', p); }
    ctx.save();
    if (o.noSkirt) {
      ctx.restore();
      return;
    }
    const n = 8; const hem = o.hem || 27;
    const petals = [];
    for (let i = n; i >= 0; i--) {
      const x = 35 - (71 / n) * i;
      const tip = i % 2 === 0;
      petals.push([x, tip ? hem + 3 + sscHash(i + (otFem(o) ? 5 : 0)) * 4 : hem - 6]);
    }
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
      ctx.quadraticCurveTo(38, 8, 35, hem - 8);
      for (let i = 0; i < petals.length; i++) {
        const [xa, ya] = petals[i];
        const xb = i + 1 < petals.length ? petals[i + 1][0] : -36;
        ctx.quadraticCurveTo((xa + xb) / 2, Math.max(ya, hem + 2) + 5, xa, ya);
      }
      ctx.quadraticCurveTo(-44, 8, -34, -3);
      ctx.closePath();
    };
    trace(); ctx.fillStyle = p.skirt; ctx.fill();
    ctx.save(); ctx.clip();
    sscFLines(ctx, p.skirt2, -36, 36, n, -3, hem + 6, 1.8);
    sscDots(ctx, p.trim, 6, 33 + (otFem(o) ? 9 : 0), -30, 30, 0, hem - 4, 2.0);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 18, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; ctx.stroke();
    ctx.fillStyle = p.trim; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-34, -6, 63, 8, 4); ctx.fill(); ctx.stroke();
    sscFlower(ctx, 22, -2, 4.4, p.accent || p.trim, '#ffd23f');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.crown === 'big') sscFlowerClip(ctx, -13, -38, 6.4, p.accent || '#ff8ab8', '#ffd23f');
    else if (o.crown === 'single') {
      sscFlowerClip(ctx, -13, -37, 5.4, p.accent || '#ff8ab8', '#ffd23f');
      sscFlowerClip(ctx, 2, -40, 3.6, p.flower2 || '#ffffff', '#ffd23f');
    } else if (o.crown === 'daisies') {
      sscFlowerCrown(ctx, [[-19, -34, 4.2, '#ffffff'], [-12, -39, 5.0, '#ffffff'], [-3, -42, 4.4, '#fff6c8'], [5, -40, 4.8, '#ffffff'], [11, -35, 4.0, '#ffffff']], '#4fbf6a');
    } else if (o.crown === 'gems') {
      sscFlowerCrown(ctx, [[-19, -34, 4.4, p.trim], [-12, -39, 5.0, p.accent || '#b07aff'], [-3, -42, 4.6, p.trim], [5, -40, 5.0, p.accent || '#b07aff'], [11, -35, 4.2, p.trim]], '#4fbf6a');
      sscDot(ctx, -3, -42, 2.2, '#e8fbff', '#2a6a8a', 0.9);
    } else {
      sscFlowerCrown(ctx, [[-19, -34, 4.4, p.accent || '#ff8ab8'], [-12, -39, 5.0, p.flower2 || '#ffe86b'], [-3, -42, 5.0, p.accent || '#ff8ab8'], [5, -40, 4.8, p.flower2 || '#ffe86b'], [11, -35, 4.2, p.accent || '#ff8ab8']], '#4fbf6a');
    }
    ctx.restore();
  }
}
function otFem(o) { return !!(o && o.fem); }

function sscGardener(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.flowerBoots ? 'flowerboots' : 'boots', p); sscLegCover(ctx, frames.fr, o.flowerBoots ? 'flowerboots' : 'boots', p); }
    ctx.save();
    if (o.apron) {
      sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
        // Фартук-биб.
        ctx.fillStyle = p.apron;
        ctx.beginPath(); ctx.roundRect(-15, -31, 30, 44, 3); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-15, -31, 30, 44, 3); ctx.stroke();
        ctx.strokeStyle = p.cap || p.apron; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-12, -30); ctx.lineTo(-24, -24); ctx.moveTo(12, -30); ctx.lineTo(22, -23); ctx.stroke();
        // Кармашек с ростком.
        ctx.fillStyle = p.apron2 || p.shirt; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-7, -12, 14, 11, 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = p.leaf || '#4fbf6a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-2, -16, 3, -18); ctx.stroke();
        sscLeaf(ctx, 4, -18, 3.8, -0.4, p.leaf || '#4fbf6a', '#1f6b3a');
      });
    } else {
      sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
        // Жилет.
        ctx.fillStyle = p.vest;
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(14, -34); ctx.lineTo(8, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(14, -34); ctx.lineTo(8, 14); ctx.stroke();
        // Карманы и пуговицы.
        ctx.fillStyle = p.vest2 || p.shirt; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-21, -9, 12, 10, 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(16, -7, 10, 9, 2); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 3; i++) sscDot(ctx, -2.6 + i * 0.6 + (i > 0 ? 3 : 0), -22 + i * 10, 2.2, p.trim || '#ffd23f', edgeC(p), 1);
      });
    }
    // Шейный платок/ворот.
    if (o.scarf) {
      ctx.fillStyle = o.scarf; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(20, -26); ctx.lineTo(8, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -29); ctx.lineTo(2, -22); ctx.lineTo(-10, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.flowerBoots ? 'flowerboots' : 'boots', p); sscLegCover(ctx, frames.fl, o.flowerBoots ? 'flowerboots' : 'boots', p); }
    ctx.save();
    if (o.apronSkirt) {
      sscSkirtBell(ctx, p.shirt, edgeC(p), 24, () => {
        ctx.fillStyle = p.apron;
        ctx.beginPath(); ctx.roundRect(-24, -6, 48, 34, 2); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = p.apron2 || 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-20, 6); ctx.lineTo(20, 6); ctx.stroke();
        sscFlower(ctx, 0, 20, 4.0, p.accent || '#ff8ab8', '#ffd23f');
      });
    } else if (o.overalls) {
      sscSkirtBell(ctx, p.vest || p.shirt, edgeC(p), 22, () => {
        ctx.fillStyle = p.shirt;
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(12, 26); ctx.lineTo(-12, 26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-12, 26); ctx.moveTo(10, -4); ctx.lineTo(12, 26); ctx.stroke();
      });
    }
    if (o.can !== false) sscWateringCan(ctx, 33, 8, 1, p.can || '#5bc8f5', p.can2 || '#ffd23f');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.cap) {
      // Низкая садовая кепка.
      ctx.save();
      ctx.translate(-8, -35); ctx.rotate(0.03);
      ctx.fillStyle = p.cap; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-12, -12, 0, -13); ctx.quadraticCurveTo(13, -12, 15, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10, -0.6, 13, 4.2, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      sscDot(ctx, 0, -13, 2.6, p.trim || '#ffd23f', edgeC(p), 1.1);
      ctx.restore();
    } else {
      sscLeaf(ctx, -17, -36, 6.0, 0.6, p.leaf || '#4fbf6a', '#1f6b3a');
      sscLeaf(ctx, -21, -33, 4.6, 1.3, p.leaf2 || '#7de08a', '#1f6b3a');
      sscFlower(ctx, -11, -38, 4.4, p.accent || '#ff8ab8', '#ffd23f');
    }
    ctx.restore();
  }
}

function sscButterfly(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.vest ? 'paws' : 'flowercuffs', p); sscLegCover(ctx, frames.fr, o.vest ? 'paws' : 'flowercuffs', p); }
    ctx.save();
    if (o.vest) {
      sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
        ctx.fillStyle = p.vest;
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-3, -34); ctx.lineTo(0, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(13, -34); ctx.lineTo(9, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-3, -34); ctx.lineTo(0, 14); ctx.moveTo(13, -34); ctx.lineTo(9, 14); ctx.stroke();
        sscDots(ctx, p.wingSpot || '#ffe86b', 5, 44, -30, 24, -26, 10, 2.4);
        for (let i = 0; i < 3; i++) sscDot(ctx, 6, -20 + i * 9, 2.1, p.trim || '#ffd23f', edgeC(p), 1);
      });
    } else {
      sscTorsoBase(ctx, p.dress, edgeC(p), () => {
        ctx.fillStyle = p.dress2;
        ctx.beginPath(); ctx.moveTo(-8, -32); ctx.lineTo(14, -30); ctx.lineTo(10, 12); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill();
        sscDots(ctx, p.wingSpot || '#ffe86b', 6, 45, -26, 22, -26, 8, 2.3);
      });
    }
    ctx.fillStyle = p.collar || p.dress2 || p.vest; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(-14 + i * 9, -28.6 + (i % 2) * 0.6, 4.8, 3.2, -0.3 + i * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.vest ? 'paws' : 'flowercuffs', p); sscLegCover(ctx, frames.fl, o.vest ? 'paws' : 'flowercuffs', p); }
    ctx.save();
    if (o.vest) {
      // Короткие «крылышки»-пеплум на боках (это часть одежды, не родные крылья).
      ctx.fillStyle = p.vest; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-34, -3); ctx.lineTo(29, -3); ctx.lineTo(31, 10); ctx.quadraticCurveTo(0, 16, -36, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      sscDots(ctx, p.wingSpot || '#ffe86b', 5, 46, -30, 26, 0, 10, 2.2);
    } else {
      // Юбка-«крылышки»: два округлых лепестка-крыла по бокам.
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(-33, -3); ctx.lineTo(28, -3);
        ctx.bezierCurveTo(50, 2, 52, 22, 34, 27);
        ctx.quadraticCurveTo(20, 30, 10, 20);
        ctx.quadraticCurveTo(0, 30, -14, 27);
        ctx.bezierCurveTo(-44, 24, -48, 2, -33, -3);
        ctx.closePath();
      };
      trace(); ctx.fillStyle = p.skirt; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = p.skirt2;
      ctx.beginPath(); ctx.ellipse(-22, 13, 11, 8, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(22, 13, 11, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      sscDot(ctx, -22, 12, 4.0, p.wingSpot || '#ffe86b', edgeC(p), 1.2);
      sscDot(ctx, 22, 12, 4.0, p.wingSpot || '#ffe86b', edgeC(p), 1.2);
      sscDot(ctx, -33, 18, 2.6, p.wingSpot || '#ffe86b', edgeC(p), 1.0);
      sscDot(ctx, 33, 18, 2.6, p.wingSpot || '#ffe86b', edgeC(p), 1.0);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-16, 3, 16, 4.6, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; ctx.stroke();
      ctx.strokeStyle = p.trim || edgeC(p); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-33, -2); ctx.lineTo(28, -2); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscAntennae(ctx, p, o);
    if (o.clip) sscButterflyClip(ctx, -13, -36, 6.2, p.clip || p.skirt, p.clip2 || p.skirt2);
    if (o.bow) sscBow(ctx, 5, -37, 0.8, o.bow, edgeC(p), p.trim || '#ffd23f');
    ctx.restore();
  }
}

/** Маленькая бабочка-заколка. */
function sscButterflyClip(ctx, x, y, s, colA, colB) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.3);
  ctx.fillStyle = colA; ctx.strokeStyle = SSC_OUTLINE; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(-s * 0.7, -s * 0.35, s * 0.72, s * 0.5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.7, -s * 0.35, s * 0.72, s * 0.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = colB || colA;
  ctx.beginPath(); ctx.ellipse(-s * 0.62, s * 0.36, s * 0.5, s * 0.38, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.62, s * 0.36, s * 0.5, s * 0.38, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = SSC_OUTLINE; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, s * 0.6); ctx.stroke();
  ctx.restore();
}

function sscBunny(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'paws', p); sscLegCover(ctx, frames.fr, 'paws', p); }
    ctx.save();
    sscTorsoBase(ctx, p.fur, edgeC(p), () => {
      // Белое брюшко / манишка.
      ctx.fillStyle = p.belly || '#ffffff';
      ctx.beginPath(); ctx.ellipse(8, -9, 12, 13, 0.1, 0, Math.PI * 2); ctx.fill();
      sscDots(ctx, p.belly || '#ffffff', 4, 52, -26, -6, -26, -8, 2.6);
      if (o.vest) {
        ctx.fillStyle = p.vest;
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(15, -34); ctx.lineTo(10, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(15, -34); ctx.lineTo(10, 14); ctx.stroke();
        for (let i = 0; i < 3; i++) sscDot(ctx, 6.6 - i * 0.4, -20 + i * 9, 2.1, p.trim || '#ffd23f', edgeC(p), 1);
      }
      if (o.carrot) {
        ctx.fillStyle = '#ff8a2e'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-19, -14); ctx.lineTo(-12, -17); ctx.lineTo(-17, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
        sscLeaf(ctx, -14.6, -17.4, 4.4, -0.9, '#4fbf6a', '#1f6b3a');
      }
    });
    if (o.bib) {
      ctx.fillStyle = p.bib || '#ffffff'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(16, -28); ctx.lineTo(12, -15); ctx.quadraticCurveTo(2, -11, -8, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'paws', p); sscLegCover(ctx, frames.fl, 'paws', p); }
    ctx.save();
    // Пушистый хвостик.
    const tx = -37, ty = 2;
    sscDot(ctx, tx - 3, ty + 2, 6.0, p.tail || p.belly || '#ffffff', edgeC(p), 1.6);
    sscDot(ctx, tx + 3, ty - 2, 6.4, p.tail || p.belly || '#ffffff', edgeC(p), 1.6);
    sscDot(ctx, tx + 1, ty + 3, 5.6, p.tail || p.belly || '#ffffff', edgeC(p), 1.6);
    sscDot(ctx, tx, ty, 3.4, '#ffffff', null);
    if (o.apron) {
      ctx.fillStyle = p.apron; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(14, -4); ctx.lineTo(18, 20); ctx.quadraticCurveTo(0, 24, -16, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      sscFlower(ctx, 0, 14, 4.2, p.accent || '#ff8ab8', '#ffd23f');
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscBunnyEars(ctx, p, o);
    if (o.bow) sscBow(ctx, 6, -38, 0.85, o.bow, edgeC(p), p.trim || '#ffd23f');
    if (o.flower) sscFlowerClip(ctx, -17, -37, 5.0, o.flower, '#ffd23f');
    ctx.restore();
  }
}

function sscBee(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'stripes', p); sscLegCover(ctx, frames.fr, 'stripes', p); }
    ctx.save();
    sscTorsoBase(ctx, p.stripeA, edgeC(p), () => {
      sscHLines(ctx, p.stripeB, -30, 14, 10.5, 6.4);
      if (o.vest) {
        ctx.fillStyle = p.stripeB;
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(14, -34); ctx.lineTo(9, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = p.trim || '#ffd23f'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(14, -34); ctx.lineTo(9, 14); ctx.stroke();
      }
      if (o.confetti) sscDots(ctx, p.confetti || '#ff7ad9', 7, 71, -26, 24, -24, 8, 2.2);
    });
    // Пушистый воротничок.
    ctx.fillStyle = p.collar || '#fff2b8'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    for (const [bx, by, br] of [[-12, -28, 5], [-3, -29.5, 5.2], [7, -29, 5.0], [16, -27, 4.6]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Капля мёда на груди.
    ctx.fillStyle = p.honey || '#ffb02e'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(12, -18); ctx.bezierCurveTo(19, -10, 17, -3, 12, -3); ctx.bezierCurveTo(7, -3, 5, -10, 12, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.ellipse(10, -9, 1.4, 2.2, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'stripes', p); sscLegCover(ctx, frames.fl, 'stripes', p); }
    ctx.save();
    // Полосатая юбочка-«брюшко» с жалом-капелькой.
    const hem = 24;
    sscSkirtBell(ctx, p.stripeA, edgeC(p), hem, () => {
      sscHLines(ctx, p.stripeB, -4, hem + 6, 9.0, 5.6);
      if (o.confetti) sscDots(ctx, p.confetti || '#ff7ad9', 6, 72, -30, 28, 0, hem - 4, 2.2);
    });
    ctx.fillStyle = p.stripeB; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(28, 2); ctx.lineTo(38, 8); ctx.lineTo(29, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    sscDot(ctx, 39, 8.6, 3.0, p.honey || '#ffb02e', edgeC(p), 1.2);
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscAntennae(ctx, p, o);
    if (o.bow) sscBow(ctx, 6, -38, 0.85, o.bow, edgeC(p), p.trim || '#ffd23f');
    if (o.flower) sscFlowerClip(ctx, -16, -38, 4.6, o.flower, '#ffd23f');
    ctx.restore();
  }
}

function sscRaincoat(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  const pattern = (ctx) => {
    if (o.pattern === 'dots') sscDots(ctx, p.pattern || 'rgba(255,255,255,0.75)', 14, 81, -40, 36, -34, 38, 2.6);
    else if (o.pattern === 'stripes') {
      ctx.fillStyle = p.pattern || 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 5; i++) ctx.fillRect(-44, -26 + i * 13, 88, 5);
    } else if (o.pattern === 'bolt') {
      for (const [sx, sy, ss] of [[-18, -20, 7.5], [8, -10, 6.0]]) {
        ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = p.pattern || '#ffe23f'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-ss * 0.2, -ss); ctx.lineTo(ss * 0.75, -ss * 0.1); ctx.lineTo(ss * 0.18, -ss * 0.05); ctx.lineTo(ss * 0.5, ss); ctx.lineTo(-ss * 0.75, ss * 0.05); ctx.lineTo(-ss * 0.12, ss * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  };
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'boots', p); sscLegCover(ctx, frames.fr, 'boots', p); }
    ctx.save();
    // Отложенный капюшон на спине (низкий, не закрывает голову/гриву).
    ctx.fillStyle = p.coat; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-30, -22); ctx.quadraticCurveTo(-18, -34, -4, -29); ctx.quadraticCurveTo(-10, -22, -18, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    sscTorsoBase(ctx, p.coat, edgeC(p), () => {
      pattern(ctx);
      // Планка и пуговицы.
      ctx.strokeStyle = p.coat2 || 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(8, -32); ctx.lineTo(8, 13); ctx.stroke();
      ctx.fillStyle = p.coat2 || 'rgba(0,0,0,0.22)';
      for (let i = 0; i < 4; i++) sscDot(ctx, 21, -22 + i * 9, 2.4, p.button || p.coat2 || '#2a1b33', edgeC(p), 1);
    });
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'boots', p); sscLegCover(ctx, frames.fl, 'boots', p); }
    ctx.save();
    const hem = o.hem || 29;
    sscSkirtBell(ctx, p.coat, edgeC(p), hem, () => {
      pattern(ctx);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(10, -4); ctx.lineTo(10, hem + 6); ctx.lineTo(3, hem + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = p.coat2 || 'rgba(0,0,0,0.22)';
      for (let i = 0; i < 3; i++) sscDot(ctx, 18, 4 + i * 8, 2.3, p.button || p.coat2 || '#2a1b33', edgeC(p), 1);
    });
    if (o.can !== false) sscWateringCan(ctx, 34, 8, 1, p.can || p.coat, p.can2 || '#ffd23f');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.cap) sscRainCap(ctx, p, o);
    else sscDot(ctx, -13, -38, 3.6, p.button || p.pattern || '#5bc8f5', edgeC(p), 1.3);
    ctx.restore();
  }
}

function sscKitten(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'paws', p); sscLegCover(ctx, frames.fr, 'paws', p); }
    ctx.save();
    sscTorsoBase(ctx, p.fur, edgeC(p), () => {
      sscDots(ctx, p.spot || 'rgba(255,255,255,0.35)', 6, 91, -28, 24, -28, 8, 2.8);
      // Манишка.
      ctx.fillStyle = p.bib || '#ffffff';
      ctx.beginPath(); ctx.ellipse(12, -14, 9.6, 8.6, 0.2, 0, Math.PI * 2); ctx.fill();
    });
    // Ошейник с бубенчиком.
    ctx.strokeStyle = p.collar || '#ff5b8a'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, -29); ctx.quadraticCurveTo(10, -23, 23, -25); ctx.stroke();
    sscDot(ctx, 9, -20.6, 4.2, p.bell || '#ffd23f', edgeC(p), 1.4);
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(7, -19.4); ctx.lineTo(11, -19.0); ctx.stroke();
    // Цветок-брошь.
    if (o.brooch) sscFlower(ctx, 12, -13, 4.6, p.accent || '#ff8ab8', '#ffd23f');
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'paws', p); sscLegCover(ctx, frames.fl, 'paws', p); }
    ctx.save();
    // Хвостик-крючок.
    ctx.strokeStyle = p.tail || p.fur; ctx.lineWidth = 6.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-33, 2); ctx.quadraticCurveTo(-46, 4, -44, -12); ctx.quadraticCurveTo(-42, -20, -36, -18); ctx.stroke();
    ctx.strokeStyle = p.fur2 || edgeC(p); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-35, -6); ctx.lineTo(-43, -7); ctx.moveTo(-39, 1); ctx.lineTo(-44, -1); ctx.stroke();
    if (o.skirt) {
      sscSkirtBell(ctx, p.skirt, edgeC(p), 24, () => {
        sscDots(ctx, p.skirt2 || 'rgba(255,255,255,0.6)', 8, 95, -32, 30, 0, 20, 2.4);
      });
      sscFlower(ctx, 20, 12, 4.4, p.accent || '#ff8ab8', '#ffd23f');
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscCatEars(ctx, p, o);
    if (o.flower) {
      sscFlowerClip(ctx, -14, -33, 5.0, o.flower, '#ffd23f');
      if (o.crown) sscFlowerCrown(ctx, [[-12, -38, 4.0, o.flower], [-4, -42, 4.2, '#ffffff'], [4, -39, 3.8, o.flower]], '#4fbf6a');
    }
    if (o.bow) sscBow(ctx, 6, -38, 0.85, o.bow, edgeC(p), p.bell || '#ffd23f');
    ctx.restore();
  }
}

function sscGnome(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'boots', p); sscLegCover(ctx, frames.fr, 'boots', p); }
    ctx.save();
    sscTorsoBase(ctx, p.tunic, edgeC(p), () => {
      if (o.apron) {
        ctx.fillStyle = p.apron;
        ctx.beginPath(); ctx.roundRect(-14, -28, 28, 42, 3); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4; ctx.stroke();
        sscFlower(ctx, 0, -10, 4.4, p.accent || '#ff8ab8', '#ffd23f');
      }
      // Пояс с пряжкой.
      ctx.fillStyle = p.belt || '#5a3a24';
      ctx.beginPath(); ctx.roundRect(-36, -1, 68, 7.5, 2); ctx.fill();
      ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-36, -1, 68, 7.5, 2); ctx.stroke();
      ctx.fillStyle = p.buckle || '#ffd23f'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(5, -2.4, 10, 10.4, 2); ctx.fill(); ctx.stroke();
      sscDot(ctx, 10, 2.8, 2.0, p.tunic, edgeC(p), 1);
    });
    // Короткая белая бородка-воротник.
    if (o.beard) {
      ctx.fillStyle = p.beard || '#ffffff'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
      for (const [bx, by, br] of [[-10, -28, 5.2], [0, -29.4, 5.6], [10, -28.6, 5.4], [19, -26, 4.8]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'boots', p); sscLegCover(ctx, frames.fl, 'boots', p); }
    ctx.save();
    sscSkirtBell(ctx, p.tunic, edgeC(p), 25, () => {
      ctx.fillStyle = p.tunic2 || 'rgba(0,0,0,0.14)';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -4); ctx.lineTo(i * 15 + 2, 30); ctx.lineTo(i * 15 - 4, 30); ctx.closePath(); ctx.fill(); }
      if (o.apron) {
        ctx.fillStyle = p.apron;
        ctx.beginPath(); ctx.roundRect(-22, -4, 44, 30, 2); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4; ctx.stroke();
        sscFlower(ctx, 0, 14, 4.4, p.accent || '#ff8ab8', '#ffd23f');
      }
    });
    ctx.fillStyle = p.belt || '#5a3a24';
    ctx.beginPath(); ctx.roundRect(-34, -6.5, 63, 7.5, 2.4); ctx.fill();
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscGnomeHat(ctx, p, o);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// ЛЕТНИЕ ОБРАЗЫ (8)
// ---------------------------------------------------------------------------

function sscBeachRing(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  // Круг надет вокруг туловища: горизонтальный эллипс по центру корпуса (габариты x −33..28,
  // y −31..12), на талии/животе. Задняя дуга рисуется в слое body под корпусом, передняя —
  // в слое skirt поверх корпуса и бёдер, поэтому круг читается надетым, а не висящим сбоку.
  const cx = -2.5, cy = -3;
  const outRx = 36.5, outRy = 14, inRx = 28.5, inRy = 6.5;
  const ringHalf = (back) => {
    ctx.beginPath();
    if (back) {
      ctx.ellipse(cx, cy, outRx, outRy, 0, Math.PI, Math.PI * 2);
      ctx.ellipse(cx, cy, inRx, inRy, 0, Math.PI * 2, Math.PI, true);
    } else {
      ctx.ellipse(cx, cy, outRx, outRy, 0, 0, Math.PI);
      ctx.ellipse(cx, cy, inRx, inRy, 0, Math.PI, 0, true);
    }
    ctx.closePath();
  };
  const drawRingHalf = (back) => {
    ctx.save();
    ringHalf(back);
    ctx.fillStyle = p.ringA;
    ctx.fill();
    ctx.save();
    ringHalf(back);
    ctx.clip();
    // Сектора другого цвета.
    ctx.fillStyle = p.ringB;
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outRx + 10, a - 0.42, a + 0.42);
      ctx.closePath(); ctx.fill();
    }
    if (o.ringStripes) {
      const bands = o.ringStripes;
      for (let i = 0; i < bands.length; i++) {
        const t = (i + 0.5) / bands.length;
        ctx.strokeStyle = bands[i]; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, inRx + (outRx - inRx) * t, inRy + (outRy - inRy) * t, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    if (back) {
      ctx.beginPath(); ctx.ellipse(cx - 16, cy - 11.2, 11, 2.4, -0.24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 18, cy - 10.4, 8, 2.0, 0.22, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(cx - 17, cy + 9.6, 11, 2.6, 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 19, cy + 9.0, 8, 2.2, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ringHalf(back);
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  };
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.legKind || 'slippers', p); sscLegCover(ctx, frames.fr, o.legKind || 'slippers', p); }
    ctx.save();
    // Задняя дуга — за туловищем (корпус ниже перекрывает её середину).
    drawRingHalf(true);
    sscTorsoBase(ctx, p.top, edgeC(p), () => {
      if (o.topStripes) sscHLines(ctx, o.topStripes, -26, 10, 9.5, 5.2);
      else sscDots(ctx, p.top2 || 'rgba(255,255,255,0.6)', 7, 101, -28, 24, -26, 8, 2.6);
    });
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.legKind || 'slippers', p); sscLegCover(ctx, frames.fl, o.legKind || 'slippers', p); }
    ctx.save();
    // Передняя дуга — поверх корпуса и бёдер.
    drawRingHalf(false);
    // Клапан (сосок) на передней дуге.
    const vx = cx + 14;
    ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(vx, cy + 5.8); ctx.lineTo(vx, cy + 8.2); ctx.stroke();
    sscDot(ctx, vx, cy + 9.6, 2.6, p.valve || p.ringB, edgeC(p), 1.2);
    // Дополнительные шарики (если есть), привязаны к кругу.
    if (o.balloons) {
      const anchorX = cx - outRx + 6, anchorY = cy - 1;
      for (const [bx, by, br, col] of o.balloons) {
        ctx.strokeStyle = 'rgba(42,27,51,0.55)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(anchorX, anchorY); ctx.quadraticCurveTo(bx + 2, by * 0.5, bx, by + br); ctx.stroke();
        ctx.fillStyle = col; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(bx, by, br, br * 1.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 2.2, by + br * 1.1); ctx.lineTo(bx, by + br * 1.1 + 3.2); ctx.lineTo(bx + 2.2, by + br * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.ellipse(bx - br * 0.34, by - br * 0.36, br * 0.26, br * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
}

function sscSunny(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.legKind || 'slippers', p); sscLegCover(ctx, frames.fr, o.legKind || 'slippers', p); }
    ctx.save();
    if (o.sundress) {
      sscTorsoBase(ctx, p.dress, edgeC(p), () => {
        // Лиф и бретельки.
        ctx.fillStyle = p.dress2 || p.dress;
        ctx.beginPath(); ctx.moveTo(-34, -8); ctx.quadraticCurveTo(0, -2, 30, -9); ctx.lineTo(30, 14); ctx.lineTo(-34, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = p.trim || '#ffffff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-33, -8); ctx.quadraticCurveTo(0, -2, 29, -9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(-8, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(16, -28); ctx.lineTo(14, -9); ctx.stroke();
        if (o.dressDots) sscDots(ctx, o.dressDots, 7, 111, -26, 22, -26, 8, 2.2);
        else sscDots(ctx, p.trim || '#ffffff', 4, 112, -20, 20, -22, -12, 2.0);
      });
      // Бант на поясе.
      sscBow(ctx, 12, -8, 0.8, p.ribbon || p.dress2 || '#ff6b9a', edgeC(p), p.trim || '#ffd23f');
    } else if (o.shirt) {
      sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
        if (o.shirtStripes) sscHLines(ctx, o.shirtStripes, -26, 10, 9.5, 5.0);
        else if (o.starShirt) {
          for (const [sx, sy, sr] of [[-18, -20, 4.0], [-2, -24, 3.4], [12, -18, 4.2], [22, -24, 2.8], [-24, -12, 2.8], [4, -10, 3.2]]) sscStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.button || '#ffd23f', null);
        } else sscDots(ctx, o.shirtDots || 'rgba(255,255,255,0.5)', 6, 113, -26, 22, -26, 8, 2.4);
        for (let i = 0; i < 3; i++) sscDot(ctx, 21, -22 + i * 9, 2.2, p.button || p.trim || '#ffd23f', edgeC(p), 1);
      });
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.legKind || 'slippers', p); sscLegCover(ctx, frames.fl, o.legKind || 'slippers', p); }
    ctx.save();
    if (o.sundress) {
      sscSkirtBell(ctx, p.dress, edgeC(p), 29, () => {
        if (o.dressDots) sscDots(ctx, o.dressDots, 12, 114, -36, 34, 0, 26, 2.6);
        sscHLines(ctx, p.trim || '#ffffff', 21, 34, 5.0, 3.0);
      });
      ctx.fillStyle = p.trim || '#ffffff';
      ctx.beginPath(); ctx.roundRect(-34, -6, 63, 6.2, 3); ctx.fill();
      ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.3; ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscSunHat(ctx, p, o);
    ctx.restore();
  }
}

function sscIceCream(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  const cupPattern = (ctx) => {
    if (o.cup === 'dots') sscDots(ctx, p.cupB, 12, 121, -40, 36, -34, 38, 2.8);
    else {
      ctx.fillStyle = p.cupB;
      for (let i = 0; i < 6; i++) ctx.fillRect(-44 + i * 18, -36, 7, 80);
    }
    // Вафельная сетка.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.1;
    for (let i = -4; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(-46, i * 9); ctx.lineTo(40, i * 9 + 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(40, i * 9); ctx.lineTo(-46, i * 9 + 26); ctx.stroke();
    }
  };
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'waffle', p); sscLegCover(ctx, frames.fr, 'waffle', p); }
    ctx.save();
    sscTorsoBase(ctx, p.cup, edgeC(p), () => cupPattern(ctx));
    // Переполненный шарик у шеи (с потёками).
    ctx.fillStyle = p.scoop; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, -27);
    ctx.quadraticCurveTo(-10, -36, 8, -33);
    ctx.quadraticCurveTo(24, -30, 28, -22);
    ctx.quadraticCurveTo(20, -17, 14, -21);
    ctx.quadraticCurveTo(8, -16, 2, -21);
    ctx.quadraticCurveTo(-6, -16, -12, -21);
    ctx.quadraticCurveTo(-18, -19, -24, -27);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.beginPath(); ctx.ellipse(-12, -28, 5, 2.6, -0.3, 0, Math.PI * 2); ctx.fill();
    if (o.love) sscHeart(ctx, 12, -12, 4.6, p.love || '#ff4f8a', edgeC(p), 1.2);
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'waffle', p); sscLegCover(ctx, frames.fl, 'waffle', p); }
    ctx.save();
    // Стаканчик: трапеция с рантом и вафельной сеткой.
    const hem = 27;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
      ctx.lineTo(27, hem - 2); ctx.quadraticCurveTo(0, hem + 5, -32, hem - 2);
      ctx.closePath();
    };
    trace(); ctx.fillStyle = p.cup; ctx.fill();
    ctx.save(); ctx.clip();
    cupPattern(ctx);
    // Потёкший шарик по верхнему краю.
    ctx.fillStyle = p.scoop;
    ctx.beginPath();
    ctx.moveTo(-36, -5); ctx.lineTo(31, -5); ctx.lineTo(31, 0);
    ctx.quadraticCurveTo(24, 6, 18, 1); ctx.quadraticCurveTo(12, 8, 6, 2);
    ctx.quadraticCurveTo(0, 9, -6, 2); ctx.quadraticCurveTo(-14, 8, -20, 1);
    ctx.quadraticCurveTo(-28, 6, -36, -1); ctx.closePath(); ctx.fill();
    ctx.restore();
    trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; ctx.stroke();
    // Рант стаканчика.
    ctx.fillStyle = p.cupRim || '#ffffff'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-34, hem - 5, 61, 6, 3); ctx.fill(); ctx.stroke();
    if (o.sprinkles) {
      for (const [sx, sy, sa, sc] of [[-22, 8, 0.4, '#ff7ad9'], [-6, 14, -0.3, '#ffd23f'], [10, 7, 0.8, '#7de8ff'], [22, 16, -0.5, '#ff7ad9'], [-14, 20, 0.2, '#7de8ff']]) {
        ctx.strokeStyle = sc; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx - Math.cos(sa) * 2.4, sy - Math.sin(sa) * 2.4); ctx.lineTo(sx + Math.cos(sa) * 2.4, sy + Math.sin(sa) * 2.4); ctx.stroke();
      }
    }
    if (o.coneProp) {
      // Рожок с шариком у лапки.
      ctx.save();
      ctx.translate(34, 6); ctx.rotate(-0.12);
      ctx.fillStyle = p.wafer || '#e8b86a'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(0, 22); ctx.lineTo(6, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.wafer2 || '#c98f3a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(4, 10); ctx.moveTo(-3, 13); ctx.lineTo(3, 15); ctx.stroke();
      sscDot(ctx, 0, 0, 7.4, p.scoop, edgeC(p), 1.5);
      sscDot(ctx, -2.4, -2, 1.6, '#ffffff', null);
      ctx.restore();
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    sscScoopHat(ctx, p, o);
    if (o.bow) sscBow(ctx, 8, -38, 0.8, o.bow, edgeC(p), p.cherry || '#ff3b5c');
    ctx.restore();
  }
}

function sscFruit(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  const isMelon = o.fruit === 'melon';
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, isMelon ? 'sandals' : 'slippers', p); sscLegCover(ctx, frames.fr, isMelon ? 'sandals' : 'slippers', p); }
    ctx.save();
    sscTorsoBase(ctx, isMelon ? p.flesh : p.yellow, edgeC(p), () => {
      if (isMelon) {
        for (const [sx, sy, sa] of [[-22, -20, -0.4], [-10, -10, 0.3], [4, -22, 0.5], [16, -12, -0.3], [-24, -6, 0.2], [8, -4, -0.5], [22, -22, 0.4]]) {
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(sa);
          ctx.fillStyle = p.seed || '#2a1b33';
          ctx.beginPath(); ctx.ellipse(0, 0, 1.8, 3.0, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Корочка у основания.
        ctx.fillStyle = p.rind || '#3fae4a';
        ctx.beginPath(); ctx.moveTo(-36, 6); ctx.quadraticCurveTo(0, 15, 32, 6); ctx.lineTo(32, 16); ctx.lineTo(-36, 16); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = p.rind2 || '#eafff0'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-36, 5); ctx.quadraticCurveTo(0, 14, 32, 5); ctx.stroke();
      } else {
        // Лимонные дольки.
        sscFLines(ctx, p.pith || '#fff8d0', -34, 30, 7, -32, 14, 1.9);
        sscDots(ctx, p.pith || '#fff8d0', 7, 131, -24, 22, -24, 6, 1.5);
        if (o.starDots) {
          for (const [sx, sy, sr] of [[-18, -20, 4.0], [-2, -24, 3.4], [12, -18, 4.2], [20, -10, 2.8]]) sscStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.pith || '#fff8d0', null);
        }
      }
      if (o.vest) {
        ctx.fillStyle = p.vest || p.rind || '#3fae4a';
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(14, -34); ctx.lineTo(9, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(14, -34); ctx.lineTo(9, 14); ctx.stroke();
        for (let i = 0; i < 3; i++) sscDot(ctx, 6.6 - i * 0.4, -20 + i * 9, 2.1, p.trim || '#ffd23f', edgeC(p), 1);
      }
    });
    if (o.gingham) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-22, -27); ctx.lineTo(12, -29); ctx.lineTo(10, -19); ctx.lineTo(-24, -17); ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#fff5e8'; ctx.fillRect(-26, -32, 42, 18);
      ctx.strokeStyle = 'rgba(255,42,58,0.8)'; ctx.lineWidth = 2.4;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 6, -32); ctx.lineTo(i * 6, -14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, -31 + i * 6); ctx.lineTo(16, -31 + i * 6); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, isMelon ? 'sandals' : 'slippers', p); sscLegCover(ctx, frames.fl, isMelon ? 'sandals' : 'slippers', p); }
    ctx.save();
    const hem = 27;
    sscSkirtBell(ctx, isMelon ? p.flesh : p.yellow, edgeC(p), hem, () => {
      if (isMelon) {
        for (const [sx, sy, sa] of [[-26, 4, -0.3], [-10, 12, 0.4], [8, 5, -0.2], [22, 14, 0.5], [-30, 18, 0.2], [0, 20, -0.4], [30, 6, 0.3]]) {
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(sa);
          ctx.fillStyle = p.seed || '#2a1b33';
          ctx.beginPath(); ctx.ellipse(0, 0, 1.9, 3.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // Корочка по подолу.
        ctx.fillStyle = p.rind || '#3fae4a';
        ctx.beginPath(); ctx.moveTo(-46, hem - 10); ctx.quadraticCurveTo(0, hem - 1, 42, hem - 10); ctx.lineTo(42, hem + 12); ctx.lineTo(-46, hem + 12); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = p.rind2 || '#eafff0'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-45, hem - 11); ctx.quadraticCurveTo(0, hem - 2, 41, hem - 11); ctx.stroke();
      } else {
        sscFLines(ctx, p.pith || '#fff8d0', -38, 34, 8, -4, hem + 6, 2.0);
        ctx.strokeStyle = p.pith || '#fff8d0'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(0, hem - 4, 36, 9, 0, Math.PI * 0.06, Math.PI * 0.94); ctx.stroke();
        sscDots(ctx, p.pith || '#fff8d0', 6, 132, -28, 26, 2, hem - 8, 1.5);
        if (o.starDots) {
          for (const [sx, sy, sr] of [[-24, 8, 4.0], [-6, 16, 3.4], [14, 8, 4.2], [24, 18, 3.0], [2, 6, 2.8]]) sscStar(ctx, sx, sy, sr, 5, -Math.PI / 2, 0.46, p.pith || '#fff8d0', null);
        }
        if (o.pearls) {
          for (const [dx2, dy2] of [[-24, 8], [-8, 14], [10, 9], [24, 16], [0, 4]]) sscDot(ctx, dx2, dy2, 3.0, '#ffffff', edgeC(p), 1.0);
        }
      }
    });
    ctx.fillStyle = p.trim || '#ffffff'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-34, -6, 63, 6.6, 3); ctx.fill(); ctx.stroke();
    if (o.leavesSkirt) {
      sscLeaf(ctx, -36, 18, 8.0, 2.6, p.rind || '#3fae4a', '#1f6b3a');
      sscLeaf(ctx, 36, 17, 8.0, 0.5, p.rind || '#3fae4a', '#1f6b3a');
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.head === 'wedge') {
      // Лимонная долька-заколка.
      ctx.save(); ctx.translate(-15, -38); ctx.rotate(-0.35);
      ctx.fillStyle = p.yellow; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.pith || '#fff8d0'; ctx.lineWidth = 1.3;
      for (const a of [0.8, 1.57, 2.34]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.stroke(); }
      ctx.restore();
    } else if (o.head === 'slice') {
      // Маленькая долька арбуза.
      ctx.save(); ctx.translate(-15, -37); ctx.rotate(-0.3);
      ctx.fillStyle = p.flesh; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(0, -12, 10, 2); ctx.quadraticCurveTo(0, 8, -10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.rind || '#3fae4a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.quadraticCurveTo(0, 8, 10, 2); ctx.stroke();
      sscDot(ctx, 0, -1, 1.4, p.seed || '#2a1b33', null); sscDot(ctx, -4, 1, 1.2, p.seed || '#2a1b33', null);
      ctx.restore();
    } else if (o.head === 'lemonCap') {
      // Лимонная шапочка-долька.
      ctx.save(); ctx.translate(-8, -36); ctx.rotate(o.hatTilt ?? 0.03);
      ctx.fillStyle = p.yellow; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(0, -15, 14, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = p.pith || '#fff8d0'; ctx.lineWidth = 1.3;
      for (const a of [0.9, 1.57, 2.24]) { ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(Math.cos(a) * 9, -9 - Math.sin(a) * 5); ctx.stroke(); }
      ctx.restore();
    }
    if (o.flower) sscFlowerClip(ctx, -17, -33, 4.6, o.flower, '#ffd23f');
    ctx.restore();
  }
}

function sscFisher(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'boots', p); sscLegCover(ctx, frames.fr, 'boots', p); }
    ctx.save();
    sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
      if (o.striped) sscHLines(ctx, o.striped, -26, 10, 9.0, 4.8);
      if (o.vest) {
        ctx.fillStyle = p.vest;
        ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(14, -34); ctx.lineTo(9, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(14, -34); ctx.lineTo(9, 14); ctx.stroke();
        // Карманы рыболовного жилета.
        ctx.fillStyle = p.vest2 || p.shirt; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-22, -20, 13, 11, 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-21, -4, 12, 10, 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(16, -18, 11, 10, 2); ctx.fill(); ctx.stroke();
        sscDot(ctx, 0, -26, 2.2, p.trim || '#ffd23f', edgeC(p), 1);
        // Манжета-сетка на боку?
      }
    });
    if (o.scarf) {
      ctx.fillStyle = o.scarf; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(18, -27); ctx.lineTo(6, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -29); ctx.lineTo(0, -22); ctx.lineTo(-12, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'boots', p); sscLegCover(ctx, frames.fl, 'boots', p); }
    ctx.save();
    if (o.waders) {
      // Штаны-забрала рыбака.
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
        ctx.lineTo(31, 15); ctx.lineTo(11, 16); ctx.lineTo(8, 4);
        ctx.lineTo(5, 16); ctx.lineTo(-33, 15);
        ctx.closePath();
      };
      trace(); ctx.fillStyle = p.waders; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = p.waders2 || 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-30, 8); ctx.lineTo(28, 8); ctx.stroke();
      ctx.restore();
      trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.0; ctx.stroke();
      // Лямки.
      ctx.strokeStyle = p.waders; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-24, -4); ctx.lineTo(-22, 4); ctx.moveTo(18, -4); ctx.lineTo(16, 4); ctx.stroke();
    } else if (o.shorts) {
      sscSkirtBell(ctx, p.shorts, edgeC(p), 17, () => {
        sscDots(ctx, p.shorts2 || 'rgba(255,255,255,0.4)', 6, 141, -32, 28, 0, 14, 2.2);
      });
    }
    if (o.rod !== false) sscFishingRod(ctx, p);
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.hat) sscBucketHat(ctx, p, o);
    else if (o.bobberPin) {
      // Поплавок-заколка у виска (не перекрывает шляпу Эпплджек).
      sscDot(ctx, -15, -37, 4.2, '#ff5b5b', edgeC(p), 1.3);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-19, -37); ctx.lineTo(-11, -37); ctx.stroke();
      sscDot(ctx, -15, -39.6, 1.4, '#ffffff', null);
    }
    if (o.clip) sscStar(ctx, 2, -38, 4.2, 5, -Math.PI / 2, 0.46, o.clip, edgeC(p), 1.1);
    ctx.restore();
  }
}

function sscSurfer(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, o.flippers ? 'flippers' : 'slippers', p); sscLegCover(ctx, frames.fr, o.flippers ? 'flippers' : 'slippers', p); }
    ctx.save();
    sscTorsoBase(ctx, p.top, edgeC(p), () => {
      if (o.wetsuit) {
        ctx.strokeStyle = p.wetsuitZip || '#7de8ff'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(9, 12); ctx.stroke();
        ctx.fillStyle = p.wetsuitStripe || '#ffd23f';
        ctx.beginPath(); ctx.moveTo(-36, -16); ctx.lineTo(36, -22); ctx.lineTo(36, -16); ctx.lineTo(-36, -10); ctx.closePath(); ctx.fill();
      } else if (o.stripes) sscHLines(ctx, o.stripes, -26, 10, 9.5, 5.2);
      else sscDots(ctx, p.top2 || 'rgba(255,255,255,0.55)', 8, 151, -28, 24, -26, 8, 2.6);
    });
    if (o.flower) sscHibiscus(ctx, 12, -15, 5.2, o.flower);
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, o.flippers ? 'flippers' : 'slippers', p); sscLegCover(ctx, frames.fl, o.flippers ? 'flippers' : 'slippers', p); }
    ctx.save();
    // Доска слева.
    if (o.board !== false) sscSurfboard(ctx, p, o);
    // Плавочные шорты.
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
      ctx.lineTo(31, 15); ctx.quadraticCurveTo(18, 18, 10, 14); ctx.quadraticCurveTo(4, 10, 0, 4);
      ctx.quadraticCurveTo(-4, 10, -12, 15); ctx.quadraticCurveTo(-26, 18, -36, 13);
      ctx.closePath();
    };
    trace(); ctx.fillStyle = p.shorts; ctx.fill();
    ctx.save(); ctx.clip();
    if (o.shortsStripes) sscHLines(ctx, o.shortsStripes, 0, 14, 5.0, 3.0);
    else if (o.wave) {
      ctx.strokeStyle = o.wave; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (const yy of [2, 9]) { ctx.beginPath(); ctx.moveTo(-36, yy); for (let x = -36; x < 34; x += 12) ctx.quadraticCurveTo(x + 6, yy - 4, x + 12, yy); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath(); ctx.ellipse(-14, 2, 16, 4.2, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.0; ctx.stroke();
    // Завязка-шнурок.
    ctx.strokeStyle = p.trim || '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-2, 3, 2, 6); ctx.moveTo(0, -2); ctx.quadraticCurveTo(4, 2, 6, 5); ctx.stroke();
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.shades) {
      // Очки на лбу (глаза открыты).
      ctx.fillStyle = p.lens || '#2b3150'; ctx.strokeStyle = p.glasses || '#ffd23f'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.roundRect(-22, -41, 12, 8, 3.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-8, -41, 12, 8, 3.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -38); ctx.lineTo(-8, -39.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-19, -39.4); ctx.lineTo(-15, -37.6); ctx.moveTo(-5, -39.4); ctx.lineTo(-1, -37.6); ctx.stroke();
    }
    if (o.flower) sscHibiscus(ctx, -15, -36, 5.0, o.flower);
    if (o.band) {
      ctx.fillStyle = o.band; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-21, -35); ctx.quadraticCurveTo(-6, -44, 8, -36); ctx.lineTo(6, -31); ctx.quadraticCurveTo(-6, -39, -19, -31); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

function sscStarfishOutfit(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  const stars = (ctx, n, seed, x0, x1, y0, y1, r) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * sscHash(seed + i * 2.3);
      const y = y0 + (y1 - y0) * sscHash(seed + i * 4.7 + 3);
      sscStar(ctx, x, y, r * (0.7 + sscHash(seed + i) * 0.5), 5, -Math.PI / 2 + sscHash(seed + i * 1.7), 0.48, p.star2 || '#ffd23f', null);
    }
  };
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'hoofstar', p); sscLegCover(ctx, frames.fr, 'hoofstar', p); }
    ctx.save();
    sscTorsoBase(ctx, p.top, edgeC(p), () => {
      stars(ctx, 7, 161, -28, 24, -28, 9, 3.6);
    });
    // Звезда-брошь.
    sscStar(ctx, 12, -14, 6.4, 5, -Math.PI / 2, 0.5, p.star || '#ff8a3d', edgeC(p), 1.4);
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'hoofstar', p); sscLegCover(ctx, frames.fl, 'hoofstar', p); }
    ctx.save();
    if (o.coral) {
      // Коралловая юбка с волнистым краем.
      const hem = 29;
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(-34, -3); ctx.lineTo(29, -3);
        ctx.quadraticCurveTo(40, 10, 37, hem - 10);
        for (let i = 0; i < 6; i++) {
          const xa = 37 - (72 / 6) * i, xb = 37 - (72 / 6) * (i + 1);
          ctx.quadraticCurveTo((xa + xb) / 2, hem + 7 + (i % 2 ? 3 : 0), xb, hem - 5 + (i % 2 ? 2 : 0));
        }
        ctx.quadraticCurveTo(-45, 10, -34, -3);
        ctx.closePath();
      };
      trace(); ctx.fillStyle = p.coral; ctx.fill();
      ctx.save(); ctx.clip();
      sscDots(ctx, p.coral2 || 'rgba(255,255,255,0.5)', 9, 165, -34, 34, 0, hem, 2.6);
      sscFLines(ctx, p.coral2 || 'rgba(255,255,255,0.35)', -34, 36, 6, -4, hem + 6, 1.6);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-14, 3, 17, 4.6, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      trace(); ctx.strokeStyle = edgeC(p); ctx.lineWidth = 2.1; ctx.stroke();
      // Пузырьки.
      for (const [bx, by, br] of [[-36, 24, 3.0], [34, 22, 2.6], [30, 30, 1.8]]) sscDot(ctx, bx, by, br, '#dff8ff', edgeC(p), 1.1);
    } else {
      sscSkirtBell(ctx, p.top, edgeC(p), 22, () => {
        stars(ctx, 7, 166, -34, 32, 0, 20, 3.0);
      });
      ctx.fillStyle = p.trim || '#ffd23f'; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(-34, -6, 63, 6.0, 3); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.crown === 'single') {
      sscStarfish(ctx, -9, -41, 10.5, p.star || '#ff8a3d', edgeC(p), -Math.PI / 2 + 0.12);
    } else if (o.crown === 'crown') {
      sscStar(ctx, -19, -35, 4.4, 5, -Math.PI / 2, 0.5, p.star || '#ff8a3d', edgeC(p), 1.2);
      sscStar(ctx, -9, -41, 6.0, 5, -Math.PI / 2, 0.5, p.star2 || '#ffd23f', edgeC(p), 1.3);
      sscStar(ctx, 2, -39, 5.0, 5, -Math.PI / 2, 0.5, p.star || '#ff8a3d', edgeC(p), 1.2);
      sscStar(ctx, 10, -34, 3.8, 5, -Math.PI / 2, 0.5, p.star2 || '#ffd23f', edgeC(p), 1.1);
    } else if (o.crown === 'clip') {
      sscStarfish(ctx, -14, -33, 6.2, p.star || '#ff8a3d', edgeC(p), -0.5);
    }
    ctx.restore();
  }
}

function sscPirate(ctx, layer, el, o) {
  const p = o.pal;
  const frames = sscLegFrames(o.pony);
  if (layer === 'body') {
    if (frames) { sscLegCover(ctx, frames.br, 'boots', p); sscLegCover(ctx, frames.fr, 'boots', p); }
    ctx.save();
    sscTorsoBase(ctx, p.shirt, edgeC(p), () => {
      if (o.striped) sscHLines(ctx, o.striped, -26, 10, 9.0, 4.8);
      // Жилет.
      ctx.fillStyle = p.vest;
      ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-4, -34); ctx.lineTo(-1, 14); ctx.lineTo(-36, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, -34); ctx.lineTo(14, -34); ctx.lineTo(9, 14); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-1, 14); ctx.moveTo(14, -34); ctx.lineTo(9, 14); ctx.stroke();
      ctx.strokeStyle = p.trim || '#ffd23f'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-3, -33); ctx.lineTo(0, 13); ctx.moveTo(13, -33); ctx.lineTo(8, 13); ctx.stroke();
      for (let i = 0; i < 3; i++) sscDot(ctx, 6.6 - i * 0.4, -22 + i * 10, 2.3, p.trim || '#ffd23f', edgeC(p), 1);
      // Пояс-кушак наискось.
      if (o.sash) {
        ctx.fillStyle = p.sash; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-36, -16); ctx.lineTo(36, -27); ctx.lineTo(36, -19); ctx.lineTo(-36, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    });
    ctx.restore();
  } else if (layer === 'skirt') {
    if (frames) { sscLegCover(ctx, frames.bl, 'boots', p); sscLegCover(ctx, frames.fl, 'boots', p); }
    ctx.save();
    if (o.coat) {
      sscSkirtBell(ctx, p.coat, edgeC(p), 28, () => {
        ctx.strokeStyle = p.trim || '#ffd23f'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-42, 24); ctx.quadraticCurveTo(0, 32, 40, 24); ctx.stroke();
        ctx.fillStyle = p.coat2 || 'rgba(0,0,0,0.16)';
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(14, 32); ctx.lineTo(-16, 32); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 3; i++) sscDot(ctx, 18, 4 + i * 8, 2.4, p.trim || '#ffd23f', edgeC(p), 1);
      });
    } else if (o.sashTail) {
      ctx.fillStyle = o.sashTail; ctx.strokeStyle = edgeC(p); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.quadraticCurveTo(34, 8, 34, 24); ctx.lineTo(27, 23); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, 2); ctx.quadraticCurveTo(42, 5, 44, 17); ctx.lineTo(37, 16); ctx.lineTo(30, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (o.shorts) {
      sscSkirtBell(ctx, p.shorts, edgeC(p), 17, () => sscDots(ctx, p.shorts2 || 'rgba(255,255,255,0.35)', 6, 171, -32, 28, 0, 14, 2.2));
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    if (o.hat === 'tricorne') sscPirateHat(ctx, p, o);
    else if (o.hat === 'bandana') sscBandana(ctx, p, o);
    if (o.heartPin) sscHeart(ctx, -14, -34, 4.0, p.emblem || '#ff5b8a', edgeC(p), 1.2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Спайк (отдельный силуэт: голова −110..−52, туловище −58..−8, хвост x −45..8)
// ---------------------------------------------------------------------------

/** Общий контур туловища Спайка (как в хэллоуинских костюмах). */
function sscSpikeBodyPath(ctx, wob) {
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
}

/** Ушки/усики/шапочки над головой Спайка (лицо и гребень не перекрываем). */
function sscSpikeHeadGear(ctx, v) {
  if (v === 1) {
    // Усики пчёлки.
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -111); ctx.quadraticCurveTo(-27, -120, -23, -127); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -112); ctx.quadraticCurveTo(-2, -121, -7, -129); ctx.stroke();
    sscDot(ctx, -23, -128, 3.4, '#ffd23f', '#3a2a1a', 1.1);
    sscDot(ctx, -7, -130, 3.4, '#ffd23f', '#3a2a1a', 1.1);
  } else if (v === 2) {
    // Заячьи ушки.
    for (const [bx, rot, w] of [[-22, -0.24, 5.4], [-9, 0.12, 5.2]]) {
      ctx.save();
      ctx.translate(bx, -108); ctx.rotate(rot);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#6a5a7a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -w * 1.6, w, w * 1.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb3d1';
      ctx.beginPath(); ctx.ellipse(0, -w * 1.5, w * 0.48, w * 1.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (v === 3) {
    // Панама рыбака (низкая, сдвинута назад).
    ctx.save();
    ctx.translate(-12, -108); ctx.rotate(-0.04);
    ctx.fillStyle = '#e8d49a'; ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 5.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-13, -12, -7, -14); ctx.quadraticCurveTo(0, -16, 7, -14); ctx.quadraticCurveTo(13, -12, 13, 0); ctx.closePath();
    ctx.fillStyle = '#e8d49a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3f8fbf';
    ctx.beginPath(); ctx.roundRect(-13, -4.4, 26, 4.8, 2.2); ctx.fill();
    ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore();
  } else {
    // Шарик мороженого с вишенкой.
    ctx.save();
    ctx.translate(-14, -116); ctx.rotate(0.05);
    const scoop = () => {
      ctx.beginPath();
      ctx.moveTo(-12, 4); ctx.quadraticCurveTo(-14, -9, -3, -11); ctx.quadraticCurveTo(10, -12, 13, -2);
      ctx.quadraticCurveTo(15, 5, 8, 5.6); ctx.quadraticCurveTo(6, 1, 2, 4.6); ctx.quadraticCurveTo(-2, 9, -6, 3.6);
      ctx.quadraticCurveTo(-9, 7, -12, 4); ctx.closePath();
    };
    scoop(); ctx.fillStyle = '#ffb3c8'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    for (const [sx, sy, sa] of [[-7, -4, 0.5], [0, -6, -0.4], [7, -1, 0.9], [-2, 1, -0.2]]) {
      ctx.beginPath(); ctx.moveTo(sx - 2, sy - 1); ctx.lineTo(sx + 2, sy + 1); ctx.stroke();
    }
    ctx.restore();
    scoop(); ctx.strokeStyle = '#3a2a3a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#3a8f3a'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-1, -10); ctx.quadraticCurveTo(4, -17, 9, -17); ctx.stroke();
    sscDot(ctx, -2, -12, 4.0, '#ff3b5c', '#3a2a3a', 1.4);
    sscDot(ctx, -3.2, -13.2, 1.1, '#ffffff', null);
    ctx.restore();
  }
}

export function drawSpikeSpringSummerCostume(ctx, elapsed, opts) {
  if (!opts || opts.set !== 'spikeSpringSummer') return;
  const v = opts.variant || 1;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const wob = Math.sin(elapsed * 1.6) * 2;
  if (v === 1) {
    // Пчёлка-дракончик: жёлто-чёрная туника, усики, полосатые манжеты, капля мёда.
    sscSpikeBodyPath(ctx, wob);
    ctx.fillStyle = '#ffd23f'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = '#2a1b33'; ctx.lineWidth = 5.6;
    for (let i = 0; i < 5; i++) {
      const yy = -50 + i * 8.4;
      ctx.beginPath(); ctx.moveTo(-14, yy + 2); ctx.quadraticCurveTo(8, yy - 3, 30, yy + 1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-7, -46, 5, 3, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    sscSpikeBodyPath(ctx, wob);
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.stroke();
    // Воротничок и мёд.
    for (const [bx, by, br] of [[-4, -53, 4.6], [5, -55, 4.8], [14, -53, 4.4]]) sscDot(ctx, bx, by + wob * 0.1, br, '#fff2b8', '#3a2a1a', 1.3);
    ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(16, -38); ctx.bezierCurveTo(22, -31, 20, -25, 16, -25); ctx.bezierCurveTo(12, -25, 10, -31, 16, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Полосатые манжеты на лапках.
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(23, -7); ctx.stroke();
    ctx.strokeStyle = '#2a1b33'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(14, -9.4); ctx.lineTo(16, -6.4); ctx.moveTo(19, -8.4); ctx.lineTo(21, -5.4); ctx.stroke();
  } else if (v === 2) {
    // Зайчик-дракончик: белая туника с брюшком, ушки, пушистый хвостик, лапки.
    sscSpikeBodyPath(ctx, wob);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath(); ctx.ellipse(8, -33, 10, 12, 0.1, 0, Math.PI * 2); ctx.fill();
    sscDots(ctx, '#ffd0e4', 4, 181, -10, 22, -50, -18, 2.4);
    ctx.restore();
    sscSpikeBodyPath(ctx, wob);
    ctx.strokeStyle = '#6a5a7a'; ctx.lineWidth = 2; ctx.stroke();
    // Шейный бантик.
    sscBow(ctx, 12, -50, 0.8, '#ff7ad9', '#6a5a7a', '#ffd23f');
    // Пушистый хвостик.
    sscDot(ctx, -36, -25, 5.4, '#ffffff', '#6a5a7a', 1.5);
    sscDot(ctx, -31, -28, 5.0, '#ffffff', '#6a5a7a', 1.5);
    sscDot(ctx, -32, -22, 5.0, '#ffffff', '#6a5a7a', 1.5);
    // Лапки-манжеты.
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(23, -7); ctx.stroke();
    ctx.strokeStyle = '#6a5a7a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(12, -13); ctx.lineTo(23, -10); ctx.moveTo(12, -7); ctx.lineTo(23, -4); ctx.stroke();
  } else if (v === 3) {
    // Рыбак-дракончик: полосатая тельняшка, жилет с карманами, панама, удочка.
    sscSpikeBodyPath(ctx, wob);
    ctx.fillStyle = '#f2f6ff'; ctx.fill();
    ctx.save(); ctx.clip();
    sscHLines(ctx, '#3f7fbf', -58, -10, 9.0, 4.6);
    ctx.fillStyle = '#5a7a4a';
    ctx.beginPath(); ctx.moveTo(-18, -62); ctx.lineTo(2, -62); ctx.lineTo(5, -12); ctx.lineTo(-18, -12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(40, -62); ctx.lineTo(22, -62); ctx.lineTo(18, -12); ctx.lineTo(40, -12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a5a2a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(5, -12); ctx.moveTo(22, -62); ctx.lineTo(18, -12); ctx.stroke();
    ctx.fillStyle = '#8aa87a'; ctx.strokeStyle = '#3a5a2a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(8, -40, 9, 8, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(22, -38, 8, 8, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    sscSpikeBodyPath(ctx, wob);
    ctx.strokeStyle = '#3a4a2a'; ctx.lineWidth = 2; ctx.stroke();
    // Удочка.
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(22, -18); ctx.lineTo(56, -54); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(56, -54); ctx.quadraticCurveTo(62, -42, 60, -24); ctx.stroke();
    sscDot(ctx, 60, -22, 3.2, '#ff5b5b', '#3a2a2a', 1.2);
    sscDot(ctx, 60, -24.4, 1.3, '#ffffff', null);
    // Манжеты лапок.
    ctx.strokeStyle = '#5a7a4a'; ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(23, -7); ctx.stroke();
  } else {
    // Мороженое-дракончик: стаканчик с вафельной сеткой, шарик с вишенкой, рожок в лапке.
    sscSpikeBodyPath(ctx, wob);
    ctx.fillStyle = '#fff2e2'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#ff9ac4';
    for (let i = 0; i < 5; i++) ctx.fillRect(-16 + i * 10, -62, 4.6, 54);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(-18, -55 + i * 6.4); ctx.lineTo(32, -47 + i * 6.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, -55 + i * 6.4); ctx.lineTo(-18, -47 + i * 6.4); ctx.stroke();
    }
    // Потёкший шарик сверху.
    ctx.fillStyle = '#ffb3c8';
    ctx.beginPath(); ctx.moveTo(-18, -62); ctx.lineTo(30, -62); ctx.lineTo(30, -53); ctx.quadraticCurveTo(22, -47, 16, -52); ctx.quadraticCurveTo(10, -45, 4, -51); ctx.quadraticCurveTo(-4, -45, -10, -52); ctx.quadraticCurveTo(-15, -49, -18, -55); ctx.closePath(); ctx.fill();
    ctx.restore();
    sscSpikeBodyPath(ctx, wob);
    ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 2; ctx.stroke();
    // Рожок с шариком у лапки.
    ctx.save();
    ctx.translate(26, -14); ctx.rotate(-0.1);
    ctx.fillStyle = '#e8b86a'; ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-5.5, -1); ctx.lineTo(0, 16); ctx.lineTo(5.5, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
    sscDot(ctx, 0, -3, 6.2, '#ffb3c8', '#5a3a2a', 1.4);
    sscDot(ctx, -2, -5, 1.4, '#ffffff', null);
    ctx.restore();
  }
  sscSpikeHeadGear(ctx, v);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// КОНФИГИ ОБЩИХ ОБРАЗОВ: ВЕСНА (2–3 варианта на образ; g: 'm' | 'f' | 'a')
// ---------------------------------------------------------------------------

const SSC_SPRING_COMMON = {
  fairy: {
    label: 'Цветочная фея',
    variants: [
      { v: 1, g: 'f', label: 'Венок и юбка-лепестки', build: sscFairy, o: { fem: true, crown: 'flowers', legKind: 'sandals', pal: { dress: '#ffd0e4', dress2: '#ff9ac4', skirt: '#ffb3d6', skirt2: '#ff7ab8', trim: '#ffd23f', accent: '#ff8ab8', flower2: '#ffe86b', collar: '#fff0f6', sandal: '#7ad46a', strap: '#3fa35a', outline: '#5a2a44' } } },
      { v: 2, g: 'f', label: 'Лепестки на лапках', build: sscFairy, o: { fem: true, crown: 'single', noSkirt: true, legKind: 'flowercuffs', pal: { dress: '#d8f0c8', dress2: '#9fd68a', skirt: '#c8e8b8', skirt2: '#8fc87a', trim: '#ffd23f', accent: '#ff8ab8', flower: '#ff8ab8', flower2: '#ffffff', cuff: '#4fbf6a', collar: '#f4ffe8', outline: '#2f5a2a' } } },
      { v: 3, g: 'f', label: 'Фея-ромашка', build: sscFairy, o: { fem: true, crown: 'daisies', hem: 33, legKind: 'sandals', pal: { dress: '#fff8e0', dress2: '#ffe86b', skirt: '#fff2c0', skirt2: '#ffd23f', trim: '#ffd23f', accent: '#ffffff', flower2: '#ffffff', collar: '#ffffff', sandal: '#7ad46a', strap: '#3fa35a', outline: '#5a4a1a' } } },
    ],
  },
  gardener: {
    label: 'Садовник',
    variants: [
      { v: 1, g: 'm', label: 'Фартук и лейка', build: sscGardener, o: { apron: true, apronSkirt: true, pal: { shirt: '#cfe6f7', apron: '#f2a25c', apron2: '#ffe0b8', boot: '#6a4a2a', boot2: '#ffd23f', bootSole: '#3a2a1a', cap: '#f2a25c', trim: '#ffd23f', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ff8ab8', can: '#5bc8f5', can2: '#ffd23f', outline: '#3a2a1a' } } },
      { v: 2, g: 'a', label: 'Жилет и сапожки-цветы', build: sscGardener, o: { vest: true, flowerBoots: true, pal: { shirt: '#fff2d8', vest: '#6f9a5a', vest2: '#8fba7a', boot: '#8a6a3a', boot2: '#ff8ab8', bootSole: '#3a2a1a', flower: '#ff8ab8', trim: '#ffd23f', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ff8ab8', can: '#ffd23f', can2: '#4fbf6a', outline: '#3a2a1a' } } },
      { v: 3, g: 'f', label: 'Фартук-юбочка и кепка', build: sscGardener, o: { fem: true, apron: true, apronSkirt: true, cap: true, pal: { shirt: '#ffe0ee', apron: '#ffffff', apron2: '#ffd0e4', boot: '#e05a90', boot2: '#ffffff', bootSole: '#5a1a3a', cap: '#ff8ab8', trim: '#ffd23f', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ffd23f', can: '#7ad46a', can2: '#ffd23f', outline: '#5a1a3a' } } },
    ],
  },
  butterfly: {
    label: 'Бабочка',
    variants: [
      { v: 1, g: 'f', label: 'Юбка-крылышки и усики', build: sscButterfly, o: { fem: true, antennaCurl: true, bow: '#ff7ad9', pal: { dress: '#ffd76b', dress2: '#ffb04a', skirt: '#ffb04a', skirt2: '#ff8a3d', wingSpot: '#fff2b8', trim: '#ffd23f', antenna: '#3a2a4a', antennaA: '#ff7ad9', antennaB: '#ffd23f', flower: '#ff7ad9', flower2: '#ffffff', cuff: '#4fbf6a', collar: '#ffe9a8', outline: '#3a2030' } } },
      { v: 2, g: 'a', label: 'Усики и жилет', build: sscButterfly, o: { vest: true, clip: '#ff7a5a', clip2: '#ffd23f', pal: { shirt: '#ffe9b8', vest: '#ff7a5a', vest2: '#ff9a7a', dress: '#ffb04a', dress2: '#ff8a3d', wingSpot: '#ffe86b', trim: '#ffd23f', fur: '#ffb04a', fur2: '#c97a2a', pad: '#ff8ac0', antenna: '#3a2a4a', antennaA: '#ffd23f', antennaB: '#ff7ad9', outline: '#3a2030' } } },
    ],
  },
  bunny: {
    label: 'Зайчик',
    variants: [
      { v: 1, g: 'a', label: 'Ушки и пушистый хвостик', build: sscBunny, o: { pal: { fur: '#fff6f0', fur2: '#d8c8c0', earIn: '#ffb3d1', pad: '#ffb3d1', belly: '#ffffff', tail: '#ffffff', trim: '#ffd23f', outline: '#4a3a44' } } },
      { v: 2, g: 'f', label: 'Зайка с бантом', build: sscBunny, o: { fem: true, bib: true, bow: '#ff7ad9', flower: '#ffe86b', pal: { fur: '#ffe6f0', fur2: '#d8a8c0', earIn: '#ff9ac4', pad: '#ff9ac4', belly: '#ffffff', bib: '#ffffff', tail: '#ffffff', trim: '#ffd23f', outline: '#5a2a44' } } },
      { v: 3, g: 'm', label: 'Зайчик в жилете', build: sscBunny, o: { vest: true, carrot: true, pal: { fur: '#e8e4ff', fur2: '#b8b0d8', earIn: '#ffb3d1', pad: '#ffb3d1', belly: '#ffffff', tail: '#ffffff', vest: '#6a8ad6', trim: '#ffd23f', outline: '#3a305a' } } },
    ],
  },
  bee: {
    label: 'Пчёлка',
    variants: [
      { v: 1, g: 'f', label: 'Полосатая пчёлка', build: sscBee, o: { fem: true, bow: '#ff7ad9', pal: { stripeA: '#ffd23f', stripeB: '#2a1b33', collar: '#fff2b8', honey: '#ffb02e', trim: '#ffd23f', antenna: '#2a1b33', antennaA: '#ffd23f', antennaB: '#ffd23f', outline: '#2a1b33' } } },
      { v: 2, g: 'a', label: 'Пчёлка в жилете с цветком', build: sscBee, o: { vest: true, flower: '#ff8ab8', pal: { stripeA: '#ffc82e', stripeB: '#3a2a4a', collar: '#fff2b8', honey: '#ffb02e', trim: '#ffd23f', antenna: '#3a2a4a', antennaA: '#ffd23f', antennaB: '#ff8ab8', outline: '#2a1b33' } } },
    ],
  },
  raincoat: {
    label: 'Дождевик с лейкой',
    variants: [
      { v: 1, g: 'a', label: 'Жёлтый дождевик и лейка', build: sscRaincoat, o: { pattern: 'dots', pal: { coat: '#ffd23f', coat2: '#e0a800', button: '#ffffff', pattern: 'rgba(255,255,255,0.8)', boot: '#ffd23f', boot2: '#ffffff', bootSole: '#8a6a00', can: '#5bc8f5', can2: '#ff8a2e', hat: '#ffd23f', hatBand: '#ffffff', outline: '#3a2a1a' } } },
      { v: 2, g: 'f', label: 'Дождевик в горошек', build: sscRaincoat, o: { fem: true, pattern: 'dots', pal: { coat: '#ff8ab8', coat2: '#e05a90', button: '#ffffff', pattern: '#ffffff', boot: '#ff8ab8', boot2: '#ffffff', bootSole: '#6a1a3a', can: '#ffd23f', can2: '#ff8ab8', hat: '#ff8ab8', hatBand: '#ffffff', outline: '#5a1a3a' } } },
      { v: 3, g: 'm', label: 'Синий плащ и кепка', build: sscRaincoat, o: { pattern: 'stripes', cap: true, pal: { coat: '#5ba8e8', coat2: '#2f6fb0', button: '#ffffff', pattern: '#cfe8ff', boot: '#2f6fb0', boot2: '#cfe8ff', bootSole: '#123a5a', can: '#ffd23f', can2: '#5ba8e8', hat: '#4f97da', hatBand: '#ffffff', outline: '#123a5a' } } },
    ],
  },
  kitten: {
    label: 'Цветочный котёнок',
    variants: [
      { v: 1, g: 'a', label: 'Ушки и цветок', build: sscKitten, o: { brooch: true, flower: '#ff5b8a', pal: { fur: '#ffb347', fur2: '#c97a2a', earIn: '#ff8ac0', pad: '#ff8ac0', bib: '#ffffff', collar: '#ff5b8a', bell: '#ffd23f', tail: '#ffb347', accent: '#ff8ab8', outline: '#4a2a10' } } },
      { v: 2, g: 'f', label: 'Цветочный котёнок с бантом', build: sscKitten, o: { fem: true, flower: '#ffd23f', crown: true, bow: '#ff7ad9', skirt: true, pal: { fur: '#fff0f6', fur2: '#d8b8c8', earIn: '#ff9ac4', pad: '#ff9ac4', bib: '#ffffff', spot: '#ffe0ee', collar: '#ff7ad9', bell: '#ffd23f', tail: '#fff0f6', skirt: '#ffb3d6', skirt2: 'rgba(255,255,255,0.7)', accent: '#ffd23f', outline: '#5a2a44' } } },
      { v: 3, g: 'm', label: 'Полосатый котёнок', build: sscKitten, o: { flower: '#ffe86b', pal: { fur: '#8a8aa8', fur2: '#5a5a78', earIn: '#ffb3d1', pad: '#ffb3d1', bib: '#ffffff', spot: 'rgba(255,255,255,0.4)', collar: '#32c8ff', bell: '#ffd23f', tail: '#8a8aa8', accent: '#ffe86b', outline: '#2a2a44' } } },
    ],
  },
  gnome: {
    label: 'Садовый гномик',
    variants: [
      { v: 1, g: 'm', label: 'Красный колпак и бородка', build: sscGnome, o: { beard: true, pal: { tunic: '#5a8ad6', tunic2: 'rgba(0,0,0,0.15)', belt: '#5a3a24', buckle: '#ffd23f', hat: '#e04a4a', hatBand: '#ffd23f', beard: '#ffffff', boot: '#5a3a24', boot2: '#ffd23f', bootSole: '#2a1a10', outline: '#3a2a2a' } } },
      { v: 2, g: 'f', label: 'Гномик-цветочек', build: sscGnome, o: { fem: true, apron: true, hatFlower: '#ffe86b', pal: { tunic: '#ffb3d6', tunic2: 'rgba(255,255,255,0.3)', apron: '#fff0f6', belt: '#e05a90', buckle: '#ffd23f', hat: '#ff7ab8', hatBand: '#ffffff', accent: '#ffd23f', boot: '#e05a90', boot2: '#ffffff', bootSole: '#6a1a3a', outline: '#5a1a3a' } } },
      { v: 3, g: 'a', label: 'Лесной гномик в загнутом колпаке', build: sscGnome, o: { beard: true, hatBent: true, hatTilt: 0.08, pal: { tunic: '#6aa84a', tunic2: 'rgba(0,0,0,0.16)', belt: '#5a3a24', buckle: '#ffd23f', hat: '#3f8f5a', hatBand: '#ffd23f', beard: '#f2f2e0', boot: '#5a3a24', boot2: '#ffd23f', bootSole: '#2a1a10', outline: '#223a1a' } } },
    ],
  },
};

// ---------------------------------------------------------------------------
// КОНФИГИ ОБЩИХ ОБРАЗОВ: ЛЕТО (2–3 варианта на образ; g: 'm' | 'f' | 'a')
// ---------------------------------------------------------------------------

const SSC_SUMMER_COMMON = {
  ring: {
    label: 'Пляжный круг (надувной)',
    variants: [
      { v: 1, g: 'a', label: 'Круг и шлёпанцы', build: sscBeachRing, o: { topStripes: '#ffffff', legKind: 'slippers', pal: { top: '#ffd76b', top2: '#ffffff', ringA: '#ff5b5b', ringB: '#ffffff', valve: '#ffd23f', flipSole: '#ffd23f', flipStrap: '#ff5b8a', outline: '#3a2030' } } },
      { v: 2, g: 'a', label: 'Круг и брызги', build: sscBeachRing, o: { legKind: 'splash', pal: { top: '#5bc8f5', top2: '#ffffff', ringA: '#3fa8e8', ringB: '#ffffff', valve: '#ffd23f', water: '#63d6ff', water2: '#ffffff', outline: '#123a5a' } } },
      { v: 3, g: 'f', label: 'Круг-арбузик', build: sscBeachRing, o: { fem: true, legKind: 'slippers', pal: { top: '#fff2e0', top2: '#ff8a9a', ringA: '#ff6b7a', ringB: '#3fae4a', ringStripes: ['#ffffff', '#3fae4a', '#ff6b7a', '#3fae4a', '#ffffff'], valve: '#2a1b33', flipSole: '#3fae4a', flipStrap: '#ff6b7a', outline: '#3a1a20' } } },
    ],
  },
  sunhat: {
    label: 'Солнечная шляпа + очки',
    variants: [
      { v: 1, g: 'a', label: 'Шляпа и очки', build: sscSunny, o: { legKind: 'slippers', shades: true, pal: { hat: '#ffe9a8', hatBand: '#ff6b9a', hatFlower: '#ff8ab8', lens: '#2b3150', glasses: '#ff6b9a', flipSole: '#ffd23f', flipStrap: '#7ad46a', outline: '#5a4a2a' } } },
      { v: 2, g: 'f', label: 'Шляпа, очки и сарафан', build: sscSunny, o: { fem: true, sundress: true, dressDots: 'rgba(255,255,255,0.75)', legKind: 'slippers', shades: true, pal: { hat: '#ffe9a8', hatBand: '#ff8ab8', hatBow: '#ff7ad9', lens: '#2b3150', glasses: '#ffd23f', dress: '#ff8ab8', dress2: '#ff6b9a', trim: '#ffffff', ribbon: '#ffd23f', flipSole: '#ffffff', flipStrap: '#ff8ab8', outline: '#5a2a44' } } },
      { v: 3, g: 'm', label: 'Соломенная шляпа и рубашка', build: sscSunny, o: { shirt: true, shirtDots: 'rgba(255,255,255,0.6)', legKind: 'slippers', shades: true, pal: { hat: '#f2d98a', hatBand: '#3f8fbf', lens: '#2b3150', glasses: '#3f8fbf', shirt: '#5ba8e8', button: '#ffffff', flipSole: '#3f8fbf', flipStrap: '#ffffff', outline: '#1a3a5a' } } },
    ],
  },
  icecream: {
    label: 'Мороженое-стаканчик',
    variants: [
      { v: 1, g: 'a', label: 'Стаканчик с пломбиром', build: sscIceCream, o: { cup: 'stripes', coneProp: true, pal: { cup: '#fff6ea', cupB: '#ff8ab8', cupRim: '#ffffff', scoop: '#fff2d8', cherry: '#ff3b5c', wafer: '#e8b86a', wafer2: '#c98f3a', sprinkle: '#ff8ab8', outline: '#5a3a2a' } } },
      { v: 2, g: 'f', label: 'Мороженое с посыпкой и бантом', build: sscIceCream, o: { fem: true, cup: 'dots', sprinkles: true, wafer: true, bow: '#ff7ad9', coneProp: true, pal: { cup: '#fff6ea', cupB: '#ff8ab8', cupRim: '#ffffff', scoop: '#ffb3c8', cherry: '#ff3b5c', wafer: '#e8b86a', wafer2: '#c98f3a', sprinkle: '#ffffff', bow: '#ff7ad9', outline: '#5a2a3a' } } },
      { v: 3, g: 'a', label: 'Шоколадное мороженое', build: sscIceCream, o: { cup: 'stripes', love: '#ff4f8a', wafer: true, pal: { cup: '#ffe9c8', cupB: '#ffb04a', cupRim: '#ffffff', scoop: '#8a5a3a', cherry: '#ff3b5c', wafer: '#e8b86a', wafer2: '#c98f3a', sprinkle: '#ffffff', love: '#ff4f8a', outline: '#3a2a1a' } } },
    ],
  },
  fruit: {
    label: 'Фруктовый (арбуз / лимон)',
    variants: [
      { v: 1, g: 'a', label: 'Арбузная долька', build: sscFruit, o: { fruit: 'melon', leavesSkirt: true, head: 'slice', pal: { flesh: '#ff5b6b', seed: '#2a1b33', rind: '#3fae4a', rind2: '#eafff0', sandal: '#7ad46a', strap: '#2f8a3a', trim: '#ffd23f', outline: '#3a1a20' } } },
      { v: 2, g: 'f', label: 'Лимонная юбочка', build: sscFruit, o: { fem: true, fruit: 'lemon', head: 'wedge', flower: '#ffffff', pal: { yellow: '#ffe23f', yellow2: '#ffd000', pith: '#fff8d0', flipSole: '#ffe23f', flipStrap: '#ffb000', trim: '#ffffff', leaf: '#4fbf6a', outline: '#5a4a1a' } } },
      { v: 3, g: 'm', label: 'Лимонный жилет и шапочка-долька', build: sscFruit, o: { fruit: 'lemon', vest: true, vest: '#ffd000', head: 'lemonCap', pal: { yellow: '#ffe23f', yellow2: '#ffd000', pith: '#fff8d0', flipSole: '#ffd000', flipStrap: '#ff8a3d', trim: '#ffffff', leaf: '#4fbf6a', outline: '#5a4a1a' } } },
    ],
  },
  fisher: {
    label: 'Рыбак',
    variants: [
      { v: 1, g: 'm', label: 'Рыбак с удочкой', build: sscFisher, o: { vest: true, hat: true, rod: true, pal: { shirt: '#f2f6ff', vest: '#5a7a4a', vest2: '#7a9a6a', trim: '#ffd23f', boot: '#3a5a3a', boot2: '#ffd23f', bootSole: '#1a2a1a', hat: '#e8d49a', hatBand: '#3f8fbf', rod: '#8a5a2a', outline: '#2a3a2a' } } },
      { v: 2, g: 'f', label: 'Рыбачка в панаме и забралах', build: sscFisher, o: { fem: true, vest: true, hat: true, waders: true, rod: true, pal: { shirt: '#ffd0e4', vest: '#4a8a8a', vest2: '#6aaaaa', trim: '#ffd23f', waders: '#5ba8e8', waders2: '#cfe8ff', boot: '#2f6fb0', boot2: '#ffffff', bootSole: '#123a5a', hat: '#ffe9a8', hatBand: '#ff8ab8', rod: '#8a5a2a', outline: '#2a2a3a' } } },
      { v: 3, g: 'a', label: 'Юнга с удочкой', build: sscFisher, o: { striped: '#3f7fbf', hat: true, rod: true, shorts: true, pal: { shirt: '#f2f6ff', vest: '#5a7a4a', vest2: '#7a9a6a', shorts: '#3f6fbf', shorts2: '#ffffff', trim: '#ffd23f', boot: '#ffffff', boot2: '#3f6fbf', bootSole: '#1a2a4a', hat: '#ffffff', hatBand: '#3f6fbf', rod: '#8a5a2a', outline: '#1a2a4a' } } },
    ],
  },
  surfer: {
    label: 'Сёрфер',
    variants: [
      { v: 1, g: 'a', label: 'Доска и шорты', build: sscSurfer, o: { board: true, wave: '#ffffff', shades: true, pal: { top: '#5bc8f5', top2: '#ffffff', shorts: '#ff8a3d', shorts2: '#ffffff', board: '#ffd23f', board2: '#ff5b8a', flipSole: '#ffd23f', flipStrap: '#ff5b8a', trim: '#ffffff', lens: '#2b3150', glasses: '#ffd23f', outline: '#123a5a' } } },
      { v: 2, g: 'f', label: 'Сёрфер-цветок с ластами', build: sscSurfer, o: { fem: true, board: true, boardStripes: ['#ff5b8a', '#ffd23f', '#5bc8f5'], flippers: true, flower: '#ff5b8a', shades: true, pal: { top: '#ffb3d6', top2: '#ffffff', shorts: '#ff7ab8', shortsStripes: '#ffffff', board: '#e8fbff', board2: '#ff7ab8', flipper: '#7de8ff', flipper2: '#3fa8e8', trim: '#ffffff', lens: '#2b3150', glasses: '#ff7ab8', outline: '#5a2a44' } } },
      { v: 3, g: 'm', label: 'Сёрфер в гидрокостюме', build: sscSurfer, o: { wetsuit: true, board: true, shades: true, pal: { top: '#2a3a5a', wetsuitZip: '#7de8ff', wetsuitStripe: '#ffd23f', shorts: '#1a2a4a', shortsStripes: '#ffd23f', board: '#ffffff', board2: '#3fa8e8', trim: '#7de8ff', flipSole: '#2a3a5a', flipStrap: '#ffd23f', lens: '#1a2a4a', glasses: '#7de8ff', outline: '#101828' } } },
    ],
  },
  starfish: {
    label: 'Морская звезда',
    variants: [
      { v: 1, g: 'a', label: 'Звезда на голове и звёзды-сандалии', build: sscStarfishOutfit, o: { crown: 'single', pal: { top: '#ffd76b', top2: '#ffffff', star: '#ff8a3d', star2: '#ffd23f', strap: '#ff8a3d', trim: '#ff8a3d', outline: '#4a2a1a' } } },
      { v: 2, g: 'f', label: 'Морская звезда с коралловой юбкой', build: sscStarfishOutfit, o: { fem: true, crown: 'crown', coral: true, pal: { top: '#ffb3d6', top2: '#ffffff', star: '#ff7ab8', star2: '#ffd23f', coral: '#ff8a8a', coral2: 'rgba(255,255,255,0.6)', strap: '#ffd23f', trim: '#ffd23f', outline: '#5a2a3a' } } },
      { v: 3, g: 'a', label: 'Звёздный жилет', build: sscStarfishOutfit, o: { crown: 'clip', pal: { top: '#7de8ff', top2: '#ffffff', star: '#ffd23f', star2: '#ff8a3d', strap: '#ff8a3d', trim: '#ffd23f', outline: '#1a3a4a' } } },
    ],
  },
  pirate: {
    label: 'Добрый пират',
    variants: [
      { v: 1, g: 'm', label: 'Добрый пират в треуголе', build: sscPirate, o: { hat: 'tricorne', emblem: 'heart', sash: '#ff5b8a', coat: true, pal: { shirt: '#f2f6ff', vest: '#4a3a6a', trim: '#ffd23f', sash: '#ff5b8a', coat: '#3a2f5a', coat2: 'rgba(0,0,0,0.2)', hat: '#2a2340', hatBand: '#ffd23f', emblem: '#ff5b8a', boot: '#2a2238', boot2: '#ffd23f', bootSole: '#141020', outline: '#1a1424' } } },
      { v: 2, g: 'f', label: 'Пиратка с банданой', build: sscPirate, o: { fem: true, hat: 'bandana', striped: '#ff5b8a', sashTail: '#ffd23f', heartPin: true, pal: { shirt: '#fff0f6', vest: '#8a3a6a', trim: '#ffd23f', sash: '#ffd23f', bandana: '#ff5b8a', bandanaDot: '#ffffff', emblem: '#ffd23f', boot: '#5a2a4a', boot2: '#ffd23f', bootSole: '#2a1024', outline: '#2a1024' } } },
      { v: 3, g: 'a', label: 'Юный пират в бандане', build: sscPirate, o: { hat: 'bandana', striped: '#3f7fbf', sash: '#ff8a3d', shorts: true, pal: { shirt: '#f2f6ff', vest: '#5a7a4a', trim: '#ffd23f', sash: '#ff8a3d', shorts: '#3a4a6a', shorts2: '#ffffff', bandana: '#3f8fbf', bandanaDot: '#ffffff', emblem: '#ffd23f', boot: '#3a4a6a', boot2: '#ffd23f', bootSole: '#1a2238', outline: '#1a2238' } } },
    ],
  },
};

// ---------------------------------------------------------------------------
// ИНДИВИДУАЛЬНЫЕ (8 играбельных × 2 варианта на сезон)
// Ключ: '<id>:<season>:<variant>'. Крылья не перекрашиваются (wingRecolor не задаём).
// ---------------------------------------------------------------------------

const SSC_INDIV = {
  // Twilight
  'twilight:spring:1': { build: sscFairy, o: { crown: 'gems', starBrooch: true, fem: true, stars: true, legKind: 'sandals', pal: { dress: '#4a2fb0', dress2: '#7a5ae0', skirt: '#8a6ae8', skirt2: '#5a3ac0', trim: '#ffd23f', accent: '#b07aff', flower2: '#ffe86b', collar: '#e8dcff', sandal: '#6a4ae0', strap: '#ffd23f', outline: '#1a0b52' } } },
  'twilight:spring:2': { build: sscGardener, o: { fem: true, apron: true, apronSkirt: true, pal: { shirt: '#d8ccff', apron: '#8a6ae8', apron2: '#b8a8ff', boot: '#4a2fb0', boot2: '#ffd23f', bootSole: '#1a0b52', trim: '#ffd23f', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ffd23f', can: '#ffd23f', can2: '#7a5ae0', outline: '#1a0b52' } } },
  'twilight:summer:1': { build: sscSunny, o: { starShirt: true, shirt: true, legKind: 'slippers', shades: true, pal: { hat: '#b8a8ff', hatBand: '#ffd23f', hatFlower: '#ffe86b', shirt: '#6a4ae0', button: '#ffd23f', flipSole: '#8a6ae8', flipStrap: '#ffd23f', lens: '#2b3150', glasses: '#ffd23f', outline: '#1a0b52' } } },
  'twilight:summer:2': { build: sscFruit, o: { fruit: 'lemon', head: 'lemonCap', starDots: true, pal: { yellow: '#c8b8ff', yellow2: '#8a6ae8', pith: '#fff6c8', flipSole: '#8a6ae8', flipStrap: '#ffd23f', trim: '#ffd23f', leaf: '#4fbf6a', outline: '#1a0b52' } } },
  // Pinkie
  'pinkie:spring:1': { build: sscBee, o: { bow: '#32c8ff', confetti: ['#ff45a8', '#32c8ff', '#ffe23f', '#ffffff'], pal: { stripeA: '#ffd23f', stripeB: '#ff4fa3', collar: '#fff2b8', honey: '#ffb02e', trim: '#ffd23f', antenna: '#3a2a4a', antennaA: '#ff7ad9', antennaB: '#32c8ff', outline: '#3a1a3a' } } },
  'pinkie:spring:2': { build: sscFairy, o: { fem: true, crown: 'flowers', legKind: 'sandals', pal: { dress: '#ff9ad0', dress2: '#ff5bae', skirt: '#ffb3e0', skirt2: '#ff45a8', trim: '#ffe23f', accent: '#32c8ff', flower2: '#ffe86b', collar: '#fff0fa', sandal: '#ff7ad9', strap: '#ffd23f', outline: '#5a1a44' } } },
  'pinkie:summer:1': { build: sscIceCream, o: { cup: 'dots', sprinkles: true, wafer: true, bow: '#32c8ff', coneProp: true, pal: { cup: '#fff6ea', cupB: '#ff45a8', cupRim: '#ffffff', scoop: '#ffb3d6', cherry: '#ff3b5c', wafer: '#e8b86a', wafer2: '#c98f3a', sprinkle: '#32c8ff', bow: '#32c8ff', outline: '#5a1a3a' } } },
  'pinkie:summer:2': { build: sscBeachRing, o: { topStripes: '#ffffff', legKind: 'slippers', balloons: [[-46, -46, 7.4, '#ff7ac4'], [-34, -56, 6.6, '#32c8ff']], pal: { top: '#ffe23f', top2: '#ffffff', ringA: '#ff7ac4', ringB: '#ffffff', valve: '#32c8ff', flipSole: '#32c8ff', flipStrap: '#ff7ac4', outline: '#5a1a3a' } } },
  // Rainbow
  'rainbow:spring:1': { build: sscButterfly, o: { antennaCurl: true, bow: '#ffe81f', pal: { dress: '#ff5b5b', dress2: '#ff8a1f', skirt: '#5bc8f5', skirt2: '#8a3dff', wingSpot: '#ffe81f', trim: '#ffffff', antenna: '#2a1b33', antennaA: '#ff1f2e', antennaB: '#1fa8ff', flower: '#ffe81f', flower2: '#ffffff', cuff: '#29d948', collar: '#ffe81f', outline: '#101018' } } },
  'rainbow:spring:2': { build: sscRaincoat, o: { pattern: 'bolt', cap: true, pal: { coat: '#3a8ae8', coat2: '#1f5fb0', button: '#ffe81f', pattern: '#ffe81f', boot: '#1f5fb0', boot2: '#ffe81f', bootSole: '#0a1a3a', can: '#5bc8f5', can2: '#ffe81f', hat: '#3a8ae8', hatBand: '#ffe81f', outline: '#0a1430' } } },
  'rainbow:summer:1': { build: sscSurfer, o: { board: true, boardStripes: ['#ff1f2e', '#ff8a1f', '#ffe81f', '#29d948', '#1fa8ff', '#8a3dff'], wave: '#ffffff', shades: true, pal: { top: '#5bc8f5', top2: '#ffffff', shorts: '#ff8a1f', shortsStripes: '#ffe81f', board: '#ffffff', board2: '#ff1f2e', flipSole: '#ffe81f', flipStrap: '#1fa8ff', trim: '#ffffff', lens: '#2b3150', glasses: '#ffe81f', outline: '#101018' } } },
  'rainbow:summer:2': { build: sscBeachRing, o: { topStripes: '#ffe81f', legKind: 'slippers', pal: { top: '#5bc8f5', top2: '#ffe81f', ringA: '#ff5b5b', ringB: '#ffe81f', ringStripes: ['#ff8a1f', '#ffe81f', '#29d948', '#1fa8ff', '#8a3dff'], valve: '#1fa8ff', flipSole: '#ffe81f', flipStrap: '#8a3dff', outline: '#101018' } } },
  // Fluttershy
  'fluttershy:spring:1': { build: sscFairy, o: { fem: true, crown: 'flowers', hem: 33, legKind: 'sandals', pal: { dress: '#ffe0ea', dress2: '#ff9ac4', skirt: '#ffd0e4', skirt2: '#ff9ac4', trim: '#ffd23f', accent: '#ff87c7', flower2: '#ffe86b', collar: '#fff6fa', sandal: '#7ad46a', strap: '#4fbf6a', outline: '#5a2a44' } } },
  'fluttershy:spring:2': { build: sscBunny, o: { flower: '#ff8ab8', bow: '#7dffcf', pal: { fur: '#fff6e8', fur2: '#d8c8a8', earIn: '#ffb3d1', pad: '#ffb3d1', belly: '#ffffff', tail: '#ffffff', trim: '#ffd23f', outline: '#4a3a2a' } } },
  'fluttershy:summer:1': { build: sscStarfishOutfit, o: { crown: 'single', pal: { top: '#fff0d8', top2: '#ffffff', star: '#ffd23f', star2: '#ffb000', strap: '#ff87c7', trim: '#ff87c7', outline: '#5a4a2a' } } },
  'fluttershy:summer:2': { build: sscFisher, o: { vest: true, hat: true, rod: true, pal: { shirt: '#e8fff0', vest: '#7ab88a', vest2: '#9ad8aa', trim: '#ffd23f', boot: '#5a9a6a', boot2: '#ffffff', bootSole: '#2a4a2a', hat: '#ffe9a8', hatBand: '#ff87c7', rod: '#8a5a2a', outline: '#2a3a2a' } } },
  // Rarity
  'rarity:spring:1': { build: sscFairy, o: { fem: true, crown: 'gems', gemBrooch: true, hem: 31, legKind: 'sandals', pal: { dress: '#e8dcff', dress2: '#b8a8ff', skirt: '#d8c8ff', skirt2: '#9b8ae8', trim: '#ffffff', accent: '#ff7ad9', flower2: '#e8fbff', collar: '#ffffff', sandal: '#c9b8ff', strap: '#ffffff', outline: '#2a1a5a' } } },
  'rarity:spring:2': { build: sscGardener, o: { fem: true, apron: true, apronSkirt: true, pal: { shirt: '#ffffff', apron: '#d8c8ff', apron2: '#ffffff', boot: '#8a6ae8', boot2: '#ffffff', bootSole: '#2a1a5a', trim: '#ff7ad9', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ff7ad9', can: '#c9b8ff', can2: '#ffffff', outline: '#2a1a5a' } } },
  'rarity:summer:1': { build: sscSunny, o: { fem: true, sundress: true, dressDots: 'rgba(255,255,255,0.8)', legKind: 'slippers', shades: true, pal: { hat: '#f2f2ff', hatBand: '#9b8ae8', hatBow: '#ff7ad9', lens: '#2b3150', glasses: '#9b8ae8', dress: '#b8a8ff', dress2: '#9b8ae8', trim: '#ffffff', ribbon: '#ff7ad9', flipSole: '#9b8ae8', flipStrap: '#ffffff', outline: '#2a1a5a' } } },
  'rarity:summer:2': { build: sscFruit, o: { fem: true, fruit: 'lemon', head: 'wedge', pearls: true, flower: '#ff7ad9', pal: { yellow: '#fff2b0', yellow2: '#ffe86b', pith: '#ffffff', flipSole: '#ffe86b', flipStrap: '#ff7ad9', trim: '#ffffff', leaf: '#4fbf6a', outline: '#5a4a2a' } } },
  // Applejack (без высоких шляп: родная шляпа остаётся)
  'applejack:spring:1': { build: sscGardener, o: { apron: true, apronSkirt: true, pal: { shirt: '#f2e6c8', apron: '#d8a878', apron2: '#fff5e8', boot: '#6a4a2a', boot2: '#ffd23f', bootSole: '#3a2a1a', trim: '#ffd23f', leaf: '#4fbf6a', leaf2: '#7de08a', accent: '#ffd23f', can: '#5bc8f5', can2: '#ff8a2e', outline: '#3a2a1a' } } },
  'applejack:spring:2': { build: sscBunny, o: { carrot: true, tilt: -0.1, pal: { fur: '#ffe6c8', fur2: '#d8a878', earIn: '#ffb3d1', pad: '#ffb3d1', belly: '#ffffff', tail: '#ffffff', trim: '#ffd23f', outline: '#4a2a10' } } },
  'applejack:summer:1': { build: sscFisher, o: { vest: true, rod: true, bobberPin: true, pal: { shirt: '#f2e6c8', vest: '#5a7a4a', vest2: '#7a9a6a', trim: '#ffd23f', boot: '#6a4a2a', boot2: '#ffd23f', bootSole: '#3a2a1a', rod: '#8a5a2a', outline: '#2a3a2a' } } },
  'applejack:summer:2': { build: sscFruit, o: { fruit: 'melon', vest: true, gingham: true, head: 'slice', pal: { flesh: '#ff5b6b', seed: '#2a1b33', rind: '#3fae4a', rind2: '#eafff0', vest: '#3fae4a', sandal: '#7ad46a', strap: '#2f8a3a', trim: '#ffd23f', outline: '#3a1a20' } } },
  // Cadence (тиара рисуется поверх)
  'cadance:spring:1': { build: sscFairy, o: { fem: true, crown: 'gems', hem: 33, legKind: 'sandals', pal: { dress: '#ffe0a8', dress2: '#ff9ac4', skirt: '#ffd0e4', skirt2: '#ff9ac4', trim: '#ffd23f', accent: '#ff4fa3', flower2: '#ffe066', collar: '#fff6fa', sandal: '#ffd23f', strap: '#ff4fa3', outline: '#6a0f3a' } } },
  'cadance:spring:2': { build: sscRaincoat, o: { fem: true, pattern: 'dots', cap: true, pal: { coat: '#ff4fa3', coat2: '#c03a86', button: '#ffd23f', pattern: 'rgba(255,255,255,0.85)', boot: '#ff4fa3', boot2: '#ffd23f', bootSole: '#6a0f3a', can: '#ffd23f', can2: '#ffe066', hat: '#ff4fa3', hatBand: '#ffd23f', outline: '#6a0f3a' } } },
  'cadance:summer:1': { build: sscSunny, o: { fem: true, sundress: true, dressDots: 'rgba(255,255,255,0.8)', legKind: 'slippers', shades: true, pal: { hat: '#ffe0a8', hatBand: '#ff4fa3', hatBow: '#ffd23f', lens: '#2b3150', glasses: '#ffd23f', dress: '#ff9ac4', dress2: '#ff4fa3', trim: '#ffd23f', ribbon: '#ffd23f', flipSole: '#ffd23f', flipStrap: '#ff4fa3', outline: '#6a0f3a' } } },
  'cadance:summer:2': { build: sscStarfishOutfit, o: { fem: true, crown: 'crown', coral: true, pal: { top: '#ffe0a8', top2: '#ffffff', star: '#ffd23f', star2: '#ff4fa3', coral: '#ff9ac4', coral2: 'rgba(255,255,255,0.7)', strap: '#ffd23f', trim: '#ffd23f', outline: '#6a0f3a' } } },
};

// Спайк: 1 — пчёлка, 2 — зайчик (весна); 3 — рыбак, 4 — мороженое (лето).
const SSC_SPIKE_VARIANT = { 'spring:1': 1, 'spring:2': 2, 'summer:1': 3, 'summer:2': 4 };

const SSC_ARCH_ORDER = {
  spring: ['fairy', 'gardener', 'butterfly', 'bunny', 'bee', 'raincoat', 'kitten', 'gnome'],
  summer: ['ring', 'sunhat', 'icecream', 'fruit', 'fisher', 'surfer', 'starfish', 'pirate'],
};
const SSC_COMMON = { spring: SSC_SPRING_COMMON, summer: SSC_SUMMER_COMMON };

// ---------------------------------------------------------------------------
// Публичный API
// ---------------------------------------------------------------------------

/**
 * Зафиксированные (утверждённые) варианты играбельных. В мир идут только эти варианты;
 * неутверждённые остаются в модуле как задел (выбираются через opts.variant в art-preview).
 */
export const SPRING_SUMMER_COSTUME_FIXED = Object.freeze({
  twilight: Object.freeze({ spring: 1, summer: 1 }),
  pinkie: Object.freeze({ spring: 1, summer: 1 }),
  rainbow: Object.freeze({ spring: 1, summer: 1 }),
  fluttershy: Object.freeze({ spring: 2, summer: 1 }),
  rarity: Object.freeze({ spring: 1, summer: 1 }),
  applejack: Object.freeze({ spring: 2, summer: 2 }),
  cadance: Object.freeze({ spring: 1, summer: 1 }),
  spike: Object.freeze({ spring: 1, summer: 2 }),
});

/** FNV-1a: стабильный хэш id + seed (без Math.random в рендере). */
function sscSeedHash(str, seed) {
  let h = (2166136261 ^ (seed >>> 0)) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Нормализация сезона: 'summer' | 1 → 'summer', иначе 'spring'. */
function sscSeason(season) {
  return (season === 'summer' || season === 1) ? 'summer' : 'spring';
}

/**
 * Костюм весны/лета для пони (этап 2 подключит это к PonyRenderer):
 *  - играбельные (def.isNPC !== true) → фиксированный индивидуальный вариант;
 *    Спайк → { set: 'spikeSpringSummer', variant };
 *  - NPC: gender female/male → образ = hash(id|'ssc', seed) % 8, вариант — из подходящих по gender;
 *  - без gender и Дискорд → null (без костюма).
 * season: 'spring' | 'summer' (или 1 для лета).
 */
export function resolveSpringSummerCostume(pony, seed, season) {
  if (!pony) return null;
  const rawId = pony.id;
  const id = (rawId === 'cadence' || rawId === 'cadance') ? 'cadance' : rawId;
  const sea = sscSeason(season);
  const def = pony.def || {};
  if (id === 'spike' && def.isNPC !== true) {
    const fixed = SPRING_SUMMER_COSTUME_FIXED.spike;
    const v = fixed ? (fixed[sea] || 1) : 1;
    const sv = SSC_SPIKE_VARIANT[sea + ':' + v] || 1;
    return { set: 'spikeSpringSummer', season: sea, variant: sv, wingRecolor: null };
  }
  if (def.isNPC !== true && SPRING_SUMMER_COSTUME_FIXED[id]) {
    const fixed = SPRING_SUMMER_COSTUME_FIXED[id];
    const v = fixed ? (fixed[sea] || 1) : 1;
    return { set: 'individual', id, season: sea, variant: v, wingRecolor: null };
  }
  if (id === 'discord') return null;
  const rawGender = def.gender;
  const gender = rawGender === 'female' || rawGender === 'f' ? 'f'
    : rawGender === 'male' || rawGender === 'm' ? 'm'
    : null;
  if (!gender) return null;
  const order = SSC_ARCH_ORDER[sea];
  const arch = order[sscSeedHash(String(id) + '|ssc', seed) % order.length];
  const variants = (SSC_COMMON[sea][arch] && SSC_COMMON[sea][arch].variants) || [];
  if (!variants.length) return null;
  const cands = variants.filter((v) => v.g === 'a' || v.g === gender);
  const pool = cands.length ? cands : variants;
  const pick = pool[sscSeedHash(String(id) + '|' + arch + '|v', seed) % pool.length];
  if (!pick) return null;
  return { set: arch, season: sea, variant: pick.v, wingRecolor: null };
}

/**
 * Главная точка входа (как drawPonyCostume): рисует один слой костюма.
 * opts = { season?: 'spring' | 'summer', set: <образ> | 'individual', variant: 1..3, id?: 'twilight' и т.д. }
 */
export function drawSpringSummerCostume(ctx, layer, pony, elapsed, opts) {
  if (!opts) return;
  let cfg = null;
  let sea = opts.season ? sscSeason(opts.season) : null;
  if (opts.set === 'individual') {
    sea = sea || 'spring';
    cfg = SSC_INDIV[opts.id + ':' + sea + ':' + (opts.variant || 1)] || null;
  } else {
    if (!sea) sea = SSC_SPRING_COMMON[opts.set] ? 'spring' : (SSC_SUMMER_COMMON[opts.set] ? 'summer' : null);
    const group = sea ? SSC_COMMON[sea][opts.set] : null;
    if (group) {
      const vs = group.variants || [];
      cfg = vs.find((v) => v.v === (opts.variant || 1)) || vs[0] || null;
    }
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

function sscShowcase(sea, indivLabels) {
  const common = SSC_COMMON[sea];
  const order = SSC_ARCH_ORDER[sea];
  return { order: order.slice(),
    labels: Object.fromEntries(order.map((k) => [k, common[k].label])),
    variants: Object.fromEntries(order.map((k) => [k, common[k].variants.map((v) => ({ v: v.v, g: v.g, label: v.label }))])),
    individual: Object.freeze(indivLabels),
  };
}

/** Наборы для витрины art-preview (подписи и число вариантов). */
export const SPRING_SUMMER_SHOWCASE = Object.freeze({
  spring: sscShowcase('spring', {
    twilight: ['Цветочная фея-звездочёт', 'Садовница-книжница'],
    pinkie: ['Пчёлка-праздник', 'Цветочная фея-конфетка'],
    rainbow: ['Бабочка-спринтер', 'Дождевик-гонщик'],
    fluttershy: ['Цветочная фея-цветы', 'Зайчик-сад'],
    rarity: ['Цветочная фея-модница', 'Садовница-шик'],
    applejack: ['Садовник-фермер', 'Зайчик-ферма'],
    cadance: ['Цветочная фея-королева', 'Дождевик-королева'],
    spike: ['Пчёлка-дракончик', 'Зайчик-дракончик'],
  }),
  summer: sscShowcase('summer', {
    twilight: ['Солнечная шляпа-звездочёт', 'Фруктовый костюм-астроном'],
    pinkie: ['Мороженое-стаканчик', 'Пляжный круг с шариками'],
    rainbow: ['Сёрфер', 'Пляжный круг-радуга'],
    fluttershy: ['Морская звезда', 'Рыбак-друг животных'],
    rarity: ['Солнечная шляпа-модница', 'Фруктовый шик'],
    applejack: ['Рыбак-фермер', 'Фруктовый фермер'],
    cadance: ['Солнечная шляпа-королева', 'Морская звезда-королева'],
    spike: ['Рыбак-дракончик', 'Мороженое-дракончик'],
  }),
});
