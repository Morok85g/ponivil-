import { WISHING_WELL } from '../config/world.js';
import { lerpColor } from './colorUtils.js';
import {
  drawBunting,
  drawCloudominium,
  drawMarketStall,
  drawRainbowLift,
  drawStreetLamp,
  drawTownFountain,
  drawTownHall,
} from './PonyvilleLandmarks.js?v=motion-2';
import {
  drawPvBoutiqueCanon,
  drawPvCadancePalace,
  drawPvCafeTable,
  drawPvFlowerArch,
  drawPvForestBackdrop,
  drawPvGazebo,
  drawPvGnarledTree,
  drawPvPineTree,
  drawPvSilo,
  drawPvSugarcubeCanon,
  drawPvTownHouse,
  drawPvWaterWheel,
} from './PonyvilleArchitecture.js?v=season-5';

/**
 * Богатая 2-рядная застройка всего 16-зонного мира (20 480 px):
 *  - густой многослойный лес (Зоны 0–2, ~30 деревьев + дальний силуэтный лес!)
 *  - большой яблоневый сад и ферма (Зоны 3–4)
 *  - парк пикников и аттракционов (Зона 5, старт!)
 *  - радужная долина с Клаудоминиумом (Зона 6)
 *  - огромный настоящий Понивилль (Зоны 7–12 — свыше 40 зданий в 2 ряда!)
 *  - парк сакуры, восточный пригород и звёздная опушка (Зоны 13–15)
 */

const BACK_HOUSES = [
  // Зона 7 (Западные ворота Понивилля)
  { x: 9180, s: 0.84, w: 145, h: 108, roofH: 96, wall: '#fff0d4', roof: '#e6b852', roofType: 'thatch' },
  { x: 9420, s: 0.88, w: 120, h: 118, roofH: 104, wall: '#f5e6ff', roof: '#b584d9', roofType: 'tower', twoStory: true },
  { x: 9910, s: 0.84, w: 152, h: 108, roofH: 88, wall: '#ffe6ee', roof: '#d96b8a', roofType: 'gable' },
  { x: 10160, s: 0.86, w: 140, h: 112, roofH: 94, wall: '#fff4dc', roof: '#e0a94c', roofType: 'thatch' },
  // Зона 8 (Тихая улочка)
  { x: 10390, s: 0.86, w: 150, h: 116, roofH: 96, wall: '#e8f7f5', roof: '#62bfa8', roofType: 'dome', twoStory: true },
  { x: 10680, s: 0.82, w: 138, h: 104, roofH: 86, wall: '#fff0d6', roof: '#e8b954', roofType: 'thatch' },
  { x: 11040, s: 0.88, w: 130, h: 118, roofH: 108, wall: '#ffe8f0', roof: '#d9729a', roofType: 'tower', twoStory: true },
  { x: 11380, s: 0.85, w: 156, h: 110, roofH: 92, wall: '#f2e8ff', roof: '#a274cc', roofType: 'gable' },
  // Зона 9 (Центральная площадь)
  { x: 11640, s: 0.84, w: 150, h: 114, roofH: 96, wall: '#fff2d8', roof: '#e3b24f', roofType: 'thatch', twoStory: true },
  { x: 11920, s: 0.82, w: 136, h: 104, roofH: 88, wall: '#e8f4ff', roof: '#6da8d9', roofType: 'dome' },
  { x: 12420, s: 0.86, w: 144, h: 116, roofH: 98, wall: '#ffeaf2', roof: '#d46a88', roofType: 'gable', twoStory: true },
  { x: 12720, s: 0.84, w: 148, h: 108, roofH: 92, wall: '#fff0d4', roof: '#e8b954', roofType: 'thatch' },
  // Зона 10 (Рыночная площадь)
  { x: 12960, s: 0.86, w: 152, h: 112, roofH: 96, wall: '#e8faf5', roof: '#5eb89e', roofType: 'thatch' },
  { x: 13220, s: 0.88, w: 126, h: 120, roofH: 108, wall: '#fff0d8', roof: '#e08952', roofType: 'tower', twoStory: true },
  { x: 13840, s: 0.84, w: 154, h: 110, roofH: 92, wall: '#f5e8ff', roof: '#a875d4', roofType: 'dome' },
  { x: 14040, s: 0.86, w: 140, h: 116, roofH: 94, wall: '#ffe6ee', roof: '#db6e8f', roofType: 'gable', twoStory: true },
  // Зона 11 (Городской канал и Ремесленная улочка)
  { x: 14280, s: 0.86, w: 148, h: 114, roofH: 96, wall: '#fff2d6', roof: '#e3b450', roofType: 'thatch' },
  { x: 14880, s: 0.88, w: 134, h: 120, roofH: 104, wall: '#e6f5ff', roof: '#63a4d6', roofType: 'tower', twoStory: true },
  { x: 15180, s: 0.84, w: 156, h: 110, roofH: 92, wall: '#fff0dc', roof: '#d98a4c', roofType: 'gable' },
  // Зона 12 (Бульвар Рарити)
  { x: 15520, s: 0.86, w: 144, h: 116, roofH: 98, wall: '#f7ecff', roof: '#b584de', roofType: 'dome', twoStory: true },
  { x: 15790, s: 0.84, w: 136, h: 108, roofH: 92, wall: '#ffebf4', roof: '#e07fb0', roofType: 'tower' },
  { x: 16290, s: 0.86, w: 150, h: 114, roofH: 94, wall: '#f2e8ff', roof: '#9f6fd1', roofType: 'thatch', twoStory: true },
  { x: 16560, s: 0.82, w: 138, h: 104, roofH: 88, wall: '#fff0f7', roof: '#e68ab8', roofType: 'dome' },
];

const FRONT_HOUSES = [
  // Зона 7 (Западные ворота Понивилля)
  { x: 9120, s: 1.0, w: 164, h: 116, roofH: 96, wall: '#fff3d6', roof: '#e6b852', roofType: 'thatch', door: '#8c62b8', sign: 'book', awning: ['#7a5cc7', '#fff4cc'] },
  { x: 9380, s: 0.96, w: 142, h: 108, roofH: 88, wall: '#ffeae6', roof: '#d46a6a', roofType: 'gable', door: '#5aa68c' },
  { x: 9935, s: 1.0, w: 162, h: 118, roofH: 98, wall: '#fff0d6', roof: '#e0a94c', roofType: 'thatch', door: '#c9628a', twoStory: false },
  { x: 10185, s: 1.04, w: 138, h: 116, roofH: 104, wall: '#f2e8ff', roof: '#a274cc', roofType: 'tower', door: '#63a4d6', twoStory: true },
  // Зона 8 (Тихая улочка Понивилля)
  { x: 10490, s: 1.05, w: 184, h: 120, roofH: 94, wall: '#fff4de', roof: '#d97b54', roofType: 'gable', door: '#8c5230', awning: ['#ff7eb8', '#ffffff'], sign: 'cup', twoStory: true },
  { x: 10885, s: 1.0, w: 162, h: 114, roofH: 92, wall: '#e8f7ff', roof: '#5fa4d4', roofType: 'dome', door: '#e6b83e', awning: ['#4cc9f0', '#ffffff'], sign: 'mail' },
  { x: 11215, s: 1.02, w: 174, h: 116, roofH: 96, wall: '#ffebf3', roof: '#68b86b', roofType: 'thatch', door: '#ff69a8', awning: ['#ff85c0', '#fff08a'], sign: 'flower' },
  { x: 11460, s: 0.98, w: 146, h: 118, roofH: 98, wall: '#fff1d4', roof: '#e3b24f', roofType: 'gable', door: '#8e62bf', twoStory: true },
  // Зона 9 (Центральная площадь — по бокам от фонтана, Ратуши и карусели)
  { x: 11610, s: 0.96, w: 146, h: 112, roofH: 94, wall: '#fff0d8', roof: '#c95c5c', roofType: 'thatch', door: '#6b8ec9', sign: 'clock' },
  { x: 12760, s: 1.02, w: 152, h: 118, roofH: 98, wall: '#f5e8ff', roof: '#a875d4', roofType: 'tower', door: '#ff7eb8', twoStory: true, sign: 'toy' },
  // Зона 10 (Рыночная площадь — слева и справа от Сахарного уголка)
  { x: 12950, s: 0.96, w: 148, h: 110, roofH: 90, wall: '#fff4dc', roof: '#e6b852', roofType: 'thatch', door: '#5cb89e', awning: ['#52d1a0', '#ffffff'] },
  { x: 14030, s: 1.0, w: 162, h: 114, roofH: 92, wall: '#ffeaf2', roof: '#ff7eb8', roofType: 'dome', door: '#66c2e6', awning: ['#7de8e8', '#ffffff'], sign: 'cone' },
  // Зона 11 (Городской канал и Ремесленная улочка)
  { x: 14250, s: 1.02, w: 166, h: 118, roofH: 96, wall: '#fff1d6', roof: '#d98a4c', roofType: 'gable', door: '#7d522e', twoStory: true, sign: 'clock' },
  { x: 14865, s: 1.0, w: 158, h: 114, roofH: 96, wall: '#f2e8ff', roof: '#9b6bc9', roofType: 'thatch', door: '#ff85c0', awning: ['#b388ff', '#fff4cc'], sign: 'hat' },
  { x: 15175, s: 1.04, w: 168, h: 118, roofH: 100, wall: '#e8faf5', roof: '#5eb89e', roofType: 'tower', door: '#e6a84c', twoStory: true, sign: 'toy' },
  // Зона 12 (Бульвар Рарити — по бокам от Бутика «Карусель»)
  { x: 15495, s: 1.02, w: 166, h: 116, roofH: 94, wall: '#ffebf4', roof: '#d972a8', roofType: 'dome', door: '#9b6bc9', awning: ['#ff9ed2', '#ffffff'], sign: 'bow' },
  { x: 15740, s: 0.96, w: 146, h: 112, roofH: 92, wall: '#f5ebff', roof: '#b584de', roofType: 'gable', door: '#66c2e6' },
  { x: 16510, s: 1.0, w: 156, h: 116, roofH: 94, wall: '#fff0f7', roof: '#c96fa8', roofType: 'tower', door: '#8c5ec9', twoStory: true },
  // Зона 14 (Восточный пригород — 3 уютных загородных коттеджа!)
  { x: 18060, s: 0.96, w: 154, h: 110, roofH: 92, wall: '#fff2d8', roof: '#e6b852', roofType: 'thatch', door: '#70b86b' },
  { x: 18595, s: 0.92, w: 144, h: 108, roofH: 90, wall: '#f5e8ff', roof: '#a875d4', roofType: 'dome', door: '#ff85c0' },
  { x: 19120, s: 0.96, w: 148, h: 112, roofH: 94, wall: '#e8f7f5', roof: '#62bfa8', roofType: 'gable', door: '#c9628a' },
];

export function renderSixteenZones(wr, ctx, pal, night, elapsed, viewLeft, viewRight, bottomY) {
  const inView = (x0, x1) => viewRight > x0 - 260 && viewLeft < x1 + 260;
  const sw = wr.getSeasonWeights();

  // 1. Дальняя сплошная стена густого леса (Зоны 0–2, 0..3840) и финала (Зона 15, 19200..20480)!
  if (inView(0, 3880)) drawPvForestBackdrop(ctx, Math.max(-200, viewLeft - 100), Math.min(3920, viewRight + 100), 530, night, sw);
  if (inView(19160, 20600)) drawPvForestBackdrop(ctx, Math.max(19120, viewLeft - 100), Math.min(20680, viewRight + 100), 530, night, sw);

  // 2. Дальний ряд домиков Понивилля (2-й план для ощущения настоящего густого города!).
  if (inView(8960, 16800)) {
    for (const h of BACK_HOUSES) {
      if (h.x + 220 < viewLeft || h.x - 220 > viewRight) continue;
      drawPvTownHouse(ctx, h.x, 514, { ...h, isBack: true }, night, sw);
    }
  }

  // 3. Зона 0 (0..1280): ГЛУБОКИЙ ВЕЧНОЗЕЛЁНЫЙ ЛЕС!
  if (inView(0, 1280)) {
    for (const [x, s] of [[60, 1.35], [210, 1.15], [390, 1.28], [720, 1.18], [940, 1.3], [1160, 1.22]]) {
      drawPvPineTree(ctx, x, 534, s, '#22784a', '#104028', night, sw);
    }
    for (const [x, s, v] of [[140, 1.18, true], [470, 1.08, true], [860, 1.12, true], [1090, 1.06, false]]) {
      drawPvGnarledTree(ctx, x, 538, s, '#2f9458', '#165232', night, v, sw);
    }
    // Ближние ели леса (крупнее, заметны на переднем плане).
    drawPvPineTree(ctx, 520, 541, 1.0, '#22784a', '#104028', night, sw);
    drawPvPineTree(ctx, 1030, 542, 0.94, '#298750', '#144a2c', night, sw);
    wr._drawFlowerBush(ctx, 320, 536, 30, '#7de8ff', night);
    wr._drawFlowerBush(ctx, 680, 536, 32, '#d6a3ff', night);
    wr._drawFlowerBush(ctx, 1180, 536, 28, '#9effa8', night);
  }

  // 4. Зона 1 (1280..2560): ГРИБНАЯ ЧАЩА И ЛЕСНОЙ РУЧЕЙ (1960)!
  if (inView(1280, 2560)) {
    for (const [x, s] of [[1340, 1.25], [1510, 1.12], [1780, 1.2], [2140, 1.22], [2350, 1.16], [2510, 1.24]]) {
      drawPvPineTree(ctx, x, 534, s, '#298750', '#144a2c', night, sw);
    }
    for (const [x, s, v] of [[1420, 1.08, true], [1710, 1.02, false], [2190, 1.06, true], [2420, 1.12, true]]) {
      drawPvGnarledTree(ctx, x, 538, s, '#369e5d', '#1a5934', night, v, sw);
    }
    // Ближние ели у ручья.
    drawPvPineTree(ctx, 1600, 541, 1.0, '#298750', '#144a2c', night, sw);
    drawPvPineTree(ctx, 2280, 542, 1.06, '#22784a', '#104028', night, sw);
    // Лесной ручеёк под бревном-мостиком (1960).
    ctx.save();
    ctx.fillStyle = lerpColor('#b8f0e8', '#446888', night * 0.6);
    wr._traceBrook(ctx, 1960, 514, Math.max(920, bottomY), 58); ctx.fill();
    ctx.fillStyle = pal.waterTop;
    wr._traceBrook(ctx, 1960, 514, Math.max(920, bottomY), 46); ctx.fill();
    ctx.restore();
    wr._drawCrystalCluster(ctx, 2440, 530, '#8ce8ff', '#2c8eb5', wr.propPulse.get('crystal_ef') || 0, elapsed + 0.5);
  }

  // 5. Зона 2 (2560..3840): ОПУШКА И ДОМИК ФЛАТТЕРШАЙ (дверь 3200)!
  if (inView(2560, 3840)) {
    for (const [x, s] of [[2620, 1.15], [2840, 1.05], [3560, 1.08], [3780, 1.14]]) {
      drawPvPineTree(ctx, x, 532, s, '#3b9e54', '#1d5c32', night, sw);
    }
    // Ближние ели на опушке у домика Флаттершай.
    drawPvPineTree(ctx, 2980, 540, 0.95, '#3b9e54', '#1d5c32', night, sw);
    drawPvPineTree(ctx, 3430, 541, 1.0, '#298750', '#144a2c', night, sw);
    ctx.save();
    ctx.translate(1280, 0); // _drawZoneFluttershy рисует домик на 1920 -> 3200!
    wr._drawZoneFluttershy(ctx, pal, night, elapsed);
    ctx.restore();
  }

  // 6. Зона 3 (3840..5120): БОЛЬШОЙ ЯБЛОНЕВЫЙ САД!
  if (inView(3840, 5120)) {
    for (const [x, s] of [[3910, 0.88], [4180, 0.92], [4560, 0.9], [4880, 0.88]]) {
      wr._drawForestTree(ctx, x, 520, s, '#4fb34f', '#286930', night);
    }
    wr._drawWoodFence(ctx, 3880, 528, 1200, night);
    wr._drawAppleBasket(ctx, 4120, 536, night);
    wr._drawAppleBasket(ctx, 4460, 536, night);
    wr._drawAppleBasket(ctx, 4820, 536, night);
  }

  // 7. Зона 4 (5120..6400): ФЕРМА «СЛАДКОЕ ЯБЛОКО» (амбар 5760)!
  if (inView(5120, 6400)) {
    drawPvSilo(ctx, 5580, 528, night);
    ctx.save();
    ctx.translate(2640, 0); // _drawZoneFarm9 рисует амбар на 3120 -> 5760!
    wr._drawZoneFarm9(ctx, pal, night, elapsed);
    ctx.restore();
  }

  // 8. Зона 5 (6400..7680): ПАРК ПИКНИКОВ И АТТРАКЦИОНОВ [СТАРТ!]
  if (inView(6400, 7680)) {
    wr._drawForestTree(ctx, 6480, 530, 0.98, '#58c456', '#2b7834', night);
    wr._drawForestTree(ctx, 6860, 526, 0.86, '#62cc5c', '#2f7f38', night);
    wr._drawForestTree(ctx, 7380, 528, 0.92, '#54bf52', '#297332', night);
    wr._drawForestTree(ctx, 7620, 532, 1.04, '#58c456', '#2b7834', night);
    // Ели в парке — средний/ближний план, между секциями забора.
    drawPvPineTree(ctx, 6600, 539, 1.08, '#2b8a52', '#12432a', night, sw);
    drawPvPineTree(ctx, 7060, 540, 1.0, '#22784a', '#104028', night, sw);
    drawPvPineTree(ctx, 7460, 539, 1.1, '#2b8a52', '#12432a', night, sw);
    wr._drawWoodFence(ctx, 6660, 530, 320, night);
    wr._drawWoodFence(ctx, 7180, 530, 260, night);
    wr._drawFlowerBush(ctx, 6700, 532, 28, '#fff07a', night);
    wr._drawFlowerBush(ctx, 7150, 532, 28, '#ff9ec9', night);
  }

  // 9. Зона 6 (7680..8960): РАДУЖНАЯ ДОЛИНА И КЛАУДОМИНИУМ (8480)!
  if (inView(7680, 8960)) {
    ctx.save();
    ctx.fillStyle = lerpColor('#b8f0e8', '#446888', night * 0.6);
    wr._traceBrook(ctx, 8030, 514, Math.max(920, bottomY), 74); ctx.fill();
    ctx.fillStyle = pal.waterTop;
    wr._traceBrook(ctx, 8030, 514, Math.max(920, bottomY), 62); ctx.fill();
    ctx.restore();
    wr._drawForestTree(ctx, 7800, 532, 0.98, '#58c45e', '#2c7838', night);
    wr._drawForestTree(ctx, 8880, 532, 1.0, '#54bd62', '#287038', night);
    wr._drawWishingWell(ctx, WISHING_WELL.x, WISHING_WELL.z, night, elapsed);
    drawRainbowLift(ctx, 8480, 552, 317, elapsed, wr.propPulse.get('rainbow_lift') || 0);
    drawCloudominium(ctx, 8480, 317, night, elapsed);
  }

  // 10. Передний ряд уютных домиков Понивилля (Зоны 7–12 и 14)!
  if (inView(8960, 19300)) {
    for (const h of FRONT_HOUSES) {
      if (h.x + 220 < viewLeft || h.x - 220 > viewRight) continue;
      drawPvTownHouse(ctx, h.x, 534, h, night, sw);
    }
  }

  // 11. Главные каноничные достопримечательности Понивилля + фонари + палатки + гирлянды!
  if (inView(8960, 10240)) {
    drawPvFlowerArch(ctx, 8980, 534, 128, 168, '#ff7eb8', night);
    wr._drawGoldenOakLibrary(ctx, 9660, 534, night);
    drawStreetLamp(ctx, 9265, 536, night);
    drawStreetLamp(ctx, 9825, 536, night);
    drawStreetLamp(ctx, 10110, 536, night);
    drawBunting(ctx, 9825, 368, 10110, 368, elapsed);
  }

  if (inView(10240, 11520)) {
    drawPvCafeTable(ctx, 10430, 538, '#ff85c0', night);
    drawPvCafeTable(ctx, 10560, 538, '#7de8e8', night);
    drawStreetLamp(ctx, 10310, 536, night);
    drawStreetLamp(ctx, 10640, 536, night);
    drawStreetLamp(ctx, 11020, 536, night);
    drawStreetLamp(ctx, 11360, 536, night);
    drawBunting(ctx, 10310, 368, 10640, 368, elapsed + 0.4);
    drawBunting(ctx, 11020, 368, 11360, 368, elapsed + 1.1);
  }

  if (inView(11520, 12800)) {
    drawMarketStall(ctx, 11690, 534, '#ff8c42', '#fff3c4', night);
    drawTownFountain(ctx, 11790, 538, night, elapsed, wr.propPulse.get('fountain_pv') || 0);
    drawTownHall(ctx, 12160, 542, night, elapsed, wr.propPulse.get('clock_townhall') || 0, sw);
    drawPvCadancePalace(ctx, 12485, 534, night, elapsed, sw);
    drawStreetLamp(ctx, 11600, 536, night);
    drawStreetLamp(ctx, 11960, 536, night);
    drawStreetLamp(ctx, 12360, 536, night);
    drawStreetLamp(ctx, 12720, 536, night);
    drawBunting(ctx, 11600, 368, 11960, 368, elapsed);
    drawBunting(ctx, 12360, 368, 12720, 368, elapsed + 1.5);
  }

  if (inView(12800, 14080)) {
    drawMarketStall(ctx, 12890, 534, '#4cc9b0', '#ffffff', night);
    drawMarketStall(ctx, 13155, 534, '#ff7eb8', '#fff394', night);
    drawPvSugarcubeCanon(ctx, 13520, 530, night, elapsed, sw);
    drawMarketStall(ctx, 13885, 534, '#70c458', '#fff08a', night);
    drawStreetLamp(ctx, 13010, 536, night);
    drawStreetLamp(ctx, 13320, 536, night);
    drawStreetLamp(ctx, 13720, 536, night);
    drawStreetLamp(ctx, 14010, 536, night);
    drawBunting(ctx, 13010, 368, 13320, 368, elapsed + 0.6);
    drawBunting(ctx, 13720, 368, 14010, 368, elapsed + 1.9);
  }

  if (inView(14080, 15360)) {
    // Городской канал Понивилля с водяным колесом и высоким мостиком (14620)!
    ctx.save();
    ctx.fillStyle = lerpColor('#b8f0e8', '#446888', night * 0.6);
    wr._traceBrook(ctx, 14620, 514, Math.max(920, bottomY), 84); ctx.fill();
    ctx.fillStyle = pal.waterTop;
    wr._traceBrook(ctx, 14620, 514, Math.max(920, bottomY), 72); ctx.fill();
    ctx.restore();
    drawPvWaterWheel(ctx, 14515, 514, night, elapsed);
    drawStreetLamp(ctx, 14380, 536, night);
    drawStreetLamp(ctx, 14850, 536, night);
    drawStreetLamp(ctx, 15280, 536, night);
  }

  if (inView(15360, 16640)) {
    drawPvFlowerArch(ctx, 15590, 534, 118, 156, '#d6b8ff', night);
    drawPvBoutiqueCanon(ctx, 16020, 532, night, elapsed, sw);
    drawTownFountain(ctx, 16320, 538, night, elapsed, wr.propPulse.get('fountain_rarity') || 0);
    drawPvFlowerArch(ctx, 16590, 534, 118, 156, '#ff9ed2', night);
    drawStreetLamp(ctx, 15460, 536, night);
    drawStreetLamp(ctx, 16600, 536, night);
  }

  // 12. Зона 13 (16640..17920): ПАРК САКУРЫ (9 пышных сакур + пагода + кристаллы)!
  if (inView(16640, 17920)) {
    for (const [x, s] of [[16710, 1.12], [16920, 0.92], [17100, 1.05], [17410, 0.94], [17680, 1.08], [17860, 1.14]]) {
      wr._drawSakuraTree(ctx, x, 534, s, night);
    }
    wr._drawGardenBalustrade(ctx, 16760, 528, 340, night);
    drawPvGazebo(ctx, 17260, 534, night, '#ff85c0', sw);
    wr._drawGardenBalustrade(ctx, 17420, 528, 360, night);
    wr._drawCrystalCluster(ctx, 16860, 530, '#7de8ff', '#2ca0cc', wr.propPulse.get('crystal_left') || 0, elapsed);
    wr._drawCrystalCluster(ctx, 17760, 530, '#ff9ed2', '#c24885', wr.propPulse.get('crystal_right') || 0, elapsed + 1.2);
  }

  // 13. Зона 14 (17920..19200): ВОСТОЧНЫЙ ПРИГОРОД И КРИСТАЛЬНАЯ ПОЛЯНА!
  if (inView(17920, 19200)) {
    wr._drawSakuraTree(ctx, 18240, 534, 0.96, night);
    wr._drawSakuraTree(ctx, 18880, 534, 1.04, night);
    drawPvFlowerArch(ctx, 18380, 534, 170, 186, '#7de8ff', night);
    // Ели на окраине у коттеджей (средний план).
    drawPvPineTree(ctx, 17930, 539, 1.0, '#2b8a52', '#12432a', night, sw);
    drawPvPineTree(ctx, 19010, 538, 0.95, '#22784a', '#104028', night, sw);
    wr._drawFlowerBush(ctx, 18180, 532, 30, '#ff9ed2', night);
    wr._drawFlowerBush(ctx, 18720, 532, 32, '#d6b8ff', night);
  }

  // 14. Зона 15 (19200..20480): ЗВЁЗДНАЯ ОПУШКА!
  if (inView(19200, 20600)) {
    for (const [x, s] of [[19280, 1.2], [19480, 1.1], [19820, 1.18], [20120, 1.25], [20360, 1.32]]) {
      drawPvPineTree(ctx, x, 534, s, '#2e7d6b', '#14403a', night, sw);
    }
    wr._drawSakuraTree(ctx, 19580, 534, 1.06, night);
    wr._drawCrystalCluster(ctx, 19410, 530, '#b388ff', '#5e35b1', 0, elapsed + 0.4);
    wr._drawCrystalCluster(ctx, 20240, 530, '#7de8ff', '#2576b5', 0, elapsed + 1.8);
  }
}
