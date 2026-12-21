import {
  GROUND_Z_MAX,
  GROUND_Z_MIN,
  PONY_STATE,
  WORLD_LEFT_MARGIN,
  WORLD_RIGHT_MARGIN,
  WORLD_WIDTH,
  ZONE_WIDTH,
} from '../config/constants.js';

/**
 * Автономный ИИ для неактивных пони — работает как на широкой улице (5 биомов, 6400 px),
 * так и внутри любого домика (1280 px), отдельно для каждой локации!
 */

function randomZInBounds(minZ, maxZ) {
  return minZ + 12 + Math.random() * Math.max(20, maxZ - minZ - 24);
}

export class AISystem {
  constructor() {
    // Состав платформ статичен; не создаём два новых больших массива каждый кадр.
    this._platformBuckets = new WeakMap();
  }

  update(dt, ponies, platforms, bounds = null, worldProps = [], events = null) {
    const minX = bounds ? bounds.minX : WORLD_LEFT_MARGIN;
    const maxX = bounds ? bounds.maxX : WORLD_WIDTH - WORLD_RIGHT_MARGIN;
    const minZ = bounds ? bounds.minZ : GROUND_Z_MIN;
    const maxZ = bounds ? bounds.maxZ : GROUND_Z_MAX;
    const isIndoors = Boolean(bounds?.isIndoors);
    const maxAlt = bounds && typeof bounds.maxAlt === 'number' ? bounds.maxAlt - 20 : 410;

    let buckets = this._platformBuckets.get(platforms);
    if (!buckets) {
      buckets = {
        lowPlatforms: platforms.filter((p) => p.visual !== 'cloud' && p.alt <= 120),
        clouds: platforms.filter((p) => p.visual === 'cloud'),
      };
      this._platformBuckets.set(platforms, buckets);
    }
    const { lowPlatforms, clouds } = buckets;

    for (const pony of ponies) {
      if (pony.isSelected || pony.state === PONY_STATE.INTERACT || pony.target || pony.ride) {
        continue;
      }
      const visitor = ponies.find((other) => other.target?.interactWith === pony);
      if (visitor) {
        pony.facing = visitor.x >= pony.x ? 1 : -1;
        continue;
      }

      if (
        (pony.state === PONY_STATE.SIT ||
          pony.state === PONY_STATE.LIE ||
          pony.state === PONY_STATE.SILLY) &&
        pony.stateTime < 5.5
      ) {
        continue;
      }

      pony.aiTimer -= dt;
      if (pony.aiTimer > 0) continue;
      pony.aiTimer = (isIndoors ? 2.8 : 3.4) + Math.random() * (isIndoors ? 4.4 : 6.0);

      const roll = Math.random();

      // Occasionally seek a real play prop; reservations prevent a crowd piling onto one ride.
      if (!isIndoors && events && roll < (pony.def.isNPC ? 0.18 : 0.035)) {
        const usable = worldProps.filter((prop) => ['trampoline','slide','swing','carousel','seesaw'].includes(prop.kind) &&
          !ponies.some((other) => other !== pony && other.location === pony.location &&
            ((other.ride?.propId === prop.id) || (other.target?.actionProp?.id === prop.id))));
        if (usable.length) {
          usable.sort((a,b) => Math.abs(a.x-pony.x)-Math.abs(b.x-pony.x));
          const near = usable.slice(0, Math.min(4,usable.length));
          const prop = near[Math.floor(Math.random()*near.length)];
          const tx = prop.kind === 'slide' ? prop.topX - 36 : prop.kind === 'seesaw' ? prop.x - 72 : prop.x;
          pony.moveTo(tx, prop.approachZ || prop.y, 0, { run: true, wantJump: prop.kind === 'trampoline', actionProp: prop });
          continue;
        }
      }

      // 1. Пегасы взлетают на облака (или аккуратно порхают под потолком комнаты).
      if (pony.def.canFly && roll < (isIndoors ? 0.22 : 0.34)) {
        if (!isIndoors && Math.random() < 0.6 && clouds.length > 0) {
          const nearby = clouds.filter((c) => Math.abs(c.x + c.width * 0.5 - pony.x) < 1200);
          const pool = nearby.length > 0 ? nearby : clouds;
          const cloud = pool[Math.floor(Math.random() * pool.length)];
          const tx = cloud.x + 42 + Math.random() * (cloud.width - 84);
          pony.moveTo(tx, cloud.z, cloud.alt, { wantFly: true, platform: cloud });
        } else {
          const span = isIndoors ? 420 : 820;
          const tx = Math.max(minX + 60, Math.min(maxX - 60, pony.x + (Math.random() - 0.5) * span));
          const tz = minZ + 18 + Math.random() * 52;
          const tAlt = Math.min(maxAlt, (isIndoors ? 130 : 220) + Math.random() * (isIndoors ? 140 : 210));
          pony.moveTo(tx, tz, tAlt, { wantFly: true });
        }
        continue;
      }

      // 2. Подойти поздороваться с подругой в этой же локации.
      if (roll < 0.50 && pony.interactionCooldown <= 0) {
        const friends = ponies.filter(
          (other) =>
            other !== pony &&
            !other.isSelected &&
            other.state !== PONY_STATE.INTERACT &&
            other.interactionCooldown <= 0 &&
            Math.abs(other.x - pony.x) < 620 &&
            other.alt < 90
        );
        if (friends.length > 0) {
          const friend = friends[Math.floor(Math.random() * friends.length)];
          const side = friend.x >= pony.x ? -1 : 1;
          const tx = Math.max(minX + 30, Math.min(maxX - 30, friend.x + side * 126));
          pony.moveTo(tx, friend.z, 0, { run: Math.random() < 0.22 });
          continue;
        }
      }

      // 3. Запрыгнуть на ближайший диванчик / скамейку / пенёк / тюк сена / мостик.
      if (roll < (isIndoors ? 0.72 : 0.66) && pony.alt < 20 && lowPlatforms.length > 0) {
        const nearbyPlats = lowPlatforms.filter((p) => Math.abs(p.x + p.width * 0.5 - pony.x) < 560);
        if (nearbyPlats.length > 0) {
          const plat = nearbyPlats[Math.floor(Math.random() * nearbyPlats.length)];
          const tx = plat.x + 40 + Math.random() * Math.max(20, plat.width - 80);
          pony.moveTo(tx, plat.z, plat.alt, { wantJump: true, platform: plat, run: Math.random() < 0.16 });
          continue;
        }
      }

      // 4. Свободная 2.5D-прогулка по полу/полянке!
      let bestX = pony.x;
      let bestZ = pony.z;
      for (let attempt = 0; attempt < 5; attempt++) {
        let drift = 0;
        if (!isIndoors && Math.random() < 0.28) {
          const homeCenter = (pony.def.homeZone ?? 2) * ZONE_WIDTH + ZONE_WIDTH * 0.5;
          drift = Math.max(-520, Math.min(520, (homeCenter - pony.x) * 0.34));
        }
        const span = isIndoors ? 120 + Math.random() * 260 : 180 + Math.random() * 480;
        const dir = Math.random() < 0.5 ? -1 : 1;
        let cx = pony.x + dir * span + drift;
        if (cx < minX + 36) cx = minX + 70 + Math.random() * 200;
        if (cx > maxX - 36) cx = maxX - 70 - Math.random() * 200;
        const cz = randomZInBounds(minZ, maxZ);
        const crowded = ponies.some(
          (other) => other !== pony && Math.abs(other.x - cx) < 120 && Math.abs(other.z - cz) < 48
        );
        bestX = cx;
        bestZ = cz;
        if (!crowded) break;
      }

      const run = !isIndoors && Math.random() < (pony.id === 'pinkie' || pony.id === 'rainbow' ? 0.30 : 0.12);
      pony.moveTo(bestX, bestZ, 0, { run });
    }
  }
}
