/* yozish.uz — backend (Google Apps Script). Ma'lumotlar: Drive papkasidagi jadval (Sheets) + fayllar.
   Ishga tushirish: 1) setup() ni bir marta yurgizing  2) Deploy > New deployment > Web app (Execute as: Me, Access: Anyone)
   3) URL ni src/core/config.js dagi API_URL ga qöying. */
const FOLDER_ID = '';            // bösh qoldirsangiz — "YozishUz" papkasi özi yaratiladi. Özingizning papkangiz bölsa ID sini yozing.
const MAIN = ['shamsiddinovmuhammadsodiq','muhammadsodiqshamsiddinov','rajabovdilshodbek','dilshodbekrajabov'];
const CD = 8000;                 // admin tasdiqlaganidan keyin boşlanişgaça sanoq (ms)
const H = {Users:['id','ism','fam','key','salt','hash','role','created'],
  Contests:['id','title','text','fileId','fileName','plan','dur','status','startAt','endAt','by','created','kind','vis','code','stages'],
  Results:['cid','uid','name','wpm','acc','err','chars','sec','score','at','stage']};
const SCHEMA_V='3';
// Bosqiçli musobaqa: 2-bosqiç va keyingilarida tanlanadigan turlar: oddiy matn yoziş yoki öyin (plitkalar va zanjir qöşilmaydi)
const GAME_IDS=['text','robot','race','rocket','rain','castle','gaps','anagram'];   // 'text' — oddiy matn yoziş; «Söz plitkalari» (wtiles) va «Söz zanjiri» (chain) musobaqaga mos kelmaydi
const MAX_STAGES=8, MAX_GAME_WORDS=100, MIN_GAME_WORDS=5;
const PR = PropertiesService.getScriptProperties();

/* ---- HIMOYA: so'rovlar toshib ketishidan (flood) va parol topishdan ----
   Apps Script so'rov kelgan IP manzilni KO'RSATMAYDI, shuning uçun "bitta IP dan 3 soniyada 20 ta" qoidasini bu yerda qurib bölmaydi. Ö'rniga:
   (1) har bir hisob (token egasi) 3 soniyada 20 tadan köp so'rov yubora olmaydi (oddiy foydalanuvçi minutiga ~15-20 ta yuboradi),
   (2) kiriş/röyhatdan ötiş va tokensiz öqish so'rovlari hamma uçun umumiy çegarada, (3) yaroqsiz so'rovlar jadvalga tegmasdan, qulfsiz rad etiladi,
   (4) parol topişga urinish: bir hisobga 10 marta xato — 10 daqiqa kutiladi. Kirgan foydalanuvçilar hujum paytida ham işlayveradi. */
const BUSY = 'Server band. Birozdan söng qayta urining';
const ACTIONS = ['register','login','me','changePass','contests','byCode','contest','users','setRole','deleteUser','create','approve','endNow','del','submit'];
const WRITES = ['register','changePass','setRole','deleteUser','create','approve','endNow','del','submit'];
const MAX_BODY = 100000, MAX_BODY_FILE = 7.6 * 1048576;   // oddiy so'rov 100 KB gaça; fayl biriktirilgan "create" 7.6 MB gaça
const FILE_START = /^\{"a":"create"/;
function hit(key, limit, secs){   // true = çegaradan oşdi. Keşda taxminiy hisob: juda arzon (millisekundlar)
  const c = CacheService.getScriptCache(), b = key + ':' + Math.floor(Date.now() / (secs * 1000)), n = (+c.get(b) || 0) + 1;
  c.put(b, String(n), secs * 2 + 1); return n > limit;
}

function setup(){
  if(PR.getProperty('SS')) return 'Allaqaçon tayyor';
  const f = FOLDER_ID ? DriveApp.getFolderById(FOLDER_ID) : DriveApp.createFolder('YozishUz');
  const ss = SpreadsheetApp.create('YozishUz-DB'); DriveApp.getFileById(ss.getId()).moveTo(f);
  Object.keys(H).forEach((n,i)=>{const s=i?ss.insertSheet(n):ss.getSheets()[0].setName(n); s.appendRow(H[n]);});
  const files = f.createFolder('fayllar');
  PR.setProperties({SS:ss.getId(), FILES:files.getId(), SECRET:Utilities.getUuid()+Utilities.getUuid(), SCHEMA:SCHEMA_V});
  return 'Tayyor';
}
// Eski jadvalga yangi ustunlar qöşiladi: kind, vis, code (2-versiya), stages va Results.stage (3-versiya).
// Avtomatik bir marta işlaydi; qö'lda ham yurgizsa bölada. Eski natijalarda stage bösh — 1-bosqiç deb hisoblanadi.
function migrate(){
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    const v=PR.getProperty('SCHEMA');
    if(v===SCHEMA_V)return 'Allaqaçon yangilangan';
    ['Contests','Results'].forEach(n=>{
      const s=sheet(n),hd=s.getRange(1,1,1,Math.max(1,s.getLastColumn())).getValues()[0];
      H[n].forEach((k,i)=>{if(hd.indexOf(k)<0)s.getRange(1,i+1).setValue(k);});
    });
    if(v!=='2'){   // 1-versiyadan: kind/vis boşliqlari to'ldiriladi
      const s=sheet('Contests'),n=s.getLastRow()-1,ik=H.Contests.indexOf('kind')+1;
      if(n>0){const cur=s.getRange(2,ik,n,2).getValues();s.getRange(2,ik,n,2).setValues(cur.map(r=>[r[0]||'contest',r[1]||'public']));}
    }
    invalidate('Contests');invalidate('Results');PR.setProperty('SCHEMA',SCHEMA_V);return 'Yangilandi';
  }finally{lock.releaseLock();}
}
// Takrorlanmas 6 xonali ID (musobaqa va bellaşuv uçun umumiy)
function genCode(){
  const used={};all('Contests').forEach(c=>{if(c.code!=='')used[String(c.code)]=1;});
  for(let i=0;i<300;i++){const n=String(100000+Math.floor(Math.random()*900000));if(!used[n])return n;}
  throw new Error('ID yaratib bölmadi, qayta urinib köring');
}
function latinize(s){
  const map={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'s','ч':'ç','ш':'ş','щ':'ş','ъ':'','ь':'','ы':'i','э':'e','ю':'yu','я':'ya','ў':'ö','ғ':'ğ','қ':'q','ҳ':'h'};
  return String(s||'').replace(/[А-ЯЁЎҒҚҲЦЧШЩЪЬЫЭЮЯа-яёўғқҳцчшщъьыэюя]/g,c=>{let v=map[c.toLowerCase()];if(v===undefined)return c;return c===c.toUpperCase()?v.toUpperCase():v;})
    .replace(/[oO]\s*['ʻʼ’‘`´]/g,c=>c[0]=='O'?'Ö':'ö').replace(/[gG]\s*['ʻʼ’‘`´]/g,c=>c[0]=='G'?'Ğ':'ğ')
    .replace(/sh/gi,m=>m==='SH'?'Ş':m==='Sh'?'Ş':'ş').replace(/ch/gi,m=>m==='CH'?'Ç':m==='Ch'?'Ç':'ç');
}
function norm(s){return latinize(s).toLowerCase().replace(/[ş]/g,'sh').replace(/[ç]/g,'ch').replace(/[ö]/g,'o').replace(/[ğ]/g,'g').replace(/[ʻʼ’‘`´]/g,'').replace(/[^a-z]/g,'');}
let SSO=null,SHT={};
function ss(){return SSO||(SSO=SpreadsheetApp.openById(PR.getProperty('SS')));}
function sheet(n){return SHT[n]||(SHT[n]=ss().getSheetByName(n));}
let READ_CACHE={};
function all(n){if(READ_CACHE[n])return READ_CACHE[n];const v=sheet(n).getDataRange().getValues(),h=v.shift();return READ_CACHE[n]=v.map((r,i)=>{const o={_r:i+2};h.forEach((k,j)=>o[k]=r[j]);return o;});}
function invalidate(n){delete READ_CACHE[n];}
function put(n,o){sheet(n).appendRow(H[n].map(k=>o[k]===undefined?'':o[k]));invalidate(n);}
function setCell(n,r,k,v){sheet(n).getRange(r,H[n].indexOf(k)+1).setValue(v);invalidate(n);}
function hash(p,salt){let d=salt+p;for(let i=0;i<100;i++)d=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,d+salt));return d;}
function sign(s){return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s,PR.getProperty('SECRET')));}
function mkToken(uid){const b=uid+'.'+(Date.now()+30*864e5);return b+'.'+sign(b);}
function auth(t){
  const p=String(t||'').split('.'); if(p.length!=3||sign(p[0]+'.'+p[1])!==p[2]||+p[1]<Date.now()) return null;
  const cc=CacheService.getScriptCache(),k='U'+p[0],hit=cc.get(k);
  if(hit){try{return JSON.parse(hit);}catch(e){}}
  const u=all('Users').find(x=>x.id==p[0]); if(!u) return null;
  const lite={id:u.id,ism:u.ism,fam:u.fam,role:u.role};
  cc.put(k,JSON.stringify(lite),600); return lite;
}
function dropU(id){try{CacheService.getScriptCache().remove('U'+id);}catch(e){}}
const isAdm=u=>u&&(u.role=='admin'||u.role=='main');
const pub=u=>({id:u.id,name:u.fam+' '+u.ism,role:u.role});
function st(c,now){
  if(c.status=='running'&&c.endAt&&now>=+c.endAt){setCell('Contests',c._r,'status','ended');c.status='ended';}
  return c.status;
}
const isOwn=(c,u)=>!!(u&&String(u.id)===String(c.by));
// Bosqiçlar: 1-bosqiç — c.text (oddiy matn); 2-bosqiçdan boşlab c.stages (JSON): [{g:'öyin id', text:'...'}]
function stagesOf(c){try{const a=JSON.parse(c.stages||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
// Öyinda ishlatiladigan sözlar (client dagi stageWords bilan bir xil qoida): kichik harf, tutuq ʼ, faqat [a-zçğöşʼ] harflaridan iborat sözlar
function gwords(t){
  return String(t||'').toLowerCase().split(/\s+/).map(w=>w.replace(/[’'`´‘ʻ]/g,'ʼ').replace(/^[^a-zçğöşʼ]+|[^a-zçğöşʼ]+$/g,''))
    .filter(w=>/^[a-zçğöşʼ]{2,20}$/.test(w)&&w[0]!=='ʼ'&&w[w.length-1]!=='ʼ');
}
const stageNo=r=>Math.max(1,Math.floor(+r.stage)||1);
function lite(c,u,now,rs){
  const SG=stagesOf(c);
  return {id:c.id,title:c.title,by:c.by,owner:isOwn(c,u),kind:c.kind=='battle'?'battle':'contest',vis:c.vis=='private'?'private':'public',code:isOwn(c,u)?String(c.code||''):'',plan:+c.plan,dur:+c.dur,state:st(c,now),startAt:+c.startAt,endAt:+c.endAt,file:!!c.fileName,
    n:new Set(rs.filter(r=>r.cid==c.id).map(r=>r.uid)).size,
    sn:1+SG.length,sg:SG.map(s=>s.g),
    mine:!!(u&&new Set(rs.filter(r=>r.cid==c.id&&r.uid==u.id).map(stageNo)).size>=1+SG.length)};   // mine — barça bosqiçlar tugatilgan
}
function doPost(e){
  let out,body;READ_CACHE={};
  const json=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const raw=(e&&e.postData&&e.postData.contents)||'';
  // 1) juda katta yoki bö'sh so'rov — o'qilmasdan rad (fayl faqat "create" da bölişi mumkin)
  if(!raw||raw.length>MAX_BODY_FILE||(raw.length>MAX_BODY&&!FILE_START.test(raw.slice(0,20))))return json({ok:false,e:'Notöğri so\'rov'});
  try{body=JSON.parse(raw);}catch(err){return json({ok:false,e:'JSON xato'});}
  const A=body&&body.a;
  if(ACTIONS.indexOf(A)<0)return json({ok:false,e:'Nomaʼlum amal'});
  const useLock=WRITES.includes(A),lock=LockService.getScriptLock();
  try{
    // 2) kim ekani va çegaralar — QULFDAN OLDIN (yaroqsiz so'rov qulfni band qilib, boşqalarni kutdirmasin)
    const u=auth(body.t);
    if(u){if(hit('u'+u.id,20,3))throw new Error(BUSY);}                                  // bitta hisob: 3 soniyada 20 tagaça
    else if(A!='me'&&A!='login'&&A!='register'&&hit('ar',100,3))throw new Error(BUSY);    // tokensiz öqish so'rovlari: hamma uçun umumiy
    if(A=='login'&&hit('la',60,3))throw new Error(BUSY);                                   // kiriş: hamma uçun umumiy
    if(A=='register'&&(hit('la',60,3)||hit('rg',150,600)))throw new Error('Hozir röyhatdan ötiş juda köp. Birozdan söng qayta urining');
    if(WRITES.includes(A)&&A!='register'&&!u)throw new Error('Avval hisobga kiring');       // tokensiz yozuv — qulfsiz rad
    if(PR.getProperty('SCHEMA')!==SCHEMA_V)migrate();
    if(useLock)lock.waitLock(12000);
    out=route(body,u);
  }catch(err){out={ok:false,e:String(err.message||err)};}
  finally{if(useLock&&lock.hasLock())lock.releaseLock();}
  return json(out);
}
function doGet(){return ContentService.createTextOutput('yozish.uz API ishlayapti');}

function route(b,u){
  const now=Date.now(), A=b.a;
  const need=(c,m)=>{if(!c)throw new Error(m||'Ruxsat yöq');};
  if(A=='register'||A=='login'){const L=x=>String(x==null?'':x).length;need(L(b.ism)<=60&&L(b.fam)<=60&&L(b.p)<=200,'Ism-familiya yoki parol notöğri');}
  if(A=='register'){
    const ism=latinize(String(b.ism||'').trim()),fam=latinize(String(b.fam||'').trim()),p=String(b.p||'');
    need(ism&&fam,'Ism va familiyani yozing'); need(p.length>=6,'Parol kamida 6 belgi bölsin');
    const key=norm(ism)+'|'+norm(fam); need(norm(ism)&&norm(fam),'Ism-familiya notöğri');
    need(!all('Users').some(x=>x.key==key),'Bu ism-familiya allaqaçon röyhatdan ötgan');
    const salt=Utilities.getUuid(),main=MAIN.includes(norm(ism)+norm(fam))||MAIN.includes(norm(fam)+norm(ism));
    const n={id:Utilities.getUuid(),ism,fam,key,salt,hash:hash(p,salt),role:main?'main':'user',created:now};
    put('Users',n); return {ok:true,t:mkToken(n.id),u:pub(n)};
  }
  if(A=='login'){
    const key=norm(b.ism)+'|'+norm(b.fam),x=all('Users').find(r=>r.key==key),cc=CacheService.getScriptCache(),fk='LF'+key,nf=+(cc.get(fk)||0);
    need(nf<10,'Köp urinish. 10 daqiqadan söng qayta urining');   // parol topişga urinişdan himoya
    if(!x||x.hash!==hash(String(b.p||''),x.salt)){if(x)cc.put(fk,String(nf+1),600);throw new Error('Ism-familiya yoki parol xato');}
    if(nf)cc.remove(fk);
    return {ok:true,t:mkToken(x.id),u:pub(x)};
  }
  if(A=='me') return {ok:true,u:u?pub(u):null,now};
  if(A=='changePass'){
    need(u,'Avval hisobga kiring'); const old=String(b.old||''),np=String(b.p||''),fu=all('Users').find(x=>x.id==u.id); need(fu);
    need(old&&fu.hash===hash(old,fu.salt),'Eski parol notöğri'); need(np.length>=6,'Yangi parol kamida 6 belgi bölsin');
    const salt=Utilities.getUuid(); setCell('Users',fu._r,'salt',salt); setCell('Users',fu._r,'hash',hash(np,salt)); return {ok:true};
  }
  if(A=='contests'){
    const rs=all('Results'),ids=Array.isArray(b.ids)?b.ids.slice(0,40).map(String):[];
    // Maxfiy musobaqa/bellaşuv: faqat tashkilotçiga va ID bilan kirgan qatnaşuvçilarga körinadi
    const vis=c=>c.vis!='private'||isOwn(c,u)||ids.includes(String(c.id));
    return {ok:true,now,list:all('Contests').filter(vis).map(c=>lite(c,u,now,rs)).sort((a,z)=>a.plan-z.plan)};
  }
  if(A=='byCode'){
    const cc=CacheService.getScriptCache(),rk='BC'+(u?u.id:'anon'),tries=+(cc.get(rk)||0);
    need(tries<30,'Juda köp urinish. Bir daqiqadan söng qayta urinib köring');cc.put(rk,String(tries+1),60);
    const code=String(b.code||'').replace(/\D/g,''),kind=b.kind=='battle'?'battle':'contest';
    need(code.length>=6,'ID 6 xonali son bölişi kerak');
    const c=all('Contests').find(x=>x.vis=='private'&&String(x.code)===code);
    need(c,'Bunday ID topilmadi');
    need(c.kind==kind,c.kind=='battle'?'Bu bellaşuv ID si. «Maxfiy Bellaşuvga kiriş» joyiga yozing':'Bu musobaqa ID si. «Maxfiy Musobaqaga kiriş» joyiga yozing');
    return {ok:true,c:lite(c,u,now,all('Results'))};
  }
  if(A=='contest'){
    const c=all('Contests').find(x=>x.id==b.id); need(c,'Musobaqa topilmadi');
    const s=st(c,now),allR=all('Results'),rs=allR.filter(r=>r.cid==c.id),SG=stagesOf(c),sn=1+SG.length;
    const show=!!(u&&(!isOwn(c,u)||c.kind=='battle')&&s=='running'&&now>=+c.startAt-3000);   // bellaşuvda tashkilotçi ham öynaydi
    // Reyting: har bir qatnaşuvçi bir qator; ball — barça bosqiçlar yig'indisi (sc — bosqiçlar bö'yiça ballar, bajarilmagani null)
    const by={};
    rs.forEach(r=>{const o=by[r.uid]=by[r.uid]||{name:r.name,sc:Array(sn).fill(null),w:[],a:[]};
      o.sc[Math.min(sn,stageNo(r))-1]=+r.score;o.w.push(+r.wpm);o.a.push(+r.acc);});
    const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
    const board=Object.keys(by).map(k=>{const o=by[k];return {name:o.name,wpm:avg(o.w),acc:avg(o.a),score:o.sc.reduce((x,y)=>x+(y||0),0),sc:o.sc,d:o.w.length};})
      .sort((a,z)=>z.score-a.score||z.d-a.d);
    const my=u?rs.filter(r=>r.uid==u.id).map(stageNo):[];
    return {ok:true,now,c:{id:c.id,title:c.title,by:c.by,owner:isOwn(c,u),kind:c.kind=='battle'?'battle':'contest',vis:c.vis=='private'?'private':'public',code:isOwn(c,u)?String(c.code||''):'',plan:+c.plan,dur:+c.dur,state:s,startAt:+c.startAt,endAt:+c.endAt,fileName:c.fileName,
      sn,sg:SG.map(x=>x.g),
      text:show?c.text:undefined,stages:show?SG:undefined},
      board,mine:!!(u&&new Set(my).size>=sn),done:u?new Set(my).size:0};   // done — qaysi bosqiçlar tugatilgan (soni)
  }
  if(A=='users'){
    need(isAdm(u));
    return {ok:true,list:all('Users').map(x=>({id:x.id,name:x.fam+' '+x.ism,role:x.role,created:+x.created}))};
  }
  if(A=='setRole'){
    need(u&&u.role=='main','Faqat asosiy adminlar'); need(b.role=='admin'||b.role=='user');
    const x=all('Users').find(r=>r.id==b.id); need(x&&x.role!='main','Asosiy adminning rolini özgartirib bölmaydi');
    setCell('Users',x._r,'role',b.role); dropU(x.id); return {ok:true};
  }
  if(A=='deleteUser'){
    need(u&&u.role=='main','Faqat asosiy adminlar');
    const x=all('Users').find(r=>r.id==b.id); need(x&&x.role!='main','Asosiy adminni öçirib bölmaydi');
    const rs=all('Results').filter(r=>r.uid==x.id).map(r=>r._r).reverse(); rs.forEach(r=>sheet('Results').deleteRow(r));invalidate('Results');
    sheet('Users').deleteRow(x._r);invalidate('Users'); dropU(x.id); return {ok:true};
  }
  if(A=='create'){
    const kind=b.kind=='battle'?'battle':'contest';
    need(!u||!hit('cr'+u.id,6,60),BUSY);   // bir daqiqada 6 tadan köp musobaqa/bellaşuv yaratib bölmaydi
    if(kind=='battle')need(u,'Bellaşuv qöşiş uçun avval hisobga kiring'); else need(isAdm(u),'Musobaqa qöşişni faqat adminlar qila oladi');
    if(kind=='battle')need(all('Contests').filter(x=>x.kind=='battle'&&String(x.by)===String(u.id)&&x.status!='ended').length<10,'Tugamagan bellaşuvlaringiz köp. Avvalgilarini tugating yoki öçiring');
    const vis=kind=='battle'?'private':(b.vis=='private'?'private':'public');   // bellaşuv doim maxfiy (ID bilan)
    const title=latinize(String(b.title||'').trim()),text=latinize(String(b.text||'').trim());
    need(title&&text.length>=20,'Nom va matn (kamida 20 belgi) kerak'); need(text.length<=10000,'Matn 10 000 belgidan oşmasin');
    let fileId='',fileName='';
    if(b.file&&kind=='contest'){need(b.file.b64.length<7e6,'Fayl 5 MB dan oşmasin');
      const f=DriveApp.getFolderById(PR.getProperty('FILES')).createFile(Utilities.newBlob(Utilities.base64Decode(b.file.b64),b.file.mime,b.file.name));
      fileId=f.getId();fileName=b.file.name;}
    // Bosqiçlar: 1-bosqiç — yuqoridagi oddiy matn; 2-bosqiçdan boşlab — tanlangan öyin + matn (sözlari öyinda ketma-ket keladi)
    const sin=Array.isArray(b.stages)?b.stages:[];
    need(sin.length<=MAX_STAGES-1,'Bosqiçlar soni '+MAX_STAGES+' tadan oşmasin');
    const SG=sin.map((x,i)=>{
      const no=(i+2)+'-bosqiç: ',g=String(x&&x.game||''),tx=latinize(String(x&&x.text||'').trim());
      need(GAME_IDS.indexOf(g)>=0,no+'öyin tanlanmagan');
      need(tx.length<=3000,no+'matn 3000 belgidan oşmasin');
      if(g=='text'){need(tx.length>=20,no+'oddiy matn yoziş uçun matn kamida 20 belgi bölişi kerak');return {g,text:tx};}
      const nw=gwords(tx).length;
      need(nw>=MIN_GAME_WORDS,no+'matnda kamida '+MIN_GAME_WORDS+' ta yaroqli söz kerak (hozir '+nw+')');
      need(nw<=MAX_GAME_WORDS,no+'matn '+MAX_GAME_WORDS+' ta sözdan oşmasin (hozir '+nw+')');
      return {g,text:tx};
    });
    const nc={id:Utilities.getUuid(),title,text,fileId,fileName,plan:+b.plan,dur:0,status:'waiting',startAt:0,endAt:0,by:u.id,created:now,kind,vis,code:vis=='private'?genCode():'',stages:SG.length?JSON.stringify(SG):''};
    put('Contests',nc);
    return {ok:true,c:lite(nc,u,now,[])};
  }
  if(A=='approve'||A=='endNow'||A=='del'){
    need(u,'Ruxsat yöq'); const c=all('Contests').find(x=>x.id==b.id); need(c,'Topilmadi');
    need(isAdm(u)||(c.kind=='battle'&&isOwn(c,u)),'Ruxsat yöq');   // bellaşuvni oddiy foydalanuvçi (tashkilotçi) özi boşqaradi
    const s=st(c,now);
    const cols=H.Contests.indexOf('status')+1;   // status, startAt, endAt — yonma-yon ustunlar: bitta yozuv bilan özgartiriladi
    if(A=='approve'){
      need(String(u.id)===String(c.by),'Faqat musobaqa tashkilotchisi tasdiqlashi mumkin'); need(s=='waiting','Allaqaçon boşlangan');
      const sa=now+CD; sheet('Contests').getRange(c._r,cols,1,3).setValues([['running',sa,0]]); invalidate('Contests');
      return {ok:true,startAt:sa};
    }
    need(String(u.id)===String(c.by)||u.role=='main','Faqat tashkilotçi yoki asosiy admin');
    if(A=='endNow'){need(s=='running'); sheet('Contests').getRange(c._r,cols,1,3).setValues([['ended',+c.startAt,now]]); invalidate('Contests');}
    if(A=='del'){
      if(c.fileId){try{DriveApp.getFileById(c.fileId).setTrashed(true);}catch(e){}}
      const rs=all('Results').filter(r=>r.cid==c.id).map(r=>r._r).reverse(); rs.forEach(r=>sheet('Results').deleteRow(r));invalidate('Results');
      sheet('Contests').deleteRow(c._r);invalidate('Contests');
    }
    return {ok:true};
  }
  if(A=='submit'){
    need(u,'Avval röyhatdan öting'); const c=all('Contests').find(x=>x.id==b.id); need(c,'Topilmadi'); need(c.kind=='battle'||u.id!=c.by,'Musobaqa tashkilotchisi ushbu musobaqada qatnasha olmaydi'); st(c,now);
    need(c.status=='running'&&now>=+c.startAt,'Musobaqa vaqti öçgan');
    const SG=stagesOf(c),sn=1+SG.length,k=Math.floor(+b.stage||1);
    need(k>=1&&k<=sn,'Bosqiç notöğri');
    const mine=all('Results').filter(r=>r.cid==c.id&&r.uid==u.id),has=i=>mine.some(r=>stageNo(r)===i);
    need(!has(k),'Natija allaqaçon saqlangan');
    need(k==1||has(k-1),'Avval oldingi bosqiçni tugating');
    const txt=k==1?String(c.text):String(SG[k-2].text||''),game=k>1&&SG[k-2].g!='text';   // oddiy matn bosqiçi — 1-bosqiçdagidek hisoblanadi
    const n=Math.max(0,Math.min(+b.n||0,txt.length)),acc=Math.max(0,Math.min(100,+b.acc||0));
    const spent=mine.reduce((x,r)=>x+(+r.sec||0),0);   // oldingi bosqiçlarga ketgan vaqt: jami vaqt boşlanişdan ötgan vaqtdan oşmaydi
    const sec=Math.max(0,Math.min(+b.sec||0,(now-+c.startAt)/1000+2+k-spent));
    // Öyin bosqiçida yutqazgan qatnaşuvçining balli bajargan ulüşiga (pr: 0..1) köpaytiriladi; yutgan bölsa — to'liq
    const pr=game&&b.lost?Math.max(0,Math.min(1,+b.pr||0)):1;
    const wpm=(b.tu&&!game)?Math.round(n/5/(Math.max(1,sec)/60)):(sec>=1?Math.round(Math.max(0,n-1)/5/(sec/60)):0);
    need(wpm<=250,'Natija shubhali');
    const score=Math.round(wpm*acc*pr);
    put('Results',{cid:c.id,uid:u.id,name:u.fam+' '+u.ism,wpm,acc,err:+b.err||0,chars:n,sec:Math.round(sec),score,at:now,stage:k});
    return {ok:true,wpm,acc,score,pr,stage:k,sn,total:mine.reduce((x,r)=>x+(+r.score||0),0)+score};
  }
  throw new Error('Nomaʼlum amal');
}
