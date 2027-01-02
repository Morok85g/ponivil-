# Индекс документации — Понивилль

Пути относительно корня репозитория. Только документация; код не меняется без отдельной команды.

## Как читать
1. GAME_VISION.md (идея/цели) → INDEX.md → профильный план → ARCHITECTURE.md и CACHES.md (факты кода). Регламент работы — CHAT_MEMORY.md; эталоны вида и приёмка — ART_RULES.md и ART_ACCEPTANCE.md.
2. Каждый план — только план; код не меняется без отдельной команды.
3. Новые модули — в IIFE; аудиты и проверки перед коммитом — README.md (разделы «Сборка и область видимости модулей», «Скрипты-аудиты», «Проверка перед коммитом»).

## Мастер-план / видение
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/GAME_VISION.md | мастер-список целей и хотелок | мастер-план | INDEX, планы |
| pony-meadow/docs/QUALITY_REFERENCES.md | ориентиры качества (мини-игры, модели) | справочник | GAME_VISION |
| pony-meadow/docs/CHAT_MEMORY.md | как ведётся проект (роли, процесс, цикл Powerful/Free, правила, память) | регламент | GAME_VISION, INDEX |

## Планы фич
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/CASTLE_DECOR_PLAN.md | Этап 2 замка: смена отделки по зонам | план | ARCHITECTURE, CACHES, BACKLOG |
| pony-meadow/docs/BEACH_SEA_PLAN.md | локация пляж и море | план | ARCHITECTURE, CACHES, BACKLOG |
| pony-meadow/docs/MUD_PUDDLE_PLAN.md | грязевая лужа + водопад + озерцо | план | ARCHITECTURE, CACHES, BACKLOG |
| pony-meadow/docs/WEATHER_SEASONS_PLAN.md | погода/сезоны/ветер/меню действий | план (сезоны частично реализованы) | WEATHER_ACTIONS_ROADMAP, TREES_GRASS_SEASONS, CACHES |
| pony-meadow/docs/WEATHER_ACTIONS_ROADMAP.md | меню действий/погода/сезоны/ветер — дорожная карта | план | WEATHER_SEASONS_PLAN |
| pony-meadow/docs/WEATHER_STAGE1_PLAN.md | этап 1 погоды (база): данные/состояние, визуал, переключатель, связи, подшаги 1a–1e, проверки, риски | реализовано (`9c352d3`) | WEATHER_SEASONS_PLAN, WEATHER_SPEC, WEATHER_ACTIONS_ROADMAP |
| pony-meadow/docs/WEATHER_WIND_PLAN.md | этап 2 серии — ветер-база и реакции пони/мира на ветер: сверка, состояние 0..3/направление, меню 9 строк, влияние на частицы/облака/траву/деревья/флажки/звук, подшаги 2a–2d, проверки, риски/откат; фактическое состояние — раздел «8. Реализовано» | реализовано (`481dbcd`) | WEATHER_SEASONS_PLAN, WEATHER_SPEC, WIND_LEAVES_SPEC, WEATHER_STAGE1_PLAN |
| pony-meadow/docs/WEATHER_STAGE2_PLAN.md | этап 3 серии: реакции пони (мокнет/мёрзнет/греется/скучает), эмоции-облачка, зонтики/укрытия (подшаги 2a–2e) | реакции на ветер/погоду реализованы (`481dbcd`); зонтики/укрытия — этап 4 | WEATHER_WIND_PLAN, WEATHER_STAGE1_PLAN, WEATHER_SEASONS_PLAN, WEATHER_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/WEATHER_STAGE4_PLAN.md | этап 4 серии: зонтики и укрытия для пони (атрибут над пони, вырывание при сильном ветре, укрытия под навесами/деревьями/входами, слои/глубина, 4a–4d) | реализовано (`ec0f848`) | WEATHER_WIND_PLAN, WEATHER_STAGE2_PLAN, WEATHER_SEASONS_PLAN, WEATHER_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/PINKIE_DONUTS_PLAN.md | пончики в пекарне Пинки (6-й десерт `donut`, кольцо, 7 глазурей, 8 посыпок, 14 топперов) | реализовано (`0fcbe00`) | BACKLOG, CHAT_MEMORY, PINKIE_DONUTS_PLAN |
| pony-meadow/docs/WEATHER_STAGE5_PLAN.md | этап 5 серии: следы погоды (лужи, сугробики, снег на крышах, капли на окнах, 5a–5d) | план (Free-подготовка) | WEATHER_WIND_PLAN, WEATHER_STAGE4_PLAN, WEATHER_SEASONS_PLAN, WEATHER_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/TREES_GRASS_SEASONS.md | деревья/трава/сезоны/ветер — концепция и план | план (частично) | WEATHER_SEASONS_PLAN |
| pony-meadow/docs/FIREWORKS_ROADMAP.md | салюты: типы, пул, UI, комбинации | план | GAME_VISION, CACHES |
| pony-meadow/docs/FIREWORKS_TYPES_PLAN.md | типы салютов и панель выбора (сфера, кольцо, сердце, звезда, ива, пальма, крест, радуга, мерцание, хвост лошади, листопад, вихрь, фонтан) | план (Free-подготовка) | FIREWORKS_ROADMAP, GAME_VISION, CACHES |
| pony-meadow/docs/RAINBOW_VAMPIRE_WINGS_PLAN.md | перекраска родных крыльев Rainbow в вампирские (только Rainbow, без изменения анимации) | план (Free-подготовка) | HALLOWEEN_COSTUMES_SPEC, COSTUMES_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/CASTLE_DECOR_2B_1_PLAN.md | замок 2b-1: отделка стен (подсветка → карточки → цвет, CastleState, кэш) | план (Free-подготовка) | CASTLE_DECOR_PLAN, CASTLE_DECOR_2B_PLAN, ARCHITECTURE, CACHES |
| pony-meadow/docs/UNIFORM_ICONS_PLAN.md | SVG-иконки профессий вместо эмодзи (10 иконок, duGetIconSvg, CSS, доступность) | план (Free-подготовка) | BACKLOG, REFACTOR_PLAN |
| pony-meadow/docs/MINIGAME_ISKRA_COLORS_PLAN.md | мини-игра Искорки «мастерская красок» (этап 0: палитра, RYB-смешивание, кисти, холст) | план (Free-подготовка) | GAME_VISION, MINIGAME_ISKRA_COLORS |
| pony-meadow/docs/PERFORMANCE_HOTSPOTS_PLAN.md | оптимизация горячих путей рендера (кэш-лимиты, частицы, бабочки, O(n²), праздничный декор) | план (Free-подготовка) | ARCHITECTURE, CACHES, REFACTOR_PLAN |
| pony-meadow/docs/SPECIAL_CHARACTERS_PLAN.md | Спайк и Дискорд: сверка, несоответствия, единый реестр/категория, включение в общие системы реакций/ветра/погоды/глубины | план (Free-сверка) | ARCHITECTURE, BACKLOG, CHAT_MEMORY, PonyRenderer, ReactionSystem |
| pony-meadow/docs/SNOWMAN_PLAN.md | снеговик зимой + мини-игра «нарядить» | план | WEATHER_SEASONS_PLAN, GAME_VISION |
| pony-meadow/docs/HOLIDAYS_PLAN.md | праздники по сезонам | план | WEATHER_SEASONS_PLAN, GAME_VISION |
| pony-meadow/docs/GRAPHICS_UPGRADE_PLAN.md | глобальная переработка графики мира | план | ART_RULES, QUALITY_REFERENCES, GAME_VISION |
| pony-meadow/docs/MINIGAME_ISKRA_COLORS.md | мини-игра Искорки «мастерская красок» | план | GAME_VISION |

## Карты / факты
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/ARCHITECTURE.md | локации, геометрия, переходы, чек-лист | карта | CACHES, README |
| pony-meadow/docs/CACHES.md | карта offscreen/логических кэшей | карта | ARCHITECTURE |

## Эталоны и спеки
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/ART_RULES.md | свод эталонов вида рендер-элементов | эталон | TREES_SPEC |
| pony-meadow/docs/TREES_SPEC.md | детальная спека лиственных деревьев | спека | ART_RULES, TREES_GRASS_SEASONS |
| pony-meadow/docs/PINES_SPEC.md | спека хвойных (ёлок) | спека | ART_RULES, TREES_GRASS_SEASONS |
| pony-meadow/docs/ROOF_SNOW_SPEC.md | спека снега на крышах | спека | ART_RULES, ARCHITECTURE |
| pony-meadow/docs/CASTLE_TREE_HOUSE_SPEC.md | спека домика Искорки (дерево-дом) | спека | ART_RULES, CASTLE_DECOR_PLAN |
| pony-meadow/docs/CASTLE_DECOR_2B_SPEC.md | детальная спека 2b-1 замка (зона «стены»: подсветка, панель, фасон, цвет, кэш, сохранение) | спека | CASTLE_DECOR_PLAN, CASTLE_DECOR_2B_PLAN, ART_RULES, ART_ACCEPTANCE |
| pony-meadow/docs/CASTLE_DECOR_2B2_SPEC.md | детальная спека 2b-2 замка (зона «пол»: подсветка, панель, фасон, цвет, кэш, сохранение, перспектива/ковёр) | спека | CASTLE_DECOR_PLAN, CASTLE_DECOR_2B_PLAN, ART_RULES, ART_ACCEPTANCE |
| pony-meadow/docs/ART_ACCEPTANCE.md | чек-лист приёмки визуала (сезоны, ветер, погода, праздники, глубина) | эталон | ART_RULES, TREES_SPEC, PINES_SPEC, ROOF_SNOW_SPEC, WIND_LEAVES_SPEC, WEATHER_SPEC, HOLIDAYS_SPEC |
| pony-meadow/docs/WIND_LEAVES_SPEC.md | спека ветра и падающих/летящих листьев | спека | WEATHER_SEASONS_PLAN, ARCHITECTURE |
| pony-meadow/docs/WEATHER_SPEC.md | спека погоды (ясно/пасмурно/осадки) | спека | WEATHER_SEASONS_PLAN, WIND_LEAVES_SPEC, ARCHITECTURE |
| pony-meadow/docs/HOLIDAYS_SPEC.md | спека праздников по сезонам и сортировки глубины (пони ↔ декор/платформы) | спека | HOLIDAYS_PLAN, ART_ACCEPTANCE, ARCHITECTURE |
| pony-meadow/docs/COSTUMES_SPEC.md | зимние праздничные костюмы пони (общие NPC + 8 играбельных) | спека (C4 в мире) | HALLOWEEN_COSTUMES_SPEC, HOLIDAYS_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/COSTUMES_SPRING_SUMMER_SPEC.md | костюмы весны и лета (общие NPC + 8 играбельных) | спека (подготовка) | COSTUMES_SPEC, HALLOWEEN_COSTUMES_SPEC, HOLIDAYS_SPEC, SPRING_SUMMER_VARIETY_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/COSTUME_PICKER_PLAN.md | ручной выбор костюма в игре (H3) | план | COSTUMES_SPEC, COSTUMES_SPRING_SUMMER_SPEC, HALLOWEEN_COSTUMES_SPEC, ART_ACCEPTANCE |
| pony-meadow/docs/AUTUMN_VARIETY_SPEC.md | спека осени — разнообразие и индивидуальность (Хэллоуин) | спека | HOLIDAYS_SPEC, ART_ACCEPTANCE, ARCHITECTURE |
| pony-meadow/docs/SPRING_SUMMER_VARIETY_SPEC.md | спека весны и лета — разнообразие и индивидуальность (Валентин, День города) | спека | HOLIDAYS_SPEC, AUTUMN_VARIETY_SPEC, ART_ACCEPTANCE, ARCHITECTURE |
| pony-meadow/docs/HALLOWEEN_COSTUMES_SPEC.md | спека костюмов Хэллоуина (8 образов: общие NPC + по 2 варианта играбельным; art-preview → мир) | спека (H1 — витрина, H2 — мир, c7456f8) | COSTUMES_SPEC, HOLIDAYS_SPEC, AUTUMN_VARIETY_SPEC, ART_ACCEPTANCE |

## Бэклог и техдолг
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/BACKLOG.md | будущие фичи и техдолг аудитов | бэклог | CASTLE_DECOR_PLAN, планы локаций |

## Аудиты / скрипты
| Документ/скрипт | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/README.md | запуск, сборка, IIFE, аудиты, проверка перед коммитом | аудит | ARCHITECTURE |
| pony-meadow/scripts/check-globals.mjs | дубли верхнеуровневых имён в IIFE | аудит | README |
| pony-meadow/scripts/check-emoji.mjs | Unicode-эмодзи в src/ | аудит | README |
| pony-meadow/scripts/find-geometry-literals.mjs | магические числа геометрии | аудит | README |
| pony-meadow/scripts/check-todos.mjs | TODO/FIXME/console./закомментированный код | аудит | README |
| pony-meadow/scripts/find-dead-exports.mjs | неиспользуемые экспорты (кандидаты) | аудит | README |
| pony-meadow/scripts/minify-bundle.mjs | минификация выходного бандла (JS/CSS), флаг MINIFY=0 | сборка | README |
| pony-meadow/scripts/run-audits.mjs | общая сводка аудитов | аудит | README |
| pony-meadow/scripts/pw/*.mjs | Playwright-проверки (замок, FPS, зум, шаги 2a/2b) | аудит | README |
| pony-meadow/art-preview.html | витрина визуала: объекты в ряд, сезоны, время суток, зум/панорама — дев-инструмент приёмки (исходник, ES-модуль) | инструмент | ART_ACCEPTANCE, ART_RULES |
| pony-meadow/scripts/build-art-preview.mjs | сборка art-preview-offline.html из art-preview.html | сборка | art-preview.html, README |
| pony-meadow/art-preview-offline.html | собранная витрина для телефона (один файл, без сервера) | инструмент | art-preview.html, ART_ACCEPTANCE |
## Рефакторинг
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/REFACTOR_PLAN.md | распил god-модулей по этапам | план | BACKLOG, ARCHITECTURE |

## Замок
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/CASTLE_DECOR_PLAN.md | план Этапа 2 замка (отделка) | план (2a реализовано, 2b–2e план) | CASTLE_DECOR_2B_PLAN, BACKLOG |
| pony-meadow/docs/CASTLE_DECOR_2B_PLAN.md | механика «зона → карточки → цвет» | план | CASTLE_DECOR_PLAN, CACHES |

## Одевалка
| Документ | Что это | Статус | Связанные |
|---|---|---|---|
| pony-meadow/docs/UNIFORM_ICONS_PLAN.md | SVG-иконки профессий вместо эмодзи | план | BACKLOG, REFACTOR_PLAN |
