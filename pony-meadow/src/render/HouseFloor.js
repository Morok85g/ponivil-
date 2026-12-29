import { hexToRgb } from './colorUtils.js';

const HouseFloorImpl = (() => {
  const VX = 640;
  const SPAN = 470;
  const W = 1280;

  const hash = (n) => {
    let x = (Math.imul(n >>> 0, 2654435761)) >>> 0;
    x = (x ^ (x >>> 15)) >>> 0;
    x = Math.imul(x, 2246822519) >>> 0;
    x = (x ^ (x >>> 13)) >>> 0;
    x = Math.imul(x, 3266489917) >>> 0;
    x = (x ^ (x >>> 16)) >>> 0;
    return x / 4294967296;
  };
  const rnd = (seed, r, ci, k) => hash((Math.imul(seed, 131) + Math.imul(r, 977) + Math.imul(ci, 7919) + Math.imul(k, 104729) + 11) >>> 0);

  function projectFloorPoint(x, y, floorY) {
    const t = 1 + (y - floorY) / SPAN;
    return { x: VX + (x - VX) * t, y };
  }

  const hex = (h) => hexToRgb(h);
  const mul = (a, k, alpha = 1) => {
    const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgba(${f(a[0])},${f(a[1])},${f(a[2])},${alpha})`;
  };

  const STYLES = Object.freeze({
    fluttershy: {
      kind: 'plank', cols: 14, Q: 1.12, seed: 101,
      wood: ['#d7a06a', '#cb915b', '#dfb07c', '#c48752', '#d29a63'],
      seam: '#b87f4f', bevel: '#fff0d2', shadow: '#5c3519',
      windows: [515, 825], rug: 'fluttershy',
    },
  });

  function rows(floorY, H, Q, maxR, cb) {
    const VY = floorY - SPAN;
    let t0 = 1;
    for (let r = 0; r < maxR; r++) {
      const t1 = t0 * Q;
      const y0 = VY + t0 * SPAN;
      const y1 = VY + t1 * SPAN;
      if (y0 > floorY + H + 4) break;
      const yA = Math.max(y0 + 2.0, floorY + 2.0);
      const yB = y1 - 2.8;
      if (yB > yA + 3) cb(r, (yA - VY) / SPAN, (yB - VY) / SPAN, yA, yB);
      t0 = t1;
    }
  }

  function paintPlanks(c, st, floorY, H) {
    const tones = st.wood.map(hex);
    const seam = hex(st.seam);
    const bevel = hex(st.bevel);
    const shadow = hex(st.shadow);
    c.lineJoin = 'round'; c.lineCap = 'round';
    rows(floorY, H, st.Q, 40, (r, tA, tB, yA, yB) => {
      const tone = tones[Math.floor(rnd(st.seed, r, 0, 1) * tones.length) % tones.length];
      const shade = 0.94 + rnd(st.seed, r, 0, 2) * 0.12;
      const rowH = yB - yA;
      c.save();
      c.beginPath(); c.rect(0, yA, W, rowH + 1); c.clip();
      const body = c.createLinearGradient(0, yA, 0, yB);
      body.addColorStop(0, mul(tone, 1.07 * shade, 1));
      body.addColorStop(0.5, mul(tone, shade, 1));
      body.addColorStop(1, mul(tone, 0.92 * shade, 1));
      c.fillStyle = body;
      c.fillRect(0, yA, W, rowH + 1);
      // Лёгкий блик сверху ряда.
      c.fillStyle = `rgba(255,244,220,${(0.10 * tA).toFixed(3)})`;
      c.fillRect(0, yA, W, rowH * 0.32);
      // Тонкие горизонтальные прожилки дерева (без вертикальных швов).
      const lines = 2 + Math.floor(rnd(st.seed, r, 0, 3) * 3);
      for (let i = 0; i < lines; i++) {
        const ly = yA + rowH * (0.18 + rnd(st.seed, r, 0, 10 + i) * 0.64);
        c.strokeStyle = mul(bevel, 1, 0.16);
        c.lineWidth = 0.5 + 0.4 * tA;
        c.beginPath(); c.moveTo(0, ly); c.lineTo(W, ly); c.stroke();
      }
      // Редкий сучок. В зоне справа/снизу от ковра (маленькое тёмное пятно на полу)
      // не рисуем — иначе виден тёмный овал у края ковра.
      if (rnd(st.seed, r, 0, 30) > 0.72) {
        const kx = 90 + rnd(st.seed, r, 0, 31) * (W - 180);
        const ky = yA + rowH * (0.3 + rnd(st.seed, r, 0, 32) * 0.4);
        const kr = Math.min(6, 1.4 + tA * 2.2);
        // Пропускаем сучок в зоне ковра (x 760..890, y 740..800).
        if (!(kx >= 760 && kx <= 890 && ky >= 740 && ky <= 800)) {
          c.fillStyle = mul(shadow, 1, 0.24);
          c.beginPath(); c.ellipse(kx, ky, kr * 1.3, kr * 0.6, 0, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();
      // Тонкий горизонтальный шов между рядами, в тон дерева (без обводки).
      c.strokeStyle = mul(seam, 0.6, 0.26);
      c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(0, yB); c.lineTo(W, yB); c.stroke();
    });
  }

  function paintRugFlat(fc, rw, rh) {
    // Основной цвет ковра (базовая подложка) — тот же эллипс, что и ковёр,
    // без выступа за кант/кольца, чтобы не было розового ореола вокруг овала.
    fc.fillStyle = '#ffb8d9';
    fc.beginPath(); fc.ellipse(rw / 2, rh / 2, rw / 2 - 6, rh / 2 - 6, 0, 0, Math.PI * 2); fc.fill();
    const rings = ['#fff0a6', '#ffd0e4', '#fff6e0', '#ffc2de', '#fff0a6'];
    rings.forEach((col, i) => {
      fc.strokeStyle = col; fc.lineWidth = 10;
      fc.beginPath(); fc.ellipse(rw / 2, rh / 2, (rw / 2 - 18) * (1 - i * 0.17), (rh / 2 - 18) * (1 - i * 0.17), 0, 0, Math.PI * 2); fc.stroke();
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const fx = rw / 2 + Math.cos(a) * (rw / 2 - 44);
      const fy = rh / 2 + Math.sin(a) * (rh / 2 - 44);
      fc.fillStyle = '#ffffff';
      for (let k = 0; k < 5; k++) { const b = (k / 5) * Math.PI * 2; fc.beginPath(); fc.arc(fx + Math.cos(b) * 6, fy + Math.sin(b) * 4, 4.5, 0, Math.PI * 2); fc.fill(); }
      fc.fillStyle = '#ffd34d'; fc.beginPath(); fc.arc(fx, fy, 4, 0, Math.PI * 2); fc.fill();
    }
    fc.strokeStyle = '#c98b4a'; fc.lineWidth = 6;
    fc.beginPath(); fc.ellipse(rw / 2, rh / 2, rw / 2 - 7, rh / 2 - 7, 0, 0, Math.PI * 2); fc.stroke();
  }

  function paintRug(c, floorY, nb) {
    const rw = 440, rh = 230;
    const yFar = floorY + 30, yNear = yFar + 196;
    const halfFar = 190;
    const tFar = (yFar - (floorY - SPAN)) / SPAN;
    const tNear = (yNear - (floorY - SPAN)) / SPAN;
    // Ровный овал (круг в изометрии) в мировых координатах: без X-схождения,
    // только перспективное сжатие по Y. Один drawImage без дискретизации по
    // строкам — ровные края, без ломаных/двойных.
    const cx = VX;
    const cy = (yFar + yNear) / 2;
    const ry = (yNear - yFar) / 2;
    const tMid = (tFar + tNear) / 2;
    const rx = halfFar * tMid;
    const srcRx = rw / 2 - 6;
    const srcRy = rh / 2 - 6;
    const flat = document.createElement('canvas');
    flat.width = rw; flat.height = rh;
    const fc = flat.getContext('2d');
    fc.lineJoin = 'round'; fc.lineCap = 'round';
    paintRugFlat(fc, rw, rh);
    if (nb > 0) {
      fc.globalCompositeOperation = 'source-atop';
      fc.fillStyle = `rgba(34,26,64,${(nb * 0.42).toFixed(3)})`;
      fc.fillRect(0, 0, rw, rh);
      fc.globalCompositeOperation = 'source-over';
    }
    c.save();
    c.imageSmoothingEnabled = true;
    const dstW = rw * (rx / srcRx);
    const dstH = rh * (ry / srcRy);
    c.drawImage(flat, 0, 0, rw, rh, cx - dstW / 2, cy - dstH / 2, dstW, dstH);
    c.restore();
    // Тканевой градиент поверх ковра, клип по тому же овалу.
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.clip();
    const cloth = c.createLinearGradient(0, yFar, 0, yNear);
    cloth.addColorStop(0, 'rgba(255, 248, 232, 0.16)');
    cloth.addColorStop(0.22, 'rgba(255, 248, 232, 0)');
    cloth.addColorStop(0.82, 'rgba(18, 10, 18, 0)');
    cloth.addColorStop(1, 'rgba(18, 10, 18, 0.22)');
    c.fillStyle = cloth;
    c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    c.restore();
  }

  function paintHouseFloor(c, id, floorY, H, nb) {
    const st = STYLES[id];
    if (!st) return false;
    const VY = floorY - SPAN;
    c.save();
    c.beginPath(); c.rect(0, floorY, W, H + 2); c.clip();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = st.seam;
    c.fillRect(0, floorY, W, H + 2);
    paintPlanks(c, st, floorY, H);

    const contact = c.createLinearGradient(0, floorY, 0, floorY + 34);
    contact.addColorStop(0, `rgba(20, 12, 14, ${(0.44 + nb * 0.10).toFixed(3)})`);
    contact.addColorStop(1, 'rgba(20, 12, 14, 0)');
    c.fillStyle = contact;
    c.fillRect(0, floorY, W, 34);

    const aoTop = c.createLinearGradient(0, floorY, 0, floorY + 130);
    aoTop.addColorStop(0, `rgba(20, 15, 40, ${(0.24 + nb * 0.10).toFixed(3)})`);
    aoTop.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoTop;
    c.fillRect(0, floorY, W, 130);
    const aoL = c.createLinearGradient(0, 0, 90, 0);
    aoL.addColorStop(0, 'rgba(20, 15, 40, 0.20)');
    aoL.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoL;
    c.fillRect(0, floorY, 90, H);
    const aoR = c.createLinearGradient(W, 0, W - 90, 0);
    aoR.addColorStop(0, 'rgba(20, 15, 40, 0.20)');
    aoR.addColorStop(1, 'rgba(20, 15, 40, 0)');
    c.fillStyle = aoR;
    c.fillRect(W - 90, floorY, 90, H);
    const aoBot = c.createLinearGradient(0, floorY + H - 90, 0, floorY + H);
    aoBot.addColorStop(0, 'rgba(20, 15, 40, 0)');
    aoBot.addColorStop(1, `rgba(20, 15, 40, ${(0.12 + nb * 0.08).toFixed(3)})`);
    c.fillStyle = aoBot;
    c.fillRect(0, floorY + H - 90, W, 90);

    for (const wx of st.windows) {
      const cx = wx, cy = floorY + 92, rx = 236, ry = 98;
      const dayAlpha = 0.17 * (1 - nb * 0.7);
      c.save(); c.translate(cx, cy); c.scale(1, ry / rx);
      const glow = c.createRadialGradient(0, 0, 14, 0, 0, rx);
      glow.addColorStop(0, `rgba(255, 246, 210, ${dayAlpha.toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 246, 210, 0)');
      c.fillStyle = glow;
      c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    if (nb > 0) {
      c.fillStyle = `rgba(20, 14, 46, ${(nb * 0.42).toFixed(3)})`;
      c.fillRect(0, floorY, W, H);
    }
    const gloss = c.createLinearGradient(0, floorY, 0, floorY + H);
    gloss.addColorStop(0, `rgba(255, 255, 255, ${(0.07 * (1 - nb)).toFixed(3)})`);
    gloss.addColorStop(1, 'rgba(0, 0, 0, 0.05)');
    c.fillStyle = gloss;
    c.fillRect(0, floorY, W, H);

    paintRug(c, floorY, nb);

    c.restore();
    return true;
  }

  function paintInteriorFloorPerspective(ctx, interior, floorY, H, nb) {
    const id = interior && interior.id ? interior.id : interior;
    return paintHouseFloor(ctx, id, floorY, H, nb);
  }

  return { paintHouseFloor, paintInteriorFloorPerspective, projectFloorPoint };
})();

export const paintHouseFloor = HouseFloorImpl.paintHouseFloor;
export const paintInteriorFloorPerspective = HouseFloorImpl.paintInteriorFloorPerspective;
export const projectFloorPoint = HouseFloorImpl.projectFloorPoint;
