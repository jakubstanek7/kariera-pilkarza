const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({noop,assert,console,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
G=newCareer('Kamil','ATT',{},{town:'Trzcianka',sharedStart:true});
UI.screen='game';G.p.money=5000000;
act('shop',{});
assert.ok(shopScr().includes('Wpływy z reklam'));
act('buy',{k:'car1'});
assert.ok(G.items.car1&&shopScr().includes('Kupione'));
act('services',{i:'1'});
assert.ok(shopScr().includes('Pakiet na sezon'));
act('subscribe',{k:'diet'});
assert.ok(shopScr().includes('✓ Aktywne'));
UI.sub=null;
G.S=runSeason(G);G.phase='playing';G.wcode='room';
let listener;
MP.uid='me';MP.room={on:(ev,cb)=>listener=cb,emit:noop};
G.S.cursor=2;startPlay();assert.equal(UI.play.i,2);
const m=G.S.m[2];
G.ghosts=[{name:'Adam',uid:'a',club:m.opp,t:Date.now(),y:G.year,my:G.year-1,phase:'hub'}];
assert.ok(syncFriends(m).includes('Adam'));
G.ghosts[0].phase='summary';
assert.ok(!syncFriends(m).includes('Adam'));
listener({uid:'a',go:true,k:mkey(m),at:Date.now()+1000});
syncRender=noop;
syncWait(m,'Test',['Adam']);
assert.equal(SYNC.go,true);
Object.assign(LIVE,{done:true,match:m});
document.getElementById=()=>null;
liveClose();
assert.equal(loadN(UI.slot).S.cursor,3);
startPlay();assert.equal(UI.play.i,3);
G.ghosts=[];
const sum=finishFlow(G,true);G.phase='summary';
MP.wl=[{uid:'a',name:'Anna',t:Date.now(),y:sum.y},{uid:'b',name:'Ola',t:Date.now(),by:sum.y}];
ballonStart(sum);
const page=sumScr();
assert.ok(page.includes('Gotowi 2 / 3')&&page.includes('Anna')&&page.includes('✓ Ty · Ola'));
assert.ok(!page.includes('undefined')&&!page.includes('NaN'));
assert.ok(page.indexOf('galaWait')<page.indexOf('Twoje liczby'));
console.log('Shop, resume, shared kickoff and season recap OK');
`,ctx);
