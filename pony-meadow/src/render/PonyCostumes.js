/**
 * Зимние праздничные костюмы пони — прототип для art-preview (см. docs/COSTUMES_SPEC.md).
 *
 * В игре костюм подключается через PonyRenderer.setHolidayCostumes({ on, seed })
 * (выставляет main.js при holidayOn && зима && !dressUp.isOpen): PonyRenderer сам вызывает
 * хуки `costumeHook` для пони (слои 'body', 'skirt', 'head'), а Costumes выбирает вариант
 * по resolvePonyCostume(pony, seed). В art-preview хук `pony.costumeHook` ставится mock-пони.
 * Все формы рисуются процедурно на canvas: без PNG/base64, без Unicode-эмодзи, без частиц.
 * Верхнеуровневые имена с префиксом `pc` — уникальны (check-globals 0 дублей).
 */

const PC_OUTLINE = '#4a1230';

// ---------------------------------------------------------------------------
// Базовые формы и украшения
// ---------------------------------------------------------------------------

/** Силуэт лифа/камзола в координатах корпуса (x −36..28, y −36..13). */
function pcTorsoPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-31, -14);
  ctx.bezierCurveTo(-26, -26, -10, -31, 8, -29);
  ctx.bezierCurveTo(18, -28, 26, -24, 28, -16);
  ctx.lineTo(27, 1);
  ctx.bezierCurveTo(24, 9, 12, 12, -2, 11);
  ctx.bezierCurveTo(-16, 12, -28, 10, -33, 3);
  ctx.closePath();
}

/** Коническая юбка-фантик с волнистым подолом (координаты корпуса). */
function pcWrapperSkirtPath(ctx, spread = 1, drop = 1) {
  const xl = -44 * spread;
  const xr = 36 * spread;
  const hem = 20 * drop;
  const lobes = 7;
  ctx.beginPath();
  ctx.moveTo(-30, -2);
  ctx.quadraticCurveTo(-38, 4, xl, hem - 5);
  ctx.lineTo(xl, hem);
  for (let i = 0; i < lobes; i++) {
    const xa = xl + ((xr - xl) / lobes) * i;
    const xb = xl + ((xr - xl) / lobes) * (i + 1);
    ctx.quadraticCurveTo((xa + xb) * 0.5, hem + 8, xb, hem);
  }
  ctx.quadraticCurveTo(34 * spread, 7, 25, 0);
  ctx.closePath();
}

/**
 * Боковой «хвостик» фантика. Основание (x 22..35) уходит под юбку и рисуется ДО неё,
 * поэтому щели между юбкой и хвостиком нет: элемент пристыкован к юбке.
 * side = -1 (зад) | 1 (перед). stripes — необязательные цветные клинья (радуга).
 */
function pcWrapperTail(ctx, side, fill, edge, highlight, stripes = null) {
  ctx.save();
  ctx.scale(side, 1);
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(22, 5);
    ctx.quadraticCurveTo(32, 7, 39, 12);
    ctx.lineTo(61, 3);
    ctx.lineTo(54, 13);
    ctx.lineTo(65, 21);
    ctx.lineTo(41, 21);
    ctx.quadraticCurveTo(33, 19, 22, 16);
    ctx.closePath();
  };
  trace();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stripes) {
    ctx.save();
    trace();
    ctx.clip();
    for (let i = 0; i < stripes.length; i++) {
      ctx.fillStyle = stripes[i];
      ctx.beginPath();
      ctx.moveTo(22 + i * 8, 4);
      ctx.lineTo(30 + i * 8, 4);
      ctx.lineTo(28 + i * 8, 22);
      ctx.lineTo(20 + i * 8, 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    trace();
  }
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  if (highlight) {
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(41, 12);
    ctx.lineTo(60, 7);
    ctx.stroke();
  }
  ctx.restore();
}

/** Закруглённый прямоугольник (path без fill). */
function pcRR(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Круг с заливкой и обводкой. */
function pcDot(ctx, x, y, r, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Звезда (n лучей). */
function pcStarPath(ctx, cx, cy, R, n = 5, rot = -Math.PI / 2, inner = 0.46) {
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
}

/** Сердце (path). */
function pcHeartPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.82);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.12, cx - s * 0.92, cy - s * 0.78, cx - s * 0.34, cy - s * 0.62);
  ctx.bezierCurveTo(cx - s * 0.12, cy - s * 0.56, cx, cy - s * 0.36, cx, cy - s * 0.2);
  ctx.bezierCurveTo(cx, cy - s * 0.36, cx + s * 0.12, cy - s * 0.56, cx + s * 0.34, cy - s * 0.62);
  ctx.bezierCurveTo(cx + s * 0.92, cy - s * 0.78, cx + s * 1.15, cy + s * 0.12, cx, cy + s * 0.82);
  ctx.closePath();
}

/** Бант (две петли, узел, ленты). */
function pcBow(ctx, x, y, s, fill, edge, knot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(-5.2, 0, 5.6, 3.6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(5.2, 0, 5.6, 3.6, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(-5, 9); ctx.lineTo(-0.6, 4.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(5, 9); ctx.lineTo(0.6, 4.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = knot;
  pcDot(ctx, 0, 0.4, 2.4, knot, edge, 1);
  // Блик на петлях.
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.beginPath(); ctx.ellipse(-6.6, -1.4, 2.2, 1.1, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6.6, -1.4, 2.2, 1.1, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Леденец на палочке с крупной спиралью и бликом. */
function pcLollipop(ctx, x, y, r, stickAng, colA, colB) {
  ctx.save();
  ctx.translate(x, y);
  // Палочка.
  ctx.save();
  ctx.rotate(stickAng);
  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = Math.max(1.4, r * 0.26);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, r * 0.75); ctx.lineTo(0, r * 2.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(74, 18, 48, 0.45)';
  ctx.lineWidth = Math.max(0.8, r * 0.12);
  ctx.beginPath(); ctx.moveTo(r * 0.18, r * 0.9); ctx.lineTo(r * 0.18, r * 2.4); ctx.stroke();
  ctx.restore();
  // Круг конфеты.
  ctx.fillStyle = colA;
  ctx.strokeStyle = PC_OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = colB;
  ctx.lineWidth = Math.max(1.2, r * 0.24);
  ctx.beginPath();
  for (let i = 0; i <= 30; i++) {
    const a = i * 0.42;
    const rr = r * (0.1 + (i / 30) * 0.78);
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.3, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Вишенка с бликом и черенком. */
function pcCherry(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = '#2e7a2a';
  ctx.lineWidth = Math.max(1, r * 0.28);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.7);
  ctx.quadraticCurveTo(x + r * 0.4, y - r * 2.1, x + r * 1.5, y - r * 2.3);
  ctx.stroke();
  ctx.fillStyle = '#ff1f3d';
  ctx.strokeStyle = '#8b0f24';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Посыпка/конфетти: короткие скруглённые палочки (детерминированно). */
function pcSprinkle(ctx, x, y, ang, len, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(1.1, len * 0.34);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-len * 0.5, 0); ctx.lineTo(len * 0.5, 0); ctx.stroke();
  ctx.restore();
}

/** Псевдослучайное число 0..1 по индексу (без Math.random — стабильная витрина). */
function pcHash(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Россыпь посыпки в прямоугольной области (детерминированно). */
function pcSprinkles(ctx, x0, y0, x1, y1, n, seed, cols) {
  for (let i = 0; i < n; i++) {
    const fx = pcHash(seed + i * 3.7);
    const fy = pcHash(seed + i * 5.3 + 9.1);
    const x = x0 + (x1 - x0) * fx;
    const y = y0 + (y1 - y0) * fy;
    pcSprinkle(ctx, x, y, fx * 3.14, 3.2, cols[i % cols.length]);
  }
}

/** Блёстки: маленькие белые/золотые звёздочки-искры. */
function pcGlitter(ctx, x0, y0, x1, y1, n, seed, col = '#ffffff') {
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * pcHash(seed + i * 2.1);
    const y = y0 + (y1 - y0) * pcHash(seed + i * 4.9 + 3.3);
    const r = 1.1 + pcHash(seed + i * 6.7) * 0.9;
    ctx.fillStyle = col;
    pcStarPath(ctx, x, y, r * 2.1, 4, 0, 0.4);
    ctx.fill();
  }
}

/** Блик-стекло на ткани. */
function pcGloss(ctx, x, y, rx, ry, rot = -0.3, alpha = 0.5) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Цветок с лепестками и сердцевиной. */
function pcFlower(ctx, x, y, s, petal, center) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.fillStyle = petal;
    ctx.strokeStyle = 'rgba(74,18,48,0.35)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.56, s * 0.4, a, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  pcDot(ctx, 0, 0, s * 0.36, center, 'rgba(74,18,48,0.5)', 0.8);
  ctx.restore();
}

/** Бабочка (две пары крыльев). */
function pcButterfly(ctx, x, y, s, colA, colB, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = colA;
  ctx.strokeStyle = PC_OUTLINE;
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.ellipse(-s * 0.62, -s * 0.34, s * 0.62, s * 0.46, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.62, -s * 0.34, s * 0.62, s * 0.46, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = colB;
  ctx.beginPath(); ctx.ellipse(-s * 0.5, s * 0.36, s * 0.42, s * 0.34, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.36, s * 0.42, s * 0.34, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a1230';
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.16, s * 0.56, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Яблоко. */
function pcApple(ctx, x, y, s, col = '#ff2233', leaf = '#35c04a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.strokeStyle = '#7d0f1e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.72);
  ctx.bezierCurveTo(s * 0.95, -s * 1.0, s * 1.1, s * 0.35, 0, s * 0.86);
  ctx.bezierCurveTo(-s * 1.1, s * 0.35, -s * 0.95, -s * 1.0, 0, -s * 0.72);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = leaf;
  ctx.beginPath(); ctx.ellipse(s * 0.36, -s * 0.86, s * 0.36, s * 0.17, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.26, s * 0.18, s * 0.3, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Гранёный бриллиант. */
function pcDiamond(ctx, x, y, s, colA = '#e8fbff', colB = '#8fe2ff', edge = '#2f7fb8') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colA;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.86, -s * 0.22);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.86, -s * 0.22);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = colB;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.86, -s * 0.22); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.86, -s * 0.22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.moveTo(-s * 0.86, -s * 0.22); ctx.lineTo(s * 0.86, -s * 0.22); ctx.stroke();
  ctx.restore();
}

/** Плитка/клетка (гингем) внутри текущего клипа. */
function pcGingham(ctx, x0, y0, x1, y1, step, col) {
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = step * 0.42;
  ctx.globalAlpha = 0.55;
  for (let x = x0; x <= x1; x += step) {
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
  }
  for (let y = y0; y <= y1; y += step) {
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  }
  ctx.restore();
}

/** Молния (зигзаг). */
function pcBolt(ctx, x, y, s, fill = '#ffe23f', edge = '#b07a00') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s); ctx.lineTo(s * 0.75, -s * 0.1); ctx.lineTo(s * 0.18, -s * 0.05);
  ctx.lineTo(s * 0.5, s); ctx.lineTo(-s * 0.75, s * 0.05); ctx.lineTo(-s * 0.12, s * 0.05);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Радужная полоса-заливка по текущему клипу (диагональные полосы). */
function pcRainbowStripes(ctx, x0, y0, x1, y1, cols, diag = 8) {
  const n = cols.length;
  const total = (x1 - x0) + (y1 - y0);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(x0 + (total / n) * i, y1);
    ctx.lineTo(x0 + (total / n) * i + diag, y1);
    ctx.lineTo(x0 + (total / n) * (i + 1) + diag, y0);
    ctx.lineTo(x0 + (total / n) * (i + 1), y0);
    ctx.closePath();
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// ОБЩИЕ: девочка-конфетка (варианты 1..3)
// ---------------------------------------------------------------------------

const PC_CANDY_PALS = [
  // 1 — «Бантик-конфетка»: розовый/белый/мятный
  { main: '#ff2f8e', main2: '#ff58b4', trim: '#2fffc4', ruffle: '#ffffff', ribbon: '#ff2f8e', ribbon2: '#ff9a3c', dark: '#8a1450', accent: '#ffe23f' },
  // 2 — «Колпачок с леденцом»: красный/голубой/мятный
  { main: '#ff2440', main2: '#ff5a6e', trim: '#32c8ff', ruffle: '#2fffc4', ribbon: '#32c8ff', ribbon2: '#ffe23f', dark: '#8c1128', accent: '#ffe23f' },
  // 3 — «Шляпка с вишней»: мятный/жёлтый/розовый
  { main: '#18e0b4', main2: '#57ffd2', trim: '#ff2f8e', ruffle: '#ffe23f', ribbon: '#ff2f8e', ribbon2: '#ffe23f', dark: '#0b7a62', accent: '#ff2440' },
];

function pcCandyBody(ctx, variant) {
  const pal = PC_CANDY_PALS[(variant - 1) % PC_CANDY_PALS.length];
  ctx.save();
  pcTorsoPath(ctx);
  ctx.fillStyle = pal.main;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Яркие диагональные полосы фантика.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.2;
  ctx.globalAlpha = 0.9;
  for (let i = -70; i < 70; i += 13) {
    ctx.beginPath();
    ctx.moveTo(i, -40);
    ctx.lineTo(i + 26, 16);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Блик слева сверху.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-19, -21, 13, 7, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 2.2;
  pcTorsoPath(ctx);
  ctx.stroke();
  // Золотая оторочка по низу лифа.
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-31, 2); ctx.quadraticCurveTo(-6, 10, 25, 1); ctx.stroke();
  // Бантик на груди.
  pcBow(ctx, 9, -13, 0.95, pal.ribbon, pal.dark, pal.accent);
  // Блёстки на лифе.
  pcGlitter(ctx, -24, -24, 20, 4, 4, 11 + variant, '#ffffff');
  ctx.restore();
}

function pcCandySkirt(ctx, variant) {
  const pal = PC_CANDY_PALS[(variant - 1) % PC_CANDY_PALS.length];
  ctx.save();
  // Боковые «хвостики» фантика (пристыкованы к юбке, основание под юбкой).
  for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.main, pal.dark, 'rgba(255,255,255,0.7)');
  // Основная юбка-фантик.
  const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
  skirt();
  ctx.fillStyle = pal.main2;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Клинья-полосы, расходящиеся от талии.
  for (let i = -3; i <= 3; i += 2) {
    ctx.fillStyle = i % 4 === 0 ? pal.trim : pal.ribbon;
    ctx.beginPath();
    ctx.moveTo(i * 9 - 1.5, -4);
    ctx.lineTo(i * 9 + 1.5, -4);
    ctx.lineTo(i * 14 + 6, 28);
    ctx.lineTo(i * 14 - 6, 28);
    ctx.closePath();
    ctx.fill();
  }
  // Белая лента-блик по верху и тень у сгиба.
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(-14, 4, 20, 5, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Волнистый подол: белая и контрастная оборка.
  skirt();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.4;
  ctx.globalAlpha = 0.92;
  ctx.stroke();
  ctx.globalAlpha = 1;
  skirt();
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 2.0;
  ctx.stroke();
  // Оборка-рюш по подолу (контрастные зубчики).
  for (let i = 0; i < 7; i++) {
    const xa = -44 + (80 / 7) * i;
    const xb = xa + 80 / 7;
    ctx.fillStyle = pal.ruffle;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc((xa + xb) * 0.5, 20, (xb - xa) * 0.46, 0, Math.PI);
    ctx.fill(); ctx.stroke();
  }
  // Посыпка, блёстки и вишни.
  pcSprinkles(ctx, -36, 2, 30, 17, 12, 31 + variant * 7, ['#ffffff', '#ffe23f', '#2fffc4', '#32c8ff', '#ff2f8e']);
  pcGlitter(ctx, -38, 0, 32, 18, 7, 57 + variant, '#ffffff');
  if (variant === 1) {
    pcCherry(ctx, -24, 12, 4.2);
    pcCherry(ctx, -14, 16, 3.8);
    pcCherry(ctx, 22, 13, 4.0);
  } else if (variant === 2) {
    // Леденцы по бокам юбки.
    pcLollipop(ctx, -36, 8, 7.2, 0.4, '#ff2f8e', '#ffffff');
    pcLollipop(ctx, 28, 7, 6.6, -0.4, '#ffe23f', '#ff2440');
    pcCherry(ctx, -6, 15, 4);
  } else {
    pcCherry(ctx, 2, 12, 4.4);
    pcCherry(ctx, 14, 16, 3.8);
    pcLollipop(ctx, -34, 9, 6.4, 0.45, '#32c8ff', '#ffffff');
  }
  ctx.restore();
}

function pcCandyHead(ctx, variant, elapsed) {
  const pal = PC_CANDY_PALS[(variant - 1) % PC_CANDY_PALS.length];
  ctx.save();
  // Лёгкое покачивание украшения (без частиц).
  const wob = Math.sin(elapsed * 1.7 + variant) * 0.03;
  if (variant === 1) {
    // Огромный бант-конфета на макушке (асимметрично, причёску не ломает).
    ctx.save();
    ctx.translate(-4, -37);
    ctx.rotate(-0.12 + wob);
    // Ленты-хвостики банта.
    ctx.fillStyle = pal.ribbon2;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(-15, 12, -13, 20); ctx.lineTo(-7, 15); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 2); ctx.quadraticCurveTo(10, 13, 6, 21); ctx.lineTo(1, 15); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Петли.
    ctx.fillStyle = pal.main;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-14, -2, 14, 9.5, -0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, -2, 14, 9.5, 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Полосы на петлях.
    ctx.save();
    ctx.beginPath(); ctx.ellipse(-14, -2, 14, 9.5, -0.32, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-28 + i * 7, 8); ctx.lineTo(-8 + i * 7, -12); ctx.stroke(); }
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(14, -2, 14, 9.5, 0.32, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(2 + i * 7, 8); ctx.lineTo(22 + i * 7, -12); ctx.stroke(); }
    ctx.restore();
    // Узел-леденец.
    pcDot(ctx, 0, -1, 6.2, pal.accent, pal.dark, 1.8);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -1, 3.6, 0.4, 3.6); ctx.stroke();
    pcGloss(ctx, -17, -7, 5.5, 2.4, -0.3, 0.6);
    ctx.restore();
    // Посыпка у основания банта.
    pcSprinkles(ctx, -22, -32, 16, -24, 6, 71, ['#ffe23f', '#2fffc4', '#ffffff']);
  } else if (variant === 2) {
    // Колпачок-конфета с помпоном и леденцом (сдвинут назад, рог свободен).
    ctx.save();
    ctx.translate(-5, -33);
    ctx.rotate(wob);
    ctx.fillStyle = pal.main;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-17, 2); ctx.quadraticCurveTo(-2, -8, 2, -27); ctx.quadraticCurveTo(11, -8, 14, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-17, 2); ctx.quadraticCurveTo(-2, -8, 2, -27); ctx.quadraticCurveTo(11, -8, 14, 2); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6;
    for (let i = -12; i < 20; i += 7) { ctx.beginPath(); ctx.moveTo(i, 6); ctx.lineTo(i + 10, -28); ctx.stroke(); }
    ctx.restore();
    // Широкий белый отворот-рюш.
    ctx.fillStyle = pal.ruffle;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-18, -2, 34, 7.5, 3.6); ctx.fill(); ctx.stroke();
    // Помпон-конфета.
    pcDot(ctx, 2, -28, 5.4, pal.trim, pal.dark, 1.5);
    pcGloss(ctx, 0.5, -30, 2.2, 1.3, -0.4, 0.7);
    ctx.restore();
    // Леденцы по бокам головы (как заколки).
    pcLollipop(ctx, -22, -24, 6.2, 0.7, '#ffe23f', '#ff2440');
    pcGlitter(ctx, -16, -38, 12, -24, 5, 93, '#ffffff');
  } else {
    // Мини-шляпка с вишней и вафельной трубочкой.
    ctx.save();
    ctx.translate(-4, -31);
    ctx.rotate(wob);
    ctx.fillStyle = pal.main;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 2;
    // Поля шляпки.
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 5.6, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Тулья.
    ctx.beginPath(); ctx.roundRect(-9.5, -13, 19, 14, 4); ctx.fill(); ctx.stroke();
    // Лента и полосы.
    ctx.fillStyle = pal.ruffle;
    ctx.beginPath(); ctx.roundRect(-9.5, -4.5, 19, 5, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-4.5, -9.5, 3.6, 2.6, -0.2, 0, Math.PI * 2); ctx.fill();
    // Вишня и вафельная трубочка.
    pcCherry(ctx, 0, -17, 5.2);
    ctx.strokeStyle = '#f2c27a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7, -12); ctx.lineTo(-15, -22); ctx.stroke();
    ctx.strokeStyle = '#b9792f'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-10, -15.5); ctx.lineTo(-12.5, -15); ctx.moveTo(-12, -18); ctx.lineTo(-14.5, -17.5); ctx.stroke();
    ctx.restore();
    // Бантик и посыпка у шляпки.
    pcBow(ctx, 13, -29, 0.62, pal.trim, pal.dark, pal.accent);
    pcSprinkles(ctx, -22, -34, 14, -26, 6, 113, ['#ffffff', '#ff2f8e', '#ffe23f']);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ОБЩИЕ: мальчик-гномик (варианты 1..3)
// ---------------------------------------------------------------------------

const PC_GNOME_PALS = [
  { hat: '#ff1f2e', hatDark: '#8f0d18', vest: '#16b04a', vestDark: '#0a5e27', trim: '#ffd23f', belt: '#6b3a1e', buckle: '#ffd23f' },
  { hat: '#ff3a2a', hatDark: '#8f1a0d', vest: '#13a65a', vestDark: '#085a31', trim: '#ffe066', belt: '#5e3218', buckle: '#ffe066' },
  { hat: '#e8142c', hatDark: '#7e0a16', vest: '#1f9e3c', vestDark: '#0d5a1f', trim: '#ffdf4d', belt: '#73401f', buckle: '#ffdf4d' },
];

function pcGnomeBody(ctx, variant) {
  const pal = PC_GNOME_PALS[(variant - 1) % PC_GNOME_PALS.length];
  ctx.save();
  // Зелёный камзол.
  pcTorsoPath(ctx);
  ctx.fillStyle = pal.vest;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Блик и мягкая тень.
  ctx.fillStyle = 'rgba(255,255,255,0.26)';
  ctx.beginPath(); ctx.ellipse(-18, -20, 14, 8, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(4, 10, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // V-образный вырез — виден мех пони.
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath(); ctx.moveTo(12, -34); ctx.lineTo(2, -14); ctx.lineTo(22, -24); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = pal.vestDark;
  ctx.lineWidth = 2.3;
  pcTorsoPath(ctx);
  ctx.stroke();
  // Золотая окантовка выреза и пуговицы.
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(12, -31); ctx.lineTo(2, -14); ctx.lineTo(21, -23); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    pcDot(ctx, 5 - i * 1.2, -9 + i * 6.2, 2.5, pal.trim, pal.vestDark, 1.1);
    pcGloss(ctx, 4.3 - i * 1.2, -9.8 + i * 6.2, 0.8, 0.5, -0.4, 0.8);
  }
  // Ремень с пряжкой.
  ctx.fillStyle = pal.belt;
  ctx.strokeStyle = '#2f180c';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-32, 1, 60, 8.5, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.buckle;
  ctx.strokeStyle = '#7a5300';
  ctx.lineWidth = 1.5;
  pcRR(ctx, 1, 0.4, 12, 10, 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.belt;
  pcRR(ctx, 4.2, 3.6, 5.6, 3.6, 1);
  ctx.fill();
  if (variant === 2) {
    // Дополнительная перевязь через плечо.
    ctx.strokeStyle = pal.belt;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(14, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-21, -23); ctx.lineTo(13, 2); ctx.stroke();
  } else if (variant === 3) {
    // Золотая оторочка по бортам камзола.
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-27, -18); ctx.quadraticCurveTo(-34, -4, -30, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(23, -20); ctx.lineTo(24, -2); ctx.stroke();
  }
  ctx.restore();
}

function pcGnomeSkirt(ctx, variant) {
  const pal = PC_GNOME_PALS[(variant - 1) % PC_GNOME_PALS.length];
  ctx.save();
  // Короткая баска-отворот камзола поверх бёдер.
  ctx.beginPath();
  ctx.moveTo(-31, 3);
  ctx.quadraticCurveTo(-37, 9, -34, 14);
  ctx.quadraticCurveTo(-20, 19, -4, 16);
  ctx.quadraticCurveTo(14, 19, 29, 12);
  ctx.quadraticCurveTo(29, 7, 26, 3);
  ctx.closePath();
  ctx.fillStyle = variant === 2 ? pal.vestDark : pal.vest;
  ctx.fill();
  ctx.strokeStyle = pal.vestDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-32, 12.5); ctx.quadraticCurveTo(-14, 17, -4, 14.6); ctx.quadraticCurveTo(14, 17.4, 28, 10.6); ctx.stroke();
  if (variant === 1) {
    // Золотая подвеска-кисточка на поясе.
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-18, 20); ctx.stroke();
    pcDot(ctx, -18, 22, 2.6, pal.trim, pal.vestDark, 1);
  }
  ctx.restore();
}

function pcGnomeHead(ctx, variant, elapsed) {
  const pal = PC_GNOME_PALS[(variant - 1) % PC_GNOME_PALS.length];
  ctx.save();
  const wob = Math.sin(elapsed * 1.5 + variant) * 0.025;
  // Седая пышная борода под мордочкой (глаза и рот не закрывает).
  ctx.save();
  ctx.translate(0, 1 + wob * 4);
  const beardCol = '#f4f5f8';
  const beardShade = '#c8ccd8';
  ctx.fillStyle = beardCol;
  ctx.strokeStyle = '#8b909e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(2, 13);
  ctx.bezierCurveTo(6, 26, 14, 36, 22, 34);
  ctx.bezierCurveTo(27, 38, 34, 35, 35, 28);
  ctx.bezierCurveTo(39, 24, 37, 17, 33, 13);
  ctx.bezierCurveTo(27, 19, 16, 20, 2, 13);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Пряди-завитки.
  ctx.strokeStyle = beardShade;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(12, 20); ctx.quadraticCurveTo(16, 28, 22, 31); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 20); ctx.quadraticCurveTo(28, 27, 32, 29); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, 16); ctx.quadraticCurveTo(10, 22, 14, 25); ctx.stroke();
  // Усы под носом (рот остаётся виден ниже).
  ctx.fillStyle = beardCol;
  ctx.strokeStyle = '#8b909e';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(27, 11, 7.5, 3.4, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(19.5, 12, 6.2, 3.0, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  // Красный колпак с меховым отворотом и помпоном.
  ctx.save();
  ctx.translate(-6, -31);
  ctx.rotate(wob);
  const tipX = variant === 2 ? 26 : (variant === 3 ? -6 : 2);
  const tipY = variant === 2 ? -24 : -38;
  ctx.fillStyle = pal.hat;
  ctx.strokeStyle = pal.hatDark;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, 3);
  ctx.quadraticCurveTo(-14, -20, tipX - 2, tipY);
  ctx.quadraticCurveTo(8, -22, 16, 3);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Блик на колпаке.
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.beginPath(); ctx.ellipse(-8, -14, 4.2, 9, 0.25, 0, Math.PI * 2); ctx.fill();
  // Полоса-шов на колпаке.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-9, -2); ctx.quadraticCurveTo(-3, -16, tipX - 2, tipY + 3); ctx.stroke();
  // Меховой отворот.
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = '#b9b2a2';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(-20, -3, 38, 9, 4.5); ctx.fill(); ctx.stroke();
  // Пушистые комочки меха.
  ctx.strokeStyle = 'rgba(160,150,130,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-14 + i * 7.5, 1.5 + (i % 2) * 1.6, 2.2, 0.2, 2.4); ctx.stroke();
  }
  // Помпон.
  const pomY = variant === 2 ? -27 : -41;
  pcDot(ctx, tipX - 2, pomY, 5.4, '#fff8ec', '#b9b2a2', 1.6);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(tipX - 3.6, pomY - 1.6, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (variant === 3) {
    // Остролист на отвороте (листья + ягоды).
    pcDot(ctx, 11, -34, 3.0, '#ff1f3a', '#8b0f24', 1);
    pcDot(ctx, 16, -31, 2.8, '#ff1f3a', '#8b0f24', 1);
    ctx.fillStyle = '#1f9e3c';
    ctx.strokeStyle = '#0d5a1f';
    ctx.lineWidth = 0.9;
    for (const [lx, ly, a] of [[6, -36, -0.5], [19, -36, 0.5]]) {
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 5.6, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ИНДИВИДУАЛЬНЫЕ: 8 играбельных (по 2 варианта)
// ---------------------------------------------------------------------------

function pcTwilight(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#3a1f9e', main2: '#6a3be0', trim: '#ff59c7', accent: '#ffe23f', dark: '#1a0b52', ruffle: '#f4ecff' }
    : { main: '#b01fb8', main2: '#e04fd8', trim: '#ffe23f', accent: '#7be8ff', dark: '#5e0a66', ruffle: '#ffd6fb' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = pal.main; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = pal.main2;
    ctx.beginPath(); ctx.moveTo(-4, -32); ctx.lineTo(16, -30); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill();
    // Звёзды и луна-конфетти.
    for (const [sx, sy, sr] of [[-22, -20, 3.6], [-12, -4, 2.8], [20, -10, 3.2], [-24, 2, 2.4], [14, 2, 2.2]]) {
      ctx.fillStyle = pal.accent; pcStarPath(ctx, sx, sy, sr, 5); ctx.fill();
    }
    ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(2, -14, 7.2, 0.5, 4.4); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Высокий воротник-мантия (по бокам шеи, гриву не закрывает).
    ctx.fillStyle = pal.main; ctx.strokeStyle = pal.dark; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-10, -28); ctx.quadraticCurveTo(-22, -38, -18, -44); ctx.lineTo(-4, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -29); ctx.quadraticCurveTo(24, -36, 22, -43); ctx.lineTo(10, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Золотая звезда-брошь.
    ctx.fillStyle = pal.accent; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.2;
    pcStarPath(ctx, 10, -13, 6.4, 5); ctx.fill(); ctx.stroke();
    pcGlitter(ctx, -26, -24, 24, 8, 5, 201, '#ffffff');
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.main2, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    skirt(); ctx.fillStyle = pal.main2; ctx.fill();
    ctx.save(); ctx.clip();
    // Волшебные звёздные полосы.
    ctx.fillStyle = pal.trim; ctx.globalAlpha = 0.85;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 16 - 2, -4); ctx.lineTo(i * 16 + 2, -4); ctx.lineTo(i * 22 + 8, 30); ctx.lineTo(i * 22 - 8, 30); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const [sx, sy, sr] of [[-26, 8, 4.2], [-4, 12, 3.4], [18, 7, 4.6], [26, 15, 2.8], [-14, 16, 2.6]]) {
      ctx.fillStyle = pal.accent; pcStarPath(ctx, sx, sy, sr, 5); ctx.fill();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 20, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = pal.ruffle; ctx.lineWidth = 4.2; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
    skirt(); ctx.strokeStyle = pal.dark; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const xa = -44 + (80 / 7) * i;
      ctx.fillStyle = pal.ruffle; ctx.strokeStyle = pal.dark; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(xa + 40 / 7, 20, 40 / 7 * 0.46, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    // Магические искры.
    pcGlitter(ctx, -38, 0, 32, 18, 9, 211 + variant, '#ffe23f');
    pcGlitter(ctx, -34, 2, 28, 16, 5, 231 + variant, '#7be8ff');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-3, -34);
    ctx.rotate(-0.08 + Math.sin(elapsed * 1.6) * 0.02);
    // Диадема-звезда (рог свободен, справа от диадемы).
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-15, 2); ctx.quadraticCurveTo(0, -6, 13, 1); ctx.stroke();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-15, 3.2); ctx.quadraticCurveTo(0, -4.8, 13, 2.2); ctx.stroke();
    ctx.fillStyle = pal.accent; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.4;
    pcStarPath(ctx, 0, -4, 9.2, 5); ctx.fill(); ctx.stroke();
    pcDot(ctx, 0, -4, 3, '#ff59c7', '#8a1450', 1);
    pcDot(ctx, -12, -1, 2.2, '#ff59c7', '#8a1450', 0.9);
    pcDot(ctx, 11, -1, 2.2, '#7be8ff', '#2f7fb8', 0.9);
    pcGlitter(ctx, -14, -14, 14, -2, 4, 251, '#ffffff');
    ctx.restore();
  }
}

function pcPinkie(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#ff45a8', main2: '#ff7ac4', frost: '#fff0f8', sponge: '#ffd23f', cherry: '#ff1f3d', trim: '#32c8ff', dark: '#8a1a5a' }
    : { main: '#ff2f7d', main2: '#ff5c9c', frost: '#ffffff', sponge: '#ffb84a', cherry: '#ff1f3d', trim: '#2fffc4', dark: '#8a103e' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = pal.sponge; ctx.fill();
    ctx.save(); ctx.clip();
    // Крем-глазурь сверху с потёками.
    ctx.fillStyle = pal.main;
    ctx.beginPath();
    ctx.moveTo(-36, -34); ctx.lineTo(32, -32); ctx.lineTo(30, -14);
    for (let i = 0; i < 7; i++) {
      const xa = 30 - i * 10;
      ctx.quadraticCurveTo(xa - 5, -6 - (i % 2) * 3, xa - 10, -14);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-18, -24, 12, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Полоска бисквита и посыпка.
    ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-30, 4); ctx.quadraticCurveTo(-6, 9, 26, 3); ctx.stroke();
    pcSprinkles(ctx, -28, -12, 24, 8, 12, 301 + variant, ['#ffffff', '#ffe23f', '#32c8ff', '#2fffc4', '#ff45a8']);
    // Бант-конфета на груди.
    pcBow(ctx, 10, -13, 0.95, pal.trim, pal.dark, pal.cherry);
    pcCherry(ctx, -16, 2, 3.6);
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.main, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1.05);
    skirt(); ctx.fillStyle = pal.sponge; ctx.fill();
    ctx.save(); ctx.clip();
    // Ярус-крем с потёками.
    ctx.fillStyle = pal.main2;
    ctx.beginPath();
    ctx.moveTo(-50, -4); ctx.lineTo(45, -4); ctx.lineTo(40, 10);
    for (let i = 0; i < 8; i++) {
      const xa = 40 - i * 11.5;
      ctx.quadraticCurveTo(xa - 5.5, 17 + (i % 2) * 4, xa - 11.5, 9);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-16, 1, 20, 5, -0.12, 0, Math.PI * 2); ctx.fill();
    // Второй кремовый ярус с белыми потёками.
    ctx.fillStyle = pal.frost;
    ctx.beginPath();
    ctx.moveTo(-48, 11); ctx.lineTo(42, 9); ctx.lineTo(40, 17);
    for (let i = 0; i < 7; i++) {
      const xa = 40 - i * 12.5;
      ctx.quadraticCurveTo(xa - 6, 23 + (i % 2) * 3, xa - 12.5, 16);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; ctx.stroke();
    // Вишни и посыпка.
    pcSprinkles(ctx, -36, 4, 30, 18, 14, 321 + variant, ['#ff1f3d', '#32c8ff', '#ffe23f', '#2fffc4', '#ffffff']);
    pcCherry(ctx, -28, 12, 4.4);
    pcCherry(ctx, -10, 17, 4.2);
    pcCherry(ctx, 14, 14, 4.4);
    pcCherry(ctx, 26, 9, 3.6);
    if (variant === 2) {
      pcLollipop(ctx, -38, 8, 6.8, 0.4, '#2fffc4', '#ff2f7d');
      pcLollipop(ctx, 33, 8, 6.2, -0.4, '#ffe23f', '#ff1f3d');
    }
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-4, -33);
    ctx.rotate(Math.sin(elapsed * 1.8) * 0.03);
    // Кремовая шапочка-пирожное с вишней и свечкой-конфетой.
    ctx.fillStyle = pal.frost; ctx.strokeStyle = pal.dark; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.quadraticCurveTo(-12, -10, 0, -11);
    ctx.quadraticCurveTo(12, -10, 14, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Потёки крема.
    ctx.fillStyle = pal.main2;
    for (let i = 0; i < 4; i++) pcDot(ctx, -9 + i * 6, 1, 3.2, pal.main2, pal.dark, 1);
    // Полосы-карамель.
    ctx.strokeStyle = pal.cherry; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-8, -5); ctx.quadraticCurveTo(0, -9, 8, -5); ctx.stroke();
    // Вишня сверху.
    pcCherry(ctx, 0, -17, 5.4);
    // Боковые бантики.
    pcBow(ctx, 15, -22, 0.62, pal.trim, pal.dark, '#ffe23f');
    pcBow(ctx, -16, -20, 0.58, '#ffe23f', pal.dark, pal.cherry);
    pcGlitter(ctx, -18, -12, 12, -2, 4, 341, '#ffffff');
    ctx.restore();
  }
}

function pcRainbow(ctx, layer, variant, elapsed) {
  const rainbow = ['#ff1f2e', '#ff8a1f', '#ffe81f', '#29d948', '#1fa8ff', '#8a3dff'];
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = '#1fa8ff'; ctx.fill();
    ctx.save(); ctx.clip();
    // Радужный плащ-фантик (диагональные полосы).
    pcRainbowStripes(ctx, -40, -40, 32, 16, rainbow, 10);
    // Облако на груди и молния.
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#4b6b8f'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, -20, 13, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    pcDot(ctx, -8, -19, 6.2, '#ffffff', '#4b6b8f', 1.1);
    pcDot(ctx, 8, -19, 6.2, '#ffffff', '#4b6b8f', 1.1);
    ctx.restore();
    ctx.strokeStyle = '#1a3f7a'; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Молния-брошь и облачный бант.
    pcBolt(ctx, 10, -12, 8.4, '#ffe81f', '#8a5a00');
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 10, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    // Радужные хвостики фантика (пристыкованы к юбке, основание под юбкой).
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, '#1fa8ff', '#1a3f7a', 'rgba(255,255,255,0.7)', rainbow);
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    skirt(); ctx.fillStyle = '#1fa8ff'; ctx.fill();
    ctx.save(); ctx.clip();
    // Вертикальные радужные клинья.
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = rainbow[i];
      ctx.beginPath();
      ctx.moveTo(-34 + i * 11, -4);
      ctx.lineTo(-34 + (i + 1) * 11, -4);
      ctx.lineTo(-46 + (i + 1) * 13.6, 30);
      ctx.lineTo(-46 + i * 13.6, 30);
      ctx.closePath(); ctx.fill();
    }
    // Белое облако-оборка по подолу.
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let i = 0; i < 8; i++) pcDot(ctx, -38 + i * 10.4, 18 + (i % 2) * 1.5, 6.2, '#ffffff', 'rgba(75,107,143,0.5)', 1);
    ctx.restore();
    skirt(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
    skirt(); ctx.strokeStyle = '#1a3f7a'; ctx.lineWidth = 2; ctx.stroke();
    // Молнии и облачка.
    pcBolt(ctx, -26, 10, 7.2, '#ffe81f', '#8a5a00');
    pcBolt(ctx, 16, 9, 7.8, '#ffe81f', '#8a5a00');
    pcDot(ctx, 0, 13, 5.2, '#ffffff', '#4b6b8f', 1);
    pcGlitter(ctx, -38, 0, 32, 16, 8, 401 + variant, '#ffffff');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-4, -34);
    ctx.rotate(Math.sin(elapsed * 1.7) * 0.025);
    // Радужная повязка с облаком и молнией.
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = rainbow[i]; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-19 + i * 6.4, 3 - i * 0.5); ctx.quadraticCurveTo(0, -8 + i * 0.2, 15, 2 - i * 0.4); ctx.stroke();
    }
    // Облако-помпон.
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#4b6b8f'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -9, 11, 6.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    pcDot(ctx, -8, -8, 5.4, '#ffffff', '#4b6b8f', 1.2);
    pcDot(ctx, 8, -8, 5.4, '#ffffff', '#4b6b8f', 1.2);
    pcBolt(ctx, 0, -10, 7.4, '#ffe81f', '#8a5a00');
    pcGlitter(ctx, -18, -22, 16, -10, 5, 421, '#ffffff');
    ctx.restore();
  }
}

function pcFluttershy(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#ff87c7', main2: '#ffb3dc', trim: '#ffe86b', mint: '#7dffcf', dark: '#8a3a66', center: '#ffd23f' }
    : { main: '#6ff5c4', main2: '#b0ffe3', trim: '#ff87c7', mint: '#ffe86b', dark: '#1c7a5a', center: '#ff5fa8' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = pal.main; ctx.fill();
    ctx.save(); ctx.clip();
    // Лепестки-переливы.
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? pal.trim : pal.mint;
      ctx.beginPath(); ctx.ellipse(-28 + i * 15, 2 - (i % 2) * 8, 10, 15, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Бабочка-брошь на груди.
    pcButterfly(ctx, 10, -13, 8.4, pal.trim, '#ffffff', 0.12);
    // Цветочная отделка.
    pcFlower(ctx, -20, -12, 4.6, '#ffffff', pal.center);
    pcFlower(ctx, 22, -22, 4.2, pal.trim, pal.center);
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.trim, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    skirt(); ctx.fillStyle = pal.main2; ctx.fill();
    ctx.save(); ctx.clip();
    // Ярусы лепестков.
    ctx.fillStyle = pal.main;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.ellipse(-38 + i * 12, 10 + (i % 2) * 3, 9, 12, 0.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = pal.trim;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(-33 + i * 13, 20, 9, 9, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-12, 2, 20, 5, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = pal.dark; ctx.lineWidth = 2; ctx.stroke();
    // Цветы и бабочки.
    pcFlower(ctx, -26, 8, 5.0, '#ffffff', pal.center);
    pcFlower(ctx, -6, 13, 4.4, pal.trim, pal.center);
    pcFlower(ctx, 15, 8, 5.2, '#ffffff', pal.center);
    pcFlower(ctx, 28, 14, 4.0, pal.mint, pal.center);
    pcButterfly(ctx, -14, 4, 4.4, pal.mint, '#ffffff', -0.3);
    pcButterfly(ctx, 21, 16, 4.0, pal.trim, '#ffffff', 0.3);
    pcGlitter(ctx, -38, 0, 32, 18, 7, 501 + variant, '#ffffff');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-3, -34);
    ctx.rotate(Math.sin(elapsed * 1.5) * 0.02);
    // Веночек из цветов (полудуга, причёску не ломает).
    const arc = [[-15, 2, 4.4, '#ff87c7'], [-8, -4, 4.8, '#ffe86b'], [0, -6, 5.0, '#ffffff'], [8, -4, 4.8, '#7dffcf'], [15, 2, 4.4, '#ff87c7']];
    ctx.strokeStyle = '#2e9e5a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-17, 3); ctx.quadraticCurveTo(0, -12, 17, 3); ctx.stroke();
    for (const [fx, fy, fr, fc] of arc) pcFlower(ctx, fx, fy, fr, fc, pal.center);
    // Бабочка-бант на макушке.
    pcButterfly(ctx, 0, -11, 7.6, pal.trim, pal.main, 0.05);
    pcGlitter(ctx, -16, -20, 14, -8, 4, 521, '#ffffff');
    ctx.restore();
  }
}

function pcRarity(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#bfe9ff', main2: '#8fd8ff', trim: '#9b5cff', accent: '#ffffff', dark: '#2f4f9e', ruffle: '#eaf9ff', gem: '#5fe0ff' }
    : { main: '#d7c7ff', main2: '#b09cff', trim: '#ff7ad9', accent: '#ffffff', dark: '#3d2a8a', ruffle: '#f4edff', gem: '#ff8ae0' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = pal.main; ctx.fill();
    ctx.save(); ctx.clip();
    // Гранёные ромбы-бриллианты.
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 4; j++) {
        const dx = -30 + i * 12 + (j % 2) * 6;
        const dy = -26 + j * 10;
        ctx.fillStyle = (i + j) % 2 ? pal.accent : pal.main2;
        ctx.beginPath(); ctx.moveTo(dx, dy - 5); ctx.lineTo(dx + 5, dy); ctx.lineTo(dx, dy + 5); ctx.lineTo(dx - 5, dy); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Фиолетовая лента-пояс.
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-30, 1); ctx.quadraticCurveTo(-6, 9, 25, 1); ctx.stroke();
    // Бриллиантовая брошь.
    pcDiamond(ctx, 10, -13, 7.4, pal.accent, pal.gem, pal.dark);
    pcGlitter(ctx, -26, -26, 22, 6, 6, 601 + variant, '#ffffff');
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.trim, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    skirt(); ctx.fillStyle = pal.main2; ctx.fill();
    ctx.save(); ctx.clip();
    // Крупные грани.
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? pal.accent : pal.main;
      const x = -44 + i * 11;
      ctx.beginPath(); ctx.moveTo(x + 5.5, -4); ctx.lineTo(x + 11, 30); ctx.lineTo(x, 30); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 20, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = pal.ruffle; ctx.lineWidth = 4.2; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
    skirt(); ctx.strokeStyle = pal.dark; ctx.lineWidth = 2; ctx.stroke();
    // Жемчуг по подолу.
    for (let i = 0; i < 8; i++) pcDot(ctx, -40 + i * 10, 20 + (i % 2) * 1.5, 2.4, '#ffffff', 'rgba(61,42,138,0.5)', 0.9);
    // Бриллианты и искры.
    for (const [dx, dy, ds] of [[-28, 8, 5.6], [-4, 13, 4.6], [18, 8, 5.8], [30, 15, 3.6]]) {
      pcDiamond(ctx, dx, dy, ds, pal.accent, pal.gem, pal.dark);
    }
    pcGlitter(ctx, -38, 0, 32, 18, 10, 621 + variant, '#ffffff');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-3, -34);
    ctx.rotate(Math.sin(elapsed * 1.6) * 0.02);
    // Бриллиантовая тиара (рог слева/справа свободен).
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(0, -7, 13, 1); ctx.stroke();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-14, 3.2); ctx.quadraticCurveTo(0, -5.8, 13, 2.2); ctx.stroke();
    pcDiamond(ctx, 0, -6, 8.6, pal.accent, pal.gem, pal.dark);
    pcDiamond(ctx, -12, -1, 4.6, pal.accent, pal.gem, pal.dark);
    pcDiamond(ctx, 12, -1, 4.6, pal.accent, pal.gem, pal.dark);
    pcGlitter(ctx, -14, -18, 14, -2, 5, 641, '#ffffff');
    ctx.restore();
  }
}

function pcApplejack(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#ff2a3a', main2: '#ff5a66', trim: '#1fb84a', accent: '#ffd23f', dark: '#8a0f1e', ruffle: '#fff5e8' }
    : { main: '#ffb020', main2: '#ffc95a', trim: '#e03535', accent: '#fff5e8', dark: '#8a4a00', ruffle: '#fff5e8' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = variant === 1 ? '#fff5e8' : pal.main; ctx.fill();
    ctx.save(); ctx.clip();
    if (variant === 1) pcGingham(ctx, -40, -40, 34, 16, 9, pal.main);
    else {
      // Карамельные потёки и яблоки.
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 3;
      for (let i = -30; i < 30; i += 11) { ctx.beginPath(); ctx.moveTo(i, -34); ctx.lineTo(i + 8, 16); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 11, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Зелёная лента и яблочный бант на груди.
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-6, 9, 25, 1); ctx.stroke();
    pcBow(ctx, 9, -13, 0.95, pal.trim, '#0a5e27', '#ff2a3a');
    pcApple(ctx, 9, -13, 3.6, '#ff2233', '#35c04a');
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.main, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    // Юбка-фантик: клетка (гингем) или карамель с яблоками.
    skirt(); ctx.fillStyle = variant === 1 ? '#fff5e8' : pal.main2; ctx.fill();
    ctx.save(); ctx.clip();
    if (variant === 1) pcGingham(ctx, -46, -4, 38, 30, 10, pal.main);
    else {
      for (let i = -40; i < 40; i += 13) {
        ctx.fillStyle = i % 2 ? '#ffe08a' : pal.main;
        ctx.beginPath(); ctx.moveTo(i, -4); ctx.lineTo(i + 8, -4); ctx.lineTo(i + 14, 30); ctx.lineTo(i + 4, 30); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 20, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = variant === 1 ? pal.trim : pal.accent; ctx.lineWidth = 4.0; ctx.globalAlpha = 0.95; ctx.stroke(); ctx.globalAlpha = 1;
    skirt(); ctx.strokeStyle = pal.dark; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const xa = -44 + (80 / 7) * i;
      ctx.fillStyle = variant === 1 ? pal.ruffle : pal.trim; ctx.strokeStyle = pal.dark; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(xa + 40 / 7, 20, 40 / 7 * 0.46, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    // Яблоки и блёстки.
    pcApple(ctx, -26, 8, 5.6, '#ff2233', '#35c04a');
    pcApple(ctx, -2, 14, 5.0, '#ff2233', '#35c04a');
    pcApple(ctx, 20, 8, 5.8, '#ff2233', '#35c04a');
    pcGlitter(ctx, -38, 0, 32, 16, 6, 701 + variant, '#ffe23f');
    ctx.restore();
  }
  // 'head': шляпу Эпплджек не трогаем — костюм только на корпусе и юбке.
}

function pcCadence(ctx, layer, variant, elapsed) {
  const pal = variant === 1
    ? { main: '#ff4fa3', main2: '#ff84c2', trim: '#ffd23f', accent: '#fff0f6', dark: '#8a1450', ruffle: '#ffffff', heart: '#ff1f6e' }
    : { main: '#ff2f8e', main2: '#ff6cc0', trim: '#ffe066', accent: '#ffd1ea', dark: '#8a0f52', ruffle: '#fff0f8', heart: '#ffe066' };
  if (layer === 'body') {
    ctx.save();
    pcTorsoPath(ctx);
    ctx.fillStyle = pal.main; ctx.fill();
    ctx.save(); ctx.clip();
    // Золотые завитки и сердечки.
    for (const [hx, hy, hs] of [[-24, -18, 4.4], [-12, -2, 3.6], [20, -10, 4.2], [16, 4, 3.2], [-24, 4, 3.2]]) {
      pcHeartPath(ctx, hx, hy, hs); ctx.fillStyle = pal.accent; ctx.fill();
      ctx.strokeStyle = 'rgba(138,20,80,0.35)'; ctx.lineWidth = 0.9; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath(); ctx.ellipse(-18, -22, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.2; pcTorsoPath(ctx); ctx.stroke();
    // Золотая оторочка.
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-30, 1); ctx.quadraticCurveTo(-6, 9, 25, 1); ctx.stroke();
    // Сердце-брошь с золотом.
    pcHeartPath(ctx, 10, -13, 8.4); ctx.fillStyle = '#ff1f6e'; ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 2.0; ctx.stroke();
    pcGloss(ctx, 7, -16, 2.4, 1.3, -0.4, 0.7);
    ctx.restore();
  } else if (layer === 'skirt') {
    ctx.save();
    for (const side of [-1, 1]) pcWrapperTail(ctx, side, pal.main, pal.dark, 'rgba(255,255,255,0.7)');
    const skirt = () => pcWrapperSkirtPath(ctx, 1, 1);
    skirt(); ctx.fillStyle = pal.main2; ctx.fill();
    ctx.save(); ctx.clip();
    // Яркие полосы и сердечки.
    ctx.fillStyle = pal.main;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 16 - 2, -4); ctx.lineTo(i * 16 + 2, -4); ctx.lineTo(i * 22 + 8, 30); ctx.lineTo(i * 22 - 8, 30); ctx.closePath(); ctx.fill();
    }
    for (const [hx, hy, hs] of [[-28, 7, 5.0], [-6, 13, 4.4], [16, 8, 5.2], [28, 15, 3.6]]) {
      pcHeartPath(ctx, hx, hy, hs); ctx.fillStyle = pal.accent; ctx.fill();
      ctx.strokeStyle = pal.dark; ctx.lineWidth = 0.9; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-14, 3, 20, 5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    skirt(); ctx.strokeStyle = pal.ruffle; ctx.lineWidth = 4.2; ctx.globalAlpha = 0.92; ctx.stroke(); ctx.globalAlpha = 1;
    skirt(); ctx.strokeStyle = pal.trim; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const xa = -44 + (80 / 7) * i;
      ctx.fillStyle = pal.ruffle; ctx.strokeStyle = pal.dark; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(xa + 40 / 7, 20, 40 / 7 * 0.46, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    pcGlitter(ctx, -38, 0, 32, 18, 9, 801 + variant, '#ffe066');
    ctx.restore();
  } else if (layer === 'head') {
    ctx.save();
    ctx.translate(-3, -34);
    ctx.rotate(Math.sin(elapsed * 1.6) * 0.02);
    // Золотая тиара с сердцем (рог и крылья не задеты).
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(0, -7, 13, 1); ctx.stroke();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-14, 3.2); ctx.quadraticCurveTo(0, -5.8, 13, 2.2); ctx.stroke();
    pcHeartPath(ctx, 0, -5, 8.4); ctx.fillStyle = '#ff1f6e'; ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.8; ctx.stroke();
    pcGloss(ctx, -2.5, -8, 2.2, 1.2, -0.4, 0.7);
    pcHeartPath(ctx, -12, -1, 4.0); ctx.fillStyle = '#ff84c2'; ctx.fill();
    ctx.strokeStyle = '#8a1450'; ctx.lineWidth = 0.9; ctx.stroke();
    pcHeartPath(ctx, 12, -1, 4.0); ctx.fillStyle = '#ff84c2'; ctx.fill();
    ctx.strokeStyle = '#8a1450'; ctx.lineWidth = 0.9; ctx.stroke();
    pcGlitter(ctx, -14, -18, 14, -2, 5, 821, '#ffffff');
    ctx.restore();
  }
}

/** Диспетчер индивидуальных костюмов. */
function pcIndividual(ctx, layer, elapsed, id, variant) {
  if (id === 'twilight') pcTwilight(ctx, layer, variant, elapsed);
  else if (id === 'pinkie') pcPinkie(ctx, layer, variant, elapsed);
  else if (id === 'rainbow') pcRainbow(ctx, layer, variant, elapsed);
  else if (id === 'fluttershy') pcFluttershy(ctx, layer, variant, elapsed);
  else if (id === 'rarity') pcRarity(ctx, layer, variant, elapsed);
  else if (id === 'applejack') pcApplejack(ctx, layer, variant, elapsed);
  else if (id === 'cadance') pcCadence(ctx, layer, variant, elapsed);
}

/**
 * Главная точка входа для PonyRenderer: рисует один слой костюма.
 * opts = { set: 'candy'|'gnome'|'individual', variant: 1..3, id?: 'twilight' и т.д. }
 */
export function drawPonyCostume(ctx, layer, pony, elapsed, opts) {
  if (!opts) return;
  if (opts.set === 'candy') {
    if (layer === 'body') pcCandyBody(ctx, opts.variant);
    else if (layer === 'skirt') pcCandySkirt(ctx, opts.variant);
    else if (layer === 'head') pcCandyHead(ctx, opts.variant, elapsed);
  } else if (opts.set === 'gnome') {
    if (layer === 'body') pcGnomeBody(ctx, opts.variant);
    else if (layer === 'skirt') pcGnomeSkirt(ctx, opts.variant);
    else if (layer === 'head') pcGnomeHead(ctx, opts.variant, elapsed);
  } else if (opts.set === 'individual') {
    pcIndividual(ctx, layer, elapsed, opts.id, opts.variant || 1);
  }
}

/**
 * Спайк рисуется отдельным силуэтом (не _drawUnifiedRig), поэтому его костюм
 * «дракон-гном» накладывается поверх в тех же модельных координатах (основание y=0).
 * opts = { set: 'spikeGnome', variant: 1|2 }
 */
export function drawSpikeCostume(ctx, elapsed, opts) {
  if (!opts || opts.set !== 'spikeGnome') return;
  const variant = opts.variant || 1;
  const hat = variant === 1 ? '#ff1f2e' : '#e8142c';
  const hatDark = variant === 1 ? '#8f0d18' : '#7e0a16';
  const vest = variant === 1 ? '#16b04a' : '#1f9e3c';
  const vestDark = variant === 1 ? '#0a5e27' : '#0d5a1f';
  const trim = '#ffd23f';
  const wob = Math.sin(elapsed * 1.6) * 0.025;
  ctx.save();
  // Зелёный камзол на туловище (гребень и хвост остаются видны).
  ctx.beginPath();
  ctx.moveTo(-10, -56);
  ctx.quadraticCurveTo(4, -62, 20, -54);
  ctx.quadraticCurveTo(28, -46, 26, -30);
  ctx.lineTo(24, -12);
  ctx.quadraticCurveTo(8, -6, -8, -12);
  ctx.quadraticCurveTo(-16, -30, -10, -56);
  ctx.closePath();
  ctx.fillStyle = vest; ctx.fill();
  ctx.strokeStyle = vestDark; ctx.lineWidth = 2; ctx.stroke();
  // Золотая окантовка и пуговицы.
  ctx.strokeStyle = trim; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-6, -54); ctx.quadraticCurveTo(2, -46, -2, -14); ctx.stroke();
  for (let i = 0; i < 3; i++) pcDot(ctx, 6 - i * 0.5, -48 + i * 9, 2.4, trim, vestDark, 1);
  // Ремень с пряжкой.
  ctx.fillStyle = '#6b3a1e'; ctx.strokeStyle = '#2f180c'; ctx.lineWidth = 1.4;
  pcRR(ctx, -12, -24, 38, 8, 2.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = trim; ctx.strokeStyle = '#7a5300'; ctx.lineWidth = 1.3;
  pcRR(ctx, 4, -25, 11, 10, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b3a1e'; pcRR(ctx, 7, -21.5, 5, 3.4, 1); ctx.fill();
  // Седая борода под мордочкой (глаз и рот не закрывает).
  ctx.fillStyle = '#f4f5f8'; ctx.strokeStyle = '#8b909e'; ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(8, -58);
  ctx.bezierCurveTo(10, -46, 16, -38, 24, -38);
  ctx.bezierCurveTo(30, -34, 36, -40, 34, -48);
  ctx.bezierCurveTo(33, -54, 30, -58, 26, -59);
  ctx.bezierCurveTo(20, -54, 14, -54, 8, -58);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c8ccd8'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(15, -55); ctx.quadraticCurveTo(18, -47, 23, -43); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -55); ctx.quadraticCurveTo(27, -48, 31, -45); ctx.stroke();
  // Красный колпак с меховым отворотом и помпоном (поверх гребня, но не вместо него).
  ctx.save();
  ctx.translate(5, -96);
  ctx.rotate(wob);
  ctx.fillStyle = hat; ctx.strokeStyle = hatDark; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 3);
  ctx.quadraticCurveTo(-12, -14, variant === 2 ? 20 : 0, variant === 2 ? -18 : -26);
  ctx.quadraticCurveTo(10, -13, 17, 3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-6, -9, 4, 7, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = '#b9b2a2'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.roundRect(-18, -3, 36, 8.5, 4.2); ctx.fill(); ctx.stroke();
  const pomX = variant === 2 ? 20 : 0;
  const pomY = variant === 2 ? -21 : -29;
  pcDot(ctx, pomX, pomY, 5.0, '#fff8ec', '#b9b2a2', 1.5);
  ctx.restore();
  if (variant === 2) {
    pcDot(ctx, 18, -100, 2.8, '#ff1f3a', '#8b0f24', 1);
    pcDot(ctx, 23, -98, 2.6, '#ff1f3a', '#8b0f24', 1);
    ctx.fillStyle = '#1f9e3c'; ctx.strokeStyle = '#0d5a1f'; ctx.lineWidth = 0.9;
    for (const [lx, ly, a] of [[13, -103, -0.5], [27, -102, 0.5]]) {
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 2.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Зафиксированные индивидуальные варианты (выбор пользователя по витрине).
 * Играбельные всегда получают этот вариант (не рандом).
 */
export const PONY_COSTUME_FIXED = Object.freeze({
  twilight: 1,
  pinkie: 2,
  rainbow: 2,
  fluttershy: 2,
  rarity: 2,
  applejack: 2,
  cadence: 2,
  spike: 1,
});

/** FNV-1a: стабильный хэш строки id + seed (без Math.random в рендере). */
function pcSeedHash(str, seed) {
  let h = (2166136261 ^ (seed >>> 0)) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Костюм для пони по правилам:
 *  - играбельные (def.isNPC !== true): зафиксированный индивидуальный вариант;
 *    Спайк — spikeGnome (drawSpikeCostume), остальные — individual;
 *  - NPC: общий костюм по gender (female → candy, male → gnome),
 *    вариант = hash(id + '|' + set, seed) % 3 + 1 (стабилен до смены seed);
 *  - Дискорд: male → gnome, но силуэт отдельный → set 'discordGnome' (колпак + борода).
 */
export function resolvePonyCostume(pony, seed) {
  if (!pony) return null;
  const id = pony.id;
  const def = pony.def || {};
  if (id === 'spike' && def.isNPC !== true) {
    return { set: 'spikeGnome', variant: PONY_COSTUME_FIXED.spike };
  }
  if (def.isNPC !== true && PONY_COSTUME_FIXED[id]) {
    return { set: 'individual', id, variant: PONY_COSTUME_FIXED[id] };
  }
  const gender = def.gender;
  if (gender !== 'female' && gender !== 'male') return null;
  const set = gender === 'male' ? 'gnome' : 'candy';
  const variant = (pcSeedHash(String(id) + '|' + set, seed) % 3) + 1;
  if (id === 'discord') return { set: 'discordGnome', variant };
  return { set, variant };
}

/**
 * Дискорд (отдельный силуэт, координаты NPCSilhouetteRenderer: копыта y = 0, взгляд вправо):
 * гномий красный колпак с меховым отворотом и помпоном + седая борода с усами.
 * opts = { set: 'discordGnome', variant: 1..3 }
 */
export function drawDiscordGnome(ctx, elapsed, opts) {
  if (!opts) return;
  const pal = PC_GNOME_PALS[((opts.variant || 1) - 1) % PC_GNOME_PALS.length];
  const wob = Math.sin(elapsed * 1.6) * 0.025;
  ctx.save();
  // Седая борода под мордочкой (глаз и рот не закрывает).
  ctx.fillStyle = '#f4f5f8'; ctx.strokeStyle = '#8b909e'; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(30, -110);
  ctx.bezierCurveTo(34, -98, 36, -86, 40, -80);
  ctx.bezierCurveTo(44, -74, 50, -78, 51, -86);
  ctx.bezierCurveTo(55, -88, 57, -96, 54, -104);
  ctx.bezierCurveTo(48, -102, 40, -108, 30, -110);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c8ccd8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(38, -100); ctx.quadraticCurveTo(40, -90, 43, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, -101); ctx.quadraticCurveTo(48, -92, 49, -87); ctx.stroke();
  // Усы над губой.
  ctx.fillStyle = '#f4f5f8'; ctx.strokeStyle = '#8b909e'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(37, -111, 6.2, 2.6, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(47, -112, 5.4, 2.4, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Красный колпак с отворотом и помпоном.
  ctx.save();
  ctx.translate(14, -136);
  ctx.rotate(wob);
  ctx.fillStyle = pal.hat; ctx.strokeStyle = pal.hatDark; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, 3);
  ctx.quadraticCurveTo(-10, -14, 4, -28);
  ctx.quadraticCurveTo(12, -12, 18, 3);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.36)';
  ctx.beginPath(); ctx.ellipse(-5, -10, 3.4, 6.4, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = '#b9b2a2'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-18, -3, 38, 7.5, 3.8); ctx.fill(); ctx.stroke();
  pcDot(ctx, 4, -30, 4.6, '#fff8ec', '#b9b2a2', 1.3);
  ctx.restore();
  ctx.restore();
}

/** Наборы для витрины art-preview (подписи и параметры). */
export const PONY_COSTUME_SHOWCASE = Object.freeze({
  candy: { label: 'Девочка-конфетка', variants: 3 },
  gnome: { label: 'Мальчик-гномик', variants: 3 },
  individual: { label: 'Индивидуальные', variants: 2 },
});
