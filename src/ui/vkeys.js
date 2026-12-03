/* ============================================================
   vkeys.js — telefon va planşet uçun ekrandagi klaviatura.
   • Maşq paytida doim körinadi (tizim klaviaturasi çiqmaydi, çunki hiç qanday maydon fokusda emas).
   • Joylaşuv: w örnida ş, c örnida ç, p ning öngida ö, l ning yonida ğ. Tutuq ʼ — pastki qatorda.
   • 123 — raqamlar va belgilar, #+= — qölgan belgilar. Shift — bir martalik bosh harf.
   • Qöllar va çizma klaviatura bu qurilmalarda körsatilmaydi.
   • Jismoniy klaviatura aniqlansa (planşetga ulangan), ekrandagi klaviatura özi öçadi; ⌨ tugmasi bilan qayta yoqiladi.
   Provides: VK, vkInit, vkSetOn, vkReset, vkTarget, vkHardware
   Depends: config.js, input.js (doChar, doEnter, doBack, curTarget, APOS), sounds.js (clickUp)
   ============================================================ */
const VK={on:false,layer:'abc',shift:false,tg:'',els:[],pref:null};

const vkc=(c,w)=>({c,w:w||2});
const vkr=s=>s.split(' ').map(c=>vkc(c));
const vkf=(a,t,w)=>({a,t,w});
const VKBOT=()=>[vkf('layer','',3),vkc(','),{c:' ',t:'probel',w:10},vkc('.'),vkf('enter','↵',5)];
const VKL={
 abc:[
  vkr('q ş e r t y u i o p ö'),
  vkr('a s d f g h j k l ğ'),
  [vkf('shift','⇧',3),...vkr('z x ç v b n m ʼ'),vkf('back','⌫',3)],
  VKBOT()
 ],
 sym:[
  vkr('1 2 3 4 5 6 7 8 9 0'),
  vkr('- / : ; ( ) " ! ? \''),
  [vkf('more','#+=',3),...vkr(', . w c ʼ % + ='),vkf('back','⌫',3)],
  VKBOT()
 ],
 more:[
  vkr('[ ] { } # % ^ * + ='),
  vkr('_ \\ | ~ < > $ & @ `'),
  [vkf('sym','123',3),...vkr('. , ? ! \' ʼ ‘ ’'),vkf('back','⌫',3)],
  VKBOT()
 ]
};
// Harf qaysi qatlamda: VKHAS[qatlam] — belgilar to'plami
const VKHAS={};
for(const l in VKL){VKHAS[l]=new Set();VKL[l].forEach(r=>r.forEach(k=>{if(k.c&&k.c!==' ')VKHAS[l].add(k.c)}))}

// Nishon belgi qayerda: {layer, c, shift} yoki {a:'enter'}
function vkLoc(tg){
 if(!tg)return null;
 if(tg==='\u21b5')return{a:'enter'};
 if(tg===' ')return{c:' '};
 const c=APOS.includes(tg)?'ʼ':tg,lo=c.toLowerCase(),up=lo!==c;
 let layer=VKHAS[VK.layer].has(lo)?VK.layer:['abc','sym','more'].find(l=>VKHAS[l].has(lo));
 if(!layer)return null;
 return{layer,c:lo,shift:up};
}

function vkBuild(){
 const box=document.getElementById('vkin');if(!box)return;
 const L=VKL[VK.layer],abc=VK.layer==='abc';
 const lbl=k=>{
  if(k.a==='layer')return VK.layer==='abc'?'123':'ABC';
  if(k.a==='shift')return '⇧';
  if(k.t)return k.t;
  return abc&&VK.shift&&k.c!=='ʼ'?k.c.toUpperCase():k.c;
 };
 box.innerHTML=L.map(r=>{
  const tot=r.reduce((s,k)=>s+k.w,0),pad=tot<22?(22-tot)/2:0;
  const sp=pad?`<i class="vks" style="--w:${pad}"></i>`:'';
  return `<div class="vkr">${sp}${r.map(k=>{
   const fn=k.a?' fn':k.c===' '?' sp':'';
   const on=k.a==='shift'&&VK.shift?' on':'';
   return `<i class="vkk${fn}${on}" style="--w:${k.w}" ${k.a?`data-a="${k.a}"`:`data-c="${k.c.replace(/"/g,'&quot;')}"`}>${lbl(k).replace(/</g,'&lt;')}</i>`;
  }).join('')}${sp}</div>`;
 }).join('');
 VK.els=[...box.querySelectorAll('.vkk')];
 vkMark();
}
// Nishon tugma yondirilmaydi (tezlikka xalaqit beradi) — faqat bosilgan tugma ustida katta harf körinadi.
function vkMark(){VK.els.forEach(el=>el.classList.remove('x'))}
// Nishon belgi özgardi: kerak bölsa qatlam almaştiriladi
function vkTarget(tg){
 VK.tg=tg||'';
 const loc=VK.tg?vkLoc(VK.tg):null;
 if(loc&&loc.layer&&loc.layer!==VK.layer){VK.layer=loc.layer;vkBuild();return}
 vkMark();
}
// Yangi maşq boşlanganda
function vkReset(layer){VK.tg='';VK.shift=false;VK.layer=layer||'abc';if(VK.on)vkBuild()}

function vkPress(el){
 const a=el.dataset.a;
 if(a==='shift'){VK.shift=!VK.shift;vkBuild();return}
 if(a==='layer'){VK.layer=VK.layer==='abc'?'sym':'abc';vkBuild();return}   // ABC <-> 123 (#+= dan ham ABC ga qaytadi)
 if(a==='more'){VK.layer='more';vkBuild();return}
 if(a==='sym'){VK.layer='sym';vkBuild();return}
 if(a==='back'){doBack();return}
 if(a==='enter'){doEnter();return}
 let c=el.dataset.c;if(c==null)return;
 const tg=curTarget();
 if(VK.layer==='abc'&&VK.shift&&c!=='ʼ')c=c.toUpperCase();
 if(APOS.includes(c)&&tg&&APOS.includes(tg))c=tg;                       // matnda apostrof / tutuq: aynan şuni yozamiz
 else if((c==='w'||c==='c')&&tg&&tg.toLowerCase()===c)c=tg;             // W / C bosh harfi
 if(VK.shift){VK.shift=false;vkBuild()}
 doChar(c);
}

// Bosilgan tugma ustida katta harf pufagi (tizim klaviaturasidagidek)
const VKP=new Map();
function vkPop(id,el){
 vkPopOff(id);
 if(el.dataset.a||el.dataset.c===' ')return;   // faqat belgi tugmalari uçun
 const kb=document.getElementById('vk'),r=el.getBoundingClientRect(),kr=kb.getBoundingClientRect();
 const p=document.createElement('div');p.className='vkpop';p.textContent=el.textContent;
 const w=Math.max(r.width+14,46);
 let left=r.left-kr.left+r.width/2-w/2;
 left=Math.max(2,Math.min(kr.width-w-2,left));
 p.style.cssText=`left:${left}px;width:${w}px;bottom:${kr.bottom-r.bottom+r.height-2}px;height:${Math.round(r.height*1.25)}px`;
 kb.appendChild(p);VKP.set(id,p);
}
function vkPopOff(id){const p=VKP.get(id);if(p){p.remove();VKP.delete(id)}}

function vkSetOn(v,remember){
 VK.on=!!v;
 document.documentElement.classList.toggle('vk',VK.on);
 if(remember){VK.pref=VK.on;try{localStorage.setItem('yozish.vk',VK.on?'1':'0')}catch(e){}}
 const b=document.getElementById('vkb');if(b)b.textContent='⌨ '+(VK.on?'✓':'✗');
 if(typeof CL==='undefined'||!CL||$('#pr').hidden)return;
 $('#kbs').hidden=!!CL.test||VK.on;
 $('#hsv').style.display=(CL.test||VK.on)?'none':'';
 if(VK.on)vkBuild();
 if(!$('#play').hidden&&!S.done){S.tg=null;paint()}
 if(typeof handsStart==='function')handsStart();
}
function vkAuto(){
 try{const v=localStorage.getItem('yozish.vk');if(v==='1'||v==='0'){VK.pref=v==='1';return VK.pref}}catch(e){}
 const mq=window.matchMedia;
 return !!(mq&&mq('(pointer: coarse)').matches&&!mq('(hover: hover) and (pointer: fine)').matches);
}
// Jismoniy klaviatura bosildi (foydalanuvçi tanlovi saqlanmagan bölsa — ekrandagi klaviatura öçadi)
function vkHardware(){
 if(!VK.on||VK.pref!==null)return;
 vkSetOn(false,false);
 toast('Jismoniy klaviatura aniqlandi — ekrandagi klaviatura öçirildi. ⌨ tugmasi bilan qayta yoqasiz.');
}

function vkInit(){
 const kb=document.getElementById('vk'),btn=document.getElementById('vkb');if(!kb)return;
 const touch=(navigator.maxTouchPoints||0)>0||('ontouchstart' in window);
 if(btn){btn.hidden=!touch;btn.onclick=()=>vkSetOn(!VK.on,true)}
 let rep=0,repI=0;
 const stop=()=>{clearTimeout(rep);clearInterval(repI);rep=repI=0};
 const dn=new Map();
 kb.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.vkk');if(!el)return;
  e.preventDefault();
  el.classList.add('dn');dn.set(e.pointerId,el);
  vkPop(e.pointerId,el);
  vkPress(el);
  if(el.dataset.a==='back'){stop();rep=setTimeout(()=>{repI=setInterval(doBack,65)},380)}
 });
 const up=e=>{
  const el=dn.get(e.pointerId);if(!el)return;
  dn.delete(e.pointerId);el.classList.remove('dn');vkPopOff(e.pointerId);
  if(el.dataset.a==='back')stop();
  try{if(!S.gm&&!S.done&&typeof clickUp==='function')clickUp()}catch(x){}
 };
 kb.addEventListener('pointerup',up);kb.addEventListener('pointercancel',up);
 kb.addEventListener('lostpointercapture',up);
 kb.addEventListener('contextmenu',e=>e.preventDefault());
 kb.addEventListener('dblclick',e=>e.preventDefault());
 vkSetOn(vkAuto(),false);
 if(window.matchMedia){const mq=matchMedia('(pointer: coarse)');const f=()=>{if(VK.pref===null)vkSetOn(vkAuto(),false)};mq.addEventListener?mq.addEventListener('change',f):mq.addListener&&mq.addListener(f)}
}
