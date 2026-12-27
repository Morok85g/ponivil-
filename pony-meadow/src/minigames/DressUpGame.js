import { DU_SCENE_IMAGES } from './DressUpSceneAssets.js';
import {
  DU_BACKGROUNDS,
  DU_BOTTOMS,
  DU_CATEGORIES,
  DU_PRESETS,
  DU_CATALOG_MAP,
  DU_DRESSES,
  DU_EYES,
  DU_HAIR_COLORS,
  DU_SETS,
  DU_SKINS,
  DU_TOPS,
  DU_UNIFORMS,
  duCreateDefaultOutfit,
} from './DressUpCatalog.js?v=pony-5-80-curlnatural';
import {
  DU_ANIM_KINDS,
  DU_STAGE_H,
  DU_STAGE_W,
  duGetIconSvg,
  duRenderItemThumb,
  duRenderScene,
} from './DressUpRenderer.js?v=pony-5-80-curlnatural';

const DU_STORAGE_KEY = 'pony_meadow_dressup_v1';
const DU_ANIM_DUR = Object.freeze({ wave:1.65,dance:2.2,jump:1.15,twirl:1.6,kiss:1.5,magic:1.85,groove:2.8,stomp:2.1,hop:2.0,spin:2.6,sparkleStep:2.35,moonHop:2.15,jellyWiggle:2.55 });

function duPickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function duSetDotBg(setObj) {
  if (!setObj) return '#ccc';
  if (setObj.rainbow === true) return 'conic-gradient(#ff4b6e,#ffe047,#4cd964,#38bdf8,#9b5de5,#ff4b6e)';
  if (setObj.rainbow === 'sky') return 'linear-gradient(135deg,#38bdf8 58%,#7dd3fc 58%,#7dd3fc 76%,#ffe047 76%)';
  if (setObj.rainbow === 'pastel') return 'conic-gradient(#ffa6d6,#fdffb6,#b5f7c8,#a0e7ff,#d6b8ff,#ffa6d6)';
  if (setObj.rainbow === 'galaxy') return 'linear-gradient(135deg,#312e81,#c026d3,#22d3ee)';
  if (setObj.rainbow === 'celestia') return 'linear-gradient(135deg,#f4c430 40%,#ff99cc 70%,#72efdd 100%)';
  return setObj.color;
}

/**
 * Контроллер мини-игры «Одевалка куколки» в бутике «Карусель» Рарити.
 * Без текста, цвет волос прямо в меню причёсок, 6 живых анимаций по клику,
 * полноэкранный фото-режим для скриншота, портрет и ландшафт.
 */
export class DressUpGame {
  constructor({ sound, onClose, onOutfitChange } = {}) {
    this.sound = sound || null;
    this.onClose = onClose || null;
    this.onOutfitChange = onOutfitChange || null;
    this.isOpen = false;
    this.isShowcase = false;
    this.activeTab = 'dress';
    this.selectedUniformId = null;
    this.outfit = this._loadOutfit();
    this.thumbCache = new Map();
    this.celebratedSet = null;
    this._animIdx = 0;

    this.state = { elapsed: 0, pop: 0, happyTimer: 0, anim: null, sparkles: [], hideDoll:false };
    this._viewW = DU_STAGE_W;
    this._viewH = DU_STAGE_H;
    this._rafId = 0;
    this._lastTs = 0;
    this._root = null;
    this._canvas = null;
    this._ctx = null;
    this._tabsEl = null;
    this._hairBarEl = null;
    this._gridEl = null;
    this._showcaseFadeTimer = 0;
    this._onKeyDown = (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        if (this.isShowcase) this.setShowcase(false);
        else this.close();
      }
    };
    this._onResize = () => this._syncCanvasSize();
  }

  _validId(cat, id) {
    if (!id) return null;
    const list=cat==='top'?DU_TOPS:DU_CATALOG_MAP[cat];
    return list && list.some((x) => x.id === id) ? id : null;
  }

  _loadOutfit() {
    const base = duCreateDefaultOutfit();
    try {
      const raw = localStorage.getItem(DU_STORAGE_KEY);
      if (!raw) return base;
      const p = JSON.parse(raw);
      const acc = p.accessory || {};
      const out = {
        bg: DU_BACKGROUNDS.some((b) => b.id === p.bg) ? p.bg : base.bg,
        skin: DU_SKINS.some((s) => s.id === p.skin) ? p.skin : base.skin,
        eye: DU_EYES.includes(p.eye) ? p.eye : base.eye,
        hairColor: DU_HAIR_COLORS.some((h) => h.id === p.hairColor) ? p.hairColor : base.hairColor,
        hair: this._validId('hair', p.hair) || base.hair,
        dress: this._validId('dress', p.dress),
        top: this._validId('top', p.top),
        bottom: this._validId('bottom', p.bottom),
        shoes: this._validId('shoes', p.shoes),
        hat: this._validId('hat', p.hat),
        bag: this._validId('bag', p.bag),
        necklace: this._validId('necklace', p.necklace),
        earrings: this._validId('earrings', p.earrings),
        bracelet: this._validId('bracelet', p.bracelet),
        watch: this._validId('watch', p.watch),
        accessory: {
          glasses: this._validId('accessory', acc.glasses),
          back: this._validId('accessory', acc.back),
          hand: this._validId('accessory', acc.hand),
          neck: this._validId('accessory', acc.neck),
          socks: this._validId('accessory', acc.socks),
        },
      };
      if (!out.dress && !out.top && !out.bottom) {
        out.dress = base.dress;
        out.shoes = out.shoes || base.shoes;
      }
      return out;
    } catch (_) {
      return base;
    }
  }

  _saveOutfit() {
    try {
      localStorage.setItem(DU_STORAGE_KEY, JSON.stringify(this.outfit));
    } catch (_) { /* игнорируем режим приватного просмотра */ }
    if (this.onOutfitChange) this.onOutfitChange(this.getMannequinColors());
  }

  getMannequinColors() {
    const dr = this.outfit.dress ? DU_DRESSES.find((x) => x.id === this.outfit.dress) : null;
    if (dr) return { primary: dr.c1, secondary: dr.c2, accent: dr.c3 || '#ffe066' };
    const tp = this.outfit.top ? DU_TOPS.find((x) => x.id === this.outfit.top) : null;
    const bt = this.outfit.bottom ? DU_BOTTOMS.find((x) => x.id === this.outfit.bottom) : null;
    if (tp || bt) {
      return {
        primary: (tp && tp.c1) || (bt && bt.c1) || '#3b82f6',
        secondary: (bt && bt.c1) || (tp && tp.c2) || '#ffffff',
        accent: (tp && tp.c3) || '#ffe066',
      };
    }
    return { primary: '#e6b8ff', secondary: '#ffffff', accent: '#ffe066' };
  }

  _buildDom() {
    if (this._root) return;
    const root = document.createElement('div');
    root.id = 'dressup-overlay';
    root.className = 'du-overlay';
    root.innerHTML = `
      <div class="du-stage">
        <div class="du-top-bar">
          <button type="button" class="du-btn du-btn-exit" data-act="close">${duGetIconSvg('back')}</button>
          <div class="du-top-actions">
            <button type="button" class="du-btn du-btn-photo" data-act="showcase">${duGetIconSvg('photo')}</button>
            <button type="button" class="du-btn" data-act="random">${duGetIconSvg('dice')}</button>
            <button type="button" class="du-btn" data-act="pose">${duGetIconSvg('sparkle')}</button>
            <button type="button" class="du-btn" data-act="toggle-doll" title="Скрыть куколку">${duGetIconSvg('eye')}</button>
            <button type="button" class="du-btn" data-act="bg">${duGetIconSvg('bg')}</button>
            <button type="button" class="du-btn" data-act="reset">${duGetIconSvg('reset')}</button>
          </div>
        </div>
        <button type="button" class="du-showcase-exit" data-act="exit-showcase">${duGetIconSvg('shrink')}</button>
        <div class="du-canvas-wrap">
          <canvas class="du-canvas"></canvas>
        </div>
      </div>
      <div class="du-wardrobe">
        <div class="du-tabs" role="tablist"></div>
        <div class="du-hair-bar"></div>
        <div class="du-grid"></div>
      </div>
    `;

    for (const ev of ['pointerdown', 'touchstart', 'wheel']) {
      root.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    }

    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._handleAction(btn.dataset.act);
      });
    });

    this._canvas = root.querySelector('.du-canvas');
    this._ctx = this._canvas.getContext('2d');
    this._canvas.addEventListener('click', (e) => this._onCanvasClick(e));

    this._tabsEl = root.querySelector('.du-tabs');
    this._hairBarEl = root.querySelector('.du-hair-bar');
    this._gridEl = root.querySelector('.du-grid');

    for (const cat of DU_CATEGORIES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'du-tab';
      b.dataset.tab = cat.id;
      b.style.setProperty('--tab-accent', cat.color || '#9b5de5');
      b.title = cat.label || cat.id;
      b.setAttribute('aria-label',cat.label || cat.id);
      b.innerHTML = `${duGetIconSvg(cat.id === 'presets' ? 'sparkle' : cat.id === 'scenery' ? 'bg' : cat.id)}<span class="du-tab-label">${cat.label || cat.id}</span>`;
      b.addEventListener('click', () => this.selectTab(cat.id));
      this._tabsEl.appendChild(b);
    }

    // Постоянная полоска цветов волос над причёсками (38 цветов, включая радугу и пони!).
    for (const hc of DU_HAIR_COLORS) {
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'du-swatch du-swatch-sm';
      s.dataset.hc = hc.id;
      s.style.background = hc.swatch || hc.fill;
      s.title = hc.name ? 'Цвет волос: ' + hc.name : 'Цвет волос';
      s.setAttribute('aria-label', hc.name ? 'Цвет волос: ' + hc.name : 'Цвет волос');
      s.addEventListener('click', () => this.setHairColor(hc.id));
      this._hairBarEl.appendChild(s);
    }

    document.body.appendChild(root);
    this._root = root;
  }

  _onCanvasClick(e) {
    if (this.isShowcase) {
      // В фото-режиме тап по самой куколке (по центру) запускает анимацию,
      // а тап по пустому фону по бокам мягко возвращает меню!
      const rect = this._canvas.getBoundingClientRect();
      const scale = Math.min(rect.width / DU_STAGE_W, rect.height / DU_STAGE_H);
      const dollHalfW = 105 * scale;
      const dx = Math.abs(e.clientX - (rect.left + rect.width * 0.5));
      if (dx <= dollHalfW) this.playAnim();
      else this.setShowcase(false);
      return;
    }
    this.playAnim();
  }

  _syncCanvasSize() {
    if (!this._canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.isShowcase) {
      this._viewW = Math.max(320, window.innerWidth);
      this._viewH = Math.max(320, window.innerHeight);
    } else {
      this._viewW = DU_STAGE_W;
      this._viewH = DU_STAGE_H;
    }
    const w = Math.round(this._viewW * dpr);
    const h = Math.round(this._viewH * dpr);
    if (this._canvas.width !== w || this._canvas.height !== h) {
      this._canvas.width = w;
      this._canvas.height = h;
    }
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setShowcase(on) {
    this.isShowcase = !!on;
    if (!this._root) return;
    this._root.classList.toggle('is-showcase', this.isShowcase);
    this._root.classList.remove('is-showcase-dim');
    if (this._showcaseFadeTimer) clearTimeout(this._showcaseFadeTimer);
    this._syncCanvasSize();
    if (this.isShowcase) {
      this.state.happyTimer = 2.0;
      this._spawnSparkles(180, 240, 20, true, ['star', 'diamond']);
      if (this.sound && this.sound.playCrystal) this.sound.playCrystal();
      this._showcaseFadeTimer = setTimeout(() => {
        if (this.isShowcase && this._root) this._root.classList.add('is-showcase-dim');
      }, 1800);
    } else if (this.sound && this.sound.playTap) {
      this.sound.playTap();
    }
    // Сразу отрисовываем кадр без задержки.
    if (this._ctx) duRenderScene(this._ctx, this.outfit, this.state, this._viewW, this._viewH);
  }

  open() {
    if (this.isOpen) return;
    this._buildDom();
    this.isOpen = true;
    this.isShowcase = false;
    this._root.classList.remove('is-showcase', 'is-showcase-dim');
    this._root.classList.add('is-open');
    this._syncCanvasSize();
    this.celebratedSet = this._findMatchedSet();
    this._syncHairBar();
    this.selectTab(this.activeTab, true);
    this.playAnim('wave', true);
    // Первый тап после открытия сразу запускает полноценный танец со сгибом локтей и коленей.
    this._animIdx = 1;
    if (this.sound && this.sound.playMagic) this.sound.playMagic();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('resize', this._onResize);
    this._lastTs = performance.now();
    this._loop(this._lastTs);
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.isShowcase = false;
    if (this._showcaseFadeTimer) clearTimeout(this._showcaseFadeTimer);
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = 0;
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('resize', this._onResize);
    if (this._root) this._root.classList.remove('is-open', 'is-showcase', 'is-showcase-dim');
    if (this.sound && this.sound.playTap) this.sound.playTap();
    this._saveOutfit();
    if (this.onClose) this.onClose();
  }

  _loop(ts) {
    if (!this.isOpen) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;
    const st = this.state;
    st.elapsed += dt;
    if (st.pop > 0) st.pop = Math.max(0, st.pop - dt * 2.8);
    if (st.happyTimer > 0) st.happyTimer = Math.max(0, st.happyTimer - dt);
    if (st.anim) {
      st.anim.t += dt;
      if (st.anim.t >= st.anim.dur) st.anim = null;
    }
    for (let i = st.sparkles.length - 1; i >= 0; i--) {
      const sp = st.sparkles[i];
      sp.life += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += (sp.gravity ?? 38) * dt;
      if (sp.life >= sp.dur) st.sparkles.splice(i, 1);
    }
    duRenderScene(this._ctx, this.outfit, st, this._viewW, this._viewH);
    this._rafId = requestAnimationFrame((t) => this._loop(t));
  }

  /** Запускает следующую (или указанную) из 6 живых анимаций куколки! */
  playAnim(forcedKind = null, silent = false) {
    const kind = forcedKind || DU_ANIM_KINDS[this._animIdx++ % DU_ANIM_KINDS.length];
    this.state.anim = { kind, t: 0, dur: DU_ANIM_DUR[kind] || 1.6 };
    this.state.happyTimer = (DU_ANIM_DUR[kind] || 1.6) + 0.2;

    if (kind === 'wave') {
      this._spawnSparkles(118, 168, 16, false, ['star', 'heart']);
      if (!silent && this.sound) (this.sound.playGiggle ? this.sound.playGiggle(1.18) : this.sound.playPop && this.sound.playPop());
    } else if (kind === 'dance') {
      this._spawnSparkles(180, 220, 20, true, ['note', 'star']);
      if (!silent && this.sound && this.sound.playMagic) this.sound.playMagic();
    } else if (kind === 'jump') {
      this._spawnSparkles(180, 260, 24, true, ['star', 'diamond']);
      if (!silent && this.sound) (this.sound.playBounce ? this.sound.playBounce(1.15) : this.sound.playSelect && this.sound.playSelect());
    } else if (kind === 'twirl') {
      this._spawnSparkles(180, 250, 22, true, ['diamond', 'star']);
      if (!silent && this.sound && this.sound.playCrystal) this.sound.playCrystal();
    } else if (kind === 'kiss') {
      for (let i = 0; i < 6; i++) {
        this.state.sparkles.push({
          x: 170 - i * 4, y: 174, vx: -55 - Math.random() * 55, vy: -75 - Math.random() * 45,
          gravity: -18, size: 8 + Math.random() * 5, color: i % 2 ? '#ff4d9e' : '#ff85ba',
          kind: 'heart', rot: -0.2, life: 0, dur: 1.05 + i * 0.12,
        });
      }
      if (!silent && this.sound && this.sound.playMakeup) this.sound.playMakeup();
    } else {
      this._spawnSparkles(180, 250, 30, true, ['star', 'diamond', 'heart']);
      if (!silent && this.sound && this.sound.playMagic) this.sound.playMagic();
    }
  }

  _spawnSparkles(cx, cy, count, big = false, kinds = ['star', 'heart', 'diamond']) {
    const colors = ['#ffe047', '#ff5ca8', '#38bdf8', '#c084fc', '#4cd964', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (big ? 85 : 42) + Math.random() * (big ? 145 : 90);
      this.state.sparkles.push({
        x: cx + (Math.random() - 0.5) * (big ? 120 : 60),
        y: cy + (Math.random() - 0.5) * (big ? 170 : 85),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (big ? 80 : 32),
        size: (big ? 7 : 5) + Math.random() * 5.5,
        color: duPickRandom(colors),
        kind: duPickRandom(kinds),
        rot: Math.random() * Math.PI,
        life: 0,
        dur: 0.65 + Math.random() * 0.55,
      });
    }
  }

  _handleAction(act) {
    if (act === 'close') { this.close(); return; }
    if (act === 'showcase') { this.setShowcase(true); return; }
    if (act === 'exit-showcase') { this.setShowcase(false); return; }
    if (act === 'pose') { this.playAnim(); return; }
    if (act === 'toggle-doll') {
      this.state.hideDoll=!this.state.hideDoll;
      const b=this._root?.querySelector('[data-act="toggle-doll"]');
      if(b){b.title=this.state.hideDoll?'Показать куколку':'Скрыть куколку';b.setAttribute('aria-pressed',String(this.state.hideDoll));b.innerHTML=duGetIconSvg(this.state.hideDoll?'eyeoff':'eye');}
      return;
    }
    if (act === 'bg') {
      this.selectTab('scenery');
      return;
    }
    if (act === 'reset') {
      this.selectedUniformId=null;
      this.outfit = {
        ...duCreateDefaultOutfit(),
        skin: this.outfit.skin, eye: this.outfit.eye, hairColor: this.outfit.hairColor,
        hair: this.outfit.hair, bg: this.outfit.bg, dress: null, shoes: null,
      };
      this.celebratedSet = null;
      this.state.pop = 0.7;
      if (this.sound && this.sound.playTap) this.sound.playTap();
      this._saveOutfit();
      this._renderGrid();
      return;
    }
    if (act === 'random') this._randomizeOutfit();
  }

  _randomizeOutfit() {
    const useSet = Math.random() < 0.55;
    const setKey = duPickRandom(Object.keys(DU_SETS));
    const pickCat = (cat, chance = 1) => {
      if (Math.random() > chance) return null;
      const list = (DU_CATALOG_MAP[cat] || []).filter((x) => !x.hidden);
      if (!list.length) return null;
      if (useSet) {
        const matched = list.filter((x) => x.set === setKey);
        if (matched.length) return duPickRandom(matched).id;
      }
      return duPickRandom(list).id;
    };
    const useDress = Math.random() < 0.55;
    this.outfit.hair = duPickRandom(DU_CATALOG_MAP.hair.filter((x) => !x.hidden)).id;
    if (useSet) {
      const charMap = { twilight:['hc_tw','hair_twilight','sk_tw','#9333ea'], pinkie:['hc_pk','hair_pinkie','sk_pk','#ec4899'], rainbow:['hc_rb','hair_dash','sk_rd','#0ea5e9'], dash_sky:['hc_rb','hair_dash','sk_rd','#0ea5e9'], flutter:['hc_fl','hair_flutter','sk_fl','#14b8a6'], rarity:['hc_ra','hair_rarity','sk_ra','#6366f1'], applejack:['hc_aj','hair_applejack','sk_aj','#16a34a'], celestia:['hc_cel','hair_celestia','sk_ra','#f59e0b'], luna:['hc_lun','hair_luna','sk_ln','#1e293b'], cadance:['hc_cad','hair_cadance','sk_pk','#ec4899'], sunset:['hc_sun','hair_sunset','sk_sun','#ea580c'], trixie:['hc_tx','hair_trixie','sk_tx','#0ea5e9'], starlight:['hc_st','hair_starlight','sk_st','#a855f7'], vinyl:['hc_vn','hair_vinyl','sk_ra','#06b6d4'], derpy:['hc_dp','hair_derpy','sk_dp','#f59e0b'], sweetie:['hc_sw','hair_sweetie','sk_ra','#f43f8e'], scootaloo:['hc_sc','hair_scootaloo','sk_sc','#ea580c'], applebloom:['hc_ab','hair_applebloom','sk_ab','#eab308'], lyra:['hc_ly','hair_lyra','sk_ly','#14b8a6'], octavia:['hc_oc','hair_octavia','sk_oc','#334155'], galaxy:['hc_gal','hair_wolf',null,'#a855f7'], flurry:['hc_fh','hair_cadance','sk_fh','#f43f8e'] };
      const cm = charMap[setKey]; if (cm) { this.outfit.hairColor=cm[0]; if(DU_CATALOG_MAP.hair.some(x=>x.id===cm[1])) this.outfit.hair=cm[1]; if(cm[2]&&DU_SKINS.some(x=>x.id===cm[2])) this.outfit.skin=cm[2]; if(cm[3]) this.outfit.eye=cm[3]; }
    }
    this.outfit.dress = useDress ? pickCat('dress', 1) : null;
    this.outfit.top = useDress ? null : pickCat('top', 1);
    this.outfit.bottom = useDress ? null : pickCat('bottom', 1);
    this.outfit.shoes = pickCat('shoes', 1);
    const otherBackgrounds = DU_BACKGROUNDS.filter((bg) => bg.id !== this.outfit.bg);
    this.outfit.bg = duPickRandom(otherBackgrounds.length ? otherBackgrounds : DU_BACKGROUNDS).id;
    this.outfit.hat = pickCat('hat', 0.85);
    this.outfit.bag = pickCat('bag', 0.8);
    this.outfit.necklace = pickCat('necklace', 0.75);
    this.outfit.earrings = pickCat('earrings', 0.7);
    this.outfit.bracelet = pickCat('bracelet', 0.6);
    this.outfit.watch = pickCat('watch', 0.45);
    this.outfit.accessory = { glasses: null, back: null, hand: null, neck: null, socks: null };
    for (const slot of ['glasses', 'back', 'hand', 'socks']) {
      if (Math.random() < 0.35) {
        const pool = DU_CATALOG_MAP.accessory.filter((x) => x.slot === slot && !x.hidden);
        const matched = useSet ? pool.filter((x) => x.set === setKey) : [];
        const src = matched.length ? matched : pool;
        if (src.length) this.outfit.accessory[slot] = duPickRandom(src).id;
      }
    }
    this._syncHairBar();
    this.playAnim('magic');
    this._checkSetCelebration();
    this._saveOutfit();
    this._renderGrid();
  }

  _syncHairBar() {
    if (!this._hairBarEl) return;
    this._hairBarEl.querySelectorAll('[data-hc]').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.hc === this.outfit.hairColor);
    });
    if (this._gridEl) this._gridEl.querySelectorAll('[data-hc-quick]').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.hcQuick === this.outfit.hairColor);
    });
  }

  setHairColor(hcId) {
    this.outfit.hairColor = hcId;
    this._syncHairBar();
    this.state.pop = 0.65;
    this._spawnSparkles(180, 145, 10, false, ['star', 'diamond']);
    if (this.sound && this.sound.playMakeup) this.sound.playMakeup();
    this._saveOutfit();
    if (this.activeTab === 'hair') {
      // Мягко перекрашиваем уже отрендеренные превью причёсок без сброса скролла!
      if (this.thumbCache.size > 1600) {
        for (const k of this.thumbCache.keys()) if (k.startsWith('hair:')) this.thumbCache.delete(k);
      }
      this._gridEl.querySelectorAll('.du-card[data-id]').forEach((card) => {
        const it = DU_CATALOG_MAP.hair.find((x) => x.id === card.dataset.id);
        const img = card.querySelector('img');
        if (it && img) img.src = this._getThumb('hair', it);
      });
    } else if (this.activeTab === 'body') {
      this._renderGrid();
    }
  }

  selectTab(tabId, silent = false) {
    this.activeTab = tabId;
    if (!silent && this.sound && this.sound.playTap) this.sound.playTap();
    this._tabsEl.querySelectorAll('.du-tab').forEach((b) => {
      const active=b.dataset.tab===tabId;b.classList.toggle('is-active',active);
      if(active) b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
    });
    if (this._hairBarEl) {
      this._hairBarEl.classList.toggle('is-visible', tabId === 'hair');
      if (tabId === 'hair') this._syncHairBar();
    }
    this._renderGrid();
    this._gridEl.scrollTop = 0;
  }

  _getThumb(cat, item) {
    const key = cat === 'hair' ? `${cat}:${item.id}:${this.outfit.hairColor}` : `${cat}:${item.id}`;
    if (!this.thumbCache.has(key)) {
      if (this.thumbCache.size >= 1024) {
        const oldest = this.thumbCache.keys().next().value;
        if (oldest !== undefined) this.thumbCache.delete(oldest);
      }
      this.thumbCache.set(key, duRenderItemThumb(cat, item, this.outfit.hairColor));
    }
    return this.thumbCache.get(key);
  }

  _renderGrid() {
    const grid = this._gridEl;
    grid.innerHTML = '';
    grid.classList.toggle('is-palette', this.activeTab === 'body');

    if (this.activeTab === 'body') {
      const addRow = (iconName, items, currentVal, getCol, onPick) => {
        const wrap = document.createElement('div');
        wrap.className = 'du-swatch-row';
        const ic = document.createElement('span');
        ic.className = 'du-row-icon';
        ic.innerHTML = duGetIconSvg(iconName);
        wrap.appendChild(ic);
        for (const it of items) {
          const val = typeof it === 'string' ? it : it.id;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'du-swatch' + (currentVal === val ? ' is-selected' : '');
          b.style.background = getCol(it);
          b.addEventListener('click', () => onPick(val));
          wrap.appendChild(b);
        }
        grid.appendChild(wrap);
      };
      addRow('body', DU_SKINS, this.outfit.skin, (s) => s.fill, (v) => {
        this.outfit.skin = v; this.state.pop = 0.6; this._spawnSparkles(180, 160, 8, false);
        if (this.sound && this.sound.playMakeup) this.sound.playMakeup();
        this._saveOutfit(); this._renderGrid();
      });
      addRow('eye', DU_EYES, this.outfit.eye, (c) => c, (v) => {
        this.outfit.eye = v; this.state.pop = 0.6; this._spawnSparkles(180, 150, 8, false);
        if (this.sound && this.sound.playMakeup) this.sound.playMakeup();
        this._saveOutfit(); this._renderGrid();
      });
      addRow('hair', DU_HAIR_COLORS, this.outfit.hairColor, (h) => h.swatch || h.fill, (v) => this.setHairColor(v));
      return;
    }

    const cat = this.activeTab;
    if (cat === 'scenery') {
      const frag=document.createDocumentFragment();
      for(const bg of DU_BACKGROUNDS){const b=document.createElement('button');b.type='button';b.className='du-card du-card-scene'+(this.outfit.bg===bg.id?' is-selected':'');b.dataset.id=bg.id;b.title=bg.name||bg.id;b.setAttribute('aria-label',`Фон: ${bg.name||bg.id}`);b.style.setProperty('--scene',`linear-gradient(160deg,${bg.top},${bg.mid} 56%,${bg.bot})`);if(DU_SCENE_IMAGES[bg.id]){b.classList.add('du-card-scene-art');b.style.backgroundImage=`url("${DU_SCENE_IMAGES[bg.id]}")`;b.style.backgroundSize='cover';b.style.backgroundPosition='center';}b.addEventListener('click',()=>{this.outfit.bg=bg.id;this._saveOutfit();if(this.sound&&this.sound.playTap)this.sound.playTap();this._renderGrid();});frag.appendChild(b);}
      grid.appendChild(frag);return;
    }
    if (cat === 'presets') {
      const frag=document.createDocumentFragment();
      for(const preset of DU_PRESETS){const b=document.createElement('button');b.type='button';b.className='du-card du-card-preset';b.dataset.id=preset.id;b.title=preset.label||preset.id;b.setAttribute('aria-label',`Надеть хэллоуинский костюм: ${preset.label||preset.id}`);b.innerHTML=duGetIconSvg('sparkle');b.style.setProperty('--preset-color',DU_SETS[preset.set]?.color||'#a855f7');b.addEventListener('click',()=>this.applyPreset(preset));frag.appendChild(b);}
      grid.appendChild(frag); return;
    }
    if(cat==='uniforms'){
      const frag=document.createDocumentFragment();
      for(const preset of DU_UNIFORMS){
        const card=document.createElement('button');card.type='button';
        card.className='du-card du-card-uniform'+(this.selectedUniformId===preset.id?' is-selected':'');
        card.dataset.id=preset.id;card.title=preset.label;card.setAttribute('aria-label',`Надеть костюм: ${preset.label}`);
        const emoji=document.createElement('span');emoji.className='du-uniform-emoji';emoji.textContent=preset.emoji;
        const label=document.createElement('span');label.className='du-uniform-label';label.textContent=preset.label;
        card.append(emoji,label);card.style.setProperty('--uniform-color',preset.color);
        card.addEventListener('click',()=>this.applyUniform(preset));frag.appendChild(card);
      }
      grid.appendChild(frag);return;
    }
    if (cat === 'hair') {
      // Быстрый выбор цветов принцесс — они всегда под рукой над причёсками.
      const quick = document.createElement('div');
      quick.className = 'du-princess-hair';
      const qTitle = document.createElement('b'); qTitle.textContent = 'Цвета принцесс:';
      quick.appendChild(qTitle);
      // Кнопки лежат в отдельной полоске: если не влезли, она листается вправо-влево.
      const strip = document.createElement('div');
      strip.className = 'du-princess-strip';
      quick.appendChild(strip);
      [['hc_cel', 'Селестия'], ['hc_lun', 'Луна'], ['hc_cad', 'Каденс']].forEach(([id, label]) => {
        const hc = DU_HAIR_COLORS.find((x) => x.id === id); if (!hc) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'du-princess-btn' + (this.outfit.hairColor === id ? ' is-selected' : '');
        b.dataset.hcQuick = id;
        b.title = 'Цвет волос: ' + label;
        b.setAttribute('aria-label', 'Цвет волос: ' + label);
        const chip = document.createElement('i'); chip.style.background = hc.swatch || hc.fill;
        b.appendChild(chip);
        b.appendChild(document.createTextNode(label));
        b.addEventListener('click', () => this.setHairColor(id));
        strip.appendChild(b);
      });
      grid.appendChild(quick);
    }
    const list = cat==='shoes'
      ? [...DU_CATALOG_MAP.shoes,...DU_CATALOG_MAP.accessory.filter(x=>x.slot==='socks')]
      : cat==='mittens' ? DU_CATALOG_MAP.mittens
      : cat==='accessory' ? DU_CATALOG_MAP.accessory.filter(x=>x.slot!=='socks'&&x.style!=='mittens')
      : DU_CATALOG_MAP[cat] || [];
    if (cat !== 'hair') {
      const isNone = cat === 'accessory'
        ? Object.values(this.outfit.accessory).every((v) => !v)
        : cat === 'jewelry' ? !this.outfit.earrings && !this.outfit.bracelet && !this.outfit.watch
        : cat === 'mittens' ? !DU_CATALOG_MAP.mittens.some(x=>x.id===this.outfit.accessory.hand)
        : cat === 'shoes' ? !this.outfit.shoes && !this.outfit.accessory.socks
        : cat === 'outerwear' ? !this.outfit.top || !DU_CATALOG_MAP.outerwear.some(x => x.id === this.outfit.top)
        : cat === 'uniforms' ? !this.outfit.dress || !DU_CATALOG_MAP.uniforms.some(x => x.id === this.outfit.dress)
        : !this.outfit[cat];
      const rem = document.createElement('button');
      rem.type = 'button';
      rem.className = 'du-card du-card-remove' + (isNone ? ' is-selected' : '');
      rem.innerHTML = duGetIconSvg('remove');
      rem.addEventListener('click', () => this._clearCategory(cat));
      grid.appendChild(rem);
    }

    const frag = document.createDocumentFragment();
    for (const item of list.filter(x => !x.hidden)) {
      const selected = cat === 'accessory' || cat==='mittens' || (cat==='shoes'&&item.slot==='socks')
        ? this.outfit.accessory[item.slot] === item.id
        : cat === 'jewelry' ? this.outfit[item.kind === 'earring' ? 'earrings' : item.kind] === item.id
        : cat === 'outerwear' ? this.outfit.top === item.id
        : cat === 'uniforms' ? this.outfit.dress === item.id
        : this.outfit[cat] === item.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'du-card' + (selected ? ' is-selected' : '');
      card.dataset.id = item.id;
      const img = document.createElement('img');
      const thumbCat=(cat==='mittens'||(cat==='shoes'&&item.slot==='socks'))?'accessory':cat;
      img.src = this._getThumb(thumbCat, item);
      img.alt = '';
      img.draggable = false;
      card.appendChild(img);

      if (item.set && DU_SETS[item.set]) {
        const dot = document.createElement('span');
        dot.className = 'du-set-dot';
        dot.style.background = duSetDotBg(DU_SETS[item.set]);
        card.appendChild(dot);
      }
      card.addEventListener('click', () => this.equipItem((cat==='mittens'||(cat==='shoes'&&item.slot==='socks'))?'accessory':cat, item));
      frag.appendChild(card);
    }
    grid.appendChild(frag);
  }

  applyUniform(preset) {
    const o=preset.outfit||{};
    this.outfit.dress=o.dress||null;this.outfit.top=o.top||null;this.outfit.bottom=o.bottom||null;
    this.outfit.shoes=o.shoes||null;this.outfit.hat=o.hat||null;this.outfit.bag=o.bag||null;
    this.outfit.necklace=null;this.outfit.earrings=null;this.outfit.bracelet=null;this.outfit.watch=null;
    this.outfit.accessory={glasses:null,back:o.accessory?.back||null,hand:o.accessory?.hand||null,neck:o.accessory?.neck||null,socks:null};
    this.outfit.bg=o.bg||'boutique';this.selectedUniformId=preset.id;
    this._syncHairBar();this.playAnim('magic');this._saveOutfit();this.selectTab('uniforms',true);
  }

  applyPreset(preset) {
    this.selectedUniformId=null;
    for (const cat of ['dress','top','bottom','shoes','hat','bag','necklace','earrings','bracelet','watch','hair']) this.outfit[cat]=preset[cat] || null;
    this.outfit.accessory={glasses:preset.accessory?.glasses||null,back:preset.accessory?.back||null,hand:preset.accessory?.hand||null,neck:preset.accessory?.neck||null,socks:null};
    this.outfit.bg=preset.bg||'haunted'; this.outfit.skin=preset.skin||'sk1';
    if(preset.hairColor) this.outfit.hairColor=preset.hairColor;
    this.outfit.eye='#a855f7'; this._syncHairBar(); this.playAnim('magic'); this._saveOutfit(); this.selectTab('presets',true);
  }

  _clearCategory(cat) {
    this.selectedUniformId=null;
    if (cat === 'accessory') {
      this.outfit.accessory = { glasses: null, back: null, hand: null, neck: null, socks: null };
    } else if (cat === 'jewelry') {
      this.outfit.earrings = null; this.outfit.bracelet = null; this.outfit.watch = null;
    } else if(cat==='mittens') { if(DU_CATALOG_MAP.mittens.some(x=>x.id===this.outfit.accessory.hand)) this.outfit.accessory.hand=null; }
    else if(cat==='outerwear') { this.outfit.top=null; }
    else if(cat==='uniforms') { this.outfit.dress=null; }
    else if(cat==='shoes') { this.outfit.shoes=null;this.outfit.accessory.socks=null; }
    else { this.outfit[cat] = null; }
    this.celebratedSet = this._findMatchedSet();
    if (this.sound && this.sound.playTap) this.sound.playTap();
    this._saveOutfit();
    this._renderGrid();
  }

  equipItem(cat, item) {
    this.selectedUniformId=null;
    if (cat === 'accessory') {
      const cur = this.outfit.accessory[item.slot];
      this.outfit.accessory[item.slot] = cur === item.id ? null : item.id;
    } else if (cat === 'jewelry') {
      const field = item.kind === 'earring' ? 'earrings' : item.kind;
      this.outfit[field] = this.outfit[field] === item.id ? null : item.id;
    } else if (cat === 'dress' || cat === 'uniforms') {
      this.outfit.dress = item.id; this.outfit.top = null; this.outfit.bottom = null;
    } else if (cat === 'outerwear') {
      this.outfit.dress = null; this.outfit.top = item.id;
    } else if (cat === 'top' || cat === 'bottom') {
      this.outfit.dress = null; this.outfit[cat] = item.id;
    } else {
      this.outfit[cat] = item.id;
    }

    this.state.pop = 1;
    this.state.happyTimer = 1.0;
    const cyMap = { hat: 92, hair: 148, earrings: 168, necklace: 222, top: 250, dress: 315, bottom: 350, shoes: 450, bag: 332, accessory: 240, jewelry: 320 };
    const sparkleY = cat === 'jewelry' && item.kind === 'earring' ? 168 : (cyMap[cat] || 260);
    this._spawnSparkles(180, sparkleY, 12, false);
    if (this.sound && this.sound.playSelect) this.sound.playSelect();

    this._checkSetCelebration();
    this._saveOutfit();
    this._renderGrid();
  }

  _findMatchedSet() {
    const counts = {};
    const add = (cat, id) => {
      if (!id) return;
      const it = (cat==='top'?DU_TOPS:DU_CATALOG_MAP[cat]).find((x) => x.id === id);
      if (it && it.set) counts[it.set] = (counts[it.set] || 0) + 1;
    };
    for (const c of ['dress', 'top', 'bottom', 'shoes', 'hat', 'bag', 'necklace', 'earrings', 'bracelet', 'watch']) add(c, this.outfit[c]);
    for (const id of Object.values(this.outfit.accessory)) add('accessory', id);
    let best = null;
    for (const [k, n] of Object.entries(counts)) {
      if (n >= 3 && (!best || n > counts[best])) best = k;
    }
    return best;
  }

  _checkSetCelebration() {
    const matched = this._findMatchedSet();
    if (matched && matched !== this.celebratedSet) {
      this.celebratedSet = matched;
      this.playAnim('jump', true);
      this._spawnSparkles(180, 250, 36, true, ['star', 'heart', 'diamond']);
      if (this.sound && this.sound.playFanfare) this.sound.playFanfare();
    } else if (!matched) {
      this.celebratedSet = null;
    }
  }
}
