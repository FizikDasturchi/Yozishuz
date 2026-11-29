/* ============================================================
   input.js — klaviatura bosişlarini qayta işlaş (maşq paytida).
   ENTER qoidasi: natija oynasida — yutsangiz keyingisiga, yutqazsangiz qaytadan.
   Öyin tugagan paytda (e'lon körinib turganda) ENTER natijani kutmay şuni darhol bajaradi.
   Depends: config.js, stats.js, sounds.js, hands.js, screens.js
   ============================================================ */
// Qoida: [ ] ; ' \ va Shift bilan { } : " | — ÖZ VAZIFASIDA qoladi (belgining özi yoziladi), çunki matnda ular ham kerak bölişi mumkin.
// Yangi harflar (ş ç ö ğ ʼ) şunday yoziladi:
//  1) Kompyuterida özbek/turk klaviatura bölsa — tizim harfning özini beradi (e.key = 'ş', 'ö' ...) va u töğridan-töğri qabul qilinadi.
//  2) Ingliz klaviaturasida:  Ctrl+O → ö,  Ctrl+G → ğ,  W → ş,  C → ç   (Shift bilan — bosh harf).
//     W va C özbek alifbosida yöq: matnda aynan w yoki c kelsa, özi yoziladi.
//  3) Tutuq (ʼ): apostrof tugmasi (') yoki \ — faqat matnda tutuq kelganda tutuq deb hisoblanadi, boşqa joyda ' ning özi yoziladi.
function curTarget(){
 try{return S.gm?(S.game?S.game.target():''):S.find?(S.found?'':S.fc):(S.text||'')[S.i]||''}catch(x){return ''}
}
function charOf(e){
 const k=e.key;
 if(e.ctrlKey||e.metaKey||e.altKey){
  if((e.ctrlKey||e.metaKey)&&!e.altKey){
   if(e.code==='KeyO')return e.shiftKey?'Ö':'ö';
   if(e.code==='KeyG')return e.shiftKey?'Ğ':'ğ';
  }
  return null;
 }
 if(k.length===1&&'şçöğŞÇÖĞ'.includes(k))return k;
  if(k.length===1&&'wWcC'.includes(k)){
  const tg=curTarget();
  if(tg&&tg.toLowerCase()===k.toLowerCase())return k;   // matnda aynan w/c bölsa — özini yozamiz
  return k==='w'?'ş':k==='W'?'Ş':k==='c'?'ç':'Ç';
 }
 if(k.length!==1)return null;
 // Tutuq: matnda ʼ (yoki apostrof) kelsa — apostrof tugmalari (' ` ´ ‘ ’ ʻ ʼ) va \ shuni yozadi. Boşqa joyda — belgining özi.
 if("'`´‘’ʻʼ".includes(k)||(e.code==='Backslash'&&k==='\\')){
  const tg=curTarget();
  if(tg&&"'`´‘’ʻʼ".includes(tg))return tg;
 }
 return k;   // [ ] ; ' \ { } : " | va boşqalar — öz holicha
}
addEventListener('keydown',e=>{
 if(e.target.tagName=='TEXTAREA'||$('#pr').hidden)return;
 if(e.key=='Escape'){exit();return}
 if(e.key=='Enter'){
  e.preventDefault();if(e.repeat)return;
  const now=Date.now();
  if(!$('#res').hidden){
   if(now-S.resAt<800)return;   // yulduz va ballarni körişga ulgurişi uçun / tasodifiy qo'şa bosişdan saqlaş
   const b=$('#go');if(b&&!b.disabled)b.click();
  }else if(S.gm&&S.ending&&!S.done){
   if(now-S.endAt<350)return;
   finish();   // faqat natija oynasini körsatadi (yulduz va ballar körinadi); keyingisiga — yana ENTER
  }else if(S.gm&&S.game&&S.game.enter&&!S.done){S.game.enter(now)   // Öyinlar: so'z topiş / zanjir — ENTER öyinning özida
  }else if(S.find&&S.found){const b=$('#fgo');if(b)b.click()
  }else if(S.tk&&!S.done&&!S.gm&&!S.find){typeKey('\u21b5',now)}   // 10 belgi: Enter — satr oxiridagi belgi (↵)
  return}
 if(e.key=='Backspace'){
  e.preventDefault();
  if(S.gm){if(S.game&&S.game.back&&!S.done&&!S.game.over)S.game.back();return}
  if(S.done||S.find||S.i<=0)return;
  S.i--;S.wr.delete(S.i);paint();return}
 if(S.done||(S.find&&S.found))return;
 const c=charOf(e);if(c===null)return;
 e.preventDefault();
 // Tugmani bosib turişda (key repeat) takroriy hodisalar tezlikni sun'iy oşirmasligi uçun rad etiladi
 if(e.repeat)return;
 const now=Date.now();
 if(S.gm){gameKey(c,now);return}
 typeKey(c,now);
});

// Bitta belgi yozildi (oddiy matn, topiş ekrani, sinov va 10 belgi uçun umumiy)
function typeKey(c,now){
 click(c===' '||c==='\u21b5');
 if(S.find){
  if(c===S.fc){S.found=true;S.bad=false;handsPress();snd.ding()}else{S.bad=true;snd.bad();shake($('#fc'))}
  paint();return}
 if(!S.t0){S.t0=now;S.tl=now;if(S.tm||CL.test)S.iv=setInterval(()=>{paint();if(S.tm&&Date.now()-S.t0>=S.tm*1000)finish(true)},250)}
 // Vaqt tugagan bö'lsa, taymer hali işlamagan bö'lsa ham bu bosiş hisobga olinmaydi (aks holda tezlik sun'iy oşadi)
 if(S.tm&&now-S.t0>=S.tm*1000){finish(true);return}
 const tg=S.text[S.i],okk=c===tg;
 S.tot++;
 if(tg!==' '&&!S.tk){const k=tg.toLowerCase(),v=P.keys[k]=P.keys[k]||{t:0,e:0};v.t++;if(!okk)v.e++}
 if(okk){S.tl=now;if(!CL.test)handsPress()}
 else{S.err++;S.wr.add(S.i);snd.bad();shake($('#txt'))}
 S.i++;
 if(S.i>=S.text.length){S.tl=now;finish();return}   // öxirgi bosiş (töğri bö'lsa ham, xato bö'lsa ham) vaqtga kiradi
 paint();
}

// Öyin paytida tugma: öyin özi töğri/xatoni hal qiladi, bu yerda statistika yuritiladi.
// (Öyinda tugma "tak" tovuşi yöq — öyinning özi musiqiy tovuş çiqaradi.)
function gameKey(c,now){
 const g=S.game;if(!g||g.over)return;
 const tg=g.target(),r=g.key(c);
 if(r===-1)return;
 if(!tg){kbSet(c);handsTouch(c)}   // nishonsiz öyinlarda (zanjir va h.k.) qöl va klaviatura bosilgan harfni kuzatadi
 if(!S.t0){S.t0=now;S.tl=now}
 S.tot++;
 if(tg&&tg!==' '){const k=tg.toLowerCase(),v=P.keys[k]=P.keys[k]||{t:0,e:0};v.t++;if(r===0)v.e++}
 if(r===1){S.i++;S.tl=now}else{S.err++;snd.bad()}
 paint();
}
// Tugma qöyvorilganda yengil tovuş (öyinda yöq)
addEventListener('keyup',e=>{
 if(e.target.tagName=='TEXTAREA'||$('#pr').hidden||$('#res').hidden===false||S.gm)return;
 if(charOf(e)===null)return;
 clickUp();
});

// Matn kiritiş maydonlarida (login, nom, ID va h.k.): Ctrl+O → ö, Ctrl+G → ğ.
// W → ş va C → ç faqat data-uz belgisi bor maydonlarda (ism, familiya, nom) — boşqa joylarda (parol, ID, eski lotin matni) özgarmaydi.
function insertAtCaret(t,ch){
 t.focus();
 let ok=false;try{ok=document.execCommand('insertText',false,ch)}catch(x){}
 if(!ok){const a=t.selectionStart,b=t.selectionEnd;t.setRangeText(ch,a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}
}
addEventListener('keydown',e=>{
 const t=e.target;if(!t||!t.tagName)return;
 const isTxt=t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&/^(text|search)$/.test(t.type||'text'));
 if(!isTxt||!$('#pr').hidden)return;
 let ch=null;
 if((e.ctrlKey||e.metaKey)&&!e.altKey){
  if(e.code==='KeyO')ch=e.shiftKey?'Ö':'ö';
  else if(e.code==='KeyG')ch=e.shiftKey?'Ğ':'ğ';
 }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&t.hasAttribute('data-uz')&&e.key.length===1){
  const m={w:'ş',W:'Ş',c:'ç',C:'Ç'};if(m[e.key])ch=m[e.key];
 }
 if(ch===null)return;
 e.preventDefault();insertAtCaret(t,ch);
});
