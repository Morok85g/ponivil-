# Cache Map (offscreen / logical caches)

Source of truth: code in `pony-meadow/src/`. Read-only audit; no refactoring suggested.

| # | Cache | File (decl.) | Type | Key | Limit / reset | Used by | Risks / notes |
|---|-------|--------------|------|-----|---------------|---------|---------------|
| 1 | `_castleWinCache` (Map) | `render/InteriorRenderer.js` ctor (line ~77) | offscreen canvas (window static) | `${room.id}|${wx}|${nb}|${ps}`; nb = Math.round(night*20) (0..20); ps = pixel scale 1/1.5/2 | 16 entries; on overflow delete oldest (FIFO) | `_getCastleWindowCache` → `_drawCastleWalls` path | burst eviction (clears one); key omits room size |
| 2 | `_castleStaticCache` (Map) | same (line ~78) | offscreen canvas (walls + vault) | `${room.id}|b${bucket}|z${ps}|y${y0}`; bucket = night 0..3 (nightBucket) | 8; evict first key (FIFO, not LRU) | `_drawCastleWalls` | FIFO, not LRU |
| 3 | `_castleFloorCache` (Map) | same (line ~79) | offscreen canvas (floor + carpet) | `${room.id}|b${bucket}|z${ps}|${sizeKey}|h${H}|f${floorVariant}`; sizeKey = css W×H; H height; floorVariant = getCastleFloorVariantId() | 6; evict first key | `_drawCastleFloor` | many sizeKeys → more entries; FIFO eviction |
| 4 | `_houseFloorCache` (Map) | same (line ~80) | offscreen canvas (interior floor perspective) | `${interior.id}|b${bucket}|z${ps}|${sizeKey}|h${H}` | 6; evict first key | `_drawHouseFloor` | same as above |
| 5 | `_sootCanvases` (WeakMap) | `render/PonyRenderer.js` ctor (line ~63) | offscreen canvas 280×220 (soot silhouette) | pony object | none (GC with pony) | `_drawSootCached` | grows with live ponies only; fine |
| 6 | `_mountainBackdropCache` (single) | `render/WorldRenderer.js` (line ~1194/1355) | offscreen canvas 3200×560 (mountains/Canterlot) | `mb|${bucket}|3200x560`; bucket 0..3 (getPhaseBucket) | one entry; overwritten on key change | `_getMountainBackdropCache` | bucket coarse (4 steps); no smooth transition rebuild |
| 7 | `_castleCache` (single) | `render/WorldRenderer.js` (line ~1370/1383) | offscreen canvas 400×320 (Canterlot castle detail) | `castle|${bucket}|400x320`; bucket 0..3 (getPhaseBucket) | one entry; overwritten | `_drawCanterlotCastleDetail` callers | same coarse bucket |
| 8 | `_groundTiles` (Map) | `render/WorldRenderer.js` (line ~206/2366) | offscreen canvas ground tile | `${modeIdx}|${season}`; modeIdx 0..3 (время суток), season 0..3 (весна/лето/осень/зима) | none; built lazily per key (≤ 16) | `_getGroundTileCanvas` | never invalidated at runtime (by design); сезонный ключ |
| 9 | `_cityTiles[4][3]` (array) | same | offscreen canvas city tile | modeIdx × variant | none; built once | `_getCityTileCanvas` | never invalidated |
| 10 | `_groundPatterns` (Map) | same (line ~209/2584) | CanvasPattern for ground details | `${modeIdx}|${season}` + ctx | overwritten per key; stores `{ctx, pattern}` | `_getGroundPattern` | keyed by ctx; stale if context changes; сезонный ключ |
| 11 | `poniesByLocation` (Map) + versions | `src/main.js` (line ~269) | array of ponies per location | pony.location; version counter (ponyLocVersion/ponyLocCacheVersion) | rebuilt on `invalidatePonyLocations()` | `getVisiblePonies` | version bump must be called on location change |
| 12 | `thumbCache` (Map) | `minigames/DressUpGame.js` (line ~58) | data URL thumbnails | `hair:${id}:${hairColor}` or `${cat}:${id}` | soft: if size>1600 delete `hair:*` keys | `_getThumb` | unbounded otherwise; hairColor changes add entries |
| 13 | `_hexCache` (Map) | `render/colorUtils.js` (line ~5) | RGB array per hex | hex string (any color input) | 256 entries; on overflow delete oldest (FIFO) | `hexToRgb`/`parseColor` callers | capped; grows up to 256 distinct inputs |
| 14 | `propPulse` (Map) | `render/InteriorRenderer.js` ctor | animation state (not a render cache) | prop id | decayed in `update(dt)` | `pulseProp` | not a cache; listed for completeness |
| 15 | `DU_SCENE_IMAGE_OBJECTS` (Map) | `minigames/DressUpRenderer.js` (~33) | Image objects for dress-up backgrounds | scene id | none; built on demand | `duGetSceneImage` | grows with distinct scene ids |
| 16 | `npcProfilePaths` (Map) | `render/NPCSilhouetteRenderer.js` (~6) | Path2D for NPC silhouettes | descriptor object | none; built on demand | render functions | grows with distinct descriptors |
| 17 | `spikeFireFrames` (array[10]) | `render/NPCSilhouetteRenderer.js` | offscreen canvas per animation frame | frame index | lazy bake, one per turn | `bakeSpikeFireFrame` | 10 canvases max |
| 18 | `_platformBuckets` (WeakMap) | `systems/AISystem.js` ctor | split platforms into low/cloud arrays | platforms array | none (GC with platforms) | `AISystem.update` | logical cache, not render |

Variant sources (not caches, but relevant): `CastleTextures.js` keeps `wallImages`, `floorImages`, `carpetImages` arrays built once at module load from `CASTLE_*_VARIANTS`; variant index (`wallVariantIndex` etc.) selects the active one. These are not invalidated at runtime except via `set*Variant`.

Risk summary: most offscreen caches use FIFO eviction (`delete(first)`) rather than LRU; `_hexCache` capped at 256; `thumbCache` soft-capped (hair keys cleared above 1600, hard cap 1024); `_groundPatterns` keyed by ctx can go stale if context changes; ground tile/pattern caches keyed by `${modeIdx}|${season}` (seasonal, no invalidation at runtime by design). Verify before changing.
## Проверка после правок веса/сборки
Ключи и лимиты кэшей не менялись. Карта выше остаётся актуальной; правки пола/ковра замка и минификация бандла не затронули кэши.

## Добавлено в эпоху погоды/ветра/реакций/покрытий/пончиков (аудит)

| # | Cache / pool | File | Type | Key | Limit / reset | Used by | Risks / notes |
|---|--------------|------|------|-----|---------------|---------|---------------|
| 19 | `_wxPool` (пул осадков) | `render/WorldRenderer.js` | массив частиц дождя/снега | погода (rain/snow) × видимая область | дождь 170, снег 120, лимит 200; wrap по видимой области; сброс при смене погоды | `_updateWeather`, рендер осадков | рост только до лимита; ветер добавляет горизонтальную составляющую (не новый пул) |
| 20 | `_windDrift` (дрейф облаков) | `render/WorldRenderer.js` | число (накопленные секунды полного ветра) | ветер (сила/направление) | сглаженная амплитуда, без лимита (число) | рендер облаков | не кэш картинки; сброс при смене ветра/сцены |
| 21 | `_skyGradKey` / `_wxPalKey` (ключ неба/палитры) | `render/WorldRenderer.js` | строковый ключ (не кэш-объект) | погода + сутки + зум | пересборка градиента при смене ключа | `getPalette`, `renderBackground` | ключ должен включать погоду/сутки/зум; не включать ветер, если визуал неба от ветра не зависит |
| 22 | кэши реакций/облачков | `systems/ReactionSystem.js`, `render/BubbleRenderer.js` | пулы пузырей/облачков | пони × реакция | лимит 6–8 пузырей одновременно; FIFO/лимит | `ReactionSystem.update/render` | не должны расти без лимита; сброс при смене локации/сцены |
| 23 | `WeatherCoverSystem` (зонтики/укрытия + вырванные зонтики) | `systems/WeatherCoverSystem.js`, `render/WeatherCoverRenderer.js` | состояние + пул вырванных зонтиков | пони × погода × ветер | лимит 6–8 зонтиков; вырванные удаляются по времени | `WeatherCoverSystem.update`, рендер | не пересобирать каждый кадр; проверить, что ветер 3 вырывает зонтики и они удаляются |
| 24 | `dessertCanvas` / `bgCanvas` / миниатюры | `minigames/PinkieBakeryGame.js` | offscreen canvas (десерт ×2, фон) | десерт/фон + состояние + seed | пересборка по `dessertDirty`/`bgDirty`; миниатюры по требованию | рендер пекарни, включая пончик (`donut`) | ключ должен включать состояние десерта/seed; пончик добавил новые размеры (344×190) — проверить, что кэш инвалидируется при смене десерта |
| 25 | `_fw` (салют) | `render/WorldRenderer.js` | состояние + пулы (queue/rockets/particles/smoke/flashes) | праздник × погода × время суток | частицы 800/500/25/24 (или текущие); авто-салют только при `holidayOn && weather === 'clear'` | `launchFirework`, `_updateFireworks` | при непогоде авто не запускается; ручной запуск работает всегда; проверить, что пулы не растут без лимита |
| 26 | `_castle*Cache` (стены/пол/окна) | `render/InteriorRenderer.js` | offscreen canvas | room.id + night bucket + ps + size + вариант | 8/6/16; FIFO | `_drawCastleWalls`, `_drawCastleFloor`, `_drawCastleWindows` | ключ должен включать фасон/цвет отделки (2b-1) после реализации; иначе кэш устареет |

Потенциальные проблемы (проверить на Powerful, не чинить сейчас):
- `_skyGradKey`/`_wxPalKey` могут не включать ветер/погоду, если визуал неба зависит от них — проверить.
- Кэши реакций/облачков и WeatherCover могут расти без лимита, если лимит не применяется при сбросе сцены.
- `dessertCanvas` должен инвалидироваться при смене десерта/seed/глазури/посыпки/топперов; пончик добавил новые размеры — проверить.
- Кэши замка должны включать фасон/цвет после 2b-1; иначе устаревший кадр.
