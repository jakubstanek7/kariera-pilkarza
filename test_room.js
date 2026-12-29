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
    doc:key=>({get:async()=>key.startsWith('europe/')?{exists:false}:({exists:!!world,stamp:version,data:()=>structuredClone(world)}),set:async()=>{}}),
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
// Drawn stories: the founder turns them on, everybody gets another one, and coming back never draws again.
async function stories(on,forcePair=false){
  let world,version=0;
  const db={
    doc:key=>({get:async()=>key.startsWith('europe/')?{exists:false}:({exists:!!world,stamp:version,data:()=>structuredClone(world)}),set:async()=>{}}),
    collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
    async saveWorld(code,w,v){if(version!==v)return false;version++;world=structuredClone(w);return true;}
  };
  const a=client(db,'Adam','Lubasz','ATT');await new Promise(setImmediate);
  const others=[];for(const uid of ['Jan','Ola','Ewa']){others.push(client(db,uid,'Lubasz','MID'));await new Promise(setImmediate);}
  assert.match(a('lobbyScr()'),/data-a=lobbyStory/);await others[0]('poll()');assert.ok(!others[0]('lobbyScr()').includes('data-a=lobbyStory'));
  await others[0]("act('lobbyStory',{k:'1'})");await new Promise(setImmediate);assert.ok(!world.story,'only the founder decides');
  if(on){a("act('lobbyStory',{k:'1'})");await new Promise(setImmediate);assert.equal(world.story,true);await others[0]('poll()');assert.match(others[0]('lobbyScr()'),/Losowe historie/);}
  if(forcePair)a("const realDeal=dealStories;dealStories=ids=>{let first=true;return realDeal(ids,()=>{if(!first)return .99;first=false;return 0;});}");
  await a("lobbyAction('draw')");for(const o of others)await o('poll()');await new Promise(setImmediate);
  const all=[a,...others],ids=all.map(r=>r('G.origin?.id'));
  if(forcePair){
    const paired=all.filter(r=>r('originOf(G)?.pairClub'));
    assert.equal(paired.length,2);
    assert.deepEqual(paired.map(r=>r('clubOf().name')).sort(),['FC Barcelona','Real Madrid']);
    for(const r of paired){
      assert.equal(r("G.origin.peer"),paired.find(x=>x!==r)('G.p.name'));
      assert.ok(r('G.firstClub===G.cid&&G.origin.promise.cid===G.cid&&!G.origin.bids'));
      assert.ok(r("G.drawPlayers.filter(p=>p.pairClub).length===2"));
    }
    const roster=all.map(r=>r("({uid:MP.uid,name:G.p.name,pos:G.p.pos,...clubEntry(G)})"));
    let cups;
    db.clubRoster=async()=>structuredClone(roster);
    db.europe=async(code,year,draw)=>structuredClone(cups??=draw());
    const [barca,real]=await Promise.all(paired.map(r=>r("simulateSeason().then(s=>s.m.filter(x=>x.comp==='L'&&derbyName(x)==='El Clásico'))")));
    assert.equal(barca.length,2);assert.equal(real.length,2);
    for(const a of barca){
      const b=real.find(x=>x.home!==a.home);
      assert.equal(a.gf,b.ga);assert.equal(a.ga,b.gf);assert.equal(a.me,b.opp);
    }
    const late=client(db,'Late','Lubasz','DEF');await new Promise(setImmediate);
    assert.ok(!late('originOf(G)?.pairClub'));
    const reconnect=client(db,paired[0]('G.p.name'),'Lubasz','MID');await new Promise(setImmediate);
    assert.equal(reconnect('clubOf().name'),paired[0]('clubOf().name'));
    assert.equal(reconnect('G.origin.peer'),paired[0]('G.origin.peer'));
  }
  const shared=all.filter(r=>!r('originOf(G)?.pairClub'));
  for(const r of shared)assert.equal(r('G.firstClub'),shared[0]('G.firstClub'));
  for(const r of all.filter(r=>r('originOf(G)?.pairClub')))assert.equal(r('G.clubs[G.firstClub].name'),r('originOf(G).pairClub'));
  if(!on){assert.deepEqual(ids,[undefined,undefined,undefined,undefined]);assert.equal(world.stories,undefined);return;}
  assert.equal(new Set(ids).size,4);assert.ok(!ids.includes('brat'));assert.equal(a('UI.celeb[0].scene.type'),'origin');
  for(let i=0;i<2;i++){const late=client(db,'Iga','Lubasz','DEF');await new Promise(setImmediate);ids[4+i]=late('G.origin.id');const again=client(db,'Jan','Lubasz','MID');await new Promise(setImmediate);assert.equal(again('G.origin.id'),ids[1]);}
  assert.equal(ids[4],ids[5]);assert.ok(!ids.slice(0,4).includes(ids[4]));
  // Friends see the story, and the club is told only after it has been chosen.
  a("var sent=[];MP.db.doc=k=>({set:async d=>{sent.push(d);}});G.origin=null;G.hseq={};startOrigin(G,'talent');mpPublish()");
  assert.equal(a('sent[0].org'),'talent');assert.ok(!a('sent[0].h && sent[0].h[G.year]'));a("signTalent(G,1);sent.length=0;mpPublish()");assert.equal(a('sent[0].h[G.year].club'),a('clubOf().name'));
  a("MP.wl=[{uid:'x',name:'Ola',pos:'ATT',ovr:60,age:16,club:'A',lg:'B',y:G.year,org:'pad'},{uid:'y',name:'Z',pos:'ATT',ovr:60,age:16,club:'A',lg:'B',y:G.year,org:'toString'}]");
  assert.equal((a('friendCards()').match(/Historia:/g)||[]).length,1);assert.match(a('friendCards()'),/Historia: Mistrz pada/);
}
async function creatorOnly(){
  let world,version=0,roomCode;
  const db={
    doc:key=>({get:async()=>key.startsWith('europe/')?{exists:false}:({exists:true,stamp:version,data:()=>structuredClone(world)}),set:async()=>{}}),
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
  assert.ok(host('lobbyScr()').includes('data-a=kick'));
  assert.ok(!guests[0]('lobbyScr()').includes('data-a=kick'));
  await guests[1]("act('kick',{uid:'Jan'})");
  await host("act('kick',{uid:'Adam'})");
  assert.equal(world.players.length,3);
  await host("act('kick',{uid:'Jan'})");
  assert.equal(world.players.length,2);
  await guests[0]('poll()');
  assert.equal(guests[0]('UI.screen'),'home');
  assert.ok(guests[0]('UI.toast').includes('usunął'));
  const retry=client(db,'Jan','Lubasz','MID',roomCode);
  await new Promise(setImmediate);
  assert.equal(retry('UI.screen'),'home');
  assert.equal(world.players.length,2);
  await host("act('restoreGuest',{uid:'Jan'})");
  guests[0]=client(db,'Jan','Lubasz','MID',roomCode);
  await new Promise(setImmediate);
  assert.equal(world.players.length,3);
  await host("lobbyAction('leave')");
  await guests[0]("lobbyAction('draw')");
  assert.equal(world.pending,true);
  host("act('start',{})");
  await new Promise(setImmediate);
  const kicked=client(db,'Extra','Lubasz','ATT',roomCode);
  await new Promise(setImmediate);
  await host("act('kick',{uid:'Extra'})");
  await host("lobbyAction('draw')");
  await kicked('poll()');
  assert.equal(kicked('UI.screen'),'home');
  assert.ok(!world.drawPlayers.some(p=>p.uid==='Extra'));
  const rejoin=client(db,'Extra','Lubasz','ATT',roomCode);
  await new Promise(setImmediate);
  assert.equal(rejoin('UI.screen'),'home');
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
    doc:key=>({get:async()=>key.startsWith('europe/')?{exists:docs.has(key.replace('/',''))}:({exists:!!world,stamp:version,data:()=>structuredClone(world)}),
      async set(x){if(key.startsWith('wplayers/'))members.set(x.uid,structuredClone(x));}}),
    collection:()=>({where:()=>({onSnapshot:()=>()=>{}})}),
    async saveWorld(code,w,v){
      if(version!==v){conflicts++;return false;}
      version++;world=structuredClone(w);return true;
    }
  };
  const clients=Array.from({length:20},(_,i)=>client(db,'Player'+i,'Town'+String.fromCharCode(65+i),i>=18?'GK':['ATT','MID','DEF'][i%3]));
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
  // The draw fallback must not add a retired player to a new lineup.
  members.set('Gone',{uid:'Gone',ret:true});
  const lineup=await db.clubRoster('test',2025,members.get('Player0'),[{uid:'Gone'}]);
  assert.ok(!lineup.some(p=>p.uid==='Gone'));
  members.delete('Gone');
  let matches=0;
  for(const year of [2026,2027,2028,2029]){
    clients.forEach((c,i)=>c('G.year='+year+';G.phase="hub";G.nextInj='+(i===0?'{d:5}':'null')+';mpPublish()'));
    const seasons=await Promise.all(clients.map(c=>c('(async()=>{G.S=await simulateSeason();return G.S})()')));
    assert.equal(seasons[0].inj.d,5);
    for(const [j,m] of seasons[0].m.entries()){
      if(m.comp==='N')continue;
      matches++;
      const games=seasons.map(s=>s.m[j]);
      assert.equal(new Set(games.map(g=>JSON.stringify([g.label,g.opp,g.gf,g.ga,g.pen,g.homeMinutes,g.awayMinutes]))).size,1);
      const keepers=games.slice(18);
      assert.ok(keepers.filter(g=>g.min>0).length<=1);
      assert.ok(keepers.every(g=>g.g===0&&(!g.min||g.min===90&&Number.isInteger(g.saves))));
      const starters=games.slice(0,18).filter(g=>g.min>=70).length;
      assert.ok(starters<=10);
      assert.ok(games.filter(g=>g.min>0&&g.min<70).length<=5);
      assert.ok(games.slice(0,18).reduce((n,g)=>n+g.min,0)<=900);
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
  const fourth=client(db,'Late4','Lubasz','DEF');
  await new Promise(setImmediate);
  assert.equal(fourth('UI.screen'),'game');
  members.delete('Late4');
  // Two squads, two players with the same name on each side.
  clients.forEach((c,i)=>c('G.year=2030;G.phase="hub";G.p.name="Twin"+'+Math.floor(i/2)+';'+
    (i>=10?'G.cid=G.clubs.find(x=>x.lg===clubOf().lg&&x.id!==G.cid).id;':'')+'mpPublish()'));
  const split=await Promise.all(clients.map(c=>c('simulateSeason()')));
  const fifth=client(db,'Late5','Lubasz','DEF');
  await new Promise(setImmediate);
  assert.equal(fifth('UI.screen'),'home');
  assert.ok(fifth('UI.toast').includes('5. sezon'));
  assert.equal(fifth('loadN(1)'),null);
  assert.ok(!members.has('Late5'));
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
  const viewer=clients[0],player=clients[1];
  viewer(`MP.wl=Array.from({length:20},(_,i)=>({
    uid:'Player'+i,name:'Name'+i,club:'FC',y:2029,g:10*i,world:G.wcode
  }));
  MP.wl.push({name:'OtherRoom',world:'other',balls:10},{name:'Retired',ret:true,balls:12});
  UI.tab='rank';`);
  const table=viewer('rankScr()');
  assert.equal((table.match(/<tr class=/g)||[]).length,20);
  assert.ok(table.includes('Name0 (Ty)'));
  assert.ok(table.includes('<td><b>51</b></td><td>👑 Lider'));
  assert.ok(table.includes('<td><b>0</b></td><td>51'));
  assert.ok(!table.includes('OtherRoom')&&!table.includes('Retired'));
  const tied=viewer('MP.wl[0].g=190;rankScr()');
  assert.equal((tied.match(/👑 Lider/g)||[]).length,2);
  assert.ok(tied.includes('<td>3</td>'));
  assert.ok(viewer("UI.rk='world';rankScr().includes('Globalny ranking karier')"));
  console.log('Room standings, ties and point gaps OK');
  viewer(`MP.db={collection:()=>({where:()=>({onSnapshot(fn){globalThis.updateRoom=fn;}})})};
    mpWorldSub();
    globalThis.refreshRoom=ret=>{
      const row={v:3,uid:'Player1',name:'RetirementTest',club:clubOf().name,ovr:70,y:G.year,ret};
      MP.list=[row];MP.peers=[{...row,ret:false}];updateRoom({docs:[{data:()=>row}]});
    };
    refreshRoom(false)`);
  assert.ok(viewer("mpScr().includes('RetirementTest')&&cmpCard().includes('RetirementTest')"));
  player("MP.room={presence:data=>globalThis.presence=data};mpPresence()");
  assert.ok(player('presence.name'));
  player("act('retire',{})");
  assert.equal(player('presence'),null);
  assert.ok(members.get('Player1').ret);
  viewer('refreshRoom(true)');
  assert.ok(viewer("!mpScr().includes('RetirementTest')&&!cmpCard().includes('RetirementTest')&&!G.ghosts.length"));
  viewer('refreshRoom(false)');
  assert.equal(viewer('G.ghosts.length'),1);
  console.log('Retirement and return OK');
  console.log('20 simultaneous joins, shared matches:',matches);
}
(async()=>{
  await creatorOnly();
  await stories(true);await stories(true,true);await stories(false);console.log('Room stories OK');
  await largeRoom();
  await test('ATT',0,true);
  await test('MID',0.99,false);
  console.log('Room draw OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
