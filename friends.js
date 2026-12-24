// Friends of logged-in players. The server shows activity only after both sides agreed.
// Whatever comes from another player is checked here before it is drawn.
function createFriends(sb){
 const ONLINE=150,EVERY=60000,empty=()=>({owner:null,friends:[],asks:[],sent:[],invites:[],trades:[],deck:{all:0,fresh:0},ready:false,error:false});
 let data=empty(),busy=null,modal=null,ask=null;const seen=new Set();
 const text=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,top)=>Math.min(top,Math.max(0,Math.round(Number(v)||0)));
 const online=f=>f.ago!=null&&f.ago<ONLINE,onlineCount=()=>data.friends.filter(online).length;
 async function call(name,args){
  const {data:out,error}=await sb.rpc(name,args).abortSignal(AbortSignal.timeout(12000));
  if(error)throw error;return out;
 }
 // A card as it travels: enough to draw it again on another device.
 const packed=c=>({kind:c.kind,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,num:c.who.number,cut:Object.hasOwn(CUTS,c.who.look.hair)?c.who.look.hair:null});
 function cleanCard(c){
  if(!c||typeof c!=='object'||!Object.hasOwn(CARD_KINDS,c.kind)||!Array.isArray(c.stats))return null;
  return {kind:c.kind,club:text(c.club,40),ovr:num(c.ovr,99),foot:text(c.foot,16),num:cleanNumber(c.num),
   cut:typeof c.cut==='string'&&Object.hasOwn(CUTS,c.cut)?c.cut:null,stats:c.stats.slice(0,6).filter(Array.isArray).map(([v,label])=>[typeof v==='number'?num(v,99999):text(v,7),text(label,14)])};
 }
 // Cards on the table and in the deck also say whose they are.
 function cleanTrade(c){const card=cleanCard(c);return card&&text(c.n,24)&&Object.hasOwn(POS,c.pos)?{...card,n:text(c.n,24),pos:c.pos}:null;}
 const drawn=(id,c,n=c.n,pos=c.pos)=>({id,y:0,kind:c.kind,name:n,pos,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,back:null,who:person(n,{you:false,pos,club:c.club,num:c.num,cut:c.cut})});
 // My cards from every saved career on this account.
 function myCards(){
  const old=G,all=[];
  try{for(const n of [1,2,3]){G=old?.p&&UI.slot===n&&UI.screen==='game'?old:loadN(n);if(G?.p)all.push(...cardList().map(c=>({...c,id:n+c.id})));}}finally{G=old;}
  return all;
 }
 // What friends see: the player, the club and the newest card.
 function myStatus(){
  if(!G?.p)return null;
  const i=G.hist.findLastIndex(h=>h.m>0),c=G.phase==='retired'?legendCard():i<0?null:seasonCard(i);
  return {n:G.p.name,pos:G.p.pos,club:clubOf().name,ovr:G.p.ovr,y:G.year,age:G.p.age,end:G.phase==='retired',room:!!G.wcode,
   ...(c?{card:packed(c)}:{})};
 }
 function cleanStatus(s){
  if(!s||typeof s!=='object'||!text(s.n,24)||!Object.hasOwn(POS,s.pos))return null;
  const out={n:text(s.n,24),pos:s.pos,club:text(s.club,40),ovr:num(s.ovr,99),y:num(s.y,2200),age:num(s.age,60),end:!!s.end,room:!!s.room},card=cleanCard(s.card);
  if(card)out.card=card;
  return out;
 }
 const people=list=>(Array.isArray(list)?list:[]).filter(p=>p&&typeof p.id==='string'&&/^[a-z0-9_-]{3,24}$/.test(p.login));
 async function refresh(){
  if(!playerAccount?.active){if(data.owner){data=empty();redraw();}return;}
  if(busy)return busy;
  const owner=playerAccount.id;if(data.owner!==owner)data={...empty(),owner};
  return busy=(async()=>{
   try{
    const raw=await call('friends_sync',{my_status:myStatus()});if(playerAccount.id!==owner)return;
    data={owner,ready:true,error:false,friends:people(raw.friends).map(f=>({id:f.id,login:f.login,ago:f.ago==null?null:num(f.ago,1e9),status:cleanStatus(f.status)})),
     asks:people(raw.asks),sent:people(raw.sent),invites:people(raw.invites).filter(i=>/^[a-z0-9ąćęłńóśźż_-]{1,24}$/.test(i.code)),
     trades:people(raw.trades).map(t=>({id:t.id,login:t.login,mine:!!t.mine,card:cleanTrade(t.card)})).filter(t=>t.card),deck:{all:num(raw.deck?.all,999),fresh:num(raw.deck?.fresh,999)}};
   }catch{if(data.owner===owner)data.error=true;}
   finally{busy=null;}
   redraw();
  })();
 }
 function redraw(){
  if(UI.screen==='home'||UI.screen==='game'&&UI.tab==='rank')render();else peek();
  if(modal?.isConnected)paint();
 }
 const since=s=>s==null?'jeszcze nie grał w tej wersji':s<3600?'ostatnio '+Math.max(3,Math.round(s/60))+' min temu':s<86400?'ostatnio '+Math.round(s/3600)+' godz. temu':'ostatnio '+(s<172800?'wczoraj':Math.round(s/86400)+' dni temu');
 function line(f){
  const s=f.status;if(!s)return online(f)?'Wybiera karierę':'';
  return esc(s.n)+' · '+esc(s.club)+' · '+s.ovr+' OVR · '+(s.end?'koniec kariery':'sezon '+sy(s.y))+(s.room&&!s.end?' · w pokoju':'');
 }
 function row(f){
  const on=online(f);
  return `<li class="friend ${on?'on':''}"><i aria-hidden=true></i><div><b>${esc(f.login)}</b><span>${on?'online':f.ago==null?'':since(f.ago)}</span>${line(f)?`<p>${line(f)}</p>`:''}</div>
   <div class=friendDo><button class="btn sm" data-friend=invite data-id="${esc(f.id)}">Zaproś do pokoju</button><button class="btn s sm" data-friend=trade data-id="${esc(f.id)}">Wymień kartę</button>${f.status?.card?`<button class="btn s sm" data-friend=card data-id="${esc(f.id)}">Karta</button>`:''}<button class="btn s sm" data-friend=${ask===f.id?'gone':'remove'} data-id="${esc(f.id)}">${ask===f.id?'Na pewno usunąć?':'Usuń'}</button></div></li>`;
 }
 const inviteRow=i=>`<div class=invite><b>${esc(i.login)} zaprasza Cię do pokoju</b><p class=mut>Stworzysz nowego zawodnika i zagracie w jednym świecie.</p><div class=row><button class=btn data-friend=join data-id="${esc(i.id)}">Dołącz</button><button class="btn s" data-friend=later data-id="${esc(i.id)}">Nie teraz</button></div></div>`;
 // A card laid down by a friend waits for mine. My own can be taken back.
 const tradeRow=t=>t.mine?`<div class=friendSent><span>${esc(t.login)} ma Twoją kartę i wybiera swoją</span><button class="btn s sm" data-friend=untrade data-id="${esc(t.id)}">Cofnij</button></div>`
  :`<div class="invite tradeAsk"><img src="${cardImage(drawn('oferta',t.card))}" alt="Karta: ${esc(t.card.n)}, ${t.card.ovr} OVR"><div><b>${esc(t.login)} chce wymienić się kartą</b><p class=mut>Daj jedną swoją, a ta trafi do Twojej talii. Swoich nie tracisz.</p><div class=row><button class=btn data-friend=trade data-id="${esc(t.id)}">Wybierz swoją</button><button class="btn s" data-friend=untrade data-id="${esc(t.id)}">Odrzuć</button></div></div></div>`;
 function body(){
  const none=data.ready&&!data.friends.length&&!data.asks.length&&!data.sent.length;
  return `${data.invites.map(inviteRow).join('')}${data.trades.filter(t=>!t.mine).map(tradeRow).join('')}
   ${data.asks.map(p=>`<div class=invite><b>${esc(p.login)} chce dodać Cię do znajomych</b><div class=row><button class=btn data-friend=yes data-id="${esc(p.id)}">Przyjmij</button><button class="btn s" data-friend=no data-id="${esc(p.id)}">Odrzuć</button></div></div>`).join('')}
   ${data.error?'<p class=mi>Nie udało się pobrać listy. Sprawdź internet.</p>':data.ready?'':'<p class=mut>Wczytuję znajomych…</p>'}
   ${none?'<p class=mut>Nie masz jeszcze nikogo na liście. Wpisz login znajomego, a dostanie zaproszenie.</p>':''}
   ${data.friends.length?`<ul class=friendList>${data.friends.map(row).join('')}</ul>`:''}
   ${data.trades.filter(t=>t.mine).map(tradeRow).join('')}${data.deck.all?`<button class="btn s ${data.deck.fresh?'deckNew':''}" data-friend=deck>Talia od znajomych · ${data.deck.all}${data.deck.fresh?' (nowe: '+data.deck.fresh+')':''}</button>`:''}
   ${data.sent.map(p=>`<div class=friendSent><span>${esc(p.login)} · czeka na odpowiedź</span><button class="btn s sm" data-friend=no data-id="${esc(p.id)}">Cofnij</button></div>`).join('')}`;
 }
 function paint(){const el=modal.querySelector('.friendBody');if(el)el.innerHTML=body();}
 const note=t=>{const el=modal?.querySelector('[role=status]');if(el)el.textContent=t;};
 const ADDED={sent:'Zaproszenie wysłane. Pojawi się na liście, gdy znajomy je przyjmie.',accepted:'Gotowe, jesteście znajomymi!',already:'Ten gracz jest już na Twojej liście.',self:'To Twój własny login.',missing:'Nie ma gracza o takim loginie.',limit:'Za dużo prób. Spróbuj za godzinę.',full:'Lista znajomych jest pełna.'};
 // The room of the running career while it still takes players, otherwise a fresh one.
 async function room(){
  if(G?.wcode&&UI.screen==='game'&&G.year<2030&&G.phase!=='retired')return G.wcode;
  if(!UI.room)await createRoom();
  return UI.room;
 }
 function join(id){
  const i=data.invites.find(x=>x.id===id);if(!i)return;
  const old=[1,2,3].find(n=>{const g=loadN(n);return g?.p&&g.wcode===i.code;});
  if(UI.screen==='game'&&G?.p){save();clearInterval(UI.tm);}
  if(UI.screen==='game')act('home',{});
  act(old?'cont':'joinnew',old?{n:old}:{c:i.code});render();window.scrollTo(0,0);
  if(old||UI.screen==='create')forget(id);
 }
 function forget(id){data.invites=data.invites.filter(x=>x.id!==id);closeBar();call('friend_invite_done',{friend:id}).catch(()=>{});}
 function openCard(f){
  const s=f.status,c=s?.card;if(!c)return;
  openMemory('card','znajomy',drawn(f.login,c,s.n,s.pos));
 }
 const tile=(c,i,extra='')=>`<button class="mem card" data-pick=${i} aria-pressed=false><img ${memoryPicture('card',c)} alt="${esc(c.name+', '+c.ovr+' OVR, '+c.foot)}">${extra}</button>`;
 // Choosing the card I give. The other one is already on the table or comes later.
 function openTrade(f,done){
  const list=myCards(),theirs=data.trades.find(t=>t.id===f.id&&!t.mine);let picked=null,working=false;
  const el=bodyWindow('accountWindow tradeWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Wymiana kart"><h2>Wymiana z: ${esc(f.login)}</h2>
   ${theirs?`<div class=tradeTheirs><img src="${cardImage(drawn('oferta',theirs.card))}" alt="Karta: ${esc(theirs.card.n)}, ${theirs.card.ovr} OVR"><p>Tę kartę dostaniesz.</p></div>`:''}
   ${list.length?`<p>${theirs?'Którą dajesz w zamian?':'Wybierz kartę dla znajomego. Gdy odda Ci swoją, obie trafią do talii.'}</p><div class=deckGrid>${list.map((c,i)=>tile(c,i)).join('')}</div>`:'<p>Nie masz jeszcze żadnej karty. Rozegraj pierwszy sezon, a dostaniesz swoją.</p>'}
   <p class=albumNote role=status aria-live=polite></p><div class=tradeDo>${list.length?'<button class=btn data-trade=send disabled>Wybierz kartę</button>':''}<button class="btn s" data-set=close>Zamknij</button></div></div>`);
  watchMemories();
  el.addEventListener('click',async e=>{
   const b=e.target.closest('[data-pick]'),send=el.querySelector('[data-trade=send]');
   if(b){picked=+b.dataset.pick;el.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));send.disabled=false;send.textContent=theirs?'Wymień':'Wyślij tę kartę';return;}
   if(!e.target.closest('[data-trade=send]')||picked==null||working)return;
   working=true;send.disabled=true;const c=list[picked];
   try{const answer=await call('friend_trade',{friend:f.id,my_card:{n:c.name,pos:c.pos,...packed(c)}});el.querySelector('[data-set=close]').click();done(answer);}
   catch{el.querySelector('[role=status]').textContent='Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.';send.disabled=false;}
   finally{working=false;}
  });
 }
 // The newest card turns round on top, the whole collection lies below.
 async function openDeck(){
  const raw=await call('friend_deck',{});data.deck.fresh=0;
  const list=(Array.isArray(raw)?raw:[]).filter(r=>r&&/^[a-z0-9_-]{3,24}$/.test(r.login)).map((r,i)=>{const c=cleanTrade(r.card);return c&&{...drawn('talia'+i,c),from:r.login,fresh:!!r.fresh};}).filter(Boolean),fresh=list.find(c=>c.fresh);
  const el=bodyWindow('accountWindow deckWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Talia od znajomych"><h2>${fresh?'Nowa karta w talii!':'Talia od znajomych'}</h2>
   ${fresh?`<div class="memoryBox cardReveal"><div class=revealStage><div class=cardTurn><span class=cardFront><img src="${cardImage(fresh,2)}" alt="${esc(fresh.name+', '+fresh.ovr+' OVR')}"></span><div class="cardBack plain" style="--a:${CARD_KINDS[fresh.kind][1][0]};--b:${CARD_KINDS[fresh.kind][1][1]}"><b>?</b></div></div></div><p>Od: <b>${esc(fresh.from)}</b></p></div>`:''}
   <p class=mut>Kart w talii: ${list.length}</p><div class=deckGrid>${list.map((c,i)=>tile(c,i,`<small>${c.fresh?'<b>NOWA</b> ':''}od ${esc(c.from)}</small>`)).join('')}</div><button class="btn s" data-set=close>Zamknij</button></div>`);
  watchMemories();el.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)openMemory('card',list[+b.dataset.pick].id,list);});
 }
 function open(){
  if(document.querySelector('.friendsWindow'))return;
  if(!playerAccount?.active){playerAccount?.open();return;}
  ask=null;
  modal=bodyWindow('accountWindow friendsWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Znajomi"><h2>Znajomi</h2>
   <form><label>Login znajomego<input name=login autocapitalize=none autocomplete=off spellcheck=false required minlength=3 maxlength=24></label><button class=btn type=submit>Dodaj</button></form>
   <p class=albumNote role=status aria-live=polite></p><div class=friendBody>${body()}</div><p class=mut>Twój login: <b>${esc(playerAccount.name)}</b>. Podaj go znajomym. Tylko oni widzą, kiedy grasz.</p>
   <button class="btn s" data-set=close>Zamknij</button></div>`);
  const el=modal;let working=false;
  const run=async f=>{if(working)return;working=true;el.setAttribute('aria-busy','true');try{await f();}catch{note('Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.');}finally{working=false;el.removeAttribute('aria-busy');}};
  const fresh=async()=>{if(busy)await busy;await refresh();};
  el.addEventListener('submit',e=>{
   e.preventDefault();const input=e.target.elements.login,login=input.value.trim().toLowerCase();
   run(async()=>{note('');const answer=await call('friend_add',{friend_login:login});note(ADDED[answer]||ADDED.missing);if(['sent','accepted'].includes(answer)){input.value='';await fresh();}});
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-friend]');if(!b)return;
   const id=b.dataset.id,kind=b.dataset.friend,f=data.friends.find(x=>x.id===id);
   if(kind==='card'){if(f)openCard(f);return;}
   if(kind==='trade'){if(f)openTrade(f,answer=>run(async()=>{note(answer==='done'?'':answer==='sent'?'Karta wysłana. Teraz '+f.login+' wybiera swoją.':'Tego gracza nie ma już wśród znajomych.');if(answer==='done')await openDeck();await fresh();}));return;}
   if(kind==='deck'){run(async()=>{note('');await openDeck();paint();});return;}
   if(kind==='remove'){ask=id;paint();return;}
   if(kind==='join'){el.querySelector('[data-set=close]').click();join(id);return;}
   if(kind==='enter'){el.querySelector('[data-set=close]').click();if(UI.screen==='game')act('home',{});act('joinnew',{c:UI.room});render();window.scrollTo(0,0);return;}
   run(async()=>{
    if(kind==='later'){forget(id);paint();return;}
    if(kind==='untrade'){await call('friend_trade_cancel',{friend:id});note('');await fresh();return;}
    if(kind==='invite'){
     const code=await room();if(!code){note('Nie udało się utworzyć pokoju. Spróbuj ponownie.');return;}
     if(!await call('friend_invite',{friend:id,room_code:code})){note('Nie udało się wysłać zaproszenia.');await fresh();return;}
     note((f?.login||'Znajomy')+' ma Twoje zaproszenie. Jest ważne 30 minut.');
     if(code===UI.room&&!el.querySelector('[data-friend=enter]'))el.querySelector('[role=status]').insertAdjacentHTML('afterend','<button class="btn g" data-friend=enter>Wejdź do pokoju</button>');
     return;
    }
    await call('friend_answer',{friend:id,yes:kind==='yes'});ask=null;note(kind==='yes'?'Gotowe, jesteście znajomymi!':'');await fresh();
   });
  });
  refresh();
 }
 // A new invitation slides in over any screen, but never over a match.
 let bar=null;const closeBar=()=>{bar?.remove();bar=null;};
 function peek(){
  if(bar&&!data.invites.some(i=>i.id===bar.dataset.id))closeBar();
  if(bar||UI.screen==='game'&&G?.phase==='playing'||document.querySelector('.friendsWindow'))return;
  const i=data.invites.find(x=>!seen.has(x.id+'|'+x.code));if(!i)return;
  seen.add(i.id+'|'+i.code);bar=document.createElement('div');bar.className='friendBar';bar.dataset.id=i.id;bar.setAttribute('role','status');bar.innerHTML=inviteRow(i);document.body.appendChild(bar);
  bar.addEventListener('click',e=>{const kind=e.target.closest('[data-friend]')?.dataset.friend;if(kind==='join'){const id=i.id;closeBar();join(id);}else if(kind==='later')forget(i.id);});
 }
 function card(){
  const on=playerAccount?.active;if(on&&data.owner!==playerAccount.id&&!busy||!on&&data.owner)setTimeout(refresh);
  const cards=data.trades.filter(t=>!t.mine),wait=data.invites.length+data.asks.length+cards.length+data.deck.fresh,n=onlineCount();
  const small=!on?'Zaloguj się, żeby grać ze znajomymi':wait?(data.invites[0]?data.invites[0].login+' zaprasza Cię do pokoju':data.asks[0]?data.asks[0].login+' chce Cię dodać':cards[0]?cards[0].login+' chce wymienić się kartą':'Masz nową kartę w talii'):n?data.friends.filter(online).slice(0,3).map(f=>f.login).join(', ')+' · online':data.friends.length?'Nikt nie jest teraz online':'Dodaj znajomych po loginie';
  return `<button class="albumLink playerLogin friendsLink ${wait?'wait':''}" data-a=friends><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20v-1.4A5.6 5.6 0 0 1 8 13h2a5.6 5.6 0 0 1 5.5 5.6V20M16 4.7a3.6 3.6 0 0 1 0 6.6M18.5 13.6a5.6 5.6 0 0 1 3 5V20"/></svg>
  <span><b>Znajomi</b><small>${esc(small)}</small></span><strong>${wait?`<em>${wait}</em>`:on?'Otwórz':'Zaloguj się'}</strong></button>`;
 }
 setInterval(()=>{if(!document.hidden)refresh();},EVERY);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 return {card,open,peek,refresh};
}
if(accountClient?.auth){
 playerFriends=createFriends(accountClient);
 render();
}
