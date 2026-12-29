// Run with node test_accounts.js. Each client has a different device and local storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=['engine.js','manager_league.js','manager.js','manager_room.js','manager_online.js','manager_ui.js','ui.js','accounts.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const rows=new Map(),noop=()=>{};
function browser(){
 const storage=new Map(),app={querySelector:()=>null},db={
  auth:{onAuthStateChange:noop,signOut:async()=>({}),signInWithPassword:async({email})=>({data:{user:{id:'new',email}}})},
  from(table){
   assert.equal(table,'player_saves');
   const filters={};let change,insert;
   return {
    abortSignal(){return this;},select(){return this;},eq(k,v){filters[k]=v;return this;},
    update(data){change=data;return this;},insert(data){change=data;insert=true;return this;},
    async maybeSingle(){
     if(db.offline)throw Error('offline');
     const uid=filters.user_id||change.user_id,old=rows.get(uid);
     if(!change)return {data:structuredClone(old)};
     if(insert&&old)return {error:{code:'23505'}};
     if(!insert&&old.revision!==filters.revision)return {data:null};
     rows.set(uid,structuredClone(change));return {data:{revision:change.revision}};
    }
   };
  }
 };
 const context=vm.createContext({console,location:{},navigator:{},URLSearchParams,TextEncoder,AbortSignal,db,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
  setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop});
 vm.runInContext(script.replace('return account;','return Object.assign(account,{authenticate,enter,leave,importGuest,resolveConflict});')+
  ';render=()=>{};playerAccount=createPlayerAccount(db);const acc=playerAccount;',context);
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
 a("UI.slot=2;G=newCareer('Room','MID',{},{});G.wcode='private-room';save()");
 assert.equal(a('loadN(2).wcode'),'private-room');
 a('db.offline=true;UI.slot=1;G=loadN(1);G.year++;save()');
 assert.equal(await a('acc.sync()'),false);
 b("G=loadN(1);G.p.name='Bartek';save()");assert.ok(await b('acc.sync()'));
 a('db.offline=false');assert.equal(await a('acc.sync()'),false);
 assert.equal(rows.get('jan').progress.slots[1].p.name,'Bartek');
 await a('acc.resolveConflict(true)');assert.equal(a('loadN(1).p.name'),'Bartek');
 a("tStore({first:1,hat1:1});delN(1)");assert.ok(await a('acc.sync()'));
 assert.ok(!JSON.stringify(rows.get('jan')).includes('private-room'));
 await b('acc.sync(true)');assert.equal(b('loadN(1)'),null);assert.equal(b('tGet().hat1'),1);
 await a('acc.leave()');assert.equal(a('loadN(1).p.name'),'Jan');assert.equal(a('loadN(2).wcode'),'room');
 await login(a,'olaf');assert.equal(a('loadN(1)'),null);assert.equal(a('hofGet().length'),0);assert.equal(a('tGet().hat1'),undefined);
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
 console.log('Private profiles, guest import, solo sync, local rooms, offline conflict and logout OK');
})().catch(e=>{console.error(e);process.exitCode=1;});