// Run with node test_accounts.js. Each client has a different device and local storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=['engine.js','manager_league.js','manager.js','manager_room.js','manager_online.js','manager_ui.js','ui.js','accounts.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const rows=new Map(),noop=()=>{},air=new Set();let downloads=0;
function browser(kp='uid-'+Math.random()){
 const storage=new Map([['kp-uid',kp]]),app={querySelector:()=>null},db={
  auth:{onAuthStateChange:noop,signOut:async()=>({}),signInWithPassword:async({email})=>({data:{user:{id:'new',email}}})},
  // Everybody on the same channel hears what the others say, never what they said themselves.
  channel(name){const ch={name,on(_,__,f){ch.f=f;return ch;},subscribe(){air.add(ch);return ch;},send(m){if(!db.offline)for(const o of air)if(o!==ch&&o.name===name)o.f(structuredClone(m));return Promise.resolve();}};return ch;},
  removeChannel(ch){air.delete(ch);},
  from(table){
   assert.equal(table,'player_saves');
   const filters={};let change,insert;
   return {
    abortSignal(){return this;},select(what){filters.what=what;return this;},eq(k,v){filters[k]=v;return this;},
    update(data){change=data;return this;},insert(data){change=data;insert=true;return this;},
    async maybeSingle(){
     if(db.offline)throw Error('offline');
     const uid=filters.user_id||change.user_id,old=rows.get(uid);
     if(!change){if(filters.what!=='revision')downloads++;return {data:filters.what==='revision'?old&&{revision:old.revision}:structuredClone(old)};}
     if(insert&&old)return {error:{code:'23505'}};
     if(!insert&&old.revision!==filters.revision)return {data:null};
     rows.set(uid,structuredClone(change));return {data:{revision:change.revision}};
    }
   };
  }
 };
 const context=vm.createContext({console,crypto,location:{},navigator:{},URLSearchParams,TextEncoder,AbortSignal,db,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
  setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop});
 vm.runInContext(script.replace('return account;','return Object.assign(account,{authenticate,enter,leave,importGuest,arrive,depart,state:()=>current,steppedAside:()=>away});')+
  ';render=()=>{};mpWorldSub=()=>{};MP.dev=MP.uid=localStorage.getItem("kp-uid");playerAccount=createPlayerAccount(db);const acc=playerAccount;',context);
 return code=>vm.runInContext(code,context);
}
const login=(run,id='jan')=>run("acc.enter({id:'"+id+"',email:'"+id+"@players.karierapilkarza.invalid'})");
(async()=>{
 const a=browser(),b=browser();
 a("G=newCareer('Jan','ATT',{},{});save();UI.slot=2;G.wcode='room';save();tStore({first:1});localStorage.setItem(KEY+'-hof3',JSON.stringify([{pos:'ATT',name:'Jan'}]))");
 await login(a);
 assert.equal(a('loadN(1)'),null);assert.equal(rows.size,0);
 await a('acc.importGuest()');assert.equal(a('loadN(1).p.name'),'Jan');
 assert.equal(a('loadN(2)'),null);assert.equal(a('hofGet().length'),1);assert.equal(a('tGet().first'),1);
 await login(b);assert.equal(b('loadN(1).p.name'),'Jan');
 assert.equal(b('tGet().first'),1);assert.equal(b('hofGet()[0].name'),'Jan');
 // A room travels with the account too, and its player stays the same person everywhere.
 a("UI.slot=2;G=newCareer('Room','MID',{},{});G.wcode='private-room';save()");assert.ok(await a('acc.sync()'));
 const uidA=a('MP.uid');await b('acc.sync(true)');assert.equal(b('loadN(2).wcode'),'private-room');
 b("UI.screen='home';act('cont',{n:2})");assert.equal(b('MP.uid'),uidA);b("act('home',{});act('new',{n:3})");assert.notEqual(b('MP.uid'),uidA);b("UI.screen='home'");
 // Both devices saved different careers: each keeps its change, nobody is asked.
 a('db.offline=true;UI.slot=1;G=loadN(1);G.year++;G.hist.push({y:2026,club:"Lech",m:30,rt:7});save()');
 assert.equal(await a('acc.sync()'),false);assert.match(a('acc.card()'),/Brak internetu/);
 b("UI.slot=2;G=loadN(2);G.p.ovr=77;save();tStore({...tGet(),hat1:1})");assert.ok(await b('acc.sync()'));
 a('db.offline=false');assert.ok(await a('acc.sync()'));assert.equal(a('loadN(1).hist.length'),1);assert.equal(a('loadN(2).p.ovr'),77);assert.equal(a('tGet().hat1'),1);
 await b('acc.sync(true)');assert.equal(b('loadN(1).hist.length'),1);
 // The same career moved on both: the one that got further stays, also when the other was saved later.
 a('db.offline=true;G=loadN(1);G.hist.push({y:2027,club:"Lech",m:31,rt:7});G.year++;save()');b('UI.slot=1;G=loadN(1);G.p.ovr=50;save()');assert.ok(await b('acc.sync()'));
 a('db.offline=false');assert.ok(await a('acc.sync()'));assert.equal(rows.get('jan').progress.slots[1].hist.length,2);
 // Another career in the same place goes to a free one; with no free place it stays on the device until there is one.
 a("db.offline=true;UI.slot=3;G=newCareer('Nowy A','ATT',{},{});save()");b("UI.slot=3;G=newCareer('Nowy B','ATT',{},{});save()");assert.ok(await b('acc.sync()'));
 a('db.offline=false');assert.ok(await a('acc.sync()'));assert.equal(a('loadN(3).p.name'),'Nowy A');assert.equal(rows.get('jan').progress.slots[3].p.name,'Nowy B');
 await b('acc.sync(true)');b('delN(1)');assert.ok(await b('acc.sync()'));await a('acc.sync(true)');assert.equal(a('loadN(1)'),null);
 await a('acc.leave()');assert.equal(a('loadN(1).p.name'),'Jan');assert.equal(a('loadN(2).wcode'),'room');
 await login(a);assert.equal(a('loadN(1).p.name'),'Nowy A');assert.equal(a('loadN(3).p.name'),'Nowy B');
 b('delN(3)');await b('acc.sync(true)');assert.equal(b('loadN(3)'),null);
 await a('acc.leave()');await login(a,'olaf');assert.equal(a('loadN(1)'),null);assert.equal(a('hofGet().length'),0);assert.equal(a('tGet().hat1'),undefined);
 // Rooms saved before this version, one on each device, all move to the account.
 {const old=(name,code)=>{const x=browser();x(`G=newCareer('${name}','ATT',{},{});G.wcode='${code}';localStorage.setItem(KEY+'-account-stary',JSON.stringify({revision:0,data:undefined,rooms:{1:G}}));G=null`);return x;};
  const p=old('Komputer','AAA'),q=old('Telefon','BBB');await login(p,'stary');await login(q,'stary');await p('acc.sync(true)');
  for(const x of [p,q])assert.deepEqual([x('loadN(1).p.name'),x('loadN(2).p.name')],['Komputer','Telefon']);
  assert.equal(q('loadN(1).roomUid'),p('MP.dev'));assert.equal(p('loadN(2).roomUid'),q('MP.dev'));}
 // ===== KOMPUTER I TELEFON =====
 {const wait=async()=>{for(let i=0;i<30;i++)await new Promise(ok=>setImmediate(ok));},pc=browser(),phone=browser();
  await login(pc,'dwa');pc("UI.slot=1;G=newCareer('Jan','ATT',{},{});G.wcode='POKOJ';UI.screen='game';save()");assert.ok(await pc('acc.sync()'));await login(phone,'dwa');
  // Opening the career on the phone: the computer steps aside and stops sending anything to the room.
  phone("act('cont',{n:1})");await wait();assert.equal(pc('G'),null);assert.equal(pc('acc.steppedAside()'),1);assert.equal(phone('G.p.name'),'Jan');assert.equal(phone('acc.steppedAside()'),0);assert.equal(phone('MP.uid'),pc('MP.dev'));
  // A step on the phone, back to the computer: the same place opens by itself.
  phone("G.year=2031;G.p.ovr=81;save()");phone('acc.depart()');await wait();assert.equal(pc('loadN(1).year'),2031);
  await pc('acc.arrive()');await wait();assert.equal(pc('G.year'),2031);assert.equal(pc('UI.screen'),'game');assert.equal(phone('G'),null,'now the phone steps aside');
  // And again without any message between them, only the check on arrival.
  air.clear();pc("G.year=2032;save()");assert.ok(await pc('acc.sync()'));phone("UI.screen='home'");await phone('acc.arrive()');assert.equal(phone('G.year'),2032);
  // Unsaved changes of the computer reach the account before the phone takes over.
  // A match on the screen is never interrupted.
  phone("G.year=2033;save()");assert.ok(await phone('acc.sync()'));pc('LIVE.on=true');await pc('acc.sync(true)');assert.equal(pc('G.year'),2032);pc('LIVE.on=false');await pc('acc.sync(true)');assert.equal(pc('G'),null);assert.equal(pc('acc.steppedAside()'),1);
  // Nothing new means nothing downloaded and nothing sent.
  const n=downloads,rev=rows.get('dwa').revision;await pc('acc.sync(true)');await phone('acc.sync(true)');phone('save()');await phone('acc.sync()');assert.equal(downloads,n);assert.equal(rows.get('dwa').revision,rev);
  // The other device plays another career: nobody is disturbed.
  await pc('acc.arrive()');pc("UI.slot=2;G=newCareer('Inny','MID',{},{});UI.screen='game';save()");await pc('acc.sync()');const y=phone('G.year');await phone('acc.sync(true)');assert.equal(phone('G.year'),y);assert.equal(phone('loadN(2).p.name'),'Inny');
 }
 // The manager continues in the same solo slot on another device.
 {const coach=browser(),phone=browser();
  await login(coach,'coach');
  coach("G=newCareer('Jan','MID',{},{});G.S=runSeason(G);finishFlow(G);retire(G);ManagerView.act({k:'start',v:G.cid});ManagerView.act({k:'play',v:1})");
  assert.ok(await coach('acc.sync()'));await login(phone,'coach');
  assert.equal(phone('loadN(1).manager.league.results.length'),1);
  assert.equal(phone('loadN(1).phase'),'retired');
  assert.equal(phone('JSON.stringify(loadN(1).career)'),coach('JSON.stringify(G.career)'));
 }
 // Signing up signs in at once, on a profile of its own.
 {const fresh=browser();fresh("SENT=[];fetch=async(url,o)=>{SENT.push(url,JSON.parse(o.body).login);return {ok:true,status:201};}");
  assert.equal(await fresh("acc.authenticate('nowy','haslohaslo',true)"),'');assert.equal(fresh('acc.name'),'nowy');assert.equal(fresh('SENT[1]'),'nowy');
  const taken=browser();taken('fetch=async()=>({ok:false,status:409})');assert.match(await taken("acc.authenticate('nowy','haslohaslo',true)"),/zajęty/);assert.equal(taken('acc.active'),false);}
 console.log('Private profiles, guest import, sync by itself, rooms, two devices and logout OK');
})().catch(e=>{console.error(e);process.exitCode=1;});