// Background music: every bar is complete, in tune and in time; the player's choice is remembered.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
const played=[],param=()=>({value:0,setTargetAtTime(v,t){assert.ok(Number.isFinite(v)&&t>=0);}});
const node=()=>({connect(){},disconnect(){},gain:param(),threshold:param(),ratio:param(),attack:param(),release:param(),delayTime:param(),playbackRate:param(),start(t){played.push([t,this.buffer]);},stop(t){assert.ok(t>played.at(-1)[0]);}});
const fake={sampleRate:8000,currentTime:0,createBuffer:(c,n,rate)=>{const d=new Float32Array(n);return {d,rate,getChannelData:()=>d};}};
for(const k of ['Gain','DynamicsCompressor','Convolver','ChannelMerger','Delay','BufferSource'])fake['create'+k]=node;
const rig=musicRig(fake);
for(const T of MUSIC_TRACKS){
 assert.equal(T.chords.length,8);
 for(const part of [T.a,T.b]){const bars=part.split('|');assert.equal(bars.length,8);
  bars.forEach((bar,i)=>{assert.equal(bar.trim().split(' ').length,8,T.name);
   for(const [slot,len,midi] of melodyBar(bar)){assert.ok(midi>=67&&midi<=86,T.name+' '+midi);
    // No note may rub against the chord a semitone below it.
    assert.ok(!T.chords[i].some(c=>((midi-c)%12+12)%12===1),T.name+' bar '+(i+1)+' note '+midi);}});}
 let t=1;for(let bar=0;bar<MUSIC_BARS;bar++){const from=played.length,len=playMusicBar(rig,T,bar,t);assert.ok(played.length-from>=5);
  assert.ok(played.slice(from).every(([at])=>at>=t&&at<t+len));t+=len;}
 assert.ok(t>90&&t<150);
}
for(const [id,b] of SAMPLES){let peak=0;for(const v of b.d){assert.ok(Number.isFinite(v),id);peak=Math.max(peak,Math.abs(v));}assert.ok(peak>.05&&peak<1.5,id+' '+peak);assert.ok(Math.abs(b.d[0])<.05&&Math.abs(b.d.at(-1))<.02,id);}
assert.ok(musicOn());assert.equal(musicVolume(),50);assert.ok(musicLevel()>.2&&musicLevel()<.5);
SOUND.out={};assert.equal(musicLevel(),0);SOUND.out=null;
writePref('-glosnosc',80);assert.equal(musicVolume(),80);writePref('-glosnosc','zepsute');assert.equal(musicVolume(),50);
writePref('-muzyka',0);assert.ok(!musicOn());assert.equal(musicLevel(),0);assert.ok(soundOn());
assert.match(settingsHtml(),/aria-checked=false data-set=music/);assert.doesNotMatch(settingsHtml(),/data-set=next/);
UI.screen='home';UI.tab='game';assert.ok(!gearButton());UI.screen='game';G={phase:'hub'};assert.ok(gearButton());UI.sub='shop';assert.ok(!gearButton());UI.sub=null;UI.tab='table';assert.ok(!gearButton());UI.tab='game';G.phase='playing';assert.ok(!gearButton());G=null;
startMusic();stopMusic();
`,ctx);
console.log('Background music and settings OK');
