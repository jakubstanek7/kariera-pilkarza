// Friends of logged-in players. The server shows activity only after both sides agreed.
// Whatever comes from another player is checked here before it is drawn.
function createFriends(sb){
 const ONLINE=150,EVERY=60000,empty=()=>({owner:null,friends:[],asks:[],sent:[],invites:[],trades:[],deck:{all:0,fresh:0,last:0,gift:''},ready:false,error:false});
 let data=empty(),busy=null,modal=null,ask=null;const seen=new Set();
 const text=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,top)=>Math.min(top,Math.max(0,Math.round(Number(v)||0)));
 const online=f=>f.ago!=null&&f.ago<ONLINE,onlineCount=()=>data.friends.filter(online).length;
 async function call(name,args){
  const {data:out,error}=await sb.rpc(name,args).abortSignal(AbortSignal.timeout(12000));
  if(error)throw error;return out;
 }
 // A card as it travels: enough to draw it again on another device.
 // The server takes cards up to 1536 bytes and writes a space after every comma and colon.
 const TOP_BACK=1000,weigh=o=>{const s=JSON.stringify(o);return new TextEncoder().encode(s).length+s.split(/[,:]/).length;};
 // The back: trophies with their seasons and the clubs. The least important lines go first when it gets too long.
 function packedBack(b){
  if(!b)return null;
  const out={l:b.line,w:b.won.map(w=>[w.t,w.y,...(w.i&&trophyArt(w.t,w.i)!==trophyArt(w.t)?[w.i]:[])]),...(b.clubs?{k:b.clubs.slice()}:{})},all=out.w.length;
  while(weigh(out)>TOP_BACK&&(out.w.length>10||out.k?.length))out.w.length>10?out.w.pop():out.k.shift();
  while(weigh(out)>TOP_BACK&&out.w.length)out.w.pop();
  if(out.w.length<all)out.m=all-out.w.length;
  return out;
 }
 const packed=c=>({...(c.back?{b:packedBack(c.back)}:{}),...(c.pose?{p:c.pose,q:c.nth||0}:{}),...(c.hat?{h:Number(c.hat)}:{}),...(c.ed?{e:c.ed}:{}),kind:c.kind,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,num:c.who.number,cut:Object.hasOwn(CUTS,c.who.look.hair)?c.who.look.hair:null});
 const year=v=>Number.isInteger(v)&&v>=2000&&v<2200;
 function cleanBack(b){
  if(!b||typeof b!=='object'||!Array.isArray(b.w))return null;
  return {l:text(b.l,80),m:num(b.m,99),w:b.w.slice(0,40).filter(w=>Array.isArray(w)&&text(w[0],80)&&Array.isArray(w[1])).map(w=>[text(w[0],80),w[1].filter(year).slice(0,40),text(w[2],4)]),
   k:(Array.isArray(b.k)?b.k:[]).slice(0,30).filter(k=>Array.isArray(k)&&text(k[0],40)&&year(k[1])&&year(k[2])).map(k=>[text(k[0],40),k[1],k[2]])};
 }
 function cleanCard(c){
  if(!c||typeof c!=='object'||!Object.hasOwn(CARD_KINDS,c.kind)||!Array.isArray(c.stats))return null;
  return {b:cleanBack(c.b),...(typeof c.p==='string'&&Object.hasOwn(POSES,c.p)?{p:c.p,q:num(c.q,99)}:{}),h:[1,2,3,4].includes(c.h)?c.h:false,e:typeof c.e==='string'&&Object.hasOwn(EDITIONS,c.e)?c.e:'',kind:c.kind,club:text(c.club,40),ovr:num(c.ovr,99),foot:text(c.foot,16),num:cleanNumber(c.num),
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
 // Cards from before the poses get one that never changes either.
 function drawn(id,c,n=c.n,pos=c.pos){
  const nth=c.p?c.q:c.kind==='legend'?num(c.stats.find(([,label])=>label==='Złote Piłki')?.[0],99):0;
  return {id,y:0,kind:c.kind,name:n,pos,club:c.club,ovr:c.ovr,foot:c.foot,stats:c.stats,back:backOf(c),nth,hat:c.h,ed:c.e||'',pose:c.kind!=='super'&&c.p||cardPose(c.kind,pos,n,parseInt(c.foot)||0,nth,true),who:person(n,{you:false,pos,club:c.club,num:c.num,cut:c.cut})};
 }
 // What friends see: the player, the club and the newest card.
 function myStatus(){
  if(!G?.p)return null;
  const i=G.hist.findLastIndex(h=>h.m>0),c=G.phase==='retired'?legendCard():i<0?null:seasonCard(i);
  const l=G.manager?.league;
  const place=l?.results.length?ManagerLeague.table(l).findIndex(t=>t.id===l.cid)+1:0;
  return {n:G.p.name,pos:G.p.pos,club:l?l.clubs[l.cid].name:clubOf().name,ovr:G.p.ovr,y:l?.year||G.year,age:G.p.age,number:G.p.clubNum||G.p.num,end:!l&&G.phase==='retired',room:l?!!G.manager.online:!!G.wcode,
   ...(l?{coach:true,place}:{}),
   ...(c?{card:packed(c)}:{})};
 }
 function cleanStatus(s){
  if(!s||typeof s!=='object'||!text(s.n,24)||!Object.hasOwn(POS,s.pos))return null;
  const out={n:text(s.n,24),pos:s.pos,club:text(s.club,40),ovr:num(s.ovr,99),y:num(s.y,2200),age:num(s.age,60),end:!!s.end,room:!!s.room,coach:s.coach===true,place:num(s.place,99),number:num(s.number,99)},card=cleanCard(s.card);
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
     trades:people(raw.trades).map(t=>({id:t.id,login:t.login,mine:!!t.mine,card_id:t.card_id,card:cleanTrade(t.card),want_id:t.want_id,want:cleanTrade(t.want)})).filter(t=>t.card&&t.want&&Number.isSafeInteger(t.card_id)&&Number.isSafeInteger(t.want_id)),
     deck:{all:num(raw.deck?.all,999),fresh:num(raw.deck?.fresh,999),last:num(raw.deck?.last,9e15),gift:/^[a-z0-9_-]{3,24}$/.test(text(raw.deck?.gift,24))?raw.deck.gift:''}};
   }catch{if(data.owner===owner)data.error=true;}
   finally{busy=null;}
   redraw();
  })();
 }
 function redraw(){
  if(UI.screen==='home'||UI.screen==='game'&&UI.tab==='rank')render();else peek();
  if(modal?.isConnected)paint();
  paintParty();
  const table=boxView?.isConnected&&boxView.querySelector('.boxTrades');if(table)table.innerHTML=data.trades.map(tradeRow).join('');
 }
 const since=s=>s==null?'jeszcze nie grał w tej wersji':s<3600?'ostatnio '+Math.max(3,Math.round(s/60))+' min temu':s<86400?'ostatnio '+Math.round(s/3600)+' godz. temu':'ostatnio '+(s<172800?'wczoraj':Math.round(s/86400)+' dni temu');
 let filter='all',expanded=null;
 const ordered=()=>[...data.friends].sort((a,b)=>online(b)-online(a)||(a.ago??Infinity)-(b.ago??Infinity)||a.login.localeCompare(b.login,'pl'));
 function jersey(f){
  const n=textHash(f.login),[a,b]=[['#a4e7ff','#225395'],['#ffb18e','#a33548'],['#c8ffa1','#137362'],['#e1caff','#6441a2'],['#ffe28a','#ac531e']][n%5];
  return `<svg class=frKit viewBox="0 0 52 48" aria-hidden="true">
   <path fill="${b}" d="M17 3 2 11l5 13 7-3v23h24V21l7 3 5-13-15-8z"/>
   <path fill="${a}" d="M17 3 3 11l4 10 8-4v24h22V17l8 4 4-10L35 3q-9 10-18 0"/>
   <path fill="${b}" d="M15 5 9 8l6 10V5m22 0 6 3-6 10V5M20 14h12v2H20z"/>
   <text x="26" y="34" text-anchor="middle" fill="#121d2b" font-size="16" font-family="system-ui" font-weight="900">${f.status?.number||n%98+1}</text></svg>`;
 }
 function identity(f){
  const s=f.status,on=online(f);
  return `<span class=frAvatar>${jersey(f)}<i></i></span>
   <span class=frName><b>${esc(f.login)}</b><small>${on?'Online':f.ago==null?'Offline':since(f.ago)}</small></span>
   ${s?`<span class=frRating><b>${s.coach?s.place?s.place+'.':'–':s.ovr}</b><small>${s.coach?'Miejsce':'OVR'}</small></span>`:''}`;
 }
 const status=f=>{
  const s=f.status;
  if(!s)return online(f)?'Wybiera karierę':'';
  return [s.coach?'Menadżer':esc(s.n),esc(s.club),s.end?'Koniec kariery':sy(s.y),s.room&&!s.end?'W pokoju':''].filter(Boolean).join(' · ');
 };
 const control=(k,f,t,c='')=>`<button class="frButton ${c}" data-friend=${k} data-id="${esc(f.id)}">${t}</button>`;
 const inviteButton=(f,code)=>wasInvited(f.id,code)?`<button class="frButton sent" disabled>${ic('check',16)} Wysłano</button>`:control('invite',f,'Zaproś','primary');
 function row(f,code){
  const id=esc(f.id),more=expanded===f.id;
  return `<li class="frPlayer ${online(f)?'here':''}">
   <div class=frTop><button class=frWho data-friend=more data-id="${id}" aria-expanded="${more}">${identity(f)}</button>
    ${inviteButton(f,code)}
    <button class=frMore data-friend=more data-id="${id}" aria-label="Opcje · ${esc(f.login)}" aria-expanded="${more}">${ic('down',17)}</button></div>
   ${status(f)?`<p class=frActivity>${status(f)}</p>`:''}
   ${more?`<div class=frTools>${ask===f.id?`<p>Usunąć ${esc(f.login)} ze znajomych?</p>${control('cancel',f,'Anuluj')}${control('gone',f,'Tak, usuń','danger')}`:
    (f.status?.card?control('card',f,ic('file',16)+' Karta'):'')+control('trade',f,ic('compare',16)+' Wymień lub podaruj')+control('remove',f,'Usuń','danger')}</div>`:''}
   </li>`;
 }
 const header=(name,who)=>`<header class=frHead><div><h2>${name}</h2>${who}</div><button data-set=close aria-label="Zamknij"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l12 12M4 16 16 4"/></svg></button></header>`;
 const inviteRow=i=>`<div class=invite><b>${esc(i.login)} zaprasza Cię do pokoju</b><p class=mut>Stworzysz nowego zawodnika i zagracie w jednym świecie.</p><div class=row><button class=btn data-friend=join data-id="${esc(i.id)}">Dołącz</button><button class="btn s" data-friend=later data-id="${esc(i.id)}">Nie teraz</button></div></div>`;
 // An offer always shows both cards, seen from my side.
 const offerCard=(t,part)=>drawn('oferta'+t[part+'_id'],t[part]);
 const offerSide=(t,part,label)=>{const c=offerCard(t,part);return `<button class=swapSide data-look=${part} data-id="${esc(t.id)}" aria-label="${esc(label+': '+c.name+', '+c.ovr+' OVR. Powiększ')}"><img src="${cardImage(c)}" alt=""><b>${label}</b></button>`;};
 const tradeRow=t=>`<div class="invite swapOffer ${t.mine?'mine':''}"><b>${t.mine?'Czekasz na odpowiedź: '+esc(t.login):esc(t.login)+' proponuje wymianę'}</b>
  <div class=swapTable>${offerSide(t,t.mine?'card':'want','Oddajesz')}<i aria-hidden=true>⇄</i>${offerSide(t,t.mine?'want':'card','Dostajesz')}</div>
  <div class=row>${t.mine?`<button class="btn s" data-friend=untrade data-id="${esc(t.id)}">Cofnij propozycję</button>`:`<button class=btn data-friend=accept data-id="${esc(t.id)}">Zgadzam się</button><button class="btn s" data-friend=trade data-id="${esc(t.id)}">Zaproponuj inaczej</button><button class="btn s" data-friend=untrade data-id="${esc(t.id)}">Nie, dzięki</button>`}</div></div>`;
 function body(){
  const incoming=data.invites.length+data.asks.length;
  const code=UI.lobby?.code||(UI.screen==='game'&&G?.wcode&&G.year<2030&&G.phase!=='retired'?G.wcode:UI.room);
  const showRequests=filter!=='online',list=filter==='requests'?[]:ordered().filter(f=>filter!=='online'||online(f));
  const options=[['all','Wszyscy',data.friends.length],['online','Online',onlineCount()],['requests','Zaproszenia',incoming+data.sent.length]];
  const requests=data.invites.map(inviteRow).join('')+data.asks.map(p=>`<div class=invite><b>${esc(p.login)} chce dodać Cię do znajomych</b><div class=row><button class=btn data-friend=yes data-id="${esc(p.id)}">Przyjmij</button><button class="btn s" data-friend=no data-id="${esc(p.id)}">Odrzuć</button></div></div>`).join('');
  const pending=data.sent.map(p=>`<div class=friendSent><span>${esc(p.login)} · czeka na odpowiedź</span><button class="btn s sm" data-friend=no data-id="${esc(p.id)}">Cofnij</button></div>`).join('');
  const empty=filter==='online'?'Nikt ze znajomych teraz nie gra.':filter==='requests'?'Brak oczekujących zaproszeń.':'Dodaj pierwszego znajomego po loginie. Potem możecie zagrać w jednym pokoju lub wymienić się kartami.';
  return `<div class=frFilters>${options.map(([k,t,n])=>`<button data-friend=filter data-id=${k} aria-pressed="${filter===k}">${t} <b>${n}</b></button>`).join('')}</div>
    ${data.error?'<p class=mi>Nie udało się pobrać listy. Sprawdź internet.</p>':data.ready?'':'<p class=mut>Wczytuję znajomych…</p>'}
    ${showRequests?requests:''}
    ${list.length?`<ul class=friendList>${list.map(f=>row(f,code)).join('')}</ul>`:data.ready&&(!showRequests||!requests&&!pending)?`<div class=frEmpty>${ic('user',28)}<p>${empty}</p></div>`:''}
    ${showRequests?pending:''}`;
 }
 function paint(){const el=modal.querySelector('.friendBody');if(el)el.innerHTML=body();}
 const note=t=>{const el=modal?.querySelector('[role=status]');if(el)el.textContent=t;};
 const ADDED={sent:'Zaproszenie wysłane. Pojawi się na liście, gdy znajomy je przyjmie.',accepted:'Gotowe, jesteście znajomymi!',already:'Ten gracz jest już na Twojej liście.',self:'To Twój własny login.',missing:'Nie ma gracza o takim loginie.',limit:'Za dużo prób. Spróbuj za godzinę.',full:'Lista znajomych jest pełna.'};
 // The room of the running career while it still takes players, otherwise a fresh one.
 async function room(){
  if(UI.screen==='lobby'&&UI.lobby)return UI.lobby.code;
  if(G?.wcode&&UI.screen==='game'&&G.year<2030&&G.phase!=='retired')return G.wcode;
  if(!UI.room)await createRoom();
  return UI.room;
 }
 // ----- Zaproszenia prosto z pokoju -----
 const invited=new Map(),INVITE_TIME=30*60000;let party=null;
 const wasInvited=(id,code)=>!!code&&Date.now()-(invited.get(code+'|'+id)||0)<INVITE_TIME;
 function partyBody(){
  const list=ordered();
  return `${data.error?'<p class=mi>Nie udało się pobrać listy. Sprawdź internet.</p>':data.ready?'':'<p class=mut>Wczytuję znajomych…</p>'}
   ${data.ready&&!list.length?'<p class=mut>Dodaj znajomego po loginie lub wyślij link do pokoju.</p><button class=btn data-friend=add>Dodaj znajomego</button>':''}
   ${list.length?`<ul class=friendList>${list.map(f=>`<li class="frPlayer ${online(f)?'here':''}"><div class=frTop><div class=frWho>${identity(f)}</div>${inviteButton(f,party.code)}</div>${wasInvited(f.id,party.code)?'<p class=frActivity>Zaproszenie wysłane</p>':status(f)?`<p class=frActivity>${status(f)}</p>`:''}</li>`).join('')}</ul>`:''}`;
 }
 function paintParty(say){
  if(!party?.el.isConnected)return;
  party.el.querySelector('.friendBody').innerHTML=partyBody();if(say!=null)party.el.querySelector('[role=status]').textContent=say;
 }
 function openParty(code){
  if(!code||document.querySelector('.partyWindow'))return;
  if(!playerAccount?.active){playerAccount?.open();return;}
  closeBar();party={code,el:null};
  const el=party.el=bodyWindow('accountWindow partyWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Zaproś do pokoju">${header('Zaproś do gry','<span>Pokój · '+esc(code)+'</span>')}
   <p class=mut>Zaproszenie dotrze w ciągu minuty. Znajomy ma 30 minut na dołączenie.</p><p class=albumNote role=status aria-live=polite></p><div class=friendBody>${partyBody()}</div>
   <button class="btn s" data-friend=link>Wyślij link do pokoju</button></div>`);
  let working=false;
  el.addEventListener('click',async e=>{
   const b=e.target.closest('[data-friend]');if(!b||working)return;const kind=b.dataset.friend,id=b.dataset.id;
   if(kind==='link'){shareLink(code);return;}
   if(kind==='add'){el.querySelector('[data-set=close]').click();open();return;}
   if(kind!=='invite')return;
   working=true;b.disabled=true;let say='Nie udało się wysłać zaproszenia. Sprawdź internet i spróbuj ponownie.';
   try{if(await call('friend_invite',{friend:id,room_code:code})){invited.set(code+'|'+id,Date.now());say=(data.friends.find(f=>f.id===id)?.login||'Znajomy')+' ma Twoje zaproszenie.';}}catch{}
   working=false;if(party.el===el)paintParty(say);
  });
  refresh();
 }
 // The button for every place that shows a room. In a running career only while the room still takes players.
 const partyButton=(code,style='')=>`<button class="btn ${style}" data-a=party data-c="${esc(code)}">Zaproś znajomych</button>`;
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
 // Rare cards are chosen like all others. Those that an earlier version put into the box by itself are not offered again.
 const inBox=c=>c.kind==='tree'?!!G.tree?.kept:c.kind==='elite'&&!!G.superKept?.includes(c.y);
 const keepable=()=>G?.phase==='retired'&&G.career?cardList().filter(c=>!inBox(c)):[],keptIds=()=>G?.kept||[];
 const mayKeep=()=>keepable().length>keptIds().length&&keptIds().length<KEEP;
 // One card at a time, so a lost connection never loses the whole choice.
 async function keep(list){
  const g=G,id=career();
  for(const c of list){
   // A card taken during the holiday keeps its hat for good.
   const card={n:c.name,pos:c.pos,...packed(c)};let answer='kept';
   if(playerAccount?.active)answer=await call('friend_keep_card',{career_id:id,key:c.id,new_card:card});
   else{const all=guestBox();if(!all.some(x=>x.career===id&&x.key===c.id)){if(all.filter(x=>x.career===id).length>=KEEP)answer='limit';else guestSave([{career:id,key:c.id,card},...all]);}}
   if(answer!=='kept')return answer;
   if(!(g.kept??=[]).includes(c.id))g.kept.push(c.id);
   if(G===g)save();
  }
  return 'kept';
 }
 // A prize goes straight to the box, next to the one card of the career.
 async function saveCard(id,c){
  const card={n:c.name,pos:c.pos,...packed(c)};
  if(playerAccount?.active)return call('friend_keep_card',{career_id:id,key:c.id,new_card:card});
  const all=guestBox();if(!all.some(x=>x.career===id))guestSave([{career:id,key:c.id,card},...all]);return 'kept';
 }
 function keepCard(){
  const all=keepable();if(!all.length)return '';
  const mine=all.filter(c=>keptIds().includes(c.id));
  return `<section class="card keepCards"><h3>Karta do ekwipunku</h3>${mine.length?`<div class=keptRow>${mine.map(c=>`<img src="${cardImage(c)}" alt="${esc(c.name+', '+c.ovr+' OVR, '+c.foot)}">`).join('')}</div>`:''}
   <p>${mayKeep()?'Wybierz jedną kartę z tej kariery. Zostanie z Tobą w menu głównym i możesz wymienić ją ze znajomym.':'Czeka w albumie w menu głównym. Tam wymienisz ją ze znajomym.'}</p>${mayKeep()?'<button class=btn data-a=keep>Wybierz kartę</button>':''}</section>`;
 }
 // What a card would add to the album: a new kind, a new edition or one more of the same.
 function albumMark(c,box){
  const same=box.filter(x=>x.kind===c.kind).length;
  if(!same)return ['new','Nie masz'];
  if(c.ed&&!box.some(x=>x.ed===c.ed))return ['new','Nowa edycja'];
  return ['have',same>1?'Masz ×'+same:'Masz'];
 }
 function openKeep(leaving=false){
  const list=keepable(),had=keptIds(),room=KEEP-had.length,picked=new Set();let working=false;
  const el=bodyWindow('accountWindow tradeWindow keepWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Karta do ekwipunku"><h2>Karta do ekwipunku</h2>
   <p>${leaving?'Zanim zaczniesz nową karierę, możesz zabrać ':'Możesz zabrać '}jedną kartę. Reszta zniknie razem z tą karierą.</p>
   <p class=keepInfo role=status aria-live=polite>Sprawdzam, które karty już masz…</p>
   <div class=deckGrid>${list.map((c,i)=>had.includes(c.id)?tile(c,i,'<small><b>W ekwipunku</b></small>').replace('<button','<button disabled'):tile(c,i)).join('')}</div>
   <p class=albumNote role=status aria-live=polite></p><div class=tradeDo><button class=btn data-keep=save disabled>Wybierz kartę</button>${leaving?'<button class="btn s" data-keep=leave>Nie zabieram, nowa kariera</button>':''}<button class="btn s" data-set=close>Zamknij</button></div></div>`),send=el.querySelector('[data-keep=save]');
  watchMemories();
  boxCards(false).then(box=>{
   let fresh=0;
   list.forEach((c,i)=>{if(had.includes(c.id))return;const [kind,text]=albumMark(c,box);if(kind==='new')fresh++;
    const b=el.querySelector(`[data-pick="${i}"]`);b?.classList.add(kind);b?.insertAdjacentHTML('beforeend',`<small class=keepMark><b>${text}</b></small>`);});
   el.querySelector('.keepInfo').textContent=fresh?'Karty, których nie masz w ekwipunku: '+fresh+' z '+list.length+'.':'Wszystkie te karty masz już w ekwipunku.';
  }).catch(()=>{el.querySelector('.keepInfo').textContent='Nie udało się sprawdzić ekwipunku. Kartę i tak możesz wybrać.';});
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
  return (Array.isArray(raw)?raw:[]).filter(r=>r&&Number.isSafeInteger(r.id)&&/^[a-z0-9_-]{3,24}$/.test(r.login)).map(r=>{const c=cleanTrade(r.card);return c&&{...drawn('ekw'+r.id,c),card:r.id,from:r.login,own:!!r.own,gift:!!r.gift,fresh:!!r.fresh,offered:!!r.offered};}).filter(Boolean);
 }
 const boxTile=(c,i)=>tile(c,i,c.offered?'<small><b>Już w propozycji</b></small>':'');
 const NO_NET_BOX='Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.',EMPTY_BOX='Ekwipunek jest pusty. Gdy skończysz karierę, zabierzesz z niej jedną kartę.';
 const SWAP={sent:f=>'Propozycja wysłana. '+f.login+' zobaczy obie karty i zdecyduje.',gift:f=>'Karta poleciała do gracza '+f.login+' jako prezent.',changed:f=>f.login+' ma już dla Ciebie inną propozycję. Spójrz na nią.',gone:()=>'Tej karty nie masz już w ekwipunku.',taken:f=>f.login+' nie ma już tej karty. Wybierz inną.',missing:()=>'Tego gracza nie ma już wśród znajomych.',full:f=>f.login+' ma pełny ekwipunek.'};
 // ----- Album: jedna kieszonka na każdy rodzaj karty -----
 const ALBUM=[['Trofea',['gold','elite','super','world','triple','cl','euro','champion','el','ecl','cup','low']],['Zdjęcia',['fworld','feuro','fcl','ftitle','feuropa','fcup','flow','lworld','leuro','lcl']],['Wyczyny',['immortal','perfect','goals','assists','wall','wonder','king','best','xi']],['Wyjątkowe',['legend','record','story','home','saviour','sig','curse','loyal','week']],['Eventowe',['tree','nye','piccolo','dance','sparkler','sleigh','sunrise','ice','king','nyecrown','rocket']],['Sezony',['diamond','goldish','silver','bronze','debut','transfer','iron','veteran','rough','trick','derbyking','late','skipper']],['Obrońcy i bramkarze',['bricks','spider','goalline','rearguard']],['Edycje',Object.keys(EDITIONS).map(id=>'e:'+id)]],SLOTS=ALBUM.reduce((n,[,k])=>n+k.length,0);
 const fits=(c,kind)=>kind.startsWith('e:')?c.ed===kind.slice(2):c.kind===kind,stack=kind=>boxList.filter(c=>fits(c,kind)).sort((a,b)=>b.fresh-a.fresh||b.ovr-a.ovr);
 let boxView=null,boxList=[],boxPage=0,boxTurn='';
 // Withdrawn cards stay in the album, but nobody new will get them.
 const limitTag=kind=>kind==='tree'||kind==='e:retro'||Object.hasOwn(LIMITED_POSE,kind)?'<u class=limitTag>LIMITED</u>':'';
 function pocket(kind){
  const all=stack(kind),c=all[0],name=(EDITIONS[kind.slice(2)]||CARD_KINDS[kind])[0],label=name.replace('Sylwestrowa','Sylwes&shy;trowa');
  if(!c)return `<div class="cardSlot lack"><svg viewBox="0 0 360 504" aria-hidden=true><path d="${CARD_SHAPE}"/></svg><span>${kind==='tree'||kind==='rocket'?'???':label}</span>${limitTag(kind)}</div>`;
  const tag=all.some(x=>x.fresh)?'Nowa':all.some(x=>x.offered)?'W propozycji':'';
  return `<button class="cardSlot mem card ${all.length>1?'many':''}" data-kind=${kind}><img ${memoryPicture('card',c)} alt="${esc(name+': '+c.name+', '+c.ovr+' OVR'+(all.length>1?', kart: '+all.length:''))}">${all.length>1?`<em aria-hidden=true>×${all.length}</em>`:''}${tag?`<b>${tag}</b>`:''}<span>${label}</span>${limitTag(kind)}</button>`;
 }
 function albumBook(){
  const [name,kinds]=ALBUM[boxPage],has=list=>list.filter(k=>boxList.some(c=>fits(c,k))).length,have=has(kinds),all=has(ALBUM.flatMap(([,k])=>k));
  return `<div class=binder><div class=binderTabs role=tablist aria-label="Strony albumu">${ALBUM.map(([n,k],i)=>`<button role=tab aria-selected=${i===boxPage} data-page=${i}>${n}<small>${has(k)}/${k.length}</small></button>`).join('')}</div>
   <section class="binderPage ${boxTurn}"><header><h3>${name}</h3><span>${have===kinds.length?'Komplet!':have+' z '+kinds.length}</span></header><div class=cardSlots>${kinds.map(pocket).join('')}</div></section>
   <p>Zebrane rodzaje: <b>${all} z ${SLOTS}</b> · wszystkich kart: <b>${boxList.length}</b></p></div>`;
 }
 function boxBody(note=''){
  const on=playerAccount?.active,guest=on?guestBox().length:0,fresh=boxList.find(c=>c.fresh);
  return `${fresh?`<div class="memoryBox cardReveal"><div class=revealStage><div class=cardTurn><span class=cardFront><img src="${cardImage(fresh,2)}" alt="${esc(fresh.name+', '+fresh.ovr+' OVR')}"></span><div class="cardBack plain" style="--a:${cardTheme(fresh)[1][0]};--b:${cardTheme(fresh)[1][1]}"><b>${fresh.gift?'🎁':'?'}</b></div></div></div><p>${fresh.gift?'Prezent od':'Z wymiany od'}: <b>${esc(fresh.from)}</b></p></div>`:''}
   <p class=albumNote role=status aria-live=polite>${esc(note)}</p>
   <div class=boxTrades>${data.trades.map(tradeRow).join('')}</div>
   ${guest?`<div class=invite><b>Karty zapisane bez konta: ${guest}</b><p class=mut>Przenieś je na konto, żeby móc się nimi wymieniać.</p><button class=btn data-friend=import>Przenieś na konto</button></div>`:''}
   ${albumBook()}
   <p class=mut>${boxList.length?'Dotknij karty, żeby ją obejrzeć'+(on?', wymienić albo podarować':'')+'.':EMPTY_BOX}</p>
   ${on?'':'<button class=btn data-friend=login>Zaloguj się, żeby wymieniać karty</button>'}`;
 }
 function paintBox(note){if(!boxView?.isConnected)return;const el=boxView.querySelector('.friendBody');el.innerHTML=boxBody(note??el.querySelector('[role=status]')?.textContent);boxTurn='';watchMemories();}
 function turnPage(i){
  if(i===boxPage||!ALBUM[i])return;boxTurn=i>boxPage?'next':'prev';boxPage=i;
  const el=boxView.querySelector('.binder');el.outerHTML=albumBook();boxTurn='';boxView.querySelector('.binderTabs [aria-selected=true]').focus({preventScroll:true});watchMemories();
 }
 const look=(id,part)=>{const t=data.trades.find(t=>t.id===id);if(t)openMemory('card','',offerCard(t,part));};
 async function openBox(note=''){
  boxView?.querySelector('[data-set=close]')?.click();boxList=[];closeBar();
  const el=boxView=bodyWindow('accountWindow deckWindow boxWindow','<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Ekwipunek"><h2>Ekwipunek</h2><div class=friendBody><p class=mut>Wczytuję karty…</p></div><button class="btn s" data-set=close>Zamknij</button></div>');
  let working=false;
  const reload=async note=>{boxList=await boxCards(true);const fresh=boxList.find(c=>c.fresh);{const has=ALBUM.map(([,k])=>k.some(kind=>fresh?fits(fresh,kind):boxList.some(c=>fits(c,kind))));if(!has[boxPage])boxPage=Math.max(0,has.indexOf(true));}if(busy)await busy;await refresh();if(boxView===el)paintBox(note);};
  const run=async f=>{if(working)return;working=true;el.setAttribute('aria-busy','true');try{await f();}catch{boxView===el&&(boxList.length?paintBox(NO_NET_BOX):el.querySelector('.friendBody').innerHTML=`<p class=mi role=status>${NO_NET_BOX}</p>`);}finally{working=false;el.removeAttribute('aria-busy');}};
  el.addEventListener('click',e=>{
   const p=e.target.closest('[data-kind]'),b=e.target.closest('[data-friend]'),page=e.target.closest('[data-page]'),l=e.target.closest('[data-look]');
   if(p){openBoxCard(stack(p.dataset.kind));return;}
   if(page){turnPage(+page.dataset.page);return;}
   if(l){look(l.dataset.id,l.dataset.look);return;}
   if(!b)return;const id=b.dataset.id,kind=b.dataset.friend;
   if(kind==='login'){el.querySelector('[data-set=close]').click();playerAccount?.open();return;}
   if(kind==='trade'){const f=data.friends.find(x=>x.id===id);if(f)openTrade(f);return;}
   run(async()=>{
    if(kind==='untrade'){await call('friend_trade_cancel',{friend:id});await reload('');}
    if(kind==='accept'){
     const t=data.trades.find(t=>t.id===id&&!t.mine);if(!t)return;
     const answer=await call('friend_accept',{friend:id,my_card:t.want_id,their_card:t.card_id});
     await reload(answer==='done'?'':answer==='missing'?SWAP.missing():'Ta propozycja jest już nieaktualna.');el.scrollTop=0;
    }
    if(kind==='import'){
     let left=guestBox();
     for(const x of left){const a=await call('friend_keep_card',{career_id:x.career,key:x.key,new_card:x.card});if(a==='full')break;left=left.filter(y=>y!==x);guestSave(left);}
     await reload(left.length?'Ekwipunek jest pełny. Mieści 200 kart.':'Karty są już na Twoim koncie.');
    }
   });
  });
  // The pages also turn with a finger.
  let from=null;el.addEventListener('pointerdown',e=>{from=e.target.closest('.binderPage')?[e.clientX,e.clientY]:null;});
  el.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(from&&Math.abs(t.clientX-from[0])>60&&Math.abs(t.clientY-from[1])<50){e.preventDefault();turnPage(boxPage+(t.clientX<from[0]?1:-1));}from=null;});
  await run(()=>reload(note));
 }
 // One pocket up close: every card of that kind, and the friends it can go to.
 function openBoxCard(list){
  if(!list.length)return;
  const on=playerAccount?.active;let i=0;
  const body=()=>{const c=list[i];return `<div class="bx memoryBox card" role=dialog aria-modal=true aria-label="Karta">${flipCard(c)}
   ${list.length>1?`<div class=memNav><button class="btn s" data-set=prev aria-label="Poprzednia" ${i?'':'disabled'}>‹</button><span>${i+1} z ${list.length}</span><button class="btn s" data-set=next aria-label="Następna" ${i<list.length-1?'':'disabled'}>›</button></div>`:''}
   <p class=mut>${c.own?'Karta z Twojej kariery.':'Od gracza '+esc(c.from)+'.'} Dotknij, żeby odwrócić.</p>${on?data.friends.length?`<h3>Wymień albo podaruj</h3><div class=swapWith>${data.friends.map(f=>`<button class="btn s" data-swap="${esc(f.id)}">${esc(f.login)}</button>`).join('')}</div>`:'<button class=btn data-swap=add>Dodaj znajomego, żeby się wymienić</button>':''}
   <button class="btn s" data-set=close>Zamknij</button></div>`;};
  const el=bodyWindow('accountWindow memoryView boxCard',body());
  el.addEventListener('click',e=>{
   const id=e.target.closest('[data-set]')?.dataset.set,b=e.target.closest('[data-swap]');
   if(id==='flip')el.querySelector('.cardFlip').classList.toggle('on');
   if(id==='prev'||id==='next'){i=clamp(i+(id==='next'?1:-1),0,list.length-1);el.innerHTML=body();el.querySelector(`[data-set=${id}]:not(:disabled)`)?.focus({preventScroll:true});}
   if(!b)return;el.querySelector('[data-set=close]').click();
   if(b.dataset.swap==='add'){boxView?.querySelector('[data-set=close]')?.click();open();return;}
   const f=data.friends.find(x=>x.id===b.dataset.swap);if(f)openTrade(f,list[i].card);
  });
 }
 // The table: my card on the left, the friend's on the right. Without a card on the right it is a present.
 async function openTrade(f,start=null){
  const offer=data.trades.find(t=>t.id===f.id&&!t.mine),lists={give:[],get:[]},picked={give:null,get:null};let side='give',working=true,sure=false,ready=false,say='';
  const el=bodyWindow('accountWindow tradeWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Wymiana kart"><h2>Wymiana z: ${esc(f.login)}</h2><div class=tradeBody><p class=mut>Wczytuję karty…</p></div><button class="btn s" data-set=close>Zamknij</button></div>`),main=el.querySelector('.tradeBody');
  const slot=(id,label)=>{const c=picked[id];return `<button class="swapSide ${c?'':'empty'}" data-side=${id} aria-pressed=${side===id} aria-label="${esc(label+': '+(c?c.name+', '+c.ovr+' OVR':'jeszcze nic'))}">${c?`<img src="${cardImage(c)}" alt="">`:`<svg viewBox="0 0 360 504" aria-hidden=true><path d="${CARD_SHAPE}"/><path d="M180 200V300M130 250H230"/></svg>`}<b>${label}</b></button>`;};
  const paint=()=>{
   const list=lists[side],mine=side==='give';
   main.innerHTML=`<div class=swapTable>${slot('give','Oddajesz')}<i aria-hidden=true>⇄</i>${slot('get','Dostajesz')}</div>
    <p class=albumNote role=status aria-live=polite>${esc(say)}</p>
    <div class=tradeDo>${picked.give&&picked.get?'<button class=btn data-trade=send>Wyślij propozycję</button>':picked.give?`<button class="btn ${sure?'':'s'}" data-trade=gift>${sure?'Tak, oddaję za darmo':'Podaruj tę kartę'}</button>`:''}</div>
    <h3>${mine?'Twoje karty':'Karty gracza '+esc(f.login)}</h3><p class=mut>${!list.length?mine?EMPTY_BOX:esc(f.login)+' nie ma jeszcze kart. Możesz podarować swoją.':mine?'Którą oddajesz?':'Którą chcesz w zamian?'}</p>
    <div class=deckGrid>${list.map((c,i)=>boxTile(c,i).replace('aria-pressed=false','aria-pressed='+(c===picked[side]))).join('')}</div>`;
   watchMemories();
  };
  el.addEventListener('click',async e=>{
   if(working||!ready)return;
   const card=e.target.closest('[data-pick]'),place=e.target.closest('[data-side]'),b=e.target.closest('[data-trade]');
   if(card){const c=lists[side][+card.dataset.pick];picked[side]=picked[side]===c?null:c;sure=false;say='';if(side==='give'&&picked.give&&!picked.get)side='get';paint();if(picked.give&&picked.get)el.scrollTop=0;return;}
   if(place){side=place.dataset.side;sure=false;paint();return;}
   if(!b)return;
   const gift=b.dataset.trade==='gift';if(gift&&!sure){sure=true;paint();return;}
   working=true;b.disabled=true;let answer='net';
   try{answer=await call(...(gift?['friend_gift',{friend:f.id,my_card:picked.give.card}]:['friend_offer',{friend:f.id,my_card:picked.give.card,their_card:picked.get.card,seen:offer?.card_id??null}]));}catch{}
   working=false;
   if(answer==='net'||answer==='full'){say=answer==='net'?NO_NET_BOX:SWAP.full(f);sure=false;paint();return;}
   el.querySelector('[data-set=close]').click();document.querySelector('.friendsWindow [data-set=close]')?.click();openBox((SWAP[answer==='done'?'gift':answer]||SWAP.gone)(f));
  });
  try{
   const [mine,theirs]=await Promise.all([boxCards(false),call('friend_cards',{friend:f.id})]);
   lists.give=mine;lists.get=(Array.isArray(theirs)?theirs:[]).filter(r=>r&&Number.isSafeInteger(r.id)).map(r=>{const c=cleanTrade(r.card);return c&&{...drawn('ekw'+r.id,c),card:r.id};}).filter(Boolean);
   // Answering an offer starts from the cards that are already on the table.
   picked.give=mine.find(c=>c.card===(start??offer?.want_id))||null;picked.get=start==null&&offer?lists.get.find(c=>c.card===offer.card_id)||null:null;
   if(picked.give)side='get';ready=true;paint();
  }catch{main.innerHTML=`<p class=mi role=status>${NO_NET_BOX}</p>`;}
  working=false;
 }
 function box(){
  const on=playerAccount?.active,asks=on?data.trades.filter(t=>!t.mine):[],wait=asks.length+(on?data.deck.fresh:0),n=on?data.deck.all:guestBox().length;
  const small=asks[0]?asks[0].login+' proponuje wymianę':wait?data.deck.gift?data.deck.gift+' ma dla Ciebie prezent':'Masz nową kartę':n?'Album kart: '+n+(on?' · wymieniaj się ze znajomymi':''):'Album kart z zakończonych karier';
  return `<button class="albumLink playerLogin friendsLink boxLink ${wait?'wait':''}" data-a=box><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8.5" y="3" width="11" height="15" rx="2"/><path d="M5.6 6.4 4.3 6.8A1.6 1.6 0 0 0 3.2 8.7l2.7 10.4a1.6 1.6 0 0 0 2 1.1l6.4-1.7M14 7.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></svg>
  <span><b>Ekwipunek</b><small>${esc(small)}</small></span><strong>${wait?`<em>${wait}</em>`:'Otwórz'}</strong></button>`;
 }
 function open(){
  if(document.querySelector('.friendsWindow'))return;
  if(!playerAccount?.active){playerAccount?.open();return;}
  ask=expanded=null;filter='all';closeBar();
  modal=bodyWindow('accountWindow friendsWindow',`<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Znajomi">
   ${header('Znajomi',`<button class=frCopy data-friend=copy aria-label="Kopiuj swój login">@${esc(playerAccount.name)} ${ic('file',14)}</button>`)}
   <form><label><input name=login placeholder="Login znajomego" aria-label="Login znajomego" autocapitalize=none autocomplete=off spellcheck=false required minlength=3 maxlength=24></label><button class=frAdd type=submit>+ Dodaj</button></form>
   <p class=albumNote role=status aria-live=polite></p><div class=friendBody>${body()}</div>
   <p class=mut>Tylko znajomi widzą, kiedy grasz.</p></div>`);
  const el=modal;let working=false;
  const run=async f=>{if(working)return;working=true;el.setAttribute('aria-busy','true');try{await f();}catch{note('Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.');}finally{working=false;el.removeAttribute('aria-busy');}};
  const fresh=async()=>{if(busy)await busy;await refresh();};
  el.addEventListener('submit',e=>{
   e.preventDefault();const input=e.target.elements.login,login=input.value.trim().toLowerCase();
   run(async()=>{note('');const answer=await call('friend_add',{friend_login:login});note(ADDED[answer]||ADDED.missing);if(['sent','accepted'].includes(answer)){input.value='';filter=answer==='sent'?'requests':'all';await fresh();}});
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-friend]');if(!b)return;
   const id=b.dataset.id,kind=b.dataset.friend,f=data.friends.find(x=>x.id===id);
   if(kind==='copy'){
    run(async()=>{try{await navigator.clipboard.writeText(playerAccount.name);note('Skopiowano Twój login.');}catch{note('Twój login to '+playerAccount.name);}});return;
   }
   if(kind==='filter'){filter=id;ask=expanded=null;paint();return;}
   if(kind==='more'){expanded=expanded===id?null:id;ask=null;paint();return;}
   if(kind==='cancel'){ask=null;paint();return;}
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
     invited.set(code+'|'+id,Date.now());paint();
     note((f?.login||'Znajomy')+' ma Twoje zaproszenie. Jest ważne 30 minut.');
     if(code===UI.room&&!el.querySelector('[data-friend=enter]'))el.querySelector('[role=status]').insertAdjacentHTML('afterend','<button class="btn g" data-friend=enter>Wejdź do pokoju</button>');
     return;
    }
    if(!['yes','no'].includes(kind)&&!(kind==='gone'&&ask===id))return;
    await call('friend_answer',{friend:id,yes:kind==='yes'});ask=null;note(kind==='yes'?'Gotowe, jesteście znajomymi!':'');await fresh();
   });
  });
  refresh();
 }
 // News slides in over any screen, but never over a match: invitations to a room, offers and presents.
 let bar=null;const closeBar=()=>{bar?.remove();bar=null;};
 function news(){
  const later='<button class="btn s" data-friend=later>Później</button>',show='<button class=btn data-friend=show>Zobacz</button>';
  return [...data.invites.map(i=>({key:i.id+'|'+i.code,html:inviteRow(i),invite:i.id})),
   ...data.trades.filter(t=>!t.mine).map(t=>({key:'w|'+t.id+t.card_id+'|'+t.want_id,html:`<div class=invite><b>${esc(t.login)} proponuje wymianę kart</b><p class=mut>${esc(t.card.n)}, ${t.card.ovr} OVR za Twoją kartę: ${esc(t.want.n)}, ${t.want.ovr} OVR.</p><div class=row>${show}${later}</div></div>`})),
   ...(data.deck.gift?[{key:'p|'+data.deck.last,html:`<div class=invite><b>🎁 ${esc(data.deck.gift)} ma dla Ciebie prezent</b><p class=mut>Nowa karta czeka w ekwipunku.</p><div class=row>${show}${later}</div></div>`}]:[])];
 }
 function peek(){
  const all=news();if(bar&&!all.some(n=>n.key===bar.dataset.key))closeBar();
  if(bar||UI.screen==='game'&&G?.phase==='playing'||document.querySelector('.friendsWindow,.partyWindow,.boxWindow,.tradeWindow'))return;
  const n=all.find(n=>!seen.has(n.key));if(!n)return;
  seen.add(n.key);bar=document.createElement('div');bar.className='friendBar';bar.dataset.key=n.key;bar.setAttribute('role','status');bar.innerHTML=n.html;document.body.appendChild(bar);
  bar.addEventListener('click',e=>{const kind=e.target.closest('[data-friend]')?.dataset.friend;if(!kind)return;closeBar();if(kind==='show')openBox();else if(n.invite)kind==='join'?join(n.invite):forget(n.invite);});
 }
 function card(){
  const on=playerAccount?.active;if(on&&data.owner!==playerAccount.id&&!busy||!on&&data.owner)setTimeout(refresh);
  const wait=data.invites.length+data.asks.length,n=onlineCount();
  const small=!on?'Zaloguj się, żeby grać ze znajomymi':wait?(data.invites[0]?data.invites[0].login+' zaprasza Cię do pokoju':data.asks[0].login+' chce Cię dodać'):n?data.friends.filter(online).slice(0,3).map(f=>f.login).join(', ')+' · w grze':data.friends.length?'Nikt teraz nie gra':'Dodaj znajomych po loginie';
  const top=on?ordered().filter(online).slice(0,3):[];
  if(on&&(top.length||wait)&&UI.screen==='home')return `<button class="frHome albumLink playerLogin ${wait?'wait':''}" data-a=friends><span class=frStack>${top.map(jersey).join('')||ic('user',26)}</span><span class=frHomeText><b>Znajomi ${n?'<i>'+n+' online</i>':''}</b><small>${esc(small)}</small></span>${wait?'<em>'+wait+'</em>':ic('next',20)}</button>`;
  return `<button class="albumLink playerLogin friendsLink ${wait?'wait':''}" data-a=friends><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20v-1.4A5.6 5.6 0 0 1 8 13h2a5.6 5.6 0 0 1 5.5 5.6V20M16 4.7a3.6 3.6 0 0 1 0 6.6M18.5 13.6a5.6 5.6 0 0 1 3 5V20"/></svg>
  <span><b>Znajomi</b><small>${esc(small)}</small></span><strong>${wait?`<em>${wait}</em>`:on?'Otwórz':'Zaloguj się'}</strong></button>`;
 }
 setInterval(()=>{if(!document.hidden)refresh();},EVERY);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 return {card,open,peek,refresh,box,openBox,keepCard,openKeep,mayKeep,saveCard,openParty,partyButton};
}
if(accountClient?.auth){
 playerFriends=createFriends(accountClient);
 render();
}
