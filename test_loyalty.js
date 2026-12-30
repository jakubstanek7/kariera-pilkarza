// Loyalty perks, the signature move, the curse of lost finals and secret tasks in a room.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};
// The club pays almost as much as the best rival, but never more than it can afford.
{let kept=0,poor=0;for(const pos of ['ATT','GK'])for(let n=0;n<4;n++){G=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});autoAlloc(G.p,40);
  while(G.p.age<36){G.S=runSeason(G);finishFlow(G);G.ev=[];autoAlloc(G.p,Math.max(0,G.pend.pts));const paid=payRate(G);G.offers=genOffers(G);G.phase='offers';const limit=topWage(G,clubOf());
   const check=()=>{const best=Math.max(0,...G.offers.filter(o=>!o.stay&&!o.own&&G.clubs[o.cid].lg!=='sa').map(o=>o.sal));for(const o of G.offers)if(o.stay&&clubOf().lg!=='u17'&&!openFall(G,clubOf().name)){
     assert.ok(o.sal>=Math.min(best*.9,limit)-100,o.sal+' / '+best+' / '+limit);const line=keepLine(o);if(!o.match){assert.equal(line,'');continue;}
     assert.ok(!/undefined|NaN/.test(line)&&o.sal>=o.match.was);if(o.sal>o.match.was)assert.ok(o.sal<=limit+100,'never above the limit');
     if(o.match.poor){poor++;assert.ok(line.includes('nie stać'));}else{kept++;assert.ok(line.includes('chce Cię zatrzymać'));}}};
   check();raiseWar(G);check();const i=G.offers.findIndex(o=>!o.stay&&canHaggle(o));if(i>=0)haggle(G,i,'some');check();
   const stay=G.offers.findIndex(o=>o.stay&&o.match);if(stay>=0&&n%2){const o=G.offers[stay];applyOffer(G,stay);assert.ok(Math.abs(Math.round(salaryOf(clubOf(),G.p,G.agent)*payRate(G))-o.sal)<=100+o.sal*.001,'the promised wage is paid');}
   else applyOffer(G,autoPick(G));}}
 assert.ok(kept>3&&poor>3,kept+' '+poor);
 // Lech cannot follow Arsenal, but Arsenal can follow Manchester City.
 G=newCareer('Jan Kowalski','ATT',{},{region:'wlkp_n',code:''});G.p.ovr=82;const id=name=>G.clubs.find(c=>c.name===name).id;
 const talk=(own,rival)=>{G.cid=id(own);const o={cid:G.cid,stay:true},r={cid:id(rival),sal:salaryOf(G.clubs[id(rival)],G.p)};o.sal=offerSalary(G,o);keepPay(G,[o,r]);return [o,r];};
 const [lech,arsenal]=talk('Lech Poznań','Arsenal');assert.ok(lech.match.poor&&lech.sal<arsenal.sal*.5,lech.sal+' '+arsenal.sal);
 const [big,city]=talk('Arsenal','Manchester City');assert.ok(!big.match?.poor&&big.sal>=city.sal*.9-100);}
const fresh=()=>newCareer('Jan Kowalski','ATT',{},{region:'wlkp_n',code:''});
const clean=(html,what)=>assert.ok(html&&!/undefined|NaN|null|object Object/.test(html),what+': '+String(html).slice(0,300));
const season=()=>{G.S=runSeason(G);const sum=finishFlow(G);G.ev=[];autoAlloc(G.p,G.pend.pts);G.offers=genOffers(G);return sum;};
const past=(club,n,over={})=>Array.from({length:n},(_,i)=>({y:2010+i,club,titles:0,lg:'Premier League',pos:3,m:30,g:9,a:5,saves:0,clean:0,rt:7.2,ovr:80,v:2,...over}));
// ===== STAŻ =====
{G=fresh();const own=G.clubs[G.cid].name;
 assert.equal(stayYears(G),0);assert.equal(stayLine(),'');assert.equal(stayOffer({cid:G.cid,sal:1000}),'');
 G.hist=[...past('Inny',3),...past(own+' U17',1),...past(own,3)];assert.equal(stayYears(G),4);
 clean(stayLine(),'linia');assert.ok(stayLine().includes('5. sezon z rzędu'));
 // The perks grow, stay small and never fall.
 let old={pts:0,pay:0,plus:0};for(let n=1;n<30;n++){const p=stayPerks(n);for(const k in old)assert.ok(p[k]>=old[k],k+n);old=p;}
 assert.deepEqual({...old},{pts:3,pay:.5,plus:2});assert.deepEqual({...stayPerks(1)},{pts:0,pay:0,plus:0});
 const stay={cid:G.cid,sal:100000},away={cid:(G.cid+1)%G.clubs.length,sal:100000};assert.equal(stayBonus(G,stay),40000);assert.equal(stayBonus(G,away),0);clean(stayOffer(stay),'oferta');
 assert.equal(promisedRole(G,G.cid,25,'rotacja'),'rotacja');G.hist.push(...past(own,1));assert.equal(promisedRole(G,G.cid,25,'rotacja'),'podstawowy');assert.equal(promisedRole(G,G.cid,25,'rezerwa'),'rezerwa');
 // The club gets the strength once, and everybody in the room counts the same.
 G.wcode='AB12';G.ghosts=[{uid:'x',name:'X',h:{[G.year]:{club:own,ovr:80,profile:{stay:2}}},club:own}];assert.equal(clubStays(G).get(own),2);
 G.ghosts=[{uid:'x',name:'X',h:{[G.year]:{club:own,ovr:80,profile:{stay:900}}},club:own}];assert.equal(clubStays(G).get(own),4);G.ghosts=[];G.wcode=null;assert.equal(clubStays(G).get(own),1);
 const s={};G.hist=past(own,10);settleStay(G,{st:{m:20},club:G.cid,year:2020},s);assert.equal(s.stay.n,10);assert.equal(G.cab.at(-1).t,'Dziesięć lat wierności · '+own);for(const n of [5,10])clean(stayWindow({stay:{n,club:own}}),'okno '+n);
 // Ten seasons in one club give the mural card once.
 G.hist=past(own,12);G.hist[9].ten=1;assert.equal(cardList().filter(c=>c.kind==='loyal').length,1);assert.ok(stayWindow({stay:{n:10,club:own}}).includes('Dziesięć'));}
{// A real season adds the points and marks the tenth year.
 G=fresh();autoAlloc(G.p,15);G.hist=past(G.clubs[G.cid].name,9);G.year=G.S?.year||G.year;const sum=season();assert.equal(G.hist.at(-1).ten,1);assert.ok(sum.pts.lines.some(l=>l[0]==='10. sezon z rzędu w klubie'&&l[1]===3));
 G.S=runSeason(G);const next=finishFlow(G);assert.ok(!G.hist.at(-1).ten);}
// ===== FIRMOWE ZAGRANIE =====
for(const pos of ['ATT','MID','DEF','GK']){
 G=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});autoAlloc(G.p,15);UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];
 assert.equal(sigOpen(G),false);assert.equal(pickSig(G,SIG_MOVES[pos][0][0]),false);assert.equal(sigCard(),'');
 for(let i=0;i<2;i++){season();applyOffer(G,autoPick(G));}
 assert.ok(sigOpen(G));clean(sigCard(),'wybór');
 // The window opens by itself, shows every move and can wait for the next season.
 G.capsule??={};delete G.later;UI.choose=null;assert.ok(choiceTime());assert.equal(SIG_MOVES[pos].length,8);assert.equal(new Set(SIG_MOVES[pos].map(m=>m[0])).size,8);
 const deal=sigDeal(G);assert.equal(new Set(deal).size,3);assert.deepEqual(deal,sigDeal(G));act('sig',{k:SIG_MOVES[pos].find(m=>!deal.includes(m))[0]});assert.equal(G.sig,undefined);
 for(const m of SIG_MOVES[pos])assert.ok(POSES[SIG_POSE[m[0]]],m[0]);
 for(const m of deal){act('sigview',{k:m[0]});clean(choiceWindow(),m[0]);assert.ok(choiceWindow().includes('data-a=sig data-k='+m[0])&&choiceWindow().includes(m[3])&&POSES[SIG_POSE[m[0]]],m[0]);}
 act('later',{k:'sig'});assert.ok(!choiceTime()&&hubPicks().includes('data-k=sig'));act('choose',{k:'sig'});assert.ok(choiceTime());act('later',{k:'sig'});G.year++;assert.ok(choiceTime());G.year--;
 act('sig',{k:'nie ma'});assert.equal(G.sig,undefined);act('sig',{k:sigDeal(G)[1][0]});assert.equal(G.sig.lvl,0);assert.equal(pickSig(G,SIG_MOVES[pos][0][0]),false);clean(sigCard(),'postęp');assert.ok(!choiceTime());act('choose',{k:'mine'});assert.ok(choiceTime());clean(choiceWindow(),'moje');act('later',{});assert.ok(!choiceTime());
 let named=0;for(let i=0;i<24&&!G.sig.named;i++){
  const lvl=G.sig.lvl,before=G.sig.n;UI.celeb=[];const sum=season();
  for(const m of G.S.m)if(m.sig)assert.ok(m.min>0&&m.sig<=Math.max(m.g||0,m.a||0,4)&&sigNote(m).includes('✨'));
  assert.equal(G.sig.n-before,G.S.m.reduce((n,m)=>n+(m.sig||0),0));assert.ok(G.sig.lvl-lvl===Number(!!sum.sig.up));clean(sigResult(sum.sig),'wynik');
  if(sum.sig.up){clean(sigWindow({sig:sum.sig,y:sum.y}),'poziom');if(sum.sig.lvl===5){named=1;assert.ok(sigWindow({sig:sum.sig,y:sum.y}).includes('„Kowalski”'));assert.equal(cardList().filter(c=>c.kind==='sig').length,1);assert.ok(G.cab.some(c=>c.t.startsWith('Zagranie Twojego nazwiska')));}}
  applyOffer(G,autoPick(G));}
 // Whoever has earned the name keeps it.
 G.sig.lvl=5;G.phase='hub';clean(sigCard(),'nazwa');assert.ok(sigCard().includes('Kowalski'));const s={pts:{tot:0,lines:[]}};settleSig(G,{year:2050,m:[{sig:3}]},s);assert.ok(!s.sig.up);
}
{// The way in the prime asks for a choice too, once and only between 28 and 33.
 G=fresh();G.sig={k:'curl',y:1,n:0,lvl:0};G.phase='hub';for(const [age,due] of [[27,false],[28,true],[33,true],[34,false]]){G.p.age=age;delete G.later;assert.equal(choiceTime(),due,'wiek '+age);}
 G.p.age=29;clean(choiceWindow(),'droga');for(const id of Object.keys(PRIME_PATHS))assert.ok(choiceWindow().includes('data-k='+id));act('later',{k:'path'});assert.ok(!choiceTime()&&pathCard().includes('data-k=path'));
 act('path',{k:'iron'});assert.equal(G.p.path,'iron');clean(hubPicks(),'żetony');assert.ok(hubPicks().includes('Żelazna forma'));G.year++;assert.ok(!choiceTime());act('path',{k:'hunter'});assert.equal(G.p.path,'iron');}
{// The move does not touch the result: the same season with and without it.
 G=fresh();autoAlloc(G.p,15);for(let i=0;i<3;i++){season();applyOffer(G,autoPick(G));}G.sig={k:'curl',y:1,n:0,lvl:3};G.S=runSeason(G);const copy=JSON.stringify(G.S.m.map(({sig,...m})=>m));for(const m of G.S.m)delete m.sig;markSig(G,G.S);assert.equal(JSON.stringify(G.S.m.map(({sig,...m})=>m)),copy);}
// ===== KLĄTWA =====
const fin=(y,won,cup='Liga Mistrzów',extra={})=>({year:y,m:[{comp:'E',label:cup+' — Finał',opp:'Real <b>',min:90,gf:won?2:0,ga:1,...extra}]});
const curse=S=>{const sum={y:S.year,pts:{tot:0,lines:[]}};settleCurse(G,S,sum);return sum;};
for(const way of ['laugh','boots','granny',null]){
 G=fresh();G.pend={pts:0};G.p.fans=1000000;G.p.money=500000;G.hist=past(G.clubs[G.cid].name,6);UI.screen='game';UI.tab='game';
 assert.ok(!curse(fin(2010,false)).curse);assert.ok(!curse(fin(2011,false,'Puchar Polski')).curse);assert.equal(curseLine(),'');assert.ok(!curse({year:2012,m:[]}).curse,'a year without finals');
 // A final watched from the bench does not count.
 curse(fin(2012,false,'Liga Mistrzów',{min:0}));assert.equal(G.curse.n,2);
 let sum=curse(fin(2013,false,'Euro 2014'));assert.equal(sum.curse.kind,'start');UI.celeb=[{curse:sum.curse,y:sum.y}];clean(overlay(),'start');assert.ok(overlay().includes('Real &lt;b&gt;')&&overlay().includes('Euro 2014')&&!overlay().includes('Euro 2014 2014'));clean(curseLine(),'linia');
 act('curse',{k:'zle'});assert.equal(G.curse.way,null);if(way){const money=G.p.money;act('curse',{k:way});assert.equal(G.curse.way,way);assert.equal(G.p.money<money,way==='boots');act('curse',{k:'granny'});assert.equal(G.curse.way,way);clean(overlay(),'odpowiedź');}
 let fans=G.p.fans;sum=curse(fin(2014,false));assert.equal(sum.curse.kind,'more');assert.ok(G.p.fans<fans);UI.celeb=[{curse:sum.curse,y:sum.y}];clean(overlay(),'trwa');act('curse',{k:'laugh'});assert.equal(G.curse.way,way);
 fans=G.p.fans;sum=curse(fin(2015,true));assert.equal(sum.curse.kind,'end');assert.equal(sum.pts.tot,5);assert.ok(G.p.fans>fans&&!G.curse.on&&G.curse.n===0&&curseLine()==='');UI.celeb=[{curse:sum.curse,y:sum.y}];clean(overlay(),'koniec');
 assert.equal(cardList().filter(c=>c.kind==='curse').length,1);assert.ok(coverList().some(c=>c.title==='Czary przegrały'));assert.equal(G.cab.filter(c=>c.t==='Zdjęta klątwa').length,1);
}
{// Penalties count, and one won final clears the list.
 G=fresh();curse(fin(1,false));curse(fin(2,false));curse(fin(3,true,'Puchar Polski',{gf:1,ga:1,pen:'k+'}));assert.equal(G.curse.n,0);curse(fin(4,false,'X',{gf:1,ga:1,pen:'k-'}));assert.equal(G.curse.n,1);}
// ===== TAJNE ZADANIA =====
{G=fresh();assert.equal(secretOpen(G),false);assert.equal(secretWindow&&secretCard(),'');G.wcode='AB12';UI.celeb=[];UI.screen='game';UI.tab='game';UI.sub=null;MP.uid='ja';assert.ok(secretTime());
 const deal=secretDeal(G,'ja');assert.deepEqual([...deal].map(id=>SECRETS[id][0]),[1,2,3]);assert.equal(secretDeal(G,'ja').join(),deal.join());
 assert.ok(new Set(Array.from({length:30},(_,i)=>secretDeal(G,'u'+i).join())).size>12);const html=overlay();clean(html,'wybór');for(const id of deal)assert.ok(html.includes('data-k='+id));
 act('secret',{k:Object.keys(SECRETS).find(id=>!deal.includes(id))});assert.equal(G.secret,undefined);act('secret',{k:deal[1]});assert.equal(G.secret.id,deal[1]);act('secret',{k:deal[0]});assert.equal(G.secret.id,deal[1]);assert.ok(!overlay().includes('Tajne zadanie'));clean(secretCard(),'karta');
 const own=G.clubs[G.cid].name,blank={year:2030,m:[],hum:{},lg:'x',pos:4,club:G.cid,mates:[]},done=(id,hist,over={},S=blank,sum={tro:[]})=>{G=fresh();G.wcode='AB12';G.hist=hist;Object.assign(G,over);G.secret={id,n:0};settleSecret(G,S,sum);clean(secretCard(),id);return !!sum.secret;};
 const run=(...c)=>c.flatMap(([club,n,o])=>past(club,n,o)).map((h,i)=>({...h,y:2010+i}));
 assert.ok(done('clubs',run(['A',1],['A U17',1],['B',1],['C',1],['D',1],['E',1],['F',1])));assert.ok(!done('clubs',run(['A',1],['A U17',1],['B',1],['C',1],['D',1],['E',1])));
 assert.ok(done('lands',run(['A',1],['B',1,{lg:'La Liga'}],['C',1,{lg:'Serie A'}])));assert.ok(!done('lands',run(['A',9],['B',1,{lg:'La Liga'}])));
 assert.ok(done('loyal',run(['A',8],['B',2])));assert.ok(!done('loyal',run(['A',7],['B',7],['A',1])));assert.ok(done('home',run(['A',2],['B',1],['A',1])));assert.ok(!done('home',run(['A',2],['B',4])));
 assert.ok(done('judas',[],{betrayed:[{}]}));assert.ok(done('three',run(['A',1,{titles:3}])));assert.ok(!done('three',run(['A',5,{titles:2}])));
 const cl=y=>({y,t:'Liga Mistrzów',i:'🏆'});assert.ok(done('twice',run(['A',2],['B',2]),{cab:[cl(2010),cl(2013)]}));assert.ok(!done('twice',run(['A',2],['B',2]),{cab:[cl(2010),cl(2011)]}));
 assert.ok(done('poland',[],{cab:[{y:2029,t:'Mistrzostwa Świata 2030 — mistrzostwo'}]}));assert.ok(!done('poland',[],{cab:[{y:2029,t:'Mistrzostwo — I liga'}]}));
 // Those counted season by season keep their number.
 G=fresh();G.wcode='AB12';G.secret={id:'final',n:0};for(let i=1;i<=5;i++){const s={tro:[]};settleSecret(G,fin(2030+i,false),s);assert.equal(!!s.secret,i===5);assert.equal(secretValue(G),i);}
 const beat=[1,2,3,4,5].map(()=>({comp:'L',min:90,gf:2,ga:0,opp:'R'}));assert.ok(done('beat',[],{},{...blank,m:beat,hum:{R:['Ola']}}));assert.ok(!done('beat',[],{},{...blank,m:beat,hum:{}}));
 // Golden Ball: given out after the season, so the last look is at the end of the career.
 assert.ok(!done('ball',[]));G.p.balls=1;assert.ok(checkSecret(G));assert.equal(secretShare(G).won,true);assert.equal(secretPoints(secretShare(G)),40);assert.equal(secretPoints({id:'__proto__',won:true}),0);assert.equal(secretPoints(null),0);
 UI.celeb=[{secret:'ball'}];clean(overlay(),'wykonane');UI.celeb=[];
 // The others show their task only after the end of the career.
 const real=comparisonPlayers;comparisonPlayers=()=>[{uid:'a',name:'Ola <i>',ret:true,secret:{id:'judas',won:false}},{uid:'b',name:'Ela',secret:{id:'three',won:true},open:1},{uid:'c',name:'Iza',ret:true}];
 try{G.career={name:'x'};const out=secretReveal();clean(out,'odkrycie');assert.ok(out.includes('Ola &lt;i&gt;')&&out.includes(SECRETS.judas[1])&&out.includes('Nie wyszło')&&out.includes('Bez zadania'));}finally{comparisonPlayers=real;}
 G.wcode=null;assert.equal(secretReveal(),'');}
// Whole careers in a room: nothing breaks and the state survives a reload.
for(let k=0;k<6;k++){G=newCareer('Gracz '+k,['ATT','MID','DEF','GK'][k%4],{},{region:'wlkp_n',code:''});autoAlloc(G.p,15);UI.celeb=[];
 for(let i=0;i<22;i++){if(sigOpen(G))pickSig(G,SIG_MOVES[G.p.pos][k%3][0]);const sum=season();if(sum.curse?.kind==='start')answerCurse(G,'laugh');G=JSON.parse(JSON.stringify(G));const o=G.offers.findIndex(x=>x.stay);applyOffer(G,k%2&&o>=0?o:autoPick(G));}
 for(const c of cardList())assert.ok(cardBack(c)&&c.foot.length<=24,c.foot);for(const c of G.cab)assert.ok(trophyArt(c.t,c.i).includes('<svg'),c.t);}
console.log('Staż, zagranie, klątwa i tajne zadania OK');
`,ctx);
