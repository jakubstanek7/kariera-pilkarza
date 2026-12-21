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
G=newCareer('Kamil','ATT',{},{town:'Trzcianka',sharedStart:true});
const first=G.cid;
assert.ok(G.clubs[first].rks);
const legacy=JSON.parse(JSON.stringify(G));
legacy.clubs=legacy.clubs.filter(c=>c.lg!=='sa');
delete legacy.firstClub;
legacy.hist=[{club:G.clubs[first].name,y:2026,g:6,m:13,a:1,rt:7,pos:4}];
localStorage.setItem(sk(2),JSON.stringify(legacy));
act('cont',{n:2});
assert.equal(rootsClub(G).id,first);
assert.equal(G.clubs.filter(c=>c.lg==='sa').length,12);
UI.sel.lg='sa';assert.ok(clubScr().includes('Al-Hilal'));
G.firstClub=first;
const original=G.clubs.filter(c=>c.lg!=='sa');
addSaudi(original);addSaudi(original);
assert.deepEqual(original,G.clubs);
assert.equal(original.filter(c=>c.lg==='sa').length,12);
UI.screen='game';
assert.ok(!/data-a=xfer|data-a=xcut/.test(hub()));
assert.ok(!styleCard().includes('data-a=style'));
for(const pos of Object.keys(POS)){
 const p={age:16,pos,style:1,sk:baseSkills(pos,{})};
 assert.equal(styleKey(p),POS[pos].key[0]);
 for(const [key,style] of Object.entries(pos==='GK'?GK_STYLES:PLAY_STYLES)){
  p.sk[key]=90;
  assert.equal(playStyle(p)[0],style[0]);
  assert.ok(playStyle(p)[2]({a:1,g:1,min:90,cs:true,r:8,saves:5},2,0));
  assert.ok(!playStyle(p)[2]({a:0,g:0,min:20,cs:false,r:6,saves:0},0,1));
  p.sk[key]=40;
 }
}
G.cid=G.clubs.find(c=>c.lg==='epl').id;
G.p.age=29;G.p.ovr=88;
for(const k of Object.keys(G.p.sk))G.p.sk[k]=88;
G.S=runSeason(G);
finishSeason(G,G.S);
assert.ok(!genOffers(G).some(o=>G.clubs[o.cid].lg==='sa'));
G.p.age=30;
G.offers=genOffers(G);
const idx=G.offers.findIndex(o=>o.fortune);
assert.ok(idx>0);
assert.ok(G.offers[idx].sal>10000000);
assert.ok(offScr().includes('Arabska fortuna'));
applyOffer(G,idx);
assert.equal(clubOf().lg,'sa');
assert.ok(sportPaper().includes('zmienia barwy'));
G.S=runSeason(G);
assert.equal(G.S.m.filter(m=>m.comp==='L').length,22);
assert.equal(G.S.eu,null);
assert.ok(G.S.m.some(m=>m.comp==='C'&&m.label.includes('Puchar Króla')));
const sum=finishSeason(G,G.S);
assert.ok(sum.sal0>10000000);
G.p.age=33;
G.offers=genOffers(G);
const homecoming=G.offers.findIndex(o=>o.roots);
assert.ok(homecoming>0);
assert.equal(G.offers[homecoming].cid,first);
applyOffer(G,homecoming);
assert.equal(G.cid,first);
MP.wl=[{uid:'other',name:'<Test>',club:'Club',press:{m:11,g:22,year:2028,club:'Club',record:true}},{uid:'old',name:'Invisible',ret:true,press:{}}];
assert.ok(sportPaper().includes('&lt;Test&gt;'));
assert.ok(!sportPaper().includes('Invisible'));
const before=JSON.stringify(G.p.cs);
retire(G);
assert.equal(G.S,null);
assert.equal(G.farewell.team.length,10);
assert.equal(G.farewell.rivals.length,11);
assert.ok(farewellCard().includes('data-a=farewell'));
liveRender=()=>{};
act('farewell',{});
assert.equal(LIVE.ev.length,G.farewell.gf+G.farewell.ga);
assert.equal(LIVE.ev.filter(e=>e.who.includes('(TY)')).length,G.farewell.g);
assert.equal(JSON.stringify(G.p.cs),before);
const academy=newCareer('Junior','DEF',{},{acad:'Legia Warszawa'});
assert.equal(rootsClub(academy).name,'Legia Warszawa');
const players=['One','Two'].map((name,i)=>({name,club:'Al-Nassr',ovr:85,pos:'ATT',self:false}));
const shared=players.map((x,i)=>{
 const g=newCareer(x.name,x.pos,{},{code:'SaudiRoom'});
 g.cid=g.clubs.find(c=>c.name===x.club).id;
 Object.assign(g.p,{ovr:x.ovr,style:i,age:31});
 return runSeason(g,null,null,players.map((p,j)=>({...p,self:i===j})));
});
assert.deepEqual(shared[0].m.map(x=>[x.gf,x.ga,x.opp]),shared[1].m.map(x=>[x.gf,x.ga,x.opp]));
shared[0].m.forEach((m,i)=>assert.equal(m.g,shared[1].m[i].mg?.One?.g||0));
console.log('Styles, Saudi season, homecoming, sports paper and farewell OK');
`,ctx);
