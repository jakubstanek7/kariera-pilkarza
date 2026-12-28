// VAR: a rare extra, 60/40, checked right after the goal, skipping lands on the check, official score untouched.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const noop=()=>{},plain=x=>JSON.parse(JSON.stringify(x));
function client(name){
 const timers=[],panels=[];
 const node=()=>({dataset:{},classList:{add:noop,remove:noop},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],remove(){this.gone=true;}});
 const live=node();
 const c=vm.createContext({console,structuredClone,location:{},navigator:{},URLSearchParams,panels,
  document:{body:{appendChild:el=>{if(el.className?.includes('videoReview'))panels.push(el);}},createElement:node,
   querySelector:q=>q==='#app'?node():null,getElementById:id=>id==='live'?live:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},localStorage:{removeItem:noop,getItem:()=>null,setItem:noop},
  setTimeout:(fn,ms)=>{if(ms===3300)timers.push(fn);return 0;},clearTimeout:noop,setInterval:()=>1,clearInterval:noop});
 vm.runInContext(source+`
 G=newCareer('${name}','ATT',{},{});G.wcode='room';G.S={year:2030,myClubName:'${name}',st:{},m:[]};
 const match=(gh,ga,extra={})=>({me:'A',opp:'B',hn:'A',an:'B',gh,ga2:ga,gf:gh,ga,min:0,g:0,a:0,comp:'E',label:'Liga Mistrzów — 1/2',
  homeMinutes:Array.from({length:gh},(_,i)=>20+i*30),awayMinutes:Array.from({length:ga},(_,i)=>70+i*5),...extra});
 `,c);
 return {run:code=>vm.runInContext(code,c),verdict:async()=>{assert.equal(timers.length,1);timers.pop()();await new Promise(setImmediate);},panels,live};
}
(async()=>{
 const a=client('Jan'),b=client('Adam');
 let denied=0,checked=0;const N=12000;
 for(let i=0;i<N;i++){
  a.run(`liveStart(match(1,1),'x','k${i}')`);
  const ev=plain(a.run('LIVE.ev')),checks=ev.filter(e=>e.review);
  if(i<150){b.run(`liveStart(match(1,1),'x','k${i}')`);assert.deepEqual(plain(b.run('LIVE.ev')).map(e=>[e.min,e.side,e.review]),ev.map(e=>[e.min,e.side,e.review]));}
  assert.ok(checks.length<2);
  if(!checks.length){assert.equal(ev.length,2);continue;}
  checked++;
  if(checks[0].review==='denied'){denied++;assert.equal(ev.length,3);assert.ok(checks[0].min>70&&checks[0].min<90);}
  else assert.equal(ev.length,2);
 }
 assert.ok(Math.abs(checked/N-.12)<.02,'checked share '+checked/N);assert.ok(Math.abs(denied/checked-.4)<.05,'denied share '+denied/checked);
 // The scoreboard stays put while the goal feed follows the latest scorer.
 for(const meHome of [true,false]){
  const game=client('Mila'),feed={scrollTop:0,scrollHeight:920},view={scrollTop:0,scrollHeight:1560};
  game.live.querySelector=q=>q==='.events'?feed:q==='.matchView'?view:null;
  game.run(`liveStart(match(1,1,{me:'${meHome?'A':'B'}'}),'Final','fixture');
    Object.assign(LIVE,{intro:0,ev:[{side:'h',who:'A',min:12},{side:'a',who:'B',min:19}],shown:1,flash:5,h:1});
    liveRender()`);
  assert.ok(game.live.innerHTML.includes(meHome?'Nasz gol!':'Gol rywali'));
  assert.equal(feed.scrollTop,920);assert.equal(view.scrollTop,0);
  game.run('LIVE.shown=2;LIVE.a=1;liveRender()');
  assert.ok(game.live.innerHTML.includes(meHome?'Gol rywali':'Nasz gol!'));
  assert.ok(game.live.innerHTML.includes('event '+(meHome?'theirGoal':'ourGoal')+' right'));
  game.run('LIVE.pens=[4,5];liveEnd()');
  assert.ok(game.live.innerHTML.includes(meHome?'Porażka':'Wygrana!'));
  assert.ok(game.live.innerHTML.includes('Karne 4:5'));assert.equal(view.scrollTop,0);
 }
 // The final action uses the same odds.
 let goals=0,looked=0,off=0;
 a.run(`const squad4=['MID','ATT'].map(pos=>({name:pos,pos,team:'A',ovr:90}))`);
 for(let i=0;i<20000;i++){
  const r=a.run(`finalSequence(squad4,'A','B','s${i}',[1,1])`);
  if(!r.reviewed){assert.ok(!r.denied);goals+=r.goal||0;continue;}
  goals++;looked++;if(r.denied){off++;assert.equal(r.goal,0);assert.equal(r.scorer,null);}else assert.equal(r.goal,1);
 }
 assert.ok(Math.abs(looked/goals-.12)<.03&&Math.abs(off/looked-.4)<.07,`final checks ${looked}/${goals}, denied ${off}`);
 // No check in a clear win, a goalless game or before a last-minute sequence.
 for(const m of ['match(4,1)','match(0,0)','match(1,1,{lastMinute:true})'])for(let i=0;i<200;i++){
  a.run(`liveStart(${m},'x','n${i}')`);assert.ok(!a.run('LIVE.ev.some(e=>e.review)'));
 }
 for(const want of ['denied','ok'])for(const skip of [false,true]){
  const c=client('Ola');let i=0;
  do{c.run(`liveStart(match(1,1),'x','w${i++}')`);}while(c.run(`LIVE.ev.find(e=>e.review)?.review`)!==want);
  const e=plain(c.run('LIVE.ev.find(e=>e.review)')),before=e.review==='denied'?[1,1]:[1,0];
  const withGoal=[before[0]+(e.side==='h'),before[1]+(e.side==='a')];
  if(skip)c.run(`liveTap('skip')`);else for(let n=0;n<400&&!c.run('!!LIVE.review');n++)c.run('liveTick()');
  assert.equal(c.run('LIVE.min'),e.min);assert.equal(c.run('LIVE.intro'),0);assert.ok(!c.run('LIVE.done'));
  assert.deepEqual(plain(c.run('[LIVE.h,LIVE.a]')),withGoal);
  for(let n=0;n<20&&!c.panels.length;n++)c.run('liveTick()');
  assert.equal(c.panels.length,1);assert.equal(c.run('LIVE.min'),e.min);
  assert.match(c.panels[0].innerHTML,want==='denied'?/GOL ANULOWANY/:/GOL UZNANY/);
  await c.verdict();
  assert.deepEqual(plain(c.run('[LIVE.h,LIVE.a]')),want==='denied'?before:withGoal);
  assert.ok(!c.run('LIVE.done'));c.run('liveTick()');
  assert.equal(c.run('LIVE.min'),e.min+1);
  assert.match(c.live.innerHTML,want==='denied'?/<s>.*gol anulowany/:/gol uznany/);
  // The next skip, or simply playing on, finishes the match with the official score.
  if(skip)c.run(`liveTap('skip')`);else for(let n=0;n<100&&!c.run('LIVE.done');n++)c.run('liveTick()');
  assert.ok(c.run('LIVE.done'));assert.deepEqual(plain(c.run('[LIVE.h,LIVE.a]')),[1,1]);assert.equal(c.panels.length,1);
 }
 console.log('Rare VAR, 60/40, instant check, skip to VAR and official score OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
