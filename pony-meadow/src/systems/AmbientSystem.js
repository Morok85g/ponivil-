import { GROUND_Z_MAX, GROUND_Z_MIN, WORLD_WIDTH } from '../config/constants.js';

/**
 * Живые детали окружения по всему широкому Понивиллю (3840 px):
 * 10 порхающих бабочек, пушинки/лепестки/светлячки, дымок из трубы домика
 * и сладко-розовые облачка из трубы Сахарного уголка, а также падающие яблоки!
 */

export class AmbientSystem {
  constructor() {
    const bfColors = [
      ['#ff9ec9', '#ff5ea8'],
      ['#fff07a', '#f7b731'],
      ['#8be0ff', '#38a9e8'],
      ['#d6a3ff', '#9c5be8'],
      ['#9ef2c2', '#3bbd7c'],
    ];
    this.butterflies = Array.from({ length: 44 }, (_, i) => {
      const homeX = 240 + i * 452;
      return {
        x: homeX,
        y: 300 + (i % 3) * 85,
        homeX,
        vx: 26 * (i % 2 === 0 ? 1 : -1),
        vy: 0,
        targetX: homeX + (Math.random() - 0.5) * 280,
        targetY: 220 + Math.random() * 290,
        phase: Math.random() * Math.PI * 2,
        colors: bfColors[i % bfColors.length],
        timer: 1 + Math.random() * 3,
        spinBoost: 0,
      };
    });
    // Бабочки видны по умолчанию (этап 0: переключатель в меню «Действия»).
    this.butterfliesVisible = true;

    this.motes = Array.from({ length: 215 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: 80 + Math.random() * (GROUND_Z_MAX - 90),
      phase: Math.random() * Math.PI * 2,
      speed: 10 + Math.random() * 18,
      size: 2.2 + Math.random() * 2.8,
    }));

    this.smoke = [];
    this._smokeTimer = 0;
    this.fallenApples = [];
    this._outdoorPonies = [];
    this._moteSprite = null;
  }

  /** Один закешированный спрайт ночной пылинки-светлячка (радиальный градиент рисуем один раз). */
  _getMoteSprite() {
    if (this._moteSprite) return this._moteSprite;
    const size = 128;
    const r = size / 2;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const c = cv.getContext('2d');
    const grad = c.createRadialGradient(r, r, r * 0.03, r, r, r);
    grad.addColorStop(0, 'rgba(255, 250, 175, 1)');
    grad.addColorStop(0.4, 'rgba(255, 232, 110, 0.45)');
    grad.addColorStop(1, 'rgba(255, 232, 110, 0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, size, size);
    this._moteSprite = cv;
    return cv;
  }

  dropApple(x, y, groundZ = 568) {
    if (this.fallenApples.length >= 10) this.fallenApples.shift();
    this.fallenApples.push({
      x,
      y,
      groundZ: Math.max(GROUND_Z_MIN + 10, Math.min(GROUND_Z_MAX - 24, groundZ + 12 + Math.random() * 34)),
      vx: (Math.random() - 0.5) * 95,
      vy: -60 - Math.random() * 55,
      rot: 0,
      vrot: (Math.random() - 0.5) * 4,
      life: 0,
      maxLife: 16,
    });
  }

  /** Подзывает ближайших бабочек в нежный хоровод (фирменный трюк Флаттершай!). */
  callButterflies(x, y) {
    if (!this.butterfliesVisible) return;
    const sorted = [...this.butterflies].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, 5);
    sorted.forEach((b, i) => {
      const a = (i / sorted.length) * Math.PI * 2;
      b.targetX = x + Math.cos(a) * 68;
      b.targetY = Math.max(120, y - 88 + Math.sin(a) * 40);
      b.timer = 4.6;
      b.spinBoost = 1.0;
    });
  }

  hitTestButterfly(x, y) {
    if (!this.butterfliesVisible) return null;
    for (const b of this.butterflies) {
      if (Math.hypot(x - b.x, y - b.y) < 36) return b;
    }
    return null;
  }

  update(dt, elapsed, ponies, particles, nightFactor, onAppleCollected = null) {
    // Список уличных пони собираем один раз за кадр для всех бабочек.
    const outdoorPonies = this._outdoorPonies;
    outdoorPonies.length = 0;
    for (const pony of ponies) {
      if (pony.location === 'outdoor') outdoorPonies.push(pony);
    }
    for (const b of this.butterflies) {
      b.phase += dt * (11 + b.spinBoost * 10);
      if (b.spinBoost > 0) b.spinBoost = Math.max(0, b.spinBoost - dt * 1.4);
      b.timer -= dt;
      if (b.timer <= 0) {
        b.targetX = Math.max(110, Math.min(WORLD_WIDTH - 110, b.homeX + (Math.random() - 0.5) * 440));
        b.targetY = 170 + Math.random() * 360;
        b.timer = 2.6 + Math.random() * 4.2;
      }
      for (const pony of outdoorPonies) {
        const dx = b.x - pony.x;
        const dy = b.y - (pony.y - 75);
        const d2 = dx * dx + dy * dy;
        if (d2 < 6084 && d2 > 1) {
          const d = Math.sqrt(d2);
          b.vx += (dx / d) * 140 * dt;
          b.vy -= 120 * dt;
        }
      }
      const k = 1 - Math.exp(-1.9 * dt);
      b.vx += ((b.targetX - b.x) * 1.15 - b.vx) * k;
      b.vy += ((b.targetY - b.y) * 1.15 + Math.sin(elapsed * 4 + b.phase) * 26 - b.vy) * k;
      const spd = Math.hypot(b.vx, b.vy);
      if (spd > 135) {
        b.vx = (b.vx / spd) * 135;
        b.vy = (b.vy / spd) * 135;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    for (const m of this.motes) {
      m.x += Math.sin(elapsed * 0.7 + m.phase) * m.speed * dt;
      m.y += Math.cos(elapsed * 0.9 + m.phase * 1.3) * m.speed * 0.55 * dt - (1 - nightFactor) * 4 * dt;
      if (m.y < 60) m.y = GROUND_Z_MAX - 10;
      if (m.y > GROUND_Z_MAX + 15) m.y = 90;
      if (m.x < 0) m.x = WORLD_WIDTH;
      if (m.x > WORLD_WIDTH) m.x = 0;
    }

    // Дымок из труб: Домик Флаттершай (2004), домик Понивилля (6662) и Сахарный уголок (9532, розовый!).
    this._smokeTimer -= dt;
    if (this._smokeTimer <= 0) {
      this._smokeTimer = 0.95;
      this.smoke.push({ x: 3284, y: 208, r: 6, life: 0, dur: 4.4, drift: Math.random() * 2, pink: false });
      this.smoke.push({ x: 9660, y: 218, r: 6, life: 0, dur: 4.2, drift: Math.random() * 2 + 0.5, pink: false });
      this.smoke.push({ x: 10540, y: 212, r: 5.5, life: 0, dur: 4.0, drift: Math.random() * 2 + 0.2, pink: false });
      this.smoke.push({ x: 13408, y: 212, r: 7.5, life: 0, dur: 3.9, drift: Math.random() * 2 + 1, pink: true });
    }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.life += dt;
      if (s.life >= s.dur) {
        this.smoke.splice(i, 1);
        continue;
      }
      s.y -= 18 * dt;
      s.x += (10 + Math.sin(elapsed * 1.4 + s.drift) * 7) * dt;
      s.r += 4.0 * dt;
    }

    // Падающие яблоки.
    for (let i = this.fallenApples.length - 1; i >= 0; i--) {
      const a = this.fallenApples[i];
      a.life += dt;
      if (a.life >= a.maxLife) {
        this.fallenApples.splice(i, 1);
        continue;
      }
      a.vy += 980 * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.vrot * dt;
      if (a.y >= a.groundZ - 6) {
        a.y = a.groundZ - 6;
        if (Math.abs(a.vy) > 95) {
          a.vy = -a.vy * 0.42;
          a.vx *= 0.72;
          a.vrot *= 0.65;
          particles.spawnDust(a.x, a.groundZ, 2, '#d8f0c0', 0.6);
        } else {
          a.vy = 0;
          a.vx *= 0.85;
          a.vrot *= 0.85;
        }
      }
      if (a.life > 0.6 && a.life < a.maxLife - 1) {
        for (const pony of ponies) {
          if (pony.location !== 'outdoor') continue;
          if (Math.hypot(pony.x - a.x, pony.z - a.groundZ) < 58 && pony.alt < 30 && !pony.bubble && pony.state !== 'interact') {
            pony.setBubble('apple', 1.8, 'speech');
            pony.expression = 'happy';
            particles.spawnSparkles(a.x, a.y - 10, 6, '#ffea70', 65);
            if (onAppleCollected) onAppleCollected(pony, a.x, a.y);
            a.life = a.maxLife - 0.35;
            break;
          }
        }
      }
    }
  }

  renderSmoke(ctx, nightFactor) {
    for (const s of this.smoke) {
      const t = s.life / s.dur;
      const alpha = (t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8) * (s.pink ? 0.38 : 0.28 + nightFactor * 0.14);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = s.pink ? (nightFactor > 0.5 ? '#f0a8d0' : '#ffd1e8') : nightFactor > 0.5 ? '#d8e0ff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  renderForeground(ctx, elapsed, nightFactor, sunsetFactor, viewLeft, viewRight) {
    for (const a of this.fallenApples) {
      if (a.x < viewLeft - 40 || a.x > viewRight + 40) continue;
      const fade = a.maxLife - a.life < 0.5 ? (a.maxLife - a.life) / 0.5 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.fillStyle = '#e63333';
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9494';
      ctx.beginPath();
      ctx.ellipse(-3.5, -3.2, 2.5, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ec947';
      ctx.beginPath();
      ctx.ellipse(4, -10.5, 4.5, 2.5, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const bfAlpha = Math.max(0, 1 - nightFactor * 1.15);
    if (this.butterfliesVisible && bfAlpha > 0.02) {
      for (const b of this.butterflies) {
        if (b.x < viewLeft - 40 || b.x > viewRight + 40) continue;
        const flap = Math.abs(Math.sin(b.phase));
        const dir = b.vx >= 0 ? 1 : -1;
        ctx.save();
        ctx.globalAlpha = bfAlpha;
        ctx.translate(b.x, b.y);
        ctx.scale(dir, 1);
        ctx.fillStyle = b.colors[0];
        ctx.strokeStyle = b.colors[1];
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(-2, -4 * flap - 1, 7.5, 5.5 * flap + 1.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-3, 2 * flap + 1, 5, 3.8 * flap + 1.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5c4b6e';
        ctx.beginPath();
        ctx.ellipse(1, 0, 4.5, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (const m of this.motes) {
      if (m.x < viewLeft - 40 || m.x > viewRight + 40) continue;
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 3.1 + m.phase * 2.1);
      ctx.save();
      if (nightFactor > 0.35) {
        const a = Math.min(1, (nightFactor - 0.35) / 0.65) * twinkle;
        const R = m.size * 4.2;
        ctx.globalAlpha = a;
        ctx.drawImage(this._getMoteSprite(), m.x - R, m.y - R, R * 2, R * 2);
      } else {
        ctx.globalAlpha = twinkle * (0.42 + sunsetFactor * 0.25);
        ctx.fillStyle = sunsetFactor > 0.3 ? '#ffd6e6' : '#ffffff';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
