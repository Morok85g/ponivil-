import { findSurfaceAltBelow } from '../physics/Physics.js';
import { reducedMotion } from '../core/Motion.js';
import { drawWeatherUmbrella } from './WeatherCoverRenderer.js?v=weather-4';
import { renderSpikeSilhouette, renderDiscordSilhouette } from './NPCSilhouetteRenderer.js?v=motion-2';
import { drawSoftShadow, getSceneNight } from './LightShadow.js?v=shadow-3';
import { drawPonyCostume, drawSpikeCostume, drawDiscordGnome, resolvePonyCostume } from './PonyCostumes.js';
import { drawHalloweenCostume, drawSpikeHalloweenCostume, resolveHalloweenCostume } from './HalloweenCostumes.js';
import { drawSpringSummerCostume, drawSpikeSpringSummerCostume, resolveSpringSummerCostume } from './SpringSummerCostumes.js';

/** Плавный разворот пони: промежуточный масштаб по X из facingBlend (не даём фигуре схлопнуться в 0). */
function faceScale(pony) {
  const b = pony.facingBlend;
  if (typeof b !== 'number' || !Number.isFinite(b)) return pony.facing;
  const limit = 0.14;
  if (Math.abs(b) < limit) return b >= 0 ? limit : -limit;
  return b;
}

/**
 * Детализированный единый векторный скелетный рендерер пони в стиле
 * мультсериала My Little Pony: Friendship is Magic (G4) — Бета 2.
 *
 * Все 6 персонажей построены на ОДНОЙ отточенной базовой модели:
 *  - компактный изящный S-образный корпус, гордая округлая грудка, стройная изогнутая шея;
 *  - фирменные расклешённые к мягким округлым копытцам ноги (у задних — плавное бедро и
 *    характерный скакательный сустав с тонкой линией складки);
 *  - цветные контуры темнее заливки (чёрный цвет — только в зрачке и подводке/ресницах!);
 *  - деликатная мягкая светотень (cel-shading) на шерсти, крыльях и гривах;
 *  - огромные выразительные глаза с заострённой подводкой, треугольными ресничками,
 *    3-ступенчатым градиентом радужки, нижней светящейся дугой и 2–3 глянцевыми бликами;
 *  - многослойные гривы и хвосты с бесшовным прилеганием вокруг ушка, глянцевыми бликами
 *    и тонкими линиями прядей точно по референсам шестёрки!
 */

const OUTLINE_W = 2.55;

function traceStar(ctx, cx, cy, points, outerR, innerR, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Заострённая ресничка-клин (выглядит как настоящий штрих из мультфильма, а не палочка!). */
function drawTaperedLash(ctx, x1, y1, cx, cy, x2, y2, baseHalfW = 1.65) {
  const dx = cx - x1;
  const dy = cy - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * baseHalfW;
  const ny = (dx / len) * baseHalfW;
  ctx.beginPath();
  ctx.moveTo(x1 + nx, y1 + ny);
  ctx.quadraticCurveTo(cx + nx * 0.35, cy + ny * 0.35, x2, y2);
  ctx.quadraticCurveTo(cx - nx * 0.35, cy - ny * 0.35, x1 - nx, y1 - ny);
  ctx.closePath();
  ctx.fill();
}

export class PonyRenderer {
  constructor(assetManager) {
    this.assets = assetManager;
    this._sootCanvases = new WeakMap();
    // Праздничные костюмы в мире (задаёт main.js: setHolidayCostumes({ on, seed, mode/season })).
    this._holidayCostumeOn = false;
    this._holidayCostumeSeed = 0;
    this._holidayCostumeMode = 'winter';
  }

  /** Включить/выключить праздничные костюмы в мировом рендере. seed стабилен на одно включение праздника. mode/season: 'halloween' | 'winter' | 'spring' | 'summer'. */
  setHolidayCostumes(opts) {
    this._holidayCostumeOn = !!(opts && opts.on);
    const seed = opts && Number.isFinite(opts.seed) ? opts.seed : 0;
    this._holidayCostumeSeed = seed >>> 0;
    const m = opts && (opts.mode || opts.season);
    this._holidayCostumeMode = (m === 'halloween' || m === 'autumn') ? 'halloween'
      : (m === 'spring' || m === 'summer') ? m : 'winter';
  }

  /** Костюм для пони: приоритет — хук витрины, затем праздничный режим (null — без костюма). */
  _resolveCostume(pony) {
    if (typeof pony.costumeHook === 'function') return null;
    if (!this._holidayCostumeOn) return null;
    if (this._holidayCostumeMode === 'halloween') {
      const c = resolveHalloweenCostume(pony, this._holidayCostumeSeed);
      if (!c) return null;
      // В мир не передаём wingRecolor — вампиры без перекраски родных крыльев.
      return { set: c.set, variant: c.variant, id: c.id };
    }
    if (this._holidayCostumeMode === 'spring' || this._holidayCostumeMode === 'summer') {
      const c = resolveSpringSummerCostume(pony, this._holidayCostumeSeed, this._holidayCostumeMode);
      if (!c) return null;
      // В мир не передаём wingRecolor — родные крылья не перекрашиваются.
      return { set: c.set, season: c.season, variant: c.variant, id: c.id };
    }
    return resolvePonyCostume(pony, this._holidayCostumeSeed);
  }

  _applyCostume(ctx, layer, pony, elapsed) {
    if (typeof pony.costumeHook === 'function') {
      pony.costumeHook(ctx, layer, pony, elapsed);
      return;
    }
    const costume = this._resolveCostume(pony);
    if (!costume || costume.set === 'spikeGnome' || costume.set === 'discordGnome' || costume.set === 'spikeHalloween' || costume.set === 'spikeSpringSummer') return;
    if (this._holidayCostumeMode === 'halloween') drawHalloweenCostume(ctx, layer, pony, elapsed, costume);
    else if (this._holidayCostumeMode === 'spring' || this._holidayCostumeMode === 'summer') drawSpringSummerCostume(ctx, layer, pony, elapsed, costume);
    else drawPonyCostume(ctx, layer, pony, elapsed, costume);
  }

  /** Костюм для Спайка/Дискорда (отдельные силуэты): та же внешняя трансформация, что у силуэта. */
  _drawSpecialCostume(ctx, pony, elapsed, scale) {
    const costume = this._resolveCostume(pony);
    if (!costume) return;
    const isDiscord = costume.set === 'discordGnome';
    const isSpikeHalloween = costume.set === 'spikeHalloween';
    const isSpikeSpringSummer = costume.set === 'spikeSpringSummer';
    if (costume.set !== 'spikeGnome' && !isDiscord && !isSpikeHalloween && !isSpikeSpringSummer) return;
    ctx.save();
    ctx.translate(pony.x, pony.y);
    ctx.scale(faceScale(pony) * scale * (pony.squashX || 1), scale * (pony.squashY || 1));
    if (isDiscord) {
      const float = Math.sin(elapsed * 2.1 + (pony.animSeed || 0)) * 1.1;
      ctx.translate(0, float);
    }
    if (pony.rideTilt) {
      const py = isDiscord ? 0 : -35;
      ctx.translate(0, py); ctx.rotate(pony.rideTilt * pony.facing); ctx.translate(0, -py);
    }
    if (!isDiscord && pony.loopTimer > 0) {
      const loopRot = ((0.65 - pony.loopTimer) / 0.65) * Math.PI * 2;
      ctx.translate(0, -64); ctx.rotate(loopRot); ctx.translate(0, 64);
    }
    if (isDiscord) drawDiscordGnome(ctx, elapsed, costume);
    else if (isSpikeHalloween) drawSpikeHalloweenCostume(ctx, elapsed, costume);
    else if (isSpikeSpringSummer) drawSpikeSpringSummerCostume(ctx, elapsed, costume);
    else drawSpikeCostume(ctx, elapsed, costume);
    ctx.restore();
  }

  /** Главная точка отрисовки пони в 2.5D-мире (screenY = z - alt). */
  render(ctx, pony, elapsed, platforms = null) {
    const backend = this.assets?.getBackend(pony.id);
    if (backend && backend.type === 'spritesheet') {
      const sheet = this.assets.getSpriteSheet(pony.id);
      if (sheet) {
        if (pony.sootAmount > 0.02) {
          const cached = this._drawSootCached(ctx, pony, (buffer, padX, padY) => {
            buffer.save();
            buffer.translate(padX - pony.x, padY - pony.y);
            this._renderSpriteSheet(buffer, pony, sheet);
            buffer.restore();
          }, 1);
          if (!cached) this._renderSpriteSheet(ctx, pony, sheet);
        } else {
          this._renderSpriteSheet(ctx, pony, sheet);
        }
        if (pony.isNPC) this._drawUmbrella(ctx, pony, elapsed, pony.depthScale || 1);
        return;
      }
    }

    const scale = pony.depthScale;

    if (pony.id === 'spike' || pony.id === 'discord') {
      if(pony.diamondOrbitTimer>0)this._drawDiamondOrbit(ctx,pony,elapsed,scale,'back');
      this._drawGroundShadow(ctx, pony, elapsed, scale, platforms);
      if (pony.id === 'spike') {
        renderSpikeSilhouette(ctx, pony, elapsed, scale);
        this._drawSpecialCostume(ctx, pony, elapsed, scale);
      } else if (pony.sootAmount > 0.02) {
        const cached = this._drawSootCached(ctx, pony, (buffer, padX, padY) => {
          buffer.save();
          buffer.translate(padX - pony.x, padY - pony.y);
          renderDiscordSilhouette(buffer, pony, elapsed, 1);
          buffer.restore();
        }, scale);
        if (!cached) {
          renderDiscordSilhouette(ctx, pony, elapsed, scale);
          this._drawSpecialCostume(ctx, pony, elapsed, scale);
        }
      } else {
        renderDiscordSilhouette(ctx, pony, elapsed, scale);
        this._drawSpecialCostume(ctx, pony, elapsed, scale);
      }
      if (pony.isNPC) this._drawUmbrella(ctx, pony, elapsed, scale);
      if(pony.diamondOrbitTimer>0)this._drawDiamondOrbit(ctx,pony,elapsed,scale,'front');
      if (pony.isSelected && !pony.bubble) this._drawSelectedMarker(ctx, pony, elapsed, scale);
      if (pony.balloon) this._drawBalloon(ctx, pony, elapsed, scale);
      return;
    }

    // 0. Радужный шлейф рывка Радуги Дэш (идёт позади пони).
    if (pony.id === 'rainbow' && pony.dashTrail && pony.dashTrail.length > 1) {
      this._drawDashTrail(ctx, pony);
    }

    // 1. Тень на реальной поверхности строго под пони (земля z или платформа ниже).
    this._drawGroundShadow(ctx, pony, elapsed, scale, platforms);

    // 1b. Задняя часть сияющего 3D-хоровода бриллиантов Рарити (идёт ПОЗАДИ пони!).
    if (pony.diamondOrbitTimer > 0) {
      this._drawDiamondOrbit(ctx, pony, elapsed, scale, 'back');
    }
    // 1c. Сияние «Кристального сердца любви» принцессы Каденс.
    if (pony.cadanceLoveTimer > 0) {
      this._drawLoveAura(ctx, pony, elapsed, scale, 'back');
    }

    // 2. Трансформация: 2.5D-позиция, разворот, мёртвая петля, наклон на горке/качелях и squash/stretch.
    //    НЕ сплющиваем scaleX через cos(spinAngle), чтобы пони всегда оставалась объёмной и красивой!
    const loopRot = pony.loopTimer > 0 ? ((0.65 - pony.loopTimer) / 0.65) * Math.PI * 2 : 0;
    const tiltRot = (pony.rideTilt || 0) * pony.facing;

    if (pony.sootAmount > 0.02) {
      const cached = this._drawSootCached(ctx, pony, (buffer, padX, padY) => {
        buffer.save();
        buffer.translate(padX, padY);
        buffer.scale(faceScale(pony) * pony.squashX, pony.squashY);
        if (tiltRot !== 0) {
          buffer.translate(0, -48);
          buffer.rotate(tiltRot);
          buffer.translate(0, 48);
        }
        if (loopRot !== 0) {
          buffer.translate(0, -64);
          buffer.rotate(loopRot);
          buffer.translate(0, 64);
        }
        this._drawUnifiedRig(buffer, pony, elapsed);
        buffer.restore();
      }, scale);
      if (!cached) {
        ctx.save();
        ctx.translate(pony.x, pony.y);
        ctx.scale(faceScale(pony) * scale * pony.squashX, scale * pony.squashY);
        if (tiltRot !== 0) { ctx.translate(0, -48); ctx.rotate(tiltRot); ctx.translate(0, 48); }
        if (loopRot !== 0) { ctx.translate(0, -64); ctx.rotate(loopRot); ctx.translate(0, 64); }
        this._drawUnifiedRig(ctx, pony, elapsed);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.translate(pony.x, pony.y);
      ctx.scale(faceScale(pony) * scale * pony.squashX, scale * pony.squashY);
      if (tiltRot !== 0) {
        ctx.translate(0, -48);
        ctx.rotate(tiltRot);
        ctx.translate(0, 48);
      }
      if (loopRot !== 0) {
        ctx.translate(0, -64);
        ctx.rotate(loopRot);
        ctx.translate(0, 64);
      }
      this._drawUnifiedRig(ctx, pony, elapsed);
      ctx.restore();
    }

    // 2a. Погодный зонтик (атрибут, не костюм): после головы/костюма, выше шляп и рогов.
    if (pony.isNPC) this._drawUmbrella(ctx, pony, elapsed, scale);

    // 2b. Передняя часть 3D-хоровода бриллиантов Рарити (идёт ПЕРЕД пони!).
    if (pony.diamondOrbitTimer > 0) {
      this._drawDiamondOrbit(ctx, pony, elapsed, scale, 'front');
    }
    // 2c. Передняя часть «Кристального сердца любви» принцессы Каденс.
    if (pony.cadanceLoveTimer > 0) {
      this._drawLoveAura(ctx, pony, elapsed, scale, 'front');
    }

    // 3. Золотистая плавающая звёздочка-индикатор над головой активной пони.
    if (pony.isSelected && !pony.bubble) {
      this._drawSelectedMarker(ctx, pony, elapsed, scale);
    }

    // 4. Летящий воздушный шарик на ниточке (с рыночной стойки Понивилля!).
    if (pony.balloon) {
      this._drawBalloon(ctx, pony, elapsed, scale);
    }
  }

  /** Paints the complete animated pose offscreen, then applies soot once to its exact silhouette. */
  _drawSootCached(ctx, pony, paint, worldScale) {
    const amount = Math.max(0, Math.min(1, pony.sootAmount || 0));
    if (amount <= 0.02 || pony.id === 'spike' || typeof document === 'undefined') return false;
    let canvas = this._sootCanvases.get(pony);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = 280;
      canvas.height = 220;
      this._sootCanvases.set(pony, canvas);
    }
    const buffer = canvas.getContext('2d');
    if (!buffer) return false;
    buffer.setTransform(1, 0, 0, 1, 0, 0);
    buffer.filter = 'none';
    buffer.globalAlpha = 1;
    buffer.globalCompositeOperation = 'source-over';
    buffer.clearRect(0, 0, canvas.width, canvas.height);
    paint(buffer, 140, 160);

    // One filtered blit tints the already-rendered whole character. This keeps the soot
    // exactly aligned with the current pose without filtering every vector stroke.
    const level = Math.round(amount * 5) / 5;
    ctx.save();
    ctx.filter = `brightness(${(0.2 + (1 - level) * 0.85).toFixed(2)}) saturate(${(0.08 + (1 - level) * 0.92).toFixed(2)})`;
    ctx.drawImage(canvas, pony.x - 140 * worldScale, pony.y - 160 * worldScale,
      canvas.width * worldScale, canvas.height * worldScale);
    ctx.restore();
    return true;
  }

  /** Радужный шлейф за Радугой Дэш во время быстрого рывка (по звёздочке). */
  _drawDashTrail(ctx, pony) {
    const pts = pony.dashTrail;
    if (!pts || pts.length < 2) return;
    const cols = ['#ee3124', '#f6821f', '#fff017', '#42b649', '#0093d8', '#7d3f98'];
    const sc = Math.max(0.6, Math.min(1.5, pony.depthScale || 1));
    const baseW = 17 * sc;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Мягкое белое свечение под лентой.
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i], b = pts[i - 1];
      const fa = Math.max(0, a.life / a.max);
      if (fa <= 0.02) continue;
      ctx.globalAlpha = 0.22 * fa;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = baseW * (0.45 + 1.15 * fa);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    // Шесть радужных полос, которые сужаются и тают к хвосту.
    for (let j = 0; j < cols.length; j++) {
      const off = (j - (cols.length - 1) / 2) * baseW * 0.33;
      ctx.strokeStyle = cols[j];
      for (let i = pts.length - 1; i > 0; i--) {
        const a = pts[i], b = pts[i - 1];
        const fa = Math.max(0, a.life / a.max), fb = Math.max(0, b.life / b.max);
        const fm = (fa + fb) * 0.5;
        if (fm <= 0.02) continue;
        ctx.globalAlpha = Math.min(1, fm * 1.15);
        ctx.lineWidth = baseW * (0.1 + 0.3 * fm) * 0.72;
        const ka = 0.3 + 0.7 * fa, kb = 0.3 + 0.7 * fb;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + off * ka);
        ctx.lineTo(b.x, b.y + off * kb);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawGroundShadow(ctx, pony, elapsed, scale, platforms) {
    if (!pony.grounded && !platforms) return; // Изолированный рендер без списка платформ

    const surfAlt = pony.grounded ? pony.alt : findSurfaceAltBelow(pony, platforms);
    const height = Math.max(0, pony.alt - surfAlt);
    const shadowY = pony.z - surfAlt;
    const factor = Math.max(0.22, 1 - height / 520);
    const rx = (pony.pose.lieBlend > 0.45 ? 56 : 48) * scale * factor;
    const ry = 10.5 * scale * factor;
    const night = getSceneNight();
    // Мягкая тень: широкий полупрозрачный ореол + плотное ядро у копыт.
    // Свет единый для всей сцены — сверху-слева, поэтому тень чуть правее пони.
    const softMul = 1 + night * 0.18;
    drawSoftShadow(ctx, pony.x, shadowY + 2.5, rx * 1.14 * softMul, ry * 1.22 * softMul, 0.4 * factor, rx * 0.2);
    drawSoftShadow(ctx, pony.x, shadowY + 2.0, rx * 0.7, ry * 0.74, 0.34 * factor, rx * 0.14);

    ctx.save();
    ctx.translate(pony.x, shadowY + 1.5);

    // Дружелюбное сияющее колечко выбора под активной пони.
    if (pony.isSelected && height < 180) {
      const ringAlpha = (1 - height / 180) * 0.88;
      const pulse = 1 + Math.sin(elapsed * 4.5) * 0.055;
      ctx.strokeStyle = pony.colors.ring || '#ffd447';
      ctx.lineWidth = 4;
      ctx.globalAlpha = ringAlpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx + 10) * pulse, (ry + 4) * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = ringAlpha * 0.82;
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx + 6) * pulse, (ry + 2.3) * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawSelectedMarker(ctx, pony, elapsed, scale) {
    const bob = Math.sin(elapsed * 4.2) * 5;
    const sitDrop = pony.pose.sitBlend * 8 + pony.pose.lieBlend * 30;
    const mx = pony.x + pony.facing * 12 * scale;
    const my = pony.y - (170 - sitDrop) * scale + bob;

    ctx.save();
    ctx.translate(mx, my);
    ctx.fillStyle = '#ffe96b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    traceStar(ctx, 0, 0, 4, 12.5, 5.2, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Круглый портрет пони для верхней панели выбора (100% совпадает с моделью в мире!).
   */
  drawPortrait(ctx, def, cx, cy, radius) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 2, 0, Math.PI * 2);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx, cy - radius * 0.28, radius * 0.08, cx, cy, radius);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, def.colors.coatFar);
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Спайк — дракончик, а не пони: портрет строится из его собственной игровой модели
    // (тот же профиль, гребень, плавник-ушко и зелёный глаз, что и в мире).
    if (def.id === 'spike') {
      const bg = ctx.createRadialGradient(cx, cy - radius * 0.28, radius * 0.08, cx, cy, radius);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(1, '#cfeec0');
      ctx.fillStyle = bg;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      const s = radius / 38;
      const spikeMock = {
        id: 'spike', def, colors: def.colors,
        x: cx - 2 * s, y: cy + 84 * s, facing: 1,
        squashX: 1, squashY: 1, rideTilt: 0, animSeed: 0,
        vx: 0, vz: 0, gaitPhase: 0, pose: {}, tailSway: 0,
        expression: 'neutral', blinkDuration: 0, earTwitch: 0, lookX: 0.22, lookY: 0,
      };
      renderSpikeSilhouette(ctx, spikeMock, 0, s);
      ctx.restore();
      return;
    }

    const mock = {
      id: def.id,
      def,
      colors: def.colors,
      expression: 'neutral',
      mouth: 'smile',
      blinkDuration: 0,
      earTwitch: 0,
      lookX: 0.22,
      lookY: 0,
      blush: 0.2,
      magicGlow: 0,
      maneSway: 0,
      tailSway: 0,
    };

    const s = radius / (def.hasHat ? 53 : 48);
    ctx.translate(cx - 2.5 * s, cy + (def.hasHat ? 15.5 : 11.5) * s);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    this._drawBackMane(ctx, mock, 0);
    ctx.fillStyle = def.colors.coat;
    ctx.strokeStyle = def.colors.coatOutline;
    ctx.lineWidth = OUTLINE_W;
    ctx.beginPath();
    ctx.moveTo(-11, 10);
    ctx.quadraticCurveTo(-17, 28, -20, 50);
    ctx.lineTo(14, 50);
    ctx.quadraticCurveTo(10, 28, 7, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this._drawHeadAssembly(ctx, mock, 0, 0);
    ctx.restore();
  }

  _drawUnifiedRig(ctx, pony, elapsed) {
    const { pose, colors, def } = pony;
    const c = colors;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const pivotX = -4;
    const pivotY = -52 + pose.bodyY;

    // 1. Дальние ноги (с лёгким затемнением и естественным сдвигом, чтобы видны все 4 ноги!).
    if (pose.sitBlend < 0.78 && pose.lieBlend < 0.78) {
      this._drawTransformedLeg(ctx, pivotX, pivotY, pose.bodyTilt, -10, -2, pose.br1, pose.br2, true, true, c.coatFar, c.coatOutline);
      this._drawTransformedLeg(ctx, pivotX, pivotY, pose.bodyTilt, 21, 1, pose.fr1, pose.fr2, false, true, c.coatFar, c.coatOutline);
    } else if (pose.sitBlend >= 0.78) {
      this._drawSmoothLeg(ctx, 22, -41 + pose.bodyY * 0.16, 0.24, 0.16, 20, 22, 10.6, 8.8, 17.0, c.coatFar, c.coatOutline, false, true);
    }

    // 2. Дальнее крыло (пегасы, включая Скиталу, которая держится у земли).
    if (def.canFly || def.hasWings) {
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(pose.bodyTilt);
      ctx.translate(2, -10);
      this._drawWing(ctx, pony, true);
      ctx.restore();
    }

    // 3. Хвост, задняя грива, корпус+шея и кьютимарка.
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(pose.bodyTilt);

    // 3a. Хвост (при сидении/лежании мягко укладывается вдоль травы!).
    ctx.save();
    ctx.translate(-27, -10 - pose.sitBlend * 3);
    const tailAngle = pony.tailSway + pose.sitBlend * 1.15 + pose.lieBlend * 0.62;
    ctx.rotate(tailAngle);
    this._drawTail(ctx, pony);
    ctx.restore();

    // 3b. Задняя часть гривы (за шеей и головой).
    ctx.save();
    ctx.translate(21 + pose.headBobX, -38 + pose.headBobY);
    ctx.rotate(pose.headTilt - pose.bodyTilt * 0.35);
    this._drawBackMane(ctx, pony, pony.maneSway);
    ctx.restore();

    // 3c. Изящный S-образный корпус + стройная изогнутая шея с мягкой светотенью!
    this._drawTorsoAndNeck(ctx, c);

    // 3d. Кьютимарка на крупе.
    ctx.save();
    ctx.translate(-17, -1);
    this._drawCutieMark(ctx, pony.id);
    ctx.restore();

    // 3e. Костюм (хук art-preview или праздничный режим мира): корпус/камзол/лиф.
    this._applyCostume(ctx, 'body', pony, elapsed);

    ctx.restore();

    // 4. Ближние ноги (бесшовно вливаются в корпус без верхней линии обводки!).
    if (pose.lieBlend >= 0.72) {
      this._drawLyingLegs(ctx, c);
    } else if (pose.sitBlend >= 0.78) {
      this._drawSittingLegs(ctx, c, pose.bodyY);
    } else {
      this._drawTransformedLeg(ctx, pivotX, pivotY, pose.bodyTilt, -21, 0, pose.bl1, pose.bl2, true, false, c.coat, c.coatOutline);
      this._drawTransformedLeg(ctx, pivotX, pivotY, pose.bodyTilt, 13, 2, pose.fl1, pose.fl2, false, false, c.coat, c.coatOutline);
    }

    // 5. Ближнее крыло (пегасы, включая не летающую Скуталу).
    if (def.canFly || def.hasWings) {
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(pose.bodyTilt);
      ctx.translate(-3, -7);
      this._drawWing(ctx, pony, false);
      ctx.restore();
    }

    // 5b. Костюм: юбка/фантик/баска поверх ближних ног и крыла (крыло остаётся поверх тела).
    if (typeof pony.costumeHook === 'function' || this._holidayCostumeOn) {
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(pose.bodyTilt);
      this._applyCostume(ctx, 'skirt', pony, elapsed);
      ctx.restore();
    }

    // 6. Голова (чуть крупнее относительно изящного корпуса — фирменная милота FiM!).
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(pose.bodyTilt);
    ctx.translate(21 + pose.headBobX, -38 + pose.headBobY);
    ctx.rotate(pose.headTilt);
    ctx.scale(1.07, 1.07);
    this._drawHeadAssembly(ctx, pony, pony.maneSway, elapsed);
    if (['celestia','cadance'].includes(pony.id)) this._drawPrincessTiara(ctx, pony);
    if (pony.def.isNPC) this._drawNPCAccents(ctx, pony);
    if (pony.accessory && pony.accessory !== 'none') {
      this._drawAccessory(ctx, pony.accessory, pony.id === 'applejack');
    }
    ctx.restore();
  }

  /** Изящный компактный корпус-фасолька и стройная слегка вытянутая шея FiM с мягкой тенью. */
  _drawTorsoAndNeck(ctx, c) {
    const traceBody = () => {
      ctx.beginPath();
      // Основание шеи сзади (холка).
      ctx.moveTo(7, -13);
      // Изящный прогиб спины к округлому грушевидному крупу.
      ctx.bezierCurveTo(-5, -10, -15, -19, -25, -16);
      // Округлый круп.
      ctx.bezierCurveTo(-35, -13, -36, -1, -30, 8);
      // Подтянутая изящная талия-животик!
      ctx.bezierCurveTo(-22, 15, -10, 10, 2, 11);
      // Гордая мягко округлая грудка.
      ctx.bezierCurveTo(16, 13, 26, 7, 26, -5);
      // Передняя изящная вогнутая линия шеи к подбородку.
      ctx.bezierCurveTo(26, -16, 27, -26, 28, -36);
      // Верхний срез (скрыт за головой).
      ctx.lineTo(11, -36);
      // Задняя линия шеи (плавная дуга к холке).
      ctx.bezierCurveTo(11, -26, 10, -18, 7, -13);
      ctx.closePath();
    };

    ctx.fillStyle = c.coat;
    traceBody();
    ctx.fill();

    // Деликатная мягкая тень по нижней дуге животика и под подбородком (как в игре/мультике!).
    ctx.save();
    traceBody();
    ctx.clip();
    ctx.fillStyle = c.coatShade;
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.bezierCurveTo(-20, 11, -6, 6, 8, 8);
    ctx.bezierCurveTo(19, 9, 28, 3, 30, -8);
    ctx.lineTo(34, 24);
    ctx.lineTo(-40, 24);
    ctx.closePath();
    ctx.fill();

    // Лёгкая тень от головы на верхней части шеи.
    ctx.beginPath();
    ctx.ellipse(20, -24, 15, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = OUTLINE_W;
    traceBody();
    ctx.stroke();
  }

  _drawTransformedLeg(ctx, pivotX, pivotY, bodyTilt, jointX, jointY, a1, a2, isBack, isFar, fill, outline) {
    const cos = Math.cos(bodyTilt);
    const sin = Math.sin(bodyTilt);
    const sx = pivotX + jointX * cos - jointY * sin;
    const sy = pivotY + jointX * sin + jointY * cos;

    if (isBack) {
      // Пышное бедро -> стройный скакательный сустав -> широкое округлое копытце FiM!
      this._drawSmoothLeg(ctx, sx, sy, a1, a2, 23.5, 27.5, 17.2, 10.6, 18.8, fill, outline, true, isFar);
    } else {
      // Стройное плечо/колено -> грациозно расклешённое широкое копытце!
      this._drawSmoothLeg(ctx, sx, sy, a1, a2, 22.5, 27.5, 11.4, 9.0, 18.2, fill, outline, false, isFar);
    }
  }

  /**
   * 2-сегментная нога FiM с выраженным расклешением к округло-плоскому копытцу.
   * Углы a1, a2 от вертикали вниз (+ вперёд вправо, - назад влево).
   */
  _drawSmoothLeg(ctx, sx, sy, a1, a2, L1, L2, wTop, wMid, wBot, fill, outline, isBack, isFar) {
    const kx = sx + Math.sin(a1) * L1;
    const ky = sy + Math.cos(a1) * L1;
    const hx = kx + Math.sin(a2) * L2;
    const hy = ky + Math.cos(a2) * L2;

    const n1x = Math.cos(a1);
    const n1y = -Math.sin(a1);
    const n2x = Math.cos(a2);
    const n2y = -Math.sin(a2);
    const avgLen = Math.hypot(n1x + n2x, n1y + n2y) || 1;
    const nmx = (n1x + n2x) / avgLen;
    const nmy = (n1y + n2y) / avgLen;

    const rTop = wTop * 0.5;
    const rMid = wMid * 0.5;
    const rBot = wBot * 0.5;
    const d2x = Math.sin(a2);
    const d2y = Math.cos(a2);

    const topF = { x: sx + n1x * rTop, y: sy + n1y * rTop };
    const topB = { x: sx - n1x * rTop, y: sy - n1y * rTop };
    // У задней ноги скакательный сустав чуть изящнее выдаётся назад.
    const hockPush = isBack ? 2.4 : 0;
    const midF = { x: kx + nmx * rMid, y: ky + nmy * rMid };
    const midB = { x: kx - nmx * (rMid + hockPush), y: ky - nmy * (rMid + hockPush) };
    // Расклешение к копытцу (чуть больше вперёд, как на официальных векторах Рарити/Радуги!).
    const botF = { x: hx + n2x * (rBot + 1.4) - d2x * 3.4, y: hy + n2y * (rBot + 1.4) - d2y * 3.4 };
    const botB = { x: hx - n2x * (rBot - 0.6) - d2x * 3.4, y: hy - n2y * (rBot - 0.6) - d2y * 3.4 };
    const soleF = { x: hx + n2x * (rBot - 2.2) + d2x * 0.5, y: hy + n2y * (rBot - 2.2) + d2y * 0.5 };
    const soleB = { x: hx - n2x * (rBot - 2.8) + d2x * 0.5, y: hy - n2y * (rBot - 2.8) + d2y * 0.5 };

    // Контрольные точки для мягкого «колокольчикового» изгиба голени.
    const trace = (close) => {
      ctx.beginPath();
      ctx.moveTo(topF.x, topF.y);
      ctx.quadraticCurveTo(midF.x, midF.y, botF.x, botF.y);
      ctx.quadraticCurveTo(hx + n2x * (rBot + 1.5) + d2x * 0.7, hy + n2y * (rBot + 1.5) + d2y * 0.7, soleF.x, soleF.y);
      ctx.lineTo(soleB.x, soleB.y);
      ctx.quadraticCurveTo(hx - n2x * (rBot - 0.3) + d2x * 0.7, hy - n2y * (rBot - 0.3) + d2y * 0.7, botB.x, botB.y);
      ctx.quadraticCurveTo(midB.x, midB.y, topB.x, topB.y);
      if (close) ctx.closePath();
    };

    ctx.fillStyle = fill;
    trace(true);
    ctx.fill();

    ctx.strokeStyle = outline;
    ctx.lineWidth = OUTLINE_W;
    trace(false);
    ctx.stroke();

    // Фирменная плавная линия бедра у ближней задней ноги и тонкая складка плеча спереди!
    if (!isFar) {
      ctx.lineWidth = 2.15;
      if (isBack) {
        ctx.beginPath();
        ctx.moveTo(topF.x, topF.y);
        ctx.quadraticCurveTo(topF.x - 2, topF.y - 6.5, topF.x - 7.5, topF.y - 10);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(topF.x, topF.y);
        ctx.quadraticCurveTo(topF.x + 1.5, topF.y - 4.2, topF.x - 1.2, topF.y - 7.0);
        ctx.stroke();
      }
    }
  }

  _drawSittingLegs(ctx, c, bodyY) {
    ctx.lineWidth = OUTLINE_W;
    ctx.strokeStyle = c.coatOutline;
    ctx.fillStyle = c.coat;

    ctx.beginPath();
    ctx.moveTo(-24, -40 + bodyY * 0.4);
    ctx.bezierCurveTo(-37, -24, -37, -5, -24, -1);
    ctx.lineTo(4, 0);
    ctx.quadraticCurveTo(10, -1, 9, -9);
    ctx.quadraticCurveTo(7, -15, -6, -16);
    ctx.quadraticCurveTo(-15, -17, -13, -25);
    ctx.quadraticCurveTo(-11, -33, -12, -37);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-28, -32);
    ctx.bezierCurveTo(-37, -18, -37, -4, -24, -1);
    ctx.lineTo(4, 0);
    ctx.quadraticCurveTo(10, -1, 9, -9);
    ctx.quadraticCurveTo(7, -15, -6, -16);
    ctx.quadraticCurveTo(-14, -17, -13, -25);
    ctx.stroke();

    this._drawSmoothLeg(ctx, 13, -44 + bodyY * 0.2, 0.30, 0.22, 21, 23, 11.4, 9.0, 17.6, c.coat, c.coatOutline, false, false);
  }

  _drawLyingLegs(ctx, c) {
    ctx.lineWidth = OUTLINE_W;
    ctx.strokeStyle = c.coatOutline;

    // Дальняя передняя ножка.
    ctx.fillStyle = c.coatFar;
    ctx.beginPath();
    ctx.moveTo(14, -17);
    ctx.quadraticCurveTo(33, -17, 42, -10);
    ctx.quadraticCurveTo(45, -3, 39, -1);
    ctx.lineTo(14, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ближняя задняя ножка.
    ctx.fillStyle = c.coat;
    ctx.beginPath();
    ctx.moveTo(-30, -25);
    ctx.bezierCurveTo(-40, -14, -39, -2, -24, -1);
    ctx.lineTo(-1, -1);
    ctx.quadraticCurveTo(5, -2, 4, -9.5);
    ctx.quadraticCurveTo(2, -16, -11, -16);
    ctx.quadraticCurveTo(-20, -16, -18, -22);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-32, -21);
    ctx.bezierCurveTo(-40, -12, -39, -2, -24, -1);
    ctx.lineTo(-1, -1);
    ctx.quadraticCurveTo(5, -2, 4, -9.5);
    ctx.quadraticCurveTo(2, -16, -11, -16);
    ctx.stroke();

    // Ближняя передняя ножка, уютно подвёрнутая под грудь.
    ctx.fillStyle = c.coat;
    ctx.beginPath();
    ctx.moveTo(8, -23);
    ctx.quadraticCurveTo(27, -21, 31, -10);
    ctx.quadraticCurveTo(32, -2, 22, -1);
    ctx.lineTo(2, -1);
    ctx.quadraticCurveTo(-4, -2, -2, -9.5);
    ctx.quadraticCurveTo(0, -15, 11, -15);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(12, -22);
    ctx.quadraticCurveTo(28, -20, 31, -10);
    ctx.quadraticCurveTo(32, -2, 22, -1);
    ctx.lineTo(2, -1);
    ctx.quadraticCurveTo(-4, -2, -2, -9.5);
    ctx.quadraticCurveTo(0, -15, 11, -15);
    ctx.stroke();
  }

  /** Сложенное и раскрытое крыло пегаса с мягкой внутренней тенью (как у Флаттершай и Радуги!). */
  _drawWing(ctx, pony, isFar) {
    const spread = pony.wingSpread;
    const c = pony.colors;
    ctx.save();
    if (pony.def.wingScale) ctx.scale(pony.def.wingScale, pony.def.wingScale);
    ctx.fillStyle = isFar ? c.coatFar : c.coat;
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = OUTLINE_W * 0.92;

    if (spread < 0.16) {
      if (isFar) {
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(3, -5);
      ctx.bezierCurveTo(-6, -14, -25, -10, -32, 0);
      ctx.bezierCurveTo(-33, 6, -26, 12, -15, 13);
      ctx.bezierCurveTo(-4, 14, 7, 8, 5, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(-4, 0.5);
      ctx.quadraticCurveTo(-18, -3, -29, 1);
      ctx.moveTo(-4, 4.8);
      ctx.quadraticCurveTo(-16, 3.8, -25, 7.2);
      ctx.moveTo(-2, 8.5);
      ctx.quadraticCurveTo(-11, 8.5, -18, 10.8);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const angle = pony.pose.wingAngle + (isFar ? 0.2 : 0);
    const flapY = pony.pose.wingFlapScale * (0.45 + spread * 0.55);
    const size = (isFar ? 0.86 : 1.04) * (0.64 + spread * 0.36);
    ctx.rotate(angle);
    ctx.scale(size, size * flapY);
    if (isFar) ctx.translate(6, -6);

    const traceOuter = () => {
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(-10, -16, -28, -38, -46, -46);
      ctx.bezierCurveTo(-54, -48, -55, -38, -47, -31);
      ctx.bezierCurveTo(-56, -33, -58, -24, -48, -18);
      ctx.bezierCurveTo(-55, -17, -54, -8, -44, -6);
      ctx.bezierCurveTo(-48, -2, -45, 5, -34, 4);
      ctx.bezierCurveTo(-24, 10, -10, 11, 2, 6);
      ctx.closePath();
    };
    traceOuter();
    ctx.fill();

    // Тёплый мягкий теневой тон у основания крыла (особенно красиво у Флаттершай!).
    if (!isFar) {
      ctx.save();
      traceOuter();
      ctx.clip();
      ctx.fillStyle = c.wingInnerShade || c.coatShade;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(-14, -4, 24, 14, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    traceOuter();
    ctx.stroke();

    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-47, -31);
    ctx.quadraticCurveTo(-31, -23, -18, -13);
    ctx.moveTo(-48, -18);
    ctx.quadraticCurveTo(-33, -13, -20, -6);
    ctx.moveTo(-44, -6);
    ctx.quadraticCurveTo(-30, -5, -19, -1);
    ctx.stroke();

    // Внутренний ряд мягких кроющих пёрышек.
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-17, -14, -28, -17);
    ctx.quadraticCurveTo(-32, -13, -26, -8);
    ctx.quadraticCurveTo(-31, -7, -25, -2);
    ctx.quadraticCurveTo(-28, 3, -19, 3);
    ctx.quadraticCurveTo(-11, 6, -3, 3);
    ctx.stroke();
    ctx.restore();
  }

  /** Сборка головы: ушко (с подёргиванием!) -> череп/мордочка -> глаз -> грива -> рог -> шляпа. */
  _drawHeadAssembly(ctx, pony, sway, elapsed) {
    const c = pony.colors;

    // 1. Ушко с мягким округлым кончиком и живым подёргиванием!
    const twitch = pony.earTwitch ? Math.sin(pony.earTwitch * Math.PI * 2) * 0.16 : 0;
    ctx.save();
    ctx.translate(-17, -20);
    ctx.rotate(twitch);
    ctx.translate(17, 20);
    ctx.fillStyle = c.coat;
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = OUTLINE_W;
    ctx.beginPath();
    ctx.moveTo(-10, -26);
    ctx.bezierCurveTo(-14, -37, -18, -44, -22.5, -45);
    ctx.bezierCurveTo(-29.5, -39, -30.5, -23, -24, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Мягкое затемнение внутренней части ушка + фирменная складка!
    ctx.fillStyle = c.earInner;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-22, -41);
    ctx.bezierCurveTo(-16, -33, -16, -24, -18, -18);
    ctx.quadraticCurveTo(-24, -24, -25, -34);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-22.5, -41.5);
    ctx.quadraticCurveTo(-16.2, -33.5, -17.4, -21);
    ctx.moveTo(-21, -27.5);
    ctx.quadraticCurveTo(-24.2, -25.5, -24, -21.5);
    ctx.stroke();
    ctx.restore();

    // 2. Череп и изящная короткая чуть вздёрнутая мордочка FiM!
    const traceHead = () => {
      ctx.beginPath();
      ctx.moveTo(19, -29);
      ctx.bezierCurveTo(27.5, -22, 29.8, -10.5, 30.2, -1.5);
      // Изящная вогнутая переносица и крошечная милая мордочка!
      ctx.bezierCurveTo(33.8, -0.2, 37.2, 2.2, 36.6, 5.8);
      ctx.bezierCurveTo(36.0, 9.4, 32.0, 12.2, 25.8, 13.4);
      // Мягкая пухленькая щёчка и плавный подбородок.
      ctx.bezierCurveTo(17.5, 18.6, 4.5, 20.0, -7.5, 16.8);
      ctx.bezierCurveTo(-24.5, 12.2, -31.5, -4.0, -27.5, -20.0);
      ctx.bezierCurveTo(-22.5, -33.5, -4.0, -39.5, 19, -29);
      ctx.closePath();
    };

    ctx.fillStyle = c.coat;
    traceHead();
    ctx.fill();

    // Деликатный объёмный блик на скуле и мягкая тень по самому низу подбородка.
    ctx.save();
    traceHead();
    ctx.clip();
    ctx.fillStyle = c.coatHighlight;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.ellipse(6, 5, 13, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.coatShade;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(8, 18, 22, 6, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = OUTLINE_W;
    traceHead();
    ctx.stroke();

    // Бесшовно сливаем основание ушка с черепом.
    ctx.fillStyle = c.coat;
    ctx.beginPath();
    ctx.ellipse(-18, -20, 7.5, 8.5, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // 3. Крошечная аккуратная ноздря.
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(31.8, 3.6);
    ctx.quadraticCurveTo(33.2, 2.8, 33.8, 4.0);
    ctx.stroke();

    // 4. Нежный мягкий румянец.
    if (pony.blush > 0.04) {
      ctx.save();
      ctx.globalAlpha = pony.blush * 0.44;
      ctx.fillStyle = '#ff7fa8';
      ctx.beginPath();
      ctx.ellipse(15.5, 7.6, 6.8, 3.6, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Три фирменные веснушки Эпплджек.
    if (c.freckles) {
      ctx.fillStyle = c.freckles;
      ctx.beginPath();
      ctx.arc(8.2, 7.0, 1.5, 0, Math.PI * 2);
      ctx.arc(12.8, 8.8, 1.5, 0, Math.PI * 2);
      ctx.arc(17.2, 7.0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Ротик.
    this._drawMouth(ctx, pony, elapsed);

    // 7. Огромный выразительный глаз в стиле FiM!
    this._drawEye(ctx, pony);

    // 8. Передняя грива (чёлка + обхват вокруг ушка + боковая прядь!).
    this._drawFrontMane(ctx, pony, sway);

    // 9. Рог единорога (поверх чёлки, как на официальных векторах!).
    if (pony.def.hasHorn) {
      this._drawHorn(ctx, pony, elapsed);
    }

    // 10. Ковбойская шляпа Эпплджек.
    if (pony.id === 'trixie') this._drawMagicianHat(ctx, pony);
    else if (pony.def.hasHat) this._drawCowboyHat(ctx, pony);

    // 11. Костюм: борода/шляпа/диадема поверх головы (не закрывает лицо, рог и переднюю гриву).
    this._applyCostume(ctx, 'head', pony, elapsed);
  }

  _drawNPCAccents(ctx, pony) {
    ctx.save();
    if (pony.id==='apple_bloom') {
      ctx.translate(-22,-28);ctx.fillStyle='#F33487';ctx.strokeStyle='#A92360';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-12,-13,-23,-5,-8,4);ctx.bezierCurveTo(-19,15,-7,16,0,5);ctx.bezierCurveTo(8,16,20,13,8,4);ctx.bezierCurveTo(23,-5,12,-13,0,0);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#FFE066';ctx.beginPath();ctx.arc(0,2,2.7,0,Math.PI*2);ctx.fill();
    } else if (pony.id==='sweetie_belle') {
      ctx.strokeStyle='#785B88';ctx.lineWidth=2.4;ctx.fillStyle='#B28DC1';
      for(const [x,y,r] of [[-18,-29,7],[-8,-35,8],[4,-36,7],[15,-31,6]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#F6B8D2';ctx.beginPath();ctx.arc(x-2,y-2,r*.38,0,Math.PI*2);ctx.fill();ctx.fillStyle='#B28DC1';}
    } else if (pony.id==='scootaloo') {
      ctx.fillStyle='#BD1F77';ctx.strokeStyle='#812056';ctx.lineWidth=1.5;
      for(const [x,y] of [[-15,-34],[-5,-39],[6,-39],[17,-33]]){ctx.beginPath();ctx.moveTo(x-5,y+6);ctx.lineTo(x-2,y-4);ctx.lineTo(x+2,y+1);ctx.lineTo(x+6,y-5);ctx.lineTo(x+6,y+7);ctx.closePath();ctx.fill();ctx.stroke();}
    } else if (pony.id==='granny_smith') {
      ctx.fillStyle='#F4F1DC';ctx.strokeStyle='#AAA58E';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(-20,-36,8,0,Math.PI*2);ctx.arc(-13,-42,7,0,Math.PI*2);ctx.arc(-6,-36,8,0,Math.PI*2);ctx.fill();ctx.stroke();
    } else if (pony.id==='trixie') {
      ctx.fillStyle='#e8d267';ctx.strokeStyle='#9b7732';ctx.lineWidth=1.1;
      ctx.beginPath();ctx.arc(0,-28,4,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }

  _drawPrincessTiara(ctx, pony) {
    const colors = { celestia: ['#FFE398','#C671D0'], cadance: ['#FAE37D','#995DB1'] }[pony.id] || ['#FFE398','#C671D0'];
    ctx.save();
    ctx.translate(-1,-30);
    ctx.fillStyle=colors[0]; ctx.strokeStyle='#9c7423'; ctx.lineWidth=1.7;
    ctx.beginPath(); ctx.moveTo(-18,6); ctx.lineTo(-15,-5); ctx.lineTo(-7,1); ctx.lineTo(0,-10); ctx.lineTo(7,1); ctx.lineTo(15,-5); ctx.lineTo(18,6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle=colors[1]; ctx.beginPath(); ctx.arc(0,1,3.2,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  _drawMouth(ctx, pony, elapsed) {
    const c = pony.colors;
    const mouth = pony.mouth;
    ctx.save();
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = 2.05;

    if (mouth === 'big_smile' || (mouth === 'chat' && Math.sin(elapsed * 16) > -0.15)) {
      const open = mouth === 'chat' ? 3.5 + Math.sin(elapsed * 16) * 2.5 : 6.2;
      ctx.fillStyle = '#992d4b';
      ctx.beginPath();
      ctx.moveTo(33.0, 8.6);
      ctx.quadraticCurveTo(28.5, 9.6, 24.4, 8.0);
      ctx.quadraticCurveTo(24.8, 8.8 + open, 29.2, 9.0 + open * 0.82);
      ctx.quadraticCurveTo(32.4, 8.8 + open * 0.45, 33.0, 8.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f78aa6';
      ctx.beginPath();
      ctx.ellipse(28.8, 8.8 + open * 0.55, 2.8, Math.max(1.2, open * 0.28), 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mouth === 'pout') {
      ctx.beginPath();
      ctx.moveTo(32.8, 10.5);
      ctx.quadraticCurveTo(29.0, 9.0, 25.2, 11.4);
      ctx.stroke();
    } else if (mouth === 'wow') {
      ctx.fillStyle = '#992d4b';
      ctx.beginPath();
      ctx.ellipse(29.6, 10.2, 2.3, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mouth === 'gentle') {
      ctx.beginPath();
      ctx.moveTo(32.6, 9.2);
      ctx.quadraticCurveTo(29.0, 11.0, 26.2, 9.6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(33.2, 8.8);
      ctx.quadraticCurveTo(28.8, 11.8, 24.0, 8.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Выразительный мультяшный глаз с 3-ступенчатым градиентом, 2–3 бликами и заострёнными ресницами! */
  _drawEye(ctx, pony) {
    const c = pony.colors;
    const style = pony.def.eyeStyle;
    const expr = pony.blinkDuration > 0 ? 'blink' : pony.expression;

    const cx = 13.8;
    const cy = -7.6;
    const rx = style === 'male' ? 9.8 : style === 'pinkie' ? 11.6 : style === 'fluttershy' ? 11.4 : 11.0;
    const ry = style === 'male' ? 12.6 : style === 'pinkie' ? 15.6 : style === 'rarity' ? 15.0 : 14.6;

    ctx.save();

    if (expr === 'happy' || expr === 'wink') {
      ctx.strokeStyle = '#14141c';
      ctx.lineWidth = 3.1;
      ctx.beginPath();
      ctx.moveTo(cx - rx + 1, cy + 2.5);
      ctx.quadraticCurveTo(cx, cy - ry * 0.78, cx + rx - 1, cy + 2.5);
      ctx.stroke();
      if (style !== 'male') this._drawTaperedLashes(ctx, style, cx - rx + 1.5, cy + 1, true);
      ctx.restore();
      return;
    }

    if (expr === 'blink' || expr === 'closed_soft') {
      ctx.strokeStyle = '#14141c';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - rx + 1, cy + 1.2);
      ctx.quadraticCurveTo(cx, cy + ry * 0.58, cx + rx - 1, cy + 1.2);
      ctx.stroke();
      if (style !== 'male') this._drawTaperedLashes(ctx, style, cx - rx + 1.5, cy + 1.8, true);
      ctx.restore();
      return;
    }

    // Голубые тени над глазом у Рарити!
    if (c.eyeshadow) {
      ctx.fillStyle = c.eyeshadow;
      ctx.beginPath();
      ctx.ellipse(cx - 0.8, cy - 4.8, rx + 2.8, ry * 1.06, -0.08, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
    }

    const traceSclera = () => {
      ctx.beginPath();
      if (style === 'fluttershy') {
        // Нежный чуть наклонённый «добрый» глаз Флаттершай (как на скриншоте #13!).
        ctx.moveTo(cx - rx, cy - 2);
        ctx.bezierCurveTo(cx - rx * 0.88, cy - ry * 1.06, cx + rx * 0.25, cy - ry * 0.96, cx + rx, cy - 0.5);
        ctx.bezierCurveTo(cx + rx * 0.95, cy + ry * 0.98, cx - rx * 0.85, cy + ry * 1.05, cx - rx, cy - 2);
      } else if (style === 'twilight' || style === 'rainbow') {
        // Чуть более выразительный гладкий миндаль (Искорка и Радуга Дэш).
        ctx.moveTo(cx - rx, cy - 1);
        ctx.bezierCurveTo(cx - rx * 0.96, cy - ry * 1.06, cx + rx * 0.78, cy - ry * 1.08, cx + rx, cy - 1);
        ctx.bezierCurveTo(cx + rx * 0.96, cy + ry * 1.02, cx - rx * 0.92, cy + ry * 1.04, cx - rx, cy - 1);
      } else {
        ctx.ellipse(cx, cy, rx, ry, -0.06, 0, Math.PI * 2);
      }
      ctx.closePath();
    };

    ctx.fillStyle = '#ffffff';
    traceSclera();
    ctx.fill();

    // Внутренность глаза: радужка-градиент, зрачок и глянцевые блики!
    ctx.save();
    traceSclera();
    ctx.clip();

    const gx = cx + 1.8 + pony.lookX * 2.5;
    const gy = cy + 0.6 + pony.lookY * 2.6;
    const irx = rx * 0.73;
    const iry = ry * 0.77;

    const irisGrad = ctx.createLinearGradient(gx, gy - iry, gx, gy + iry);
    irisGrad.addColorStop(0, c.eyeTop);
    irisGrad.addColorStop(0.52, c.eyeMid || c.eyeBottom);
    irisGrad.addColorStop(0.86, c.eyeBottom);
    irisGrad.addColorStop(1, c.eyeAccent);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(gx, gy, irx, iry, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Светящийся нижний полумесяц в радужке (делает глаза живыми и «мультяшными»!).
    ctx.fillStyle = c.eyeAccent;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(gx, gy + iry * 0.50, irx * 0.58, iry * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Тонкая тёмная каёмка по верхнему краю радужки (тень от ресниц).
    ctx.fillStyle = c.eyeTop;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * 0.34);
    ctx.globalAlpha = 1;

    // Крупный глянцевый зрачок.
    ctx.fillStyle = '#0e0e15';
    const pupilScale = expr === 'excited' || expr === 'wide' ? 1.1 : expr === 'pout' ? 0.88 : 1.0;
    ctx.beginPath();
    ctx.ellipse(gx + 0.4, gy - 0.2, irx * 0.50 * pupilScale, iry * 0.54 * pupilScale, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Большой фирменный овальный блик сверху-слева + второй снизу-справа!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(gx - irx * 0.28, gy - iry * 0.34, irx * 0.47, iry * 0.43, -0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(gx + irx * 0.28, gy + iry * 0.38, irx * 0.20, iry * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Третья крошечная искорка-блик, когда пони в восторге!
    if (expr === 'excited' || expr === 'wide') {
      ctx.beginPath();
      ctx.arc(gx + irx * 0.32, gy - iry * 0.14, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Верхнее веко (сон / милая обидка).
    if (expr === 'sleepy') {
      ctx.fillStyle = c.eyeshadow || c.coat;
      ctx.fillRect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * 0.90);
      ctx.strokeStyle = '#14141c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - rx - 2, cy - ry * 0.10);
      ctx.quadraticCurveTo(cx, cy - ry * 0.24, cx + rx + 2, cy - ry * 0.06);
      ctx.stroke();
    } else if (expr === 'pout') {
      ctx.fillStyle = c.eyeshadow || c.coat;
      ctx.beginPath();
      ctx.moveTo(cx - rx - 4, cy - ry - 4);
      ctx.lineTo(cx + rx + 4, cy - ry - 4);
      ctx.lineTo(cx + rx + 4, cy - ry * 0.18);
      ctx.lineTo(cx - rx - 4, cy - ry * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#14141c';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - rx - 2, cy - ry * 0.72);
      ctx.lineTo(cx + rx + 2, cy - ry * 0.18);
      ctx.stroke();
    }

    ctx.restore();

    // Утолщённая к внешнему краю глянцевая чёрная подводка верхнего века!
    ctx.strokeStyle = '#14141c';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    if (style === 'fluttershy') {
      ctx.moveTo(cx - rx, cy - 2);
      ctx.bezierCurveTo(cx - rx * 0.88, cy - ry * 1.06, cx + rx * 0.25, cy - ry * 0.96, cx + rx, cy - 0.5);
    } else {
      ctx.ellipse(cx, cy, rx, ry, -0.06, Math.PI * 1.03, Math.PI * 1.98);
    }
    ctx.stroke();

    // Тонкая деликатная линия нижнего века.
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -0.06, Math.PI * 0.06, Math.PI * 0.94);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Заострённые мультяшные реснички!
    if (style !== 'male') this._drawTaperedLashes(ctx, style, cx - rx + 0.4, cy - 4.8, false);
    ctx.restore();
  }

  _drawTaperedLashes(ctx, style, lx, ly, isClosed) {
    ctx.fillStyle = '#14141c';
    const w = isClosed ? 1.15 : 1.55;
    if (style === 'rarity') {
      drawTaperedLash(ctx, lx + 1.2, ly - 3.6, lx - 4.5, ly - 8.2, lx - 7.8, ly - 12.2, w * 1.05);
      drawTaperedLash(ctx, lx + 0.2, ly - 0.2, lx - 5.5, ly - 2.6, lx - 8.8, ly - 5.2, w * 1.05);
      drawTaperedLash(ctx, lx + 0.6, ly + 3.2, lx - 4.6, ly + 2.8, lx - 7.4, ly + 1.2, w);
      if (!isClosed) {
        drawTaperedLash(ctx, lx + 1.0, ly + 9.2, lx - 2.5, ly + 10.6, lx - 4.6, ly + 12.4, w * 0.72);
        drawTaperedLash(ctx, lx + 3.2, ly + 13.0, lx + 0.2, ly + 15.0, lx - 2.0, ly + 16.8, w * 0.7);
        drawTaperedLash(ctx, lx + 6.2, ly + 15.8, lx + 4.0, ly + 18.0, lx + 2.2, ly + 19.6, w * 0.62);
      }
    } else if (style === 'fluttershy') {
      drawTaperedLash(ctx, lx + 1.4, ly - 1.5, lx - 3.5, ly - 5.0, lx - 6.2, ly - 7.5, w * 0.95);
      drawTaperedLash(ctx, lx + 0.4, ly + 2.0, lx - 4.4, ly + 0.4, lx - 7.0, ly - 1.2, w * 0.95);
      drawTaperedLash(ctx, lx + 0.8, ly + 5.2, lx - 3.4, ly + 5.2, lx - 5.8, ly + 4.4, w * 0.85);
    } else if (style === 'rainbow') {
      drawTaperedLash(ctx, lx + 1.4, ly - 4.4, lx - 3.0, ly - 7.0, lx - 6.8, ly - 9.8, w * 1.05);
      drawTaperedLash(ctx, lx + 0.2, ly - 0.5, lx - 3.8, ly - 1.8, lx - 7.8, ly - 3.2, w * 1.05);
      drawTaperedLash(ctx, lx + 0.6, ly + 3.0, lx - 2.8, ly + 2.6, lx - 5.8, ly + 2.2, w * 0.92);
    } else if (style === 'twilight') {
      drawTaperedLash(ctx, lx + 1.6, ly - 4.5, lx - 2.6, ly - 7.2, lx - 6.2, ly - 10.2, w * 1.0);
      drawTaperedLash(ctx, lx + 0.4, ly - 0.6, lx - 3.6, ly - 2.0, lx - 7.2, ly - 3.8, w * 1.0);
      drawTaperedLash(ctx, lx + 0.8, ly + 2.8, lx - 2.4, ly + 2.4, lx - 4.8, ly + 1.8, w * 0.8);
    } else {
      // Пинки Пай и Эпплджек.
      drawTaperedLash(ctx, lx + 1.2, ly - 3.4, lx - 3.8, ly - 6.8, lx - 6.6, ly - 10.2, w);
      drawTaperedLash(ctx, lx + 0.2, ly + 0.0, lx - 4.4, ly - 1.8, lx - 7.2, ly - 3.8, w);
      drawTaperedLash(ctx, lx + 0.6, ly + 3.2, lx - 3.4, ly + 2.8, lx - 5.8, ly + 2.0, w * 0.88);
    }
  }

  /** Рог единорога (Искорка и Рарити) с 3 мягкими витками, бликом и сияющей аурой. */
  _drawHorn(ctx, pony, elapsed) {
    const c = pony.colors;
    ctx.save();
    ctx.translate(21, -28.5);
    ctx.rotate(0.72);

    if (pony.magicGlow > 0.02) {
      const pulse = 1 + Math.sin(elapsed * 22) * 0.14;
      ctx.save();
      const aura = ctx.createRadialGradient(0, -10, 2, 0, -10, 26 * pulse);
      aura.addColorStop(0, c.magic);
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = pony.magicGlow * 0.55;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -10, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = pony.magicGlow * 0.88;
      ctx.strokeStyle = c.magic;
      ctx.lineWidth = 8.2 * pulse;
      ctx.beginPath();
      ctx.moveTo(-4.6, 1.5);
      ctx.lineTo(0, -24);
      ctx.lineTo(4.6, 1.5);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = c.coat;
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = 2.35;
    ctx.beginPath();
    ctx.moveTo(-4.7, 2.2);
    ctx.quadraticCurveTo(-2.9, -12, 0, -23.5);
    ctx.quadraticCurveTo(2.9, -12, 4.7, 2.2);
    ctx.quadraticCurveTo(0, 4.4, -4.7, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Тонкий белый блик вдоль рога.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-1.2, -1.5);
    ctx.lineTo(-0.3, -18.5);
    ctx.stroke();

    // Спиральные витки.
    ctx.strokeStyle = c.coatOutline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3.4, -3.8);
    ctx.quadraticCurveTo(0, -2.0, 3.4, -5.4);
    ctx.moveTo(-2.4, -10.5);
    ctx.quadraticCurveTo(0, -8.8, 2.4, -12.0);
    ctx.moveTo(-1.3, -16.4);
    ctx.quadraticCurveTo(0, -15.3, 1.3, -17.4);
    ctx.stroke();

    ctx.restore();
  }

  // ============================================================================
  // ДЕТАЛИЗИРОВАННЫЕ ГРИВЫ И ХВОСТЫ (БЕСШОВНО ВОКРУГ УШКА, С БЛИКАМИ И ПРЯДЯМИ!)
  // ============================================================================

  _drawBackMane(ctx, pony, sway) {
    const c = pony.colors;
    ctx.save();
    ctx.rotate(sway * 0.55);
    ctx.lineWidth = OUTLINE_W;

    switch (pony.id) {
      case 'twilight': {
        ctx.fillStyle = c.maneShade;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-14, -26);
        ctx.bezierCurveTo(-34, -14, -36, 14, -33, 30);
        ctx.lineTo(-14, 28);
        ctx.lineTo(-10, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'pinkie': {
        ctx.fillStyle = c.mane;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-18, -30);
        ctx.bezierCurveTo(-38, -36, -46, -18, -37, -4);
        ctx.bezierCurveTo(-48, 6, -43, 24, -27, 26);
        ctx.lineTo(-10, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'rainbow': {
        ctx.fillStyle = c.rainbow[5];
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.quadraticCurveTo(-34, -12, -39, 10);
        ctx.lineTo(-26, 8);
        ctx.lineTo(-12, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'fluttershy': {
        ctx.fillStyle = c.mane;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-12, -30);
        ctx.bezierCurveTo(-36, -24, -40, 12, -28, 36);
        ctx.lineTo(-12, 26);
        ctx.lineTo(-8, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'rarity': {
        ctx.fillStyle = c.maneShade;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-14, -28);
        ctx.bezierCurveTo(-34, -18, -36, 8, -26, 26);
        ctx.lineTo(-12, 20);
        ctx.lineTo(-8, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'applejack': {
        ctx.fillStyle = c.maneShade;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-14, -26);
        ctx.bezierCurveTo(-30, -16, -32, 4, -24, 18);
        ctx.lineTo(-12, 12);
        ctx.lineTo(-8, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      default: {
        if (pony.def.isNPC || pony.id === 'cadance') {
          ctx.fillStyle = c.maneShade || c.mane;
          ctx.strokeStyle = c.maneOutline;
          ctx.beginPath();
          if(pony.def.flowMane){
            ctx.moveTo(-15,-28);ctx.bezierCurveTo(-38,-21,-48,10,-45,31);ctx.quadraticCurveTo(-43,45,-30,44);ctx.quadraticCurveTo(-25,37,-34,29);ctx.quadraticCurveTo(-27,7,-11,-8);
          }else{
            ctx.moveTo(-15, -28);ctx.bezierCurveTo(-35, -20, -39, 4, -27, 25);ctx.quadraticCurveTo(-18, 12, -11, -8);
          }
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        break;
      }
    }
    if (pony.def.flowMane) {
      ctx.save();
      ctx.beginPath();
      if(pony.def.flowMane){ctx.moveTo(-17,-27);ctx.bezierCurveTo(-38,-16,-48,10,-45,31);ctx.quadraticCurveTo(-43,45,-30,44);ctx.quadraticCurveTo(-25,37,-34,29);ctx.quadraticCurveTo(-17,4,-11,-8);}
      else{ctx.moveTo(-17,-27);ctx.bezierCurveTo(-38,-16,-39,8,-27,25);ctx.quadraticCurveTo(-17,15,-11,-8);}
      ctx.closePath();ctx.clip();
      pony.def.flowMane.forEach((color,i)=>{ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-38+i*4,-22);ctx.quadraticCurveTo(-16+i*3,-4,-30+i*4,42);ctx.stroke();});
      if(pony.id==='luna'){ctx.fillStyle='#FFFFFF';for(const [x,y] of [[-25,-14],[-18,1],[-28,11]]){ctx.beginPath();ctx.arc(x,y,1.3,0,Math.PI*2);ctx.fill();}}
      ctx.restore();
    }
    ctx.restore();
  }

  _drawFrontMane(ctx, pony, sway) {
    const c = pony.colors;
    ctx.save();
    ctx.rotate(sway * 0.28);
    ctx.lineWidth = OUTLINE_W;

    switch (pony.id) {
      case 'twilight': {
        // 1. Бесшовная боковая прядь Искорки с фиолетово-малиновыми полосами!
        const traceSide = () => {
          ctx.beginPath();
          ctx.moveTo(-14, -25);
          ctx.quadraticCurveTo(-24, -20, -27, -8);
          ctx.bezierCurveTo(-34, 8, -31, 28, -20, 38);
          ctx.lineTo(-3, 35);
          ctx.bezierCurveTo(-12, 22, -13, 4, -9, -12);
          ctx.quadraticCurveTo(-9, -20, -14, -25);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceSide();
        ctx.fill();
        ctx.save();
        traceSide();
        ctx.clip();
        ctx.fillStyle = c.stripe1;
        ctx.beginPath();
        ctx.moveTo(-26, -14);
        ctx.quadraticCurveTo(-26, 14, -15, 40);
        ctx.lineTo(-9, 40);
        ctx.quadraticCurveTo(-20, 14, -20, -14);
        ctx.fill();
        ctx.fillStyle = c.stripe2;
        ctx.beginPath();
        ctx.moveTo(-21, -14);
        ctx.quadraticCurveTo(-21, 14, -10, 40);
        ctx.lineTo(-5.5, 40);
        ctx.quadraticCurveTo(-16.5, 14, -16.5, -14);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceSide();
        ctx.stroke();

        // 2. Знаменитая прямая ровная чёлка Искорки с диагональной полосой и мягким бликом!
        const traceBangs = () => {
          ctx.beginPath();
          ctx.moveTo(-16, -26);
          ctx.bezierCurveTo(-6, -42, 18, -44, 35, -26);
          ctx.lineTo(41, -13);
          ctx.lineTo(13, -19);
          ctx.quadraticCurveTo(0, -22, -16, -26);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceBangs();
        ctx.fill();
        ctx.save();
        traceBangs();
        ctx.clip();
        ctx.fillStyle = c.stripe1;
        ctx.beginPath();
        ctx.moveTo(4, -42);
        ctx.lineTo(14, -42);
        ctx.lineTo(29, -12);
        ctx.lineTo(20, -12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = c.stripe2;
        ctx.beginPath();
        ctx.moveTo(12, -42);
        ctx.lineTo(20, -42);
        ctx.lineTo(35, -12);
        ctx.lineTo(27, -12);
        ctx.closePath();
        ctx.fill();
        // Мягкий глянцевый блик сверху чёлки.
        ctx.strokeStyle = c.maneHighlight;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-8, -32);
        ctx.quadraticCurveTo(10, -39, 28, -28);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceBangs();
        ctx.stroke();
        break;
      }

      case 'pinkie': {
        // 1. Пышные кудрявые облака на шее, бесшовно обнимающие основание ушка!
        const traceSide = () => {
          ctx.beginPath();
          ctx.moveTo(-14, -22);
          ctx.bezierCurveTo(-28, -18, -34, -4, -28, 8);
          ctx.bezierCurveTo(-38, 16, -34, 34, -18, 34);
          ctx.bezierCurveTo(-12, 42, 2, 40, 2, 28);
          ctx.bezierCurveTo(10, 22, 6, 8, -5, 7);
          ctx.bezierCurveTo(-2, -4, -6, -16, -14, -22);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceSide();
        ctx.fill();
        ctx.strokeStyle = c.maneOutline;
        traceSide();
        ctx.stroke();

        // 2. Пышная кудрявая чёлка-облако Пинки Пай!
        const traceTop = () => {
          ctx.beginPath();
          ctx.moveTo(-18, -22);
          ctx.bezierCurveTo(-24, -44, -4, -55, 10, -41);
          ctx.bezierCurveTo(22, -53, 44, -40, 40, -22);
          ctx.bezierCurveTo(48, -13, 39, 0, 30, -7);
          ctx.bezierCurveTo(33, -14, 28, -20, 22, -19);
          ctx.bezierCurveTo(16, -24, 6, -27, -3, -24);
          ctx.bezierCurveTo(-9, -22, -14, -22, -18, -22);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceTop();
        ctx.fill();
        ctx.save();
        traceTop();
        ctx.clip();
        ctx.fillStyle = c.maneHighlight;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.ellipse(2, -42, 10, 5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(24, -40, 11, 5.5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceTop();
        ctx.stroke();

        // Фирменные внутренние завитки-спиральки Пинки Пай!
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(8, -40);
        ctx.bezierCurveTo(13, -32, 6, -26, 1, -29);
        ctx.moveTo(28, -38);
        ctx.bezierCurveTo(34, -30, 28, -22, 23, -25);
        ctx.moveTo(-24, 12);
        ctx.bezierCurveTo(-16, 10, -12, 18, -17, 24);
        ctx.moveTo(-12, 30);
        ctx.bezierCurveTo(-6, 30, -3, 24, -7, 20);
        ctx.stroke();
        break;
      }

      case 'rainbow': {
        const rb = c.rainbow;
        // 1. Острая растрёпанная зелёно-сине-фиолетовая грива на шее (обхватывает ушко!).
        const traceNeck = () => {
          ctx.beginPath();
          ctx.moveTo(-15, -24);
          ctx.quadraticCurveTo(-26, -16, -34, 4);
          ctx.quadraticCurveTo(-39, 14, -38, 24);
          ctx.lineTo(-28, 19);
          ctx.quadraticCurveTo(-27, 34, -18, 43);
          ctx.lineTo(-11, 31);
          ctx.lineTo(-1, 39);
          ctx.quadraticCurveTo(-2, 18, -9, -4);
          ctx.quadraticCurveTo(-9, -15, -15, -24);
          ctx.closePath();
        };
        ctx.save();
        traceNeck();
        ctx.clip();
        ctx.fillStyle = rb[5];
        ctx.fillRect(-44, -26, 48, 74);
        ctx.fillStyle = rb[4];
        ctx.beginPath();
        ctx.moveTo(-22, -26);
        ctx.quadraticCurveTo(-25, 10, -20, 46);
        ctx.lineTo(6, 46);
        ctx.lineTo(6, -26);
        ctx.fill();
        ctx.fillStyle = rb[3];
        ctx.beginPath();
        ctx.moveTo(-15, -26);
        ctx.quadraticCurveTo(-14, 12, -8, 46);
        ctx.lineTo(6, 46);
        ctx.lineTo(6, -26);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceNeck();
        ctx.stroke();

        // 2. Колючая стремительная радужная чёлка (красный, оранжевый, жёлтый)!
        const traceTop = () => {
          ctx.beginPath();
          ctx.moveTo(-16, -24);
          ctx.bezierCurveTo(-10, -48, 20, -55, 48, -37);
          ctx.lineTo(36, -32);
          ctx.lineTo(52, -16);
          ctx.lineTo(30, -20);
          ctx.lineTo(34, -11);
          ctx.quadraticCurveTo(14, -24, -4, -23);
          ctx.closePath();
        };
        ctx.save();
        traceTop();
        ctx.clip();
        ctx.fillStyle = rb[0];
        ctx.fillRect(-20, -58, 80, 54);
        ctx.fillStyle = rb[1];
        ctx.beginPath();
        ctx.moveTo(-16, -29);
        ctx.bezierCurveTo(2, -43, 25, -41, 54, -20);
        ctx.lineTo(54, -4);
        ctx.lineTo(-16, -4);
        ctx.fill();
        ctx.fillStyle = rb[2];
        ctx.beginPath();
        ctx.moveTo(-16, -22);
        ctx.bezierCurveTo(4, -32, 24, -29, 52, -11);
        ctx.lineTo(52, 2);
        ctx.lineTo(-16, 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceTop();
        ctx.stroke();
        break;
      }

      case 'fluttershy': {
        // 1. Шелковистая боковая прядь Флаттершай поверх плеча с нежным завитком!
        const traceSide = () => {
          ctx.beginPath();
          ctx.moveTo(-15, -24);
          ctx.bezierCurveTo(-30, -10, -32, 22, -18, 36);
          ctx.bezierCurveTo(-8, 45, 7, 40, 4, 27);
          ctx.bezierCurveTo(0, 32, -8, 30, -12, 21);
          ctx.bezierCurveTo(-15, 9, -11, -8, -7, -18);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceSide();
        ctx.fill();
        ctx.strokeStyle = c.maneOutline;
        traceSide();
        ctx.stroke();

        // 2. Длинная струящаяся волна чёлки, красиво обрамляющая лицо и заканчивающаяся спиралью!
        const traceFront = () => {
          ctx.beginPath();
          ctx.moveTo(-16, -26);
          ctx.bezierCurveTo(-8, -47, 22, -49, 38, -30);
          ctx.bezierCurveTo(49, -16, 49, 10, 37, 22);
          ctx.bezierCurveTo(30, 27, 23, 21, 27, 15);
          ctx.bezierCurveTo(36, 10, 36, -10, 28, -21);
          ctx.bezierCurveTo(17, -32, -2, -31, -16, -26);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceFront();
        ctx.fill();
        ctx.save();
        traceFront();
        ctx.clip();
        ctx.strokeStyle = c.maneHighlight;
        ctx.lineWidth = 4.6;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.moveTo(-6, -34);
        ctx.bezierCurveTo(14, -44, 34, -34, 41, -10);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceFront();
        ctx.stroke();

        // Тонкие волнистые линии прядей (как на скриншоте #13!).
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(4, -39);
        ctx.bezierCurveTo(23, -39, 40, -22, 39, 4);
        ctx.moveTo(-20, -8);
        ctx.bezierCurveTo(-24, 10, -20, 27, -8, 34);
        ctx.moveTo(-14, -10);
        ctx.bezierCurveTo(-18, 6, -15, 22, -5, 29);
        ctx.stroke();
        break;
      }

      case 'rarity': {
        // 1. Элегантная уложенная боковая прядь, переходящая в объёмный спиральный валик!
        const traceSide = () => {
          ctx.beginPath();
          ctx.moveTo(-14, -24);
          ctx.bezierCurveTo(-28, -16, -35, 6, -28, 30);
          ctx.bezierCurveTo(-22, 44, -2, 46, 7, 36);
          ctx.bezierCurveTo(12, 29, 7, 20, -4, 16);
          ctx.bezierCurveTo(-12, 10, -13, -4, -9, -15);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceSide();
        ctx.fill();
        ctx.save();
        traceSide();
        ctx.clip();
        ctx.strokeStyle = c.maneHighlight;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-24, -12);
        ctx.bezierCurveTo(-28, 4, -24, 20, -14, 28);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceSide();
        ctx.stroke();

        // 3D спиральный бочонок-локон на плече!
        ctx.fillStyle = c.maneShade;
        ctx.beginPath();
        ctx.ellipse(-10, 32, 13.5, 9.0, 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = c.maneHighlight;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(-10, 32, 9.5, Math.PI * 1.05, Math.PI * 1.9);
        ctx.stroke();
        ctx.strokeStyle = c.maneOutline;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.arc(-10.5, 32, 5.2, 0.25, Math.PI * 1.7);
        ctx.stroke();
        ctx.lineWidth = OUTLINE_W;

        // 2. Высокий скульптурный завиток-волна на лбу Рарити!
        const traceTop = () => {
          ctx.beginPath();
          ctx.moveTo(-17, -25);
          ctx.bezierCurveTo(-11, -50, 22, -57, 44, -37);
          ctx.bezierCurveTo(53, -28, 50, -13, 36, -13);
          ctx.bezierCurveTo(28, -13, 24, -20, 28, -25);
          ctx.bezierCurveTo(32, -27, 36, -22, 33, -19);
          ctx.bezierCurveTo(41, -22, 39, -33, 26, -35);
          ctx.bezierCurveTo(12, -37, -3, -31, -17, -25);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        traceTop();
        ctx.fill();
        ctx.save();
        traceTop();
        ctx.clip();
        ctx.strokeStyle = c.maneHighlight;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-8, -36);
        ctx.bezierCurveTo(10, -48, 30, -46, 44, -30);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        traceTop();
        ctx.stroke();

        ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.quadraticCurveTo(19, -43, 38, -29);
        ctx.moveTo(6, -31);
        ctx.quadraticCurveTo(22, -37, 36, -26);
        ctx.stroke();
        break;
      }

      case 'applejack': {
        // 1. Светлая прядь Эпплджек на плече с красной резинкой и пушистой кисточкой!
        ctx.fillStyle = c.mane;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(-14, -24);
        ctx.bezierCurveTo(-28, -12, -30, 14, -18, 28);
        ctx.lineTo(-5, 25);
        ctx.bezierCurveTo(-12, 13, -11, -2, -8, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-20, -6);
        ctx.quadraticCurveTo(-22, 10, -13, 24);
        ctx.stroke();

        // Пышная кисточка.
        ctx.lineWidth = OUTLINE_W;
        ctx.beginPath();
        ctx.moveTo(-16, 28);
        ctx.bezierCurveTo(-25, 36, -21, 46, -11, 45);
        ctx.lineTo(-9, 41);
        ctx.quadraticCurveTo(-2, 46, 3, 38);
        ctx.lineTo(-1, 35);
        ctx.quadraticCurveTo(4, 29, -7, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Объёмная красная резинка!
        ctx.fillStyle = c.tie;
        ctx.strokeStyle = c.tieOutline;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-19.5, 22.8, 15.5, 5.5, 2.8);
        ctx.fill();
        ctx.stroke();

        // 2. Густая многослойная блондинистая чёлка под шляпой!
        ctx.fillStyle = c.mane;
        ctx.strokeStyle = c.maneOutline;
        ctx.lineWidth = OUTLINE_W;
        ctx.beginPath();
        ctx.moveTo(-16, -25);
        ctx.bezierCurveTo(-6, -43, 21, -45, 36, -30);
        ctx.quadraticCurveTo(45, -24, 47, -19);
        ctx.quadraticCurveTo(36, -17, 29, -20);
        ctx.lineTo(33, -14);
        ctx.quadraticCurveTo(20, -21, 12, -19);
        ctx.lineTo(15, -23);
        ctx.quadraticCurveTo(0, -24, -16, -25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(2, -35);
        ctx.quadraticCurveTo(21, -35, 37, -23);
        ctx.moveTo(6, -29);
        ctx.quadraticCurveTo(20, -29, 30, -22);
        ctx.stroke();
        break;
      }

      default: {
        if (pony.def.isNPC || pony.id === 'cadance') {
          ctx.fillStyle = c.mane; ctx.strokeStyle = c.maneOutline;
          ctx.beginPath();
          if(pony.id==='big_mac'){
            ctx.moveTo(-16,-27);ctx.quadraticCurveTo(-5,-42,12,-35);ctx.lineTo(23,-26);ctx.quadraticCurveTo(5,-28,-2,-19);ctx.closePath();
          }else if(pony.id==='granny_smith'){
            ctx.moveTo(-17,-27);ctx.quadraticCurveTo(-4,-41,15,-34);ctx.lineTo(31,-22);ctx.quadraticCurveTo(14,-26,5,-17);ctx.closePath();
          }else{
            ctx.moveTo(-17,-27); ctx.bezierCurveTo(-4,-43,22,-42,34,-24);
            ctx.quadraticCurveTo(21,-27,12,-18); ctx.quadraticCurveTo(-2,-20,-17,-27);
          }
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle=c.maneHighlight; ctx.globalAlpha=0.55; ctx.lineWidth=3;
          ctx.beginPath();ctx.quadraticCurveTo(4,-37,22,-32);ctx.stroke();
        }
        break;
      }
    }
    if (pony.def.flowMane) {
      ctx.save();ctx.beginPath();ctx.moveTo(-17,-27);ctx.bezierCurveTo(-4,-43,22,-42,34,-24);ctx.quadraticCurveTo(21,-27,12,-18);ctx.quadraticCurveTo(-2,-20,-17,-27);ctx.closePath();ctx.clip();
      pony.def.flowMane.forEach((color,i)=>{ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-14+i*5,-37);ctx.quadraticCurveTo(4+i*3,-29,25+i*2,-22);ctx.stroke();});
      if(pony.id==='luna'){ctx.fillStyle='#FFFFFF';for(const [x,y] of [[-8,-31],[7,-35],[19,-28]]){ctx.beginPath();ctx.arc(x,y,1.2,0,Math.PI*2);ctx.fill();}}
      ctx.restore();
    }
    ctx.restore();
  }

  _drawMagicianHat(ctx) {
    ctx.save();ctx.translate(-4,-31);ctx.rotate(-.12);ctx.lineWidth=2.2;ctx.strokeStyle='#7B5ACE';
    ctx.fillStyle='#9C82DA';ctx.beginPath();ctx.moveTo(-24,5);ctx.quadraticCurveTo(-2,12,23,4);ctx.lineTo(19,10);ctx.quadraticCurveTo(0,16,-22,10);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-11,5);ctx.lineTo(-4,-37);ctx.quadraticCurveTo(0,-43,5,-36);ctx.lineTo(16,5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#B8E0F9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-3);ctx.quadraticCurveTo(2,0,13,-4);ctx.stroke();
    ctx.fillStyle='#FAF99D';ctx.strokeStyle='#7B5ACE';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(1,-22);ctx.lineTo(3,-17);ctx.lineTo(8,-17);ctx.lineTo(4,-14);ctx.lineTo(6,-9);ctx.lineTo(1,-12);ctx.lineTo(-3,-9);ctx.lineTo(-2,-14);ctx.lineTo(-6,-17);ctx.lineTo(-1,-17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }

  _drawCowboyHat(ctx, pony) {
    const c = pony.colors;
    ctx.save();
    ctx.translate(-8, -33.5);
    ctx.rotate(-0.40);
    ctx.lineWidth = OUTLINE_W * 0.95;
    ctx.strokeStyle = c.hatOutline;

    // Тулья (верхняя часть с двойной волной).
    const traceCrown = () => {
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.bezierCurveTo(-23, -17, -16, -26, -10.5, -27);
      ctx.quadraticCurveTo(0, -15, 10.5, -27);
      ctx.bezierCurveTo(17, -26, 23, -16, 23, 0);
      ctx.closePath();
    };
    ctx.fillStyle = c.hat;
    traceCrown();
    ctx.fill();
    // Мягкий светлый блик сверху тульи (БЕЗ обводки!).
    ctx.fillStyle = c.hatLight;
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.ellipse(-9, -15, 6.5, 4.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(9, -15, 6.5, 4.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    traceCrown();
    ctx.stroke();

    // Поля шляпы.
    ctx.fillStyle = c.hatShade;
    ctx.beginPath();
    ctx.moveTo(-34, -5.5);
    ctx.quadraticCurveTo(-19, 8.5, 0, 8.5);
    ctx.quadraticCurveTo(19, 8.5, 34, -5.5);
    ctx.quadraticCurveTo(30, 3.5, 21, 6.5);
    ctx.quadraticCurveTo(0, 12.8, -21, 6.5);
    ctx.quadraticCurveTo(-30, 3.5, -34, -5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-22, -1);
    ctx.quadraticCurveTo(0, 4.4, 22, -1);
    ctx.stroke();
    ctx.restore();
  }

  /** Детализированные хвосты всех 6 пони с бликами и тонкими линиями прядей! */
  _drawTail(ctx, pony) {
    const c = pony.colors;
    ctx.lineWidth = OUTLINE_W;

    switch (pony.id) {
      case 'twilight': {
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.bezierCurveTo(-18, -23, -48, -4, -50, 35);
          ctx.lineTo(-22, 48);
          ctx.bezierCurveTo(-22, 18, -10, 4, 2, 7);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        trace();
        ctx.fill();
        ctx.save();
        trace();
        ctx.clip();
        ctx.fillStyle = c.stripe1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-19, -12, -39, 4, -40, 46);
        ctx.lineTo(-31, 48);
        ctx.bezierCurveTo(-29, 12, -14, -2, 2, 4);
        ctx.fill();
        ctx.fillStyle = c.stripe2;
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.bezierCurveTo(-16, -6, -33, 8, -33, 48);
        ctx.lineTo(-26, 50);
        ctx.bezierCurveTo(-25, 16, -12, 2, 2, 6);
        ctx.fill();
        ctx.strokeStyle = c.maneHighlight;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-6, -4);
        ctx.bezierCurveTo(-22, -16, -40, 0, -42, 26);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        trace();
        ctx.stroke();
        break;
      }

      case 'pinkie': {
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(2, -1);
          ctx.bezierCurveTo(-12, -28, -40, -22, -36, 0);
          ctx.bezierCurveTo(-55, 2, -59, 28, -40, 36);
          ctx.bezierCurveTo(-50, 50, -29, 62, -18, 48);
          ctx.bezierCurveTo(-10, 54, 1, 42, -8, 29);
          ctx.bezierCurveTo(2, 22, -2, 8, -10, 8);
          ctx.quadraticCurveTo(-4, 4, 2, -1);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        trace();
        ctx.fill();
        ctx.save();
        trace();
        ctx.clip();
        ctx.fillStyle = c.maneHighlight;
        ctx.globalAlpha = 0.34;
        ctx.beginPath();
        ctx.ellipse(-22, -8, 12, 6, -0.4, 0, Math.PI * 2);
        ctx.ellipse(-42, 16, 8, 12, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        trace();
        ctx.stroke();

        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-24, -6);
        ctx.bezierCurveTo(-32, 8, -22, 16, -16, 12);
        ctx.moveTo(-38, 22);
        ctx.bezierCurveTo(-28, 24, -22, 34, -28, 42);
        ctx.moveTo(-18, 36);
        ctx.quadraticCurveTo(-10, 38, -12, 46);
        ctx.stroke();
        break;
      }

      case 'rainbow': {
        const rb = c.rainbow;
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(3, -1);
          ctx.bezierCurveTo(-20, -25, -48, -4, -50, 33);
          ctx.lineTo(-59, 50);
          ctx.lineTo(-41, 39);
          ctx.lineTo(-44, 56);
          ctx.lineTo(-27, 39);
          ctx.bezierCurveTo(-26, 14, -12, 2, 2, 7);
          ctx.closePath();
        };
        ctx.save();
        trace();
        ctx.clip();
        // Красный сверху/снаружи -> фиолетовый снизу/внутри (канонично как в FiM!).
        ctx.fillStyle = rb[0];
        ctx.fillRect(-66, -28, 76, 92);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = rb[i];
          ctx.lineWidth = 7.4;
          const off = (5 - i) * 4.6;
          ctx.beginPath();
          ctx.moveTo(2, 6 - off * 0.54);
          ctx.bezierCurveTo(-17 - off * 0.32, -12 - off * 0.28, -35 - off * 0.65, 6, -35 - off * 0.92, 60);
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        ctx.lineWidth = OUTLINE_W;
        trace();
        ctx.stroke();
        break;
      }

      case 'fluttershy': {
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.bezierCurveTo(-20, -28, -50, -6, -44, 29);
          ctx.bezierCurveTo(-40, 48, -56, 54, -64, 48);
          ctx.bezierCurveTo(-71, 43, -68, 35, -61, 37);
          ctx.bezierCurveTo(-58, 41, -52, 40, -52, 33);
          ctx.bezierCurveTo(-56, 50, -33, 62, -20, 45);
          ctx.bezierCurveTo(-12, 33, -22, 12, -12, 4);
          ctx.quadraticCurveTo(-4, 2, 2, 8);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        trace();
        ctx.fill();
        ctx.save();
        trace();
        ctx.clip();
        ctx.strokeStyle = c.maneHighlight;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.bezierCurveTo(-24, -18, -42, 0, -38, 30);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        trace();
        ctx.stroke();

        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.bezierCurveTo(-23, -13, -38, 6, -33, 35);
        ctx.quadraticCurveTo(-31, 48, -44, 50);
        ctx.moveTo(-8, 3);
        ctx.bezierCurveTo(-20, -4, -30, 12, -26, 38);
        ctx.stroke();
        break;
      }

      case 'rarity': {
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(3, -1);
          ctx.bezierCurveTo(-20, -25, -48, -4, -37, 27);
          ctx.lineTo(-46, 31);
          ctx.bezierCurveTo(-37, 48, -50, 56, -58, 48);
          ctx.bezierCurveTo(-63, 41, -54, 33, -48, 39);
          ctx.bezierCurveTo(-52, 46, -44, 48, -39, 43);
          ctx.bezierCurveTo(-33, 56, -18, 54, -16, 39);
          ctx.lineTo(-22, 35);
          ctx.bezierCurveTo(-18, 12, -10, 2, 2, 7);
          ctx.closePath();
        };
        ctx.fillStyle = c.mane;
        trace();
        ctx.fill();
        ctx.save();
        trace();
        ctx.clip();
        ctx.strokeStyle = c.maneHighlight;
        ctx.lineWidth = 5.4;
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.bezierCurveTo(-23, -15, -36, 4, -29, 31);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = c.maneOutline;
        ctx.lineWidth = OUTLINE_W;
        trace();
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6, 1);
        ctx.bezierCurveTo(-21, -8, -30, 8, -26, 34);
        ctx.stroke();
        break;
      }

      case 'applejack': {
        ctx.fillStyle = c.mane;
        ctx.strokeStyle = c.maneOutline;
        ctx.beginPath();
        ctx.moveTo(3, -1);
        ctx.bezierCurveTo(-20, -27, -50, -6, -44, 31);
        ctx.lineTo(-26, 31);
        ctx.bezierCurveTo(-26, 8, -14, 0, 2, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.moveTo(-6, -2);
        ctx.bezierCurveTo(-25, -13, -38, 4, -35, 29);
        ctx.moveTo(-10, 1);
        ctx.bezierCurveTo(-22, -6, -32, 8, -30, 29);
        ctx.stroke();

        ctx.lineWidth = OUTLINE_W;
        ctx.beginPath();
        ctx.moveTo(-42, 33);
        ctx.bezierCurveTo(-50, 44, -46, 56, -34, 54);
        ctx.lineTo(-32, 48);
        ctx.quadraticCurveTo(-24, 56, -20, 45);
        ctx.quadraticCurveTo(-18, 37, -27, 32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = c.tie;
        ctx.strokeStyle = c.tieOutline;
        ctx.lineWidth = 1.85;
        ctx.beginPath();
        ctx.roundRect(-45, 28, 20.5, 6.2, 3);
        ctx.fill();
        ctx.stroke();
        break;
      }

      default: {
        if ((pony.def.isNPC || pony.id==='cadance') && pony.id!=='spike' && pony.id!=='discord') {
          const trace=()=>{ctx.beginPath();ctx.moveTo(2,-1);ctx.bezierCurveTo(-17,-20,-40,-3,-39,22);ctx.quadraticCurveTo(-40,39,-26,46);ctx.quadraticCurveTo(-12,39,-17,25);ctx.bezierCurveTo(-14,10,-8,4,2,7);ctx.closePath();};
          ctx.fillStyle=c.mane;trace();ctx.fill();
          if(pony.def.flowMane){ctx.save();trace();ctx.clip();pony.def.flowMane.forEach((color,i)=>{ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-39+i*4,0);ctx.quadraticCurveTo(-24+i*4,20,-29+i*3,42);ctx.stroke();});ctx.restore();}
          else {ctx.strokeStyle=c.maneHighlight;ctx.globalAlpha=.38;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,2);ctx.quadraticCurveTo(-27,7,-30,31);ctx.stroke();ctx.globalAlpha=1;}
          ctx.strokeStyle=c.maneOutline;ctx.lineWidth=OUTLINE_W;trace();ctx.stroke();
        }
        break;
      }
    }
  }

  _drawCutieMark(ctx, id) {
    ctx.save();
    ctx.scale(1.1, 1.1);

    switch (id) {
      case 'twilight': {
        ctx.fillStyle = '#eb3d8e';
        traceStar(ctx, 0, 0, 6, 9.8, 3.2, -Math.PI / 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        traceStar(ctx, 0, 0, 6, 4.8, 1.6, -Math.PI / 6);
        ctx.fill();
        for (const [mx, my] of [[-9.5, -6], [9.5, -6], [-10, 4.5], [10, 4.5], [0, 11.2]]) {
          traceStar(ctx, mx, my, 6, 2.8, 1.0, 0);
          ctx.fill();
        }
        break;
      }
      case 'pinkie': {
        ctx.lineWidth = 1.15;
        ctx.strokeStyle = '#f2c130';
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.quadraticCurveTo(-2, 7, 1, 13);
        ctx.stroke();
        ctx.strokeStyle = '#52b4e8';
        ctx.beginPath();
        ctx.moveTo(-6, 5);
        ctx.quadraticCurveTo(-8, 10, -4, 14);
        ctx.moveTo(6, 5);
        ctx.quadraticCurveTo(8, 10, 4, 14);
        ctx.stroke();
        const drawB = (bx, by, fill, stroke) => {
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(bx, by, 3.8, 5.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.ellipse(bx - 1.2, by - 1.6, 0.9, 1.6, -0.3, 0, Math.PI * 2);
          ctx.fill();
        };
        drawB(-6, 1, '#5ec8ff', '#2b95cf');
        drawB(6, 1, '#5ec8ff', '#2b95cf');
        drawB(0, -5, '#ffea52', '#d4a317');
        break;
      }
      case 'rainbow': {
        ctx.fillStyle = '#6cb0d6';
        for (const [px, py, pr] of [[-4.5, -4, 4.6], [0, -6, 5.2], [4.8, -3.8, 4.4]]) {
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffffff';
        for (const [px, py, pr] of [[-4.5, -4, 3.8], [0, -6, 4.4], [4.8, -3.8, 3.6]]) {
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const s of [{ dx: -1.8, color: '#ee3124' }, { dx: 0, color: '#fff017' }, { dx: 1.8, color: '#0093d8' }]) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(s.dx, -2);
          ctx.lineTo(s.dx - 3, 4);
          ctx.lineTo(s.dx + 0.5, 4);
          ctx.lineTo(s.dx - 2, 11);
          ctx.stroke();
        }
        break;
      }
      case 'fluttershy': {
        for (const [bx, by, rot] of [[0, -6, 0.2], [-6.5, 3.5, -0.3], [6.5, 3.5, 0.25]]) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(rot);
          ctx.fillStyle = '#f59bc4';
          ctx.strokeStyle = '#d46b9a';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.ellipse(-2.6, -1, 2.9, 2.0, -0.4, 0, Math.PI * 2);
          ctx.ellipse(2.6, -1, 2.9, 2.0, 0.4, 0, Math.PI * 2);
          ctx.ellipse(-2.0, 1.8, 2.1, 1.5, 0.4, 0, Math.PI * 2);
          ctx.ellipse(2.0, 1.8, 2.1, 1.5, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#3bb5b8';
          ctx.fillRect(-0.8, -2.6, 1.6, 5.4);
          ctx.restore();
        }
        break;
      }
      case 'rarity': {
        for (const [gx, gy] of [[0, -6.5], [-6.4, 2.5], [6.4, 2.5]]) {
          ctx.fillStyle = '#4ec4f5';
          ctx.strokeStyle = '#248fc4';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(gx, gy - 5.4);
          ctx.lineTo(gx + 3.6, gy);
          ctx.lineTo(gx, gy + 5.4);
          ctx.lineTo(gx - 3.6, gy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Грани бриллианта!
          ctx.fillStyle = '#b5eeff';
          ctx.beginPath();
          ctx.moveTo(gx, gy - 5.0);
          ctx.lineTo(gx + 3.0, gy);
          ctx.lineTo(gx, gy - 0.5);
          ctx.lineTo(gx - 3.0, gy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#2da8e0';
          ctx.beginPath();
          ctx.moveTo(gx, gy - 0.5);
          ctx.lineTo(gx + 3.0, gy);
          ctx.lineTo(gx, gy + 5.0);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'applejack': {
        for (const [ax, ay] of [[0, -5.5], [-6.2, 3.2], [6.2, 3.2]]) {
          ctx.fillStyle = '#e63333';
          ctx.strokeStyle = '#a31b1b';
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.arc(ax, ay, 3.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ff9999';
          ctx.beginPath();
          ctx.ellipse(ax - 1.3, ay - 1.2, 1.0, 1.5, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#45b83e';
          ctx.beginPath();
          ctx.ellipse(ax + 1.8, ay - 4.2, 2.2, 1.25, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'apple_bloom': case 'sweetie_belle': case 'scootaloo': {
        // Their earned marks share the three-tone Crusader shield; each center emblem differs.
        ctx.lineWidth=.8;ctx.strokeStyle='#AB3266';ctx.fillStyle='#F5415F';ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(9,-8);ctx.lineTo(8,4);ctx.quadraticCurveTo(0,12,-8,4);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#F6B8D2';ctx.beginPath();ctx.moveTo(-7,-3);ctx.lineTo(7,-3);ctx.lineTo(6,4);ctx.quadraticCurveTo(0,9,-6,4);ctx.closePath();ctx.fill();
        ctx.fillStyle='#BF5D93';ctx.beginPath();ctx.moveTo(-6,2);ctx.lineTo(6,2);ctx.quadraticCurveTo(0,10,-6,2);ctx.fill();
        if(id==='apple_bloom'){
          ctx.fillStyle='#A02699';ctx.strokeStyle='#70145F';ctx.beginPath();ctx.arc(0,-1,4,Math.PI,Math.PI*2);ctx.lineTo(4,2);ctx.quadraticCurveTo(0,7,-4,2);ctx.closePath();ctx.fill();ctx.stroke();
          ctx.fillStyle='#FD41F8';ctx.beginPath();ctx.moveTo(0,-1);ctx.bezierCurveTo(-6,-6,-5,1,0,2);ctx.bezierCurveTo(5,1,6,-6,0,-1);ctx.fill();
        }else if(id==='sweetie_belle'){
          ctx.fillStyle='#A02699';ctx.beginPath();ctx.moveTo(-2,3);ctx.lineTo(-1,-3);ctx.lineTo(3,-1);ctx.lineTo(2,4);ctx.closePath();ctx.fill();ctx.fillStyle='#FD41F8';ctx.beginPath();ctx.arc(4,-1,2,0,Math.PI*2);ctx.fill();ctx.fillRect(3,-3,1,3);
        }else{
          ctx.fillStyle='#A02699';ctx.beginPath();ctx.moveTo(-5,2);ctx.quadraticCurveTo(-4,-4,-1,-3);ctx.lineTo(0,1);ctx.closePath();ctx.fill();
          ctx.fillStyle='#FD41F8';ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(4,-5);ctx.lineTo(3,-1);ctx.lineTo(6,-2);ctx.lineTo(1,5);ctx.lineTo(2,1);ctx.closePath();ctx.fill();
        } break;
      }
      case 'celestia': {
        ctx.fillStyle='#FDD68F';ctx.strokeStyle='#E4AD61';ctx.lineWidth=.8;ctx.beginPath();
        for(let i=0;i<16;i++){const a=-Math.PI/2+i*Math.PI/8,r=i%2?5:9,x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#FDF5B7';ctx.beginPath();ctx.arc(0,0,4.2,0,Math.PI*2);ctx.fill();break;
      }
      case 'luna': {
        ctx.fillStyle='#95E4FF';ctx.strokeStyle='#6E66C0';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#363E7A';ctx.beginPath();ctx.arc(4,-2,7,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#FFFFFF';ctx.beginPath();ctx.arc(-4,-6,1.2,0,Math.PI*2);ctx.arc(-5,4,1,0,Math.PI*2);ctx.arc(1,7,1,0,Math.PI*2);ctx.fill();break;
      }
      case 'cadance': {
        ctx.fillStyle='#80CCDA';ctx.strokeStyle='#653C76';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,8);ctx.bezierCurveTo(-3,5,-10,0,-8,-5);ctx.bezierCurveTo(-6,-10,-1,-8,0,-5);ctx.bezierCurveTo(3,-10,8,-8,8,-4);ctx.bezierCurveTo(8,0,3,5,0,8);ctx.fill();ctx.stroke();
        ctx.strokeStyle='#FAE37D';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,-7);ctx.lineTo(-6,-10);ctx.moveTo(9,-7);ctx.lineTo(6,-10);ctx.stroke();break;
      }
      case 'shining_armor': {
        ctx.fillStyle='#243871';ctx.strokeStyle='#111B26';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-9,3);ctx.lineTo(-8,-7);ctx.lineTo(0,-10);ctx.lineTo(8,-7);ctx.lineTo(9,3);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#ED6C9C';for(const [x,y] of [[0,-5],[-4,0],[4,0]]){ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill();}break;
      }
      case 'trixie': {
        ctx.strokeStyle='#6EA3D3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,7);ctx.lineTo(5,-7);ctx.stroke();ctx.fillStyle='#71A2CD';ctx.strokeStyle='#B7E0FA';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(5,-7);ctx.lineTo(8,-3);ctx.lineTo(5,1);ctx.lineTo(2,-3);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#FAF99D';ctx.beginPath();ctx.moveTo(-5,-9);ctx.quadraticCurveTo(-10,-5,-6,-1);ctx.quadraticCurveTo(-2,2,1,-1);ctx.quadraticCurveTo(-5,-1,-5,-9);ctx.fill();break;
      }
      case 'sunset': {
        ctx.fillStyle='#FFD600';ctx.strokeStyle='#FF794D';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='#EB3044';for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.ellipse(Math.cos(a)*8,Math.sin(a)*8,2.2,4,a,0,Math.PI*2);ctx.fill();}break;
      }
      case 'big_mac': {
        ctx.fillStyle='#5EBA4A';ctx.strokeStyle='#309438';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-2);ctx.bezierCurveTo(-9,-9,-1,-10,0,-5);ctx.bezierCurveTo(2,-10,10,-8,9,-2);ctx.quadraticCurveTo(8,9,0,9);ctx.quadraticCurveTo(-8,8,-9,-2);ctx.fill();ctx.stroke();
        ctx.strokeStyle='#AD8341';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(1,-10);ctx.stroke();ctx.fillStyle='#87D557';ctx.beginPath();ctx.ellipse(4,-9,3,1.5,-.5,0,Math.PI*2);ctx.fill();break;
      }
      case 'granny_smith': {
        ctx.fillStyle='#EACA79';ctx.strokeStyle='#A87950';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-5);ctx.lineTo(9,-5);ctx.lineTo(7,5);ctx.lineTo(0,9);ctx.lineTo(-7,5);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#9B573C';ctx.beginPath();ctx.moveTo(-7,-3);ctx.quadraticCurveTo(0,2,7,-3);ctx.lineTo(6,3);ctx.lineTo(0,7);ctx.lineTo(-6,3);ctx.closePath();ctx.fill();ctx.stroke();break;
      }
      case 'cheese_sandwich': {
        // Canon mark: grilled cheese sandwich crossed with an accordion.
        ctx.fillStyle='#E1D4AC';ctx.strokeStyle='#744126';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(7,-8);ctx.lineTo(11,4);ctx.lineTo(-6,8);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#FFFF13';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(5,-5);ctx.lineTo(8,2);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();
        ctx.strokeStyle='#25150D';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-5);ctx.lineTo(0,6);ctx.moveTo(0,-6);ctx.lineTo(3,5);ctx.stroke();break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  _renderSpriteSheet(ctx, pony, sheet) {
    const { image, meta } = sheet;
    const anim = meta.animations?.[pony.state] || meta.animations?.idle;
    if (!anim) return;
    const frameIdx = Math.floor(pony.stateTime * (anim.fps || 8)) % (anim.frames || 1);
    const sx = frameIdx * meta.frameW;
    const sy = (anim.row || 0) * meta.frameH;
    const dw = meta.drawW || 140;
    const dh = meta.drawH || 140;

    ctx.save();
    ctx.translate(pony.x, pony.y);
    ctx.scale(faceScale(pony) * pony.squashX, pony.squashY);
    ctx.drawImage(image, sx, sy, meta.frameW, meta.frameH, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }

  /** Сияющий хоровод из 6 граненых бриллиантов, вращающихся вокруг Рарити (без 2D-сплющивания!). */
  _drawDiamondOrbit(ctx, pony, elapsed, scale, layer) {
    const dur = 2.2;
    const progress = 1 - Math.max(0, Math.min(1, pony.diamondOrbitTimer / dur));
    const fade = Math.sin(progress * Math.PI);
    const alpha = Math.min(1, fade * 1.45);
    const cx = pony.x;
    const cy = pony.y - 62 * scale;

    ctx.save();
    if (layer === 'back') {
      // Мягкое голубовато-золотое сияние модного прожектора позади Рарити!
      const glow = ctx.createRadialGradient(cx, cy, 10 * scale, cx, cy, 98 * scale);
      glow.addColorStop(0, `rgba(175, 240, 255, ${(alpha * 0.58).toFixed(3)})`);
      glow.addColorStop(0.55, `rgba(218, 178, 255, ${(alpha * 0.28).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(175, 240, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 98 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    const count = 6;
    const rx = (64 + fade * 18) * scale;
    const ry = 22 * scale;
    const cols = ['#7de8ff', '#a8f2ff', '#d6b8ff', '#7de8ff', '#fff0ff', '#8ce8ff'];
    for (let i = 0; i < count; i++) {
      const a = elapsed * 4.8 + (i * Math.PI * 2) / count;
      const depth = Math.sin(a); // -1 сзади, +1 спереди
      if ((layer === 'back' && depth >= 0) || (layer === 'front' && depth < 0)) continue;
      const dx = cx + Math.cos(a) * rx;
      const dy = cy + depth * ry - (16 - i * 4) * scale * Math.sin(a * 0.5) - fade * 12 * scale;
      const ds = (0.78 + (depth + 1) * 0.22) * scale * (0.65 + fade * 0.45);

      ctx.save();
      ctx.globalAlpha = alpha * (0.72 + (depth + 1) * 0.14);
      ctx.translate(dx, dy);
      ctx.rotate(Math.sin(elapsed * 5 + i) * 0.22);
      ctx.fillStyle = cols[i % cols.length];
      ctx.strokeStyle = '#2576b5';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -14 * ds);
      ctx.lineTo(10 * ds, 0);
      ctx.lineTo(0, 14 * ds);
      ctx.lineTo(-10 * ds, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Блик на грани.
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -11 * ds);
      ctx.lineTo(5 * ds, -1 * ds);
      ctx.lineTo(0, 1 * ds);
      ctx.lineTo(-4 * ds, -2 * ds);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /** «Кристальное сердце любви» принцессы Каденс: розово-золотое сияние, хоровод сердечек и большое гранёное сердце-кристалл. */
  _drawLoveAura(ctx, pony, elapsed, scale, layer) {
    const dur = 2.4;
    const progress = 1 - Math.max(0, Math.min(1, pony.cadanceLoveTimer / dur));
    const fade = Math.sin(progress * Math.PI);
    const alpha = Math.min(1, fade * 1.5);
    const cx = pony.x;
    const cy = pony.y - 64 * scale;

    const heartPath = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y + r * 0.9);
      ctx.bezierCurveTo(x - r * 1.35, y + r * 0.05, x - r * 1.05, y - r * 1.0, x, y - r * 0.35);
      ctx.bezierCurveTo(x + r * 1.05, y - r * 1.0, x + r * 1.35, y + r * 0.05, x, y + r * 0.9);
      ctx.closePath();
    };

    ctx.save();
    if (layer === 'back') {
      // Мягкое розово-золотое сияние любви позади принцессы.
      const glow = ctx.createRadialGradient(cx, cy, 10 * scale, cx, cy, 112 * scale);
      glow.addColorStop(0, `rgba(255, 190, 230, ${(alpha * 0.62).toFixed(3)})`);
      glow.addColorStop(0.55, `rgba(255, 222, 140, ${(alpha * 0.3).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(160, 225, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 112 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Хоровод из 8 сердечек вокруг Каденс.
    const count = 8;
    const rx = (70 + fade * 22) * scale;
    const ry = (26 + fade * 6) * scale;
    const cols = ['#ff6fb5', '#ffa6d6', '#ffd76e', '#8fe3ff'];
    for (let i = 0; i < count; i++) {
      const a = elapsed * 3.4 + (i * Math.PI * 2) / count;
      const depth = Math.sin(a);
      if ((layer === 'back' && depth >= 0) || (layer === 'front' && depth < 0)) continue;
      const dx = cx + Math.cos(a) * rx;
      const dy = cy + depth * ry - fade * 16 * scale;
      const r = 10 * scale * (0.72 + (depth + 1) * 0.16) * (0.6 + fade * 0.45);
      ctx.save();
      ctx.globalAlpha = alpha * (0.74 + (depth + 1) * 0.13);
      ctx.translate(dx, dy);
      ctx.rotate(Math.sin(elapsed * 4 + i) * 0.2);
      heartPath(0, 0, r);
      ctx.fillStyle = cols[i % cols.length];
      ctx.strokeStyle = '#b83d86';
      ctx.lineWidth = 1.8;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.38, -r * 0.32, r * 0.24, r * 0.16, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (layer === 'front') {
      // Большое гранёное сердце-кристалл парит над головой принцессы.
      const hy = pony.y - (214 + fade * 8 + Math.sin(elapsed * 3.2) * 5) * scale;
      const hr = 22 * scale * (0.55 + fade * 0.55);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, hy);
      ctx.rotate(Math.sin(elapsed * 2.6) * 0.12);
      heartPath(0, 0, hr);
      const grad = ctx.createLinearGradient(-hr, -hr, hr, hr);
      grad.addColorStop(0, '#ffd1ec');
      grad.addColorStop(0.45, '#ff6fb8');
      grad.addColorStop(1, '#9adcff');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#a6387f';
      ctx.lineWidth = 2.2;
      ctx.fill();
      ctx.stroke();
      // Светлая грань кристалла.
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.moveTo(0, hr * 0.7);
      ctx.lineTo(-hr * 0.55, -hr * 0.2);
      ctx.lineTo(0, -hr * 0.32);
      ctx.lineTo(hr * 0.2, hr * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.ellipse(-hr * 0.4, -hr * 0.34, hr * 0.2, hr * 0.12, -0.6, 0, Math.PI * 2);
      ctx.fill();
      // Золотые искорки-звёздочки вокруг кристалла.
      ctx.fillStyle = '#fff3a8';
      for (let i = 0; i < 4; i++) {
        const a = elapsed * 2.2 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * hr * 1.55;
        const sy = Math.sin(a) * hr * 1.1;
        traceStar(ctx, sx, sy, 4, 3.4 * scale * (0.7 + fade * 0.4), 1.2 * scale, a);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /** Погодный зонтик-атрибут (этап 4): держится сбоку, купол выше головы/шляпы. */
  _drawUmbrella(ctx, pony, elapsed, scale) {
    const u = pony.umbrella;
    if (!u || !u.active || !pony.isNPC) return;
    const calm = reducedMotion();
    const tilt = calm ? 0 : (u.tilt || 0) + (u.flutter || 0) + (pony.pose?.bodyTilt || 0) * 0.25;
    const ds = scale || pony.depthScale || 1;
    const facing = pony.facing < 0 ? -1 : 1;
    const gripX = pony.x - facing * 8 * ds;
    const gripY = pony.y - 68 * ds;
    drawWeatherUmbrella(ctx, gripX, gripY, ds, facing, tilt, u.style || 'rain', u.color || '#ff7eb8', u.color2 || '#fff4cc');
  }

  /** Воздушный шарик на изогнутой ниточке, мягко парящий за пони! */
  _drawBalloon(ctx, pony, elapsed, scale) {
    const b = pony.balloon;
    const ax = pony.x - pony.facing * 20 * scale;
    const ay = pony.y - 46 * scale;
    const drag = Math.max(-28, Math.min(28, -(pony.vx || 0) * 0.08));
    const sway = Math.sin(elapsed * 2.8 + pony.animSeed) * 8 + drag;
    const bx = ax - pony.facing * 26 * scale + sway * scale;
    const by = ay - 92 * scale + Math.cos(elapsed * 2.2 + pony.animSeed) * 5 * scale;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) * 0.5 - sway * 0.4 * scale, (ay + by) * 0.5 + 10 * scale, bx, by + 16 * scale);
    ctx.stroke();

    ctx.fillStyle = b.color || '#ff69a8';
    ctx.strokeStyle = b.shade || '#b3306b';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(bx, by, 14.5 * scale, 18 * scale, sway * 0.008, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(bx - 5 * scale, by - 6 * scale, 3.8 * scale, 6 * scale, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Примерка нарядных украшений из Бутика «Карусель» (корона, бантик, венок, очки-звёздочки!). */
  _drawAccessory(ctx, kind, hasHat) {
    ctx.save();
    ctx.lineJoin = 'round';
    const liftY = hasHat ? -16 : 0;
    if (kind === 'crown') {
      ctx.translate(-2, -32 + liftY);
      ctx.fillStyle = '#ffd942';
      ctx.strokeStyle = '#a87200';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-17, -12);
      ctx.lineTo(-7, -4);
      ctx.lineTo(0, -17);
      ctx.lineTo(7, -4);
      ctx.lineTo(17, -12);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff4d94';
      ctx.beginPath();
      ctx.arc(0, -4, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'bow') {
      ctx.translate(-12, -31 + liftY);
      ctx.rotate(-0.22);
      ctx.fillStyle = '#ff69b4';
      ctx.strokeStyle = '#9e2666';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(-10, 0, 10, 7, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10, 0, 10, 7, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'flower') {
      ctx.translate(-1, -28 + liftY);
      const cols = ['#ff9ec9', '#ffffff', '#fff07a', '#b3e5fc', '#ff9ec9'];
      for (let i = 0; i < 5; i++) {
        const fx = -16 + i * 8;
        const fy = Math.abs(i - 2) * 2.2;
        ctx.fillStyle = cols[i];
        ctx.strokeStyle = '#9e7088';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(fx, fy, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffcf2e';
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'glasses') {
      ctx.translate(15, -3);
      ctx.fillStyle = 'rgba(255, 110, 199, 0.45)';
      ctx.strokeStyle = '#ff4fa3';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 9, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -1); ctx.lineTo(-26, -6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.ellipse(-3, -3, 3.2, 1.8, -0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
