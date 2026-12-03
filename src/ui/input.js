/* ============================================================
   input.js — klaviatura bosişlarini qayta işlaş (maşq paytida).
   ENTER qoidasi: natija oynasida — yutsangiz keyingisiga, yutqazsangiz qaytadan.
   Öyin tugagan paytda (e'lon körinib turganda) ENTER natijani kutmay şuni darhol bajaradi.
   Depends: config.js, stats.js, sounds.js, hands.js, screens.js
   ============================================================ */
// Qoida: ; ' : " va \ öz vazifasida qoladi (belgining özi yoziladi), çunki matnda ular ham kerak bölişi mumkin.
// Yangi harflar (ş ç ö ğ ʼ) şunday yoziladi:
//  1) Kompyuterida özbek/turk klaviatura bölsa — tizim harfning özini beradi (e.key = 'ş', 'ö' ...) va u töğridan-töğri qabul qilinadi.
//  2) Ingliz klaviaturasida:  [ → ö,  ] → ğ,  W → ş,  C → ç   (Shift bilan — bosh harf: { } W C).
//     W, C, [ va ] özbek alifbosida harf emas: matnda aynan şu belgi kelsa, özi yoziladi.
//  3) Tutuq (ʼ): apostrof tugmasi (') yoki \ — faqat matnda tutuq kelganda tutuq deb hisoblanadi, boşqa joyda ' ning özi yoziladi.
//  4) Telefon / planşetda: ekrandagi klaviatura (vkeys.js) — u ham şu yerdagi doChar / doEnter / doBack ni çaqiradi.
const APOS="'`´‘’ʻʼ";
const NEWCH={w:'ş',W:'Ş',c:'ç',C:'Ç','[':'ö','{':'Ö',']':'ğ','}':'Ğ'};
function curTarget(){
 try{return S.gm?(S.game?S.game.target():''):S.find?(S.found?'':S.fc):(S.text||'')[S.i]||''}catch(x){return ''}
}
function charOf(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return null;
 const k=e.key;
 if(!k||k.length!==1)return null;
 if('şçöğŞÇÖĞ'.includes(k))return k;
 if(NEWCH[k]){
  const tg=curTarget();
  return tg===k?k:NEWCH[k];   // matnda aynan şu belgi bölsa — özini yozamiz
 }
 // Tutuq: matnda ʼ (yoki apostrof) kelsa — apostrof tugmalari (' ` ´ ‘ ’ ʻ ʼ) va \ shuni yozadi. Boşqa joyda — belgining özi.
 if(APOS.includes(k)||(e.code==='Backslash'&&k==='\\')){
  const tg=curTarget();
  if(tg&&APOS.includes(tg))return tg;
 }
 return k;
}
// Umumiy amallar (jismoniy va ekrandagi klaviatura uçun bir xil)
function doEnter(){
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
}
function doBack(){
 if(S.gm){if(S.game&&S.game.back&&!S.done&&!S.game.over)S.game.back();return}
 if(S.done||S.find||S.i<=0)return;
 S.i--;S.wr.delete(S.i);paint();
}
function doChar(c){
 if(S.done||(S.find&&S.found))return;
 const now=Date.now();
 if(S.gm){gameKey(c,now);return}
 typeKey(c,now);
}
addEventListener('keydown',e=>{
 if(e.target.tagName=='TEXTAREA'||$('#pr').hidden)return;
 if(e.key&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&typeof vkHardware==='function')vkHardware();   // jismoniy klaviatura aniqlandi
 if(e.key=='Escape'){exit();return}
 if(e.key=='Enter'){e.preventDefault();if(e.repeat)return;doEnter();return}
 if(e.key=='Backspace'){e.preventDefault();doBack();return}
 if(S.done||(S.find&&S.found))return;
 const c=charOf(e);if(c===null)return;
 e.preventDefault();
 // Tugmani bosib turişda (key repeat) takroriy hodisalar tezlikni sun'iy oşirmasligi uçun rad etiladi
 if(e.repeat)return;
 doChar(c);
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
 if(!tg&&!(typeof VK!=='undefined'&&VK.on)){kbSet(c);handsTouch(c)}   // nishonsiz öyinlarda (zanjir va h.k.) qöl va klaviatura bosilgan harfni kuzatadi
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

// Matn kiritiş maydonlarida: faqat data-uz belgisi bor maydonlarda (ism, familiya, nom) —
// W → ş, C → ç, [ → ö, ] → ğ (Shift bilan — bosh harf). Boşqa joylarda (parol, ID, matn) belgilar özgarmaydi.
// Telefon / planşetda tizim klaviaturasi tugma hodisalarini bermaydi, şuning uçun 'input' hodisasida w/c almaştiriladi
// va maydon tagida ş ç ö ğ ʼ tugmalari çiqadi (uzbar).
function insertAtCaret(t,ch){
 t.focus();
 let ok=false;try{ok=document.execCommand('insertText',false,ch)}catch(x){}
 if(!ok){const a=t.selectionStart,b=t.selectionEnd;t.setRangeText(ch,a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}
}
const isTextField=t=>t&&t.tagName&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&/^(text|search)$/.test(t.type||'text')&&!t.hasAttribute('data-raw')));
addEventListener('keydown',e=>{
 const t=e.target;
 if(!isTextField(t)||!$('#pr').hidden||!t.hasAttribute('data-uz'))return;
 if(e.ctrlKey||e.metaKey||e.altKey||!e.key||e.key.length!==1)return;
 const ch=NEWCH[e.key];if(!ch)return;
 e.preventDefault();insertAtCaret(t,ch);
});
function uzFix(t){
 if(!t||!t.hasAttribute||!t.hasAttribute('data-uz'))return;
 const v=t.value,n=v.replace(/w/g,'ş').replace(/W/g,'Ş').replace(/c/g,'ç').replace(/C/g,'Ç');
 if(n!==v){const a=t.selectionStart,b=t.selectionEnd;t.value=n;try{t.setSelectionRange(a,b)}catch(x){}}
}
addEventListener('input',e=>{if(!e.isComposing)uzFix(e.target)});
addEventListener('compositionend',e=>uzFix(e.target));

// Maxsus harflar paneli (faqat sensorli qurilmalarda, matn maydoni faol bölganda)
(()=>{
 const coarse=window.matchMedia?matchMedia('(pointer: coarse)'):{matches:false};
 const bar=document.createElement('div');bar.id='uzb';bar.hidden=true;
 bar.innerHTML=['⇧','ş','ç','ö','ğ','ʼ'].map(c=>`<button type="button" tabindex="-1" data-c="${c}">${c}</button>`).join('');
 let cur=null,up=false,ht=0;
 const place=()=>{const v=window.visualViewport;bar.style.bottom=v?Math.max(0,innerHeight-v.height-v.offsetTop)+'px':'0px'};
 const show=t=>{
  clearTimeout(ht);cur=t;
  const host=$('#dg')&&$('#dg').open&&$('#dg').contains(t)?$('#dg'):document.body;
  if(bar.parentNode!==host)host.appendChild(bar);
  bar.hidden=false;place();
 };
 const hide=()=>{ht=setTimeout(()=>{bar.hidden=true;cur=null},180)};
 addEventListener('focusin',e=>{const t=e.target;if(isTextField(t)&&coarse.matches&&$('#pr').hidden)show(t);else if(!bar.contains(t))hide()});
 addEventListener('focusout',e=>{if(isTextField(e.target))hide()});
 if(window.visualViewport){visualViewport.addEventListener('resize',place);visualViewport.addEventListener('scroll',place)}
 bar.addEventListener('pointerdown',e=>{
  e.preventDefault();   // maydon fokusni yöqotmasin
  const b=e.target.closest('button');if(!b||!cur)return;
  if(b.dataset.c==='⇧'){up=!up;bar.classList.toggle('up',up);return}
  let ch=b.dataset.c;
  const before=cur.value.slice(0,cur.selectionStart||0);
  const wordStart=cur.hasAttribute('data-uz')&&(!before||/\s$/.test(before));
  if((up||wordStart)&&ch!=='ʼ')ch=ch.toUpperCase();
  if(up){up=false;bar.classList.remove('up')}
  insertAtCaret(cur,ch);
 });
})();
