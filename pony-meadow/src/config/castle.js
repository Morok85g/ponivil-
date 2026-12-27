import { INTERIOR_WIDTH } from './constants.js';

/**
 * Реестр «Интерактивного замка» (Этап 1 — каркас).
 *
 * Замок живёт отдельно от INTERIORS (домики не смешиваем).
 *  - Вход: клик/тап по башне замка Кантерлот в дальнем фоне → холл `castle_hall`.
 *  - Позиция пони в замке НЕ сохраняется: вход всегда в `enterSpawn`, выход — в `exitSpawnOutdoor`.
 *  - `exitSpawnOutdoor` — порог королевского дворца на Центральной площади (x=12485, z=580):
 *    фоновая башня замка висит в небе на параллаксе и не стоит на земле, поэтому порог выбран
 *    на земле у ближайшего королевского здания (дворец Каденс и Шайнинг Армора).
 *  - `back` — куда ведёт HUD-кнопка «exit» (шаг назад: комната → холл → улица).
 *  - `zones` — задел на Этап 2 (подсвечиваемые зоны смены интерьера). Пока пустой объект:
 *    { [zoneId]: { id, kind, rect: { x, y, w, h }, layer, styles: [] } }.
 *  - Двери: `kind: 'exit' | 'room' | 'stairs'`; `target: null` + `soon: true` — заглушка «Скоро».
 */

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
    windowXs: [420, 735],
    torches: [{ x: 265, offsetY: 30, side: 'left' }, { x: 265, offsetY: 130, side: 'left' }, { x: 335, offsetY: 30, side: 'right' }, { x: 335, offsetY: 130, side: 'right' }, { x: 605, offsetY: 30, side: 'left' }, { x: 605, offsetY: 130, side: 'left' }, { x: 670, offsetY: 30, side: 'right' }, { x: 670, offsetY: 130, side: 'right' }, { x: 945, offsetY: 30, side: 'left' }, { x: 945, offsetY: 130, side: 'left' }, { x: 1015, offsetY: 30, side: 'right' }, { x: 1015, offsetY: 130, side: 'right' }],
    enterSpawn: { x: 340, z: 620, facing: 1 },
    exitSpawnOutdoor: { x: 12485, z: 580, facing: 1 },
    // exitDoor — для совместимости с общими проверками; реальные двери холла лежат в doors.
    exitDoor: { x: 190, y: 472, width: 92, height: 148, approachZ: 562 },
    doors: [
      { id: 'castle_hall_exit', target: 'outdoor', kind: 'exit', x: 190, y: 472, width: 92, height: 148, approachZ: 562, accent: '#fff08a', label: 'Улица' },
      { id: 'castle_hall_room', target: 'castle_room', kind: 'room', x: 1085, y: 470, width: 96, height: 148, approachZ: 562, accent: '#ffd166', label: 'Малый зал' },
      { id: 'castle_hall_stairs', target: null, kind: 'stairs', soon: true, x: 905, y: 438, width: 130, height: 176, approachZ: 574, accent: '#c9b6ff', label: 'Этаж 2' },
    ],
    platforms: [
      { id: 'in_castle_hall_bench', x: 360, width: 210, z: 572, alt: 64, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
      { id: 'in_castle_hall_dais', x: 620, width: 150, z: 580, alt: 44, surface: 'stone', visual: 'stage_bt', bounce: 0 },
    ],
    props: [
      { id: 'castle_hall_portrait', kind: 'royal_portrait', x: 578, y: 322, radius: 50, effect: 'sparkles', color: '#ffd166' },
      { id: 'castle_hall_crown', kind: 'royal_crown', x: 640, y: 528, radius: 46, effect: 'magic', color: '#ffe47a' },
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
    windowXs: [455, 755],
    torches: [{ x: 285, offsetY: 30, side: 'left' }, { x: 285, offsetY: 130, side: 'left' }, { x: 355, offsetY: 30, side: 'right' }, { x: 355, offsetY: 130, side: 'right' }, { x: 605, offsetY: 30, side: 'left' }, { x: 605, offsetY: 130, side: 'left' }, { x: 670, offsetY: 30, side: 'right' }, { x: 670, offsetY: 130, side: 'right' }, { x: 925, offsetY: 30, side: 'left' }, { x: 925, offsetY: 130, side: 'left' }, { x: 995, offsetY: 30, side: 'right' }, { x: 995, offsetY: 130, side: 'right' }],
    enterSpawn: { x: 290, z: 620, facing: 1 },
    exitSpawnOutdoor: { x: 12485, z: 580, facing: 1 },
    exitDoor: { x: 190, y: 472, width: 92, height: 148, approachZ: 562 },
    doors: [
      { id: 'castle_room_exit', target: 'castle_hall', kind: 'exit', x: 190, y: 472, width: 92, height: 148, approachZ: 562, accent: '#fff08a', label: 'Холл' },
      { id: 'castle_room_stairs', target: null, kind: 'stairs', soon: true, x: 1065, y: 438, width: 130, height: 176, approachZ: 574, accent: '#c9b6ff', label: 'Этаж 2' },
    ],
    platforms: [
      { id: 'in_castle_room_bench', x: 450, width: 200, z: 572, alt: 64, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
    ],
    props: [
      { id: 'castle_room_portrait', kind: 'royal_portrait', x: 605, y: 322, radius: 50, effect: 'sparkles', color: '#ffd166' },
      { id: 'castle_room_books', kind: 'magic_books', x: 360, y: 528, radius: 52, effect: 'magic', color: '#f062b8' },
      { id: 'castle_room_bouquet', kind: 'royal_bouquet', x: 1180, y: 528, radius: 44, effect: 'hearts', color: '#f49ac2' },
    ],
    zones: {
      // Этап 2: зоны смены интерьера (стены, пол, потолок, окна, свет, настенный декор, мебель).
    },
  },
});
