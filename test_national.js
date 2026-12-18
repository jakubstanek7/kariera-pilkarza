const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const script=new vm.Script(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'));
const testSquad=[
 {uid:'a',name:'Adam',pos:'ATT',ovr:93},
 {uid:'b',name:'Bartek',pos:'MID',ovr:88},
 {uid:'c',name:'Kuba',pos:'DEF',ovr:45}
];
async function simulate(me,year,code,league){
 const noop=()=>{},app={querySelector:()=>null};
 const ctx=vm.createContext({me,year,code,league,testSquad,navigator:{},location:{},
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},setInterval:noop,clearInterval:noop,setTimeout:noop,URLSearchParams
 });
 script.runInContext(ctx);
 return vm.runInContext(`(async()=>{
  G=newCareer(me.name,me.pos,{},{code});G.year=year;
  G.cid=G.clubs.find(c=>c.lg===league).id;
  G.p.ovr=me.ovr;
  // Simulate stale ratings arriving after the room's tournament was locked.
  G.ghosts=testSquad.filter(p=>p.uid!==me.uid).map(p=>({...p,ovr:50,club:'other',y:year,t:Date.now()}));
  Object.assign(MP,{uid:me.uid,ok:true,room:{},db:{nationalRoster:async()=>testSquad}});
  G.S=runSeason(G,await seasonRoster());
  liveRender=()=>{};
  const matches=G.S.m.filter(m=>m.comp==='N').map(m=>{
    liveStart(m,m.label,mkey(m));
    return {key:mkey(m),slot:m.slot,wait:syncFriends(m),pen:LIVE.pens,
      ev:LIVE.ev.map(e=>[e.min,e.side,e.who.split(' (TY)').join('').split(' 👤').join('')]),
      ga:m.ga,gf:m.gf,stats:{...m.mg,[me.name]:{g:m.g,a:m.a}}};
  });
  return {matches,called:G.S.called,winner:G.ntw.w,groups:G.S.ntt.groups};
 })()`,ctx);
}
(async()=>{
 let count=0;
 for(const year of [2027,2029]){
  for(let k=0;k<8;k++){
   const games=await Promise.all(testSquad.map((me,i)=>simulate(me,year,'nt'+k,['epl','ekl','klb'][i])));
   const [a,b,c]=JSON.parse(JSON.stringify(games));
   assert.equal(c.called,false);
   assert.equal(c.winner,a.winner);
   assert.deepEqual(a.groups,b.groups);
   if(!a.called||!b.called)continue;
   assert.equal(a.matches.length,b.matches.length);
   a.matches.forEach((m,i)=>{
     count++;
     const n=b.matches[i];
     assert.notEqual(m.slot,n.slot);
     assert.deepEqual(m.wait,['Bartek']);
     assert.deepEqual(n.wait,['Adam']);
     for(const key of ['key','ga','gf','pen','ev'])assert.deepEqual(m[key],n[key]);
     for(const who of ['Adam','Bartek'])assert.deepEqual(m.stats[who]||{g:0,a:0},n.stats[who]||{g:0,a:0});
   });
  }
 }
 assert.ok(count>0);
 console.log('National matches synchronized:',count);
})().catch(err=>{console.error(err);process.exitCode=1;});
