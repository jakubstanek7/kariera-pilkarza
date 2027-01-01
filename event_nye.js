// ===== SYLWESTER 2026/27: karty, zadania i okno eventu =====
// Every event card has one task. The card stays in the career in which the task was done,
// and the ticks are shared by all careers, like the stickers.
// The rarest card: about 2% in a career of twenty seasons, about 5% on the last day of the event.
const NYE_DROP=.1,nyeLastDay=()=>polishDay()===NYE_DAYS.at(-1),nyeRocket=()=>nyeLastDay()?1/390:1/1000;
const nyeAway=ms=>{let best=0,run=0;for(const m of ms){if(m.comp!=='L'||m.home)continue;run=m.gf>m.ga?run+1:0;best=Math.max(best,run);}return best;};
const nyeSparks=ms=>{let best=0,run=0;for(const m of ms){if(!(m.min>0))continue;run=(m.g||0)+(m.a||0)>0?run+1:0;best=Math.max(best,run);}return best;};
// `week`: a New Year card, it can also be won in the week after the event.
const NYE_TASKS=[
 {id:'nye',t:'Fajerwerki na boisku',d:'Zagraj w meczu wygranym co najmniej czterema golami.',ok:c=>c.ms.some(m=>m.min>0&&m.gf-m.ga>=4)},
 {id:'piccolo',t:'Piccolo dla całej szatni',d:'Zagraj w 22 wygranych meczach w jednym sezonie.',ok:c=>c.ms.filter(m=>m.min>0&&m.gf>m.ga).length>=22},
 {id:'dance',t:'Król parkietu',d:'Zagraj w sezonie 10 meczów na ocenę co najmniej 8,5. Bramkarz: 5 meczów.',ok:c=>c.ms.filter(m=>m.min>0&&m.r>=8.5).length>=(c.pos==='GK'?5:10)},
 {id:'sparkler',t:'Zimne ognie',d:'Miej gola lub asystę w 6 meczach z rzędu. Obrońca lub bramkarz: 4 mecze z rzędu bez straty gola.',ok:c=>wall(c)?cleanRun(c.ms)>=4:nyeSparks(c.ms)>=6},
 {id:'sleigh',t:'Kulig',d:'Wygraj z drużyną 4 wyjazdy ligowe z rzędu.',ok:c=>nyeAway(c.ms)>=4},
 {id:'sunrise',week:true,t:'Pierwszy trening roku',d:'Skończ sezon z oceną zawodnika wyższą o co najmniej 2 niż na początku.',ok:c=>c.sum.ovr1>=c.sum.ovr0+2},
 {id:'ice',week:true,t:'Zimna krew',d:'Wygraj w sezonie 4 mecze, w których Twoja drużyna przegrywała.',ok:c=>c.ms.filter(m=>m.min>0&&m.gf>m.ga&&worst(m)<0).length>=4}
];
// Ordinary prizes: each of these pays once in every career played during the event.
const NYE_EXTRA=[
 {id:'x1',i:'🥂',t:'Toast w szatni',d:'Wygraj z drużyną 5 meczów z rzędu.',ok:c=>winRun(c.ms.filter(m=>m.comp!=='N'))>=5,cash:.15},
 {id:'x2',i:'🧨',t:'Seria petard',d:'Miej gola lub asystę w 4 meczach z rzędu. Obrońca lub bramkarz: 3 mecze z rzędu bez straty gola.',ok:c=>wall(c)?cleanRun(c.ms)>=3:nyeSparks(c.ms)>=4,pts:3},
 {id:'x3',i:'🔔',t:'Gol przed północą',d:'Strzel gola w 85. minucie lub później. Obrońca lub bramkarz: wygraj w sezonie 3 mecze wynikiem 1:0.',ok:c=>wall(c)?c.ms.filter(m=>m.min>0&&m.gf===1&&m.ga===0).length>=3:c.ms.some(m=>(m.goalMinutes||[]).some(t=>t>=85)),fans:.06},
 {id:'x4',i:'🎭',t:'Derby w przebraniu',d:'Zagraj w wygranych derbach.',ok:c=>c.ms.some(m=>m.derby&&m.min>0&&m.gf>m.ga),fans:.08},
 {id:'x5',i:'🎇',t:'Pokaz na wyjeździe',d:'Zagraj w wyjazdowym meczu wygranym co najmniej trzema golami.',ok:c=>c.ms.some(m=>m.min>0&&!m.home&&m.comp!=='N'&&m.gf-m.ga>=3),pts:3},
 {id:'x6',i:'🥉',t:'Podium na Nowy Rok',d:'Skończ sezon ligowy w pierwszej trójce.',ok:c=>c.sum.pos<=3,cash:.15},
 {id:'x7',i:'🌟',t:'Mecz roku',d:'Zagraj mecz na ocenę co najmniej 9.',ok:c=>c.ms.some(m=>m.min>0&&m.r>=9),pts:4},
 {id:'x8',i:'🏆',t:'Puchar zamiast kieliszka',d:'Zdobądź w sezonie dowolne trofeum z drużyną.',ok:c=>c.sum.tro.length>0,cash:.25}
];
const nyePrize=t=>t.pts?'+'+t.pts+(t.pts<5?' punkty rozwoju':' punktów rozwoju'):t.fans?'+'+Math.round(t.fans*100)+'% fanów':'premia '+Math.round(t.cash*100)+'% rocznej pensji';
function nyePay(t,c){
 if(t.pts)G.pend.pts=(G.pend.pts||0)+t.pts;
 if(t.fans)fanChange(G.p,Math.max(500,(G.p.fans||0)*t.fans));
 if(t.cash)G.p.money+=Math.max(500,Math.round((c.sum.sal||0)*t.cash));
}
const NYE_TEXT={
 nye:'O północy zgasły jupitery i nikt tego nie zauważył.',piccolo:'Korek do dziś leży na dachu budynku klubowego.',dance:'Parkiet wytrzymał. Garnitur nie.',
 sparkler:'Na zdjęciu 2027, a w powietrzu tylko trochę dymu.',sleigh:'Ostatnie sanki prowadził bramkarz. Dlatego wszyscy są w zaspie.',
 sunrise:'Pierwszy stycznia, siódma rano. Na boisku tylko Ty i woźny.',ice:'Woda miała dwa stopnie. „Ciepło”, powiedział i nikt mu nie uwierzył.',
 king:'Komplet zadań w jeden event. Północ poczekała na znak.',rocket:'Miało być zdjęcie przy fajerwerkach. Fajerwerk miał inny plan.',
 nyecrown:'Trzy puchary, jedna korona i całe miasto na dachach. Taki Sylwester był tylko raz.'
};
const nyeOpen=()=>newYearWeek(),nyeTask=id=>NYE_TASKS.find(t=>t.id===id),nyeDone=(all=tGet())=>NYE_TASKS.filter(t=>all['nye:'+t.id]).length;
const nyeLive=()=>NYE_TASKS.filter(t=>nyeDay()||t.week),nyeExtra=()=>nyeDay()?NYE_EXTRA:[];
const nyeCount=(all=tGet())=>{const list=[...nyeLive(),...nyeExtra()];return [list.filter(t=>all['nye:'+t.id]).length,list.length];};
// After every season: finished tasks, a lucky card and the one in a billion.
function nyeSeason(c,all,silent=false){
 if(!nyeOpen()||!c.st.m)return false;
 const own=G.nye??=[],y=c.sum.y,had=nyeDone(all),won=[];let fresh=false;
 const add=k=>{if(!own.some(x=>x.k===k)){own.push({y,k});won.push(k);}};
 for(const t of nyeLive()){
  let met=false;try{met=!!t.ok(c);}catch{}
  if(!met)continue;if(!all['nye:'+t.id]){all['nye:'+t.id]=1;fresh=true;}
  add(t.id);
 }
 const paid=[];
 for(const t of nyeExtra()){
  if(G.nyeGot?.includes(t.id))continue;
  let met=false;try{met=!!t.ok(c);}catch{}
  if(!met)continue;if(!all['nye:'+t.id]){all['nye:'+t.id]=1;fresh=true;}
  (G.nyeGot??=[]).push(t.id);nyePay(t,c);paid.push(t);
 }
 if(paid.length){c.sum.nyePrize=paid.map(t=>t.t);if(!silent)UI.celeb.push({nyePaid:paid.map(t=>t.id)});}
 if(Math.random()<NYE_DROP){const left=nyeLive().filter(t=>!own.some(x=>x.k===t.id));if(left.length)add(left[Math.floor(Math.random()*left.length)].id);}
 if(fresh&&had<NYE_TASKS.length&&nyeDone(all)===NYE_TASKS.length&&!all['nye:king']){all['nye:king']=1;add('king');}
 if(nyeDay()&&Math.random()<nyeRocket())add('rocket');
 if(c.sum.triple&&nyeCrowns().includes(y))won.push('nyecrown');
 if(won.length){
  c.sum.nye=won.map(k=>CARD_KINDS[k][0]);
  if(!silent)G.nyeNew=[...(G.nyeNew||[]),...won];
  if(won.includes('rocket'))mpEmit('dostaje w tyłek fajerwerkiem i kartę „Jedna na miliard” 🚀');
  else if(won.includes('nyecrown'))mpEmit('zdobywa potrójną koronę w Sylwestra i kartę „Sylwestrowa korona” 👑🎆');
  else if(won.includes('king'))mpEmit('kończy wszystkie zadania i zostaje Królem Sylwestra 👑');
  else mpEmit('zdobywa kartę: '+c.sum.nye.slice(0,3).join(', ')+' 🎆');
 }
 return fresh;
}
function nyeCard({y,k}){
 const i=(G.hist||[]).findIndex(h=>h.y===y);if(i<0||!Object.hasOwn(LIMITED_POSE,k))return null;
 const c=seasonCard(i);return {...c,id:k+y,kind:k,nth:0,ed:'',hat:false,pose:cardPose(k),back:{...c.back,text:NYE_TEXT[k]}};
}
// Every triple crown won during the event has this card next to the ordinary one. The party hat of the season is the proof.
const nyeCrowns=()=>crownYears().filter(y=>G.hist.some(h=>h.y===y&&h.m&&h.hat>1));
const nyeCards=()=>G?[...(G.nye||[]),...nyeCrowns().map(y=>({y,k:'nyecrown'}))].map(nyeCard).filter(Boolean).reverse():[];
// What a card looks like before it is won: the newest player of this device on it.
function nyeSample(k){
 const g=G?.p?G:[1,2,3].map(n=>loadN(n)).filter(g=>g?.p).sort((a,b)=>(b.savedAt||0)-(a.savedAt||0))[0],p=g?.p,club=g?.clubs?.[g.cid]?.name||'Lech Poznań',name=p?.name||'Twój piłkarz',pos=p?.pos||'ATT';
 return {id:'wzor'+k,y:0,kind:k,nth:0,ed:'',hat:false,pose:cardPose(k),name,pos,club,ovr:p?.ovr||99,foot:'2026/27',who:person(name,{you:false,pos,club,num:p?cleanNumber(p.clubNum||p.num)||undefined:undefined}),stats:[['?','mecze'],['?','gole'],['?','asysty'],['?','ocena'],['?','w lidze'],['?','nagrody']],back:null};
}
// The cards of one season turn round together. The rarest one has the whole stage for itself.
function nyeReveal(){
 const all=G.nyeNew||[];if(!all.length)return;delete G.nyeNew;
 const cards=all.map(k=>nyeCards().find(c=>c.kind===k)).filter(Boolean),big=cards.filter(c=>/^(rocket|king|nyecrown)$/.test(c.kind)),rest=cards.filter(c=>!big.includes(c));
 if(rest.length)UI.celeb.push({reveal:rest[0],party:rest});for(const c of big)UI.celeb.push({reveal:c,party:[c]});
}
function nyeWonWindow(c){
 const list=c.party,one=list.length===1?list[0]:null,k=one?.kind,left=NYE_TASKS.length-nyeDone();
 const title=k==='rocket'?'Jedna na miliard!':k==='king'?'Król Sylwestra!':one?CARD_KINDS[k][0]+'!':'Nowe karty: '+list.length;
 const text=k==='rocket'?'To najrzadsza karta w grze. Zrób zdjęcie, zanim ktoś powie, że zmyślasz.':k==='king'?'Wszystkie zadania zaliczone. Tę kartę dostaje się tylko raz.':one?esc(NYE_TEXT[k]):'Same limitowane. Po evencie już ich nie zdobędziesz.';
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx memoryBox cardReveal nyeWon ${one?'':'many'}"><canvas class=nyeSky data-nye="${k||'nye'}" aria-hidden=true></canvas>
 <div class=nyeStage>${list.slice(0,7).map((card,i)=>`<div class=revealStage style="--i:${i}"><div class=cardTurn><span class=cardFront><img src="${cardImage(card,one?2:1)}" alt="${esc(CARD_KINDS[card.kind][0]+': '+card.name+', '+card.ovr+' OVR')}"></span><div class="cardBack plain" style="--a:${cardTheme(card)[1][0]};--b:${cardTheme(card)[1][1]}"><b>?</b></div></div></div>`).join('')}</div>
 <h2>${title}</h2><p>${text}</p>${left&&!/^(rocket|nyecrown)$/.test(k)?`<p class=mut>Do karty „Król Sylwestra” brakuje Ci zadań: ${left}.</p>`:''}<button class=btn data-a=cel>Do kolekcji</button></div></div>`;
}
// ----- Baner w menu i okno z zadaniami -----
const NYE_LAST='3 stycznia';
function nyeLeft(){
 return nyeDay()?'Od 31 grudnia do '+NYE_LAST:'Karty noworoczne do 7 stycznia';
}
function nyeBanner(){
 if(!nyeOpen())return '';const night=nyeDay(),[n,size]=nyeCount();
 return `<button class="nyeBanner ${night?'':'new'}" data-a=nye><canvas data-nyebanner="${night?'nye':'new'}" aria-hidden=true></canvas><span><small>${nyeLeft()}</small><b>${night?'Sylwester 2026':'Nowy Rok 2027'}</b><i>${night?'Limitowane karty, zadania i historie z imprezy':'Dwie ostatnie limitowane karty'}</i><em>${n===size?'Wszystkie zadania zaliczone ✓':'Zadania: '+n+' z '+size}</em></span></button>`;
}
const nyeStrip=()=>nyeOpen()?`<button class=nyeStrip data-a=nye><i aria-hidden=true>🎆</i><span><b>Zadania eventowe</b><small>${nyeDay()?'Sylwester: karty i nagrody':'Dwie karty noworoczne'}</small></span><strong>${nyeCount().join('/')}</strong></button>`:'';
function nyeRow(t,all){
 const done=!!all['nye:'+t.id],gone=!nyeDay()&&!t.week;
 return `<li class="${done?'done':''}"><img src="${cardImage(nyeSample(t.id))}" alt=""><div><small>Karta „${CARD_KINDS[t.id][0]}”</small><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p><p class=nyeState>${done?'✓ Zaliczone':gone?'Event się skończył':t.week?'Do 7 stycznia':'Do '+NYE_LAST}</p></div></li>`;
}
function nyeExtraRow(t,all){
 const done=!!all['nye:'+t.id],paid=G?.p&&UI.screen!=='home'&&G.nyeGot?.includes(t.id);
 return `<li class="${done?'done':''}"><i aria-hidden=true>${t.i}</i><div><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p><p class=nyeState>${paid?'✓ Nagroda odebrana w tej karierze':(done?'✓ Zaliczone · ':'')+'Nagroda: '+nyePrize(t)}</p></div></li>`;
}
// Everything there is to do in the event: the window and the page in the album show the same.
function nyeBody(all){
 const n=nyeDone(all),king=!!all['nye:king'],crown=!!G?.p&&UI.screen!=='home'&&nyeCrowns().length>0;
 return `<h3 class=nyeHead>Zadania za karty</h3><p>Każde daje limitowaną kartę do tej kariery. Czasem karta wypada też sama po sezonie.</p>
 <ul class=nyeTasks>${NYE_TASKS.map(t=>nyeRow(t,all)).join('')}</ul>
 <section class="nyePrize ${king?'done':''}"><img src="${cardImage(nyeSample('king'),1)}" alt=""><div><h3>Król Sylwestra</h3><p>Nagroda za ${NYE_TASKS.length} zadań za karty. Dostaniesz ją tylko raz.</p>${meter(n,NYE_TASKS.length)}<p class=nyeState>${king?'✓ Zdobyta':n+' z '+NYE_TASKS.length}</p></div></section>
 ${nyeDay()?`<section class="nyePrize ${crown?'done':''}"><img src="${cardImage(nyeSample('nyecrown'),1)}" alt=""><div><h3>Sylwestrowa korona</h3><p>Wygraj w jednym sezonie ligę, puchar kraju i Ligę Mistrzów. Dostaniesz dwie karty: zwykłą Potrójną koronę i tę sylwestrową.</p><p class=nyeState>${crown?'✓ Zdobyta w tej karierze':'Do '+NYE_LAST}</p></div></section>
 <h3 class=nyeHead>Zadania za nagrody</h3><p>Każdą nagrodę możesz zdobyć raz w każdej karierze.</p><ul class="nyeTasks nyeExtras">${NYE_EXTRA.map(t=>nyeExtraRow(t,all)).join('')}</ul>
 <section class=nyeSecret><b aria-hidden=true>?</b><p><strong>Jedna na miliard.</strong> Może wypaść po każdym sezonie rozegranym w czasie eventu. ${nyeLastDay()?'Dziś ostatni dzień i szansa jest dużo większa!':'Mało kto ją zobaczy. Ostatniego dnia, '+NYE_LAST+', szansa będzie większa.'}</p></section>`:''}`;
}
// The page „Eventowe” in the task album stays there between events.
function nyePage(all){
 return `<section class="albumPage eventPage"><header><h3>${nyeOpen()?nyeDay()?'Sylwester 2026':'Nowy Rok 2027':'Eventowe'}</h3><span>${nyeOpen()?nyeLeft():''}</span></header>${nyeOpen()?nyeBody(all):'<p>Teraz nie ma żadnego eventu. Gdy ruszy następny, jego zadania pojawią się tutaj.</p>'}</section>`;
}
function nyePaidWindow(ids){
 const list=ids.map(id=>NYE_EXTRA.find(t=>t.id===id)).filter(Boolean);
 return `<div class=big>🎁</div><h2>${list.length===1?'Zadanie eventowe zaliczone!':'Zadania eventowe: '+list.length}</h2><ul class=nyePaid>${list.map(t=>`<li><i aria-hidden=true>${t.i}</i><span>${esc(t.t)}</span><b>${nyePrize(t)}</b></li>`).join('')}</ul>`;
}
function openNye(){
 if(document.querySelector('.nyeWindow')||!nyeOpen())return;
 const all=tGet();
 bodyWindow('accountWindow nyeWindow',`<div class="bx accountBox nyeBox" role=dialog aria-modal=true aria-label="Event sylwestrowy"><h2>${nyeDay()?'Sylwester 2026':'Nowy Rok 2027'}</h2>
 <p>Zadania liczą się w każdej karierze, także w pokoju ze znajomymi.</p>
 ${nyeBody(all)}
 <p class=mut>${nyeDay()?'Karty z sezonów rozegranych do '+NYE_LAST+' dostają sylwestrową czapeczkę. ':''}Na koniec kariery wybierasz jedną kartę do ekwipunku.</p>
 <button class=btn data-set=close>Gramy</button></div>`);
}
// Canvases of the event start after the screen has been drawn and stop when it goes away.
const NYE_FX={banner:null,sky:null};
function runNye(){
 for(const [slot,find,start] of [['banner','canvas[data-nyebanner]',cv=>typeof eaBanner==='function'&&eaBanner(cv,{mode:cv.dataset.nyebanner})],['sky','canvas[data-nye]',cv=>typeof eaReveal==='function'&&eaReveal(cv,{kind:cv.dataset.nye})]]){
  const cv=app.querySelector?.(find),now=NYE_FX[slot];
  if(now&&now.cv!==cv){now.fx?.stop?.();NYE_FX[slot]=null;}
  if(cv&&NYE_FX[slot]?.cv!==cv)NYE_FX[slot]={cv,fx:start(cv)};
 }
}
