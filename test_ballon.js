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
G.p.age=30;
summary.ballon.base=Array.from({length:10},(_,i)=>({name:'Gold'+i,score:105-i,you:i===3,club:'FC'}));
MP.uid='a';
MP.wl=[
 {uid:'b',world:'awards',name:'Ela',by:year,t:Date.now(),marks:[[year,5,6.25]]},
 {uid:'c',name:'Bench',by:year,t:Date.now(),marks:[[year,4,4.5]]},
 {uid:'d',name:'Old',marks:[[year-1,12,4.8]]},
 {uid:'e',name:'Retired',ret:true,marks:[[year,12,5]]},
 {uid:'f',world:'elsewhere',name:'Other',marks:[[year,12,5]]}
];
assert.equal(bronzeResult(year-1),null);
for(const [age,given] of [[27,false],[28,true],[33,true],[34,false]]){
 G.p.age=age;assert.equal(!!bronzeResult(year),given,String(age));
}
G.p.age=30;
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

// Outside the top five there is no Golden Ball ceremony, even if a friend made it.
for(const [age,bronze] of [[30,true],[22,false]]){
 G=newCareer('Adam','MID',{},{code:'awards'});
 G.S=runSeason(G);G.phase='summary';
 const s=finishFlow(G,true);
 G.hist=[{y:s.y,m:12,rt:6.25}];G.p.age=age;
 s.ballon.base=Array.from({length:10},(_,i)=>({name:'Gold'+i,score:105-i,you:i===5,club:'FC'}));
 MP.wl=[{uid:'b',world:'awards',name:'Ela',club:'FC',by:s.y,bscore:200,t:Date.now(),marks:[[s.y,5,6.5]]}];
 ballonFinal(s);
 assert.equal(!!RV.on,bronze);
 if(bronze){
  assert.match(screen.innerHTML,/Dalej →/);
  assert.doesNotMatch(screen.innerHTML,/Przejdź do Złotej/);
  advanceGala();
 }
 assert.ok(!RV.on&&!s.ballon.deferred);
 assert.doesNotMatch(sumScr(),/Plebiscyt Złotej Piłki/);
 assert.equal(sumScr().includes('Brązowa Piłka'),bronze);
}

for(const place of [1,8]){
 G=newCareer('Mistrz','ATT',{},{});
 G.S=runSeason(G);G.phase='summary';
 const sum=finishFlow(G,true);
 G.hist=Array.from({length:10},(_,i)=>({y:sum.y-9+i,m:40,rt:9}));
 G.decades=[{from:sum.y-9,to:sum.y,pool:Array.from({length:10},(_,i)=>({name:'Finalista'+i,pos:i<2?'ATT':i<5?'MID':i<9?'DEF':'GK',score:90-i}))}];
 sum.decade={from:sum.y-9,to:sum.y,xi:[]};
 sum.ballon.base=Array.from({length:10},(_,i)=>({name:'Roczny'+i,score:105-i,you:i===place-1,club:'FC'}));
 ballonFinal(sum);
 if(place===1){
  assert.ok(!RV.decade);
  revealPlaces('all');assert.match(screen.innerHTML,/Przejdź do Super/);
  advanceGala();
 }
 assert.ok(RV.on&&RV.decade);
 assert.match(screen.innerHTML,/Super Złota Piłka/);
 assert.doesNotMatch(screen.innerHTML,/Mistrz|Finalista/);
 assert.doesNotMatch(sumScr(),/Jedenastka dekady/);
 revealPlaces('next');
 assert.match(screen.innerHTML,/Finalista3/);
 assert.doesNotMatch(screen.innerHTML,/Mistrz/);
 G=loadN(1);resumeBallon();
 assert.ok(RV.decade);assert.equal(RV.i,1);
 assert.ok(!G.p.superBalls&&!G.sum.decade.superBall);
 revealPlaces('all');
 assert.match(screen.innerHTML,/Mistrz/);
 advanceGala();
 assert.ok(RV.xi&&RV.on);
 assert.match(screen.innerHTML,/Jedenastka dekady/);
 assert.doesNotMatch(screen.innerHTML,/Mistrz|Finalista/);
 revealPlaces('next');
 assert.match(screen.innerHTML,/Finalista9/);
 assert.doesNotMatch(screen.innerHTML,/Finalista[0-8]/);
 G=loadN(1);resumeBallon();
 assert.ok(RV.xi&&RV.i===1);
 // One step shows the whole line.
 revealPlaces('next');assert.equal(RV.i,5);
 assert.match(screen.innerHTML,/Finalista5/);
 assert.doesNotMatch(screen.innerHTML,/Finalista[0-4]|Mistrz/);
 revealPlaces('next');assert.equal(RV.i,8);
 assert.match(screen.innerHTML,/Finalista2/);
 assert.doesNotMatch(screen.innerHTML,/Mistrz/);
 revealPlaces('all');assert.match(screen.innerHTML,/Mistrz/);
 advanceGala();advanceGala();publishBallon(G.sum);
 assert.equal(G.p.superBalls,1);
 assert.equal(G.p.balls,Number(place===1));
 assert.equal(G.cab.filter(t=>t.t==='SUPER ZŁOTA PIŁKA').length,1);
 assert.ok(G.sum.decade.superBall.self&&!RV.on);
 assert.equal(G.p.decadeXI,1);
 assert.equal(G.cab.filter(t=>t.t===DECADE_XI).length,1);
}
// Nominees are known from the start, but the last two never give the winner away.
{
 const G0=G;G=newCareer('Zenon Zet','ATT',{},{});G.S=runSeason(G);G.phase='summary';
 const sum=finishFlow(G,true);UI.celeb=[];
 sum.ballon.base=['Zenon Zet','Adam As','Trzeci','Czwarty','Piaty'].map((name,i)=>({name,club:'FC',score:100-i,you:!i}));
 ballonFinal(sum);RV.bronze=null;RV.i=0;revealRender();
 assert.equal((screen.innerHTML.match(/<li /g)||[]).length,5);assert.doesNotMatch(screen.innerHTML,/\\d\\. miejsce/);
 for(let i=0;i<3;i++)revealPlaces('next');
 assert.match(screen.innerHTML,/3\\. miejsce/);assert.doesNotMatch(screen.innerHTML,/[12]\\. miejsce/);
 revealPlaces('next');assert.match(screen.innerHTML,/Zostało dwóch/);
 assert.ok(screen.innerHTML.indexOf('Adam As')<screen.innerHTML.indexOf('Zenon Zet'));assert.doesNotMatch(screen.innerHTML,/miejsce|Najlepszy/);
 revealPlaces('next');assert.match(screen.innerHTML,/pierwsza Złota Piłka/);assert.match(screen.innerHTML,/Komu dedykujesz/);
 revealPlaces('say:self');revealPlaces('say:fans');assert.equal(sum.ballon.speech,'self');
 advanceGala();
 assert.equal(G.p.balls,1);assert.equal(G.goldShots.length,1);assert.equal(G.goldShots[0].text,SPEECHES.self[1]);
 assert.ok(sumScr().includes('Złota Piłka jest Twoja')&&momentAlbum().includes('nie mówiłem'));
 G=G0;
}
`,ctx);
console.log('Ballon reveal OK');
