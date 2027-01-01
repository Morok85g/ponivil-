/**
 * Отрисовка облачков речи/мыслей с крупными, понятными 5-летнему ребёнку
 * векторными иконками (без текста и без системных эмодзи, которые по-разному выглядят на Android).
 */

function traceBubbleStar(ctx, cx, cy, points, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

// Мягкие оттенки облачка и обводки для эмоций-реакций на ветер/погоду (этап 3).
const REACTION_BUBBLE_TINT = {
  strain: '#ffe2df',
  breeze: '#e3f6ff',
  wet: '#e1efff',
  cold: '#e4f5ff',
  bored: '#eef0f5',
};
const REACTION_BUBBLE_STROKE = {
  strain: '#d98a86',
  breeze: '#7ec3e6',
  wet: '#7aa9d8',
  cold: '#84b9e0',
  bored: '#9aa3b8',
};

export class BubbleRenderer {
  renderForPony(ctx, pony, elapsed) {
    const b = pony.bubble;
    if (!b) return;

    // Плавное появление и исчезновение с лёгким пружинистым отскоком.
    const fadeIn = Math.min(1, b.timer / 0.22);
    const fadeOut = Math.min(1, (b.duration - b.timer) / 0.26);
    const overshoot = fadeIn < 1 ? 1 + Math.sin(fadeIn * Math.PI) * 0.2 : 1;
    const scale = Math.max(0.01, Math.min(fadeIn, fadeOut) * overshoot);
    const alpha = Math.max(0, Math.min(1, Math.min(fadeIn * 1.4, fadeOut * 1.4)));

    const ds = pony.depthScale || 1;
    const sitDrop = pony.pose.sitBlend * 8 + pony.pose.lieBlend * 30;
    // Облачка-реакции поднимаем выше и чуть ближе к центру, чтобы не перекрывать лицо/гриву/шляпу.
    const lift = b.reaction ? 22 : 0;
    const side = b.reaction ? 12 : 20;
    const bx = pony.x + pony.facing * side * ds;
    const by = pony.y - (188 - sitDrop + lift) * ds + Math.sin(elapsed * 4 + pony.animSeed) * 3.5;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(bx, by);
    ctx.scale(scale * (0.9 + ds * 0.1), scale * (0.9 + ds * 0.1));

    // Мягкая тень облачка.
    ctx.fillStyle = 'rgba(40, 50, 90, 0.14)';
    ctx.beginPath();
    ctx.roundRect(-29, -24, 58, 50, 22);
    ctx.fill();

    // Корпус облачка (оттенок зависит от эмоции-реакции, если он задан).
    const bodyFill = REACTION_BUBBLE_TINT[b.icon] || '#ffffff';
    const bodyStroke = REACTION_BUBBLE_STROKE[b.icon] || (b.icon === 'storm' || b.icon === 'grump' ? '#8c96b8' : pony.colors.coatOutline);
    ctx.fillStyle = bodyFill;
    ctx.strokeStyle = bodyStroke;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (b.style === 'thought') {
      // Пушистое облачко мыслей (без лишних внутренних линий — сначала обводка-подложка, затем заливка).
      const puffs = [
        [-15, 0, 16],
        [0, -10, 17],
        [15, 0, 16],
        [0, 8, 16],
      ];
      ctx.fillStyle = ctx.strokeStyle;
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr + 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = bodyFill;
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(-pony.facing * 8, 29, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-pony.facing * 13, 38, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Классическое закруглённое речевое облачко с хвостиком.
      ctx.beginPath();
      ctx.roundRect(-29, -27, 58, 50, 22);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-pony.facing * 6, 20);
      ctx.lineTo(-pony.facing * 14, 34);
      ctx.lineTo(pony.facing * 4, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Закрываем внутренний стык хвостика.
      ctx.fillRect(-10, 16, 20, 6);
    }

    // Иконка в центре облачка.
    ctx.translate(0, -2);
    this._drawIcon(ctx, b.icon, elapsed);
    ctx.restore();
  }

  _drawIcon(ctx, icon, elapsed) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (icon) {
      case 'heart': {
        const s = 14 * (1 + Math.sin(elapsed * 7) * 0.08);
        ctx.fillStyle = '#ff4d94';
        ctx.strokeStyle = '#c9266a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.72);
        ctx.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 1.05, -s, 0, -s * 0.32);
        ctx.bezierCurveTo(s * 1.05, -s, s * 1.2, -s * 0.1, 0, s * 0.72);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffb8d6';
        ctx.beginPath();
        ctx.ellipse(-4.5, -4, 2.5, 1.6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'star':
      case 'sparkle': {
        ctx.fillStyle = '#ffd93b';
        ctx.strokeStyle = '#e09a16';
        ctx.lineWidth = 2;
        traceBubbleStar(ctx, 0, 0, icon === 'star' ? 5 : 4, 14, icon === 'star' ? 6.5 : 5);
        ctx.fill();
        ctx.stroke();
        if (icon === 'sparkle') {
          ctx.fillStyle = '#ff70c0';
          traceBubbleStar(ctx, 12, -10, 4, 5, 1.8);
          ctx.fill();
          ctx.fillStyle = '#66d9ff';
          traceBubbleStar(ctx, -12, 9, 4, 4.5, 1.6);
          ctx.fill();
        }
        break;
      }

      case 'cupcake': {
        // Формочка.
        ctx.fillStyle = '#7cd4ff';
        ctx.strokeStyle = '#3b95c4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-11, 2);
        ctx.lineTo(-8, 13);
        ctx.lineTo(8, 13);
        ctx.lineTo(11, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Розовый крем.
        ctx.fillStyle = '#ff85b8';
        ctx.strokeStyle = '#d14b84';
        ctx.beginPath();
        ctx.arc(-6, 1, 6.5, 0, Math.PI * 2);
        ctx.arc(6, 1, 6.5, 0, Math.PI * 2);
        ctx.arc(0, -4, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Вишенка!
        ctx.fillStyle = '#ff334b';
        ctx.beginPath();
        ctx.arc(0, -12, 3.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'apple': {
        ctx.fillStyle = '#eb3434';
        ctx.strokeStyle = '#a31b1b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 2, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff9494';
        ctx.beginPath();
        ctx.ellipse(-4, -2, 2.8, 4.4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ec947';
        ctx.beginPath();
        ctx.ellipse(4.5, -10.5, 5.2, 2.8, -0.45, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'balloon':
      case 'confetti': {
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-5, 3);
        ctx.quadraticCurveTo(-8, 11, -3, 15);
        ctx.moveTo(6, 2);
        ctx.quadraticCurveTo(9, 10, 4, 15);
        ctx.stroke();
        ctx.fillStyle = '#ff5ea8';
        ctx.beginPath();
        ctx.ellipse(-6, -4, 7.5, 9.5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#52c8ff';
        ctx.beginPath();
        ctx.ellipse(6, -5, 7, 9, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe84d';
        ctx.beginPath();
        ctx.ellipse(0, -9, 6.2, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'rainbow': {
        const cols = ['#ee3124', '#f6821f', '#fff017', '#42b649', '#0093d8', '#7d3f98'];
        cols.forEach((col, i) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(0, 10, 16 - i * 2.1, Math.PI, 0);
          ctx.stroke();
        });
        break;
      }

      case 'bolt': {
        ctx.fillStyle = '#ffd93b';
        ctx.strokeStyle = '#d98c00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(3, -14);
        ctx.lineTo(-9, 2);
        ctx.lineTo(-1, 2);
        ctx.lineTo(-5, 14);
        ctx.lineTo(10, -2);
        ctx.lineTo(2, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'cloud': {
        ctx.fillStyle = '#e0f6ff';
        ctx.strokeStyle = '#79c2e0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-8, 4, 7, 0, Math.PI * 2);
        ctx.arc(0, -2, 9, 0, Math.PI * 2);
        ctx.arc(9, 4, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'butterfly': {
        const f = 0.8 + Math.sin(elapsed * 10) * 0.18;
        ctx.fillStyle = '#ff8ec4';
        ctx.strokeStyle = '#d14b8c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(-7 * f, -3, 7 * f, 6, -0.4, 0, Math.PI * 2);
        ctx.ellipse(7 * f, -3, 7 * f, 6, 0.4, 0, Math.PI * 2);
        ctx.ellipse(-5 * f, 6, 5 * f, 4.5, 0.4, 0, Math.PI * 2);
        ctx.ellipse(5 * f, 6, 5 * f, 4.5, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2fa8a8';
        ctx.beginPath();
        ctx.ellipse(0, 1, 2.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'flower': {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.fillStyle = i % 2 === 0 ? '#ff94c8' : '#ffb8db';
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 5.2, 4, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe047';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'diamond': {
        ctx.fillStyle = '#52c8ff';
        ctx.strokeStyle = '#2487bf';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#b3ecff';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 4);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'book': {
        ctx.fillStyle = '#8b5cf6';
        ctx.strokeStyle = '#5b21b6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -10, 24, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-9, -7, 8, 14);
        ctx.fillRect(1, -7, 8, 14);
        ctx.fillStyle = '#facc15';
        traceBubbleStar(ctx, 5, 0, 4, 3.2, 1.3);
        ctx.fill();
        break;
      }

      case 'music': {
        ctx.fillStyle = '#ff5ea8';
        ctx.strokeStyle = '#ff5ea8';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(-7, 8, 4.8, 3.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(6, 5, 4.8, 3.5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-3, 7);
        ctx.lineTo(-3, -10);
        ctx.lineTo(10, -13);
        ctx.lineTo(10, 4);
        ctx.stroke();
        break;
      }

      case 'sun': {
        ctx.strokeStyle = '#ffb703';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
          ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffe14d';
        ctx.beginPath();
        ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'moon': {
        ctx.fillStyle = '#ffe57f';
        ctx.strokeStyle = '#d4a31c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-1, 0, 11.5, 1.118, Math.PI * 2 - 1.118, false);
        ctx.arc(-1 + 4.6, 0, 10.35, -1.529, 1.529, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'storm': {
        // Маленькая добрая «сердитая» тучка с крошечной молнией!
        ctx.fillStyle = '#9aa6c4';
        ctx.strokeStyle = '#626d8a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-8, -1, 7, 0, Math.PI * 2);
        ctx.arc(0, -6, 8.5, 0, Math.PI * 2);
        ctx.arc(8.5, -1, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.moveTo(1, 3);
        ctx.lineTo(-4, 11);
        ctx.lineTo(0, 11);
        ctx.lineTo(-2, 17);
        ctx.lineTo(5, 9);
        ctx.lineTo(1, 9);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'grump': {
        // Смешной мультяшный завиток-«ворчалка».
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const a = t * Math.PI * 5.2;
          const r = 1.5 + t * 12;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        break;
      }

      case 'question': {
        ctx.strokeStyle = '#7c6cf0';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(0, -5, 6.5, Math.PI * 1.1, Math.PI * 0.25);
        ctx.quadraticCurveTo(0, 2, 0, 6);
        ctx.stroke();
        ctx.fillStyle = '#7c6cf0';
        ctx.beginPath();
        ctx.arc(0, 12, 2.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'zzz': {
        // Три мягкие спящие буковки Z (чисто векторно, без шрифтов).
        const drawZ = (x, y, s) => {
          ctx.beginPath();
          ctx.moveTo(x - s, y - s);
          ctx.lineTo(x + s, y - s);
          ctx.lineTo(x - s, y + s);
          ctx.lineTo(x + s, y + s);
          ctx.stroke();
        };
        ctx.strokeStyle = '#7c8ce8';
        ctx.lineWidth = 2.4;
        drawZ(-8, 6, 4);
        drawZ(0, -1, 5.2);
        drawZ(9, -8, 6);
        break;
      }

      case 'breeze': {
        // Лёгкий ветерок: три голубые волнистые струйки с завитком.
        const o = Math.sin(elapsed * 4.2) * 1.6;
        ctx.strokeStyle = '#5eb4e6';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-13 + o, -7);
        ctx.bezierCurveTo(-6 + o, -10, 0 + o, -4, 7 + o, -7);
        ctx.bezierCurveTo(12 + o, -9, 13 + o, -12, 10 + o, -13);
        ctx.moveTo(-14 - o, 0);
        ctx.bezierCurveTo(-5 - o, -3, 3 - o, 3, 11 - o, 0);
        ctx.bezierCurveTo(15 - o, -1, 15 - o, 4, 11 - o, 4);
        ctx.moveTo(-10 + o, 7);
        ctx.bezierCurveTo(-4 + o, 5, 2 + o, 9, 7 + o, 7);
        ctx.stroke();
        break;
      }

      case 'strain': {
        // Напряжённое усилие: красноватое облачко с упрямым прищуром и сжатым ртом.
        ctx.strokeStyle = '#d9534f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-11, -5);
        ctx.lineTo(-4, -2);
        ctx.moveTo(11, -5);
        ctx.lineTo(4, -2);
        ctx.stroke();
        ctx.fillStyle = '#c93b37';
        ctx.beginPath();
        ctx.arc(-7.5, 0.5, 2.1, 0, Math.PI * 2);
        ctx.arc(7.5, 0.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-7, 8);
        ctx.lineTo(7, 8);
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-3.5, 5.5);
        ctx.lineTo(-3.5, 10.5);
        ctx.moveTo(3.5, 5.5);
        ctx.lineTo(3.5, 10.5);
        ctx.stroke();
        break;
      }

      case 'wet': {
        // Капля: пони мокнет под дождём.
        ctx.fillStyle = '#6fb8f2';
        ctx.strokeStyle = '#3d86c9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.bezierCurveTo(7, -4, 11, 2, 11, 6);
        ctx.arc(0, 6, 11, 0, Math.PI, false);
        ctx.bezierCurveTo(-11, 2, -7, -4, 0, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#cfeaff';
        ctx.beginPath();
        ctx.ellipse(-4, 5, 2.6, 4.2, 0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'cold': {
        // Снежинка: пони мёрзнет.
        ctx.strokeStyle = '#62b6e8';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          const dx = Math.cos(a);
          const dy = Math.sin(a);
          ctx.beginPath();
          ctx.moveTo(-dx * 14, -dy * 14);
          ctx.lineTo(dx * 14, dy * 14);
          for (const s of [-1, 1]) {
            const bx = dx * 8.5 * s;
            const by = dy * 8.5 * s;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx - dx * 4 - dy * 4 * s, by - dy * 4 + dx * 4 * s);
            ctx.moveTo(bx, by);
            ctx.lineTo(bx - dx * 4 + dy * 4 * s, by - dy * 4 - dx * 4 * s);
          }
          ctx.stroke();
        }
        break;
      }

      case 'bored': {
        // Скучно: три серые точки с плавным перетеканием.
        ctx.fillStyle = '#8a93a8';
        for (let i = 0; i < 3; i++) {
          const pulse = 0.75 + 0.25 * Math.sin(elapsed * 3.0 + i * 1.1);
          ctx.beginPath();
          ctx.arc(-9 + i * 9, 0, 3.4 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      default:
        break;
    }
  }
}
