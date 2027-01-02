/**
 * Этап 4: зонтики и укрытия от дождя/снега.
 * Чистые данные и детерминированные помощники; состояние живёт в WeatherCoverSystem и Pony.
 * Все имена с префиксом WEATHER_COVER_/weatherCover/coverHash/... уникальны (check-globals 0 дублей).
 */

export const WEATHER_COVER_LIMITS = Object.freeze({
  maxActive: 8, // общий лимит: зонтики + спрятавшиеся
  maxUmbrellas: 6, // 1/2 от 12 NPC (в пределах 1/3–1/2)
  maxTorn: 8, // одновременных «вырванных» зонтиков-частиц
  umbrellaSeedMax: 0.42, // детерминированная доля NPC с зонтиком
  shelterSeedMax: 0.30, // детерминированная доля NPC-укрытий
  strongTearAt: 3, // при силе 3 зонтик вырывается
  tiltAt: 2, // при силе 2 зонтик наклоняется/трепещет, но держится
  umbrellaGripBack: 8, // ручка сбоку/сзади, не перед лицом
  umbrellaGripY: 68, // высота хвата от копыт
  umbrellaLength: 114, // длина спицы: купол выше головы/шляпы/рогов
  tornLife: 0.85, // короткий полёт вырванного зонтика, с
});

/** Детерминированный сдвиг 0..1 по id и соли (без Math.random в кадре). */
export function coverHash(id, salt = '') {
  let h = 2166136261;
  const s = String(salt || '') + String(id || 'pony');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 1000) / 1000;
}

/**
 * Роли для погодных укрытий. Играбельные (включая Спайка) — без зонтика и без авто-укрытия.
 * Часть NPC получает зонтик; часть — укрытие; пересечение держит зонтик до силы 2,
 * а при силе 3 предпочитает укрытие (Дискорд входит в это пересечение).
 */
export function weatherCoverRole(pony) {
  const isNpc = typeof pony === 'string' ? true : !(pony && (pony.isNPC === false || pony.isPlayable === true || (pony.category && pony.category !== 'npc')));
  if (!isNpc) return { umbrella: false, shelter: false };
  const id = typeof pony === 'string' ? pony : pony && pony.id;
  return {
    umbrella: coverHash(id) < WEATHER_COVER_LIMITS.umbrellaSeedMax,
    shelter: coverHash(id, 'roof|') < WEATHER_COVER_LIMITS.shelterSeedMax,
  };
}

function coverZone(id, kind, x, z, halfW, halfD) {
  return Object.freeze({ id, kind, x, z, halfW, halfD });
}

/**
 * Реальные зоны укрытий из кода мира:
 *  - навесы домов FRONT_HOUSES (awning);
 *  - палатки рынка drawMarketStall;
 *  - беседка drawPvGazebo (17260);
 *  - входы OUTDOOR_DOORS (кроме небесной двери);
 *  - кроны яблонь/парковых деревьев/сакур.
 * Без коллизий и физики: простые прямоугольники вокруг известных X/Z.
 */
export const WEATHER_COVER_ZONES = Object.freeze([
  // Навесы FRONT_HOUSES
  coverZone('awning_9120', 'awning', 9120, 554, 76, 34),
  coverZone('awning_10490', 'awning', 10490, 554, 82, 34),
  coverZone('awning_10885', 'awning', 10885, 554, 74, 34),
  coverZone('awning_11215', 'awning', 11215, 554, 80, 34),
  coverZone('awning_12950', 'awning', 12950, 554, 70, 34),
  coverZone('awning_14030', 'awning', 14030, 554, 74, 34),
  coverZone('awning_14865', 'awning', 14865, 554, 72, 34),
  coverZone('awning_15495', 'awning', 15495, 554, 76, 34),
  // Палатки рынка
  coverZone('market_7740', 'market', 7740, 554, 66, 36),
  coverZone('market_9080', 'market', 9080, 554, 66, 36),
  coverZone('market_10140', 'market', 10140, 554, 66, 36),
  coverZone('market_11690', 'market', 11690, 554, 66, 36),
  coverZone('market_12890', 'market', 12890, 554, 66, 36),
  coverZone('market_13155', 'market', 13155, 554, 66, 36),
  coverZone('market_13885', 'market', 13885, 554, 66, 36),
  // Беседка
  coverZone('gazebo_17260', 'gazebo', 17260, 554, 88, 40),
  // Входы (OUTDOOR_DOORS, без Клаудоминиума)
  coverZone('entrance_3200', 'entrance', 3200, 558, 58, 34),
  coverZone('entrance_5760', 'entrance', 5760, 558, 64, 34),
  coverZone('entrance_9660', 'entrance', 9660, 558, 58, 34),
  coverZone('entrance_12485', 'entrance', 12485, 558, 66, 34),
  coverZone('entrance_13520', 'entrance', 13520, 558, 58, 34),
  coverZone('entrance_16020', 'entrance', 16020, 558, 60, 34),
  // Кроны деревьев: опушка/парк/яблоневый сад/сакуры
  coverZone('tree_2620', 'tree', 2620, 556, 58, 32),
  coverZone('tree_2840', 'tree', 2840, 556, 58, 32),
  coverZone('tree_2980', 'tree', 2980, 556, 58, 32),
  coverZone('tree_4010', 'tree', 4010, 556, 62, 32),
  coverZone('tree_4380', 'tree', 4380, 556, 62, 32),
  coverZone('tree_4760', 'tree', 4760, 556, 62, 32),
  coverZone('tree_5010', 'tree', 5010, 556, 62, 32),
  coverZone('tree_5300', 'tree', 5300, 556, 62, 32),
  coverZone('tree_6250', 'tree', 6250, 556, 62, 32),
  coverZone('tree_6460', 'tree', 6460, 556, 62, 32),
  coverZone('tree_6480', 'tree', 6480, 556, 58, 32),
  coverZone('tree_6860', 'tree', 6860, 556, 58, 32),
  coverZone('tree_7380', 'tree', 7380, 556, 62, 32),
  coverZone('tree_7620', 'tree', 7620, 556, 62, 32),
  coverZone('tree_7800', 'tree', 7800, 556, 58, 32),
  coverZone('tree_8880', 'tree', 8880, 556, 58, 32),
  coverZone('tree_16710', 'tree', 16710, 556, 60, 32),
  coverZone('tree_16920', 'tree', 16920, 556, 58, 32),
  coverZone('tree_17100', 'tree', 17100, 556, 60, 32),
  coverZone('tree_17410', 'tree', 17410, 556, 58, 32),
  coverZone('tree_17680', 'tree', 17680, 556, 60, 32),
  coverZone('tree_17860', 'tree', 17860, 556, 60, 32),
  coverZone('tree_18240', 'tree', 18240, 556, 60, 32),
  coverZone('tree_18880', 'tree', 18880, 556, 60, 32),
  coverZone('tree_19580', 'tree', 19580, 556, 60, 32),
]);

/** Первая зона, в которой стоит точка (x,z), или null. */
export function findCoverZoneAt(x, z) {
  for (let i = 0; i < WEATHER_COVER_ZONES.length; i++) {
    const c = WEATHER_COVER_ZONES[i];
    if (Math.abs(x - c.x) <= c.halfW && Math.abs(z - c.z) <= c.halfD) return c;
  }
  return null;
}

/** Ближайшая зона укрытия по X/Z (для детерминированного выбора NPC). */
export function nearestCoverZone(x, z) {
  let best = null;
  let bestD = Infinity;
  for (let i = 0; i < WEATHER_COVER_ZONES.length; i++) {
    const c = WEATHER_COVER_ZONES[i];
    const d = Math.abs(c.x - x) + Math.abs(c.z - z) * 0.35;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}
