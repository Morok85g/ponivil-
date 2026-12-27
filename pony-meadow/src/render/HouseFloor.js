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

  const hex = (h) => { const c = hexToRgb(h); return [c.r, c.g, c.b]; };
  const mul = (a, k, alpha = 1) => {
    const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgba(${f(a[0])},${f(a[1])},${f(a[2])},${alpha})`;
  };

  const STYLES = Object.freeze({
    fluttershy: {
      kind: 'plank', cols: 11, Q: 1.105, seed: 101,
      wood: ['#d7a06a', '#cb915b', '#dfb07c', '#c48752', '#d29a63'],
      seam: '#7a4c26', bevel: '#fff0d2', shadow: '#5c3519',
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

  function cells(st, r, tA, tB, over, cb) {
    const N = st.cols;
    const STEP = W / N;
    const off = (r % 2) * (STEP / 2);
    const hw = STEP / 2 - (over || 1.6);
    for (let ci = -3; ci <= N + 3; ci++) {
      const Xc = off + (ci + 0.5) * STEP;
      const xLT = VX + (Xc - hw - VX) * tA;
      const xRT = VX + (Xc + hw - VX) * tA;
      const xLB = VX + (Xc - hw - VX) * tB;
      const xRB = VX + (Xc + hw - VX) * tB;
      if (xRT < -24 || xLT > W + 24 || xRB < -24 || xLB > W + 24) continue;
      cb(ci, Xc, xLT, xRT, xLB, xRB);
    }
  }

  function trap(c, xLT, xRT, xRB, xLB, yA, yB) {
    c.beginPath();
    c.moveTo(xLT, yA); c.lineTo(xRT, yA); c.lineTo(xRB, yB); c.lineTo(xLB, yB); c.closePath();
  }

  function paintPlanks(c, st, floorY, H) {
    const tones = st.wood.map(hex);
    const seam = hex(st.seam);
    const bevel = hex(st.bevel);
    const shadow = hex(st.shadow);
    c.lineJoin = 'round'; c.lineCap = 'round';
    rows(floorY, H, st.Q, 40, (r, tA, tB, yA, yB) => {
      cells(st, r, tA, tB, 2.0, (ci, Xc, xLT, xRT, xLB, xRB) => {
        const tone = tones[Math.floor(rnd(st.seed, r, ci, 1) * tones.length) % tones.length];
        const shade = 0.94 + rnd(st.seed, r, ci, 2) * 0.12;
        const tileW = ((xRT - xLT) + (xRB - xLB)) * 0.5;
        const tileH = yB - yA;
        c.save();
        trap(c, xLT, xRT, xRB, xLB, yA, yB);
        c.clip();
        const body = c.createLinearGradient(0, yA, 0, yB);
        body.addColorStop(0, mul(tone, 1.07 * shade, 1));
        body.addColorStop(0.55, mul(tone, shade, 1));
        body.addColorStop(1, mul(tone, 0.9 * shade, 1));
        c.fillStyle = body;
        c.fillRect(xLT - 4, yA - 2, tileW * 2.2 + 16, tileH + 4);
        c.fillStyle = `rgba(255,244,220,${(0.16 * tA).toFixed(3)})`;
        c.fillRect(xLT - 4, yA - 2, tileW * 2.2 + 16, tileH * 0.34);
        const strokes = 3 + Math.floor(rnd(st.seed, r, ci, 3) * 4);
        for (let i = 0; i < strokes; i++) {
          const u = 0.1 + rnd(st.seed, r, ci, 10 + i * 3) * 0.8;
          const v = 0.14 + rnd(st.seed, r, ci, 11 + i * 3) * 0.72;
          const tx = VX + (Xc - VX) * (tA + (tB - tA) * v) + (u - 0.5) * tileW * 0.86;
          const ty = yA + tileH * v;
          const rx = tileW * (0.08 + rnd(st.seed, r, ci, 12 + i * 3) * 0.2);
          const ry = 0.8 + tA * (0.5 + rnd(st.seed, r, ci, 13 + i * 3) * 0.8);
          c.fillStyle = rnd(st.seed, r, ci, 14 + i * 3) > 0.5 ? mul(shadow, 1, 0.20) : mul(bevel, 1, 0.22);
          c.beginPath(); c.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2); c.fill();
        }
        if (rnd(st.seed, r, ci, 30) > 0.72) {
          const kx = VX + (Xc - VX) * tA + (rnd(st.seed, r, ci, 31) - 0.5) * tileW * 0.5;
          const ky = yA + tileH * (0.3 + rnd(st.seed, r, ci, 32) * 0.4);
          const kr = Math.min(7, 1.6 + tA * 2.4);
          c.strokeStyle = mul(shadow, 1, 0.38);
          c.lineWidth = 1.1;
          c.beginPath(); c.ellipse(kx, ky, kr * 1.5, kr * 0.7, 0, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.ellipse(kx, ky, kr * 0.7, kr * 0.32, 0, 0, Math.PI * 2); c.stroke();
        }
        c.restore();
        c.strokeStyle = mul(bevel, 1, 0.50);
        c.lineWidth = 1.1 + 1.0 * tA;
        c.beginPath(); c.moveTo(xLT + 1.6, yA + 1.2); c.lineTo(xRT - 1.6, yA + 1.2); c.stroke();
        c.strokeStyle = mul(bevel, 1, 0.24);
        c.lineWidth = 0.9 + 0.7 * tA;
        c.beginPath(); c.moveTo(xLT + 1.3, yA + 2.4); c.lineTo(xLB + 1.5, yB - 1.4); c.stroke();
        c.strokeStyle = mul(shadow, 1, 0.44);
        c.lineWidth = 1.3 + 1.1 * tB;
        c.beginPath(); c.moveTo(xLB + 1.5, yB - 1.2); c.lineTo(xRB - 1.5, yB - 1.2); c.stroke();
        c.strokeStyle = mul(shadow, 1, 0.22);
        c.lineWidth = 0.9 + 0.7 * tB;
        c.beginPath(); c.moveTo(xRT - 1.2, yA + 2.2); c.lineTo(xRB - 1.4, yB - 1.4); c.stroke();
        c.strokeStyle = mul(seam, 1, 0.56);
        c.lineWidth = 1.0 + 0.9 * tB;
        trap(c, xLT, xRT, xRB, xLB, yA, yB);
        c.stroke();
        if (rnd(st.seed, r, ci, 50) > 0.64) {
          const gx = xLT + (xRT - xLT) * (0.5 + rnd(st.seed, r, ci, 51) * 0.28);
          const gy = yA + tileH * (0.3 + rnd(st.seed, r, ci, 52) * 0.22);
          c.fillStyle = 'rgba(255,250,238,0.36)';
          c.beginPath(); c.ellipse(gx, gy, tileW * 0.1, 1.2 + tA, 0, 0, Math.PI * 2); c.fill();
        }
      });
    });
  }

  function paintRugFlat(fc, rw, rh) {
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
    const xFL = VX - halfFar * tFar, xFR = VX + halfFar * tFar;
    const xNL = VX - halfFar * tNear, xNR = VX + halfFar * tNear;
    const rugTrap = () => {
      c.beginPath();
      c.moveTo(xFL, yFar - 4); c.lineTo(xFR, yFar - 4);
      c.lineTo(xNR + 10, yNear + 6); c.lineTo(xNL - 10, yNear + 6); c.closePath();
    };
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
    c.shadowColor = 'rgba(20, 15, 40, 0.36)';
    c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.fillStyle = `rgba(20, 15, 40, ${(0.30 * (1 - nb * 0.4)).toFixed(3)})`;
    rugTrap(); c.fill();
    c.restore();
    c.save();
    rugTrap(); c.clip();
    c.imageSmoothingEnabled = true;
    const strip = 2;
    for (let sy = 0; sy < rh; sy += strip) {
      const sh = Math.min(strip, rh - sy);
      const t0 = tFar + (sy / rh) * (tNear - tFar);
      const t1 = tFar + ((sy + sh) / rh) * (tNear - tFar);
      const yA = (floorY - SPAN) + t0 * SPAN;
      const yB = (floorY - SPAN) + t1 * SPAN;
      c.drawImage(flat, 0, sy, rw, sh, VX - halfFar * t0 - 2, yA - 0.5, halfFar * 2 * t0 + 4, (yB - yA) + 1.1);
    }
    c.restore();
    c.save();
    rugTrap(); c.clip();
    const cloth = c.createLinearGradient(0, yFar, 0, yNear);
    cloth.addColorStop(0, 'rgba(255, 248, 232, 0.16)');
    cloth.addColorStop(0.22, 'rgba(255, 248, 232, 0)');
    cloth.addColorStop(0.82, 'rgba(18, 10, 18, 0)');
    cloth.addColorStop(1, 'rgba(18, 10, 18, 0.22)');
    c.fillStyle = cloth;
    c.fillRect(0, yFar - 6, W, yNear - yFar + 16);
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
