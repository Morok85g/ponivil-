# План: SVG-иконки профессий вместо эмодзи (UNIFORM_ICONS)

Статус: план, параметры утверждены (Free-заход). Код не реализован. Реализация — на Powerful, только после «ок» пользователя. База: `DressUpCatalog.js` (13 эмодзи профессий), `DressUpGame.js`, бандл 2760.7 КБ, 58 модулей.

## 1. Цель

Заменить Unicode-эмодзи профессий в одевалке на собственные SVG-иконки (canvas/SVG), чтобы `check-emoji` стал 0 и визуал был единым. Правило проекта: никаких системных/Unicode-эмодзи в UI.

## 2. Иконки (10 шт.)

1. stethoscope — врач
2. police_cap — полицейский
3. fire_truck — пожарный
4. chef_hat — повар
5. hard_hat — строитель
6. rocket — космонавт
7. book — учитель
8. sprout — садовник
9. palette — художник
10. plane — пилот

Форма: плоские/мультяшные, 32–44 px, цвета палитры игры (яркие, контрастные). Без текста.

## 3. Реализация

- Встраивание через существующий `duGetIconSvg` в `src/minigames/DressUpRenderer.js`; отдельный IIFE-модуль не плодить, раз он уже есть — вернуть SVG-строку по id.
- `DressUpGame.js`: `span` с эмодзи → SVG/`innerHTML`.
- CSS: фиксированные `width`/`height`, `inline-flex`, выравнивание.
- Замена `emoji` на `icon` в `DU_UNIFORMS` (или добавление поля `icon`).
- Доступность: `aria-hidden` для иконок, подпись текстом (label).

## 4. Этапы

- **U1** — 2–3 иконки (прототип), проверка визуала и узкого экрана.
- **U2** — остальные иконки.
- **U3** — полировка: CSS, доступность, проверки.

## 5. Что НЕ делаем

- Не менять логику одевалки/костюмов.
- Не добавлять PNG/base64.
- Не ломать меню/глубину/погоду/ветер.

## 6. Проверки

- `node --check`, `node build.mjs`, `check-globals` 0, `check-emoji` → 0 (без новых эмодзи).
- Визуал карточек, узкий экран 390×780, доступность.
- review-core по диффу.

## 7. Риски и откат

- Сломать разметку карточек.
- Откат: к последнему рабочему коммиту.

## Сверка перед Powerful-запуском

### Занятые ключи в `duGetIconSvg`

Функция `duGetIconSvg` находится в `src/minigames/DressUpRenderer.js`, строка 3829, возвращает `<svg viewBox="0 0 24 24" aria-hidden="true">…</svg>`; ключи хранятся в объекте `m`.

Занятые ключи (25): `back`, `dice`, `sparkle`, `bg`, `reset`, `remove`, `photo`, `shrink`, `eye`, `eyeoff`, `body`, `hair`, `dress`, `top`, `outerwear`, `uniforms`, `bottom`, `shoes`, `mittens`, `hat`, `bag`, `necklace`, `earrings`, `jewelry`, `accessory`.

Предложенные 10 ключей новых иконок: `stethoscope`, `police_cap`, `fire_truck`, `chef_hat`, `hard_hat`, `rocket`, `book`, `sprout`, `palette`, `plane`. Ни один из них не совпадает с занятыми ключами (проверено по списку выше).

### Рендер карточки профессии

- Файл: `src/minigames/DressUpGame.js`, строки 588–597, ветка `if (cat === 'uniforms')`.
- Строка 594: `const emoji = document.createElement('span'); emoji.className = 'du-uniform-emoji'; emoji.textContent = preset.emoji;` — здесь эмодзи надо заменить на SVG.
- CSS: `styles/main.css`, строка 455: `.du-uniform-emoji { position:relative; font-size:clamp(31px,5vw,50px); line-height:1.05; }` — заменить на фиксированные `width`/`height` (36–44 px) и `display:inline-flex` (например, класс `.du-uniform-icon`).

### DU_UNIFORMS

- Файл: `src/minigames/DressUpCatalog.js`, строки 1720–1731. Записей ровно 10: `medic`, `police`, `firefighter`, `chef`, `builder`, `astronaut`, `teacher`, `gardener`, `artist`, `pilot`.
- Поле `emoji` присутствует во всех 10 записях (строки 1721–1730).
- В `src/` ровно 13 кодпоинтов эмодзи, все в `DressUpCatalog.js` (строки 1721–1730): U+1FA7A (стр. 1721), U+1F46E (1722), U+1F692 (1723), U+1F469+U+200D+U+1F373 (1724), U+1F477 (1725), U+1F680 (1726), U+1F4DA (1727), U+1F331 (1728), U+1F3A8 (1729), U+2708+U+FE0F (1730). Других эмодзи в `src/` нет (проверено `scripts/check-emoji.mjs`: 13 вхождений, все в `DressUpCatalog.js`).
- После замены `emoji` на `icon` и удаления эмодзи `check-emoji` должен стать 0.

### Чек-лист после реализации

- `node --check` по изменённым файлам.
- `node build.mjs` — зафиксировать размер и число модулей.
- `node scripts/check-globals.mjs` — 0 дублей.
- `node scripts/check-emoji.mjs` — 0.
- Браузер 390×780: все 10 карточек профессий с иконками, выбор и применение, вёрстка не разъезжается, SVG с `aria-hidden`, другие вкладки/одевалка/мини-игры/костюмы/погода/меню/замок не сломаны, консоль без исключений.
- Тест resolve/draw по реальным данным: все 10 профессий × карточки/состояния (выбор, превью, применено) — 0 падений; `duGetIconSvg` возвращает валидный SVG для всех 10 имён и не ломает существующие иконки.

### Риски и откат

- Риск сломать разметку карточек или импорт `DU_UNIFORMS`. При любой поломке — откат к `b371c45` (`git checkout -- ...`), пересборка бандла, не оставлять полуфабрикат.

## Утверждено (ответы, закрыто)

1. Встраивание через существующий `duGetIconSvg` в `src/minigames/DressUpRenderer.js` (не плодить отдельный модуль). Закрыто.
2. Стиль — плоские/мультяшные, палитра игры. Закрыто.
3. Размер — 32–44 px. Закрыто.
