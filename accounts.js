// Accounts are optional. The shared online game still uses its browser ID, never the Auth ID.
function createPlayerAccount(sb){
 const domain='@players.karierapilkarza.invalid',slots=[1,2,3],clone=v=>JSON.parse(JSON.stringify(v));
 const empty=()=>({format:1,slots:{},stickers:{},taskVersion:TASK_VERSION,hof:[]});
 const cacheKey=id=>KEY+'-account-'+id;
 let current=null,timer=null,modal=null,authBusy=false,restoring=false;
 const account={
  get active(){return !!current;},
  get id(){return current?.id;},
  get name(){return current?.name;},
  get loading(){return restoring||authBusy;},
  read:key=>clone(current.data[key]),
  load:n=>clone(current.rooms[n]||current.data.slots[n]||null),
  put(key,value){current.data[key]=clone(value);changed();},
  slot(n,game){
   const a=current;
   if(game?.wcode){a.rooms[n]=clone(game);cache(a);return;}
   if(a.rooms[n]){delete a.rooms[n];cache(a);if(!game)return;}
   if(game)a.data.slots[n]=clone(game);else delete a.data.slots[n];
   changed();
  },
  card,open,sync
 };
 function decode(raw){
  if(raw?.format!==1||!raw.slots||!Array.isArray(raw.hof))throw Error('format');
  const data=empty();
  for(const n of slots){
   const game=raw.slots[n];if(!game)continue;
   if(game.wcode||!game.p||!Object.hasOwn(POS,game.p.pos)||!Array.isArray(game.clubs)||!game.clubs[game.cid]||
      !Array.isArray(game.hist)||!Array.isArray(game.cab))throw Error('format');
   data.slots[n]=game;
  }
  data.hof=raw.hof.filter(c=>c&&Object.hasOwn(POS,c.pos));
  if(raw.taskVersion===TASK_VERSION)data.stickers=cleanStickers(raw.stickers);
  return data;
 }
 function cache(a){
  try{
   const {revision,data,rooms,dirty}=a;
   localStorage.setItem(cacheKey(a.id),JSON.stringify({revision,data,rooms,dirty}));
   a.full=false;
  }catch{a.full=true;}
 }
 function changed(){
  const a=current;a.changes++;a.dirty=true;cache(a);
  clearTimeout(timer);timer=setTimeout(()=>sync(),1300);
 }
 function status(a){
  if(a.conflict)return 'Dwie wersje zapisu · wybierz jedną';
  if(a.full&&a.dirty)return 'Brak miejsca na urządzeniu · zapisz online';
  if(a.error)return a.error;
  if(a.pending||a.dirty)return 'Zapisywanie…';
  return 'Postęp zapisany na koncie';
 }
 function redraw(){
  if(UI.screen==='home')render();
  if(modal?.isConnected&&current)panel();
 }
 // Each write is conditional on the revision we actually loaded. A lost connection,
 // another device or another tab must never result in an unconditional overwrite.
 async function sync(refresh=false){
  const a=current;if(!a||a.conflict)return false;
  if(a.pending){await a.pending;return a===current&&!a.dirty&&!a.error;}
  if(!a.dirty&&(!refresh||UI.screen!=='home'))return true;
  a.error='';
  a.pending=(async()=>{
   try{
    if(refresh&&!a.dirty){
     const row=await fetchSave(a.id);
     if(a!==current)return;
     if(!a.dirty&&UI.screen==='home'&&row&&row.revision>a.revision){
      a.data=decode(row.progress);a.revision=row.revision;clearGame();cache(a);
     }
    }
    while(a===current&&a.dirty){
     const before=a.changes,revision=a.revision+1,progress=clone(a.data);
     const table=sb.from('player_saves');
     const write=a.revision?table.update({progress,revision}).eq('user_id',a.id).eq('revision',a.revision)
                          :table.insert({user_id:a.id,progress,revision});
     const {data,error}=await write.select('revision').abortSignal(AbortSignal.timeout(15000)).maybeSingle();
     if(a!==current)return;
     if(error&&error.code!=='23505')throw error;
     if(!data){
      const other=await fetchSave(a.id);
      if(!other)throw Error('read');
      a.conflict={revision:other.revision,data:decode(other.progress)};break;
     }
     a.revision=data.revision;a.dirty=before!==a.changes;cache(a);
    }
   }catch{a.error='Brak synchronizacji · spróbuj ponownie';}
   finally{a.pending=null;if(a===current)redraw();}
  })();
  await a.pending;
  return a===current&&!a.dirty&&!a.error;
 }
 async function fetchSave(id){
  const {data,error}=await sb.from('player_saves').select('progress,revision').eq('user_id',id).abortSignal(AbortSignal.timeout(10000)).maybeSingle();
  if(error)throw error;
  return data;
 }
 function clearGame(){
  clearInterval(UI.tm);G=null;UI.dl=0;UI.celeb=[];UI.sub=null;UI.slot=1;UI.tab='game';UI.screen='home';
 }
 async function enter(user){
  if(!user?.id||!user.email?.endsWith(domain))throw Error('session');
  const a={id:user.id,name:user.email.slice(0,-domain.length),revision:0,rooms:{},data:empty(),changes:0,dirty:false};
  let raw;
  try{raw=localStorage.getItem(cacheKey(a.id));}catch{/* Cloud saves still work without persistent storage. */}
  if(raw){
   const saved=JSON.parse(raw);a.rooms=saved.rooms||{};
   if(saved.data){
    a.revision=saved.revision;a.dirty=saved.dirty;a.data=decode(saved.data);
   }else raw=null;
  }
  if(!a.dirty){
   try{
    const row=await fetchSave(a.id);
    if(row){a.data=decode(row.progress);a.revision=row.revision;}
    else if(a.revision)throw Error('missing');
   }catch(e){if(!raw)throw e;a.error='Tryb offline · dane z urządzenia';}
  }
  if(UI.screen!=='home')return;
  clearGame();current=a;cache(a);redraw();
  if(a.dirty)await sync();
 }
 // Import only on request, leaving the original guest profile and all rooms alone.
 function guestData(){
  const read=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue;}catch{return defaultValue;}};
  const data=empty();
  for(const n of slots){const game=read(sk(n),null);if(game?.p&&!game.wcode)data.slots[n]=game;}
  data.hof=read(KEY+'-hof3',[]);data.stickers=read(KEY+'-tasks-v'+TASK_VERSION,{});
  return decode(data);
 }
 function hasData(data){return !!(Object.keys(data.slots).length||data.hof.length||Object.keys(data.stickers).length);}
 function importGuest(){
  const data=guestData();
  if(hasData(current.data)||Object.keys(current.rooms).length||!hasData(data))return;
  current.data=data;changed();return sync();
 }
 function resolveConflict(useCloud){
  const a=current;if(!a?.conflict)return;
  a.revision=a.conflict.revision;
  if(useCloud){a.data=a.conflict.data;a.dirty=false;clearGame();}
  a.conflict=null;cache(a);redraw();
  if(!useCloud)return sync();
 }
 async function leave(){
  if(current.dirty&&!await sync())return false;
  const {error}=await sb.auth.signOut({scope:'local'});if(error)throw error;
  // Keep only device-bound rooms on explicit logout, never a second copy of synced careers.
  const key=cacheKey(current.id),rooms=current.rooms;
  try{
   if(Object.keys(rooms).length)localStorage.setItem(key,JSON.stringify({rooms}));
   else localStorage.removeItem(key);
  }catch{}
  clearTimeout(timer);current=null;clearGame();redraw();syncAlbum();return true;
 }
 function card(){
  const label=current?esc(current.name):'Konto gracza';
  const warning=current?.conflict?'Wybierz zapis':current?.full&&current.dirty?'Brak miejsca':current?.error?'Sprawdź zapis':'';
  const note=warning||(current?status(current):restoring?'Wczytywanie konta…':'Kariery i album na każdym urządzeniu');
  return `<button class="albumLink playerLogin" data-a=account aria-label="${label} · ${esc(note)}" ${restoring?'disabled':''}>
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/></svg>
  <span><b>${label}</b><small${warning?' class=saveProblem':''}>${esc(note)}</small></span><strong>${current?'Moje konto':'Zaloguj się'}</strong></button>`;
 }
 function box(body){
  return `<div class="bx albumBox accountBox" role=dialog aria-modal=true aria-label="Konto gracza">
  ${body}<p class="albumNote" role=status aria-live=polite></p>
  <button class="btn s" data-set=close>${current?'Wróć do gry':'Graj jako gość'}</button></div>`;
 }
 function form(register=false,name=''){
  return box(`<h2>${register?'Załóż konto':'Zaloguj się'}</h2>
   <p class=mut>${register?'Bez e-maila. Zapisz hasło w menedżerze haseł, bo nie ma możliwości jego odzyskania.':'Wróć do swoich karier, albumu i muzeum.'}</p>
   <form data-mode="${register?'register':'login'}">
    <label>Login<input name=login autocomplete=username autocapitalize=none spellcheck=false required minlength=3 maxlength=24 value="${esc(name)}"></label>
    ${register?'<small>3–24 znaki. Litery a–z, cyfry, myślnik i podkreślenie.</small>':''}
    <label>Hasło<input name=password type=password required minlength=8 maxlength=72 autocomplete="${register?'new':'current'}-password"></label>
    ${register?'<small>Minimum 8 znaków</small><label>Powtórz hasło<input name=repeat type=password required autocomplete=new-password></label>':''}
    <button class=btn type=submit>${register?'Utwórz konto':'Zaloguj się'}</button>
   </form>
   <button class=accountText data-account="${register?'login':'register'}">${register?'Mam już konto':'Nie masz konta? Zarejestruj się'}</button>`);
 }
 const summary=data=>slots.map(n=>data.slots[n]).filter(Boolean).map(g=>esc(g.p.name)+' · '+esc(g.year)+' · '+esc(g.p.ovr)+' OVR').join('<br>')+
  `<small>${stickers(albumCount(data.stickers))} · Muzeum: ${data.hof.length}</small>`;
 function panel(){
  const a=current,canImport=!hasData(a.data)&&!Object.keys(a.rooms).length&&hasData(guestData());
  modal.innerHTML=box(`<h2>${esc(a.name)}</h2><p class=mut>${status(a)}</p>
   ${a.conflict?`<p>Na drugim urządzeniu zapisano inny postęp. Wybierz wersję, którą chcesz zachować. Druga zostanie zastąpiona.</p>
    <div class=accountSummary>${summary(a.data)}</div><button class="btn s" data-account=local>Zachowaj z tego urządzenia</button>
    <div class=accountSummary>${summary(a.conflict.data)}</div><button class="btn s" data-account=cloud>Pobierz z konta</button>`:
    `<div class=accountSummary>${summary(a.data)}</div>
     ${canImport?'<p>Możesz skopiować kariery solo, osiągnięcia, album i muzeum z trybu gościa. Oryginały zostaną na urządzeniu.</p><button class=btn data-account=import>Skopiuj postęp gościa</button>':''}
     <p class=mut>Kariery solo zapisują się automatycznie. Pokoje ze znajomymi zostają na tym urządzeniu.</p>
     <button class="btn s" data-account=sync>Synchronizuj teraz</button>`}
    <button class=accountText data-account=logout>Wyloguj się</button>`);
 }
 function created(){
  const guest=hasData(guestData());
  modal.innerHTML=box(`<div class=accountDone aria-hidden=true><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19.5 7"/></svg></div>
   <h2>Konto stworzone!</h2><p>Grasz teraz na koncie <b>${esc(current.name)}</b>. Kariery solo zapiszą się na nim same.</p>
   ${guest?'<p>Masz na tym urządzeniu postęp bez konta. Możesz go tu przenieść.</p><button class=btn data-account=import>Przenieś mój postęp</button>':''}`);
  const back=modal.querySelector('[data-set=close]');back.textContent=guest?'Zaczynam od nowa':'Zaczynam grę';if(!guest)back.className='btn';
 }
 async function authenticate(login,password,register){
  if(register){
   const res=await fetch(SUPABASE_URL+'/functions/v1/player-register',{
    method:'POST',headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+SUPABASE_ANON_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({login,password})
   });
   if(!res.ok)return ({409:'Ten login jest już zajęty.',429:'Za dużo prób. Spróbuj za godzinę.',400:'Sprawdź login i wybierz mocniejsze hasło.'})[res.status]||'Rejestracja jest chwilowo niedostępna.';
  }
  // A new account signs in by itself. The connection gets a few chances, because the login is already taken.
  if(register){
   for(let i=0;i<3&&!current;i++){
    if(i)await new Promise(done=>setTimeout(done,800));
    try{const {data,error}=await sb.auth.signInWithPassword({email:login+domain,password});if(!error)await enter(data.user);}catch{}
   }
   return '';
  }
  const {data,error}=await sb.auth.signInWithPassword({email:login+domain,password});
  if(error)return error.status===429?'Za dużo prób. Spróbuj później.':error.status===400?'Błędny login lub hasło.':NO_NET;
  await enter(data.user);return '';
 }
 function open(){
  if(document.querySelector('.accountWindow')||restoring||authBusy)return;
  modal=bodyWindow('accountWindow',current?box(''):form());
  if(current)panel();
  const el=modal;
  el.addEventListener('click',e=>{
   if(e.target===el||e.target.closest('[data-set=close]'))el.querySelector('form')?.reset();
  });
  function note(message){el.querySelector('[role=status]').textContent=message;}
  async function run(action){
   if(authBusy)return;
   authBusy=true;el.setAttribute('aria-busy','true');
   el.querySelectorAll('button,input').forEach(b=>b.disabled=true);
   try{await action();}catch{note('Nie udało się połączyć z kontem. Sprawdź internet i spróbuj ponownie.');}
   finally{authBusy=false;el.removeAttribute('aria-busy');el.querySelectorAll('button,input').forEach(b=>b.disabled=false);}
  }
  el.addEventListener('submit',e=>{
   e.preventDefault();const f=e.target,register=f.dataset.mode==='register';
   const login=f.elements.login.value.trim().toLowerCase(),password=f.elements.password.value;
   if(!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(login))return note('Zacznij od litery lub cyfry. Użyj 3–24 znaków a–z, 0–9, _ lub -.');
   if(password.length<8||new TextEncoder().encode(password).length>72)return note('Hasło musi mieć co najmniej 8 znaków i maksymalnie 72 bajty.');
   if(register&&password!==f.elements.repeat.value)return note('Hasła muszą być takie same.');
   run(async()=>{
    note(register?'Tworzenie konta…':'Logowanie…');
    f.querySelectorAll('input[type=password]').forEach(input=>input.value='');
    const message=await authenticate(login,password,register);
    if(message)return note(message);
    if(current)return register?created():panel();
    if(register){el.innerHTML=form(false,login);note('Konto stworzone! Teraz wpisz hasło i zaloguj się.');}
   });
  });
  el.addEventListener('click',e=>{
   const id=e.target.closest('[data-account]')?.dataset.account;if(!id||authBusy)return;
   if(id==='register'||id==='login'){
    el.innerHTML=form(id==='register',el.querySelector('[name=login]')?.value);
    el.querySelector('input').focus();return;
   }
   if(!current)return;
   run(async()=>{
    if(id==='logout'){
     if(await leave()){el.innerHTML=form();note('Wylogowano. Grasz jako gość.');}
     else note('Najpierw zsynchronizuj postęp lub wybierz wersję zapisu.');
    }else if(id==='sync'){await sync(true);panel();}
    else if(id==='import'){await importGuest();panel();}
    else if(id==='cloud'||id==='local'){
     if(window.confirm('Zachować wybraną wersję i zastąpić drugą?'))await resolveConflict(id==='cloud');
    }
   });
  });
 }
 // Supabase restores the session asynchronously. Never swap profiles inside a running match.
 sb.auth.onAuthStateChange((event,session)=>{
  if(authBusy||!['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT'].includes(event))return;
  const user=session?.user;
  if(current&&current.id!==user?.id){location.reload();return;}
  if(!user||current||restoring||UI.screen!=='home')return;
  restoring=true;
  redraw();
  setTimeout(async()=>{
   try{await enter(user);}
   catch{UI.toast='Nie udało się wczytać konta. Grasz jako gość.';setTimeout(()=>{UI.toast='';render();},5000);}
   finally{restoring=false;redraw();}
  },0);
 });
 window.addEventListener('online',()=>sync(UI.screen==='home'));
 document.addEventListener('visibilitychange',()=>sync(!document.hidden&&UI.screen==='home'));
 return account;
}
if(accountClient?.auth){
 playerAccount=createPlayerAccount(accountClient);
 render();
}
