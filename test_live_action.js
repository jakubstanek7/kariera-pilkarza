// Chances only decorate a live match: same score, same goals. The preview of a move leaves nothing running.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['engine.js','action_texts.js','reel_moves.js','reel_epic.js','live_action.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const noop=()=>{};let frames=[],clock=0;
const canvas={dataset:{},isConnected:true,width:720,height:560,getContext:()=>pen};
const grad={addColorStop:noop},pen=new Proxy({measureText:t=>({width:String(t).length*8}),createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true;}});
const node=()=>({dataset:{},style:{},width:0,height:0,getContext:()=>pen,classList:{add:noop,remove:noop},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],appendChild:noop,remove:noop,toDataURL:()=>''}),live=node();
const ctx=vm.createContext({assert,console,structuredClone,location:{},navigator:{},URLSearchParams,performance:{now:()=>clock},Path2D:class{},
 document:{body:{appendChild:noop},createElement:node,querySelector:q=>q==='#app'?node():null,getElementById:id=>id==='live'?live:null,addEventListener:noop},
 window:{scrollTo:noop,addEventListener:noop},localStorage:{removeItem:noop,getItem:()=>null,setItem:noop},
 requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},setTimeout:()=>0,clearTimeout:noop,setInterval:()=>1,clearInterval:noop});
ctx.play=ms=>{const now=frames;frames=[];clock+=ms;now.forEach(f=>f(clock));};ctx.waiting=()=>frames.length;ctx.canvas=canvas;ctx.screen=live;
vm.runInContext(source+`
const start=(pos,i,extra={},sk=null)=>{
 G=newCareer('Jan Kowalski',pos,{},{region:'wlkp_n',code:''});G.wcode=sk?'pokoj':null;G.S={year:2030,myClubName:'Jan Kowalski',st:{},m:[],club:G.cid};G.phase='playing';UI.play={i:0};
 const gf=i%4,ga=(i>>2)%3,g=pos==='ATT'?Math.min(gf,i%3):0,home=G.clubs[G.cid].name,times=(n,k)=>Array.from({length:n},(_,j)=>Math.min(89,7+(i*k+j*29)%82)).sort((a,b)=>a-b);
 const m={me:home,opp:'B',hn:home,an:'B',gh:gf,ga2:ga,gf,ga,min:90,g,a:pos==='MID'&&gf?1:0,saves:pos==='GK'?3:0,comp:'C',label:'Puchar Polski — Finał',r:7,homeMinutes:times(gf,7),awayMinutes:times(ga,11),...extra};
 G.S.m=[m];liveStart(m,'Mecz',sk);LIVE.intro=0;return m;
};
const run=()=>{for(let n=0;n<400&&!LIVE.done;n++){
  if(LIVE.review){settleReview(LIVE,LIVE.review);LIVE.review=null;}
  liveTick();const text=screen.innerHTML;assert.ok(!/undefined|NaN|\\{who\\}|\\{team\\}|object Object/.test(text),text.slice(0,300));}
 assert.ok(LIVE.done);};
let chances=0,own=0,fun=0;
for(const pos of ['ATT','MID','DEF','GK'])for(let i=0;i<60;i++){
 const m=start(pos,i),list=LIVE.ev.filter(e=>e.review!=='denied');
 assert.equal(list.filter(e=>e.side==='h').length,m.gf);assert.equal(list.filter(e=>e.side==='a').length,m.ga);
 for(const c of LIVE.chances){assert.ok(c.min>0&&c.min<LIVE.maxMin&&!LIVE.ev.some(e=>e.min===c.min),'chance at a goal');assert.ok(c.kind!=='me'||pos!=='GK');own+=c.kind==='me';fun+=c.kind==='any';}
 run();chances+=LIVE.chances.length;assert.equal(LIVE.h,m.gf);assert.equal(LIVE.a,m.ga);
 assert.equal(screen.innerHTML.split('event chance').length-1,LIVE.chances.length);
}
assert.ok(chances>600&&own>80&&fun>40,[chances,own,fun].join());
// Friends in one match see the same minutes; nobody shoots from the bench.
{const view=pos=>{start(pos,7,{},'para');return LIVE.chances.map(c=>[c.min,c.side]).join();};assert.equal(view('ATT'),view('ATT'));assert.equal(view('ATT'),view('DEF'));
 for(let i=0;i<30;i++){start('ATT',i,{min:0,g:0});assert.ok(LIVE.chances.every(c=>c.kind!=='me'));}}
// Texts fit the timeline and the commentator has something to say about every play.
for(const c of CHANCE_LINES)assert.ok(c.text.length<=70&&/^(me|us|them|any)$/.test(c.side)&&!/gol|bramka!/i.test(c.text),c.text);
for(const list of Object.values(ACTION_LINES)){assert.ok(list.length>=4);for(const [lead,cry] of list)assert.ok(lead.length<=42&&lead.endsWith('…')&&cry.length<=34&&cry.endsWith('!'),lead+cry);}
// The preview draws every move of every position and stops with the window.
for(const pos of ['ATT','MID','DEF','GK'])for(const [k,,need] of SIG_MOVES[pos]){
 start(pos,1);const c=clipPlay({k:{g:'goal',a:'pass',s:'save',d:'tackle'}[need],pos,sig:k,who:selfPerson(),club:'Napoli',opp:'Rywale',y:2030},seeded(k));assert.ok(c.type,k);
 const stop=loopClip(canvas,c);for(let n=0;n<30;n++)play(120);assert.equal(waiting(),1);stop();play(50);assert.equal(waiting(),0);}
// Slow motion never goes back and ends exactly in the net.
{let old=0;for(let q=0;q<=1.0001;q+=.01){const f=reelSlow(Math.min(1,q));assert.ok(f>=old&&f-old<.05,'slow '+q);old=f;}assert.equal(reelSlow(0),0);assert.ok(Math.abs(reelSlow(1)-1)<1e-9);}
// The whole film can be drawn for every position, with every kind of weather and stadium.
const stages=new Set(),skies=new Set();
for(const [pos,k] of [['ATT','goal'],['MID','pass'],['DEF','tackle'],['GK','save']])for(let n=0;n<4;n++){
 start(pos,1);G.moments={};G.career={name:'Jan Kowalski',pos,m:300,g:20,a:30,titles:4,clean:9,saves:100};
 G.reel=Array.from({length:10},(_,i)=>({k:i%4===3?'goal':k,sig:'',age:18+i,y:2030+i,club:'Napoli',opp:'Milan',label:(i+n)%3?'Kolejka '+(i+n):'Puchar — Finał',comp:'L',min:50,gf:2,ga:1,g:1,v:i}));
 const plan=reelPlan(),paint=reelPainter(canvas.getContext(),plan);assert.ok(plan.total<60);
 plan.clips.forEach(c=>{stages.add(c.stage);skies.add(c.weather);assert.ok(c.cheer>.9&&c.lead&&c.second,'cheer');assert.equal(c.slow,c.no<4);assert.equal(!!c.again,c.no===1);assert.ok(c.stage!=='final'||c.weather!=='snow');});
 for(let t=0;t<plan.total;t+=.09)paint(t);
}
assert.equal(stages.size,3);assert.equal(skies.size,4);
for(const [k,list] of Object.entries(EPIC_LINES))for(const s of list)assert.ok(s.length<=(k==='star'?32:40)&&s.endsWith(k==='star'?'!':k==='legend'?'.':'…'),s);
assert.equal(EPIC_LINES.kid.length,EPIC_LINES.star.length);
console.log('Chances and previews OK · '+chances+' chances');
`,ctx);
