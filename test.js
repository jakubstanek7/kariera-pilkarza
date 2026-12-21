const fs=require('fs');eval(fs.readFileSync('engine.js','utf8').replace('const RB=Math.random','const RB=seeded("long-careers")')+`
function bot(pos,seed){let G=newCareer('Bot',pos,{},{region:'wlkp_n'});autoAlloc(G.p,15);let log=[];
 for(let i=0;i<24&&G.phase!=='retired';i++){G.S=runSeason(G);const sum=finishFlow(G);
  G.ev.forEach(id=>{EV[id].o[0][1](G);});G.ev=[];
  autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);const nb=G.clubs[G.cid];
  log.push([G.year,G.p.age,G.p.ovr,G.clubs[G.cid].name,LGBY[G.clubs[G.cid].lg].n,sum.st.g,sum.pos]);
  applyOffer(G,autoPick(G));if(G.p.age>=37){retire(G);}}
 return {G,log};}
let res={ATT:[],MID:[],DEF:[],GK:[]};
for(const pos of ['ATT','MID','DEF','GK'])for(let n=0;n<40;n++){const {G,log}=bot(pos);res[pos].push({peak:G.p.peak,balls:G.p.balls,g:G.p.cs.g,titles:G.p.titles,log});}
for(const pos in res){const a=res[pos];const avg=f=>(a.reduce((s,x)=>s+f(x),0)/a.length).toFixed(1);
 console.log(pos,'peak',avg(x=>x.peak),'max',Math.max(...a.map(x=>x.peak)),'avgballs',avg(x=>x.balls),'balls>0:',a.filter(x=>x.balls>0).length+'/'+a.length,'goals',avg(x=>x.g),'titles',avg(x=>x.titles));}
const l=res.ATT[0].log;console.log(l.map(r=>r.join(' ')).join('\\n'));
`);
