const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const script=new vm.Script(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'));
const rows=new Map(), listeners=[];
const tick=()=>new Promise(setImmediate);
let offline=false;
function refresh(){
  for(const send of listeners)send({docs:[...rows].map(([id,row])=>({id,data:()=>row}))});
}
const db={
  collection:()=>({onSnapshot(fn){listeners.push(fn);refresh();}}),
  async archiveCareers(batch){
    if(offline)throw Error('offline');
    for(const {key,...data} of batch){
      assert.ok(!('money' in data));
      if(!rows.has(key))rows.set(key,data);
    }
  }
};
function client(uid,old=[]){
  const noop=()=>{},app={querySelector:()=>null},storage=new Map();
  const context=vm.createContext({
    db,uid,old,navigator:{},location:{},crypto:require('node:crypto').webcrypto,
    document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
    window:{scrollTo:noop,addEventListener:noop},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,URLSearchParams
  });
  script.runInContext(context);
  const run=s=>vm.runInContext(s,context);
  run(`localStorage.setItem(KEY+'-hof3',JSON.stringify(old));
    Object.assign(MP,{db,uid,ok:true});initCareers(db);`);
  return run;
}
(async()=>{
  const legacy={name:'Mikołaj Kowal',pos:'ATT',g:50,m:130,peak:70,titles:4,balls:1,clubs:['Test']};
  const a=client('a',[legacy]),b=client('b');
  a('UI.rankAll=true');b('UI.rankAll=true');
  await tick();refresh();
  assert.ok(b('homeRank()').includes(legacy.name));
  a("MP.list=[{...old[0],uid:'a',ret:true,v:3}];syncCareers()");
  assert.equal(rows.size,1);
  const end="G=newCareer('Jan','MID',{},{});retire(G);hofAdd(G.career);";
  a(end);await tick();a(end);await tick();refresh();
  assert.equal(rows.size,3);
  a("G=newCareer('Solo','ATT',{},{});MP.list=[]");
  assert.equal(a('homeRank()'),b('homeRank()'));
  assert.equal(a('worldRank()'),b('worldRank()'));
  offline=true;b(end);await tick();
  assert.equal(rows.size,3);
  offline=false;refresh();await tick();refresh();
  assert.equal(rows.size,4);
  assert.equal(a('homeRank()'),b('homeRank()'));
  console.log('Global ranking, migration, duplicate stats and offline retry OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
