const fs=require('fs');eval(fs.readFileSync('engine.js','utf8')+`
let errs=0,beatMe=0,beatHim=0,peaks=[];
for(let n=0;n<30;n++){let G=newCareer('Gracz',['ATT','MID','DEF'][n%3],{},{region:'wlkp_n'});autoAlloc(G.p,15);
 for(let i=0;i<22&&G.phase!=='retired';i++){G.S=runSeason(G);const sum=finishFlow(G);
  if(!sum.rival){errs++;console.log('BLAD brak rywala w podsumowaniu');break;}
  if(!G.clubs.find(c=>c.name===G.rival.club)){errs++;console.log('BLAD klub rywala',G.rival.club);}
  G.ev.forEach(id=>{EV[id].o[0][1](G);});G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);applyOffer(G,autoPick(G));if(G.p.age>=37)retire(G);}
 beatMe+=G.rival.w;beatHim+=G.rival.l;peaks.push([G.p.peak,G.rival.peak]);
 if(n===0)console.log('przyklad: ty peak',G.p.peak,'rywal',G.rival.name,'peak',G.rival.peak,'gole',G.rival.g,'klub',G.rival.club,'bilans',G.rival.w+':'+G.rival.l);}
console.log('sezony wygrane przez gracza:',beatMe,'przez rywala:',beatHim,'bledy:',errs);
console.log('peak gracz/rywal (srednio):',(peaks.reduce((s,p)=>s+p[0],0)/peaks.length).toFixed(1),(peaks.reduce((s,p)=>s+p[1],0)/peaks.length).toFixed(1));
`);
