// Run real player and manager seasons across all five promotion links.
const fs=require('node:fs'),assert=require('node:assert/strict');
eval(['engine.js','manager_league.js','manager.js','manager_room.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 const game=()=>newCareer('Adam','ATT',{},{code:'promotion-test'});
 const g=game(),sizes={epl:20,champ:24,liga:20,segunda:22,bund:18,bund2:18,seria:20,serieb:20,lig1:18,lig2:18};
 const all=g.clubs.filter(c=>sizes[c.lg]);
 assert.equal(new Set(all.map(c=>c.name)).size,198);
 assert.ok(all.every(c=>c.real));
 for(const [id,n] of Object.entries(sizes))assert.equal(all.filter(c=>c.lg===id).length,n);
 const teams=(x,id)=>x.clubs.filter(c=>c.lg===id);
 for(const top of BIG5){
  const low=SECOND[top],x=game(),club=teams(x,top)[0];
  x.cid=club.id;
  for(const [from,to] of [[top,low],[low,top]]){
   const S=x.S=runSeason(x),rows=S.table;
   assert.equal(S.rr,2*(sizes[from]-1));
   assert.equal(S.m.filter(m=>m.comp==='L').length,S.rr);
   assert.equal(S.cup.name,CUPN[top]);
   // Force the club into the last then first position in the actual final table.
   const [row]=rows.splice(S.pos-1,1);
   if(from===top)rows.push(row);else rows.unshift(row);
   S.pos=rows.indexOf(row)+1;
   rows.forEach((r,i)=>x.clubs[r.id].newPos=i+1);
   const sum=finishSeason(x,S);
   assert.equal(club.lg,to);
   assert.equal(sum.newLg,LGBY[to].n);
   assert.equal(!!sum.rel,from===top);
   assert.equal(!!sum.promo,from===low);
   assert.equal(teams(x,top).length,sizes[top]);
   assert.equal(teams(x,low).length,sizes[low]);
   assert.equal(euroEntry(euroPools(x),x.cid),null);
   x.year++;
  }
  const tables={[top]:teams(g,top),[low]:teams(g,low)};
  const zones=leagueZones(low,tables[low],g.clubs);
  assert.equal(Object.values(zones).filter(z=>z==='Play').length,{champ:6,segunda:4,bund2:1,serieb:6,lig2:3}[low]);
  const counts=new Set();
  for(let i=0;i<100;i++){
   const moves=leagueMoves(tables,g.clubs,'year'+i);
   const up=tables[low].filter(c=>moves[c.id]===top);
   const down=tables[top].filter(c=>moves[c.id]===low);
   assert.equal(up.length,down.length);
   assert.ok(up.every(c=>zones[c.id]));
   counts.add(up.length);
  }
  assert.deepEqual([...counts].sort(),directDrop(top)===2?[2,3]:[3]);
 }
 const es=teams(g,'segunda').sort((a,b)=>Number(/Fortuna|Sociedad B/.test(b.name))-Number(/Fortuna|Sociedad B/.test(a.name)));
 const zones=leagueZones('segunda',es,g.clubs);
 assert.deepEqual(es.slice(0,4).map(c=>zones[c.id]),[undefined,undefined,'Up','Up']);
 const it=teams(g,'serieb').map((c,i)=>({id:c.id,pts:i<3?74:59}));
 assert.equal(leagueZones('serieb',it,g.clubs)[it[2].id],'Up');
 // Old saves keep every existing ID, including clubs that changed division in real life.
 const old=g.clubs.filter(c=>!TOP_OF[c.lg]&&(!BIG5.includes(c.lg)||c.lastPos<=16)).map((c,id)=>({...c,id}));
 const before=JSON.stringify(old),oldCount=old.length;
 expandLeagues(old);expandLeagues(old);
 assert.equal(JSON.stringify(old.slice(0,oldCount)),before);
 assert.equal(old.length,g.clubs.length);
 assert.equal(new Set(old.filter(c=>sizes[c.lg]).map(c=>c.name)).size,198);
 // Shared room: two coaches in England finish 8 rounds apart and agree on every promotion.
 g.cid=teams(g,'epl')[0].id;
 g.phase='retired';
 const coach=Manager.create(g,g.cid);
 coach.league.lg='bund';
 coach.goal=16;
 const ranks=Array.from({length:18},(_,i)=>({id:i===15?g.cid:-1}));
 assert.ok(Manager.review(coach,ranks,'bund2').fired);
 assert.ok(!Manager.review(coach,ranks,'bund').fired);
 const R=CoachRoom,r=R.make(g,g.cid);
 for(const lg of ['epl','champ'])assert.ok(R.join(r,g,lg,teams(g,lg)[0].id));
 let rounds=0;
 while(!R.complete(r)){
  assert.ok(++rounds<=46);
  const stage=R.stage(r);
  for(const p of R.active(r))assert.ok(R.submit(r,p.uid,stage,p.m,null,1000));
 }
 assert.equal(rounds,46);
 const [a,b]=R.unpack(R.pack(r)).players.map(p=>ManagerLeague.next(p.m.league));
 assert.deepEqual(a.clubs,b.clubs);
 for(const p of r.players)assert.equal(p.m.report.to,a.clubs[p.m.league.cid].lg);
 console.log('Five league pyramids, cup names, playoffs, save expansion and mixed manager room OK');
}