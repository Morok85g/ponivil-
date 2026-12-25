// «Стройка Эпплджек» — мини-игра в Красном амбаре (дом Эпплджек).
// Полноэкранный оверлей: на сцене домик с лужайкой, внизу панель с категориями:
// основа, крыша, окна, двери, сад, статуя, забор и дорожка.
// Всё рисуется кодом на canvas, поэтому работает офлайн.

import {
  TAU, OL, clamp, shade, rgba, rnd, fillRR, outline, starPath, heartPath,
  RAINBOW, WALL_COLORS, ROOF_COLORS,
  BASE_STYLES, baseDef, drawBase,
  ROOF_STYLES, roofDef, drawRoof,
  WINDOW_STYLES, drawWindow,
  DOOR_STYLES, drawDoor,
  GARDEN_STYLES, drawPlant,
  STATUE_STYLES, drawStatue,
  FENCE_STYLES, drawFence, drawGate,
  PATH_STYLES, drawPath,
} from './ApplejackBuilderArt.js?v=ajb-3';

const AJB_CSS = `
#ajb-root { --or:#ff9a3c; --or-d:#c9661a; --or-l:#ffd9a8; --ink:#5a3320; --panel:#fff8ec; }

  #ajb-root * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }

  #ajb-root { margin:0; width:100%; height:100%; overflow:hidden; overscroll-behavior:none; background:#ffe8c2; font-family:"Nunito","Segoe UI",system-ui,-apple-system,sans-serif; color:var(--ink); user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }

  #ajb-root #game { position:fixed; inset:0; display:flex; flex-direction:column; padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px); }

  #ajb-root #stageWrap { position:relative; flex:1 1 auto; min-height:0; min-width:0; overflow:hidden; background:#bfe9ff; }

  #ajb-root #stage { position:absolute; inset:0; width:100%; height:100%; display:block; touch-action:none; }

  #ajb-root #topbar { position:absolute; top:8px; left:8px; right:8px; display:flex; justify-content:space-between; pointer-events:none; z-index:5; }

  #ajb-root #topbar .tb { pointer-events:auto; width:clamp(42px, 7.5vmin, 54px); height:clamp(42px, 7.5vmin, 54px); border-radius:50%; border:3px solid #fff; background:rgba(255,255,255,.9); box-shadow:0 4px 10px rgba(120,70,20,.25); display:flex; align-items:center; justify-content:center; cursor:pointer; padding:0; transition:transform .12s; }

  #ajb-root #topbar .tb:active { transform:scale(.92); }

  #ajb-root #topbar .tb svg { width:58%; height:58%; }

  #ajb-root #topbar .tb.hidden { display:none; }

  #ajb-root #topbar .right { display:flex; gap:7px; }

  #ajb-root .finish-btn { position:absolute; right:12px; bottom:12px; z-index:5; border:none; border-radius:32px; padding:13px 26px; font:800 clamp(19px, 3.4vmin, 24px)/1 inherit; font-family:inherit; color:#fff; background:linear-gradient(180deg,#ffb04a,#f08a1a); box-shadow:0 6px 0 #c4660f, 0 10px 18px rgba(120,70,20,.35); cursor:pointer; }

  #ajb-root .finish-btn:active { transform:translateY(3px); box-shadow:0 3px 0 #c4660f; }

  #ajb-root .finish-btn.hidden { display:none; }

  #ajb-root #btnShotBack { display:none; position:absolute; top:10px; right:10px; z-index:6; width:clamp(42px, 7.5vmin, 54px); height:clamp(42px, 7.5vmin, 54px); border-radius:50%; border:3px solid #fff; background:rgba(255,255,255,.85); box-shadow:0 4px 10px rgba(120,70,20,.25); align-items:center; justify-content:center; cursor:pointer; padding:0; opacity:.8; }

  #ajb-root #btnShotBack svg { width:58%; height:58%; }

  #ajb-root.ajb-clean #panel, #ajb-root.ajb-clean #topbar, #ajb-root.ajb-clean .finish-btn { display:none; }

  #ajb-root.ajb-clean #btnShotBack { display:flex; }

  #ajb-root #panel { flex:0 0 auto; height:46%; min-height:220px; max-height:470px; background:var(--panel); border-top:5px solid #ffcf8a; border-radius:28px 28px 0 0; box-shadow:0 -8px 22px rgba(120,70,20,.18); position:relative; z-index:4; overflow:hidden; container-type:inline-size; }

  #ajb-root .panel-page { position:absolute; inset:0; display:none; flex-direction:column; padding:10px 12px 12px; overflow:hidden; }

  #ajb-root .panel-page.active { display:flex; }

  #ajb-root .panel-title { font-size:clamp(18px, 2.6vmin + 8px, 23px); font-weight:900; text-align:center; margin-bottom:8px; color:var(--or-d); flex:0 0 auto; }

  #ajb-root .big-btn { border:none; border-radius:28px; padding:14px 30px; font:800 22px/1 inherit; font-family:inherit; color:#fff; background:linear-gradient(180deg,#ffb04a,#f08a1a); box-shadow:0 6px 0 #c4660f; cursor:pointer; margin:0 auto; }

  #ajb-root .big-btn:active { transform:translateY(3px); box-shadow:0 3px 0 #c4660f; }

  #ajb-root .big-btn.alt { background:linear-gradient(180deg,#8fd3ff,#4f9be0); box-shadow:0 6px 0 #2f74b5; }

  #ajb-root .done-btns { flex:1; min-height:0; display:flex; flex-direction:column; justify-content:center; align-items:stretch; gap:8px; padding:0 26px; overflow-y:auto; }

  #ajb-root .done-btns .big-btn { margin:0; padding:10px 14px; font-size:clamp(17px, 2.4vmin + 8px, 22px); white-space:nowrap; flex:0 0 auto; }

  #ajb-root #tabs { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:5px; margin-bottom:8px; flex:0 0 auto; }

  #ajb-root .tab { min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; border:3px solid #ffe0b8; background:#fff; border-radius:14px; padding:5px 2px 4px; font:800 12px/1.05 inherit; font-family:inherit; color:#9a6034; cursor:pointer; }

  #ajb-root .tab svg { width:20px; height:20px; flex:0 0 auto; }

  #ajb-root .tab span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }

  #ajb-root .tab.active { background:linear-gradient(180deg,#ffb04a,#f08a1a); border-color:#d9770f; color:#fff; box-shadow:0 3px 0 #c4660f; }

  #ajb-root .tab.active svg path, #ajb-root .tab.active svg rect, #ajb-root .tab.active svg circle { stroke:#fff; fill:rgba(255,255,255,.3); }

  #ajb-root #grid { flex:1; overflow-y:auto; overflow-x:hidden; padding-bottom:8px; -webkit-overflow-scrolling:touch; }

  #ajb-root .sec-title { font-size:15px; font-weight:900; color:#b06a30; margin:6px 2px 6px; }

  #ajb-root .note { font-size:13px; font-weight:700; color:#a0704a; margin:0 2px 8px; line-height:1.3; }

  #ajb-root .chip-row { display:grid; grid-template-columns:repeat(auto-fill, minmax(84px, 1fr)); gap:7px; margin-bottom:6px; }

  #ajb-root .chip { display:flex; flex-direction:column; align-items:center; justify-content:flex-end; min-width:0; padding:6px 4px 6px; border-radius:18px; border:3px solid #ffe6c4; background:#fff; cursor:pointer; font-family:inherit; color:var(--ink); position:relative; }

  #ajb-root .chip canvas { width:100%; max-width:60px; height:auto; aspect-ratio:1; display:block; }

  #ajb-root .chip span { font-size:12px; font-weight:800; margin-top:2px; text-align:center; line-height:1.1; }

  #ajb-root .chip.active { border-color:#ff8a2a; background:#fff4e4; box-shadow:0 0 0 3px #ffe0b8 inset; }

  #ajb-root .chip.active::after { content:'✓'; position:absolute; top:-6px; right:-6px; width:24px; height:24px; border-radius:50%; background:#ff8a2a; color:#fff; font-size:15px; font-weight:900; display:flex; align-items:center; justify-content:center; border:2px solid #fff; }

  #ajb-root .swatch-row { display:flex; flex-wrap:wrap; gap:9px; margin-bottom:8px; padding:4px 2px; }

  #ajb-root .swatch { width:44px; height:44px; border-radius:50%; border:4px solid #fff; box-shadow:0 3px 8px rgba(120,70,20,.25); cursor:pointer; padding:0; }

  #ajb-root .swatch.active { outline:4px solid #ff8a2a; outline-offset:1px; transform:scale(1.06); }

  @container (min-width: 430px) {
    #ajb-root .chip-row { grid-template-columns:repeat(auto-fill, minmax(118px, 1fr)); gap:10px; }
    #ajb-root .chip { border-radius:22px; padding:8px 5px 9px; }
    #ajb-root .chip canvas { max-width:86px; }
    #ajb-root .chip span { font-size:14px; }
    #ajb-root .sec-title { font-size:17px; }
    #ajb-root .note { font-size:14px; }
  }

  @container (min-width: 520px) {
    #ajb-root #tabs { grid-template-columns:repeat(8, minmax(0, 1fr)); }
    #ajb-root .tab { flex-direction:row; gap:4px; padding:7px 4px; font-size:13px; }
  }

  @media (orientation: landscape) {
    #ajb-root #game { flex-direction:row; }
    #ajb-root #panel { height:100%; max-height:none; min-height:0; width:40%; min-width:290px; max-width:500px; border-top:none; border-left:5px solid #ffcf8a; border-radius:28px 0 0 28px; }
    #ajb-root .panel-page { padding:10px 12px 12px; }
    #ajb-root .panel-title { margin-bottom:6px; }
  }

#ajb-root{position:fixed;inset:0;z-index:12000;display:none;overflow:hidden;overscroll-behavior:none;background:#ffe8c2;font-family:"Nunito","Segoe UI",system-ui,-apple-system,sans-serif;color:var(--ink);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#ajb-root.ajb-open{display:block;animation:ajbIn .32s ease-out}
@keyframes ajbIn{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:none}}
#ajb-root button{font-family:inherit}
`;

const AJB_HTML = `
<div id="game">
  <div id="stageWrap">
    <canvas id="stage"></canvas>
    <div id="topbar">
      <button id="btnBack" class="tb" aria-label="Назад"><svg viewBox="0 0 24 24" fill="none"><path d="M14.5 5L8 12l6.5 7" stroke="#c9661a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="right">
        <button id="btnRandom" class="tb" aria-label="Сюрприз"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#ffd9a8" stroke="#c9661a" stroke-width="2"/><circle cx="8" cy="8" r="1.8" fill="#c9661a"/><circle cx="12" cy="12" r="1.8" fill="#c9661a"/><circle cx="16" cy="16" r="1.8" fill="#c9661a"/><circle cx="16" cy="8" r="1.8" fill="#c9661a"/><circle cx="8" cy="16" r="1.8" fill="#c9661a"/></svg></button>
        <button id="btnReset" class="tb" aria-label="Сброс"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12a7 7 0 1 0 2.3-5.2" stroke="#c9661a" stroke-width="3.2" stroke-linecap="round"/><path d="M5 4.5V8h3.6" stroke="#c9661a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button id="btnSound" class="tb" aria-label="Звук"><svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z" fill="#ffb04a" stroke="#c9661a" stroke-width="2" stroke-linejoin="round"/><path class="snd-on" d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#c9661a" stroke-width="2.6" stroke-linecap="round"/><path class="snd-off" d="M15.5 9l5 6M20.5 9l-5 6" stroke="#c9661a" stroke-width="2.8" stroke-linecap="round" style="display:none"/></svg></button>
        <button id="btnFull" class="tb" aria-label="Во весь экран"><svg viewBox="0 0 24 24" fill="none"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="#c9661a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
    </div>
    <button id="btnFinish" class="finish-btn hidden">Готово!</button>
    <button id="btnShotBack" aria-label="Вернуть кнопки" title="Вернуть кнопки"><svg viewBox="0 0 24 24" fill="none"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" stroke="#c9661a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="#c9661a"/></svg></button>
  </div>
  <div id="panel">
    <div id="buildPanel" class="panel-page active">
      <div id="tabs"></div>
      <div id="grid"></div>
    </div>
    <div id="donePanel" class="panel-page">
      <div class="panel-title">Ура! Дом готов!</div>
      <div class="done-btns">
        <button id="btnAgain" class="big-btn">Ещё раз</button>
        <button id="btnNew" class="big-btn alt">Новый дом</button>
        <button id="btnShot" class="big-btn alt">Чистый экран</button>
      </div>
    </div>
  </div>
</div>
`;

const AJB_INIT = function (root, api) {
  'use strict';
  const W = 1000, H = 700, MINW = 720;
  const LAWN_Y = 500;       // линия земли у дома
  const FENCE_Y = 614;      // линия забора
  const PLANT_L = { x: 182, y: 544 };
  const PLANT_R = { x: 818, y: 544 };
  const STATUE_P = { x: 742, y: 590 };
  const $ = (id) => root.querySelector('#' + id);
  const canvas = $('stage');
  const ctx = canvas.getContext('2d');
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- состояние
  const DEFAULT_STATE = { base: 'classic', floors: 1, wall: '#ffe3b3', roof: 'gable', roofCol: '#e2574c', win: 'square', door: 'wood', garden: 'daisies', statue: 'star', fence: 'picket', path: 'stone' };
  const PRESETS = [
    { id: 'twilight', label: 'Искорка', state: { base: 'logs', floors: 2, wall: '#d9c2ff', roof: 'shingles', roofCol: '#8a6fe0', win: 'star', door: 'star', garden: 'lavender', statue: 'star', fence: 'wrought', path: 'stars' } },
    { id: 'pinkie', label: 'Пинки Пай', state: { base: 'gingerbread', floors: 1, wall: '#ff9ecb', roof: 'chocolate', roofCol: '#8a5a36', win: 'candy', door: 'candy', garden: 'candy_trees', statue: 'heart', fence: 'candy', path: 'cookie' } },
    { id: 'rainbow', label: 'Радуга Дэш', state: { base: 'cloud', floors: 2, wall: '#eaf7ff', roof: 'rainbow', roofCol: '#ff8ec6', win: 'porthole', door: 'cloud', garden: 'bushes', statue: 'pinwheel', fence: 'white', path: 'rainbow' } },
    { id: 'fluttershy', label: 'Флаттершай', state: { base: 'classic', floors: 1, wall: '#e9f2c4', roof: 'flower', roofCol: '#74c15a', win: 'flowerbox', door: 'flower', garden: 'butterflies', statue: 'birdbath', fence: 'hedge', path: 'petals' } },
    { id: 'rarity', label: 'Рарити', state: { base: 'round', floors: 2, wall: '#f6eaff', roof: 'crystal', roofCol: '#b07ad9', win: 'stained', door: 'crystal', garden: 'roses', statue: 'fountain', fence: 'wrought', path: 'mosaic' } },
    { id: 'applejack', label: 'Эпплджек', state: { base: 'barn', floors: 1, wall: '#e2574c', roof: 'shingles', roofCol: '#b5402f', win: 'shutters', door: 'barn', garden: 'apple_tree', statue: 'apple', fence: 'picket', path: 'stone' } },
  ];
  const PHRASES = [
    'Вот это домик!', 'Ну и красота!', 'Как в сказке!', 'Я бы в таком жила!', 'Настоящая стройка!',
    'Яблочкам понравится!', 'Уютно, как в амбаре!', 'Ты настоящий строитель!', 'Крыша — просто класс!',
    'Вот так теремок!', 'Отличная работа!', 'Домик что надо!', 'Просто загляденье!',
    'Такой домик яблоням снится!', 'Крепко и красиво!', 'Мастер на все копыта!', 'Ух ты, красотища!',
    'Дом мечты!', 'Просто сказка!', 'Как картинка!', 'Словно в мультике!', 'Уютный уголок!',
    'Светлый и весёлый!', 'Красота да и только!', 'Здесь будет счастье!', 'Домик хоть куда!',
    'Яблочный восторг!', 'Строитель от бога!', 'Крыша, стены — класс!', 'Так держать!',
    'Вот это терем!', 'Сказочный домик!', 'Загляденье просто!', 'Очень милый дом!',
    'Прямо как в сказке!', 'Домик — просто чудо!', 'Мастер своего дела!', 'Ура, новоселье!',
    'Праздник для глаз!', 'Тепло и радостно!', 'Домик для друзей!', 'Вот так красота!',
  ];
  function defaultState() { return { ...DEFAULT_STATE }; }
  let state = defaultState();
  let phase = 'build';
  let activeTab = 'base';
  let phrase = PHRASES[0];
  let soundOn = true;
  let openGuard = 0;

  // ---------- звук
  let audioCtx = null;
  function audioAllowed() { const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null; return !ua || ua.hasBeenActive !== false; }
  function ac() {
    if (!soundOn) return null;
    if (!audioAllowed()) return null;
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; audioCtx = new AC(); }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(f, dur, opts) {
    if (!soundOn) return;
    opts = opts || {};
    const a = ac(); if (!a) return;
    const t = a.currentTime + (opts.delay || 0);
    const o = a.createOscillator(); const g = a.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.vol || 0.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    tap: () => tone(520, 0.07, { type: 'triangle', vol: 0.07 }),
    select: () => tone(640, 0.1, { to: 900, vol: 0.09 }),
    pop: () => tone(420, 0.1, { to: 760, vol: 0.1 }),
    hammer: () => { tone(240, 0.06, { type: 'square', vol: 0.05 }); tone(180, 0.08, { delay: 0.07, type: 'square', vol: 0.05 }); },
    success: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, { delay: i * 0.1, vol: 0.1, type: 'triangle' })); },
    sparkle: () => tone(1400, 0.2, { to: 2200, vol: 0.06, type: 'triangle' }),
  };

  // ---------- частицы
  const parts = [];
  function spawnSparkles(x, y, n, col) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = 30 + Math.random() * 90;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 90, life: 0.5 + Math.random() * 0.45, max: 0.95, col: col || pick(['#ffe27a', '#ffffff', '#ffb04a', '#8fd3ff']), size: 3 + Math.random() * 3.5, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 6, kind: 'star', drag: 1.5 });
    }
  }
  function spawnConfetti(n) {
    for (let i = 0; i < n; i++) {
      parts.push({ x: 500 + (Math.random() - 0.5) * 560, y: -20 - Math.random() * 180, vx: (Math.random() - 0.5) * 90, vy: 70 + Math.random() * 130, g: 50, life: 2.4 + Math.random() * 1.2, max: 3.4, col: RAINBOW[i % RAINBOW.length], size: 6 + Math.random() * 4.5, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 9, kind: 'rect', drag: 0.4 });
    }
  }
  function drawParticles(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt; p.vx *= Math.exp(-p.drag * dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = clamp(p.life / 0.4, 0, 1);
      ctx.save(); ctx.globalAlpha = k; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.kind === 'rect') { ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); }
      else { ctx.fillStyle = p.col; ctx.fill(starPath(0, 0, p.size, p.size * 0.45, 4, 0)); }
      ctx.restore();
    }
  }

  // ---------- сцена
  let view = { dpr: 1, scale: 1, tx: 0, ty: 0, wx0: -60, wy0: -140, wx1: 1060, wy1: 700 };
  let lastT = 0, active = false, rafId = 0, sceneT = 0;

  function resize() {
    const r = $('stageWrap').getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    const clean = root.classList.contains('ajb-clean');
    const portrait = r.height >= r.width * 1.1;
    let scale, tx, ty;
    if (clean && portrait) {
      // Чистый экран: дом крупнее и выше, чтобы над ним не было пустого неба.
      scale = Math.min(r.height / 760, r.width / 660);
      tx = r.width / 2 - 500 * scale;
      ty = r.height - 860 * scale;
    } else {
      scale = Math.min(r.height / H, r.width / MINW);
      tx = r.width / 2 - 500 * scale;
      ty = r.height - 700 * scale;
    }
    view = { dpr, scale, tx, ty, wx0: -tx / scale, wx1: (r.width - tx) / scale, wy0: -ty / scale, wy1: (r.height - ty) / scale };
  }

  function drawCloud(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    [[-46, 6, 26], [-12, -12, 34], [26, -4, 28], [52, 8, 20], [10, 10, 26]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); });
    ctx.restore();
  }

  function drawBackground(t) {
    // небо
    const skyTop = Math.min(view.wy0, -40) - 10;
    const sg = ctx.createLinearGradient(0, skyTop, 0, 420);
    sg.addColorStop(0, '#7fd0ff'); sg.addColorStop(0.6, '#c9eeff'); sg.addColorStop(1, '#fff3d0');
    ctx.fillStyle = sg; ctx.fillRect(view.wx0 - 20, skyTop, view.wx1 - view.wx0 + 40, 432 - skyTop);
    // солнце
    const sx = 118, sy = 86;
    const gg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150);
    gg.addColorStop(0, 'rgba(255,243,150,.75)'); gg.addColorStop(0.4, 'rgba(255,243,150,.28)'); gg.addColorStop(1, 'rgba(255,243,150,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sx, sy, 150, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe45c'; ctx.strokeStyle = '#f0b93c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx, sy, 44, 0, TAU); ctx.fill(); ctx.stroke();
    // облака (плывут)
    const span = Math.max(1400, view.wx1 - view.wx0 + 300);
    const c0 = view.wx0 - 150;
    [[0.10, 116, 1.0], [0.32, 74, 0.72], [0.55, 132, 1.1], [0.78, 92, 0.8], [0.96, 60, 0.62]].forEach(([u, y, s], i) => {
      const x = c0 + ((u * span + t * (7 + i * 2)) % span);
      drawCloud(x, y, s);
    });
    // далёкие холмы
    const drawHills = (baseY, r, col, step, off) => {
      ctx.fillStyle = col; ctx.beginPath();
      const x0 = Math.floor(view.wx0 / step) * step - step + off;
      ctx.moveTo(x0 - r, baseY + 30);
      for (let x = x0; x < view.wx1 + step + r; x += step) ctx.quadraticCurveTo(x, baseY - r * 0.9, x + step, baseY);
      ctx.lineTo(view.wx1 + step + r, 440); ctx.lineTo(x0 - r, 440); ctx.closePath(); ctx.fill();
    };
    drawHills(392, 90, '#a9e08a', 230, 0);
    drawHills(410, 70, '#8ad46c', 170, 80);
    // трава-лужайка
    const gy = 404;
    const gr = ctx.createLinearGradient(0, gy, 0, Math.max(720, view.wy1));
    gr.addColorStop(0, '#97dd74'); gr.addColorStop(0.45, '#83d163'); gr.addColorStop(1, '#69bf52');
    ctx.fillStyle = gr; ctx.fillRect(view.wx0 - 20, gy, view.wx1 - view.wx0 + 40, Math.max(720, view.wy1) - gy + 30);
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(view.wx0 - 20, gy + 2); ctx.lineTo(view.wx1 + 20, gy + 2); ctx.stroke();
    // травинки и цветные точки (детерминированно)
    for (let i = 0; i < 90; i++) {
      const x = -40 + rnd(i * 3.3 + 1) * 1080;
      const y = 430 + rnd(i * 7.9 + 2) * 268;
      if (Math.abs(x - 500) < 86 - (y - 500) * 0.02 && y > 490) continue;
      if (Math.abs(x - 500) < 170 && y < 512) continue;
      const col = i % 7 === 0 ? (i % 2 ? '#ffe27a' : '#ffffff') : 'rgba(70,150,60,.5)';
      ctx.strokeStyle = col; ctx.lineWidth = i % 7 === 0 ? 5 : 3.4; ctx.lineCap = 'round';
      if (i % 7 === 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2, y - 7, x + 6, y - 10); ctx.moveTo(x + 5, y); ctx.quadraticCurveTo(x + 5, y - 6, x + 9, y - 8); ctx.stroke(); }
    }
  }

  function drawSceneObjects(t) {
    const st = baseDef(state.base);
    const floors = state.floors === 2 ? 2 : 1;
    const fh = st.fh;

    // тень от дома
    ctx.fillStyle = 'rgba(60,40,20,.16)';
    ctx.beginPath(); ctx.ellipse(500, LAWN_Y + 6, st.w * 0.62, 17, 0, 0, TAU); ctx.fill();

    // дом
    ctx.save();
    ctx.translate(500, LAWN_Y);
    drawBase(ctx, state.base, state.wall, floors, t);
    // окна
    const ws = st.winS || 1;
    ctx.save(); ctx.translate(-st.winOff, -fh * 0.6); ctx.scale(ws, ws); drawWindow(ctx, state.win, state.roofCol, t); ctx.restore();
    ctx.save(); ctx.translate(st.winOff, -fh * 0.6); ctx.scale(ws, ws); drawWindow(ctx, state.win, state.roofCol, t); ctx.restore();
    if (floors === 2) {
      const ws2 = ws * 0.92;
      ctx.save(); ctx.translate(-st.winOff * 0.84, -fh - fh * 0.54); ctx.scale(ws2, ws2); drawWindow(ctx, state.win, state.roofCol, t); ctx.restore();
      ctx.save(); ctx.translate(st.winOff * 0.84, -fh - fh * 0.54); ctx.scale(ws2, ws2); drawWindow(ctx, state.win, state.roofCol, t); ctx.restore();
    }
    // порожек и дверь
    fillRR(ctx, -38, -6, 76, 15, 5, '#cfc7bb', OL, 4);
    const ds = st.doorS || 1;
    ctx.save(); ctx.translate(0, -2); ctx.scale(ds, ds); drawDoor(ctx, state.door, t); ctx.restore();
    // крыша
    const topW = floors === 2 ? st.w * 0.84 : st.w;
    const rd = roofDef(state.roof);
    ctx.save(); ctx.translate(0, -floors * fh); drawRoof(ctx, state.roof, state.roofCol, topW * rd.wide, t); ctx.restore();
    ctx.restore();

    // На чистом экране кадр уже — растения и украшение сдвигаем ближе к дому,
    // чтобы они целиком попали в скриншот.
    const cleanView = root.classList.contains('ajb-clean');
    const plantL = cleanView ? { x: 218, y: PLANT_L.y } : PLANT_L;
    const plantR = cleanView ? { x: 782, y: PLANT_R.y } : PLANT_R;
    const statueP = cleanView ? { x: 716, y: STATUE_P.y } : STATUE_P;
    // сад
    if (state.garden !== 'none') {
      ctx.save(); ctx.translate(plantL.x, plantL.y); drawPlant(ctx, state.garden, 0, t); ctx.restore();
      ctx.save(); ctx.translate(plantR.x, plantR.y); ctx.scale(0.94, 0.94); drawPlant(ctx, state.garden, 1, t); ctx.restore();
    }
    // статуя
    if (state.statue !== 'none') {
      ctx.fillStyle = 'rgba(60,40,20,.15)';
      ctx.beginPath(); ctx.ellipse(statueP.x, statueP.y + 2, 34, 8, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(statueP.x, statueP.y); drawStatue(ctx, state.statue, t + 1.3); ctx.restore();
    }
    // дорожка
    // Дорожка тянется до самого низа экрана, в том числе на крупном чистом кадре.
    drawPath(ctx, state.path, { tx: 500, tw: 30, bx: 500, bw: 142, y0: 503, y1: Math.max(712, view.wy1 + 12) }, t);
    // забор и калитка
    drawFence(ctx, state.fence, Math.min(view.wx0 - 30, -40), 448, FENCE_Y, t);
    drawFence(ctx, state.fence, 552, Math.max(view.wx1 + 30, 1040), FENCE_Y, t);
    drawGate(ctx, state.fence, FENCE_Y, t);
    // поздравительная лента, когда дом готов; на чистом экране её нет
    if (phase === 'done' && !root.classList.contains('ajb-clean')) {
      const topW = floors === 2 ? st.w * 0.84 : st.w;
      const rd = roofDef(state.roof);
      const span = topW * rd.wide;
      const roofH = (rd.id === 'gable' || rd.id === 'shingles') ? Math.min(140, span * 0.4) : Math.min(150, span * 0.42);
      const roofTop = LAWN_Y - floors * fh - roofH;
      // Лента висит высоко над крышей и не перекрывает дом.
      drawBanner(t, 500, roofTop - 84);
    }
  }

  function drawBanner(t, cx, topY) {
    const bh = 54;
    let fs = 27;
    ctx.save();
    ctx.font = '900 ' + fs + 'px "Nunito", system-ui, sans-serif';
    while (fs > 17 && ctx.measureText(phrase).width > 236) { fs -= 1; ctx.font = '900 ' + fs + 'px "Nunito", system-ui, sans-serif'; }
    const tw = ctx.measureText(phrase).width;
    const bw = clamp(Math.round(tw + 54), 156, 286);
    const bx = clamp(cx - bw / 2, view.wx0 + 32, view.wx1 - bw - 32);
    const by = Math.max(topY - bh + Math.sin(t * 3) * 3, view.wy0 + 64 / view.scale);
    // ленточки по бокам
    ctx.fillStyle = '#ff9a3c'; ctx.strokeStyle = OL; ctx.lineWidth = 4.5; ctx.lineJoin = 'round';
    [-1, 1].forEach((s) => {
      const x0 = s < 0 ? bx : bx + bw, d = s * 24;
      const p = new Path2D(); p.moveTo(x0, by + 8); p.lineTo(x0 + d, by + 8); p.lineTo(x0 + d - s * 11, by + bh - 8); p.lineTo(x0 + d, by + bh - 8); p.lineTo(x0, by + bh - 8); p.closePath();
      ctx.fill(p); ctx.stroke(p);
    });
    const p = new Path2D(); p.roundRect(bx, by, bw, bh, 26);
    ctx.fillStyle = 'rgba(90,51,32,.16)'; ctx.save(); ctx.translate(0, 5); ctx.fill(p); ctx.restore();
    outline(ctx, p, '#fffdf6', '#ff9a3c', 5);
    ctx.fillStyle = '#c9661a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(phrase, bx + bw / 2, by + bh / 2 + 1);
    [[bx + 15, by + 11], [bx + bw - 15, by + 11], [bx + 17, by + bh - 11], [bx + bw - 17, by + bh - 11]].forEach(([x, y], i) => {
      ctx.fillStyle = i % 2 ? '#ffd84d' : '#ffb04a';
      ctx.fill(starPath(x, y, 5.5, 2.4, 5, 0));
    });
    ctx.restore();
  }

  function frame(ts) {
    if (!active) { rafId = 0; return; }
    const t = ts / 1000;
    const dt = Math.min(0.05, Math.max(0, t - lastT || 0.016));
    lastT = t; sceneT = t;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.tx, view.dpr * view.ty);
    drawBackground(t);
    drawSceneObjects(t);
    drawParticles(dt);
    rafId = requestAnimationFrame(frame);
  }

  // ---------- превью для карточек
  function renderThumb(cv, drawFn, size) {
    size = size || 72;
    cv.width = size * 2; cv.height = size * 2;
    const c = cv.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, size, size);
    c.save(); drawFn(c, size); c.restore();
  }
  function thumbBase(id) {
    return (c, s) => {
      const st = baseDef(id);
      const k = Math.min((s * 0.84) / st.w, (s * 0.5) / st.fh);
      c.translate(s / 2, s * 0.86); c.scale(k, k);
      drawBase(c, id, st.defCol, 1, 0);
    };
  }
  function thumbRoof(id) {
    return (c, s) => {
      const rd = roofDef(id);
      const span = 280 * rd.wide;
      const hf = id === 'cone' ? 0.62 : id === 'flat' ? 0.16 : id === 'teapot_lid' ? 0.42 : 0.46;
      const k = Math.min((s * 0.86) / span, (s * 0.8) / (span * hf));
      c.translate(s / 2, s * 0.72); c.scale(k, k);
      drawRoof(c, id, rd.tcol, span, 0);
    };
  }
  function thumbWindow(id) { return (c, s) => { c.translate(s / 2, s / 2); c.scale(0.92, 0.92); drawWindow(c, id, '#e2574c', 0); }; }
  function thumbDoor(id) { return (c, s) => { c.translate(s / 2, s * 0.9); c.scale(0.62, 0.62); drawDoor(c, id, 0); }; }
  function thumbDash() {
    return (c, s) => {
      c.strokeStyle = '#e8cfa8'; c.lineWidth = 4; c.setLineDash([7, 6]);
      c.beginPath(); c.arc(s / 2, s / 2, s * 0.3, 0, TAU); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#c9a57a'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('—', s / 2, s / 2 - 1);
    };
  }
  function thumbGarden(id) { return id === 'none' ? thumbDash() : (c, s) => { c.translate(s / 2, s * 0.9); c.scale(0.56, 0.56); drawPlant(c, id, 0, 0); }; }
  function thumbStatue(id) { return id === 'none' ? thumbDash() : (c, s) => { c.translate(s / 2, s * 0.92); c.scale(0.54, 0.54); drawStatue(c, id, 0); }; }
  function thumbFence(id) {
    if (id === 'none') return thumbDash();
    return (c, s) => {
      const k = 0.62;
      c.translate(0, s * 0.2); c.scale(k, k);
      drawFence(c, id, 2, s / k - 2, 46, 0);
    };
  }
  function thumbPath(id) {
    return (c, s) => {
      c.translate(s / 2, s / 2);
      drawPath(c, id, { tx: 0, tw: 18, bx: 0, bw: 56, y0: -28, y1: 28 }, 0);
    };
  }
  function thumbPreset(ps) {
    return (c, s) => {
      const st = baseDef(ps.base);
      const rd = roofDef(ps.roof);
      const floors = ps.floors === 2 ? 2 : 1;
      const topW = floors === 2 ? st.w * 0.84 : st.w;
      const span = topW * rd.wide;
      const totalH = floors * st.fh + span * 0.42;
      const totalW = Math.max(st.w * 1.12, span);
      const k = Math.min((s * 0.9) / totalW, (s * 0.84) / totalH);
      c.translate(s / 2, s * 0.9); c.scale(k, k); c.translate(0, floors * st.fh);
      // стены и крыша
      drawBase(c, ps.base, ps.wall, floors, 0);
      const ws = st.winS || 1;
      c.save(); c.translate(-st.winOff, -st.fh * 0.6); c.scale(ws, ws); drawWindow(c, ps.win, ps.roofCol, 0); c.restore();
      c.save(); c.translate(st.winOff, -st.fh * 0.6); c.scale(ws, ws); drawWindow(c, ps.win, ps.roofCol, 0); c.restore();
      if (floors === 2) {
        c.save(); c.translate(-st.winOff * 0.84, -st.fh - st.fh * 0.54); c.scale(ws * 0.92, ws * 0.92); drawWindow(c, ps.win, ps.roofCol, 0); c.restore();
        c.save(); c.translate(st.winOff * 0.84, -st.fh - st.fh * 0.54); c.scale(ws * 0.92, ws * 0.92); drawWindow(c, ps.win, ps.roofCol, 0); c.restore();
      }
      const ds = st.doorS || 1;
      c.save(); c.translate(0, -1); c.scale(ds, ds); drawDoor(c, ps.door, 0); c.restore();
      c.save(); c.translate(0, -floors * st.fh); drawRoof(c, ps.roof, ps.roofCol, span, 0); c.restore();
    };
  }

  // ---------- панель и вкладки
  const TABS = [
    { id: 'base', label: 'Основа', icon: '<svg viewBox="0 0 24 24"><path d="M4 20V11l8-5 8 5v9z" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="#b06a30" stroke-width="2"/></svg>' },
    { id: 'roof', label: 'Крыша', icon: '<svg viewBox="0 0 24 24"><path d="M3 13L12 5l9 8z" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/><path d="M5 13v6h14v-6" fill="none" stroke="#b06a30" stroke-width="2"/></svg>' },
    { id: 'win', label: 'Окна', icon: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="16" rx="2" fill="#ffd9a8" stroke="#b06a30" stroke-width="2"/><path d="M12 4v16M5 12h14" fill="none" stroke="#b06a30" stroke-width="2"/></svg>' },
    { id: 'door', label: 'Двери', icon: '<svg viewBox="0 0 24 24"><path d="M6 20V7a6 6 0 0 1 12 0v13z" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="13" r="1.6" fill="#b06a30"/></svg>' },
    { id: 'garden', label: 'Сад', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3" fill="#ffd9a8" stroke="#b06a30" stroke-width="2"/><circle cx="7" cy="11" r="2.2" fill="#ffd9a8" stroke="#b06a30" stroke-width="2"/><circle cx="17" cy="11" r="2.2" fill="#ffd9a8" stroke="#b06a30" stroke-width="2"/><path d="M12 12v8" stroke="#b06a30" stroke-width="2" fill="none"/></svg>' },
    { id: 'statue', label: 'Статуя', icon: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/></svg>' },
    { id: 'fence', label: 'Забор', icon: '<svg viewBox="0 0 24 24"><path d="M5 20V8l2-3 2 3v12M15 20V8l2-3 2 3v12" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/><path d="M3 12h18M3 16h18" stroke="#b06a30" stroke-width="2" fill="none"/></svg>' },
    { id: 'path', label: 'Дорожка', icon: '<svg viewBox="0 0 24 24"><path d="M9 3h6l4 18H5z" fill="#ffd9a8" stroke="#b06a30" stroke-width="2" stroke-linejoin="round"/><path d="M9 10h6M8 15h8" stroke="#b06a30" stroke-width="2" fill="none"/></svg>' },
  ];
  const tabsEl = $('tabs'), gridEl = $('grid');
  const backBtn = $('btnBack'), randomBtn = $('btnRandom'), resetBtn = $('btnReset'), soundBtn = $('btnSound'), fullBtn = $('btnFull'), finishBtn = $('btnFinish');
  const btnShot = $('btnShot'), btnShotBack = $('btnShotBack');

  function makeChip(label, isActive, drawFn, onClick) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (isActive ? ' active' : '');
    const cv = document.createElement('canvas');
    renderThumb(cv, drawFn);
    b.appendChild(cv);
    const s = document.createElement('span'); s.textContent = label; b.appendChild(s);
    b.addEventListener('click', (e) => { e.stopPropagation(); ac(); onClick(); });
    return b;
  }
  function addSection(title) {
    const h = document.createElement('div'); h.className = 'sec-title'; h.textContent = title; gridEl.appendChild(h);
    const row = document.createElement('div'); row.className = 'chip-row'; gridEl.appendChild(row);
    return row;
  }
  function addNote(text) { const n = document.createElement('div'); n.className = 'note'; n.textContent = text; gridEl.appendChild(n); }
  function addSwatches(colors, current, onPick) {
    const sw = document.createElement('div'); sw.className = 'swatch-row';
    colors.forEach((col) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch' + (current === col ? ' active' : '');
      b.style.background = col; b.setAttribute('aria-label', 'Цвет');
      b.addEventListener('click', (e) => { e.stopPropagation(); ac(); onPick(col); });
      sw.appendChild(b);
    });
    gridEl.appendChild(sw);
  }

  function onChange(sound) {
    sfx[sound || 'tap']();
    if (phase === 'build') buildGrid();
  }
  function applyState(patch, sound, sparkle) {
    Object.assign(state, patch);
    if (sparkle) spawnSparkles(500, LAWN_Y - 120, 12);
    onChange(sound || 'hammer');
  }
  function applyPreset(ps) {
    state = { ...ps.state };
    activeTab = 'base';
    phrase = pick(PHRASES);
    sfx.pop();
    spawnSparkles(500, LAWN_Y - 150, 18);
    buildGrid();
  }
  function randomizeState() {
    const st = pick(BASE_STYLES);
    const rd = pick(ROOF_STYLES);
    state = {
      base: st.id,
      floors: Math.random() < 0.45 ? 2 : 1,
      wall: pick(WALL_COLORS.filter((cc) => cc !== '#ffffff')),
      roof: rd.id,
      roofCol: ROOF_COLORS.includes(rd.tcol) ? pick([rd.tcol, pick(ROOF_COLORS)]) : pick(ROOF_COLORS),
      win: pick(WINDOW_STYLES).id,
      door: pick(DOOR_STYLES).id,
      garden: pick(GARDEN_STYLES.slice(0, -1)).id,
      statue: pick(STATUE_STYLES).id,
      fence: pick(FENCE_STYLES).id,
      path: pick(PATH_STYLES).id,
    };
  }
  function nextPhrase() {
    let s = phrase;
    while (PHRASES.length > 1 && s === phrase) s = pick(PHRASES);
    phrase = s;
  }
  function buildTabs() {
    tabsEl.innerHTML = '';
    TABS.forEach((tb) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab' + (activeTab === tb.id ? ' active' : '');
      b.innerHTML = tb.icon + '<span>' + tb.label + '</span>';
      b.addEventListener('click', () => {
        if (activeTab === tb.id) return;
        activeTab = tb.id; sfx.tap();
        buildGrid();
        gridEl.scrollTop = 0;
      });
      tabsEl.appendChild(b);
    });
  }

  function buildGrid() {
    const keepScroll = gridEl.scrollTop;
    buildTabs();
    gridEl.innerHTML = '';
    if (activeTab === 'base') {
      const rPreset = addSection('Дома главных пони');
      PRESETS.forEach((ps) => rPreset.appendChild(makeChip(ps.label, false, thumbPreset(ps.state), () => applyPreset(ps))));
      const rFl = addSection('Этажность');
      rFl.appendChild(makeChip('Один этаж', state.floors === 1, thumbFloors(1), () => applyState({ floors: 1 }, 'select')));
      rFl.appendChild(makeChip('Два этажа', state.floors === 2, thumbFloors(2), () => applyState({ floors: 2 }, 'select')));
      const rBase = addSection('Стиль дома');
      BASE_STYLES.forEach((st) => rBase.appendChild(makeChip(st.label, state.base === st.id, thumbBase(st.id), () => applyState({ base: st.id, wall: st.defCol }, 'select', true))));
      addSection('Цвет стен');
      addSwatches(WALL_COLORS, state.wall, (col) => applyState({ wall: col }, 'pop'));
      addNote('Выбери готовый домик пони или собери свой: стиль, этажи и цвет стен. А ещё есть крыша, окна, двери, сад, статуя, забор и дорожка!');
    } else if (activeTab === 'roof') {
      const r = addSection('Форма крыши');
      ROOF_STYLES.forEach((rd) => r.appendChild(makeChip(rd.label, state.roof === rd.id, thumbRoof(rd.id), () => applyState({ roof: rd.id }, 'select', true))));
      addSection('Цвет крыши');
      addSwatches(ROOF_COLORS, state.roofCol, (col) => applyState({ roofCol: col }, 'pop'));
      addNote('Радужная, облачная, корона, кристальная и клубничная крыши всегда своего цвета. Остальные красятся любым цветом.');
    } else if (activeTab === 'win') {
      const r = addSection('Форма окон');
      WINDOW_STYLES.forEach((wd) => r.appendChild(makeChip(wd.label, state.win === wd.id, thumbWindow(wd.id), () => applyState({ win: wd.id }, 'select', true))));
      addNote('Окна ставятся по обе стороны дома на каждом этаже. Ставни и цветочные ящики подстраиваются под цвет крыши.');
    } else if (activeTab === 'door') {
      const r = addSection('Какая дверь');
      DOOR_STYLES.forEach((dd) => r.appendChild(makeChip(dd.label, state.door === dd.id, thumbDoor(dd.id), () => applyState({ door: dd.id }, 'select', true))));
      addNote('Дверь всегда стоит посередине дома, к ней ведёт дорожка от калитки.');
    } else if (activeTab === 'garden') {
      const r = addSection('Растения у дома');
      GARDEN_STYLES.forEach((gd) => r.appendChild(makeChip(gd.label, state.garden === gd.id, thumbGarden(gd.id), () => applyState({ garden: gd.id }, 'select', true))));
      addNote('Растения растут по обе стороны от домика.');
    } else if (activeTab === 'statue') {
      const r = addSection('Украшение на лужайке');
      STATUE_STYLES.forEach((sd) => r.appendChild(makeChip(sd.label, state.statue === sd.id, thumbStatue(sd.id), () => applyState({ statue: sd.id }, 'select', true))));
      addNote('Статуя стоит на лужайке справа от дорожки. Фонтан, вертушка, мельница и фонарик — живые и двигаются!');
    } else if (activeTab === 'fence') {
      const r = addSection('Забор перед домом');
      FENCE_STYLES.forEach((fd) => r.appendChild(makeChip(fd.label, state.fence === fd.id, thumbFence(fd.id), () => applyState({ fence: fd.id }, 'select', true))));
      addNote('Забор идёт по всей лужайке, а посередине — калитка с сердечком.');
    } else if (activeTab === 'path') {
      const r = addSection('Дорожка от калитки к дому');
      PATH_STYLES.forEach((pd) => r.appendChild(makeChip(pd.label, state.path === pd.id, thumbPath(pd.id), () => applyState({ path: pd.id }, 'select', true))));
      addNote('Дорожка ведёт от калитки прямо к двери дома.');
    }
    gridEl.scrollTop = keepScroll;
  }
  function thumbFloors(n) {
    return (c, s) => {
      for (let k = 0; k < n; k++) {
        const w = 44 - k * 8, y = s - 14 - k * 22;
        c.fillStyle = k ? '#ffe6bf' : '#fff3dd'; c.strokeStyle = OL; c.lineWidth = 3.5;
        c.beginPath(); c.roundRect(s / 2 - w / 2, y - 20, w, 20, 5); c.fill(); c.stroke();
        c.fillStyle = '#7fd3f5'; c.fillRect(s / 2 - 7, y - 14, 14, 10);
        c.strokeStyle = '#fffaf0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s / 2, y - 14); c.lineTo(s / 2, y - 4); c.moveTo(s / 2 - 7, y - 9); c.lineTo(s / 2 + 7, y - 9); c.stroke();
      }
      c.strokeStyle = OL; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(s / 2 - 24, s - 14 - (n - 1) * 22 - 20); c.lineTo(s / 2, s - 14 - (n - 1) * 22 - 34); c.lineTo(s / 2 + 24, s - 14 - (n - 1) * 22 - 20); c.stroke();
      c.fillStyle = '#ffb04a'; c.beginPath(); c.moveTo(s / 2 - 24, s - 14 - (n - 1) * 22 - 20); c.lineTo(s / 2, s - 14 - (n - 1) * 22 - 34); c.lineTo(s / 2 + 24, s - 14 - (n - 1) * 22 - 20); c.closePath(); c.fill();
      c.stroke();
    };
  }

  function showPanel(id) {
    root.querySelectorAll('.panel-page').forEach((p) => p.classList.toggle('active', p.id === id));
  }
  function setCleanShot(on) {
    root.classList.toggle('ajb-clean', Boolean(on));
    resize();
  }
  function updateUI() {
    if (phase !== 'done') root.classList.remove('ajb-clean');
    showPanel(phase === 'done' ? 'donePanel' : 'buildPanel');
    randomBtn.classList.toggle('hidden', phase === 'done');
    resetBtn.classList.toggle('hidden', phase === 'done');
    finishBtn.classList.toggle('hidden', phase !== 'build');
    finishBtn.textContent = 'Готово!';
    if (phase === 'build') buildGrid();
  }
  function finishHouse() {
    if (phase !== 'build') return;
    sfx.success(); spawnConfetti(80); spawnSparkles(500, LAWN_Y - 140, 24);
    nextPhrase();
    phase = 'done'; updateUI();
  }
  function newHouse() {
    randomizeState();
    activeTab = 'base';
    phrase = pick(PHRASES);
    phase = 'build'; sfx.select(); spawnSparkles(500, LAWN_Y - 120, 10);
    updateUI();
  }
  function goBack() {
    if (phase === 'done') { phase = 'build'; sfx.tap(); updateUI(); return; }
    api.close();
  }

  // ---------- события
  backBtn.addEventListener('click', () => { ac(); goBack(); });
  randomBtn.addEventListener('click', () => {
    ac();
    if (phase !== 'build') return;
    randomizeState(); sfx.pop(); spawnSparkles(500, LAWN_Y - 120, 12);
    gridEl.scrollTop = 0; buildGrid();
  });
  resetBtn.addEventListener('click', () => {
    if (phase !== 'build') return;
    state = defaultState(); phrase = pick(PHRASES); sfx.tap();
    gridEl.scrollTop = 0; buildGrid();
  });
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.querySelector('.snd-on').style.display = soundOn ? '' : 'none';
    soundBtn.querySelector('.snd-off').style.display = soundOn ? 'none' : '';
    if (soundOn) { ac(); sfx.pop(); }
  });
  fullBtn.addEventListener('click', () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) { const fn = el.requestFullscreen || el.webkitRequestFullscreen; if (fn) fn.call(el); }
    else { const fn = document.exitFullscreen || document.webkitExitFullscreen; if (fn) fn.call(document); }
  });
  finishBtn.addEventListener('click', () => { ac(); finishHouse(); });
  $('btnAgain').addEventListener('click', () => { ac(); phase = 'build'; sfx.select(); updateUI(); });
  $('btnNew').addEventListener('click', () => { ac(); newHouse(); });
  btnShot.addEventListener('click', () => { ac(); sfx.tap(); setCleanShot(true); });
  btnShotBack.addEventListener('click', (e) => { e.stopPropagation(); ac(); sfx.tap(); setCleanShot(false); });

  canvas.addEventListener('pointerdown', (e) => {
    ac();
    const r = canvas.getBoundingClientRect();
    const lx = (e.clientX - r.left - view.tx) / view.scale;
    const ly = (e.clientY - r.top - view.ty) / view.scale;
    spawnSparkles(clamp(lx, view.wx0, view.wx1), clamp(ly, view.wy0, view.wy1), 5);
    sfx.sparkle();
  });
  // тап, открывший стройку в игре, «долетает» до оверлея как click — гасим его
  ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
    root.addEventListener(ev, (e) => {
      if (performance.now() < openGuard) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  });

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  document.addEventListener('fullscreenchange', () => setTimeout(resize, 120));
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('stageWrap'));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

  // ---------- запуск
  buildGrid();
  updateUI();
  return {
    back: goBack,
    show() {
      active = true;
      openGuard = performance.now() + 500;
      phase = 'build'; activeTab = 'base';
      phrase = pick(PHRASES);
      parts.length = 0;
      root.classList.remove('ajb-clean');
      updateUI();
      resize();
      lastT = 0;
      if (!rafId) rafId = requestAnimationFrame(frame);
      ac();
      sfx.pop();
    },
    hide() {
      active = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    },
    getState: () => ({ ...state }),
    apply(patch) { Object.assign(state, patch || {}); buildGrid(); },
  };
};

export class ApplejackBuilderGame {
  constructor({ onClose } = {}) {
    this.onClose = onClose;
    this.opened = false;
    this.root = null;
    this.api = null;
    this._key = (e) => {
      if (!this.opened) return;
      if (e.key === 'Escape') { e.preventDefault(); this.api?.back?.(); }
    };
  }

  _build() {
    if (this.root) return;
    const r = document.createElement('div');
    r.id = 'ajb-root';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Стройка Эпплджек');
    r.innerHTML = `<style>${AJB_CSS}</style>${AJB_HTML}`;
    document.body.append(r);
    this.root = r;
    // Не пропускаем касания в игру под оверлеем.
    ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'wheel', 'touchstart', 'touchend', 'touchmove', 'contextmenu'].forEach((ev) => {
      r.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    });
    window.addEventListener('keydown', this._key);
    this.api = AJB_INIT(r, { close: () => this.close() });
  }

  open() {
    if (this.opened) return;
    this._build();
    this.opened = true;
    this.root.classList.add('ajb-open');
    this.api.show();
  }

  close() {
    if (!this.opened) return;
    this.opened = false;
    this.api.hide();
    this.root.classList.remove('ajb-open');
    this.onClose?.();
  }

  getState() { return this.api ? this.api.getState() : null; }
  setState(patch) { if (this.api) this.api.apply(patch); }
}
