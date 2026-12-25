// Transfer saga, homecoming, season cards and covers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};
const fresh=()=>newCareer('Jan Kowalski','ATT',{},{region:'wlkp_n',code:''});
// ===== SAGA =====
function saga(){
 for(;;){G=fresh();autoAlloc(G.p,15);
  for(let n=0;n<14;n++){G.S=runSeason(G);G.sum=finishFlow(G);G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);
   if(startSaga(G)){G.phase='offers';UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];return;}
   applyOffer(G,autoPick(G));}}
}
for(const luck of [1,0])for(const last of ['loyal','auction']){
 saga();const own=G.cid,to=G.saga.cid,year=G.year,count=G.offers.length;
 // Only the clubs of the saga stay on the table, next to the player's own club.
 assert.ok(G.offers.every(o=>o.stay||o.cid===G.saga.rival)&&G.offers.some(o=>o.ct));
 assert.ok(to!==own&&!G.offers.some(o=>o.cid===to));assert.ok(offScr().includes('Saga transferowa')&&!offScr().includes('data-a=pickoff'));
 assert.equal(answerSaga(G,'loyal'),false);assert.equal(closeSaga(G),null);
 act('saga',{k:'quiet'});assert.equal(G.saga.step,1);act('saga',{k:'cut'});act('saga',{k:last});assert.ok(offScr().includes('sagaend'));assert.equal(G.saga.log.length,3);
 // A reload in the middle keeps the state.
 G=JSON.parse(JSON.stringify(G));const old=RB;G.saga.chance=luck?9:-9;let tries=0;
 do{const copy=JSON.parse(JSON.stringify(G));const s=closeSaga(G);assert.ok(s);if(s.won===!!luck)break;G=copy;}while(++tries<200);
 assert.equal(sagaOpen(G),false);assert.equal(!!G.saga.won,!!luck);assert.ok(offScr().includes('data-a=pickoff'));
 const scene=deadlineScene(G.saga);assert.ok(!/dogada|zamkni[eę]te|przepad/i.test(scene.t+scene.sub));
 if(luck){
  assert.equal(G.offers.length,count+1);assert.ok(G.offers[0].saga&&G.offers[0].sal>0&&!canHaggle(G.offers[0]));assert.ok(!clubRefuses(G,0));
  act('pickoff',{i:0});assert.equal(G.cid,to);assert.equal(G.saga,undefined);assert.equal(G.sagas.length,1);assert.ok(coverList().some(c=>c.id==='t'+(year+1)&&c.title.includes(G.clubs[to].name)));
 }else{
  assert.ok(G.offers.length===count||G.saga.why==='price'&&G.offers.length===count-1&&G.offerNote.includes('niższa oferta'));assert.ok(['late','price','medical'].includes(G.saga.why)&&G.saga.raise);assert.ok(G.offerNote.includes('10%'));
  applyOffer(G,G.offers.findIndex(o=>o.ct));assert.equal(G.cid,own);assert.equal(G.saga,undefined);assert.equal(G.sagas,undefined);
 }
 for(let i=0;i<50;i++)assert.equal(startSaga(G),false);
}
// ===== HOMECOMING =====
function star(){
 G=fresh();const root=rootsClub(G);G.hist=['Lech Poznań','Napoli','Milan','Napoli'].map((club,i)=>({y:2026+i,club,lg:'Serie A',m:30,g:9,a:4,rt:7.4,pos:2,ovr:80}));
 G.year=2030;G.p.age=33;G.p.peak=88;G.p.ovr=85;G.p.fans=400000;G.p.money=5e6;G.cid=G.clubs.find(c=>c.name==='Napoli').id;G.S=runSeason({...G,S:null});G.phase='offers';UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];
 G.offers=[{cid:root.id,role:'gwiazda',yrs:2,roots:true,buy:true,sal:1000}];return root;
}
for(const gift of ['wage','pitch','promise']){
 const root=star();assert.ok(comesHome(G,root.id)&&!transferFee(G,G.offers[0]));assert.ok(offScr().includes('Miasto szykuje powitanie'));
 act('pickoff',{i:0});assert.equal(G.cid,root.id);assert.equal(UI.celeb.filter(c=>c.scene?.type==='home').length,1);assert.ok(!UI.celeb.some(c=>c.scene?.type==='welcome'));
 UI.celeb=[];assert.ok(overlay().includes('data-a=homegift'));act('homegift',{k:'nic'});assert.ok(homeOpen(G));
 const money=G.p.money,fans=G.p.fans;act('homegift',{k:gift});assert.equal(homeOpen(G),false);assert.ok(!overlay().includes('homegift'));act('homegift',{k:'wage'});assert.equal(G.homecoming.gift,gift);
 if(gift==='pitch'){assert.equal(money-G.p.money,G.homecoming.cost);assert.ok(G.p.fans>fans&&G.cab.some(c=>c.t.startsWith('Boisko Twojego imienia')));}
 if(gift==='wage')assert.ok(payRate(G)<.01);
 G.S=runSeason(G);const pos=G.S.pos,sum=finishFlow(G);assert.equal(sum.home.gift,gift);assert.ok(homeCard(sum.home).includes('Powrót do domu'));
 if(gift==='promise')assert.equal(sum.home.won,pos<=sum.home.goal.max);
 if(gift==='wage')assert.ok(!G.pay);
 assert.equal(seasonKind({...G.hist.at(-1)},5),G.cab.some(c=>c.y===2031&&/^(ZŁOTA|Mistrzostwa|Euro|Potr)/.test(c.t))?seasonKind(G.hist.at(-1),5):'home');
 assert.equal(comesHome(G,root.id),false);
}
// ===== CARDS AND COVERS =====
G=fresh();const at=(y,over={})=>({y,club:'Napoli',lg:'Serie A',m:30,g:12,a:4,rt:7.4,pos:2,ovr:80,...over});
G.hist=[at(2026,{ovr:50}),at(2027,{ovr:55}),at(2028,{ovr:70}),at(2029),at(2030,{ovr:91}),at(2031),at(2032),at(2033),at(2034,{m:0})];
G.cab=[{y:2030,t:'ZŁOTA PIŁKA',i:'🌟'},{y:2030,t:'Liga Mistrzów',i:'🏆'},{y:2031,t:'Liga Mistrzów',i:'🏆'},{y:2032,t:'Mistrzostwo — '+LG.find(l=>l.t>=9).n,i:'🏆'},{y:2033,t:'Mistrzostwo — Klasa B',i:'🏆'}];
assert.deepEqual(G.hist.slice(0,8).map(seasonKind),['debut','bronze','silver','goldish','gold','cl','champion','goldish']);
assert.equal(cardList().length,8);assert.equal(coverList().length,9);assert.ok(cardList().every((c,i,all)=>!i||all[i-1].y>c.y));
for(const c of coverList())assert.ok(c.title&&c.lede&&c.strip&&!/undefined|NaN/.test(JSON.stringify(c)));
for(const c of cardList())assert.ok(c.stats.length>=5&&!/undefined|NaN/.test(JSON.stringify([c.stats,c.back,c.foot])));
assert.deepEqual([1,2,5,12,22,25].map(n=>counted(n,'gole')),['gol','gole','goli','goli','gole','goli']);assert.equal(counted('7,4','ocena'),'ocena');
assert.equal(frontPage(2030).title,'Najlepszy na świecie!');assert.deepEqual(frontPage(2027),{});assert.deepEqual(frontPage(1999),{});
// The back tells every trophy once, with its seasons.
assert.deepEqual(cardWins([{y:2031,t:'Liga Mistrzów'},{y:2030,t:'Liga Mistrzów'},{y:2031,t:'Euro 2032 — mistrzostwo'},{y:2027,t:'Euro 2028 — mistrzostwo'}]).map(w=>[w.t,w.y]),[['Liga Mistrzów',[2030,2031]],['Euro',[2027,2031]]]);
{const back=cardBack(cardList().find(c=>c.y===2030));assert.ok(back.includes('2030/31')&&back.includes('Liga Mistrzów')&&back.includes('ZŁOTA PIŁKA'));}
// The team photo: once per cup and season, with ten different people and no trophy popup next to it.
{const keep=G;G=fresh();G.S=runSeason(G);G.S.eu={won:true,name:'Liga Europy',code:'EL'};G.S.nt={won:true,name:'Euro 2032'};G.S.cupSeen=undefined;
 const shots=takeCupShots();assert.deepEqual(shots.map(s=>s.cup),['Liga Europy','Euro 2032']);assert.equal(takeCupShots()[0],shots[0]);assert.equal(G.cupShots.length,2);
 for(const s of shots){assert.equal(s.people.length,9);assert.equal(new Set([...s.people.map(x=>x.name),G.p.name]).size,10);}
 assert.equal(shots[1].club,'Polska');UI.celeb=[];const sum={club:clubOf().name,y:G.S.year};seasonScenes(sum);assert.equal(UI.celeb.filter(c=>c.scene?.type==='cup').length,2);assert.ok(cupSeen('Euro 2032'));
 UI.celeb=[];seasonScenes(sum);assert.equal(UI.celeb.length,0);G.S.eu.won=G.S.nt.won=false;G.cupShots=[];assert.equal(takeCupShots().length,0);G=keep;UI.celeb=[];}
// Every special card shows up once.
UI.celeb=[];G.hist=G.hist.slice(0,5);revealCard();revealCard();assert.equal(UI.celeb.length,1);assert.ok(overlay().includes('cardReveal'));
UI.celeb=[];G.hist=G.hist.slice(0,4);revealCard();assert.equal(UI.celeb.length,0);
retire(G);G.phase='retired';assert.equal(cardList()[0].kind,'legend');assert.ok(retScr().includes('data-id="legenda"'));
G=fresh();assert.equal(memoryShelf(),'');assert.equal(seasonMemories(),'');revealCard();
for(const t of ['Boisko Twojego imienia · X','Dotrzymane słowo · X'])assert.ok(trophyArt(t,'🏆').includes('<svg'));
console.log('Saga, homecoming, cards and covers OK');
`,ctx);
