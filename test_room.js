const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = new vm.Script(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n'));

function client(db,uid,town,pos,code='test'){
  const noop=()=>{},app={querySelector:()=>null},storage=new Map();
  const context=vm.createContext({
    db,uid,town,pos,code,crypto:require("node:crypto").webcrypto,navigator:{},location:{search:'?pokoj=test'},
    document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
    window:{scrollTo:noop,addEventListener:noop},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setInterval:(fn,delay)=>{if(delay===2000)context.poll=fn;return 1;},clearInterval:noop,setTimeout:noop,clearTimeout:noop,URLSearchParams
  });
  script.runInContext(context);
  const run=s=>vm.runInContext(s,context);
  run('Object.assign(MP,{db,uid,ok:true})');
  if(code)run(`act('joinnew',{c:code});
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
  await b("poll()");
  await new Promise(setImmediate);
  assert.equal(world.town,draw?'Pęckowo':'Trzcianka');
  assert.equal(a('G.cid'),b('G.cid'));
  if(world.town==='Trzcianka')assert.ok(a('clubOf().rks'));
  else assert.ok(a('clubOf().name').endsWith(world.town));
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
async function creatorOnly(){
  let world,version=0,roomCode;
  const db={
    doc:()=>({get:async()=>({exists:true,stamp:version,data:()=>structuredClone(world)}),set:async()=>{}}),
    collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
    async saveWorld(code,data,previous){
      if(world&&version!==previous)return false;
      roomCode=code;world=structuredClone(data);version++;return true;
    }
  };
  const host=client(db,'Adam','Trzcianka','ATT',null);
  await host("act('room',{})");
  assert.equal(world.hostUid,'Adam');
  assert.equal(host('UI.room'),roomCode);
  const guests=['Jan','Ola'].map(uid=>client(db,uid,'Lubasz','MID',roomCode));
  await new Promise(setImmediate);
  assert.equal(world.players.length,2);
  assert.ok(!guests[0]('lobbyScr()').includes('data-a=draw'));
  await guests[0]("lobbyAction('draw')");
  assert.equal(world.pending,true);
  host("act('joinnew',{c:UI.room});Object.assign(UI.cr,{name:uid,town});act('start',{})");
  await new Promise(setImmediate);
  assert.ok(host('lobbyScr()').includes('data-a=draw'));
  await guests[1]('poll()');
  assert.ok(guests[1]('lobbyScr()').includes('Adam'));
  await guests[1]("UI.lobby.hostUid=uid;lobbyAction('draw')");
  assert.equal(world.pending,true);
  await host("lobbyAction('leave')");
  await guests[0]("lobbyAction('draw')");
  assert.equal(world.pending,true);
  host("act('start',{})");
  await new Promise(setImmediate);
  await host("lobbyAction('draw')");
  assert.equal(world.drawn,true);
  for(const guest of guests){
    await guest('poll()');
    assert.equal(guest('G.cid'),host('G.cid'));
  }
  console.log('Creator starts even when guests joined first');
}
async function largeRoom(){
  const ui=fs.readFileSync(__dirname+'/ui.js','utf8');
  let world,version=0,conflicts=0;
  const docs=new Map(),members=new Map();
  const sb={from(){
    const filters={};
    return {
      select(){return this;},
      eq(k,v){filters[k]=v;return this;},
      then(resolve){resolve({data:[...members.values()].map(data=>({data}))});},
      async maybeSingle(){return {data:docs.get(filters.coll+filters.id)};},
      async insert(row){
        const id=row.coll+row.id;
        if(docs.has(id))return {error:{code:'23505'}};
        docs.set(id,structuredClone(row));return {};
      }
    };
  }};
  const db={
    doc:key=>({get:async()=>({exists:!!world,stamp:version,data:()=>structuredClone(world)}),
      async set(x){if(key.startsWith('wplayers/'))members.set(x.uid,structuredClone(x));}}),
    collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
    async saveWorld(code,w,v){
      if(version!==v){conflicts++;return false;}
      version++;world=structuredClone(w);return true;
    }
  };
  const clients=Array.from({length:20},(_,i)=>client(db,'Player'+i,'Town'+String.fromCharCode(65+i),['ATT','MID','DEF'][i%3]));
  await new Promise(setImmediate);
  assert.equal(world.players.length,20);
  assert.ok(conflicts>0);
  assert.equal(world.hostUid,'Player0');
  await Promise.all(clients.slice(1).map(c=>c("lobbyAction('draw')")));
  assert.equal(world.pending,true);
  await clients[0]("lobbyAction('draw')");
  await Promise.all(clients.slice(1).map(c=>c('poll()')));
  assert.equal(new Set(clients.map(c=>c('clubOf().name'))).size,1);
  assert.equal(members.size,20);
  Object.assign(db,vm.runInNewContext('({'+ui.slice(ui.indexOf('async europe('),ui.indexOf('async saveWorld('))+'})',{sb}));
  let matches=0;
  for(const year of [2026,2027,2028]){
    clients.forEach((c,i)=>c('G.year='+year+';G.phase="hub";G.nextInj='+(i===0?'{d:5}':'null')+';mpPublish()'));
    const seasons=await Promise.all(clients.map(c=>c('(async()=>{G.S=await simulateSeason();return G.S})()')));
    assert.equal(seasons[0].inj.d,5);
    for(const [j,m] of seasons[0].m.entries()){
      if(m.comp==='N')continue;
      matches++;
      const games=seasons.map(s=>s.m[j]);
      assert.equal(new Set(games.map(g=>JSON.stringify([g.label,g.opp,g.gf,g.ga,g.pen,g.homeMinutes,g.awayMinutes]))).size,1);
      const starters=games.filter(g=>g.min>=70).length;
      assert.ok(starters<=10);
      assert.ok(games.filter(g=>g.min>0&&g.min<70).length<=5);
      assert.ok(games.reduce((n,g)=>n+g.min,0)<=900);
      assert.ok(games.reduce((n,g)=>n+g.g,0)<=m.gf);
      for(const [i,g] of games.entries()){
        if(i===0&&g.slot<5)assert.equal(g.min,0);
        if(!g.min)assert.equal(g.g+g.a,0);
        for(const [k,view] of games.entries()){
          if(k===i)continue;
          const other=view.mg['Player'+i];
          assert.equal(other?.g||0,g.g);
          assert.equal(other?.a||0,g.a);
        }
      }
    }
  }
  // Two squads, two players with the same name on each side.
  clients.forEach((c,i)=>c('G.year=2030;G.phase="hub";G.p.name="Twin"+'+Math.floor(i/2)+';'+
    (i>=10?'G.cid=G.clubs.find(x=>x.lg===clubOf().lg&&x.id!==G.cid).id;':'')+'mpPublish()'));
  const split=await Promise.all(clients.map(c=>c('simulateSeason()')));
  assert.equal(new Set(split.map(s=>s.myClubName)).size,20);
  const meetings=split[0].m.filter(m=>m.comp==='L'&&m.opp===clients[10]('clubOf().name'));
  assert.equal(meetings.length,2);
  for(const match of meetings){
    const games=split.map(s=>s.m.find(m=>m.comp==='L'&&m.slot===match.slot));
    for(const [i,g] of games.entries()){
      assert.equal(g.gf,i<10?match.gf:match.ga);
      assert.equal(g.ga,i<10?match.ga:match.gf);
      assert.equal(JSON.stringify(g.homeMinutes),JSON.stringify(match.homeMinutes));
      assert.equal(JSON.stringify(g.awayMinutes),JSON.stringify(match.awayMinutes));
      const rival=games[i<10?10:0].og[split[i].myClubName];
      assert.equal(rival?.g||0,g.g);
      assert.equal(rival?.a||0,g.a);
    }
  }
  console.log('20 simultaneous joins, shared matches:',matches);
}
(async()=>{
  await creatorOnly();
  await largeRoom();
  await test('ATT',0,true);
  await test('MID',0.99,false);
  console.log('Room draw OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
