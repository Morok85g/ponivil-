// Пекарня Пинки Пай — мини-игра внутри «Сахарного уголка» (дом Пинки Пай).
// Полноэкранный оверлей поверх основной игры: открывается тапом по пекарскому
// столику в комнате sugarcube, закрывается кнопкой «Назад» или клавишей Escape.

const PBK_CSS = `
#pbk-root { --pink:#ff7fb5; --pink-d:#e0568f; --pink-l:#ffd0e4; --ink:#5a2140; --panel:#fff3fa; }

  #pbk-root * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }

  #pbk-root { margin:0; width:100%; height:100%; overflow:hidden; overscroll-behavior:none; background:#ffd9ec; font-family:"Nunito","Segoe UI",system-ui,-apple-system,sans-serif; color:var(--ink); user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }

  #pbk-root #game { position:fixed; inset:0; display:flex; flex-direction:column; padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px); }

  #pbk-root #stageWrap { position:relative; flex:1 1 auto; min-height:0; min-width:0; overflow:hidden; background:#ffd9ec; }

  #pbk-root #stage { position:absolute; inset:0; width:100%; height:100%; display:block; touch-action:none; }

  #pbk-root #topbar { position:absolute; top:8px; left:8px; right:8px; display:flex; justify-content:space-between; pointer-events:none; z-index:5; }

  #pbk-root #topbar .tb { pointer-events:auto; width:clamp(42px, 7.5vmin, 54px); height:clamp(42px, 7.5vmin, 54px); border-radius:50%; border:3px solid #fff; background:rgba(255,255,255,.88); box-shadow:0 4px 10px rgba(160,40,90,.25); display:flex; align-items:center; justify-content:center; cursor:pointer; padding:0; transition:transform .12s; }

  #pbk-root #topbar .tb:active { transform:scale(.92); }

  #pbk-root #topbar .tb svg { width:58%; height:58%; }

  #pbk-root #topbar .tb.hidden { display:none; }

  #pbk-root #topbar .right { display:flex; gap:7px; }

  #pbk-root .finish-btn { position:absolute; right:12px; bottom:12px; z-index:5; border:none; border-radius:32px; padding:13px 26px; font:800 clamp(19px, 3.4vmin, 24px)/1 inherit; font-family:inherit; color:#fff; background:linear-gradient(180deg,#ff8fbf,#f0559a); box-shadow:0 6px 0 #c33a78, 0 10px 18px rgba(160,40,90,.35); cursor:pointer; }

  #pbk-root .finish-btn:active { transform:translateY(3px); box-shadow:0 3px 0 #c33a78; }

  #pbk-root .finish-btn.hidden { display:none; }

  #pbk-root #btnShotBack { display:none; position:absolute; top:10px; right:10px; z-index:6; width:clamp(42px, 7.5vmin, 54px); height:clamp(42px, 7.5vmin, 54px); border-radius:50%; border:3px solid #fff; background:rgba(255,255,255,.85); box-shadow:0 4px 10px rgba(160,40,90,.25); align-items:center; justify-content:center; cursor:pointer; padding:0; opacity:.8; }

  #pbk-root #btnShotBack svg { width:58%; height:58%; }

  #pbk-root.pbk-clean #panel, #pbk-root.pbk-clean #topbar, #pbk-root.pbk-clean .finish-btn { display:none; }

  #pbk-root.pbk-clean #btnShotBack { display:flex; }

  #pbk-root #panel { flex:0 0 auto; height:42%; min-height:196px; max-height:440px; background:var(--panel); border-top:5px solid #ffc2de; border-radius:28px 28px 0 0; box-shadow:0 -8px 22px rgba(160,40,90,.18); position:relative; z-index:4; overflow:hidden; container-type:inline-size; }

  #pbk-root .panel-page { position:absolute; inset:0; display:none; flex-direction:column; padding:12px 14px 14px; overflow:hidden; }

  #pbk-root .panel-page.active { display:flex; }

  #pbk-root .panel-title { font-size:clamp(18px, 2.6vmin + 8px, 23px); font-weight:900; text-align:center; margin-bottom:8px; color:var(--pink-d); flex:0 0 auto; }

  #pbk-root .hint { text-align:center; font-size:15px; font-weight:700; color:#8a4a6c; margin-bottom:8px; }

  #pbk-root .kind-grid { flex:1; display:grid; grid-template-columns:repeat(auto-fit, minmax(84px, 1fr)); grid-auto-rows:max-content; gap:8px; align-content:safe center; overflow-y:auto; overflow-x:hidden; padding:2px; }

  #pbk-root .kind-card { border:3px solid #ffd0e4; background:#fff; border-radius:20px; padding:3px 2px 5px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:2px; cursor:pointer; box-shadow:0 4px 0 #f0b6d2; font-family:inherit; color:var(--ink); min-width:0; overflow:hidden; }

  #pbk-root .kind-card:active { transform:translateY(2px); box-shadow:0 2px 0 #f0b6d2; }

  #pbk-root .kind-card canvas { width:100%; max-width:78px; aspect-ratio:1; height:auto; display:block; flex:0 0 auto; }

  #pbk-root .kind-card span { font-size:13px; font-weight:800; line-height:1.1; text-align:center; max-width:100%; }

  @container (min-width: 430px) {

    #pbk-root .kind-grid { grid-template-columns:repeat(auto-fit, minmax(124px, 1fr)); gap:12px; }

    #pbk-root .kind-card { border-radius:24px; padding:6px 4px 9px; }

    #pbk-root .kind-card canvas { max-width:128px; }

    #pbk-root .kind-card span { font-size:16px; }

    #pbk-root .chip-row { grid-template-columns:repeat(auto-fill, minmax(96px, 1fr)); }

    #pbk-root .chip canvas { max-width:68px; }

    #pbk-root .chip span { font-size:13px; }

  
}

  #pbk-root .progress { height:26px; border-radius:14px; background:#ffd9ec; border:3px solid #ffb3d6; overflow:hidden; margin:6px 16px 12px; flex:0 0 auto; }

  #pbk-root .progress > div { height:100%; width:0%; border-radius:12px; background:linear-gradient(90deg,#ffd84d,#ff8fbf,#ff5fa2); transition:width .18s; }

  #pbk-root .big-btn { border:none; border-radius:28px; padding:14px 30px; font:800 24px/1 inherit; font-family:inherit; color:#fff; background:linear-gradient(180deg,#ff8fbf,#f0559a); box-shadow:0 6px 0 #c33a78; cursor:pointer; margin:0 auto; }

  #pbk-root .big-btn:active { transform:translateY(3px); box-shadow:0 3px 0 #c33a78; }

  #pbk-root .big-btn.alt { background:linear-gradient(180deg,#8fd3ff,#4f9be0); box-shadow:0 6px 0 #2f74b5; }

  #pbk-root .done-btns { flex:1; min-height:0; display:flex; flex-direction:column; justify-content:center; align-items:stretch; gap:8px; padding:0 26px; overflow-y:auto; }

  #pbk-root .done-btns .big-btn { margin:0; padding:10px 14px; font-size:clamp(17px, 2.4vmin + 8px, 22px); white-space:nowrap; flex:0 0 auto; }

  #pbk-root #btnPinkie { background:linear-gradient(180deg,#ffe08a,#ffc94d); box-shadow:0 6px 0 #d99a1c; color:#7a4414; }

  #pbk-root #btnPinkie:active { box-shadow:0 3px 0 #d99a1c; }

  #pbk-root #decorPanel { padding-top:10px; }

  #pbk-root #tabs { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px; margin-bottom:8px; flex:0 0 auto; }

  @container (min-width: 520px) {
 #pbk-root #tabs { grid-template-columns:repeat(4, minmax(0, 1fr)); }
 
}

  #pbk-root .tab { min-width:0; display:flex; align-items:center; justify-content:center; gap:5px; border:3px solid #ffd0e4; background:#fff; border-radius:16px; padding:8px 6px; font:800 14px/1 inherit; font-family:inherit; color:#9a5a7c; cursor:pointer; }

  #pbk-root .tab svg { width:20px; height:20px; flex:0 0 auto; }

  #pbk-root .tab span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

  #pbk-root .tab.active { background:linear-gradient(180deg,#ff8fbf,#f0559a); border-color:#e0568f; color:#fff; box-shadow:0 3px 0 #c33a78; }

  #pbk-root #grid { flex:1; overflow-y:auto; overflow-x:hidden; padding-bottom:8px; -webkit-overflow-scrolling:touch; }

  #pbk-root .sec-title { font-size:15px; font-weight:900; color:#b05580; margin:6px 2px 6px; }

  #pbk-root .note { font-size:13px; font-weight:700; color:#a06a86; margin:0 2px 8px; }

  #pbk-root .chip-row { display:grid; grid-template-columns:repeat(auto-fill, minmax(84px, 1fr)); gap:7px; margin-bottom:6px; }

  #pbk-root .chip { display:flex; flex-direction:column; align-items:center; justify-content:flex-end; min-width:0; padding:6px 4px 6px; border-radius:18px; border:3px solid #ffd9ec; background:#fff; cursor:pointer; font-family:inherit; color:var(--ink); position:relative; }

  #pbk-root .chip canvas { width:100%; max-width:58px; height:auto; aspect-ratio:1; display:block; }

  #pbk-root .chip span { font-size:12px; font-weight:800; margin-top:2px; text-align:center; line-height:1.1; }

  #pbk-root .chip.active { border-color:#ff5fa2; background:#fff0f7; box-shadow:0 0 0 3px #ffd0e4 inset; }

  #pbk-root .chip.active::after { content:'✓'; position:absolute; top:-6px; right:-6px; width:24px; height:24px; border-radius:50%; background:#ff5fa2; color:#fff; font-size:15px; font-weight:900; display:flex; align-items:center; justify-content:center; border:2px solid #fff; }

  #pbk-root .swatch-row { display:flex; flex-wrap:wrap; gap:9px; margin-bottom:6px; padding:4px 2px; }

  #pbk-root .swatch { width:46px; height:46px; border-radius:50%; border:4px solid #fff; box-shadow:0 3px 8px rgba(160,40,90,.25); cursor:pointer; padding:0; }

  #pbk-root .swatch.active { outline:4px solid #ff5fa2; outline-offset:1px; transform:scale(1.06); }

  @media (orientation: landscape) {

    #pbk-root #game { flex-direction:row; }

    #pbk-root #panel { height:100%; max-height:none; min-height:0; width:36%; min-width:264px; max-width:470px; border-top:none; border-left:5px solid #ffc2de; border-radius:28px 0 0 28px; }

    #pbk-root .panel-page { padding:10px 12px 12px; }

    #pbk-root .panel-title { margin-bottom:6px; }

  
}
#pbk-root{position:fixed;inset:0;z-index:12000;display:none;overflow:hidden;overscroll-behavior:none;background:#ffd9ec;font-family:"Nunito","Segoe UI",system-ui,-apple-system,sans-serif;color:var(--ink);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#pbk-root.pbk-open{display:block;animation:pbkIn .32s ease-out}
@keyframes pbkIn{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:none}}
#pbk-root button{font-family:inherit}

`;

const PBK_HTML = `
<div id="game">
  <div id="stageWrap">
    <canvas id="stage"></canvas>
    <div id="topbar">
      <button id="btnBack" class="tb" aria-label="Назад"><svg viewBox="0 0 24 24" fill="none"><path d="M14.5 5L8 12l6.5 7" stroke="#e0568f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="right">
        <button id="btnRandom" class="tb" aria-label="Сюрприз"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#ffd0e4" stroke="#e0568f" stroke-width="2"/><circle cx="8" cy="8" r="1.8" fill="#e0568f"/><circle cx="12" cy="12" r="1.8" fill="#e0568f"/><circle cx="16" cy="16" r="1.8" fill="#e0568f"/><circle cx="16" cy="8" r="1.8" fill="#e0568f"/><circle cx="8" cy="16" r="1.8" fill="#e0568f"/></svg></button>
        <button id="btnReset" class="tb" aria-label="Сброс"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12a7 7 0 1 0 2.3-5.2" stroke="#e0568f" stroke-width="3.2" stroke-linecap="round"/><path d="M5 4.5V8h3.6" stroke="#e0568f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button id="btnSound" class="tb" aria-label="Звук"><svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z" fill="#ff8fbf" stroke="#e0568f" stroke-width="2" stroke-linejoin="round"/><path class="snd-on" d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#e0568f" stroke-width="2.6" stroke-linecap="round"/><path class="snd-off" d="M15.5 9l5 6M20.5 9l-5 6" stroke="#e0568f" stroke-width="2.8" stroke-linecap="round" style="display:none"/></svg></button>
        <button id="btnFull" class="tb" aria-label="Во весь экран"><svg viewBox="0 0 24 24" fill="none"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="#e0568f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
    </div>
    <button id="btnFinish" class="finish-btn hidden">Готово!</button>
    <button id="btnShotBack" aria-label="Вернуть кнопки" title="Вернуть кнопки"><svg viewBox="0 0 24 24" fill="none"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" stroke="#e0568f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="#e0568f"/></svg></button>
  </div>
  <div id="panel">
    <div id="choosePanel" class="panel-page active">
      <div class="panel-title">Что испечём?</div>
      <div id="kindGrid" class="kind-grid"></div>
    </div>
    <div id="mixPanel" class="panel-page">
      <div class="panel-title">Заводим тесто!</div>
      <div class="hint">Нажимай на миску или на кнопку — мешай тесто.</div>
      <div class="progress"><div id="mixBar"></div></div>
      <div class="mix-center"></div>
      <button id="btnMix" class="big-btn">Мешать!</button>
      <div class="mix-center"></div>
    </div>
    <div id="bakePanel" class="panel-page">
      <div class="panel-title">Печём в духовке…</div>
      <div class="hint">Скоро будет готово!</div>
      <div class="progress"><div id="bakeBar"></div></div>
    </div>
    <div id="decorPanel" class="panel-page">
      <div id="tabs"></div>
      <div id="grid"></div>
    </div>
    <div id="donePanel" class="panel-page">
      <div class="panel-title">Ура! Угощение готово!</div>
      <div class="done-btns">
        <button id="btnAgain" class="big-btn">Ещё раз</button>
        <button id="btnOther" class="big-btn alt">Другой десерт</button>
        <button id="btnPinkie" class="big-btn">Спрятать Пинки Пай</button>
        <button id="btnShot" class="big-btn alt">Чистый экран</button>
      </div>
    </div>
  </div>
</div>
`;

const PBK_INIT = function (root, api) {
'use strict';
const TAU = Math.PI * 2;
const W = 1000, H = 700, Q = 2;
const ORIGIN = { x: 500, y: 596 };   // plate top center in world coordinates
const MINW = 720;                    // minimum visible world width
const $ = (id) => root.querySelector('#' + id);
const canvas = $('stage');
const ctx = canvas.getContext('2d');

// ---------- utils
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function hexRGB(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHex(r, g, b) { return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function mix(c1, c2, t) { const a = hexRGB(c1), b = hexRGB(c2); return rgbHex(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)); }
const lighten = (c, t) => mix(c, '#ffffff', t);
const darken = (c, t) => mix(c, '#3a1428', t);
function rgba(c, a) { const [r, g, b] = hexRGB(c); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; }
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function rrp(x, y, w, h, r) { const p = new Path2D(); r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; }
function rr(c, x, y, w, h, r) { c.fill(rrp(x, y, w, h, r)); }
function fillP(c, path, color, round) { c.fillStyle = color; c.fill(path); if (round) { c.lineJoin = 'round'; c.lineWidth = round; c.strokeStyle = color; c.stroke(path); } }
function strokeP(c, path, color, lw) { c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = lw; c.strokeStyle = color; c.stroke(path); }
function scaledPath(path, sx, sy) { const q = new Path2D(); q.addPath(path, new DOMMatrix().scale(sx, sy)); return q; }
function movedPath(path, dx, dy) { const q = new Path2D(); q.addPath(path, new DOMMatrix().translate(dx, dy)); return q; }
function extrude(path, h, step) { const p = new Path2D(); step = step || 3; for (let d = 0; d <= h; d += step) p.addPath(path, new DOMMatrix().translate(0, d)); if (h % step) p.addPath(path, new DOMMatrix().translate(0, h)); return p; }
function outlined(c, path, fill, outline, lw) { strokeP(c, path, outline, lw * 2); c.fillStyle = fill; c.fill(path); }
const scratch = document.createElement('canvas').getContext('2d');

// ---------- data
const RAINBOW = ['#FF3F7C', '#FF9226', '#FFDD1A', '#3BDB6E', '#22AEFF', '#8E63FF'];
const SPR_COLORS = ['#FF3D95', '#FFD01A', '#22D6A0', '#22A8FF', '#8E63FF', '#FF7F1A'];
const KINDS = [ { id: 'cake', label: 'Торт' }, { id: 'pie', label: 'Пирог' }, { id: 'cupcakes', label: 'Кексы' }, { id: 'eclair', label: 'Пирожное' }, { id: 'bun', label: 'Булочка' }, { id: 'donut', label: 'Пончик' } ];
const SHAPES = [ { id: 'round', label: 'Круглый' }, { id: 'square', label: 'Квадрат' }, { id: 'heart', label: 'Сердечко' }, { id: 'star', label: 'Звёздочка' } ];
const FLAVORS = [
  { id: 'vanilla', label: 'Ваниль', c: '#FFD45C', d: '#F2A227', l: '#FFF0A2' },
  { id: 'chocolate', label: 'Шоколад', c: '#A8593A', d: '#6E3214', l: '#CE855C' },
  { id: 'strawberry', label: 'Клубника', c: '#FF7BAE', d: '#F23E89', l: '#FFB4D1' },
  { id: 'lemon', label: 'Лимон', c: '#FFE33C', d: '#F2B200', l: '#FFF692' },
  { id: 'mint', label: 'Мята', c: '#74EFBF', d: '#25C993', l: '#C2FCE9' },
  { id: 'berry', label: 'Черника', c: '#B08AFF', d: '#7942E8', l: '#DCCBFF' },
  { id: 'rainbow', label: 'Радуга', c: '#FF9CCB', d: '#FF5FA8', l: '#FFE2F1', rainbow: true },
];
const GLAZE_TYPES = [ { id: 'glaze', label: 'Глазурь' }, { id: 'choc', label: 'Шоколад' }, { id: 'caramel', label: 'Карамель' }, { id: 'cream', label: 'Крем' }, { id: 'whip', label: 'Сливки' }, { id: 'fondant', label: 'Помадка' }, { id: 'none', label: 'Без' } ];
const PALETTE = ['#FF6FAE', '#FF3D8E', '#FFA6CE', '#FF4D4D', '#D63A5E', '#FF8A2E', '#FFB347', '#FFD21F', '#FFF3A6', '#FFFFFF', '#FFF7D6', '#4FE05A', '#2FBF71', '#9BE07A', '#3FE0A8', '#1FC7B6', '#38B6FF', '#3B6BFF', '#7C9CFF', '#9C7BFF', '#C9A6FF'];
const CHOC_PALETTE = ['#8a5a36', '#5b3524', '#f1dcc0', '#e0709a', '#6fbf73', '#4fc7a4', '#5a8fe0', '#8a6fe0', '#e8c24a', '#e07a3a'];
const CARAMEL_PALETTE = ['#ffc66b', '#ee9a2e', '#c9761c', '#8a4a16', '#ffe0a3', '#e5533d', '#e86a9a', '#9ed36a', '#5fc7b8', '#7fa8f0'];
const CREAM_PALETTE = ['#fff6fa', '#ffe1ef', '#ffc2de', '#ff8fbf', '#ffd0a8', '#fff0a8', '#ffd84d', '#c8f5d8', '#8fe0b0', '#c8ecff', '#8fd3ff', '#d9c8ff', '#b79bff', '#ffd6d6', '#ff8a8a'];
const WHIP_PALETTE = ['#fffafc', '#ffe3f0', '#ffc9e2', '#ff9ecb', '#ff7fb5', '#fff1cf', '#ffe08a', '#d8f7e6', '#b6ecd2', '#d6efff', '#b9e0ff', '#e6dcff', '#cbb8ff', '#ffd9d0'];
const FONDANT_PALETTE = ['#ff6fae', '#ff3d8e', '#ff9ec4', '#ff4d4d', '#ff8a2e', '#ffd21f', '#fff3c4', '#ffffff', '#4fe05a', '#2fbf71', '#3fe0a8', '#38b6ff', '#3b6bff', '#9c7bff', '#d6b8ff', '#b07a52'];
function paletteFor(type) {
  if (type === 'choc') return CHOC_PALETTE;
  if (type === 'caramel') return CARAMEL_PALETTE;
  if (type === 'cream') return CREAM_PALETTE;
  if (type === 'whip') return WHIP_PALETTE;
  if (type === 'fondant') return FONDANT_PALETTE;
  return PALETTE;
}
const SPRINKLES = [ { id: 'none', label: 'Без' }, { id: 'rainbow', label: 'Радужная' }, { id: 'choc', label: 'Шоколадная' }, { id: 'hearts', label: 'Сердечки' }, { id: 'stars', label: 'Звёздочки' }, { id: 'flowers', label: 'Цветочки' }, { id: 'berries', label: 'Ягодки' }, { id: 'glitter', label: 'Блёстки' } ];
const TOPPERS = [
  { id: 'candles', label: 'Свечки' }, { id: 'strawberry', label: 'Клубничка' }, { id: 'cherry', label: 'Вишенки' },
  { id: 'macaron', label: 'Макарон' }, { id: 'star', label: 'Звёздочка' }, { id: 'flower', label: 'Цветочек' }, { id: 'marshmallow', label: 'Зефирка' },
  { id: 'butterfly', label: 'Бабочки' }, { id: 'crystal', label: 'Кристаллики' }, { id: 'beads', label: 'Бусинки' },
  { id: 'apple', label: 'Яблочки' }, { id: 'balloon', label: 'Шарики' }, { id: 'rainbow', label: 'Радуга' }, { id: 'sparkle', label: 'Искорка' },
];
const TOP_ORDER = TOPPERS.map((t) => t.id);
const TOP_WIDE = { butterfly: 1.1, balloon: 1.2, rainbow: 1.5, apple: 1.05, sparkle: 1.05 };
const TOP_CFG = {
  cake:   { md: 54, candles: 5, strawberry: 3, cherry: 3, macaron: 2, star: 2, flower: 3, marshmallow: 4, butterfly: 3, crystal: 3, beads: 3, apple: 3, balloon: 2, rainbow: 2, sparkle: 3 },
  pie:    { md: 58, candles: 5, strawberry: 3, cherry: 3, macaron: 2, star: 2, flower: 3, marshmallow: 4, butterfly: 3, crystal: 3, beads: 3, apple: 3, balloon: 2, rainbow: 2, sparkle: 3 },
  eclair: { md: 38, candles: 3, strawberry: 2, cherry: 3, macaron: 3, star: 3, flower: 3, marshmallow: 3, butterfly: 2, crystal: 3, beads: 2, apple: 2, balloon: 2, rainbow: 1, sparkle: 2 },
  bun:    { md: 42, candles: 3, strawberry: 2, cherry: 2, macaron: 2, star: 2, flower: 3, marshmallow: 3, butterfly: 3, crystal: 3, beads: 2, apple: 2, balloon: 2, rainbow: 1, sparkle: 2 },
  donut:  { md: 46, candles: 3, strawberry: 2, cherry: 2, macaron: 2, star: 2, flower: 2, marshmallow: 2, butterfly: 2, crystal: 3, beads: 2, apple: 2, balloon: 1, rainbow: 1, sparkle: 2 },
};
const flav = (id) => FLAVORS.find((f) => f.id === id) || FLAVORS[0];

function defaultState(kind) {
  const s = { kind, shape: 'round', layers: kind === 'cake' ? 2 : 1, flavor: 'vanilla', glazeType: 'glaze', glazeColor: '#FF6FAE', sprinkle: 'rainbow', toppers: {}, seed: (Math.random() * 1e9) >>> 0 || 7 };
  if (kind === 'cake') Object.assign(s, { flavor: 'vanilla', glazeColor: '#FF6FAE' });
  if (kind === 'pie') Object.assign(s, { flavor: 'strawberry', glazeType: 'none', glazeColor: '#ffd84d', sprinkle: 'none' });
  if (kind === 'cupcakes') Object.assign(s, { flavor: 'chocolate', glazeColor: '#FF6FAE', sprinkle: 'rainbow' });
  if (kind === 'eclair') Object.assign(s, { flavor: 'vanilla', glazeType: 'choc', glazeColor: '#8a5a36', sprinkle: 'none' });
  if (kind === 'bun') Object.assign(s, { flavor: 'vanilla', glazeColor: '#FF6FAE', sprinkle: 'rainbow' });
  if (kind === 'donut') Object.assign(s, { shape: 'round', layers: 1, flavor: 'vanilla', glazeType: 'glaze', glazeColor: '#FF6FAE', sprinkle: 'rainbow' });
  return s;
}

// ---------- shapes
function heartPath(p, s) {
  p.moveTo(0, s * 0.56);
  p.bezierCurveTo(-s * 0.38, s * 0.32, -s * 1.0, s * 0.08, -s * 1.02, -s * 0.18);
  p.bezierCurveTo(-s * 1.04, -s * 0.46, -s * 0.52, -s * 0.52, 0, -s * 0.22);
  p.bezierCurveTo(s * 0.52, -s * 0.52, s * 1.04, -s * 0.46, s * 1.02, -s * 0.18);
  p.bezierCurveTo(s * 1.0, s * 0.08, s * 0.38, s * 0.32, 0, s * 0.56);
  p.closePath();
}
function starPath(p, R, inner, points, ky, round, oy) {
  inner = inner || 0.56; points = points || 5; ky = (ky == null) ? 0.5 : ky; oy = (oy == null) ? 0.04 : oy;
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / points;
    const r = i % 2 ? inner : 1;
    const x = Math.cos(a) * R * 1.04 * r;
    const y = Math.sin(a) * R * ky * r + R * oy;
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  p.closePath();
}
function shapePath(shape, R, ky) {
  const p = new Path2D();
  if (shape === 'round') p.ellipse(0, 0, R, R * (ky || 0.36), 0, 0, TAU);
  else if (shape === 'square') p.addPath(rrp(-R * 0.9, -R * 0.31, R * 1.8, R * 0.62, R * 0.17));
  else if (shape === 'heart') { const q = new Path2D(); heartPath(q, R); p.addPath(q, new DOMMatrix().scale(1, 0.72)); }
  else { const q = new Path2D(); starPath(q, R); p.addPath(q, new DOMMatrix().scale(1, 0.8)); }
  return p;
}
function makeSurf(shape, R, cy, opt) {
  opt = opt || {};
  const ky = opt.ky != null ? opt.ky : 0.36;
  const path = shapePath(shape, R, ky);
  let BX, BY;
  if (shape === 'round') { BX = R; BY = R * ky; }
  else if (shape === 'square') { BX = R * 0.9; BY = R * 0.31; }
  else if (shape === 'heart') { BX = R * 1.03; BY = R * 0.38; }
  else { BX = R * 1.04; BY = R * 0.37; }
  const s = {
    shape, R, cy, ky, path, BX, BY,
    pt(u, v) { return [u * BX, cy + v * BY]; },
    contains(x, y) { return scratch.isPointInPath(path, x, y - cy); },
    _edge: null,
    edge() {
      if (s._edge) return s._edge;
      const arr = [];
      for (let x = -BX * 1.03; x <= BX * 1.03; x += 2.5) {
        let yb = null;
        for (let y = BY * 1.08; y >= -BY * 1.08; y -= 1.5) { if (scratch.isPointInPath(path, x, y)) { yb = y; break; } }
        if (yb !== null) arr.push([x, cy + yb]);
      }
      s._edge = arr; return arr;
    },
  };
  return s;
}

// ---------- even distribution of points over a surface
function evenSlots(surf, count, minDist, seed, taken, lim) {
  if (count <= 0) return [];
  const cands = [];
  const N = 150, ga = Math.PI * (3 - Math.sqrt(5));
  const ph = ((seed % 997) / 997) * TAU;
  const l = lim || 1;
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N) * l;
    const a = i * ga + ph;
    const [x, y] = surf.pt(Math.cos(a) * r, Math.sin(a) * r);
    if (!surf.contains(x, y)) continue;
    cands.push({ x, y, r });
  }
  cands.sort((a, b) => b.r - a.r);
  const out = [];
  for (let pass = 0; pass < 2 && out.length < count; pass++) {
    const md = minDist * (pass ? 0.72 : 1);
    for (const c of cands) {
      if (out.length >= count) break;
      if (taken && taken.some((t) => Math.hypot(t.x - c.x, t.y - c.y) < md * 1.02)) continue;
      if (out.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < md)) continue;
      out.push(c);
    }
  }
  return out;
}
// ---------- glaze
const GLAZE_P = {
  glaze:   { amp: 24, base: 5,  f1: 0.05,  f2: 0.13,  halfW: 4.2, dropR: 5.6, outline: 2.6 },
  choc:    { amp: 28, base: 10, f1: 0.026, f2: 0.066, halfW: 8.6, dropR: 9.5, outline: 3.6 },
  caramel: { amp: 46, base: 7,  f1: 0.032, f2: 0.082, halfW: 6.6, dropR: 9.0, outline: 3.2 },
};
function glazeColors(type, color) {
  if (type === 'choc') return { hi: lighten(color, 0.46), hi2: lighten(color, 0.22), top: lighten(color, 0.1), mid: color, bot: darken(color, 0.24), out: darken(color, 0.5) };
  if (type === 'caramel') return { hi: lighten(color, 0.62), hi2: lighten(color, 0.36), top: lighten(color, 0.14), mid: color, bot: darken(color, 0.17), out: darken(color, 0.42) };
  return { hi: lighten(color, 0.68), hi2: lighten(color, 0.4), top: lighten(color, 0.16), mid: color, bot: darken(color, 0.18), out: darken(color, 0.36) };
}
function surfaceEdge(surf, grow) {
  const key = '_e' + grow;
  if (surf[key]) return surf[key];
  const path = surf.edgePath ? surf.edgePath(grow) : shapePath(surf.shape, surf.R * grow, surf.ky);
  const BX = surf.edgeBX ? surf.edgeBX(grow) : surf.BX * grow, BY = surf.edgeBY ? surf.edgeBY(grow) : surf.BY * grow;
  const arr = [];
  for (let x = -BX * 1.03; x <= BX * 1.03; x += 2.5) {
    let yb = null;
    for (let y = BY * 1.1; y >= -BY * 1.1; y -= 1.5) { if (scratch.isPointInPath(path, x, y)) { yb = y; break; } }
    if (yb !== null) arr.push([x, yb]);
  }
  surf[key] = arr; return arr;
}
function dripNoise(x, seed, f1, f2, p1, p2) {
  const a = 0.5 + 0.5 * Math.sin(x * f1 + p1);
  const b = 0.5 + 0.5 * Math.sin(x * f2 + p2);
  return Math.pow(clamp(a * (0.3 + 0.7 * b), 0, 1), 1.2);
}
function dripContour(surf, P, seed, k, extraFn) {
  const edge = surfaceEdge(surf, 1.04);
  if (edge.length < 4) return null;
  const xa = edge[0][0], xb = edge[edge.length - 1][0];
  const stepX = 2.5;
  const yEdge = (x) => {
    const f = (x - xa) / stepX; const i = clamp(Math.floor(f), 0, edge.length - 2); const t = clamp(f - i, 0, 1);
    return lerp(edge[i][1], edge[i + 1][1], t);
  };
  const ph1 = (seed % 97) * 0.37, ph2 = ((seed % 53) * 0.61) + 1.3;
  const amp = P.amp * k, base = P.base * k, dr = P.dropR * k;
  const f1 = P.f1 / Math.sqrt(k), f2 = P.f2 / Math.sqrt(k);
  const h = (x) => base + amp * dripNoise(x, seed, f1, f2, ph1, ph2) + (extraFn ? extraFn(x) : 0);
  const bulbs = [];
  let prev = h(xa), cur = h(xa + 2);
  for (let x = xa + 2; x <= xb - 2; x += 2) {
    const nxt = h(x + 2);
    if (cur >= prev && cur > nxt && cur > base + amp * 0.42) {
      if (!bulbs.length || x - bulbs[bulbs.length - 1].x > dr * 2.3) bulbs.push({ x, r: dr + (P.bulb || 0) * k * clamp((cur - base) / amp, 0, 1.4) });
    }
    prev = cur; cur = nxt;
  }
  const bot = (x) => {
    let y = h(x);
    for (const b of bulbs) { const dx = x - b.x; if (Math.abs(dx) < b.r) y = Math.max(y, h(x) + Math.sqrt(b.r * b.r - dx * dx) - b.r * 0.35); }
    return yEdge(x) + y;
  };
  return { xa, xb, yEdge, bot, hAt: h, bulbs, amp, base, dr };
}
function dripPoly(cn, grow) {
  const p = new Path2D();
  const top = -10 - grow;
  p.moveTo(cn.xa - grow, cn.yEdge(cn.xa) + top);
  for (let x = cn.xa - grow; x <= cn.xb + grow; x += 2) {
    const xx = clamp(x, cn.xa, cn.xb);
    p.lineTo(x, cn.bot(xx) + grow * 2);
  }
  p.lineTo(cn.xb + grow, cn.yEdge(cn.xb) + top);
  p.closePath();
  return p;
}
function rimPoints(surf, n, rel, floor) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * TAU;
    const dx = Math.cos(a), dy = Math.sin(a);
    let r = 1.25;
    while (r > 0.15) { const [x, y] = surf.pt(dx * r, dy * r); if (surf.contains(x, y)) break; r -= 0.03; }
    r = Math.max(r, floor || 0.5);
    const [x, y] = surf.pt(dx * r * rel, dy * r * rel);
    pts.push({ x, y, a });
  }
  return pts.sort((p, q) => p.y - q.y);
}
// крем «безе»: матовый завиток-капелька с острым носиком. Так крем не путается со сливками.
function drawMeringueKiss(c, x, y, r, color) {
  c.save(); c.translate(x, y);
  const dark = darken(color, 0.2), out = darken(color, 0.4), lite = lighten(color, 0.44);
  c.fillStyle = 'rgba(96,28,60,0.15)'; c.beginPath(); c.ellipse(0, r * 0.64, r * 0.98, r * 0.32, 0, 0, TAU); c.fill();
  // силуэт: широкое донышко, плавные бока и загнутый носик сверху
  const body = new Path2D();
  body.moveTo(-r * 0.94, r * 0.46);
  body.bezierCurveTo(-r * 1.06, r * 0.02, -r * 0.86, -r * 0.58, -r * 0.44, -r * 0.9);
  body.bezierCurveTo(-r * 0.28, -r * 1.08, -r * 0.12, -r * 1.34, r * 0.22, -r * 1.48);
  body.bezierCurveTo(r * 0.14, -r * 1.18, r * 0.42, -r * 1.04, r * 0.62, -r * 0.8);
  body.bezierCurveTo(r * 0.98, -r * 0.38, r * 1.02, r * 0.1, r * 0.86, r * 0.46);
  body.bezierCurveTo(r * 0.5, r * 0.72, -r * 0.56, r * 0.72, -r * 0.94, r * 0.46);
  body.closePath();
  c.lineJoin = 'round'; c.lineWidth = Math.max(2, r * 0.16); c.strokeStyle = out; c.stroke(body);
  c.fillStyle = out; c.fill(body);
  const g = c.createLinearGradient(-r * 0.8, -r * 1.2, r * 0.7, r * 0.7);
  g.addColorStop(0, lite); g.addColorStop(0.45, color); g.addColorStop(1, dark);
  c.fillStyle = g; c.fill(body);
  // полосы от кондитерского мешка — закручиваются к носику
  c.save(); c.clip(body); c.lineCap = 'round';
  const ridges = [[-r * 0.68, r * 0.46, -r * 0.2, -r * 0.86], [0, r * 0.52, r * 0.22, -r * 0.76], [r * 0.58, r * 0.44, r * 0.5, -r * 0.56]];
  for (const [x0, y0, x1, y1] of ridges) {
    const mx = (x0 + x1) / 2 - r * 0.18, my = (y0 + y1) / 2 + r * 0.06;
    c.strokeStyle = rgba(dark, 0.36); c.lineWidth = Math.max(1.4, r * 0.12);
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    c.strokeStyle = rgba(lite, 0.5); c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath(); c.moveTo(x0 - r * 0.12, y0 - r * 0.05); c.quadraticCurveTo(mx - r * 0.1, my - r * 0.06, x1 - r * 0.07, y1); c.stroke();
  }
  c.restore();
  // мягкий матовый блик — без глянца, поэтому крем сразу отличаешь от сливок
  c.fillStyle = 'rgba(255,255,255,0.4)';
  c.beginPath(); c.ellipse(-r * 0.34, -r * 0.5, r * 0.2, r * 0.34, 0.5, 0, TAU); c.fill();
  c.restore();
}
function glazeGloss(c, surf, coat, C, cn, k) {
  const BX = surf.BX, BY = surf.BY, cy = surf.cy;
  c.save(); c.translate(0, cy);
  c.save(); c.clip(coat);
  // glossy lip along the contour: the top face reads clearly on star, heart and square
  strokeP(c, scaledPath(coat, 0.93, 0.88), 'rgba(255,255,255,0.44)', Math.max(2.2, 5 * k));
  const sg = c.createLinearGradient(-BX * 0.4, -BY, BX * 0.7, BY);
  sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.55, 'rgba(255,255,255,0)'); sg.addColorStop(1, rgba(C.out, 0.3));
  c.fillStyle = sg; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
  c.fillStyle = 'rgba(255,255,255,0.62)';
  c.beginPath(); c.ellipse(-BX * 0.4, -BY * 0.42, BX * 0.28, BY * 0.24, -0.22, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(BX * 0.38, -BY * 0.46, BX * 0.1, BY * 0.13, 0.3, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.32)';
  c.beginPath(); c.ellipse(-BX * 0.06, -BY * 0.64, BX * 0.24, BY * 0.1, -0.1, 0, TAU); c.fill();
  c.restore();
  if (cn && cn.bulbs.length) {
    for (const b of cn.bulbs) {
      const yc = cn.yEdge(b.x) + cn.hAt(b.x) - b.r * 0.3;
      c.fillStyle = 'rgba(255,255,255,0.62)';
      c.beginPath(); c.ellipse(b.x - b.r * 0.34, yc - b.r * 0.28, b.r * 0.3, b.r * 0.44, 0.35, 0, TAU); c.fill();
      c.fillStyle = rgba(C.hi, 0.6);
      c.beginPath(); c.ellipse(b.x + b.r * 0.25, yc + b.r * 0.34, b.r * 0.28, b.r * 0.2, -0.4, 0, TAU); c.fill();
    }
  }
  c.restore();
}
function glazeChoc(c, surf, coat, C, cn, k, seed) {
  const BX = surf.BX, BY = surf.BY, cy = surf.cy;
  c.save(); c.translate(0, cy);
  c.save(); c.clip(coat);
  strokeP(c, scaledPath(coat, 0.93, 0.88), 'rgba(255,255,255,0.16)', Math.max(2.2, 4.5 * k));
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath(); c.ellipse(-BX * 0.36, -BY * 0.46, BX * 0.3, BY * 0.13, -0.18, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -BY, 0, BY);
  g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,12,20,0.26)');
  c.fillStyle = g; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
  c.restore();
  const area = Math.PI * BX * BY;
  const pts = evenSlots(surf, clamp(Math.round(area / 1700), 4, 16), clamp(0.15 * Math.sqrt(area), 16, 34), (seed + 5) >>> 0, null, 0.76);
  const rr = rng(seed + 77);
  for (const p of pts) {
    const dx = p.x, dy = p.y - cy;
    const a = rr() * TAU, w = clamp(7 + rr() * 5, 5, 12) * Math.max(k, 0.6), hh = w * 0.42;
    c.save(); c.translate(dx, dy); c.rotate(a);
    c.fillStyle = 'rgba(30,10,14,0.32)'; c.beginPath(); c.ellipse(1.5, 2.6, w, hh, 0, 0, TAU); c.fill();
    const q = rrp(-w, -hh, w * 2, hh * 2, hh);
    c.fillStyle = rr() < 0.5 ? lighten(C.mid, 0.34) : darken(C.mid, 0.28); c.fill(q);
    c.strokeStyle = rgba(darken(C.out, 0.12), 0.65); c.lineWidth = 1.8; c.stroke(q);
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.fill(rrp(-w * 0.62, -hh * 0.62, w * 0.9, hh * 0.5, hh * 0.3));
    c.restore();
  }
  if (cn && cn.bulbs.length) {
    for (const b of cn.bulbs) {
      const yc = cn.yEdge(b.x) + cn.hAt(b.x) - b.r * 0.3;
      c.fillStyle = 'rgba(255,255,255,0.2)';
      c.beginPath(); c.ellipse(b.x - b.r * 0.3, yc - b.r * 0.25, b.r * 0.24, b.r * 0.4, 0.35, 0, TAU); c.fill();
    }
  }
  c.restore();
}
function drawGlaze(c, surf, st, opt) {
  const type = st.glazeType;
  if (type === 'none') return;
  opt = opt || {};
  const R = surf.R, BX = surf.BX, BY = surf.BY, cy = surf.cy;
  const seed = ((st.seed + (opt.seedOff || 0)) % 9973) >>> 0;
  const color = st.glazeColor;
  const k = opt.k != null ? opt.k : clamp(R / 125, 0.42, 1.15);

  if (type === 'fondant') {
    // smooth rolled icing: lays exactly on the edge and does not drip
    const coat = surf.coatPath ? surf.coatPath(1.03) : shapePath(surf.shape, R * 1.03, surf.ky);
    c.save(); c.translate(0, cy);
    c.fillStyle = 'rgba(96,28,60,0.16)'; c.fill(movedPath(coat, 0, 6 * k + 1));
    outlined(c, coat, color, darken(color, 0.36), 3.4 * k + 0.6);
    c.save(); c.clip(coat);
    const g = c.createLinearGradient(-BX * 0.5, -BY, BX * 0.5, BY);
    g.addColorStop(0, lighten(color, 0.28)); g.addColorStop(0.5, color); g.addColorStop(1, darken(color, 0.1));
    c.fillStyle = g; c.fillRect(-BX * 1.3, -BY * 1.4, BX * 2.6, BY * 2.8);
    strokeP(c, scaledPath(coat, 0.93, 0.86), rgba(lighten(color, 0.5), 0.6), Math.max(2.4, 6 * k));
    strokeP(c, scaledPath(coat, 0.86, 0.78), rgba(darken(color, 0.36), 0.25), Math.max(1.6, 3 * k));
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.ellipse(-BX * 0.38, -BY * 0.42, BX * 0.26, BY * 0.2, -0.22, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(BX * 0.36, -BY * 0.44, BX * 0.09, BY * 0.12, 0.3, 0, TAU); c.fill();
    c.restore();
    c.restore();
    return;
  }

  if (type === 'whip') {
    // whipped cream: soft coat on top and fluffy puffs around the edge, no drips
    const coat = surf.coatPath ? surf.coatPath(0.985) : shapePath(surf.shape, R * 0.985, surf.ky);
    c.save(); c.translate(0, cy);
    outlined(c, coat, lighten(color, 0.2), darken(color, 0.3), 3 * k + 1);
    c.save(); c.clip(coat);
    const g = c.createLinearGradient(-BX, -BY, BX, BY);
    g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba(darken(color, 0.3), 0.3));
    c.fillStyle = g; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
    c.restore();
    c.restore();
    const n = opt.creamN || (surf.shape === 'round' ? 10 : 9);
    const pts = rimPoints(surf, n, 0.88, 0.6);
    const rr2 = clamp(BY * 0.46, 9, 25) * (opt.creamN ? 0.72 : 1);
    for (const p of pts) drawWhipSwirl(c, p.x, p.y + rr2 * 0.15, rr2, color);
    return;
  }

  if (type === 'cream') {
    const coat = surf.coatPath ? surf.coatPath(1.02) : shapePath(surf.shape, R * 1.02, surf.ky);
    c.save(); c.translate(0, cy);
    outlined(c, coat, lighten(color, 0.22), darken(color, 0.34), 3.2);
    c.save(); c.clip(coat);
    const g = c.createLinearGradient(-BX, -BY, BX, BY);
    g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba(darken(color, 0.35), 0.36));
    c.fillStyle = g; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
    strokeP(c, scaledPath(coat, 0.9, 0.86), rgba(darken(color, 0.3), 0.3), Math.max(2.2, 4 * k));
    c.strokeStyle = rgba(darken(color, 0.25), 0.4); c.lineWidth = 3; c.lineCap = 'round';
    for (let r = 0.7; r > 0.2; r -= 0.25) { c.beginPath(); c.ellipse(0, 0, BX * r * 0.82, BY * r * 0.86, 0, 0.35, 2.55); c.stroke(); }
    c.restore();
    c.restore();
    const n = opt.creamN || (surf.shape === 'round' ? 12 : 11);
    const pts = rimPoints(surf, n, 0.93, 0.62);
    const rr2 = clamp(BY * 0.5, 8, 24) * (opt.creamN ? 0.62 : 1);
    for (const p of pts) drawMeringueKiss(c, p.x, p.y + rr2 * 0.15, rr2, color);
    return;
  }

  const P = Object.assign({}, GLAZE_P[type]);
  const C = glazeColors(type, color);
  const coat = surf.coatPath ? surf.coatPath(1.035) : shapePath(surf.shape, R * 1.035, surf.ky);
  let extraFn = null;
  if (type === 'caramel') {
    const bw = Math.max(7 * k, 4);
    extraFn = (x) => 24 * k * (Math.exp(-Math.pow((x - BX * 0.42) / bw, 2)) + Math.exp(-Math.pow((x + BX * 0.52) / bw, 2)));
  }
  const cn = dripContour(surf, P, seed, k, extraFn);
  const lw = P.outline * k;
  c.save(); c.translate(0, cy);
  const sil = dripPoly(cn, lw * 0.5);
  // outline first, then the hanging skirt (darker), then the bright top face on top of it
  c.fillStyle = C.out; c.fill(sil); c.fill(coat); strokeP(c, sil, C.out, lw * 2); strokeP(c, coat, C.out, lw * 2);
  const dg = c.createLinearGradient(0, -BY, 0, BY + cn.base + cn.amp + 14);
  dg.addColorStop(0, C.top); dg.addColorStop(0.4, C.mid); dg.addColorStop(1, C.bot);
  c.fillStyle = dg; c.fill(sil);
  // shadow right under the top-face edge, so the face and the drips read as two planes
  c.save(); c.clip(sil);
  c.strokeStyle = rgba(C.out, 0.42); c.lineWidth = lw * 1.4; c.stroke(movedPath(coat, 0, lw));
  c.restore();
  const tg = c.createLinearGradient(-BX * 0.55, -BY, BX * 0.55, BY);
  tg.addColorStop(0, C.hi2); tg.addColorStop(0.3, C.mid); tg.addColorStop(1, C.bot);
  c.fillStyle = tg; c.fill(coat);
  c.restore();
  if (type === 'choc') glazeChoc(c, surf, coat, C, cn, k, seed);
  else glazeGloss(c, surf, coat, C, cn, k);
}
// взбитые сливки: пышное облачко из долек с завитком-пиком и глянцевыми бликами
function drawWhipSwirl(c, x, y, r, color) {
  c.save(); c.translate(x, y);
  const out = darken(color, 0.32), shade = darken(color, 0.14);
  c.fillStyle = 'rgba(96,28,60,0.15)'; c.beginPath(); c.ellipse(0, r * 0.32, r * 1.06, r * 0.56, 0, 0, TAU); c.fill();
  const lobes = [[-r * 0.52, -r * 0.02, r * 0.62], [r * 0.52, -r * 0.02, r * 0.62], [0, -r * 0.5, r * 0.74]];
  const peak = new Path2D();
  peak.moveTo(-r * 0.3, -r * 0.86);
  peak.bezierCurveTo(-r * 0.36, -r * 1.2, -r * 0.08, -r * 1.42, r * 0.28, -r * 1.4);
  peak.bezierCurveTo(r * 0.1, -r * 1.22, r * 0.24, -r * 1.02, r * 0.42, -r * 0.78);
  peak.closePath();
  const lw = Math.max(2, r * 0.18);
  c.fillStyle = out; c.strokeStyle = out; c.lineJoin = 'round'; c.lineWidth = lw;
  c.stroke(peak); c.fill(peak);
  for (const [lx, ly, lr] of lobes) { c.beginPath(); c.arc(lx, ly, lr, 0, TAU); c.fill(); c.stroke(); }
  const g = c.createLinearGradient(-r, -r * 1.3, r * 0.8, r * 0.5); g.addColorStop(0, lighten(color, 0.34)); g.addColorStop(0.55, color); g.addColorStop(1, shade);
  c.fillStyle = g; c.fill(peak);
  for (const [lx, ly, lr] of lobes) { c.beginPath(); c.arc(lx, ly, lr, 0, TAU); c.fill(); }
  // завитки внутри
  c.strokeStyle = rgba(out, 0.5); c.lineWidth = Math.max(1.8, r * 0.15); c.lineCap = 'round';
  c.beginPath(); c.arc(0, -r * 0.52, r * 0.46, 0.5, 3.6); c.stroke();
  c.beginPath(); c.arc(-r * 0.5, -r * 0.04, r * 0.26, 1.0, 3.4); c.stroke();
  // глянцевые блики
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath(); c.ellipse(-r * 0.44, -r * 0.3, r * 0.22, r * 0.12, -0.5, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(r * 0.12, -r * 1.16, r * 0.12, r * 0.2, 0.4, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.beginPath(); c.ellipse(r * 0.52, -r * 0.16, r * 0.16, r * 0.09, 0.4, 0, TAU); c.fill();
  c.restore();
}
function drawPieDrizzle(c, st) {
  // pie is not flooded: the glaze is drizzled in thin wavy streams, so the lattice stays visible
  const type = st.glazeType;
  if (type === 'none') return;
  // крем и сливки на пироге идут не линиями, а шапкой по краю (см. drawPie)
  if (type === 'cream' || type === 'whip') return;
  const color = st.glazeColor;
  const C = glazeColors(type, color);
  const cxp = 0, cyp = -80;
  const rr = rng((st.seed + 733) >>> 0);
  const wBase = ({ glaze: 5.6, choc: 8.6, caramel: 7.8, cream: 7.4, whip: 8.4, fondant: 6.4 }[type]) || 6;
  c.save();
  const clip = new Path2D(); clip.ellipse(cxp, cyp, 174, 41, 0, 0, TAU);
  c.clip(clip);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const lines = (type === 'choc' || type === 'caramel') ? 4 : 3;
  for (let j = 0; j < lines; j++) {
    const y0 = cyp + (j - (lines - 1) / 2) * (lines > 3 ? 17 : 22) + (rr() - 0.5) * 6;
    const amp = 8 + rr() * 5, wl = 70 + rr() * 26, ph = rr() * TAU, tilt = (rr() - 0.5) * 16;
    const path = new Path2D();
    for (let x = -186; x <= 186; x += 4) {
      const y = y0 + tilt * (x / 186) + amp * Math.sin((x / wl) * TAU + ph);
      if (x === -186) path.moveTo(x, y); else path.lineTo(x, y);
    }
    const w = wBase * (0.9 + rr() * 0.25);
    strokeP(c, path, C.out, w + 4.2);
    strokeP(c, path, lighten(C.mid, 0.06), w);
    strokeP(c, movedPath(path, -0.4, -w * 0.22), rgba(C.hi, 0.75), Math.max(1.6, w * 0.3));
  }
  c.restore();
}

// ---------- sprinkles
function drawSprinkleItem(c, type, x, y, rot, k, s) {
  s = s || 1;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  switch (type) {
    case 'rainbow': { c.fillStyle = SPR_COLORS[k % 6]; c.fill(rrp(-7, -2.6, 14, 5.2, 2.6)); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(rrp(-5, -2.1, 5, 1.8, 1)); break; }
    case 'choc': { c.fillStyle = k % 2 ? '#5b3524' : '#8a5a36'; c.fill(rrp(-5.5, -2, 11, 4, 2)); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(rrp(-4, -1.6, 4, 1.3, 0.7)); break; }
    case 'hearts': { const p = new Path2D(); heartPath(p, 6); c.fillStyle = k % 2 ? '#ff5f8f' : '#ffffff'; c.fill(p); c.strokeStyle = 'rgba(190,40,90,0.4)'; c.lineWidth = 1.4; c.stroke(p); break; }
    case 'stars': { const p = new Path2D(); starPath(p, 6.6, 0.5, 5, 1, 0); c.fillStyle = '#ffd34d'; c.strokeStyle = '#e8a41c'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.fill(p); c.stroke(p); break; }
    case 'flowers': { c.fillStyle = k % 2 ? '#ffffff' : '#ffd1e8'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 2.8, 0, TAU); c.fill(); } c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(0, 0, 2.4, 0, TAU); c.fill(); break; }
    case 'berries': { const cols = ['#e0434f', '#5b4ba8', '#ff7fa3']; c.fillStyle = cols[k % 3]; c.beginPath(); c.arc(0, 0, 4.4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,10,30,0.35)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(-1.4, -1.4, 1.4, 0, TAU); c.fill(); break; }
    case 'glitter': { c.fillStyle = k % 3 === 0 ? '#ffffff' : '#ffe27a'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const r = i % 2 ? 1.9 : 7.6; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(220,160,20,0.4)'; c.lineWidth = 1; c.stroke(); break; }
  }
  c.restore();
}
function drawSprinkles(c, surf, st, opt) {
  if (st.sprinkle === 'none') return;
  opt = opt || {};
  const area = Math.PI * surf.BX * surf.BY;
  const count = clamp(Math.round(area / (opt.dens || 380)), 5, opt.cap || 46);
  const md = clamp(0.185 * Math.sqrt(area), 11, 34) * (opt.mdMul || 1);
  const pts = evenSlots(surf, count, md, ((st.seed % 99991) + 17) >>> 0, null, opt.lim || 0.95);
  pts.sort((a, b) => a.y - b.y);
  const sc = opt.scale || 1;
  pts.forEach((p, i) => {
    const rr = rng((st.seed ^ (i * 2654435761)) >>> 0);
    drawSprinkleItem(c, st.sprinkle, p.x, surf.lift ? p.y - surf.lift(p.x, p.y) : p.y, rr() * TAU, i, sc * (0.88 + rr() * 0.3));
  });
}

// ---------- toppers
let flames = [];
const TOP_SCALE = { candles: 1, strawberry: 0.92, cherry: 0.92, macaron: 0.92, star: 0.9, flower: 0.86, marshmallow: 0.92, butterfly: 0.95, crystal: 0.95, beads: 0.95, apple: 0.95, balloon: 0.72, rainbow: 0.62, sparkle: 0.95 };
function drawCandle(c, x, y, col, h, w) {
  h = h || 62; w = w || 14;
  const p = rrp(x - w / 2, y - h, w, h, w / 2.4);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(x + 2, y + 1, w * 1.05, w * 0.5, 0, 0, TAU); c.fill();
  c.save(); c.translate(-1.2, 0); c.fillStyle = darken(col, 0.35); c.fill(p); c.restore();
  c.fillStyle = '#ffffff'; c.fill(p);
  c.save(); c.clip(p);
  c.fillStyle = col;
  for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y - h + 3 + i * 14); c.rotate(-0.55); c.fillRect(-20, -3.6, 40, 7.2); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x - w / 2 + 1.2, y - h, w * 0.26, h);
  c.restore();
  strokeP(c, p, rgba(darken(col, 0.4), 0.55), 2);
  const ty = y - h;
  c.strokeStyle = '#4a2638'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, ty + 1); c.lineTo(x, ty - 8); c.stroke();
  return [x, ty - 8];
}
function drawStrawberry(c, x, y, s) {
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 25, 7, 0, 0, TAU); c.fill();
  const p = new Path2D(); p.moveTo(0, -2); p.bezierCurveTo(-27, -6, -31, -30, -15, -41); p.bezierCurveTo(-8, -45, 8, -45, 15, -41); p.bezierCurveTo(31, -30, 27, -6, 0, -2); p.closePath();
  const g = c.createLinearGradient(-20, -46, 18, 0); g.addColorStop(0, '#ff8098'); g.addColorStop(1, '#d92a50'); c.fillStyle = g; c.fill(p);
  c.strokeStyle = '#b81f42'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(p);
  c.fillStyle = '#ffe27a'; for (const [sx, sy] of [[-10, -26], [0, -30], [10, -26], [-6, -15], [6, -15], [0, -8], [-14, -16], [14, -16]]) { c.beginPath(); c.ellipse(sx, sy, 1.8, 2.6, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-11, -31, 5, 8, -0.5, 0, TAU); c.fill();
  for (const [ang, len] of [[-1.1, 16], [-0.5, 18], [0.1, 19], [0.7, 17], [1.25, 15]]) { c.save(); c.translate(0, -41); c.rotate(ang); c.fillStyle = '#55c86f'; c.strokeStyle = '#2f9450'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -6, len, -2); c.quadraticCurveTo(6, 3, 0, 0); c.fill(); c.stroke(); c.restore(); }
  c.fillStyle = '#6bd583'; c.strokeStyle = '#2f9450'; c.beginPath(); c.ellipse(0, -44, 6, 4, 0, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
function drawCherry(c, x, y, s) {
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 26, 7, 0, 0, TAU); c.fill();
  c.strokeStyle = '#3f9a55'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-11, -16); c.quadraticCurveTo(-4, -40, 4, -50); c.stroke();
  c.beginPath(); c.moveTo(12, -20); c.quadraticCurveTo(10, -38, 4, -50); c.stroke();
  c.fillStyle = '#57bb6a'; c.strokeStyle = '#2f9450'; c.lineWidth = 2;
  c.save(); c.translate(4, -50); c.rotate(-0.45); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -9, 27, -2); c.quadraticCurveTo(13, 7, 0, 0); c.fill(); c.stroke(); c.restore();
  for (const [cx, cy, r] of [[-11, -13, 12.5], [12, -16, 13.5]]) {
    const g = c.createRadialGradient(cx - 4, cy - 5, 1, cx, cy, r + 3); g.addColorStop(0, '#ff7089'); g.addColorStop(1, '#b8163a'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.strokeStyle = '#9c1232'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.28, r * 0.17, -0.6, 0, TAU); c.fill();
  }
  c.restore();
}
function drawMacaron(c, x, y, s, col) {
  s = s || 1; col = col || '#ffb0d2'; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 27, 7, 0, 0, TAU); c.fill();
  const lo = rrp(-24, -19, 48, 16, 8), hi = new Path2D(); hi.ellipse(0, -32, 24, 12, 0, 0, TAU);
  c.fillStyle = darken(col, 0.1); c.fill(lo); strokeP(c, lo, darken(col, 0.36), 2.6);
  c.fillStyle = '#fff8f2'; rr(c, -22, -26, 44, 9, 4.5);
  c.fillStyle = col; c.fill(hi); strokeP(c, hi, darken(col, 0.32), 2.6);
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-9, -37, 9, 3.4, -0.3, 0, TAU); c.fill();
  c.restore();
}
function drawStarTop(c, x, y, s) {
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  const p = new Path2D();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 11.5 : 22; const px = Math.cos(a) * r, py = Math.sin(a) * r - 22; if (i === 0) p.moveTo(px, py); else p.lineTo(px, py); }
  p.closePath();
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, TAU); c.fill();
  strokeP(c, p, '#c9870c', 9);
  const g = c.createLinearGradient(0, -46, 0, 0); g.addColorStop(0, '#fff08a'); g.addColorStop(1, '#f5b722'); c.fillStyle = g; c.fill(p);
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-5, -30, 4, 6, -0.5, 0, TAU); c.fill();
  c.restore();
}
function drawFlowerTop(c, x, y, s) {
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 22, 6, 0, 0, TAU); c.fill();
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; c.save(); c.translate(Math.cos(a) * 13, -25 + Math.sin(a) * 12); c.rotate(a); const pe = new Path2D(); pe.ellipse(0, 0, 11.5, 8, 0, 0, TAU); if (pass === 0) { c.fillStyle = '#ff8fbf'; c.fill(pe); c.strokeStyle = '#ff8fbf'; c.lineWidth = 5; c.stroke(pe); } else { c.fillStyle = i % 2 ? '#ffffff' : '#ffd6ea'; c.fill(pe); c.strokeStyle = 'rgba(224,110,160,0.5)'; c.lineWidth = 2; c.stroke(pe); } c.restore(); }
  const cc = new Path2D(); cc.arc(0, -25, 9.5, 0, TAU);
  c.fillStyle = '#e0a10c'; c.fill(cc); c.strokeStyle = '#e0a10c'; c.lineWidth = 4; c.stroke(cc);
  c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, -25, 8, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-3, -28, 2.6, 0, TAU); c.fill();
  c.restore();
}
function drawMarshmallow(c, x, y, s) {
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(0, 0, 22, 6, 0, 0, TAU); c.fill();
  const p = rrp(-17, -38, 34, 38, 13);
  const g = c.createLinearGradient(-17, 0, 17, 0); g.addColorStop(0, '#fff2f8'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(1, '#ffc9e2'); c.fillStyle = g; c.fill(p);
  strokeP(c, p, '#e98fc0', 2.8);
  c.fillStyle = '#ffffff'; const tp = new Path2D(); tp.ellipse(0, -37, 17, 7, 0, 0, TAU); c.fill(tp); strokeP(c, tp, '#e98fc0', 2.4);
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-7, -23, 3.6, 9, 0.1, 0, TAU); c.fill();
  c.restore();
}
function drawButterfly(c, x, y, s) {
  // Fluttershy: a little pastry butterfly with yellow and pink wings
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(0, 0, 18, 5.5, 0, 0, TAU); c.fill();
  for (const side of [-1, 1]) {
    c.save(); c.translate(side * 12, -32); c.rotate(side * 0.55);
    const up = new Path2D(); up.ellipse(0, 0, 16, 12.5, 0, 0, TAU);
    const g = c.createLinearGradient(-14, -12, 14, 12); g.addColorStop(0, '#fff3a8'); g.addColorStop(0.55, '#ffd45e'); g.addColorStop(1, '#ff9ecb');
    c.fillStyle = g; c.fill(up); strokeP(c, up, '#c97a2a', 2.8);
    c.fillStyle = '#5fd6c8'; c.beginPath(); c.arc(side * 4, -2, 3.6, 0, TAU); c.fill();
    c.fillStyle = '#ff7fb5'; c.beginPath(); c.arc(side * -5, 4, 2.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(side * 2, -6, 6, 2.8, -0.3, 0, TAU); c.fill();
    c.restore();
    c.save(); c.translate(side * 10, -14); c.rotate(side * 1.0);
    const lo = new Path2D(); lo.ellipse(0, 0, 10.5, 8.5, 0, 0, TAU);
    c.fillStyle = '#ffc4e0'; c.fill(lo); strokeP(c, lo, '#c97a2a', 2.6);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-1, -2, 4, 2, 0, 0, TAU); c.fill();
    c.restore();
  }
  const body = new Path2D(); body.ellipse(0, -21, 3.6, 15, 0, 0, TAU);
  c.fillStyle = '#7a4a2a'; c.fill(body); strokeP(c, body, '#47260f', 2.2);
  const hd = new Path2D(); hd.arc(0, -37, 4.6, 0, TAU);
  c.fillStyle = '#7a4a2a'; c.fill(hd); strokeP(c, hd, '#47260f', 2.2);
  c.strokeStyle = '#47260f'; c.lineWidth = 2; c.lineCap = 'round';
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 1.5, -40); c.quadraticCurveTo(sd * 6, -49, sd * 11, -48); c.stroke(); c.fillStyle = '#47260f'; c.beginPath(); c.arc(sd * 11, -48, 2.1, 0, TAU); c.fill(); }
  c.restore();
}
function drawCrystal(c, x, y, s) {
  // Rarity: a faceted sugar crystal
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(0, 0, 19, 5.5, 0, 0, TAU); c.fill();
  const sil = new Path2D();
  sil.moveTo(-11, -42); sil.lineTo(0, -48); sil.lineTo(11, -42); sil.lineTo(19, -23); sil.lineTo(0, -2); sil.lineTo(-19, -23); sil.closePath();
  c.fillStyle = '#cbb6ff'; c.fill(sil);
  const facet = (pts, col) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); fillP(c, p, col, 1.4); };
  facet([[-11, -42], [0, -48], [0, -23], [-6, -23]], '#f3ecff');
  facet([[0, -48], [11, -42], [6, -23], [0, -23]], '#dcecff');
  facet([[-11, -42], [-6, -23], [-19, -23]], '#d9c8ff');
  facet([[11, -42], [19, -23], [6, -23]], '#b9d6ff');
  facet([[-19, -23], [-6, -23], [0, -2]], '#a98cff');
  facet([[-6, -23], [0, -23], [0, -2]], '#8e6bff');
  facet([[0, -23], [6, -23], [0, -2]], '#b79bff');
  facet([[6, -23], [19, -23], [0, -2]], '#9d7dff');
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-8, -34, 3.4, 8, 0.2, 0, TAU); c.fill();
  strokeP(c, sil, '#5b3fb5', 3);
  for (const [sx, sy, R] of [[-20, -40, 6], [17, -46, 4.4]]) {
    c.fillStyle = '#ffffff'; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? R * 0.28 : R; const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r; if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); }
    c.closePath(); c.fill();
  }
  c.restore();
}
function drawBeads(c, x, y, s) {
  // Pinkie Pie: three glossy candy beads
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(0, 0, 23, 6, 0, 0, TAU); c.fill();
  const bs = [[-12, -12, 11.5, '#ff6fae', '#d92a78'], [12, -12, 11.5, '#5fc8ff', '#1f8fd8'], [0, -31, 12.5, '#ffd84d', '#d99a10']];
  for (const [bx, by, r, col, dk] of bs) {
    const g = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, 1, bx, by, r + 2);
    g.addColorStop(0, lighten(col, 0.65)); g.addColorStop(0.4, col); g.addColorStop(1, dk);
    c.fillStyle = dk; c.beginPath(); c.arc(bx, by + 1.5, r + 1.6, 0, TAU); c.fill();
    const bp = new Path2D(); bp.arc(bx, by, r, 0, TAU);
    c.fillStyle = g; c.fill(bp); strokeP(c, bp, rgba(darken(dk, 0.3), 0.8), 2.2);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(bx - r * 0.35, by - r * 0.4, r * 0.3, r * 0.2, -0.6, 0, TAU); c.fill();
  }
  c.fillStyle = '#ffffff'; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 1.6 : 5.6; const px = -21 + Math.cos(a) * r, py = -34 + Math.sin(a) * r; if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); }
  c.closePath(); c.fill();
  c.restore();
}
function drawApple(c, x, y, s) {
  // Applejack: a shiny red apple
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(0, 0, 23, 6, 0, 0, TAU); c.fill();
  const p = new Path2D();
  p.moveTo(0, -4);
  p.bezierCurveTo(-8, -12, -24, -12, -24, -30);
  p.bezierCurveTo(-24, -46, -10, -50, 0, -44);
  p.bezierCurveTo(10, -50, 24, -46, 24, -30);
  p.bezierCurveTo(24, -12, 8, -12, 0, -4);
  p.closePath();
  const g = c.createRadialGradient(-8, -36, 2, -2, -28, 34); g.addColorStop(0, '#ff9a9a'); g.addColorStop(0.45, '#ec3550'); g.addColorStop(1, '#a8142e');
  c.fillStyle = g; c.fill(p); strokeP(c, p, '#861028', 3);
  c.strokeStyle = '#7a4a2a'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(1, -52, 5, -58); c.stroke();
  c.save(); c.translate(9, -53); c.rotate(-0.5);
  const leaf = new Path2D(); leaf.ellipse(0, 0, 10, 5.5, 0, 0, TAU);
  c.fillStyle = '#63c75f'; c.fill(leaf); strokeP(c, leaf, '#2f8f3a', 2.2);
  c.strokeStyle = 'rgba(47,143,58,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-11, -35, 4.6, 8.4, -0.45, 0, TAU); c.fill();
  c.restore();
}
function drawBalloon(c, x, y, s) {
  // Pinkie Pie: a bunch of party balloons
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.14)'; c.beginPath(); c.ellipse(0, 0, 20, 5, 0, 0, TAU); c.fill();
  const bs = [[-15, -44, 14, '#ff7fb5', '#d63f8a'], [15, -48, 14, '#5fc8ff', '#2a8fd6'], [0, -70, 15, '#ffd84d', '#d99a10']];
  c.strokeStyle = 'rgba(130,70,100,0.75)'; c.lineWidth = 1.8; c.lineCap = 'round';
  for (const [bx, by, r] of bs) { c.beginPath(); c.moveTo(bx, by + r * 1.22 + 6); c.quadraticCurveTo(bx * 0.4, (by + r * 1.22) * 0.5, 0, -4); c.stroke(); }
  for (const [bx, by, r, col, dk] of bs) {
    const g = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, 1, bx, by, r + 4);
    g.addColorStop(0, lighten(col, 0.6)); g.addColorStop(0.45, col); g.addColorStop(1, dk);
    c.fillStyle = dk; const e = new Path2D(); e.ellipse(bx, by + 1.2, r + 1.6, r * 1.22 + 1.6, 0, 0, TAU); c.fill(e);
    const e2 = new Path2D(); e2.ellipse(bx, by, r, r * 1.22, 0, 0, TAU);
    c.fillStyle = g; c.fill(e2); strokeP(c, e2, rgba(darken(dk, 0.3), 0.8), 2.2);
    c.fillStyle = dk; const kn = new Path2D(); kn.moveTo(bx - 4, by + r * 1.22 + 1); kn.lineTo(bx + 4, by + r * 1.22 + 1); kn.lineTo(bx, by + r * 1.22 + 7); kn.closePath(); c.fill(kn);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(bx - r * 0.36, by - r * 0.5, r * 0.22, r * 0.36, -0.5, 0, TAU); c.fill();
  }
  c.restore();
}
function drawRainbow(c, x, y, s) {
  // Rainbow Dash: a little rainbow with clouds
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.14)'; c.beginPath(); c.ellipse(0, 0, 44, 7, 0, 0, TAU); c.fill();
  const cols = ['#ff5f8f', '#ff9a3c', '#ffd84d', '#5fd67a', '#4fb8ff', '#9c7bff'];
  c.lineCap = 'butt';
  cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 5.4; c.beginPath(); c.arc(0, -6, 50 - i * 5.6, Math.PI, 0); c.stroke(); });
  for (const sd of [-1, 1]) {
    const cx = sd * 48, cy = -6;
    const cloud = [[0, 0, 13], [-12, 4, 10], [12, 4, 10], [-22, 7, 7], [22, 7, 7]];
    c.fillStyle = '#cfe3ff'; for (const [dx, dy, r] of cloud) { c.beginPath(); c.arc(cx + dx, cy + dy + 2, r + 2.4, 0, TAU); c.fill(); }
    c.fillStyle = '#ffffff'; for (const [dx, dy, r] of cloud) { c.beginPath(); c.arc(cx + dx, cy + dy, r, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(200,225,255,0.8)'; c.beginPath(); c.ellipse(cx - 2, cy + 9, 18, 3.6, 0, 0, TAU); c.fill();
  }
  c.restore();
}
function drawSparkle(c, x, y, s) {
  // Twilight Sparkle: a magic sparkle with little stars
  s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(96,28,60,0.16)'; c.beginPath(); c.ellipse(0, 0, 19, 5.5, 0, 0, TAU); c.fill();
  const mk = (cx, cy, R, inner, pts) => { const p = new Path2D(); starPath(p, R, inner, pts, 1, 0); const q = new Path2D(); q.addPath(p, new DOMMatrix().translate(cx, cy)); return q; };
  for (const [sx, sy, R] of [[-16, -8, 10], [15, -12, 8], [8, -52, 6]]) {
    const q = mk(sx, sy, R, 0.36, 4);
    strokeP(c, q, '#e8a41c', R * 0.5); c.fillStyle = '#fff6b8'; c.fill(q);
  }
  const big = mk(0, -30, 24, 0.42, 4);
  strokeP(c, big, '#a81e6a', 6.4);
  const g = c.createLinearGradient(0, -56, 0, -6); g.addColorStop(0, '#ffb3e2'); g.addColorStop(0.5, '#ff5fb0'); g.addColorStop(1, '#d92a86'); c.fillStyle = g; c.fill(big);
  c.fillStyle = 'rgba(255,255,255,0.65)'; c.fill(mk(-4, -36, 7, 0.42, 4));
  c.restore();
}
function drawTopperItem(c, id, x, y, s, idx, off) {
  if (id === 'candles') { const col = ['#FF3D95', '#FFD01A', '#22A8FF', '#22D6A0', '#8E63FF', '#FF7F1A'][idx % 6]; const fl = drawCandle(c, x, y, col, 62 * s, 14 * s); if (off) { const cs = Math.cos(off.rot || 0), sn = Math.sin(off.rot || 0), sc = off.sc || 1; flames.push([off.x + (fl[0] * cs - fl[1] * sn) * sc, off.y + (fl[0] * sn + fl[1] * cs) * sc]); } else flames.push(fl); return; }
  if (id === 'strawberry') drawStrawberry(c, x, y, s);
  else if (id === 'cherry') drawCherry(c, x, y, s);
  else if (id === 'macaron') drawMacaron(c, x, y, s, ['#ffb0d2', '#b9e6c8', '#ffe08a', '#c9b6ff'][idx % 4]);
  else if (id === 'star') drawStarTop(c, x, y, s);
  else if (id === 'flower') drawFlowerTop(c, x, y, s);
  else if (id === 'marshmallow') drawMarshmallow(c, x, y, s);
  else if (id === 'butterfly') drawButterfly(c, x, y, s);
  else if (id === 'crystal') drawCrystal(c, x, y, s);
  else if (id === 'beads') drawBeads(c, x, y, s);
  else if (id === 'apple') drawApple(c, x, y, s);
  else if (id === 'balloon') drawBalloon(c, x, y, s);
  else if (id === 'rainbow') drawRainbow(c, x, y, s);
  else if (id === 'sparkle') drawSparkle(c, x, y, s);
}
function layoutToppers(surf, st, cfg, itemScale, lim) {
  const taken = [], placed = [];
  TOP_ORDER.forEach((id, idx) => {
    if (!st.toppers[id]) return;
    if (id === 'beads') return; // бусинки идут по кругу, по краю — их рисует renderBeadsRing
    const count = cfg[id] || 0; if (!count) return;
    const md = (cfg.md || 50) * itemScale * (id === 'candles' ? 1.12 : 0.9) * (surf.R / 110 < 0.75 ? 0.8 : 1) * (TOP_WIDE[id] || 1);
    const slots = evenSlots(surf, count, md, ((st.seed % 9973) + idx * 137) >>> 0, taken, lim || 0.84);
    for (const sl of slots) { const ly = surf.lift ? surf.lift(sl.x, sl.y) : 0; taken.push(sl); placed.push({ id, x: sl.x, y: sl.y - ly, s: itemScale * TOP_SCALE[id], idx }); }
  });
  placed.sort((a, b) => a.y - b.y);
  return placed;
}
const BEAD_COLORS = [['#ff6fae', '#d92a78'], ['#5fc8ff', '#1f8fd8'], ['#ffd84d', '#d99a10'], ['#b79bff', '#6f4fd8'], ['#6fe3a8', '#1fa87a'], ['#ff9a5a', '#d9631f']];
function drawSingleBead(c, x, y, r, col, dk) {
  c.save();
  c.fillStyle = 'rgba(96,28,60,0.18)'; c.beginPath(); c.ellipse(x + r * 0.12, y + r * 0.36, r * 1.02, r * 0.5, 0, 0, TAU); c.fill();
  c.fillStyle = dk; c.beginPath(); c.arc(x, y + r * 0.1, r + Math.max(1.4, r * 0.16), 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.15);
  g.addColorStop(0, lighten(col, 0.72)); g.addColorStop(0.42, col); g.addColorStop(1, dk);
  const bp = new Path2D(); bp.arc(x, y, r, 0, TAU);
  c.fillStyle = g; c.fill(bp);
  c.strokeStyle = rgba(darken(dk, 0.25), 0.75); c.lineWidth = Math.max(1.2, r * 0.18); c.stroke(bp);
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(x - r * 0.34, y - r * 0.38, r * 0.3, r * 0.2, -0.6, 0, TAU); c.fill();
  c.restore();
}
// бусинки: ровное кольцо по краю поверхности десерта
function renderBeadsRing(c, surf, opt) {
  opt = opt || {};
  const lim = opt.lim != null ? opt.lim : 0.84;
  const rel = clamp(opt.rel != null ? opt.rel : Math.max(lim, 0.78) + 0.04, 0.45, 0.92);
  const baseR = clamp(Math.sqrt(Math.abs(surf.BX * surf.BY)) * 0.105, 4.6, 13) * (opt.scale || 1);
  const perim = TAU * Math.sqrt((surf.BX * surf.BX + surf.BY * surf.BY) / 2) * rel;
  const n = clamp(Math.round(perim / (baseR * 2.15)), 7, 40);
  const pts = rimPoints(surf, n, rel, 0.4);
  pts.forEach((p, i) => {
    const rr = rng(((opt.seed || 7) + i * 977) >>> 0);
    const r = baseR * (0.9 + rr() * 0.2);
    const col = BEAD_COLORS[i % BEAD_COLORS.length];
    drawSingleBead(c, p.x, p.y - (surf.lift ? surf.lift(p.x, p.y) : 0), r, col[0], col[1]);
  });
}
function renderToppers(c, surf, st, cfg, itemScale, lim, off) {
  lim = lim || 0.84;
  const beads = !!st.toppers.beads;
  if (beads) renderBeadsRing(c, surf, { lim, seed: ((st.seed % 9973) + 31) >>> 0 });
  const items = layoutToppers(surf, st, cfg, itemScale, beads ? Math.max(0.34, Math.min(lim, 0.82) - 0.14) : lim);
  for (const it of items) drawTopperItem(c, it.id, it.x, it.y, it.s, it.idx, off);
  return items.length;
}
// ---------- desserts
function contactShadow(c, rx, ry, a, y) {
  c.fillStyle = 'rgba(104,32,68,' + (a == null ? 0.18 : a) + ')';
  c.beginPath(); c.ellipse(0, y == null ? 4 : y, rx, ry, 0, 0, TAU); c.fill();
}
function shapeBox(shape, R) {
  if (shape === 'round') return [R, R * 0.36];
  if (shape === 'square') return [R * 0.9, R * 0.31];
  if (shape === 'heart') return [R * 1.03, R * 0.38];
  return [R * 1.04, R * 0.37];
}
function rainbowTop(c, R, path, BX, BY) {
  c.save(); c.clip(path);
  c.fillStyle = '#fff2f8'; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
  for (let i = 0; i < 6; i++) fillP(c, scaledPath(path, 1 - i * 0.15, 1 - i * 0.15), RAINBOW[i]);
  c.restore();
}
function rainbowSide(c, side, BX, h, bands) {
  for (let b = 0; b < bands; b++) {
    c.save(); c.beginPath(); c.rect(-BX * 1.35, b * h / bands, BX * 2.7, h / bands + 0.7); c.clip();
    c.fillStyle = RAINBOW[b % 6]; c.fill(side); c.restore();
  }
}
function sideShade(c, side, BX, y0, y1, botY) {
  c.save(); c.clip(side);
  const sg = c.createLinearGradient(-BX, 0, BX, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0.28)'); sg.addColorStop(0.2, 'rgba(255,255,255,0.07)'); sg.addColorStop(0.5, 'rgba(255,255,255,0)'); sg.addColorStop(0.8, 'rgba(96,28,60,0.12)'); sg.addColorStop(1, 'rgba(96,28,60,0.28)');
  c.fillStyle = sg; c.fillRect(-BX * 1.35, y0 - 2, BX * 2.7, y1 - y0 + 4);
  if (botY != null) {
    const bg = c.createLinearGradient(0, botY - 16, 0, botY);
    bg.addColorStop(0, 'rgba(96,28,60,0)'); bg.addColorStop(1, 'rgba(96,28,60,0.2)');
    c.fillStyle = bg; c.fillRect(-BX * 1.35, botY - 16, BX * 2.7, 18);
  }
  c.restore();
}
// per-column top and bottom of a flat shape: gives one clean silhouette for the extruded side
function shapeColumns(path, BX, BY) {
  const N = 72, cols = [];
  for (let i = 0; i <= N; i++) {
    const x = -BX + (2 * BX) * i / N;
    let yt = null, yb = null;
    for (let y = -BY * 1.08; y <= BY * 1.08; y += 1.2) { if (scratch.isPointInPath(path, x, y)) { if (yt === null) yt = y; yb = y; } }
    cols.push([x, yt, yb]);
  }
  let a = 0, b = cols.length - 1;
  while (a < cols.length && cols[a][1] === null) a++;
  while (b > a && cols[b][1] === null) b--;
  return cols.slice(a, b + 1);
}
function extrudeSil(cols, h) {
  const p = new Path2D(); if (!cols.length) return p;
  p.moveTo(cols[0][0], cols[0][1]);
  for (let i = 1; i < cols.length; i++) p.lineTo(cols[i][0], cols[i][1]);
  p.lineTo(cols[cols.length - 1][0], cols[cols.length - 1][2] + h);
  for (let i = cols.length - 1; i >= 0; i--) p.lineTo(cols[i][0], cols[i][2] + h);
  p.closePath();
  return p;
}
function drawTier(c, shape, R, topY, h, fv) {
  const path = shapePath(shape, R);
  const [BX, BY] = shapeBox(shape, R);
  const lw = 3.6, outCol = darken(fv.d, 0.55);
  c.save(); c.translate(0, topY);
  const sil = extrudeSil(shapeColumns(path, BX, BY), h);
  c.fillStyle = outCol; c.fill(sil); strokeP(c, sil, outCol, lw * 2);
  c.save(); c.clip(sil);
  if (fv.rainbow) {
    const bands = 6, tot = 2 * BY + h;
    for (let b = 0; b < bands; b++) { c.fillStyle = RAINBOW[b % 6]; c.fillRect(-BX * 1.1, -BY + tot * b / bands - 1, BX * 2.2, tot / bands + 2); }
  } else {
    const g = c.createLinearGradient(0, -BY, 0, BY + h); g.addColorStop(0, fv.c); g.addColorStop(0.55, fv.c); g.addColorStop(1, darken(fv.c, 0.16));
    c.fillStyle = g; c.fillRect(-BX * 1.1, -BY * 1.1, BX * 2.2, 2 * BY + h + 12);
  }
  sideShade(c, sil, BX, -BY, BY + h, BY + h);
  c.restore();
  if (fv.rainbow) rainbowTop(c, R, path, BX, BY);
  else {
    c.fillStyle = fv.l; c.fill(path);
    c.save(); c.clip(path);
    const hg = c.createLinearGradient(-BX, -BY, BX * 0.5, BY);
    hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(0.5, 'rgba(255,255,255,0)'); hg.addColorStop(1, rgba(fv.d, 0.3));
    c.fillStyle = hg; c.fillRect(-BX * 1.2, -BY * 1.3, BX * 2.4, BY * 2.6);
    c.restore();
  }
  strokeP(c, path, outCol, 3.4);
  c.restore();
}

function drawCake(c, st) {
  const fv = flav(st.flavor);
  const n = clamp(st.layers || 1, 1, 3);
  const Rs = [156, 124, 96], Hs = [58, 54, 50];
  contactShadow(c, Rs[0] * 0.96, Rs[0] * 0.34, 0.2, 4);
  let y = 0, topR = 0;
  for (let k = 0; k < n; k++) {
    const R = Rs[k], h = Hs[k];
    if (k > 0) {
      const sp = scaledPath(shapePath(st.shape, R), 1.13, 1.16);
      c.save(); c.translate(0, y + 4); fillP(c, sp, 'rgba(96,28,60,0.14)', 3); c.restore();
    }
    drawTier(c, st.shape, R, y - h, h, fv);
    // у многоярусного торта поливка идёт по краю каждого яруса, не только верхнего
    if (k < n - 1 && st.glazeType !== 'none') {
      const gs = makeSurf(st.shape, R, y - h);
      drawGlaze(c, gs, st, { seedOff: 131 * (k + 1) });
    }
    y -= h; topR = R;
  }
  const surf = makeSurf(st.shape, topR, y);
  drawGlaze(c, surf, st);
  drawSprinkles(c, surf, st);
  renderToppers(c, surf, st, TOP_CFG.cake, 1, (st.glazeType === 'cream' || st.glazeType === 'whip') ? 0.78 : 0.86);
}

function drawPie(c, st) {
  const fv = flav(st.flavor);
  const cyRim = -78;
  contactShadow(c, 238, 42, 0.2, 6);
  // dish body
  const dish = new Path2D();
  dish.moveTo(-214, cyRim + 1);
  dish.bezierCurveTo(-212, -42, -186, -12, -140, -2);
  dish.quadraticCurveTo(0, 14, 140, -2);
  dish.bezierCurveTo(186, -12, 212, -42, 214, cyRim + 1);
  dish.closePath();
  const dg = c.createLinearGradient(-214, 0, 214, 0);
  dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.28, '#e8f4ff'); dg.addColorStop(0.72, '#c9e0f6'); dg.addColorStop(1, '#aecdeb');
  outlined(c, dish, dg, '#86a9cd', 3.6);
  c.save(); c.clip(dish);
  for (let i = -5; i <= 5; i++) {
    const x = i * 37;
    c.strokeStyle = i % 2 ? 'rgba(130,165,205,0.42)' : 'rgba(255,255,255,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x * 1.05, -72); c.quadraticCurveTo(x * 0.95, -24, x * 0.74, 8); c.stroke();
  }
  c.restore();
  // crust band
  const band = new Path2D(); band.ellipse(0, cyRim, 198, 52, 0, 0, TAU);
  strokeP(c, band, '#a9682c', 33);
  strokeP(c, band, '#e2a45c', 26);
  // filling
  const fill = new Path2D(); fill.ellipse(0, cyRim - 2, 178, 44, 0, 0, TAU);
  let fg;
  if (fv.rainbow) { fg = c.createLinearGradient(-176, 0, 176, 0); RAINBOW.forEach((col, i) => fg.addColorStop(i / (RAINBOW.length - 1), col)); }
  else { fg = c.createRadialGradient(-46, cyRim - 12, 8, 0, cyRim, 190); fg.addColorStop(0, fv.l); fg.addColorStop(0.55, fv.c); fg.addColorStop(1, fv.d); }
  c.fillStyle = fg; c.fill(fill);
  strokeP(c, fill, rgba(darken(fv.d, 0.4), 0.8), 3.2);
  // lattice
  c.save(); c.beginPath(); c.ellipse(0, cyRim - 2, 176, 42, 0, 0, TAU); c.clip();
  for (const dir of [-1, 1]) {
    c.save(); c.translate(0, cyRim - 2); c.rotate(dir * 0.7);
    c.lineCap = 'butt';
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? '#f2c079' : '#a9682c'; c.lineWidth = pass ? 11 : 17;
      for (let y = -330; y <= 330; y += 50) { c.beginPath(); c.moveTo(-250, y); c.lineTo(250, y); c.stroke(); }
    }
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3.2;
    for (let y = -330; y <= 330; y += 50) { c.beginPath(); c.moveTo(-250, y - 2.8); c.lineTo(250, y - 2.8); c.stroke(); }
    c.restore();
  }
  c.restore();
  // crimped crust scallops
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * TAU;
    const x = Math.cos(a) * 199, y = cyRim + Math.sin(a) * 52.5;
    const r = 13.5;
    const q = new Path2D(); q.arc(x, y, r, 0, TAU);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r + 2); g.addColorStop(0, '#ffe3ae'); g.addColorStop(0.6, '#eeb268'); g.addColorStop(1, '#d18f45');
    c.fillStyle = '#a9682c'; c.save(); c.translate(0, 2.2); c.fill(q); c.restore();
    c.fillStyle = g; c.fill(q);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.38, r * 0.34, r * 0.2, -0.5, 0, TAU); c.fill();
  }
  const surf = makeSurf('round', 176, cyRim - 3, { ky: 0.25 });
  drawPieDrizzle(c, st);
  if (st.glazeType === 'cream' || st.glazeType === 'whip') {
    // крем-безе или сливки шапкой по краю пирога, начинка и решётка остаются видны
    const rimS = makeSurf('round', 182, cyRim, { ky: 0.26 });
    const pts = rimPoints(rimS, st.glazeType === 'cream' ? 15 : 14, 0.94, 0.6);
    const rr2 = clamp(rimS.BY * 0.42, 13, 22);
    for (const p of pts) {
      if (st.glazeType === 'cream') drawMeringueKiss(c, p.x, p.y - 2, rr2, st.glazeColor);
      else drawWhipSwirl(c, p.x, p.y - 2, rr2, st.glazeColor);
    }
  }
  drawSprinkles(c, surf, st, { cap: 40 });
  renderToppers(c, surf, st, TOP_CFG.pie, 1, (st.glazeType === 'cream' || st.glazeType === 'whip') ? 0.76 : 0.82);
}

function drawCupcakeBase(c, idx, st, fv) {
  contactShadow(c, 86, 15, 0.18, 4);
  const wp = new Path2D();
  wp.moveTo(-68, -94); wp.quadraticCurveTo(0, -86, 68, -94);
  wp.lineTo(47, -8); wp.quadraticCurveTo(0, 6, -47, -8); wp.closePath();
  const outWrap = darken(fv.d, 0.48);
  if (fv.rainbow) {
    c.fillStyle = outWrap; c.save(); c.translate(0, -2); c.fill(scaledPath(wp, 1.05, 1.04)); c.restore();
    c.save(); c.clip(wp); c.fillStyle = '#fff'; c.fillRect(-80, -100, 160, 112);
    for (let s = 0; s < 10; s++) { c.fillStyle = RAINBOW[(s + idx) % 6]; c.beginPath(); c.moveTo(-90 + s * 23, -100); c.lineTo(-71 + s * 23, -100); c.lineTo(-49 + s * 23, 12); c.lineTo(-68 + s * 23, 12); c.closePath(); c.fill(); }
    c.restore();
  } else {
    c.fillStyle = outWrap; c.fill(scaledPath(wp, 1.05, 1.04));
    const g = c.createLinearGradient(-68, 0, 68, 0); g.addColorStop(0, fv.d); g.addColorStop(0.3, fv.c); g.addColorStop(0.62, fv.c); g.addColorStop(1, fv.d);
    c.fillStyle = g; c.fill(wp);
    c.save(); c.clip(wp);
    c.lineWidth = 4; c.lineCap = 'round';
    for (let s = -3; s <= 3; s++) {
      c.strokeStyle = 'rgba(255,255,255,0.42)'; c.beginPath(); c.moveTo(s * 18, -94); c.lineTo(s * 12.5, 4); c.stroke();
      c.strokeStyle = rgba(darken(fv.d, 0.28), 0.3); c.beginPath(); c.moveTo(s * 18 + 7, -94); c.lineTo(s * 12.5 + 5, 4); c.stroke();
    }
    c.fillStyle = 'rgba(96,28,60,0.15)'; c.beginPath(); c.moveTo(-74, -98); c.lineTo(-52, -98); c.lineTo(-34, 10); c.lineTo(-50, 10); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.24)'; c.beginPath(); c.moveTo(28, -98); c.lineTo(48, -98); c.lineTo(34, 10); c.lineTo(23, 10); c.closePath(); c.fill();
    c.restore();
  }
  c.strokeStyle = outWrap; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-68, -94); c.quadraticCurveTo(0, -86, 68, -94); c.stroke();
  // cake dome
  const dome = new Path2D(); dome.ellipse(0, -94, 74, 27, 0, 0, TAU);
  c.fillStyle = outWrap; c.save(); c.translate(0, 2.5); c.fill(scaledPath(dome, 1.04, 1.07)); c.restore();
  const dg = c.createLinearGradient(0, -121, 0, -67);
  if (fv.rainbow) { dg.addColorStop(0, '#fff0f7'); dg.addColorStop(1, '#ffc2de'); } else { dg.addColorStop(0, fv.l); dg.addColorStop(0.55, fv.c); dg.addColorStop(1, fv.d); }
  c.fillStyle = dg; c.fill(dome);
  c.save(); c.clip(dome);
  const rr = rng(st.seed + idx * 91);
  for (let i = 0; i < 7; i++) { const x = -58 + rr() * 116, y = -110 + rr() * 34; c.fillStyle = rgba(fv.rainbow ? '#ff9ecb' : darken(fv.c, 0.25), 0.42); c.beginPath(); c.ellipse(x, y, 2.6 + rr() * 2, 1.8 + rr() * 1.4, rr() * 3, 0, TAU); c.fill(); }
  c.restore();
}
function cupcakeTopSurf(st) {
  const ft = st.glazeType;
  if (ft === 'none') return makeSurf('round', 62, -102, { ky: 0.3 });
  if (ft === 'cream' || ft === 'whip') return makeSurf('round', 40, -158, { ky: 0.34 });
  return makeSurf('round', 72, -120, { ky: 0.36 });
}
function drawCupcakeFrosting(c, idx, st) {
  const ft = st.glazeType, gc = st.glazeColor;
  if (ft === 'cream') {
    // крем-безе на кексе: колечко из матовых безешек и одна большая сверху
    const ring = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.35; ring.push([Math.cos(a) * 44, -104 + Math.sin(a) * 16, 21]); }
    ring.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of ring) drawMeringueKiss(c, x, y, r, gc);
    drawMeringueKiss(c, 0, -132, 32, gc);
    return;
  }
  if (ft === 'whip') {
    // взбитые сливки на кексе: высокий пышный завиток
    const blobs = [[-104, 70, 25], [-128, 56, 25], [-150, 41, 23], [-169, 26, 20]];
    const out = darken(gc, 0.36);
    c.fillStyle = out; c.strokeStyle = out; c.lineJoin = 'round'; c.lineWidth = 6;
    for (const [cy, rx, ry] of blobs) { c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, TAU); c.fill(); c.stroke(); }
    const tip = new Path2D(); tip.moveTo(-7, -186); tip.quadraticCurveTo(-3, -202, 9, -206); tip.quadraticCurveTo(14, -193, 8, -183); tip.closePath(); c.fill(tip); c.stroke(tip);
    for (const [cy, rx, ry] of blobs) {
      const g = c.createLinearGradient(-rx, cy - ry, rx, cy + ry); g.addColorStop(0, lighten(gc, 0.32)); g.addColorStop(0.5, gc); g.addColorStop(1, darken(gc, 0.16));
      c.fillStyle = g; c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, TAU); c.fill();
      c.strokeStyle = rgba(darken(gc, 0.25), 0.42); c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, cy, rx * 0.72, ry * 0.66, 0, 0.35, 2.5); c.stroke();
    }
    const tg = c.createLinearGradient(-8, -206, 12, -184); tg.addColorStop(0, lighten(gc, 0.4)); tg.addColorStop(1, gc);
    c.fillStyle = tg; c.fill(tip);
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(-24, -134, 15, 7, -0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-16, -160, 9, 5, -0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-8, -180, 5, 8, 0.3, 0, TAU); c.fill();
    return;
  }
  if (ft === 'none') return;
  const sg = makeSurf('round', 77, -114, { ky: 0.37 });
  drawGlaze(c, sg, st, { k: 0.52, seedOff: idx * 311 });
}
function drawCupcakes(c, st) {
  const fv = flav(st.flavor);
  const xs = [-176, 0, 176];
  const active = TOP_ORDER.filter((id) => st.toppers[id]);
  for (let i = 0; i < 3; i++) {
    c.save(); c.translate(xs[i], 0);
    drawCupcakeBase(c, i, st, fv);
    drawCupcakeFrosting(c, i, st);
    const surf = cupcakeTopSurf(st);
    drawSprinkles(c, surf, st, { cap: 9, dens: 400, mdMul: 0.9 });
    if (active.length) {
      const id = active[i % active.length];
      if (id === 'beads') {
        renderBeadsRing(c, makeSurf('round', 68, -100, { ky: 0.36 }), { rel: 0.86, seed: ((st.seed % 9973) + i * 53 + 11) >>> 0 });
      } else {
        const [tx, ty] = surf.pt(0, 0.14);
        drawTopperItem(c, id, tx, ty + 2, 0.8, i, { x: xs[i], y: 0 });
      }
    }
    c.restore();
  }
}

function eclairBodyPath() {
  const p = new Path2D();
  p.moveTo(-112, -4);
  p.bezierCurveTo(-126, -16, -128, -44, -106, -56);
  p.bezierCurveTo(-98, -70, -70, -74, -52, -64);
  p.bezierCurveTo(-36, -76, -4, -76, 10, -64);
  p.bezierCurveTo(28, -76, 58, -74, 72, -64);
  p.bezierCurveTo(96, -72, 128, -48, 122, -22);
  p.bezierCurveTo(120, -10, 108, 0, 94, 2);
  p.lineTo(-92, 2);
  p.bezierCurveTo(-104, 2, -110, 0, -112, -4);
  p.closePath();
  return p;
}
// поливка закрывает только верхнюю часть эклера (примерно до середины боков),
// чтобы снизу было видно тесто
function eclairTopPath() {
  const p = new Path2D();
  p.moveTo(-110, -46);
  p.bezierCurveTo(-122, -54, -116, -68, -102, -70);
  p.bezierCurveTo(-92, -78, -68, -78, -52, -68);
  p.bezierCurveTo(-36, -80, -4, -80, 10, -68);
  p.bezierCurveTo(28, -80, 58, -78, 72, -68);
  p.bezierCurveTo(96, -76, 126, -56, 120, -42);
  p.bezierCurveTo(116, -36, 100, -35, 84, -36);
  p.bezierCurveTo(46, -39, -54, -39, -88, -38);
  p.bezierCurveTo(-102, -38, -108, -40, -110, -46);
  p.closePath();
  return p;
}
function eclairSurf() {
  const cy = -57;
  const s = makeSurf('round', 118, cy, { ky: 0.3 });
  s.BX = 104; s.BY = 22;
  // верхушка эклера в локальных координатах поверхности (центр в cy):
  // так поливка, посыпка и украшения ложатся на одну и ту же поверхность
  s.path = movedPath(eclairTopPath(), 0, -cy);
  s.pt = (u, v) => [u * s.BX, s.cy + v * s.BY];
  s.contains = (x, y) => scratch.isPointInPath(s.path, x, y - s.cy);
  s.coatPath = (g) => scaledPath(s.path, g, g);
  s.edgePath = (g) => scaledPath(s.path, g, g);
  s.edgeBX = (g) => 128 * g; s.edgeBY = (g) => 26 * g;
  return s;
}
function drawEclairOne(c, fv, st, off) {
  const outCol = darken(fv.d, 0.55);
  const body = eclairBodyPath();
  contactShadow(c, 112, 13, 0.2, 6);
  // custard cream peeking out of both ends
  for (const sx of [-1, 1]) {
    const q = new Path2D(); q.ellipse(sx * 116, -24, 13, 21, sx * 0.12, 0, TAU);
    outlined(c, q, '#FFF7E6', darken(fv.d, 0.35), 3);
    c.strokeStyle = 'rgba(226,170,96,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx * 111, -36); c.quadraticCurveTo(sx * 123, -24, sx * 111, -12); c.stroke();
  }
  c.fillStyle = outCol; c.fill(body); strokeP(c, body, outCol, 7);
  // choux body
  c.save(); c.clip(body);
  if (fv.rainbow) {
    for (let s = 0; s < 10; s++) { c.fillStyle = RAINBOW[s % 6]; c.beginPath(); c.moveTo(-170 + s * 34, -90); c.lineTo(-140 + s * 34, -90); c.lineTo(-108 + s * 34, 14); c.lineTo(-138 + s * 34, 14); c.closePath(); c.fill(); }
  } else {
    const g = c.createLinearGradient(0, -74, 0, 4); g.addColorStop(0, fv.l); g.addColorStop(0.45, fv.c); g.addColorStop(1, fv.d);
    c.fillStyle = g; c.fillRect(-140, -90, 280, 110);
  }
  c.fillStyle = 'rgba(255,255,255,0.42)';
  c.beginPath(); c.ellipse(-52, -62, 36, 6, -0.04, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(40, -62, 26, 5, 0.04, 0, TAU); c.fill();
  // puff creases
  c.strokeStyle = rgba(darken(fv.d, 0.35), 0.34); c.lineWidth = 3.4; c.lineCap = 'round';
  for (const x of [-86, -18, 50, 100]) { c.beginPath(); c.moveTo(x - 6, -56); c.quadraticCurveTo(x + 12, -34, x - 4, -8); c.stroke(); }
  const sg = c.createLinearGradient(-124, 0, 124, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0.22)'); sg.addColorStop(0.35, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(96,28,60,0.26)');
  c.fillStyle = sg; c.fillRect(-140, -90, 280, 110);
  c.restore();
  strokeP(c, body, outCol, 3.4);
  const surf = eclairSurf();
  const stX = Object.assign({}, st, { seed: ((st.seed + ((off && off.seedOff) || 0)) % 99991) >>> 0 });
  drawGlaze(c, surf, stX, { k: 0.62, creamN: 5 });
  drawSprinkles(c, surf, stX, { cap: 26, dens: 300, mdMul: 0.76, scale: 0.95 });
  renderToppers(c, surf, stX, TOP_CFG.eclair, 0.8, 0.8, off);
}
function drawEclair(c, st) {
  // both eclairs are decorated: the back one gets its own sprinkle and topper layout
  const fv = flav(st.flavor);
  contactShadow(c, 250, 34, 0.2, 6);
  c.save(); c.translate(-26, -80); c.rotate(-0.07); c.scale(1.02, 1.02);
  drawEclairOne(c, fv, st, { x: -26, y: -80, rot: -0.07, sc: 1.02, seedOff: 211 });
  c.restore();
  c.save(); c.translate(10, -4); c.rotate(0.035); c.scale(1.14, 1.14);
  drawEclairOne(c, fv, st, { x: 10, y: -4, rot: 0.035, sc: 1.14, seedOff: 0 });
  c.restore();
}

// dome outline of the bun top: the back silhouette bulges up in the middle, the front edge is the rim of the roll
function bunDomePath(R, BY, Dh, grow) {
  grow = grow || 1;
  const p = new Path2D();
  const N = 64, c = BY / (2 * Dh), xs = [], up = [], lo = [];
  for (let i = 0; i <= N; i++) {
    const u = -1 + 2 * i / N, w = Math.sqrt(Math.max(0, 1 - u * u));
    xs.push(u * R * grow);
    up.push((w >= c ? -Dh * w * w - BY * BY / (4 * Dh) : -w * BY) * grow);
    lo.push(w * BY * grow);
  }
  p.moveTo(xs[0], up[0]);
  for (let i = 1; i <= N; i++) p.lineTo(xs[i], up[i]);
  for (let i = N; i >= 0; i--) p.lineTo(xs[i], lo[i]);
  p.closePath();
  return p;
}
function drawBun(c, st) {
  // cinnamon roll: one coil starts in the middle of the top, winds out to the rim and goes down the side wall
  const fv = flav(st.flavor);
  const R = 128, ky = 0.34, BY = R * ky, Dh = 44, sideH = 80, topY = 8 - BY - sideH;
  const rim = shapePath('round', R, ky);
  const lw = 3.8, outCol = darken(fv.d, 0.55);
  const dome = bunDomePath(R, BY, Dh, 1);
  const grooveCol = fv.rainbow ? '#B03A7A' : darken(fv.d, 0.14);
  const ridgeCol = fv.rainbow ? '#FFFFFF' : lighten(fv.c, 0.62);
  const turns = 2.25, aEnd = -Math.PI / 2;
  const coil = new Path2D();
  {
    const N1 = 160, N2 = 60;
    for (let i = 0; i <= N1; i++) {
      const q = i / N1, rho = R * (0.1 + 0.9 * q), a = aEnd - TAU * turns * (1 - q);
      const x = rho * Math.sin(a), y = rho * ky * Math.cos(a) - Dh * (1 - (rho / R) * (rho / R));
      if (i === 0) coil.moveTo(x, y); else coil.lineTo(x, y);
    }
    // side wall: from the left rim, around the front, down to the base
    const span = Math.PI + 0.02;
    for (let i = 1; i <= N2; i++) {
      const t = i / N2, a = aEnd + span * t;
      coil.lineTo(R * Math.sin(a), BY * Math.cos(a) + sideH * t);
    }
  }
  const coilStroke = (clipPath, w, col, al, dy, dx) => {
    c.save(); c.clip(clipPath); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.stroke(dx || dy ? movedPath(coil, dx || 0, dy || 0) : coil);
    c.restore();
  };
  contactShadow(c, 146, 30, 0.2, 8);
  const sil = extrudeSil(shapeColumns(rim, R, BY), sideH);
  c.save(); c.translate(0, topY);
  // side wall of the roll
  c.fillStyle = outCol; c.fill(sil); strokeP(c, sil, outCol, lw * 2);
  c.save(); c.clip(sil);
  if (fv.rainbow) {
    const bands = 6, tot = 2 * BY + sideH;
    for (let b = 0; b < bands; b++) { c.fillStyle = RAINBOW[b % 6]; c.fillRect(-R * 1.1, -BY + tot * b / bands - 1, R * 2.2, tot / bands + 2); }
  } else {
    const g = c.createLinearGradient(0, -BY, 0, BY + sideH);
    g.addColorStop(0, lighten(fv.c, 0.12)); g.addColorStop(0.35, fv.c); g.addColorStop(1, darken(fv.c, 0.22));
    c.fillStyle = g; c.fillRect(-R * 1.1, -BY * 1.1, R * 2.2, 2 * BY + sideH + 12);
  }
  c.restore();
  // the coil on the side wall: the same path goes over the rim into the top spiral
  coilStroke(sil, 19, grooveCol, 0.95, 0);
  coilStroke(sil, 5.5, ridgeCol, 0.9, -6, -1.5);
  sideShade(c, sil, R, -BY, BY + sideH, BY + sideH);
  // dome top
  if (fv.rainbow) {
    c.fillStyle = '#FFF2F8'; c.fill(dome);
    c.save(); c.clip(dome);
    for (let i = 0; i < 6; i++) fillP(c, bunDomePath(R, BY, Dh, 1 - i * 0.158), RAINBOW[i]);
    c.restore();
  } else {
    const dg = c.createLinearGradient(0, -Dh - BY * 0.25, 0, BY);
    dg.addColorStop(0, fv.l); dg.addColorStop(0.5, fv.c); dg.addColorStop(1, darken(fv.c, 0.08));
    c.fillStyle = dg; c.fill(dome);
  }
  c.save(); c.clip(dome);
  const sg = c.createLinearGradient(-R, -BY, R, BY);
  sg.addColorStop(0, 'rgba(255,255,255,0.4)'); sg.addColorStop(0.42, 'rgba(255,255,255,0)'); sg.addColorStop(1, rgba(fv.d, 0.34));
  c.fillStyle = sg; c.fillRect(-R * 1.2, -Dh - BY, R * 2.4, Dh + BY * 2 + 10);
  c.fillStyle = 'rgba(255,255,255,0.34)';
  c.beginPath(); c.ellipse(-R * 0.2, -Dh - BY * 0.35, R * 0.34, BY * 0.34, -0.12, 0, TAU); c.fill();
  c.restore();
  // the same coil continues as the spiral on the top face
  coilStroke(dome, 19, grooveCol, 0.95, 0);
  coilStroke(dome, 5.5, ridgeCol, 0.9, -6, -1.5);
  strokeP(c, dome, outCol, 3.4);
  c.restore();
  const surf = makeSurf('round', R, topY, { ky });
  surf.path = dome;
  surf.contains = (x, y) => scratch.isPointInPath(dome, x, y - topY);
  surf.lift = (x, y) => { const u = x / R, v = (y - topY) / BY, q = 1 - u * u - v * v; return q > 0 ? Dh * q : 0; };
  surf.coatPath = (g) => bunDomePath(R, BY, Dh, g); surf.edgePath = (g) => bunDomePath(R, BY, Dh, g);
  surf.edgeBX = (g) => R * g; surf.edgeBY = (g) => BY * g;
  drawGlaze(c, surf, st, { k: 0.9 });
  if (st.glazeType === 'glaze' || st.glazeType === 'choc' || st.glazeType === 'caramel') {
    // keep the swirl readable through the glaze
    c.save(); c.translate(0, topY);
    coilStroke(dome, 15, grooveCol, 0.28, 0);
    coilStroke(dome, 6, '#FFFFFF', 0.34, -6, -1.5);
    c.restore();
  }
  drawSprinkles(c, surf, st, { cap: 28 });
  renderToppers(c, surf, st, TOP_CFG.bun, 0.86, (st.glazeType === 'cream' || st.glazeType === 'whip') ? 0.6 : 0.72);
}

// ---------- donut
const DONUT_GEO = { Rx: 172, Ry: 62, rx: 54, ry: 20, cy: -94, sideH: 56 };
function donutRingPath(Rx, Ry, rx, ry, cy) {
  const p = new Path2D();
  p.ellipse(0, cy, Rx, Ry, 0, 0, TAU);
  p.ellipse(0, cy, rx, ry, 0, 0, TAU, true);
  return p;
}
function makeDonutSurf(Rx, Ry, rx, ry, cy) {
  return {
    shape: 'donut', R: Rx, cy, ky: Ry / Rx, BX: Rx, BY: Ry, Rx, Ry, rx, ry,
    path: donutRingPath(Rx, Ry, rx, ry, cy),
    pt(u, v) { return [u * Rx, cy + v * Ry]; },
    contains(x, y) {
      const ox = x / Rx, oy = (y - cy) / Ry;
      if (ox * ox + oy * oy > 1) return false;
      const ix = x / rx, iy = (y - cy) / ry;
      return ix * ix + iy * iy >= 1;
    },
  };
}
function drawDonut(c, st) {
  const fv = flav(st.flavor);
  const G = DONUT_GEO, Rx = G.Rx, Ry = G.Ry, irx = G.rx, iry = G.ry, cy = G.cy, sideH = G.sideH;
  const outCol = darken(fv.d, 0.55);
  const ringSurf = makeDonutSurf(Rx, Ry, irx, iry, cy);
  const sprinkleSurf = makeDonutSurf(Rx * 0.94, Ry * 0.92, irx * 1.26, iry * 1.26, cy);
  const topSurf = makeDonutSurf(Rx * 0.9, Ry * 0.88, irx * 1.62, iry * 1.54, cy);
  contactShadow(c, Rx * 0.98, 42, 0.2, 12);
  c.save();
  c.translate(0, cy);
  const rim = new Path2D(); rim.ellipse(0, 0, Rx, Ry, 0, 0, TAU);
  const sil = extrudeSil(shapeColumns(rim, Rx, Ry), sideH);
  c.fillStyle = outCol; c.fill(sil); strokeP(c, sil, outCol, 7.2);
  c.save(); c.clip(sil);
  if (fv.rainbow) {
    const bands = 6, total = 2 * Ry + sideH;
    for (let b = 0; b < bands; b++) {
      c.fillStyle = RAINBOW[b % 6];
      c.fillRect(-Rx * 1.1, -Ry + total * b / bands - 1, Rx * 2.2, total / bands + 2);
    }
  } else {
    const sg = c.createLinearGradient(0, -Ry, 0, Ry + sideH);
    sg.addColorStop(0, fv.c); sg.addColorStop(0.45, fv.c); sg.addColorStop(1, darken(fv.c, 0.22));
    c.fillStyle = sg; c.fillRect(-Rx * 1.1, -Ry * 1.1, Rx * 2.2, 2 * Ry + sideH + 12);
  }
  sideShade(c, sil, Rx, -Ry, Ry + sideH, Ry + sideH);
  c.restore();
  // hole: inner wall and deep shadow
  const hole = new Path2D(); hole.ellipse(0, 0, irx, iry, 0, 0, TAU);
  c.fillStyle = darken(fv.d, 0.62); c.fill(hole);
  c.save(); c.clip(hole);
  c.fillStyle = darken(fv.d, 0.46); c.beginPath(); c.ellipse(0, 11, irx * 0.86, iry * 0.86, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(22,8,8,0.5)'; c.beginPath(); c.ellipse(0, 8, irx * 0.72, iry * 0.72, 0, 0, TAU); c.fill();
  c.restore();
  // top ring of dough
  const topRing = donutRingPath(Rx, Ry, irx, iry, 0);
  let tg;
  if (fv.rainbow) {
    tg = c.createLinearGradient(-Rx, 0, Rx, 0);
    RAINBOW.forEach((col, i) => tg.addColorStop(i / (RAINBOW.length - 1), col));
  } else {
    tg = c.createLinearGradient(0, -Ry, 0, Ry);
    tg.addColorStop(0, fv.l); tg.addColorStop(0.55, fv.c); tg.addColorStop(1, fv.d);
  }
  strokeP(c, topRing, outCol, 6.8);
  c.fillStyle = tg; c.fill(topRing);
  c.save(); c.clip(topRing);
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.beginPath(); c.ellipse(-Rx * 0.34, -Ry * 0.48, Rx * 0.26, Ry * 0.2, -0.22, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.16)';
  c.beginPath(); c.ellipse(Rx * 0.34, -Ry * 0.35, Rx * 0.12, Ry * 0.12, 0.2, 0, TAU); c.fill();
  c.restore();
  c.restore();
  drawDonutGlaze(c, ringSurf, st);
  drawSprinkles(c, sprinkleSurf, st, { cap: 34, dens: 300, mdMul: 0.92, scale: 0.98 });
  renderToppers(c, topSurf, st, TOP_CFG.donut, 0.78, 0.86);
}
function drawDonutGlaze(c, surf, st) {
  const type = st.glazeType;
  if (type === 'none') return;
  const color = st.glazeColor;
  const Rx = surf.Rx, Ry = surf.Ry, irx = surf.rx, iry = surf.ry, cy = surf.cy;
  const seed = (st.seed % 9973) >>> 0;
  c.save(); c.translate(0, cy);
  const local = makeDonutSurf(Rx, Ry, irx, iry, 0);
  if (type === 'cream' || type === 'whip') {
    const coat = donutRingPath(Rx * 0.975, Ry * 0.975, irx * 1.12, iry * 1.12, 0);
    const out = darken(color, 0.34);
    strokeP(c, coat, out, 7);
    const cg = c.createLinearGradient(-Rx, -Ry, Rx, Ry);
    cg.addColorStop(0, lighten(color, 0.48)); cg.addColorStop(0.5, lighten(color, 0.22)); cg.addColorStop(1, darken(color, 0.08));
    c.fillStyle = cg; c.fill(coat);
    c.save(); c.clip(coat);
    c.fillStyle = 'rgba(255,255,255,0.42)';
    c.beginPath(); c.ellipse(-Rx * 0.38, -Ry * 0.4, Rx * 0.24, Ry * 0.18, -0.22, 0, TAU); c.fill();
    c.restore();
    const n = type === 'cream' ? 10 : 9;
    const pts = rimPoints(local, n, 0.92, 0.6);
    const rr2 = clamp(Ry * 0.26, 12, 20);
    for (const p of pts) {
      if (type === 'cream') drawMeringueKiss(c, p.x, p.y + rr2 * 0.15, rr2, color);
      else drawWhipSwirl(c, p.x, p.y + rr2 * 0.15, rr2, color);
    }
    c.restore(); return;
  }
  const C = glazeColors(type, color);
  const k = clamp(Rx / 172, 0.8, 1);
  const coatOut = type === 'fondant' ? 0.985 : 0.98;
  const cutMul = type === 'fondant' ? 1.1 : 1.12;
  const coat = donutRingPath(Rx * coatOut, Ry * coatOut, irx * cutMul, iry * cutMul, 0);
  if (type !== 'fondant') {
    const combined = new Path2D(); combined.addPath(coat);
    const rr = rng((seed + 401) >>> 0);
    const nD = type === 'caramel' ? 6 : 5;
    const dripInfo = [];
    for (let i = 0; i < nD; i++) {
      const u = lerp(-0.72, 0.72, (i + 0.5) / nD) + (rr() - 0.5) * 0.1;
      const x = u * Rx;
      const yEdge = Math.sqrt(Math.max(0.05, 1 - u * u)) * Ry * coatOut;
      const len = (type === 'caramel' ? 25 : type === 'choc' ? 18 : 13) * (0.72 + rr() * 0.6);
      const w = (type === 'caramel' ? 7.4 : type === 'choc' ? 9.5 : 6.2) * (0.9 + rr() * 0.2);
      const drip = new Path2D();
      drip.addPath(rrp(x - w, yEdge - 8, w * 2, len + w, w));
      const tip = new Path2D(); tip.arc(x, yEdge + len, w, 0, TAU); drip.addPath(tip);
      combined.addPath(drip);
      dripInfo.push({ x, yEdge, len, w });
    }
    strokeP(c, combined, C.out, 6.4);
    const dg = c.createLinearGradient(0, -Ry * 1.05, 0, Ry + 34);
    dg.addColorStop(0, C.top); dg.addColorStop(0.45, C.mid); dg.addColorStop(1, C.bot);
    c.fillStyle = dg; c.fill(combined);
    c.save(); c.clip(combined);
    strokeP(c, donutRingPath(Rx * coatOut * 0.93, Ry * coatOut * 0.92, irx * 1.22, iry * 1.26, 0), rgba(lighten(color, 0.5), type === 'choc' ? 0.2 : 0.46), Math.max(2.4, 5 * k));
    const sg = c.createLinearGradient(-Rx * 0.4, -Ry, Rx * 0.7, Ry + 24);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.58, 'rgba(255,255,255,0)'); sg.addColorStop(1, rgba(C.out, 0.32));
    c.fillStyle = sg; c.fillRect(-Rx * 1.2, -Ry * 1.3, Rx * 2.4, Ry * 2.6 + 40);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.beginPath(); c.ellipse(-Rx * 0.4, -Ry * 0.42, Rx * 0.26, Ry * 0.2, -0.22, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(Rx * 0.36, -Ry * 0.42, Rx * 0.1, Ry * 0.11, 0.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath(); c.ellipse(-Rx * 0.06, -Ry * 0.62, Rx * 0.2, Ry * 0.08, -0.1, 0, TAU); c.fill();
    for (const d of dripInfo) {
      c.fillStyle = type === 'choc' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.5)';
      c.beginPath(); c.ellipse(d.x - d.w * 0.3, d.yEdge + d.len * 0.72, d.w * 0.34, Math.max(2.4, d.w * 0.56), 0.3, 0, TAU); c.fill();
      c.fillStyle = rgba(C.hi, type === 'choc' ? 0.25 : 0.55);
      c.beginPath(); c.ellipse(d.x + d.w * 0.28, d.yEdge + d.len * 1.05, d.w * 0.28, Math.max(2, d.w * 0.3), -0.4, 0, TAU); c.fill();
    }
    c.restore();
    if (type === 'choc') {
      const shSurf = makeDonutSurf(Rx * 0.86, Ry * 0.82, irx * 1.5, iry * 1.46, 0);
      const spts = evenSlots(shSurf, 8, Math.max(14, Ry * 0.34), (seed + 5) >>> 0, null, 0.72);
      const rr2 = rng(seed + 77);
      for (const p of spts) {
        const dx = p.x, dy = p.y;
        const a = rr2() * TAU, w = clamp(7 + rr2() * 5, 5, 12) * Math.max(k, 0.7), hh = w * 0.42;
        c.save(); c.translate(dx, dy); c.rotate(a);
        c.fillStyle = 'rgba(30,10,14,0.32)'; c.beginPath(); c.ellipse(1.5, 2.6, w, hh, 0, 0, TAU); c.fill();
        const q = rrp(-w, -hh, w * 2, hh * 2, hh);
        c.fillStyle = rr2() < 0.5 ? lighten(C.mid, 0.34) : darken(C.mid, 0.28); c.fill(q);
        c.strokeStyle = rgba(darken(C.out, 0.12), 0.65); c.lineWidth = 1.8; c.stroke(q);
        c.fillStyle = 'rgba(255,255,255,0.32)'; c.fill(rrp(-w * 0.62, -hh * 0.62, w * 0.9, hh * 0.5, hh * 0.3));
        c.restore();
      }
    }
    c.restore(); return;
  }
  strokeP(c, coat, C.out, 6.4);
  const cg = c.createLinearGradient(-Rx * 0.5, -Ry, Rx * 0.5, Ry);
  cg.addColorStop(0, lighten(color, 0.28)); cg.addColorStop(0.5, color); cg.addColorStop(1, darken(color, 0.1));
  c.fillStyle = cg; c.fill(coat);
  c.save(); c.clip(coat);
  strokeP(c, donutRingPath(Rx * 0.9, Ry * 0.86, irx * 1.26, iry * 1.34, 0), rgba(lighten(color, 0.5), 0.6), Math.max(2.4, 6 * k));
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.beginPath(); c.ellipse(-Rx * 0.38, -Ry * 0.42, Rx * 0.26, Ry * 0.2, -0.22, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(Rx * 0.36, -Ry * 0.44, Rx * 0.09, Ry * 0.12, 0.3, 0, TAU); c.fill();
  c.restore();
  c.restore();
}

function renderDessert(c, st) {
  if (st.kind === 'cake') drawCake(c, st);
  else if (st.kind === 'pie') drawPie(c, st);
  else if (st.kind === 'cupcakes') drawCupcakes(c, st);
  else if (st.kind === 'eclair') drawEclair(c, st);
  else if (st.kind === 'donut') drawDonut(c, st);
  else drawBun(c, st);
}
function drawPlate(c, cx, cy) {
  c.fillStyle = 'rgba(104,32,68,0.16)'; c.beginPath(); c.ellipse(cx, cy + 22, 292, 46, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, cy - 56, 0, cy + 62); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffdcea');
  c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, 274, 58, 0, 0, TAU); c.fill();
  c.strokeStyle = '#ff9ecb'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#fff8fc'; c.beginPath(); c.ellipse(cx, cy - 2, 228, 43, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,158,203,0.45)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; c.fillStyle = '#ffb7d6'; c.beginPath(); c.arc(cx + Math.cos(a) * 251, cy + Math.sin(a) * 55, 4.5, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(cx - 150, cy - 32, 56, 8, -0.2, 0, TAU); c.fill();
}
// ---------- background (adaptive to the visible world rectangle)
const bgCanvas = document.createElement('canvas');
const BGQ = 1.5;
let bgRect = null;
function buildBackground(x0, y0, x1, y1) {
  const bw = x1 - x0, bh = y1 - y0;
  bgCanvas.width = Math.max(2, Math.ceil(bw * BGQ)); bgCanvas.height = Math.max(2, Math.ceil(bh * BGQ));
  const c = bgCanvas.getContext('2d');
  c.setTransform(BGQ, 0, 0, BGQ, -x0 * BGQ, -y0 * BGQ);
  bgRect = [x0, y0, x1, y1];
  // wall
  let g = c.createLinearGradient(0, Math.min(y0, -100), 0, 520); g.addColorStop(0, '#FFB9E0'); g.addColorStop(1, '#FFE3F2');
  c.fillStyle = g; c.fillRect(x0 - 2, y0 - 2, bw + 4, 520 - y0 + 4);
  c.fillStyle = 'rgba(255,255,255,0.32)';
  const sw = 76, off = ((x0 % sw) + sw) % sw;
  for (let x = x0 - off; x < x1; x += sw) c.fillRect(x, y0 - 2, 27, 520 - y0 + 4);
  c.fillStyle = 'rgba(255,255,255,0.4)';
  for (let x = x0 - off + sw / 2 + 13; x < x1 + sw; x += sw) {
    for (let y = y0 + 30; y < 500; y += 118) { const p = new Path2D(); c.save(); c.translate(x, y); heartPath(p, 8); c.fill(p); c.restore(); }
  }
  // window
  const wx = x0 + 44, wy = y0 + 62, ww = 212, wh = 214;
  c.fillStyle = 'rgba(104,32,68,0.1)'; rr(c, wx - 4, wy - 2, ww + 26, wh + 34, 28);
  const fr = rrp(wx - 15, wy - 15, ww + 30, wh + 30, 28);
  outlined(c, fr, '#ffffff', '#ffb3d6', 4);
  const g2 = c.createLinearGradient(0, wy, 0, wy + wh); g2.addColorStop(0, '#7fd3ff'); g2.addColorStop(0.7, '#bfeaff'); g2.addColorStop(1, '#e6f8ff');
  c.fillStyle = g2; rr(c, wx, wy, ww, wh, 16);
  c.save(); c.clip(rrp(wx, wy, ww, wh, 16));
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.arc(wx + 166, wy + 46, 36, 0, TAU); c.fill();
  c.fillStyle = '#ffe066'; c.beginPath(); c.arc(wx + 166, wy + 46, 27, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.96)';
  for (const [cx, cy, s] of [[wx + 50, wy + 66, 1], [wx + 124, wy + 108, 0.66], [wx + 40, wy + 122, 0.55]]) {
    c.beginPath(); c.ellipse(cx, cy, 40 * s, 16 * s, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(cx - 22 * s, cy + 5 * s, 25 * s, 13 * s, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(cx + 25 * s, cy + 6 * s, 25 * s, 12 * s, 0, 0, TAU); c.fill();
  }
  c.fillStyle = '#a7e6b5'; c.beginPath(); c.ellipse(wx + 40, wy + wh + 26, 150, 72, 0, 0, TAU); c.fill();
  c.fillStyle = '#8fd6a2'; c.beginPath(); c.ellipse(wx + 190, wy + wh + 42, 130, 62, 0, 0, TAU); c.fill();
  c.fillStyle = '#6fc486'; for (const [tx, ty, r] of [[wx + 128, wy + wh - 36, 15], [wx + 160, wy + wh - 26, 12]]) { c.fillRect(tx - 3, ty, 6, 30); c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(wx + 10, wy); c.lineTo(wx + 86, wy); c.lineTo(wx + 20, wy + wh); c.lineTo(wx, wy + wh); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#ffffff'; c.fillRect(wx + ww / 2 - 5, wy, 10, wh); c.fillRect(wx, wy + wh * 0.52 - 5, ww, 10);
  // curtains
  c.fillStyle = '#ff7fb5'; rr(c, wx - 34, wy - 32, ww + 68, 22, 11);
  for (const side of [0, 1]) {
    const px = side ? wx + ww + 6 : wx - 6;
    const cur = new Path2D();
    cur.moveTo(px, wy - 12); cur.quadraticCurveTo(px + (side ? 38 : -38), wy + 90, px + (side ? 22 : -22), wy + 178);
    cur.quadraticCurveTo(px + (side ? 6 : -6), wy + 188, px, wy + 166); cur.closePath();
    outlined(c, cur, '#ff9ecb', '#e0568f', 3);
    c.strokeStyle = 'rgba(224,86,143,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px + (side ? 12 : -12), wy + 20); c.quadraticCurveTo(px + (side ? 22 : -22), wy + 90, px + (side ? 12 : -12), wy + 160); c.stroke();
  }
  // bunting
  c.strokeStyle = '#d98bb0'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 - 12, y0 + 18); c.quadraticCurveTo(500, y0 + 150, x1 + 12, y0 + 18); c.stroke();
  const nb = Math.max(6, Math.round(bw / 62));
  for (let i = 0; i < nb; i++) {
    const t = (i + 0.5) / nb, mt = 1 - t;
    const x = mt * mt * (x0 - 12) + 2 * mt * t * 500 + t * t * (x1 + 12);
    const y = mt * mt * (y0 + 18) + 2 * mt * t * (y0 + 150) + t * t * (y0 + 18);
    const p = new Path2D(); p.moveTo(x - 22, y); p.lineTo(x + 22, y); p.lineTo(x, y + 42); p.closePath();
    outlined(c, p, RAINBOW[i % 6], 'rgba(255,255,255,0.8)', 2.4);
  }
  // shelves + oven on wide screens
  if (bw >= 880) {
    for (const sy of [168, 300]) {
      c.fillStyle = '#a2653a'; rr(c, x1 - 240, sy + 16, 12, 16, 3); rr(c, x1 - 74, sy + 16, 12, 16, 3);
      outlined(c, rrp(x1 - 256, sy, 216, 16, 8), '#e2a45c', '#a2653a', 2.6);
      c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, x1 - 248, sy + 3, 200, 3, 2);
    }
    const jars = [[x1 - 240, 116, '#ff8fbf', 36, 50], [x1 - 188, 102, '#ffd84d', 34, 64], [x1 - 136, 120, '#8fd3ff', 36, 46]];
    for (const [jx, jy, col, jw, jh] of jars) {
      const jp = rrp(jx, jy, jw, jh, 11);
      outlined(c, jp, 'rgba(255,255,255,0.92)', '#e8a6c8', 2.6);
      c.save(); c.clip(jp); c.fillStyle = col; c.globalAlpha = 0.85; c.fillRect(jx + 3, jy + jh * 0.32, jw - 6, jh * 0.66); c.globalAlpha = 1;
      c.fillStyle = darken(col, 0.12); for (const [dx, dy] of [[0.3, 0.45], [0.62, 0.4], [0.45, 0.62], [0.25, 0.72], [0.72, 0.68]]) { c.beginPath(); c.arc(jx + jw * dx, jy + jh * dy, 4, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(jx + 4, jy + 4, 5, jh - 10);
      c.restore();
      outlined(c, rrp(jx - 3, jy - 10, jw + 6, 13, 6), '#ffffff', '#e8a6c8', 2.6);
    }
    // cake stand on the second shelf
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x1 - 148, 296, 42, 9, 0, 0, TAU); c.fill(); c.strokeStyle = '#e8a6c8'; c.lineWidth = 2.6; c.stroke();
    rr(c, x1 - 154, 298, 12, 8, 3); c.fillStyle = '#ffd0e4'; c.fillRect(x1 - 154, 298, 12, 8);
    outlined(c, rrp(x1 - 174, 276, 52, 20, 7), '#ffc2de', '#e0568f', 2.2);
    outlined(c, rrp(x1 - 164, 260, 32, 17, 6), '#fff0f7', '#e0568f', 2.2);
    c.fillStyle = '#ff5fa2'; c.beginPath(); c.arc(x1 - 148, 255, 5, 0, TAU); c.fill();
    // oven
    const ox = x1 - 210;
    c.fillStyle = 'rgba(104,32,68,0.12)'; c.beginPath(); c.ellipse(ox + 97, 532, 108, 16, 0, 0, TAU); c.fill();
    const og = c.createLinearGradient(0, 306, 0, 538); og.addColorStop(0, '#ffb9d9'); og.addColorStop(1, '#ff86b9');
    outlined(c, rrp(ox, 306, 194, 232, 26), og, '#d94f88', 4.5);
    outlined(c, rrp(ox + 16, 320, 162, 44, 14), '#fff0f7', 'rgba(217,79,136,0.4)', 2);
    for (const kx of [ox + 38, ox + 70, ox + 102]) { c.fillStyle = '#e0568f'; c.beginPath(); c.arc(kx, 342, 9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(kx, 342, 3.4, 0, TAU); c.fill(); }
    c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(ox + 152, 342, 12, 0, TAU); c.fill(); c.strokeStyle = '#d99a10'; c.lineWidth = 2.5; c.stroke();
    const win = rrp(ox + 18, 378, 158, 116, 16);
    c.fillStyle = '#4a2338'; c.fill(win);
    const wg = c.createRadialGradient(ox + 97, 450, 6, ox + 97, 436, 98); wg.addColorStop(0, 'rgba(255,170,80,0.8)'); wg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = wg; c.fill(win);
    c.save(); c.clip(win);
    c.strokeStyle = 'rgba(255,170,80,0.7)'; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ox + 40, 456 + i * 12); c.lineTo(ox + 76, 456 + i * 12); c.stroke(); c.beginPath(); c.moveTo(ox + 118, 456 + i * 12); c.lineTo(ox + 154, 456 + i * 12); c.stroke(); }
    c.fillStyle = 'rgba(255,228,180,0.9)'; rr(c, ox + 66, 462, 64, 26, 9); c.fillStyle = '#ff9ecb'; rr(c, ox + 62, 454, 72, 13, 6);
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(ox + 36, 378); c.lineTo(ox + 72, 378); c.lineTo(ox + 38, 494); c.lineTo(ox + 18, 494); c.closePath(); c.fill();
    c.restore();
    strokeP(c, win, '#e0568f', 4.5);
    c.fillStyle = '#fff0f7'; rr(c, ox + 38, 502, 118, 15, 7.5);
    c.strokeStyle = '#ffd0e4'; c.lineWidth = 4; c.beginPath(); c.moveTo(ox + 30, 280); c.lineTo(ox + 30, 308); c.stroke();
  }
  // counter
  const cg = c.createLinearGradient(0, 515, 0, 652); cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(1, '#FFDDEE');
  c.fillStyle = cg; c.fillRect(x0 - 2, 515, bw + 4, 137);
  c.fillStyle = 'rgba(224,86,143,0.2)'; c.fillRect(x0 - 2, 515, bw + 4, 5);
  c.fillStyle = 'rgba(255,255,255,0.65)'; c.fillRect(x0 - 2, 650, bw + 4, 5);
  const ch = 54;
  const rowOff = (Math.floor((x0 - 2) / ch) % 2 + 2) % 2;
  for (let y = 0; 654 + y * ch < y1 + ch; y++) {
    for (let k = 0; k < Math.ceil(bw / ch) + 3; k++) {
      const px = x0 - ((x0 - 2) % ch + ch) % ch + (k - 1) * ch;
      c.fillStyle = (k + y + rowOff) % 2 ? '#FFA6D6' : '#FFF0F8'; c.fillRect(px, 655 + y * ch, ch, ch);
    }
  }
}

// ---------- Pinkie Pie (picture from the cartoon: official art of My Little Pony: Friendship is Magic)
const pinkieImg = new Image();
let pinkieOK = false;
pinkieImg.onload = () => { pinkieOK = true; };
pinkieImg.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAVYAAAFoCAMAAAA7ASNsAAAC/VBMVEXrmsHma2Pxap/b9f//P3//M5n/ZszqjLvkgrPphrjBubzJ2rbMzMzh394AAADuTI7+wNfEAW7mrMflerD8vNTwUJD9/v7rhLfPF3gBAQHjOIbXJH1wzPPaK4GqAFX/AAD/AH/vm8LDAG3/AP/qk73DAG3JAG3DAG3DAG3DAG1/AH/+/v7DAG3ke7DaM4bke7Dke7D+yuL/f//+7nbke7CqVar/f3/ke7DqerG8AHHke7D/Vaoyh67laaXK6Pd/f38YFRerx+cxJyvYR5Qme6NRR0tRpcv+1ar+8XFKl7r+3ZqRyuzq6Om9AGmyh5f/qqrIl6m24vdHnMPYeq3LxOGw2e0ccpr/AFX+5IvXo7fRxdFpZmfdVpyKaHU8krm+AGs1NTcjdZt70venp6dWV1eJ1vdFMzm2trbHFoIYapB5W2aIiIime4zX19cBAAASJzGbdYOVlJT/zbojGRxSO0TmirIBAADeea4DAgJ3d3dutdXV8v3gXaH+1OQEGyYnHiG/AD+/f7/rYRsAAAAXOkp/AABsUVuqAKrOZ5fff5/pY5pEd41kTFSqqqr6fNDhqb37//8STGcVWXgdd6EtWGtIjKqKuM3bW6DdY6TpXB3/mcz+/v7+///+/v8AAAA6ZXi/f3/BFnvUN1DoYzPxarT9/v/9/P4AAP8RQVcvSFIsaodVAFVBKzRsmbNmpcKZxNi/P3+nytqt09bNF3jEGHnBFnraba/nWibmc4j/kbb/u+D//wAAAAAZMTwqCBojTWBbY2ZbsNZno79lvOKWcn+8FG+/P7+qVVW9j6C9kKHZAFrBFnvCFnrQLFrUKn/cRzzZQ0PVUqXMZszdd63G3ej/AKr/P7//VVXncns/AAAmIR4mJiYjIyNYLUNVVVVeXl5RXWNAb4RedH9/AD9rATtqOlNmZmZheYSfAF+ZAGaMSWuHh4eZmZmUlqyIorC+GHm/EH65F4u+EoK2bZGyYoq/v7+lvsvBFXzKIILMM5nSRpPfX5/bWp3fe6zakbZWe3IDAAAA/3RSTlPz/xUJBAUFJk6b//9r/wD+//3+/P/+/v7+/v7+/v4DAQL+0AH+LxFvj1ACAa8v/rBP/gL/zgMCcBIOkAP//v4C/v/+///+///////+/v7/A//+/w////8D/////v///yj//////v7///7///7//07//////f4NLzB2/////////wQE/qf/Av8DBQj///8DB/8w////////////BZCq0M//BKT+/gpLagH///8D/////wT//w8zaQn//wf/AZX//P///////xMEA///B0/L/wb8/QwFT/8DBAP+BP8UZf8Dtf///wT//wX/CAX/2AX//z//C/oH/wT/gScFgwjakQf4NW2cAAA//klEQVR42u19B3wb15knb6+3ATCY8QwAAQNg0AhAYAkbRNGkSNOyquUWWc2SLVmOe4+drJ3EKU6cTbkkm7LZSy635bb3dtt737273b0t13vvvd9vX5uZ92bee/NmAEgg7ZdimaRI8I9v/u8r/+/7ZrR9fNwK+L/q5dlOv55Dp95vN8HHKu6kf/LMPga1qmnDZocg6p96uwWAfQvWdMcBoLbaYUzxAcBW34I1zQHmeLnDBxVabHPCuO5PWF0XWGpOdtpa13kL1sSmOstYqo1OCNfqW7AmRLXVCRAtFTOZjAkO+EfRvkG47j9YnYrW9E0VYIrwJAf8uezjOjtBXPcdrI6r+axaZjAlyGZK3r3Vcrpvwap4WTk+qqVMBFMIc9G3187kzHWfweo4GqFVu8gBlSHXXK6ldd+CVQXVrocqx1RpXp30rbWvYAW3FUF1EDXVTJGYcRm4Bhjg+lBz3oJVwbMivMohgIyNqQHxa8a0J+sM7CdYq9qsHNUS5RmQS6vyFqxxToDWwv5qRoAqjbaJ3Kz6r2nuW7DGGOuwL7JVCKIdQpv4AlUv4VWBp+q8BWuYAtpCVItRVDG7kkyWG3BBxeHGGG6323Vd500Hq+tgCihxGABSQJgZzCK+syroHdFazXa702k3h1rIl+1WGKCdSqX7ZoKVeKw2B1ToWnHQxp5rBYLa9PPddTrFDZgBf+/WsAnPsPVh/GBUnDcJrBWtKXQCTOCl8k0YugJVrdIOpbixPSJmqDRn2/26D3q935ltop/nvilgJcbKpQAAIMeIkS/Q0Vpasx8pHbi4ElZpcqs29U6zFQPsPoG1Sow1wz1cuBG59h0vi2iXisVi2cbBl1OVVMJU6oz7Blb0IJdNAawDEazk7SjhTLeJqaENvmMTU3WpXMRnUC4x9YV6e6iJY7T9QgLYDciIrJVHufDO6qC/R+VlTIR2C5UXcKQbHHj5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';
const PK_H = 392, PK_RATIO = 342 / 360;
function drawPinkie(c, t, happy, x, y, s) {
  s = s || 1;
  if (!pinkieOK) return;
  const h = PK_H * s, w = h * PK_RATIO;
  const hop = happy ? Math.abs(Math.sin(t * 3.4)) * 18 * s : Math.abs(Math.sin(t * 1.9)) * 4 * s;
  const tilt = Math.sin(t * (happy ? 6.8 : 3.4)) * (happy ? 0.045 : 0.02);
  c.save(); c.translate(x, y + 4);
  c.fillStyle = 'rgba(104,32,68,0.2)'; c.beginPath(); c.ellipse(0, 0, w * 0.34 * (1 - hop / (h * 1.6)), 12 * s, 0, 0, TAU); c.fill();
  c.translate(0, -hop); c.rotate(tilt);
  c.drawImage(pinkieImg, -w / 2, -h, w, h);
  c.restore();
}

// ---------- mixing scene
const ITEM_DRAW = [
  function egg(c) { c.fillStyle = '#fff7ee'; c.strokeStyle = '#e2cbb4'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 28, 36, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-9, -12, 7, 12, -0.4, 0, TAU); c.fill(); },
  function flour(c) { c.fillStyle = '#fffaf2'; c.strokeStyle = '#d9c3ae'; c.lineWidth = 4; c.fill(rrp(-34, -40, 68, 80, 14)); c.stroke(rrp(-34, -40, 68, 80, 14)); c.fillStyle = '#7cc8ff'; c.fill(rrp(-34, -10, 68, 24, 4)); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 2, 7, 0, TAU); c.fill(); c.fillStyle = '#ffe0c2'; c.fill(rrp(-22, -52, 44, 16, 8)); },
  function milk(c) { c.fillStyle = '#ffffff'; c.strokeStyle = '#b9d2ee'; c.lineWidth = 4; c.fill(rrp(-24, -44, 48, 84, 16)); c.stroke(rrp(-24, -44, 48, 84, 16)); c.fillStyle = '#5b8cff'; c.fill(rrp(-15, -60, 30, 18, 6)); c.fill(rrp(-24, -8, 48, 26, 4)); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 5, 8, 0, TAU); c.fill(); },
  function sugar(c) { c.fillStyle = '#ffffff'; c.strokeStyle = '#e9d3e2'; c.lineWidth = 4; for (const [x, y] of [[-24, 8], [20, 10], [-2, -18]]) { c.fill(rrp(x - 18, y - 16, 36, 32, 8)); c.stroke(rrp(x - 18, y - 16, 36, 32, 8)); } c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(0, 26, 4, 0, TAU); c.fill(); },
];
function drawMix(c, t) {
  const el = t - mixG.t0;
  c.fillStyle = 'rgba(120,40,80,0.15)'; c.beginPath(); c.ellipse(500, 668, 205, 30, 0, 0, TAU); c.fill();
  const bowl = new Path2D(); bowl.moveTo(298, 498); bowl.bezierCurveTo(306, 610, 392, 668, 500, 668); bowl.bezierCurveTo(608, 668, 694, 610, 702, 498); bowl.closePath();
  const g = c.createLinearGradient(298, 500, 702, 660); g.addColorStop(0, '#ffa6d0'); g.addColorStop(0.5, '#ff7fb5'); g.addColorStop(1, '#e9528f'); c.fillStyle = g; c.fill(bowl);
  c.save(); c.clip(bowl); c.fillStyle = 'rgba(255,255,255,0.26)'; for (let yy = 548; yy < 690; yy += 46) { for (let xx = 300; xx < 720; xx += 52) { c.beginPath(); c.arc(xx + (((yy / 46) | 0) % 2 ? 26 : 0), yy, 9, 0, TAU); c.fill(); } } c.restore();
  c.strokeStyle = '#d63f7d'; c.lineWidth = 5; c.stroke(bowl);
  c.fillStyle = '#ffc2de'; c.beginPath(); c.ellipse(500, 498, 204, 46, 0, 0, TAU); c.fill(); c.strokeStyle = '#e0568f'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#8e3a61'; c.beginPath(); c.ellipse(500, 502, 182, 36, 0, 0, TAU); c.fill();
  const fv = flav(state.flavor);
  const dg = c.createRadialGradient(470, 496, 10, 500, 504, 190); dg.addColorStop(0, fv.l); dg.addColorStop(0.6, fv.c); dg.addColorStop(1, fv.d);
  c.save(); c.beginPath(); c.ellipse(500, 504, 172, 32, 0, 0, TAU); c.clip();
  c.fillStyle = dg; c.fillRect(300, 460, 400, 100);
  c.save(); c.translate(500, 504); c.rotate(mixG.stir); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 9; c.lineCap = 'round';
  for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, 0, 60 + k * 38, 11 + k * 7, 0, k * 1.1, k * 1.1 + 2.2); c.stroke(); }
  c.restore(); c.restore();
  for (const b of mixG.bubbles) { c.globalAlpha = clamp(b.life / 0.5, 0, 1); c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  const ang = -0.5 + Math.sin(mixG.spoon) * 0.45;
  c.save(); c.translate(500, 512); c.rotate(ang);
  c.fillStyle = 'rgba(120,40,80,0.18)'; c.beginPath(); c.ellipse(8, 14, 36, 22, 0, 0, TAU); c.fill();
  c.fillStyle = '#c98d4b'; c.strokeStyle = '#9c6a33'; c.lineWidth = 4; c.fill(rrp(-8, -178, 16, 162, 8)); c.stroke(rrp(-8, -178, 16, 162, 8));
  c.fillStyle = '#d99a55'; c.beginPath(); c.ellipse(0, 6, 34, 24, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(-10, 2, 12, 6, -0.3, 0, TAU); c.fill();
  c.restore();
  for (let i = 0; i < 4; i++) {
    const p = (el - i * 0.16) / 0.75; if (p < 0 || p > 1) continue;
    const sx = [440, 585, 420, 575][i], sy = [150, 160, 240, 250][i];
    const x = lerp(sx, 500, p) + Math.sin(p * Math.PI) * (i % 2 ? 40 : -40);
    const y = lerp(sy, 498, p * p);
    c.save(); c.translate(x, y); c.rotate((1 - p) * (i % 2 ? -1 : 1) * 0.9); c.scale(1 - p * 0.2, 1 - p * 0.2); c.globalAlpha = p > 0.85 ? (1 - p) / 0.15 : 1;
    ITEM_DRAW[i](c); c.restore();
  }
}

// ---------- baking scene
function drawBake(c, t) {
  const p = clamp((t - bake.t0) / bake.dur, 0, 1);
  c.fillStyle = 'rgba(90,30,60,0.38)'; c.fillRect(-2000, -2000, 6000, 6000);
  const g = c.createLinearGradient(0, 100, 0, 600); g.addColorStop(0, '#ffb3d6'); g.addColorStop(1, '#ff7fb5');
  const body = rrp(280, 104, 440, 486, 54); c.fillStyle = g; c.fill(body); c.strokeStyle = '#e0568f'; c.lineWidth = 6; c.stroke(body);
  c.fillStyle = '#fff0f7'; rr(c, 312, 126, 376, 64, 22);
  for (let i = 0; i < 3; i++) { const kx = 348 + i * 32; c.fillStyle = '#e0568f'; c.beginPath(); c.arc(kx, 158, 11, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(kx, 158, 4.5, 0, TAU); c.fill(); }
  c.fillStyle = '#5a3145'; rr(c, 452, 137, 104, 42, 12);
  c.fillStyle = '#ffd84d'; c.font = '900 26px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('00:' + String(Math.max(0, Math.ceil((1 - p) * bake.dur))).padStart(2, '0'), 504, 159);
  c.fillStyle = '#e0568f'; c.beginPath(); c.arc(652, 158, 26, 0, TAU); c.fill(); c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(652, 158, 14, 0, TAU); c.fill();
  const wf = rrp(322, 214, 356, 266, 34); c.fillStyle = '#ffe3f0'; c.fill(wf); c.strokeStyle = '#e0568f'; c.lineWidth = 6; c.stroke(wf);
  const win = rrp(342, 234, 316, 226, 22);
  c.save(); c.clip(win);
  c.fillStyle = '#4a2338'; c.fillRect(342, 234, 316, 226);
  const glow = c.createRadialGradient(500, 380, 20, 500, 380, 240);
  const warm = clamp(0.35 + 0.4 * p + 0.08 * Math.sin(t * 6), 0, 1);
  glow.addColorStop(0, 'rgba(255,' + (130 + (p * 50 | 0)) + ',60,' + warm + ')'); glow.addColorStop(1, 'rgba(255,120,40,0)');
  c.fillStyle = glow; c.fillRect(342, 234, 316, 226);
  // the oven shows exactly what is being baked: cake, pie, cupcakes, eclairs or a bun
  const pv = defaultState(state.kind);
  pv.shape = state.shape; pv.layers = state.layers; pv.flavor = state.flavor; pv.seed = state.seed;
  pv.glazeType = 'none'; pv.sprinkle = 'none'; pv.toppers = {};
  const sizes = { cake: [330, 70 + [0, 58, 112, 162][clamp(pv.layers, 1, 3)]], pie: [436, 150], cupcakes: [536, 220], eclair: [340, 210], bun: [286, 208], donut: [344, 190] };
  const sz = sizes[pv.kind] || sizes.cake;
  const baseSc = Math.min(288 / sz[0], 196 / sz[1]);
  pv.seed += 5;
  const rise = p * 20, sc = baseSc * (0.82 + 0.18 * p);
  c.save(); c.translate(500, 450 - rise); c.scale(sc, sc);
  renderDessert(c, pv);
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.moveTo(380, 234); c.lineTo(470, 234); c.lineTo(390, 460); c.lineTo(342, 460); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#e0568f'; c.lineWidth = 6; c.stroke(win);
  const h = rrp(352, 496, 296, 24, 12); c.fillStyle = '#fff0f7'; c.fill(h); c.stroke(h);
  if (p > 0.75) { c.fillStyle = 'rgba(255,255,255,' + (0.5 * Math.sin(t * 10) ** 2) + ')'; c.beginPath(); c.arc(500, 300, 5, 0, TAU); c.fill(); }
}

// ---------- particles
const parts = [];
function spawnConfetti(n) {
  const x0 = view.wx0, x1 = view.wx1;
  for (let i = 0; i < n; i++) parts.push({ x: lerp(x0, x1, Math.random()), y: view.wy0 - 20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 150, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 8, size: 8 + Math.random() * 8, color: pick(RAINBOW.concat(['#fff', '#ffd1e8'])), shape: Math.random() < 0.35 ? 'star' : 'rect', life: 5 + Math.random() * 2 });
}
function spawnSparkles(x, y, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 40 + Math.random() * 160; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.7 + Math.random() * 0.4, maxLife: 1.1, spark: true, size: 8 + Math.random() * 8, color: pick(['#fff3a8', '#ffffff', '#ffd1e8']) }); }
}
function drawParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    if (!p.spark) {
      p.vy += 150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > H + 30) { parts.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
      if (p.shape === 'star') { const sp = new Path2D(); starPath(sp, p.size * 1.2); ctx.fill(sp); } else rr(ctx, -p.size / 2, -p.size * 0.3, p.size, p.size * 0.6, 2);
      ctx.restore();
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 70 * dt;
      ctx.save(); ctx.globalAlpha = clamp(p.life / 0.7, 0, 1); ctx.translate(p.x, p.y); ctx.fillStyle = p.color; ctx.beginPath();
      for (let j = 0; j < 8; j++) { const ang = j * Math.PI / 4; const r = j % 2 ? p.size * 0.3 : p.size; const px = Math.cos(ang) * r, py = Math.sin(ang) * r; if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}

// ---------- flames
function drawFlames(t) {
  if (!flames.length) return;
  ctx.save(); ctx.translate(ORIGIN.x, ORIGIN.y);
  for (const [x, y] of flames) {
    const fl = 1 + 0.1 * Math.sin(t * 11 + x * 0.15) + 0.06 * Math.sin(t * 17 + x);
    const sway = Math.sin(t * 9 + x * 0.3) * 2.2;
    const g = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 36); g.addColorStop(0, 'rgba(255,200,90,0.5)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 12, 36, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff9d1c'; ctx.beginPath(); ctx.moveTo(x + sway * 0.3, y - 1); ctx.bezierCurveTo(x - 9 * fl, y - 9, x - 6 * fl + sway, y - 21 * fl, x + sway, y - 31 * fl); ctx.bezierCurveTo(x + 7 * fl + sway, y - 20 * fl, x + 9 * fl, y - 9, x + sway * 0.3, y - 1); ctx.fill();
    ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.moveTo(x + sway * 0.2, y - 2); ctx.bezierCurveTo(x - 5.5 * fl, y - 8, x - 3.5 * fl + sway * 0.7, y - 16 * fl, x + sway * 0.7, y - 23 * fl); ctx.bezierCurveTo(x + 4.5 * fl + sway * 0.7, y - 15 * fl, x + 5.5 * fl, y - 8, x + sway * 0.2, y - 2); ctx.fill();
    ctx.fillStyle = 'rgba(120,180,255,0.8)'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2.6, 4.5, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// ---------- audio
let audioCtx = null, soundOn = true;
function audioAllowed() { const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null; return !ua || ua.hasBeenActive !== false; }
function ac() { if (!audioAllowed()) return null; if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; audioCtx = new AC(); } if (audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; }
function tone(f, dur, opts) {
  if (!soundOn) return; opts = opts || {}; const a = ac(); if (!a) return;
  const t = a.currentTime + (opts.delay || 0); const o = a.createOscillator(); const g = a.createGain();
  o.type = opts.type || 'sine'; o.frequency.setValueAtTime(f, t); if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(opts.vol || 0.11, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  tap: () => tone(520, 0.07, { type: 'triangle', vol: 0.07 }),
  select: () => tone(640, 0.1, { to: 900, vol: 0.09 }),
  mix: () => tone(170 + Math.random() * 70, 0.1, { to: 300, vol: 0.09 }),
  pop: () => tone(420, 0.1, { to: 760, vol: 0.1 }),
  ding: () => { tone(1040, 0.35, { vol: 0.12 }); tone(1560, 0.5, { delay: 0.08, vol: 0.09 }); },
  success: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, { delay: i * 0.1, vol: 0.1, type: 'triangle' })); },
  sparkle: () => tone(1400, 0.2, { to: 2200, vol: 0.06, type: 'triangle' }),
};

// ---------- state machine
let mixG = null, bake = null;
let openGuard = 0;   // короткая пауза после открытия: тап, которым открыли пекарню, не должен выбрать десерт
let phase = 'choose';
let state = null;
let activeTab = 'base';
const now = () => performance.now() / 1000;
const backBtn = $('btnBack'), randomBtn = $('btnRandom'), resetBtn = $('btnReset'), soundBtn = $('btnSound'), finishBtn = $('btnFinish'), fullBtn = $('btnFull');
const btnShot = $('btnShot'), btnShotBack = $('btnShotBack');
const tabsEl = $('tabs'), gridEl = $('grid'), mixBar = $('mixBar'), bakeBar = $('bakeBar');

function showPanel(id) {
  root.querySelectorAll('.panel-page').forEach((p) => p.classList.toggle('active', p.id === id));
}
function setCleanShot(on) {
  root.classList.toggle('pbk-clean', Boolean(on));
  resize();
}
function updateUI() {
  if (phase !== 'done') root.classList.remove('pbk-clean');
  showPanel(phase === 'choose' ? 'choosePanel' : phase === 'mix' ? 'mixPanel' : phase === 'bake' ? 'bakePanel' : phase === 'decorate' ? 'decorPanel' : 'donePanel');
  backBtn.classList.remove('hidden');
  randomBtn.classList.toggle('hidden', !(phase === 'choose' || phase === 'decorate'));
  resetBtn.classList.toggle('hidden', phase !== 'decorate');
  finishBtn.classList.toggle('hidden', phase !== 'decorate');
  if (phase === 'mix') mixBar.style.width = '0%';
  if (phase === 'bake') bakeBar.style.width = '0%';
  if (phase === 'decorate') { activeTab = 'base'; buildGrid(); }
  dessertDirty = true;
}
function startMix(kind) {
  if (!state || state.kind !== kind) state = defaultState(kind);
  state.layers = state.kind === 'cake' ? state.layers : 1;
  phase = 'mix'; mixG = { progress: 0, t0: now(), spoon: 0, stir: 0, kick: 0, bubbles: [], finished: false };
  sfx.select(); updateUI();
}
function mixTap() {
  if (phase !== 'mix' || mixG.finished) return;
  ac(); mixG.progress = Math.min(1, mixG.progress + 1 / 8); mixG.kick = 1.4; sfx.mix();
  mixG.bubbles.push({ x: 400 + Math.random() * 200, y: 504, r: 8 + Math.random() * 10, life: 0.5 + Math.random() * 0.3, vy: 40 + Math.random() * 40 });
  mixBar.style.width = (mixG.progress * 100) + '%';
  if (mixG.progress >= 1) {
    mixG.finished = true; sfx.pop();
    setTimeout(() => { if (phase === 'mix') { phase = 'bake'; bake = { t0: now(), dur: 2.8, done: false }; updateUI(); } }, 700);
  }
}
function finishBake() {
  sfx.ding(); spawnSparkles(500, 420, 16);
  phase = 'decorate'; updateUI();
}
const pinkieBtn = $('btnPinkie');
function updatePinkieBtn() { pinkieBtn.textContent = pinkieShown ? 'Спрятать Пинки Пай' : 'Показать Пинки Пай'; }
function finishDish() {
  if (phase !== 'decorate') return;
  sfx.success(); spawnConfetti(85); spawnSparkles(500, 430, 20);
  pinkieShown = true; nextPinkiePhrase(); updatePinkieBtn();
  phase = 'done'; updateUI();
}
function randomizeState() {
  state.shape = state.kind === 'donut' ? 'round' : pick(SHAPES).id;
  state.layers = state.kind === 'cake' ? pick([1, 2, 3]) : 1;
  state.flavor = pick(FLAVORS).id;
  state.glazeType = pick(['glaze', 'glaze', 'choc', 'caramel', 'cream', 'whip', 'fondant']);
  state.glazeColor = pick(paletteFor(state.glazeType));
  state.sprinkle = pick(SPRINKLES.slice(1)).id;
  state.toppers = {};
  const shuffled = TOPPERS.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
  }
  shuffled.slice(0, 1 + (Math.random() * 2 | 0)).forEach((t) => { state.toppers[t.id] = true; });
  state.seed = (Math.random() * 1e9) >>> 0 || 7;
}
function onChange(sound) {
  sfx[sound || 'tap'](); dessertDirty = true;
  if (phase === 'decorate') buildGrid();
}

// ---------- thumbnails
function renderThumb(cv, drawFn, size) {
  size = size || 72; cv.width = size * 2; cv.height = size * 2; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, size, size); c.save(); drawFn(c, size); c.restore();
}
function thumbShape(shape) {
  return (c, s) => {
    c.translate(s / 2, s / 2 + 3);
    const p = shapePath(shape, s * 0.3);
    outlined(c, p, '#ffd0e4', '#f08ab5', 3);
    const q = scaledPath(p, 0.6, 0.6);
    fillP(c, q, 'rgba(255,255,255,0.55)'); strokeP(c, q, 'rgba(240,138,181,0.55)', 2);
  };
}
function thumbFlavor(f) {
  return (c, s) => {
    if (f.rainbow) { c.save(); c.beginPath(); c.arc(s / 2, s / 2, 24, 0, TAU); c.clip(); RAINBOW.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, s / 2 - 24 + i * 8, s, 9); }); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(s / 2, s / 2, 24, 0, TAU); c.stroke(); c.strokeStyle = '#f08ab5'; c.lineWidth = 2.5; c.beginPath(); c.arc(s / 2, s / 2, 26, 0, TAU); c.stroke(); return; }
    const g = c.createRadialGradient(s / 2 - 8, s / 2 - 10, 3, s / 2, s / 2, 28); g.addColorStop(0, f.l); g.addColorStop(0.6, f.c); g.addColorStop(1, f.d);
    c.fillStyle = g; c.beginPath(); c.arc(s / 2, s / 2, 24, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#f08ab5'; c.lineWidth = 2.5; c.beginPath(); c.arc(s / 2, s / 2, 26, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(s / 2 - 9, s / 2 - 11, 6, 4, -0.5, 0, TAU); c.fill();
  };
}
function thumbLayers(n) {
  return (c, s) => {
    const cx = s / 2;
    for (let k = 0; k < n; k++) {
      const y = s - 16 - k * 13; const w = 27 - k * 3.5;
      c.fillStyle = '#f0a6c8'; c.beginPath(); c.ellipse(cx, y + 7, w, 8, 0, 0, Math.PI); c.fill(); c.fillRect(cx - w, y, w * 2, 7);
      c.fillStyle = '#ffb9d8'; c.beginPath(); c.ellipse(cx, y, w, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffd9ec'; c.beginPath(); c.ellipse(cx, y - 1, w * 0.86, 6, 0, 0, TAU); c.fill();
      c.strokeStyle = '#e884b2'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(cx, y, w, 8, 0, 0, TAU); c.stroke();
    }
  };
}
function thumbGlaze(type) {
  return (c, s) => {
    const col0 = state ? state.glazeColor : '#FF6FAE';
    const cx = s / 2, cy = s / 2 - 6, rx = 27, ry = 13;
    if (type === 'none') { c.strokeStyle = '#f0a6c8'; c.lineWidth = 3.5; c.setLineDash([6, 5]); c.beginPath(); c.ellipse(cx, s / 2, 24, 13, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#f0a6c8'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('–', cx, s / 2 - 2); return; }
    const pal = paletteFor(type);
    const col = pal.indexOf(col0) >= 0 ? col0 : pal[0];
    if (type === 'cream') { drawMeringueKiss(c, cx - 13, s / 2 + 14, 10, col); drawMeringueKiss(c, cx + 13, s / 2 + 12, 10, col); drawMeringueKiss(c, cx, s / 2 - 2, 12, col); return; }
    if (type === 'whip') { drawWhipSwirl(c, cx - 13, s / 2 + 12, 11, col); drawWhipSwirl(c, cx + 13, s / 2 + 10, 11, col); drawWhipSwirl(c, cx, s / 2 - 4, 13, col); return; }
    if (type === 'fondant') {
      const cap = new Path2D(); cap.ellipse(cx, cy + 2, rx + 3, ry + 2, 0, 0, TAU);
      const inner = new Path2D(); inner.ellipse(cx, cy + 2, rx - 2, ry - 2, 0, 0, TAU);
      c.fillStyle = 'rgba(96,28,60,0.16)'; c.fill(movedPath(cap, 0, 5));
      outlined(c, cap, col, darken(col, 0.36), 3);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(cx - 9, cy - 1, 11, 3.4, -0.2, 0, TAU); c.fill();
      strokeP(c, inner, rgba(lighten(col, 0.45), 0.7), 2.6);
      return;
    }
    const C = glazeColors(type, col);
    const P = GLAZE_P[type];
    const drops = type === 'glaze' ? [[-17, 14], [-6, 22], [6, 15], [18, 24]] : type === 'choc' ? [[-15, 18], [0, 24], [16, 17]] : [[-15, 34], [4, 21], [18, 28]];
    const cap = new Path2D(); cap.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    const pass = (grow) => {
      c.fillStyle = grow ? C.out : null;
      c.save();
      if (grow) { c.translate(cx, cy); c.scale(1.09, 1.14); c.translate(-cx, -cy); c.fill(cap); c.restore(); }
      else { const g = c.createLinearGradient(0, cy - ry, 0, cy + 46); g.addColorStop(0, C.top); g.addColorStop(0.45, C.mid); g.addColorStop(1, C.bot); c.fillStyle = g; c.fill(cap); c.restore(); }
      const dg = c.createLinearGradient(0, cy, 0, cy + 40); dg.addColorStop(0, C.mid); dg.addColorStop(1, C.bot);
      for (const [dx, len] of drops) {
        c.fillStyle = grow ? C.out : dg;
        const x = cx + dx, w = P.halfW + grow * 2.2, r = P.dropR + grow * 1.6;
        rr(c, x - w, cy, w * 2, len, w);
        c.beginPath(); c.arc(x, cy + len, r, 0, TAU); c.fill();
      }
    };
    pass(1); pass(0);
    if (type === 'choc') {
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(cx - 9, cy - 5, 13, 4, -0.2, 0, TAU); c.fill();
      c.fillStyle = lighten(col, 0.36); c.fill(rrp(cx + 1, cy - 5, 12, 6, 3)); c.fillStyle = darken(col, 0.22); c.fill(rrp(cx - 17, cy, 9, 5, 2.5));
    } else {
      c.fillStyle = 'rgba(255,255,255,0.62)'; c.beginPath(); c.ellipse(cx - 10, cy - 6, 11, 3.6, -0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(cx + 9, cy - 3, 4, 2.4, 0.2, 0, TAU); c.fill();
      for (const [dx, len] of drops) { c.beginPath(); c.ellipse(cx + dx - P.dropR * 0.3, cy + len - 2, Math.max(1.5, P.dropR * 0.36), Math.max(2.4, P.dropR * 0.62), 0.3, 0, TAU); c.fill(); }
    }
  };
}
function thumbSprinkle(type) {
  return (c, s) => {
    if (type === 'none') { c.strokeStyle = '#f0a6c8'; c.lineWidth = 3.5; c.setLineDash([6, 5]); c.beginPath(); c.arc(s / 2, s / 2, 23, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#f0a6c8'; c.font = '900 24px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('–', s / 2, s / 2 - 1); return; }
    const pts = [[22, 24], [48, 22], [36, 38], [18, 46], [54, 44], [30, 56], [46, 58], [58, 34], [14, 34]];
    pts.forEach(([x, y], i) => drawSprinkleItem(c, type, x, y, i * 0.9, i, 1.2));
  };
}
function thumbTopper(id) {
  return (c, s) => {
    if (id === 'candles') { drawCandle(c, 20, 62, '#ff5fa2', 40, 9); drawCandle(c, 36, 62, '#ffd84d', 46, 9); drawCandle(c, 52, 62, '#8fd3ff', 40, 9); return; }
    const map = { strawberry: 0.95, cherry: 0.9, macaron: 1.0, star: 0.88, flower: 0.85, marshmallow: 0.92, butterfly: 1.0, crystal: 0.95, beads: 1.0, apple: 1.0, balloon: 0.6, rainbow: 0.55, sparkle: 0.95 };
    drawTopperItem(c, id, s / 2, s - 9, map[id] || 0.9, 0);
  };
}
const KIND_THUMB = { cake: 0.28, pie: 0.2, cupcakes: 0.122, eclair: 0.3, bun: 0.31, donut: 0.24 };
function thumbKind(kind) {
  return (c, s) => {
    c.save(); c.translate(s / 2, s - 8); const k = KIND_THUMB[kind] * (s / 96); c.scale(k, k);
    flames = [];
    renderDessert(c, defaultState(kind));
    c.restore();
  };
}

// ---------- chips & grids
function makeChip(label, active, drawFn, onClick) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (active ? ' active' : '');
  const cv = document.createElement('canvas'); cv.className = 'chip-thumb'; renderThumb(cv, drawFn);
  b.appendChild(cv); const s = document.createElement('span'); s.textContent = label; b.appendChild(s);
  b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
  return b;
}
function addSection(title) {
  const h = document.createElement('div'); h.className = 'sec-title'; h.textContent = title; gridEl.appendChild(h);
  const row = document.createElement('div'); row.className = 'chip-row'; gridEl.appendChild(row); return row;
}
const TAB_ICONS = {
  base: '<svg viewBox="0 0 24 24"><path d="M4 19V9l8-5 8 5v10z" fill="#ffd0e4" stroke="#e0568f" stroke-width="2" stroke-linejoin="round"/><path d="M4 11h16M12 9v10" stroke="#e0568f" stroke-width="2"/></svg>',
  glaze: '<svg viewBox="0 0 24 24"><path d="M5 8c4-4 10-4 14 0v4c0 2-2 2-2 4s-2 2-2 1-2-1-2 1-2 1-2-1-2-2-2-2-2 0-2-2z" fill="#ffd0e4" stroke="#e0568f" stroke-width="2" stroke-linejoin="round"/></svg>',
  sprinkle: '<svg viewBox="0 0 24 24"><circle cx="7" cy="8" r="2" fill="#ff5fa2"/><circle cx="14" cy="6" r="2" fill="#ffd84d"/><circle cx="18" cy="12" r="2" fill="#8fd3ff"/><circle cx="9" cy="15" r="2" fill="#8fe3c0"/><circle cx="15" cy="18" r="2" fill="#b79bff"/></svg>',
  toppers: '<svg viewBox="0 0 24 24"><circle cx="12" cy="15" r="6" fill="#ff5fa2" stroke="#c42448" stroke-width="2"/><path d="M12 9c1-4 4-6 8-6-1 4-4 6-8 6" fill="#6bd583" stroke="#2f9450" stroke-width="2" stroke-linejoin="round"/></svg>',
};
const GLAZE_NOTES = {
  glaze: 'Глазурь гладкая и блестящая, с тонкими потёками.',
  choc: 'Шоколад густой и матовый, с шоколадной стружкой.',
  caramel: 'Карамель янтарная и тягучая, с длинными потёками.',
  cream: 'Крем как безе: матовые капельки с острым носиком по краю.',
  whip: 'Сливки — пышные облачка с завитком и глянцем, не текут.',
  fondant: 'Помадка ложится ровно по краям и не течёт.',
  none: 'Без поливки.',
};
function buildGrid() {
  tabsEl.innerHTML = '';
  const tabDefs = [
    { id: 'base', label: state.kind === 'cake' ? 'Коржи' : state.kind === 'pie' ? 'Начинка' : 'Тесто' },
    { id: 'glaze', label: 'Поливка' }, { id: 'sprinkle', label: 'Посыпка' }, { id: 'toppers', label: 'Украшения' },
  ];
  for (const td of tabDefs) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tab' + (activeTab === td.id ? ' active' : '');
    b.innerHTML = TAB_ICONS[td.id] + '<span>' + td.label + '</span>';
    b.addEventListener('click', () => { activeTab = td.id; sfx.tap(); buildGrid(); });
    tabsEl.appendChild(b);
  }
  gridEl.innerHTML = '';
  if (activeTab === 'base') {
    if (state.kind === 'cake') {
      const r1 = addSection('Форма');
      SHAPES.forEach((sh) => r1.appendChild(makeChip(sh.label, state.shape === sh.id, thumbShape(sh.id), () => { state.shape = sh.id; onChange('select'); })));
      const r2 = addSection('Ярусы');
      [1, 2, 3].forEach((n) => r2.appendChild(makeChip(n === 1 ? 'Один' : n === 2 ? 'Два' : 'Три', state.layers === n, thumbLayers(n), () => { state.layers = n; onChange('select'); })));
    }
    const r3 = addSection(state.kind === 'pie' ? 'Начинка' : state.kind === 'donut' ? 'Вкус теста' : 'Вкус');
    FLAVORS.forEach((f) => r3.appendChild(makeChip(f.label, state.flavor === f.id, thumbFlavor(f), () => { state.flavor = f.id; onChange('select'); })));
  } else if (activeTab === 'glaze') {
    const r1 = addSection('Поливка');
    GLAZE_TYPES.forEach((gt) => r1.appendChild(makeChip(gt.label, state.glazeType === gt.id, thumbGlaze(gt.id), () => {
      state.glazeType = gt.id;
      const pal = paletteFor(gt.id);
      if (pal.indexOf(state.glazeColor) < 0) state.glazeColor = pal[0];
      onChange('select');
    })));
    const note = document.createElement('div'); note.className = 'note'; note.textContent = GLAZE_NOTES[state.glazeType] || '';
    if (state.glazeType !== 'none') {
      const r2 = addSection(state.glazeType === 'choc' ? 'Какой шоколад' : state.glazeType === 'caramel' ? 'Оттенок карамели' : state.glazeType === 'cream' ? 'Цвет крема' : state.glazeType === 'whip' ? 'Цвет сливок' : state.glazeType === 'fondant' ? 'Цвет помадки' : 'Цвет поливки');
      const sw = document.createElement('div'); sw.className = 'swatch-row';
      paletteFor(state.glazeType).forEach((col) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch' + (state.glazeColor === col ? ' active' : ''); b.style.background = col; b.setAttribute('aria-label', 'Цвет');
        b.addEventListener('click', (e) => { e.stopPropagation(); state.glazeColor = col; onChange('pop'); });
        sw.appendChild(b);
      });
      gridEl.appendChild(sw);
    }
    gridEl.appendChild(note);
  } else if (activeTab === 'sprinkle') {
    const r1 = addSection('Посыпка');
    SPRINKLES.forEach((sp) => r1.appendChild(makeChip(sp.label, state.sprinkle === sp.id, thumbSprinkle(sp.id), () => { state.sprinkle = sp.id; onChange('select'); })));
    const note = document.createElement('div'); note.className = 'note'; note.textContent = state.kind === 'cupcakes' ? 'Посыпка ложится на каждый кекс.' : state.kind === 'donut' ? 'Посыпка ложится на кольцо пончика.' : 'Посыпка рассыпается по всей поверхности.'; gridEl.appendChild(note);
  } else {
    const r1 = addSection('Украшения (можно несколько)');
    TOPPERS.forEach((t) => r1.appendChild(makeChip(t.label, !!state.toppers[t.id], thumbTopper(t.id), () => {
      state.toppers[t.id] = !state.toppers[t.id]; if (!state.toppers[t.id]) delete state.toppers[t.id];
      onChange(state.toppers[t.id] ? 'pop' : 'tap');
    })));
    const note = document.createElement('div'); note.className = 'note'; note.textContent = (state.kind === 'cupcakes' ? 'На каждый кекс — по одному украшению. ' : state.kind === 'donut' ? 'Украшения расставляются по кольцу пончика. ' : 'Украшения расставляются по всему десерту. ') + 'Для пони есть свои: бабочки, кристаллики, бусинки, яблочки, шарики, радуга и искорка.'; gridEl.appendChild(note);
  }
}
function buildKindGrid() {
  const kg = $('kindGrid'); kg.innerHTML = '';
  KINDS.forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kind-card';
    const cv = document.createElement('canvas'); cv.className = 'kind-thumb'; renderThumb(cv, thumbKind(k.id), 96);
    const s = document.createElement('span'); s.textContent = k.label;
    b.appendChild(cv); b.appendChild(s);
    b.addEventListener('click', () => { ac(); startMix(k.id); });
    kg.appendChild(b);
  });
}

// ---------- dessert cache & speech bubble
const dessertCanvas = document.createElement('canvas');
dessertCanvas.width = W * Q; dessertCanvas.height = H * Q;
let dessertDirty = true;
function rebuildDessert() {
  const dc = dessertCanvas.getContext('2d');
  dc.setTransform(1, 0, 0, 1, 0, 0); dc.clearRect(0, 0, W * Q, H * Q);
  dc.setTransform(Q, 0, 0, Q, 0, 0);
  flames = [];
  drawPlate(dc, ORIGIN.x, ORIGIN.y + 10);
  dc.save(); dc.translate(ORIGIN.x, ORIGIN.y);
  renderDessert(dc, state);
  dc.restore();
  dessertDirty = false;
}
const PINKIE_PHRASES = [
  'Ура! Как вкусно!', 'Вау, угощение!', 'Ого, как аппетитно!', 'Объедение!', 'Вот это красота!',
  'Ням-ням, вкуснятина!', 'Пальчики оближешь!', 'Сказочно вкусно!', 'Ух ты, шедевр!', 'Как красиво и вкусно!',
  'Пинки Пай в восторге!', 'Ах, какая вкуснятина!', 'Ммм… как ароматно!', 'Ты настоящий кондитер!', 'Так и хочется съесть!',
  'Просто чудо!', 'Ох, какая прелесть!', 'Угощение что надо!',
];
let pinkiePhrase = PINKIE_PHRASES[0];
let pinkieShown = true;
function nextPinkiePhrase() {
  let s = pinkiePhrase;
  while (PINKIE_PHRASES.length > 1 && s === pinkiePhrase) s = pick(PINKIE_PHRASES);
  pinkiePhrase = s;
}
function drawSpeech(t, px, topY) {
  const bh = 72;
  let fs = 31;
  ctx.save();
  ctx.font = '900 ' + fs + 'px "Nunito", system-ui, sans-serif';
  while (fs > 20 && ctx.measureText(pinkiePhrase).width > 318) { fs -= 1; ctx.font = '900 ' + fs + 'px "Nunito", system-ui, sans-serif'; }
  const tw = ctx.measureText(pinkiePhrase).width;
  const bw = clamp(Math.round(tw + 56), 200, 382);
  const bx = clamp(px - bw / 2, view.wx0 + 14, view.wx1 - bw - 14);
  const by = topY - bh - 30 + Math.sin(t * 3) * 3;
  const p = rrp(bx, by, bw, bh, 34);
  ctx.fillStyle = 'rgba(104,32,68,0.14)'; ctx.fill(movedPath(p, 0, 5));
  outlined(ctx, p, '#ffffff', '#ff9ecb', 5);
  const t0 = clamp(px - 34, bx + 16, bx + bw - 60);
  const tail = new Path2D(); tail.moveTo(t0, by + bh - 6); tail.lineTo(t0 + 24, by + bh + 32); tail.lineTo(t0 + 54, by + bh - 6); tail.closePath();
  outlined(ctx, tail, '#ffffff', '#ff9ecb', 5);
  ctx.fillStyle = '#ffffff'; rr(ctx, t0 + 5, by + bh - 15, 45, 14, 3);
  ctx.fillStyle = '#e0568f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(pinkiePhrase, bx + bw / 2, by + bh / 2 + 2);
  ctx.restore();
}

// ---------- layout & loop
let view = { dpr: 1, scale: 1, tx: 0, ty: 0, wx0: 0, wy0: 0, wx1: 1000, wy1: 700 };
let lastT = 0;
let active = false;
let rafId = 0;
function resize() {
  const r = $('stageWrap').getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
  const clean = root.classList.contains('pbk-clean');
  const portrait = r.height >= r.width * 1.1;
  let scale, tx, ty;
  if (clean && portrait) {
    // Чистый экран: десерт крупнее и выше, чтобы над ним не было пустоты.
    scale = Math.min(r.height / H, r.width / 560);
    tx = r.width / 2 - 500 * scale;
    ty = r.height - 880 * scale;
  } else {
    scale = Math.min(r.height / H, r.width / MINW);
    tx = r.width / 2 - 500 * scale;
    ty = r.height - 700 * scale;
  }
  const wx0 = -tx / scale, wx1 = (r.width - tx) / scale;
  const wy0 = -ty / scale, wy1 = (r.height - ty) / scale;
  view = { dpr, scale, tx, ty, wx0, wy0, wx1, wy1 };
  const nx0 = Math.floor(wx0 - 3), ny0 = Math.floor(wy0 - 3), nx1 = Math.ceil(wx1 + 3), ny1 = Math.ceil(wy1 + 3);
  if (!bgRect || Math.abs(bgRect[0] - nx0) > 6 || Math.abs(bgRect[1] - ny0) > 6 || Math.abs(bgRect[2] - nx1) > 6 || Math.abs(bgRect[3] - ny1) > 6) buildBackground(nx0, ny0, nx1, ny1);
}
function pinkieX(s) { return view.wx0 + PK_H * s * PK_RATIO / 2 + 10; }
function frame(ts) {
  if (!active) { rafId = 0; return; }
  const t = ts / 1000; const dt = Math.min(0.05, Math.max(0, t - lastT || 0.016)); lastT = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.tx, view.dpr * view.ty);
  if (bgRect) ctx.drawImage(bgCanvas, bgRect[0], bgRect[1], bgRect[2] - bgRect[0], bgRect[3] - bgRect[1]);
  if (phase === 'choose') {
    drawPlate(ctx, ORIGIN.x, ORIGIN.y + 10);
    drawPinkie(ctx, t, false, pinkieX(0.64), 602, 0.64);
  } else if (phase === 'mix') {
    if (mixG) {
      mixG.kick *= Math.exp(-dt * 3);
      mixG.spoon += dt * (1.2 + mixG.kick * 9 + mixG.progress * 2.2);
      mixG.stir = mixG.spoon * 0.62;
      for (const b of mixG.bubbles) { b.life -= dt; b.y -= b.vy * dt; }
      mixG.bubbles = mixG.bubbles.filter((b) => b.life > 0);
      drawMix(ctx, t);
    }
  } else if (phase === 'bake') {
    if (bake) {
      const p = clamp((t - bake.t0) / bake.dur, 0, 1);
      bakeBar.style.width = (p * 100) + '%';
      drawBake(ctx, t);
      if (p >= 1 && !bake.done) { bake.done = true; finishBake(); }
    }
  } else if (phase === 'decorate' || phase === 'done') {
    if (dessertDirty) rebuildDessert();
    if (phase === 'done') {
      // shift the dessert a little right, so Pinkie stands beside it, not behind it
      ctx.save(); ctx.translate(pinkieShown ? 36 : 0, 0);
      ctx.drawImage(dessertCanvas, 0, 0, W, H);
      drawFlames(t);
      ctx.restore();
      if (pinkieShown) {
        const px = pinkieX(0.58);
        drawPinkie(ctx, t, true, px, 602, 0.58);
        drawSpeech(t, px, 602 - PK_H * 0.58);
      }
    } else {
      ctx.drawImage(dessertCanvas, 0, 0, W, H);
      drawFlames(t);
    }
  }
  drawParticles(dt);
  rafId = requestAnimationFrame(frame);
}

// ---------- events
canvas.addEventListener('pointerdown', (e) => {
  ac();
  if (phase === 'mix') { mixTap(); return; }
  if (phase === 'decorate' || phase === 'done') {
    const r = canvas.getBoundingClientRect();
    const lx = (e.clientX - r.left - view.tx) / view.scale, ly = (e.clientY - r.top - view.ty) / view.scale;
    spawnSparkles(clamp(lx, view.wx0, view.wx1), clamp(ly, view.wy0, view.wy1), 5); sfx.sparkle();
  }
});
// тап, открывший пекарню в игре, «долетает» до оверлея как click — гасим его, чтобы сначала был выбор десерта
['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
  root.addEventListener(ev, (e) => {
    if (performance.now() < openGuard) { e.stopPropagation(); e.preventDefault(); }
  }, true);
});
$('btnMix').addEventListener('click', () => { ac(); mixTap(); });
backBtn.addEventListener('click', () => { ac(); goBack(); });
randomBtn.addEventListener('click', () => {
  ac();
  if (phase === 'choose') { startMix(pick(KINDS).id); return; }
  if (phase === 'decorate') { randomizeState(); sfx.select(); dessertDirty = true; buildGrid(); spawnSparkles(500, 420, 10); }
});
resetBtn.addEventListener('click', () => { if (phase !== 'decorate') return; state = defaultState(state.kind); sfx.tap(); dessertDirty = true; buildGrid(); });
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
finishBtn.addEventListener('click', () => { ac(); finishDish(); });
pinkieBtn.addEventListener('click', () => { ac(); pinkieShown = !pinkieShown; if (pinkieShown) nextPinkiePhrase(); sfx.tap(); updatePinkieBtn(); });
$('btnAgain').addEventListener('click', () => { const kind = state.kind; state = defaultState(kind); pinkieShown = true; updatePinkieBtn(); phase = 'decorate'; sfx.select(); updateUI(); });
$('btnOther').addEventListener('click', () => { phase = 'choose'; sfx.tap(); updateUI(); });
btnShot.addEventListener('click', () => { ac(); sfx.tap(); setCleanShot(true); });
btnShotBack.addEventListener('click', (e) => { e.stopPropagation(); ac(); sfx.tap(); setCleanShot(false); });
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));
document.addEventListener('fullscreenchange', () => setTimeout(resize, 120));
if (window.ResizeObserver) new ResizeObserver(resize).observe($('stageWrap'));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

// ---------- init (embedded mode: the host game opens and closes the bakery)
function goBack() {
  if (phase === 'mix' || phase === 'decorate') { phase = 'choose'; sfx.tap(); updateUI(); return; }
  if (phase !== 'bake') api.close();
}
buildKindGrid();
updateUI();
return {
  back: goBack,
  show() {
    active = true;
    openGuard = performance.now() + 500;
    phase = 'choose'; mixG = null; bake = null; state = null;
    pinkieShown = true; updatePinkieBtn();
    root.classList.remove('pbk-clean');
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
};

};

export class PinkieBakeryGame {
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
    r.id = 'pbk-root';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Пекарня Пинки Пай');
    r.innerHTML = `<style>${PBK_CSS}</style>${PBK_HTML}`;
    document.body.append(r);
    this.root = r;
    // Не пропускаем касания в игру под оверлеем.
    ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'wheel', 'touchstart', 'touchend', 'touchmove', 'contextmenu'].forEach((ev) => {
      r.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    });
    window.addEventListener('keydown', this._key);
    this.api = PBK_INIT(r, { close: () => this.close() });
  }

  open() {
    if (this.opened) return;
    this._build();
    this.opened = true;
    this.root.classList.add('pbk-open');
    this.api.show();
  }

  close() {
    if (!this.opened) return;
    this.opened = false;
    this.api.hide();
    this.root.classList.remove('pbk-open');
    this.onClose?.();
  }
}
