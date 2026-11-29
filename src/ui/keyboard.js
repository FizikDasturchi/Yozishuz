/* ============================================================
   keyboard.js — ekrandagi klaviatura (barmoq ranglari bilan).
   Provides: KEYC, SHIFTC, SPACEC, kbHTML
   Lüğat: 1 birlik = 1 tugma eni. Qöllar (hands.js) şu birlikda çiziladi.
   Depends: config.js
   ============================================================ */
// Har bir tugma markazi [x, y] birlikda (y: 0..4 qator)
const KEYC={};
ROWS.forEach((r,ri)=>{const off=[1.5,1.75,2.25][ri];r.forEach((c,i)=>KEYC[c]=[off+i+.5,ri+.5])});
KEYC.Backslash=[14.25,.5];
const CTRLC={l:[1.125,3.5],r:[13.875,3.5]};   // Ctrl tugmalari (ö, ğ uçun)   // ʼ (tutuq) — \ tugmasi (eni 1.5 birlik)
const SHIFTC={l:[1.125,2.5],r:[13.625,2.5]};
const SPACEC=[7.5,3.5];

function kbHTML(tg){
 const lo=tg?tg.toLowerCase():'',ac=lo&&lo!==' '?codeOf[lo]:null,fo=ac?fobj(ac):null;
 const shiftSide=fo&&tg!==lo?(fo[0][0]=='l'?'r':'l'):null;   // Ctrl harflarda ham: Shift Ctrl bilan bir qölda
 const ns=new Set(CL.k?CL.k.map(c=>codeOf[c.toLowerCase()]).filter(Boolean):[]);
 const key=(c,s)=>`<i class="k f-${fobj(c)[0]} ${ns.has(c)?'n':''} ${c=='KeyF'||c=='KeyJ'?'hm':''} ${ac==c?'x':''}" data-c="${c}"${typeof s=='number'?` style="grid-column:span ${s}"`:''}>${lab(c)}</i>`;
 const dk=(t,s)=>`<i class="k d" style="grid-column:span ${s}">${t}</i>`;
 const sk=(side,s)=>`<i class="k sh f-${side=='l'?'lp':'rp'} ${shiftSide==side?'x':''}" data-s="${side}" style="grid-column:span ${s}">shift</i>`;
 return `<div class="r">${dk('tab',6)}${ROWS[0].map(c=>key(c)).join('')}${key('Backslash',6)}</div><div class="r">${dk('caps',7)}${ROWS[1].map(c=>key(c)).join('')}${dk('enter',9)}</div><div class="r">${sk('l',9)}${ROWS[2].map(c=>key(c)).join('')}${sk('r',11)}</div><div class="r"><i class="k sh ct f-lp" data-t="l" style="grid-column:1/span 9">ctrl</i><i class="k sp f-th ${tg==' '?'x':''}">probel</i><i class="k sh ct f-rp" data-t="r" style="grid-column:52/span 9">ctrl</i></div>`;
}

// Klaviatura bir marta quriladi (dars özgarganda), keyin faqat "faol tugma" belgisi ko'çiriladi —
// har bosişda 40+ element qayta çizilmaydi.
let KBX=[],KBID='';
function kbSet(tg){
 const kb=$('#kb'),id=(CL?CL.id:'')+'|'+(S&&S.find?'f':'');
 if(!kb.firstChild||KBID!==id){kb.innerHTML=kbHTML('');KBID=id}
 KBX.forEach(e=>e.classList.remove('x'));KBX=[];
 if(!tg)return;
 const lo=tg.toLowerCase(),add=e=>{if(e){e.classList.add('x');KBX.push(e)}};
 if(lo===' '){add(kb.querySelector('.sp'));return}
 const c=codeOf[lo];if(!c)return;
 add(kb.querySelector('[data-c="'+c+'"]'));
 const fo=fobj(c);
 if(CTRLK[lo]&&fo)add(kb.querySelector('.ct[data-t="'+(fo[0][0]=='l'?'r':'l')+'"]'));   // ö, ğ: Ctrl — harf tugmasining qarama-qarşi qölida
 if(tg!==lo&&fo)add(kb.querySelector('.sh[data-s="'+(fo[0][0]=='l'?'r':'l')+'"]'))
}
