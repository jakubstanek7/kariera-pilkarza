// Run with node test_manager.js
const fs=require('node:fs'),assert=require('node:assert/strict');
const script=['engine.js','manager_league.js','manager.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
eval(script+'\n('+tests.toString()+')()');
function tests(){
  const M=Manager, L=ManagerLeague;
  const g=newCareer('Dawid Trener','MID',{},{});
  assert.equal(M.create(g,g.cid),null);
  g.p.money=5e8;
  const owned=ownMarket(g).find(x=>x.cid!==g.cid&&ownRename(g,x.cid));
  assert.ok(buyClub(g,owned.cid,'Orły Dawida'));
  assert.ok(signOwn(g,'star'));
  g.S=runSeason(g);finishFlow(g);retire(g);
  const old=JSON.stringify(g);
  assert.deepEqual(M.clubs(g),[owned.cid,g.cid]);
  assert.equal(M.create(g,-1),null);
  const club=M.create(g,owned.cid);
  assert.equal(club.league.clubs[owned.cid].name,'Orły Dawida');
  assert.ok(club.team.some(p=>p.name===g.own.men[0].n));
  const m=M.create(g,g.cid);
  assert.equal(m.league.year,g.hist.at(-1).y+1);
  assert.equal(m.league.cid,g.cid);
  assert.ok(!m.team.some(p=>p.name===g.p.name));
  const checkTeam=()=>{
    assert.equal(new Set(m.xi).size,11);
    assert.deepEqual(M.roles.map(pos=>m.xi.filter(i=>m.team[i].pos===pos).length),M.counts(m));
    assert.ok(Number.isFinite(M.power(m)));
  };
  for(const formation of M.formations){
    m.formation=formation;
    M.auto(m);checkTeam();
    const out=m.xi[0],sub=m.team.findIndex((p,i)=>p.pos==='GK'&&!m.xi.includes(i));
    assert.ok(!M.swap(m,m.xi[1],sub));
    assert.ok(M.swap(m,out,sub));
    assert.ok(m.xi.includes(sub));
  }
  const offer=m.market[0],budget=m.budget;
  m.budget=offer.price-1;
  assert.ok(!M.sign(m,0));m.budget=budget;
  assert.ok(M.sign(m,0));
  assert.equal(m.budget,budget-offer.price);
  assert.ok(m.team.some(p=>p.name===offer.name));
  m.style='press';
  assert.ok(M.play(m,5));
  assert.ok(m.team.some(p=>p.fit<100));
  assert.ok(!M.windowOpen(m));
  assert.ok(!M.sign(m,0));
  assert.ok(!M.next(m));
  const reload=JSON.parse(JSON.stringify(m));
  M.play(reload,5);M.play(m,5);
  assert.deepEqual(m,reload);
  while(m.league.round<M.winter(m)) M.play(m,5);
  assert.ok(M.windowOpen(m));
  assert.ok(m.team.every(p=>p.fit===100));
  for(let n=0;n<6;n++){
    while(M.play(m,5)) checkTeam();
    assert.equal(m.report.place,L.table(m.league).findIndex(t=>t.id===m.league.cid)+1);
    assert.equal(m.team.reduce((s,p)=>s+p.goals,0),m.league.results.reduce((s,t)=>s+t.gf,0));
    const {year,to}=m.report;
    const job=M.offers(m)[0];
    if(m.report.fired) assert.ok(!M.next(m));
    assert.ok(M.next(m,job?.id));
    assert.equal(m.league.year,year+1);
    assert.equal(m.league.lg,job?.lg||to);
    assert.equal(m.history.length,n+1);
    assert.equal(m.team.length,20);
    assert.ok(m.team.every(p=>p.age<=36&&p.apps===0&&p.fit===100));
    checkTeam();
  }
  assert.equal(JSON.stringify(g),old);
  // European cups: my club plays when it has a place, a reload changes nothing, the holder always comes back.
  {
    const x=newCareer('Ewa Trener','ATT',{},{});x.S=runSeason(x);finishFlow(x);retire(x);
    const pools=euroPools(x);x.cid=pools.cl[0];
    let c=M.create(x,x.cid),games=0,names=0;
    assert.deepEqual([...L.places(c.league).cl].sort(),[...pools.cl].sort());
    for(let n=0;n<8;n++){
      const l=c.league,key=L.myCup(l)?.cup;
      while(!c.report){
        const copy=JSON.parse(JSON.stringify(c));
        M.play(c,5);M.play(copy,5);assert.deepEqual(copy,c);
        for(const g of c.last.filter(g=>g.cup)){games++;names+=g.scorers.length-g.gf;assert.equal(g.cup,key);}
      }
      for(const k of Object.keys(L.CUPS)){
        const cup=L.cup(c.league,k),sizes=cup.rounds.map(r=>r.games.length);
        assert.ok(cup.winner!=null);assert.deepEqual(sizes.slice(-4),[8,4,2,1]);assert.ok(sizes.length===4||sizes.length===5&&sizes[0]===1);
      }
      assert.equal(!!c.report.eu,!!key);if(key)assert.equal(c.report.eu.won,L.cup(c.league,key).winner===c.league.cid);
      const holder=L.cup(c.league,'cl').winner;
      M.next(c,M.offers(c)[0]?.id);
      const p=L.places(c.league),all=[...p.cl,...p.el,...p.ecl];
      assert.ok(p.cl.includes(holder));assert.equal(new Set(all).size,all.length);assert.equal(c.league.euro.res,undefined);
    }
    assert.ok(games>0);assert.equal(names,0);
    // A save from before this change.
    delete c.league.euro;assert.equal(L.places(c.league).cl.length,16);while(!c.report)M.play(c,5);assert.ok(L.cup(c.league,'cl').winner!=null);
  }
  console.log('Manager: ownership, XI, transfers, winter, reload, six seasons and intact player career OK');
}
