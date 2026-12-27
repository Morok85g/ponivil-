# План Этапа 2b замка: механика «зона → карточки → цвет»

Только план. Код не меняется до отдельного «ок». Опора: `docs/ARCHITECTURE.md`, `docs/CACHES.md`, `docs/CASTLE_DECOR_PLAN.md`, `src/config/castleDecor.js`, `src/systems/CastleState.js`, `src/render/InteriorRenderer.js`.

## 1. Механика выбора и UI

- Точка входа: только замок, когда `interior.castle === true` (комнаты `castle_hall`, `castle_room` из `src/config/castle.js`). Для 7 домиков и дворца режим отделки недоступен.
- Добавить DOM-кнопку «Отделка» (иконка палитры) только в замке, по образцу оверлеев `DressUpGame._buildDom()`.
- При включении `editMode = true`:
  - canvas рисует полупрозрачные контуры зон: стены, потолок/свод, пол, окна, освещение, настенный декор;
  - DOM-панель показывает 6 крупных карточек зон из `CASTLE_ZONES` (`src/config/castleDecor.js`);
  - выбор зоны открывает 3 фасона из `CASTLE_FASONS[zoneId]` и палитру из `CASTLE_PALETTES`;
  - тап по фасону или цвету сразу вызывает `CastleState.setFason()` / `CastleState.setColor()`, затем `CastleState.saveToStorage()`.
- Применение к рендеру идёт через `CastleState.getSnapshot()`; рендер не хранит свой дубль состояния.
- UI: DOM-кнопка в правом верхнем углу только в замке; панель — нижний лист/боковая панель поверх canvas.

## 2. Рендер и ключи кэшей

- `InteriorRenderer` импортирует `CastleState` и читает декор только в ветках `interior.castle`.
- Стены: `_drawCastleWalls()` / `_drawCastleWallStatic()` используют цвета/параметры из `CastleState.getZone('walls')` и `getZone('ceiling')`.
- Пол: `_drawCastleFloor()` добавляет в ключ фасон и цвет `floor`.
- Окна: `_getCastleWindowCache()` / `_drawCastleWindowStatic()` добавляют в ключ фасон и цвет `windows`.
- Освещение и настенный декор: либо динамические слои поверх кэша, либо их параметры входят в ключ статического кэша.
- Ключи:
  - `_castleStaticCache`: добавить подпись декора стен/потолка/света/декора, например `|decor:<wallFason>|<wallColor>|<ceilingFason>|<ceilingColor>`.
  - `_castleFloorCache`: добавить `|fason:<floorFason>|color:<floorColor>`.
  - `_castleWinCache`: добавить `|fason:<windowsFason>|color:<windowsColor>`.
- Кэшируется: статичная стена/свод, пол с ковром, статичная часть окна. Динамика: факелы, оконное небо, люстра, wash, искры, пони.
- При смене декора: либо новые ключи создают новый кэш, либо добавить `invalidateCastleDecorCache()` и очищать три Map. Остальные кэши не трогать.

## 3. Изоляция

- Все чтения CastleState и визуальные изменения только при `interior.castle === true`.
- Домики и дворец (`fluttershy`, `barn`, `sugarcube`, `library`, `boutique`, `cloudominium`, `canterlot_palace`) идут по своим веткам в `renderRoom()` и не читают CastleState.
- Геометрия не меняется: `CASTLE_CEIL_Y = -300`, `CASTLE_FLOOR_Y = 590`, `minZoom = 1.0`, позиции дверей/платформ остаются прежними.
- Декор влияет только на цвета/фасоны/статичные слои, не на коллайдеры и спавны.
- Пони остаётся читаемой на любом стиле: контрастные цвета, проверка на светлой и тёмной пони.

## 4. UX для ребёнка 4,5 лет

- Крупные карточки: минимум 88×88 px, большие иконки/превью, короткие названия.
- Минимум текста: короткие названия зон/фасонов, цвета — круглые свотчи.
- Звук и анимация при выборе: `sound.playSelect()` / `sound.playTap()`, лёгкий pop/sparkle.
- Кнопка «Готово!» закрывает панель.
- Кнопка «Как в начале» вызывает `CastleState.resetToDefault()`, сохранение и инвалидацию кэшей.
- Доступность:
  - DOM-кнопки и карточки с `aria-label`;
  - тап-цели не меньше 44×44 px;
  - Esc закрывает панель;
  - фокус остаётся в панели, пока она открыта;
  - canvas-контуры только визуальная подсказка, основная навигация — DOM.

## 5. Связка с CastleState

- Источник истины: `CastleState` из `src/systems/CastleState.js`.
- Методы: `getZone`, `setFason`, `setColor`, `applyPreset`, `resetToDefault`, `getSnapshot`, `loadFromStorage`, `saveToStorage`.
- Сохранение: после каждого изменения вызывать `saveToStorage()`; ключ `pony_castle_decor_v1`, версия 1.
- Загрузка: `main.js` уже вызывает `CastleState.loadFromStorage()` при старте; при входе в замок состояние уже в памяти.
- Битый/старый сейв: `loadFromStorage()` делает `resetToDefault()` + `saveToStorage()` при неверной версии, отсутствии зон, невалидном JSON или невалидных фасонах. UI показывает состояние по умолчанию.
- Повторный вход в замок не сбрасывает декор.

## 6. Этапы

- 2b-1: только стены.
  - Free: DOM-кнопка «Отделка», панель зон, wire-up CastleState, cache key для стен.
  - Powerful: canvas hit-testing зон, инвалидация кэшей, точная интеграция в `_drawCastleWalls`.
- 2b-2: остальные зоны (пол, потолок, окна, свет, настенный декор).
  - Free: расширение панели и вызовов CastleState.
  - Powerful: обновление `_drawCastleFloor`, `_getCastleWindowCache`, динамических слоёв.
- 2b-3: пресеты.
  - Free: карточки пресетов, `applyPreset`, сохранение.
  - Powerful: предпросмотр/анимация применения.
- Откат: коммиты по этапам; при проблеме откатить один этап; старый рендер оставить как fallback.

## 7. Что не трогать

- Улицу, 7 домиков, дворец, салют, мини-игры, минификатор, `build.mjs`, горячие пути рендера.
- Общие константы зума и геометрии замка.
- Существующие кэши кроме трёх castle-кэшей.
- `CastleTextures.js` и его варианты, кроме чтения текущих функций.

## 8. Проверки после реализации

- `node --check` по изменённым файлам;
- `node build.mjs` — размер и число модулей;
- `node scripts/check-globals.mjs` — 0 дублей;
- `node scripts/check-emoji.mjs` — 13 без изменений;
- ручная проверка: вход в замок, смена цвета стен, переключение комнат, перезагрузка страницы, сброс, проверка домиков и дворца.
