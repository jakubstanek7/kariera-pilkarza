// Manager screens share the retired player's save slot, never the active player flow.
const ManagerView = (() => {
  const M=Manager, L=ManagerLeague;
  const tabs=[['match','ball','Mecz'],['squad','sliders','Skład'],['market','compare','Transfery'],['league','cup','Liga']];
  const cmd=(key,v='')=>`data-a=manager data-k=${key} data-v="${v}"`;
  const action=(key,v,text,cls='')=>`<button class="${cls}" ${cmd(key,v)}>${text}</button>`;
  const label={GK:'BR',DEF:'OBR',MID:'POM',ATT:'NAP'};
  const leagueName=lg=>esc(LGBY[lg].n);
  const badge=(c,size)=>careerCrest(c.name,size);
  const title=(k,text,extra='')=>`<div class=mgTitle>${ic(k,18)}<b>${text}</b>${extra}</div>`;
  const metrics=pairs=>`<div class=mgStats>${pairs.map(([value,name])=>`<div><strong>${value}</strong><small>${name}</small></div>`).join('')}</div>`;
  const styleSelector=m=>`<div class=mgOptions>${Object.entries(M.styles).map(([v,[text]])=>action('style',v,text,v===m.style?'active':'')).join('')}</div>`;
  function invite(){
    const m=G.manager, ids=M.clubs(G);
    if(!ids.length) return '';
    const c=m?m.league.clubs[m.league.cid]:G.clubs[ids[0]];
    const prompt=m?.online?'Kontynuuj ze znajomymi':m?'Kontynuuj jako menadżer':'Prowadź swój klub jako menadżer';
    return `<div class=mgInvite><div>${badge(c,42)}<div><small>${m?'Sezon '+sy(m.league.year):G.own?.cid===c.id?'Twój klub':'Ostatni klub piłkarza'}</small><strong>${esc(c.name)}</strong></div></div>
      ${G.wcode&&!m?.online?action('online','','Kontynuuj ze znajomymi · '+esc(G.wcode),'mgMain'):''}
      ${action(m?'resume':'start',ids[0],G.wcode&&!m?.online?(m?'Kontynuuj solo':'Prowadź klub solo'):prompt+ic('arrow',18),G.wcode&&!m?.online?'mgAlt':'mgMain')}
      ${m?.online?action('solo','',G.soloManager?'Wróć do zapisu solo':'Zacznij osobno solo','mgAlt'):''}
      ${!m&&ids.length>1?action('start',ids[1],'Obejmij ostatni klub · '+esc(G.clubs[ids[1]].name),'mgAlt'):''}</div>`;
  }
  function lead(g){
    const l=g.manager.league, c=l.clubs[l.cid];
    return `<div class=leadPlayer><div><h2>${esc(c.name)}</h2><b>${esc(g.p.name)}</b><small>Menadżer · sezon ${sy(l.year)}</small></div>${badge(c,58)}</div>`;
  }
  const nav=()=>UI.mgLobby?'':`<nav class=mgNav>${tabs.map(([k,icon,name])=>action('tab',k,ic(icon)+name,UI.mgPage===k?'on':'')).join('')}</nav>`;
  function screen(){
    if(UI.mgLobby)return CoachOnline.lobby();
    const m=G.manager,l=m.league,c=l.clubs[l.cid];
    return `<section class=mg>
      <header class=mgBar><button data-a=home>‹ Menu</button><span>${m.online?'Online · '+esc(G.wcode):'Menadżer'}</span>${action('back','','Kariera piłkarza')}</header>
      <div class=mgClub>${badge(c,46)}<div><h1>${esc(c.name)}</h1><small>${leagueName(l.lg)} · ${sy(l.year)}</small></div>
      <div class=mgPower><strong>${Math.round(M.power(m))}</strong>OVR</div></div>
      ${m.online&&UI.mgPage!=='match'&&CoachOnline.blocked()?'<p class=mgLocked>Skład jest zablokowany do kolejnej tury.</p>':''}
      ${({match,squad:lineup,market,league})[UI.mgPage](m)}
      ${m.online&&['match','league'].includes(UI.mgPage)?CoachOnline.roster():''}</section>`;
  }
  // ----- European cups -----
  const CUP_MARK={cl:'⭐',el:'🔶',ecl:'🔷'};
  const cupName=k=>CUP_MARK[k]+' '+L.CUPS[k], stageName=s=>L.STAGES[s][0];
  const cupResult=e=>e.won?'wygrana! 🏆':stageName(e.stage);
  // Where the club is in Europe now, in one sentence.
  function cupNews(l){
    const e=L.myCup(l);
    if(!e)return '';
    if(e.won)return `<b class=mgWin>${cupName(e.cup)} · wygrywacie puchar! 🏆</b>`;
    if(e.out)return `<b>${cupName(e.cup)}</b><small>Koniec gry · ${stageName(e.stage)}</small>`;
    const s=e.next?.stage??(e.stage??0)+1,when=`po ${L.stageRound(l,s)}. kolejce`;
    return `<b>${cupName(e.cup)}</b><small>${stageName(s)} ${when}${e.next?' · '+esc(l.clubs[e.next.opp].name)+(s===4?'':e.next.home?' · dom':' · wyjazd'):''}</small>`;
  }
  function cupGame(l,g){
    const side=id=>`<span class="${id===l.cid?'mine':''} ${g.win===id?'on':''}">${esc(l.clubs[id].name)}</span>`;
    const pens=g.win!=null&&g.gh===g.ga?`<small>karne: ${esc(l.clubs[g.win].name)}</small>`:'';
    return `<li>${side(g.h)}<b>${g.win==null?'–':g.gh+' – '+g.ga}</b>${side(g.a)}${pens}</li>`;
  }
  function europe(l){
    const mine=L.myCup(l),news=cupNews(l),seats=EURO_SEATS[l.lg];
    const places=seats?.reduce((a,n,i)=>{const from=a.at+1;a.at+=n;if(n)a.out.push(Object.values(L.CUPS)[i]+': '+(n>1?from+'–'+a.at:from)+'. miejsce');return a;},{at:0,out:[]}).out.join(' · ');
    return `<div class="mgPanel mgEuro">${title('cup','Europejskie puchary','<small>'+sy(l.year)+'</small>')}
      ${news?`<div class=mgCupNews>${news}</div>`:'<p>W tym sezonie Twój klub nie gra w pucharach.</p>'}
      ${Object.keys(L.CUPS).map(k=>{
        const c=L.cup(l,k),now=c.rounds.at(-1);
        const state=c.winner!=null?'🏆 '+esc(l.clubs[c.winner].name):now?stageName(now.stage)+' po '+L.stageRound(l,now.stage)+'. kolejce':'';
        return `<details ${mine?.cup===k?'open':''}><summary><b>${cupName(k)}</b><small>${state}</small></summary>
          ${c.rounds.slice().reverse().map(r=>`<h4>${stageName(r.stage)}</h4><ul>${r.games.map(g=>cupGame(l,g)).join('')}</ul>`).join('')}</details>`;
      }).join('')}
      <p>${places?'Przepustki na kolejny sezon · '+places+'. ':''}Zwycięzca Ligi Mistrzów zawsze broni tytułu.</p></div>`;
  }
  function result(l,game,latest=false){
    const {gf,ga,opp,home,scorers,cup,stage,pen}=game;
    const won=pen??gf>ga,lost=pen===false||gf<ga;
    return `<div class=mgResult><b class=${won?'mgWin':lost?'mgLoss':'mgDraw'}>${gf} – ${ga}</b>
      <div>${latest||cup?`<small>${cup?cupName(cup)+' · '+stageName(stage)+(pen==null?'':' · karne '+(pen?'wygrane':'przegrane')):(won?'Wygrana':lost?'Porażka':'Remis')+' · Ostatni mecz'}</small>`:''}${esc(l.clubs[opp].name)} · ${cup&&stage===4?'Boisko neutralne':home?'Dom':'Wyjazd'}${scorers?.length?`<small>${scorers.map(esc).join(', ')}</small>`:''}</div></div>`;
  }
  function board(m,rows){
    const b=M.review(m,rows);
    const warning=m.league.round>0&&b.trust<45;
    return `<div class="mgPanel mgBoard">
      ${title('goal','Zaufanie zarządu','<b class="'+(warning?'mgLoss':'mgWin')+'">'+b.trust+'%</b>')}
      <div class=mgMeter><i style="width:${b.trust}%;background:${warning?'#ff998b':'var(--mint)'}"></i></div>
      <p>${m.promise?'Obietnica':'Cel'} · miejsce ${m.goal}. lub wyższe${m.strikes?' · sezon na kredyt zaufania':''}</p>
      ${warning?'<p class=mgLoss>Posada zagrożona. Odrobienie straty do celu uratuje Cię przed zwolnieniem.</p>':''}
      <p>Liczą się miejsce w lidze i pięć ostatnich meczów. Zostaw ${fmtE(b.reserve)} w kasie, żeby zachować zaufanie. Zarząd oceni Cię po sezonie.</p>
      ${!m.league.round&&!m.promise&&m.goal>1?`<p>Obiecaj miejsce w top ${Math.max(1,m.goal-2)}, żeby dostać dodatkowe 25% budżetu bazowego. Złamana obietnica zwiększa ryzyko zwolnienia.</p>
        ${action('pledge','','Obiecuję top '+Math.max(1,m.goal-2),'mgOnline')}`:''}</div>`;
  }
  const offerList=offers=>`<p>Wybierz nowego pracodawcę na kolejny sezon.</p>
    ${offers.map(c=>action(G.manager.online?'readyRoom':'job',c.id, badge(c,30)+'<span>'+esc(c.name)+'<small>'+leagueName(c.lg)+' · '+Math.round(c.s0)+' OVR</small></span>'+ic('next',16),'mgPick')).join('')}`;
  function match(m){
    const l=m.league,f=L.fixture(l);
    const previous=m.last.slice(0,-1).reverse();
    const recent=m.last.length?`<div class="mgPanel mgLatest">${result(l,m.last.at(-1),true)}
      ${previous.length?`<details><summary>Pozostałe wyniki (${previous.length})</summary>${previous.map(g=>result(l,g)).join('')}</details>`:''}</div>`:'';
    if(m.report){
      const h=m.report, to=h.to;
      const news=to!==l.lg||h.playoff?divisionResult(l.lg,LGBY[to].t>LGBY[l.lg].t,to!==l.lg&&LGBY[to].t<LGBY[l.lg].t,h.playoff)+' · '+leagueName(to):'';
      return `<div class="mgPanel mgFinish"><small>Koniec sezonu ${sy(l.year)}</small>
        <h2>${h.place===1?'Mistrzostwo!':h.place+'. miejsce'}</h2><b>${news}</b>
        ${metrics([[h.pts,'Punkty'],[h.w,'Wygrane'],[h.d,'Remisy'],[h.l,'Porażki']])}
        ${h.fired?`<h3 class=mgLoss>Zarząd zwalnia Cię z klubu</h3><p>Cel · top ${h.goal}. ${h.relegated?'Drużyna spadła z ligi.':m.promise?'Nie dotrzymałeś obietnicy.':'Wynik poniżej oczekiwań.'} Zaufanie · ${h.trust}%.</p>`:
          `<p>${h.place<=h.goal?'Cel zrealizowany. Zarząd zwiększa nowy budżet o 35%.':'Cel · top '+h.goal+'. Zarząd daje Ci kolejną szansę. W przyszłym sezonie zaczynasz z niższym zaufaniem.'}</p>`}
        ${h.eu?`<p class="${h.eu.won?'mgWin':''}"><b>${cupName(h.eu.cup)}</b> · ${cupResult(h.eu)}</p>`:''}
        ${h.scorer?`<p>Najlepszy strzelec · ${esc(h.scorer)} (${h.goals})</p>`:''}
        ${m.online?CoachOnline.controls(m,offerList):h.fired?offerList(M.offers(m)):action('next','','Rozpocznij sezon '+sy(l.year+1)+ic('arrow',18),'mgMain')}
        ${h.fired?'':'<p>Na nowy sezon zostawiasz najlepszych na każdej pozycji. Zawodnicy odchodzą w wieku 37 lat. Juniorzy uzupełniają kadrę do 20 osób.</p>'}</div>${recent}`;
    }
    const rows=L.table(l),rank=rows.findIndex(t=>t.id===l.cid)+1;
    const opponent=l.clubs[f.opp], team=(c,mine)=>`<div>${badge(c,55)}<b>${esc(c.name)}</b><small>${mine?'Twój klub':m.online&&CoachOnline.coach(c.id)?esc(CoachOnline.coach(c.id)):Math.round(c.s0)+' OVR'}</small></div>`;
    const mine=team(l.clubs[l.cid],true), rival=team(opponent,false);
    const tired=m.xi.filter(i=>m.team[i].fit<70).length;
    const rounds=Math.min(5,(l.round<M.winter(m)?M.winter(m):l.total)-l.round);
    return `${recent}<div class="mgPanel mgGame">
      <div class=mgKicker>Kolejka ${l.round+1} / ${l.total} &nbsp;·&nbsp; ${f.home?'U siebie':'Na wyjeździe'}</div>
      <div class=mgVersus>${f.home?mine:rival}<span>VS</span>${f.home?rival:mine}</div>
      ${metrics([[l.results.length?rank+'.':'–','Miejsce'],[rows[rank-1].pts,'Punkty'],['Top '+m.goal,'Cel zarządu']])}
      ${title('sliders','Taktyka',action('tab','squad',m.formation+' · Skład ›','mgLink'))}
      ${styleSelector(m)}
      ${m.online?`<div class=mgReady>${CoachOnline.controls(m,offerList)}</div>`:`<div class=mgPlay>${action('play',1,ic('play',18)+'Rozegraj mecz','mgMain')}${rounds>1?action('play',rounds,ic('skip',18)+' ×'+rounds,'mgFast'):''}</div>`}
      ${tired?`<div class=mgSwap><small>Kondycja poniżej 70% · ${tired} z 11</small>${action('auto','','Odśwież skład','mgLink')}</div>`:''}
      <p>${M.styles[m.style][1]}</p>
      ${!m.online&&rounds>1?'<p>×'+rounds+' · asystent rotuje składem od drugiego meczu.</p>':''}</div>
      ${cupNews(l)?`<button class="mgPanel mgCupNews" ${cmd('tab','league')}>${cupNews(l)}</button>`:''}
      ${M.windowOpen(m)?action('tab','market',ic('compare')+' '+(l.round<M.winter(m)?'Letnie':'Zimowe')+' okno · '+fmtE(m.budget)+ic('next',16),'mgWindow'):''}
      ${board(m,rows)}`;
  }
  function shirt(p,i){
    return action('pick',i,`<span>${p.ovr}</span><b>${esc(p.name.split(' ').at(-1))}</b>
      <i><i style="width:${p.fit}%;background:${p.fit<70?'#ff957d':'#bbff7a'}"></i></i>`, 'mgShirt'+(i===UI.mgOut?' chosen':''));
  }
  const info=p=>`<b>${esc(p.name)}</b><small>${label[p.pos]} · ${p.age} lat · ${p.ovr} OVR</small>`;
  function lineup(m){
    const out=m.team[UI.mgOut];
    const pitch=M.roles.slice().reverse().map(pos=>`<div>${m.xi.filter(i=>m.team[i].pos===pos).map(i=>shirt(m.team[i],i)).join('')}</div>`).join('');
    const bench=m.team.map((p,i)=>({p,i})).filter(({i,p})=>!m.xi.includes(i)&&(!out||out.pos===p.pos)).sort((a,b)=>M.ready(b.p)-M.ready(a.p));
    return `<div class=mgPanel>${title('sliders','Ustawienie',action('auto','','Najlepsza XI','mgLink'))}
      <div class=mgOptions>${M.formations.map(v=>action('formation',v,v,m.formation===v?'active':'')).join('')}</div>
      <p>Wybierz koszulkę, żeby zrobić zmianę. Pasek pokazuje kondycję.</p>
      <div class=mgPitch><i></i>${pitch}</div>
      ${out?`<div class=mgSwap><div>${info(out)}<small>Kondycja ${out.fit}% · Mecze ${out.apps} · Gole ${out.goals}</small></div>${action('pick',UI.mgOut,'Zamknij','mgLink')}</div>`:''}
      ${title('compare',out?'Wybierz zmiennika':'Ławka rezerwowych')}
      ${bench.map(({p,i})=>`<div class=mgItem><div>${info(p)}</div><span>${p.fit}%</span>${out?action('swap',i,'Wstaw','mgLink'):''}</div>`).join('')}
      </div>`;
  }
  function market(m){
    const l=m.league,open=M.windowOpen(m);
    return `<div class=mgPanel>${title('wallet','Budżet transferowy')}<h2>${fmtE(m.budget)}</h2>
      <p>Rezerwa oczekiwana przez zarząd · ${fmtE(M.review(m).reserve)}</p>
      <p>${open?'Wolni zawodnicy · okno otwarte do '+Math.min(l.total,(l.round<M.winter(m)?0:M.winter(m))+4)+'. kolejki. Silniejszy zawodnik od razu trafia do składu.':l.round<M.winter(m)?'Zimowe okno otworzy się po '+M.winter(m)+'. kolejce.':'Kolejne okno otworzy się latem.'}</p>
      ${m.signed.length?`<p class=mgWin>Transfery w tym sezonie · ${m.signed.map(esc).join(', ')}</p>`:''}</div>
      ${open?`<div class=mgPanel>${title('user','Raport skauta','<small>Premia za podpis</small>')}
      ${m.market.map((p,i)=>`<div class=mgItem><div>${info(p)}</div><button ${cmd('offer',i)} class=mgLink ${m.budget<p.price?'disabled':''}>${fmtE(p.price)} ›</button></div>
        ${UI.mgOffer===i?`<div class=mgPlay>${action('sign',i,'Podpisz kontrakt','mgMain')}${action('offer',i,'Anuluj','mgFast')}</div>`:''}`).join('')||'<p>Wszyscy zawodnicy podpisali kontrakty.</p>'}</div>`:''}`;
  }
  function league(m){
    const l=m.league,rows=L.table(l),zones=leagueZones(l.lg,rows,l.clubs),keys=new Set(Object.values(zones));
    const zone=i=>zones[rows[i].id]?'mg'+zones[rows[i].id]:'';
    return `<div class=mgPanel>${title('cup',leagueName(l.lg),'<small>'+sy(l.year)+'</small>')}
      <div class=mgTable><div><span>#</span><span>Klub</span><span>M</span><span>Gole</span><span>Pkt</span></div>
      ${rows.map((t,i)=>`<div class="${zone(i)} ${t.id===l.cid?'mine':''}"><span>${i+1}</span><b>${esc(l.clubs[t.id].name)}${m.online&&CoachOnline.coach(t.id)?'<small class=mgWin>'+esc(CoachOnline.coach(t.id))+'</small>':''}</b><span>${t.m}</span><span>${t.gf}–${t.ga}</span><b>${t.pts}</b></div>`).join('')}</div>
      <p>${keys.has('Up')?'<span class=mgWin>Awans ↑</span> ':''}${keys.has('Play')?'<span class=mgPlay>Baraże</span> ':''}${keys.has('Down')?'<span class=mgLoss>Spadek ↓</span>':''}</p></div>
      ${europe(l)}
      ${m.history.length?`<div class=mgPanel>${title('career','Historia menadżera')}${m.history.map(h=>`<div class=mgItem><div><b>${esc(h.club||l.clubs[l.cid].name)}</b><small>${leagueName(h.lg)} · ${sy(h.year)} · ${h.pts} pkt${h.fired?' · Zwolnienie':''}${h.eu?' · '+cupName(h.eu.cup)+': '+cupResult(h.eu):''}</small></div><b>${h.place}. miejsce</b></div>`).join('')}</div>`:''}
      ${l.results.length?`<div class=mgPanel>${title('clock','Wyniki','<small>Twój wynik</small>')}${l.results.slice().reverse().map(g=>result(l,g)).join('')}</div>`:''}`;
  }
  function page(k) {
    UI.mgPage=k;
    UI.mgOut=UI.mgOffer=null;
    UI.sy=0;
  }
  function resume(){
    UI.screen='manager';
    UI.tab='game';
    UI.sub=null;
    page('match');
    UI.mgLobby=false;
    if(G.manager?.online)CoachOnline.connect();
  }
  function act({k,v}){
    if(G?.phase!=='retired') return;
    const m=G.manager,i=+v;
    if(k==='online'||k==='retryRoom')return CoachOnline.open();
    if(['joinClub','readyRoom','skipRoom'].includes(k))return CoachOnline.send(k,v);
    if(k==='back'){
      if(m?.online||UI.mgLobby)CoachOnline.stop();
      UI.mgLobby=false;UI.screen='game';UI.tab='game';UI.sub=null;render();return;
    }
    if(k==='solo'&&m?.online){
      CoachOnline.stop();
      G.manager=G.soloManager||M.create(G,M.clubs(G)[0]);
      delete G.soloManager;save();resume();render();return;
    }
    if(m?.online&&!['resume','tab','pick','offer'].includes(k)&&(CoachOnline.blocked()||['play','next','job'].includes(k)))return;
    let dirty=false;
    if(k==='start'&&!m){
      G.manager=M.create(G,i);
      if(!G.manager) return;
      dirty=true;
      resume();
    }else if(!m) return;
    else switch(k){
      case 'resume':resume();break;
      case 'pledge':dirty=M.promise(m);break;
      case 'job':dirty=M.next(m,i);page('match');break;
      case 'tab':if(tabs.some(t=>t[0]===v)) page(v);break;
      case 'style':if(Object.hasOwn(M.styles,v)){m.style=v;dirty=true;}break;
      case 'formation':
        if(!M.formations.includes(v))return;
        m.formation=v;
        M.auto(m);UI.mgOut=null;dirty=true;break;
      case 'auto':M.auto(m);UI.mgOut=null;dirty=true;break;
      case 'pick':UI.mgOut=UI.mgOut===i?null:i;break;
      case 'swap':dirty=M.swap(m,UI.mgOut,i);UI.mgOut=null;break;
      case 'offer':UI.mgOffer=UI.mgOffer===i?null:i;break;
      case 'sign':if(UI.mgOffer===i) dirty=M.sign(m,i);page('market');break;
      case 'play':dirty=M.play(m,clamp(i,1,5));page('match');break;
      case 'next':dirty=M.next(m);page('match');break;
    }
    if(dirty) save();
    render();
    if(k==='pick'&&UI.mgOut!=null) app.querySelector('.mgSwap')?.scrollIntoView({block:'center'});
    if(k==='offer'&&UI.mgOffer!=null) app.querySelector('.mgPlay')?.scrollIntoView({block:'center'});
    if(k==='swap') window.scrollTo(0,0);
  }
  return {invite,lead,screen,nav,act,resume};
})();
