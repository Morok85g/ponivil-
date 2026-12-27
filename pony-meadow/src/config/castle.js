import { INTERIOR_WIDTH } from './constants.js';

/**
 * Комнаты замка Кантерлот (этап 2: холл и Малый зал).
 *  - Геометрия комнаты зафиксирована в мировых координатах (зум-фикс):
 *    CASTLE_CEIL_Y — верх стены (низ свода), CASTLE_FLOOR_Y — линия стыка стены и пола.
 *    При зуме меняются только камера/масштаб, эти константы не меняются.
 *  - Вход: клик/тап по башне замка Кантерлот в дальнем фоне → холл `castle_hall`.
 *  - Позиция пони в замке НЕ сохраняется: вход всегда в `enterSpawn`, выход — в `exitSpawnOutdoor`.
 *  - Все объекты у пола (двери, лестница, платформы, props, enterSpawn, approachZ) привязаны
 *    к CASTLE_FLOOR_Y: при сдвиге линии пола сдвигайте их на ту же величину.
 */

/** Верх стены / низ свода (мировой y). Свод занимает y < CASTLE_CEIL_Y. */
export const CASTLE_CEIL_Y = -300;
/** Линия стыка стены и пола (мировой y). Пол занимает y от CASTLE_FLOOR_Y вниз. */
export const CASTLE_FLOOR_Y = 590;

/** Башня замка в дальнем фоне (координаты кэша фона — см. WorldRenderer.getCastleTowerRect). */
export const CASTLE_TOWER = Object.freeze({
  id: 'castle_tower',
  name: 'Замок Кантерлот',
  target: 'castle_hall',
});

export const CASTLE_ROOMS = Object.freeze({
  castle_hall: {
    id: 'castle_hall',
    floor: 1,
    name: 'Холл замка',
    width: INTERIOR_WIDTH,
    castle: true,
    style: 'hall',
    back: null, // null → выход сразу на улицу (порог замка)
    wallTop: '#d6cab6',
    wallBot: '#b9ab93',
    ceilingTop: '#8d8378',
    floorTop: '#fbf1e6',
    floorBot: '#decbe0',
    trimColor: '#b88a54',
    windowXs: [445, 760],
    torches: [{ x: 265, offsetY: 30, side: 'left' }, { x: 265, offsetY: 130, side: 'left' }, { x: 335, offsetY: 30, side: 'right' }, { x: 335, offsetY: 130, side: 'right' }, { x: 605, offsetY: 30, side: 'left' }, { x: 605, offsetY: 130, side: 'left' }, { x: 670, offsetY: 30, side: 'right' }, { x: 670, offsetY: 130, side: 'right' }, { x: 945, offsetY: 30, side: 'left' }, { x: 945, offsetY: 130, side: 'left' }, { x: 1015, offsetY: 30, side: 'right' }, { x: 1015, offsetY: 130, side: 'right' }],
    enterSpawn: { x: 340, z: 654, facing: 1 },
    exitSpawnOutdoor: { x: 12485, z: 580, facing: 1 },
    // exitDoor — для совместимости с общими проверками; реальные двери холла лежат в doors.
    exitDoor: { x: 190, y: 524, width: 92, height: 148, approachZ: 614 },
    doors: [
      { id: 'castle_hall_exit', target: 'outdoor', kind: 'exit', x: 190, y: 524, width: 92, height: 148, approachZ: 614, accent: '#fff08a', label: 'Улица' },
      { id: 'castle_hall_room', target: 'castle_room', kind: 'room', x: 1085, y: 522, width: 96, height: 148, approachZ: 614, accent: '#ffd166', label: 'Малый зал' },
      { id: 'castle_hall_stairs', target: null, kind: 'stairs', soon: true, x: 905, y: 490, width: 130, height: 176, approachZ: 626, accent: '#ffd166', label: 'Этаж 2' },
    ],
    platforms: [
      { id: 'in_castle_hall_bench', x: 360, width: 210, z: 624, alt: 64, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
      { id: 'in_castle_hall_dais', x: 620, width: 150, z: 632, alt: 44, surface: 'stone', visual: 'stage_bt', bounce: 0 },
    ],
    props: [
      { id: 'castle_hall_portrait', kind: 'royal_portrait', x: 578, y: 374, radius: 50, effect: 'sparkles', color: '#ffd166' },
      { id: 'castle_hall_crown', kind: 'royal_crown', x: 640, y: 580, radius: 46, effect: 'magic', color: '#ffe47a' },
    ],
    zones: {
      // Этап 2: зоны смены интерьера (стены, пол, потолок, окна, свет, настенный декор, мебель).
    },
  },

  castle_room: {
    id: 'castle_room',
    floor: 1,
    name: 'Малый зал',
    width: INTERIOR_WIDTH,
    castle: true,
    style: 'room',
    back: 'castle_hall',
    wallTop: '#d8cec0',
    wallBot: '#bcb09d',
    ceilingTop: '#918980',
    floorTop: '#efe7f2',
    floorBot: '#c9bbda',
    trimColor: '#9a7a4a',
    windowXs: [470, 780],
    torches: [{ x: 285, offsetY: 30, side: 'left' }, { x: 285, offsetY: 130, side: 'left' }, { x: 355, offsetY: 30, side: 'right' }, { x: 355, offsetY: 130, side: 'right' }, { x: 605, offsetY: 30, side: 'left' }, { x: 605, offsetY: 130, side: 'left' }, { x: 670, offsetY: 30, side: 'right' }, { x: 670, offsetY: 130, side: 'right' }, { x: 925, offsetY: 30, side: 'left' }, { x: 925, offsetY: 130, side: 'left' }, { x: 995, offsetY: 30, side: 'right' }, { x: 995, offsetY: 130, side: 'right' }],
    enterSpawn: { x: 290, z: 654, facing: 1 },
    exitSpawnOutdoor: { x: 12485, z: 580, facing: 1 },
    exitDoor: { x: 190, y: 524, width: 92, height: 148, approachZ: 614 },
    doors: [
      { id: 'castle_room_exit', target: 'castle_hall', kind: 'exit', x: 190, y: 524, width: 92, height: 148, approachZ: 614, accent: '#fff08a', label: 'Холл' },
      { id: 'castle_room_stairs', target: null, kind: 'stairs', soon: true, x: 1065, y: 490, width: 130, height: 176, approachZ: 626, accent: '#ffd166', label: 'Этаж 2' },
    ],
    platforms: [
      { id: 'in_castle_room_bench', x: 450, width: 200, z: 624, alt: 64, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
    ],
    props: [
      { id: 'castle_room_portrait', kind: 'royal_portrait', x: 605, y: 374, radius: 50, effect: 'sparkles', color: '#ffd166' },
      { id: 'castle_room_books', kind: 'magic_books', x: 360, y: 580, radius: 52, effect: 'magic', color: '#e8c15a' },
      { id: 'castle_room_bouquet', kind: 'royal_bouquet', x: 1180, y: 580, radius: 44, effect: 'hearts', color: '#d95a6e' },
    ],
    zones: {
      // Этап 2: зоны смены интерьера (стены, пол, потолок, окна, свет, настенный декор, мебель).
    },
  },
});
