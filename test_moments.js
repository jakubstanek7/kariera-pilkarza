const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
(async()=>{
G=newCareer('Marek','MID',{},{});
const P=G.p,k=P.talent.key;
const initial=P.sk[k];
const fakeSeason={st:{m:15,g:5,a:6,cs:0}};
for(const [m,delta] of [[14,0],[15,1],[29,1],[30,2],[45,3],[60,3]]){
 P.cs.m=m;
 const summary={tro:[],avg:7,dev:{[k]:0}};
 seasonFollowing(G,fakeSeason,summary,{t:5});
 assert.equal(P.sk[k],initial+delta);
}
assert.ok(P.fans>0&&imgMult(G)>1);
assert.ok(careerGrade({balls:10,peak:97,caps:120,titles:12}).includes('GOAT'));
assert.ok(careerGrade({}).includes('Drewno'));
G.p.fans=10000;
G.cid=G.clubs.find(c=>c.rv.length&&c.lg==='epl').id;
const old=G.clubs[G.cid];
G.offers=[{cid:old.rv[0],yrs:2}];
applyOffer(G,0);
assert.equal(P.fans,9000);
assert.ok(G.betrayed.includes(old.name));
G.S=runSeason(G);
assert.ok(G.S.m.some(m=>m.opp===old.name&&m.whistles));
G.pend={pts:0};
for(const [id] of STORIES)for(const [,choice] of EV[id].o)assert.ok(choice(G));
assert.equal(STORIES.length,100);
assert.equal(new Set(STORIES.map(row=>row[0])).size,100);
for(let age=16;age<=45;age++){
 const ids=AGE_STORIES.filter(([,,id])=>EV[id].cond({p:{age}}));
 assert.equal(ids.length,10);
}
G.wcode='friends';MP.uid='a';
G.hist=[{y:2026,m:8,rt:6.5}];
MP.wl=[{name:'Adam',uid:'b',marks:[[2026,6,6.1]]},{name:'Jan',uid:'c',marks:[[2026,4,5.1]]}];
const age=G.p.age;
G.p.age=28+G.year-2026;
assert.ok(bronzeCard().includes('Adam'));
assert.ok(!bronzeCard().includes('Jan'));
G.p.age=27;assert.equal(bronzeCard(),'');
G.p.age=34;assert.equal(bronzeCard(),'');
G.p.age=age;
const base={label:'Puchar — Finał',comp:'C',pen:'k-',me:'A',opp:'B',hn:'A',an:'B',gf:1,ga:1,min:90,g:0,gh:1,ga2:1,homeMinutes:[7],awayMinutes:[70]};
G.S={year:2026,m:[base],cup:{won:false,out:'Finał'}};
let saved;
MP.db={shootout:async(code,id,result)=>saved??=result};
liveRender=()=>{};
liveStart(base,'Finał','key');
liveEnd();
assert.ok(LIVE.shooting&&!LIVE.done);
await takeKick(0);
assert.ok(LIVE.done&&!LIVE.shooting);
assert.equal(G.S.cup.won,saved.winner==='A');
const other={...base,me:'B',opp:'A',shootout:null};
G.S={year:2026,m:[other],cup:{}};
await settleKick(other,1);
assert.equal(G.S.cup.won,saved.winner==='B');
assert.notEqual(base.pen,other.pen);
const bench={...base,shootout:null,min:0};
G.S={year:2026,m:[bench],cup:{}};
const originalSync=syncFriends;
syncFriends=()=>['Marek'];
liveStart(bench,'Finał','key');
LIVE.shooting=true;
assert.ok(!kickScreen().includes('data-kick='));
await takeKick(null);
assert.equal(bench.shootout.winner,saved.winner);
assert.ok(LIVE.done);
syncFriends=originalSync;
G.S.nt={};G.S.ntt={};G.ntw={f:['PL','ES']};
resolvePenalty(G,{...base,comp:'N',me:'Polska',opp:'Hiszpania',shootout:null},{winner:'Hiszpania'});
assert.equal(G.ntw.w,'ES');
assert.equal(G.S.nt.won,false);
G.S.eu={code:'CL'};G.euro={};
resolvePenalty(G,{...base,comp:'E',me:old.name,shootout:null},{winner:old.name});
assert.equal(G.euro.cl,old.id);
assert.equal(G.S.eu.won,true);
// Different local perspectives must produce one eligible shooter.
const twins=['Adam #1','Adam #2'].map(name=>({name,pos:'ATT',ovr:90}));
const chosen=new Set();
for(let y=2026;y<2076;y++){
 WS='team';
 const views=twins.map((player,i)=>{
  const season={year:y,myClubName:player.name,hum:{A:[twins[1-i]]}};
  const match=involveShared(season,player,80,80,1,1,32,'A','B',null,'Final',true);
  G.S=season;
  return {...match,eligible:myKick({...match,me:'A'})};
 });
 assert.deepEqual(views[0].kicker,views[1].kicker);
 assert.equal(views.filter(x=>x.eligible).length,views.some(x=>x.min)?1:0);
 if(views[0].kicker)chosen.add(views[0].kicker.name);
}
assert.equal(chosen.size,2);
G.S={year:2026,myClubName:'Adam #1',cup:{}};
const spectator={...base,shootout:null,kicker:{name:'Adam #2',team:'A'}};
liveStart(spectator,'Finał','key');
LIVE.shooting=true;
assert.ok(kickScreen().includes('Adam #2'));
assert.ok(!kickScreen().includes('data-kick='));
await assert.rejects(settleKick(spectator,0),/Wrong shooter/);
await takeKick(null);
assert.equal(spectator.shootout.winner,saved.winner);
const docs=new Map();
MP.db={shootout:async(code,id,result)=>{
 if(!docs.has(id)&&result)docs.set(id,result);
 return docs.get(id);
}};
G.S.myClubName='Adam #2';
const attempt={...spectator,shootout:null};
liveStart(attempt,'Finał','key');
await liveEnd();
assert.ok(kickScreen().includes('data-kick='));
const deadline=LIVE.kickUntil;
await takeKick(2);
assert.equal(attempt.shootout.shooter,'Adam #2');
G.S.myClubName='Adam #1';
const replay={...attempt,shootout:null,kicker:{name:'Adam #1',team:'A'}};
liveStart(replay,'Finał','key');
await liveEnd();
assert.equal(LIVE.kickUntil,deadline);
assert.equal(replay.shootout,attempt.shootout);
assert.ok(LIVE.done);
G.wcode=null;
G.hist=[{y:2026,club:'FC <A>',m:10,g:2,a:1,rt:7.8,ovr:60},{y:2027,club:'FC B',m:0,rt:9}];
retire(G);
const page=retScr();
assert.ok(page.includes('7,80')&&page.includes('FC &lt;A&gt;')&&page.includes('Historia klubów'));
assert.ok(!page.includes('undefined'));
for(let k=0;k<3;k++){
 const draws=[.35,.2,(k+.5)/3];
 const injury=randomInjury(()=>draws.shift(),30);
 assert.equal(injury.name,SHORT_INJURIES[k]);
 assert.equal(injury.d,k+1);
 assert.equal(injury.sv,false);
}
G=newCareer('Jan','GK',{sho:10,def:5},{});
UI.cr.pos='GK';
assert.ok(create().includes('Bramkarz')&&create().includes('Refleks'));
assert.ok(!hub().includes('⚡'));
G.S=runSeason(G);
UI.play={i:G.S.m.length};
assert.ok(playScr().includes('obrony'));
const keeperSum=finishFlow(G);
assert.ok(sumScr().includes('czyste konta'));
assert.ok(keeperSum.st.saves>0&&keeperSum.st.g===0);
assert.ok(keeperSum.pts.lines.some(([t])=>t.startsWith('Obrony')));
retire(G);
assert.ok(retScr().includes('Obrony'));
assert.ok(careerScore(G.career)>careerScore({...G.career,saves:0,clean:0}));
assert.equal(careerScore(careerRecord(G.career,'gk')),careerScore(G.career));
console.log('Penalty, room award, potential, fans, rivalry, ranks and 84 stories OK');
})()
`,ctx).catch(e=>{console.error(e);process.exitCode=1;});
