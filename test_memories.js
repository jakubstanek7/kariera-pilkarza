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
G=fresh();const at=(y,over={})=>({y,club:'Napoli',lg:'Serie A',m:30,g:12,a:4,rt:7.4,pos:2,ovr:80,v:2,...over});
G.hist=[at(2026,{ovr:50}),at(2027,{ovr:55}),at(2028,{ovr:70}),at(2029),at(2030,{ovr:91}),at(2031),at(2032),at(2033),at(2034,{m:0})];
G.cab=[{y:2030,t:'ZŁOTA PIŁKA',i:'🌟'},{y:2030,t:'Liga Mistrzów',i:'🏆'},{y:2031,t:'Liga Mistrzów',i:'🏆'},{y:2032,t:'Mistrzostwo — '+LG.find(l=>l.t>=9).n,i:'🏆'},{y:2033,t:'Mistrzostwo — Klasa B',i:'🏆'}];
assert.deepEqual(G.hist.slice(0,8).map(seasonKind),['debut','bronze','wonder','wonder','gold','cl','champion','low']);
assert.deepEqual(cardList().filter(isPhoto).map(c=>c.id),['flow2033','fchampion2032','fcl2031','fcl2030']);assert.equal(cardList().length,12);assert.equal(coverList().length,9);assert.ok(cardList().every((c,i,all)=>!i||all[i-1].y>=c.y));assert.equal(new Set(cardList().map(c=>c.id)).size,12);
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
// ===== POSES, THE HOLIDAY AND THE TREE =====
{const real=Date.now,clock=t=>{Date.now=()=>Date.parse(t);santaAt=0;return santaDay();};
 // Polish midnight decides, wherever the player is.
 assert.deepEqual(['2026-12-25T22:59:00Z','2026-12-25T23:01:00Z','2026-12-26T12:00:00Z','2026-12-27T22:59:00Z','2026-12-27T23:01:00Z','2027-12-26T12:00:00Z'].map(clock),[false,true,true,true,false,false]);
 clock('2026-12-26T12:00:00Z');const old=Math.random;UI.celeb=[];Math.random=()=>.5;G.cardSeen=0;const all=G.hist;G.hist=all.slice(0,4);revealCard();assert.ok(!G.tree&&!UI.celeb.length&&santaCard());
 Math.random=()=>.001;G.cardSeen=0;revealCard();assert.equal(G.tree.y,2029);assert.equal(UI.celeb.length,1);assert.ok(overlay().includes('Co to jest?!'));assert.ok(cardList().some(c=>c.kind==='tree'&&c.ovr===80)&&cardBack(treeCard()).includes('Mało kto wierzy'));
 const id=G.tree.id;G.cardSeen=0;revealCard();assert.equal(G.tree.id,id,'one tree in a career');delete G.tree;
 // On any other day there is no tree, however lucky the player is.
 clock('2026-12-29T12:00:00Z');G.cardSeen=0;UI.celeb=[];revealCard();assert.ok(!G.tree&&!UI.celeb.length&&!santaCard());Math.random=old;G.hist=all;Date.now=real;}
{const keep=G.cab;G.cab=[2026,2027,2028,2029,2030].map(y=>({y,t:'ZŁOTA PIŁKA',i:'🌟'}));const cards=cardList();
 assert.deepEqual(cards.filter(c=>c.kind==='gold').map(c=>[c.pose,c.nth,poseLine(c)]).reverse(),[['count',1,'Pierwszy raz'],['count',2,'2. raz'],['count',3,'3. raz'],['count',4,'4. raz'],['count',5,'5. raz']]);G.cab=keep;}
// The Super Golden Ball has an extra card for the whole decade; the season keeps its own.
{const keep=[G.cab,G.hist,G.decades,UI.celeb,G.cardSeen];G.hist=Array.from({length:12},(_,i)=>({...G.hist[0],y:2026+i,m:40,g:20,rt:7.5,ovr:80+i,v:2}));G.decades=[{from:2026,to:2035,xi:[]}];
 G.cab=[{y:2035,t:'ZŁOTA PIŁKA',i:'🌟'},{y:2030,t:'ZŁOTA PIŁKA',i:'🌟'},{y:2036,t:'ZŁOTA PIŁKA',i:'🌟'}];assert.ok(!cardList().some(c=>c.kind==='elite'));
 G.cab.push({y:2035,t:'SUPER ZŁOTA PIŁKA',i:'👑'});const cards=cardList(),c=cards.find(c=>c.kind==='elite');
 assert.equal(cards.length,13);assert.equal(cards.find(c=>c.id==='s2035').kind,'gold');assert.deepEqual([c.id,c.pose,c.foot,c.ovr,c.stats[0][0],c.stats[3][0],c.stats[5][0],c.ed],['dekada2035','elite','2026 – 2036',89,400,'7,5',2,'']);
 assert.ok(cardBack(c).includes('Najlepszy piłkarz dekady'));assert.ok(!SIGMA_DECK.includes('elite'));
 G.hist=G.hist.slice(0,10);G.cardSeen=0;UI.celeb=[];revealCard();assert.equal(UI.celeb.filter(x=>x.reveal.kind==='elite').length,1);const n=UI.celeb.length;revealCard();assert.equal(UI.celeb.length,n);
 [G.cab,G.hist,G.decades,UI.celeb,G.cardSeen]=keep;}
// The triple crown has a card of its own, also in a season with the Golden Ball.
{const keep=[G.cab,G.hist,UI.celeb,G.cardSeen];G.hist=Array.from({length:3},(_,i)=>({...G.hist[0],y:2026+i,m:40,g:20,rt:7.5,ovr:80+i,v:3}));
 G.cab=[2026,2028].flatMap(y=>[{y,t:'Liga Mistrzów',i:'🏆'},{y,t:'Potrójna korona — Lech Poznań',i:'👑'}]);G.cab.push({y:2028,t:'ZŁOTA PIŁKA',i:'🌟'});
 const all=cardList(),crowns=all.filter(c=>c.kind==='triple');assert.deepEqual(crowns.map(c=>c.id),['korona2028','korona2026']);assert.equal(new Set(all.map(c=>c.id)).size,all.length);
 assert.equal(all.find(c=>c.id==='s2028').kind,'gold');assert.equal(all.find(c=>c.id==='s2026').kind,'cl');assert.equal(seasonCover(0).kind,'triple');assert.ok(crowns[0].back.line.endsWith('2. raz')&&!crowns[1].back.line.includes('raz'));assert.ok(POSES[crowns[0].pose]);assert.ok(cardBack(crowns[0]).includes('Trzy puchary'));
 G.cardSeen=0;UI.celeb=[];revealCard();assert.equal(UI.celeb.filter(x=>x.reveal?.kind==='triple').length,1);assert.ok(cardWindow(UI.celeb.find(x=>x.reveal?.kind==='triple')).includes('Potrójna korona!'));
 [G.cab,G.hist,UI.celeb,G.cardSeen]=keep;}
for(const pos of ['ATT','MID','DEF','GK']){
 // Former and new poses take turns, and none comes back too early.
 const old=POSE_DECK[pos],used=Array.from({length:40},(_,i)=>cardPose('goldish',pos,'Jan Kowalski',i));assert.ok(old.includes(cardPose('goldish',pos,'X',3,0,true)));for(let i=1;i<40;i++)assert.notEqual(old.includes(used[i]),old.includes(used[i-1]));assert.equal(new Set(used.filter(id=>!old.includes(id))).size,20);assert.equal(new Set(used.filter(id=>old.includes(id))).size,Math.min(20,old.length));assert.ok([...old,...SIGMA_DECK].every(id=>POSES[id]));assert.equal(cardPose('goldish',pos,'Jan Kowalski',3),used[3]);
 for(const kind in CARD_KINDS)for(const n of [0,1,2])for(let i=0;i<4;i++)assert.ok(POSES[cardPose(kind,pos,'X',i,n)]);
}
for(const [id,[name,o]] of Object.entries(POSES))assert.ok(name&&(o.arms||[]).every(a=>POSE_ARMS[a]||ARMS[a])&&(o.gear||[]).every(g=>GEAR[g])&&(!o.prop||PROPS[o.prop])&&(!o.back||SCENES[o.back])&&(!o.fx||EFFECTS[o.fx]),id);
assert.ok(Object.keys(POSES).length>=105);for(const [kind,list] of [...Object.entries(POSE_LISTS),...Object.entries(FORMER)])assert.ok(CARD_KINDS[kind]&&list.length&&list.every(id=>POSES[id]&&(!CUP_POSES.includes(id)||CARD_CUP[kind])),kind);
// Feats have cards of their own, trophies stay above them.
{const keep=G,one=(over,cab=[],before={})=>{G=fresh();G.hist=[at(2026,{ovr:50,...before}),at(2027,over)];G.cab=cab.map(t=>({y:2027,t,i:t==='Puchar Polski'?'🏅':'🏆'}));return seasonKind(G.hist[1],1);};
 assert.deepEqual([one({ovr:95}),one({rt:8.3}),one({g:45}),one({a:30}),one({ovr:75}),one({m:57,ovr:60}),one({rt:6.2,ovr:60}),one({club:'Milan',ovr:60}),one({ovr:60})],['immortal','perfect','goals','assists','wonder','iron','rough','transfer','silver']);
 assert.deepEqual([one({ovr:95},['ZŁOTA PIŁKA']),one({ovr:95},['SUPER ZŁOTA PIŁKA']),one({},[DECADE_XI]),one({},['Liga Europy']),one({},['Liga Konferencji']),one({ovr:60},['Puchar Polski']),one({ovr:60},['Piłkarz sezonu — Serie A']),one({ovr:60},['Ratunek dla klubu — X'])],['gold','super','xi','el','ecl','cup','best','saviour']);
 // An edition belongs to the season for ever, and the great trophies never have one.
 const seen={};for(let i=0;i<4000;i++){const h=at(2030,{g:i%60,a:i/60|0}),e=cardEdition('goldish','Jan',h);assert.equal(cardEdition('goldish','Jan',h),e);seen[e]=(seen[e]||0)+1;assert.equal(cardEdition('gold','Jan',h),'');}
 assert.equal(Object.keys(seen).length,EDITION_SETS.old.length+1);assert.ok(seen.retro&&!seen.storm);
 // From the New Year on Retro is no longer printed, and older seasons keep theirs.
 {const now={};for(let i=0;i<4000;i++){const e=cardEdition('goldish','Jan',at(2030,{g:i%60,a:i/60|0,v:3}));now[e]=(now[e]||0)+1;}assert.equal(Object.keys(now).length,EDITION_SETS.now.length+1);assert.ok(!now.retro&&now.storm&&now.chrome&&now.graffiti&&now.chrome<now.fire);}
 assert.ok(seen['']>2000&&seen['']<2700&&seen.holo<60&&seen.fire>seen.neon&&seen.neon>seen.galaxy);
 // Seasons from before the great deck keep their old card: old kind, old pose, no edition, no hat.
 for(const [over,kind] of [[{ovr:95},'diamond'],[{g:45,ovr:80},'goldish'],[{rt:6,ovr:62},'silver'],[{m:57,ovr:40},'bronze']]){assert.equal(one({...over,v:undefined}),kind);const c=seasonCard(1);assert.ok(c.ed===''&&c.hat===false&&POSE_DECK.ATT.concat(POSE_DECK.MID,POSE_DECK.DEF,POSE_DECK.GK).includes(c.pose));assert.equal(c.pose,cardPose(kind,G.p.pos,G.p.name,1,0,true));}
 // A hat belongs to the season played during the holiday, not to the day of looking.
 one({ovr:60,hat:1});const real=santaDay;for(const day of [true,false]){santaDay=()=>day;assert.deepEqual([seasonCard(0).hat,seasonCard(1).hat],[false,1]);assert.ok(cardKey(seasonCard(1)).includes('czapka')&&!cardKey(seasonCard(0)).includes('czapka'));}
 for(const day of [true,false]){G=fresh();santaDay=()=>day;nyeDay=()=>false;G.S=runSeason(G);finishFlow(G);assert.deepEqual([G.hist[0].v,G.hist[0].hat],[3,day?1:undefined]);}santaDay=real;G=keep;}
santaDay=()=>false;
// ===== PHOTOS FROM THE FINALS =====
{const keep=[G.cab,G.hist,UI.celeb,G.cardSeen];G.hist=Array.from({length:20},(_,i)=>at(2026+i));const top='Mistrzostwo — '+LG.find(l=>l.t>=7).n,win=(y,t,i='🏆')=>({y,t,i});
 G.cab=[win(2029,'Mistrzostwa Świata 2030 — mistrzostwo','🌍'),win(2033,'Mistrzostwa Świata 2034 — mistrzostwo','🌍'),win(2031,'Euro 2032 — mistrzostwo','🛡️'),win(2030,'Liga Mistrzów'),win(2027,top),win(2028,top),win(2026,'Mistrzostwo — Klasa B'),win(2028,'Puchar Polski','🏅'),win(2032,'Puchar Polski','🏅'),win(2028,'Liga Europy'),win(2034,'Liga Konferencji')];
 for(const [y,f] of [[2037,'world'],[2041,'world'],[2035,'euro'],[2036,'cl']])G.hist.find(h=>h.y===y).fin=[f];
 const all=cardList().filter(isPhoto),show=c=>[c.id,c.kind,c.club,c.foot].join();
 assert.deepEqual(all.map(show).sort(),['fchampion2027,ftitle,Napoli,I liga 2028','fchampion2028,ftitle,Napoli,I liga 2029','fcl2030,fcl,Napoli,Finał 2031','fcl2036,lcl,Napoli,Finał 2037','fcup2028,fcup,Napoli,Polska 2029','fcup2032,fcup,Napoli,Polska 2033','fecl2034,feuropa,Napoli,Finał 2035','fel2028,feuropa,Napoli,Finał 2029','feuro2031,feuro,Polska,Euro 2032','feuro2035,leuro,Polska,Euro 2036','flow2026,flow,Napoli,Klasa B 2027','fworld2029,fworld,Polska,Mundial 2030','fworld2033,fworld,Polska,Mundial 2034','fworld2037,lworld,Polska,Mundial 2038','fworld2041,lworld,Polska,Mundial 2042']);
 // The first lost final is always the walk past the cup, and no picture comes back before its whole set.
 for(const id of ['feuro2035','fcl2036','fworld2037'])assert.equal(all.find(c=>c.id===id).pose,'phPassBy');for(const [p,q] of [['fworld2029','fworld2033'],['fworld2037','fworld2041'],['fchampion2027','fchampion2028'],['fel2028','fecl2034'],['fcup2028','fcup2032']])assert.notEqual(all.find(c=>c.id===p).pose,all.find(c=>c.id===q).pose);
 for(const kind in PHOTO_POSES){const n=PHOTO_POSES[kind].length,seen=Array.from({length:n},(_,i)=>cardPose(kind,'ATT','Jan Kowalski',0,i+1));assert.equal(new Set(seen).size,n);assert.equal(cardPose(kind,'ATT','Jan Kowalski',0,n+1),seen[0]);for(const id of seen)assert.ok(isLost({kind})||FINAL_CUPS[kind.slice(1)]?.text||PHOTO_TEXT[id],id);}
 assert.ok(new Set(Array.from({length:40},(_,i)=>cardPose('ftitle','ATT','Gracz '+i,0,1))).size>4);
 // Each country has a cup and a banner of its own.
 for(const l of LG){const t='Mistrzostwo — '+l.n,foot=photoPlace({t})+' 2031',c={kind:l.t>=7?'ftitle':'flow',foot};assert.ok(foot.length<=16&&!foot.includes('undefined')&&PHOTO_CUPS[photoCupKey(c)],l.n);assert.ok(titleWords(c).startsWith('MISTRZ'));}
 assert.deepEqual(['Premier League','La Liga','Ekstraklasa','I liga'].map(n=>{const c={kind:'ftitle',foot:photoPlace({t:'Mistrzostwo — '+n})+' 2031'};return titleWords(c)+photoCupKey(c);}),['MISTRZ ANGLIIpLEN','MISTRZ HISZPANIIpLES','MISTRZ POLSKIpLPL','MISTRZ!pLPL']);for(const id in CUPN)assert.ok(!photoPlace({t:CUPN[id],i:'🏅'}).includes('undefined'));
 for(const c of all){assert.ok(c.foot.length<=16&&c.id.length<=24&&!c.ed&&!c.hat&&CARD_CUP[c.kind]&&PHOTO_CUPS[CARD_CUP[c.kind]]&&c.back.text&&!/undefined|NaN/.test(JSON.stringify(c)),c.id);assert.ok(cardBack(c));}
 assert.ok(all.filter(isLost).length===4&&all.find(c=>c.id==='fworld2037').back.line.startsWith('Przegrany finał'));
 // The photo replaces the ordinary special card of the same trophy and shows up once.
 G.hist=G.hist.slice(0,4);G.cardSeen=0;UI.celeb=[];revealCard();revealCard();assert.deepEqual(UI.celeb.map(c=>c.reveal.kind),['fworld']);assert.ok(overlay().includes('Noc mistrzów świata!')&&overlay().includes('Na koniec kariery możesz wybrać'));
 G.hist=[at(2028)];G.cardSeen=0;UI.celeb=[];revealCard();assert.deepEqual(UI.celeb.map(c=>[c.reveal.kind,c.more]),[['ftitle',2]]);assert.ok(overlay().includes('czekają jeszcze 2 zdjęcia'));
 G.hist=[at(2037,{fin:['world']})];G.cab=[];G.cardSeen=0;UI.celeb=[];revealCard();assert.ok(UI.celeb.some(c=>c.reveal.kind==='lworld'));UI.celeb=UI.celeb.filter(c=>c.reveal.kind==='lworld');assert.ok(overlay().includes('Tak blisko mundialu<'));
 // Lost finals come from the season itself, also after penalties.
 assert.deepEqual([lostFinals({}),lostFinals({nt:{name:'Euro 2032',stage:'Finał',won:false}}),lostFinals({nt:{name:'Mistrzostwa Świata 2030',stage:'Finał'},eu:{code:'CL',out:'Finał'}}),lostFinals({nt:{name:'Euro 2032',stage:'MISTRZ!',won:true},eu:{code:'EL',out:'Finał'}})].map(x=>x.join()),['','euro','world,cl','']);
 assert.ok(!Object.keys(PHOTO_POSES).some(k=>PHOTO_POSES[k].some(id=>SIGMA_DECK.includes(id)||!POSES[id])));[G.cab,G.hist,UI.celeb,G.cardSeen]=keep;}
// ===== THE MEDIA BEFORE THE LAST TOURNAMENT =====
{const keep=G,cup=(age,name,over={})=>{G=fresh();G.p.age=age;G.p.fans=1000000;G.year=2037;Object.assign(G,over);G.S={year:2037,caps:7,nt:{name,stage:'Finał',won:false},m:[{comp:'L',label:'Kolejka 1',me:'A',opp:'B',min:90},{comp:'N',label:'Eliminacje',me:'Polska',opp:'X',min:90},{comp:'N',label:name+' — grupa A',me:'Polska',opp:'Y',min:90},{comp:'N',label:name+' — Finał',me:'Polska',opp:'Z',min:90}]};UI.celeb=[];UI.screen='game';UI.tab='game';return buzzMatch(G,G.S);},WC='Mistrzostwa Świata 2038';
 assert.equal(cup(33,WC),-1,'too young');assert.equal(cup(34,WC),2);assert.equal(cup(36,WC,{cab:[{y:2029,t:'Mistrzostwa Świata 2030 — mistrzostwo'}]}),-1,'already won');assert.equal(cup(36,'Euro 2038',{cab:[{y:2029,t:'Mistrzostwa Świata 2030 — mistrzostwo'}]}),2);
 const before=[{y:2033,wc:true}];assert.equal(cup(38,WC,{buzz:before}),-1,'once for each cup');assert.equal(cup(38,'Euro 2038',{buzz:before}),2);assert.equal(cup(42,WC,{buzz:before}),2,'the very last one');G.S.nt=null;assert.equal(buzzMatch(G,G.S),-1);
 for(const [tone,stage,won,sign] of [['bold','MISTRZ!',true,1],['bold','Ćwierćfinał',false,-1],['calm','Finał',false,1],['silent','odpadasz w grupie',false,-1],[null,'MISTRZ!',true,1]]){
  cup(42,WC,{buzz:before.slice()});Object.assign(G.S.nt,{stage,won});assert.equal(offerBuzz(1),false);assert.equal(offerBuzz(2),true);assert.equal(offerBuzz(2),false);assert.equal(nextBig(0),3);
  const html=overlay();assert.ok(html.includes('Media znowu to samo')&&html.includes('ostatni mundial. Tym razem naprawdę')&&!/undefined|NaN|null/.test(html));act('buzz',{k:'zle'});assert.equal(G.S.buzz.tone,null);
  if(tone){act('buzz',{k:tone});act('buzz',{k:'calm'});assert.equal(G.S.buzz.tone,tone);assert.ok(overlay().includes('Jadę na mundial'));}
  const fans=G.p.fans,sum={};settleBuzz(G,G.S,sum);settleBuzz(G,G.S,sum);assert.equal(Math.sign(G.p.fans-fans),sign,tone+stage);assert.equal(G.buzz.length,2);assert.equal(sum.buzz.tone,tone||'silent');
  UI.celeb=[{buzzEnd:sum.buzz}];assert.ok(!/undefined|NaN|null/.test(overlay()));assert.equal(overlay().includes('Przepraszamy!'),won);assert.equal(coverList().some(c=>c.title==='Przepraszamy!'),won);
 }
 G=keep;UI.celeb=[];}
// Every special card shows up once.
UI.celeb=[];G.hist=G.hist.slice(0,5);revealCard();revealCard();assert.equal(UI.celeb.length,2);assert.ok(overlay().includes('cardReveal'));
UI.celeb=[];G.hist=G.hist.slice(0,4);revealCard();assert.equal(UI.celeb.length,0);
retire(G);G.phase='retired';assert.equal(cardList()[0].kind,'legend');assert.ok(retScr().includes('data-id="legenda"'));
G=fresh();assert.equal(memoryShelf(),'');assert.equal(seasonMemories(),'');revealCard();
for(const t of ['Boisko Twojego imienia · X','Dotrzymane słowo · X'])assert.ok(trophyArt(t,'🏆').includes('<svg'));
console.log('Saga, homecoming, cards and covers OK');
`,ctx);
