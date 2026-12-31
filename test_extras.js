const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
nyeDay=()=>false; // an ordinary day, whatever the calendar says
G=newCareer('Kamil','ATT',{},{town:'Trzcianka',sharedStart:true});
const first=G.cid;
assert.ok(G.clubs[first].rks);
const legacy=JSON.parse(JSON.stringify(G));
legacy.clubs=legacy.clubs.filter(c=>c.lg!=='sa');
delete legacy.firstClub;
legacy.hist=[{club:G.clubs[first].name,y:2026,g:6,m:13,a:1,rt:7,pos:4}];
localStorage.setItem(sk(2),JSON.stringify(legacy));
act('cont',{n:2});
assert.equal(rootsClub(G).id,first);
assert.equal(G.clubs.filter(c=>c.lg==='sa').length,12);
UI.sel.lg='sa';assert.ok(clubScr().includes('Al-Hilal'));
G.firstClub=first;
const original=G.clubs.filter(c=>c.lg!=='sa');
addSaudi(original);addSaudi(original);
assert.deepEqual(original,G.clubs);
assert.equal(original.filter(c=>c.lg==='sa').length,12);
UI.screen='game';
assert.ok(!/data-a=xfer|data-a=xcut/.test(hub()));
// Nothing reveals the coming style before it unlocks.
const styleNames=pos=>Object.values(stylesFor(pos)).map(x=>x[0]);
assert.ok(!styleNames('ATT').some(n=>hub().includes(n)||create().includes(n)));
assert.ok(!hub().includes('Styl gry'));
assert.equal((create().match(/data-a=pos/g)||[]).length,4);
assert.equal((create().match(/data-a=pos[^>]*aria-pressed="true"/g)||[]).length,1);
// No style and no rating bonus before 28.
assert.equal(G.p.styleSkill,undefined);
G.S=runSeason(G);
assert.ok(!G.S.m.some(m=>m.style)&&!G.S.st.styleGames);
G.S=null;
// The 28th birthday picks the leading skill, and later changes do not replace it.
const veteran=newCareer('Jan','MID',{},{});
veteran.p.age=26;veteran.p.sk.pas=80;
const nextYear=()=>{veteran.offers=[{cid:veteran.cid,yrs:1}];applyOffer(veteran,0);};
nextYear();
assert.equal(veteran.p.age,27);assert.equal(playStyle(veteran.p),undefined);
nextYear();
assert.equal(playStyle(veteran.p)[0],'Wizjoner');
veteran.p.sk.sho=99;
for(let i=0;i<8;i++)nextYear();
assert.equal(playStyle(veteran.p)[0],'Wizjoner');
upgradeShop(veteran);
assert.equal(playStyle(JSON.parse(JSON.stringify(veteran)).p)[0],'Wizjoner');
// The season gives the bonus, and choosing a contract at 28 announces the style once.
// Some seasons end without an assist, so play until there is one.
do veteran.S=runSeason(veteran);while(!veteran.S.m.some(m=>m.style));
assert.equal(veteran.S.st.styleName,'Wizjoner');
veteran.p.age=27;const kept=veteran.p.styleSkill;delete veteran.p.styleSkill;
{const saved=G;G=veteran;UI.al={pts:5,sk:{...veteran.p.sk},start:5};
 assert.ok(!styleNames('MID').some(n=>allocScr().includes(n)||hub().includes(n)));
 G=saved;UI.al=null;}
veteran.p.styleSkill=kept;
const live=G;G=newCareer('Ola','DEF',{},{});G.p.age=27;UI.celeb=[];
for(let i=0;i<2;i++){G.phase='offers';G.offers=[{cid:G.cid,yrs:1}];act('pickoff',{i:0});}
assert.equal(UI.celeb.filter(c=>c.t==='Twój styl: Ściana').length,1);
G.p.traits=['wizjoner'];
assert.ok(hub().includes('<span class=bd>🪄 Asystent</span><span class=bd>⚡ Ściana</span>'));
// Saves already past 28 get their style on resume.
delete G.p.styleSkill;upgradeShop(G);
assert.equal(playStyle(G.p)[0],'Ściana');
UI.celeb=[];G=live;
for(const pos of Object.keys(POS)){
 const p={age:28,pos,style:1,sk:baseSkills(pos,{})};
 assert.equal(leadingSkill(p),POS[pos].key[0]);
 for(const [key,style] of Object.entries(stylesFor(pos))){
  p.sk[key]=90;delete p.styleSkill;lockStyle(p);
  assert.equal(playStyle(p)[0],style[0]);
  assert.ok(playStyle(p)[2]({a:1,g:1,min:90,cs:true,r:8,saves:5},2,0));
  assert.ok(!playStyle(p)[2]({a:0,g:0,min:20,cs:false,r:6,saves:0},0,1));
  p.sk[key]=40;
 }
}
G.cid=G.clubs.find(c=>c.lg==='epl').id;
G.p.age=29;G.p.ovr=88;
for(const k of Object.keys(G.p.sk))G.p.sk[k]=88;
G.S=runSeason(G);
finishSeason(G,G.S);
assert.ok(!genOffers(G).some(o=>G.clubs[o.cid].lg==='sa'));
G.p.age=30;
G.offers=genOffers(G);
const idx=G.offers.findIndex(o=>o.fortune);
assert.ok(idx>0);
assert.ok(G.offers[idx].sal>10000000);
assert.ok(offScr().includes('Arabska fortuna'));
applyOffer(G,idx);
assert.equal(clubOf().lg,'sa');
G.cab=[];// a trophy won that season would take the front page
assert.ok(sportPaper().includes('zmienia barwy'));
G.S=runSeason(G);
assert.equal(G.S.m.filter(m=>m.comp==='L').length,22);
assert.equal(G.S.eu,null);
assert.ok(G.S.m.some(m=>m.comp==='C'&&m.label.includes('Puchar Króla')));
const sum=finishSeason(G,G.S);
assert.ok(sum.sal0>10000000);
G.p.age=33;
G.offers=genOffers(G);
const homecoming=G.offers.findIndex(o=>o.roots);
assert.ok(homecoming>0);
assert.equal(G.offers[homecoming].cid,first);
applyOffer(G,homecoming);
assert.equal(G.cid,first);
MP.wl=[{uid:'other',name:'<Test>',club:'Club',press:{m:11,g:22,year:2028,club:'Club',record:true}},{uid:'old',name:'Invisible',ret:true,press:{}}];
assert.ok(sportPaper().includes('&lt;Test&gt;'));
assert.ok(!sportPaper().includes('Invisible'));
const before=JSON.stringify(G.p.cs);
retire(G);
assert.equal(G.S,null);
assert.equal(G.farewell.team.length,10);
assert.equal(G.farewell.rivals.length,11);
assert.ok(farewellCard().includes('data-a=farewell'));
liveRender=()=>{};
act('farewell',{});
assert.equal(LIVE.ev.length,G.farewell.gf+G.farewell.ga);
assert.equal(LIVE.ev.filter(e=>e.who.includes('(TY)')).length,G.farewell.g);
assert.equal(JSON.stringify(G.p.cs),before);
// Play stops in the minute of the shirt number, also for those who skip.
assert.ok(G.farewell.g>=1);
{
 const real=tributeShow;let resume=null;tributeShow=then=>{resume=then;};
 G.p.num=10;delete G.p.clubNum;
 LIVE.intro=0;for(let i=0;i<200&&!resume;i++)liveTick();
 assert.equal(LIVE.min,10);assert.ok(!LIVE.done);
 resume();resume=null;for(let i=0;i<200&&!LIVE.done;i++)liveTick();
 assert.ok(LIVE.done&&!resume);assert.equal(LIVE.h+LIVE.a,G.farewell.gf+G.farewell.ga);
 LIVE.on=false;act('farewell',{});G.p.num=99;
 liveSkip();assert.ok(resume&&!LIVE.done);assert.equal(LIVE.min,88);resume();assert.ok(LIVE.done);
 LIVE.on=false;act('farewell',{});tributeShow=real;
 const pos=G.p.pos;
 for(const [p,id] of [['ATT','boot'],['MID','tray'],['DEF','lock'],['GK','gloves']]){
  G.p.pos=p;G.p.caps=9;assert.equal(farewellGifts().map(x=>x.id).join(),'shirt,ball,turf,'+id);
  G.p.caps=10;assert.equal(farewellGifts().length,5);assert.ok(giftGrid().includes('gifts odd'));
 }
 G.p.pos=pos;
}
// The farewell match plays once, then its card shows the result.
const pageStub=document.getElementById;document.getElementById=()=>null;
liveClose();assert.ok(LIVE.on);
liveEnd();liveClose();
assert.ok(!LIVE.on&&loadN(UI.slot).farewell.seen);
assert.ok(!farewellCard().includes("data-a=farewell")&&farewellCard().includes(G.farewell.gf+":"+G.farewell.ga));
act("farewell",{});assert.ok(!LIVE.on);
// A tap that starts elsewhere never closes a screen, and closing waits for the click.
const handlers={},log=[];
bindTaps({addEventListener:(type,fn)=>handlers[type]=fn},"l",v=>log.push(v),()=>log.push("closed"));
const tap=(type,l,detail=1)=>handlers[type]({detail,preventDefault:noop2,target:{closest:()=>l?{dataset:{l}}:null}});
function noop2(){}
tap("pointerdown","skip");tap("click","close");assert.equal(log.join(),"skip");
tap("pointerdown","close");assert.equal(log.join(),"skip");
tap("click","close");assert.equal(log.join(),"skip,closed");
tap("click","close",0);tap("click","skip",0);assert.equal(log.join(),"skip,closed,closed,skip");
document.getElementById=pageStub;
const academy=newCareer('Junior','DEF',{},{acad:'Legia Warszawa'});
assert.equal(rootsClub(academy).name,'Legia Warszawa');
const players=['One','Two'].map((name,i)=>({name,club:'Al-Nassr',ovr:85,pos:'ATT',self:false}));
const shared=players.map((x,i)=>{
 const g=newCareer(x.name,x.pos,{},{code:'SaudiRoom'});
 g.cid=g.clubs.find(c=>c.name===x.club).id;
 Object.assign(g.p,{ovr:x.ovr,style:i,age:31});
 return runSeason(g,null,null,players.map((p,j)=>({...p,self:i===j})));
});
assert.deepEqual(shared[0].m.map(x=>[x.gf,x.ga,x.opp]),shared[1].m.map(x=>[x.gf,x.ga,x.opp]));
shared[0].m.forEach((m,i)=>assert.equal(m.g,shared[1].m[i].mg?.One?.g||0));
// Only other people from the same room pop up in the feed.
MP.uid='me';MP.finished=[{uid:'retired'}];MP.wl=[{uid:'me'},{uid:'friend'}];
assert.equal(['friend','retired','me','stranger',undefined].map(uid=>fromRoom({uid})).join(),'true,true,false,false,false');
MP.wl=[];MP.finished=[];
assert.ok(!fromRoom({uid:'friend'}));
G=newCareer('Ela','ATT',{},{});let sent;MP.room={emit:(event,data)=>sent=data};
mpEmit('test');
assert.ok(sent.uid==='me'&&!('world' in sent));
MP.room=null;
// Check every interval of the draw independently of random career progression.
const distribution=[0,0,0,0,0];
for(let i=0;i<10000;i++)distribution[eventCount(i/10000)]++;
assert.deepEqual(distribution,[0,0,9000,900,100]);
for(const town of ['Trzcianka','Poznań']){
 const counts={2:0,3:0,4:0};
 for(let i=0;i<12;i++){
  const g=newCareer('Limit','MID',{},{town});
  while(g.p.age<38){
   g.S=runSeason(g);finishFlow(g);
   assert.ok(g.ev.length in counts);
   assert.equal(new Set(g.ev).size,g.ev.length);
   if(atRks(g)&&!g.rksPaid)assert.equal(g.ev[0],'rksPay');
   if(i%2)g.rksPaid=true;
   counts[g.ev.length]++;
   // Staying put covers the club events, moving covers the rest.
   g.offers=genOffers(g);applyOffer(g,town==='Trzcianka'?0:autoPick(g));
  }
 }
 assert.ok(counts[2]>counts[3]+counts[4]);
}
// Skills alone never go past 93. The rest comes from upgrades.
{const all=v=>Object.fromEntries(SK.map(([k])=>[k,v]));
 for(const pos of Object.keys(POS)){
  const rows=Array.from({length:70},(_,i)=>ovrOf(all(30+i),pos));
  assert.ok(rows.every((v,i)=>!i||v>=rows[i-1])&&rows[0]===30&&rows[50]===80&&rows[69]===93);
 }
 const old=newCareer('Old','ATT',{},{});old.p.sk=all(97);old.p.ovr=97;
 upgradeShop(old);assert.equal(old.p.boost,97-ovrOf(old.p.sk,'ATT')>6?6:97-ovrOf(old.p.sk,'ATT'));
 const kept=old.p.ovr;upgradeShop(old);assert.equal(old.p.ovr,kept);}
// Only a super season raises OVR past the skills, and a weak one takes it back.
{const g=newCareer('Form','ATT',{},{}),L=LGBY.epl;g.cid=g.clubs.find(c=>c.lg==='epl').id;
 const settle=(o,goals,avg,pos=9,L2=L)=>{Object.assign(g.p,{age:25,boost:0,path:undefined},o.p);g.p.ovr=ovrNow(g.p);
  const sum={avg,aw:[],pts:{tot:20,lines:[]}};settleForm(g,{st:{m:35,min:3000,g:goals,a:5,cs:0,saves:0},pos,...o.s},sum,L2);return sum;};
 for(const k in g.p.sk)g.p.sk[k]=90;
 const base=ovrOf(g.p.sk,'ATT');
 let s=settle({},36,7.9,1);assert.ok(s.form.total>=100&&s.form.change>0&&g.p.ovr===base+s.form.change);
 // A good season with a title helps on the way to 92. Higher up only a great one counts, and nobody jumps by two there.
 {const up=(boost,...x)=>settle({p:{boost}},...x).form.change,to=n=>n-base;assert.ok(base<=91);
  assert.equal(up(to(90),30,7.6,1)>0,true);assert.equal(up(to(92),30,7.6,1),0);assert.equal(up(to(93),36,7.9,1),0);assert.equal(up(to(92),60,8.6,1),1);
  assert.ok(superSeason(90)<superSeason(91)&&superSeason(91)<superSeason(92)&&superSeason(92)<HISTORIC_SEASON);}
 // Midfielders assist more, but the season is worth as much as before. A better mark of a defender does not count in comparisons.
 assert.ok(Math.abs(seasonImpact('MID',{g:5,a:23})-(5+17.7*1.1))<.3);
 {const v=ratingLift(30,'DEF')-ratingLift(30,'ATT');assert.ok(v>.2&&Math.abs(plainAvg({rn:1,rs:7+ratingLift(30,'DEF'),lift:ratingLift(30,'DEF')})-7)<1e-9);}
 assert.equal(settle({},10,6.8).form.change,0);
 assert.equal(settle({p:{boost:3}},4,6.5).form.change,-1);assert.equal(g.p.boost,2);
 assert.equal(settle({p:{boost:3,age:30,path:'iron'}},4,6.5).form.change,0);
 assert.equal(settle({p:{boost:3},s:{inj:{sv:true}}},4,6.5).form.change,0);
 assert.equal(settle({p:{boost:3,age:35}},14,7).form.change,-1);
 assert.ok(settle({},36,7.9,1,LGBY.sa).form.total<100);
 // From 95 OVR a normal super season is not enough.
 g.p.sk=Object.fromEntries(SK.map(([k])=>[k,99]));
 s=settle({p:{boost:3}},36,7.9,1);assert.ok(s.form.total>=100&&s.form.total<HISTORIC_SEASON&&s.form.change===0);
 for(const k in g.p.sk)g.p.sk[k]=55;
 s=settle({},36,7.9,1);assert.equal(s.form.change,0);assert.equal(s.pts.tot,24);
 // Paths change the score, and only in the prime.
 for(const k in g.p.sk)g.p.sk[k]=90;
 const at=(age,path)=>settle({p:{age,path}},20,7,1).form.total;
 assert.ok(at(30,'hunter')>at(30)&&at(30,'captain')>at(30));assert.equal(at(25,'hunter'),at(25));
 // A record is beaten once and then belongs to the player.
 const S={club:g.cid,year:2030,st:{g:60}};g.p.age=30;let r={};settleRecord(g,S,r);assert.ok(r.record.beaten);
 r={};settleRecord(g,S,r);assert.ok(!r.record.beaten&&r.record.v===60);
 r={};g.p.age=25;settleRecord(g,S,r);assert.equal(r.record,undefined);
 const live=G;G=g;g.p.age=30;g.p.path=undefined;G.phase='hub';UI.screen='game';
 assert.ok(hub().includes('Wybierz drogę w prime')&&choiceWindow().includes('Twoja droga w prime'));act('path',{k:'captain'});act('path',{k:'iron'});assert.equal(G.p.path,'captain');
 assert.ok(!hub().includes('class="stage'));G=live;}
// Veterans get their own challenges, younger players never do.
{const g=newCareer('Vet','ATT',{},{}),s={year:2026,st:{g:9},m:[]},offered=age=>{g.p.age=age;return Array.from({length:80},()=>offerPrime(g,s,['camp']).at(-1)).filter(id=>id!=='camp');};
 assert.ok(offered(35).length&&offered(35).every(id=>PRIME[id].vet));
 assert.ok(offered(28).every(id=>!PRIME[id].vet));}
// The album keeps the best match of a stage and never a weaker one.
{const live=G;G=newCareer('Album','ATT',{},{});
 const play=(age,g)=>{G.p.age=age;const sum={club:'FC <X>'};recordMoment(G,{year:2026,m:[{min:90,g,a:0,r:7+g/4,gf:g,ga:0,opp:'Rywal',label:'Kolejka 1',comp:'L'}]},sum);return sum.moment;};
 assert.equal(play(20,1).phase,'young');assert.ok(!play(21,0));assert.equal(play(22,3).g,3);
 assert.equal(play(30,2).phase,'prime');assert.equal(play(35,1).phase,'vet');
 const html=momentAlbum();assert.ok(html.includes('Moment prime')&&html.includes('Hat-trick')&&!html.includes('<X>'));
 G=live;}
// The same name always looks the same, and different names differ.
assert.equal(JSON.stringify(person('Jan Kowalski')),JSON.stringify(person('Jan Kowalski')));
assert.ok(new Set(Array.from({length:60},(_,i)=>JSON.stringify(person('Gracz '+i).look))).size>50);
assert.equal(person('Virgil van Dijk').surname,'VAN DIJK');
assert.equal(person('Erling Haaland').number,9);
// Statue, last dance and decade duel.
{const live=G;G=newCareer('Pomnik','ATT',{},{});UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];
 // Statue: every condition counts, and it is unveiled once.
 G.hist=Array.from({length:9},(_,i)=>({y:2026+i,club:'Lech Poznań',m:45,titles:2,rt:7,pos:1,g:1}));
 assert.equal(statueProgress(G).stage,4);let r={y:2034};settleStatue(G,r);assert.equal(r.statue,undefined);
 G.hist.push({y:2035,club:'Lech Poznań',m:30,titles:0,rt:7,pos:3,g:1});
 assert.ok(statueProgress(G).done&&statueProgress(G).golden);
 settleStatue(G,r);assert.equal(r.statue,'Lech Poznań');r={y:2036};settleStatue(G,r);assert.equal(r.statue,undefined);
 assert.ok(statueCard().includes('Pomnik odsłonięty'));
 // Last dance: a window before the season at 45, one goal, then the career ends.
 G=newCareer('Taniec','ATT',{},{});G.capsule={id:null};G.p.age=44;G.p.veteranSkill='sta';assert.equal(overlay(),'');act('dance',{k:'numbers'});assert.equal(G.dance,undefined);
 G.p.age=45;assert.ok(overlay().includes('data-a=dance'));act('play',{});assert.equal(G.phase,'hub');
 act('dance',{k:'numbers'});assert.equal(overlay(),'');assert.equal(preseasonChoice(),'');act('dance',{k:'title'});assert.equal(G.dance.id,'numbers');
 assert.ok(hub().includes('0 / 15'));
 for(const [goals,won] of [[14,false],[15,true]]){const g=JSON.parse(JSON.stringify(G)),sum={avg:7};settleDance(g,{year:g.year,st:{g:goals,m:30}},sum);assert.equal(sum.dance.won,won);assert.equal(g.cab.some(x=>x.t.startsWith('Ostatni taniec')),won);}
 G.S=runSeason(G);finishFlow(G,true);delete G.sum.ballon.deferred;G.phase='summary';assert.ok(sumScr().includes('Zejdź ze sceny'));
 act('toev',{});assert.equal(G.phase,'retired');
 // Decade duel: only the two best careers in a room, both in their prime, and the same pair on both sides.
 const entry=(uid,points,age,o)=>({uid,name:uid.toUpperCase(),pos:'ATT',club:'Arsenal',ovr:88,profile:{points,age,duel:null},...o});
 const pick=(me,people)=>{const g=newCareer(me.toUpperCase(),'ATT',{},{code:'duel'});g.year=2040;startDuel(g,people.map(x=>({...x,self:x.uid===me})));return g.dduel;};
 const people=[entry('a',300,30),entry('b',280,28),entry('c',100,30)];
 assert.equal(pick('a',people).uid,'b');assert.equal(pick('b',people).uid,'a');assert.equal(pick('c',people),undefined);
 assert.equal(pick('a',people).to,2043);assert.equal(pick('b',people).to,2043);
 assert.equal(pick('a',[people[0],entry('b',280,27),people[2]]),undefined);
 const busy=entry('b',280,28);busy.profile.duel='c';assert.equal(pick('a',[people[0],busy]),undefined);
 assert.equal(startDuel(G,null),undefined);
 G=newCareer('A','ATT',{},{code:'duel'});G.year=2040;G.p.age=33;G.phase='hub';startDuel(G,[{...entry('a',300,33),self:true},entry('b',280,32)]);
 const win={opp:'Arsenal',comp:'L',gf:2,ga:0};G.S={year:2040,m:[win,{...win,gf:0,ga:1},{...win,opp:'Chelsea'}],hum:{Arsenal:[{name:'B',ovr:90,pos:'ATT'}]}};
 assert.ok(duelIntro(win).includes('Pojedynek dekady'));assert.equal(duelIntro(G.S.m[2]),'');assert.ok(!hub().includes('Pojedynek dekady'));
 settleDuel(G,G.S);assert.equal(G.dduel.h2h[2040].join(),'1,1');
 G.hist=[{y:2040,m:35,rt:7.4,club:'X'}];MP.finished=[];MP.wl=[{uid:'b'}];decadeDuel();assert.equal(G.dduel.rows.length,0);
 MP.wl=[{uid:'b',marks:[[2040,30,7.1]]}];decadeDuel();decadeDuel();
 assert.equal(G.dduel.result,1);assert.equal(G.cab.filter(x=>x.t.startsWith('Pojedynek dekady')).length,1);assert.equal(duelIntro(win),'');
 // Playing alone there is no such duel.
 G=newCareer('Solo','ATT',{},{});G.p.age=30;G.S=runSeason(G);finishFlow(G);assert.equal(G.dduel,undefined);
 MP.ok=false;MP.wl=[];G=live;}
// Interview: once a season, a final comes first, and one answer changes the number of fans.
{const live=G,random=Math.random;G=newCareer('Wywiad','ATT',{},{});G.capsule={id:null};G.p.age=30;UI.celeb=[];UI.screen='game';UI.tab='game';
 const match=(o={})=>({min:90,me:'A',opp:'<B>',gf:2,ga:1,label:'Kolejka 5',comp:'L',...o}),final=match({label:'Puchar Polski — Finał',comp:'C'});
 const open=(...ms)=>{UI.celeb=[];G.S={year:2026,m:ms};};
 Math.random=()=>0;
 const early=match();open(early,final);offerInterview(early);assert.equal(UI.celeb.length,0);
 offerInterview(final);offerInterview(final);assert.equal(UI.celeb.length,1);assert.ok(overlay().includes('Wywiad po finale')&&overlay().includes('&lt;B&gt;'));
 G.p.fans=100000;act('answer',{i:1});assert.equal(G.p.fans,112000);act('answer',{i:0});assert.equal(G.p.fans,112000);assert.ok(overlay().includes('fanów'));
 act('cel',{});G.p.path??='hunter';assert.equal(overlay(),'');
 const lost=match({gf:0});open(lost);offerInterview(lost);G.p.fans=100000;answerInterview(1);assert.equal(G.p.fans,96000);
 open(lost);offerInterview(lost);G.p.fans=50;answerInterview(1);assert.equal(G.p.fans,0);
 const bench=match({min:0});open(bench);offerInterview(bench);assert.equal(UI.celeb.length,0);
 for(const [age,n] of [[26,0],[27,1],[35,1],[36,0]]){G.p.age=age;open(final);offerInterview(final);assert.equal(UI.celeb.length,n,'interview at '+age);}
 G.p.age=30;Math.random=()=>.9;open(early);offerInterview(early);assert.equal(UI.celeb.length,0);
 assert.equal(matchResult({gf:1,ga:1,pen:'k-'}),'loss');assert.equal(matchResult({gf:1,ga:1,pen:'k+'}),'win');
 Math.random=random;UI.celeb=[];G=live;}
console.log('Styles, Saudi season, homecoming, sports paper and farewell OK');
`,ctx);
