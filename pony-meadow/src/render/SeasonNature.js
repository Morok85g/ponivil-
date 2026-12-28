/**
 * Сезонная природная графика: голые ветки со снегом, объёмные сугробы,
 * снежные полосы/шапки на крышах и подоконниках, статичные опавшие листья и цветочные облачка.
 * Все функции чистые (рисуют в переданный ctx); цвета берутся из HEX-палитр.
 * IIFE-совместимо: имена экспортов уникальны и не пересекаются с другими модулями.
 */
import { lerpColor, colorAlpha } from './colorUtils.js';

/** Цвета снега с поправкой на ночь (бело-голубоватый, с тенью). */
export function seasonSnowTone(night = 0) {
  const n = Math.max(0, Math.min(1, night || 0));
  return {
    light: lerpColor('#ffffff', '#b6c2dc', n * 0.5),
    mid: lerpColor('#e7f1fc', '#909ebc', n * 0.5),
    shade: lerpColor('#b3cbe5', '#62708d', n * 0.5),
    glint: lerpColor('#ffffff', '#dde7f7', n * 0.4),
  };
}

/** Детерминированный 0..1 по двум целым (без Math.random). */
function seasonRand(i, j) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Точка квадратичной кривой (p0, p1, p2) при t. */
function seasonQuadAt(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

/** Единичное направление (касательная) квадратичной кривой при t. */
function seasonQuadTan(p0, p1, p2, t) {
  const u = 1 - t;
  const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return [dx / len, dy / len];
}

/**
 * Цельное голое дерево: ствол (сужается к развилке) → 5–7 толстых веток от развилки →
 * ветки 2-го/3-го уровня → тонкие веточки. Кончики веток целятся в эллипс кроны
 * (crownCY/crownRY/spread), поэтому скелет повторяет объём и силуэт летней кроны.
 * Силуэт уникален по seed. Снег лежит полосами на верхней стороне веток и мягкими
 * комочками на кончиках. Координаты локальные: земля y = 0, вверх — отрицательные y.
 * opts: forkY, height, spread, crownCY, crownRY, crownCX, forkSpan, forkRise, baseHalfW,
 *       topHalfW, lean, noTrunk, trunkOnly, seed, bark, night, alpha, snow.
 */
export function drawSeasonBareTree(ctx, opts) {
  const o = opts || {};
  const alpha = Math.max(0, Math.min(1, o.alpha ?? 1));
  const snow = Math.max(0, Math.min(1, o.snow ?? 0));
  if (alpha <= 0.01 && snow <= 0.01) return;
  const seed = Math.abs(o.seed | 0) || 1;
  const rnd = (k) => seasonRand(seed * 131 + 11, k * 29 + 7);
  const night = o.night || 0;
  const bark = o.bark || '#6a4a30';
  const forkX = o.lean || 0;
  const forkY = o.forkY ?? -180;
  const height = o.height ?? 170;
  const spread = o.spread ?? 110;
  const baseHalfW = o.baseHalfW ?? 26;
  const topHalfW = o.topHalfW ?? 14;
  const branches = [];

  if (!o.noTrunk) {
    const bend = (rnd(1) - 0.5) * baseHalfW * 0.5;
    if (o.trunkOnly) {
      branches.push({
        p0: [0, 0], p1: [bend - 3, forkY * 0.54], p2: [forkX, forkY],
        w0: baseHalfW * 2, w1: topHalfW * 2, level: 0, len: -forkY,
      });
    } else {
      // Ствол из двух плавных изгибов; к развилке заметно сужается.
      const midX = forkX * 0.45 + bend * 0.5;
      const midY = forkY * 0.52;
      const midW = (baseHalfW * 2) * 0.6 + (topHalfW * 2) * 0.4;
      branches.push({
        p0: [0, 0], p1: [bend, midY * 1.06], p2: [midX, midY],
        w0: baseHalfW * 2, w1: midW, level: 0, len: Math.abs(midY),
      });
      branches.push({
        p0: [midX, midY], p1: [forkX - bend * 0.3, forkY * 0.78], p2: [forkX, forkY],
        w0: midW, w1: topHalfW * 2, level: 0, len: Math.abs(forkY - midY),
      });
    }
  }

  if (!o.trunkOnly) {
    // Эллипс кроны, который должен повторять скелет веток.
    const cx = forkX + (o.crownCX ?? 0);
    const cy = forkY + (o.crownCY ?? -height * 0.5);
    const rx = Math.max(10, spread);
    const ry = Math.max(10, o.crownRY ?? height * 0.5);
    const forkSpan = Math.max(0, o.forkSpan ?? topHalfW * 1.1);
    const forkRise = o.forkRise ?? Math.min(14, Math.max(0, -forkY * 0.05));
    // Точка на границе кроны под углом ang (0 — вверх) и коэффициентом радиуса rf.
    const edge = (ang, rf) => [cx + Math.sin(ang) * rx * rf, cy - Math.cos(ang) * ry * rf];
    const clampCrown = (p, rf) => {
      const ux = (p[0] - cx) / rx, uy = (p[1] - cy) / ry;
      const d2 = ux * ux + uy * uy;
      if (d2 <= rf * rf) return p;
      const s = rf / Math.sqrt(d2);
      return [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s];
    };
    // Дочерняя ветвь от точки t родителя к целевому кончику (лёгкая дуга, сужение).
    const attach = (parent, t, tip, wScale, level, bend) => {
      const S = seasonQuadAt(parent.p0, parent.p1, parent.p2, t);
      const dx = tip[0] - S[0], dy = tip[1] - S[1];
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 6) return null;
      const wAt = parent.w0 + (parent.w1 - parent.w0) * t;
      const w0 = Math.max(1.4, wAt * wScale);
      const w1 = Math.max(0.9, w0 * 0.34);
      const arc = (bend >= 0 ? 1 : -1) * Math.min(len * 0.11, 9);
      const p1 = [S[0] + dx * 0.5 - (dy / len) * arc, S[1] + dy * 0.5 + (dx / len) * arc];
      const br = { p0: S, p1, p2: tip, w0, w1, level, len };
      branches.push(br);
      return br;
    };

    // 1-й уровень: 5–7 толстых веток от верха ствола/развилки веером по всей кроне.
    const nPrim = 5 + Math.floor(rnd(2) * 2.99);
    const span = 1.08 + rnd(4) * 0.2;
    const skew = (rnd(5) - 0.5) * 0.18;
    const rootW = Math.max(5, topHalfW * 2 * (o.noTrunk ? 0.88 : 0.95));
    // Основание каждой основной ветки уходит НИЖЕ развилки — внутрь ствола (перекрытие
    // гарантировано, стык не «на кромке»).
    const rootOverlap = Math.min(
      o.noTrunk ? Math.max(10, topHalfW * 0.75) : Math.max(6, topHalfW * 0.5),
      Math.max(2, topHalfW * 0.8),
    );
    const prim = [];
    for (let i = 0; i < nPrim; i++) {
      const k = i + 1;
      const baseA = -span + (i / (nPrim - 1)) * span * 2;
      const a = Math.max(-1.36, Math.min(1.36, baseA + skew + (rnd(20 + k) - 0.5) * 0.14));
      const outer = Math.min(1, Math.abs(baseA) / span);
      const tip = edge(a, 0.86 + rnd(30 + k) * 0.1);
      const sx = forkX + (baseA < 0 ? -1 : 1) * outer * forkSpan * 0.9;
      const sy = forkY - (1 - outer) * forkRise + rootOverlap;
      const dx = tip[0] - sx, dy = tip[1] - sy;
      // Сначала поднимается от развилки, затем расходится в сторону кончика.
      const p1 = [sx + dx * 0.3, sy + dy * 0.76];
      const w0 = rootW * (0.5 + 0.24 * (1 - outer) + rnd(40 + k) * 0.12);
      const w1 = Math.max(1.8, w0 * 0.28);
      const br = { p0: [sx, sy], p1, p2: tip, w0, w1, level: 1, len: Math.hypot(dx, dy), ang: a };
      branches.push(br);
      prim.push(br);
    }

    // 2-й уровень: боковые ветви идут к границе кроны между основными ветками.
    const secs = [];
    for (let i = 0; i < prim.length; i++) {
      const parent = prim[i];
      const key = 100 + i * 17;
      const nSec = 2 + (rnd(key) > 0.65 ? 1 : 0);
      const flip = i % 2 === 0 ? 1 : -1;
      for (let j = 0; j < nSec; j++) {
        const side = (j % 2 === 0 ? 1 : -1) * flip;
        const t = Math.min(0.86, 0.34 + j * 0.15 + rnd(key + 3 + j) * 0.08);
        const a2 = Math.max(-1.46, Math.min(1.46, parent.ang + side * (0.24 + j * 0.12 + rnd(key + 7 + j) * 0.1)));
        const tip = edge(a2, 0.8 + rnd(key + 11 + j) * 0.16);
        const sec = attach(parent, t, tip, 0.62, 2, side);
        if (sec) secs.push({ br: sec, ang: a2, side, key: key + 13 + j * 29 });
      }
    }

    // 3-й уровень (внутри кроны) и тонкие веточки на концах.
    for (let i = 0; i < secs.length; i++) {
      const { br: sec, ang: a2, side, key } = secs[i];
      const nTer = 1 + (rnd(key) > 0.4 ? 1 : 0);
      for (let m = 0; m < nTer; m++) {
        const side2 = (m === 0 ? -side : side);
        const a3 = Math.max(-1.52, Math.min(1.52, a2 + side2 * (0.26 + rnd(key + 3 + m) * 0.2)));
        const tip3 = edge(a3, Math.min(0.97, 0.58 + m * 0.14 + rnd(key + 7 + m) * 0.18));
        const ter = attach(sec, 0.42 + m * 0.24 + rnd(key + 11 + m) * 0.06, tip3, 0.6, 3, side2);
        if (!ter) continue;
        const nTw = 1 + (rnd(key + 19 + m) > 0.35 ? 1 : 0);
        for (let q = 0; q < nTw; q++) {
          const tq = Math.min(0.92, 0.46 + q * 0.3 + rnd(key + 23 + m * 2 + q) * 0.12);
          const S = seasonQuadAt(ter.p0, ter.p1, ter.p2, tq);
          const [tx, ty] = seasonQuadTan(ter.p0, ter.p1, ter.p2, tq);
          const turn = (q === 0 ? -1 : 1) * side2 * (0.38 + rnd(key + 31 + m + q) * 0.42);
          const dxu = tx * Math.cos(turn) - ty * Math.sin(turn);
          const dyu = tx * Math.sin(turn) + ty * Math.cos(turn);
          const tl = Math.max(7, ry * (0.15 + rnd(key + 37 + q) * 0.13));
          const tipT = clampCrown([S[0] + dxu * tl, S[1] + dyu * tl], 0.97);
          if (tipT[1] > S[1] - 2) continue;
          attach(ter, tq, tipT, 0.56, 4, q === 0 ? 1 : -1);
        }
      }
    }
  }

  // ---- Отрисовка: каждая ветка — отдельный fill (на самопересечениях нет дырок/полукругов;
  // nonzero-заливка не «съедает» участки). Дочерние ветки рисуются раньше родительских,
  // ствол/развилка — последними, поэтому основания веток всегда перекрыты стволом/родителем.
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = bark;
  const samples = [];
  const N_BY_LEVEL = [10, 7, 5, 4, 3];
  for (let bi = 0; bi < branches.length; bi++) {
    const br = branches[bi];
    const N = N_BY_LEVEL[Math.min(4, br.level)] || 4;
    const half = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const [x, y] = seasonQuadAt(br.p0, br.p1, br.p2, t);
      const [tx, ty] = seasonQuadTan(br.p0, br.p1, br.p2, t);
      const w = br.w0 + (br.w1 - br.w0) * Math.pow(t, 0.85);
      half.push({ x, y, tx, ty, hw: Math.max(0.55, w * 0.5) });
    }
    // Устойчивая «верхняя» нормаль: вверх; для почти вертикальных веток — влево.
    let ux0 = -half[0].ty;
    let uy0 = half[0].tx;
    if (uy0 > 0.05 || (Math.abs(uy0) <= 0.05 && ux0 > 0)) { ux0 = -ux0; uy0 = -uy0; }
    for (let i = 0; i <= N; i++) {
      const h = half[i];
      let ux = -h.ty;
      let uy = h.tx;
      if (ux * ux0 + uy * uy0 < 0) { ux = -ux; uy = -uy; }
      h.ux = ux;
      h.uy = uy;
    }
    samples.push({ br, half, N, end: half[N] });
  }
  const levelOrder = [4, 3, 2, 1, 0];
  for (let li = 0; li < levelOrder.length; li++) {
    const lv = levelOrder[li];
    for (let si = 0; si < samples.length; si++) {
      const sm = samples[si];
      if (sm.br.level !== lv) continue;
      const { half, N } = sm;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const h = half[i];
        const px = h.x + h.ux * h.hw;
        const py = h.y + h.uy * h.hw;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (let i = N; i >= 0; i--) {
        const h = half[i];
        ctx.lineTo(h.x - h.ux * h.hw, h.y - h.uy * h.hw);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  // Скруглённые кончики всех веток (кроме ствола) — одним путём, дуги в одну сторону.
  ctx.beginPath();
  for (let si = 0; si < samples.length; si++) {
    const sm = samples[si];
    if (sm.br.level === 0) continue;
    const end = sm.end;
    const endR = Math.max(0.75, end.hw);
    ctx.moveTo(end.x + endR, end.y);
    ctx.arc(end.x, end.y, endR, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  if (snow > 0.02) {
    ctx.save();
    ctx.globalAlpha *= snow;
    const toneS = seasonSnowTone(night);
    // Снег — только вдоль верхней кромки веток и только выше основания (у ствола/развилки
    // снега нет, никаких полукругов на стыке). Каждая полоса — отдельный fill.
    for (let si = 0; si < samples.length; si++) {
      const { br, half, N, end } = samples[si];
      if (br.level === 0) continue;
      const tStart = br.level === 1 ? 0.26 : 0.16;
      const i0 = Math.max(1, Math.round(tStart * N));
      const span = Math.max(1, N - i0);
      const band = (lift) => {
        ctx.beginPath();
        for (let i = i0; i <= N; i++) {
          const h = half[i];
          const f = (i - i0) / span;
          const grow = Math.min(1, f * 3.0 + 0.12);
          const taper = Math.min(1, (1 - f) * 5 + 0.3);
          const th = h.hw * (0.26 + 0.2 * lift) * grow * taper;
          const off = h.hw * (0.62 + 0.16 * lift);
          const px = h.x + h.ux * (off + th);
          const py = h.y + h.uy * (off + th);
          if (i === i0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = N; i >= i0; i--) {
          const h = half[i];
          const f = (i - i0) / span;
          const grow = Math.min(1, f * 3.0 + 0.12);
          const taper = Math.min(1, (1 - f) * 5 + 0.3);
          const th = h.hw * 0.26 * lift * grow * taper;
          const off = h.hw * 0.5;
          ctx.lineTo(h.x + h.ux * (off - th), h.y + h.uy * (off - th));
        }
        ctx.closePath();
      };
      ctx.fillStyle = toneS.mid;
      band(1);
      ctx.fill();
      if (br.level <= 2) {
        ctx.fillStyle = colorAlpha(toneS.light, 0.84);
        band(0.48);
        ctx.fill();
      }
      // Мягкий снежный комочек на скруглённом кончике.
      const rx = Math.max(1.6, br.w1);
      const ry = Math.max(1.1, br.w1 * 0.64);
      const cx = end.x + end.ux * (end.hw * 0.5 + ry * 0.4);
      const cy = end.y + end.uy * (end.hw * 0.5 + ry * 0.4);
      const rot = Math.atan2(end.ty, end.tx);
      ctx.fillStyle = toneS.mid;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colorAlpha(toneS.light, 0.85);
      ctx.beginPath();
      ctx.ellipse(cx + end.ux * ry * 0.22, cy + end.uy * ry * 0.22, rx * 0.55, ry * 0.42, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Объёмный сугроб с мягкими краями: тень снизу, градиент «свет сверху → тень снизу», блик.
 * (x, y) — центр основания, rx/ry — полуоси.
 */
export function drawSeasonSnowBlob(ctx, x, y, rx, ry, night = 0, alpha = 1) {
  if (rx <= 0 || ry <= 0 || alpha <= 0.02) return;
  const tone = seasonSnowTone(night);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  // Мягкая тень под сугробом.
  ctx.save();
  ctx.translate(x, y + ry * 0.42);
  ctx.scale(1, Math.max(0.05, (ry / rx) * 0.62));
  const sg = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  sg.addColorStop(0, colorAlpha(tone.shade, 0.52));
  sg.addColorStop(0.68, colorAlpha(tone.shade, 0.28));
  sg.addColorStop(1, colorAlpha(tone.shade, 0));
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Тело сугроба с мягкими краями.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(-rx * 0.22, -rx * 0.48, rx * 0.06, 0, 0, rx);
  g.addColorStop(0, tone.light);
  g.addColorStop(0.58, tone.mid);
  g.addColorStop(0.86, colorAlpha(tone.shade, 0.88));
  g.addColorStop(1, colorAlpha(tone.shade, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  // Блик сверху-слева.
  const hg = ctx.createRadialGradient(-rx * 0.3, -rx * 0.52, 0, -rx * 0.3, -rx * 0.52, rx * 0.56);
  hg.addColorStop(0, colorAlpha(tone.glint, 0.9));
  hg.addColorStop(1, colorAlpha(tone.glint, 0));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Аккуратная снежная полоса/шапка (подоконник, перила, забор, карниз): скруглённая, с градиентом, бликом и капельками. */
export function drawSeasonSnowStrip(ctx, x, y, w, h, night = 0, alpha = 1, radius = null) {
  if (w <= 0 || h <= 0 || alpha <= 0.02) return;
  const tone = seasonSnowTone(night);
  const rad = radius === null ? Math.min(h * 0.62, w * 0.34) : radius;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  // Мягкая тень под полосой.
  ctx.fillStyle = colorAlpha(tone.shade, 0.26);
  ctx.beginPath();
  ctx.roundRect(x - 1, y + h * 0.5, w + 2, Math.max(1.5, h * 0.72), rad);
  ctx.fill();
  // Тело снега с градиентом «свет сверху → тень снизу».
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, tone.light);
  g.addColorStop(0.55, tone.mid);
  g.addColorStop(1, tone.shade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.fill();
  // Небольшие округлые наплывы-«капельки» по нижнему краю.
  const drops = Math.max(1, Math.round(w / 36));
  for (let i = 0; i < drops; i++) {
    const t = (i + 0.5) / drops;
    const dx = x + w * (0.12 + t * 0.76);
    const dr = Math.max(1.4, Math.min(h * 0.48, w * 0.06));
    ctx.fillStyle = colorAlpha(tone.mid, 0.92);
    ctx.beginPath();
    ctx.ellipse(dx, y + h - rad * 0.25, dr * 1.35, dr, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Блик сверху.
  ctx.fillStyle = colorAlpha(tone.glint, 0.7);
  ctx.beginPath();
  ctx.ellipse(x + Math.max(rad, w * 0.3), y + h * 0.32, Math.max(1, w * 0.2), Math.max(0.7, h * 0.15), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Статичные опавшие листья на земле (не частицы). Координаты локальные, вокруг (cx, cy). */
export function drawSeasonFallenLeaves(ctx, cx, cy, spread, count, colors, night = 0, alpha = 1, seed = 0) {
  if (alpha <= 0.02 || !colors || !colors.length) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  for (let i = 0; i < count; i++) {
    const h1 = seasonRand(i + seed * 13 + 1, 31);
    const h2 = seasonRand(i + seed * 13 + 1, 37);
    const h3 = seasonRand(i + seed * 13 + 1, 41);
    const h4 = seasonRand(i + seed * 13 + 1, 43);
    const x = cx + (h1 * 2 - 1) * spread;
    const y = cy + (h2 * 2 - 1) * spread * 0.24;
    const col = lerpColor(colors[i % colors.length], '#2a1f1a', night * 0.45);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(h3 * 3.0);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.4 + h4 * 2.2, 2.1 + h4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,45,20,0.42)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Мелкие листочки-мазки по кроне: осенью и весной крона читается как живой кластер листвы. */
export function drawSeasonLeafDabs(ctx, puffs, lightCol, night = 0, alpha = 1, seed = 0) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  const base = lerpColor(lightCol, '#3a3a4a', night * 0.35);
  const bright = lerpColor(lightCol, '#ffffff', 0.28);
  for (let pi = 0; pi < puffs.length; pi++) {
    const [px, py, pr] = puffs[pi];
    for (let k = 0; k < 7; k++) {
      const s = pi * 11 + k + seed * 97;
      const h1 = seasonRand(s, 5);
      const h2 = seasonRand(s, 6);
      const h3 = seasonRand(s, 7);
      const ang = h1 * Math.PI * 2;
      const rad = Math.sqrt(h2) * pr * 0.7;
      const x = px + Math.cos(ang) * rad;
      const y = py + Math.sin(ang) * rad * 0.84;
      ctx.fillStyle = k % 3 === 0 ? bright : base;
      ctx.beginPath();
      ctx.ellipse(x, y, 5.0 + h3 * 3.2, 2.7 + h3 * 1.7, ang * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Бело-розовые цветочные облачка (весна): мягкие двухцветные комочки с бликом. */
export function drawSeasonBlossoms(ctx, spots, night = 0, alpha = 1, seed = 0) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  const white = lerpColor('#fff4fa', '#9a9cc0', night * 0.5);
  const pink = lerpColor('#ffd2e8', '#a88cb4', night * 0.5);
  for (let i = 0; i < spots.length; i++) {
    const [bx, by, br] = spots[i];
    const h = seasonRand(i + seed * 17, 53);
    ctx.fillStyle = i % 2 === 0 ? pink : white;
    ctx.beginPath();
    ctx.arc(bx + (h - 0.5) * br * 0.5, by + (seasonRand(i + seed * 17, 59) - 0.5) * br * 0.5, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.arc(bx - br * 0.22, by - br * 0.26, br * 0.56, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Сглаженный контур по точкам (квадратичные кривые через середины отрезков). */
function seasonSmoothPath(ctx, pts, cont = false) {
  if (!pts.length) return;
  if (cont) ctx.lineTo(pts[0][0], pts[0][1]);
  else ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 1) return;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last[0], last[1]);
}

/** Высота верхнего контура снежной шапки в точке x (линейно по сегментам, с зажимом на концах). */
function seasonCapTopY(top, x) {
  if (x <= top[0][0]) return top[0][1];
  for (let i = 1; i < top.length; i++) {
    if (x <= top[i][0]) {
      const a = top[i - 1];
      const b = top[i];
      const dx = b[0] - a[0];
      const t = Math.abs(dx) < 0.001 ? 0 : (x - a[0]) / dx;
      return a[1] + (b[1] - a[1]) * t;
    }
  }
  return top[top.length - 1][1];
}

/**
 * Снежная шапка строго в контуре крыши: рисуется внутри полосы между верхним контуром
 * (top, слева → направо) и волнистой нижней кромкой (bottom, справа → налево) и обрезается
 * по этой полосе — снег никогда не выходит за край крыши. Градиент «свет сверху → тень снизу»,
 * пушистые наплывы по нижней кромке, блики и полоса-гребень сверху.
 */
export function drawSeasonRoofSnowCap(ctx, top, bottom, night = 0, alpha = 1) {
  if (alpha <= 0.02 || !top || top.length < 2 || !bottom || bottom.length < 2) return;
  const tone = seasonSnowTone(night);
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of top) minY = Math.min(minY, p[1]);
  for (const p of bottom) maxY = Math.max(maxY, p[1]);
  // Гладкий замкнутый контур шапки: квадратичные кривые верхней кромки → округлый торец →
  // волнистый низ → округлый торец. Без ломаных углов; верх чуть утоплен внутрь крыши.
  const bandPath = () => {
    ctx.beginPath();
    seasonSmoothPath(ctx, top.map((p) => [p[0], p[1] + 1.2]));
    const tEnd = top[top.length - 1];
    const bFirst = bottom[0];
    ctx.quadraticCurveTo(
      tEnd[0] + (bFirst[0] - tEnd[0]) * 0.35, tEnd[1] + (bFirst[1] - tEnd[1]) * 0.12,
      bFirst[0], bFirst[1],
    );
    seasonSmoothPath(ctx, bottom, true);
    const bLast = bottom[bottom.length - 1];
    const tFirst = top[0];
    ctx.quadraticCurveTo(
      bLast[0] + (tFirst[0] - bLast[0]) * 0.35, bLast[1] + (tFirst[1] - bLast[1]) * 0.12,
      tFirst[0], tFirst[1] + 1.2,
    );
    ctx.closePath();
  };
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  // Лёгкая мягкая тень под шапкой (сдвиг вниз — внутрь контура крыши).
  ctx.save();
  ctx.translate(0, 2);
  bandPath();
  ctx.fillStyle = colorAlpha(tone.shade, 0.22);
  ctx.fill();
  ctx.restore();
  // Всё рисование — только внутри гладкой полосы шапки (не выходит за контур крыши).
  bandPath();
  ctx.clip();
  // Тело снега с градиентом «свет сверху → тень снизу».
  bandPath();
  const g = ctx.createLinearGradient(0, minY, 0, Math.max(minY + 1, maxY + 2));
  g.addColorStop(0, tone.light);
  g.addColorStop(0.52, tone.mid);
  g.addColorStop(1, tone.shade);
  ctx.fillStyle = g;
  ctx.fill();
  // Пушистые округлые наплывы вдоль нижней кромки (в пределах полосы).
  for (let i = 0; i < bottom.length; i++) {
    const p = bottom[i];
    const th = Math.max(2.5, p[1] - seasonCapTopY(top, p[0]));
    const rx = Math.max(5, Math.min(16, th * 0.85));
    const ry = Math.max(2.2, Math.min(7, th * 0.4));
    ctx.save();
    ctx.translate(p[0], p[1] - th * 0.18);
    ctx.scale(1, ry / rx);
    const pg = ctx.createRadialGradient(-rx * 0.2, -rx * 0.45, 1, 0, 0, rx);
    pg.addColorStop(0, colorAlpha(tone.light, 0.85));
    pg.addColorStop(0.62, colorAlpha(tone.mid, 0.6));
    pg.addColorStop(1, colorAlpha(tone.mid, 0));
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Мягкие блики-холмики чуть ниже верхней кромки.
  for (let i = 1; i < top.length - 1; i += 2) {
    const p = top[i];
    const cy = p[1] + Math.min(8, Math.max(2, (seasonCapTopY(top, p[0] + 14) - seasonCapTopY(top, p[0] - 14)) * 0.2 + 2.5));
    ctx.save();
    ctx.translate(p[0], cy);
    ctx.scale(1, 0.6);
    const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, 13);
    rg.addColorStop(0, colorAlpha(tone.glint, 0.8));
    rg.addColorStop(1, colorAlpha(tone.glint, 0));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Тонкий блик по верхнему контуру.
  ctx.strokeStyle = colorAlpha(tone.glint, 0.65);
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  seasonSmoothPath(ctx, top);
  ctx.stroke();
  ctx.restore();
}

/**
 * Снежная шапка по форме кроны/крыши из круглых «клочьев» (puffs: [x, y, r]): заливает их
 * объединение градиентом «свет сверху → тень снизу», добавляет тень-подложку снизу и мягкие
 * блики сверху. Всё обрезается по объединению кругов — форма строго не выходит за пределы.
 */
export function drawSeasonSnowMound(ctx, puffs, night = 0, alpha = 1) {
  if (alpha <= 0.02 || !puffs || !puffs.length) return;
  const tone = seasonSnowTone(night);
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of puffs) {
    minY = Math.min(minY, p[1] - p[2]);
    maxY = Math.max(maxY, p[1] + p[2]);
  }
  const unionPath = () => {
    ctx.beginPath();
    for (const [x, y, r] of puffs) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
  };
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  unionPath();
  ctx.clip();
  // Тень-подложка снизу (чуть сдвинутые вниз круги — видны только внутри силуэта).
  ctx.fillStyle = colorAlpha(tone.shade, 0.5);
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y + r * 0.1 + 4, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Тело с градиентом.
  unionPath();
  const g = ctx.createLinearGradient(0, minY, 0, Math.max(minY + 1, maxY));
  g.addColorStop(0, tone.light);
  g.addColorStop(0.5, tone.mid);
  g.addColorStop(1, tone.shade);
  ctx.fillStyle = g;
  ctx.fill();
  // Мягкие блики-холмики на верхних частях.
  for (const [x, y, r] of puffs) {
    const hx = x - r * 0.22, hy = y - r * 0.32, hr = r * 0.62;
    const hg = ctx.createRadialGradient(hx, hy, 1, hx, hy, hr);
    hg.addColorStop(0, colorAlpha(tone.glint, 0.72));
    hg.addColorStop(1, colorAlpha(tone.glint, 0));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
