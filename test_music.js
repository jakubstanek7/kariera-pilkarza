// Background songs, the film piece in tune and in time; the player's choice is remembered.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,AbortController,setImmediate,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
const played=[],ramp=(v,t)=>assert.ok(Number.isFinite(v)&&v>=0&&t>=0),param=()=>({value:0,setTargetAtTime:ramp,setValueAtTime:ramp,linearRampToValueAtTime:ramp,exponentialRampToValueAtTime(v,t){ramp(v,t);assert.ok(v>0);}});
const node=()=>({connect(){},disconnect(){},gain:param(),threshold:param(),ratio:param(),attack:param(),release:param(),delayTime:param(),playbackRate:param(),frequency:param(),Q:param(),detune:param(),start(t){played.push([t,this.buffer]);},stop(t){assert.ok(t>played.at(-1)[0]);}});
const fake={sampleRate:8000,currentTime:0,createBuffer:(c,n,rate)=>{const d=new Float32Array(n);return {d,rate,getChannelData:()=>d};}};
for(const k of ['Gain','DynamicsCompressor','Convolver','ChannelMerger','Delay','BufferSource','Oscillator','BiquadFilter'])fake['create'+k]=node;
const rig=musicRig(fake);
// The film piece: any career length, always the same ending, nothing rubbing against the chord.
const clash=(notes,chord,from,to)=>notes.some(([slot,,midi])=>slot>=from&&slot<to&&chord.some(c=>((midi-c)%12+12)%12===1));
for(const b of [...FILM_ROAD,...FILM_FINALE]){assert.equal(b.m.trim().split(' ').length,8);const notes=melodyBar(b.m);assert.ok(!clash(notes,b.c,0,b.d?4:8)&&!(b.d&&clash(notes,b.d,4,8)),b.m);}
const hall=filmRig(fake);
for(let n=1;n<=12;n++){const score=filmScore(n);assert.equal(score.bars.length,n+8);assert.ok(Math.abs(score.finale-(n+1)*FILM_BAR)<1e-9);assert.ok(score.end-score.last>5&&score.end<62);
 score.bars.forEach(b=>{const from=played.length;playFilmBar(hall,b,b.t+1);assert.ok(played.length>from+5);assert.ok(played.slice(from).every(([at])=>at>=b.t+1&&at<b.t+1+b.len));});}
for(const [id,b] of SAMPLES){let peak=0;for(const v of b.d){assert.ok(Number.isFinite(v),id);peak=Math.max(peak,Math.abs(v));}assert.ok(peak>.05&&peak<1.5,id+' '+peak);if(!id.startsWith('sekcja'))assert.ok(Math.abs(b.d[0])<.05&&Math.abs(b.d.at(-1))<.02,id);}
assert.ok(musicOn());assert.equal(musicVolume(),50);assert.ok(musicLevel()>.2&&musicLevel()<.5);
SOUND.out={};assert.equal(musicLevel(),0);SOUND.out=null;
// Two shows that overlap: whichever ends first, the songs come back after both.
for(const order of [['a','b'],['b','a']]){musicHold('a');musicHold('b');assert.equal(musicLevel(),0);musicFree(order[0]);assert.equal(musicLevel(),0);musicFree(order[1]);assert.ok(musicLevel()>0);}
// A scene that vanished without saying goodbye, and a chant that never ended.
{let on=true;musicHold('scena',()=>on);for(let i=0;i<20;i++)musicGuard();assert.ok(musicBusy());on=false;musicGuard();assert.ok(musicBusy());for(let i=0;i<6;i++)musicGuard();assert.ok(!musicBusy());
 SOUND.out={};SOUND.end=Date.now()+5000;musicGuard();assert.ok(SOUND.out);SOUND.end=Date.now()-1;musicGuard();assert.equal(SOUND.out,null);assert.ok(musicLevel()>0);}
writePref('-glosnosc',80);assert.equal(musicVolume(),80);writePref('-glosnosc','zepsute');assert.equal(musicVolume(),50);
writePref('-muzyka',0);assert.ok(!musicOn());assert.equal(musicLevel(),0);assert.ok(soundOn());
assert.match(settingsHtml(),/aria-checked=false data-set=music/);assert.doesNotMatch(settingsHtml(),/data-set=next/);
UI.screen='home';UI.tab='game';assert.ok(!gearButton());UI.screen='game';G={phase:'hub'};assert.ok(gearButton());UI.sub='shop';assert.ok(!gearButton());UI.sub=null;UI.tab='table';assert.ok(!gearButton());UI.tab='game';G.phase='playing';assert.ok(!gearButton());G=null;
startMusic();stopMusic();assert.equal(startFilmMusic(filmScore(3),[]),null);
// Three Golden Balls are three separate trophies in the film; the greatest one lands on the last chord.
G=newCareer('Jan','ATT',{},{});G.hist=[['Lech',3],['Real Madryt',6]].flatMap(([club,n],k)=>Array.from({length:n},(_,i)=>({y:2026+k*3+i,club,m:30,g:20,a:3,rt:7,ovr:80})));
G.cab=[...[2030,2031,2033].map(y=>({y,t:'ZŁOTA PIŁKA',i:'🌟'})),{y:2027,t:'Puchar Polski',i:'🏆'}];retire(G);
let film=filmStory();const balls=film.cups.filter(c=>c.t==='ZŁOTA PIŁKA');assert.equal(film.cups.length,4);assert.deepEqual([...balls.map(c=>c.y)].sort().join(),'2030,2031,2033');
assert.equal(film.cups.filter(c=>c.rollLong===99)[0],balls[0]);assert.ok(Math.abs(balls[0].roll-film.score.last)<.5);assert.equal(film.bells.length,8);
for(const n of [0,35,60]){G.cab=Array.from({length:n},(_,i)=>({y:2026+i%9,t:'Puchar '+i%5,i:'🏆'}));film=filmStory();assert.equal(film.cups.length,Math.min(40,n));
 assert.ok(film.chapters.every((c,i)=>Math.abs(film.score.bars.find(b=>Math.abs(b.t-c.at)<1e-6)?.t-c.at)<1e-6));assert.ok(film.cups.every(c=>c.at>=film.chapters[0].at&&c.at<film.finale));assert.ok(film.bells.every((b,i,all)=>Number.isFinite(b.midi)&&(!i||b.t>=all[i-1].t)));}
// Offers from the three Champions League favourites stand out and come first; your own club never does.
G=newCareer('Jan','ATT',{},{});G.phase='offers';const fav=clFavourites(euroPools(G));assert.equal(fav.length,3);
const plain=G.clubs.find(c=>!fav.includes(c.id)&&c.id!==G.cid&&c.lg!=='u17'),offer=cid=>({cid,role:'gwiazda',sal:1e6,yrs:2});
G.offers=[{...offer(G.cid),stay:true},offer(plain.id),offer(fav[1])];const page=offScr();
assert.equal(page.split('favOffer').length-1,1);assert.ok(page.indexOf('Faworyt Ligi Mistrzów')<page.indexOf('data-i=0')&&page.includes('Drugi najsilniejszy klub'));assert.ok(page.indexOf('data-i=2')<page.indexOf('data-i=0'));
// Keep the signing and negotiation actions in the selected row even after sorting.
const mounted=()=>offScr().replace(/<template>.*?<\\/template>/gs,'');
assert.ok(!mounted().includes('data-a=pickoff'));
for(const index of [1,2]){
 UI.offerFocus=G.offers[index];UI.neg=index;
 const body=mounted(),rows=body.split('<article class="bidGroup').slice(1);
 assert.equal(rows.length,G.offers.length);
 assert.equal(rows.filter(row=>row.includes('data-a=pickoff')).length,1);
 const selected=rows.find(row=>row.includes('data-a=offerView data-i='+index+' '));
 for(const action of ['neg','haggle','pickoff'])assert.ok(selected.includes('data-a='+action+' data-i='+index+' '));
}
UI.neg=null;UI.offerFocus=null;
G.offers=[{...offer(fav[0]),stay:true}];assert.ok(!offScr().includes('favOffer'));
`,ctx);
// The songs are loaded on demand, can be skipped, and a lost connection never causes a flood of requests.
ctx.verifyAsset=file=>assert.ok(fs.readFileSync(__dirname+'/'+file).equals(fs.readFileSync(__dirname+'/public/'+file)));
vm.runInContext(`
(async()=>{
 writePref('-muzyka',1);
 const files=MUSIC_PLAYLIST,N=files.length;assert.equal(N,15);assert.ok(files.every(Boolean));assert.equal(new Set(files.map(t=>t.file)).size,N);assert.equal(N,Object.keys(SONGS).length);assert.ok(files[firstTrack()]);
 assert.ok(files.every(t=>t.page.startsWith('https://')&&t.src&&t.artist&&t.cc&&settingsHtml().includes(t.page)&&settingsHtml().includes(t.by)));
 for(const t of files){verifyAsset(t.file);assert.ok(settingsHtml().includes(t.name));}
 const select={},requests=[],flush=()=>new Promise(resolve=>setImmediate(resolve));
 document.querySelector=q=>q==='.settings [data-track]'?select:null;
 globalThis.fetch=(file,{signal})=>new Promise(resolve=>requests.push({file,signal,resolve}));
 const ok={ok:true,arrayBuffer:async()=>({duration:56})};
 Object.assign(fake,{state:'running',decodeAudioData:async data=>data});
 Object.assign(MUSIC,{ctx:fake,rig,out:rig.out});
 nextTrack(0);musicTick();assert.equal(requests.length,1);assert.equal(requests[0].file,files[0].file);
 nextTrack(N-2);assert.ok(requests[0].signal.aborted);requests[0].resolve(ok);await flush();
 assert.equal(select.value,String(N-2));assert.ok(!MUSIC.rig.source);
 musicHold(fake);requests[1].resolve(ok);await flush();assert.ok(!MUSIC.rig.source);
 musicFree(fake);musicTick();assert.equal(MUSIC.at,56.25);assert.equal(MUSIC.rig.source.buffer.duration,56);
 // The next song follows without a gap, and the last one leads back to the first.
 for(const [n,track] of [[2,N-1],[3,0]]){const end=MUSIC.at;fake.currentTime=end-1.5;musicTick();assert.equal(MUSIC.track,track);
  assert.equal(requests[n].file,files[track].file);requests[n].resolve(ok);await flush();assert.equal(played.at(-1)[0],end);assert.equal(MUSIC.at,end+56);}
 // Offline: one round through all songs, then half a minute of peace.
 fake.currentTime=MUSIC.at-1;musicTick();
 for(let i=0;i<N;i++){assert.equal(requests.length,5+i);assert.equal(requests[4+i].file,files[(1+i)%N].file);requests[4+i].resolve({ok:false,status:404});await flush();}
 musicTick();assert.equal(requests.length,4+N);
 fake.currentTime+=31;musicTick();assert.equal(requests.length,5+N);
 // A phone that fell asleep while loading plays after waking up.
 fake.state='suspended';requests[4+N].resolve(ok);await flush();assert.ok(!MUSIC.rig.source);
 fake.state='running';musicTick();assert.equal(MUSIC.rig.source.buffer.duration,56);
 // A paused sound is asked to go on, a volume stuck at zero is put right.
 let woken=0;fake.resume=async()=>{woken++;fake.state='running';};document.hidden=false;globalThis.window.AudioContext=function(){};
 fake.state='interrupted';MUSIC.woken=0;wakeMusic();await flush();assert.equal(woken,1);assert.equal(fake.state,'running');wakeMusic();assert.equal(woken,1);
 MUSIC.out.gain.value=0;let asked=null;MUSIC.out.gain.setTargetAtTime=v=>{asked=v;};fake.currentTime=MUSIC.faded+5;musicGuard();assert.equal(asked,musicLevel());assert.ok(asked>0);
})()
`,ctx).then(()=>console.log('Background music, playlist and settings OK'),error=>{console.error(error);process.exitCode=1;});
