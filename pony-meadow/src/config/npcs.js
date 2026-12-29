import { PONY_DEFINITIONS } from './ponies.js';

// Palette references: MLP-VectorClub Friendship is Magic color guide (character sheets),
// with simple, production-friendly highlights for the game's existing vector renderer.
const templates = Object.fromEntries(PONY_DEFINITIONS.map((p) => [p.id, p]));
const cast = [
  {id:'spike',gender:'male',name:'Спайк',race:'dragon',ref:'pinkie',coat:'#985E9F',outline:'#704878',mane:'#2E992E',shine:'#50C356',stripe:'#96CE7D',eye:'#5EBA4A',zone:6,scale:.72,speed:.96},
  {id:'apple_bloom',gender:'female',name:'Эппл Блум',race:'earth',ref:'applejack',coat:'#F3F49B',outline:'#D1B568',mane:'#C52452',shine:'#F35F91',stripe:'#FBA93F',eye:'#B87722',zone:3,scale:.78,speed:1.08,bow:'#E83E83'},
  {id:'sweetie_belle',gender:'female',name:'Свитти Белль',race:'unicorn',ref:'rarity',coat:'#EFEDED',outline:'#BFBAC2',mane:'#B28DC1',shine:'#F6B8D2',stripe:'#824E93',eye:'#629558',zone:3,scale:.78,speed:.96,bow:'#E987C4'},
  {id:'scootaloo',gender:'female',name:'Скуталу',race:'pegasus',ref:'rainbow',coat:'#F9B764',outline:'#E9531B',mane:'#BD1F77',shine:'#F17AAE',stripe:'#8F205F',eye:'#8050A0',zone:3,scale:.79,speed:1.22,canFly:false},
  {id:'celestia',gender:'female',name:'Принцесса Селестия',race:'alicorn',ref:'rarity',coat:'#FEF7FB',outline:'#EECFE1',mane:'#48BAA9',shine:'#F2C4FD',stripe:'#D085D0',eye:'#E68CE3',zone:12,scale:1.10,speed:.91,flow:['#44B1CE','#50CDA5','#80A4EE','#E599F2']},
  {id:'luna',gender:'female',name:'Принцесса Луна',race:'alicorn',ref:'twilight',coat:'#363E7A',outline:'#12162C',mane:'#0C6182',shine:'#9CFBFF',stripe:'#1C4CC2',eye:'#67E6D0',zone:12,scale:.98,speed:1.02,flow:['#0C6182','#00B6A3','#1C4CC2']},
  {id:'cadance',gender:'female',name:'Принцесса Каденс',race:'alicorn',ref:'rarity',coat:'#FFCBE4',outline:'#E189B5',mane:'#532075',shine:'#DEC9EE',stripe:'#D03092',eye:'#58B9DB',zone:6,scale:1.00,speed:.98,flow:['#732DA2','#D03092','#F4E9A8']},
  {id:'sunset',gender:'female',name:'Сансет Шиммер',race:'unicorn',ref:'twilight',coat:'#FFCA54',outline:'#E19D00',mane:'#A11137',shine:'#FFEB8A',stripe:'#E1464A',eye:'#128574',zone:6,scale:1.02,speed:1.04,flow:['#E1464A','#FFEB8A'] },
  {id:'shining_armor',gender:'male',name:'Шайнинг Армор',race:'unicorn',ref:'applejack',coat:'#FFFFFF',outline:'#9C9AAD',mane:'#325394',shine:'#B1E8F2',stripe:'#57C4DD',eye:'#1A4859',zone:6,scale:1.02,speed:1.0,flow:['#57C4DD','#243871']},
  {id:'trixie',gender:'female',name:'Трикси',race:'unicorn',ref:'rarity',coat:'#6CB2EA',outline:'#338FCC',mane:'#B8E0F9',shine:'#D8EEFB',stripe:'#92CDF4',eye:'#6E4386',zone:12,scale:1.0,speed:.98},
  {id:'discord',gender:'male',name:'Дискорд',race:'draconequus',ref:'pinkie',coat:'#82746D',outline:'#4E403B',mane:'#F5F1E6',shine:'#FFFFFF',stripe:'#AAA49B',eye:'#F2D94E',zone:10,scale:1.08,speed:.88},
  {id:'big_mac',gender:'male',name:'Большой Мак',race:'earth',ref:'applejack',coat:'#E64A57',outline:'#A32141',mane:'#FBBA62',shine:'#FFE08B',stripe:'#EACA79',eye:'#5FBB4B',zone:3,scale:1.24,speed:.76},
  {id:'granny_smith',gender:'female',name:'Бабуля Смит',race:'earth',ref:'applejack',coat:'#DCEAA1',outline:'#879C58',mane:'#F4F1DC',shine:'#FFFFFF',stripe:'#D9D4B9',eye:'#6B8E54',zone:3,scale:.92,speed:.68},
  {id:'cheese_sandwich',gender:'male',name:'Чизз Сэндвич',race:'earth',ref:'pinkie',coat:'#FFB240',outline:'#AC6600',mane:'#683A00',shine:'#8D5A20',stripe:'#452300',eye:'#5FBB28',zone:10,scale:1.02,speed:1.02},
];
const positions = [
 [3000,620],[4680,650],[5250,570],[5670,620],[2800,555],[8740,635],[12620,610],
 [10200,570],[11300,640],[13050,620],[7400,560],[4960,620],[5520,690],[13420,610],
];
export const NPC_DEFINITIONS = Object.freeze(cast.map((c,i) => {
  const base=templates[c.ref];
  const colors={...base.colors,coat:c.coat,coatOutline:c.outline,coatFar:c.coat,coatShade:c.outline,coatHighlight:c.shine,earInner:c.stripe||c.outline,
    mane:c.mane,maneOutline:c.outline,maneHighlight:c.shine,maneShade:c.outline,stripe1:c.stripe||c.shine,stripe2:c.stripe||c.shine,
    eyeTop:c.eye,eyeMid:c.eye,eyeBottom:c.eye,eyeAccent:'#FFFFFF',magic:c.stripe||c.shine,sparkle:c.shine,ring:c.shine,freckles:null,
    hat:c.id==='trixie'?'#9C82DA':null,hatOutline:c.id==='trixie'?'#7B5ACE':null,hatLight:c.id==='trixie'?'#B7E0F9':null,hatShade:c.id==='trixie'?'#6E4386':null};
  const [x,z]=positions[i];
  return {...base,id:c.id,name:c.name,race:c.race,gender:c.gender,colors,isNPC:true,eyeStyle:['big_mac','shining_armor','cheese_sandwich'].includes(c.id)?'male':base.eyeStyle,
    hasHorn:['unicorn','alicorn'].includes(c.race),canFly:c.canFly ?? ['pegasus','alicorn'].includes(c.race),hasWings:['pegasus','alicorn'].includes(c.race),wingScale:c.id==='scootaloo'?.58:undefined,
    hasHat:c.id==='trixie',scale:c.scale,flowMane:c.flow||null,bowColor:c.bow||null,
    quirks:{...base.quirks,speedFactor:c.speed,sitChance:c.id==='discord'?.3:c.id==='granny_smith'?.58:.26,
      sillyChance:c.id==='discord'?.48:c.id==='cheese_sandwich'?.4:c.id==='scootaloo'?.32:.13,
      prefersTrot:['big_mac','shining_armor'].includes(c.id),prefersPronk:['scootaloo','cheese_sandwich'].includes(c.id)},
    favoriteIcons:c.id==='spike'?['diamond','heart','sparkle']:c.id==='luna'?['moon','star','cloud']:c.id==='discord'?['sparkle','balloon','moon']:c.id==='cheese_sandwich'?['balloon','confetti','music','heart','sparkle']:base.favoriteIcons,
    homeZone:c.zone,spawn:{x,z,alt:0,facing:i%2?1:-1}};
}));
