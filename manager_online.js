// Session belongs to the retired save and its original room. No second invitation.
const CoachOnline=(()=>{
  const R=CoachRoom;
  let session;
  const btn=(k,v,text,cls='mgMain')=>`<button data-a=manager data-k=${k} data-v="${v}" class=${cls}>${text}</button>`;
  function stop(){
    session?.unsubscribe?.();
    clearInterval(session?.timer);
    session=null;
  }
  const current=s=>s===session&&G===s.game&&UI.screen==='manager';
  const me=()=>session?.room&&R.person(session.room,MP.uid);
  const candidates=()=>{
    const names=new Map();
    for(const x of [...(G.drawPlayers||[]),...MP.wl,...MP.finished,...MP.results]){
      if(x.uid&&(!x.world||x.world===G.wcode))names.set(x.uid,x.name);
    }
    names.set(MP.uid,G.p.name);
    for(const p of session?.room?.players||[])names.set(p.uid,p.m.coach);
    return names;
  };
  function apply(s,r){
    if(!current(s))return;
    if(r&&s.room&&r.turn<s.room.turn)return;
    s.room=r;
    s.error='';
    s.loaded=true;
    const p=me();
    if(p){
      const turn=R.stage(r), old=G.manager;
      const changed=!old?.online||old.syncTurn!==turn||old.league.cid!==p.m.league.cid;
      if(changed||p.ready&&!s.ready){
        if(old&&!old.online)G.soloManager=old;
        G.manager={...JSON.parse(JSON.stringify(p.m)),syncTurn:turn};
        UI.mgLobby=false;
        if(changed){UI.mgPage='match';UI.mgOut=UI.mgOffer=null;UI.sy=0;}
        save();
      }
      s.ready=p.ready;
      UI.mgLobby=false;
    }else UI.mgLobby=true;
    render();
  }
  function connect(){
    stop();
    const s=session={game:G,room:null,busy:false,error:'',loaded:false,ready:false};
    function failed(){
      if(!current(s))return;
      s.error='Brak połączenia z pokojem. Sprawdź internet i spróbuj ponownie.';
      render();
    }
    function listen(){
      if(!current(s))return;
      if(!MP.ok||!MP.db?.saveWorld||!MP.uid){failed();return;}
      try{
        s.unsubscribe=MP.db.collection(R.coll).where('world','==',G.wcode).onSnapshot(snapshot=>{
          if(!current(s)||s.busy)return;
          try{
            const row=snapshot.docs.find(d=>d.id===G.wcode);
            const room=row?R.unpack(row.data()):null;
            if(s.loaded&&!s.error&&(room?.rev||0)<=(s.room?.rev||0)) return;
            apply(s,room);
          }catch{failed();}
        },failed);
      }catch{failed();}
    }
    s.timer=setInterval(()=>{
      if(!current(s)){if(s===session)stop();return;}
      if(!s.unsubscribe&&MP.ok) listen();
      if(s.room?.waiting&&UI.mgPage==='match'&&!s.busy)render();
    },3000);
    listen();
  }
  function open(){
    if(!G.wcode)return;
    UI.screen='manager';UI.mgPage='match';UI.mgLobby=true;UI.sub=null;UI.sy=0;
    connect();render();
  }
  function lobby(){
    const s=session,r=s?.room;
    const options=r?R.choices(r,G):Manager.clubs(G).map(id=>G.clubs[id]);
    const pick=c=>btn('joinClub',c.id,`${careerCrest(c.name,28)}<span>${esc(c.name)}<small>${esc(LGBY[c.lg].n)} · ${Math.round(c.s0)} OVR</small></span>${ic('next',16)}`,'mgPick');
    return `<section class=mg><header class=mgBar>${btn('back','','‹ Kariera piłkarza','mgLink')}<span>Pokój ${esc(G.wcode)}</span></header>
      <div class=mgPanel><h2>Gramy dalej</h2>
      ${s?.error?error():!s?.loaded?'<p>Łączenie z pokojem…</p>':`<p>${r?'Wybierz wolny klub. Wspólny sezon '+sy(r.year)+'.':'Wybierz klub. Znajomi dołączą tu po zakończeniu kariery piłkarza.'}</p>
      ${G.manager&&!G.manager.online?'<p>Twój zapis solo zostanie zachowany.</p>':''}
      ${s.busy?'<p>Rezerwuję klub…</p>':options.slice(0,5).map(pick).join('')}
      ${!s.busy&&options.length>5?`<details><summary>Pozostałe kluby</summary>${options.slice(5).map(pick).join('')}</details>`:''}`}
      </div>${roster()}</section>`;
  }
  function roster(){
    const r=session?.room, mine=me()?.m.league, players=[...candidates()];
    const active=r?R.active(r):[],ready=active.filter(p=>p.ready).length;
    const tables=new Map(),fixture=mine&&ManagerLeague.fixture(mine);
    return `<div class="mgPanel mgCoaches"><div class=mgTitle>${ic('user',17)}<b>Znajomi z pokoju ${esc(G.wcode)}</b>
      ${active.length?`<small>Gotowi ${ready}/${active.length}</small>`:''}</div>
      ${active.length?`<div class=mgMeter><i style="width:${100*ready/active.length}%"></i></div>`:''}
      ${players.map(([id,name])=>{
        const p=r&&R.person(r,id), c=p?.m.league, club=c?.clubs[c.cid],self=id===MP.uid;
        const state=p?(p.ready?'Gotowy':p.m.report?'Koniec sezonu':!active.includes(p)?'Czeka na kolejkę':'Ustawia skład'):self?'Wybierasz klub':MP.wl.some(x=>x.uid===id)?'Gra jako piłkarz':'Jeszcze nie dołączył';
        if(!c)return `<div class=mgItem>${ic('user',22)}<div><b>${esc(name)}</b></div><small>${state}</small></div>`;
        const key=c.lg+'|'+c.round;
        if(!tables.has(key))tables.set(key,ManagerLeague.table(c));
        const table=tables.get(key), place=table.findIndex(t=>t.id===c.cid)+1;
        const games=c.results.slice(-5),recent=mine?.results.filter(x=>x.opp===c.cid)||[];
        return `<div class="mgPeer ${self?'self':''}">
          <div class=mgItem>${careerCrest(club.name,36)}<div><b>${esc(name)}${self?' · Ty':''}</b><small>${esc(club.name)}</small></div>
          <small class=${p.ready?'mgWin':'mgStatus'}>${state}</small></div>
          <div class=mgPeerStats><small>${esc(LGBY[c.lg].n)}${games.length?' · '+place+'. miejsce · '+table[place-1].pts+' pkt':''}</small>
          <div aria-label="Ostatnie wyniki">${games.map(g=>`<span title="${g.gf} – ${g.ga}" class=${g.gf===g.ga?'draw':g.gf>g.ga?'win':'loss'}>${g.gf===g.ga?'R':g.gf>g.ga?'W':'P'}</span>`).join('')}</div></div>
          ${fixture?.opp===c.cid?'<small class=mgWin>Twój najbliższy rywal</small>':''}
          ${recent.length?`<small>Wasze mecze · ${recent.map(g=>(g.home?'Dom ':'Wyjazd ')+g.gf+'–'+g.ga).join(' · ')}</small>`:''}</div>`;
      }).join('')}</div>`;
  }
  const error=()=>`<p class=mgLoss>${esc(session?.error)}</p>${btn('retryRoom','','Połącz ponownie','mgLink')}`;
  const blocked=()=>!session||!!session.error||session.busy||!me()||me().ready||!R.active(session.room).includes(me());
  function controls(m,choices){
    const s=session, r=s?.room,p=me();
    if(s?.error)return error();
    if(!p||s.busy)return '<p>Synchronizacja z pokojem…</p>';
    if(r.players.length<2)return '<p>Gdy dołączy drugi menadżer, będziecie mogli rozpocząć sezon.</p>';
    const inactive=!R.active(r).includes(p);
    if(inactive||p.ready){
      const seconds=Math.ceil((r.waiting+R.timeout-Date.now())/1000);
      return `<p class=mgWin>${inactive?'Czekasz na pozostałe mecze.':'Gotowe · czekasz na pozostałych'}</p>${seconds>0?`<p>Za ${seconds} s możesz przekazać ich drużyny asystentom na tę kolejkę.</p>`:btn('skipRoom','','Zagraj z asystentami','mgLink')}`;
    }
    if(m.report?.fired)return choices(R.jobs(r,MP.uid));
    return btn('readyRoom','',m.report?'Gotowy na kolejny sezon':'Gotowy do meczu '+ic('check',18));
  }
  async function send(k,v){
    const s=session;
    if(!s||s.busy||!current(s))return;
    const g=G,code=g.wcode,uid=MP.uid,draft=g.manager,turn=draft?.syncTurn, first=!s.room;
    const selected=first?g.clubs[+v]?.name:s.room.clubs[+v]?.name;
    s.busy=true;render();
    try{
      const latest=await R.update(MP.db,code,r=>{
        if(!current(s))return null;
        if(k==='joinClub'){
          r??=R.make(g,+v);
          const cid=r.clubs.find(c=>c.name===selected)?.id;
          if(!R.join(r,g,uid,cid))return null;
        }else if(!r||!R.submit(r,uid,turn,draft,v===''?null:+v,Date.now(),k==='skipRoom'))return null;
        r.rev=(r.rev||0)+1;
        return r;
      });
      if(!current(s))return;
      s.busy=false;
      apply(s,latest);
      if(!me())lobbyNotice('Ten klub jest już zajęty. Wybierz inny z listy.');
      else if(k==='readyRoom'&&latest&&R.stage(latest)===turn&&!me().ready)lobbyNotice('Oferta już zajęta. Wybierz inny klub.');
    }catch{
      if(!current(s))return;
      s.busy=false;s.error='Nie udało się potwierdzić ruchu. Połącz się ponownie.';render();
    }
  }
  const coach=cid=>session?.room?.players.find(p=>p.m.league.cid===cid)?.m.coach;
  return {open,connect,stop,lobby,roster,controls,blocked,send,coach};
})();
