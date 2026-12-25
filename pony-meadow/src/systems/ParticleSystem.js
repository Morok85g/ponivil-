/**
 * Система частиц (Бета 2):
 *  - кольца от тапа (обычные + двойное дружеское кольцо при отправке к подруге);
 *  - радужное кольцо-вспышка (мини-звуковая радуга Радуги Дэш!);
 *  - переливающиеся мыльные пузыри (во время игры);
 *  - улетающие вверх праздничные воздушные шарики (трюк Пинки Пай!);
 *  - искорки, сердечки, бриллианты Рарити, конфетти, радужный шлейф, нотки, пылинки, листочки.
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.ripples = [];
    this.poppables = [];
    this.maxParticles = 280;
    this._bubbleSprite = null;
  }

  /** Один закешированный спрайт мыльного пузыря (радиальный градиент рисуем один раз). */
  _getBubbleSprite() {
    if (this._bubbleSprite) return this._bubbleSprite;
    const size = 256;
    const r = 126;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const c = cv.getContext('2d');
    const grad = c.createRadialGradient(size / 2 - r * 0.3, size / 2 - r * 0.3, r * 0.04, size / 2, size / 2, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.78)');
    grad.addColorStop(0.55, 'rgba(170,240,255,0.34)');
    grad.addColorStop(0.85, 'rgba(255,180,240,0.44)');
    grad.addColorStop(1, 'rgba(255,255,255,0.88)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    c.fill();
    this._bubbleSprite = cv;
    return cv;
  }

  /** Выпускает крупные шарики или мыльные пузыри, которые дочка может лопать пальчиком! */
  spawnPoppables(kind, x, y, count = 7) {
    const cols = ['#ff5983', '#ffd644', '#66d9ff', '#b388ff', '#6be07d', '#ff924c', '#ff85c0'];
    for (let i = 0; i < count; i++) {
      if (this.poppables.length >= 28) this.poppables.shift();
      const spread = (i - (count - 1) * 0.5) * 44 + (Math.random() - 0.5) * 24;
      this.poppables.push({
        kind, // 'balloon' | 'bubble'
        x: x + spread * 0.35,
        y: y - 12 - Math.random() * 18,
        vx: spread * 1.15,
        vy: kind === 'balloon' ? -(55 + Math.random() * 45) : -(36 + Math.random() * 34),
        r: kind === 'balloon' ? 23 + Math.random() * 6 : 21 + Math.random() * 9,
        color: cols[Math.floor(Math.random() * cols.length)],
        phase: Math.random() * Math.PI * 2,
        life: 0,
        duration: 11 + Math.random() * 4,
      });
    }
  }

  /** Проверяет тап по шарику/пузырю — лопает его с искрами и конфетти! */
  tryPop(wx, wy) {
    for (let i = this.poppables.length - 1; i >= 0; i--) {
      const b = this.poppables[i];
      if (Math.hypot(wx - b.x, wy - b.y) <= b.r + 16) {
        this.poppables.splice(i, 1);
        this.spawnTapRipple(b.x, b.y, b.kind === 'balloon' ? b.color : '#a8f0ff', false);
        if (b.kind === 'balloon') {
          this.spawnConfetti(b.x, b.y, 16);
          this.spawnSparkles(b.x, b.y, 10, '#ffe066', 110);
        } else {
          this.spawnSparkles(b.x, b.y, 12, '#a8f0ff', 95);
        }
        return b;
      }
    }
    return null;
  }

  _push(p) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  spawnTapRipple(x, y, color = '#ffe066', isFriendTarget = false) {
    this.ripples.push({
      x,
      y,
      r: 8,
      maxR: isFriendTarget ? 72 : 52,
      life: 0,
      duration: isFriendTarget ? 0.62 : 0.46,
      color,
      rainbow: false,
      double: isFriendTarget,
    });
    const count = isFriendTarget ? 6 : 5;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 48 + Math.random() * 52;
      this._push({
        kind: isFriendTarget && i % 2 === 0 ? 'heart' : 'sparkle',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 16,
        size: 6 + Math.random() * 4,
        color: i % 2 === 0 ? color : '#ffffff',
        life: 0,
        duration: 0.48 + Math.random() * 0.22,
        gravity: 20,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 4,
      });
    }
  }

  /** Расширяющееся радужное кольцо — фирменный трюк Радуги Дэш! */
  spawnRainboomRing(x, y) {
    this.ripples.push({
      x,
      y,
      r: 16,
      maxR: 155,
      life: 0,
      duration: 0.72,
      color: '#ffffff',
      rainbow: true,
      double: false,
    });
  }

  spawnDust(x, y, count = 3, color = '#e8f5dc', scale = 1) {
    for (let i = 0; i < count; i++) {
      this._push({
        kind: 'puff',
        x: x + (Math.random() - 0.5) * 18,
        y: y - 4 + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 62 * scale,
        vy: -18 - Math.random() * 36 * scale,
        size: (5 + Math.random() * 5) * scale,
        color,
        life: 0,
        duration: 0.42 + Math.random() * 0.24,
        gravity: -16,
        rot: 0,
        vrot: 0,
      });
    }
  }

  spawnHearts(x, y, count = 8, colors = ['#ff69a8', '#ff9ec9', '#ffd166', '#ff4d8d']) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
      const spd = 55 + Math.random() * 95;
      this._push({
        kind: 'heart',
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 8 + Math.random() * 7,
        color: colors[i % colors.length],
        life: 0,
        duration: 1.0 + Math.random() * 0.55,
        gravity: -28,
        rot: (Math.random() - 0.5) * 0.4,
        vrot: (Math.random() - 0.5) * 1.2,
      });
    }
  }

  spawnSparkles(x, y, count = 10, color = '#f062b8', spread = 110) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * spread;
      this._push({
        kind: 'sparkle',
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 18,
        size: 5 + Math.random() * 7,
        color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? color : '#fff08a',
        life: 0,
        duration: 0.65 + Math.random() * 0.45,
        gravity: 22,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 5,
      });
    }
  }

  /** Переливающиеся мыльные пузыри для весёлой игры! */
  spawnBubbles(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this._push({
        kind: 'bubble',
        x: x + (Math.random() - 0.5) * 70,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 42,
        vy: -55 - Math.random() * 48,
        size: 8 + Math.random() * 8,
        color: i % 2 === 0 ? '#b8f2ff' : '#ffd1f3',
        life: 0,
        duration: 1.8 + Math.random() * 1.1,
        gravity: -14,
        rot: Math.random() * Math.PI * 2,
        vrot: 0,
      });
    }
  }

  /** Праздничные воздушные шарики Пинки Пай! */
  spawnBalloons(x, y, count = 3) {
    const palette = ['#ffea47', '#5ec8ff', '#ff63a5'];
    for (let i = 0; i < count; i++) {
      this._push({
        kind: 'balloon',
        x: x + (i - 1) * 26,
        y: y - 10,
        vx: (i - 1) * 22 + (Math.random() - 0.5) * 16,
        vy: -95 - Math.random() * 35,
        size: 13 + Math.random() * 3,
        color: palette[i % palette.length],
        life: 0,
        duration: 2.8 + Math.random() * 0.8,
        gravity: -18,
        rot: (i - 1) * 0.14,
        vrot: (Math.random() - 0.5) * 0.3,
      });
    }
  }

  spawnConfetti(x, y, count = 18) {
    const palette = ['#ff4d94', '#ffea47', '#4dc9ff', '#6ee06e', '#b56bff', '#ff8c42'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
      const spd = 90 + Math.random() * 165;
      this._push({
        kind: 'confetti',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        size: 5 + Math.random() * 4,
        color: palette[i % palette.length],
        life: 0,
        duration: 1.15 + Math.random() * 0.6,
        gravity: 240,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
      });
    }
  }

  spawnDiamonds(x, y, count = 10) {
    const palette = ['#5cc8f5', '#a6e8ff', '#ffffff', '#c79eff'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.3;
      const spd = 55 + Math.random() * 98;
      this._push({
        kind: 'diamond',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 7 + Math.random() * 5,
        color: palette[i % palette.length],
        life: 0,
        duration: 0.95 + Math.random() * 0.45,
        gravity: 40,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 3,
      });
    }
  }

  spawnRainbowTrail(x, y) {
    const colors = ['#ee3124', '#f6821f', '#fff017', '#42b649', '#0093d8', '#7d3f98'];
    for (let i = 0; i < 2; i++) {
      this._push({
        kind: i === 0 ? 'puff' : 'sparkle',
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 22,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 20,
        size: i === 0 ? 5.8 + Math.random() * 3.5 : 5 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        duration: 0.48 + Math.random() * 0.24,
        gravity: -8,
        rot: Math.random() * Math.PI,
        vrot: 3,
      });
    }
  }

  spawnNotes(x, y, count = 4) {
    const colors = ['#ff66a3', '#52c4ff', '#ffd13b', '#9d70ff'];
    for (let i = 0; i < count; i++) {
      this._push({
        kind: 'note',
        x: x + (Math.random() - 0.5) * 52,
        y,
        vx: (Math.random() - 0.5) * 38,
        vy: -55 - Math.random() * 35,
        size: 10 + Math.random() * 3,
        color: colors[i % colors.length],
        life: 0,
        duration: 1.05 + Math.random() * 0.4,
        gravity: -10,
        rot: (Math.random() - 0.5) * 0.3,
        vrot: (Math.random() - 0.5) * 0.9,
      });
    }
  }

  spawnLeaves(x, y, count = 7) {
    const colors = ['#66c947', '#8ce05a', '#48a836'];
    for (let i = 0; i < count; i++) {
      this._push({
        kind: 'leaf',
        x: x + (Math.random() - 0.5) * 110,
        y: y + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 60,
        vy: 15 + Math.random() * 30,
        size: 7 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 0,
        duration: 1.5 + Math.random() * 0.7,
        gravity: 48,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 3.5,
      });
    }
  }

  update(dt) {
    for (let i = this.poppables.length - 1; i >= 0; i--) {
      const b = this.poppables[i];
      b.life += dt;
      if (b.life >= b.duration) {
        this.poppables.splice(i, 1);
        continue;
      }
      b.vx *= Math.pow(0.28, dt);
      b.x += (b.vx + Math.sin(b.life * 2.4 + b.phase) * 28) * dt;
      // Мягко парят в пределах удобной зоны экрана, не улетая в космос!
      if (b.y < 145) b.vy += (145 - b.y) * 0.9 * dt;
      b.vy *= Math.pow(0.65, dt);
      b.y += (b.vy - (b.y > 220 ? 18 : 0)) * dt;
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].life += dt;
      if (this.ripples[i].life >= this.ripples[i].duration) this.ripples.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.duration) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      if (p.kind === 'leaf' || p.kind === 'bubble' || p.kind === 'balloon') {
        p.vx += Math.sin(p.life * 4.5 + p.size) * 45 * dt;
        p.vx *= 0.96;
      } else if (p.kind === 'confetti') {
        p.vx *= 0.97;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
  }

  render(ctx) {
    for (const r of this.ripples) {
      const t = r.life / r.duration;
      const ease = 1 - (1 - t) * (1 - t);
      const rad = r.r + (r.maxR - r.r) * ease;
      ctx.save();
      if (r.rainbow) {
        const cols = ['#ee3124', '#f6821f', '#fff017', '#42b649', '#0093d8', '#7d3f98'];
        cols.forEach((col, i) => {
          ctx.globalAlpha = (1 - t) * 0.72;
          ctx.strokeStyle = col;
          ctx.lineWidth = 4.2 * (1 - t * 0.4);
          ctx.beginPath();
          ctx.arc(r.x, r.y, Math.max(2, rad - i * 4.2), 0, Math.PI * 2);
          ctx.stroke();
        });
      } else {
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * (1 - t) + 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = r.double ? '#ff7eb6' : '#ffffff';
        ctx.lineWidth = r.double ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of this.particles) {
      const t = p.life / p.duration;
      const alpha = t < 0.14 ? t / 0.14 : 1 - (t - 0.14) / 0.86;
      const s = p.size * (p.kind === 'puff' ? 0.65 + t * 0.75 : p.kind === 'bubble' || p.kind === 'balloon' ? 1 : 1 - t * 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha * (p.kind === 'puff' ? 0.7 : 0.95));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.kind === 'puff') {
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'bubble') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-s * 0.32, -s * 0.34, s * 0.26, s * 0.16, -0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'balloon') {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, s * 1.15);
        ctx.quadraticCurveTo(4, s * 1.8, -2, s * 2.5);
        ctx.stroke();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.86, s * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.3, -s * 0.38, s * 0.22, s * 0.36, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'sparkle') {
        // Искристая четырёхлучевая звёздка из двух прямоугольников: выглядит
        // так же сверкающе, но без построения пути — заметно дешевле при
        // большом числе частиц.
        ctx.fillRect(-s, -s * 0.22, s * 2, s * 0.44);
        ctx.fillRect(-s * 0.22, -s, s * 0.44, s * 2);
        ctx.fillRect(-s * 0.45, -s * 0.45, s * 0.9, s * 0.9);
      } else if (p.kind === 'heart') {
        ctx.beginPath();
        ctx.moveTo(0, s * 0.35);
        ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.95, -s * 1.05, 0, -s * 0.42);
        ctx.bezierCurveTo(s * 0.95, -s * 1.05, s, -s * 0.35, 0, s * 0.35);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.fillRect(-s * 0.65, -s * 0.32, s * 1.3, s * 0.64);
      } else if (p.kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.68, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.68, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'note') {
        ctx.beginPath();
        ctx.ellipse(-s * 0.2, s * 0.3, s * 0.34, s * 0.24, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(s * 0.04, -s * 0.55, s * 0.14, s * 0.82);
        ctx.beginPath();
        ctx.moveTo(s * 0.16, -s * 0.55);
        ctx.quadraticCurveTo(s * 0.65, -s * 0.42, s * 0.48, -s * 0.05);
        ctx.lineWidth = s * 0.14;
        ctx.strokeStyle = p.color;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Крупные парящие шарики и переливающиеся мыльные пузыри (можно лопать!).
    for (const b of this.poppables) {
      const fade = b.life > b.duration - 1.2 ? Math.max(0, (b.duration - b.life) / 1.2) : Math.min(1, b.life / 0.2);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(b.x, b.y);
      if (b.kind === 'balloon') {
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, b.r * 1.15);
        ctx.quadraticCurveTo(Math.sin(b.life * 3 + b.phase) * 8, b.r * 1.85, 0, b.r * 2.45);
        ctx.stroke();
        ctx.fillStyle = b.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r * 0.9, b.r * 1.15, Math.sin(b.life * 2 + b.phase) * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.ellipse(-b.r * 0.3, -b.r * 0.38, b.r * 0.22, b.r * 0.36, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.drawImage(this._getBubbleSprite(), -b.r, -b.r, b.r * 2, b.r * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.ellipse(-b.r * 0.36, -b.r * 0.36, b.r * 0.24, b.r * 0.14, -0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
