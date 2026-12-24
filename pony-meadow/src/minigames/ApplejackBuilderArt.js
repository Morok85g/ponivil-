// «Стройка Эпплджек» — рисунки деталей домика на canvas: основа, крыша, окна,
// двери, сад, статуи, заборы, дорожки и сама Эпплджек. Всё нарисовано кодом,
// без картинок, чтобы работало офлайн.

export const TAU = Math.PI * 2;
export const OL = '#5a3320';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function hexRGB(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbHex(r, g, b) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
export function shade(h, amt) {
  const [r, g, b] = hexRGB(h);
  const t = amt < 0 ? 0 : 255;
  const k = Math.abs(amt);
  return rgbHex(r + (t - r) * k, g + (t - g) * k, b + (t - b) * k);
}
export function rgba(h, a) {
  const [r, g, b] = hexRGB(h);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
export function rnd(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function rrP(x, y, w, h, r) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}
export function fillRR(c, x, y, w, h, r, fill, stroke, lw) {
  const p = rrP(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.lineJoin = 'round'; c.stroke(p); }
}
export function outline(c, path, fill, stroke, lw) {
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(path); }
}
export function starPath(cx, cy, R, r, n, rot) {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const a = (rot || 0) - Math.PI / 2 + (i * Math.PI) / n;
    const d = i % 2 ? r : R;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}
export function heartPath(cx, cy, s) {
  const p = new Path2D();
  p.moveTo(cx, cy + s * 0.82);
  p.bezierCurveTo(cx - s * 1.45, cy - s * 0.12, cx - s * 0.72, cy - s * 1.05, cx, cy - s * 0.32);
  p.bezierCurveTo(cx + s * 0.72, cy - s * 1.05, cx + s * 1.45, cy - s * 0.12, cx, cy + s * 0.82);
  p.closePath();
  return p;
}
export function blobPath(hw, fh, topK, botK) {
  const p = new Path2D();
  p.moveTo(-hw * topK, -fh);
  p.bezierCurveTo(-hw * 1.06, -fh * 0.66, -hw * 1.06, -fh * 0.2, -hw * botK, 0);
  p.lineTo(hw * botK, 0);
  p.bezierCurveTo(hw * 1.06, -fh * 0.2, hw * 1.06, -fh * 0.66, hw * topK, -fh);
  p.closePath();
  return p;
}
export function leafShape(c, x, y, rot, len, col, wide) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.ellipse(len / 2, 0, len / 2, len * (wide || 0.24), 0, 0, TAU);
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = shade(col, -0.32);
  c.lineWidth = Math.max(2.5, len * 0.035);
  c.stroke();
  c.restore();
}
export function flowerShape(c, x, y, r, col, petals) {
  const n = petals || 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    c.beginPath();
    c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, TAU);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = 'rgba(90,51,32,.35)';
    c.lineWidth = 2;
    c.stroke();
  }
  c.beginPath();
  c.arc(x, y, r * 0.42, 0, TAU);
  c.fillStyle = '#ffd84d';
  c.fill();
  c.strokeStyle = '#b98a1c';
  c.lineWidth = 2;
  c.stroke();
}

export const RAINBOW = ['#ff4d6d', '#ff9226', '#ffd81a', '#3bdb6e', '#22aeff', '#8e63ff'];

export const WALL_COLORS = [
  '#fff1d6', '#ffe0b3', '#ffc9d9', '#ffb0c8', '#ffd6a8', '#f9e08f', '#c9ecb0', '#a8e6cf',
  '#b3e5fc', '#c5d8ff', '#d9c2ff', '#f3c6ff', '#e6d2b5', '#c98a52', '#f28b82', '#a1887f', '#ffffff',
];
export const ROOF_COLORS = [
  '#e2574c', '#f2765b', '#ff9f68', '#f7c65b', '#ffd97a', '#f7a8c4', '#e57fb5', '#b07ad9',
  '#8a6fe0', '#6f8ff0', '#5fb8e8', '#5fcf9f', '#74c15a', '#9c7a52', '#7a5238', '#4a5568',
];

// ---------------------------------------------------------------- ОСНОВЫ ДОМА
// У всех основ ровный верх — крыша садится на него без щелей.
export const BASE_STYLES = [
  { id: 'classic', label: 'Классический', w: 280, fh: 140, winOff: 80, defCol: '#ffe3b3' },
  { id: 'round', label: 'Круглый', w: 260, fh: 146, winOff: 62, defCol: '#bfe3ff' },
  { id: 'barn', label: 'Амбар', w: 292, fh: 148, winOff: 84, defCol: '#e2574c' },
  { id: 'mushroom', label: 'Грибок', w: 240, fh: 136, winOff: 56, winS: 0.9, doorS: 0.9, defCol: '#fff0d2' },
  { id: 'teapot', label: 'Чайник', w: 276, fh: 140, winOff: 74, winS: 0.94, doorS: 0.94, defCol: '#8fd3f4' },
  { id: 'strawberry', label: 'Клубничка', w: 252, fh: 150, winOff: 60, winS: 0.92, doorS: 0.92, defCol: '#ff6b7a' },
  { id: 'pumpkin', label: 'Тыква', w: 292, fh: 134, winOff: 84, winS: 0.94, doorS: 0.94, defCol: '#ff9a3c' },
  { id: 'cupcake', label: 'Кексик', w: 244, fh: 140, winOff: 56, winS: 0.9, doorS: 0.9, defCol: '#ffc2de' },
  { id: 'gingerbread', label: 'Пряничный', w: 272, fh: 138, winOff: 72, winS: 0.98, doorS: 0.96, defCol: '#c98a52' },
  { id: 'hive', label: 'Улей', w: 240, fh: 132, winOff: 50, winS: 0.88, doorS: 0.9, defCol: '#f7c948' },
  { id: 'acorn', label: 'Жёлудь', w: 244, fh: 146, winOff: 54, winS: 0.9, doorS: 0.92, defCol: '#c98a52' },
  { id: 'cheese', label: 'Сырный', w: 272, fh: 140, winOff: 76, winS: 0.98, doorS: 0.96, defCol: '#ffd84d' },
  { id: 'logs', label: 'Бревенчатый', w: 274, fh: 138, winOff: 74, winS: 0.98, doorS: 0.96, defCol: '#c98a52' },
  { id: 'cloud', label: 'Облачный', w: 284, fh: 134, winOff: 78, winS: 0.94, doorS: 0.94, defCol: '#eaf7ff' },
  { id: 'apple', label: 'Яблочный', w: 262, fh: 150, winOff: 64, winS: 0.92, doorS: 0.92, defCol: '#ff5a5f' },
  { id: 'melon', label: 'Арбузик', w: 292, fh: 132, winOff: 84, winS: 0.94, doorS: 0.94, defCol: '#5fcf6a' },
  { id: 'shell', label: 'Ракушка', w: 264, fh: 136, winOff: 64, winS: 0.9, doorS: 0.92, defCol: '#ffd0dc' },
  { id: 'candy', label: 'Леденцовый', w: 258, fh: 154, winOff: 64, winS: 0.94, doorS: 0.92, defCol: '#ff5f8f' },
];
export function baseDef(id) { return BASE_STYLES.find((s) => s.id === id) || BASE_STYLES[0]; }

function baseRR(hw, fh, r) { return rrP(-hw, -fh, hw * 2, fh, r); }
function wallG(c, col, fh, a, b) {
  const g = c.createLinearGradient(0, -fh, 0, 0);
  g.addColorStop(0, shade(col, a === undefined ? 0.22 : a));
  g.addColorStop(1, shade(col, b === undefined ? -0.1 : b));
  return g;
}
function circleP(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; }
// Плоская планка-карниз под крышей: крыша опирается на неё.
function trimTop(c, hw, fh, col, pad) {
  const p = pad === undefined ? 6 : pad;
  fillRR(c, -hw - p, -fh - 3, hw * 2 + p * 2, 17, 7, col, OL, 4.5);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-hw - p + 7, -fh + 1, hw * 2 + p * 2 - 14, 3.5);
}
function brickPlinth(c, hw, col) {
  const w = hw * 2 + 16, x = -hw - 8, h = 22, y = -h;
  const p = rrP(x, y, w, h, 6);
  outline(c, p, col, OL, 4.5);
  c.save(); c.clip(p);
  c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(x, y, w, 5);
  c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 2.5;
  for (let r = 0; r < 2; r++) {
    const yy = y + 11 + r * 11;
    c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke();
    for (let i = 0; i < 10; i++) {
      const xx = x + (r ? 0 : 17) + i * 34;
      c.beginPath(); c.moveTo(xx, r ? yy - 11 : yy); c.lineTo(xx, yy); c.stroke();
    }
  }
  c.restore();
}
function sideShade(c, hw, fh, w) {
  const g = c.createLinearGradient(hw - 70, 0, hw, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
  c.fillStyle = g; c.fillRect(hw - 70, -fh, 70, fh);
}
function gloss(c, x, y, w, h, a) {
  c.fillStyle = 'rgba(255,255,255,' + a + ')';
  c.fill(rrP(x, y, w, h, w / 2));
}

function drawBaseFloor(c, id, w, fh, col, floor, t) {
  const hw = w / 2, lw = 5;
  const dk = (a) => shade(col, a);

  switch (id) {
    case 'classic': {
      const r = 14;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.24, -0.1), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      for (let y = -fh + 24; y < -4; y += 22) {
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-hw, y + 2.5, hw * 2, 3);
        c.fillStyle = dk(-0.24); c.fillRect(-hw, y, hw * 2, 3);
      }
      c.restore();
      const cbH = floor === 0 ? fh - 44 : fh - 16;
      fillRR(c, -hw + 3, -fh + 13, 15, cbH, 4, shade(col, 0.14), OL, 3.6);
      fillRR(c, hw - 18, -fh + 13, 15, cbH, 4, shade(col, 0.14), OL, 3.6);
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, dk(-0.32));
      if (floor === 0) brickPlinth(c, hw, '#e3d6c4');
      break;
    }
    case 'round': {
      const p = new Path2D();
      p.moveTo(-hw + 16, 0);
      p.quadraticCurveTo(-hw - 9, -fh * 0.5, -hw + 16, -fh);
      p.lineTo(hw - 16, -fh);
      p.quadraticCurveTo(hw + 9, -fh * 0.5, hw - 16, 0);
      p.closePath();
      outline(c, p, wallG(c, col, fh, 0.3, -0.12), OL, lw);
      c.save(); c.clip(p);
      const sg = c.createLinearGradient(hw - 66, 0, hw + 8, 0);
      sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.16)');
      c.fillStyle = sg; c.fillRect(hw - 66, -fh, 80, fh);
      gloss(c, -hw + 6, -fh + 26, 24, fh - 60, 0.34);
      c.strokeStyle = rgba(OL, 0.22); c.lineWidth = 3;
      c.beginPath(); c.moveTo(-hw, -fh * 0.44); c.lineTo(hw, -fh * 0.44); c.stroke();
      c.fillStyle = rgba(OL, 0.18);
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * hw * 0.26, -fh * 0.44, 3.4, 0, TAU); c.fill(); }
      c.restore();
      outline(c, p, null, OL, lw);
      trimTop(c, hw - 16, fh, dk(-0.32));
      if (floor === 0) fillRR(c, -hw + 8, -20, w - 16, 23, 8, dk(-0.32), OL, 4.5);
      break;
    }
    case 'barn': {
      const r = 10;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.28, -0.12), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      for (let x = -hw + 26; x < hw - 8; x += 26) {
        c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 2.5, -fh, 3, fh);
        c.fillStyle = dk(-0.28); c.fillRect(x, -fh, 3, fh);
      }
      c.restore();
      const cbH = floor === 0 ? fh - 44 : fh - 16;
      fillRR(c, -hw + 3, -fh + 13, 16, cbH, 4, '#fff6ea', OL, 3.6);
      fillRR(c, hw - 19, -fh + 13, 16, cbH, 4, '#fff6ea', OL, 3.6);
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#fff6ea');
      if (floor === 0) brickPlinth(c, hw, '#d9cfc0');
      break;
    }
    case 'mushroom': {
      const tw = hw * 0.9;
      const p = new Path2D();
      p.moveTo(-hw, 0);
      p.quadraticCurveTo(-hw * 0.84, -fh * 0.5, -tw, -fh + 18);
      p.quadraticCurveTo(-tw, -fh, -tw + 18, -fh);
      p.lineTo(tw - 18, -fh);
      p.quadraticCurveTo(tw, -fh, tw, -fh + 18);
      p.quadraticCurveTo(hw * 0.84, -fh * 0.5, hw, 0);
      p.closePath();
      outline(c, p, wallG(c, col, fh, 0.2, -0.06), OL, lw);
      c.save(); c.clip(p);
      c.strokeStyle = rgba(OL, 0.13); c.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * hw * 0.3, -fh); c.quadraticCurveTo(i * hw * 0.36 + 8, -fh * 0.5, i * hw * 0.3 + 14, 0); c.stroke(); }
      c.fillStyle = shade(col, -0.14); c.fillRect(-hw, -fh * 0.44, hw * 2, 13);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-hw, -fh * 0.44, hw * 2, 4);
      c.fillStyle = rgba('#f0a45a', 0.5);
      [[-0.78, -0.72, 7], [0.72, -0.76, 6], [-0.86, -0.56, 5], [0.86, -0.52, 6], [-0.42, -0.24, 5], [0.46, -0.2, 6], [0.86, -0.28, 4]].forEach(([u, v, rr2]) => { c.beginPath(); c.arc(u * hw * 0.84, v * fh, rr2, 0, TAU); c.fill(); });
      gloss(c, -hw * 0.62, -fh * 0.86, 16, fh * 0.3, 0.38);
      c.restore();
      outline(c, p, null, OL, lw);
      // травка у ножки
      c.strokeStyle = shade('#58b84c', -0.1); c.lineWidth = 5; c.lineCap = 'round';
      [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { const gx = s * (hw - 8 - i * 7); c.beginPath(); c.moveTo(gx, -2); c.quadraticCurveTo(gx + s * 4, -14 - i * 4, gx + s * 12, -20 - i * 5); c.stroke(); } });
      trimTop(c, tw, fh, dk(-0.32), 5);
      break;
    }
    case 'teapot': {
      if (floor === 0) {
        c.lineCap = 'round';
        c.strokeStyle = OL; c.lineWidth = 22; c.beginPath(); c.ellipse(-hw - 8, -fh * 0.42, 33, 33, 0, Math.PI * 0.6, Math.PI * 1.4); c.stroke();
        c.strokeStyle = dk(0.02); c.lineWidth = 13; c.beginPath(); c.ellipse(-hw - 8, -fh * 0.42, 33, 33, 0, Math.PI * 0.6, Math.PI * 1.4); c.stroke();
        const sp = new Path2D();
        sp.moveTo(hw - 10, -fh * 0.36); sp.quadraticCurveTo(hw + 42, -fh * 0.4, hw + 54, -fh * 0.8);
        sp.lineTo(hw + 74, -fh * 0.76); sp.quadraticCurveTo(hw + 66, -fh * 0.24, hw - 6, -fh * 0.18); sp.closePath();
        outline(c, sp, dk(-0.02), OL, lw);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(rrP(hw + 22, -fh * 0.66, 8, 30, 4));
      }
      const r = 26;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.32, -0.1), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.fillStyle = 'rgba(255,255,255,.62)'; c.fillRect(-hw, -fh + 17, hw * 2, 12);
      c.fillStyle = rgba(OL, 0.22); c.fillRect(-hw, -fh + 29, hw * 2, 3);
      c.fillStyle = rgba('#ffffff', 0.85);
      for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * hw * 0.22, -fh + 23, 3.8, 0, TAU); c.fill(); }
      gloss(c, -hw + 16, -fh + 38, 22, fh - 74, 0.34);
      sideShade(c, hw, fh, w);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#fff6ea');
      if (floor === 0) fillRR(c, -hw + 10, -19, w - 20, 22, 8, '#fff6ea', OL, 4.5);
      break;
    }
    case 'strawberry': {
      const r = 26;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.3, -0.14), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      for (let row = 0; row < 6; row++) {
        for (let i = -3; i <= 3; i++) {
          const x = i * hw * 0.27 + (row % 2 ? hw * 0.135 : 0), y = -fh * 0.88 + row * fh * 0.152;
          if (Math.abs(x) > hw - 16) continue;
          c.save(); c.translate(x, y); c.rotate(i % 2 ? 0.35 : -0.35);
          c.fillStyle = '#ffe28a'; c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(0, 0, 3.4, 5.6, 0, 0, TAU); c.fill(); c.stroke();
          c.restore();
        }
      }
      gloss(c, -hw + 16, -fh + 24, 22, fh * 0.42, 0.32);
      sideShade(c, hw, fh, w);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#4fae4a');
      if (floor === 0) {
        fillRR(c, -hw - 6, -20, w + 12, 22, 10, '#58b84c', OL, 4.5);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-hw + 2, -17, w - 4, 4);
      }
      // листики по бокам у низа
      leafShape(c, -hw + 8, -26, -2.55, 32, '#4fae4a', 0.32);
      leafShape(c, hw - 8, -30, -0.55, 32, '#58b84c', 0.32);
      break;
    }
    case 'pumpkin': {
      const r = 30;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.32, -0.12), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-hw * 0.34, -fh * 0.5, hw * 0.3, fh * 0.6, 0, 0, TAU); c.fill();
      c.fillStyle = dk(-0.16); c.beginPath(); c.ellipse(hw * 0.5, -fh * 0.5, hw * 0.22, fh * 0.6, 0, 0, TAU); c.fill();
      c.fillStyle = dk(-0.28); c.beginPath(); c.ellipse(hw * 0.86, -fh * 0.5, hw * 0.2, fh * 0.6, 0, 0, TAU); c.fill();
      c.strokeStyle = rgba(OL, 0.42); c.lineWidth = 4;
      [-0.5, 0, 0.5].forEach((u) => { c.beginPath(); c.moveTo(u * hw, -fh - 4); c.bezierCurveTo(u * hw + 16, -fh * 0.66, u * hw - 16, -fh * 0.34, u * hw, 4); c.stroke(); });
      c.restore();
      // усик-листик сбоку
      c.strokeStyle = '#3f8f38'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-hw + 4, -fh * 0.34); c.bezierCurveTo(-hw - 24, -fh * 0.3, -hw - 26, -fh * 0.5, -hw - 12, -fh * 0.62); c.stroke();
      leafShape(c, -hw - 14, -fh * 0.64, -0.4, 34, '#58b84c', 0.32);
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, dk(-0.34));
      if (floor === 0) brickPlinth(c, hw, '#b5622a');
      break;
    }
    case 'cupcake': {
      const r = 14, bw = hw * 0.86;
      const p = new Path2D();
      p.moveTo(-bw, 0); p.lineTo(-hw, -fh); p.lineTo(hw, -fh); p.lineTo(bw, 0); p.closePath();
      outline(c, p, wallG(c, col, fh, 0.26, -0.1), OL, lw);
      c.save(); c.clip(p);
      c.strokeStyle = dk(-0.24); c.lineWidth = 3.4;
      for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * bw * 0.24, 0); c.lineTo(i * hw * 0.24, -fh); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.3)';
      c.beginPath(); c.moveTo(-bw + 10, 0); c.lineTo(-hw + 28, -fh); c.lineTo(-hw + 46, -fh); c.lineTo(-bw + 26, 0); c.closePath(); c.fill();
      c.restore();
      // крем сверху: ровный верх и зубчики вниз
      const sc = '#fffaf2';
      for (let i = -4; i <= 4; i++) {
        const x = i * hw * 0.235;
        c.beginPath(); c.arc(x, -fh + 20, 13, 0, Math.PI);
        c.fillStyle = sc; c.fill(); c.strokeStyle = OL; c.lineWidth = 3.4; c.stroke();
        c.fillStyle = ['#ff6b8a', '#ffd84d', '#5fcf9f', '#8fd3ff'][(i + 4) % 4];
        c.save(); c.translate(x - 2, -fh + 26); c.rotate(0.5); c.fillRect(-4, -2, 8, 4); c.restore();
      }
      fillRR(c, -hw - 4, -fh - 3, w + 8, 24, 9, sc, OL, 4.5);
      c.fillStyle = sc; c.fillRect(-hw - 1, -fh + 20, w + 2, 4);
      c.fillStyle = '#ff6b8a';
      [[-0.72, 0.5], [-0.42, -0.4], [-0.08, 0.3], [0.3, -0.5], [0.66, 0.4]].forEach(([u, a]) => {
        c.save(); c.translate(u * hw, -fh + 9); c.rotate(a); c.fillRect(-5, -2.4, 10, 4.8); c.restore();
      });
      outline(c, baseRR(hw, fh, 2), null, null, 0);
      outline(c, p, null, OL, lw);
      if (floor === 0) fillRR(c, -bw - 4, -16, bw * 2 + 8, 18, 8, dk(-0.3), OL, 4.5);
      break;
    }
    case 'gingerbread': {
      const r = 18;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.24, -0.1), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      // глазурь сверху с потёками
      c.fillStyle = '#fffaf2';
      c.fillRect(-hw, -fh, hw * 2, 20);
      for (let i = -6; i <= 6; i++) { c.beginPath(); c.arc(i * hw * 0.165, -fh + 21, 9, 0, Math.PI); c.fill(); }
      c.strokeStyle = rgba(OL, 0.25); c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(-hw, -fh + 20); c.lineTo(hw, -fh + 20); c.stroke();
      // цветная посыпка
      ['#ff6b7a', '#5fcf9f', '#ffd84d', '#8e63ff', '#ff9226'].forEach((cc, i) => {
        c.fillStyle = cc;
        for (let k = 0; k < 5; k++) {
          const x = -hw + 26 + ((i * 47 + k * 83) % (w - 52)), y = -fh + 40 + ((i * 31 + k * 61) % Math.max(20, fh - 92));
          if (Math.abs(x) < 44) continue;
          c.save(); c.translate(x, y); c.rotate((i + k) * 0.7); c.beginPath(); c.roundRect(-4.5, -2, 9, 4, 2); c.fill(); c.restore();
        }
      });
      c.restore();
      // конфетки-драже по низу
      ['#ff6b7a', '#5fcf9f', '#ffd84d', '#8e63ff', '#ff9226', '#ff6fae'].forEach((cc, i) => {
        const x = -hw + 24 + i * ((w - 48) / 5);
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 3;
        c.beginPath(); c.arc(x, -15, 9, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - 2.8, -18, 2.6, 0, TAU); c.fill();
      });
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#fffaf2');
      break;
    }
    case 'hive': {
      const r = 30;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.32, -0.12), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.strokeStyle = dk(-0.32); c.lineWidth = 3.4;
      const hr = 15, dx = hr * 1.732, dy = hr * 1.5;
      for (let row = 0; row * dy < fh + 20; row++) {
        for (let i = -5; i <= 5; i++) {
          const cx = i * dx + (row % 2 ? dx / 2 : 0), cy = -fh + 14 + row * dy;
          c.beginPath();
          for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; const px = cx + Math.cos(a) * hr, py = cy + Math.sin(a) * hr; if (k) c.lineTo(px, py); else c.moveTo(px, py); }
          c.closePath(); c.stroke();
        }
      }
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-hw, -fh, hw * 2, 14);
      gloss(c, -hw + 16, -fh + 26, 18, fh * 0.42, 0.3);
      c.restore();
      // мёд стекает с карниза
      [[-hw + 24, 46], [hw - 24, 34]].forEach(([x, len]) => {
        outline(c, rrP(x - 9, -fh + 10, 18, len, 9), '#ffb52e', OL, 4);
        c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(rrP(x - 4.5, -fh + 16, 4, len - 16, 2));
      });
      // пчёлка
      const bx = hw * 0.76, by = -fh * 0.46 + Math.sin((t || 0) * 3) * 4;
      c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = OL; c.lineWidth = 2.6;
      c.beginPath(); c.ellipse(bx - 6, by - 12, 9, 6, -0.5 + Math.sin((t || 0) * 22) * 0.25, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(bx + 6, by - 12, 9, 6, 0.5 - Math.sin((t || 0) * 22) * 0.25, 0, TAU); c.fill(); c.stroke();
      outline(c, circleP(bx, by, 11), '#ffd84d', OL, 3.4);
      c.strokeStyle = OL; c.lineWidth = 3;
      [-3, 3].forEach((o) => { c.beginPath(); c.arc(bx + o, by, 7, -1.25, 1.25); c.stroke(); });
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, dk(-0.36));
      if (floor === 0) fillRR(c, -hw - 4, -17, w + 8, 19, 8, dk(-0.34), OL, 4.5);
      break;
    }
    case 'acorn': {
      const r = 24, capH = 34;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.26, -0.08), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.fillStyle = shade(col, -0.24); c.fillRect(-hw, -fh, hw * 2, capH);
      c.strokeStyle = rgba(OL, 0.5); c.lineWidth = 3;
      for (let i = -9; i <= 9; i++) {
        c.beginPath(); c.moveTo(i * hw * 0.15, -fh); c.lineTo(i * hw * 0.15 + capH, -fh + capH); c.moveTo(i * hw * 0.15, -fh); c.lineTo(i * hw * 0.15 - capH, -fh + capH); c.stroke();
      }
      c.fillStyle = rgba(OL, 0.5); c.fillRect(-hw, -fh + capH - 3, hw * 2, 4);
      c.strokeStyle = dk(-0.24); c.lineWidth = 3.4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * hw * 0.28, -fh + capH + 6); c.quadraticCurveTo(i * hw * 0.32 + 6, -fh * 0.38, i * hw * 0.28, 0); c.stroke(); }
      gloss(c, -hw * 0.62, -fh + capH + 12, 17, fh * 0.34, 0.28);
      sideShade(c, hw, fh, w);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, shade(col, -0.36));
      if (floor === 0) fillRR(c, -hw - 5, -18, w + 10, 20, 9, dk(-0.34), OL, 4.5);
      break;
    }
    case 'cheese': {
      const r = 20;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.3, -0.08), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      [[-0.68, -0.74, 21], [0.7, -0.68, 17], [-0.78, -0.32, 13], [0.76, -0.3, 17], [0.12, -0.88, 11], [-0.24, -0.12, 15], [0.56, -0.1, 12], [0.98, -0.56, 12], [-0.98, -0.56, 12]].forEach(([u, v, rr2]) => {
        const x = u * hw * 0.86, y = v * fh;
        c.fillStyle = dk(-0.2); c.beginPath(); c.ellipse(x, y, rr2, rr2 * 0.82, -0.2, 0, TAU); c.fill();
        c.fillStyle = dk(-0.36); c.beginPath(); c.ellipse(x - 2, y - 2.5, rr2 * 0.68, rr2 * 0.52, -0.2, 0, TAU); c.fill();
        c.strokeStyle = dk(-0.4); c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, rr2, rr2 * 0.82, -0.2, 0, TAU); c.stroke();
      });
      gloss(c, -hw * 0.66, -fh + 22, 17, fh * 0.3, 0.34);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, dk(-0.34));
      if (floor === 0) brickPlinth(c, hw, '#e8b93c');
      break;
    }
    case 'logs': {
      const r = 12;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.2, -0.08), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      const rows = Math.max(3, Math.round(fh / 27));
      const lh = fh / rows;
      for (let i = 0; i < rows; i++) {
        const y = -fh + i * lh;
        const lg = c.createLinearGradient(0, y, 0, y + lh);
        lg.addColorStop(0, shade(col, 0.36)); lg.addColorStop(0.45, shade(col, 0.06)); lg.addColorStop(1, shade(col, -0.26));
        c.fillStyle = lg; c.fillRect(-hw, y, hw * 2, lh);
        c.strokeStyle = rgba(OL, 0.5); c.lineWidth = 3.4; c.beginPath(); c.moveTo(-hw, y); c.lineTo(hw, y); c.stroke();
        [-hw + 13, hw - 13].forEach((x) => {
          c.fillStyle = '#f2d09c'; c.strokeStyle = OL; c.lineWidth = 3.4;
          c.beginPath(); c.ellipse(x, y + lh / 2, 11, lh * 0.36, 0, 0, TAU); c.fill(); c.stroke();
          c.strokeStyle = shade('#e8c08a', -0.38); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + lh / 2, 5.5, lh * 0.18, 0, 0, TAU); c.stroke();
        });
      }
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, shade(col, -0.36));
      if (floor === 0) brickPlinth(c, hw, '#c9a57a');
      break;
    }
    case 'cloud': {
      const puffs = [[-hw, -fh * 0.28, 30], [-hw + 2, -fh * 0.6, 23], [hw, -fh * 0.28, 30], [hw - 2, -fh * 0.6, 23]];
      const body = baseRR(hw, fh, 28);
      // контур: сначала толстая обводка, потом заливка поверх
      c.fillStyle = OL;
      puffs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); });
      c.fill(body);
      c.strokeStyle = OL; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(body);
      const g = c.createLinearGradient(0, -fh, 0, 0);
      g.addColorStop(0, shade(col, 0.55)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.14));
      c.fillStyle = g; c.fill(body);
      puffs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      c.save(); c.clip(body);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(rrP(-hw * 0.66, -fh + 22, 26, fh * 0.36, 13));
      c.fillStyle = rgba('#9fd6f7', 0.45); c.fillRect(-hw, -24, hw * 2, 24);
      c.fillStyle = 'rgba(255,255,255,.55)';
      [[-0.4, -0.5, 4], [0.34, -0.72, 3.4], [0.56, -0.34, 3], [-0.62, -0.26, 3]].forEach(([u, v, rr2]) => { c.beginPath(); c.arc(u * hw, v * fh, rr2, 0, TAU); c.fill(); });
      c.restore();
      trimTop(c, hw - 10, fh, '#cfe8fa', 4);
      if (floor === 0) fillRR(c, -hw + 6, -17, w - 12, 19, 9, '#bfe0f7', OL, 4.5);
      break;
    }
    case 'apple': {
      const r = 34;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.32, -0.14), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.fillStyle = 'rgba(255,255,255,.36)'; c.beginPath(); c.ellipse(-hw * 0.5, -fh * 0.66, 15, 29, 0.42, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-hw * 0.56, -fh * 0.28, 7, 14, 0.3, 0, TAU); c.fill();
      c.fillStyle = rgba('#ffd84d', 0.5);
      [[-0.3, -0.82, 3], [0.2, -0.6, 2.6], [0.1, -0.2, 3], [-0.74, -0.5, 2.6], [0.52, -0.86, 2.6]].forEach(([u, v, rr2]) => { c.beginPath(); c.arc(u * hw, v * fh, rr2, 0, TAU); c.fill(); });
      sideShade(c, hw, fh, w);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      leafShape(c, hw - 14, -fh * 0.34, -0.75, 38, '#5fbf4a', 0.34);
      trimTop(c, hw, fh, dk(-0.34));
      if (floor === 0) fillRR(c, -hw - 5, -18, w + 10, 20, 9, dk(-0.34), OL, 4.5);
      break;
    }
    case 'melon': {
      const r = 30;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.3, -0.14), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.lineCap = 'round';
      c.strokeStyle = dk(-0.4); c.lineWidth = 13;
      [-2, -1, 0, 1, 2].forEach((i) => { const x = i * hw * 0.42; c.beginPath(); c.moveTo(x, -fh - 6); c.bezierCurveTo(x + 16, -fh * 0.66, x - 16, -fh * 0.34, x, 6); c.stroke(); });
      c.strokeStyle = rgba('#e2ffc0', 0.45); c.lineWidth = 4;
      [-2, -1, 0, 1, 2].forEach((i) => { const x = i * hw * 0.42 + 12; c.beginPath(); c.moveTo(x, -fh - 6); c.bezierCurveTo(x + 16, -fh * 0.66, x - 16, -fh * 0.34, x, 6); c.stroke(); });
      gloss(c, -hw + 16, -fh + 24, 20, fh * 0.36, 0.24);
      c.restore();
      // долька-эмблема
      c.save(); c.translate(-hw * 0.6, -fh * 0.24); c.rotate(-0.25);
      const sl = new Path2D(); sl.arc(0, 8, 27, Math.PI, TAU); sl.closePath();
      outline(c, sl, '#ff5f6d', OL, 3.6);
      const sli = new Path2D(); sli.arc(0, 8, 19, Math.PI, TAU); sli.closePath();
      outline(c, sli, '#ff8f98', null, 0);
      c.fillStyle = OL;
      [[-11, 0], [-3, -7], [5, -4], [11, 2]].forEach(([sx, sy]) => { c.save(); c.translate(sx, sy); c.rotate(0.4); c.beginPath(); c.ellipse(0, 0, 2, 3.6, 0, 0, TAU); c.fill(); c.restore(); });
      c.strokeStyle = '#3f9c3c'; c.lineWidth = 6; c.beginPath(); c.arc(0, 8, 27, Math.PI, TAU); c.stroke();
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#3f9c3c');
      if (floor === 0) brickPlinth(c, hw, '#3f9c3c');
      break;
    }
    case 'shell': {
      const r = 28;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.32, -0.08), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.strokeStyle = rgba(OL, 0.28); c.lineWidth = 4;
      for (let i = -4; i <= 4; i++) { const x = i * hw * 0.22; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(x * 0.55, -fh * 0.5, x, -fh - 6); c.stroke(); }
      const hg = c.createLinearGradient(-hw, -fh, hw, 0);
      hg.addColorStop(0, 'rgba(255,255,255,.45)'); hg.addColorStop(0.35, 'rgba(180,230,255,.28)'); hg.addColorStop(0.7, 'rgba(255,220,240,.22)'); hg.addColorStop(1, 'rgba(255,255,255,.06)');
      c.fillStyle = hg; c.fillRect(-hw, -fh, hw * 2, fh);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#fff2e2');
      if (floor === 0) {
        fillRR(c, -hw - 5, -18, w + 10, 20, 9, dk(0.06), OL, 4.5);
        c.fillStyle = rgba('#ffffff', 0.5); c.fillRect(-hw + 4, -15, w - 8, 4);
      }
      break;
    }
    case 'candy':
    default: {
      const r = 24;
      outline(c, baseRR(hw, fh, r), wallG(c, col, fh, 0.3, -0.12), OL, lw);
      c.save(); c.clip(baseRR(hw, fh, r));
      c.fillStyle = rgba('#ffffff', 0.86);
      for (let i = -10; i < 14; i++) {
        c.beginPath();
        c.moveTo(-hw + i * 46, 0); c.lineTo(-hw + i * 46 + 22, 0);
        c.lineTo(-hw + i * 46 + 22 - fh * 0.8, -fh); c.lineTo(-hw + i * 46 - fh * 0.8, -fh);
        c.closePath(); c.fill();
      }
      gloss(c, -hw + 16, -fh + 22, 24, fh - 58, 0.3);
      sideShade(c, hw, fh, w);
      c.restore();
      outline(c, baseRR(hw, fh, r), null, OL, lw);
      trimTop(c, hw, fh, '#fff6fb');
      if (floor === 0) brickPlinth(c, hw, '#ffd9ec');
      break;
    }
  }
}

// Рисует все этажи основы. Начало координат — середина нижнего края дома.
export function drawBase(c, id, col, floors, t) {
  const st = baseDef(id);
  for (let k = floors - 1; k >= 0; k--) {
    const kk = Math.pow(0.84, k);
    c.save();
    c.translate(0, -k * st.fh);
    drawBaseFloor(c, id, st.w * kk, st.fh, col, k, t);
    c.restore();
  }
}

// ---------------------------------------------------------------- КРЫШИ
export const ROOF_STYLES = [
  { id: 'gable', label: 'Двускатная', wide: 1.5, tcol: '#e2574c' },
  { id: 'shingles', label: 'Черепичная', wide: 1.55, tcol: '#b07ad9' },
  { id: 'thatch', label: 'Соломенная', wide: 1.5, tcol: '#e8c15a' },
  { id: 'hip', label: 'Шатром', wide: 1.5, tcol: '#d9635a' },
  { id: 'fishscale', label: 'Чешуйчатая', wide: 1.45, tcol: '#5fb8e8' },
  { id: 'dome', label: 'Купол', wide: 1.2, tcol: '#f2c14e' },
  { id: 'onion', label: 'Луковица', wide: 1.2, tcol: '#b07ad9' },
  { id: 'cone', label: 'Остроконечная', wide: 1.15, tcol: '#8a6fe0' },
  { id: 'mushroom', label: 'Грибная шляпка', wide: 1.95, tcol: '#e2574c' },
  { id: 'teapot_lid', label: 'Крышка чайника', wide: 1.2, tcol: '#8fd3f4' },
  { id: 'cloud', label: 'Облачная', wide: 1.45, tcol: '#ffffff' },
  { id: 'rainbow', label: 'Радужная', wide: 1.35, tcol: '#ff8ec6' },
  { id: 'chocolate', label: 'Шоколадная', wide: 1.5, tcol: '#8a5a36' },
  { id: 'cream', label: 'Сливочная', wide: 1.25, tcol: '#ffc2de' },
  { id: 'strawberry', label: 'Клубничная', wide: 1.6, tcol: '#74c15a' },
  { id: 'flower', label: 'Цветочная', wide: 1.5, tcol: '#74c15a' },
  { id: 'leaf', label: 'Листик', wide: 1.6, tcol: '#5fcf6a' },
  { id: 'crown', label: 'Корона', wide: 1.25, tcol: '#f2c14e' },
  { id: 'waffle', label: 'Вафельная', wide: 1.5, tcol: '#f0c27a' },
  { id: 'candy', label: 'Карамельная', wide: 1.5, tcol: '#ff5f8f' },
  { id: 'flat', label: 'Плоская', wide: 1.12, tcol: '#e8b93c' },
  { id: 'crystal', label: 'Кристальная', wide: 1.2, tcol: '#9c8bff' },
];
export function roofDef(id) { return ROOF_STYLES.find((s) => s.id === id) || ROOF_STYLES[0]; }

// Крыша: начало координат — середина нижнего края крыши, span — ширина.
export function drawRoof(c, id, col, span, t) {
  const hw = span / 2, lw = 5;
  const h = Math.min(150, span * 0.42);
  const dk = (a) => shade(col, a);
  t = t || 0;

  switch (id) {
    case 'gable': {
      const hh = Math.min(140, span * 0.4);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(0, -hh); p.lineTo(hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.2)); g.addColorStop(1, dk(-0.1));
      outline(c, p, g, OL, lw);
      const q = new Path2D(); q.moveTo(-hw * 0.62, -6); q.lineTo(0, -hh * 0.74); q.lineTo(hw * 0.62, -6); q.closePath();
      outline(c, q, dk(0.16), rgba('#ffffff', 0.35), 4);
      break;
    }
    case 'hip': {
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(-hw * 0.22, -h); p.lineTo(hw * 0.22, -h); p.lineTo(hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, dk(0.2)); g.addColorStop(1, dk(-0.1));
      outline(c, p, g, OL, lw);
      c.save(); c.clip(p); c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 4;
      for (let i = 1; i < 4; i++) { const y = (-h * i) / 4; c.beginPath(); c.moveTo(-hw, y); c.lineTo(hw, y); c.stroke(); }
      c.restore();
      fillRR(c, -hw * 0.24, -h - 7, hw * 0.48, 11, 5, dk(0.28), OL, 4);
      break;
    }
    case 'shingles': {
      const hh = Math.min(140, span * 0.42);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(0, -hh); p.lineTo(hw, 0); p.closePath();
      outline(c, p, dk(-0.05), OL, lw);
      c.save(); c.clip(p);
      const r = span * 0.075;
      for (let row = 0; row < 7; row++) {
        const y = 6 - row * r * 1.15;
        for (let i = -6; i <= 6; i++) {
          const x = i * r * 2 + (row % 2 ? r : 0);
          c.beginPath(); c.arc(x, y, r, Math.PI, TAU); c.closePath();
          c.fillStyle = (row + i) % 2 ? dk(0.12) : dk(-0.14); c.fill();
          c.strokeStyle = rgba(OL, 0.45); c.lineWidth = 3; c.stroke();
        }
      }
      c.restore();
      outline(c, p, null, OL, lw);
      break;
    }
    case 'thatch': {
      const hh = Math.min(128, span * 0.38);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.quadraticCurveTo(-hw * 0.86, -hh * 0.95, 0, -hh * 1.02);
      p.quadraticCurveTo(hw * 0.86, -hh * 0.95, hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.34)); g.addColorStop(1, dk(-0.06));
      outline(c, p, g, OL, lw);
      c.save(); c.clip(p);
      c.strokeStyle = dk(-0.24); c.lineWidth = 3.5;
      for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * hw * 0.2, -hh); c.quadraticCurveTo(i * hw * 0.22, -hh * 0.5, i * hw * 0.2 + 6, 6); c.stroke(); }
      c.restore();
      c.fillStyle = dk(-0.28); c.strokeStyle = OL; c.lineWidth = 4;
      for (let i = -5; i <= 5; i++) { const x = i * hw * 0.19; c.beginPath(); c.moveTo(x - 8, 0); c.lineTo(x, 13); c.lineTo(x + 8, 0); c.closePath(); c.fill(); c.stroke(); }
      break;
    }
    case 'fishscale': {
      const hh = Math.min(128, span * 0.38);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.bezierCurveTo(-hw * 0.9, -hh * 0.9, -hw * 0.35, -hh, 0, -hh);
      p.bezierCurveTo(hw * 0.35, -hh, hw * 0.9, -hh * 0.9, hw, 0); p.closePath();
      outline(c, p, dk(-0.06), OL, lw);
      c.save(); c.clip(p);
      const r = span * 0.07;
      for (let row = 0; row < 8; row++) {
        const y = 4 - row * r;
        for (let i = -7; i <= 7; i++) {
          const x = i * r * 2 + (row % 2 ? r : 0);
          c.beginPath(); c.arc(x, y, r, 0, Math.PI);
          c.fillStyle = (row + i) % 2 ? dk(0.14) : dk(-0.12); c.fill();
          c.strokeStyle = rgba(OL, 0.45); c.lineWidth = 3; c.stroke();
        }
      }
      c.restore();
      outline(c, p, null, OL, lw);
      break;
    }
    case 'dome': {
      const hh = Math.min(122, span * 0.4);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.bezierCurveTo(-hw, -hh * 1.05, -hw * 0.5, -hh, 0, -hh);
      p.bezierCurveTo(hw * 0.5, -hh, hw, -hh * 1.05, hw, 0); p.closePath();
      const g = c.createLinearGradient(-hw, -hh, hw, 0); g.addColorStop(0, dk(0.34)); g.addColorStop(0.55, col); g.addColorStop(1, dk(-0.2));
      outline(c, p, g, OL, lw);
      c.strokeStyle = rgba('#ffffff', 0.4); c.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * hw * 0.3, -hh * 0.98 * (1 - Math.abs(i) * 0.12)); c.quadraticCurveTo(i * hw * 0.42, -hh * 0.5, i * hw * 0.42, 0); c.stroke(); }
      fillRR(c, -hw * 1.03, -8, hw * 2.06, 15, 7, dk(-0.22), OL, 4);
      c.fillStyle = dk(0.34); c.strokeStyle = OL; c.lineWidth = 4;
      c.beginPath(); c.arc(0, -hh - 9, 10, 0, TAU); c.fill(); c.stroke();
      break;
    }
    case 'onion': {
      const hh = Math.min(138, span * 0.46);
      const p = new Path2D();
      p.moveTo(-hw, 0);
      p.bezierCurveTo(-hw * 1.05, -hh * 0.5, -hw * 0.4, -hh * 0.62, 0, -hh);
      p.bezierCurveTo(hw * 0.4, -hh * 0.62, hw * 1.05, -hh * 0.5, hw, 0); p.closePath();
      const g = c.createLinearGradient(-hw, -hh, hw, 0); g.addColorStop(0, dk(0.3)); g.addColorStop(0.5, col); g.addColorStop(1, dk(-0.22));
      outline(c, p, g, OL, lw);
      c.strokeStyle = rgba(OL, 0.28); c.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, -hh + 4); c.quadraticCurveTo(i * hw * 0.5, -hh * 0.5, i * hw * 0.36, 0); c.stroke(); }
      c.fillStyle = '#ffd84d'; c.strokeStyle = OL; c.lineWidth = 4;
      c.beginPath(); c.arc(0, -hh - 5, 8, 0, TAU); c.fill(); c.stroke();
      break;
    }
    case 'cone': {
      const hh = Math.min(168, span * 0.58);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.quadraticCurveTo(-hw * 0.4, -hh * 0.5, 0, -hh);
      p.quadraticCurveTo(hw * 0.4, -hh * 0.5, hw, 0); p.closePath();
      const g = c.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, dk(-0.12)); g.addColorStop(0.45, dk(0.18)); g.addColorStop(1, dk(-0.18));
      outline(c, p, g, OL, lw);
      c.save(); c.clip(p);
      c.strokeStyle = rgba(OL, 0.22); c.lineWidth = 4;
      for (let i = 1; i < 5; i++) { const y = (-hh * i) / 5; c.beginPath(); c.moveTo(-hw, y); c.quadraticCurveTo(0, y + 10, hw, y); c.stroke(); }
      c.restore();
      c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -hh); c.lineTo(0, -hh - 20); c.stroke();
      const fl = new Path2D(); fl.moveTo(0, -hh - 20); fl.lineTo(26 + Math.sin(t * 3) * 3, -hh - 13); fl.lineTo(0, -hh - 6); fl.closePath();
      outline(c, fl, '#ffd84d', OL, 3.5);
      break;
    }
    case 'mushroom': {
      const hh = Math.min(132, span * 0.36);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.bezierCurveTo(-hw, -hh * 1.1, -hw * 0.5, -hh, 0, -hh);
      p.bezierCurveTo(hw * 0.5, -hh, hw, -hh * 1.1, hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.2)); g.addColorStop(1, dk(-0.12));
      outline(c, p, g, OL, lw);
      c.fillStyle = '#fff6e6'; c.strokeStyle = rgba(OL, 0.5); c.lineWidth = 3;
      [[-0.55, -0.42, 22], [0.0, -0.62, 26], [0.55, -0.42, 22], [-0.28, -0.2, 14], [0.32, -0.18, 15], [-0.82, -0.14, 11], [0.82, -0.14, 11]].forEach(([u, v, r]) => {
        c.save(); c.translate(u * hw * 0.72, v * hh); c.rotate(-0.15);
        c.beginPath(); c.ellipse(0, 0, r, r * 0.72, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
      });
      fillRR(c, -hw * 0.84, -6, hw * 1.68, 16, 8, '#fff6e6', OL, 4);
      break;
    }
    case 'teapot_lid': {
      const hh = Math.min(96, span * 0.3);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.bezierCurveTo(-hw, -hh * 1.05, -hw * 0.5, -hh, 0, -hh);
      p.bezierCurveTo(hw * 0.5, -hh, hw, -hh * 1.05, hw, 0); p.closePath();
      const g = c.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, dk(-0.1)); g.addColorStop(0.45, dk(0.24)); g.addColorStop(1, dk(-0.16));
      outline(c, p, g, OL, lw);
      c.strokeStyle = rgba('#ffffff', 0.5); c.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * hw * 0.62, -6); c.quadraticCurveTo(i * hw * 0.66, -hh * 0.6, i * hw * 0.42, -hh * 0.94); c.stroke(); }
      fillRR(c, -hw * 1.03, -8, hw * 2.06, 15, 7, dk(-0.2), OL, 4);
      fillRR(c, -10, -hh - 16, 20, 18, 5, dk(-0.1), OL, 4);
      c.fillStyle = dk(0.2); c.beginPath(); c.arc(0, -hh - 22, 15, 0, TAU); c.fill(); c.strokeStyle = OL; c.lineWidth = 4.5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-5, -hh - 27, 4.5, 0, TAU); c.fill();
      break;
    }
    case 'cloud': {
      const hh = Math.min(104, span * 0.32);
      const rb = span * 0.12;
      const shapes = [[-hw + rb * 1.05, -hh * 0.42, rb * 1.25], [-hw * 0.34, -hh * 0.78, rb * 1.5], [hw * 0.06, -hh * 0.72, rb * 1.35], [hw * 0.46, -hh * 0.7, rb * 1.25], [hw - rb * 1.05, -hh * 0.42, rb * 1.15]];
      c.fillStyle = OL;
      c.beginPath(); c.roundRect(-hw - 3, -hh * 0.62 - 3, span + 6, hh * 0.62 + 6, 26); c.fill();
      shapes.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); });
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfeaff');
      c.fillStyle = g;
      c.beginPath(); c.roundRect(-hw, -hh * 0.62, span, hh * 0.62, 22); c.fill();
      shapes.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      break;
    }
    case 'rainbow': {
      const ro = Math.min(hw, 150);
      c.lineCap = 'round';
      const band = ro / 5.2;
      RAINBOW.forEach((cc, i) => {
        c.strokeStyle = cc; c.lineWidth = band + 1.5;
        c.beginPath(); c.arc(0, 2, ro - i * band - band * 0.1, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
      });
      c.strokeStyle = OL; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 2, ro + 2, Math.PI * 1.03, Math.PI * 1.97); c.stroke();
      c.beginPath(); c.arc(0, 2, ro - band * 5, Math.PI * 1.03, Math.PI * 1.97); c.stroke();
      break;
    }
    case 'chocolate': {
      const hh = Math.min(132, span * 0.4);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(0, -hh); p.lineTo(hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.26)); g.addColorStop(1, dk(-0.12));
      outline(c, p, g, OL, lw);
      fillRR(c, -hw, -10, span, 20, 9, dk(0.1), OL, 4.5);
      const drops = [[-0.8, 18], [-0.46, 28], [-0.12, 16], [0.22, 30], [0.56, 20], [0.84, 16]];
      drops.forEach(([u, len]) => {
        const x = u * hw;
        c.fillStyle = dk(0.1); c.strokeStyle = OL; c.lineWidth = 4;
        c.beginPath(); c.roundRect(x - 11, -4, 22, len, 11); c.fill(); c.stroke();
      });
      ['#ff6b9d', '#ffd84d', '#6fe3a8', '#8fd3ff', '#ffffff'].forEach((cc, i) => {
        c.save(); c.translate(-hw * 0.6 + i * hw * 0.3, -hh * 0.44 - (i % 2) * 16); c.rotate(i * 0.7);
        c.fillStyle = cc; c.beginPath(); c.roundRect(-7, -3, 14, 6, 3); c.fill(); c.restore();
      });
      break;
    }
    case 'cream': {
      const hh = Math.min(138, span * 0.46);
      const layers = [[hw, -6, hh * 0.2], [hw * 0.8, -hh * 0.3, hh * 0.2], [hw * 0.58, -hh * 0.6, hh * 0.18], [hw * 0.34, -hh * 0.84, 15]];
      layers.forEach(([rx, y, ry], i) => {
        const p = new Path2D(); p.ellipse(0, y, rx, ry, 0, 0, TAU);
        const g = c.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, dk(-0.08)); g.addColorStop(0.4, dk(0.3)); g.addColorStop(1, dk(-0.14));
        outline(c, p, g, OL, lw);
      });
      c.strokeStyle = rgba(OL, 0.35); c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(-hw * 0.72, -hh * 0.22); c.quadraticCurveTo(-hw * 0.2, -hh * 0.1, hw * 0.3, -hh * 0.26); c.stroke();
      c.beginPath(); c.moveTo(-hw * 0.5, -hh * 0.5); c.quadraticCurveTo(-hw * 0.1, -hh * 0.4, hw * 0.34, -hh * 0.52); c.stroke();
      c.fillStyle = '#ff4d5e'; c.strokeStyle = OL; c.lineWidth = 3.5;
      c.beginPath(); c.arc(0, -hh * 0.84 - 14, 11, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#4a8a3c'; c.lineWidth = 4; c.beginPath(); c.moveTo(2, -hh * 0.84 - 24); c.quadraticCurveTo(10, -hh * 0.84 - 36, 20, -hh * 0.84 - 34); c.stroke();
      break;
    }
    case 'strawberry': {
      const hh = Math.min(72, span * 0.24);
      const p = new Path2D();
      p.moveTo(-hw, 0); p.quadraticCurveTo(-hw * 0.5, -hh * 1.2, 0, -hh * 0.72);
      p.quadraticCurveTo(hw * 0.5, -hh * 1.2, hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.3)); g.addColorStop(1, dk(-0.12));
      outline(c, p, g, OL, lw);
      for (let i = -3; i <= 3; i++) {
        const x = (i / 3.4) * hw;
        leafShape(c, x * 0.6, -hh * 0.16, Math.PI * 0.5 + i * 0.32, hh * 0.95, i % 2 ? dk(0.22) : dk(0.06), 0.34);
      }
      c.fillStyle = '#fff6e6';
      [[-0.42, -0.3], [0.3, -0.36], [0.62, -0.2], [-0.66, -0.2]].forEach(([u, v]) => { c.beginPath(); c.arc(u * hw, v * hh, 5, 0, TAU); c.fill(); });
      break;
    }
    case 'flower': {
      const hh = Math.min(132, span * 0.4);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(0, -hh); p.lineTo(hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.24)); g.addColorStop(1, dk(-0.1));
      outline(c, p, g, OL, lw);
      c.save(); c.clip(p);
      const cols = ['#ff8ec6', '#ffd84d', '#ffffff', '#b79bff', '#ff9a5a', '#8fd3ff'];
      for (let i = 0; i < 13; i++) {
        const x = (-1 + rnd(i * 3.1 + 1) * 2) * hw * 0.86;
        const y = -8 - rnd(i * 5.7 + 2) * hh * 0.72;
        flowerShape(c, x, y, 11 + rnd(i + 9) * 5, cols[i % cols.length], 5);
      }
      c.restore();
      outline(c, p, null, OL, lw);
      break;
    }
    case 'leaf': {
      const hh = Math.min(128, span * 0.4);
      const p = new Path2D();
      p.moveTo(-hw, 2); p.quadraticCurveTo(-hw * 0.4, -hh * 1.25, 0, -hh);
      p.quadraticCurveTo(hw * 0.4, -hh * 1.25, hw, 2); p.quadraticCurveTo(0, -hh * 0.24, -hw, 2); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.3)); g.addColorStop(1, dk(-0.14));
      outline(c, p, g, OL, lw);
      c.strokeStyle = dk(-0.3); c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -hh * 0.5, 0, -hh * 0.96); c.stroke();
      c.lineWidth = 3.5;
      for (let i = -2; i <= 2; i++) {
        if (!i) continue;
        c.beginPath(); c.moveTo(0, -hh * 0.5); c.quadraticCurveTo(i * hw * 0.2, -hh * 0.46, i * hw * 0.42, -hh * 0.3); c.stroke();
      }
      break;
    }
    case 'crown': {
      const hh = Math.min(116, span * 0.36);
      const p = new Path2D();
      p.moveTo(-hw * 0.9, 0); p.lineTo(-hw, -hh * 0.82); p.lineTo(-hw * 0.52, -hh * 0.4);
      p.lineTo(-hw * 0.28, -hh); p.lineTo(0, -hh * 0.5); p.lineTo(hw * 0.28, -hh); p.lineTo(hw * 0.52, -hh * 0.4);
      p.lineTo(hw, -hh * 0.82); p.lineTo(hw * 0.9, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#ffe892'); g.addColorStop(0.5, col); g.addColorStop(1, '#d99a1c');
      outline(c, p, g, OL, lw);
      fillRR(c, -hw * 0.92, -14, hw * 1.84, 20, 8, '#f0b93c', OL, 4.5);
      [[-0.62, '#ff4d6d'], [-0.2, '#4db8ff'], [0.2, '#5fcf6a'], [0.62, '#b07ad9']].forEach(([u, cc]) => {
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 3;
        c.beginPath(); c.arc(u * hw, -4, 7.5, 0, TAU); c.fill(); c.stroke();
      });
      [[-1, -hh * 0.86], [0, -hh * 1.04], [1, -hh * 0.86]].forEach(([s, y]) => {
        c.fillStyle = '#ff4d5e'; c.strokeStyle = OL; c.lineWidth = 3;
        c.beginPath(); c.arc(s * hw * 0.98, y, 8, 0, TAU); c.fill(); c.stroke();
      });
      break;
    }
    case 'waffle': {
      const hh = Math.min(136, span * 0.42);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(-hw * 0.46, -hh); p.lineTo(hw * 0.46, -hh); p.lineTo(hw, 0); p.closePath();
      const g = c.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, dk(0.22)); g.addColorStop(1, dk(-0.12));
      outline(c, p, g, OL, lw);
      c.save(); c.clip(p);
      c.strokeStyle = dk(-0.3); c.lineWidth = 4;
      for (let i = -6; i <= 6; i++) {
        c.beginPath(); c.moveTo(i * span * 0.11, 0); c.lineTo(i * span * 0.11 + hh * 0.6, -hh); c.stroke();
        c.beginPath(); c.moveTo(i * span * 0.11, 0); c.lineTo(i * span * 0.11 - hh * 0.6, -hh); c.stroke();
      }
      c.restore();
      outline(c, p, null, OL, lw);
      break;
    }
    case 'candy': {
      const hh = Math.min(136, span * 0.42);
      const p = new Path2D(); p.moveTo(-hw, 0); p.lineTo(0, -hh); p.lineTo(hw, 0); p.closePath();
      outline(c, p, dk(0.1), OL, lw);
      c.save(); c.clip(p);
      c.fillStyle = rgba('#ffffff', 0.92);
      for (let i = -7; i < 9; i++) {
        c.beginPath();
        c.moveTo(i * 28 - hh * 0.6, 0); c.lineTo(i * 28 + 14 - hh * 0.6, 0);
        c.lineTo(i * 28 + 14, -hh); c.lineTo(i * 28, -hh); c.closePath(); c.fill();
      }
      c.restore();
      outline(c, p, null, OL, lw);
      break;
    }
    case 'flat': {
      const hh = 24;
      fillRR(c, -hw, -hh, span, hh + 2, 8, dk(-0.08), OL, lw);
      fillRR(c, -hw - 4, -hh - 8, span + 8, 14, 7, dk(0.22), OL, 4);
      c.fillStyle = dk(-0.24);
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.roundRect(i * hw * 0.28 - 8, -hh + 4, 16, hh - 8, 4); c.fill(); }
      break;
    }
    case 'crystal':
    default: {
      const hh = Math.min(140, span * 0.46);
      const shard = (x, w2, h2, col2) => {
        const q = new Path2D();
        q.moveTo(x - w2, 0); q.lineTo(x - w2, -h2 * 0.72); q.lineTo(x, -h2); q.lineTo(x + w2, -h2 * 0.72); q.lineTo(x + w2, 0); q.closePath();
        const g = c.createLinearGradient(x - w2, -h2, x + w2, 0); g.addColorStop(0, shade(col2, 0.5)); g.addColorStop(0.5, col2); g.addColorStop(1, shade(col2, -0.15));
        outline(c, q, g, OL, lw - 1);
        c.strokeStyle = rgba('#ffffff', 0.6); c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(x, -h2); c.lineTo(x, 0); c.moveTo(x - w2, -h2 * 0.72); c.lineTo(x, -h2 * 0.72); c.lineTo(x + w2, -h2 * 0.72); c.stroke();
      };
      shard(-hw * 0.62, hw * 0.3, hh * 0.62, dk(0.16));
      shard(hw * 0.62, hw * 0.3, hh * 0.66, dk(-0.1));
      shard(0, hw * 0.42, hh, col);
      break;
    }
  }
}

// ---------------------------------------------------------------- ОКНА
export const WINDOW_STYLES = [
  { id: 'square', label: 'Квадратное' },
  { id: 'round', label: 'Круглое' },
  { id: 'arched', label: 'Арочное' },
  { id: 'shutters', label: 'Со ставнями' },
  { id: 'flowerbox', label: 'С цветами' },
  { id: 'heart', label: 'Сердечко' },
  { id: 'star', label: 'Звёздочка' },
  { id: 'oval', label: 'Овальное' },
  { id: 'panorama', label: 'Панорамное' },
  { id: 'stained', label: 'Витраж' },
  { id: 'porthole', label: 'Корабельное' },
  { id: 'candy', label: 'Конфетное' },
  { id: 'crystal', label: 'Кристальное' },
  { id: 'diamond', label: 'Ромбик' },
];
export function windowDef(id) { return WINDOW_STYLES.find((s) => s.id === id) || WINDOW_STYLES[0]; }

const FR = '#fffaf0';
const GLASS = '#7fd3f5';
function glassShine(c, x, y, w, h) {
  c.fillStyle = 'rgba(255,255,255,.42)';
  c.beginPath(); c.moveTo(x, y + h * 0.7); c.lineTo(x + w * 0.45, y); c.lineTo(x + w * 0.75, y); c.lineTo(x + w * 0.3, y + h * 0.7); c.closePath(); c.fill();
}

// Окно: центр в (0,0), примерный размер 50x58. ac — цвет акцента (ставни, ящик).
export function drawWindow(c, id, ac, t) {
  ac = ac || '#e2574c';
  const lw = 4.5;
  switch (id) {
    case 'round': {
      outline(c, circleP(0, 0, 26), FR, OL, lw);
      outline(c, circleP(0, 0, 18), GLASS, null, 0);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(-6, -7, 5, 0, TAU); c.fill();
      c.strokeStyle = FR; c.lineWidth = 5.5; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.moveTo(0, -18); c.lineTo(0, 18); c.stroke();
      outline(c, circleP(0, 0, 26), null, OL, lw);
      break;
    }
    case 'arched': {
      const p = new Path2D(); p.moveTo(-24, 30); p.lineTo(-24, -4); p.arc(0, -4, 24, Math.PI, 0); p.lineTo(24, 30); p.closePath();
      outline(c, p, FR, OL, lw);
      const g = new Path2D(); g.moveTo(-15, 22); g.lineTo(-15, -3); g.arc(0, -3, 15, Math.PI, 0); g.lineTo(15, 22); g.closePath();
      outline(c, g, GLASS, null, 0);
      glassShine(c, -13, -14, 26, 30);
      c.strokeStyle = FR; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 22); c.moveTo(-15, 4); c.lineTo(15, 4); c.stroke();
      fillRR(c, -29, 27, 58, 8, 4, '#e6d2b5', OL, 4);
      break;
    }
    case 'shutters': {
      [-1, 1].forEach((s) => {
        fillRR(c, s < 0 ? -39 : 24, -27, 15, 54, 4, ac, OL, 4);
        c.strokeStyle = shade(ac, -0.3); c.lineWidth = 3;
        for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(s < 0 ? -36 : 27, -27 + i * 13.5); c.lineTo(s < 0 ? -27 : 36, -27 + i * 13.5); c.stroke(); }
      });
      fillRR(c, -23, -29, 46, 58, 7, FR, OL, lw);
      outline(c, rrP(-15, -21, 30, 42, 4), GLASS, null, 0);
      glassShine(c, -13, -18, 28, 34);
      c.strokeStyle = FR; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -21); c.lineTo(0, 21); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke();
      break;
    }
    case 'flowerbox': {
      fillRR(c, -23, -29, 46, 46, 7, FR, OL, lw);
      outline(c, rrP(-15, -21, 30, 30, 4), GLASS, null, 0);
      glassShine(c, -13, -18, 28, 24);
      c.strokeStyle = FR; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -21); c.lineTo(0, 9); c.moveTo(-15, -6); c.lineTo(15, -6); c.stroke();
      leafShape(c, -16, 20, -0.5, 16, '#5fbf5a', 0.4); leafShape(c, 16, 20, Math.PI + 0.5, 16, '#5fbf5a', 0.4);
      ['#ff7fb5', '#ffd84d', '#ff6b6b', '#b79bff'].forEach((cc, i) => flowerShape(c, -16 + i * 10.5, 17, 7, cc, 5));
      fillRR(c, -27, 21, 54, 13, 4, '#b5723c', OL, 4);
      break;
    }
    case 'heart': {
      outline(c, heartPath(0, -1, 23), FR, OL, lw);
      outline(c, heartPath(0, -1, 14.5), GLASS, null, 0);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-6, -8, 4, 2.6, -0.6, 0, TAU); c.fill();
      c.strokeStyle = FR; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -16); c.stroke();
      break;
    }
    case 'star': {
      outline(c, starPath(0, 0, 28, 13, 5, 0), FR, OL, lw);
      outline(c, starPath(0, 0, 17, 8, 5, 0), GLASS, null, 0);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-4, -5, 3.4, 0, TAU); c.fill();
      c.strokeStyle = FR; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke();
      break;
    }
    case 'oval': {
      const p = new Path2D(); p.ellipse(0, 0, 21, 29, 0, 0, TAU);
      outline(c, p, FR, OL, lw);
      const g = new Path2D(); g.ellipse(0, 0, 13.5, 22, 0, 0, TAU);
      outline(c, g, GLASS, null, 0);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-5, -9, 3.4, 8, 0.2, 0, TAU); c.fill();
      c.strokeStyle = FR; c.lineWidth = 5; c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke();
      break;
    }
    case 'panorama': {
      fillRR(c, -39, -25, 78, 50, 8, FR, OL, lw);
      outline(c, rrP(-31, -17, 62, 34, 4), GLASS, null, 0);
      glassShine(c, -28, -14, 56, 28);
      c.strokeStyle = FR; c.lineWidth = 5.5; c.beginPath(); c.moveTo(-10.5, -17); c.lineTo(-10.5, 17); c.moveTo(10.5, -17); c.lineTo(10.5, 17); c.stroke();
      fillRR(c, -43, 22, 86, 8, 4, '#e6d2b5', OL, 4);
      break;
    }
    case 'stained': {
      const p = new Path2D(); p.moveTo(-24, 30); p.lineTo(-24, -4); p.arc(0, -4, 24, Math.PI, 0); p.lineTo(24, 30); p.closePath();
      outline(c, p, FR, OL, lw);
      const cp = new Path2D(); cp.moveTo(-15, 22); cp.lineTo(-15, -3); cp.arc(0, -3, 15, Math.PI, 0); cp.lineTo(15, 22); cp.closePath();
      c.save(); c.clip(cp);
      [['#ff5f7a', 0], ['#ffd84d', 0.33], ['#5fcf9a', 0.66]].forEach(([cc, k], i) => {
        c.fillStyle = cc; c.beginPath(); c.moveTo(0, -18); c.arc(0, -3, 18, Math.PI + (i * Math.PI) / 3, Math.PI + ((i + 1) * Math.PI) / 3); c.closePath(); c.fill();
      });
      [['#8fd3ff', 7], ['#b79bff', -8]].forEach(([cc, x]) => { c.fillStyle = cc; c.fillRect(x - 7, -3, 14, 26); });
      c.strokeStyle = OL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 22); c.stroke();
      c.restore();
      outline(c, cp, null, OL, 3.5);
      break;
    }
    case 'porthole': {
      outline(c, circleP(0, 0, 27), '#f2c14e', OL, lw);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; c.fillStyle = '#c99a2c'; c.beginPath(); c.arc(Math.cos(a) * 23, Math.sin(a) * 23, 2.6, 0, TAU); c.fill(); }
      outline(c, circleP(0, 0, 18), GLASS, OL, 3.5);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-6, -7, 5, 0, TAU); c.fill();
      c.strokeStyle = '#f2c14e'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.moveTo(0, -18); c.lineTo(0, 18); c.stroke();
      break;
    }
    case 'candy': {
      outline(c, circleP(0, 0, 27), '#ffd0e4', OL, lw);
      c.save(); c.clip(circleP(0, 0, 24));
      c.fillStyle = '#ff5f8f';
      for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 14, 30); c.lineTo(i * 14 + 7, 30); c.lineTo(i * 14 + 7 + 30, -30); c.lineTo(i * 14 + 30, -30); c.closePath(); c.fill(); }
      c.restore();
      outline(c, circleP(0, 0, 27), null, OL, lw);
      outline(c, circleP(0, 0, 16), GLASS, OL, 3.5);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-5, -6, 4.4, 0, TAU); c.fill();
      break;
    }
    case 'crystal': {
      const p = new Path2D(); p.moveTo(0, -31); p.lineTo(24, 0); p.lineTo(0, 31); p.lineTo(-24, 0); p.closePath();
      outline(c, p, '#e8f4ff', OL, lw);
      const g = new Path2D(); g.moveTo(0, -22); g.lineTo(17, 0); g.lineTo(0, 22); g.lineTo(-17, 0); g.closePath();
      outline(c, g, '#9fdcff', null, 0);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -22); c.lineTo(0, 22); c.moveTo(-17, 0); c.lineTo(17, 0); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-6, -8, 3.6, 0, TAU); c.fill();
      break;
    }
    case 'diamond': {
      const p = new Path2D(); p.moveTo(0, -29); p.lineTo(24, 0); p.lineTo(0, 29); p.lineTo(-24, 0); p.closePath();
      outline(c, p, FR, OL, lw);
      const g = new Path2D(); g.moveTo(0, -18); g.lineTo(15, 0); g.lineTo(0, 18); g.lineTo(-15, 0); g.closePath();
      outline(c, g, GLASS, null, 0);
      c.strokeStyle = FR; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 18); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke();
      break;
    }
    case 'square':
    default: {
      fillRR(c, -25, -29, 50, 58, 8, FR, OL, lw);
      outline(c, rrP(-17, -21, 34, 42, 5), GLASS, null, 0);
      glassShine(c, -15, -19, 32, 36);
      c.strokeStyle = FR; c.lineWidth = 5.5; c.beginPath(); c.moveTo(0, -21); c.lineTo(0, 21); c.moveTo(-17, 0); c.lineTo(17, 0); c.stroke();
      fillRR(c, -29, 25, 58, 8, 4, '#e6d2b5', OL, 4);
      break;
    }
  }
}

// ---------------------------------------------------------------- ДВЕРИ
export const DOOR_STYLES = [
  { id: 'wood', label: 'Деревянная' },
  { id: 'barn', label: 'Амбарная' },
  { id: 'arched', label: 'Арочная' },
  { id: 'round', label: 'Круглая' },
  { id: 'double', label: 'Двойная' },
  { id: 'heart', label: 'Сердечко' },
  { id: 'sky', label: 'С окошком' },
  { id: 'candy', label: 'Карамельная' },
  { id: 'ginger', label: 'Пряничная' },
  { id: 'gold', label: 'Золотая' },
  { id: 'flower', label: 'С венком' },
  { id: 'apple', label: 'Яблочко' },
  { id: 'crystal', label: 'Кристальная' },
  { id: 'cloud', label: 'Облачная' },
  { id: 'star', label: 'Звёздная' },
  { id: 'horseshoe', label: 'С подковой' },
];
export function doorDef(id) { return DOOR_STYLES.find((s) => s.id === id) || DOOR_STYLES[0]; }

function knob(c, x, y) {
  c.fillStyle = '#f2c14e'; c.strokeStyle = OL; c.lineWidth = 3.5;
  c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 1.6, y - 1.8, 1.8, 0, TAU); c.fill();
}
function doorGrad(c, col) {
  const g = c.createLinearGradient(-31, 0, 31, 0);
  g.addColorStop(0, shade(col, -0.12)); g.addColorStop(0.4, shade(col, 0.18)); g.addColorStop(1, shade(col, -0.16));
  return g;
}
function archDoorP(top) {
  const p = new Path2D();
  p.moveTo(-31, 0); p.lineTo(-31, top); p.arc(0, top, 31, Math.PI, 0); p.lineTo(31, 0); p.closePath();
  return p;
}
function roundTopP(r) {
  const p = new Path2D();
  p.moveTo(-31, 0); p.lineTo(-31, -r); p.quadraticCurveTo(-31, -96, 0, -96); p.quadraticCurveTo(31, -96, 31, -r); p.lineTo(31, 0); p.closePath();
  return p;
}

// Дверь: середина нижнего края в (0,0), ширина 62, высота 96.
export function drawDoor(c, id, t) {
  const lw = 5;
  switch (id) {
    case 'barn': {
      outline(c, roundTopP(70), doorGrad(c, '#d9483b'), OL, lw);
      c.strokeStyle = '#fff6ea'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(-27, -8); c.lineTo(27, -80); c.moveTo(27, -8); c.lineTo(-27, -80); c.stroke();
      c.strokeStyle = rgba(OL, 0.45); c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -92); c.lineTo(0, 0); c.stroke();
      knob(c, 17, -44);
      break;
    }
    case 'arched': {
      outline(c, archDoorP(-64), doorGrad(c, '#8a6fe0'), OL, lw);
      c.strokeStyle = rgba(OL, 0.4); c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, -94); c.lineTo(0, 0); c.stroke();
      c.strokeStyle = rgba('#ffffff', 0.35); c.lineWidth = 4;
      c.beginPath(); c.arc(0, -64, 22, Math.PI, 0); c.stroke();
      knob(c, 17, -42);
      break;
    }
    case 'round': {
      const p = new Path2D(); p.moveTo(-31, 0); p.lineTo(-31, -58); p.arc(0, -58, 31, Math.PI, 0); p.lineTo(31, 0); p.closePath();
      outline(c, p, doorGrad(c, '#5fcf9f'), OL, lw);
      c.strokeStyle = rgba(OL, 0.35); c.lineWidth = 4;
      [-16, 0, 16].forEach((x) => { c.beginPath(); c.moveTo(x, -84 + Math.abs(x) * 0.5); c.lineTo(x, 0); c.stroke(); });
      knob(c, 18, -44);
      break;
    }
    case 'double': {
      fillRR(c, -31, -92, 30, 92, 7, doorGrad(c, '#ff9f68'), OL, lw);
      fillRR(c, 1, -92, 30, 92, 7, doorGrad(c, '#ff9f68'), OL, lw);
      c.strokeStyle = rgba(OL, 0.35); c.lineWidth = 3.5;
      [-16, 16].forEach((x) => { c.beginPath(); c.roundRect(x - 9, -80, 18, 62, 4); c.stroke(); });
      knob(c, -7, -44); knob(c, 7, -44);
      break;
    }
    case 'heart': {
      const p = new Path2D();
      p.moveTo(0, 0); p.bezierCurveTo(-30, -18, -38, -58, -18, -80);
      p.bezierCurveTo(-8, -92, 0, -84, 0, -76); p.bezierCurveTo(0, -84, 8, -92, 18, -80);
      p.bezierCurveTo(38, -58, 30, -18, 0, 0); p.closePath();
      outline(c, p, doorGrad(c, '#ff6fae'), OL, lw);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4;
      c.beginPath(); c.arc(-12, -56, 12, Math.PI * 0.8, Math.PI * 1.5); c.stroke();
      knob(c, 9, -40);
      break;
    }
    case 'sky': {
      outline(c, roundTopP(72), doorGrad(c, '#8fd3f4'), OL, lw);
      outline(c, circleP(0, -66, 13), FR, OL, 3.5);
      outline(c, circleP(0, -66, 8), '#d9f4ff', null, 0);
      c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(-22, -38); c.lineTo(22, -38); c.stroke();
      knob(c, 18, -34);
      break;
    }
    case 'candy': {
      outline(c, roundTopP(70), '#ffd6e4', OL, lw);
      c.save(); c.clip(roundTopP(70));
      c.fillStyle = '#ff4d7a';
      for (let i = -3; i < 5; i++) { c.beginPath(); c.moveTo(i * 20 - 10, 6); c.lineTo(i * 20 + 8, 6); c.lineTo(i * 20 - 38, -100); c.lineTo(i * 20 - 56, -100); c.closePath(); c.fill(); }
      c.restore();
      outline(c, roundTopP(70), null, OL, lw);
      knob(c, 17, -44);
      break;
    }
    case 'ginger': {
      outline(c, roundTopP(70), doorGrad(c, '#b5723c'), OL, lw);
      c.fillStyle = '#fffaf0'; c.strokeStyle = OL; c.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 6); c.beginPath(); c.arc(Math.cos(a) * 26, -70 + Math.sin(a) * 26, 8, 0, TAU); c.fill(); c.stroke(); }
      ['#ff6b7a', '#5fcf9f', '#ffd84d', '#8e63ff'].forEach((cc, i) => { c.fillStyle = cc; c.beginPath(); c.arc(-15 + i * 10, -46, 4.5, 0, TAU); c.fill(); });
      knob(c, 18, -40);
      break;
    }
    case 'gold': {
      const p = archDoorP(-66);
      const g = c.createLinearGradient(-31, 0, 31, 0); g.addColorStop(0, '#d99a1c'); g.addColorStop(0.4, '#ffe892'); g.addColorStop(1, '#d99a1c');
      outline(c, p, g, OL, lw);
      c.strokeStyle = 'rgba(120,80,10,.55)'; c.lineWidth = 3.5;
      c.beginPath(); c.roundRect(-19, -78, 38, 66, 12); c.stroke();
      c.beginPath(); c.moveTo(0, -78); c.lineTo(0, -12); c.stroke();
      c.fillStyle = '#4db8ff'; c.strokeStyle = OL; c.lineWidth = 3;
      const d = new Path2D(); d.moveTo(0, -62); d.lineTo(8, -52); d.lineTo(0, -42); d.lineTo(-8, -52); d.closePath(); c.fill(d); c.stroke(d);
      knob(c, 21, -36);
      break;
    }
    case 'flower': {
      outline(c, roundTopP(70), doorGrad(c, '#5fcf9f'), OL, lw);
      c.strokeStyle = '#3a9a63'; c.lineWidth = 8;
      c.beginPath(); c.arc(0, -54, 17, 0, TAU); c.stroke();
      ['#ff7fb5', '#ffd84d', '#ff6b6b', '#ffffff', '#b79bff'].forEach((cc, i) => {
        const a = -Math.PI / 2 + (i / 5) * TAU;
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 2.5;
        c.beginPath(); c.arc(Math.cos(a) * 17, -54 + Math.sin(a) * 17, 5, 0, TAU); c.fill(); c.stroke();
      });
      knob(c, 18, -34);
      break;
    }
    case 'apple': {
      outline(c, roundTopP(64), doorGrad(c, '#ff5a5f'), OL, lw);
      leafShape(c, 2, -92, -0.7, 18, '#5fbf5a', 0.42);
      c.strokeStyle = '#7a4a1d'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, -90); c.quadraticCurveTo(4, -99, 2, -104); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.3)';
      const hl = new Path2D(); hl.ellipse(-12, -60, 7, 15, 0.3, 0, TAU); c.fill(hl);
      knob(c, 16, -40);
      break;
    }
    case 'crystal': {
      const p = new Path2D(); p.moveTo(-27, 0); p.lineTo(-27, -52); p.lineTo(0, -96); p.lineTo(27, -52); p.lineTo(27, 0); p.closePath();
      const g = c.createLinearGradient(-27, -90, 27, 0); g.addColorStop(0, '#d9f0ff'); g.addColorStop(0.5, '#9c8bff'); g.addColorStop(1, '#6f5fe0');
      outline(c, p, g, OL, lw);
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -96); c.lineTo(0, 0); c.moveTo(-27, -52); c.lineTo(0, -52); c.lineTo(27, -52); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-10, -62, 4.4, 0, TAU); c.fill();
      knob(c, 17, -30);
      break;
    }
    case 'cloud': {
      const shapes = [[0, -52, 34], [-18, -76, 20], [18, -74, 20]];
      c.fillStyle = OL;
      c.beginPath(); c.roundRect(-34, -66, 68, 66, 22); c.fill();
      shapes.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); });
      const g = c.createLinearGradient(0, -96, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d6ecff');
      c.fillStyle = g;
      c.beginPath(); c.roundRect(-31, -62, 62, 62, 20); c.fill();
      shapes.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      knob(c, 17, -36);
      break;
    }
    case 'star': {
      outline(c, roundTopP(70), doorGrad(c, '#3f5fc0'), OL, lw);
      outline(c, starPath(0, -56, 17, 8, 5, 0), '#ffd84d', OL, 3.5);
      [[-16, -74, 5], [16, -74, 5], [-20, -40, 4], [20, -44, 4], [0, -22, 4]].forEach(([x, y, r]) => {
        c.fillStyle = '#ffe892'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      });
      knob(c, 19, -26);
      break;
    }
    case 'horseshoe': {
      outline(c, roundTopP(70), doorGrad(c, '#b5723c'), OL, lw);
      c.strokeStyle = rgba(OL, 0.35); c.lineWidth = 4;
      [-10, 10].forEach((x) => { c.beginPath(); c.moveTo(x, -90); c.lineTo(x, 0); c.stroke(); });
      c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.arc(0, -54, 18, Math.PI * 0.85, Math.PI * 2.15); c.stroke();
      c.strokeStyle = '#f2c14e'; c.lineWidth = 7; c.beginPath(); c.arc(0, -54, 18, Math.PI * 0.85, Math.PI * 2.15); c.stroke();
      knob(c, 20, -32);
      break;
    }
    case 'wood':
    default: {
      fillRR(c, -31, -96, 62, 96, 10, doorGrad(c, '#b5723c'), OL, lw);
      c.strokeStyle = rgba(OL, 0.4); c.lineWidth = 4;
      [-10, 11].forEach((x) => { c.beginPath(); c.moveTo(x, -92); c.lineTo(x, -2); c.stroke(); });
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3;
      [-20, 0, 20].forEach((x) => { c.beginPath(); c.moveTo(x, -88); c.lineTo(x, -6); c.stroke(); });
      knob(c, 18, -46);
      break;
    }
  }
}

// ---------------------------------------------------------------- САД (РАСТЕНИЯ)
export const GARDEN_STYLES = [
  { id: 'daisies', label: 'Ромашки' },
  { id: 'tulips', label: 'Тюльпаны' },
  { id: 'sunflowers', label: 'Подсолнухи' },
  { id: 'roses', label: 'Розы' },
  { id: 'cactus', label: 'Кактусы' },
  { id: 'apple_tree', label: 'Яблонька' },
  { id: 'mushrooms', label: 'Грибочки' },
  { id: 'pumpkins', label: 'Тыквы' },
  { id: 'bushes', label: 'Кусты с ягодами' },
  { id: 'pines', label: 'Ёлочки' },
  { id: 'birches', label: 'Берёзки' },
  { id: 'lavender', label: 'Лаванда' },
  { id: 'crystals', label: 'Кристаллы' },
  { id: 'candy_trees', label: 'Конфетные деревца' },
  { id: 'palms', label: 'Пальмы' },
  { id: 'butterflies', label: 'С бабочками' },
  { id: 'none', label: 'Без растений' },
];
export function gardenDef(id) { return GARDEN_STYLES.find((s) => s.id === id) || GARDEN_STYLES[GARDEN_STYLES.length - 1]; }

function stem(c, x0, y0, x1, y1, lw, col) {
  c.strokeStyle = col || '#4f9c41'; c.lineWidth = lw || 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1); c.stroke();
}

// Растение: середина нижнего края в (0,0), высота примерно 100–120.
export function drawPlant(c, id, variant, t) {
  t = t || 0;
  const v = variant || 0;
  switch (id) {
    case 'daisies': {
      [[-20, 78], [2, 98], [22, 72]].forEach(([x, hgt], i) => {
        stem(c, x * 0.3, 0, x, -hgt, 5);
        leafShape(c, x * 0.5, -hgt * 0.36, i % 2 ? 0.5 : Math.PI - 0.5, 20, '#5fbf5a', 0.36);
        flowerShape(c, x, -hgt, 12, '#ffffff', 8);
      });
      break;
    }
    case 'tulips': {
      [['#ff5f7a', -20, 62], ['#ffd84d', 2, 82], ['#ff8ec6', 22, 66]].forEach(([cc, x, hgt], i) => {
        stem(c, x * 0.3, 0, x, -hgt, 5);
        leafShape(c, x * 0.5, -22, i % 2 ? 0.9 : Math.PI - 0.9, 32, '#5fbf5a', 0.22);
        const p = new Path2D(); p.moveTo(x - 11, -hgt); p.quadraticCurveTo(x - 13, -hgt - 20, x - 6, -hgt - 18); p.lineTo(x, -hgt - 8); p.lineTo(x + 6, -hgt - 18); p.quadraticCurveTo(x + 13, -hgt - 20, x + 11, -hgt); p.quadraticCurveTo(x, -hgt + 7, x - 11, -hgt); p.closePath();
        outline(c, p, cc, OL, 3.5);
      });
      break;
    }
    case 'sunflowers': {
      [[-16, 98], [20, 80]].forEach(([x, hgt], i) => {
        stem(c, x * 0.3, 0, x, -hgt, 6);
        leafShape(c, x * 0.4, -hgt * 0.4, i ? 0.35 : -0.35, 28, '#5fbf5a', 0.36);
        leafShape(c, x * 0.5, -hgt * 0.62, i ? Math.PI - 0.35 : Math.PI + 0.35, 26, '#4fae4a', 0.36);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU;
          c.save(); c.translate(x + Math.cos(a) * 13, -hgt + Math.sin(a) * 13); c.rotate(a);
          c.beginPath(); c.ellipse(0, 0, 11, 4.6, 0, 0, TAU); c.fillStyle = '#ffd21f'; c.fill(); c.strokeStyle = 'rgba(120,80,10,.45)'; c.lineWidth = 2; c.stroke(); c.restore();
        }
        c.fillStyle = '#7a4a1d'; c.strokeStyle = OL; c.lineWidth = 3.5;
        c.beginPath(); c.arc(x, -hgt, 12, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#a66a2e'; c.beginPath(); c.arc(x - 3, -hgt - 3, 3, 0, TAU); c.fill();
      });
      break;
    }
    case 'roses': {
      [[-14, 54, 30], [14, 50, 28], [0, 40, 26]].forEach(([x, y, r], i) => {
        c.fillStyle = i % 2 ? '#4fae4a' : '#5fbf5a'; c.strokeStyle = OL; c.lineWidth = 3.5;
        c.beginPath(); c.arc(x, -y, r, 0, TAU); c.fill(); c.stroke();
      });
      [[-22, -56, '#ff6f8e'], [4, -76, '#ff8fb0'], [24, -50, '#ff4d6d'], [-4, -40, '#ffd0dc']].forEach(([x, y, cc]) => {
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 3;
        c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(120,20,50,.5)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 5, 0.4, 4.6); c.stroke();
      });
      break;
    }
    case 'cactus': {
      fillRR(c, -11, -82, 24, 82, 12, '#5fbf6a', OL, 4.5);
      fillRR(c, -34, -58, 20, 16, 9, '#5fbf6a', OL, 4.5);
      fillRR(c, -34, -74, 16, 26, 8, '#5fbf6a', OL, 4.5);
      fillRR(c, 16, -48, 18, 15, 8, '#5fbf6a', OL, 4.5);
      fillRR(c, 20, -62, 15, 24, 8, '#5fbf6a', OL, 4.5);
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(rrP(-6, -76, 6, 66, 3));
      flowerShape(c, 1, -88, 10, '#ff7fb5', 5);
      c.fillStyle = '#8fbf52'; c.beginPath(); c.ellipse(28, -2, 16, 5, 0, 0, TAU); c.fill();
      break;
    }
    case 'apple_tree': {
      fillRR(c, -8, -52, 16, 52, 5, '#a8753e', OL, 4.5);
      [[-22, -78, 28], [22, -78, 28], [0, -98, 34]].forEach(([x, y, r], i) => {
        c.fillStyle = i === 1 ? '#6fcf5f' : '#5fbf5a'; c.strokeStyle = OL; c.lineWidth = 4;
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      });
      [[-24, -84], [18, -88], [0, -112], [-10, -70], [26, -72], [-32, -70]].forEach(([x, y]) => {
        c.fillStyle = '#ff4d4d'; c.strokeStyle = OL; c.lineWidth = 2.5;
        c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 2, y - 2, 1.6, 0, TAU); c.fill();
      });
      break;
    }
    case 'mushrooms': {
      [[-20, 34, 0.8], [10, 52, 1], [34, 28, 0.7]].forEach(([x, hgt, k]) => {
        fillRR(c, x - 7 * k, -hgt, 14 * k, hgt, 5, '#fff0d2', OL, 3.5);
        const p = new Path2D(); p.moveTo(x - 24 * k, -hgt + 4); p.bezierCurveTo(x - 24 * k, -hgt - 26 * k, x + 24 * k, -hgt - 26 * k, x + 24 * k, -hgt + 4); p.closePath();
        outline(c, p, '#e2574c', OL, 4);
        c.fillStyle = '#fff6e6';
        c.beginPath(); c.arc(x - 9 * k, -hgt - 6 * k, 4.5 * k, 0, TAU); c.arc(x + 6 * k, -hgt - 12 * k, 3.6 * k, 0, TAU); c.arc(x + 13 * k, -hgt - 2 * k, 3 * k, 0, TAU); c.fill();
      });
      break;
    }
    case 'pumpkins': {
      [[-14, 34, 1], [22, 24, 0.78]].forEach(([x, r, k]) => {
        for (let i = -1; i <= 1; i++) {
          c.fillStyle = i === 0 ? '#ff9a3c' : '#ef8529'; c.strokeStyle = OL; c.lineWidth = 3.5;
          c.beginPath(); c.ellipse(x + i * r * 0.42, -r, r * (i === 0 ? 0.72 : 0.44), r * 0.82, 0, 0, TAU); c.fill(); c.stroke();
        }
        c.strokeStyle = '#4f8f3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -r * 1.8); c.quadraticCurveTo(x + 6, -r * 1.8 - 12, x + 14, -r * 1.8 - 8); c.stroke();
      });
      leafShape(c, -32, -38, -0.7, 22, '#5fbf5a', 0.36);
      break;
    }
    case 'bushes': {
      [[-16, -34, 28], [18, -32, 26], [0, -50, 26]].forEach(([x, y, r], i) => {
        c.fillStyle = i === 1 ? '#4fae4a' : '#5fbf5a'; c.strokeStyle = OL; c.lineWidth = 4;
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      });
      [[-24, -46, '#ff4d6d'], [-6, -62, '#8e63ff'], [14, -48, '#ff4d6d'], [26, -34, '#ffd84d'], [-2, -34, '#ff4d6d'], [8, -70, '#ff4d6d']].forEach(([x, y, cc]) => {
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.stroke();
      });
      break;
    }
    case 'pines': {
      [[-16, 1], [20, 0.78]].forEach(([x, k]) => {
        fillRR(c, x - 6 * k, -22 * k, 12 * k, 22 * k, 4, '#9c6a3c', OL, 3.5);
        [[-26, -64, 24], [0, -100, 22]].forEach(([dy0, dy1, r]) => {
          const p = new Path2D(); p.moveTo(x, dy1 * k - 16); p.lineTo(x + r * k, dy0 * k + 14); p.lineTo(x - r * k, dy0 * k + 14); p.closePath();
          outline(c, p, '#3f9f5f', OL, 3.5);
          c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, dy1 * k - 10); c.lineTo(x - r * k * 0.4, dy0 * k + 4); c.stroke();
        });
      });
      break;
    }
    case 'birches': {
      [[-14, 1], [20, 0.84]].forEach(([x, k]) => {
        fillRR(c, x - 6 * k, -74 * k, 12 * k, 74 * k, 4, '#fffaf0', OL, 3.5);
        c.strokeStyle = '#3a3a3a'; c.lineWidth = 3.5;
        [-14, -30, -48, -62].forEach((dy, i) => { c.beginPath(); c.moveTo(x - 5 * k, dy * k); c.lineTo(x + (i % 2 ? 4 : -1) * k, dy * k - 3); c.stroke(); });
        [[-4, -84, 24], [16, -76, 20]].forEach(([dx, dy, r], i) => {
          c.fillStyle = i ? '#8fd66a' : '#9fe07a'; c.strokeStyle = OL; c.lineWidth = 3.5;
          c.beginPath(); c.arc(x + dx * k, dy * k, r * k, 0, TAU); c.fill(); c.stroke();
        });
      });
      break;
    }
    case 'lavender': {
      [[-22, 62], [-10, 82], [2, 72], [14, 88], [26, 64]].forEach(([x, hgt], i) => {
        stem(c, x * 0.3, 0, x, -hgt, 4, '#6fae5a');
        for (let k = 0; k < 6; k++) {
          c.fillStyle = k % 2 ? '#a678e8' : '#b98bf5'; c.strokeStyle = 'rgba(60,30,90,.5)'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(x, -hgt + 4 - k * 7, 6.5 - k * 0.4, 5, i * 0.2, 0, TAU); c.fill(); c.stroke();
        }
      });
      break;
    }
    case 'crystals': {
      [[-16, 44, 26, '#ff8ec6'], [16, 54, 22, '#8fd3ff'], [0, 78, 28, '#b79bff']].forEach(([x, hgt, w2, cc]) => {
        const p = new Path2D(); p.moveTo(x - w2, 0); p.lineTo(x - w2, -hgt * 0.66); p.lineTo(x, -hgt); p.lineTo(x + w2, -hgt * 0.66); p.lineTo(x + w2, 0); p.closePath();
        const g = c.createLinearGradient(x - w2, -hgt, x + w2, 0); g.addColorStop(0, shade(cc, 0.55)); g.addColorStop(0.5, cc); g.addColorStop(1, shade(cc, -0.15));
        outline(c, p, g, OL, 4);
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -hgt); c.lineTo(x, 0); c.stroke();
      });
      c.fillStyle = '#8f8aa0'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, -2, 38, 9, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-8, -52, 4, 0, TAU); c.fill();
      break;
    }
    case 'candy_trees': {
      [[-18, 1, '#ff5f8f'], [20, 0.8, '#5fb8ff']].forEach(([x, k, cc]) => {
        c.strokeStyle = '#fff0d2'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -56 * k); c.stroke();
        c.strokeStyle = OL; c.lineWidth = 2.5;
        c.fillStyle = cc; c.strokeStyle = OL; c.lineWidth = 4;
        c.beginPath(); c.arc(x, -56 * k - 18 * k, 22 * k, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 6 * k; c.beginPath();
        for (let a = 0; a < 9; a += 0.2) { const r = a * 2.2 * k; const px = x + Math.cos(a) * r, py = -56 * k - 18 * k + Math.sin(a) * r; if (a === 0) c.moveTo(px, py); else c.lineTo(px, py); }
        c.stroke();
      });
      break;
    }
    case 'palms': {
      [[-16, 1], [20, 0.8]].forEach(([x, k]) => {
        c.strokeStyle = OL; c.lineWidth = 15 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 8 * k, -44 * k, x + 2 * k, -84 * k); c.stroke();
        c.strokeStyle = '#b9844a'; c.lineWidth = 9 * k; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 8 * k, -44 * k, x + 2 * k, -84 * k); c.stroke();
        const tx = x + 2 * k, ty = -84 * k;
        [-2.7, -2.1, -1.5, -0.9, -0.3, 0.3, 0.9].forEach((a) => leafShape(c, tx, ty, a, 44 * k, a > -1.5 && a < 0 ? '#5fbf5a' : '#4fae4a', 0.3));
        c.fillStyle = '#8a5a2c'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(tx - 6 * k, ty + 8 * k, 6 * k, 0, TAU); c.fill(); c.stroke();
        c.beginPath(); c.arc(tx + 7 * k, ty + 9 * k, 6 * k, 0, TAU); c.fill(); c.stroke();
      });
      break;
    }
    case 'butterflies': {
      [[-20, 46, '#ff7fb5'], [4, 60, '#ffd84d'], [24, 42, '#b79bff']].forEach(([x, hgt, cc], i) => {
        stem(c, x * 0.3, 0, x, -hgt, 4);
        leafShape(c, x * 0.5, -hgt * 0.3, i % 2 ? 0.5 : Math.PI - 0.5, 16, '#5fbf5a', 0.36);
        flowerShape(c, x, -hgt, 11, cc, 5);
      });
      [[-18, -92, 0, '#ff8ec6', '#ff5f9f'], [22, -78, 1.6, '#8fd3ff', '#4fb0f0']].forEach(([x, y, ph, c1, c2]) => {
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + ph));
        c.save(); c.translate(x + Math.sin(t * 2.6 + ph) * 8, y + Math.cos(t * 3.1 + ph) * 5);
        [-1, 1].forEach((s) => {
          c.save(); c.scale(s * flap, 1);
          c.fillStyle = c1; c.strokeStyle = OL; c.lineWidth = 3;
          c.beginPath(); c.ellipse(11, -6, 12, 9, 0.3, 0, TAU); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(8, 6, 8, 6, -0.3, 0, TAU); c.fillStyle = c2; c.fill(); c.stroke();
          c.restore();
        });
        c.fillStyle = OL; c.beginPath(); c.ellipse(0, 0, 2.6, 8, 0, 0, TAU); c.fill();
        c.restore();
      });
      break;
    }
    case 'none':
    default:
      break;
  }
}

// ---------------------------------------------------------------- СТАТУИ И УКРАШЕНИЯ
export const STATUE_STYLES = [
  { id: 'none', label: 'Без статуи' },
  { id: 'star', label: 'Звезда' },
  { id: 'pony', label: 'Золотая пони' },
  { id: 'fountain', label: 'Фонтанчик' },
  { id: 'gnome', label: 'Гномик' },
  { id: 'birdbath', label: 'Купалка для птиц' },
  { id: 'sun_clock', label: 'Солнечные часы' },
  { id: 'lamp', label: 'Фонарик' },
  { id: 'pinwheel', label: 'Вертушка' },
  { id: 'windmill', label: 'Мельница' },
  { id: 'apple', label: 'Яблоко' },
  { id: 'dragon', label: 'Дракончик' },
  { id: 'heart', label: 'Сердечко' },
  { id: 'teapot', label: 'Чайничек' },
];
export function statueDef(id) { return STATUE_STYLES.find((s) => s.id === id) || STATUE_STYLES[0]; }

function pedestal(c, w, h, col) {
  fillRR(c, -w / 2, -h, w, h + 4, 5, col || '#cfc7bb', OL, 4);
  fillRR(c, -w / 2 - 6, -10, w + 12, 12, 5, shade(col || '#cfc7bb', -0.14), OL, 4);
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-w / 2 + 5, -h + 4, w * 0.22, h - 8);
}
const GOLD = '#f2c14e', GOLD_D = '#a8781c';

// Статуя: середина нижнего края в (0,0), высота примерно 110–140.
export function drawStatue(c, id, t) {
  t = t || 0;
  switch (id) {
    case 'star': {
      pedestal(c, 46, 32);
      const g = c.createLinearGradient(0, -104, 0, -32); g.addColorStop(0, '#ffe892'); g.addColorStop(1, '#e8a92c');
      outline(c, starPath(0, -68, 36, 17, 5, 0), g, OL, 4.5);
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-8, -76, 5, 0, TAU); c.fill();
      break;
    }
    case 'pony': {
      pedestal(c, 62, 30);
      const parts = [
        ['e', 0, -66, 28, 17], ['e', 25, -92, 13, 15, -0.25], ['c', 31, -108, 12], ['r', -17, -70, 8, 34, 5], ['r', 9, -68, 8, 32, 5], ['r', -27, -68, 8, 32, 5],
      ];
      c.fillStyle = GOLD_D; c.strokeStyle = GOLD_D; c.lineWidth = 8; c.lineJoin = 'round'; c.lineCap = 'round';
      // ноги, тело, шея, голова — сначала контур, потом заливка
      const drawAll = (pass) => {
        c.fillStyle = pass ? GOLD : GOLD_D; c.strokeStyle = pass ? GOLD : GOLD_D;
        [-17, -3, 10, 22].forEach((x) => { c.beginPath(); c.roundRect(x - 4, -52, 8, 24, 4); c.fill(); if (!pass) c.stroke(); });
        c.beginPath(); c.ellipse(0, -66, 27, 16, -0.05, 0, TAU); c.fill();
        const neck = new Path2D(); neck.moveTo(14, -74); neck.lineTo(24, -98); neck.lineTo(38, -94); neck.lineTo(30, -64); neck.closePath(); c.fill(neck);
        c.beginPath(); c.arc(33, -104, 12, 0, TAU); c.fill();
        const ear = new Path2D(); ear.moveTo(26, -112); ear.lineTo(30, -126); ear.lineTo(37, -114); ear.closePath(); c.fill(ear);
        c.strokeStyle = pass ? GOLD : GOLD_D; c.lineWidth = 9; c.beginPath(); c.moveTo(-26, -70); c.quadraticCurveTo(-46, -60, -40, -34); c.quadraticCurveTo(-38, -26, -44, -22); c.stroke();
      };
      drawAll(false); drawAll(true);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-8, -72, 12, 4, -0.2, 0, TAU); c.fill();
      c.fillStyle = GOLD_D; c.beginPath(); c.arc(37, -106, 1.8, 0, TAU); c.fill();
      c.strokeStyle = GOLD_D; c.lineWidth = 2.5; c.beginPath(); c.arc(28, -108, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      break;
    }
    case 'fountain': {
      pedestal(c, 76, 20, '#d6cfc4');
      c.fillStyle = '#cfc7bb'; c.strokeStyle = OL; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, -26, 40, 14, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#7fd3f5'; c.beginPath(); c.ellipse(0, -28, 33, 10, 0, 0, TAU); c.fill();
      c.fillStyle = '#cfc7bb'; c.beginPath(); c.roundRect(-7, -62, 14, 34, 5); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, -62, 20, 7, 0, 0, TAU); c.fillStyle = '#d6cfc4'; c.fill(); c.stroke();
      c.fillStyle = '#7fd3f5'; c.beginPath(); c.ellipse(0, -63, 15, 4.6, 0, 0, TAU); c.fill();
      for (let i = 0; i < 8; i++) {
        const k = (t * 0.9 + i / 8) % 1;
        const a = (i / 8) * TAU;
        const r = 8 + k * 30;
        c.fillStyle = rgba('#7fd3f5', 0.85 - k * 0.6);
        c.beginPath(); c.arc(Math.cos(a) * r, -66 - Math.sin(k * Math.PI) * 22 + k * 34, 3.6 - k * 1.6, 0, TAU); c.fill();
      }
      c.strokeStyle = rgba('#bfeaff', 0.9); c.lineWidth = 4; c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(10 + Math.sin(t * 5) * 3, -86, 0, -96); c.stroke();
      break;
    }
    case 'gnome': {
      fillRR(c, -30, -12, 60, 14, 5, '#7a9a4a', OL, 4);
      fillRR(c, -16, -50, 32, 40, 10, '#4f7fd0', OL, 4.5);
      fillRR(c, -11, -54, 9, 14, 4, '#4f7fd0', OL, 3.5); fillRR(c, 2, -54, 9, 14, 4, '#4f7fd0', OL, 3.5);
      c.fillStyle = '#ffd9b0'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(0, -66, 15, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.strokeStyle = OL; c.lineWidth = 3.5;
      const beard = new Path2D(); beard.moveTo(-14, -60); beard.quadraticCurveTo(-16, -34, 0, -24); beard.quadraticCurveTo(16, -34, 14, -60); beard.quadraticCurveTo(0, -50, -14, -60); beard.closePath(); c.fill(beard); c.stroke(beard);
      c.fillStyle = OL; c.beginPath(); c.arc(-5, -68, 2, 0, TAU); c.arc(5, -68, 2, 0, TAU); c.fill();
      c.fillStyle = '#ff9a8f'; c.beginPath(); c.arc(0, -63, 3.6, 0, TAU); c.fill();
      const hat = new Path2D(); hat.moveTo(-17, -74); hat.quadraticCurveTo(0, -122, 18, -76); hat.quadraticCurveTo(0, -68, -17, -74); hat.closePath();
      outline(c, hat, '#e2574c', OL, 4.5);
      fillRR(c, -24, -16, 12, 10, 4, '#7a4a1d', OL, 3.5); fillRR(c, 12, -16, 12, 10, 4, '#7a4a1d', OL, 3.5);
      break;
    }
    case 'birdbath': {
      fillRR(c, -24, -10, 48, 12, 5, '#cfc7bb', OL, 4);
      fillRR(c, -7, -58, 14, 50, 5, '#d6cfc4', OL, 4);
      c.fillStyle = '#d6cfc4'; c.strokeStyle = OL; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, -60, 34, 11, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#7fd3f5'; c.beginPath(); c.ellipse(0, -62, 27, 7.5, 0, 0, TAU); c.fill();
      c.save(); c.translate(20, -66); c.fillStyle = '#5fb8ff'; c.strokeStyle = OL; c.lineWidth = 3;
      c.beginPath(); c.ellipse(0, 0, 10, 7, -0.2, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.arc(8, -8, 6, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ffd84d'; c.beginPath(); c.moveTo(13, -9); c.lineTo(20, -7); c.lineTo(13, -5); c.closePath(); c.fill(); c.stroke();
      c.restore();
      c.fillStyle = OL; c.beginPath(); c.arc(-12 + Math.sin(t * 2) * 2, -68, 2, 0, TAU); c.fill();
      break;
    }
    case 'sun_clock': {
      fillRR(c, -34, -14, 68, 16, 6, '#cfc7bb', OL, 4);
      fillRR(c, -24, -54, 48, 42, 8, '#d6cfc4', OL, 4);
      ['9', '12', '3', '6'].forEach((n, i) => {
        const a = -Math.PI / 2 + (i / 4) * TAU;
        c.fillStyle = '#8a7a66'; c.beginPath(); c.arc(Math.cos(a) * 15, -34 + Math.sin(a) * 15, 2.4, 0, TAU); c.fill();
      });
      const g = c.createLinearGradient(0, -116, 0, -58); g.addColorStop(0, '#ffe892'); g.addColorStop(1, '#e8a92c');
      c.fillStyle = g; c.strokeStyle = OL; c.lineWidth = 4;
      c.beginPath(); c.arc(0, -86, 24, 0, TAU); c.fill(); c.stroke();
      c.save(); c.translate(0, -86); c.rotate(t * 0.25);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        c.save(); c.rotate(a); c.beginPath(); c.moveTo(-5, -28); c.lineTo(0, -40); c.lineTo(5, -28); c.closePath();
        c.fillStyle = '#ffd84d'; c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.restore();
      }
      c.restore();
      c.fillStyle = '#fff6e6'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.arc(0, -86, 10, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -86); c.lineTo(Math.cos(1.9) * 19, -86 + Math.sin(1.9) * 19); c.stroke();
      break;
    }
    case 'lamp': {
      fillRR(c, -16, -12, 32, 14, 5, '#4a5568', OL, 4);
      fillRR(c, -5, -92, 10, 82, 4, '#3f4a5c', OL, 4);
      const pulse = 0.75 + Math.sin(t * 3) * 0.25;
      const gg = c.createRadialGradient(0, -104, 2, 0, -104, 62);
      gg.addColorStop(0, rgba('#ffe27a', 0.55 * pulse)); gg.addColorStop(1, rgba('#ffe27a', 0));
      c.fillStyle = gg; c.beginPath(); c.arc(0, -104, 62, 0, TAU); c.fill();
      fillRR(c, -16, -120, 32, 34, 8, '#3f4a5c', OL, 4.5);
      fillRR(c, -11, -115, 22, 24, 5, '#ffe98a', OL, 3.5);
      fillRR(c, -20, -126, 40, 10, 4, '#4a5568', OL, 4);
      c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(0, -103, 6, 0, TAU); c.fill();
      break;
    }
    case 'pinwheel': {
      fillRR(c, -5, -112, 10, 108, 4, '#c98a52', OL, 4);
      c.save(); c.translate(0, -116); c.rotate(t * 2.2);
      ['#ff5f7a', '#ffd84d', '#5fb8ff', '#5fcf8a'].forEach((cc, i) => {
        c.save(); c.rotate((i * Math.PI) / 2);
        const p = new Path2D(); p.moveTo(0, 0); p.lineTo(34, -12); p.lineTo(24, 10);
        p.quadraticCurveTo(14, 0, 0, 0); p.closePath();
        outline(c, p, cc, OL, 3.5);
        c.restore();
      });
      c.fillStyle = '#fff6e6'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.stroke();
      c.restore();
      break;
    }
    case 'windmill': {
      const body = new Path2D(); body.moveTo(-26, 0); body.lineTo(-16, -64); body.lineTo(16, -64); body.lineTo(26, 0); body.closePath();
      outline(c, body, '#fff3d6', OL, 4.5);
      c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 3; [-30, -48].forEach((y) => { c.beginPath(); c.moveTo(-22, y); c.lineTo(22, y); c.stroke(); });
      const roof = new Path2D(); roof.moveTo(-22, -64); roof.lineTo(0, -86); roof.lineTo(22, -64); roof.closePath();
      outline(c, roof, '#e2574c', OL, 4.5);
      fillRR(c, -8, -26, 16, 26, 6, '#b5723c', OL, 3.5);
      c.save(); c.translate(0, -80); c.rotate(t * 1.6);
      for (let i = 0; i < 4; i++) {
        c.save(); c.rotate((i * Math.PI) / 2);
        c.fillStyle = '#fff6e6'; c.strokeStyle = OL; c.lineWidth = 3.5;
        c.beginPath(); c.roundRect(-5, -46, 10, 42, 3); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(90,51,32,.45)'; c.lineWidth = 2;
        for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-5, -40 + k * 10); c.lineTo(5, -40 + k * 10); c.stroke(); }
        c.restore();
      }
      c.fillStyle = '#f2c14e'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.stroke();
      c.restore();
      break;
    }
    case 'apple': {
      pedestal(c, 50, 30);
      const p = blobPath(30, 54, 0.9, 0.74);
      c.save(); c.translate(0, -38);
      const g = c.createLinearGradient(-30, -54, 30, 0); g.addColorStop(0, '#ff8578'); g.addColorStop(0.5, '#ff4d4d'); g.addColorStop(1, '#d93a3a');
      outline(c, p, g, OL, 4.5);
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-14, -36, 7, 14, 0.5, 0, TAU); c.fill();
      c.restore();
      c.strokeStyle = '#7a4a1d'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -90); c.quadraticCurveTo(4, -102, 2, -108); c.stroke();
      leafShape(c, 4, -100, -0.6, 22, '#5fbf5a', 0.4);
      break;
    }
    case 'dragon': {
      pedestal(c, 46, 24);
      c.strokeStyle = OL; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-40, -28, -34, -50); c.stroke();
      c.strokeStyle = '#9c7ae8'; c.lineWidth = 9; c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-40, -28, -34, -50); c.stroke();
      const body = new Path2D(); body.ellipse(0, -52, 21, 25, 0, 0, TAU);
      outline(c, body, '#a98bf5', OL, 4.5);
      c.fillStyle = '#e8d9ff'; c.beginPath(); c.ellipse(0, -48, 12, 16, 0, 0, TAU); c.fill();
      [[-16, -64], [-8, -76], [2, -78], [12, -72]].forEach(([x, y]) => {
        const p = new Path2D(); p.moveTo(x - 6, y + 6); p.lineTo(x + 3, y - 9); p.lineTo(x + 7, y + 6); p.closePath();
        outline(c, p, '#5fcf9f', OL, 3);
      });
      const head = new Path2D(); head.arc(6, -90, 17, 0, TAU);
      outline(c, head, '#a98bf5', OL, 4.5);
      c.fillStyle = '#ffd0b3'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.ellipse(22, -86, 13, 9, 0.15, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = OL; c.beginPath(); c.arc(17, -88, 1.8, 0, TAU); c.arc(24, -87, 1.8, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.strokeStyle = OL; c.lineWidth = 3;
      c.beginPath(); c.arc(4, -98, 6.5, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = OL; c.beginPath(); c.arc(6, -98, 3, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(4.6, -99.6, 1.1, 0, TAU); c.fill();
      const wing = new Path2D(); wing.moveTo(-6, -62); wing.quadraticCurveTo(-34, -78, -24, -52); wing.closePath();
      outline(c, wing, '#5fcf9f', OL, 3.5);
      break;
    }
    case 'heart': {
      pedestal(c, 46, 28);
      const g = c.createLinearGradient(0, -102, 0, -28); g.addColorStop(0, '#ffb0d0'); g.addColorStop(1, '#ff5f9f');
      outline(c, heartPath(0, -66, 30), g, OL, 4.5);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-13, -82, 6, 3.6, -0.6, 0, TAU); c.fill();
      break;
    }
    case 'teapot': {
      pedestal(c, 52, 26);
      c.strokeStyle = OL; c.lineWidth = 15; c.beginPath(); c.arc(-24, -62, 20, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
      c.strokeStyle = '#ff9ecb'; c.lineWidth = 8; c.beginPath(); c.arc(-24, -62, 20, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
      const sp = new Path2D(); sp.moveTo(22, -70); sp.quadraticCurveTo(46, -72, 48, -92); sp.lineTo(58, -90); sp.quadraticCurveTo(56, -58, 20, -52); sp.closePath();
      outline(c, sp, '#ff8ec6', OL, 4);
      const body = new Path2D(); body.ellipse(0, -62, 26, 26, 0, 0, TAU);
      const g = c.createLinearGradient(-26, -88, 26, -36); g.addColorStop(0, '#ffd0e4'); g.addColorStop(0.5, '#ff8ec6'); g.addColorStop(1, '#e0568f');
      outline(c, body, g, OL, 4.5);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-10, -74, 6, 10, 0.4, 0, TAU); c.fill();
      c.fillStyle = '#ffffff';
      [[-8, -58, 3.4], [8, -66, 3], [6, -50, 3], [-10, -70, 2.6]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
      fillRR(c, -9, -92, 18, 10, 4, '#ffe892', OL, 3.5);
      c.fillStyle = '#ff5f9f'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(0, -96, 6, 0, TAU); c.fill(); c.stroke();
      break;
    }
    case 'none':
    default:
      break;
  }
}

// ---------------------------------------------------------------- ЗАБОРЫ
export const FENCE_STYLES = [
  { id: 'picket', label: 'Деревянный', col: '#d9a05b' },
  { id: 'white', label: 'Белый', col: '#ffffff' },
  { id: 'rainbow', label: 'Радужный', col: '#ff8ec6' },
  { id: 'stone', label: 'Каменный', col: '#cfc7bb' },
  { id: 'hedge', label: 'Живая изгородь', col: '#5fbf5a' },
  { id: 'candy', label: 'Карамельный', col: '#ff5f8f' },
  { id: 'gold', label: 'Золотой', col: '#f2c14e' },
  { id: 'wrought', label: 'Кованый', col: '#4a4a5a' },
  { id: 'bamboo', label: 'Бамбуковый', col: '#e0c06a' },
  { id: 'log', label: 'Из брёвнышек', col: '#b5723c' },
  { id: 'mushroom', label: 'Грибной', col: '#e2574c' },
  { id: 'flags', label: 'С флажками', col: '#ffd84d' },
  { id: 'none', label: 'Без забора', col: '#c98a52' },
];
export function fenceDef(id) { return FENCE_STYLES.find((s) => s.id === id) || FENCE_STYLES[0]; }

function picket(c, x, y, w, h, col, rounded) {
  const p = new Path2D();
  if (rounded) {
    p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y - h + w / 2); p.arc(x, y - h + w / 2, w / 2, Math.PI, 0); p.lineTo(x + w / 2, y); p.closePath();
  } else {
    p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y - h + w * 0.9); p.lineTo(x, y - h); p.lineTo(x + w / 2, y - h + w * 0.9); p.lineTo(x + w / 2, y); p.closePath();
  }
  c.fillStyle = col; c.fill(p); c.strokeStyle = OL; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke(p);
}

// Забор в мировых координатах: от x0 до x1 по линии y (низ).
export function drawFence(c, kind, x0, x1, y, t) {
  t = t || 0;
  const len = x1 - x0;
  if (len < 8) return;
  const rails = (col, y1, y2, h) => {
    [y1, y2].forEach((yy) => fillRR(c, x0, yy, len, h, 3, col, OL, 3.2));
  };
  switch (kind) {
    case 'white': {
      rails('#f0eee8', y - 42, y - 20, 8);
      for (let x = x0 + 12; x <= x1 - 6; x += 22) picket(c, x, y, 13, 52, '#ffffff', true);
      break;
    }
    case 'rainbow': {
      rails('#c98a52', y - 40, y - 18, 7);
      let i = 0;
      for (let x = x0 + 12; x <= x1 - 6; x += 22, i++) picket(c, x, y, 13, 52, RAINBOW[i % RAINBOW.length], false);
      break;
    }
    case 'stone': {
      const p = new Path2D(); p.roundRect(x0, y - 46, len, 50, 8);
      c.fillStyle = '#cfc7bb'; c.fill(p); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(p);
      c.save(); c.clip(p);
      let i = 0;
      for (let row = 0; row < 3; row++) {
        const yy = y - 42 + row * 15;
        for (let x = x0 + (row % 2 ? -10 : 0); x < x1; x += 34, i++) {
          c.fillStyle = ['#ded7cc', '#c2b9ab', '#d2cabe', '#b8b0a2'][(i + row) % 4];
          c.beginPath(); c.roundRect(x + 2, yy, 30, 13, 5); c.fill();
          c.strokeStyle = rgba(OL, 0.35); c.lineWidth = 2.5; c.stroke();
        }
      }
      c.restore();
      break;
    }
    case 'hedge': {
      c.fillStyle = OL;
      for (let x = x0; x <= x1 + 10; x += 26) { c.beginPath(); c.arc(x, y - 26, 27, Math.PI, TAU); c.arc(x, y - 24, 27, 0, Math.PI); c.fill(); }
      c.fillRect(x0 - 24, y - 28, len + 52, 28);
      let i = 0;
      for (let x = x0; x <= x1 + 10; x += 26, i++) {
        c.fillStyle = i % 2 ? '#4fae4a' : '#5fbf5a';
        c.beginPath(); c.arc(x, y - 25, 24, 0, TAU); c.fill();
      }
      c.fillStyle = '#6fcf6a';
      for (let x = x0 + 6; x <= x1; x += 26) { c.beginPath(); c.ellipse(x, y - 38, 12, 7, -0.4, 0, TAU); c.fill(); }
      c.fillStyle = '#ff6b8a';
      for (let x = x0 + 16; x <= x1; x += 52) { c.beginPath(); c.arc(x, y - 24, 3.6, 0, TAU); c.fill(); }
      break;
    }
    case 'candy': {
      for (let x = x0 + 10; x <= x1 - 6; x += 32) {
        const p = rrP(x - 6, y - 46, 12, 48, 5);
        c.fillStyle = '#fff6fb'; c.fill(p); c.strokeStyle = OL; c.lineWidth = 3.2; c.stroke(p);
        c.save(); c.clip(p); c.fillStyle = '#ff4d7a';
        for (let k = -2; k < 4; k++) { c.beginPath(); c.moveTo(x - 8 + k * 10, y + 2); c.lineTo(x - 3 + k * 10, y + 2); c.lineTo(x - 3 + k * 10 + 26, y - 48); c.lineTo(x - 8 + k * 10 + 26, y - 48); c.closePath(); c.fill(); }
        c.restore();
        c.fillStyle = '#ffd84d'; c.strokeStyle = OL; c.lineWidth = 3.2; c.beginPath(); c.arc(x, y - 52, 8, 0, TAU); c.fill(); c.stroke();
      }
      break;
    }
    case 'gold': {
      rails('#e8b93c', y - 42, y - 20, 8);
      let i = 0;
      for (let x = x0 + 12; x <= x1 - 6; x += 24, i++) {
        picket(c, x, y, 13, 50, '#f2c14e', false);
        if (i % 2 === 0) { c.fillStyle = '#ffe892'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 56, 6, 0, TAU); c.fill(); c.stroke(); }
      }
      break;
    }
    case 'wrought': {
      rails('#3f3f4f', y - 46, y - 8, 6);
      let i = 0;
      for (let x = x0 + 8; x <= x1 - 4; x += 18, i++) {
        c.strokeStyle = OL; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 54); c.stroke();
        c.strokeStyle = '#4a4a5a'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 54); c.stroke();
        c.fillStyle = '#4a4a5a'; c.strokeStyle = OL; c.lineWidth = 2.6;
        const d = new Path2D(); d.moveTo(x, y - 64); d.lineTo(x + 5, y - 56); d.lineTo(x, y - 48); d.lineTo(x - 5, y - 56); d.closePath(); c.fill(d); c.stroke(d);
        if (i % 2 === 0) { c.strokeStyle = '#4a4a5a'; c.lineWidth = 3.4; c.beginPath(); c.arc(x + 9, y - 34, 7, Math.PI * 0.2, Math.PI * 1.5); c.stroke(); }
      }
      break;
    }
    case 'bamboo': {
      for (let x = x0 + 8; x <= x1 - 4; x += 20) {
        fillRR(c, x - 5.5, y - 52, 11, 54, 4, '#e0c06a', shade('#e0c06a', -0.4), 3.2);
        c.strokeStyle = shade('#e0c06a', -0.35); c.lineWidth = 3;
        [y - 40, y - 24, y - 8].forEach((yy) => { c.beginPath(); c.moveTo(x - 5.5, yy); c.lineTo(x + 5.5, yy); c.stroke(); });
      }
      fillRR(c, x0, y - 36, len, 8, 4, '#d9b45a', OL, 3.2);
      fillRR(c, x0, y - 16, len, 8, 4, '#d9b45a', OL, 3.2);
      break;
    }
    case 'log': {
      c.save(); c.beginPath(); c.rect(x0, y - 44, len, 46); c.clip();
      for (let row = 0; row < 2; row++) {
        const yy = y - 22 + row * 22;
        fillRR(c, x0 - 4, yy - 20, len + 8, 20, 9, row ? '#c98a52' : '#b5723c', OL, 3.6);
        c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0, yy - 17, len, 5);
      }
      c.restore();
      [x0, x1].forEach((x) => {
        [y - 32, y - 10].forEach((yy) => {
          c.fillStyle = '#e8c08a'; c.strokeStyle = OL; c.lineWidth = 3.6;
          c.beginPath(); c.ellipse(x, yy, 6, 10, 0, 0, TAU); c.fill(); c.stroke();
          c.strokeStyle = shade('#e8c08a', -0.4); c.lineWidth = 2; c.beginPath(); c.ellipse(x, yy, 2.5, 5, 0, 0, TAU); c.stroke();
        });
      });
      break;
    }
    case 'mushroom': {
      for (let x = x0 + 14; x <= x1 - 8; x += 30) {
        fillRR(c, x - 6, y - 32, 12, 34, 5, '#fff0d2', OL, 3.2);
        const p = new Path2D(); p.moveTo(x - 20, y - 30); p.bezierCurveTo(x - 20, y - 54, x + 20, y - 54, x + 20, y - 30); p.closePath();
        outline(c, p, '#e2574c', OL, 3.6);
        c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(x - 7, y - 40, 3.6, 0, TAU); c.arc(x + 6, y - 44, 3, 0, TAU); c.arc(x + 10, y - 36, 2.4, 0, TAU); c.fill();
      }
      break;
    }
    case 'flags': {
      for (let x = x0 + 10; x <= x1 - 4; x += 56) {
        fillRR(c, x - 4.5, y - 56, 9, 58, 4, '#c98a52', OL, 3.2);
        c.fillStyle = '#ffd84d'; c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y - 60, 5, 0, TAU); c.fill(); c.stroke();
      }
      let i = 0;
      for (let x = x0 + 10; x + 56 <= x1 + 10; x += 56, i++) {
        c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 50); c.quadraticCurveTo(x + 28, y - 36, x + 56, y - 50); c.stroke();
        c.strokeStyle = '#f7e2b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 50); c.quadraticCurveTo(x + 28, y - 36, x + 56, y - 50); c.stroke();
        for (let k = 0; k < 3; k++) {
          const u = 0.2 + k * 0.28;
          const fx = x + 56 * u, fy = y - 50 + 4 * Math.sin(u * Math.PI) * 2 + 2 + (1 - Math.sin(u * Math.PI)) * 4;
          const p = new Path2D(); p.moveTo(fx - 7, fy); p.lineTo(fx + 7, fy); p.lineTo(fx + Math.sin(t * 2 + i + k) * 2, fy + 15); p.closePath();
          outline(c, p, RAINBOW[(i * 3 + k) % RAINBOW.length], OL, 2.6);
        }
      }
      break;
    }
    case 'picket':
    default: {
      rails('#c98a52', y - 40, y - 18, 7);
      for (let x = x0 + 12; x <= x1 - 6; x += 22) picket(c, x, y, 13, 52, '#d9a05b', false);
      break;
    }
  }
}

// Калитка посередине забора (между x = 448 и 552).
export function drawGate(c, kind, y, t) {
  const col = kind === 'none' ? '#c98a52' : fenceDef(kind).col;
  const main = kind === 'white' || kind === 'rainbow' ? '#ffffff' : col;
  [[444, 1], [556, -1]].forEach(([x]) => {
    fillRR(c, x - 8, y - 78, 16, 80, 5, '#c98a52', OL, 4);
    c.fillStyle = '#e8b93c'; c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y - 84, 9, 0, TAU); c.fill(); c.stroke();
  });
  c.strokeStyle = OL; c.lineWidth = 14; c.beginPath(); c.moveTo(444, y - 64); c.quadraticCurveTo(500, y - 108, 556, y - 64); c.stroke();
  c.strokeStyle = main; c.lineWidth = 8; c.beginPath(); c.moveTo(444, y - 64); c.quadraticCurveTo(500, y - 108, 556, y - 64); c.stroke();
  const hy = y - 84 + Math.sin((t || 0) * 2.2) * 2;
  c.strokeStyle = OL; c.lineWidth = 3.5; c.beginPath(); c.moveTo(500, y - 104); c.lineTo(500, hy - 6); c.stroke();
  const g = c.createLinearGradient(0, hy - 18, 0, hy + 14); g.addColorStop(0, '#ffb0d0'); g.addColorStop(1, '#ff5f9f');
  outline(c, heartPath(500, hy, 13), g, OL, 3.6);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(496.5, hy - 5, 2.4, 0, TAU); c.fill();
}

// ---------------------------------------------------------------- ДОРОЖКИ
export const PATH_STYLES = [
  { id: 'stone', label: 'Каменная' },
  { id: 'tiles', label: 'Плитка' },
  { id: 'brick', label: 'Кирпичная' },
  { id: 'checker', label: 'Шахматная' },
  { id: 'mosaic', label: 'Мозаика' },
  { id: 'rainbow', label: 'Радужная' },
  { id: 'candy', label: 'Конфетная' },
  { id: 'cookie', label: 'Печеньки' },
  { id: 'log', label: 'Спилы дерева' },
  { id: 'stars', label: 'Со звёздочками' },
  { id: 'apple', label: 'Яблочная' },
  { id: 'gold', label: 'Золотая' },
  { id: 'petals', label: 'Лепестки' },
  { id: 'gravel', label: 'Гравий' },
];
export function pathDef(id) { return PATH_STYLES.find((s) => s.id === id) || PATH_STYLES[0]; }

// Дорожка — трапеция от двери к калитке. geom: {tx, tw, bx, bw, y0, y1}.
export function drawPath(c, kind, g, t) {
  const P = (u, v) => {
    const w = g.tw + (g.bw - g.tw) * v;
    return [g.tx + (g.bx - g.tx) * v + (u * w) / 2, g.y0 + (g.y1 - g.y0) * v];
  };
  const poly = (pts) => {
    const p = new Path2D();
    pts.forEach(([u, v], i) => { const [x, y] = P(u, v); if (i === 0) p.moveTo(x, y); else p.lineTo(x, y); });
    p.closePath();
    return p;
  };
  const clip = poly([[-1, 0], [1, 0], [1, 1], [-1, 1]]);
  const quad = (u0, u1, v0, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  const hgt = g.y1 - g.y0;
  // Рядов на дорожке столько же по плотности, сколько на обычном кадре:
  // длинная дорожка до низа экрана не растягивает плитку.
  const rowK = Math.max(1, hgt / 209);
  c.save();
  c.clip(clip);

  const base = (col) => { c.fillStyle = col; c.fillRect(Math.min(g.tx, g.bx) - g.bw, g.y0 - 4, Math.abs(g.bx - g.tx) + g.bw * 2, hgt + 8); };
  const grid = (cols, rows, fn) => {
    rows = Math.max(1, Math.round(rows * rowK));
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) fn(k, r, (k / cols) * 2 - 1, ((k + 1) / cols) * 2 - 1, r / rows, (r + 1) / rows, r * cols + k);
  };
  switch (kind) {
    case 'tiles': {
      base('#e8d6ac');
      grid(4, 8, (k, r, u0, u1, v0, v1) => {
        c.fillStyle = (k + r) % 2 ? '#f6ead0' : '#e2cf9f';
        c.fill(quad(u0 + 0.02, u1 - 0.02, v0 + 0.01, v1 - 0.01));
      });
      break;
    }
    case 'brick': {
      base('#ecd2b4');
      grid(3, 10, (k, r, u0, u1, v0, v1) => {
        const sh = r % 2 ? 0.3 : 0;
        c.fillStyle = (k + r) % 2 ? '#cf6a4a' : '#d97a58';
        c.fill(quad(u0 + sh + 0.03, u1 + sh - 0.03, v0 + 0.015, v1 - 0.015));
      });
      break;
    }
    case 'checker': {
      grid(4, 8, (k, r, u0, u1, v0, v1) => {
        c.fillStyle = (k + r) % 2 ? '#f7f2e8' : '#4a5a7a';
        c.fill(quad(u0, u1, v0, v1));
      });
      break;
    }
    case 'mosaic': {
      base('#f2e6d0');
      const cols = ['#ff7fb5', '#ffd84d', '#5fb8ff', '#5fcf9a', '#b79bff', '#ff9a5a', '#ff6b7a', '#8fd3ff'];
      grid(4, 9, (k, r, u0, u1, v0, v1, i) => {
        c.fillStyle = cols[(i * 3 + r) % cols.length];
        c.fill(quad(u0 + 0.03, u1 - 0.03, v0 + 0.02, v1 - 0.02));
      });
      break;
    }
    case 'rainbow': {
      for (let i = 0; i < 6; i++) { c.fillStyle = RAINBOW[i]; c.fill(quad(-1, 1, i / 6, (i + 1) / 6)); }
      break;
    }
    case 'candy': {
      base('#ff6b96');
      c.fillStyle = '#ffffff';
      for (let k = -2; k < 7; k++) {
        c.fill(poly([[k * 0.48, 0], [k * 0.48 + 0.24, 0], [k * 0.48 + 0.24 + 0.7, 1], [k * 0.48 + 0.7, 1]]));
      }
      break;
    }
    case 'cookie': {
      base('#f3dcae');
      grid(3, 5, (k, r, u0, u1, v0, v1, i) => {
        const [x, y] = P((u0 + u1) / 2, (v0 + v1) / 2);
        const wRow = g.tw + (g.bw - g.tw) * ((v0 + v1) / 2);
        const rad = Math.min(hgt / 12, wRow / 7.5);
        c.fillStyle = i % 2 ? '#d9a05b' : '#cf9450'; c.strokeStyle = OL; c.lineWidth = Math.max(2, rad * 0.16);
        c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#6b3f1d';
        [[-0.4, -0.2], [0.3, -0.35], [0.1, 0.3], [-0.3, 0.35]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx * rad, y + dy * rad, rad * 0.15, 0, TAU); c.fill(); });
      });
      break;
    }
    case 'log': {
      base('#a8783f');
      grid(3, 6, (k, r, u0, u1, v0, v1, i) => {
        const [x, y] = P((u0 + u1) / 2 + (r % 2 ? 0.12 : -0.12), (v0 + v1) / 2);
        const wRow = g.tw + (g.bw - g.tw) * ((v0 + v1) / 2);
        const rx = wRow / 8, ry = Math.min(hgt / 13, rx * 0.8);
        c.fillStyle = '#e8c08a'; c.strokeStyle = OL; c.lineWidth = Math.max(2, rx * 0.14);
        c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = shade('#e8c08a', -0.38); c.lineWidth = Math.max(1.5, rx * 0.09);
        c.beginPath(); c.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, TAU); c.stroke();
        c.beginPath(); c.ellipse(x, y, rx * 0.22, ry * 0.22, 0, 0, TAU); c.stroke();
      });
      break;
    }
    case 'stars': {
      base('#5f8ff0');
      grid(3, 6, (k, r, u0, u1, v0, v1, i) => {
        const [x, y] = P((u0 + u1) / 2, (v0 + v1) / 2);
        const wRow = g.tw + (g.bw - g.tw) * ((v0 + v1) / 2);
        const r0 = Math.min(hgt / 13, wRow / 8);
        outline(c, starPath(x, y, r0, r0 * 0.46, 5, (i % 3) * 0.3), '#ffe066', 'rgba(150,90,10,.55)', Math.max(1.5, r0 * 0.14));
      });
      break;
    }
    case 'apple': {
      base('#d9483f');
      grid(4, 8, (k, r, u0, u1, v0, v1, i) => {
        c.fillStyle = (i + r) % 2 ? '#ff8578' : '#f56f66';
        c.fill(quad(u0 + 0.04, u1 - 0.04, v0 + 0.02, v1 - 0.02));
      });
      break;
    }
    case 'gold': {
      const gr = c.createLinearGradient(0, g.y0, 0, g.y1);
      gr.addColorStop(0, '#ffe892'); gr.addColorStop(1, '#e8a92c');
      c.fillStyle = gr; c.fillRect(Math.min(g.tx, g.bx) - g.bw, g.y0 - 4, Math.abs(g.bx - g.tx) + g.bw * 2, hgt + 8);
      for (let i = 0; i < Math.round(18 * rowK); i++) {
        const [x, y] = P(rnd(i * 2.3 + 1) * 2 - 1, rnd(i * 4.7 + 3));
        const r0 = (2.4 + rnd(i + 7) * 3) * (hgt / 200);
        const tw = 0.6 + 0.4 * Math.sin((t || 0) * 3 + i);
        c.fillStyle = rgba('#ffffff', 0.85 * tw);
        c.beginPath(); c.moveTo(x, y - r0 * 2); c.quadraticCurveTo(x, y, x + r0 * 2, y); c.quadraticCurveTo(x, y, x, y + r0 * 2); c.quadraticCurveTo(x, y, x - r0 * 2, y); c.quadraticCurveTo(x, y, x, y - r0 * 2); c.fill();
      }
      break;
    }
    case 'petals': {
      base('#8fd66a');
      const cols = ['#ff8ec6', '#ffd84d', '#ffffff', '#b79bff', '#ff9a5a'];
      for (let i = 0; i < Math.round(34 * rowK); i++) {
        const [x, y] = P(rnd(i * 3.3 + 2) * 1.8 - 0.9, rnd(i * 5.9 + 1));
        const wRow = g.tw + (g.bw - g.tw) * rnd(i * 5.9 + 1);
        const rx = wRow / 22, ry = Math.min(hgt / 45, rx * 1.6);
        c.save(); c.translate(x, y); c.rotate(rnd(i + 3) * TAU);
        c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(0, 0, rx * 1.5, ry * 0.8, 0, 0, TAU); c.fill(); c.restore();
      }
      break;
    }
    case 'gravel': {
      base('#d9c9a8');
      for (let i = 0; i < Math.round(46 * rowK); i++) {
        const [x, y] = P(rnd(i * 3.7 + 5) * 1.9 - 0.95, rnd(i * 6.1 + 2));
        const wRow = g.tw + (g.bw - g.tw) * rnd(i * 6.1 + 2);
        const rr0 = wRow / 34 + rnd(i) * wRow / 50;
        c.fillStyle = ['#f0e6cf', '#c9b792', '#b3a17e', '#e6dcc2', '#a8967a'][i % 5];
        c.beginPath(); c.ellipse(x, y, rr0 * 1.2, rr0, 0, 0, TAU); c.fill();
      }
      break;
    }
    case 'stone':
    default: {
      base('#b8b0a2');
      const pal = ['#cfc7bb', '#c2b9ab', '#d8d0c4', '#b0a898'];
      grid(4, 8, (k, r, u0, u1, v0, v1, i) => {
        const sh = r % 2 ? 0.25 : 0;
        c.fillStyle = pal[(i * 5 + r * 3) % pal.length];
        c.fill(quad(u0 + sh + 0.035, u1 + sh - 0.035, v0 + 0.018, v1 - 0.018));
      });
      break;
    }
  }
  c.restore();
  // тень вдоль края дорожки
  c.strokeStyle = rgba(OL, 0.3); c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(clip);
}

// ---------------------------------------------------------------- ЭППЛДЖЕК
// Эпплджек стоит, повернувшись вправо. Опорная точка — низ копыт (0,0), рост ~150.
export function drawApplejack(c, x, y, s, t, happy) {
  t = t || 0;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const bob = Math.sin(t * 2.4) * 2 + (happy ? Math.abs(Math.sin(t * 7)) * 5 : 0);
  // тень
  c.fillStyle = 'rgba(60,40,20,.2)';
  c.beginPath(); c.ellipse(0, 0, 46, 10, 0, 0, TAU); c.fill();

  c.translate(0, -bob);
  const COAT = '#ef8f3c', COAT_D = '#c76c20', MANE = '#f7d36b', MANE_D = '#c79a2a', HAT = '#a9662f', HAT_D = '#7a4a1d';
  const lw = 4.5;

  // хвост
  c.lineCap = 'round';
  c.strokeStyle = OL; c.lineWidth = 22; c.beginPath(); c.moveTo(-34, -66); c.quadraticCurveTo(-74, -62, -76, -22); c.stroke();
  c.strokeStyle = MANE_D; c.lineWidth = 13; c.beginPath(); c.moveTo(-34, -66); c.quadraticCurveTo(-74, -62, -76, -22); c.stroke();
  c.strokeStyle = MANE; c.lineWidth = 9; c.beginPath(); c.moveTo(-35, -67); c.quadraticCurveTo(-72, -63, -74, -24); c.stroke();

  // ноги
  [[-27, 0], [-9, 1], [12, 0], [27, 1]].forEach(([lx, back]) => {
    fillRR(c, lx - 8, -52, 16, 52, 7, back ? COAT_D : COAT, OL, lw);
  });
  // копыта
  c.fillStyle = '#b5723c';
  [[-27, 0], [-9, 1], [12, 0], [27, 1]].forEach(([lx]) => { c.beginPath(); c.roundRect(lx - 8, -6, 16, 7, 3); c.fill(); });

  // тело
  const body = new Path2D(); body.ellipse(0, -68, 40, 29, -0.04, 0, TAU);
  const bg = c.createLinearGradient(0, -96, 0, -40); bg.addColorStop(0, '#ffa956'); bg.addColorStop(1, COAT);
  outline(c, body, bg, OL, lw);
  // яблочки на боку
  [[-14, -72], [-2, -66], [-12, -60]].forEach(([ax, ay], i) => {
    c.fillStyle = '#ff4d4d'; c.strokeStyle = OL; c.lineWidth = 2.6;
    c.beginPath(); c.arc(ax, ay, 5.2, 0, TAU); c.fill(); c.stroke();
    if (i === 1) leafShape(c, ax + 2, ay - 6, -0.7, 7, '#5fbf5a', 0.5);
  });

  // шея и голова
  const neck = new Path2D(); neck.moveTo(18, -88); neck.quadraticCurveTo(30, -100, 42, -96); neck.lineTo(36, -72); neck.quadraticCurveTo(24, -72, 16, -80); neck.closePath();
  outline(c, neck, COAT, OL, lw);
  const headP = new Path2D(); headP.ellipse(38, -104, 25, 23, 0.12, 0, TAU);
  outline(c, headP, COAT, OL, lw);
  // мордочка
  const muzzle = new Path2D(); muzzle.ellipse(54, -98, 15, 12, 0.2, 0, TAU);
  outline(c, muzzle, '#ffb56b', OL, lw - 0.5);
  c.fillStyle = OL; c.beginPath(); c.arc(58, -101, 1.8, 0, TAU); c.fill();
  // ухо
  const ear = new Path2D(); ear.moveTo(26, -122); ear.lineTo(24, -138); ear.lineTo(36, -126); ear.closePath();
  outline(c, ear, COAT, OL, lw - 0.5);
  // глаз
  c.fillStyle = '#ffffff'; c.strokeStyle = OL; c.lineWidth = 3;
  c.beginPath(); c.ellipse(42, -108, 6.5, 8.5, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#5fbf4a'; c.beginPath(); c.ellipse(43.5, -108, 4, 5.5, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a1a10'; c.beginPath(); c.ellipse(44, -108, 2.2, 3.2, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(42.6, -110.6, 1.5, 0, TAU); c.fill();
  // веснушки
  c.fillStyle = '#c76c20';
  [[48, -96], [52, -94], [56, -93]].forEach(([fx, fy]) => { c.beginPath(); c.arc(fx, fy, 1.5, 0, TAU); c.fill(); });
  // улыбка
  c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(52, -93, 6, 0.25, Math.PI * 0.8); c.stroke();

  // грива
  c.strokeStyle = OL; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, -118); c.quadraticCurveTo(6, -112, 2, -84); c.stroke();
  c.strokeStyle = MANE_D; c.lineWidth = 12; c.beginPath(); c.moveTo(24, -118); c.quadraticCurveTo(6, -112, 2, -84); c.stroke();
  c.strokeStyle = MANE; c.lineWidth = 8.5; c.beginPath(); c.moveTo(25, -119); c.quadraticCurveTo(8, -113, 4, -86); c.stroke();
  c.fillStyle = MANE; c.strokeStyle = MANE_D; c.lineWidth = 3;
  const bang = new Path2D(); bang.moveTo(16, -122); bang.quadraticCurveTo(28, -134, 44, -124); bang.quadraticCurveTo(30, -122, 24, -112); bang.closePath(); c.fill(bang); c.stroke(bang);

  // шляпа
  c.fillStyle = HAT; c.strokeStyle = OL; c.lineWidth = lw;
  c.beginPath(); c.ellipse(36, -122, 36, 10, 0.06, 0, TAU); c.fill(); c.stroke();
  const crown = new Path2D(); crown.moveTo(18, -122); crown.quadraticCurveTo(18, -150, 34, -150); crown.quadraticCurveTo(52, -150, 54, -124); crown.quadraticCurveTo(36, -116, 18, -122); crown.closePath();
  outline(c, crown, '#b5723c', OL, lw);
  c.fillStyle = HAT_D; c.beginPath(); c.moveTo(19, -128); c.quadraticCurveTo(36, -122, 54, -129); c.lineTo(54, -122); c.quadraticCurveTo(36, -114, 19, -121); c.closePath(); c.fill();
  c.strokeStyle = rgba(OL, 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(36, -148); c.quadraticCurveTo(37, -136, 36, -128); c.stroke();

  c.restore();
}
