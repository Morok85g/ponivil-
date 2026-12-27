import { INTERIOR_WIDTH } from './constants.js';

/**
 * Конфигурация 6 уютных интерьеров — по одному каноничному домику для каждой из 6 пони!
 * В каждом домике живёт каноничный питомец:
 *  - fluttershy   -> кролик Энджел (bunny)
 *  - barn         -> щенок Вайнона (winona) + стройка домиков (applejack_builder)!
 *  - cloudominium -> черепашка Танк с пропеллером (tank)
 *  - library      -> сова Совелий (owl)
 *  - sugarcube    -> крокодильчик Гамми (gummy) + пекарня Пинки Пай (pinkie_bakery)!
 *  - boutique     -> кошечка Опал (cat) + примерка нарядов (dress_up)!
 *
 * Геометрия всех комнат зафиксирована в мировых координатах (зум-фикс):
 *  - верх стены / низ потолка — INTERIOR_CEIL_Y, линия пола — INTERIOR_FLOOR_Y (см. constants.js);
 *  - при зуме меняются только камера и масштаб, стена/потолок/пол остаются на месте.
 *  - enterSpawn, платформы, props, двери и ковры привязаны к INTERIOR_FLOOR_Y.
 */

export const INTERIORS = Object.freeze({
  fluttershy: {
    id: 'fluttershy',
    name: 'Домик Флаттершай',
    width: INTERIOR_WIDTH,
    roofColor: '#72bd52',
    wallTop: '#fff7d9',
    wallBot: '#f5e4b8',
    floorTop: '#c9935b',
    floorBot: '#a36e3a',
    trimColor: '#7d522c',
    enterSpawn: { x: 255, z: 616, facing: 1 },
    exitDoor: { x: 180, y: 472, width: 88, height: 146, approachZ: 562 },
    platforms: [
      { id: 'in_fs_sofa', x: 430, width: 225, z: 572, alt: 68, surface: 'hay', visual: 'sofa_fs', bounce: 0 },
      { id: 'in_fs_bed', x: 870, width: 210, z: 574, alt: 64, surface: 'hay', visual: 'cushion_fs', bounce: 0 },
      { id: 'in_fs_loft', x: 960, width: 210, z: 558, alt: 168, surface: 'wood', visual: 'shelf_wood', bounce: 0 },
    ],
    props: [
      { id: 'fs_angel', kind: 'bunny', x: 750, y: 548, radius: 52, effect: 'hearts', color: '#ff9ec9' },
      { id: 'fs_tea', kind: 'teapot', x: 540, y: 632, radius: 48, effect: 'bubbles', color: '#fff08a' },
      { id: 'fs_bird', kind: 'birdcage', x: 1080, y: 315, radius: 52, effect: 'notes', color: '#7de8ff' },
      { id: 'fs_vanity', kind: 'vanity', x: 920, y: 624, radius: 58, effect: 'fluttershy_beauty', color: '#f4a5c8' },
    ],
  },

  barn: {
    id: 'barn',
    name: 'Красный амбар',
    width: INTERIOR_WIDTH,
    roofColor: '#9e2e2e',
    wallTop: '#e8b67b',
    wallBot: '#c98e4f',
    floorTop: '#b87c42',
    floorBot: '#8f5a29',
    trimColor: '#6e3d1a',
    enterSpawn: { x: 640, z: 628, facing: 1 },
    exitDoor: { x: 640, y: 468, width: 128, height: 152, approachZ: 562 },
    platforms: [
      { id: 'in_barn_hay_l', x: 170, width: 230, z: 570, alt: 82, surface: 'hay', visual: 'hay', bounce: 0 },
      { id: 'in_barn_hay_r', x: 880, width: 225, z: 570, alt: 74, surface: 'hay', visual: 'hay', bounce: 0 },
      { id: 'in_barn_loft', x: 910, width: 240, z: 558, alt: 174, surface: 'wood', visual: 'shelf_wood', bounce: 0 },
    ],
    props: [
      { id: 'barn_apples', kind: 'apple_crate', x: 465, y: 538, radius: 54, effect: 'apples', color: '#ff6659' },
      { id: 'barn_winona', kind: 'winona', x: 808, y: 548, radius: 52, effect: 'hearts', color: '#ffad42' },
      { id: 'barn_guitar', kind: 'guitar', x: 300, y: 416, radius: 48, effect: 'notes', color: '#ffe066' },
      { id: 'barn_barrel', kind: 'cider_barrel', x: 1145, y: 534, radius: 48, effect: 'bubbles', color: '#ffd166' },
      { id: 'barn_workshop', kind: 'workshop', x: 985, y: 546, radius: 58, effect: 'applejack_builder', color: '#ffb04a' },
    ],
  },

  cloudominium: {
    id: 'cloudominium',
    name: 'Облачный дворец Радуги Дэш',
    width: INTERIOR_WIDTH,
    roofColor: '#9be7ff',
    wallTop: '#eefaff',
    wallBot: '#cbefff',
    floorTop: '#ffffff',
    floorBot: '#d9f4ff',
    trimColor: '#7acae8',
    enterSpawn: { x: 265, z: 620, facing: 1 },
    exitDoor: { x: 185, y: 472, width: 92, height: 148, approachZ: 562 },
    platforms: [
      { id: 'in_rd_sofa', x: 420, width: 225, z: 572, alt: 68, surface: 'cloud', visual: 'sofa_cloud', bounce: 0 },
      { id: 'in_rd_loft', x: 830, width: 260, z: 558, alt: 162, surface: 'cloud', visual: 'shelf_cloud', bounce: 0 },
    ],
    props: [
      { id: 'rd_tank', kind: 'tank', x: 740, y: 544, radius: 52, effect: 'hearts', color: '#6be07d' },
      { id: 'rd_trophy', kind: 'trophy', x: 960, y: 368, radius: 50, effect: 'party', color: '#ffe052' },
      { id: 'rd_fountain', kind: 'rainbow_pool', x: 970, y: 556, radius: 60, effect: 'rainbow', color: '#7de8ff' },
    ],
  },

  sugarcube: {
    id: 'sugarcube',
    name: 'Сахарный уголок',
    width: INTERIOR_WIDTH,
    roofColor: '#ff8ec6',
    wallTop: '#ffe3f1',
    wallBot: '#ffc9e3',
    floorTop: '#ffffff',
    floorBot: '#d9f7f6',
    trimColor: '#72d9d6',
    enterSpawn: { x: 265, z: 620, facing: 1 },
    exitDoor: { x: 185, y: 472, width: 88, height: 146, approachZ: 562 },
    platforms: [
      { id: 'in_sc_booth', x: 410, width: 215, z: 572, alt: 68, surface: 'hay', visual: 'sofa_pink', bounce: 0 },
      { id: 'in_sc_counter', x: 785, width: 290, z: 570, alt: 80, surface: 'wood', visual: 'counter_sc', bounce: 0 },
    ],
    props: [
      { id: 'sc_cake', kind: 'cake_tower', x: 930, y: 460, radius: 58, effect: 'party', color: '#ff63a5' },
      { id: 'sc_gummy', kind: 'gummy', x: 695, y: 556, radius: 48, effect: 'hearts', color: '#6be07d' },
      { id: 'sc_bakery', kind: 'bakery', x: 815, y: 556, radius: 58, effect: 'pinkie_bakery', color: '#ff8ec6' },
      { id: 'sc_gramo', kind: 'gramophone', x: 1128, y: 510, radius: 52, effect: 'notes', color: '#ffea47' },
    ],
  },

  library: {
    id: 'library',
    name: 'Библиотека «Золотой Дуб»',
    width: INTERIOR_WIDTH,
    roofColor: '#4f9c41',
    wallTop: '#d6a46c',
    wallBot: '#ad7842',
    floorTop: '#9c6334',
    floorBot: '#784822',
    trimColor: '#543014',
    enterSpawn: { x: 260, z: 620, facing: 1 },
    exitDoor: { x: 180, y: 472, width: 88, height: 146, approachZ: 562 },
    platforms: [
      { id: 'in_lib_chair', x: 430, width: 205, z: 572, alt: 68, surface: 'hay', visual: 'sofa_lib', bounce: 0 },
      { id: 'in_lib_balcony', x: 780, width: 320, z: 558, alt: 152, surface: 'wood', visual: 'shelf_wood', bounce: 0 },
    ],
    props: [
      { id: 'lib_books', kind: 'magic_books', x: 710, y: 540, radius: 54, effect: 'magic', color: '#f062b8' },
      { id: 'lib_scope', kind: 'telescope', x: 960, y: 368, radius: 54, effect: 'sparkles', color: '#ffe066' },
      { id: 'lib_owl', kind: 'owl', x: 1125, y: 492, radius: 50, effect: 'hearts', color: '#b388ff' },
    ],
  },

  canterlot_palace: {
    id: 'canterlot_palace',
    name: 'Дворец Каденс и Шайнинг Армора',
    width: INTERIOR_WIDTH,
    roofColor: '#b666ae',
    wallTop: '#fff4fb',
    wallBot: '#f1d9ec',
    floorTop: '#fff8f5',
    floorBot: '#e9d5ed',
    trimColor: '#bd8752',
    enterSpawn: { x: 250, z: 620, facing: 1 },
    exitDoor: { x: 152, y: 472, width: 96, height: 148, approachZ: 562 },
    platforms: [
      { id: 'in_cp_royal_sofa', x: 380, width: 225, z: 572, alt: 64, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
      { id: 'in_cp_bed', x: 900, width: 250, z: 572, alt: 68, surface: 'hay', visual: 'cushion_fs', bounce: 0 },
      { id: 'in_cp_balcony', x: 640, width: 280, z: 558, alt: 166, surface: 'wood', visual: 'stage_bt', bounce: 0 },
    ],
    props: [
      { id: 'cp_bed', kind: 'royal_bed', x: 905, y: 508, radius: 58, effect: 'hearts', color: '#ff9ec9' },
      { id: 'cp_portrait', kind: 'royal_portrait', x: 648, y: 330, radius: 52, effect: 'sparkles', color: '#f4c85d' },
      { id: 'cp_crown', kind: 'royal_crown', x: 402, y: 520, radius: 48, effect: 'magic', color: '#ffe47a' },
      { id: 'cp_bouquet', kind: 'royal_bouquet', x: 1090, y: 530, radius: 44, effect: 'hearts', color: '#f49ac2' },
    ],
  },

  boutique: {
    id: 'boutique',
    name: 'Бутик «Карусель»',
    width: INTERIOR_WIDTH,
    roofColor: '#a875d9',
    wallTop: '#f8f2ff',
    wallBot: '#e8d9fa',
    floorTop: '#f5e1ee',
    floorBot: '#e0bdd6',
    trimColor: '#9c6ec9',
    enterSpawn: { x: 265, z: 620, facing: 1 },
    exitDoor: { x: 185, y: 472, width: 92, height: 148, approachZ: 562 },
    platforms: [
      { id: 'in_bt_sofa', x: 405, width: 205, z: 572, alt: 68, surface: 'hay', visual: 'sofa_bt', bounce: 0 },
      { id: 'in_bt_stage', x: 775, width: 265, z: 576, alt: 62, surface: 'stone', visual: 'stage_bt', bounce: 0 },
    ],
    props: [
      { id: 'bt_dress', kind: 'mannequin', x: 908, y: 416, radius: 98, effect: 'dress_up_game', color: '#7de2ff' },
      { id: 'bt_mirror', kind: 'mirror', x: 1120, y: 462, radius: 54, effect: 'dress_up', color: '#ff9ed2' },
      { id: 'bt_cat', kind: 'cat', x: 690, y: 552, radius: 48, effect: 'hearts', color: '#d6a3ff' },
    ],
  },
});
