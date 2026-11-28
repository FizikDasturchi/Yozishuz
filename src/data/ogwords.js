/* ============================================================
   ogwords.js — "Öyinlar" bölimi uçun mavzuli söz banki.
   Barça sözlar özbek tilida ma'noli, mavzular bö'yiça jamlangan (mavzu — maslahat sifatida körsatiladi).
   Yangi söz qöşiş: kerakli mavzuning qatoriga probel bilan yozing (yangi alifboda: ş ç ö ğ).
   Provides: OGC, OGW, OGCAT, OGK, OGL, ogPick, ogDict, ogCur
   Depends: lessons.js (BANK, BLOCK, pickN), storage.js (P), uzdict.js (UZD)
   ============================================================ */
const OGC=[
{id:'hayvon',t:'Hayvonlar',w:'ayiq böri tulki quyon sigir eşak tuya eçki muşuk maymun jirafa timsoh kiyik yilqi burgut kaptar tovuq xöroz ördak baliq ilon qurbaqa toşbaqa çumoli kapalak asalari delfin şer fil zebra bulbul laylak qarğa çumçuq bedana kaklik arslon yölbars buzoq qöy kuçuk qönğiz tuyaquş qirğiy'},
{id:'meva',t:'Mevalar',w:'olma anor uzum nok behi gilos örik şaftoli olxöri anjir qovun tarvuz limon banan xurmo ananas malina olça yongöq bodom pista mayiz qulupnay apelsin mandarin tut'},
{id:'sabzavot',t:'Sabzavotlar',w:'sabzi piyoz kartoşka pomidor bodring sarimsoq qalampir karam turp lavlagi qovoq baqlajon şolğom nöxat loviya kökat'},
{id:'oila',t:'Oila',w:'ota ona aka uka opa singil buvi bobo amaki toğa xola amma bola qiz farzand kelin kuyov qöşni döst oila nevara jiyan'},
{id:'kasb',t:'Kasblar',w:'öqituvçi şifokor haydovçi quruvçi dehqon oşpaz yozuvçi şoir rassom sportçi uçuvçi injener hamşira sartaroş temirçi duradgor polvon çorvador askar savdogar boğbon baliqçi'},
{id:'tabiat',t:'Tabiat',w:'toğ daryo köl dengiz çöl örmon dala vodiy soy buloq şarşara orol bulut yomğir qor şamol tuman quyoş yulduz osmon kamalak çaqmoq toş qum gul daraxt barg ildiz şox çinor terak arça tol zilzila böron şudring muz olov suv havo tuproq çaşma sahro ğor'},
{id:'vaqt',t:'Fasl va vaqt',w:'bahor yoz kuz qiş hafta yil kun tun tong ertalab peşin soat daqiqa soniya duşanba seşanba çorşanba payşanba juma şanba yakşanba bugun ertaga keça'},
{id:'maktab',t:'Maktab',w:'kitob daftar qalam ruçka maktab sinf dars imtihon baho savol javob doska parta sumka luğat alifbo hisob raqam ustoz talaba öquvçi tanaffus jadval öçirğiç fizika kimyo tarix'},
{id:'uy',t:'Uy-rözğor',w:'eşik deraza devor tom hovli oşxona divan gilam körpa yostiq çiroq oyna kalit qulf stol stul şkaf dasturxon çoynak piyola kosa qoşiq piçoq qozon tandir çoyşab parda zina xona'},
{id:'taom',t:'Taomlar',w:'palov somsa manti lağmon şörva mastava norin dimlama kabob sumalak halim çuçvara tort pişloq qatiq sut qaymoq asal çoy tuxum göşt tuz şakar non şirinlik'},
{id:'rang',t:'Ranglar',w:'qizil sariq yaşil kök qora binafşa puşti jigarrang kulrang zangori oltin kumuş moviy'},
{id:'belgi',t:'Belgi va sifat',w:'katta kiçik uzun qisqa baland past keng yangi eski yaxşi yomon çiroyli issiq sovuq şirin nordon aççiq yengil oğir tez sekin toza kuçli dono mard jasur mehribon aqlli sodiq halol oçiq yopiq quruq'},
{id:'transport',t:'Transport',w:'maşina poyezd samolyot kema avtobus velosiped traktor tramvay metro raketa vertolyot taksi arava'},
{id:'vatan',t:'Vatan',w:'vatan yurt bayroq gerb madhiya navröz bahodir sarbaz tinçlik mehnat ğalaba ozodlik döstlik mustaqil'},
{id:'tana',t:'Tana aʼzolari',w:'boş köz quloq burun oğiz til soç qöl barmoq oyoq yurak qorin yelka tirnoq tiş bilak boyun tirsak tizza'},
{id:'kiyim',t:'Kiyim-keçak',w:'köylak şim şapka etik kavuş paypoq qölqop belboğ doppi çopon römol palto kurtka'}
];
const OGW=[],OGCAT={};
OGC.forEach(c=>c.w.split(' ').forEach(w=>{w=w.replace(/ć/g,'ç');if(w&&!OGCAT[w]){OGCAT[w]=c.t;OGW.push(w)}}));

// Öyinlarda ishlatiladigan harflar (barça örganiladigan harflar)
const OGK='abdefghijklmnopqrstuvxyzçğöşʼ'.split('');
// Qiyinlik: 0 oson, 1 örtaça, 2 qiyin (söz uzunligi va tezlik)
const OGL=()=>{const v=(typeof P!=='undefined'&&P.ogl);return v===0||v===1||v===2?v:1};
const OGLEN=[[3,5],[4,7],[5,9]];
// Öyinlar uçun söz havzasi: izohli lüğatdagi BARÇA sözlar (uzdict.js) + mavzuli sözlar — umumiy tarzda random tanlanadi
const ogAll=(()=>{let A=null;return()=>A||(A=[...ogDict()].filter(w=>/^[a-zçğöşʼ]{3,14}$/.test(w)&&!BLOCK.has(w)))})();
function ogPick(n,o){
 o=o||{};let[a,b]=o.len||OGLEN[OGL()];
 const f=()=>ogAll().filter(w=>w.length>=a&&w.length<=b);
 let p=f();
 while(p.length<n*2&&(a>3||b<10)){a=Math.max(3,a-1);b=Math.min(10,b+1);p=f()}
 return pickN(p,Math.min(n,p.length));
}
// Lüğat (söz bor-yöqligini tekşiriş uçun): öyinlarning özbek sözlari + dars sözlari + butun izohli lüğat (uzdict.js, ~30 ming söz)
const ogDict=(()=>{let D=null;return()=>D||(D=new Set(OGW.concat(BANK.filter(w=>/^[a-zçğöşʼ]{3,14}$/.test(w)),typeof UZD==='string'?UZD.split(' '):[])))})();
// Yordam (hint) uçun faqat tanish, "tözuk" sözlar: öyinlar va dars sözlari
const ogCur=(()=>{let D=null;return()=>D||(D=new Set(OGW.concat(BANK.filter(w=>/^[a-zçğöşʼ]{3,10}$/.test(w)))))})();
