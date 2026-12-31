// Downloads are paid for by every open tab: whole lists only once in a while, rooms by single changes.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('ui.js','utf8'),from=src.indexOf('(function(){if(window.claude&&window.claude.use)return;'),to=src.indexOf('let G=null,UI=');
assert.ok(from>0&&to>from);
let now=1e6,reads=[],ticks=[],timers=[],channels=[],removed=0,wake=[],table={},fail=false;
const chain=()=>{const q={coll:null,world:null,select(){return q;},eq(k,v){q[k]=v;return q;},order(){return q;},limit(){return done(q);},range(){return done(q);}};return q;};
const done=q=>{reads.push(q.coll);return Promise.resolve(fail?{error:{code:'402'}}:{data:(table[q.coll]||[]).filter(r=>q.world==null||r.world===q.world).map(r=>({...r}))});};
const channel=name=>{const c={name,on(kind,opt,fn){if(kind==='postgres_changes'){c.filter=opt.filter;c.fire=fn;}return c;},subscribe(fn){c.status=fn;return c;},presenceState:()=>({})};channels.push(c);return c;};
const document={hidden:false,addEventListener:(n,f)=>wake.push(f),removeEventListener:(n,f)=>{wake=wake.filter(x=>x!==f);}};
const window={supabase:{createClient:()=>({from:chain,channel,removeChannel:()=>{removed++;}})}};
const ctx=vm.createContext({window,document,console,crypto:{randomUUID:()=>'u1'},localStorage:{getItem:()=>null,setItem(){}},Date:class extends Date{static now(){return now;}},
 setInterval:f=>{ticks.push(f);return f;},clearInterval:f=>{ticks=ticks.filter(x=>x!==f);},setTimeout:f=>{timers.push(f);return f;},clearTimeout:f=>{timers=timers.filter(x=>x!==f);},SUPABASE_URL:'x',SUPABASE_ANON_KEY:'y',accountClient:null});
vm.runInContext(src.slice(from,to),ctx);
const settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve();},flush=()=>{const l=timers;timers=[];l.forEach(f=>f());};
const pass=async(seconds)=>{for(let s=0;s<seconds;s+=20){now+=20000;ticks.slice().forEach(f=>f());await settle();}};
(async()=>{
 const db=await window.claude.use('db');
 // A public list: one download, then one every ten minutes, never in the background.
 table.players=[{id:'a',data:{n:1}}];let seen=0;const base=channels.length;
 const stop=db.collection('players').onSnapshot(s=>{seen=s.docs.length;});await settle();
 assert.equal(seen,1);assert.equal(reads.length,1);assert.equal(channels.length,base,'public lists do not listen to every save');
 await pass(580);assert.equal(reads.length,1);await pass(40);assert.equal(reads.length,2);
 document.hidden=true;await pass(3600);assert.equal(reads.length,2);
 document.hidden=false;wake.forEach(f=>f());await settle();assert.equal(reads.length,3);
 // Without a connection it tries again soon.
 fail=true;await pass(620);const tried=reads.length;fail=false;await pass(20);assert.equal(reads.length,tried+1);stop();
 // A room: two lists share one channel limited to this room, and a change needs no download.
 reads=[];table.wplayers=[{id:'a',world:'R',data:{ovr:70}},{id:'z',world:'Q',data:{ovr:1}}];table.roomresults=[];let men=[],results=0;
 const s1=db.collection('wplayers').where('world','==','R').onSnapshot(s=>{men=s.docs.map(d=>[d.id,d.data().ovr]);}),s2=db.collection('roomresults').where('world','==','R').onSnapshot(s=>{results=s.docs.length;});
 await settle();assert.deepEqual(JSON.parse(JSON.stringify(men)),[['a',70]]);const hub=channels.at(-1);assert.equal(channels.length,base+1);assert.equal(hub.filter,'world=eq.R');
 hub.status('SUBSCRIBED');await settle();const start=reads.length;
 const fire=(eventType,row)=>hub.fire({eventType,new:eventType==='DELETE'?{}:row,old:eventType==='DELETE'?row:{}});
 fire('UPDATE',{id:'a',coll:'wplayers',world:'R',data:{ovr:75}});fire('INSERT',{id:'b',coll:'wplayers',world:'R',data:{ovr:60}});fire('INSERT',{id:'r',coll:'roomresults',world:'R',data:{}});fire('INSERT',{id:'e',coll:'europe',world:'R',data:{}});flush();
 assert.deepEqual(JSON.parse(JSON.stringify(men)),[['a',75],['b',60]]);assert.equal(results,1);assert.equal(reads.length,start);
 fire('DELETE',{id:'b',coll:'wplayers',world:'R'});flush();assert.equal(men.length,1);
 // A change that comes in the middle of a download wins with the older download.
 now+=6e4;ticks.slice().forEach(f=>f());fire('UPDATE',{id:'a',coll:'wplayers',world:'R',data:{ovr:80}});await settle();assert.equal(men[0][1],80);
 // A change without its contents is downloaded.
 const n=reads.length;fire('UPDATE',{id:'a',coll:'wplayers',world:'R'});await settle();assert.equal(reads.length,n+1);
 // Lost connection: more frequent checks until it is back.
 hub.status('CHANNEL_ERROR');const lost=reads.length;await pass(60);assert.equal(reads.length,lost+6);
 s1();assert.equal(removed,0);s2();assert.equal(removed,1);assert.equal(ticks.length,0);
 // A quiet room only gets a sign of life, well within the time that counts as playing.
 const quiet=+src.match(/const QUIET=(\d+)/)[1],act=+src.match(/const ACT=(\d+)/)[1];assert.ok(quiet+20000<act);
 console.log('traffic ok');
})().catch(e=>{console.error(e);process.exit(1);});
