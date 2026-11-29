/* ============================================================
   config.js — umumiy sozlamalar, klaviatura xaritasi, barmoqlar.
   Provides: $, PASS, MAXP, GOAL, KEY, TH, KEYMAP, ALT, ROWS,
             lab, cap, codeOf, FG, fobj, fing
   ============================================================ */
const $=s=>document.querySelector(s);

const PASS=80;       // keyingi ekranga ötiş: eng kam aniqlik (%)
const MAXP=2500;     // nihol uçun maksimal ball
const GOAL=900;      // kunlik maqsad (soniya)
const KEY='yozish.v3';
const TH=[0,500,1100,1700,2200]; // nihol bosqiçlari

// [ ] ; ' — öz belgisi bilan qoladi (matnda kerak bölişi mumkin). Faqat \ tugmasi tutuq (ʼ) uçun.
const KEYMAP={
 Backslash:['\\','|','ʼ']
};
// Yangi harflar mavjud tugmalarda yoziladi: W → ş, C → ç, Ctrl+O → ö, Ctrl+G → ğ (Shift bilan — bosh harf)
const NEWKEY={'ş':'KeyW','ç':'KeyC','ö':'KeyO','ğ':'KeyG'};
const CTRLK={'ö':1,'ğ':1};   // Ctrl bilan yoziladiganlar
const ROWS=[
 ['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight'],
 ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote'],
 ['KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash']
];
// Ingliz klaviaturasida yangi harf qanday yoziladi: [oldingi tugma, tugma]. [ ] ; ' \ öz vazifasida qoladi.
const ALT={'ö':['Ctrl','O'],'ğ':['Ctrl','G'],'ş':['','W'],'ç':['','C'],'ʼ':['',"'"]};
const PL={Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Comma:',',Period:'.',Slash:'/'};
const lab=c=>KEYMAP[c]?KEYMAP[c][2]:c.startsWith('Key')?c[3].toLowerCase():PL[c];
const cap=c=>KEYMAP[c]?KEYMAP[c][0].toUpperCase():lab(c).toUpperCase();
const codeOf={};ROWS.flat().forEach(c=>codeOf[lab(c)]=c);codeOf['ʼ']='Backslash';Object.assign(codeOf,NEWKEY);

// Qaysi barmoq bilan bosiladi: [id, nomi, tugmalar]
const FG=[
 ['lp','çap kiçik barmoq','KeyQ KeyA KeyZ'],
 ['lr','çap halqa barmoq','KeyW KeyS KeyX'],
 ['lm','çap örta barmoq','KeyE KeyD KeyC'],
 ['li','çap körsatkiç barmoq','KeyR KeyF KeyV KeyT KeyG KeyB'],
 ['ri','öng körsatkiç barmoq','KeyY KeyH KeyN KeyU KeyJ KeyM'],
 ['rm','öng örta barmoq','KeyI KeyK Comma'],
 ['rr','öng halqa barmoq','KeyO KeyL Period'],
 ['rp','öng kiçik barmoq','KeyP Semicolon Slash BracketLeft BracketRight Quote Backslash']
];
const fobj=c=>FG.find(x=>x[2].split(' ').includes(c));
const fing=c=>{const f=fobj(c);return f?f[1]:''};

// Yengil rejim: zaif qurilmalarda qotmaslik uçun (qöllar va yorqin effektlar öçadi, canvas yengillaşadi).
// '1' — yoqilgan, '0' — öçirilgan (foydalanuvçi tanlagan), yöq bölsa — qurilmaga qarab avtomatik.
let LITE=(()=>{
 try{const v=localStorage.getItem('yozish.lite');if(v==='1')return true;if(v==='0')return false}catch(e){}
 try{const n=navigator;if((n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.deviceMemory&&n.deviceMemory<=2))return true;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return true}catch(e){}
 return false;
})();
// Yulduz: aniqlikka qarab (96%+ — 3, 90%+ — 2, öşandan past — 1)
const starsOf=acc=>acc>=96?3:acc>=90?2:1;

// Google Apps Script veb-ilova manzili (Deploy > Web app URL). Bösh bölsa — röyhatdan ötiş, musobaqa va Qöşiş işlamaydi.
const API_URL='https://script.google.com/macros/s/AKfycby3ezexLlG6DKgJtw-0Fei3fRJinY2GltGETIfdGHW3jz2toU9r9pjqBpKkaA0k8f35/exec';
