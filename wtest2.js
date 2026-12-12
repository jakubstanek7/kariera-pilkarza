const fs=require('fs');eval(fs.readFileSync('engine.js','utf8')+`
function mk(n,p){const G=newCareer(n,p,{},{region:'wlkp_n',code:'x',town:n==='A'?'Trzcianka':'Piła'});autoAlloc(G.p,15);return G;}
const A=mk('A','ATT'),B=mk('B','MID');
function hubState(G){(G.hseq=G.hseq||{})[G.year]={club:G.clubs[G.cid].name,ovr:G.p.ovr};}
function sync(X,Y){X.ghosts=[{name:Y.p.name,h:Y.hseq,club:Y.clubs[Y.cid].name,ovr:Y.p.ovr,pos:Y.p.pos,age:Y.p.age}];}
const out=[];
for(let i=0;i<5;i++){hubState(A);hubState(B);sync(A,B);sync(B,A);
 A.S=runSeason(A);B.S=runSeason(B);
 out.push(['ekl','i','iv'].map(l=>A.clubs[A.tables[l][0].id].name===B.clubs[B.tables[l][0].id].name?'=':'X').join('')+' A:'+A.clubs[A.cid].name+' '+A.S.pos+' B:'+B.clubs[B.cid].name+' '+B.S.pos);
 [A,B].forEach(G=>{finishFlow(G);G.ev.forEach(id=>EV[id].o[0][1](G));G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);const t=asstTip(G);applyOffer(G,autoPick(G));});}
console.log(out.join('\\n'));`);
