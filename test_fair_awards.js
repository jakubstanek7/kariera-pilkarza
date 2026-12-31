// One captain per club among friends, and a decade that remembers those who have already ended their careers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};const said=[];mpEmit=t=>said.push(t);const copy=x=>JSON.parse(JSON.stringify(x));
// What a player really sends to the room.
const rows={},store=path=>({set:async d=>{rows[path]=copy(d);}});MP.db={doc:store,raiseCareer:async r=>{rows['raised/'+r.key]=copy(r);}};MP.ok=true;
const row=(g,uid)=>{const now=[G,MP.uid];G=g;MP.uid=uid;mpPublish(g.phase==='retired');[G,MP.uid]=now;return rows['wplayers/'+uid];};
const begin=(name,pos,club)=>{G=newCareer(name,pos,{},{region:'wlkp_n',code:'TEST'});G.wcode='TEST';G.p.age=29;G.pend={pts:0};G.cid=G.clubs.find(c=>c.name===club).id;return G;};
const look=(g,uid,list)=>{G=g;MP.uid=uid;MP.wl=list.filter(playingCareer);MP.finished=list.filter(x=>!playingCareer(x));mpGhosts();};
const takeBand=g=>(g.pend??={pts:0},EV.captain.o[0][1](g));
{// Both say yes in the same summer, before they hear about each other.
 for(const [ta,tb,winner] of [[1000,2000,'a'],[2000,1000,'b'],[0,0,'a'],[5,5,'a']]){
  const a=begin('Adam Pierwszy','ATT','Real Madrid'),b=begin('Bartek Drugi','MID','Real Madrid');for(const g of [a,b]){takeBand(g);assert.equal(g.captainClub,g.cid);}
  a.captainAt=ta;b.captainAt=tb;if(!ta){delete a.captainAt;delete b.captainAt;}
  const ra=copy(row(a,'a')),rb=copy(row(b,'b'));let note='';lobbyNotice=t=>note+=t;
  // Through the shared roster of the season.
  const x=copy(a),y=copy(b),room=[[ra,'a'],[rb,'b']].map(([r,uid])=>({uid,name:r.name,pos:r.pos,ovr:r.ovr,club:r.club,inj:null,profile:r.h[2026].profile}));
  for(const [g,uid] of [[x,'a'],[y,'b']]){MP.uid=uid;g.S=runSeason(g,null,null,room.map(m=>({...m,self:m.uid===uid})));assert.equal(g.captainClub===g.cid,uid===winner);assert.ok(g.S.captain,'the club still has a captain');assert.equal(g.S.hl.some(h=>/Opaskę kapitana nosi/.test(h)),uid!==winner);}
  // And at once, as soon as the other phone hears about it.
  look(a,'a',[ra,rb]);captainAudit();look(b,'b',[ra,rb]);captainAudit();
  assert.equal(a.captainClub===a.cid,winner==='a');assert.equal(b.captainClub===b.cid,winner==='b');assert.match(note,/Kapitanem Real Madrid jest/);note='';
  look(a,'a',[row(a,'a'),row(b,'b')]);captainAudit();look(b,'b',[row(a,'a'),row(b,'b')]);captainAudit();assert.equal(note,'');assert.equal([a,b].filter(g=>g.captainClub===g.cid).length,1);
  // Nobody is asked about an armband that a friend already wears.
  const [win,lose,id]=winner==='a'?[a,b,'b']:[b,a,'a'];look(lose,id,[row(a,'a'),row(b,'b')]);assert.ok(!EV.captain.cond(lose,{role:'gwiazda'}));assert.match(takeBand(lose),/Szatnia wybrała szybciej/);assert.notEqual(lose.captainClub,lose.cid);
  // The picture agrees: only one armband.
  assert.ok(!person(lose.p.name).look.captain&&person(win.p.name).look.captain);
  // The captain leaves, the armband is free again.
  const gone=row(win,winner);gone.club='Arsenal';gone.capAt=null;look(lose,id,[gone]);assert.ok(EV.captain.cond(lose,{role:'gwiazda'}));}}
{// Different clubs and a game alone: nothing changes.
 const a=begin('Adam Pierwszy','ATT','Real Madrid'),b=begin('Bartek Drugi','MID','Arsenal');takeBand(a);takeBand(b);look(a,'a',[row(b,'b')]);captainAudit();assert.equal(a.captainClub,a.cid);
 G=newCareer('Solo','ATT',{},{region:'wlkp_n',code:''});G.p.age=29;assert.ok(EV.captain.cond(G,{role:'gwiazda'}));takeBand(G);assert.equal(settleCaptain(G,G.ghosts||[],''),'');assert.equal(G.captainClub,G.cid);}
// ===== DEKADA =====
const pool=score=>Array.from({length:14},(_,i)=>({name:'Rywal'+i,pos:['ATT','ATT','ATT','ATT','MID','MID','MID','DEF','DEF','DEF','DEF','DEF','GK','GK'][i],score:score-i}));
const lived=(g,n,rt,m=40)=>{g.hist=Array.from({length:n},(_,i)=>({y:2026+i,m,rt,g:20,a:5,club:'Real Madrid',pos:1}));g.year=2026+n;};
const elect=(g,uid,list,top=50)=>{look(g,uid,list);g.decades=[{from:2026,to:2035,pool:pool(top)}];const sum={y:2035,aw:[],ballon:{}};electDecade(g,sum,decadePeers());return sum;};
const finish=(g,uid)=>{G=g;MP.uid=uid;MP.wl=[];MP.finished=[];MP.results=[];retire(g);hofAdd(g.career);return copy(row(g,uid));};
{// Nine great seasons and the end; the friend plays the tenth. The better one wins and really gets it.
 for(const [mine,friends,winner] of [[7,8.4,'b'],[8.4,7,'a'],[6.4,6.5,null]]){
  const a=begin('Adam Pierwszy','ATT','Real Madrid'),b=begin('Bartek Drugi','MID','Real Madrid');lived(a,10,mine);lived(b,9,friends);
  const rb=finish(b,'b'),before=careerScore(b.career);assert.ok(rb.ret&&rb.marks.length===9);
  const sum=elect(a,'a',[rb],winner?50:900);assert.equal(sum.decade.superBall.self,winner==='a');assert.equal(sum.decade.superBall.name,winner==='b'?'Bartek Drugi':winner==='a'?'Adam Pierwszy':'Rywal0');
  assert.equal(a.p.superBalls||0,winner==='a'?1:0);const ra=copy(row(a,'a'));assert.ok(JSON.stringify(ra.dec).length<1500);
  // The one who ended earlier opens the game again.
  UI.celeb=[];MP.results=[copy(rows['roomresults/'+b.career.careerId])];look(b,'b',[ra]);archive.records.set(b.career.careerId,{...careerRecord(b.career,'b'),week:'2026-12-28'});lateAwards();
  const xi=ra.dec[0].xi.some(p=>p[2]===b.career.careerId);assert.equal(b.career.superBalls,winner==='b'?1:0);assert.equal(b.career.decadeXI,xi?1:0);assert.equal(careerScore(b.career)-before,(winner==='b'?200:0)+(xi?50:0));
  assert.equal(b.cab.filter(c=>c.t==='SUPER ZŁOTA PIŁKA').length,winner==='b'?1:0);assert.equal(UI.celeb.length,Number(winner==='b')+Number(xi));if(winner==='b')assert.ok(xi);
  if(xi){assert.equal(rows['raised/'+b.career.careerId].superBalls,b.career.superBalls);assert.equal(archive.records.get(b.career.careerId).week,'2026-12-28');assert.equal(hofGet().find(c=>c.careerId===b.career.careerId).decadeXI,1);assert.ok(decadeCard(b.decades.at(-1)).includes('Bartek Drugi'));}
  const again=JSON.stringify(b);lateAwards();assert.equal(JSON.stringify(b),again,'only once');
  // Everybody sees the same points, before and after the winner has opened the game.
  finish(a,'a');for(const results of [[rb],[copy(rows['roomresults/'+b.career.careerId])]]){look(a,'a',results);MP.results=[];const seen=roomHistory()[0];assert.equal(seen.superBalls||0,winner==='b'?1:0);assert.equal(careerScore(seen),careerScore(b.career));}}
}
{// Also when the friend has started another career and only the stored result is left; the same person is counted once.
 const a=begin('Adam Pierwszy','ATT','Real Madrid'),b=begin('Bartek Drugi','MID','Real Madrid');lived(a,10,7);lived(b,9,8.4);const rb=finish(b,'b'),stored=copy(rows['roomresults/'+b.career.careerId]);
 look(a,'a',[]);MP.results=[stored];assert.equal(formerPlayers().length,1);look(a,'a',[rb]);assert.equal(formerPlayers().length,1);assert.equal(elect(a,'a',[rb]).decade.superBall.name,'Bartek Drugi');
 // Rows from another room, without marks or broken ones are left out.
 MP.results=[];for(const bad of [{...rb,world:'INNY'},{...rb,marks:undefined},{...rb,marks:'x'},{...rb,pos:'constructor'}]){look(a,'a',[bad]);assert.equal(formerPlayers().length,0);}
 a.decades=[];
 // A decade that ended before the last season, or began after it, gives nothing.
 for(const [from,to] of [[2016,2025],[2025,2034],[2036,2045]]){assert.equal(lateHonours({...rb,marks:rb.marks}).length,0);MP.wl=[{uid:'a',world:'TEST',dec:[{from,to,s:'b',n:'x',xi:[['x','MID','b']]}]}];assert.equal(lateHonours(rb).length,0);}
 // Somebody in the room was better after all: only the place in the team stays.
 MP.wl=[{uid:'a',world:'TEST',dec:[{from:2026,to:2035,s:'b',n:'Bartek',xi:[['Bartek','MID','b']]}]},{uid:'c',world:'TEST',pos:'ATT',marks:Array.from({length:10},(_,i)=>[2026+i,45,9.5])}];const h=lateHonours(rb);assert.equal(h.length,1);assert.ok(!h[0].won&&h[0].xi);
 for(const dec of [null,'x',[null],[{}],[{from:2026,to:2035,s:'b'}],[{from:2026,to:2035,s:'b',xi:[null]}]]){MP.wl=[{uid:'a',world:'TEST',dec}];lateHonours(rb);}}
{// The gala of the last season remembers the votes of a friend who has just finished.
 const a=begin('Adam Pierwszy','ATT','Real Madrid');a.S=runSeason(a);a.phase='summary';const sum=finishFlow(a,true);sum.ballon.base=Array.from({length:10},(_,i)=>({name:'Gold'+i,score:105-i,you:!i,club:'FC'}));revealStart=()=>{};
 look(a,'a',[{uid:'b',world:'TEST',ret:true,name:'Bartek Drugi',club:'FC',by:sum.y,bscore:300,pos:'MID'}]);a.sum=sum;ballonFinal(sum);assert.equal(sum.ballon.top[0].name,'👤 Bartek Drugi');assert.equal(sum.ballon.rank,2);}
console.log('OK');
`,ctx);
