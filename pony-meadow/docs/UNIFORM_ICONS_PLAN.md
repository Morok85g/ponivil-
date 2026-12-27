# План: SVG-иконки профессий вместо эмодзи

## Проблема
В src/minigames/DressUpCatalog.js (DU_UNIFORMS, строки ~1721-1730) 10 записей профессий с полем emoji, всего 13 кодпоинтов (составной 👩‍🍳 — 3 кодпоинта). Рендер в DressUpGame.js ~590: span.du-uniform-emoji с textContent = preset.emoji, font-size clamp(31px,5vw,50px). Эмодзи зависят от шрифта ОС, вид и размер плавают. Это нарушает правило «без Unicode-эмодзи в UI» (check-emoji показывает 13 вхождений).

## Решение (на Powerful)
Использовать существующий механизм duGetIconSvg(name) в DressUpRenderer.js (~3829): добавить 10 новых SVG-ключей и вызывать их из DressUpGame.js вместо span.textContent. Альтернатива — отдельный модуль UniformIcons.js (IIFE), но предпочтительнее duGetIconSvg: компактнее, без нового модуля и риска дублей имён.

## Таблица замен
| Профессия | Сейчас | Имя иконки | Мотив и цвет |
|---|---|---|---|
| medic | 🩺 U+1FA7A | stethoscope | стетоскоп, серый + синий #46a9d8 |
| police | 👮 U+1F46E | police_cap | синяя фуражка #3656a5, белая кокарда |
| firefighter | 🚒 U+1F692 | fire_truck | красная машинка/каска #e25a35, жёлтый акцент |
| chef | 👩‍🍳 U+1F469 U+200D U+1F373 | chef_hat | белый колпак #d65d78 |
| builder | 👷 U+1F477 | hard_hat | жёлтая каска #e7a72f |
| astronaut | 🚀 U+1F680 | rocket | бело-фиолетовая ракета #60459a, оранжевое пламя |
| teacher | 📚 U+1F4DA | book | открытая книга #9a72c5 |
| gardener | 🌱 U+1F331 | sprout | зелёный росток #55a76c |
| artist | 🎨 U+1F3A8 | palette | палитра с цветными пятнами #d3659b |
| pilot | ✈️ U+2708 U+FE0F | plane | синий самолёт #477ca8, белое крыло |

## Встраивание
1) DressUpRenderer.js: добавить 10 SVG-путей в duGetIconSvg (проверить, что имена не пересекаются с существующими ключами).
2) DressUpGame.js ~590: вместо span.textContent = preset.emoji — вставлять SVG (innerHTML = duGetIconSvg(name) или готовый элемент), пометить aria-hidden="true" (у карточки уже есть aria-label).
3) CSS: заменить font-size clamp у du-uniform-emoji на фиксированные width/height (36-44 px) и display:inline-flex; проверить узкие экраны 390x780.
4) В DU_UNIFORMS заменить поле emoji на icon (имя) или убрать emoji.

## Доступность и вёрстка
- Карточка уже имеет aria-label; SVG — aria-hidden="true".
- Крупные тап-цели, карточки не разъезжаются на 390x780.
- Стиль: плоские/мультяшные SVG, 32-44 px, в палитре игры, без мелкой детализации.

## Проверки после реализации
- node --check по изменённым файлам.
- node build.mjs (размер и число модулей).
- node scripts/check-globals.mjs (0 дублей — важно, если появится новый модуль).
- node scripts/check-emoji.mjs: должно стать 0 вхождений (сейчас 13).
- Визуально в браузере: одевалка, вкладка профессий, все 10 карточек, узкий экран, скринридер не читает SVG.
- Откат при проблеме — к коммиту до изменений.

## Этапы
- Powerful: всё целиком (SVG + рендер + CSS + проверка визуала). На Free не делать: без браузера не проверить карточки и доступность, а эмодзи в коде — это правило, а не баг, который горит.
