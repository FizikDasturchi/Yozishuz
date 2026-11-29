/* ============================================================
   ogwords.js — "Öyinlar" bölimi uçun mavzuli söz banki.
   Barça sözlar özbek tilida ma'noli, mavzular bö'yiça jamlangan (mavzu — maslahat sifatida körsatiladi).
   Yangi söz qöşiş: kerakli mavzuning qatoriga probel bilan yozing (yangi alifboda: ş ç ö ğ).
   Provides: OGC, OGW, OGCAT, OGK, OGL, ogLen, ogSpd, ogTf, ogPick, ogDict, ogValid, ogCur
   Depends: lessons.js (BANK, BLOCK, pickN), storage.js (P), uzdict.js (UZD)
   ============================================================ */
const OGC=[
{id:'hayvon',t:'Hayvonlar',w:'ayiq böri tulki quyon sigir eşak tuya eçki muşuk maymun jirafa timsoh kiyik yilqi burgut kaptar tovuq xöroz ördak baliq ilon qurbaqa toşbaqa çumoli kapalak asalari şer fil zebra bulbul laylak qarğa çumçuq bedana kaklik arslon yölbars buzoq qöy kuçuk qönğiz tuyaquş qirğiy'},
{id:'meva',t:'Mevalar',w:'olma anor uzum nok behi gilos örik şaftoli olxöri anjir qovun tarvuz limon banan xurmo ananas malina olça yonğoq bodom pista mayiz qulupnay mandarin tut'},
{id:'sabzavot',t:'Sabzavotlar',w:'sabzi piyoz pomidor bodring sarimsoq qalampir karam turp lavlagi qovoq baqlajon şolğom nöxat loviya kökat'},
{id:'oila',t:'Oila',w:'ota ona aka uka opa singil buvi bobo amaki toğa xola amma bola qiz farzand kelin kuyov qöşni döst oila nevara jiyan'},
{id:'kasb',t:'Kasblar',w:'öqituvçi şifokor haydovçi quruvçi dehqon oşpaz yozuvçi şoir rassom uçuvçi hamşira sartaroş temirçi duradgor polvon çorvador askar savdogar boğbon baliqçi'},
{id:'tabiat',t:'Tabiat',w:'toğ daryo köl dengiz çöl örmon dala vodiy soy buloq şarşara orol bulut yomğir qor şamol tuman quyoş yulduz osmon kamalak çaqmoq toş qum gul daraxt barg ildiz şox çinor terak arça tol zilzila böron şudring muz olov suv havo tuproq çaşma sahro ğor'},
{id:'vaqt',t:'Fasl va vaqt',w:'bahor yoz kuz qiş hafta yil kun tun tong ertalab peşin soat daqiqa duşanba seşanba çorşanba payşanba juma şanba yakşanba bugun ertaga keça'},
{id:'maktab',t:'Maktab',w:'kitob daftar qalam maktab sinf dars imtihon baho savol javob parta luğat alifbo hisob raqam ustoz talaba öquvçi tanaffus jadval öçirğiç kimyo tarix'},
{id:'uy',t:'Uy-rözğor',w:'eşik deraza devor tom hovli oşxona divan gilam körpa yostiq çiroq oyna kalit qulf dasturxon çoynak piyola kosa qoşiq piçoq qozon tandir çoyşab parda zina xona'},
{id:'taom',t:'Taomlar',w:'palov somsa manti lağmon şörva mastava norin dimlama kabob sumalak halim çuçvara tort pişloq qatiq sut qaymoq asal çoy tuxum göşt tuz şakar non şirinlik'},
{id:'rang',t:'Ranglar',w:'qizil sariq yaşil kök qora binafşa puşti jigarrang kulrang zangori oltin kumuş moviy'},
{id:'belgi',t:'Belgi va sifat',w:'katta kiçik uzun qisqa baland past keng yangi eski yaxşi yomon çiroyli issiq sovuq şirin nordon aççiq yengil oğir tez sekin toza kuçli dono mard jasur mehribon aqlli sodiq halol oçiq yopiq quruq'},
{id:'transport',t:'Transport',w:'maşina samolyot kema metro raketa taksi arava'},
{id:'vatan',t:'Vatan',w:'vatan yurt bayroq gerb madhiya navröz bahodir sarboz tinçlik mehnat ğalaba ozodlik döstlik mustaqil'},
{id:'tana',t:'Tana aʼzolari',w:'boş köz quloq burun oğiz til soç qöl barmoq oyoq yurak qorin yelka tirnoq tiş bilak böyin tirsak tizza'},
{id:'kiyim',t:'Kiyim-keçak',w:'köylak şim şapka etik kavuş paypoq qölqop belboğ döppi çopon römol'}
];
const OGW=[],OGCAT={};
OGC.forEach(c=>c.w.split(' ').forEach(w=>{w=w.replace(/ć/g,'ç');if(w&&!OGCAT[w]){OGCAT[w]=c.t;OGW.push(w)}}));

// Öyinlarda ishlatiladigan harflar (barça örganiladigan harflar)
const OGK='abdefghijklmnopqrstuvxyzçğöşʼ'.split('');
/* Sozlamalar (Öyinlar bölimidagi gorizontal surgiçlar): P.ogLen — söz uzunligi 1..10, P.ogSp — öyin tezligi 1..10.
   Standart — 5 (örtaça). Eski "Qiyinlik" (oson/örtaça/qiyin) endi tezlik surgiçidan hisoblanadi (OGL: 0/1/2). */
const OGLENS=[[3,4],[3,5],[3,6],[4,6],[4,7],[5,8],[5,9],[6,9],[6,10],[7,10]];
// Musobaqa/Bellaşuv bosqiçida (CL.sw bor va maşq ekrani açiq) hamma uçun bir xil standart (5) — özining surgiç sozlamasi ta'sir qilmaydi
const ogStage=()=>typeof CL!=='undefined'&&!!CL&&!!CL.sw&&typeof $==='function'&&!!$('#pr')&&!$('#pr').hidden;
const ogSet=k=>{if(ogStage())return 5;const v=Math.round(+((typeof P!=='undefined'&&P)||{})[k]);return v>=1&&v<=10?v:5};
const ogLen=()=>OGLENS[ogSet('ogLen')-1];
const ogSpd=()=>.6+.1*(ogSet('ogSp')-1);                       // 0.6× … 1.5× (5 — odatiy tezlik)
const ogTf=()=>Math.min(1.7,Math.max(.7,1/ogSpd()));           // vaqt koeffitsiyenti: sekin öyinda vaqt köp
const OGL=()=>{const v=ogSet('ogSp');return v<=3?0:v<=7?1:2};   // sanaladigan öyinlar (soni, jonlar) uçun 3 daraja
const ogLenTxt=()=>{const[a,b]=ogLen();return a+'–'+b+' harf'};
const ogSpdTxt=()=>['Juda sekin','Sekin','Sekin','Örtaça','Örtaça','Örtaça','Tez','Tez','Juda tez','Juda tez'][ogSet('ogSp')-1];
// Öyinlar uçun söz havzasi: faqat TANİŞ, kündalik sözlar (uzdict.js dagi UZC + mavzuli sözlar) — "ğalati" sözlar çiqmaydi
const ogCur=(()=>{let D=null;return()=>D||(D=new Set(OGW.concat(typeof UZC==='string'?UZC.split(' '):[]).filter(w=>/^[a-zçğöşʼ]{3,14}$/.test(w))))})();
const ogAll=(()=>{let A=null;return()=>A||(A=[...ogCur()].filter(w=>!BLOCK.has(w)))})();
function ogPick(n,o){
 // Musobaqa bosqiçi: öyin sözlari — tashkilotçi kiritgan matndagi sözlar, ketma-ket (n e'tiborga olinmaydi, matndagi barça sözlar öynaladi)
 if(typeof CL!=='undefined'&&CL&&CL.sw&&!(o&&o.len))return CL.sw.slice();
 o=o||{};let[a,b]=o.len||ogLen();
 const f=()=>ogAll().filter(w=>w.length>=a&&w.length<=b);
 let p=f();
 while(p.length<n*2&&(a>3||b<10)){a=Math.max(3,a-1);b=Math.min(10,b+1);p=f()}
 return pickN(p,Math.min(n,p.length));
}
// Lüğat (söz bor-yöqligini tekşiriş uçun): tanish sözlar + dars sözlari + butun izohli lüğat (uzdict.js, ~26 ming söz)
const ogDict=(()=>{let D=null;return()=>D||(D=new Set(OGW.concat(BANK.filter(w=>/^[a-zçğöşʼ]{3,14}$/.test(w)),typeof UZD==='string'?UZD.split(' '):[],typeof UZC==='string'?UZC.split(' '):[])))})();
// Qö'şimçali şakllarni ham qabul qilamiz (maktab → maktabda, kitoblar, uyimiz ...): lüğatdagi söz + 1–2 ta oddiy qö'şimça
const OGSUF=['lar','larda','lardan','larga','larni','ning','dan','ga','ka','qa','da','ni','im','ing','imiz','ingiz','i','si','ni','li','siz','lik','çi','ça','dek','day','çilik','lari','larning'];
function ogValid(w){
 const D=ogDict();if(D.has(w))return true;
 const rec=(x,d)=>{for(const s of OGSUF){if(x.length>s.length+2&&x.endsWith(s)){const r=x.slice(0,-s.length);if(D.has(r)||(d<1&&rec(r,d+1)))return true}}return false};
 return rec(w,0);
}
