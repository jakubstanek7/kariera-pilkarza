// Season show, the wall, the big moments and the cards of defenders and goalkeepers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},st=new Map(),load=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const ctx=vm.createContext({console,assert,location:{},navigator:{},URLSearchParams,document:{querySelector:q=>q==='#app'?{querySelector:()=>null}:null,addEventListener:noop,getElementById:()=>null,querySelectorAll:()=>[]},window:{scrollTo:noop,addEventListener:noop},localStorage:{removeItem:k=>st.delete(k),getItem:k=>st.get(k)??null,setItem:(k,v)=>st.set(k,v)},setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const art=f=>fs.existsSync(__dirname+'/'+f)?load(f):'';
vm.runInContext(['engine.js','event_art.js','crown_art.js','sticker_art.js','event_nye.js','season_reel.js','defence_era.js'].map(load).join('\n')+'\n'+art('story_art.js')+'\n'+art('defence_art.js')+'\n'+load('ui.js')+`
render=()=>{};revealRender=()=>{};mpEmit=()=>{};nyeDay=()=>false;newYearWeek=()=>false;recordActivity=()=>{};
const fresh=(pos,n='Jan Kowalski')=>{G=newCareer(n,pos,{},{region:'wlkp_n',code:''});autoAlloc(G.p,40);G.tasks={};G.taskFrom=0;UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];return G;};
const clean=(h,w)=>assert.ok(!/undefined|NaN|null|\\[object/.test(h),w+': '+(h.match(/.{40}(undefined|NaN|null|\\[object).{20}/)||[''])[0]);

// ----- Mur -----
const mt=(ga,min=90,o={})=>({min,ga,gf:1,g:0,a:0,saves:0,comp:'L',...o});
assert.deepEqual(wallRun(2,[mt(0),mt(0),mt(1),mt(0)]),{run:1,best:4});
assert.deepEqual(wallRun(0,[mt(0),mt(2,20),mt(0),mt(0,90,{comp:'F'})]),{run:2,best:2},'a short visit and a farewell do not count');
assert.deepEqual([0,2,3,5,7,9,30].map(wallPoints),[0,0,1,3,6,8,12]);
assert.deepEqual([1,2,4,5,12,22].map(matchWord),['mecz','mecze','mecze','meczów','meczów','mecze']);
fresh('DEF');G.pend={pts:10};G.p.fans=10000;G.wall={run:3,top:4};
{const sum={pts:{tot:10,lines:[]}};settleWall(G,{m:[mt(0),mt(0),mt(3),mt(0)]},sum);assert.equal(sum.wall.n,5);assert.ok(sum.wall.top&&sum.wall.fans>0);assert.equal(G.pend.pts,13);assert.equal(sum.pts.tot,13);assert.deepEqual(G.wall,{run:1,top:5});
 clean(wallResult(sum.wall),'mur');clean(wallCard(),'mur w klubie');assert.ok(wallCard([mt(0),mt(0)]).includes('3 mecze bez straty gola'));wallPage(sum.wall);assert.equal(UI.celeb[0].page.kind,'mur');}
fresh('ATT');{const sum={pts:{tot:10,lines:[]}};settleWall(G,{m:[mt(0),mt(0),mt(0)]},sum);assert.ok(!sum.wall&&!G.wall&&wallCard()==='');}

// ----- Wielkie chwile -----
let moments=0,seasons=0,kinds={};
for(const pos of ['DEF','GK','ATT'])for(let n=0;n<6;n++){fresh(pos,'Gracz '+pos+n);
 for(let y=0;y<9;y++){G.S=runSeason(G);G.phase='playing';const list=G.S.m.filter(m=>m.era);
  if(pos==='ATT')assert.equal(list.length,0);else{seasons++;moments+=list.length;}
  assert.ok(list.length<=2);
  for(const m of list){kinds[m.era.k]=(kinds[m.era.k]||0)+1;assert.ok(m.min>=88&&eraFits(G,m)&&!m.pen&&!m.lastMinute);assert.ok(eraWaits(m)&&nextBig(G.S.m.indexOf(m))===G.S.m.indexOf(m));
   if(m.era.k!=='line'){const c=eraClue(m);assert.ok([0,1,2].map(p=>eraChance(m,p)).every((v,p,all)=>v<=all[c[1]]&&v>=all[c[2]]));}
   else{const [a,w]=eraZone(m);assert.ok(a>.1&&a+w<.9&&w>.1);}
   const before=[m.r,G.S.st.rs,m.saves||0,m.gf,m.ga,G.S.st.cs];settleEra(G,m,y%2===0,y%4===0);
   if(y%2===0){assert.ok(m.r>=before[0]&&Math.abs(G.S.st.rs-before[1]-(m.r-before[0]))<1e-9);assert.equal(m.saves||0,before[2]+(m.era.k==='solo'?1:0));assert.deepEqual([m.gf,m.ga,G.S.st.cs],before.slice(3),'a success keeps the score');}else{assert.ok(m.r<before[0]);assert.deepEqual([m.gf,m.ga],[before[3],before[4]+1],'a mistake is a goal');}
   if(finalPenalty(m)&&!m.shootout)resolvePenalty(G,m,{winner:m.opp});const r=m.r;settleEra(G,m,true);assert.equal(m.r,r,'only once');assert.ok(!eraWaits(m));}
  finishFlow(G);G.ev=[];G.offers=genOffers(G);if(crisisOpen(G))answerCrisis(G,'leave');applyOffer(G,autoPick(G));}}
console.log('chwile',moments,'sezony',seasons,kinds);assert.ok(moments/seasons>.8&&kinds.line&&kinds.duel&&kinds.solo);
for(const k in ERA_CLUES)for(const [t,a,b] of ERA_CLUES[k])assert.ok(t.length<90&&a!==b&&a<3&&b<3);
// The goalkeeper in a final: three kicks, one save.
{let saved=0;for(let i=0;i<3000;i++)if([0,1,2].some(n=>guardSide('k'+i,n)===(i+n)%3))saved++;assert.ok(saved>1950&&saved<2250,String(saved));}
(async()=>{
 fresh('GK');G.S={year:2030,club:G.cid,st:{rs:70,saves:3},m:[],cup:{name:'Puchar',won:false,out:null},myClubName:null};
 const m={...mt(1),saves:3,r:7,me:clubOf().name,opp:'Rywal',comp:'C',label:'Puchar — Finał',pen:'k-'};G.S.m=[m];
 const r=await settleKick(m,null,null,{won:true,kicks:[[0,1],[2,2]]});assert.equal(r.winner,m.me);assert.equal(m.pen,'k+');assert.ok(G.S.cup.won);assert.equal(m.saves,4);assert.equal(m.r,7.6);assert.equal(G.era.pen,1);assert.equal(eraCard(G,G.S,{m:30}),'spider');
 // ----- Karty -----
 fresh('DEF');const S={m:[{...mt(0),era:{k:'line',done:2}}],club:G.cid,pos:2},h=mk=>({y:2030,club:clubOf().name,lg:'x',pos:2,m:30,g:1,a:1,clean:16,rt:7.2,ovr:96,v:3,mk});
 assert.equal(eraCard(G,S,{m:30}),'goalline');G.hist=[h('goalline')];G.captainClub=G.cid;assert.equal(eraCard(G,S,{m:30}),'rearguard');assert.equal(eraCard(G,{...S,m:[mt(0),mt(0),mt(0),mt(0),mt(0)]},{m:30}),'bricks');
 for(const k of BACK_CARDS){G.hist=[h('x'),h(k)];assert.equal(seasonKind(G.hist[1],1),k);const c=seasonCard(1);clean(JSON.stringify(c.back),k);assert.ok(POSES[c.pose],k);assert.ok(load_friends.includes("'"+k+"'"),'album '+k);}
 // ----- Skrót sezonu -----
 fresh('DEF');G.hist=[h('bricks')];const sum={y:2030,club:clubOf().name,pos:2,avg:7.1,st:{m:30,g:1,a:2,cs:12}};
 UI.celeb=[{t:'Puchar',scene:{type:'cup'}},{nick:'Skała'},{pack:['wall5'],full:[]},{curse:{kind:'start',lost:[]},y:2030},{t:'REKORD KLUBU!',sub:'x',icon:'📜',page:{kind:'record',value:'32'}},{reveal:seasonCard(0)}];
 packReel(sum);assert.deepEqual(UI.celeb.map(c=>c.reel?'skrót':c.scene?.type||'klątwa'),['cup','klątwa','skrót']);
 const show=UI.celeb[2];assert.deepEqual(show.reel.map(c=>Object.keys(c).find(k=>/nick|pack|page|reveal|end/.test(k))),['nick','page','pack','reveal','end']);
 UI.celeb=[show];let t=1e6;const real=Date.now;Date.now=()=>t;
 for(let i=0;i<show.reel.length;i++){const html=overlay();clean(html,'strona '+i);assert.ok(html.includes('reelBars')&&!/data-a=cel/.test(html),'strona '+i);assert.equal(html.includes('Pomiń wszystko'),i<show.reel.length-1);if(i===show.reel.length-1)break;t+=1000;reelStep('next');reelStep('next');assert.equal(show.i,i+1,'a double tap goes one page');}
 t+=1000;reelStep('back');assert.equal(show.i,3);
 // A late sticker joins the show without moving the pages already seen.
 UI.celeb.push({pack:['wall7'],full:[]});packReel(sum);assert.equal(UI.celeb.length,1);assert.equal(show.i,3);assert.ok(show.reel[3].reveal&&show.reel[4].pack&&show.reel[5].end);
 t+=1000;reelStep('skip');assert.equal(UI.celeb.length,0);
 UI.celeb=[{t:'AWANS!',sub:'a',page:{kind:'promo'}}];packReel(sum);assert.equal(UI.celeb[0].reel.length,1,'one page needs no ending');assert.ok(!overlay().includes('Pomiń wszystko'));t+=1000;reelStep('next');assert.equal(UI.celeb.length,0);packReel(sum);assert.equal(UI.celeb.length,0);Date.now=real;
 // Whole seasons: never more than one small window, no matter how much has happened.
 let most=0;for(const pos of ['ATT','MID','DEF','GK']){fresh(pos,'Sezon '+pos);for(let y=0;y<18;y++){G.S=runSeason(G);G.phase='playing';UI.celeb=[];RV.on=false;toSummary();if(RV.on){RV.on=false;publishBallon(G.sum);}
  const shows=UI.celeb.filter(c=>c.reel);assert.ok(shows.length<=1);assert.ok(UI.celeb.every(c=>c.reel||reelBig(c)));for(const s of shows)for(s.i=0;s.i<s.reel.length;s.i++)clean(reelWindow(s),'sezon '+y+' strona '+s.i);
  most=Math.max(most,shows[0]?.reel.length||0);clean(sumScr(),'podsumowanie');G.ev=[];autoAlloc(G.p,Math.max(0,G.pend?.pts||0));G.offers=genOffers(G);G.phase='offers';if(crisisOpen(G))answerCrisis(G,'leave');applyOffer(G,autoPick(G));}}
 console.log('najdłuższy skrót',most);assert.ok(most>3);
 // ----- Zadania -----
 const done=(id,c)=>taskDone(TASK[id],{era:{},wallTop:0,pos:'DEF',ms:[],st:{},hist:[],cab:[],...c});
 assert.ok(done('wall5',{wallTop:5})&&!done('wall5',{wallTop:4})&&done('wall7',{wallTop:7})&&done('line1',{era:{line:1}})&&!done('line1',{})&&done('duel5',{era:{duel:5}})&&done('solo5',{pos:'GK',era:{solo:5}})&&done('penhero',{era:{pen:1}})&&done('saves150',{pos:'GK',st:{saves:150}})&&done('goalzero',{ms:[{g:1,ga:0}]}));
 assert.ok(done('rocksolid',{ms:Array.from({length:30},(_,i)=>mt(i<24?1:0))})&&!done('rocksolid',{ms:Array.from({length:30},(_,i)=>mt(i<25?1:0))}));assert.ok(!done('wall5',{pos:'ATT',wallTop:9}));
 assert.equal(PAGES.find(p=>p.id==='linia').tasks.filter(Boolean).length,9);assert.ok(TASKS.every(t=>PAGES.some(p=>p.tasks.includes(t))));
 // ----- Błąd kończy się golem -----
 {let goals=0,pens=0;for(const pos of ['DEF','GK'])for(let y=0;y<14;y++){if(!y)fresh(pos,'Gol '+pos);G.S=runSeason(G);
  if(pos==='GK')assert.ok(!G.S.m.some(m=>m.lastMinute),'the keeper only has the penalties');
  for(const m of G.S.m.filter(m=>m.era)){
   const t=()=>{const r=G.S.table.find(r=>r.id===G.S.club);return [r.w,r.d,r.l,r.gf,r.ga,r.pts];},a=t(),d=m.gf-m.ga,cs=G.S.st.cs,had=m.cs,rs=G.S.st.rs,r=m.r;
   // The page closed in the middle of the moment: the goal still counts.
   m.era.done=-1;m.era.open=1;eraOwed(G);const b=t(),win=/^L$/.test(m.comp);goals++;
   assert.equal(m.gf-m.ga,d-1);assert.ok(m.era.goal&&!m.era.open);if(m.gh!=null)assert.equal(m.gh+m.ga2,m.gf+m.ga);assert.equal(m.homeMinutes.length+m.awayMinutes.length,m.gf+m.ga);
   assert.equal(G.S.st.cs,cs-(had?1:0));assert.ok(m.r<r&&Math.abs(G.S.st.rs-rs-(m.r-r))<1e-9);
   if(win){assert.deepEqual(b,[a[0]-(d===1),a[1]+(d===1)-(d===0),a[2]+(d===0),a[3],a[4]+1,a[5]-(d===1?2:d===0?1:0)]);assert.ok(b[5]===b[0]*3+b[1]||G.S.table.some(r=>r.minus));assert.equal(G.S.table[G.S.pos-1].id,G.S.club);assert.equal(clubOf().newPos,G.S.pos);assert.equal(G.S.table.reduce((n,r)=>n+r.w-r.l,0),0);assert.equal(G.S.table.reduce((n,r)=>n+r.gf-r.ga,0),0);}
   else{assert.ok(d===2||d===1&&/— Finał$/.test(m.label));if(d===1){assert.ok(finalPenalty(m));pens++;}}
   const again=m.ga;eraOwed(G);settleEra(G,m,false);assert.equal(m.ga,again,'one goal only');
  }
  G.S.m.forEach(m=>{if(finalPenalty(m)&&!m.shootout)resolvePenalty(G,m,{winner:m.me,team:m.me,shooter:null});});toSummary();if(RV.on){RV.on=false;publishBallon(G.sum);}UI.celeb=[];G.ev=[];autoAlloc(G.p,Math.max(0,G.pend?.pts||0));G.offers=genOffers(G);G.phase='offers';if(crisisOpen(G))answerCrisis(G,'leave');applyOffer(G,autoPick(G));}
 console.log('gole po błędzie',goals,'finały do karnych',pens);assert.ok(goals>20);}
 // A room has one table for everybody, so a goal there never changes points.
 fresh('DEF');G.wcode='POKOJ';G.S={hum:{}};assert.ok(!eraFits(G,{comp:'L',gf:1,ga:0,label:'Kolejka 1'})&&eraFits(G,{comp:'L',gf:2,ga:0,label:'Kolejka 1'})&&!eraFits(G,{comp:'C',gf:2,ga:0,label:'Puchar — Finał'}));G.wcode=null;
 // ----- Jeden karny w finale, nie dwa -----
 fresh('GK');{const m={...mt(1),saves:3,r:7,me:clubOf().name,opp:'Rywal',comp:'C',label:'Puchar — Finał',pen:'k-'};G.S={year:2030,club:G.cid,st:{rs:70,saves:3},m:[m],cup:{name:'Puchar',won:false,out:null},myClubName:null};
  let opened=0;const o=eraOpen,e=liveEnd;eraOpen=()=>{opened++;throw Error('second penalty');};liveEnd=()=>{};
  const L={match:m,home:m.me,shooting:true,moment:{save:{team:m.me,name:G.p.name},flight:{side:2,keeper:2}}};await guardFinal(L);assert.equal(opened,0);assert.equal(m.pen,'k+');assert.ok(!L.shooting&&!L.error);eraOpen=o;liveEnd=e;}
 // ----- Przycisk filmiku i wydarzenia -----
 {let film=0;const f=showReel;showReel=()=>film++;act('reel',{});assert.equal(film,1,'the film button');showReel=f;}
 fresh('DEF');G.year=2030;G.pend={pts:3};G.ev=['gym','orgHouse','coachIdea'];toEvents();
 for(let i=0;i<3;i++){assert.equal(G.evN,3);clean(evScr(),'wydarzenie '+i);assert.ok(evScr().includes('Wydarzenie '+(i+1)+' z 3')&&evScr().includes('data-a=evo'));act('evo',{i:1});clean(evScr(),'odpowiedź '+i);assert.ok(evScr().includes('data-a=evn'));act('evn',{});}assert.equal(G.phase,'alloc');
 for(const id of Object.keys(EV)){if(id==='coachIdea'||/^org|^nye/.test(id))continue;G.phase='events';G.ev=[id];G.evN=1;clean(evScr(),id);assert.ok(!/<h2>[^<]*\\p{Extended_Pictographic}/u.test(evScr()),id);assert.ok(!evScr().includes('<h2></h2>'),id);}
 assert.deepEqual(eventHead('🧠 Mentor z klubu'),['🧠','Mentor z klubu']);assert.deepEqual(eventHead('Cisza w tunelu'),['⚽','Cisza w tunelu']);assert.deepEqual(eventHead('📺 „Następca wszystkich”'),['📺','„Następca wszystkich”']);
 assert.equal(eventGains('Kuzyn rusza kibiców: +300. Masz −20 tys. €, a <b data-x="+5">tak</b> i +3 punkty.'),'Kuzyn rusza kibiców: <b>+300</b>. Masz <b>−20 tys. €</b>, a <b data-x="+5">tak</b> i <b>+3 punkty</b>.');
 console.log('test_era OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
`.replace('load_friends',()=>JSON.stringify(load('friends.js'))),ctx);
