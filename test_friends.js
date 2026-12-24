// The haircut bet, a final between friends and the fans' song.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,structuredClone,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
globalThis.done=(async()=>{
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
const records=new Map(),players=new Map();
MP.ok=true;render=()=>{};
MP.db={doc:path=>({set:async d=>{if(path.startsWith('wplayers/'))players.set(d.uid,structuredClone(d));}}),
 firstRecord:async(coll,code,id,data)=>{assert.equal(coll,'wagers');if(data&&!records.has(id))records.set(id,data);return records.get(id);}};
const game=name=>{const g=newCareer(name,'ATT',{},{});g.wcode='room';return g;};
const use=g=>{G=g;MP.uid=g.p.name;mpPublish();MP.wl=[...players.values()];UI.celeb=[];UI.sub='barber';UI.casino=false;};
const a=game('Jan <b>'),b=game('Adam');
// Free of charge, also for somebody without a cent.
async function bet(scoreA,scoreB){
 use(b);use(a);startWager('Adam');assert.ok(a.wager.hair&&a.wager.stake===0&&a.p.money===0);assert.ok(!hairPickOpen());
 use(b);assert.equal(hairInvites().length,1);assert.equal(moneyInvites().length,0);assert.ok(barberScr().includes('włosy odrosną')&&!barberScr().includes('Jan <b>'));assert.ok(hairButton().includes('chce się założyć'));
 startWager('Jan <b>',a.wager.id);await settle();await syncWager();assert.ok(b.wager.accepted&&b.wager.hair);
 use(a);await syncWager();a.wager.score=scoreA;await syncWager();use(b);b.wager.score=scoreB;await syncWager();await settle();use(a);await syncWager();await settle();
 assert.ok(!a.wager&&!b.wager&&a.p.money===0&&b.p.money===0);
}
const hairPickOpen=()=>!!G.hairPick;
a.phase=b.phase='hub';await bet(30,12);
assert.equal(a.hairPick.name,'Adam');assert.equal(b.hairDue.name,'Jan <b>');assert.ok(!a.hairDue&&!b.hairPick);
use(a);UI.screen='game';G.phase='summary';assert.ok(overlay().includes('Wygrywasz zakład'));G.phase='playing';assert.ok(!overlay().includes('Wygrywasz zakład'));G.phase='summary';
use(b);G.phase='summary';await syncHair();assert.ok(b.hairDue&&!b.cuts);
use(a);act('cutpick',{k:'nie ma'});assert.ok(!a.hairPick.s);act('cutpick',{k:'palm'});await settle();assert.ok(!a.hairPick);
use(b);await syncHair();assert.ok(!b.hairDue);assert.deepEqual(b.cuts.map(c=>[c.y,c.s]),[[b.year+1,'palm']]);
assert.equal(UI.celeb[0].scene.type,'barber');assert.ok(!sceneWindow(UI.celeb[0]).includes('Jan <b>'));
// The cut lasts exactly one season, everybody sees it, and old photos keep the old hair.
const mine=y=>person('Adam',{you:true,...(y?{year:y}:{})}).look.hair;const own=mine();assert.notEqual(own,'palm');
b.year++;b.phase='hub';assert.equal(mine(),'palm');assert.equal(mine(b.year-1),own);assert.ok(hairButton().includes('Palma'));
mpPublish();use(a);assert.equal(person('Adam',{you:false}).look.hair,'palm');assert.equal(person('Adam',{you:false,cut:null}).look.hair,own);
use(b);b.year++;assert.equal(mine(),own);assert.equal(mine(b.year-1),'palm');
// A tie shaves nobody. Nobody picks for a day: the barber does. A bad record never breaks the drawing.
a.year=b.year;a.phase=b.phase='hub';await bet(7,7);assert.ok(!a.hairPick&&!b.hairPick&&!a.hairDue&&!b.hairDue);
a.year++;b.year++;await bet(1,9);assert.ok(b.hairPick&&a.hairDue);use(a);a.hairDue.from=0;await syncHair();assert.ok(Object.hasOwn(CUTS,cutAt(a.year).s));assert.ok(cutAt(a.year).by.includes('Salon'));
a.hairDue={id:'x',peer:'Adam',name:'Adam',from:Date.now()};wearCut({s:'constructor'},a.hairDue);assert.equal(cutAt(a.year).s,'clown');
// Quitting the career: no haircut for anybody.
delete b.hairPick;a.year++;b.year++;use(b);use(a);startWager('Adam');const id=a.wager.id;use(b);startWager('Jan <b>',id);await settle();await syncWager();use(a);await syncWager();a.wager.score=5;await syncWager();
use(b);b.phase='retired';await syncWager();use(a);await syncWager();assert.ok(!a.hairPick&&!b.hairDue&&!a.wager&&!b.wager);

// ===== Final between friends =====
G=newCareer('Jan','MID',{},{code:'pokoj'});G.p.age=30;G.cid=G.clubs.find(c=>c.name==='Arsenal').id;MP.uid='me';
MP.wl=[{uid:'b',name:'Bartek',pos:'ATT',club:'Liverpool',num:9,cut:'ball',y:G.year,h:{}}];
G.S={year:G.year,m:[],mates:[],hum:{Liverpool:[{name:'Bartek',pos:'ATT',ovr:80}]},st:{}};
const final=x=>({comp:'C',label:'FA Cup — Finał',me:'Arsenal',opp:'Liverpool',gf:2,ga:2,pen:'k-',min:90,...x});
assert.ok(isRoomFinal(final()));for(const x of [{opp:'Chelsea'},{comp:'N'},{label:'FA Cup — Półfinał'}])assert.ok(!isRoomFinal(final(x)));
G.S.m=[final(),final({comp:'E',label:'Liga Mistrzów — Finał',gf:3,ga:1,pen:null,finalSeen:true}),final({label:'FA Cup — Półfinał'})];
const early=finalWindow(finalRecord(G.S.m[0]));assert.match(early.sub,/0:1/);
const sum={y:G.year};settleRoomFinals(sum);settleRoomFinals(sum);
assert.equal(G.roomFinals.length,2);assert.deepEqual(sum.roomFinals.map(f=>[f.won,f.seen,f.cup]),[[false,false,'FA Cup'],[true,true,'Liga Mistrzów']]);
assert.deepEqual([...finalBalance([{name:'Bartek',uid:'b'}])],[1,1]);assert.match(finalWindow(sum.roomFinals[1]).sub,/1:1/);
assert.equal(G.roomFinals[0].theirs[0].cut,'ball');assert.ok(!('seen' in G.roomFinals[0]));
assert.match(momentAlbum(),/Finał między Wami/);assert.match(finalIntro(G.S.m[0]),/Bilans Waszych finałów/);
G.hist=[{y:G.year,club:'Arsenal',m:30,g:3,a:4,rt:7,pos:3}];assert.match(sportPaper(),/zabiera puchar znajomym/);

// ===== The song =====
const all=[...new Set([...Object.values(NICKNAMES),...Object.values(GK_NICKNAMES)].flat())];
for(const nick of all)for(const pos of ['ATT','MID','DEF','GK'])for(let v=0;v<3;v++){
 const s={nick,pos,v,tune:v},lines=songLines(s),{notes,length}=songScore(s);assert.equal(lines.length,6);
 assert.ok(lines.slice(0,4).every(l=>[7,8].includes(syllables(l).length)),nick);
 assert.ok(notes.every((n,i)=>n.hz>90&&n.hz<700&&n.d>0&&n.t<length&&(!i||n.t>notes[i-1].t)));
}
G=newCareer('Jan','MID',{},{});G.p.nick='Kompas';const S={year:2030,st:{m:30,rn:30,rs:195,lift:0}},x={club:'Arsenal'};
settleSong(G,S,x);assert.ok(!x.song);S.st.rs=225;S.st.m=10;settleSong(G,S,x);assert.ok(!x.song);S.st.m=30;settleSong(G,S,x);assert.equal(x.song.nick,'Kompas');
const again={club:'Milan'};settleSong(G,S,again);assert.ok(!again.song&&G.song.club==='Arsenal');
assert.ok(songDue({min:90,comp:'C',label:'FA Cup — Finał'})&&!songDue({min:0,comp:'C',label:'FA Cup — Finał'})&&!songDue({min:90,comp:'L',label:'Kolejka 3'}));
assert.match(cabScr(),/Kompas zawsze drogę/);assert.ok(soundOn()&&musicOn());setSound(false);assert.ok(!soundOn());playSong();assert.ok(soundOn());
})();`,ctx);
ctx.done.then(()=>console.log('Haircut bet, friends final and fan song OK'),e=>{console.error(e);process.exit(1);});
