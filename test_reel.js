// A new position, the auction for one place, the film with the best plays and the museum.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js',...(fs.existsSync(__dirname+'/action_texts.js')?['action_texts.js']:[]),'reel_moves.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};
const fresh=(pos='ATT')=>{G=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});autoAlloc(G.p,40);UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];return G;};
const clean=(html,what)=>assert.ok(html&&!/undefined|NaN|null|object Object|=>/.test(html),what+': '+String(html).slice(0,300));
const season=()=>{G.S=runSeason(G);const sum=finishFlow(G);G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);return sum;};
const next=()=>{season();applyOffer(G,autoPick(G));};
const total=p=>careerScore({...p,...p.cs,clean:p.cs.cs});
// ===== NOWA POZYCJA =====
for(const pos of ['ATT','MID','DEF']){
 fresh(pos);for(let i=0;i<4;i++)next();season();const p=G.p,ovr=p.ovr,peak=p.peak,points=total(p);
 G.phase='events';G.ev=['coachIdea'];clean(evScr(),'pomysł '+pos);const to=moveTarget(p);assert.notEqual(to,pos);assert.ok(evScr().includes('gram '+POS_PLACE[to]));
 act('evo',{i:0});assert.equal(p.pos,to);clean(evScr(),'odpowiedź');assert.ok(evScr().includes('Widzę Cię '+POS_PLACE[to]));
 assert.ok(p.ovr>=ovr&&p.ovr<=ovr+5,pos+': '+ovr+' -> '+p.ovr);assert.ok(Math.abs(total(p)-points-3*(p.peak-peak))<=1.01,'points stay: '+points+' -> '+total(p));
 G.ev=[];applyOffer(G,autoPick(G));G.phase='hub';clean(moveLine(),'linia');const sum=season();
 if(G.S.st.m>=8){assert.ok(sum.move);clean(moveWindow({move:sum.move}),'okno');assert.equal(sum.move.won,G.cab.some(c=>c.t.startsWith('Druga młodość')));}
 assert.equal(coachIdeaDue(G,G.S),false);for(let i=0;i<3;i++)next();retire(G);assert.equal(G.career.adj,p.adj||0);assert.ok(Number.isFinite(careerScore(G.career)));assert.ok(trophyArt('Druga młodość · Pomocnik','🔁').includes('MŁODOŚĆ'));
}
assert.equal(careerRecord({name:'X',pos:'MID',adj:-37,careerId:'a'}).adj,-37);assert.equal(careerRecord({name:'X',pos:'MID',adj:1e9,careerId:'a'}).adj,400);assert.ok(!('adj' in careerRecord({name:'X',pos:'MID',careerId:'a'})));
{// A refusal costs a place in the team or brings three points; both happen.
 const seen=new Set();for(let i=0;i<60&&seen.size<2;i++){fresh();season();const pts=G.pend.pts;refusePosition(G);seen.add(!!G.bench);if(!G.bench){assert.equal(G.pend.pts,pts+3);continue;}
  const cid=G.cid,stay=G.offers.findIndex(o=>o.stay);assert.equal(benchRole(G,cid,G.p.age+1,'gwiazda'),'rotacja');assert.equal(benchRole(G,(cid+1)%G.clubs.length,G.p.age+1,'gwiazda'),'gwiazda');
  if(stay<0){seen.delete(true);continue;}applyOffer(G,stay);assert.ok(onBench(G));clean(moveLine(),'ławka');next();assert.equal(onBench(G),false);assert.equal(moveLine(),'');}
 assert.equal(seen.size,2);}
// ===== FILM =====
for(const pos of ['ATT','MID','DEF','GK']){
 fresh(pos);for(let i=0;i<14;i++){if(sigOpen(G))pickSig(G,SIG_MOVES[pos][0][0]);next();}
 assert.ok(G.reel.length>=3&&G.reel.length<=REEL_MAX,pos+' '+G.reel?.length);assert.ok(G.reel.every((m,i)=>!i||m.v<=G.reel[i-1].v));
 retire(G);const plan=reelPlan();clean(plan.title+reelButton(),'tytuł');assert.equal(plan.clips.at(-1).no,1);assert.equal(plan.clips.length,reelList(G).length);
 plan.clips.forEach((c,i)=>{clean(c.lead+c.cry,'komentarz');assert.ok((REEL_MOVES[c.type]?.k===c.k||rmOld[c.k].includes(c.type))&&REEL_SHOUT[c.k]);assert.ok(c.kick<c.hit&&c.hit<c.len);if(i)assert.ok(Math.abs(c.at-plan.clips[i-1].at-plan.clips[i-1].len)<1e-9);
  // The ball never jumps between the run-up, the flight and the net.
  let old=null;for(let t=0;t<c.hit+.4;t+=1/60){const p=clamp(t/c.kick,0,1),f=clamp((t-c.kick)/(c.hit-c.kick),0,1),{ball,men}=reelAct(c,p,f,Math.max(0,t-c.hit));assert.ok([ball.u,ball.v,ball.z,...men.flatMap(m=>[m.u,m.v])].every(Number.isFinite));if(old)assert.ok(Math.hypot(ball.u-old.u,(ball.v-ball.z)-(old.v-old.z))<46,c.type+' '+t.toFixed(2));old=ball;}});
 assert.ok(!plan.clips.some((c,i)=>i&&c.type===plan.clips[i-1].type),'no type twice in a row');assert.ok(plan.total<50);
}
{
 const kinds={
  goal:'solo curl rocket volley chip header bike half scorp rabona trivela roulette heel slalom corner dive bar knuckle scissors',
  pass:'pass noLook lob backheel long cross',save:'save low duel foot scorpSave double fly claw wall sweep',tackle:'tackle clear block shoulder step air last'
 };
 const signatures={ATT:'curl chip bike half scorp rabona solo trivela',MID:'pass curl rocket half trivela roulette lob backheel',DEF:'slide air long block last step shoulder cross',GK:'line fly sweep foot scorpSave double claw wall'};
 const preview=new Set(),r=seeded('reel-test'),expected={pass:'noLook',slide:'tackle',line:'save'};
 const all=Object.fromEntries(Object.entries(kinds).flatMap(([k,list])=>list.split(' ').map(type=>[type,k])));
 for(const [pos,list] of Object.entries(signatures))for(const sig of list.split(' ')){
  const type=expected[sig]||sig;preview.add(type);
  for(const k of Object.keys(kinds)){
   const t=reelTypeFor(k,pos,sig,r,'');assert.equal(all[t],k,sig+' '+k);
   if(k===all[type])assert.equal(t,type,pos+' '+sig);
  }
 }
 for(const [type,k] of Object.entries(all)){
  assert.ok(REEL_LINES[type]||REEL_MOVES[type]?.k===k,type);assert.ok(reelLine(type,r).every(Boolean),type);
  for(const dir of [-1,1]){
   const c={type,k,dir,foes:[{},{},{},{}],who:{},keeper:{},mate:{}};
   assert.notEqual(reelTypeFor(k,'ATT',null,r,type),type);
   for(const [kick,hit] of [[1.40625,2.34375],[.95,1.65]]){
    const small=kick===.95&&preview.has(type);Object.assign(c,{kick,hit,end:2.5});
    let old;
    for(let i=0;i<60*(small?c.end:hit+.44);i++){
     const t=i/60,p=clamp(t/kick,0,1),f=clamp((t-kick)/(hit-kick),0,1);
     const {ball,men,trail,fire}=reelAct(c,p,f,Math.max(0,t-hit)),label=type+' '+dir+' '+t.toFixed(3);
     assert.ok(men.some(m=>m.me),label);assert.ok([ball.u,ball.v,ball.z,trail,fire,...men.flatMap(m=>[m.u,m.v,...Object.values(m).filter(v=>typeof v==='number')])].every(Number.isFinite),label);
     if(small){
      const {u,v,z}=rmCamera(c,t,280),b=rmBounds({men,ball});
      assert.ok(Math.max(u-b.left,b.right-u)*z<=180&&Math.max(v-b.top,b.bottom-v)*z<=140,label+' preview');
     }
     if(old)assert.ok(Math.hypot(ball.u-old.u,ball.v-ball.z-old.v+old.z)<46,label);
     old=ball;
    }
   }
  }
 }
 fresh();G.moments={};G.career={name:G.p.name,pos:'ATT'};
 G.reel=Array.from({length:10},(_,i)=>({k:'goal',sig:'half',age:23,y:2031,club:'Napoli',opp:'Milan',label:'Finał',v:i}));
 const film=reelPlan();assert.equal(film.clips.filter(c=>c.type==='half').length,3);assert.ok(film.total<50);
 assert.ok(film.clips.every((c,i)=>!i||c.type!==film.clips[i-1].type));assert.equal(new Set(film.clips.map(c=>c.type)).size,8);
}
const goals=n=>Array.from({length:n},()=>({k:'goal'}));assert.equal(reelTitle(goals(10)),'Dziesięć najlepszych goli');assert.equal(reelTitle(goals(3)),'Trzy najlepsze gole');assert.equal(reelTitle([{k:'save'},{k:'save'},{k:'save'},{k:'save'},{k:'save'}]),'Pięć najlepszych parad');assert.equal(reelTitle([...goals(3),{k:'pass'}]),'Cztery najlepsze akcje');
fresh();G.reel=[];G.moments={};assert.equal(reelButton(),'');
// ===== MUZEUM =====
{const bad=cleanHall({n:1e12,l:[{n:'<img src=x>'.repeat(9),p:'GK',c:5,s:'7',g:-4,k:500},{n:'X',p:'constructor'},null,{p:'ATT'},...Array(40).fill({n:'A',p:'ATT'})]});
 assert.ok(bad.l.length<=HALL_MAX&&bad.n===9999);assert.deepEqual({...bad.l[0]},{n:'<img src=x><img src=x><i',p:'GK',c:'',k:0,s:7,m:0,g:0,a:0,w:0,v:0,t:0,b:0,o:0,q:0});
 for(const x of [null,5,{},{l:'x'}])assert.equal(cleanHall(x).l.length,0);
 localStorage.setItem(KEY+'-hof3',JSON.stringify([{name:'Stary',pos:'DEF',clubs:['A'],m:10},{name:'Jan <b>',pos:'ATT',clubs:['A','Lech Poznań'],club:'Lech Poznań',m:500,g:300,a:50,titles:9,balls:1,peak:90,seasons:15},{name:'zły',pos:'x'}]));
 const hall=myHall();assert.equal(hall.n,2);assert.equal(hall.l[0].n,'Jan <b>');clean(homeMuseum(),'dom');assert.ok(!homeMuseum().includes('<b>"')&&homeMuseum().includes('Jan &lt;b&gt;'));
 assert.ok(JSON.stringify(cleanHall({n:99,l:Array(10).fill(hall.l[0])})).length<2500);
 MP.uid='u';UI.lobby={code:'ab',hostUid:'u',me:{uid:'u',name:'Ja'},players:[{uid:'u',name:'Ja',pos:'ATT',num:9,town:'P'},{uid:'b"<i>',name:'<i>Ola',pos:'GK',num:1,town:'P',hall:bad},{uid:'c',name:'Bez',pos:'MID',num:8,town:'P'}]};UI.screen='lobby';
 clean(lobbyScr(),'poczekalnia');assert.ok(lobbyScr().includes('Muzeum legend')&&!lobbyScr().includes('<i>Ola')&&!lobbyScr().includes('<img src=x>'));UI.lobby=null;UI.screen='game';
 assert.equal([1,2,5,12,22,25].map(legendsWord).join(),'legenda,legendy,legend,legend,legendy,legend');}
// ===== LICYTACJA =====
globalThis.done=(async()=>{
 const base=()=>{fresh();for(const k in G.p.sk)G.p.sk[k]=80;G.p.ovr=ovrNow(G.p);G.cid=G.clubs.find(c=>c.name==='Napoli').id;G.year=2030;G.p.age=24;season();G.crisis=G.probe=G.saga=null;G.wcode='pokoj';while(!auctionYear(G))G.wcode+='x';G.phase='offers';return JSON.stringify(G);};
 const book=new Map();let rows=[];
 MP.ok=true;MP.db={roomPlayers:async()=>rows,firstRecord:async(coll,code,id,data)=>{assert.equal(coll,'auctions');if(!book.has(id)&&data)book.set(id,JSON.stringify(data));return book.has(id)?JSON.parse(book.get(id)):undefined;}};
 // Two phones take turns: each has its own game and its own name.
 const game={};const as=uid=>{MP.uid=uid;G=game[uid];UI.ow={y:G.year,skip:true,t0:0};UI.bid=null;};
 async function start(){
  book.clear();const saved=base();for(const uid of ['a','b']){game[uid]=JSON.parse(saved);game[uid].p.name=uid==='a'?'Ania':'Bartek';}
  rows=['a','b'].map(uid=>({uid,name:game[uid].p.name,ovr:80,age:24,club:'Napoli',y:game[uid].year,by:game[uid].year,phase:'offers',t:Date.now()}));
  for(const uid of ['a','b']){as(uid);await syncAuction();assert.ok(auctionMine(G.auction),uid);clean(offScr(),'wybór '+uid);assert.ok(offScr().includes('Odpuszczam'));}
  assert.equal(game.a.auction.club,game.b.auction.club);}
 async function both(){for(let i=0;i<3;i++)for(const uid of ['a','b']){as(uid);await syncAuction();}}
 await start();as('a');act('aucpick',{k:'20'});act('aucsend',{});await new Promise(r=>r());await both();assert.equal(game.a.auction.mine,20);assert.ok(!game.a.auction.over);as('a');clean(offScr(),'czekanie');
 // The other phone learns only that the envelope is closed.
 as('b');assert.equal(G.auction.ready,true);assert.ok(!offScr().includes('Ania</span>'));act('aucpick',{k:'40'});act('aucsend',{});await both();
 assert.equal(game.b.auction.over.won,true);assert.equal(game.a.auction.over.won,false);for(const uid of ['a','b']){as(uid);clean(offScr(),'wynik');assert.ok(offScr().includes('−40% pensji'));act('aucok',{});clean(offScr(),'oferty');}
 const club=game.b.auction.club;assert.equal(game.b.offers.length,1);assert.equal(game.b.clubs[game.b.offers[0].cid].name,club);assert.ok(!game.a.offers.some(o=>game.a.clubs[o.cid].name===club)&&game.a.offers.length);
 const o=game.b.offers[0],full=auctionOffer(game.b,club,0).sal;assert.ok(Math.abs(o.sal/full-.6)<.01);assert.equal(o.yrs,3);as('b');applyOffer(G,0);assert.equal(clubOf().name,club);assert.equal(G.auction,undefined);
 // A draw: both phones see the same winner. A double click does not change the bid.
 await start();for(const uid of ['a','b']){as(uid);act('aucpick',{k:'10'});act('aucsend',{});act('aucpass',{});await syncAuction();}await both();assert.equal(game.a.auction.mine,10);assert.ok(game.a.auction.over.coin&&game.a.auction.over.won!==game.b.auction.over.won);
 // Nobody wants the place.
 await start();for(const uid of ['a','b']){as(uid);const n=G.offers.length;act('aucpass',{});}await both();for(const uid of ['a','b']){as(uid);assert.ok(G.auction.over.none&&G.offers.length);clean(offScr(),'nikt');}
 // One phone is switched off: the other one does not wait forever.
 await start();as('a');act('aucpick',{k:'0'});act('aucsend',{});await syncAuction();G.auction.until=Date.now()-10000;await syncAuction();await syncAuction();assert.equal(G.auction.over.won,true);assert.equal(G.auction.over.peer,-1);clean(offScr(),'odpuszcza');
 // Broken data from the database never opens the window.
 for(const x of [null,{},{men:[1]},{club:'Nie ma',men:[{},{}],until:1},{club:'Napoli',men:[{},{}],until:'x'}])assert.equal(readAuction(x).none,true);
 // Alone in the room there is nothing to fight for, and a dead connection shows the offers after a while.
 book.clear();G=JSON.parse(base());MP.uid='a';rows=[];UI.ow={y:G.year,skip:true,t0:0};await syncAuction();assert.equal(G.auction.none,true);assert.equal(auctionScr(),'');
 G=JSON.parse(base());UI.ow={y:G.year,skip:true,t0:0};MP.db.firstRecord=async()=>{throw Error('sieć');};AUC.year=0;clean(auctionScr(),'szukamy');AUC.at=Date.now()-9000;assert.equal(auctionScr(),'');clean(offScr(),'bez sieci');
 console.log('test_reel: OK');
})();
`,ctx);
ctx.done.catch(e=>{console.error(e);process.exit(1);});
