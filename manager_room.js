// One document per existing football room. A conditional write commits an entire round,
// including both sides of each head-to-head game. Never upload the player's save.
const CoachRoom=(()=>{
  const L=ManagerLeague,M=Manager;
  const coll='coach_seasons', timeout=90000;
  const copy=x=>JSON.parse(JSON.stringify(x));
  const person=(r,uid)=>r.players.find(p=>p.uid===uid);
  const taken=r=>r.players.flatMap(p=>[p.m.league.cid,p.job]).filter(Number.isInteger);
  const jobs=(r,uid)=>M.offers(person(r,uid).m,taken(r));
  const complete=r=>r.players.every(p=>p.m.report);
  const round=r=>Math.min(...r.players.map(p=>p.m.report?Infinity:p.m.league.round));
  const active=r=>complete(r)?r.players:r.players.filter(p=>!p.m.report&&p.m.league.round===round(r));
  const stage=r=>r.year+'|'+r.turn;
  function pack(r){
    return JSON.parse(JSON.stringify(r,function(k,v){
      return (k==='clubs'||k==='scores')&&this!==r?undefined:v;
    }));
  }
  // Shared documents also reach the HTML renderer. Only the expected names,
  // enums and numeric values can cross from another device into a local save.
  function valid(r){
    const number=Number.isFinite, list=(a,f)=>Array.isArray(a)&&a.every(f);
    const stats=(o,keys)=>o&&keys.every(k=>number(o[k]));
    const text=x=>typeof x==='string'&&x.length<=200;
    const player=p=>text(p.name)&&M.roles.includes(p.pos)&&stats(p,['age','ovr','fit','apps','goals']);
    const euro=e=>!e||number(e.y)&&Object.keys(L.CUPS).every(k=>list(e[k],i=>Number.isInteger(i)&&r.clubs[i]));
    const inCup=x=>Object.hasOwn(L.CUPS,x.cup)&&Object.hasOwn(L.STAGES,x.stage);
    const result=x=>stats(x,['opp','gf','ga'])&&r.clubs[x.opp]&&(x.cup==null||inCup(x))&&(!x.scorers||list(x.scorers,text));
    const report=h=>stats(h,['year','place','goal','pts','w','d','l','goals','trust'])&&
      text(h.club)&&text(h.scorer)&&Object.hasOwn(LGBY,h.lg)&&Object.hasOwn(LGBY,h.to)&&(!h.eu||inCup(h.eu));
    return stats(r,['turn','year','anchor','waiting'])&&text(r.seed)&&r.players.length>0&&
      list(r.clubs,(c,i)=>c.id===i&&text(c.name)&&Object.hasOwn(LGBY,c.lg)&&number(c.s0))&&
      euro(r.euro)&&r.clubs[r.anchor]&&Object.values(r.scores).every(x=>list(x,number)&&x.length===2)&&
      list(r.players,({uid,m})=>{
        const l=m.league;
        return text(uid)&&text(m.coach)&&m.online===true&&stats(m,['budget','goal','funds'])&&
          stats(l,['cid','round','total','year'])&&r.clubs[l.cid]?.lg===l.lg&&euro(l.euro)&&
          M.formations.includes(m.formation)&&Object.hasOwn(M.styles,m.style)&&
          list(m.team,player)&&list(m.market,p=>player(p)&&number(p.price))&&list(m.signed,text)&&
          list(m.xi,i=>Number.isInteger(i)&&m.team[i])&&new Set(m.xi).size===11&&m.xi.length===11&&
          list(l.results,result)&&list(m.last,result)&&list(m.history,report)&&(!m.report||report(m.report));
      });
  }
  function unpack(data){
    const r=copy(data);
    if(!valid(r))throw Error('format');
    for(const p of r.players){
      const l=p.m.league;
      l.clubs=r.clubs;
      l.scores=r.scores;
    }
    return r;
  }
  function make(g,cid){
    const l=M.create(g,cid).league;
    return {seed:l.seed,year:l.year,anchor:cid,clubs:l.clubs,euro:l.euro,scores:{},players:[],turn:0,waiting:0};
  }
  function choices(r,g){
    const free=r.clubs.filter(c=>!taken(r).includes(c.id));
    const priorities=M.clubs(g).map(i=>g.clubs[i].name);
    const first=r.clubs[r.anchor];
    // Prefer a player's own clubs, then free clubs in the first coach's league.
    const rank=c=>priorities.includes(c.name)?priorities.indexOf(c.name):c.lg===first.lg?2:3;
    return free.sort((a,b)=>rank(a)-rank(b)||Math.abs(a.s0-first.s0)-Math.abs(b.s0-first.s0));
  }
  function join(r,g,uid,cid){
    if(!uid||person(r,uid)||!r.clubs[cid]||taken(r).includes(cid))return false;
    const l=L.season(r.seed,cid,r.year,r.clubs,r.anchor,r.euro);
    l.scores=r.scores;
    const local=M.clubs(g).find(i=>g.clubs[i].name===r.clubs[cid].name);
    const m=local!=null?M.create(g,local):M.hire(l,g.p.name);
    m.league=l;
    m.online=true;
    if(r.players.length){
      L.catchUp(l,round(r));
      if(!L.fixture(l)) M.finish(m);
    }
    r.players.push({uid,m,ready:false,job:null});
    return true;
  }
  function newSeason(r){
    const choices=r.players.map(p=>p.job), clubs=r.players.map(p=>p.m.league.cid);
    for(const [index,p] of r.players.entries()){
      const blocked=clubs.concat(choices.filter((_,i)=>i!==index));
      // Offers are fixed by the order of confirmations. Already chosen jobs remain reserved.
      if(!M.next(p.m,p.job,blocked))throw Error('job');
    }
    r.year++;
    r.clubs=r.players[0].m.league.clubs;
    r.euro=r.players[0].m.league.euro;
    r.scores={};
    for(const p of r.players) Object.assign(p.m.league,{clubs:r.clubs,scores:r.scores,euro:r.euro});
  }
  function advance(r,now){
    if(complete(r)) newSeason(r);
    else {
      const current=active(r);
      const orders=new Map(r.players.map(({m})=>[m.league.cid,M.tactics(m)]));
      for(const {m} of current){
        const {opp}=L.fixture(m.league);
        M.play(m,1,current.some(p=>p.m.league.cid===opp)?orders.get(opp):undefined,orders);
      }
      // The final standings depend on all managers' results, including the last match.
      for(const {m} of current) if(m.report) M.finish(m);
    }
    r.turn++;
    r.waiting=active(r).length<r.players.length?now:0;
    for(const p of r.players){p.ready=false;p.job=null;}
  }
  function submit(r,uid,turn,draft,job,now=Date.now(),skip=false){
    const p=person(r,uid);
    if(!p||r.players.length<2||stage(r)!==turn)return false;
    if(skip){
      if((!p.ready&&active(r).includes(p))||!r.waiting||now-r.waiting<timeout)return false;
      for(const q of active(r).filter(x=>!x.ready)){
        if(q.m.report?.fired)q.job=jobs(r,q.uid)[0]?.id;
        else if(!q.m.report)M.auto(q.m);
        q.ready=true;
      }
    }else{
      if(p.ready||!active(r).includes(p))return false;
      if(p.m.report?.fired){
        if(!jobs(r,uid).some(c=>c.id===job))return false;
        p.job=job;
      }
      if(!p.m.report){
        if(draft.league.cid!==p.m.league.cid||draft.league.round!==p.m.league.round)return false;
        for(const k of ['team','market','xi','style','formation','signed','budget','goal','promise']){
          if(draft[k]!=null)p.m[k]=copy(draft[k]);
        }
      }
      p.ready=true;
      if(!r.waiting)r.waiting=now;
    }
    if(active(r).every(q=>q.ready))advance(r,now);
    return true;
  }
  async function update(db,code,change){
    const doc=db.doc(coll+'/'+code);
    for(let i=0;i<10;i++){
      const snap=await doc.get();
      const r=snap.exists?unpack(snap.data()):null;
      const next=change(r);
      if(!next)return r;
      if(await db.saveWorld(code,pack(next),snap.stamp,coll))return next;
    }
    throw Error('busy');
  }
  return {coll,timeout,make,choices,join,submit,update,pack,unpack,stage,active,complete,person,jobs};
})();
