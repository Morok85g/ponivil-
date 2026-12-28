# Понивилль — Полянка Дружбы (Бета 5.11)

2D-игра в стиле *My Little Pony: Friendship is Magic* (G4) для ребёнка 4,5 лет. Интерфейс без обязательного чтения: кнопки, вывески и подсказки сделаны иконками. Работает в горизонтальной и вертикальной ориентациях, без интернета, в одном автономном HTML-файле или как модульный проект для обёртки в Android WebView APK.

## Быстрый старт

- **Офлайн-сборка:** откройте `pony-meadow-offline.html` в браузере (Chrome, Safari, Android WebView).
- **Из исходников:** в папке `pony-meadow/` запустите `python3 -m http.server 8080` и откройте `http://localhost:8080`.
- **Превью-сервер из корня workspace:** `node serve.mjs` (порт 3000).
- **Пересборка бандла:** `node build.mjs`.
- **Откат минификации:** `MINIFY=0 node build.mjs`.
- **Помощник минификации:** `scripts/minify-bundle.mjs`.

Текущий бандл: `2308.5 KB`, `49` модулей. Без минификации: `2623.6 KB`.

## Структура проекта

- `src/` — исходники по модулям: рендер, системы, конфиги, мини-игры.
- `docs/` — архитектура, кэши, бэклог, планы этапов.
- `scripts/` — аудиты и проверки (`check-globals.mjs`, `check-emoji.mjs`, `run-audits.mjs` и др.).
- `scripts/pw/` — 6 Playwright-скриптов для визуальной проверки (замок, FPS, зум, шаги 2a/2b). Требуют Chromium; в этой VM браузер не стартует из-за отсутствия `libglib-2.0.so.0`.
- `assets/` — текстуры и оригиналы фонов (`scene_originals/`).
- `pony-meadow-offline.html` — автономная офлайн-сборка.
- `build.mjs` — сборщик модулей в один HTML.

## Проверки перед коммитом

- `node --check` по изменённым `.js`.
- `node build.mjs` — размер и число модулей.
- `node scripts/check-globals.mjs` — `0` дублей. Код выхода `1` означает стоп.
- `node scripts/check-emoji.mjs` — ожидаемо `13` вхождений, все в `src/minigames/DressUpCatalog.js`; текстовые эмодзи из `FluttershyBeautyGame.js` убраны.
- `node scripts/run-audits.mjs` — общая сводка аудитов.
- Открыть `pony-meadow-offline.html` в браузере: нет синего экрана, стартовый экран, домик и замок открываются, консоль без ошибок игры.
- `git status` — только ожидаемые файлы. Коммит делается после «ок».

Аудиты только читают код, в сборку не входят. Находки — карта для правок, а не автоматическое удаление.

## Скрипты-аудиты

| Скрипт | Что проверяет | Запуск | Ограничения |
|---|---|---|---|
| `check-globals.mjs` | дубли верхнеуровневых имён в общей IIFE-области | `node scripts/check-globals.mjs` | без зависимостей |
| `check-emoji.mjs` | Unicode-эмодзи в `src/` | `node scripts/check-emoji.mjs` | без зависимостей |
| `find-geometry-literals.mjs` | магические числа геометрии комнат | `node scripts/find-geometry-literals.mjs` | много ложных срабатываний |
| `check-todos.mjs` | TODO/FIXME/HACK/XXX/WIP, `console.*`, закомментированный код | `node scripts/check-todos.mjs` | эвристика |
| `find-dead-exports.mjs` | экспорты без использования | `node scripts/find-dead-exports.mjs` | возможны динамические обращения |
| `run-audits.mjs` | общая сводка аудитов | `node scripts/run-audits.mjs` | без зависимостей |

## Сборка и область видимости модулей

- `build.mjs` склеивает все модули в одну IIFE-область; `import`/`export` вырезаются.
- Все верхнеуровневые объявления попадают в общую область. Дубль имени (`rnd`, `W`, `H`, `hash`, `hex`, `clamp`, `lerp` и т.п.) ломает загрузку всего бандла. Реальный случай: `HouseFloor` vs `ApplejackBuilderArt`.
- Правило: каждый новый модуль оборачивать в IIFE, как `src/render/HouseFloor.js`, и экспортировать только нужные функции; либо использовать уникальные имена.
- Перед коммитом: `node build.mjs` и проверка бандла в браузере. Синий экран обычно означает коллизию имён или синтаксическую ошибку.
- Аудит дублей: `node scripts/check-globals.mjs`.

## Правила проекта

- Новые модули — в IIFE; `check-globals` перед коммитом.
- `InteriorRenderer` общий для 7 домиков, дворца и замка. Изоляция по `interior.castle` и `interior.id`.
- Ключ кэша должен включать вариант, цвет, ночь, размер и зум.
- Визуал проверяется в браузере.
- Коммит — после «ок».
- Визуальные шаги выполняются на Powerful.

## Документация

Начните с `docs/INDEX.md` (точка входа). Регламент работы — `docs/CHAT_MEMORY.md`. Эталоны вида и приёмка — `docs/ART_RULES.md` и `docs/ART_ACCEPTANCE.md`.

Основные документы:

- `docs/ARCHITECTURE.md` — локации, геометрия, переходы, чек-лист.
- `docs/CACHES.md` — карта offscreen/логических кэшей.
- `docs/BACKLOG.md` — хотелки, техдолг.
- `docs/REFACTOR_PLAN.md` — распил god-модулей.
- `docs/CASTLE_DECOR_PLAN.md`, `docs/CASTLE_DECOR_2B_PLAN.md` — замок (Этап 2).
- `docs/UNIFORM_ICONS_PLAN.md` — иконки профессий (SVG вместо эмодзи).
- `docs/WEATHER_SEASONS_PLAN.md`, `docs/WIND_LEAVES_SPEC.md`, `docs/WEATHER_SPEC.md` — погода/сезоны/ветер.

## Что осталось на Powerful

- Этап 2b-1 замка: подсветка зон, карточки, цвет стен.
- SVG-иконки профессий вместо эмодзи.
- Распил god-модулей по `docs/REFACTOR_PLAN.md`.
- Горячие пути рендера.
- Мини-игра Искорки.
- Погода и сезоны, лужа, море, салюты.
