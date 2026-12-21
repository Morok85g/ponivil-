import { INTERACTION_CFG, INTERACTION_TYPE, PONY_STATE } from '../config/constants.js';

/**
 * Система социальных взаимодействий (Бета 2 — 5 разнообразных сцен!).
 *
 *  1. CHAT     — дружеское общение (обмен любимыми иконками, кивки, смех, сердечки).
 *  2. PLAY     — весёлая игра с подпрыгиваниями, нотками и мыльными пузырями!
 *  3. NUZZLE   — нежные обнимашки «носик к носику» с закрытыми глазками и облаком сердечек!
 *  4. HOOFBUMP — радостное «дай копытце!» (брохуф) с золотой вспышкой звёздочек!
 *  5. TIFF     — добрая мультяшная ссора (надутые щёчки, топанье, тучка) -> пульсирующее
 *                сердечко примирения над головами (нажми — и они сразу помирятся!).
 *
 * Когда дочка специально тапает по другой пони, активная пони бежит к ней и запускает
 * startDirectInteraction() — без ожидания перезарядки!
 */

function pairKey(a, b) {
  return a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class InteractionSystem {
  constructor() {
    this.activeScenes = [];
    this.pairCooldowns = new Map();
    this._lastDirectType = null;
  }

  cancelForPony(pony) {
    for (let i = this.activeScenes.length - 1; i >= 0; i--) {
      const scene = this.activeScenes[i];
      if (scene.a === pony || scene.b === pony) {
        this._endScene(scene, i, false);
      }
    }
  }

  /**
   * Запускает взаимодействие немедленно (когда дочка отправила выбранную пони к подруге!).
   * Игнорирует кулдаун и предпочитает весёлые/разнообразные сцены.
   */
  startDirectInteraction(a, b, events) {
    if (!a || !b || a === b) return false;
    this.cancelForPony(a);
    this.cancelForPony(b);

    // Если пегас приземлялся — переводим на одну высоту с подругой.
    if (a.state === PONY_STATE.FLY && b.grounded && b.alt <= 5) {
      a.alt = 0;
      a.valt = 0;
      a.grounded = true;
    }

    // Выбираем свежую сцену, чтобы не повторяться два раза подряд!
    let type = this._pickSceneType();
    for (let tries = 0; tries < 4 && type === this._lastDirectType; tries++) {
      type = this._pickSceneType();
    }
    this._lastDirectType = type;

    this._startScene(a, b, events, type);
    return true;
  }

  /** Проверяет тап по пульсирующему сердечку примирения во время доброй ссоры. */
  tryTapMakeupHeart(worldX, worldY, events, activeLocation = 'outdoor') {
    for (const scene of this.activeScenes) {
      if (scene.a.location !== activeLocation) continue;
      if (scene.type !== INTERACTION_TYPE.TIFF || scene.phase !== 'tiff') continue;
      const hx = (scene.a.x + scene.b.x) * 0.5;
      const hy = Math.min(scene.a.y, scene.b.y) - 150;
      if (Math.hypot(worldX - hx, worldY - hy) < 62) {
        this._triggerMakeup(scene, events, true);
        return true;
      }
    }
    return false;
  }

  update(dt, ponies, events) {
    for (const [key, remaining] of this.pairCooldowns.entries()) {
      const next = remaining - dt;
      if (next <= 0) this.pairCooldowns.delete(key);
      else this.pairCooldowns.set(key, next);
    }

    for (let i = this.activeScenes.length - 1; i >= 0; i--) {
      const scene = this.activeScenes[i];
      this._updateScene(scene, dt, events);
      if (scene.done) this._endScene(scene, i, true);
    }

    // До 3 одновременных сцен на весь широкий мир (3 зоны).
    if (this.activeScenes.length >= 3) return;

    for (let i = 0; i < ponies.length; i++) {
      const a = ponies[i];
      if (!this._isAvailable(a)) continue;

      for (let j = i + 1; j < ponies.length; j++) {
        const b = ponies[j];
        if (!this._isAvailable(b) || a.location !== b.location) continue;

        const key = pairKey(a, b);
        if (this.pairCooldowns.has(key)) continue;

        const dx = Math.abs(a.x - b.x);
        const dz = Math.abs(a.z - b.z);
        const dAlt = Math.abs(a.alt - b.alt);
        if (
          dx <= INTERACTION_CFG.triggerRadiusX &&
          dz <= INTERACTION_CFG.triggerRadiusZ &&
          dAlt <= INTERACTION_CFG.triggerMaxAltDiff
        ) {
          // Если активная пони бежит мимо по команде игрока — не перехватываем!
          if (a.isSelected && a.target?.fromPlayer && !a.target.interactWith && Math.abs(a.target.x - a.x) > 85) {
            continue;
          }
          if (b.isSelected && b.target?.fromPlayer && !b.target.interactWith && Math.abs(b.target.x - b.x) > 85) {
            continue;
          }

          this._startScene(a, b, events, this._pickSceneType());
          if (this.activeScenes.length >= 3) return;
          break;
        }
      }
    }
  }

  _isAvailable(pony) {
    if (pony.interaction || pony.interactionCooldown > 0) return false;
    if (pony.ride || pony.target?.actionProp) return false;
    if (!pony.grounded) return false;
    if (pony.state === PONY_STATE.LIE && pony.stateTime > 3) return false;
    if (pony.state === PONY_STATE.FLY || pony.state === PONY_STATE.JUMP) return false;
    if (pony.target?.interactWith) return false;
    return true;
  }

  _pickSceneType() {
    const r = Math.random();
    if (r < 0.22) return INTERACTION_TYPE.CHAT;
    if (r < 0.38) return INTERACTION_TYPE.PLAY;
    if (r < 0.52) return INTERACTION_TYPE.NUZZLE;
    if (r < 0.66) return INTERACTION_TYPE.HOOFBUMP;
    if (r < 0.79) return INTERACTION_TYPE.DANCE;
    if (r < 0.91) return INTERACTION_TYPE.SHARE;
    return INTERACTION_TYPE.TIFF;
  }

  _startScene(a, b, events, type) {
    const durMap = {
      [INTERACTION_TYPE.CHAT]: 5.4,
      [INTERACTION_TYPE.PLAY]: 5.2,
      [INTERACTION_TYPE.NUZZLE]: 4.4,
      [INTERACTION_TYPE.HOOFBUMP]: 4.2,
      [INTERACTION_TYPE.DANCE]: 5.2,
      [INTERACTION_TYPE.SHARE]: 4.6,
      [INTERACTION_TYPE.TIFF]: 7.6,
    };
    const scene = {
      type,
      a,
      b,
      timer: 0,
      step: 0,
      phase: type,
      duration: durMap[type] || 5.0,
      speaker: Math.random() < 0.5 ? 'a' : 'b',
      midZ: (a.z + b.z) * 0.5,
      done: false,
      makeupTriggered: false,
    };

    if (a.x <= b.x) {
      a.facing = 1;
      b.facing = -1;
    } else {
      a.facing = -1;
      b.facing = 1;
    }

    a.interaction = { scene, subState: type, isSpeaker: scene.speaker === 'a' };
    b.interaction = { scene, subState: type, isSpeaker: scene.speaker === 'b' };
    a.setState(PONY_STATE.INTERACT, { force: true });
    b.setState(PONY_STATE.INTERACT, { force: true });

    this.activeScenes.push(scene);
    events.emit('interaction:start', { scene, type, a, b });
    this._fireStep(scene, events);
  }

  _triggerMakeup(scene, events, byPlayer) {
    if (scene.makeupTriggered) return;
    scene.makeupTriggered = true;
    scene.phase = 'makeup';
    scene.timer = scene.duration - 2.3;

    const { a, b } = scene;
    if (a.x <= b.x) {
      a.facing = 1;
      b.facing = -1;
    } else {
      a.facing = -1;
      b.facing = 1;
    }
    a.interaction.subState = 'makeup';
    b.interaction.subState = 'makeup';
    a.expression = 'happy';
    b.expression = 'happy';
    a.mouth = 'big_smile';
    b.mouth = 'big_smile';
    a.setBubble('heart', 2.0, 'speech');
    b.setBubble('heart', 2.0, 'speech');

    const mx = (a.x + b.x) * 0.5;
    const my = Math.min(a.y, b.y) - 98;
    events.emit('interaction:makeup', { x: mx, y: my, byPlayer, a, b });
  }

  _fireStep(scene, events) {
    const { a, b, type, step } = scene;
    const mx = (a.x + b.x) * 0.5;
    const my = Math.min(a.y, b.y) - 96;

    if (type === INTERACTION_TYPE.CHAT) {
      if (step === 0 || step === 1) {
        if (step === 1) {
          scene.speaker = scene.speaker === 'a' ? 'b' : 'a';
          a.interaction.isSpeaker = scene.speaker === 'a';
          b.interaction.isSpeaker = scene.speaker === 'b';
        }
        const speaker = scene.speaker === 'a' ? a : b;
        const listener = scene.speaker === 'a' ? b : a;
        speaker.expression = 'happy';
        speaker.mouth = 'chat';
        listener.expression = step === 0 ? 'neutral' : 'happy';
        listener.mouth = 'smile';
        speaker.setBubble(pickRandom(speaker.def.favoriteIcons), 1.85, 'speech');
        events.emit('interaction:chat', { pony: speaker });
      } else if (step === 2) {
        a.expression = 'happy';
        b.expression = 'happy';
        a.mouth = 'big_smile';
        b.mouth = 'big_smile';
        a.setBubble('heart', 1.6, 'speech');
        b.setBubble('heart', 1.6, 'speech');
        events.emit('interaction:hearts', { x: mx, y: my, count: 6 });
      }
    } else if (type === INTERACTION_TYPE.PLAY) {
      if (step === 0) {
        a.expression = 'happy';
        b.expression = 'happy';
        a.mouth = 'big_smile';
        b.mouth = 'big_smile';
        a.setBubble(pickRandom(['music', 'balloon', 'star', 'butterfly', 'rainbow']), 1.9, 'speech');
        b.setBubble('music', 1.9, 'speech');
        events.emit('interaction:play', { x: mx, y: my, pony: a });
      } else if (step === 1) {
        a.expression = 'wink';
        b.expression = 'happy';
        events.emit('interaction:play', { x: mx, y: my - 10, pony: b });
        if (a.def.hasHorn) a.castMagic(events);
        if (b.def.hasHorn) b.castMagic(events);
        const dragon = a.id === 'spike' ? a : b.id === 'spike' ? b : null;
        const friend = dragon === a ? b : a;
        if (dragon) {
          dragon.fireBreathTimer = 0.72;
          dragon.mouth = 'wow';
          dragon.expression = 'excited';
          dragon.setBubble('sparkle', 1.4, 'speech');
          friend.expression = 'excited';
          friend.setBubble('star', 1.4, 'thought');
          events.emit('interaction:dragonfire', { pony: dragon, friend });
        }
      } else if (step === 2) {
        a.expression = 'happy';
        b.expression = 'happy';
        a.setBubble('sparkle', 1.5, 'speech');
        b.setBubble('heart', 1.5, 'speech');
        events.emit('interaction:hearts', { x: mx, y: my, count: 8 });
      }
    } else if (type === INTERACTION_TYPE.NUZZLE) {
      if (step === 0) {
        a.expression = 'happy';
        b.expression = 'happy';
        a.mouth = 'gentle';
        b.mouth = 'gentle';
        a.setBubble('heart', 2.4, 'speech');
        events.emit('interaction:nuzzle', { x: mx, y: my - 10 });
      } else if (step === 1) {
        b.setBubble('heart', 2.0, 'speech');
        events.emit('interaction:hearts', { x: mx, y: my - 18, count: 10 });
      }
    } else if (type === INTERACTION_TYPE.HOOFBUMP) {
      if (step === 0) {
        a.expression = 'excited';
        b.expression = 'excited';
        a.mouth = 'big_smile';
        b.mouth = 'big_smile';
        a.setBubble('star', 1.6, 'speech');
        b.setBubble('sparkle', 1.6, 'speech');
        events.emit('interaction:hoofbump', { x: mx, y: my + 24 });
      } else if (step === 1) {
        a.expression = 'wink';
        b.expression = 'happy';
        a.setBubble('rainbow', 1.8, 'speech');
        events.emit('interaction:hoofbump', { x: mx, y: my + 18 });
      }
    } else if (type === INTERACTION_TYPE.DANCE) {
      a.interaction.subState = 'play';
      b.interaction.subState = 'play';
      if (step === 0 || step === 1) {
        a.expression = 'excited';
        b.expression = 'excited';
        a.mouth = 'big_smile';
        b.mouth = 'big_smile';
        a.setBubble('music', 1.8, 'speech');
        b.setBubble(step === 0 ? 'confetti' : 'music', 1.8, 'speech');
        events.emit('interaction:play', { x: mx, y: my, pony: step === 0 ? a : b, a, b });
      } else {
        a.setBubble('star', 1.5, 'speech');
        b.setBubble('heart', 1.5, 'speech');
        events.emit('interaction:hearts', { x: mx, y: my, count: 10, a, b });
      }
    } else if (type === INTERACTION_TYPE.SHARE) {
      a.interaction.subState = 'chat';
      b.interaction.subState = 'chat';
      if (step === 0) {
        a.expression = 'happy';
        b.expression = 'excited';
        a.setBubble(pickRandom(['cupcake', 'apple', 'flower']), 2.0, 'speech');
        b.setBubble('sparkle', 1.5, 'thought');
        events.emit('interaction:chat', { pony: a, a, b });
      } else {
        a.expression = 'wink';
        b.expression = 'happy';
        a.setBubble('heart', 1.8, 'speech');
        b.setBubble('heart', 1.8, 'speech');
        events.emit('interaction:hearts', { x: mx, y: my, count: 9, a, b });
      }
    } else if (type === INTERACTION_TYPE.TIFF) {
      if (step === 0) {
        a.expression = 'pout';
        b.expression = 'pout';
        a.mouth = 'pout';
        b.mouth = 'pout';
        a.setBubble('storm', 1.9, 'speech');
        events.emit('interaction:tiff', { x: mx, y: my });
      } else if (step === 1) {
        b.setBubble('grump', 1.8, 'speech');
        events.emit('interaction:tiff', { x: mx, y: my });
      } else if (step === 2) {
        if (a.x <= b.x) {
          a.facing = -1;
          b.facing = 1;
        } else {
          a.facing = 1;
          b.facing = -1;
        }
        a.setBubble('question', 1.2, 'thought');
        b.setBubble('question', 1.2, 'thought');
      } else if (step === 3 && !scene.makeupTriggered) {
        this._triggerMakeup(scene, events, false);
      }
    }
  }

  _updateScene(scene, dt, events) {
    scene.timer += dt;
    const { a, b, type } = scene;

    // Плавно выравниваем обе пони по одной глубине Z, чтобы они стояли прямо напротив друг друга!
    const zK = 1 - Math.exp(-6.0 * dt);
    a.z += (scene.midZ - a.z) * zK;
    b.z += (scene.midZ - b.z) * zK;

    // Комфортное расстояние (чуть ближе при обнимашках и брохуфе!).
    const desired =
      type === INTERACTION_TYPE.NUZZLE || type === INTERACTION_TYPE.HOOFBUMP
        ? INTERACTION_CFG.closeSpacing
        : INTERACTION_CFG.comfortSpacing;
    const dx = b.x - a.x;
    const dist = Math.abs(dx);
    if (Math.abs(dist - desired) > 4) {
      const shift = (desired - dist) * (1 - Math.exp(-5.0 * dt)) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      a.x -= sign * shift;
      b.x += sign * shift;
    }

    const schedule =
      type === INTERACTION_TYPE.TIFF
        ? [0, 1.55, 3.25, 4.9]
        : type === INTERACTION_TYPE.NUZZLE || type === INTERACTION_TYPE.HOOFBUMP
          ? [0, 1.85]
          : [0, 1.85, 3.65];

    const nextIdx = scene.step + 1;
    if (nextIdx < schedule.length && scene.timer >= schedule[nextIdx]) {
      scene.step = nextIdx;
      if (!(type === INTERACTION_TYPE.TIFF && scene.makeupTriggered && scene.step < 3)) {
        this._fireStep(scene, events);
      }
    }

    if (scene.timer >= scene.duration) scene.done = true;
  }

  _endScene(scene, index, completedNaturally) {
    const { a, b } = scene;
    this.activeScenes.splice(index, 1);

    const cd = completedNaturally ? INTERACTION_CFG.ponyCooldown : 3.5;
    a.interaction = null;
    b.interaction = null;
    a.interactionCooldown = cd;
    b.interactionCooldown = cd;
    this.pairCooldowns.set(pairKey(a, b), completedNaturally ? INTERACTION_CFG.pairCooldown : 6);

    if (a.state === PONY_STATE.INTERACT) a.setState(PONY_STATE.IDLE);
    if (b.state === PONY_STATE.INTERACT) b.setState(PONY_STATE.IDLE);

    if (!completedNaturally) {
      const clearIcons = new Set(['storm', 'grump', 'question']);
      if (a.bubble && clearIcons.has(a.bubble.icon)) a.clearBubble();
      if (b.bubble && clearIcons.has(b.bubble.icon)) b.clearBubble();
    }
  }

  /** Пульсирующее сердечко примирения между поссорившимися пони. */
  renderPrompts(ctx, elapsed, activeLocation = 'outdoor') {
    for (const scene of this.activeScenes) {
      if (scene.a.location !== activeLocation) continue;
      if (scene.type !== INTERACTION_TYPE.TIFF || scene.phase !== 'tiff') continue;
      const hx = (scene.a.x + scene.b.x) * 0.5;
      const hy = Math.min(scene.a.y, scene.b.y) - 150 + Math.sin(elapsed * 4.5) * 4;
      const pulse = 1 + Math.sin(elapsed * 6.5) * 0.14;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#ff69a8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const s = 12.5;
      ctx.fillStyle = '#ff4d94';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 1.05, -s * 0.95, 0, -s * 0.3);
      ctx.bezierCurveTo(s * 1.05, -s * 0.95, s * 1.15, -s * 0.1, 0, s * 0.65);
      ctx.fill();

      ctx.fillStyle = '#ffb8d6';
      ctx.beginPath();
      ctx.ellipse(-4.2, -3.6, 2.3, 1.5, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
