# План ветра-базы (этап 2 погодной серии) — Powerful

Статус: реализовано (`481dbcd`): ветер-база и реакции пони и мира на ветер. Принято после теста в игре. Фактическое состояние — раздел «8. Реализовано» внизу.
Исходный контекст: `docs/WEATHER_SEASONS_PLAN.md` (раздел «Ветер»), `docs/WEATHER_SPEC.md`, `docs/WIND_LEAVES_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/CACHES.md`.
База: этап 1 погоды закоммичен (`9c352d3`): `clear/cloudy/rain/snow`, меню 8 строк, пул осадков, плотные тучи при дожде, звук дождя.
После реализации — коммит только после «ок» пользователя после теста в игре. Откат к последнему рабочему коммиту лучше полуфабриката.

## 0. Сверка по коду (без правок)

### 0.1. Что заложено по ветру в документах
- `WEATHER_SEASONS_PLAN.md`, раздел «Ветер»: сила (слабая/средняя/сильная), направление (влево/вправо/вверх), влияние на траву (синус/фаза/амплитуда), кроны/ветки, гриву/хвосты, частицы, облака, звук; при сильном — срыв листьев; без ветра — медленное падение.
- `WIND_LEAVES_SPEC.md`: ветер — единый параметр мира, дефолт «слабый, вправо» (визуально как сейчас); плавный переход 0.6–1.0 с; строка «Ветер» в меню, меню не закрывается; листья — отдельный этап (здесь не нужны). Наш дефолт — «нет ветра» (0), чтобы мир на старте был как сейчас; листья/сдувание — позже.
- `WEATHER_SPEC.md`: наклон дождя по ветру (±10–25°), снежинки по ветру, звук ветра/дождя после жеста, ветер × осадки.
- `WEATHER_STAGE2_PLAN.md` (теперь этап 3): поля пони под ветер только заложить, логика — позже.

### 0.2. Куда встраивать ветер-базу (факты кода)
- `src/config/weather.js`: `WEATHER_KEYS`, `WEATHER_LABELS`, `WEATHER_CHIPS`, `WEATHER_DIM`, `WEATHER_LIMITS`, `weatherForSeason`, `nextWeatherInCycle`, `adjustWeatherForSeason`. Рядом — новый `src/config/wind.js`.
- `src/render/WorldRenderer.js`:
  - объект `snd`/`this.sound`, состояние `weather`, `weatherAmt`, `_precipAmt`, `_rainAmt`, `_weatherDim`; `setWeather/getWeather/getWeatherDim/getWeatherAmt/getWorldPalette`;
  - пул `_wxPool` (до 120), `_wxActive`, `_wxType`, `_wxRect`; `_initWeatherParticles`, `_resetWxParticle`, `_updateWeather(dt, viewport, camera)`, `renderWeather(ctx, viewport, camera)` (порядок: после `particles.render`, до передней травы и HUD; вызов из `main.js.onRender`);
  - небо: `_skyGradKey` (в ключе `skyTop`, 3 цвета палитры, `this.weather`, `_weatherDim`), `_drawHighClouds`, `_drawDistantCloudBanks`, `SWIRL_CLOUDS` + `_drawSwirlCloud`, `_drawRainClouds` (тёмный слой при дожде, `_rainAmt`), `_drawCelestial` c `celVis`; облака не кэшируются, кэш палитры `_wxPal`/`_wxPalKey`.
  - передняя трава: `renderForegroundGrass(ctx, elapsed, viewLeft, viewRight, bottomY)` — `sway` через `Math.sin(elapsed * 1.75 + x * 0.03) * 3.6` и `Math.sin(elapsed * 2.9 + x * 0.011) * 1.3`, режется `reducedMotion()`; уже применяется к двум рядам травинок (прямой кандидат на ветер).
- `src/systems/ParticleSystem.js`: пул `particles` (max 280), `update(dt)` с гравитацией и `kind === 'leaf'/'bubble'/'balloon'` (покачивание), `render(ctx)`; погодные частицы в него НЕ входят (отдельный `_wxPool`). Ветер-база его не трогает; при желании позже — листья.
- `src/systems/AmbientSystem.js`: `update(dt, elapsed, ponies, particles, nightFactor, ...)` — бабочки (`butterflies`) и дым; вызов в `main.js.onUpdate` после камеры; `renderForeground` в `onRender`. Ветер-база — опционально лёгкий дрейф бабочек/дыма; на 2a–2d можно не трогать.
- `src/audio/SoundEngine.js`: `unlock()` (по жесту), `_ready()`, `noiseBuffer` (0.25 с шум, зацикливается через `loop = true`), `_tone`/`_noise`, `playWeather(kind)` + `_applyWeather()` (только дождь: цикл шума, `_weatherWanted`, `_weatherGain/_weatherFilter/_weatherSrc`, затухание и стоп через `_weatherStopTimer`), `playTap/playFirework/playMagic` — не трогать.
- Меню «Действия»: `main.js` — `actionsState` (строка ~150: `menuOpen, rainbow, butterflies, season, holidayOn, holidaySeed, weather`), `handleActionsMenu(menuAction)` (~1389), `onHitUI` (~1458), `onUpdate`/`onRender` (~1759–1900), синхронизация `actionsState.weather = worldRenderer.getWeather()` в `onRender`, экспорт `__PONY_GAME__` (~1971, `actions: actionsState`). `UIRenderer.js`: `rowCount = 8` (~234), `rowH = Math.max(42, Math.min(60, Math.floor((availH - 28 - (rowCount - 1) * 8) / rowCount)))`, `_drawActionsMenu` (~669, массив `rows` из 8 строк, карточка `cardH = pad * 2 + rows.length * rowH + (rows.length - 1) * gap`, хит-тест `btn {action:'menu', menuAction: row.id}` через `unshift`), `_drawMenuIcon(ctx, x, y, kind, timeMode, season, weather)` (~774, canvas-иконки, для `weather` — солнце/облако/дождь/снежинка). В `onHitUI` пункт меню обрабатывается по `btn.menuAction`, меню после действия не закрывается.
- Порядок отрисовки в `main.js.onRender`: фон → мир/декор/пони → пузыри → `particles.render` → `worldRenderer.renderWeather` → `ambient.renderForeground` → `worldRenderer.renderForegroundGrass` → HUD.

### 0.3. Что переиспользуется, что создавать, риски
- Переиспользуется: схема `weather` (конфиг + состояние в `WorldRenderer` + синхронизация в `actionsState`), строка меню с чипом и canvas-иконкой, `noiseBuffer`/`_ready()` для звука, `_wxPool`/`_updateWeather`/`renderWeather` для частиц, `SWIRL_CLOUDS`/`_drawRainClouds`/`_drawHighClouds`/`_drawDistantCloudBanks` для облаков, `renderForegroundGrass` для травы, `onUpdate/onRender` для обновления.
- Создавать: `src/config/wind.js`; состояние ветра и плавные `windAmt/windDirSm` в `WorldRenderer`; `setWind/getWind/getWindStrength/getWindDir/getWindVector`; строка «Ветер» + иконка в `UIRenderer` (+ отдельная кнопка направления, если решим); обработчик `wind`/`windDir` в `main.js`; `SoundEngine.playWind(strength)` + `_applyWind()`; поправки в `_updateWeather`/`renderWeather`, в отрисовке облаков и травы.
- Риски: меню 8 → 9 строк на 390×780 (высота карточки, отступы); облака/небо не должны кэшироваться без ветра или ветер не должен влиять на кэш-ключ (ветер читается при отрисовке, не в кэше палитры/градиента); не сломать костюмы/праздник/декор (не трогаем `PonyRenderer`, `HolidayDecor`, `_applyCostume`); частицы без аллокаций в кадре, лимиты пула; FPS при сильном ветре и вдвое больших облаках/траве; стабильность при смене суток/сезона/погоды (плавные переходы, сброс не нужен); звук до жеста не запускать; `check-globals` (новые имена `WIND_*`/`wind*` уникальны).

## 1. Состояние

- `actionsState.windStrength = 0` (0..3: нет / слабый / средний / сильный), `actionsState.windDir = 1` (-1 влево, 1 вправо). Дефолт: сила 0 — мир визуально как сейчас.
- Источник правды — `WorldRenderer` (как с погодой): `windStrength` (цель 0..3), `windDir` (цель -1/1), сглаженные `windAmt` (0..1 амплитуда для визуала, переход ~0.6–1.0 с) и `windDirSm` (-1..1, плавный разворот). `setWind(strength, dir)` принимает значения для отладки через `__PONY_GAME__` (клампы 0..3 и -1/1), `setWindStrength`, `setWindDir`, `getWind()`, `getWindVector()` → `{ strength, dir, amt, dirSm }`. В `onRender` синхронизировать `actionsState.windStrength/windDir = worldRenderer.getWindStrength()/getWindDir()` (как `weather`).
- UI-цикл силы: `nextWindStrengthInCycle(0→1→2→3→0)`; направление меняется отдельно (`toggleWindDir`).
- Серия: ветер не привязан к сезону; авто-коррекцию при дожде/снеге на этапе 2a–2d НЕ делаем (ветер независим от погоды, связки — этап 2d/6–7). При смене сезона ветер не меняется. Сохранение в `localStorage` — позже (этап 9).
- Ветер не меняет `holidayOn`, костюмы, декор; праздник/костюмы/декор не зависят от ветра. Ветер работает при любой погоде (clear/cloudy/rain/snow) и любом времени суток.

## 2. UI

- В меню «Действия» строка «Ветер» между «Погода» и «Праздник». Порядок 9 строк: Салют, Радуга, Время суток, Сезон, Погода, Ветер, Праздник, Пузыри, Бабочки.
- Строка: иконка ветра (canvas: завиток/линии с наклоном, без эмодзи), подпись «Ветер», чип силы: «Нет» / «Слабый» / «Средний» / «Сильный» (цвета чипа в `WIND_CHIPS`, стиль как у `WEATHER_CHIPS`). Справа от чипа — маленькая кнопка направления (стрелка влево/вправо, canvas), активна при силе > 0; при силе 0 чип «Нет», кнопка приглушена.
- Клик по строке: цикл силы нет → слабый → средний → сильный → нет, `sound.playTap(...)`; клик по кнопке направления: влево ↔ вправо, `sound.playTap(...)`. Меню не закрывается (как «Погода»/«Сезон»). Хит-тест: отдельная кнопка `btn { action:'menu', menuAction:'windDir' }` добавляется раньше строки (через `unshift` порядка), чтобы перехватывать клик в своей зоне; основная строка — `menuAction:'wind'`.
- 9 строк на 390×780: `rowCount = 9`; подстроить `rowH` и `gap` (например, `gap = 6`, `rowH = clamp(40..54)`, формула от `availH`), проверить, что `cardY + cardH` меньше нижней границы HUD и не перекрывает нижние кнопки; при нехватке — уменьшить `rowH`/`gap`/`pad`, но не текст и иконки (крупно для 4,5 лет). Проверить открытие/закрытие, клик мимо, меню в follow/free-зуме.

## 3. Влияние (только база)

- Дождь (`_updateWeather`/`renderWeather`): при ветре добавить горизонтальную скорость `windDirSm * windAmt * K` (K растёт со strength: слабый ~60, средний ~140, сильный ~230 px/с) и наклон капель: `angle = baseSlant + windDirSm * windAmt * tiltK` (сильный — почти горизонтально, но не более ~60–70° от вертикали, без перегруза). При сильном — чуть выше скорость падения. Учитывать при респавне (x-границы), пул/лимит 90 не менять, без аллокаций в кадре; при 0 — как сейчас.
- Снег (`_updateWeather`/`renderWeather`): добавить горизонтальную составляющую `windDirSm * windAmt * Ksnow` (слабый ~30, средний ~70, сильный ~120 px/с), покачивание синусом сохранить (амплитуда/фаза чуть меняются от ветра); при сильном — лёгкое вытягивание/быстрее; лимит 60 не менять; при 0 — как сейчас.
- Облака/тучи: скорость дрейфа и лёгкий наклон/сдвиг по ветру в `renderBackground` — в циклах `SWIRL_CLOUDS`, `_drawRainClouds`, `_drawHighClouds`, `_drawDistantCloudBanks` (добавить `windDirSm * windAmt * speedK * elapsed` в смещение; можно лёгкий горизонтальный сдвиг/наклон через `ctx` transform только для облачных вызовов). Не кэшировать облака; кэш неба/палитры от ветра не зависит (ветер не в `_skyGradKey`/`_wxPalKey`). При `reducedMotion()` облака по-прежнему стоят.
- Передняя трава (`renderForegroundGrass`): добавить к `sway` постоянную составляющую `windDirSm * windAmt * lean` (например, 1.5/3.5/5.5 px для слабый/средний/сильный) и чуть поднять частоту/амплитуду волны; при `reducedMotion()` — без колыхания. Стоимость — те же квадратичные кривые, без роста числа травинок; если замер FPS покажет просадку — отложить траву на потом и отметить в отчёте.
- Звук ветра (`SoundEngine`): `playWind(strength)` — тихий зацикленный шум через `noiseBuffer` (lowpass/bandpass, «воздушный»), только после жеста (`_ready()`), плавный вход/затухание (`setTargetAtTime`, ~0.6–1.0 с); громкость/тон от силы (слабый — тише/ниже, сильный — громче/шире, но не громче дождя и не резко). При 0 — затухает и останавливается (как у дождя, без остаточного цикла). Не трогать музыку, `playFirework`, `playMagic`, `playWeather`; дождь и ветер могут звучать вместе (ветер тихий, отдельный узел/цепочка). Вызов при смене ветра из `handleActionsMenu` и из `setWind` при отладке (или в `onRender` при изменении состояния — лучше по событию).
- Порядок отрисовки не меняется: ветер влияет только на существующие слои, частицы остаются под передней травой и HUD.

## 4. Что НЕ делаем сейчас

- Реакции пони (мокнет/мёрзнет/греется/злится/грустит/дрожит), эмоции-облачка, гривы/хвосты пони, крылья.
- Зонтики, плащи, укрытия, поиск укрытий.
- Листья/листва/сдувание крон, лепестки, пыльца, листопад; срыв листьев.
- Метель, гроза/молнии/гром, торнадо.
- Следы погоды (лужи, сугробы, капли на окнах, крыши, мокрая трава/блики).
- Авто-погода/авто-ветер по сезону, сохранение в `localStorage`, ветер в интерьерах.
- Изменения в `PonyRenderer`, `HolidayDecor`, `InteriorRenderer`, мини-играх, одевалке.

Порядок этапов серии: 2 ветер-база → 3 реакции/облачка → 4 зонтики/укрытия → 5 следы погоды → 6 гроза → 7 метель → 8 добрый торнадо → 9 авто-погода/сохранение.

## 5. Этапы 2a–2d

- **2a — состояние + UI.** `src/config/wind.js` (`WIND_STRENGTHS`, `WIND_LABELS`, `WIND_CHIPS`, `WIND_LIMITS`, `nextWindStrengthInCycle`, `windVector`, `WIND_DIRS`); `WorldRenderer.setWind/getWind/getWindStrength/getWindDir/getWindVector`, сглаженные `windAmt`, `windDirSm` в `update(dt)`; `actionsState.windStrength/windDir`; строка «Ветер» в `_drawActionsMenu` + иконка + кнопка направления, `rowCount = 9`, подстройка высоты под 390×780; обработчики `wind`/`windDir` в `handleActionsMenu`, `sound.playTap`; меню не закрывается. Без визуального влияния и без звука ветра (кроме `playTap`).
- **2b — частицы.** Дождь и снег по ветру в `_updateWeather`/`renderWeather` (горизонтальная скорость, наклон, границы респавна, ночь/редьюс-моушн); при 0 — как сейчас. Без изменений пула/лимитов.
- **2c — облака/трава + звук.** Дрейф/наклон облаков и слой туч от ветра, `renderForegroundGrass` по ветру (если безопасно), `SoundEngine.playWind(strength)` + `_applyWind()` (после жеста, затухание при 0, стоп цикла); интеграция с `unlock()`.
- **2d — связки и полировка.** Сутки (ночь/утро/вечер — визуально ветер не ломает), все сезоны, погода clear/cloudy/rain/snow × ветер 0..3 × dir ±, праздник/костюмы/декор, меню 9 строк (влезает, не закрывается), `__PONY_GAME__` (setWind/actions), FPS и лимиты, консоль; при необходимости — правки отступов меню/скоростей.

## 6. Проверки

- `node --check` по изменённым файлам; `node build.mjs` (размер/модули); `node scripts/check-globals.mjs` — 0 дублей; `node scripts/check-emoji.mjs` — 13 (только `DressUpCatalog.js`, как и раньше).
- Тест resolve/draw по реальным данным до подключения (урок H2), если что-то подключаем (например, `windVector`/иконки/строки меню): без падений на моках.
- Браузер (390×780): день/ночь; все сезоны; погода clear/cloudy/rain/snow × ветер 0..3 × dir ±; меню 9 строк (все видны, влезают, не закрывается после кликов «Ветер»/«Погода»/«Сезон», клик мимо закрывает); праздник вкл/выкл; костюмы зимние/хэллоуинские/весна-лето не сломаны; декор/замок/домики не сломаны; авто-салют при непогоде не запускается; звук ветра только после жеста, при 0 затухает и останавливается, дождь/салют/магия не ломаются; при ветре 0 визуал как в 9c352d3; FPS ~60; консоль чистая.
- review-core по диффу.

## 7. Риски и откат

- Меню 9 строк на 390×780: подстроить `rowH`/`gap`/`pad`; проверить, что нижняя кнопка/хит-зона направления не перекрывает соседние строки и HUD.
- Кэш неба/палитры: ветер не должен попадать в `_skyGradKey`/`_wxPalKey` (он не меняет цвета); облака не кэшируются. Если какой-то слой начнёт кэшироваться с ветром — ключ/сброс или отказ от кэша.
- Производительность: частицы — существующий пул без аллокаций; облака/трава — только добавка к существующим циклам; замер FPS в браузере; при просадке — уменьшить амплитуды/частоты или отложить траву.
- Стабильность: плавные `windAmt`/`windDirSm` (без рывков при 0↔3 и смене направления), `reducedMotion()`, отсутствие `Math.random` в рендере (ветер детерминирован по состоянию), сброс не требуется.
- Не сломать костюмы/праздник/погоду/меню/рендер/интерфейс: не трогать `PonyRenderer`, `HolidayDecor`, `_applyCostume`, `InteriorRenderer`, мини-игры; звук — отдельный узел, музыку/`playFirework`/`playMagic`/`playWeather` не ломать.
- Откат: правки ветра-базы — одним коммитом (или по подшагам 2a–2d); при поломке — `git revert` этого коммита; база — `9c352d3` (погода, этап 1). Не оставлять полуфабрикат.

## 8. Реализовано (`481dbcd`)

Коммит `481dbcd`: «feat(wind-reactions): ветер-база + реакции пони и мира». Бандл 2760.7 КБ, 58 модулей.

### Ветер-база
- Меню «Действия»: 9 строк (Салют, Радуга, Время суток, Сезон, Погода, Ветер, Праздник, Пузыри, Бабочки). Строка «Ветер»: цикл силы 0→1→2→3→0 (Нет/Слабый/Средний/Сильный), отдельная кнопка направления (−1/1), иконка canvas, меню не закрывается. `UIRenderer.js`, `main.js`.
- `src/config/wind.js`: `WIND_STRENGTHS`, `WIND_LABELS`, `WIND_CHIPS`, `WIND_LIMITS`, `nextWindStrengthInCycle`, `toggleWindDir`, `windVector`. Лимиты: `treeLean 0.17`, `crownWave 0.05`, `flagLean 0.55`, `flagShift 7`, `grassWindLean 15`, `grassWindAmp 1.9`, `leafCount 16`, `leafMinStrength 2`, `leafSpeed 95`, `leafFall 16`; усилены `swirlDrift 4.5`, `highDrift 13`, `bankDrift 10`, `rainDrift 6`.
- `WorldRenderer`: состояние ветра (цель 0..3 и dir ±1), сглаженные `windAmt`/`windDirSm` в `_updateWind`, `setWind/getWind/getWindStrength/getWindDir/getWindVector`, синхронизация `actionsState.windStrength/windDir`; ветер не входит в ключи кэша неба/палитры, облака и деревья не кэшируются.
- Осадки — по видимой области с wrap: дождь 170, снег 120 (было 90/60 на весь мир); горизонтальная скорость и наклон капель/снежинок по ветру; при 0 — как раньше.
- Звук ветра: `SoundEngine.playWind(strength)` + `_applyWind()` — тихий зацикленный шум через `noiseBuffer`, только после жеста, плавный вход/затухание, при 0 цикл останавливается. Дождь/салют/магия не тронуты.
- Трава переднего плана (`renderForegroundGrass`) и облака/тучи дрейфуют и наклоняются по ветру; при `reducedMotion()` — без колыхания.

### Реакции пони (`src/config/reactions.js`, `src/systems/ReactionSystem.js`, `Pony.js`, `BubbleRenderer.js`)
- Скорость: NPC против ветра ×0.70 (наземные) / ×0.75 (в полёте), по ветру ×1.30; играбельная против ×0.83, по ×1.18; ветер 0–1 без множителя; боком без замедления.
- Визуал: наклон против ветра 0.24 (наземные) / 0.28 (в полёте), «упор» с толчками; грива/хвост назад (лимиты −0.68..0.8 / −0.5..0.5); крылья чаще (`flapAgainst 0.48`, `flapWith −0.20`) и шире; по ветру легче и плавнее.
- Дрожь: 11.5 Гц, 0.60 при сильном ветре, 0.75 при снеге (амплитуда 1.7 px, голова 1.1 px), применяется после сглаживания позы в `Pony._updatePose`.
- Пар изо рта при снеге: до 3 облачков, чаще при сильном ветре и снеге (`breathEvery 1.05`, `breathEveryCold 0.72`).
- Капли при дожде: 4 капли на теле/гриве, сдуваются ветром, мокрый блик; рисуются в `ReactionSystem.render` в мировых координатах (только улица), вызов в `main.js` после облачков.
- Облачка-реакции: тайминг 4–8 с (дождь 4–6 с), показ 2.7 с, до 6 в кадре, подняты на 22 px и сдвинуты к центру, не перекрывают лицо/гриву/шляпу.
- Грелка на солнце (`closed_soft`, покачивание) — из этапа реакций, сохранена.

### Реакции мира (`src/render/WindWorld.js`, `WorldRenderer.js`, `PonyvilleArchitecture.js`, `PonyvilleLandmarks.js`, `HolidayDecor.js`)
- Новый `WindWorld.js`: `windScene`, `setWindScene`, `getWindScene`, `windTreeBend`, `windCrownWave`, `windFlagAngle`, `windFlagSway`, `windGrassLean`; аналитически, без аллокаций и `Math.random`; при `reducedMotion()` — 0.
- Деревья: `_drawForestTree`, `_drawSakuraTree`, `_drawAppleTree`, `_drawFlowerBush`, `_drawGoldenOakLibrary`, `drawPvPineTree`, `drawPvGnarledTree` — наклон вокруг основания/кроны по ветру (0 — как было, 1 — легко, 2 — заметно, 3 — сильно с волной).
- Листья/лепестки: `_drawWindLeaves` — 16 частиц, позиции аналитические от `elapsed`/`windAmt`/`windDirSm`, палитры по сезону `WIND_LEAF_PALETTE`, только при силе ≥2 и не зимой (зимой снег).
- Трава: `_drawSwayingGrass` + `renderForegroundGrass`.
- Флажки/гирлянды/мачты: `drawBunting`, `drawValentineHeartGarland`, `drawSpringFlagMast`, `drawAutumnPumpkinGarland`, `drawSummerFlagGarland`, `drawSummerFlagMast` — колышутся; `HolidayDecor` не сломан.
- Облака: усилены (`swirlDrift`, `highDrift`, `bankDrift`).
- Зона осадков сохранена; сортировка глубины не тронута.

### Проверки
- `node --check` 11 файлов OK; `node build.mjs` → 2760.7 КБ, 58 модулей; `check-globals` 0 дублей; `check-emoji` 13 (только `DressUpCatalog.js`).
- Node-тесты: реакции 3840 кейсов + 16 зоны осадков + 3840 отрисовок пони + 1920 капель/пара + 54 облачка — 0 падений; WindWorld 32 кейса (4 сезона × ветер 0..3 × dir ±) — 0 падений, при ветре 0 базовая отрисовка не изменилась.
- Браузер 390×780: множители и наклон, дрожь, облачка, дождь 170 / снег 120, наклон деревьев вправо/влево, листья, зимний праздник на месте, авто-салют не запускается, консоль без ошибок; FPS 59–60.4 (без праздника), зимний праздник 44–48 (было и до правок, не от ветра).
- review-core: P0/P1 нет.

### Что отложено
- Зонтики и укрытия (следующий этап 4).
- Следы погоды (лужи, сугробы, капли на окнах, крыши), грозa/молнии/гром, метель, торнадо, авто-ветер/погода и сохранение.
- Летние флажки-мачты и крупный план капель/пара вживую отдельно не смотрели (проверены в node-тестах и в общем браузерном прогоне).

## Связанные документы

- `docs/WEATHER_SEASONS_PLAN.md` — погода/сезоны/ветер/меню/реакции.
- `docs/WEATHER_SPEC.md` — спека погоды и порядок этапов.
- `docs/WEATHER_STAGE1_PLAN.md` — этап 1 погоды (реализован, `9c352d3`).
- `docs/WEATHER_STAGE2_PLAN.md` — реакции пони и эмоции-облачка (теперь этап 3 серии).
- `docs/WIND_LEAVES_SPEC.md` — ветер и листья (листья — позже).
- `docs/ARCHITECTURE.md`, `docs/CACHES.md` — интеграция и кэши.
