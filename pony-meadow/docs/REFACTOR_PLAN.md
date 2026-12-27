# План распила god-модулей — Понивилль

Только документация. Код не меняется без отдельной команды. Выполнение — на Powerful, по этапам, с проверками `node --check`, `node build.mjs`, `node scripts/check-globals.mjs` и проверкой бандла в браузере.

## Общие правила для всех этапов

- Модули склеиваются в одну IIFE-область; дубль верхнеуровневого имени ломает бандл.
- Новые модули должны быть IIFE и экспортировать только нужные функции с уникальными именами.
- Перед каждым этапом проверять `node scripts/check-globals.mjs`.
- Кэши, завязанные на `this` и `ctx`, переносить вместе с методами, не разрывать.
- Горячие пути рендера, кэши и минификатор не трогать до завершения распила.
- Коммит только после «ок».

## 1. InteriorRenderer.js (~3885 строк)

### Карта ответственностей
- ~1-60: чистые helper-ы (`drawInteriorSparkle`, `castleArchPath`, `castleHash`, `mixColor`).
- ~69-90: кэши, `setMannequinColors`, `pulseProp`, `update`.
- ~93-230: `renderRoom`, оркестрация стен/пола/окон/пропсов.
- ~271-565: стены домиков.
- ~570-870: окна и замковые окна.
- ~888-975: статика стен замка и кэш.
- ~976-1500: люстра, факелы, арки, своды.
- ~1500-1760: пол замка и кэш.
- ~1760-2100: ковёр, двери, декор.
- ~2600+: пол домика и кэш.

### Что выносить
- `InteriorRenderUtils.js`: `castleArchPath`, `castleHash`, `mixColor`, `drawInteriorSparkle`.
- `CastleInteriorRenderer.js`: стены/окна/пол/двери/люстра замка + кэши.
- `HouseInteriorRenderer.js`: стены и пол домиков.

### Риски
- Кэши `_castleWinCache`, `_castleStaticCache`, `_castleFloorCache`, `_houseFloorCache` завязаны на `this`.
- Общие имена: `hash`, `mixColor`, `drawInteriorSparkle`.
- Порядок инициализации renderer-ов.

## 2. WorldRenderer.js (~4033 строк)

### Карта ответственностей
- ~123-300: время суток, пульсы, качели, карусель, фейерверки.
- ~309-590: фейерверки (логика и отрисовка).
- ~699-860: `renderBackground` (небо, звёзды, горы, зоны).
- ~896+: `renderPlatforms`.
- ~1060-1260: кэши гор/замка.
- ~2300+: паттерны земли.
- ~3976+: передняя трава.

### Что выносить
- `WorldTimeWeather.js`: время суток, пульсы, качели, карусель.
- `WorldBackgroundRenderer.js`: небо, звёзды, горы, туман, зоны.
- `WorldForegroundRenderer.js`: трава и передний план.

### Риски
- `getNightFactor`, `getPalette` используются во многих местах.
- Кэши keyed by bucket.
- Фейерверки завязаны на `sound`.

## 3. DressUpRenderer.js (~3858 строк)

### Карта ответственностей
- каталог UI: карточки, сетки, фильтры;
- отрисовка куколки, причёсок, одежды;
- превью и миниатюры;
- ~3829: SVG-иконки (`duGetIconSvg`).

### Что выносить
- `DressUpCatalogUI.js`: карточки, фильтры, сетки.
- `DressUpDollRenderer.js`: куколка, причёски, одежда.
- `DressUpIcons.js`: SVG-иконки и data-URI.

### Риски
- Много состояния (`this.outfit`, `this.state`).
- Превью-кэши.
- Доступ к DOM.

## 4. PonyRenderer.js (~2712 строк)

### Карта ответственностей
- ~1-100: геометрия и векторы.
- ~300-600: тело, ноги, руки.
- ~1100-1260: глаза и ауры.
- ~2460-2600: свечения и градиенты.

### Что выносить
- `PonyAnimation.js`: позы, инерция, хвост, грива.
- `PonyDrawing.js`: отрисовка тела, одежды, эффектов.

### Риски
- Анимация и отрисовка сильно связаны через координаты и фазы.

## 5. main.js (~1911 строк)

### Карта ответственностей
- ~90-260: bootstrap, константы, комнаты, пони.
- ~280-310: кэш пони по локациям.
- ~313-560: переходы, двери, тапы, проп-эффекты.
- ~1157+: физика и поездки.
- ~1608-1760: `onUpdate`.
- ~1760-1850: `onRender`.
- ~1860+: экспорт `__PONY_GAME__`.

### Что выносить
- `LocationManager.js`: `ALL_ROOMS`, `getRoom`, `getBoundsFor`, `getPlatformsFor`, `getExitTarget`, `getCurrentDoors`, `performDoorTransfer`.
- `GameInputHandlers.js`: тапы, двери, проп-эффекты.
- `GameLoop.js`: `onUpdate`/`onRender` (зависит от многих локальных переменных).

### Риски
- Замыкания на `viewport`, `camera`, `sound`, `particles`.
- Высокий риск регрессий.

## Этапы распила

1. Free: вынести чистые утилиты (`castleArchPath`, `castleHash`, `mixColor`, цветовые helper-ы) в IIFE-модули.
2. Powerful: `WorldBackgroundRenderer` отдельным классом.
3. Powerful: `CastleInteriorRenderer` отдельным классом с переносом кэшей.
4. Powerful: разделить `PonyDrawing` и `PonyAnimation`.
5. Powerful: разделить `DressUpDollRenderer` и `DressUpCatalogUI`.
6. Powerful: вынести `LocationManager` и input handlers из `main.js`.

## Что не трогать сейчас

- Минификатор и `build.mjs`.
- Горячие пути рендера.
- Кэши до переноса методов.
- Целые модули за один шаг.

## Оценка объёма

- Утилиты: ~60-120 строк.
- Castle interior: ~1200-1500 строк.
- World background: ~900-1200 строк.
- Pony split: ~900 строк в анимацию, ~1800 в отрисовку.
- DressUp split: ~1800 UI, ~1200 отрисовка куколки.
- main.js: ~500-700 строк в location/input helpers.

Эффект: читаемость и локальные изменения без риска для всего бандла. Вес бандла почти не изменится. Риск регрессий средний/высокий, нужен Powerful и браузерная проверка.

## Связанные документы

- `pony-meadow/docs/ARCHITECTURE.md`
- `pony-meadow/docs/BACKLOG.md`
- `pony-meadow/docs/INDEX.md`
- `pony-meadow/README.md`
EOF