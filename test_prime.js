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
G=newCareer('Jan Kowal','ATT',{},{});
const p=G.p;
Object.assign(p,{age:32,ovr:92});
p.sk.sho=99;p.sk.pas=97;
lockStyle(p);
assert.equal(p.styleSkill,'sho');assert.ok(!p.secondSkill);
p.ovr=93;lockStyle(p);assert.equal(p.secondSkill,'pas');
p.sk.dri=99;lockStyle(p);assert.equal(p.secondSkill,'pas');
G.S=runSeason(G);
G.sum=finishFlow(G);
p.ovr=93;
G.offers=genOffers(G);
const idx=G.offers.findIndex(x=>x.mega);
assert.ok(idx>=0);
assert.ok(G.offers.some(x=>x.lastCL));
assert.match(offScr(),/Kontrakt życia/);
G.offers[idx].tip=true;
applyOffer(G,idx);
const old=G.cid;
G.S=runSeason(G);
assert.ok(G.S.tip);
G.S.st.m=G.S.st.rn=30;G.S.st.rs=G.S.st.rn*8;
const bonus=G.deal.bonus;
G.sum=finishFlow(G);
assert.equal(G.sum.deal,bonus);
assert.equal(G.deal,undefined);
G.cid=G.firstClub;assert.ok(!runSeason(G).tip);
G.cid=old;assert.ok(runSeason(G).tip);
for(const [pos,o] of Object.entries({GK:{saves:4},ATT:{g:1},MID:{a:1},DEF:{cs:true}})){
 assert.ok(assistantTrigger(pos,o));assert.ok(!assistantTrigger(pos,{}));
}
const clubs=G.clubs.filter(c=>c.s0>=80);
const room=clubs.slice(0,4).map((c,i)=>({club:c.name,uid:String(i),name:'P'+i,ovr:90,profile:{age:30,points:300-i},self:i===0}));
const ss={m:room.slice(1).map(x=>({me:room[0].club,opp:x.club,comp:'L'}))};
room[1].profile.age=34;
markDuels(G,ss,room);
assert.ok(!ss.m[0].duel&&ss.m[1].duel&&!ss.m[2].duel);
assert.match(duelCard(ss.m[1].duel),/P2/);
G.hist=[];G.decadePool={};
for(let i=0;i<10;i++){
 G.hist.push({club:'RKS',m:39,rt:8.5,titles:1,y:2026+i});
 recordDecade(G,{y:2026+i});
 if(i<9)assert.ok(!G.decades);
}
const d=G.decades[0];assert.equal(d.xi.length,11);assert.ok(d.xi.some(x=>x.self));
assert.match(decadeCard(d),/Jedenastka dekady/);
assert.match(shirtCard(honourShirt(G)),/numer 9/);
G.wcode='TEST';G.decades[0].pool=d.xi.filter(x=>!x.human);
const awards={y:d.to,ballon:{}};
electDecade(G,awards,[{name:'Adam',pos:'GK',marks:seasonMarks(G)}]);
assert.ok(awards.decade.xi.some(x=>x.human&&x.name==='Adam'));
assert.equal(awards.decade.xi.length,11);
G.hist.length=7;assert.equal(honourShirt(G),null);
const defender={min:90,r:7,g:0,a:0,cs:true,baseRating:7,me:'B',opp:'A',pen:'k-',label:'Puchar — Finał',comp:'C',gf:0,ga:0,gh:0,ga2:0,hn:'A',an:'B',awayMinutes:[],homeMinutes:[]};
const stats={st:{cs:1,rs:7.3},tip:true,cup:{}};
applyRatingBonuses(stats,{pos:'DEF'},defender,0,0,'C',stats.st);
assert.equal(defender.r,7.3);
resolvePenalty({S:stats,p:{name:'B',pos:'DEF'}},defender,{team:'A',winner:'A',shooter:'A',moment:{goal:1,pos:'ATT'}});
assert.equal(defender.r,7);assert.equal(stats.st.rs,7);
const game=(me,pos)=>({p:{name:me,pos},S:{st:{g:0,a:0,saves:0,cs:1,rs:7},cup:{}}});
const fixture=me=>({me,opp:me==='A'?'B':'A',min:90,r:7,cs:true,g:0,a:0,saves:0,comp:'C',label:'Puchar — Finał',hn:'A',an:'B',gh:0,ga2:0,gf:0,ga:0,pen:'k+',goalMinutes:[],homeMinutes:[],awayMinutes:[]});
for(const pos of ['ATT','MID','DEF','GK'])for(const goal of [-1,0,1]){
 const result={team:'A',winner:goal<0?'B':'A',moment:{pos,goal},shooter:'A'};
 const a=game('A',pos),b=game('B','GK'),x=fixture('A'),y=fixture('B');
 resolvePenalty(a,x,result);resolvePenalty(b,y,result);resolvePenalty(a,x,result);
 assert.equal(x.gf,y.ga);assert.equal(x.ga,y.gf);assert.equal(x.gh,y.gh);
 assert.equal(a.S.cup.won,!b.S.cup.won);
 assert.equal(a.S.st.g,Number(pos==='ATT'&&goal===1));
 assert.equal(a.S.st.a,Number(pos==='MID'&&goal===1));
 assert.equal(a.S.st.saves,Number(pos==='GK'&&goal>=0));
 assert.equal(b.S.st.cs,Number(goal!==1));
}
G=newCareer('A','MID',{},{});G.p.age=30;
G.S={year:2039,st:{a:0,rs:7},cup:{}};
const m={...fixture('A'),lastMinute:true};
document.getElementById=()=>({dataset:{}});
liveStart(m,'Finał','key');liveEnd();
assert.doesNotMatch(kickScreen(),/Podaj do napastnika/);
assert.match(kickScreen(),/Strzel sam/);
assert.match(kickScreen(),/Graj na czas/);
const lineup=['DEF','MID','ATT','GK'].map(pos=>({team:pos==='GK'?'B':'A',pos,ovr:90,name:pos}));
// Every branch of a shortened move must use only participants in the match.
for(let mask=1;mask<16;mask++){
 const players=lineup.filter((_,i)=>mask&(1<<i));
 function visit(moves){
  assert.ok(moves.length<=5);
  const s=finalSequence(players,mask===8?'B':'A',mask===8?'A':'B','short',moves);
  for(const person of [s.actor,s.scorer,s.assist,s.save])if(person)assert.ok(players.includes(person));
  if(!s.actor)return;
  assert.ok(s.options.some(o=>o.id===s.auto));
  if(s.role==='MID')assert.equal(s.options.some(o=>o.id===1),!!(mask&4));
  for(const opt of s.options)visit([...moves,opt.id]);
 }
 visit([]);
}
let wins=0,stops=0;
for(let i=0;i<500;i++){
 const turn=moves=>finalSequence(lineup,'A','B',String(i),moves);
 if(turn([1]).actor){
  assert.equal(turn([0]).goal,0);
  stops++;
  const direct=moves=>finalSequence([lineup[0],lineup[2]],'A','B',String(i),moves);
  assert.equal(direct([1]).actor.name,'ATT');
  assert.equal(direct([1,0]).actor,undefined);
  if(direct([1,0]).goal)assert.equal(direct([1,0]).assist.name,'DEF');
  assert.equal(turn([1]).actor.name,'MID');
  assert.equal(turn([1,0]).goal,0);
  assert.equal(turn([1,2]).actor.name,'MID');
  assert.equal(turn([1,1]).actor.name,'ATT');
  assert.equal(turn([1,1,0]).actor.name,'GK');
  assert.equal(turn([1,1,0,0]).save.name,'GK');
  const goal=turn([1,1,0,1]);
  if(goal.goal){
   wins++;
   assert.equal(goal.assist.name,'MID');assert.equal(goal.scorer.name,'ATT');
   const mid=game('A','MID'),att=game('A','ATT'),gk=game('B','GK');
   mid.p.name='MID';att.p.name='ATT';gk.p.name='GK';
   const result={team:'A',winner:'A',shooter:'ATT',moment:goal};
   for(const g of [mid,att,gk])resolvePenalty(g,fixture(g===gk?'B':'A'),result);
   assert.equal(mid.S.st.a,1);assert.equal(att.S.st.g,1);assert.equal(gk.S.st.cs,0);
  }
 }else assert.equal(turn([1]).actor,undefined);
}
assert.ok(stops>200&&stops<300&&wins>0);
await takeKick(0);if(!LIVE.done)await takeKick(1);
assert.ok(LIVE.done&&m.shootout.moment);
console.log('Prime, decade XI, assistant, contracts, retired shirt, shared final OK');
})()
`,ctx).catch(e=>{console.error(e);process.exitCode=1;});
