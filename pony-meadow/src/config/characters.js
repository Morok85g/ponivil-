import { PONY_DEFINITIONS, PONY_BY_ID } from './ponies.js';
import { NPC_DEFINITIONS } from './npcs.js';

/**
 * Единый реестр персонажей (Спайк/Дискорд вне общих систем).
 *
 * Реестр — адаптер поверх существующих данных:
 *  - PONY_DEFINITIONS / PONY_BY_ID (Mane 6);
 *  - NPC_DEFINITIONS (Каденс, Спайк, Дискорд и остальные NPC).
 *
 * Каждый персонаж получает основную категорию playable/npc, а также
 * categories (для спецперсонажей добавляется special). Поля isPlayable/isNPC/
 * isSpecial позволяют общим системам итерировать один список без ручных
 * массивов и проверок по id.
 */

export const CHARACTER_CATEGORIES = Object.freeze({
  playable: 'playable',
  npc: 'npc',
  special: 'special',
});

/** Спецперсонажи, переведённые из NPC_DEFINITIONS в играбельный состав. */
export const PLAYABLE_SPECIAL_IDS = Object.freeze(['cadance', 'spike']);

function normalizeCharacterDef(def, isManeSix) {
  const isSpecial = !isManeSix;
  const isPlayable = isManeSix || PLAYABLE_SPECIAL_IDS.includes(def.id);
  const isNPC = !isPlayable;
  let base;
  if (isPlayable && def.isNPC) {
    base = {
      ...def,
      isNPC: false,
      ...(def.id === 'cadance' ? { canFly: true, hasWings: true, hasHorn: true } : {}),
    };
  } else if (def.isNPC === undefined) {
    base = { ...def, isNPC: false };
  } else {
    base = def;
  }
  const category = isPlayable ? CHARACTER_CATEGORIES.playable : CHARACTER_CATEGORIES.npc;
  const categories = isSpecial ? [category, CHARACTER_CATEGORIES.special] : [category];
  return Object.freeze({
    ...base,
    category,
    categories: Object.freeze(categories),
    isPlayable,
    isNPC,
    isSpecial,
  });
}

const maneSixDefs = PONY_DEFINITIONS.map((def) => PONY_BY_ID[def.id] || def);
const playableSpecials = PLAYABLE_SPECIAL_IDS
  .map((id) => NPC_DEFINITIONS.find((def) => def.id === id))
  .filter(Boolean);
const otherNpcs = NPC_DEFINITIONS.filter((def) => !PLAYABLE_SPECIAL_IDS.includes(def.id));

/** Все персонажи в порядке ростера: Mane 6, играбельные спецперсонажи, остальные NPC. */
export const CHARACTER_DEFINITIONS = Object.freeze([
  ...maneSixDefs.map((def) => normalizeCharacterDef(def, true)),
  ...playableSpecials.map((def) => normalizeCharacterDef(def, false)),
  ...otherNpcs.map((def) => normalizeCharacterDef(def, false)),
]);

export const CHARACTER_BY_ID = Object.freeze(
  Object.fromEntries(CHARACTER_DEFINITIONS.map((def) => [def.id, def]))
);

export function getPlayableCharacterDefinitions() {
  return CHARACTER_DEFINITIONS.filter((def) => def.isPlayable);
}

export function getNpcCharacterDefinitions() {
  return CHARACTER_DEFINITIONS.filter((def) => def.isNPC);
}

export function getSpecialCharacterDefinitions() {
  return CHARACTER_DEFINITIONS.filter((def) => def.isSpecial);
}
