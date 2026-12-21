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
G=newCareer('Player','MID',{},{town:'Trzcianka',sharedStart:true,code:'stages'});
assert.ok(clubOf().rks);
assert.equal(squad(G,clubOf()).filter(p=>p.name==='Jan Felsmann'&&p.pos==='MID').length,1);
UI.screen='game';
// Retirement is offered at any age after the first season and asks first.
assert.ok(!hub().includes('Zakończ karierę'));
{const saved=G;G=JSON.parse(JSON.stringify(G));G.hist=[{y:2026,club:clubOf().name,m:20,g:2,a:3,rt:6.8,ovr:44}];G.p.age=17;
 assert.ok(hub().includes('data-a=quit')&&!hub().includes('data-a=retire'));
 act('quit',{});
 assert.ok(G.phase==='hub'&&hub().includes('data-a=retire'));
 act('stay',{});
 assert.ok(G.phase==='hub'&&!hub().includes('data-a=retire'));
 act('quit',{});act('retire',{});
 assert.equal(G.phase,'retired');
 assert.ok(!UI.quit&&retScr().includes('Podsumowanie kariery'));
 G=saved;}
// Under 22 there is nothing to choose and no extra training points.
for(const age of [16,21]){
 G.p.age=age;
 assert.equal(seasonPlan(G),null);
 assert.equal(planCard(),'');
 act('plan',{k:'pas'});
 assert.equal(G.planChoice,undefined);
}
const sample={sal0:1000,sal:1000,pts:{tot:49,lines:[]},dev:{pas:0,sta:-3}};
const games=Array.from({length:8},()=>({comp:'L',min:80,gf:1,ga:0,r:7.5}));
const start=JSON.stringify(G.p.sk);
G.p.age=21;G.planChoice='pas';
resolvePlan(G,{st:{min:3000}},sample);
assert.equal(JSON.stringify(G.p.sk),start);
assert.equal(sample.plan,undefined);
delete G.planChoice;
G.p.age=22;
resolvePlan(G,{m:games},sample);
assert.equal(sample.planBonus,200);
assert.equal(G.p.money,200);
G.p.age=32;G.planChoice='personal';
resolvePlan(G,{m:games.slice(0,4)},sample);
assert.equal(sample.pts.tot,49);
resolvePlan(G,{m:games},sample);
assert.equal(sample.pts.tot,50);
G.p.age=33;G.planChoice='sta';
resolvePlan(G,{},sample);
assert.equal(sample.dev.sta,-1);
G.S=runSeason(G);
const summary=finishFlow(G);
assert.equal(summary.plan.label,'Kondycja');
assert.equal(G.pend.pts,summary.pts.tot);
G.offers=[{cid:G.cid,yrs:1}];applyOffer(G,0);
assert.equal(G.planChoice,undefined);
MP.uid='me';
const past={name:'Past',uid:'other',careerId:'saved',world:G.wcode,ret:true,club:'RKS',g:22};
MP.finished=[past];MP.results=[past];
archive.records.set('saved',careerRecord(past,'other'));
assert.equal(roomHistory().length,1);
assert.ok(!worldRank().includes('Past')&&!roomRank().includes('Past'));
retire(G);
assert.ok(roomCmp().includes('Past')&&winnerCard().includes('Past')&&worldRank().includes('Past'));
MP.finished=[];
assert.ok(roomCmp().includes('Past')&&roomRank().includes('Past'));
G=newCareer('Jan','MID',{},{town:'Trzcianka',sharedStart:true});
const season={year:2026,st:{g:6},m:[]};
for(const age of [21,33]){
 G.p.age=age;
 assert.deepEqual(offerPrime(G,season,['camp']),['camp']);
}
G.p.age=22;
const firstEvents=offerPrime(G,season,pickEvents(G,season));
assert.equal(firstEvents[0],'rksPay');
assert.ok(EV[firstEvents.at(-1)].prime);
assert.notEqual(offerPrime(G,season,[])[0],firstEvents.at(-1));
G.p.age=32;
G.ev=['primePass','primeCup'];G.pend={pts:7};toEvents();
act('evo',{i:1});
G=loadN(UI.slot);
assert.equal(G.primeGoal,'primePass');
assert.ok(evScr().includes('Wyzwanie przyjęte'));
act('evo',{i:0});
assert.equal(G.pend.pts,7);
act('evn',{});
assert.equal(loadN(UI.slot).ev[0],'primeCup');
act('evo',{i:0});act('evn',{});
assert.equal(G.pend.pts,8);
G.p.age=33;
const results={sal0:10000,sal:10000};
const matches=Array.from({length:7},()=>({min:60,a:2}));
assert.ok(primeCard('primePass',matches.slice(0,2)).includes('2 / 7'));
assert.equal(primeProgress(PRIME.primePass,[{min:0,a:1}]),0);
settlePrime(G,{year:2027,m:matches},results);
assert.equal(results.sal,11500);
assert.ok(primeShelf().includes(PRIME.primePass.prize));
settlePrime(G,{year:2027,m:matches},results);
assert.equal(results.sal,11500);
G.primeGoal='primePass';
settlePrime(G,{year:2028,m:matches.slice(0,6)},results);
assert.equal(results.prime.won,false);
assert.equal(results.sal,11500);
assert.equal(G.primeWins.primePass,2027);
for(const pos of ['ATT','MID','DEF']){
 G=newCareer('Scout',pos,{},{});G.p.ovr=87;
 for(const age of [27,34]){
  G.p.age=age;assert.equal(scoutCard(),'');
 }
 for(const age of [28,33]){
  G.p.age=age;
  const clubs=scoutOptions(G);
  assert.equal(new Set(clubs.map(x=>x.cid)).size,3);
  assert.equal(clubs[2].goal,pos);
  assert.ok(clubs.every(o=>o.cid!==G.cid));
  assert.deepEqual(scoutOptions(G),clubs);
 }
 const target=scoutOptions(G)[2];
 act('scout',{cid:String(target.cid)});
 assert.equal(loadN(UI.slot).scoutChoice,target.cid);
 G.S=runSeason(G);
 assert.equal(G.S.scout.cid,target.cid);
 const matches=Array.from({length:15},()=>({g:1,a:1,min:90,r:8,ga:0}));
 assert.equal(scoutProgress(target,matches.slice(0,2)),2);
 assert.equal(scoutProgress(target,[{min:0,g:2,a:2}]),0);
 G.S.m=matches;
 const sum=finishSeason(G,G.S);
 assert.ok(sum.scout.won);
 G.offers=genOffers(G);
 assert.equal(G.offers.filter(o=>o.cid===target.cid).length,1);
 const deal=G.offers[1];
 assert.equal(deal.cid,target.cid);
 assert.equal(deal.signBonus,Math.round(deal.sal*.15));
 assert.ok(offScr().includes('Premia za podpis'));
 const cash=G.p.money;
 const stay=JSON.parse(JSON.stringify(G));applyOffer(stay,0);
 assert.equal(stay.p.money,cash);
 sum.scout.won=false;
 assert.ok(!genOffers(G).some(o=>o.signBonus));
 applyOffer(G,1);
 assert.equal(G.p.money,cash+deal.signBonus);
 assert.ok(scoutShelf().includes('Kontrakty od agenta'));
 assert.equal(G.scoutChoice,undefined);
 assert.equal(scoutCard(),'');
}
console.log('Agent contracts, age gates, positions and bonuses OK');
console.log('Prime events, resume, progress, reward and trophy OK');
console.log('RKS, stage choices and retirement archive OK');
`,ctx);
