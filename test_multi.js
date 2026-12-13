// Test spójności dla 4 graczy w jednym pokoju: node test_multi.js
// Adam i Bartek grają w jednym klubie, Czarek i Darek w dwóch innych klubach tej samej ligi.
// Każdy gracz liczy sezon u siebie; wspólne mecze, strzelcy, kadra i turnieje muszą wyjść identycznie.
const fs = require('fs');
eval(fs.readFileSync(__dirname + '/engine.js', 'utf8') + `
let shared=0,badScore=0,badGoals=0,ntSeasons=0,badNT=0,badCall=0;
for(let k=0;k<40;k++){
 const code='multi'+k;
 const mk=(n,pos)=>{const G=newCareer(n,pos,{},{region:'wlkp_n',code});autoAlloc(G.p,15);G.p.ovr=60+((k*7+n.length)%25);return G;};
 const P={Adam:mk('Adam','ATT'),Bartek:mk('Bartek','MID'),Czarek:mk('Czarek','DEF'),Darek:mk('Darek','ATT')};
 const lg=P.Adam.clubs[P.Adam.cid].lg,others=P.Adam.clubs.filter(c=>c.lg===lg&&c.id!==P.Adam.cid),other=others[0];
 P.Bartek.cid=P.Adam.cid;P.Czarek.cid=other.id;P.Darek.cid=others[1].id;
 const club=n=>P[n].clubs[P[n].cid].name,pos={Adam:'ATT',Bartek:'MID',Czarek:'DEF',Darek:'ATT'};
 for(const y of [2027,2029]){ // lata z turniejem (Euro 2028, MŚ 2030)
  Object.values(P).forEach(G=>{G.year=y;});
  const S={};
  for(const n of Object.keys(P)){const G=P[n];
   G.ghosts=Object.keys(P).filter(o=>o!==n).map(o=>({name:o+' 👤',pos:pos[o],club:club(o),ovr:P[o].p.ovr}));
   WS=code;S[n]=runSeason(G);}
  // kadra i turniej
  const pl=n=>(S[n].ntt&&S[n].ntt.groups.map(g=>g.rows.map(r=>r.id+r.pts+':'+r.gf).join()).join('|'))||'';
  if(S.Adam.ntt){ntSeasons++;if(!(pl('Adam')===pl('Bartek')&&pl('Bartek')===pl('Czarek')&&pl('Czarek')===pl('Darek')&&S.Adam.ntt.winner===S.Czarek.ntt.winner))badNT++;}
  for(const n of Object.keys(P))for(const o of Object.keys(P)){if(S[n].called!==ntCalled(n,P[n].p.ovr,y))badCall++;}
  // mecze wspólne
  const N=Object.keys(P),pairs=[];N.forEach((a,i)=>N.slice(i+1).forEach(b=>pairs.push([a,b])));
  for(const [a,b] of pairs){const same=club(a)===club(b);
   S[a].m.forEach(m=>{if(m.comp==='N')return;if(!same&&m.opp!==club(b))return;
    const n=S[b].m.find(x=>x.slot===m.slot&&x.comp===m.comp&&(same||x.opp===club(a)));if(!n)return;shared++;
    if((m.gh??m.gf)!==(n.gh??n.gf)||(m.ga2??m.ga)!==(n.ga2??n.ga))badScore++;
    const seen=(r,who)=>((r.mg||{})[who]||(r.og||{})[who]||{g:0}).g;
    const injB=S[b].inj&&m.slot>=S[b].inj.s&&m.slot<S[b].inj.s+S[b].inj.d,injA=S[a].inj&&m.slot>=S[a].inj.s&&m.slot<S[a].inj.s+S[a].inj.d;
    if(!injA&&seen(n,a)!==m.g)badGoals++;if(!injB&&seen(m,b)!==n.g)badGoals++;});}
 }
}
console.log('wspólne mecze:',shared,'| różne wyniki:',badScore,'| różni strzelcy:',badGoals,'| turnieje:',ntSeasons,'| różne turnieje:',badNT,'| różne powołania:',badCall);
if(badScore||badGoals||badNT||badCall)process.exitCode=1;
`);
