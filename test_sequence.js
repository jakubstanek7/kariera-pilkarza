const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const noop=()=>{},docs=new Map();
const lineup=['DEF','MID','ATT','GK'].map(pos=>({name:pos,pos,team:pos==='GK'?'B':'A',ovr:90}));
function client(player){
 const app={dataset:{},querySelector:()=>null};
 const c=vm.createContext({console,player,lineup,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,getElementById:()=>app,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},localStorage:{removeItem:noop,getItem:noop,setItem:noop},
  setTimeout:(fn,ms)=>ms===900?setTimeout(fn,2):null,clearTimeout:noop,setInterval:noop,clearInterval:noop,
  async write(code,key,value){
   if(value&&!docs.has(key))docs.set(key,structuredClone(value));
   return structuredClone(docs.get(key));
  }});
 vm.runInContext(source+`
 G=newCareer(player.name,player.pos,{},{});G.wcode='room';
 G.S={year:2039,myClubName:player.name,st:{g:0,a:0,cs:1,rs:7},cup:{}};
 MP.db={shootout:write};
 const match={me:player.team,opp:player.team==='A'?'B':'A',min:90,r:7,cs:true,g:0,a:0,saves:0,comp:'C',label:'Puchar — Finał',hn:'A',an:'B',gh:0,ga2:0,gf:0,ga:0,pen:'k+',goalMinutes:[],homeMinutes:[],awayMinutes:[],lastMinute:true,finalLineup:lineup,kicker:lineup[0]};
 while(finalSequence(lineup,'A','B',shootoutKey(match),[1,1,0,1]).team!=='A'||!finalSequence(lineup,'A','B',shootoutKey(match),[1,1,0,1]).goal){if(++G.S.year>2200)throw Error('seed');}
 liveStart(match,'Finał','key');liveEnd();
 `,c,{timeout:2000});
 return code=>vm.runInContext(code,c);
}
(async()=>{
 const clients=lineup.map(client);
 for(const side of [0,1,2]){
  for(const keeper of [0,1,2]){
   const shot=clients[0]("finalSequence(lineup.slice(2),'A','B','angle',["+side+","+keeper+"])");
   assert.equal(shot.flight.side,side);assert.equal(shot.flight.keeper,keeper);
   if(side===keeper)assert.ok(shot.save&&!shot.goal);
  }
  const solo=clients[0]("finalSequence([lineup[2]],'A','B','solo',["+side+"])");
  assert.equal(solo.flight.side,side);assert.ok(solo.flight.miss||solo.goal||solo.denied);
 }
 const seen=[];
 for(let n=0;n<200;n++){
  for(const [i,run] of clients.entries()){
   assert.ok(!run('LIVE.error'));
   if(run('LIVE.canChoose')){
    seen.push(lineup[i].pos);
    run('takeKick('+[1,1,0,1][i]+')');
   }
  }
  if(clients.every(run=>run('LIVE.done')))break;
  await new Promise(resolve=>setTimeout(resolve,5));
 }
 assert.deepEqual(seen,['DEF','MID','ATT','GK']);
 for(const run of clients)assert.ok(run('LIVE.done&&match.gh===1&&match.ga2===0&&match.shootout.winner==="A"'));
 assert.equal(clients[1]('G.S.st.a'),1);
 assert.equal(clients[2]('G.S.st.g'),1);
 const replay=client(lineup[2]);
 await new Promise(resolve=>setTimeout(resolve,25));
 assert.ok(replay('LIVE.done&&G.S.st.g===1'));
 console.log('Four synchronized decisions, shared goal and replay OK');
})().catch(e=>{console.error(e);process.exit(1);});
