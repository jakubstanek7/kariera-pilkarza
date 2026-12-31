// The Golden Ball night is one unbroken show in one hall: nominees, envelopes, the last two, the name and the trophy.
// Seconds of every part. The picture (gala_night.js) and the recording follow the same numbers.
const GALA_PART={open:3.4,place:4,two:3.2};
const GALA_FINAL={lights:[0,.35,.7],hands:1.1,seal:2.5,letter:3.3,sweep:4,black:5.6,hit:6,walk:7.3,grab:9.3,lift:10.2,end:12.4};
const GALA_SOUND={file:'music/gala.mp3',clap:[0,3.4],final:4};
// What the letter says, as plain text.
function galaLine(c){
 if(!c.n)return {stats:'',cups:''};
 const [g,a,cs,saves,avg,won]=c.n;
 return {stats:[...ownNumbers(c.pos,{g,a,cs,saves}).slice(0,2).map(([v,t])=>t==='czyste konta'?v+' '+SHORT_LABEL[t]:v+' '+counted(v,t)),'ocena '+avg.toFixed(2).replace('.',',')].join(' · '),
  cups:VOTE_WINS.filter((_,i)=>won>>i&1).map(([,t])=>t).join(' · ')};
}
// The best one is first. Nothing here tells the picture more than it may show at the moment.
const galaCast=(top,royal)=>top.map((c,i)=>({who:galaPerson(c,royal),place:i+1,name:plainName(c),tag:c.you?'To Ty':c.fr?'Z pokoju':c.club,mine:!!c.you,friend:!!c.fr,...galaLine(c)}));
const galaStep=(i,n)=>i>=n?'final':!i?'open':i===n-1?'two':'place';
function galaNight(el){
 const royal=!!RV.decade,label=royal?`Super Złota Piłka · ${RV.decade.from}–${RV.decade.to+1}`:'Złota Piłka '+sy(RV.y),n=RV.top.length,key=[RV.y,royal].join('|');
 if(el.dataset.night===key&&RV.night)return RV.night;
 el.dataset.night=key;el.innerHTML=`<div class="lv galaNight${royal?' royal':''}"><canvas role=img aria-label="Gala · ${label}"></canvas><div class=galaPanel><div class=galaText aria-live=polite></div><div class=galaBtns></div></div></div>`;
 const cv=el.querySelector('canvas'),show=gnShow(cv,{cast:galaCast(RV.top,royal),royal,label}),sound=galaSound(()=>cv.isConnected&&RV.on);
 let step='',timer=0;
 const later=(ms,f)=>{clearTimeout(timer);timer=setTimeout(()=>{if(RV.on&&RV.night===night)f();},ms);};
 const text=(html,buttons)=>{el.querySelector('.galaText').innerHTML=html;el.querySelector('.galaBtns').innerHTML=buttons;};
 const night={
  // `from` lets an impatient player jump to the moment before the name.
  go(i,from=0){
   const kind=galaStep(i,n),id=kind+i+(from?'!':'');if(id===step)return;step=id;
   if(kind!=='final'){
    show.go(kind,{place:n-i+1});sound.clap(kind==='open'?1.8:kind==='two'?1:1.2);
    return text(kind==='open'?`<p>${royal?'Najlepsi piłkarze dekady. Zostanie jeden.':'Pięć nazwisk. Jedna Złota Piłka.'}</p>`:kind==='two'?'<h2>Zostało dwóch</h2>':'',`<button class=btn data-r=next>${kind==='open'?'Otwórz pierwszą kopertę':kind==='two'?'Otwórz ostatnią kopertę':'Dalej'}</button>${kind==='two'?'':'<button class="btn s" data-r=all>Od razu finał</button>'}`);
   }
   RV.shown=false;show.go('final',{from});sound.final(from);
   text(from?'':`<p>${royal?'Super Złotą Piłkę':'Złotą Piłkę'} zdobywa…</p>`,from?'':'<button class="btn s" data-r=next>Pomiń</button>');
   later((GALA_FINAL.hit-from)*1000,()=>{RV.shown=true;galaVerdict(text);});
  },
  stop(){clearTimeout(timer);show.stop();sound.stop();}};
 return RV.night=night;
}
function galaVerdict(text){
 const w=RV.top[0],decade=RV.decade,you=w.you&&!decade,second=RV.top[1];
 text(`<small>${decade?'Najlepszy piłkarz dekady':'Najlepszy piłkarz świata'}</small><h1 class="${w.you?'mine':''}">${esc(plainName(w))}</h1>${voteStats(w)}
 <p>${w.you?'To Ty!'+(decade?' +200 pkt kariery':(G.p.balls?` To Twoja ${G.p.balls+1}. Złota Piłka.`:' To Twoja pierwsza Złota Piłka.')+` +${BALLON_POINTS} pkt kariery`):w.fr?'Wygrywa Twój kumpel!':esc(w.club)}${second&&!w.you?`<br>2. miejsce: ${esc(plainName(second))}${second.you?' (Ty)':''}`:''}</p>${you?`<div class=speech>${speechBlock()}</div>`:''}`,
 `<button class=btn data-r=close>${decade?'Odsłoń jedenastkę dekady →':G.sum.decade?'Przejdź do Super Złotej Piłki →':'Dalej →'}</button>`);
}
// Real applause of a concert hall. The background music rests for the whole evening.
function galaSound(live){
 const none={clap(){},final(){},stop(){}};if(!musicOn()||typeof fetch==='undefined')return none;
 const Ctx=window.AudioContext||window.webkitAudioContext,own=!MUSIC.ctx,ctx=MUSIC.ctx||Ctx&&new Ctx();if(!ctx)return none;
 const mark={},before=MUSIC.film,out=ctx.createGain();MUSIC.film=mark;musicFade(.6);out.gain.value=(musicVolume()/100)**.7;out.connect(ctx.destination);
 let last=null,over=false,wanted=0;const ready=showLoad(GALA_SOUND.file).then(f=>f&&ctx.decodeAudioData(f.slice(0))).catch(()=>null);
 const play=async(from,len,v)=>{
  const id=++wanted,asked=performance.now(),song=await ready,late=(performance.now()-asked)/1000;if(!song||over||id!==wanted||!live()||late>len)return;
  ctx.resume?.().catch(()=>{});const t=ctx.currentTime+.02,s=ctx.createBufferSource(),g=ctx.createGain();if(last){last.gain.cancelScheduledValues(t);last.gain.setTargetAtTime(.0001,t,.12);}
  s.buffer=song;g.gain.setValueAtTime(v,t);s.connect(g);g.connect(out);s.start(t,from+late,len-late);last=g;};
 return {clap:v=>play(...GALA_SOUND.clap,v),final:from=>play(GALA_SOUND.final+from,20,1),
  stop(){if(over)return;over=true;out.gain.setTargetAtTime(.0001,ctx.currentTime,.25);setTimeout(()=>{out.disconnect();if(MUSIC.film===mark){MUSIC.film=before??null;musicFade(.8);}if(own)ctx.close?.().catch(()=>{});},1200);}};
}
