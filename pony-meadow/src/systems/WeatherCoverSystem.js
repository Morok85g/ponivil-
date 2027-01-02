import { clampWindDir, clampWindStrength } from '../config/wind.js';
import { WEATHER_KEYS } from '../config/weather.js';
import {
  WEATHER_COVER_LIMITS,
  weatherCoverRole,
  findCoverZoneAt,
  nearestCoverZone,
  coverHash,
} from '../config/weatherCover.js';
import { pickUmbrellaPalette, drawTornUmbrella } from '../render/WeatherCoverRenderer.js';
import { reducedMotion } from '../core/Motion.js';

/**
 * Этап 4: погодные зонтики и укрытия для NPC.
 *
 *  - только NPC на улице при дожде/снеге (Спайк и играбельные — без зонтика);
 *  - роли детерминированы coverHash(id), без Math.random в кадре;
 *  - зонтик — атрибут (не костюм): держится при силе 0–2, при 2 наклон/трепыхание,
 *    при 3 вырывается короткой частицей (пул maxTorn), пони остаётся мокнуть;
 *  - укрытие — ближайшая реальная зона (навес/палатка/беседка/вход/крона):
 *    NPC идёт туда, зонтик складывает, реакции мягче; при силе 3 укрытие
 *    предпочтительнее зонтика;
 *  - лимиты: зонтики-роли 6 из 12 NPC, активных (зонтики + укрытия) не больше 8.
 */
export class WeatherCoverSystem {
  constructor() {
    this._torn = Array.from({ length: WEATHER_COVER_LIMITS.maxTorn }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      rotV: 0,
      age: 0,
      life: 0,
      scale: 1,
      style: 'rain',
      color: '#ff7eb8',
      color2: '#fff4cc',
    }));
    this._tornNext = 0;
    this._maxActiveSeen = 0;
  }

  _resetPony(pony) {
    if (pony.target && pony.target._isCoverTarget) pony.target = null;
    if (pony.umbrella) {
      pony.umbrella.active = false;
      pony.umbrella.torn = false;
      pony.umbrella.role = 'none';
      pony.umbrella.tilt = 0;
      pony.umbrella.flutter = 0;
    }
    pony.sheltered = false;
    pony.coverZoneId = null;
    pony.coverDry = false;
  }

  _spawnTorn(pony, u, dir, strength, amt, calm) {
    const ds = pony.depthScale || 1;
    const canopyX = pony.x - (pony.facing || 1) * WEATHER_COVER_LIMITS.umbrellaGripBack * ds;
    const canopyY = pony.y - (WEATHER_COVER_LIMITS.umbrellaGripY + WEATHER_COVER_LIMITS.umbrellaLength) * ds;
    let p = null;
    for (let i = 0; i < this._torn.length; i++) {
      if (!this._torn[i].active) { p = this._torn[i]; break; }
    }
    if (!p) {
      p = this._torn[this._tornNext % this._torn.length];
      this._tornNext++;
    }
    p.active = true;
    p.x = canopyX;
    p.y = canopyY;
    p.vx = calm ? dir * 70 : dir * (120 + 45 * strength) * Math.max(0.5, amt);
    p.vy = calm ? 0 : -55;
    p.rot = 0;
    p.rotV = calm ? 0 : dir * 4.2;
    p.age = 0;
    p.life = WEATHER_COVER_LIMITS.tornLife;
    p.scale = ds;
    p.style = u.style || 'rain';
    p.color = u.color || '#ff7eb8';
    p.color2 = u.color2 || '#fff4cc';
  }

  update(dt, elapsed, ponies, wind, weather, weatherAmt, activeLocation) {
    const strength = clampWindStrength(wind ? wind.strength : 0);
    const dir = clampWindDir(wind ? wind.dir : 1);
    const amt = Math.max(0, Math.min(1, wind && typeof wind.amt === 'number' ? wind.amt : strength / 3));
    const dirSm = wind && typeof wind.dirSm === 'number' ? wind.dirSm : dir;
    const w = WEATHER_KEYS.includes(weather) ? weather : 'clear';
    // Как в ReactionSystem: пока непогода не набрала 25%, считаем её ясной.
    const effW = w === 'clear' || weatherAmt >= 0.25 ? w : 'clear';
    const bad = effW === 'rain' || effW === 'snow';
    const strong3 = strength >= WEATHER_COVER_LIMITS.strongTearAt;
    const calm = reducedMotion();

    // Пул вырванных зонтиков живёт коротко и не копится.
    for (let i = 0; i < this._torn.length; i++) {
      const p = this._torn[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) { p.active = false; continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 150 * dt;
      p.rot += p.rotV * dt;
    }

    let activeNow = 0;
    for (const pony of ponies) {
      if (!pony.umbrella) {
        pony.umbrella = {
          active: false, torn: false, role: 'none', style: 'rain',
          color: '#ff7eb8', color2: '#fff4cc', tilt: 0, flutter: 0,
        };
      }
      if (!pony.isNPC || pony.location !== 'outdoor') {
        this._resetPony(pony);
        continue;
      }

      const u = pony.umbrella;
      const role = weatherCoverRole(pony);
      u.role = role.umbrella ? 'umbrella' : role.shelter ? 'shelter' : 'none';
      const free = !pony.interaction && !pony.ride && !pony.isSelected && !(pony.sootTimer > 0);
      const blockingTarget = !!(pony.target && !pony.target._isCoverTarget &&
        (pony.target.fromPlayer || pony.target.interactWith || pony.target.door || pony.target.actionProp));

      // Где прячемся: чистое укрытие — всегда в непогоду; пересечение с зонтиком —
      // только при силе 3 (при 0–2 держит зонтик).
      const preferShelter = !!(bad && role.shelter && (strong3 || !role.umbrella));
      let sheltered = false;
      let zone = null;

      if (preferShelter) {
        if (blockingTarget) {
          // Уважаем команду игрока/дверь/аттракцион; укрытие считаем только по факту места.
          zone = findCoverZoneAt(pony.x, pony.z);
          sheltered = !!zone;
        } else if (free) {
          const inZone = findCoverZoneAt(pony.x, pony.z);
          if (inZone) {
            zone = inZone;
            if (pony.target && (pony.target._isCoverTarget || (!pony.target.fromPlayer && !pony.target.interactWith && !pony.target.door && !pony.target.actionProp))) {
              pony.target = null;
            }
            pony.aiTimer = Math.max(pony.aiTimer || 0, 2.5);
            sheltered = true;
          } else {
            zone = nearestCoverZone(pony.x, pony.z);
            if (zone) {
              const t = pony.target;
              const canSteer = !t || t._isCoverTarget || (!t.fromPlayer && !t.interactWith && !t.door && !t.actionProp);
              if (canSteer) {
                if (!t || !t._isCoverTarget || t._coverZoneId !== zone.id || Math.abs(t.x - zone.x) > 4 || Math.abs(t.z - zone.z) > 4) {
                  pony.moveTo(zone.x, zone.z, 0, { run: strength >= 2 });
                  if (pony.target) {
                    pony.target._isCoverTarget = true;
                    pony.target._coverZoneId = zone.id;
                  }
                }
                pony.aiTimer = Math.max(pony.aiTimer || 0, 2.5);
              }
            }
          }
        } else {
          zone = findCoverZoneAt(pony.x, pony.z);
          sheltered = !!zone;
        }
      } else if (pony.target && pony.target._isCoverTarget) {
        // Погода/ветер изменились — отпускаем цель укрытия, возвращаем обычный ИИ.
        pony.target = null;
        pony.aiTimer = Math.min(pony.aiTimer || 0, 0.8);
      } else if (pony.sheltered) {
        pony.aiTimer = Math.min(pony.aiTimer || 0, 0.8);
      }

      pony.sheltered = sheltered;
      pony.coverZoneId = sheltered && zone ? zone.id : null;

      // Зонтик: только NPC-роль, не в укрытии и не по пути в укрытие при силе 3.
      const wantUmbrella = !!(bad && role.umbrella && !sheltered && !preferShelter &&
        !pony.ride && !pony.isSelected && !(pony.sootTimer > 0));

      if (wantUmbrella) {
        const style = effW === 'snow' ? 'snow' : 'rain';
        if (u.style !== style) {
          const pal = pickUmbrellaPalette(coverHash(pony.id, 'umbrella'), style);
          u.style = style;
          u.color = pal.color;
          u.color2 = pal.color2;
        }
        if (strength >= WEATHER_COVER_LIMITS.strongTearAt) {
          if (!u.torn) {
            u.torn = true;
            this._spawnTorn(pony, u, dirSm, strength, amt, calm);
          }
          u.active = false;
        } else {
          u.torn = false;
          u.active = true;
        }
      } else {
        u.active = false;
        // Сброс «вырван» при возврате слабого ветра/ясной погоды/укрытия.
        if (!bad || strength < WEATHER_COVER_LIMITS.strongTearAt || sheltered || preferShelter) u.torn = false;
      }

      // Наклон/трепыхание при силе 2; при reducedMotion — без лишних анимаций.
      if (u.active) {
        const windLocal = dirSm * (pony.facing || 1);
        const maxTilt = strength >= WEATHER_COVER_LIMITS.tiltAt ? 0.34 : 0.06;
        const targetTilt = calm ? 0 : windLocal * maxTilt * amt;
        const targetFlutter = (calm || strength < WEATHER_COVER_LIMITS.tiltAt)
          ? 0
          : Math.sin(elapsed * 13 + (pony.animSeed || 0)) * 0.07 * amt;
        const k = 1 - Math.exp(-9 * dt);
        u.tilt += (targetTilt - u.tilt) * k;
        u.flutter += (targetFlutter - u.flutter) * k;
      } else {
        const decay = Math.exp(-8 * dt);
        u.tilt *= decay;
        u.flutter *= decay;
      }

      pony.coverDry = sheltered || !!u.active;
      if (sheltered) activeNow++;
      else if (u.active) activeNow++;
    }

    // Страховка общего лимита: роли уже дают ≤ 8 (6 зонтиков + 1–4 укрытия).
    if (activeNow > this._maxActiveSeen) this._maxActiveSeen = activeNow;
  }

  /** Короткий полёт вырванных зонтиков (мировые координаты, вне сортировки пони). */
  render(ctx, elapsed, viewLeft, viewRight) {
    let drawn = 0;
    for (let i = 0; i < this._torn.length; i++) {
      const p = this._torn[i];
      if (!p.active) continue;
      if (p.x + 120 < viewLeft || p.x - 120 > viewRight) continue;
      const alpha = Math.max(0, 1 - p.age / p.life);
      drawTornUmbrella(ctx, p.x, p.y, p.scale, p.rot, p.style, p.color, p.color2, alpha);
      drawn++;
    }
    return drawn;
  }
}
