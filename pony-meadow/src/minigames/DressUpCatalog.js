/**
 * Каталог мини-игры «Ателье Рарити» — одевалка куколки (Beta 5.5)!
 * 35 цветовых коллекций (Mane 6 + Принцессы + любимые второстепенные героини MLP +
 * радужные, зимние, галактические и Gacha-палитры!), 8 фонов, 24 оттенка кожи,
 * 18 цветов глаз, 38 цветов волос, 45 уникальных причёсок (вкл. каноничные причёски
 * конкретных пони с цветной точкой-подсказкой!) и более 650 разнообразных вещей!
 * Все вещи лежат в своих обычных категориях (без раздела готовых комплектов).
 */

export const DU_SETS = Object.freeze({
  // Радужные и Радуга Дэш
  rainbow:    { color: '#ff4f7b', light: '#7de8ff', accent: '#ffe047', rainbow: true },
  dash_sky:   { color: '#38bdf8', light: '#bae6fd', accent: '#ff4f7b', rainbow: 'sky' },
  pastel_rb:  { color: '#ff9ee2', light: '#c4f4ff', accent: '#fff08a', rainbow: 'pastel' },
  // Mane 6
  twilight:   { color: '#7d4cdb', light: '#d6b8ff', accent: '#ff3fa4' },
  pinkie:     { color: '#ff5ca8', light: '#ffc7e2', accent: '#5cd6ff' },
  flutter:    { color: '#ffe066', light: '#fff6b8', accent: '#ff9ec9' },
  rarity:     { color: '#9b5de5', light: '#f4f0ff', accent: '#48cae4' },
  applejack:  { color: '#f58229', light: '#ffd4a3', accent: '#e63946' },
  // Принцессы и королевская семья
  celestia:   { color: '#f4c430', light: '#fff5fb', accent: '#72efdd', rainbow: 'celestia' },
  luna:       { color: '#2b2d7a', light: '#7b8cde', accent: '#64dfdf' },
  cadance:    { color: '#ff7eb6', light: '#ffe3f1', accent: '#ffd166' },
  flurry:     { color: '#f9a8d4', light: '#c4b5fd', accent: '#67e8f9', rainbow: 'pastel' },
  shining:    { color: '#1d4ed8', light: '#e0e7ff', accent: '#fbbf24' },
  // Главные второстепенные персонажи MLP
  sunset:     { color: '#ff5d22', light: '#ffcf56', accent: '#e6223a' },
  trixie:     { color: '#4c46b6', light: '#7dd3fc', accent: '#fde047' },
  starlight:  { color: '#a855f7', light: '#f3e8ff', accent: '#2dd4bf' },
  vinyl:      { color: '#0284c7', light: '#67e8f9', accent: '#a21caf' },
  derpy:      { color: '#94a3b8', light: '#fef08a', accent: '#38bdf8' },
  sweetie:    { color: '#f4a8d4', light: '#f3e8ff', accent: '#ffffff' },
  scootaloo:  { color: '#c026d3', light: '#fb923c', accent: '#fde047' },
  applebloom: { color: '#ef4444', light: '#fef08a', accent: '#ffffff' },
  lyra:       { color: '#2ec49c', light: '#b8f7e4', accent: '#facc15' },
  chrysalis:  { color: '#0f766e', light: '#2dd4bf', accent: '#1e293b' },
  octavia:    { color: '#334155', light: '#f1f5f9', accent: '#f43f8e' },
  // Богатые цветовые Gacha-палитры и классика
  sapphire:   { color: '#2563eb', light: '#93c5fd', accent: '#ffffff' },
  berry:      { color: '#e11d48', light: '#fda4af', accent: '#ffffff' },
  denim:      { color: '#3b71c4', light: '#a8cdfa', accent: '#ff5c77' },
  snow:       { color: '#7dd3fc', light: '#f0f9ff', accent: '#ffffff' },
  galaxy:     { color: '#4c1d95', light: '#e879f9', accent: '#22d3ee', rainbow: 'galaxy' },
  peach:      { color: '#fb7185', light: '#fed7aa', accent: '#fef08a' },
  emerald:    { color: '#10b981', light: '#a7f3d0', accent: '#fde047' },
  lavender:   { color: '#c4b5fd', light: '#f5f3ff', accent: '#f9a8d4' },
  gothpink:   { color: '#18181b', light: '#ff4d9e', accent: '#ffffff' },
  choco:      { color: '#78350f', light: '#fde68a', accent: '#f9a8d4' },
  lemon:      { color: '#facc15', light: '#fef9c3', accent: '#4ade80' },
  halloween:  { color: '#6b21a8', light: '#fdba74', accent: '#84cc16' },
});

export const DU_BACKGROUNDS = Object.freeze([
  { id: 'boutique', top: '#f7ebff', mid: '#e9d2fa', bot: '#d4a8f2', curtain: '#be75eb', floor: '#f7d2e8', floorEdge: '#f0c243' },
  { id: 'rainbow',  top: '#7dd3fc', mid: '#bae6fd', bot: '#fef08a', curtain: '#60a5fa', floor: '#ffffff', floorEdge: '#ff6ba8' },
  { id: 'pink',     top: '#fff0f7', mid: '#ffd1e8', bot: '#ffadd6', curtain: '#ff73b3', floor: '#ffe8f3', floorEdge: '#ffd24c' },
  { id: 'cherry',   top: '#ffe4f2', mid: '#fbcfe8', bot: '#fef3c7', curtain: '#f472b6', floor: '#bbf7d0', floorEdge: '#f9a8d4' },
  { id: 'garden',   top: '#bae6fd', mid: '#ecfeff', bot: '#bbf7d0', curtain: '#6ee7b7', floor: '#86efac', floorEdge: '#ffffff' },
  { id: 'winter',   top: '#1e3a8a', mid: '#60a5fa', bot: '#e0f2fe', curtain: '#93c5fd', floor: '#f0f9ff', floorEdge: '#7dd3fc' },
  { id: 'night',    top: '#141742', mid: '#282a6e', bot: '#4c3d94', curtain: '#1d184d', floor: '#382f73', floorEdge: '#ffe066' },
  { id: 'castle',   top: '#ede9fe', mid: '#fbcfe8', bot: '#fde68a', curtain: '#c084fc', floor: '#fdf2f8', floorEdge: '#f59e0b' },
  { id: 'haunted', top:'#100b25', mid:'#39204f', bot:'#8a4b6e', curtain:'#4b1d67', floor:'#251238', floorEdge:'#fb923c' },
  { id: 'pumpkin', top:'#311044', mid:'#7c2d12', bot:'#f97316', curtain:'#7e22ce', floor:'#422006', floorEdge:'#facc15' },
  { id: 'moonlit', top:'#080f2e', mid:'#1e3a5f', bot:'#5b4b8a', curtain:'#312e81', floor:'#172554', floorEdge:'#a3e635' },
  { id: 'spooky_forest', top:'#111827', mid:'#14532d', bot:'#581c87', curtain:'#166534', floor:'#1f2937', floorEdge:'#84cc16' },
  { id:'city',top:'#90d7ff',mid:'#ffcfaa',bot:'#f5a9b8',curtain:'#6852a3',floor:'#77648e',floorEdge:'#ffe066' },
  { id:'beach',top:'#62d6ff',mid:'#b8f2ff',bot:'#ffe1a6',curtain:'#13a8c7',floor:'#f6d38c',floorEdge:'#fff4c2' },
  { id:'park',top:'#9ce8ff',mid:'#c9f5c9',bot:'#72c778',curtain:'#2c8b57',floor:'#83d47a',floorEdge:'#fff08a' },
  { id:'mountain',top:'#82d9ff',mid:'#d9f2ff',bot:'#9ab7dc',curtain:'#526b93',floor:'#9aabc4',floorEdge:'#e9f7ff' },
  { id:'underwater',top:'#063d79',mid:'#087c9e',bot:'#21b6ba',curtain:'#075985',floor:'#0b7185',floorEdge:'#7df9ec' },
  { id:'candyland',top:'#ffb6df',mid:'#c9a3ff',bot:'#9de3ff',curtain:'#f45baf',floor:'#ffd6ed',floorEdge:'#fff08a' },
  { id:'library',top:'#583b64',mid:'#a66854',bot:'#e6af74',curtain:'#743a58',floor:'#985b52',floorEdge:'#f6cf75' },
  { id:'aurora',top:'#071638',mid:'#174e64',bot:'#694c8a',curtain:'#176d72',floor:'#25215b',floorEdge:'#7df9ec' },
  { id:'sakura',top:'#ffc8df',mid:'#f5a8cc',bot:'#b5d8f5',curtain:'#df70a7',floor:'#fac1d4',floorEdge:'#fff0a6' },
  { id:'rainforest',top:'#073b35',mid:'#14745a',bot:'#56a45e',curtain:'#0b523f',floor:'#33824d',floorEdge:'#c2f970' },
  { id:'clouds',top:'#52bcec',mid:'#b8e9ff',bot:'#f5fbff',curtain:'#91d9f4',floor:'#d9f6ff',floorEdge:'#ffffff' },
  // Любимые места Понивилля и Эквестрии — отдельные иллюстрированные сцены.
  { id:'canterlot',top:'#514b9b',mid:'#c4a7e8',bot:'#f5d9ec',curtain:'#6651a4',floor:'#d8bfdc',floorEdge:'#ffe18a' },
  { id:'crystal_empire',top:'#72c8f5',mid:'#b9efff',bot:'#f5fbff',curtain:'#77bce8',floor:'#d7f3ff',floorEdge:'#b9f4ff' },
  { id:'ponyville',top:'#91dcff',mid:'#d9f5ff',bot:'#b6e7a3',curtain:'#78cfe8',floor:'#87ce7c',floorEdge:'#ffe18a' },
  { id:'everfree',top:'#112c3b',mid:'#215b46',bot:'#5b7a47',curtain:'#174231',floor:'#244b37',floorEdge:'#9edc77' },
  { id:'sweet_apple_acres',top:'#8bdcff',mid:'#d9f4c1',bot:'#f5d58a',curtain:'#58a653',floor:'#82bd5e',floorEdge:'#ffe27a' },
  { id:'cloudsdale',top:'#58bce9',mid:'#bcecff',bot:'#f8fdff',curtain:'#93d8f4',floor:'#d9f5ff',floorEdge:'#fff2b2' },
  { id:'rainbow_falls',top:'#73d8f6',mid:'#a8e8f2',bot:'#bfe8df',curtain:'#5cbbce',floor:'#86b9b5',floorEdge:'#fff2a1' },
  { id:'dragon_lands',top:'#392b54',mid:'#a55455',bot:'#f1995c',curtain:'#753e53',floor:'#624256',floorEdge:'#ffca6a' },
  { id:'crystal_cave',top:'#211c59',mid:'#524a9c',bot:'#98e6ef',curtain:'#37347f',floor:'#393b7d',floorEdge:'#9af5ff' },
  { id:'friendship_school',top:'#83d7ff',mid:'#ead8ff',bot:'#ffe5a8',curtain:'#9f79cf',floor:'#a4db98',floorEdge:'#ffe98c' },
  { id:'art_studio',name:'Художественная мастерская',top:'#fff1d6',mid:'#f7e6d2',bot:'#c58a6b',curtain:'#d18a65',floor:'#deb895',floorEdge:'#fff0a8' },
  { id:'school',name:'Школа',top:'#83ddff',mid:'#d5efff',bot:'#a8d58b',curtain:'#5593b9',floor:'#8bc875',floorEdge:'#ffe078' },
  { id:'hospital',name:'Больница',top:'#b9eaff',mid:'#edfaff',bot:'#a9d9e8',curtain:'#73b9d3',floor:'#d7eef2',floorEdge:'#ffffff' },
  { id:'police_station',name:'Полицейский участок',top:'#91c8f2',mid:'#d8e8fa',bot:'#9aaec5',curtain:'#45658f',floor:'#a6b8cb',floorEdge:'#ffe06b' },
  { id:'fire_station',name:'Пожарная часть',top:'#ffbd87',mid:'#f6d4ae',bot:'#b9694d',curtain:'#c74537',floor:'#a75d48',floorEdge:'#ffdb67' },
  { id:'garden_plot',name:'Сад',top:'#9fe6ff',mid:'#d8f4bb',bot:'#72be69',curtain:'#348950',floor:'#73bd69',floorEdge:'#fff08a' },
  { id:'kitchen',name:'Кухня',top:'#ffe2bd',mid:'#fff1d9',bot:'#e4b788',curtain:'#cb8973',floor:'#cf9a70',floorEdge:'#fff0a8' },
  { id:'airport',name:'Аэропорт',top:'#83d9ff',mid:'#d8f1ff',bot:'#b4cede',curtain:'#658baa',floor:'#9eabb6',floorEdge:'#f6d37b' },
  { id:'construction_site',name:'Стройка',top:'#9cdef6',mid:'#dfebd3',bot:'#c7b17c',curtain:'#c58b37',floor:'#ad965d',floorEdge:'#ffe078' },
  { id:'lunar_surface',name:'Лунная поверхность',top:'#10142e',mid:'#23243c',bot:'#8992a8',curtain:'#23243c',floor:'#555d70',floorEdge:'#92d4f4' },
]);

/** 24 оттенка кожи: 7 натуральных + 17 пони-оттенков! */
export const DU_SKINS = Object.freeze([
  { id: 'sk0',  fill: '#fff3eb', shade: '#f3d4c2', stroke: '#b8856c' },
  { id: 'sk1',  fill: '#ffe8d8', shade: '#f0c2a4', stroke: '#b37a5b' },
  { id: 'sk2',  fill: '#ffd7bc', shade: '#e8ae8a', stroke: '#a16646' },
  { id: 'sk3',  fill: '#f4c095', shade: '#d99a6c', stroke: '#8f5836' },
  { id: 'sk4',  fill: '#d99668', shade: '#b87446', stroke: '#734222' },
  { id: 'sk5',  fill: '#a66842', shade: '#824b2a', stroke: '#4f2913' },
  { id: 'sk6',  fill: '#6f422b', shade: '#522e1c', stroke: '#30170b' },
  // Пони-оттенки
  { id: 'sk_tw',  fill: '#e8d4ff', shade: '#ceaef5', stroke: '#7a54b0' }, // Искорка
  { id: 'sk_pk',  fill: '#ffd1e8', shade: '#f5a8cf', stroke: '#b85489' }, // Пинки Пай / Каденс
  { id: 'sk_rd',  fill: '#ccf0ff', shade: '#99dcfa', stroke: '#3c8cb8' }, // Радуга Дэш
  { id: 'sk_fl',  fill: '#fff5b8', shade: '#f5e17d', stroke: '#b59930' }, // Флаттершай
  { id: 'sk_ra',  fill: '#faf7ff', shade: '#e5dcf2', stroke: '#8e7ba8' }, // Рарити / Селестия / Винил / Свити / Шайнинг
  { id: 'sk_aj',  fill: '#ffdfad', shade: '#f2be74', stroke: '#b0712c' }, // Эпплджек
  { id: 'sk_ln',  fill: '#c8d0f7', shade: '#9da9e6', stroke: '#475299' }, // Луна
  { id: 'sk_fh',  fill: '#ffe6f3', shade: '#f7c2df', stroke: '#b86c98' }, // Фларри Харт
  { id: 'sk_sun', fill: '#ffe596', shade: '#f5c758', stroke: '#b07a14' }, // Сансет Шиммер
  { id: 'sk_tx',  fill: '#b5e3ff', shade: '#83c9f5', stroke: '#2c72a8' }, // Трикси
  { id: 'sk_st',  fill: '#f0d9ff', shade: '#d8b2f2', stroke: '#854fa8' }, // Старлайт
  { id: 'sk_dp',  fill: '#dde2eb', shade: '#bcc5d6', stroke: '#5d6980' }, // Дерпи
  { id: 'sk_sc',  fill: '#ffc78f', shade: '#f09f59', stroke: '#a85a1c' }, // Скуталу
  { id: 'sk_ab',  fill: '#fff7c2', shade: '#f0e086', stroke: '#a89228' }, // Эппл Блум
  { id: 'sk_ly',  fill: '#c2fae8', shade: '#8ae8cb', stroke: '#248567' }, // Лира
  { id: 'sk_oc',  fill: '#e2e4ea', shade: '#c4c8d4', stroke: '#626878' }, // Октавия
  { id: 'sk_ch',  fill: '#495b63', shade: '#313f45', stroke: '#151c1f' }, // Кризалис
  { id: 'sk_vamp', fill: '#e7d3ed', shade: '#bda5d0', stroke: '#674b79' }, // бледная вампирская
  { id: 'sk_zombie', fill: '#9cbd83', shade: '#6c8f63', stroke: '#3f6048' }, // зомби
  { id: 'sk_ghost', fill: '#f4f2ff', shade: '#d5d2e8', stroke: '#8c88a8' }, // призрачная
  { id: 'sk_witch', fill: '#b9a1dc', shade: '#8066a7', stroke: '#49335f' }, // волшебница
]);

/** 18 цветов глаз (включая радужный и звёздный!) */
export const DU_EYES = Object.freeze([
  '#9333ea', '#0ea5e9', '#ec4899', '#14b8a6', '#2563eb', '#16a34a',
  '#f59e0b', '#e11d48', '#6366f1', '#8b5a2b', '#06b6d4', '#84cc16',
  '#f43f8e', '#ea580c', '#1e293b', '#a855f7', '#10b981', '#eab308',
]);

/** 38 цветов волос (все пони + радуга + омбре + классика!) */
export const DU_HAIR_COLORS = Object.freeze([
  { id: 'hc_rb',    fill: '#ff4f7b', shade: '#4cc9f0', stroke: '#3b1d5e', hi: '#ffffff', special: 'rainbow',    swatch: 'conic-gradient(#ff4f6b,#ff9f3f,#ffe047,#4cd964,#38bdf8,#9b5de5,#ff4f6b)' },
  { id: 'hc_prb',   fill: '#ff9ee2', shade: '#9be7ff', stroke: '#6c498c', hi: '#ffffff', special: 'pastel_rb',  swatch: 'conic-gradient(#ffa6d6,#ffd6a5,#fdffb6,#b5f7c8,#a0e7ff,#d6b8ff,#ffa6d6)' },
  { id: 'hc_tw',    fill: '#2e2b6b', shade: '#1c1945', stroke: '#100d2b', hi: '#ff47a3', special: 'twilight',   swatch: 'linear-gradient(135deg,#2e2b6b 46%,#7c3aed 46%,#7c3aed 64%,#ff3fa4 64%)' },
  { id: 'hc_pk',    fill: '#ff4d9e', shade: '#d92678', stroke: '#7a0c3f', hi: '#ffb8da' },
  { id: 'hc_ra',    fill: '#7442c8', shade: '#4f229c', stroke: '#2b0d5e', hi: '#c9a6ff' },
  { id: 'hc_fl',    fill: '#ffa6d2', shade: '#f073b2', stroke: '#9e386d', hi: '#ffe3f2' },
  { id: 'hc_aj',    fill: '#ffe169', shade: '#e8b923', stroke: '#946c0a', hi: '#fff8cc' },
  // Принцессы и второстепенные
  { id: 'hc_cel',   fill: '#72efdd', shade: '#b892ff', stroke: '#4d3b7d', hi: '#ffffff', special: 'celestia',   swatch: 'linear-gradient(135deg,#ff99cc 0%,#72efdd 42%,#90e0ef 68%,#b892ff 100%)' },
  { id: 'hc_lun',   fill: '#1e3a8a', shade: '#3b0764', stroke: '#0c0f2e', hi: '#67e8f9', special: 'luna',       swatch: 'linear-gradient(135deg,#1d4ed8 0%,#4c1d95 60%,#0f172a 100%)' },
  { id: 'hc_cad',   fill: '#ff7eb6', shade: '#9b5de5', stroke: '#6b184a', hi: '#fff08a', special: 'cadance',    swatch: 'linear-gradient(135deg,#9b5de5 0%,#ff7eb6 52%,#ffe066 100%)' },
  { id: 'hc_fh',    fill: '#c4b5fd', shade: '#67e8f9', stroke: '#6d28d9', hi: '#ffffff', special: 'flurry',     swatch: 'linear-gradient(135deg,#f9a8d4 0%,#c084fc 48%,#67e8f9 100%)' },
  { id: 'hc_sh',    fill: '#1e40af', shade: '#0284c7', stroke: '#0f172a', hi: '#7dd3fc', special: 'shining',    swatch: 'linear-gradient(135deg,#1e3a8a 46%,#38bdf8 46%,#38bdf8 68%,#2563eb 68%)' },
  { id: 'hc_sun',   fill: '#e62e2d', shade: '#b81414', stroke: '#5e0808', hi: '#ffe047', special: 'sunset',     swatch: 'linear-gradient(135deg,#e62e2d 48%,#ff8c24 48%,#ffe047 68%)' },
  { id: 'hc_tx',    fill: '#e0f2fe', shade: '#bae6fd', stroke: '#475569', hi: '#ffffff', special: 'trixie',     swatch: 'linear-gradient(135deg,#f0f9ff 48%,#93c5fd 48%,#93c5fd 72%,#e0f2fe 72%)' },
  { id: 'hc_st',    fill: '#9d4edd', shade: '#6a24a8', stroke: '#3c096c', hi: '#72efdd', special: 'starlight',  swatch: 'linear-gradient(135deg,#9d4edd 52%,#5eead4 52%,#5eead4 72%,#e0aaff 72%)' },
  { id: 'hc_vn',    fill: '#0284c7', shade: '#0369a1', stroke: '#082f49', hi: '#67e8f9', special: 'vinyl',      swatch: 'linear-gradient(135deg,#0284c7 48%,#38bdf8 48%,#22d3ee 74%)' },
  { id: 'hc_dp',    fill: '#f7e58c', shade: '#dec350', stroke: '#8c761f', hi: '#fffbe0' },
  { id: 'hc_sw',    fill: '#e9d5ff', shade: '#d8b4fe', stroke: '#7e22ce', hi: '#ffffff', special: 'sweetie',    swatch: 'linear-gradient(135deg,#e9d5ff 50%,#f9a8d4 50%)' },
  { id: 'hc_sc',    fill: '#c026d3', shade: '#86198f', stroke: '#4a044e', hi: '#f5d0fe' },
  { id: 'hc_ab',    fill: '#dc2626', shade: '#991b1b', stroke: '#450a0a', hi: '#fca5a5' },
  { id: 'hc_ly',    fill: '#2ec49c', shade: '#14b8a6', stroke: '#0f5132', hi: '#ffffff', special: 'lyra',       swatch: 'linear-gradient(135deg,#2ec49c 52%,#ffffff 52%,#ffffff 72%,#5eead4 72%)' },
  { id: 'hc_oc',    fill: '#334155', shade: '#1e293b', stroke: '#0f172a', hi: '#94a3b8' },
  { id: 'hc_ch',    fill: '#0d9488', shade: '#0f766e', stroke: '#042f2e', hi: '#5eead4' },
  // Gacha омбре и градиенты!
  { id: 'hc_gal',   fill: '#312e81', shade: '#e879f9', stroke: '#0f0a2e', hi: '#67e8f9', special: 'galaxy',     swatch: 'linear-gradient(180deg,#1e1b4b 0%,#7e22ce 45%,#f472b6 78%,#38bdf8 100%)' },
  { id: 'hc_pkpu',  fill: '#ff5ca8', shade: '#8b5cf6', stroke: '#581c87', hi: '#ffd6eb', special: 'ombre',      swatch: 'linear-gradient(180deg,#ff5ca8 0%,#8b5cf6 100%)' },
  { id: 'hc_blmt',  fill: '#3b82f6', shade: '#5eead4', stroke: '#1e3a8a', hi: '#e0f2fe', special: 'ombre',      swatch: 'linear-gradient(180deg,#3b82f6 0%,#5eead4 100%)' },
  { id: 'hc_bkpk',  fill: '#18181b', shade: '#ff3fa4', stroke: '#09090b', hi: '#ff9ec9', special: 'ombre',      swatch: 'linear-gradient(180deg,#18181b 35%,#ff3fa4 100%)' },
  { id: 'hc_pcgd',  fill: '#fb7185', shade: '#fde047', stroke: '#881337', hi: '#fff7ed', special: 'ombre',      swatch: 'linear-gradient(180deg,#fb7185 0%,#fde047 100%)' },
  { id: 'hc_ice',   fill: '#e0f2fe', shade: '#60a5fa', stroke: '#1e40af', hi: '#ffffff', special: 'ombre',      swatch: 'linear-gradient(180deg,#ffffff 0%,#7dd3fc 55%,#3b82f6 100%)' },
  // Классические и яркие
  { id: 'hc1',      fill: '#ffe073', shade: '#e0a924', stroke: '#8c600b', hi: '#fff8d4' },
  { id: 'hc_honey', fill: '#d99b43', shade: '#a66b1c', stroke: '#593408', hi: '#fde68a' },
  { id: 'hc2',      fill: '#8c4f2b', shade: '#5e3015', stroke: '#361706', hi: '#c9855b' },
  { id: 'hc3',      fill: '#262333', shade: '#14111c', stroke: '#08060d', hi: '#635c80' },
  { id: 'hc4',      fill: '#eb652a', shade: '#b53f10', stroke: '#631d04', hi: '#ffaa7d' },
  { id: 'hc7',      fill: '#38bdf8', shade: '#0284c7', stroke: '#0c4a6e', hi: '#bae6fd' },
  { id: 'hc_green', fill: '#22c55e', shade: '#15803d', stroke: '#052e16', hi: '#bbf7d0' },
  { id: 'hc11',     fill: '#d6284d', shade: '#991230', stroke: '#4f0415', hi: '#ff809b' },
  { id: 'hc12',     fill: '#f2f5ff', shade: '#c7d0ed', stroke: '#6e78a0', hi: '#ffffff' },
]);

export const DU_CATEGORIES = Object.freeze([
  { id: 'body',      label:'Цвет', color: '#ff85ba' },
  { id: 'scenery',   label:'Фоны', color: '#0ea5e9' },
  { id: 'hair',      label:'Волосы', color: '#a855f7' },
  { id: 'dress',     label:'Платья', color: '#38bdf8' },
  { id: 'top',       label:'Верх', color: '#fb7185' },
  { id: 'outerwear', label:'Зима', color: '#60a5fa' },
  { id: 'bottom',    label:'Низ', color: '#3b82f6' },
  { id: 'shoes',     label:'Обувь', color: '#fb923c' },
  { id: 'mittens',   label:'Варежки', color: '#38bdf8' },
  { id: 'hat',       label:'Шапки', color: '#eab308' },
  { id: 'bag',       label:'Сумки', color: '#ec4899' },
  { id: 'necklace',  label:'Ожерелья', color: '#14b8a6' },
  { id: 'earrings',  label:'Серьги', color: '#8b5cf6' },
  { id: 'accessory', label:'Аксессуары', color: '#06b6d4' },
  { id: 'uniforms',  label:'Профессии', color: '#34d399' },
  { id: 'presets',   label:'Хэллоуин', color: '#f97316' },
]);

/**
 * 45 уникальных причёсок!
 * Сначала — фирменные каноничные причёски пони (с цветной точкой `set`),
 * затем — разнообразные универсальные Gacha-причёски!
 */
export const DU_HAIRS = Object.freeze([
  // --- Mane 6 (канон!) ---
  { id: 'hair_twilight',       style: 'twilight',       set: 'twilight' },   // Искорка: ровная чёлка с промежутком + прямые!
  { id: 'hair_pinkie',         style: 'pinkie',         set: 'pinkie' },     // Пинки Пай: пышная кудрявая со спиральками!
  { id: 'hair_dash',           style: 'dash',           set: 'dash_sky' },   // Радуга Дэш: взъерошенная с пёрышками!
  { id: 'hair_applejack',      style: 'applejack',      set: 'applejack' },  // Эпплджек: чёлка набок + два хвоста с резиночками!
  { id: 'hair_rarity',         style: 'rarity',         set: 'rarity' },     // Рарити: завитая чёлка-волна + тугой локон!
  { id: 'hair_flutter',        style: 'flutter',        set: 'flutter' },    // Флаттершай: нежная чёлка на бок + длинные волны!
  // --- Принцессы ---
  { id: 'hair_celestia',       style: 'celestia',       set: 'celestia' },   // Селестия: длиннейшие струящиеся волны!
  { id: 'hair_luna',           style: 'luna',           set: 'luna' },       // Луна: воздушная длинная волна-туманность!
  { id: 'hair_cadance',        style: 'cadance',        set: 'cadance' },    // Каденс: царственные завитые локоны!
  // --- Второстепенные любимые пони ---
  { id: 'hair_sunset',         style: 'sunset',         set: 'sunset' },     // Сансет Шиммер: пышные огненные волны!
  { id: 'hair_trixie',         style: 'trixie',         set: 'trixie' },     // Трикси: пышное каре с загнутыми кончиками!
  { id: 'hair_starlight',      style: 'starlight',      set: 'starlight' },  // Старлайт: гладкие + чёлка-волна набок!
  { id: 'hair_starlight_curl', style: 'starlight_curl', set: 'starlight' },  // Старлайт (ранняя): с чёлкой-улиткой!
  { id: 'hair_vinyl',          style: 'vinyl',          set: 'vinyl' },      // DJ Pon-3 / Винил: колючий ёжик!
  { id: 'hair_derpy',          style: 'derpy',          set: 'derpy' },      // Дерпи: растрёпанное каре с вихорком!
  { id: 'hair_sweetie',        style: 'sweetie',        set: 'sweetie' },    // Свити Белль: округлые кудряшки + волна!
  { id: 'hair_scootaloo',      style: 'scootaloo',      set: 'scootaloo' },  // Скуталу: короткая взъерошенная стрижка!
  { id: 'hair_applebloom',     style: 'applebloom',     set: 'applebloom' }, // Эппл Блум: милое каре с завитками!
  { id: 'hair_lyra',           style: 'lyra',           set: 'lyra' },       // Лира: каре с острой чёлкой и хохолком!
  { id: 'hair_chrysalis',      style: 'chrysalis',      set: 'chrysalis' },  // Кризалис: длинные рваные волны!
  { id: 'hair_octavia',        style: 'octavia',        set: 'octavia' },    // Октавия: гладкие с прямым пробором!
  // --- Вариации причёсок пони ---
  { id: 'hair_lowpony',        style: 'lowpony',        set: 'applejack' },  // Эпплджек: 1 классический низкий хвост набок!
  { id: 'hair_pinkie_twin',    style: 'pinkie_twin',    set: 'pinkie' },     // Пинки: два пышных кудрявых хвостика!
  { id: 'hair_dash_pony',      style: 'dash_pony',      set: 'dash_sky' },   // Радуга: взъерошенный высокий хвост!
  { id: 'hair_tw_pony',        style: 'tw_pony',        set: 'twilight' },   // Искорка: высокий хвост + чёлка с промежутком!
  // --- Универсальные Gacha-причёски (все старые ID сохранены!) ---
  { id: 'hair_long',           style: 'long' },
  { id: 'hair_waves',          style: 'waves' },
  { id: 'hair_princess',       style: 'princess' },
  { id: 'hair_twintail',       style: 'twintail' },
  { id: 'hair_drills',         style: 'drills' },
  { id: 'hair_pony',           style: 'pony' },
  { id: 'hair_bob',            style: 'bob' },
  { id: 'hair_braids',         style: 'braids' },
  { id: 'hair_sidebraid',      style: 'sidebraid' },
  { id: 'hair_rapunzel',       style: 'rapunzel' },
  { id: 'hair_bun',            style: 'bun' },
  { id: 'hair_twobuns',        style: 'twobuns' },
  { id: 'hair_halfbun',        style: 'halfbun' },
  { id: 'hair_halfup',         style: 'halfup' },
  { id: 'hair_hime',           style: 'hime' },
  { id: 'hair_spacebraid',     style: 'spacebraid' },
  { id: 'hair_wolf',           style: 'wolf' },
  { id: 'hair_curls',          style: 'curls' },
  { id: 'hair_side',           style: 'side' },
  { id: 'hair_pixie',          style: 'pixie' },
  { id: 'hair_hw_witch',       style: 'hw_witch',       set:'halloween' },
  { id: 'hair_hw_bat',         style: 'hw_bat',         set:'halloween' },
  { id: 'hair_hw_zombie',      style: 'hw_zombie',      set:'halloween' },
  { id: 'hair_hw_vampire',     style: 'hw_vampire',     set:'halloween' },
  { id: 'hair_hw_mummy',       style: 'hw_mummy',       set:'halloween' },
  { id: 'hair_hw_pumpkin',     style: 'hw_pumpkin',     set:'halloween' },
]);

const DU_MANE_SIX = Object.freeze([
  ['pinkie', '#ff5ca8'], ['twilight', '#7d4cdb'], ['flutter', '#ffe066'],
  ['rarity', '#fffafc'], ['applejack', '#f58229'], ['rainbow', '#ef4b73'],
]);
const duIsSpecialSet = (set, id) => set === 'halloween' || String(id).includes('_job_');

function duUniqueVisuals(items) {
  const seen = new Set();
  return items.filter(item => {
    // Скрытые записи оставляем для совместимости со старыми сохранениями и образами.
    if (item.hidden) return true;
    const key = [item.style, item.slot || '', item.c1, item.c2, item.c3 || '', item.pattern || ''].join('|');
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}

function duExpand(rows) {
  const representatives = new Map();
  for (const row of rows) {
    const [id,set,style,,,,pattern] = row;
    if (duIsSpecialSet(set,id)) continue;
    const score = !pattern || pattern === 'none' ? 0 : pattern === 'rainbow' || pattern === 'rainbow_v' ? 10 : 2;
    const prev = representatives.get(style);
    if (!prev || score < prev.score) representatives.set(style,{id,score});
  }
  const result = [];
  for (const [id, set, style, c1, c2, c3, pattern] of rows) {
    const base = pattern ? { id, set, style, c1, c2, c3, pattern } : { id, set, style, c1, c2, c3 };
    result.push(base);
    if (duIsSpecialSet(set, id) || representatives.get(style)?.id !== id) {
      if (!duIsSpecialSet(set,id)) base.hidden = true;
      continue;
    }
    // Оставляем по одному непохожему крою каждого фасона; его базовый образ доступен в цветах Мане-6.
    for (const [mane, color] of DU_MANE_SIX) {
      const rainbow = mane === 'rainbow';
      result.push({ ...base, id: `${id}_mane_${mane}`, set: mane, c1: rainbow ? '#ef4b73' : color,
        ...(rainbow ? { pattern: 'rainbow' } : {}) });
    }
  }
  return Object.freeze(duUniqueVisuals(result));
}

function duExpandAcc(rows) {
  const representatives = new Map();
  for (const row of rows) {
    const [id,set,slot,style,,,,pattern] = row;
    if (duIsSpecialSet(set,id)) continue;
    if (style === 'mittens' && !['hearts','rainbow'].includes(pattern)) continue;
    const key = `${slot}|${style}|${pattern || ''}`;
    if (!representatives.has(key)) representatives.set(key,id);
  }
  const result = [];
  for (const [id, set, slot, style, c1, c2, c3, pattern] of rows) {
    const base = { id, set, slot, style, c1, c2, ...(c3 ? { c3 } : {}), ...(pattern ? { pattern } : {}) };
    result.push(base);
    if (duIsSpecialSet(set,id)) continue;
    const key = `${slot}|${style}|${pattern || ''}`;
    if (representatives.get(key) !== id) { base.hidden = true; continue; }
    for (const [mane, color] of DU_MANE_SIX) {
      const rainbow = mane === 'rainbow';
      result.push({ ...base, id: `${id}_mane_${mane}`, set: mane, c1: rainbow ? '#ef4b73' : color,
        ...(rainbow ? { pattern: 'rainbow' } : {}) });
    }
  }
  return Object.freeze(duUniqueVisuals(result));
}

/**
 * 102 платья — 16 силуэтов (ball, royal, mermaid, maxi, tiered, aline, retro,
 * fairy, tutu, mini, balloon, sweater, collar, sundress, pinafore, longslv)!
 */
export const DU_DRESSES = duExpand([
  // Радужные и Радуга Дэш
  ['dr_rb_ball',    'rainbow',    'ball',     '#ff4f7b', '#ffffff', '#ffe047', 'rainbow'],
  ['dr_rb_royal',   'rainbow',    'royal',    '#38bdf8', '#ffe047', '#ff4f7b', 'rainbow'],
  ['dr_rb_tutu',    'rainbow',    'tutu',     '#38bdf8', '#ffe047', '#ff4f7b', 'rainbow'],
  ['dr_rb_tier',    'rainbow',    'tiered',   '#9b5de5', '#ffffff', '#38bdf8', 'rainbow'],
  ['dr_rb_sun',     'rainbow',    'sundress', '#ffffff', '#38bdf8', '#ff4f7b', 'rainbow_v'],
  ['dr_rb_fairy',   'rainbow',    'fairy',    '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['dr_dash_sky',   'dash_sky',   'aline',    '#38bdf8', '#ff4f7b', '#ffe047', 'lightning'],
  ['dr_dash_ball',  'dash_sky',   'ball',     '#38bdf8', '#ffffff', '#ffe047', 'rainbow'],
  ['dr_dash_mini',  'dash_sky',   'mini',     '#0ea5e9', '#ffe047', '#ff4f7b', 'lightning'],
  ['dr_dash_sw',    'dash_sky',   'sweater',  '#7dd3fc', '#ffffff', '#ff4f7b', 'clouds'],
  ['dr_prb_ball',   'pastel_rb',  'ball',     '#ff9ee2', '#ffffff', '#fff08a', 'pastel_rb'],
  ['dr_prb_tutu',   'pastel_rb',  'tutu',     '#a0e7ff', '#ff9ee2', '#ffffff', 'pastel_rb'],
  ['dr_prb_baln',   'pastel_rb',  'balloon',  '#d6b8ff', '#fff08a', '#ffa6d6', 'pastel_rb'],
  ['dr_prb_maxi',   'pastel_rb',  'maxi',     '#ffa6d6', '#a0e7ff', '#fdffb6', 'ombre'],
  // Искорка
  ['dr_tw_ball',    'twilight',   'ball',     '#8b5cf6', '#ff3fa4', '#ffe066', 'stars'],
  ['dr_tw_royal',   'twilight',   'royal',    '#4c1d95', '#ff3fa4', '#ffe066', 'sparkle'],
  ['dr_tw_col',     'twilight',   'collar',   '#3b358c', '#ff3fa4', '#e9d5ff', 'stars'],
  ['dr_tw_tier',    'twilight',   'tiered',   '#c084fc', '#f3e8ff', '#ff3fa4', 'stars'],
  ['dr_tw_mini',    'twilight',   'mini',     '#7c3aed', '#ff3fa4', '#ffffff', 'sparkle'],
  // Пинки Пай
  ['dr_pk_ball',    'pinkie',     'ball',     '#ff5ca8', '#ffc7e2', '#5cd6ff', 'balloon'],
  ['dr_pk_tutu',    'pinkie',     'tutu',     '#ff80be', '#ffe3f1', '#ff2e88', 'hearts'],
  ['dr_pk_dots',    'pinkie',     'aline',    '#ff479b', '#ffffff', '#ffe047', 'dots'],
  ['dr_pk_baln',    'pinkie',     'balloon',  '#ff66b2', '#5cd6ff', '#ffe047', 'balloon'],
  ['dr_pk_retro',   'pinkie',     'retro',    '#ff479b', '#ffffff', '#ffe047', 'cherry'],
  // Флаттершай
  ['dr_fl_ball',    'flutter',    'ball',     '#ffe066', '#ff9ec9', '#ffffff', 'butterfly'],
  ['dr_fl_fairy',   'flutter',    'fairy',    '#fff099', '#ff9ec9', '#72efdd', 'butterfly'],
  ['dr_fl_sun',     'flutter',    'sundress', '#fff099', '#ffb8db', '#72efdd', 'flower'],
  ['dr_fl_tier',    'flutter',    'tiered',   '#ffeb80', '#fff9db', '#ff85ba', 'butterfly'],
  ['dr_fl_maxi',    'flutter',    'maxi',     '#fef08a', '#fbcfe8', '#ffffff', 'ombre'],
  // Рарити
  ['dr_ra_ball',    'rarity',     'ball',     '#f8f5ff', '#9b5de5', '#48cae4', 'diamond'],
  ['dr_ra_merm',    'rarity',     'mermaid',  '#7c3aed', '#38bdf8', '#ffffff', 'diamond'],
  ['dr_ra_royal',   'rarity',     'royal',    '#ffffff', '#48cae4', '#9b5de5', 'sparkle'],
  ['dr_ra_tier',    'rarity',     'tiered',   '#a855f7', '#f3e8ff', '#38bdf8', 'diamond'],
  // Эпплджек
  ['dr_aj_pin',     'applejack',  'pinafore', '#f58229', '#fff7ed', '#e63946', 'apple'],
  ['dr_aj_plaid',   'applejack',  'aline',    '#fb923c', '#fef08a', '#dc2626', 'plaid'],
  ['dr_aj_retro',   'applejack',  'retro',    '#e63946', '#fff7ed', '#4ade80', 'apple'],
  ['dr_aj_sw',      'applejack',  'sweater',  '#ea580c', '#fef08a', '#ffffff', 'chevron'],
  // Селестия
  ['dr_cel_ball',   'celestia',   'ball',     '#fff7fc', '#f4c430', '#72efdd', 'sun'],
  ['dr_cel_royal',  'celestia',   'royal',    '#ffffff', '#f4c430', '#ff99cc', 'sparkle'],
  ['dr_cel_long',   'celestia',   'longslv',  '#fef9c3', '#f4c430', '#ff99cc', 'lace'],
  ['dr_cel_tier',   'celestia',   'tiered',   '#ffffff', '#72efdd', '#f4c430', 'stars'],
  ['dr_cel_merm',   'celestia',   'mermaid',  '#fff7fc', '#72efdd', '#f4c430', 'ombre'],
  // Луна
  ['dr_lun_ball',   'luna',       'ball',     '#1e1b6e', '#64dfdf', '#ffe066', 'moon'],
  ['dr_lun_royal',  'luna',       'royal',    '#0f172a', '#64dfdf', '#818cf8', 'sparkle'],
  ['dr_lun_long',   'luna',       'longslv',  '#17144a', '#7b8cde', '#64dfdf', 'stars'],
  ['dr_lun_tutu',   'luna',       'tutu',     '#312e81', '#64dfdf', '#ffe066', 'moon'],
  ['dr_lun_merm',   'luna',       'mermaid',  '#1e1b6e', '#4c1d95', '#64dfdf', 'ombre'],
  // Каденс, Фларри, Шайнинг
  ['dr_cad_ball',   'cadance',    'ball',     '#ff85ba', '#ffd166', '#72efdd', 'hearts'],
  ['dr_cad_royal',  'cadance',    'royal',    '#f472b6', '#fde047', '#9b5de5', 'sparkle'],
  ['dr_cad_long',   'cadance',    'longslv',  '#f9a8d4', '#f4c430', '#9b5de5', 'diamond'],
  ['dr_cad_tier',   'cadance',    'tiered',   '#ffc2e0', '#72efdd', '#ffd166', 'hearts'],
  ['dr_fh_baln',    'flurry',     'balloon',  '#fbcfe8', '#c4b5fd', '#67e8f9', 'sparkle'],
  ['dr_fh_ball',    'flurry',     'ball',     '#f9a8d4', '#67e8f9', '#c084fc', 'ombre'],
  ['dr_fh_tutu',    'flurry',     'tutu',     '#c4b5fd', '#fbcfe8', '#67e8f9', 'hearts'],
  ['dr_sh_col',     'shining',    'collar',   '#ffffff', '#1d4ed8', '#fbbf24', 'stars'],
  ['dr_sh_ball',    'shining',    'ball',     '#1d4ed8', '#ffffff', '#fbbf24', 'diamond'],
  // Сансет Шиммер
  ['dr_sun_ball',   'sunset',     'ball',     '#e6223a', '#ffe047', '#ff5d22', 'sun'],
  ['dr_sun_aline',  'sunset',     'aline',    '#ff5d22', '#262333', '#ffe047', 'sun'],
  ['dr_sun_tier',   'sunset',     'tiered',   '#f97316', '#facc15', '#14b8a6', 'stars'],
  ['dr_sun_mini',   'sunset',     'mini',     '#262333', '#ff5d22', '#ffe047', 'sun'],
  ['dr_sun_merm',   'sunset',     'mermaid',  '#dc2626', '#f97316', '#fde047', 'ombre'],
  // Трикси
  ['dr_tx_ball',    'trixie',     'ball',     '#4c46b6', '#fde047', '#7dd3fc', 'stars'],
  ['dr_tx_long',    'trixie',     'longslv',  '#38bdf8', '#4c46b6', '#fde047', 'moon'],
  ['dr_tx_tutu',    'trixie',     'tutu',     '#5b21b6', '#7dd3fc', '#fde047', 'stars'],
  ['dr_tx_royal',   'trixie',     'royal',    '#3730a3', '#fde047', '#7dd3fc', 'sparkle'],
  // Старлайт Глиммер
  ['dr_st_long',    'starlight',  'longslv',  '#a855f7', '#2dd4bf', '#ffffff', 'stars'],
  ['dr_st_ball',    'starlight',  'ball',     '#c084fc', '#5eead4', '#fde047', 'swirl'],
  ['dr_st_col',     'starlight',  'collar',   '#7e22ce', '#2dd4bf', '#ffffff', 'swirl'],
  // DJ Pon-3 / Винил
  ['dr_vn_aline',   'vinyl',      'aline',    '#0284c7', '#a21caf', '#67e8f9', 'lightning'],
  ['dr_vn_tutu',    'vinyl',      'tutu',     '#ffffff', '#0284c7', '#a21caf', 'notes'],
  ['dr_vn_mini',    'vinyl',      'mini',     '#0f172a', '#38bdf8', '#c026d3', 'notes'],
  // Дерпи
  ['dr_dp_aline',   'derpy',      'aline',    '#94a3b8', '#fef08a', '#38bdf8', 'bubbles'],
  ['dr_dp_pin',     'derpy',      'pinafore', '#facc15', '#f1f5f9', '#38bdf8', 'bubbles'],
  ['dr_dp_sw',      'derpy',      'sweater',  '#cbd5e1', '#fef08a', '#38bdf8', 'clouds'],
  // Меткоискатели (Свити, Скуталу, Эппл Блум)
  ['dr_sw_tutu',    'sweetie',    'tutu',     '#f9a8d4', '#e9d5ff', '#ffffff', 'hearts'],
  ['dr_sw_ball',    'sweetie',    'ball',     '#ffffff', '#f4a8d4', '#c084fc', 'notes'],
  ['dr_sw_baln',    'sweetie',    'balloon',  '#e9d5ff', '#f9a8d4', '#ffffff', 'dots'],
  ['dr_sc_aline',   'scootaloo',  'aline',    '#c026d3', '#fb923c', '#fde047', 'lightning'],
  ['dr_sc_tutu',    'scootaloo',  'tutu',     '#fb923c', '#c026d3', '#fde047', 'stars'],
  ['dr_sc_mini',    'scootaloo',  'mini',     '#a21caf', '#fde047', '#fb923c', 'chevron'],
  ['dr_ab_pin',     'applebloom', 'pinafore', '#ef4444', '#fef9c3', '#4ade80', 'apple'],
  ['dr_ab_retro',   'applebloom', 'retro',    '#fef08a', '#ef4444', '#ffffff', 'cherry'],
  ['dr_ab_sun',     'applebloom', 'sundress', '#ffffff', '#ef4444', '#fde047', 'flower'],
  // Лира, Кризалис, Октавия
  ['dr_ly_aline',   'lyra',       'aline',    '#2ec49c', '#b8f7e4', '#facc15', 'stars'],
  ['dr_ly_ball',    'lyra',       'ball',     '#14b8a6', '#ffffff', '#facc15', 'flower'],
  ['dr_ly_fairy',   'lyra',       'fairy',    '#5eead4', '#facc15', '#ffffff', 'notes'],
  ['dr_ch_ball',    'chrysalis',  'ball',     '#1e293b', '#2dd4bf', '#84cc16', 'lace'],
  ['dr_ch_long',    'chrysalis',  'longslv',  '#0f766e', '#1e293b', '#5eead4', 'diamond'],
  ['dr_ch_fairy',   'chrysalis',  'fairy',    '#0f172a', '#14b8a6', '#a3e635', 'sparkle'],
  ['dr_oc_ball',    'octavia',    'ball',     '#1e293b', '#ffffff', '#f43f8e', 'notes'],
  ['dr_oc_col',     'octavia',    'collar',   '#334155', '#ffffff', '#f43f8e', 'lace'],
  // Классика и новые Gacha-палитры!
  ['dr_sapphire',   'sapphire',   'ball',     '#2563eb', '#93c5fd', '#ffffff', 'lace'],
  ['dr_berry',      'berry',      'aline',    '#e11d48', '#fda4af', '#ffffff', 'dots'],
  ['dr_berry_ret',  'berry',      'retro',    '#be123c', '#ffffff', '#fde047', 'cherry'],
  ['dr_denim_pin',  'denim',      'pinafore', '#3b71c4', '#ffffff', '#f59e0b', 'dots'],
  ['dr_snow_royal', 'snow',       'royal',    '#7dd3fc', '#ffffff', '#bae6fd', 'snowflakes'],
  ['dr_snow_sw',    'snow',       'sweater',  '#bae6fd', '#ffffff', '#38bdf8', 'snowflakes'],
  ['dr_gal_ball',   'galaxy',     'ball',     '#1e1b4b', '#e879f9', '#22d3ee', 'sparkle'],
  ['dr_gal_maxi',   'galaxy',     'maxi',     '#1e1b4b', '#7e22ce', '#f472b6', 'ombre'],
  ['dr_peach_max',  'peach',      'maxi',     '#fb7185', '#fed7aa', '#fef08a', 'ombre'],
  ['dr_em_fairy',   'emerald',    'fairy',    '#10b981', '#a7f3d0', '#fde047', 'flower'],
  ['dr_lav_baln',   'lavender',   'balloon',  '#c4b5fd', '#ffffff', '#f9a8d4', 'clouds'],
  ['dr_goth_mini',  'gothpink',   'mini',     '#18181b', '#ff4d9e', '#ffffff', 'plaid'],
  ['dr_goth_tutu',  'gothpink',   'tutu',     '#18181b', '#ff4d9e', '#f472b6', 'hearts'],
  ['dr_choco_col',  'choco',      'collar',   '#78350f', '#fde68a', '#f9a8d4', 'plaid'],
  ['dr_lemon_sun',  'lemon',      'sundress', '#fde047', '#ffffff', '#4ade80', 'flower'],
  // Новые хэллоуинские вещи доступны и отдельно в обычной вкладке платьев.
  ['dr_hw_pirate','halloween','royal','#241d35','#b73445','#f4c94b','plaid'],
  ['dr_hw_ghost','halloween','maxi','#eff8ff','#bde8f5','#a78bfa','stars'],
  ['dr_hw_catgirl','halloween','ball','#24213a','#a855f7','#ff8c42','stars'],
  ['dr_hw_witch','halloween','royal','#4c1d95','#fb923c','#84cc16','stars'], 
  ['dr_hw_vamp','halloween','maxi','#7f1d1d','#111827','#ef4444','moon'],
  ['dr_hw_zombie','halloween','tutu','#84cc16','#6b7280','#a3e635','dots'],
  ['dr_hw_mummy','halloween','longslv','#e5e7eb','#9ca3af','#ffffff','chevron'],
  ['dr_hw_kitty','halloween','ball','#312e81','#fb923c','#facc15','stars'],
  ['dr_kigu_cat','halloween','sweater','#49316f','#f9a8d4','#ffffff','stars'],
  ['dr_kigu_bat','halloween','balloon','#24143d','#a855f7','#fb923c','moon'],
  ['dr_kigu_elephant','halloween','sundress','#94a3b8','#60a5fa','#e0f2fe','dots'],
  ['dr_kigu_giraffe','halloween','ball','#f59e0b','#92400e','#fef08a','chevron'],
  ['dr_kigu_bunny','halloween','fairy','#fbcfe8','#ffffff','#c084fc','hearts'],
  ['dr_kigu_dino','halloween','longslv','#4ade80','#166534','#a3e635','dots'],

]);

/**
 * 78 вариантов верха — 14 фасонов (tee, oversize, crop, tank, hoodie, crophood,
 * sweater, turtleneck, cardigan, jacket, blouse, shirt, vest, poncho)!
 */
export const DU_TOPS = duExpand([
  ['tp_rb_hood',    'rainbow',    'hoodie',     '#38bdf8', '#ffffff', '#ffe047', 'rainbow'],
  ['tp_rb_tee',     'rainbow',    'tee',        '#ffffff', '#ff4f7b', '#ffe047', 'rainbow'],
  ['tp_rb_crop',    'rainbow',    'crophood',   '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['tp_dash_jk',    'dash_sky',   'jacket',     '#38bdf8', '#ff4f7b', '#ffe047', 'lightning'],
  ['tp_dash_hood',  'dash_sky',   'hoodie',     '#0ea5e9', '#bae6fd', '#ff4f7b', 'star'],
  ['tp_dash_over',  'dash_sky',   'oversize',   '#38bdf8', '#ffffff', '#ffe047', 'clouds'],
  ['tp_prb_hood',   'pastel_rb',  'hoodie',     '#ff9ee2', '#ffffff', '#a0e7ff', 'pastel_rb'],
  ['tp_prb_tank',   'pastel_rb',  'tank',       '#a0e7ff', '#ff9ee2', '#fff08a', 'pastel_rb'],
  ['tp_tw_sh',      'twilight',   'shirt',      '#e9d5ff', '#ff3fa4', '#3b358c', 'bow'],
  ['tp_tw_hood',    'twilight',   'hoodie',     '#6d28d9', '#d8b4fe', '#ffe066', 'stars'],
  ['tp_tw_vest',    'twilight',   'vest',       '#3b358c', '#ffffff', '#ff3fa4', 'bow'],
  ['tp_pk_tee',     'pinkie',     'tee',        '#ff5ca8', '#ffc7e2', '#5cd6ff', 'balloon'],
  ['tp_pk_hood',    'pinkie',     'hoodie',     '#ff70b8', '#ffe3f1', '#ffffff', 'heart'],
  ['tp_pk_over',    'pinkie',     'oversize',   '#ff85c0', '#ffffff', '#ffe047', 'hearts'],
  ['tp_fl_cd',      'flutter',    'cardigan',   '#fff099', '#ff9ec9', '#72efdd', 'flower'],
  ['tp_fl_pon',     'flutter',    'poncho',     '#fef08a', '#fbcfe8', '#72efdd', 'butterfly'],
  ['tp_ra_bl',      'rarity',     'blouse',     '#ffffff', '#9b5de5', '#38bdf8', 'bow'],
  ['tp_ra_tn',      'rarity',     'turtleneck', '#7c3aed', '#e9d5ff', '#38bdf8', 'diamond'],
  ['tp_aj_sh',      'applejack',  'shirt',      '#f58229', '#fef08a', '#dc2626', 'plaid'],
  ['tp_aj_vest',    'applejack',  'vest',       '#92400e', '#fef9c3', '#e63946', 'plaid'],
  // Принцессы
  ['tp_cel_bl',     'celestia',   'blouse',     '#fff7fc', '#f4c430', '#72efdd', 'sun'],
  ['tp_cel_cd',     'celestia',   'cardigan',   '#f4c430', '#ffffff', '#ff99cc', 'bow'],
  ['tp_cel_pon',    'celestia',   'poncho',     '#ffffff', '#f4c430', '#72efdd', 'sparkle'],
  ['tp_lun_sw',     'luna',       'sweater',    '#1e1b6e', '#64dfdf', '#ffe066', 'moon'],
  ['tp_lun_hood',   'luna',       'hoodie',     '#312e81', '#7b8cde', '#ffe066', 'stars'],
  ['tp_lun_jk',     'luna',       'jacket',     '#17144a', '#64dfdf', '#ffe066', 'star'],
  ['tp_lun_tn',     'luna',       'turtleneck', '#0f172a', '#64dfdf', '#818cf8', 'sparkle'],
  // Тёплая зимняя верхняя одежда: фасоны отличаются кроем, длиной и отделкой.
  ['tp_snow_longpuffer','snow','longpuffer','#eaf8ff','#7dd3fc','#ffffff','quilted'],
  ['tp_snow_longpuffer_pink','pinkie','longpuffer','#ef7eb8','#ffd1e8','#fff8fc','quilted'],
  ['tp_snow_longpuffer_plum','twilight','longpuffer','#6244a1','#d8b4fe','#fff5ff','quilted'],
  ['tp_snow_teddy','choco','furcoat','#b87953','#f3d2af','#fff0dc','fur'],
  ['tp_snow_trench','rarity','parka','#f7f1eb','#9b5de5','#d9f6ff','buttons'],
  ['tp_snow_cape','lavender','wintercape','#9b78c9','#f6eaff','#c9efff','furtrim'],
  ['tp_snow_shortpuffer','dash_sky','ski_jacket','#38bdf8','#ffe047','#ff4f7b','colorblock'],
  ['tp_snow_duffle_teal','lyra','duffle','#2ec49c','#d7fff3','#facc15','toggle'],

  ['tp_snow_furcoat','snow','furcoat','#fff7ef','#d9a8cf','#8bdcf0','fur'],
  ['tp_snow_parkaj','snow','parka','#557b73','#d7edc6','#f3c98b','hoodfur'],
  ['tp_snow_duffle','snow','duffle','#c85b67','#f8dca7','#ffffff','toggle'],
  ['tp_snow_ski','snow','ski_jacket','#4c87d8','#f8f5ff','#ff6b87','colorblock'],
  ['tp_choco_long','choco','longpuffer','#8d583f','#f4d3aa','#fff3df','quilted'],
  ['tp_berry_fur','berry','furcoat','#b83f69','#ffe1ea','#fff7ef','fur'],
  ['tp_aj_parka','applejack','parka','#b65e2d','#f9d47b','#fff0ca','hoodfur'],
  // Большая зимняя палитра для главных героинь и разных характеров.
  ['tp_rb_snowcoat','rainbow','ski_jacket','#27a9db','#ffffff','#ff4f7b','colorblock'],
  ['tp_pk_puffer','pinkie','longpuffer','#ef6ca7','#ffd5e8','#fff9fd','quilted'],
  ['tp_pk_parka','pinkie','parka','#ff8aba','#ffe4f0','#f6c84c','hoodfur'],
  ['tp_tw_puffer','twilight','longpuffer','#6546a5','#c5a4f5','#f8efff','quilted'],
  ['tp_tw_duffle','twilight','duffle','#4c3a88','#efdcff','#ff77b7','toggle'],
  ['tp_fl_parka','flutter','parka','#e8c94a','#fff4c6','#efa1c5','hoodfur'],
  ['tp_ra_fur','rarity','furcoat','#faf7ff','#b58bd6','#7ddcf1','fur'],
  ['tp_lun_long','luna','longpuffer','#242651','#7183d4','#b8f5ff','quilted'],
  ['tp_cad_fur','cadance','furcoat','#f17aaf','#ffe0ef','#ffe18b','fur'],
  ['tp_fh_puffer','flurry','longpuffer','#f5b9dd','#e4d9ff','#c9f5ff','quilted'],
  ['tp_sun_ski','sunset','ski_jacket','#262333','#ff6d32','#ffe047','colorblock'],
  ['tp_tx_duffle','trixie','duffle','#4c46b6','#8fd7f6','#ffe066','toggle'],
  ['tp_st_parka','starlight','parka','#8c48c7','#58d8c2','#f6eaff','hoodfur'],
  ['tp_vn_ski','vinyl','ski_jacket','#202a42','#38bdf8','#e849c8','colorblock'],
  ['tp_dp_duffle','derpy','duffle','#a7b2bf','#fff0a8','#66bfe8','toggle'],
  ['tp_sw_fur','sweetie','furcoat','#f5a9d1','#fff0fa','#cba4ed','fur'],
  ['tp_sc_ski','scootaloo','ski_jacket','#c54bb2','#fb923c','#ffe047','colorblock'],
  ['tp_ab_duffle','applebloom','duffle','#e34b4b','#ffe080','#f8f1d9','toggle'],
  ['tp_ly_parka','lyra','parka','#2bb994','#d8fff0','#f5d34f','hoodfur'],
  ['tp_ch_puffer','chrysalis','longpuffer','#164f55','#2dd4bf','#a3f37a','quilted'],
  ['tp_oc_fur','octavia','furcoat','#566072','#e5e7ef','#e95a98','fur'],
  ['tp_sap_puffer','sapphire','longpuffer','#2767bf','#c9e3ff','#ffffff','quilted'],
  ['tp_berry_parka','berry','parka','#ba3157','#ffdbe5','#fff3e9','hoodfur'],
  ['tp_denim_duffle','denim','duffle','#3b71c4','#dcecff','#ffaf72','toggle'],
  ['tp_peach_fur','peach','furcoat','#ed8c83','#ffe1c8','#fff7df','fur'],
  ['tp_em_puffer','emerald','longpuffer','#149a71','#a9f2d4','#f5de68','quilted'],
  ['tp_lav_cape','lavender','wintercape','#a798da','#f7eaff','#c9efff','furtrim'],
  ['tp_goth_long','gothpink','longpuffer','#22222b','#ea4b98','#ffffff','quilted'],
  ['tp_choco_parka','choco','parka','#80523a','#eecb9c','#fff4e1','hoodfur'],
  ['tp_lemon_ski','lemon','ski_jacket','#e8c90e','#fffbd1','#38af79','colorblock'],
  // Профессии: отдельные предметы одежды тоже лежат в обычном каталоге «Верх».
  ['tp_job_medic','sapphire','doctorcoat','#fbfdff','#b9dff0','#d93445','medical'],
  ['tp_job_police','sapphire','policeuniform','#203c73','#f2c94c','#f8fbff','badge'],
  ['tp_job_fire','sunset','firejacket','#d94032','#ffc941','#fff5d5','rescue'],
  ['tp_job_builder','applejack','builderoverall','#e6a231','#36577c','#fff3bb','tools'],
  ['tp_job_astronaut','galaxy','spacesuit','#f3f6ff','#566eb7','#39d5e8','space'],
  ['tp_job_chef','snow','chefcoat','#fffdf6','#b7c1cf','#d74152','chef'],
  ['tp_job_pilot','dash_sky','pilotuniform','#6fa8c9','#d9e7ff','#e7bd52','pilot'],
  ['tp_job_gardener','emerald','gardeneroverall','#4d9b5c','#aadd77','#fff1b5','flower'],
  ['tp_job_teacher','lavender','cardigan','#a482bd','#f7eaff','#f4bd63','apple'],
  ['tp_job_artist','berry','artistapron','#d85f84','#ffe2e9','#f7cf58','dots'],
  ['tp_cad_bl',     'cadance',    'blouse',     '#ff9ec9', '#ffd166', '#ffffff', 'heart'],

  ['tp_cad_cd',     'cadance',    'cardigan',   '#f9a8d4', '#72efdd', '#ffd166', 'bow'],
  ['tp_fh_hood',    'flurry',     'crophood',   '#fbcfe8', '#67e8f9', '#c084fc', 'hearts'],
  ['tp_sh_vest',    'shining',    'vest',       '#1d4ed8', '#ffffff', '#fbbf24', 'star'],
  // Сансет, Трикси, Старлайт, Винил
  ['tp_sun_jk',     'sunset',     'jacket',     '#262333', '#14b8a6', '#ffe047', 'sun'],
  ['tp_sun_hood',   'sunset',     'hoodie',     '#e6223a', '#ff8c24', '#ffe047', 'sun'],
  ['tp_sun_tee',    'sunset',     'tee',        '#14b8a6', '#ff5d22', '#ffe047', 'sun'],
  ['tp_sun_crop',   'sunset',     'crop',       '#262333', '#ff5d22', '#ffe047', 'star'],
  ['tp_tx_bl',      'trixie',     'blouse',     '#7dd3fc', '#4c46b6', '#fde047', 'bow'],
  ['tp_tx_cd',      'trixie',     'cardigan',   '#4c46b6', '#e0f2fe', '#fde047', 'stars'],
  ['tp_tx_hood',    'trixie',     'hoodie',     '#5b21b6', '#7dd3fc', '#fde047', 'moon'],
  ['tp_tx_pon',     'trixie',     'poncho',     '#4c46b6', '#fde047', '#7dd3fc', 'stars'],
  ['tp_st_sw',      'starlight',  'sweater',    '#a855f7', '#5eead4', '#ffffff', 'swirl'],
  ['tp_st_hood',    'starlight',  'hoodie',     '#7e22ce', '#2dd4bf', '#f3e8ff', 'star'],
  ['tp_st_vest',    'starlight',  'vest',       '#581c87', '#e9d5ff', '#2dd4bf', 'bow'],
  ['tp_vn_jk',      'vinyl',      'jacket',     '#0284c7', '#ffffff', '#a21caf', 'lightning'],
  ['tp_vn_hood',    'vinyl',      'hoodie',     '#1e293b', '#38bdf8', '#a21caf', 'star'],
  ['tp_vn_tee',     'vinyl',      'tee',        '#ffffff', '#0284c7', '#a21caf', 'notes'],
  ['tp_vn_ch',      'vinyl',      'crophood',   '#0284c7', '#c026d3', '#67e8f9', 'lightning'],
  // Дерпи, Меткоискатели, Лира, Кризалис, Октавия
  ['tp_dp_sw',      'derpy',      'sweater',    '#fef08a', '#94a3b8', '#38bdf8', 'bubbles'],
  ['tp_dp_hood',    'derpy',      'hoodie',     '#94a3b8', '#fef08a', '#ffffff', 'bubbles'],
  ['tp_dp_over',    'derpy',      'oversize',   '#f1f5f9', '#94a3b8', '#facc15', 'clouds'],
  ['tp_sw_bl',      'sweetie',    'blouse',     '#f9a8d4', '#e9d5ff', '#ffffff', 'bow'],
  ['tp_sw_sw',      'sweetie',    'sweater',    '#e9d5ff', '#f9a8d4', '#ffffff', 'heart'],
  ['tp_sw_tank',    'sweetie',    'tank',       '#fbcfe8', '#ffffff', '#c084fc', 'hearts'],
  ['tp_sc_hood',    'scootaloo',  'hoodie',     '#c026d3', '#fb923c', '#fde047', 'lightning'],
  ['tp_sc_tee',     'scootaloo',  'tee',        '#fb923c', '#c026d3', '#fde047', 'star'],
  ['tp_sc_crop',    'scootaloo',  'crop',       '#c026d3', '#fde047', '#fb923c', 'lightning'],
  ['tp_ab_tee',     'applebloom', 'tee',        '#fef08a', '#ef4444', '#4ade80', 'apple'],
  ['tp_ab_cd',      'applebloom', 'cardigan',   '#ef4444', '#fef9c3', '#fde047', 'heart'],
  ['tp_ab_sh',      'applebloom', 'shirt',      '#ffffff', '#ef4444', '#fde047', 'plaid'],
  ['tp_ly_sw',      'lyra',       'sweater',    '#2ec49c', '#b8f7e4', '#facc15', 'stripes'],
  ['tp_ly_hood',    'lyra',       'hoodie',     '#14b8a6', '#ffffff', '#facc15', 'star'],
  ['tp_ch_jk',      'chrysalis',  'jacket',     '#1e293b', '#0f766e', '#2dd4bf', 'diamond'],
  ['tp_ch_sw',      'chrysalis',  'sweater',    '#0f766e', '#1e293b', '#5eead4', 'none'],
  ['tp_ch_tn',      'chrysalis',  'turtleneck', '#0f172a', '#2dd4bf', '#a3e635', 'none'],
  ['tp_oc_bl',      'octavia',    'blouse',     '#ffffff', '#334155', '#f43f8e', 'bow'],
  ['tp_oc_vest',    'octavia',    'vest',       '#334155', '#ffffff', '#f43f8e', 'notes'],
  // Классика и новые Gacha-палитры!
  ['tp_sap_bl',     'sapphire',   'blouse',     '#2563eb', '#ffffff', '#93c5fd', 'bow'],
  ['tp_sap_hood',   'sapphire',   'hoodie',     '#2563eb', '#93c5fd', '#ffffff', 'star'],
  ['tp_berry_sw',   'berry',      'sweater',    '#e11d48', '#fda4af', '#ffffff', 'heart'],
  ['tp_denim_jk',   'denim',      'jacket',     '#3b71c4', '#ffffff', '#ff5c77', 'heart'],
  ['tp_snow_sw',    'snow',       'sweater',    '#bae6fd', '#ffffff', '#38bdf8', 'snowflakes'],
  ['tp_snow_pon',   'snow',       'poncho',     '#f0f9ff', '#7dd3fc', '#3b82f6', 'snowflakes'],
  ['tp_gal_over',   'galaxy',     'oversize',   '#1e1b4b', '#e879f9', '#22d3ee', 'sparkle'],
  ['tp_peach_tank', 'peach',      'tank',       '#fb7185', '#fed7aa', '#fef08a', 'cherry'],
  ['tp_em_cd',      'emerald',    'cardigan',   '#10b981', '#ecfdf5', '#fde047', 'flower'],
  ['tp_lav_tn',     'lavender',   'turtleneck', '#c4b5fd', '#ffffff', '#f9a8d4', 'hearts'],
  ['tp_goth_jk',    'gothpink',   'jacket',     '#18181b', '#ff4d9e', '#ffffff', 'star'],
  ['tp_goth_ch',    'gothpink',   'crophood',   '#18181b', '#ff4d9e', '#f472b6', 'chevron'],
  ['tp_choco_vest', 'choco',      'vest',       '#78350f', '#fef3c7', '#f9a8d4', 'bow'],
  ['tp_lemon_crop', 'lemon',      'crop',       '#fde047', '#ffffff', '#4ade80', 'dots'],
  ['tp_hw_bat','halloween','crophood','#312e81','#111827','#a855f7','moon'],
  ['tp_hw_spider','halloween','turtleneck','#111827','#7c3aed','#fb923c','dots'],
  ['tp_hw_skeleton','halloween','shirt','#f3f4f6','#111827','#a855f7','chevron'],
  ['tp_hw_pumpkin','halloween','oversize','#f97316','#166534','#facc15','dots'],
]);

/**
 * 78 вариантов низа — 15 фасонов (mini, pleated, flared, tutu, tiered, midi,
 * maxi, shorts, bermuda, leggings, jeans, pants, joggers, flarepn, overalls)!
 */
export const DU_BOTTOMS = duExpand([
  ['bt_rb_tutu',    'rainbow',    'tutu',     '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['bt_rb_pl',      'rainbow',    'pleated',  '#38bdf8', '#ffffff', '#ff4f7b', 'rainbow'],
  ['bt_rb_leg',     'rainbow',    'leggings', '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['bt_rb_maxi',    'rainbow',    'maxi',     '#ff4f7b', '#ffffff', '#38bdf8', 'rainbow'],
  ['bt_dash_sk',    'dash_sky',   'pleated',  '#38bdf8', '#ff4f7b', '#ffe047', 'lightning'],
  ['bt_dash_sh',    'dash_sky',   'shorts',   '#0ea5e9', '#ffe047', '#ff4f7b', 'stripes'],
  ['bt_dash_ber',   'dash_sky',   'bermuda',  '#0284c7', '#bae6fd', '#ffe047', 'lightning'],
  ['bt_prb_tutu',   'pastel_rb',  'tutu',     '#ff9ee2', '#ffffff', '#a0e7ff', 'pastel_rb'],
  ['bt_prb_midi',   'pastel_rb',  'midi',     '#a0e7ff', '#ff9ee2', '#fff08a', 'ombre'],
  ['bt_tw_sk',      'twilight',   'pleated',  '#3b358c', '#ff3fa4', '#c084fc', 'plaid'],
  ['bt_tw_pn',      'twilight',   'pants',    '#6d28d9', '#d8b4fe', '#ff3fa4', 'stars'],
  ['bt_tw_mini',    'twilight',   'mini',     '#4c1d95', '#ff3fa4', '#ffe066', 'stars'],
  ['bt_pk_tutu',    'pinkie',     'tutu',     '#ff5ca8', '#ffc7e2', '#5cd6ff', 'balloon'],
  ['bt_pk_pn',      'pinkie',     'joggers',  '#ff5ca8', '#ffe3f1', '#ffffff', 'hearts'],
  ['bt_pk_ov',      'pinkie',     'overalls', '#ff70b8', '#ffe047', '#5cd6ff', 'dots'],
  ['bt_fl_tier',    'flutter',    'tiered',   '#ffe066', '#ff9ec9', '#ffffff', 'butterfly'],
  ['bt_fl_maxi',    'flutter',    'maxi',     '#fef08a', '#fbcfe8', '#72efdd', 'flower'],
  ['bt_ra_sk',      'rarity',     'tiered',   '#9b5de5', '#f3e8ff', '#38bdf8', 'diamond'],
  ['bt_ra_flr',     'rarity',     'flarepn',  '#7c3aed', '#38bdf8', '#ffffff', 'sparkle'],
  ['bt_aj_jn',      'applejack',  'jeans',    '#3b71c4', '#f58229', '#e63946', 'apple'],
  ['bt_aj_ov',      'applejack',  'overalls', '#2563eb', '#f59e0b', '#e63946', 'apple'],
  // Принцессы
  ['bt_cel_sk',     'celestia',   'tiered',   '#fff7fc', '#f4c430', '#72efdd', 'sun'],
  ['bt_cel_pn',     'celestia',   'flarepn',  '#ffffff', '#f4c430', '#ff99cc', 'none'],
  ['bt_cel_max',    'celestia',   'maxi',     '#ffffff', '#72efdd', '#f4c430', 'ombre'],
  ['bt_lun_sk',     'luna',       'pleated',  '#1e1b6e', '#64dfdf', '#ffe066', 'moon'],
  ['bt_lun_leg',    'luna',       'leggings', '#17144a', '#64dfdf', '#ffe066', 'stars'],
  ['bt_lun_max',    'luna',       'maxi',     '#0f172a', '#64dfdf', '#ffe066', 'sparkle'],
  ['bt_cad_sk',     'cadance',    'tutu',     '#ff85ba', '#ffd166', '#72efdd', 'hearts'],
  ['bt_cad_pn',     'cadance',    'pants',    '#f9a8d4', '#ffd166', '#ffffff', 'none'],
  ['bt_cad_mid',    'cadance',    'midi',     '#f472b6', '#fde047', '#9b5de5', 'ombre'],
  ['bt_fh_tutu',    'flurry',     'tutu',     '#c4b5fd', '#fbcfe8', '#67e8f9', 'sparkle'],
  ['bt_sh_pn',      'shining',    'pants',    '#1d4ed8', '#fbbf24', '#ffffff', 'none'],
  // Сансет, Трикси, Старлайт, Винил
  ['bt_sun_sk',     'sunset',     'pleated',  '#e6223a', '#ffe047', '#ff5d22', 'sun'],
  ['bt_sun_leg',    'sunset',     'leggings', '#262333', '#ff5d22', '#ffe047', 'stars'],
  ['bt_sun_sh',     'sunset',     'shorts',   '#f97316', '#262333', '#ffe047', 'none'],
  ['bt_sun_mini',   'sunset',     'mini',     '#262333', '#ffe047', '#e6223a', 'sun'],
  ['bt_tx_sk',      'trixie',     'pleated',  '#4c46b6', '#fde047', '#7dd3fc', 'stars'],
  ['bt_tx_leg',     'trixie',     'leggings', '#38bdf8', '#4c46b6', '#fde047', 'stars'],
  ['bt_tx_tutu',    'trixie',     'tutu',     '#5b21b6', '#fde047', '#7dd3fc', 'moon'],
  ['bt_tx_mid',     'trixie',     'midi',     '#3730a3', '#fde047', '#7dd3fc', 'sparkle'],
  ['bt_st_sk',      'starlight',  'pleated',  '#7e22ce', '#2dd4bf', '#e9d5ff', 'swirl'],
  ['bt_st_pn',      'starlight',  'pants',    '#a855f7', '#5eead4', '#ffffff', 'none'],
  ['bt_st_flr',     'starlight',  'flarepn',  '#581c87', '#2dd4bf', '#e9d5ff', 'stars'],
  ['bt_vn_sk',      'vinyl',      'pleated',  '#0284c7', '#a21caf', '#67e8f9', 'lightning'],
  ['bt_vn_jog',     'vinyl',      'joggers',  '#1e293b', '#38bdf8', '#a21caf', 'none'],
  ['bt_vn_sh',      'vinyl',      'shorts',   '#a21caf', '#38bdf8', '#ffffff', 'none'],
  ['bt_vn_ber',     'vinyl',      'bermuda',  '#0f172a', '#38bdf8', '#c026d3', 'notes'],
  // Дерпи, Меткоискатели, Лира, Кризалис, Октавия
  ['bt_dp_sk',      'derpy',      'flared',   '#94a3b8', '#fef08a', '#38bdf8', 'bubbles'],
  ['bt_dp_jn',      'derpy',      'jeans',    '#64748b', '#fef08a', '#38bdf8', 'bubbles'],
  ['bt_dp_ov',      'derpy',      'overalls', '#94a3b8', '#facc15', '#38bdf8', 'clouds'],
  ['bt_sw_sk',      'sweetie',    'tutu',     '#f9a8d4', '#e9d5ff', '#ffffff', 'hearts'],
  ['bt_sw_leg',     'sweetie',    'leggings', '#e9d5ff', '#f9a8d4', '#ffffff', 'dots'],
  ['bt_sc_sh',      'scootaloo',  'shorts',   '#c026d3', '#fde047', '#fb923c', 'lightning'],
  ['bt_sc_jog',     'scootaloo',  'joggers',  '#fb923c', '#c026d3', '#fde047', 'none'],
  ['bt_sc_ber',     'scootaloo',  'bermuda',  '#a21caf', '#fb923c', '#fde047', 'chevron'],
  ['bt_ab_ov',      'applebloom', 'overalls', '#ef4444', '#fde047', '#ffffff', 'apple'],
  ['bt_ab_sk',      'applebloom', 'pleated',  '#dc2626', '#fef08a', '#ffffff', 'plaid'],
  ['bt_ab_sh',      'applebloom', 'shorts',   '#3b82f6', '#ef4444', '#fde047', 'dots'],
  ['bt_ly_sk',      'lyra',       'pleated',  '#2ec49c', '#b8f7e4', '#facc15', 'dots'],
  ['bt_ly_pn',      'lyra',       'pants',    '#14b8a6', '#facc15', '#ffffff', 'none'],
  ['bt_ch_sk',      'chrysalis',  'tiered',   '#1e293b', '#2dd4bf', '#0f766e', 'diamond'],
  ['bt_ch_leg',     'chrysalis',  'leggings', '#0f766e', '#1e293b', '#5eead4', 'none'],
  ['bt_ch_max',     'chrysalis',  'maxi',     '#0f172a', '#2dd4bf', '#a3e635', 'none'],
  ['bt_oc_sk',      'octavia',    'midi',     '#1e293b', '#f43f8e', '#ffffff', 'notes'],
  ['bt_oc_pl',      'octavia',    'pleated',  '#334155', '#ffffff', '#f43f8e', 'none'],
  // Классика и новые Gacha-палитры!
  ['bt_sap_sk',     'sapphire',   'pleated',  '#2563eb', '#93c5fd', '#ffffff', 'none'],
  ['bt_sap_pn',     'sapphire',   'pants',    '#1d4ed8', '#93c5fd', '#ffffff', 'none'],
  ['bt_berry_sk',   'berry',      'pleated',  '#e11d48', '#fda4af', '#ffffff', 'dots'],
  ['bt_denim_jn',   'denim',      'jeans',    '#3b71c4', '#93c5fd', '#f59e0b', 'none'],
  ['bt_denim_flr',  'denim',      'flarepn',  '#2563eb', '#bae6fd', '#fde047', 'stars'],
  ['bt_snow_sk',    'snow',       'flared',   '#bae6fd', '#ffffff', '#38bdf8', 'snowflakes'],
  ['bt_gal_leg',    'galaxy',     'leggings', '#1e1b4b', '#e879f9', '#22d3ee', 'sparkle'],
  ['bt_peach_sh',   'peach',      'shorts',   '#fb7185', '#fed7aa', '#ffffff', 'cherry'],
  ['bt_em_max',     'emerald',    'maxi',     '#10b981', '#a7f3d0', '#fde047', 'flower'],
  ['bt_lav_mid',    'lavender',   'midi',     '#c4b5fd', '#f9a8d4', '#ffffff', 'clouds'],
  ['bt_goth_sk',    'gothpink',   'mini',     '#18181b', '#ff4d9e', '#ffffff', 'plaid'],
  ['bt_choco_pl',   'choco',      'pleated',  '#78350f', '#fde68a', '#f9a8d4', 'plaid'],
  ['bt_lemon_sh',   'lemon',      'shorts',   '#fde047', '#4ade80', '#ffffff', 'dots'],
  // Отдельные профессиональные брюки и комбинезоны.
  ['bt_job_medic','snow','pants','#f7fbff','#b8dff1','#d93445','medical'],
  ['bt_job_police','sapphire','pants','#233d70','#c6d7f1','#f2c94c','none'],
  ['bt_job_fire','sunset','pants','#34343a','#f4b934','#fff4cf','none'],
  ['bt_job_builder','applejack','overalls','#e5a02c','#42617e','#fff0a7','tools'],
  ['bt_job_space','galaxy','pants','#f2f5ff','#7387cc','#4ce0ed','space'],
  ['bt_job_chef','snow','pants','#e4e8ef','#a9b5c5','#ffffff','plaid'],
  ['bt_job_pilot','dash_sky','pants','#526f8f','#b7d8e9','#f2ca64','pilot'],
  ['bt_job_garden','emerald','overalls','#4a9859','#bbdf7c','#fff1b5','flower'],
  ['bt_job_teacher','lavender','jeans','#5b5b87','#d6c7eb','#fff0ad','none'],
  ['bt_job_artist','berry','jeans','#8c5368','#f2b5c7','#f7d36f','dots'],

  ['bt_hw_bat','halloween','flarepn','#111827','#7c3aed','#fb923c','moon'],
  ['bt_hw_tutu','halloween','mini','#6b21a8','#f97316','#facc15','stars'],
  ['bt_hw_skeleton','halloween','pants','#171923','#f8f7ed','#e74c5b','stripes'],
]);

/**
 * 72 пары обуви — 13 фасонов (maryjane, bowflat, sandal, heel, ballet, sneaker,
 * chunky, boots, cowboy, laceboot, tallboot, overknee, furboot)!
 */
export const DU_SHOES = duExpand([
  ['sh_rb_sn',      'rainbow',    'sneaker',  '#ff4f7b', '#ffffff', '#ffe047', 'rainbow'],
  ['sh_rb_tall',    'rainbow',    'tallboot', '#38bdf8', '#ff4f7b', '#ffe047', 'rainbow'],
  ['sh_rb_bow',     'rainbow',    'bowflat',  '#9b5de5', '#ff4f7b', '#ffe047', 'rainbow'],
  ['sh_rb_ch',      'rainbow',    'chunky',   '#ff4f7b', '#ffffff', '#38bdf8', 'rainbow'],
  ['sh_dash_sn',    'dash_sky',   'sneaker',  '#38bdf8', '#ffffff', '#ff4f7b'],
  ['sh_dash_ch',    'dash_sky',   'chunky',   '#0ea5e9', '#ffe047', '#ff4f7b'],
  ['sh_prb_sn',     'pastel_rb',  'sneaker',  '#ff9ee2', '#ffffff', '#a0e7ff'],
  ['sh_prb_bal',    'pastel_rb',  'ballet',   '#ffa6d6', '#a0e7ff', '#ffffff'],
  ['sh_tw_mj',      'twilight',   'maryjane', '#6d28d9', '#ff3fa4', '#ffe066'],
  ['sh_tw_bt',      'twilight',   'tallboot', '#3b358c', '#ff3fa4', '#e9d5ff'],
  ['sh_tw_ok',      'twilight',   'overknee', '#4c1d95', '#ff3fa4', '#ffe066'],
  ['sh_pk_bow',     'pinkie',     'bowflat',  '#ff5ca8', '#5cd6ff', '#ffe047'],
  ['sh_pk_bt',      'pinkie',     'boots',    '#ff479b', '#ffffff', '#5cd6ff'],
  ['sh_pk_bal',     'pinkie',     'ballet',   '#ff70b8', '#ffffff', '#ff2e88'],
  ['sh_fl_sd',      'flutter',    'sandal',   '#ffe066', '#ff9ec9', '#72efdd'],
  ['sh_fl_bt',      'flutter',    'boots',    '#45deb0', '#ffe066', '#ff9ec9'],
  ['sh_fl_fur',     'flutter',    'furboot',  '#fef08a', '#ffffff', '#ff9ec9'],
  ['sh_ra_bt',      'rarity',     'tallboot', '#9b5de5', '#48cae4', '#ffffff'],
  ['sh_ra_mj',      'rarity',     'maryjane', '#7c3aed', '#38bdf8', '#ffffff'],
  ['sh_ra_heel',    'rarity',     'heel',     '#38bdf8', '#ffffff', '#9b5de5'],
  ['sh_aj_cow',     'applejack',  'cowboy',   '#a65e2e', '#f58229', '#e63946'],
  ['sh_aj_cow2',    'applejack',  'cowboy',   '#78350f', '#fbbf24', '#dc2626'],
  // Принцессы
  ['sh_cel_tall',   'celestia',   'tallboot', '#f4c430', '#fff7fc', '#72efdd'],
  ['sh_cel_sd',     'celestia',   'sandal',   '#f4c430', '#ff99cc', '#ffffff'],
  ['sh_cel_heel',   'celestia',   'heel',     '#fff7fc', '#f4c430', '#ff5ca8'],
  ['sh_lun_tall',   'luna',       'tallboot', '#1e1b6e', '#64dfdf', '#ffe066'],
  ['sh_lun_mj',     'luna',       'maryjane', '#312e81', '#ffe066', '#64dfdf'],
  ['sh_lun_ok',     'luna',       'overknee', '#0f172a', '#64dfdf', '#ffe066'],
  ['sh_cad_bow',    'cadance',    'bowflat',  '#ffd166', '#ff7eb6', '#72efdd'],
  ['sh_cad_tall',   'cadance',    'tallboot', '#ff7eb6', '#ffd166', '#72efdd'],
  ['sh_cad_heel',   'cadance',    'heel',     '#ff85ba', '#fde047', '#72efdd'],
  ['sh_fh_bal',     'flurry',     'ballet',   '#fbcfe8', '#c4b5fd', '#67e8f9'],
  ['sh_sh_bt',      'shining',    'tallboot', '#1d4ed8', '#fbbf24', '#ffffff'],
  // Сансет, Трикси, Старлайт, Винил
  ['sh_sun_bt',     'sunset',     'tallboot', '#e6223a', '#ffe047', '#262333'],
  ['sh_sun_sn',     'sunset',     'sneaker',  '#262333', '#ffe047', '#ff5d22'],
  ['sh_sun_boots',  'sunset',     'boots',    '#262333', '#ff5d22', '#ffe047'],
  ['sh_sun_lace',   'sunset',     'laceboot', '#18181b', '#e6223a', '#ffe047'],
  ['sh_tx_tall',    'trixie',     'tallboot', '#4c46b6', '#fde047', '#7dd3fc'],
  ['sh_tx_mj',      'trixie',     'maryjane', '#38bdf8', '#4c46b6', '#fde047'],
  ['sh_tx_ok',      'trixie',     'overknee', '#3730a3', '#fde047', '#7dd3fc'],
  ['sh_st_bt',      'starlight',  'boots',    '#a855f7', '#2dd4bf', '#ffffff'],
  ['sh_st_mj',      'starlight',  'maryjane', '#7e22ce', '#5eead4', '#ffffff'],
  ['sh_vn_sn',      'vinyl',      'sneaker',  '#0284c7', '#ffffff', '#a21caf'],
  ['sh_vn_tall',    'vinyl',      'tallboot', '#1e293b', '#38bdf8', '#a21caf'],
  ['sh_vn_ch',      'vinyl',      'chunky',   '#0f172a', '#67e8f9', '#c026d3'],
  // Дерпи, Меткоискатели, Лира, Кризалис, Октавия
  ['sh_dp_bt',      'derpy',      'boots',    '#facc15', '#94a3b8', '#ffffff'],
  ['sh_dp_sn',      'derpy',      'sneaker',  '#94a3b8', '#fef08a', '#38bdf8'],
  ['sh_sw_bow',     'sweetie',    'bowflat',  '#f9a8d4', '#e9d5ff', '#ffffff'],
  ['sh_sw_mj',      'sweetie',    'maryjane', '#c084fc', '#ffffff', '#f9a8d4'],
  ['sh_sw_bal',     'sweetie',    'ballet',   '#ffffff', '#f9a8d4', '#c084fc'],
  ['sh_sc_sn',      'scootaloo',  'sneaker',  '#c026d3', '#fde047', '#fb923c'],
  ['sh_sc_bt',      'scootaloo',  'boots',    '#fb923c', '#c026d3', '#fde047'],
  ['sh_sc_ch',      'scootaloo',  'chunky',   '#a21caf', '#fb923c', '#fde047'],
  ['sh_ab_mj',      'applebloom', 'maryjane', '#ef4444', '#ffffff', '#fde047'],
  ['sh_ab_cow',     'applebloom', 'cowboy',   '#b45309', '#ef4444', '#fde047'],
  ['sh_ly_sd',      'lyra',       'sandal',   '#2ec49c', '#ffffff', '#facc15'],
  ['sh_ly_sn',      'lyra',       'sneaker',  '#14b8a6', '#ffffff', '#facc15'],
  ['sh_ch_tall',    'chrysalis',  'tallboot', '#1e293b', '#2dd4bf', '#0f766e'],
  ['sh_ch_bt',      'chrysalis',  'boots',    '#0f766e', '#1e293b', '#5eead4'],
  ['sh_ch_ok',      'chrysalis',  'overknee', '#0f172a', '#14b8a6', '#a3e635'],
  ['sh_oc_heel',    'octavia',    'heel',     '#1e293b', '#f43f8e', '#ffffff'],
  // Классика и новые Gacha-палитры!
  ['sh_sap_mj',     'sapphire',   'maryjane', '#2563eb', '#93c5fd', '#ffffff'],
  ['sh_sap_bt',     'sapphire',   'boots',    '#1d4ed8', '#ffffff', '#93c5fd'],
  ['sh_berry_bow',  'berry',      'bowflat',  '#e11d48', '#ffffff', '#ffe066'],
  ['sh_berry_bt',   'berry',      'boots',    '#be123c', '#ffffff', '#fda4af'],
  ['sh_denim_sn',   'denim',      'sneaker',  '#3b71c4', '#ffffff', '#ff5c77'],
  ['sh_snow_fur',   'snow',       'furboot',  '#bae6fd', '#ffffff', '#38bdf8'],
  ['sh_gal_ok',     'galaxy',     'overknee', '#1e1b4b', '#e879f9', '#22d3ee'],
  ['sh_peach_sd',   'peach',      'sandal',   '#fb7185', '#fed7aa', '#fef08a'],
  ['sh_em_heel',    'emerald',    'heel',     '#10b981', '#fde047', '#ffffff'],
  ['sh_goth_lace',  'gothpink',   'laceboot', '#18181b', '#ff4d9e', '#ffffff'],
  ['sh_choco_fur',  'choco',      'furboot',  '#92400e', '#fef3c7', '#f9a8d4'],
  // Профессиональная обувь — отдельно от готовых комплектов.
  ['sh_job_med','snow','laceboot','#ffffff','#d93445','#8fcde8'],
  ['sh_job_police','sapphire','boots','#263d6c','#f2c94c','#f8fbff'],
  ['sh_job_fire','sunset','boots','#292b31','#f5bd38','#fff1ce'],
  ['sh_job_builder','applejack','cowboy','#77502f','#e9a134','#f5d899'],
  ['sh_job_space','galaxy','tallboot','#edf4ff','#6579bb','#45d8e7'],
  ['sh_job_chef','snow','boots','#fffdf8','#c8d0db','#e04654'],
  ['sh_job_pilot','dash_sky','boots','#263a56','#e7bd56','#ffffff'],
  ['sh_job_garden','emerald','boots','#4d6f45','#b7dc79','#fff0b2'],
]);

/** 64 головных убора (вкл. огромный бант Эппл Блум, наушники с кошачьими ушками, панамку, фату, заколку!) */
export const DU_HATS = duExpand([
  ['ht_rb_cap',     'rainbow',    'cap',        '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['ht_rb_uni',     'rainbow',    'unicorn',    '#ffe047', '#ff4f7b', '#38bdf8'],
  ['ht_rb_bow',     'rainbow',    'bow',        '#ff4f7b', '#ffe047', '#38bdf8', 'rainbow'],
  ['ht_dash_ears',  'dash_sky',   'ponyears',   '#38bdf8', '#bae6fd', '#ff4f7b'],
  ['ht_dash_cap',   'dash_sky',   'cap',        '#38bdf8', '#ff4f7b', '#ffe047'],
  ['ht_dash_chp',   'dash_sky',   'cathp',      '#0ea5e9', '#ff4f7b', '#ffe047'],
  ['ht_prb_bow',    'pastel_rb',  'bow',        '#ff9ee2', '#a0e7ff', '#fff08a'],
  ['ht_prb_bkt',    'pastel_rb',  'bucket',     '#a0e7ff', '#ff9ee2', '#fff08a'],
  ['ht_tw_crown',   'twilight',   'crown',      '#facc15', '#ff3fa4', '#8b5cf6'],
  ['ht_tw_ears',    'twilight',   'unicorn',    '#d8b4fe', '#ff3fa4', '#7c3aed'],
  ['ht_tw_clip',    'twilight',   'clipstar',   '#ff3fa4', '#ffe066', '#7c3aed'],
  ['ht_pk_party',   'pinkie',     'party',      '#ff5ca8', '#5cd6ff', '#ffe047'],
  ['ht_pk_ears',    'pinkie',     'ponyears',   '#ff9ec9', '#ffc7e2', '#ff479b'],
  ['ht_pk_bow',     'pinkie',     'bow',        '#ff479b', '#5cd6ff', '#ffffff'],
  ['ht_pk_big',     'pinkie',     'bigbow',     '#ff4d9e', '#ffe047', '#5cd6ff'],
  ['ht_fl_floral',  'flutter',    'floral',     '#ff9ec9', '#ffe066', '#72efdd'],
  ['ht_fl_ears',    'flutter',    'ponyears',   '#fff099', '#ff9ec9', '#72efdd'],
  ['ht_fl_bkt',     'flutter',    'bucket',     '#fef08a', '#ff9ec9', '#ffffff'],
  ['ht_ra_tiara',   'rarity',     'tiara',      '#e2e8f0', '#38bdf8', '#9b5de5'],
  ['ht_ra_sun',     'rarity',     'sunhat',     '#ffffff', '#9b5de5', '#38bdf8'],
  ['ht_ra_ber',     'rarity',     'beret',      '#9b5de5', '#38bdf8', '#ffffff'],
  ['ht_aj_cow',     'applejack',  'cowboy',     '#c67d3b', '#e63946', '#ffe066'],
  ['ht_aj_ears',    'applejack',  'ponyears',   '#ffb86c', '#ffe4b8', '#e63946'],
  // Принцессы
  ['ht_cel_crown',  'celestia',   'crown',      '#f4c430', '#ff5ca8', '#72efdd'],
  ['ht_cel_uni',    'celestia',   'unicorn',    '#f4c430', '#ff99cc', '#ffffff'],
  ['ht_cel_veil',   'celestia',   'veil',       '#f4c430', '#ffffff', '#ff99cc'],
  ['ht_lun_crown',  'luna',       'crown',      '#312e81', '#64dfdf', '#ffe066'],
  ['ht_lun_uni',    'luna',       'unicorn',    '#64dfdf', '#7b8cde', '#1e1b6e'],
  ['ht_lun_veil',   'luna',       'veil',       '#64dfdf', '#312e81', '#ffe066'],
  ['ht_cad_crown',  'cadance',    'crown',      '#ffd166', '#72efdd', '#ff7eb6'],
  ['ht_cad_uni',    'cadance',    'unicorn',    '#ffd166', '#ff7eb6', '#ffc2e0'],
  ['ht_cad_veil',   'cadance',    'veil',       '#ffd166', '#ffe4f2', '#ff7eb6'],
  ['ht_fh_crown',   'flurry',     'tiara',      '#f9a8d4', '#67e8f9', '#c084fc'],
  ['ht_sh_crown',   'shining',    'crown',      '#fbbf24', '#1d4ed8', '#38bdf8'],
  // Второстепенные
  ['ht_sun_band',   'sunset',     'sunband',    '#ffe047', '#ff5d22', '#e6223a'],
  ['ht_sun_uni',    'sunset',     'unicorn',    '#ffe047', '#ff5d22', '#ffe596'],
  ['ht_sun_bow',    'sunset',     'bow',        '#e6223a', '#ffe047', '#262333'],
  ['ht_tx_hat',     'trixie',     'trixie',     '#4c46b6', '#fde047', '#7dd3fc'],
  ['ht_tx_uni',     'trixie',     'unicorn',    '#7dd3fc', '#4c46b6', '#b5e3ff'],
  ['ht_st_uni',     'starlight',  'unicorn',    '#5eead4', '#a855f7', '#f0d9ff'],
  ['ht_st_bow',     'starlight',  'bow',        '#a855f7', '#2dd4bf', '#ffffff'],
  ['ht_vn_hp',      'vinyl',      'headphones', '#0284c7', '#a21caf', '#67e8f9'],
  ['ht_vn_chp',     'vinyl',      'cathp',      '#0f172a', '#38bdf8', '#c026d3'],
  ['ht_vn_uni',     'vinyl',      'unicorn',    '#38bdf8', '#a21caf', '#ffffff'],
  ['ht_dp_cap',     'derpy',      'cap',        '#facc15', '#94a3b8', '#38bdf8'],
  ['ht_dp_ears',    'derpy',      'ponyears',   '#cbd5e1', '#fef08a', '#38bdf8'],
  ['ht_sw_bow',     'sweetie',    'bow',        '#f9a8d4', '#c084fc', '#ffffff'],
  ['ht_sw_uni',     'sweetie',    'unicorn',    '#f9a8d4', '#e9d5ff', '#ffffff'],
  ['ht_sc_cap',     'scootaloo',  'cap',        '#c026d3', '#fb923c', '#fde047'],
  ['ht_sc_ears',    'scootaloo',  'ponyears',   '#fb923c', '#c026d3', '#fde047'],
  ['ht_ab_big',     'applebloom', 'bigbow',     '#ef4444', '#fca5a5', '#ffffff'],
  ['ht_ab_ears',    'applebloom', 'ponyears',   '#fef08a', '#ef4444', '#ffffff'],
  ['ht_ly_uni',     'lyra',       'unicorn',    '#facc15', '#2ec49c', '#c2fae8'],
  ['ht_ly_floral',  'lyra',       'floral',     '#2ec49c', '#facc15', '#ffffff'],
  ['ht_ch_crown',   'chrysalis',  'chrysalis',  '#1e293b', '#2dd4bf', '#84cc16'],
  ['ht_oc_bow',     'octavia',    'bow',        '#f43f8e', '#1e293b', '#ffffff'],
  // Классика и новые
  ['ht_sap_sun',    'sapphire',   'sunhat',     '#2563eb', '#93c5fd', '#ffffff'],
  ['ht_berry_ber',  'berry',      'beret',      '#e11d48', '#ffffff', '#ffe066'],
  ['ht_cat_ears',   'starlight',  'catears',    '#c084fc', '#5eead4', '#ffffff'],
  ['ht_snow_bean',  'snow',       'beanie',     '#7dd3fc', '#ffffff', '#38bdf8'],
  ['ht_snow_trapper','snow','trapper','#80c8eb','#fff','#d94c79'],
  ['ht_pk_pompom','pinkie','pombeanie','#ec68a4','#ffe2ef','#fff'],
  ['ht_tw_pompom','twilight','pombeanie','#6649a9','#e3ceff','#ff73b5'],
  ['ht_rb_trapper','rainbow','trapper','#36a9d8','#ffe047','#ff4f7b'],
  ['ht_fl_earmuffs','flutter','earmuffs','#f1d74a','#fff4c7','#ee9fc4'],
  ['ht_ra_beretwinter','rarity','winterberet','#faf7ff','#9b5de5','#80d9ed'],
  ['ht_aj_ushanka','applejack','ushanka','#b86c37','#f4d097','#fff0cd'],
  ['ht_lun_ushanka','luna','ushanka','#25254d','#7685d7','#b8f6ff'],
  ['ht_cad_pompom','cadance','pombeanie','#ed80b1','#ffe4ef','#f6d66a'],
  ['ht_sun_trapper','sunset','trapper','#33303a','#f36b35','#ffe047'],
  ['ht_st_earmuffs','starlight','earmuffs','#a452cf','#dc7cc4','#5eead4'],
  ['ht_vn_pompom','vinyl','pombeanie','#202a42','#36c5ef','#e84bc0'],
  ['ht_choco_ushanka','choco','ushanka','#87583f','#e5bc8e','#fff2dd'],
  ['ht_lav_earmuffs','lavender','earmuffs','#aa98dc','#f8eaff','#c9efff'],
  ['ht_berry_ushanka','berry','ushanka','#bc3a60','#ffdbe5','#fff6ef'],
  // Профессии: узнаваемые уборы с индивидуальной формой и эмблемами.
  ['ht_job_medcap','snow','nursecap','#ffffff','#d93445','#8fcde8'],
  ['ht_job_police','sapphire','policecap','#233d70','#f2c94c','#f5f8ff'],
  ['ht_job_fire','sunset','firehelmet','#dd4935','#f7b932','#fff2d0'],
  ['ht_job_builder','applejack','hardhat','#f3bd35','#fff0a7','#e87537'],
  ['ht_job_space','galaxy','spacehelmet','#edf5ff','#6acfe7','#6754aa'],
  ['ht_job_chef','snow','cheftoque','#fffdf8','#e7ebf1','#d64b59'],
  ['ht_job_pilot','dash_sky','pilotcap','#273b59','#f2c94c','#f7fbff'],
  // Отдельные головные уборы хэллоуинских наборов.
  ['ht_hw_pirate','halloween','piratehat','#242035','#b73445','#f4c94b'],
  ['ht_hw_ghost','halloween','ghosthood','#f3fbff','#bceaf6','#ad8bf0'],
  ['ht_hw_skeleton','halloween','skullcap','#f7f4e9','#262632','#e84a5a'],


  ['ht_gal_star',   'galaxy',     'starhat',    '#1e1b4b', '#e879f9', '#22d3ee'],
  ['ht_goth_chp',   'gothpink',   'cathp',      '#18181b', '#ff4d9e', '#ffffff'],
  ['ht_choco_ber',  'choco',      'beret',      '#78350f', '#fde68a', '#f9a8d4'],
  ['ht_lemon_clip', 'lemon',      'clipstar',   '#facc15', '#4ade80', '#ffffff'],
  ['ht_hw_witch','halloween','witch','#312e81','#fb923c','#84cc16'],
  ['ht_hw_bat','halloween','bigbow','#111827','#7c3aed','#fb923c'],
  ['ht_hw_vamp','halloween','crown','#7f1d1d','#111827','#ef4444'],
  ['ht_hw_cat','halloween','cathp','#312e81','#111827','#a855f7'],
  ['ht_hw_mummy','halloween','veil','#e5e7eb','#9ca3af','#ffffff'],
]);

/** 54 сумочки (вкл. зайчика, клубничку, корону, нотку!) */
export const DU_BAGS = duExpand([
  ['bg_rb_cloud',   'rainbow',    'cloud',      '#ffffff', '#ff4f7b', '#ffe047'],
  ['bg_rb_star',    'rainbow',    'star',       '#ffe047', '#ff4f7b', '#38bdf8', 'rainbow'],
  ['bg_dash_st',    'dash_sky',   'star',       '#38bdf8', '#ffe047', '#ff4f7b'],
  ['bg_prb_cl',     'pastel_rb',  'cloud',      '#fff0f7', '#ff9ee2', '#a0e7ff'],
  ['bg_tw_star',    'twilight',   'star',       '#ff3fa4', '#d8b4fe', '#ffe066'],
  ['bg_tw_cl',      'twilight',   'book',           '#7c3aed', '#ff3fa4', '#ffe066'],
  ['bg_pk_hr',      'pinkie',     'heart',      '#ff5ca8', '#5cd6ff', '#ffe047'],
  ['bg_pk_cat',     'pinkie',     'cat',        '#ff80be', '#ffffff', '#ff2e88'],
  ['bg_pk_str',     'pinkie',     'strawberry', '#ff3b7f', '#4ade80', '#ffe066'],
  ['bg_fl_bf',      'flutter',    'butterfly',  '#ff9ec9', '#72efdd', '#ffe066'],
  ['bg_fl_bun',     'flutter',    'bunny',      '#ffffff', '#ff9ec9', '#ffe066'],
  ['bg_ra_dm',      'rarity',     'diamond',    '#38bdf8', '#e0f2fe', '#9b5de5'],
  ['bg_ra_cl',      'rarity',     'book',           '#9b5de5', '#ffffff', '#38bdf8'],
  ['bg_aj_ap',      'applejack',  'apple',      '#e63946', '#4ade80', '#f58229'],
  ['bg_cel_sun',    'celestia',   'sun',        '#f4c430', '#fff7fc', '#ff99cc'],
  ['bg_cel_rd',     'celestia',   'round',      '#fff7fc', '#f4c430', '#72efdd'],
  ['bg_cel_cr',     'celestia',   'crown',      '#f4c430', '#ff5ca8', '#72efdd'],
  ['bg_lun_moon',   'luna',       'moon',       '#1e1b6e', '#64dfdf', '#ffe066'],
  ['bg_lun_st',     'luna',       'star',       '#312e81', '#64dfdf', '#ffe066'],
  ['bg_cad_hr',     'cadance',    'heart',      '#72efdd', '#ffd166', '#ff7eb6'],
  ['bg_cad_cl',     'cadance',    'flower',         '#ff7eb6', '#ffd166', '#72efdd'],
  ['bg_fh_bun',     'flurry',     'bunny',      '#fbcfe8', '#c4b5fd', '#67e8f9'],
  ['bg_sh_cr',      'shining',    'crown',      '#1d4ed8', '#fbbf24', '#ffffff'],
  ['bg_sun_sun',    'sunset',     'sun',        '#ff5d22', '#ffe047', '#e6223a'],
  ['bg_sun_cl',     'sunset',     'coffin',         '#262333', '#e6223a', '#ffe047'],
  ['bg_tx_st',      'trixie',     'star',       '#4c46b6', '#fde047', '#7dd3fc'],
  ['bg_tx_moon',    'trixie',     'moon',       '#38bdf8', '#4c46b6', '#fde047'],
  ['bg_st_cat',     'starlight',  'cat',        '#a855f7', '#5eead4', '#ffffff'],
  ['bg_st_cl',      'starlight',  'potion',         '#c084fc', '#2dd4bf', '#ffffff'],
  ['bg_vn_st',      'vinyl',      'star',       '#0284c7', '#67e8f9', '#a21caf'],
  ['bg_vn_cl',      'vinyl',      'cassette',       '#1e293b', '#38bdf8', '#a21caf'],
  ['bg_vn_nt',      'vinyl',      'note',       '#0284c7', '#c026d3', '#67e8f9'],
  ['bg_dp_mail',    'derpy',      'mail',       '#fef08a', '#94a3b8', '#e11d48'],
  ['bg_dp_cl',      'derpy',      'round',      '#94a3b8', '#fef08a', '#38bdf8'],
  ['bg_sw_hr',      'sweetie',    'heart',      '#f9a8d4', '#e9d5ff', '#ffffff'],
  ['bg_sw_rd',      'sweetie',    'round',      '#e9d5ff', '#f9a8d4', '#ffffff'],
  ['bg_sc_st',      'scootaloo',  'star',       '#c026d3', '#fb923c', '#fde047'],
  ['bg_sc_cl',      'scootaloo',  'pumpkin',        '#fb923c', '#c026d3', '#fde047'],
  ['bg_ab_ap',      'applebloom', 'apple',      '#ef4444', '#4ade80', '#fde047'],
  ['bg_ab_str',     'applebloom', 'strawberry', '#ef4444', '#22c55e', '#fef08a'],
  ['bg_ly_fl',      'lyra',       'flower',     '#2ec49c', '#ffffff', '#facc15'],
  ['bg_ly_rd',      'lyra',       'round',      '#14b8a6', '#facc15', '#ffffff'],
  ['bg_ch_dm',      'chrysalis',  'diamond',    '#0f766e', '#2dd4bf', '#1e293b'],
  ['bg_ch_hr',      'chrysalis',  'heart',      '#1e293b', '#2dd4bf', '#84cc16'],
  ['bg_oc_nt',      'octavia',    'note',       '#1e293b', '#f43f8e', '#ffffff'],
  ['bg_sapphire',   'sapphire',   'classic',    '#2563eb', '#93c5fd', '#ffffff'],
  ['bg_sap_hr',     'sapphire',   'heart',      '#3b82f6', '#ffffff', '#ffe066'],
  ['bg_berry_hr',   'berry',      'heart',      '#e11d48', '#ffffff', '#ffe066'],
  ['bg_denim_cl',   'denim',      'classic',    '#3b71c4', '#a8cdfa', '#ff5c77'],
  ['bg_snow_cl',    'snow',       'cloud',      '#e0f2fe', '#7dd3fc', '#ffffff'],
  ['bg_gal_moon',   'galaxy',     'moon',       '#1e1b4b', '#e879f9', '#22d3ee'],
  ['bg_peach_str',  'peach',      'strawberry', '#fb7185', '#4ade80', '#fef08a'],
  ['bg_goth_cat',   'gothpink',   'cat',        '#18181b', '#ff4d9e', '#ffffff'],
  ['bg_choco_bun',  'choco',      'bunny',      '#b45309', '#fde68a', '#f9a8d4'],
  ['bg_hw_pumpkin','halloween','pumpkin','#f97316','#166534','#facc15'],
  ['bg_hw_bat','halloween','bat','#111827','#7c3aed','#fb923c'],
]);

/** 44 ожерелья/бусы */
export const DU_NECKLACES = duExpand([
  ['nk_rb_beads',   'rainbow',    'rainbow',   '#ff4f7b', '#38bdf8', '#ffe047'],
  ['nk_dash_bolt',  'dash_sky',   'pendant_s', '#38bdf8', '#ffe047', '#ff4f7b'],
  ['nk_prb_beads',  'pastel_rb',  'pastel_rb', '#ff9ee2', '#a0e7ff', '#fff08a'],
  ['nk_tw_star',    'twilight',   'pendant_s', '#ff3fa4', '#7c3aed', '#ffe066'],
  ['nk_pk_beads',   'pinkie',     'beads',     '#ff5ca8', '#ffe047', '#5cd6ff'],
  ['nk_fl_fl',      'flutter',    'flowers',   '#ff9ec9', '#72efdd', '#ffe066'],
  ['nk_ra_tr',      'rarity',     'triple',    '#9b5de5', '#38bdf8', '#ffffff'],
  ['nk_aj_bd',      'applejack',  'bandana',   '#e63946', '#ffffff', '#f58229'],
  ['nk_cel_roy',    'celestia',   'royal',     '#f4c430', '#ff5ca8', '#72efdd'],
  ['nk_cel_pl',     'celestia',   'pearls',    '#ffffff', '#f4c430', '#ff99cc'],
  ['nk_lun_roy',    'luna',       'royal',     '#312e81', '#64dfdf', '#ffe066'],
  ['nk_lun_st',     'luna',       'pendant_s', '#64dfdf', '#1e1b6e', '#ffe066'],
  ['nk_cad_roy',    'cadance',    'royal',     '#ffd166', '#72efdd', '#ff7eb6'],
  ['nk_cad_hr',     'cadance',    'pendant_h', '#ffd166', '#72efdd', '#ff7eb6'],
  ['nk_fh_hr',      'flurry',     'pendant_h', '#f9a8d4', '#67e8f9', '#c084fc'],
  ['nk_sh_roy',     'shining',    'royal',     '#1d4ed8', '#fbbf24', '#ffffff'],
  ['nk_sun_ch',     'sunset',     'choker',    '#262333', '#ffe047', '#e6223a'],
  ['nk_sun_st',     'sunset',     'pendant_s', '#ff5d22', '#ffe047', '#e6223a'],
  ['nk_tx_st',      'trixie',     'pendant_s', '#fde047', '#4c46b6', '#7dd3fc'],
  ['nk_tx_lay',     'trixie',     'layered',   '#fde047', '#7dd3fc', '#4c46b6'],
  ['nk_st_lay',     'starlight',  'layered',   '#a855f7', '#5eead4', '#ffffff'],
  ['nk_st_st',      'starlight',  'pendant_s', '#2dd4bf', '#a855f7', '#ffffff'],
  ['nk_vn_ch',      'vinyl',      'choker',    '#0284c7', '#67e8f9', '#a21caf'],
  ['nk_vn_lay',     'vinyl',      'layered',   '#38bdf8', '#a21caf', '#ffffff'],
  ['nk_dp_bd',      'derpy',      'beads',     '#fef08a', '#94a3b8', '#38bdf8'],
  ['nk_sw_pl',      'sweetie',    'pearls',    '#f9a8d4', '#e9d5ff', '#ffffff'],
  ['nk_sw_ch',      'sweetie',    'choker',    '#f9a8d4', '#ffffff', '#c084fc'],
  ['nk_sc_ch',      'scootaloo',  'choker',    '#c026d3', '#fde047', '#fb923c'],
  ['nk_sc_bd',      'scootaloo',  'bandana',   '#fb923c', '#fde047', '#c026d3'],
  ['nk_ab_ch',      'applebloom', 'choker',    '#ef4444', '#fef08a', '#ffffff'],
  ['nk_ly_pl',      'lyra',       'pearls',    '#2ec49c', '#ffffff', '#facc15'],
  ['nk_ly_st',      'lyra',       'pendant_s', '#facc15', '#2ec49c', '#ffffff'],
  ['nk_ch_roy',     'chrysalis',  'royal',     '#1e293b', '#2dd4bf', '#84cc16'],
  ['nk_ch_dm',      'chrysalis',  'pendant_d', '#2dd4bf', '#0f766e', '#84cc16'],
  ['nk_oc_bow',     'octavia',    'choker',    '#ffffff', '#f43f8e', '#1e293b'],
  ['nk_sapphire',   'sapphire',   'pearls',    '#3b82f6', '#ffffff', '#93c5fd'],
  ['nk_berry_hr',   'berry',      'pendant_h', '#ffffff', '#e11d48', '#ffe066'],
  ['nk_denim_bd',   'denim',      'bandana',   '#3b71c4', '#ffffff', '#ff5c77'],
  ['nk_snow_tr',    'snow',       'triple',    '#7dd3fc', '#ffffff', '#38bdf8'],
  ['nk_gal_lay',    'galaxy',     'layered',   '#e879f9', '#22d3ee', '#1e1b4b'],
  ['nk_em_fl',      'emerald',    'flowers',   '#10b981', '#fde047', '#ffffff'],
  ['nk_goth_ch',    'gothpink',   'choker',    '#18181b', '#ff4d9e', '#ffffff'],
  ['nk_lav_pl',     'lavender',   'pearls',    '#c4b5fd', '#f9a8d4', '#ffffff'],
  ['nk_choco_pl',   'choco',      'pearls',    '#fde68a', '#78350f', '#f9a8d4'],
]);

/** 44 пары серёжек */
export const DU_EARRINGS = duExpand([
  ['er_rb_star',    'rainbow',    'star',    '#ff4f7b', '#ffe047'],
  ['er_rb_heart',   'rainbow',    'heart',   '#38bdf8', '#ff4f7b'],
  ['er_dash_bolt',  'dash_sky',   'star',    '#ffe047', '#38bdf8'],
  ['er_prb_bow',    'pastel_rb',  'bow',     '#ff9ee2', '#a0e7ff'],
  ['er_tw_star',    'twilight',   'star',    '#ff3fa4', '#7c3aed'],
  ['er_pk_hr',      'pinkie',     'heart',   '#ff5ca8', '#5cd6ff'],
  ['er_fl_fl',      'flutter',    'flower',  '#ff9ec9', '#ffe066'],
  ['er_ra_dm',      'rarity',     'diamond', '#38bdf8', '#9b5de5'],
  ['er_aj_ch',      'applejack',  'cherry',  '#e63946', '#4ade80'],
  ['er_cel_dm',     'celestia',   'diamond', '#f4c430', '#ff5ca8'],
  ['er_cel_st',     'celestia',   'star',    '#f4c430', '#72efdd'],
  ['er_lun_moon',   'luna',       'moon',    '#64dfdf', '#ffe066'],
  ['er_lun_st',     'luna',       'star',    '#ffe066', '#312e81'],
  ['er_cad_hr',     'cadance',    'heart',   '#72efdd', '#ffd166'],
  ['er_cad_dm',     'cadance',    'diamond', '#ff7eb6', '#ffd166'],
  ['er_fh_hr',      'flurry',     'heart',   '#f9a8d4', '#67e8f9'],
  ['er_sh_st',      'shining',    'star',    '#fbbf24', '#1d4ed8'],
  ['er_sun_hp',     'sunset',     'hoop',    '#ff5d22', '#ffe047'],
  ['er_sun_st',     'sunset',     'star',    '#ffe047', '#e6223a'],
  ['er_tx_st',      'trixie',     'star',    '#fde047', '#4c46b6'],
  ['er_tx_moon',    'trixie',     'moon',    '#7dd3fc', '#fde047'],
  ['er_st_st',      'starlight',  'star',    '#2dd4bf', '#a855f7'],
  ['er_st_dm',      'starlight',  'diamond', '#c084fc', '#5eead4'],
  ['er_vn_st',      'vinyl',      'star',    '#38bdf8', '#a21caf'],
  ['er_vn_hp',      'vinyl',      'hoop',    '#a21caf', '#67e8f9'],
  ['er_dp_pr',      'derpy',      'pearl',   '#fef08a', '#94a3b8'],
  ['er_sw_hr',      'sweetie',    'heart',   '#f9a8d4', '#e9d5ff'],
  ['er_sw_bow',     'sweetie',    'bow',     '#c084fc', '#f9a8d4'],
  ['er_sc_st',      'scootaloo',  'star',    '#c026d3', '#fb923c'],
  ['er_ab_ch',      'applebloom', 'cherry',  '#ef4444', '#22c55e'],
  ['er_ly_fl',      'lyra',       'flower',  '#2ec49c', '#facc15'],
  ['er_ly_dm',      'lyra',       'diamond', '#facc15', '#2ec49c'],
  ['er_ch_dm',      'chrysalis',  'diamond', '#2dd4bf', '#1e293b'],
  ['er_ch_hr',      'chrysalis',  'heart',   '#0f766e', '#84cc16'],
  ['er_oc_pr',      'octavia',    'pearl',   '#ffffff', '#f43f8e'],
  ['er_sapphire',   'sapphire',   'pearl',   '#2563eb', '#93c5fd'],
  ['er_berry_ch',   'berry',      'cherry',  '#e11d48', '#22c55e'],
  ['er_denim_hp',   'denim',      'hoop',    '#3b71c4', '#ffffff'],
  ['er_snow_dm',    'snow',       'diamond', '#bae6fd', '#ffffff'],
  ['er_gal_moon',   'galaxy',     'moon',    '#e879f9', '#22d3ee'],
  ['er_peach_fl',   'peach',      'flower',  '#fb7185', '#fef08a'],
  ['er_goth_hp',    'gothpink',   'hoop',    '#ff4d9e', '#18181b'],
  ['er_em_dm',      'emerald',    'diamond', '#10b981', '#fde047'],
  ['er_lemon_bow',  'lemon',      'bow',     '#facc15', '#4ade80'],
]);

/** 72 аксессуара (5 подслотов: glasses, back, hand, neck, socks — надеваются одновременно!) */
export const DU_ACCESSORIES = duExpandAcc([
  // Очки (glasses)
  ['ac_gl_vn',      'vinyl',      'glasses', 'visor',      '#1e1b4b', '#c026d3'],
  ['ac_gl_rb',      'rainbow',    'glasses', 'star',       '#ff4f7b', '#ffe047'],
  ['ac_gl_dash',    'dash_sky',   'glasses', 'cool',       '#ff4f7b', '#38bdf8'],
  ['ac_gl_sun',     'sunset',     'glasses', 'cool',       '#e6223a', '#ffe047'],
  ['ac_gl_heart',   'pinkie',     'glasses', 'heart',      '#ff479b', '#ffc2e0'],
  ['ac_gl_tw',      'twilight',   'glasses', 'round',      '#2e2b6b', '#e9d5ff'],
  ['ac_gl_rarity',  'rarity',     'glasses', 'round',      '#9b5de5', '#bae6fd'],
  ['ac_gl_blue',    'sapphire',   'glasses', 'round',      '#2563eb', '#bfdbfe'],
  ['ac_gl_sc',      'scootaloo',  'glasses', 'cool',       '#c026d3', '#fb923c'],
  ['ac_gl_goth',    'gothpink',   'glasses', 'visor',      '#18181b', '#ff4d9e'],
  ['ac_gl_oc',      'octavia',    'glasses', 'round',      '#1e293b', '#f1f5f9'],
  ['ac_gl_fl',      'flutter',    'glasses', 'heart',      '#ff9ec9', '#fef08a'],
  // Крылья, плащи и рюкзачки (back)
  ['ac_bk_tx',      'trixie',     'back',    'trixiecape', '#4c46b6', '#fde047'],
  ['ac_bk_rb',      'rainbow',    'back',    'pegasus',    '#ff4f7b', '#38bdf8', null, 'rainbow'],
  ['ac_bk_dash',    'dash_sky',   'back',    'pegasus',    '#7dd3fc', '#0284c7'],
  ['ac_bk_fl',      'flutter',    'back',    'pegasus',    '#fff099', '#f59e0b'],
  ['ac_bk_tw',      'twilight',   'back',    'pegasus',    '#d8b4fe', '#7c3aed'],
  ['ac_bk_cel',     'celestia',   'back',    'pegasus',    '#ffffff', '#f4c430'],
  ['ac_bk_cel_cp',  'celestia',   'back',    'cape',       '#fff7fc', '#f4c430'],
  ['ac_bk_lun',     'luna',       'back',    'pegasus',    '#312e81', '#64dfdf'],
  ['ac_bk_lun_cp',  'luna',       'back',    'cape',       '#1e1b6e', '#ffe066'],
  ['ac_bk_cad',     'cadance',    'back',    'pegasus',    '#ffc2e0', '#9b5de5'],
  ['ac_bk_fh',      'flurry',     'back',    'pegasus',    '#fbcfe8', '#67e8f9'],
  ['ac_bk_sun',     'sunset',     'back',    'pegasus',    '#ff8c24', '#e6223a'],
  ['ac_bk_dp',      'derpy',      'back',    'pegasus',    '#cbd5e1', '#64748b'],
  ['ac_bk_sc',      'scootaloo',  'back',    'pegasus',    '#fb923c', '#c026d3'],
  ['ac_bk_ch',      'chrysalis',  'back',    'wings',      '#2dd4bf', '#0f766e'],
  ['ac_bk_wing_r',  'pinkie',     'back',    'wings',      '#ff85ba', '#ffc7e2'],
  ['ac_bk_wing_rb', 'pastel_rb',  'back',    'wings',      '#7de8ff', '#ff9ee2'],
  ['ac_bk_wing_em', 'emerald',    'back',    'wings',      '#34d399', '#fde047'],
  ['ac_bk_bat_ln',  'luna',       'back',    'batwings',   '#1e1b6e', '#64dfdf'],
  ['ac_bk_bat_gp',  'gothpink',   'back',    'batwings',   '#18181b', '#ff4d9e'],
  ['ac_bk_cape_b',  'sapphire',   'back',    'cape',       '#2563eb', '#93c5fd'],
  ['ac_bk_cape_sn', 'snow',       'back',    'cape',       '#bae6fd', '#ffffff'],
  ['ac_bk_cape_gl', 'galaxy',     'back',    'trixiecape', '#1e1b4b', '#e879f9'],
  ['ac_bk_bp_pk',   'pinkie',     'back',    'backpack',   '#ff5ca8', '#ffe047'],
  ['ac_bk_bp_tw',   'twilight',   'back',    'backpack',   '#7c3aed', '#ff3fa4'],
  ['ac_bk_bp_ab',   'applebloom', 'back',    'backpack',   '#ef4444', '#fef08a'],
  // В левую руку (hand)
  ['ac_hd_bal_pk',  'pinkie',     'hand',    'balloon',    '#ff5ca8', '#5cd6ff', '#ffe047'],
  ['ac_hd_bal_rb',  'rainbow',    'hand',    'balloon',    '#ff4f7b', '#4cd964', '#38bdf8'],
  ['ac_hd_wand_tx', 'trixie',     'hand',    'wand',       '#4c46b6', '#fde047'],
  ['ac_hd_wand_cl', 'celestia',   'hand',    'sunwand',    '#f4c430', '#ff5ca8'],
  ['ac_hd_wand_ln', 'luna',       'hand',    'moonwand',   '#64dfdf', '#1e1b6e'],
  ['ac_hd_wand_r',  'cadance',    'hand',    'wand',       '#ffd166', '#ff5ca8'],
  ['ac_hd_wand_tw', 'twilight',   'hand',    'wand',       '#c084fc', '#ff3fa4'],
  ['ac_hd_wand_st', 'starlight',  'hand',    'wand',       '#2dd4bf', '#a855f7'],
  ['ac_hd_wand_b',  'sapphire',   'hand',    'wand',       '#93c5fd', '#2563eb'],
  ['ac_hd_muffin',  'derpy',      'hand',    'muffin',     '#d97706', '#fef08a', '#3b82f6'],
  ['ac_hd_bouquet', 'flutter',    'hand',    'bouquet',    '#ff85ba', '#ffe066'],
  ['ac_hd_gtr_sun', 'sunset',     'hand',    'guitar',     '#e6223a', '#ffe047', '#262333'],
  ['ac_hd_gtr_rd',  'dash_sky',   'hand',    'guitar',     '#38bdf8', '#ff4f7b', '#ffe047'],
  ['ac_hd_apple',   'applejack',  'hand',    'apple',      '#e63946', '#4ade80', '#78350f'],
  ['ac_hd_book',    'twilight',   'hand',    'book',       '#5b21b6', '#fde047', '#ff3fa4'],
  ['ac_hd_ice',     'pinkie',     'hand',    'icecream',   '#ff70b8', '#f59e0b', '#72efdd'],
  ['ac_hd_mic',     'vinyl',      'hand',    'mic',        '#0284c7', '#c026d3', '#e2e8f0'],
  ['ac_hd_teddy',   'sweetie',    'hand',    'teddy',      '#b45309', '#fde68a', '#ff5ca8'],
  // Шарфики (neck)
  ['ac_hd_scarf',   'berry',      'neck',    'scarf',      '#e11d48', '#ffffff'],
  ['ac_nk_rb',      'rainbow',    'neck',    'scarf',      '#ff4f7b', '#ffe047', null, 'rainbow'],
  ['ac_nk_dp',      'derpy',      'neck',    'scarf',      '#facc15', '#38bdf8'],
  ['ac_nk_tx',      'trixie',     'neck',    'scarf',      '#4c46b6', '#fde047'],
  ['ac_nk_snow',    'snow',       'neck',    'scarf',      '#7dd3fc', '#ffffff'],
  // Профессии: предметы надеваются отдельно и остаются в обычном каталоге аксессуаров.
  ['ac_job_stethoscope','snow','neck','stethoscope','#34465c','#d93445','#92d8e9'],
  ['ac_job_radio','sapphire','hand','radio','#263c62','#5cd6ff','#f2c94c'],
  ['ac_job_oxygen','galaxy','back','oxygenpack','#dfe8f7','#566eb7','#48d7e9'],
  ['ac_job_toolbelt','applejack','neck','toolbelt','#8b552c','#f4b831','#f8e5ae'],
  ['ac_job_medkit','snow','hand','medkit','#f8fbff','#d93445','#78c8e4'],
  ['ac_job_hammer','applejack','hand','hammer','#8b552c','#9ba7b2','#f4b831'],
  ['ac_job_ladle','snow','hand','ladle','#c8d1db','#8b552c','#d93445'],
  ['ac_job_palette','berry','hand','palette','#b86b4b','#ffd36e','#4b82d8'],
  ['ac_job_brush','berry','hand','paintbrush','#8b552c','#f06ca8','#a9d7f2'],
  ['ac_job_chalk','lavender','hand','chalk','#fffaf2','#9b72c5','#ffe066'],
  ['ac_job_trowel','emerald','hand','trowel','#8b552c','#aeb9c3','#4f8a55'],
  ['ac_job_extinguisher','sunset','hand','extinguisher','#d93445','#f4b831','#f8fbff'],
  ['ac_job_tablet','galaxy','hand','tablet','#263c62','#50c5e8','#f2c94c'],
  // Варежки: надеваются парой как предмет для рук.
  ['ac_mittens_snow','snow','hand','mittens','#79b9e8','#f8fdff','#d946ef','snowflakes'],
  ['ac_mittens_berry','berry','hand','mittens','#c83c61','#ffe2e8','#fff8f0','hearts'],
  ['ac_mittens_aj','applejack','hand','mittens','#db762e','#ffe083','#fff4d6','plaid'],
  ['ac_mittens_mint','lyra','hand','mittens','#2bb994','#d6fff0','#facc15','stripes'],
  ['ac_mittens_lav','lavender','hand','mittens','#9b78c9','#f1e6ff','#d5f8ff','stars'],
  ['ac_mittens_choco','choco','hand','mittens','#8d583f','#f2d0ab','#fff1dd','dots'],
  ['ac_mittens_rainbow','rainbow','hand','mittens','#ff4f7b','#ffe047','#38bdf8','rainbow'],
  ['ac_mittens_lilac','lavender','hand','mittens','#8d67c6','#d6c8fa','#fff0fd','stars'],
  ['ac_mittens_coral','peach','hand','mittens','#e96968','#ffd0ae','#fff4d8','dots'],
  ['ac_mittens_navy','luna','hand','mittens','#2a3877','#8de2ef','#fff2a6','moon'],
  ['ac_mittens_sunshine','lemon','hand','mittens','#e6b928','#fff2a1','#63c98d','stripes'],
  ['ac_mittens_rose','pinkie','hand','mittens','#e958a0','#ffc5df','#fff3fb','hearts'],
  ['ac_mittens_ice','snow','hand','mittens','#79cde8','#effcff','#5e92d7','snowflakes'],
  ['ac_mittens_emerald','emerald','hand','mittens','#198e66','#a5ecc9','#fff0a6','dots'],
  ['ac_mittens_plum','galaxy','hand','mittens','#57338d','#d787eb','#64d8e8','stars'],
  ['ac_mittens_rainbow2','pastel_rb','hand','mittens','#f6a5ce','#fff2a0','#8adcf2','pastel_rb'],
  ['ac_winter_scarf_long','snow','neck','scarf','#c64c77','#fff0f5','#7dd3fc','stripes'],

  ['ac_nk_aj',      'applejack',  'neck',    'scarf',      '#f58229', '#fef08a'],
  // Гольфы (socks)
  ['ac_sk_rb',      'rainbow',    'socks',   'socks',      '#ffffff', '#ff4f7b', null, 'rainbow'],
  ['ac_sk_white',   'pinkie',     'socks',   'lace',       '#ffffff', '#ff70b8'],
  ['ac_sk_stripe',  'dash_sky',   'socks',   'socks',      '#ffffff', '#38bdf8'],
  ['ac_sk_tw',      'twilight',   'socks',   'socks',      '#e9d5ff', '#ff3fa4'],
  ['ac_sk_sun',     'sunset',     'socks',   'socks',      '#262333', '#ff5d22'],
  ['ac_sk_st',      'starlight',  'socks',   'lace',       '#ffffff', '#2dd4bf'],
  ['ac_sk_tx',      'trixie',     'socks',   'socks',      '#4c46b6', '#fde047'],
  ['ac_sk_goth',    'gothpink',   'socks',   'socks',      '#18181b', '#ff4d9e'],
  ['ac_sk_sw',      'sweetie',    'socks',   'lace',       '#fbcfe8', '#c084fc'],
  ['ac_sk_oc',      'octavia',    'socks',   'lace',       '#ffffff', '#334155'],
  ['ac_hw_wings','halloween','back','batwings','#111827','#7c3aed','#fb923c'],
  ['ac_hw_broom','halloween','hand','wand','#78350f','#a855f7','#fb923c'],
  ['ac_hw_mask','halloween','glasses','visor','#111827','#84cc16','#a855f7'],
  ['ac_hw_cape','halloween','back','cape','#312e81','#7c3aed','#fb923c'],
  ['ac_hw_sword','halloween','hand','sword','#cbd5e1','#b77932','#e54a52'],
  ['ac_hw_spooky_cape','halloween','back','cape','#f1f5f9','#94a3b8','#a78bfa'],
  ['ac_hw_pirate_eye','halloween','glasses','piratepatch','#171923','#b73445','#f4c94b'],

]);

export const DU_UNIFORMS = Object.freeze([
  {id:'medic',label:'Врач',emoji:'🩺',color:'#46a9d8',outfit:{top:'tp_job_medic',bottom:'bt_job_medic',shoes:'sh_job_med',hat:'ht_job_medcap',accessory:{neck:'ac_job_stethoscope',hand:'ac_job_medkit'},bg:'hospital'}}, 
  {id:'police',label:'Полицейский',emoji:'👮',color:'#3656a5',outfit:{top:'tp_job_police',bottom:'bt_job_police',shoes:'sh_job_police',hat:'ht_job_police',accessory:{hand:'ac_job_radio'},bg:'police_station'}},
  {id:'firefighter',label:'Пожарный',emoji:'🚒',color:'#e25a35',outfit:{top:'tp_job_fire',bottom:'bt_job_fire',shoes:'sh_job_fire',hat:'ht_job_fire',accessory:{back:'ac_job_oxygen',hand:'ac_job_extinguisher'},bg:'fire_station'}}, 
  {id:'chef',label:'Повар',emoji:'👩‍🍳',color:'#d65d78',outfit:{top:'tp_job_chef',bottom:'bt_job_chef',shoes:'sh_job_chef',hat:'ht_job_chef',accessory:{hand:'ac_job_ladle'},bg:'kitchen'}}, 
  {id:'builder',label:'Строитель',emoji:'👷',color:'#e7a72f',outfit:{top:'tp_job_builder',bottom:'bt_job_builder',shoes:'sh_job_builder',hat:'ht_job_builder',accessory:{neck:'ac_job_toolbelt',hand:'ac_job_hammer'},bg:'construction_site'}}, 
  {id:'astronaut',label:'Космонавт',emoji:'🚀',color:'#60459a',outfit:{top:'tp_job_astronaut',bottom:'bt_job_space',shoes:'sh_job_space',hat:'ht_job_space',accessory:{back:'ac_job_oxygen',hand:'ac_job_tablet'},bg:'lunar_surface'}}, 
  {id:'teacher',label:'Учитель',emoji:'📚',color:'#9a72c5',outfit:{dress:'dr_ra_ball',shoes:'sh_oc_heel',bag:'bg_tw_cl',accessory:{hand:'ac_job_chalk'},bg:'school'}}, 
  {id:'gardener',label:'Садовник',emoji:'🌱',color:'#55a76c',outfit:{top:'tp_job_gardener',bottom:'bt_job_garden',shoes:'sh_job_garden',hat:'ht_fl_bkt',accessory:{hand:'ac_job_trowel'},bg:'garden_plot'}}, 
  {id:'artist',label:'Художник',emoji:'🎨',color:'#d3659b',outfit:{top:'tp_job_artist',bottom:'bt_job_artist',shoes:'sh_pk_bt',hat:'ht_ra_ber',accessory:{hand:'ac_job_palette',hand2:'ac_job_brush'},bg:'art_studio'}}, 
  {id:'pilot',label:'Пилот',emoji:'✈️',color:'#477ca8',outfit:{top:'tp_job_pilot',bottom:'bt_job_pilot',shoes:'sh_job_pilot',hat:'ht_job_pilot',bg:'airport'}},
]);

export const DU_CATALOG_MAP = Object.freeze({
  hair: DU_HAIRS,
  dress: DU_DRESSES,
  top: DU_TOPS.filter(x => !['jacket','poncho','longpuffer','furcoat','parka','duffle','ski_jacket','wintercape'].includes(x.style)),
  bottom: DU_BOTTOMS,
  shoes: DU_SHOES,
  mittens: DU_ACCESSORIES.filter(x => x.style === 'mittens'),
  hat: DU_HATS,
  outerwear: DU_TOPS.filter(x => ['jacket','poncho','longpuffer','furcoat','parka','duffle','ski_jacket','wintercape'].includes(x.style)),
  uniforms: DU_UNIFORMS,
  bag: DU_BAGS,
  necklace: DU_NECKLACES,
  earrings: DU_EARRINGS,
  accessory: DU_ACCESSORIES,
});

export const DU_PRESETS = Object.freeze([
  {id:'witch', label:'Ведьмочка', set:'halloween', dress:'dr_hw_witch', hat:'ht_hw_witch', hair:'hair_hw_witch', hairColor:'hc_st', skin:'sk_witch', bg:'haunted'},
  {id:'vampire', label:'Вампирша', set:'halloween', dress:'dr_hw_vamp', hat:'ht_hw_vamp', hair:'hair_hw_vampire', hairColor:'hc_ra', skin:'sk_vamp', bg:'moonlit'},
  {id:'zombie', label:'Зомби', set:'halloween', dress:'dr_hw_zombie', hat:'ht_hw_mummy', hair:'hair_hw_zombie', hairColor:'hc_green', skin:'sk_zombie', bg:'spooky_forest'},
  {id:'mummy', label:'Мумия', set:'halloween', dress:'dr_hw_mummy', hat:'ht_hw_mummy', hair:'hair_hw_mummy', hairColor:'hc_ice', skin:'sk_ghost', bg:'haunted'},
  {id:'bat', label:'Летучая мышь', set:'halloween', top:'tp_hw_bat', bottom:'bt_hw_bat', hat:'ht_hw_bat', hair:'hair_dash', hairColor:'hc_bkpk', bg:'moonlit'},
  {id:'pumpkin', label:'Тыквочка', set:'halloween', dress:'dr_hw_kitty', hat:'ht_hw_cat', bag:'bg_hw_pumpkin', hair:'hair_pinkie', hairColor:'hc_pcgd', bg:'pumpkin'},
  {id:'pirate',label:'Пиратка',set:'halloween',dress:'dr_hw_pirate',hat:'ht_hw_pirate',shoes:'sh_goth_lace',hair:'hair_dash',accessory:{hand:'ac_hw_sword',glasses:'ac_hw_pirate_eye'},bg:'haunted'},
  {id:'ghost',label:'Привидение',set:'halloween',dress:'dr_hw_ghost',hat:'ht_hw_ghost',shoes:'sh_snow_fur',hair:'hair_hw_mummy',hairColor:'hc_ice',skin:'sk_ghost',accessory:{back:'ac_hw_spooky_cape'},bg:'haunted'},
  {id:'skeleton',label:'Скелет',set:'halloween',top:'tp_hw_skeleton',bottom:'bt_hw_skeleton',hat:'ht_hw_skeleton',shoes:'sh_goth_lace',hair:'hair_hw_mummy',hairColor:'hc12',bg:'moonlit'},
  {id:'blackcat',label:'Чёрная кошка',set:'halloween',dress:'dr_hw_catgirl',hat:'ht_hw_cat',shoes:'sh_goth_lace',hair:'hair_hw_bat',hairColor:'hc_bkpk',bg:'spooky_forest'},
]);

export function duCreateDefaultOutfit() {
  return {
    bg: 'boutique',
    skin: 'sk1',
    eye: '#2563eb',
    hairColor: 'hc1',
    hair: 'hair_waves',
    dress: 'dr_sapphire',
    top: null,
    bottom: null,
    shoes: 'sh_sap_mj',
    hat: null,
    bag: null,
    necklace: null,
    earrings: null,
    accessory: { glasses: null, back: null, hand: null, neck: null, socks: null },
  };
}
