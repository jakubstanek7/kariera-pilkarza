// The player career stays frozen at retirement. Only G.manager advances.
const Manager = (() => {
  const limits = { GK:2, DEF:6, MID:7, ATT:5 };
  const roles = Object.keys(limits);
  const formations = ['4-3-3', '4-4-2', '3-5-2'];
  const styles = {
    balanced:['Balans','Zachowujesz ustawienie i oszczędzasz siły.'],
    press:['Pressing','Odbierasz piłkę wysoko. Skuteczny w 4-3-3 przeciw słabszym, szybciej męczy zespół.'],
    counter:['Kontra','W 4-4-2 oddajesz inicjatywę i szukasz szans po odbiorze. Dobre na silniejszych.'],
    attack:['Atak','Więcej sytuacji pod obiema bramkami. W 3-5-2 skrzydła wspierają napastników.']
  };
  const clubs = g => [...new Set([g.own?.cid, g.cid])].filter(id => g.clubs[id]);
  const counts = m => [1,...m.formation.split('-').map(Number)];
  const ready = p => p.ovr - Math.max(0, 90 - p.fit) * .22;
  const power = m => Math.max(25, m.xi.reduce((sum,i) => sum + ready(m.team[i]),0) / 11);
  const auto = m => {
    m.xi = roles.flatMap((pos,k) => m.team.map((p,i)=>i).filter(i=>m.team[i].pos===pos)
      .sort((a,b)=>ready(m.team[b])-ready(m.team[a])).slice(0,counts(m)[k]));
  };
  function swap(m,out,sub) {
    const k=m.xi.indexOf(out);
    if(k<0 || m.xi.includes(sub) || m.team[out].pos!==m.team[sub]?.pos) return false;
    m.xi[k]=sub;
    return true;
  }
  const player = ({name,pos,ovr,age}) => ({name,pos,age,ovr,fit:100,apps:0,goals:0});
  function recruit(m,pos,r,ovr,age) {
    const pool=NM[LGBY[m.league.lg].c] || NM.PL;
    const pick=a=>a[Math.floor(r()*a.length)];
    let name;
    for(let i=0;i<30;i++){
      name=pick(pool.f)+' '+pick(pool.l);
      if(name!==m.coach && ![...m.team,...m.market].some(p=>p.name===name)) break;
    }
    return player({name,pos,ovr:clamp(Math.round(ovr),25,95),age});
  }
  const base = m => m.league.clubs[m.league.cid].s0;
  const rng = (m,key) => seeded([m.league.seed,m.league.year,key].join('|'));
  const grant = m => Math.round(5000*Math.pow(1.17,base(m)-30)/100)*100;
  const winter = m => Math.floor(m.league.total/2);
  const windowOpen = m => m.league.round<4 || (m.league.round>=winter(m) && m.league.round<winter(m)+4 && m.league.round<m.league.total);
  function market(m) {
    m.market=[];
    const r=rng(m,'market'+m.league.round);
    for(const pos of roles){
      const starters=m.xi.map(i=>m.team[i]).filter(p=>p.pos===pos);
      const ref=clamp(Math.min(...starters.map(p=>p.ovr)),base(m)-2,base(m)+4);
      for(const senior of [false,true]){
        const age=senior?26+Math.floor(r()*6):18+Math.floor(r()*4);
        const p=recruit(m,pos,r,ref+(senior?3:0)+r()*3,age);
        const cost=clamp((senior ? .62 : .35)+(p.ovr-base(m))*.035+(r()-.5)*.12,.22,1.05);
        m.market.push({...p,price:Math.ceil(grant(m)*cost/100)*100});
      }
    }
  }
  function sign(m,i) {
    const offer=m.market[i];
    if(!windowOpen(m)||!offer||m.budget<offer.price) return false;
    const {price,...p}=offer;
    m.market.splice(i,1);
    m.budget-=price;
    m.team.push(p);
    m.signed.push(p.name);
    const out=m.xi.filter(j=>m.team[j].pos===p.pos).sort((a,b)=>ready(m.team[a])-ready(m.team[b]))[0];
    if(ready(m.team[out])<ready(p)) swap(m,out,m.team.length-1);
    return true;
  }
  function start(m,bonus) {
    const l=m.league, league=l.clubs.filter(c=>c.lg===l.lg);
    const rank=1+league.filter(c=>c.s0>base(m)).length;
    m.goal=clamp(rank+1,2,Math.max(2,league.length-2));
    m.budget=Math.round((Math.min(m.budget,grant(m)) + grant(m)*(bonus?1.35:1))/100)*100;
    m.signed=[];
    m.report=null;
    m.last=[];
    auto(m);
    market(m);
  }
  function create(g,cid) {
    if(g.phase!=='retired'||!clubs(g).includes(cid)) return null;
    const year=Math.max(g.year,(g.hist.at(-1)?.y??g.year-1)+1);
    const league=ManagerLeague.create(g,cid,year);
    const m={league,coach:g.p.name,team:[],market:[],formation:'4-3-3',style:'balanced',budget:0,history:[]};
    const owned=cid===g.own?.cid?ownShare(g):null;
    const roster=squad(owned?{...g,owned:[owned]}:g,g.clubs[cid]);
    const r=rng(m,'academy');
    for(const pos of roles){
      const available=roster.filter(p=>p.pos===pos&&!p.you&&!p.ghost&&p.name!==g.p.name);
      for(const p of available){
        if(!m.team.some(q=>q.name===p.name)) m.team.push(player(p));
      }
      while(m.team.filter(p=>p.pos===pos).length<limits[pos])
        m.team.push(recruit(m,pos,r,base(m)-5+r()*5,17+Math.floor(r()*4)));
    }
    start(m,false);
    return m;
  }
  function summary(m) {
    const l=m.league, rows=ManagerLeague.table(l), place=rows.findIndex(t=>t.id===l.cid)+1;
    const row=rows[place-1], top=[...m.team].sort((a,b)=>b.goals-a.goals)[0];
    return {year:l.year,lg:l.lg,place,pts:row.pts,w:row.w,d:row.d,l:row.l,goal:m.goal,
      scorer:top.goals?top.name:'',goals:top.goals};
  }
  function play(m,n=1) {
    const l=m.league;
    if(!ManagerLeague.fixture(l)) return false;
    m.last=[];
    for(let i=0;i<n&&ManagerLeague.fixture(l);i++){
      if(i) auto(m);
      const wasFirstHalf=l.round<winter(m);
      const game=ManagerLeague.play(l,{power:power(m),style:m.style,formation:m.formation});
      const r=rng(m,'match'+l.round), scorers=[];
      const pool=m.xi.flatMap(j=>Array(({GK:0,DEF:1,MID:4,ATT:9})[m.team[j].pos]).fill(m.team[j]));
      for(let j=0;j<game.gf;j++){
        const p=pool[Math.floor(r()*pool.length)];
        p.goals++;
        scorers.push(p.name);
      }
      m.last.push({...game,scorers});
      m.team.forEach((p,j)=>{
        if(m.xi.includes(j)){
          p.apps++;
          p.fit=Math.max(40,p.fit-(p.pos==='GK'?1:(m.style==='press'?10:5)+Math.floor(r()*4)));
        }else p.fit=Math.min(100,p.fit+25);
      });
      if(wasFirstHalf && l.round>=winter(m)){
        m.team.forEach(p=>p.fit=100);
        market(m);
        break;
      }
    }
    if(!ManagerLeague.fixture(l)) {
      m.report=summary(m);
      m.report.to=ManagerLeague.next(l).lg;
    }
    return true;
  }
  function next(m) {
    if(!m.report) return false;
    const before=m.report, r=rng(m,'growth');
    m.league=ManagerLeague.next(m.league);
    m.history.unshift(before);
    // Expiring contracts go to the weakest reserves. Young regulars develop faster.
    const team=m.team;
    m.team=[];
    m.market=[];
    for(const pos of roles){
      const retained=team.filter(p=>p.pos===pos&&p.age<36).map(p=>{
        const growth=p.age<24?Math.floor(r()*3)+Number(p.apps>=12):p.age>=30?-1-Math.floor(r()*3):Math.round(r()*2)-1;
        return player({...p,age:p.age+1,ovr:clamp(p.ovr+growth,25,95)});
      }).sort((a,b)=>b.ovr-a.ovr).slice(0,limits[pos]);
      m.team.push(...retained);
      for(let i=retained.length;i<limits[pos];i++) m.team.push(recruit(m,pos,r,base(m)-4+r()*5,17+Math.floor(r()*3)));
    }
    start(m,before.place<=before.goal);
    return true;
  }
  return {create,clubs,formations,styles,roles,counts,auto,swap,ready,power,windowOpen,winter,sign,play,next};
})();
