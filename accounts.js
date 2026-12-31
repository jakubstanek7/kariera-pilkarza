// Accounts are optional. The shared online game still uses its browser ID, never the Auth ID.
function createPlayerAccount(sb){
 const domain='@players.karierapilkarza.invalid',slots=[1,2,3],clone=v=>JSON.parse(JSON.stringify(v));
 const empty=()=>({format:1,slots:{},stickers:{},taskVersion:TASK_VERSION,hof:[]});
 const cacheKey=id=>KEY+'-account-'+id;
 let current=null,timer=null,modal=null,authBusy=false,restoring=false,claimed=0,away=0,later=0,held='';
 const device=Math.random().toString(36).slice(2);
 const account={
  get active(){return !!current;},
  get id(){return current?.id;},
  get name(){return current?.name;},
  get loading(){return restoring||authBusy;},
  read:key=>clone(current.data[key]),
  load:n=>clone(current.rooms[n]||current.data.slots[n]||null),
  put(key,value){current.data[key]=clone(value);changed(key);},
  slot(n,game){
   const a=current;
   // Only a career that found no free place in the account stays on this device.
   if(a.rooms[n]){if(game)a.rooms[n]=clone(game);else delete a.rooms[n];cache(a);return;}
   // A newer version from the other device is waiting for the end of the match on the screen.
   if(game&&later===n)return;
   const old=a.data.slots[n];if(game&&n===UI.slot)held=mark(old);
   const text=g=>JSON.stringify({...g,savedAt:0});
   if(game?old&&text(old)===text(game):!old)return;
   if(game){a.data.slots[n]=clone(game);if(n===UI.slot)held=mark(game);}else delete a.data.slots[n];
   changed('s'+n);
  },
  // The career opened last is played here. The other device steps aside.
  claim(n){claimed=Date.now();later=0;held=mark(account.load(n));hideAway();if(!current.rooms[n])tell(current,{claim:n});},
  card,open,sync
 };
 function decode(raw){
  if(raw?.format!==1||!raw.slots||!Array.isArray(raw.hof))throw Error('format');
  const data=empty();
  for(const n of slots){
   const game=raw.slots[n];if(!game)continue;
   if(!game.p||!Object.hasOwn(POS,game.p.pos)||!Array.isArray(game.clubs)||!game.clubs[game.cid]||
      !Array.isArray(game.hist)||!Array.isArray(game.cab))throw Error('format');
   data.slots[n]=game;
  }
  if(typeof raw.key==='string')data.key=raw.key.slice(0,60);
  data.hof=raw.hof.filter(c=>c&&Object.hasOwn(POS,c.pos));
  if(raw.taskVersion===TASK_VERSION)data.stickers=cleanStickers(raw.stickers);
  return data;
 }
 function cache(a){
  try{
   const {revision,data,rooms,dirty,touched,base}=a;
   localStorage.setItem(cacheKey(a.id),JSON.stringify({revision,data,rooms,dirty,touched,base}));
   a.full=false;
  }catch{a.full=true;}
 }
 // Sent a moment after every saved step, also when one step quickly follows another.
 function changed(key){
  const a=current;a.changes++;a.dirty=true;a.touched[key]=1;a.since||=Date.now();cache(a);
  clearTimeout(timer);timer=setTimeout(()=>sync(),Date.now()-a.since>5000?0:900);
 }
 // ===== TA SAMA KARIERA NA DWÓCH URZĄDZENIACH =====
 const mark=g=>g?[g.savedAt||0,g.year,g.phase,g.hist.length].join('|'):'';
 function remember(a){a.touched={};a.base=Object.fromEntries(slots.map(n=>[n,mark(a.data.slots[n])]));}
 const same=(x,y)=>x.p.name===y.p.name&&x.p.pos===y.p.pos&&(x.wcode||'')===(y.wcode||'')&&(!x.roomUid||!y.roomUid||x.roomUid===y.roomUid)&&
  (!x.hist.length||!y.hist.length||x.hist[0].y===y.hist[0].y&&x.hist[0].club===y.hist[0].club&&x.hist[0].m===y.hist[0].m&&x.hist[0].rt===y.hist[0].rt);
 // The one that got further wins; within one season the one saved later.
 const steps=g=>[g.hist.length,g.year,Number(g.phase==='retired'),g.manager?.league?.results?.length||0,g.savedAt||0];
 function further(x,y){const p=steps(x),q=steps(y),i=p.findIndex((v,k)=>v!==q[k]);return i<0||p[i]>q[i]?x:y;}
 // Both devices saved something new. Nothing asks the player and no career is lost.
 function merge(a,row){
  const mine=a.data,theirs=decode(row.progress),all=clone(theirs.slots),lost=[];
  for(const n of slots){
   if(!a.touched['s'+n])continue;const x=mine.slots[n],y=theirs.slots[n];
   if(a.base&&mark(y)===a.base[n]||!y){if(x)all[n]=x;else delete all[n];}
   else if(x&&same(x,y))all[n]=further(x,y);
   else if(x)lost.push([n,x]);
  }
  for(const [n,x] of lost){
   const free=slots.find(k=>!all[k]&&!a.rooms[k]);if(free)all[free]=x;else a.rooms[n]=x;
   if(free&&G?.p&&UI.slot===n)UI.slot=free;
  }
  const id=c=>c.careerId||JSON.stringify([c.name,c.pos,c.m,c.g,c.a]),hof=new Map(theirs.hof.map(c=>[id(c),c]));
  if(a.touched.hof)for(const c of [...mine.hof].reverse()){const old=hof.get(id(c));hof.delete(id(c));hof.set(id(c),{...old,...c});}
  a.data={...theirs,slots:all,hof:a.touched.hof?[...hof.values()].reverse():theirs.hof,stickers:a.touched.stickers?{...theirs.stickers,...mine.stickers}:theirs.stickers};
  a.revision=row.revision;const touched=a.touched;remember(a);a.touched=touched;
  for(const n of slots)a.base[n]=mark(theirs.slots[n]);
  for(const n of slots)if(mark(all[n])!==a.base[n])a.touched['s'+n]=1;
 }
 // Rooms used to live on one device. Now they move to the account, each with its own player.
 function moveRooms(a){
  for(const n of slots){
   const g=a.rooms[n];if(!g?.p||!Array.isArray(g.hist))continue;
   if(g.wcode)g.roomUid??=MP.uid||localStorage.getItem('kp-uid')||undefined;
   const old=a.data.slots[n],to=!old||same(old,g)?n:slots.find(k=>!a.data.slots[k]&&!a.rooms[k]);if(!to)continue;
   a.data.slots[to]=old&&to===n?further(g,old):g;delete a.rooms[n];a.touched['s'+to]=1;a.dirty=true;a.changes++;
  }
 }
 const playing=()=>!!G?.p&&['game','manager','tasks'].includes(UI.screen);
 const busy=()=>!!(LIVE.on||RV.on);
 // Puts what has just come from the account on the screen.
 function show(front){
  const n=UI.slot;if(!G?.p||mark(account.load(n))===held)return;
  if(!playing()){if(UI.screen==='home')clearGame();return;}
  if(busy()){later=n;return;}
  if(!front)return stepAside(n);
  reopen(n);
 }
 function reopen(n){
  later=0;hideAway();clearGame();UI.slot=n;
  if(account.load(n)?.p)act('cont',{n});else render();
 }
 function stepAside(n){
  if(UI.screen==='manager'&&typeof CoachOnline!=='undefined')CoachOnline.stop();
  clearGame();UI.slot=n;away=n;mpWorldSub();render();if(!document.body||!document.createElement)return;
  document.getElementById('away')?.remove();const el=document.createElement('div');el.id='away';el.className='ov awayWindow';
  el.innerHTML='<div class=bx role=dialog aria-modal=true aria-label="Grasz na drugim urządzeniu"><h2>Grasz na drugim urządzeniu</h2><p>Wszystko jest już zapisane na koncie.</p><button class=btn>Graj tutaj</button></div>';
  el.addEventListener('click',back);document.body.appendChild(el);el.querySelector('button').focus();
 }
 function hideAway(){away=0;document.getElementById?.('away')?.remove();}
 async function back(){const n=away;if(!n)return;await sync(true);if(away===n)reopen(n);}
 // The other device hears about every save at once. Without a connection the regular check does the same.
 function listen(a){
  const key=a.data.key;if(!sb.channel||!key||a.heard===key)return;
  if(a.channel)sb.removeChannel(a.channel);a.heard=key;
  a.channel=sb.channel('kp-save-'+key,{config:{broadcast:{self:false}}}).on('broadcast',{event:'save'},m=>hear(a,m?.payload)).subscribe();
 }
 function tell(a,news){try{Promise.resolve(a.channel?.send({type:'broadcast',event:'save',payload:{...news,device}})).catch(()=>{});}catch{}}
 async function hear(a,m){
  if(a!==current||!m||m.device===device)return;
  if(slots.includes(m.claim)&&playing()&&UI.slot===m.claim&&!a.rooms[m.claim]&&!busy()){
   save();clearTimeout(timer);await sync(false,false,true);
   if(a===current&&playing()&&UI.slot===m.claim&&!busy())stepAside(m.claim);
   return;
  }
  // A tab in the background waits: it downloads the newest save once, on return.
  if(m.revision>a.revision&&!document.hidden)sync(true,!!m.last||Date.now()-claimed<6000);
 }
 function status(a){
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
 // another device or another tab must never result in an unconditional overwrite: the two versions are merged.
 // pull: look for news from the other device; front: this is the device in the player's hands.
 async function sync(pull=false,front=false,last=false){
  const a=current;if(!a)return false;
  if(a.pending){await a.pending;if(a!==current)return false;if(!pull&&!a.dirty)return !a.error;}
  if(a.pending)return a.pending.then(()=>a===current&&!a.dirty&&!a.error);
  if(later&&!playing())later=0;if(later&&!busy()&&UI.slot===later)reopen(later);
  if(!a.dirty&&!pull)return true;
  const failed=a.error;
  a.pending=(async()=>{
   let news=false,wrote=false;
   try{
    if(pull&&!a.dirty){
     const row=await fetchSave(a.id,a.revision);
     if(a!==current)return;
     // A match on the screen ends first. The next check comes in a moment.
     if(row&&!a.dirty&&!(busy()&&playing())){a.data=decode(row.progress);a.revision=row.revision;remember(a);cache(a);news=true;}
    }
    while(a===current&&a.dirty){
     a.data.key??=[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');
     const sent=a.changes,revision=a.revision+1,progress=clone(a.data);a.since=0;
     const table=sb.from('player_saves');
     const write=a.revision?table.update({progress,revision}).eq('user_id',a.id).eq('revision',a.revision)
                          :table.insert({user_id:a.id,progress,revision});
     const {data,error}=await write.select('revision').abortSignal(AbortSignal.timeout(20000)).maybeSingle();
     if(a!==current)return;
     if(error&&error.code!=='23505')throw error;
     if(!data){
      const other=await fetchSave(a.id);if(!other)throw Error('read');if(a!==current)return;
      merge(a,other);cache(a);news=true;continue;
     }
     wrote=true;a.revision=data.revision;a.dirty=sent!==a.changes;
     const touched=a.touched;a.base=Object.fromEntries(slots.map(n=>[n,mark(progress.slots[n])]));if(!a.dirty)a.touched={};else a.touched=touched;
     cache(a);listen(a);tell(a,{revision:a.revision,...(last?{last:true}:{})});
    }
    listen(a);a.error='';
   }catch{a.error='Brak internetu · zapiszę, gdy wróci';}
   finally{a.pending=null;if(a===current){if(news)show(front);if(news||wrote||a.error!==failed)redraw();}}
  })();
  await a.pending;
  return a===current&&!a.dirty&&!a.error;
 }
 // With a known revision only a newer save is downloaded.
 async function fetchSave(id,known=0){
  if(known){
   const {data,error}=await sb.from('player_saves').select('revision').eq('user_id',id).abortSignal(AbortSignal.timeout(10000)).maybeSingle();
   if(error)throw error;if(!data||data.revision<=known)return null;
  }
  const {data,error}=await sb.from('player_saves').select('progress,revision').eq('user_id',id).abortSignal(AbortSignal.timeout(10000)).maybeSingle();
  if(error)throw error;
  return data;
 }
 function clearGame(){
  clearInterval(UI.tm);G=null;UI.dl=0;UI.celeb=[];UI.sub=null;UI.slot=1;UI.tab='game';UI.screen='home';
  if(MP.dev)MP.uid=MP.dev;
 }
 async function enter(user){
  if(!user?.id||!user.email?.endsWith(domain))throw Error('session');
  const a={id:user.id,name:user.email.slice(0,-domain.length),revision:0,rooms:{},data:empty(),changes:0,dirty:false,touched:{},base:null};
  let raw;
  try{raw=localStorage.getItem(cacheKey(a.id));}catch{/* Cloud saves still work without persistent storage. */}
  if(raw){
   const saved=JSON.parse(raw);a.rooms=saved.rooms||{};
   if(saved.data){
    a.revision=saved.revision;a.dirty=saved.dirty;a.data=decode(saved.data);a.base=saved.base||null;
    a.touched=saved.touched||(a.dirty?{s1:1,s2:1,s3:1,hof:1,stickers:1}:{});
   }else raw=null;
  }
  if(!a.dirty){
   try{
    const row=await fetchSave(a.id);
    if(row){a.data=decode(row.progress);a.revision=row.revision;remember(a);}
    else if(a.revision)throw Error('missing');
   }catch(e){if(!raw)throw e;a.error='Tryb offline · dane z urządzenia';}
  }
  if(UI.screen!=='home')return;
  moveRooms(a);clearGame();current=a;cache(a);listen(a);redraw();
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
  current.data={...data,key:current.data.key};for(const key of ['s1','s2','s3','hof','stickers'])changed(key);return sync();
 }
 async function leave(){
  if(current.dirty&&!await sync())return false;
  const {error}=await sb.auth.signOut({scope:'local'});if(error)throw error;
  if(current.channel)sb.removeChannel(current.channel);hideAway();
  // Keep only careers that had no free place on explicit logout, never a second copy of synced careers.
  const key=cacheKey(current.id),rooms=current.rooms;
  try{
   if(Object.keys(rooms).length)localStorage.setItem(key,JSON.stringify({rooms}));
   else localStorage.removeItem(key);
  }catch{}
  clearTimeout(timer);current=null;clearGame();redraw();syncAlbum();return true;
 }
 function card(){
  const label=current?esc(current.name):'Konto gracza';
  const warning=current?.full&&current.dirty?'Brak miejsca':current?.error?'Brak internetu':'';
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
   <div class=accountSummary>${summary(a.data)}</div>
     ${canImport?'<p>Możesz skopiować kariery solo, osiągnięcia, album i muzeum z trybu gościa. Oryginały zostaną na urządzeniu.</p><button class=btn data-account=import>Skopiuj postęp gościa</button>':''}
     <p class=mut>Wszystko zapisuje się samo po każdym kroku, także pokoje ze znajomymi. Zaloguj się na drugim urządzeniu i graj dalej.</p>
    <button class=accountText data-account=logout>Wyloguj się</button>`);
 }
 function created(){
  const guest=hasData(guestData());
  modal.innerHTML=box(`<div class=accountDone aria-hidden=true><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19.5 7"/></svg></div>
   <h2>Konto stworzone!</h2><p>Grasz teraz na koncie <b>${esc(current.name)}</b>. Kariery zapiszą się na nim same.</p>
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
     else note('Brak internetu. Wyloguj się, gdy postęp zapisze się na koncie.');
    }else if(id==='import'){await importGuest();panel();}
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
 // Coming in, coming back, leaving, and every quarter of a minute in between.
 async function arrive(){if(!current)return;const n=away;await sync(true,true);if(n&&away===n)reopen(n);}
 function depart(){if(!current)return;if(playing()&&!busy())save();clearTimeout(timer);sync(false,false,true);}
 window.addEventListener('online',()=>sync(true));window.addEventListener('pageshow',e=>{if(e.persisted)arrive();});window.addEventListener('pagehide',depart);
 document.addEventListener('visibilitychange',()=>document.hidden?depart():arrive());
 setInterval(()=>{if(current&&!document.hidden&&!restoring&&!authBusy)sync(true,Date.now()-claimed<6000);},15000);
 return account;
}
if(accountClient?.auth){
 playerAccount=createPlayerAccount(accountClient);
 render();
}
