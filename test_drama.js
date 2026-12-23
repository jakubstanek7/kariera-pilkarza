// Scandal (one per room), the match of a lifetime, returning to an old club and the fan's letter.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},storage=new Map(),app={querySelector:()=>null};
const ctx=vm.createContext({assert,console,structuredClone,navigator:{},location:{search:''},URLSearchParams,document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
const at=name=>G.clubs.find(c=>c.name===name);
// Every client in a room draws the same scandal, once, and applies the same penalty.
const clubs=['Juventus','Real Madrid','Lech Poznań'];let caught=0;
for(let n=0;n<60;n++){
 const seen=[0,1].map(me=>{
  G=newCareer('P'+me,'ATT',{},{});G.wcode='skandal'+n;G.clubs.forEach((c,i)=>c.lastPos=1+i%16);G.cid=at(clubs[me]).id;const out=[];
  for(let y=2030;y<2050;y++){
   G.year=y;const room=clubs.map((club,i)=>({club,profile:{age:22+y-2030}})),sum={};
   settleScandal(G,{club:G.cid,year:y,risk:scandalClubs(G,room),hum:{},pos:1,goalPos:4},sum);
   if(!sum.scandal){delete G.probe;continue;}
   const s=G.scandal;out.push([y,s.club,s.about,s.ban,s.points]);assert.notEqual(s.club,'Lech Poznań');assert.equal(!!G.probe,s.club===clubs[me]);assert.equal(!!s.ban,!s.points);
   if(s.ban)assert.equal(euroEntry(euroPools(G),at(s.club).id),null);
  }
  assert.ok(out.length<2);return JSON.stringify(out);
 });
 assert.equal(seen[0],seen[1]);caught+=seen[0]!=='[]';
}
assert.ok(caught>15&&caught<55,caught);
// The penalty lands in the next season only.
G=newCareer('Kara','MID',{},{});G.cid=at('Juventus').id;G.year=2040;G.p.age=30;G.scandal={y:2039,club:'Juventus',about:'x',points:12};
G.loyal={y:2040,cid:G.cid};G.S=runSeason(G);
const row=G.S.table.find(r=>r.id===G.cid);assert.equal(row.minus,12);assert.equal(row.pts,row.w*3+row.d-12);
let sum=finishFlow(G);assert.ok(G.scandal.done&&sum.redeemed);assert.equal(sum.redeemed.won,!!G.cab.find(c=>c.t.startsWith('Wierny w trudnym roku')));
assert.ok(!G.scandal.ban&&!sum.scandal);
G.year++;G.S=runSeason(G);assert.ok(!G.S.table.some(r=>r.minus));
// Staying signs the current club, running away removes it.
const trouble=()=>{G=newCareer('Wybór','ATT',{},{});G.phase='offers';G.p.fans=10000;G.scandal={y:G.year,club:clubOf().name,about:'lewe faktury za transfery',points:9};G.probe={y:G.year,cid:G.cid};
 G.offers=[{cid:at('Lech Poznań').id,role:'rotacja',sal:9000,yrs:2},{cid:G.cid,role:'gwiazda',sal:5000,yrs:2,stay:true}];};
trouble();assert.ok(probeOpen(G)&&probeWindow().includes('minus 9 punktów'));let i=answerProbe(G,'stay');assert.equal(G.offers[i].cid,G.cid);assert.equal(G.p.fans,11000);
applyOffer(G,i);assert.ok(!G.probe&&G.loyal.y===G.year);
trouble();assert.equal(answerProbe(G,'leave'),null);assert.ok(G.offers.every(o=>o.cid!==G.cid)&&!probeOpen(G)&&G.p.fans===9700);assert.equal(answerProbe(G,'stay'),null);
UI.celeb=[];assert.ok(!scandalWindow({scandal:{club:'<b>',about:'x',points:9,people:['<i>']}}).match(/<b><\\/b>|<i>/));
// At most two nights, prime only, never in neighbouring seasons and never after a defeat.
const night=(age,year,m)=>{G.p.age=age;const s={club:'X'};settleNight(G,{year,m:[{min:90,comp:'E',label:'Liga Mistrzów — Finał',r:10,g:4,a:0,gf:4,ga:1,opp:'Y',...m}]},s);return !!s.night;};
G=newCareer('Noc','ATT',{},{});
assert.ok(!night(27,2037)&&!night(34,2044)&&!night(29,2039,{gf:4,ga:5})&&!night(29,2039,{comp:'L',label:'Kolejka 3'})&&!night(29,2039,{g:1}));
assert.ok(night(29,2039)&&!night(30,2040)&&night(31,2041,{g:5})&&!night(33,2043,{g:6}));assert.equal(G.nights.length,2);
assert.ok(momentAlbum().includes('Mecz życia'));
for(const [pos,m] of [['GK',{g:0,saves:7,cs:true}],['DEF',{g:0,a:1,cs:true}],['MID',{g:0,a:3}],['ATT',{g:7}]]){G=newCareer('Noc',pos,{},{});const html=nightWindow({night:{r:9.4,g:0,a:0,saves:0,gf:3,ga:0,club:'Polska',opp:'<Y>',label:'Euro 2040 — grupa A',...m}});assert.ok(!/undefined|NaN|<Y>/.test(html));}
// A guard of honour once per club, whistles for a traitor, nothing for a short stay.
G=newCareer('Powrót','ATT',{},{});G.p.age=30;G.cid=at('Arsenal').id;
G.hist=[...Array.from({length:4},(_,i)=>({y:2030+i,club:'Juventus',m:40,titles:1})),{y:2034,club:'Napoli',m:30}];
const visit=(opp,home=false)=>{const S={club:G.cid,m:[{home,min:90,comp:'E',opp,me:'Arsenal',g:1,gf:2,ga:1,label:'Liga Mistrzów — Finał'}]},s={};markReturn(G,S);settleReturn(G,S,s);return s.back;};
assert.equal(visit('Napoli'),undefined);assert.equal(visit('Juventus',true),undefined);
const legend=visit('Juventus');assert.equal(legend.kind,'ovation');assert.ok(returnScene(legend,selfPerson()).sub.includes('160 meczów'));assert.equal(visit('Juventus'),undefined);
G.betrayed=['Napoli'];assert.equal(visit('Napoli').kind,'hostile');
// The letter always reads well, whatever the career looked like.
for(const pos of ['ATT','MID','DEF','GK'])for(let v=0;v<8;v++)for(const name of ['Ola','Jan <x>','Kuba']){
 G=newCareer(name,pos,{},{});G.hist=Array.from({length:v===7?1:18},(_,i)=>({y:2026+i,club:v===3?'Klub '+i:'Lech Poznań',m:30,g:3,a:2,rt:7}));G.p.balls=v===1?1:0;
 if(v===2)G.cab.push({t:'Mistrzostwa Świata 2042 — mistrzostwo',y:2042});if(v===4)G.cab.push({t:'Ratunek dla klubu — Juventus',y:2040});if(v===5)G.betrayed=['Legia Warszawa'];if(v===6){visitKid(G);G.nights=[{club:'Polska',opp:'Niemcy',gf:3,ga:2}];}
 G.year=2044;retire(G);assert.ok(letterCard().includes('Masz list'));act('letter',{});const html=letterCard();assert.ok(/lat \\d+<\\/b>/.test(html)&&!/undefined|NaN|null|<x>/.test(html),html);
}
G=newCareer('Bez meczu','ATT',{},{});assert.equal(letterCard(),'');
// ===== Season races and the triple crown =====
assert.equal(careerScore({balls:1})-careerScore({}),100);
for(const [pos,title,stat] of [['ATT','Król strzelców','g'],['MID','Król asyst','a'],['DEF','Obrońca sezonu','r'],['GK','Złota Rękawica','cs']]){
 G=newCareer('Wyścig',pos,{},{});G.cid=G.clubs.find(c=>c.name==='Arsenal').id;G.S=runSeason(G);
 const L=LGBY[G.S.lg],own=()=>G.S.m.filter(m=>m.comp==='L');
 own().forEach(m=>{m.min=90;m.g=0;m.a=0;m.cs=false;m.r=6;});G.S.st.lgG=0;
 assert.equal(seasonRace(G,G.S,L,25),null);
 own().forEach(m=>{m.g=2;m.a=2;m.cs=true;m.r=9;});G.S.st.lgG=own().length*2;
 const race=seasonRace(G,G.S,L,25);
 assert.ok(race.won&&race.rows[0].you&&race.rows.length===3&&race.t===title+' — '+L.n);
 assert.deepEqual(race,seasonRace(G,G.S,L,25));
 assert.ok(race.rows[1].v<race.rows[0].v&&race.rows[2].v<race.rows[1].v);
 assert.ok(raceCard(race,2030).includes(title)&&raceWindow({race,y:2030}).includes('Odbieram'));
 if(pos!=='ATT'){const sum=finishFlow(G,true);assert.equal(sum.aw.filter(a=>a.t===race.t).length,1);assert.equal(G.cab.filter(a=>a.t===race.t).length,1);}
}
for(const [cup,code,ok] of [[true,'CL',true],[false,'CL',false],[true,'EL',false]]){
 G=newCareer('Korona','ATT',{},{});G.cid=G.clubs.find(c=>c.name==='Arsenal').id;G.S=runSeason(G);G.p.age=30;
 G.S.pos=1;G.S.cup={name:'FA Cup',won:cup};G.S.eu={name:'Liga Mistrzów',code,won:true};
 const sum=finishFlow(G,true);assert.equal(!!sum.triple,ok);assert.equal(!!G.triples?.length,ok);assert.equal(sum.fete,!ok);
 if(ok){assert.equal(sum.triple.trophies.length,3);assert.ok(momentAlbum().includes('Potrójna korona'));assert.equal(pressStats(G).triple,true);assert.equal(tripleScene(sum.triple).scene.type,'triple');}
}
`,ctx);
console.log('Drama tests passed');
