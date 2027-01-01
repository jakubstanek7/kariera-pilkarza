const assert=require('node:assert/strict'),fs=require('fs');
const src=['engine.js','manager_league.js','manager.js','manager_room.js'].map(x=>fs.readFileSync(__dirname+'/'+x,'utf8')).join('\n');
eval(src+'\n('+test.toString()+')()').catch(e=>{console.error(e.message,e.stack.split('\n').slice(-8));process.exitCode=1;});
async function test(){
  const R=CoachRoom,M=Manager,L=ManagerLeague;
  const g=newCareer('Piotr','ATT',{},{code:'ABCDEF'});
  g.S=runSeason(g);finishFlow(g);retire(g);
  const old=JSON.stringify(g),m=M.create(g,g.cid);
  const mock=(place,size=16)=>Array.from({length:size},(_,i)=>({id:i===place-1?g.cid:-1}));
  m.goal=4;m.league.round=m.league.total;
  assert.ok(!M.review(m,mock(5)).fired);
  assert.ok(M.review(m,mock(11)).fired);
  m.strikes=2;assert.ok(M.review(m,mock(5)).fired);
  assert.ok(!M.review(m,mock(4)).fired);
  m.league.round=0;
  const cash=m.budget;
  assert.ok(M.promise(m));assert.ok(!M.promise(m));assert.equal(m.goal,2);assert.ok(m.budget>cash);
  let r=R.make(g,g.cid);
  const ids=r.clubs.filter(x=>x.lg===g.clubs[g.cid].lg).map(c=>c.id);
  const join=(room,i,cid)=>R.join(room,{...g,p:{...g.p,name:'Gracz '+i}},'u'+i,cid);
  assert.ok(join(r,0,ids[0]));
  assert.ok(!join(r,1,ids[0]));assert.ok(!join(r,0,ids[1]));
  for(let i=1;i<5;i++)assert.ok(join(r,i,ids[i]));
  assert.equal(r.players.length,5);
  const restore=room=>R.unpack(JSON.parse(JSON.stringify(R.pack(room))));
  let duels=0;
  for(let i=0;i<2;i++){
    for(let step=0;!R.complete(r);step++){
      assert.ok(step<50);
      if(!i&&step===6){
        const table=L.table(r.players[0].m.league);
        assert.ok(join(r,5,ids[5]));
        assert.deepEqual(L.table(r.players[5].m.league),table);
      }
      const turn=R.stage(r),players=R.active(r);
      for(const p of players){
        p.m.style=p.uid==='u0'?'press':'counter';
        assert.ok(R.submit(r,p.uid,turn,p.m,null,1000));
        assert.ok(!R.submit(r,p.uid,turn,p.m,null,1000));
      }
      assert.notEqual(turn,R.stage(r));
      r=restore(r);
      // Everybody in the room sees the same cups, whatever league they coach in.
      const views=r.players.map(p=>Object.keys(L.CUPS).map(k=>L.cup(p.m.league,k)));
      for(const v of views)assert.deepEqual(v,views[0]);
      for(const a of r.players){
        const l=a.m.league;
        for(const b of r.players.filter(b=>b!==a&&b.m.league.lg===l.lg)){
          assert.deepEqual(L.table(l),L.table(b.m.league));
          const game=l.results.at(-1);
          if(game?.opp===b.m.league.cid){
            const reverse=b.m.league.results.at(-1);
            assert.equal(game.gf,reverse.ga);assert.equal(game.ga,reverse.gf);duels++;
          }
        }
      }
    }
    const turn=R.stage(r);
    r.players[0].m.report.fired=r.players[1].m.report.fired=true;
    for(const p of r.players){
      const job=p.m.report.fired?R.jobs(r,p.uid)[0]?.id:null;
      if(p.m.report.fired) assert.ok(!R.submit(r,p.uid,turn,p.m,null));
      assert.ok(R.submit(r,p.uid,turn,p.m,job));
    }
    assert.equal(new Set(r.players.map(p=>p.m.league.cid)).size,r.players.length);
    assert.ok(r.players.every(p=>p.m.history.length===i+1&&p.m.online));
  }
  assert.ok(duels>20);
  assert.equal(JSON.stringify(g),old);
  const t=R.stage(r),one=R.active(r)[0];
  assert.ok(R.submit(r,one.uid,t,one.m,null,1000));
  assert.ok(!R.submit(r,one.uid,t,one.m,null,5000,true));
  assert.ok(R.submit(r,one.uid,t,one.m,null,92000,true));
  assert.notEqual(t,R.stage(r));
  // The shorter league can finish first. If the remaining coach disconnects,
  // the waiting player can ask assistants to finish the other league.
  const mixed=R.make(g,g.cid);
  const bigger=mixed.clubs.find(c=>mixed.clubs.filter(x=>x.lg===c.lg).length>ids.length);
  assert.ok(bigger&&join(mixed,0,ids[0])&&join(mixed,1,bigger.id));
  let now=1000;
  while(!mixed.players[0].m.report){
    for(const p of R.active(mixed)){
      assert.ok(R.submit(mixed,p.uid,R.stage(mixed),p.m,null,now));
    }
    now+=100;
  }
  assert.ok(!mixed.players[1].m.report);
  assert.ok(!R.submit(mixed,'u0',R.stage(mixed),null,null,now,true));
  while(!R.complete(mixed)){
    now+=R.timeout+1;
    assert.ok(R.submit(mixed,'u0',R.stage(mixed),null,null,now,true));
  }
  const invalid=R.pack(mixed);
  invalid.players[0].m.team[0].fit='invalid';
  assert.throws(()=>R.unpack(invalid));
  // Competing clients read the same revision, one must retry its change.
  let row,stamp=0;
  const db={
    doc:()=>({get:async()=>{const data=row;return {exists:!!row,stamp,data:()=>data};}}),
    saveWorld:async(code,data,previous,coll)=>{
      assert.equal(coll,R.coll);if(previous!==stamp)return false;
      row=data;stamp++;return true;
    }
  };
  await Promise.all(ids.slice(0,6).map((id,i)=>R.update(db,g.wcode,state=>{
    state??=R.make(g,g.cid);
    return join(state,i,id)&&state;
  })));
  assert.equal(row.players.length,6);
  assert.ok(!('clubs' in row.players[0].m.league));
  assert.ok(!JSON.stringify(row).includes('"careerId"'));
  console.log('Board, promises, 6 managers, atomic joins, late retirement, head-to-head matches, sackings, next seasons, assistant OK');
}
