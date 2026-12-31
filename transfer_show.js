// The biggest transfer in the room is a show: a dark stadium, the clubs one by one, the name in silence, and then everything at once.
const DEAL_TIMES={dark:.5,hit:.9,fee:1.8,end:4.5};
// The clubs on the big screen: where it began, the most important one and the last one.
function epicClubs(from){
 const names=[],add=n=>{n=n&&clubRoot(n);if(n&&!names.includes(n))names.push(n);};
 const played=(G.hist||[]).filter(h=>h.m>0),most=clubLegacies(G).map(x=>clubRoot(x.club)).find(n=>n!==clubRoot(played[0]?.club||'')&&n!==from);
 add(played[0]?.club);add(most);add(from);return names;
}
function epicMoments(){
 const cab=G.cab||[],has=re=>cab.some(x=>re.test(x.t)),c=G.p.cs,out=[];
 if(G.p.pos==='GK'||G.p.pos==='DEF'?c.cs:c.g)out.push(G.p.pos==='GK'||G.p.pos==='DEF'?{kind:'goal',text:'Czyste konta: '+c.cs}:{kind:'goal',text:'Gole: '+c.g});
 if(G.p.pos==='MID'&&c.a)out.push({kind:'goal',text:'Asysty: '+c.a});
 if(has(/^Liga Mistrzów$/))out.push({kind:'cup',text:'Liga Mistrzów'});
 const league=cab.filter(x=>/^Mistrzostwo — /.test(x.t)).length;if(league)out.push({kind:'cup',text:league>1?'Mistrz kraju × '+league:'Mistrz kraju'});
 if(has(/^Mistrzostwa Świata.*mistrzostwo/))out.push({kind:'flag',text:'Mistrz świata'});else if(has(/^Mistrzostwa Europy.*mistrzostwo/))out.push({kind:'flag',text:'Mistrz Europy'});
 if(G.p.balls)out.push({kind:'ballon',text:G.p.balls>1?'Złota Piłka × '+G.p.balls:'Złota Piłka'});
 return out.slice(0,6);
}
// The music and the crowd are one finished recording, 96 beats a minute. Everything in the picture lands on its beats.
const SHOW_SONG={name:'Drift Phonk Beat',by:'Johnnie_Holiday',file:'music/wielki-transfer.mp3',page:'https://freesound.org/people/Johnnie_Holiday/sounds/704714/',artist:'https://freesound.org/people/Johnnie_Holiday/',src:'Freesound',cc:'4.0'};
const SHOW_BAR=2.5,SHOW_AT={first:1.875,now:9.375,name:11.875,drop:13.125,drums:15,count:20.625,breath:22.5,break:23.125,end:26.5};
// Fewer clubs: the recording simply starts later.
function epicPlan(paid){
 const clubs=epicClubs(paid.from),from=(3-clubs.length)*SHOW_BAR,at=t=>+(t-from).toFixed(3),T=SHOW_AT,lead=['Najpierw','Potem','Później'];
 const voice=[{t:.1,kind:'hello',text:'Panie i panowie!'},...clubs.map((name,i)=>({t:at(T.first+from+i*SHOW_BAR),kind:'club',lead:clubs.length>1&&i===clubs.length-1?'Ostatnio':lead[i],text:name,club:{name,colors:clubColors(name)}})),
  {t:at(T.now),kind:'now',lead:'A teraz',text:paid.to,club:{name:paid.to,colors:clubColors(paid.to)}},{t:at(T.name),kind:'name',text:G.p.name}];
 return {from,voice,name:at(T.name),drop:at(T.drop),drums:Array.from({length:8},(_,i)=>at(T.drums+i*SHOW_BAR/4)),count:at(T.count),breath:at(T.breath),break:at(T.break),end:at(T.end)};
}
const SHOW_FILES=new Map();
function showLoad(file){
 if(!SHOW_FILES.has(file))SHOW_FILES.set(file,fetch(file).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).catch(()=>{SHOW_FILES.delete(file);return null;}));
 return SHOW_FILES.get(file);
}
// Asked for as soon as such an offer is on the table, so the show never waits.
const epicLoad=()=>showLoad(SHOW_SONG.file);
const showReady=()=>musicOn()?Promise.race([epicLoad(),new Promise(ok=>setTimeout(ok,2500))]):Promise.resolve(null);
async function epicSound(plan,live){
 const began=performance.now(),file=musicOn()&&await showReady();if(!file||!live())return;
 const Ctx=window.AudioContext||window.webkitAudioContext,own=!MUSIC.ctx,ctx=MUSIC.ctx||Ctx&&new Ctx();if(!ctx)return;
 const mark={},before=MUSIC.film;MUSIC.film=mark;musicFade(.12);
 const back=()=>{if(MUSIC.film===mark){MUSIC.film=before??null;musicFade(.8);}if(own)ctx.close?.().catch(()=>{});};
 try{
  ctx.resume?.().catch(()=>{});const song=await ctx.decodeAudioData(file.slice(0));if(!live())return back();
  const s=ctx.createBufferSource(),out=ctx.createGain(),late=(performance.now()-began)/1000,t=ctx.currentTime+.02;
  s.buffer=song;out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime((musicVolume()/100)**.7,t+.12);s.connect(out);out.connect(ctx.destination);s.start(t,plan.from+late);
  let done=false;const stop=()=>{if(done)return;done=true;clearInterval(watch);out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(.0001,ctx.currentTime,.3);setTimeout(()=>{s.disconnect();out.disconnect();back();},1400);};
  const watch=setInterval(()=>{if(!live()||!musicOn())stop();},200);s.onended=stop;
 }catch(e){console.error(e);back();}
}
// Synthesised crowd, drums and bass. `live` tells whether the window is still open.
function showSound(live,score){
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx||!musicOn()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 let ctx;try{ctx=new Ctx();}catch{return;}
 const out=ctx.createGain(),squeeze=ctx.createDynamicsCompressor();out.gain.value=.7;out.connect(squeeze);squeeze.connect(ctx.destination);
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const start=ctx.currentTime+.06;
 // Loudness goes through [second, level] points.
 const shape=(g,points)=>{g.setValueAtTime(.0001,start);points.forEach(([t,v])=>g.linearRampToValueAtTime(Math.max(.0001,v),start+t));};
 const crowd=(points,hz,q=.7)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;shape(g.gain,points);s.connect(f);f.connect(g);g.connect(out);s.start(start);s.stop(start+points.at(-1)[0]+.1);};
 const tone=(t,hz,to,len,v,type='sine')=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=start+t;o.type=type;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(to,at+len);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.01);g.gain.exponentialRampToValueAtTime(.0006,at+len);o.connect(g);g.connect(out);o.start(at);o.stop(at+len+.05);};
 const pad=(t,len,notes,v,open)=>notes.forEach((hz,i)=>{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),at=start+t;o.type='sawtooth';o.frequency.value=hz;o.detune.value=i%2?6:-6;f.type='lowpass';f.frequency.setValueAtTime(140,at);f.frequency.linearRampToValueAtTime(open,at+len*.7);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+Math.min(1.2,len*.4));g.gain.linearRampToValueAtTime(.0001,at+len);o.connect(f);f.connect(g);g.connect(out);o.start(at);o.stop(at+len+.05);});
 const hit=(t,v=1)=>{tone(t,150,38,.42,v);crowd([[t-.01,.0001],[t,v*.5],[t+.16,.0001]],2100);};
 const stop=score({crowd,tone,pad,hit});
 ctx.resume?.().catch(()=>{});const before=MUSIC.film;MUSIC.film=ctx;musicFade(.3);
 const watch=setInterval(()=>{if(live())return;clearInterval(watch);stop?.();out.gain.setTargetAtTime(.0001,ctx.currentTime,.25);if(MUSIC.film===ctx){MUSIC.film=before??null;musicFade();}setTimeout(()=>ctx.close?.().catch(()=>{}),1500);},200);
}
function dealSound(live){
 const T=DEAL_TIMES;
 showSound(live,({crowd,tone,pad,hit})=>{
  crowd([[.1,.04],[T.hit-.05,.05],[T.hit+.4,.2],[T.fee+1.5,.12],[T.end+1,.0001]],760);
  hit(T.hit,.9);tone(T.hit,95,34,1.2,.7);pad(T.hit,T.end-T.hit+1,[65.4,98,130.8],.05,900);
  tone(T.fee,392,784,.35,.16,'triangle');for(const t of [1.3,2.2,2.5,3.1,3.6])crowd([[t-.01,.0001],[t,.09],[t+.05,.0001]],5200,2);
 });
}
// The player's own most expensive move so far, when the record belongs to somebody else.
const ownBest=paid=>!!paid&&!paid.record&&paid.fee>=5e6&&G.fees?.[0]?.fee===paid.fee&&G.fees[0].y===paid.y;
function dealScene(paid){
 const old=G.fees[1];
 return {t:'Twój najdroższy transfer',sub:`<span class=recordRoute>${careerCrest(paid.from,30)} ${esc(paid.from)} → ${careerCrest(paid.to,30)} ${esc(paid.to)}</span><strong>${mln(paid.fee)}</strong>${old?` · poprzednio ${mln(old.fee)}`:''}`,scene:{type:'deal',who:selfPerson(),fee:paid.fee,old:old||null,from:paid.from,to:paid.to,button:'Do pracy'}};
}
