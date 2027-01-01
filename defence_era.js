// ===== WIELKIE CHWILE OBROŃCÓW I BRAMKARZY =====
// The engine has marked the match (m.era) and settles what it gives. This file shows it and asks for the decision.
const ERA={on:false};
// [what happens, best answer, worst answer]: the words tell an attentive player what to do.
const ERA_CLUES={
 solo:[
  ['Napastnik wypuścił sobie piłkę za daleko. Patrzy tylko pod nogi.',0,1],['Podnosi głowę i zwalnia. Czeka, aż ruszysz się pierwszy.',1,0],['Zakłada zwód i chce Cię minąć tuż przy nodze.',2,1],
  ['Goni go obrońca. Strzeli od razu, z ostrego kąta.',0,2],['Spogląda na Twoje ręce i nabiera piłkę na czubek buta. Wygląda na podcinkę.',1,0],['Potknął się o własne sznurowadło, a piłka toczy się metr przed Tobą.',2,1],
  ['Biegnie sam od połowy i jest coraz bliżej. Bramka za Tobą robi się ogromna.',0,1],['Kładzie Cię wzrokiem raz w lewo, raz w prawo. Nie śpieszy się.',1,2]
 ],
 duel:[
  ['Napastnik wypuścił piłkę metr za daleko.',0,2],['Podnosi nogę nad piłką i czeka, aż się położysz.',2,0],['Biegnie obok Ciebie, ramię w ramię, prosto na bramkę.',1,2],
  ['Ustawił się tyłem do bramki i osłania piłkę.',2,0],['Piłka odskoczyła mu na mokrej trawie.',0,2],['Jest szybszy, ale o głowę niższy i o dziesięć kilo lżejszy.',1,0],
  ['Ma obok wolnego kolegę i zerka w jego stronę.',2,0],['Przyjął piłkę na udo i stracił równowagę.',1,2]
 ]
};
const ERA_MOVES={
 solo:[['Wychodzę','Skracam kąt'],['Czekam','Zostaję na linii'],['Pod nogi','Rzucam się po piłkę']],
 duel:[['Wślizg','Wszystko albo nic'],['Bark w bark','Kto silniejszy'],['Zastawiam','Nie dam się nabrać']],
 pen:[['W lewo','↖'],['Środek','↑'],['W prawo','↗']]
};
const ERA_TEXT={
 line:{t:'Wybij z linii!',ask:'Piłka toczy się do pustej bramki.',note:'Dotknij, gdy piłka będzie na zielonym polu.',ok:['Z samej linii!','Piłka była już prawie w bramce. Cały zespół biegnie Cię uściskać.'],top:['Wybicie idealne!','Piłka ląduje w trzecim rzędzie, a trybuny wstają jak po golu.'],bad:['Gol…','O ułamek sekundy za późno. Piłka przekroczyła linię.']},
 duel:{t:'Jeden na jednego',ask:'',note:'Jak go zatrzymasz?',ok:['Nie przeszedł!','Czysto, mocno i bez faulu. Napastnik rozkłada ręce.'],bad:['Minął Cię i strzelił','Bramkarz nie miał szans. Patrzy teraz na Ciebie bardzo długo.']},
 solo:{t:'Sam na sam!',ask:'',note:'Co robisz?',ok:['Co za obrona!','Napastnik łapie się za głowę, a Ty już wznawiasz grę.'],bad:['Gol…','Zły wybór. Piłka minęła Cię i wpadła do siatki.']}
};
const eraSeed=m=>[G.wcode||'',G.p.name,G.S.year,m.label,m.opp,'chwila'].join('|');
const eraWaits=m=>!!m?.era&&!m.era.done&&eraFits(G,m);
// What the goal has changed.
const eraCost=(m,x)=>!x||x.now===x.was?'':m.pen?' O pucharze zdecydują karne.':x.now<0?' Z remisu zrobiła się porażka.':' Zwycięstwo uciekło w ostatniej chwili.';
const eraClue=m=>{const list=ERA_CLUES[m.era.k];return list[Math.floor(seeded(eraSeed(m)+'|sytuacja')()*list.length)];};
function eraChance(m,pick){
 const [,best,bad]=eraClue(m);return clamp((pick===best?.88:pick===bad?.16:.5)+(G.p.ovr-75)*.003,.08,.94);
}
// The green field grows with the player's rating.
const eraZone=m=>{const r=seeded(eraSeed(m)+'|pole'),w=clamp(.15+(G.p.ovr-50)*.0028,.14,.27);return [.16+r()*(.68-w),w];};
function eraPeople(m){
 const club=m.comp==='N'?'Polska':m.me,who=person(G.p.name,{you:true,club}),foe=person(eraFoe(m),{you:false,pos:'ATT',club:m.opp});
 return {who,foe,colors:clubColors(club)};
}
function eraFoe(m){
 const scorers=Object.keys(m.og||{});if(scorers.length)return scorers[0];
 try{const c=G.clubs.find(x=>x.name===m.opp),man=c&&squad(G,c).find(x=>x.pos==='ATT'&&!x.ghost);if(man)return man.name;}catch(e){}
 return m.opp+' napastnik';
}
const eraHome=m=>m.home!==false&&m.hn!==m.opp,eraScore=m=>eraHome(m)?[m.gf,m.ga]:[m.ga,m.gf];
// One full-screen layer: the score, the scene and the decision below. Returns how to drive it.
function eraOpen(m,title,minute,kind){
 document.getElementById('era')?.remove();
 const el=document.createElement('section'),[a,b]=eraScore(m),[x,y]=eraHome(m)?[m.me,m.opp]:[m.opp,m.me];
 el.id='era';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',title);
 el.innerHTML=`<div class=eraStage><header class=eraScore><b>${minute}</b><span>${careerCrest(x,26)}<strong>${a} : ${b}</strong>${careerCrest(y,26)}</span><small>${esc((m.label||'').split(' — ').at(-1).replace(' 🔥 DERBY',''))}</small></header><canvas aria-hidden=true></canvas><h2>${title}</h2><div class=eraAsk aria-live=polite></div></div>`;
 document.body.appendChild(el);ERA.on=true;
 let scene=null;
 const open=()=>{scene?.stop?.();scene=typeof DEF_ART!=='undefined'?DEF_ART.moment(el.querySelector('canvas'),kind,eraPeople(m)):null;};open();
 return {el,ask:el.querySelector('.eraAsk'),score(){const box=el.querySelector('.eraScore strong');box.textContent=eraScore(m).join(' : ');box.className='changed';},again(){const old=el.querySelector('canvas'),cv=old.cloneNode();old.replaceWith(cv);open();},show:r=>scene?.show?scene.show(r):new Promise(done=>setTimeout(done,500)),close(){scene?.stop?.();el.remove();ERA.on=false;}};
}
// Waits for one of the buttons, a key or the end of the time.
function eraChoice(ask,html,ms,auto){
 ask.innerHTML=html;ask.querySelector('button')?.focus({preventScroll:true});
 return new Promise(done=>{
  const end=v=>{clearTimeout(timer);ask.onclick=null;done(v);},timer=ms?setTimeout(()=>end(auto),ms):0;
  ask.onclick=e=>{const b=e.target.closest('[data-pick]');if(b)end(+b.dataset.pick);};
 });
}
const eraButtons=k=>`<div class=eraPicks data-k=${k}>${ERA_MOVES[k].map(([t,n],i)=>`<button data-pick=${i}><b>${t}</b><small>${n}</small></button>`).join('')}</div>`;
const eraDone=([t,text],chips,button='Gram dalej')=>`<strong class=eraWord>${t}</strong><p>${text}</p>${chips.length?`<div class=eraChips>${chips.map(c=>`<span>${c}</span>`).join('')}</div>`:''}<button class=btn data-pick=0>${button}</button>`;
// The ball runs along the bar there and back. The tap is compared with the green field.
function eraTiming(ask,m){
 const [from,w]=eraZone(m),T=ERA_TEXT.line,period=1500,limit=9000;
 ask.innerHTML=`<strong>${T.ask}</strong><p>${T.note}</p><div class=eraBar><i style="left:${from*100}%;width:${w*100}%"></i><u style="left:${(from+w*.36)*100}%;width:${w*28}%"></u><b></b></div><button class=btn data-pick=0>Wybij!</button>`;
 const ball=ask.querySelector('.eraBar b'),start=performance.now(),spot=now=>{const k=((now-start)%(period*2))/period;return k<1?k:2-k;};
 return new Promise(done=>{
  let over=false;const end=v=>{if(over)return;over=true;ask.onpointerdown=ask.onclick=null;done(v);};
  const hit=()=>{const v=spot(performance.now());ball.style.left=v*100+'%';end(v>=from&&v<=from+w?{ok:true,perfect:Math.abs(v-from-w/2)<=w*.15}:{ok:false});};
  const frame=now=>{if(over)return;if(!ball.isConnected)return end({ok:false});if(now-start>limit)return end({ok:false});ball.style.left=spot(now)*100+'%';requestAnimationFrame(frame);};
  requestAnimationFrame(frame);
  // The finger touching the glass is the kick, not the finger leaving it.
  ask.onpointerdown=e=>{if(e.target.closest('button,.eraBar')){e.preventDefault();hit();}};
  ask.onclick=e=>{if(!e.detail&&e.target.closest('button'))hit();};
 });
}
async function eraPlay(m){
 const k=m.era.k,T=ERA_TEXT[k];
 // Reloading the page does not give a second try.
 m.era.done=-1;m.era.open=1;save();
 const view=eraOpen(m,T.t,'89′',k);
 try{
  let res;
  if(k==='line'){res=await eraTiming(view.ask,m);}
  else{
   const pick=await eraChoice(view.ask,`<strong>${eraClue(m)[0]}</strong><p>${T.note}</p>${eraButtons(k)}`);
   res={pick,ok:seeded(eraSeed(m)+'|wynik|'+pick)()<eraChance(m,pick)};
  }
  view.ask.innerHTML='<strong class=eraHold>…</strong>';
  await view.show(res);
  settleEra(G,m,res.ok,res.perfect);save();const goal=m.era.goal;
  if(goal)view.score();
  const chips=res.ok?['Ocena +'+(res.perfect?'0,9':'0,6'),...(m.era.fans>0?['Kibice +'+m.era.fans.toLocaleString('pl-PL')]:[])]:goal?['Gol na '+eraScore(m).join(':'),'Ocena −'+goal.loss.toFixed(1).replace('.',',')]:[];
  view.el.dataset.end=res.ok?'good':'bad';
  await eraChoice(view.ask,eraDone(res.ok?res.perfect&&T.top||T.ok:[T.bad[0],T.bad[1]+eraCost(m,goal)],chips));
 }finally{view.close();}
}
// An ordinary match stops for a moment. Returns true while the season has to wait.
function eraStop(i){
 if(ERA.on)return true;
 const m=G.S.m[i];if(!eraWaits(m)||bigKind(m)||typeof document==='undefined'||!document.body)return false;
 G.S.cursor=i;eraPlay(m).catch(()=>{}).then(()=>render());return true;
}
// The goal joins the match that is being shown.
function eraGoal(L,m){
 const side=L.meHome?'a':'h';if(side==='h')L.hs++;else L.as++;
 L.ev.push({min:89,side,who:eraFoe(m),as:''});L.ev.sort((a,b)=>a.min-b.min);
}
// A match shown live stops its clock in the 88th minute.
function eraLive(L,skip){
 if(!eraWaits(L.match)||!document.body)return false;
 clearInterval(L.tm);if(ERA.on)return true;
 L.intro=0;while(L.shown<L.ev.length&&L.ev[L.shown].min<=88)liveShow(L,L.ev[L.shown]);L.flash=0;L.review=null;L.ev.forEach(e=>{if(e.review&&e.min<=88&&!e.checked)settleReview(L,e);});
 L.min=88;liveRender();
 const m=L.match;eraPlay(m).catch(()=>{}).then(()=>{if(LIVE.match!==m||!L.on||L.done)return;if(m.era.goal&&!m.era.shown){m.era.shown=1;eraGoal(L,m);}if(skip)liveEnd();else{liveRender();liveClock();}});
 return true;
}
// ----- Karny w finale z drugiej strony -----
const guards=m=>!!m&&G.p.pos==='GK'&&myKick(m)&&!m.shootout&&typeof DEF_ART!=='undefined';
async function guardFinal(L){
 const m=L.match,key=shootoutKey(m),until=L.kickUntil||0,kicks=[];
 if(L.busy||ERA.on)return;
 L.busy=true;clearInterval(L.kickTimer);
 // The keeper has just stopped the last attack of the final: that save decides, nobody asks for a second one.
 const stop=L.moment?.save;
 if(stop&&stop.team===m.me&&stop.name===(G.S.myClubName||G.p.name)){
  try{const f=L.moment.flight,r=await settleKick(m,null,null,{won:true,kicks:[[f?.keeper??1,f?.side??1]]});L.pens=r.winner===L.home?[5,4]:[4,5];L.shooting=false;L.busy=false;save();liveEnd();}
  catch(e){L.busy=false;L.error=true;L.guardOff=true;liveRender();}
  return;
 }
 const view=eraOpen(m,'Karny w finale','Karne','pen');let won=false;
 try{
  for(let n=0;n<GUARD_KICKS&&!won;n++){
   if(n)view.again();
   const left=until?until-Date.now()-4000-2500*(GUARD_KICKS-n):0,auto=Math.floor(seeded(key+'|odruch|'+n)()*3);
   const pick=until&&left<500?auto:await eraChoice(view.ask,`<div class=eraKicks>${Array.from({length:GUARD_KICKS},(_,i)=>`<i class="${i<n?'in':i===n?'now':''}"></i>`).join('')}</div><strong>W którą stronę się rzucasz?</strong><p>${n?n===GUARD_KICKS-1?'Ostatnia szansa. Obroń, a puchar jest Wasz.':'Gol. Masz jeszcze dwie próby.':'Trzy strzały rywali. Jedna obrona daje Wam puchar.'}</p>${eraButtons('pen')}`,left||0,auto);
   const side=guardSide(key,n);won=pick===side;kicks.push([pick,side]);
   view.ask.innerHTML='<strong class=eraHold>…</strong>';
   await view.show({pick,side,ok:won});
  }
  const result=await settleKick(m,null,null,{won,kicks});won=result.winner===m.me;
  view.el.dataset.end=won?'good':'bad';save();
  await eraChoice(view.ask,eraDone(won?['Obronione!','Koledzy biegną do Ciebie przez całe boisko. Puchar jest Wasz!']:['Wszystkie trzy w siatce','Ani razu nie udało się zgadnąć rogu. Puchar jadą odebrać rywale.'],won?['Ocena +0,6']:[],'Dalej'),until?9000:0,0);
  L.pens=result.winner===L.home?[5,4]:[4,5];L.shooting=false;L.busy=false;save();view.close();liveEnd();
 }catch(e){view.close();L.busy=false;L.error=true;L.guardOff=true;liveRender();}
}
// ----- Mur: cegła za każdy mecz na zero -----
function wallNow(played){
 const start=G.wall?.run||0;return played?wallRun(start,played).run:start;
}
function wallCard(played){
 if(!G?.p||!backLine(G.p))return '';
 const n=wallNow(played),next=WALL_STEPS.find(([need])=>need>n),goal=next?next[0]:n+1,shown=Math.min(goal,10),from=goal-shown,top=Math.max(G.wall?.top||0,n);
 return `<section class="pane wallCard ${n?'':'empty'}"><header><strong>Mur</strong><span>${n?`${n} ${matchWord(n)} bez straty gola`:'Zagraj na zero i połóż pierwszą cegłę'}</span></header>
 <div class=bricks role=img aria-label="Mur: ${n} z ${goal}">${Array.from({length:shown},(_,i)=>`<i class="${from+i<n?'laid':''}${from+i===goal-1?' prize':''}"></i>`).join('')}</div>
 <p>${next?`Za ${goal}: +${next[1]} pkt rozwoju${goal===5?' i karta „Mur”':''}`:'Najwyższy mur, jaki można zbudować'}${top>=3?` · rekord: ${top}`:''}</p></section>`;
}
// What the season gave, in its summary.
function wallResult(w){
 return w?`<section class="pane wallCard done"><header><strong>Mur</strong><span>${w.n} ${matchWord(w.n)} bez straty gola${w.top?' · Twój rekord':''}</span></header><div class=bricks aria-hidden=true>${Array.from({length:Math.min(10,w.n)},()=>'<i class=laid></i>').join('')}</div><p>+${w.pts} pkt rozwoju${w.fans>0?' · kibice +'+w.fans.toLocaleString('pl-PL'):''}</p></section>`:'';
}
function wallPage(w){
 if(w?.n>=4)celebrate('Mur!',`${w.n} ${matchWord(w.n)} z rzędu bez straty gola${w.top?'. To Twój rekord':''}.<br>+${w.pts} pkt rozwoju${w.fans>0?' · kibice +'+w.fans.toLocaleString('pl-PL'):''}`,'🧱',true,{page:{kind:'mur',value:String(w.n)}});
}
