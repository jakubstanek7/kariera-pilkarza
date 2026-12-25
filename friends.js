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
 // The server takes cards up to 1536 bytes and writes a space after every comma and colon.
 const TOP_BACK=1050,weigh=o=>{const s=JSON.stringify(o);return new TextEncoder().encode(s).length+s.split(/[,:]/).length;};
 // The back: trophies with their seasons and the clubs. The least important lines go first when it gets too long.
 function packedBack(b){
  if(!b)return null;
  const out={l:b.line,w:b.won.map(w=>[w.t,w.y,...(w.i&&trophyArt(w.t,w.i)!==trophyArt(w.t)?[w.i]:[])]),...(b.clubs?{k:b.clubs.slice()}:{})},all=out.w.length;
  while(weigh(out)>TOP_BACK&&(out.w.length>10||out.k?.length))out.w.length>10?out.w.pop():out.k.shift();
  while(weigh(out)>TOP_BACK&&out.w.length)out.w.pop();
  if(out.w.length<all)out.m=all-out.w.length;
  return out;
 }
 const packed=c=>({...(c.back?{b:packedBack(c.back)}:{}),kind:c.kind,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,num:c.who.number,cut:Object.hasOwn(CUTS,c.who.look.hair)?c.who.look.hair:null});
 const year=v=>Number.isInteger(v)&&v>=2000&&v<2200;
 function cleanBack(b){
  if(!b||typeof b!=='object'||!Array.isArray(b.w))return null;
  return {l:text(b.l,80),m:num(b.m,99),w:b.w.slice(0,40).filter(w=>Array.isArray(w)&&text(w[0],80)&&Array.isArray(w[1])).map(w=>[text(w[0],80),w[1].filter(year).slice(0,40),text(w[2],4)]),
   k:(Array.isArray(b.k)?b.k:[]).slice(0,30).filter(k=>Array.isArray(k)&&text(k[0],40)&&year(k[1])&&year(k[2])).map(k=>[text(k[0],40),k[1],k[2]])};
 }
 function cleanCard(c){
  if(!c||typeof c!=='object'||!Object.hasOwn(CARD_KINDS,c.kind)||!Array.isArray(c.stats))return null;
  return {b:cleanBack(c.b),kind:c.kind,club:text(c.club,40),ovr:num(c.ovr,99),foot:text(c.foot,16),num:cleanNumber(c.num),
   cut:typeof c.cut==='string'&&Object.hasOwn(CUTS,c.cut)?c.cut:null,stats:c.stats.slice(0,6).filter(Array.isArray).map(([v,label])=>[typeof v==='number'?num(v,99999):text(v,7),text(label,14)])};
 }
 // Cards on the table and in the deck also say whose they are.
 function cleanTrade(c){const card=cleanCard(c);return card&&text(c.n,24)&&Object.hasOwn(POS,c.pos)?{...card,n:text(c.n,24),pos:c.pos}:null;}
 // Cards saved before the backs existed still know the season and what made them special.
 const KIND_WIN={gold:'ZŁOTA PIŁKA',world:'Mistrzostwa Świata',triple:'Potrójna korona',cl:'Liga Mistrzów',euro:'Euro'};
 function backOf(c){
  const title=c.kind==='legend'?'Cała kariera':c.club;
  if(c.b)return {title,line:c.b.l,won:c.b.w.map(([t,y,i])=>({t,y,i})),clubs:c.b.k,more:c.b.m,text:''};
  const y=parseInt(c.foot),win=KIND_WIN[c.kind];
  return {title,line:c.kind==='legend'?c.club:'',won:win&&year(y)?[{t:win,y:[y]}]:[],text:'Ta karta jest starsza i nie ma pełnej listy trofeów.'};
 }
 const drawn=(id,c,n=c.n,pos=c.pos)=>({id,y:0,kind:c.kind,name:n,pos,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,back:backOf(c),who:person(n,{you:false,pos,club:c.club,num:c.num,cut:c.cut})});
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
     trades:people(raw.trades).map(t=>({id:t.id,login:t.login,mine:!!t.mine,card_id:t.card_id,card:cleanTrade(t.card)})).filter(t=>t.card&&Number.isSafeInteger(t.card_id)),deck:{all:num(raw.deck?.all,999),fresh:num(raw.deck?.fresh,999)}};
   }catch{if(data.owner===owner)data.error=true;}
   finally{busy=null;}
   redraw();
  })();
 }
 function redraw(){
  if(UI.screen==='home'||UI.screen==='game'&&UI.tab==='rank')render();else peek();
  if(modal?.isConnected)paint();
  const table=boxView?.isConnected&&boxView.querySelector('.boxTrades');if(table)table.innerHTML=data.trades.map(tradeRow).join('');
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
  :`<div class="invite tradeAsk"><img src="${cardImage(drawn('oferta'+t.card_id,t.card))}" alt="Karta: ${esc(t.card.n)}, ${t.card.ovr} OVR"><div><b>${esc(t.login)} chce wymienić się kartą</b><p class=mut>Oddaj jedną swoją, a ta będzie Twoja.</p><div class=row><button class=btn data-friend=trade data-id="${esc(t.id)}">Wybierz swoją</button><button class="btn s" data-friend=untrade data-id="${esc(t.id)}">Odrzuć</button></div></div></div>`;
 function body(){
  const none=data.ready&&!data.friends.length&&!data.asks.length&&!data.sent.length;
  return `${data.invites.map(inviteRow).join('')}
   ${data.asks.map(p=>`<div class=invite><b>${esc(p.login)} chce dodać Cię do znajomych</b><div class=row><button class=btn data-friend=yes data-id="${esc(p.id)}">Przyjmij</button><button class="btn s" data-friend=no data-id="${esc(p.id)}">Odrzuć</button></div></div>`).join('')}
   ${data.error?'<p class=mi>Nie udało się pobrać listy. Sprawdź internet.</p>':data.ready?'':'<p class=mut>Wczytuję znajomych…</p>'}
   ${none?'<p class=mut>Nie masz jeszcze nikogo na liście. Wpisz login znajomego, a dostanie zaproszenie.</p>':''}
   ${data.friends.length?`<ul class=friendList>${data.friends.map(row).join('')}</ul>`:''}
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
 // ===== EKWIPUNEK: karty zabrane z zakończonych karier =====
 // Guests keep their box in the browser. On an account it lives on the server, because swapped cards change owners.
 const KEEP=1,GUEST=KEY+'-ekwipunek',career=()=>G.career.careerId??=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
 function guestBox(){
  try{const all=JSON.parse(localStorage.getItem(GUEST));return Array.isArray(all)?all.filter(x=>x&&typeof x.career==='string'&&typeof x.key==='string'&&cleanTrade(x.card)):[];}catch{return [];}
 }
 const guestSave=all=>localStorage.setItem(GUEST,JSON.stringify(all));
 const keepable=()=>G?.phase==='retired'&&G.career?cardList():[],keptIds=()=>G?.kept||[];
 const mayKeep=()=>keepable().length>keptIds().length&&keptIds().length<KEEP;
 // One card at a time, so a lost connection never loses the whole choice.
 async function keep(list){
  const g=G,id=career();
  for(const c of list){
   const card={n:c.name,pos:c.pos,...packed(c)};let answer='kept';
   if(playerAccount?.active)answer=await call('friend_keep_card',{career_id:id,key:c.id,new_card:card});
   else{const all=guestBox();if(!all.some(x=>x.career===id&&x.key===c.id)){if(all.filter(x=>x.career===id).length>=KEEP)answer='limit';else guestSave([{career:id,key:c.id,card},...all]);}}
   if(answer!=='kept')return answer;
   if(!(g.kept??=[]).includes(c.id))g.kept.push(c.id);
   if(G===g)save();
  }
  return 'kept';
 }
 function keepCard(){
  const all=keepable();if(!all.length)return '';
  const mine=all.filter(c=>keptIds().includes(c.id));
  return `<section class="card keepCards"><h3>Karta do ekwipunku</h3>${mine.length?`<div class=keptRow>${mine.map(c=>`<img src="${cardImage(c)}" alt="${esc(c.name+', '+c.ovr+' OVR, '+c.foot)}">`).join('')}</div>`:''}
   <p>${mayKeep()?'Wybierz jedną kartę z tej kariery. Zostanie z Tobą w menu głównym i możesz wymienić ją ze znajomym.':'Czeka w menu głównym. Tam wymienisz ją ze znajomym.'}</p>${mayKeep()?'<button class=btn data-a=keep>Wybierz kartę</button>':''}</section>`;
 }
 function openKeep(leaving=false){
  const list=keepable(),had=keptIds(),room=KEEP-had.length,picked=new Set();let working=false;
  const el=bodyWindow('accountWindow tradeWindow keepWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Karta do ekwipunku"><h2>Karta do ekwipunku</h2>
   <p>${leaving?'Zanim zaczniesz nową karierę, możesz zabrać ':'Możesz zabrać '}jedną kartę. Reszta zniknie razem z tą karierą.</p>
   <div class=deckGrid>${list.map((c,i)=>had.includes(c.id)?tile(c,i,'<small><b>W ekwipunku</b></small>').replace('<button','<button disabled'):tile(c,i)).join('')}</div>
   <p class=albumNote role=status aria-live=polite></p><div class=tradeDo><button class=btn data-keep=save disabled>Wybierz kartę</button>${leaving?'<button class="btn s" data-keep=leave>Nie zabieram, nowa kariera</button>':''}<button class="btn s" data-set=close>Zamknij</button></div></div>`),send=el.querySelector('[data-keep=save]');
  watchMemories();
  el.addEventListener('click',async e=>{
   const b=e.target.closest('[data-pick]');if(working)return;
   if(b){
    const i=+b.dataset.pick;if(!picked.delete(i)){if(picked.size>=room)picked.delete([...picked][0]);picked.add(i);}
    el.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',picked.has(+x.dataset.pick)));
    send.disabled=!picked.size;send.textContent=picked.size?'Zapisz do ekwipunku':'Wybierz kartę';return;
   }
   if(e.target.closest('[data-keep=leave]')){el.querySelector('[data-set=close]').click();act('home2',{sure:1});render();window.scrollTo(0,0);return;}
   if(!e.target.closest('[data-keep=save]')||!picked.size)return;
   working=true;send.disabled=true;let answer;
   try{answer=await keep([...picked].map(i=>list[i]));}catch{answer='net';}
   working=false;
   if(answer==='kept'){el.querySelector('[data-set=close]').click();refresh();}
   else{el.querySelector('[role=status]').textContent={limit:'Z tej kariery masz już swoją kartę.',full:'Ekwipunek jest pełny. Mieści 200 kart.'}[answer]||'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.';send.disabled=answer!=='net';}
   if(UI.screen==='game')render();
  });
 }
 // What the box holds now. Only looking into the box marks new cards as seen.
 async function boxCards(seen){
  if(!playerAccount?.active)return guestBox().map(x=>{const c=cleanTrade(x.card);return {...drawn('gosc'+x.career+x.key,c),own:true,from:'',fresh:false};});
  const raw=await call('friend_deck',{seen});if(seen)data.deck.fresh=0;
  return (Array.isArray(raw)?raw:[]).filter(r=>r&&Number.isSafeInteger(r.id)&&/^[a-z0-9_-]{3,24}$/.test(r.login)).map(r=>{const c=cleanTrade(r.card);return c&&{...drawn('ekw'+r.id,c),card:r.id,from:r.login,own:!!r.own,fresh:!!r.fresh,offered:!!r.offered};}).filter(Boolean);
 }
 const boxTile=(c,i)=>tile(c,i,`<small>${c.fresh?'<b>NOWA</b> ':''}${c.offered?'<b>Czeka na wymianę</b>':c.own?'Twoja kariera':'od '+esc(c.from)}</small>`);
 const NO_NET_BOX='Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.',EMPTY_BOX='Ekwipunek jest pusty. Gdy skończysz karierę, zabierzesz z niej jedną kartę.';
 const SWAP={sent:f=>'Karta czeka u gracza '+f.login+'. Gdy odda swoją, zamienicie się.',changed:()=>'Oferta w międzyczasie się zmieniła. Spójrz na nią jeszcze raz.',gone:()=>'Tej karty nie masz już w ekwipunku.',missing:()=>'Tego gracza nie ma już wśród znajomych.'};
 let boxView=null,boxList=[];
 function boxBody(note=''){
  const on=playerAccount?.active,guest=on?guestBox().length:0,fresh=boxList.find(c=>c.fresh);
  return `${fresh?`<div class="memoryBox cardReveal"><div class=revealStage><div class=cardTurn><span class=cardFront><img src="${cardImage(fresh,2)}" alt="${esc(fresh.name+', '+fresh.ovr+' OVR')}"></span><div class="cardBack plain" style="--a:${CARD_KINDS[fresh.kind][1][0]};--b:${CARD_KINDS[fresh.kind][1][1]}"><b>?</b></div></div></div><p>Nowa karta od: <b>${esc(fresh.from)}</b></p></div>`:''}
   <p class=albumNote role=status aria-live=polite>${esc(note)}</p>
   <div class=boxTrades>${data.trades.map(tradeRow).join('')}</div>
   ${guest?`<div class=invite><b>Karty zapisane bez konta: ${guest}</b><p class=mut>Przenieś je na konto, żeby móc się nimi wymieniać.</p><button class=btn data-friend=import>Przenieś na konto</button></div>`:''}
   ${boxList.length?`<p class=mut>Kart: ${boxList.length}. Dotknij karty, żeby ją obejrzeć${on?' albo wymienić':''}.</p><div class=deckGrid>${boxList.map(boxTile).join('')}</div>`:`<p class=mut>${EMPTY_BOX}</p>`}
   ${on?'':'<button class=btn data-friend=login>Zaloguj się, żeby wymieniać karty</button>'}`;
 }
 function paintBox(note){if(!boxView?.isConnected)return;const el=boxView.querySelector('.friendBody');el.innerHTML=boxBody(note??el.querySelector('[role=status]')?.textContent);watchMemories();}
 async function openBox(note=''){
  boxView?.remove();boxList=[];
  const el=boxView=bodyWindow('accountWindow deckWindow boxWindow','<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Ekwipunek"><h2>Ekwipunek</h2><div class=friendBody><p class=mut>Wczytuję karty…</p></div><button class="btn s" data-set=close>Zamknij</button></div>');
  let working=false;
  const reload=async note=>{boxList=await boxCards(true);if(busy)await busy;await refresh();if(boxView===el)paintBox(note);};
  const run=async f=>{if(working)return;working=true;el.setAttribute('aria-busy','true');try{await f();}catch{boxView===el&&(boxList.length?paintBox(NO_NET_BOX):el.querySelector('.friendBody').innerHTML=`<p class=mi role=status>${NO_NET_BOX}</p>`);}finally{working=false;el.removeAttribute('aria-busy');}};
  el.addEventListener('click',e=>{
   const p=e.target.closest('[data-pick]'),b=e.target.closest('[data-friend]');
   if(p){const c=boxList[+p.dataset.pick];if(c)openBoxCard(c);return;}
   if(!b)return;const id=b.dataset.id,kind=b.dataset.friend;
   if(kind==='login'){el.querySelector('[data-set=close]').click();playerAccount?.open();return;}
   if(kind==='trade'){const f=data.friends.find(x=>x.id===id);if(f)openTrade(f);return;}
   run(async()=>{
    if(kind==='untrade'){await call('friend_trade_cancel',{friend:id});await reload('');}
    if(kind==='import'){
     let left=guestBox();
     for(const x of left){const a=await call('friend_keep_card',{career_id:x.career,key:x.key,new_card:x.card});if(a==='full')break;left=left.filter(y=>y!==x);guestSave(left);}
     await reload(left.length?'Ekwipunek jest pełny. Mieści 200 kart.':'Karty są już na Twoim koncie.');
    }
   });
  });
  await run(()=>reload(note));
 }
 async function swap(f,mine,theirs){
  const answer=await call('friend_trade',{friend:f.id,my_card:mine.card,their_card:theirs?.card_id??null});
  return answer==='done'?'':(SWAP[answer]||SWAP.changed)(f);
 }
 // One card up close. A friend who already laid a card down swaps at once.
 function openBoxCard(c){
  const on=playerAccount?.active,el=bodyWindow('accountWindow memoryView boxCard',`<div class="bx memoryBox card" role=dialog aria-modal=true aria-label="Karta">${flipCard(c)}
   <p class=mut>Dotknij karty, żeby ją odwrócić.</p><p class=mut>${c.own?'Karta z Twojej kariery':'Karta od: '+esc(c.from)}</p>${on?data.friends.length?`<h3>Wymień się tą kartą</h3><div class=swapWith>${data.friends.map(f=>{const t=data.trades.find(t=>t.id===f.id&&!t.mine);return `<button class="btn ${t?'':'s'}" data-swap="${esc(f.id)}">${esc(f.login)}<small>${t?'da Ci: '+esc(t.card.n)+', '+t.card.ovr+' OVR':'wybierze kartę dla Ciebie'}</small></button>`;}).join('')}</div>`:'<button class=btn data-swap=add>Dodaj znajomego, żeby się wymienić</button>':''}
   <p class=albumNote role=status aria-live=polite></p><button class="btn s" data-set=close>Zamknij</button></div>`);
  let working=false;
  el.addEventListener('click',async e=>{
   e.target.closest('.cardFlip')?.classList.toggle('on');
   const b=e.target.closest('[data-swap]');if(!b||working)return;
   const close=()=>el.querySelector('[data-set=close]').click();
   if(b.dataset.swap==='add'){close();boxView?.querySelector('[data-set=close]').click();open();return;}
   const f=data.friends.find(x=>x.id===b.dataset.swap);if(!f)return;
   working=true;el.querySelectorAll('[data-swap]').forEach(x=>x.disabled=true);
   try{const note=await swap(f,c,data.trades.find(t=>t.id===f.id&&!t.mine));close();openBox(note);}
   catch{el.querySelector('[role=status]').textContent=NO_NET_BOX;el.querySelectorAll('[data-swap]').forEach(x=>x.disabled=false);}
   finally{working=false;}
  });
 }
 // Starting from a friend: which of my cards do I give?
 async function openTrade(f){
  const theirs=data.trades.find(t=>t.id===f.id&&!t.mine);let list=[],picked=null,working=true;
  const el=bodyWindow('accountWindow tradeWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Wymiana kart"><h2>Wymiana z: ${esc(f.login)}</h2>
   ${theirs?`<div class=tradeTheirs><img src="${cardImage(drawn('oferta'+theirs.card_id,theirs.card))}" alt="Karta: ${esc(theirs.card.n)}, ${theirs.card.ovr} OVR"><p>Tę kartę dostaniesz.</p></div>`:''}
   <div class=tradePick><p class=mut>Wczytuję karty…</p></div>
   <p class=albumNote role=status aria-live=polite></p><div class=tradeDo><button class=btn data-trade=send disabled>Wybierz kartę</button><button class="btn s" data-set=close>Zamknij</button></div></div>`),send=el.querySelector('[data-trade=send]'),pick=el.querySelector('.tradePick');
  el.addEventListener('click',async e=>{
   const b=e.target.closest('[data-pick]');if(working)return;
   if(b){picked=+b.dataset.pick;el.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));send.disabled=false;send.textContent=theirs?'Wymień':'Wyślij tę kartę';return;}
   if(!e.target.closest('[data-trade=send]')||picked==null)return;
   working=true;send.disabled=true;
   try{const note=await swap(f,list[picked],theirs);el.querySelector('[data-set=close]').click();document.querySelector('.friendsWindow [data-set=close]')?.click();openBox(note);}
   catch{el.querySelector('[role=status]').textContent=NO_NET_BOX;send.disabled=false;}
   finally{working=false;}
  });
  try{
   list=await boxCards(false);
   pick.innerHTML=list.length?`<p>${theirs?'Którą oddajesz w zamian?':'Którą oddajesz? Zamienicie się, gdy '+esc(f.login)+' wybierze swoją.'}</p><div class=deckGrid>${list.map(boxTile).join('')}</div>`:`<p>${EMPTY_BOX}</p>`;send.hidden=!list.length;watchMemories();
  }catch{pick.innerHTML=`<p class=mi>${NO_NET_BOX}</p>`;send.hidden=true;}
  working=false;
 }
 function box(){
  const on=playerAccount?.active,asks=on?data.trades.filter(t=>!t.mine):[],wait=asks.length+(on?data.deck.fresh:0),n=on?data.deck.all:guestBox().length;
  const small=asks[0]?asks[0].login+' chce wymienić się kartą':wait?'Masz nową kartę':n?'Kart: '+n+(on?' · wymieniaj się ze znajomymi':''):'Karty z zakończonych karier';
  return `<button class="albumLink playerLogin friendsLink boxLink ${wait?'wait':''}" data-a=box><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8.5" y="3" width="11" height="15" rx="2"/><path d="M5.6 6.4 4.3 6.8A1.6 1.6 0 0 0 3.2 8.7l2.7 10.4a1.6 1.6 0 0 0 2 1.1l6.4-1.7M14 7.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></svg>
  <span><b>Ekwipunek</b><small>${esc(small)}</small></span><strong>${wait?`<em>${wait}</em>`:'Otwórz'}</strong></button>`;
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
   if(kind==='trade'){if(f)openTrade(f);return;}
   if(kind==='remove'){ask=id;paint();return;}
   if(kind==='join'){el.querySelector('[data-set=close]').click();join(id);return;}
   if(kind==='enter'){el.querySelector('[data-set=close]').click();if(UI.screen==='game')act('home',{});act('joinnew',{c:UI.room});render();window.scrollTo(0,0);return;}
   run(async()=>{
    if(kind==='later'){forget(id);paint();return;}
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
  const wait=data.invites.length+data.asks.length,n=onlineCount();
  const small=!on?'Zaloguj się, żeby grać ze znajomymi':wait?(data.invites[0]?data.invites[0].login+' zaprasza Cię do pokoju':data.asks[0].login+' chce Cię dodać'):n?data.friends.filter(online).slice(0,3).map(f=>f.login).join(', ')+' · online':data.friends.length?'Nikt nie jest teraz online':'Dodaj znajomych po loginie';
  return `<button class="albumLink playerLogin friendsLink ${wait?'wait':''}" data-a=friends><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20v-1.4A5.6 5.6 0 0 1 8 13h2a5.6 5.6 0 0 1 5.5 5.6V20M16 4.7a3.6 3.6 0 0 1 0 6.6M18.5 13.6a5.6 5.6 0 0 1 3 5V20"/></svg>
  <span><b>Znajomi</b><small>${esc(small)}</small></span><strong>${wait?`<em>${wait}</em>`:on?'Otwórz':'Zaloguj się'}</strong></button>`;
 }
 setInterval(()=>{if(!document.hidden)refresh();},EVERY);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 return {card,open,peek,refresh,box,openBox,keepCard,openKeep,mayKeep};
}
if(accountClient?.auth){
 playerFriends=createFriends(accountClient);
 render();
}
