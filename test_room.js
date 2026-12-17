const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = new vm.Script(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'));

function client(db,uid,town,pos){
  const noop=()=>{},app={querySelector:()=>null},storage=new Map();
  const context=vm.createContext({
    db,uid,town,pos,navigator:{},location:{search:'?pokoj=test'},
    document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
    window:{scrollTo:noop,addEventListener:noop},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setInterval:(fn,delay)=>{if(delay===2000)context.poll=fn;return 1;},clearInterval:noop,setTimeout:noop,clearTimeout:noop,URLSearchParams
  });
  script.runInContext(context);
  const run=s=>vm.runInContext(s,context);
  run(`Object.assign(MP,{db,uid,ok:true});act('joinnew',{c:'test'});
    Object.assign(UI.cr,{name:uid,town});act('pos',{k:pos});act('start',{});`);
  return run;
}
async function test(pos,draw,simultaneous){
  let world,version=0;
  const db={
    doc:()=>({get:async()=>({exists:!!world,stamp:version,data:()=>structuredClone(world)}),set:async()=>{}}),
    collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
    async saveWorld(code,w,v){
      if(version!==v)return false;
      version++;world=structuredClone(w);return true;
    }
  };
  const a=client(db,'Adam','Trzcianka','ATT'), b=client(db,'Jan','Pęckowo',pos);
  await new Promise(setImmediate);
  assert.equal(world.players.length,2);
  assert.equal(a('UI.screen'),'lobby');
  a('Math.random=()=>'+draw);
  await Promise.all([a("lobbyAction('draw')"),simultaneous?b("lobbyAction('draw')"):null]);
  if(!simultaneous)await b("poll()");
  await new Promise(setImmediate);
  assert.equal(world.town,draw?'Pęckowo':'Trzcianka');
  assert.equal(a('G.cid'),b('G.cid'));
  assert.ok(a('clubOf().name').endsWith(world.town));
  assert.equal(a('clubOf().name'),b('clubOf().name'));
  assert.equal(a('loadN(1).p.pos'),'ATT');
  assert.equal(b('loadN(1).p.pos'),pos);
  assert.equal(version,3);
  const late=client(db,'Ola','Lubasz','DEF');
  await new Promise(setImmediate);
  assert.equal(late('G.cid'),a('G.cid'));
  assert.equal(late('G.p.pos'),'DEF');
  assert.equal(version,3);
}
(async()=>{
  await test('ATT',0,true);
  await test('MID',0.99,false);
  console.log('Room draw OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
