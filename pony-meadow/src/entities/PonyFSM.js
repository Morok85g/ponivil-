import { INTERACTION_CFG, PHYSICS, PONY_STATE } from '../config/constants.js';

/**
 * Расширенный конечный автомат (Finite State Machine) поведения пони — 10 состояний!
 *
 * Состояния:
 *  - IDLE     : спокойное стояние (дыхание, подёргивание ушком, взгляд по сторонам, взмах крылышком).
 *               При долгом бездействии плавно переходит в SIT, LIE или одно из 6 SILLY!
 *  - WALK     : спокойный 4-тактный шаг (по всей 2.5D-полянке X и Z).
 *  - TROT     : бодрая грациозная рысь на средние дистанции (обожают Рарити и Пинки!).
 *  - RUN      : быстрый весёлый галоп (у Пинки Пай — фирменные прыжки-пронкинг!).
 *  - JUMP     : прыжок и мягкое приземление.
 *  - FLY      : свободный высокий полёт на крыльях под самый верх экрана (Радуга Дэш и Флаттершай).
 *  - SIT      : уютное сидение на травке или облачке.
 *  - LIE      : отдых лёжа -> дремота -> сладкий сон с облачком Zzz.
 *  - SILLY    : 6 милых анимаций дурачества:
 *                 0 — весёлый прыг-скок
 *                 1 — приветливое махание копытцем
 *                 2 — нюхает цветочек на траве и радостно виляет хвостом
 *                 3 — игривый пируэт (кружение на 360°!)
 *                 4 — весёлый танец-переступание с нотками
 *                 5 — сладкие потягушки / порхание пегаса над травой
 *  - INTERACT : 5 социальных сцен с подругой (общение, игра, обнимашки, дай копытце, ссора -> примирение).
 */

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export class PonyFSM {
  constructor(pony) {
    this.pony = pony;
    this.state = PONY_STATE.IDLE;
    this.stateTime = 0;
    this.nextIdleActionIn = randRange(3.6, 7.6);
    this.idleActionDuration = 0;
    this.sillyVariant = 0;
    this._lastSilly = -1;
  }

  transition(nextState, data = null) {
    if (this.state === nextState && !data?.force) return;
    const prev = this.state;
    this._onExit(prev);
    this.state = nextState;
    this.stateTime = 0;
    this._onEnter(nextState, prev, data);
  }

  _onExit(prev) {
    const p = this.pony;
    if (prev === PONY_STATE.LIE && p.bubble?.icon === 'zzz') {
      p.clearBubble();
    }
    if (prev === PONY_STATE.SILLY) {
      p.expression = 'neutral';
      p.mouth = 'smile';
      p.spinAngle = 0;
    }
  }

  _onEnter(next, _prev, data) {
    const p = this.pony;

    switch (next) {
      case PONY_STATE.IDLE:
        p.expression = 'neutral';
        p.mouth = 'smile';
        this.nextIdleActionIn = randRange(3.6, 7.8);
        break;

      case PONY_STATE.WALK:
        p.expression = 'neutral';
        p.mouth = 'smile';
        break;

      case PONY_STATE.TROT:
        p.expression = p.def.quirks.prefersTrot ? 'happy' : 'neutral';
        p.mouth = 'smile';
        break;

      case PONY_STATE.RUN:
        p.expression = 'excited';
        p.mouth = 'big_smile';
        break;

      case PONY_STATE.JUMP:
        p.expression = 'excited';
        p.mouth = 'big_smile';
        break;

      case PONY_STATE.FLY:
        p.expression = p.id === 'rainbow' ? 'excited' : 'gentle';
        p.mouth = 'smile';
        p.grounded = false;
        p.groundPlatform = null;
        p.hoverTimer = 0;
        break;

      case PONY_STATE.SIT:
        p.target = null;
        p.vx *= 0.2;
        p.vz *= 0.2;
        p.expression = 'gentle';
        p.mouth = 'smile';
        this.idleActionDuration = randRange(5.5, 10.5);
        break;

      case PONY_STATE.LIE:
        p.target = null;
        p.vx *= 0.15;
        p.vz *= 0.15;
        p.expression = 'sleepy';
        p.mouth = 'gentle';
        this.idleActionDuration = randRange(7.5, 13.0);
        break;

      case PONY_STATE.SILLY: {
        p.target = null;
        p.vx *= 0.2;
        p.vz *= 0.2;
        let v;
        if (typeof data?.variant === 'number') {
          v = data.variant;
        } else {
          do {
            v = Math.floor(Math.random() * 6);
          } while (v === this._lastSilly);
        }
        this._lastSilly = v;
        this.sillyVariant = v;
        this.idleActionDuration = v === 3 ? 1.55 : v === 5 ? 3.2 : randRange(2.5, 3.8);
        p.expression = v === 2 || v === 4 || v === 5 ? 'happy' : 'wink';
        p.mouth = v === 5 ? 'wow' : 'big_smile';
        if (v === 3) p.spinAngle = 0;
        break;
      }

      case PONY_STATE.INTERACT:
        p.target = null;
        break;

      default:
        break;
    }
  }

  update(dt, events) {
    this.stateTime += dt;
    const p = this.pony;

    // Радужный рывок Радуги Дэш (по звёздочке): очень быстрый полёт вперёд со шлейфом!
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      const dur = p.dashDuration || 0.62;
      const k = Math.max(0, Math.min(1, p.dashTimer / dur)); // 1 в начале -> 0 в конце
      // Резкий старт и плавное торможение к концу рывка.
      p.vx = p.facing * (p.dashSpeed || 1050) * (0.35 + 0.65 * k);
      p.vz *= Math.exp(-7 * dt);
      p.valt = 140 * k - 30 * (1 - k);
      if (this.state !== PONY_STATE.FLY) this.transition(PONY_STATE.FLY);
      p.grounded = false;
      p.groundPlatform = null;
      p.hoverTimer = 0;
      if (p.dashTrail) {
        const s = p.depthScale || 1;
        p.dashTrail.push({ x: p.x - p.facing * 8 * s, y: p.y - 52 * s, life: 0.55, max: 0.55 });
        if (p.dashTrail.length > 80) p.dashTrail.shift();
      }
      if (p.dashTimer <= 0) {
        p.target = null;
        // Рывок закончен: Радуга красиво опускается на землю.
        p.setState(PONY_STATE.JUMP, { force: true });
        p.valt = Math.max(-80, p.valt);
      }
      return;
    }

    if (this.state === PONY_STATE.INTERACT) {
      const damp = Math.exp(-PHYSICS.groundFriction * 0.7 * dt);
      p.vx *= damp;
      p.vz *= damp;
      return;
    }

    if (p.target) {
      this._updateNavigation(dt, events);
      return;
    }

    // Пегас плавно парит в небе без активной цели (активная пони парит долго — удобно играть!).
    if (this.state === PONY_STATE.FLY) {
      const damp = Math.exp(-4.2 * dt);
      p.vx *= damp;
      p.vz *= damp;
      const bobValt = Math.sin(this.stateTime * 3.0 + p.animSeed) * 20;
      p.valt += (bobValt - p.valt) * (1 - Math.exp(-5.5 * dt));
      p.hoverTimer += dt;
      const maxHover = p.isSelected ? 22 : 5.5;
      if (p.hoverTimer > maxHover) {
        this.transition(PONY_STATE.JUMP);
      }
      return;
    }

    if (!p.grounded) {
      if (this.state !== PONY_STATE.JUMP) {
        this.transition(PONY_STATE.JUMP);
      }
      const airDamp = Math.exp(-PHYSICS.airFriction * dt);
      p.vx *= airDamp;
      p.vz *= airDamp;
      return;
    }

    // Мягкое торможение на полянке.
    const damp = Math.exp(-PHYSICS.groundFriction * dt);
    p.vx *= damp;
    p.vz *= damp;
    if (Math.abs(p.vx) < 3) p.vx = 0;
    if (Math.abs(p.vz) < 3) p.vz = 0;

    if (
      this.state === PONY_STATE.WALK ||
      this.state === PONY_STATE.TROT ||
      this.state === PONY_STATE.RUN ||
      this.state === PONY_STATE.JUMP
    ) {
      this.transition(PONY_STATE.IDLE);
      return;
    }

    // Долгое бездействие -> сидение, лежание или весёлое дурачество!
    if (this.state === PONY_STATE.IDLE) {
      if (this.stateTime >= this.nextIdleActionIn) {
        const roll = Math.random();
        const { sillyChance, sitChance } = p.def.quirks;
        if (roll < sillyChance) {
          this.transition(PONY_STATE.SILLY);
          if (p.isSelected) events.emit('pony:silly', { pony: p, variant: this.sillyVariant });
        } else if (roll < sillyChance + sitChance) {
          this.transition(PONY_STATE.SIT);
        } else {
          this.transition(PONY_STATE.LIE);
        }
      }
      return;
    }

    if (this.state === PONY_STATE.LIE) {
      if (this.stateTime > 3.0 && this.stateTime < this.idleActionDuration - 1.2) {
        p.expression = 'closed_soft';
        if (!p.bubble && this.stateTime > 3.6 && Math.random() < dt * 0.45) {
          p.setBubble('zzz', 2.5, 'thought');
        }
      } else {
        p.expression = 'sleepy';
      }
      if (this.stateTime >= this.idleActionDuration) {
        this.transition(PONY_STATE.IDLE);
      }
      return;
    }

    if (this.state === PONY_STATE.SIT) {
      if (this.stateTime >= this.idleActionDuration) {
        this.transition(PONY_STATE.IDLE);
      }
      return;
    }

    if (this.state === PONY_STATE.SILLY) {
      const v = this.sillyVariant;
      if (v === 0 && p.grounded && Math.abs(this.stateTime - 0.45) < dt * 1.1) {
        p.valt = 310;
        p.grounded = false;
        p.triggerSquash(1.16);
        if (p.isSelected) events.emit('pony:jump', { pony: p, soft: true });
      } else if (v === 3) {
        // Грациозная поза-реверанс (без сплющивания 2D!).
        p.spinAngle = 0;
        if (p.isSelected && Math.abs(this.stateTime - 0.08) < dt * 1.1) {
          events.emit('pony:twirl', { pony: p });
        }
      } else if (v === 4) {
        // Танец: подкидываем маленькую нотку!
        if (p.isSelected && Math.abs(this.stateTime - 0.6) < dt * 1.1) {
          events.emit('pony:dance', { pony: p });
        }
      } else if (v === 5) {
        p.mouth = this.stateTime > 0.9 && this.stateTime < 1.9 ? 'wow' : 'smile';
      }
      if (this.stateTime >= this.idleActionDuration) {
        this.transition(PONY_STATE.IDLE);
      }
    }
  }

  /** Ведёт пони в 2.5D-точку (x, z, alt) или прямо к выбранной подруге для общения! */
  _updateNavigation(dt, events) {
    const p = this.pony;
    const t = p.target;

    // Если игрок отправил пони к конкретной подруге — отслеживаем её актуальную позицию!
    const friend = t.interactWith;
    if (friend) {
      if (friend.location !== p.location) {
        p.target = null;
        return;
      }
      const side = p.x <= friend.x ? -1 : 1;
      t.x = friend.x + side * (INTERACTION_CFG.comfortSpacing * 0.84);
      t.z = friend.z;
      t.alt = p.def.canFly ? friend.alt : Math.min(friend.alt, PHYSICS.maxJumpReachAlt);
      if (p.def.canFly && friend.alt > 50) {
        t.wantFly = true;
      }
    }

    const dx = t.x - p.x;
    const dz = t.z - p.z;
    const dAlt = (t.alt || 0) - p.alt;
    const absDx = Math.abs(dx);
    const absDz = Math.abs(dz);
    const groundDist = Math.hypot(dx, dz / PHYSICS.depthSpeedRatio);
    const speedMul = p.def.quirks.speedFactor;

    if (absDx > 8) {
      p.facing = dx >= 0 ? 1 : -1;
    }

    // Подошли (или подлетели) к двери здания (включая небесный дворец Радуги Дэш!) -> входим / выходим!
    const doorAlt = t.door?.isLiftOnly ? 0 : t.door?.approachAlt || 0;
    if (t.door && absDx < 48 && absDz < 42 && Math.abs(p.alt - doorAlt) < 68) {
      const door = t.door;
      p.target = null;
      p.vx = 0;
      p.vz = 0;
      p.valt = 0;
      events.emit('pony:enterDoor', { pony: p, door });
      return;
    }

    // Подошли (или подлетели) к интерактивному аттракциону (горка, качели, карусель, батут, балансир)!
    if (t.actionProp && absDx < 64 && absDz < 52 && p.alt < 54) {
      const prop = t.actionProp;
      p.target = null;
      p.vx = 0;
      p.vz = 0;
      events.emit('pony:useProp', { pony: p, prop });
      return;
    }

    // Пришли к подруге, которую указала дочка -> сразу запускаем сцену!
    if (friend && absDx < 28 && absDz < 28 && Math.abs(p.alt - friend.alt) < 62) {
      p.target = null;
      p.vx = 0;
      p.vz = 0;
      events.emit('pony:requestInteract', { pony: p, friend });
      return;
    }

    // Если подруга высоко в небе, а к ней бежит наземная пони — останавливаемся под ней и машем/зовём!
    if (friend && !p.def.canFly && friend.alt > 95 && absDx < 36 && absDz < 34 && p.grounded) {
      p.target = null;
      p.triggerJump(events, true);
      p.setBubble('heart', 1.8, 'speech');
      // Приглашаем пегаса спуститься поздороваться!
      if (friend.def.canFly && !friend.interaction) {
        friend.moveTo(p.x + (friend.x >= p.x ? 130 : -130), p.z, 0, {
          wantFly: true,
          interactWith: p,
        });
      }
      return;
    }

    // Полёт для пегасов (если цель в небе/на облаке или пегас уже летит).
    if (p.def.canFly && (t.wantFly || this.state === PONY_STATE.FLY || dAlt > 46)) {
      if (this.state !== PONY_STATE.FLY) {
        this.transition(PONY_STATE.FLY);
        events.emit('pony:takeoff', { pony: p });
      }
      const dist3 = Math.hypot(dx, dz * 1.2, dAlt);
      if (dist3 < 20) {
        p.vx *= 0.45;
        p.vz *= 0.45;
        p.valt *= 0.45;
        p.target = null;
        return;
      }
      const maxFly = PHYSICS.flySpeed * speedMul * (t.run ? 1.26 : 1.0) * (p.windSpeedMul || 1);
      const speed = Math.min(maxFly, dist3 * 4.5);
      const k = 1 - Math.exp(-PHYSICS.flyAccel * dt);
      p.vx += ((dx / dist3) * speed - p.vx) * k;
      p.vz += ((dz / dist3) * speed * 0.8 - p.vz) * k;
      p.valt += ((dAlt / dist3) * speed - p.valt) * k;
      return;
    }

    // Проверка достижения цели на траве / платформе.
    if (absDx < 14 && absDz < 12 && (Math.abs(dAlt) < 36 || (!t.wantJump && p.grounded))) {
      if (t.celebrateJump && p.grounded) {
        p.triggerJump(events, true);
        if (p.def.hasHorn) p.castMagic(events);
      }
      p.target = null;
      return;
    }

    // Спрыгивание вниз с платформы, если цель ниже.
    if (dAlt < -36 && p.grounded && p.groundPlatform) {
      p.dropThroughTimer = PHYSICS.dropThroughDuration;
      p.grounded = false;
      p.groundPlatform = null;
      p.valt = -60;
    }

    // Запрыгивание на платформу, когда подошли поближе по X и Z.
    if (dAlt > 30 && p.grounded) {
      const plat = t.platform;
      const rangeX = plat ? plat.width * 0.62 + 48 : 110;
      if (absDx <= rangeX && absDz <= 46) {
        if (dAlt <= PHYSICS.maxJumpReachAlt + 35) {
          p.triggerJump(events, false);
        } else if (absDx < 24 && absDz < 24) {
          p.triggerJump(events, true);
          if (p.def.hasHorn) p.castMagic(events);
          p.target = null;
          return;
        }
      }
    }

    // Выбор аллюра: шаг -> рысь -> галоп!
    const wantRun = Boolean(t.run) || groundDist > PHYSICS.runDistanceThreshold;
    const wantTrot = !wantRun && (groundDist > PHYSICS.trotDistanceThreshold || (p.def.quirks.prefersTrot && groundDist > 125));
    if (wantRun) t.run = true;

    const baseSpeed = wantRun ? PHYSICS.runSpeed : wantTrot ? PHYSICS.trotSpeed : PHYSICS.walkSpeed;
    const desiredSpeed = baseSpeed * speedMul * (p.windSpeedMul || 1) * Math.max(0.28, Math.min(1, groundDist / 44));
    const norm = Math.hypot(dx, dz / PHYSICS.depthSpeedRatio) || 1;
    const desiredVx = (dx / norm) * desiredSpeed;
    const desiredVz = (dz / norm) * desiredSpeed;

    const accel = 1 - Math.exp(-(p.grounded ? 13.5 : 6.2) * dt);
    p.vx += (desiredVx - p.vx) * accel;
    p.vz += (desiredVz - p.vz) * accel;

    if (p.grounded) {
      const spd = Math.hypot(p.vx, p.vz / PHYSICS.depthSpeedRatio);
      if (wantRun && spd > 225) {
        this.transition(PONY_STATE.RUN);
      } else if ((wantTrot || wantRun) && spd > 142) {
        this.transition(PONY_STATE.TROT);
      } else {
        this.transition(PONY_STATE.WALK);
      }
    } else {
      this.transition(PONY_STATE.JUMP);
    }
  }
}
