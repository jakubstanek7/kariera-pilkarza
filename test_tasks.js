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
 [[51,52,55],false],[[51,52,55,61],false],
 [[51,52,55,60],true],[[1,51,52,55,59],true]
])assert.equal(qualifies('lewy9',{g:goalMinutes.length,goalMinutes}),expected);
assert.equal(qualifies('lewy9',{g:3,gf:5,goalMinutes:[1,2,3,4,5]}),false);
const semi={label:'Liga Mistrzów — Półfinał',comp:'E',opp:'Real Madrid',g:4};
assert.ok(qualifies('lewyreal',semi));assert.ok(qualifies('lewyreal',{...semi,opp:'FC Barcelona'}));
for(const change of [{g:3},{label:'Liga Mistrzów — Finał'}])
 assert.ok(!qualifies('lewyreal',{...semi,...change}));
const final={comp:'E',label:'Liga Mistrzów — Finał',home:false,min:90,gf:3,ga:3,pen:'k+',homeMinutes:[1,39,44],awayMinutes:[60,54,56]};
assert.ok(qualifies('istanbul',final));
assert.ok(!qualifies('istanbul',{...final,homeMinutes:[1,60,70],awayMinutes:[20,54,56]}));
assert.ok(!qualifies('istanbul',{...final,pen:'k-'}));assert.ok(!qualifies('istanbul',{...final,label:'Liga Europy — Finał'}));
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
// The album: every task sits on exactly one page, has its own picture and a possible check.
const paged=PAGES.flatMap(p=>p.tasks);assert.ok(paged.every(Boolean));assert.equal(paged.length,TASKS.length);assert.equal(new Set(paged).size,TASKS.length);
for(const t of TASKS){assert.ok(STICKER_ART[t.id],t.id);assert.ok(t.t&&t.d&&t.l&&LVL[t.lv],t.id);assert.ok(t.p?t.goal>1&&!t.ok:t.ok,t.id);}
assert.equal(Object.keys(STICKER_ART).length,TASKS.length);
// Match timelines
const cl=(ours,theirs,more)=>({comp:'E',label:'Liga Mistrzów — Finał',home:true,min:90,gf:ours.length,ga:theirs.length,homeMinutes:ours,awayMinutes:theirs,...more});
assert.ok(qualifies('camp99',cl([90,90],[6])));assert.ok(!qualifies('camp99',cl([50,90],[6])));assert.ok(!qualifies('camp99',cl([90],[6],{pen:'k+'})));
assert.ok(qualifies('camp99',cl([6],[90,90],{home:false,gf:2,ga:1})));
assert.ok(qualifies('remont',cl([50,60,70],[10,20])));assert.ok(!qualifies('remont',cl([15,60,70],[10,20])));
assert.ok(qualifies('drogba12',cl([88],[83],{g:1,pen:'k+'})));assert.ok(!qualifies('drogba12',cl([88],[83],{g:1,pen:'k-'})));
const guard=(id,pos,ms)=>TASK[id].ok({pos,ms}),zero=n=>Array.from({length:n},()=>({comp:'L',min:90,ga:0}));
assert.ok(guard('sar','GK',zero(6)));assert.ok(!guard('sar','ATT',zero(6)));assert.ok(!guard('sar','DEF',[...zero(5),{comp:'L',min:90,ga:1},...zero(5)]));
// A season pays out one pack; the owner is remembered and nothing is handed out twice.
G.tasks={};localStorage.setItem(KEY+'-tasks-v'+TASK_VERSION,'{}');UI.celeb=[];
G.S.m=[{slot:0,g:3,min:90,comp:'L',gf:3,ga:0,homeMinutes:[1,2,3],awayMinutes:[]}];
const season={y:2027,st:{g:3,m:1,rn:1},tro:[{t:'Puchar Polski'}],cup:{won:true},pos:1};
checkTasks(season);assert.equal(UI.celeb.length,1);assert.ok(['first','hat1','cup1'].every(k=>UI.celeb[0].pack.includes(k)));
assert.equal(tGet().hat1.n,'Jan');assert.ok(packWindow(UI.celeb[0]).includes('Nowe naklejki'));UI.celeb=[];G.tasks={};checkTasks(season);assert.equal(UI.celeb.length,0);
// Daily challenges and the streak
assert.ok(DAILY.includes(dailyTask()));assert.equal(new Set(DAILY.map(t=>t.id)).size,DAILY.length);
const ago=n=>'daily:'+dayKey(new Date(new Date().setHours(12)-n*864e5));
assert.equal(dailyStreak({}),0);assert.equal(dailyStreak({[ago(1)]:1,[ago(2)]:1}),2);assert.equal(dailyStreak({[ago(0)]:1,[ago(1)]:1,[ago(3)]:1}),2);
// Progress, screens and the way in and out
G.hist=Array.from({length:6},(_,i)=>({y:2028+i,club:'Lech',g:70,a:2,m:30,lg:'x'}));assert.ok(nearTasks().length===3&&nearTasks(20).some(x=>x.t.id==='oneclub'));
const all=tGet();all.wembley=1;all.lewy9={n:'<b>x',num:9,y:2030,club:'<i>',age:20};tSet(all);
UI.screen='game';render=()=>{};act('tasksopen',{});assert.equal(UI.screen,'tasks');act('albumpage',{k:'pl'});const html=tasksScr();
assert.ok(html.includes('Polskie legendy')&&html.includes('data-k=lewy9')&&!html.includes('<b>x'));act('taskback',{});assert.equal(UI.screen,'game');
assert.ok(albumRow().includes('data-a=tasksopen')&&home().includes('data-a=tasksopen'));
globalThis.passed=true;
`,ctx);

assert.ok(ctx.passed);console.log('Task album, daily challenges and save migration OK');
