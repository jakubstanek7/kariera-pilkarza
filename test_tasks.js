const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
const qualifies=(id,m)=>TASKS.find(t=>t.id===id).ok({ms:[m]});
for(const [goalMinutes,expected] of [
 [[51,52,55,57],false],[[51,52,55,57,61],false],
 [[51,52,55,57,60],true],[[1,51,52,55,57,59],true]
])assert.equal(qualifies('lewy9',{g:goalMinutes.length,goalMinutes}),expected);
assert.equal(qualifies('lewy9',{g:4,gf:5,goalMinutes:[1,2,3,4,5]}),false);
const semi={label:'Liga Mistrzów — Półfinał',comp:'E',opp:'Real Madrid',g:4};
assert.ok(qualifies('lewyreal',semi));
for(const change of [{opp:'FC Barcelona'},{g:3},{label:'Liga Mistrzów — Finał'}])
 assert.ok(!qualifies('lewyreal',{...semi,...change}));
const final={comp:'E',label:'Liga Mistrzów — Finał',home:false,min:90,gf:3,ga:3,pen:'k+',homeMinutes:[1,39,44],awayMinutes:[60,54,56]};
assert.ok(qualifies('istanbul',final));
assert.ok(!qualifies('istanbul',{...final,homeMinutes:[1,39,46]}));
assert.ok(!qualifies('istanbul',{...final,awayMinutes:[61,54,56]}));
G=newCareer('Jan','ATT',{},{code:'tasks'});
G.tasks={lewy9:2025};G.goal='lewy9';G.p.money=123;G.hist=[{y:2025,g:999,m:30}];
G.cab=Array.from({length:5},(_,i)=>({y:2025-i,t:'ZŁOTA PIŁKA'}));
localStorage.removeItem(KEY+'-task-version');
localStorage.setItem(KEY+'-tasks','{"lewy9":1,"daily:old":1}');
for(const n of [1,2,3])localStorage.setItem(sk(n),JSON.stringify({...G,S:n===3?{}:null}));
migrateTasks();
for(const n of [1,2,3]){
 const old=loadN(n);
 assert.deepEqual(old.tasks,{});assert.equal(old.p.money,123);assert.equal(old.cab.length,5);
 assert.equal(old.taskFrom,n===3?2027:2026);
}
assert.deepEqual(tGet(),{});
G=loadN(1);
G.S=runSeason(G);
for(const m of G.S.m)assert.equal(m.goalMinutes.length,m.g);
G.S.m=[{slot:0,g:46},{slot:G.S.rr-1,g:45}];
G.hist.push({y:2026,g:91,m:2});
checkTasks({y:2026,st:{g:91}},true);
assert.ok(tGet().first);
for(const k of ['messi91','balls5','g800','lewy9'])assert.ok(!tGet()[k]);
G.hist.push({y:2027,g:46,m:1});
G.S.m=[{slot:0,g:46}];
checkTasks({y:2027,st:{g:46}},true);
assert.ok(tGet().messi91);
localStorage.setItem(sk(1),JSON.stringify(G));
migrateTasks();
assert.ok(tGet().first&&loadN(1).tasks.first);
console.log('Legendary tasks and one-time save migration OK');
`,ctx);
