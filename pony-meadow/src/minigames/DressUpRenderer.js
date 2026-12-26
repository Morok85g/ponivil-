import { lerpColor } from '../render/colorUtils.js';
import { DU_SCENE_IMAGES } from './DressUpSceneAssets.js';
import {
  DU_ACCESSORIES,
  DU_BACKGROUNDS,
  DU_BAGS,
  DU_BOTTOMS,
  DU_BRACELETS,
  DU_DRESSES,
  DU_EARRINGS,
  DU_WATCHES,
  DU_HAIRS,
  DU_HAIR_COLORS,
  DU_HATS,
  DU_NECKLACES,
  DU_SHOES,
  DU_SKINS,
  DU_TOPS,
} from './DressUpCatalog.js?v=pony-5-64-clean';

/**
 * Детализированный векторный рендерер куколки, 45 причёсок (вкл. фирменные и
 * полосатые пони-цвета), более 650 вещей, 10 живых анимаций с подвижными руками,
 * 12 фонов (в т.ч. на весь экран для фото-режима) и миниатюр-превью.
 */

export const DU_STAGE_W = 360;
export const DU_STAGE_H = 540;
export const DU_ANIM_KINDS = Object.freeze(['wave', 'dance', 'jump', 'twirl', 'kiss', 'magic', 'groove', 'stomp', 'hop', 'spin', 'sparkleStep', 'moonHop', 'jellyWiggle']);

const DU_RAINBOW = ['#ff4b6e', '#ff9636', '#ffe047', '#4cd964', '#38bdf8', '#9b5de5'];
const DU_PASTEL_RB = ['#ffa6d6', '#ffd6a5', '#fdffb6', '#b5f7c8', '#a0e7ff', '#d6b8ff'];
const DU_SCENE_IMAGE_OBJECTS = new Map();
function duGetSceneImage(id) {
  if (!DU_SCENE_IMAGES[id]) return null;
  let image = DU_SCENE_IMAGE_OBJECTS.get(id);
  if (!image) {
    image = new Image();
    image.decoding = 'async';
    image.src = DU_SCENE_IMAGES[id];
    DU_SCENE_IMAGE_OBJECTS.set(id, image);
  }
  return image;
}
const DU_SH_Y = 219;
const DU_ARM_LEN = 88;

function duOutline(col, amt = 0.5) {
  return lerpColor(col || '#666666', '#21122e', amt);
}

function duFind(list, id) {
  return id ? list.find((x) => x.id === id) || null : null;
}

// Один общий словарь «id → вещь» по всем спискам одевалки: строится один раз, вместо duFind каждый кадр.
const DU_ITEM_LISTS = [
  DU_SKINS,
  DU_HAIR_COLORS,
  DU_HAIRS,
  DU_DRESSES,
  DU_TOPS,
  DU_BOTTOMS,
  DU_SHOES,
  DU_HATS,
  DU_BAGS,
  DU_NECKLACES,
  DU_EARRINGS,
  DU_BRACELETS,
  DU_WATCHES,
  DU_ACCESSORIES,
];
let DU_ITEM_BY_ID = null;
function duItemById(id) {
  if (!id) return null;
  if (!DU_ITEM_BY_ID) {
    DU_ITEM_BY_ID = new Map();
    for (const list of DU_ITEM_LISTS) {
      for (const item of list) DU_ITEM_BY_ID.set(item.id, item);
    }
  }
  return DU_ITEM_BY_ID.get(id) || null;
}

function duHeartPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.44);
  ctx.bezierCurveTo(cx - s, cy - s * 0.18, cx - s * 0.92, cy - s * 0.95, cx, cy - s * 0.34);
  ctx.bezierCurveTo(cx + s * 0.92, cy - s * 0.95, cx + s, cy - s * 0.18, cx, cy + s * 0.44);
  ctx.closePath();
}

function duStarPath(ctx, cx, cy, rOuter, rInner, pts = 5) {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / pts;
    const r = i % 2 === 0 ? rOuter : rInner;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

function duDiamondPath(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry); ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry); ctx.lineTo(cx - rx, cy);
  ctx.closePath();
}

function duCrescent(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0.55, Math.PI * 2 - 0.55, false);
  ctx.arc(cx + r * 0.42, cy, r * 0.78, Math.PI * 2 - 1.0, 1.0, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function duFlower(ctx, cx, cy, r, petalC, centerC) {
  ctx.fillStyle = petalC;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerC || '#ffe047';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2); ctx.fill();
}

function duButterfly(ctx, cx, cy, s, c1, c2) {
  ctx.save();
  ctx.fillStyle = c1;
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + d * s * 0.52, cy - s * 0.22, s * 0.52, s * 0.36, -d * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + d * s * 0.38, cy + s * 0.32, s * 0.34, s * 0.26, d * 0.35, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = c2 || '#2b1b3d';
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.04, s * 0.14, s * 0.48, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function duBow(ctx, cx, cy, s, c1, c2) {
  ctx.save();
  ctx.fillStyle = c1; ctx.strokeStyle = duOutline(c1);
  ctx.lineWidth = Math.max(1.4, s * 0.14);
  ctx.beginPath(); ctx.ellipse(cx - s * 0.6, cy, s * 0.6, s * 0.38, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.6, cy, s * 0.6, s * 0.38, 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c2 || c1;
  ctx.beginPath(); ctx.arc(cx, cy, s * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function duNote(ctx, cx, cy, s, color) {
  ctx.save();
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = s * 0.22;
  ctx.beginPath(); ctx.ellipse(cx - s * 0.3, cy + s * 0.4, s * 0.36, s * 0.26, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.35); ctx.lineTo(cx, cy - s * 0.65); ctx.lineTo(cx + s * 0.55, cy - s * 0.4); ctx.stroke();
  ctx.restore();
}

/** Рассчитывает позу куколки (тело, голова, обе руки, выражение лица). */
function duComputePose(state) {
  const elapsed = (state && state.elapsed) || 0;
  const pop = (state && state.pop) || 0;
  const anim = (state && state.anim) || null;
  const happy = ((state && state.happyTimer) || 0) > 0;

  let bodyY = Math.sin(elapsed * 2.1) * 1.6 - Math.sin(pop * Math.PI) * 12;
  let bodyX = 0;
  let bodyRot = Math.sin(elapsed * 1.05) * 0.01;
  let sx = 1 + Math.sin(pop * Math.PI) * 0.04;
  let sy = 1 + Math.sin(pop * Math.PI) * 0.04;
  let headRot = Math.sin(elapsed * 1.4) * 0.018;
  // Угол руки от вертикали вниз: левая (+) наружу-вверх, правая (-) наружу-вверх.
  let lArm = 0.30 + Math.sin(elapsed * 2.1) * 0.03;
  let rArm = -0.30 - Math.sin(elapsed * 2.1) * 0.03;
  let lEye = (elapsed % 3.9) > 3.76 ? 'blink' : 'normal';
  let rEye = lEye;
  let mouth = happy ? 'open' : 'smile';
  let wingFlap = Math.sin(elapsed * 3.0) * 0.04;
  let hipL = 0; let hipR = 0;
  let legL = 0; let legR = 0;
  let lElbow = 0; let rElbow = 0;

  if (anim && anim.t < anim.dur) {
    const p = anim.t / anim.dur;
    const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - p) * 4) * Math.PI * 0.5);
    if (anim.kind === 'wave') {
      lArm = 0.3 + env * (2.25 + Math.sin(anim.t * 17) * 0.34);
      lElbow = 0.38 + 0.34*Math.sin(anim.t*17); rElbow=0.22+0.18*Math.sin(anim.t*8);
      hipL=.10*Math.sin(anim.t*9)*env;hipR=-.10*Math.sin(anim.t*9)*env;legL=.18*Math.sin(anim.t*9)*env;legR=-.18*Math.sin(anim.t*9)*env;
      rArm = -0.3 - env * 0.16;
      headRot = env * 0.13;
      rEye = p > 0.15 && p < 0.85 ? 'wink' : rEye;
      mouth = 'open';
    } else if (anim.kind === 'dance') {
      const beat = Math.sin(anim.t * 10.5);
      bodyX = beat * 8 * env;
      bodyY -= Math.abs(beat) * 14 * env;
      bodyRot = beat * 0.08 * env;
      headRot = -beat * 0.11 * env;
      // Колени и обе штанины отбивают ритм вразнобой, обувь связана с теми же углами.
      // Keep both feet under their own hips (no crossed legs); hips sway while knees add a second bend.
      // Hip swings and knee flexion are independent joints: calves counter-rotate against the thighs.
      hipL = (0.15 + beat * 0.09) * env; hipR = -(0.15 + beat * 0.09) * env;
      legL = (-0.18 - beat * 0.09) * env; legR = (0.18 + beat * 0.09) * env;
      lElbow=.30+Math.max(0,beat)*.52; rElbow=.30+Math.max(0,-beat)*.52;
      lArm = 0.3 + env * (1.2 + beat * 0.95);
      rArm = -0.3 - env * (1.2 - beat * 0.95);
      mouth = 'open';
      wingFlap = Math.sin(anim.t * 14) * 0.18;
    } else if (anim.kind === 'jump') {
      const arc = Math.sin(p * Math.PI);
      bodyY -= arc * 28;
      const land = p > 0.82 ? Math.sin(((p - 0.82) / 0.18) * Math.PI) : 0;
      sx = 1 + land * 0.08 - arc * 0.03;
      sy = 1 - land * 0.06 + arc * 0.04;
      lArm = 0.3 + arc * 2.15;
      rArm = -0.3 - arc * 2.15;
      hipL=-arc*.12;hipR=arc*.12;legL=-arc*.20;legR=arc*.20;lElbow=.35*arc;rElbow=.35*arc;
      lEye = arc > 0.25 ? 'star' : lEye;
      rEye = lEye;
      mouth = 'open';
      wingFlap = Math.sin(anim.t * 22) * 0.28;
    } else if (anim.kind === 'twirl') {
      const sway = Math.sin(p * Math.PI * 2);
      bodyRot = sway * 0.09;
      headRot = sway * 0.14;
      lArm = 0.3 + env * 0.95;
      rArm = -0.3 - env * 0.55;
      hipL=sway*.15*env;hipR=-sway*.15*env;legL=sway*.18*env;legR=-sway*.18*env;lElbow=.36*env;rElbow=.28*env;
      lEye = 'happy'; rEye = 'happy';
      mouth = 'open';
    } else if (anim.kind === 'kiss') {
      if (p < 0.45) {
        const k = Math.sin((p / 0.45) * Math.PI * 0.5);
        lArm = 0.3 + k * 2.65;
        lElbow=.62*k;legL=.08*k;legR=-.08*k;
        mouth = 'kiss';
      } else {
        const k = Math.min(1, (p - 0.45) / 0.25);
        lArm = 2.95 - k * 1.15 * (1 - Math.max(0, (p - 0.78) / 0.22));
        if (p > 0.78) lArm = 0.3 + (1 - (p - 0.78) / 0.22) * 1.5;
        lElbow=.48;legL=.08;legR=-.08;
        mouth = p < 0.7 ? 'kiss' : 'smile';
      }
      headRot = env * -0.1;
      lEye = p > 0.15 && p < 0.75 ? 'wink' : lEye;
    } else if (anim.kind === 'groove' || anim.kind === 'spin') {
      const beat=Math.sin(anim.t*11); bodyX=beat*7*env; bodyY-=Math.abs(beat)*10*env; bodyRot=beat*.10*env; headRot=-beat*.12*env; lArm=.3+env*(1.4+beat*.45); rArm=-.3-env*(1.4-beat*.45); hipL=beat*.14*env;hipR=-beat*.14*env;legL=beat*.22*env; legR=-beat*.22*env; lElbow=.32+beat*.2;rElbow=.32-beat*.2; mouth='open';
      if(anim.kind==='spin') bodyRot+=Math.sin(p*Math.PI*4)*.12*env;
    } else if (anim.kind === 'sparkleStep') {
      // Original toe-tap: tiny alternating steps, soft hip sway, and counter-bent knees.
      const beat=Math.sin(anim.t*12),lift=Math.max(0,Math.sin(anim.t*12+Math.PI/2));
      bodyX=beat*4.5*env;bodyY-=lift*7*env;headRot=-beat*.055*env;
      hipL=(.11+beat*.07)*env;hipR=-(.11+beat*.07)*env;
      legL=(-.15-beat*.09)*env;legR=(.15+beat*.09)*env;
      lArm=.3+env*(.72+beat*.24);rArm=-.3-env*(.72-beat*.24);
      lElbow=.34+Math.max(0,beat)*.24;rElbow=.34+Math.max(0,-beat)*.24;mouth='open';
    } else if (anim.kind === 'moonHop') {
      // Gentle moonbeam bounce with tucked knees and arms opening into a soft landing.
      const hop=(.5+.5*Math.sin(anim.t*8-Math.PI/2));
      bodyY-=hop*12*env;bodyX=Math.sin(anim.t*4)*3*env;headRot=Math.sin(anim.t*4)*.045*env;
      hipL=-hop*.12*env;hipR=hop*.12*env;legL=hop*.20*env;legR=-hop*.20*env;
      lArm=.3+env*(.75+hop*.55);rArm=-.3-env*(.75+hop*.55);
      lElbow=.28+hop*.25;rElbow=.28+hop*.25;mouth='open';
    } else if (anim.kind === 'jellyWiggle') {
      // Playful side-to-side wobble with small heel lifts; no copied dance trend.
      const wiggle=Math.sin(anim.t*13),heel=Math.max(0,Math.sin(anim.t*13+Math.PI/2));
      bodyX=wiggle*5*env;bodyRot=wiggle*.045*env;headRot=-wiggle*.07*env;
      sx=1+heel*.018*env;sy=1-heel*.02*env;
      hipL=.08*env;hipR=-.08*env;legL=-wiggle*.17*env;legR=wiggle*.17*env;
      lArm=.3+env*(.95+wiggle*.24);rArm=-.3-env*(.95-wiggle*.24);
      lElbow=.42+wiggle*.12;rElbow=.42-wiggle*.12;mouth='open';
    } else if (anim.kind === 'stomp' || anim.kind === 'hop') {
      const beat=Math.sin(anim.t*9); hipL=(anim.kind==='stomp'?Math.max(0,beat):beat)*.14*env;hipR=-beat*.14*env;legL=(anim.kind==='stomp'?Math.max(0,beat):beat)*.26*env; legR=-beat*.18*env; lElbow=.42*env;rElbow=.42*env; bodyY-=Math.max(0,beat)*12*env; lArm=.3+env*(1.0+Math.max(0,beat)); rArm=-.3-env*.9; headRot=-beat*.08*env; mouth='open';
    } else if (anim.kind === 'magic') {
      bodyY -= env * 22 + Math.sin(anim.t * 8) * 4 * env;
      lArm = 0.3 + env * 1.85;
      rArm = -0.3 - env * 1.85;
      lElbow=.46*env;rElbow=.46*env;legL=Math.sin(anim.t*7)*.12*env;legR=-Math.sin(anim.t*7)*.12*env;
      lEye = 'star'; rEye = 'star';
      mouth = 'open';
      wingFlap = Math.sin(anim.t * 16) * 0.24;
    }
  }
  return { bodyX, bodyY, bodyRot, sx, sy, headRot, lArm, rArm, lElbow, rElbow, lEye, rEye, mouth, wingFlap, hipL, hipR, legL, legR, elapsed };
}

function duHandPos(side, angle, elbowAngle = 0) {
  const shX=180+side*27, upper=39, fore=42;
  return { x:shX-Math.sin(angle)*upper-Math.sin(angle+elbowAngle)*fore,
    y:DU_SH_Y+Math.cos(angle)*upper+Math.cos(angle+elbowAngle)*fore };
}

/** Рисует декоративные узоры внутри ctx.clip(). */
function duDrawPattern(ctx, pattern, x0, y0, w, h, c2, c3) {
  if (!pattern || pattern === 'none' || pattern === 'lace' || pattern === 'bow') return;
  ctx.save();
  if (pattern === 'rainbow' || pattern === 'pastel_rb') {
    const pal = pattern === 'rainbow' ? DU_RAINBOW : DU_PASTEL_RB;
    const sh = Math.max(8, h / pal.length);
    for (let i = 0; i < pal.length; i++) {
      ctx.fillStyle = pal[i]; ctx.fillRect(x0, y0 + i * sh, w, sh + 1);
    }
  } else if (pattern === 'rainbow_v') {
    const sw = w / DU_RAINBOW.length;
    for (let i = 0; i < DU_RAINBOW.length; i++) {
      ctx.fillStyle = DU_RAINBOW[i]; ctx.fillRect(x0 + i * sw, y0, sw + 1, h);
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = c3 || '#ffffff';
    for (let y = y0 + 10; y < y0 + h; y += 20) {
      const off = (Math.floor((y - y0) / 20) % 2) * 10;
      for (let x = x0 + 6 + off; x < x0 + w; x += 20) {
        ctx.beginPath(); ctx.arc(x, y, 4.0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (pattern === 'stripes') {
    ctx.fillStyle = c2 || '#ffffff'; ctx.globalAlpha = 0.78;
    for (let y = y0 + 8; y < y0 + h; y += 15) ctx.fillRect(x0, y, w, 6);
  } else if (pattern === 'stars') {
    ctx.fillStyle = c3 || '#ffe052';
    for (let y = y0 + 16; y < y0 + h; y += 28) {
      const off = (Math.floor((y - y0) / 28) % 2) * 14;
      for (let x = x0 + 14 + off; x < x0 + w; x += 28) { duStarPath(ctx, x, y, 6.2, 2.7); ctx.fill(); }
    }
  } else if (pattern === 'hearts') {
    ctx.fillStyle = c3 || '#ff4f93';
    for (let y = y0 + 16; y < y0 + h; y += 26) {
      const off = (Math.floor((y - y0) / 26) % 2) * 13;
      for (let x = x0 + 14 + off; x < x0 + w; x += 26) { duHeartPath(ctx, x, y, 5.5); ctx.fill(); }
    }
  } else if (pattern === 'plaid') {
    ctx.fillStyle = c2 || '#ffffff'; ctx.globalAlpha = 0.45;
    for (let x = x0; x < x0 + w; x += 18) ctx.fillRect(x, y0, 5, h);
    for (let y = y0; y < y0 + h; y += 18) ctx.fillRect(x0, y, w, 5);
    ctx.fillStyle = c3 || '#dc2626'; ctx.globalAlpha = 0.28;
    for (let x = x0 + 9; x < x0 + w; x += 18) ctx.fillRect(x, y0, 3, h);
  } else if (pattern === 'flower') {
    for (let y = y0 + 18; y < y0 + h; y += 30) {
      const off = (Math.floor((y - y0) / 30) % 2) * 15;
      for (let x = x0 + 16 + off; x < x0 + w; x += 30) duFlower(ctx, x, y, 7.2, '#ffffff', c3 || '#ffe047');
    }
  } else if (pattern === 'diamond') {
    ctx.fillStyle = c3 || '#66e6ff';
    for (let y = y0 + 18; y < y0 + h; y += 28) {
      const off = (Math.floor((y - y0) / 28) % 2) * 14;
      for (let x = x0 + 14 + off; x < x0 + w; x += 28) { duDiamondPath(ctx, x, y, 4.8, 7.2); ctx.fill(); }
    }
  } else if (pattern === 'lightning') {
    ctx.fillStyle = c3 || '#ffe047';
    for (let y = y0 + 18; y < y0 + h; y += 30) {
      const off = (Math.floor((y - y0) / 30) % 2) * 15;
      for (let x = x0 + 14 + off; x < x0 + w; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x + 2, y - 9); ctx.lineTo(x - 4, y + 1); ctx.lineTo(x + 1, y + 1);
        ctx.lineTo(x - 2, y + 10); ctx.lineTo(x + 5, y - 1); ctx.lineTo(x, y - 1);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (pattern === 'butterfly') {
    for (let y = y0 + 20; y < y0 + h; y += 32) {
      const off = (Math.floor((y - y0) / 32) % 2) * 16;
      for (let x = x0 + 16 + off; x < x0 + w; x += 32) duButterfly(ctx, x, y, 7, c2 || '#ff9ec9', '#2b1b3d');
    }
  } else if (pattern === 'balloon') {
    const cols = ['#5cd6ff', '#ffe047', '#ffffff'];
    let idx = 0;
    for (let y = y0 + 18; y < y0 + h; y += 30) {
      const off = (Math.floor((y - y0) / 30) % 2) * 15;
      for (let x = x0 + 16 + off; x < x0 + w; x += 30) {
        ctx.fillStyle = cols[idx++ % 3];
        ctx.beginPath(); ctx.ellipse(x, y, 4.8, 6.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 12); ctx.stroke();
      }
    }
  } else if (pattern === 'apple') {
    for (let y = y0 + 20; y < y0 + h; y += 32) {
      const off = (Math.floor((y - y0) / 32) % 2) * 16;
      for (let x = x0 + 16 + off; x < x0 + w; x += 32) {
        ctx.fillStyle = c3 || '#e63946';
        ctx.beginPath(); ctx.arc(x, y, 5.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.ellipse(x + 2, y - 6.5, 3.2, 1.8, -0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (pattern === 'moon') {
    for (let y = y0 + 20; y < y0 + h; y += 32) {
      const off = (Math.floor((y - y0) / 32) % 2) * 16;
      for (let x = x0 + 16 + off; x < x0 + w; x += 32) {
        duCrescent(ctx, x, y, 5.8, c3 || '#ffe066');
        ctx.fillStyle = '#64dfdf';
        duStarPath(ctx, x + 10, y - 6, 3.2, 1.4); ctx.fill();
      }
    }
  } else if (pattern === 'sun') {
    for (let y = y0 + 22; y < y0 + h; y += 36) {
      const off = (Math.floor((y - y0) / 36) % 2) * 18;
      for (let x = x0 + 18 + off; x < x0 + w; x += 36) {
        ctx.fillStyle = c2 || '#ffe047';
        duStarPath(ctx, x, y, 8.5, 4.8, 8); ctx.fill();
        ctx.fillStyle = c3 || '#ff5d22';
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (pattern === 'suns') {
    // Яркие солнышки: лучи, золотой диск, огненная серединка и белый блик.
    for (let y = y0 + 24; y < y0 + h; y += 38) {
      const off = (Math.floor((y - y0) / 38) % 2) * 19;
      for (let x = x0 + 19 + off; x < x0 + w; x += 38) {
        ctx.fillStyle = c2 || '#ffe047';
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a - 0.17) * 5.2, y + Math.sin(a - 0.17) * 5.2);
          ctx.lineTo(x + Math.cos(a) * 11.6, y + Math.sin(a) * 11.6);
          ctx.lineTo(x + Math.cos(a + 0.17) * 5.2, y + Math.sin(a + 0.17) * 5.2);
          ctx.closePath(); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(x, y, 5.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c3 || '#ff8c24';
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(x - 1.4, y - 1.6, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (pattern === 'bubbles') {
    for (let y = y0 + 16; y < y0 + h; y += 26) {
      const off = (Math.floor((y - y0) / 26) % 2) * 13;
      for (let x = x0 + 14 + off; x < x0 + w; x += 26) {
        ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.strokeStyle = c3 || '#38bdf8'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + 7, y + 6, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
  } else if (pattern === 'swirl') {
    for (let y = y0 + 18; y < y0 + h; y += 30) {
      const off = (Math.floor((y - y0) / 30) % 2) * 15;
      for (let x = x0 + 15 + off; x < x0 + w; x += 30) {
        ctx.strokeStyle = c2 || '#5eead4'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 1.45); ctx.stroke();
        ctx.fillStyle = c3 || '#fde047';
        duStarPath(ctx, x, y, 3.2, 1.4); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// Маленькие авторские хэллоуинские силуэты — декоративные и добрые, без страшных деталей.
function duDrawBat(ctx,x,y,size,phase=0){
  ctx.save();ctx.translate(x,y);ctx.scale(size/32,size/32);const flap=Math.sin(phase)*3;
  ctx.fillStyle='#211638';ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(-8,-10-flap,-17,-8);ctx.lineTo(-13,0);ctx.lineTo(-25,5);ctx.quadraticCurveTo(-15,10,-9,5);ctx.quadraticCurveTo(-5,12,0,8);ctx.quadraticCurveTo(5,12,9,5);ctx.quadraticCurveTo(15,10,25,5);ctx.lineTo(13,0);ctx.lineTo(17,-8);ctx.quadraticCurveTo(8,-10-flap,0,2);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.ellipse(0,4,4,7,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-3,1);ctx.lineTo(-4,-5);ctx.lineTo(0,-1);ctx.lineTo(4,-5);ctx.lineTo(3,1);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(-1.5,4,1,0,Math.PI*2);ctx.arc(1.5,4,1,0,Math.PI*2);ctx.fill();ctx.restore();
}
function duDrawPumpkin(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);const g=ctx.createLinearGradient(0,-size,0,size);g.addColorStop(0,'#ffb13b');g.addColorStop(1,'#e85d16');ctx.fillStyle=g;ctx.strokeStyle='#913b22';ctx.lineWidth=Math.max(1.5,size*.07);
  ctx.beginPath();ctx.ellipse(0,0,size,size*.74,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(126,48,24,.48)';ctx.lineWidth=Math.max(1,size*.05);for(const k of [-.55,0,.55]){ctx.beginPath();ctx.ellipse(k*size,0,size*.44,size*.69,0,-Math.PI/2,Math.PI/2);ctx.stroke();}
  ctx.fillStyle='#58733b';ctx.beginPath();ctx.moveTo(-size*.12,-size*.55);ctx.quadraticCurveTo(-size*.18,-size*.95,size*.08,-size*.91);ctx.quadraticCurveTo(size*.25,-size*.77,size*.12,-size*.5);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe889';ctx.beginPath();ctx.moveTo(-size*.48,-size*.1);ctx.lineTo(-size*.2,-size*.28);ctx.lineTo(-size*.12,-size*.02);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(size*.48,-size*.1);ctx.lineTo(size*.2,-size*.28);ctx.lineTo(size*.12,-size*.02);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(-size*.34,size*.18);ctx.quadraticCurveTo(0,size*.52,size*.34,size*.18);ctx.lineTo(size*.22,size*.39);ctx.lineTo(-size*.22,size*.39);ctx.closePath();ctx.fill();ctx.restore();
}
function duDrawFriendlyZombie(ctx,x,groundY,size,side=1){
  ctx.save();ctx.translate(x,groundY);ctx.scale(size/72,size/72);ctx.globalAlpha=.88;ctx.strokeStyle='#254532';ctx.fillStyle='#7eb06c';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.roundRect(-17,-54,34,38,10);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-66,17,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-13,-47);ctx.quadraticCurveTo(-30,-58,-29,-76);ctx.moveTo(13,-47);ctx.quadraticCurveTo(29,-59,28,-72);ctx.stroke();
  ctx.fillStyle='#f7f1b2';ctx.beginPath();ctx.arc(-6,-68,3,0,Math.PI*2);ctx.arc(6,-68,3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#35442e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-60,5,.15,Math.PI-.15);ctx.stroke();
  ctx.fillStyle='#a8c884';ctx.beginPath();ctx.ellipse(-7,-15,11,5,-.2,0,Math.PI*2);ctx.ellipse(8,-15,11,5,.2,0,Math.PI*2);ctx.fill();ctx.restore();
}
function duDrawFriendlyGhost(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(245,244,255,.88)';ctx.strokeStyle='rgba(95,75,140,.7)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-size*.36,size*.42);ctx.quadraticCurveTo(-size*.52,size*.06,-size*.4,-size*.22);ctx.arc(0,-size*.18,size*.4,Math.PI,0);ctx.quadraticCurveTo(size*.5,size*.1,size*.35,size*.42);ctx.lineTo(size*.16,size*.28);ctx.lineTo(0,size*.44);ctx.lineTo(-size*.17,size*.28);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#523b78';ctx.beginPath();ctx.arc(-size*.14,-size*.14,size*.045,0,Math.PI*2);ctx.arc(size*.14,-size*.14,size*.045,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(0,0,size*.07,.1,Math.PI-.1);ctx.stroke();ctx.restore();
}

function duDrawCrystal(ctx,x,y,w,h,color){
  ctx.save();const g=ctx.createLinearGradient(x-w/2,y-h,x+w/2,y);g.addColorStop(0,'#f3fdff');g.addColorStop(.35,color);g.addColorStop(1,'rgba(110,190,255,.58)');ctx.fillStyle=g;ctx.strokeStyle='rgba(239,255,255,.85)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w*.42,y-h*.42);ctx.lineTo(x+w*.34,y);ctx.lineTo(x-w*.36,y);ctx.lineTo(x-w*.44,y-h*.48);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x,y-h*.06);ctx.lineTo(x+w*.34,y);ctx.stroke();ctx.restore();
}
function duDrawCanterlotTower(ctx,x,base,w,h,color,roof){
  ctx.fillStyle=color;ctx.strokeStyle='rgba(65,48,103,.68)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-w*.5,base);ctx.lineTo(x-w*.44,base-h*.72);ctx.quadraticCurveTo(x,base-h*1.1,x+w*.44,base-h*.72);ctx.lineTo(x+w*.5,base);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(x-w*.58,base-h*.68);ctx.lineTo(x,base-h);ctx.lineTo(x+w*.58,base-h*.68);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff1a8';ctx.beginPath();ctx.roundRect(x-w*.11,base-h*.46,w*.22,h*.25,4);ctx.fill();
}
function duDrawPonyCottage(ctx,x,base,w,h,wall,roof){
  ctx.fillStyle=wall;ctx.strokeStyle='rgba(86,62,84,.7)';ctx.lineWidth=2;ctx.fillRect(x-w/2,base-h*.62,w,h*.62);ctx.strokeRect(x-w/2,base-h*.62,w,h*.62);
  ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(x-w*.62,base-h*.58);ctx.lineTo(x,base-h);ctx.lineTo(x+w*.62,base-h*.58);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff3b0';for(const side of [-1,1]){ctx.beginPath();ctx.roundRect(x+side*w*.22-4,base-h*.42,8,10,3);ctx.fill();}ctx.fillStyle='#8e5a54';ctx.beginPath();ctx.roundRect(x-5,base-h*.28,10,h*.28,4);ctx.fill();
}

// ======================== ФОН СЦЕНЫ (НА ВЕСЬ ЭКРАН!) ========================

function duDrawDepthBackdrop(ctx,bgId,elapsed,viewW,cx,podiumY,scale,bg){
  const nature=['garden','park','rainforest','sakura','ponyville','everfree','spooky_forest','sweet_apple_acres','friendship_school','mountain','rainbow_falls','winter'];
  const snow=['winter','crystal_empire','crystal_cave','mountain'];
  const city=['city','canterlot','castle','library','ponyville','friendship_school','cloudsdale'];
  ctx.save();
  if(nature.includes(bgId)){
    const far=snow.includes(bgId)?'#d8e9f5':bgId==='everfree'||bgId==='spooky_forest'?'#294d42':'#88b9a0';
    const mid=snow.includes(bgId)?'#e9f5fb':bgId==='everfree'||bgId==='spooky_forest'?'#1f4338':'#7faa79';
    ctx.globalAlpha=.44;ctx.fillStyle=far;ctx.beginPath();ctx.moveTo(0,podiumY-24*scale);ctx.lineTo(0,podiumY-98*scale);
    for(let i=0;i<6;i++){const x=(i/5)*viewW,y=podiumY-(120+((i*47)%55))*scale;ctx.quadraticCurveTo(x-viewW/16,y-35*scale,x+viewW/10,y+7*scale);}ctx.lineTo(viewW,podiumY+5*scale);ctx.closePath();ctx.fill();
    ctx.globalAlpha=.56;ctx.fillStyle=mid;ctx.beginPath();ctx.moveTo(0,podiumY+12*scale);ctx.lineTo(0,podiumY-54*scale);ctx.bezierCurveTo(viewW*.20,podiumY-112*scale,viewW*.28,podiumY-12*scale,viewW*.5,podiumY-62*scale);ctx.bezierCurveTo(viewW*.72,podiumY-118*scale,viewW*.82,podiumY-15*scale,viewW,podiumY-68*scale);ctx.lineTo(viewW,podiumY+12*scale);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    if(!snow.includes(bgId))for(const side of [-1,1]){const x=cx+side*175*scale,y=podiumY-85*scale;ctx.fillStyle=bgId==='everfree'||bgId==='spooky_forest'?'#1b382f':'#477d50';ctx.beginPath();ctx.arc(x,y,25*scale,0,Math.PI*2);ctx.arc(x-side*16*scale,y+18*scale,19*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#72533c';ctx.fillRect(x-4*scale,y+15*scale,8*scale,75*scale);}
  }
  if(city.includes(bgId)){
    const base=podiumY-22*scale;ctx.globalAlpha=.28;
    for(let i=0;i<12;i++){const x=i*viewW/11-16*scale,w=(24+(i*13)%25)*scale,h=(62+(i*31)%96)*scale;ctx.fillStyle=i%2?bg.curtain:bg.mid;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,base-h*.7);ctx.quadraticCurveTo(x+w*.5,base-h*1.12,x+w,base-h*.7);ctx.lineTo(x+w,base);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,244,190,.72)';for(let row=0;row<3;row++)ctx.fillRect(x+w*.28,base-h*.52+row*12*scale,4*scale,6*scale);}
    ctx.globalAlpha=1;
  }
  if(snow.includes(bgId)){
    ctx.globalAlpha=.34;ctx.fillStyle='#f5fcff';ctx.beginPath();ctx.moveTo(0,podiumY-20*scale);for(let i=0;i<5;i++){const x=i*viewW/4;ctx.lineTo(x+viewW/8,podiumY-(130+(i%2)*70)*scale);ctx.lineTo(x+viewW/4,podiumY-20*scale);}ctx.lineTo(viewW,podiumY+10*scale);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  }
  if(!['night','space','moonlit','haunted','spooky_forest','everfree'].includes(bgId)){
    // Soft cloud wisps at three distances add atmosphere without crossing the character's face.
    ctx.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<4;i++){const x=(i%2?viewW*.82:viewW*.18)+Math.sin(elapsed*.12+i)*6*scale,y=(75+i%3*48)*scale;ctx.beginPath();ctx.ellipse(x,y,42*scale,10*scale,0,0,Math.PI*2);ctx.ellipse(x+18*scale,y-4*scale,25*scale,9*scale,0,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

function duDrawFlatFireEngine(ctx,viewW,podiumY,scale){
  const x=viewW-126*scale,y=podiumY-38*scale,w=112*scale,h=31*scale;
  ctx.save();ctx.lineWidth=1.7*scale;ctx.lineJoin='round';ctx.fillStyle='#df4038';ctx.strokeStyle='#7c302f';
  ctx.beginPath();ctx.roundRect(x,y-20*scale,w*.69,h+20*scale,5*scale);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+w*.69,y-10*scale);ctx.lineTo(x+w*.82,y-24*scale);ctx.lineTo(x+w*.98,y-24*scale);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w*.69,y+h);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#9de0f2';ctx.beginPath();ctx.roundRect(x+w*.82,y-20*scale,w*.14,12*scale,2*scale);ctx.fill();ctx.stroke();
  ctx.fillStyle='#f1c85f';ctx.fillRect(x+4*scale,y+13*scale,w*.64,4*scale);
  ctx.fillStyle='#f4f0df';for(let i=0;i<3;i++){ctx.beginPath();ctx.roundRect(x+(9+i*19)*scale,y-14*scale,14*scale,15*scale,2*scale);ctx.fill();ctx.stroke();}
  ctx.fillStyle='#31353a';for(const wx of [x+20*scale,x+88*scale]){ctx.beginPath();ctx.arc(wx,y+h,6.2*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b8c4ca';ctx.beginPath();ctx.arc(wx,y+h,2.4*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#31353a';}
  ctx.fillStyle='#f04444';ctx.fillRect(x+w*.34,y-26*scale,14*scale,5*scale);ctx.fillStyle='#f1c85f';ctx.fillRect(x+w*.17,y-31*scale,28*scale,4*scale);
  ctx.restore();
}

function duDrawBackground(ctx, bgId, elapsed, viewW, viewH, cx, podiumY, scale) {
  const bg = duFind(DU_BACKGROUNDS, bgId) || DU_BACKGROUNDS[0];
  const candidateImage = duGetSceneImage(bg.id);
  const sceneImage = candidateImage && candidateImage.complete && candidateImage.naturalWidth ? candidateImage : null;
  if (sceneImage) {
    // Exact-fit portrait artwork, cover-cropped only if the stage aspect differs.
    const iw=sceneImage.naturalWidth,ih=sceneImage.naturalHeight,fit=Math.max(viewW/iw,viewH/ih),dw=iw*fit,dh=ih*fit;
    ctx.drawImage(sceneImage,(viewW-dw)/2,(viewH-dh)/2,dw,dh);
    if(bg.id==='fire_station') duDrawFlatFireEngine(ctx,viewW,podiumY,scale);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, bg.top); grad.addColorStop(0.58, bg.mid); grad.addColorStop(1, bg.bot);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, viewW, viewH);
    const spotR = 260 * scale;
    const spot = ctx.createRadialGradient(cx, podiumY - 210 * scale, 20 * scale, cx, podiumY - 210 * scale, spotR);
    spot.addColorStop(0, bg.id === 'night' ? 'rgba(255, 244, 184, 0.34)' : 'rgba(255, 255, 255, 0.78)');
    spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spot; ctx.beginPath(); ctx.arc(cx, podiumY - 210 * scale, spotR, 0, Math.PI * 2); ctx.fill();
    duDrawDepthBackdrop(ctx,bg.id,elapsed,viewW,cx,podiumY,scale,bg);
  }

  if (bg.id === 'boutique' || bg.id === 'pink' || bg.id === 'castle') {
    const cw = Math.min(viewW * 0.22, 120 * scale);
    ctx.fillStyle = bg.curtain; ctx.globalAlpha = 0.38;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw, 0); ctx.quadraticCurveTo(cw * 0.52, viewH * 0.4, cw * 0.24, viewH * 0.65); ctx.lineTo(cw * 0.38, viewH); ctx.lineTo(0, viewH); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(viewW, 0); ctx.lineTo(viewW - cw, 0); ctx.quadraticCurveTo(viewW - cw * 0.52, viewH * 0.4, viewW - cw * 0.24, viewH * 0.65); ctx.lineTo(viewW - cw * 0.38, viewH); ctx.lineTo(viewW, viewH); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(245, 198, 70, 0.48)'; ctx.lineWidth = 4 * scale;
    ctx.beginPath(); ctx.ellipse(cx, podiumY - 220 * scale, 126 * scale, 194 * scale, 0, 0, Math.PI * 2); ctx.stroke();
    if (bg.id === 'castle') {
      ctx.fillStyle = 'rgba(255, 232, 120, 0.55)';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        duDiamondPath(ctx, cx + Math.cos(a) * 144 * scale, podiumY - 220 * scale + Math.sin(a) * 212 * scale, 4 * scale, 7 * scale);
        ctx.fill();
      }
    }
  } else if (bg.id === 'night') {
    duCrescent(ctx, cx - 125 * scale, podiumY - 380 * scale, 28 * scale, '#fff3b0');
    ctx.fillStyle = '#fff5b8';
    for (let i = 0; i < 32; i++) {
      const sx = ((i * 113 + 37) % 1000) / 1000 * viewW;
      const sy = ((i * 71 + 19) % 1000) / 1000 * (podiumY - 40 * scale);
      ctx.globalAlpha = 0.35 + 0.55 * Math.sin(elapsed * 2.5 + i);
      duStarPath(ctx, sx, sy, (3.2 + (i % 3)) * scale, 1.5 * scale); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (bg.id === 'rainbow') {
    DU_RAINBOW.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.globalAlpha = 0.42; ctx.lineWidth = 14 * scale;
      ctx.beginPath(); ctx.arc(cx, podiumY - 60 * scale, (265 - i * 14) * scale, Math.PI, 0); ctx.stroke();
    });
    ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-130, -340, 26], [-102, -348, 30], [115, -360, 24], [142, -352, 28], [-150, -30, 38], [150, -30, 38]]) {
      ctx.beginPath(); ctx.arc(cx + dx * scale, podiumY + dy * scale, r * scale, 0, Math.PI * 2); ctx.fill();
    }
  } else if (bg.id === 'garden') {
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-120, -380, 26], [-94, -386, 30], [100, -366, 24], [126, -372, 28]]) {
      ctx.beginPath(); ctx.arc(cx + dx * scale, podiumY + dy * scale, r * scale, 0, Math.PI * 2); ctx.fill();
    }
    duFlower(ctx, cx - 132 * scale, podiumY - 12 * scale, 12 * scale, '#ff9ec9', '#ffe047');
    duFlower(ctx, cx + 132 * scale, podiumY - 8 * scale, 13 * scale, '#ffe066', '#ff8a33');
    duButterfly(ctx, cx + 118 * scale, podiumY - 260 * scale + Math.sin(elapsed * 3) * 8 * scale, 10 * scale, '#ff9ec9', '#2b1b3d');
  }

  // Тематические локации: город, пляж, горы, подводный мир и другие сказочные места.
  ctx.save();
  if(bg.id==='city'){
    for(const side of [-1,1])for(let i=0;i<4;i++){const x=side<0?i*38*scale:viewW-(i+1)*38*scale,h=(130+i*37%90)*scale,y=podiumY-h-18*scale;ctx.fillStyle=['#8472aa','#e88e78','#617da4','#bf7c9a'][i];ctx.fillRect(x,y,38*scale,h);ctx.fillStyle='#fff2a8';for(let wy=y+15*scale;wy<podiumY-20*scale;wy+=25*scale)for(let wx=x+10*scale;wx<x+34*scale;wx+=16*scale)ctx.fillRect(wx,wy,6*scale,9*scale);}
  } else if(bg.id==='beach'){
    const y=podiumY-112*scale;ctx.fillStyle='rgba(31,174,211,.72)';ctx.fillRect(0,y,viewW,115*scale);ctx.strokeStyle='#e9ffff';ctx.lineWidth=4*scale;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,y+(i*23+12)*scale);ctx.quadraticCurveTo(cx*.55,y+(i*23+2)*scale,cx,y+(i*23+12)*scale);ctx.quadraticCurveTo(cx*1.45,y+(i*23+22)*scale,viewW,y+(i*23+12)*scale);ctx.stroke();}
    for(const side of [-1,1]){const x=cx+side*170*scale;ctx.strokeStyle='#875532';ctx.lineWidth=10*scale;ctx.beginPath();ctx.moveTo(x,podiumY-10*scale);ctx.quadraticCurveTo(x-side*12*scale,podiumY-115*scale,x+side*20*scale,podiumY-200*scale);ctx.stroke();ctx.strokeStyle='#2c9b64';ctx.lineWidth=13*scale;for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(x+side*20*scale,podiumY-195*scale);ctx.quadraticCurveTo(x+side*(50+j*4)*scale,podiumY-(220-j*7)*scale,x+side*(82+j*5)*scale,podiumY-(190-j*12)*scale);ctx.stroke();}}
  } else if(bg.id==='park'||bg.id==='rainforest'){
    for(const side of [-1,1])for(let i=0;i<3;i++){const x=cx+side*(145+i*48)*scale,y=podiumY-(115+i%2*32)*scale;ctx.fillStyle=bg.id==='park'?'#76513d':'#4d392d';ctx.fillRect(x-6*scale,y,12*scale,140*scale);ctx.fillStyle=bg.id==='park'?['#48a868','#58b76a','#78c879'][i]:'#18734d';ctx.beginPath();ctx.arc(x,y,38*scale,0,Math.PI*2);ctx.fill();if(bg.id==='rainforest'){ctx.strokeStyle='#83d65e';ctx.lineWidth=4*scale;ctx.beginPath();ctx.moveTo(x-24*scale,y-20*scale);ctx.quadraticCurveTo(x+30*scale,y+20*scale,x+20*scale,y+90*scale);ctx.stroke();}}
  } else if(bg.id==='mountain'){
    ctx.fillStyle='rgba(89,123,169,.55)';for(let i=0;i<6;i++){const x=i*viewW/5-60*scale;ctx.beginPath();ctx.moveTo(x,podiumY-70*scale);ctx.lineTo(x+95*scale,podiumY-250*scale-(i%2)*35*scale);ctx.lineTo(x+190*scale,podiumY-70*scale);ctx.closePath();ctx.fill();ctx.fillStyle='#f5fbff';ctx.beginPath();ctx.moveTo(x+68*scale,podiumY-200*scale);ctx.lineTo(x+95*scale,podiumY-250*scale-(i%2)*35*scale);ctx.lineTo(x+121*scale,podiumY-200*scale);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(89,123,169,.55)';}
  } else if(bg.id==='underwater'){
    for(let i=0;i<18;i++){const x=((i*97+37)%1000)/1000*viewW,y=podiumY-(40+(i*67)%330)*scale+Math.sin(elapsed*1.2+i)*5*scale;ctx.strokeStyle='rgba(192,255,255,.62)';ctx.lineWidth=2*scale;ctx.beginPath();ctx.arc(x,y,(5+i%4*3)*scale,0,Math.PI*2);ctx.stroke();}
    for(const side of [-1,1]){ctx.fillStyle=side<0?'#ed7c72':'#f2ad68';ctx.fillRect(cx+side*170*scale,podiumY-55*scale,18*scale,50*scale);for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(cx+side*(168+j*11)*scale,podiumY-60*scale,12*scale,0,Math.PI*2);ctx.fill();}}
  } else if(bg.id==='space'){
    for(let i=0;i<52;i++){ctx.fillStyle=i%3?'#fff4bd':'#a5e8ff';ctx.globalAlpha=.45+.45*Math.sin(elapsed*1.5+i);duStarPath(ctx,((i*113+53)%997)/997*viewW,((i*71+23)%1000)/1000*(podiumY-30*scale),(3+i%4)*scale,1.3*scale);ctx.fill();}ctx.globalAlpha=1;ctx.fillStyle='#f7a8d8';ctx.beginPath();ctx.arc(cx-160*scale,podiumY-330*scale,32*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe7a8';ctx.beginPath();ctx.arc(cx+160*scale,podiumY-275*scale,20*scale,0,Math.PI*2);ctx.fill();
  } else if(bg.id==='candyland'){
    for(const side of [-1,1]){const x=cx+side*160*scale;ctx.fillStyle='#fff5fb';ctx.fillRect(x-5*scale,podiumY-170*scale,10*scale,115*scale);ctx.fillStyle=side<0?'#ff6fae':'#6bd4e5';ctx.beginPath();ctx.arc(x,podiumY-172*scale,35*scale,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5*scale;for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(x+j*13*scale,podiumY-202*scale);ctx.lineTo(x+j*13*scale,podiumY-142*scale);ctx.stroke();}}
  } else if(bg.id==='library'){
    for(const side of [-1,1]){const x=side<0?8*scale:viewW-72*scale;ctx.fillStyle='rgba(76,37,51,.55)';ctx.fillRect(x,110*scale,64*scale,viewH*.55);for(let row=0;row<4;row++){ctx.fillStyle='#d9ae6d';ctx.fillRect(x,150*scale+row*58*scale,64*scale,5*scale);for(let col=0;col<4;col++){ctx.fillStyle=['#7e497b','#355e80','#b5684e','#4d875a'][(row+col)%4];ctx.fillRect(x+5*scale+col*14*scale,120*scale+row*58*scale,10*scale,28*scale);}}}
  } else if(bg.id==='aurora'){
    for(let j=0;j<4;j++){ctx.strokeStyle=['rgba(52,235,172,.28)','rgba(80,207,255,.24)','rgba(210,114,255,.22)','rgba(104,255,211,.2)'][j];ctx.lineWidth=28*scale;ctx.beginPath();ctx.moveTo(0,(120+j*48)*scale);ctx.bezierCurveTo(viewW*.28,(30+j*54)*scale,viewW*.68,(220-j*30)*scale,viewW,(75+j*50)*scale);ctx.stroke();}
  } else if(bg.id==='sakura'){
    for(const side of [-1,1]){const x=side<0?0:viewW;ctx.strokeStyle='#694454';ctx.lineWidth=12*scale;ctx.beginPath();ctx.moveTo(x,100*scale);ctx.quadraticCurveTo(cx+side*120*scale,160*scale,cx+side*165*scale,podiumY-220*scale);ctx.stroke();for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#ff9fc3':'#ffe0ed';ctx.beginPath();ctx.ellipse(cx+side*(45+i*11)*scale,(135+i*27%190)*scale,8*scale,5*scale,i*.7,0,Math.PI*2);ctx.fill();}}
  } else if(bg.id==='clouds'){
    ctx.fillStyle='rgba(255,255,255,.78)';for(const [x,y,r] of [[.13,.22,35],[.83,.18,28],[.18,.55,25],[.86,.48,38]]){ctx.beginPath();ctx.arc(viewW*x,viewH*y,r*scale,0,Math.PI*2);ctx.arc(viewW*x+22*scale,viewH*y-8*scale,r*.72*scale,0,Math.PI*2);ctx.arc(viewW*x+43*scale,viewH*y,r*.86*scale,0,Math.PI*2);ctx.fill();}
  } else if(bg.id==='moonlit'){
    // Little bats flutter around the moon, kept well to the sides of the doll.
    for(let i=0;i<5;i++){const side=i%2?1:-1,drift=Math.sin(elapsed*1.7+i)*9*scale;duDrawBat(ctx,cx+side*(112+(i%3)*32)*scale+drift,podiumY-(330+(i%3)*54)*scale,20+(i%2)*7,elapsed*5+i);}
  } else if(bg.id==='spooky_forest'){
    // Friendly, sleepy-looking zombie guests peek between the trees in the far background.
    for(const side of [-1,1]){const tx=cx+side*176*scale;ctx.strokeStyle='#122b29';ctx.lineWidth=10*scale;ctx.beginPath();ctx.moveTo(tx,podiumY-6*scale);ctx.quadraticCurveTo(tx-side*10*scale,podiumY-130*scale,tx+side*7*scale,podiumY-238*scale);ctx.stroke();ctx.fillStyle='#153b31';ctx.beginPath();ctx.arc(tx+side*7*scale,podiumY-230*scale,31*scale,0,Math.PI*2);ctx.arc(tx-side*18*scale,podiumY-210*scale,23*scale,0,Math.PI*2);ctx.fill();}
    duDrawFriendlyZombie(ctx,cx-142*scale,podiumY-8*scale,63*scale,-1);duDrawFriendlyZombie(ctx,cx+142*scale,podiumY-8*scale,63*scale,1);
    for(let i=0;i<4;i++)duDrawBat(ctx,cx+(i%2?1:-1)*(62+i*18)*scale,podiumY-(300+(i%2)*48)*scale,15*scale,elapsed*4+i);
  } else if(bg.id==='pumpkin'){
    // A small lantern-pumpkin patch frames the stage without covering the character.
    duDrawPumpkin(ctx,cx-147*scale,podiumY-56*scale,29*scale);duDrawPumpkin(ctx,cx+147*scale,podiumY-56*scale,29*scale);
    duDrawPumpkin(ctx,cx-105*scale,podiumY-42*scale,18*scale);duDrawPumpkin(ctx,cx+105*scale,podiumY-42*scale,18*scale);
    for(let i=0;i<8;i++){const x=cx+Math.sin(i*19)*165*scale,y=podiumY-(245+(i*47)%145)*scale;ctx.fillStyle='#ffc857';duStarPath(ctx,x,y,3.2*scale,1.4*scale);ctx.fill();}
  } else if(bg.id==='haunted'){
    duDrawFriendlyGhost(ctx,cx-139*scale,podiumY-300*scale,42*scale);duDrawFriendlyGhost(ctx,cx+139*scale,podiumY-255*scale,36*scale);
    for(let i=0;i<3;i++)duDrawBat(ctx,cx+(i-1)*75*scale,podiumY-(365+i%2*38)*scale,16*scale,elapsed*4+i);
  } else if(bg.id==='canterlot'){
    // Layered mountain citadel, terraces, needle roofs, banners and warm windows.
    ctx.fillStyle='rgba(126,113,169,.34)';for(let i=0;i<5;i++){const x=i*viewW/4-35*scale;ctx.beginPath();ctx.moveTo(x,podiumY-45*scale);ctx.lineTo(x+74*scale,podiumY-(195+i%2*55)*scale);ctx.lineTo(x+150*scale,podiumY-45*scale);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#c8b1db';ctx.strokeStyle='rgba(93,69,125,.8)';ctx.lineWidth=2*scale;ctx.beginPath();ctx.roundRect(cx-118*scale,podiumY-160*scale,236*scale,116*scale,10*scale);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ead7ed';ctx.fillRect(cx-128*scale,podiumY-80*scale,256*scale,18*scale);ctx.fillStyle='#9e79bd';for(let i=0;i<13;i++)ctx.fillRect(cx-126*scale+i*20*scale,podiumY-92*scale,10*scale,15*scale);
    for(let i=0;i<7;i++){const x=cx-96*scale+i*32*scale;ctx.fillStyle=i%2?'#f3c6dc':'#f4d77d';ctx.beginPath();ctx.roundRect(x-4*scale,podiumY-143*scale,8*scale,34*scale,4*scale);ctx.fill();ctx.fillStyle='#fff0ae';ctx.beginPath();ctx.arc(x,podiumY-125*scale,2.2*scale,0,Math.PI*2);ctx.fill();}
    duDrawCanterlotTower(ctx,cx,podiumY-154*scale,74*scale,194*scale,'#b99bd4','#f6d06f');
    for(const side of [-1,1]){duDrawCanterlotTower(ctx,cx+side*148*scale,podiumY-12*scale,62*scale,176*scale,'#a487ca','#f3c86b');duDrawCanterlotTower(ctx,cx+side*105*scale,podiumY-20*scale,42*scale,118*scale,'#c3a2dd','#e9a7ce');
      ctx.strokeStyle='#df5fa6';ctx.lineWidth=2*scale;ctx.beginPath();ctx.moveTo(cx+side*126*scale,podiumY-170*scale);ctx.lineTo(cx+side*126*scale,podiumY-216*scale);ctx.stroke();ctx.fillStyle='#f783bd';ctx.beginPath();ctx.moveTo(cx+side*126*scale,podiumY-216*scale);ctx.lineTo(cx+side*126*scale+side*27*scale,podiumY-207*scale);ctx.lineTo(cx+side*126*scale,podiumY-194*scale);ctx.fill();}
    ctx.strokeStyle='#f5d983';ctx.lineWidth=3*scale;ctx.beginPath();ctx.moveTo(cx-90*scale,podiumY-173*scale);ctx.quadraticCurveTo(cx,podiumY-226*scale,cx+90*scale,podiumY-173*scale);ctx.stroke();
  } else if(bg.id==='crystal_empire'){
    // The Crystal Heart spire rises over a terraced palace, framed by snow peaks and tiny town roofs.
    ctx.fillStyle='rgba(112,174,210,.38)';for(let i=0;i<5;i++){const x=i*viewW/4-45*scale;ctx.beginPath();ctx.moveTo(x,podiumY-35*scale);ctx.lineTo(x+83*scale,podiumY-(185+i%2*45)*scale);ctx.lineTo(x+166*scale,podiumY-35*scale);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(247,254,255,.8)';ctx.beginPath();ctx.moveTo(x+62*scale,podiumY-(145+i%2*45)*scale);ctx.lineTo(x+83*scale,podiumY-(185+i%2*45)*scale);ctx.lineTo(x+106*scale,podiumY-(145+i%2*45)*scale);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(112,174,210,.38)';}
    ctx.fillStyle='rgba(179,133,216,.72)';ctx.strokeStyle='rgba(245,255,255,.85)';ctx.lineWidth=2*scale;ctx.beginPath();ctx.moveTo(cx-100*scale,podiumY-63*scale);ctx.lineTo(cx-84*scale,podiumY-161*scale);ctx.lineTo(cx-48*scale,podiumY-116*scale);ctx.lineTo(cx,podiumY-263*scale);ctx.lineTo(cx+48*scale,podiumY-116*scale);ctx.lineTo(cx+84*scale,podiumY-161*scale);ctx.lineTo(cx+100*scale,podiumY-63*scale);ctx.closePath();ctx.fill();ctx.stroke();
    duDrawCrystal(ctx,cx,podiumY-260*scale,66*scale,148*scale,'#8cecff');
    ctx.fillStyle='#e9faff';for(const side of [-1,1])for(let i=0;i<3;i++)duDrawPonyCottage(ctx,cx+side*(126+i*28)*scale,podiumY-26*scale,34*scale,65*scale,'#d7e9f8',i%2?'#9fcde8':'#bda3dd');
    for(const side of [-1,1]){duDrawCrystal(ctx,cx+side*145*scale,podiumY-35*scale,54*scale,170*scale,'#74d8ee');duDrawCrystal(ctx,cx+side*103*scale,podiumY-42*scale,34*scale,112*scale,'#d79bf1');duDrawCrystal(ctx,cx+side*178*scale,podiumY-25*scale,27*scale,85*scale,'#9fbaff');}
    for(let i=0;i<20;i++){const x=cx+Math.sin(i*31)*178*scale,y=podiumY-(100+(i*53)%220)*scale;ctx.fillStyle='rgba(240,255,255,.9)';duStarPath(ctx,x,y,4*scale,1.5*scale);ctx.fill();}
  } else if(bg.id==='ponyville'){
    const walls=['#ffcb9a','#f1b8c8','#f7dfa0','#b7d8e9'],roofs=['#c45d62','#8c5b93','#6c8cbd','#d27b54'];
    // A winding lane narrows toward the distant town, creating a clear foreground/midground split.
    ctx.fillStyle='rgba(232,201,147,.62)';ctx.beginPath();ctx.moveTo(cx-52*scale,podiumY+20*scale);ctx.quadraticCurveTo(cx-30*scale,podiumY-72*scale,cx-9*scale,podiumY-116*scale);ctx.lineTo(cx+10*scale,podiumY-116*scale);ctx.quadraticCurveTo(cx+19*scale,podiumY-68*scale,cx+51*scale,podiumY+20*scale);ctx.closePath();ctx.fill();
    for(const side of [-1,1]){for(let i=0;i<3;i++)duDrawPonyCottage(ctx,cx+side*(96+i*43)*scale,podiumY-(12+i%2*10)*scale,(52-i*7)*scale,(96+i*18)*scale,walls[(i+(side>0?2:0))%4],roofs[(i+(side>0?1:0))%4]);ctx.fillStyle='#53875a';ctx.beginPath();ctx.arc(cx+side*177*scale,podiumY-115*scale,24*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#76513d';ctx.fillRect(cx+side*174*scale,podiumY-115*scale,6*scale,75*scale);}
  } else if(bg.id==='everfree'){
    for(const side of [-1,1]){const x=cx+side*160*scale;ctx.strokeStyle='#1b392c';ctx.lineWidth=11*scale;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,podiumY);ctx.bezierCurveTo(x-side*25*scale,podiumY-110*scale,x+side*22*scale,podiumY-150*scale,x+side*3*scale,podiumY-260*scale);ctx.moveTo(x-side*5*scale,podiumY-160*scale);ctx.quadraticCurveTo(x-side*70*scale,podiumY-195*scale,x-side*88*scale,podiumY-235*scale);ctx.moveTo(x+side*4*scale,podiumY-205*scale);ctx.quadraticCurveTo(x+side*60*scale,podiumY-225*scale,x+side*78*scale,podiumY-270*scale);ctx.stroke();ctx.fillStyle='#254d39';for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(x+side*(j*17-12)*scale,podiumY-(260+j%2*20)*scale,30*scale,0,Math.PI*2);ctx.fill();}}
    for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#d5ff8b':'#b2f5cb';ctx.globalAlpha=.5+.4*Math.sin(elapsed*3+i);ctx.beginPath();ctx.arc(((i*83+30)%360)*scale,podiumY-(80+(i*43)%240)*scale,2.5*scale,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  } else if(bg.id==='sweet_apple_acres'){
    // Red timber barn and silo behind layered orchard rows.
    const bx=cx+148*scale,by=podiumY-18*scale;ctx.fillStyle='#b64b45';ctx.strokeStyle='#713c39';ctx.lineWidth=2*scale;ctx.fillRect(bx-36*scale,by-82*scale,72*scale,82*scale);ctx.strokeRect(bx-36*scale,by-82*scale,72*scale,82*scale);ctx.fillStyle='#8f3c42';ctx.beginPath();ctx.moveTo(bx-44*scale,by-80*scale);ctx.lineTo(bx,by-122*scale);ctx.lineTo(bx+44*scale,by-80*scale);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#f3d8b0';ctx.lineWidth=4*scale;ctx.beginPath();ctx.moveTo(bx,by-74*scale);ctx.lineTo(bx,by-8*scale);ctx.moveTo(bx-28*scale,by-61*scale);ctx.lineTo(bx+28*scale,by-61*scale);ctx.stroke();
    ctx.fillStyle='#c9d7bf';ctx.beginPath();ctx.roundRect(cx-188*scale,by-74*scale,24*scale,74*scale,10*scale);ctx.fill();ctx.stroke();ctx.fillStyle='#b56a60';ctx.beginPath();ctx.ellipse(cx-176*scale,by-74*scale,12*scale,6*scale,0,Math.PI,Math.PI*2);ctx.fill();
    for(const side of [-1,1])for(let i=0;i<3;i++){const x=cx+side*(105+i*38)*scale,y=podiumY-(112+(i%2)*25)*scale;ctx.fillStyle='#76513d';ctx.fillRect(x-4*scale,y,8*scale,105*scale);ctx.fillStyle=['#4e9c4e','#63ad51','#79bd5c'][i];ctx.beginPath();ctx.arc(x,y,24*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e94f56';ctx.beginPath();ctx.arc(x-8*scale,y+6*scale,4*scale,0,Math.PI*2);ctx.arc(x+7*scale,y-4*scale,4*scale,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#e6c17e';ctx.lineWidth=4*scale;for(const y of [podiumY-65*scale,podiumY-45*scale]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cx-83*scale,y);ctx.moveTo(cx+83*scale,y);ctx.lineTo(viewW,y);ctx.stroke();}
  } else if(bg.id==='cloudsdale'){
    // A floating cloud terrace, balustrade and layered cloud banks.
    for(const layer of [0,1,2]){ctx.fillStyle=layer===0?'rgba(255,255,255,.68)':layer===1?'rgba(255,255,255,.42)':'rgba(235,250,255,.72)';for(const side of [-1,1]){const x=cx+side*(92+layer*28)*scale,y=podiumY-(130+layer*55)*scale;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(x+side*i*20*scale,y+(i%2)*8*scale,(22-i%2*4)*scale,0,Math.PI*2);ctx.fill();}ctx.fillRect(x-10*scale,y,68*scale,20*scale);}}
    for(const side of [-1,1]){const x=cx+side*140*scale,y=podiumY-215*scale;duDrawCanterlotTower(ctx,x+side*30*scale,podiumY-172*scale,34*scale,96*scale,'#fff1dc','#f5b8cf');ctx.strokeStyle='#fff';ctx.lineWidth=3*scale;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(x-22*scale+j*20*scale,y+23*scale);ctx.lineTo(x-22*scale+j*20*scale,y+42*scale);ctx.stroke();}}
    for(let i=0;i<8;i++){ctx.fillStyle='rgba(255,255,255,.58)';ctx.beginPath();ctx.ellipse(cx+Math.sin(i*13)*185*scale,podiumY-(95+i*36)*scale,30*scale,9*scale,0,0,Math.PI*2);ctx.fill();}
  } else if(bg.id==='rainbow_falls'){
    for(const side of [-1,1]){const x=cx+side*154*scale;ctx.fillStyle='#657c96';ctx.beginPath();ctx.moveTo(x-52*scale,podiumY-95*scale);ctx.lineTo(x-22*scale,podiumY-185*scale);ctx.lineTo(x+5*scale,podiumY-135*scale);ctx.lineTo(x+29*scale,podiumY-249*scale);ctx.lineTo(x+62*scale,podiumY-95*scale);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(161,238,255,.65)';for(let stream=0;stream<3;stream++){ctx.beginPath();ctx.moveTo(x+(-28+stream*19)*scale,podiumY-(185+stream%2*35)*scale);ctx.bezierCurveTo(x+(-43+stream*18)*scale,podiumY-130*scale,x+(-18+stream*21)*scale,podiumY-80*scale,x+(-24+stream*20)*scale,podiumY-24*scale);ctx.lineTo(x+(-6+stream*20)*scale,podiumY-24*scale);ctx.bezierCurveTo(x+(-3+stream*22)*scale,podiumY-88*scale,x+(-20+stream*20)*scale,podiumY-134*scale,x+(-9+stream*20)*scale,podiumY-185*scale);ctx.closePath();ctx.fill();}}
    ctx.fillStyle='rgba(237,253,255,.64)';for(let i=0;i<18;i++){const x=cx+Math.sin(i*39)*170*scale,y=podiumY-(30+(i*37)%170)*scale;ctx.beginPath();ctx.arc(x,y,3+(i%3)*2*scale,0,Math.PI*2);ctx.fill();}
    for(let i=0;i<5;i++){ctx.strokeStyle=DU_RAINBOW[i];ctx.globalAlpha=.72;ctx.lineWidth=5*scale;ctx.beginPath();ctx.arc(cx,podiumY-70*scale,(195-i*11)*scale,Math.PI*1.13,Math.PI*1.87);ctx.stroke();}ctx.globalAlpha=1;
  } else if(bg.id==='dragon_lands'){
    ctx.fillStyle='#65404c';for(let i=0;i<5;i++){const x=i*viewW/4-36*scale;ctx.beginPath();ctx.moveTo(x,podiumY-20*scale);ctx.lineTo(x+60*scale,podiumY-(170+i%2*50)*scale);ctx.lineTo(x+130*scale,podiumY-20*scale);ctx.closePath();ctx.fill();}
    ctx.fillStyle='rgba(255,145,72,.86)';ctx.beginPath();ctx.moveTo(0,podiumY-37*scale);ctx.quadraticCurveTo(cx*.65,podiumY-6*scale,cx,podiumY-43*scale);ctx.quadraticCurveTo(cx*1.4,podiumY-72*scale,viewW,podiumY-35*scale);ctx.lineTo(viewW,podiumY-18*scale);ctx.lineTo(0,podiumY-18*scale);ctx.closePath();ctx.fill();
    for(let i=0;i<15;i++){ctx.fillStyle='#ffd57b';duStarPath(ctx,((i*79+21)%360)*scale,podiumY-(80+(i*51)%210)*scale,3*scale,1.3*scale);ctx.fill();}
  } else if(bg.id==='crystal_cave'){
    for(let side of [-1,1])for(let i=0;i<4;i++){const x=cx+side*(90+i*30)*scale;duDrawCrystal(ctx,x,100*scale,26*scale,(95+i%2*30)*scale,i%2?'#8beaff':'#b08bff');duDrawCrystal(ctx,x,podiumY-35*scale,28*scale,(80+i%2*35)*scale,i%2?'#76d7f4':'#c19aff');}
    for(let i=0;i<18;i++){ctx.fillStyle='rgba(202,250,255,.85)';duStarPath(ctx,((i*67+23)%360)*scale,(100+(i*53)%280)*scale,3.5*scale,1.3*scale);ctx.fill();}
  } else if(bg.id==='friendship_school'){
    duDrawCanterlotTower(ctx,cx-145*scale,podiumY-12*scale,62*scale,168*scale,'#d6b7e8','#f7c9df');duDrawCanterlotTower(ctx,cx+145*scale,podiumY-12*scale,62*scale,168*scale,'#b6d7ee','#f6d27b');
    ctx.fillStyle='#f8e7ff';ctx.strokeStyle='#9270b9';ctx.lineWidth=3*scale;ctx.beginPath();ctx.roundRect(cx-42*scale,podiumY-172*scale,84*scale,145*scale,10*scale);ctx.fill();ctx.stroke();
    ctx.fillStyle='#84c9e8';ctx.beginPath();ctx.moveTo(cx-54*scale,podiumY-167*scale);ctx.lineTo(cx,podiumY-210*scale);ctx.lineTo(cx+54*scale,podiumY-167*scale);ctx.closePath();ctx.fill();ctx.stroke();
    for(const side of [-1,1]){duFlower(ctx,cx+side*130*scale,podiumY-25*scale,13*scale,side<0?'#ff8eb7':'#ffe16a','#fff3c4');}
  }
  ctx.restore();

  // Пол и нарядный подиум (тянутся широко!).
  if (!sceneImage) {
    ctx.fillStyle = bg.floor;
    ctx.beginPath(); ctx.ellipse(cx, podiumY + 34 * scale, Math.max(viewW * 0.75, 280 * scale), 74 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(0, podiumY + 34 * scale, viewW, viewH);
  }

  ctx.fillStyle = bg.id === 'night' ? '#4d419c' : '#ffffff';
  ctx.strokeStyle = bg.floorEdge; ctx.lineWidth = 4.5 * scale;
  ctx.beginPath(); ctx.ellipse(cx, podiumY + 4 * scale, 114 * scale, 22 * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(95, 50, 125, 0.17)';
  ctx.beginPath(); ctx.ellipse(cx, podiumY + 2 * scale, 64 * scale, 10 * scale, 0, 0, Math.PI * 2); ctx.fill();
}

// ======================== ВОЛОСЫ (45 ФАСОНОВ + РАДУГА/ПОНИ!) ========================

function duPaintHairClipped(ctx, hc, elapsed = 0) {
  const g = ctx.createLinearGradient(180, 62, 180, 390);
  g.addColorStop(0, hc.fill);
  g.addColorStop(1, hc.shade || lerpColor(hc.fill, '#1c102b', 0.28));
  ctx.fillStyle = g;
  ctx.fillRect(60, 40, 240, 380);

  if (hc.special === 'rainbow' || hc.special === 'pastel_rb') {
    const pal = hc.special === 'rainbow' ? DU_RAINBOW : DU_PASTEL_RB;
    const sw = 136 / pal.length;
    for (let i = 0; i < pal.length; i++) {
      ctx.fillStyle = pal[i];
      ctx.fillRect(112 + i * sw, 40, sw + 1.2, 380);
    }
    ctx.fillStyle = pal[0]; ctx.fillRect(60, 40, 53, 380);
    ctx.fillStyle = pal[pal.length - 1]; ctx.fillRect(247, 40, 53, 380);
  } else if (hc.special === 'twilight') {
    ctx.fillStyle = '#7c3aed'; ctx.fillRect(184, 40, 14, 380);
    ctx.fillStyle = '#ff3fa4'; ctx.fillRect(196, 40, 10, 380);
    ctx.fillStyle = '#7c3aed'; ctx.fillRect(130, 120, 9, 260);
    ctx.fillStyle = '#ff3fa4'; ctx.fillRect(138, 120, 6, 260);
  } else if (hc.special === 'celestia') {
    const shift = Math.sin(elapsed * 1.8) * 0.05;
    const cg = ctx.createLinearGradient(100, 60, 260, 380);
    cg.addColorStop(0, '#ff99cc');
    cg.addColorStop(Math.max(0.2, Math.min(0.5, 0.36 + shift)), '#72efdd');
    cg.addColorStop(Math.max(0.55, Math.min(0.82, 0.68 + shift)), '#90e0ef');
    cg.addColorStop(1, '#c084fc');
    ctx.fillStyle = cg; ctx.fillRect(60, 40, 240, 380);
    // Переливчатые пряди: волосы мягко колышутся, как у принцессы Селестии.
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const px = 122 + i * 39, ph = elapsed * 2.7 + i * 1.35;
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.36)' : 'rgba(255,214,240,0.38)';
      ctx.lineWidth = i % 2 ? 8 : 10;
      ctx.beginPath();
      for (let y = 78; y <= 392; y += 14) {
        const k = Math.min(1, Math.max(0, (y - 70) / 130));
        const x = px + Math.sin(y * 0.034 + ph) * (3 + i * 1.7) * k;
        if (y === 78) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  } else if (hc.special === 'cadance') {
    const cg = ctx.createLinearGradient(110, 70, 250, 370);
    cg.addColorStop(0, '#9b5de5'); cg.addColorStop(0.48, '#ff7eb6'); cg.addColorStop(1, '#ffe066');
    ctx.fillStyle = cg; ctx.fillRect(60, 40, 240, 380);
  } else if (hc.special === 'sunset') {
    ctx.fillStyle = '#ff8c24'; ctx.fillRect(142, 40, 16, 380); ctx.fillRect(202, 40, 16, 380);
    ctx.fillStyle = '#ffe047'; ctx.fillRect(147, 40, 8, 380); ctx.fillRect(207, 40, 8, 380);
  } else if (hc.special === 'starlight') {
    ctx.fillStyle = '#5eead4'; ctx.fillRect(192, 40, 13, 380); ctx.fillRect(134, 130, 8, 250);
    ctx.fillStyle = '#e0aaff'; ctx.fillRect(204, 40, 8, 380);
  } else if (hc.special === 'trixie') {
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(142, 40, 20, 380); ctx.fillRect(196, 40, 22, 380);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(168, 40, 18, 380);
  } else if (hc.special === 'vinyl') {
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(136, 40, 18, 380); ctx.fillRect(188, 40, 20, 380);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(194, 40, 8, 380);
  } else if (hc.special === 'sweetie') {
    ctx.fillStyle = '#f9a8d4'; ctx.fillRect(144, 40, 22, 380); ctx.fillRect(198, 40, 24, 380);
  } else if (hc.special === 'lyra') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(166, 40, 20, 380);
    ctx.fillStyle = '#99f6e4'; ctx.fillRect(136, 120, 14, 260); ctx.fillRect(212, 120, 14, 260);
  } else if (hc.special === 'luna') {
    // Звёздное небо Луны: крупные яркие звёздочки с мягким сиянием.
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const sx = 102 + ((i * 47 + ((i * i * 13) % 31)) % 156);
      const sy = 78 + ((i * 61 + ((i * i * 7) % 23)) % 288);
      const pulse = 0.78 + 0.22 * Math.sin(elapsed * 3.4 + i * 1.7);
      const big = i % 4 === 0;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = i % 5 === 0 ? '#fff3a8' : (i % 3 === 0 ? '#a5f3ff' : '#ffffff');
      ctx.shadowColor = i % 5 === 0 ? '#ffe47a' : '#9be8ff';
      ctx.shadowBlur = big ? 10 : 5;
      duStarPath(ctx, sx, sy, big ? 7.2 : 4.8, big ? 2.2 : 1.7);
      ctx.fill();
      if (big) {
        ctx.globalAlpha = pulse * 0.85; ctx.fillStyle = '#ffffff';
        duStarPath(ctx, sx, sy, 3.4, 1.0); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Мягкие вертикальные линии прядей для объёма!
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
  for (let x = 118; x <= 242; x += 18) {
    ctx.beginPath(); ctx.moveTo(x, 86); ctx.quadraticCurveTo(x + (x < 180 ? -6 : 6), 220, x, 370); ctx.stroke();
  }
}

function duFillStrokeHair(ctx, trace, hc, elapsed) {
  ctx.save();
  if (hc.special === 'celestia') {
    // Лёгкое покачивание всей причёски, как у Селестии в мультике.
    const t = elapsed || 0;
    const sway = Math.sin(t * 2.2) * 0.03 + Math.sin(t * 3.7 + 0.9) * 0.012;
    ctx.translate(180, 96); ctx.rotate(sway); ctx.translate(-180, -96);
  }
  trace(); ctx.fillStyle = hc.fill; ctx.fill();
  ctx.save(); trace(); ctx.clip(); duPaintHairClipped(ctx, hc, elapsed); ctx.restore();
  ctx.strokeStyle = hc.stroke; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
  trace(); ctx.stroke();
  ctx.restore();
}

// ---- Канонические причёски пони из мультика ----
// Формы сверены с мультсериалом: прямые с ровной чёлкой у Искорки, облако кудрей
// у Пинки, короткие пёрышки у Радуги, один низкий хвост с красной резинкой
// у Эпплджек, тугие локоны-спиральки у Рарити, длинные волны с завитком на конце
// у Флаттершай, триколорные локоны Каденс, звёздные волосы Луны и другие.
// ---- Заполненные локоны и кудри (как в мультфильме «Эквестрия Гёрлс») ----
function duLockPaint(ctx, trace, hc) {
  ctx.save();
  trace(); ctx.fillStyle = hc.fill; ctx.fill();
  ctx.save(); trace(); ctx.clip(); duPaintHairClipped(ctx, hc, 0); ctx.restore();
  ctx.strokeStyle = hc.stroke; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  trace(); ctx.stroke();
  ctx.restore();
}

// Гладкая кривая по точкам (Catmull-Rom).
function duHairSmooth(ctx, pts) {
  const n = pts.length;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}

// Прядь-трубочка: толстая линия с контуром и заливкой. Годится для локонов и завитков.
function duHairTube(ctx, trace, hc, w, opts = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = hc.stroke; ctx.lineWidth = w + 2.6; trace(ctx); ctx.stroke();
  ctx.strokeStyle = hc.fill; ctx.lineWidth = w; trace(ctx); ctx.stroke();
  if (opts.hi) {
    ctx.save();
    ctx.strokeStyle = hc.hi || '#ffffff'; ctx.globalAlpha = 0.34; ctx.lineWidth = Math.max(1.4, w * 0.22);
    trace(ctx); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

// Спираль для завитка: от внешнего радиуса к центру.
function duHairSpiral(ctx, cx, cy, r, turns, a0, dir) {
  const r1 = r * 0.18;
  const steps = Math.max(14, Math.round(turns * 22));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = a0 + dir * t * turns * Math.PI * 2;
    const rr = r + (r1 - r) * Math.pow(t, 0.92);
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
}

// Завиток-спиралька с явным центром: прядь свёрнута в кольцо, витки разделяет контур.
function duSpiralCurl(ctx, cx, cy, r, dir, hc, turns = 1.35, a0 = -Math.PI / 2) {
  const spacing = (r * 0.82) / turns;
  const w = Math.max(3.6, spacing - 1.9);
  duHairTube(ctx, (c) => { c.beginPath(); duHairSpiral(c, cx, cy, r, turns, a0, dir); }, hc, w);
}

// Гладкая ломаная по опорным точкам (Catmull-Rom) — основа для ленты-пряди.
function duSmoothPts(pts, per = 6) {
  const n = pts.length;
  if (n < 3) return pts.map((p) => [p[0], p[1]]);
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}

// Прядь переменной толщины: лента вдоль середины, с контуром, заливкой и бликом.
// Толщина плавно растёт от корня и сходит на нет к кончику — как у настоящего локона.
function duRibbon(ctx, pts, w0, w1, hc, opts = {}) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [];
  const root = opts.root == null ? 0.14 : opts.root;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const t = i / (n - 1);
    let w = w0 + (w1 - w0) * Math.pow(t, 0.82);
    if (t < root) w *= 0.35 + 0.65 * (t / root);
    w *= 0.5;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    ctx.lineTo(R[n - 1][0], R[n - 1][1]);
    for (let i = n - 2; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  path(); ctx.fillStyle = hc.fill; ctx.fill();
  ctx.save(); path(); ctx.clip(); duPaintHairClipped(ctx, hc, 0); ctx.restore();
  ctx.strokeStyle = hc.stroke; ctx.lineWidth = 2.4; path(); ctx.stroke();
  if (opts.hi) {
    ctx.save(); ctx.strokeStyle = hc.hi || '#ffffff'; ctx.globalAlpha = 0.32;
    ctx.lineWidth = Math.max(1.5, w0 * 0.16); ctx.lineCap = 'round';
    const s = Math.round(n * 0.16), e = Math.round(n * 0.62);
    ctx.beginPath(); ctx.moveTo(pts[s][0], pts[s][1]);
    for (let i = s + 1; i < e; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

// Локон: прядь выходит из причёски, идёт вниз и у самого конца сама закручивается
// в спираль. curl = [cx, cy, r, dir, turns]; последняя точка пряди лежит на расстоянии r
// от центра, поэтому спираль продолжает прядь без стыка. Для пряди, идущей вниз:
// левый край (dir=-1) → центр справа, правый (dir=1) → центр слева.
function duHairCurl(ctx, pts, curl, hc, w0 = 14, w1 = 4) {
  const line = duSmoothPts(pts, 8);
  if (curl) {
    const r = curl[2], dir = curl[3], turns = (curl[4] == null ? 1.05 : curl[4]) * 0.72;
    const n = line.length;
    // Касательная пряди в конце: спираль продолжает прядь без угла.
    let tx = line[n - 1][0] - line[n - 2][0], ty = line[n - 1][1] - line[n - 2][1];
    const td = Math.hypot(tx, ty) || 1; tx /= td; ty /= td;
    const a0 = (dir > 0)
      ? Math.atan2(-tx, ty)   // касательная (+dir) = (-sin a0, cos a0)
      : Math.atan2(tx, -ty);  // касательная (-dir) = (sin a0, -cos a0)
    // Вход в локон делаем пологим: радиус начинается больше и плавно
    // уменьшается к кончику, чтобы не было острого угла и «макаронного» вида.
    const rStart = r * 1.7, rEnd = r * 0.38;
    const cx = line[n - 1][0] - rStart * Math.cos(a0);
    const cy = line[n - 1][1] - rStart * Math.sin(a0);
    const steps = Math.max(32, Math.round(turns * 44));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const a = a0 + dir * t * turns * Math.PI * 2;
      const rr = rStart + (rEnd - rStart) * Math.pow(t, 2.2);
      line.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  }
  duRibbon(ctx, line, w0, w1, hc, { hi: w0 >= 12 });
}

// Коса: переплетённые пряди, которые поочерёдно выходят слева и справа.
function duBraid(ctx, x, yTop, yBot, hc, dir = 1, w = 14) {
  const n = Math.max(2, Math.round((yBot - yTop) / 15));
  const step = (yBot - yTop) / n;
  for (let i = 0; i < n; i++) {
    const side = (i % 2 === 0 ? 1 : -1) * dir;
    const cx = x + side * w * 0.26;
    const cy = yTop + i * step + step * 0.55;
    duLockPaint(ctx, () => { ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.66, step * 0.72, side * 0.46, 0, Math.PI * 2); }, hc);
  }
}

// Пышное облако кудрей: сначала общий контур, потом заливка и завитки внутри.
function duCloudHair(ctx, pts, hc, swirls) {
  ctx.save();
  ctx.strokeStyle = hc.stroke; ctx.lineWidth = 5.6; ctx.lineJoin = 'round';
  for (const [cx, cy, r] of pts) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath();
  for (const [cx, cy, r] of pts) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
  ctx.fillStyle = hc.fill; ctx.fill();
  ctx.save(); ctx.clip(); duPaintHairClipped(ctx, hc, 0); ctx.restore();
  ctx.strokeStyle = hc.stroke; ctx.globalAlpha = 0.34; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [cx, cy, r, dir] of (swirls || [])) {
    ctx.beginPath(); duHairSpiral(ctx, cx, cy, r, 1.12, -Math.PI / 2, dir || 1); ctx.stroke();
  }
  ctx.restore();
}

const DU_CANON_BACK = new Set(['twilight','pinkie','dash','rarity','applejack','flutter','celestia','luna','cadance','sunset','trixie','starlight','vinyl','derpy','sweetie','scootaloo','applebloom','lyra','chrysalis','octavia']);
const DU_CANON_FRONT = new Set([...DU_CANON_BACK]);

function duDrawCanonHairBack(ctx, style, hc, elapsed) {
  const back = (fn) => duFillStrokeHair(ctx, () => { ctx.beginPath(); fn(); }, hc, elapsed);
  // Тонкие линии-прядки внутри волос: показывают отдельные волосы.
  const lines = (arr, alpha = 0.26, lw = 2) => {
    ctx.save(); ctx.strokeStyle = hc.stroke; ctx.globalAlpha = alpha; ctx.lineWidth = lw; ctx.lineCap = 'round';
    for (const pts of arr) { ctx.beginPath(); duHairSmooth(ctx, pts); ctx.stroke(); }
    ctx.restore();
  };
  if (style === 'twilight') {
    // Прямой каскад тяжёлых лент: слой тени, основа, розовая и фиолетовая пряди, линии-прядки.
    const shadeHc = { fill: hc.shade, stroke: hc.stroke, hi: hc.hi };
    const rose = { fill: '#ff4fa3', shade: '#d12a7c', stroke: '#8a1655', hi: '#ffd1e8' };
    const violet = { fill: '#8b5cf6', shade: '#5b21b6', stroke: '#3b1580', hi: '#e9d5ff' };
    const locks = [
      { pts: [[142,104],[122,142],[111,204],[108,264],[111,326],[114,354]], w0: 24, w1: 34 },
      { pts: [[158,98],[141,146],[135,206],[137,264],[139,326],[141,350]], w0: 26, w1: 32 },
      { pts: [[180,92],[176,148],[175,208],[177,266],[180,326],[180,356]], w0: 28, w1: 36 },
      { pts: [[202,98],[219,146],[225,206],[223,264],[221,326],[219,350]], w0: 26, w1: 32 },
      { pts: [[218,104],[238,142],[249,204],[252,264],[249,326],[246,354]], w0: 24, w1: 34 },
    ];
    // Тень под верхним слоем: та же форма, чуть шире и сдвинута вниз-наружу.
    for (const [i, lk] of locks.entries()) {
      const off = i < 2 ? -5 : i > 2 ? 5 : 0;
      duRibbon(ctx, duSmoothPts(lk.pts.map(([x, y]) => [x + off * 0.6, y + 10]), 6), lk.w0 + 5, lk.w1 + 6, shadeHc);
    }
    for (const lk of locks) duRibbon(ctx, duSmoothPts(lk.pts, 6), lk.w0, lk.w1, hc);
    // Розовая и фиолетовая пряди поверх основы.
    duRibbon(ctx, duSmoothPts([[192,96],[191,150],[190,212],[191,272],[193,322],[194,348]], 6), 9, 11, rose);
    duRibbon(ctx, duSmoothPts([[146,104],[132,160],[127,224],[128,282],[131,336],[133,354]], 6), 8, 10, violet);
    // Тонкие пряди внутри лент: показывают отдельные волосы.
    lines([[[120,150],[112,230],[114,300],[116,340]], [[150,150],[142,220],[144,300],[146,336]], [[176,150],[174,230],[176,300],[180,340]], [[210,150],[218,220],[216,300],[214,336]], [[240,150],[248,230],[246,300],[244,340]]], 0.3, 2);
    return;
  }
  if (style === 'pinkie') {
    // Пышное облако кудрей: поуже и короче (низ на y≈300), без крупных кругов-заполнителей,
    // а внизу и по бокам — отдельные читаемые спиральные локоны.
    const puffs = [
      [146,102,25],[180,94,29],[214,102,25],
      [120,128,27],[240,128,27],
      [106,162,28],[254,162,28],
      [102,199,28],[258,199,28],
      [104,236,28],[256,236,28],
      [116,264,26],[244,264,26],
      [142,278,24],[180,282,25],[218,278,24],
      // Внутренние круги меньшего радиуса: закрывают просветы, но не дают сплошного блока.
      [132,158,32],[228,158,32],
      [138,200,36],[222,200,36],
      [148,242,34],[212,242,34],
      [180,146,38],[180,202,40],[180,250,34],
    ];
    // Кудряшка на макушке.
    duHairCurl(ctx, [[172,102],[160,86],[164,72],[178,66]], [190, 66, 13, 1, 1.0], hc, 11, 4);
    duCloudHair(ctx, puffs, hc, [
      [122,140,17,-1],[238,140,17,1],[112,214,16,-1],[248,214,16,1],
    ]);
    // Спиральные локоны по бокам и внизу облака.
    duSpiralCurl(ctx, 104, 250, 16, -1, hc, 1.3);
    duSpiralCurl(ctx, 256, 250, 16, 1, hc, 1.3);
    duSpiralCurl(ctx, 124, 286, 16, 1, hc, 1.3);
    duSpiralCurl(ctx, 236, 286, 16, -1, hc, 1.3);
    duSpiralCurl(ctx, 180, 292, 17, -1, hc, 1.3);
    return;
  }
  if (style === 'dash') {
    // Короткие слоистые пряди до лопаток с острыми кончиками и два вихра на макушке.
    back(() => {
      ctx.moveTo(126,130);
      ctx.lineTo(100,150); ctx.lineTo(120,166); ctx.lineTo(94,190); ctx.lineTo(116,202);
      ctx.lineTo(98,230); ctx.lineTo(124,226); ctx.lineTo(112,258); ctx.lineTo(140,242);
      ctx.lineTo(136,270); ctx.lineTo(160,248); ctx.lineTo(180,276); ctx.lineTo(200,248);
      ctx.lineTo(224,270); ctx.lineTo(220,242); ctx.lineTo(248,258); ctx.lineTo(236,226);
      ctx.lineTo(262,230); ctx.lineTo(244,202); ctx.lineTo(266,190); ctx.lineTo(240,166);
      ctx.lineTo(260,150); ctx.lineTo(234,130); ctx.closePath();
      ctx.moveTo(172,90); ctx.quadraticCurveTo(170,78,162,68); ctx.lineTo(174,78); ctx.lineTo(178,88); ctx.closePath();
      ctx.moveTo(190,88); ctx.quadraticCurveTo(194,74,206,66); ctx.lineTo(200,78); ctx.lineTo(196,88); ctx.closePath();
    });
    lines([[[128,150],[120,190],[126,232]], [[232,150],[240,190],[234,232]], [[152,160],[150,196],[154,232]], [[208,160],[210,196],[206,232]]], 0.26);
    return;
  }
  if (style === 'rarity') {
    // Локоны рисуем сначала, чтобы их корни ушли под шапку волос.
    duHairCurl(ctx, [[104,220],[90,262],[84,294],[92,310]], [114, 310, 24, -1, 1.15], hc, 17, 4.5);
    duHairCurl(ctx, [[256,220],[270,262],[276,294],[268,310]], [246, 310, 24, 1, 1.15], hc, 17, 4.5);
    duHairCurl(ctx, [[178,268],[173,302],[173,328],[176,346]], [194, 346, 20, -1, 1.1], hc, 16, 4.5);
    // Пышная шапка, волны по бокам.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(96,168,112,206,94,254);
      ctx.bezierCurveTo(86,288,102,312,126,304);
      ctx.quadraticCurveTo(180,326,234,304);
      ctx.bezierCurveTo(258,312,274,288,266,254);
      ctx.bezierCurveTo(248,206,264,168,238,130);
      ctx.closePath();
    });
    lines([[[120,160],[104,210],[112,262]], [[240,160],[256,210],[248,262]], [[150,150],[140,208],[148,262]], [[210,150],[220,208],[212,262]]], 0.26);
    return;
  }
  if (style === 'applejack') {
    // Гладко зачёсанные назад волосы и один низкий хвост с красной резинкой.
    back(() => {
      ctx.moveTo(124,150); ctx.bezierCurveTo(118,102,146,84,180,84); ctx.bezierCurveTo(214,84,242,102,236,150);
      ctx.bezierCurveTo(238,176,232,194,222,204); ctx.lineTo(138,204); ctx.bezierCurveTo(128,194,122,176,124,150);
      ctx.closePath();
      ctx.moveTo(206,186);
      ctx.bezierCurveTo(244,190,268,232,266,286);
      ctx.bezierCurveTo(264,336,258,364,236,384);
      ctx.bezierCurveTo(226,392,214,388,212,378);
      ctx.bezierCurveTo(228,356,234,318,230,272);
      ctx.bezierCurveTo(226,232,218,208,196,200);
      ctx.closePath();
    });
    lines([[[236,220],[250,270],[248,320],[236,364]], [[222,222],[234,270],[234,318],[224,358]]], 0.28);
    ctx.save(); ctx.translate(226, 200); ctx.rotate(-0.55);
    ctx.fillStyle = '#ed4043'; ctx.strokeStyle = duOutline('#ed4043', 0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-11, -5.5, 22, 11, 5); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }
  if (style === 'flutter') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[110,336],[98,374],[94,396],[100,404]], [119, 404, 22, -1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[250,336],[262,374],[266,396],[260,404]], [241, 404, 22, 1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[180,352],[175,386],[175,404],[180,414]], [198, 414, 20, -1, 1.1], hc, 16, 4.5);
    // Очень длинные мягкие волосы до бёдер.
    back(() => {
      ctx.moveTo(120,130);
      ctx.bezierCurveTo(96,186,116,240,100,300);
      ctx.bezierCurveTo(88,348,100,388,124,402);
      ctx.quadraticCurveTo(180,420,236,402);
      ctx.bezierCurveTo(260,388,272,348,260,300);
      ctx.bezierCurveTo(244,240,264,186,240,130);
      ctx.closePath();
    });
    lines([[[116,170],[106,240],[112,320],[120,384]], [[244,170],[254,240],[248,320],[240,384]], [[146,160],[142,250],[150,340],[154,394]], [[214,160],[218,250],[210,340],[206,394]]], 0.24);
    return;
  }
  if (style === 'celestia') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[92,344],[78,382],[80,396],[86,404]], [105, 404, 22, -1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[268,344],[282,382],[280,396],[274,404]], [255, 404, 22, 1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[148,364],[136,398],[136,412],[142,420]], [124, 420, 20, 1, 1.1], hc, 15, 4.5);
    // Очень длинные струящиеся волны.
    back(() => {
      ctx.moveTo(118,128);
      ctx.bezierCurveTo(86,174,110,226,92,280);
      ctx.bezierCurveTo(76,326,96,362,86,396);
      ctx.quadraticCurveTo(120,414,154,400);
      ctx.quadraticCurveTo(180,412,206,400);
      ctx.quadraticCurveTo(240,414,274,396);
      ctx.bezierCurveTo(264,362,284,326,268,280);
      ctx.bezierCurveTo(250,226,274,174,242,128);
      ctx.closePath();
    });
    lines([[[112,180],[98,240],[104,310],[94,376]], [[248,180],[262,240],[256,310],[266,376]], [[144,160],[136,240],[146,320],[136,388]], [[216,160],[224,240],[214,320],[224,388]]], 0.24);
    return;
  }
  if (style === 'luna') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[116,336],[108,366],[110,384],[114,394]], [130, 394, 18, -1, 1.08], hc, 15, 4.5);
    duHairCurl(ctx, [[244,336],[252,366],[250,384],[246,394]], [230, 394, 18, 1, 1.08], hc, 15, 4.5);
    // Длинные тёмные волосы с мягкими волнами до середины спины.
    back(() => {
      ctx.moveTo(120,130);
      ctx.bezierCurveTo(100,180,114,230,102,290);
      ctx.bezierCurveTo(94,340,106,376,118,390);
      ctx.bezierCurveTo(132,402,148,404,160,394);
      ctx.quadraticCurveTo(180,404,200,394);
      ctx.bezierCurveTo(212,404,228,402,242,390);
      ctx.bezierCurveTo(254,376,266,340,258,290);
      ctx.bezierCurveTo(246,230,260,180,240,130);
      ctx.closePath();
    });
    lines([[[118,170],[108,240],[116,310],[124,376]], [[242,170],[252,240],[244,310],[236,376]], [[150,150],[142,250],[150,340],[158,380]], [[210,150],[218,250],[210,340],[202,380]]], 0.22);
    return;
  }
  if (style === 'cadance') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[106,292],[92,326],[94,348],[102,358]], [120, 358, 20, -1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[254,292],[268,326],[266,348],[258,358]], [240, 358, 20, 1, 1.12], hc, 16, 4.5);
    // Длинные мягкие волны до середины спины.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(96,176,116,222,100,268);
      ctx.bezierCurveTo(88,308,104,342,122,352);
      ctx.quadraticCurveTo(180,370,238,352);
      ctx.bezierCurveTo(256,342,272,308,260,268);
      ctx.bezierCurveTo(244,222,264,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[124,340]], [[244,170],[256,230],[248,300],[236,340]], [[146,160],[140,240],[148,320],[158,348]], [[214,160],[220,240],[212,320],[202,348]]], 0.26);
    return;
  }
  if (style === 'sunset') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[108,248],[94,282],[96,302],[104,312]], [122, 312, 20, -1, 1.12], hc, 16, 4.5);
    duHairCurl(ctx, [[252,248],[266,282],[264,302],[256,312]], [238, 312, 20, 1, 1.12], hc, 16, 4.5);
    // Пышные волны до лопаток.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(94,176,114,222,96,268);
      ctx.bezierCurveTo(84,304,108,320,132,310);
      ctx.quadraticCurveTo(180,326,228,310);
      ctx.bezierCurveTo(252,320,276,304,264,268);
      ctx.bezierCurveTo(246,222,266,176,238,130);
      ctx.closePath();
    });
    lines([[[114,170],[102,220],[108,270],[120,298]], [[246,170],[258,220],[252,270],[240,298]], [[148,160],[140,220],[146,270],[160,306]], [[212,160],[220,220],[214,270],[200,306]]], 0.26);
    return;
  }
  if (style === 'trixie') {
    // Длинные волнистые волосы с объёмом и кончиками, загнутыми наружу.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(98,176,114,222,98,266);
      ctx.bezierCurveTo(84,306,102,344,126,356);
      ctx.quadraticCurveTo(150,372,180,360);
      ctx.quadraticCurveTo(210,372,234,356);
      ctx.bezierCurveTo(258,344,276,306,262,266);
      ctx.bezierCurveTo(246,222,262,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[126,352]], [[244,170],[256,230],[248,300],[234,352]], [[148,160],[142,240],[150,320],[160,356]], [[212,160],[218,240],[210,320],[200,356]]], 0.26);
    return;
  }
  if (style === 'starlight') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[122,342],[110,372],[112,388],[118,396]], [133, 396, 18, -1, 1.08], hc, 15, 4.5);
    duHairCurl(ctx, [[238,342],[250,372],[248,388],[242,396]], [227, 396, 18, 1, 1.08], hc, 15, 4.5);
    // Очень длинные гладкие волосы.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(104,180,112,260,104,330);
      ctx.bezierCurveTo(102,364,112,384,128,390);
      ctx.quadraticCurveTo(180,402,232,390);
      ctx.bezierCurveTo(248,384,258,364,256,330);
      ctx.bezierCurveTo(248,260,256,180,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[112,250],[116,330],[124,378]], [[240,170],[248,250],[244,330],[236,378]], [[152,150],[144,250],[150,340],[156,382]], [[208,150],[216,250],[210,340],[204,382]]], 0.26);
    return;
  }
  if (style === 'vinyl') {
    // Короткие взъерошенные волосы до плеч с острыми прядями наружу.
    back(() => {
      ctx.moveTo(124,130);
      ctx.lineTo(100,140); ctx.lineTo(118,160); ctx.lineTo(98,182); ctx.lineTo(118,196);
      ctx.lineTo(102,218); ctx.lineTo(128,216); ctx.lineTo(118,240); ctx.lineTo(146,228);
      ctx.lineTo(180,214); ctx.lineTo(214,228); ctx.lineTo(242,240); ctx.lineTo(232,216);
      ctx.lineTo(258,218); ctx.lineTo(242,196); ctx.lineTo(262,182); ctx.lineTo(242,160);
      ctx.lineTo(260,140); ctx.lineTo(236,130); ctx.closePath();
    });
    lines([[[130,150],[120,184],[128,214]], [[230,150],[240,184],[232,214]]], 0.26);
    return;
  }
  if (style === 'derpy') {
    // Небрежные волосы до плеч, концы торчат в разные стороны.
    back(() => {
      ctx.moveTo(124,130);
      ctx.bezierCurveTo(106,164,110,196,96,222);
      ctx.quadraticCurveTo(112,238,132,232);
      ctx.quadraticCurveTo(142,250,162,236);
      ctx.quadraticCurveTo(180,252,198,236);
      ctx.quadraticCurveTo(218,250,228,232);
      ctx.quadraticCurveTo(248,238,264,222);
      ctx.bezierCurveTo(250,196,254,164,236,130);
      ctx.closePath();
    });
    lines([[[126,160],[112,196],[112,222]], [[234,160],[248,196],[248,222]], [[152,150],[148,196],[156,230]], [[208,150],[212,196],[204,230]]], 0.26);
    return;
  }
  if (style === 'sweetie') {
    // Локоны рисуем сначала, чтобы их корни ушли под каре.
    duHairCurl(ctx, [[124,168],[108,186],[106,198],[110,206]], [123, 206, 15, -1, 1.08], hc, 14, 4.5);
    duHairCurl(ctx, [[236,168],[252,186],[254,198],[250,206]], [237, 206, 15, 1, 1.08], hc, 14, 4.5);
    // Пышное каре до подбородка, концы мягко загибаются внутрь.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(102,158,104,188,116,202);
      ctx.quadraticCurveTo(134,214,154,204);
      ctx.quadraticCurveTo(168,212,180,206);
      ctx.quadraticCurveTo(192,212,206,204);
      ctx.quadraticCurveTo(226,214,244,202);
      ctx.bezierCurveTo(256,188,258,158,238,130);
      ctx.closePath();
    });
    return;
  }
  if (style === 'scootaloo') {
    // Короткая дерзкая стрижка до подбородка с торчащими прядями.
    back(() => {
      ctx.moveTo(124,130);
      ctx.bezierCurveTo(106,152,104,180,108,196);
      ctx.lineTo(96,206); ctx.lineTo(118,212);
      ctx.lineTo(112,228); ctx.lineTo(138,220); ctx.lineTo(150,232); ctx.lineTo(168,218);
      ctx.lineTo(180,230); ctx.lineTo(192,218); ctx.lineTo(210,232); ctx.lineTo(222,220);
      ctx.lineTo(248,228); ctx.lineTo(242,212); ctx.lineTo(264,206); ctx.lineTo(252,196);
      ctx.bezierCurveTo(256,180,254,152,236,130);
      ctx.closePath();
    });
    return;
  }
  if (style === 'applebloom') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[118,262],[108,294],[110,310],[114,318]], [130, 318, 18, -1, 1.08], hc, 15, 4.5);
    duHairCurl(ctx, [[242,262],[252,294],[250,310],[246,318]], [230, 318, 18, 1, 1.08], hc, 15, 4.5);
    // Волосы до середины спины с загнутыми концами.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(102,172,110,232,104,280);
      ctx.quadraticCurveTo(140,318,180,314);
      ctx.quadraticCurveTo(220,318,256,280);
      ctx.bezierCurveTo(250,232,258,172,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[110,230],[114,282]], [[240,170],[250,230],[246,282]], [[150,160],[144,240],[150,290],[162,310]], [[210,160],[216,240],[210,290],[198,310]]], 0.26);
    duBow(ctx, 180, 78, 30, '#ff4fa3', '#ffd1e8');
    return;
  }
  if (style === 'lyra') {
    // Локоны рисуем сначала, чтобы их корни ушли под массу волос.
    duHairCurl(ctx, [[122,298],[106,332],[108,344],[116,352]], [132, 352, 18, -1, 1.08], hc, 15, 4.5);
    duHairCurl(ctx, [[238,298],[254,332],[252,344],[244,352]], [228, 352, 18, 1, 1.08], hc, 15, 4.5);
    // Длинные мягкие волосы до середины спины.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(98,176,112,222,98,268);
      ctx.bezierCurveTo(86,306,104,336,124,346);
      ctx.quadraticCurveTo(180,364,236,346);
      ctx.bezierCurveTo(256,336,274,306,262,268);
      ctx.bezierCurveTo(248,222,262,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[122,338]], [[244,170],[256,230],[248,300],[238,338]], [[148,160],[142,240],[150,320],[160,346]], [[212,160],[220,240],[210,320],[200,346]]], 0.26);
    return;
  }
  if (style === 'chrysalis') {
    // Длинные рваные пряди с острыми концами, как у королевы чейнджлингов.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(96,186,108,238,98,286);
      ctx.lineTo(84,356); ctx.lineTo(110,330); ctx.lineTo(102,396); ctx.lineTo(134,342);
      ctx.lineTo(140,392); ctx.lineTo(160,344); ctx.lineTo(176,400); ctx.lineTo(194,344);
      ctx.lineTo(214,392); ctx.lineTo(224,342); ctx.lineTo(256,396); ctx.lineTo(250,330);
      ctx.lineTo(276,356); ctx.lineTo(264,286);
      ctx.bezierCurveTo(252,238,264,186,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[110,240],[116,300],[112,340]], [[240,170],[250,240],[244,300],[248,340]], [[150,160],[146,240],[154,300],[156,340]], [[210,160],[214,240],[206,300],[204,340]]], 0.26);
    return;
  }
  if (style === 'octavia') {
    // Очень длинные гладкие тёмные волосы, концы плавно загибаются внутрь.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(106,200,110,300,114,380);
      ctx.bezierCurveTo(118,408,138,420,154,412);
      ctx.quadraticCurveTo(180,424,206,412);
      ctx.bezierCurveTo(222,420,242,408,246,380);
      ctx.bezierCurveTo(250,300,254,200,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[112,260],[118,350],[126,396]], [[240,170],[248,260],[242,350],[234,396]], [[152,150],[146,260],[150,360],[160,406]], [[208,150],[214,260],[210,360],[200,406]]], 0.24);
    return;
  }
}

function duDrawCanonHairFront(ctx, style, hc, elapsed) {
  const front = (fn) => duFillStrokeHair(ctx, () => { ctx.beginPath(); fn(); }, hc, elapsed);
  const sideEnds = { dash: 178, vinyl: 172, derpy: 184, sweetie: 196, scootaloo: 196, applebloom: 190, pinkie: 190, lyra: 230, applejack: 190, twilight: 244, rarity: 232, flutter: 232, celestia: 250, luna: 232, cadance: 232, sunset: 226, trixie: 224, starlight: 234, chrysalis: 200, octavia: 226 };
  const sideEnd = sideEnds[style] || 198;
  const head = () => {
    ctx.moveTo(126,154);
    ctx.bezierCurveTo(120,102,148,86,180,86);
    ctx.bezierCurveTo(212,86,240,102,234,154);
    ctx.quadraticCurveTo(234,sideEnd-12,222,sideEnd);
    ctx.quadraticCurveTo(222,166,218,142);
  };
  const closeSide = () => {
    ctx.quadraticCurveTo(138,166,138,sideEnd);
    ctx.quadraticCurveTo(126,sideEnd-12,126,154);
    ctx.closePath();
  };
  if (style === 'twilight') {
    // Ровная прямая чёлка с выемкой посередине: край выше глаз (y≈131).
    const rose = { fill: '#ff4fa3', shade: '#d12a7c', stroke: '#8a1655', hi: '#ffd1e8' };
    const violet = { fill: '#8b5cf6', shade: '#5b21b6', stroke: '#3b1580', hi: '#e9d5ff' };
    front(() => {
      head();
      ctx.lineTo(214,131);
      ctx.quadraticCurveTo(200,134,188,131);
      ctx.lineTo(184,121); ctx.lineTo(180,130); ctx.lineTo(176,121); ctx.lineTo(172,131);
      ctx.quadraticCurveTo(160,134,146,131);
      closeSide();
    });
    // Тонкие линии-прядки на чёлке: показывают отдельные прямые волосы.
    ctx.save(); ctx.strokeStyle = hc.stroke; ctx.globalAlpha = 0.3; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const [x0, x1] of [[158,152],[172,168],[188,190],[202,204]]) {
      ctx.beginPath(); ctx.moveTo(x0, 96); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.6, 112, x1, 126); ctx.stroke();
    }
    ctx.restore();
    // Цветные пряди чёлки: розовая и фиолетовая, кончики выше глаз.
    duRibbon(ctx, duSmoothPts([[190,88],[191,102],[192,116],[193,128]], 6), 10, 10, rose);
    duRibbon(ctx, duSmoothPts([[166,88],[158,102],[151,116],[147,128]], 6), 9, 9, violet);
  } else if (style === 'pinkie') {
    // Пышная завитая чёлка из трёх кудряшек, глаза открыты.
    front(() => {
      head();
      ctx.quadraticCurveTo(216,118,202,112);
      ctx.quadraticCurveTo(194,128,182,118);
      ctx.quadraticCurveTo(172,132,160,124);
      ctx.quadraticCurveTo(150,136,142,142);
      closeSide();
    });
    // Локоны у висков: фиксированные центры, вне прямоугольника глаз.
    duSpiralCurl(ctx, 132, 130, 10, -1, hc, 1.25);
    duSpiralCurl(ctx, 228, 130, 10, 1, hc, 1.25);
  } else if (style === 'dash') {
    // Короткая косая чёлка острыми прядями набок.
    front(() => {
      head();
      ctx.lineTo(208,128); ctx.lineTo(196,112); ctx.lineTo(180,142);
      ctx.lineTo(166,116); ctx.lineTo(152,142); ctx.lineTo(142,122);
      ctx.quadraticCurveTo(138,136,138,142);
      closeSide();
    });
  } else if (style === 'rarity') {
    // Локоны перед плечами рисуем сначала, чтобы корни ушли под волосы.
    duHairCurl(ctx, [[131,158],[124,184],[122,208],[126,226]], [111, 226, 17, 1, 1.08], hc, 13, 4.5);
    duHairCurl(ctx, [[229,158],[236,184],[238,208],[234,226]], [249, 226, 17, -1, 1.08], hc, 13, 4.5);
    // Большая волна-чёлка набок.
    front(() => {
      head();
      ctx.bezierCurveTo(222,114,202,100,182,106);
      ctx.bezierCurveTo(160,112,144,128,138,148);
      closeSide();
    });
  } else if (style === 'applejack') {
    // Волосы зачёсаны назад, лоб открыт, у виска короткая прядка.
    front(() => {
      head();
      ctx.bezierCurveTo(216,112,196,102,172,108);
      ctx.bezierCurveTo(156,112,144,126,140,144);
      closeSide();
    });
    duHairTube(ctx, (c) => { c.beginPath(); duHairSmooth(c, [[144,134],[136,140],[130,152]]); }, hc, 7);
  } else if (style === 'flutter') {
    // Длинная косая чёлка закрывает левый глаз и лежит на щеке.
    front(() => {
      head();
      ctx.bezierCurveTo(220,120,210,124,202,130);
      ctx.bezierCurveTo(188,140,168,148,158,170);
      ctx.bezierCurveTo(150,170,144,160,142,146);
      ctx.quadraticCurveTo(140,144,138,143);
      closeSide();
    });
  } else if (style === 'cadance') {
    // Мягкая чёлка набок, лоб приоткрыт.
    front(() => {
      head();
      ctx.bezierCurveTo(218,114,200,102,178,108);
      ctx.bezierCurveTo(160,114,146,128,140,146);
      closeSide();
    });
  } else if (style === 'celestia') {
    // Локон у виска рисуем сначала, чтобы его корень ушёл под волосы.
    duHairCurl(ctx, [[222,112],[230,120],[232,132]], [223, 132, 11, 1, 1.0], hc, 10, 3.8);
    // Волосы плавно зачёсаны назад с объёмом на макушке, лоб открыт.
    front(() => {
      head();
      ctx.bezierCurveTo(216,108,194,96,168,102);
      ctx.bezierCurveTo(150,108,138,124,136,142);
      closeSide();
    });
  } else if (style === 'luna') {
    // Косой пробор и волна-чёлка через лоб.
    front(() => {
      head();
      ctx.bezierCurveTo(222,116,206,100,186,104);
      ctx.bezierCurveTo(166,108,148,124,140,146);
      closeSide();
    });
  } else if (style === 'vinyl') {
    // Длинная острая чёлка набок, крупные пряди-шипы.
    front(() => {
      ctx.moveTo(126,154); ctx.bezierCurveTo(120,102,148,86,180,86); ctx.bezierCurveTo(212,86,240,102,234,154);
      ctx.quadraticCurveTo(234,158,224,170); ctx.quadraticCurveTo(224,160,218,138);
      ctx.lineTo(208,120); ctx.lineTo(198,144); ctx.lineTo(182,112); ctx.lineTo(166,144);
      ctx.lineTo(150,116); ctx.lineTo(140,146);
      ctx.quadraticCurveTo(138,160,138,186); ctx.quadraticCurveTo(126,174,126,154);
      ctx.closePath();
    });
  } else if (style === 'derpy') {
    // Растрёпанная косая чёлка и маленький вихор на макушке.
    front(() => {
      head();
      ctx.lineTo(212,122); ctx.lineTo(200,142); ctx.lineTo(186,118); ctx.lineTo(172,142); ctx.lineTo(156,120); ctx.lineTo(142,144);
      closeSide();
    });
    duHairTube(ctx, (c) => { c.beginPath(); duHairSmooth(c, [[196,90],[204,78],[214,76]]); }, hc, 6);
  } else if (style === 'sweetie') {
    // Локоны у щёк рисуем сначала, чтобы корни ушли под волосы.
    duHairCurl(ctx, [[136,166],[126,180],[122,194]], [111, 194, 13, 1, 1.05], hc, 12, 4);
    duHairCurl(ctx, [[224,166],[234,180],[238,194]], [249, 194, 13, -1, 1.05], hc, 12, 4);
    // Кудрявая чёлка, розовый ободок.
    front(() => {
      head();
      ctx.quadraticCurveTo(214,118,200,112);
      ctx.quadraticCurveTo(190,128,178,118);
      ctx.quadraticCurveTo(166,130,154,122);
      ctx.quadraticCurveTo(146,134,138,144);
      closeSide();
    });
    ctx.save();
    ctx.strokeStyle = duOutline('#e3558f', 0.4); ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(180, 148, 55, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = '#e3558f'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(180, 148, 55, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.restore();
  } else if (style === 'scootaloo') {
    // Короткая чёлка острыми прядями.
    front(() => {
      head();
      ctx.lineTo(212,124); ctx.lineTo(200,144); ctx.lineTo(186,118); ctx.lineTo(174,146); ctx.lineTo(158,122); ctx.lineTo(144,146);
      closeSide();
    });
  } else if (style === 'applebloom') {
    // Чёлка набок, лоб приоткрыт.
    front(() => {
      head();
      ctx.bezierCurveTo(218,114,196,102,172,108);
      ctx.bezierCurveTo(154,114,144,128,140,146);
      closeSide();
    });
  } else if (style === 'lyra') {
    // Косая чёлка набок.
    front(() => {
      head();
      ctx.bezierCurveTo(220,116,198,104,174,112);
      ctx.bezierCurveTo(156,118,144,132,140,148);
      closeSide();
    });
  } else if (style === 'chrysalis') {
    // Рваная чёлка острыми зубцами.
    front(() => {
      head();
      ctx.lineTo(210,118); ctx.lineTo(200,142); ctx.lineTo(186,110); ctx.lineTo(174,148); ctx.lineTo(158,114); ctx.lineTo(146,142); ctx.lineTo(138,122);
      closeSide();
    });
  } else if (style === 'octavia') {
    // Пробор сбоку и длинная косая чёлка.
    front(() => {
      head();
      ctx.bezierCurveTo(218,112,200,100,178,106);
      ctx.bezierCurveTo(158,112,144,128,140,148);
      closeSide();
    });
  } else if (style === 'trixie') {
    // Лоб открыт, волна зачёсана вверх и назад.
    front(() => {
      head();
      ctx.bezierCurveTo(222,104,196,90,166,98);
      ctx.bezierCurveTo(148,104,136,124,136,144);
      closeSide();
    });
    duHairTube(ctx, (c) => { c.beginPath(); duHairSmooth(c, [[152,98],[176,90],[200,96],[214,108]]); }, hc, 9, { hi: true });
  } else if (style === 'sunset') {
    // Крупная волна-чёлка через весь лоб к виску.
    front(() => {
      head();
      ctx.bezierCurveTo(224,118,208,100,186,104);
      ctx.bezierCurveTo(162,108,144,126,138,148);
      closeSide();
    });
  } else if (style === 'starlight') {
    // Плавная косая чёлка, лоб приоткрыт.
    front(() => {
      head();
      ctx.bezierCurveTo(216,112,196,100,172,106);
      ctx.bezierCurveTo(154,112,142,128,138,146);
      closeSide();
    });
  } else {
    front(() => {
      head();
      ctx.bezierCurveTo(222,114,196,106,170,118);
      ctx.bezierCurveTo(154,126,146,136,142,146);
      closeSide();
    });
  }
  // Двойной блик на волосах.
  ctx.save();
  ctx.strokeStyle = hc.hi || '#ffffff'; ctx.lineCap = 'round';
  ctx.lineWidth = 4.5; ctx.globalAlpha = 0.72;
  ctx.beginPath(); ctx.arc(180, 134, 34, -2.32, -1.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(180, 134, 34, -1.48, -0.92); ctx.stroke();
  ctx.lineWidth = 2.4; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(180, 134, 28, -2.18, -1.92); ctx.stroke();
  ctx.restore();
}

function duDrawHairBack(ctx, style, hc, elapsed = 0) {
  const requestedStyle = style;
  if (DU_CANON_BACK.has(style)) { duDrawCanonHairBack(ctx, style, hc, elapsed); return; }
  if (style === 'curls') { duDrawCanonHairBack(ctx, 'pinkie', hc, elapsed); return; }
  const silhouette = { twilight:'bob', celestia:'princess', luna:'waves', cadance:'drills', flutter:'waves', starlight_curl:'rarity', derpy:'bob', sweetie:'twobuns', scootaloo:'dash', applebloom:'lowpony', lyra:'sidebraid', chrysalis:'long', octavia:'bun', pinkie_twin:'twintail', dash_pony:'pony', tw_pony:'pony', rapunzel:'princess', hime:'long', spacebraid:'braids', wolf:'dash', hw_witch:'waves', hw_bat:'twintail', hw_zombie:'curls', hw_vampire:'side', hw_mummy:'braids', hw_pumpkin:'pinkie' };
  style = silhouette[requestedStyle] || style;
  if (style === 'pixie') return;
  // Силуэты фирменных грив: две низкие косички Эпплджек и мягкие длинные волны.
  if (style === 'applejack') {
    duDrawHairBack(ctx, 'twintail', hc, elapsed);
    duFillStrokeHair(ctx, () => { ctx.beginPath(); ctx.moveTo(124,138); ctx.quadraticCurveTo(130,86,180,88); ctx.quadraticCurveTo(230,86,236,138); ctx.lineTo(226,158); ctx.quadraticCurveTo(210,142,196,145); ctx.quadraticCurveTo(180,126,164,145); ctx.quadraticCurveTo(145,140,132,160); ctx.closePath(); }, hc, elapsed);
    duBow(ctx, 103, 156, 8, '#e63946', '#ffe066'); duBow(ctx, 257, 156, 8, '#e63946', '#ffe066'); return;
  }

  // Для пышных кудрей Пинки и афро сначала рисуем единый внешний контур (без внутренних линий!).
  if (style === 'pinkie' || style === 'curls') {
    const pts = style === 'pinkie'
      ? [[114, 134, 29], [96, 178, 34], [98, 228, 34], [116, 274, 32], [150, 298, 32], [180, 306, 34], [210, 298, 32], [244, 274, 32], [262, 228, 34], [264, 178, 34], [246, 134, 29], [134, 98, 26], [226, 98, 26], [180, 198, 72]]
      : [[118, 140, 28], [104, 182, 30], [112, 228, 29], [138, 262, 28], [180, 272, 32], [222, 262, 28], [248, 228, 29], [256, 182, 30], [242, 140, 28], [142, 102, 26], [180, 92, 28], [218, 102, 26], [180, 188, 66]];
    ctx.save();
    ctx.strokeStyle = hc.stroke; ctx.lineWidth = 5.4;
    for (const [cx, cy, r] of pts) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath();
    for (const [cx, cy, r] of pts) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
    ctx.clip();
    duPaintHairClipped(ctx, hc, elapsed);
    // Несколько мягких внутренних дуг-завитков!
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2.4;
    for (const [cx, cy, r] of pts.slice(0, 10)) {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.56, -2.4, -0.8); ctx.stroke();
    }
    ctx.restore();
    return;
  }
  duFillStrokeHair(ctx, () => {
    ctx.beginPath();
    if (style === 'long' || style === 'halfbun' || style === 'halfup') {
      ctx.moveTo(124, 134); ctx.bezierCurveTo(106, 218, 110, 308, 124, 356);
      ctx.quadraticCurveTo(180, 374, 236, 356); ctx.bezierCurveTo(250, 308, 254, 218, 236, 134);
      ctx.closePath();
      if (style === 'halfbun') {
        ctx.moveTo(164, 98); ctx.arc(146, 98, 19, 0, Math.PI * 2);
        ctx.moveTo(233, 98); ctx.arc(214, 98, 19, 0, Math.PI * 2);
      }
    } else if (style === 'princess') {
      ctx.moveTo(120, 132);
      ctx.bezierCurveTo(88, 210, 112, 286, 96, 372);
      ctx.quadraticCurveTo(138, 412, 180, 396);
      ctx.quadraticCurveTo(222, 412, 264, 372);
      ctx.bezierCurveTo(248, 286, 272, 210, 240, 132);
      ctx.closePath();
    } else if (style === 'waves') {
      ctx.moveTo(122, 134);
      ctx.bezierCurveTo(96, 192, 122, 242, 102, 298);
      ctx.bezierCurveTo(94, 340, 130, 368, 156, 360);
      ctx.quadraticCurveTo(180, 374, 204, 360);
      ctx.bezierCurveTo(230, 368, 266, 340, 258, 298);
      ctx.bezierCurveTo(238, 242, 264, 192, 238, 134);
      ctx.closePath();
    } else if (style === 'rarity' || style === 'side') {
      ctx.moveTo(126, 136); ctx.quadraticCurveTo(118, 200, 146, 210);
      ctx.lineTo(222, 212);
      ctx.bezierCurveTo(268, 224, 276, 304, 246, 352);
      ctx.bezierCurveTo(224, 382, 184, 360, 202, 318);
      ctx.quadraticCurveTo(212, 274, 206, 244);
      ctx.lineTo(236, 136); ctx.closePath();
    } else if (style === 'sunset') {
      // Роскошные длинные пышные огненные волны Сансет Шиммер!
      ctx.moveTo(120, 130);
      ctx.bezierCurveTo(92, 178, 108, 242, 92, 312);
      ctx.bezierCurveTo(86, 366, 132, 392, 162, 376);
      ctx.quadraticCurveTo(180, 396, 198, 376);
      ctx.bezierCurveTo(228, 392, 274, 366, 268, 312);
      ctx.bezierCurveTo(252, 242, 268, 178, 240, 130);
      ctx.closePath();
    } else if (style === 'trixie') {
      // Пышное волнистое каре с задорно загнутыми наружу кончиками (Трикси!).
      ctx.moveTo(122, 134);
      ctx.bezierCurveTo(100, 174, 110, 214, 92, 248);
      ctx.quadraticCurveTo(118, 272, 148, 252);
      ctx.lineTo(212, 252);
      ctx.quadraticCurveTo(242, 272, 268, 248);
      ctx.bezierCurveTo(250, 214, 260, 174, 238, 134);
      ctx.closePath();
    } else if (style === 'vinyl') {
      // Дерзкий колючий ирокез/ёжик DJ Pon-3!
      ctx.moveTo(122, 134);
      ctx.lineTo(96, 112); ctx.lineTo(130, 98); ctx.lineTo(124, 62); ctx.lineTo(160, 86);
      ctx.lineTo(184, 48); ctx.lineTo(206, 86); ctx.lineTo(242, 64); ctx.lineTo(234, 102);
      ctx.lineTo(266, 126); ctx.lineTo(238, 146); ctx.lineTo(258, 190); ctx.lineTo(222, 206);
      ctx.lineTo(138, 206); ctx.lineTo(102, 190); ctx.closePath();
    } else if (style === 'starlight') {
      // Гладкие длинные с подкрученными кончиками Старлайт!
      ctx.moveTo(122, 134);
      ctx.bezierCurveTo(108, 224, 112, 304, 100, 344);
      ctx.quadraticCurveTo(128, 370, 158, 354);
      ctx.lineTo(202, 354);
      ctx.quadraticCurveTo(232, 370, 260, 344);
      ctx.bezierCurveTo(248, 304, 252, 224, 238, 134);
      ctx.closePath();
    } else if (style === 'dash') {
      // Задорные заострённые «пёрышки»-пряди Радуги Дэш!
      ctx.moveTo(124, 134);
      ctx.lineTo(94, 168); ctx.lineTo(116, 184); ctx.lineTo(88, 222); ctx.lineTo(118, 232);
      ctx.lineTo(106, 268); ctx.lineTo(144, 250); ctx.lineTo(216, 250);
      ctx.lineTo(254, 268); ctx.lineTo(242, 232); ctx.lineTo(272, 222); ctx.lineTo(244, 184);
      ctx.lineTo(266, 168); ctx.lineTo(236, 134); ctx.closePath();
    } else if (style === 'twintail' || style === 'drills') {
      for (const s of [-1, 1]) {
        ctx.moveTo(180 + s * 40, 122);
        ctx.bezierCurveTo(180 + s * 102, 126, 180 + s * (style === 'drills' ? 110 : 98), 246, 180 + s * 78, 326);
        ctx.quadraticCurveTo(180 + s * 52, 314, 180 + s * 56, 236);
        ctx.quadraticCurveTo(180 + s * 56, 168, 180 + s * 36, 144);
        ctx.closePath();
      }
    } else if (style === 'pony' || style === 'lowpony') {
      const sy = style === 'lowpony' ? 172 : 100;
      ctx.moveTo(192, sy);
      ctx.bezierCurveTo(252, sy - 10, 274, sy + 96, 250, sy + 204);
      ctx.quadraticCurveTo(218, sy + 200, 212, sy + 128);
      ctx.quadraticCurveTo(214, sy + 48, 184, sy + 18);
      ctx.closePath();
    } else if (style === 'bob') {
      ctx.moveTo(124, 136); ctx.bezierCurveTo(112, 180, 118, 218, 146, 216);
      ctx.lineTo(214, 216); ctx.bezierCurveTo(242, 218, 248, 180, 236, 136); ctx.closePath();
    } else if (style === 'braids' || style === 'sidebraid') {
      // Косы рисуются отдельными переплетёнными прядями ниже.
    } else if (style === 'bun') {
      ctx.arc(180, 80, 30, 0, Math.PI * 2);
    } else if (style === 'twobuns') {
      ctx.arc(132, 98, 26, 0, Math.PI * 2);
      ctx.moveTo(254, 98); ctx.arc(228, 98, 26, 0, Math.PI * 2);
    }
  }, hc, elapsed);
  // Косы: отдельные переплетённые пряди с резинками на концах.
  if (style === 'braids' || style === 'sidebraid') {
    for (const s of (style === 'sidebraid' ? [1] : [-1, 1])) duBraid(ctx, 180 + s * 60, 154, 304, hc, s, 15);
  }

  // Уникальные акценты у фирменных и тематических фасонов — не повторяющиеся пустые каре.
  ctx.save(); ctx.strokeStyle=hc.hi||'#fff'; ctx.fillStyle=hc.fill; ctx.lineWidth=3.2; ctx.lineCap='round';
  if (requestedStyle==='celestia' || requestedStyle==='rapunzel') {
    const sw = Math.sin((elapsed || 0) * 2.6) * 10, sw2 = Math.cos((elapsed || 0) * 2.2 + 0.5) * 8;
    ctx.beginPath();ctx.moveTo(118,168);ctx.bezierCurveTo(98+sw*.4,270,120+sw,368,150+sw,402);ctx.moveTo(242,168);ctx.bezierCurveTo(262+sw2*.4,270,240+sw2,368,210+sw2,402);ctx.stroke();
    if(requestedStyle==='celestia'){duFlower(ctx,136+sw*.6,322,9,hc.hi||'#fff','#ffe066');duFlower(ctx,224+sw2*.8,342,8,hc.hi||'#fff','#72efdd');}
  } else if (requestedStyle==='luna') {
    ctx.save();ctx.fillStyle='#f6fbff';ctx.shadowColor='#9be8ff';ctx.shadowBlur=8;ctx.globalAlpha=.95;
    for(let i=0;i<7;i++){const big=i%2===0;duStarPath(ctx,124+i*19,268+(i%3)*37,big?7.2:4.6,big?2.2:1.6);ctx.fill();}
    ctx.restore();
  } else if (requestedStyle==='starlight_curl') {
    duHairCurl(ctx, [[242,246],[260,288],[256,320],[238,336],[224,340]], [246, 340, 22, -1, 1.1], hc, 17, 4.5);
  } else if (requestedStyle==='derpy' || requestedStyle==='wolf' || requestedStyle==='scootaloo') {
    ctx.beginPath();ctx.moveTo(130,120);ctx.lineTo(116,98);ctx.lineTo(145,110);ctx.moveTo(218,112);ctx.lineTo(240,91);ctx.lineTo(230,126);ctx.stroke();
  } else if (requestedStyle==='sweetie' || requestedStyle==='applebloom' || requestedStyle==='octavia') {
    ctx.strokeStyle=hc.stroke;for(const x of [132,228]){ctx.beginPath();ctx.arc(x,96,19,0,Math.PI*2);ctx.stroke();}
  } else if (requestedStyle==='chrysalis') {
    ctx.beginPath();ctx.moveTo(143,115);ctx.lineTo(150,63);ctx.lineTo(168,102);ctx.lineTo(183,45);ctx.lineTo(198,102);ctx.lineTo(218,66);ctx.lineTo(220,120);ctx.stroke();
  } else if (requestedStyle==='pinkie_twin' || requestedStyle==='hw_pumpkin') {
    for (const s of [-1, 1]) {
      duHairCurl(ctx, [[180 + s * 68, 142],[180 + s * 86, 184],[180 + s * 90, 234],[180 + s * 84, 272],[180 + s * 78, 290]], [180 + s * 96, 290, 17, -s, 1.06], hc, 16, 4.5);
      duHairCurl(ctx, [[180 + s * 76, 150],[180 + s * 94, 180],[180 + s * 100, 206]], [180 + s * 112, 206, 14, -s, 1.02], hc, 13, 4);
    }
  } else if (requestedStyle==='tw_pony') {
    ctx.strokeStyle='#ff3fa4';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(201,106);ctx.bezierCurveTo(264,132,272,196,252,246);ctx.stroke();
  } else if (requestedStyle==='hime') {
    ctx.beginPath();ctx.moveTo(126,166);ctx.lineTo(126,350);ctx.moveTo(234,166);ctx.lineTo(234,350);ctx.stroke();
  } else if (requestedStyle==='spacebraid' || requestedStyle==='hw_mummy') {
    // Косы уже нарисованы отдельными переплетёнными прядями.
  } else if (requestedStyle==='dash_pony' || requestedStyle==='hw_bat') {
    ctx.beginPath();ctx.moveTo(212,108);ctx.lineTo(245,81);ctx.lineTo(230,123);ctx.lineTo(260,105);ctx.stroke();
  } else if (requestedStyle==='hw_witch') {
    ctx.beginPath();ctx.moveTo(137,112);ctx.quadraticCurveTo(91,128,122,164);ctx.quadraticCurveTo(140,178,131,198);ctx.stroke();
  } else if (requestedStyle==='hw_zombie') {
    ctx.beginPath();ctx.moveTo(120,114);ctx.lineTo(108,88);ctx.lineTo(139,107);ctx.moveTo(238,125);ctx.lineTo(254,99);ctx.lineTo(246,142);ctx.stroke();
  }
  ctx.restore();

  // Резиночки и бантики на косах/мальвинке/хвосте!
  if (style === 'braids' || style === 'sidebraid') {
    for (const s of (style === 'sidebraid' ? [1] : [-1, 1])) duBow(ctx, 180 + s * 60, 312, 9, '#ff5ca8', '#ffe066');
  } else if (style === 'lowpony') {
    duBow(ctx, 224, 188, 9, '#e63946', '#ffe066');
  } else if (style === 'halfup') {
    duBow(ctx, 180, 92, 13, '#ff5ca8', '#ffffff');
  }
}

function duDrawHairFront(ctx, style, hc, elapsed = 0) {
  if (DU_CANON_FRONT.has(style)) { duDrawCanonHairFront(ctx, style, hc, elapsed); return; }
  if (style === 'curls') { duDrawCanonHairFront(ctx, 'pinkie', hc, elapsed); return; }
  const specialBang = ['celestia','luna','cadance','flutter','starlight_curl','derpy','sweetie','scootaloo','applebloom','lyra','chrysalis','octavia','pinkie_twin','dash_pony','tw_pony','rapunzel','hime','spacebraid','wolf','hw_witch','hw_bat','hw_zombie','hw_vampire','hw_mummy','hw_pumpkin'].includes(style);
  duFillStrokeHair(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(126, 154);
    ctx.bezierCurveTo(120, 102, 148, 86, 180, 86);
    ctx.bezierCurveTo(212, 86, 240, 102, 234, 154);
    // Нежные боковые прядки у щёчек!
    ctx.quadraticCurveTo(234, 186, 222, 198);
    ctx.quadraticCurveTo(222, 166, 218, 142);
    if (specialBang) {
      const bang = {celestia:'sweep',luna:'moon',cadance:'curl',flutter:'longside',starlight_curl:'curl',derpy:'messy',sweetie:'short',scootaloo:'spike',applebloom:'part',lyra:'part',chrysalis:'spike',octavia:'sweep',pinkie_twin:'curl',dash_pony:'spike',tw_pony:'gap',rapunzel:'sweep',hime:'straight',spacebraid:'part',wolf:'messy',hw_witch:'sweep',hw_bat:'spike',hw_zombie:'messy',hw_vampire:'curl',hw_mummy:'straight',hw_pumpkin:'curl'}[style] || 'sweep';
      if(bang==='gap'){ctx.lineTo(202,119);ctx.quadraticCurveTo(193,129,188,142);ctx.quadraticCurveTo(180,132,174,143);ctx.quadraticCurveTo(161,126,151,141);}
      else if(bang==='straight'){ctx.lineTo(218,132);ctx.lineTo(204,145);ctx.lineTo(194,138);ctx.lineTo(180,146);ctx.lineTo(166,138);ctx.lineTo(154,145);ctx.lineTo(142,132);}
      else if(bang==='spike'||bang==='messy'){ctx.lineTo(211,121);ctx.lineTo(199,145);ctx.lineTo(187,124);ctx.lineTo(175,148);ctx.lineTo(161,128);ctx.lineTo(142,144);}
      else if(bang==='curl'){ctx.quadraticCurveTo(210,116,196,122);ctx.quadraticCurveTo(174,128,160,146);ctx.quadraticCurveTo(148,136,142,143);}
      else if(bang==='longside'){ctx.bezierCurveTo(207,120,183,123,167,142);ctx.quadraticCurveTo(153,159,140,174);}
      else if(bang==='moon'){ctx.quadraticCurveTo(201,120,190,137);ctx.quadraticCurveTo(181,130,174,142);ctx.quadraticCurveTo(160,125,142,142);}
      else if(bang==='short'){ctx.lineTo(214,132);ctx.lineTo(201,146);ctx.lineTo(190,137);ctx.lineTo(181,146);ctx.lineTo(166,137);ctx.lineTo(153,145);ctx.lineTo(142,132);}
      else {ctx.bezierCurveTo(204,121,174,132,142,142);}
    } else if (style === 'twilight') { ctx.quadraticCurveTo(207,124,196,141); ctx.quadraticCurveTo(188,132,180,145); ctx.quadraticCurveTo(170,132,162,145); ctx.quadraticCurveTo(151,126,140,143); } else if (style === 'long' || style === 'bob' || style === 'twintail' || style === 'drills') {
      ctx.quadraticCurveTo(204, 126, 192, 136);
      ctx.quadraticCurveTo(180, 120, 168, 136);
      ctx.quadraticCurveTo(156, 126, 142, 142);
    } else if (style === 'pinkie' || style === 'curls') {
      ctx.quadraticCurveTo(206, 124, 194, 138);
      ctx.quadraticCurveTo(180, 146, 166, 138);
      ctx.quadraticCurveTo(154, 124, 142, 142);
    } else if (style === 'dash' || style === 'vinyl') {
      ctx.lineTo(204, 124); ctx.lineTo(192, 140); ctx.lineTo(176, 120);
      ctx.lineTo(156, 138); ctx.lineTo(142, 142);
    } else {
      // Элегантная косая чёлочка!
      ctx.bezierCurveTo(204, 122, 174, 132, 142, 142);
    }
    ctx.quadraticCurveTo(138, 166, 138, 198);
    ctx.quadraticCurveTo(126, 186, 126, 154);
    ctx.closePath();
  }, hc, elapsed);
  if (style === 'pinkie_twin' || style === 'hw_pumpkin' || style === 'hw_vampire') duHairCurl(ctx, [[188,104],[200,108],[207,114],[208,120]], [198, 120, 10, 1, 0.95], hc, 10, 3.5);

  // Роскошный двойной «ангельский» блик на волосах!
  ctx.save();
  ctx.strokeStyle = hc.hi || '#ffffff'; ctx.lineCap = 'round';
  ctx.lineWidth = 4.5; ctx.globalAlpha = 0.72;
  ctx.beginPath(); ctx.arc(180, 134, 34, -2.32, -1.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(180, 134, 34, -1.48, -0.92); ctx.stroke();
  ctx.lineWidth = 2.4; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(180, 134, 28, -2.18, -1.92); ctx.stroke();
  ctx.restore();
}

// ======================== ДЕТАЛИЗИРОВАННОЕ ТЕЛО И ЛИЦО ========================

// Рука как единая трубка: плечо, локоть, запястье и ладонь без швов.
// Кожа руки обрезается по силуэту туловища, поэтому плечо уходит под одежду,
// а не лежит поверх неё. Рукав рисуется сверху уже без обрезки.
function duDrawArm(ctx, side, angle, elbowAngle, skin, sleeveItem, torsoClip) {
  const shX = 180 + side * 27, w = 8;
  const upperPath = () => { ctx.beginPath(); ctx.roundRect(-w, -w, w * 2, 39 + w * 2, [w, w, 9, 9]); };
  ctx.save();
  if (torsoClip) {
    ctx.beginPath(); ctx.rect(0, 40, 360, 460); torsoClip(); ctx.clip('evenodd');
  }
  ctx.translate(shX, DU_SH_Y); ctx.rotate(angle);
  const grad = ctx.createLinearGradient(-w, 0, w, 88); grad.addColorStop(0, skin.fill); grad.addColorStop(1, skin.shade);
  // Сначала все контуры, потом все заливки: заливка верхней части руки закрывает
  // стык в локте, поэтому рука выглядит единой трубкой, как нога в колене.
  ctx.strokeStyle = skin.stroke; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  upperPath(); ctx.stroke();
  ctx.save();
  ctx.translate(0, 39); ctx.rotate(elbowAngle || 0);
  const forePath = () => { ctx.beginPath(); ctx.roundRect(-w, -9, w * 2, 57, [8, 8, 9, 9]); };
  const handPath = () => { ctx.beginPath(); ctx.ellipse(0, 46, 9.2, 10.5, 0, 0, Math.PI * 2); };
  const thumbPath = () => { ctx.beginPath(); ctx.ellipse(-side * 6.4, 39, 3.4, 5.6, -side * 0.45, 0, Math.PI * 2); };
  forePath(); ctx.stroke(); handPath(); ctx.stroke(); thumbPath(); ctx.stroke();
  ctx.fillStyle = grad; handPath(); ctx.fill(); thumbPath(); ctx.fill(); forePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = grad; upperPath(); ctx.fill();
  ctx.restore();

  // Рукав поверх одежды.
  const mode = sleeveItem && sleeveItem.sleeveMode;
  if (!mode) return;
  const sc = sleeveItem.c1, so = duOutline(sc);
  ctx.save();
  ctx.translate(shX, DU_SH_Y); ctx.rotate(angle);
  ctx.lineJoin = 'round';
  if (mode === 'long') {
    ctx.save(); ctx.translate(0, 39); ctx.rotate(elbowAngle || 0);
    const fl = () => { ctx.beginPath(); ctx.roundRect(-w - 1.6, -10, w * 2 + 3.2, 52, [10, 10, 8, 8]); };
    ctx.strokeStyle = so; ctx.lineWidth = 2.4; fl(); ctx.stroke();
    ctx.fillStyle = sc; fl(); ctx.fill();
    ctx.fillStyle = sleeveItem.c2 || '#ffffff'; ctx.strokeStyle = so; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-w - 1.6, 35.5, w * 2 + 3.2, 6, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
    const ul = () => { ctx.beginPath(); ctx.roundRect(-w - 1.6, -9.5, w * 2 + 3.2, 56.5, [9.5, 9.5, 10, 10]); };
    ctx.strokeStyle = so; ctx.lineWidth = 2.4; ul(); ctx.stroke();
    ctx.fillStyle = sc; ul(); ctx.fill();
    ctx.strokeStyle = so; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(-w - 0.6, 30); ctx.quadraticCurveTo(0, 34, w + 0.6, 30); ctx.stroke();
  } else if (mode === 'short') {
    const us = () => { ctx.beginPath(); ctx.roundRect(-w - 1.6, -9.5, w * 2 + 3.2, 42, [9.5, 9.5, 12, 12]); };
    ctx.strokeStyle = so; ctx.lineWidth = 2.4; us(); ctx.stroke();
    ctx.fillStyle = sc; us(); ctx.fill();
    ctx.strokeStyle = so; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(-w - 0.4, 27); ctx.quadraticCurveTo(0, 31, w + 0.4, 27); ctx.stroke();
  } else if (mode === 'puff') {
    ctx.fillStyle = sleeveItem.puffColor || sc; ctx.strokeStyle = so; ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.ellipse(0, 3, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = so; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(0, 4, 8.5, 0.4, 2.3); ctx.stroke();
  }
  ctx.restore();
}

// Силуэт туловища: плечи, талия, округлые бёдра. Общий для тела и для обрезки рук.
function duTorsoPath(p, hideLegs) {
  p.moveTo(152, 214); p.quadraticCurveTo(180, 206, 208, 214);
  p.bezierCurveTo(211, 238, 203, 258, 201, 276);
  if (hideLegs) {
    p.quadraticCurveTo(180, 287, 159, 276);
  } else {
    p.bezierCurveTo(204, 286, 212, 294, 215, 302);
    p.bezierCurveTo(215.5, 308, 211, 313, 204, 316);
    p.quadraticCurveTo(192, 323, 180, 320.5);
    p.quadraticCurveTo(168, 323, 156, 316);
    p.bezierCurveTo(149, 313, 144.5, 308, 145, 302);
    p.bezierCurveTo(148, 294, 156, 286, 159, 276);
  }
  p.bezierCurveTo(157, 258, 149, 238, 152, 214);
  p.closePath();
}

function duDrawTorsoAndLegs(ctx, skin, pose = {}) {
  ctx.save();
  const sg = ctx.createLinearGradient(140, 210, 220, 468);
  sg.addColorStop(0, skin.fill); sg.addColorStop(1, skin.shade);
  ctx.fillStyle = sg; ctx.strokeStyle = skin.stroke; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';

  // При длинных брюках голая анатомия не рисуется под ними: иначе контур ног
  // выступает наружу за ширину ткани. Самостоятельный силуэт полностью задаёт одежда.
  if (!pose.hideLegs) for (const side of [-1,1]) {
    const hipX=180+side*20, hipAngle=side<0?(pose.hipL||0):(pose.hipR||0), kneeAngle=side<0?(pose.legL||0):(pose.legR||0);
    const LW=2.5;
    const kneeT=()=>{ctx.translate(hipX,385);ctx.rotate(kneeAngle);ctx.translate(-hipX,-385);};
    // Бедро: верх уходит под торс и плавно продолжает линию бедра, низ — полукруг вокруг колена радиусом 13.
    const thighPath=p=>{
      p.moveTo(hipX+13,385);
      if(side>0){
        p.quadraticCurveTo(hipX+23.5,332,hipX+11.5,294);
        p.lineTo(hipX-13,294);
        p.quadraticCurveTo(hipX-21,340,hipX-13,385);
      }else{
        p.quadraticCurveTo(hipX+21,340,hipX+13,294);
        p.lineTo(hipX-11.5,294);
        p.quadraticCurveTo(hipX-23.5,332,hipX-13,385);
      }
      p.arc(hipX,385,13,Math.PI,0,true);
      p.closePath();
    };
    // Голень и стопа — один общий силуэт.
    const legFootPath=p=>duLegFootPath(p,hipX,side,385);
    ctx.save();ctx.translate(hipX,300);ctx.rotate(hipAngle);ctx.translate(-hipX,-300);
    // Сначала одна обводка той же толщины на голени и бедре, затем заливка поверх неё.
    // Заливка скрывает внутренний стык в колене, поэтому контур снаружи и изнутри цельный.
    ctx.strokeStyle=skin.stroke;ctx.lineWidth=LW;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.save();kneeT();ctx.beginPath();legFootPath(ctx);ctx.stroke();ctx.restore();
    ctx.beginPath();thighPath(ctx);ctx.stroke();
    ctx.save();kneeT();ctx.beginPath();legFootPath(ctx);ctx.fillStyle=sg;ctx.fill();ctx.restore();
    ctx.beginPath();thighPath(ctx);ctx.fillStyle=sg;ctx.fill();
    ctx.restore();
  }

  // Туловище.
  ctx.beginPath(); duTorsoPath(ctx, pose.hideLegs); ctx.fill(); ctx.stroke();

  // Базовые белые трусики повторяют силуэт бёдер и плавно облегают ноги:
  // бока идут по линии бедра, вырезы — по верхней части ног, между ног мягкая выемка.
  if (!pose.hideLegs) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#e3b8d8'; ctx.lineWidth = 1.9; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(157, 271); ctx.lineTo(203, 271);
    ctx.bezierCurveTo(205, 284, 213, 294, 216, 302);
    ctx.bezierCurveTo(217.5, 309, 214.5, 316, 210, 321);
    ctx.bezierCurveTo(205, 325, 198, 328, 192, 330);
    ctx.quadraticCurveTo(185, 332, 180, 327);
    ctx.quadraticCurveTo(175, 332, 168, 330);
    ctx.bezierCurveTo(162, 328, 155, 325, 150, 321);
    ctx.bezierCurveTo(145.5, 316, 142.5, 309, 144, 302);
    ctx.bezierCurveTo(147, 294, 155, 284, 157, 271);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Базовая белая маечка: сидит точно по силуэту, без зазоров и выступов.
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#e3b8d8'; ctx.lineWidth = 1.9; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(152, 214); ctx.lineTo(164, 214); ctx.quadraticCurveTo(180, 228, 196, 214); ctx.lineTo(208, 214);
  ctx.bezierCurveTo(211, 235, 204, 256, 202, 274);
  ctx.quadraticCurveTo(180, 282, 158, 274);
  ctx.bezierCurveTo(156, 256, 149, 235, 152, 214);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Шея + мягкая тень под подбородком.
  ctx.fillStyle = skin.fill; ctx.strokeStyle = skin.stroke; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(172, 188, 16, 25, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(130, 70, 90, 0.16)';
  ctx.beginPath(); ctx.ellipse(180, 194, 7.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function duDrawHeadAndFace(ctx, skin, eyeColor, hc, pose) {
  ctx.save();
  // Ушки с внутренней мягкой тенью.
  ctx.fillStyle = skin.fill; ctx.strokeStyle = skin.stroke; ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(180 + s * 48, 155, 8.2, 11.5, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(230, 130, 165, 0.35)';
    ctx.beginPath(); ctx.ellipse(180 + s * 47.5, 156, 3.8, 6.2, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = skin.fill;
  }

  // Головка с мягким объёмным градиентом и нежными щёчками!
  const fg = ctx.createRadialGradient(174, 136, 12, 180, 150, 58);
  fg.addColorStop(0, lerpColor(skin.fill, '#ffffff', 0.18));
  fg.addColorStop(0.7, skin.fill);
  fg.addColorStop(1, skin.shade);
  ctx.fillStyle = fg; ctx.strokeStyle = skin.stroke; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(180, 96);
  ctx.bezierCurveTo(224, 96, 232, 128, 228, 156);
  ctx.bezierCurveTo(224, 184, 196, 196, 180, 196);
  ctx.bezierCurveTo(164, 196, 136, 184, 132, 156);
  ctx.bezierCurveTo(128, 128, 136, 96, 180, 96);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Мягкий румянец + милые белые искорки на щёчках!
  for (const s of [-1, 1]) {
    ctx.fillStyle = 'rgba(255, 120, 175, 0.44)';
    ctx.beginPath(); ctx.ellipse(180 + s * 32, 169, 10.5, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.arc(180 + s * 35, 167.5, 1.5, 0, Math.PI * 2); ctx.fill();
  }

  // Большие роскошные глаза с ресничками и блеском!
  const drawEye = (s, mode) => {
    const ex = 180 + s * 20;
    const ey = 149;
    ctx.strokeStyle = '#20102b'; ctx.lineCap = 'round';
    if (mode === 'blink') {
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.arc(ex, ey - 1, 10, 0.18, Math.PI - 0.18); ctx.stroke();
    } else if (mode === 'wink') {
      ctx.lineWidth = 3.3;
      ctx.beginPath(); ctx.moveTo(ex - s * 10, ey + 2); ctx.quadraticCurveTo(ex, ey - 9, ex + s * 11, ey + 2); ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ex + s * 9, ey + 1); ctx.lineTo(ex + s * 14.5, ey - 3); ctx.stroke();
    } else if (mode === 'happy') {
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(ex, ey + 5, 10.5, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(ex, ey, 12.2, 14.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Мягкая верхняя тень на белке.
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex, ey, 11.4, 14, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(130, 120, 180, 0.18)'; ctx.fillRect(ex - 14, ey - 16, 28, 8);
      // Глубокая градиентная радужка!
      const ig = ctx.createLinearGradient(ex, ey - 11, ex, ey + 12);
      ig.addColorStop(0, lerpColor(eyeColor, '#100820', 0.56));
      ig.addColorStop(0.5, eyeColor);
      ig.addColorStop(1, lerpColor(eyeColor, '#ffffff', 0.62));
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.ellipse(ex - s * 0.8, ey + 1.2, 9.2, 11.8, 0, 0, Math.PI * 2); ctx.fill();
      // Светящийся нижний полумесяц!
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath(); ctx.ellipse(ex - s * 0.8, ey + 8, 6.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      // Зрачок
      ctx.fillStyle = '#150c22';
      ctx.beginPath(); ctx.ellipse(ex - s * 0.8, ey + 0.8, 4.8, 6.6, 0, 0, Math.PI * 2); ctx.fill();
      // Блики (и звёздочка в режиме `star`!).
      ctx.fillStyle = '#ffffff';
      if (mode === 'star') {
        duStarPath(ctx, ex - 2, ey - 2, 5.2, 2.0); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 4.2, ey + 5.2, 2.0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(ex - 4.2, ey - 4.8, 3.9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 3.8, ey + 5.2, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 2.8, ey - 5.2, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Верхняя выразительная подводка и 3 пушистые реснички!
      ctx.strokeStyle = '#1c0d26'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(ex, ey, 12.2, 14.8, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ex + s * 8.5, ey - 10.5); ctx.lineTo(ex + s * 14.5, ey - 14.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex + s * 11, ey - 5.5); ctx.lineTo(ex + s * 16.5, ey - 7.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex + s * 11.8, ey - 0.5); ctx.lineTo(ex + s * 16, ey - 1); ctx.stroke();
    }
    // Бровка.
    ctx.strokeStyle = hc.stroke; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.arc(ex, ey - 13, 9.2, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
  };
  drawEye(-1, pose.lEye);
  drawEye(1, pose.rEye);

  // Аккуратный милый носик.
  ctx.fillStyle = 'rgba(165, 92, 86, 0.52)';
  ctx.beginPath(); ctx.ellipse(180, 165.5, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();

  // Губки с мягким блеском!
  ctx.strokeStyle = '#b83c66'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  if (pose.mouth === 'kiss') {
    ctx.fillStyle = '#ff5c93';
    ctx.beginPath(); ctx.arc(180, 177, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose.mouth === 'open') {
    ctx.fillStyle = '#ff5c93';
    ctx.beginPath(); ctx.arc(180, 174, 8.8, 0.06, Math.PI - 0.06); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ec2';
    ctx.beginPath(); ctx.ellipse(180, 179.5, 4.8, 2.4, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(180, 173, 7.6, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 110, 160, 0.36)';
    ctx.beginPath(); ctx.ellipse(180, 180.5, 4.6, 2.0, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ======================== ОБУВЬ / ГОЛЬФЫ ========================

function duFootPath(ctx,cx,side){
  const toe=cx+side*4;
  ctx.beginPath();ctx.moveTo(cx-8,451);ctx.lineTo(cx+8,451);
  ctx.quadraticCurveTo(cx+11,459,toe+12,466);ctx.quadraticCurveTo(toe+14,474,toe+5,475);
  ctx.quadraticCurveTo(toe-7,477,toe-15,470);ctx.quadraticCurveTo(cx-14,460,cx-8,451);ctx.closePath();
}
function duFootSideLines(ctx,cx,side){
  const toe=cx+side*4;ctx.beginPath();ctx.moveTo(cx-8,451);ctx.quadraticCurveTo(cx-14,460,toe-15,470);
  ctx.quadraticCurveTo(toe-7,477,toe+5,475);ctx.quadraticCurveTo(toe+14,474,toe+12,466);
  ctx.quadraticCurveTo(cx+11,459,cx+8,451);ctx.stroke();
}
// Общий силуэт голени со стопой: бок голени плавно сужается к щиколотке,
// щиколотка без ступеньки переходит в стопу. topY=388 даёт носок-гольф.
function duLegFootPath(p,px,side,topY=385){
  const t=topY<=385?13:13-(topY-385)*(2/29);
  p.moveTo(px+side*t,topY);
  p.quadraticCurveTo(px+side*11,414,px+side*10.2,434);
  p.quadraticCurveTo(px+side*10,448,px+side*10.2,450);
  p.bezierCurveTo(px+side*10.5,458,px+side*16.4,461,px+side*16.4,470);
  p.bezierCurveTo(px+side*16.4,476.5,px+side*11,478.5,px+side*5,477.3);
  p.quadraticCurveTo(px+side*0.5,477,px-side,475.5);
  p.quadraticCurveTo(px-side*10.5,474.5,px-side*9.8,466);
  p.quadraticCurveTo(px-side*9,458,px-side*9.6,446);
  p.quadraticCurveTo(px-side*10.2,432,px-side*11,414);
  p.quadraticCurveTo(px-side*12,402,px-side*t,topY);
  p.closePath();
}
function duDrawBareFeet(ctx,skin,pose={}){
  ctx.save();
  for(const side of [-1,1]){
    const cx=180+side*20,hip=side<0?(pose.hipL||0):(pose.hipR||0),knee=side<0?(pose.legL||0):(pose.legR||0);
    ctx.save();ctx.translate(cx,300);ctx.rotate(hip);ctx.translate(-cx,-300);
    ctx.save();ctx.translate(cx,385);ctx.rotate(knee);ctx.translate(-cx,-385);
    const fg=ctx.createLinearGradient(cx-10,451,cx+10,475);fg.addColorStop(0,skin.fill);fg.addColorStop(1,skin.shade);
    ctx.fillStyle=fg;ctx.strokeStyle=skin.stroke;ctx.lineWidth=2.2;duFootPath(ctx,cx,side);ctx.fill();duFootSideLines(ctx,cx,side);
    // A couple of delicate toe creases keep the bare silhouette readable under footwear.
    ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(cx+side*4,468);ctx.quadraticCurveTo(cx+side*2,470,cx,471);ctx.stroke();
    ctx.restore();ctx.restore();
  }
  ctx.restore();
}

function duDrawSocks(ctx, item, pose = {}) {
  ctx.save();
  for (const s of [-1, 1]) {
    const px = 180 + s * 20;
    ctx.save();ctx.translate(px,300);ctx.rotate(s<0?(pose.hipL||0):(pose.hipR||0));ctx.translate(-px,-300);
    ctx.save();ctx.translate(px,385);ctx.rotate(s<0?(pose.legL||0):(pose.legR||0));ctx.translate(-px,-385);
    // Носок повторяет силуэт ноги со стопой, поэтому сидит вплотную и без шва.
    const sockPath = () => { ctx.beginPath(); duLegFootPath(ctx, px, s, 388); };
    ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c2, 0.35); ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
    sockPath(); ctx.fill();
    ctx.save(); sockPath(); ctx.clip();
    if (item.pattern === 'rainbow') {
      DU_RAINBOW.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(px - 20, 392 + i * 5.2, 40, 4.5); });
    } else {
      ctx.fillStyle = item.c2; ctx.fillRect(px - 20, 394, 40, 6); ctx.fillRect(px - 20, 405, 40, 4);
    }
    ctx.restore();
    sockPath(); ctx.stroke();
    ctx.restore();ctx.restore();
  }
  ctx.restore();
}

function duDrawShoes(ctx, item, pose = {}) {
  ctx.save();
  const st = duOutline(item.c1);
  for (const s of [-1, 1]) {
    const cx = 180 + s * 20;
    ctx.save();ctx.translate(cx,300);ctx.rotate(s<0?(pose.hipL||0):(pose.hipR||0));ctx.translate(-cx,-300);
    ctx.save();ctx.translate(cx,385);ctx.rotate(s<0?(pose.legL||0):(pose.legR||0));ctx.translate(-cx,-385);
    ctx.fillStyle = item.c1; ctx.strokeStyle = st; ctx.lineWidth = 2.3;
    const fillMaybeRb = (rx, ry, rw, rh) => {
      if (item.pattern !== 'rainbow') return;
      ctx.save(); ctx.clip();
      duDrawPattern(ctx, 'rainbow', rx, ry, rw, rh);
      ctx.restore();
    };
    if (['maryjane','bowflat','heel','ballet'].includes(item.style)) {
      ctx.beginPath(); ctx.ellipse(cx, 463, 18.5, 13.5, s * 0.08, 0, Math.PI * 2); ctx.fill();
      fillMaybeRb(cx - 20, 449, 40, 28); ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-18,472,36,5,2);ctx.fill();ctx.stroke();
      ctx.fillStyle = item.c2;
      if(item.style==='maryjane')ctx.fillRect(cx-9,456,18,3.8);
      else if(item.style==='heel'){ctx.fillStyle=item.c3||item.c2;ctx.beginPath();ctx.roundRect(cx-10,464,7,13,2);ctx.fill();ctx.stroke();duBow(ctx,cx,456,5.5,item.c2,item.c3);}
      else if(item.style==='ballet'){ctx.strokeStyle=item.c2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-8,454);ctx.lineTo(cx-4,446);ctx.moveTo(cx+8,454);ctx.lineTo(cx+4,446);ctx.stroke();duBow(ctx,cx,459,5.5,item.c2,item.c3);}
      else duBow(ctx,cx,457,6.2,item.c2,item.c3);
    } else if (item.style === 'sandal') {
      ctx.beginPath(); ctx.roundRect(cx - 17, 453, 34, 24, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-18,472,36,5,2);ctx.fill();ctx.stroke();
      ctx.strokeStyle = item.c3 || st; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(cx - 10, 457); ctx.lineTo(cx + 10, 469); ctx.moveTo(cx + 10, 457); ctx.lineTo(cx - 10, 469); ctx.stroke();
      duFlower(ctx, cx, 462, 4.5, item.c2, item.c3);
    } else if (item.style === 'sneaker') {
      ctx.beginPath(); ctx.roundRect(cx - 16, 448, 32, 30, [11, 11, 7, 7]); ctx.fill();
      fillMaybeRb(cx - 17, 447, 34, 32); ctx.stroke();
      ctx.fillStyle = item.c2;
      ctx.beginPath(); ctx.roundRect(cx - 17, 471, 34, 7, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c3; ctx.fillRect(cx - 7, 454, 14, 4);
    } else if(item.style==='chunky'){
      ctx.beginPath();ctx.roundRect(cx-17,446,34,32,10);ctx.fill();fillMaybeRb(cx-18,446,36,32);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-19,469,38,9,4);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.fillRect(cx-7,453,14,4);
    } else if(item.style==='laceboot'){
      // Короткий ботинок: отдельный голенищный верх, округлый носок и отчётливая подошва.
      ctx.beginPath();ctx.roundRect(cx-13,432,26,34,[7,7,3,3]);ctx.fill();fillMaybeRb(cx-14,432,28,34);ctx.stroke();
      ctx.beginPath();ctx.ellipse(cx,466,17,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-17,471,34,6,3);ctx.fill();ctx.stroke();
      ctx.strokeStyle=item.c3||item.c2;ctx.lineWidth=2;
      for(let y=439;y<461;y+=6){ctx.beginPath();ctx.moveTo(cx-5,y);ctx.lineTo(cx+5,y+4);ctx.moveTo(cx+5,y);ctx.lineTo(cx-5,y+4);ctx.stroke();}
    } else if (item.style === 'boots' || item.style === 'cowboy') {
      // Сапоги имеют видимое голенище и выступающий ботиночный носок поверх носков.
      ctx.beginPath();ctx.roundRect(cx-13,418,26,42,[7,7,2,2]);ctx.fill();fillMaybeRb(cx-14,418,28,42);ctx.stroke();
      ctx.beginPath();ctx.ellipse(cx,463,17,11,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-17,471,34,6,3);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c3||item.c2;
      if(item.style==='cowboy'){
        ctx.beginPath();ctx.moveTo(cx-13,429);ctx.lineTo(cx,435);ctx.lineTo(cx+13,429);ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx-12,443);ctx.quadraticCurveTo(cx,450,cx+12,443);ctx.stroke();
      } else {
        for(let y=426;y<451;y+=8){ctx.fillRect(cx-2,y,4,2);}
      }
    } else if(['tallboot','overknee','furboot'].includes(item.style)){
      // Высокие сапоги: голенище заканчивается обувным корпусом с выраженным носком и подошвой.
      const top=item.style==='overknee'?348:386;
      const shaftBottom=455;
      ctx.beginPath();ctx.roundRect(cx-13,top,26,shaftBottom-top,[7,7,2,2]);ctx.fill();
      fillMaybeRb(cx-14,top,28,shaftBottom-top);ctx.stroke();
      // Носок выступает по ширине, поэтому силуэт читается как сапог, а не гольф.
      ctx.beginPath();ctx.ellipse(cx,463,17,11,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-18,471,36,6,3);ctx.fill();ctx.stroke();
      if(item.style==='furboot'){
        ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-15,top-3,30,12,5);ctx.fill();ctx.stroke();
        ctx.strokeStyle=item.c3||item.c2;ctx.lineWidth=1.7;
        for(let x=cx-10;x<=cx+10;x+=5){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x-2,top+5);ctx.stroke();}
      }else{
        ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-14,top-4,28,9,4);ctx.fill();ctx.stroke();
        ctx.fillStyle=item.c3||item.c2;
        for(let y=top+12;y<Math.min(top+54,shaftBottom-8);y+=10){ctx.beginPath();ctx.arc(cx,y,1.8,0,Math.PI*2);ctx.fill();}
      }
    } else {
      ctx.beginPath(); ctx.roundRect(cx - 14, 386, 28, 70, [9, 9, 2, 2]); ctx.fill();
      fillMaybeRb(cx - 15, 386, 30, 70); ctx.stroke();
      ctx.beginPath();ctx.ellipse(cx,463,17,11,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(cx-18,471,36,6,3);ctx.fill();ctx.stroke();
    }
    ctx.restore();ctx.restore();
  }
  ctx.restore();
}

// ======================== НИЗ / ВЕРХ / ПЛАТЬЯ ========================

function duDrawAnimatedPants(ctx,item,pose={}){
  ctx.save();const st=duOutline(item.c1);ctx.lineJoin='round';ctx.lineCap='round';
  const isShorts=item.style==='shorts'||item.style==='bermuda';
  const flare=item.style==='flarepn'?4:(item.style==='joggers'?-1:0);
  // Геометрия построена на круглых шарнирах: бедро и голень — «капсулы» вокруг
  // тазобедренного и коленного суставов. Боковые края штанины касаются тех же кругов,
  // что и таз, поэтому при любом повороте ноги наружный контур переходит плавно, без
  // ступенек. Радиус бедра у брюк равен радиусу колена — штанина идёт ровной трубкой,
  // без выпуклости на тазу, а бок таза подходит к кругу бедра по касательной.
  // Шорты устроены так же, только без голени: короткая штанина вращается вокруг
  // того же бедренного шарнира.
  const HIP_Y=300,KNEE_Y=385,HIP_R=isShorts?15.5:13,KNEE_R=13,ANKLE_Y=450,HEM_Y=455;
  const HIP_X=20;
  const ankleR=14+flare;
  const SHORTS_HEM=item.style==='bermuda'?367:339,SHORTS_R=16;
  const D=Math.PI/180;
  // Касательная от угла талии (207,270) к кругу бедра: бок таза без «наплыва».
  const wD=Math.hypot(7,HIP_Y-270),tanA=Math.atan2(270-HIP_Y,7)+Math.acos(HIP_R/wD);
  const tanX=200+HIP_R*Math.cos(tanA),tanY=HIP_Y+HIP_R*Math.sin(tanA);
  const lowX=200+HIP_R*Math.cos(38*D),lowY=HIP_Y+HIP_R*Math.sin(38*D);
  const shortGeom=(p,px)=>{
    p.moveTo(px+HIP_R,HIP_Y);
    p.lineTo(px+SHORTS_R,SHORTS_HEM-3);
    p.quadraticCurveTo(px+SHORTS_R,SHORTS_HEM,px+SHORTS_R-3.5,SHORTS_HEM);
    p.lineTo(px-SHORTS_R+3.5,SHORTS_HEM);
    p.quadraticCurveTo(px-SHORTS_R,SHORTS_HEM,px-SHORTS_R,SHORTS_HEM-3);
    p.lineTo(px-HIP_R,HIP_Y);
    p.arc(px,HIP_Y,HIP_R,Math.PI,Math.PI*2,false);
    p.closePath();
  };
  const thighGeom=(p,px)=>{
    p.moveTo(px+HIP_R,HIP_Y);
    p.lineTo(px+KNEE_R,KNEE_Y);
    p.arc(px,KNEE_Y,KNEE_R,0,Math.PI,false);
    p.lineTo(px-HIP_R,HIP_Y);
    p.arc(px,HIP_Y,HIP_R,Math.PI,Math.PI*2,false);
    p.closePath();
  };
  const calfGeom=(p,px)=>{
    p.moveTo(px+KNEE_R,KNEE_Y);
    p.lineTo(px+ankleR,ANKLE_Y);
    p.quadraticCurveTo(px+ankleR,HEM_Y-1.4,px+ankleR-4.5,HEM_Y);
    p.lineTo(px-ankleR+4.5,HEM_Y);
    p.quadraticCurveTo(px-ankleR,HEM_Y-1.4,px-ankleR,ANKLE_Y);
    p.lineTo(px-KNEE_R,KNEE_Y);
    p.arc(px,KNEE_Y,KNEE_R,Math.PI,Math.PI*2,false);
    p.closePath();
  };
  // Таз: талия, ровный бок по касательной, округлые бёдра по тем же кругам радиусом
  // HIP_R, мягкая чаша между ног.
  const tracePelvis=()=>{
    ctx.moveTo(153,270);ctx.lineTo(207,270);ctx.lineTo(tanX,tanY);
    ctx.arc(200,HIP_Y,HIP_R,tanA,38*D,false);
    // Округлая выемка между ног уходит ВВЕРХ, в таз: центр арки чуть выше её краёв,
    // поэтому пах не выпирает вниз между штанинами и не тянется щелью до пояса.
    ctx.bezierCurveTo(lowX-5,lowY+4,192,314,187,314);
    ctx.bezierCurveTo(186.2,309.5,183.5,307.5,180,307.5);
    ctx.bezierCurveTo(176.5,307.5,173.8,309.5,173,314);
    ctx.bezierCurveTo(168,314,360-lowX+5,lowY+4,360-lowX,lowY);
    ctx.arc(160,HIP_Y,HIP_R,142*D,Math.PI-tanA,false);
    ctx.lineTo(153,270);
    ctx.closePath();
  };
  const withHip=(side,fn)=>{
    const px=180+side*HIP_X,hip=side<0?(pose.hipL||0):(pose.hipR||0);
    ctx.save();ctx.translate(px,HIP_Y);ctx.rotate(hip);ctx.translate(-px,-HIP_Y);fn(px,side);ctx.restore();
  };
  const withKnee=(side,fn)=>{
    const px=180+side*HIP_X,knee=side<0?(pose.legL||0):(pose.legR||0);
    ctx.save();ctx.translate(px,KNEE_Y);ctx.rotate(knee);ctx.translate(-px,-KNEE_Y);fn(px,side);ctx.restore();
  };
  const pat=item.pattern, hasPat=pat&&pat!=='none'&&pat!=='lace'&&pat!=='bow';
  const drawPat=()=>duDrawPattern(ctx,pat,139,272,82,190,item.c2,item.c3);
  const pelvisPath=()=>{ctx.beginPath();tracePelvis();};
  // 1. Обводка. Сначала рисуем один толстый контур для всех частей таза и штанин.
  // Потом заливка ложится поверх и закрывает внутренние стыки. Поэтому внешний край
  // везде одной толщины: на боку, в паху, на колене и на манжете, без ступенек.
  const OUT_W=9.2;
  ctx.save();ctx.strokeStyle=st;ctx.lineWidth=OUT_W;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.save();ctx.beginPath();ctx.rect(40,270,280,480);ctx.clip();pelvisPath();ctx.stroke();ctx.restore();
  for(const side of [-1,1]) withHip(side,()=>{
    const px=180+side*HIP_X;
    if(isShorts){ctx.beginPath();shortGeom(ctx,px);ctx.stroke();}
    else{
      ctx.beginPath();thighGeom(ctx,px);ctx.stroke();
      withKnee(side,()=>{ctx.beginPath();calfGeom(ctx,px);ctx.stroke();});
    }
  });
  ctx.restore();
  // 2. Заливка и узор поверх обводки. Левая нога рисуется первой, правая ложится
  // поверх неё: в танце передняя нога полностью закрывает заднюю.
  ctx.fillStyle=item.c1;pelvisPath();ctx.fill();
  if(hasPat){ctx.save();pelvisPath();ctx.clip();drawPat();ctx.restore();}
  for(const side of [-1,1]) withHip(side,()=>{
    const px=180+side*HIP_X;
    ctx.fillStyle=item.c1;
    if(isShorts){
      ctx.beginPath();shortGeom(ctx,px);ctx.fill();
      if(hasPat){ctx.save();ctx.beginPath();shortGeom(ctx,px);ctx.clip();drawPat();ctx.restore();}
    }else{
      ctx.beginPath();thighGeom(ctx,px);ctx.fill();
      if(hasPat){ctx.save();ctx.beginPath();thighGeom(ctx,px);ctx.clip();drawPat();ctx.restore();}
      withKnee(side,()=>{
        ctx.beginPath();calfGeom(ctx,px);ctx.fill();
        if(hasPat){ctx.save();ctx.beginPath();calfGeom(ctx,px);ctx.clip();drawPat();ctx.restore();}
      });
    }
  });
  // 3. Детали на штанинах: манжеты, светоотражающие полосы.
  if(!isShorts&&(item.style==='joggers'||item.id==='bt_job_fire')){
    for(const side of [-1,1]) withHip(side,()=>{
      const px=180+side*HIP_X;
      withKnee(side,()=>{
        ctx.save();ctx.beginPath();calfGeom(ctx,px);ctx.clip();
        if(item.style==='joggers'){ctx.fillStyle=item.c2;ctx.strokeStyle=st;ctx.lineWidth=2.25;ctx.beginPath();ctx.roundRect(px-ankleR-1,HEM_Y-11,ankleR*2+2,12,[2,2,5,5]);ctx.fill();ctx.stroke();}
        if(item.id==='bt_job_fire'){ctx.strokeStyle='#f4d244';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(px-16,395);ctx.lineTo(px+16,395);ctx.moveTo(px-16,408);ctx.lineTo(px+16,408);ctx.stroke();ctx.strokeStyle='#fff2bf';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px-16,392);ctx.lineTo(px+16,392);ctx.stroke();}
        ctx.restore();
      });
    });
  }
  ctx.fillStyle=item.c2;ctx.strokeStyle=st;ctx.lineWidth=2.25;ctx.beginPath();ctx.roundRect(153,271,54,10,4);ctx.fill();ctx.stroke();
  if(item.style==='overalls'){ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(158,222,44,55,7);ctx.fill();ctx.stroke();duDrawPattern(ctx,item.pattern,159,226,42,48,item.c2,item.c3);}
  ctx.restore();
}

function duDrawOverallStraps(ctx,item){
  if(item.id==='bt_aj_ov') item={...item,c1:'#8b5a2b',c2:'#ef4444',pattern:'none'};
  ctx.save();ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=9;ctx.lineCap='round';
  for(const x of [160,200]){ctx.beginPath();ctx.moveTo(x,220);ctx.quadraticCurveTo(x+(x<180?-2:2),244,x+(x<180?5:-5),276);ctx.stroke();ctx.strokeStyle=item.c1;ctx.lineWidth=6;ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.arc(x,224,4.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=9;}
  ctx.restore();
}

function duDrawBottom(ctx, item, pose = {}) {
  if (['jeans','pants','joggers','leggings','flarepn','overalls','shorts','bermuda'].includes(item.style)) {
    duDrawAnimatedPants(ctx,item,pose); return;
  }
  ctx.save();
  const st = duOutline(item.c1);
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  const trace = () => {
    ctx.beginPath();
    if (['pleated', 'flared', 'tutu', 'tiered', 'mini', 'midi', 'maxi'].includes(item.style)) {
      const spread = item.style === 'tutu' ? 56 : item.style === 'tiered' ? 52 : item.style === 'maxi' ? 55 : item.style === 'midi' ? 50 : item.style === 'mini' ? 43 : 48;
      const botY = item.style === 'tiered' ? 368 : item.style === 'maxi' ? 436 : item.style === 'midi' ? 382 : item.style === 'mini' ? 328 : 354;
      ctx.moveTo(155, 274); ctx.lineTo(205, 274);
      ctx.quadraticCurveTo(180 + spread + 4, (274 + botY) * 0.5, 180 + spread, botY);
      ctx.quadraticCurveTo(180, botY + 12, 180 - spread, botY);
      ctx.quadraticCurveTo(180 - spread - 4, (274 + botY) * 0.5, 155, 274);
    } else {
      const hemW = item.style === 'flarepn' ? 19 : item.style === 'joggers' ? 13 : item.style === 'leggings' ? 10 : 14;
      ctx.moveTo(155, 274); ctx.lineTo(205, 274);
      ctx.lineTo(213, 314); ctx.lineTo(200 + hemW, 452); ctx.lineTo(200 - hemW, 452);
      ctx.lineTo(184, 326); ctx.lineTo(176, 326);
      ctx.lineTo(160 + hemW, 452); ctx.lineTo(160 - hemW, 452); ctx.lineTo(147, 314);
    }
    ctx.closePath();
  };
  ctx.fillStyle = item.c1; trace(); ctx.fill();
  ctx.save(); trace(); ctx.clip();
  duDrawPattern(ctx, item.pattern, 120, 274, 120, ['pleated', 'flared', 'tutu', 'tiered', 'mini', 'midi', 'maxi'].includes(item.style) ? 180 : item.style === 'bermuda' ? 110 : 182, item.c2, item.c3);
  ctx.restore();
  ctx.strokeStyle = st; trace(); ctx.stroke();

  ctx.fillStyle = item.c2;
  ctx.beginPath(); ctx.roundRect(153, 271, 54, 10, 4); ctx.fill(); ctx.stroke();
  if (item.style === 'pleated') {
    ctx.strokeStyle = 'rgba(30,15,45,0.28)'; ctx.lineWidth = 1.6;
    for (const dx of [-20, -8, 8, 20]) { ctx.beginPath(); ctx.moveTo(180 + dx * 0.6, 281); ctx.lineTo(180 + dx * 1.5, 354); ctx.stroke(); }
  } else if (item.style === 'tiered') {
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.roundRect(138, 316, 84, 11, 5); ctx.fill(); ctx.stroke();
  } else if (item.style === 'joggers') {
    ctx.fillStyle = item.c2; ctx.fillRect(147, 444, 26, 9); ctx.fillRect(187, 444, 26, 9);
  }
  ctx.restore();
}

function duDrawTopTorso(ctx, item, withStaticSleeves = false) {
  ctx.save();
  const st = duOutline(item.c1);
  const longcoat=['longpuffer','furcoat','parka','wintercape','doctorcoat','spacesuit','builderoverall','gardeneroverall','artistapron'].includes(item.style);
  const coatHem={longpuffer:365,furcoat:384,parka:345,duffle:330,ski_jacket:295,wintercape:372,doctorcoat:353,spacesuit:355,builderoverall:350,gardeneroverall:340,firejacket:300,chefcoat:304,policeuniform:304,pilotuniform:302,artistapron:340}[item.style];
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  if (item.style === 'hoodie') {
    ctx.fillStyle = item.c2; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.ellipse(180, 212, 34, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (withStaticSleeves) {
    const isLong = ['hoodie', 'sweater', 'cardigan', 'jacket', 'shirt', 'oversize', 'crophood', 'turtleneck', 'vest', 'poncho','longpuffer','furcoat','parka','duffle','ski_jacket','wintercape','doctorcoat','policeuniform','firejacket','builderoverall','spacesuit','chefcoat','pilotuniform','gardeneroverall','artistapron'].includes(item.style);
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(180 + s * 27, DU_SH_Y); ctx.rotate(-s * 0.3);
      ctx.beginPath(); ctx.roundRect(-9, -4, 18, isLong ? 74 : 28, [9, 9, 5, 5]); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  const trace = () => {
    const bot = coatHem || (item.style === 'hoodie' ? 286 : 278);
    const w = longcoat ? 39 : ['duffle','ski_jacket'].includes(item.style) ? 34 : item.style === 'hoodie' ? 29 : 25;
    ctx.beginPath();
    ctx.moveTo(151, 212); ctx.quadraticCurveTo(180, 224, 209, 212);
    ctx.lineTo(180 + w, bot); ctx.quadraticCurveTo(180, bot + 6, 180 - w, bot);
    ctx.closePath();
  };
  ctx.fillStyle = item.c1; trace(); ctx.fill();
  ctx.save(); trace(); ctx.clip();
  duDrawPattern(ctx, item.pattern, 148, 212, 64, 76, item.c2, item.c3);
  ctx.restore();
  ctx.strokeStyle = st; trace(); ctx.stroke();

  if(longcoat){
    ctx.strokeStyle=item.c2;ctx.lineWidth=2;
    if(item.style==='longpuffer')for(const y of [292,315,338,355]){ctx.beginPath();ctx.moveTo(145,y);ctx.quadraticCurveTo(180,y+7,215,y);ctx.stroke();}
    if(item.style==='furcoat'||item.style==='wintercape'){ctx.fillStyle=item.c2;for(let x=145;x<=215;x+=9){ctx.beginPath();ctx.arc(x,coatHem-3+(x%2)*2,3.2,0,Math.PI*2);ctx.fill();}}
    if(item.style==='parka'){ctx.fillStyle=item.c2;ctx.beginPath();ctx.ellipse(180,219,26,13,0,Math.PI,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(148,350);ctx.lineTo(212,350);ctx.stroke();}
    if(item.style==='duffle'){ctx.fillStyle=item.c3;for(const y of [244,268,292]){ctx.beginPath();ctx.roundRect(175,y,10,4,2);ctx.fill();ctx.beginPath();ctx.moveTo(166,y+2);ctx.lineTo(174,y+2);ctx.stroke();}}
    if(item.style==='ski_jacket'){ctx.fillStyle=item.c2;ctx.fillRect(177,222,6,70);}
  } else if (item.style === 'hoodie') {
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.roundRect(161, 258, 38, 21, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = item.c3 || '#ffffff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(173, 221); ctx.lineTo(172, 242); ctx.moveTo(187, 221); ctx.lineTo(188, 242); ctx.stroke();
  } else if (item.style === 'cardigan' || item.style === 'jacket') {
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.roundRect(171, 219, 18, 59, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c3;
    for (const py of [232, 248, 264]) { ctx.beginPath(); ctx.arc(166, py, 2.7, 0, Math.PI * 2); ctx.fill(); }
  } else if (item.style === 'blouse' || item.style === 'shirt') {
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.moveTo(166, 214); ctx.lineTo(180, 228); ctx.lineTo(194, 214); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (item.pattern === 'bow') duBow(ctx, 180, 229, 7, item.c3, item.c2);
  }
  // Профессиональные фасоны: узнаваемый крой и знаки отличия, а не перекраска обычной футболки.
  if(item.style==='doctorcoat'){
    ctx.fillStyle='#ffffff';ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=1.8;
    ctx.beginPath();ctx.moveTo(158,216);ctx.lineTo(174,225);ctx.lineTo(180,239);ctx.lineTo(168,235);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(202,216);ctx.lineTo(186,225);ctx.lineTo(180,239);ctx.lineTo(192,235);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=item.c2;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(148,322);ctx.lineTo(212,322);ctx.stroke();
    ctx.fillStyle=item.c3;ctx.fillRect(164,244,4,16);ctx.fillRect(158,250,16,4);
    ctx.fillStyle='#72a7c3';for(const py of [274,297,320]){ctx.beginPath();ctx.arc(180,py,2,0,Math.PI*2);ctx.fill();}
  } else if(item.style==='policeuniform'){
    ctx.fillStyle=item.c2;ctx.strokeStyle='#b58a22';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(157,216);ctx.lineTo(174,222);ctx.lineTo(180,237);ctx.lineTo(165,233);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(203,216);ctx.lineTo(186,222);ctx.lineTo(180,237);ctx.lineTo(195,233);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#f1c746';ctx.beginPath();ctx.moveTo(191,240);ctx.lineTo(199,244);ctx.lineTo(198,254);ctx.lineTo(191,260);ctx.lineTo(184,254);ctx.lineTo(183,244);ctx.closePath();ctx.fill();ctx.stroke();
    duStarPath(ctx,191,249,3.3,1.5);ctx.fillStyle='#fff7cf';ctx.fill();
    ctx.fillStyle='#c9a545';for(const py of [268,286]){ctx.beginPath();ctx.arc(175,py,2,0,Math.PI*2);ctx.fill();}
  } else if(item.style==='firejacket'){
    ctx.fillStyle='#f5c942';ctx.strokeStyle='#fff7d5';ctx.lineWidth=1.5;for(const y of [265,290])ctx.fillRect(151,y,58,7);
    ctx.strokeStyle='#fff7d5';ctx.strokeRect(151,265,58,7);ctx.strokeRect(151,290,58,7);
    ctx.fillStyle='#d73a30';ctx.beginPath();ctx.moveTo(166,215);ctx.lineTo(180,228);ctx.lineTo(194,215);ctx.lineTo(186,241);ctx.lineTo(174,241);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff1cf';ctx.fillRect(177,244,6,26);ctx.fillStyle='#f7c746';for(const y of [275,300]){ctx.beginPath();ctx.arc(180,y,2.5,0,Math.PI*2);ctx.fill();}
  } else if(item.style==='builderoverall'){
    ctx.fillStyle=item.c2;ctx.strokeStyle=st;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(155,218);ctx.lineTo(170,220);ctx.lineTo(175,247);ctx.lineTo(185,247);ctx.lineTo(190,220);ctx.lineTo(205,218);ctx.lineTo(210,345);ctx.lineTo(150,345);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=item.c3;ctx.beginPath();ctx.roundRect(164,244,32,35,5);ctx.fill();ctx.stroke();ctx.fillStyle='#8c5a27';for(const x of [168,192]){ctx.beginPath();ctx.arc(x,228,3,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#fff0a9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(171,229);ctx.lineTo(174,247);ctx.moveTo(189,247);ctx.lineTo(192,229);ctx.stroke();
  } else if(item.style==='spacesuit'){
    ctx.strokeStyle=item.c2;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(151,220,58,108,18);ctx.stroke();
    ctx.fillStyle='#dce6fa';ctx.beginPath();ctx.roundRect(164,244,32,38,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#43cae0';ctx.fillRect(169,250,9,8);ctx.fillStyle='#e25262';ctx.beginPath();ctx.arc(188,256,4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.strokeStyle=item.c2;ctx.beginPath();ctx.arc(156,238,6,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(204,238,6,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f1c94f';for(const y of [294,310]){ctx.beginPath();ctx.arc(180,y,2.2,0,Math.PI*2);ctx.fill();}
  } else if(item.style==='chefcoat'){
    ctx.fillStyle='#ffffff';ctx.strokeStyle='#c7d0dc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(158,216);ctx.lineTo(180,229);ctx.lineTo(202,216);ctx.lineTo(208,302);ctx.lineTo(152,302);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=item.c2;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(180,229);ctx.lineTo(180,301);ctx.stroke();ctx.fillStyle=item.c3;for(const y of [239,253,267,281]){ctx.beginPath();ctx.arc(171,y,2.4,0,Math.PI*2);ctx.arc(189,y,2.4,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#d84350';ctx.beginPath();ctx.arc(180,223,4,0,Math.PI*2);ctx.fill();
  } else if(item.style==='pilotuniform'){
    ctx.fillStyle='#8fc9e8';ctx.strokeStyle='#42617f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(159,216);ctx.lineTo(180,225);ctx.lineTo(201,216);ctx.lineTo(209,303);ctx.quadraticCurveTo(180,311,151,303);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#f4d17a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(180,228);ctx.lineTo(180,301);ctx.stroke();ctx.fillStyle='#f4d17a';ctx.beginPath();ctx.roundRect(185,240,15,19,4);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(192.5,249.5,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#42617f';ctx.beginPath();ctx.moveTo(172,216);ctx.lineTo(180,226);ctx.lineTo(188,216);ctx.closePath();ctx.fill();
  } else if(item.style==='gardeneroverall'||item.style==='artistapron'){
    ctx.fillStyle=item.c2;ctx.strokeStyle=st;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(158,219);ctx.lineTo(202,219);ctx.lineTo(210,340);ctx.lineTo(150,340);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=item.c3;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(165,223);ctx.lineTo(169,247);ctx.moveTo(195,223);ctx.lineTo(191,247);ctx.stroke();
    ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(164,254,32,26,4);ctx.fill();ctx.stroke();
    ctx.fillStyle=item.c3;for(const x of [172,188]){ctx.beginPath();ctx.arc(x,262,2,0,Math.PI*2);ctx.fill();}
  }
  if (item.pattern === 'heart') { duHeartPath(ctx, 180, 244, 10); ctx.fillStyle = item.c3; ctx.fill(); }
  if (item.pattern === 'star') { duStarPath(ctx, 180, 244, 10, 4.4); ctx.fillStyle = item.c3; ctx.fill(); }
  ctx.restore();
}

function duDrawDressBody(ctx, item, withStaticSleeves = false) {
  ctx.save();
  const st = duOutline(item.c1);
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  if (withStaticSleeves) {
    ctx.fillStyle = item.style === 'pinafore' ? item.c2 : item.c1; ctx.strokeStyle = st;
    if (item.style === 'longslv') {
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(180 + s * 27, DU_SH_Y); ctx.rotate(-s * 0.3);
        ctx.beginPath(); ctx.roundRect(-8.5, -4, 17, 74, [8, 8, 5, 5]); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (item.style !== 'sundress') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(180 + s * 32, 224, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
  }
  const isBall = item.style === 'ball';
  const isTutu = item.style === 'tutu';
  const skirtW = isBall ? 88 : isTutu ? 66 : item.style === 'tiered' ? 76 : 64;
  const skirtY = isBall ? 436 : isTutu ? 356 : item.style === 'tiered' ? 404 : 382;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(155, 214); ctx.quadraticCurveTo(180, 228, 205, 214);
    ctx.lineTo(201, 274);
    ctx.bezierCurveTo(212 + skirtW * 0.45, (274 + skirtY) * 0.48, 180 + skirtW, skirtY - 34, 180 + skirtW, skirtY);
    ctx.quadraticCurveTo(180, skirtY + 18, 180 - skirtW, skirtY);
    ctx.bezierCurveTo(180 - skirtW, skirtY - 34, 148 - skirtW * 0.45, (274 + skirtY) * 0.48, 159, 274);
    ctx.closePath();
  };
  ctx.fillStyle = item.c1; trace(); ctx.fill();
  ctx.save(); trace(); ctx.clip();
  duDrawPattern(ctx, item.pattern, 180 - skirtW - 2, 274, skirtW * 2 + 4, skirtY - 258, item.c2, item.c3);
  if (isBall || item.pattern === 'lace' || item.style === 'tiered') {
    ctx.fillStyle = item.c2;
    for (let x = 180 - skirtW; x <= 180 + skirtW; x += 20) {
      ctx.beginPath(); ctx.arc(x, skirtY + 2, 11.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = st; trace(); ctx.stroke();

  if (item.style === 'collar') {
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.moveTo(155, 214); ctx.lineTo(180, 238); ctx.lineTo(205, 214); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (item.style === 'tiered') {
    ctx.strokeStyle = item.c2; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(130, 336); ctx.quadraticCurveTo(180, 350, 230, 336); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(114, 376); ctx.quadraticCurveTo(180, 392, 246, 376); ctx.stroke();
  } else if (item.style === 'pinafore') {
    ctx.fillStyle = item.c3;
    ctx.beginPath(); ctx.arc(167, 232, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(193, 232, 4, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = item.c2; ctx.strokeStyle = st; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(155, 268, 50, 12, 5); ctx.fill(); ctx.stroke();
  duBow(ctx, 180, 274, 11, item.c3 || item.c2, item.c2);
  ctx.restore();
}

// ======================== ШЛЯПКИ / УШКИ / КОРОНЫ ========================

function duRainbowHatFill(ctx, item) {
  if (item.pattern !== 'rainbow') return;
  ctx.save(); ctx.clip(); duDrawPattern(ctx, 'rainbow_v', 126, 28, 108, 88); ctx.restore();
}

function duDrawHat(ctx, item) {
  ctx.save();
  const st = duOutline(item.c1);
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  if (item.style === 'sunhat' || item.style === 'cowboy') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.ellipse(180, 106, item.style === 'sunhat' ? 78 : 74, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    if (item.style === 'sunhat') ctx.arc(180, 102, 42, Math.PI, 0);
    else { ctx.moveTo(142, 102); ctx.quadraticCurveTo(154, 56, 180, 70); ctx.quadraticCurveTo(206, 56, 218, 102); }
    ctx.closePath(); ctx.fill(); duRainbowHatFill(ctx, item); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.roundRect(138, 92, 84, 11, 5); ctx.fill(); ctx.stroke();
    if (item.style === 'sunhat') duBow(ctx, 212, 96, 10, item.c3, item.c2);
  } else if (item.style === 'crown' || item.style === 'tiara') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1, 0.55);
    ctx.beginPath();
    ctx.moveTo(146, 98); ctx.lineTo(140, 62); ctx.lineTo(164, 82);
    ctx.lineTo(180, 52); ctx.lineTo(196, 82); ctx.lineTo(220, 62); ctx.lineTo(214, 98);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2; duDiamondPath(ctx, 180, 82, 6, 9); ctx.fill();
    ctx.fillStyle = item.c3 || item.c2;
    ctx.beginPath(); ctx.arc(157, 88, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(203, 88, 4, 0, Math.PI * 2); ctx.fill();
  } else if (item.style === 'party') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.moveTo(150, 96); ctx.lineTo(180, 34); ctx.lineTo(210, 96); ctx.closePath(); ctx.fill(); duRainbowHatFill(ctx, item); ctx.stroke();
    ctx.fillStyle = item.c2;
    for (const [px, py] of [[170, 82], [188, 84], [179, 64]]) { ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = item.c3; ctx.beginPath(); ctx.arc(180, 32, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item.style === 'ponyears' || item.style === 'unicorn' || item.style === 'catears') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = item.style === 'unicorn' ? (item.c3 || '#ffffff') : item.c1;
      ctx.strokeStyle = st;
      ctx.beginPath();
      ctx.moveTo(180 + s * 22, 94);
      ctx.quadraticCurveTo(180 + s * 38, 44, 180 + s * 46, 54);
      ctx.quadraticCurveTo(180 + s * 56, 76, 180 + s * 46, 100);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c2;
      ctx.beginPath();
      ctx.moveTo(180 + s * 28, 92);
      ctx.quadraticCurveTo(180 + s * 40, 62, 180 + s * 45, 70);
      ctx.quadraticCurveTo(180 + s * 48, 82, 180 + s * 42, 96);
      ctx.closePath(); ctx.fill();
    }
    if (item.style === 'unicorn') {
      ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1);
      ctx.beginPath(); ctx.moveTo(170, 90); ctx.lineTo(180, 38); ctx.lineTo(190, 90); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (item.style === 'beret') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.ellipse(188, 88, 50, 22, 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(192, 66); ctx.lineTo(196, 56); ctx.stroke();
    duHeartPath(ctx, 212, 90, 7); ctx.fillStyle = item.c2; ctx.fill();
  } else if (item.style === 'bow') {
    duBow(ctx, 180, 88, 28, item.c1, item.c2);
    if (item.pattern === 'rainbow') duBow(ctx, 180, 88, 16, '#38bdf8', '#ffe047');
  } else if (item.style === 'cap') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.arc(180, 102, 46, Math.PI, 0); ctx.closePath(); ctx.fill();
    if (item.pattern === 'rainbow') { ctx.save(); ctx.clip(); duDrawPattern(ctx, 'rainbow_v', 134, 56, 92, 48); ctx.restore(); }
    ctx.stroke();
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.ellipse(198, 104, 42, 11, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item.style === 'beanie') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.arc(180, 104, 48, Math.PI, 0); ctx.closePath(); ctx.fill(); duRainbowHatFill(ctx, item); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.roundRect(130, 94, 100, 14, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c3; ctx.beginPath(); ctx.arc(180, 52, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item.style === 'floral') {
    for (const [fx, fy, c] of [[144, 100, item.c1], [162, 90, item.c3], [180, 86, item.c2], [198, 90, item.c1], [216, 100, item.c3]]) {
      duFlower(ctx, fx, fy, 12.5, c, '#ffffff');
    }
  } else if (item.style === 'trixie') {
    // Знаменитая высокая остроконечная шляпа фокусницы Трикси!
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.ellipse(180, 104, 80, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(136, 100); ctx.quadraticCurveTo(156, 26, 212, 24);
    ctx.quadraticCurveTo(202, 66, 224, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.roundRect(138, 90, 84, 10, 4); ctx.fill(); ctx.stroke();
    duStarPath(ctx, 174, 70, 10, 4.4); ctx.fill();
    duStarPath(ctx, 198, 48, 6.5, 2.8); ctx.fill();
    duCrescent(ctx, 196, 78, 7, item.c2);
  } else if (item.style === 'headphones') {
    // Большие стильные диджейские наушники DJ Pon-3!
    ctx.strokeStyle = item.c1; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(180, 146, 56, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = item.c2; ctx.strokeStyle = duOutline(item.c1); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(180 + (s === -1 ? -65 : 49), 132, 16, 40, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c3; ctx.beginPath(); ctx.arc(180 + s * 57, 152, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item.style === 'sunband') {
    ctx.strokeStyle = item.c1; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(180, 134, 48, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.strokeStyle = duOutline(item.c3); ctx.lineWidth = 2;
    duStarPath(ctx, 180, 80, 16, 9, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c1; ctx.beginPath(); ctx.arc(180, 80, 7, 0, Math.PI * 2); ctx.fill();
  } else if (item.style === 'chrysalis') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = item.c2; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(156, 98); ctx.quadraticCurveTo(148, 54, 158, 48); ctx.quadraticCurveTo(166, 78, 174, 82);
    ctx.lineTo(180, 42); ctx.lineTo(186, 82);
    ctx.quadraticCurveTo(194, 78, 202, 48); ctx.quadraticCurveTo(212, 54, 204, 98);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2; duDiamondPath(ctx, 180, 84, 5, 8); ctx.fill();
  } else if (item.style === 'starhat') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = st;
    ctx.beginPath(); ctx.ellipse(180, 102, 72, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(138, 98); ctx.quadraticCurveTo(162, 30, 206, 32); ctx.quadraticCurveTo(202, 70, 222, 98); ctx.closePath(); ctx.fill(); ctx.stroke();
    duStarPath(ctx, 178, 78, 11, 5); ctx.fillStyle = item.c2; ctx.fill();
  } else if(item.style==='bigbow'||item.style==='clipstar'){
    const y=item.style==='bigbow'?88:94;ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(180,y);ctx.quadraticCurveTo(137,y-42,134,y-10);ctx.quadraticCurveTo(142,y+16,180,y);ctx.quadraticCurveTo(218,y+16,226,y-10);ctx.quadraticCurveTo(223,y-42,180,y);ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.arc(180,y,8,0,Math.PI*2);ctx.fill();ctx.stroke();if(item.style==='clipstar'){duStarPath(ctx,213,72,9,4);ctx.fillStyle=item.c3;ctx.fill();}
  } else if(item.style==='bucket'||item.style==='beret'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();if(item.style==='bucket'){ctx.moveTo(139,62);ctx.quadraticCurveTo(180,44,221,62);ctx.lineTo(212,98);ctx.quadraticCurveTo(180,108,148,98);ctx.closePath();}else{ctx.ellipse(180,83,45,21,-.1,Math.PI,Math.PI*2);ctx.quadraticCurveTo(218,100,180,101);ctx.closePath();}ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.ellipse(180,99,52,10,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  } else if(item.style==='cathp'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=3;ctx.beginPath();ctx.arc(180,85,43,Math.PI,0);ctx.lineTo(223,98);ctx.quadraticCurveTo(180,110,137,98);ctx.closePath();ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();for(const x of [148,212]){ctx.beginPath();ctx.moveTo(x,82);ctx.lineTo(x-8,52);ctx.lineTo(x+5,76);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.moveTo(x-2,77);ctx.lineTo(x-6,63);ctx.lineTo(x+1,76);ctx.fill();ctx.fillStyle=item.c1;}
  } else if(item.style==='veil'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(180,83,46,14,0,Math.PI,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=item.c2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(140,86);ctx.quadraticCurveTo(130,125,148,154);ctx.moveTo(220,86);ctx.quadraticCurveTo(230,125,212,154);ctx.quadraticCurveTo(180,164,148,154);ctx.stroke();
  } else if(item.style==='witch'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(180,103,68,15,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(136,100);ctx.quadraticCurveTo(157,27,195,28);ctx.quadraticCurveTo(210,27,207,100);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(140,92,80,10,4);ctx.fill();ctx.stroke();duStarPath(ctx,179,67,8,3);ctx.fillStyle=item.c3;ctx.fill();
  } else if(['trapper','ushanka','earmuffs'].includes(item.style)){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;
    if(item.style==='earmuffs'){ctx.strokeStyle=item.c1;ctx.lineWidth=10;ctx.beginPath();ctx.arc(180,133,47,Math.PI*1.12,Math.PI*1.88);ctx.stroke();for(const x of [133,227]){ctx.fillStyle=item.c2;ctx.beginPath();ctx.arc(x,133,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle=st;ctx.stroke();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(x,133,5,0,Math.PI*2);ctx.fill();}}
    else{ctx.beginPath();ctx.arc(180,94,46,Math.PI,0);ctx.lineTo(226,97);ctx.quadraticCurveTo(180,111,134,97);ctx.closePath();ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(137,92,86,12,6);ctx.fill();ctx.stroke();if(item.style==='ushanka'){for(const x of [137,211]){ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(x,83,16,37,7);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(x+2,92,12,18,5);ctx.fill();}}else{ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(180,47,12,0,Math.PI*2);ctx.fill();ctx.stroke();}}
  } else if(item.style==='pombeanie'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(180,100,48,Math.PI,0);ctx.lineTo(228,101);ctx.quadraticCurveTo(180,115,132,101);ctx.closePath();ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(132,94,96,14,7);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;for(const [x,y,r] of [[180,43,13],[169,49,8],[191,49,8]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();}
  } else if(item.style==='winterberet'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(180,85,48,25,-.1,Math.PI,Math.PI*2);ctx.quadraticCurveTo(226,109,180,108);ctx.closePath();ctx.fill();duRainbowHatFill(ctx,item);ctx.stroke();ctx.fillStyle=item.c2;duFlower(ctx,203,77,9,item.c2,item.c3);
  } else if(item.style==='nursecap'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(141,97);ctx.quadraticCurveTo(145,65,180,62);ctx.quadraticCurveTo(215,65,219,97);ctx.quadraticCurveTo(180,109,141,97);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.fillRect(176,73,8,22);ctx.fillRect(169,80,22,8);ctx.fillStyle=item.c3;ctx.beginPath();ctx.ellipse(180,99,48,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  } else if(item.style==='policecap'||item.style==='pilotcap'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(141,93);ctx.quadraticCurveTo(150,52,184,53);ctx.quadraticCurveTo(213,55,219,92);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(180,96,57,10,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.moveTo(171,68);ctx.lineTo(180,60);ctx.lineTo(189,68);ctx.lineTo(186,84);ctx.lineTo(174,84);ctx.closePath();ctx.fill();ctx.stroke();duStarPath(ctx,180,74,5,2.2);ctx.fillStyle=item.c3;ctx.fill();
  } else if(item.style==='firehelmet'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(132,98);ctx.quadraticCurveTo(136,48,176,43);ctx.quadraticCurveTo(211,42,224,88);ctx.quadraticCurveTo(208,101,191,87);ctx.lineTo(181,73);ctx.lineTo(168,88);ctx.quadraticCurveTo(151,105,132,98);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(166,73,28,21,6);ctx.fill();ctx.stroke();duStarPath(ctx,180,82,6,2.8);ctx.fillStyle=item.c3;ctx.fill();
  } else if(item.style==='hardhat'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(132,96);ctx.quadraticCurveTo(137,48,180,45);ctx.quadraticCurveTo(223,48,228,96);ctx.quadraticCurveTo(180,105,132,96);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(127,92,106,11,5);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.fillRect(176,51,8,39);
  } else if(item.style==='spacehelmet'){
    ctx.fillStyle='rgba(159,230,249,.20)';ctx.strokeStyle=item.c2;ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(180,137,58,75,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(180,93,51,Math.PI,0);ctx.lineTo(231,132);ctx.quadraticCurveTo(180,150,129,132);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;for(const x of [131,229]){ctx.beginPath();ctx.arc(x,143,10,0,Math.PI*2);ctx.fill();ctx.stroke();}
  } else if(item.style==='cheftoque'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(145,96);ctx.lineTo(147,76);ctx.bezierCurveTo(142,61,152,49,165,54);ctx.bezierCurveTo(172,34,193,34,199,54);ctx.bezierCurveTo(213,49,221,62,214,77);ctx.lineTo(215,96);ctx.quadraticCurveTo(180,105,145,96);ctx.closePath();ctx.fill();ctx.stroke();ctx.save();ctx.strokeStyle='rgba(135,145,160,.62)';ctx.lineWidth=1.5;for(const x of [159,169,180,191,201]){ctx.beginPath();ctx.moveTo(x,57);ctx.quadraticCurveTo(x-2,72,x,89);ctx.stroke();}ctx.restore();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(143,93,74,12,5);ctx.fill();ctx.stroke();
  } else if(item.style==='piratehat'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.8;ctx.beginPath();ctx.ellipse(180,98,73,15,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(126,93);ctx.quadraticCurveTo(142,35,180,58);ctx.quadraticCurveTo(218,35,234,93);ctx.quadraticCurveTo(180,107,126,93);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(138,87,84,9,4);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(180,72,7,0,Math.PI*2);ctx.fill();ctx.fillStyle=item.c1;ctx.beginPath();ctx.arc(177,71,1.5,0,Math.PI*2);ctx.arc(183,71,1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle=item.c3;ctx.fillRect(176,80,8,2);
  } else if(item.style==='ghosthood'){
    ctx.fillStyle='rgba(244,251,255,.92)';ctx.strokeStyle=st;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(139,111);ctx.quadraticCurveTo(126,71,154,48);ctx.quadraticCurveTo(180,23,206,48);ctx.quadraticCurveTo(234,71,221,111);ctx.quadraticCurveTo(210,99,200,112);ctx.quadraticCurveTo(190,99,180,112);ctx.quadraticCurveTo(170,99,160,112);ctx.quadraticCurveTo(150,99,139,111);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;duStarPath(ctx,180,68,8,3.5);ctx.fill();
  } else if(item.style==='skullcap'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=st;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(180,88,39,Math.PI,0);ctx.lineTo(219,99);ctx.quadraticCurveTo(180,107,141,99);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.ellipse(168,80,5,7,0,0,Math.PI*2);ctx.ellipse(192,80,5,7,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(180,83);ctx.lineTo(176,91);ctx.lineTo(184,91);ctx.closePath();ctx.fill();ctx.strokeStyle=item.c3;ctx.lineWidth=2;for(let x=170;x<=190;x+=5){ctx.beginPath();ctx.moveTo(x,96);ctx.lineTo(x,101);ctx.stroke();}
  }
  ctx.restore();
}

// ======================== СУМОЧКИ / БУСЫ / СЕРЬГИ / АКСЕССУАРЫ ========================

function duDrawBag(ctx, item, handX = 233, handY = 303) {
  ctx.save();
  ctx.translate(handX + 8, handY + 26);
  const st = duOutline(item.c1);
  // Ручка крепится к сумочке: её концы входят внутрь корпуса и скрыты под ним.
  const handleAnchors = {
    butterfly: [8, -1], flower: [8, -2], cloud: [9, -5], sun: [8, 0], star: [7, 1],
    heart: [10, -4], potion: [8, -10], coffin: [7, -12], diamond: [8, -1], bat: [8, -6],
    book: [15, -7], cassette: [14, -9], mail: [14, -7], pumpkin: [6, -6],
  };
  const [hw, hy] = handleAnchors[item.style] || [12, -6];
  ctx.strokeStyle = item.c3 || st; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-hw, hy); ctx.quadraticCurveTo(0, -36, hw, hy); ctx.stroke();
  ctx.fillStyle = item.c1; ctx.strokeStyle = st; ctx.lineWidth = 2.3;
  const maybeRb = () => {
    if (item.pattern !== 'rainbow') return;
    ctx.save(); ctx.clip(); duDrawPattern(ctx, 'rainbow', -24, -18, 48, 46); ctx.restore();
  };
  if (item.style === 'heart') {
    duHeartPath(ctx, 0, 6, 22); ctx.fill(); maybeRb(); ctx.stroke();
    duBow(ctx, 0, -4, 7, item.c2, item.c3);
  } else if (item.style === 'star') {
    duStarPath(ctx, 0, 4, 24, 11); ctx.fill(); maybeRb(); ctx.stroke();
  } else if (item.style === 'cloud') {
    const puffs = [[-12, 6, 11], [0, -1, 14], [12, 6, 11]];
    DU_RAINBOW.slice(0, 4).forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-10 + i * 5, 16, 4, 11); });
    ctx.strokeStyle = st; ctx.lineWidth = 4.6;
    for (const [px, py, pr] of puffs) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(-16, 4, 32, 13, 6); ctx.stroke();
    ctx.fillStyle = item.c1;
    for (const [px, py, pr] of puffs) { ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(-16, 4, 32, 13, 6); ctx.fill();
  } else if (item.style === 'sun') {
    ctx.fillStyle = item.c1; duStarPath(ctx, 0, 5, 22, 13, 10); ctx.fill(); maybeRb(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.arc(0, 5, 9, 0, Math.PI * 2); ctx.fill();
  } else if (item.style === 'moon') {
    ctx.beginPath(); ctx.arc(0, 5, 19, 0, Math.PI * 2); ctx.fill(); maybeRb(); ctx.stroke();
    duCrescent(ctx, -2, 5, 10, item.c3 || '#ffe066');
  } else if (item.style === 'mail') {
    ctx.beginPath(); ctx.roundRect(-21, -12, 42, 30, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2;
    ctx.beginPath(); ctx.moveTo(-20, -11); ctx.lineTo(0, 5); ctx.lineTo(20, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
    duHeartPath(ctx, 0, 5, 6); ctx.fillStyle = item.c3 || '#e11d48'; ctx.fill();
  } else if (item.style === 'butterfly') {
    duButterfly(ctx, 0, 6, 20, item.c1, item.c2);
  } else if (item.style === 'apple') {
    ctx.beginPath(); ctx.arc(0, 6, 18, 0, Math.PI * 2); ctx.fill(); maybeRb(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.ellipse(7, -14, 9, 5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item.style === 'round' || item.style === 'pearl') {
    ctx.beginPath(); ctx.arc(0, 4, 19, 0, Math.PI * 2); ctx.fill(); maybeRb(); ctx.stroke();
    duBow(ctx, 0, -12, 8, item.c2, item.c3);
  } else if (item.style === 'flower') {
    duFlower(ctx, 0, 4, 22, item.c1, item.c3);
  } else if (item.style === 'cat') {
    ctx.beginPath(); ctx.arc(0, 6, 19, 0, Math.PI * 2); ctx.fill(); maybeRb(); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 6, -10); ctx.lineTo(s * 16, -24); ctx.lineTo(s * 18, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#241430';
    ctx.beginPath(); ctx.arc(-6, 4, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, 4, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (item.style === 'diamond') {
    duDiamondPath(ctx, 0, 6, 19, 23); ctx.fill(); maybeRb(); ctx.stroke();
    duDiamondPath(ctx, 0, 6, 9, 12); ctx.fillStyle = item.c2; ctx.fill();
  } else if (item.style === 'book') {
    ctx.beginPath();ctx.roundRect(-22,-15,44,39,5);ctx.fill();maybeRb();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,21);ctx.stroke();
    if(item.id!=='bg_tw_cl'){duStarPath(ctx,-10,1,6,2.5);ctx.fillStyle=item.c2;ctx.fill();}
  } else if (item.style === 'potion') {
    ctx.beginPath();ctx.roundRect(-8,-24,16,12,3);ctx.fillStyle=item.c2;ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-7,-12);ctx.lineTo(-17,0);ctx.lineTo(-17,17);ctx.quadraticCurveTo(0,26,17,17);ctx.lineTo(17,0);ctx.lineTo(7,-12);ctx.closePath();ctx.fillStyle=item.c1;ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(0,9,6,0,Math.PI*2);ctx.fill();
  } else if (item.style === 'coffin') {
    ctx.beginPath();ctx.moveTo(-9,-20);ctx.lineTo(9,-20);ctx.lineTo(20,-7);ctx.lineTo(16,20);ctx.lineTo(-16,20);ctx.lineTo(-20,-7);ctx.closePath();ctx.fill();ctx.stroke();duCrescent(ctx,0,4,9,item.c2);
  } else if (item.style === 'cassette') {
    ctx.beginPath();ctx.roundRect(-22,-16,44,34,5);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(-15,-10,30,8,3);ctx.fill();ctx.stroke();for(const x of [-8,8]){ctx.beginPath();ctx.arc(x,5,5,0,Math.PI*2);ctx.fillStyle=item.c3;ctx.fill();ctx.stroke();}
  } else if (item.style === 'pumpkin') {
    for(const x of [-10,0,10]){ctx.beginPath();ctx.ellipse(x,5,10,19,0,0,Math.PI*2);ctx.fillStyle=item.c1;ctx.fill();ctx.stroke();}ctx.fillStyle=item.c2;ctx.fillRect(-3,-18,6,9);ctx.fillStyle='#241430';for(const x of [-7,7]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-3,6);ctx.lineTo(x+3,6);ctx.closePath();ctx.fill();}
  } else if (item.style === 'bat') {
    ctx.beginPath();ctx.moveTo(-21,-4);ctx.lineTo(-22,-18);ctx.lineTo(-10,-11);ctx.quadraticCurveTo(0,-22,10,-11);ctx.lineTo(22,-18);ctx.lineTo(21,-4);ctx.quadraticCurveTo(0,25,-21,-4);ctx.closePath();ctx.fill();maybeRb();ctx.stroke();
  } else {
    ctx.beginPath(); ctx.roundRect(-20, -14, 40, 34, 9); ctx.fill(); maybeRb(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.roundRect(-18, -12, 36, 14, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c3; ctx.beginPath(); ctx.arc(0, 2, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function duDrawNecklace(ctx, item) {
  ctx.save();
  ctx.strokeStyle = duOutline(item.c1, 0.45); ctx.lineWidth = 1.9;
  if (['pearls', 'beads', 'rainbow', 'pastel_rb'].includes(item.style)) {
    const rb = item.style === 'rainbow' || (item.pattern === 'rainbow' && item.style === 'beads');
    const pal = rb || item.pattern === 'rainbow' ? DU_RAINBOW : DU_PASTEL_RB;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = 0.25 + (i * (Math.PI - 0.5)) / (n - 1);
      ctx.fillStyle = (rb || item.style === 'pastel_rb') ? pal[i % pal.length] : (i % 2 === 0 ? item.c1 : item.c2);
      ctx.beginPath(); ctx.arc(180 + Math.cos(a) * 18.5, 212 + Math.sin(a) * 15, 4.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (item.style === 'royal') {
    ctx.fillStyle = item.c1;
    ctx.beginPath();
    ctx.moveTo(156, 214); ctx.quadraticCurveTo(180, 224, 204, 214);
    ctx.lineTo(198, 232); ctx.lineTo(180, 240); ctx.lineTo(162, 232); ctx.closePath(); ctx.fill(); ctx.stroke();
    duDiamondPath(ctx, 180, 228, 6, 8); ctx.fillStyle = item.c2; ctx.fill();
  } else if (item.style === 'bandana') {
    ctx.fillStyle = item.c1;
    ctx.beginPath(); ctx.moveTo(158, 210); ctx.lineTo(202, 210); ctx.lineTo(180, 238); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (item.style === 'pendant_sun') {
    // Солнце с лучами: ожерелье Селестии и Сансет Шиммер.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.save();
    ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1, 0.5); ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 8;
      const rr = i % 2 === 0 ? 14.5 : 8.5;
      const px = 180 + Math.cos(a) * rr, py = 233 + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.arc(180, 233, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (item.style === 'pendant_moon') {
    // Месяц со звёздочкой: ожерелье принцессы Луны.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    duCrescent(ctx, 178, 232, 11, item.c1);
    ctx.fillStyle = item.c2; duStarPath(ctx, 193, 224, 5.6, 2.4); ctx.fill();
  } else if (item.style === 'pendant_apple') {
    // Яблочко: ожерелье Эпплджек.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.save(); ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1, 0.5); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(180, 234, 8.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.ellipse(188, 222, 5.2, 2.8, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = item.c3 || '#78350f'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(180, 225); ctx.quadraticCurveTo(182, 220, 185, 219); ctx.stroke();
    ctx.restore();
  } else if (item.style === 'pendant_cloud') {
    // Облачко с молнией: ожерелье Радуги Дэш.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.save(); ctx.fillStyle = item.c2; ctx.strokeStyle = 'rgba(70,90,120,0.75)'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(171, 232, 5.6, 0, Math.PI * 2); ctx.arc(180, 228, 7.2, 0, Math.PI * 2); ctx.arc(189, 232, 5.6, 0, Math.PI * 2);
    ctx.roundRect(166, 232, 28, 7, 3.5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c1; ctx.beginPath();
    ctx.moveTo(183, 238); ctx.lineTo(176, 245); ctx.lineTo(181, 245); ctx.lineTo(177, 253); ctx.lineTo(187, 243); ctx.lineTo(182, 243); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (item.style === 'pendant_butterfly') {
    // Бабочка: ожерелье Флаттершай.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.save(); ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1, 0.5); ctx.lineWidth = 1.8;
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(180 + d * 6, 229, 6.4, 4.6, -d * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(180 + d * 4.6, 236, 4.4, 3.4, d * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = item.c2; ctx.beginPath(); ctx.ellipse(180, 233, 1.9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (item.style === 'pendant_note') {
    // Нотка: ожерелье Винил и Октавии.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    duNote(ctx, 180, 232, 13, item.c1);
    ctx.fillStyle = item.c2; duStarPath(ctx, 193, 224, 4.6, 2); ctx.fill();
  } else if (item.style === 'pendant_balloon') {
    // Воздушный шарик: ожерелье Пинки Пай.
    ctx.strokeStyle = item.c3 || item.c1; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(180, 208, 19, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.save(); ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1, 0.5); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(180, 232, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(177, 242); ctx.lineTo(183, 242); ctx.lineTo(180, 247); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = item.c2; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(180, 247); ctx.quadraticCurveTo(174, 252, 180, 256); ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = item.c1; ctx.lineWidth = item.style === 'choker' ? 5 : 2.6;
    ctx.beginPath(); ctx.arc(180, item.style === 'choker' ? 202 : 210, 17, 0.25, Math.PI - 0.25); ctx.stroke();
    if (item.style === 'layered') { ctx.beginPath(); ctx.arc(180, 212, 22, 0.35, Math.PI - 0.35); ctx.stroke(); }
    if (item.style === 'pendant_h') { duHeartPath(ctx, 180, 231, 7.5); ctx.fillStyle = item.c2; ctx.fill(); }
    else if (item.style === 'pendant_d') { duDiamondPath(ctx, 180, 232, 6, 8.5); ctx.fillStyle = item.c2; ctx.fill(); }
    else if (item.style === 'pendant_s') { duStarPath(ctx, 180, 232, 8.5, 3.8); if (item.pattern === 'rainbow') { const g = ctx.createLinearGradient(171, 232, 189, 232); DU_RAINBOW.forEach((c, i) => g.addColorStop(i / (DU_RAINBOW.length - 1), c)); ctx.fillStyle = g; } else ctx.fillStyle = item.c1; ctx.fill(); }
    else if (item.style === 'triple') {
      for (const dx of [-10, 0, 10]) { duDiamondPath(ctx, 180 + dx, 228 + (dx === 0 ? 4 : 0), 4.5, 6.8); ctx.fillStyle = item.c2; ctx.fill(); }
    } else if (item.style === 'flowers') {
      for (const dx of [-11, 0, 11]) duFlower(ctx, 180 + dx, 226 + (dx === 0 ? 4 : 0), 5.6, item.c1, item.c3);
    } else if (item.style === 'choker') duBow(ctx, 180, 218, 6.2, item.c2, item.c3);
  }
  ctx.restore();
}

/**
 * Серьги: гвоздик-основа в мочке уха (x = 180 ± 55, y = 160) и крупная
 * подвеска, которая спускается к шее. Рисуются поверх передних волос,
 * поэтому видны даже при чёлке, закрывающей уши. `opts.lineScale` уменьшает
 * толщину обводки в миниатюрах (геометрия остаётся той же).
 */
function duDrawEarrings(ctx, item, opts = {}) {
  const k = opts.lineScale || 1;
  const c1 = item.c1 || '#e8c462', c2 = item.c2 || '#ffffff';
  const dark = duOutline(c1, 0.5);
  const rainbow = item.pattern === 'rainbow';
  const lw = 1.3 * k;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // В миниатюре пара сдвинута ближе друг к другу, чтобы серёжки были крупнее.
  const spread = opts.spread ?? 55;
  for (const s of [-1, 1]) {
    const ex = 180 + s * spread, ey = 160, cy = ey + 14;
    const grad = rainbow ? ctx.createLinearGradient(ex - 10, ey, ex + 10, cy + 10) : null;
    if (grad) DU_RAINBOW.forEach((c, i) => grad.addColorStop(i / (DU_RAINBOW.length - 1), c));
    // Гвоздик в мочке уха.
    ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(ex, ey, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(ex - 0.9, ey - 1.0, 0.9, 0, Math.PI * 2); ctx.fill();
    // Короткое звено цепочки до подвески.
    if (!['hoop', 'flower', 'cherry'].includes(item.style)) {
      ctx.strokeStyle = dark; ctx.lineWidth = 1.2 * k;
      ctx.beginPath(); ctx.moveTo(ex, ey + 2.8); ctx.lineTo(ex, ey + 6.8); ctx.stroke();
    }
    if (item.style === 'hoop') {
      ctx.strokeStyle = dark; ctx.lineWidth = 5.6 * k;
      ctx.beginPath(); ctx.arc(ex, ey + 11.4, 8.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = grad || c1; ctx.lineWidth = 3.6 * k;
      ctx.beginPath(); ctx.arc(ex, ey + 11.4, 8.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.1 * k;
      ctx.beginPath(); ctx.arc(ex, ey + 11.4, 8.2, -2.4, -1.7); ctx.stroke();
    } else if (item.style === 'heart') {
      duHeartPath(ctx, ex, cy + 0.6, 10.4);
      ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = lw; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.ellipse(ex - 4.0, cy - 3.6, 2.4, 1.2, -0.6, 0, Math.PI * 2); ctx.fill();
    } else if (item.style === 'star') {
      duStarPath(ctx, ex, cy + 1.0, 11.0, 5.2);
      ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = lw; ctx.fill(); ctx.stroke();
      ctx.fillStyle = c2; ctx.strokeStyle = duOutline(c2, 0.45); ctx.lineWidth = 0.8 * k;
      ctx.beginPath(); ctx.arc(ex, cy + 1.0, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(ex - 0.7, cy + 0.3, 0.8, 0, Math.PI * 2); ctx.fill();
    } else if (item.style === 'diamond') {
      duDiamondPath(ctx, ex, cy + 1.0, 7.4, 11.6);
      ctx.fillStyle = grad || c1; ctx.fill();
      ctx.beginPath(); ctx.moveTo(ex, cy + 1.0 - 11.6); ctx.lineTo(ex + 7.4, cy + 1.0); ctx.lineTo(ex - 7.4, cy + 1.0); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
      duDiamondPath(ctx, ex, cy + 1.0, 7.4, 11.6); ctx.strokeStyle = dark; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.9 * k;
      ctx.beginPath(); ctx.moveTo(ex - 4.6, cy + 0.2); ctx.lineTo(ex, cy - 6.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex - 7.4, cy + 1.0); ctx.lineTo(ex + 7.4, cy + 1.0); ctx.stroke();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(ex, cy - 1.2, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (item.style === 'moon') {
      duCrescent(ctx, ex, cy, 9.6, dark);
      duCrescent(ctx, ex - 0.4, cy + 0.4, 8.4, grad || c1);
      duStarPath(ctx, ex + 4.2, cy - 4.4, 3.6, 1.6);
      ctx.fillStyle = c2; ctx.fill(); ctx.strokeStyle = duOutline(c2, 0.45); ctx.lineWidth = 0.8 * k; ctx.stroke();
    } else if (item.style === 'flower') {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.15 * k;
        ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 6.0, cy + Math.sin(a) * 6.0, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = c2; ctx.strokeStyle = duOutline(c2, 0.45); ctx.lineWidth = 1.0 * k;
      ctx.beginPath(); ctx.arc(ex, cy, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(ex - 1.0, cy - 1.0, 0.9, 0, Math.PI * 2); ctx.fill();
    } else if (item.style === 'cherry') {
      const sg = duOutline(c2, 0.35);
      ctx.strokeStyle = sg; ctx.lineWidth = 1.8 * k;
      ctx.beginPath(); ctx.moveTo(ex, ey + 3); ctx.quadraticCurveTo(ex - 2.4, ey + 7, ex - 4.2, ey + 13.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex, ey + 3); ctx.quadraticCurveTo(ex + 3.2, ey + 8, ex + 4.6, ey + 14.6); ctx.stroke();
      ctx.fillStyle = c2; ctx.strokeStyle = sg; ctx.lineWidth = 1.0 * k;
      ctx.beginPath(); ctx.ellipse(ex + 4.6, ey + 4.2, 4.0, 2.2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const [bx, by] of [[ex - 4.6, ey + 17.2], [ex + 4.8, ey + 18.4]]) {
        ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(bx, by, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.arc(bx - 1.4, by - 1.5, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (item.style === 'bow') {
      const by = ey + 11.4;
      ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.1 * k;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(ex + d * 1.4, by + 1.2); ctx.lineTo(ex + d * 4.8, by + 9.6); ctx.lineTo(ex + d * 1.2, by + 8.0); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      duBow(ctx, ex, by, 8.4, c1, c2);
      ctx.fillStyle = c2; ctx.strokeStyle = dark; ctx.lineWidth = 0.9 * k;
      ctx.beginPath(); ctx.arc(ex, by, 1.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (item.style === 'pearl') {
      for (const [dy, r] of [[9.2, 3.2], [14.6, 3.9], [20.4, 4.6]]) {
        ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = dark; ctx.lineWidth = 1.15 * k;
        ctx.beginPath(); ctx.arc(ex, ey + dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex - r * 0.32, ey + dy - r * 0.36, r * 0.34, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Круглая подвеска по умолчанию.
      ctx.fillStyle = grad || c1; ctx.strokeStyle = dark; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(ex, cy + 0.4, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(ex, cy + 0.4, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(ex - 2.2, cy - 1.6, 1.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Украшения для запястья (браслеты и часы). Рисуются в локальных координатах
 * предплечья той же цепочки трансформаций, что у duDrawArm: плечо -> локоть ->
 * предплечье. Запястье на y = DU_WRIST_Y, ширина предплечья 16 (x от -8 до 8).
 */
const DU_WRIST_Y = 34;

function duWristPoint(a, rx = 9.1, ry = 3.2) {
  return [Math.cos(a) * rx, DU_WRIST_Y + Math.sin(a) * ry];
}

function duWristBand(ctx, y, opts = {}) {
  const { rx = 9.3, ry = 3.1, color = '#e8c462', width = 3 } = opts;
  ctx.lineCap = 'round';
  ctx.strokeStyle = duOutline(color, 0.5);
  ctx.lineWidth = width + 2.2;
  ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
}

function duDrawBraceletLocal(ctx, item) {
  const c1 = item.c1 || '#e8c462', c2 = item.c2 || '#ffffff', c3 = item.c3 || c1;
  const dark = duOutline(c1, 0.5);
  const s = item.style;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (s === 'gold') {
    duWristBand(ctx, DU_WRIST_Y - 3.2, { rx: 9.3, ry: 3.0, color: c2, width: 2.4 });
    duWristBand(ctx, DU_WRIST_Y + 3.2, { rx: 9.3, ry: 3.0, color: c1, width: 2.4 });
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y - 3.2, 9.3, 3.0, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.setLineDash([]);
  } else if (s === 'pearl') {
    ctx.strokeStyle = dark; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.0, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i <= 6; i++) {
      const [x, y] = duWristPoint(Math.PI * 0.08 + Math.PI * 0.84 * (i / 6), 9.0, 3.2);
      ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = c1; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 0.8, y - 0.9, 0.9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s === 'charm') {
    duWristBand(ctx, DU_WRIST_Y - 1, { rx: 9.2, ry: 3.0, color: c1, width: 1.2 });
    [[-4.6, 'star', c2], [0, 'heart', c3], [4.6, 'flower', c2]].forEach(([dx, kind, col]) => {
      const y = DU_WRIST_Y + 2.6;
      ctx.strokeStyle = dark; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx, y + 4); ctx.stroke();
      if (kind === 'star') { duStarPath(ctx, dx, y + 7.4, 3.6, 1.7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.stroke(); }
      else if (kind === 'heart') { duHeartPath(ctx, dx, y + 7.6, 4.2); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
      else duFlower(ctx, dx, y + 8.4, 3.6, col, c1);
    });
  } else if (s === 'ribbon') {
    duWristBand(ctx, DU_WRIST_Y, { rx: 9.2, ry: 3.2, color: c1, width: 5.6 });
    const bx = 8.4, by = DU_WRIST_Y + 1.2;
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + 6.5, by - 5, bx + 7, by + 1.5, bx + 0.8, by + 1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + 5, by + 1, bx + 5.2, by + 6.4, bx - 0.2, by + 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(bx, by + 1, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (s === 'bangle') {
    duWristBand(ctx, DU_WRIST_Y, { rx: 9.4, ry: 3.2, color: c1, width: 6.2 });
    ctx.strokeStyle = c2; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y - 0.7, 9.4, 2.5, 0, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (s === 'beads') {
    const pal = [c1, c2, c3, '#ff5ca8', '#38bdf8', '#ffe047'];
    ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.0, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i <= 8; i++) {
      const [x, y] = duWristPoint(Math.PI * 0.06 + Math.PI * 0.88 * (i / 8), 9.0, 3.2);
      const col = pal[i % pal.length];
      ctx.fillStyle = col; ctx.strokeStyle = duOutline(col, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 0.7, y - 0.8, 0.8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s === 'chain') {
    duWristBand(ctx, DU_WRIST_Y - 2.4, { rx: 9.2, ry: 3.0, color: c1, width: 1.5 });
    duWristBand(ctx, DU_WRIST_Y + 2.4, { rx: 9.2, ry: 3.0, color: c2, width: 1.5 });
    ctx.strokeStyle = c2; ctx.lineWidth = 1.1; ctx.setLineDash([2, 2.4]);
    ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.2, 3.0, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  } else if (s === 'cuff') {
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-9.2, DU_WRIST_Y - 6, 18.4, 12, 3.5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c2; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-9, DU_WRIST_Y - 2.6); ctx.lineTo(9, DU_WRIST_Y - 2.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, DU_WRIST_Y + 2.6); ctx.lineTo(9, DU_WRIST_Y + 2.6); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(0, DU_WRIST_Y, 2, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.roundRect(-8, DU_WRIST_Y - 5.2, 16, 2, 1); ctx.fill();
  } else if (s === 'friendship') {
    [c1, c2, c3].forEach((col, i) => {
      ctx.strokeStyle = duOutline(col, 0.45); ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y + (i - 1) * 2.5, 9.2, 3.0, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y + (i - 1) * 2.5, 9.2, 3.0, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    });
  } else if (s === 'tennis') {
    duWristBand(ctx, DU_WRIST_Y, { rx: 9.3, ry: 3.1, color: c1, width: 2.0 });
    for (let i = 0; i <= 6; i++) {
      const [x, y] = duWristPoint(Math.PI * 0.05 + Math.PI * 0.9 * (i / 6), 9.3, 3.1);
      duDiamondPath(ctx, x, y, 1.5, 1.9); ctx.fillStyle = c2; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7; ctx.stroke();
    }
  } else if (s === 'hearts') {
    duWristBand(ctx, DU_WRIST_Y - 1, { rx: 9.2, ry: 3.0, color: c1, width: 1.0 });
    for (let i = 0; i < 5; i++) {
      const [x, y] = duWristPoint(Math.PI * 0.12 + Math.PI * 0.76 * (i / 4), 9.2, 3.0);
      duHeartPath(ctx, x, y + 1.6, 3.4); ctx.fillStyle = i % 2 ? c2 : c3; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 0.9; ctx.stroke();
    }
  } else if (s === 'flowers') {
    ctx.strokeStyle = '#4f9e53'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.1, 3.1, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8edb86'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.1, 3.1, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const [x, y] = duWristPoint(Math.PI * 0.16 + Math.PI * 0.68 * (i / 3), 9.1, 3.1);
      duFlower(ctx, x, y + 2.4, 3.6, i % 2 ? c2 : '#ffffff', c3);
    }
  } else if (s === 'butterfly') {
    duWristBand(ctx, DU_WRIST_Y - 1.4, { rx: 9.2, ry: 3.0, color: c1, width: 1.0 });
    [-6.4, 0, 6.4].forEach((dx, i) => {
      const y = DU_WRIST_Y + (i === 1 ? 3.2 : 1.8);
      ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx, y + 2.6); ctx.stroke();
      const w = i === 1 ? 4.6 : 3.2;
      ctx.fillStyle = c2; ctx.strokeStyle = dark; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(dx - w * 0.62, y + 5, w * 0.72, w * 0.55, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(dx + w * 0.62, y + 5, w * 0.72, w * 0.55, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(dx, y + 4.8, w * 0.24, 0, Math.PI * 2); ctx.fill();
    });
  } else if (s === 'spiral') {
    for (let i = 0; i < 4; i++) {
      const y = DU_WRIST_Y - 5.4 + i * 3.4;
      ctx.strokeStyle = duOutline(i % 2 ? c2 : c1, 0.5); ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, y, 9.2, 2.9, 0, Math.PI * 0.04, Math.PI * 0.96); ctx.stroke();
      ctx.strokeStyle = i % 2 ? c2 : c1; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, y, 9.2, 2.9, 0, Math.PI * 0.04, Math.PI * 0.96); ctx.stroke();
    }
  } else if (s === 'braided') {
    [c1, c2].forEach((col, k) => {
      ctx.strokeStyle = duOutline(col, 0.45); ctx.lineWidth = 4.2; ctx.setLineDash([4.6, 4.6]); ctx.lineDashOffset = k * 4.6;
      ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y + (k ? 1.2 : -1.2), 9.2, 3.0, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.setLineDash([4.6, 4.6]); ctx.lineDashOffset = k * 4.6;
      ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y + (k ? 1.2 : -1.2), 9.2, 3.0, 0, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    ctx.fillStyle = c3 || '#ffffff'; ctx.strokeStyle = dark; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(8.6, DU_WRIST_Y, 1.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (s === 'cord') {
    duWristBand(ctx, DU_WRIST_Y, { rx: 9.2, ry: 3.1, color: c1, width: 2.4 });
    ctx.strokeStyle = c1; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(8.6, DU_WRIST_Y + 0.6); ctx.quadraticCurveTo(13, DU_WRIST_Y + 3, 11.6, DU_WRIST_Y + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8.6, DU_WRIST_Y + 0.6); ctx.quadraticCurveTo(12, DU_WRIST_Y + 1, 13.4, DU_WRIST_Y + 5.4); ctx.stroke();
    ctx.fillStyle = c2; ctx.strokeStyle = dark; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(8.6, DU_WRIST_Y + 0.4, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    duWristBand(ctx, DU_WRIST_Y, { rx: 9.2, ry: 3.1, color: c1, width: 3.4 });
  }
  ctx.restore();
}

/**
 * Общий источник формы часов: и миниатюра каталога, и часы на руке рисуют
 * корпус и циферблат через duDrawWatchFace по этим параметрам.
 */
const DU_WATCH_SPECS = Object.freeze({
  classic: { shape: 'round',   r: 8.4,  dial: 5.6 },
  square:  { shape: 'rect',    w: 16.2, h: 18.2, dialW: 12.1, dialH: 14.1 },
  sport:   { shape: 'cushion', r: 9.6,  dial: 5.9 },
  heart:   { shape: 'heart',   s: 10.4, dial: 4.2 },
});

/** Корпус, циферблат и стрелки часов выбранного фасона. `k` — множитель толщины линий. */
function duDrawWatchFace(ctx, item, cx, cy, k = 1) {
  const spec = DU_WATCH_SPECS[item.style] || DU_WATCH_SPECS.classic;
  const c1 = item.c1 || '#e8c462', c2 = item.c2 || '#5a4660';
  const dark = duOutline(c1, 0.5);
  const lite = lerpColor(c1, '#ffffff', 0.45);
  const dialC = '#fffdf8', rim = 'rgba(110, 80, 55, 0.38)';
  const hands = (h, hr, y0 = cy) => {
    ctx.strokeStyle = '#3d2b3f'; ctx.lineCap = 'round'; ctx.lineWidth = 1.1 * k;
    ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, y0 - h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx + hr, y0 + hr * 0.6); ctx.stroke();
    ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(cx, y0, 1.0, 0, Math.PI * 2); ctx.fill();
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (spec.shape === 'rect') {
    // square: прямоугольный корпус с фаской, угловыми заклёпками и головкой.
    const x = cx - spec.w / 2, y = cy - spec.h / 2;
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.15 * k;
    ctx.beginPath(); ctx.roundRect(x, y, spec.w, spec.h, 3.4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = lite; ctx.lineWidth = 1.0 * k;
    ctx.beginPath(); ctx.moveTo(x + 3.6, y + 1.8); ctx.lineTo(x + spec.w - 3.6, y + 1.8); ctx.stroke();
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 0.95 * k;
    ctx.beginPath(); ctx.roundRect(x + spec.w - 0.2, cy - 2.2, 2.6, 4.4, 1.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dialC; ctx.strokeStyle = rim; ctx.lineWidth = 0.8 * k;
    ctx.beginPath(); ctx.roundRect(cx - spec.dialW / 2, cy - spec.dialH / 2, spec.dialW, spec.dialH, 2.0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.arc(cx + dx * (spec.dialW / 2 - 2.0), cy + dy * (spec.dialH / 2 - 2.0), 0.62, 0, Math.PI * 2); ctx.fill();
    }
    hands(4.6, 2.8);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.0 * k;
    ctx.beginPath(); ctx.moveTo(cx - 3.6, cy - 4.8); ctx.lineTo(cx - 1.2, cy - 5.8); ctx.stroke();
  } else if (spec.shape === 'cushion') {
    // sport: массивный скруглённый корпус, широкий безель и тёмный экран.
    const r = spec.r;
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.roundRect(cx - r, cy - r * 0.96, r * 2, r * 1.92, r * 0.62); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 0.95 * k;
    ctx.beginPath(); ctx.roundRect(cx - 2.4, cy - r * 0.96 - 2.0, 4.8, 3.2, 1.2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(cx - 2.4, cy + r * 0.96 - 1.2, 4.8, 3.2, 1.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.strokeStyle = duOutline(c2, 0.45); ctx.lineWidth = 0.8 * k;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8 * k;
    ctx.beginPath(); ctx.arc(cx, cy, spec.dial, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.roundRect(cx - 3.6, cy - 3.4, 7.2, 2.0, 1.0); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - 3.6, cy + 0.4, 4.9, 1.8, 0.9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(cx + 2.4, cy + 1.3, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.0 * k;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, -2.5, -1.7); ctx.stroke();
  } else if (spec.shape === 'heart') {
    // heart: корпус-сердечко, круглый циферблат и маленькая головка.
    duHeartPath(ctx, cx, cy + 0.8, spec.s);
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.2 * k; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - spec.s * 0.48, cy - spec.s * 0.42, 1.9, 1.1, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c2; ctx.strokeStyle = duOutline(c2, 0.45); ctx.lineWidth = 0.9 * k;
    ctx.beginPath(); ctx.arc(cx + spec.s * 0.92, cy - spec.s * 0.12, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dialC; ctx.strokeStyle = rim; ctx.lineWidth = 0.8 * k;
    ctx.beginPath(); ctx.arc(cx, cy - 0.2, spec.dial, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (spec.dial - 1.0), cy - 0.2 + Math.sin(a) * (spec.dial - 1.0), 0.55, 0, Math.PI * 2); ctx.fill();
    }
    hands(3.1, 1.9, cy - 0.2);
  } else {
    // classic: круглый корпус с безелем, рисками на 12/3/6/9 и головкой.
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.arc(cx, cy, spec.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = lite; ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.arc(cx, cy, spec.r * 0.79, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c1; ctx.strokeStyle = dark; ctx.lineWidth = 0.95 * k;
    ctx.beginPath(); ctx.roundRect(cx + spec.r - 0.4, cy - 1.8, 2.6, 3.6, 1.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dialC; ctx.strokeStyle = rim; ctx.lineWidth = 0.8 * k;
    ctx.beginPath(); ctx.arc(cx, cy, spec.dial, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, big = i % 3 === 0;
      const rr = spec.dial - (big ? 1.0 : 0.8);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, big ? 0.62 : 0.38, 0, Math.PI * 2); ctx.fill();
    }
    hands(4.1, 2.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.0 * k;
    ctx.beginPath(); ctx.arc(cx, cy, spec.dial * 0.66, -2.45, -1.65); ctx.stroke();
  }
  ctx.restore();
}

function duDrawWatchLocal(ctx, item, k = 1) {
  const c2 = item.c2 || '#5a4660';
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Ремешок вокруг запястья: лёгкий, чтобы не спорил с корпусом.
  ctx.strokeStyle = duOutline(c2, 0.5); ctx.lineWidth = 5.6 * k;
  ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.0, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = c2; ctx.lineWidth = 3.8 * k;
  ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.0, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.0 * k;
  ctx.beginPath(); ctx.ellipse(0, DU_WRIST_Y, 9.0, 2.8, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  // Корпус и циферблат по общей форме фасона.
  duDrawWatchFace(ctx, item, 0, DU_WRIST_Y + 0.9, k);
  ctx.restore();
}

function duDrawJewelryArm(ctx, item, side, angle, elbowAngle = 0, kind = item?.kind) {
  if (!item) return;
  // Та же цепочка трансформаций, что в duDrawArm: плечо -> локоть -> предплечье.
  ctx.save();
  ctx.translate(180 + side * 27, DU_SH_Y);
  ctx.rotate(angle);
  ctx.translate(0, 39);
  ctx.rotate(elbowAngle || 0);
  // Вид украшения передаётся явно: у вещей из каталога часов нет поля kind.
  if (kind === 'watch' || item.kind === 'watch') duDrawWatchLocal(ctx, item);
  else duDrawBraceletLocal(ctx, item);
  ctx.restore();
}

function duDrawJewelryThumb(ctx, item) {
  ctx.save();
  // Узкое предплечье как ориентир, чтобы браслет было видно в миниатюре.
  ctx.fillStyle = '#ffe8d8'; ctx.strokeStyle = '#b37a5b'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-8.2, 6, 16.4, 60, 8); ctx.fill(); ctx.stroke();
  // В миниатюре геометрия та же, но обводка тоньше: рамка 30 единиц увеличена в
  // 2.67 раза, поэтому толстые линии съедали бы фасон часов.
  if (item.kind === 'watch') duDrawWatchLocal(ctx, item, 0.62);
  else duDrawBraceletLocal(ctx, item);
  ctx.restore();
}

function duDrawAccessoryBack(ctx, item, flap = 0) {
  ctx.save();
  if (item.style === 'cape' || item.style === 'trixiecape') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1); ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(146, 212); ctx.lineTo(214, 212);
    ctx.quadraticCurveTo(264, 332, 280, 440); ctx.quadraticCurveTo(180, 460, 80, 440);
    ctx.quadraticCurveTo(96, 332, 146, 212); ctx.closePath(); ctx.fill();
    if (item.style === 'trixiecape') {
      ctx.save(); ctx.clip();
      duDrawPattern(ctx, 'stars', 80, 220, 200, 240, item.c2, item.c2);
      ctx.restore();
      ctx.stroke();
      // Высокий волшебный воротник и золотая звезда-застёжка!
      ctx.fillStyle = item.c1;
      ctx.beginPath();
      ctx.moveTo(144, 214); ctx.lineTo(126, 174); ctx.lineTo(164, 198);
      ctx.lineTo(196, 198); ctx.lineTo(234, 174); ctx.lineTo(216, 214);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c2; duStarPath(ctx, 180, 216, 9, 4); ctx.fill();
    } else {
      ctx.stroke();
    }
  } else if (item.style === 'pegasus') {
    // Роскошные пышные крылья пегаса/аликорна с перьями!
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(180 + s * 22, 240);
      ctx.rotate(-s * flap);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = item.pattern === 'rainbow' ? DU_RAINBOW[i] : item.c1;
        ctx.strokeStyle = duOutline(item.c2 || item.c1, 0.42); ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(s * (46 - i * 4), -22 + i * 16, 48 - i * 6, 13.5, s * (-0.38 + i * 0.24), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  } else if (item.style === 'wings') {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(180 + s * 18, 244); ctx.rotate(-s * flap);
      ctx.fillStyle = item.c1; ctx.strokeStyle = item.c2; ctx.lineWidth = 3; ctx.globalAlpha = 0.86;
      ctx.beginPath(); ctx.ellipse(s * 50, -12, 54, 28, -s * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c2;
      ctx.beginPath(); ctx.ellipse(s * 38, 28, 36, 20, s * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if(item.style==='batwings'){
    for(const side of [-1,1]){ctx.fillStyle=item.c1;ctx.strokeStyle=item.c2;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(180,236);ctx.quadraticCurveTo(180+side*34,198,180+side*62,211);ctx.lineTo(180+side*82,197);ctx.lineTo(180+side*76,226);ctx.lineTo(180+side*94,235);ctx.quadraticCurveTo(180+side*56,270,180+side*18,259);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle=item.c2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(180,241);ctx.lineTo(180+side*72,218);ctx.stroke();}
  } else if(item.style==='backpack'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(142,230,76,92,17);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(151,275,58,38,10);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3||'#fff';ctx.beginPath();ctx.roundRect(162,242,36,13,6);ctx.fill();ctx.stroke();ctx.strokeStyle=item.c2;ctx.lineWidth=5;for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(145+side*2,239);ctx.quadraticCurveTo(128+side*4,264,148+side*4,289);ctx.stroke();}
  } else if(item.style==='oxygenpack'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.5;
    for(const x of [143,217]){ctx.beginPath();ctx.roundRect(x-12,225,24,91,10);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(x-8,236,16,62,7);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.fillRect(x-4,226,8,8);}
    ctx.strokeStyle=item.c3;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(143,233);ctx.quadraticCurveTo(180,205,217,233);ctx.stroke();ctx.beginPath();ctx.moveTo(143,306);ctx.lineTo(217,306);ctx.stroke();
  }
  ctx.restore();
}

function duDrawAccessoryFront(ctx, item, handX = 127, handY = 303, handRotation = 0) {
  ctx.save();
  if (item.slot === 'glasses') {
    if(item.style==='piratepatch'){
      ctx.strokeStyle=item.c1;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(132,144);ctx.lineTo(164,144);ctx.moveTo(164,144);ctx.lineTo(176,137);ctx.stroke();ctx.fillStyle=item.c1;ctx.beginPath();ctx.ellipse(164,149,10,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;duStarPath(ctx,164,149,4,2);ctx.fill();ctx.restore();return;
    }
    if (item.style === 'visor') {
      // Знаменитые широкие диджейские очки-визор DJ Pon-3!
      ctx.fillStyle = item.c2; ctx.strokeStyle = item.c1; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(138, 138); ctx.lineTo(222, 138); ctx.lineTo(216, 159);
      ctx.lineTo(186, 155); ctx.lineTo(180, 149); ctx.lineTo(174, 155); ctx.lineTo(144, 159);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(150, 144); ctx.lineTo(164, 144); ctx.moveTo(196, 144); ctx.lineTo(210, 144); ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.strokeStyle = item.c1; ctx.fillStyle = item.c2; ctx.lineWidth = 3.1;
    for (const s of [-1, 1]) {
      const gx = 180 + s * 21; const gy = 149;
      ctx.globalAlpha = 0.56;
      if (item.style === 'heart') { duHeartPath(ctx, gx, gy + 2, 16); ctx.fill(); }
      else if (item.style === 'star') { duStarPath(ctx, gx, gy, 18, 9); ctx.fill(); }
      else if (item.style === 'cool') {
        ctx.beginPath(); ctx.moveTo(gx - s * 14, gy - 6); ctx.lineTo(gx + s * 20, gy - 12);
        ctx.lineTo(gx + s * 14, gy + 10); ctx.lineTo(gx - s * 12, gy + 6); ctx.closePath(); ctx.fill();
      } else { ctx.beginPath(); ctx.ellipse(gx, gy, 16, 13, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (item.style === 'heart') { duHeartPath(ctx, gx, gy + 2, 16); ctx.stroke(); }
      else if (item.style === 'star') { duStarPath(ctx, gx, gy, 18, 9); ctx.stroke(); }
      else if (item.style === 'cool') {
        ctx.beginPath(); ctx.moveTo(gx - s * 14, gy - 6); ctx.lineTo(gx + s * 20, gy - 12);
        ctx.lineTo(gx + s * 14, gy + 10); ctx.lineTo(gx - s * 12, gy + 6); ctx.closePath(); ctx.stroke();
      } else { ctx.beginPath(); ctx.ellipse(gx, gy, 16, 13, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(175, 147); ctx.lineTo(185, 147); ctx.stroke();
  } else if(item.style==='mittens'){
    const side=handX<180?-1:1;
    // Rotate the cuff toward the wrist/arm, not toward the fingertips: the hand pose
    // changes during waving, so each mitten follows the same arm angle.
    ctx.translate(handX,handY);ctx.rotate(handRotation);
    const x=0,y=0;
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.4;
    ctx.beginPath();ctx.roundRect(x-9,y-13,18,24,8);ctx.fill();
    if(item.pattern==='rainbow'||item.pattern==='pastel_rb'){ctx.save();ctx.beginPath();ctx.roundRect(x-9,y-13,18,24,8);ctx.clip();duDrawPattern(ctx,item.pattern,x-9,y-13,18,24,item.c2,item.c3);ctx.restore();}
    ctx.stroke();
    ctx.beginPath();ctx.ellipse(x+side*8,y-2,5.2,8,side*.45,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(x-10,y+7,20,7,3);ctx.fill();ctx.stroke();
    if(item.pattern==='star'){duStarPath(ctx,x,y-5,5,2);ctx.fillStyle=item.c3;ctx.fill();}
  } else if(item.style==='stethoscope'){ 
    ctx.save();ctx.strokeStyle=item.c1;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(157,215);ctx.lineTo(157,232);ctx.bezierCurveTo(157,249,168,260,180,260);ctx.bezierCurveTo(192,260,203,249,203,232);ctx.lineTo(203,215);ctx.stroke();ctx.fillStyle=item.c1;ctx.beginPath();ctx.arc(157,214,4,0,Math.PI*2);ctx.arc(203,214,4,0,Math.PI*2);ctx.fill();ctx.strokeStyle=item.c2;ctx.lineWidth=4;ctx.beginPath();ctx.arc(180,260,6,0,Math.PI*2);ctx.stroke();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(180,260,3.2,0,Math.PI*2);ctx.fill();ctx.restore();
  } else if(item.style==='toolbelt'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(145,267,70,17,5);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;for(let x=151;x<210;x+=13){ctx.beginPath();ctx.roundRect(x,270,8,14,3);ctx.fill();ctx.stroke();}ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(180,276,3,0,Math.PI*2);ctx.fill();
  } else if(item.style==='radio'){
    ctx.save();ctx.translate(handX-3,handY-1);ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.2;ctx.beginPath();ctx.roundRect(-8,-13,17,25,4);ctx.fill();ctx.stroke();ctx.strokeStyle=item.c2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(5,-21);ctx.stroke();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(0,-5,2.5,0,Math.PI*2);ctx.fill();ctx.fillRect(-4,2,8,2);ctx.restore();
  } else if(['medkit','hammer','ladle','palette','paintbrush','chalk','trowel','extinguisher','tablet'].includes(item.style)){
    ctx.save();ctx.translate(handX,handY);ctx.rotate(-0.22);ctx.lineWidth=2.2;ctx.strokeStyle=duOutline(item.c1);
    if(item.style==='medkit'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-18,-19,36,34,6);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.fillRect(-3,-13,6,22);ctx.fillRect(-11,-5,22,6);ctx.fillStyle=item.c3;ctx.beginPath();ctx.roundRect(-7,-25,14,7,3);ctx.fill();ctx.stroke();
    }else if(item.style==='hammer'){
      ctx.strokeStyle=item.c1;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(3,-18);ctx.stroke();ctx.fillStyle=item.c2;ctx.strokeStyle=duOutline(item.c2);ctx.lineWidth=2.2;ctx.beginPath();ctx.roundRect(-13,-23,29,10,3);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.fillRect(-13,-23,8,10);
    }else if(item.style==='ladle'){
      ctx.strokeStyle=item.c1;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,14);ctx.lineTo(2,-11);ctx.stroke();ctx.fillStyle=item.c1;ctx.beginPath();ctx.ellipse(2,-17,9,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(2,-18,5,4,0,0,Math.PI*2);ctx.fill();
    }else if(item.style==='palette'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.ellipse(0,-1,20,15,-.1,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;for(const [x,y]of [[-9,-7],[1,-10],[10,-5],[-7,5],[5,6]]){ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fill();}ctx.fillStyle=item.c2;ctx.beginPath();ctx.ellipse(-13,9,4,3,0,0,Math.PI*2);ctx.fill();
    }else if(item.style==='paintbrush'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-3, -2, 6, 36, 2);ctx.fill();ctx.stroke();
      ctx.fillStyle=item.c2;ctx.fillRect(-4,-9,8,10);ctx.strokeRect(-4,-9,8,10);
      ctx.fillStyle=item.c3;ctx.beginPath();ctx.moveTo(-4,-9);ctx.quadraticCurveTo(0,-27,4,-9);ctx.closePath();ctx.fill();ctx.stroke();
    }else if(item.style==='chalk'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-4,-24,8,43,3);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.arc(0,-24,4,Math.PI,0);ctx.fill();ctx.fillStyle=item.c3;ctx.fillRect(-2,-14,4,15);
    }else if(item.style==='trowel'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-3,-3,7,22,3);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.moveTo(-2,-3);ctx.lineTo(-9,-19);ctx.quadraticCurveTo(1,-27,10,-18);ctx.lineTo(4,-3);ctx.closePath();ctx.fill();ctx.stroke();
    }else if(item.style==='extinguisher'){
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-13,-22,26,44,7);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3;ctx.fillRect(-7,-30,14,9);ctx.strokeStyle=item.c2;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(3,-28);ctx.quadraticCurveTo(18,-31,17,-14);ctx.stroke();ctx.fillStyle=item.c2;ctx.fillRect(-11,-5,22,5);ctx.fillStyle=item.c3;ctx.beginPath();ctx.roundRect(-5,1,10,10,3);ctx.fill();
    }else{
      ctx.fillStyle=item.c1;ctx.beginPath();ctx.roundRect(-16,-19,32,34,5);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(-12,-15,24,24,2);ctx.fill();ctx.fillStyle=item.c3;ctx.beginPath();ctx.arc(0,11,1.8,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  } else if (item.style === 'scarf') {
    ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1); ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.roundRect(156, 202, 48, 17, 8); ctx.fill();
    if (item.pattern === 'rainbow') { ctx.save(); ctx.clip(); duDrawPattern(ctx, 'rainbow_v', 156, 202, 48, 17); ctx.restore(); }
    ctx.stroke();
    ctx.beginPath(); ctx.roundRect(184, 214, 15, 46, 6); ctx.fill();
    if (item.pattern === 'rainbow') { ctx.save(); ctx.clip(); duDrawPattern(ctx, 'rainbow', 184, 214, 15, 46); ctx.restore(); }
    ctx.stroke();
  } else if(item.style==='sword'){
    ctx.save();ctx.translate(handX,handY);ctx.rotate(-.52);ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-4,-8);ctx.lineTo(0,-57);ctx.lineTo(4,-8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.fillRect(-11,-10,22,5);ctx.strokeRect(-11,-10,22,5);ctx.fillStyle=item.c3;ctx.beginPath();ctx.roundRect(-3,-6,6,20,3);ctx.fill();ctx.stroke();ctx.restore();
  } else if (item.style === 'wand' || item.style === 'sunwand' || item.style === 'moonwand') {
    ctx.strokeStyle = item.c1; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(handX, handY + 2); ctx.lineTo(handX - 42, handY - 72); ctx.stroke();
    if (item.style === 'sunwand') {
      duStarPath(ctx, handX - 44, handY - 76, 19, 10, 10);
      ctx.fillStyle = item.c1; ctx.strokeStyle = duOutline(item.c1); ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
      ctx.fillStyle = item.c2; ctx.beginPath(); ctx.arc(handX - 44, handY - 76, 6.5, 0, Math.PI * 2); ctx.fill();
    } else if (item.style === 'moonwand') {
      duCrescent(ctx, handX - 44, handY - 76, 16, item.c1);
      ctx.fillStyle = '#ffe066'; duStarPath(ctx, handX - 36, handY - 78, 6, 2.5); ctx.fill();
    } else {
      duStarPath(ctx, handX - 44, handY - 76, 18, 8);
      ctx.fillStyle = item.c2; ctx.strokeStyle = item.c1; ctx.lineWidth = 2.3; ctx.fill(); ctx.stroke();
    }
  } else if (item.style === 'muffin') {
    ctx.fillStyle = item.c2; ctx.strokeStyle = duOutline(item.c1); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(handX - 13, handY - 6); ctx.lineTo(handX + 13, handY - 6); ctx.lineTo(handX + 9, handY + 14); ctx.lineTo(handX - 9, handY + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c1;
    ctx.beginPath(); ctx.arc(handX, handY - 9, 15, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = item.c3;
    for (const [dx, dy] of [[-5, -14], [4, -16], [0, -10]]) { ctx.beginPath(); ctx.arc(handX + dx, handY + dy, 2.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (item.style === 'bouquet') {
    ctx.fillStyle = '#52c464';
    ctx.beginPath(); ctx.moveTo(handX - 6, handY - 8); ctx.lineTo(handX + 6, handY - 8); ctx.lineTo(handX + 1, handY + 18); ctx.closePath(); ctx.fill();
    duFlower(ctx, handX - 9, handY - 20, 11, item.c1, item.c2);
    duFlower(ctx, handX + 7, handY - 22, 11, item.c2, item.c1);
    duFlower(ctx, handX - 1, handY - 34, 12, '#ffffff', item.c1);
  } else if (item.style === 'balloon') {
    const pts = [[-18, -92, item.c1], [6, -104, item.c2], [20, -82, item.c3 || '#ffe047']];
    for (const [dx, dy, c] of pts) {
      ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(handX, handY); ctx.quadraticCurveTo(handX + dx * 0.4, handY + dy * 0.5, handX + dx, handY + dy + 16); ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = duOutline(c, 0.35); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(handX + dx, handY + dy, 13, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(handX + dx - 4, handY + dy - 6, 3.2, 5, -0.35, 0, Math.PI * 2); ctx.fill();
    }
  } else if(item.style==='guitar'){
    ctx.save();ctx.translate(handX,handY);ctx.rotate(-.3);ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,7,14,20,0,0,Math.PI*2);ctx.ellipse(0,-6,10,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(-3,-51,6,50,2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3||'#fff';ctx.beginPath();ctx.arc(0,7,4,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;for(let x=-2;x<=2;x+=2){ctx.beginPath();ctx.moveTo(x,-48);ctx.lineTo(x,24);ctx.stroke();}ctx.restore();
  } else if(item.style==='apple'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(handX-5,handY-3,13,0,Math.PI*2);ctx.arc(handX+6,handY-3,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=item.c3||'#76502d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(handX,handY-16);ctx.lineTo(handX+2,handY-26);ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.ellipse(handX+8,handY-23,8,4,-.4,0,Math.PI*2);ctx.fill();
  } else if(item.style==='book'){
    ctx.save();ctx.translate(handX,handY);ctx.rotate(-.12);ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(-17,-23,34,44,4);ctx.fill();ctx.stroke();ctx.strokeStyle=item.c2;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(0,18);ctx.stroke();duStarPath(ctx,-8,-2,6,2.6);ctx.fillStyle=item.c3||item.c2;ctx.fill();ctx.restore();
  } else if(item.style==='icecream'){
    ctx.fillStyle='#d7a167';ctx.strokeStyle=duOutline('#b97945');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(handX-10,handY-2);ctx.lineTo(handX+10,handY-2);ctx.lineTo(handX,handY+23);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=item.c1;ctx.beginPath();ctx.arc(handX,handY-9,12,Math.PI,0);ctx.arc(handX+8,handY-13,8,Math.PI*1.1,Math.PI*2);ctx.fill();ctx.stroke();duFlower(ctx,handX,handY-9,5,item.c2,item.c3);
  } else if(item.style==='mic'){
    ctx.save();ctx.translate(handX,handY);ctx.rotate(-.25);ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(-7,-34,14,27,7);ctx.fill();ctx.stroke();ctx.fillStyle=item.c3||'#e2e8f0';ctx.beginPath();ctx.ellipse(0,-34,8,10,0,Math.PI,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=item.c2;ctx.beginPath();ctx.roundRect(-4,-7,8,27,3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,22,11,Math.PI,0);ctx.stroke();ctx.restore();
  } else if(item.style==='teddy'){
    ctx.fillStyle=item.c1;ctx.strokeStyle=duOutline(item.c1);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(handX,handY-7,16,0,Math.PI*2);ctx.fill();ctx.stroke();for(const side of [-1,1]){ctx.beginPath();ctx.arc(handX+side*12,handY-21,7,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.fillStyle=item.c2;ctx.beginPath();ctx.arc(handX-5,handY-9,2,0,Math.PI*2);ctx.arc(handX+5,handY-9,2,0,Math.PI*2);ctx.fill();duHeartPath(ctx,handX,handY+2,5);ctx.fillStyle=item.c3||'#ff5ca8';ctx.fill();
  }
  ctx.restore();
}

function duGetSleeveSpec(dress, top) {
  if (dress) {
    if (dress.style === 'sundress') return null;
    if (['sweater','collar'].includes(dress.style)) return { sleeveMode:'long', c1:dress.c1, c2:dress.c2 };
    if (dress.style === 'longslv') return { sleeveMode: 'long', c1: dress.c1, c2: dress.c2 };
    return { sleeveMode: 'puff', c1: dress.c1, c2: dress.c2, puffColor: dress.style === 'pinafore' ? dress.c2 : dress.c1 };
  }
  if (top) {
    const isLong = ['hoodie', 'sweater', 'cardigan', 'jacket', 'shirt', 'oversize', 'crophood', 'turtleneck', 'vest', 'poncho','longpuffer','furcoat','parka','duffle','ski_jacket','wintercape','doctorcoat','policeuniform','firejacket','builderoverall','spacesuit','chefcoat','pilotuniform','gardeneroverall','artistapron'].includes(top.style);
    return { sleeveMode: isLong ? 'long' : 'short', c1: top.c1, c2: top.c2 };
  }
  return null;
}

function duDrawWarmCollar(ctx,item){
  if(!item||!['furcoat','parka','wintercape','longpuffer','duffle'].includes(item.style))return;
  ctx.save();ctx.lineJoin='round';ctx.lineWidth=2;ctx.fillStyle=item.c2;ctx.strokeStyle=duOutline(item.c2,0.48);
  ctx.beginPath();ctx.moveTo(151,218);ctx.quadraticCurveTo(155,203,169,211);ctx.lineTo(180,226);ctx.lineTo(191,211);ctx.quadraticCurveTo(205,203,209,218);ctx.lineTo(202,229);ctx.quadraticCurveTo(180,241,158,229);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=item.c3||'#fff';for(const [x,y,r]of [[157,217,4],[165,215,4],[174,222,3.6],[186,222,3.6],[195,215,4],[203,217,4]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();}
  ctx.restore();
}

/** Отрисовывает полную сцену на холст произвольного размера viewW × viewH. */
export function duRenderScene(ctx, outfit, state, viewW = DU_STAGE_W, viewH = DU_STAGE_H) {
  const { elapsed = 0, sparkles = [] } = state || {};
  ctx.clearRect(0, 0, viewW, viewH);

  const scale = Math.min(viewW / DU_STAGE_W, viewH / DU_STAGE_H);
  const cx = viewW * 0.5;
  const offY = (viewH - DU_STAGE_H * scale) * 0.58;
  const podiumY = offY + 476 * scale;

  duDrawBackground(ctx, outfit.bg, elapsed, viewW, viewH, cx, podiumY, scale);
  if(state?.hideDoll) return;

  const skin = duItemById(outfit.skin) || DU_SKINS[0];
  const hc = duItemById(outfit.hairColor) || DU_HAIR_COLORS[0];
  const hair = duItemById(outfit.hair) || DU_HAIRS[0];
  const dress = duItemById(outfit.dress);
  const top = duItemById(outfit.top);
  const bottom = duItemById(outfit.bottom);
  const shoes = duItemById(outfit.shoes);
  const hat = duItemById(outfit.hat);
  const bag = duItemById(outfit.bag);
  const necklace = duItemById(outfit.necklace);
  const earrings = duItemById(outfit.earrings);
  const bracelet = duItemById(outfit.bracelet);
  const watch = duItemById(outfit.watch);
  const accMap = outfit.accessory || {};
  const accBack = duItemById(accMap.back);
  const accSocks = duItemById(accMap.socks);
  const accGlasses = duItemById(accMap.glasses);
  const accNeck = duItemById(accMap.neck);
  const accHand = duItemById(accMap.hand);
  const accHand2 = duItemById(accMap.hand2);

  const pose = duComputePose(state);
  const sleeve = duGetSleeveSpec(dress, top);
  const lHand = duHandPos(-1, pose.lArm, pose.lElbow);
  const rHand = duHandPos(1, pose.rArm, pose.rElbow);

  ctx.save();
  ctx.translate(cx - 180 * scale, offY);
  ctx.scale(scale, scale);

  ctx.save();
  ctx.translate(180 + pose.bodyX, 470 + pose.bodyY);
  ctx.rotate(pose.bodyRot);
  ctx.scale(pose.sx, pose.sy);
  ctx.translate(-180, -470);

  if (accBack && accBack.style!=='oxygenpack') duDrawAccessoryBack(ctx, accBack, pose.wingFlap);

  // Задние волосы наклоняются вместе с головой!
  ctx.save();
  ctx.translate(180, 196); ctx.rotate(pose.headRot); ctx.translate(-180, -196);
  duDrawHairBack(ctx, hair.style, hc, elapsed);
  ctx.restore();
  // Кислородные баллоны размещаем поверх задних волос, но под торсом, чтобы они были видны по бокам.
  if(accBack?.style==='oxygenpack') duDrawAccessoryBack(ctx,accBack,pose.wingFlap);

  const isLongPants = !dress && bottom && ['jeans', 'pants', 'joggers', 'leggings', 'flarepn', 'overalls'].includes(bottom.style);
  const isTallBoot = shoes && ['tallboot', 'overknee', 'furboot'].includes(shoes.style);
  const isSkirt = bottom && ['pleated', 'flared', 'tutu', 'tiered', 'mini', 'midi', 'maxi'].includes(bottom.style);
  const isShorts = bottom && ['shorts', 'bermuda'].includes(bottom.style);
  // Высокие сапоги всегда под платьем, под юбкой и под шортами, как в жизни.
  const shoesUnder=!!(isLongPants || (dress && (isTallBoot || !['tutu','mini','sweater','balloon'].includes(dress.style))) || (isTallBoot && (isSkirt || isShorts)));
  duDrawTorsoAndLegs(ctx, skin, isLongPants ? { ...pose, hideLegs: true } : pose);
  // При длинных брюках ноги скрыты, поэтому стопы рисуем отдельно под штанинами.
  // В остальных случаях стопа уже входит в общий силуэт ноги.
  if (isLongPants) duDrawBareFeet(ctx, skin, pose);
  if (accSocks && !isLongPants) duDrawSocks(ctx, accSocks, pose);
  if(shoes&&shoesUnder) duDrawShoes(ctx,shoes,pose);
  if (!dress && bottom) duDrawBottom(ctx, bottom, pose);
  if (!dress && top) duDrawTopTorso(ctx, top, false);
  if (!dress && bottom && bottom.style==='overalls') duDrawOverallStraps(ctx,bottom);
  if (dress) duDrawDressBody(ctx, dress, false);
  // Длинные сапоги уходят под подол, короткая обувь рисуется поверх стоп.
  if(shoes&&!shoesUnder) duDrawShoes(ctx,shoes,pose);

  // Подвижные руки с рукавами! Плечо обрезано по силуэту туловища и уходит под одежду.
  const armClip = () => duTorsoPath(ctx, isLongPants);
  if(!dress) duDrawWarmCollar(ctx,top);

  if (necklace) duDrawNecklace(ctx, necklace);
  if (accNeck) duDrawAccessoryFront(ctx, accNeck);

  // Голова + лицо + серьги + чёлка + очки + шляпка (вместе с headRot!).
  ctx.save();
  ctx.translate(180, 196); ctx.rotate(pose.headRot); ctx.translate(-180, -196);
  duDrawHeadAndFace(ctx, skin, outfit.eye || '#2563eb', hc, pose);
  duDrawHairFront(ctx, hair.style, hc, elapsed);
  // Серьги — поверх передних волос: видны даже при чёлке, закрывающей уши.
  if (earrings) duDrawEarrings(ctx, earrings);
  if (accGlasses) duDrawAccessoryFront(ctx, accGlasses);
  if (hat) duDrawHat(ctx, hat);
  ctx.restore();

  // Руки рисуем поверх головы и передних волос: поднятая рука (машет, шлёт поцелуй)
  // должна быть перед лицом и причёской, а плечо по-прежнему обрезано по туловищу.
  duDrawArm(ctx, -1, pose.lArm, pose.lElbow, skin, sleeve, armClip);
  duDrawArm(ctx, 1, pose.rArm, pose.rElbow, skin, sleeve, armClip);
  // Часы — на левой руке, браслет — на правой: они не конфликтуют.
  if (watch) duDrawJewelryArm(ctx, watch, -1, pose.lArm, pose.lElbow, 'watch');
  if (bracelet) duDrawJewelryArm(ctx, bracelet, 1, pose.rArm, pose.rElbow, 'bracelet');

  if (bag) duDrawBag(ctx, bag, rHand.x, rHand.y);
  if(accHand?.style==='mittens'){
    duDrawAccessoryFront(ctx,accHand,lHand.x,lHand.y,pose.lArm+pose.lElbow+Math.PI);
    duDrawAccessoryFront(ctx,accHand,rHand.x,rHand.y,pose.rArm+pose.rElbow+Math.PI);
  } else if(accHand) duDrawAccessoryFront(ctx,accHand,lHand.x,lHand.y);
  if(accHand2) duDrawAccessoryFront(ctx,accHand2,rHand.x,rHand.y);
  ctx.restore();

  // Частицы (звёздочки, сердечки, кристаллы, нотки!).
  for (const sp of sparkles) {
    const a = Math.max(0, 1 - sp.life / sp.dur);
    ctx.save();
    ctx.globalAlpha = a; ctx.fillStyle = sp.color;
    ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot + sp.life * 2.6);
    if (sp.kind === 'heart') { duHeartPath(ctx, 0, 0, sp.size); ctx.fill(); }
    else if (sp.kind === 'diamond') { duDiamondPath(ctx, 0, 0, sp.size * 0.7, sp.size); ctx.fill(); }
    else if (sp.kind === 'note') { duNote(ctx, 0, 0, sp.size * 1.25, sp.color); }
    else { duStarPath(ctx, 0, 0, sp.size, sp.size * 0.42); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

// ======================== МИНИАТЮРЫ-ПРЕВЬЮ ========================

const DU_THUMB_BOX = Object.freeze({
  hair:      [180, 210, 240],
  dress:     [180, 326, 244],
  top:       [180, 252, 134],
  bottom:    [180, 360, 198],
  shoes:     [180, 434, 118],
  hat:       [180, 84,  156],
  bag:       [241, 328, 76],
  necklace:  [180, 224, 68],
  earrings:  [180, 171, 90],
  jewelry_earring: [180, 171, 90],
  jewelry_bracelet: [0, 33, 30],
  jewelry_watch: [0, 33, 30],
  acc_glass: [180, 149, 88],
  acc_neck:  [180, 230, 72],
  acc_socks: [180, 424, 96],
});

let _duThumbCanvas = null;
export function duRenderItemThumb(category, item, hairColorId = 'hc1') {
  if(category==='outerwear') category='top';
  if(category==='uniforms') category='dress';
  if (!_duThumbCanvas) {
    _duThumbCanvas = document.createElement('canvas');
    _duThumbCanvas.width = 92; _duThumbCanvas.height = 92;
  }
  const ctx = _duThumbCanvas.getContext('2d');
  ctx.clearRect(0, 0, 92, 92);

  const key = category === 'accessory' ? `acc_${item.slot === 'glasses' ? 'glass' : item.slot}`
    : category === 'jewelry' ? `jewelry_${item.kind}` : category;
  let [cx, cy, size] = DU_THUMB_BOX[key] || [180, 270, 200];
  if (category === 'accessory') {
    if (item.style === 'wings' || item.style === 'pegasus') [cx, cy, size] = [180, 246, 232];
    else if (item.style === 'cape' || item.style === 'trixiecape') [cx, cy, size] = [180, 320, 286];
    else if (item.style === 'bouquet') [cx, cy, size] = [126, 286, 72];
    else if (item.style === 'wand' || item.style === 'sunwand' || item.style === 'moonwand') [cx, cy, size] = [105, 266, 110];
    else if (item.style === 'balloon') [cx, cy, size] = [132, 238, 148];
    else if (item.style === 'muffin') [cx, cy, size] = [127, 298, 56];
    else if (item.style === 'visor') [cx, cy, size] = [180, 148, 102];
  } else if (category === 'hat' && item.style === 'headphones') {
    [cx, cy, size] = [180, 132, 148];
  } else if (category === 'hair' && ['bun', 'twobuns', 'bob', 'pixie', 'vinyl'].includes(item.style)) {
    [cx, cy, size] = [180, 136, 190];
  }
  const sc = 80 / size;

  ctx.save();
  ctx.translate(46, 46); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
  if (category === 'hair') {
    const hc = duFind(DU_HAIR_COLORS, hairColorId) || DU_HAIR_COLORS[0];
    const face=DU_SKINS.find(x=>x.id==='sk1')||DU_SKINS[0];
    duDrawHairBack(ctx, item.style, hc, 0);
    ctx.fillStyle=face.fill;ctx.strokeStyle=face.stroke;ctx.lineWidth=3;
    for(const sx of [-1,1]){ctx.beginPath();ctx.ellipse(180+sx*46,150,8,11,sx*.12,0,Math.PI*2);ctx.fill();ctx.stroke();}
    ctx.beginPath();ctx.ellipse(180,151,48,57,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#43304b';for(const ex of [164,196]){ctx.beginPath();ctx.ellipse(ex,151,5,7,0,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#bd477a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(180,164,9,.2,Math.PI-.2);ctx.stroke();
    duDrawHairFront(ctx, item.style, hc, 0);
  } else if (category === 'dress') duDrawDressBody(ctx, item, true);
  else if (category === 'top') duDrawTopTorso(ctx, item, true);
  else if (category === 'bottom') duDrawBottom(ctx, item);
  else if (category === 'shoes') duDrawShoes(ctx, item);
  else if (category === 'hat') duDrawHat(ctx, item);
  else if (category === 'bag') duDrawBag(ctx, item);
  else if (category === 'necklace') duDrawNecklace(ctx, item);
  // В миниатюре серёжек пара стоит ближе и обводка чуть тоньше, форма та же.
  else if (category === 'earrings') duDrawEarrings(ctx, item, { lineScale: 0.6, spread: 28 });
  else if (category === 'jewelry') {
    if (item.kind === 'earring') duDrawEarrings(ctx, item, { lineScale: 0.6, spread: 28 });
    else duDrawJewelryThumb(ctx, item);
  }
  else if (category === 'accessory') {
    if (item.slot === 'back') duDrawAccessoryBack(ctx, item, 0);
    else if (item.slot === 'socks') duDrawSocks(ctx, item);
    else if(item.style==='mittens'){duDrawAccessoryFront(ctx,item,128,303);duDrawAccessoryFront(ctx,item,232,303);}
    else duDrawAccessoryFront(ctx, item);
  }
  ctx.restore();
  return _duThumbCanvas.toDataURL('image/png');
}

/** Чистые SVG-иконки (без текста!) для всех вкладок и кнопок. */
export function duGetIconSvg(name) {
  const m = {
    back:      '<path d="M15 5L8 12l7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    dice:      '<rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="2.2" fill="none"/><circle cx="8" cy="8" r="1.7" fill="currentColor"/><circle cx="16" cy="8" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="8" cy="16" r="1.7" fill="currentColor"/><circle cx="16" cy="16" r="1.7" fill="currentColor"/>',
    sparkle:   '<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="currentColor"/>',
    bg:        '<rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2.2" fill="none"/><circle cx="9" cy="10" r="2" fill="currentColor"/><path d="M4 17l5-5 4 4 3-3 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    reset:     '<path d="M4 12a8 8 0 1 1 2.3 5.6M4 12V7m0 5h5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    remove:    '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    photo:     '<path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" stroke="currentColor" stroke-width="2.2" fill="none"/>',
    shrink:    '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    eye:       '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" stroke="currentColor" stroke-width="2.2" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    eyeoff:    '<path d="M3 3l18 18M10.6 6.2A11 11 0 0 1 12 6c6 0 10 6 10 6a16 16 0 0 1-3 3.6M6.2 6.3C3.5 8.1 2 12 2 12s4 6 10 6c1.1 0 2.1-.2 3-.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    body:      '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="9.2" cy="11" r="1.3" fill="currentColor"/><circle cx="14.8" cy="11" r="1.3" fill="currentColor"/><path d="M9 14.8c1 1.6 5 1.6 6 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    hair:      '<path d="M6 19c-1-5 0-12 6-13 6 1 7 8 6 13-2-1-3-3-3-6-1.5 1-4.5 1-6 0 0 3-1 5-3 6z" fill="currentColor"/>',
    dress:     '<path d="M9 4l3 3 3-3 2 3-2 4 4 9H5l4-9-2-4z" fill="currentColor"/>',
    top:       '<path d="M8 5l4 2 4-2 5 4-2 4-3-1v7H8v-7l-3 1-2-4z" fill="currentColor"/>',
    outerwear: '<path d="M8 4l4 2 4-2 5 4-2 4-3-1v11H8V11l-3 1-2-4z" fill="currentColor"/><path d="M12 6v16m-2-11h4" stroke="white" stroke-width="1.5"/>',
    uniforms:  '<path d="M8 4l4 2 4-2 5 4-2 4-3-1v11H8V11l-3 1-2-4z" fill="currentColor"/><path d="M10 10h4v4h-4z" fill="white"/>',
    bottom:    '<path d="M7 5h10l2 14h-5l-2-8-2 8H5z" fill="currentColor"/>',
    shoes:     '<path d="M5 10c2 4 5 5 11 5 2 0 3 1 3 3H5c-1 0-1-1-1-2l1-6z" fill="currentColor"/>',
    mittens:   '<path d="M7 12V7a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-4a2 2 0 0 1 4 0v8c0 4-3 7-7 7h-1c-4 0-7-3-7-7v-2a2 2 0 0 1 3-1z" fill="currentColor"/>',
    hat:       '<ellipse cx="12" cy="15" rx="9" ry="3.2" fill="currentColor"/><path d="M7 14c0-4 2-7 5-7s5 3 5 7z" fill="currentColor"/>',
    bag:       '<path d="M9 8V7a3 3 0 0 1 6 0v1" stroke="currentColor" stroke-width="2.4" fill="none"/><rect x="5" y="8" width="14" height="12" rx="3" fill="currentColor"/>',
    necklace:  '<path d="M6 7c0 6 3 9 6 9s6-3 6-9" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 14l2.5 3.5L12 21l-2.5-3.5z" fill="currentColor"/>',
    earrings:  '<circle cx="8" cy="14" r="3.4" fill="currentColor"/><circle cx="16" cy="14" r="3.4" fill="currentColor"/><path d="M8 7v4M16 7v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    jewelry:   '<path d="M4 11a8 6 0 0 0 16 0" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M12 15l2 3-2 3-2-3z" fill="currentColor"/>',
    accessory: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/><circle cx="18.5" cy="17.5" r="2" fill="currentColor"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${m[name] || ''}</svg>`;
}
