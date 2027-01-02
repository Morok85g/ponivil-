import {
  GROUND_Z_MAX,
  GROUND_Z_MIN,
  INTERIOR_MARGIN,
  INTERIOR_FLOOR_Y,
  INTERIOR_MAX_ALT,
  INTERIOR_Z_MAX,
  PONY_STATE,
  STAR_GOAL,
  WORLD_LEFT_MARGIN,
  WORLD_RIGHT_MARGIN,
  WORLD_WIDTH,
} from './config/constants.js';
import { CHARACTER_DEFINITIONS } from './config/characters.js';
import { APPLE_TREES, OUTDOOR_DOORS, PLATFORMS, WISHING_WELL, WORLD_PROPS } from './config/world.js';
import { INTERIORS } from './config/interiors.js';
import { CASTLE_ROOMS, CASTLE_TOWER, CASTLE_FLOOR_Y } from './config/castle.js';
import { adjustWeatherForSeason, nextWeatherInCycle } from './config/weather.js';
import { nextWindStrengthInCycle, toggleWindDir } from './config/wind.js';
import { CastleState } from './systems/CastleState.js';
import { EventBus } from './core/EventBus.js';
import { Viewport } from './core/Viewport.js?v=pony-5-42-full-res';
import { Camera } from './core/Camera.js?v=camera-pan-2';
import { AssetManager } from './core/AssetManager.js';
import { Engine } from './core/Engine.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { stepPonyPhysics, updatePlatforms } from './physics/Physics.js';
import { Pony } from './entities/Pony.js?v=weather-4';
import { PonyRenderer } from './render/PonyRenderer.js?v=weather-4';
import { BubbleRenderer } from './render/BubbleRenderer.js';
import { WorldRenderer } from './render/WorldRenderer.js?v=motion-3';
import { InteriorRenderer } from './render/InteriorRenderer.js';
import { UIRenderer } from './render/UIRenderer.js';
import { DressUpGame } from './minigames/DressUpGame.js?v=pony-5-80-curlnatural';
import { FluttershyBeautyGame } from './minigames/FluttershyBeautyGame.js?v=beauty-photo-2';
import { PinkieBakeryGame } from './minigames/PinkieBakeryGame.js?v=pinkie-bakery-12';
import { ApplejackBuilderGame } from './minigames/ApplejackBuilderGame.js?v=ajb-7';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { AmbientSystem } from './systems/AmbientSystem.js';
import { AISystem } from './systems/AISystem.js';
import { InteractionSystem } from './systems/InteractionSystem.js';
import { InputSystem } from './systems/InputSystem.js?v=camera-pan-2';
import { ReactionSystem } from './systems/ReactionSystem.js?v=weather-4';
import { WeatherCoverSystem } from './systems/WeatherCoverSystem.js?v=weather-4';

/**
 * Главный файл сборки игры «Понивилль — Полянка Дружбы» (Бета 3).
 *
 * Новое в Бета 3:
 *  - Полная поддержка ВЕРТИКАЛЬНОЙ (телефон) и ГОРИЗОНТАЛЬНОЙ (планшет) ориентаций!
 *    Без чёрных полос и без блокирующего экрана поворота — адаптивный зум и HUD.
 *  - Огромный мир 6400 px (5 уникальных биомов):
 *      0) Шепчущий лес и Домик Флаттершай (пруд с уточкой, скворечник, кролик)
 *      1) Яблочная аллея (большой красный амбар, ветряк, тележка, сено)
 *      2) Центральная полянка (домик, «Сахарный уголок», яблоня)
 *      3) Ручеёк, лавандовый мостик, колодец желаний и Библиотека «Золотой Дуб»
 *      4) Кристально-цветочный сад и Бутик «Карусель» (сакуры, сверкающие кристаллы)
 *  - 5 больших зданий, в которые можно ЗАХОДИТЬ через сверкающие двери! Внутри каждой
 *    комнаты — свои мебель-платформы, окна с реальным временем суток, 3 интерактивных
 *    предмета/зверька, свободное движение, полёт и удобный выход обратно на улицу.
 *  - Переключение персонажа — строго через 6 круглых портретов (включая плавный
 *    переход, если подруга сейчас находится в другой комнате!).
 */

function bootstrap() {
  const canvas = document.getElementById('game-canvas');

  const events = new EventBus();
  const viewport = new Viewport(canvas);
  const ctx = viewport.ctx;
  const camera = new Camera();
  const assets = new AssetManager();
  const sound = new SoundEngine();

  const ponyRenderer = new PonyRenderer(assets);
  const bubbleRenderer = new BubbleRenderer();
  const worldRenderer = new WorldRenderer(sound);
  const interiorRenderer = new InteriorRenderer();
  const dressUp = new DressUpGame({
    sound,
    onOutfitChange: (colors) => interiorRenderer.setMannequinColors(colors),
  });
  interiorRenderer.setMannequinColors(dressUp.getMannequinColors());
  const beautyGame = new FluttershyBeautyGame({ sound });
  const bakeryGame = new PinkieBakeryGame();
  const builderGame = new ApplejackBuilderGame();
  const uiRenderer = new UIRenderer(ponyRenderer);

  const particles = new ParticleSystem();
  const ambient = new AmbientSystem();
  const ai = new AISystem();
  const interactions = new InteractionSystem();
  const reactions = new ReactionSystem();
  const weatherCover = new WeatherCoverSystem();

  const platforms = PLATFORMS.map((p) => ({ ...p }));
  // Все комнаты, куда можно войти: 7 домиков (INTERIORS) + комнаты замка (CASTLE_ROOMS).
  const ALL_ROOMS = { ...INTERIORS, ...CASTLE_ROOMS };
  const getRoom = (loc) => ALL_ROOMS[loc] || null;
  const getLocationWidth = (loc) => (loc === 'outdoor' ? WORLD_WIDTH : getRoom(loc)?.width || INTERIORS.fluttershy.width);
  // HUD «exit» из комнаты замка — шаг назад (комната → холл → улица).
  const getExitTarget = (loc) => (CASTLE_ROOMS[loc] ? CASTLE_ROOMS[loc].back || 'outdoor' : 'outdoor');

  const interiorPlatforms = new Map();
  for (const [id, room] of Object.entries(ALL_ROOMS)) {
    interiorPlatforms.set(
      id,
      room.platforms.map((p) => ({ ...p }))
    );
  }

  // Единый реестр: все персонажи (Mane 6, Каденс, Спайк, Дискорд и остальные NPC).
  // Категории playable/npc/special задаются в config/characters.js; ручные списки не нужны.
  const playablePonies = CHARACTER_DEFINITIONS.filter((def) => def.isPlayable).map((def) => new Pony(def));
  const npcPonies = CHARACTER_DEFINITIONS.filter((def) => def.isNPC).map((def) => new Pony(def));
  // Общий список для симуляции/рендера/ввода/будущих систем.
  const ponies = [...playablePonies, ...npcPonies];
  const characterRoster = Object.freeze({ all: ponies, playable: playablePonies, npc: npcPonies, definitions: CHARACTER_DEFINITIONS });
  // Cadance and Shining Armor share their new palace home from the start of the game.
  const cadanceAtHome = playablePonies.find((p) => p.id === 'cadance');
  const shiningAtHome = npcPonies.find((p) => p.id === 'shining_armor');
  if (cadanceAtHome) Object.assign(cadanceAtHome, { location: 'canterlot_palace', x: 440, z: 625, facing: 1 });
  if (shiningAtHome) Object.assign(shiningAtHome, { location: 'canterlot_palace', x: 810, z: 625, facing: -1 });

  let activeLocation = 'outdoor';
  let selectedPony = ponies[0]; // Стартуем с Искорки в центральной зоне Понивилля!
  selectedPony.isSelected = true;

  // Стартовая позиция камеры по центру вокруг Искорки.
  camera.setWorldWidth(WORLD_WIDTH);
  camera.snapTo(selectedPony, viewport);

  window.__ponyFreeView = (v) => {
    camera.free = !!v;
    camera.freeTargetX = camera.x;
    camera.freeTargetY = camera.y;
    camera.clearZoomAnchor();
  };
  window.__deselectPony = () => {
    camera.free = true;
    camera.freeTargetX = camera.x;
    camera.freeTargetY = camera.y;
    camera.clearZoomAnchor();
  };

  let isFullscreen = false;
  let stars = 0;

  // Меню «Действия» (этап 0): состояние живёт только в памяти, без localStorage.
  const actionsState = { menuOpen: false, rainbow: true, butterflies: true, season: 'summer', holidayOn: false, holidaySeed: 0, weather: 'clear', windStrength: 0, windDir: 1 };

  function setActionsMenu(open, silent = false) {
    if (actionsState.menuOpen === open) return;
    actionsState.menuOpen = open;
    if (silent) return;
    if (open) sound.playSelect(660);
    else sound.playTap(480);
  }

  const ACCESSORIES = ['none', 'crown', 'bow', 'flower', 'glasses'];
  const BALLOON_PALETTE = [
    { color: '#ff5983', shade: '#a8224b' },
    { color: '#ffd644', shade: '#b58400' },
    { color: '#66d9ff', shade: '#1f84b0' },
    { color: '#b388ff', shade: '#653ab0' },
    { color: '#6be07d', shade: '#248c36' },
  ];

  function addStar(x, y) {
    stars += 1;
    particles.spawnSparkles(x, y - 28, 12, '#ffe047', 105);
    if (stars >= STAR_GOAL) {
      stars = 0;
      sound.playFanfare();
      for (let i = -2; i <= 2; i++) {
        particles.spawnConfetti(selectedPony.x + i * 95, selectedPony.y - 120 - Math.abs(i) * 20, 26);
        particles.spawnSparkles(selectedPony.x + i * 95, selectedPony.y - 110, 16, '#ffe047', 140);
      }
      particles.spawnBalloons(selectedPony.x, selectedPony.y - 110, 6);
      particles.spawnRainboomRing(selectedPony.x, selectedPony.y - 78);
      for (const p of getVisiblePonies(activeLocation)) {
        p.expression = 'excited';
        p.mouth = 'big_smile';
        p.setBubble('star', 2.2, 'speech');
      }
    }
  }

  function liftPonyOnRainbow(pony, thenDoor = null) {
    worldRenderer.pulseProp('rainbow_lift');
    sound.playBounce(3);
    particles.spawnRainboomRing(8480, 480);
    particles.spawnSparkles(8480, 420, 24, '#7de8ff', 140);
    particles.spawnConfetti(8480, 380, 18);
    pony.x = 8480;
    pony.z = 545;
    pony.alt = 228;
    pony.vx = 0;
    pony.vz = 0;
    pony.valt = 0;
    pony.grounded = true;
    pony.groundPlatform = platforms.find((pl) => pl.id === 'cloud_rd_terrace') || null;
    pony.triggerSquash(1.22);
    pony.expression = 'excited';
    pony.setBubble('rainbow', 1.5, 'speech');
    if (thenDoor) {
      performDoorTransfer(pony, { ...thenDoor, isLiftOnly: false }, false);
    }
  }

  // Мягкий плавный переход (светлая сказочная дымка ~0.48 с) при входе/выходе и смене комнаты.
  const transition = {
    active: false,
    phase: 'out', // 'out' -> onMidpoint -> 'in'
    t: 0,
    outDur: 0.22,
    inDur: 0.26,
    alpha: 0,
    onMidpoint: null,
  };

  function startTransition(onMidpoint) {
    if (transition.active) return;
    transition.active = true;
    transition.phase = 'out';
    transition.t = 0;
    transition.alpha = 0;
    transition.onMidpoint = onMidpoint;
  }

  function clearParticles() {
    if (Array.isArray(particles.particles)) particles.particles.length = 0;
    if (Array.isArray(particles.ripples)) particles.ripples.length = 0;
    if (Array.isArray(particles.poppables)) particles.poppables.length = 0;
    if (Array.isArray(particles.rings)) particles.rings.length = 0;
  }

  function getBoundsFor(loc = activeLocation) {
    if (loc === 'outdoor') {
      return {
        minX: WORLD_LEFT_MARGIN,
        maxX: WORLD_WIDTH - WORLD_RIGHT_MARGIN,
        minZ: GROUND_Z_MIN,
        maxZ: GROUND_Z_MAX,
        maxAlt: 999,
        floorSurface: 'grass',
        isIndoors: false,
      };
    }
    const room = getRoom(loc) || INTERIORS.fluttershy;
    return {
      minX: INTERIOR_MARGIN,
      maxX: room.width - INTERIOR_MARGIN,
      // Предел ходьбы вглубь привязан к линии пола комнаты (фиксированные мировые константы).
      minZ: CASTLE_ROOMS[loc] ? CASTLE_FLOOR_Y + 14 : INTERIOR_FLOOR_Y + 14,
      maxZ: INTERIOR_Z_MAX,
      maxAlt: INTERIOR_MAX_ALT,
      floorSurface: 'wood',
      isIndoors: true,
    };
  }

  function getPlatformsFor(loc = activeLocation) {
    return loc === 'outdoor' ? platforms : interiorPlatforms.get(loc) || [];
  }

  // Кеш пони по локациям: пересобирается только при смене локации любой пони.
  let ponyLocVersion = 0;
  let ponyLocCacheVersion = -1;
  const poniesByLocation = new Map();
  const EMPTY_PONIES = [];
  const sortedPoniesBuffer = [];

  function invalidatePonyLocations() {
    ponyLocVersion += 1;
  }

  function ensurePoniesByLocation() {
    if (ponyLocCacheVersion === ponyLocVersion) return;
    for (const arr of poniesByLocation.values()) arr.length = 0;
    for (const pony of ponies) {
      let arr = poniesByLocation.get(pony.location);
      if (!arr) {
        arr = [];
        poniesByLocation.set(pony.location, arr);
      }
      arr.push(pony);
    }
    ponyLocCacheVersion = ponyLocVersion;
  }

  function getVisiblePonies(loc = activeLocation) {
    ensurePoniesByLocation();
    return poniesByLocation.get(loc) || EMPTY_PONIES;
  }

  // Отсортированный по глубине буфер для рендера (без новой аллокации каждый кадр).
  function getVisiblePoniesSorted(loc = activeLocation) {
    const list = getVisiblePonies(loc);
    sortedPoniesBuffer.length = list.length;
    for (let i = 0; i < list.length; i++) sortedPoniesBuffer[i] = list[i];
    sortedPoniesBuffer.sort((a, b) => a.z - b.z);
    return sortedPoniesBuffer;
  }

  function getCurrentDoors() {
    if (activeLocation === 'outdoor') {
      return OUTDOOR_DOORS;
    }
    const room = getRoom(activeLocation);
    if (!room) return [];
    // В замке у комнаты несколько дверей: выход, соседняя комната, лестница-заглушка «скоро».
    if (CASTLE_ROOMS[activeLocation]) return room.doors;
    return [{ ...room.exitDoor, target: 'outdoor' }];
  }

  function cancelPursuitsOf(pony) {
    interactions.cancelForPony(pony);
    for (const other of ponies) {
      if (other !== pony && other.target?.interactWith === pony) {
        other.target = null;
      }
    }
  }

  function performDoorTransfer(pony, door, instant = false) {
    if (!pony || !door) return;
    const targetLoc = door.target || 'outdoor';
    if (door.soon) return;
    if (targetLoc === pony.location) return;
    if (targetLoc !== 'outdoor' && !ALL_ROOMS[targetLoc]) return;

    const entering = targetLoc !== 'outdoor';
    const isCameraFollow = pony === selectedPony;
    if (isCameraFollow) {
      sound.playDoor(entering);
      setActionsMenu(false, true);
    }

    const applyMove = () => {
      cancelPursuitsOf(pony);
      const prevLoc = pony.location;
      pony.location = targetLoc;
      invalidatePonyLocations();
      pony.target = null;
      pony.vx = 0;
      pony.vz = 0;
      pony.valt = 0;
      pony.alt = 0;
      pony.grounded = true;
      pony.groundPlatform = null;

      if (entering) {
        const room = getRoom(targetLoc);
        pony.x = room.enterSpawn.x;
        pony.z = room.enterSpawn.z;
        pony.facing = room.enterSpawn.facing ?? 1;
        pony.setBubble('sparkle', 1.4, 'thought');
      } else {
        // Выход из замка — на порог замка (exitSpawnOutdoor), из домиков — к их двери.
        const fromCastle = CASTLE_ROOMS[prevLoc];
        const castleSpawn = fromCastle && fromCastle.exitSpawnOutdoor;
        const outDoor = castleSpawn ? null : OUTDOOR_DOORS.find((d) => d.target === prevLoc) || OUTDOOR_DOORS[0];
        pony.x = castleSpawn ? castleSpawn.x : outDoor.exitX;
        pony.z = castleSpawn ? castleSpawn.z : outDoor.exitZ;
        pony.alt = castleSpawn ? castleSpawn.alt || 0 : outDoor.exitAlt || 0;
        if (outDoor && outDoor.exitAlt) {
          pony.groundPlatform = platforms.find((pl) => pl.id === 'cloud_rd_terrace') || null;
        }
        pony.facing = castleSpawn ? castleSpawn.facing ?? 1 : 1;
        pony.setBubble('sun', 1.2, 'thought');
      }
      pony.expression = 'happy';
      pony.mouth = 'smile';
      pony.setState(PONY_STATE.IDLE, { force: true });

      if (isCameraFollow) {
        activeLocation = targetLoc;
        viewport.setZoomBounds(targetLoc !== 'outdoor', String(targetLoc).startsWith('castle_'));
        const w = getLocationWidth(targetLoc);
        camera.setWorldWidth(w);
        camera.snapTo(pony, viewport);
        clearParticles();
        particles.spawnSparkles(pony.x, pony.y - 68, 14, pony.colors.magic || '#ffe066', 100);
      }
    };

    if (instant || !isCameraFollow) {
      if (instant && isCameraFollow) {
        transition.active = false;
        transition.alpha = 0;
        transition.onMidpoint = null;
      }
      applyMove();
    } else {
      startTransition(applyMove);
    }
  }

  const getPitch = (pony) => pony?.def?.quirks?.pitchBase || 587;

  function selectPony(pony, fromUI = false) {
    if (!pony || !playablePonies.includes(pony) || transition.active) return;
    camera.stopFreePan();
    camera.clearZoomAnchor();
    if (pony === selectedPony) {
      if (fromUI) triggerSignatureTrick(pony);
      return;
    }

    selectedPony.isSelected = false;
    selectedPony = pony;
    selectedPony.isSelected = true;
    selectedPony.triggerSquash(1.13);

    if (fromUI) {
      sound.playSelect(getPitch(pony));
    }

    if (pony.location !== activeLocation) {
      // Подруга в другой комнате или на улице — мягко переносим камеру туда!
      setActionsMenu(false, true);
      startTransition(() => {
        activeLocation = pony.location;
        viewport.setZoomBounds(activeLocation !== 'outdoor', String(activeLocation).startsWith('castle_'));
        const w = getLocationWidth(activeLocation);
        camera.setWorldWidth(w);
        camera.snapTo(pony, viewport);
        clearParticles();
        if (fromUI) {
          particles.spawnSparkles(pony.x, pony.y - 72 * pony.depthScale, 12, pony.colors.magic, 105);
        }
      });
    } else if (fromUI) {
      particles.spawnSparkles(pony.x, pony.y - 72 * pony.depthScale, 12, pony.colors.magic, 105);
    }
  }

  /** Тап по пони в текущей локации:
   *  - по активной -> фирменный трюк!
   *  - по другой подруге -> отправляем активную пони к ней взаимодействовать (НЕ переключаем!).
   */
  function handleTapPony(hitPony) {
    if (!hitPony || hitPony.location !== activeLocation) return;
    if (camera.free) {
      if (playablePonies.includes(hitPony)) {
        selectPony(hitPony, true);
        return;
      }
      camera.free = false;
      camera.freeTargetX = camera.x;
      camera.freeTargetY = camera.y;
      camera.clearZoomAnchor();
    }
    // Если тапнули по пони (или её подруге), когда они сидят на качелях/балансире —
    // вместо срыва/зависания просто качаем их дальше!
    if (
      selectedPony.ride &&
      hitPony.ride &&
      selectedPony.ride.propId === hitPony.ride.propId &&
      (selectedPony.ride.kind === 'seesaw' || selectedPony.ride.kind === 'swing')
    ) {
      triggerPropEffect(selectedPony.ride.prop, false);
      return;
    }
    if (hitPony === selectedPony) {
      if (hitPony.ride) {
        if (hitPony.ride.kind === 'seesaw') dismountSeesawProp(hitPony.ride.propId);
        else {
          hitPony.ride = null;
          hitPony.rideTilt = 0;
          hitPony.grounded = hitPony.alt <= 4;
        }
      }
      triggerSignatureTrick(hitPony);
      return;
    }

    interactions.cancelForPony(selectedPony);
    sound.playTap(getPitch(hitPony) * 0.92);
    particles.spawnTapRipple(hitPony.x, hitPony.y - 54 * hitPony.depthScale, hitPony.colors.ring || '#ff85c0', true);
    particles.spawnSparkles(hitPony.x, hitPony.y - 84 * hitPony.depthScale, 8, '#ff85c0', 85);

    const dist = Math.hypot(hitPony.x - selectedPony.x, (hitPony.z - selectedPony.z) * 1.4);
    if (dist <= 165 && Math.abs(hitPony.alt - selectedPony.alt) < 55) {
      interactions.startDirectInteraction(selectedPony, hitPony, events);
      return;
    }

    const bounds = getBoundsFor(activeLocation);
    const side = selectedPony.x <= hitPony.x ? -1 : 1;
    const tx = Math.max(bounds.minX, Math.min(bounds.maxX, hitPony.x + side * 124));
    const wantFly = selectedPony.def.canFly && (hitPony.alt > 50 || selectedPony.alt > 40);
    selectedPony.moveTo(tx, hitPony.z, wantFly ? Math.min(bounds.maxAlt, hitPony.alt) : 0, {
      run: dist > 230,
      wantFly,
      fromPlayer: true,
      interactWith: hitPony,
    });
    selectedPony.expression = 'happy';
    selectedPony.mouth = 'smile';
    selectedPony.setBubble('heart', 1.2, 'thought');
  }

  function handleTapCityDecor(d) {
    if (!d || activeLocation !== 'outdoor') return;
    d.tapUntil = performance.now() + 520;
    const x = d.x;
    const y = d.y;
    if (d.type === 'puddle') {
      particles.spawnTapRipple(x, y, '#9fd6f5', false);
      particles.spawnBubbles(x, y, 5);
      sound.playTap(420);
    } else if (d.type === 'firefly') {
      particles.spawnSparkles(x, y, 8, '#fff7a0', 70);
      sound.playTap(760);
    } else if (d.type === 'leaf') {
      particles.spawnSparkles(x, y, 6, '#d9a066', 60);
      sound.playTap(520);
    } else if (d.type === 'flower') {
      particles.spawnSparkles(x, y, 6, '#ff9ec7', 60);
      sound.playTap(620);
    } else {
      particles.spawnTapRipple(x, y, '#c8d2e0', false);
      sound.playTap(500);
    }
  }

  function handleTapDoor(door) {
    if (!door || transition.active) return;
    interactions.cancelForPony(selectedPony);
    // Заглушка «скоро» (лестница/дверь на следующий этаж замка): только искорки и мысль.
    if (door.soon) {
      particles.spawnTapRipple(door.x, door.y + 8, door.accent || '#c9b6ff', true);
      particles.spawnSparkles(door.x, door.y, 10, door.accent || '#c9b6ff', 90);
      sound.playTap(480);
      selectedPony.setBubble('sparkle', 1.3, 'thought');
      return;
    }
    const approachZ = door.approachZ ?? (activeLocation === 'outdoor' ? 550 : 562);
    const approachAlt = door.approachAlt || 0;
    const dx = Math.abs(selectedPony.x - door.x);
    const dz = Math.abs(selectedPony.z - approachZ);
    const dAlt = Math.abs(selectedPony.alt - approachAlt);

    particles.spawnTapRipple(door.x, door.y + 8, door.accent || '#ffe066', true);
    particles.spawnSparkles(door.x, door.y, 10, door.accent || '#ffe066', 90);
    sound.playTap(660);

    // Если пони уже прямо у двери — заходим/выходим сразу!
    if (dx < 68 && dz < 62 && dAlt < 68) {
      performDoorTransfer(selectedPony, door);
      return;
    }

    // Небесная дверь Клаудоминиума: не-пегасов ведём к радужному лифту внизу!
    if (door.isSky && !selectedPony.def.canFly) {
      const lx = door.liftX ?? door.x;
      const lz = door.liftZ ?? 586;
      if (Math.abs(selectedPony.x - lx) < 68 && Math.abs(selectedPony.z - lz) < 62) {
        liftPonyOnRainbow(selectedPony, door);
        return;
      }
      selectedPony.moveTo(lx, lz, 0, {
        run: Math.abs(selectedPony.x - lx) > 190,
        wantFly: false,
        fromPlayer: true,
        door: { ...door, isLiftOnly: true },
      });
      selectedPony.setBubble('rainbow', 1.5, 'thought');
      return;
    }

    const wantFly = selectedPony.def.canFly && (door.isSky || selectedPony.alt > 45);
    selectedPony.moveTo(door.x, approachZ, wantFly ? approachAlt : 0, {
      run: dx > 190,
      wantFly,
      fromPlayer: true,
      door,
    });
    selectedPony.expression = 'excited';
    selectedPony.mouth = 'smile';
    selectedPony.setBubble('sparkle', 1.3, 'thought');
  }

  function triggerPropEffect(prop, isInterior) {
    const col = prop.color || '#ffe066';
    const eff = prop.effect || prop.kind;

    if (isInterior) interiorRenderer.pulseProp(prop.id);
    else worldRenderer.pulseProp(prop.id);

    particles.spawnTapRipple(prop.x, prop.y, col, false);

    if (eff === 'fluttershy_beauty') {
      if (input && typeof input._releaseHold === 'function') input._releaseHold();
      particles.spawnSparkles(prop.x, prop.y - 42, 18, '#f4a5c8', 110);
      sound.playCrystal();
      beautyGame.open();
    } else if (eff === 'pinkie_bakery') {
      // Пекарня Пинки Пай в «Сахарном уголке»: открываем мини-игру по выпечке!
      if (input && typeof input._releaseHold === 'function') input._releaseHold();
      particles.spawnSparkles(prop.x, prop.y - 42, 18, '#ff8ec6', 110);
      sound.playCrystal();
      bakeryGame.open();
    } else if (eff === 'applejack_builder') {
      // «Стройка Эпплджек» в Красном амбаре: открываем мини-игру по постройке домиков!
      if (input && typeof input._releaseHold === 'function') input._releaseHold();
      particles.spawnSparkles(prop.x, prop.y - 42, 18, '#ffb04a', 110);
      sound.playCrystal();
      builderGame.open();
    } else if (eff === 'dress_up_game') {
      // Открываем большую мини-игру «Одевалка куколки» при нажатии на манекен Рарити!
      if (input && typeof input._releaseHold === 'function') input._releaseHold();
      particles.spawnDiamonds(prop.x, prop.y - 36, 14);
      particles.spawnSparkles(prop.x, prop.y - 42, 20, '#ff9ed2', 120);
      addStar(prop.x, prop.y - 54);
      dressUp.open();
    } else if (eff === 'dress_up') {
      // Примерка нарядов в Бутике «Карусель»!
      const idx = (ACCESSORIES.indexOf(selectedPony.accessory || 'none') + 1) % ACCESSORIES.length;
      selectedPony.accessory = ACCESSORIES[idx];
      sound.playCrystal();
      particles.spawnDiamonds(selectedPony.x, selectedPony.y - 86, 12);
      particles.spawnSparkles(selectedPony.x, selectedPony.y - 94, 18, '#ff9ed2', 115);
      selectedPony.setBubble('diamond', 1.6, 'speech');
      selectedPony.triggerSquash(1.16);
      addStar(selectedPony.x, selectedPony.y - 96);
    } else if (eff === 'rainbow_lift') {
      liftPonyOnRainbow(selectedPony, null);
      addStar(8480, 320);
    } else if (eff === 'rainbow') {
      sound.playRainboom();
      particles.spawnRainboomRing(prop.x, prop.y - 24);
      particles.spawnConfetti(prop.x, prop.y - 30, 22);
      addStar(prop.x, prop.y - 20);
    } else if (eff === 'trampoline' || eff === 'slide' || eff === 'swing' || eff === 'carousel' || eff === 'seesaw' || eff === 'geyser') {
      // Если пони уже качается на этих обычных качелях — подталкиваем её ещё выше!
      if (eff === 'swing' && selectedPony.ride?.propId === prop.id) {
        worldRenderer.pushSwing(prop.id, 0.24);
        sound.playGiggle(getPitch(selectedPony) * 1.1);
        particles.spawnSparkles(selectedPony.x, selectedPony.y - 68, 12, prop.color || '#ffe066', 90);
        return;
      }
      // Если пони уже сидит на качелях-балансире — просто весело качаем доску (БЕЗ бесконечного прыжка!).
      if (eff === 'seesaw' && selectedPony.ride?.kind === 'seesaw' && selectedPony.ride.propId === prop.id) {
        const now = performance.now();
        if (now - (selectedPony.ride.lastTapAt || 0) < 380) return;
        selectedPony.ride.lastTapAt = now;
        selectedPony.ride.autoFlipTimer = 1.05;
        selectedPony.ride.duration = Math.max(selectedPony.ride.duration, selectedPony.ride.timer + 5.0);
        worldRenderer.flipSeesaw(prop.id);
        sound.playGiggle(getPitch(selectedPony) * 1.12);
        particles.spawnSparkles(prop.x, prop.y - 52, 12, prop.color || '#ffd644', 95);
        return;
      }
      // Если пони уже на гейзере / высоко в прыжке от гейзера — не даём бесконечно прыгать в воздухе!
      if (eff === 'geyser' && (selectedPony.alt > 58 || selectedPony.valt > 120)) {
        return;
      }
      // Если пони уже рядом и на земле — сразу активируем аттракцион; иначе отправляем её бежать к нему!
      const tx = eff === 'slide' ? prop.topX - 36 : eff === 'seesaw' ? prop.x - 72 : prop.x;
      const tz = prop.approachZ || prop.y;
      if (Math.hypot(selectedPony.x - tx, selectedPony.z - tz) < 88 && selectedPony.alt < 52) {
        activateRideProp(selectedPony, prop);
      } else {
        interactions.cancelForPony(selectedPony);
        selectedPony.moveTo(tx, tz, 0, {
          run: true,
          wantFly: selectedPony.def.canFly && selectedPony.alt > 40,
          fromPlayer: true,
          actionProp: prop,
        });
        sound.playTap(600);
      }
    } else if (eff === 'party_cannon') {
      sound.playCannon();
      particles.spawnConfetti(prop.x + 24, prop.y - 46, 36);
      particles.spawnPoppables('balloon', prop.x + 36, prop.y - 54, 7);
      selectedPony.setBubble('balloon', 1.6, 'speech');
      addStar(prop.x + 24, prop.y - 58);
    } else if (eff === 'bubble_machine') {
      sound.playPop(720);
      particles.spawnPoppables('bubble', prop.x, prop.y - 54, 8);
      particles.spawnSparkles(prop.x, prop.y - 54, 12, '#a8f0ff', 95);
      addStar(prop.x, prop.y - 56);
    } else if (eff === 'mailbox') {
      sound.playBell();
      particles.spawnConfetti(prop.x, prop.y - 74, 20);
      particles.spawnSparkles(prop.x, prop.y - 78, 16, '#ffe066', 110);
      selectedPony.setBubble('heart', 1.6, 'speech');
      addStar(prop.x, prop.y - 78);
    } else if (eff === 'telescope_star') {
      sound.playMagic(860);
      for (let i = 0; i < 6; i++) {
        particles.spawnSparkles(prop.x + 120 + i * 70, 120 + i * 32, 12, '#ffe066', 120);
      }
      selectedPony.setBubble('star', 1.8, 'speech');
      addStar(prop.x, prop.y - 68);
    } else if (eff === 'grow_flower') {
      worldRenderer.growFlower(prop.id);
      sound.playMagic(720);
      particles.spawnSparkles(prop.x, prop.y - 32, 16, col, 95);
      selectedPony.setBubble('flower', 1.4, 'speech');
      addStar(prop.x, prop.y - 32);
    } else if (eff === 'music_flower') {
      sound.playNote(prop.freq || 523.25);
      particles.spawnNotes(prop.x, prop.y - 24, 5);
      particles.spawnSparkles(prop.x, prop.y - 20, 8, col, 75);
      selectedPony.setBubble('music', 1.2, 'speech');
      addStar(prop.x, prop.y - 24);
    } else if (eff === 'picnic_blanket') {
      sound.playGiggle(700);
      particles.spawnHearts(prop.x, prop.y - 20, 12);
      particles.spawnConfetti(prop.x, prop.y - 24, 18);
      for (const p of getVisiblePonies('outdoor')) {
        if (Math.abs(p.x - prop.x) < 420) {
          p.expression = 'excited';
          p.setBubble(p.id === 'applejack' ? 'apple' : 'cupcake', 1.6, 'speech');
        }
      }
      addStar(prop.x, prop.y - 22);
    } else if (eff === 'balloon_stand') {
      const pick = BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
      selectedPony.balloon = { color: pick.color, shade: pick.shade };
      sound.playPop(640);
      particles.spawnBalloons(prop.x, prop.y - 64, 4);
      selectedPony.setBubble('balloon', 1.6, 'speech');
      addStar(prop.x, prop.y - 64);
    } else if (eff === 'cupcake_stand') {
      sound.playGiggle(740);
      particles.spawnConfetti(prop.x, prop.y - 30, 20);
      selectedPony.setBubble('cupcake', 1.6, 'speech');
      addStar(prop.x, prop.y - 30);
    } else if (eff === 'fountain') {
      sound.playPop(500);
      particles.spawnBubbles(prop.x, prop.y - 64, 18);
      particles.spawnSparkles(prop.x, prop.y - 72, 16, '#7de8ff', 120);
      selectedPony.setBubble('sparkle', 1.5, 'speech');
      addStar(prop.x, prop.y - 72);
    } else if (eff === 'clock') {
      sound.playBell();
      particles.spawnSparkles(prop.x, prop.y, 26, '#ffe047', 145);
      particles.spawnNotes(prop.x, prop.y - 16, 8);
      selectedPony.setBubble('star', 1.8, 'speech');
      addStar(prop.x, prop.y);
    } else if (eff === 'duck') {
      sound.playQuack();
      particles.spawnBubbles(prop.x, prop.y - 12, 12);
      particles.spawnHearts(prop.x, prop.y - 22, 6);
      selectedPony.setBubble('heart', 1.4, 'speech');
      addStar(prop.x, prop.y - 18);
    } else if (eff === 'swing') {
      sound.playTwirl(620);
      particles.spawnHearts(prop.x, prop.y - 18, 7);
      particles.spawnSparkles(prop.x, prop.y, 10, col, 90);
      addStar(prop.x, prop.y - 18);
    } else if (eff === 'hearts' || eff === 'bunny') {
      sound.playGiggle(680);
      particles.spawnHearts(prop.x, prop.y - 18, 9);
      particles.spawnSparkles(prop.x, prop.y - 10, 8, col, 85);
      selectedPony.setBubble('heart', 1.4, 'thought');
    } else if (eff === 'bubbles') {
      sound.playPop(560);
      particles.spawnBubbles(prop.x, prop.y - 16, 10);
      particles.spawnSparkles(prop.x, prop.y - 14, 10, col, 85);
    } else if (eff === 'notes' || eff === 'birdhouse') {
      sound.playTwirl(620);
      particles.spawnNotes(prop.x, prop.y - 22, 6);
      particles.spawnSparkles(prop.x, prop.y - 12, 8, col, 85);
      selectedPony.setBubble('music', 1.4, 'thought');
    } else if (eff === 'apples') {
      sound.playPop(420);
      particles.spawnSparkles(prop.x, prop.y - 18, 12, '#ff6659', 95);
      particles.spawnHearts(prop.x, prop.y - 24, 4);
      selectedPony.setBubble('apple', 1.4, 'thought');
    } else if (eff === 'party') {
      sound.playGiggle(740);
      particles.spawnConfetti(prop.x, prop.y - 24, 24);
      particles.spawnBalloons(prop.x, prop.y - 30, 3);
      selectedPony.setBubble('cupcake', 1.5, 'thought');
    } else if (eff === 'magic') {
      sound.playMagic(820);
      particles.spawnSparkles(prop.x, prop.y - 22, 18, col, 110);
      selectedPony.setBubble('book', 1.4, 'thought');
    } else if (eff === 'diamonds' || eff === 'crystal') {
      sound.playCrystal();
      particles.spawnDiamonds(prop.x, prop.y - 22, 10);
      particles.spawnSparkles(prop.x, prop.y - 18, 16, col, 110);
      selectedPony.setBubble('diamond', 1.4, 'thought');
    } else {
      sound.playMagic(760);
      particles.spawnSparkles(prop.x, prop.y - 18, 16, col, 105);
      selectedPony.setBubble('star', 1.3, 'thought');
    }
    selectedPony.expression = 'happy';
    selectedPony.mouth = 'smile';
  }

  /** Фирменный весёлый трюк для каждой из 6 пони (работает и на улице, и внутри комнат!). */
  function triggerSignatureTrick(pony) {
    interactions.cancelForPony(pony);
    const bounds = getBoundsFor(pony.location);
    const s = pony.depthScale;
    const headX = pony.x + pony.facing * 24 * s;
    const headY = pony.y - 98 * s;

    if (pony.id === 'twilight') {
      pony.castMagic(events);
      pony.setBubble('star', 1.9, 'speech');
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      particles.spawnSparkles(headX, headY - 12, 22, '#ff6ec7', 120);
      particles.spawnSparkles(pony.x, pony.y - 72 * s, 14, '#b388ff', 100);
      if (pony.grounded) pony.triggerJump(events);
    } else if (pony.id === 'rarity') {
      // Без 2D-сплющивания! Грациозная дива-стойка + сияющий 3D-хоровод бриллиантов вокруг Рарити!
      pony.castMagic(events);
      pony.diamondOrbitTimer = 2.2;
      pony.setBubble('diamond', 2.0, 'speech');
      pony.expression = 'wink';
      pony.mouth = 'smile';
      pony.setState(PONY_STATE.SILLY, { force: true, variant: 3 });
      sound.playCrystal();
      sound.playTwirl(660);
      particles.spawnDiamonds(pony.x, pony.y - 78 * s, 18);
      particles.spawnSparkles(headX, headY - 10, 22, '#7de2ff', 125);
    } else if (pony.id === 'pinkie') {
      sound.playGiggle(getPitch(pony) * 1.12);
      sound.playJump(true);
      pony.setBubble('cupcake', 1.9, 'speech');
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      particles.spawnConfetti(pony.x, pony.y - 82 * s, 28);
      particles.spawnBalloons(pony.x, pony.y - 92 * s, 3);
      if (pony.grounded) {
        pony.grounded = false;
        pony.valt = 700;
        pony.triggerSquash(1.24);
        pony.setState(PONY_STATE.JUMP, { force: true });
      }
    } else if (pony.id === 'rainbow') {
      // Фирменная звёздочка Радуги Дэш: РАДУЖНЫЙ РЫВОК! Резко ускоряется вперёд
      // и очень быстро летит, оставляя за собой разноцветный шлейф.
      sound.playRainboom();
      sound.playFlap(0.95);
      pony.setBubble('rainbow', 1.9, 'speech');
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      particles.spawnRainboomRing(pony.x, pony.y - 68 * s);
      particles.spawnSparkles(pony.x, pony.y - 72 * s, 20, '#fff017', 130);
      for (let i = 0; i < 6; i++) {
        particles.spawnRainbowTrail(pony.x - pony.facing * i * 8, pony.y - 54 * s);
      }
      pony.loopTimer = 0; // Вместо мёртвой петли — стремительный рывок!
      if (pony.ride) { pony.ride = null; pony.rideTilt = 0; }
      // Длина рывка зависит от свободного места впереди, чтобы Радуга не врезалась в край.
      const roomAhead = pony.facing > 0 ? bounds.maxX - 46 - pony.x : pony.x - (bounds.minX + 46);
      const dashDur = Math.max(0.2, Math.min(0.62, roomAhead / 1050));
      pony.dashSpeed = 1050;
      pony.dashDuration = dashDur;
      pony.dashTimer = dashDur;
      pony.dashTrail.length = 0;
      pony.grounded = false;
      pony.groundPlatform = null;
      pony.valt = Math.max(pony.valt, 150);
      pony.setState(PONY_STATE.FLY, { force: true });
      pony.triggerSquash(1.18);
    } else if (pony.id === 'fluttershy') {
      sound.playGiggle(getPitch(pony) * 1.05);
      pony.setBubble('butterfly', 2.0, 'speech');
      pony.expression = 'happy';
      pony.mouth = 'gentle';
      pony.blush = 0.72;
      pony.setState(PONY_STATE.SILLY, { force: true, variant: 5 });
      if (pony.location === 'outdoor') {
        ambient.callButterflies(pony.x, pony.y - 88 * s);
      }
      particles.spawnHearts(pony.x, pony.y - 94 * s, 9);
      particles.spawnSparkles(pony.x, pony.y - 80 * s, 14, '#f7b2d9', 95);
    } else if (pony.id === 'applejack') {
      sound.playJump(false);
      sound.playGiggle(getPitch(pony) * 0.9);
      pony.buckTimer = 0.44;
      pony.setBubble('apple', 1.9, 'speech');
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      particles.spawnDust(pony.x - pony.facing * 24, pony.y, 12);
      particles.spawnSparkles(pony.x - pony.facing * 32, pony.y - 44 * s, 14, '#ff8533', 105);
      if (pony.location === 'outdoor') {
        const nearTree = APPLE_TREES.find((t) => Math.abs(t.x - pony.x) < 280);
        if (nearTree) {
          shakeAppleTree(nearTree, true);
        } else {
          ambient.dropApple(pony.x + pony.facing * 28, pony.y - 110 * s, Math.min(GROUND_Z_MAX - 10, pony.z + 10));
        }
      } else {
        particles.spawnSparkles(pony.x + pony.facing * 26, pony.y - 78 * s, 10, '#ff6659', 95);
      }
    } else if (pony.id === 'cadance') {
      // Фирменная звёздочка принцессы Каденс: КРИСТАЛЬНОЕ СЕРДЦЕ ЛЮБВИ!
      pony.cadanceLoveTimer = 2.4;
      pony.setBubble('heart', 2.0, 'speech');
      pony.expression = 'happy';
      pony.mouth = 'big_smile';
      pony.blush = 0.85;
      sound.playCrystal();
      sound.playMagic(660);
      particles.spawnHearts(pony.x, pony.y - 88 * s, 16, ['#ff7cc0', '#ffb3da', '#ffe27a', '#8fe3ff']);
      particles.spawnDiamonds(pony.x, pony.y - 72 * s, 14);
      particles.spawnSparkles(headX, headY - 10, 24, '#ff9ed4', 135);
      particles.spawnSparkles(pony.x, pony.y - 60 * s, 18, '#8fe3ff', 120);
      pony.triggerSquash(1.12);
    } else if (pony.id === 'spike') {
      // Фирменная звёздочка Спайка: ДРАКОНИЙ ОГОНЬ! Широкая струя пламени из пасти на пару корпусов.
      pony.fireBreathTimer = 1.55;
      pony.expression = 'excited';
      pony.mouth = 'wow';
      pony.setBubble('sun', 1.5, 'speech');
      sound.playMagic(260);
      // Дополнительные искры у самой пасти — поверх силуэта, в мировых координатах.
      const s = pony.depthScale;
      const snoutX = pony.x + pony.facing * 30 * s;
      const snoutY = pony.y - 62 * s;
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        const dx = pony.facing * (30 + t * 180) * s + (Math.random() - 0.5) * 24;
        const dy = -20 * s - Math.random() * 50 * s + Math.sin(i * 1.7) * 18;
        particles.spawnSparkles(snoutX + dx, snoutY + dy, 1, i % 3 === 0 ? '#CFFF86' : '#57C65C', 0.85 + Math.random() * 0.5);
      }
      pony.triggerSquash(0.86);
    }
  }

  function shakeAppleTree(tree, extra = false) {
    worldRenderer.shakeTree(tree.id);
    sound.playPop(390);
    const count = extra ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const ax = tree.x + (Math.random() - 0.5) * 96;
      const ay = tree.y + 18 + Math.random() * 28;
      ambient.dropApple(ax, ay, GROUND_Z_MIN + 26 + Math.random() * 44);
    }
    particles.spawnLeaves(tree.x, tree.y - 10, extra ? 14 : 7);
  }

  // --- События шины EventBus (звуки/частицы только для активной локации!) ---
  const isHere = (pony) => pony && pony.location === activeLocation;

  events.on('pony:step', ({ pony, surface, running }) => {
    if (!isHere(pony)) return;
    sound.playStep(surface === 'hay' || surface === 'stone' ? 'grass' : surface, running ? 0.9 : 0.48);
    if (running) {
      particles.spawnDust(pony.x - pony.facing * 12, pony.y, surface === 'cloud' ? 5 : 3);
    }
  });

  events.on('pony:jump', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playJump(pony.id === 'pinkie');
    particles.spawnDust(pony.x, pony.y, 7);
  });

  events.on('pony:land', ({ pony, impact, surface }) => {
    if (!isHere(pony)) return;
    const hard = impact > 420;
    sound.playLand(surface === 'cloud' ? 'cloud' : 'grass');
    particles.spawnDust(pony.x, pony.y, hard ? 10 : 5);
    if (surface === 'cloud') {
      particles.spawnSparkles(pony.x, pony.y - 6, 7, '#ffffff', 75);
    }
  });

  events.on('pony:flap', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playFlap(pony.id === 'fluttershy' ? 0.52 : 0.88);
    if (pony.id === 'rainbow') {
      particles.spawnRainbowTrail(pony.x - pony.facing * 28 * pony.depthScale, pony.y - 54 * pony.depthScale);
      particles.spawnRainbowTrail(pony.x - pony.facing * 36 * pony.depthScale, pony.y - 52 * pony.depthScale);
    } else if (Math.random() < 0.45) {
      particles.spawnSparkles(pony.x - pony.facing * 18 * pony.depthScale, pony.y - 52 * pony.depthScale, 2, '#fff3b0', 50);
    }
  });

  events.on('pony:magic', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playMagic(pony.colors.magic === '#7de2ff' ? 880 : 760);
    particles.spawnSparkles(pony.x + pony.facing * 26 * pony.depthScale, pony.y - 102 * pony.depthScale, 16, pony.colors.magic, 105);
  });

  events.on('pony:twirl', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playTwirl(getPitch(pony) * 0.95);
    particles.spawnSparkles(pony.x, pony.y - 64 * pony.depthScale, 10, pony.colors.magic, 90);
  });

  events.on('pony:dance', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playGiggle(getPitch(pony));
    particles.spawnNotes(pony.x, pony.y - 96 * pony.depthScale, 4);
  });

  /** Выбирает ближайшую свободную подругу для парного катания на балансире. */
  function summonSeesawPartner(leader, prop) {
    const outdoor = ponies.filter((p) => p !== leader && p.location === 'outdoor' && !p.ride && !p.target?.actionProp);
    // Сначала предпочитаем подруг на земле, а не летящих высоко в небе!
    outdoor.sort((a, b) => (Math.abs(a.x - prop.x) + (a.alt > 60 ? 500 : 0)) - (Math.abs(b.x - prop.x) + (b.alt > 60 ? 500 : 0)));
    let partner = outdoor[0] || ponies.find((p) => p !== leader && !p.ride && !p.target?.actionProp);
    if (!partner) return null;

    interactions.cancelForPony(partner);
    const seatX = prop.x + 72;
    const seatZ = prop.approachZ || prop.y;

    // Если подруга в домике, высоко в облаках или дальше 460 px — красиво призываем её рядом с искрами,
    // чтобы она мгновенно подбежала и не приходилось ждать!
    if (partner.location !== 'outdoor' || partner.alt > 60 || Math.abs(partner.x - seatX) > 460) {
      partner.location = 'outdoor';
      invalidatePonyLocations();
      partner.x = Math.min(WORLD_WIDTH - 120, seatX + 96);
      partner.z = seatZ;
      partner.alt = 0;
      partner.vx = 0;
      partner.vz = 0;
      partner.valt = 0;
      partner.grounded = true;
      partner.setState(PONY_STATE.IDLE, { force: true });
      particles.spawnSparkles(partner.x, partner.y - 62, 18, partner.colors.magic || '#ffe066', 110);
    }

    partner.moveTo(seatX, seatZ, 0, {
      run: true,
      wantFly: false,
      fromPlayer: false,
      actionProp: { ...prop, isSeesawPartner: true, leaderId: leader.id },
    });
    partner.setBubble('heart', 1.4, 'speech');
    return partner;
  }

  /** Мягко снимает пони с балансира (и при необходимости её партнёршу). */
  function dismountSeesawProp(propId) {
    for (const p of ponies) {
      if (p.ride?.kind === 'seesaw' && p.ride.propId === propId) {
        const side = p.ride.side || -1;
        p.x = p.ride.prop.x + side * 88;
        p.ride = null;
        p.rideTilt = 0;
        p.alt = 0;
        p.vx = 0;
        p.vz = 0;
        p.valt = 0;
        p.grounded = true;
        p.setState(PONY_STATE.HAPPY, { force: true });
      } else if (p.target?.actionProp?.isSeesawPartner && p.target.actionProp.id === propId) {
        p.target = null;
      }
    }
    worldRenderer.setSeesawTarget(propId, -0.18);
  }

  /** Считает точные мировые координаты сиденья балансира (side: -1 левое, +1 правое). */
  function placePonyOnSeesaw(pony, prop, side, tilt) {
    const localX = side * 72;
    const localY = -14;
    const pivotY = prop.y - 28;
    const sx = prop.x + localX * Math.cos(tilt) - localY * Math.sin(tilt);
    const sy = pivotY + localX * Math.sin(tilt) + localY * Math.cos(tilt);
    pony.x = sx;
    pony.z = prop.approachZ || prop.y;
    pony.alt = Math.max(0, pony.z - sy);
    pony.vx = 0;
    pony.vz = 0;
    pony.valt = 0;
    pony.grounded = true;
    pony.facing = -side; // Смотрят друг на друга!
    pony.rideTilt = tilt * 0.36;
  }

  /** Запускает физическое взаимодействие пони с горкой, качелями, каруселью, батутом, балансиром или гейзером! */
  function activateRideProp(pony, prop) {
    if (!pony || !prop || pony.location !== 'outdoor') return;
    interactions.cancelForPony(pony);
    pony.target = null;
    if (prop.kind === 'trampoline') {
      // Ставим пони прямо на поверхность батута — физика сама запустит возрастающую цепочку прыжков!
      pony.x = prop.x;
      pony.z = prop.approachZ || prop.y;
      pony.alt = 28;
      pony.vx = 0;
      pony.vz = 0;
      pony.valt = -80;
      pony.grounded = false;
      pony.trampolineCooldown = 0;
    } else if (prop.kind === 'slide') {
      pony.ride = { kind: 'slide', propId: prop.id, prop, timer: 0 };
      pony.z = prop.approachZ || 568;
      pony.facing = 1;
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      pony.setState(PONY_STATE.HAPPY, { force: true });
      sound.playSlide();
      addStar(prop.x, prop.y - 80);
    } else if (prop.kind === 'swing') {
      pony.ride = { kind: 'swing', propId: prop.id, prop, timer: 0, duration: 7.5 };
      pony.z = prop.approachZ || 568;
      pony.expression = 'happy';
      pony.mouth = 'big_smile';
      pony.setState(PONY_STATE.HAPPY, { force: true });
      worldRenderer.pushSwing(prop.id, 0.42);
      sound.playGiggle(getPitch(pony) * 1.08);
      addStar(prop.x, prop.y - 70);
    } else if (prop.kind === 'carousel') {
      pony.ride = { kind: 'carousel', propId: prop.id, prop, timer: 0, duration: 5.4 };
      pony.z = prop.approachZ || 568;
      pony.expression = 'excited';
      pony.mouth = 'big_smile';
      pony.setState(PONY_STATE.HAPPY, { force: true });
      worldRenderer.boostCarousel();
      sound.playCarousel();
      particles.spawnNotes(prop.x, prop.y - 120, 8);
      addStar(prop.x, prop.y - 120);
    } else if (prop.kind === 'seesaw') {
      if (prop.isSeesawPartner) {
        // Подбежавшая подруга садится на правое сиденье (если ведущая всё ещё ждёт на этом балансире!).
        const leader = ponies.find((p) => p.id === prop.leaderId && p.ride?.kind === 'seesaw' && p.ride.propId === prop.id);
        if (!leader) return;
        const baseProp = leader.ride.prop;
        pony.ride = { kind: 'seesaw', propId: baseProp.id, prop: baseProp, side: 1, isPartner: true, leaderId: leader.id, timer: 0, duration: leader.ride.duration };
        pony.expression = 'excited';
        pony.mouth = 'big_smile';
        pony.setState(PONY_STATE.HAPPY, { force: true });
        pony.setBubble('heart', 1.6, 'speech');
        leader.setBubble('music', 1.6, 'speech');
        leader.ride.autoFlipTimer = 0.25; // Сразу начинаем дружно качаться!
        placePonyOnSeesaw(pony, baseProp, 1, worldRenderer.seesawTilt.get(baseProp.id) || 0);
        worldRenderer.flipSeesaw(baseProp.id);
        sound.playGiggle(getPitch(pony) * 1.12);
        particles.spawnHearts(baseProp.x, baseProp.y - 68, 8);
        particles.spawnConfetti(baseProp.x, baseProp.y - 52, 16);
        addStar(baseProp.x, baseProp.y - 64);
      } else {
        // Ведущая (активная) пони садится на левое сиденье и зовёт подругу на правое!
        if (pony.ride?.kind === 'seesaw' && pony.ride.propId === prop.id) return;
        dismountSeesawProp(prop.id);
        pony.ride = { kind: 'seesaw', propId: prop.id, prop, side: -1, isPartner: false, timer: 0, duration: 12, autoFlipTimer: 99, lastTapAt: performance.now() };
        pony.expression = 'happy';
        pony.mouth = 'big_smile';
        pony.setState(PONY_STATE.HAPPY, { force: true });
        pony.setBubble('wave', 1.6, 'speech');
        worldRenderer.setSeesawTarget(prop.id, -0.22); // Опускаем левый край, пока подруга бежит!
        placePonyOnSeesaw(pony, prop, -1, worldRenderer.seesawTilt.get(prop.id) || -0.2);
        sound.playTap(660);
        particles.spawnSparkles(prop.x - 72, prop.y - 42, 10, prop.color || '#ffd644', 75);
        summonSeesawPartner(pony, prop);
      }
    } else if (prop.kind === 'geyser') {
      if (pony.alt > 58 || pony.valt > 120) return;
      worldRenderer.pulseProp(prop.id);
      sound.playBounce(4);
      particles.spawnPoppables('bubble', prop.x, prop.y - 84, 6);
      particles.spawnSparkles(prop.x, prop.y - 80, 22, '#7de8ff', 140);
      pony.grounded = false;
      pony.trampolineChain = 3;
      pony.valt = 960;
      pony.triggerSquash(1.3);
      pony.setState(PONY_STATE.JUMP, { force: true });
      addStar(prop.x, prop.y - 90);
    }
  }

  /** Обновляет позицию пони во время катания на горке, качелях или карусели. */
  function updatePonyRide(pony, dt, elapsed) {
    const r = pony.ride;
    if (!r) return;
    if (pony.location !== 'outdoor') {
      pony.ride = null;
      pony.rideTilt = 0;
      return;
    }
    r.timer += dt;
    const p = r.prop;
    if (r.kind === 'slide') {
      const climbT = 0.62;
      const slideT = 0.92;
      if (r.timer < climbT) {
        const k = r.timer / climbT;
        pony.x = p.topX - 40 + 48 * k;
        pony.alt = p.topAlt * k;
        pony.facing = 1;
        pony.rideTilt = -0.32;
      } else if (r.timer < climbT + slideT) {
        const k = (r.timer - climbT) / slideT;
        const e = k * k * (3 - 2 * k);
        pony.x = p.topX + 10 + (p.botX - (p.topX + 10)) * e;
        pony.alt = p.topAlt * (1 - e);
        pony.facing = 1;
        pony.rideTilt = 0.44 * Math.sin(k * Math.PI);
        if (Math.random() < 0.45) particles.spawnSparkles(pony.x - 14, pony.y - 12, 2, p.color || '#ffe066', 45);
      } else {
        pony.ride = null;
        pony.rideTilt = 0;
        pony.x = p.botX + 14;
        pony.alt = 4;
        pony.vx = 185;
        pony.valt = 260;
        pony.grounded = false;
        pony.setState(PONY_STATE.JUMP, { force: true });
        particles.spawnConfetti(pony.x, pony.y - 40, 16);
        sound.playGiggle(getPitch(pony) * 1.15);
      }
    } else if (r.kind === 'swing') {
      const ang = worldRenderer.getSwingAngle(p.id, elapsed);
      const sx = p.x + Math.sin(ang) * p.ropeLen;
      const sy = p.pivotY + Math.cos(ang) * p.ropeLen;
      pony.x = sx;
      pony.alt = Math.max(8, pony.z - (sy - 4));
      pony.vx = 0;
      pony.vz = 0;
      pony.rideTilt = -ang * 0.55;
      if (r.timer >= r.duration) {
        pony.ride = null;
        pony.rideTilt = 0;
        pony.valt = 240;
        pony.vx = Math.cos(ang) * 90;
        pony.grounded = false;
        pony.setState(PONY_STATE.JUMP, { force: true });
      }
    } else if (r.kind === 'carousel') {
      const phase = worldRenderer.carouselAngle(elapsed);
      const bob = Math.sin(phase * 2) * 14;
      pony.x = p.x + Math.sin(phase) * 92;
      // Копыта мягко держатся на спинке одной и той же лошадки карусели.
      pony.alt = Math.max(0, pony.z - (p.y - 80 + bob));
      pony.vx = 0;
      pony.vz = 0;
      pony.facing = Math.cos(phase) >= 0 ? 1 : -1;
      pony.rideTilt = Math.sin(phase) * 0.025;
      if (r.timer >= r.duration) {
        pony.ride = null;
        pony.alt = 0;
        pony.grounded = true;
        pony.setState(PONY_STATE.HAPPY, { force: true });
      }
    } else if (r.kind === 'seesaw') {
      if (r.isPartner) {
        // Если ведущая пони уже слезла с балансира — партнёрша тоже мягко слезает!
        const leader = ponies.find((other) => other.id === r.leaderId && other.ride?.kind === 'seesaw' && other.ride.propId === r.propId);
        if (!leader) {
          dismountSeesawProp(r.propId);
          return;
        }
      } else {
        // Если обе подруги уже сидят — дружно качаем доску вверх-вниз каждые ~1.05 с!
        const partner = ponies.find((other) => other !== pony && other.ride?.kind === 'seesaw' && other.ride.propId === r.propId);
        if (partner) {
          r.autoFlipTimer -= dt;
          if (r.autoFlipTimer <= 0) {
            r.autoFlipTimer = 1.05;
            worldRenderer.flipSeesaw(r.propId);
            particles.spawnSparkles(p.x, p.y - 56, 6, p.color || '#ffd644', 65);
          }
        }
        if (r.timer >= r.duration) {
          dismountSeesawProp(r.propId);
          return;
        }
      }
      const tilt = worldRenderer.seesawTilt.get(r.propId) ?? -0.2;
      placePonyOnSeesaw(pony, p, r.side || -1, tilt);
    }
  }

  events.on('pony:useProp', ({ pony, prop }) => activateRideProp(pony, prop));

  events.on('pony:bounce', ({ pony, chain, isMax }) => {
    if (!isHere(pony)) return;
    sound.playBounce(chain);
    particles.spawnConfetti(pony.x, pony.y - 16, 8 + chain * 5);
    particles.spawnSparkles(pony.x, pony.y - 18, 8 + chain * 4, isMax ? '#ffe047' : '#7de8ff', 95 + chain * 25);
    if (isMax) {
      pony.loopTimer = 0.62;
      pony.setBubble('star', 1.6, 'speech');
      particles.spawnRainboomRing(pony.x, pony.y - 24);
      addStar(pony.x, pony.y - 64);
    }
  });

  events.on('pony:enterDoor', ({ pony, door }) => {
    if (door?.isLiftOnly) {
      liftPonyOnRainbow(pony, door);
      return;
    }
    performDoorTransfer(pony, door, false);
  });

  events.on('pony:requestInteract', ({ pony, friend }) => {
    if (pony.location !== friend.location) return;
    interactions.startDirectInteraction(pony, friend, events);
  });

  events.on('interaction:chat', ({ pony }) => {
    if (isHere(pony)) sound.playChat(getPitch(pony));
  });

  events.on('interaction:play', ({ x, y, pony }) => {
    if (!isHere(pony)) return;
    sound.playGiggle(getPitch(pony));
    particles.spawnNotes(x, y, 5);
    particles.spawnBubbles(x, y + 6, 6);
  });

  events.on('interaction:dragonfire', ({ pony, friend }) => {
    if (!isHere(pony)) return;
    const x = pony.x + pony.facing * 36 * pony.depthScale;
    const y = pony.y - 78 * pony.depthScale;
    sound.playMagic(500);
    particles.spawnSparkles(x, y, 10, '#57C65C', 65);
    particles.spawnSparkles(x + pony.facing * 8, y - 2, 6, '#CFFF86', 45);
    if (friend && isHere(friend)) particles.spawnSparkles(friend.x, friend.y - 68 * friend.depthScale, 7, '#ffd86a', 60);
  });

  events.on('pony:soot', ({ pony }) => {
    if (!isHere(pony)) return;
    sound.playPop(220);
    // Небольшой локальный выброс сажи, чтобы много одновременно задетых пони не раздували particle list.
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const angle = Math.random() * Math.PI * 2;
      const rad = 6 + Math.random() * 28;
      const sx = pony.x + Math.cos(angle) * rad * pony.depthScale;
      const sy = pony.y - (28 + Math.random() * 70) * pony.depthScale + Math.sin(angle) * 10;
      particles.spawnSparkles(sx, sy, 1, i % 3 === 0 ? '#3a352c' : '#1b1712', 1.5 + Math.random() * 0.8);
    }
  });

  events.on('interaction:nuzzle', ({ x, y, a, b }) => {
    if ((a || b) && !isHere(a || b)) return;
    sound.playNuzzle();
    particles.spawnHearts(x, y, 10);
  });

  events.on('interaction:hoofbump', ({ x, y, a, b }) => {
    if ((a || b) && !isHere(a || b)) return;
    sound.playHoofbump();
    particles.spawnSparkles(x, y, 16, '#ffe052', 115);
    particles.spawnSparkles(x, y, 8, '#ff85c0', 85);
  });

  events.on('interaction:hearts', ({ x, y, count, a, b }) => {
    if ((a || b) && !isHere(a || b)) return;
    particles.spawnHearts(x, y, count);
  });

  events.on('interaction:tiff', ({ a, b } = {}) => {
    if ((a || b) && !isHere(a || b)) return;
    sound.playTiff();
  });

  events.on('interaction:makeup', ({ x, y, a, b }) => {
    if ((a || b) && !isHere(a || b)) return;
    sound.playMakeup();
    particles.spawnHearts(x, y, 14);
    particles.spawnSparkles(x, y, 18, '#ffe066', 120);
  });

  // --- Адаптация к изменению размера экрана, повороту телефона и полному экрану ---
  const handleResize = () => {
    viewport.resize();
    camera.snapTo(selectedPony, viewport);
  };
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
  document.addEventListener('fullscreenchange', () => {
    isFullscreen = Boolean(document.fullscreenElement);
    handleResize();
  });

  function toggleFullscreen() {
    const docEl = document.documentElement;
    if (!document.fullscreenElement) {
      docEl.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /** Пункты меню «Действия» (этап 0): только рабочие функции из существующего кода. */
  function handleActionsMenu(menuAction) {
    if (menuAction === 'firework') {
      worldRenderer.launchFirework();
      sound.playMagic(900);
    } else if (menuAction === 'rainbow') {
      actionsState.rainbow = !actionsState.rainbow;
      worldRenderer.rainbowVisible = actionsState.rainbow;
      sound.playTap(actionsState.rainbow ? 700 : 420);
    } else if (menuAction === 'time') {
      worldRenderer.cycleTimeOfDay();
      sound.playTimeSwitch(worldRenderer.getTimeMode());
    } else if (menuAction === 'season') {
      // Сезон листается по кругу; меню остаётся открытым (как «Радуга»/«Бабочки»).
      worldRenderer.cycleSeason();
      actionsState.season = worldRenderer.getSeasonName();
      sound.playTap(560);
      // Погода × сезон: дождь ↔ снег при переходе зима/не-зима; clear/cloudy не меняются.
      const curWeather = worldRenderer.getWeather();
      const corrected = adjustWeatherForSeason(curWeather, actionsState.season);
      if (corrected !== curWeather) {
        worldRenderer.setWeather(corrected);
        actionsState.weather = corrected;
        sound.playWeather(corrected);
      }
      // Праздник привязан к сезону: при смене сезона флаг сохраняется, декор сам переключается (зима — Новый год).
    } else if (menuAction === 'weather') {
      // Погода листается по кругу сезона: clear → cloudy → дождь (зимой снег) → clear; меню не закрывается.
      actionsState.weather = nextWeatherInCycle(worldRenderer.getWeather(), worldRenderer.getSeasonName());
      worldRenderer.setWeather(actionsState.weather);
      sound.playWeather(actionsState.weather);
      sound.playTap(640);
    } else if (menuAction === 'wind') {
      // Ветер листается по кругу силы: нет → слабый → средний → сильный → нет; меню не закрывается.
      actionsState.windStrength = nextWindStrengthInCycle(worldRenderer.getWindStrength());
      worldRenderer.setWindStrength(actionsState.windStrength);
      sound.playWind(actionsState.windStrength);
      sound.playTap(560);
    } else if (menuAction === 'windDir') {
      // Направление ветра меняется отдельной маленькой кнопкой-стрелкой: влево ↔ вправо.
      actionsState.windDir = toggleWindDir(worldRenderer.getWindDir());
      worldRenderer.setWindDir(actionsState.windDir);
      sound.playTap(660);
    } else if (menuAction === 'holiday') {
      // Меню остаётся открытым; флаг живёт в памяти; сейчас декор есть только зимой.
      actionsState.holidayOn = !actionsState.holidayOn;
      // Новое включение праздника — новый seed: у NPC костюмы «перемешиваются».
      if (actionsState.holidayOn) actionsState.holidaySeed = (Date.now() ^ Math.floor(Math.random() * 0x40000000)) >>> 0;
      worldRenderer.setHolidayOn(actionsState.holidayOn);
      sound.playTap(actionsState.holidayOn ? 700 : 420);
    } else if (menuAction === 'bubbles') {
      const here = selectedPony && selectedPony.location === activeLocation ? selectedPony : null;
      const bx = here ? here.x : camera.x + (viewport.visLeft + viewport.visRight) * 0.5;
      const by = here ? here.y - 84 * here.depthScale : camera.y + (viewport.visTop + viewport.visBottom) * 0.5;
      particles.spawnPoppables('bubble', bx, by, 8);
      sound.playPop(660);
    } else if (menuAction === 'butterflies') {
      actionsState.butterflies = !actionsState.butterflies;
      ambient.butterfliesVisible = actionsState.butterflies;
      sound.playTap(actionsState.butterflies ? 700 : 420);
    }
  }

  // --- Сенсорный ввод (улица + 6 интерьеров) ---
  const input = new InputSystem(canvas, viewport, camera, {
    onFirstGesture: () => sound.unlock(),
    isTransitioning: () => transition.active,
    isIndoors: () => activeLocation !== 'outdoor',
    getVisiblePonies: () => getVisiblePonies(activeLocation),
         getSelectedPony: () => (camera.free ? null : selectedPony),
    getBounds: () => getBoundsFor(activeLocation),
    getPlatforms: () => getPlatformsFor(activeLocation),
    getDoors: () => getCurrentDoors(),
    getInteriorProps: () => (activeLocation === 'outdoor' ? [] : getRoom(activeLocation)?.props || []),
    // Башня замка в дальнем фоне улицы: хит-тест в экранных координатах (follow и free).
    onHitCastleTower: (sx, sy) =>
      activeLocation === 'outdoor' && !transition.active && worldRenderer.hitTestCastleTower(sx, sy, viewport, camera),
    onTapCastleTower: () => {
      if (activeLocation !== 'outdoor' || transition.active) return;
      // Клик/тап по башне → телепорт в холл замка (через ту же дымку, что и двери).
      performDoorTransfer(selectedPony, { target: CASTLE_TOWER.target }, false);
    },

    onHitUI: (sx, sy) => {
      const btn = uiRenderer.hitTest(sx, sy);
      if (actionsState.menuOpen) {
        if (btn && btn.action === 'actions') {
          setActionsMenu(false);
          return true;
        }
        if (btn && btn.action === 'menu') {
          handleActionsMenu(btn.menuAction);
          return true;
        }
        // Клик мимо меню закрывает его и не уходит ни в HUD, ни в мир.
        setActionsMenu(false);
        return true;
      }
      if (!btn) return false;
      if (btn.action === 'actions') {
        setActionsMenu(true);
        return true;
      }
      if (btn.action === 'select') {
        const target = ponies.find((p) => p.id === btn.ponyId);
        selectPony(target, true);
      } else if (btn.action === 'exit') {
        if (activeLocation !== 'outdoor' && !transition.active) {
          performDoorTransfer(selectedPony, { target: getExitTarget(activeLocation) }, false);
        }
      } else if (btn.action === 'time') {
        worldRenderer.cycleTimeOfDay();
        sound.playTimeSwitch(worldRenderer.getTimeMode());
      } else if (btn.action === 'sound') {
        sound.toggleMute();
      } else if (btn.action === 'fullscreen') {
        toggleFullscreen();
      } else if (btn.action === 'fireworks') {
        worldRenderer.launchFirework();
        sound.playMagic(900);
      } else if (btn.action === 'magic') {
        if (!transition.active) {
          if (selectedPony.ride) {
            if (selectedPony.ride.kind === 'seesaw') dismountSeesawProp(selectedPony.ride.propId);
            else {
              selectedPony.ride = null;
              selectedPony.rideTilt = 0;
              selectedPony.grounded = selectedPony.alt <= 4;
            }
          }
          triggerSignatureTrick(selectedPony);
        }
      } else if (btn.action === 'zoomIn') {
        const rect = viewport.canvas.getBoundingClientRect();
        if (camera.free) {
          const screenX = rect.width * 0.5;
          const screenY = rect.height * 0.5;
          const worldX = camera.x + (screenX - viewport.worldOffsetX) / viewport.worldScale;
          const worldY = camera.y + (screenY - viewport.worldOffsetY) / viewport.worldScale;
          camera.setZoomAnchor(worldX, worldY, screenX, screenY);
        } else if (selectedPony) {
          const pScreenX = (selectedPony.x - camera.x) * viewport.worldScale + viewport.worldOffsetX;
          const pScreenY = (selectedPony.z - camera.y) * viewport.worldScale + viewport.worldOffsetY;
          camera.setZoomAnchor(selectedPony.x, selectedPony.z, pScreenX, pScreenY);
        }
        viewport.adjustZoom(1.22);
        sound.playTap(720);
      } else if (btn.action === 'zoomOut') {
        const rect = viewport.canvas.getBoundingClientRect();
        if (camera.free) {
          const screenX = rect.width * 0.5;
          const screenY = rect.height * 0.5;
          const worldX = camera.x + (screenX - viewport.worldOffsetX) / viewport.worldScale;
          const worldY = camera.y + (screenY - viewport.worldOffsetY) / viewport.worldScale;
          camera.setZoomAnchor(worldX, worldY, screenX, screenY);
        } else if (selectedPony) {
          const pScreenX = (selectedPony.x - camera.x) * viewport.worldScale + viewport.worldOffsetX;
          const pScreenY = (selectedPony.z - camera.y) * viewport.worldScale + viewport.worldOffsetY;
          camera.setZoomAnchor(selectedPony.x, selectedPony.z, pScreenX, pScreenY);
        }
        viewport.adjustZoom(1 / 1.22);
        sound.playTap(480);
      } else if (btn.action === 'freeView') {
        if (camera.free) {
          camera.free = false;
          camera.freeTargetX = camera.x;
          camera.freeTargetY = camera.y;
          camera.clearZoomAnchor();
          if (selectedPony) camera.snapTo(selectedPony, viewport);
        } else {
          camera.free = true;
          camera.freeTargetX = camera.x;
          camera.freeTargetY = camera.y;
          camera.clearZoomAnchor();
        }
        sound.playTap(600);
        return true;
      } else if (btn.action === 'callFriends') {
        if (activeLocation !== 'outdoor') return true;
        sound.playBell();
        particles.spawnHearts(selectedPony.x, selectedPony.y - 96, 10);
        selectedPony.setBubble('heart', 1.6, 'speech');
        const bounds = getBoundsFor('outdoor');
        let slot = 0;
        for (const p of ponies) {
          if (p === selectedPony) continue;
          if (p.location !== 'outdoor') {
            p.location = 'outdoor';
            invalidatePonyLocations();
            p.x = Math.max(bounds.minX + 60, Math.min(bounds.maxX - 60, selectedPony.x + (slot % 2 === 0 ? -360 : 360)));
            p.z = 605;
            p.alt = 0;
            p.grounded = true;
          }
          interactions.cancelForPony(p);
          const offset = (slot % 2 === 0 ? -1 : 1) * (120 + Math.floor(slot / 2) * 110);
          const tx = Math.max(bounds.minX + 40, Math.min(bounds.maxX - 40, selectedPony.x + offset));
          const tz = Math.max(bounds.minZ + 18, Math.min(bounds.maxZ - 18, selectedPony.z + (slot - 2) * 14));
          p.moveTo(tx, tz, p.def.canFly ? Math.min(180, selectedPony.alt) : 0, {
            run: true,
            wantFly: p.def.canFly && Math.abs(p.x - tx) > 520,
            fromPlayer: false,
          });
          p.setBubble('sparkle', 1.4, 'thought');
          slot++;
        }
      } else if (btn.action === 'miniMap') {
        if (transition.active || activeLocation !== 'outdoor') return true;
        interactions.cancelForPony(selectedPony);
        if (selectedPony.ride?.kind === 'seesaw') dismountSeesawProp(selectedPony.ride.propId);
        selectedPony.ride = null;
        selectedPony.rideTilt = 0;
        const bounds = getBoundsFor('outdoor');
        const destX = Math.max(bounds.minX + 60, Math.min(bounds.maxX - 60, btn.ratio * bounds.maxX));
        particles.spawnSparkles(selectedPony.x, selectedPony.y - 60, 18, selectedPony.colors.ring || '#ffe066', 120);
        selectedPony.x = destX;
        selectedPony.z = Math.max(bounds.minZ + 30, Math.min(bounds.maxZ - 30, 610));
        selectedPony.alt = 0;
        selectedPony.vx = 0;
        selectedPony.vz = 0;
        selectedPony.target = null;
        camera.snapTo(selectedPony, viewport);
        particles.spawnSparkles(selectedPony.x, selectedPony.y - 60, 22, '#7de8ff', 130);
        sound.playMagic(760);
      } else if (btn.action === 'explore') {
        if (transition.active) return true;
        // Стрелки ◀ / ▶ прокручивают мир, а пони остаётся на месте!
        interactions.cancelForPony(selectedPony);
        selectedPony.target = null;
        selectedPony.vx = 0;
        const visW = viewport.worldVisRight - viewport.worldVisLeft;
        camera.panBy(btn.dir * Math.max(260, visW * 0.5), viewport);
        sound.playTap(580);
        return btn; // Передаём объект в InputSystem, чтобы при удержании ◀ / ▶ мир прокручивался непрерывно!
      }
      return true;
    },

    onPinchZoom: () => {
      // Зум обрабатывается в InputSystem/Camera через якорь; здесь ничего не переопределяем.
    },

    onCancelPendingMove: () => {
      // Отменяем случайный ход от первого пальца, если дочка начала щипок двумя пальцами!
      if (selectedPony.target && selectedPony.target.fromPlayer) {
        selectedPony.target = null;
      }
    },

    onHitPoppable: (wx, wy) => {
      const popped = particles.tryPop(wx, wy);
      if (popped) {
        sound.playPop(popped.kind === 'balloon' ? 560 : 780);
        addStar(popped.x, popped.y);
        return true;
      }
      return false;
    },

    onHitMakeupHeart: (wx, wy) => interactions.tryTapMakeupHeart(wx, wy, events, activeLocation),
    onTapPony: (hitPony) => handleTapPony(hitPony),
    onTapDoor: (door) => handleTapDoor(door),
    onTapInteriorProp: (prop) => triggerPropEffect(prop, true),
    onTapWorldProp: (prop) => triggerPropEffect(prop, false),
    getCityDecor: () => (worldRenderer && worldRenderer.getCityDecor ? worldRenderer.getCityDecor() : []),
    onTapCityDecor: (d) => handleTapCityDecor(d),

    onHitButterfly: (wx, wy) => {
      if (activeLocation !== 'outdoor') return false;
      const hit = ambient.hitTestButterfly(wx, wy);
      if (hit) {
        hit.spinBoost = 1.0;
        hit.vy = -120;
        sound.playPop(680);
        particles.spawnSparkles(hit.x, hit.y, 12, '#ffe066', 90);
        return true;
      }
      return false;
    },

    onTapWishingWell: () => {
      if (activeLocation !== 'outdoor') return;
      worldRenderer.triggerWellGlow();
      sound.playMagic(880);
      particles.spawnBubbles(WISHING_WELL.x, WISHING_WELL.z - 58, 8);
      particles.spawnSparkles(WISHING_WELL.x, WISHING_WELL.z - 64, 18, '#7de8ff', 110);
    },

    onTapAppleTree: (tree) => {
      if (activeLocation !== 'outdoor') return;
      shakeAppleTree(tree, false);
    },

    onTapCloud: (_plat, x, y) => {
      sound.playPop(540);
      particles.spawnSparkles(x, y - 6, 12, '#ffffff', 95);
    },

    onExploreHold: (dir) => {
      if (transition.active) return;
      const visW = viewport.worldVisRight - viewport.worldVisLeft;
      camera.panBy(dir * Math.max(24, visW * 0.045), viewport);
    },

    onCommandMove: (pony, tx, tz, tAlt, opts) => {
      camera.stopFreePan();
      interactions.cancelForPony(pony);
      pony.moveTo(tx, tz, tAlt, opts);
      if (opts.showRipple) {
        sound.playTap(opts.wantFly ? 640 : 540);
        particles.spawnTapRipple(opts.rippleX, opts.rippleY, pony.colors.ring || '#ffd447', false);
      }
    },
  });

  // --- Главный цикл ---
  function updateTransition(dt) {
    if (!transition.active) return;
    transition.t += dt;
    if (transition.phase === 'out') {
      const k = Math.min(1, transition.t / transition.outDur);
      transition.alpha = k * k * (3 - 2 * k);
      if (k >= 1) {
        const fn = transition.onMidpoint;
        transition.onMidpoint = null;
        if (fn) fn();
        transition.phase = 'in';
        transition.t = 0;
        transition.alpha = 1;
      }
    } else {
      const k = Math.min(1, transition.t / transition.inDur);
      transition.alpha = 1 - k * k * (3 - 2 * k);
      if (k >= 1) {
        transition.active = false;
        transition.alpha = 0;
      }
    }
  }

  function onUpdate(dt, elapsed) {
    if (dressUp.isOpen || beautyGame.opened || bakeryGame.opened || builderGame.opened) return;
    viewport.update(dt);
    input.update();
    worldRenderer.update(dt, viewport, camera);
    interiorRenderer.update(dt);
    updateTransition(dt);

    updatePlatforms(platforms, dt, elapsed);
    for (const list of interiorPlatforms.values()) {
      updatePlatforms(list, dt, elapsed);
    }

    // ИИ обновляется отдельно для каждой локации (улица и занятые комнаты).
    ensurePoniesByLocation();
    for (const [loc, list] of poniesByLocation.entries()) {
      if (list.length === 0) continue;
      ai.update(dt, list, getPlatformsFor(loc), getBoundsFor(loc), loc === 'outdoor' ? WORLD_PROPS : [], events);
    }

    // Этап 4: зонтики/укрытия до реакций, чтобы они ослабляли мокрые эффекты.
    const windVec = worldRenderer.getWindVector();
    const weatherNow = worldRenderer.getWeather();
    const weatherAmtNow = worldRenderer.getWeatherAmt();
    weatherCover.update(dt, elapsed, ponies, windVec, weatherNow, weatherAmtNow, activeLocation);
    // Реакции пони на ветер/погоду (этап 3): цели считаем до pony.update (нужен windSpeedMul для полёта/бега).
    reactions.update(
      dt,
      ponies,
      windVec,
      weatherNow,
      weatherAmtNow,
      worldRenderer.getSeasonName(),
      activeLocation
    );

    for (const pony of ponies) {
      if (pony.target?.actionProp?.isSeesawPartner) {
        const ap = pony.target.actionProp;
        const leaderStillWaiting = ponies.some(
          (other) => other.id === ap.leaderId && other.ride?.kind === 'seesaw' && other.ride.propId === ap.id
        );
        if (!leaderStillWaiting) pony.target = null;
      }
      pony.update(dt, elapsed, events);
      if (pony.ride) {
        updatePonyRide(pony, dt, elapsed);
      } else {
        stepPonyPhysics(pony, getPlatformsFor(pony.location), dt, events, viewport, camera, getBoundsFor(pony.location));
      }
      // Радужный шлейф во время быстрого рывка Радуги Дэш (по звёздочке).
      if (pony.id === 'rainbow' && pony.dashTimer > 0 && pony.location === activeLocation) {
        const ds = pony.depthScale;
        particles.spawnRainbowTrail(pony.x - pony.facing * 30 * ds, pony.y - 52 * ds);
        if (Math.random() < 0.6) particles.spawnSparkles(pony.x - pony.facing * 54 * ds, pony.y - 54 * ds, 1, '#ffffff', 1.5);
      }
    }

    // Огненное дыхание Спайка: обжигает пони, попавших в струю перед ним!
    for (const spike of ponies) {
      if (spike.id !== 'spike') continue;
      if (spike.location !== activeLocation) continue;
      if (spike.fireBreathTimer <= 0.08) continue;
      if (spike.ride) continue;
      const ss = spike.depthScale;
      const snoutX = spike.x + spike.facing * 30 * ss;
      const snoutY = spike.y - 62 * ss; // Пасть дракончика на уровне головы.
      const reach = (spike.fireBreathTimer > 0.25 ? 175 : 120) * ss; // Короткий «хвост» пламени в конце добирает чуть-чуть.
      const halfH = 62 * ss;
      for (const other of ponies) {
        if (other === spike || other.location !== activeLocation) continue;
        if (other.ride) continue; // Пусть катающиеся на карусели не обгорают (безопасность!).
        const os = other.depthScale;
        // Проверка по горизонтали: единственный челюстной конус перед Спайком.
        const dx = other.x - snoutX;
        if (spike.facing > 0 ? dx < -8 * ss || dx > reach : dx > 8 * ss || dx < -reach) continue;
        // Проверка по высоте/глубине: огонь идёт от головы, поэтому поджаривает только тех,
        // кто стоит примерно на той же «глубине» (y у нас — проекция на землю z).
        const dyHead = other.y - 26 * os - snoutY; // y-координата ТЕЛА другой пони.
        if (Math.abs(dyHead) > halfH + 22 * os) continue;
        // Дополнительно проверка по z: далеко вверх/вниз по полянке не достаёт.
        if (Math.abs(other.z - spike.z) > 55) continue;
        other.applySoot(events);
      }
    }

    // Сажа постепенно облетает с обгоревших пони маленькими чёрными чешуйками.
    for (const pony of ponies) {
      if (pony.sootAmount <= 0.02) continue;
      if (pony.location !== activeLocation) continue;
      if (Math.random() < dt * 1.25 * pony.sootAmount) {
        const sx = pony.x + (Math.random() - 0.5) * 36 * pony.depthScale;
        const sy = pony.y - (30 + Math.random() * 80) * pony.depthScale;
        particles.spawnSparkles(sx, sy, 1, Math.random() < 0.4 ? '#5a5448' : '#2b2620', 1.4);
      }
    }

    // Музыкальные цветочки-пианино звенят сами, когда активная пони пробегает прямо по ним!
    if (activeLocation === 'outdoor' && selectedPony.location === 'outdoor' && selectedPony.alt < 28 && Math.abs(selectedPony.vx) > 40) {
      for (const prop of WORLD_PROPS) {
        if (prop.kind !== 'music_flower') continue;
        if (Math.abs(selectedPony.x - prop.x) < 22 && Math.abs(selectedPony.z - prop.y) < 38) {
          if ((worldRenderer.propPulse.get(prop.id) || 0) <= 0.15) {
            worldRenderer.pulseProp(prop.id);
            sound.playNote(prop.freq || 523.25);
            particles.spawnNotes(prop.x, prop.y - 24, 3);
          }
        }
      }
    }

    // Обгоревшие пони не участвуют во взаимодействиях — они сидят в недоумении!
    for (const pony of ponies) {
      if (pony.sootTimer > 0 && pony.interaction) {
        interactions.cancelForPony(pony);
      }
    }

    interactions.update(dt, ponies, events);

    // Страховочно отменяем любую сценку, если одна из пони успела перейти в другую локацию.
    for (let i = interactions.activeScenes.length - 1; i >= 0; i--) {
      const sc = interactions.activeScenes[i];
      if (sc.a.location !== sc.b.location) {
        interactions.cancelForPony(sc.a);
      }
    }

    // Не тянем камеру к пони из другой комнаты, пока идёт затухание перед переключением.
    // А во время катания на качелях, карусели или балансире фиксируем камеру на центре аттракциона,
    // чтобы экран и задний фон/лес НЕ качались и НЕ дёргались туда-сюда!
    if (selectedPony && selectedPony.location === activeLocation) {
      const r = selectedPony.ride;
      const camTarget =
        r && (r.kind === 'swing' || r.kind === 'carousel' || r.kind === 'seesaw') && r.prop
          ? { x: r.prop.x, vx: 0 }
          : selectedPony;
      camera.update(dt, camTarget, viewport);
    }

    ambient.update(dt, elapsed, ponies, particles, worldRenderer.getNightFactor(), (_pony, ax, ay) => addStar(ax, ay));
    particles.update(dt);
  }

  function onRender(elapsed) {
    if (dressUp.isOpen || beautyGame.opened || bakeryGame.opened || builderGame.opened) return;
    // Погода — единый источник в WorldRenderer; чип меню держим в синхроне (в т.ч. после отладочного setWeather).
    actionsState.weather = worldRenderer.getWeather();
    // Ветер — единый источник в WorldRenderer; звук ветра обновляем по событию смены силы.
    const curWindStrength = worldRenderer.getWindStrength();
    if (curWindStrength !== actionsState.windStrength) {
      actionsState.windStrength = curWindStrength;
      sound.playWind(curWindStrength);
    }
    actionsState.windDir = worldRenderer.getWindDir();
    // Праздничные костюмы: только в мире (улица, интерьеры, замок) при празднике; зима → зимние, осень → Хэллоуин, весна → весенние, лето → летние; в DressUp не рисуются.
    const sw = worldRenderer.getSeasonWeights();
    const holidayWinter = sw[3] || 0;
    const holidayAutumn = sw[2] || 0;
    const holidaySpring = sw[0] || 0;
    const holidaySummer = sw[1] || 0;
    const holidaySeasonOn = (holidayWinter > 0.5) ? 'winter'
      : (holidayAutumn > 0.5) ? 'halloween'
      : (holidaySpring > 0.5) ? 'spring'
      : (holidaySummer > 0.5) ? 'summer' : null;
    ponyRenderer.setHolidayCostumes({
      on: actionsState.holidayOn && !!holidaySeasonOn && !dressUp.isOpen,
      seed: actionsState.holidaySeed,
      mode: holidaySeasonOn || 'winter',
    });
    // Полная очистка кадра в identity-трансформации: старые пиксели с прошлого кадра
    // (например, после зума/панорамы) не остаются у нижнего края канваса.
    viewport.beginFrame(activeLocation === 'outdoor' ? worldRenderer.getWorldPalette().skyBottom : '#7edcf2');
    const viewLeft = camera.x + viewport.worldVisLeft - 220;
    const viewRight = camera.x + viewport.worldVisRight + 220;
    const night = worldRenderer.getNightFactor();
    const sunset = worldRenderer.getSunsetFactor();
    const visiblePonies = getVisiblePoniesSorted(activeLocation);
    const activePlatforms = getPlatformsFor(activeLocation);

    if (activeLocation === 'outdoor') {
      // 1. Фон с параллаксом + 9 биомов Понивилля + глубокая 2.5D-полянка (с учётом зума!).
      viewport.applyWorldScreenTransform();
      worldRenderer.renderBackground(ctx, viewport, camera, elapsed);

      // 2. Мировые объекты (со смещением камеры -camera.x и зумом).
      viewport.applyTransform(camera.x, camera.y);
      ambient.renderSmoke(ctx, night);
      // Платформы (скамейки, пни, тележки и т.п.) тоже участвуют в сортировке по глубине.
      worldRenderer.renderPlatforms(ctx, activePlatforms, elapsed, viewLeft, viewRight, worldRenderer._depthItems);

      // Пони и стоячие декор-объекты (ёлка, снеговики, сани, арки/тыквы/шатёр) + платформы — единый проход по глубине.
      worldRenderer.renderDepthSorted(ctx, visiblePonies, ponyRenderer, elapsed, viewLeft, viewRight, activePlatforms);
      for (const pony of visiblePonies) {
        if (pony.x + 190 < viewLeft || pony.x - 190 > viewRight) continue;
        bubbleRenderer.renderForPony(ctx, pony, elapsed);
      }
      // Реакции пони (этап 3b): капли дождя на теле/гриве, мокрый блик, пар изо рта на снегу.
      reactions.render(ctx, visiblePonies, elapsed, viewLeft, viewRight);
      // Этап 4: короткий полёт вырванных ветром зонтиков.
      weatherCover.render(ctx, elapsed, viewLeft, viewRight);
      interactions.renderPrompts(ctx, elapsed, 'outdoor');

      particles.render(ctx);
      // Погодные частицы (дождь/снег): после пони и частиц, до передней травы и HUD.
      worldRenderer.renderWeather(ctx, viewport, camera);
      ambient.renderForeground(ctx, elapsed, night, sunset, viewLeft, viewRight);
      worldRenderer.renderForegroundGrass(ctx, elapsed, viewLeft, viewRight, camera.y + viewport.worldVisBottom + 8);
    } else {
      // Внутри домика или комнаты замка!
      const room = getRoom(activeLocation) || INTERIORS.fluttershy;
      viewport.applyTransform(camera.x, camera.y);
      interiorRenderer.renderRoom(
        ctx,
        { ...room, platforms: activePlatforms },
        viewport,
        camera,
        worldRenderer.getPalette(),
        night,
        elapsed
      );

      for (const pony of visiblePonies) {
        ponyRenderer.render(ctx, pony, elapsed, activePlatforms);
      }
      for (const pony of visiblePonies) {
        bubbleRenderer.renderForPony(ctx, pony, elapsed);
      }
      interactions.renderPrompts(ctx, elapsed, activeLocation);
      particles.render(ctx);
    }

    // 3. Адаптивный детский HUD поверх мира (экранные координаты).
    viewport.applyScreenTransform();
    uiRenderer.render(ctx, {
      viewport,
      camera,
      ponies: playablePonies,
             selectedId: (camera.free ? null : (selectedPony ? selectedPony.id : null)),
      activeLocation,
      timeMode: worldRenderer.getTimeMode(),
      muted: sound.muted,
      isFullscreen,
      elapsed,
      stars,
      starGoal: STAR_GOAL,
      actions: actionsState,
    });

    // 4. Мягкая сказочная кремово-лавандовая вуаль при входе/выходе из домика.
    if (transition.alpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 246, 255, ${transition.alpha.toFixed(3)})`;
      ctx.fillRect(
        viewport.visLeft - 60,
        viewport.visTop - 60,
        viewport.visRight - viewport.visLeft + 120,
        viewport.visBottom - viewport.visTop + 120
      );
      ctx.restore();
    }
  }

  // Быстрый тест пекарни: index.html?bakery=1 сразу открывает «Пекарню Пинки Пай»
  // (тяжёлая уличная сцена при этом не рисуется — удобно на телефоне).
  if (/[?&]bakery=1\b/.test(window.location.search)) {
    bakeryGame.open();
  }
  // Быстрый тест стройки: index.html?builder=1 сразу открывает «Стройку Эпплджек».
  if (/[?&]builder=1\b/.test(window.location.search)) {
    builderGame.open();
  }

  try { CastleState.loadFromStorage(); } catch (e) {}
  const engine = new Engine({ onUpdate, onRender });
  document.addEventListener('visibilitychange', () => {
    engine.setPaused(document.hidden);
  });
  engine.start();

  // Удобная ссылка для отладки и автоматической проверки.
  window.__PONY_GAME__ = {
    engine,
    viewport,
    camera,
    input,
    ponies,
    playablePonies,
    npcPonies,
    characters: characterRoster,
    platforms,
    interiorPlatforms,
    INTERIORS,
    CASTLE_ROOMS,
    CASTLE_TOWER,
    getCastleTowerRect: () => worldRenderer.getCastleTowerRect(viewport, camera),
    OUTDOOR_DOORS,
    WORLD_PROPS,
    worldRenderer,
    interiorRenderer,
    dressUp,
    beautyGame,
    bakeryGame,
    builderGame,
    uiRenderer,
    interactions,
    reactions,
    weatherCover,
    particles,
    ambient,
    selectPony,
    handleTapPony,
    handleTapDoor,
    performDoorTransfer,
    triggerPropEffect,
    triggerSignatureTrick,
    activateRideProp,
    getSelected: () => selectedPony,
    getActiveLocation: () => activeLocation,
    CastleState,
    getStars: () => stars,
    getSeason: () => worldRenderer.getSeasonName(),
    actions: actionsState,
    setWind: (strength, dir) => worldRenderer.setWind(strength, dir),
    getWind: () => worldRenderer.getWindVector(),
    addStar,
    liftPonyOnRainbow,
    isTransitioning: () => transition.active,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
