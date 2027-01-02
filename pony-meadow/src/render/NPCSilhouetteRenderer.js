import { reducedMotion } from '../core/Motion.js';

// The two non-pony characters have their own side-view rigs, never a modified pony.
// Spike was rebuilt against the 2011 Hasbro profile sheet: one eye, a continuous
// rounded crest, a rear cheek fin, a tapered purple tail and two side-view feet.
// All paths face RIGHT; the game mirrors the complete rig, not individual features.

const npcProfilePaths = new Map();

/** Плавный разворот NPC: промежуточный масштаб по X из facingBlend (не даём фигуре схлопнуться в 0). */
function faceScaleFor(pony) {
  const b = pony.facingBlend;
  if (typeof b !== 'number' || !Number.isFinite(b)) return pony.facing;
  const limit = 0.14;
  if (Math.abs(b) < limit) return b >= 0 ? limit : -limit;
  return b;
}
// Precompiled plume paths: build the costly vector geometry once, not during every frame.
const SPIKE_FIRE_OUTER = new Path2D('M0 -8 C120 -55 240 -210 560 -240 C810 -265 980 -155 1390 -55 C1260 -20 1240 10 1390 38 C990 12 830 115 570 125 C260 145 120 40 0 26 Z');
const SPIKE_FIRE_MID = new Path2D('M0 -5 C150 -42 360 -155 660 -165 C920 -175 1100 -98 1360 -38 C1180 -4 1120 28 1360 24 C980 30 760 82 520 88 C270 92 120 26 0 18 Z');
const SPIKE_FIRE_CORE = new Path2D('M0 -2 C130 -22 320 -80 600 -88 C840 -96 1040 -50 1300 -16 C1100 2 960 30 700 40 C400 48 160 12 0 9 Z');

const SPIKE_FIRE_FRAME_COUNT = 10;
const SPIKE_FIRE_ORDER = [0, 5, 2, 7, 4, 9, 1, 6, 3, 8];
const spikeFireFrames = new Array(SPIKE_FIRE_FRAME_COUNT).fill(null);
let spikeFireBuildIndex = 0;

// Rich animated plume is rasterized lazily, one small canvas per idle turn.
// During play each animation frame then costs only a single drawImage call.
function bakeSpikeFireFrame(index) {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 162;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const k = canvas.width / 1600;
  ctx.setTransform(k, 0, 0, k, 0, 270 * k);
  const phase = index * (Math.PI * 2 / SPIKE_FIRE_FRAME_COUNT);
  const wag = Math.sin(phase) * 22;
  const huff = 1 + Math.cos(phase * 2) * .035;
  const tipX = 1380 * huff, tipY = -24 + wag * .35;
  const midX = 760, midX2 = 1080, midX3 = 500;

  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.bezierCurveTo(midX3, -180 + wag * .25, midX, -220 + wag * .4, tipX, tipY - 18);
  ctx.bezierCurveTo(midX2 + 30, 90 + wag * .25, midX3 + 60, 170, 0, 26);
  ctx.closePath();
  ctx.fillStyle = '#26733B'; ctx.fill();
  ctx.strokeStyle = '#174B2A'; ctx.lineWidth = 7; ctx.stroke();

  const tongues = [[320,-180,90],[620,-220,110],[900,-150,90],[1160,-90,120],[1290,-40,80],[1240,60,95],[980,130,100],[660,150,90],[340,90,70]];
  for (const [tx, ty, w] of tongues) {
    const pulse = .7 + .3 * Math.sin(phase + tx * .012);
    ctx.beginPath();
    ctx.ellipse(tx, ty + wag * (tx / 1400), w * pulse, w * .4 * pulse, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#26733B'; ctx.fill();
  }

  ctx.beginPath(); ctx.moveTo(0,-2);
  ctx.bezierCurveTo(midX3+20,-120,midX+40,-150,tipX,tipY-6);
  ctx.bezierCurveTo(midX2,40,midX3+40,110,0,16); ctx.closePath();
  ctx.fillStyle='#49B94B'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,-1);
  ctx.bezierCurveTo(160,-30,520,-70,tipX*.92,tipY);
  ctx.bezierCurveTo(midX2-40,0,200,50,0,6); ctx.closePath();
  ctx.fillStyle='#98E35D'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,0);
  ctx.bezierCurveTo(100,-14,320,-28,tipX*.6,tipY+6);
  ctx.bezierCurveTo(tipX*.55,14,130,24,0,4); ctx.closePath();
  ctx.fillStyle='#E5FFC0'; ctx.fill();

  for (let i=0;i<9;i++) {
    const t=i/8;
    const x=tipX*(.35+t*.8)+Math.sin(phase*2+i*1.7)*18;
    const y=-20+Math.sin(phase*2+i+index)*32-t*70;
    const r=4+(i%3)*.7;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=i%2?'#DBFF9D':'#79D84F'; ctx.fill();
  }
  spikeFireFrames[index] = canvas;
  return true;
}
function scheduleSpikeFireBake() {
  if (spikeFireBuildIndex >= SPIKE_FIRE_FRAME_COUNT || typeof document === 'undefined') return;
  const bakeOne = () => {
    if (!bakeSpikeFireFrame(spikeFireBuildIndex)) return;
    spikeFireBuildIndex++;
    scheduleSpikeFireBake();
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(bakeOne, { timeout: 700 });
  else setTimeout(bakeOne, 80);
}
scheduleSpikeFireBake();
function npcProfilePath(ctx, d, fill, stroke = null, width = 1) {
  let path = npcProfilePaths.get(d);
  if (!path) {
    path = new Path2D(d);
    npcProfilePaths.set(d, path);
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
}
function npcProfilePivot(ctx, x, y, angle) {
  ctx.translate(x, y); ctx.rotate(angle); ctx.translate(-x, -y);
}
function npcProfileClamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

/** Общие визуальные хуки реакций для спец-силуэтов (ветер/дрожь/грива/поза). */
function npcReactionVisual(pony, calm) {
  const pose = pony.pose || {};
  const reaction = pony.reaction || {};
  const poseTilt = Number.isFinite(pose.bodyTilt) ? pose.bodyTilt : 0;
  const lean = calm ? 0 : (Number.isFinite(pony.windLeanSm) ? pony.windLeanSm : poseTilt);
  return {
    lean,
    shiver: calm ? 0 : (pony.windShiverSm || 0),
    hair: calm ? 0 : (pony.windHairSm || 0),
    bodyTilt: calm ? 0 : (poseTilt !== 0 ? poseTilt : lean * 0.5),
    bodyY: calm ? 0 : (pose.bodyY || 0),
    headTilt: calm ? 0 : (pose.headTilt || 0),
    headBobX: calm ? 0 : (pose.headBobX || 0),
    headBobY: calm ? 0 : (pose.headBobY || 0),
    reactionMode: reaction.mode || 'none',
    reactionAmt: reaction.amt || 0,
    weather: reaction.weather || 'none',
  };
}

// The drawing coordinates deliberately retain the reference sheet's proportions.
// They are converted to game units once, at the rig root (0.107 game px per unit).
const spikeProfileArt = {
  crest: `M374 533 C344 508 304 445 291 405
    C268 333 302 355 345 400 C317 328 320 229 351 191
    C385 148 421 199 438 244 C466 164 548 46 602 45
    C662 37 648 171 631 216 C698 130 837 7 898 39
    C949 66 930 217 840 326 L772 457 L675 632 L405 665 Z`,
  backSpines: `M325 795 Q326 719 345 745 L368 771
    Q395 712 415 759 L428 785 Q467 744 471 788 L480 818
    Q505 773 521 813 L532 842 Q548 780 571 805 L581 822
    Q570 758 590 765 Q615 774 619 829 L652 923 L487 943 Z`,
  tail: `M622 835 C564 802 526 833 499 880
    C448 749 368 743 262 823 L264 779
    Q224 815 199 880 Q221 894 278 880 L267 854
    C326 830 339 965 428 1050 Q514 1131 643 1132
    L679 1056 L667 941 Z`,
  tailBelly: `M270 854 C327 836 338 961 427 1048
    Q513 1129 643 1130 L657 1090 Q523 1083 452 1017
    C371 941 365 854 309 845 Q288 842 270 854 Z`,
  tailSegments: `M307 850 Q311 867 299 873 M344 877 Q348 896 331 905
    M378 933 Q373 947 359 953 M417 994 Q396 1003 391 1027
    M471 1049 Q452 1067 454 1090 M531 1082 Q516 1103 523 1113`,
  farLeg: `M652 1063 L722 1071 Q725 1155 739 1201
    C774 1207 792 1233 801 1252 Q742 1261 663 1256
    L627 1202 Z`,
  farToes: `M725 1217 Q751 1226 755 1255 M682 1222 Q705 1232 707 1257`,
  body: `M596 714 L699 746 L719 776 C774 844 805 919 790 990
    C780 1072 725 1112 631 1122 C572 1125 533 1096 504 1047
    C478 1001 476 932 493 883 C520 831 562 809 597 823 Z`,
  belly: `M634 733 Q663 732 699 753 L729 776
    C785 844 817 919 802 990 C792 1072 737 1120 631 1134
    L599 1092 C637 1051 662 1005 671 951 C686 867 650 790 634 733 Z`,
  bellySegments: `M653 800 Q702 770 752 798 M675 859 Q735 837 791 856
    M685 925 Q744 906 809 925 M677 989 Q733 1005 801 992
    M657 1049 Q699 1082 760 1087 M628 1098 Q664 1123 710 1117`,
  nearLeg: `M533 1023 C487 1085 467 1173 486 1257
    Q585 1265 687 1259 C689 1237 662 1211 634 1206
    C622 1145 627 1086 626 1042 Z`,
  nearLegContour: `M533 1023 C487 1085 467 1173 486 1257
    Q585 1265 687 1259 C689 1237 662 1211 634 1206
    Q622 1149 626 1072`,
  nearToes: `M572 1231 Q598 1234 600 1260 M615 1222 Q648 1230 654 1260`,
  knee: `M590 1128 C567 1139 564 1159 578 1168 C598 1184 615 1157 594 1156`,
  arm: `M596 747 C602 809 620 861 601 902 Q586 933 548 954
    Q568 964 600 962 Q580 990 560 1000 Q599 1004 625 986
    Q632 1017 622 1034 Q645 1027 656 1005 L671 1038
    Q694 984 681 919 C673 850 648 791 628 744 Z`,
  armContour: `M596 764 C604 814 620 865 601 902 Q586 933 548 954
    Q568 964 600 962 Q580 990 560 1000 Q599 1004 625 986
    Q632 1017 622 1034 Q645 1027 656 1005 L671 1038
    Q694 984 681 919 C673 850 650 797 636 772`,
  head: `M601 748 C481 746 394 676 376 567
    C353 441 410 331 502 277 C602 215 741 230 819 298
    C875 350 896 436 885 536 Q886 584 849 622
    Q876 614 904 620 C923 679 885 706 835 686 Q815 676 798 681
    Q765 722 726 724 L634 733 Q620 743 632 775 Z`,
  headContour: `M601 748 C481 746 394 676 376 567
    C353 441 410 331 502 277 C602 215 741 230 819 298
    C875 350 896 436 885 536 Q886 584 849 622
    Q876 614 904 620 C923 679 885 706 835 686 Q815 676 798 681`,
  chin: `M634 733 Q724 735 798 681 Q816 676 835 686
    Q862 698 885 682 C859 727 794 755 704 756
    L727 776 Q686 766 649 784 Q627 751 634 733 Z`,
  fin: `M491 648 C433 638 388 674 341 664
    C310 657 329 631 349 619 C307 636 256 612 267 584
    C278 557 322 553 355 561 C306 532 265 513 282 491
    C311 458 441 531 491 648 Z`,
  eye: `M594 594 C571 552 572 503 590 473
    C623 416 704 417 745 462 C773 494 795 553 787 604
    C780 653 750 680 704 675 C653 675 615 645 594 594 Z`,
  upperLid: `M594 594 C570 549 574 492 608 454 C647 414 710 420 745 462`,
  brow: `M569 420 Q596 362 657 377 Q606 377 569 420 Z`,
  nostril: `M879 635 Q859 641 874 653 Q866 643 879 635 Z`,
  smile: `M799 681 Q842 705 884 681`,
  fang: `M824 690 L825 715 Q838 706 842 696 Z`,
};

export function renderSpikeSilhouette(ctx, pony, elapsed, scale) {
  const a = spikeProfileArt;
  const c = {
    coat: '#BB94C3', outline: '#9561A3', far: '#AA81B4',
    green: '#58BC4B', greenOutline: '#469C3D',
    belly: '#D8EAAA', bellyOutline: '#9CC572',
    fin: '#B1D56B', finOutline: '#E5EF89',
  };
  const calm = reducedMotion();
  const rv = npcReactionVisual(pony, calm);
  const seed = pony.animSeed || 0;
  const move = Math.min(1, Math.hypot(pony.vx || 0, pony.vz || 0) / 115);
  const gait = pony.gaitPhase || 0;
  const pose = pony.pose || {};
  const running = pony.state === 'run';
  const trotting = pony.state === 'trot';
  const stride = running ? 0.48 : trotting ? 0.36 : 0.27;
  const lift = running ? 43 : trotting ? 32 : 23;
  const step = Math.sin(gait) * move;
  const bounce = running ? 18 : trotting ? 11 : 5;
  const shiverPhase = elapsed * Math.PI * 2 * 11.5;
  const shiverX = rv.shiver > 0.01 ? Math.sin(shiverPhase + seed) * 1.15 * rv.shiver : 0;
  const headShiver = rv.shiver > 0.01 ? Math.sin(shiverPhase * 1.13 + seed * 2.1 + 1.3) * 7 * rv.shiver : 0;
  const brace = rv.reactionMode === 'against' ? 1 + 0.15 * rv.reactionAmt : 1;
  const bodyBob = Math.sin(elapsed * (running ? 3.4 : 2.3) + seed) * 2.2 - Math.abs(step) * bounce + rv.bodyY * 9.35;
  const crouch = (pose.sitBlend || 0) * 32 + (pose.lieBlend || 0) * 65;

  ctx.save();
  ctx.translate(pony.x, pony.y);
  ctx.scale(faceScaleFor(pony) * scale * (pony.squashX || 1), scale * (pony.squashY || 1));
  if (pony.rideTilt) { ctx.translate(0, -35); ctx.rotate(pony.rideTilt * pony.facing); ctx.translate(0, 35); }
  // Сальто в воздухе после максимального прыжка на батуте (как у пони!).
  if (pony.loopTimer > 0) {
    const loopRot = ((0.65 - pony.loopTimer) / 0.65) * Math.PI * 2;
    ctx.translate(0, -64);
    ctx.rotate(loopRot);
    ctx.translate(0, 64);
  }
  // Наклон корпуса (включая windLeanSm) и дрожь (windShiverSm) вокруг копыт.
  const bodyTilt = rv.bodyTilt * brace;
  if (bodyTilt !== 0) {
    ctx.translate(0, -4);
    ctx.rotate(bodyTilt);
    ctx.translate(0, 4);
  }
  if (shiverX !== 0) ctx.translate(shiverX, 0);
  ctx.scale(.107, .107);
  ctx.translate(-600, -1260);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // The far foot is offset in silhouette, not a second frontal row of round toes.
  ctx.save();
  npcProfilePivot(ctx, 682, 1075, -step * stride);
  ctx.translate(0, -Math.max(0, -Math.cos(gait)) * move * lift);
  npcProfilePath(ctx, a.farLeg, c.far, c.outline, 13);
  npcProfilePath(ctx, a.farToes, null, c.outline, 8);
  ctx.restore();

  ctx.save();
  ctx.translate(0, bodyBob + crouch);
  // A broad, tapered tail with a green underside and PURPLE arrow point.
  // It sits behind the lower back, never around the neck.
  ctx.save();
  npcProfilePivot(ctx, 615, 1040, Math.sin(elapsed * 2.1 + seed) * .025 + (pony.tailSway || 0) * .12 + rv.hair * .10);
  npcProfilePath(ctx, a.backSpines, c.green, c.greenOutline, 12);
  npcProfilePath(ctx, a.tail, c.coat, c.outline, 14);
  npcProfilePath(ctx, a.tailBelly, c.belly, c.bellyOutline, 10);
  ctx.save();
  ctx.clip(npcProfilePaths.get(a.tailBelly));
  npcProfilePath(ctx, a.tailSegments, null, c.bellyOutline, 7);
  ctx.restore();
  npcProfilePath(ctx, a.tail, null, c.outline, 10);
  ctx.restore();

  npcProfilePath(ctx, a.body, c.coat, c.outline, 14);
  npcProfilePath(ctx, a.belly, c.belly, c.bellyOutline, 12);
  ctx.save();
  ctx.clip(npcProfilePaths.get(a.belly));
  npcProfilePath(ctx, a.bellySegments, null, c.bellyOutline, 8);
  ctx.restore();
  ctx.restore();

  ctx.save();
  npcProfilePivot(ctx, 566, 1064, step * stride);
  ctx.translate(0, -Math.max(0, Math.cos(gait + (trotting ? 0 : Math.PI))) * move * lift);
  npcProfilePath(ctx, a.nearLeg, c.coat);
  npcProfilePath(ctx, a.nearLegContour, null, c.outline, 14);
  npcProfilePath(ctx, a.nearToes, null, c.outline, 8);
  npcProfilePath(ctx, a.knee, null, c.outline, 7);
  ctx.restore();

  ctx.save();
  ctx.translate(0, bodyBob + crouch);
  // One relaxed near arm with three pointed digits. No shoulder wing/collar.
  ctx.save();
  npcProfilePivot(ctx, 612, 800, -step * (running ? .24 : .12));
  npcProfilePath(ctx, a.arm, c.coat);
  npcProfilePath(ctx, a.armContour, null, c.outline, 10);
  ctx.restore();

  ctx.save();
  ctx.translate(headShiver + rv.headBobX * 9.35, rv.headBobY * 9.35);
  npcProfilePivot(ctx, 630, 746, npcProfileClamp(rv.headTilt * .35 + rv.hair * .10, -.16, .16));
  npcProfilePath(ctx, a.crest, c.green, c.greenOutline, 16);
  npcProfilePath(ctx, a.head, c.coat);
  npcProfilePath(ctx, a.chin, c.belly, c.bellyOutline, 10);
  npcProfilePath(ctx, a.headContour, null, c.outline, 14);
  // This fin is on the BACK cheek. There is no yellow shape beside the nose.
  ctx.save();
  npcProfilePivot(ctx, 486, 643, (pony.earTwitch || 0) * Math.sin(elapsed * 10) * .035);
  npcProfilePath(ctx, a.fin, c.fin, c.finOutline, 13);
  ctx.restore();
  npcProfilePath(ctx, a.brow, c.outline);

  const closed = pony.blinkDuration > 0 || pony.expression === 'closed_soft' || pony.expression === 'sleepy';
  if (closed) {
    npcProfilePath(ctx, 'M593 559 Q649 624 758 566', null, '#261E2D', 13);
  } else {
    npcProfilePath(ctx, a.eye, '#FFFFFF');
    ctx.save();
    ctx.clip(npcProfilePaths.get(a.eye));
    ctx.translate(npcProfileClamp(pony.lookX || 0, -.6, .65) * 22, npcProfileClamp(pony.lookY || 0, -.5, .5) * 16);
    const iris = ctx.createLinearGradient(0, 477, 0, 666);
    iris.addColorStop(0, '#23772D'); iris.addColorStop(.5, '#4FA946'); iris.addColorStop(1, '#73C458');
    ctx.fillStyle = iris; ctx.beginPath(); ctx.ellipse(730, 568, 58, 94, -.12, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(730, 568, 58, 94, -.12, 0, Math.PI * 2); ctx.clip();
    npcProfilePath(ctx, 'M665 579 L798 560 L796 578 L666 600 Z', '#8BD369');
    npcProfilePath(ctx, 'M667 605 L796 581 L796 592 L668 618 Z', '#D7EDBA');
    ctx.restore();
    ctx.fillStyle = '#121319'; ctx.beginPath(); ctx.ellipse(758, 568, 11, 60, -.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(708, 510, 15, 28, .42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    npcProfilePath(ctx, a.upperLid, null, '#241D2A', 13);
  }
  npcProfilePath(ctx, a.nostril, c.outline);
  if (pony.fireBreathTimer > 0) {
    // Широко открытая пасть во время огненного выдоха — видать и глотку, и язычок!
    const mouthOpen = Math.min(1, pony.fireBreathTimer * 5.5);
    const mouthClose = pony.fireBreathTimer < 0.18 ? pony.fireBreathTimer / 0.18 : 1;
    const mo = mouthOpen * mouthClose;
    ctx.save();
    ctx.translate(844, 678);
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(0, 28 * mo, 48, -6 * mo);
    ctx.quadraticCurveTo(26, 18 * mo, -8, 20 * mo);
    ctx.quadraticCurveTo(-28, 14 * mo, -42, 0);
    ctx.closePath();
    ctx.fillStyle = '#3C1B14';
    ctx.fill();
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 6;
    ctx.stroke();
    // Яркий язычок внутри.
    ctx.beginPath();
    ctx.moveTo(-32, 2 * mo);
    ctx.quadraticCurveTo(-8, 22 * mo, 30, -2 * mo);
    ctx.quadraticCurveTo(6, 12 * mo, -20, 10 * mo);
    ctx.closePath();
    ctx.fillStyle = '#D4566E';
    ctx.fill();
    // Белый зубик.
    ctx.beginPath();
    ctx.moveTo(-12, 2 * mo);
    ctx.lineTo(-10, 12 * mo);
    ctx.lineTo(-4, 4 * mo);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#B0C4A3';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -4 * mo);
    ctx.lineTo(24, 6 * mo);
    ctx.lineTo(30, -4 * mo);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    npcProfilePath(ctx, a.smile, null, c.outline, 6);
    npcProfilePath(ctx, a.fang, '#FFFFFF', '#B0C4A3', 3.5);
  }

  // The original richly layered flame is pre-baked to a ten-frame atlas.
  if (pony.fireBreathTimer > 0) {
    const alpha = Math.min(1, pony.fireBreathTimer * 3.1) *
      (pony.fireBreathTimer < 0.25 ? pony.fireBreathTimer / 0.25 : 1);
    const frame = SPIKE_FIRE_ORDER[Math.floor(elapsed * 18) % SPIKE_FIRE_FRAME_COUNT];
    const texture = spikeFireFrames[frame];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(848, 682);
    // Only a very soft pulse remains; no conspicuous spinning or rotating plume.
    const pulse = Math.sin(elapsed * 5 + seed) * 0.018;
    ctx.scale(1 + pulse, 1 - pulse * .35);
    if (texture) {
      ctx.drawImage(texture, 0, -270, 1600, 540);
    } else {
      // Lightweight first-use fallback while the idle baker prepares the atlas.
      ctx.fillStyle = '#26733B'; ctx.fill(SPIKE_FIRE_OUTER);
      ctx.fillStyle = '#49B94B'; ctx.fill(SPIKE_FIRE_MID);
      ctx.fillStyle = '#B7F46B'; ctx.fill(SPIKE_FIRE_CORE);
    }
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

const discordProfileArt = {
  body: `M-14 -23 C-19 -39 -8 -52 2 -61 C13 -73 20 -84 18 -99
    L35 -99 C38 -80 29 -66 19 -53 C11 -42 17 -31 24 -22 Q5 -12 -14 -23 Z`,
  mane: `M1 -137 C-9 -129 -9 -116 -4 -104 L-9 -103 L-2 -92
    L-7 -90 L-2 -78 L-5 -75 L3 -65 L11 -71 Q19 -100 8 -128 Z`,
  neck: `M1 -129 C-5 -113 10 -101 5 -85 Q1 -75 -5 -70
    L1 -70 L-1 -66 L5 -67 L9 -63 L13 -67 L18 -63 L21 -70
    C34 -89 35 -108 24 -124 Z`,
  head: `M1 -134 C3 -143 16 -147 24 -140 C31 -135 29 -126 33 -120
    Q36 -115 43 -116 Q49 -117 50 -122 C55 -119 56 -112 53 -107
    Q53 -100 47 -100 Q39 -100 35 -106 Q28 -108 22 -112
    Q14 -107 7 -113 C0 -119 -2 -127 1 -134 Z`,
  cheek: `M13 -116 Q24 -110 29 -119`,
  ear: `M4 -134 Q-7 -139 -21 -143 Q-17 -130 -7 -129 L2 -128 Z`,
  innerEar: `M-17 -139 Q-8 -133 0 -133 Q-7 -127 -17 -139 Z`,
  antler: `M6 -141 L1 -141 Q-1 -151 -7 -155 Q-13 -160 -10 -167
    Q-7 -159 -1 -157 L-3 -165 Q-4 -171 1 -175 L0 -166 L4 -157
    Q10 -160 11 -168 Q14 -160 9 -154 L17 -156 Q21 -157 22 -165
    Q25 -155 19 -152 L7 -148 Z`,
  horn: `M16 -142 Q16 -151 24 -154 L29 -161 Q32 -166 36 -160
    L42 -162 Q47 -163 49 -157 L54 -158 Q61 -159 65 -153
    L71 -148 Q62 -153 56 -151 Q51 -147 46 -152 L40 -151
    Q37 -145 32 -149 L28 -146 Q24 -142 21 -140 Z`,
  hornRibs: `M22 -151 L27 -148 M29 -160 L33 -149 M35 -160 L39 -152
    M43 -160 L46 -153 M50 -156 L53 -151 M57 -156 L61 -152`,
  forelock: `M0 -139 Q-5 -147 -12 -148 L-6 -148 L-11 -152
    Q0 -151 7 -146 L4 -151 Q14 -146 12 -140 L7 -136 L9 -143 L3 -140 Z`,
  brow: `M12 -137 Q15 -145 24 -143 L31 -138 L26 -139 L28 -136
    Q20 -140 12 -137 Z`,
  eye: `M14 -131 Q21 -133 28 -128 C29 -121 25 -117 21 -119 Q15 -121 14 -131 Z`,
  lid: `M13.5 -132 Q21 -131 28 -127.5`,
  nostril: `M48 -118 Q44 -120 44 -116 Q47 -114 49 -116`,
  mouth: `M34 -108 Q42 -104 51 -109`,
  fang: `M49 -111 Q55 -113 58 -108 Q54 -106 52 -101 Z`,
  beard: `M42 -101 Q49 -103 51 -98 L48 -99 Q52 -94 47 -88
    L46 -94 L42 -86 Q39 -91 40 -95 L37 -93 Q37 -99 42 -101 Z`,
};

export function renderDiscordSilhouette(ctx, pony, elapsed, scale) {
  const a = discordProfileArt;
  const calm = reducedMotion();
  const rv = npcReactionVisual(pony, calm);
  const seed = pony.animSeed || 0;
  const shiverPhase = elapsed * Math.PI * 2 * 11.5;
  const shiverX = rv.shiver > 0.01 ? Math.sin(shiverPhase + seed) * 1.7 * rv.shiver : 0;
  const brace = rv.reactionMode === 'against' ? 1 + 0.15 * rv.reactionAmt : 1;
  const float = Math.sin(elapsed * 2.1 + seed) * 1.1;
  const tailWave = Math.sin(elapsed * 2.3 + seed) * 3 + rv.hair * 14 + Math.sin(shiverPhase * 1.15 + seed) * 2 * rv.shiver;
  const wing = Math.sin(elapsed * 4.2 + seed) * .05 + rv.hair * .10 + Math.sin(shiverPhase * 1.2 + seed) * .02 * rv.shiver;
  const moving = Math.min(1, Math.hypot(pony.vx || 0, pony.vz || 0) / 120);
  const step = Math.sin(pony.gaitPhase || 0) * moving;
  const gray = '#ACA793', grayOutline = '#77725F', brown = '#68413D', brownOutline = '#493330';
  const gold = '#EDD76B', goldOutline = '#B89C3D', white = '#FFFDF2';
  ctx.save(); ctx.translate(pony.x, pony.y);
  ctx.scale(faceScaleFor(pony) * scale * (pony.squashX || 1), scale * (pony.squashY || 1));
  ctx.translate(0, float + rv.bodyY);
  const bodyTilt = rv.bodyTilt * brace;
  if (bodyTilt !== 0) { ctx.translate(0, -4); ctx.rotate(bodyTilt); ctx.translate(0, 4); }
  if (shiverX !== 0) ctx.translate(shiverX, 0);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (pony.rideTilt) { ctx.translate(0, -65); ctx.rotate(pony.rideTilt * pony.facing); ctx.translate(0, 65); }

  // The red dragon tail, scales and white tuft remain behind the slender S-shaped body.
  ctx.strokeStyle = '#7D383C'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(13, -27);
  ctx.bezierCurveTo(-8, -5, -48, -8, -51, -30 + tailWave * .35);
  ctx.bezierCurveTo(-53, -49 + tailWave, -34, -56 + tailWave * .7, -23, -47); ctx.stroke();
  ctx.strokeStyle = '#B04D52'; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#E6A1BA'; ctx.strokeStyle = '#9C607C'; ctx.lineWidth = .8;
  for (let i = 0; i < 5; i++) {
    const x = -38 + i * 4.4, y = -48 + Math.sin(i * .65) * 4 + tailWave * .45;
    ctx.beginPath(); ctx.moveTo(x - 3, y + 3); ctx.quadraticCurveTo(x - 4, y - 4, x, y - 3); ctx.lineTo(x + 4, y + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  npcProfilePath(ctx, 'M-24 -49 Q-39 -62 -44 -57 L-35 -51 Q-52 -55 -50 -49 L-38 -45 L-47 -42 Q-35 -38 -22 -44 Z', white, '#D9D2C2', 1.3);
  npcProfilePath(ctx, a.body, brown, brownOutline, 2.4);

  // Two anatomically different hind legs: a goat hoof and a GREEN reptile foot.
  ctx.save(); npcProfilePivot(ctx, -4, -24, -step * .3);
  ctx.strokeStyle = '#C5A451'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-4, -24); ctx.quadraticCurveTo(-13, -12, -5, -7); ctx.stroke();
  npcProfilePath(ctx, 'M-11 -8 L2 -8 L5 -2 L-12 -2 Z', '#53472F', '#3D3729', 1.3); ctx.restore();
  ctx.save(); npcProfilePivot(ctx, 13, -24, step * .35);
  ctx.strokeStyle = '#52964F'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(13, -24); ctx.quadraticCurveTo(25, -15, 20, -8); ctx.lineTo(25, -5); ctx.stroke();
  ctx.strokeStyle = '#78BD5C'; ctx.lineWidth = 5; ctx.stroke();
  npcProfilePath(ctx, 'M18 -8 L25 -8 L30 -3 L35 -3 L34 0 L20 -1 Z', '#78BD5C', '#52964F', 1.4);
  npcProfilePath(ctx, 'M29 -3 L33 -5 L34 -1 L31 -1 Z M24 -3 L27 -5 L28 -1 L25 -1 Z', '#F8E8B5'); ctx.restore();

  // Far bat wing and near cyan feathered wing, both attached at the waist.
  ctx.save(); ctx.translate(-3, -47); ctx.rotate(-wing);
  npcProfilePath(ctx, 'M0 0 L-22 -20 L-17 -7 L-29 -13 L-20 -1 L-7 6 Z', '#6A628E', '#413B5C', 1.8);
  npcProfilePath(ctx, 'M-2 1 L-19 -15 M-5 2 L-21 -8', null, '#494461', 1); ctx.restore();
  ctx.save(); ctx.translate(3, -46); ctx.rotate(wing);
  npcProfilePath(ctx, 'M0 0 Q7 -20 27 -25 Q32 -21 24 -17 Q31 -16 23 -11 Q28 -8 17 -4 Q10 4 0 4 Z', '#1CA7D5', '#1288B5', 1.8);
  npcProfilePath(ctx, 'M3 0 Q14 -5 25 -19 M3 2 Q14 -1 23 -11 M4 3 Q12 4 18 -4', null, '#158FBE', 1.1); ctx.restore();

  npcProfilePath(ctx, a.mane, '#282627');
  // His long neck is gray fur, not an ivory strip. The ragged base joins the brown torso.
  npcProfilePath(ctx, a.neck, gray, grayOutline, 2.0);

  // Far eagle arm: brown upper limb and articulated golden fingers.
  ctx.strokeStyle = brownOutline; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(13, -67); ctx.quadraticCurveTo(29, -58, 25, -48); ctx.stroke();
  ctx.strokeStyle = brown; ctx.lineWidth = 4.5; ctx.stroke();
  npcProfilePath(ctx, 'M22 -49 L28 -49 L33 -45 L40 -45 L40 -42 L32 -42 L36 -39 L35 -37 L28 -41 L25 -37 L22 -38 L25 -43 L20 -43 Z', '#F0D948', goldOutline, 1.2);
  // Near lion arm and a single rounded paw, not a gray arm with a white mitten.
  ctx.strokeStyle = goldOutline; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-3, -68); ctx.quadraticCurveTo(-23, -56, -20, -40); ctx.stroke();
  ctx.strokeStyle = gold; ctx.lineWidth = 5.3; ctx.stroke();
  npcProfilePath(ctx, 'M-25 -40 Q-15 -43 -13 -36 Q-11 -28 -20 -29 Q-30 -28 -27 -36 Z', gold, goldOutline, 1.3);
  npcProfilePath(ctx, 'M-24 -35 L-25 -31 M-20 -35 L-21 -30 M-16 -35 L-17 -30', null, goldOutline, .9);

  // Side-profile head, with a downturned muzzle and a distinct round cheek/jaw.
  ctx.save();
  ctx.translate(rv.headBobX, rv.headBobY);
  npcProfilePivot(ctx, 14, -111, npcProfileClamp(rv.headTilt * .22 + rv.hair * .05, -.10, .10));
  npcProfilePath(ctx, a.ear, gray, grayOutline, 1.8);
  npcProfilePath(ctx, a.innerEar, '#E6ACCD');
  npcProfilePath(ctx, a.antler, '#F4F0D0', '#DED8B6', .7);
  npcProfilePath(ctx, a.horn, '#BEEAF3', '#7BB7CD', 1.4);
  npcProfilePath(ctx, a.hornRibs, null, '#7BB7CD', 1.0);
  npcProfilePath(ctx, a.head, gray, grayOutline, 2.1);
  npcProfilePath(ctx, a.cheek, null, grayOutline, 1.3);
  npcProfilePath(ctx, a.forelock, white, '#DAD7C6', .7);

  // Exactly ONE yellow eye. Its oblique lid and red pupil give him his sly expression.
  const closed = pony.blinkDuration > 0 || pony.expression === 'closed_soft';
  if (closed) {
    npcProfilePath(ctx, 'M14 -125 Q20 -119 27 -123', null, '#504C40', 1.7);
  } else {
    npcProfilePath(ctx, a.eye, '#F3E854', grayOutline, 1.0);
    ctx.save(); ctx.clip(npcProfilePaths.get(a.eye));
    const look = npcProfileClamp(pony.lookX || 0, -.5, .6) * 1.5;
    ctx.fillStyle = '#CF3039'; ctx.beginPath(); ctx.ellipse(24 + look, -125, 2.3, 4.7, -.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF8D5'; ctx.beginPath(); ctx.ellipse(23.5 + look, -126.7, .65, 1.1, .2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    npcProfilePath(ctx, a.lid, null, '#4E4B3F', 1.8);
  }
  npcProfilePath(ctx, a.brow, white);
  npcProfilePath(ctx, a.nostril, null, grayOutline, 1.2);
  npcProfilePath(ctx, a.mouth, null, '#6E6958', 1.25);
  npcProfilePath(ctx, a.fang, '#FFF7CC', '#D9D2AC', .65);
  npcProfilePath(ctx, a.beard, white, '#DAD7C6', .7);
  ctx.restore();
  ctx.restore();
}
