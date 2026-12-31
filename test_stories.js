// Drawn beginnings, the press conference before great matches and the player's own goal celebration.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,structuredClone,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:noop,setInterval:()=>1,clearInterval:noop,clearTimeout:noop});
const run=code=>vm.runInContext(code,ctx);
run(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`;recordActivity=()=>{};nyeDay=()=>false;
 const start=(pos='ATT',id)=>{G=newCareer('Jan Nowak',pos,{},{region:'wlkp_n',code:''});UI.slot=1;UI.celeb=[];if(id)assert.ok(startOrigin(G,id));};
 const season=()=>{G.S=runSeason(G);const s=finishFlow(G);return s;},next=()=>{G.ev=[];autoAlloc(G.p,Math.max(0,G.pend.pts));G.offers=genOffers(G);applyOffer(G,autoPick(G));};`);
(async()=>{
 // Every story fits every position and says something at every moment.
 run(`for(const id of Object.keys(ORIGINS))for(const pos of ['GK','DEF','MID','ATT']){
  start(pos,id);const texts=[originText(G),originText(G,'goal'),originCard(),originWindow({origin:true})].join(' ');assert.ok(!/undefined|NaN|null/.test(texts),id+pos+texts);
  assert.ok(originSkills(G).length>=2||ORIGINS[id].level);const [n,max]=originStep(G,null);assert.ok(n>=0&&max>0&&n<max);assert.ok(!startOrigin(G,id));
  for(const e of ORIGINS[id].events)for(const [,f] of EV[e].o){G.pend={pts:0};assert.match(f(G),/\\S/);}
 }`);
 // Room and solo starts share the six branching stories. Saved decisions change the later scene.
 run(`for(const id of ['hala','trybuna','notes','bus','walizka','radio','latarnia','zmiana','lod','clasicoBarca','clasicoReal']){
  assert.ok(ROOM_STORIES.includes(id)||CLASSIC_PAIR.includes(id));
  const later=[];
  for(const choice of [0,1]){
   start('MID',id);const s=season();assert.ok(Number.isFinite(s.pts.tot));
   G.hist.length=2;const [first,last]=ORIGINS[id].events;
   assert.equal(originEvent(G),first);EV[first].o[choice][1](G);
   G=JSON.parse(JSON.stringify(G));G.hist.length=8;assert.equal(originEvent(G),last);
   later.push(evText(EV[last].x));EV[last].o[choice][1](G);assert.equal(originEvent(G),null);
  }
  assert.notEqual(later[0],later[1]);
 }
 start('GK','bus');G.pend={pts:0};const busGame={comp:'L',min:90,home:false,gf:1,ga:0};
 settleOrigin(G,{year:2026,m:[busGame,{...busGame,home:true},{...busGame,min:0},{...busGame,comp:'N'}]},{});
 assert.equal(G.origin.n,1);
 start('ATT','walizka');G.hist=[{club:'A',m:15},{club:'B',m:19},{club:'A',m:6}];assert.equal(originStep(G,null)[0],1);`);
 // Its events never reach a player without that story.
 run(`for(let i=0;i<6;i++){start();for(let y=0;y<6;y++){season();assert.ok(!G.ev.some(e=>EV[e].own));next();}}`);
 // One season with the last missing match: the goal is reached once, with a trophy, points and a card.
 run(`start('ATT','kontuzja');G.p.cs.m=399;var s=season();while(!s.st.m){next();s=season();}`);
 assert.equal(run('s.origin.prize'),'Czterysta razy na przekór');assert.equal(run("G.cab.filter(c=>c.t.startsWith('Moja historia')).length"),1);assert.equal(run('seasonCard(G.hist.length-1).kind'),'story');
 assert.ok(run('trophyArt("Moja historia · x","📖")').includes('HISTORIA'));run('next();s=season()');assert.equal(run('s.origin'),undefined);
 // The great talent: far ahead at sixteen, three giants before the first match, a sure place until eighteen and slower growth from twenty-three.
 run(`for(const pos of ['GK','DEF','MID','ATT']){start(pos,'talent');
  assert.equal(G.p.ovr,ORIGINS.talent.level[pos]);assert.ok(G.origin.from<=42&&G.p.peak===G.p.ovr);assert.equal(G.origin.bids.length,3);
  const best=Math.min(...G.origin.bids.map(id=>G.clubs[id].s0));assert.ok(G.clubs.every(c=>c.s0<=best||G.origin.bids.includes(c.id)||/u17|sa/.test(c.lg)));
  UI.screen='game';UI.tab='game';assert.equal((overlay().match(/data-a=talent/g)||[]).length,3);assert.ok(!/undefined|NaN/.test(overlay()));
  save();G=loadN(1);assert.match(overlay(),/data-a=talent/);const want=G.origin.bids[1];act('talent',{i:'9'});assert.ok(G.origin.bids);act('talent',{i:'1'});
  assert.equal(G.cid,want);assert.ok(!G.origin.bids&&G.cy===3&&!overlay().includes('data-a=talent'));UI.celeb=[];act('talent',{i:'0'});assert.equal(G.cid,want);
  G.S=runSeason(G);assert.equal(G.S.role,'podstawowy');finishFlow(G);G.ev=[];const paid=payRate(G);assert.equal(paid,TALENT_PAY);assert.equal(genOffers(G).find(o=>o.stay).role,'podstawowy');
  assert.equal(promisedRole(G,want,19,'rezerwa'),'rezerwa');assert.equal(promisedRole(G,want+1,17,'rezerwa'),'rezerwa');assert.equal(promisedRole(G,want,17,'gwiazda'),'gwiazda');}`);
 run(`start('ATT','talent');signTalent(G,0);G.p.age=22;s=season();assert.ok(!s.pts.lines.some(l=>l[0].startsWith('Wielki talent')));next();s=season();assert.ok(s.pts.lines.some(l=>l[0].startsWith('Wielki talent')&&l[1]<0));assert.match(originCard(),/nie udało/)`);
 for(const [age,won] of [[22,true],[23,false]]){
  run(`revealRender=revealTimer=()=>{};start('ATT','talent');signTalent(G,0);G.p.age=${age};G.S=runSeason(G);G.phase='summary';s=finishFlow(G,true);delete s.decade;s.ballon.base=[{name:'Jan Nowak',you:true,score:200,club:'A'},{name:'B',score:1,club:'B'}];UI.celeb=[];ballonFinal(s);RV.bronze=null;RV.on=false;publishBallon(s)`);
  assert.equal(run('G.p.balls>0'),true);assert.equal(run('!!G.origin.won'),won);assert.equal(run('UI.celeb.some(c=>/CEL ŻYCIA/.test(c.t||""))'),won);assert.equal(run("G.cab.filter(c=>c.t.startsWith('Moja historia')).length"),Number(won));
 }
 // Every other head start gives what its window promises and pays for it from twenty-three.
 run(`for(const id of Object.keys(ORIGINS))for(const pos of ['GK','DEF','MID','ATT']){const o=ORIGINS[id];start(pos);const cash=G.p.money;start(pos,id);
  assert.equal(G.p.money,cash+(o.money||0));if(o.fans)assert.ok(G.p.fans>=o.fans);const box=originWindow({});assert.equal(box.includes('Na start '),!!o.money);assert.equal(box.includes('najlepszych klubów'),id==='talent');assert.equal(box.includes('z zagranicy'),id==='zagranica');assert.equal(/Od 23 lat/.test(box),!!o.bloom);
  assert.ok(o.level||!o.bloom);assert.ok(o.level&&(o.perk||o.bloom));assert.equal(box.includes('Bonus na całą karierę'),!!o.perk);if(o.level)assert.ok(G.p.ovr===o.level[pos]&&G.origin.from<G.p.ovr);assert.equal(!!G.origin.bids,id==='talent'||id==='zagranica');}`);
 run(`start('MID','zagranica');UI.screen='game';UI.tab='game';assert.equal(new Set(G.origin.bids).size,3);assert.ok(G.origin.bids.every(id=>/^(ere|por)$/.test(G.clubs[id].lg)));assert.match(overlay(),/zagraniczne kluby/);assert.doesNotMatch(overlay(),/najsilniejsze kluby świata/);
  const want=G.origin.bids[2];act('talent',{i:'2'});assert.ok(G.cid===want&&G.cy===3&&payRate(G)===1);UI.celeb=[];G.S=runSeason(G);assert.ok(/podstawowy|gwiazda/.test(G.S.role));finishFlow(G);`);
 run(`start('ATT','legenda');G.p.age=23;s=season();assert.ok(s.pts.lines.some(l=>l[0].startsWith('Dziecko legendy: po 23')&&l[1]<0));start('ATT','bieda');G.p.age=22;s=season();assert.ok(s.pts.lines.some(l=>l[0]==='Głód sukcesu'&&l[1]===4));start('ATT','bieda');G.p.age=23;s=season();assert.ok(!s.pts.lines.some(l=>/Głód|po 23/.test(l[0])));
  start('ATT','odrzut');G.origin.won=2026;s=season();assert.ok(!s.pts.lines.some(l=>l[0]==='Ja wam pokażę'));start('ATT','odrzut');delete G.origin.from;assert.equal(!!earlyBloom(Object.assign(G,{p:{...G.p,age:25}})),false);
  start('ATT','pozny');G.p.age=33;s=season();assert.ok(!s.pts.lines.some(l=>l[0].startsWith('Wiek')));start('ATT','kontuzja');assert.equal(originInjury(G),.4);start();assert.equal(originInjury(G),1);`);
 // A hundred matches for the first club count even after coming back.
 run(`start('DEF','miasto');const home=G.clubs[G.firstClub].name;G.hist=[{club:home,m:60},{club:'Inny',m:300},{club:home,m:39}];assert.deepEqual(originStep(G,null),[99,100]);G.hist.push({club:home,m:20});assert.deepEqual(originStep(G,null),[100,100]);`);
 // The house is a decision, not an accident.
 run(`start('MID','bieda');G.p.money=5e6;s=season();G.phase='events';UI.celeb=[]`);assert.equal(run('G.ev[0]'),'orgHouse');const before=run('G.p.money');run("act('evo',{i:0})");
 assert.equal(before-run('G.p.money'),4e6);assert.ok(run('G.origin.won&&!G.eventWon&&UI.celeb.length===1'));
 // The switch: only alone, never with an academy, and a normal start stays normal.
 const begin=(story,code='')=>run(`act('new',{n:2});act('story',{k:'${story}'});Object.assign(UI.cr,{name:'Ola',code:'${code}'});UI.celeb=[];create()`);
 assert.match(begin('1'),/id=academy hidden/);run("act('start',{})");assert.ok(run('G.origin&&UI.celeb[0].scene.type==="origin"&&UI.celeb[1].origin'));assert.ok(!run('overlay()').includes(run('ORIGINS[G.origin.id].name')));
 assert.ok(!/id=academy hidden/.test(begin('')));run("act('start',{})");assert.equal(run('G.origin'),undefined);assert.match(begin('1','pokoj'),/id=story hidden/);
 run("startPlayer({town:'Piła',region:'wlkp_n'},'Ola','pokoj')");assert.equal(run('G.origin'),undefined);

 // Press: once a season, before its greatest match. National cups never count.
 run(`start();G.S={year:G.year,m:[]};const match=(label,opp,more={})=>({label,me:'Real Madrid',opp,min:90,comp:'L',gf:2,ga:0,g:0,a:0,r:7,...more});
  G.S.m=[match('Kolejka 1','Getafe'),match('Kolejka 2 🔥 DERBY','Rayo Vallecano'),match('Kolejka 3','FC Barcelona',{min:0}),match('Kolejka 4','FC Barcelona'),match('Kolejka 5','Atlético Madryt'),match('Puchar Króla — Półfinał','Sevilla'),match('Puchar Króla — Finał','Sevilla'),match('Liga Mistrzów — Finał','Arsenal',{min:0})];`);
 assert.equal(run('pressMatch(G,G.S)'),3);
 run("G.pressYear=G.S.year-1");assert.equal(run('pressMatch(G,G.S)'),-1);run("G.pressYear=G.S.year-2");assert.equal(run('pressMatch(G,G.S)'),3);run('delete G.pressYear');
 {const best=(...labels)=>run(`pressMatch(G,{year:G.S.year,m:[G.S.m[3],...${JSON.stringify(labels)}.map(l=>match(l,'Arsenal'))]})`);
  assert.equal(best('FA Cup — Finał'),0);assert.equal(best('Liga Konferencji — Finał'),1);assert.equal(best('Liga Mistrzów — Półfinał'),0);assert.equal(best('Liga Mistrzów — Finał','Copa del Rey — Finał'),1);assert.equal(best('Liga Mistrzów — Finał','Mistrzostwa Świata 2034 — Finał'),2);assert.equal(best('Euro 2036 — Finał','Liga Europy — Finał'),1);
  run('G.pressYear=G.S.year-1');assert.equal(best('Liga Mistrzów — Finał'),1);run('delete G.pressYear');}
 assert.equal(run('bigKind(G.S.m[3])'),'🔥 EL CLÁSICO');
 assert.equal(run('offerPress(1)'),false);assert.equal(run('offerPress(6)'),false);assert.equal(run('offerPress(3)'),true);assert.equal(run('offerPress(3)'),false);assert.equal(run('G.pressYear===G.S.year'),true);
 run("G.S.m[7].min=90");assert.equal(run('offerPress(7)'),false);
 assert.match(run('overlay()'),/El Clásico/);run("act('press',{i:'1'})");assert.equal(run('G.S.press[3].tones.join()'),'bold');run("act('press',{i:'7'})");run("act('press',{i:'0'})");assert.ok(!run('overlay()').includes('{'));assert.match(run('overlay()'),/Na mecz/);
 run('G.p.fans=100000;UI.celeb=[]');run("G.fest={m:['robot','bow','flip'],n:''}");assert.equal(run('pressResult(G.S.m[3])'),true);assert.equal(run('UI.celeb[0].pressEnd.fest'),null);assert.equal(run('G.S.press[3].pts'),3);assert.ok(run('G.p.fans')>100000);assert.match(run('overlay()'),/Słowa zamienione w czyny/);assert.equal(run('pressResult(G.S.m[3])'),false);
 // Silence costs nothing. A lost final after big words does. Points stop at the season limit.
 run('UI.celeb=[];G.S.press={};offerPress(7);UI.celeb=[]');assert.equal(run('!!G.S.press[7]'),true);assert.equal(run('pressResult(G.S.m[7])'),false);
 run("G.S.press[6]={tones:['bold','bold'],texts:['a','b']};Object.assign(G.S.m[6],{gf:0,ga:1})");const fans=run('G.p.fans');run('pressResult(G.S.m[6])');assert.ok(run('G.p.fans')<fans);assert.equal(run('G.S.pressPts'),3);assert.match(run('overlay()'),/Dużo słów, mało goli/);
 // In a room nobody waits for somebody else's conference.
 run("G.wcode='x';G.S.press={};UI.starts={[mkey(G.S.m[7])]:1}");assert.equal(run('offerPress(7)'),false);run("G.wcode='';UI.starts={}");

 // Celebration: what comes from a friend is checked, the crown needs a golden ball.
 for(const bad of ['null','{}','{m:["cheer"]}','{m:["cheer","cheer","toString"]}','{m:["cheer","cheer",{}]}','{m:"abc"}'])assert.equal(run(`cleanFest(${bad})`),null);
 assert.equal(run('cleanFest({m:["flip","heart","bow"],n:"a".repeat(90)}).n.length'),20);
 assert.equal(run('G.fest={m:["crown","flip","bow"],n:"Król"};G.p.balls=0;myFest().m[0]'),'cheer');assert.equal(run('G.p.balls=1;myFest().m[0]'),'crown');
 run(`for(const id in FEST_MOVES)for(let q=0;q<=1;q+=.05){const v=FEST_MOVES[id][2](q,q*2);assert.equal(v.arms.length,2);assert.ok(v.arms.flat(2).every(Number.isFinite)&&v.arms.flat(2).length===12,id);for(const k of ['dx','dy','rot','turn','kneel','walk','step'])assert.ok(v[k]===undefined||Number.isFinite(v[k]));}`);
 // Only the newspaper shows it: after a season with goals or clean sheets, never after a sad story.
 run(`start();season();next();G.fest={m:['flip','heart','bow'],n:'Lot <b>'};var last=G.hist.at(-1);last.m=20;last.g=4;last.rt=7;`);
 assert.match(run('sportPaper()'),/festStrip.*Lot &lt;b&gt;.*salto, serce, łucznik/s);run('last.g=0');assert.ok(!run('sportPaper()').includes('festStrip'));run("G.p.pos='GK';last.clean=5");assert.ok(run('sportPaper()').includes('festStrip'));
 run("last.g=4;G.fest=null;localStorage.setItem(KEY+'-cieszynka','{bad')");assert.equal(run('myFest()'),null);assert.ok(!run('sportPaper()').includes('festStrip'));assert.match(run('festCard()'),/Ułóż cieszynkę/);
 // A friend's one is checked and drawn next to their own story.
 for(const [fest,want] of [['{m:["robot","robot","robot"],n:"x"}',true],['"x"',false],['null',false]])assert.equal(run(`!!festPress({p:{name:'Ola',pos:'ATT',num:9,fest:${fest}},h:{g:3,club:'A',year:2030}})`),want);
 assert.equal(run("festPress({sad:true,p:{name:'Ola',pos:'ATT',fest:{m:['robot','robot','robot']}},h:{g:3,club:'A',year:2030}})"),null);
 run("G.p.pos='ATT';G.fest={m:['flip','heart','bow'],n:''};UI.celeb=[{pressEnd:{done:'win',tones:['calm','calm'],texts:['a','b'],fans:1,pts:0,score:'1:0',club:'Real Madrid',fest:myFest()}}]");assert.ok(run('overlay()').includes('festStrip'));
 assert.ok(!/undefined/.test(run('festCard()')));
 console.log('Stories: solo and paired beginnings, goals, room rules, press conference and celebration OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
