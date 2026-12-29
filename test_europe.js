const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const engine = fs.readFileSync(__dirname+'/engine.js','utf8');
const ui = fs.readFileSync(__dirname+'/ui.js','utf8');

// Simulate the unique (coll,id) constraint and concurrent reads before insertion.
const docs = new Map();
let collisions = 0;
const sb = {from(){
  const q = {};
  return {
    select(){return this;},
    eq(k,v){q[k]=v;return this;},
    async maybeSingle(){return {data:structuredClone(docs.get(q.id))};},
    async insert(row){
      if(docs.has(row.id)){collisions++;return {error:{code:'23505'}};}
      docs.set(row.id,structuredClone(row));return {};
    }
  };
}};
const db=vm.runInNewContext('({'+ui.slice(ui.indexOf('async europe('),ui.indexOf('async nationalRoster('))+'})',{sb});
const source = engine + '\n' + ui.slice(ui.indexOf('async function simulateSeason'),ui.indexOf('async function seasonAction'));
const script=new vm.Script(source+`
const G=newCareer('Adam','ATT',{},{code:'atleti9'}); // Atlético wins this bracket in the expanded world.
const atletico=G.clubs.find(c=>c.name==='Atlético Madryt');
G.cid=atletico.id;
atletico.lastPos=0;
G.p.ovr=98;
if(second){
  G.p.name='Bartek';G.p.ovr=78;
  G.ghosts=[{name:'Adam',ovr:98,pos:'ATT',club:atletico.name,h:{2026:{club:atletico.name,ovr:98}}}];
}
if(stale){atletico.lastPos=19;atletico.drift=-4;}
if(opponent!=null)G.cid=opponent;
const MP={ok:true,db},seasonRoster=async()=>undefined;
(async()=>{
  const S=G.S=await simulateSeason();
  const matches=S.m.filter(m=>m.comp==='E').map(({label,hn,an,gh,ga2,pen})=>({label,hn,an,gh,ga2,pen}));
  finishSeason(G,S);
  return JSON.stringify({matches,eu:S.eu,winners:G.euro,trophy:G.cab.some(x=>x.t==='Liga Mistrzów')});
})()`);
async function simulate(second,stale,opponent){
  return JSON.parse(await script.runInNewContext({second,stale,opponent,db}));
}
(async()=>{
  const [a,b]=await Promise.all([simulate(false,false),simulate(true,true)]);
  assert.equal(collisions,1);
  assert.deepEqual(a,b);
  assert.equal(a.eu.won,true);
  assert.equal(a.trophy,true);
  assert.equal(a.matches.length,4);
  const partner=await simulate(true,false);
  assert.deepEqual(a,partner);
  const other=a.winners.clF.find(id=>id!==a.winners.cl);
  const rival=await simulate(true,true,other);
  assert.deepEqual(a.winners,rival.winners);
  assert.equal(rival.eu.out,'Finał');
  assert.equal(rival.trophy,false);
  const final=a.matches.at(-1),lost=rival.matches.at(-1);
  assert.deepEqual({...final,pen:final.pen?'k-':null},lost);
  assert.equal(docs.size,1);
  console.log('Atlético: shared bracket, results, winner and trophies OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
