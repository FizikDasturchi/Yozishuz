/* milliy.js — meʼyoridagi milliy dizayn qatlami (design.js dan KEYIN yuklanadi).
   v6: naqş bor, lekin ölçovda: fon juda xira, tasmalar ingichka, sarlavhalar naqşi tinç ranglar ostida.
   Maşq maydoni (matn, klaviatura, öyin) ataylab tinç — diqqat yozişga qaratiladi. */
(function () {
const A='assets/milliy/', T=n=>`url(${A}t-${n}.webp)`;
const css=`
:root{--ink:#1c2540;--mut:#6a6454;--sky:#1f4aa8;--skyd:#143378;--sun:#d9a83a;--sund:#9c7216;--bd:#e2d7b8;--ok:#2d8a5b;--err:#b4342d;--cur:#f3e2b0;--card:#fffdf7;
 --lapis:#1f4aa8;--lapisd:#143378;--feruza:#1b8a90;--oltin:#d9a83a;--xina:#a8322d;--ganch:#f8f3e6;--ganchd:#efe6cf;
 --serif:"Marcellus","Cormorant Garamond",Georgia,serif;--sans:"Source Sans 3","Segoe UI",system-ui,sans-serif}
html{background:var(--ganch)}
body{font-family:var(--sans);background:linear-gradient(rgba(248,243,230,.9),rgba(248,243,230,.9)),${T('rang')} 0 0/260px;position:relative}
h2,h3,.logo,summary,.uh,.tg h3,.ph h2,#mh h1{font-family:var(--serif);font-weight:400}
h2{font-size:26px}
main{position:relative;z-index:1;padding-top:26px}

/* Yon naqş tasmalari (faqat keng ekranda, ingichka va xira) */
#sl,#sr{display:none;position:fixed;top:0;bottom:0;width:min(84px,calc((100vw - 1040px)/2));z-index:0;pointer-events:none;background:linear-gradient(rgba(248,243,230,.55),rgba(248,243,230,.55)),${T('lapis')} 0 0/170px}
#sl{left:0;border-right:3px solid var(--oltin)}#sr{right:0;border-left:3px solid var(--oltin);background:linear-gradient(rgba(248,243,230,.6),rgba(248,243,230,.6)),${T('feruza')} 0 0/170px}
@media(min-width:1240px){#sl,#sr{display:block}}

/* Yuqori panel: tekis, tepada faqat ingichka naqş tasmasi */
#hd{position:relative;background:#fffdf7;color:var(--ink);box-shadow:none;border:0;border-bottom:1px solid var(--bd);padding-top:14px;z-index:3}
#hd::before{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:${T('lapis')} 0 30%/100px;border-bottom:2px solid var(--oltin)}
#hd::after{content:"";position:absolute;left:0;right:0;bottom:-8px;height:6px;background:${T('feruza')} 0 40%/90px;border-top:2px solid var(--oltin)}
#hd .in{padding-top:10px;padding-bottom:12px}
.logo{font-size:34px;color:var(--lapisd)}.logo span{color:#b07f10}
#hd small{color:var(--mut)}
#nav button{border-radius:8px;background:transparent;border:1.5px solid transparent;color:var(--lapisd);font-family:var(--serif);font-weight:400;font-size:17px;box-shadow:none}
#nav button:hover:not(:disabled){background:#f6efd8;border-color:var(--bd)}
#nav button.on,#nav button.on:hover:not(:disabled){background:var(--lapis);color:#fff;border-color:var(--lapis);box-shadow:none}

#au button,#au a{background:#fffdf7;color:var(--lapisd);border:1.5px solid var(--bd)}
#hd .logo{display:flex;align-items:center}#hd .logo img{width:36px;height:36px;margin-right:10px}
#au button,#au button *{color:#111!important;text-shadow:none}#au button{background:#fffdf7;border:1.5px solid var(--bd)}#au button.pri{background:var(--oltin)}

/* Tugma, karta: sodda, ingichka çegara */
button{border-radius:8px;border:1.5px solid var(--bd);box-shadow:none;background:#fffdf7;font-family:var(--sans)}
button:hover:not(:disabled){border-color:var(--lapis)}button:focus-visible{outline:3px solid var(--feruza)}
button.pri{background:var(--oltin);border-color:#b98a22;color:#1c1608;box-shadow:none;font-weight:800}
button.pri:hover:not(:disabled){background:#e2b44a}
.card{position:relative;padding:20px;background:var(--card);border-radius:12px;border:1px solid var(--bd);box-shadow:0 2px 10px rgba(60,40,10,.05)}
section.card{padding-top:30px;--pat:${T('lapis')}}
section.card::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:9px;border-radius:12px 12px 0 0;background:var(--pat) 0 30%/80px;border-bottom:2px solid var(--oltin)}
section.card:nth-of-type(even){--pat:${T('feruza')}}
.pm,section.card.pm{padding-top:0}.pm::before,.hero::before{display:none}section.card.hero{padding-top:18px}
details{background:var(--card);border:1px solid var(--bd);border-radius:12px;box-shadow:none}summary{color:var(--lapisd);font-size:19px}
textarea,#dg input,#cont input,#usr input,#add input[type=text]{border:1.5px solid var(--bd)!important;border-radius:8px!important;background:#fffdf7}

/* Bosh sahifa: Registon surati */
#mh{margin:6px 0 20px;text-align:center}
#mh figure{margin:0 0 16px;border:2px solid var(--oltin);outline:4px solid var(--ganch);border-radius:8px;overflow:hidden;box-shadow:0 6px 18px rgba(40,25,5,.16)}
#mh img{display:block;width:100%;height:auto}
#mh h1{font-size:clamp(28px,3.6vw,42px);line-height:1.15;margin:0 0 6px;color:var(--lapisd)}
#mh p{margin:0;font-size:18px;color:var(--mut)}
.hero{border-radius:12px}
.chip,.tst div{background:#f6efd9;border-radius:8px}.chip b,.tst b,.rs b,.tbest b{color:var(--lapis)}
#tr svg{background:radial-gradient(#f6ebc6,#ead9a6)}

/* Darslar: har bölim — o'z rangi, tekis */
.uh{border-radius:8px;border-left:6px solid var(--oltin);padding:6px 18px;font-size:21px;color:#fff;text-shadow:none}
.uh{text-shadow:0 1px 3px rgba(0,0,0,.45)}
.u0{background:linear-gradient(rgba(20,51,120,.74),rgba(20,51,120,.74)),${T('lapis')} 0 0/150px}
.u1{background:linear-gradient(rgba(10,90,96,.74),rgba(10,90,96,.74)),${T('feruza')} 0 0/150px}
.u2{background:linear-gradient(rgba(120,24,22,.72),rgba(120,24,22,.72)),${T('ikat')} 0 0/150px}
.u3{background:linear-gradient(rgba(60,30,110,.72),rgba(60,30,110,.72)),${T('binafsha')} 0 0/150px}
.u4{background:linear-gradient(rgba(70,50,5,.74),rgba(70,50,5,.74)),${T('rang')} 0 0/150px}
.tg{border-radius:12px;box-shadow:none;border:1.5px solid var(--oltin);text-shadow:0 1px 3px rgba(0,0,0,.45)}
.tg.u0{background:linear-gradient(rgba(20,51,120,.76),rgba(20,51,120,.76)),${T('lapis')} 0 0/190px}
.tg.u1{background:linear-gradient(rgba(10,90,96,.76),rgba(10,90,96,.76)),${T('feruza')} 0 0/190px}
.tg.u2{background:linear-gradient(rgba(120,24,22,.74),rgba(120,24,22,.74)),${T('ikat')} 0 0/190px}
.tg.u3{background:linear-gradient(rgba(60,30,110,.74),rgba(60,30,110,.74)),${T('binafsha')} 0 0/190px}
.tg.u4{background:linear-gradient(rgba(70,50,5,.76),rgba(70,50,5,.76)),${T('rang')} 0 0/190px}
.tg h3{color:#fff;font-size:24px}
.tg.u0,.tg.u1,.tg.u2,.tg.u3,.tg.u4{color:#fff}.tg .tc{text-shadow:none}
.ls{border-radius:8px;border:1px solid var(--bd);background:var(--card)}
.ls.cur{border-color:var(--oltin);box-shadow:0 0 0 3px #f6e7b8}.ls.lock{background:#f1ead8;color:#9a937f}
.no{background:#e9eefb;color:var(--lapis);border-radius:6px}
.tc{border-radius:8px;background:var(--card);border:1px solid var(--bd)}
.pb,.tbar,.sn i{background:#eadfc2}.pb i,.tbar u{background:linear-gradient(90deg,#1b8a90,#2d8a5b)}

/* Maşq ekrani */
.pbar{background:var(--lapis);border-bottom:0;border-radius:10px;box-shadow:none}
#gm{padding:0;background:#dfe9f8;border:1px solid var(--bd);box-shadow:none;border-radius:12px}
#gm canvas{border-radius:10px}
#txt{background:var(--card);border-radius:12px;border:1px solid var(--bd);box-shadow:none}
#txt .cur{background:var(--cur);border-bottom-color:var(--lapis)}
#kbw{background:var(--ganchd);border-radius:12px}.k.d{background:#f3ead2}
.kbx{border-radius:10px;border-color:var(--lapis);box-shadow:0 4px 0 var(--lapisd)}
#lv span{box-shadow:none;border:1px solid var(--bd);color:var(--lapis);border-radius:6px}

/* Musobaqa / Bellaşuv: tekis sarlavha */
.ph{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 -20px 14px;padding:16px 20px;border-radius:11px 11px 0 0;color:#fff;border-bottom:2px solid var(--oltin);text-shadow:0 1px 3px rgba(0,0,0,.5)}
.ph h2{margin:0;color:#fff;font-size:28px}.ph p{margin:2px 0 0;font-size:15.5px;color:#fff6dc;max-width:520px}
.ph .pi{width:50px;height:50px;flex:none;border:1.5px solid rgba(255,255,255,.55);border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12)}
.ph .pi svg{width:28px;height:28px;fill:none;stroke:#f6dc8e;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ph .pc{margin-left:auto;text-shadow:none}.ph .pc button{background:var(--oltin);border-color:#b98a22;color:#1c1608;font-weight:800}
.pm.mq .ph{background:linear-gradient(rgba(14,38,100,.76),rgba(14,38,100,.76)),${T('lapis')} 0 0/200px}
.pm.bl .ph{background:linear-gradient(rgba(100,18,16,.74),rgba(100,18,16,.74)),${T('ikat')} 0 0/200px}
.jb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#f6efd9;border-radius:8px;padding:10px 12px;margin:8px 0}
.jb b{font-family:var(--serif);font-weight:400;font-size:18px;flex:1 1 180px}.jb input{flex:1 1 170px;margin:0!important}.jb .e{flex-basis:100%}
.tc.cr{border-left:6px solid var(--lapis)}.tc.cr.bl{border-left-color:var(--xina)}
.cb{display:inline-block;padding:1px 10px;border-radius:4px;font-size:13px;font-weight:800;color:#fff;background:var(--lapis);margin-right:6px;vertical-align:1px}.cb.bl{background:var(--xina)}
#ctabs{margin:10px 0 0}

/* Pastki panel: tekis va tinç */
#ft{position:relative;background:linear-gradient(rgba(248,243,230,.82),rgba(243,235,212,.86)),${T('gumbaz')} 0 0/260px;color:var(--ink);border-top:2px solid var(--oltin);box-shadow:none;margin-top:40px;z-index:1}
#ft::before{content:"";position:absolute;left:0;right:0;top:-10px;height:8px;background:${T('ikat')} 0 40%/90px;border-bottom:2px solid var(--oltin)}
#ft h3{color:var(--lapisd);font-size:24px}
.pp,.club-credit{background:#fffdf7;border:1px solid var(--bd);border-radius:10px}

/* ===== Yuqori panel: logo çapda, bölimlar va ism öngda, bitta qatorda ===== */
html,body{max-width:100%;overflow-x:clip}
#hd .in{max-width:none;display:flex;flex-wrap:wrap;align-items:center;column-gap:18px;row-gap:8px;padding-left:clamp(12px,1.8vw,30px);padding-right:clamp(12px,1.8vw,30px)}
#hd .in>.logo{flex:none}
#hd .in>small{flex:0 1 auto;min-width:0}
#hd #nav{margin-left:auto;flex:0 1 auto;width:auto;min-width:0;flex-wrap:wrap;justify-content:flex-end;gap:6px;overflow:visible}
#hd #nav button{flex:0 0 auto}
#hd #au{margin-left:8px!important;flex:0 1 auto;min-width:0;max-width:100%;display:flex}
#hd #au .profile-trigger{max-width:100%;min-width:0}
#hd #au .profile-trigger span{display:block;min-width:0;max-width:min(340px,45vw);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:1400px){#hd .in>small{display:none}}

/* ===== Bosh sahifa: Registon surati (çapda) va holat kartasi (öngda) ===== */
#mh{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:20px;align-items:stretch;margin:6px 0 22px;text-align:left}
#mh figure{grid-area:1/1;position:relative;margin:0;min-height:340px}
#mh figure img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}
#mh .tx{grid-area:1/1;align-self:start;position:relative;z-index:1;padding:18px 20px 60px;text-align:center;background:linear-gradient(rgba(18,12,45,.62),rgba(18,12,45,0));pointer-events:none;border-radius:12px 12px 0 0}
#mh h1{font-size:clamp(22px,2.5vw,32px);color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6);margin:0 0 4px}
#mh p{font-size:16px;color:#fff3d6;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#mh .hero{grid-area:1/2;margin:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:12px;padding:18px 16px}
#mh #tr{justify-content:flex-start}
#mh #tr svg{width:84px;height:auto}
#mh .chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;flex:none;min-width:0}
#mh .chip{min-width:0;padding:6px 10px;font-size:13px;line-height:1.3}
#mh .chip b{font-size:22px}
#mh .chip.wide{grid-column:1/-1;padding:7px 12px 9px;font-size:14px}
@media(max-width:859px){
 #mh{display:block}
 #mh figure{min-height:0}
 #mh figure img{position:static;height:auto}
 #mh .tx{position:static;padding:14px 4px 0;background:none;pointer-events:auto}
 #mh h1{font-size:clamp(26px,6vw,36px);color:var(--lapisd);text-shadow:none}
 #mh p{font-size:17px;color:var(--mut);text-shadow:none}
 #mh .hero{margin-top:14px}
}

/* Klaviaturadagi Ctrl tugmalari (ö, ğ uçun) */
.k.ct{font-size:clamp(10px,1.8vw,15px);text-transform:none}

/* Forma açiq bölganda sarlavhadagi tugma "Bekor qiliş" bölib qoladi */
.ph .pc button.can{background:#fffdf7;border-color:#a8322d;color:#7a1f1a}
`;
const s=document.createElement('style');s.id='milliy';s.textContent=css;document.head.appendChild(s);
['sl','sr'].forEach(i=>{const d=document.createElement('div');d.id=i;d.setAttribute('aria-hidden','true');document.addEventListener('DOMContentLoaded',()=>document.body.prepend(d))});
})();
