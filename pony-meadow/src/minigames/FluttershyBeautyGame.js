// =====================================================================
//  Салон красоты Флаттершай — полностью переработанная мини-игра.
//  Сцена: розовый салон, большое зеркало с лампочками, туалетный столик,
//  крупный портрет для макияжа и отдельный крупный план руки для маникюра.
//  Интерфейс: вкладки «Макияж / Маникюр», панель инструментов слева,
//  панель стилей и цветов справа (снизу на вертикальных экранах),
//  анимированные инструменты, блёстки, отмена/повтор, «Сюрприз», фото-режим.
// =====================================================================
import { FBX_SALON_BG } from './beautySalonBg.js';
import {
  BEAUTY_FULL_PALETTE, BEAUTY_EYE_COLORS, BEAUTY_HAIR_CHOICES, BEAUTY_HAIR_COLOR_DATA,
  BEAUTY_HAIR_COLORS, BEAUTY_HAIR_LABELS, BEAUTY_HAIR_LEGACY,
  BEAUTY_HAIR_MODE, BEAUTY_HAIR_STYLE, BEAUTY_TONE_COLOR_DATA, BEAUTY_TONE_COLORS,
} from './BeautySalonStyleAdapter.js';

const FBX_STORE = 'fluttershy_beauty_v3';
const FBX_NS = 'http://www.w3.org/2000/svg';

const FBX_CATS = {
  makeup: ['tone', 'eyes', 'brows', 'shadow', 'liner', 'lashes', 'blush', 'lips', 'hair', 'earrings', 'necklace'],
  manicure: ['shape', 'length', 'polish', 'art', 'rings', 'bracelets'],
};

const FBX_CHOICES = {
  tone: ['porcelain', 'peach', 'honey', 'warm', 'sunny'],
  eyes: ['natural'],
  brows: ['soft', 'arched', 'straight', 'bold', 'feathered', 'rounded', 'angled', 'tapered'],
  shadow: ['none', 'rose', 'lilac', 'sunset', 'mint', 'smoke', 'glitter', 'halo', 'cutcrease', 'duochrome'],
  liner: ['none', 'soft', 'wing', 'double', 'puppy', 'graphic', 'siren', 'glitter'],
  lashes: ['natural', 'flutter', 'doll', 'drama', 'wispy', 'cat', 'lower', 'star'],
  blush: ['none', 'soft', 'draped', 'doll', 'sun', 'freckles', 'berry', 'highlight'],
  lips: ['natural', 'gloss', 'satin', 'matte', 'berry', 'coral'],
  hair: BEAUTY_HAIR_CHOICES,
  earrings: ['none', 'stud', 'hoop', 'drop', 'flower', 'star', 'heart', 'pearl', 'butterfly', 'chandelier'],
  necklace: ['none', 'pearl', 'heart', 'choker', 'flower', 'chain', 'ribbon', 'star', 'layered', 'collar', 'gem', 'butterfly', 'lariat'],
  shape: ['round', 'oval', 'almond', 'square', 'stiletto'],
  length: ['short', 'medium', 'long', 'xlong'],
  polish: ['cream', 'gloss', 'matte', 'satin', 'glitter', 'french', 'ombre', 'chrome', 'jelly', 'cateye', 'marble', 'holo', 'shimmer', 'velvet'],
  art: ['none', 'flower', 'heart', 'star', 'french', 'sparkle', 'butterfly', 'apple', 'cherry', 'strawberry', 'crystal', 'rhinestones', 'moon', 'rainbow', 'cloud', 'snowflake', 'lightning', 'leaf', 'balloon', 'candy', 'music', 'paw', 'bow', 'dots', 'stripes', 'leopard'],
  rings: ['none', 'gold', 'pearl', 'heart', 'gem', 'double', 'twist', 'flower', 'star', 'butterfly', 'crown', 'moon', 'bow', 'eternity'],
  bracelets: ['none', 'gold', 'pearl', 'charm', 'ribbon', 'bangle', 'beads', 'chain', 'cuff', 'friendship', 'tennis', 'hearts', 'flowers', 'butterfly', 'watch', 'spiral'],
};

const FBX_DEFAULT = {
  tone: 'peach', toneColor: '#f7cfb3',
  eyes: 'natural', eyesColor: '#5fbca0',
  brows: 'soft', browsColor: '#d98bb0',
  shadow: 'none', shadowColor: '#ee8ab4',
  liner: 'none', linerColor: '#3a2c3f',
  lashes: 'natural', lashesColor: '#2c2230',
  blush: 'soft', blushColor: '#f08aa0',
  lips: 'natural', lipsColor: '#e8869a',
  hair: 'hair_flutter', hairColor: '#f7b5d2',
  earrings: 'none', earringsColor: '#e8c462',
  necklace: 'none', necklaceColor: '#e8c462',
  shape: 'almond', length: 'medium', polish: 'cream', polishColor: '#f28fb0',
  art: 'none', artColor: '#ffffff',
  rings: 'none', ringsColor: '#b38be6',
  bracelets: 'none', braceletsColor: '#e8c462',
};

// Варианты, которые сами задают цвет (выбор варианта = выбор оттенка).
const FBX_PRESET = {
  tone: { porcelain: '#fde3cf', peach: '#f7cfb3', honey: '#e9b48c', warm: '#c98a63', sunny: '#fdeeb0' },
  shadow: { rose: '#ee8ab4', lilac: '#b28ae0', sunset: '#f5a25d', mint: '#86cdb4', smoke: '#7a6a92', sparkle: '#f3c55a' },
  lips: { natural: '#e8869a', berry: '#a3325f', coral: '#f7786a' },
};

const FBX_METAL = ['#e8c462', '#dfe3ea', '#f4b6c8', '#9ad6f4', '#b38be6', '#7ed9b4', '#ff7f9f'];
const FBX_PALETTE = {
  tone: BEAUTY_TONE_COLORS,
  eyes: BEAUTY_EYE_COLORS,
  hair: BEAUTY_HAIR_COLORS,
  brows: BEAUTY_FULL_PALETTE, lashes: BEAUTY_FULL_PALETTE, liner: BEAUTY_FULL_PALETTE,
  shadow: BEAUTY_FULL_PALETTE, blush: BEAUTY_FULL_PALETTE, lips: BEAUTY_FULL_PALETTE,
  earrings: BEAUTY_FULL_PALETTE, necklace: BEAUTY_FULL_PALETTE, rings: BEAUTY_FULL_PALETTE, bracelets: BEAUTY_FULL_PALETTE,
  polish: BEAUTY_FULL_PALETTE, art: BEAUTY_FULL_PALETTE,
};

const FBX_TITLE = {
  tone: 'Тон кожи', eyes: 'Цвет глаз', brows: 'Брови', shadow: 'Тени', liner: 'Подводка', lashes: 'Ресницы', blush: 'Румяна',
  lips: 'Губы', hair: 'Причёска', earrings: 'Серьги', necklace: 'Ожерелье',
  shape: 'Форма', length: 'Длина', polish: 'Лак', art: 'Дизайн', rings: 'Кольца', bracelets: 'Браслеты',
};
const FBX_HINT = {
  tone: 'Пуховка с пудрой — нежный цвет лица', eyes: 'Выбери оттенок радужки', brows: 'Карандаш для бровей', shadow: 'Кисточка и палетка теней',
  liner: 'Тонкая линия или кошачья стрелка', lashes: 'Тушь для пушистых ресниц', blush: 'Мягкая кисть для румян',
  lips: 'Помада и блеск', hair: 'Расчёска и причёски', earrings: 'Сверкающие серьги', necklace: 'Украшение на шею',
  shape: 'Пилочка для ногтей', length: 'Выбери длину ногтей', polish: 'Цвет и покрытие лака', art: 'Рисунки на ноготках', rings: 'Колечко на пальчик',
  bracelets: 'Браслет на запястье',
};
const FBX_LABEL = {
  tone: { porcelain: 'Фарфор', peach: 'Персик', honey: 'Мёд', warm: 'Карамель', sunny: 'Солнышко' },
  eyes: { natural: 'Натуральный' },
  brows: { soft: 'Мягкие', arched: 'Дугой', straight: 'Прямые', bold: 'Яркие', feathered: 'Пушистые', rounded: 'Округлые', angled: 'Излом', tapered: 'Тонкий хвостик' },
  shadow: { none: 'Без теней', rose: 'Розовые', lilac: 'Сирень', sunset: 'Закат', mint: 'Мята', smoke: 'Дымка', sparkle: 'Блёстки', halo: 'Гало', cutcrease: 'Разрез складки', duochrome: 'Дуохром' },
  liner: { none: 'Без', soft: 'Тонкая', wing: 'Стрелка', double: 'Двойная', puppy: 'Щенячья', graphic: 'Графичная', siren: 'Лисья', glitter: 'С блёстками' },
  lashes: { natural: 'Естеств.', flutter: 'Пушистые', doll: 'Кукольные', drama: 'Драма', wispy: 'Лучики', cat: 'Кошачьи', lower: 'Нижние', star: 'Звёздные' },
  blush: { none: 'Без', soft: 'Нежные', draped: 'Скулы', doll: 'Куколка', sun: 'Солнышко', freckles: 'Веснушки', berry: 'Ягодные', highlight: 'Сияние' },
  lips: { natural: 'Нюд', gloss: 'Блеск', satin: 'Сатин', matte: 'Матовые', berry: 'Ягодка', coral: 'Коралл' },
  hair: BEAUTY_HAIR_LABELS,
  earrings: { none: 'Без', stud: 'Гвоздики', hoop: 'Кольца', drop: 'Капли', flower: 'Цветы', star: 'Звёзды', heart: 'Сердечки', pearl: 'Жемчуг', butterfly: 'Бабочки', chandelier: 'Люстры' },
  necklace: { none: 'Без', pearl: 'Жемчуг', heart: 'Сердце', choker: 'Чокер', flower: 'Цветок', chain: 'Цепочка', ribbon: 'Бант', star: 'Звезда', layered: 'Два ряда', collar: 'Воротничок', gem: 'Подвеска', butterfly: 'Бабочка', lariat: 'Лариат' },
  shape: { round: 'Круглые', oval: 'Овал', almond: 'Миндаль', square: 'Квадрат', stiletto: 'Стилет' },
  length: { short: 'Короткие', medium: 'Средние', long: 'Длинные', xlong: 'Очень длинные' },
  polish: { cream: 'Крем', gloss: 'Глянец', matte: 'Матовый', satin: 'Сатин', glitter: 'Блёстки', french: 'Френч', ombre: 'Омбре', chrome: 'Хром', jelly: 'Желе', cateye: 'Кошачий глаз', marble: 'Мрамор', holo: 'Голография', shimmer: 'Перламутр', velvet: 'Бархат' },
  art: { none: 'Без', flower: 'Цветы', heart: 'Сердечки', star: 'Звёзды', french: 'Улыбка', sparkle: 'Искры', butterfly: 'Бабочки', apple: 'Яблочки', cherry: 'Вишенки', strawberry: 'Клубнички', crystal: 'Кристаллы', rhinestones: 'Стразы', moon: 'Луна', rainbow: 'Радуга', cloud: 'Облака', snowflake: 'Снежинки', lightning: 'Молнии', leaf: 'Листочки', balloon: 'Шарики', candy: 'Конфеты', music: 'Ноты', paw: 'Лапки', bow: 'Бантики', dots: 'Горошек', stripes: 'Полоски', leopard: 'Леопард' },
  rings: { none: 'Без', gold: 'Ободок', pearl: 'Жемчуг', heart: 'Сердце', gem: 'Кристалл', double: 'Двойное', twist: 'Плетёное', flower: 'Цветок', star: 'Звезда', butterfly: 'Бабочка', crown: 'Корона', moon: 'Луна', bow: 'Бантик', eternity: 'Дорожка' },
  bracelets: { none: 'Без', gold: 'Браслеты', pearl: 'Жемчуг', charm: 'Подвески', ribbon: 'Лента', bangle: 'Жёсткий ободок', beads: 'Разноцветные бусины', chain: 'Цепочка', cuff: 'Манжета', friendship: 'Дружба', tennis: 'Теннисный', hearts: 'Сердечки', flowers: 'Цветочки', butterfly: 'Бабочка', watch: 'Часы', spiral: 'Спираль' },
};

// Окно предпросмотра (в координатах модели 480×560) для карточек вариантов.
const FBX_CROP = {
  tone: '110 120 260 260', brows: '140 172 96 96', shadow: '134 196 110 110', liner: '134 206 104 104',
  lashes: '132 200 108 108', blush: '118 246 144 144', lips: '192 330 96 96', hair: '20 6 440 440',
  earrings: '74 278 100 100', necklace: '158 398 164 164',
  shape: '184 46 76 76', length: '184 46 76 76', polish: '184 46 76 76', art: '184 46 76 76', rings: '236 190 92 92', bracelets: '146 420 190 190',
};

// Точки работы инструмента (координаты модели) и вид инструмента.
const FBX_TOOL = {
  tone: ['puff', 312, 318], brows: ['pencil', 190, 212], shadow: ['brush', 186, 236], liner: ['liner', 170, 246],
  lashes: ['mascara', 174, 244], blush: ['brush', 176, 316], lips: ['lipstick', 248, 380], hair: ['comb', 330, 150],
  earrings: ['wand', 121, 336], necklace: ['wand', 240, 466],
  shape: ['file', 222, 70], length: ['file', 222, 70], polish: ['polish', 224, 82], art: ['polish', 224, 88], rings: ['wand', 282, 236], bracelets: ['wand', 240, 500],
};

// Расположение модели на сцене (viewBox сцены 700×860).
const FBX_FACE_T = { x: 14, y: -20, s: 1.4 };
const FBX_HAND_T = { x: 34, y: 48, s: 1.45 };

const FBX_ICON = {
  eyes: '<path d="M4 24Q13 11 24 11T44 24Q33 37 24 37T4 24Z" fill="#fff" stroke="#71536a" stroke-width="2.5"/><circle cx="24" cy="24" r="9" fill="#55b99d" stroke="#287b69" stroke-width="2"/><circle cx="24" cy="24" r="4.3" fill="#332b37"/><circle cx="21" cy="21" r="2.5" fill="#fff"/>',
  tone: '<rect x="14" y="17" width="20" height="26" rx="6" fill="#f6c9a8" stroke="#b9826b" stroke-width="2"/><rect x="18.5" y="6" width="11" height="12" rx="2.5" fill="#c08bd6" stroke="#8a5ca0" stroke-width="2"/><path d="M19 24v10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>',
  brows: '<g transform="rotate(-38 24 24)"><rect x="5" y="19.5" width="29" height="9" rx="2" fill="#a0704c" stroke="#6d4a33" stroke-width="2"/><path d="M10 22h18" stroke="#d5a06f" stroke-width="2"/><path d="M34 19.5l10 4.5-10 4.5z" fill="#f3d2a8" stroke="#6d4a33" stroke-width="2" stroke-linejoin="round"/><path d="M40.5 22.4l3.5 1.6-3.5 1.6z" fill="#4a3226"/></g>',
  shadow: '<rect x="5" y="10" width="38" height="28" rx="7" fill="#fff" stroke="#c78aa8" stroke-width="2"/><circle cx="15.5" cy="19" r="5" fill="#ee8ab4"/><circle cx="32.5" cy="19" r="5" fill="#b28ae0"/><circle cx="15.5" cy="29" r="5" fill="#f5a25d"/><circle cx="32.5" cy="29" r="5" fill="#86cdb4"/><circle cx="24" cy="24" r="2.5" fill="#f3c55a"/>',
  liner: '<g transform="rotate(-40 24 24)"><rect x="6" y="19" width="22" height="10" rx="3" fill="#ee8ab4" stroke="#b5557f" stroke-width="2"/><rect x="27" y="20" width="10" height="8" fill="#2c2230"/><path d="M37 20.5l8 3.5-8 3.5z" fill="#2c2230"/></g>',
  lashes: '<path d="M6 27 Q24 11 42 27 Q24 41 6 27Z" fill="#fff" stroke="#5a4660" stroke-width="2"/><circle cx="24" cy="27" r="7.5" fill="#5fb59b"/><circle cx="24" cy="27" r="3.6" fill="#2a2430"/><circle cx="21.5" cy="24.5" r="1.8" fill="#fff"/><path d="M9 21 6 15M15.5 16.5l-2.4-5.6M24 14.5V8.5M32.5 16.5l2.4-5.6M39 21l3-6" stroke="#3a2c40" stroke-width="2.6" stroke-linecap="round"/>',
  blush: '<circle cx="21" cy="27" r="15" fill="#fff" stroke="#d48aa6" stroke-width="2"/><circle cx="21" cy="27" r="10.5" fill="#f39ab0"/><path d="M14 24q4-4.5 9-2.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/><g transform="rotate(35 38 14)"><rect x="35.5" y="4" width="5" height="16" rx="2.5" fill="#c08bd6"/><path d="M34 20h9l-1 6q-3.5 3-7 0z" fill="#fbe3d6" stroke="#cfa996" stroke-width="1.5"/></g>',
  lips: '<rect x="15.5" y="27" width="17" height="17" rx="2.5" fill="#e8c462" stroke="#b8923a" stroke-width="2"/><rect x="18" y="19" width="12" height="9" fill="#f3dc8e" stroke="#b8923a" stroke-width="2"/><path d="M19 19V10q0-4.5 5-5.5l6 4V19z" fill="#e2557c" stroke="#a8345a" stroke-width="2" stroke-linejoin="round"/><path d="M22 11v6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>',
  hair: '<rect x="5" y="13" width="38" height="10" rx="5" fill="#f59ac0" stroke="#c5638e" stroke-width="2"/><path d="M10 23v14M15 23v14M20 23v14M25 23v14M30 23v14M35 23v14M40 23v10" stroke="#c5638e" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="18" r="2" fill="#fff" opacity=".7"/>',
  earrings: '<circle cx="24" cy="9" r="4" fill="#e8c462" stroke="#b8923a" stroke-width="2"/><path d="M24 13v6" stroke="#b8923a" stroke-width="2"/><path d="M24 19Q13 32 24 43Q35 32 24 19Z" fill="#9ad6f4" stroke="#4f9cc2" stroke-width="2"/><path d="M20.5 30q1.5-4 4.5-4.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  necklace: '<path d="M7 9Q24 40 41 9" fill="none" stroke="#e8c462" stroke-width="2.5"/><g fill="#fff6e4" stroke="#d6b36a" stroke-width="1.3"><circle cx="10" cy="15" r="3"/><circle cx="14.5" cy="22" r="3"/><circle cx="33.5" cy="22" r="3"/><circle cx="38" cy="15" r="3"/></g><path d="M24 44q-10-7-6-12q3.5-3.5 6 .8q2.5-4.3 6-.8q4 5-6 12z" fill="#f17aa6" stroke="#c34d7c" stroke-width="1.6"/>',
  length: '<path d="M10 36h28" stroke="#c99382" stroke-width="4" stroke-linecap="round"/><path d="M15 30V18M24 30V11M33 30V4" stroke="#f28fb0" stroke-width="5" stroke-linecap="round"/>',
  shape: '<path d="M13 44V22Q13 5 24 5Q35 5 35 22V44Z" fill="#fbe0d3" stroke="#c99382" stroke-width="2"/><path d="M16.5 25Q16.5 9 24 9Q31.5 9 31.5 25V31Q24 34.5 16.5 31Z" fill="#f28fb0" stroke="#c45a80" stroke-width="2"/><path d="M20 15q2-3 4-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  polish: '<rect x="18" y="3" width="12" height="15" rx="2.5" fill="#5f5066"/><path d="M12 23q0-6 6-6h12q6 0 6 6v15q0 6-6 6H18q-6 0-6-6z" fill="#e04a7b" stroke="#a02e58" stroke-width="2"/><path d="M17 23v12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
  art: '<path d="M24 4l5.6 11.6 12.7 1.8-9.2 9 2.2 12.6L24 33.1l-11.3 5.9 2.2-12.6-9.2-9 12.7-1.8z" fill="#ffd36e" stroke="#e0a43a" stroke-width="2" stroke-linejoin="round"/><circle cx="39" cy="39" r="4.5" fill="#ff9ec4"/><circle cx="9" cy="39" r="3" fill="#a8e6ff"/>',
  rings: '<ellipse cx="24" cy="31" rx="13" ry="11" fill="none" stroke="#e8c462" stroke-width="4.5"/><path d="M24 6l8 7.5-8 9.5-8-9.5z" fill="#b38be6" stroke="#7d58b8" stroke-width="2" stroke-linejoin="round"/><path d="M21 12l3-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  bracelets: '<ellipse cx="24" cy="24" rx="18" ry="9" fill="none" stroke="#e8c462" stroke-width="5"/><ellipse cx="24" cy="24" rx="18" ry="9" fill="none" stroke="#fff3c4" stroke-width="1.4"/><path d="M24 33v4" stroke="#d6b36a" stroke-width="1.6"/><path d="M24 44q-7-5-4.5-8.5q2.3-2.3 4.5.6q2.2-2.9 4.5-.6q2.5 3.5-4.5 8.5z" fill="#ff8fb5"/>',
};
const FBX_UI = {
  close: '<path d="M7 7l10 10M17 7 7 17"/>',
  undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -5)"/>',
  redo: '<path d="m15 7 5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -5)"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6.2A11 11 0 0 1 12 6c6 0 10 6 10 6a16 16 0 0 1-3 3.6M6.2 6.3C3.5 8.1 2 12 2 12s4 6 10 6c1.1 0 2.1-.2 3-.5"/>',
  makeup: '<path d="M9 21V11h6v10z"/><path d="M10 11V6l4-3v8"/>',
  manicure: '<path d="M8 21v-9q0-7 4-7t4 7v9"/><path d="M10 12q0-4 2-4t2 4v2q-2 1-4 0z"/>',
};

/** Разные весёлые надписи для фото-режима салона: [крупный заголовок, подпись]. */
const FBX_PHOTO_PHRASES = [
  ['Ты настоящая красавица!', 'Флаттершай в восторге ✨'],
  ['Какая красота!', 'Глаз не отвести 💖'],
  ['Просто королева!', 'Тебе очень идёт 👑'],
  ['Волшебный образ!', 'Флаттершай рада за тебя 🦋'],
  ['Неотразимо!', 'Макияж и ноготки — супер 💅'],
  ['Ты сияешь!', 'Настоящая звёздочка 🌟'],
  ['Ах, как мило!', 'Улыбка — твоё украшение 😊'],
  ['Ты чудо!', 'Флаттершай в восторге 🦋'],
];

const fbxIcon = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true">${FBX_ICON[id] || ''}</svg>`;
const fbxUi = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true">${FBX_UI[id] || ''}</svg>`;

function fbxMix(hex, t) {
  const n = parseInt(String(hex || '#cccccc').slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const tgt = t > 0 ? 255 : 0, a = Math.min(1, Math.abs(t));
  r = Math.round(r + (tgt - r) * a); g = Math.round(g + (tgt - g) * a); b = Math.round(b + (tgt - b) * a);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const fbxR = (v) => Math.round(v * 10) / 10;
const fbxStar = (r, r2 = r * 0.45, n = 5) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r2 : r;
    d += (i ? 'L' : 'M') + fbxR(Math.cos(a) * rr) + ' ' + fbxR(Math.sin(a) * rr);
  }
  return d + 'Z';
};
const fbxHeart = (s = 1) => `M0 ${fbxR(6 * s)}C${fbxR(-9 * s)} ${fbxR(0)} ${fbxR(-9 * s)} ${fbxR(-7 * s)} ${fbxR(-4.5 * s)} ${fbxR(-7.5 * s)}C${fbxR(-2 * s)} ${fbxR(-7.8 * s)} 0 ${fbxR(-5.5 * s)} 0 ${fbxR(-4 * s)}C0 ${fbxR(-5.5 * s)} ${fbxR(2 * s)} ${fbxR(-7.8 * s)} ${fbxR(4.5 * s)} ${fbxR(-7.5 * s)}C${fbxR(9 * s)} ${fbxR(-7 * s)} ${fbxR(9 * s)} 0 0 ${fbxR(6 * s)}Z`;
const fbxFlower = (r, c, mid = '#ffe27a') => {
  let o = '';
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180;
    o += `<circle cx="${fbxR(Math.cos(a) * r)}" cy="${fbxR(Math.sin(a) * r)}" r="${fbxR(r * 0.72)}" fill="${c}"/>`;
  }
  return o + `<circle r="${fbxR(r * 0.55)}" fill="${mid}"/>`;
};
const fbxButterfly = (s, c1, c2) => `<g transform="scale(${s})"><path d="M0 0C-6-14-22-16-20-4C-19 3-8 4 0 0Z" fill="${c1}" stroke="${fbxMix(c1, -0.3)}" stroke-width="1.2"/><path d="M0 0C6-14 22-16 20-4C19 3 8 4 0 0Z" fill="${c1}" stroke="${fbxMix(c1, -0.3)}" stroke-width="1.2"/><path d="M0 1C-5 4-14 9-11 15C-8 19-2 10 0 1Z" fill="${c2}" stroke="${fbxMix(c2, -0.3)}" stroke-width="1.2"/><path d="M0 1C5 4 14 9 11 15C8 19 2 10 0 1Z" fill="${c2}" stroke="${fbxMix(c2, -0.3)}" stroke-width="1.2"/><path d="M0-6V12" stroke="#6b4a6e" stroke-width="2.4" stroke-linecap="round"/></g>`;

export class FluttershyBeautyGame {
  constructor({ sound, onClose } = {}) {
    this.sound = sound;
    this.onClose = onClose;
    this.mode = 'makeup';
    this.cat = 'tone';
    this.opened = false;
    this.photo = false;
    this.photoClean = false;
    this.photoPhrase = 0;
    this._photoPhraseUsed = false;
    this.history = [];
    this.future = [];
    this.particles = [];
    this.tool = null;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(FBX_STORE) || '{}') || {}; } catch { saved = {}; }
    this.state = { ...FBX_DEFAULT, ...saved };
    // Migrate legacy salon hair names while preserving existing saved styles and colors.
    if (!BEAUTY_HAIR_STYLE[this.state.hair]) this.state.hair = BEAUTY_HAIR_LEGACY[this.state.hair] || 'hair_long';
    this._key = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (!this.photo) this.close();
      else if (this.photoClean) this._setPhotoClean(false);
      else this._setPhoto(false);
    };
    this._tick = this._tick.bind(this);
  }

  open() {
    if (this.opened) return;
    this.opened = true;
    this._build();
    this.root.classList.add('fbx-open');
    this._setPhoto(false);
    this.render();
    window.addEventListener('keydown', this._key);
    this._hint('Привет! Я Флаттершай 🦋 Выбери инструмент слева, а стиль и цвет — в панели.', 4200);
  }

  close() {
    if (!this.opened) return;
    this.opened = false;
    this.root.classList.remove('fbx-open');
    window.removeEventListener('keydown', this._key);
    this._save();
    this.onClose?.();
  }

  _snd(name, ...args) { try { this.sound?.[name]?.(...args); } catch { /* звук не обязателен */ } }

  // ------------------------------------------------------------------ DOM
  _build() {
    if (this.root) return;
    const r = document.createElement('div');
    r.className = 'fbx';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Салон красоты Флаттершай');
    r.innerHTML = `<style>${this._css()}</style>
      <div class="fbx-bg" style="background-image:url('${FBX_SALON_BG}')"></div>
      <div class="fbx-ui">
        <header class="fbx-top">
          <button class="fbx-btn fbx-btn-close" data-action="close" aria-label="Закрыть" title="Закрыть">${fbxUi('close')}</button>
          <div class="fbx-title"><span class="fbx-title-ico">${fbxButterfly(0.62, '#f7a8cb', '#ffe28a').replace('<g ', '<svg viewBox="-24 -20 48 40" aria-hidden="true"><g ').replace(/<\/g>$/, '</g></svg>')}</span><span class="fbx-title-txt">Салон Флаттершай</span></div>
          <div class="fbx-modes" role="tablist">
            <button class="fbx-mode" data-mode="makeup" role="tab">${fbxIcon('lips')}<span>Макияж</span></button>
            <button class="fbx-mode" data-mode="manicure" role="tab">${fbxIcon('polish')}<span>Маникюр</span></button>
          </div>
          <div class="fbx-actions">
            <button class="fbx-btn" data-action="undo" aria-label="Отменить" title="Отменить">${fbxUi('undo')}</button>
            <button class="fbx-btn" data-action="redo" aria-label="Повторить" title="Повторить">${fbxUi('redo')}</button>
            <button class="fbx-btn" data-action="random" aria-label="Сюрприз" title="Сюрприз!">${fbxUi('dice')}</button>
            <button class="fbx-btn" data-action="reset" aria-label="Смыть всё" title="Смыть всё">${fbxUi('reset')}</button>
            <button class="fbx-done" data-action="photo">${fbxUi('camera')}<span>Готово!</span></button>
          </div>
        </header>
        <nav class="fbx-rail" aria-label="Инструменты"></nav>
        <section class="fbx-stage">
          <svg class="fbx-scene" viewBox="0 0 700 860" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Образ Флаттершай">
            ${this._sceneDefs()}
            <g class="fbx-mirror">${this._mirror()}</g>
            <g class="fbx-mani-bg">${this._maniBg()}</g>
            <g class="fbx-model"></g>
            <g class="fbx-counter">${this._counter()}</g>
            <g class="fbx-fx"></g>
          </svg>
          <div class="fbx-bubble" aria-live="polite"></div>
          <div class="fbx-toast"></div>
        </section>
        <aside class="fbx-panel">
          <div class="fbx-panel-head"><div class="fbx-panel-ico"></div><div><h2 class="fbx-panel-title"></h2><p class="fbx-panel-hint"></p></div></div>
          <div class="fbx-sec-title">Стиль</div>
          <div class="fbx-opts"></div>
          <div class="fbx-colors-wrap"><div class="fbx-sec-title">Цвет</div><div class="fbx-colors"></div></div>
        </aside>
      </div>
      <div class="fbx-photo">
        <div class="fbx-confetti"></div>
        <div class="fbx-banner"><b>Ты настоящая красавица!</b><span>Флаттершай в восторге ✨</span></div>
        <div class="fbx-photo-tools">
          <button class="fbx-photo-btn" data-action="photo-next" aria-label="Другая надпись" title="Другая надпись">${fbxUi('dice')}<span>Другая надпись</span></button>
          <button class="fbx-photo-btn" data-action="photo-clean" aria-label="Скрыть надпись" title="Скрыть надпись">${fbxUi('eyeoff')}<span>Без надписи</span></button>
        </div>
        <button class="fbx-done fbx-back" data-action="photo-off"><span>Продолжить</span></button>
        <div class="fbx-clean-hint">Нажми на экран, чтобы вернуть кнопки</div>
      </div>`;
    document.body.append(r);
    this.root = r;
    this.railEl = r.querySelector('.fbx-rail');
    this.optsEl = r.querySelector('.fbx-opts');
    this.colorsEl = r.querySelector('.fbx-colors');
    this.colorsWrap = r.querySelector('.fbx-colors-wrap');
    this.modelEl = r.querySelector('.fbx-model');
    this.fxEl = r.querySelector('.fbx-fx');
    this.mirrorEl = r.querySelector('.fbx-mirror');
    this.maniBgEl = r.querySelector('.fbx-mani-bg');
    this.bubbleEl = r.querySelector('.fbx-bubble');
    this.toastEl = r.querySelector('.fbx-toast');
    r.querySelectorAll('[data-action]').forEach((b) => { b.onclick = () => this.action(b.dataset.action); });
    r.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => this._setMode(b.dataset.mode); });
    // Касание по модели: инструмент текущей категории «работает» ещё раз.
    this.modelEl.addEventListener('pointerdown', () => { if (this.photo) return; this._playTool(this.cat); this._snd('playTap', 760); });
    // В режиме «чистого экрана» касание по любому месту возвращает надпись и кнопки.
    r.addEventListener('click', (e) => {
      if (this.photo && this.photoClean && !e.target.closest('[data-action]')) this._setPhotoClean(false);
    });
    // Не пропускаем касания в игру под оверлеем.
    ['pointerdown', 'pointerup', 'touchstart', 'wheel'].forEach((ev) => r.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  }

  _css() {
    return `
.fbx{--ink:#6b456f;--pink:#ec7fae;--pink2:#f7b6d0;--lilac:#b58ad8;--card:rgba(255,250,252,.9);position:fixed;inset:0;z-index:12000;display:none;overflow:hidden;
  font-family:'Nunito','Baloo 2','Comic Sans MS','Trebuchet MS',system-ui,sans-serif;color:var(--ink);user-select:none;-webkit-user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;background:#f6d3dc}
.fbx.fbx-open{display:block;animation:fbxIn .35s ease-out}
@keyframes fbxIn{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:none}}
.fbx *{box-sizing:border-box}
.fbx button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.fbx button:focus-visible{outline:3px solid #7b4fa8;outline-offset:2px}
.fbx-bg{position:absolute;inset:-12px;background-size:cover;background-position:center;filter:saturate(1.05)}
.fbx-bg:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 60% 70% at 50% 46%,rgba(255,240,246,.35),transparent 70%),linear-gradient(180deg,rgba(255,236,244,.15),rgba(150,70,110,.22))}
.fbx-ui{position:absolute;inset:0;display:grid;grid-template-columns:auto minmax(0,1fr) var(--pw,clamp(268px,29vw,372px));grid-template-rows:auto minmax(0,1fr);
  grid-template-areas:"top top top" "rail stage panel";column-gap:12px;row-gap:8px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left))}
/* ---------- верхняя панель ---------- */
.fbx-top{grid-area:top;display:flex;align-items:center;gap:10px;min-width:0;position:relative;z-index:5}
.fbx-btn{width:46px;height:46px;flex:none;border:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#fff,#ffeef5);color:#b0628f;
  box-shadow:0 4px 0 #e7a9c5,0 8px 16px rgba(120,50,90,.22);transition:transform .15s}
.fbx-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #e7a9c5,0 4px 8px rgba(120,50,90,.2)}
.fbx-btn svg,.fbx-done svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.fbx-btn[disabled]{opacity:.45;pointer-events:none}
.fbx-btn-close{background:linear-gradient(180deg,#ff9cc4,#ec6fa4);color:#fff;box-shadow:0 4px 0 #c24f82,0 8px 16px rgba(120,50,90,.25)}
.fbx-title{display:flex;align-items:center;gap:8px;padding:6px 16px 6px 8px;border-radius:999px;background:var(--card);box-shadow:0 6px 16px rgba(120,50,90,.18);min-width:0;white-space:nowrap}
.fbx-title-ico svg{width:34px;height:30px;display:block}
.fbx-title-txt{font-weight:900;font-size:19px;letter-spacing:.2px;background:linear-gradient(90deg,#d9558f,#9b62c7);-webkit-background-clip:text;background-clip:text;color:transparent;overflow:hidden;text-overflow:ellipsis}
.fbx-modes{margin:0 auto;display:flex;gap:4px;padding:5px;border-radius:999px;background:var(--card);box-shadow:0 6px 16px rgba(120,50,90,.18)}
.fbx-mode{display:flex;align-items:center;gap:7px;border:0;border-radius:999px;padding:6px 16px 6px 8px;background:transparent;font-weight:900;font-size:16px;color:#a2789f;transition:background .2s,color .2s}
.fbx-mode svg{width:34px;height:34px;padding:3px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(120,50,90,.15)}
.fbx-mode.active{color:#fff;background:linear-gradient(135deg,#f58bb8,#b583dc);box-shadow:0 4px 12px rgba(181,98,170,.4)}
.fbx-actions{display:flex;gap:8px;align-items:center}
.fbx-done{height:46px;border:0;border-radius:999px;padding:0 18px 0 14px;display:flex;align-items:center;gap:8px;font-weight:900;font-size:17px;color:#fff;
  background:linear-gradient(135deg,#ffb36b,#f56fa6);box-shadow:0 4px 0 #c9507f,0 8px 18px rgba(200,80,120,.35);transition:transform .15s}
.fbx-done:active{transform:translateY(3px);box-shadow:0 1px 0 #c9507f}
/* ---------- инструменты слева ---------- */
.fbx-rail{grid-area:rail;align-self:start;max-height:calc(100% - 12px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;display:flex;flex-direction:column;gap:6px;
  padding:10px 8px;border-radius:28px;background:var(--card);box-shadow:0 10px 26px rgba(120,50,90,.2);position:relative;z-index:4;width:96px}
.fbx-rail::-webkit-scrollbar{display:none}
.fbx-cat{flex:none;border:0;background:transparent;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 2px;border-radius:20px;font-size:12px;font-weight:800;color:#9a7397;transition:background .2s}
.fbx-cat i{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#fff,#fdeef4);box-shadow:inset 0 -3px 0 #f6d3e2,0 3px 8px rgba(120,50,90,.14);transition:transform .2s}
.fbx-cat svg{width:38px;height:38px}
.fbx-cat.active{background:linear-gradient(180deg,#ffe1ee,#f1e2ff);color:#b5487f}
.fbx-cat.active i{transform:scale(1.07);background:linear-gradient(180deg,#fff,#ffe3ef);box-shadow:0 0 0 3px #f58bb8,0 6px 14px rgba(200,80,140,.35)}
.fbx-cat.done i:after{content:"";position:absolute}
/* ---------- сцена ---------- */
.fbx-stage{grid-area:stage;position:relative;min-width:0;min-height:0;z-index:1}
.fbx-scene{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fbx-model{cursor:pointer}
.fbx-bubble{position:absolute;left:50%;top:8px;transform:translate(-50%,-8px);max-width:min(420px,92%);padding:10px 16px;border-radius:20px;background:#fff;color:#8a4f86;font-weight:800;font-size:15px;line-height:1.3;text-align:center;
  box-shadow:0 8px 22px rgba(120,50,90,.25);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;z-index:3}
.fbx-bubble:after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#fff}
.fbx-bubble.show{opacity:1;transform:translate(-50%,0)}
.fbx-toast{position:absolute;left:50%;bottom:16%;transform:translate(-50%,10px) scale(.9);padding:8px 18px;border-radius:999px;background:linear-gradient(135deg,#f58bb8,#b583dc);color:#fff;font-weight:900;font-size:16px;
  box-shadow:0 8px 20px rgba(150,60,130,.35);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;white-space:nowrap;z-index:3}
.fbx-toast.show{opacity:1;transform:translate(-50%,0) scale(1)}
/* ---------- панель стилей ---------- */
.fbx-panel{grid-area:panel;align-self:start;max-height:calc(100% - 12px);display:flex;flex-direction:column;min-height:0;padding:14px 14px 16px;border-radius:28px;background:var(--card);
  box-shadow:0 10px 26px rgba(120,50,90,.2);position:relative;z-index:4;overflow:hidden}
.fbx-panel-head{display:flex;align-items:center;gap:10px;padding-bottom:10px;margin-bottom:6px;border-bottom:2px dashed #f3d1e1}
.fbx-panel-ico{width:52px;height:52px;flex:none;border-radius:16px;display:grid;place-items:center;background:linear-gradient(135deg,#ffe3ef,#efe2ff)}
.fbx-panel-ico svg{width:38px;height:38px}
.fbx-panel-title{margin:0;font-size:21px;font-weight:900;color:#c24d86;line-height:1.1}
.fbx-panel-hint{margin:2px 0 0;font-size:13px;font-weight:700;color:#a88aa6;line-height:1.25}
.fbx-sec-title{font-size:12px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:#c497b9;margin:8px 2px 6px}
.fbx-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:9px;overflow-y:auto;overscroll-behavior:contain;padding:3px;min-height:0;flex:0 1 auto;scrollbar-width:thin;scrollbar-color:#f1b6cf transparent}
.fbx-opt{position:relative;border:0;padding:5px 5px 6px;border-radius:18px;background:#fff;box-shadow:0 0 0 2px #f6dce8,0 4px 8px rgba(120,50,90,.1);display:flex;flex-direction:column;align-items:center;gap:3px;transition:transform .15s,box-shadow .15s}
.fbx-opt:active{transform:scale(.95)}
.fbx-opt svg{width:100%;aspect-ratio:1;border-radius:14px;display:block;background:radial-gradient(circle at 50% 40%,#fff9fb,#fbe7ef)}
.fbx-opt span{font-size:12.5px;font-weight:800;color:#97709a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.fbx-opt.active{box-shadow:0 0 0 3.5px #f07fb0,0 8px 16px rgba(220,90,150,.3);transform:translateY(-2px)}
.fbx-opt.active span{color:#c94a87}
.fbx-opt.active:after{content:"✓";position:absolute;top:-6px;right:-6px;width:24px;height:24px;border-radius:50%;background:#f07fb0;color:#fff;font-size:14px;font-weight:900;display:grid;place-items:center;box-shadow:0 2px 6px rgba(200,60,120,.4)}
.fbx-opt .fbx-none{position:absolute;inset:5px 5px auto;aspect-ratio:1;display:grid;place-items:center;font-size:30px;color:#e7a3c3;font-weight:900;pointer-events:none}
.fbx-colors-wrap{display:flex;flex-direction:column;min-height:0;flex:0 0 auto}.fbx-colors{display:flex;flex-wrap:wrap;gap:9px;padding:3px 3px 2px;max-height:clamp(82px,22dvh,190px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;align-content:flex-start}
.fbx-sw{width:40px;height:40px;flex:none;border-radius:50%;border:3px solid #fff;box-shadow:0 3px 7px rgba(80,40,70,.28),inset 0 -6px 8px rgba(0,0,0,.14),inset 0 5px 6px rgba(255,255,255,.45);transition:transform .15s}
.fbx-sw.active{transform:scale(1.14);box-shadow:0 0 0 3px #f07fb0,0 5px 10px rgba(200,60,120,.35),inset 0 -6px 8px rgba(0,0,0,.14),inset 0 5px 6px rgba(255,255,255,.45)}
/* ---------- фото-режим ---------- */
.fbx-photo{position:absolute;inset:0;display:none;pointer-events:none;z-index:8}
.fbx.fbx-photo-on .fbx-photo{display:block}
.fbx.fbx-photo-on .fbx-rail,.fbx.fbx-photo-on .fbx-panel,.fbx.fbx-photo-on .fbx-top{opacity:0;pointer-events:none}
.fbx.fbx-photo-on .fbx-ui{grid-template-columns:0 minmax(0,1fr) 0;column-gap:0}
.fbx-rail,.fbx-panel,.fbx-top{transition:opacity .3s}
.fbx-photo:before{content:"";position:absolute;inset:0;background:#fff;animation:fbxFlash .6s ease-out forwards}
@keyframes fbxFlash{from{opacity:.95}to{opacity:0}}
.fbx-photo:after{content:"";position:absolute;inset:14px;border:6px solid rgba(255,255,255,.85);border-radius:30px;box-shadow:inset 0 0 0 3px #f7a8cb,0 0 0 3px #f7a8cb}
.fbx-banner{position:absolute;left:50%;top:22px;transform:translateX(-50%);text-align:center;padding:12px 28px;border-radius:24px;background:linear-gradient(135deg,#fff,#ffeef6);box-shadow:0 10px 26px rgba(120,50,90,.3);animation:fbxPop .6s cubic-bezier(.3,1.6,.5,1) both .15s}
.fbx-banner b{display:block;font-size:clamp(19px,3vw,30px);font-weight:900;background:linear-gradient(90deg,#e0558f,#9b62c7);-webkit-background-clip:text;background-clip:text;color:transparent}
.fbx-banner span{font-weight:800;color:#b07aa6;font-size:15px}
@keyframes fbxPop{from{transform:translateX(-50%) scale(.4);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
.fbx-back{position:absolute;right:26px;bottom:26px;pointer-events:auto;padding:0 22px}
.fbx-photo-tools{position:absolute;left:26px;bottom:26px;display:flex;gap:10px;pointer-events:auto}
.fbx-photo-btn{height:46px;border:0;border-radius:999px;padding:0 16px 0 12px;display:flex;align-items:center;gap:7px;font-weight:900;font-size:15px;color:#a34b86;background:linear-gradient(180deg,#fff,#ffeef5);box-shadow:0 4px 0 #e7a9c5,0 8px 16px rgba(120,50,90,.22);transition:transform .15s}
.fbx-photo-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #e7a9c5}
.fbx-photo-btn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.fbx-clean-hint{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);padding:9px 18px;border-radius:999px;background:rgba(107,69,111,.78);color:#fff;font-weight:800;font-size:15px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap}
.fbx-clean-hint.show{opacity:1}
.fbx.fbx-photo-clean .fbx-banner,.fbx.fbx-photo-clean .fbx-photo-tools,.fbx.fbx-photo-clean .fbx-back,.fbx.fbx-photo-clean .fbx-confetti,.fbx.fbx-photo-clean .fbx-photo:after{display:none}
.fbx-confetti i{position:absolute;top:-30px;width:12px;height:18px;border-radius:3px;animation:fbxFall linear forwards}
@keyframes fbxFall{to{transform:translate(var(--dx),110vh) rotate(var(--r));}}
/* ---------- вертикальные экраны ---------- */
@media (orientation:portrait),(max-aspect-ratio:1/1){
  .fbx-ui{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:"top" "stage" "rail" "panel";padding-bottom:max(10px,env(safe-area-inset-bottom));row-gap:8px}
  .fbx.fbx-photo-on .fbx-ui{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) 0 0}
  .fbx-rail{width:auto;max-height:none;flex-direction:row;overflow-x:auto;overflow-y:hidden;padding:6px 8px;border-radius:24px;align-self:stretch}
  .fbx-cat{min-width:70px}
  .fbx-cat i{width:50px;height:50px}.fbx-cat svg{width:34px;height:34px}
  .fbx-panel{max-height:none;padding:10px 12px 12px;border-radius:24px}
  .fbx-panel-head{padding-bottom:6px;margin-bottom:2px}
  .fbx-panel-ico{width:42px;height:42px}.fbx-panel-ico svg{width:30px;height:30px}
  .fbx-panel-title{font-size:18px}
  .fbx-sec-title{margin:5px 2px 4px}
  .fbx-opts{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:86px;overflow-x:auto;overflow-y:hidden;padding:4px 4px 6px}
  .fbx-colors{flex-wrap:nowrap;overflow-x:auto;padding:4px 4px 6px}
  .fbx-title-txt{font-size:17px}
}
@media (orientation:portrait) and (min-width:700px){
  .fbx-opts{grid-auto-columns:104px}.fbx-cat{min-width:82px}.fbx-cat i{width:58px;height:58px}.fbx-cat svg{width:40px;height:40px}
}
@media (max-width:760px){
  .fbx-title{display:none}
  .fbx-mode span{display:none}.fbx-mode{padding:5px}
  .fbx-done span{display:none}.fbx-done{width:46px;padding:0;justify-content:center}
  .fbx-photo-btn span{display:none}.fbx-photo-btn{width:46px;padding:0;justify-content:center}
  .fbx-actions{gap:6px}
  .fbx-btn,.fbx-done{width:42px;height:42px}
}
@media (max-width:1100px) and (orientation:landscape){
  .fbx-title-txt{display:none}.fbx-title{padding:6px 8px}
}
@media (max-width:380px){ .fbx-actions [data-action="redo"]{display:none} }
/* низкие горизонтальные экраны телефонов */
@media (orientation:landscape) and (max-height:560px){
  .fbx-ui{--pw:clamp(230px,30vw,300px);row-gap:6px;padding-top:6px}
  .fbx-btn,.fbx-done{width:38px;height:38px}.fbx-btn svg,.fbx-done svg{width:20px;height:20px}
  .fbx-done span{display:none}.fbx-done{padding:0;justify-content:center}
  .fbx-photo-btn span{display:none}.fbx-photo-btn{width:42px;padding:0;justify-content:center}
  .fbx-mode{padding:3px 12px 3px 4px;font-size:14px}.fbx-mode svg{width:28px;height:28px}
  .fbx-title{display:none}
  .fbx-rail{width:70px;padding:6px 5px;gap:3px;border-radius:22px}
  .fbx-cat span{display:none}.fbx-cat i{width:48px;height:48px}.fbx-cat svg{width:32px;height:32px}
  .fbx-panel{padding:8px 10px 10px;border-radius:22px}
  .fbx-panel-head{padding-bottom:5px;margin-bottom:0}.fbx-panel-hint{display:none}
  .fbx-panel-ico{width:36px;height:36px}.fbx-panel-ico svg{width:28px;height:28px}.fbx-panel-title{font-size:17px}
  .fbx-sec-title{margin:4px 2px 3px;font-size:11px}
  .fbx-opts{grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:7px}
  .fbx-opt span{font-size:11px}
  .fbx-sw{width:32px;height:32px}.fbx-colors{gap:7px}
  .fbx-bubble{font-size:13px}
}
`;
  }

  // ------------------------------------------------------------ состояние
  _save() { try { localStorage.setItem(FBX_STORE, JSON.stringify(this.state)); } catch { /* приватный режим */ } }
  _remember() {
    this.history.push(JSON.stringify(this.state));
    if (this.history.length > 40) this.history.shift();
    this.future = [];
  }

  action(a) {
    if (a === 'close') return this.close();
    if (a === 'photo') return this._setPhoto(true);
    if (a === 'photo-off') return this._setPhoto(false);
    if (a === 'photo-next') { this._renderPhotoPhrase('next'); this._snd('playPop', 720); return; }
    if (a === 'photo-clean') { this._setPhotoClean(true); this._snd('playTap', 560); return; }
    if (a === 'undo' && this.history.length) {
      this.future.push(JSON.stringify(this.state));
      this.state = JSON.parse(this.history.pop());
      this._snd('playTap', 520); this._toast('Отменено ↶'); this.render(); return;
    }
    if (a === 'redo' && this.future.length) {
      this.history.push(JSON.stringify(this.state));
      this.state = JSON.parse(this.future.pop());
      this._snd('playTap', 620); this._toast('Вернули ↷'); this.render(); return;
    }
    if (a === 'random') {
      this._remember();
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      for (const cat of FBX_CATS[this.mode]) {
        const opts = FBX_CHOICES[cat].filter((c) => c !== 'none' || Math.random() < 0.15);
        this.state[cat] = pick(opts);
        if (FBX_PALETTE[cat]) this.state[cat + 'Color'] = pick(FBX_PALETTE[cat]);
        const pre = FBX_PRESET[cat]?.[this.state[cat]];
        if (pre && cat !== 'tone') this.state[cat + 'Color'] = pre;
      }
      if (this.mode === 'makeup') this.state.toneColor = FBX_PRESET.tone[this.state.tone];
      this.render();
      this._snd('playMagic', 820);
      this._burstModel(this.mode === 'makeup' ? [240, 280] : [240, 200], '#f7a8cb', 26);
      this._toast('Сюрприз! 🎲');
      return;
    }
    if (a === 'reset') {
      this._remember();
      const keep = this.mode === 'makeup' ? FBX_CATS.manicure : FBX_CATS.makeup;
      const next = { ...FBX_DEFAULT };
      for (const c of keep) { next[c] = this.state[c]; if (this.state[c + 'Color']) next[c + 'Color'] = this.state[c + 'Color']; }
      this.state = next;
      this.render();
      this._snd('playPop', 380);
      this._toast(this.mode === 'makeup' ? 'Макияж смыт 🫧' : 'Ноготки очищены 🫧');
    }
  }

  _setMode(m) {
    if (m === this.mode) return;
    this.mode = m;
    this.cat = FBX_CATS[m][0];
    this._snd('playTap', m === 'makeup' ? 700 : 820);
    this.render();
    this._hint(m === 'makeup' ? 'Займёмся макияжем! 💄' : 'Время маникюра! Покажи свои ноготки 💅', 2200);
  }

  _setCat(cat) {
    if (cat === this.cat) return;
    this.cat = cat;
    this._snd('playTap', 640 + FBX_CATS[this.mode].indexOf(cat) * 22);
    this._renderRail(); this._renderPanel();
    this._playTool(cat, true);
  }

  _choose(cat, choice) {
    this._remember();
    this.state[cat] = choice;
    const pre = FBX_PRESET[cat]?.[choice];
    if (pre) this.state[cat + 'Color'] = pre;
    this.render();
    if (choice !== 'none') { this._playTool(cat); this._snd('playPop', 560 + Math.random() * 260); }
    else this._snd('playTap', 420);
    this._toast(`${FBX_TITLE[cat]}: ${FBX_LABEL[cat][choice]}`);
  }

  _color(cat, color) {
    this._remember();
    this.state[cat + 'Color'] = color;
    if (this.state[cat] === 'none') this.state[cat] = FBX_CHOICES[cat].find((c) => c !== 'none');
    this.render();
    this._playTool(cat);
    this._snd('playMagic', 700 + Math.random() * 300);
  }

  /** Меняет надпись в фото-режиме: 'random' — случайная при показе фото, 'next' — следующая по кругу. */
  _renderPhotoPhrase(mode) {
    if (!this.root) return;
    const n = FBX_PHOTO_PHRASES.length;
    let i = this.photoPhrase || 0;
    if (mode === 'random') {
      if (this._photoPhraseUsed) {
        let k = i;
        while (n > 1 && k === i) k = Math.floor(Math.random() * n);
        i = k;
      } else {
        i = Math.floor(Math.random() * n);
      }
    } else {
      i = (i + 1) % n;
    }
    this.photoPhrase = i;
    this._photoPhraseUsed = true;
    const ph = FBX_PHOTO_PHRASES[i];
    const banner = this.root.querySelector('.fbx-banner');
    const b = this.root.querySelector('.fbx-banner b');
    const s = this.root.querySelector('.fbx-banner span');
    if (b) b.textContent = ph[0];
    if (s) s.textContent = ph[1];
    // Заново проигрываем весёлое появление таблички.
    if (banner) { banner.style.animation = 'none'; void banner.offsetWidth; banner.style.animation = ''; }
  }

  /** Прячет надпись, кнопки и рамку — остаётся чистый экран для красивого скриншота. */
  _setPhotoClean(on) {
    if (!this.root) return;
    this.photoClean = Boolean(on);
    this.root.classList.toggle('fbx-photo-clean', this.photoClean);
    const hint = this.root.querySelector('.fbx-clean-hint');
    if (hint) {
      hint.classList.toggle('show', this.photoClean);
      clearTimeout(this._cleanHintT);
      if (this.photoClean) this._cleanHintT = setTimeout(() => hint.classList.remove('show'), 1700);
    }
  }

  _setPhoto(on) {
    if (!this.root) return;
    this.photo = on;
    this.root.classList.toggle('fbx-photo-on', on);
    if (!on) {
      this._setPhotoClean(false);
      return;
    }
    this._setPhotoClean(false);
    this._renderPhotoPhrase('random');
    this._snd('playFanfare');
    const box = this.root.querySelector('.fbx-confetti');
    box.innerHTML = '';
    const cols = ['#f7a8cb', '#ffe28a', '#b9a3f0', '#9fe0cf', '#ff8fb5', '#fff'];
    for (let i = 0; i < 46; i++) {
      const el = document.createElement('i');
      el.style.left = Math.random() * 100 + '%';
      el.style.background = cols[i % cols.length];
      el.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      el.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      el.style.animationDuration = 2.2 + Math.random() * 2.2 + 's';
      el.style.animationDelay = Math.random() * 0.9 + 's';
      if (i % 3 === 0) el.style.borderRadius = '50%';
      box.append(el);
    }
    this._burstModel(this.mode === 'makeup' ? [240, 270] : [240, 180], '#fff3b0', 34);
  }

  _hint(text, ms = 2600) {
    if (!this.bubbleEl) return;
    this.bubbleEl.textContent = text;
    this.bubbleEl.classList.add('show');
    clearTimeout(this._hintT);
    this._hintT = setTimeout(() => this.bubbleEl.classList.remove('show'), ms);
  }

  _toast(text) {
    if (!this.toastEl) return;
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => this.toastEl.classList.remove('show'), 1300);
  }

  // ------------------------------------------------------------- отрисовка
  render() {
    if (!this.root) return;
    this.root.querySelectorAll('.fbx-mode').forEach((b) => {
      const on = b.dataset.mode === this.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    this.root.querySelector('[data-action="undo"]').disabled = !this.history.length;
    this.root.querySelector('[data-action="redo"]').disabled = !this.future.length;
    const mk = this.mode === 'makeup';
    this.mirrorEl.style.display = mk ? '' : 'none';
    this.maniBgEl.style.display = mk ? 'none' : '';
    this.root.querySelector('.fbx-counter').style.display = mk ? '' : 'none';
    const T = mk ? FBX_FACE_T : FBX_HAND_T;
    this.modelEl.setAttribute('transform', `translate(${T.x} ${T.y}) scale(${T.s})`);
    this.modelEl.innerHTML = mk ? this._face(this.state, 'm') : this._hand(this.state, 'm');
    this._renderRail();
    this._renderPanel();
    this._save();
  }

  _renderRail() {
    this.railEl.innerHTML = '';
    for (const cat of FBX_CATS[this.mode]) {
      const b = document.createElement('button');
      b.className = 'fbx-cat' + (cat === this.cat ? ' active' : '');
      b.title = FBX_TITLE[cat];
      b.setAttribute('aria-pressed', String(cat === this.cat));
      b.innerHTML = `<i>${fbxIcon(cat)}</i><span>${FBX_TITLE[cat]}</span>`;
      b.onclick = () => this._setCat(cat);
      this.railEl.append(b);
    }
    const act = this.railEl.querySelector('.active');
    if (act) act.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  _renderPanel() {
    const cat = this.cat, s = this.state;
    this.root.querySelector('.fbx-panel-ico').innerHTML = fbxIcon(cat);
    this.root.querySelector('.fbx-panel-title').textContent = FBX_TITLE[cat];
    this.root.querySelector('.fbx-panel-hint').textContent = FBX_HINT[cat];
    const mk = FBX_CATS.makeup.includes(cat);
    this.optsEl.innerHTML = '';
    FBX_CHOICES[cat].forEach((choice, i) => {
      const preview = { ...s, [cat]: choice };
      const pre = FBX_PRESET[cat]?.[choice];
      if (pre) preview[cat + 'Color'] = pre;
      const body = mk ? this._face(preview, 'p' + i) : this._hand(preview, 'p' + i);
      const b = document.createElement('button');
      b.className = 'fbx-opt' + (s[cat] === choice ? ' active' : '');
      b.setAttribute('aria-pressed', String(s[cat] === choice));
      b.innerHTML = `<svg viewBox="${this._crop(cat, preview)}" aria-hidden="true">${body}</svg>${choice === 'none' ? '<b class="fbx-none">⊘</b>' : ''}<span>${FBX_LABEL[cat][choice]}</span>`;
      b.onclick = () => this._choose(cat, choice);
      this.optsEl.append(b);
    });
    const pal = FBX_PALETTE[cat];
    this.colorsWrap.style.display = pal ? '' : 'none';
    this.colorsEl.innerHTML = '';
    if (pal) for (const c of pal) {
      const b = document.createElement('button');
      b.className = 'fbx-sw' + (s[cat + 'Color'] === c ? ' active' : '');
      const colorMeta = cat === 'hair' ? BEAUTY_HAIR_COLOR_DATA[c] : null;
      b.style.background = colorMeta?.swatch || c;
      b.setAttribute('aria-label', colorMeta ? `Цвет волос ${colorMeta.id}` : 'Цвет ' + c);
      b.onclick = () => this._color(cat, c);
      this.colorsEl.append(b);
    }
  }

  // ---------------------------------------------------------------- сцена
  _sceneDefs() {
    return `<defs>
      <linearGradient id="fbxFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc2dc"/><stop offset=".5" stop-color="#f290bc"/><stop offset="1" stop-color="#d96a9d"/></linearGradient>
      <linearGradient id="fbxGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3fbff"/><stop offset=".45" stop-color="#dcefff"/><stop offset=".75" stop-color="#eadff8"/><stop offset="1" stop-color="#ffe0ee"/></linearGradient>
      <radialGradient id="fbxBulb"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff8d8"/><stop offset="1" stop-color="#ffe08a"/></radialGradient>
      <radialGradient id="fbxGlow"><stop offset="0" stop-color="#fff7c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff7c8" stop-opacity="0"/></radialGradient>
      <linearGradient id="fbxTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6fa"/><stop offset="1" stop-color="#fbd6e5"/></linearGradient>
      <linearGradient id="fbxFront" gradientUnits="userSpaceOnUse" x1="0" y1="740" x2="0" y2="900"><stop offset="0" stop-color="#f4a7c7"/><stop offset="1" stop-color="#d77aa2"/></linearGradient>
      <linearGradient id="fbxDesk" gradientUnits="userSpaceOnUse" x1="0" y1="500" x2="0" y2="900"><stop offset="0" stop-color="#ffe9f1"/><stop offset="1" stop-color="#f6bfd5"/></linearGradient>
      <linearGradient id="fbxTowel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eaf6f1"/></linearGradient>
      <linearGradient id="fbxGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#e8c462"/><stop offset="1" stop-color="#b8923a"/></linearGradient>
    </defs>`;
  }

  _mirror() {
    let bulbs = '';
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i * Math.PI) / 8;
      pts.push([350 + Math.cos(a) * 297, 262 + Math.sin(a) * 230]);
    }
    for (let y = 340; y <= 680; y += 85) { pts.push([53, y]); pts.push([647, y]); }
    for (const [x, y] of pts) bulbs += `<circle cx="${fbxR(x)}" cy="${fbxR(y)}" r="30" fill="url(#fbxGlow)"/><circle cx="${fbxR(x)}" cy="${fbxR(y)}" r="12.5" fill="url(#fbxBulb)" stroke="#e7b14d" stroke-width="2"/>`;
    return `
      <path d="M30 770V262C30 96 180 22 350 22S670 96 670 262V770Z" fill="#c25c8d" opacity=".35" transform="translate(6 10)"/>
      <path d="M30 770V262C30 96 180 22 350 22S670 96 670 262V770Z" fill="url(#fbxFrame)" stroke="#c45d8a" stroke-width="4"/>
      <path d="M44 770V264C44 112 188 38 350 38S656 112 656 264V770" fill="none" stroke="#ffe3ef" stroke-width="3" opacity=".8"/>
      <path d="M78 770V268C78 136 205 72 350 72S622 136 622 268V770Z" fill="url(#fbxGlass)" stroke="#e79dc0" stroke-width="5"/>
      <path d="M110 420L250 92L300 90L132 470Z" fill="#fff" opacity=".42"/>
      <path d="M150 470L298 120L318 118L164 500Z" fill="#fff" opacity=".3"/>
      <path d="M520 660L600 470L612 500L540 680Z" fill="#fff" opacity=".35"/>
      ${bulbs}
      <g transform="translate(350 30)">${fbxButterfly(1.6, '#f7a8cb', '#ffe28a')}</g>`;
  }

  _counter() {
    const bottle = (x, c, h = 58) => `<g transform="translate(${x} 730)"><rect x="-7" y="${-h - 16}" width="14" height="16" rx="3" fill="#5f5066"/><path d="M-17 ${-h + 6}q0-8 8-8h18q8 0 8 8v${h - 10}q0 4-4 4h-26q-4 0-4-4z" fill="${c}" stroke="${fbxMix(c, -0.3)}" stroke-width="2"/><path d="M-10 ${-h + 8}v${h - 22}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`;
    return `
      <rect x="-1400" y="718" width="3500" height="30" rx="6" fill="url(#fbxTop)"/>
      <rect x="-1400" y="744" width="3500" height="700" fill="url(#fbxFront)"/>
      <rect x="-1400" y="744" width="3500" height="7" fill="#e88db4" opacity=".7"/>
      <g fill="none" stroke="#fbd0e1" stroke-width="3" opacity=".9"><rect x="200" y="772" width="300" height="74" rx="14"/><rect x="-170" y="772" width="320" height="74" rx="14"/><rect x="550" y="772" width="320" height="74" rx="14"/></g>
      <g fill="url(#fbxGold)" stroke="#a9832f" stroke-width="2"><ellipse cx="350" cy="809" rx="26" ry="8"/><ellipse cx="-10" cy="809" rx="26" ry="8"/><ellipse cx="710" cy="809" rx="26" ry="8"/></g>
      <!-- косметика на столике -->
      <g transform="translate(46 0)">
        <path d="M-30 730q0-50 30-62q30 12 30 62z" fill="#cfe9ff" stroke="#8fb6d8" stroke-width="2" opacity=".95"/><rect x="-8" y="650" width="16" height="20" rx="4" fill="#f290bc"/><circle cx="0" cy="646" r="10" fill="#ffd36e" stroke="#d9a63b" stroke-width="2"/><path d="M-16 716q-2-30 10-40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none"/>
      </g>
      ${bottle(112, '#f28fb0', 46)}
      <g transform="translate(160 730)"><rect x="-9" y="-30" width="18" height="30" rx="3" fill="#e8c462" stroke="#b8923a" stroke-width="2"/><path d="M-6 -30v-18q0-6 6-8l6 6v20z" fill="#e2557c" stroke="#a8345a" stroke-width="2"/></g>
      <g transform="translate(560 730)"><ellipse cx="0" cy="-2" rx="38" ry="9" fill="#d781a8"/><ellipse cx="0" cy="-8" rx="38" ry="10" fill="#fff" stroke="#e3a1c1" stroke-width="2"/><ellipse cx="0" cy="-9" rx="27" ry="6" fill="#f6a8c1"/></g>
      <g transform="translate(640 730)"><path d="M-22 0l-4-56h52l-4 56z" fill="#b9e2d6" stroke="#79b8a6" stroke-width="2"/>
        <g stroke-linecap="round"><path d="M-10 -56l-14-70" stroke="#c08bd6" stroke-width="7"/><path d="M4 -56l6-80" stroke="#f290bc" stroke-width="7"/><path d="M14 -56l22-62" stroke="#ffd36e" stroke-width="7"/></g>
        <ellipse cx="-25" cy="-132" rx="9" ry="14" fill="#fbe3d6" transform="rotate(-12 -25 -132)"/><ellipse cx="10" cy="-142" rx="10" ry="16" fill="#3a2c3f"/><ellipse cx="38" cy="-124" rx="8" ry="13" fill="#fbe3d6" transform="rotate(20 38 -124)"/></g>`;
  }

  _maniBg() {
    const bottle = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-78" width="18" height="26" rx="4" fill="#4f4256"/><rect x="-6" y="-74" width="4" height="18" rx="2" fill="#fff" opacity=".35"/><path d="M-24 -46q0-10 10-10h28q10 0 10 10v40q0 6-6 6h-36q-6 0-6-6z" fill="${c}" stroke="${fbxMix(c, -0.3)}" stroke-width="2.5"/><path d="M-15 -44v30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>`;
    return `
      <ellipse cx="350" cy="300" rx="330" ry="250" fill="#fff6fb" opacity=".55"/>
      <ellipse cx="350" cy="300" rx="250" ry="190" fill="#fff" opacity=".45"/>
      <rect x="-1400" y="520" width="3500" height="900" fill="url(#fbxDesk)"/>
      <rect x="-1400" y="514" width="3500" height="12" fill="#fff6fa"/>
      <path d="M-1400 526H2100" stroke="#eaa7c4" stroke-width="3" opacity=".6"/>
      <path d="M120 600Q350 560 590 600L640 900H70Z" fill="url(#fbxTowel)" stroke="#bfe0d4" stroke-width="3"/>
      <path d="M110 640Q350 600 600 640" fill="none" stroke="#f7b6d0" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>
      <path d="M100 690Q350 650 610 690" fill="none" stroke="#bfe0d4" stroke-width="3"/>
      ${bottle(40, 560, '#e04a7b', 1.1)}${bottle(-30, 600, '#c79ae8', 1.15)}${bottle(-80, 548, '#6ec1f0', 0.95)}
      ${bottle(650, 560, '#f6d55c', 1.1)}${bottle(720, 600, '#5ed1b6', 1.15)}${bottle(770, 548, '#ff8a65', 0.95)}
      <g transform="translate(620 680)"><ellipse cx="0" cy="0" rx="44" ry="14" fill="#fff" stroke="#e7b9cf" stroke-width="2"/><ellipse cx="-6" cy="-6" rx="30" ry="9" fill="#fdf3f8"/></g>`;
  }

  // ----------------------------------------------------------------- лицо
  _face(s, k) {
    const skin = s.toneColor || '#f7cfb3', skinData = BEAUTY_TONE_COLOR_DATA[skin];
    const skinD = skinData?.shade || fbxMix(skin, -0.14), line = skinData?.stroke || fbxMix(skin, -0.38);
    const hair = s.hairColor || '#f7b5d2', hairData = BEAUTY_HAIR_COLOR_DATA[hair];
    const hairD = hairData?.shade || fbxMix(hair, -0.24), hairL = hairData?.hi || fbxMix(hair, 0.5);
    const hairStyle = BEAUTY_HAIR_STYLE[s.hair] || s.hair;
    const hairMode = BEAUTY_HAIR_MODE[hairStyle] || hairStyle;
    const M = (inner) => `${inner}<g transform="translate(480 0) scale(-1 1)">${inner}</g>`;
    const blurF = `filter="url(#fbxBl${k})"`;

    const hairStops = hairData?.special === 'rainbow'
      ? ['#ff4b6e','#ff9636','#ffe047','#4cd964','#38bdf8','#9b5de5']
      : hairData?.special === 'pastel_rb'
        ? ['#ffa6d6','#ffd6a5','#fdffb6','#b5f7c8','#a0e7ff','#d6b8ff']
        : hairData?.special === 'twilight'
          ? ['#2e2b6b','#7c3aed','#ff3fa4']
          : hairData?.special === 'celestia'
            ? ['#ff99cc','#72efdd','#90e0ef','#c084fc']
            : hairData?.special === 'cadance'
              ? ['#9b5de5','#ff7eb6','#ffe066']
              : hairData?.special === 'ombre'
                ? [hair, hairData.shade || hairD]
                : null;
    const hairStopMarkup = hairStops
      ? hairStops.map((color, i) => `<stop offset="${Math.round(i * 100 / (hairStops.length - 1))}%" stop-color="${color}"/>`).join('')
      : `<stop offset="0" stop-color="${fbxMix(hair, 0.3)}"/><stop offset=".55" stop-color="${hair}"/><stop offset="1" stop-color="${hairD}"/>`;

    const defs = `<defs>
      <linearGradient id="fbxSk${k}" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="${fbxMix(skin, 0.35)}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${skinD}"/></linearGradient>
      <linearGradient id="fbxHr${k}" x1="0" y1="0" x2=".6" y2="1">${hairStopMarkup}</linearGradient>
      <linearGradient id="fbxIr${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fbxMix(s.eyesColor || '#5fbca0', -0.34)}"/><stop offset=".5" stop-color="${s.eyesColor || '#5fbca0'}"/><stop offset="1" stop-color="${fbxMix(s.eyesColor || '#5fbca0', 0.58)}"/></linearGradient>
      <linearGradient id="fbxSs${k}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="${s.shadowColor}"/></linearGradient>
      <linearGradient id="fbxDr${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f3e7"/><stop offset="1" stop-color="#a8dcc7"/></linearGradient>
      <filter id="fbxBl${k}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>`;
    const HF = `url(#fbxHr${k})`;


    // --- задний слой причёски. Каждый пункт — самостоятельная форма; не наслаиваем чужие фасоны.
    const hairStroke = `stroke="${hairD}" stroke-width="3" stroke-linejoin="round"`;
    const cap = `M240 48C326 48 382 108 380 206Q378 230 364 250H116Q102 230 100 206C98 108 154 48 240 48Z`;
    const longBack = `M240 46C342 44 400 118 398 228C396 320 404 398 422 466C430 506 410 540 380 546C358 549 344 532 330 520H150C136 532 122 549 100 546C70 540 50 506 58 466C76 398 84 320 82 228C80 118 138 48 240 46Z`;
    let back = '';
    if (hairMode === 'long' || hairMode === 'twilight') {
      back = `<path d="${longBack}" fill="${HF}" ${hairStroke}/><g fill="none" stroke="${hairD}" stroke-width="3" opacity=".38"><path d="M108 300Q104 420 96 518M372 300Q376 420 384 518"/><path d="M138 330Q128 430 140 526M342 330Q352 430 340 526"/></g>`;
    } else if (hairMode === 'flutter' || hairMode === 'waves') {
      const shape = hairMode === 'flutter'
        ? `M240 46C342 44 400 118 398 228C396 316 424 366 398 420C384 452 406 490 378 526Q358 548 330 520H150Q122 548 102 526C74 490 96 452 82 420C56 366 84 316 82 228C80 118 138 48 240 46Z`
        : `M240 46C342 44 400 118 398 228C396 300 404 340 382 382Q366 404 340 390H140Q114 404 98 382C76 340 84 300 82 228C80 118 138 48 240 46Z`;
      back = `<path d="${shape}" fill="${HF}" ${hairStroke}/><g fill="none" stroke="${hairL}" stroke-width="4" opacity=".62" stroke-linecap="round"><path d="M106 290Q134 332 104 382T116 510"/><path d="M374 290Q346 332 376 382T364 510"/><path d="M136 310Q158 354 132 414T146 520"/><path d="M344 310Q322 354 348 414T334 520"/></g>`;
    } else if (hairMode === 'princess' || hairMode === 'rapunzel' || hairMode === 'hime') {
      const shape = hairMode === 'rapunzel'
        ? `M240 42C342 40 400 118 398 228C396 332 416 430 430 510Q432 548 402 556Q378 564 348 530H132Q102 564 78 556Q48 548 50 510C64 430 84 332 82 228C80 118 138 44 240 42Z`
        : `M240 46C342 44 400 118 398 228C396 320 404 398 430 474C430 510 404 536 382 544Q360 560 330 526H150Q120 560 98 544C76 520 50 474 62 446C76 398 84 320 82 228C80 118 138 48 240 46Z`;
      back = `<path d="${shape}" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'hime') back += `<path d="M124 204Q112 328 132 470M356 204Q368 328 348 470" fill="none" stroke="${hairD}" stroke-width="5"/>`;
    } else if (hairMode === 'bob' || hairMode === 'dash') {
      const bottom = hairMode === 'dash' ? 330 : 390;
      const silhouette = hairMode === 'dash'
        ? `M240 48C326 48 382 108 380 206Q378 232 360 250L350 326Q330 346 302 330H178Q150 346 130 326L120 250Q102 232 100 206C98 108 154 48 240 48Z`
        : `M240 48C326 48 382 108 380 206Q378 230 364 250L350 ${bottom}Q240 ${bottom+18} 130 ${bottom}L116 250Q102 230 100 206C98 108 154 48 240 48Z`;
      back = `<path d="${silhouette}" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'pixie') {
      back = `<path d="M240 48C318 48 374 100 376 190Q378 248 350 294Q326 316 302 300H178Q154 316 130 294Q102 248 104 190C106 100 162 48 240 48Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'bun' || hairMode === 'twobuns' || hairMode === 'halfup') {
      back = `<path d="${cap}" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'bun') back += `<circle cx="240" cy="54" r="43" fill="${HF}" ${hairStroke}/><path d="M216 58Q240 22 264 58Q252 80 232 72" fill="none" stroke="${hairL}" stroke-width="4"/>`;
      if (hairMode === 'twobuns') back += `<circle cx="154" cy="70" r="36" fill="${HF}" ${hairStroke}/><circle cx="326" cy="70" r="36" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'halfup') back += `<path d="M240 92Q286 54 324 102Q346 138 330 196Q302 170 286 144Q268 122 240 112Q212 122 194 144Q178 170 150 196Q134 138 156 102Q194 54 240 92Z" fill="${HF}" ${hairStroke}/><circle cx="240" cy="104" r="12" fill="${hairL}"/>`;
    } else if (hairMode === 'braid' || hairMode === 'braids' || hairMode === 'sidebraid' || hairMode === 'applejack') {
      back = `<path d="${cap}" fill="${HF}" ${hairStroke}/>`;
      const sides = hairMode === 'braids' || hairMode === 'applejack' ? [-1,1] : hairMode === 'braid' ? [-1] : [1];
      for (const side of sides) {
        if (hairMode === 'applejack') {
          const x = side < 0 ? 126 : 354;
          back += `<path d="M${x} 170C${x+side*12} 228 ${x+side*45} 242 ${x+side*38} 306C${x+side*32} 374 ${x+side*58} 416 ${x+side*52} 480Q${x+side*26} 518 ${x+side*5} 480C${x+side*14} 422 ${x-side*8} 378 ${x+side*10} 310C${x+side*20} 248 ${x-side*8} 222 ${x} 170Z" fill="${HF}" ${hairStroke}/><path d="M${x+side*4} 188Q${x+side*34} 246 ${x+side*22} 304T${x+side*34} 470" fill="none" stroke="${hairL}" stroke-width="4"/>`;
        } else {
          const x = side < 0 ? 96 : 384;
          for (let i=0;i<7;i++) back += `<ellipse cx="${x+side*i*2}" cy="${246+i*34}" rx="${18-i*.8}" ry="21" fill="${HF}" ${hairStroke}/>`;
          back += `<path d="M${x+side*12} 454q${side*18} 26 ${side*7} 54q${-side*14} 12 ${-side*21} -4Z" fill="${HF}" ${hairStroke}/>`;
        }
      }
      if (hairMode === 'applejack') {
        for (const x of [112,368]) back += `<path d="M${x} 194q-12-12-20-2q0 10 20 8q12-14 20-4q0 10-20 10Z" fill="#e74b55" stroke="#8f343f" stroke-width="2"/><circle cx="${x}" cy="202" r="4" fill="#ffe066"/>`;
      }
    } else if (hairMode === 'pony' || hairMode === 'twintail') {
      back = `<path d="${cap}" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'pony') back += `<path d="M314 112Q368 86 392 138C426 208 390 310 360 346Q338 354 330 328C364 250 366 190 328 162Z" fill="${HF}" ${hairStroke}/>`;
      else back += `<path d="M142 126Q84 90 70 156C54 226 92 304 126 336Q148 344 156 316C120 250 112 190 152 164Z" fill="${HF}" ${hairStroke}/><path d="M338 126Q396 90 410 156C426 226 388 304 354 336Q332 344 324 316C360 250 368 190 328 164Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'rarity') {
      back = `<path d="${cap}" fill="${HF}" ${hairStroke}/><path d="M322 154C372 174 392 236 374 294C362 332 330 354 316 326C304 302 338 276 340 244C344 210 324 194 300 180Z" fill="${HF}" ${hairStroke}/><path d="M350 214Q382 246 350 278Q328 298 350 314" fill="none" stroke="${hairL}" stroke-width="5"/>`;
    } else if (hairMode === 'pinkie' || hairMode === 'curls' || hairMode === 'drills') {
      back = `<path d="${cap}" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'pinkie') {
        const puffs=[[104,164,32],[92,222,32],[88,284,32],[98,348,31],[120,410,30],[152,454,30],[378,164,32],[390,222,32],[392,284,32],[382,348,31],[360,410,30],[328,454,30],[154,92,32],[196,64,31],[240,54,34],[284,64,31],[326,92,32]];
        back += `<g fill="${HF}" ${hairStroke}>${puffs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
        back += `<g fill="none" stroke="${hairD}" stroke-width="3.2" opacity=".62" stroke-linecap="round">${puffs.map(([x,y,r])=>`<path d="M${x-r*.42} ${y-r*.08}a${r*.48} ${r*.48} 0 1 1 ${r*.48} ${r*.48}"/>`).join('')}</g>`;
      } else if (hairMode === 'drills') {
        back += `<path d="M132 144C80 130 74 194 122 204C158 212 148 254 106 256C66 258 78 318 122 314C158 310 154 360 118 374C82 388 102 438 142 432M348 144C400 130 406 194 358 204C322 212 332 254 374 256C414 258 402 318 358 314C322 310 326 360 362 374C398 388 378 438 338 432" fill="none" stroke="${HF}" stroke-width="28" stroke-linecap="round"/><path d="M132 144C80 130 74 194 122 204M348 144C400 130 406 194 358 204" fill="none" stroke="${hairD}" stroke-width="3"/>`;
      } else {
        const curls=[[104,160,25],[92,220,26],[90,282,26],[100,346,25],[126,404,24],[160,446,23],[376,160,25],[388,220,26],[390,282,26],[380,346,25],[354,404,24],[320,446,23],[160,88,26],[204,60,27],[240,52,28],[276,60,27],[320,88,26]];
        back += `<g fill="${HF}" ${hairStroke}>${curls.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
      }
    }

    // --- тело, шея, одежда: шея чуть шире и плавно переходит в плечи без отрыва от туловища.
    const body = `
      <path d="M58 560C64 505 118 472 202 454Q212 442 214 426L214 400Q226 390 240 390Q254 390 266 400L266 426Q268 442 278 454C362 472 416 505 422 560Z" fill="url(#fbxSk${k})" stroke="${line}" stroke-width="3"/>
      <path d="M222 406Q240 422 258 406" fill="none" stroke="${skinD}" stroke-width="6" stroke-linecap="round" opacity=".3"/>
      <path d="M90 560C94 528 120 506 160 498Q200 512 240 530Q280 512 320 498C360 506 386 528 390 560Z" fill="url(#fbxDr${k})" stroke="#86c2ab" stroke-width="3"/>
      <path d="M160 498Q200 512 240 530Q280 512 320 498" fill="none" stroke="#f7a8cb" stroke-width="7" stroke-dasharray="1 11" stroke-linecap="round"/>
      <g transform="translate(150 536) rotate(-14)">${fbxButterfly(0.55, '#f7a8cb', '#ffd6e6')}</g>
      <g transform="translate(176 548) rotate(10)">${fbxButterfly(0.4, '#f7a8cb', '#ffd6e6')}</g>
      <g transform="translate(332 540) rotate(12)">${fbxButterfly(0.5, '#f7a8cb', '#ffd6e6')}</g>`;

    // --- уши
    const ears = M(`<path d="M134 276C112 262 98 284 106 306C112 326 128 336 144 330Z" fill="${skin}" stroke="${line}" stroke-width="3"/><path d="M126 288C114 292 114 306 124 316" fill="none" stroke="${skinD}" stroke-width="3" stroke-linecap="round"/>`);

    // --- лицо
    const faceShape = `<path d="M240 105C306 105 347 163 351 237Q358 314 325 365Q298 410 240 417Q182 410 155 365Q122 314 129 237C133 163 174 105 240 105Z" fill="url(#fbxSk${k})" stroke="${line}" stroke-width="3"/>`;

    // --- румяна
    const bc = s.blushColor || '#f08aa0';
    let blush = '';
    if (s.blush === 'soft') blush += M(`<ellipse cx="176" cy="320" rx="32" ry="18" fill="${bc}" opacity=".6" ${blurF}/>`);
    else if (s.blush === 'draped') blush += M(`<ellipse cx="164" cy="300" rx="42" ry="15" fill="${bc}" opacity=".62" transform="rotate(-32 164 300)" ${blurF}/>`);
    else if (s.blush === 'doll') blush += M(`<circle cx="178" cy="322" r="21" fill="${bc}" opacity=".7"/><path d="M168 316l-4 9M178 315l-4 9M188 316l-4 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`);
    else if (s.blush === 'sun') blush += M(`<ellipse cx="196" cy="316" rx="54" ry="13" fill="${bc}" opacity=".55" ${blurF}/>`) + `<g fill="#c98f6e" opacity=".55"><circle cx="226" cy="312" r="1.8"/><circle cx="216" cy="318" r="1.6"/><circle cx="254" cy="312" r="1.8"/><circle cx="264" cy="318" r="1.6"/><circle cx="240" cy="308" r="1.5"/></g>`;
    else if (s.blush === 'freckles') blush += M(`<ellipse cx="176" cy="318" rx="35" ry="19" fill="${bc}" opacity=".25"/>`) + `<g fill="${fbxMix(bc,-.3)}">${[[158,315],[166,322],[175,312],[184,320],[194,314],[266,315],[274,322],[283,312],[292,320],[302,314]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.3"/>`).join('')}</g>`;
    else if (s.blush === 'berry' || s.blush === 'highlight') blush += M(`<ellipse cx="176" cy="318" rx="36" ry="16" fill="${bc}" opacity="${s.blush === 'berry' ? .68 : .42}" ${blurF}/><path d="M151 309Q176 298 199 309" fill="none" stroke="${s.blush==='highlight'?'#fff':fbxMix(bc,-.28)}" stroke-width="4" stroke-linecap="round" opacity=".72"/>`);

    // --- тени
    const sc = s.shadowColor || '#ee8ab4';
    const lid = 'M149 272C147 236 168 218 188 218C209 219 224 236 221 270C214 246 200 238 185 238C168 238 156 248 149 272Z';
    let shadow = '';
    if (s.shadow === 'glitter') shadow = M(`<path d="${lid}" fill="${sc}" opacity=".78"/><g fill="#fff"><circle cx="166" cy="237" r="2.1"/><circle cx="178" cy="229" r="1.5"/><circle cx="194" cy="230" r="2.3"/><circle cx="207" cy="241" r="1.6"/><path d="M187 226l1.4 3.5 3.5 1.4-3.5 1.4-1.4 3.5-1.4-3.5-3.5-1.4 3.5-1.4z"/></g>`);
    else if (s.shadow === 'duochrome') shadow = M(`<path d="${lid}" fill="${sc}" opacity=".85"/><path d="M151 263Q174 224 199 232Q211 236 219 260Q195 247 174 252Z" fill="${fbxMix(sc,.62)}" opacity=".78"/>`);
    else if (s.shadow === 'halo') shadow = M(`<path d="${lid}" fill="${sc}" opacity=".8"/><ellipse cx="185" cy="247" rx="9" ry="7" fill="${fbxMix(sc,.7)}"/><ellipse cx="295" cy="247" rx="9" ry="7" fill="${fbxMix(sc,.7)}"/>`);
    else if (s.shadow === 'mint') shadow = M(`<path d="M151 266Q154 222 185 219Q215 222 221 266Q204 246 185 244Q166 246 151 266Z" fill="${sc}" opacity=".78"/><path d="M157 260Q185 247 215 260" fill="none" stroke="${fbxMix(sc,.4)}" stroke-width="5"/>`);
    else if (s.shadow === 'lilac') shadow = M(`<path d="M151 268Q152 228 185 220Q218 228 221 268Q204 250 185 248Q166 250 151 268Z" fill="${sc}" opacity=".75"/><circle cx="163" cy="242" r="3" fill="${fbxMix(sc,.45)}"/><circle cx="207" cy="242" r="3" fill="${fbxMix(sc,.45)}"/>`);
    else if (s.shadow === 'rose') shadow = M(`<path d="${lid}" fill="${sc}" opacity=".72" ${blurF}/>`);
    else if (s.shadow === 'sunset') shadow = M(`<path d="${lid}" fill="url(#fbxSs${k})" opacity=".85"/><path d="M154 259Q184 245 216 259" fill="none" stroke="#ffe08a" stroke-width="4" opacity=".8"/>`);
    else if (s.shadow === 'smoke') shadow = M(`<path d="M136 266C130 222 166 206 190 208C214 210 228 230 223 268C212 244 198 236 185 238C166 238 150 250 136 266Z" fill="${sc}" opacity=".8" ${blurF}/><path d="${lid}" fill="${fbxMix(sc, -0.25)}" opacity=".55" ${blurF}/>`);
    else if (s.shadow === 'cutcrease') shadow = M(`<path d="M150 269Q150 220 185 218Q220 220 221 269Q208 242 185 240Q163 242 150 269Z" fill="${sc}" opacity=".82"/><path d="M158 251Q184 235 211 251" fill="none" stroke="#fff4f7" stroke-width="3.5" stroke-linecap="round"/>`);
    else if (s.shadow && s.shadow !== 'none') shadow = M(`<path d="${lid}" fill="${sc}" opacity=".78" ${blurF}/>`);

    // --- глаза
    const eyeL = 'M153 273Q157 238 185 239Q213 239 217 273Q214 307 185 309Q156 307 153 273Z';
    const eyeR = 'M263 273Q267 239 295 239Q323 239 327 273Q324 307 295 309Q266 307 263 273Z';
    const eyes = `<path d="${eyeL}" fill="#fffdfb" stroke="#8b6a78" stroke-width="2.2"/><path d="${eyeR}" fill="#fffdfb" stroke="#8b6a78" stroke-width="2.2"/>
      <ellipse cx="186" cy="274" rx="22" ry="26" fill="url(#fbxIr${k})"/><ellipse cx="294" cy="274" rx="22" ry="26" fill="url(#fbxIr${k})"/>
      <ellipse cx="187" cy="276" rx="10" ry="15" fill="#22303a"/><ellipse cx="293" cy="276" rx="10" ry="15" fill="#22303a"/>
      <g fill="#fff"><ellipse cx="178" cy="262" rx="7.5" ry="9.5"/><ellipse cx="286" cy="262" rx="7.5" ry="9.5"/><circle cx="197" cy="288" r="3.6"/><circle cx="305" cy="288" r="3.6"/></g>
      <path d="${eyeL}" fill="none" stroke="#8b6a78" stroke-width="2"/><path d="${eyeR}" fill="none" stroke="#8b6a78" stroke-width="2"/>`;
    // Верхнее веко перекрывает верх радужки — рисуем «кожу» над глазом белым контуром
    const lidTop = 'M153 273Q157 238 185 239Q213 239 217 273';
    const lidBottom = 'M153 273Q156 307 185 309Q214 307 217 273';

    // --- подводка
    const lc = s.linerColor || '#3a2c3f';
    const lw = { none: 1.8, soft: 2.6, wing: 3.1, double: 2.7, puppy: 2.5, graphic: 2.5, siren: 2.5, glitter: 2.4 }[s.liner] || 2.2;
    let liner = `<path d="${lidTop}" fill="none" stroke="${s.liner === 'none' ? '#5d4452' : lc}" stroke-width="${lw}" stroke-linecap="round"/>`;
    if (s.liner === 'wing') liner += `<path d="M158 258L132 246L155 272Z" fill="${lc}" stroke="${lc}" stroke-width="2" stroke-linejoin="round"/>`;
    if (s.liner === 'double') liner += `<path d="M157 254L138 247L154 268Z" fill="${lc}"/><path d="${lidBottom}" fill="none" stroke="${lc}" stroke-width="2.4" stroke-linecap="round" opacity=".88"/>`;
    if (s.liner === 'puppy') liner += `<path d="M217 273Q226 276 231 281" fill="none" stroke="${lc}" stroke-width="2.5" stroke-linecap="round"/>`;
    if (s.liner === 'graphic') liner += `<path d="M162 257L145 238L176 252M190 240L198 226" fill="none" stroke="${lc}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (s.liner === 'siren') liner += `<path d="M158 263Q143 258 132 250M213 263Q228 258 239 250" fill="none" stroke="${lc}" stroke-width="3.4" stroke-linecap="round"/>`;
    if (s.liner === 'glitter') liner += `<path d="M164 232l2-3m8 0 2-3m8 0 2-3m8 0 2-3m8 0 2-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    liner = M(liner);

    // --- ресницы (по кривой верхнего века)
    const q = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    const lashCfg = { natural: [5, 9, 2.6], flutter: [7, 15, 3.2], doll: [8, 12, 2.8], drama: [9, 20, 4.4], wispy: [6, 17, 2.4], cat: [6, 18, 3.4], lower: [5, 9, 2.6], star: [7, 14, 3.2] }[s.lashes] || [5, 9, 2.6];
    let lashD = '';
    for (let i = 0; i < (s.lashes === 'lower' ? 0 : lashCfg[0]); i++) {
      const u = 0.04 + (i / (lashCfg[0] - 1)) * 0.74;
      const p = u < 0.5 ? q([153, 273], [157, 238], [185, 239], u * 2) : q([185, 239], [213, 239], [217, 273], u * 2 - 1);
      let dx = p[0] - 185, dy = p[1] - 276;
      const len0 = Math.hypot(dx, dy); dx /= len0; dy /= len0;
      dx -= 0.45; const n = Math.hypot(dx, dy); dx /= n; dy /= n;
      const L = lashCfg[1] * (1 - u * 0.45);
      lashD += `M${fbxR(p[0])} ${fbxR(p[1])}q${fbxR(dx * L * 0.3 - 3)} ${fbxR(dy * L * 0.7)} ${fbxR(dx * L)} ${fbxR(dy * L)}`;
    }
    // Нижние реснички: стартуют ровно на нижнем веке и смотрят наружу-вниз по нормали, не пересекая радужку.
    if (s.lashes === 'doll' || s.lashes === 'lower') {
      const evalLower = (t) => t < 0.5
        ? q([153, 273], [156, 307], [185, 309], t * 2)
        : q([185, 309], [214, 307], [217, 273], (t - 0.5) * 2);
      const eps = 0.01;
      for (const t of [0.18, 0.38, 0.62, 0.82]) {
        const p = evalLower(t);
        const pNext = evalLower(Math.min(t + eps, 1));
        const tx = pNext[0] - p[0], ty = pNext[1] - p[1];
        const tlen = Math.hypot(tx, ty) || 1;
        // нормаль, направленная из глаза наружу: вращаем касательную на +90° (в экранных координатах y вниз)
        let nx = -ty / tlen, ny = tx / tlen;
        // убеждаемся, что нормаль смотрит вниз (от глаза)
        if (ny < 0) { nx = -nx; ny = -ny; }
        const L = 9;
        const ex = p[0] + nx * L, ey = p[1] + ny * L;
        lashD += `M${fbxR(p[0])} ${fbxR(p[1])}L${fbxR(ex)} ${fbxR(ey)}`;
      }
    }
    const lashes = M(`<path d="${lashD}" fill="none" stroke="${s.lashesColor || '#2c2230'}" stroke-width="${lashCfg[2]}" stroke-linecap="round"/>`);

    // --- брови
    const browP = {
      soft: 'M158 222Q186 200 216 216Q186 209 158 228Z',
      arched: 'M155 222Q182 190 218 214Q186 201 155 230Z',
      straight: 'M157 218Q186 210 216 215L216 221Q186 217 157 226Z',
      bold: 'M153 222Q183 192 221 212L220 223Q185 207 155 233Z',
      feathered: 'M157 222Q185 197 216 214Q187 207 157 228Z',
      rounded: 'M158 224Q163 202 185 202Q207 202 216 219Q188 210 158 230Z',
      angled: 'M154 223L180 201Q201 195 219 211L217 220Q187 207 154 232Z',
      tapered: 'M158 222Q185 205 216 216L205 220Q180 214 158 229Z',
    }[s.brows] || 'M158 222Q186 200 216 216Q186 209 158 228Z';
    const browColor = s.browsColor || '#a87447';
    let brows = M(`<path d="${browP}" fill="${browColor}" stroke="${fbxMix(browColor,-.14)}" stroke-width="1.4" stroke-linejoin="round"/>`);
    if (s.brows === 'feathered') brows += M(`<path d="M166 219l8-8m1 5 8-8m2 5 8-7m2 5 8-4" fill="none" stroke="${fbxMix(browColor,.36)}" stroke-width="1.8" stroke-linecap="round"/>`);

    // --- нос и губы
    const nose = `<path d="M238 318Q232 334 240 339Q246 338 249 333" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="236" cy="322" rx="2.5" ry="5" fill="#fff" opacity=".45"/>`;
    const lc2 = s.lipsColor || '#e8869a', lipD = fbxMix(lc2, -0.32);
    // Slimmer lip silhouette; every finish/highlight stays clipped visually inside this new contour.
    const lipShape = 'M213 373Q227 359 240 368Q253 359 267 373Q260 391 240 394Q220 391 213 373Z';
    let lips = `<path d="${lipShape}" fill="${lc2}" stroke="${lipD}" stroke-width="2"/><path d="M214 374Q228 379 240 376Q252 379 266 374" fill="none" stroke="${lipD}" stroke-width="2.2" stroke-linecap="round"/>`;
    if (s.lips === 'gloss') lips += `<ellipse cx="242" cy="385" rx="11" ry="3" fill="#fff" opacity=".85"/><circle cx="255" cy="383" r="2" fill="#fff"/><path d="M222 372Q230 367 240 370Q250 367 258 372" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75" fill="none"/>`;
    else if (s.lips === 'satin' || s.lips === 'berry' || s.lips === 'coral') lips += `<ellipse cx="242" cy="385" rx="9" ry="2.6" fill="#fff" opacity=".42"/>`;
    else if (s.lips === 'natural') lips += `<ellipse cx="242" cy="385" rx="8" ry="2.4" fill="#fff" opacity=".3"/>`;

    // --- передний слой — отдельная чёлка на выбранный профиль
    let front = '';
    const shine = (d) => `<path d="${d}" fill="none" stroke="${hairL}" stroke-width="6" stroke-linecap="round" opacity=".72"/>`;
    if (hairMode === 'twilight') {
      // Twilight's smooth, long straight mane with the characteristic neat, split fringe.
      front = `<path d="M126 238C118 144 170 88 240 88C310 88 362 144 354 238Q334 206 310 190Q282 204 254 192L240 204L226 192Q198 204 170 190Q146 206 126 238Z" fill="${HF}" ${hairStroke}/><path d="M240 98V190" fill="none" stroke="${hairD}" stroke-width="2.5" opacity=".48"/>`;
    } else if (hairMode === 'pinkie') {
      front = `<path d="M126 238C118 148 170 92 240 90C310 92 362 148 354 238Q330 204 310 194Q286 207 264 190Q240 208 216 190Q192 207 168 194Q148 206 126 238Z" fill="${HF}" ${hairStroke}/><g fill="${HF}" ${hairStroke}>${[158,194,230,266,302].map((x,i)=>`<circle cx="${x}" cy="190" r="${i===2?20:17}"/>`).join('')}</g>`;
    } else if (hairMode === 'dash') {
      // One continuous filled cap reaches the hairline; the lower zig-zag is the fringe edge.
      front = `<path d="M126 246C116 144 170 88 240 88C310 88 364 144 354 246L342 226L326 242L308 218L286 244L266 220L244 246L222 220L200 244L180 220L158 242L140 226Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'pixie') {
      front = `<path d="M128 238C116 150 170 96 240 92C310 96 364 150 352 238Q328 210 306 198Q278 208 254 194Q230 210 206 194Q176 210 150 198Z" fill="${HF}" ${hairStroke}/><path d="M150 206Q136 242 150 280M330 206Q344 242 330 280" fill="none" stroke="${hairL}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
    } else if (hairMode === 'applejack') {
      front = `<path d="M126 238C118 146 170 92 240 90C310 92 362 146 354 238Q336 202 314 188L292 204Q264 186 240 192Q212 186 188 204L164 188Q144 204 126 238Z" fill="${HF}" ${hairStroke}/>`;
      // Long twin tails frame the cheeks/shoulders but leave the central neck and torso clear.
      front += `<path d="M132 256C114 284 118 324 104 354Q94 380 108 414Q119 436 134 425Q119 396 132 368Q149 331 144 294Z" fill="${HF}" ${hairStroke}/><path d="M348 256C366 284 362 324 376 354Q386 380 372 414Q361 436 346 425Q361 396 348 368Q331 331 336 294Z" fill="${HF}" ${hairStroke}/><g fill="#e74b55" stroke="#8f343f" stroke-width="2"><path d="M118 286q-13-13-21-2q0 11 21 10q12-15 21-4q0 10-21 11Z"/><path d="M362 286q13-13 21-2q0 11-21 10q-12-15-21-4q0 10 21 11Z"/></g><g fill="#ffe066"><circle cx="118" cy="296" r="4"/><circle cx="362" cy="296" r="4"/></g>`;
    } else if (hairMode === 'rarity') {
      front = `<path d="M126 238C116 140 168 88 242 88C318 88 364 146 356 238Q338 204 310 180Q278 204 242 190Q206 202 174 220Q150 228 126 238Z" fill="${HF}" ${hairStroke}/><path d="M135 222Q150 156 220 132Q202 166 172 192Q208 168 242 174" fill="none" stroke="${hairL}" stroke-width="9" stroke-linecap="round"/>`;
    } else if (hairMode === 'flutter' || hairMode === 'waves' || hairMode === 'princess' || hairMode === 'rapunzel') {
      front = `<path d="M126 238C116 144 170 88 242 88C318 88 366 146 356 238Q338 204 312 180Q282 202 240 190Q192 208 126 238Z" fill="${HF}" ${hairStroke}/>`;
      if (hairMode === 'flutter') front += `<path d="M130 232Q152 174 222 146Q198 188 160 224Q206 190 246 180" fill="none" stroke="${hairL}" stroke-width="8" stroke-linecap="round"/>`;
      else front += shine('M148 202Q174 128 250 106');
    } else if (hairMode === 'hime') {
      front = `<path d="M126 238C118 144 172 88 240 88C310 88 362 144 354 238L340 198Q300 188 270 194L258 204L240 190L222 204L210 194Q180 188 140 198Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'curls' || hairMode === 'drills') {
      front = `<path d="M128 236C120 148 170 94 240 90C310 94 360 148 352 236Q328 204 310 192H170Q150 204 128 236Z" fill="${HF}" ${hairStroke}/>`;
      const row = hairMode === 'drills' ? [168,204,240,276,312] : [150,186,222,258,294,330];
      front += `<g fill="${HF}" ${hairStroke}>${row.map((x,i)=>`<circle cx="${x}" cy="${188+(i%2)*5}" r="${hairMode==='drills'?20:15}"/>`).join('')}</g>`;
    } else if (hairMode === 'bob') {
      front = `<path d="M124 236C116 142 168 92 240 90C312 92 364 142 356 236Q336 208 318 196Q280 190 240 190Q200 190 162 196Q144 208 124 236Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'braid' || hairMode === 'braids' || hairMode === 'sidebraid') {
      front = `<path d="M126 238C118 148 170 94 242 90C314 94 364 148 356 238Q338 204 316 188Q286 200 254 188Q222 178 196 194Q160 210 126 238Z" fill="${HF}" ${hairStroke}/>`;
    } else if (hairMode === 'bun' || hairMode === 'twobuns' || hairMode === 'halfup') {
      front = `<path d="M130 230C124 148 174 100 240 98C306 100 356 148 350 230Q326 196 294 180Q262 190 240 184Q210 194 176 180Q148 196 130 230Z" fill="${HF}" ${hairStroke}/>`;
    } else { // straight long and ponytail silhouettes
      front = `<path d="M126 238C118 150 170 94 242 90C314 94 364 150 356 238Q340 204 316 186Q286 200 254 188Q222 178 196 194Q160 210 126 238Z" fill="${HF}" ${hairStroke}/>${shine('M148 204Q176 130 250 108')}`;
    }
    // Фирменная заколка-бабочка Флаттершай
    if (hairMode === 'flutter') front += `<g transform="translate(330 140) rotate(22)">${fbxButterfly(1.05, '#ffe28a', '#ffd0e4')}</g>`;

    // --- серьги
    const ec = s.earringsColor || '#e8c462', ecD = fbxMix(ec, -0.32);
    let earrings = '';
    if (s.earrings === 'stud') earrings = M(`<circle cx="122" cy="330" r="9" fill="${ec}" stroke="${ecD}" stroke-width="2"/><circle cx="119" cy="327" r="3" fill="#fff" opacity=".8"/>`);
    else if (s.earrings === 'hoop') earrings = M(`<circle cx="120" cy="348" r="19" fill="none" stroke="${ecD}" stroke-width="7"/><circle cx="120" cy="348" r="19" fill="none" stroke="${ec}" stroke-width="4"/>`);
    else if (s.earrings === 'drop') earrings = M(`<circle cx="122" cy="330" r="5" fill="${ec}" stroke="${ecD}" stroke-width="1.5"/><path d="M122 335v8" stroke="${ecD}" stroke-width="2"/><path d="M122 343Q108 364 122 376Q136 364 122 343Z" fill="${ec}" stroke="${ecD}" stroke-width="2"/><path d="M117 360q1-6 5-8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`);
    else if (s.earrings === 'flower') earrings = M(`<g transform="translate(122 336)">${fbxFlower(7, ec)}</g>`);
    else if (s.earrings === 'star') earrings = M(`<circle cx="122" cy="330" r="4" fill="${ec}"/><path d="M122 334v6" stroke="${ecD}" stroke-width="2"/><g transform="translate(122 354)"><path d="${fbxStar(15)}" fill="${ec}" stroke="${ecD}" stroke-width="2" stroke-linejoin="round"/></g>`);
    else if (s.earrings === 'heart') earrings = M(`<circle cx="122" cy="330" r="4" fill="${ec}"/><path d="M122 334v5" stroke="${ecD}" stroke-width="2"/><path d="M122 371Q99 357 108 347Q114 341 122 350Q130 341 136 347Q145 357 122 371Z" fill="${ec}" stroke="${ecD}" stroke-width="2"/>`);
    else if (s.earrings === 'pearl') earrings = M(`<path d="M122 334v8" stroke="${ecD}" stroke-width="2"/><g fill="${ec}" stroke="${ecD}" stroke-width="1.5"><circle cx="122" cy="350" r="6"/><circle cx="122" cy="364" r="7"/><circle cx="122" cy="379" r="8"/></g>`);
    else if (s.earrings === 'butterfly') earrings = M(`<circle cx="122" cy="330" r="4" fill="${ec}"/><path d="M122 334v8" stroke="${ecD}" stroke-width="2"/><g transform="translate(122 359)">${fbxButterfly(.55, ec, fbxMix(ec,.35))}</g>`);
    else if (s.earrings === 'chandelier') earrings = M(`<circle cx="122" cy="330" r="4" fill="${ec}"/><path d="M122 334v9m-11 0v9m11-9v13m11-13v9" stroke="${ecD}" stroke-width="2"/><g fill="${ec}" stroke="${ecD}" stroke-width="1.5"><circle cx="111" cy="357" r="4"/><circle cx="122" cy="366" r="5"/><circle cx="133" cy="357" r="4"/></g>`);

    // --- ожерелье
    const nc = s.necklaceColor || '#e8c462', ncD = fbxMix(nc, -0.32);
    let necklace = '';
    if (s.necklace === 'chain') necklace = `<path d="M194 444Q240 500 286 444" fill="none" stroke="${ncD}" stroke-width="3"/><path d="M194 444Q240 500 286 444" fill="none" stroke="${nc}" stroke-width="1.4" stroke-dasharray="3 4"/>`;
    else if (s.necklace === 'ribbon') necklace = `<path d="M194 444Q240 492 286 444" fill="none" stroke="${nc}" stroke-width="7" stroke-linecap="round"/><path d="M240 481Q225 469 226 483Q232 491 240 486Q248 491 254 483Q255 469 240 481Z" fill="${fbxMix(nc,.25)}" stroke="${ncD}" stroke-width="1.5"/>`;
    else if (s.necklace === 'star') necklace = `<path d="M194 444Q240 500 286 444" fill="none" stroke="${nc}" stroke-width="2.8"/><g transform="translate(240 484)"><path d="${fbxStar(13)}" fill="${nc}" stroke="${ncD}" stroke-width="2"/></g>`;
    else if (s.necklace === 'layered') necklace = `<path d="M194 438Q240 480 286 438M190 450Q240 518 290 450" fill="none" stroke="${nc}" stroke-width="3"/><circle cx="240" cy="498" r="6" fill="${nc}" stroke="${ncD}" stroke-width="2"/>`;
    else if (s.necklace === 'collar') necklace = `<path d="M202 426Q240 459 278 426L269 450Q240 468 211 450Z" fill="${nc}" stroke="${ncD}" stroke-width="2.5"/><path d="M214 438Q240 454 266 438" fill="none" stroke="#fff" stroke-width="2" opacity=".65"/>`;
    else if (s.necklace === 'gem') necklace = `<path d="M194 444Q240 500 286 444" fill="none" stroke="${nc}" stroke-width="3"/><path d="M240 476l12 12-12 16-12-16z" fill="#9ad6f4" stroke="${ncD}" stroke-width="2.5"/><path d="M240 478v22" stroke="#fff" stroke-width="2" opacity=".7"/>`;
    else if (s.necklace === 'butterfly') necklace = `<path d="M194 444Q240 500 286 444" fill="none" stroke="${nc}" stroke-width="2.5"/><g transform="translate(240 483)">${fbxButterfly(.62, nc, fbxMix(nc,.4))}</g>`;
    else if (s.necklace === 'lariat') necklace = `<path d="M194 444Q240 496 286 444M240 482v34q0 11 8 11" fill="none" stroke="${nc}" stroke-width="3" stroke-linecap="round"/><circle cx="248" cy="527" r="5" fill="${nc}" stroke="${ncD}" stroke-width="2"/>`;
    else if (s.necklace === 'pearl') {
      let pearls = '';
      for (let i = 0; i <= 10; i++) { const p = q([194, 444], [240, 500], [286, 444], i / 10); pearls += `<circle cx="${fbxR(p[0])}" cy="${fbxR(p[1])}" r="6.5" fill="#fffaf0" stroke="${nc}" stroke-width="2"/><circle cx="${fbxR(p[0] - 2)}" cy="${fbxR(p[1] - 2)}" r="1.8" fill="#fff"/>`; }
      necklace = pearls;
    } else if (s.necklace === 'heart') necklace = `<path d="M194 444Q240 496 286 444" fill="none" stroke="${ncD}" stroke-width="3"/><path d="M194 444Q240 496 286 444" fill="none" stroke="${nc}" stroke-width="1.6"/><g transform="translate(240 482)"><path d="${fbxHeart(1.9)}" fill="#f17aa6" stroke="${ncD}" stroke-width="2.2"/><circle cx="-5" cy="-6" r="2.4" fill="#fff" opacity=".8"/></g>`;
    else if (s.necklace === 'choker') necklace = `<path d="M212 422Q240 442 268 422" fill="none" stroke="${ncD}" stroke-width="11" stroke-linecap="round"/><path d="M212 422Q240 442 268 422" fill="none" stroke="${nc}" stroke-width="7" stroke-linecap="round"/><g transform="translate(240 438)"><path d="M0-8 7 0 0 9-7 0Z" fill="#fff" stroke="${ncD}" stroke-width="2"/></g>`;
    else if (s.necklace === 'flower') necklace = `<path d="M194 444Q240 496 286 444" fill="none" stroke="${nc}" stroke-width="2.6"/><g transform="translate(240 480)">${fbxFlower(9, '#f7a8cb', nc)}</g><g transform="translate(214 466) scale(.6)">${fbxFlower(9, '#ffd6e6', nc)}</g><g transform="translate(266 466) scale(.6)">${fbxFlower(9, '#ffd6e6', nc)}</g>`;

    // Back hair is behind the torso: locks stop at the shoulders and never cover the neck/chest.
    return `${defs}${back}${body}${necklace}${ears}${faceShape}${blush}${shadow}${eyes}${liner}${lashes}${nose}${lips}${front}${brows}${earrings}`;
  }

  // ------------------------------------------------------------------ рука
  // Полностью новая кисть: тыльная сторона левой руки, геометрия снята по схеме
  // «Как рисовать кисть руки» (лист 003) в пиксельных координатах референса.
  // В координаты модели переводится одной трансформацией FBX_HAND_MAP.
  _fingers() {
    // base → ctrl → tip: осевая линия (квадратичная кривая), пальцы чуть сходятся к среднему.
    // wb/wt — ширина у основания/у кончика; dip/pip — уровни суставов; nail — ноготь (уровень основания, полуширина, длина).
    return [
      { id: 'little', base: [192, 505], ctrl: [190, 400], tip: [197, 286], wb: 47, wt: 37, dip: 340, pip: 389, nail: { y: 323, hw: 12, H: 31 } },
      { id: 'ring', base: [250, 482], ctrl: [249, 350], tip: [259, 216], wb: 54, wt: 42, dip: 286, pip: 343, nail: { y: 259, hw: 15, H: 37 } },
      { id: 'middle', base: [309, 472], ctrl: [308, 320], tip: [304, 175], wb: 57, wt: 46, dip: 246, pip: 309, nail: { y: 217, hw: 16, H: 37 } },
      { id: 'index', base: [377, 472], ctrl: [379, 340], tip: [373, 211], wb: 56, wt: 45, dip: 281, pip: 343, nail: { y: 255, hw: 16, H: 39 } },
    ];
  }

  // Точка/касательная/ширина пальца в параметре t (0 — основание, 1 — кончик).
  _fingerAt(f, t) {
    const { base: a, ctrl: c, tip: b } = f;
    const u = 1 - t;
    const p = [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
    let dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const ty = (y) => (a[1] - y) / (a[1] - b[1]);
    const g = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
    // Суставы чуть толще фаланг — как на схеме.
    const w = f.wb + (f.wt - f.wb) * t + 2.6 * g(t, ty(f.pip), 0.06) + 1.3 * g(t, ty(f.dip), 0.045) - 1.2 * g(t, (ty(f.pip) + ty(f.dip)) / 2, 0.05);
    return { p, d: [dx, dy], n: [dy, -dx], w };
  }
  _fingerTAtY(f, y) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (this._fingerAt(f, m).p[1] > y) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  // Контур пальца: две стороны + скруглённая подушечка; сглаживание Catmull-Rom.
  _fingerPath(f) {
    const r = f.wt / 2, L = Math.hypot(f.tip[0] - f.base[0], f.tip[1] - f.base[1]);
    const tc = 1 - r / L;
    const left = [], right = [];
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * tc, s = this._fingerAt(f, t), h = s.w / 2;
      left.push([s.p[0] + s.n[0] * h, s.p[1] + s.n[1] * h]);
      right.push([s.p[0] - s.n[0] * h, s.p[1] - s.n[1] * h]);
    }
    const e = this._fingerAt(f, tc), C = e.p, h = e.w / 2;
    const arc = [];
    for (let i = 1; i < 8; i++) {
      const a = (i / 8) * Math.PI;
      // слегка уплощённая подушечка
      const cx = -Math.cos(a) * h, cy = Math.sin(a) * h * 0.96;
      arc.push([C[0] + e.n[0] * -cx * 1 + e.d[0] * cy, C[1] + e.n[1] * -cx + e.d[1] * cy]);
    }
    const pts = [...left, ...arc, ...right.reverse()];
    // Сглаживаем боковые стороны открытой линией, а основание замыкаем прямо:
    // замкнутая интерполяция раздувает точку основания наружу маленьким бугорком.
    return this._smooth(pts, false) + 'Z';
  }

  _smooth(P, closed) {
    const n = P.length, at = (i) => P[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${fbxR(P[0][0])} ${fbxR(P[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += `C${fbxR(p1[0] + (p2[0] - p0[0]) / 6)} ${fbxR(p1[1] + (p2[1] - p0[1]) / 6)} ${fbxR(p2[0] - (p3[0] - p1[0]) / 6)} ${fbxR(p2[1] - (p3[1] - p1[1]) / 6)} ${fbxR(p2[0])} ${fbxR(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }

  // Ноготь в точке пальца: позиция основания (кутикулы) и угол.
  _nailFrames() {
    const F = this._fingers();
    const fr = F.map((f) => {
      const t = this._fingerTAtY(f, f.nail.y), s = this._fingerAt(f, t);
      return { x: s.p[0], y: s.p[1], ang: Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI + 90, hw: f.nail.hw, H: f.nail.H };
    });
    // большой палец: виден сбоку, ноготь смещён к внешнему краю и наклонён наружу
    fr.push({ x: 527.5, y: 443, ang: 17, hw: 12.5, H: 38, thumb: true });
    return fr;
  }

  // Длина свободного края ногтя: форма задаёт базу, выбранная длина — прибавку
  // (пропорционально ширине конкретного ногтя, чтобы мизинец не обгонял средний палец).
  _nailExt(shape, length, hw = 15) {
    const base = { round: 2, oval: 8, almond: 12, square: 5, stiletto: 19 }[shape] ?? 8;
    const k = hw / 15;
    if (length === 'short') return fbxR(Math.max(1, base * 0.3) * k);
    if (length === 'long') return fbxR((base + 13) * k);
    if (length === 'xlong') return fbxR((base + 28) * k);
    return fbxR(base * k);
  }

  // Рисунок на ноготке (локальные координаты ногтя: 0 — кутикула, -H — кончик).
  _nailArt(kind, ac, hw, H, ext, cid, i) {
    if (!kind || kind === 'none') return '';
    const sc = fbxR(hw / 12), cy = fbxR(-H * 0.48), acD = fbxMix(ac, -0.32);
    const light = (() => { const n = parseInt(String(ac).slice(1), 16); return ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255) > 690; })();
    const fruit = light ? '#e8403f' : ac, fruitD = fbxMix(fruit, -0.32);
    const leaf = light ? '#5fbf5a' : ac;
    const at = (inner, s = 1, dx = 0, dy = cy) => `<g transform="translate(${fbxR(dx)} ${fbxR(dy)}) scale(${fbxR(sc * s)})">${inner}</g>`;
    const clip = (inner) => `<g clip-path="url(#${cid})">${inner}</g>`;
    switch (kind) {
      case 'flower': return at(fbxFlower(4, ac, '#ffd36e'));
      case 'heart': return at(`<path d="${fbxHeart(1)}" fill="${ac}"/>`, 0.9);
      case 'star': return `<g transform="translate(0 ${cy})"><path d="${fbxStar(hw * 0.62)}" fill="${ac}"/></g>`;
      case 'french': return clip(`<path d="M${-hw - 2} ${fbxR(-H + ext + 4)}Q0 ${fbxR(-H + ext + 12)} ${hw + 2} ${fbxR(-H + ext + 4)}" fill="none" stroke="${ac}" stroke-width="3.2"/>`);
      case 'sparkle': return `<g transform="translate(${fbxR(hw * 0.15)} ${cy})"><path d="${fbxStar(hw * 0.7, hw * 0.16, 4)}" fill="${ac}"/></g><circle cx="${fbxR(-hw * 0.4)}" cy="${fbxR(-H * 0.74)}" r="1.4" fill="${ac}"/>`;
      case 'butterfly': return `<g transform="translate(0 ${cy})">${fbxButterfly(fbxR(sc * 0.42), ac, fbxMix(ac, -0.1))}</g>`;
      case 'apple': return at(`<path d="M0-3.5C-3-6-8-5-8 .5C-8 5-4 8.5-1.6 8C-.6 7.8.6 7.8 1.6 8C4 8.5 8 5 8 .5C8-5 3-6 0-3.5Z" fill="${fruit}" stroke="${fruitD}" stroke-width=".9"/><path d="M0-3.5Q.4-6.5 1.8-8.2" stroke="#7a4a2a" stroke-width="1.3" stroke-linecap="round" fill="none"/><path d="M.9-5.4Q4.5-9.2 6.6-6.2Q4-3.7.9-5.4Z" fill="#5fbf5a"/><ellipse cx="-4" cy="-.6" rx="1.3" ry="2.2" fill="#fff" opacity=".7"/>`, 0.85);
      case 'cherry': return at(`<path d="M-3 2Q-1-5 2-8M3.6 3Q3-4 2-8" stroke="#4f9e53" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M2-8Q6-10 7.5-7Q5-5.6 2-8Z" fill="#5fbf5a"/><circle cx="-3.4" cy="3.6" r="3.6" fill="${fruit}" stroke="${fruitD}" stroke-width=".8"/><circle cx="3.8" cy="4.6" r="3.6" fill="${fruit}" stroke="${fruitD}" stroke-width=".8"/><circle cx="-4.6" cy="2.4" r="1" fill="#fff" opacity=".8"/><circle cx="2.6" cy="3.4" r="1" fill="#fff" opacity=".8"/>`, 0.9);
      case 'strawberry': return at(`<path d="M0 8.5C-5.5 6-7.5 0-6.5-3C-4.5-5.2 4.5-5.2 6.5-3C7.5 0 5.5 6 0 8.5Z" fill="${fruit}" stroke="${fruitD}" stroke-width=".8"/><path d="M-5.5-3.6-2.6-5.2 0-7.6 2.6-5.2 5.5-3.6 2-2.6 0-4-2-2.6Z" fill="#5fbf5a"/><g fill="#ffe27a">${[[-3, -.5], [0, 0], [3, -.5], [-2, 3], [1.6, 3], [0, 5.8], [-4.2, 1.6], [4.2, 1.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".5" ry=".8"/>`).join('')}</g>`, 0.85);
      case 'crystal': return at(`<path d="M0-8.5 6.5-3 0 8.5-6.5-3Z" fill="${ac}" stroke="${acD}" stroke-width=".9" stroke-linejoin="round"/><path d="M-6.5-3H6.5M-3-3 0-8.5 3-3M-3-3 0 8.5 3-3" fill="none" stroke="#fff" stroke-width=".8" opacity=".75"/><path d="M-2.4-5.4-1.2-3.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="${fbxStar(2.6, .7, 4)}" transform="translate(6 -7)" fill="#fff"/>`, 0.95);
      case 'rhinestones': return [0.24, 0.5, 0.76].map((t, j) => {
        const r = hw * (j === 1 ? 0.24 : 0.17), xx = fbxR((t - 0.5) * hw * 1.4), yy = fbxR(-H * 0.2 - (j === 1 ? 1.5 : 0));
        return `<circle cx="${xx}" cy="${yy}" r="${fbxR(r)}" fill="${ac}" stroke="${acD}" stroke-width=".8"/><path d="M${fbxR(xx - r * 0.7)} ${yy}H${fbxR(+xx + r * 0.7)}M${xx} ${fbxR(yy - r * 0.7)}V${fbxR(+yy + r * 0.7)}" stroke="#fff" stroke-width=".6" opacity=".7"/><circle cx="${fbxR(xx - r * 0.35)}" cy="${fbxR(yy - r * 0.35)}" r="${fbxR(r * 0.3)}" fill="#fff"/>`;
      }).join('') + `<circle cx="0" cy="${fbxR(-H * 0.36)}" r="${fbxR(hw * 0.1)}" fill="${ac}" stroke="${acD}" stroke-width=".5"/>`;
      case 'moon': return at(`<path d="M2.5-7.5A7.5 7.5 0 1 0 2.5 7.5A5.8 5.8 0 1 1 2.5-7.5Z" fill="${ac}" stroke="${acD}" stroke-width=".8"/><path d="${fbxStar(2.6, 1.1)}" transform="translate(5 -3)" fill="${ac}"/>`, 0.95);
      case 'rainbow': return at(`<g fill="none" stroke-linecap="round"><path d="M-7.5 3A7.5 7.5 0 0 1 7.5 3" stroke="#ff6b8a" stroke-width="2.2"/><path d="M-5.3 3A5.3 5.3 0 0 1 5.3 3" stroke="#ffd36e" stroke-width="2.2"/><path d="M-3.1 3A3.1 3.1 0 0 1 3.1 3" stroke="#7ed9b4" stroke-width="2.2"/></g><g fill="#fff" stroke="#d9e4f2" stroke-width=".5"><circle cx="-7" cy="4" r="2.2"/><circle cx="-4.6" cy="4.6" r="1.8"/><circle cx="7" cy="4" r="2.2"/><circle cx="4.6" cy="4.6" r="1.8"/></g>`);
      case 'cloud': return at(`<path d="M-7 3.5Q-9.5 3.5-9.5 1Q-9.5-1.6-6.8-1.6Q-6.4-5.4-2.6-5.4Q.2-7.6 3-5Q7.2-5.4 7.2-1.4Q9.6-.8 9.2 1.6Q8.8 3.6 6.4 3.5Z" fill="${ac}" stroke="${acD}" stroke-width=".9" stroke-linejoin="round"/><path d="M-5 0Q-4.4-2.4-2 -2.8" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`, 0.9);
      case 'snowflake': return at(`<g stroke="${ac}" stroke-width="1.3" stroke-linecap="round" fill="none">${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0-7.5V7.5M-2-5.5 0-3.6 2-5.5M-2 5.5 0 3.6 2 5.5"/></g>`).join('')}</g><circle r="1.3" fill="${ac}"/>`);
      case 'lightning': return at(`<path d="M2.2-8.5-4.6 1.2H-.4L-2.4 8.5 5-2H.8Z" fill="${ac}" stroke="${acD}" stroke-width=".8" stroke-linejoin="round"/>`, 0.95);
      case 'leaf': return at(`<path d="M0 8C-6.5 2.5-5.5-5 0-8.5C5.5-5 6.5 2.5 0 8Z" fill="${leaf}" stroke="${fbxMix(leaf, -0.35)}" stroke-width=".8"/><path d="M0 8V-6.5M0 1-3.2-1.8M0-2.5 3-5M0 4.4 3 1.6" stroke="${fbxMix(leaf, 0.45)}" stroke-width=".8" fill="none" stroke-linecap="round"/>`, 0.9);
      case 'balloon': return at(`<ellipse cx="0" cy="-2.6" rx="5" ry="6" fill="${ac}" stroke="${acD}" stroke-width=".8"/><path d="M-1.2 3.4H1.2L0 4.6Z" fill="${acD}"/><path d="M0 4.6Q-2 7 0 9.5" stroke="${acD}" stroke-width=".8" fill="none"/><ellipse cx="-2" cy="-5" rx="1.1" ry="1.8" fill="#fff" opacity=".75"/>`, 0.92);
      case 'candy': return at(`<path d="M0 3.5V10" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cy="-1.6" r="5.6" fill="#fff" stroke="${acD}" stroke-width=".8"/><path d="M0-1.6m-4 0a4 4 0 1 1 8 0a2.8 2.8 0 1 1-5.6 0a1.6 1.6 0 1 1 3.2 0" fill="none" stroke="${ac}" stroke-width="1.6" stroke-linecap="round"/>`, 0.9);
      case 'music': return at(`<path d="M-3.2 4.6V-5.6L4.6-7.6V2.6" fill="none" stroke="${ac}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3.2-3.4 4.6-5.4" stroke="${ac}" stroke-width="1.8"/><ellipse cx="-5" cy="5" rx="2.4" ry="1.8" transform="rotate(-20 -5 5)" fill="${ac}"/><ellipse cx="2.8" cy="3" rx="2.4" ry="1.8" transform="rotate(-20 2.8 3)" fill="${ac}"/>`, 0.95);
      case 'paw': return at(`<ellipse cx="0" cy="3" rx="4" ry="3.4" fill="${ac}"/><circle cx="-4.6" cy="-1.6" r="1.7" fill="${ac}"/><circle cx="-1.7" cy="-4.6" r="1.8" fill="${ac}"/><circle cx="1.9" cy="-4.6" r="1.8" fill="${ac}"/><circle cx="4.8" cy="-1.6" r="1.7" fill="${ac}"/>`, 0.92);
      case 'bow': return at(`<path d="M0 0C-4-6-9-4-8.4 0C-7.8 4-4 3 0 0ZM0 0C4-6 9-4 8.4 0C7.8 4 4 3 0 0Z" fill="${ac}" stroke="${acD}" stroke-width=".8"/><path d="M-1 1-3 7M1 1 3 7" stroke="${ac}" stroke-width="1.5" stroke-linecap="round"/><circle r="1.6" fill="${acD}"/>`, 0.95);
      case 'dots': {
        let g = '';
        const r = fbxR(hw * 0.15);
        for (let row = 0; row * hw * 0.62 < H + 4; row++) for (let col = -2; col <= 2; col++) g += `<circle cx="${fbxR((col + (row % 2) * 0.5) * hw * 0.62)}" cy="${fbxR(-2 - row * hw * 0.55)}" r="${r}" fill="${ac}"/>`;
        return clip(g);
      }
      case 'stripes': {
        let g = '';
        for (let j = -6; j < 12; j++) g += `<path d="M${-hw - 6} ${fbxR(-j * hw * 0.62)}l${hw * 2 + 12} ${fbxR(-(hw * 2 + 12) * 0.55)}" stroke="${ac}" stroke-width="${fbxR(hw * 0.17)}"/>`;
        return clip(g);
      }
      case 'leopard': {
        let g = '';
        for (let j = 0; j < 9; j++) {
          const xx = fbxR(Math.sin(j * 2.4 + i) * hw * 0.62), yy = fbxR(-H * (0.1 + ((j * 0.618) % 1) * 0.8)), r = fbxR(hw * 0.16);
          g += `<ellipse cx="${xx}" cy="${yy}" rx="${r}" ry="${fbxR(r * 0.8)}" fill="${fbxMix(ac, 0.4)}"/><path d="M${fbxR(xx - r * 1.2)} ${yy}A${fbxR(r * 1.2)} ${fbxR(r)} 0 0 1 ${fbxR(+xx + r * 0.6)} ${fbxR(yy - r * 0.9)}M${fbxR(+xx + r * 1.2)} ${fbxR(+yy + r * 0.2)}A${fbxR(r * 1.2)} ${fbxR(r)} 0 0 1 ${fbxR(xx - r * 0.2)} ${fbxR(+yy + r * 1)}" stroke="${acD}" stroke-width="${fbxR(hw * 0.08)}" fill="none" stroke-linecap="round"/>`;
        }
        return clip(g);
      }
      default: return '';
    }
  }

  // Центр кольца в координатах модели (для превью и волшебной палочки).
  _ringPoint() {
    const f = this._fingers()[1], c = this._fingerAt(f, this._fingerTAtY(f, 398));
    return [c.p[0] * 0.88 - 80.8 - c.d[0] * 3, c.p[1] * 0.88 - 120.88 - c.d[1] * 3];
  }

  // Окно предпросмотра карточки: для ногтей учитывает выбранную длину.
  _crop(cat, s) {
    if (['shape', 'length', 'polish', 'art'].includes(cat)) {
      const ext = this._nailExt(s.shape, s.length, 16);
      const size = Math.max(76, Math.round(58 + ext * 0.88 + 26));
      return `${fbxR(247 - size * 0.66)} ${fbxR(110 - size)} ${size} ${size}`;
    }
    if (cat === 'rings') { const [x, y] = this._ringPoint(); return `${fbxR(x - 42)} ${fbxR(y - 44)} 84 84`; }
    return FBX_CROP[cat];
  }

  _hand(s, k) {
    const skin = s.toneColor || '#f7cfb3';
    const skinD = fbxMix(skin, -0.16), skinDD = fbxMix(skin, -0.3), line = fbxMix(skin, -0.45), skinL = fbxMix(skin, 0.42);
    const q = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    const F = this._fingers();

    // Ладонь + большой палец одним контуром (перепонки между пальцами, выемка у большого пальца, запястье, предплечье).
    // Начало и нижняя точка края вычисляются по реальной кривой мизинца — контуры стыкуются точно.
    const lf = F[0];
    const edgeAt = (y) => {
      const t = this._fingerTAtY(lf, y), pt = this._fingerAt(lf, t);
      return [pt.p[0] + pt.n[0] * pt.w / 2, pt.p[1] + pt.n[1] * pt.w / 2];
    };
    const web = edgeAt(472);
    const root = edgeAt(505);
    const palm = `M${fbxR(web[0])} ${fbxR(web[1])}L214 444Q220 431 227 440L274 431Q279 419 285 428L334 427Q343 415 352 425L398 427L404 424`
      + 'C410 445 418 470 428 495C433 507 438 518 444 521Q449 523 453 514'
      + 'C465 495 477 472 482 455C486 440 490 421 503 408C515 396 540 392 551 407C558 420 541 440 536 458'
      + 'C532 478 529 497 519 515C503 545 478 592 450 628C430 654 411 676 406 705L408 800L226 800L222 722'
      + `C219 700 206 672 196 642C186 612 ${fbxR(root[0] + 1.5)} 568 ${fbxR(root[0])} 532Z`;
    const fp = F.map((f) => this._fingerPath(f));
    const shapes = [palm, ...fp];
    const all = shapes.map((d) => `<path d="${d}"/>`).join('');

    // Силуэт: сначала обводка всех частей, затем заливка поверх — получается единый контур без швов внутри.
    const outline = `<g fill="${line}" stroke="${line}" stroke-width="6.4" stroke-linejoin="round">${all}</g>`;
    const fill = `<g fill="url(#fbxHs${k})">${all}</g>`;

    // Объём: мягкая тень по краям, блики по осям пальцев, костяшки, сухожилия.
    let vol = '';
    // Мягкие светлые акценты обозначают костяшки; убрана сплошная размытая тень
    // по всему силуэту ладони, которая давала тёмную полосу на переходе к запястью.
    const knuckles = [[200, 486, 15], [248, 459, 17], [310, 440, 18], [379, 452, 17]];
    for (const [x, y, r] of knuckles) {
      vol += `<ellipse cx="${x}" cy="${y - 2}" rx="${r * 0.8}" ry="${r * 0.55}" fill="${skinL}" opacity=".48" filter="url(#fbxBl${k})"/>`;
    }
    F.forEach((f) => {
      const tb = this._fingerTAtY(f, f.pip + 40), te = this._fingerTAtY(f, f.nail.y + 6);
      const a = this._fingerAt(f, tb), b = this._fingerAt(f, te), m = this._fingerAt(f, (tb + te) / 2);
      const o = -m.w * 0.12;
      vol += `<path d="M${fbxR(a.p[0] + a.n[0] * o)} ${fbxR(a.p[1] + a.n[1] * o)}Q${fbxR(m.p[0] + m.n[0] * o)} ${fbxR(m.p[1] + m.n[1] * o)} ${fbxR(b.p[0] + b.n[0] * o)} ${fbxR(b.p[1] + b.n[1] * o)}" fill="none" stroke="${skinL}" stroke-width="${fbxR(f.wt * 0.28)}" stroke-linecap="round" opacity=".6" filter="url(#fbxBl${k})"/>`;
      // бугорок над средним суставом
      const j = this._fingerAt(f, this._fingerTAtY(f, f.pip));
      vol += `<ellipse cx="${fbxR(j.p[0])}" cy="${fbxR(j.p[1] - 2)}" rx="${fbxR(j.w * 0.32)}" ry="${fbxR(j.w * 0.2)}" fill="${skinL}" opacity=".6" filter="url(#fbxBl${k})"/>`;
    });
    // Не затемняем плоскость ладони и переход к большому пальцу.

    // Чёткие штрихи: складки суставов, линия у перепонки большого пальца, бугорок локтевой кости.
    let det = '';
    const crease = (f, y, n, span) => {
      const t = this._fingerTAtY(f, y), c = this._fingerAt(f, t);
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 4.2, hl = c.w * span * (1 - Math.abs(i - (n - 1) / 2) * 0.18);
        const cx = c.p[0] + c.d[0] * -off, cy = c.p[1] + c.d[1] * -off;
        const x1 = cx + c.n[0] * hl, y1 = cy + c.n[1] * hl, x2 = cx - c.n[0] * hl, y2 = cy - c.n[1] * hl;
        const bx = cx - c.d[0] * 2.2, by = cy - c.d[1] * 2.2;
        det += `<path d="M${fbxR(x1)} ${fbxR(y1)}Q${fbxR(bx)} ${fbxR(by)} ${fbxR(x2)} ${fbxR(y2)}" fill="none" stroke="${line}" stroke-width="1.5" stroke-linecap="round" opacity="${i === (n - 1) / 2 || n === 2 ? 0.55 : 0.35}"/>`;
      }
    };
    F.forEach((f) => { crease(f, f.pip, 3, 0.3); crease(f, f.dip, 2, 0.24); });
    // складки большого пальца (межфаланговый сустав, вид сбоку)
    det += `<path d="M503 470Q518 469 531 476M504 480Q517 481 530 488M507 489Q514 493 520 498" fill="none" stroke="${line}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>`;
    det += `<path d="M444 523Q438 532 433 538M455 520Q452 532 446 546" fill="none" stroke="${line}" stroke-width="1.4" stroke-linecap="round" opacity=".4"/>`;
    det += `<path d="M213 712Q219 724 214 738" fill="none" stroke="${line}" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>`;
    det += `<path d="M196 640Q206 662 212 690" fill="none" stroke="${line}" stroke-width="1.3" stroke-linecap="round" opacity=".25"/>`;
    det += `<path d="M412 676Q420 650 438 634" fill="none" stroke="${line}" stroke-width="1.3" stroke-linecap="round" opacity=".25"/>`;

    // ---------------------------------------------------------- ногти
    const pol = s.polishColor || '#f28fb0', polD = fbxMix(pol, -0.3), polL = fbxMix(pol, 0.45);
    const art = s.artColor || '#ffffff';
    const fin = FBX_CHOICES.polish.includes(s.polish) ? s.polish : 'cream';
    let nails = '';
    this._nailFrames().forEach(({ x, y, ang, hw, H: h0 }, i) => {
      // Свободный край = форма × длина. Ложе ногтя (h0) не меняется, растёт только кончик.
      const ext = this._nailExt(s.shape, s.length, hw);
      const H = fbxR(h0 + ext);
      const cut = `L${hw} -2Q${fbxR(hw * 0.85)} 4 0 4Q${fbxR(-hw * 0.85)} 4 ${-hw} -2Z`;
      let d;
      if (s.shape === 'square') d = `M${-hw} -2L${fbxR(-hw * 1.02)} ${fbxR(-H + 3)}Q${fbxR(-hw * 1.02)} ${-H} ${-hw + 3} ${-H}L${hw - 3} ${-H}Q${fbxR(hw * 1.02)} ${-H} ${fbxR(hw * 1.02)} ${fbxR(-H + 3)}${cut}`;
      else if (s.shape === 'round') d = `M${-hw} -2L${-hw} ${fbxR(-H + hw)}A${hw} ${hw} 0 0 1 ${hw} ${fbxR(-H + hw)}${cut}`;
      else if (s.shape === 'oval') d = `M${-hw} -2L${-hw} ${fbxR(-H + hw * 1.35)}A${hw} ${fbxR(hw * 1.35)} 0 0 1 ${hw} ${fbxR(-H + hw * 1.35)}${cut}`;
      else if (s.shape === 'stiletto') d = `M${-hw} -2L${-hw} ${fbxR(-H * 0.5)}Q${fbxR(-hw * 0.7)} ${fbxR(-H * 0.84)} 0 ${-H}Q${fbxR(hw * 0.7)} ${fbxR(-H * 0.84)} ${hw} ${fbxR(-H * 0.5)}${cut}`;
      else d = `M${-hw} -2L${-hw} ${fbxR(-H * 0.56)}Q${fbxR(-hw * 0.9)} ${fbxR(-H * 0.94)} 0 ${-H}Q${fbxR(hw * 0.9)} ${fbxR(-H * 0.94)} ${hw} ${fbxR(-H * 0.56)}${cut}`;
      const cid = `fbxNc${k}${i}`, gid = `fbxNg${k}${i}`;
      const clip = (inner) => `<g clip-path="url(#${cid})">${inner}</g>`;
      const box = `x="${-hw - 4}" y="${fbxR(-H - 4)}" width="${hw * 2 + 8}" height="${fbxR(H + 12)}"`;
      let n = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
      // ногтевой валик: тень кожи вокруг пластины
      n += `<path d="M${fbxR(-hw - 2)} ${fbxR(-h0 * 0.55)}L${fbxR(-hw - 2)} 0Q0 9 ${fbxR(hw + 2)} 0L${fbxR(hw + 2)} ${fbxR(-h0 * 0.55)}" fill="none" stroke="${skinDD}" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`;

      // --- покрытие: базовая заливка пластины
      let fillC = pol, strokeC = polD, fillOp = 1, grad = '';
      if (fin === 'french' || fin === 'ombre') { fillC = '#fbe1dc'; strokeC = '#d9a99f'; }
      else if (fin === 'marble') { fillC = '#fbf8f6'; strokeC = fbxMix(pol, -0.12); }
      else if (fin === 'cateye') { fillC = fbxMix(pol, -0.58); strokeC = fbxMix(pol, -0.7); }
      else if (fin === 'jelly') { fillOp = 0.6; }
      else if (fin === 'chrome') {
        grad = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${-hw}" y1="0" x2="${hw}" y2="0"><stop offset="0" stop-color="${polD}"/><stop offset=".28" stop-color="${polL}"/><stop offset=".42" stop-color="#ffffff"/><stop offset=".6" stop-color="${pol}"/><stop offset=".85" stop-color="${polD}"/><stop offset="1" stop-color="${polL}"/></linearGradient>`;
        fillC = `url(#${gid})`;
      } else if (fin === 'velvet') {
        grad = `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${fbxR(-hw * 0.15)}" cy="${fbxR(-H * 0.52)}" r="${fbxR(Math.max(hw * 1.25, H * 0.62))}"><stop offset="0" stop-color="${fbxMix(pol, 0.28)}"/><stop offset=".55" stop-color="${pol}"/><stop offset="1" stop-color="${fbxMix(pol, -0.42)}"/></radialGradient>`;
        fillC = `url(#${gid})`;
      } else if (fin === 'holo') {
        grad = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${-hw}" y1="0" x2="${hw}" y2="${-H}"><stop offset="0" stop-color="#ff8fc8"/><stop offset=".22" stop-color="#ffe08a"/><stop offset=".42" stop-color="#9ff0c8"/><stop offset=".62" stop-color="#8fd3ff"/><stop offset=".82" stop-color="#c8a2ff"/><stop offset="1" stop-color="#ff9ad5"/></linearGradient>`;
        fillC = `url(#${gid})`;
      } else if (fin === 'shimmer') {
        grad = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${-H}"><stop offset="0" stop-color="${fbxMix(pol, -0.12)}"/><stop offset=".5" stop-color="${fbxMix(pol, 0.22)}"/><stop offset="1" stop-color="${pol}"/></linearGradient>`;
        fillC = `url(#${gid})`;
      }
      if (fin === 'ombre') grad = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${fbxR(-H * 0.08)}" x2="0" y2="${fbxR(-H * 0.86)}"><stop offset="0" stop-color="${pol}" stop-opacity="0"/><stop offset="1" stop-color="${pol}"/></linearGradient>`;
      n += grad;
      if (fin === 'jelly') n += `<path d="${d}" fill="#fbe1dc"/>`;
      n += `<path d="${d}" fill="${fillC}" fill-opacity="${fillOp}" stroke="${strokeC}" stroke-width="1.6" stroke-linejoin="round"/>`;
      // объём пластины: тень по бокам
      if (fin !== 'chrome' && fin !== 'velvet') n += clip(`<path d="M${-hw} 4V${-H}M${hw} 4V${-H}" stroke="${fin === 'french' || fin === 'ombre' ? '#e7b8ae' : fin === 'marble' ? '#e6dfe4' : polD}" stroke-width="${fbxR(hw * 0.5)}" opacity="${fin === 'matte' ? 0.22 : 0.35}"/>`);

      // --- покрытие: верхние слои
      if (fin === 'french') n += clip(`<path d="M${-hw - 4} ${fbxR(-H + ext + 6)}Q0 ${fbxR(-H + ext + 14)} ${hw + 4} ${fbxR(-H + ext + 6)}V${fbxR(-H - 6)}H${-hw - 4}Z" fill="${pol}"/>`);
      else if (fin === 'ombre') n += clip(`<rect ${box} fill="url(#${gid})"/>`);
      else if (fin === 'holo') n += clip(`<rect ${box} fill="url(#${gid})" opacity=".55"/><path d="M${-hw} ${fbxR(-H * 0.3)}L${hw} ${fbxR(-H * 0.62)}" stroke="#fff" stroke-width="${fbxR(hw * 0.35)}" opacity=".35"/>`);
      else if (fin === 'cateye') {
        const a1 = `M${fbxR(-hw * 1.6)} ${fbxR(-H * 0.22)}L${fbxR(hw * 1.6)} ${fbxR(-H * 0.74)}`;
        n += clip(`<path d="${a1}" stroke="${polL}" stroke-width="${fbxR(hw * 1.05)}" opacity=".32"/><path d="${a1}" stroke="${fbxMix(pol, 0.6)}" stroke-width="${fbxR(hw * 0.55)}" opacity=".65"/><path d="${a1}" stroke="#fff" stroke-width="${fbxR(hw * 0.16)}" opacity=".7"/>`);
      } else if (fin === 'marble') {
        n += clip(`<path d="M${fbxR(-hw * 1.2)} ${fbxR(-H * 0.15)}C${fbxR(-hw * 0.2)} ${fbxR(-H * 0.28)} ${fbxR(-hw * 0.5)} ${fbxR(-H * 0.5)} ${fbxR(hw * 0.4)} ${fbxR(-H * 0.62)}S${fbxR(hw * 0.6)} ${fbxR(-H * 0.9)} ${fbxR(hw * 1.2)} ${fbxR(-H * 0.98)}" fill="none" stroke="${pol}" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`
          + `<path d="M${fbxR(-hw * 0.6)} ${fbxR(-H * 0.36)}Q${fbxR(-hw * 0.9)} ${fbxR(-H * 0.6)} ${fbxR(-hw * 1.2)} ${fbxR(-H * 0.7)}M${fbxR(hw * 0.1)} ${fbxR(-H * 0.6)}Q${fbxR(hw * 0.7)} ${fbxR(-H * 0.48)} ${fbxR(hw * 1.2)} ${fbxR(-H * 0.4)}" fill="none" stroke="${polL}" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`
          + `<path d="M${fbxR(-hw * 1.1)} ${fbxR(-H * 0.84)}Q${fbxR(-hw * 0.2)} ${fbxR(-H * 0.76)} ${fbxR(hw * 0.2)} ${fbxR(-H * 0.86)}" fill="none" stroke="#e3be5c" stroke-width="1" opacity=".9"/>`);
      }
      if (fin === 'glitter') {
        let g = '';
        for (let j = 0; j < 11 + Math.round(ext / 4); j++) g += `<circle cx="${fbxR(Math.sin(j * 2.3 + i) * hw * 0.8)}" cy="${fbxR(-H * (0.08 + ((j * 0.618) % 1) * 0.86))}" r="${j % 3 ? 1.2 : 1.9}" fill="${j % 2 ? '#fff' : '#ffe9a0'}"/>`;
        n += clip(g);
      } else if (fin === 'shimmer' || fin === 'velvet') {
        let g = '';
        const cnt = fin === 'shimmer' ? 26 : 18;
        for (let j = 0; j < cnt; j++) g += `<circle cx="${fbxR(Math.sin(j * 3.7 + i * 1.3) * hw * 0.92)}" cy="${fbxR(-H * (0.04 + ((j * 0.381 + i * 0.07) % 1) * 0.92))}" r="${fin === 'shimmer' ? 0.75 : 0.55}" fill="${fin === 'shimmer' ? '#fff' : fbxMix(pol, -0.5)}" opacity="${fin === 'shimmer' ? 0.7 : 0.35}"/>`;
        n += clip(g);
      }
      // блики: у каждого покрытия своя сила отражения
      const strong = fin === 'gloss' || fin === 'jelly' || fin === 'chrome' || fin === 'holo' || fin === 'cateye';
      const hlPath = `M${fbxR(-hw * 0.45)} ${fbxR(-H * 0.18)}Q${fbxR(-hw * 0.55)} ${fbxR(-H * 0.45)} ${fbxR(-hw * 0.4)} ${fbxR(-H * 0.68)}`;
      if (fin === 'satin') n += clip(`<path d="${hlPath}" fill="none" stroke="#fff" stroke-width="${fbxR(hw * 0.55)}" stroke-linecap="round" opacity=".22"/>`);
      else if (fin === 'matte') n += clip(`<path d="${hlPath}" fill="none" stroke="#fff" stroke-width="${fbxR(hw * 0.4)}" stroke-linecap="round" opacity=".08"/>`);
      else if (fin !== 'velvet') {
        const hl = strong ? 0.95 : fin === 'french' || fin === 'ombre' ? 0.5 : 0.6;
        n += `<path d="${hlPath}" fill="none" stroke="#fff" stroke-width="${strong ? 3.4 : 2.2}" stroke-linecap="round" opacity="${hl}"/>`;
        if (strong) n += `<circle cx="${fbxR(hw * 0.4)}" cy="${fbxR(-H * 0.22)}" r="1.8" fill="#fff" opacity=".9"/>`;
      }
      n += this._nailArt(s.art, art, hw, H, ext, cid, i);
      nails += `<g transform="translate(${fbxR(x)} ${fbxR(y)}) rotate(${fbxR(ang)})">${n}</g>`;
    });

    // ---------------------------------------------------------- кольцо (безымянный, основная фаланга)
    let ring = '';
    if (s.rings && s.rings !== 'none' && FBX_CHOICES.rings.includes(s.rings)) {
      const f = F[1];
      const frame = (yy) => {
        const c = this._fingerAt(f, this._fingerTAtY(f, yy));
        return { c, dx: c.d[0], dy: c.d[1], nx: c.n[0], ny: c.n[1], cx: c.p[0], cy: c.p[1], r: c.w / 2 - 1 };
      };
      const band = (yy, col, w = 6.5, extra = '') => {
        const { dx, dy, nx, ny, cx, cy, r } = frame(yy), colD = fbxMix(col, -0.35);
        const p1 = `${fbxR(cx + nx * r)} ${fbxR(cy + ny * r)}`, p2 = `${fbxR(cx - nx * r)} ${fbxR(cy - ny * r)}`, pc = `${fbxR(cx - dx * 9)} ${fbxR(cy - dy * 9)}`;
        const dd = `M${p1}Q${pc} ${p2}`;
        return `<path d="${dd}" fill="none" stroke="${colD}" stroke-width="${fbxR(w + 3.5)}" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>${extra.replace(/D_PATH/g, dd)}`;
      };
      const rc = s.ringsColor || '#b38be6', rcD = fbxMix(rc, -0.35);
      const gold = '#e8c462', goldD = fbxMix(gold, -0.35);
      const type = s.rings;
      const mainCol = type === 'gold' || type === 'twist' ? rc : gold;
      const shine = `<path d="D_PATH" fill="none" stroke="#fff" stroke-width="1.8" opacity=".7" stroke-dasharray="6 9"/>`;
      if (type === 'double') ring = band(410, gold, 5.5, shine) + band(394, rc, 5.5, shine);
      else if (type === 'twist') ring = band(398, gold, 7) + band(398, rc, 7, '').replace(/stroke-width="10.5"/, 'stroke-width="0"').replace(/stroke-linecap="round"\/>$/, 'stroke-linecap="round" stroke-dasharray="5 5"/>') + band(398, '#fff', 1.6, '').replace(/stroke-width="5.1"/, 'stroke-width="0"');
      else ring = band(398, mainCol, 6.5, shine);
      const { dx, dy, nx, ny, cx, cy, r } = frame(398);
      const gx = fbxR(cx - dx * 4), gy = fbxR(cy - dy * 4);
      const at = (inner, sc = 1) => `<g transform="translate(${gx} ${gy}) scale(${sc})">${inner}</g>`;
      if (type === 'pearl') ring += `<circle cx="${gx}" cy="${gy}" r="11" fill="#fffaf0" stroke="${goldD}" stroke-width="2"/><circle cx="${fbxR(gx - 3)}" cy="${fbxR(gy - 3)}" r="3.4" fill="#fff"/>`;
      else if (type === 'heart') ring += at(`<path d="${fbxHeart(1.6)}" fill="${rc}" stroke="${rcD}" stroke-width="2"/><circle cx="-4.5" cy="-5.5" r="2.2" fill="#fff" opacity=".8"/>`);
      else if (type === 'gem') ring += at(`<path d="M0-13 11-3 0 12-11-3Z" fill="${rc}" stroke="${rcD}" stroke-width="2" stroke-linejoin="round"/><path d="M-11-3H11M0-13-4-3 0 12 4-3Z" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>`, 1.1);
      else if (type === 'flower') ring += at(`<g stroke="${rcD}" stroke-width=".6">${fbxFlower(5.2, rc, gold)}</g><circle cx="-1.6" cy="-1.6" r="1.4" fill="#fff" opacity=".85"/>`, 1.15);
      else if (type === 'star') ring += at(`<path d="${fbxStar(12.5, 5.4)}" fill="${rc}" stroke="${rcD}" stroke-width="2" stroke-linejoin="round"/><circle cx="-3" cy="-4" r="2" fill="#fff" opacity=".8"/>`);
      else if (type === 'butterfly') ring += at(fbxButterfly(0.62, rc, fbxMix(rc, 0.35)));
      else if (type === 'crown') ring += at(`<path d="M-12 5-12-6-6-1 0-11 6-1 12-6 12 5Z" fill="${gold}" stroke="${goldD}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-1" r="3" fill="${rc}" stroke="${rcD}" stroke-width="1"/><circle cx="-7" cy="2" r="1.8" fill="${rc}"/><circle cx="7" cy="2" r="1.8" fill="${rc}"/><circle cx="0" cy="-11.5" r="1.8" fill="#fff"/>`, 1.05);
      else if (type === 'moon') ring += at(`<path d="M3-11A11 11 0 1 0 3 11A8.4 8.4 0 1 1 3-11Z" fill="${rc}" stroke="${rcD}" stroke-width="2" stroke-linejoin="round"/><path d="${fbxStar(4.2, 1.8)}" transform="translate(7 -4)" fill="#fff6c8" stroke="${goldD}" stroke-width=".8"/>`);
      else if (type === 'bow') ring += at(`<path d="M0 0C-8-11-18-6-15 2C-13 8-5 6 0 0ZM0 0C8-11 18-6 15 2C13 8 5 6 0 0Z" fill="${rc}" stroke="${rcD}" stroke-width="1.8"/><circle r="3.6" fill="${rcD}"/>`);
      else if (type === 'eternity') {
        for (let j = -2; j <= 2; j++) {
          const t = j / 2.6, px = cx + nx * r * t - dx * 9 * (1 - t * t) * 0.9, py = cy + ny * r * t - dy * 9 * (1 - t * t) * 0.9;
          ring += `<circle cx="${fbxR(px)}" cy="${fbxR(py)}" r="3.6" fill="${rc}" stroke="#fff" stroke-width="1.2"/><circle cx="${fbxR(px - 1)}" cy="${fbxR(py - 1)}" r="1" fill="#fff"/>`;
        }
      } else if (type === 'gold') ring += `<path d="M${fbxR(cx + nx * r * 0.7 + dx * 6)} ${fbxR(cy + ny * r * 0.7 + dy * 6)}Q${fbxR(cx - dx * 3)} ${fbxR(cy - dy * 3)} ${fbxR(cx - nx * r * 0.7 + dx * 6)} ${fbxR(cy - ny * r * 0.7 + dy * 6)}" fill="none" stroke="${fbxMix(mainCol, 0.35)}" stroke-width="2.4" stroke-linecap="round"/>`;
    }

    // ---------------------------------------------------------- браслет (по ширине запястья)
    let bracelet = '';
    const bc = s.braceletsColor || '#e8c462', bcD = fbxMix(bc, -0.35), bcL = fbxMix(bc, 0.45);
    const A = [214, 0], B = [311, 0], Cc = [408, 0];
    const P = (y) => [[A[0], y], [B[0], y + 30], [Cc[0], y]];
    const arc = (y) => `M${A[0]} ${y}Q${B[0]} ${y + 30} ${Cc[0]} ${y}`;
    const along = (y, t) => { const pp = P(y); return q(pp[0], pp[1], pp[2], t); };
    const tang = (t) => Math.atan2(60 * (1 - t) - 60 * t, 194) * 180 / Math.PI * 0.5;
    const thread = (y, w = 2.6, col = bcD) => `<path d="${arc(y)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    const bt = s.bracelets;
    if (bt === 'gold') bracelet = `<path d="${arc(686)}" fill="none" stroke="${bcD}" stroke-width="12" stroke-linecap="round"/><path d="${arc(686)}" fill="none" stroke="${bc}" stroke-width="8" stroke-linecap="round"/><path d="${arc(707)}" fill="none" stroke="${bcD}" stroke-width="9" stroke-linecap="round"/><path d="${arc(707)}" fill="none" stroke="${bc}" stroke-width="5" stroke-linecap="round"/><path d="${arc(684)}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".7" stroke-dasharray="10 12"/>`;
    else if (bt === 'pearl') { let pb = ''; for (let i = 0; i <= 14; i++) { const p = along(692, i / 14); pb += `<circle cx="${fbxR(p[0])}" cy="${fbxR(p[1])}" r="7" fill="#fffaf0" stroke="${bc}" stroke-width="1.8"/><circle cx="${fbxR(p[0] - 2)}" cy="${fbxR(p[1] - 2)}" r="1.7" fill="#fff"/>`; } bracelet = pb; }
    else if (bt === 'charm') {
      bracelet = `<path d="${arc(690)}" fill="none" stroke="${bcD}" stroke-width="5.5" stroke-dasharray="7 3"/>`;
      [[0.27, 'heart'], [0.5, 'star'], [0.73, 'flower']].forEach(([t, kind]) => {
        const p = along(690, t), x = fbxR(p[0]), y = fbxR(p[1]);
        bracelet += `<path d="M${x} ${y}v11" stroke="${bcD}" stroke-width="2"/><g transform="translate(${x} ${fbxR(p[1] + 22)}) scale(1.1)">${kind === 'heart' ? `<path d="${fbxHeart(1.4)}" fill="#ff8fb5" stroke="#c94f7e" stroke-width="1.6"/>` : kind === 'star' ? `<path d="${fbxStar(10)}" fill="${bc}" stroke="${bcD}" stroke-width="1.6"/>` : fbxFlower(5, '#b9a3f0')}</g>`;
      });
    } else if (bt === 'ribbon') bracelet = `<path d="${arc(692)}" fill="none" stroke="${bcD}" stroke-width="19" stroke-linecap="round"/><path d="${arc(692)}" fill="none" stroke="${bc}" stroke-width="15" stroke-linecap="round"/><g transform="translate(311 707)"><path d="M0 0C-26-20-40 2-26 13C-15 20-6 9 0 0ZM0 0C26-20 40 2 26 13C15 20 6 9 0 0Z" fill="${bc}" stroke="${bcD}" stroke-width="2"/><path d="M-4 4-15 33M4 4 15 33" stroke="${bc}" stroke-width="7.5" stroke-linecap="round"/><circle r="6.5" fill="${bcD}"/></g>`;
    else if (bt === 'bangle') bracelet = `<path d="${arc(694)}" fill="none" stroke="${bcD}" stroke-width="24" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="${bc}" stroke-width="19" stroke-linecap="round"/><path d="${arc(688)}" fill="none" stroke="${bcL}" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="${arc(701)}" fill="none" stroke="${bcD}" stroke-width="2" stroke-linecap="round" opacity=".45"/>`;
    else if (bt === 'beads') {
      const cols = [bc, '#ffffff', bcL, '#ffd36e', bcD, '#9ad6f4'];
      bracelet = thread(694, 2);
      for (let i = 0; i <= 15; i++) { const p = along(694, i / 15), c = cols[i % cols.length]; bracelet += `<circle cx="${fbxR(p[0])}" cy="${fbxR(p[1])}" r="7.6" fill="${c}" stroke="${fbxMix(c, -0.35)}" stroke-width="1.6"/><circle cx="${fbxR(p[0] - 2.2)}" cy="${fbxR(p[1] - 2.4)}" r="2" fill="#fff" opacity=".85"/>`; }
    } else if (bt === 'chain') {
      for (let i = 0; i <= 17; i++) { const t = i / 17, p = along(694, t), rot = fbxR(tang(t) + (i % 2 ? 0 : 0)); bracelet += `<g transform="translate(${fbxR(p[0])} ${fbxR(p[1])}) rotate(${rot})"><ellipse rx="${i % 2 ? 6.6 : 7.4}" ry="${i % 2 ? 3 : 4.6}" fill="none" stroke="${bcD}" stroke-width="4.2"/><ellipse rx="${i % 2 ? 6.6 : 7.4}" ry="${i % 2 ? 3 : 4.6}" fill="none" stroke="${bc}" stroke-width="2.2"/></g>`; }
    } else if (bt === 'cuff') {
      bracelet = `<path d="${arc(696)}" fill="none" stroke="${bcD}" stroke-width="32" stroke-linecap="butt"/><path d="${arc(696)}" fill="none" stroke="${bc}" stroke-width="27" stroke-linecap="butt"/><path d="${arc(684)}" fill="none" stroke="${bcL}" stroke-width="2.4"/><path d="${arc(708)}" fill="none" stroke="${bcL}" stroke-width="2.4"/>`;
      [[0.3, '#9ad6f4', 6], [0.5, '#ff8fb5', 8.5], [0.7, '#b9a3f0', 6]].forEach(([t, c, rr]) => { const p = along(696, t); bracelet += `<g transform="translate(${fbxR(p[0])} ${fbxR(p[1])})"><path d="M0 ${-rr}L${rr} 0 0 ${rr} ${-rr} 0Z" fill="${c}" stroke="${fbxMix(c, -0.4)}" stroke-width="1.5"/><path d="M${-rr / 2} ${-rr / 2}L0 0" stroke="#fff" stroke-width="1.4" opacity=".8"/></g>`; });
    } else if (bt === 'friendship') {
      bracelet = `<path d="${arc(694)}" fill="none" stroke="${bcD}" stroke-width="19" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="${bc}" stroke-width="15" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="#ffffff" stroke-width="15" stroke-dasharray="5 9"/><path d="${arc(694)}" fill="none" stroke="#ffd36e" stroke-width="5" stroke-dasharray="5 9" stroke-dashoffset="7"/>`;
      bracelet += `<g transform="translate(404 696)"><circle r="5" fill="${bcD}"/><path d="M0 4-6 24M0 4 3 25M1 4 9 22" stroke="${bc}" stroke-width="3" stroke-linecap="round"/></g>`;
    } else if (bt === 'tennis') {
      bracelet = thread(694, 3);
      for (let i = 0; i <= 16; i++) { const t = i / 16, p = along(694, t); bracelet += `<g transform="translate(${fbxR(p[0])} ${fbxR(p[1])}) rotate(${fbxR(tang(t))})"><rect x="-5.2" y="-5.2" width="10.4" height="10.4" rx="1.6" fill="${bcD}"/><path d="M0-4.4 4.4 0 0 4.4-4.4 0Z" fill="#f4fbff" stroke="${bc}" stroke-width="1"/><circle cx="-1.2" cy="-1.2" r="1" fill="#fff"/></g>`; }
    } else if (bt === 'hearts') {
      bracelet = thread(692, 3);
      for (let i = 0; i <= 6; i++) { const t = 0.07 + i * 0.143, p = along(692, t); bracelet += `<g transform="translate(${fbxR(p[0])} ${fbxR(p[1])}) rotate(${fbxR(tang(t))}) scale(1.05)"><path d="${fbxHeart(1.15)}" fill="${bc}" stroke="${bcD}" stroke-width="1.6"/><circle cx="-3.2" cy="-4" r="1.5" fill="#fff" opacity=".8"/></g>`; }
    } else if (bt === 'flowers') {
      bracelet = `<path d="${arc(694)}" fill="none" stroke="#4f9e53" stroke-width="5" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="#8edb86" stroke-width="2" stroke-linecap="round"/>`;
      for (let i = 0; i <= 7; i++) { const t = 0.04 + i * 0.131, p = along(694, t); bracelet += `<g transform="translate(${fbxR(p[0])} ${fbxR(p[1])})"><path d="M5 4Q12 6 13 12Q6 11 5 4Z" fill="#7ccf7a"/>${fbxFlower(4.8, i % 2 ? '#ffffff' : bc, '#ffd36e')}</g>`; }
    } else if (bt === 'butterfly') {
      bracelet = thread(690, 3.2) + `<path d="${arc(690)}" fill="none" stroke="${bcL}" stroke-width="1.2" stroke-dasharray="3 5"/>`;
      const p = along(690, 0.5);
      bracelet += `<path d="M${fbxR(p[0])} ${fbxR(p[1])}v10" stroke="${bcD}" stroke-width="2"/><g transform="translate(${fbxR(p[0])} ${fbxR(p[1] + 26)})">${fbxButterfly(0.95, bc, fbxMix(bc, 0.38))}</g>`;
      [0.28, 0.72].forEach((t) => { const pp = along(690, t); bracelet += `<circle cx="${fbxR(pp[0])}" cy="${fbxR(pp[1] + 3)}" r="4" fill="#fffaf0" stroke="${bcD}" stroke-width="1.4"/>`; });
    } else if (bt === 'watch') {
      bracelet = `<path d="${arc(694)}" fill="none" stroke="${bcD}" stroke-width="20" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="${bc}" stroke-width="16" stroke-linecap="round"/><path d="${arc(694)}" fill="none" stroke="${bcD}" stroke-width="1.4" stroke-dasharray="2 9" opacity=".6"/>`;
      bracelet += `<g transform="translate(311 709)"><circle r="23" fill="url(#fbxGold)" stroke="#a9832f" stroke-width="2.4"/><circle r="18" fill="#fffdf8" stroke="#e7d3a0" stroke-width="1.4"/>${[0, 1, 2, 3].map((j) => `<circle cx="${fbxR(Math.cos(j * Math.PI / 2) * 14)}" cy="${fbxR(Math.sin(j * Math.PI / 2) * 14)}" r="1.6" fill="${bcD}"/>`).join('')}<path d="M0 0V-11M0 0 8 4" stroke="#5a4660" stroke-width="2.2" stroke-linecap="round"/><circle r="2.2" fill="${bc}"/><path d="M-12-9Q-6-15 2-15" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8" fill="none"/></g>`;
    } else if (bt === 'spiral') {
      [[680, bc], [692, bcL], [704, bcD], [716, bc]].forEach(([yy, c]) => { bracelet += `<path d="${arc(yy)}" fill="none" stroke="${fbxMix(c, -0.3)}" stroke-width="6.5" stroke-linecap="round"/><path d="${arc(yy)}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`; });
      bracelet += `<path d="${arc(679)}" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="8 14" opacity=".75"/>`;
    }

    const defs = `<defs>`
      + `<linearGradient id="fbxHs${k}" gradientUnits="userSpaceOnUse" x1="230" y1="180" x2="440" y2="780"><stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${skin}"/></linearGradient>`
      + `<linearGradient id="fbxFadeG${k}" gradientUnits="userSpaceOnUse" x1="0" y1="728" x2="0" y2="776"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
      + `<mask id="fbxFade${k}" maskUnits="userSpaceOnUse" x="100" y="120" width="520" height="700"><rect x="100" y="120" width="520" height="700" fill="url(#fbxFadeG${k})"/></mask>`
      + `<clipPath id="fbxHandClip${k}">${all}</clipPath>`
      + `<filter id="fbxBl${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>`
      + `<filter id="fbxBl2${k}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>`
      + `<filter id="fbxSh${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>`
      + `</defs>`;
    // Убираем общий смещённый силуэт-тень: он давал тёмную полосу на костяшках/запястье.
    const body = `<g mask="url(#fbxFade${k})">${outline}${fill}<g clip-path="url(#fbxHandClip${k})">${vol}${det}</g></g>`;
    return `${defs}<g transform="translate(-80.8 -120.88) scale(.88)">${body}${nails}${ring}${bracelet}</g>`;
  }

  // ------------------------------------------------------- инструменты/FX
  _toPoint(cat) {
    const cfg = FBX_TOOL[cat];
    const T = FBX_CATS.makeup.includes(cat) ? FBX_FACE_T : FBX_HAND_T;
    if (cat === 'rings') { const f = this._fingers()[1], c = this._fingerAt(f, this._fingerTAtY(f, 398)); return [T.x + (c.p[0] * 0.88 - 80.8) * T.s, T.y + (c.p[1] * 0.88 - 120.88) * T.s]; }
    return [T.x + cfg[1] * T.s, T.y + cfg[2] * T.s];
  }

  _toolSVG(kind, c) {
    const cD = fbxMix(c, -0.3);
    switch (kind) {
      case 'brush': return `<path d="M178-7 80-10V10L178 7Q190 0 178-7Z" fill="#f48fb8" stroke="#c4618c" stroke-width="2"/><path d="M92-4H168" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/><rect x="56" y="-12" width="26" height="24" rx="4" fill="url(#fbxGold)" stroke="#a9832f" stroke-width="2"/><path d="M58-11C30-26 6-16 0 0C6 16 30 26 58 11Z" fill="#f8e6da" stroke="#cfa996" stroke-width="2"/><path d="M26-15C12-10 3-5 0 0C3 5 12 10 26 15C18 6 18-6 26-15Z" fill="${c}"/>`;
      case 'pencil': return `<rect x="26" y="-7" width="150" height="14" rx="3" fill="#a0704c" stroke="#6d4a33" stroke-width="2"/><path d="M40-2H166" stroke="#d5a06f" stroke-width="2.5"/><path d="M26-7 0 0 26 7Z" fill="#f3d2a8" stroke="#6d4a33" stroke-width="1.6" stroke-linejoin="round"/><path d="M9-2.4 0 0 9 2.4Z" fill="${c}"/>`;
      case 'liner': return `<rect x="28" y="-8" width="100" height="16" rx="5" fill="#2c2230"/><rect x="120" y="-9" width="56" height="18" rx="6" fill="#ee8ab4" stroke="#b5557f" stroke-width="2"/><path d="M28-6 0 0 28 6Z" fill="${c}"/><path d="M40-4H116" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>`;
      case 'mascara': return `<rect x="0" y="-7" width="36" height="14" rx="7" fill="${c}"/><path d="M5-10v20M11-10v20M17-10v20M23-10v20M29-10v20" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><rect x="36" y="-2.5" width="36" height="5" fill="#9a9aa6"/><rect x="70" y="-9" width="104" height="18" rx="7" fill="#b28ae0" stroke="#7d58b8" stroke-width="2"/><rect x="70" y="-9" width="14" height="18" fill="url(#fbxGold)"/>`;
      case 'lipstick': return `<path d="M0-6 24-15H34V13H4Q-2 4 0-6Z" fill="${c}" stroke="${cD}" stroke-width="2"/><rect x="34" y="-16" width="22" height="32" rx="2" fill="url(#fbxGold)" stroke="#a9832f" stroke-width="2"/><rect x="56" y="-19" width="90" height="38" rx="6" fill="#f48fb8" stroke="#c4618c" stroke-width="2"/><path d="M66-10H136" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
      case 'comb': return `<path d="M0-26H170Q180-26 180-16V-8H0Z" fill="#f59ac0" stroke="#c5638e" stroke-width="2"/><path d="${Array.from({ length: 18 }, (_, i) => `M${6 + i * 9}-8V14`).join('')}" stroke="#c5638e" stroke-width="4" stroke-linecap="round"/><circle cx="160" cy="-17" r="4" fill="#fff" opacity=".7"/>`;
      case 'puff': return `<circle cx="38" cy="0" r="38" fill="#fff1f6" stroke="#e3a1c1" stroke-width="2.5"/><circle cx="38" cy="0" r="27" fill="none" stroke="#f6cfe0" stroke-width="2" stroke-dasharray="3 5"/><path d="M8-14Q0 0 8 14Q20 0 8-14Z" fill="${c}" opacity=".9"/><path d="M58-30Q94-50 104-20Q90-22 74-10Z" fill="#f290bc" stroke="#c45d8a" stroke-width="2"/>`;
      case 'wand': return `<path d="${fbxStar(22)}" fill="#ffe27a" stroke="#e0a43a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-6" cy="-6" r="4" fill="#fff"/><rect x="18" y="-4" width="150" height="8" rx="4" fill="#fff" stroke="#e3a1c1" stroke-width="2"/><path d="${Array.from({ length: 8 }, (_, i) => `M${30 + i * 17}-4l8 8`).join('')}" stroke="#f290bc" stroke-width="3"/>`;
      case 'polish': return `<path d="M0 0C4-7 14-8 24-5V5C14 8 4 7 0 0Z" fill="${c}"/><rect x="24" y="-3" width="46" height="6" fill="#5f5066"/><rect x="70" y="-14" width="90" height="28" rx="8" fill="#3d3342"/><path d="M80-7H150" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
      case 'file': return `<rect x="0" y="-10" width="170" height="20" rx="10" fill="#f6a9c6" stroke="#c4618c" stroke-width="2"/><rect x="110" y="-10" width="60" height="20" rx="10" fill="#c08bd6" stroke="#8a5ca0" stroke-width="2"/><g fill="#fff" opacity=".6">${Array.from({ length: 10 }, (_, i) => `<circle cx="${10 + i * 10}" cy="${i % 2 ? -3 : 3}" r="1.6"/>`).join('')}</g>`;
      default: return '';
    }
  }

  _playTool(cat, quick = false) {
    if (!this.fxEl || !FBX_TOOL[cat]) return;
    if (this.tool) { this.tool.el.remove(); this.tool = null; }
    const [tx, ty] = this._toPoint(cat);
    const color = this.state[cat + 'Color'] || (cat === 'shape' ? '#f6a9c6' : '#f28fb0');
    const el = document.createElementNS(FBX_NS, 'g');
    el.setAttribute('pointer-events', 'none');
    el.innerHTML = this._toolSVG(FBX_TOOL[cat][0], color);
    this.fxEl.append(el);
    this.tool = { el, tx, ty, t0: performance.now(), dur: quick ? 900 : 1300, color, burst: quick, cat };
    this._loop();
  }

  _burstModel(pt, color, n = 14) {
    const T = this.mode === 'makeup' ? FBX_FACE_T : FBX_HAND_T;
    this._burst(T.x + pt[0] * T.s, T.y + pt[1] * T.s, color, n, 240);
  }

  _burst(x, y, color, n = 12, spread = 120) {
    const cols = [color, '#fff', '#ffe28a', '#f7a8cb'];
    for (let i = 0; i < n; i++) {
      const el = document.createElementNS(FBX_NS, 'path');
      el.setAttribute('d', i % 3 === 0 ? fbxHeart(0.9) : fbxStar(9, 3.2, 4));
      el.setAttribute('fill', cols[i % cols.length]);
      el.setAttribute('stroke', 'rgba(190,90,140,.35)');
      el.setAttribute('pointer-events', 'none');
      this.fxEl.append(el);
      const a = Math.random() * Math.PI * 2, v = (0.35 + Math.random() * 0.65) * spread;
      this.particles.push({ el, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spread * 0.3, t0: performance.now(), life: 700 + Math.random() * 500, rot: Math.random() * 360, s: 0.8 + Math.random() * 0.9 });
    }
    this._loop();
  }

  _loop() { if (!this._raf) this._raf = requestAnimationFrame(this._tick); }

  _tick(now) {
    this._raf = 0;
    let busy = false;
    const tl = this.tool;
    if (tl) {
      const p = (now - tl.t0) / tl.dur;
      if (p >= 1) { tl.el.remove(); this.tool = null; }
      else {
        busy = true;
        const ease = (v) => 1 - Math.pow(1 - v, 3);
        let x, y, ang = -35, op = 1;
        const sx = tl.tx + 280, sy = tl.ty - 250;
        if (p < 0.28) { const e = ease(p / 0.28); x = sx + (tl.tx - sx) * e; y = sy + (tl.ty - sy) * e; op = Math.min(1, p / 0.12); }
        else if (p < 0.76) { const w = (p - 0.28) / 0.48; x = tl.tx + Math.sin(w * Math.PI * 6) * 13; y = tl.ty + Math.cos(w * Math.PI * 6) * 5; ang = -35 + Math.sin(w * Math.PI * 6) * 6; }
        else { const e = ease((p - 0.76) / 0.24); x = tl.tx + 240 * e; y = tl.ty - 260 * e; op = 1 - e; }
        if (!tl.burst && p > 0.4) { tl.burst = true; this._burst(tl.tx, tl.ty, tl.color, 12, 110); }
        tl.el.setAttribute('transform', `translate(${fbxR(x)} ${fbxR(y)}) rotate(${fbxR(ang)}) scale(1.25)`);
        tl.el.setAttribute('opacity', fbxR(op));
      }
    }
    this.particles = this.particles.filter((pt) => {
      const t = (now - pt.t0) / pt.life;
      if (t >= 1) { pt.el.remove(); return false; }
      const sec = (now - pt.t0) / 1000;
      const x = pt.x + pt.vx * sec, y = pt.y + pt.vy * sec + 140 * sec * sec;
      const sc = pt.s * (t < 0.2 ? t / 0.2 : 1 - (t - 0.2) * 0.6);
      pt.el.setAttribute('transform', `translate(${fbxR(x)} ${fbxR(y)}) rotate(${fbxR(pt.rot + t * 200)}) scale(${fbxR(sc)})`);
      pt.el.setAttribute('opacity', fbxR(1 - t * t));
      return true;
    });
    if (this.particles.length) busy = true;
    if (busy) this._loop();
  }
}
