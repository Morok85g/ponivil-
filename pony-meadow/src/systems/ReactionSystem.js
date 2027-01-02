import { PONY_STATE } from '../config/constants.js';
import { REACTION_LIMITS, windRelation } from '../config/reactions.js';
import { WEATHER_KEYS } from '../config/weather.js';
import { clampWindDir, clampWindStrength } from '../config/wind.js';

const REACTION_WIND_ICON = { against: 'strain', with: 'breeze' };
const REACTION_WEATHER_ICON = { rain: 'wet', snow: 'cold', cloudy: 'bored', clear: 'sun' };

/** Детерминированный сдвиг 0..1 по id пони (без Math.random в кадре). */
function reactionSeed(id) {
  let h = 2166136261;
  const s = String(id || 'pony');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 1000) / 1000;
}

/**
 * Этап 3: реакции пони на ветер и погоду (только на улице).
 * Пишет цели в pony.reaction (Pony сглаживает и применяет к позе/скорости/гриве/крыльям).
 * Облачка-эмоции ставятся в pony.bubble с лимитом в кадре и детерминированным таймингом.
 * Сброс таймеров и облачков — при смене ветра/погоды/сезона/локации.
 */
export class ReactionSystem {
  constructor() {
    this._key = '';
    this._clock = 0;
  }

  update(dt, ponies, wind, weather, weatherAmt, seasonKey, activeLocation) {
    const strength = clampWindStrength(wind ? wind.strength : 0);
    const dir = clampWindDir(wind ? wind.dir : 1);
    const amt = Math.max(0, Math.min(1, wind && typeof wind.amt === 'number' ? wind.amt : strength / 3));
    const dirSm = wind && typeof wind.dirSm === 'number' ? wind.dirSm : dir;
    const w = WEATHER_KEYS.includes(weather) ? weather : 'clear';
    // Погода плавно входит/выходит: пока непогода не набрала силу — считаем её ясной.
    const effW = w === 'clear' || weatherAmt >= 0.25 ? w : 'clear';
    const key = `${strength}|${dir}|${effW}|${seasonKey || ''}|${activeLocation || ''}`;

    if (key !== this._key) {
      this._key = key;
      this._clock = 0;
      for (const pony of ponies) {
        if (pony._reactBubbleRef && pony.bubble === pony._reactBubbleRef) pony.bubble = null;
        pony._reactBubbleRef = null;
        pony._reactNextAt = REACTION_LIMITS.bubbleFirstDelay + reactionSeed(pony.id) * 3.0;
      }
    }
    this._clock += dt;

    const strong = strength >= REACTION_LIMITS.windStrongAt;
    const light = strength === REACTION_LIMITS.windLightAt;

    for (const pony of ponies) {
      const r = pony.reaction;
      if (pony.location !== 'outdoor') {
        r.mode = 'none';
        r.amt = 0;
        r.speedMul = 1;
        r.lean = 0;
        r.hair = 0;
        r.flapBoost = 0;
        r.shiver = 0;
        r.weather = 'none';
        pony.windFxDir = 0;
        pony.windFxAmt = 0;
        this._dropBubble(pony);
        continue;
      }

      const st = pony.state;
      const flying = st === PONY_STATE.FLY;
      const moving = Boolean(pony.target) || Math.abs(pony.vx) > 25 || Math.abs(pony.vz) > 25;
      let mx = pony.vx;
      let mz = pony.vz;
      if (pony.target && Math.abs(pony.target.x - pony.x) > 10) mx = pony.target.x - pony.x;
      if (pony.target) mz = pony.target.z - pony.z;
      const rel = moving && !pony.ride ? windRelation(mx, mz, dirSm, true) : 'idle';
      const soft = !pony.def.isNPC;
      const hdir = dirSm * pony.facing; // +1: ветер дует вперёд пони; -1: в морду

      let speedMul = 1;
      let lean = 0;
      let hair = 0;
      let flapBoost = 0;
      let shiver = 0;

      if (strong) {
        if (rel === 'against') {
          // Против ветра: наземные 0.70, пегасы в полёте 0.75, играбельная — мягче (0.83).
          speedMul = soft ? REACTION_LIMITS.speedAgainstSoft : flying ? REACTION_LIMITS.speedAgainstFly : REACTION_LIMITS.speedAgainst;
          lean = (flying ? REACTION_LIMITS.flyLean : REACTION_LIMITS.groundLean) * amt;
          hair = hdir * REACTION_LIMITS.hairAgainst * amt; // hdir < 0 → назад
          flapBoost = REACTION_LIMITS.flapAgainst * amt;
          shiver = REACTION_LIMITS.shiver * amt;
        } else if (rel === 'with') {
          speedMul = soft ? REACTION_LIMITS.speedWithSoft : REACTION_LIMITS.speedWith;
          lean = 0.035 * amt;
          hair = hdir * REACTION_LIMITS.hairWith * amt;
          flapBoost = REACTION_LIMITS.flapWith * amt;
        } else if (rel === 'cross') {
          lean = hdir * REACTION_LIMITS.crossLean * amt;
          hair = hdir * REACTION_LIMITS.hairCross * amt;
          flapBoost = flying ? REACTION_LIMITS.flapWith * 0.3 * amt : 0;
        } else {
          hair = hdir * REACTION_LIMITS.hairCross * amt;
        }
      } else if (light) {
        if (rel === 'against') {
          lean = REACTION_LIMITS.lightLean * amt;
          hair = hdir * REACTION_LIMITS.lightHair * amt; // против ветра — назад
        } else if (rel === 'with') {
          lean = REACTION_LIMITS.lightLean * 0.6 * amt;
          hair = hdir * REACTION_LIMITS.lightHair * amt;
        } else {
          hair = hdir * REACTION_LIMITS.lightHair * 0.7 * amt;
        }
      }

      // Погодные реакции: снег — дрожь (сильнее при ветре), дождь/пасмурно/ясно — облачко и мимика.
      if (effW === 'snow') {
        const coldBoost = strong ? 1.0 : 0.8;
        shiver = Math.max(shiver, REACTION_LIMITS.snowShiver * coldBoost);
      }
      // Визуальные эффекты (капли/пар/блик) читают силу и направление ветра с пони.
      pony.windFxDir = strong ? dirSm : 0;
      pony.windFxAmt = strong ? amt : 0;

      // Этап 4: под зонтиком/в укрытии реакции мягче, а мокрые эффекты не рисуются.
      const sheltered = pony.sheltered === true;
      const umbrellaHeld = !!(pony.umbrella && pony.umbrella.active);
      if (sheltered) {
        shiver *= 0.2;
        hair *= 0.35;
        lean *= 0.35;
        flapBoost *= 0.35;
      } else if (umbrellaHeld) {
        shiver *= 0.25;
      }

      r.mode = rel === 'idle' ? 'idle' : rel;
      r.amt = amt;
      r.speedMul = speedMul;
      r.lean = lean;
      r.hair = hair;
      r.flapBoost = flapBoost;
      r.shiver = shiver;
      r.weather = effW;

      // --- Облачка-эмоции ---
      const reactActive = pony._reactBubbleRef && pony.bubble === pony._reactBubbleRef;
      if (reactActive && (pony.isSelected || pony.interaction || pony.sootTimer > 0)) {
        // Облачко устарело (пони выбрали/начались взаимодействия) — уступаем место.
        this._dropBubble(pony);
      }

      let icon = null;
      if (strong) {
        if (rel === 'against') icon = REACTION_WIND_ICON.against;
        else if (rel === 'with') icon = REACTION_WIND_ICON.with;
      }
      if (!icon) {
        if (effW === 'rain') icon = REACTION_WEATHER_ICON.rain;
        else if (effW === 'snow') icon = REACTION_WEATHER_ICON.snow;
        else if (effW === 'cloudy') icon = REACTION_WEATHER_ICON.cloudy;
        else if (effW === 'clear' && st === PONY_STATE.IDLE && !pony.target && pony.alt < 20) icon = REACTION_WEATHER_ICON.clear;
      }

      const canBubble =
        icon &&
        !pony.isSelected &&
        !pony.interaction &&
        pony.sootTimer <= 0 &&
        !pony.bubble &&
        st !== PONY_STATE.SIT &&
        st !== PONY_STATE.LIE &&
        st !== PONY_STATE.INTERACT &&
        st !== PONY_STATE.SILLY;

      if (canBubble && this._clock >= pony._reactNextAt) {
        if (this._countReactionBubbles(ponies) < REACTION_LIMITS.bubbleMax) {
          pony.setBubble(icon, REACTION_LIMITS.bubbleDuration, 'thought');
          const seed = reactionSeed(pony.id);
          pony.bubble.reaction = true;
          pony._reactBubbleRef = pony.bubble;
          // При дожде облачко «wet» появляется чаще (пауза 4–6 с), иначе 4–8 с.
          const dryMul = (pony.sheltered === true || (pony.umbrella && pony.umbrella.active)) ? 1.75 : 1;
          const every = (effW === 'rain'
            ? REACTION_LIMITS.bubbleEveryRainMin + seed * (REACTION_LIMITS.bubbleEveryRainMax - REACTION_LIMITS.bubbleEveryRainMin)
            : REACTION_LIMITS.bubbleEveryMin + seed * (REACTION_LIMITS.bubbleEveryMax - REACTION_LIMITS.bubbleEveryMin)) * dryMul;
          pony._reactNextAt = this._clock + every;
        } else {
          pony._reactNextAt = this._clock + 0.6;
        }
      }
    }
  }

  _dropBubble(pony) {
    if (pony._reactBubbleRef && pony.bubble === pony._reactBubbleRef) pony.bubble = null;
    pony._reactBubbleRef = null;
  }

  _countReactionBubbles(ponies) {
    let n = 0;
    for (const pony of ponies) {
      if (pony._reactBubbleRef && pony.bubble === pony._reactBubbleRef) n++;
    }
    return n;
  }

  /**
   * Визуальные эффекты реакций поверх пони (мирские координаты, всё аналитически — без аллокаций):
   *  - дождь: 3 капельки стекают по телу/гриве и сдуваются ветром + лёгкий мокрый блик;
   *  - снег: 3 облачка пара изо рта поднимаются вверх/по ветру (чаще при сильном ветре и снеге).
   * Только улица; у играбельной пони тоже видны.
   */
  render(ctx, ponies, elapsed, viewLeft, viewRight) {
    let drawn = 0;
    for (const pony of ponies) {
      if (pony.location !== 'outdoor') continue;
      if (pony.x + 140 < viewLeft || pony.x - 140 > viewRight) continue;
      const w = pony.reaction.weather;
      if (w !== 'rain' && w !== 'snow') continue;
      // Под зонтиком или в укрытии капли/пар не рисуются; после вырывания — возвращаются.
      if (pony.sheltered === true || (pony.umbrella && pony.umbrella.active)) continue;
      const ds = pony.depthScale || 1;
      const seed = reactionSeed(pony.id);
      const wd = pony.windFxDir || 0;
      const wa = pony.windFxAmt || 0;
      const px = pony.x;
      const py = pony.y;
      if (w === 'rain') {
        // Мокрый лёгкий блик/потемнение на корпусе (полупрозрачно, поверх шерсти — костюмы не ломает).
        const wetA = 0.09 + wa * 0.05 + (pony.reaction.mode === 'against' ? 0.03 : 0);
        ctx.save();
        ctx.globalAlpha = wetA;
        ctx.fillStyle = '#2e4d78';
        ctx.beginPath();
        ctx.ellipse(px, py - 104 * ds, 34 * ds, 46 * ds, pony.pose.bodyTilt * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = wetA * 1.15;
        ctx.fillStyle = '#dff1ff';
        ctx.beginPath();
        ctx.ellipse(px - 12 * ds * pony.facing, py - 128 * ds, 11 * ds, 20 * ds, -0.4 * pony.facing, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // 4 капельки на теле/гриве/хвосте: стекают вниз; при сильном ветре сдуваются с боков.
        const drops = DROP_SPOTS;
        ctx.save();
        ctx.fillStyle = '#d6efff';
        ctx.strokeStyle = 'rgba(54, 104, 170, 0.85)';
        ctx.lineWidth = 1.1;
        for (let k = 0; k < drops.length; k++) {
          const sp = drops[k];
          const cycle = (elapsed * (0.55 + k * 0.11) + seed * 1.7 + k * 0.37) % 1;
          const dx = px + (sp[0] + pony.facing * 4) * ds + wd * wa * 20 * cycle * ds;
          const dy = py + (sp[1] + cycle * 30) * ds;
          ctx.beginPath();
          ctx.ellipse(dx, dy, 2.2 * ds, 4.4 * ds, wd * wa * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Пар изо рта: 3 короткоживущих облачка, поднимаются вверх и по ветру.
        const period = wa > 0.6 ? REACTION_LIMITS.breathEveryCold : REACTION_LIMITS.breathEvery;
        ctx.save();
        for (let k = 0; k < 3; k++) {
          const p = ((elapsed + seed * 2.3 + k * (period / 3)) % period) / period;
          if (p > 0.98) continue;
          const hx = px + pony.facing * (36 + p * 12) * ds + wd * wa * 20 * p * ds;
          const hy = py - (146 + p * 38) * ds;
          const r = (3.0 + p * 5.6) * ds;
          ctx.globalAlpha = (1 - p) * 0.62;
          ctx.fillStyle = '#f2f9ff';
          ctx.beginPath();
          ctx.arc(hx, hy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      drawn++;
    }
    return drawn;
  }
}

/** Точки старта капель на теле пони (локальные координаты: x от центра, y от копыт вверх-отрицательно). */
const DROP_SPOTS = [
  [-22, -128],
  [14, -142],
  [26, -98],
  [-6, -84],
];
