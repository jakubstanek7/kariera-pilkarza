// The reward for a story, the strength of home, the growing town, the boy with the poster and the big transfer show.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({fs,DIR:__dirname,assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','transfer_show.js','homecoming.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};memoryImage=()=>'data:,x';
const clean=(html,what)=>assert.ok(html&&!/undefined|NaN|null|object Object|–|—/.test(html),what+': '+String(html).slice(0,400));
const fresh=(pos='ATT')=>{G=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});G.capsule={};UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];return G;};
const past=(club,n,from=2015)=>Array.from({length:n},(_,i)=>({y:from+i,club,titles:0,lg:'Premier League',pos:3,m:30,g:9,a:5,saves:0,clean:0,cs:0,rt:7.2,ovr:80,v:2}));
const other=()=>G.clubs.find(c=>c.name==='Arsenal');
// ===== NAGRODA ZA HISTORIĘ =====
for(const pos of ['ATT','MID','DEF','GK'])for(const id of ['skills','young','iron']){
 fresh(pos);assert.equal(giftOpen(G),false);G.origin={id:Object.keys(ORIGINS)[0],seen:[],won:G.year};G.phase='hub';for(const k in G.p.sk)G.p.sk[k]=70;G.p.ovr=ovrNow(G.p);
 assert.ok(giftTime());clean(giftWindow(),'nagroda');assert.equal((giftWindow().match(/data-a=origingift/g)||[]).length,3);assert.equal(giftLine(),'');
 const sum=()=>Object.values(G.p.sk).reduce((a,b)=>a+b,0),was=sum();act('origingift',{k:'x'});assert.ok(giftTime());act('origingift',{k:id});assert.equal(G.origin.gift,id);
 assert.equal(sum()-was,id==='skills'?6:0);assert.equal(G.p.slow,id==='young'?2:undefined);assert.ok(!giftTime());assert.equal(takeGift(G,'iron'),false);clean(originCard(),'karta historii');assert.ok(originCard().includes(giftName(id)));}
{// Everything at the top already: two powers are left.
 fresh();G.origin={id:Object.keys(ORIGINS)[0],seen:[],won:G.year};G.phase='hub';for(const k in G.p.sk)G.p.sk[k]=99;assert.deepEqual(originGifts(G).map(x=>x[0]),['young','iron']);clean(giftWindow(),'nagroda 99');}
{// A slower clock keeps more of the player.
 const at=slow=>{let n=0;for(let i=0;i<60;i++){fresh();for(const k in G.p.sk)G.p.sk[k]=85;G.p.ovr=ovrNow(G.p);G.p.age=35;if(slow)G.p.slow=2;naturalDev(G.p);n+=ovrNow(G.p);}return n/60;};
 assert.ok(at(true)>at(false)+.3,at(true)+' '+at(false));}
// ===== DOM DAJE SIŁĘ =====
{fresh();const root=rootsClub(G),away=other();G.cid=root.id;G.phase='hub';G.p.age=36;
 G.hist=past(root.name,8);assert.equal(homeLevel(G),0,'never left');assert.equal(townCard(),'');
 G.hist=[...past(root.name,2),...past(away.name,2)];assert.equal(homeLevel(G),0,'two seasons away are too few');
 G.hist=[...past(root.name,2),...past(away.name,5)];assert.equal(homeLevel(G),1);G.p.age=32;assert.equal(homeLevel(G),0);assert.equal(homeLevel(G,root.id,33),1);assert.equal(homeLevel(G,away.id,36),0);
 // The offer says what waits at home.
 G.cid=away.id;G.p.age=32;clean(homeOffer(root.id),'oferta z domu');assert.ok(homeOffer(root.id).includes('Dom daje siłę'));G.p.age=31;assert.equal(homeOffer(root.id),'');assert.equal(homeOffer(away.id),'');
 G.cid=root.id;G.p.age=36;G.homecoming={y:2000,gift:'wage',club:root.name,cid:root.id};
 let before=0;for(let n=1;n<5;n++){
  const lvl=Math.min(n,3);assert.equal(homeLevel(G),lvl);assert.ok(stayPlus(G)>=[0,2,3,4][lvl]);UI.celeb=[];homeNews(false);
  assert.equal(G.town.lvl,lvl);assert.equal(UI.celeb.length,n<4?1:0,'told once');if(n<4){clean(UI.celeb[0].t+UI.celeb[0].sub,'miasto '+n);const s=townScene(lvl);clean(s.t+s.sub,'scena');assert.equal(s.scene.level,lvl);}UI.celeb=[];
  clean(townCard(),'karta miasta');assert.equal((townCard().match(/class="ok"/g)||[]).length,lvl);
  if(n===1){
   // ===== DZIECIAK Z PLAKATU =====
   assert.ok(heirTime());clean(heirWindow(),'okno');act('heir',{k:'1'});assert.ok(G.heir.name&&!G.heir.no&&!heirTime());clean(heirLine(),'uczeń');}
  // A whole season at home takes nothing away.
  const sk={...G.p.sk};G.p.age=36;G.S=runSeason(G);const sum=finishFlow(G);assert.equal(sum.homeLvl,lvl);for(const k in sk)assert.ok(G.p.sk[k]>=sk[k],k);
  assert.equal(sum.heir.n,n);assert.ok(sum.heir.age>=15+n-1);clean(heirCard(sum.heir),'karta ucznia');G.ev=[];G.phase='hub';G.year=sum.y+1;G.S=null;}
 assert.equal(G.cab.filter(x=>x.t.startsWith('Pomnik na rynku')).length,1);
 // He takes the number at the very end.
 G.p.clubNum=9;endCareer();assert.equal(G.heir.num,9);assert.ok(G.cab.at(-1).t.includes(G.heir.name)||G.cab.some(x=>x.t.startsWith('Następca z numerem 9')));clean(heirLine(),'numer');assert.ok(heirLine().includes('numerem 9'));clean(townCard(),'karta na koniec');}
{// Only a signed shirt: no pupil. Leaving home means the number stays free.
 fresh();const root=rootsClub(G);G.cid=root.id;G.phase='hub';G.p.age=35;G.hist=past(other().name,5);G.homecoming={y:2000,gift:'wage'};act('heir',{k:'0'});assert.ok(G.heir.no&&!heirTime());assert.equal(heirLine(),'');G.S=runSeason(G);assert.equal(finishFlow(G).heir,undefined);endCareer();assert.equal(G.heir.num,undefined);
 fresh();G.cid=rootsClub(G).id;G.phase='hub';G.p.age=35;G.hist=past(other().name,5);takeHeir(G,true);G.heir.n=2;G.hist.push(...past(other().name,1));handOver(G);assert.equal(G.heir.num,undefined);
 for(const pos of ['ATT','MID','DEF','GK'])for(let n=1;n<12;n++)clean(heirCard({name:'Staś',age:15+n,n,pos}),pos+n);
 // The little fan from years ago comes back as a big one.
 fresh();G.cid=rootsClub(G).id;G.phase='hub';G.p.age=35;G.kid={name:'Kuba',age:9,club:rootsClub(G).name,y:G.year-7};assert.equal(heirFor(G).known,true);assert.equal(heirFor(G).age,16);clean(heirWindow(),'znajomy');}
{// Half the injuries at home, 30% fewer with the steel.
 fresh();const root=rootsClub(G),base=originInjury(G);G.origin={id:Object.keys(ORIGINS)[0],seen:[],won:1,gift:'iron'};const iron=originInjury(G);G.origin=null;G.cid=root.id;G.p.age=35;G.hist=past(other().name,5);
 assert.ok(Math.abs(originInjury(G)/base-.5)<.01);assert.ok(iron<base);}
// ===== WIELKI TRANSFER =====
for(const pos of ['ATT','MID','DEF','GK']){
 fresh(pos);G.hist=[...past('Lech Poznań U17',1),...past('Lech Poznań',2,2016),...past('Napoli',4,2018),...past('Arsenal',1,2022)];G.p.cs={...G.p.cs,m:240,g:180,a:60,cs:90,saves:500};G.p.balls=2;
 G.cab=[{y:2020,t:'Liga Mistrzów',i:''},{y:2020,t:'Mistrzostwo — Serie A',i:''},{y:2021,t:'Mistrzostwo — Serie A',i:''}];
 const paid={fee:3e8,y:2023,from:'Arsenal',to:'Real Madryt',record:true,old:{name:'Neymar',fee:222e6}},plan=epicPlan(paid);
 assert.deepEqual([...plan.voice.filter(v=>v.kind==='club').map(v=>v.text)],['Lech Poznań','Napoli','Arsenal']);assert.equal(plan.voice.at(-1).text,'Jan Kowalski');
 const beats=[...plan.voice.map(v=>v.t),plan.drop,...plan.drums,plan.count,plan.breath,plan.break,plan.end];assert.ok(beats.every((t,i)=>!i||t>beats[i-1]),'in order '+beats);assert.ok(plan.end===26.5&&plan.from===0,plan.end);
 const m=epicMoments();assert.ok(m.length>=3&&m.length<=6);m.forEach(x=>clean(x.text,'moment'));clean(plan.voice.map(v=>(v.lead||'')+' '+v.text).join(' '),'napisy');
 clean(paidScene(paid).sub,'rekord');assert.equal(paidScene(paid).scene.type,'record');
 // A young player with one club has a shorter show.
 G.hist=past('Lech Poznań',1);G.cab=[];G.p.balls=0;const small=epicPlan({...paid,from:'Lech Poznań'});assert.equal(small.voice.filter(v=>v.kind==='club').length,1);assert.equal(small.from,5);assert.equal(small.end,21.5);assert.ok(fs.statSync(DIR+'/'+SHOW_SONG.file).size>3e5);assert.equal((settingsHtml().match(/Johnnie_Holiday/g)||[]).length>0,true);
 // The next caption never comes before the last one is read.
 for(const p of [plan,small])p.voice.forEach((v,i)=>assert.ok(!i||v.t-p.voice[i-1].t>=1.2,'time to read'));
 G.fees=[{fee:4e7,y:2023},{fee:2e7,y:2020}];const best={fee:4e7,y:2023,from:'Napoli',to:'Arsenal'};assert.equal(ownBest(best),true);assert.equal(ownBest({...best,record:true}),false);assert.equal(ownBest({...best,fee:2e7}),false);assert.equal(ownBest(null),false);
 G.fees=[{fee:3e6,y:2023}];assert.equal(ownBest({...best,fee:3e6}),false);G.fees=[{fee:4e7,y:2023}];clean(paidScene(best).sub,'najdroższy');assert.equal(paidScene(best).scene.type,'deal');}
// Whole careers on their own: the offers, the town and the boy never break anything.
{let homes=0,heirs=0;for(let n=0;n<14;n++){fresh(['ATT','MID','DEF','GK'][n%4]);autoAlloc(G.p,40);
 while(G.p.age<42){G.S=runSeason(G);const sum=finishFlow(G);G.ev=[];autoAlloc(G.p,Math.max(0,G.pend?.pts||0));G.offers=genOffers(G);G.phase='offers';
  const back=G.offers.findIndex(o=>homeLevel(G,o.cid,G.p.age+1));if(back>=0)clean(homeOffer(G.offers[back].cid),'oferta');
  applyOffer(G,back>=0?back:autoPick(G));if(homeOpen(G))giveHome(G,'promise');homeNews(false);if(heirOpen(G)){takeHeir(G,true);heirs++;}if(homeLevel(G)){homes++;clean(townCard(),'karta');}}
 endCareer();if(G.heir?.num)clean(retScr().replace(/—|–/g,''),'koniec');}
 console.log('sezony w domu',homes,'uczniowie',heirs);assert.ok(homes>5);}
console.log('OK');
`,ctx);
