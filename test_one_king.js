// Two friends in one league: one top scorer, the same for both. And nothing plays behind the gala.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};mpPublish=()=>{};mpPublish=()=>{};const said=[];mpEmit=t=>said.push(t);
const crownOf={ATT:'Król strzelców',MID:'Król asyst',DEF:'Obrońca sezonu',GK:'Złota Rękawica'};
// One season of one player with chosen numbers.
const play=(name,uid,pos,goals,o={})=>{
 for(let tries=0;tries<60;tries++){
 G=newCareer(name,pos,{},{region:'wlkp_n',code:'TEST'});G.wcode='TEST';MP.uid=uid;MP.wl=[];MP.finished=[];UI.celeb=[];G.cid=G.clubs.find(c=>c.name===(o.club||'Arsenal')).id;for(const k in G.p.sk)G.p.sk[k]=88;G.p.ovr=ovrNow(G.p);G.S=runSeason(G);
 for(const m of G.S.m)if(m.comp==='L'&&!m.min){m.min=90;}
 const own=G.S.m.filter(m=>m.comp==='L'&&m.min>0);own.forEach((m,i)=>{m.a=i?0:goals;m.cs=i<goals-12;m.r=7+goals/38;});G.S.st.lgG=goals;if(own.length>=26)return G;}throw Error('no full season');};
const peerOf=g=>({uid:g===a?'a':'b',name:g.p.name,club:g.clubs[g.S.club].name,races:JSON.parse(JSON.stringify(g.races)),assists:{...g.assists}});
let a,b;
const has=(g,t)=>g.cab.some(c=>c.t.startsWith(t));
for(const pos of ['ATT','MID','DEF','GK'])for(const [x,y,winner] of [[37,35,'a'],[34,36,'b'],[36,36,null]]){
 a=play('Adam Pierwszy','a',pos,x);const sa=finishFlow(a,true);b=play('Bartek Drugi','b',pos,y);const sb=finishFlow(b,true);
 assert.ok(has(a,crownOf[pos])&&has(b,crownOf[pos]),pos+' the old bug: both have the crown');
 const pa=sa.pts.tot;settleRaces(a,sa,[peerOf(b)],'a');settleRaces(b,sb,[peerOf(a)],'b');
 for(const t of [crownOf[pos],'Król strzelców','Król asyst','Piłkarz sezonu'])assert.ok(!(has(a,t)&&has(b,t)),pos+' '+t+' only once');
 const king=has(a,crownOf[pos])?'a':'b';assert.ok(has(a,crownOf[pos])||has(b,crownOf[pos]));if(winner)assert.equal(king,winner);
 // Both see the same podium with the same name on top.
 assert.equal(sa.race.rows[0].name,sb.race.rows[0].name);assert.equal(sa.race.rows[0].name,king==='a'?'Adam Pierwszy':'Bartek Drugi');assert.equal(sa.race.won,king==='a');assert.equal(sb.race.won,king==='b');
 assert.equal(sa.aw.some(z=>z.t.startsWith(crownOf[pos])),king==='a');assert.ok(sa.pts.tot<=pa&&sa.pts.lines.reduce((n,l)=>n+l[1],0)>=sa.pts.tot-1);
 assert.ok(!/undefined|NaN/.test(raceCard(sa.race,sa.y)+raceCard(sb.race,sb.y)));
 // Settling again changes nothing.
 const again=JSON.stringify([a.cab,sa.pts,sa.race]);settleRaces(a,sa,[peerOf(b)],'a');assert.equal(JSON.stringify([a.cab,sa.pts,sa.race]),again);}
{// Assists: a striker and a midfielder, a defender and a goalkeeper. One king of assists, the one with more.
 for(const [p,q] of [['ATT','MID'],['MID','ATT'],['DEF','MID'],['ATT','GK'],['MID','MID']])for(const [x,y] of [[40,37],[37,40],[38,38]]){
  a=play('Adam Pierwszy','a',p,x);const sa=finishFlow(a,true);b=play('Bartek Drugi','b',q,y);const sb=finishFlow(b,true);assert.equal(sa.aw.filter(z=>z.t.startsWith('Król asyst')).length,1);assert.ok(has(b,'Król asyst'));
  settleRaces(a,sa,[peerOf(b)],'a');settleRaces(b,sb,[peerOf(a)],'b');const mine=has(a,'Król asyst');assert.notEqual(mine,has(b,'Król asyst'),p+q);if(x!==y)assert.equal(mine,x>y);
  for(const [s,pos] of [[sa,p],[sb,q]])if(pos==='MID')assert.equal(s.race.rows[0].name,mine?'Adam Pierwszy':'Bartek Drugi');}}
{// Another league, another season and broken data never take a crown away.
 a=play('Adam Pierwszy','a','ATT',30);const s=finishFlow(a,true),row=a.races[s.y];
 for(const races of [{[s.y]:['liga',...row.slice(1,2),60,60,30,99]},{[s.y-1]:[row[0],'ATT',60,60,30,99]},{[s.y]:['constructor','ATT',60,60,30,99]},{[s.y]:[row[0],'ATT','60',60,30,99]},{[s.y]:null},null])assert.equal(settleRaces(a,s,[{uid:'b',name:'B',club:'X',races}],'a').length,0);
 assert.ok(has(a,'Król strzelców'));
 // The friend finishes the same season much later and scores more: the crown moves with a message.
 a.phase='hub';a.sum=null;a.year=s.y+1;G=a;let note='';lobbyNotice=t=>note=t;MP.uid='a';MP.wl=[{uid:'b',name:'Bartek Drugi',club:'Chelsea',phase:'hub',races:{[s.y]:[row[0],'ATT',41,41,30,0]}}];raceAudit();
 assert.ok(!has(a,'Król strzelców')&&note.includes('Bartek Drugi'),note);note='';raceAudit();assert.equal(note,'');}
{// While friends are still playing nobody hears about the award; it comes with the final result.
 for(const beaten of [true,false]){a=play('Adam Pierwszy','a','ATT',33);MP.wl=[{uid:'b',name:'Bartek Drugi',club:'Chelsea',phase:'playing',t:Date.now(),by:G.year-1}];said.length=0;toSummary();const s=G.sum;
  assert.equal(s.raceWait,true);assert.ok(!UI.celeb.some(c=>c.race)&&!said.some(t=>t.includes('Król strzelców')));assert.ok(!sumScr().includes('Król strzelców'));
  MP.wl=[{...MP.wl[0],by:s.y,bscore:1,pos:'ATT',races:{[s.y]:[G.races[s.y][0],'ATT',beaten?40:20,beaten?40:20,30,0]}}];ballonFinal(s);
  assert.equal(s.raceWait,undefined);assert.equal(UI.celeb.some(c=>c.race),!beaten);assert.equal(said.some(t=>t.includes('Król strzelców')),!beaten);assert.equal(has(G,'Król strzelców'),!beaten);assert.equal(s.race.rows[0].fr,beaten?true:undefined);
  // The gala covers everything, nothing plays under it.
  RV.on=true;celebrate('X','','');assert.equal(overlay(),'');RV.on=false;assert.ok(overlay());}}
{// The same number of goals to beat for everybody in the room.
 a=play('Adam Pierwszy','a','ATT',5);const x=finishFlow(a,true).raceAll.bar;b=play('Bartek Drugi','b','ATT',5);assert.equal(finishFlow(b,true).raceAll.bar,x);}
{// Alone nothing changes.
 G=newCareer('Solo Gracz','ATT',{},{region:'wlkp_n',code:''});G.S=runSeason(G);const s=finishFlow(G);assert.equal(settleRaces(G,s,[],'').length,0);}
console.log('OK');
`,ctx);
