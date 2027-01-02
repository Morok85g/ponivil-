# Архитектура локаций — Понивилль (Бета 5.11)

Карта фактов по коду. Только чтение; рефакторинг не предлагается.

## 1. Локации

### Улица (outdoor)
- id: `outdoor`. Тип: outdoor. Ширина: `WORLD_WIDTH` = 20 480 (16 зон × 1280).
- Границы: `WORLD_LEFT_MARGIN` 76, `WORLD_RIGHT_MARGIN` 76 (src/config/constants.js).
- Данные: src/config/world.js (`PLATFORMS`, `OUTDOOR_DOORS`, `WORLD_PROPS`, `APPLE_TREES`).
- Двери: `OUTDOOR_DOORS` (7 шт.) → 7 домиков; см. таблицу ниже.
- Старт: `START_CAMERA_X` 6400 (Зона 5). Зум-мин: `ZOOM_MIN_OUTDOOR` 0.54.

### Домики (INTERIORS, src/config/interiors.js) — ширина `INTERIOR_WIDTH` 1280 у всех
| id | имя | enterSpawn (x,z,facing) | выход на улицу |
|---|---|---|---|
| fluttershy | Домик Флаттершай | (255,616,1) | exitDoor x=180, y=472, w=88, h=146, approachZ=562 |
| barn | Красный амбар | (640,628,1) | exitDoor x=640, y=468, w=128, h=152, approachZ=562 |
| cloudominium | Облачный дворец Радуги Дэш | (265,620,1) | exitDoor x=185, y=472, w=92, h=148, approachZ=562 (небесная дверь, isSky) |
| sugarcube | Сахарный уголок | (265,620,1) | exitDoor x=185, y=472, w=88, h=146, approachZ=562 |
| library | Библиотека «Золотой Дуб» | (260,620,1) | exitDoor x=180, y=472, w=88, h=146, approachZ=562 |
| canterlot_palace | Дворец Каденс и Шайнинг Армора | (250,620,1) | exitDoor x=152, y=472, w=96, h=148, approachZ=562 |
| boutique | Бутик «Карусель» | (265,620,1) | exitDoor x=185, y=472, w=92, h=148, approachZ=562 |

- В каждом домике одна дверь выхода на улицу (target `outdoor`).
- Внутри: `platforms`, `props` (см. src/config/interiors.js).

### Замок (CASTLE_ROOMS, src/config/castle.js) — ширина `INTERIOR_WIDTH` 1280
| id | имя | enterSpawn | двери (id → target) |
|---|---|---|---|
| castle_hall | Холл замка | (340,654,1) | castle_hall_exit → outdoor; castle_hall_room → castle_room; castle_hall_stairs → null (soon) |
| castle_room | Малый зал | (290,654,1) | castle_room_exit → castle_hall; castle_room_stairs → null (soon) |

- `back`: castle_hall = null (выход сразу на улицу), castle_room = 'castle_hall'.
- `exitSpawnOutdoor`: { x:12485, z:580, facing:1 } (оба) — порог замка.
- `exitDoor`: x=190, y=524, w=92, h=148, approachZ=614 (совместимость).

### Вход в замок (башня)
- `CASTLE_TOWER` (src/config/castle.js): target `castle_hall`.
- На улице: хит-тест в экранных координатах через `WorldRenderer.hitTestCastleTower(sx, sy, viewport, camera)` / `getCastleTowerRect`.
- Тап: `onTapCastleTower` → `performDoorTransfer(selectedPony, { target: CASTLE_TOWER.target }, false)` (main.js ~1431).
- Работает в follow и free режимах, только на улице и без перехода.

## 2. Константы геометрии

src/config/constants.js:
- `INTERIOR_WIDTH` 1280, `INTERIOR_MARGIN` 86.
- `INTERIOR_Z_MIN` 552, `INTERIOR_Z_MAX` 692, `INTERIOR_MAX_ALT` 335.
- `INTERIOR_CEIL_Y` -352 (верх стены/низ потолка), `INTERIOR_FLOOR_Y` = `INTERIOR_Z_MIN - 14` = 538 (стык стена-пол). Высота стены 890.
- `INTERIOR_Z_MIN`..`INTERIOR_Z_MAX`: глубина ходьбы внутри.
- `GROUND_Z_MIN` 528, `GROUND_Z_MAX` 930, `GROUND_Y` 612 (улица).
- `ZOOM_MIN_OUTDOOR` 0.54, `ZOOM_MIN_INDOOR` 0.85, `ZOOM_MAX` 1.85, `ZOOM_ANCHOR_Y` 556.
- `WORLD_WIDTH` 20480, `ZONE_WIDTH` 1280, `ZONE_COUNT` 16.

src/config/castle.js:
- `CASTLE_CEIL_Y` -300 (верх стены/низ свода), `CASTLE_FLOOR_Y` 590 (стык стена-пол).
- `CASTLE_TOWER` (id/name/target).

Принцип: геометрия фиксирована в мировых координатах; зум меняет только камеру/масштаб (после зум-фикса). Объекты у пола привязаны к `INTERIOR_FLOOR_Y`/`CASTLE_FLOOR_Y`.

## 2.1 Единый источник времени суток и сезона

- Время суток: `WorldRenderer.getPhaseBucket()` → 0..3 (утро/день/вечер/ночь); `InteriorRenderer.nightBucket(night)` → 0..3 из night 0..1.
- Сезон: `WorldRenderer` хранит `seasonPhase`/`targetSeason` (0..3), методы `cycleSeason()`, `setSeason(season)`, `getSeasonIndex()`, `getSeasonName()`, `getSeasonWeights()`.
- Константы/палитры: `src/config/seasons.js` — `SEASON_KEYS`, `SEASON_LABELS`, `mixSeason`, `safeWeights`, `seasonHex`, `seasonGroundPalette`, `TILE_SEASONS`, `GROUND_SEASONS`.
- Сезонный ключ в кэшах земли: `${modeIdx}|${season}` (см. CACHES.md).

## 3. Переходы между локациями

- `performDoorTransfer(pony, door, instant)` (main.js ~325): проверка `door.soon`, `ALL_ROOMS`; перенос пони на `enterSpawn` (вход) или на `exitX/exitZ` либо `exitSpawnOutdoor` (выход из замка); сброс скоростей/alt; при следовании камеры — `activeLocation`, `viewport.setZoomBounds`, `camera.setWorldWidth`, `camera.snapTo`, частицы.
- Дымка: `startTransition(applyMove)` при следовании камеры (иначе `applyMove` сразу).
- `getCurrentDoors()` (main.js ~305): на улице → `OUTDOOR_DOORS`; в замке → `room.doors`; в домике → одна дверь `{...room.exitDoor, target:'outdoor'}`.
- `getExitTarget(loc)` (main.js ~97): в замке → `room.back || 'outdoor'`; иначе → `outdoor`. Логика «комната → холл → улица».
- HUD-выход: кнопка `action:'exit'` (main.js ~1460) → `performDoorTransfer(selectedPony, { target: getExitTarget(activeLocation) })`.
- Вход по двери: `handleTapDoor(door)` (main.js ~528) — подход к двери, затем перенос; небесная дверь ведёт к лифту для не-пегасов.
- Смена пони в другой локации: `selectPony` (main.js ~401) переводит камеру через `startTransition`.

## 4. Чек-лист добавления новой локации

- src/config/interiors.js или src/config/castle.js: данные комнаты (id, width, enterSpawn, exitDoor/doors, platforms, props). Если замок — добавить в `CASTLE_ROOMS` (src/config/castle.js).
- src/config/world.js: уличная дверь в `OUTDOOR_DOORS` (если домик с выходом на улицу).
- src/main.js:
  - `ALL_ROOMS` собирается из `INTERIORS` + `CASTLE_ROOMS` автоматически (main.js ~93).
  - `getLocationWidth` (~95), `getBoundsFor` (~237), `getPlatformsFor` (~262), `getCurrentDoors` (~305), `getExitTarget` (~97): ветки outdoor/indoor/castle уже есть; при новой локации проверить, что indoor/castle ветки покрывают её.
  - `performDoorTransfer` (~325) — вход/выход (enterSpawn, exitSpawnOutdoor).
  - `handleTapDoor` (~528), `selectPony` (~401).
  - HUD exit (~1460) и колбэки `InputSystem` (~1431-1445): `getDoors`, `getInteriorProps`, `onHitCastleTower` (только замок).
  - `onRender` (~1822), `triggerPropEffect` (~585), ИИ (`ai.update` ~1711 с `WORLD_PROPS` только на улице).
  - `callFriends` (~1531), мини-карта `miniMap` (~1560), `explore` (~1578) — проверить при новой локации.
  - `__PONY_GAME__` (~1930) — экспорт новых данных при необходимости.
- src/render/InteriorRenderer.js: `renderRoom` (~98) — основной рендер комнаты; ветки замка: `_drawCastleWalls` (~142), `_drawCastleFloor` (~1507), `_drawCastleDoors` (~196), окна `_drawCastleWindow` (~575)/`_drawCastleWindowSky` (~575); пол домиков `_drawFloorDetails` (~193); домики — отдельные `_draw*Walls` (~130-150).
- src/render/UIRenderer.js: точка на мини-карте (если применимо).
- Константы/зум: учесть `INTERIOR_CEIL_Y`/`INTERIOR_FLOOR_Y` или `CASTLE_CEIL_Y`/`CASTLE_FLOOR_Y`; `ZOOM_MIN_INDOOR`.
- Проверить: `node build.mjs`, загрузка бандла, консоль.

## 5. Карта кэшей (offscreen)

Подробности — `docs/CACHES.md`. Кратко:
- `InteriorRenderer._castleWinCache` (Map): окна замка; ключ `room|wx|nb|ps` (nb = round(night*20)); сброс FIFO при ≥16.
- `InteriorRenderer._castleStaticCache` (Map): статика стен замка; ключ `room|b|z|y`; сброс FIFO при ≥8.
- `InteriorRenderer._castleFloorCache` (Map): пол замка; ключ `room|b|z|size|h|floorVariant`; сброс FIFO при ≥6.
- `InteriorRenderer._houseFloorCache` (Map): пол домика; ключ `interior|b|z|size|h`; сброс FIFO при ≥6.
- `WorldRenderer._mountainBackdropCache`: дальний план гор; ключ `mb|bucket|3200x560` (bucket 0..3).
- `WorldRenderer._castleCache`: силуэт замка Кантерлот; ключ `castle|bucket|400x320`.
- `WorldRenderer._groundTiles` (Map): тайл деталей земли; ключ `${modeIdx}|${season}` (season 0..3).
- `WorldRenderer._groundPatterns` (Map): CanvasPattern земли; ключ `${modeIdx}|${season}` + ctx.
- `DressUpGame.thumbCache` (Map): превью предметов одевалки; soft-сброс hair при >1600, hard cap 1024.
- `colorUtils._hexCache` (Map): RGB из цвета; кап 256 (FIFO).
- `main.js poniesByLocation` (Map) + `ponyLocVersion`/`ponyLocCacheVersion`: кэш пони по локациям; инвалидируется при смене локации.

## 6. Правила и ссылки

- IIFE-конвенция модулей и аудит дублей: раздел «Сборка и область видимости модулей» в README.md; скрипт `node scripts/check-globals.mjs`.
- UI без Unicode-эмодзи.
- Коммит только после «ок» пользователя.
- Бэклог: docs/BACKLOG.md (не копировать содержимое).
## 7. Сборка и размер бандла

- Выход: `pony-meadow-offline.html`, 2788.7 КБ, 62 модуля (минифицированная сборка, `b4c978a`); история: 2760.7 КБ, 58 модулей (`ec0f848`); 2732.6 КБ, 54 модуля (`9c352d3`); 2555.6 КБ, 52 модуля (с H2).
- Без минификации (`MINIFY=0 node build.mjs`): 2623.6 КБ (история, старое состояние).
- `build.mjs` склеивает модули в одну IIFE-область; `scripts/minify-bundle.mjs` удаляет комментарии и сжимает пробелы/табы, сохраняя переводы строк; флаг отката `MINIFY=0`.
- Ассеты: 10 JPEG-фонов профессий в `DressUpSceneAssets.js` сжаты (качество 65, ширина 640 px, progressive JPEG, без EXIF); оригиналы в `assets/scene_originals/`.
- PNG-ассеты (стена замка 128×128, пол замка 256×256, спрайт Пинки 342×360) не оптимизированы: пробная экономия ~5.8 КБ, решение не применять.
- `scripts/check-emoji.mjs`: 13 вхождений, все в `DressUpCatalog.js`.
