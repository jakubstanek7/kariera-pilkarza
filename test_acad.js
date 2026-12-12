const fs=require('fs');eval(fs.readFileSync('engine.js','utf8')+`
let ecl=0,eclMe=0,errs=0;
for(const ac of ['Lech Poznań','Legia Warszawa','Stal Mielec']){
 let G=newCareer('Junior','ATT',{},{region:'wlkp_n',acad:ac});autoAlloc(G.p,15);
 const c0=G.clubs[G.cid];if(c0.name!==ac+' U17'||c0.lg!=='u17'){console.log('BLAD start',ac,c0.name);errs++;}
 const log=[];
 for(let i=0;i<20&&G.phase!=='retired';i++){G.S=runSeason(G);
  if(G.S.m.some(m=>/Liga Konferencji/.test(m.label)))eclMe++;
  const sum=finishFlow(G);G.ev.forEach(id=>{EV[id].o[0][1](G);});G.ev=[];
  if(G.euro.ecl!=null)ecl++;
  autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);
  if(!G.offers.length){console.log('BLAD brak ofert',ac,G.p.age);errs++;break;}
  if(G.clubs[G.cid].lg==='u17'&&G.p.age>=18&&G.offers.some(o=>o.stay)){console.log('BLAD 18+ zostaje w U17');errs++;}
  const par=G.offers.find(o=>o.acad);
  log.push([G.year,G.p.age,G.p.ovr,G.clubs[G.cid].name,sum.pos,sum.st.g,par?'oferta:'+G.clubs[par.cid].name:'']);
  applyOffer(G,autoPick(G));if(G.p.age>=37)retire(G);}
 console.log('== '+ac);console.log(log.slice(0,6).map(r=>r.join(' ')).join('\\n'));}
console.log('sezony z finałem LK:',ecl,'mecze gracza w LK:',eclMe,'bledy:',errs);
`);
