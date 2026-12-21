const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
const renderGala=revealRender;
revealRender=()=>{};
const great={min:3150,cs:18,saves:128};
const keeper=(best,st=great,avg=7.1,ovr=90,league=LGBY.epl)=>keeperBallonScore(ovr,st,avg,league,best,0);
assert.ok(keeper(97)>97);
assert.ok(keeper(104)<104);
assert.equal(keeper(97),keeper(104));
for(const [field,value] of [['min',2699],['cs',14],['saves',109]]){
 assert.ok(keeperBallonScore(99,{...great,[field]:value},7.5,LGBY.epl,97,11.5)<97);
}
assert.ok(keeper(97,great,6.89,99)<97);
assert.ok(keeper(97,great,7.5,85)<97);
assert.ok(keeper(97,great,7.5,99,LGBY.ekl)<97);
assert.ok(keeper(97,{min:2700,cs:15,saves:110},6.9)>97);

for(const place of [1,2,3,6]){
 G=newCareer('Test','ATT',{},{code:'awards'});
 G.p.ovr=90;G.S=runSeason(G);G.phase='summary';
 const s=finishFlow(G,true);
 G.p.ovr=90;
 s.ballon.base=Array.from({length:12},(_,i)=>({name:'Player'+i,club:'Club',score:100-i,you:i===place-1}));
 MP.wl=[{uid:'other',t:Date.now(),name:'Friend',y:G.year}];
 ballonStart(s);
 assert.ok(s.ballon.pending);
 const hidden=()=>assert.doesNotMatch(sumScr(),/Złota Piłka — miejsce|ZŁOTA PIŁKA|Złota Piłka trafia do|Player0/);
 hidden();
 save();G=loadN(1);resumeBallon();hidden();
 ballonFinal(G.sum);
 if(place<=5){
   assert.ok(RV.on);hidden();
   G=loadN(1);resumeBallon();hidden();
   RV.on=false;publishBallon(G.sum);
 }
 publishBallon(G.sum);
 assert.equal(G.p.balls,place===1?1:0);
 assert.equal(G.rank.findIndex(c=>c.you)+1,place);
 if(place===2||place===3)assert.ok(sumScr().includes('Złota Piłka — miejsce '+place+'.'));
 if(place!==1)assert.ok(sumScr().includes('Złota Piłka trafia do Player0'));
}

G=newCareer('Adam','MID',{},{code:'awards'});
G.S=runSeason(G);G.phase='summary';
const summary=finishFlow(G,true),year=summary.y;
G.hist=[{y:year,m:12,rt:6.25}];
summary.ballon.base=Array.from({length:10},(_,i)=>({name:'Gold'+i,score:105-i,you:i===8,club:'FC'}));
MP.uid='a';
MP.wl=[
 {uid:'b',world:'awards',name:'Ela',by:year,t:Date.now(),marks:[[year,5,6.25]]},
 {uid:'c',name:'Bench',by:year,t:Date.now(),marks:[[year,4,4.5]]},
 {uid:'d',name:'Old',marks:[[year-1,12,4.8]]},
 {uid:'e',name:'Retired',ret:true,marks:[[year,12,5]]},
 {uid:'f',world:'elsewhere',name:'Other',marks:[[year,12,5]]}
];
assert.equal(bronzeResult(year-1),null);
const screen={innerHTML:'',remove(){}};
document.getElementById=()=>screen;
revealRender=renderGala;
ballonStart(summary);
assert.ok(!bronzeCard().includes('Ela'));
ballonFinal(summary);
assert.deepEqual(RV.bronze.names,['Adam','Ela']);
assert.ok(screen.innerHTML.includes('Brązowa Piłka')&&screen.innerHTML.includes('6,25'));
assert.ok(!screen.innerHTML.includes('Gold0'));
G=loadN(1);resumeBallon();
assert.ok(RV.bronze);
advanceGala();
assert.ok(!RV.bronze&&RV.on&&G.sum.ballon.deferred);
G=loadN(1);resumeBallon();
assert.ok(!RV.bronze&&!screen.innerHTML.includes('Brązowa Piłka'));
RV.i=5;revealRender();
assert.ok(screen.innerHTML.includes('Gold0'));
advanceGala();
assert.ok(!G.sum.ballon.deferred&&sumScr().includes('Brązowa Piłka'));
assert.equal(G.p.balls,0);
`,ctx);
console.log('Ballon reveal OK');
