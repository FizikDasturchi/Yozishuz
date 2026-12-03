/* ============================================================
   cloud.js — röyhatdan ötiş, "Qöşiş", "Musobaqa", foydalanuvçilar (Google Apps Script bilan).
   Depends: config.js (API_URL), screens.js, tests.js, converter.js (conv), sounds.js (snd)
   ============================================================ */
let U=null,TOK='',OFF=0,POLL=0,CUR=null;
try{TOK=localStorage.getItem('yozish.tok')||'';if(TOK)U=JSON.parse(localStorage.getItem('yozish.u')||'null')}catch(e){}
// Kiril, eski lotin va yangi lotin yozuvini yangi alifboga keltirish.
function toNewAlphabet(s){
 const m={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'s','ч':'ch','ш':'sh','щ':'sh','ъ':'','ь':'','ы':'i','э':'e','ю':'yu','я':'ya','ў':'oʻ','ғ':'gʻ','қ':'q','ҳ':'h'};
 let x=String(s||'').replace(/[А-ЯЁЎҒҚҲЦЧШЩЪЬЫЭЮЯа-яёўғқҳцчшщъьыэюя]/g,ch=>{const v=m[ch.toLowerCase()];if(v===undefined)return ch;return ch===ch.toUpperCase()?v.toUpperCase():v;});
 return conv(x).replace(/[oO]\s*['ʻʼ’‘`´]/g,z=>z[0]=='O'?'Ö':'ö').replace(/[gG]\s*['ʻʼ’‘`´]/g,z=>z[0]=='G'?'Ğ':'ğ');
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const now=()=>Date.now()+OFF, p2=n=>String(n).padStart(2,'0');
const dt=ms=>{const d=new Date(ms);return `${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
async function api(a,o){
 if(!API_URL)throw new Error('API_URL hali qöyilmagan (src/core/config.js)');
 const t0=Date.now(),ct=new AbortController(),tm=setTimeout(()=>ct.abort(),30000);let j;
 try{const r=await fetch(API_URL,{method:'POST',body:JSON.stringify(Object.assign({a,t:TOK},o)),signal:ct.signal});j=await r.json()}   // Content-Type berilmaydi — CORS so'rovisiz işlaydi
 catch(e){throw new Error(e.name=='AbortError'?'Server javob bermadi. Qayta urinib köring.':'Serverga ulanib bölmadi. Qayta urinib köring.')}
 finally{clearTimeout(tm)}
 const t1=Date.now();if(j.now)OFF=j.now+(t1-t0)/2-t1;
 if(!j.ok)throw new Error(j.e);return j;
}
const isAdm=()=>U&&(U.role=='admin'||U.role=='main');
function setU(j){
 const prev=U?U.id:'';U=j?j.u:null;
 if(j&&j.t){TOK=j.t;try{localStorage.setItem('yozish.tok',TOK)}catch(e){}}
 if(U){try{localStorage.setItem('yozish.u',JSON.stringify(U))}catch(e){}}
 else{TOK='';try{localStorage.removeItem('yozish.tok');localStorage.removeItem('yozish.u')}catch(e){}}
 if((U?U.id:'')!==prev){CQ={list:null,u:''};for(const k in MINE)delete MINE[k];for(const k in JOINED)delete JOINED[k];try{localStorage.removeItem('yozish.cl')}catch(e){}}
 authUI();
}
function logout(){
 contStop();setU(null);const d=$('#dg');if(d.open)d.close();navTo('home');
}
function authUI(){
 const nav=$('#au');
 nav.innerHTML=U?`<button class="sm profile-trigger" id="profile" title="Hisob sozlamalari">👤 <span>${esc(U.name)}</span>${U.role=='main'?' ★':U.role=='admin'?' ✔':''}</button>`:`<button class="sm pri profile-trigger" id="li" title="Kirish / Röyhatdan ötiş">👤 Kirish</button>`;
 if(U)$('#profile').onclick=profilePanel;else $('#li').onclick=()=>login();
 $('#nu').hidden=true;
}
function profilePanel(){
 const d=$('#dg');
 d.innerHTML=`<h3>👤 ${esc(U.name)}</h3><p class="mut">${U.role=='main'?'Asosiy admin':U.role=='admin'?'Admin':'Foydalanuvçi'}</p><p><button id="lo">🚪 Akkauntdan çiqiş</button></p><section class="card" style="padding:12px"><h3>🔑 Parolni almaştirish</h3><input id="po" type="password" placeholder="Eski parol"><input id="pn" type="password" placeholder="Yangi parol (kamida 6 belgi)"><input id="pc" type="password" placeholder="Yangi parolni qayta kiriting"><p class="mut" id="pe"></p><button class="pri" id="ps">Saqlash</button></section>${isAdm()?'<section id="profileUsers" style="margin-top:14px"><h3>Foydalanuvçilar</h3><p class="mut">Röyxat yuklanmoqda…</p></section>':''}<p><button id="px">Yopiş</button></p>`;
 $('#px').onclick=()=>d.close();$('#lo').onclick=logout;
 $('#ps').onclick=async()=>{const b=$('#ps');b.disabled=true;$('#pe').textContent='Kuting…';try{if($('#pn').value!==$('#pc').value)throw new Error('Yangi parollar bir xil emas');await api('changePass',{old:$('#po').value,p:$('#pn').value});$('#pe').textContent='Parol almaştirildi';}catch(e){$('#pe').textContent=e.message;b.disabled=false}};
 d.showModal(); if(isAdm())loadProfileUsers();
}
async function loadProfileUsers(){
 const box=$('#profileUsers');if(!box)return;let j;try{j=await api('users')}catch(e){box.innerHTML=`<p class="mut">${esc(e.message)}</p>`;return}
 const main=U.role=='main',rl={main:'Asosiy admin',admin:'Admin',user:'Foydalanuvçi'};
 box.innerHTML=`<h3>Foydalanuvçilar (${j.list.length})</h3><input id="profileSearch" data-uz placeholder="Foydalanuvchini qidiriş…"><div id="profileList" style="max-height:280px;overflow:auto"></div>`;
 const draw=()=>{$('#profileList').innerHTML=j.list.filter(x=>x.name.toLowerCase().includes($('#profileSearch').value.toLowerCase())).map(x=>`<div class="tc" style="display:flex;flex-direction:row;justify-content:space-between;text-align:left;margin:6px 0"><span><b>${esc(x.name)}</b><br><small>${rl[x.role]}</small></span><span>${main&&x.role!='main'?`${x.role=='user'?`<button class="sm" data-r="admin" data-i="${x.id}">Admin qiliş</button>`:`<button class="sm" data-r="user" data-i="${x.id}">Adminlikdan çetlatiş</button>`} <button class="sm" data-x="${x.id}">🗑 Öçiriş</button>`:''}</span></div>`).join('')||'<p>Topilmadi.</p>'};draw();$('#profileSearch').oninput=draw;
 $('#profileList').onclick=async e=>{const b=e.target.closest('[data-r],[data-x]');if(!b)return;b.disabled=true;try{if(b.dataset.r)await api('setRole',{id:b.dataset.i,role:b.dataset.r});else if(confirm('Bu foydalanuvchi va uning natijalarini öçirish?'))await api('deleteUser',{id:b.dataset.x});else b.disabled=false;loadProfileUsers()}catch(x){alert(x.message);b.disabled=false}};
}
function changePass(){profilePanel();}
function login(cb){
 const d=$('#dg');let reg=false;
 const draw=()=>{d.innerHTML=`<h3>${reg?'Röyhatdan ötiş':'Kirish'}</h3><input id="gf" data-uz placeholder="Familiya"><input id="gi" data-uz placeholder="Ism"><div style="display:flex;gap:6px;align-items:center"><input id="gp" type="password" placeholder="Parol (kamida 6 belgi)" style="flex:1"><button type="button" id="eye" class="sm">👁</button></div><p class="mut" id="ge"></p><p><button class="pri" id="gok">${reg?'Röyhatdan ötiş':'Kirish'}</button> <button id="gx">Yopiş</button></p><p><a href="#" id="gs">${reg?'Hisobim bor — kirish':'Hisobim yöq — röyhatdan ötiş'}</a></p>`;
  $('#gs').onclick=e=>{e.preventDefault();reg=!reg;draw()};$('#gx').onclick=()=>d.close();$('#eye').onclick=()=>{const p=$('#gp');p.type=p.type=='password'?'text':'password';$('#eye').textContent=p.type=='password'?'👁':'🙈'};
  $('#gok').onclick=async()=>{const b=$('#gok');b.disabled=true;$('#ge').textContent='Kuting…';
   try{const j=await api(reg?'register':'login',{fam:$('#gf').value,ism:$('#gi').value,p:$('#gp').value});setU(j);d.close();if(cb)cb();else navTo(curV)}
   catch(e){$('#ge').textContent=e.message;b.disabled=false}};
 };
 draw();d.showModal();
}
// Bölimlar
let curV='home';
function navTo(v){curV=v;contStop();({home,tests,games:gamesView,add:addView,cont:contView,usr:usrView})[v]()}
function gate(v,html){show(v);if(!U){$('#'+v).innerHTML=`<section class="card"><h2>Bu bölim faqat röyhatdan ötganlar uçun</h2><p><button class="pri" id="gb">Kirish / Röyhatdan ötiş</button></p></section>`;$('#gb').onclick=()=>login();return false}return true}

/* ---------- Oyna (dialog): yuqori öngda ✕ tugmasi va oynadan taşqarini bosganda yopiladi ---------- */
(()=>{
 const d=$('#dg');
 const ensureX=()=>{if(d.querySelector(':scope>.dx'))return;const b=document.createElement('button');b.type='button';b.className='dx';b.textContent='✕';b.title='Yopiş';b.setAttribute('aria-label','Yopiş');b.onclick=()=>d.close();d.prepend(b)};
 new MutationObserver(ensureX).observe(d,{childList:true});   // oyna ichi qayta çizilsa ham ✕ qaytadan qöyiladi
 d.addEventListener('click',e=>{
  if(e.target!==d)return;const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 });
})();

/* ---------- Matn tanlaş (Qöşiş va Musobaqa uçun umumiy) ---------- */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',PDFW='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',MAM='https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
const lib=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('Kutubxona yuklanmadi'));document.head.appendChild(s)});
async function readFile(f){
 const n=f.name.toLowerCase(),buf=await f.arrayBuffer();
 if(n.endsWith('.pdf')){await lib(PDFJS);pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;const d=await pdfjsLib.getDocument({data:buf}).promise;let t='';
  for(let i=1;i<=d.numPages;i++)t+=(await(await d.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ')+'\n';return t}
 if(n.endsWith('.docx')){await lib(MAM);return(await mammoth.extractRawText({arrayBuffer:buf})).value}
 return f.text();
}
// Yangi alifboga ötkazadi, belgilarni klaviaturaga moslaydi
const clean=t=>toNewAlphabet(t).replace(/[“”«»„]/g,'"').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
const picker=id=>`<input type="file" id="${id}f" accept=".pdf,.docx,.txt"><textarea id="${id}t" style="min-height:160px" placeholder="Matnni bu yerga yozing / qöying yoki PDF, DOCX fayl tanlang. Keyin kerakli qismini sişqonça bilan belgilang (belgilamasangiz — hammasi olinadi). Eski alifbodagi matn avtomatik yangi alifboga ötadi."></textarea><p class="mut" id="${id}i"></p>`;
function bindPicker(id){$('#'+id+'f').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('#'+id+'i').textContent='Öqilmoqda…';
 try{const extracted=(await readFile(f)).replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();$('#'+id+'t').value=extracted;$('#'+id+'t').dispatchEvent(new Event('input',{bubbles:true}));$('#'+id+'i').textContent=extracted.length?'Tayyor — matn textarea ichiga chiqarildi. Kerakli qismini belgilang; belgilamasangiz hammasi olinadi.':'PDF ichidan matn ajratilmadi. Bu skanerlangan (rasm) PDF bölişi mumkin; matnni textarea ichiga qölda kiriting.'}catch(x){$('#'+id+'i').textContent='Öqib bölmadi: '+x.message}}}
function pickText(id){const t=$('#'+id+'t'),a=t.selectionStart,b=t.selectionEnd;return clean(a<b?t.value.slice(a,b):t.value)}

/* ---------- Matnni yozib körişh (umumiy öyin ekrani) ---------- */
function playText(text,title,back,o){o=o||{};
 CL={id:'x',test:1,pk:1,tid:'x',t:title,k:[],lk:[],cw:[],back,cb:o.cb,sc:[{t:'T',tm:o.tm||0,mk:()=>text}]};CI=0;openPr();
}
const tile=(v,l)=>`<div><b>${v}</b>${l}</div>`;

/* ---------- Bosqiçli Musobaqa / Bellaşuv ----------
   1-bosqiç — doim oddiy matn yoziş. 2-bosqiç va keyingilari — tashkilotçi tanlagan öyin (Öyinlar bölimidagi öyinlardan biri, «Söz plitkalari» va «Söz zanjiri» dan taşqari)
   yoki yana oddiy matn yoziş + matn. Matndagi sözlar öyinda öynaladigan sözlar örniga ketma-ket keladi (öyin faqat şu sözlar bilan öynaladi).
   Har bir qatnaşuvçi bosqiçlarni ketma-ket özi ötadi; har bosqiç natijasi alohida yuboriladi, reyting — barça bosqiçlar ballari yig'indisi. */
const BREAK_S=30;   // bosqiçlar orasidagi tanaffus (soniya)
const TXT_STAGE={id:'text',n:'Oddiy matn yoziş',ic:'⌨️',d:'Matnni töğridan-töğri yozasiz (1-bosqiçdagidek).'};
const SGAMES=OGFLAT.filter(g=>g.id!=='chain'&&g.id!=='wtiles').concat([TXT_STAGE]);   // «Söz plitkalari» va «Söz zanjiri» musobaqaga mos kelmaydi
const gName=id=>{if(id==='text')return TXT_STAGE.n;const g=OGFLAT.find(x=>x.id===id);return g?g.n:String(id)};
const gDesc=id=>{if(id==='text')return TXT_STAGE.d;const g=OGFLAT.find(x=>x.id===id);return g?g.d:''};
const stageLine=c=>{const g=(c&&c.sg)||[];return g.length?'1) Matn yoziş'+g.map((x,i)=>' → '+(i+2)+') '+gName(x)).join(''):''};
// Öyinda ishlatiladigan sözlar (backend dagi gwords bilan bir xil qoida): kichik harf, tutuq ʼ, faqat [a-zçğöşʼ] dan iborat sözlar. Boşqalari (raqamli, belgili) tüşirib qoldiriladi.
const stageWords=t=>String(t||'').toLowerCase().split(/\s+/).map(w=>w.replace(/[’'`´‘ʻ]/g,'ʼ').replace(/^[^a-zçğöşʼ]+|[^a-zçğöşʼ]+$/g,''))
 .filter(w=>/^[a-zçğöşʼ]{2,20}$/.test(w)&&w[0]!=='ʼ'&&w[w.length-1]!=='ʼ');
function playGame(gid,text,title,back,cb){
 const words=stageWords(text);
 CL={id:'cg-'+gid,cs:1,sw:words,gid,pk:1,t:title,k:[],lk:OGK,cw:[],back,cb,sc:[{t:'G',g:gid,kn:OGK}]};CI=0;openPr();
}
// Öyin bosqiçi tugadi (screens.js finish() çaqiradi): natija cb ga beriladi. Yutqazsa ham natija hisobga olinadi (ball — bajarilgan ulüşga köpayadi).
function finishStage(){
 const wpm=wpmOf(S,false),acc=accOf(S),el=elapsedOf(S,false),n=cn(S),errs=S.err,lost=!!S.lost;
 let pr=1;if(lost){try{const G=S.game;pr=G&&G.prog?clamp(+G.prog()||0,0,1):0}catch(e){pr=0}}
 gStop();handsSet('');
 $('#play').hidden=true;const r=$('#res');r.hidden=false;S.resAt=Date.now();window.scrollTo(0,0);
 CL.cb(r,{wpm,acc,errs,el,n,timeUp:false,lost,pr});
}
// L — bosqiçlar: [{g:null,text}, {g:'rain',text}, ...]; k — hozirgi bosqiç (0 dan)
function stageRun(d,L,k){
 const id=d.id,s=L[k],last=k==L.length-1,multi=L.length>1,gm=s.g?OGFLAT.find(x=>x.id===s.g):null;
 const title=(d.c?d.c.title:'Musobaqa')+(multi?' · '+(k+1)+'/'+L.length+(s.g?' · '+gName(s.g):''):'');
 const back=()=>contOpen(id);
 const cb=async(r,x)=>{
  r.innerHTML='<h2>Yuborilmoqda…</h2>';
  try{
   const j=await api('submit',{id,stage:k+1,n:x.n,acc:x.acc,err:x.errs,sec:x.el,tu:x.timeUp?1:0,lost:x.lost?1:0,pr:x.pr});
   d.nd=Math.max(d.nd|0,k+1);if(last)MINE[id]=1;
   $('#rd').hidden=true;   // natija yuborilgan — bosqiçni «Qayta» bilan qaytadan öynab bölmaydi
   if(x.lost)snd.lose();else{snd.win(3);confetti()}
   const nx=L[k+1];
   r.innerHTML=`<h2>${multi?(k+1)+'-bosqiç natijasi: ':'Natijangiz: '}${j.score} ball ${x.lost?'💪':'🏁'}</h2><p class="rs">${j.wpm} söz/daq · ${j.acc}% aniqlik${x.lost?` · öyin yutqazildi (${Math.round((j.pr||0)*100)}% bajarildi)`:''}</p>`
    +(multi?`<p class="rs">Jami: <b>${j.total}</b> ball</p>`:'')
    +(last?'<p><button class="pri" id="go">Reytingni körişh <kbd>ENTER</kbd></button></p>'
     :`<p class="mut">${esc(gDesc(nx.g))}</p><p class="big">${k+2}-bosqiç: <b>${esc(gName(nx.g))}</b> — <b id="brk">${BREAK_S}</b> soniyadan söng özi boşlanadi</p><p class="mut">Nafas oling — tanaffus. Tayyor bölsangiz, kutmasdan boşlaşingiz mumkin.</p><p><button class="pri" id="go">▶ Hoziroq boşlaş <kbd>ENTER</kbd></button></p>`);
   if(last)$('#go').onclick=exit;
   else{
    // Tanaffus: BREAK_S soniya, keyin keyingi bosqiç avtomatik boşlanadi (tashkilotçi faqat boşida bir marta tasdiqlaydi).
    // Vaqt soat bilan hisoblanadi (setInterval sekinlaşsa ham to'ğri işlaydi). Bölimdan çiqilsa (VT özgarsa) — to'xtaydi.
    const vt=VT,end=Date.now()+BREAK_S*1000;let done=false;
    const go=()=>{if(done)return;done=true;clearInterval(iv);if(VT===vt)stageRun(d,L,k+1)};
    const iv=setInterval(()=>{
     if(VT!==vt||$('#res').hidden||!$('#brk')){done=true;clearInterval(iv);return}
     const left=Math.ceil((end-Date.now())/1000);
     if(left<=0){go();return}
     if($('#brk').textContent!=String(left)){$('#brk').textContent=left;if(left<=3)snd.ding()}
    },250);
    $('#go').onclick=go;
   }
  }catch(e){r.innerHTML=`<h2>Yuborib bölmadi</h2><p>${esc(e.message)}</p><p><button class="pri" id="go">Orqaga</button></p>`;$('#go').onclick=exit}
 };
 if(s.g&&gm)playGame(s.g,s.text,title,back,cb);else playText(s.text,title,back,{tm:0,cb});
}
const boardHtml=(board,c)=>{
 const sn=(c&&c.sn)||1,sg=(c&&c.sg)||[];
 if(sn<2)return `<table><tr><th>#</th><th>Ism</th><th>Söz/daq</th><th>Aniqlik</th><th>Ball</th></tr>${board.map((r,i)=>`<tr><td>${i<3?['🥇','🥈','🥉'][i]:i+1}</td><td>${esc(r.name)}</td><td>${r.wpm}</td><td>${r.acc}%</td><td><b>${r.score}</b></td></tr>`).join('')||'<tr><td colspan="5" class="mut">Hali natija yöq</td></tr>'}</table><p class="mut">Ball = tezlik × aniqlik</p>`;
 const th=Array.from({length:sn},(_,i)=>`<th title="${i?esc(gName(sg[i-1])):'Matn yoziş'}">${i+1}</th>`).join('');
 return `<div style="overflow-x:auto"><table><tr><th>#</th><th>Ism</th>${th}<th>Jami</th></tr>${board.map((r,i)=>`<tr><td>${i<3?['🥇','🥈','🥉'][i]:i+1}</td><td>${esc(r.name)}</td>${(r.sc||[]).map(v=>`<td>${v==null?'—':v}</td>`).join('')}<td><b>${r.score}</b></td></tr>`).join('')||`<tr><td colspan="${sn+3}" class="mut">Hali natija yöq</td></tr>`}</table></div><p class="mut">Bosqiç balli = tezlik × aniqlik (öyinda yutqazsangiz — bajargan ulüşingizga köpaytiriladi). Jami — barça bosqiçlar yiğindisi. ${sg.map((x,i)=>(i+2)+'-bosqiç: '+esc(gName(x))).join(' · ')}</p>`;
};

/* ---------- Qöşiş ---------- */
function addView(){
 if(!gate('add'))return;
 $('#add').innerHTML=`<section class="card"><h2>Qöşiş</h2><p class="mut" style="margin:0 0 6px">Özingizning matningizni kiriting (matn, PDF yoki DOCX), bir qismini belgilang va şuni yozib maşq qiling.</p>${picker('a')}<button class="pri" id="ag">▶ Belgilangan qismini yozişni boşlaş</button></section>`;
 bindPicker('a');
 $('#ag').onclick=()=>{const t=pickText('a');if(t.length<5){$('#ai').textContent='Matn juda qisqa';return}
  const go=()=>playText(t,'Qöşiş',()=>navTo('add'),{cb:(r,x)=>{snd.win(starsOf(x.acc));
   r.innerHTML=`<h2>Natija</h2><div class="tst">${tile(x.wpm,'söz/daq')}${tile(x.acc+'%','aniqlik')}${tile(x.errs,'xato')}${tile(fmt(x.el),'vaqt')}</div><p><button id="bk">« Qöşiş</button> <button class="pri" id="go">Yana <kbd>ENTER</kbd></button></p>`;$('#bk').onclick=exit;$('#go').onclick=go}});
  go()};
}

/* ---------- Musobaqa ---------- */
// Tezlik: ro'yxat xotirada (va localStorage da) saqlanadi — bölim darhol açiladi, yangilaniş fonda ketadi.
// Tugmalar serverni kutmaydi: ekran darhol özgaradi, server javobi keyin tasdiqlanadi yoki qaytariladi.
// Yangilaniş faqat ma'lumot özgargandagina DOM ni almaştiradi (bosilayotgan tugma yöqolib qolmaydi).
let CT='up',CQ={list:null,u:''},DV=null,VT=0,LP=0,CQV=0,DELC='',DELT=0;
const JOINED={},MINE={},BUSY={},CD_MS=8000;
try{const q=JSON.parse(localStorage.getItem('yozish.cl')||'null');if(q&&Array.isArray(q.list)&&q.u===(U?U.id:''))CQ=q}catch(e){}
const cSave=()=>{try{localStorage.setItem('yozish.cl',JSON.stringify({u:U?U.id:'',list:CQ.list}))}catch(e){}};
const own=c=>!!(c&&(c.owner||(U&&c.by&&String(U.id)===String(c.by))));
const canManage=c=>own(c)||!!(U&&U.role=='main');
const plays=c=>!own(c)||(c&&c.kind=='battle');   // musobaqada tashkilotçi öynamaydi, bellaşuvda öynaydi
const kindName=c=>c&&c.kind=='battle'?'Bellaşuv':'Musobaqa';
const jKey=()=>'yozish.jn.'+(U?U.id:'');
const jids=()=>{try{return JSON.parse(localStorage.getItem(jKey())||'[]')}catch(e){return[]}};
const jadd=id=>{try{const a=jids().filter(x=>x!==id);a.unshift(id);localStorage.setItem(jKey(),JSON.stringify(a.slice(0,30)))}catch(e){}};
const cFind=id=>(CQ.list||[]).find(x=>x.id===id);
const setH=(sel,h)=>{const e=$(sel);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}};
// Yangi musobaqa / bellaşuv formasi: har biri öz bölimining sarlavhasi tagida (#cfm — Musobaqa, #cfb — Bellaşuv)
const cfOpen=()=>['#cfm','#cfb'].some(q=>{const e=$(q);return !!(e&&e.innerHTML)});
const cfForm=k=>{const e=$(k=='battle'?'#cfb':'#cfm');return !!(e&&e.querySelector('#nTitle'))};
function contStop(){VT++;clearTimeout(POLL);clearTimeout(LP);if(DV){clearInterval(DV.iv);clearTimeout(DV.goT);DV=null}CUR=null}
function contRefreshUI(){if(curV!=='cont'||$('#cont').hidden)return;if(DV)DV.draw();else if($('#clist'))drawList()}
function contPrefetch(){if(CQ.list)return;api('contests',{ids:jids()}).then(j=>{if(!CQ.list){CQ={list:j.list,u:U?U.id:''};cSave()}}).catch(()=>{})}

const rowHtml=c=>{
 const o=own(c),bt=c.kind=='battle',lab={waiting:bt?'Tashkilotçi tasdiqini kutmoqda':'Admin tasdiqini kutmoqda',running:'🔴 Boşlandi',ended:'Tugagan'}[c.state],
  tag=`<span class="cb ${bt?'bl':''}">${bt?'Bellaşuv':'Musobaqa'}</span>`+(c.vis=='private'?'Maxfiy · ':'')+(c.sn>1?c.sn+' bosqiçli · ':''),idt=o&&c.code?` · ID: <b>${esc(c.code)}</b>`:'';
 const main=o&&c.state=='waiting'?`<button class="pri" data-a="ap" data-id="${c.id}">✅ Tasdiqlaş</button>`:`<button class="pri" data-a="open" data-id="${c.id}">Ochiş</button>`;
 const del=canManage(c)?` <button data-a="del" data-id="${c.id}" title="Öçiriş">${DELC===c.id?'Aniqmi?':'🗑'}</button>`:'';
 return `<div class="tc cr ${bt?'bl':''}" style="flex-direction:row;justify-content:space-between;margin:8px 0"><span><b>${esc(c.title)}</b><br><span class="mut">${tag}${dt(c.plan)} · ${lab} · ${c.n} natija${idt}${o?' · Siz tashkilotçisiz':''}</span></span><span>${main}${del}</span></div>`;
};
function drawList(){
 if(!$('#ctabs'))return;
 const L=CQ.list||[],up=L.filter(c=>c.state!='ended'),past=L.filter(c=>c.state=='ended').reverse(),sel=CT=='up'?up:past;
 setH('#ctabs',`<button class="${CT=='up'?'pri':''}" data-a="t1">Kelgusi (${up.length})</button> <button class="${CT=='past'?'pri':''}" data-a="t2">Ötgan (${past.length})</button>`);
 setH('#cbm',isAdm()?(cfForm('contest')?'<button class="can" data-a="new">✕ Bekor qiliş</button>':'<button data-a="new">＋ Yangi musobaqa</button>'):'');
 setH('#cbb',cfForm('battle')?'<button class="can" data-a="newb">✕ Bekor qiliş</button>':'<button data-a="newb">＋ Bellaşuv qöşiş</button>');
 const emp='<p class="mut">Hozircha yöq</p>';
 setH('#clist',sel.filter(c=>c.kind!='battle').map(rowHtml).join('')||emp);
 setH('#blist',sel.filter(c=>c.kind=='battle').map(rowHtml).join('')||emp);
}
function contView(){
 contStop();show('cont');
 const el=$('#cont');el.onclick=contClick;
 el.innerHTML=`<section class="card"><h2>Musobaqa va Bellaşuv</h2><p class="mut" style="margin:0">Ikkalasi ham bosqiçli bölişi mumkin: 1-bosqiç — oddiy matn yoziş, keyingi bosqiçlar — tashkilotçi tanlagan öyinlar yoki oddiy matn yoziş. Bosqiçlar orasida 30 soniya tanaffus bölib, keyingisi özi boşlanadi. Farqi — kim tuzadi va kim qatnaşadi.</p><p id="ctabs"></p></section>
 <section class="card pm mq"><div class="ph"><span class="pi"><svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg></span><div><h2>Musobaqa</h2><p>Rasmiy tanlov: uni admin tuzadi, tashkilotçi özi qatnaşmaydi. Hamma qatnaşa oladi.</p></div><span class="pc" id="cbm"></span></div><div id="cfm" data-cf></div>
 <div class="jb"><b>Maxfiy musobaqaga kiriş</b><input id="jc" data-raw inputmode="numeric" maxlength="6" placeholder="6 xonali ID"><button class="pri" data-a="jc">Kiriş</button><span class="mut e" id="jce"></span></div>
 <div id="clist"></div></section>
 <section class="card pm bl"><div class="ph"><span class="pi"><svg viewBox="0 0 24 24"><path d="M5 4l9 9M4 5l1-1M19 4l-9 9M20 5l-1-1M12 15l-3 3M12 15l3 3M7 17l-3 3M17 17l3 3"/></svg></span><div><h2>Bellaşuv</h2><p>Döstlar bilan bellaşuv: uni har kim tuzadi, tuzuvçi özi ham öynaydi.</p></div><span class="pc" id="cbb"></span></div><div id="cfb" data-cf></div>
 <div class="jb"><b>Maxfiy bellaşuvga kiriş</b><input id="jb" data-raw inputmode="numeric" maxlength="6" placeholder="6 xonali ID"><button class="pri" data-a="jb">Kiriş</button><span class="mut e" id="jbe"></span></div>
 <div id="blist"></div></section>`;
 [['jc','contest'],['jb','battle']].forEach(([i,k])=>{const f=$('#'+i);f.oninput=()=>{f.value=f.value.replace(/\D/g,'').slice(0,6)};f.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();joinByCode(k)}}});
 if(CQ.list)drawList();else $('#clist').innerHTML=$('#blist').innerHTML='<p class="mut">Yuklanmoqda…</p>';
 listLoop();
}
function listLoop(){
 const t=VT;
 const run=async()=>{
  if(t!==VT)return;
  const v=CQV;let j,err='';
  try{j=await api('contests',{ids:jids()})}catch(e){err=e.message}
  if(t!==VT)return;
  if(j){if(v===CQV){CQ={list:j.list,u:U?U.id:''};cSave();drawList();autoJoin()}}
  else if(!CQ.list)$('#clist').innerHTML=`<p class="mut">${esc(err)}</p>`;
  const act=(CQ.list||[]).some(c=>c.state!='ended');
  LP=setTimeout(run,(v!==CQV?800:act?3000:8000)+Math.random()*300);
 };
 run();
}
// Qatnaşuvçi ro'yxatda tursa va musobaqa boşlansa — özi ochiladi
function autoJoin(){
 if(!U||curV!=='cont'||DV||cfOpen())return;
 const c=(CQ.list||[]).find(c=>c.state=='running'&&plays(c)&&!c.mine&&!MINE[c.id]&&!JOINED[c.id]&&c.startAt-now()>-6000);
 if(c)contOpen(c.id);
}
function contClick(e){
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
 const a=b.dataset.a,id=b.dataset.id;
 if(a=='t1'){CT='up';drawList()}
 else if(a=='t2'){CT='past';drawList()}
 else if(a=='new')newContest('contest');
 else if(a=='newb'){if(!U)login(()=>newContest('battle'));else newContest('battle')}
 else if(a=='jc')joinByCode('contest');
 else if(a=='jb')joinByCode('battle');
 else if(a=='cpy'){try{navigator.clipboard.writeText(b.dataset.v);b.textContent='✔ Nusxalandi'}catch(x){}}
 else if(a=='cfx'){const w=b.closest('[data-cf]');if(w)w.innerHTML='';drawList()}
 else if(a=='open')contOpen(id);
 else if(a=='ap')approveContest(id);
 else if(a=='del')delContest(id);
 else if(a=='end')endContest(id);
 else if(a=='back')contView();
 else if(a=='login')login(()=>contOpen(id));
 else if(a=='join'&&DV){delete JOINED[DV.id];DV.begun=false;if(DV.text)DV.arm();else DV.kick()}
}
async function approveContest(id){
 const c=cFind(id);if(!c||BUSY[id]||!own(c)||c.state!='waiting')return;
 BUSY[id]=1;CQV++;const prev=Object.assign({},c);
 c.state='running';c.startAt=0;c.pending=1;   // darhol: "Tasdiqlanmoqda…" körinadi
 contOpen(id);
 try{const j=await api('approve',{id});c.startAt=j.startAt||now()+CD_MS;delete c.pending;if(DV&&DV.id===id)DV.played=true;ac();snd.fanfare()}
 catch(x){Object.assign(c,prev);delete c.pending;alert(x.message)}
 delete BUSY[id];CQV++;cSave();
 if(DV&&DV.id===id){DV.draw();DV.kick()}
}
async function endContest(id){
 const c=cFind(id)||(DV&&DV.c);if(!c||BUSY[id])return;
 BUSY[id]=1;CQV++;const prev=c.state;c.state='ended';if(DV&&DV.id===id)DV.draw();
 try{await api('endNow',{id})}catch(x){c.state=prev;alert(x.message)}
 delete BUSY[id];CQV++;cSave();if(DV&&DV.id===id){DV.draw();DV.kick()}
}
function delContest(id){
 if(DELC!==id){DELC=id;drawList();clearTimeout(DELT);DELT=setTimeout(()=>{if(DELC===id){DELC='';drawList()}},4000);return}
 DELC='';const L=CQ.list||[],i=L.findIndex(x=>x.id===id);if(i<0)return;
 const it=L.splice(i,1)[0];CQV++;cSave();drawList();
 api('del',{id}).then(()=>{CQV++}).catch(x=>{CQ.list.push(it);CQ.list.sort((a,z)=>a.plan-z.plan);CQV++;cSave();drawList();alert(x.message)});
}
async function joinByCode(kind){
 const inp=$(kind=='battle'?'#jb':'#jc'),msg=$(kind=='battle'?'#jbe':'#jce');if(!inp)return;
 const code=inp.value.replace(/\D/g,'');
 if(code.length<6){msg.textContent='ID 6 xonali son bölişi kerak';return}
 msg.textContent='Kuting…';
 try{
  const j=await api('byCode',{code,kind});
  jadd(j.c.id);
  if(!cFind(j.c.id)){CQ.list=(CQ.list||[]).concat(j.c).sort((a,z)=>a.plan-z.plan);cSave()}
  contOpen(j.c.id);   // boşlanişni kutadigan oyna
 }catch(x){msg.textContent=x.message}
}
function newContest(kind){
 kind=kind=='battle'?'battle':'contest';
 if(kind=='contest'&&!isAdm())return;
 const f=$(kind=='battle'?'#cfb':'#cfm'),g=$(kind=='battle'?'#cfm':'#cfb');
 if(!f)return;
 if(f.querySelector('#nTitle')){f.innerHTML='';drawList();return}   // ikkinçi bosiş — bekor qiliş
 if(g)g.innerHTML='';   // boşqa bölimning formasi yopiladi (maydon id lari çaqişmasin)
 f.dataset.k=kind;
 const d=new Date(Date.now()+36e5);d.setMinutes(0);const bt=kind=='battle';
 f.innerHTML=`<div class="card" style="margin:12px 0"><h3 style="margin-top:0">${bt?'⚔ Yangi bellaşuv':'Yangi musobaqa'}</h3><label for="nTitle"><b>${bt?'Bellaşuv':'Musobaqa'} nomi (majburiy)</b></label><input id="nTitle" data-uz placeholder="${bt?'Bellaşuv':'Musobaqa'} nomi" style="width:100%">
 ${bt?'<p class="mut">Bellaşuv maxfiy bölib, saqlaganingizdan söng unga ID beriladi. ID ni qatnaşuvçilarga yuboring — ular «Maxfiy Bellaşuvga kiriş» joyiga yozadi. Tasdiqlaganingizdan söng siz ham öynaysiz.</p>':`<p><b>Turi:</b> <label style="margin-right:12px"><input type="radio" name="nv" value="public" checked style="display:inline;width:auto;margin:0 4px 0 0">🌐 Ommaviy</label><label><input type="radio" name="nv" value="private" style="display:inline;width:auto;margin:0 4px 0 0">🔒 Maxfiy</label></p><p class="mut" id="nvh">Ommaviy: hamma körib, kirib öynay oladi.</p>`}
 <p>Boşlanişi: <input type="datetime-local" id="np" value="${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:00"></p>
 <p><b>Bosqiçlar soni:</b> <select id="nSt">${[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></p><p class="mut" style="margin-top:0">1-bosqiç — doim oddiy matn yoziş. 2-bosqiç va keyingilarida Öyinlar bölimidagi öyinlardan birini (yoki yana oddiy matn yozişni) tanlab, matn kiritasiz: öyinda matndagi sözlar öynaladigan sözlar örniga ketma-ket keladi. «Söz plitkalari» va «Söz zanjiri» musobaqaga mos kelmagani uçun qöşilmaydi. Bosqiç tugagach 30 soniya tanaffus beriladi va keyingisi özi boşlanadi — tashkilotçi faqat boşida bir marta tasdiqlaydi.</p>
 <h4 style="margin:10px 0 4px">1-bosqiç: oddiy matn yoziş</h4>${picker('n')}<div id="nStg"></div><button class="pri" id="ns">Saqlaş</button> <span class="mut" id="ne"></span></div>`;
 bindPicker('n');drawList();
 // Bosqiçlar: 2..n — har birida öyin tanlaş + matn. Soni özgarsa, mavjud bosqiçlar saqlanib qoladi.
 const stBlock=k=>`<div class="card" data-sk="${k}" style="margin:10px 0"><h4 style="margin:0 0 6px">${k}-bosqiç: öyin</h4><label for="sg${k}"><b>Öyinni tanlang</b></label> <select id="sg${k}" data-sg="${k}">${SGAMES.map(g=>`<option value="${g.id}">${g.ic} ${esc(g.n)}</option>`).join('')}</select><p class="mut" id="sd${k}">${esc(SGAMES[0].d)}</p>${picker('s'+k)}<p class="mut" id="sw${k}">Yaroqli sözlar: 0 — kamida 5 ta kerak</p></div>`;
 const syncSt=()=>{const n=+$('#nSt').value,box=$('#nStg');let have=box.querySelectorAll('[data-sk]').length;
  while(have>n-1){box.lastElementChild.remove();have--}
  while(have<n-1){box.insertAdjacentHTML('beforeend',stBlock(have+2));bindPicker('s'+(have+2));have++}};
 const isTx=k=>{const e=$('#sg'+k);return !!e&&e.value==='text'};
  const wc=k=>{const e=$('#sw'+k);if(!e)return;const t=pickText('s'+k);
   if(isTx(k)){const n=t.length;e.textContent='Matn uzunligi: '+n+' belgi'+(n<20?' — kamida 20 ta kerak':n>3000?' — 3000 tadan oşmasin':' ✓');return}
   const n=stageWords(t).length;e.textContent='Yaroqli sözlar: '+n+(n<5?' — kamida 5 ta kerak':n>100?' — 100 tadan oşmasin':' ✓')};
 const onTx=e=>{const m=/^s(\d+)t$/.exec(e.target.id||'');if(m)wc(+m[1])};
 f.oninput=onTx;f.onkeyup=onTx;f.onmouseup=onTx;
 f.onchange=e=>{const t=e.target;if(t.id=='nSt')syncSt();else if(t.dataset&&t.dataset.sg){const g=SGAMES.find(x=>x.id===t.value),dd=$('#sd'+t.dataset.sg);if(dd&&g)dd.textContent=g.d;wc(+t.dataset.sg)}};
 if(!bt)f.querySelectorAll('input[name=nv]').forEach(r=>r.onchange=()=>{$('#nvh').textContent=r.value=='private'&&r.checked?'Maxfiy: saytda körinmaydi. Saqlaganingizdan söng ID beriladi — faqat ID bilan kirgan qatnaşuvçilar öynay oladi.':'Ommaviy: hamma körib, kirib öynay oladi.'});
 $('#ns').onclick=async()=>{const fl=$('#nf').files[0],b=$('#ns');let file;
  try{const title=clean($('#nTitle').value),text=pickText('n');
   if(!title)throw new Error((bt?'Bellaşuv':'Musobaqa')+' nomini kiriting.');
   if(text.length<20)throw new Error('Matn topilmadi yoki juda qisqa (kamida 20 belgi). PDF/DOCX matnini textarea ichida tekşiring.');
   const stages=[];
   for(let k=2;k<=+$('#nSt').value;k++){
    const tx=pickText('s'+k),gk=$('#sg'+k).value;
    if(gk==='text'){
     if(tx.length<20)throw new Error(k+'-bosqiç: oddiy matn yoziş uçun matn kamida 20 belgidan iborat bölişi kerak (hozir '+tx.length+').');
     if(tx.length>3000)throw new Error(k+'-bosqiç: matn 3000 belgidan oşmasin (hozir '+tx.length+').');
     stages.push({game:'text',text:tx});continue}
    const nw=stageWords(tx).length;
    if(nw<5)throw new Error(k+'-bosqiç: matnda kamida 5 ta yaroqli söz kerak (hozir '+nw+'). Sözlar faqat harflardan iborat bölişi kerak — raqamli va belgili sözlar öyinga olinmaydi.');
    if(nw>100)throw new Error(k+'-bosqiç: matn 100 ta sözdan oşmasin (hozir '+nw+').');
    stages.push({game:$('#sg'+k).value,text:tx})}
   if(!bt&&fl&&/\.(pdf|docx)$/i.test(fl.name)){if(fl.size>4e6)throw new Error('Fayl 4 MB dan oşmasin');
    file={name:fl.name,mime:fl.type||'application/octet-stream',b64:await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(fl)})}}
   const vis=bt?'private':(f.querySelector('input[name=nv]:checked')||{}).value||'public';
   b.disabled=true;$('#ne').textContent='Saqlanmoqda…';
   const j=await api('create',{kind,vis,title,text,plan:new Date($('#np').value).getTime(),dur:0,file,stages});
   if(j.c){CQ.list=(CQ.list||[]).concat(j.c).sort((a,z)=>a.plan-z.plan);if(j.c.code)jadd(j.c.id)}
   else{const r=await api('contests',{ids:jids()});CQ.list=r.list}
   CQV++;cSave();drawList();
   if(j.c&&j.c.code){   // maxfiy: ID körsatiladi
    f.innerHTML=`<div class="card" style="margin:12px 0;text-align:center"><p class="mut" style="margin:0">✅ ${bt?'Bellaşuv':'Maxfiy musobaqa'} saqlandi. ID si:</p><p style="font-size:40px;font-weight:800;letter-spacing:6px;margin:6px 0">${esc(j.c.code)}</p><p class="mut">Şu ID ni qatnaşuvçilarga yuboring. Ular Musobaqa bölimida yuqoridagi «${bt?'Maxfiy Bellaşuvga kiriş':'Maxfiy Musobaqaga kiriş'}» joyiga yozadi.</p><p><button data-a="cpy" data-v="${esc(j.c.code)}">📋 ID ni nusxalaş</button> <button data-a="cfx">Yopiş</button></p></div>`}
   else f.innerHTML='';
   drawList()}
  catch(x){$('#ne').textContent=x.message;b.disabled=false}};
}

function contOpen(id){
 contStop();show('cont');CUR=id;
 const el=$('#cont'),t=VT;el.onclick=contClick;
 el.innerHTML='<section class="card"><p><button data-a="back">« Musobaqalar</button></p><div id="dh"></div><div id="db"></div><h3>Reyting</h3><div id="dr"></div></section>';
 const d=DV={id,t,begun:false,played:false,dn:0,iv:0,goT:0,c:cFind(id)||null,board:null,mine:!!MINE[id],text:'',stages:null,nd:0};
 d.draw=()=>{
  if(VT!==t)return;const c=d.c;
  if(!c){setH('#dh','<h2>Yuklanmoqda…</h2>');return}
  const o=own(c),left=c.startAt?c.startAt-now():0,pre=c.state=='running'&&left>0;
  const bt=c.kind=='battle',pl=plays(c);
  setH('#dh',`<h2>${esc(c.title)}</h2><p class="mut">${bt?'⚔ Bellaşuv · ':c.vis=='private'?'🔒 Maxfiy musobaqa · ':''}${dt(c.plan)}${c.sn>1?' · '+c.sn+' bosqiçli':''}${c.fileName?' · 📎 '+esc(c.fileName):''}${o&&c.code?' · ID: <b>'+esc(c.code)+'</b>':''}${o?' · Siz tashkilotçisiz':''}</p>${c.sn>1?`<p class="mut">Bosqiçlar: ${esc(stageLine(c))}</p>`:''}`);
  let b='';
  if(c.pending)b='<p class="big">⏳ Tasdiqlanmoqda…</p>';
  else if(c.state=='waiting'){
   b=`<p class="big">${kindName(c)} soat <b>${dt(c.plan)}</b> da tashkilotçisi tasdiqlaganidan söng boşlanadi.</p>`;
   b+=o?`<button class="pri" data-a="ap" data-id="${id}">✅ Tasdiqlaş va boşlaş</button><p class="mut">${bt?'Tasdiqlaganingizdan söng siz ham qatnaşuvçilar qatori öynaysiz.':'Siz tashkilotçisiz — musobaqada özingiz qatnaşa olmaysiz, natijalarni şu yerda körasiz.'}</p>`:'<p class="mut">⏳ Boşlanişni kutyapmiz. Sahifada qoling — boşlanganda tovuş eşitiladi va yozişni özi boşlaydi.</p>';
  }else if(c.state=='running'){
   b=pre?'<p class="big">Boşlanişiga: <b id="cd"></b></p>':`<p class="big">${kindName(c)} davom etmoqda…</p>`;
   if(!pl)b+='<p class="mut">Siz tashkilotçisiz — musobaqada özingiz qatnaşa olmaysiz, natijalarni şu yerda kuzatib turing.</p>';
   else if(U&&!d.mine&&!d.begun&&JOINED[id])b+=`<p><button class="pri" data-a="join" data-id="${id}">▶ Qatnaşiş</button></p>`;
   if(canManage(c))b+=`<p><button data-a="end" data-id="${id}">⏹ Tugatiş</button></p>`;
  }else b=`<p class="big">${kindName(c)} tugadi.</p>`;
  if(!U&&c.state!='ended')b+=`<p><button class="pri" data-a="login" data-id="${id}">Qatnaşiş uçun kirish / röyhatdan ötiş</button></p>`;
  if(d.mine)b+='<p class="rs">✔ Natijangiz saqlangan.</p>';
  setH('#db',b);
  const e=$('#cd');if(e&&pre)e.textContent=Math.ceil(left/1000);
  setH('#dr',d.board?boardHtml(d.board,c):'<p class="mut">Yuklanmoqda…</p>');
 };
 const go=()=>{
  if(d.begun||VT!==t||!d.text||!d.c)return;
  d.begun=true;JOINED[id]=1;clearTimeout(POLL);clearTimeout(d.goT);clearInterval(d.iv);
  // Bosqiçlar: 1-bosqiç — oddiy matn, keyingilari — öyin. Sahifa yangilansa, tugatilgan bosqiçlardan keyingisidan davom etadi.
  const L=[{g:null,text:d.text}].concat((d.stages||[]).map(s=>({g:s.g,text:s.text})));
  stageRun(d,L,Math.min(d.nd|0,L.length-1));
 };
 // Qatnaşuvçi: matn kelgan bölsa, aynan boşlanış vaqtida yozişni boşlaydi
 d.arm=()=>{
  const c=d.c;if(!c||!U||!plays(c)||d.mine||d.begun||JOINED[id]||c.state!='running'||!d.text)return;
  const w=c.startAt-now();clearTimeout(d.goT);
  if(w<=30)go();else d.goT=setTimeout(go,w);
 };
 const run=async()=>{
  if(VT!==t)return;
  if(BUSY[id]){POLL=setTimeout(run,700);return}
  const v=CQV;let j;
  try{j=await api('contest',{id})}
  catch(e){if(VT!==t)return;if(!d.c)setH('#dh',`<p>${esc(e.message)}</p>`);POLL=setTimeout(run,5000);return}
  if(VT!==t)return;
  if(v!==CQV||BUSY[id]){POLL=setTimeout(run,500);return}
  const srv=Object.assign({},j.c);delete srv.text;delete srv.stages;
  const it=cFind(id);if(it){Object.assign(it,srv);it.n=j.board.length;it.mine=j.mine;d.c=it}else d.c=srv;
  d.board=j.board;d.mine=!!(j.mine||MINE[id]);d.nd=Math.max(d.nd|0,j.done|0);if(j.c.text)d.text=j.c.text;if(j.c.stages)d.stages=j.c.stages;
  const c=d.c;
  if(c.state=='running'&&c.startAt>now()&&!d.played){d.played=true;ac();snd.fanfare()}
  d.draw();d.arm();
  let nx=3000;
  if(c.state=='ended')nx=12000;
  else if(c.state=='running'){const w=c.startAt-now();nx=(w>0&&U&&plays(c)&&!d.mine&&!d.begun&&!JOINED[id]&&!d.text)?Math.max(400,w-3000+200):4000}
  POLL=setTimeout(run,nx+Math.random()*300);
 };
 d.kick=()=>{clearTimeout(POLL);run()};
 d.iv=setInterval(()=>{
  if(VT!==t){clearInterval(d.iv);return}
  const c=d.c;if(!c)return;d.draw();
  if(c.state=='running'&&c.startAt&&!c.pending){const w=c.startAt-now(),n=Math.ceil(w/1000);
   if(n<=2&&n>0&&d.dn!==n){d.dn=n;snd.ding()}
   if(w<=30)d.arm()}
 },250);
 d.draw();run();
}

/* ---------- Foydalanuvçilar ---------- */
async function usrView(){
 if(!isAdm()){navTo('home');return}
 show('usr');const el=$('#usr');el.innerHTML='<section class="card">Yuklanmoqda…</section>';
 let j;try{j=await api('users')}catch(e){el.innerHTML=`<section class="card">${esc(e.message)}</section>`;return}
 const rl={main:'Asosiy admin',admin:'Admin',user:'Foydalanuvçi'},mn=U.role=='main';
 el.innerHTML=`<section class="card"><h2>Foydalanuvçilar (${j.list.length})</h2><input id="us" placeholder="Qidiriş…" style="width:100%"><table id="ut"></table></section>`;
 const draw=()=>{const q=$('#us').value.toLowerCase();$('#ut').innerHTML='<tr><th>Ism</th><th>Rol</th><th>Röyhat sanasi</th>'+(mn?'<th></th>':'')+'</tr>'+j.list.filter(x=>x.name.toLowerCase().includes(q)).map(x=>`<tr><td>${esc(x.name)}</td><td>${rl[x.role]}</td><td>${dt(x.created)}</td>${mn?`<td>${x.role=='user'?`<button class="sm" data-r="admin" data-i="${x.id}">Admin qilişh</button>`:x.role=='admin'?`<button class="sm" data-r="user" data-i="${x.id}">Adminlikdan çetlatiş</button>`:''}</td>`:''}</tr>`).join('')};
 draw();$('#us').oninput=draw;
 $('#ut').onclick=async e=>{const b=e.target.closest('[data-r]');if(!b)return;b.disabled=true;
  try{await api('setRole',{id:b.dataset.i,role:b.dataset.r});usrView()}catch(x){alert(x.message)}};
}
