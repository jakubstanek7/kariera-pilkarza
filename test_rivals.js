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
const records=new Map(),players=new Map();
MP.ok=true;
MP.db={doc:path=>({set:async d=>{if(path.startsWith('wplayers/'))players.set(d.uid,d);}}),
 firstRecord:async(coll,code,id,data)=>{
  assert.equal(coll,'wagers');
  if(data&&!records.has(id))records.set(id,data);
  return records.get(id);
 }};
render=()=>{};
UI.casino=true;
function game(name){
 const g=newCareer(name,'ATT',{},{});g.wcode='room';g.p.money=5000;
 return g;
}
function use(g){
 G=g;MP.uid=g.p.name;mpPublish();MP.wl=Array.from(players.values());
}
const a=game('Jan'),b=game('Adam');
use(b);use(a);
startWager('Adam');
assert.equal(a.p.money,4000);
startWager('Adam');assert.equal(a.p.money,4000);
const first=a.wager.id;
use(b);
assert.match(wagerPanel(),/Przyjmij/);
startWager('Jan',first);await Promise.resolve();await syncWager();
assert.ok(b.wager.accepted);
use(a);await syncWager();assert.ok(a.wager.accepted);
a.p.cs.g=10;
reportWager(a.year);await Promise.resolve();
await new Promise(r=>Promise.resolve().then(r));
use(b);reportWager(b.year);
for(let i=0;i<8;i++)await Promise.resolve();
await syncWager();assert.equal(b.p.money,4000);
use(a);await Promise.all([syncWager(),syncWager()]);assert.equal(a.p.money,6000);
startWager('Adam');assert.ok(!a.wager);
for(const scenario of ['cancel','tie','timeout','retire']){
 a.year++;b.year++;use(b);use(a);
 startWager('Adam');
 const id=a.wager.id;
 if(scenario==='cancel'){
  a.wager.cancel=true;await syncWager();
 }else{
  use(b);startWager('Jan',id);await Promise.resolve();await syncWager();
  use(a);await syncWager();
  if(scenario==='timeout')a.wager.until=0;
  else a.wager.score=20;
  await syncWager();
  use(b);
  if(scenario==='timeout')b.wager.until=0;
  else if(scenario==='retire')b.phase='retired';
  else b.wager.score=20;
  await syncWager();use(a);await syncWager();
 }
 assert.equal(a.p.money,scenario==='retire'?7000:6000);
 assert.equal(a.p.money+b.p.money,10000);
}
use(a);
G.hist=Array.from({length:10},(_,i)=>({y:2026+i,m:40,rt:9,club:'RKS',titles:1,ovr:90}));
G.decades=[{from:2026,to:2035,pool:[]}];
const summary={y:2035,aw:[],ballon:{deferred:true}};
const before=wagerPoints(G);
electDecade(G,summary,[]);
assert.equal(wagerPoints(G),before);
delete summary.ballon.deferred;
electDecade(G,summary,[]);electDecade(G,summary,[]);
assert.equal(wagerPoints(G),before+200+DECADE_XI_POINTS);
retire(G);assert.match(trophyShelf(),/Pomnik/);assert.match(trophyShelf(),/Zastrzeżony numer/);
assert.match(trophyShelf(),/SUPER ZŁOTA PIŁKA/);
assert.equal(careerRecord(G.career,'Jan').superBalls,1);
const overlays=[];
document.body={appendChild:el=>overlays.push(el)};
document.createElement=()=>({querySelector:()=>({}),remove:()=>{}});
document.getElementById=()=>null;
showCareerFilm();
assert.match(overlays[0].innerHTML,/Ostatni gwizdek/);
assert.match(overlays[0].innerHTML,/RKS/);
reviewGoal({hs:2,as:1,ev:[{side:'h',min:88}],match:{}});
assert.match(overlays[1].innerHTML,/GOL UZNANY/);
reviewGoal({hs:0,as:0,ev:[],match:{}},true);
assert.match(overlays[2].innerHTML,/SPALONY/);
const roomGame=game('Jan');
G=roomGame;
recordRivals(G,[{uid:'one',name:'Jan',profile:{points:50}},{uid:'two',name:'Adam',profile:{points:75}}]);
assert.match(rivalTimeline([{uid:'one',name:'Jan',points:80},{uid:'two',name:'Adam',points:76}]),/przejmuje prowadzenie/);
console.log('Wagers, season settlement, refunds, retirement honours and 200 points OK');
})()
`,ctx).catch(e=>{console.error(e);process.exitCode=1;});
