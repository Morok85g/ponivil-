import {
  DESIGN_WIDTH,
  FLY_TOP_MARGIN_DOCK,
  FLY_TOP_MARGIN_PORTRAIT,
  FLY_TOP_MARGIN_SIDE,
  GROUND_Z_MAX,
  GROUND_Z_MIN,
  PHYSICS,
  PONY_BODY,
  PONY_STATE,
  WORLD_LEFT_MARGIN,
  WORLD_RIGHT_MARGIN,
  WORLD_WIDTH,
} from '../config/constants.js';

/**
 * Модуль 2.5D-физики (улица + интерьеры домиков):
 *  - Движение по полянке/полу по обеим осям: X (влево/вправо) и Z (вглубь/ближе).
 *  - Вертикальная высота alt (прыжки, гравитация, односторонние платформы, полёт).
 *  - Высокий потолок полёта для пегасов — почти под самую верхнюю кромку экрана!
 */

/** Вычисляет минимальный допустимый worldY копыт в небе (с мягким обходом панели портретов и учётом зума!). */
export function getFlyMinScreenY(screenX, viewport, camera) {
  const zoom = viewport?.zoom || 1;
  const visTop = (camera ? camera.y : 0) + (viewport ? viewport.worldVisTop : 0);
  if (viewport?.isPortrait) {
    return Math.min(20, visTop + FLY_TOP_MARGIN_PORTRAIT / zoom);
  }
  const uiScreenX = DESIGN_WIDTH * 0.5 + (screenX - DESIGN_WIDTH * 0.5) * zoom;
  const distFromCenter = Math.abs(uiScreenX - DESIGN_WIDTH * 0.5);
  const t = Math.max(0, Math.min(1, (distFromCenter - 220) / 110));
  const smooth = t * t * (3 - 2 * t);
  const hudMargin = (FLY_TOP_MARGIN_DOCK - 115 + (FLY_TOP_MARGIN_SIDE - FLY_TOP_MARGIN_DOCK) * smooth) / zoom;
  return visTop + Math.max(0, hudMargin) + 115;
}

/** Обновляет плавное покачивание облаков и упругий отскок платформ при приземлении. */
export function updatePlatforms(platforms, dt, elapsed) {
  for (const p of platforms) {
    const prevAlt = p.alt;
    if (p.bounce > 0) {
      p.bounce = Math.max(0, p.bounce - dt * 2.8);
    }
    const squish = p.bounce > 0 ? Math.sin(p.bounce * Math.PI) * 10 : 0;
    if (typeof p.baseAlt === 'number') {
      p.alt = p.baseAlt + Math.sin(elapsed * p.bobSpeed + p.bobPhase) * p.bobAmp - squish;
    } else {
      if (typeof p._restAlt !== 'number') p._restAlt = p.alt;
      p.alt = p._restAlt - squish * 0.35;
    }
    p.deltaAlt = p.alt - prevAlt;
    p.screenY = p.z - p.alt;
  }
}

/** Выполняет один шаг 2.5D-физики для пони и проверяет коллизии с платформами, батутами и полом/травой. */
function bridgeSurfaceAlt(x, z, platforms) {
  let height = 0;
  for (const p of platforms || []) {
    if (!String(p.id).startsWith('bridge_') || Math.abs(z - p.z) > 46) continue;
    const t = (x - p.x) / p.width;
    if (t < -0.22 || t > 1.22) continue;
    if (p.visual === 'bridge') {
      // Каменные мосты имеют плавную арку: подъём начинается на подходе и опускается к берегу.
      const u = Math.max(0, Math.min(1, t));
      const arch = Math.sin(Math.PI * u);
      const approach = t < 0 ? Math.max(0, 1 + t / 0.22) : t > 1 ? Math.max(0, 1 - (t - 1) / 0.22) : 1;
      height = Math.max(height, p.alt * arch * approach);
    } else {
      // Бревенчатый мостик с пологими подходами к ровному настилу.
      const ramp = 0.22;
      const edge = t < 0 ? Math.max(0, 1 + t / ramp) : t > 1 ? Math.max(0, 1 - (t - 1) / ramp) : 1;
      height = Math.max(height, p.alt * edge);
    }
  }
  return height;
}

export function stepPonyPhysics(pony, platforms, dt, events, viewport, camera, bounds = null) {
  // Пока пони катается на горке, качелях или карусели — траекторией управляет контроллер аттракциона.
  if (pony.ride) return;

  const isFlying = pony.state === PONY_STATE.FLY;
  const prevAlt = pony.alt;
  const wasGrounded = pony.grounded;

  if (pony.dropThroughTimer > 0) {
    pony.dropThroughTimer = Math.max(0, pony.dropThroughTimer - dt);
  }

  // Если пони стоит на качающемся облаке — двигаемся вместе с ним.
  if (pony.grounded && pony.groundPlatform && pony.groundPlatform.deltaAlt) {
    pony.alt += pony.groundPlatform.deltaAlt;
  }

  // Гравитация действует на всех, кроме активно летящего пегаса.
  if (!isFlying) {
    pony.valt -= PHYSICS.gravity * dt;
    if (pony.valt < -1120) pony.valt = -1120;
  }

  // Интегрируем координаты (x, z, alt).
  pony.x += pony.vx * dt;
  pony.z += pony.vz * dt;
  pony.alt += pony.valt * dt;

  // Удерживаем в границах текущей локации (улица 6400 px или комната 1280 px) по X.
  const minX = bounds ? bounds.minX : WORLD_LEFT_MARGIN;
  const maxX = bounds ? bounds.maxX : WORLD_WIDTH - WORLD_RIGHT_MARGIN;
  if (pony.x < minX) {
    pony.x = minX;
    if (pony.vx < 0) pony.vx = 0;
  } else if (pony.x > maxX) {
    pony.x = maxX;
    if (pony.vx > 0) pony.vx = 0;
  }

  // Удерживаем глубину Z на полянке или полу комнаты!
  const minZ = bounds ? bounds.minZ : GROUND_Z_MIN;
  const maxZ = bounds ? bounds.maxZ : GROUND_Z_MAX;
  if (pony.z < minZ) {
    pony.z = minZ;
    if (pony.vz < 0) pony.vz = 0;
  } else if (pony.z > maxZ) {
    pony.z = maxZ;
    if (pony.vz > 0) pony.vz = 0;
  }

  const bridgeFloor = bridgeSurfaceAlt(pony.x, pony.z, platforms);
  // Бегущая по земле пони плавно поднимается на настил и спускается к берегу без прыжка.
  if (wasGrounded && !pony.groundPlatform && !isFlying) {
    pony.alt = bridgeFloor;
    pony.valt = 0;
  }

  // Верхний потолок полёта — на улице под самый верх экрана, в домике под потолок!
  // При прыжке на батуте гарантируем достаточный запас высоты (до 3× обычного прыжка!).
  const screenX = pony.x - (camera ? camera.x : 0);
  const minScreenY = getFlyMinScreenY(screenX, viewport, camera);
  let skyMaxAlt = Math.max(220, pony.z - minScreenY);
  if (pony.trampolineChain > 0 && !bounds?.isIndoors) {
    skyMaxAlt = Math.max(skyMaxAlt, 560);
  }
  const maxAlt = bounds && typeof bounds.maxAlt === 'number' ? Math.min(skyMaxAlt, bounds.maxAlt) : skyMaxAlt;
  if (pony.alt > maxAlt) {
    pony.alt = maxAlt;
    if (pony.valt > 0) pony.valt = 0;
  }

  // Проверка коллизий с односторонними платформами (с учётом глубины Z!).
  let landedPlatform = null;
  const footHalf = PONY_BODY.halfWidth * 0.58;

  if ((!isFlying || pony.valt < -12) && pony.dropThroughTimer <= 0) {
    for (const p of platforms) {
      if (String(p.id).startsWith('bridge_')) continue; // мост — непрерывный участок наземного маршрута, не прыжковая платформа
      const overlapsX = pony.x + footHalf > p.x + 6 && pony.x - footHalf < p.x + p.width - 6;
      if (!overlapsX) continue;

      const zTol = p.bouncy ? 46 : p.surface === 'cloud' ? 42 : 28;
      if (Math.abs(pony.z - p.z) > zTol) continue;

      // На батут можно заскочить и сбоку/на бегу, если копыта на уровне его пружины!
      if (p.bouncy && pony.alt <= p.alt + 14 && pony.valt <= 10 && (!pony.trampolineCooldown || pony.trampolineCooldown <= 0)) {
        if (isFlying && pony.target && pony.target.alt > p.alt + 48) continue;
        landedPlatform = p;
        break;
      }

      const wasAbove = prevAlt >= p.alt - 12;
      const nowAtOrBelow = pony.alt <= p.alt;
      if (wasAbove && nowAtOrBelow && pony.valt <= 0) {
        if (isFlying && pony.target && pony.target.alt > p.alt + 24 && pony.target.platform !== p) {
          continue;
        }
        if (!landedPlatform || p.alt > landedPlatform.alt) {
          landedPlatform = p;
        }
      }
    }
  }

  if (landedPlatform?.bouncy && (!pony.trampolineCooldown || pony.trampolineCooldown <= 0)) {
    // РЕАЛЬНЫЙ БАТУТ: каждый следующий прыжок всё выше, строго до 3× высоты обычного прыжка!
    const mults = PHYSICS.trampolineMults || [1.2, 1.42, 1.59, Math.sqrt(3)];
    pony.trampolineChain = Math.min(mults.length, (pony.trampolineChain || 0) + 1);
    const mult = mults[pony.trampolineChain - 1];
    const baseV = PHYSICS.jumpVelocity + (pony.id === 'pinkie' ? PHYSICS.pinkieJumpBonus : 0);

    pony.alt = landedPlatform.alt + 2;
    pony.z = landedPlatform.z;
    pony.valt = baseV * mult;
    pony.grounded = false;
    pony.groundPlatform = null;
    pony.trampolineCooldown = 0.16;
    pony.trampolineResetTimer = 0;
    landedPlatform.bounce = 1.0;

    // Если пони прибежала на батут (а не пробегает далеко мимо) — остаёмся прыгать на нём вверх-вниз!
    const centerX = landedPlatform.x + landedPlatform.width * 0.5;
    if (!pony.target || pony.target.actionProp?.id === landedPlatform.propId || Math.abs(pony.target.x - centerX) < landedPlatform.width * 0.65) {
      pony.target = null;
      pony.vx *= 0.16;
      pony.vz = 0;
    }

    pony.triggerSquash(1.26 + pony.trampolineChain * 0.045);
    pony.expression = 'excited';
    pony.mouth = 'big_smile';
    pony.setState(PONY_STATE.JUMP, { force: true });
    events.emit('pony:bounce', {
      pony,
      platform: landedPlatform,
      chain: pony.trampolineChain,
      isMax: pony.trampolineChain >= mults.length,
    });
  } else if (landedPlatform) {
    const impact = -pony.valt;
    pony.alt = landedPlatform.alt;
    pony.valt = 0;
    pony.grounded = true;
    pony.groundPlatform = landedPlatform;

    if (!wasGrounded) {
      if (pony.trampolineChain > 0) pony.trampolineResetTimer = 0.35;
      if (isFlying) {
        pony.setState(PONY_STATE.IDLE);
      }
      if (impact > 135) {
        pony.triggerSquash(Math.max(0.84, 1 - impact / 3600));
        landedPlatform.bounce = landedPlatform.surface === 'cloud' ? 1.0 : 0.65;
        events.emit('pony:land', { pony, surface: landedPlatform.surface, impact });
      }
    } else if (pony.trampolineResetTimer > 0) {
      pony.trampolineResetTimer -= dt;
      if (pony.trampolineResetTimer <= 0) pony.trampolineChain = 0;
    }
  } else if (pony.alt <= bridgeFloor) {
    // Береговая земля или плавный настил моста под копытами.
    const impact = -pony.valt;
    pony.alt = bridgeFloor;
    pony.valt = 0;
    pony.grounded = true;
    pony.groundPlatform = null;

    if (!wasGrounded) {
      if (pony.trampolineChain > 0) pony.trampolineResetTimer = 0.35;
      if (isFlying) {
        pony.setState(PONY_STATE.IDLE);
      }
      if (impact > 135) {
        pony.triggerSquash(Math.max(0.84, 1 - impact / 3600));
        events.emit('pony:land', { pony, surface: bridgeFloor > 1 ? 'bridge' : (bounds?.floorSurface || 'grass'), impact });
      }
    } else if (pony.trampolineResetTimer > 0) {
      pony.trampolineResetTimer -= dt;
      if (pony.trampolineResetTimer <= 0) pony.trampolineChain = 0;
    }
  } else {
    pony.grounded = false;
    pony.groundPlatform = null;
  }
}

/** Находит платформу по экранным/мировым координатам тапа (wx, wy). */
export function findPlatformAtScreenPoint(platforms, wx, wy, toleranceY = 44) {
  let best = null;
  let bestDist = Infinity;
  for (const p of platforms) {
    if (wx >= p.x - 16 && wx <= p.x + p.width + 16) {
      const topY = p.z - p.alt;
      const dy = Math.abs(wy - topY);
      const tol = p.visual === 'cloud' ? toleranceY + 14 : toleranceY;
      if (dy <= tol && dy < bestDist) {
        best = p;
        bestDist = dy;
      }
    }
  }
  return best;
}

/** Находит высоту alt ближайшей поверхности строго под пони (для аккуратной тени!). */
export function findSurfaceAltBelow(pony, platforms) {
  let bestAlt = 0;
  if (!platforms) return bestAlt;
  bestAlt = bridgeSurfaceAlt(pony.x, pony.z, platforms);
  for (const p of platforms) {
    if (String(p.id).startsWith('bridge_')) continue;
    if (
      pony.x >= p.x + 8 &&
      pony.x <= p.x + p.width - 8 &&
      Math.abs(pony.z - p.z) <= (p.visual === 'cloud' ? 46 : 32) &&
      p.alt <= pony.alt + 4 &&
      p.alt > bestAlt
    ) {
      bestAlt = p.alt;
    }
  }
  return bestAlt;
}
