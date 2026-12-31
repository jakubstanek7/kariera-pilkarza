const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','gala_show.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
var gnShow;const renderGala=revealRender;
revealRender=()=>{};
// More goals, a better mark and trophies always help; a weak league and a low place cost votes.
for(const [pos,[mean,sd,mark]] of Object.entries(BALLON_TYPE)){
 const vote=(impact,avg,o={})=>ballonVote(pos,90,impact,avg,{place:3,tier:10,...o});
 const plain=vote(mean+sd,mark);
 assert.ok(vote(mean+2*sd,mark)>plain&&vote(mean+sd,mark+.1)>plain);
 for(const o of [{cl:true},{clF:true},{league:true},{nt:true}])assert.ok(vote(mean+sd,mark,o)>plain);
 for(const o of [{place:6},{place:11},{tier:9}])assert.ok(vote(mean+sd,mark,o)<plain);
 // A season for the history books beats an average champion of everything.
 assert.ok(vote(mean+4*sd,mark+.5)>vote(mean+.5*sd,mark,{league:true,cl:true}));
}
// A great season is always nominated, waiting helps, a full shelf does not, and the shown rows add up to the score.
for(const pos of Object.keys(BALLON_TYPE)){
 const g=newCareer('Glos',pos,{},{}),season={year:2030,st:{min:2500}},rivals=Array.from({length:14},(_,i)=>({score:110-i})),vote=(ovr,impact,tier=10)=>{g.p.ovr=ovr;return myVotes(g,season,impact,7.5,{place:3,tier},rivals);};
 assert.ok(vote(80,greatNumbers(pos),8).score>rivals[8].score,'nominated from a weaker league');assert.ok(vote(80,greatNumbers(pos)-1,8).score<rivals[13].score);assert.ok(vote(80,99).score<rivals[0].score&&vote(80,99).lacks.length===1);
 const v=vote(90,30);assert.ok(Math.abs(v.rows.reduce((n,[,x])=>n+x,0)-v.score)<.6);
 const mean=()=>voteMemory(g).reduce((n,[,x])=>n+x,0);g.goldTry=[2027,2028,2029,2030];g.year=2030;assert.ok(Math.abs(mean()-1.05)<1e-9);
 g.cab.push({y:2028,t:'ZŁOTA PIŁKA'});g.p.balls=5;assert.ok(Math.abs(mean()-(.35-1.8))<1e-9);
}
assert.ok(ballonScore(120,85,100,true)<100&&ballonScore(120,95,100,false)<100&&ballonScore(120,95,100,true)===120);
{
 G=newCareer('Rywal','ATT',{},{code:'votes'});G.S=runSeason(G);WS='votes';
 const a=ballonRivals(G,G.S),b=ballonRivals(G,G.S);WS=null;
 assert.equal(JSON.stringify(a),JSON.stringify(b),'everyone in a room sees the same rivals');
 assert.ok(a.length>40&&a.every(x=>x.name!=='Rywal'&&x.club&&[x.g,x.a,x.cs,x.saves].every(n=>n>=0&&Number.isInteger(n))));
 G.phase='summary';const s=finishFlow(G,true);
 assert.ok(s.ballon.top.concat(s.ballon.base).every(x=>x.g===undefined&&x.name&&x.pos&&x.n.length===6&&x.n.every(v=>Number.isFinite(v)&&v>=0)),'everybody has short numbers');
 const mine=s.ballon.base.find(x=>x.you),st=s.st;assert.deepEqual(mine.n.slice(0,4),[st.g,st.a,st.cs||0,st.saves||0]);assert.ok(Math.abs(mine.n[4]-s.avg)<.006);assert.deepEqual(G.lastN,mine.n);
 // Numbers from a friend are checked, a bad set shows nothing.
 for(const bad of [null,'abc',{},[1,2,3],[1,2,3,4,5,'<b>'],[1,2,3,4,NaN,6],[-1,2,3,4,5,6],[1,2,3,4,Infinity,6]])assert.equal(cleanVote(bad),null);
 assert.deepEqual(cleanVote([1e9,2.4,3,4,77,999]),[999,2,3,4,10,15]);
 assert.equal(voteStats({pos:'ATT'}),'');const text=c=>voteStats(c).replace(/<[^>]*>/g,'|').replace(/[|]+/g,'|');
 assert.equal(text({pos:'ATT',n:[38,1,0,0,7.7,3]}),'|38 goli| |1 asysta| |ocena 7,70|🏆 |Liga Mistrzów| |mistrzostwo|');
 assert.equal(text({pos:'GK',n:[0,1,22,131,7.42,0]}),'|22 cz. konta| |131 obron| |ocena 7,42|');assert.ok(!voteStats({pos:'MID',n:[1,2,0,0,7,8]}).includes('🏆'));
 assert.ok(s.ballon.base.length<=16&&s.ballon.base.some(x=>x.you)&&s.ballon.base.findIndex(x=>x.you)+1+(s.ballon.base.find(x=>x.you).skip||0)===s.ballon.rank);
 // The end of a career shows assists in every position, defenders and goalkeepers get clean sheets too.
 for(const [pos,labels] of Object.entries({ATT:['Gole','Asysty'],MID:['Gole','Asysty'],DEF:['Gole','Asysty','Czyste konta'],GK:['Czyste konta','Asysty']})){
  G=newCareer('Koniec',pos,{},{});G.S=runSeason(G);finishFlow(G);Object.assign(G.p.cs,{g:11,a:22,cs:33});retire(G);
  const grid=retScr().split('endStats">')[1],value={Gole:11,Asysty:22,'Czyste konta':33};
  for(const label of labels)assert.ok(grid.includes('<b>'+value[label]+'</b><span>'+label+'</span>'),pos+' '+label);
  const film=filmStory();assert.equal(film.units.length,labels.length+2);assert.equal(film.end.length,film.units.length);assert.ok(film.units.includes('Asysty')&&film.chapters.every(x=>x.total.length===film.end.length));
 }
 G=null;
}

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
// A page with the panel of the gala and a picture that tells only what it was asked to show.
let shown='',timer=null;setTimeout=f=>{timer=f;return 1;};const flush=()=>{const f=timer;timer=null;f?.();};
const parts={'.galaText':{innerHTML:''},'.galaBtns':{innerHTML:''},canvas:{isConnected:true}},screen={html:'',dataset:{},remove(){},querySelector:q=>parts[q],
 set innerHTML(v){this.html=v;for(const q of ['.galaText','.galaBtns'])parts[q].innerHTML='';shown='';},get innerHTML(){return this.html+parts['.galaText'].innerHTML+parts['.galaBtns'].innerHTML+shown;}};
let cast=[];gnShow=(cv,o)=>{cast=o.cast;return {stop(){},go(kind,{place}={}){const c=kind==='place'&&cast.find(c=>c.place===place);shown=c?[c.place+'. miejsce',c.name,c.tag,c.stats,c.cups].join('|'):'';}};};
const toEnd=()=>{revealPlaces('all');flush();};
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
RV.i=5;revealRender();flush();
assert.ok(screen.innerHTML.includes('Gold0'));
advanceGala();
assert.ok(!G.sum.ballon.deferred&&sumScr().includes('Brązowa Piłka'));
assert.equal(G.p.balls,0);

// Outside the top five the ceremony still plays for the whole room when a friend made it, and never otherwise.
for(const friend of [true,false])for(const [age,bronze] of [[30,true],[22,false]]){
 G=newCareer('Adam','MID',{},{code:'awards'});
 G.S=runSeason(G);G.phase='summary';
 const s=finishFlow(G,true);
 G.hist=[{y:s.y,m:12,rt:6.25}];G.p.age=age;
 s.ballon.base=Array.from({length:10},(_,i)=>({name:'Gold'+i,score:105-i,you:i===5,club:'FC'}));
 MP.wl=[{uid:'b',world:'awards',name:'Ela',club:'FC',by:s.y,bscore:friend?200:50,pos:'DEF',bst:friend===true&&age===30?[3,4,19,0,7.55,1]:['<img>'],t:Date.now(),marks:[[s.y,5,6.5]]}];
 ballonFinal(s);
 assert.equal(!!RV.on,bronze||friend);
 if(bronze){
  assert.equal(/Przejdź do Złotej/.test(screen.innerHTML),friend);
  advanceGala();
 }
 if(friend){
  assert.ok(RV.on&&!RV.bronze&&s.ballon.rank===7);assert.ok(cast.some(c=>c.tag==='Z pokoju'));
  G=loadN(1);resumeBallon();assert.ok(RV.on&&!RV.bronze,'the ceremony comes back after a reload');
  assert.doesNotMatch(screen.innerHTML,/voteStats|7,55/,'nothing before the envelope');
  toEnd();assert.equal(/19 cz. konta.*ocena 7,55.*Liga Mistrzów/s.test(screen.innerHTML),age===30);assert.doesNotMatch(screen.innerHTML,/<img>/);assert.match(screen.innerHTML,/Wygrywa Twój kumpel!/);assert.doesNotMatch(screen.innerHTML,/To Ty|Komu dedykujesz/);
  advanceGala();assert.equal(G.p.balls,0);
 }
 assert.ok(!RV.on&&!G.sum.ballon.deferred);
 assert.ok(sumScr().includes('Plebiscyt Złotej Piłki')&&sumScr().includes('Nominacja do Złotej Piłki!')&&sumScr().includes('Złota Piłka — miejsce '+(friend?7:6)+'.'));assert.equal(/ocena 7,55/.test(sumScr()),friend&&age===30);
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
  toEnd();assert.match(screen.innerHTML,/Przejdź do Super/);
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
 toEnd();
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
assert.equal(galaLine({pos:'ATT',n:[28,12,0,0,7.391,0]}).stats,'28 goli · 12 asyst · ocena 7,39');
// Nominees are known from the start, but the last two never give the winner away.
{
 const G0=G;G=newCareer('Zenon Zet','ATT',{},{});G.S=runSeason(G);G.phase='summary';
 const sum=finishFlow(G,true);UI.celeb=[];
 sum.ballon.base=['Zenon Zet','Adam As','Trzeci','Czwarty','Piaty'].map((name,i)=>({name,club:'FC',score:100-i,you:!i}));
 ballonFinal(sum);RV.bronze=null;RV.i=0;revealRender();
 assert.equal(cast.length,5);assert.doesNotMatch(screen.innerHTML,/\\d\\. miejsce/);
 for(let i=0;i<3;i++)revealPlaces('next');
 assert.match(screen.innerHTML,/3\\. miejsce/);assert.doesNotMatch(screen.innerHTML,/[12]\\. miejsce/);
 revealPlaces('next');assert.match(screen.innerHTML,/Zostało dwóch/);
 assert.doesNotMatch(screen.innerHTML,/miejsce|Najlepszy|Adam As|Zenon Zet/);
 revealPlaces('next');assert.doesNotMatch(screen.innerHTML,/Zenon Zet/);advanceGala();assert.ok(RV.on,'nobody leaves before the name');flush();assert.match(screen.innerHTML,/pierwsza Złota Piłka/);assert.match(screen.innerHTML,/Komu dedykujesz/);
 revealPlaces('say:self');revealPlaces('say:fans');assert.equal(sum.ballon.speech,'self');
 advanceGala();
 assert.equal(G.p.balls,1);assert.equal(G.goldShots.length,1);assert.equal(G.goldShots[0].text,SPEECHES.self[1]);
 assert.ok(sumScr().includes('Złota Piłka jest Twoja')&&momentAlbum().includes('nie mówiłem'));
 G=G0;
}
`,ctx);
console.log('Ballon reveal OK');
