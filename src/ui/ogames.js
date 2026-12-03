/* ============================================================
   ogames.js — "Öyinlar" bölimi.
   Saytdagi barça öyinlar (plitkalar, robot, poyga, raketa — poyga ilgari zahirada edi) bir joyga jamlandi
   va hammasi faqat ma'noli özbekça sözlar bilan öynaladi (ogwords.js). Yana 5 ta yangi öyin:
     rain    — Söz yomğiri        : yomğir tomçisidagi sözni yozib, gullarni qutqaring
     castle  — Qalʼa himoyaçisi   : devlar yaqinlaşmasdan sözlarini yozib, oq otib tüşiring
     gaps    — Yöqolğan harflar   : sözdan tüşib qolgan harflarni ketma-ket yozib sözni tiklang
     anagram — Harflar aralaşdi   : aralaş harflardan sözni tuzing (mavzu maslahat bo'ladi)
     chain   — Söz zanjiri        : oxirgi harfdan boşlanadigan yangi söz yozib, zanjirni uzaytiring
   Har bir öyin obyekti games.js dagi qoida bilan bir xil: title, target(), key(c), status(), stop();
   ixtiyoriy: back() — Backspace, enter() — ENTER (input.js şularni öyinga uzatadi).
   Depends: games.js, ogwords.js, screens.js (S, CL, CI, show, openPr), cloud.js (navTo)
   ============================================================ */
const OGDEF=[
{g:'Saytdagi öyinlar',cl:'u0',items:[
 {id:'wtiles',n:'Söz plitkalari',ic:'🎹',bg:'#3d68b4,#78a4ec',d:'Yuqoridan tüşayotgan söz plitkalarini eng pastidan boşlab yozing.'},
 {id:'robot',n:'Sakrovçi robot',ic:'🤖',bg:'#2f8fe0,#8fd4ff',d:'Sözni yozing — robot keyingi platformaga sakraydi. Yuqoriga çiqing!'},
 {id:'race',n:'Poyga',ic:'🏎️',bg:'#ff5a5f,#ffb08a',d:'Matnni tez yozib, boy maşinadan oldin finişga yetib keling.'},
 {id:'rocket',n:'Raketa',ic:'🚀',bg:'#3b3f9e,#8d7bff',d:'Yoqilği tugamasdan sözlarni yozib, Oyga yetib boring.'}]},
{g:'Yangi öyinlar',cl:'u3',items:[
 {id:'rain',n:'Söz yomğiri',ic:'🌧️',bg:'#46598f,#9cc0e8',d:'Tomçilar yerga tegmasdan sözlarini yozing — gullarni qutqaring.'},
 {id:'castle',n:'Qalʼa himoyaçisi',ic:'🏰',bg:'#3fae5a,#b9e68a',d:'Devlar qalʼaga yaqinlaşmoqda! Sözini yozsangiz — oq tegadi.'},
 {id:'gaps',n:'Yöqolğan harflar',ic:'🔎',bg:'#1d8a9e,#8fe3c8',d:'Sözdan tüşib qolgan harflarni ketma-ket yozib, sözni tiklang. Xato — vaqt yöqotadi.'},
 {id:'anagram',n:'Harflar aralaşdi',ic:'🧩',bg:'#5b3fa8,#c19bf2',d:'Aralaş harflardan sözni tuzing. Mavzu — maslahat, vaqt — çegara.'},
 {id:'chain',n:'Söz zanjiri',ic:'🔗',bg:'#e8892b,#ffd56a',d:'Oxirgi harfdan boşlanadigan yangi söz toping va zanjirni uzaytiring.'}]}
];
const OGFLAT=OGDEF.flatMap(x=>x.items);

/* ---------- Menyu ---------- */
function gamesView(){
 show('games');
 const rec=P.og||{},stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 $('#games').innerHTML=`<section class="card"><h2>Öyinlar</h2><p class="mut" style="margin:0">Barça öyinlar özbek tilidagi maʼnoli sözlar bilan öynaladi — öynab turib tez va xatosiz yozişni örganasiz. Öyinni tanlang va yozişni boşlang!</p>
 <div class="ogs">
  <label class="ogsl"><span class="ogsh"><b>Söz uzunligi</b><output id="oglo">${ogLenTxt()}</output></span><span class="ogsr"><small>qisqa</small><input type="range" id="oglr" min="1" max="10" step="1" value="${ogSet('ogLen')}" aria-label="Söz uzunligi" style="--p:${(ogSet('ogLen')-1)*100/9}%"><small>uzun</small></span></label>
  <label class="ogsl"><span class="ogsh"><b>Öyin tezligi</b><output id="ogso">${ogSpdTxt()}</output></span><span class="ogsr"><small>sekin</small><input type="range" id="ogsr" min="1" max="10" step="1" value="${ogSet('ogSp')}" aria-label="Öyin tezligi" style="--p:${(ogSet('ogSp')-1)*100/9}%"><small>tez</small></span></label>
 </div>
 </section>`
 +OGDEF.map(gr=>`<section class="tg ${gr.cl}"><h3>${gr.g}</h3><div class="tcs">`+gr.items.map(it=>{
  const r=rec[it.id],bg=it.bg.split(',');
  return `<div class="tc gc"><div class="gi" style="background:linear-gradient(135deg,${bg[0]},${bg[1]})">${it.ic}</div><b>${it.n}</b><span class="gd">${it.d}</span><span class="tbest">${r&&r.n?`Yutuq: <b>${r.w}</b> / ${r.n}${r.s?' · '+stars(r.s):''}`:'Hali öynalmagan'}</span><button class="pri" data-g="${it.id}">▶ Öynaş</button></div>`;
 }).join('')+`</div></section>`).join('');
 $('#games').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.g)ogStart(b.dataset.g)};
 // Surgiçlar: harakatlantirganda darhol saqlanadi, menyu qayta çizilmaydi (surgiç qo'lda qolsin uçun)
 $('#games').oninput=e=>{const r=e.target;if(r.type!=='range')return;
  const len=r.id==='oglr';P[len?'ogLen':'ogSp']=+r.value;save();
  r.style.setProperty('--p',(r.value-1)*100/9+'%');
  $(len?'#oglo':'#ogso').textContent=len?ogLenTxt():ogSpdTxt()};
}
function ogStart(id){
 const d=OGFLAT.find(x=>x.id===id);if(!d||!GAMES[id])return;
 CL={id:'og-'+id,og:1,gid:id,pk:1,t:'Öyinlar',k:[],lk:OGK,cw:[],back:()=>navTo('games'),sc:[{t:'G',g:id,kn:OGK}]};CI=0;
 openPr();
}
const ogChar=c=>/^[a-zçğöşʼ]$/.test(c);

/* ---------- 1) Söz plitkalari (harf plitkalarining söz varianti) ---------- */
GAMES.wtiles=function(){
 const st=gStage(),G={title:'Söz plitkalari',over:false},words=ogPick([10,12,14][OGL()]),N=words.length;
 let live=[],pops=[],sp=0,done=0,lives=3,combo=0,flash=0,t=0,pos=0,bad=0,last=-1;
 const LN=[.2,.5,.8],fs=()=>clamp(st.W/26,19,28),th=()=>fs()*2.2,floor=()=>st.H-18;
 const tw=w=>clamp(w.length*fs()*.7+36,96,st.W*.46);
 const lx=k=>{const h=tw(k.w)/2+8;return clamp(st.W*LN[k.l],h,st.W-h)};
 const speed=()=>st.H*(.2+.12*sp/N)*ogSpd();
 function upd(dt){
  t+=dt;flash=Math.max(0,flash-dt*3);bad=Math.max(0,bad-dt);
  for(let i=pops.length-1;i>=0;i--){pops[i].a+=dt*4.5;if(pops[i].a>=1)pops.splice(i,1)}
  if(G.over)return;
  const h=th(),v=speed();
  for(const k of live)k.y+=v*dt;
  if(sp<N&&(!live.length||live[live.length-1].y>-h+h*1.9)){let l;do{l=Math.random()*3|0}while(l===last);last=l;live.push({w:words[sp++],l,y:-h})}
  if(live.length&&live[0].y+h>=floor()){
   const k=live.shift();lives--;combo=0;flash=1;pos=0;snd.miss();
   burst(st,lx(k),floor(),'#ff5a5f',10);pop(st,lx(k),floor()-20,'−♥','#ff8a8e');
   if(lives<=0)finishGame(G,false);
  }
  // Barça sözlar tüşib bö'ldi (ba'zilari o'tkazib yuborilgan bö'lsa ham) va jon qolgan — öyin yutuq bilan tugaydi
  if(!G.over&&sp>=N&&!live.length)finishGame(G,true);
 }
 function drw(X,W,H){
  sky(X,W,H,'#1b2850','#3d68b4');
  X.fillStyle='rgba(255,255,255,.55)';for(const s of STARS)X.fillRect(s[0]*W,(s[1]*H+t*6*s[2])%H,s[2],s[2]);
  const h=th(),fy=floor(),f=fs();
  const g=X.createLinearGradient(0,fy-34,0,fy+18);g.addColorStop(0,'rgba(255,90,95,0)');g.addColorStop(1,`rgba(255,90,95,${.3+flash*.45})`);
  X.fillStyle=g;X.fillRect(0,fy-34,W,52);X.fillStyle='#ff5a5f';X.fillRect(0,fy,W,3);
  for(const p of pops){const w=tw(p.k.w),s=1+p.a*.3;X.globalAlpha=1-p.a;X.fillStyle=p.c;rr(X,p.x-w*s/2,p.y-(s-1)*h/2,w*s,h*s,14);X.fill()}
  X.globalAlpha=1;
  live.forEach((k,i)=>{
   const w=tw(k.w),x=lx(k),c=fcol(k.w[0]);
   if(i==0){rr(X,x-w/2-4,k.y-4,w+8,h+8,18);X.fillStyle='rgba(255,255,255,.92)';X.fill()}
   rr(X,x-w/2,k.y,w,h,14);X.fillStyle=c;X.fill();
   rr(X,x-w/2+4,k.y+4,w-8,h*.34,10);X.fillStyle='rgba(255,255,255,.2)';X.fill();
   rr(X,x-w/2+7,k.y+h*.17,w-14,h*.66,h*.33);X.fillStyle='rgba(20,34,70,.5)';X.fill();
   drawWord(X,k.w,x,k.y+h/2+1,f,i==0?pos:-1,i==0&&bad>0);
  });
  hud(X,W,lives,3,done/N,done+' / '+N);
  if(combo>=3){X.textAlign='center';X.textBaseline='alphabetic';X.font=`900 30px ${SANS}`;X.lineWidth=5;X.strokeStyle='rgba(20,30,60,.6)';X.strokeText('×'+combo,W/2,36);X.fillStyle='#ffe066';X.fillText('×'+combo,W/2,36)}
 }
 G.key=c=>{
  if(G.over)return -1;
  const k=live[0];if(!k)return -1;
  if(c===k.w[pos]){
   pos++;
   if(pos>=k.w.length){
    live.shift();pos=0;pops.push({k,x:lx(k),y:k.y,a:0,c:fcol(k.w[0])});
    burst(st,lx(k),k.y+th()/2,fcol(k.w[0]),14);combo++;pop(st,lx(k),k.y,combo>=3?'×'+combo:'+1','#fff');snd.note(done);done++;
    if(done>=N)finishGame(G,true);
   }
   return 1;
  }
  bad=.3;return 0;
 };
 G.target=()=>live[0]?live[0].w[pos]:'';
 G.status=()=>`${done} / ${N}`;
 G.prog=()=>N?done/N:0;
 loop(G,st,upd,drw);return G;
};

/* ---------- Robot / Poyga / Raketa: söz banki ogwords.js dan (gItems CL.og bö'lsa ogPick beradi) ---------- */
GAMES.robot=kn=>robotGame(kn,gItems(kn,[5,6,7][OGL()]),'Sakrovçi robot');

/* ---------- 2) Söz yomğiri va Qalʼa himoyaçisi: umumiy "söz-nişon" yadrosi ---------- */
// Har bir söz — nişon. Birinçi harfini yozsangiz nişon qulflanadi (qulflanğan söz yuqori çizilgan), keyin sözni oxirigaçа yozasiz.
// Bir vaqtda körinayotgan sözlarning birinçi harfi har xil bölişi kerak — şuning uçun qulflaş aniq.
function defGame(kind){
 const rain=kind=='rain',st=gStage(),G={title:rain?'Söz yomğiri':'Qalʼa himoyaçisi',over:false};
 const lv=OGL(),N0=[12,16,20][lv],sp=ogSpd(),maxOn=3+lv,MAXL=5;
 const queue=ogPick(N0+8),N=(CL&&CL.sw)?queue.length:N0;   // bosqiçda — matndagi barça sözlar
 let ents=[],spawned=0,done=0,lives=MAXL,t=0,lock=null,nextIn=.9,flash=0,fl=[],bolts=[],ar=[],wob=0;
 const gy=()=>st.H-(rain?42:50),TX=()=>clamp(st.W*.1,64,100);
 const alive=()=>ents.filter(e=>!e.dead);
 const prog=()=>done/N;
 function spawn(){
  const used=new Set(alive().map(e=>e.w[0])),i=queue.findIndex(w=>!used.has(w[0]));
  if(i<0)return false;
  const w=queue[i],W=st.W,e={w,pos:0,sh:0,dead:0,sd:Math.random()*9};
  if(rain){
   const hw=Math.max(46,w.length*13+22);let bx=hw+Math.random()*(W-2*hw),bd=-1;
   for(let k=0;k<8;k++){const x=hw+Math.random()*Math.max(1,W-2*hw),d=Math.min(1e9,...alive().filter(o=>o.y<150).map(o=>Math.abs(o.x-x)));if(d>bd){bd=d;bx=x}}
   e.x=bx;e.y=-26;e.v=st.H*(.075+.055*prog())*sp*(.92+Math.random()*.16);
  }else{
   const busy=new Set(alive().filter(o=>o.x>W-170).map(o=>o.lane)),free=[0,1,2].filter(l=>!busy.has(l));
   if(!free.length)return false;
   e.lane=free[Math.random()*free.length|0];e.x=W+60;e.v=W*(.05+.03*prog())*sp*(.92+Math.random()*.16);e.c=['#7a4ec7','#e0603c','#2fae5f','#d49b1d','#3a8fd6'][spawned%5];
  }
  queue.splice(i,1);ents.push(e);return true;
 }
 const ey=e=>rain?e.y:gy()-e.lane*20;
 const threat=(a,b)=>rain?b.y-a.y:a.x-b.x;
 function kill(e){
  e.dead=.01;done++;if(lock===e)lock=null;
  const y=ey(e);burst(st,e.x,y,fcol(e.w[0]),16);pop(st,e.x,y-20,'+1','#fff');snd.word();
  if(rain){const pts=[[e.x+(Math.random()*40-20),0]];for(let k=1;k<6;k++)pts.push([lerp(pts[0][0],e.x,k/6)+(Math.random()*30-15),y*k/6]);pts.push([e.x,y]);bolts.push({p:pts,l:.22});flash=.5}
  else ar.push({x0:TX()-8,y0:gy()-96,x1:e.x,y1:y-22,t:0,d:.16});
 }
 function reach(e){
  e.dead=.01;if(lock===e)lock=null;lives--;flash=1;wob=.5;snd.miss();
  burst(st,e.x,ey(e),'#ff5a5f',12);
  if(lives<=0)finishGame(G,false);
 }
 function upd(dt){
  t+=dt;flash=Math.max(0,flash-dt*3);wob=Math.max(0,wob-dt);
  for(let i=bolts.length-1;i>=0;i--){bolts[i].l-=dt;if(bolts[i].l<=0)bolts.splice(i,1)}
  for(let i=ar.length-1;i>=0;i--){ar[i].t+=dt;if(ar[i].t>=ar[i].d)ar.splice(i,1)}
  for(const e of ents){if(e.sh>0)e.sh-=dt;if(e.dead)e.dead+=dt}
  ents=ents.filter(e=>!e.dead||e.dead<.5);
  if(G.over)return;
  for(const e of alive()){
   if(rain){e.y+=e.v*dt;if(e.y>=gy()-4)reach(e)}
   else{e.x-=e.v*dt;if(e.x<=TX()+46)reach(e)}
   if(G.over)return;
  }
  nextIn-=dt;
  if(nextIn<=0&&spawned<N&&alive().length<maxOn){if(spawn()){spawned++;nextIn=((rain?2.5:3)-1.3*prog())/sp}else nextIn=.25}
  if(spawned>=N&&!alive().length)finishGame(G,true);
 }
 // Söz yorlig'i (kapsula) — qulflanğan söz oq hoşiya bilan
 function label(X,e,x,y,size){
  const s=wordSprite(e.w,size,e===lock?e.pos:-1,e.sh>0,false),lk=e===lock;
  const pw=s.w-6,ph=s.h-6;
  rr(X,x-pw/2,y-ph/2,pw,ph,ph/2);X.fillStyle=lk?'rgba(20,34,70,.82)':'rgba(20,34,70,.55)';X.fill();
  if(lk){X.lineWidth=3;X.strokeStyle='#ffe066';X.stroke()}
  X.drawImage(s.c,x-s.cx,y-s.h/2,s.w,s.h);
 }
 const fsz=()=>clamp(st.W/30,19,25);
 function drawRain(X,W,H){
  sky(X,W,H,flash>0?'#5a6aa3':'#3b4a7a','#98bbe0');
  X.fillStyle='rgba(60,70,110,.9)';
  for(let i=0;i<5;i++){const x=((i*W/4+t*8)%(W+200))-100;cloudC(X,x,22+(i%2)*10,1.5,'#4d5a8c')}
  // yomğir çiziqlari
  X.strokeStyle='rgba(190,215,255,.35)';X.lineWidth=1.5;
  for(let i=0;i<(LITE?14:30);i++){const x=(i*97.3+t*40)%W,y=((i*53.7+t*260)%(H-30));X.beginPath();X.moveTo(x,y);X.lineTo(x-3,y+12);X.stroke()}
  // yer va gullar
  X.fillStyle='#4fb866';X.beginPath();X.ellipse(W*.5,H+40,W*.75,92,0,0,TAU);X.fill();
  X.fillStyle='#3a9a52';X.fillRect(0,gy()+6,W,H);
  for(let i=0;i<MAXL;i++){
   const x=W*(.12+.19*i),y=gy()+12,ok=i<lives,sw=ok?Math.sin(t*2+i)*2:0;
   X.strokeStyle=ok?'#2a8a3f':'#8a7a4a';X.lineWidth=3;X.beginPath();X.moveTo(x,y+18);X.quadraticCurveTo(x+sw,y-6,x+sw+(ok?0:8),y-(ok?24:14));X.stroke();
   const hx=x+sw+(ok?0:8),hy=y-(ok?26:12);
   X.fillStyle=ok?['#ff5d85','#ffc933','#ec4fbe','#ff9433','#9b5cff'][i%5]:'#a89a7a';
   for(let k=0;k<6;k++){X.beginPath();X.arc(hx+Math.cos(k*1.047)*7,hy+Math.sin(k*1.047)*7,5.5,0,TAU);X.fill()}
   X.fillStyle=ok?'#fff3a0':'#7a6a4a';X.beginPath();X.arc(hx,hy,4.5,0,TAU);X.fill();
  }
  if(lock&&!lock.dead){X.strokeStyle='rgba(255,224,102,.55)';X.setLineDash([6,6]);X.lineWidth=2;X.beginPath();X.moveTo(lock.x,lock.y+52);X.lineTo(lock.x,gy());X.stroke();X.setLineDash([])}
  for(const e of ents){
   if(e.dead){const a=1-e.dead/.5;X.globalAlpha=Math.max(0,a);X.strokeStyle='#cfe6ff';X.lineWidth=3;X.beginPath();X.ellipse(e.x,Math.min(e.y,gy()),14+e.dead*90,5+e.dead*20,0,0,TAU);X.stroke();X.globalAlpha=1;continue}
   const x=e.x+(e.sh>0?Math.sin(e.sh*70)*4:0),y=e.y,c=fcol(e.w[0]);
   X.globalAlpha=clamp((y+6)/40,0,1);
   X.fillStyle=c;X.beginPath();X.moveTo(x,y-26);X.quadraticCurveTo(x+17,y-2,x,y+10);X.quadraticCurveTo(x-17,y-2,x,y-26);X.fill();
   X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.ellipse(x-5,y-6,3,6,.4,0,TAU);X.fill();
   label(X,e,x,y+34,fsz());X.globalAlpha=1;
  }
  for(const b of bolts){X.globalAlpha=Math.min(1,b.l/.12);X.strokeStyle='#fff';X.lineWidth=5;X.lineJoin='round';X.beginPath();b.p.forEach((q,i)=>i?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1]));X.stroke();X.strokeStyle='#ffe066';X.lineWidth=2;X.stroke();X.globalAlpha=1}
  if(flash>.7){X.fillStyle=`rgba(255,90,95,${(flash-.7)*.5})`;X.fillRect(0,0,W,H)}
  hud(X,W,lives,MAXL,done/N,done+' / '+N);
 }
 function monster(X,x,y,s,c,wk,dead){
  X.save();X.translate(x,y);X.scale(s,s);
  const leg=Math.sin(wk)*5;
  X.fillStyle='#2a2f45';X.fillRect(-11,-8,8,8+Math.max(0,leg));X.fillRect(3,-8,8,8+Math.max(0,-leg));
  X.fillStyle=c;X.beginPath();X.ellipse(0,-26,22,24,0,0,TAU);X.fill();
  X.fillStyle='#fff';X.beginPath();X.moveTo(-14,-44);X.lineTo(-20,-58);X.lineTo(-7,-48);X.fill();X.beginPath();X.moveTo(14,-44);X.lineTo(20,-58);X.lineTo(7,-48);X.fill();
  X.fillStyle='#fff';X.beginPath();X.arc(-8,-32,6,0,TAU);X.arc(8,-32,6,0,TAU);X.fill();
  X.fillStyle='#1d2433';X.beginPath();X.arc(-10,-31,2.8,0,TAU);X.arc(6,-31,2.8,0,TAU);X.fill();
  X.strokeStyle='#1d2433';X.lineWidth=2.4;X.beginPath();X.moveTo(-9,-20);X.lineTo(-4,-16);X.lineTo(0,-20);X.lineTo(4,-16);X.lineTo(9,-20);X.stroke();
  X.restore();
 }
 function drawCastle(X,W,H){
  sky(X,W,H,'#7fd0ff','#eaf8ff');
  X.fillStyle='#ffe27a';X.beginPath();X.arc(W-70,58,26,0,TAU);X.fill();
  clouds(X,W,H,t,0);
  X.fillStyle='#9ad98a';X.beginPath();X.ellipse(W*.35,gy()+40,W*.7,86,0,0,TAU);X.fill();X.beginPath();X.ellipse(W*.9,gy()+50,W*.45,70,0,0,TAU);X.fill();
  X.fillStyle='#7cc56a';X.fillRect(0,gy()+4,W,H);
  X.fillStyle='#c9a46c';X.fillRect(0,gy()-8,W,6);
  // minora
  const tx=TX(),tw=clamp(W*.11,70,104),sx=wob>0?Math.sin(wob*60)*3:0;
  X.save();X.translate(sx,0);
  X.fillStyle='#b9bfc9';X.fillRect(tx-tw/2-4,gy()-92,tw,98);
  X.fillStyle='#a3aab6';for(let r=0;r<4;r++)for(let c=0;c<4;c++)if((r+c)%2==0)X.fillRect(tx-tw/2-4+c*(tw/4),gy()-84+r*22,tw/4,22);
  X.fillStyle='#b9bfc9';for(let k=0;k<4;k++)X.fillRect(tx-tw/2-4+k*(tw/3.4),gy()-108,tw/5,18);
  X.fillStyle='#5a4636';rr(X,tx-14,gy()-34,26,40,12);X.fill();
  X.strokeStyle='#6b4a2a';X.lineWidth=3;X.beginPath();X.moveTo(tx+tw/2-8,gy()-108);X.lineTo(tx+tw/2-8,gy()-146);X.stroke();
  X.fillStyle='#ff5a5f';X.beginPath();X.moveTo(tx+tw/2-8,gy()-146);X.lineTo(tx+tw/2+16,gy()-138);X.lineTo(tx+tw/2-8,gy()-130);X.fill();
  // oçıq
  const ax=tx+4,ay=gy()-112;X.fillStyle='#f1c3a5';X.beginPath();X.arc(ax,ay-20,9,0,TAU);X.fill();X.fillStyle='#2f8fe0';rr(X,ax-9,ay-12,18,18,5);X.fill();
  X.strokeStyle='#8a5a2b';X.lineWidth=3;X.beginPath();X.arc(ax+12,ay-4,15,-1.2,1.2);X.stroke();
  X.restore();
  const list=ents.slice().sort((a,b)=>a.lane-b.lane||0).reverse();
  for(const e of list){
   const y=ey(e),s=1.3-e.lane*.12;
   if(e.dead){const a=Math.max(0,1-e.dead/.5);X.globalAlpha=a;monster(X,e.x,y,s*(1+e.dead*.5),'#ffffff',0,1);X.globalAlpha=1;continue}
   monster(X,e.x+(e.sh>0?Math.sin(e.sh*70)*3:0),y,s,e.c,t*8+e.sd,0);
   label(X,e,e.x,y-76*s,fsz());
  }
  for(const a of ar){const u=a.t/a.d,x=lerp(a.x0,a.x1,u),y=lerp(a.y0,a.y1,u)-Math.sin(Math.PI*u)*14,ang=Math.atan2(a.y1-a.y0,a.x1-a.x0);
   X.save();X.translate(x,y);X.rotate(ang);X.strokeStyle='#6b4a2a';X.lineWidth=3;X.beginPath();X.moveTo(-18,0);X.lineTo(6,0);X.stroke();X.fillStyle='#e8eef5';X.beginPath();X.moveTo(12,0);X.lineTo(4,-4);X.lineTo(4,4);X.fill();X.restore()}
  if(flash>.7){X.fillStyle=`rgba(255,90,95,${(flash-.7)*.5})`;X.fillRect(0,0,W,H)}
  hud(X,W,lives,MAXL,done/N,done+' / '+N);
 }
 G.key=c=>{
  if(G.over)return -1;
  if(!lock){
   const cand=alive().filter(e=>e.w[0]===c).sort(threat)[0];
   if(!cand){wob=.25;return 0}
   lock=cand;cand.pos=1;
   if(!rain)ar.push({x0:TX()-8,y0:gy()-96,x1:cand.x,y1:ey(cand)-22,t:0,d:.14});
   if(cand.w.length==1)kill(cand);
   return 1;
  }
  const e=lock;
  if(c===e.w[e.pos]){
   e.pos++;
   if(e.pos>=e.w.length)kill(e);
   else if(!rain)ar.push({x0:TX()-8,y0:gy()-96,x1:e.x,y1:ey(e)-22,t:0,d:.14});
   return 1;
  }
  e.sh=.25;return 0;
 };
 G.target=()=>{if(lock&&!lock.dead)return lock.w[lock.pos];const n=alive().sort(threat)[0];return n?n.w[0]:''};
 G.status=()=>`${done} / ${N}`;
 G.prog=()=>N?done/N:0;
 loop(G,st,upd,rain?drawRain:drawCastle);return G;
}
function cloudC(X,x,y,s,col){X.fillStyle=col;X.beginPath();X.arc(x,y,16*s,0,TAU);X.arc(x+20*s,y-9*s,20*s,0,TAU);X.arc(x+42*s,y-2*s,15*s,0,TAU);X.arc(x+22*s,y+6*s,17*s,0,TAU);X.fill()}
GAMES.rain=()=>defGame('rain');
GAMES.castle=()=>defGame('castle');

/* ---------- 3) Yöqolğan harflar (sözdan tüşib qolgan harflarni tiklang) ---------- */
// Sözning ba'zi harflari yöq (kataklar). Yöqolgan harflarni ketma-ket yozib sözni tiklaysiz. Xato harf — vaqt kamayadi.
GAMES.gaps=function(){
 const st=gStage(),G={title:'Yöqolğan harflar',over:false},lv=OGL(),words=ogPick(10),N=words.length,HID=[1,2,3][lv],MAXTIME=Math.round([70,60,50][lv]*ogTf()),BONUS=[6,5,4][lv];
 let wi=0,time=MAXTIME,t=0,bad=0,wait=0,go=false,pos=0,miss=[];
 const cw=()=>words[Math.min(wi,N-1)];
 const ts=()=>clamp(Math.min(54,(st.W-48)/Math.max(4,cw().length)-10),34,54);
 function setup(){
  const w=cw(),ok=[...w].map((c,i)=>i).filter(i=>w[i]!=='ʼ'),k=Math.min(HID,Math.max(1,w.length-2));
  miss=sh(ok).slice(0,k).sort((a,b)=>a-b);pos=0;wait=0;
 }
 setup();
 function upd(dt){
  t+=dt;bad=Math.max(0,bad-dt);
  if(G.over)return;
  if(go&&!wait){time-=dt;if(time<=0){time=0;finishGame(G,false,'Vaqt tugadi — ENTER bosing')}}
  if(wait>0){wait-=dt;if(wait<=0){wi++;if(wi>=N)finishGame(G,true);else setup()}}
 }
 function drw(X,W,H){
  sky(X,W,H,'#1d6f8a','#7fd4c1');
  X.fillStyle='rgba(255,255,255,.5)';for(const s of STARS){const tw=.5+.5*Math.sin(t*2+s[0]*20);X.globalAlpha=.2+tw*.5;X.fillRect(s[0]*W,s[1]*H,s[2],s[2])}X.globalAlpha=1;
  const w=cw(),n=w.length,s=ts(),g=10,x0=W/2-(n*s+(n-1)*g)/2+s/2,yC=Math.max(H*.5,150);
  X.textAlign='center';X.textBaseline='middle';
  const bw=Math.min(300,W*.5),bx=W/2-bw/2,fr=time/MAXTIME;
  rr(X,bx,52,bw,10,5);X.fillStyle='rgba(255,255,255,.3)';X.fill();
  if(fr>0){rr(X,bx,52,Math.max(10,bw*fr),10,5);X.fillStyle=fr>.4?'#58e07a':fr>.18?'#ffc933':'#ff5a5f';X.fill()}
  X.font=`800 15px ${SANS}`;X.fillStyle=go?'#fff':'#ffe066';
  X.fillText(go?Math.ceil(time)+' soniya':'Tüşib qolgan harflarni ketma-ket yozing — vaqt boşlanadi!',W/2,78);
  for(let i=0;i<n;i++){
   const x=x0+i*(s+g),j=miss.indexOf(i);
   if(j<0){ // körinib turgan harf
    rr(X,x-s/2,yC-s/2,s,s,11);X.fillStyle=wait>0?'#58e07a':fcol(w[i]);X.fill();
    rr(X,x-s/2+3,yC-s/2+3,s-6,s*.36,8);X.fillStyle='rgba(255,255,255,.24)';X.fill();
    X.font=`800 ${s*.62}px ${MONO}`;X.lineWidth=4;X.strokeStyle='rgba(20,30,60,.35)';X.strokeText(w[i].toUpperCase(),x,yC+2);X.fillStyle='#fff';X.fillText(w[i].toUpperCase(),x,yC+2);
   }else if(j<pos){ // topilgan harf
    rr(X,x-s/2,yC-s/2,s,s,11);X.fillStyle='#2fae5f';X.fill();
    X.font=`800 ${s*.62}px ${MONO}`;X.lineWidth=4;X.strokeStyle='rgba(20,30,60,.35)';X.strokeText(w[i].toUpperCase(),x,yC+2);X.fillStyle='#fff';X.fillText(w[i].toUpperCase(),x,yC+2);
   }else{ // yöq harf — katak
    const cur=j===pos&&!wait,pul=cur?.5+.5*Math.sin(t*6):0;
    rr(X,x-s/2,yC-s/2,s,s,11);X.fillStyle=cur?(bad>0?'rgba(255,90,95,.9)':`rgba(255,224,102,${.75+pul*.2})`):'rgba(255,255,255,.18)';X.fill();
    X.lineWidth=3;X.strokeStyle=cur?(bad>0?'#c8323a':'#e0a200'):'rgba(255,255,255,.7)';X.setLineDash(cur?[]:[6,5]);X.stroke();X.setLineDash([]);
    if(cur){X.font=`800 ${s*.62}px ${MONO}`;X.fillStyle=bad>0?'#fff':'#1b2a3d';X.fillText('?',x,yC+2)}
   }
  }
  if(!wait){X.font=`700 15px ${SANS}`;X.fillStyle='rgba(255,255,255,.9)';X.fillText(`${miss.length-pos} ta harf qoldi`,W/2,yC+s/2+34)}
  hud(X,W,0,0,wi/N,wi+' / '+N);
 }
 G.key=c=>{
  if(G.over||wait>0)return -1;
  c=c.toLowerCase();if(!ogChar(c))return -1;go=true;
  const w=cw();
  if(c===w[miss[pos]]){
   pos++;snd.note(pos+wi);
   if(pos>=miss.length){wait=.7;snd.word();burst(st,st.W/2,Math.max(st.H*.5,150),'#ffe066',20);time=Math.min(MAXTIME,time+BONUS)}
   return 1;
  }
  bad=.3;time=Math.max(0,time-2);return 0;
 };
 G.target=()=>'';   // yöqolgan harfni körsatmaymiz — javobni oçib qöymaslik uçun
 G.status=()=>`${Math.min(wi+1,N)} / ${N}`;
 G.prog=()=>N?Math.min(wi,N)/N:0;
 loop(G,st,upd,drw);return G;
};

/* ---------- 4) Harflar aralaşdi (anagram) ---------- */
GAMES.anagram=function(){
 const st=gStage(),G={title:'Harflar aralaşdi',over:false},lv=OGL(),words=ogPick(8),N=words.length,BONUS=[9,8,7][lv],MAXTIME=Math.round([60,50,40][lv]*ogTf());
 let wi=0,pos=0,time=MAXTIME,t=0,bad=0,tiles=[],wait=0,go=false,okp=0;
 const cw=()=>words[Math.min(wi,N-1)];
 const ts=()=>clamp(Math.min(54,(st.W-48)/Math.max(4,cw().length)-10),34,54);
 const lay=()=>{const n=cw().length,s=ts(),g=10,w=n*s+(n-1)*g,yS=Math.max(st.H*.42,148);return{s,g,x0:st.W/2-w/2+s/2,yS,yD:Math.min(st.H-44,Math.max(st.H*.76,yS+68))}};
 function setup(){
  const w=cw();let a=[...w],g=0;
  do{a=sh([...w])}while(a.join('')===w&&g++<20);
  const L=lay();
  tiles=a.map((ch,i)=>({ch,x:L.x0+i*(L.s+L.g),y:L.yS+(Math.random()*10-5),tx:0,ty:0,used:false,s:0,ph:Math.random()*6}));
  tiles.forEach(k=>{k.tx=k.x;k.ty=k.y});pos=0;wait=0;
 }
 setup();
 function upd(dt){
  t+=dt;bad=Math.max(0,bad-dt);
  for(const k of tiles){k.x+=(k.tx-k.x)*Math.min(1,dt*14);k.y+=(k.ty-k.y)*Math.min(1,dt*14)}
  if(G.over)return;
  if(go&&!wait){time-=dt;if(time<=0){time=0;finishGame(G,false,'Vaqt tugadi — ENTER bosing')}}
  if(wait>0){wait-=dt;if(wait<=0){wi++;if(wi>=N){finishGame(G,true)}else setup()}}
 }
 function drw(X,W,H){
  sky(X,W,H,'#2b2d6e','#7a5be0');
  X.fillStyle='rgba(255,255,255,.6)';for(const s of STARS){const tw=.5+.5*Math.sin(t*2+s[0]*20);X.globalAlpha=.3+tw*.6;X.fillRect(s[0]*W,s[1]*H,s[2],s[2])}X.globalAlpha=1;
  const L=lay(),w=cw(),n=w.length;
  // mavzu va vaqt
  X.textAlign='center';X.textBaseline='middle';
  const lab=OGCAT[w]?'Mavzu: '+OGCAT[w]:w.length+' harfli söz';X.font=`800 17px ${SANS}`;const lw=X.measureText(lab).width+34;
  rr(X,W/2-lw/2,40,lw,32,16);X.fillStyle='rgba(255,255,255,.2)';X.fill();X.fillStyle='#fff';X.fillText(lab,W/2,57);
  const bw=Math.min(300,W*.5),bx=W/2-bw/2;
  rr(X,bx,82,bw,10,5);X.fillStyle='rgba(255,255,255,.25)';X.fill();
  const fr=time/MAXTIME;if(fr>0){rr(X,bx,82,Math.max(10,bw*fr),10,5);X.fillStyle=fr>.4?'#58e07a':fr>.18?'#ffc933':'#ff5a5f';X.fill()}
  X.font=`800 14px ${SANS}`;X.fillStyle=go?'#fff':'#ffe066';X.fillText(go?Math.ceil(time)+' soniya':'Harflarni tartib bilan yozing — vaqt boşlanadi!',W/2,106);
  // slotlar
  for(let i=0;i<n;i++){const x=L.x0+i*(L.s+L.g),y=L.yD;rr(X,x-L.s/2,y-L.s/2,L.s,L.s,10);X.fillStyle=i==pos&&!wait?'rgba(255,255,255,.28)':'rgba(255,255,255,.12)';X.fill();X.lineWidth=2;X.strokeStyle='rgba(255,255,255,.55)';X.stroke()}
  if(bad>0){X.fillStyle=`rgba(255,90,95,${bad*1.4})`;rr(X,L.x0-L.s/2-6,L.yS-L.s/2-8,n*(L.s+L.g)-L.g+12,L.s+16,16);X.fill()}
  for(const k of tiles){
   const bob=k.used?0:Math.sin(t*2+k.ph)*3,done=wait>0,c=done?'#58e07a':fcol(k.ch),s=L.s;
   rr(X,k.x-s/2,k.y-s/2+bob,s,s,11);X.fillStyle=c;X.fill();
   rr(X,k.x-s/2+3,k.y-s/2+3+bob,s-6,s*.36,8);X.fillStyle='rgba(255,255,255,.24)';X.fill();
   X.font=`800 ${s*.62}px ${MONO}`;X.lineWidth=4;X.strokeStyle='rgba(20,30,60,.35)';X.strokeText(k.ch.toUpperCase(),k.x,k.y+2+bob);X.fillStyle='#fff';X.fillText(k.ch.toUpperCase(),k.x,k.y+2+bob);
  }
  hud(X,W,0,0,wi/N,wi+' / '+N);
 }
 G.key=c=>{
  if(G.over||wait>0)return -1;
  c=c.toLowerCase();if(!ogChar(c))return -1;go=true;
  const w=cw(),L=lay();
  if(c===w[pos]){
   const k=tiles.find(q=>!q.used&&q.ch===c);
   if(k){k.used=true;k.tx=L.x0+pos*(L.s+L.g);k.ty=L.yD}
   pos++;snd.note(pos+wi);
   if(pos>=w.length){wait=.7;snd.word();burst(st,st.W/2,L.yD,'#ffe066',20);time=Math.min(MAXTIME,time+BONUS)}
   return 1;
  }
  bad=.3;time=Math.max(0,time-1.5);return 0;
 };
 G.target=()=>'';
 G.status=()=>`${Math.min(wi+1,N)} / ${N}`;
 G.prog=()=>N?Math.min(wi,N)/N:0;
 loop(G,st,upd,drw);return G;
};

/* ---------- 5) Söz zanjiri ---------- */
let OGST=null;
function ogStarters(){
 if(OGST)return OGST;OGST={};
 ogDict().forEach(w=>{const c=w[0];(OGST[c]=OGST[c]||[]).push(w)});return OGST;
}
GAMES.chain=function(){
 const st=gStage(),G={title:'Söz zanjiri',over:false},lv=OGL(),DICT=ogDict(),SR=ogStarters(),GOAL=[8,10,12][lv],TL=Math.round([40,32,25][lv]*ogTf()),LV=4;
 const first=ogPick(1,{len:[4,6]})[0],used=new Set([first]);
 let chain=[first],buf='',need='',lives=LV,tl=TL,t=0,msg='',msgT=0,shk=0,hint='',hw='',go=false,pops=[];
 const unusedFor=c=>(SR[c]||[]).filter(w=>!used.has(w)),CUR=ogCur();
 const say=(m,d)=>{msg=m;msgT=d||2};
 // Keyingi harf: öxirgi harf; agar u harfdan boşlanadigan söz kam (ğ, ö, ʼ ...) bö'lsa — oldingi harfga ötiladi
 function setNeed(){
  const w=chain[chain.length-1],last=w[w.length-1];let best=last,bn=-1,pick='';
  for(let i=w.length-1;i>=0;i--){const n=unusedFor(w[i]).length;if(n>=5){pick=w[i];break}if(n>bn){bn=n;best=w[i]}}
  need=pick||best;buf=need;tl=TL;hint='';hw='';
  if(need!==last&&chain.length>1)say('«'+last.toUpperCase()+'» dan boşlanadigan söz kam — «'+need.toUpperCase()+'» harfidan davom eting',3.2);
 }
 setNeed();
 function lose1(why){
  lives--;shk=.35;S.err+=1;snd.miss();say(why,2.4);
  if(lives<=0){finishGame(G,false,'Zanjir '+(chain.length-1)+' ta söz — ENTER bosing');return}
  tl=TL;
 }
 function upd(dt){
  t+=dt;shk=Math.max(0,shk-dt);msgT=Math.max(0,msgT-dt);
  for(let i=pops.length-1;i>=0;i--){pops[i].l-=dt;if(pops[i].l<=0)pops.splice(i,1)}
  if(G.over||!go)return;
  tl-=dt;
  // Yordam: vaqtning 40% ö'tgaç söz'ning 2 ta, 70% ö'tgaç 3 ta harfi körsatiladi (tanish sözlardan)
  if(!hw&&tl<=TL*.6){const c=unusedFor(need).filter(w=>w.length<=8&&CUR.has(w)),l=c.length?c:unusedFor(need);hw=l[Math.random()*l.length|0]||''}
  if(hw)hint=hw.slice(0,tl<=TL*.3?3:2);
  if(tl<=0){lose1('Vaqt tugadi');if(!G.over)setNeed()}
 }
 function link(X,x,y){X.strokeStyle='#8a5a2b';X.lineWidth=4;X.beginPath();X.ellipse(x-6,y,9,6,0,0,TAU);X.stroke();X.beginPath();X.ellipse(x+6,y,9,6,0,0,TAU);X.stroke()}
 function drw(X,W,H){
  sky(X,W,H,'#e9f9ee','#fff2cf');
  X.textBaseline='middle';X.textAlign='center';
  const fs=clamp(W/26,19,26);X.font=`800 ${fs}px ${MONO}`;
  const cw=X.measureText('M').width,bw=w=>w.length*cw+34,GAP=34;
  // zanjir: oxirgi sözlar (sığqanicha)
  let show=[],tot=0;
  for(let i=chain.length-1;i>=0;i--){const b=bw(chain[i]);if(show.length&&tot+b+GAP>W-30)break;show.unshift(i);tot+=b+(show.length>1?GAP:0);if(show.length>=4)break}
  let x=W/2-tot/2;const y=H*.28;
  show.forEach((ci,k)=>{
   const w=chain[ci],b=bw(w),last=ci==chain.length-1;
   if(k>0)link(X,x-GAP/2,y);
   rr(X,x,y-24,b,48,24);X.fillStyle=last?'#ffe066':'#fff';X.fill();X.lineWidth=3;X.strokeStyle=last?'#e0a200':'#cfe3f1';X.stroke();
   for(let j=0;j<w.length;j++){
    const hi=j==0&&ci>0;
    X.fillStyle=hi?'#2fae5f':'#24384d';X.font=`800 ${fs}px ${MONO}`;X.fillText(w[j],x+17+cw*(j+.5),y+1);
   }
   x+=b+GAP;
  });
  // talab
  X.font=`800 17px ${SANS}`;X.fillStyle='#24384d';
  X.fillText(`«${need.toUpperCase()}» harfi bilan boşlanadigan yangi söz yozing`,W/2,H*.5);
  // kiritiş qutisi
  const iw=Math.min(W-40,420),ix=W/2-iw/2,iy=H*.58,sx=shk>0?Math.sin(shk*60)*6:0;
  rr(X,ix+sx,iy,iw,56,16);X.fillStyle='#fff';X.fill();X.lineWidth=3;X.strokeStyle=shk>0?'#ff5a5f':'#2aa8e8';X.stroke();
  X.font=`800 30px ${MONO}`;
  const tw=X.measureText(buf).width,sx0=W/2-tw/2+sx;X.textAlign='left';
  for(let j=0;j<buf.length;j++){X.fillStyle=j==0?'#2fae5f':'#24384d';X.fillText(buf[j],sx0+j*(tw/buf.length),iy+29)}
  if(((t*2)|0)%2==0){X.fillStyle='#2aa8e8';X.fillRect(sx0+tw+2,iy+14,3,30)}
  X.textAlign='center';
  // vaqt çubuği
  const bwid=Math.min(W-40,420);rr(X,ix,iy+68,bwid,10,5);X.fillStyle='#d6e8f4';X.fill();
  const fr=Math.max(0,tl/TL);if(fr>0){rr(X,ix,iy+68,Math.max(10,bwid*fr),10,5);X.fillStyle=fr>.4?'#2fae5f':fr>.18?'#ffc933':'#ff5a5f';X.fill()}
  X.font=`700 15px ${SANS}`;X.fillStyle=msgT>0?'#e0453f':'#62788d';
  X.fillText(msgT>0?msg:!go?'Yozişni boşlang — vaqt hisoblanadi! ('+(VK.on?'↵':'ENTER')+' — jönatiş)':hint?`Yordam: «${hint}…» bilan boşlanadigan söz bor`:(VK.on?'↵ — sözni jönatiş · ⌫ — öçiriş':'ENTER — sözni jönatiş · Backspace — öçiriş'),W/2,iy+100);
  for(const p of pops){X.globalAlpha=clamp(p.l/.4,0,1);X.font=`900 24px ${SANS}`;X.fillStyle='#2fae5f';X.fillText(p.t,p.x,p.y-(1-p.l/.9)*40);X.globalAlpha=1}
  hud(X,W,lives,LV,(chain.length-1)/GOAL,(chain.length-1)+' / '+GOAL);
 }
 G.key=c=>{
  if(G.over)return -1;
  c=c.toLowerCase();if(!ogChar(c)||buf.length>=14)return -1;
  go=true;buf+=c;return 1;
 };
 G.back=()=>{if(!G.over&&buf.length>1)buf=buf.slice(0,-1)};
 G.enter=()=>{
  if(G.over)return;go=true;
  const w=buf;
  if(w.length<3){shk=.3;say('Juda qisqa — kamida 3 harf');return}
  // Xato söz: jon ketadi va yozilgan harflar tozalanadi (keyingi söz eskisiga qö'şilib qolmasin)
  if(used.has(w)){lose1('Bu söz ishlatilgan');buf=need;return}
  if(!ogValid(w)){lose1('Bu söz lüğatda yöq («'+w+'»)');buf=need;return}
  used.add(w);chain.push(w);pops.push({t:'+1',x:st.W/2,y:st.H*.58,l:.9});
  burst(st,st.W/2,st.H*.62,'#2fae5f',16);snd.word();
  if(chain.length-1>=GOAL){finishGame(G,true);return}
  setNeed();
 };
 G.target=()=>'';
 G.status=()=>`Zanjir: ${chain.length-1} / ${GOAL}`;
 loop(G,st,upd,drw);return G;
};
