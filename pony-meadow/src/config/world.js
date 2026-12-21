/**
 * Конфигурация мира «Понивилль — Полянка Дружбы» (Бета 5 — 16 зон, 20 480 px!).
 *
 *  0 (    0.. 1280): Глубокий Вечнозелёный лес (густые ели, лианы, фиолетовый гриб-батут, мыльный цветок)
 *  1 ( 1280.. 2560): Грибная чаща и лесной ручей (бревно-мостик, красный и розовый грибы-батуты, кристалл)
 *  2 ( 2560.. 3840): Опушка и Домик Флаттершай (дверь 3200, качели, Энджел, скворечник, пруд с уточкой)
 *  3 ( 3840.. 5120): Яблоневый сад (4 яблони, огород с тыквами, стог-батут)
 *  4 ( 5120.. 6400): Ферма «Сладкое яблоко» (дверь амбара 5760, силос, ветряк, 2-й стог-батут, яблони)
 *  5 ( 6400.. 7680): Парк пикников и аттракционов [СТАРТ 7040!] (радужный батут, горка, качели, плед, 7 нот, балансир)
 *  6 ( 7680.. 8960): Радужная долина и Клаудоминиум (ручей, мостик, колодец, небесная дверь 8480, лифт, радужная горка)
 *  7 ( 8960..10240): Западные ворота Понивилля (арка, 4 коттеджа, книжная лавка, Библиотека «Золотой Дуб» 9660, мыльная машина)
 *  8 (10240..11520): Тихая улочка Понивилля (6 домиков, кафе, почта с ящиком Дерпи, цветочная лавка, качели)
 *  9 (11520..12800): Центральная площадь (брусчатка, фонтан, Ратуша 12160 с часами, дворец Каденс 12485, карусель 12700!)
 * 10 (12800..14080): Рыночная площадь (5 палаток, шарики, пушка Пинки, Сахарный уголок 13520, торт-батут, кексики)
 * 11 (14080..15360): Городской канал и Ремесленная улочка (канал с мостом и водяным колесом, 6 домиков, гейзер)
 * 12 (15360..16640): Бульвар Рарити (5 пастельных домиков, Бутик «Карусель» 16020, арки, фонтанчик, мыльная машина)
 * 13 (16640..17920): Парк сакуры (9 сакур, пагода, лепестковая горка, кристаллы, пруд)
 * 14 (17920..19200): Восточный пригород и Кристальная поляна (3 коттеджа, цветочный мега-батут, балансир, пушка)
 * 15 (19200..20480): Звёздная опушка (густые деревья, обсерватория-телескоп, качели, круг кристаллов)
 */

export const PLATFORMS = Object.freeze([
  // === Зона 0: Глубокий Вечнозелёный лес ===
  { id: 'stump_ef0', x: 260, width: 138, z: 562, alt: 48, surface: 'wood', visual: 'stump', bounce: 0 },
  { id: 'tramp_mush_purple', x: 540, width: 108, z: 590, alt: 32, surface: 'trampoline', visual: 'tramp_mushroom_purple', bouncy: true, propId: 'bounce_mush_purple', bounce: 0 },
  { id: 'cloud_0a', x: 420, width: 190, z: 545, alt: 285, baseAlt: 285, bobAmp: 7, bobSpeed: 1.1, bobPhase: 0.2, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 1: Грибная чаща и ручей ===
  { id: 'tramp_mush_red', x: 1580, width: 112, z: 590, alt: 32, surface: 'trampoline', visual: 'tramp_mushroom_red', bouncy: true, propId: 'bounce_mush_red', bounce: 0 },
  { id: 'bridge_forest', x: 1850, width: 220, z: 562, alt: 58, surface: 'wood', visual: 'log_bridge', bounce: 0 },
  { id: 'tramp_mush_pink', x: 2210, width: 108, z: 590, alt: 32, surface: 'trampoline', visual: 'tramp_mushroom_pink', bouncy: true, propId: 'bounce_mush_pink', bounce: 0 },
  { id: 'cloud_1a', x: 1740, width: 200, z: 545, alt: 300, baseAlt: 300, bobAmp: 8, bobSpeed: 1.0, bobPhase: 1.1, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 2: Домик Флаттершай ===
  { id: 'stump_forest', x: 2880, width: 138, z: 560, alt: 46, surface: 'wood', visual: 'stump', bounce: 0 },
  { id: 'bench_forest', x: 3470, width: 156, z: 562, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
    // 1. Облака-платформы чуть в стороне от крыш и выше (чтобы не перекрывали купола!).
  { id: 'cloud_2a', x: 2660, width: 200, z: 545, alt: 375, baseAlt: 375, bobAmp: 8, bobSpeed: 1.0, bobPhase: 2.0, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 3: Яблоневый сад ===
  { id: 'hay_orchard', x: 4220, width: 156, z: 564, alt: 68, surface: 'hay', visual: 'hay', bounce: 0 },
  { id: 'tramp_hay_1', x: 4510, width: 116, z: 590, alt: 32, surface: 'trampoline', visual: 'tramp_hay', bouncy: true, propId: 'bounce_hay_1', bounce: 0 },
  { id: 'cloud_3a', x: 4480, width: 205, z: 545, alt: 292, baseAlt: 292, bobAmp: 7, bobSpeed: 1.2, bobPhase: 0.7, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 4: Ферма «Сладкое яблоко» ===
  { id: 'tramp_hay_2', x: 5450, width: 116, z: 590, alt: 32, surface: 'trampoline', visual: 'tramp_hay', bouncy: true, propId: 'bounce_hay_2', bounce: 0 },
  { id: 'cart_farm', x: 5990, width: 196, z: 562, alt: 66, surface: 'wood', visual: 'cart', bounce: 0 },
  { id: 'branch_farm', x: 6260, width: 140, z: 556, alt: 142, surface: 'wood', visual: 'branch', bounce: 0 },
  { id: 'cloud_4a', x: 5260, width: 200, z: 545, alt: 378, baseAlt: 378, bobAmp: 8, bobSpeed: 1.0, bobPhase: 1.8, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 5: Парк пикников и аттракционов [СТАРТ!] ===
  { id: 'tramp_park', x: 6725, width: 122, z: 588, alt: 34, surface: 'trampoline', visual: 'tramp_rainbow', bouncy: true, propId: 'bounce_park', bounce: 0 },
  { id: 'bench_park', x: 6965, width: 158, z: 558, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_5_start', x: 7075, width: 210, z: 545, alt: 318, baseAlt: 318, bobAmp: 7, bobSpeed: 1.05, bobPhase: 0.5, surface: 'cloud', visual: 'cloud', bounce: 0 },
  { id: 'cloud_5_l', x: 6620, width: 185, z: 545, alt: 358, baseAlt: 358, bobAmp: 6, bobSpeed: 1.25, bobPhase: 2.3, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 6: Радужная долина и Клаудоминиум ===
  { id: 'bridge_rainbow', x: 7885, width: 290, z: 564, alt: 82, surface: 'stone', visual: 'bridge', bounce: 0 },
  { id: 'cloud_rd_terrace', x: 8285, width: 390, z: 545, alt: 228, surface: 'cloud', visual: 'cloud_terrace', bounce: 0 },
  { id: 'cloud_6_l', x: 7940, width: 175, z: 545, alt: 345, baseAlt: 345, bobAmp: 6, bobSpeed: 1.15, bobPhase: 1.4, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 7: Западные ворота Понивилля ===
  { id: 'bench_gate', x: 9295, width: 146, z: 564, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'branch_library', x: 9490, width: 128, z: 556, alt: 144, surface: 'wood', visual: 'balcony', bounce: 0 },
  { id: 'cloud_7a', x: 9540, width: 200, z: 545, alt: 318, baseAlt: 318, bobAmp: 8, bobSpeed: 1.0, bobPhase: 0.9, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 8: Тихая улочка Понивилля ===
  { id: 'bench_lane_l', x: 10255, width: 108, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'bench_lane_r', x: 11060, width: 138, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_8a', x: 10820, width: 195, z: 545, alt: 295, baseAlt: 295, bobAmp: 7, bobSpeed: 1.15, bobPhase: 2.1, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 9: Центральная площадь и Ратуша ===
  { id: 'bench_sq_l', x: 11900, width: 118, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_9a', x: 11700, width: 200, z: 545, alt: 405, baseAlt: 405, bobAmp: 7, bobSpeed: 1.0, bobPhase: 1.6, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 10: Рыночная площадь и Сахарный уголок ===
  { id: 'patio_bakery', x: 13310, width: 130, z: 564, alt: 74, surface: 'wood', visual: 'patio', bounce: 0 },
  { id: 'tramp_cake', x: 13720, width: 118, z: 590, alt: 36, surface: 'trampoline', visual: 'tramp_cake', bouncy: true, propId: 'bounce_cake', bounce: 0 },
  { id: 'cloud_10a', x: 13010, width: 195, z: 545, alt: 395, baseAlt: 395, bobAmp: 8, bobSpeed: 1.1, bobPhase: 0.4, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 11: Городской канал и Ремесленная улочка ===
  { id: 'bridge_canal', x: 14460, width: 320, z: 564, alt: 88, surface: 'stone', visual: 'bridge', bounce: 0 },
  { id: 'bench_canal', x: 14355, width: 100, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_11a', x: 14680, width: 195, z: 545, alt: 298, baseAlt: 298, bobAmp: 7, bobSpeed: 1.2, bobPhase: 1.3, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 12: Бульвар Рарити ===
  { id: 'terrace_boutique', x: 15790, width: 134, z: 564, alt: 76, surface: 'stone', visual: 'patio', bounce: 0 },
  { id: 'bench_boulevard', x: 16625, width: 132, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_12a', x: 16260, width: 195, z: 545, alt: 405, baseAlt: 405, bobAmp: 8, bobSpeed: 1.0, bobPhase: 2.5, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 13: Парк сакуры ===
  { id: 'bench_sakura', x: 17020, width: 142, z: 566, alt: 74, surface: 'wood', visual: 'bench', bounce: 0 },
  { id: 'cloud_13a', x: 17200, width: 205, z: 545, alt: 312, baseAlt: 312, bobAmp: 7, bobSpeed: 1.1, bobPhase: 0.8, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 14: Восточный пригород и Кристальная поляна ===
  { id: 'tramp_flower', x: 18320, width: 122, z: 590, alt: 34, surface: 'trampoline', visual: 'tramp_flower', bouncy: true, propId: 'bounce_flower', bounce: 0 },
  { id: 'cloud_14a', x: 18480, width: 200, z: 545, alt: 326, baseAlt: 326, bobAmp: 8, bobSpeed: 1.0, bobPhase: 1.9, surface: 'cloud', visual: 'cloud', bounce: 0 },

  // === Зона 15: Звёздная опушка ===
  { id: 'stump_star', x: 20160, width: 138, z: 564, alt: 48, surface: 'wood', visual: 'stump', bounce: 0 },
  { id: 'cloud_15a', x: 19660, width: 210, z: 545, alt: 304, baseAlt: 304, bobAmp: 7, bobSpeed: 1.15, bobPhase: 0.3, surface: 'cloud', visual: 'cloud', bounce: 0 },
]);

/** 6 больших входных дверей — у каждой из 6 пони свой каноничный домик! */
export const OUTDOOR_DOORS = Object.freeze([
  { id: 'door_fluttershy', target: 'fluttershy', x: 3200, y: 472, width: 84, height: 118, approachZ: 550, approachAlt: 0, exitX: 3200, exitZ: 578, accent: '#fff08a' },
  { id: 'door_barn', target: 'barn', x: 5760, y: 468, width: 116, height: 124, approachZ: 550, approachAlt: 0, exitX: 5760, exitZ: 578, accent: '#ffcf66' },
  { id: 'door_cloudominium', target: 'cloudominium', x: 8480, y: 266, width: 88, height: 112, approachZ: 545, approachAlt: 228, exitX: 8480, exitZ: 545, exitAlt: 228, isSky: true, liftX: 8480, liftZ: 586, accent: '#7de8ff' },
  { id: 'door_library', target: 'library', x: 9660, y: 470, width: 84, height: 122, approachZ: 552, approachAlt: 0, exitX: 9660, exitZ: 580, accent: '#d9a6ff' },
  { id: 'door_sugarcube', target: 'sugarcube', x: 13520, y: 472, width: 82, height: 118, approachZ: 550, approachAlt: 0, exitX: 13520, exitZ: 580, accent: '#ff9ec7' },
  { id: 'door_cadance_palace', target: 'canterlot_palace', x: 12485, y: 470, width: 108, height: 132, approachZ: 550, approachAlt: 0, exitX: 12485, exitZ: 580, accent: '#ffb8df' },
  { id: 'door_boutique', target: 'boutique', x: 16020, y: 468, width: 90, height: 122, approachZ: 550, approachAlt: 0, exitX: 16020, exitZ: 580, accent: '#8ce8ff' },
]);

/** Интерактивные яблони (нажми — и посыпятся яблоки!). */
export const APPLE_TREES = Object.freeze([
  { id: 'tree_o1', x: 4010, y: 392, trunkX: 4010, radius: 118 },
  { id: 'tree_o2', x: 4380, y: 392, trunkX: 4380, radius: 118 },
  { id: 'tree_o3', x: 4760, y: 392, trunkX: 4760, radius: 118 },
  { id: 'tree_o4', x: 5010, y: 396, trunkX: 5010, radius: 112 },
  { id: 'tree_f1', x: 5300, y: 392, trunkX: 5300, radius: 118 },
  { id: 'tree_f2', x: 6250, y: 392, trunkX: 6250, radius: 118 },
  { id: 'tree_park', x: 6460, y: 394, trunkX: 6460, radius: 114 },
]);

/** Интерактивный колодец желаний в Радужной долине (Зона 6). */
export const WISHING_WELL = {
  x: 8235,
  z: 552,
  radius: 58,
  glow: 0,
};

/**
 * Богатый набор интерактивных аттракционов и игрушек по всему миру (40+ штук!).
 *  - `trampoline`: пони бежит и реально прыгает вверх-вниз (каждый прыжок выше, до 3× обычного!)
 *  - `slide`: пони взбирается по лесенке и реально съезжает вниз!
 *  - `swing`: пони садится и качается на настоящих качелях (тап качает ещё выше!)
 *  - `carousel`: пони катается на крутящейся ярмарочной карусели!
 *  - `seesaw`: качели-балансир подбрасывают звёзды/яблоки/подружку!
 *  - `party_cannon`: стреляет лопающимися шариками!
 *  - `bubble_machine`: выпускает лопающиеся мыльные пузыри!
 *  - `geyser`: воздушный фонтан-катапульта!
 *  - `music_flower`: звенят как при тапе, так и при ПРОБЕГЕ мимо (7 нот гаммы!)
 */
export const WORLD_PROPS = Object.freeze([
  // Зона 0: Глубокий лес
  { id: 'bounce_mush_purple', kind: 'trampoline', platformId: 'tramp_mush_purple', x: 594, y: 584, hitY: 566, approachZ: 590, radius: 64, color: '#b388ff' },
  { id: 'grow_flower_ef0', kind: 'grow_flower', x: 820, y: 530, radius: 52, color: '#ff9ed2' },
  { id: 'bubble_ef0', kind: 'bubble_machine', x: 1020, y: 534, radius: 56, color: '#7de8ff' },

  // Зона 1: Грибная чаща
  { id: 'bounce_mush_red', kind: 'trampoline', platformId: 'tramp_mush_red', x: 1636, y: 584, hitY: 566, approachZ: 590, radius: 64, color: '#ff5978' },
  { id: 'bounce_mush_pink', kind: 'trampoline', platformId: 'tramp_mush_pink', x: 2264, y: 584, hitY: 566, approachZ: 590, radius: 64, color: '#ff8ec6' },
  { id: 'crystal_ef', kind: 'crystal', x: 2440, y: 522, radius: 56, color: '#8ce8ff' },

  // Зона 2: Домик Флаттершай
  { id: 'swing_forest', kind: 'swing', x: 2770, y: 540, pivotY: 392, ropeLen: 118, hitY: 492, approachZ: 568, radius: 66, color: '#ffd966' },
  { id: 'bunny_forest', kind: 'bunny', x: 3012, y: 516, radius: 50, color: '#ffffff' },
  { id: 'birdhouse_forest', kind: 'birdhouse', x: 3408, y: 408, radius: 54, color: '#ff9ec9' },
  { id: 'duck_pond', kind: 'duck', x: 3610, y: 662, radius: 58, color: '#ffe55c' },

  // Зона 3: Яблоневый сад
  { id: 'bounce_hay_1', kind: 'trampoline', platformId: 'tramp_hay_1', x: 4568, y: 584, hitY: 566, approachZ: 590, radius: 66, color: '#ffd166' },
  { id: 'pumpkin_patch', kind: 'picnic_blanket', style: 'pumpkins', x: 4910, y: 618, radius: 58, color: '#ff924c' },

  // Зона 4: Ферма «Сладкое яблоко»
  { id: 'bounce_hay_2', kind: 'trampoline', platformId: 'tramp_hay_2', x: 5508, y: 584, hitY: 566, approachZ: 590, radius: 66, color: '#ffd166' },

  // Зона 5: Парк пикников и аттракционов [СТАРТ!]
  { id: 'swing_park', kind: 'swing', x: 6580, y: 540, pivotY: 392, ropeLen: 118, hitY: 492, approachZ: 568, radius: 66, color: '#ff9ec9' },
  { id: 'bounce_park', kind: 'trampoline', platformId: 'tramp_park', x: 6786, y: 584, hitY: 566, approachZ: 588, radius: 68, color: '#66d9ff' },
  { id: 'picnic_blanket', kind: 'picnic_blanket', x: 7045, y: 646, radius: 64, color: '#ff8ec6' },
  { id: 'slide_park', kind: 'slide', style: 'wood', x: 7290, y: 556, topX: 7205, topAlt: 158, botX: 7395, approachZ: 568, hitY: 486, radius: 88, color: '#ff924c' },
  { id: 'seesaw_park', kind: 'seesaw', x: 7555, y: 576, approachZ: 584, hitY: 552, radius: 92, color: '#ffd644' },
  // 7 музыкальных цветов-пианино (до-ре-ми-фа-соль-ля-си!) — играют при тапе И при пробеге!
  { id: 'music_0', kind: 'music_flower', x: 6885, y: 542, radius: 34, freq: 523.25, color: '#ff595e' },
  { id: 'music_1', kind: 'music_flower', x: 6935, y: 542, radius: 34, freq: 587.33, color: '#ff924c' },
  { id: 'music_2', kind: 'music_flower', x: 6985, y: 542, radius: 34, freq: 659.25, color: '#ffca3a' },
  { id: 'music_3', kind: 'music_flower', x: 7035, y: 542, radius: 34, freq: 698.46, color: '#52e06b' },
  { id: 'music_4', kind: 'music_flower', x: 7085, y: 542, radius: 34, freq: 783.99, color: '#4cc9f0' },
  { id: 'music_5', kind: 'music_flower', x: 7135, y: 542, radius: 34, freq: 880.0, color: '#726eff' },
  { id: 'music_6', kind: 'music_flower', x: 7185, y: 542, radius: 34, freq: 987.77, color: '#c77dff' },

  // Зона 6: Радужная долина и Клаудоминиум
  { id: 'rainbow_lift', kind: 'rainbow_lift', x: 8480, y: 522, radius: 62, color: '#7de8ff' },
  { id: 'slide_rainbow', kind: 'slide', style: 'rainbow', x: 8765, y: 556, topX: 8675, topAlt: 172, botX: 8875, approachZ: 568, hitY: 482, radius: 92, color: '#7de8ff' },

  // Зона 7: Западные ворота Понивилля
  { id: 'grow_flower_pv', kind: 'grow_flower', x: 9235, y: 530, radius: 52, color: '#ffe066' },
  { id: 'bubble_pv', kind: 'bubble_machine', x: 10040, y: 534, radius: 56, color: '#7de8ff' },

  // Зона 8: Тихая улочка Понивилля
  { id: 'swing_lane', kind: 'swing', x: 10720, y: 540, pivotY: 392, ropeLen: 118, hitY: 492, approachZ: 568, radius: 66, color: '#c77dff' },
  { id: 'mailbox_derpy', kind: 'mailbox', x: 10960, y: 530, radius: 54, color: '#ffe066' },
  { id: 'grow_flower_lane', kind: 'grow_flower', x: 11380, y: 530, radius: 52, color: '#ff77b7' },

  // Зона 9: Центральная площадь и Ратуша
  { id: 'fountain_pv', kind: 'fountain', x: 11790, y: 526, radius: 74, color: '#7de8ff' },
  { id: 'clock_townhall', kind: 'clock', x: 12160, y: 292, radius: 54, color: '#ffe066' },
  { id: 'carousel_pv', kind: 'carousel', x: 12700, y: 552, hitY: 468, approachZ: 568, radius: 112, color: '#ff85c0' },

  // Зона 10: Рыночная площадь и Сахарный уголок
  { id: 'balloon_stand', kind: 'balloon_stand', x: 13060, y: 532, radius: 62, color: '#ff69a8' },
  { id: 'cannon_pinkie', kind: 'party_cannon', x: 13235, y: 532, radius: 62, color: '#ff5983' },
  { id: 'bounce_cake', kind: 'trampoline', platformId: 'tramp_cake', x: 13779, y: 584, hitY: 564, approachZ: 590, radius: 68, color: '#ff8ec6' },
  { id: 'cupcake_stand', kind: 'cupcake_stand', x: 13965, y: 532, radius: 54, color: '#ff9ec7' },

  // Зона 11: Городской канал и Ремесленная улочка
  { id: 'geyser_canal', kind: 'geyser', x: 14970, y: 568, hitY: 534, approachZ: 576, radius: 64, color: '#66e0ff' },

  // Зона 12: Бульвар Рарити
  { id: 'bubble_boutique', kind: 'bubble_machine', x: 15680, y: 534, radius: 56, color: '#d6b8ff' },
  { id: 'fountain_rarity', kind: 'fountain', x: 16320, y: 528, radius: 70, color: '#d6b8ff' },

  // Зона 13: Парк сакуры
  { id: 'crystal_left', kind: 'crystal', x: 16860, y: 522, radius: 56, color: '#7de8ff' },
  { id: 'slide_sakura', kind: 'slide', style: 'sakura', x: 17520, y: 556, topX: 17435, topAlt: 162, botX: 17625, approachZ: 568, hitY: 486, radius: 88, color: '#ff9ed2' },
  { id: 'crystal_right', kind: 'crystal', x: 17760, y: 522, radius: 56, color: '#ff9ed2' },

  // Зона 14: Восточный пригород и Кристальная поляна
  { id: 'bounce_flower', kind: 'trampoline', platformId: 'tramp_flower', x: 18381, y: 584, hitY: 566, approachZ: 590, radius: 68, color: '#ff77c4' },
  { id: 'seesaw_east', kind: 'seesaw', x: 18760, y: 576, approachZ: 584, hitY: 552, radius: 92, color: '#7de8ff' },
  { id: 'cannon_east', kind: 'party_cannon', x: 19010, y: 532, radius: 62, color: '#b388ff' },

  // Зона 15: Звёздная опушка
  { id: 'telescope_star', kind: 'telescope_star', x: 19660, y: 530, hitY: 490, radius: 68, color: '#ffe066' },
  { id: 'swing_star', kind: 'swing', x: 19940, y: 540, pivotY: 392, ropeLen: 118, hitY: 492, approachZ: 568, radius: 66, color: '#8ce8ff' },
]);

/** 4 палитры времени суток: утро (рассвет), день, вечер/закат, ночь. */
export const SKY_PALETTES = Object.freeze({
  morning: {
    skyTop: '#7cb8f2',
    skyMid: '#ffc9db',
    skyBottom: '#fff2c2',
    swirlCloud: '#fff9f2',
    swirlAlpha: 0.56,
    swirlStroke: '#ffffff',
    mountainFar: '#b8a8d8',
    mountainMid: '#9d96cc',
    mountainSnow: '#fff5eb',
    castle: '#fff0f5',
    castleRoof: '#d99ec9',
    hillFar: '#7cc488',
    hillMid: '#68bd68',
    hillNear: '#85d158',
    grassTop: '#8ad95c',
    grassMid: '#6ec44a',
    grassDeep: '#52a136',
    grassPatch: '#a4e874',
    pathColor: '#ebd9b5',
    pathEdge: '#d4be92',
    waterTop: '#72d4f0',
    waterDeep: '#4cb5db',
    ambientTint: '#ffe8d6',
    ambientAlpha: 0.08,
    windowGlow: 0.12,
    starAlpha: 0.0,
    rainbowAlpha: 0.44,
    sunColor: '#ffe099',
    sunCore: '#fff9db',
    sunY: 225,
    sunAlpha: 1.0,
    moonAlpha: 0.0,
    cloudFill: '#fff8f2',
    cloudShade: '#f5dbe3',
    cloudOutline: '#e6c2d0',
  },
  day: {
    skyTop: '#6fdcf4',
    skyMid: '#aef1fc',
    skyBottom: '#e6fcff',
    swirlCloud: '#ffffff',
    swirlAlpha: 0.50,
    swirlStroke: '#ffffff',
    mountainFar: '#99d5e8',
    mountainMid: '#7fc2d9',
    mountainSnow: '#f5fdff',
    castle: '#e6f2fa',
    castleRoof: '#c7a4e8',
    hillFar: '#6ec47e',
    hillMid: '#59b85e',
    hillNear: '#74c94b',
    grassTop: '#78cf48',
    grassMid: '#5cb83b',
    grassDeep: '#45962d',
    grassPatch: '#88db53',
    pathColor: '#e0cfa6',
    pathEdge: '#c7b285',
    waterTop: '#5ec9f0',
    waterDeep: '#3aa8d8',
    ambientTint: '#ffffff',
    ambientAlpha: 0.0,
    windowGlow: 0.0,
    starAlpha: 0.0,
    rainbowAlpha: 0.56,
    sunColor: '#fff6b3',
    sunCore: '#ffffff',
    sunY: 162,
    sunAlpha: 1.0,
    moonAlpha: 0.0,
    cloudFill: '#ffffff',
    cloudShade: '#dff5fc',
    cloudOutline: '#b8e4f2',
  },
  sunset: {
    skyTop: '#8962b5',
    skyMid: '#f28f9f',
    skyBottom: '#ffe0a3',
    swirlCloud: '#ffe8d6',
    swirlAlpha: 0.45,
    swirlStroke: '#fff4e8',
    mountainFar: '#a87db8',
    mountainMid: '#8a68a6',
    mountainSnow: '#ffe7d6',
    castle: '#ffe0d4',
    castleRoof: '#d988b8',
    hillFar: '#6d9c75',
    hillMid: '#5a8f5e',
    hillNear: '#7aa84d',
    grassTop: '#82ad49',
    grassMid: '#638f39',
    grassDeep: '#476e29',
    grassPatch: '#96bf54',
    pathColor: '#d9bd96',
    pathEdge: '#bd9e77',
    waterTop: '#8eb2e0',
    waterDeep: '#6c8fc4',
    ambientTint: '#ffb88c',
    ambientAlpha: 0.14,
    windowGlow: 0.55,
    starAlpha: 0.15,
    rainbowAlpha: 0.28,
    sunColor: '#ffba66',
    sunCore: '#fff1b8',
    sunY: 280,
    sunAlpha: 0.92,
    moonAlpha: 0.0,
    cloudFill: '#ffebd9',
    cloudShade: '#e8b5c2',
    cloudOutline: '#d49ab0',
  },
  night: {
    skyTop: '#161b47',
    skyMid: '#262e6e',
    skyBottom: '#43438a',
    swirlCloud: '#4f5494',
    swirlAlpha: 0.30,
    swirlStroke: '#666cb0',
    mountainFar: '#2e356e',
    mountainMid: '#232859',
    mountainSnow: '#b4c2eb',
    castle: '#8e96cf',
    castleRoof: '#6c5da6',
    hillFar: '#224742',
    hillMid: '#1d4039',
    hillNear: '#214d38',
    grassTop: '#265c3e',
    grassMid: '#1d4732',
    grassDeep: '#133323',
    grassPatch: '#2e6947',
    pathColor: '#757282',
    pathEdge: '#595666',
    waterTop: '#335d99',
    waterDeep: '#244270',
    ambientTint: '#252a69',
    ambientAlpha: 0.22,
    windowGlow: 1.0,
    starAlpha: 1.0,
    rainbowAlpha: 0.04,
    sunColor: '#ffe082',
    sunCore: '#ffffff',
    sunY: 420,
    sunAlpha: 0.0,
    moonAlpha: 1.0,
    cloudFill: '#6e76b3',
    cloudShade: '#4a528a',
    cloudOutline: '#383e6e',
  },
});
