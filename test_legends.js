// Time capsule, all-star match of the room, transfer record and the stadium: same facts for everybody in a room.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};
const fresh=(name,code,pos='ATT')=>newCareer(name,pos,{},{region:'wlkp_n',code});
// ===== CAPSULE =====
G=fresh('Jan Kowalski');UI.screen='game';UI.tab='game';UI.sub=null;UI.celeb=[];
assert.ok(overlay().includes('Kapsuła czasu')&&!overlay().includes('data-k=friend'));
act('dream',{k:'bzdura'});assert.equal(G.capsule,undefined);act('dream',{k:'friend'});assert.equal(G.capsule,undefined);
act('dream',{k:'gold'});assert.equal(G.capsule.id,'gold');assert.equal(overlay(),'');act('dream',{k:'cl'});assert.equal(G.capsule.id,'gold');
assert.ok(capsuleCard().includes('Otworzysz ją')&&!capsuleCard().includes('Złota Piłka'));
G.hist=[{y:2026,club:'Lech Poznań',m:30,g:3,a:2,rt:7,ovr:70},{y:2027,club:'Lech Poznań',m:30,g:3,a:2,rt:7,ovr:70}];
for(const won of [false,true]){
 G.cab=won?[{y:2027,t:'ZŁOTA PIŁKA',i:'🌟'}]:[];G.capsule.open=false;G.phase='hub';retire(G);G.phase='retired';
 assert.ok(capsuleCard().includes('data-a=capsule'));act('capsule',{});assert.ok(capsuleCard().includes(won?'Marzenie spełnione':'Tym razem się nie udało'));
 const film=filmStory(),ch=film.chapters.at(-1);assert.ok(ch.dream&&ch.bars===2&&ch.dream.won===won);
 assert.ok(Math.abs(ch.at+ch.long-film.finale)<1e-6&&Math.abs(film.score.finale-film.finale)<1e-6);
 assert.ok(film.captions.every((c,i,all)=>!i||c.at>all[i-1].at));assert.equal(film.captions.at(-2).title,won?'Spełnione!':'Nie tym razem');
}
// The longest film still fits the music with the capsule inside.
G.hist=Array.from({length:12},(_,i)=>({y:2026+i,club:'Klub '+i,m:20,g:1,a:1,rt:7,ovr:70}));G.p.caps=9;G.cab=Array.from({length:60},(_,i)=>({y:2026+i%12,t:'Puchar '+i,i:'🏆'}));retire(G);assert.equal(filmStory().score.bars.length<=20,true);
G=fresh('Jan');act('dream',{k:''});assert.equal(G.capsule.id,null);assert.equal(overlay(),'');assert.equal(capsuleCard(),'');assert.equal(capsuleResult(G),null);
G=fresh('Jan');G.hist=[{y:2026,club:'X',m:1}];assert.equal(overlay(),'');assert.ok(!buryCapsule(G,'gold'));
G=fresh('Jan','pokoj');G.secret={id:'clubs',n:0};assert.ok(overlay().includes('data-k=friend'));assert.ok(buryCapsule(G,'friend'));
G.teamPhotos=[{y:2032,stars:true,people:[1,2,3]}];assert.ok(!capsuleResult(G).won);G.teamPhotos.push({y:2033,people:[1,2]});assert.equal(capsuleResult(G).when,2033);
G=fresh('Jan');const root=rootsClub(G).name;buryCapsule(G,'home');G.hist=[{y:2026,club:root}];assert.ok(!capsuleResult(G).won);G.hist.push({y:2027,club:'Napoli'});assert.ok(!capsuleResult(G).won);G.hist.push({y:2028,club:root});assert.ok(capsuleResult(G).won);
// ===== TRANSFER FEES AND THE RECORD =====
G=fresh('Jan Kowalski');G.phase='offers';G.year=2038;G.p.age=28;G.p.ovr=93;G.cy=3;
const far=G.clubs.find(c=>c.name==='Real Madrid'),near=G.clubs[G.cid],o={cid:far.id,buy:true,mega:true,role:'gwiazda',sal:1e6,yrs:3};
assert.equal(transferFee(G,{...o,buy:false}),0);assert.equal(transferFee(G,{...o,stay:true}),0);assert.equal(transferFee(G,o),transferFee(G,o));
const fee=transferFee(G,o),before=transferRecords(G,2039);assert.ok(before[0].name==='Neymar'&&before.every((r,i)=>!i||r.fee>before[i-1].fee&&r.y>=before[i-1].y));
assert.ok(fee>before.at(-1).fee,'93 OVR on a life contract should break the record: '+fee);
G.offers=[{cid:G.cid,stay:true,role:'gwiazda',sal:1e5,yrs:1},o];assert.ok(offScr().includes('Pobijesz rekord świata')&&offScr().includes('Kwota transferu'));assert.equal(offScr().split('feeBanner').length,2);
UI.celeb=[];act('pickoff',{i:1});
if(G.year===2039){assert.equal(UI.celeb[0].scene.type,'record');assert.ok(!UI.celeb.some(c=>c.scene?.type==='welcome'));}else{applyOffer(G,G.offers.findIndex(x=>x.mega));}
assert.equal(G.fees[0].fee,fee);assert.equal(G.cab.filter(c=>c.t==='Najdroższy piłkarz świata').length,1);assert.ok(transferRecords(G).at(-1).self);assert.equal(watchRecord(G),null);assert.ok(recordCard().includes('(Ty)'));
// A record never falls in the same year or the year after to an unknown star, but sooner or later it does.
let lost=null;while(!lost&&G.year<2300){G.year++;lost=watchRecord(G);}
assert.ok(lost&&lost.fee>fee&&lost.years>=2);assert.equal(watchRecord(G),null);assert.ok(recordLostText(lost).includes('Twoje '+mln(fee)));
// Small free moves and cheap transfers never touch the record.
G=fresh('Tani');G.phase='offers';G.offers=[{cid:G.clubs.find(c=>c.lg==='okr').id,buy:true,role:'gwiazda',sal:1e3,yrs:1}];assert.ok(!beatsRecord(G,G.offers[0]));assert.equal(applyOffer(G,0).record,false);assert.ok(G.fees[0].fee>=1e3);
// Two friends: both see the same list, whoever looks.
const A=fresh('Ala','p1'),B=fresh('Bolek','p1');A.year=B.year=2045;
A.fees=[{y:2040,fee:400e6,from:'a',to:'Real Madrid'}];B.fees=[{y:2040,fee:410e6,from:'a',to:'Chelsea'}];A.market=[{uid:'b',name:'Bolek',fees:B.fees}];B.market=[{uid:'a',name:'Ala',fees:A.fees}];
const list=x=>transferRecords(x).map(r=>[r.y,r.name,r.to,r.fee].join()).join('|');assert.equal(list(A),list(B));assert.ok(list(A).includes('Ala')&&list(A).includes('Bolek'));
A.recordHeld={y:2040,fee:400e6};assert.ok(watchRecord(A).fee>400e6);
// ===== STADIUM =====
const legend=(g,club,y0,seasons,titles)=>{for(let i=0;i<seasons;i++)g.hist.push({y:y0+i,club,m:40,titles:i<titles?1:0,rt:7,pos:3,g:1,a:1,ovr:85});};
legend(A,'Lech Poznań',2030,10,8);A.year=2040;let s={y:2040};settleArena(A,s);assert.equal(s.arena,undefined);
legend(A,'Lech Poznań',2040,1,1);settleArena(A,s);assert.deepEqual([s.arena.club,s.arena.stand],['Lech Poznań',false]);assert.equal(A.cab.filter(c=>/^Stadion Twojego/.test(c.t)).length,1);
let again={y:2041};A.year=2041;settleArena(A,again);assert.equal(again.arena,undefined);
// The second legend of the same club gets a stand, and both agree on the name.
legend(B,'Lech Poznań',2030,14,14);B.year=2043;B.market=[{uid:'a',name:'Ala',arenas:A.arenas}];let t={y:2043};settleArena(B,t);assert.ok(t.arena.stand&&t.arena.owner==='Ala');A.market=[{uid:'b',name:'Bolek',arenas:B.arenas}];A.year=2043;
assert.equal(arenaOf(A,'Lech Poznań').name,'Ala');assert.equal(arenaOf(B,'Lech Poznań').name,'Ala');assert.equal(arenaOf(A,'Chelsea'),null);assert.equal(arenaTitle('Jan  Kowalski '),'Kowalski Arena');
G=B;assert.ok(groundName('Lech Poznań').includes('Ala Arena')&&arenaScene(t.arena).scene.title.startsWith('Trybuna')&&arenaCard().includes('Trybuna'));
UI.sel={lg:'ekl',club:G.clubs.find(c=>c.name==='Lech Poznań').id};assert.ok(clubScr().includes('Ala Arena')&&tableScr().includes('Ala Arena'));
G=A;assert.ok(arenaCard().includes('Ala Arena')&&arenaScene(s.arena).t==='Stadion Twojego imienia!');
for(const name of ['Stadion Twojego imienia · Lech Poznań','Trybuna Twojego imienia · Lech Poznań','Najdroższy piłkarz świata','Mecz gwiazd pokoju'])assert.ok(trophyArt(name,'x').includes('<svg')&&trophyArt(name,'x')!==trophyArt('Nieznane','x'));
// Friends' data arrives through the room and keeps finished careers.
G=fresh('Ja','p1');MP.uid='ja';MP.wl=[{uid:'x',name:'Zenon',careerId:null,fees:[{y:2030,fee:3e8,to:'Chelsea'},{fee:'źle'}]},{uid:'ja',name:'Ja',fees:[{y:1,fee:1}]}];MP.results=[{uid:'x',careerId:'c1',name:'Stary',arenas:[{club:'Chelsea',y:2030,m:500,titles:9}]}];MP.finished=[{uid:'x2',careerId:'c1',name:'Stary',arenas:[{club:'Chelsea',y:2030,m:500,titles:9}]}];
marketSync();assert.equal(G.market.length,2);assert.equal(G.market.find(x=>x.name==='Zenon').fees.length,1);G.year=2035;assert.equal(arenaList(G,'Chelsea').length,1);G.year=2029;assert.equal(arenaOf(G,'Chelsea'),null);
MP.wl=[];MP.results=[];MP.finished=[];
// ===== ALL-STAR MATCH =====
let wins=0,played=0,goals=0;
for(let k=0;k<60;k++){
 const code='gwiazdy'+k,n=2+k%9,names=Array.from({length:n},(_,i)=>'Gracz'+i),pos=['ATT','MID','DEF','GK'];
 const careers=names.map((name,i)=>{const g=fresh(name,code,pos[i%4]);g.year=2032+10*(k%3);return g;});
 const roster=careers.map((g,i)=>({uid:'u'+i,name:names[i],pos:g.p.pos,ovr:66+(i*7+k)%28,club:g.clubs[g.cid].name}));
 const seen=careers.map((g,i)=>starMatch(g,roster.map((x,j)=>({...x,self:i===j}))));
 const facts=m=>JSON.stringify({...m,people:m.people.map(({self,...p})=>p)});
 assert.ok(seen.every(m=>facts(m)===facts(seen[0])));const m=seen[0];played++;wins+=m.won;goals+=m.gf+m.ga;
 assert.equal(m.people.length,n);assert.ok(m.people.filter(p=>p.self).length===1);assert.equal(m.won,m.gf>m.ga);assert.notEqual(m.gf,m.ga);
 assert.equal(m.goals.filter(g=>g.us).length,m.gf);assert.equal(m.goals.filter(g=>!g.us).length,m.ga);assert.equal(new Set(m.goals.map(g=>g.min)).size,m.goals.length);
 assert.ok(m.goals.every((g,i,all)=>g.min>0&&g.min<=90&&(!i||g.min>all[i-1].min)&&g.who!==g.as));assert.equal(m.rivals.length,11);
 assert.ok(!m.rivals.some(r=>names.includes(r.name)||m.guests.includes(r.name)));
 const plan=starPlan(m);assert.ok(plan.end<=2.6+2.2+Math.max(17.1,m.goals.length*1.5));
}
assert.ok(wins>12&&wins<48,'wygrane '+wins);assert.ok(goals/played>3.5&&goals/played<9);console.log('mecze gwiazd: wygrane',wins,'z',played,'gole',(goals/played).toFixed(1));
const solo=fresh('Sam');solo.year=2032;assert.equal(starMatch(solo,null),null);const pair=[{uid:'a',name:'A',pos:'ATT',ovr:80,self:true},{uid:'b',name:'B',pos:'GK',ovr:80}];
solo.wcode='x';assert.equal(starMatch(solo,pair.slice(0,1)),null);solo.year=2033;assert.equal(starMatch(solo,pair),null);assert.deepEqual([2026,2032,2041,2042,2052].map(starYear),[false,true,false,true,true]);
// The whole season: the match lands in the summary, the album and nowhere in the league numbers.
G=fresh('Ola','sezon');G.year=2032;G.p.ovr=80;G.hist=[{y:2031,club:'X',m:1,rt:6,ovr:70,g:0,a:0}];
const room=[{uid:'ja',name:'Ola',pos:'ATT',ovr:80,club:clubOf().name,self:true,profile:clubEntry(G).profile,inj:null},{uid:'b',name:'Bartek',pos:'MID',ovr:78,club:'Chelsea',profile:clubEntry(G).profile,inj:null}];
G.S=runSeason(G,null,buildEurope(G,room),room);G.S.roomNames={ja:'Ola',b:'Bartek'};const caps=G.S.m.length,sum=finishFlow(G,true);
assert.ok(sum.stars&&sum.stars.people.length===2);assert.ok(!G.S.m.some(m=>/gwiazd/i.test(m.label)));takeStarPhoto(sum);takeStarPhoto(sum);assert.equal(G.teamPhotos.filter(p=>p.stars).length,1);
assert.equal(G.cab.some(c=>c.t==='Mecz gwiazd pokoju'),sum.stars.won);UI.celeb=[];seasonScenes(sum);assert.deepEqual(UI.celeb.filter(c=>/stars|photo/.test(c.scene?.type)).map(c=>c.scene.type),['stars','photo']);
assert.ok(momentAlbum().includes('Mecz gwiazd pokoju'));const duo=PAGES.flatMap(p=>p.tasks).find(t=>t.id==='duo');assert.ok(!duo.ok({G}));
`,ctx);
console.log('Capsule, record, stadium and all-star match OK');
