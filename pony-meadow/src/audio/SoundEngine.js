/**
 * Мягкий процедурный звуковой движок на Web Audio API.
 * Не требует внешних MP3/OGG-файлов (мгновенно работает офлайн и в APK),
 * аккуратно разблокируется после первого касания экрана по правилам Android Chrome.
 */

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this._weatherWanted = null;
    this._weatherGain = null;
    this._weatherFilter = null;
    this._weatherSrc = null;
    this._weatherStopTimer = null;
    this._windWanted = 0;
    this._windGain = null;
    this._windFilter = null;
    this._windSrc = null;
    this._windStopTimer = null;
    this.muted = this._readMuteSetting();
    // Звук стартует только после первого жеста пользователя (клик/тап).
    this._onFirstGesture = () => this.unlock();
    window.addEventListener('pointerdown', this._onFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', this._onFirstGesture, { capture: true, passive: true });
  }

  _removeGestureListeners() {
    window.removeEventListener('pointerdown', this._onFirstGesture, true);
    window.removeEventListener('touchstart', this._onFirstGesture, true);
  }

  /** Проверяет, что на странице уже был пользовательский жест. */
  _canStartAudio() {
    const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null;
    return !ua || ua.hasBeenActive !== false;
  }

  _readMuteSetting() {
    try {
      return window.localStorage.getItem('pony_meadow_muted') === '1';
    } catch {
      return false;
    }
  }

  _saveMuteSetting() {
    try {
      window.localStorage.setItem('pony_meadow_muted', this.muted ? '1' : '0');
    } catch {
      // В изолированном iframe/WebView localStorage может быть недоступен
    }
  }

  /** Инициализирует или возобновляет AudioContext по первому тапу пользователя. */
  unlock() {
    try {
      if (!this._canStartAudio()) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.32;
        this.master.connect(this.ctx.destination);
        this._buildNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx.state === 'running') {
        this._removeGestureListeners();
        this._applyWeather();
        this._applyWind();
      }
    } catch {
      // Игнорируем ограничения окружения
    }
  }

  _buildNoiseBuffer() {
    const length = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  toggleMute() {
    this.muted = !this.muted;
    this._saveMuteSetting();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.32, this.ctx.currentTime, 0.02);
    }
    if (!this.muted) {
      this.unlock();
      this.playTap(660);
    }
  }

  _ready() {
    return !this.muted && this.ctx && this.master && this.ctx.state === 'running';
  }

  /** Вспомогательный мягкий тон с плавной огибающей. */
  _tone({ type = 'sine', freq = 440, endFreq = null, delay = 0, duration = 0.16, gain = 0.18 }) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + Math.min(0.018, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Короткий отфильтрованный шум (цокот копытца / взмах крыла). */
  _noise({ filterType = 'bandpass', freq = 400, q = 1.2, duration = 0.08, gain = 0.12, delay = 0 }) {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.value = q;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  /** Мягкий «капельный» звук тапа по экрану. */
  playTap(baseFreq = 540) {
    this._tone({ type: 'sine', freq: baseFreq, endFreq: baseFreq * 1.28, duration: 0.11, gain: 0.11 });
  }

  /** Погодный шум: только дождь (снег — без звука). Зацикленный отфильтрованный шум
   *  через noiseBuffer. Звук стартует только после жеста (_ready), с плавным входом/затуханием;
   *  music/салют не трогает. При уходе с дождя цикл плавно затухает и останавливается. */
  playWeather(kind) {
    this._weatherWanted = kind === 'rain' ? 'rain' : null;
    this._applyWeather();
  }

  _applyWeather() {
    const kind = this._weatherWanted;
    if (!this._ready() || !this.noiseBuffer) return;
    if (this._weatherStopTimer) {
      clearTimeout(this._weatherStopTimer);
      this._weatherStopTimer = null;
    }
    if (kind === 'rain') {
      if (!this._weatherGain) {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1700;
        filter.Q.value = 0.8;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.0001;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now);
        this._weatherSrc = src;
        this._weatherFilter = filter;
        this._weatherGain = gain;
      }
      const now = this.ctx.currentTime;
      this._weatherFilter.frequency.setTargetAtTime(1800, now, 0.35);
      this._weatherFilter.Q.setTargetAtTime(0.85, now, 0.35);
      this._weatherGain.gain.setTargetAtTime(0.08, now, 0.5);
    } else if (this._weatherGain) {
      // Снег/ясно/пасмурно: дождь плавно гаснет и затем полностью останавливается.
      const now = this.ctx.currentTime;
      this._weatherGain.gain.setTargetAtTime(0.0001, now, 0.45);
      this._weatherStopTimer = setTimeout(() => {
        this._weatherStopTimer = null;
        if (this._weatherWanted === 'rain') return;
        try {
          if (this._weatherSrc) this._weatherSrc.stop();
          if (this._weatherSrc) this._weatherSrc.disconnect();
          if (this._weatherFilter) this._weatherFilter.disconnect();
          if (this._weatherGain) this._weatherGain.disconnect();
        } catch {
          // Узел мог быть уже остановлен
        }
        this._weatherSrc = null;
        this._weatherFilter = null;
        this._weatherGain = null;
      }, 1800);
    }
  }

  /** Ветер: тихий зацикленный шум через noiseBuffer (отдельный узел, не связан с дождём).
   *  Сила 0..3 задаёт громкость/тон; запуск только после жеста (_ready), при 0 — плавное
   *  затухание и остановка источника. Музыку/салют/магию/дождь не трогает. */
  playWind(strength) {
    const s = Math.max(0, Math.min(3, Math.round(Number(strength) || 0)));
    this._windWanted = s;
    this._applyWind();
  }

  _applyWind() {
    const s = this._windWanted;
    if (!this._ready() || !this.noiseBuffer) return;
    if (this._windStopTimer) {
      clearTimeout(this._windStopTimer);
      this._windStopTimer = null;
    }
    if (s > 0) {
      if (!this._windGain) {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 480;
        filter.Q.value = 0.7;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.0001;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now);
        this._windSrc = src;
        this._windFilter = filter;
        this._windGain = gain;
      }
      const now = this.ctx.currentTime;
      // Тише дождя (0.08): 0.03 / 0.042 / 0.054 для слабого/среднего/сильного.
      const vol = 0.018 + s * 0.012;
      this._windFilter.frequency.setTargetAtTime(420 + s * 150, now, 0.35);
      this._windFilter.Q.setTargetAtTime(0.65 + s * 0.1, now, 0.35);
      this._windGain.gain.setTargetAtTime(vol, now, 0.35);
    } else if (this._windGain) {
      const now = this.ctx.currentTime;
      this._windGain.gain.setTargetAtTime(0.0001, now, 0.4);
      this._windStopTimer = setTimeout(() => {
        this._windStopTimer = null;
        if (this._windWanted > 0) return;
        try {
          if (this._windSrc) this._windSrc.stop();
          if (this._windSrc) this._windSrc.disconnect();
          if (this._windFilter) this._windFilter.disconnect();
          if (this._windGain) this._windGain.disconnect();
        } catch {
          // Узел мог быть уже остановлен
        }
        this._windSrc = null;
        this._windFilter = null;
        this._windGain = null;
      }, 1600);
    }
  }

  /** Весёлый короткий арпеджио-перезвон при выборе пони. */
  playSelect(baseFreq = 587) {
    this._tone({ type: 'triangle', freq: baseFreq, duration: 0.14, gain: 0.14, delay: 0 });
    this._tone({ type: 'triangle', freq: baseFreq * 1.25, duration: 0.14, gain: 0.13, delay: 0.055 });
    this._tone({ type: 'sine', freq: baseFreq * 1.5, duration: 0.22, gain: 0.12, delay: 0.11 });
  }

  /** Тихий цокот копытца (зависит от поверхности: трава / дерево / облако). */
  playStep(surface = 'grass', volume = 1) {
    if (surface === 'cloud') {
      this._noise({ filterType: 'lowpass', freq: 520, q: 0.7, duration: 0.07, gain: 0.045 * volume });
    } else if (surface === 'wood') {
      this._tone({ type: 'triangle', freq: 210 + Math.random() * 35, endFreq: 110, duration: 0.045, gain: 0.065 * volume });
      this._noise({ filterType: 'bandpass', freq: 920, q: 2.0, duration: 0.03, gain: 0.04 * volume });
    } else {
      this._noise({ filterType: 'bandpass', freq: 340 + Math.random() * 80, q: 1.0, duration: 0.048, gain: 0.042 * volume });
    }
  }

  /** Лёгкий прыжок. */
  playJump(isBouncy = false) {
    this._tone({
      type: 'sine',
      freq: isBouncy ? 310 : 280,
      endFreq: isBouncy ? 660 : 540,
      duration: isBouncy ? 0.19 : 0.15,
      gain: 0.13,
    });
  }

  /** Мягкое приземление. */
  playLand(surface = 'grass') {
    if (surface === 'cloud') {
      this._tone({ type: 'sine', freq: 260, endFreq: 190, duration: 0.12, gain: 0.06 });
    } else {
      this._tone({ type: 'triangle', freq: 165, endFreq: 85, duration: 0.08, gain: 0.08 });
    }
  }

  /** Нежный взмах крыльев пегаса. */
  playFlap(volume = 1) {
    this._noise({ filterType: 'lowpass', freq: 640, q: 0.6, duration: 0.095, gain: 0.065 * volume });
  }

  /** Дружелюбное «чириканье» при появлении облачка с иконкой. */
  playChat(pitch = 587) {
    const notes = [1, 1.125, 1.25, 1.5];
    const n1 = notes[Math.floor(Math.random() * notes.length)];
    const n2 = notes[Math.floor(Math.random() * notes.length)];
    this._tone({ type: 'sine', freq: pitch * n1, endFreq: pitch * n1 * 1.08, duration: 0.1, gain: 0.08 });
    this._tone({ type: 'sine', freq: pitch * n2, duration: 0.12, gain: 0.07, delay: 0.085 });
  }

  /** Игривые колокольчики (игра / веселье). */
  playGiggle(pitch = 620) {
    const scale = [1, 1.125, 1.25, 1.5, 1.667];
    for (let i = 0; i < 4; i++) {
      const f = pitch * scale[i % scale.length];
      this._tone({ type: 'sine', freq: f, duration: 0.13, gain: 0.085, delay: i * 0.06 });
    }
  }

  /** Смешной добрый звук «хмф!» во время лёгкой ссоры. */
  playTiff() {
    this._tone({ type: 'triangle', freq: 340, endFreq: 255, duration: 0.14, gain: 0.09 });
    this._tone({ type: 'triangle', freq: 270, endFreq: 215, duration: 0.16, gain: 0.08, delay: 0.11 });
  }

  /** Нежный перелив арфы при примирении с сердечками! */
  playMakeup() {
    const freqs = [523.25, 659.25, 783.99, 987.77, 1046.5];
    freqs.forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.34, gain: 0.1, delay: i * 0.055 });
    });
  }

  /** Волшебные искорки (единороги / кнопка магии / особый трюк). */
  playMagic(baseFreq = 780) {
    for (let i = 0; i < 5; i++) {
      this._tone({
        type: 'sine',
        freq: baseFreq * (1 + i * 0.18 + Math.random() * 0.08),
        duration: 0.22,
        gain: 0.075,
        delay: i * 0.045,
      });
    }
  }

  /** Упругий «чпок» для яблока / облачка / бабочки / пузырька. */
  playPop(freq = 420) {
    this._tone({ type: 'sine', freq, endFreq: freq * 1.65, duration: 0.085, gain: 0.11 });
  }

  /** Весёлый «буп!» и искорка при дружеском «дай копытце» (брохуф). */
  playHoofbump() {
    this._tone({ type: 'triangle', freq: 290, endFreq: 520, duration: 0.09, gain: 0.15 });
    this._tone({ type: 'sine', freq: 784, duration: 0.2, gain: 0.11, delay: 0.05 });
    this._tone({ type: 'sine', freq: 1046.5, duration: 0.24, gain: 0.1, delay: 0.1 });
  }

  /** Нежный тёплый аккорд при «носик к носику» (обнимашки). */
  playNuzzle() {
    [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.36, gain: 0.075, delay: i * 0.075 });
    });
  }

  /** Лёгкий радостный перелив при кружении (пируэте). */
  playTwirl(base = 520) {
    [1, 1.25, 1.5, 1.875, 2].forEach((m, i) => {
      this._tone({ type: 'sine', freq: base * m, duration: 0.11, gain: 0.065, delay: i * 0.04 });
    });
  }

  /** Мини-радужный взрыв Радуги Дэш! */
  playRainboom() {
    this._noise({ filterType: 'bandpass', freq: 900, q: 0.8, duration: 0.22, gain: 0.11 });
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._tone({ type: 'triangle', freq: f, duration: 0.28, gain: 0.085, delay: i * 0.035 });
    });
  }

  /** Уютный дверной колокольчик при входе/выходе из домика! */
  playDoor(entering = true) {
    const notes = entering ? [587.33, 783.99, 1046.5] : [880, 659.25, 523.25];
    notes.forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.28, gain: 0.11, delay: i * 0.06 });
    });
  }

  /** Нежный хрустальный перезвон волшебных кристаллов. */
  playCrystal() {
    [1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.36, gain: 0.075, delay: i * 0.05 });
    });
  }

  /** Плавный колокольчик смены времени суток (утро, день, вечер, ночь!). */
  playTimeSwitch(mode) {
    const chords = {
      morning: [587.33, 739.99, 880, 1174.66], // Нежный утренний перезвон!
      day: [523.25, 659.25, 783.99],
      sunset: [440, 554.37, 659.25],
      night: [392, 493.88, 587.33, 739.99],
    };
    const list = chords[mode] || chords.day;
    list.forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.42, gain: 0.085, delay: i * 0.07 });
    });
  }

  /** Чистая нотка музыкального цветка-ксилофона! */
  playNote(freq = 523.25) {
    this._tone({ type: 'sine', freq, duration: 0.48, gain: 0.14 });
    this._tone({ type: 'triangle', freq: freq * 2, duration: 0.22, gain: 0.05 });
  }

  /** Прыгучий весёлый батут — с каждым подпрыгом (chain 1..4) тон радостно повышается! */
  playBounce(chain = 1) {
    const pitch = Math.pow(1.16, Math.max(0, Math.min(4, chain - 1)));
    [260, 390, 620, 860].forEach((f, i) => {
      this._tone({ type: 'sine', freq: f * pitch, duration: 0.18, gain: 0.12, delay: i * 0.03 });
    });
  }

  /** Весёлый нисходящий свист при съезде с горки! */
  playSlide() {
    [980, 860, 740, 620, 520, 440, 580].forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.14, gain: 0.095, delay: i * 0.09 });
    });
  }

  /** Праздничный «БУМ!» пушки вечеринок Пинки Пай! */
  playCannon() {
    this._tone({ type: 'triangle', freq: 170, duration: 0.22, gain: 0.18 });
    this._tone({ type: 'sine', freq: 95, duration: 0.28, gain: 0.2 });
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone({ type: 'triangle', freq: f, duration: 0.22, gain: 0.09, delay: 0.08 + i * 0.045 });
    });
  }

  /** Весёлая шарманка карусели Понивилля! */
  playCarousel() {
    [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 1046.5].forEach((f, i) => {
      this._tone({ type: 'triangle', freq: f, duration: 0.26, gain: 0.085, delay: i * 0.16 });
    });
  }

  /** Мелодичный колокол (часы Ратуши Понивилля и кнопка «позвать друзей»). */
  playBell() {
    [659.25, 523.25, 587.33, 392.0].forEach((f, i) => {
      this._tone({ type: 'sine', freq: f, duration: 0.65, gain: 0.11, delay: i * 0.18 });
      this._tone({ type: 'triangle', freq: f * 2, duration: 0.28, gain: 0.04, delay: i * 0.18 });
    });
  }

  /** Весёлое «кря-кря!» уточки в пруду Флаттершай. */
  playQuack() {
    [520, 460].forEach((f, i) => {
      this._tone({ type: 'triangle', freq: f, duration: 0.11, gain: 0.11, delay: i * 0.14 });
      this._tone({ type: 'sine', freq: f * 1.45, duration: 0.09, gain: 0.06, delay: i * 0.14 });
    });
  }

  /** Радостная радужная фанфара за 5 собранных звёздочек-сюрпризов! */
  playFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
      this._tone({ type: 'triangle', freq: f, duration: 0.38, gain: 0.1, delay: i * 0.065 });
      this._tone({ type: 'sine', freq: f * 0.5, duration: 0.35, gain: 0.06, delay: i * 0.065 });
    });
  }

  /** Мягкий «хлопок» фейерверка: шумовой всплеск + низкий бум + хвост. */
  playFirework(tier = 2, volume = 0.7) {
    if (!this._ready()) return;
    const v = volume;
    const toneVar = 0.85 + Math.random() * 0.3;
    const boomFreq = tier === 3 ? 85 : (tier === 2 ? 105 : 125);
    const boomDur = tier === 3 ? 0.32 : (tier === 2 ? 0.26 : 0.22);
    const boomGain = (tier === 3 ? 0.17 : (tier === 2 ? 0.15 : 0.13)) * v;
    this._tone({ type: 'sine', freq: boomFreq * toneVar, endFreq: Math.max(40, boomFreq * 0.45), duration: boomDur, gain: boomGain });
    this._noise({ filterType: 'lowpass', freq: tier === 3 ? 1100 : (tier === 2 ? 850 : 650), q: 0.8, duration: tier === 3 ? 0.2 : (tier === 2 ? 0.16 : 0.13), gain: 0.11 * v });
    this._noise({ filterType: 'bandpass', freq: tier === 3 ? 2200 : (tier === 2 ? 1700 : 1300), q: 1.4, duration: 0.1, gain: 0.05 * v, delay: 0.02 });
  }
}
