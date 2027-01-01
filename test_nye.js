// The New Year's Eve event: days, hats, stories, tasks, cards and what happens after it.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','event_art.js','crown_art.js','event_nye.js','ui.js'].filter(f=>fs.existsSync(__dirname+'/'+f)).map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};{const said=[];mpEmit=t=>said.push(t);
const real=Date.now,luck=Math.random,clock=t=>{Date.now=()=>Date.parse(t);polishAt=santaAt=0;};
// Polish midnight decides about the event, a week longer about the New Year cards.
const days=['2026-12-30T22:59:00Z','2026-12-30T23:01:00Z','2027-01-03T22:59:00Z','2027-01-03T23:01:00Z','2027-01-07T22:59:00Z','2027-01-07T23:01:00Z'];
assert.deepEqual(days.map(d=>{clock(d);return [nyeDay(),newYearWeek()];}),[[false,false],[true,true],[true,true],[false,true],[false,true],[false,false]]);
const fresh=(pos='ATT')=>{const g=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});g.tasks={};return g;};
// Hats go round, and only during the event.
clock('2027-01-01T12:00:00Z');G=fresh();
for(let i=0;i<4;i++){G.S=runSeason(G);finishFlow(G);assert.ok(G.ev.length<=4);G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);applyOffer(G,autoPick(G));}
assert.deepEqual(G.hist.map(h=>h.hat),[2,3,4,2]);assert.equal(seasonCard(1).hat,3);assert.notEqual(cardKey({...seasonCard(1),hat:2}),cardKey(seasonCard(1)));
clock('2027-01-04T12:00:00Z');G.S=runSeason(G);finishFlow(G);assert.equal(G.hist[4].hat,undefined);
// Stories: at most once in a career, never outside the event, and both answers always work.
clock('2027-01-01T12:00:00Z');G=fresh();G.S=runSeason(G);G.sum=finishFlow(G);G.nyeSeen=[];const seen=[];for(let i=0;i<300;i++){const id=nyeStory(G);if(id)seen.push(id);}
assert.equal(seen.length,NYE_STORIES.length);assert.equal(new Set(seen).size,seen.length);G.nyeSeen=[];clock('2027-01-04T12:00:00Z');for(let i=0;i<50;i++)assert.equal(nyeStory(G),null);
for(const [id] of NYE_STORIES)for(let i=0;i<2;i++)for(let n=0;n<8;n++){const text=EV[id].o[i][1](G);assert.ok(text&&!/undefined|NaN/.test(text),id+text);assert.ok(Number.isFinite(G.p.money)&&G.p.money>=0&&Number.isFinite(G.pend.pts));}
// Tasks. A season that meets one of them gives its card and a shared tick.
const match=(o={})=>({min:90,comp:'L',home:true,gf:1,ga:1,g:0,a:0,r:6.5,homeMinutes:[],awayMinutes:[],...o});
const season=(ms,over={})=>({st:{m:ms.length},ms,pos:G.p.pos,sum:{y:G.hist.at(-1).y,ovr0:70,ovr1:70,...over}});
const only=(c,ids)=>{Math.random=()=>.999;G.nye=[];const all={};nyeSeason(c,all);assert.deepEqual(G.nye.map(x=>x.k).sort(),[...ids].sort());assert.deepEqual(Object.keys(all).filter(k=>!/^nye:x/.test(k)).sort(),ids.map(k=>'nye:'+k).sort());};
clock('2027-01-01T12:00:00Z');G=fresh();G.S=runSeason(G);finishFlow(G);
only(season([match()]),[]);only(season([match({gf:5,ga:1})]),['nye']);only(season([match({gf:5,ga:1,min:0})]),[]);
only(season(Array.from({length:22},()=>match({gf:1,ga:0}))),['piccolo']);only(season(Array.from({length:10},()=>match({r:8.5}))),['dance']);
only(season(Array.from({length:6},()=>match({g:1}))),['sparkler']);only(season([...Array.from({length:5},()=>match({g:1})),match(),match({g:1})]),[]);
only(season(Array.from({length:4},()=>match({home:false,gf:1,ga:0}))),['sleigh']);only(season([match()],{ovr1:72}),['sunrise']);
only(season([1,2,3,4].map(()=>match({gf:2,ga:1,homeMinutes:[50,60],awayMinutes:[10]}))),['ice']);
G.p.pos='GK';only(season(Array.from({length:5},()=>match({r:8.5}))),['dance']);only(season(Array.from({length:4},()=>match({gf:0,ga:0}))),['sparkler']);G.p.pos='ATT';
// All seven tasks make a king, once for the whole account.
{const great=season(Array.from({length:22},(_,i)=>match({home:i%2===0,gf:5,ga:1,g:2,r:9,homeMinutes:i%2===0?[20,30,40,50,60]:[3],awayMinutes:i%2===0?[3]:[20,30,40,50,60]})),{ovr1:75});
 G.nye=[];G.nyeNew=undefined;const all={};said.length=0;assert.equal(nyeSeason(great,all),true);assert.equal(G.nye.length,8);assert.ok(all['nye:king']&&said[0].includes('Królem Sylwestra'));
 const again=copyG=>{G.nye=[];nyeSeason(great,all);return G.nye.map(x=>x.k);};assert.ok(!again().includes('king'));
 assert.equal(nyeDone(all),7);
 // The reveal shows the cards of the season together and the king alone.
 G.nye=[];delete all['nye:king'];delete all['nye:ice'];G.nyeNew=undefined;nyeSeason(great,all);UI.celeb=[];nyeReveal();assert.deepEqual(UI.celeb.map(c=>c.party.length),[7,1]);assert.equal(G.nyeNew,undefined);
 assert.ok(overlay().includes('Nowe karty: 7'));UI.celeb.shift();assert.ok(overlay().includes('Król Sylwestra!'));UI.celeb=[];
 assert.equal(cardList().filter(c=>LIMITED_POSE[c.kind]).length,8);for(const c of nyeCards()){assert.ok(c.id.length<=24&&c.back.text&&!c.ed&&POSES[c.pose],c.kind);assert.ok(cardBack(c).includes(c.back.text));}}
// A triple crown in the event gives two cards, outside of it only the ordinary one.
{const g=G,y=g.hist.at(-1).y,keep=JSON.stringify(G);clock('2027-01-01T12:00:00Z');G.hist.at(-1).hat=2;G.cab.push({y,t:'Potrójna korona — Lech',i:'👑'});G.nye=[];G.nyeNew=undefined;Math.random=()=>.999;
 const kinds=()=>cardList().filter(c=>/^(triple|nyecrown)$/.test(c.kind)).map(c=>c.kind);assert.deepEqual(kinds(),['nyecrown','triple']);
 nyeSeason(season([match()],{triple:{y}}),{});assert.deepEqual([...G.nyeNew],['nyecrown']);assert.ok(said.at(-1).includes('Sylwestrowa korona'));UI.celeb=[];nyeReveal();assert.ok(overlay().includes('Sylwestrowa korona!'));{const was=UI.screen;UI.screen='game';assert.ok(nyeBody({}).includes('Zdobyta w tej karierze'));UI.screen=was;}
 const c=nyeCards()[0];assert.ok(c.id.length<=24&&isLimited(c)&&c.back.text&&POSES[c.pose]);UI.celeb=[];
 G.hist.at(-1).hat=undefined;assert.deepEqual(kinds(),['triple']);G.nyeNew=undefined;nyeSeason(season([match()],{triple:{y}}),{});assert.equal(G.nyeNew,undefined);G=JSON.parse(keep);}
// Ordinary prizes: every one pays exactly once in a career and the ticks are shared.
{const c=season([match({derby:true,gf:4,ga:0,home:false,g:1,r:9.1,goalMinutes:[88]}),...Array.from({length:5},()=>match({gf:2,ga:0,g:1}))],{pos:2,sal:100000,tro:[{t:'Puchar'}]}),all={};
 G.nyeGot=undefined;G.p.fans=1e5;G.p.money=0;G.pend.pts=0;UI.celeb=[];nyeSeason(c,all);
 assert.deepEqual([...G.nyeGot].sort(),NYE_EXTRA.map(t=>t.id));assert.equal(G.pend.pts,10);assert.equal(G.p.money,55000);assert.ok(G.p.fans>113000);assert.equal(c.sum.nyePrize.length,8);
 assert.ok(overlay().includes('Zadania eventowe: 8'));const before=[G.p.money,G.p.fans,G.pend.pts];nyeSeason(c,all);assert.deepEqual([G.p.money,G.p.fans,G.pend.pts],before);
 assert.deepEqual(nyeCount(all),[NYE_TASKS.concat(NYE_EXTRA).filter(t=>all['nye:'+t.id]).length,15]);UI.celeb=[];
 UI.page=undefined;const page=tasksScr();assert.ok(page.includes('Zadania za nagrody')&&page.includes('Eventowe'));UI.page='start';assert.ok(!tasksScr().includes('Zadania za nagrody'));UI.page=undefined;
 delete G.nyeGot;}
// A season with a story of its own has an ordinary card for it.
for(const k in MARK_POSE){const h=G.hist[0],i=G.hist.push({...h,y:h.y+90,ovr:70,g:3,a:1,rt:7,m:25,mk:k})-1;assert.equal(seasonKind(G.hist[i],i),k);assert.ok(POSES[seasonCard(i).pose],k);assert.ok(!isLimited(seasonCard(i)));G.hist.pop();}
// The one in a billion falls only during the event and only once in a career.
Math.random=()=>0;G.nye=[];nyeSeason(season([match()]),{});assert.ok(G.nye.some(x=>x.k==='rocket'));nyeSeason(season([match()]),{});assert.equal(G.nye.filter(x=>x.k==='rocket').length,1);
UI.celeb=[{reveal:nyeCard({y:G.hist[0].y,k:'rocket'}),party:[nyeCard({y:G.hist[0].y,k:'rocket'})]}];assert.ok(overlay().includes('Jedna na miliard!'));UI.celeb=[];
assert.ok(nyeBanner().includes('Sylwester 2026')&&nyeStrip());
clock('2027-01-05T12:00:00Z');G.nye=[];nyeSeason(season([match({gf:5,ga:1})]),{});assert.ok(G.nye.every(x=>['sunrise','ice'].includes(x.k)),'only the New Year cards are left');assert.ok(nyeBanner().includes('Nowy Rok 2027'));
clock('2027-01-08T12:00:00Z');G.nye=[];assert.equal(nyeSeason(season([match({gf:5,ga:1})]),{}),false);assert.equal(G.nye.length,0);assert.equal(nyeBanner()+nyeStrip(),'');UI.page='event';assert.ok(tasksScr().includes('Teraz nie ma żadnego eventu'));UI.page=undefined;
Math.random=luck;
// The ticks survive the way through an account and an album; anything else does not.
assert.deepEqual(Object.keys(cleanStickers({'nye:dance':1,'nye:king':1,'nye:rocket':1,'nye:x':1,'nye:x8':1,'nye:x9':1})),['nye:dance','nye:king','nye:x8']);
// Real seasons go through the same door as the stickers.
clock('2026-12-31T12:00:00Z');G=fresh();let got=0;for(let i=0;i<12;i++){G.S=runSeason(G);const sum=finishFlow(G);checkTasks(sum,true);G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);applyOffer(G,autoPick(G));}
assert.ok(G.nye.length&&nyeDone()===G.nye.filter(x=>tGet()['nye:'+x.k]).length);assert.ok(!G.nyeNew,'the fast mode opens no windows');
for(const c of nyeCards())assert.ok(G.hist.some(h=>c.id===c.kind+h.y));
Date.now=real;console.log('nye ok');}
`,ctx);
