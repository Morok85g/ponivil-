import { getDepthScale, GROUND_Z_MAX, GROUND_Z_MIN, PHYSICS, PONY_STATE } from '../config/constants.js';
import { reducedMotion } from '../core/Motion.js';
import { PonyFSM } from './PonyFSM.js';

/**
 * Сущность пони в 2.5D-мире (x, z, alt):
 *  - x   : позиция влево/вправо по Понивиллю (0..3840).
 *  - z   : глубина на полянке (528..694).
 *  - alt : высота над землёй (0 = на траве, >0 = на платформе, в прыжке или в небе).
 *  - Пружинная физика 2-го порядка для гривы, хвоста и squash/stretch —
 *    движения супер плавные, с живой инерцией, как в настоящем мультфильме!
 */

function damp(current, target, speed, dt) {
  return current + (target - current) * (1 - Math.exp(-speed * dt));
}

export class Pony {
  constructor(def) {
    this.def = def;
    this.id = def.id;
    this.name = def.name;
    this.gender = def.gender || 'female';
    this.colors = def.colors;
    // Категория из единого реестра (playable/npc + special); fallback для прямых вызовов.
    this.category = def.category || (def.isNPC ? 'npc' : 'playable');
    this.categories = def.categories || (def.isNPC ? ['npc'] : ['playable']);
    this.isPlayable = def.isPlayable ?? !def.isNPC;
    this.isNPC = def.isNPC === true;
    this.isSpecial = def.isSpecial === true;
    this.costumeHook = typeof def.costumeHook === 'function' ? def.costumeHook : null;

    // Текущая локация ('outdoor' или id одного из 6 домиков).
    this.location = 'outdoor';

    // Индивидуальные украшения (примерка в Бутике «Карусель») и воздушный шарик на ниточке!
    this.accessory = 'none'; // 'none' | 'crown' | 'bow' | 'flower' | 'glasses'
    this.balloon = null; // null | { color, shade, sway, life }

    // 2.5D-координаты и скорости.
    this.x = def.spawn.x;
    this.z = Math.max(GROUND_Z_MIN, Math.min(GROUND_Z_MAX, def.spawn.z));
    this.alt = def.spawn.alt || 0;
    this.vx = 0;
    this.vz = 0;
    this.valt = 0;
    this.facing = def.spawn.facing || 1; // 1 = вправо, -1 = влево
    // Плавный разворот: промежуточное значение между -1 и 1 для анимации поворота.
    this.facingBlend = this.facing;

    this.grounded = this.alt <= 0;
    this.groundPlatform = null;
    this.dropThroughTimer = 0;

    this.isSelected = false;

    /** Текущая цель: { x, z, alt, run, wantFly, wantJump, celebrateJump, platform, fromPlayer, interactWith }. */
    this.target = null;

    this.fsm = new PonyFSM(this);

    // Асинхронные фазы анимаций.
    this.animSeed = Math.random() * Math.PI * 2;
    this.gaitPhase = Math.random() * Math.PI * 2;
    this.wingPhase = Math.random() * Math.PI * 2;
    this.hoverTimer = 0;

    // Пружинная вторичная физика (2-го порядка: значение + скорость!).
    this.squashY = 1;
    this.squashVel = 0;
    this.maneSway = 0;
    this.maneVel = 0;
    this.tailSway = 0;
    this.tailVel = 0;
    this.wingSpread = 0;

    // Живые микро-анимации: подёргивание ушком, радостный взмах крылышком, пируэт, мёртвая петля, пинок AJ.
    this.earTwitch = 0;
    this._earTimer = 2 + Math.random() * 5;
    this.wingRuffle = 0;
    this._ruffleTimer = 4 + Math.random() * 7;
    this.spinAngle = 0; // Устаревшее поле (не сплющиваем 2D-спрайт!)
    this.diamondOrbitTimer = 0; // Сияющий 3D-хоровод бриллиантов вокруг Рарити
    this.loopTimer = 0; // Для мёртвой петли Радуги Дэш (и сальто на максимуме батута!)
    this.buckTimer = 0; // Для игривого «яблочного» брыкания Эпплджек
    this.fireBreathTimer = 0; // Короткий анимированный выдох огня Спайка
    this.cadanceLoveTimer = 0; // Сияющее «Кристальное сердце любви» принцессы Каденс
    this.dashTimer = 0; // Рывок Радуги Дэш (по звёздочке): стремительный полёт вперёд со шлейфом
    this.dashDuration = 0.62;
    this.dashSpeed = 1050;
    this.dashTrail = []; // Точки радужного шлейфа: { x, y, life, max }
    this.sootTimer = 0; // Сколько ещё пони стоит обгоревшей (с сажей и недоумением).
    this.sootAmount = 0; // Текущая непрозрачность сажи (0..1), плавно сходит в конце.
    this.sootHitCooldown = 0; // Чтобы один выдох не поджигал несколько раз подряд.

    // Цепочка реальных прыжков на батуте (1 -> 2 -> 3 -> макс. 3× высоты обычного прыжка!).
    this.trampolineChain = 0;
    this.trampolineCooldown = 0;
    this.trampolineResetTimer = 0;

    // Активный аттракцион (горка, качели, карусель) и наклон корпуса.
    this.ride = null;
    this.rideTilt = 0;

    // Мимика и взгляд.
    this.expression = 'neutral'; // neutral | happy | excited | gentle | sleepy | closed_soft | pout | wink | wide
    this.mouth = 'smile'; // smile | big_smile | gentle | chat | pout | wow
    this.blinkTimer = 1.6 + Math.random() * 3.8;
    this.blinkDuration = 0;
    this.lookX = 0.2;
    this.lookY = 0;
    this.blush = 0;
    this.magicGlow = 0;

    // Облачко эмоций над головой.
    this.bubble = null;

    // Реакции на ветер/погоду (этап 3): цели от ReactionSystem + сглаженные значения.
    this.reaction = {
      mode: 'none',
      amt: 0,
      speedMul: 1,
      lean: 0,
      hair: 0,
      flapBoost: 0,
      shiver: 0,
      weather: 'none',
    };
    this.windSpeedMul = 1;
    this.windLeanSm = 0;
    this.windHairSm = 0;
    this.windFlapSm = 0;
    this.windShiverSm = 0;
    this.windFxDir = 0; // направление ветра для капель/пара (-1/1)
    this.windFxAmt = 0; // сила ветра для капель/пара (0..1)
    this.weatherMood = 'none';
    this._prevMood = 'none';
    this._reactBubbleRef = null;
    this._reactNextAt = 2.4;

    // Этап 4: зонтик и укрытие (WeatherCoverSystem). Поля готовы заранее — без аллокаций в кадре.
    this.umbrella = {
      active: false,
      torn: false,
      role: 'none',
      style: 'rain',
      color: '#ff7eb8',
      color2: '#fff4cc',
      tilt: 0,
      flutter: 0,
    };
    this.sheltered = false;
    this.coverZoneId = null;
    this.coverDry = false;

    // Счётчики шагов и взмахов.
    this._lastStepHalf = 0;
    this._lastFlapCycle = 0;

    // Взаимодействия и ИИ.
    this.interaction = null;
    this.interactionCooldown = 3 + Math.random() * 5;
    this.aiTimer = 2.8 + Math.random() * 5.2;

    // Скелетная поза (все значения плавно интерполируются!).
    this.pose = {
      bodyY: 0,
      bodyTilt: 0,
      headTilt: 0,
      headBobX: 0,
      headBobY: 0,
      sitBlend: 0,
      lieBlend: 0,
      fl1: 0.04,
      fl2: 0.02,
      fr1: -0.06,
      fr2: 0.04,
      bl1: -0.34,
      bl2: 0.06,
      br1: -0.24,
      br2: 0.02,
      wingAngle: 0,
      wingFlapScale: 1,
    };
  }

  /** Экранная координата Y копыт (z - alt). */
  get y() {
    return this.z - this.alt;
  }

  get squashX() {
    return 1 / Math.max(0.72, Math.min(1.35, this.squashY));
  }

  /** Перспективный масштаб по глубине z. */
  get depthScale() {
    return getDepthScale(this.z) * (this.def.scale || 1);
  }

  get state() {
    return this.fsm.state;
  }

  get stateTime() {
    return this.fsm.stateTime;
  }

  setState(nextState, data = null) {
    this.fsm.transition(nextState, data);
  }

  triggerSquash(targetY) {
    this.squashY = targetY;
    this.squashVel = (1 - targetY) * 6;
  }

  setBubble(icon, duration = 2.2, style = 'speech') {
    this.bubble = { icon, timer: 0, duration, style };
  }

  clearBubble() {
    this.bubble = null;
  }

  /** Задаёт команду перемещения в 2.5D-точку (x, z, alt). */
  moveTo(x, z, alt = 0, options = {}) {
    if (options.fromPlayer && this.ride) {
      this.ride = null;
      this.rideTilt = 0;
      this.grounded = this.alt <= 4;
      if (!this.grounded && !this.def.canFly) this.setState(PONY_STATE.JUMP, { force: true });
    }
    this.target = {
      x,
      z: Math.max(GROUND_Z_MIN, Math.min(GROUND_Z_MAX, z)),
      alt: Math.max(0, alt),
      run: Boolean(options.run),
      wantFly: Boolean(options.wantFly),
      wantJump: Boolean(options.wantJump),
      celebrateJump: Boolean(options.celebrateJump),
      platform: options.platform || null,
      fromPlayer: Boolean(options.fromPlayer),
      interactWith: options.interactWith || null,
      door: options.door || null,
      actionProp: options.actionProp || null,
    };
    this.hoverTimer = 0;
  }

  triggerJump(events, isSoft = false) {
    const bonus = this.id === 'pinkie' ? PHYSICS.pinkieJumpBonus : 0;
    this.valt = isSoft ? 430 + bonus * 0.5 : PHYSICS.jumpVelocity + bonus;
    this.grounded = false;
    this.groundPlatform = null;
    this.triggerSquash(1.19);
    this.setState(PONY_STATE.JUMP);
    if (events) events.emit('pony:jump', { pony: this, soft: isSoft });
  }

  castMagic(events) {
    this.magicGlow = 1.0;
    if (events) events.emit('pony:magic', { pony: this });
  }

  /** Попала под струю огня Спайка: становится чёрной от сажи и ненадолго замирает в недоумении. */
  applySoot(events) {
    if (this.id === 'spike') return; // Сам дракон не обгорает от собственного огня.
    if (this.sootHitCooldown > 0 || this.sootTimer > 0.6) return;
    this.sootTimer = 3.4;
    this.sootAmount = 0.92;
    this.sootHitCooldown = 4.2;
    this.expression = 'wide';
    this.mouth = 'pout';
    this.bubble = null;
    this.interaction = null;
    this.interactionCooldown = Math.max(this.interactionCooldown, 2.0);
    this.valt = 0;
    this.vx = 0;
    this.vz = 0;
    this.grounded = true;
    this.groundPlatform = null;
    if (this.ride) this.ride = null;
    this.triggerSquash(0.8);
    if (events) events.emit('pony:soot', { pony: this });
  }

  update(dt, elapsed, events) {
    // Пользователь просит уменьшить движение — убираем лишние idle-микроанимации.
    const calm = reducedMotion();
    if (this.interactionCooldown > 0) {
      this.interactionCooldown = Math.max(0, this.interactionCooldown - dt);
    }

    // Реакции на ветер/погоду: плавно догоняем цели (без рывков скорости/наклона).
    const rc = this.reaction;
    const rk = 1 - Math.exp(-7.0 * dt);
    this.windSpeedMul += (rc.speedMul - this.windSpeedMul) * rk;
    if (Math.abs(rc.speedMul - this.windSpeedMul) < 0.002) this.windSpeedMul = rc.speedMul;
    this.windLeanSm += (rc.lean - this.windLeanSm) * rk;
    this.windHairSm += (rc.hair - this.windHairSm) * rk;
    this.windFlapSm += (rc.flapBoost - this.windFlapSm) * rk;
    this.windShiverSm += (rc.shiver - this.windShiverSm) * rk;
    this.weatherMood = rc.weather;

    this.fsm.update(dt, events);

    // Мимика погоды (только улица, без взаимодействий и сажи; не трогает сон/сидение/дурачество).
    if (this.weatherMood !== this._prevMood) {
      const prev = this._prevMood;
      this._prevMood = this.weatherMood;
      if ((this.weatherMood === 'clear' || this.weatherMood === 'none') && prev !== 'none' && prev !== 'clear') {
        if (this.sootTimer <= 0 && !this.interaction && this.state !== PONY_STATE.LIE && this.state !== PONY_STATE.SIT && this.state !== PONY_STATE.SILLY && this.state !== PONY_STATE.INTERACT) {
          this.expression = 'neutral';
          this.mouth = 'smile';
        }
      }
    }
    if (this.sootTimer <= 0 && !this.interaction) {
      const stW = this.state;
      if (stW !== PONY_STATE.SIT && stW !== PONY_STATE.LIE && stW !== PONY_STATE.SILLY && stW !== PONY_STATE.INTERACT) {
        if (this.weatherMood === 'rain') {
          this.expression = 'gentle';
          this.mouth = 'pout';
        } else if (this.weatherMood === 'snow') {
          this.expression = 'wide';
          this.mouth = 'pout';
        } else if (this.weatherMood === 'clear' && stW === PONY_STATE.IDLE && !this.target && this.alt < 20) {
          this.expression = 'closed_soft';
          this.mouth = 'smile';
        } else if (this.weatherMood === 'cloudy' && stW === PONY_STATE.IDLE && !this.target) {
          this.expression = 'neutral';
          this.mouth = 'smile';
        }
      }
    }

    // Пружинка squash & stretch (мягкая мультяшная упругость!).
    const sForce = (1 - this.squashY) * 145 - this.squashVel * 14;
    this.squashVel += sForce * dt;
    this.squashY += this.squashVel * dt;

    // Угасание магии, румянца и особых эффектов.
    if (this.magicGlow > 0) this.magicGlow = Math.max(0, this.magicGlow - dt * 0.95);
    if (this.diamondOrbitTimer > 0) this.diamondOrbitTimer = Math.max(0, this.diamondOrbitTimer - dt);
    if (this.loopTimer > 0) this.loopTimer = Math.max(0, this.loopTimer - dt);
    if (this.buckTimer > 0) this.buckTimer = Math.max(0, this.buckTimer - dt);
    if (this.fireBreathTimer > 0) this.fireBreathTimer = Math.max(0, this.fireBreathTimer - dt);
    if (this.cadanceLoveTimer > 0) this.cadanceLoveTimer = Math.max(0, this.cadanceLoveTimer - dt);
    // Точки радужного шлейфа рывка Радуги Дэш постепенно тают.
    if (this.dashTrail.length) {
      for (let i = this.dashTrail.length - 1; i >= 0; i--) {
        this.dashTrail[i].life -= dt;
        if (this.dashTrail[i].life <= 0) this.dashTrail.splice(i, 1);
      }
    }
    if (this.sootHitCooldown > 0) this.sootHitCooldown = Math.max(0, this.sootHitCooldown - dt);
    if (this.trampolineCooldown > 0) this.trampolineCooldown = Math.max(0, this.trampolineCooldown - dt);

    // Обгоревшая пони: сидит в саже и недоумевает, потом сажа постепенно слетает.
    if (this.sootTimer > 0) {
      this.sootTimer = Math.max(0, this.sootTimer - dt);
      const burn = Math.min(0.9, this.sootTimer * 4.2);
      const fade = this.sootTimer < 1.3 ? this.sootTimer / 1.3 : 1;
      this.sootAmount = Math.min(0.92, burn * fade);
      // Насильно садим, сбрасываем цель и скорость, чтобы пони не бегала обгоревшей.
      this.target = null;
      this.vx *= Math.exp(-8.5 * dt);
      this.vz *= Math.exp(-8.5 * dt);
      if (this.grounded && this.alt <= 1) {
        this.valt = 0;
      }
      // Озадаченная мордочка: широко раскрытые глаза, приоткрытый рот.
      this.expression = 'wide';
      this.mouth = 'pout';
      if (!this.bubble && this.sootTimer > 0.8 && Math.random() < dt * 0.15) {
        this.setBubble('question', 1.6, 'speech');
      }
    } else {
      this.sootAmount = Math.max(0, this.sootAmount - dt * 0.55);
    }
    if (!this.ride) {
      this.rideTilt = damp(this.rideTilt, 0, 12, dt);
    }

    const isBlushExpr =
      this.expression === 'pout' ||
      this.expression === 'happy' ||
      this.interaction?.subState === 'nuzzle' ||
      this.interaction?.subState === 'makeup';
    this.blush = damp(this.blush, isBlushExpr ? 0.65 : 0.1, 6, dt);

    // Милое редкое подёргивание ушком (отключается при prefers-reduced-motion).
    if (!calm) {
      this._earTimer -= dt;
      if (this._earTimer <= 0) {
        this.earTwitch = 1.0;
        this._earTimer = 3.2 + Math.random() * 6.5;
      }
      if (this.earTwitch > 0) this.earTwitch = Math.max(0, this.earTwitch - dt * 4.5);
    } else if (this.earTwitch > 0) {
      this.earTwitch = 0;
    }

    // Лёгкое встряхивание крылышками пегасов на земле (выглядит невероятно живо!).
    if (!calm && this.def.canFly && this.grounded && this.state === PONY_STATE.IDLE) {
      this._ruffleTimer -= dt;
      if (this._ruffleTimer <= 0) {
        this.wingRuffle = 1.0;
        this._ruffleTimer = 5.5 + Math.random() * 8.0;
      }
    }
    if (this.wingRuffle > 0) this.wingRuffle = Math.max(0, this.wingRuffle - dt * 2.2);

    // Пружинная физика 2-го порядка для гривы и хвоста (инерция при разгоне и остановке!).
    const relVx = -this.vx * this.facing;
    const wind = calm ? 0 : Math.sin(elapsed * 2.0 + this.animSeed) * 0.085;
    const bounceLag = -this.valt / 1400;
    const windHair = calm ? 0 : this.windHairSm;
    const targetTail = Math.max(-0.68, Math.min(0.8, relVx / 440 + wind + bounceLag + windHair));
    const targetMane = Math.max(-0.5, Math.min(0.5, relVx / 660 + wind * 0.72 + bounceLag * 0.6 + windHair * 0.8));

    this.tailVel += ((targetTail - this.tailSway) * 58 - this.tailVel * 7.8) * dt;
    this.tailSway += this.tailVel * dt;
    this.maneVel += ((targetMane - this.maneSway) * 72 - this.maneVel * 9.2) * dt;
    this.maneSway += this.maneVel * dt;

    // Раскрытие крыльев для пегасов.
    const ruffleSpread = this.wingRuffle > 0 ? Math.sin(this.wingRuffle * Math.PI) * 0.42 : 0;
    const wantWingsOpen =
      this.def.canFly &&
      (this.state === PONY_STATE.FLY ||
        this.state === PONY_STATE.JUMP ||
        this.state === PONY_STATE.RUN ||
        (this.state === PONY_STATE.SILLY && (this.fsm.sillyVariant === 0 || this.fsm.sillyVariant === 1 || this.fsm.sillyVariant === 4 || this.fsm.sillyVariant === 5)) ||
        (this.state === PONY_STATE.INTERACT &&
          (this.interaction?.subState === 'play' ||
            this.interaction?.subState === 'nuzzle' ||
            this.interaction?.subState === 'hoofbump' ||
            this.interaction?.subState === 'makeup')));
    const targetSpread = Math.max(
      ruffleSpread,
      wantWingsOpen ? (this.state === PONY_STATE.RUN ? 0.58 : this.interaction?.subState === 'nuzzle' ? 0.65 : 1.0) : 0
    );
    this.wingSpread = damp(this.wingSpread, targetSpread, 11, dt);

    if (this.def.canFly && this.wingSpread > 0.2) {
      const speed3 = Math.hypot(this.vx, this.valt);
      const windFlapMul = Math.max(0.68, 1 + this.windFlapSm);
      const flapRate = this.state === PONY_STATE.FLY ? (11.5 + Math.min(this.dashTimer > 0 ? 11 : 5, speed3 / 90)) * windFlapMul : 9.2 * Math.max(0.8, 1 + this.windFlapSm * 0.6);
      this.wingPhase += dt * flapRate;
      const cycle = Math.floor(this.wingPhase / (Math.PI * 2));
      if (cycle !== this._lastFlapCycle) {
        this._lastFlapCycle = cycle;
        if (this.state === PONY_STATE.FLY) events.emit('pony:flap', { pony: this });
      }
    }

    // Фаза походки (шаг / рысь / галоп) + мягкий цокот.
    const moveSpd = Math.hypot(this.vx, this.vz / PHYSICS.depthSpeedRatio);
    if (
      this.grounded &&
      moveSpd > 18 &&
      (this.state === PONY_STATE.WALK || this.state === PONY_STATE.TROT || this.state === PONY_STATE.RUN)
    ) {
      const rate = this.state === PONY_STATE.RUN ? 11.6 : this.state === PONY_STATE.TROT ? 9.6 : 7.0;
      const refSpd = this.state === PONY_STATE.RUN ? 300 : this.state === PONY_STATE.TROT ? 205 : 125;
      this.gaitPhase += dt * rate * Math.max(0.55, moveSpd / refSpd);
      const half = Math.floor(this.gaitPhase / Math.PI);
      if (half !== this._lastStepHalf) {
        this._lastStepHalf = half;
        const surface = this.groundPlatform?.surface || (this.location === 'outdoor' ? 'grass' : 'wood');
        events.emit('pony:step', {
          pony: this,
          surface,
          running: this.state === PONY_STATE.RUN,
          trotting: this.state === PONY_STATE.TROT,
        });
      }
    }

    // Моргание.
    if (calm) {
      this.blinkDuration = 0;
    } else if (this.blinkDuration > 0) {
      this.blinkDuration -= dt;
    } else {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkDuration = 0.13;
        this.blinkTimer = 2.2 + Math.random() * 4.2;
      }
    }

    // Живой взгляд (к цели, подруге или любопытный взгляд вверх/вниз).
    let tlx = calm ? 0.22 : 0.22 + Math.sin(elapsed * 0.7 + this.animSeed) * 0.18;
    let tly = calm ? 0 : Math.sin(elapsed * 0.45 + this.animSeed * 2) * 0.08;
    if (this.target) {
      const dx = (this.target.x - this.x) * this.facing;
      const dy = (this.target.z - (this.target.alt || 0)) - (this.y - 80);
      tlx = Math.max(-0.45, Math.min(0.85, dx / 180));
      tly = Math.max(-0.68, Math.min(0.68, dy / 180));
    } else if (this.state === PONY_STATE.SILLY && this.fsm.sillyVariant === 2) {
      tlx = 0.55;
      tly = 0.72;
    } else if (this.state === PONY_STATE.SILLY && this.fsm.sillyVariant === 5) {
      tlx = 0.35;
      tly = -0.55;
    }
    this.lookX = damp(this.lookX, tlx, 8, dt);
    this.lookY = damp(this.lookY, tly, 8, dt);

    // Облачко эмоций.
    if (this.bubble) {
      this.bubble.timer += dt;
      if (this.bubble.timer >= this.bubble.duration) {
        this.bubble = null;
      }
    }

    // Плавный разворот в сторону движения (при уменьшенном движении — сразу).
    this.facingBlend = damp(this.facingBlend, this.facing, calm ? 60 : 17, dt);
    if (!calm && Math.abs(this.facingBlend - this.facing) < 0.01) this.facingBlend = this.facing;

    this._updatePose(dt, elapsed);
  }

  _updatePose(dt, elapsed) {
    const t = this.stateTime;
    const calm = reducedMotion();
    const breath = calm ? 0 : Math.sin(elapsed * 2.4 + this.animSeed);
    const bounceMul = this.def.quirks.bounceFactor;

    // Idle: мягкое дыхание + едва заметное покачивание веса с боку на бок.
    let bodyY = breath * 1.45;
    let bodyTilt = calm ? 0 : Math.sin(elapsed * 0.85 + this.animSeed * 1.7) * 0.014;
    let headTilt = calm ? 0 : Math.sin(elapsed * 1.25 + this.animSeed) * 0.032;
    let headBobX = 0;
    let headBobY = breath * 0.65;
    let sitBlend = 0;
    let lieBlend = 0;
    // Естественная грациозная стойка (дальняя ножка чуть выдвинута вперёд — как на референсах FiM!).
    let fl1 = 0.04;
    let fl2 = 0.02;
    let fr1 = 0.14;
    let fr2 = 0.08;
    let bl1 = -0.34;
    let bl2 = 0.08;
    let br1 = -0.18;
    let br2 = 0.02;
    let wingAngle = 0;
    let wingFlapScale = 1;

    switch (this.state) {
      case PONY_STATE.WALK: {
        const g = this.gaitPhase;
        // Плавный 4-тактный шаг пони со смещением фаз.
        const sFL = Math.sin(g);
        const sFR = Math.sin(g + Math.PI);
        const sBL = Math.sin(g + Math.PI * 0.55);
        const sBR = Math.sin(g + Math.PI * 1.55);
        bodyY = -Math.abs(Math.sin(g)) * 4.2 * bounceMul;
        bodyTilt = Math.sin(g * 2) * 0.022;
        headTilt = -Math.sin(g) * 0.042;
        headBobY = -Math.abs(Math.cos(g)) * 1.9 * bounceMul;

        fl1 = sFL * 0.44 + 0.08;
        fl2 = fl1 - Math.max(0, Math.cos(g)) * 0.68;
        fr1 = sFR * 0.44 + 0.08;
        fr2 = fr1 - Math.max(0, Math.cos(g + Math.PI)) * 0.68;

        bl1 = -0.30 + sBL * 0.36;
        bl2 = bl1 + 0.36 + Math.max(0, Math.cos(g + Math.PI * 0.55)) * 0.25;
        br1 = -0.30 + sBR * 0.36;
        br2 = br1 + 0.36 + Math.max(0, Math.cos(g + Math.PI * 1.55)) * 0.25;
        break;
      }

      case PONY_STATE.TROT: {
        const g = this.gaitPhase;
        const s1 = Math.sin(g);
        const s2 = Math.sin(g + Math.PI);
        const lift1 = Math.max(0, Math.cos(g));
        const lift2 = Math.max(0, Math.cos(g + Math.PI));
        bodyY = -Math.abs(s1) * 7.8 * bounceMul;
        bodyTilt = -0.04 + Math.sin(g * 2) * 0.04;
        headTilt = 0.02 - Math.sin(g) * 0.055;
        headBobY = -Math.abs(Math.cos(g)) * 2.6 * bounceMul;

        // Грациозный высокий подъем коленей (обожает Рарити!).
        fl1 = s1 * 0.66 + 0.20;
        fl2 = fl1 - lift1 * 1.05;
        fr1 = s2 * 0.66 + 0.20;
        fr2 = fr1 - lift2 * 1.05;

        bl1 = -0.28 + s2 * 0.52;
        bl2 = bl1 + 0.40 + lift2 * 0.34;
        br1 = -0.28 + s1 * 0.52;
        br2 = br1 + 0.40 + lift1 * 0.34;
        break;
      }

      case PONY_STATE.RUN: {
        const g = this.gaitPhase;
        const s = Math.sin(g);
        const c = Math.cos(g);
        if (this.def.quirks.prefersPronk) {
          // Знаменитый пружинистый прыг-скок («пронкинг») Пинки Пай!
          const hop = Math.abs(s);
          bodyY = -hop * 22;
          bodyTilt = -c * 0.22;
          headTilt = c * 0.14;
          fl1 = 0.72 * hop + 0.15;
          fl2 = -0.28 * hop;
          fr1 = 0.60 * hop + 0.10;
          fr2 = -0.35 * hop;
          bl1 = -0.78 * hop - 0.12;
          bl2 = -0.25 * hop + 0.1;
          br1 = -0.68 * hop - 0.10;
          br2 = -0.20 * hop + 0.1;
        } else {
          // Динамичный мультяшный галоп с фазой полёта!
          bodyY = -Math.abs(s) * 12.5 * bounceMul;
          bodyTilt = -c * 0.16 + 0.06;
          headTilt = c * 0.09 - 0.05;
          headBobX = 3.0;
          headBobY = -Math.abs(s) * 2.8;

          fl1 = Math.sin(g) * 0.88 + 0.28;
          fl2 = fl1 - Math.max(0, Math.cos(g)) * 1.22;
          fr1 = Math.sin(g - 0.52) * 0.88 + 0.24;
          fr2 = fr1 - Math.max(0, Math.cos(g - 0.52)) * 1.22;

          bl1 = -0.24 - Math.sin(g + 0.38) * 0.76;
          bl2 = bl1 + 0.46 + Math.max(0, -Math.sin(g + 0.38)) * 0.38;
          br1 = -0.24 - Math.sin(g - 0.14) * 0.76;
          br2 = br1 + 0.46 + Math.max(0, -Math.sin(g - 0.14)) * 0.38;
        }
        break;
      }

      case PONY_STATE.JUMP: {
        const rising = this.valt > 0;
        const vNorm = Math.max(-1, Math.min(1, -this.valt / 580));
        bodyTilt = vNorm * 0.24;
        headTilt = -vNorm * 0.13;
        if (rising) {
          fl1 = 0.96;
          fl2 = -0.18;
          fr1 = 0.76;
          fr2 = -0.32;
          bl1 = -0.84;
          bl2 = -0.44;
          br1 = -0.70;
          br2 = -0.34;
        } else {
          fl1 = 0.44;
          fl2 = 0.28;
          fr1 = 0.26;
          fr2 = 0.12;
          bl1 = -0.44;
          bl2 = 0.08;
          br1 = -0.30;
          br2 = 0.02;
        }
        break;
      }

      case PONY_STATE.FLY: {
        const dashing = this.dashTimer > 0;
        const relVx = Math.max(dashing ? -1250 : -360, Math.min(dashing ? 1250 : 360, this.vx * this.facing));
        const speedRatio = Math.min(dashing ? 1.25 : 1.14, Math.abs(relVx) / (dashing ? 720 : 315));
        const climbRatio = Math.max(-1, Math.min(1, this.valt / 280));
        const flap = Math.sin(this.wingPhase);
        bodyY = -flap * 4.2;
        // Во время рывка Радуга сильнее наклоняется вперёд, как будто очень быстро летит.
        bodyTilt = 0.06 + speedRatio * 0.24 - climbRatio * 0.16 + (dashing ? 0.22 : 0);
        headTilt = -bodyTilt * 0.70;
        headBobX = speedRatio * 4.0;

        if (speedRatio > 0.32) {
          // Стремительный изящный полёт (как у Флаттершай/Радуги в мультике!).
          fl1 = 0.56;
          fl2 = -0.82;
          fr1 = 1.02;
          fr2 = 0.80;
          bl1 = -0.92;
          bl2 = -0.62;
          br1 = -0.70;
          br2 = -0.46;
        } else {
          // Плавное парение.
          const sway = Math.sin(elapsed * 2.8 + this.animSeed) * 0.09;
          fl1 = 0.48 + sway;
          fl2 = -0.84 + sway;
          fr1 = 0.34 - sway;
          fr2 = -0.62 - sway;
          bl1 = -0.52 + sway;
          bl2 = -0.16 + sway;
          br1 = -0.38 - sway;
          br2 = -0.06 - sway;
        }
        wingAngle = flap * (0.62 + Math.max(0, this.windFlapSm) * 0.6 - Math.min(0, this.windFlapSm) * 0.35) - 0.18;
        wingFlapScale = 0.58 + Math.cos(this.wingPhase) * (0.30 + Math.max(0, this.windFlapSm) * 0.22 + Math.min(0, this.windFlapSm) * 0.15) + 0.18;
        break;
      }

      case PONY_STATE.SIT: {
        sitBlend = 1;
        bodyY = 20 + breath * 0.8;
        bodyTilt = -0.52;
        headTilt = 0.42 + Math.sin(elapsed * 1.3 + this.animSeed) * 0.06;
        headBobX = -2;
        headBobY = 2;
        fl1 = 0.34;
        fl2 = 0.24;
        fr1 = 0.24;
        fr2 = 0.16;
        bl1 = 0.92;
        bl2 = 1.44;
        br1 = 0.82;
        br2 = 1.34;
        break;
      }

      case PONY_STATE.LIE: {
        lieBlend = 1;
        const slowBreath = Math.sin(elapsed * 1.7 + this.animSeed);
        bodyY = 30 + slowBreath * 1.2;
        bodyTilt = -0.08;
        headTilt = 0.15 + slowBreath * 0.03;
        headBobY = 3.5;
        fl1 = 1.18;
        fl2 = 1.46;
        fr1 = 0.92;
        fr2 = -0.35;
        bl1 = 0.88;
        bl2 = 1.44;
        br1 = 0.72;
        br2 = 1.36;
        break;
      }

      case PONY_STATE.SILLY: {
        const v = this.fsm.sillyVariant;
        if (v === 0) {
          // 0: Радостные прыг-скоки.
          const hop = Math.abs(Math.sin(t * 7.8));
          bodyY = -hop * 11;
          bodyTilt = -0.08 + Math.sin(t * 7.8) * 0.09;
          headTilt = Math.sin(t * 6.5) * 0.18;
          fl1 = 0.48 + hop * 0.38;
          fl2 = -0.36;
          fr1 = 0.28 + hop * 0.26;
          fr2 = -0.22;
        } else if (v === 1) {
          // 1: Приветливое махание копытцем!
          bodyY = -2;
          bodyTilt = -0.22;
          headTilt = 0.18 + Math.sin(t * 5) * 0.09;
          fl1 = 1.28 + Math.sin(t * 11) * 0.22;
          fl2 = 0.56 + Math.sin(t * 11 - 0.6) * 0.48;
          fr1 = 0.14;
          fr2 = 0.08;
          bl1 = -0.38;
          bl2 = 0.12;
          br1 = -0.24;
          br2 = 0.06;
        } else if (v === 2) {
          // 2: Нюхает цветочек на траве и быстро виляет хвостом!
          bodyY = 5;
          bodyTilt = 0.18;
          headTilt = 0.46 + Math.sin(t * 6.2) * 0.06;
          headBobY = 8;
          this.tailVel += Math.sin(t * 15) * 18 * dt;
        } else if (v === 3) {
          // 3: Грациозная дива-стойка на дыбках с реверансом (без 2D-сплющивания!).
          const k = Math.min(1, t / 1.9);
          const env = Math.sin(k * Math.PI);
          const pose = Math.pow(env, 0.72);
          bodyY = -pose * 16 - Math.sin(t * 7.5) * 3 * pose;
          bodyTilt = -0.56 * pose + Math.sin(t * 6.0) * 0.06 * pose;
          headTilt = 0.28 * pose + Math.sin(t * 5.2) * 0.1 * pose;
          headBobY = -pose * 4;
          // Передняя ножка изящно прижата в жесте, вторая плавно вытянута!
          fl1 = 1.18 * pose + 0.1;
          fl2 = -0.95 * pose;
          fr1 = 0.88 * pose;
          fr2 = 0.42 * pose + Math.sin(t * 8) * 0.18 * pose;
          bl1 = -0.34 * pose;
          bl2 = 0.18 * pose;
          br1 = -0.22 * pose;
          br2 = 0.12 * pose;
          this.maneVel += Math.cos(t * 8) * 14 * dt;
          this.tailVel += Math.sin(t * 9) * 18 * dt;
        } else if (v === 4) {
          // 4: Весёлый танец-переступание!
          const beat = t * 8.4;
          const b1 = Math.max(0, Math.sin(beat));
          const b2 = Math.max(0, -Math.sin(beat));
          bodyY = -Math.abs(Math.sin(beat)) * 6;
          bodyTilt = Math.sin(beat * 0.5) * 0.08 - 0.04;
          headTilt = Math.sin(beat) * 0.16;
          fl1 = 0.12 + b1 * 0.85;
          fl2 = fl1 - b1 * 1.15;
          fr1 = 0.12 + b2 * 0.85;
          fr2 = fr1 - b2 * 1.15;
          bl1 = -0.34 - b2 * 0.18;
          br1 = -0.22 - b1 * 0.18;
        } else {
          // 5: Сладкие «кошачьи» потягушки (или игривое порхание для пегаса!).
          const env = Math.sin(Math.min(1, t / 3.2) * Math.PI);
          if (this.def.canFly) {
            bodyY = -env * 28 - Math.sin(t * 9) * 4;
            bodyTilt = -0.12 * env;
            headTilt = -0.18 * env;
            fl1 = 0.55;
            fl2 = -0.72;
            fr1 = 0.35;
            fr2 = -0.5;
            bl1 = -0.48;
            bl2 = -0.12;
          } else {
            bodyY = env * 7;
            bodyTilt = 0.30 * env;
            headTilt = -0.42 * env;
            headBobY = env * 6;
            fl1 = 0.52 * env;
            fl2 = 0.42 * env;
            fr1 = 0.42 * env;
            fr2 = 0.32 * env;
            bl1 = -0.48 * env - 0.26;
            bl2 = 0.04;
          }
        }
        break;
      }

      case PONY_STATE.INTERACT: {
        const sub = this.interaction?.subState || 'chat';
        if (sub === 'chat') {
          const speaking = this.interaction?.isSpeaker;
          headTilt = speaking ? Math.sin(elapsed * 8.2 + this.animSeed) * 0.1 : Math.sin(elapsed * 2.8) * 0.045;
          if (speaking) {
            fl1 = 0.54 + Math.sin(elapsed * 7) * 0.2;
            fl2 = -0.22 + Math.sin(elapsed * 7) * 0.24;
          }
        } else if (sub === 'play') {
          const hop = Math.abs(Math.sin(elapsed * 8.4 + this.animSeed));
          bodyY = -hop * 15;
          bodyTilt = -hop * 0.13;
          headTilt = Math.sin(elapsed * 7.2 + this.animSeed) * 0.15;
          fl1 = 0.68 + hop * 0.42;
          fl2 = -0.24;
          fr1 = 0.38 + hop * 0.28;
          fr2 = -0.16;
          bl1 = -0.46 - hop * 0.2;
          bl2 = -0.06;
        } else if (sub === 'nuzzle') {
          // Нежное «носик к носику» (лёгкий наклон вперёд и покачивание!).
          const sway = Math.sin(elapsed * 3.4);
          bodyY = 2;
          bodyTilt = 0.08;
          headTilt = 0.22 + sway * 0.06;
          headBobX = 7 + sway * 1.5;
          headBobY = 4;
          fl1 = 0.22;
          fl2 = -0.05;
        } else if (sub === 'hoofbump') {
          // Дружеское «дай копытце!» (брохуф!).
          const pulse = Math.max(0, Math.sin(elapsed * 6.2));
          bodyY = -pulse * 6;
          bodyTilt = -0.28 * pulse;
          headTilt = 0.16 * pulse;
          fl1 = 0.2 + pulse * 1.32;
          fl2 = 0.1 + pulse * 0.95;
          fr1 = 0.12;
          fr2 = 0.08;
        } else if (sub === 'tiff') {
          const stompPhase = (elapsed * 4.2 + (this.interaction?.isSpeaker ? 0 : 1.5)) % 2;
          const stomp = stompPhase < 0.45 ? Math.sin((stompPhase / 0.45) * Math.PI) : 0;
          bodyTilt = -0.06;
          headTilt = -0.14 + Math.sin(elapsed * 4) * 0.03;
          fl1 = 0.08 + stomp * 0.78;
          fl2 = 0.04 - stomp * 0.92;
        } else if (sub === 'makeup') {
          const hop = Math.abs(Math.sin(elapsed * 6.5 + this.animSeed));
          bodyY = -hop * 7;
          headTilt = 0.18 + Math.sin(elapsed * 5) * 0.08;
          headBobX = 4;
          fl1 = 0.58;
          fl2 = -0.16;
        }
        break;
      }

      default:
        break;
    }

    // Фирменное игривое «яблочное» брыкание Эпплджек (поверх обычной позы)!
    if (this.buckTimer > 0) {
      const k = Math.sin((this.buckTimer / 0.55) * Math.PI);
      bodyTilt += 0.36 * k;
      bodyY -= 6 * k;
      headTilt -= 0.22 * k;
      bl1 = -1.25 * k + bl1 * (1 - k);
      bl2 = -0.85 * k + bl2 * (1 - k);
      br1 = -1.12 * k + br1 * (1 - k);
      br2 = -0.78 * k + br2 * (1 - k);
    }

    // Обгоревшая после огня Спайка пони сидит в саже, покачиваясь в лёгком недоумении.
    if (this.sootTimer > 0) {
      sitBlend = 1;
      lieBlend = 0;
      bodyY = 22 + Math.sin(elapsed * 2.0 + this.animSeed) * 1.3;
      bodyTilt = -0.5 + Math.sin(elapsed * 3.3 + this.animSeed) * 0.05;
      headTilt = 0.5 + Math.sin(elapsed * 4.1 + this.animSeed) * 0.08;
      headBobX = Math.sin(elapsed * 2.7 + this.animSeed) * 2.5;
      headBobY = 3;
      fl1 = 0.32;
      fl2 = 0.22;
      fr1 = 0.24;
      fr2 = 0.16;
      bl1 = 0.9;
      bl2 = 1.4;
      br1 = 0.8;
      br2 = 1.3;
      wingAngle = -0.18;
      wingFlapScale = 0.82;
    }

    // Реакции на ветер (этап 3): наклон корпуса/головы, «упор» и лёгкая дрожь.
    if (!calm) {
      const wLean = this.windLeanSm;
      const rMode = this.reaction.mode;
      const rAmt = this.reaction.amt || 0;
      if (wLean !== 0) {
        if (this.state === PONY_STATE.FLY) {
          bodyTilt += wLean * 1.15;
          headTilt -= wLean * 0.30;
          // Против ветра в полёте — лёгкий «упор»: толчки крыльями чуть заметнее.
          if (rMode === 'against') bodyY += Math.sin(this.wingPhase * 2) * 1.6 * rAmt;
        } else if (
          this.state === PONY_STATE.WALK ||
          this.state === PONY_STATE.TROT ||
          this.state === PONY_STATE.RUN ||
          this.state === PONY_STATE.JUMP
        ) {
          bodyTilt += wLean * 0.95;
          headTilt -= wLean * 0.28;
          // «Упирается»: шаг с усилием — лёгкие паузы/толчки и покачивание.
          if (rMode === 'against' && this.grounded) {
            bodyY += Math.sin(this.gaitPhase * 2) * 2.4 * rAmt;
            headBobY += Math.sin(this.gaitPhase * 2 + 0.8) * 1.6 * rAmt;
          } else if (rMode === 'with' && this.grounded) {
            // По ветру: шаг легче и пружинистее.
            bodyY -= Math.abs(Math.sin(this.gaitPhase)) * 1.8 * rAmt;
          }
        } else {
          bodyTilt += wLean * 0.5;
        }
      }
      // Греется на солнышке (ясно, стоит на земле): лёгкое умиротворённое покачивание.
      if (this.weatherMood === 'clear' && this.state === PONY_STATE.IDLE && !this.target && this.alt < 20) {
        bodyTilt += Math.sin(elapsed * 1.5 + this.animSeed) * 0.026;
        bodyY += Math.sin(elapsed * 2.6 + this.animSeed * 1.3) * 1.0;
        headTilt += Math.sin(elapsed * 1.9 + this.animSeed) * 0.04;
      }
    }

    // Крылья вне полного полёта.
    if (this.def.canFly && this.state !== PONY_STATE.FLY) {
      const wfAmp = 1 + Math.max(0, this.windFlapSm) * 0.6 + Math.min(0, this.windFlapSm) * 0.4;
      wingAngle = Math.sin(this.wingPhase) * 0.36 * wfAmp - 0.12;
      wingFlapScale = 0.86 + Math.cos(this.wingPhase) * 0.16 * wfAmp;
    }

    // Критически-демпфированная экспоненциальная интерполяция (0 рывков на любом FPS!).
    const pose = this.pose;
    const sp = 14.5;
    pose.bodyY = damp(pose.bodyY, bodyY, sp, dt);
    pose.bodyTilt = damp(pose.bodyTilt, bodyTilt, sp, dt);
    pose.headTilt = damp(pose.headTilt, headTilt, sp, dt);
    pose.headBobX = damp(pose.headBobX, headBobX, sp, dt);
    pose.headBobY = damp(pose.headBobY, headBobY, sp, dt);
    pose.sitBlend = damp(pose.sitBlend, sitBlend, 8.5, dt);
    pose.lieBlend = damp(pose.lieBlend, lieBlend, 8.5, dt);
    pose.fl1 = damp(pose.fl1, fl1, sp + 1, dt);
    pose.fl2 = damp(pose.fl2, fl2, sp + 1, dt);
    pose.fr1 = damp(pose.fr1, fr1, sp + 1, dt);
    pose.fr2 = damp(pose.fr2, fr2, sp + 1, dt);
    pose.bl1 = damp(pose.bl1, bl1, sp + 1, dt);
    pose.bl2 = damp(pose.bl2, bl2, sp + 1, dt);
    pose.br1 = damp(pose.br1, br1, sp + 1, dt);
    pose.br2 = damp(pose.br2, br2, sp + 1, dt);
    pose.wingAngle = damp(pose.wingAngle, wingAngle, 16, dt);
    pose.wingFlapScale = damp(pose.wingFlapScale, wingFlapScale, 16, dt);

    // Видимая дрожь (снег/сильный ветер): быстрая мелкая вибрация корпуса/головы/ног 10–14 Гц.
    // Применяется после сглаживания, иначе демпфер съел бы быструю частоту.
    const shAmt = calm ? 0 : this.windShiverSm;
    if (shAmt > 0.01 && this.state !== PONY_STATE.SILLY && this.state !== PONY_STATE.INTERACT) {
      const w = elapsed * Math.PI * 2 * 11.5;
      const s1 = Math.sin(w + this.animSeed);
      const s2 = Math.sin(w * 1.13 + this.animSeed * 2.1 + 1.3);
      pose.bodyY += s1 * 1.7 * shAmt;
      pose.headBobX += s2 * 1.1 * shAmt;
      pose.headBobY += s1 * 0.8 * shAmt;
      pose.bodyTilt += s2 * 0.022 * shAmt;
      pose.fl1 += s1 * 0.018 * shAmt;
      pose.fr1 -= s1 * 0.018 * shAmt;
    }
  }
}
