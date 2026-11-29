/* milliy.js — milliy naqşli dizayn qatlami. design.js dan KEYIN yuklanadi va uning ranglarini almaştiradi.
   Naqşlar: assets/milliy/ ichidagi haqiqiy plitka suratlari (ko'zguli takrorlanuvçi). Arabça yozuvli suratlar ataylab işlatilmagan. */
(function () {
const A = 'assets/milliy/';
const css = `
:root{--ink:#1c2540;--mut:#6a6454;--sky:#1f4aa8;--skyd:#122c68;--sun:#d9a83a;--sund:#9c7216;--bd:#dccfaa;--ok:#2d8a5b;--err:#b4342d;--cur:#f3e2b0;--card:#fffaf0;
 --lapis:#1f4aa8;--lapisd:#122c68;--feruza:#1b9aa0;--oltin:#d9a83a;--xina:#a8322d;--ganch:#f6efdf;--ganchd:#ecdfc0;
 --serif:"Marcellus","Cormorant Garamond",Georgia,"Times New Roman",serif;--sans:"Source Sans 3","Segoe UI",system-ui,sans-serif}
body{font-family:var(--sans);font-size:17px;background:var(--ganch)}
h2,h3,.logo,summary,.uh,.tg h3,.ph h2{font-family:var(--serif);font-weight:400;letter-spacing:.2px}
h2{font-size:26px}

/* Yuqori panel: haqiqiy lapis plitka + oltin çiziq */
#hd{position:relative;background:linear-gradient(rgba(10,26,70,.78),rgba(10,26,70,.86)),url(${A}plitka-ko-k.webp) 0 0/260px;box-shadow:none;border-bottom:3px solid var(--oltin)}
#hd::after{content:"";position:absolute;left:0;right:0;bottom:-13px;height:10px;background:url(${A}plitka-ko-k.webp) 0 40%/130px;border-bottom:2px solid var(--oltin);z-index:2}
.logo{font-size:34px;color:#fbf3dc;font-weight:400}.logo span{color:var(--oltin)}
#hd small{color:#efe2bd}
#nav button{border-radius:3px;background:rgba(255,250,235,.08);border:1px solid rgba(217,168,58,.65);color:#fbf3dc;font-family:var(--serif);font-weight:400;font-size:17px;letter-spacing:.3px}
#nav button:hover:not(:disabled){background:rgba(217,168,58,.22);border-color:var(--oltin)}
#nav button.on,#nav button.on:hover:not(:disabled){background:var(--oltin);color:#1b1608;border-color:var(--oltin);box-shadow:none}
main{padding-top:30px}

/* Tugma va kartalar: mehrob (arka) o'rniga yumshoq burçak */
button{border-radius:8px;border:1.5px solid #c9b57c;box-shadow:0 2px 0 #d8c690;background:#fffdf6;font-family:var(--sans)}
button:hover:not(:disabled){border-color:var(--lapis)}
button:focus-visible{outline:3px solid var(--feruza)}
button.pri{background:linear-gradient(#e6bb52,#d09a24);border-color:#9c7216;color:#1c1608;box-shadow:0 3px 0 #9c7216;font-weight:800}
.card{background:var(--card);border-radius:10px;border:1.5px solid #d3bd86;box-shadow:0 0 0 4px var(--ganch),0 0 0 5px #e1d1a2,0 8px 18px rgba(60,40,10,.08)}
details{background:var(--card);border:1.5px solid #dccfaa;border-radius:10px;box-shadow:none}
summary{color:var(--lapisd);font-size:19px}
.mut{color:var(--mut)}
textarea,#dg input,#cont input,#usr input,#add input[type=text]{border:1.5px solid #cdb97f!important;border-radius:8px!important;background:#fffdf6}

/* Bosh sahifa: Registon bannerı */
#mh{position:relative;min-height:230px;border-radius:10px;overflow:hidden;margin:6px 0 4px;display:flex;align-items:flex-end;border:2px solid var(--oltin);box-shadow:0 0 0 4px var(--ganch),0 0 0 5px #e1d1a2;background:#122c68 url(${A}hero-registon.webp) center 42%/cover}
#mh::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(9,22,60,.88) 0,rgba(9,22,60,.6) 48%,rgba(9,22,60,0) 85%)}
#mh .tx{position:relative;padding:26px 30px;max-width:560px;color:#fbf3dc}
#mh h1{font:400 clamp(26px,4.4vw,40px)/1.15 var(--serif);margin:0 0 8px}
#mh p{margin:0;font-size:18px;color:#efe2bd}
.hero{border-radius:10px}
.chip,.tst div{background:#f5ecd3;border-radius:8px}.chip b,.tst b,.rs b,.tbest b{color:var(--lapis)}
#tr svg{background:radial-gradient(#f4e6bd,#e6d29a)}

/* Darslar bölimlari: plitka ranglari */
.uh{border-radius:4px;border-left:10px solid var(--oltin);padding:4px 18px;font-size:21px}
.u0{background:#1f4aa8}.u1{background:#1b8a8f}.u2{background:#a8322d}.u3{background:#5a3a8c}.u4{background:#8a6a1a}
.tg{border-radius:10px;box-shadow:none;border:1.5px solid var(--oltin)}
.tg.u0{background:#1f4aa8}.tg.u1{background:#1b8a8f}.tg.u2{background:#a8322d}
.ls{border-radius:8px;border:1.5px solid #dccfaa;background:var(--card)}
.ls.cur{border-color:var(--oltin);box-shadow:0 0 0 4px #f6e7b8}
.ls.lock{background:#f1ead8;color:#9a937f}
.no{background:#e9eefb;color:var(--lapis);border-radius:6px}
.tc{border-radius:8px;background:var(--card);border:1px solid #e3d6b0}
.pb,.tbar,.sn i{background:#eadfc2}.pb i,.tbar u{background:linear-gradient(90deg,#1b9aa0,#2d8a5b)}

/* Maşq ekrani */
.pbar{background:linear-gradient(rgba(10,26,70,.82),rgba(10,26,70,.9)),url(${A}plitka-ko-k.webp) 0 0/200px;border-bottom:3px solid var(--oltin);border-radius:8px;box-shadow:none}
#txt{background:var(--card);border-radius:10px;border:1.5px solid #d3bd86;box-shadow:none}
#txt .cur{background:var(--cur);border-bottom-color:var(--lapis)}
#kbw{background:var(--ganchd);border-radius:10px}
.k.d{background:#f3ead2}
.kbx{border-radius:10px;border-color:var(--lapis);box-shadow:0 5px 0 var(--lapisd)}
#lv span{box-shadow:none;border:1px solid #dccfaa;color:var(--lapis);border-radius:6px}

/* MUSOBAQA va BELLAŞUV: ikkita alohida bölim */
.ph{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:-20px -20px 14px;padding:16px 20px;border-radius:9px 9px 0 0;color:#fff;border-bottom:3px solid var(--oltin)}
.ph h2{margin:0;color:#fff;font-size:28px}.ph p{margin:2px 0 0;font-size:15.5px;color:#f3ead0;max-width:520px}
.ph .pi{width:54px;height:54px;flex:none;border:2px solid var(--oltin);border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1)}
.ph .pi svg{width:30px;height:30px;fill:none;stroke:var(--oltin);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ph .pc{margin-left:auto}.ph .pc button{background:var(--oltin);border-color:#9c7216;color:#1c1608;font-weight:800}
.pm.mq .ph{background:linear-gradient(rgba(18,44,104,.92),rgba(18,44,104,.9)),url(${A}plitka-ko-k.webp) 0 0/220px}
.pm.bl .ph{background:linear-gradient(rgba(120,24,22,.92),rgba(120,24,22,.9)),url(${A}ikat.webp) center/cover}
.jb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#f5ecd3;border-radius:8px;padding:10px 12px;margin:8px 0}
.jb b{font-family:var(--serif);font-weight:400;font-size:18px;flex:1 1 180px}
.jb input{flex:1 1 170px;margin:0!important}
.jb .e{flex-basis:100%}
.tc.cr{border-left:8px solid var(--lapis)}
.tc.cr.bl{border-left-color:var(--xina)}
.cb{display:inline-block;padding:1px 10px;border-radius:4px;font-size:13px;font-weight:800;color:#fff;background:var(--lapis);margin-right:6px;vertical-align:1px}
.cb.bl{background:var(--xina)}
#ctabs{margin:10px 0 0}

/* Pastki panel */
#ft{background:linear-gradient(rgba(10,26,70,.9),rgba(10,26,70,.94)),url(${A}xiva.webp) center/cover;color:#f3ead0;border-top:3px solid var(--oltin);box-shadow:none;margin-top:36px;position:relative}
#ft::before{content:"";position:absolute;left:0;right:0;top:-14px;height:10px;background:url(${A}plitka-ko-k.webp) 0 60%/130px;border-top:2px solid var(--oltin)}
#ft h3{color:#fbf3dc;font-size:24px}#ft .mut{color:#d9ccaa}
.pp,.club-credit{background:rgba(255,250,235,.08);border:1px solid rgba(217,168,58,.55);border-radius:8px;color:#f3ead0}
.pp small{color:#d9ccaa}.pp b,.club-name,.club-note{color:#fbf3dc}
.cp,.cp b,.cp span{color:#d9ccaa}
#nav{flex-wrap:wrap!important}#hd .in{overflow:visible}html,body{overflow-x:hidden}
`;
const s = document.createElement('style'); s.id = 'milliy'; s.textContent = css; document.head.appendChild(s);
})();
