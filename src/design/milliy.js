/* milliy.js — milliy naqşli dizayn qatlami (design.js dan KEYIN yuklanadi).
   Naqşlar: assets/milliy/t-*.webp (haqiqiy plitka/gilam suratlari, ko'zguli takrorlanuvçi), g-*.webp (galereya).
   Arabça yozuvli suratlar ataylab işlatilmagan. */
(function () {
const A='assets/milliy/', T=n=>`url(${A}t-${n}.webp)`;
const css=`
:root{--ink:#1c2540;--mut:#6a6454;--sky:#1f4aa8;--skyd:#143378;--sun:#d9a83a;--sund:#9c7216;--bd:#dccfaa;--ok:#2d8a5b;--err:#b4342d;--cur:#f3e2b0;--card:#fffaf0;
 --lapis:#1f4aa8;--lapisd:#143378;--feruza:#1b9aa0;--oltin:#d9a83a;--xina:#a8322d;--ganch:#f7f0e0;--ganchd:#ecdfc0;
 --serif:"Marcellus","Cormorant Garamond",Georgia,serif;--sans:"Source Sans 3","Segoe UI",system-ui,sans-serif;--pat:${T('lapis')}}
html{background:var(--ganch)}
body{font-family:var(--sans);background:linear-gradient(rgba(247,240,224,.72),rgba(247,240,224,.72)),${T('rang')} 0 0/260px;position:relative}
h2,h3,.logo,summary,.uh,.tg h3,.ph h2,#mh h1{font-family:var(--serif);font-weight:400}
h2{font-size:26px}
main{position:relative;z-index:1;padding-top:30px}

/* Yon naqş ustunlari (keng ekranda): haqiqiy plitka */
#sl,#sr{display:none;position:fixed;top:0;bottom:0;width:calc((100vw - 1040px)/2);z-index:0;pointer-events:none;background:linear-gradient(rgba(247,240,224,.38),rgba(247,240,224,.38)),${T('lapis')} 0 0/210px}
#sl{left:0;border-right:10px double var(--oltin)}#sr{right:0;border-left:10px double var(--oltin);background:linear-gradient(rgba(247,240,224,.45),rgba(247,240,224,.45)),${T('feruza')} 0 0/200px}
@media(min-width:1240px){#sl,#sr{display:block}}

/* Yuqori panel: yengil ganç, tepada va pastda naqş tasmasi */
#hd{position:relative;background:linear-gradient(#fcf7e9,#f4e9cc);color:var(--ink);box-shadow:none;border:0;padding-top:20px;z-index:3}
#hd::before{content:"";position:absolute;left:0;right:0;top:0;height:20px;background:${T('lapis')} 0 30%/110px;border-bottom:3px solid var(--oltin)}
#hd::after{content:"";position:absolute;left:0;right:0;bottom:-14px;height:11px;background:${T('feruza')} 0 40%/100px;border-top:3px solid var(--oltin)}
#hd .in{padding-top:10px;padding-bottom:14px}
.logo{font-size:36px;color:var(--lapisd)}.logo span{color:#b07f10}
#hd small{color:var(--mut)}
#nav button{border-radius:4px;background:#fffdf6;border:1.5px solid #c9b57c;color:var(--lapisd);font-family:var(--serif);font-weight:400;font-size:17px;box-shadow:0 2px 0 #d8c690}
#nav button:hover:not(:disabled){background:#f6e9c2;border-color:var(--oltin)}
#nav button.on,#nav button.on:hover:not(:disabled){background:var(--lapis);color:#fff;border-color:var(--lapisd);box-shadow:0 2px 0 var(--lapisd)}

#au button,#au a{background:#fffdf6;color:var(--lapisd);border:1.5px solid #c9b57c}
#hd .logo{display:flex;align-items:center}#hd .logo img{width:36px;height:36px;margin-right:10px}
#au button,#au button *{color:#111!important;text-shadow:none}#au button{background:#fffdf6;border:1.5px solid #c9b57c}#au button.pri{background:linear-gradient(#ecc15a,#d6a02a)}
.tg.u0{background:linear-gradient(rgba(20,51,120,.6),rgba(20,51,120,.6)),${T('lapis')} 0 0/190px}
.tg.u1{background:linear-gradient(rgba(10,90,96,.6),rgba(10,90,96,.6)),${T('feruza')} 0 0/190px}
.tg.u2{background:linear-gradient(rgba(120,24,22,.55),rgba(120,24,22,.55)),${T('ikat')} 0 0/190px}
.tg.u3{background:linear-gradient(rgba(60,30,110,.58),rgba(60,30,110,.58)),${T('binafsha')} 0 0/190px}
.tg.u4{background:linear-gradient(rgba(70,50,5,.6),rgba(70,50,5,.6)),${T('rang')} 0 0/190px}
.tg h3{color:#fff;font-size:26px}
#gm{padding:10px;background:linear-gradient(rgba(20,51,120,.55),rgba(20,51,120,.55)),${T('lapis')} 0 0/150px;border:2px solid var(--oltin);box-shadow:none;border-radius:10px}
#gm canvas{border-radius:6px}
/* Tugma, karta (har kartada tepasida boşqa naqş tasmasi) */
button{border-radius:8px;border:1.5px solid #c9b57c;box-shadow:0 2px 0 #d8c690;background:#fffdf6;font-family:var(--sans)}
button:hover:not(:disabled){border-color:var(--lapis)}button:focus-visible{outline:3px solid var(--feruza)}
button.pri{background:linear-gradient(#ecc15a,#d6a02a);border-color:#9c7216;color:#1c1608;box-shadow:0 3px 0 #9c7216;font-weight:800}
.card{position:relative;padding-top:34px;background:var(--card);border-radius:10px;border:1.5px solid #d3bd86;box-shadow:0 0 0 4px var(--ganch),0 0 0 5px #e1d1a2,0 8px 18px rgba(60,40,10,.08)}
.card::before{content:"";position:absolute;left:-1.5px;right:-1.5px;top:-1.5px;height:15px;border-radius:10px 10px 0 0;background:var(--pat) 0 30%/90px;border-bottom:2px solid var(--oltin)}
section.card:nth-of-type(5n+2){--pat:${T('feruza')}}section.card:nth-of-type(5n+3){--pat:${T('marmar')}}section.card:nth-of-type(5n+4){--pat:${T('binafsha')}}section.card:nth-of-type(5n){--pat:${T('rang')}}
.pm{padding-top:0}.pm::before{display:none}
details{background:var(--card);border:1.5px solid #dccfaa;border-radius:10px;box-shadow:none}summary{color:var(--lapisd);font-size:19px}
textarea,#dg input,#cont input,#usr input,#add input[type=text]{border:1.5px solid #cdb97f!important;border-radius:8px!important;background:#fffdf6}

/* Bosh sahifa: keng Registon surati (töliq), matn tagida */
#mh{margin:6px 0 20px;text-align:center}
#mh figure{margin:0 0 16px;border:3px solid var(--oltin);outline:6px solid var(--ganch);border-radius:6px;overflow:hidden;box-shadow:0 8px 22px rgba(40,25,5,.22)}
#mh img{display:block;width:100%;height:auto}
#mh h1{font-size:clamp(28px,3.6vw,42px);line-height:1.15;margin:0 0 6px;color:var(--lapisd)}
#mh p{margin:0;font-size:18px;color:var(--mut)}
.hero{border-radius:10px}
.chip,.tst div{background:#f5ecd3;border-radius:8px}.chip b,.tst b,.rs b,.tbest b{color:var(--lapis)}
#tr svg{background:radial-gradient(#f4e6bd,#e6d29a)}

/* Darslar: har bölim — boşqa naqş */
.uh{border-radius:4px;border-left:10px solid var(--oltin);padding:5px 20px;font-size:22px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.u0{background:linear-gradient(rgba(20,51,120,.5),rgba(20,51,120,.5)),${T('lapis')} 0 0/150px}
.u1{background:linear-gradient(rgba(10,90,96,.5),rgba(10,90,96,.5)),${T('feruza')} 0 0/150px}
.u2{background:linear-gradient(rgba(120,24,22,.45),rgba(120,24,22,.45)),${T('ikat')} 0 0/150px}
.u3{background:linear-gradient(rgba(60,30,110,.45),rgba(60,30,110,.45)),${T('binafsha')} 0 0/150px}
.u4{background:linear-gradient(rgba(70,50,5,.5),rgba(70,50,5,.5)),${T('rang')} 0 0/150px}
.tg{border-radius:10px;box-shadow:none;border:2px solid var(--oltin);text-shadow:0 1px 3px rgba(0,0,0,.55)}
.tg.u0,.tg.u1,.tg.u2{color:#fff}.tg .tc{text-shadow:none}
.ls{border-radius:8px;border:1.5px solid #dccfaa;background:var(--card)}
.ls.cur{border-color:var(--oltin);box-shadow:0 0 0 4px #f6e7b8}.ls.lock{background:#f1ead8;color:#9a937f}
.no{background:#e9eefb;color:var(--lapis);border-radius:6px}
.tc{border-radius:8px;background:var(--card);border:1px solid #e3d6b0}
.pb,.tbar,.sn i{background:#eadfc2}.pb i,.tbar u{background:linear-gradient(90deg,#1b9aa0,#2d8a5b)}

/* Maşq ekrani */
.pbar{background:linear-gradient(rgba(20,51,120,.62),rgba(20,51,120,.62)),${T('lapis')} 0 0/180px;border-bottom:3px solid var(--oltin);border-radius:8px;box-shadow:none}
#txt{background:var(--card);border-radius:10px;border:1.5px solid #d3bd86;box-shadow:none}
#txt .cur{background:var(--cur);border-bottom-color:var(--lapis)}
#kbw{background:var(--ganchd);border-radius:10px}.k.d{background:#f3ead2}
.kbx{border-radius:10px;border-color:var(--lapis);box-shadow:0 5px 0 var(--lapisd)}
#lv span{box-shadow:none;border:1px solid #dccfaa;color:var(--lapis);border-radius:6px}

/* Musobaqa / Bellaşuv */
.ph{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 -20px 14px;padding:16px 20px;border-radius:9px 9px 0 0;color:#fff;border-bottom:3px solid var(--oltin);text-shadow:0 1px 3px rgba(0,0,0,.6)}
.ph h2{margin:0;color:#fff;font-size:28px}.ph p{margin:2px 0 0;font-size:15.5px;color:#fff6dc;max-width:520px}
.ph .pi{width:54px;height:54px;flex:none;border:2px solid var(--oltin);border-radius:50%;display:grid;place-items:center;background:rgba(20,20,40,.35)}
.ph .pi svg{width:30px;height:30px;fill:none;stroke:#f2cf6e;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ph .pc{margin-left:auto;text-shadow:none}.ph .pc button{background:var(--oltin);border-color:#9c7216;color:#1c1608;font-weight:800}
.pm.mq .ph{background:linear-gradient(rgba(14,38,100,.7),rgba(14,38,100,.7)),${T('lapis')} 0 0/200px}
.pm.bl .ph{background:linear-gradient(rgba(100,18,16,.68),rgba(100,18,16,.68)),${T('ikat')} 0 0/200px}
.jb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#f5ecd3;border-radius:8px;padding:10px 12px;margin:8px 0}
.jb b{font-family:var(--serif);font-weight:400;font-size:18px;flex:1 1 180px}.jb input{flex:1 1 170px;margin:0!important}.jb .e{flex-basis:100%}
.tc.cr{border-left:8px solid var(--lapis)}.tc.cr.bl{border-left-color:var(--xina)}
.cb{display:inline-block;padding:1px 10px;border-radius:4px;font-size:13px;font-weight:800;color:#fff;background:var(--lapis);margin-right:6px;vertical-align:1px}.cb.bl{background:var(--xina)}
#ctabs{margin:10px 0 0}

/* Pastki panel: yengil, naqş tasmasi bilan */
#ft{position:relative;background:linear-gradient(rgba(252,247,233,.6),rgba(244,233,204,.6)),${T('lapis')} 0 0/240px;color:var(--ink);border-top:3px solid var(--oltin);box-shadow:none;margin-top:40px;z-index:1}
#ft::before{content:"";position:absolute;left:0;right:0;top:-14px;height:11px;background:${T('ikat')} 0 40%/100px;border-bottom:3px solid var(--oltin)}
#ft h3{color:var(--lapisd);font-size:24px}
.pp,.club-credit{background:#fffaf0;border:1.5px solid #dccfaa;border-radius:8px}

/* ===== Tuzatma 1: yuqori panel hamma vaqt ekran içida qoladi =====
   Sabab: #nav "nowrap" edi va uzun ism (profil tugmasi) şu qatorga sig'may, sahifadan çiqib ketardi.
   Endi: 1-qator = logo + şior + profil (uzun ism "…" bilan qisqaradi), 2-qator = bölimlar (sig'masa qatorga öradi). */
html,body{max-width:100%;overflow-x:clip}
#hd .in{display:flex;flex-wrap:wrap;align-items:center;column-gap:14px;row-gap:8px}
#hd .in>small{flex:1 1 200px;min-width:0}
#hd #au{order:2;margin-left:auto!important;flex:0 1 auto;min-width:0;max-width:100%;display:flex}
#hd #au .profile-trigger{max-width:100%;min-width:0}
#hd #au .profile-trigger span{display:block;min-width:0;max-width:min(300px,52vw);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#hd #nav{order:3;flex:1 1 100%;width:100%;min-width:0;margin-left:0;flex-wrap:wrap;gap:8px;overflow:visible}
#hd #nav button{flex:0 0 auto}

/* ===== Tuzatma 2: Registon surati + foydalanuvçi holati — bitta blok =====
   Holat kartasi (nihol, yulduz, tezlik, aniqlik, kunlik maqsad) suratning pastida şaffof ganç oyna bölib turadi. */
#mh{position:relative;margin:6px 0 20px;text-align:left}
#mh figure{margin:0}
#mh .tx{position:absolute;left:0;right:0;top:0;padding:24px 28px 80px;text-align:center;background:linear-gradient(rgba(18,12,45,.72),rgba(18,12,45,0));pointer-events:none}
#mh h1{color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.65)}
#mh p{color:#fff3d6;text-shadow:0 1px 6px rgba(0,0,0,.75)}
#mh .hero{--pat:${T('feruza')};position:absolute;left:18px;right:18px;bottom:18px;margin:0;z-index:2;padding:30px 18px 14px;gap:12px 20px;
 background:rgba(255,250,240,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
 box-shadow:0 10px 28px rgba(20,10,0,.38),0 0 0 3px rgba(247,240,224,.92)}
#mh #tr svg{width:84px;height:auto}
#mh .chips{min-width:260px;gap:8px}
#mh .chip{padding:6px 12px;min-width:100px}
#mh .chip b{font-size:22px}
#mh .chip.wide{padding:6px 12px 8px}
@media(max-width:819px){
 #mh .tx{position:static;padding:14px 4px 0;background:none;text-align:center;pointer-events:auto}
 #mh h1{color:var(--lapisd);text-shadow:none}
 #mh p{color:var(--mut);text-shadow:none}
 #mh .hero{position:relative;left:auto;right:auto;bottom:auto;margin:14px 0 0;background:var(--card);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:0 0 0 4px var(--ganch),0 0 0 5px #e1d1a2,0 8px 18px rgba(60,40,10,.08)}
}
`;
const s=document.createElement('style');s.id='milliy';s.textContent=css;document.head.appendChild(s);
['sl','sr'].forEach(i=>{const d=document.createElement('div');d.id=i;d.setAttribute('aria-hidden','true');document.addEventListener('DOMContentLoaded',()=>document.body.prepend(d))});
})();
