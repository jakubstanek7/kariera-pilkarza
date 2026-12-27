// Shirt numbers (also between friends online), nicknames, milestones, bankruptcies, contracts, scenes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=new vm.Script(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'));
const tick=()=>new Promise(setImmediate);
function client(db,uid){
 const noop=()=>{},app={querySelector:()=>null},storage=new Map();
 const context=vm.createContext({assert,console,db,uid,structuredClone,crypto:require('node:crypto').webcrypto,navigator:{},location:{search:''},
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  setInterval:(fn,delay)=>{if(delay===2000)context.poll=fn;return 1;},clearInterval:noop,setTimeout:noop,clearTimeout:noop,URLSearchParams});
 script.runInContext(context);
 const run=s=>vm.runInContext(s,context);
 if(db)run('Object.assign(MP,{db,uid,ok:true})');
 return run;
}
function join(run,num,pos='ATT'){
 run(`act('joinnew',{c:'test'});Object.assign(UI.cr,{name:uid,town:'Trzcianka'});act('pos',{k:'${pos}'});${num?`act('num',{n:${num}});`:''}act('start',{})`);
}
function room(){
 const r={world:undefined,version:0,careers:[],claims:new Map()};
 r.db={
  doc:key=>({get:async()=>key.startsWith('europe/')?{exists:false}:{exists:!!r.world,stamp:r.version,data:()=>structuredClone(r.world)},set:async()=>{}}),
  collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
  async saveWorld(code,w,v){await tick();if(r.version!==v)return false;r.version++;r.world=structuredClone(w);return true;},
  async roomPlayers(){return structuredClone(r.careers);},
  async claimNumber(code,num,uid,finished=[]){await tick();if(!r.claims.has(num)||finished.includes(r.claims.get(num)))r.claims.set(num,uid);return r.claims.get(num)===uid;}
 };
 return r;
}
const wait=async()=>{for(let i=0;i<40;i++)await tick();};
(async()=>{
 // Two friends enter at the same moment with the same number: only one of them keeps it.
 const r=room(),a=client(r.db,'Adam'),b=client(r.db,'Jan');
 join(a,7);join(b,7);await wait();
 const nums=()=>r.world.players.map(p=>p.num);
 assert.equal(r.world.players.length,2);assert.equal(new Set(nums()).size,2);assert.ok(nums().includes(7));
 // A taken number is refused, a free one is accepted.
 const [first,second]=r.world.players,who={Adam:a,Jan:b};
 await who[second.uid](`lobbyAction('num',${first.num})`);assert.equal(r.world.players[1].num,second.num);
 await who[second.uid](`lobbyAction('num',99)`);assert.equal(r.world.players.find(p=>p.uid===second.uid).num,99);
 // Both ask for 55 together.
 await Promise.all([a("lobbyAction('num',55)"),b("lobbyAction('num',55)")]);assert.equal(new Set(nums()).size,2);assert.ok(nums().includes(55));
 // A client from before this update sends no number and still blocks the one it is drawn with.
 r.world.players.push({uid:'Stary',name:'Stary',town:'Lubasz',pos:'MID',ovr:40});r.version++;
 await a('poll()');await a("lobbyAction('num',10)");assert.ok(!nums().includes(10));
 await who[r.world.hostUid]("lobbyAction('draw')");await a('poll()');await b('poll()');await wait();
 for(const run of [a,b]){const mine=r.world.drawPlayers.find(p=>p.uid===run('uid'));assert.equal(run('G.p.num'),mine.num);assert.equal(run('shirtNumber(G.p)'),mine.num);}
 assert.notEqual(a('G.p.num'),b('G.p.num'));
 // Someone late who chose a used number goes back to choose again, with the used ones closed.
 const late=client(r.db,'Ola');join(late,55,'DEF');await wait();
 assert.equal(late('UI.screen'),'create');assert.ok(late('UI.cr.taken').includes(55));assert.ok(late('UI.cr.taken').includes(10));
 assert.equal(late('UI.cr.name'),'Ola');late("act('num',{n:55})");assert.notEqual(late('UI.cr.num'),55);
 late("act('num',{n:23});act('start',{})");await wait();assert.equal(late('G.p.num'),23);assert.equal(late('UI.screen'),'game');
 // Two late players at once, neither picked a number: both get a free one without a question.
 const c=client(r.db,'Ewa'),d=client(r.db,'Iga');join(c,0,'GK');join(d,0,'GK');await wait();
 assert.ok(c('G.p.num')&&d('G.p.num'));
 assert.equal(new Set([a,b,late,c,d].map(run=>run('G.p.num'))).size,5);
 // A finished player gives the number back, one who still plays with a substitute number does not.
 r.careers=[{uid:'Ewa',name:'Ewa',pos:'GK',num:c('G.p.num'),ret:true,phase:'retired'},{uid:'Iga',name:'Iga',pos:'GK',num:88,own:d('G.p.num')}];
 const after=client(r.db,'Kuba'),no=client(r.db,'Tola');join(after,c('G.p.num'),'GK');join(no,d('G.p.num'),'GK');await wait();
 assert.equal(after('G.p.num'),c('G.p.num'));assert.equal(no('UI.screen'),'create');
 // A number retired by a club: another one there, the own number back after leaving.
 a(`G.secret={id:'clubs',n:0};G.capsule={id:null};G.phase='hub';UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];MP.finished=[];MP.wl=[{uid:'x',name:'Zenek',pos:'ATT',num:19,own:21}];MP.results=[{uid:'stary',name:'Legenda',shirt:{club:clubOf().name,number:ownNumber(G.p)}}]`);
 assert.ok(a('overlay()').includes('jest zastrzeżony'));
 const mine=a('ownNumber(G.p)');
 for(const bad of [mine,19,21]){await a(`takeClubNumber(${bad})`);assert.equal(a('shirtNumber(G.p)'),mine);}
 await a('takeClubNumber(17)');assert.equal(a('shirtNumber(G.p)'),17);assert.equal(a('overlay()'),'');
 a(`globalThis.home=G.cid;G.offers=[{cid:G.clubs.find(c=>c.lg==='ekl').id,yrs:1}];applyOffer(G,0)`);assert.equal(a('shirtNumber(G.p)'),mine);
 a('G.offers=[{cid:home,yrs:1}];applyOffer(G,0)');assert.equal(a('shirtNumber(G.p)'),17);
 // The number is chosen once. Nothing in a running career changes it.
 a("act('num',{n:3})");assert.notEqual(a('G.p.num'),3);

 const s=client(null,'Solo');
 s(`{
 G=newCareer('Jan Kowalski','ATT',{},{});assert.equal(shirtNumber(G.p),9);G.p.num=77;assert.equal(shirtNumber(G.p),77);
 for(const bad of [0,100,'x',null,undefined])assert.equal(cleanNumber(bad),null);
 // Nickname: once, after about a hundred matches.
 const p=G.p;let sum={};p.age=22;p.cs.m=99;nameThePlayer(G,sum);assert.equal(p.nick,undefined);
 p.cs.m=100;nameThePlayer(G,sum);assert.ok(sum.nick&&p.nick===sum.nick);const nick=p.nick;sum={};p.cs.m=400;nameThePlayer(G,sum);assert.equal(sum.nick,undefined);assert.equal(p.nick,nick);
 assert.equal(withNick('Jan Kowalski','Kat'),'Jan „Kat” Kowalski');
 // Milestones: prime only, one at a time.
 for(const [age,n] of [[27,0],[28,300],[33,300],[34,0]]){p.age=age;p.cs={m:300,g:304,a:20};sum={};findMilestone(G,{m:270,g:288,a:12},sum);assert.equal(sum.milestone?.n||0,n);}
 p.age=30;p.cs={m:300,g:104,a:100};sum={};findMilestone(G,{m:270,g:88,a:88},sum);assert.equal(sum.milestone,undefined);
 // Presentation: a stadium only for the biggest clubs.
 assert.equal(G.clubs.filter(isTopClub).length,TOP_CLUBS.length);
 assert.ok(!G.clubs.some(c=>isTopClub(c)&&['ekl','sa','u17'].includes(c.lg)));
 const small=G.clubs.find(c=>c.lg==='ekl'),big=G.clubs.find(c=>c.name==='Real Madrid');big.base=80;
 for(const [club,n] of [[small,0],[big,1]]){
  UI.screen='game';UI.celeb=[];G.phase='offers';G.offers=[{cid:club.id,role:'rotacja',sal:1000,yrs:2}];act('pickoff',{i:0});
  assert.equal(G.cid,club.id);assert.equal(UI.celeb.filter(c=>c.scene?.type==='welcome').length,n,club.name);
 }
 // Club in trouble: three ways out.
 const setup=()=>{G=newCareer('Kryzys','ATT',{},{});G.phase='offers';G.p.fans=10000;G.p.money=5000000;G.crisis={y:G.year,cid:G.cid};const other=G.clubs.find(c=>c.lg==='ekl');G.offers=[{cid:other.id,role:'rotacja',sal:9000,yrs:2},{cid:G.cid,role:'gwiazda',sal:9000,yrs:1}];const C=clubOf();G.falls=[{y:G.year,club:C.name,sold:[]}];C.s0-=8;return C;};
 let C=setup();assert.ok(crisisOpen(G));assert.ok(crisisWindow().includes('bankrutuje'));
 let i=answerCrisis(G,'stay');assert.equal(G.offers[i].cid,C.id);assert.ok(G.offers[i].sal<=Math.round(salaryOf(C,G.p,G.agent)*.1));assert.equal(G.p.fans,11000);
 applyOffer(G,i);assert.equal(G.crisis,undefined);assert.equal(G.rescue.cid,C.id);
 C=setup();const s0=C.s0;answerCrisis(G,'pay');assert.equal(G.p.money,2500000);assert.equal(C.s0,s0+8);G.year++;assert.equal(fallHit(G,C.name),0);G.year--;assert.ok(!crisisOpen(G));answerCrisis(G,'pay');assert.equal(G.p.money,2500000);
 C=setup();G.p.money=100;assert.equal(answerCrisis(G,'pay'),null);assert.equal(G.p.money,100);assert.ok(crisisOpen(G));
 C=setup();answerCrisis(G,'leave');assert.ok(!G.offers.some(o=>o.cid===C.id));assert.equal(G.p.fans,9500);
 C=setup();G.offers=[{cid:G.cid,role:'gwiazda',sal:9000,yrs:1}];answerCrisis(G,'leave');assert.equal(G.offers.length,1);
 }`);
 // One giant per room falls, the same for everybody, and only with a player aged 28 to 35 inside.
 const fall=(me,code,ages=[30,30,30],clubs=['Juventus','Real Madrid','Lech Poznań'],save=null)=>s(`(()=>{G=newCareer('Pokój','ATT',{},{});G.wcode='${code}';const out=[];
  const people=${JSON.stringify(clubs)}.map((club,i)=>({uid:'u'+i,name:'Gracz '+i,pos:'ATT',ovr:85,self:i===${me},club,start:${JSON.stringify(ages)}[i]}));
  G.cid=G.clubs.find(c=>c.name===people[${me}].club).id;
  for(let y=2030;y<2050;y++){G.year=y;G.crisis=null;const sum={},room=people.map(x=>({...x,profile:{age:x.start+y-2030}}));
   settleCrisis(G,{club:G.cid,year:y,crash:crashClubs(G,room),hum:{}},sum);if(!sum.fall)continue;
   out.push([y,sum.fall.club,sum.fall.sold]);assert.equal(!!G.crisis,sum.fall.own);const f=G.falls.at(-1),save=${JSON.stringify(save)};
   G.year=y+1;settleFalls(G,room.map((x,i)=>({...x,profile:{saved:save&&i===2?{club:f.club,y,stayed:save==='stayed'}:null}})));const club=G.clubs.find(c=>c.name===f.club);
   assert.deepEqual([1,2,3,4].map(n=>{G.year=y+n;return fallHit(G,f.club);}),save?[0,0,0,0]:[8,6,3,0]);assert.equal(!!G.savedNews,!!save&&${me}!==2);
   if(save==='stayed'&&${me}!==2)assert.ok(G.savedNews[0].includes('nie opuścił'));
   G.year=y+1;if(!save)for(const m of f.sold){const to=G.clubs.find(c=>c.name===m.to);assert.ok(squad0(G,to).some(p=>p.name===m.name),m.name+' missing in '+m.to);assert.ok(!squad0(G,club).some(p=>p.name===m.name));}}
  return JSON.stringify([out,G.moves,G.stars.map(x=>x.club)]);})()`);
 let fell=0;for(let n=0;n<30;n++){const one=fall(0,'p'+n);assert.equal(one,fall(1,'p'+n));assert.equal(one,fall(2,'p'+n));const list=JSON.parse(one)[0];assert.ok(list.length<2);fell+=list.length;
  if(list[0]){assert.ok(['Juventus','Real Madrid'].includes(list[0][1]));assert.ok(list[0][0]<=2035);}}
 assert.ok(fell>15,'fell '+fell);
 for(let n=0;n<10;n++){assert.equal(JSON.parse(fall(0,'p'+n,[36,36,30]))[0].length,0);assert.equal(JSON.parse(fall(0,'p'+n,[30,30,30],['Lech Poznań','Legia Warszawa','Lech Poznań']))[0].length,0);
  for(const how of ['paid','stayed'])for(const me of [0,2])fall(me,'p'+n,undefined,undefined,how);}
 // Alone: once in a career, and a loyal season that reaches the goal ends the trouble.
 s(`{G=newCareer('Sam','ATT',{},{});const C=G.clubs.find(c=>c.name==='Juventus');G.cid=C.id;G.p.age=27;assert.equal(crashClubs(G).length,0);G.p.age=35;assert.equal(crashClubs(G)[0],'Juventus');
  let sum={};for(let i=0;i<200&&!sum.fall;i++)settleCrisis(G,{club:C.id,year:G.year,crash:['Juventus']},sum);assert.ok(sum.fall.own&&G.crisis);
  G.rescue={y:G.year+1,cid:C.id};G.year++;G.p.fans=1000;sum={};settleCrisis(G,{club:C.id,year:G.year,crash:['Juventus'],pos:1,goalPos:2},sum);assert.ok(sum.rescue.won&&!sum.fall);G.year++;assert.equal(fallHit(G,'Juventus'),0);
 }`);
 // Contracts: haggling, one try, refusals, bidding and the last year.
 s(`{const random=Math.random;let next=.5;Math.random=()=>next;wb();rand=()=>next;
 const table=(...o)=>{G=newCareer('Kontrakt','ATT',{},{});G.p.age=29;G.p.ovr=80;G.cid=G.clubs.find(c=>c.lg==='ekl').id;clubOf().s0=74;G.phase='offers';G.S={st:{m:30,rn:30,rs:210},year:G.year};const x=G.clubs.filter(c=>c.lg==='epl');G.offers=o.map((e,i)=>({cid:e.stay?G.cid:x[i].id,role:'podstawowy',yrs:3,k:1,...e}));G.offers.forEach(e=>e.sal=offerSalary(G,e));};
 table({},{});let old=G.offers[0].sal;next=.1;assert.equal(haggle(G,0,'all'),'yes');assert.ok(Math.abs(G.offers[0].sal/old-1.4)<.01);assert.equal(haggle(G,0,'some'),null);
 applyOffer(G,0);assert.equal(payRate(G),1.4);G.offers=[{cid:G.cid,ct:true,stay:true,yrs:2}];applyOffer(G,0);assert.equal(payRate(G),1.4);
 G.offers=[{cid:G.cid,stay:true,yrs:2}];applyOffer(G,0);assert.equal(payRate(G),1);
 table({},{});next=.99;const lost=G.offers[0].cid;assert.equal(haggle(G,0,'some'),'gone');assert.ok(!G.offers.some(o=>o.cid===lost));assert.ok(G.offerNote);old=G.offers[0].sal;assert.equal(haggle(G,0,'all'),'no');assert.equal(G.offers.length,1);assert.equal(G.offers[0].sal,old);
 table({ct:true,stay:true},{buy:true},{buy:true});assert.equal(haggle(G,0,'all'),null);next=0;assert.ok(clubRefuses(G,1));assert.ok(!clubRefuses(G,G.offers.length-1));
 // A refused sum takes every smaller one with it. Higher ones, going home and staying are left.
 table({ct:true,stay:true},{buy:true},{buy:true},{buy:true},{buy:true,roots:true});{const by=G.offers.filter(o=>o.buy&&!o.roots).sort((a,b)=>transferFee(G,a)-transferFee(G,b)),[low,mid,high]=by;assert.ok(transferFee(G,low)<transferFee(G,mid)&&transferFee(G,mid)<transferFee(G,high));
  next=0;assert.ok(clubRefuses(G,G.offers.indexOf(mid)));assert.ok(!G.offers.includes(low)&&G.offers.includes(high)&&G.offers.length===3);assert.ok(G.offerNote.includes(G.clubs[low.cid].name));}
 table({freeBonus:5000});const cash=G.p.money;applyOffer(G,0);assert.equal(G.p.money,cash+5000);
 // Last year: a better deal now, or a free move with a bonus next summer.
 table({ct:true,stay:true,yrs:1},{buy:true});next=.9;let list=contractTerms(G,G.offers);assert.ok(list[1].extend&&list[1].sal>list[0].sal);assert.ok(!list.some(o=>o.freeBonus));
 table({ct:true,stay:true,yrs:2},{buy:true});assert.ok(!contractTerms(G,G.offers).some(o=>o.extend));
 table({stay:true},{});assert.ok(contractTerms(G,G.offers)[1].freeBonus>0);
 // Bidding: only after a great season, prices only rise, and it always ends.
 for(const age of [27,34]){table({stay:true},{},{});G.S.st.rs=30*7.8;G.p.age=age;next=.1;assert.ok(!contractTerms(G,G.offers).some(o=>o.war));}
 table({stay:true},{},{});next=.1;assert.ok(!contractTerms(G,G.offers).some(o=>o.war));
 table({stay:true},{},{},{},{});G.S.st.rs=30*7.8;G.offers=contractTerms(G,G.offers);assert.equal(G.offers.filter(o=>o.war).length,2);assert.equal(G.offers.length,3);assert.ok(warCard().includes('Licytacja'));
 next=.95;let sum=0;for(let n=0;n<5;n++){raiseWar(G);const now=G.offers.filter(o=>o.war).reduce((t,o)=>t+o.sal,0);assert.ok(now>sum);sum=now;}assert.ok(G.war.over);raiseWar(G);assert.equal(G.offers.filter(o=>o.war).length,2);assert.ok(!warCard().includes('data-a=bid'));
 table({stay:true},{},{});G.S.st.rs=30*7.8;next=.1;G.offers=contractTerms(G,G.offers);raiseWar(G);assert.equal(G.offers.filter(o=>o.war).length,1);
 G.S=null;Math.random=random;wb();
 }`);
 // Friends with the same cup store the same picture.
 const shot=(me,mate)=>s(`(()=>{G=newCareer('${me}','ATT',{},{});G.wcode='abc';G.p.num=${me==='Adam'?7:8};MP.finished=[];MP.wl=[{uid:'${mate}',name:'${mate}',num:${mate==='Adam'?7:8}}];
  G.S={myClubName:'${me}',mates:[{name:'${mate}',pos:'ATT'}],roomNames:{'${mate}':'${mate}'},cup:{won:true,name:'Puchar Polski'}};const sum={y:2031,club:'Lech'};takeTeamPhoto(sum);return JSON.stringify(sum.teamPhoto);})()`);
 assert.equal(shot('Adam','Jan'),shot('Jan','Adam'));assert.equal(JSON.parse(shot('Adam','Jan')).people.length,2);
 console.log('Shirt numbers online, nickname, milestones, presentation, bankruptcy, contracts and team photo OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
