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

// Завиток-спиралька: прядь свёрнута в кольцо, витки разделяет контур.
function duSpiralCurl(ctx, cx, cy, r, dir, hc, turns = 1.35, a0 = -Math.PI / 2) {
  const spacing = (r * 0.82) / turns;
  const w = Math.max(3.6, spacing - 1.9);
  duHairTube(ctx, (c) => { c.beginPath(); duHairSpiral(c, cx, cy, r, turns, a0, dir); }, hc, w);
}

// Длинный локон: изогнутая прядь, которая на конце закручивается в спираль.
function duCurledLock(ctx, pts, curl, hc, w = 11, turns = 1.3) {
  duHairTube(ctx, (c) => { c.beginPath(); duHairSmooth(c, pts); }, hc, w, { hi: w >= 10 });
  if (curl) duSpiralCurl(ctx, curl[0], curl[1], curl[2], curl[3], hc, curl[4] == null ? turns : curl[4]);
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
    // Высокий хвост на резинке и длинный прямой хвост до пояса.
    back(() => {
      ctx.moveTo(124,150); ctx.bezierCurveTo(118,104,146,84,180,84); ctx.bezierCurveTo(214,84,242,104,236,150);
      ctx.bezierCurveTo(238,172,232,188,222,198); ctx.lineTo(138,198); ctx.bezierCurveTo(128,188,122,172,124,150);
      ctx.closePath();
      ctx.moveTo(190,110); ctx.bezierCurveTo(228,74,266,110,262,176);
      ctx.bezierCurveTo(258,238,268,300,262,360);
      ctx.bezierCurveTo(258,392,236,400,220,388);
      ctx.bezierCurveTo(232,348,238,292,232,230);
      ctx.bezierCurveTo(228,178,214,132,190,110);
      ctx.closePath();
    });
    lines([[[240,150],[250,230],[250,320],[240,380]], [[228,150],[236,230],[236,320],[232,370]]], 0.3);
    ctx.save(); ctx.translate(212, 104); ctx.rotate(-0.5);
    ctx.fillStyle = '#3b2a63'; ctx.strokeStyle = '#1f1435'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-9, -6, 18, 12, 5); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }
  if (style === 'pinkie') {
    // Большое облако кудрей: пышные завитки на концах и кудряшка, торчащая вверх.
    const puffs = [
      [146,104,27],[180,94,31],[216,102,27],
      [114,130,29],[246,130,29],
      [96,168,31],[264,168,31],
      [90,210,32],[270,210,32],
      [94,252,32],[266,252,32],
      [108,288,30],[252,288,30],
      [136,312,28],[180,318,30],[224,312,28],
    ];
    duCloudHair(ctx, puffs, hc, [
      [122,140,17,-1],[238,140,17,1],[104,214,18,-1],[256,214,18,1],[128,280,16,1],[232,280,16,-1],[176,180,16,-1],
    ]);
    duSpiralCurl(ctx, 104, 272, 17, -1, hc, 1.4);
    duSpiralCurl(ctx, 256, 272, 17, 1, hc, 1.4);
    duSpiralCurl(ctx, 132, 304, 16, 1, hc, 1.35);
    duSpiralCurl(ctx, 228, 304, 16, -1, hc, 1.35);
    duSpiralCurl(ctx, 180, 312, 16, -1, hc, 1.3);
    duSpiralCurl(ctx, 96, 200, 15, -1, hc, 1.25);
    duSpiralCurl(ctx, 264, 200, 15, 1, hc, 1.25);
    duCurledLock(ctx, [[176,96],[168,80],[176,68],[190,68]], [190,78,11,1,1.2], hc, 9);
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
      ctx.moveTo(160,90); ctx.lineTo(150,60); ctx.lineTo(172,84); ctx.closePath();
      ctx.moveTo(186,86); ctx.lineTo(202,56); ctx.lineTo(198,88); ctx.closePath();
    });
    lines([[[128,150],[120,190],[126,232]], [[232,150],[240,190],[234,232]], [[152,160],[150,196],[154,232]], [[208,160],[210,196],[206,232]]], 0.26);
    return;
  }
  if (style === 'rarity') {
    // Пышная шапка, волны по бокам и крупные тугие локоны-спиральки на концах.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(96,168,112,206,94,254);
      ctx.bezierCurveTo(80,292,102,318,120,310);
      ctx.bezierCurveTo(116,338,140,356,160,342);
      ctx.quadraticCurveTo(180,356,200,342);
      ctx.bezierCurveTo(220,356,244,338,240,310);
      ctx.bezierCurveTo(258,318,280,292,266,254);
      ctx.bezierCurveTo(248,206,264,168,238,130);
      ctx.closePath();
    });
    lines([[[120,160],[104,210],[116,260]], [[240,160],[256,210],[244,260]], [[150,150],[140,208],[152,262]], [[210,150],[220,208],[208,262]]], 0.26);
    duSpiralCurl(ctx, 104, 296, 18, -1, hc, 1.5);
    duSpiralCurl(ctx, 256, 296, 18, 1, hc, 1.5);
    duSpiralCurl(ctx, 132, 334, 17, -1, hc, 1.45);
    duSpiralCurl(ctx, 228, 334, 17, 1, hc, 1.45);
    duSpiralCurl(ctx, 180, 340, 17, 1, hc, 1.4);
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
    // Очень длинные мягкие волосы до бёдер и завитки на концах.
    back(() => {
      ctx.moveTo(120,130);
      ctx.bezierCurveTo(96,186,116,240,100,300);
      ctx.bezierCurveTo(88,352,100,404,126,420);
      ctx.bezierCurveTo(144,432,162,436,180,432);
      ctx.bezierCurveTo(198,436,216,432,234,420);
      ctx.bezierCurveTo(260,404,272,352,260,300);
      ctx.bezierCurveTo(244,240,264,186,240,130);
      ctx.closePath();
    });
    lines([[[116,170],[106,240],[112,320],[122,390]], [[244,170],[254,240],[248,320],[238,390]], [[146,160],[142,250],[150,340],[156,410]], [[214,160],[218,250],[210,340],[204,410]]], 0.24);
    duSpiralCurl(ctx, 122, 410, 16, -1, hc, 1.4);
    duSpiralCurl(ctx, 238, 410, 16, 1, hc, 1.4);
    duSpiralCurl(ctx, 180, 424, 16, -1, hc, 1.35);
    return;
  }
  if (style === 'celestia') {
    // Очень длинные струящиеся волны: объём на макушке, плавные волны и завитки на концах.
    back(() => {
      ctx.moveTo(118,128);
      ctx.bezierCurveTo(86,174,110,226,92,280);
      ctx.bezierCurveTo(76,328,98,366,84,404);
      ctx.bezierCurveTo(96,436,130,444,150,428);
      ctx.quadraticCurveTo(180,442,210,428);
      ctx.bezierCurveTo(230,444,264,436,276,404);
      ctx.bezierCurveTo(262,366,284,328,268,280);
      ctx.bezierCurveTo(250,226,274,174,242,128);
      ctx.closePath();
    });
    lines([[[112,180],[98,240],[104,310],[94,380]], [[248,180],[262,240],[256,310],[266,380]], [[144,160],[136,240],[146,320],[136,400]], [[216,160],[224,240],[214,320],[224,400]]], 0.24);
    duSpiralCurl(ctx, 100, 414, 17, -1, hc, 1.45);
    duSpiralCurl(ctx, 260, 414, 17, 1, hc, 1.45);
    duSpiralCurl(ctx, 146, 430, 16, 1, hc, 1.35);
    duSpiralCurl(ctx, 214, 430, 16, -1, hc, 1.35);
    return;
  }
  if (style === 'luna') {
    // Длинные тёмные волосы с мягкими волнами до середины спины.
    back(() => {
      ctx.moveTo(120,130);
      ctx.bezierCurveTo(100,180,114,230,102,290);
      ctx.bezierCurveTo(94,340,106,380,118,398);
      ctx.bezierCurveTo(130,412,148,414,160,404);
      ctx.quadraticCurveTo(180,416,200,404);
      ctx.bezierCurveTo(212,414,230,412,242,398);
      ctx.bezierCurveTo(254,380,266,340,258,290);
      ctx.bezierCurveTo(246,230,260,180,240,130);
      ctx.closePath();
    });
    lines([[[118,170],[108,240],[116,310],[124,380]], [[242,170],[252,240],[244,310],[236,380]], [[150,150],[142,250],[150,340],[158,388]], [[210,150],[218,250],[210,340],[202,388]]], 0.22);
    duSpiralCurl(ctx, 124, 392, 14, -1, hc, 1.3);
    duSpiralCurl(ctx, 236, 392, 14, 1, hc, 1.3);
    return;
  }
  if (style === 'cadance') {
    // Длинные мягкие волны до середины спины, концы завиваются в локоны.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(96,176,116,222,100,268);
      ctx.bezierCurveTo(86,310,104,348,122,362);
      ctx.bezierCurveTo(132,382,156,384,168,368);
      ctx.quadraticCurveTo(180,378,192,368);
      ctx.bezierCurveTo(204,384,228,382,238,362);
      ctx.bezierCurveTo(256,348,274,310,260,268);
      ctx.bezierCurveTo(244,222,264,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[124,350]], [[244,170],[256,230],[248,300],[236,350]], [[146,160],[140,240],[148,320],[158,360]], [[214,160],[220,240],[212,320],[202,360]]], 0.26);
    duSpiralCurl(ctx, 118, 356, 17, -1, hc, 1.45);
    duSpiralCurl(ctx, 242, 356, 17, 1, hc, 1.45);
    duSpiralCurl(ctx, 150, 372, 15, 1, hc, 1.35);
    duSpiralCurl(ctx, 210, 372, 15, -1, hc, 1.35);
    return;
  }
  if (style === 'sunset') {
    // Пышные волны до лопаток, концы крупно подкручены наружу.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(94,176,114,222,96,268);
      ctx.bezierCurveTo(82,306,108,332,130,320);
      ctx.bezierCurveTo(140,340,164,340,176,322);
      ctx.quadraticCurveTo(180,332,184,322);
      ctx.bezierCurveTo(196,340,220,340,230,320);
      ctx.bezierCurveTo(252,332,278,306,264,268);
      ctx.bezierCurveTo(246,222,266,176,238,130);
      ctx.closePath();
    });
    lines([[[114,170],[102,220],[108,272],[128,304]], [[246,170],[258,220],[252,272],[232,304]], [[148,160],[140,220],[146,270],[162,312]], [[212,160],[220,220],[214,270],[198,312]]], 0.26);
    duSpiralCurl(ctx, 112, 300, 16, -1, hc, 1.4);
    duSpiralCurl(ctx, 248, 300, 16, 1, hc, 1.4);
    return;
  }
  if (style === 'trixie') {
    // Длинные волнистые волосы с объёмом и кончиками, загнутыми наружу.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(98,176,114,222,98,266);
      ctx.bezierCurveTo(86,306,104,346,118,362);
      ctx.bezierCurveTo(104,372,92,362,86,344);
      ctx.bezierCurveTo(96,382,128,388,146,370);
      ctx.lineTo(214,370);
      ctx.bezierCurveTo(232,388,264,382,274,344);
      ctx.bezierCurveTo(268,362,256,372,242,362);
      ctx.bezierCurveTo(256,346,274,306,262,266);
      ctx.bezierCurveTo(246,222,262,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[126,352]], [[244,170],[256,230],[248,300],[234,352]], [[148,160],[142,240],[150,320],[160,356]], [[212,160],[218,240],[210,320],[200,356]]], 0.26);
    return;
  }
  if (style === 'starlight') {
    // Очень длинные гладкие волосы, концы мягко загибаются внутрь.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(104,180,112,260,104,330);
      ctx.bezierCurveTo(100,370,112,394,128,402);
      ctx.bezierCurveTo(140,408,154,406,162,398);
      ctx.quadraticCurveTo(180,408,198,398);
      ctx.bezierCurveTo(206,406,220,408,232,402);
      ctx.bezierCurveTo(248,394,260,370,256,330);
      ctx.bezierCurveTo(248,260,256,180,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[112,250],[116,330],[126,388]], [[240,170],[248,250],[244,330],[234,388]], [[152,150],[144,250],[150,340],[158,392]], [[208,150],[216,250],[210,340],[202,392]]], 0.26);
    duSpiralCurl(ctx, 130, 394, 14, -1, hc, 1.3);
    duSpiralCurl(ctx, 230, 394, 14, 1, hc, 1.3);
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
    // Пышное каре до подбородка, концы мягко загибаются внутрь и завиваются.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(102,158,104,192,116,210);
      ctx.quadraticCurveTo(134,224,154,212);
      ctx.quadraticCurveTo(168,222,180,216);
      ctx.quadraticCurveTo(192,222,206,212);
      ctx.quadraticCurveTo(226,224,244,210);
      ctx.bezierCurveTo(256,192,258,158,238,130);
      ctx.closePath();
    });
    duSpiralCurl(ctx, 112, 200, 13, -1, hc, 1.3);
    duSpiralCurl(ctx, 248, 200, 13, 1, hc, 1.3);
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
    // Волосы до середины спины с загнутыми концами, сверху большой розовый бант.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(102,172,110,232,102,286);
      ctx.bezierCurveTo(98,320,122,338,144,324);
      ctx.quadraticCurveTo(160,340,180,332);
      ctx.quadraticCurveTo(200,340,216,324);
      ctx.bezierCurveTo(238,338,262,320,258,286);
      ctx.bezierCurveTo(250,232,258,172,238,130);
      ctx.closePath();
    });
    lines([[[120,170],[110,230],[116,290],[134,322]], [[240,170],[250,230],[244,290],[226,322]], [[150,160],[144,240],[150,310],[160,330]], [[210,160],[216,240],[210,310],[200,330]]], 0.26);
    duSpiralCurl(ctx, 128, 322, 15, -1, hc, 1.35);
    duSpiralCurl(ctx, 232, 322, 15, 1, hc, 1.35);
    duBow(ctx, 180, 78, 30, '#ff4fa3', '#ffd1e8');
    return;
  }
  if (style === 'lyra') {
    // Длинные мягкие волосы до середины спины с лёгкими волнами и локонами.
    back(() => {
      ctx.moveTo(122,130);
      ctx.bezierCurveTo(98,176,112,222,98,268);
      ctx.bezierCurveTo(84,312,104,348,124,360);
      ctx.bezierCurveTo(134,378,158,380,170,364);
      ctx.quadraticCurveTo(180,374,190,364);
      ctx.bezierCurveTo(202,380,226,378,236,360);
      ctx.bezierCurveTo(256,348,276,312,262,268);
      ctx.bezierCurveTo(248,222,262,176,238,130);
      ctx.closePath();
    });
    lines([[[116,170],[104,230],[112,300],[126,348]], [[244,170],[256,230],[248,300],[234,348]], [[148,160],[142,240],[150,320],[160,356]], [[212,160],[218,240],[210,320],[200,356]]], 0.26);
    duSpiralCurl(ctx, 120, 354, 16, -1, hc, 1.4);
    duSpiralCurl(ctx, 240, 354, 16, 1, hc, 1.4);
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
    // Ровная прямая чёлка до бровей и длинные пряди у лица.
    front(() => {
      head();
      ctx.lineTo(212,136); ctx.quadraticCurveTo(196,140,180,139);
      ctx.quadraticCurveTo(164,140,146,136);
      ctx.quadraticCurveTo(142,140,138,142);
      closeSide();
    });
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
    duSpiralCurl(ctx, 206, 116, 10, 1, hc, 1.2);
    duSpiralCurl(ctx, 158, 116, 9, -1, hc, 1.2);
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
    // Большая волна-чёлка набок и локоны перед плечами.
    front(() => {
      head();
      ctx.bezierCurveTo(222,114,202,100,182,106);
      ctx.bezierCurveTo(160,112,144,128,138,148);
      closeSide();
    });
    duSpiralCurl(ctx, 136, 158, 11, -1, hc, 1.25);
    duCurledLock(ctx, [[130,168],[124,196],[126,222]], [126, 236, 14, -1, 1.35], hc, 11);
    duCurledLock(ctx, [[230,168],[236,196],[234,222]], [234, 236, 14, 1, 1.35], hc, 11);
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
      ctx.bezierCurveTo(186,142,166,150,156,172);
      ctx.bezierCurveTo(150,166,144,156,142,146);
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
    // Волосы плавно зачёсаны назад с объёмом на макушке, лоб открыт.
    front(() => {
      head();
      ctx.bezierCurveTo(216,108,194,96,168,102);
      ctx.bezierCurveTo(150,108,138,124,136,142);
      closeSide();
    });
    duSpiralCurl(ctx, 228, 124, 10, 1, hc, 1.2);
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
    duHairTube(ctx, (c) => { c.beginPath(); duHairSmooth(c, [[164,96],[156,84],[162,72]]); }, hc, 6);
  } else if (style === 'sweetie') {
    // Кудрявая чёлка, розовый ободок и локоны у щёк.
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
    duSpiralCurl(ctx, 228, 170, 11, 1, hc, 1.3);
    duSpiralCurl(ctx, 132, 170, 11, -1, hc, 1.3);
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

