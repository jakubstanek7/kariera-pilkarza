const fs=require('node:fs');
const assert=require('node:assert/strict');
eval(fs.readFileSync(__dirname+'/engine.js','utf8')+`
WS='blocks';
function chances(pos,ovr,inj=null,many=false){
 let stopped=0;
 const teams={A:[{name:'Leo',pos:'GK',ovr:90}],B:[{name:'Jan',pos,ovr,inj}]};
 if(many)for(let i=0;i<8;i++)teams.B.push({name:'Def'+i,pos:'DEF',ovr});
 for(let i=0;i<10000;i++){
  const goals=[1,0];
  const stops=roomFixture(teams,2026,'A','B',goals,i);
  assert.equal(goals[1],0);
  assert.equal(goals[0]+(stops?.length||0),1);
  stopped+=1-goals[0];
 }
 return stopped;
}
for(const pos of ['GK','DEF']){
 const counts=[45,75,95].map(ovr=>chances(pos,ovr));
 console.log(pos,counts);
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]);
 assert.equal(chances(pos,99,{s:0,d:10000}),0);
}

assert.ok(chances('GK',99,null,true)<3700);
function attacks(pos,ovr,inj=null,many=false){
 const teams={A:[{name:'Leo',pos,ovr,inj}],B:[{name:'Jan',pos:'GK',ovr:90}]};
 if(many)for(let i=0;i<8;i++)teams.A.push({name:'Max'+i,pos:'ATT',ovr});
 let goals=0,blocked=0;
 for(let slot=0;slot<10000;slot++){
  const result=[0,0];
  const plays=roomFixture(teams,2026,'A','B',result,slot);
  assert.ok(result[0]<=1&&result[1]===0);
  assert.equal(plays?.filter(p=>p.attack).length||0,result[0]);
  if(!plays)continue;
  if(!result[0]){blocked++;continue;}
  const rows=shAlloc(WS+'|2026|'+slot,'A',structuredClone(teams.A),1,slot,2026,plays);
  const player=rows.find(p=>p.name===plays[0].name);
  assert.ok(player.min);
  assert.equal(player.pos==='ATT'?player.g:player.a,1);
  assert.equal(player.g+player.a,1);
  goals++;
 }
 if(!inj)assert.ok(blocked>0);
 return goals;
}
for(const pos of ['ATT','MID']){
 const counts=[45,75,95].map(ovr=>attacks(pos,ovr));
 console.log(pos,counts);
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]);
 assert.equal(attacks(pos,99,{s:0,d:10000}),0);
}
assert.ok(attacks('ATT',99,null,true)<5500);
let checked=0;
for(let i=0;i<12;i++){
 const base=newCareer('Leo','ATT',{},{code:'check'+i});
 const [a,b]=ordered(base,'epl');
 const room=[{name:'Leo',pos:i%2?'ATT':'MID',club:a.name,ovr:90},{name:'Jan',pos:'GK',club:b.name,ovr:95},{name:'Ola',pos:'DEF',club:b.name,ovr:95}];
 const seasons=room.map((p,j)=>{
  const g=structuredClone(base);
  Object.assign(g.p,p);
  g.cid=j?b.id:a.id;
  return runSeason(g,null,null,room.map((x,k)=>({...x,self:k===j})));
 });
 for(const m of seasons[0].m.filter(m=>m.opp===b.name&&m.comp!=='N')){
  for(const [j,s] of seasons.slice(1).entries()){
   const n=s.m.find(n=>n.label===m.label&&n.opp===a.name);
   assert.ok(n);
   assert.equal(n.ga,m.gf);
   assert.equal(n.gf,m.ga);
   assert.deepEqual(n.plays,m.plays);
   assert.equal(m.g,n.og?.Leo?.g||0);
   assert.equal(m.a,n.og?.Leo?.a||0);
   if(m.plays?.some(p=>p.attack))assert.ok(i%2?m.g:m.a);
   if(n.interventions){
    assert.ok(n.min>0);
    if(!j)assert.ok(n.saves>=n.interventions);
    checked++;
   }
  }
 }
}
assert.ok(checked>0);
const euro=newCareer('Keeper','GK',{},{code:'blockEurope'});
const clubs=euroPools(euro).cl;
const euroKeepers=clubs.map((id,i)=>({name:'Keeper'+i,club:euro.clubs[id].name,pos:'GK',ovr:95,self:i===0}));
euro.cid=clubs[0];Object.assign(euro.p,euroKeepers[0]);
const cups=buildEurope(euro,euroKeepers);
const match=cups.cl.games.find(m=>m.plays);
assert.ok(match);
for(const id of [match.x.id,match.y.id]){
 const g=structuredClone(euro),club=g.clubs[id].name;
 g.cid=id;Object.assign(g.p,euroKeepers.find(p=>p.club===club));
 const season=runSeason(g,null,cups,euroKeepers.map(p=>({...p,self:p.club===club})));
 const game=season.m.find(m=>m.comp==='E'&&m.hn===match.x.name&&m.an===match.y.name);
 assert.deepEqual(game.plays,match.plays);
 assert.equal(game.interventions,match.plays.filter(x=>x.club===club).length);
 if(game.interventions)assert.equal(game.min,90);
}
console.log('Shared saves and blocks:',checked);
`);
