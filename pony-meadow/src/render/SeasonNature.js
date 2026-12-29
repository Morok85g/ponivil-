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
  if (alpha <= 0.01 && snow <= 0.01) return null;
  const seed = Math.abs(o.seed | 0) || 1;
  const rnd = (k) => seasonRand(seed * 131 + 11, k * 29 + 7);
  const night = o.night || 0;
  const bark = o.bark || '#6a4a30';
  const forkX = o.lean || 0;
  const forkY = o.forkY ?? -180;
  const height = o.height ?? 170;
  const baseHalfW = o.baseHalfW ?? 0;
  const topHalfW = o.topHalfW ?? Math.max(6, (baseHalfW || 22) * 0.6);
  const forkHalfW = Math.max(2, topHalfW);
  const branches = [];

  // ---- Ствол: 2 плавных изгиба, расширение у корней, сужение к развилке (0.6W).
  const trunkW = baseHalfW > 0 ? baseHalfW * 2 : (forkHalfW / 0.6) * 2;
  const forkW = forkHalfW * 2;
  const midY = forkY * 0.55;
  const b1 = (rnd(1) - 0.5) * 13; // ±6.5 px
  const b2 = (rnd(2) - 0.5) * 13;
  const midX = forkX * 0.42 + b1 * 0.8;
  const midW = trunkW + (forkW - trunkW) * 0.55;
  const trunkSegA = {
    // Контрольная точка выше середины (0.72·midY), чтобы центр. линия была монотонной по y:
    // без заворота вниз у стыка, поэтому касательная/нормаль на стыке без излома и без петель.
    p0: [0, 0], p1: [b1, midY * 0.72], p2: [midX, midY],
    w0: trunkW, w1: midW, level: 0, len: Math.hypot(midX, midY), flare: 0.3,
  };
  const trunkSegB = {
    p0: [midX, midY], p1: [midX + (forkX - midX) * 0.5 + b2, midY + (forkY - midY) * 0.62],
    p2: [forkX, forkY], w0: midW, w1: forkW, level: 0, len: Math.hypot(forkX - midX, forkY - midY),
  };
  // Ствол — ОДИН непрерывный контур (оба сегмента в одном fill): на стыке (midX, midY)
  // общая точка и усреднённая касательная, поэтому нормаль/ширина не рвутся и нет клина-щели.
  const trunkBranch = {
    level: 0, trunk: true, segA: trunkSegA, segB: trunkSegB,
    w0: trunkW, w1: forkW, len: trunkSegA.len + trunkSegB.len,
  };
  if (!o.noTrunk) branches.push(trunkBranch);

  // Эллипс кроны (центр crownCY, полуоси spread и crownRY), который повторяет скелет.
  const crownCY = o.crownCY ?? -height * 0.5;
  const cx = forkX + (o.crownCX ?? 0);
  const cy = forkY + crownCY;
  const rx = Math.max(10, o.spread ?? 110);
  const ry = Math.max(10, o.crownRY ?? height * 0.5);
  const totalH = Math.abs(forkY) + Math.abs(crownCY) + ry;
  const band = 0.15 * totalH;
  // Ветки L1 отходят на РАЗНОЙ высоте: чуть ниже развилки (по стволу) и выше (по лидеру).
  const groundShrub = Math.abs(forkY) < 10; // куст: ветки от земли
  const downSpan = groundShrub ? 0 : Math.min(band * 0.85, Math.abs(forkY) * 0.075);
  const upSpan = groundShrub ? band * 0.9 : Math.min(band, band * 0.55, Math.abs(forkY) * 0.12);
  const leaderLen = upSpan + Math.max(groundShrub ? 2 : 4, topHalfW * 0.5);
  const leadBend = (rnd(3) - 0.5) * 6;
  // Лидер после развилки (кроме trunkOnly): основание утоплено в ствол ниже развилки
  // (перекрытие по высоте + ширина чуть больше ствола на этом уровне) — стык без щели даже
  // когда ствол и ветки рисуются разными вызовами с разными seed.
  const leaderOverlap = Math.max(1, Math.min(10, Math.abs(forkY) * 0.5));
  if (!o.trunkOnly) {
    branches.push({
      p0: [forkX, forkY + leaderOverlap], p1: [forkX + leadBend * 0.5, forkY - leaderLen * 0.45],
      p2: [forkX + leadBend * 0.4, forkY - leaderLen],
      w0: forkW * 1.2, w1: Math.max(2.2, forkW * 0.62), level: 0, len: leaderLen + leaderOverlap,
    });
  }

  if (!o.trunkOnly) {
    const FIT = 0.95; // скелет внутри эллипса кроны (с запасом на толщину веток)
    const edge = (theta, rf) => [cx + Math.sin(theta) * rx * rf, cy - Math.cos(theta) * ry * rf];
    const clampEllipse = (p) => {
      const ux = (p[0] - cx) / rx, uy = (p[1] - cy) / ry;
      const d = Math.sqrt(ux * ux + uy * uy);
      if (d <= FIT) return p;
      const s = FIT / d;
      return [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s];
    };
    // Точка внутри родителя: отступаем от крепления к основанию на 25% толщины родителя.
    const attachBase = (parent, t) => {
      const half = (parent.w0 + (parent.w1 - parent.w0) * t) * 0.5;
      const dt = Math.min(t * 0.5, (half * 0.25) / Math.max(4, parent.len));
      return Math.max(0, t - dt);
    };
    // Дуга-ветка (квадратичная кривая), сужение к концу, кончик не выходит за эллипс.
    const addCurved = (p0, dir, len, w0, w1, level, bendAmt, side, parent, tAttach) => {
      const arc = (bendAmt || 0) * len;
      const nx = -dir[1], ny = dir[0];
      let p1 = [p0[0] + dir[0] * len * 0.5 + nx * arc, p0[1] + dir[1] * len * 0.5 + ny * arc];
      p1 = clampEllipse(p1);
      let tip = clampEllipse([p0[0] + dir[0] * len, p0[1] + dir[1] * len]);
      if (Math.hypot(tip[0] - p0[0], tip[1] - p0[1]) < 3) return null;
      const br = {
        p0, p1, p2: tip, w0, w1, level, len: Math.hypot(tip[0] - p0[0], tip[1] - p0[1]),
        side, parent, tAttach,
      };
      branches.push(br);
      return br;
    };

    // 1-й уровень (L1): 4–6 веток на разной высоте, широко по объёму кроны.
    const nL1 = 4 + Math.floor(rnd(2) * 2.999);
    const startSide = rnd(4) > 0.5 ? 1 : -1;
    const lowY = Math.min(-1, forkY + downSpan);
    const highY = forkY - upSpan;
    const prim = [];
    for (let i = 0; i < nL1; i++) {
      const k = i + 1;
      const f = nL1 > 1 ? i / (nL1 - 1) : 0.5;
      const yAtt = lowY + (highY - lowY) * f; // разные высоты веток
      const base = [forkX * Math.max(0, Math.min(1, yAtt / forkY)), yAtt];
      const side = (i % 2 === 0 ? startSide : -startSide);
      // Нижние 55–75° от вертикали, средние 35–55°, верхние 15–35°.
      const angDeg = Math.max(15, Math.min(75, 75 - f * 60 + (rnd(20 + k) - 0.5) * 8));
      const a = side * angDeg * Math.PI / 180;
      const dir = [Math.sin(a), -Math.cos(a)];
      const len = rx * (0.55 + rnd(30 + k) * 0.25);
      const w0 = Math.max(2.4, trunkW * (0.14 + rnd(40 + k) * 0.04));
      const w1 = Math.max(1.4, w0 * 0.6);
      const br = addCurved(base, dir, len, w0, w1, 1, (rnd(50 + k) - 0.5) * 0.24, side, null, null);
      if (!br) continue;
      prim.push(br);
    }

    // 2-й уровень (L2): 2–3 на каждую L1, ±25–40° от родителя, длина 0.5–0.65 L1.
    const secs = [];
    for (let i = 0; i < prim.length; i++) {
      const parent = prim[i];
      const key = 100 + i * 37;
      const nL2 = 2 + (rnd(key) > 0.45 ? 1 : 0);
      const tSlots = [0.36, 0.62, 0.84];
      for (let j = 0; j < nL2; j++) {
        const t = Math.max(0.2, Math.min(0.9, tSlots[j] + (rnd(key + 3 + j) - 0.5) * 0.06));
        const tA = attachBase(parent, t);
        const S = seasonQuadAt(parent.p0, parent.p1, parent.p2, tA);
        const [tx, ty] = seasonQuadTan(parent.p0, parent.p1, parent.p2, tA);
        const aTan = Math.atan2(tx, -ty);
        const baseSign = Math.sign(aTan) || parent.side || 1;
        const turnSign = (j % 2 === 0) ? baseSign : -baseSign;
        const turn = turnSign * (25 + rnd(key + 7 + j) * 15) * Math.PI / 180;
        const a2 = Math.max(-1.5, Math.min(1.5, aTan + turn));
        const target = edge(a2, 1.0);
        const dx = target[0] - S[0], dy = target[1] - S[1];
        const dl = Math.hypot(dx, dy) || 1;
        const dir = [dx / dl, dy / dl];
        const len = parent.len * (0.5 + rnd(key + 11 + j) * 0.15);
        const pw = parent.w0 + (parent.w1 - parent.w0) * tA;
        const w0 = Math.max(1.6, pw * (0.55 + rnd(key + 13 + j) * 0.1));
        const w1 = Math.max(1.1, w0 * 0.6);
        const br = addCurved(S, dir, len, w0, w1, 2, (rnd(key + 17 + j) - 0.5) * 0.22, Math.sign(a2) || 1, parent, tA);
        if (br) secs.push({ br, key: key + 19 + j * 41, side: Math.sign(a2) || 1 });
      }
    }

    // 3-й уровень (L3/веточки): 1–2 на L2, длина 0.4–0.55 L2, тонкие, кончики скруглены.
    for (let i = 0; i < secs.length; i++) {
      const { br: sec, key, side } = secs[i];
      const nL3 = 1 + (rnd(key) > 0.45 ? 1 : 0);
      const tSlots3 = [0.46, 0.78];
      for (let m = 0; m < nL3; m++) {
        const t = Math.max(0.2, Math.min(0.92, tSlots3[m] + (rnd(key + 3 + m) - 0.5) * 0.06));
        const tA = attachBase(sec, t);
        const S = seasonQuadAt(sec.p0, sec.p1, sec.p2, tA);
        const [tx, ty] = seasonQuadTan(sec.p0, sec.p1, sec.p2, tA);
        const aTan = Math.atan2(tx, -ty);
        const sign = (m === 0 ? side : -side) || 1;
        const turn = sign * (25 + rnd(key + 7 + m) * 20) * Math.PI / 180;
        const a3 = Math.max(-1.5, Math.min(1.5, aTan + turn));
        const target = edge(a3, 1.0);
        const dx = target[0] - S[0], dy = target[1] - S[1];
        const dl = Math.hypot(dx, dy) || 1;
        const dir = [dx / dl, dy / dl];
        const len = sec.len * (0.4 + rnd(key + 11 + m) * 0.15);
        const pw = sec.w0 + (sec.w1 - sec.w0) * tA;
        const w0 = Math.max(1.2, pw * (0.55 + rnd(key + 13 + m) * 0.1));
        const w1 = Math.max(0.85, w0 * 0.55);
        addCurved(S, dir, len, w0, w1, 3, (rnd(key + 17 + m) - 0.5) * 0.2, sign, sec, tA);
      }
    }
  }

  // ---- Отрисовка: каждая ветка — отдельный непрозрачный fill (без общего nonzero-path,
  // без дырок/полукругов). Порядок: L3 → L2 → L1 → ствол/развилка/лидер (поверх оснований).
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = bark;
  const samples = [];
  const N_BY_LEVEL = [10, 7, 5, 4];
  for (let bi = 0; bi < branches.length; bi++) {
    const br = branches[bi];
    let N = N_BY_LEVEL[Math.min(3, br.level)] || 4;
    const half = [];
    if (br.trunk) {
      // Единый контур ствола: сегмент A (земля → середина) и сегмент B (середина → развилка)
      // сэмплируются в ОДИН список точек; на стыке (midX, midY) точка одна, касательная —
      // усреднённая (нормаль непрерывна), ширина midW совпадает. Один fill — щелей нет.
      const A = br.segA, B = br.segB;
      const NA = 6, NB = 6;
      N = NA + NB;
      for (let i = 0; i <= NA; i++) {
        const t = i / NA;
        const [x, y] = seasonQuadAt(A.p0, A.p1, A.p2, t);
        const [tx, ty] = seasonQuadTan(A.p0, A.p1, A.p2, t);
        let w = A.w0 + (A.w1 - A.w0) * Math.pow(t, 0.85);
        if (A.flare) w *= 1 + A.flare * Math.pow(1 - t, 2.2); // расширение у корней
        half.push({ x, y, tx, ty, hw: Math.max(0.55, w * 0.5) });
      }
      for (let i = 1; i <= NB; i++) {
        const t = i / NB;
        const [x, y] = seasonQuadAt(B.p0, B.p1, B.p2, t);
        const [tx, ty] = seasonQuadTan(B.p0, B.p1, B.p2, t);
        const w = B.w0 + (B.w1 - B.w0) * Math.pow(t, 0.85);
        half.push({ x, y, tx, ty, hw: Math.max(0.55, w * 0.5) });
      }
      // Касательная в стыке — среднее касательных A(1) и B(0).
      const tA = seasonQuadTan(A.p0, A.p1, A.p2, 1);
      const tB = seasonQuadTan(B.p0, B.p1, B.p2, 0);
      const sx = tA[0] + tB[0], sy = tA[1] + tB[1];
      const sl = Math.hypot(sx, sy) || 1;
      // Страховка: касательная стыка должна смотреть вверх; иначе берём касательную сегмента B.
      if (sy / sl > -0.85) {
        half[NA].tx = tB[0];
        half[NA].ty = tB[1];
      } else {
        half[NA].tx = sx / sl;
        half[NA].ty = sy / sl;
      }
      // Плоское основание: нижняя кромка ствола строго горизонтальна (без «клинышка» у земли).
      half[0].tx = 0;
      half[0].ty = -1;
    } else {
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const [x, y] = seasonQuadAt(br.p0, br.p1, br.p2, t);
        const [tx, ty] = seasonQuadTan(br.p0, br.p1, br.p2, t);
        let w = br.w0 + (br.w1 - br.w0) * Math.pow(t, 0.85);
        if (br.flare) w *= 1 + br.flare * Math.pow(1 - t, 2.2); // расширение у корней
        half.push({ x, y, tx, ty, hw: Math.max(0.55, w * 0.5) });
      }
    }
    // Устойчивая «верхняя» нормаль (вверх; для почти вертикальных — влево/вправо по касательной).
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
  const levelOrder = [3, 2, 1, 0];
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
  // Скруглённые кончики веток (L1–L3) — одним путём, дуги в одну сторону.
  ctx.beginPath();
  for (let si = 0; si < samples.length; si++) {
    const sm = samples[si];
    if (sm.br.level === 0 || sm.br.trunk) continue;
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
    // Снег: полоса 2–4 px вдоль верхней кромки веток (от ~20% длины к кончику, сужается)
    // + комочки на кончиках. На стволе/развилке/лидере снега нет.
    for (let si = 0; si < samples.length; si++) {
      const { br, half, N, end } = samples[si];
      if (br.level === 0) continue;
      const i0 = Math.max(1, Math.round(0.2 * N));
      const span = Math.max(1, N - i0);
      const band = (innerFrac, thickScale) => {
        ctx.beginPath();
        for (let i = i0; i <= N; i++) {
          const h = half[i];
          const f = (i - i0) / span;
          const grow = Math.min(1, f * 5 + 0.15);
          const taper = Math.min(1, (1 - f) * 4 + 0.35);
          const thick = (2.2 + 1.4 * (1 - f)) * grow * taper * thickScale;
          const outer = h.hw + thick;
          const px = h.x + h.ux * outer;
          const py = h.y + h.uy * outer;
          if (i === i0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = N; i >= i0; i--) {
          const h = half[i];
          const f = (i - i0) / span;
          const thick = (2.2 + 1.4 * (1 - f)) * Math.min(1, f * 5 + 0.15) * Math.min(1, (1 - f) * 4 + 0.35) * thickScale;
          const inner = h.hw * 0.75 + thick * innerFrac;
          ctx.lineTo(h.x + h.ux * inner, h.y + h.uy * inner);
        }
        ctx.closePath();
      };
      ctx.fillStyle = toneS.mid;
      band(0, 1);
      ctx.fill();
      ctx.fillStyle = toneS.light;
      band(0.42, 0.92);
      ctx.fill();
      // Комочек снега на скруглённом кончике (радиус 2–4 px, без прозрачности).
      const r = Math.max(2, Math.min(4, br.w1 * 0.8));
      const rot = Math.atan2(end.ty, end.tx);
      const bx = end.x + end.ux * (end.hw * 0.35 + r * 0.35);
      const by = end.y + end.uy * (end.hw * 0.35 + r * 0.35);
      ctx.fillStyle = toneS.mid;
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * 0.72, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = toneS.light;
      ctx.beginPath();
      ctx.ellipse(bx + end.ux * r * 0.2, by + end.uy * r * 0.2, r * 0.6, r * 0.42, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (o.debug) {
    return { branches, crown: { cx, cy, rx, ry }, forkX, forkY, leaderLen };
  }
  return null;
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
