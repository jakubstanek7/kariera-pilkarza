// Still pictures of players, kept in memory because the screens redraw often.
const PHOTOS=new Map();
// ===== KONFIGURACJA ONLINE (Supabase) =====
let accountClient=null,playerAccount=null,playerFriends=null;
// Wpisz URL projektu i klucz anon (Project Settings -> API). Puste = gra tylko solo.
const SUPABASE_URL='https://eleejkfzweyihcqlowru.supabase.co';
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVsZWVqa2Z6d2V5aWhjcWxvd3J1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwOTI1MTksImV4cCI6MjExMjY2ODUxOX0.1vtYconqjDdRn1-x79Yb1bRuvIlUIylRbFPomob1jIM';
// Warstwa zgodna z dawnym API (db/user/room), oparta o Supabase: tabela docs + realtime.
(function(){if(window.claude&&window.claude.use)return;if(!SUPABASE_URL||!SUPABASE_ANON_KEY||!window.supabase)return;
 const sb=accountClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{detectSessionInUrl:false}});
 let uid=null;try{uid=localStorage.getItem('kp-uid');if(!uid){uid=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));localStorage.setItem('kp-uid',uid);}}catch(e){uid='u'+Math.random().toString(36).slice(2);}
 // Every open tab pays for what it downloads, so whole lists are read rarely.
 // Public lists refresh once in a while; a room gets each change by itself, already with its contents.
 const PUBLIC_EVERY=600000,ROOM_EVERY=60000,LOST_EVERY=20000,hubs=new Map();
 function roomHub(world,listener){
  let hub=hubs.get(world);
  if(!hub){
   hub={on:false,all:new Set()};hubs.set(world,hub);
   hub.ch=sb.channel('docs-'+world+'-'+Math.random().toString(36).slice(2))
    .on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'world=eq.'+world},p=>hub.all.forEach(l=>l.change(p)))
    .subscribe(st=>{const on=st==='SUBSCRIBED';if(on===hub.on)return;hub.on=on;if(on)hub.all.forEach(l=>l.load());});
  }
  hub.all.add(listener);
  return {live:()=>hub.on,leave(){hub.all.delete(listener);if(!hub.all.size&&hubs.get(world)===hub){hubs.delete(world);sb.removeChannel(hub.ch);}}};
 }
 const snap=rows=>({docs:(rows||[]).map(r=>({id:r.id,data:()=>r.updated_at?{...r.data,at:Date.parse(r.updated_at)}:r.data}))});
 function query(coll,world){
  const fetchAll=async()=>{
    if(coll==='careers'){
      const data=[];
      for(let offset=0;;offset+=500){
        const page=await sb.from('docs').select('id,data,updated_at').eq('coll',coll).order('id').range(offset,offset+499);
        if(page.error)return page;
        data.push(...page.data);
        if(page.data.length<500)return {data};
      }
    }
    let q=sb.from('docs').select('id,data').eq('coll',coll);if(world!=null)q=q.eq('world',world);return q.limit(1000);};
  return {where:(f,op,v)=>query(coll,v),
   onSnapshot(cb,err){
    let alive=true,t=null,at=0,busy=false,again=false,rows=new Map(),fresh=new Map(),hub=null;
    const show=()=>{if(alive)cb(snap([...rows.values()]));};
    const load=()=>{
     if(!alive)return;if(busy){again=true;return;}
     busy=true;at=Date.now();fresh.clear();
     return fetchAll().then(({data,error})=>{
      if(!alive)return;if(error){at=0;err&&err(error);return;}
      // Changes that came during the download are newer than the download.
      rows=new Map((data||[]).map(r=>[r.id,world!=null?{id:r.id,data:r.data}:r]));fresh.forEach((r,id)=>r?rows.set(id,r):rows.delete(id));
      clearTimeout(t);show();
     }).catch(error=>{at=0;if(alive&&err)err(error);}).finally(()=>{busy=false;if(again){again=false;load();}});
    };
    const change=p=>{
     const gone=p.eventType==='DELETE',r=gone?p.old:p.new;if(!alive||!r||r.coll!==coll)return;
     if(!r.id||!gone&&(!r.data||typeof r.data!=='object')){load();return;}
     const row=gone?null:{id:r.id,data:r.data};
     fresh.set(r.id,row);if(row)rows.set(r.id,row);else rows.delete(r.id);
     clearTimeout(t);t=setTimeout(show,300);
    };
    if(world!=null)hub=roomHub(world,{change,load});
    const due=()=>{if(!document.hidden&&Date.now()-at>=(world==null?PUBLIC_EVERY:hub.live()?ROOM_EVERY:LOST_EVERY)-500)load();};
    load();const iv=setInterval(due,LOST_EVERY);document.addEventListener('visibilitychange',due);
    return ()=>{alive=false;clearTimeout(t);clearInterval(iv);document.removeEventListener('visibilitychange',due);hub?.leave();};}};}
 const db={collection:c=>query(c,null),
  async archiveCareers(records){
   const rows=records.map(({key,...data})=>({coll:'careers',id:key,data}));
   const {error}=await sb.from('docs').upsert(rows,{onConflict:'coll,id',ignoreDuplicates:true});
   if(error)throw error;
  },
  // Awards voted after the last season. The week of the ranking stays the same.
  async raiseCareer({key,...data}){
   const {error}=await sb.from('docs').update({data}).eq('coll','careers').eq('id',key);
   if(error)throw error;
  },
  async shootout(code,id,proposed){
   return this.firstRecord('shootouts',code,id,proposed);
  },
  async firstRecord(coll,code,id,proposed){
   if(proposed){
    const {error}=await sb.from('docs').insert({coll,id,world:code,data:proposed});
    if(!error)return proposed;
    if(error.code!=='23505')throw error;
   }
   const hit=await sb.from('docs').select('data').eq('coll',coll).eq('id',id).maybeSingle();
   if(hit.error)throw hit.error;
   if(!hit.data&&proposed)throw Error('Missing shootout');
   return hit.data?.data;
  },
  async europe(code,year,generate){
   // The docs primary key (coll,id) elects one bracket even for simultaneous starts.
   const coll='europe',id=code+'|'+year;
   const read=async()=>{
     const {data,error}=await sb.from('docs').select('data').eq('coll',coll).eq('id',id).maybeSingle();
     if(error)throw error;
     return data?.data;
   };
   const saved=await read();
   if(saved)return saved;
   const cups=generate();
   const {error}=await sb.from('docs').insert({coll,id,world:code,data:cups});
   if(!error)return cups;
   if(error.code!=='23505')throw error;
   const shared=await read();
   if(!shared)throw Error('Missing European results');
   return shared;
  },
  async nationalRoster(code,year,me){
   return this.seasonPlayers(code,year,me);
  },
  async clubRoster(code,year,me,joining=[]){
   return this.seasonPlayers(code,year,me,joining);
  },
  async seasonPlayers(code,year,me,joining){

   // The first simulation fixes the roster for the whole room.
   const id=code+'|'+year,coll=joining?'lineups':'national';
   const read=async()=>{
     const {data,error}=await sb.from('docs').select('data').eq('coll',coll).eq('id',id).maybeSingle();
     if(error)throw error;
     return data?.data;
   };
   const saved=await read();
   if(saved)return saved;
   const {data,error}=await sb.from('docs').select('data').eq('coll','wplayers').eq('world',code);
   if(error)throw error;
   const registered=data.map(row=>row.data);
   const members=registered.filter(x=>x.uid!==me.uid&&!x.ret&&x.phase!=='retired');
   members.push(me);
   // A draw can precede the last player's first presence update.
   if(joining)for(const x of joining){
     if(x.uid!==me.uid&&!registered.some(y=>y.uid===x.uid))members.push({...x,club:x.pairClub||x.startClub||me.club,ovr:x.ovr??me.ovr,inj:null});
   }
   const squad=members.map(x=>{
     const h=x.h?.[year]||x;
     const member={uid:x.uid,name:x.name,pos:x.pos,ovr:h.ovr??x.ovr};
     if(joining)Object.assign(member,{club:h.club,inj:h.inj??null,profile:h.profile??null});
     return member;
   });
   const write=await sb.from('docs').insert({coll,id,world:code,data:squad});
   if(write.error?.code==='23505'){
     const shared=await read();
     if(!shared)throw Error('Missing season roster');
     return shared;
   }
   if(write.error)throw write.error;
   return squad;
  },
  async roomPlayers(code){
   const {data,error}=await sb.from('docs').select('data').eq('coll','wplayers').eq('world',code);
   if(error)throw error;
   return data.map(row=>row.data);
  },
  // A number is free again when its owner has finished playing.
  async claimNumber(code,num,uid,finished=[]){
   const coll='shirts',id=code+'|'+num;
   const {error}=await sb.from('docs').insert({coll,id,world:code,data:{uid}});
   if(!error)return true;
   if(error.code!=='23505')throw error;
   const hit=await sb.from('docs').select('data').eq('coll',coll).eq('id',id).maybeSingle();
   if(hit.error)throw hit.error;
   const owner=hit.data?.data?.uid;
   if(owner===uid)return true;
   if(!owner||!finished.includes(owner))return false;
   const taken=await sb.from('docs').update({data:{uid}}).eq('coll',coll).eq('id',id).eq('data->>uid',owner).select('id');
   if(taken.error)throw taken.error;
   return taken.data.length===1;
  },
  async saveWorld(code,data,previous,coll='worlds'){
   const row={coll,id:code,world:code,data,updated_at:new Date(Math.max(Date.now(),previous?Date.parse(previous)+1:0)).toISOString()};
   const docs=sb.from('docs');
   const write=previous?docs.update(row).eq('coll',coll).eq('id',code).eq('updated_at',previous):docs.insert(row);
   const result=await write.select('id');
   if(result.error?.code==='23505')return false;
   if(result.error)throw result.error;
   return result.data.length===1;
  },
  doc(path){const [coll,id]=path.split('/');return {
   set:d=>sb.from('docs').upsert({coll,id,world:d&&d.world!=null?String(d.world):null,data:d,updated_at:new Date().toISOString()}).then(({error})=>{if(error)throw error;}),
   get:()=>sb.from('docs').select('data,updated_at').eq('coll',coll).eq('id',id).maybeSingle().then(({data,error})=>{if(error)throw error;return {exists:!!data,stamp:data?.updated_at,data:()=>data&&data.data};})};}};
 const user={id:async()=>uid};
 const ch=sb.channel('kp-room',{config:{presence:{key:uid},broadcast:{self:true}}});const hs={},ph=[];let joined=false,pend=null;
 ch.on('broadcast',{event:'feed'},m=>(hs.feed||[]).forEach(f=>f(m.payload)));ch.on('broadcast',{event:'live'},m=>(hs.live||[]).forEach(f=>f(m.payload)));
 ch.on('presence',{event:'sync'},()=>{const s=ch.presenceState(),a=Object.entries(s).filter(([,entries])=>entries[0]).map(([uid,entries])=>({...entries[0],uid}));ph.forEach(f=>f(a));});
 ch.subscribe(st=>{if(st==='SUBSCRIBED'){joined=true;if(pend)ch.track(pend);}});
 const room={on:(ev,f)=>{(hs[ev]=hs[ev]||[]).push(f);},onPeers:f=>{ph.push(f);},
  presence:s=>{pend=s;if(joined){if(s)ch.track(s);else ch.untrack();}},emit:(ev,d)=>ch.send({type:'broadcast',event:ev,payload:d})};
 window.claude={use:async k=>({db,user,room})[k]||null};})();
let G=null,UI={slot:1,rk:'world',tab:'game',toast:'',cr:{name:'',pos:'ATT',num:9,ex:{},left:15,region:'wlkp_n',cn:'',clg:'okr',cstart:true,code:''},al:null,celeb:[],sel:{lg:'klb',club:null},play:null,tb:{n:5,auto:true,stop:true},tbr:null,msg:''};
const $=s=>document.querySelector(s),app=$('#app');
const KEY='kariera-pilkarza-v2',sk=n=>KEY+'-s'+n;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{if(G?.p){G.savedAt=Date.now();if(G.wcode&&MP.uid)G.roomUid??=MP.uid;}if(playerAccount?.active)return playerAccount.slot(UI.slot,G);try{localStorage.setItem(sk(UI.slot),JSON.stringify(G));}catch(e){}};
const loadN=n=>{if(playerAccount?.active)return playerAccount.load(n);try{const s=localStorage.getItem(sk(n));return s?JSON.parse(s):null;}catch(e){return null;}};
const delN=n=>{if(playerAccount?.active)return playerAccount.slot(n,null);try{localStorage.removeItem(sk(n));}catch(e){}};
const custGet=()=>{try{return JSON.parse(localStorage.getItem(KEY+'-custom')||'[]');}catch(e){return[];}};
const custSet=a=>{try{localStorage.setItem(KEY+'-custom',JSON.stringify(a));}catch(e){}};
// ===== MULTIPLAYER =====
const MP={wl:[],finished:[],results:[],wsub:null,ok:false,db:null,room:null,uid:null,list:[],peers:[],feed:[],err:''};
// In a room the player stays the same person on every device; the career remembers who that is.
const takeUid=()=>{if(MP.dev)MP.uid=G?.wcode&&G.roomUid||MP.dev;};
async function initMP(){try{if(!(window.claude&&claude.use))return;
 const db=await claude.use('db'),user=await claude.use('user'),room=await claude.use('room');MP.db=db;MP.room=room;
 if(user){try{MP.dev=MP.uid=await user.id();}catch(e){}}takeUid();
 if(db&&MP.uid){MP.ok=true;initCareers(db);setTimeout(mpWorldSub,0);db.collection('players').onSnapshot(s=>{MP.list=s.docs.map(d=>d.data());syncCareers();if((UI.tab==='rank'&&UI.rk==='mp')||UI.screen==='home')render();},()=>{MP.err='Nie można odczytać listy graczy.';});}
 if(room){room.on('feed',m=>{const d=m&&m.data?m.data:m;if(!d||!d.t)return;MP.feed.unshift(d);MP.feed=MP.feed.slice(0,30);if(fromRoom(d)){UI.toast='📣 '+d.n+' '+d.t;setTimeout(()=>{UI.toast='';render();},5000);}render();});
  room.onPeers(p=>{MP.peers=p;if(UI.tab==='rank'&&UI.rk==='mp')render();});mpPresence();}
 if(G&&G.p)mpPublish();}catch(e){MP.err=String(e);}}
const playingCareer=x=>!x.ret&&x.phase!=='retired';
// The feed reaches everyone online, but only people from this room pop up.
const fromRoom=d=>!!d.uid&&d.uid!==MP.uid&&[...MP.wl,...MP.finished].some(x=>x.uid===d.uid);
function mpWorldSub(){try{if(MP.wsub)MP.wsub();MP.wsub=null;MP.wl=[];MP.finished=[];MP.results=[];
 if(MP.unsubResults)MP.unsubResults();MP.unsubResults=null;
 UI.rk=G?.wcode?'room':'world';
 MP.roomStatus='offline';
 if(!MP.ok||!G||!G.wcode)return;
 MP.roomStatus='loading';
 const code=G.wcode;
 MP.unsubResults=MP.db.collection('roomresults').where('world','==',code).onSnapshot(s=>{
  if(G?.wcode!==code)return;
  MP.results=s.docs.map(d=>d.data());marketSync();lateAwards();
  if(UI.screen==='game'&&(G.phase==='retired'||UI.tab==='rank'))render();
 });
 MP.wsub=MP.db.collection('wplayers').where('world','==',G.wcode).onSnapshot(s=>{if(G?.wcode!==code)return;
 const players=s.docs.map(d=>d.data());
 MP.roomStatus='ready';MP.finished=players.filter(x=>!playingCareer(x));MP.wl=players.filter(playingCareer);decadeDuel();if(UI.bw)UI.bw.loading=false;mpGhosts();raceAudit();captainAudit();lateAwards();if(UI.screen==='game')render();},()=>{
   MP.roomStatus='offline';if(UI.tab==='rank')render();
 });}catch(e){MP.roomStatus='offline';}}
function mpGhosts(){if(!G)return;marketSync();G.ghosts=G.wcode?MP.wl.filter(x=>x.uid!==MP.uid&&!x.ret).map(x=>({uid:x.uid,name:x.name+' 👤',pos:x.pos,ovr:x.ovr,age:x.age,club:x.club,y:x.y,t:x.t,h:x.h||{},marks:x.marks,...(x.capAt!==undefined?{capAt:x.capAt}:{}),my:x.my,phase:x.phase,mg:x.mg||{},inj:x.inj||null,injY:x.injY||null})):[];}
const ACT=70000,WMAX=120000,isAct=x=>Date.now()-(x.t||0)<ACT;
setInterval(()=>{try{if(G&&G.p&&G.wcode&&MP.ok&&G.phase!=='retired')mpPublish(false,true);}catch(e){}},20000);
function mpWait(){if(!G||!G.wcode||UI.nowait)return null;const now=Date.now();const l=(G.ghosts||[]).filter(x=>isAct(x)&&!(x.h&&x.h[G.year])&&x.y<=G.year);if(!l.length){UI.waitT=0;return null;}if(!UI.waitT)UI.waitT=now;if(now-UI.waitT>WMAX)return null;const w=l.sort((a,b)=>a.y-b.y)[0];return Object.assign({},w,{left:Math.max(0,Math.ceil((WMAX-(now-UI.waitT))/1000)),end:UI.waitT+WMAX});}

setInterval(()=>{if(G?.wager)syncWager();},5000);
function mpPresence(){try{if(MP.room&&G&&G.p)MP.room.presence(G.phase==='retired'?null:{uid:MP.uid,name:G.p.name,club:clubOf().name,ovr:G.p.ovr});}catch(e){}}
// In a quiet moment the room only needs a sign of life; it counts as playing for ACT after it.
const QUIET=39000;
function mpPublish(ret,quiet){if(!MP.ok||!G||!G.p)return;const P=G.p,C=clubOf();
 const d={v:3,wagerBusy:!!G.wager||G.wagerYear===G.year,wager:G.wager?.offer&&!G.wager.accepted&&!G.wager.cancel?{id:G.wager.id,to:G.wager.peer,stake:G.wager.stake,until:G.wager.until,...(G.wager.hair?{hair:true}:{})}:null,marks:seasonMarks(G),dec:decadeVotes(G),capAt:G.phase==='retired'?null:captainSince(G),fans:P.fans||0,fest:myFest(),fees:bigFees(),arenas:G.arenas||[],press:pressStats(G),careerId:G.career?.careerId,uid:MP.uid,num:shirtNumber(P),own:ownNumber(P),cut:cutAt(seasonNow())?.s||null,nick:P.nick||null,name:P.name,pos:P.pos,age:P.age,ovr:P.ovr,club:C.name,lg:LGBY[C.lg].n,y:G.year,clean:P.cs.cs,saves:P.cs.saves||0,g:P.cs.g,a:P.cs.a,m:P.cs.m,superBalls:P.superBalls||0,decadeXI:P.decadeXI||0,adj:P.adj||0,balls:P.balls,titles:P.titles,caps:P.caps,peak:P.peak,secret:ret||G.phase==='retired'?secretShare(G):null,org:G.origin?.id||null,h:(G.phase==='hub'&&!G.origin?.bids&&((G.hseq=G.hseq||{})[G.year]=G.wcode?clubEntry(G):{club:C.name,ovr:P.ovr}),Object.fromEntries(Object.entries(G.hseq||{}).slice(-14))),bscore:G.lastB||0,by:G.lastBy||null,bst:G.lastN||null,races:G.races||{},assists:G.assists||{},my:G.S?G.S.year:null,phase:G.phase,inj:G.S&&G.S.inj?{s:G.S.inj.s,d:G.S.inj.d}:null,injY:G.S?G.S.year:null,mg:G.S?Object.fromEntries(G.S.m.filter(m=>m.g>0).map(m=>[String(m.slot),m.g])):{},pv:(P.pv=Math.max(P.pv||0,valOf(P))),val:valOf(P),ret:!!ret||G.phase==='retired',t:Date.now()};
 const {t:sentAt,...told}=d,text=JSON.stringify([G.wcode,told]);if(quiet&&MP.told===text&&sentAt-MP.toldAt<QUIET)return;MP.told=text;MP.toldAt=sentAt;
 try{if(G.wcode)MP.db.doc('wplayers/'+MP.uid).set(Object.assign({world:G.wcode},d)).catch(()=>{});MP.db.doc('players/'+MP.uid).set(d).catch(()=>{MP.err='Nie udało się zapisać stanu na serwerze.';});}catch(e){}}
function mpEmit(t){try{if(MP.room&&G&&G.p)MP.room.emit('feed',{uid:MP.uid,n:G.p.name,t,ts:Date.now()});}catch(e){}}
// The seasons of everybody in the room, also of those who have already ended their careers.
const raceRoom=()=>G?.wcode?[...(MP.wl||[]),...(MP.finished||[])].filter(x=>x.uid!==MP.uid&&x.races&&(!x.world||x.world===G.wcode)):[];
// A friend finished an old season later and was better: the crown moves.
function raceAudit(){
 if(!G?.wcode||!G.races||!G.cab)return;const open=G.phase==='summary'&&(G.sum?.raceWait||G.sum?.ballon?.pending)?G.sum.y:null,list=raceRoom();let moved=[];
 for(const y of Object.keys(G.races).map(Number))if(y!==open)moved.push(...(G.phase==='summary'&&G.sum?.y===y?settleRaces(G,G.sum,list,MP.uid):dropAwards(G,y,list,MP.uid)).map(x=>({...x,y})));
 if(!moved.length)return;save();lobbyNotice(moved.map(x=>x.t.split(' — ')[0]+' '+sy(x.y)+': lepszy był '+x.name).join('. ')+'.');
}
// Two friends in one club took the armband at the same time.
function captainAudit(){
 if(!G?.wcode||G.phase==='retired')return;const name=settleCaptain(G,G.ghosts||[],MP.uid);
 if(name){save();lobbyNotice('©️ Kapitanem '+clubOf().name+' jest '+name+'. Opaska trafiła tam wcześniej.');}
}
// ===== NAGRODY DEKADY PO KOŃCU KARIERY =====
// Friends who have already ended their careers still count for the decade in which they played.
const formerPlayers=()=>G?.wcode?roomFiles().filter(x=>x.uid!==MP.uid&&Array.isArray(x.marks)&&Object.hasOwn(XI_POSITION,x.pos||'')).map(x=>({uid:x.uid,id:x.careerId||x.uid,name:x.name,pos:x.pos,marks:x.marks,ret:true})):[];
const decadePeers=()=>G?.wcode?[...(MP.wl||[]).filter(p=>p.uid!==MP.uid&&playingCareer(p)&&(!p.world||p.world===G.wcode)),...formerPlayers()]:[];
// What this player's gala decided, for those who no longer have one.
const decadeVotes=g=>(g.decades||[]).filter(d=>!d.pool&&d.xi).slice(-3).map(d=>({from:d.from,to:d.to,s:d.superBall?.self?MP.uid:d.superBall?.id||null,n:d.superBall?.name||'',xi:d.xi.map(x=>[x.name,x.pos,x.self?MP.uid:x.id||0])}));
function lateHonours(x){
 const last=Array.isArray(x.marks)&&x.marks.at(-1)?.[0],ids=[x.careerId,x.uid].filter(Boolean),out=[];if(!last||!ids.length)return out;
 const files=roomFiles(),rows=[{dec:decadeVotes(G)},...(MP.wl||[]),...files].filter(r=>!r.world||r.world===G.wcode);
 for(const d of rows.flatMap(r=>Array.isArray(r.dec)?r.dec:[])){
  if(!(d?.to>last&&d.from<=last)||!Array.isArray(d.xi)||out.some(o=>o.from<=d.to&&d.from<=o.to&&o.to!==d.to))continue;
  const mine=decadeScore(x,d)*SUPER_POSITION[x.pos],better=[...(MP.wl||[]),...files,...(G.phase==='retired'?[]:[{uid:MP.uid,pos:G.p.pos,marks:seasonMarks(G)}])].some(p=>!(p.careerId?p.careerId===x.careerId:p.uid===x.uid)&&Array.isArray(p.marks)&&decadeScore(p,d)*(SUPER_POSITION[p.pos]||1)>mine),
   won=ids.includes(d.s)&&!better,xi=d.xi.some(p=>ids.includes(p?.[2]));if(!won&&!xi)continue;
  const old=out.find(o=>o.to===d.to);if(old){if(won&&!old.won)Object.assign(old,{won,vote:d});old.xi||=xi;}else out.push({from:d.from,to:d.to,won,xi,vote:d});
 }
 return out;
}
// The same points for everybody who looks at the room, even before the winner opens the game again.
function withLate(x){
 const list=lateHonours(x).filter(o=>!x.late?.includes(o.to));if(!list.length)return x;
 return {...x,superBalls:(x.superBalls||0)+list.filter(o=>o.won).length,decadeXI:(x.decadeXI||0)+list.filter(o=>o.xi).length};
}
function lateAwards(){
 if(!G?.wcode||G.phase!=='retired'||!G.career)return;
 const c=G.career,list=lateHonours({uid:MP.uid,careerId:c.careerId,pos:c.pos,marks:seasonMarks(G)}).filter(o=>!G.late?.includes(o.to));if(!list.length)return;
 for(const {from,to,won,xi,vote} of list){
  (G.late??=[]).push(to);const me=id=>id===MP.uid||!!c.careerId&&id===c.careerId;
  (G.decades??=[]).push({from,to,xi:vote.xi.map(([name,pos,id])=>({name:String(name),pos,...(id?{human:true,id}:{}),...(me(id)?{self:true}:{})})),superBall:{name:String(vote.n),self:won,...(vote.s?{id:vote.s}:{})}});
  if(won){c.superBalls=G.p.superBalls=(G.p.superBalls||0)+1;G.cab.push({y:to,t:'SUPER ZŁOTA PIŁKA',i:'👑'});celebrate('SUPER ZŁOTA PIŁKA','Kariera skończona, a dekada i tak należy do Ciebie · +200 pkt kariery',trophyArt('SUPER ZŁOTA PIŁKA'),true,{huge:true});mpEmit('zdobywa Super Złotą Piłkę już po zakończeniu kariery!');}
  if(xi){c.decadeXI=G.p.decadeXI=(G.p.decadeXI||0)+1;G.cab.push({y:to,t:DECADE_XI,i:'🏟️'});celebrate(DECADE_XI,`Jesteś w składzie dekady ${from}–${to+1} · +${DECADE_XI_POINTS} pkt kariery`,trophyArt(DECADE_XI),true,{huge:true});}
 }
 hofAdd(c);save();
 const row=careerRecord(c,MP.uid),old=archive.records.get(row.key);
 if(old&&MP.db?.raiseCareer){archive.records.set(row.key,{...old,...row});MP.db.raiseCareer(row).catch(()=>{});}
}
// Awards are handed out when the whole room has finished the season.
function finishRaces(sum){
 settleRaces(G,sum,raceRoom(),MP.uid);if(!sum.raceWait)return;delete sum.raceWait;
 raceNight(sum);sum.aw.filter(t=>t.big&&SOLO_AWARD.test(t.t)).forEach(t=>mpEmit(`zdobywa: ${t.t} (${sy(sum.y)})`));
}
function raceNight(sum){
 if(sum.raceWait)return;
 sum.aw.filter(t=>t.big&&SOLO_AWARD.test(t.t)&&t.t!==sum.race?.t).forEach(t=>celebrate(t.t,`Sezon ${sy(sum.y)}`,trophyArt(t.t,t.i),false,{page:{kind:'award'}}));
 if(sum.race?.won&&sum.aw.some(a=>a.big&&a.t===sum.race.t))UI.celeb.push({race:sum.race,y:sum.y});
}
const mpFriends=()=>(G&&G.wcode?MP.wl:MP.list).filter(x=>x.uid!==MP.uid&&!x.ret&&x.bscore&&G&&x.by===G.year).map(x=>({name:x.name,club:x.club,bscore:x.bscore,pos:x.pos,n:x.bst}));
const hofGet=()=>{if(playerAccount?.active)return playerAccount.read('hof');try{return JSON.parse(localStorage.getItem(KEY+'-hof3')||'[]');}catch(e){return[];}};
const archive={records:new Map(),ready:false,sending:false,error:false};
function careerRecord(c,owner){
 // Old player snapshots and local trophies share these fields.
 const stats={};
 for(const k of ['m','g','a','titles','balls','superBalls','decadeXI','caps','peak','pv','clean','saves']){
   stats[k]=Number.isFinite(c[k])?Math.max(0,c[k]):0;
 }
 // Points kept after a change of position; they may also be below zero.
 if(Number.isFinite(c.adj)&&c.adj)stats.adj=clamp(Math.round(c.adj),-400,400);
 const name=String(c.name||'Gracz').slice(0,40);
 const key=c.careerId||'old-'+encodeURIComponent(JSON.stringify([owner,name,c.pos,stats.m,stats.g,stats.a,stats.titles,stats.balls,stats.caps,stats.peak]));
 const club=c.club||c.clubs?.at(-1)||'';
 return {key,name,club:String(club).slice(0,100),pos:c.pos,...stats};
}
function refreshRanking(){
 if(UI.screen==='home'||UI.tab==='rank'||G?.phase==='retired')render();
}
function initCareers(db){
 db.collection('careers').onSnapshot(s=>{
   for(const doc of s.docs){
     const data=doc.data(),record=careerRecord({...data,careerId:doc.id});
     if(data.at&&!record.key.startsWith('old-'))record.week=weekOf(data.at);
     archive.records.set(record.key,record);
   }
   archive.ready=true;archive.error=false;
   syncCareers();refreshRanking();
 },()=>{archive.error=true;refreshRanking();});
}
async function syncCareers(){
 if(!MP.ok||!archive.ready||archive.sending)return;
 const missing=new Map();
 function add(c,uid){
   const row=careerRecord(c,uid);
   if(!archive.records.has(row.key))missing.set(row.key,row);
 }
 // Preserve already public results from before careers had their own IDs.
 for(const x of MP.list)if(x.v>=3&&x.ret&&!x.careerId)add(x,x.uid);
 for(const c of hofGet())add(c,MP.uid);
 if(!missing.size)return;
 archive.sending=true;
 try{
   const rows=[...missing.values()];
   for(let i=0;i<rows.length;i+=100){
     const batch=rows.slice(i,i+100);
     await MP.db.archiveCareers(batch);
     for(const row of batch)archive.records.set(row.key,row.key.startsWith('old-')?row:{...row,week:weekOf()});
   }
   archive.error=false;
 }catch{archive.error=true;}
 finally{archive.sending=false;refreshRanking();}
 if(!archive.error)syncCareers();
}
function hofAdd(c){
 if(G.wager)syncWager();
 c.careerId??=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
 c.club=clubOf().name;
 c.pv=G.p.pv||0;
 if(G.wcode&&MP.ok){
  const result={...careerRecord(c,MP.uid),uid:MP.uid,world:G.wcode,careerId:c.careerId,ret:true,secret:secretShare(G),fees:bigFees(),arenas:G.arenas||[],shirt:G.retiredShirt?{club:G.retiredShirt.club,number:G.retiredShirt.number}:null,marks:seasonMarks(G),dec:decadeVotes(G),late:G.late||[]};
  MP.db.doc('roomresults/'+c.careerId).set(result).catch(()=>{MP.err='Nie zapisano wyniku pokoju.';});
 }
 const past=hofGet(),h=past.filter(x=>x.careerId!==c.careerId);
 h.unshift({...past.find(x=>x.careerId===c.careerId),...c});
 if(playerAccount?.active)playerAccount.put('hof',h);
 else try{localStorage.setItem(KEY+'-hof3',JSON.stringify(h));}catch{}
 syncCareers();
}
window.addEventListener('online',()=>syncCareers());
// ===== LIGA TYGODNIA =====
// A finished career counts in the week in which the server saved it. Weeks start on Monday, Polish time.
const WARSAW=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}),WEEK_FROM='2026-12-21';
function weekOf(at=Date.now(),shift=0){
 const d=new Date(WARSAW.format(new Date(at))+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7+shift*7);
 return d.toISOString().slice(0,10);
}
const weekLabel=w=>{const a=new Date(w+'T00:00:00Z'),b=new Date(+a+6*864e5),day=d=>d.getUTCDate()+'.'+String(d.getUTCMonth()+1).padStart(2,'0');return day(a)+' – '+day(b);};
const weekCareers=(week=weekOf())=>allTimeCareers().filter(x=>x.week===week);
const rankTabs=()=>`<div class="seg rankTime">${[['','Ten tydzień'],['1','Wszech czasów']].map(([k,label])=>`<button data-a=ranktime data-k="${k}" class="${!!k===!!UI.rankAll?'on':''}" aria-pressed="${!!k===!!UI.rankAll}">${label}</button>`).join('')}</div>`;
function weekNote(list){
 const ids=new Set(hofGet().map(c=>c.careerId)),mine=list.findIndex(x=>ids.has(x.key)),last=weekCareers(weekOf(Date.now(),-1)).slice(0,3);
 return `<p class=mut>Liga tygodnia · ${weekLabel(weekOf())}. Liczą się kariery zakończone w tym tygodniu. W poniedziałek zaczynamy od zera, a najlepsza trójka dostaje kartę „Gwiazda tygodnia”.</p>
 ${mine>=0?`<p class=pl><b>Twoje najlepsze miejsce w tym tygodniu: ${mine+1}.</b></p>`:''}${last.length?`<p class=weekLast><b>Poprzedni tydzień</b> ${last.map((x,i)=>['🥇','🥈','🥉'][i]+' '+esc(x.name)+' · '+x.sc).join('<br>')}</p>`:''}`;
}
// A place among the best three of a finished week, once for each career.
function weekPrize(){
 if(!archive.ready)return null;const now=weekOf();
 for(const c of hofGet()){
  const week=!c.weekCard&&archive.records.get(c.careerId)?.week;if(!week||week>=now||week<WEEK_FROM)continue;
  const place=weekCareers(week).slice(0,3).findIndex(x=>x.key===c.careerId)+1;if(place)return {c,week,place};
 }
 return null;
}
function weekPrizeCard(){
 const p=weekPrize();return p?`<section class="card weekPrize"><h3>${['🥇','🥈','🥉'][p.place-1]} ${p.place}. miejsce w lidze tygodnia!</h3><p>${esc(p.c.name)} · ${careerScore(p.c)} pkt · ${weekLabel(p.week)}</p><button class="btn g" data-a=weekcard ${UI.weekBusy?'disabled':''}>Odbierz kartę „Gwiazda tygodnia”</button></section>`:'';
}
function weekCard({c,week,place}){
 const club=c.club||c.clubs?.at(-1)||'?';
 return {id:'tydzien',y:9998,kind:'week',nth:0,ed:'',hat:false,pose:cardPose('week',c.pos,c.name,place),name:c.name,pos:c.pos,club,ovr:c.peak||0,who:person(c.name,{you:false,pos:c.pos,club}),foot:weekLabel(week).replace(/ /g,''),
  stats:[[c.m||0,'mecze'],...ownNumbers(c.pos,c).slice(0,2),[c.titles||0,'trofea'],[c.caps||0,'w kadrze'],[c.balls||0,'Złote Piłki']],
  back:{title:place+'. miejsce w lidze tygodnia',line:'Liga tygodnia · '+place+'. miejsce · '+careerScore(c)+' pkt',won:[],clubs:[],text:''}};
}
async function claimWeek(){
 const p=weekPrize();if(!p||UI.weekBusy||!playerFriends)return;UI.weekBusy=true;render();
 let answer='net';const card=weekCard(p);
 try{answer=await playerFriends.saveCard('tydzien-'+p.c.careerId,card);}catch{}
 UI.weekBusy=false;
 if(answer==='kept'){
  const h=hofGet().map(c=>c.careerId===p.c.careerId?{...c,weekCard:p.week}:c);
  if(playerAccount?.active)playerAccount.put('hof',h);else try{localStorage.setItem(KEY+'-hof3',JSON.stringify(h));}catch{}
  UI.celeb.push({reveal:card});
 }else{const text=answer==='full'?'Ekwipunek jest pełny. Podaruj komuś kartę i spróbuj ponownie.':'Nie udało się zapisać karty. Spróbuj ponownie.';UI.toast=text;setTimeout(()=>{if(UI.toast===text){UI.toast='';render();}},4000);}
 render();
}
const sy=y=>`${y}/${String(y+1).slice(2)}`;
const bar=(n,v,d)=>`<div class=sk><span>${n}</span><i><u style="width:${v}%"></u></i><b>${v}</b>${d?`<small class="${d>0?'pl':'mi'}">${d>0?'+':''}${d}</small>`:''}</div>`;
const clubOf=()=>G.clubs[G.cid];
function card(){const P=G.p,C=clubOf(),L=LGBY[C.lg];return `<div class="card pc mini"><div class=ovr><b>${P.ovr}</b><small>OCENA</small></div><div class=pcx><div class=nm>${esc(withNick(P.name,P.nick))}</div><div class=ln1>${flag(L.c)} <b>${esc(C.name)}</b></div><div class=ln2>${L.n} · ${POS[P.pos].n} · ${P.age} lat</div><div class=chips><span>🎽 ${shirtNumber(P)} · ${promisedRole(G,C.id,P.age,roleOf(P,C))}</span><span>💎 ${fmtV(valOf(P))}</span><span>💰 ${fmtE(P.money)}</span><span>📣 ${(P.fans||0).toLocaleString('pl-PL')} fanów</span></div></div></div>`;}
const walletE=n=>n.toLocaleString('pl-PL')+' €';
const CHIPS=[100,1e3,1e4,1e5,1e6,1e7,1e8];
// Five chips that fit the player's wallet.
function chipSet(money){
 const top=Math.max(4,CHIPS.reduce((best,c,i)=>c<=money?i:best,0));
 return CHIPS.slice(top-4,top+1);
}
const chipText=n=>{
 const [value,unit]=n>=1e6?[n/1e6,' mln']:n>=1e3?[n/1e3,' tys.']:[n,''];
 return (Math.floor(value*10)/10).toLocaleString('pl-PL')+unit;
};
function validBet(player,bet,maxMult){
 return Number.isSafeInteger(bet)&&bet>0&&bet<=player.money&&Number.isSafeInteger(Math.floor(player.money)+bet*(maxMult-1));
}
function playDice(player,bet){
 if(!validBet(player,bet,5))return null;
 const roll=()=>1+Math.floor(Math.random()*6);
 const left=roll(),right=roll(),mult=left===right?5:0;
 const delta=bet*(mult-1);
 player.money+=delta;
 return {left,right,delta,mult,bet,paid:bet*mult};
}
const machines=[
 {name:'Derby',icons:['⚽','🥅','👟','🏟️','🧤','🏆'],triple:8},
 {name:'Neon',icons:['🍒','🍋','🍇','🍉','🔔','⭐','💎','7️⃣'],triple:14},
 {name:'Royal',icons:['👑','💍','🏆','💎','💰','⚜️','🪙','⌚','🍾','⭐'],triple:20},
 {name:'Ocean',icons:['🐳','🐚','🐠','🦀','🐙','⚓'],triple:12,rule:'Dwa takie same obok siebie',pair:([a,b,c])=>a===b||b===c?2:0},
 {name:'Wulkan',icons:['🔥','🌋','🪨','💥','💣','🧨','💎'],triple:32,rule:'Dokładnie dwa 🔥',pair:icons=>icons.filter(v=>v==='🔥').length===2?4:0}
];
const DICE=machines.length,WHEEL=DICE+1;
function slotMult(reels,machine){
 const count=new Set(reels).size;
 return count===1?machine.triple:machine.pair?machine.pair(reels):count===2?2:0;
}
function spinSlots(player,bet,machine){
 if(!machine||!validBet(player,bet,machine.triple))return null;
 const reels=Array.from({length:3},()=>machine.icons[Math.floor(Math.random()*machine.icons.length)]);
 const mult=slotMult(reels,machine),delta=bet*(mult-1);
 player.money+=delta;
 return {reels,delta,mult,bet,paid:bet*mult};
}
// Winning combinations with their real chances: [name, multiplier, chance].
function payTable(machine){
 if(!machine)return [['Dwie takie same kostki',5,1/6]];
 const {icons}=machine,all=icons.length**3;
 let pairs=0,pay=2;
 for(const a of icons)for(const b of icons)for(const c of icons){
  const mult=a===b&&b===c?0:slotMult([a,b,c],machine);
  if(mult){pairs++;pay=mult;}
 }
 return [['Trzy takie same',machine.triple,icons.length/all],[machine.rule||'Dowolne dwa takie same',pay,pairs/all]];
}
// Ruletka europejska: kolejność pól na kole.
const ROULETTE=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const numberColor=n=>!n?'green':RED.has(n)?'red':'black';
const FIELDS={
 red:['Czerwone',2,n=>RED.has(n)],black:['Czarne',2,n=>n>0&&!RED.has(n)],
 even:['Parzyste',2,n=>n>0&&n%2===0],odd:['Nieparzyste',2,n=>n%2===1],
 low:['1–18',2,n=>n>0&&n<19],high:['19–36',2,n=>n>18],
 d1:['1–12',3,n=>n>0&&n<13],d2:['13–24',3,n=>n>12&&n<25],d3:['25–36',3,n=>n>24]
};
for(let i=0;i<37;i++)FIELDS['n'+i]=['Liczba '+i,36,n=>n===i];
const tableTotal=table=>Object.values(table).reduce((sum,n)=>sum+n,0);
function spinRoulette(player,table){
 const entries=Object.entries(table),bet=tableTotal(table);
 if(!entries.every(([key,n])=>Object.hasOwn(FIELDS,key)&&Number.isSafeInteger(n)&&n>0)||!validBet(player,bet,36))return null;
 const number=ROULETTE[Math.floor(Math.random()*37)];
 const paid=entries.reduce((sum,[key,n])=>sum+(FIELDS[key][2](number)?n*FIELDS[key][1]:0),0);
 player.money+=paid-bet;
 return {number,table:{...table},bet,paid,delta:paid-bet};
}
const wagerStakes=[1000,10000,100000,1000000];
function wagerPoints(game){
 const p=game.p;
 return careerScore({...p,...p.cs,clean:p.cs.cs,pv:Math.max(p.pv||0,valOf(p))});
}
function wagerPeers(){
 return (MP.wl||[]).filter(p=>p.uid!==MP.uid&&p.world===G.wcode&&p.phase==='hub'&&p.y===G.year&&isAct(p));
}
function incomingWagers(){
 return wagerPeers().filter(p=>p.wager?.to===MP.uid&&p.wager.until>Date.now()&&(p.wager.hair||wagerStakes.includes(p.wager.stake)));
}
function wagerHistoryLine(r){return `<div class=card>🎲 ${esc(r.name)} · ${esc(r.text)} · ${r.hair?'💈 zakład o fryzurę':(r.net>0?'+':'')+fmtE(r.net)}</div>`;}
const moneyInvites=()=>incomingWagers().filter(p=>!p.wager.hair);
function wagerPanel(){
 if(!G.wcode)return '';
 const w=G.wager,r=G.wagerResult;
 const pot=(name,stake)=>`<div class=pot><div><small>Ty</small><b>${fmtE(stake)}</b></div><i>+</i><div><small>${esc(name)}</small><b>${fmtE(stake)}</b></div><i>=</i><div class=potAll><small>Zwycięzca bierze</small><b>${fmtE(stake*2)}</b></div></div>`;
 const head=(title,note='')=>`<section class="card derbyBook"><small>ZAKŁAD ZE ZNAJOMYM · SEZON ${sy(G.year)}</small><h3>${title}</h3>${note}`;
 if(w?.hair)return head('W tym sezonie gracie o fryzurę','<button class="btn s" data-a=barber>💈 Zobacz zakład</button></section>');
 if(w){
  const status=w.cancel?['Wycofuję propozycję…','']:!w.accepted?['Czekasz na odpowiedź',`${esc(w.name)} ma 2 minuty na przyjęcie zakładu. Bez odpowiedzi stawka wraca do Ciebie.`]:
   w.score!=null?['Czekasz na wynik rywala',`Twój wynik: ${w.score} pkt. ${esc(w.name)} musi dokończyć sezon.`]:['Zakład trwa','Graj sezon. Liczą się punkty kariery zdobyte od teraz do jego końca.'];
  return head(status[0],`<p>${status[1]}</p>`)+pot(w.name,w.stake)+
  `${w.offer&&!w.accepted&&!w.cancel?'<button class="btn s" data-a=wCancel>Wycofaj propozycję</button>':''}
  ${UI.wagerError?'<p>Brak połączenia. Ponowię automatycznie.</p>':''}</section>`;
 }
 const history=r&&!r.hair?`<p class=wLast>Ostatni zakład (${sy(r.year)}): ${esc(r.name)} · ${esc(r.text)} · <b class="${r.net>0?'pl':r.net<0?'mi':''}">${r.net>0?'+':''}${fmtE(r.net)}</b></p>`:'';
 if(G.wagerYear===G.year)return head('Zakład na ten sezon rozliczony','<p>Następny możesz założyć przed kolejnym sezonem.</p>')+history+'</section>';
 const peers=wagerPeers().filter(x=>!x.wagerBusy),stake=UI.stake||1000;
 const invites=moneyInvites().map(p=>`<div class=invite><b>${esc(p.name)} rzuca Ci wyzwanie!</b>${pot(p.name,p.wager.stake)}
 <button class=btn data-a=wAccept data-uid="${esc(p.uid)}" data-id="${esc(p.wager.id)}" ${G.p.money<p.wager.stake?'disabled':''}>${G.p.money<p.wager.stake?'Brakuje Ci środków':'Przyjmij zakład za '+fmtE(p.wager.stake)}</button></div>`).join('');
 return head('Kto zdobędzie więcej punktów w sezonie?')+invites+
 `${peers.length?`<p class=wStep>1. Wybierz stawkę</p><div class=wStakes>${wagerStakes.map(v=>`<button class="btn s" data-a=wStake data-n=${v} aria-pressed="${v===stake}" ${G.p.money<v?'disabled':''}>${fmtE(v)}</button>`).join('')}</div>
 ${pot('Znajomy',stake)}
 <p class=wStep>2. Wybierz rywala</p>
 ${peers.map(p=>`<button class=wPeer data-a=wOffer data-uid="${esc(p.uid)}" ${G.p.money<stake?'disabled':''}><span><b>${esc(p.name)}</b><small>${esc(p.club||'')}${p.ovr?' · '+(p.ovr|0)+' OVR':''}</small></span><em>${G.p.money<stake?'Brak środków':'Zaproś →'}</em></button>`).join('')}`:'<p>Nikt teraz nie może się założyć. Znajomy musi być online przed tym samym sezonem.</p>'}
 ${history}<details><summary>Zasady zakładu</summary><p>Obaj wpłacacie tyle samo, a pulę bierze ten, kto w tym sezonie zdobędzie więcej punktów kariery. Przy remisie lub braku wyniku po 24 h stawki wracają. Rezygnacja z kariery przed wynikiem to przegrana. Zaproszenie jest ważne 2 minuty lub do startu sezonu.</p></details></section>`;
}
function startWager(uid,invite){
 if(!MP.ok||!G.wcode||G.wager||G.wagerYear===G.year||G.phase!=='hub'||UI.sub!=='barber'&&(!UI.casino||UI.spinning))return;
 const p=(invite?incomingWagers():wagerPeers()).find(x=>x.uid===uid);
 if(!p||(!invite&&p.wagerBusy)||invite&&invite!==p.wager.id)return;
 const hair=invite?!!p.wager.hair:UI.sub==='barber',stake=hair?0:invite?p.wager.stake:UI.stake||1000;
 if(!hair&&(!wagerStakes.includes(stake)||G.p.money<stake))return;
 const until=invite?p.wager.until:Date.now()+120000;
 const id=invite||[G.wcode,G.year,MP.uid,uid,until,Math.random().toString(36).slice(2)].join('|');
 G.wager={id,peer:uid,name:p.name,stake,year:G.year,offer:!invite,until,base:wagerPoints(G),...(hair?{hair:true}:{})};
 G.p.money-=stake;save();mpPublish();
 if(invite)syncWager();
}
const syncingWagers=new WeakSet();
async function syncWager(){
 const game=G,w=game?.wager;
 if(!w||!MP.ok||syncingWagers.has(w))return;
 syncingWagers.add(w);
 const row=(key,data)=>MP.db.firstRecord('wagers',game.wcode,w.id+'|'+key,data);
 const finish=(net,text,played)=>{
  if(game!==G||game.wager!==w)return;
  game.p.money+=w.stake+net;
  if(played)game.wagerYear=w.year;
  game.wagerResult={year:w.year,name:w.name,text,net,...(w.hair?{hair:true}:{})};
  if(game.career)game.career.money=game.p.money;
  delete game.wager;save();mpPublish();render();
 };
 try{
  UI.wagerError=false;
  if(!w.accepted){
   const cancel=w.cancel||w.until<=Date.now()||game.phase==='retired'||w.offer&&(game.phase!=='hub'||game.year!==w.year);
   const answer=await row('decision',cancel?{ok:false}:w.offer?null:{ok:true});
   if(!answer||game!==G)return;
   if(!answer.ok)return finish(0,'Zwrot stawki',false);
   w.accepted=true;delete w.cancel;save();mpPublish();render();
  }
  if(w.score==null&&game.phase==='retired')w.score=-1;
  if(w.score==null&&Date.now()<w.until+86400000)return;
  const mine=w.score==null?null:await row(MP.uid,{score:w.score});
  const other=await row(w.peer,null);
  let proposal=null;
  if(mine&&other)proposal={scores:{[MP.uid]:mine.score,[w.peer]:other.score}};
  else if(Date.now()>=w.until+86400000)proposal={refund:true};
  const result=await row('result',proposal);
  if(!result)return;
  if(result.refund)return finish(0,'Zwrot po 24 h',true);
  const a=result.scores[MP.uid],b=result.scores[w.peer];
  if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=-1))throw Error('Invalid wager scores');
  const sign=Math.sign(a-b),net=sign*w.stake;
  if(game===G)settleHair(game,w,sign,b);
  finish(net,(a<0||b<0?'Walkower':a+' : '+b+' pkt')+' · '+(sign>0?'Wygrana':sign<0?'Przegrana':'Remis'),true);
 }catch{UI.wagerError=true;}
 finally{syncingWagers.delete(w);}
}
function reportWager(year){
 if(G.wager?.year!==year||G.wager.score!=null)return;
 G.wager.score=Math.max(0,wagerPoints(G)-G.wager.base);
 save();syncWager();
}

let wheelArt='';
function wheelSvg(){
 if(wheelArt)return wheelArt;
 const at=(deg,r)=>{const a=(deg-90)*Math.PI/180;return (Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1);},step=360/37;
 return wheelArt=`<svg viewBox="-130 -130 260 260"><circle r="129" fill="#5b3516"/><circle r="126" fill="#8b5a28"/><circle r="110" fill="#d9ac4f"/>${ROULETTE.map((n,i)=>{
  const a=(i-.5)*step,b=(i+.5)*step;
  return `<path d="M${at(a,66)}L${at(a,107)}A107 107 0 0 1 ${at(b,107)}L${at(b,66)}A66 66 0 0 0 ${at(a,66)}Z" fill="${{green:'#12894f',red:'#c3212f',black:'#16181f'}[numberColor(n)]}" stroke="#d9ac4f" stroke-width="1"/><text transform="rotate(${(i*step).toFixed(2)}) translate(0 -95)" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="800" fill="#fff">${n}</text>`;
 }).join('')}<circle r="66" fill="#4a2a10" stroke="#d9ac4f" stroke-width="3"/><g stroke="#d9ac4f" stroke-width="5">${[0,45,90,135].map(d=>`<path d="M0-62V62" transform="rotate(${d})"/>`).join('')}</g></svg>`;
}
const lossText=n=>(n>0?'+':n<0?'−':'')+walletE(Math.abs(n));
function resultBox(r,hint,detail){
 if(UI.spinning)return '<div class=outcome role=status><strong>Losowanie…</strong><span>Trzymaj kciuki</span></div>';
 if(!r)return `<div class=outcome role=status><span>${hint}</span></div>`;
 return `<div class="outcome ${r.delta>0?'won':r.delta<0?'lost':''}" role=status><small>${detail}</small><strong>${lossText(r.delta)}</strong><span>Stawka ${walletE(r.bet)} · Wypłata ${walletE(r.paid)}</span></div>`;
}
const chipRow=(chips,on,limit,plus)=>`<div class=tokens>${chips.map((n,i)=>`<button class="token t${CHIPS.indexOf(n)%5}" data-a=token data-n=${n} ${plus?'':`aria-pressed="${on===n}"`} ${UI.spinning||n>limit?'disabled':''} aria-label="${plus?'Dodaj ':'Żeton '}${walletE(n)}">${plus?'+':''}${chipText(n)}</button>`).join('')}</div>`;
const toolRow=(action,tools)=>`<div class=tools>${tools.map(([k,label,off,cls])=>`<button data-a=${action} data-k=${k} class="${cls||''}" ${UI.spinning||off?'disabled':''}>${label}</button>`).join('')}</div>`;
// One stake for the slots and the dice: every chip adds to it.
function stakePanel(m){
 const money=Math.floor(G.p.money),bet=UI.bet,max=m?.triple||5;
 return `<div class=stakeBox><div class=stakeSum><span><small>Twoja stawka</small><strong>${walletE(bet)}</strong></span><span><small>Zostanie Ci</small><b>${UI.spinning?'•••':walletE(money-bet)}</b></span></div>
 ${chipRow(chipSet(money),null,money-bet,true)}
 ${toolRow('stakeTool',[['clear','Wyczyść',!bet],['half','½',bet<2],['double','×2',!bet||bet*2>money],['all','ALL IN',!money||bet===money,'all']])}
 ${bet&&bet===money&&!UI.spinning?'<p class=risk>Stawiasz wszystko, co masz!</p>':''}</div>
 <div class=payRows><div><span>Co wygrywa</span><span>Szansa</span><span>Wypłata</span></div>
 ${payTable(m).map(([name,mult,chance])=>`<div class="${!UI.spinning&&UI.roll?.mult===mult?'hit':''}"><b>${name}</b><span>${(chance*100).toFixed(1).replace('.',',')}%</span><strong>×${mult}${bet?`<small>${walletE(bet*mult)}</small>`:''}</strong></div>`).join('')}</div>
 <button class="btn g play" data-a=wager ${UI.spinning||!validBet(G.p,bet,max)?'disabled':''}>${UI.spinning?'Losowanie…':!money?'Brak środków':!bet?'Dodaj żetony, żeby zagrać':(m?'Zakręć':'Rzuć kośćmi')+' za '+walletE(bet)}</button>`;
}
function roulettePanel(){
 const r=UI.roll,busy=UI.spinning,table=UI.table,total=tableTotal(table),money=Math.floor(G.p.money),left=money-total;
 const chips=chipSet(money),chip=UI.chip==='all'||chips.includes(UI.chip)?UI.chip:chips[0];
 const place=chip==='all'?left:chip,blocked=busy||!left||place>left;
 const before=ROULETTE.indexOf(busy?UI.wheelFrom:0),step=360/37,now=ROULETTE.indexOf(r?.number??UI.numbers[0]??0);
 const field=(key,label,cls='')=>{
  const n=table[key],hit=!busy&&r&&FIELDS[key][2](r.number);
  return `<button class="${cls}${n?' has':''}${hit?' hit':''}" data-a=field data-k=${key} ${blocked?'disabled':''} aria-label="${FIELDS[key][0]}, wypłata razy ${FIELDS[key][1]}${n?', postawione '+walletE(n):''}">${label}${n?`<i>${chipText(n)}</i>`:''}</button>`;
 };
 const last=UI.tableLast,repeat=last?tableTotal(last):0;
 return `<div class="roulette ${busy?'turning':''}" style="--from:${(-before*step).toFixed(2)}deg;--to:${(-now*step-(busy?1440:0)).toFixed(2)}deg;--lag:${busy?UI.spinAt-Date.now():0}ms" aria-hidden=true>
 <div class=wheel>${wheelSvg()}</div><div class=ballArm><b></b></div><u></u><div class="hub ${busy?'':r?numberColor(r.number):''}">${busy?'•••':r?r.number:'?'}</div></div>
 ${UI.numbers.length?`<div class=lastNumbers><small>Ostatnie</small>${UI.numbers.slice(0,9).map(n=>`<span class=${numberColor(n)}>${n}</span>`).join('')}</div>`:''}
 ${resultBox(r,'Wybierz żeton i kliknij pola, na które stawiasz',r?`Wypadło ${r.number} · ${{green:'zero',red:'czerwone',black:'czarne'}[numberColor(r.number)]}`:'')}
 <p class=betStep><b>1</b> Wybierz żeton</p>
 <div class=chipPick>${chipRow(chips,chip,left,false)}<button class="tokenAll" data-a=token data-n=all aria-pressed="${chip==='all'}" ${busy||!left?'disabled':''}>ALL IN</button></div>
 <p class=betStep><b>2</b> Kliknij pola <small>${!busy&&left&&place>left?'Ten żeton jest za duży, wybierz mniejszy':'Każde kliknięcie dokłada żeton'}</small></p>
 <div class=board>
 <small>Podwajasz · ×2</small><div class=pairs>${field('red','Czerwone','red')}${field('black','Czarne','black')}${field('even','Parzyste')}${field('odd','Nieparzyste')}${field('low','1–18')}${field('high','19–36')}</div>
 <small>Tuzin · ×3</small><div class=dozens>${field('d1','1–12')}${field('d2','13–24')}${field('d3','25–36')}</div>
 <small>Jedna liczba · ×36</small><div class=numbers>${field('n0','0','green zero')}${Array.from({length:36},(_,i)=>field('n'+(i+1),i+1,numberColor(i+1))).join('')}</div></div>
 <p class=betStep><b>3</b> Twój kupon <small>${total?'Zostanie Ci '+(busy?'•••':walletE(left)):''}</small></p>
 <div class=slip>${Object.entries(table).map(([key,n])=>`<div><b>${FIELDS[key][0]}</b><span>${walletE(n)}</span><strong>→ ${walletE(n*FIELDS[key][1])}</strong><button data-a=unfield data-k=${key} aria-label="Usuń zakład: ${FIELDS[key][0]}" ${busy?'disabled':''}>✕</button></div>`).join('')||'<p>Kupon jest pusty.</p>'}</div>
 ${toolRow('tableTool',[['undo','↶ Cofnij',!UI.tableLog.length],['double','×2',!total||total*2>money],['clear','Wyczyść',!total]])}
 ${total&&total===money&&!busy?'<p class=risk>Na stole leży wszystko, co masz!</p>':''}
 ${!busy&&!total&&repeat&&repeat<=money?`<button class="btn g play" data-a=tableTool data-k=repeat>↻ Postaw to samo · ${walletE(repeat)}</button>`:`<button class="btn g play" data-a=wager ${busy||!validBet(G.p,total,36)?'disabled':''}>${busy?'Kulka się kręci…':!money?'Brak środków':!total?'Postaw żetony, żeby zagrać':'Zakręć za '+walletE(total)}</button>`}`;
}
function casinoScr(){
 const m=machines[UI.machine],r=UI.roll,busy=UI.spinning,wheel=UI.machine===WHEEL;
 const die=n=>n?String.fromCodePoint(0x267f+n):'·';
 const icons=r?.reels||m?.icons.slice(0,3);
 const tile=(i,icon,name,note='')=>`<button class="theme${i}" data-a=machine data-k=${i} aria-pressed="${UI.machine===i}" ${busy?'disabled':''}><span aria-hidden="true">${icon}</span>${name}${note}</button>`;
 return `<section class="card casino theme${UI.machine}">
 <h3>★ &nbsp; Kasyno &nbsp; ★</h3>
 <div class="games">${tile(WHEEL,'🎡','Ruletka','<small>do ×36</small>')}${machines.map((x,i)=>tile(i,x.icons[0],x.name)).join('')}${tile(DICE,'🎲','Kości')}</div>
 ${wheel?roulettePanel():`<div class="marquee">${m?.name||'Kości'} <i>do ×${m?.triple||5}</i></div>
 ${m?`<div class="reels ${busy?'spinning':''}" style="--lag:${busy?UI.spinAt-Date.now():0}ms" aria-hidden="true">${icons.map((icon,i)=>`<div><div style="--i:${i}">${(busy?[...m.icons.slice(0,6),icon]:[icon]).map(v=>`<span>${v}</span>`).join('')}</div></div>`).join('')}</div>`:
 `<div class="dice" aria-hidden="true"><span>${die(r?.left)}</span><span>${die(r?.right)}</span></div>`}
 ${resultBox(r,'Dodaj żetony i graj',r?m?r.reels.join(' '):`Wypadło ${r.left} i ${r.right}`:'')}
 ${stakePanel(m)}`}
 <p class=mut>Wypłata zawiera Twoją stawkę. Grasz tylko pieniędzmi z gry.</p>
 </section>`;
}
function openCasino(){
 Object.assign(UI,{casino:true,sub:'shop',sy:0,roll:null,spinning:false,bet:0,chip:null,table:{},tableLog:[]});
 UI.machine??=WHEEL;UI.numbers??=[];
}
// Stake buttons: all of them only change what lies on the table before the draw.
function casinoStake(a,d){
 if(UI.sub!=='shop'||!UI.casino||UI.spinning)return;
 const money=Math.floor(G.p.money),left=money-tableTotal(UI.table);
 const put=(key,n)=>{UI.table[key]=(UI.table[key]||0)+n;UI.tableLog.push([key,n]);};
 if(a==='token'){
  if(UI.machine===WHEEL)UI.chip=d.n==='all'?'all':CHIPS.includes(+d.n)?+d.n:UI.chip;
  else if(CHIPS.includes(+d.n)&&UI.bet+ +d.n<=money)UI.bet+=+d.n;
 }else if(a==='stakeTool'){
  const next={clear:0,half:Math.floor(UI.bet/2),double:UI.bet*2,all:money}[d.k];
  if(next<=money)UI.bet=next;
 }else if(a==='field'){
  const chips=chipSet(money),chip=UI.chip==='all'?left:chips.includes(UI.chip)?UI.chip:chips[0];
  if(Object.hasOwn(FIELDS,d.k)&&chip>0&&chip<=left)put(d.k,chip);
 }else if(a==='unfield'){
  delete UI.table[d.k];UI.tableLog=UI.tableLog.filter(([key])=>key!==d.k);
 }else if(d.k==='undo'){
  const step=UI.tableLog.pop();
  if(step&&!(UI.table[step[0]]-=step[1]))delete UI.table[step[0]];
 }else if(d.k==='clear'){UI.table={};UI.tableLog=[];
 }else if(d.k==='double'&&money-left<=left)Object.entries(UI.table).forEach(([key,n])=>put(key,n));
 else if(d.k==='repeat'&&UI.tableLast&&left===money&&tableTotal(UI.tableLast)<=money)Object.entries(UI.tableLast).forEach(([key,n])=>put(key,n));
}
function casinoPlay(){
 if(UI.sub!=='shop'||!UI.casino||G.phase!=='hub'||UI.spinning)return;
 const wheel=UI.machine===WHEEL,before=Math.floor(G.p.money);
 const result=wheel?spinRoulette(G.p,UI.table):UI.machine===DICE?playDice(G.p,UI.bet):spinSlots(G.p,UI.bet,machines[UI.machine]);
 if(!result)return;
 UI.wheelFrom=UI.numbers[0]??0;UI.roll=result;
 if(wheel)UI.tableLast=result.table;
 save();
 const finish=()=>{
  UI.spinning=false;
  if(wheel){UI.numbers=[result.number,...UI.numbers].slice(0,12);UI.table={};UI.tableLog=[];}
  // Going all in never carries over to the next round.
  else if(UI.bet===before||UI.bet>G.p.money)UI.bet=0;
 };
 if(UI.machine===DICE||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return finish();
 UI.spinning=true;UI.spinAt=Date.now();
 // The button is far below the wheel on a phone, so bring the draw into view.
 setTimeout(()=>document.querySelector('.roulette,.reels')?.scrollIntoView(),30);
 setTimeout(()=>{
  if(UI.roll!==result)return;
  finish();
  if(UI.sub==='shop'&&UI.tab==='game'){UI.sy=window.scrollY;render();}
 },wheel?4600:1150);
}
const serviceNames=ids=>ids.map(id=>SERVICES.find(x=>x.id===id).name).join(', ');
// What the renewals did when this season opened.
function renewalText(){
 const r=G.renewed;if(r?.y!==G.year)return '';
 return [r.paid.length?'Odnowiono: '+serviceNames(r.paid)+' za '+walletE(r.paid.reduce((n,id)=>n+SERVICES.find(x=>x.id===id).price,0)):'',r.short.length?'Zabrakło pieniędzy na: '+serviceNames(r.short):''].filter(Boolean).join('. ');
}
function serviceShop(){
 const active=activeServices(G);
 return `<div class="marketHero premiumHero"><small>PREMIUM · ${sy(G.year)}</small>
 <h2>Pakiet na sezon <span>${active.length}/${SERVICE_LIMIT}</span></h2>
 <p>Wybierz po jednej usłudze z każdej grupy. Włącz „Odnawiaj co sezon”, a gra sama zapłaci na początku każdego sezonu, jeśli masz pieniądze. Limit rozwoju to 50 pkt.</p>${renewalText()?`<p class=renewed role=status>${esc(renewalText())}</p>`:''}</div>
 ${SERVICES.map((x,i)=>{
  const paid=activeService(G,x.id),block=serviceBlock(G,x),short=G.p.money<x.price;
  const desc=G.p.pos==='GK'&&x.id==='tech'?'+1 do chwytu, maks. 85':x.desc;
  const label=block||(short?'Brak środków':G.services?.[x.id]===G.year-1?'Odnów':'Kup');
  return `${SERVICES[i-1]?.group!==x.group?`<h3 class=marketGroup>${x.group}</h3>`:''}
  <article class="marketItem ${paid?'owned':''}"><span>${x.icon}</span><div><b>${x.name}</b>
  <p>${desc}</p><footer><strong>${walletE(x.price)} <small>/ sezon</small></strong>
  ${paid?'<b>✓ Aktywne</b>':`<button class=btn data-a=subscribe data-k=${x.id} ${block||short?'disabled':''}>${label}</button>`}</footer>
  <button class=autoPay role=switch aria-checked=${!!G.autoServices?.includes(x.id)} data-a=autoservice data-k=${x.id} aria-label="Odnawiaj co sezon: ${x.name}"><i aria-hidden=true></i><span>Odnawiaj co sezon${x.id==='clinic'&&G.p.age<33?'<small>Pierwszy zakup, gdy skończysz 33 lata</small>':''}</span></button></div></article>`;
 }).join('')}`;
}
function permanentShop(){
 const owned=SHOP.filter(([id])=>G.items[id]);
 const bonus=Math.round(100*owned.reduce((n,x)=>n+x[4],0));
 return `<div class=marketHero><small>KOLEKCJA · ${owned.length} / ${SHOP.length}</small>
 <h2>Wpływy z reklam <span>+${bonus}%</span></h2><p>Zakupy zostają do końca kariery. Premie z przedmiotów sumują się.</p></div>
 <div class=marketGrid>${SHOP.map(([id,icon,name,price,boost])=>{
 const bought=G.items[id],short=G.p.money<price;
 return `<article class="marketTile ${bought?'owned':''}"><div><span>${icon}</span><small>+${Math.round(boost*100)}%</small></div>
 <b>${name}</b><strong>${walletE(price)}</strong>
 ${bought?'<div class=marketPaid>✓ Kupione</div>':`<button class=btn data-a=buy data-k=${id} ${short?'disabled':''}>${short?'Brak środków':'Kup'}</button>`}</article>`;
 }).join('')}</div>`;
}
const shopTab=()=>UI.ownOpen?2:UI.servicesOpen?1:0;
// ===== WŁASNY KLUB =====
const OWN_KITS=[['#c81e34','#ffffff'],['#1a56b0','#ffffff'],['#12814b','#ffffff'],['#17171c','#e8b93f'],['#ffffff','#c81e34'],['#5a2d91','#ffffff'],['#f07b1a','#1b1b20'],['#ff4fa0','#17171c']];
const ownLine=h=>`${LGBY[h.lg].n} · ${h.pos}. miejsce${h.up>0?' · <b class=pl>awans ⬆</b>':h.up<0?' · <b class=mi>spadek ⬇</b>':''}`;
function ownScr(){
 const o=G.own,money=G.p.money;
 if(!o)return `<div class="marketHero ownHero"><small>TWÓJ KLUB</small><h2>Zostań prezesem</h2><p>Kup mały klub i wprowadź go do Ekstraklasy. Sprowadzasz piłkarzy i budujesz stadion, a od ${OWN_AGE}. roku życia możesz sam w nim zagrać. Klub kupujesz raz na karierę, a potem co sezon płacisz za jego utrzymanie.</p></div>
 <h3 class=marketGroup>Na sprzedaż w tym sezonie</h3>${ownMarket(G).map(({cid,price},i)=>{const c=G.clubs[cid];
  return `<article class=marketItem><span><img src="${crestImage(c.name)}" alt=""></span><div><b>${esc(c.name)}</b><p>${LGBY[c.lg].n}${rootsClub(G)?.id===cid?' · ❤️ Twój pierwszy klub':townPride(G)?.id===cid?' · 🏠 Klub z Twojego miasta':''}<br>Utrzymanie: ${walletE(OWN_COST[c.lg]*1e6)} za sezon</p><footer><strong>${walletE(price)}</strong><button class=btn data-a=ownbuy data-i=${cid} ${money<price?'disabled':''}>${money<price?'Brak środków':'Kup'}</button></footer></div></article>`;}).join('')}
 <p class=mut>Co sezon na sprzedaż trafiają inne kluby.${G.wcode?' W pokoju klub zachowuje nazwę, żeby wszyscy widzieli to samo.':''}</p>`;
 const c=ownClub(G),plus=ownPlus(G),signed=ownSigned(G),next=GROUNDS[o.ground+1],men=o.men.filter(m=>manPlus(m,G.year)),full=plus>=OWN_MAX;
 return `<div class="marketHero ownHero"><small>PREZES · OD ${sy(o.since)}</small><div class=ownTop><img src="${crestImage(c.name)}" alt=""><div><h2>${esc(c.name)}</h2><p>${LGBY[c.lg].n}${G.cid===c.id?' · grasz tu':''}</p></div></div>
 <p>Wzmocnienia: <b>+${plus} do siły drużyny</b> (limit +${OWN_MAX})</p>${meter(plus/OWN_MAX*100,100)}</div>
 ${ownMoney()}
 <h3 class=marketGroup>Transfery · ${signed}/${OWN_SIGN} w tym sezonie</h3>
 ${ownPlayers(G).map(x=>{const v=SIGNINGS[x.kind][2],block=x.done?'':signed>=OWN_SIGN?'Limit':full?'Pełny skład':money<x.price?'Brak środków':'';
  return `<article class="marketItem ${x.done?'owned':''}"><span>${{talent:'🌱',solid:'🧱',star:'🌟'}[x.kind]}</span><div><b>${esc(x.n)}</b><p>${x.label} · ${POS[x.p].n}, ${x.a} l.<br>${{talent:'Siła +1, za rok +2, potem +3',solid:'Siła +'+v[0]+' na '+v.length+' sezonów',star:'Siła +'+v[0]+', ale tylko na '+v.length+' sezony'}[x.kind]}</p><footer><strong>${walletE(x.price)}</strong>${x.done?'<b>✓ Podpisał kontrakt</b>':`<button class=btn data-a=ownman data-k=${x.kind} ${block?'disabled':''}>${block||'Kup'}</button>`}</footer></div></article>`;}).join('')}
 <h3 class=marketGroup>Stadion</h3><article class=marketItem><span>🏟️</span><div><b>${GROUNDS[o.ground][0]}</b><p>Im większy stadion i wyższa liga, tym więcej z biletów i od sponsorów.${next?` Po rozbudowie: +${walletE(Math.round((OWN_INCOME[c.lg]||0)*1e6*OWN_CROWD))} przychodu i +${walletE(Math.round((OWN_COST[c.lg]||0)*1e6*OWN_CARE))} kosztów za sezon.`:''}</p>${next?`<footer><strong>${next[0]}<br>${walletE(next[1])}</strong><button class=btn data-a=ownground ${o.built===G.year||money<next[1]?'disabled':''}>${o.built===G.year?'Budowa trwa':money<next[1]?'Brak środków':'Zbuduj'}</button></footer>`:'<footer><b>✓ Największy stadion</b></footer>'}</div></article>
 ${men.length?`<div class=card><h3>Twoje transfery</h3>${men.map(m=>`<p><b>${esc(m.n)}</b> · ${POS[m.p].n}, ${m.a+G.year-m.y} l. · siła +${manPlus(m,G.year)}</p>`).join('')}</div>`:''}
 ${ownHistory()}${G.cid!==c.id&&G.p.age+1<OWN_AGE?`<p class=mut>Od ${OWN_AGE}. roku życia dostaniesz ofertę gry w swoim klubie w każdym oknie transferowym.</p>`:G.cid!==c.id?'<p class=mut>Oferta gry w swoim klubie czeka w oknie transferowym po sezonie.</p>':''}`;
}
const signedE=v=>`<b class="${v<0?'mi':'pl'}">${v<0?'−':'+'}${walletE(Math.abs(v))}</b>`;
function ownMoney(){
 const b=ownBudget(G);
 return `<div class="card ownMoney"><h3>Budżet na sezon</h3><p>Bilety i sponsorzy ${signedE(b.income)}</p><p>Utrzymanie klubu ${signedE(-b.run)}</p>${b.ground?`<p>Utrzymanie stadionu ${signedE(-b.ground)}</p>`:''}${b.wages?`<p>Pensje Twoich transferów ${signedE(-b.wages)}</p>`:''}<p class=ownNet>${b.net<0?'Dopłacasz z kieszeni':'Klub zarabia dla Ciebie'} ${signedE(b.net)}</p>
 ${b.net<0?`<p class=mut>${G.p.money+b.net<0?'⚠️ Masz za mało na koncie. ':''}Jeśli po sezonie zabraknie Ci pieniędzy, najlepszy z Twoich transferów odejdzie.</p>`:''}</div>`;
}
const ownHistory=()=>G.own.hist.length?`<div class=card><h3>Historia klubu</h3>${G.own.hist.slice().reverse().map(h=>`<p>${sy(h.y)} · ${ownLine(h)}</p>`).join('')}</div>`:'';
function ownSeason(o){
 if(!o)return '';
 return `<div class="card ownCard"><h3>🏛️ Twój klub · ${esc(o.club)}</h3><p>${ownLine(o)}</p>${o.champion?'<p class=pl><b>Twój klub jest mistrzem Polski!</b></p>':''}${o.cl?'<p class=pl><b>Twój klub wygrywa Ligę Mistrzów!</b></p>':''}${o.first?'<p>Prezes na boisku! Ten sezon trafia do gabloty.</p>':''}${o.up>0?`<p>Witamy w lidze: ${LGBY[o.now].n}!</p>`:''}${o.net==null?`<p class=mut>Zysk klubu: +${walletE(o.income)}</p>`:`<p>Przychody ${walletE(o.income)} · koszty ${walletE(o.cost)}</p><p>${o.net<0?'Dopłacasz z kieszeni':'Zysk dla Ciebie'}: ${signedE(o.net)}</p>`}${o.broke?`<p class=mi>Zabrakło pieniędzy na utrzymanie klubu. ${o.broke.man?esc(o.broke.man)+' odchodzi z drużyny.':o.broke.ground?'Część stadionu poszła na sprzedaż. Zostaje: '+o.broke.ground+'.':'Resztę dołożyli kibice ze zbiórki.'}</p>`:''}</div>`;
}
function ownStory(){
 const o=G.own;if(!o?.hist.length)return '';const c=ownClub(G),ups=o.hist.filter(h=>h.up>0).length,titles=o.hist.filter(h=>h.lg==='ekl'&&h.pos===1).length;
 return `<div class="card ownCard"><h3>🏛️ Prezes klubu ${esc(c.name)}</h3><p>${LGBY[o.lg].n} → <b>${LGBY[c.lg].n}</b></p><p>Awanse: <b>${ups}</b> · Mistrzostwa Polski: <b>${titles}</b> · ${GROUNDS[o.ground][0]}</p></div>`;
}
function openOwn(cid){
 const deal=ownMarket(G).find(x=>x.cid===cid);if(!deal||G.phase!=='hub'||G.p.money<deal.price||document.querySelector('.ownWindow'))return;
 const c=G.clubs[cid],free=ownRename(G,cid),kits=[clubColors(c.name),...OWN_KITS];let kit=0;
 const el=bodyWindow('accountWindow ownWindow',`<div class="bx accountBox" role=dialog aria-modal=true aria-label="Kupno klubu"><h2>Kupujesz klub</h2><p>${esc(c.name)} · ${LGBY[c.lg].n} · <b>${walletE(deal.price)}</b></p>
 ${free?`<label>Nowa nazwa klubu<input data-own=name maxlength=24 autocomplete=off placeholder="Zostaw puste, żeby nie zmieniać"></label>`:`<p class=mut>${G.wcode?'W pokoju klub zachowuje nazwę, żeby wszyscy widzieli to samo.':'Ten klub jest częścią Twojej historii, więc zachowuje nazwę.'}</p>`}
 <p><b>Barwy</b></p><div class=ownKits>${kits.map(([a,b],i)=>`<button type=button data-kit=${i} aria-label="Barwy ${i+1}" aria-pressed=${!i} style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></button>`).join('')}</div>
 <p class="mi ownError" role=status aria-live=polite></p><button class="btn g" data-own=buy>Kup klub</button><button class="btn s" data-set=close>Jeszcze nie</button></div>`);
 el.addEventListener('click',e=>{
  const k=e.target.closest('[data-kit]');if(k){kit=+k.dataset.kit;el.querySelectorAll('[data-kit]').forEach(b=>b.setAttribute('aria-pressed',b===k));return;}
  if(!e.target.closest('[data-own=buy]'))return;
  const name=(el.querySelector('[data-own=name]')?.value||'').trim().replace(/\s+/g,' '),keep=!free||!name,error=keep?'':ownNameError(G,cid,name);
  if(error){el.querySelector('.ownError').textContent=error;return;}
  if(!buyClub(G,cid,keep?c.name:name,kits[kit])){el.querySelector('.ownError').textContent='Ten klub nie jest już na sprzedaż.';return;}
  PHOTOS.clear();SMALL.clear();save();mpPublish();mpEmit('kupuje klub '+ownClub(G).name+' 🏛️');el.querySelector('[data-set=close]').click();
  celebrate('Masz własny klub!',`<b>${esc(ownClub(G).name)}</b> · ${LGBY[ownClub(G).lg].n}<br>Teraz sprowadź pierwszych piłkarzy.`,'🏛️',true);UI.sy=0;render();window.scrollTo(0,0);
 });
}
function shopScr(){
 const money=G.p.money;
 const header=`<div class=shopBar>
 <button class="btn sm s" data-a=back>‹ Kariera</button>
 <strong aria-live=polite>${UI.spinning?'••• €':walletE(money)}</strong>
 <button class="btn sm s" data-a=casino ${UI.spinning?'disabled':''}>${UI.casino?'Sklep':'Kasyno'}</button>
 </div>`;
 if(UI.casino)return header+(G.wager&&!G.wager.hair||moneyInvites().length?wagerPanel()+casinoScr():casinoScr()+wagerPanel());
 return header+`<div class=market><h2>Sklep</h2><div class=seg>
 ${['Na stałe','★ Premium','🏛️ Klub'].map((name,i)=>`<button data-a=services data-i=${i} aria-pressed="${i===shopTab()}" class="${i===shopTab()?'on':''}">${name}${i===1?' · '+activeServices(G).length+'/'+SERVICE_LIMIT:''}</button>`).join('')}</div>
 ${UI.ownOpen?ownScr():UI.servicesOpen?serviceShop():permanentShop()}
 <button class="btn s" data-a=back>Wróć do kariery</button></div>`;
}
function cmpCard(){if(!G)return '';const P=G.p,me={pos:P.pos,name:P.name,club:clubOf().name,age:P.age,ovr:P.ovr,val:valOf(P),m:P.cs.m,clean:P.cs.cs,saves:P.cs.saves||0,g:P.cs.g,a:P.cs.a,superBalls:P.superBalls||0,decadeXI:P.decadeXI||0,adj:P.adj||0,balls:P.balls,titles:P.titles,caps:P.caps,peak:P.peak,pv:Math.max(P.pv||0,valOf(P)),ret:G.phase==='retired'};
 const src=(G.wcode?MP.wl:MP.list).filter(x=>x.uid!==MP.uid&&playingCareer(x)).sort((a,b)=>careerScore(b)-careerScore(a));
 const o=(UI.cmpWorld===G.wcode&&src.find(x=>x.uid===UI.cmpUid))||src[0];
 if(!o)return `<div class=card><h3>⚖️ Porównanie karier</h3><p class=mut>Nikt inny jeszcze nie gra. Wpiszcie ten sam kod świata przy nowej karierze.</p></div>`;
 const label=x=>esc(x.name)+(x.club?' · '+esc(x.club):'');
 const picker=src.length<2?'':src.length<=4?
   `<div class=seg role=group aria-label="Wybierz gracza do porównania" style="flex-wrap:wrap">${src.map(x=>`<button data-a=cmpPlayer data-uid="${esc(x.uid)}" class="${x===o?'on':''}" aria-pressed="${x===o}" style="flex:1 1 40%;min-width:0;overflow-wrap:anywhere">${esc(x.name)}<br><small>${esc(x.club)}</small></button>`).join('')}</div>`:
   `<label>Porównaj z<select data-a=cmpPlayer>${src.map(x=>`<option value="${esc(x.uid)}" ${x===o?'selected':''}>${label(x)}</option>`).join('')}</select></label>`;
 const sm=careerScore(me),so=careerScore(o),rows=[['Klub',me.club,o.club],['Wiek',me.age,o.age],['Ocena',me.ovr,o.ovr],['Wartość',fmtV(me.val),fmtV(o.val||0)],['Mecze',me.m,o.m],['Gole',me.g,o.g],['Asysty',me.a,o.a||0],...(me.pos==='GK'||o.pos==='GK'?[['Obrony',me.saves||0,o.saves||0]]:[]),...([me,o].some(x=>x.pos==='GK'||x.pos==='DEF')?[['Czyste konta',me.clean||0,o.clean||0]]:[]),['Puchary i tytuły',me.titles,o.titles],['Złote Piłki',me.balls,o.balls],['Super Złote Piłki',me.superBalls||0,o.superBalls||0],['Jedenastki dekady',me.decadeXI||0,o.decadeXI||0],['Kadra',me.caps,o.caps],['Max ocena',me.peak,o.peak],['Max wartość',fmtV(me.pv),fmtV(o.pv||0)],['⭐ Punkty kariery',sm,so]];
 const done=me.ret&&o.ret,lead=sm===so?'Remis':sm>so?me.name:o.name;
 return `<div class=card><h3>⚖️ Porównanie karier</h3>${picker}<table><tr><th></th><th>${esc(me.name)}</th><th>${esc(o.name)}</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table><p style="margin-top:8px"><b>${done?'🏆 Wygrywa karierę: ':'Prowadzi: '}${esc(lead)}</b></p><p class=mut>Punkty: Złota Piłka ×${BALLON_POINTS}, Super Złota Piłka ×200, jedenastka dekady ×${DECADE_XI_POINTS}, tytuły i puchary ×12, kadra ×0,8, szczyt formy i wartość rynkowa. Do tego gole i asysty, a u obrońcy i bramkarza też czyste konta — przeliczniki zależą od pozycji. ${done?'Obie kariery zakończone.':'Kariera trwa do 45. roku życia.'}</p></div>`;}
function skills(d){return `<div class=card>${skillsFor(G.p.pos).map(([k,n])=>bar(n,G.p.sk[k],d&&d[k])).join('')}</div>`;}
// The numbers that matter in a position, the most important one first.
function ownNumbers(pos,x){
 const goals=[x.g||0,'gole','G'],assists=[x.a||0,'asysty','A'],clean=[x.clean??x.cs??0,'czyste konta','CK'];
 return {ATT:[goals,assists],MID:[assists,goals],DEF:[clean,goals,assists],GK:[clean,[x.saves||0,'obrony','Obr.']]}[pos]||[goals,assists];
}
// The end of a career: everybody sees assists, defenders and goalkeepers clean sheets too.
const END_NUMBERS={ATT:['gole','asysty'],MID:['gole','asysty'],DEF:['gole','asysty','czyste konta'],GK:['czyste konta','asysty','obrony']};
function endNumbers(pos,x){
 const all={gole:x.g||0,asysty:x.a||0,'czyste konta':x.clean??x.cs??0,obrony:x.saves||0};
 return END_NUMBERS[pos].map(label=>[all[label],label]);
}
const capital=t=>t[0].toUpperCase()+t.slice(1);
function matchNumbers(st){
 return ownNumbers(G.p.pos,st).map(([v,label])=>`<div><b>${v||0}</b><small>${label}</small></div>`).join('');
}
function stats(){const c=G.p.cs;return `<div class=card><h3>Kariera</h3><div class=grid><div><b>${G.hist.length}</b><small>sezonów</small></div><div><b>${c.m}</b><small>mecze</small></div>${matchNumbers(c)}</div><div class=grid style="margin-top:8px"><div><b>${G.p.balls}</b><small>Złote Piłki</small></div><div><b>${G.p.titles}</b><small>trofea</small></div><div><b>${G.p.caps}</b><small>mecze w kadrze</small></div><div><b>${G.p.peak}</b><small>max ocena</small></div></div></div>`;}
function celebrate(t,sub,icon,gold,extra){UI.celeb.push(Object.assign({t,sub,icon,gold},extra||{}));}
function overlay(){
 // The gala has the whole screen. Other celebrations wait, otherwise they would play unseen behind it.
 if(RV.on)return '';
 if(!UI.celeb.length)return UI.screen==='game'&&G?.origin?.bids?talentWindow():secretTime()?secretWindow():danceTime()?danceWindow():UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&numberClash()?clashWindow():UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&G&&crisisOpen(G)&&!offWait()?crisisWindow():UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&G&&probeOpen(G)&&!offWait()?probeWindow():UI.screen==='game'&&G?.hairPick&&!G.hairPick.s&&G.phase!=='playing'?hairPickWindow():homeTime()?homeWindow():typeof giftTime!=='undefined'&&giftTime()?giftWindow():typeof heirTime!=='undefined'&&heirTime()?heirWindow():capsuleTime()?capsuleWindow():choiceTime()?choiceWindow():'';return celebWindow(UI.celeb[0]);
}
// One window of the queue. The season show puts the same ones on its pages.
function celebWindow(c){
 if(c.reel)return reelWindow(c);if(c.reveal)return cardWindow(c);if(c.pack)return packWindow(c);if(c.night)return nightWindow(c);if(c.race)return raceWindow(c);if(c.scandal)return scandalWindow(c);if(c.buzz)return buzzWindow(c);if(c.buzzEnd)return buzzEndWindow(c);if(c.curse)return curseWindow(c);if(c.sig)return sigWindow(c);if(c.stay)return stayWindow(c);if(c.nyePaid)return `<div class=ov><div class=bx>${nyePaidWindow(c.nyePaid)}<button class=btn data-a=cel>Super!</button></div></div>`;if(c.secret)return secretDoneWindow(c);if(c.move)return moveWindow(c);if(c.press)return pressWindow(c);if(c.pressEnd)return pressEndWindow(c);if(c.origin)return originWindow(c);if(c.interview)return interviewWindow(c);if(c.scene)return sceneWindow(c);if(c.nick)return nickWindow(c);if(c.fall)return fallWindow(c);const still=c._s?' still':'';c._s=1;c._id??=Math.random().toString(36).slice(2);let cf='';for(let i=0;i<26;i++)cf+=`<span class=cf style="left:${Math.random()*100}%;animation-delay:${(Math.random()*3).toFixed(2)}s">${pick(['🎉','✨','⚽','🏆','⭐'])}</span>`;
 return `<div class="ov${still}">${cf}<div class=bx><div class=big>${c.icon}</div><h2>${c.t}</h2><p>${c.sub||''}</p><button class=btn data-a=cel>Super!</button></div></div>`;}
// ===== EKRANY =====
function home(){
 const slots=[1,2,3].map(n=>({n,g:loadN(n)})),used=slots.filter(x=>x.g?.p),free=slots.find(x=>!x.g?.p);
 // Older saves have no timestamp. Keep their slot order, with playable careers first.
 const live=used.filter(x=>x.g.phase!=='retired'||x.g.manager).sort((a,b)=>(b.g.savedAt||0)-(a.g.savedAt||0))[0];
 const club=g=>esc(g.manager?g.manager.league.clubs[g.manager.league.cid].name:g.clubs?.[g.cid]?.name);
 const saves=slots.map(({n,g})=>`<div class=saveLine><span>${n}</span>${g?.p?
  `<button data-a=cont data-n=${n}><b>${esc(g.p.name)}</b><small>${club(g)} · ${g.manager?'Menadżer · '+sy(g.manager.league.year):g.phase==='retired'?'Koniec kariery':esc(sy(g.year))}</small></button>
  ${UI.dl===n?`<div class=saveCheck>Usunąć zapis ${n}?<button data-a=del data-n=0>Anuluj</button><button data-a=del2 data-n=${n}>Tak, usuń</button></div>`:`<button data-a=del data-n=${n} aria-label="Usuń zapis ${n}">Usuń</button>`}`:
  `<button data-a=new data-n=${n}>+ Nowa kariera</button>`}</div>`).join('');
 const room=roomCard(),invite=UI.join||UI.room;
 return `<div class=musicRow>Menu główne${musicButton()}</div><div class=kickoff>
 ${invite?room:''}
 <section class="seasonLead ${live?'resume':''}"><header class=hero>
 <h1>Kariera<br><em>Piłkarza</em></h1>
 ${live?'':'<p>Od Klasy B do Złotej Piłki</p>'}
 <svg viewBox="0 0 220 170" aria-hidden="true">
 <defs><radialGradient id=matchBall cx=".33" cy=".22" r=".8"><stop stop-color="#fff"/><stop offset=".58" stop-color="#ebfff7"/><stop offset=".9" stop-color="#82bbb0"/><stop offset="1" stop-color="#498d85"/></radialGradient></defs>
 <g fill="none" stroke="#dcfff1" stroke-width="2" opacity=".38" transform="rotate(25 120 76)">
 <path d="M37 -38V200M208 -38V200M37 69H208M75 199V158H170V199"/><circle cx="122" cy="69" r="32"/></g>
 <path fill="#c6ff70" d="M64 117 123 61 112 89zM78 132l66-43-3 15zM64 88l38-43-8 19z"/>
 <g transform="translate(143 82) rotate(-17) scale(.86)" stroke="#0a2226" stroke-width="3" fill="#0a2226">
 <circle r="65" fill="url(#matchBall)"/><path d="M0-22 21-7 13 18H-13L-21-7Z M-18-62 0-48 18-62Q0-68-18-62 M-65 0-48-15-52-38Q-66-22-65 0 M65 0 48-15 52-38Q66-22 65 0 M-51 40-30 41-24 60Q-42 54-51 40 M51 40 30 41 24 60Q42 54 51 40"/>
 <path fill="none" d="M0-22V-48M21-7 48-15M-21-7-48-15M13 18 30 41M-13 18-30 41"/></g></svg></header>
 ${live?.g.manager?ManagerView.lead(live.g):live?`<div class=leadPlayer><div><h2>${esc(live.g.p.name)}</h2><b>${club(live.g)}</b><small>${esc(live.g.p.age)} ${live.g.p.age>20&&[2,3,4].includes(live.g.p.age%10)?'lata':'lat'} · sezon ${esc(sy(live.g.year))}</small></div><div class=leadRating><b>${esc(live.g.p.ovr)}</b>Ocena</div></div>`:''}
 ${live?`<button class=btn data-a=cont data-n=${live.n}>${live.g.manager?.online?'Kontynuuj ze znajomymi':live.g.manager?'Kontynuuj jako menadżer':'Kontynuuj karierę'}</button>`:free?`<button class=btn data-a=new data-n=${free.n}>Nowa kariera</button>`:'<p>Wszystkie kariery zakończone. Zwolnij zapis, żeby zacząć nową.</p>'}
 <div class=saveTools>${live&&free?`<button data-a=new data-n=${free.n}>+ Nowa kariera</button>`:''}
 <details class=saveList><summary>Twoje zapisy <span>${used.length} / 3</span></summary>${saves}</details></div></section>
 ${invite?'':room}
 ${typeof nyeBanner==='function'?nyeBanner():''}
 <div class=homeLinks>${playerAccount?.card()||''}${playerFriends?.card()||''}${playerFriends?.box()||''}</div>
 ${weekPrizeCard()}${santaCard()}${homeMuseum()}
 <div class=homeTasks>${dailyCard()}${albumRow()}</div>
 <section class="card homeTable"><h3>Ranking karier</h3>${rankTabs()}${homeRank()}</section>
 ${installCard()}</div>`;
}
function townHint(t){if(isTrzcianka(t))return UI.cr?.code?'Jeśli wylosujecie Trzciankę, zaczniecie w RKS Autyści.':'Trzcianka · RKS Autyści · Klasa B (start poza akademią)';if(UI.cr?.code)return 'Każdy proponuje miejscowość. Wylosujecie jeden klub dla wszystkich. Pozycje mogą się powtarzać.';t=(t||'').trim();if(!t)return 'Wpisz miejscowość — gra dobierze Ci klub z niej (Klasa B) oraz kluby z okolicy: B, A, okręgówkę i wyżej.';const all=[];Object.entries(REGIONS).forEach(([k,r])=>r.towns.forEach(x=>all.push([x,k])));const ex=all.find(([x])=>x.toLowerCase()===t.toLowerCase());
 if(ex){const r=REGIONS[ex[1]],i=r.towns.indexOf(ex[0]),near=[];for(let d=1;d<=5;d++)near.push(r.towns[(i+d)%r.towns.length]);return '✅ '+ex[0]+' — '+r.n+'. Rywale z okolicy: '+near.join(', ')+'. Klub dostaniesz losowo.';}
 const sg=all.filter(([x])=>x.toLowerCase().startsWith(t.toLowerCase())).slice(0,5).map(([x])=>x);return sg.length?'Podpowiedzi: '+sg.join(', '):'Tej miejscowości nie mam na liście — wpiszę ją jako Twoje miasto, a okolicę dobiorę z wybranego regionu.';}
const POS_LINE={ATT:3,MID:3,DEF:4,GK:1};
function positionPicker(selected){
 return `<div class=posPick role=group aria-label="Pozycja">${Object.keys(POS).map(k=>{
  const skills=POS[k].key.map(id=>skillsFor(k).find(([key])=>key===id)[1]).join(', ');
  const line=Array.from({length:POS_LINE[k]},(_,i)=>`<i${i===Math.floor(POS_LINE[k]/2)?' class=me':''}></i>`).join('');
  return `<button data-a=pos data-k=${k} aria-pressed="${k===selected}"><span class=posLine aria-hidden=true>${line}</span><span class=posText><b>${POS[k].n}</b><small>${skills}</small></span></button>`;
 }).join('')}</div>`;
}
function create(){const c=UI.cr,cu=custGet();return `<h2>Stwórz piłkarza</h2><div class=card><p class=mut>Imię i nazwisko</p><input id=nm value="${esc(c.name)}" maxlength=24 placeholder="np. Jan Kowalski"></div>
 <div class=card><p class=mut>Pozycja</p>${positionPicker(c.pos)}</div>
 ${numberPicker()}
 <div class=card><p class=mut>📍 Wpisz miasto lub wieś</p><input id=tw list=twl value="${esc(c.town||'')}" maxlength=30 placeholder="np. Trzcianka"><datalist id=twl>${[...new Set(Object.values(REGIONS).flatMap(r=>r.towns))].sort().map(t=>`<option value="${esc(t)}">`).join('')}</datalist><p class=mut id=twh style="margin-top:6px">${townHint(c.town||'')}</p></div>
 ${originChoice(c)}
 <div class=card id=academy ${c.code||c.story?"hidden":""}><p class=mut>🎓 Start w akademii — zacznij jako junior w drużynie U17 dużego klubu (liga CLJ U17). Od 17 lat możesz przejść do pierwszej drużyny.</p><select data-a=acad><option value=''>— nie, zaczynam w lokalnym klubie —</option>${ACAD.map(n=>`<option ${c.acad===n?'selected':''}>${n} U17</option>`).join('')}</select></div>
 <div class=card><p class=mut>Region — stąd pochodzą nazwy lokalnych klubów z niższych lig</p><select data-a=reg>${Object.entries(REGIONS).map(([k,r])=>`<option value=${k} ${k===c.region?'selected':''}>${r.n}</option>`).join('')}</select></div>
 <div class=card><p class=mut>🌍 Wpiszcie ten sam kod pokoju, żeby wylosować wspólny klub. Zostaw puste, żeby grać solo.</p><input id=wc value="${esc(c.code)}" maxlength=20 placeholder="kod świata, np. kasia-jakub"></div>
 <div class=card><p>Punkty startowe: <b>${c.left}</b></p>${skillsFor(c.pos).map(([k,n])=>{const sk=baseSkills(c.pos,c.ex);return `<div class=al><span>${n}</span><button data-a=cm data-k=${k}>−</button><div class=v>${sk[k]}</div><button data-a=cp data-k=${k}>+</button></div>`;}).join('')}<p class=mut>Start: 16 lat. Ocena początkowa ${ovrOf(baseSkills(c.pos,c.ex),c.pos)}.</p></div>
 <button class=btn data-a=start>${c.code?"Przejdź do poczekalni":"Rozpocznij karierę"}</button><button class="btn s" data-a=home>Wróć</button>`;}
function scoutCard(){
 const trigger=scoutTrigger(G);
 if(!trigger||G.scoutChoice!=null)return '';
 const no=Object.keys(G.scoutCalls||{}).length+1;
 return `<section class=agentCall>
 <header class=marketHero><small>PRZED SEZONEM · ${sy(G.year)} · TELEFON ${no}/2</small>
 <h2>📞 Telefon od agenta</h2>
 <p>${trigger==='rating'?'Masz już '+G.p.ovr+' OVR. Trzy kluby pytają o Ciebie.':'Jesteś w szczycie kariery. Mam dla Ciebie trzy propozycje.'}</p></header>
 <h3>Wybierz jeden klub</h3>
 <p class=mut>Spełnij jego warunek w tym sezonie, a w oknie transferowym dostaniesz ofertę. Premię otrzymasz po podpisaniu kontraktu.</p>
 ${scoutOptions(G).map(o=>{
 const c=G.clubs[o.cid],league=LGBY[c.lg],goal=SCOUT_GOALS[o.goal];
 return `<button class=agentOption data-a=scout data-cid="${c.id}">
 <b>${flag(league.c)} ${esc(c.name)}</b><small>${esc(league.n)} · Siła ${Math.round(c.s0)} · ${roleOf(G.p,c)}</small>
 <span>${goal.text} · ${goal.target}</span>
 <strong>+${o.percent}% rocznej pensji za podpis →</strong></button>`;
 }).join('')}</section>`;
}
function scoutReport(s,matches){
 if(!s)return '';
 const goal=SCOUT_GOALS[s.goal],value=matches?scoutProgress(s,matches):s.value;
 const text=matches?'Premia za podpis: '+s.percent+'% rocznej pensji.':s.won?'Oferta z premią czeka w oknie transferowym.':'Nie udało się zdobyć premii za podpis.';
 return `<div class="card scouting"><b>📞 ${esc(G.clubs[s.cid].name)}</b>
 <p>${goal.text} · <strong>${value} / ${goal.target}</strong> ${value>=goal.target?'✅':''}</p>
 ${text?`<small>${text}</small>`:''}</div>`;
}
function scoutShelf(){
 if(!G.scoutDeals?.length)return '';
 return `<div class=card><h3>✍️ Kontrakty od agenta</h3>${G.scoutDeals.map(d=>`<p>${sy(d.y)} · ${esc(d.club)} · <b class=pl>+${walletE(d.bonus)}</b></p>`).join('')}</div>`;
}
function profileExtras(){
 const p=G.p,t=p.talent;
 const talent=t?.steps?talentName(p)+' · '+t.steps+'/3':('Odkrycie po 15 występach · '+Math.min(15,p.cs.m)+'/15');
 return `<details class=seasonPlan><summary>📣 ${fame(p)} · 🧬 ${talent}</summary>
 <p>Za każde 15 występów zyskujesz +1 do wylosowanej umiejętności, maksymalnie trzy razy.</p>
 <p>Fani zwiększają wpływy z reklam o ${Math.min(50,(p.fans||0)/20000).toFixed(1)}% podstawy.</p></details>
 ${G.lastBetrayal?.year===G.year?`<p class=mi>📢 Kibice ${esc(G.lastBetrayal.club)} nie wybaczyli transferu do rywala. Utraceni fani: ${G.lastBetrayal.loss}.</p>`:''}`;
}
// Earned traits, plus the career style once it unlocks.
function assistantLabel(){return 'Asystent · na stałe w tym klubie +0,3 do oceny '+assistantRules[G.p.pos];}
function traitBadges(p){
 const names=(p.traits||[]).map(t=>TRAITS[t][0]),style=playStyle(p);
 if(style)names.push('⚡ '+style[0]);
 if(p.secondSkill)names.push('✦ '+stylesFor(p.pos)[p.secondSkill][0]+' · +0,1 za '+stylesFor(p.pos)[p.secondSkill][1]);
 if(G.captainClub===G.cid)names.push('© Kapitan · +0,1 dla drużyny');
 if(G.assistantClub===G.cid)names.push(assistantLabel());
 if(G.deal)names.push('Kontrakt życia · 25 meczów i średnia 7,30 → +'+fmtE(G.deal.bonus));
 return names.length?`<p>${names.map(n=>`<span class=bd>${n}</span>`).join('')}</p>`:'';
}
// ===== UPGRADE, REKORD KLUBU I DROGA PRIME =====
function recordLine(ms){
 if(!inPeak(G.p))return '';
 const r=clubRecord(G),now=ms.reduce((n,m)=>n+(m.min?Number(m[r.key]||0):0),0);
 return `<p class="recordLine ${now>r.v?'beaten':''}">📜 Rekord klubu: <b>${recordText(r.v,G.p.pos)}</b> w sezonie · ${esc(r.name)}, ${sy(r.y)}${ms.length?` · Ty: <b>${now}</b>`:''}</p>`;
}
function pathCard(){
 const path=PRIME_PATHS[G.p.path];if(!inPeak(G.p))return '';
 return path?`<div class=hubPick><i>${path.icon}</i><span><b>${path.name}</b><small>${path.short}</small></span></div>`:'<button class="hubPick open" data-a=choose data-k=path><i>👑</i><span><b>Wybierz drogę w prime</b><small>Tylko raz w karierze</small></span></button>';
}
// The two choices that shape a career open by themselves. „Później” waits until the next season.
const hubPicks=()=>{const picks=sigCard()+pathCard();return picks&&`<div class=hubPicks>${picks}</div>`;};
const choiceOpen=k=>k==='sig'?sigOpen(G):inPeak(G.p)&&!G.p.path;
const choiceDue=()=>['sig','path'].find(k=>choiceOpen(k)&&(UI.choose===k||G.later?.[k]!==G.year));
const choiceTime=()=>UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&G?.phase==='hub'&&(UI.choose==='mine'&&!!sigMove(G)||!!choiceDue());
function choiceWindow(){
 if(UI.choose==='mine')return sigPickWindow(G.sig.k,true);
 if(choiceDue()==='sig')return sigPickWindow(UI.sigView);
 return `<div class=ov data-keep=droga><div class="bx choiceBox"><h2>Twoja droga w prime</h2><p>Najlepsze lata właśnie się zaczynają. Wybierasz raz, na całe prime, czyli do 33. roku życia.</p>
 <div class=pathPick>${Object.entries(PRIME_PATHS).map(([id,x])=>`<button data-a=path data-k=${id}><i>${x.icon}</i><span><b>${x.name}</b><small>${x.text}</small></span></button>`).join('')}</div>
 <button class="btn s" data-a=later data-k=path>Zdecyduję za rok</button></div></div>`;
}
// The form itself stays hidden. Players only see what it changed.
function upgradeCard(s){
 const f=s.form,r=s.record?`<p class="recordLine ${s.record.beaten?'beaten':''}">📜 ${s.record.beaten?`Nowy rekord klubu: <b>${s.record.done}</b>! Poprzedni: ${s.record.text}, ${esc(s.record.name)}.`:`Rekord klubu: ${s.record.text} · Ty: ${s.record.value}`}</p>`:'';
 if(!f?.change)return r&&`<section class=card>${r}</section>`;
 const up=f.change>0;
 return `<section class="card formResult ${up?'up':'down'}"><div class=formTop><div><h3>${up?(f.kind==='historic'?'Historyczny sezon':'Super sezon'):'Gorszy czas'}</h3><p>${up?'Upgrade: +'+f.change+' OVR':'Tracisz 1 OVR'}</p></div>
 <div class=formCards><span>${f.ovr-f.change}</span><i>${up?'▲':'▼'}</i><span class=now>${f.ovr}</span></div></div>${r}</section>`;
}
// ===== POMNIK, OSTATNI TANIEC I POJEDYNEK DEKADY =====
// Bronze figure of the player, built step by step.
function statuePhoto(stage,golden){
 const who=person(G.p.name,{you:true,cut:null,pos:G.p.pos,club:'Pomnik',kit:{colors:['#b98a55','#8a6238'],pattern:'plain'}}),key=['pomnik',stage,golden,who.name,who.number].join('|');
 if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 const W=360,H=330;cv.width=W;cv.height=H;
 const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#20345a');sky.addColorStop(.62,'#d68a58');sky.addColorStop(.63,'#4b5b52');sky.addColorStop(1,'#26332e');x.fillStyle=sky;x.fillRect(0,0,W,H);
 // Stadium behind the square
 x.fillStyle='#17243a';x.beginPath();x.moveTo(-10,208);x.quadraticCurveTo(180,92,370,208);x.fill();x.fillStyle='#ffe7a855';for(let i=0;i<13;i++)x.fillRect(38+i*23,176-Math.sin((i+1)/14*Math.PI)*36,10,5);
 x.strokeStyle='#17243a';x.lineWidth=5;[36,324].forEach(u=>{x.beginPath();x.moveTo(u,208);x.lineTo(u,92);x.stroke();x.fillStyle='#fff3c4';x.fillRect(u-15,80,30,13);});
 const stone=(u,v,w,h,c)=>{x.fillStyle=c;x.fillRect(u,v,w,h);x.fillStyle='#ffffff22';x.fillRect(u,v,w,4);x.fillStyle='#0003';x.fillRect(u+w*.72,v,w*.28,h);};
 x.fillStyle='#0004';x.beginPath();x.ellipse(180,304,118,15,0,0,7);x.fill();
 if(!stage){x.strokeStyle='#f0c75e';x.lineWidth=3;x.setLineDash([12,8]);x.strokeRect(108,272,144,30);x.setLineDash([]);}
 if(stage>=1)stone(100,286,160,18,'#7d8590');
 if(stage>=2)stone(122,236,116,50,'#98a0aa');
 if(stage>=3){
  const f=document.createElement('canvas');f.width=W;f.height=H;const q=f.getContext('2d');
  q.translate(180,136);q.scale(.7,.7);drawFigure(q,who,{turn:1,cheer:1});q.setTransform(1,0,0,1,0,0);
  const mask=document.createElement('canvas');mask.width=W;mask.height=H;mask.getContext('2d').drawImage(f,0,0);
  q.globalCompositeOperation='saturation';q.fillStyle='#808080';q.fillRect(0,0,W,H);
  q.globalCompositeOperation='color';q.fillStyle=stage===3?'#a98f7c':golden?'#f0b52e':'#a86a32';q.fillRect(0,0,W,H);
  if(stage===3){q.globalCompositeOperation='source-over';q.fillStyle='#b9a08c88';q.fillRect(0,0,W,H);}
  q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0);x.drawImage(f,0,0);
 }
 if(stage>=2&&stage<5){x.strokeStyle='#d8b25c';x.lineWidth=4;for(const u of [84,276]){x.beginPath();x.moveTo(u,302);x.lineTo(u,60);x.stroke();}for(const v of [92,154,216])x.strokeRect(84,v,192,1);x.lineWidth=2;x.beginPath();x.moveTo(84,216);x.lineTo(276,154);x.moveTo(84,154);x.lineTo(276,92);x.stroke();}
 if(stage===5){x.fillStyle=golden?'#ffe08a':'#e9d3a8';x.textAlign='center';x.font='900 17px Georgia,serif';x.fillText(who.surname,180,259,104);x.font='700 12px Georgia,serif';x.fillText('LEGENDA',180,277);
  for(let i=0;i<9;i++){x.fillStyle=['#e8455b','#ffd75e','#ffffff'][i%3];x.beginPath();x.arc(112+i*17,301+(i%2)*4,5,0,7);x.fill();}}
 const url=cv.toDataURL('image/jpeg',.88);PHOTOS.set(key,url);return url;
}
const STATUE_STAGES=['Pusty plac przed stadionem','Wylany fundament','Cokół stoi','Gliniany model','Odlew z brązu, zostały szlify','Pomnik odsłonięty'];
function statueCard(){
 const s=statueProgress(G);if(!s)return '';
 const url=statuePhoto(s.stage,s.golden),row=(label,v,goal)=>`<div class="${v>=goal?'ok':''}"><b>${Math.min(v,goal)} / ${goal}</b><small>${label}</small></div>`;
 return `<section class="card statue"><h3>Twój pomnik · ${esc(s.club)}</h3>${url?`<img src="${url}" alt="${STATUE_STAGES[s.stage]}">`:''}<b class=statueStage>${STATUE_STAGES[s.stage]}</b>
 ${s.done?`<p class=mut>${s.golden?'Złoty pomnik za co najmniej 10 trofeów dla klubu.':'Zdobądź z klubem 10 trofeów, a pomnik pokryją złotem. Masz '+s.titles+'.'}</p>`:`<div class=statueRows>${row('sezony w klubie',s.seasons,STATUE_GOAL.seasons)}${row('mecze',s.m,STATUE_GOAL.m)}${row('trofea',s.titles,STATUE_GOAL.titles)}</div><p class=mut>Budowę widać w klubie, w którym jesteś najbliżej celu. Zmiana klubu niczego nie kasuje.</p>`}</section>`;
}
// Opens by itself before the very last season.
const danceTime=()=>UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&G?.phase==='hub'&&G.p.age>=DANCE_AGE&&!G.dance;
function danceWindow(){
 return `<div class=ov data-keep=dance><div class="bx danceBox"><div class=big>🕺</div><h2>Ostatni taniec</h2><p>Masz ${G.p.age} lat i jeszcze jeden sezon w nogach. Wybierz cel życia. Potem kariera się kończy, niezależnie od wyniku.</p>
 <div class=pathPick>${danceOptions(G).map(([id,d])=>`<button data-a=dance data-k=${id}><i>${d.icon}</i><span><b>${d.name}</b><small>${d.text(G.p)}</small></span></button>`).join('')}</div>
 <button class="btn s" data-a=retire>Kończę bez ostatniego sezonu</button></div></div>`;
}
function danceBanner(ms){
 if(G.dance?.y!==G.year)return '';
 const d=DANCES[G.dance.id],now=d.now?.(ms||[],G.p);
 return `<section class="card danceNow"><small>Ostatni sezon w karierze</small><h3>${d.icon} ${d.name}</h3><p>${d.text(G.p)}${now?` · <b>${now[0]} / ${now[1]}</b>`:''}</p>${now?`<div class=pg><u style="width:${Math.min(100,100*now[0]/now[1])}%"></u></div>`:''}</section>`;
}
function danceResult(d){
 return d?`<section class="card danceNow ${d.won?'won':''}"><small>Ostatni taniec</small><h3>${d.won?'Zrobione. '+d.name+'!':'Nie tym razem'}</h3><p>${d.text}. ${d.won?'Dokładnie takiego pożegnania nikt nie zapomni.':'Cel życia uciekł, ale stadion i tak wstaje, żeby bić brawo.'}</p></section>`:'';
}
function decadeDuel(){
 if(G?.dduel)readDuel(G,[...MP.wl,...MP.finished].find(x=>x.uid===G.dduel.uid)?.marks);
 return G?.dduel;
}
function duelPoster(a,b){
 const key=['duel',a.name,a.number,a.club,a.look.hair,b.name,b.number,b.club,b.look.hair].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 const scale=4;cv.width=400*scale;cv.height=230*scale;x.scale(scale,scale);
 const side=(who,left)=>{const c=clubGlow(who.kit.colors);x.save();x.beginPath();left?(x.moveTo(0,0),x.lineTo(222,0),x.lineTo(178,230),x.lineTo(0,230)):(x.moveTo(222,0),x.lineTo(400,0),x.lineTo(400,230),x.lineTo(178,230));x.clip();
  const g=x.createLinearGradient(left?0:400,0,200,230);g.addColorStop(0,`rgb(${c.map(v=>v*.75|0)})`);g.addColorStop(1,'#0a1018');x.fillStyle=g;x.fillRect(0,0,400,230);
  x.translate(left?92:308,176);x.scale(1.28,1.28);drawFigure(x,who,{turn:1});x.restore();};
 side(a,true);side(b,false);x.strokeStyle='#ffd15c';x.lineWidth=5;x.beginPath();x.moveTo(222,0);x.lineTo(178,230);x.stroke();
 const url=cv.toDataURL('image/jpeg',.88);PHOTOS.set(key,url);return url;
}
// Shown only while the two teams walk out.
function duelIntro(m){
 const d=decadeDuel();if(!d||!duelLive(G)||!duelMatch(G,m))return '';
 const foe=G.S.hum[m.opp].find(x=>x.name===d.name);
 const [w,l]=duelScore(d),left=d.to-G.year+1,url=duelPoster(person(G.p.name,{you:true}),person(d.name,{you:false,pos:d.pos,club:m.opp}));
 return `<section class=decadeDuel><h3>Pojedynek dekady · dwaj najlepsi w pokoju</h3>${url?`<img src="${url}" alt="${esc(G.p.name)} kontra ${esc(d.name)}">`:''}
 <div class=duelNames><div><b>${esc(G.p.name)}</b><small>${G.p.ovr} OVR · ${esc(clubOf().name)}</small></div><strong>${w}:${l}</strong><div><b>${esc(d.name)}</b><small>${foe.ovr} OVR · ${esc(m.opp)}</small></div></div>
 <p class=duelVerdict>${left===1?'Ostatni sezon pojedynku':`Zostało sezonów: ${left}`}</p></section>`;
}
// ===== WYWIAD PO WIELKIM MECZU =====
// tone: calm is always safe, bold pays off after a win, funny is a gamble.
const INTERVIEWS={
 win:[
  ['Jak smakuje takie zwycięstwo?',['calm','Dziękuję drużynie. Każdy zostawił serce na boisku.'],['bold','Mówiliśmy, że wygramy. Trzeba było słuchać.'],['funny','Smakuje jak pierogi babci. Poproszę dokładkę.']],
  ['Co zdecydowało o wyniku?',['calm','Cierpliwość i dobry plan. Reszta to praca.'],['bold','Różnica klas. Było ją widać od pierwszej minuty.'],['funny','Szczęśliwe skarpetki. Nie były prane od sierpnia.']],
  ['Kibice śpiewają Twoje nazwisko. Co im powiesz?',['calm','To zwycięstwo jest dla nich. Bez nich nas tu nie ma.'],['bold','Niech śpiewają głośniej. To dopiero początek.'],['funny','Fałszują, ale z sercem. Szanuję.']]
 ],
 loss:[
  ['Co poszło nie tak?',['calm','Byliśmy dziś słabsi. Wracamy do pracy.'],['bold','Nic. Dziesięć razy na dziesięć to my powinniśmy wygrać.'],['funny','Piłka była okrągła, a nam potrzebna była kwadratowa.']],
  ['Kibice są rozczarowani. Rozumiesz ich?',['calm','Tak. Zasłużyli na więcej i to oddamy.'],['bold','Kto chce gwizdać, niech sam spróbuje tu zagrać.'],['funny','Też bym gwizdał. Tylko z karnetem na lepsze miejsce.']],
  ['Rywal cieszył się przed Waszym sektorem. Boli?',['calm','Gratulacje dla nich. Dziś byli lepsi.'],['bold','Zapamiętamy to. W rewanżu nie będzie co zbierać.'],['funny','Tańczą gorzej, niż grają. To mnie pociesza.']]
 ],
 draw:[
  ['Punkt zdobyty czy dwa stracone?',['calm','Szanujemy ten punkt. To był trudny teren.'],['bold','Stracone. Przyszliśmy tu po całość.'],['funny','Matematyka to nie moja pozycja.']],
  ['Czego dziś zabrakło?',['calm','Spokoju pod bramką. Popracujemy nad tym.'],['bold','Tylko sędziego, który doliczy jeszcze minutę.'],['funny','Jednego gola. Dziękuję za uwagę.']]
 ]
};
const matchResult=m=>m.pen==='k+'||m.gf>m.ga&&!m.pen?'win':m.pen==='k-'||m.gf<m.ga?'loss':'draw';
// One interview a season, only at the age when the papers care most. A final always comes first, other big matches only sometimes.
function offerInterview(m){
 const S=G.S;
 if(!S||S.interview||G.p.age<27||G.p.age>35||!m.min||m.comp==='F'||!S.m.includes(m))return;
 const final=/— Finał$/.test(m.label||'');
 if(!final&&(Math.random()>=.25||S.m.slice(S.m.indexOf(m)+1).some(x=>/— Finał$/.test(x.label||'')&&x.min)))return;
 S.interview=true;
 const kind=matchResult(m),[question,...answers]=pick(INTERVIEWS[kind]);
 UI.celeb.push({interview:{kind,final,question,answers,score:`${m.me} ${m.gf}:${m.ga} ${m.opp}`}});
}
function answerInterview(i){
 const v=UI.celeb[0]?.interview,answer=v?.answers[i];
 if(!answer||v.reply)return;
 const [tone,text]=answer,fans=G.p.fans||0,luck=Math.random()<.6;
 const share=tone==='calm'?.02:tone==='bold'?(v.kind==='win'?.06:-.04):luck?.05:-.02;
 // Small accounts still notice the interview, and finals reach twice as many people.
 const change=fanChange(G.p,Math.sign(share)*Math.max(150,fans*Math.abs(share))*(v.final?2:1));
 v.reply=text;v.change=change;
 v.mood=change>0?{calm:'Szacunek na trybunach.',bold:'Nagłówki piszą się same.',funny:'Fragment krąży po całym internecie.'}[tone]:{calm:'',bold:'Część kibiców uznała to za arogancję.',funny:'Żart nie wszystkim przypadł do gustu.'}[tone];
 G.quote={y:G.S?.year??G.year,text};
 save();
}
function interviewWindow(c){
 const v=c.interview;
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}${v.reply?'-r':''}"><div class="bx interview">
 <div class=mixed>${photoTag(person(G.p.name,{you:true}),'face',G.p.name)}<span aria-hidden=true>🎤</span></div>
 <small>${v.final?'Wywiad po finale':'Wywiad po meczu'} · ${esc(v.score)}</small>
 ${v.reply?`<blockquote>${esc(v.reply)}</blockquote><p>${v.mood}</p><b class="${v.change>=0?'pl':'mi'}">${v.change>=0?'+':'−'}${Math.abs(v.change).toLocaleString('pl-PL')} fanów</b><button class=btn data-a=cel>Do szatni</button>`
 :`<h2>${esc(v.question)}</h2><div class=answers>${v.answers.map(([,text],i)=>`<button data-a=answer data-i=${i}>${esc(text)}</button>`).join('')}</div>`}</div></div>`;
}
// ===== SCENY: prezentacja, feta, okrągła liczba i wspólne zdjęcie =====
// Presentation at a top club: down the tunnel past the trophies, out onto the pitch, turn and lift the shirt.
const ENTRANCE={out:3.6,stand:5.2,turn:6.1,lift:7};
const EUROPE_WINS={'Atlético Madryt':'Liga Europy',Napoli:'Liga Europy',Arsenal:null};
function clubCups(C){
 const europe=C.name in EUROPE_WINS?EUROPE_WINS[C.name]:'Liga Mistrzów';
 return ['Mistrzostwo — '+LGBY[C.lg].n,europe,CUPN[C.lg]].filter(Boolean);
}
function cupImage(t){
 const img=new Image(),box=document.createElement('div');box.innerHTML=trophyArt(t);
 const svg=box.firstElementChild;svg.setAttribute('width',248);svg.setAttribute('height',264);
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));return img;
}
function shirtImage(who){
 const cv=document.createElement('canvas');cv.width=236;cv.height=252;const q=cv.getContext('2d'),{colors:[a,b],pattern}=who.kit;
 q.translate(118,126);q.scale(2.05,2.05);
 const shape=new Path2D('M-16-52Q0-44 16-52L40-42 54-14 37-5 33-14 32 50H-32L-33-14-37-5-54-14-40-42Z');
 q.lineJoin='round';q.lineWidth=6;q.strokeStyle='#070b16';q.stroke(shape);q.save();q.clip(shape);q.fillStyle=a;q.fillRect(-60,-60,120,120);q.fillStyle=b;
 if(pattern==='stripes')for(let i=-3;i<4;i++)q.fillRect(i*17-4,-60,8,120);else{q.fillRect(-60,44,120,6);q.fillRect(-60,-20,10,20);q.fillRect(50,-20,10,20);}
 if(pattern==='stripes'){q.fillStyle=a;q.fillRect(-27,-40,54,72);}
 q.restore();
 q.textAlign='center';q.fillStyle=isLight(a)?'#10182b':'#fff';
 q.font='900 '+Math.min(13,78/Math.max(4,who.surname.length)*1.35)+'px system-ui,sans-serif';q.fillText(who.surname,0,-26);
 q.font='900 46px "Arial Black",system-ui,sans-serif';q.textBaseline='middle';q.fillText(who.number,0,5);
 return cv;
}
function entrancePaint(canvas,o){
 const x=canvas.getContext?.('2d');if(!x)return;
 const TAU=Math.PI*2,E=ENTRANCE,who=o.who,[a,b]=who.kit.colors,glow=clubGlow(who.kit.colors).join(),rnd=seeded('wejście|'+who.name+who.club),mix=(p,q,k)=>p+(q-p)*k;
 const ease=(t,p,q)=>{const k=clamp((t-p)/(q-p),0,1);return k*k*(3-2*k);};
 const cups=o.cups.map(cupImage),shirt=shirtImage(who),confetti=Array.from({length:70},()=>[rnd(),rnd(),rnd(),rnd()]),flashes=Array.from({length:40},()=>[rnd(),rnd(),rnd()]);
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let back=null,lamp=null;
 const scenery=(W,H,ratio)=>{
  back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;const q=back.getContext('2d');q.scale(ratio,ratio);const r=seeded('trybuny|'+who.club);
  const sky=q.createLinearGradient(0,0,0,H*.3);sky.addColorStop(0,'#050a18');sky.addColorStop(1,'#16243f');q.fillStyle=sky;q.fillRect(0,0,W,H);
  q.fillStyle='#0b1424';q.beginPath();q.moveTo(0,H*.14);q.quadraticCurveTo(W/2,H*.24,W,H*.14);q.lineTo(W,H*.7);q.lineTo(0,H*.7);q.fill();
  for(let i=0;i<1500*Math.max(.2,o.crowd);i++){const u=r(),v=r(),bend=1-Math.pow(u*2-1,2);q.fillStyle=r()<.5?a:r()<.5?b:'#d9dee8';q.globalAlpha=.3+r()*.5;q.beginPath();q.arc(u*W,H*(.17+bend*.05+v*.44),1.4+v*1.8,0,TAU);q.fill();}q.globalAlpha=1;
  q.fillStyle='#0a1220';q.fillRect(0,H*.4,W,5);
  q.fillStyle=a;q.fillRect(0,H*.63,W,H*.045);q.fillStyle=isLight(a)?'#10182b':'#fff';q.font='900 '+Math.round(H*.028)+'px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';for(const u of [.2,.8])q.fillText(who.club.toUpperCase(),W*u,H*.653,W*.37);
  const grass=q.createLinearGradient(0,H*.67,0,H);grass.addColorStop(0,'#1c6b43');grass.addColorStop(1,'#2f9a5f');q.fillStyle=grass;q.fillRect(0,H*.675,W,H*.325);
  for(let i=0;i<4;i++){q.fillStyle='#ffffff0d';q.fillRect(0,H*(.7+i*.08),W,H*.035);}
  q.strokeStyle='#ffffff70';q.lineWidth=2;q.beginPath();q.ellipse(W/2,H*.93,W*.46,H*.09,0,0,TAU);q.stroke();
  lamp=document.createElement('canvas');lamp.width=lamp.height=200;const l=lamp.getContext('2d'),g=l.createRadialGradient(100,100,0,100,100,100);g.addColorStop(0,'#fffbe8');g.addColorStop(.18,'#fff6cfaa');g.addColorStop(1,'#fff6cf00');l.fillStyle=g;l.fillRect(0,0,200,200);
 };
 const tunnel=(t,W,H)=>{
  const vx=W/2,vy=H*.4,f=H*.62,way=t*1.75,at=(X,Y,z)=>[vx+X*f/z,vy+Y*f/z];
  x.fillStyle='#04070f';x.fillRect(0,0,W,H);
  const face=(pts,color)=>{x.fillStyle=color;x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.fill();};
  const end=Math.max(.5,8.2-way);
  for(let i=11;i>=0;i--){
   const z0=Math.max(.35,i*.9-way%.9),z1=Math.min(end,(i+1)*.9-way%.9);if(z1<=z0)continue;
   const n=i+Math.floor(way/.9),shade=clamp(1-z0/9,.12,1),tone=(c,k)=>'rgb('+hexRgb(c).map(v=>v*k*shade|0)+')';
   for(const side of [-1,1])face([at(side*.8,-.75,z0),at(side*.8,-.75,z1),at(side*.8,.75,z1),at(side*.8,.75,z0)],n%2?tone(a,.42):tone(a,.34));
   for(const side of [-1,1])face([at(side*.8,.1,z0),at(side*.8,.1,z1),at(side*.8,.17,z1),at(side*.8,.17,z0)],tone(b,.7));
   face([at(-.8,.75,z0),at(.8,.75,z0),at(.8,.75,z1),at(-.8,.75,z1)],n%2?tone('#5b6472',.5):tone('#5b6472',.42));
   face([at(-.8,-.75,z0),at(.8,-.75,z0),at(.8,-.75,z1),at(-.8,-.75,z1)],tone('#39424f',.5));
   if(n%2)face([at(-.22,-.74,z0),at(.22,-.74,z0),at(.22,-.74,z1),at(-.22,-.74,z1)],'rgba(255,248,220,'+(.35+shade*.5)+')');
  }
  const [l,top]=at(-.8,-.75,end),[r,bottom]=at(.8,.75,end),day=x.createLinearGradient(0,top,0,bottom);day.addColorStop(0,'#fffdf0');day.addColorStop(.7,'#fff3c4');day.addColorStop(1,'#a9e6b8');x.fillStyle=day;x.fillRect(l,top,r-l,bottom-top);
  const size=(r-l)*1.6;x.globalAlpha=.75;x.drawImage(lamp,vx-size/2,(top+bottom)/2-size/2,size,size);x.globalAlpha=1;
  // Cabinets with the club's trophies on both sides
  for(let i=6;i>=0;i--){
   const z=1.7+i*.95-way;if(z<.5||z>end)continue;const side=i%2?1:-1,cup=cups[i%cups.length];
   const [u,v]=at(side*.6,.32,z),k=f/z,w=.2*k,h=.44*k;
   x.fillStyle='#0a0f1a';x.fillRect(u-w*.62,v,w*1.24,.43*k);x.fillStyle=b;x.fillRect(u-w*.62,v,w*1.24,Math.max(2,.018*k));
   x.globalAlpha=.8;x.drawImage(lamp,u-h*.75,v-h*1.2,h*1.5,h*1.5);x.globalAlpha=1;
   x.fillStyle='#cfe9ff1f';x.fillRect(u-w*.62,v-h,w*1.24,h);x.strokeStyle='#dff1ff88';x.lineWidth=Math.max(1,.006*k);x.strokeRect(u-w*.62,v-h,w*1.24,h);
   if(cup.naturalWidth)x.drawImage(cup,u-h*.41,v-h*.88,h*.82,h*.88);
  }
 };
 const figure=(t,u,feet,s,opt)=>{x.fillStyle='#0006';x.beginPath();x.ellipse(u,feet,46*s,8*s,0,0,TAU);x.fill();x.save();x.translate(u,feet-142*s);x.scale(s,s);drawFigure(x,who,opt);x.restore();};
 const paint=t=>{
  const ratio=Math.min(1.6,window.devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)||!back){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);scenery(W,H,ratio);}
  x.setTransform(ratio,0,0,ratio,0,0);
  if(t<E.out){
   tunnel(t,W,H);
   figure(t,W/2+Math.sin(t*5)*2,H*.97,H/mix(400,470,t/E.out),{step:t*1.25,walk:1});
  }else{
   x.drawImage(back,0,0,W,H);
   const lights=[.07,.32,.68,.93],on=i=>ease(t,E.out+.25+i*.28,E.out+.4+i*.28);
   x.fillStyle='rgba(2,5,14,'+(.62-.62*lights.reduce((n,_,i)=>n+on(i),0)/4)+')';x.fillRect(0,0,W,H);
   lights.forEach((u,i)=>{const size=W*.5*on(i);if(size)x.drawImage(lamp,W*u-size/2,H*.09-size/2,size,size);});
   flashes.forEach(([u,v,p])=>{const f=Math.max(0,Math.sin(t*(2+p*3)+p*40)-.97)*33;if(f>.05){x.fillStyle='rgba(255,255,255,'+Math.min(1,f)+')';x.beginPath();x.arc(u*W,H*(.2+v*.4),1.5+f*3,0,TAU);x.fill();}});
   // Trophies of the club wait next to the pitch
   cups.slice(0,3).forEach((cup,i)=>{const u=W*[.15,.85,.3][i],s=H*(i===2?.1:.14),feet=H*(i===2?.77:.86);x.fillStyle='#0b1220';x.fillRect(u-s*.42,feet-s*.55,s*.84,s*.55);x.fillStyle=b;x.fillRect(u-s*.42,feet-s*.55,s*.84,3);if(cup.naturalWidth)x.drawImage(cup,u-s*.47,feet-s*1.53,s*.94,s);});
   const k=ease(t,E.out,E.stand),lift=ease(t,E.turn,E.lift),s=H/mix(330,430,k),jump=t>E.lift?Math.abs(Math.sin((t-E.lift)*5))*6:0;
   figure(t,W/2,mix(H*1.08,H*.95,k)-jump,s,{turn:ease(t,E.stand,E.turn),step:t*1.25,walk:1-ease(t,E.stand-.4,E.stand),hold:ease(t,E.stand-.2,E.stand+.4)*(1-lift),lift,cup:t>E.stand?shirt:null});
   if(t>E.lift-.2)confetti.forEach(([u,v,p,q])=>{const y=((v+(t-E.lift+.2)*(.12+p*.15))%1.12)*H-10;x.save();x.globalAlpha=clamp((t-E.lift+.2)*2,0,1);x.translate(u*W+Math.sin(t*1.6+p*9)*13,y);x.rotate(t*(1+p*3)+q*6);x.fillStyle=q<.4?a:q<.75?b:'#ffd766';x.fillRect(-4,-2,8,4);x.restore();});
  }
  // White-out when stepping from the tunnel into the light
  const white=t<E.out?ease(t,E.out-.7,E.out):1-ease(t,E.out,E.out+.7);if(white>.01){x.fillStyle='rgba(255,253,240,'+white+')';x.fillRect(0,0,W,H);}
 };
 if(still){const draw=()=>paint(E.lift+2);draw();cups.forEach(c=>c.onload=draw);return;}
 let start=null,last=0;const loop=now=>{if(!canvas.isConnected)return;start??=now;const t=(now-start)/1000;if(t<E.lift+3||now-last>32){last=now;paint(t);}requestAnimationFrame(loop);};requestAnimationFrame(loop);
}
const SCENE_END={fete:3,milestone:2};
function scenePaint(canvas,type,o){
 const x=canvas.getContext?.('2d');if(!x)return;
 const TAU=Math.PI*2,who=o.who,[a,b]=who.kit.colors,rnd=seeded('scena|'+type+who.name+who.club),glow=clubGlow(who.kit.colors).join();
 const ease=(t,p,q)=>{const k=clamp((t-p)/(q-p),0,1);return k*k*(3-2*k);};
 const confetti=Array.from({length:60},()=>[rnd(),rnd(),rnd(),rnd()]),still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let cup=null;
 if(type==='fete'){cup=new Image();const box=document.createElement('div');box.innerHTML=trophyArt(o.trophy);const svg=box.firstElementChild;svg.setAttribute('width',248);svg.setAttribute('height',264);cup.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));}
 let back=null;
 const scenery=(W,H,ratio)=>{
  back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;const q=back.getContext('2d');q.scale(ratio,ratio);const r=seeded('tlo|'+who.club);
  if(type==='milestone'){const g=q.createRadialGradient(W/2,H*.5,0,W/2,H*.5,W*.8);g.addColorStop(0,`rgba(${glow},.55)`);g.addColorStop(1,'#070c16');q.fillStyle='#070c16';q.fillRect(0,0,W,H);q.fillStyle=g;q.fillRect(0,0,W,H);
   q.textAlign='center';q.textBaseline='middle';q.fillStyle='#ffd15c';q.font=`900 ${Math.min(H*.4,W*.92/(String(o.n).length*.68))}px "Arial Black",system-ui,sans-serif`;q.fillText(o.n,W/2,H*.2);return;}
  const sky=q.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#3f74b8');sky.addColorStop(1,'#f3c08a');q.fillStyle=sky;q.fillRect(0,0,W,H);
 };
 const bus=(t,W,H)=>{
  // City sliding past
  const r=seeded('miasto|'+who.club);for(let i=0;i<14;i++){const w=W*(.1+r()*.09),h=H*(.2+r()*.32),u=((i*W*.135-t*22)%(W*1.9)+W*1.9)%(W*1.9)-W*.25;x.fillStyle=['#50658a','#445877','#5d7296'][i%3];x.fillRect(u,H*.72-h,w,h);x.fillStyle='#ffe9a8aa';for(let k=0;k<6;k++)x.fillRect(u+w*(k%2?.6:.2),H*.72-h+10+k*h*.14,w*.16,6);}
  x.fillStyle='#4a4f5a';x.fillRect(0,H*.72,W,H*.28);
  const y=H*.52+Math.sin(t*9)*1.4,bw=W*.88,left=(W-bw)/2,s=H/520;
  const place=[-2,2,-1,1].map((k,i)=>[k*bw*.185,o.mates[i]]);
  const fan=(p,u,opt)=>{x.save();x.beginPath();x.rect(0,0,W,y+4);x.clip();x.translate(u,y-34*s-Math.abs(Math.sin(t*4+u))*5);x.scale(s,s);drawFigure(x,p,opt);x.restore();};
  place.forEach(([u,p])=>p&&fan(p,W/2+u,{turn:1,cheer:.75+.25*Math.sin(t*5+u)}));
  fan(who,W/2,{turn:1,lift:ease(t,.6,1.5),hold:1-ease(t,.6,1.5),cup:cup.naturalWidth?cup:null});
  x.fillStyle=a;x.beginPath();x.roundRect(left,y,bw,H*.29,14);x.fill();x.fillStyle=b;x.fillRect(left,y+H*.055,bw,H*.03);x.fillStyle='#cfe6f5';for(let i=0;i<5;i++)x.fillRect(left+bw*(.05+i*.185),y+H*.115,bw*.15,H*.075);
  x.fillStyle=isLight(a)?'#10182b':'#fff';x.textAlign='center';x.font=`900 ${Math.round(H*.05)}px system-ui,sans-serif`;x.fillText('MISTRZOWIE',W/2,y+H*.255);
  for(const u of [.2,.8]){x.fillStyle='#111';x.beginPath();x.arc(left+bw*u,y+H*.295,H*.05,0,TAU);x.fill();x.fillStyle='#a8adb8';x.beginPath();x.arc(left+bw*u,y+H*.295,H*.02,0,TAU);x.fill();}
  for(let i=0;i<26;i++){const u=i/25*W,up=Math.abs(Math.sin(t*5+i*1.7))*9;x.fillStyle='#0a0f1a';x.beginPath();x.arc(u,H-6-up,11,0,TAU);x.fill();if(i%3===0){x.fillRect(u+6,H-44-up,2,36);x.fillStyle=i%2?a:b;x.fillRect(u+8,H-44-up,18,12);}}
 };
 const paint=t=>{
  const ratio=Math.min(1.6,window.devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)||!back){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);scenery(W,H,ratio);}
  x.setTransform(ratio,0,0,ratio,0,0);x.drawImage(back,0,0,W,H);
  if(type==='fete')bus(t,W,H);
  else{const s=H/440,joy=ease(t,.3,.9);
   x.fillStyle='#0006';x.beginPath();x.ellipse(W/2,H*.95,48*s,8*s,0,0,TAU);x.fill();x.save();x.translate(W/2,H*.95-142*s-Math.abs(Math.sin(t*5))*7*joy);x.scale(s,s);drawFigure(x,who,{turn:1,cheer:joy});x.restore();}
  confetti.forEach(([u,v,p,q])=>{x.save();x.translate(u*W+Math.sin(t*1.6+p*9)*12,((v+t*(.1+p*.14))%1.1)*H-8);x.rotate(t*(1+p*3)+q*6);x.fillStyle=q<.4?a:q<.75?b:'#ffd766';x.fillRect(-4,-2,8,4);x.restore();});
 };
 if(still){const draw=()=>paint(SCENE_END[type]);draw();if(cup)cup.onload=draw;return;}
 let start=null,last=0;const loop=now=>{if(!canvas.isConnected)return;start??=now;const t=(now-start)/1000;if(t<SCENE_END[type]+3||now-last>32){last=now;paint(t);}requestAnimationFrame(loop);};requestAnimationFrame(loop);
}
// Back at the old ground: a guard of honour, or a stand that forgives nothing.
function returnPaint(canvas,o){
 const x=canvas.getContext?.('2d');if(!x)return;
 const TAU=Math.PI*2,{who,mates,hostile}=o,[a,b]=mates[0].kit.colors,rnd=seeded('powrót|'+who.name+o.club),mix=(p,q,k)=>p+(q-p)*k;
 const ease=(t,p,q)=>{const k=clamp((t-p)/(q-p),0,1);return k*k*(3-2*k);},still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const bits=Array.from({length:hostile?26:46},()=>[rnd(),rnd(),rnd(),rnd()]);
 let back=null;
 const scenery=(W,H,ratio)=>{
  back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;const q=back.getContext('2d');q.scale(ratio,ratio);const r=seeded('stary stadion|'+o.club);
  q.fillStyle=hostile?'#12070c':'#0a1426';q.fillRect(0,0,W,H);
  for(let i=0;i<1300;i++){const v=r();q.fillStyle=r()<.55?a:r()<.5?b:'#cfd6e2';q.globalAlpha=(hostile?.18:.3)+r()*.4;q.beginPath();q.arc(r()*W,H*(.03+v*.5),1.5+v*2,0,TAU);q.fill();}q.globalAlpha=1;
  if(hostile)for(const u of [.12,.5,.88]){const g=q.createRadialGradient(W*u,H*.2,0,W*u,H*.2,W*.3);g.addColorStop(0,'#ff4a2fbb');g.addColorStop(1,'#ff4a2f00');q.fillStyle=g;q.fillRect(0,0,W,H*.56);}
  else for(const u of [.1,.9]){const g=q.createRadialGradient(W*u,0,0,W*u,0,W*.42);g.addColorStop(0,'#fffbe0dd');g.addColorStop(1,'#fffbe000');q.fillStyle=g;q.fillRect(0,0,W,H*.6);}
  const text=hostile?'PAMIĘTAMY':'WITAJ W DOMU',size=Math.min(H*.075,W*.72/text.length*1.35);
  q.save();q.translate(W/2,H*.27);if(hostile)q.rotate(-.025);q.fillStyle=hostile?'#f1ead9':a;q.fillRect(-W*.36,-size*.85,W*.72,size*1.7);q.fillStyle=hostile?'#a11616':isLight(a)?'#10182b':'#fff';q.textAlign='center';q.textBaseline='middle';q.font='900 '+size+'px "Arial Black",system-ui,sans-serif';q.fillText(text,0,0,W*.68);q.restore();
  const grass=q.createLinearGradient(0,H*.54,0,H);grass.addColorStop(0,hostile?'#1a4a33':'#1f7049');grass.addColorStop(1,hostile?'#236344':'#35a468');q.fillStyle=grass;q.fillRect(0,H*.54,W,H*.46);
  for(let i=0;i<4;i++){q.fillStyle='#ffffff0c';q.fillRect(0,H*(.58+i*.11),W,H*.045);}
 };
 const figure=(p,u,ground,size,opt)=>{x.fillStyle='#0005';x.beginPath();x.ellipse(u,ground,40*size,7*size,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*size);x.scale(size,size);drawFigure(x,p,opt);x.restore();};
 const paint=t=>{
  const ratio=Math.min(1.6,window.devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)||!back){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);scenery(W,H,ratio);}
  x.setTransform(ratio,0,0,ratio,0,0);x.drawImage(back,0,0,W,H);
  const unit=H/440,way=ease(t,.2,4),depth=hostile?1:way,hero={ground:H*mix(.64,.955,depth),size:unit*mix(.45,1.12,depth)};
  const walking=!hostile&&t<4?1:0,people=[];
  if(!hostile)mates.forEach((m,i)=>{const row=i>>1,side=i%2?1:-1,k=row/Math.max(1,(mates.length>>1)-1),ground=H*mix(.66,.92,k),size=unit*mix(.5,.95,k),clap=.62+.38*Math.sin(t*9+i*1.3);
   people.push([ground,()=>figure(m,W/2+side*Math.min(W*.42,W*mix(.17,.37,k)),ground,size,{turn:side<0?1.32:.68,hold:clap})]);});
  people.push([hero.ground,()=>figure(who,W/2,hero.ground,hero.size,{turn:1,walk:walking*.8,step:t*1.1,cheer:hostile?0:ease(t,4.1,4.9)})]);
  people.sort((p,q)=>p[0]-q[0]).forEach(([,draw])=>draw());
  bits.forEach(([u,v,p,q])=>{x.save();
   if(hostile){const k=(t*(.22+p*.2)+v)%1,left=u<.5;x.translate(W*(left?mix(-.05,.62,k):mix(1.05,.38,k)),H*(.3+q*.2-Math.sin(k*Math.PI)*.2+k*k*.55));x.rotate(t*5*p+q*6);x.fillStyle='#e9e4d6';x.beginPath();x.ellipse(0,0,5,3.6,0,0,TAU);x.fill();}
   else{x.translate(u*W+Math.sin(t*1.5+p*9)*11,((v+t*(.09+p*.12))%1.1)*H-8);x.rotate(t*(1+p*3)+q*6);x.fillStyle=q<.45?a:q<.8?b:'#ffd766';x.fillRect(-4,-2,8,4);}
   x.restore();});
 };
 const END=5.2;if(still){paint(END);return;}
 let start=null,last=0;const loop=now=>{if(!canvas.isConnected)return;start??=now;const t=(now-start)/1000;if(t<END+2||now-last>32){last=now;paint(t);}requestAnimationFrame(loop);};requestAnimationFrame(loop);
}
// Starts the drawing once the popup is really on the page.
function runScene(){
 const cv=app.querySelector?.('canvas[data-scene]'),c=(typeof reelItem==='function'?reelItem():UI.celeb[0])?.scene;
 if(cv&&c&&!cv.dataset.on){cv.dataset.on='1';c.type==='welcome'?entrancePaint(cv,c):c.type==='back'?returnPaint(cv,c):c.type==='triple'?tripleStage(cv,c):c.type==='final'?finalStage(cv,c):c.type==='barber'?barberStage(cv,c):c.type==='record'?recordShow(cv,c):c.type==='deal'?(bigDealStage(cv,c),dealSound(()=>cv.isConnected)):c.type==='town'?townStage(cv,c):c.type==='heir'?heirStage(cv,c):c.type==='arena'?arenaStage(cv,c):c.type==='stars'?starStage(cv,c):c.type==='deadline'?deadlineStage(cv,c):c.type==='home'?homeStage(cv,c):c.type==='origin'?originStage(cv,c):c.type==='cup'?cupStage(cv,c):c.type==='song'?(songStage(cv,c),soundOn()&&playSong()):scenePaint(cv,c.type,c);}
}
function sceneWindow(c){
 const s=c.scene,id=c._id??=Math.random().toString(36).slice(2);
 return `<div class=ov data-keep="${id}"><div class="bx sceneBox${/welcome|triple|final|barber|record|arena|stars|deadline|home|origin|deal|town|heir/.test(s.type)?' entrance':s.type==='song'?' songBox':s.type==='cup'?' cupBox':''}${s.hold?' hold':''}"${s.hold?` style="--hold:${s.hold}s"`:''}>${s.photo?`<img src="${s.photo}" alt="${esc(c.t)}">`:`<canvas data-scene=${s.type} role=img aria-label="${esc(c.t)}"></canvas>`}
 <h2>${c.t}</h2>${c.extra||''}<p>${c.sub||''}</p><button class="btn${c.extra?' s':''}" data-a=cel>${s.button||'Dalej'}</button></div></div>`;
}
const isTopClub=c=>TOP_CLUBS.includes(c.name);
const selfPerson=club=>person(G.p.name,{you:true,club:club||clubOf().name});
function welcomeScene(oldClub){
 const p=G.p,C=clubOf(),n=p.fans||0,r=seeded('powitanie|'+C.name+G.year);
 const betrayed=G.lastBetrayal?.year===G.year,home=rootsClub(G)?.id===G.cid&&G.hist.length>2,back=!home&&G.hist.some(h=>h.club===C.name);
 const people=n>=1000000?40000+Math.floor(r()*25000):n>=100000?9000+Math.floor(r()*14000):n>=10000?1500+Math.floor(r()*3000):n>=1000?120+Math.floor(r()*400):11+Math.floor(r()*40);
 const text=betrayed?`Część trybun gwiżdże. ${esc(oldClub)} nie zapomni tego transferu.`:home?'Ktoś rozwinął stary transparent z Twoim nazwiskiem. Witaj w domu.':back?'Znają Cię tu bardzo dobrze. Szafka w szatni czekała.':
  n>=1000000?'Policja zamyka dwie ulice. Koszulki z Twoim nazwiskiem znikają w godzinę.':n>=100000?'Trybuna śpiewa Twoje nazwisko, chociaż jeszcze nie padł żaden gol.':n>=10000?'Kolejka po autografy sięga parkingu.':n>=1000?'Prezes dwa razy myli Twoje imię, ale kibice nie.':'Jest prezes, magazynier i pies magazyniera. Każdy kiedyś zaczynał.';
 UI.celeb.push({t:`${esc(p.name)}, numer ${shirtNumber(p)}`,sub:`<b>${esc(C.name)}</b> · na prezentacji ${people.toLocaleString('pl-PL')} osób<br>${text}`,scene:{type:'welcome',who:selfPerson(),cups:clubCups(C),crowd:n>=1000000?1:n>=100000?.8:n>=10000?.5:n>=1000?.25:.06,button:'Do pracy'}});
}
// Returns true when the parade takes the place of the ordinary trophy popup.
function seasonScenes(sum){
 const who=selfPerson(sum.club);
 (sum.roomFinals||[]).filter(f=>!f.seen).forEach(f=>UI.celeb.push(finalWindow(f)));
 const shots=takeCupShots();shots.filter(s=>!cupSeen(s.cup)).forEach(s=>UI.celeb.push(cupWindow(s)));
 if(sum.night)UI.celeb.push({night:sum.night});
 if(sum.back)UI.celeb.push(returnScene(sum.back,who));
 if(sum.triple)UI.celeb.push(tripleScene(sum.triple));
 if(sum.fete){
  const mates=squad(G,G.clubs[G.S.club]).filter(x=>!x.you).slice(0,4).map(x=>person(x.name,{pos:x.pos,club:sum.club})).map(x=>x.number===who.number?{...x,number:who.number===22?14:22}:x);
  UI.celeb.push({t:'Feta mistrzowska!',sub:`<b>${esc(sum.club)}</b> · ${esc(sum.lg)}<br>Autobus jedzie przez miasto, a nikt nie chce iść spać.`,scene:{type:'fete',who,mates,trophy:'Mistrzostwo — '+sum.lg,button:'Jedziemy dalej'}});
 }
 if(sum.milestone)UI.celeb.push({t:`${sum.milestone.n}. ${sum.milestone.label} w karierze`,sub:'Takiej liczby nie dostaje się w prezencie.',scene:{type:'milestone',who,n:sum.milestone.n}});
 if(sum.teamPhoto&&!shots.some(s=>s.cup===sum.teamPhoto.label)){const photo=teamPhoto(sum.teamPhoto);UI.celeb.push({t:'Wspólne zdjęcie',sub:`${esc(sum.teamPhoto.label)} · ${sum.teamPhoto.people.map(p=>esc(p.name)).join(', ')}. Zdjęcie trafia do albumu.`,scene:{type:'photo',photo}});}
 if(sum.stars)UI.celeb.push(...starScenes(sum.stars));
 if(sum.arena)UI.celeb.push(arenaScene(sum.arena));
 if(sum.recordLost)celebrate('Twój rekord pobity',recordLostText(sum.recordLost),'💶',false,{page:{kind:'fee',value:sum.recordLost.fee?mln(sum.recordLost.fee):''}});
 if(sum.nick)UI.celeb.push({nick:sum.nick});
 if(sum.song)UI.celeb.push(songScene(sum.song));
 if(sum.fall&&!sum.fall.own)UI.celeb.push({fall:sum.fall});
 if(sum.scandal&&!sum.scandal.own)UI.celeb.push({scandal:sum.scandal});
 if(sum.redeemed)celebrate(sum.redeemed.won?'WINY ODKUPIONE!':'Ciężki rok za Wami',sum.redeemed.won?'Klub '+esc(sum.redeemed.club)+' wrócił na właściwe tory, a Ty byłeś z nim od początku.':'Klub '+esc(sum.redeemed.club)+' nie wykonał celu, ale kibice wiedzą, kto wtedy nie uciekł.','🤝',sum.redeemed.won,{page:{kind:'saved',sad:!sum.redeemed.won}});
 if(sum.rescue)celebrate(sum.rescue.won?'KLUB URATOWANY!':'Nie udało się',sum.rescue.won?esc(sum.rescue.club)+' przetrwał dzięki Tobie. Kibice nigdy tego nie zapomną.':esc(sum.rescue.club)+' nie zrobił wyniku, ale kibice wiedzą, kto z nimi został.','🛟',sum.rescue.won,{page:{kind:'saved',sad:!sum.rescue.won}});
}
function returnScene(s,who){
 const old=G.clubs.find(c=>c.name===s.club),hostile=s.kind==='hostile',games=s.m+' '+(s.m%10>1&&s.m%10<5&&(s.m%100<10||s.m%100>20)?'mecze':'meczów');
 const mates=[...new Map(squad(G,old).filter(x=>!x.you).map(x=>[x.name,x])).values()].slice(0,8).map(x=>person(x.name.replace(/ 👤$/,''),{you:false,pos:x.pos,club:s.club}));
 const end=hostile?(s.g?'Strzelasz i trybuny milkną.':s.gf>s.ga?'Wygrywacie, więc schodzisz z boiska z uśmiechem.':'Schodzisz pierwszy, z kapturem na głowie.'):
  s.g?'Strzelasz, ale nie świętujesz. Cały stadion to rozumie.':s.gf>s.ga?'Wygrywacie, a i tak żegnają Cię na stojąco.':'Po meczu długo nie chcą Cię wypuścić z murawy.';
 return {t:hostile?'Tu się nie zapomina':'Szpaler dla legendy',sub:`<b>${esc(s.club)}</b> ${s.ga}:${s.gf} ${esc(who.club)}<br>${hostile?'Odszedłeś do rywala, więc gwiżdżą przez cały mecz.':games+' w tych barwach. Dawni koledzy ustawiają się w szpaler i klaszczą.'} ${end}`,
  scene:{type:'back',who,mates,hostile,club:s.club,button:hostile?'Do autokaru':'Dziękuję'}};
}
// Special edition for the one night the whole world talks about.
const NUMBER_WORDS={3:'Trzy',4:'Cztery',5:'Pięć',6:'Sześć',7:'Siedem'};
function nightTitle(n){
 if(n.g===3)return 'Hat-trick życia!';
 if(n.g>3)return (NUMBER_WORDS[n.g]||n.g)+(n.g>4?' goli!':' gole!');
 if(n.g&&n.a&&n.g+n.a>2)return 'Wszystko przez jednego!';
 if(n.a>2)return (NUMBER_WORDS[n.a]||n.a)+(n.a>4?' asyst!':' asysty!');
 if(G.p.pos==='GK')return 'Mur!';
 if(G.p.pos==='DEF')return 'Skała!';
 return 'Noc geniusza!';
}
const nightPlace=label=>{const [cup,stage]=label.split(' — ');return stage&&stage.startsWith('grupa')?cup+', faza grupowa':stage?cup+', '+stage.toLowerCase():label.replace(' 🔥 DERBY',', derby').replace('Kolejka','liga, kolejka');};
function nightWindow(c){
 const n=c.night,own=n.club==='Polska'?'Polska':n.club,numbers=[n.g?goalCount(n.g):'',n.a?'Asysty: '+n.a:'',n.saves?'Obrony: '+n.saves:'',n.cs&&/DEF|GK/.test(G.p.pos)?'Czyste konto':''].filter(Boolean).join(' · ');
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage nightPage"><header>Piłkarski Kurier</header><small>Wydanie specjalne</small><h2>${nightTitle(n)}</h2>
 <div class=nightShot>${photoTag(person(G.p.name,{you:true,year:n.y,pos:G.p.pos,club:n.club}),'photo',G.p.name)}<b class=nightMark>${n.r.toFixed(1).replace('.',',')}</b></div>
 <p class=nightScore><b>${esc(own)} ${n.gf}:${n.ga} ${esc(n.opp)}</b>${n.pen?' po karnych':''}<span>${esc(nightPlace(n.label))}</span></p>
 <p>${esc(withNick(G.p.name,G.p.nick))} gra mecz, który będą puszczać w telewizji za trzydzieści lat.${numbers?' <b>'+numbers+'</b>.':''}</p><button class=btn data-a=cel>Do albumu</button></div></div>`;
}
const goalCount=n=>n+' '+goalWord(n);
// Friends from the room who won a cup in the same club. Everyone stores the same line-up.
const roomMe=()=>({name:G.S.myClubName||G.p.name,pos:G.p.pos,num:shirtNumber(G.p),you:true,cut:cutAt(G.year)?.s});
function roomMate(m){
 const names=G.S.roomNames||{},uid=Object.keys(names).find(id=>names[id]===m.name),x=[...MP.wl,...MP.finished].find(p=>p.uid===uid||p.name===m.name);
 return {name:m.name,uid:x?.uid||uid,pos:m.pos,num:cleanNumber(x?.num)||NUMBER_BY_POS[m.pos],cut:x?.cut};
}
function takeTeamPhoto(sum){
 const S=G.S;if(!G.wcode||!S?.mates?.length)return;
 const cup=S.eu?.won?S.eu.name:S.cup?.won?S.cup.name:null;if(!cup)return;
 const people=[roomMe(),...S.mates.map(roomMate)].map(({name,pos,num,cut})=>({name,pos,num,...(cut?{cut}:{})})).sort((p,q)=>p.name<q.name?-1:1).slice(0,6);
 sum.teamPhoto={y:sum.y,club:sum.club,label:cup,people};
 G.teamPhotos=[...(G.teamPhotos||[]),sum.teamPhoto].slice(-12);
}
function teamPhoto(t){
 const key=['druzyna',t.y,t.club,t.label,...t.people.map(p=>p.name+p.num+(p.cut||''))].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 cv.width=480;cv.height=330;const r=seeded(key),[a,b]=t.stars?STAR_KIT.colors:clubColors(t.club),g=x.createLinearGradient(0,0,0,220);g.addColorStop(0,'#0b1428');g.addColorStop(1,`rgb(${clubGlow([a,b]).map(v=>v*.4+14|0)})`);x.fillStyle=g;x.fillRect(0,0,480,330);
 for(let i=0;i<800;i++){x.fillStyle=r()<.5?a:r()<.5?b:'#e4e8f0';x.globalAlpha=.25+r()*.5;x.beginPath();x.arc(r()*480,14+r()*190,1.8+r()*2,0,7);x.fill();}x.globalAlpha=1;x.fillStyle='#1c6b47';x.fillRect(0,206,480,124);x.fillStyle='#ffffff55';x.fillRect(0,218,480,3);
 const n=t.people.length,lines=n>6?2:1,s=lines>1?.82:Math.min(1.12,1.25-n*.06),look=p=>t.stars?starPerson(p):person(p.name,{you:p.name===G.p.name,pos:p.pos,club:t.club,num:p.num,cut:p.cut||null});
 for(let line=lines-1;line>=0;line--){const row=t.people.filter((_,i)=>i%lines===line),gap=Math.min(118,430/row.length);row.forEach((p,i)=>{x.save();x.translate(240+(i-(row.length-1)/2)*gap,(line?268:316)-142*s);x.scale(s,s);drawFigure(x,look(p),{turn:1,cheer:t.lost?.2:i%2?1:.8});x.restore();});}
 if(!t.lost)for(let i=0;i<90;i++){x.save();x.translate(r()*480,r()*330);x.rotate(r()*6);x.fillStyle=[a,b,'#ffd766'][i%3];x.fillRect(-4,-2,8,4);x.restore();}
 const url=cv.toDataURL('image/jpeg',.88);PHOTOS.set(key,url);return url;
}
function nickWindow(c){
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage"><header>Piłkarski Kurier</header><small>Tylko u nas</small><h2>„${esc(c.nick)}”</h2>${photoTag(selfPerson(),'photo',G.p.name)}<p>Tak od dziś piszemy o zawodniku klubu ${esc(clubOf().name)}. ${esc(withNick(G.p.name,c.nick))}. Przyznajcie, brzmi nieźle.</p><button class=btn data-a=cel>Podoba mi się</button></div></div>`;
}
const soldList=sold=>sold.length?`<ul class=soldList>${sold.map(x=>`<li><b>${esc(x.name)}</b> → ${esc(x.to)}</li>`).join('')}</ul>`:'';
function fallWindow(c){
 const f=c.fall,who=f.people.map(esc).join(' i ');
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage fallPage"><header>Piłkarski Kurier</header><small>Z ostatniej chwili</small><h2>${esc(f.club)} bankrutuje</h2>
 <p>Klub będzie osłabiony przez trzy sezony i nikogo nie kupi.${f.sold.length?' Na wylocie są jego najlepsi piłkarze:':''}</p>${soldList(f.sold)}
 ${who?`<p>${f.people.length>1?'Grają tam':'Gra tam'} <b>${who}</b>. ${f.people.length>1?'Jeśli ktoś z nich':'Jeśli'} uratuje klub, wróci on do siły.</p>`:''}<button class=btn data-a=cel>Czytam dalej</button></div></div>`;
}
const EURO_NAME={CL:'Ligi Mistrzów',EL:'Ligi Europy',ECL:'Ligi Konferencji'};
const penaltyText=s=>s.ban?'Wylatuje z '+EURO_NAME[s.ban]+' na cały następny sezon.':'Następny sezon zaczyna z karą: minus '+s.points+' punktów.';
function scandalWindow(c){
 const s=c.scandal,who=s.people.map(esc).join(' i ');
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage fallPage"><header>Piłkarski Kurier</header><small>Skandal</small><h2>${esc(s.club)} przyłapany!</h2>
 <p>Śledczy znaleźli ${esc(s.about)}. ${penaltyText(s)}</p>${who?`<p>${s.people.length>1?'Grają tam':'Gra tam'} <b>${who}</b>. Zostać czy uciekać?</p>`:''}<button class=btn data-a=cel>Czytam dalej</button></div></div>`;
}
function probeWindow(){
 const s=G.scandal,C=clubOf(),away=G.offers.some(o=>o.cid!==G.cid);
 return `<div class=ov data-keep=probe><div class="bx crisisBox"><div class=big>🚨</div><h2>Skandal w Twoim klubie</h2><p>${esc(C.name)} wpadł przez ${esc(s.about)}. ${penaltyText(s)}</p>
 <div class=pathPick><button data-a=probe data-k=stay><i>🤝</i><span><b>Zostaję</b><small>Kibice to docenią. Jeśli mimo kary wykonacie cel zarządu, trafi to do Twojej gabloty.</small></span></button>
 <button data-a=probe data-k=leave ${away?'':'disabled'}><i>🚪</i><span><b>Uciekam</b><small>${away?'Wybierasz nowy klub. Część fanów będzie miała żal.':'Na razie nikt inny Cię nie chce.'}</small></span></button></div></div></div>`;
}
// Shirts retired by clubs from this room. The original owner keeps the number for ever.
const retiredShirts=club=>[...MP.results,...MP.finished].filter(x=>x.uid!==MP.uid&&x.shirt?.club===club&&cleanNumber(x.shirt.number)).map(x=>({number:x.shirt.number,name:x.name}));
function numberClash(){
 if(!G?.wcode||G.phase!=='hub'||G.p.clubNum)return null;
 return retiredShirts(clubOf().name).find(x=>x.number===ownNumber(G.p))||null;
}
const usedNumbers=()=>[...new Set([ownNumber(G.p),...retiredShirts(clubOf().name).map(x=>x.number),...MP.wl.filter(x=>x.uid!==MP.uid).flatMap(numbersOf)])];
function clashWindow(){
 const x=numberClash(),used=usedNumbers(),free=[...SHIRT_NUMBERS[G.p.pos],7,8,11,17,21,77,99].filter((n,i,l)=>l.indexOf(n)===i&&!used.includes(n)).slice(0,6);
 return `<div class=ov data-keep=clash><div class="bx clashBox"><h2>Numer ${x.number} jest zastrzeżony</h2><p>W klubie ${esc(clubOf().name)} na zawsze należy do gracza ${esc(x.name)}. Wybierz inny numer na czas gry w tym klubie. Gdy odejdziesz, wrócisz do swojego.</p>
 <div class=numberChips>${free.map(n=>`<button data-a=clubnum data-n=${n}>${n}</button>`).join('')}</div></div></div>`;
}
async function takeClubNumber(n){
 const x=numberClash();if(!x||!cleanNumber(n)||usedNumbers().includes(n))return;
 const club=clubOf().name,game=G;
 try{
  if(MP.db?.claimNumber&&!await MP.db.claimNumber(G.wcode,n,MP.uid,MP.finished.map(p=>p.uid))){lobbyNotice('Numer '+n+' ktoś właśnie zajął. Wybierz inny.');render();return;}
 }catch{lobbyNotice('Brak połączenia. Spróbuj jeszcze raz.');render();return;}
 if(G!==game||clubOf().name!==club)return;
 G.p.clubNum=n;(G.p.clubNums??={})[club]=n;save();mpPublish();
 if(UI.recordPaid){UI.celeb.push(paidScene(UI.recordPaid));UI.recordPaid=null;}
 if(UI.welcomeFrom){welcomeScene(UI.welcomeFrom);UI.welcomeFrom=null;}
 render();
}
function crisisWindow(){
 const C=clubOf(),rich=G.p.money>=CRISIS_COST,sold=openFall(G,C.name)?.sold||[];
 return `<div class=ov data-keep=crisis><div class="bx crisisBox"><div class=big>🏚️</div><h2>${esc(C.name)} bankrutuje</h2><p>Prezes gasi światło w gabinecie. Pensji nie będzie, a kibice zbierają pieniądze do puszek.${sold.length?' Na wylocie są:':''}</p>${soldList(sold)}
 <div class=pathPick><button data-a=crisis data-k=stay><i>❤️</i><span><b>Zostaję za grosze</b><small>Jak Buffon i Del Piero w Juventusie. Sezon za 10% pensji, a jeśli wykonasz cel zarządu, uratujesz klub.</small></span></button>
 <button data-a=crisis data-k=pay ${rich?'':'disabled'}><i>💰</i><span><b>Spłacam długi</b><small>${rich?'Oddajesz połowę majątku: '+walletE(Math.round(G.p.money/2))+'. Klub wraca do siły, a gwiazdy zostają.':'Potrzebujesz co najmniej '+walletE(CRISIS_COST)+'.'}</small></span></button>
 <button data-a=crisis data-k=leave><i>🚪</i><span><b>Odchodzę</b><small>Szukasz nowego klubu. Część fanów poczuje się zawiedziona.</small></span></button></div></div></div>`;
}
function numberPicker(){
 const c=UI.cr,taken=c.taken||[],best=[NUMBER_BY_POS[c.pos],7,10,11,8,99].filter((n,i,l)=>l.indexOf(n)===i);
 const who=person(c.name||'Twoje nazwisko',{you:false,pos:c.pos,club:c.town||'Start',num:c.num});
 return `<div class="card numberCard"><p class=mut>Numer na koszulce. Zostaje z Tobą na całą karierę.</p><div class=numberRow>${photoTag(who,'back','Koszulka z numerem '+c.num)}<div>
 <div class=numberChips>${best.map(n=>`<button data-a=num data-n=${n} aria-pressed="${n===c.num}" ${taken.includes(n)?'disabled':''}>${n}</button>`).join('')}</div>
 <label>Inny numer <select data-a=numsel>${Array.from({length:99},(_,i)=>i+1).map(n=>`<option value=${n} ${n===c.num?'selected':''} ${taken.includes(n)?'disabled':''}>${n}${taken.includes(n)?' (zajęty)':''}</option>`).join('')}</select></label></div></div></div>`;
}
function planMeter(matches){
 const plan=seasonPlan(G);
 if(!plan||G.p.age>=33)return '';
 const [id,label]=chosenPlan(G,plan),goal=SEASON_GOALS[id];
 const value=planProgress(id,matches),done=value>=goal.target;
 return `<div class="seasonMeter ${done?'met':''}"><div><b>🎯 Cel ${label.toLowerCase()}</b><strong>${value} / ${goal.target}</strong></div>
 <p>${goal.text}</p><div class=pg><u style="width:${Math.min(100,100*value/goal.target)}%"></u></div>
 <small>${done?'✓ Cel osiągnięty':'Nagroda'} · ${goal.prize}</small></div>`;
}
function planCard(){
 const plan=seasonPlan(G);
 if(!plan)return '';
 const veteran=G.p.age>=33,selected=veteran?null:chosenPlan(G,plan)[0];
 return `<div class=seasonPlan><h3>${plan.stage}</h3>
 ${veteran?`<p class=mut>${plan.description}</p>`:''}
 <div class=seg>${plan.options.map(([id,text])=>`<button data-a=plan data-k="${id}" class="${selected===id?'on':''}" aria-pressed="${selected===id}">${text}</button>`).join('')}</div>
 ${veteran?'':planMeter([])}</div>`;
}
function needsVeteran(){return G.p.age>=33&&G.p.age<45&&!G.p.veteranSkill;}
function preseasonChoice(){
 if(G.p.age>=DANCE_AGE&&!G.dance)return 'Ostatni taniec';
 if(needsVeteran())return 'Wybierz ochronę weterana';
 if(G.scoutChoice==null&&scoutTrigger(G))return '📞 Odbierz telefon od agenta';
 return '';
}
// Available at any age once there is a season to look back on.
function retireControl(){
 if(!G.hist.length)return '';
 if(!UI.quit)return '<button class="btn s" data-a=quit>Zakończ karierę</button>';
 return `<div class=quitAsk><b>Zakończyć karierę w wieku ${G.p.age} lat?</b>
 <p class=mut>Zobaczysz podsumowanie i mecz pożegnalny. Nie da się tego cofnąć.</p>
 <div class=row><button class="btn s" data-a=stay>Gram dalej</button><button class="btn s quitYes" data-a=retire>Tak, kończę</button></div></div>`;
}
const careerIcons={
 sliders:'M3 7h9m6 0h3M3 17h3m6 0h9M12 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 next:'M9 5l7 7-7 7', arrow:'M4 12h16m-7-7 7 7-7 7',down:'M5 9l7 7 7-7',
 play:'M6 4l13 8-13 8Z',skip:'M4 5l10 7L4 19zm14 0v14',
 bag:'M4 7h16l1 14H3L4 7zm5 2V6a3 3 0 0 1 6 0v3',
 book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 15h15M9 3v15m4-11h3',
 dance:'M12 3a2 2 0 1 0 .01 0M3 5l5 5h8l5-5M9 10v5l-3 6m9-11v5l3 6m-9-6h6',
 compare:'M3 7h17l-4-4M21 17H4l4 4',goal:'M20 11a8.5 8.5 0 1 1-7-7M15 12a3.5 3.5 0 1 1-3-3m0 3 9-9m-4 4h4m-4 0V3',
 cup:'M6 3h12v5c0 11-12 11-12 0zm0 2H2c0 5 1 7 6 7m10-7h4c0 5-1 7-6 7m-4 4v5m-5 0h10',
 up:'M3 17l6-6 4 4 8-10m-7 0h7v7',
 duel:'M3 3l4 1 12 16m-4-2 4-4m-9-2L3 5zM21 3l-4 1-3 4m7-5v3l-5 5M5 20l5-6m-6 0 5 5',
 star:'M12 2l3 6.5 7 .9-5.3 5 1.4 7-6.1-3.5-6.1 3.5 1.4-7-5.3-5 7-.9Z',
 check:'M4 12l5 5L20 6', career:'M4 20v-6h3v6zm7 0V9h3v11zm7 0V4h3v16z',
 user:'M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0z',
 wallet:'M20 8V5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h15V9H5L3 7m18 6h-5a2 2 0 1 0 0 4h5z',
 clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
 file:'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4',
 ball:'M12 2a10 10 0 1 0 .01 0M12 8l4 3-1.6 4.5H9.6L8 11zM12 8V3M8 11 3 9m18 0-5 2m-6 5-3 4m7-4 3 4'
};
const ic=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${careerIcons[k]}"/></svg>`;
const careerCrest=(c,s)=>`<img class="emblem" width="${s}" height="${s}" src="${crestImage(c)}" alt="">`;
const careerFigures=items=>`<div class="figures">${items.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
const careerMeter=(v,all)=>`<div class="meter"><div style="width:${Math.min(100,v/Math.max(1,all)*100)}%"></div></div>`;
const line=(k,title,val,cl='')=>`<button class="lineitem">${ic(k)}<strong>${title}</strong><b class="${cl}">${val}</b>${ic('down',16)}</button>`;
// Shared career panels. Keep actions and saved preferences in the existing game handlers.
function musicButton(compact=false){
 const on=musicOn(),text=on?'Wycisz muzykę':'Włącz muzykę';
 return `<button class="soundQuick" data-a=musicQuick type=button aria-label="Muzyka w tle" title="${text}" aria-pressed="${on}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="volumeWave" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="volumeX" d="M16 9l6 6m0-6-6 6"/></svg>${compact?'':text}</button>`;
}
function toggleMusic(){
 writePref('-muzyka',musicOn()?0:1);
 musicOn()?startMusic():stopMusic();
 const btn=app.querySelector('[data-a=musicQuick]');
 if(btn){
  const compact=!!btn.closest('.identity');
  btn.outerHTML=musicButton(compact);
  app.querySelector('[data-a=musicQuick]')?.focus({preventScroll:true});
 }
}
function careerFold(icon,title,value,content,color='',extra=''){
 return `<details class="fold ${extra}"><summary class="lineitem">${ic(icon)}<strong>${title}</strong><b class="${color}">${value}</b>${ic('down',16)}</summary><div class="foldBody">${content}</div></details>`;
}
function careerGoal(matches){
 const plan=seasonPlan(G);
 if(!plan)return '';
 if(G.p.age>=33)return matches?'':planCard();
 const [chosen,label]=chosenPlan(G,plan),goal=SEASON_GOALS[chosen],value=planProgress(chosen,matches||[]);
 const progress=`<strong>${value} / ${goal.target}</strong>`,prize=`<div class="goalPrize">${ic('cup',17)} ${value>=goal.target?'Cel osiągnięty':'Nagroda'} <b>${goal.prize}</b></div>`;
 if(matches)return `<details class="pane formgoal"><summary><div class="hflex">${ic('goal')}<strong>Cel ${label.toLowerCase()}</strong>${progress}${ic('down',17)}</div>${careerMeter(value,goal.target)}<div class=sub>${goal.text}</div></summary>${prize}</details>`;
 return `<div class="goalhead">${ic('goal')} ${plan.stage.replace(/^🎯\s*/, '')}</div>
 <div class="switches">${plan.options.map(([id,text])=>`<button data-a=plan data-k="${id}" class="${chosen===id?'chosen':''}" aria-pressed="${chosen===id}">${text}</button>`).join('')}</div>
 <div class="objective"><div>${goal.text}</div>${progress}</div>${careerMeter(value,goal.target)}${prize}`;
}
function hub(){
 const C=clubOf(),L=LGBY[C.lg],P=G.p,rank=G.clubs.filter(c=>c.lg===L.id).sort((a,b)=>b.s0-a.s0).findIndex(c=>c.id===C.id)+1;
 const role=promisedRole(G,C.id,P.age,roleOf(P,C)),wait=preseasonChoice()?null:mpWait();
 const extra=`${hairButton()}${G.wcode&&(G.wager&&!G.wager.hair||moneyInvites().length)?`<button class="btn s" data-a=wOpen>🎲 ${G.wager?'Zakład z '+esc(G.wager.name):'Zaproszenie do zakładu'} · Kasyno</button>`:''}${originCard()}${typeof townCard!=='undefined'?townCard():''}${danceBanner()}${typeof wallCard==='function'?wallCard():''}${moveLine()}${recordLine([])}${curseLine()}${secretCard()}${scoutReport(selectedScout(G),[])}${primeCard(G.primeGoal)}`;
 const links=[['bag','Sklep i kasyno','shop'],['book','Album zadań','tasksopen'],...myFest()?[]:[['dance','Cieszynka','fest']],['compare','Porównaj','cmp']];
 return `${waitBanner()}<section class="careerUI hubView"><div class="layout">
 <section class="profile pane"><div class="identity"><div class="portrait">${photoTag(person(P.name,{you:true}),'face')}<b aria-label="Ocena ${P.ovr}">${P.ovr}</b></div>
 <div class="bio"><div class="label">${POS[P.pos].n} · ${P.age} ${P.age>20&&[2,3,4].includes(P.age%10)?'lata':'lat'}</div><div class="big">${esc(withNick(P.name,P.nick))}</div><div class="clubname">${careerCrest(C.name,25)}${esc(C.name)} <span>· nr ${shirtNumber(P)}</span> · ${esc(role)}</div></div>
 ${gearButton()}${musicButton(true)}</div>
 ${careerFigures([[fmtV(valOf(P)),'Wartość'],[fmtE(P.money),'Na koncie'],[(P.fans||0).toLocaleString('pl-PL'),'Fanów']])}${hubPicks()}</section>
 <section class="prepare pane"><details><summary class="yearrow"><div><div class="big">Sezon ${sy(G.year)}</div><div class="sub">${L.n} · ${2*(L.sz-1)} kolejek · siła klubu ${rank}. w lidze</div></div>${ic('down',18)}</summary>
 <div class="foldBody">${flag(L.c)} ${esc(C.name)}${stayLine()}${groundName(C.name)}${L.t>=8?'<p>Puchary europejskie możliwe</p>':''}</div></details>
 ${careerGoal()}</section>
 <div class="rivalSlot">${friendCards()}</div>
 <div class="shortcuts">${typeof nyeStrip==='function'?nyeStrip():''}${links.map(([k,t,a])=>`<button data-a=${a}>${ic(k)}${t}</button>`).join('')}</div>
 <div class="career pane">${careerFold('career','Moja kariera','Mecze · '+P.cs.m,traitBadges(P)+profileExtras()+stats()+albumRow())}</div>
 </div>${extra?`<div class=careerExtras>${extra}</div>`:''}
 ${UI.cmp?`<div class=careerCompare>${cmpCard()}</div>`:''}
 ${UI.quit?retireControl():`<template id="retireChoice">${retireControl()}</template>`}
 <div class="action"><button class="btn" data-a=play ${needsVeteran()?'disabled':''}>${preseasonChoice()||(wait?'⏳ Czekasz na '+esc(wait.name.replace(/ 👤$/,''))+' · '+cd(wait.end)+' s':ic('play',18)+'Zagraj sezon')}</button></div></section>`;
}
function resultRow(m,key,S){
 const out=m.pen?(m.pen==='k+'?'Z':'P'):m.gf>m.ga?'Z':m.gf<m.ga?'P':'R';
 const label={R:'Remis',P:'Porażka',Z:'Zwycięstwo'}[out],goal=m.g?`<b>${ic('ball',15)} ${m.g===1?'Gol':'Gole · '+m.g}${m.goalMinutes?.length?' ('+m.goalMinutes.join('′, ')+'′)':''}</b>`:'';
 const extra=playReport(m)+mateGoals(m)+(m.min?sigNote(m):'');
 const status=m.inj?'🩹 '+esc(S.inj?.name||'Kontuzja'):m.min?`${m.min} min ${goal}${m.a?' · Asysty '+m.a:''}${G.p.pos==='GK'?' · Obrony '+(m.saves||0)+(m.cs?' · Czyste konto':''):''}${m.style?' ⚡':''}`:'Nie grasz';
 const tag=extra?'summary':'div',row=`<${tag} class="result ${out}"><span class="badge" aria-label="${label}">${out}</span><div class="resultcopy">
 <div class="sub">${m.back==='ovation'?'👏 Szpaler dla Ciebie · ':m.whistles?'📢 Gwizdy trybun · ':''}${esc(m.label)}</div>
 <div class="teams">${esc(m.hn||m.me)} <b>${m.gh??m.gf}:${m.ga2??m.ga}</b> ${esc(m.an||m.opp)}${m.pen?' (karne)':''}</div>
 <div class="pitchtime">${status}</div></div><b class="grade ${m.g?'best':''}">${m.min?m.r.toFixed(1).replace('.',','):'–'}</b>${extra?ic('down',15):''}</${tag}>`;
 return extra?`<details data-k=${key}>${row}<div class=foldBody>${extra}</div></details>`:`<article data-k=${key}>${row}</article>`;
}
function playScr(){
 const S=G.S,C=clubOf(),ms=S.m,i=UI.play.i,played=ms.slice(0,i),vis=played.slice(-9).reverse();
 let g=0,a=0,r=0,n=0,saves=0,cs=0;
 for(const m of played){g+=m.g;a+=m.a;saves+=m.saves||0;cs+=Number(!!m.cs);if(m.min){r+=m.r;n++;}}
 return `<section class="careerUI seasonView"><section class="pane formhead"><div class="hflex">${careerCrest(C.name,48)}<div><div class="label">Sezon ${sy(S.year)}</div><div class="big">${esc(C.name)}</div></div><button data-a=cmp class="ghost">${ic('compare',18)} Porównaj</button></div>
 ${careerMeter(i,ms.length)}${careerFigures([[i+'<span>/'+ms.length+'</span>','Mecze'],...ownNumbers(G.p.pos,{g,a,saves,cs}),[n?(r/n).toFixed(1).replace('.',','):'–','Śr. ocena']])}</section>
 ${danceBanner(played)}${typeof wallCard==='function'?wallCard(played):''}${curseLine()}${recordLine(played)}${careerGoal(played)}${scoutReport(S.scout,played)}${primeCard(G.primeGoal,played)}${UI.cmp?`<div class=careerCompare>${cmpCard()}</div>`:''}
 <div class="resultshead"><strong>Ostatnie mecze</strong><span>Twoja ocena</span></div>
 <section class="pane scores">${vis.map((m,j)=>resultRow(m,i-j,S)).join('')||'<p class=mut>Gwizdek rozpoczyna sezon…</p>'}</section>
 <div class="action">${i<ms.length?`<button class=btn data-a=skip>${ic('skip')} Pomiń do końca sezonu</button>`:'<button class=btn data-a=sum>Podsumowanie sezonu →</button>'}</div></section>`;
}

// Keep a reference to the offer, never a sorted index. Two variants can belong to the same club.
function offerOverview(pools,fav){
 const priority=o=>4*!!o.saga+2*!!o.war+Number(!o.stay&&fav.includes(o.cid));
 const sorted=G.offers.map((o,i)=>({o,i,rank:o.stay?-1:fav.indexOf(o.cid),record:beatsRecord(G,o)}))
 .sort((a,b)=>priority(b.o)-priority(a.o)||Number(b.record)-Number(a.record));
 if(!sorted.length)return '<p class=mut>Brak ofert</p>';
 if(typeof epicLoad!=='undefined'&&typeof fetch!=='undefined'&&musicOn()&&sorted.some(x=>x.record))epicLoad();
 const rows=sorted.map(({o,i,rank,record})=>{
  const c=G.clubs[o.cid],rare=record||rank>=0,selected=UI.offerFocus===o;
  const league=LGBY[c.lg],move=o.stay?`<span class="mv eq"><b>${o.extend?'Przedłużenie':'Twój klub'}</b></span>`:lgMove(o.cid);
  const highlight=record?`Pobijesz rekord świata · ${mln(transferFee(G,o))}`:rank>=0?'Faworyt Ligi Mistrzów':'';
  const terms=offerCard(o,i,pools,fav);
  return `<article class="bidGroup${selected?' expanded':''}"><button class="bid pane ${selected?'selected':''} ${rare?'rareOffer rare':''} ${rank>=0?'favOffer clStar':''} ${record?'worldStar':''}" data-a=offerView data-i=${i} aria-expanded="${selected}">
  ${rare?`<img alt="" class="specialBg" src="${transferSky(record?'record':'fav',c.name)}">${!record?trophyArt('Liga Mistrzów'):''}<span class=rareHead>${highlight}</span>`:''}
  <span class=bidInfo>${careerCrest(c.name,44)}
  <span class=clubcopy><strong>${esc(c.name)}</strong><span>${flag(league.c)} ${esc(league.n)}</span></span>
  <span class=pay><b>${fmtE(o.sal)}</b><span>${o.yrs} ${o.yrs===1?'rok':'lata'}</span></span></span>
  ${bidFacts(c,pools)}
  <span class=bidTags>${move}${roleTag(o.role)}<span class=bidToggle>${ic('down',18)}</span></span>
  ${o.tip||G.assistantClub===c.id?`<span class=tipText>${assistantLabel()}</span>`:''}</button>
  ${selected?terms:`<template>${terms}</template>`}</article>`;
 }).join('');
 const list=`<div class="offhead"><div class=label>Sezon ${sy(G.year+1)}</div><div class=big>Okno transferowe</div></div>
 ${G.offerNote?`<p class="card offerNote">${esc(G.offerNote)}</p>`:''}
 ${!G.asstUsed&&G.offers.length>1?`<button class="advisor pane" data-a=asst>${ic('user')} Zapytaj asystenta <span>raz w karierze</span>${ic('next',16)}</button>`:''}
 ${warCard()}<div class=tablehead><span>Klub i liga</span><span>Pensja za sezon</span></div><section class=bids>${rows}</section>`;
 return `<section class="careerUI offersView">${list}</section>`;
}
function offerScene(record,rank,c,o){
 if(!record&&rank<0)return '';
 return `<div class="specialHero"><img class=sceneSpecial alt="" src="${transferSky(record?'record':'fav',c.name)}">
 <div class=specialArt>${record?'':`<div class=trophyPair>${trophyArt('Liga Mistrzów')}${careerCrest(c.name,92)}</div>`}</div>
 <div class=specialIntro><div class=auraTitle>${record?'Możesz pobić rekord świata':'Faworyt Ligi Mistrzów'}</div>
 ${record?`<div class=amountGold>${mln(transferFee(G,o))}</div><div class=specialCopy>Obecny rekord · ${mln(transferRecords(G,G.year+1).at(-1).fee)}</div>`:`<div class=specialName>${esc(c.name)}</div><div class=specialCopy>${favouriteStrength(rank)}</div>`}</div></div>`;
}
function favouriteStrength(rank){
 return ['Najsilniejszy klub','Drugi najsilniejszy klub','Trzeci najsilniejszy klub'][rank]+' w rozgrywkach';
}
const ourGoal=(L,e)=>(e.side==='h')===L.meHome;
function liveEvents(L){
 let h=0,a=0;const rows=(L.chances||[]).filter(c=>c.min<=L.min).map(c=>[c.min,chanceRow(c)]);
 return [...L.ev.slice(0,L.shown).map(e=>{
  const denied=e.checked&&e.review==='denied';
  if(!denied){if(e.side==='h')h++;else a++;}
  const who=esc(e.who);
  return [e.min,`<div class="event ${ourGoal(L,e)?'ourGoal':'theirGoal'} ${e.side==='a'?'right':''} ${denied?'noGoal':''}">
  <div class=scorer><strong>${denied?'<s>'+who+'</s>':who}</strong><div>${ic('ball',16)} ${h}:${a}</div>${e.as?`<small>Asysta · ${esc(e.as)}</small>`:''}${e.sig?`<small>✨ ${esc(sigLabel())}</small>`:''}${e.checked?`<small>VAR · gol ${denied?'anulowany':'uznany'}</small>`:''}</div>
  <b>${e.min}′</b></div>`];
 }),...rows].sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join('');
}

function matchSky(){
 if(!window.innerWidth||!document.createElement)return '';
 const W=Math.min(1920,innerWidth),H=innerWidth<850?343:365;
 if(UI.sky?.w===W)return UI.sky.img;
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d');cv.width=W*2;cv.height=H*2;ctx.scale(2,2);
 const rnd=seeded('trybuny');
 const sky=ctx.createLinearGradient(0,0,0,H);
 [[0,'#06101c'],[.46,'#103a49'],[.79,'#196267'],[1,'#0c252c']].forEach(([p,c])=>sky.addColorStop(p,c));
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 const path=(coords,col,stroke=false,width=1)=>{ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(stroke){ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}};
 const bowl=(x,y,n=43)=>y-n*Math.pow((x-W/2)/(W/2),2);
 const layer=(y,n,c)=>{ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,y-n);ctx.quadraticCurveTo(W/2,y+n,W,y-n);ctx.lineTo(W,H);ctx.fillStyle=c;ctx.fill()};
 layer(209,46,'#0a1c2a');layer(213,46,'#367077');layer(215,46,'#0a1e2c');
 for(let i=0;i<Math.round(W*3.1);i++){
  const x=rnd()*W,y=rnd()*51+215;
  ctx.fillStyle=['#7bbfd4','#329eda','#c5fddf','#e3edf8','#fff3b1'][Math.floor(rnd()*5)];
  ctx.globalAlpha=rnd()*.55+.08;ctx.fillRect(x,bowl(x,y,46-(y-215)*.55),rnd()*2+.4,rnd()*1.5+.7);
 }
 ctx.globalAlpha=1;
 layer(238,32,'#39616b66');layer(240,32,'#08162244');layer(265,18,'#0f2231');layer(269,17,'#41b29885');layer(272,17,'#071a27');
 for(const sign of [-1,1]){
  const x=sign===-1?W*.065:W*.935,y=H*.21;
  ctx.save();ctx.translate(x,y);ctx.rotate(sign*-.26);
  ctx.strokeStyle='#7393ab50';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-sign*23,100);ctx.stroke();
  const glow=ctx.createRadialGradient(0,0,4,0,0,117);glow.addColorStop(0,'#e1ffffc9');glow.addColorStop(.24,'#9bdeee42');glow.addColorStop(1,'#45e7da00');ctx.fillStyle=glow;ctx.fillRect(-120,-120,240,240);
  ctx.fillStyle='#fcffffda';ctx.shadowColor='white';ctx.shadowBlur=8;
  for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++)ctx.fillRect(i*5,j*5,3.8,3.5);
  ctx.restore();
  path([[x-22,y],[x+22,y],[x-sign*180,242],[x-sign*35,233]],'#cbffff09');
 }
 const turf=ctx.createLinearGradient(0,272,0,H);turf.addColorStop(0,'#176250');turf.addColorStop(1,'#081523');ctx.fillStyle=turf;ctx.fillRect(0,272,W,100);
 for(let i=-10;i<10;i+=2){const z=W/16;path([[W/2+i*z,272],[W/2+(i+1)*z,272],[W/2+(i+1)*z*1.95,H],[W/2+i*z*1.95,H]],'#a1ffcf0a')}
 path([[0,284],[W,284]],'#d9ffec60',true);path([[W/2,284],[W/2,H]],'#d9ffec60',true);ctx.beginPath();ctx.ellipse(W/2,306,Math.min(130,W*.18),15,0,0,Math.PI*2);ctx.strokeStyle='#d9ffec50';ctx.stroke();
 const dim=ctx.createRadialGradient(W/2,135,13,W/2,135,Math.min(370,W*.48));dim.addColorStop(0,'#041120a8');dim.addColorStop(.55,'#03142570');dim.addColorStop(1,'#03142508');ctx.fillStyle=dim;ctx.fillRect(0,0,W,H);
 const fade=ctx.createLinearGradient(0,230,0,H);fade.addColorStop(0,'#07142100');fade.addColorStop(1,'#071421');ctx.fillStyle=fade;ctx.fillRect(0,230,W,H);
 const img=`<img alt="" class="stadium" src="${cv.toDataURL('image/webp',.94)}">`;
 UI.sky={w:W,img};return img;
};
function transferSky(kind,club){
 const fav=kind==='fav',H=412,W=390;
 return memoryImage('transfer|'+kind+'|'+(fav?'':club),W,H,1.5,x=>{
 const r=seeded('aura-'+kind);
 const sky=x.createLinearGradient(0,0,0,H);
 (fav?['#060e22','#142b69','#3056b2','#682f9a','#0d1738','#071420','#071420']:['#0b1325','#33204f','#a44754','#ffae54','#461e41','#101b2c','#071420']).forEach((col,i)=>sky.addColorStop(i/6,col));
 x.fillStyle=sky;x.fillRect(0,0,W,H);
 const glow=(a,b,d,col)=>{const g=x.createRadialGradient(a,b,0,a,b,d);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=g;x.fillRect(a-d,b-d,d*2,d*2)};
 const line=(a,b,u,v,col,l=1)=>{x.beginPath();x.moveTo(a,b);x.lineTo(u,v);x.strokeStyle=col;x.lineWidth=l;x.stroke()};
 const star=(a,b,d,col)=>{glow(a,b,d*2,col+'77');x.fillStyle=col;x.beginPath();for(let j=0;j<8;j++){const h=j%2?d*.18:d;x.lineTo(a+Math.cos(j*Math.PI/4)*h,b+Math.sin(j*Math.PI/4)*h*1.35)}x.fill()};
 const beam=(a,b,u,v,radius,col)=>{const l=x.createLinearGradient(a,b,u,v);l.addColorStop(0,col);l.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=l;x.beginPath();x.moveTo(a-4,b);x.lineTo(a+4,b);x.lineTo(u+radius,v);x.lineTo(u-radius,v);x.fill()};
 const mid=210;
 glow(195,mid-42,185,fav?'#8acefff0':'#ffb354e0');
 for(let i=0;i<145;i++){
   const a=r()*390,b=r()*mid;
   if(i%20===0)star(a,b,1+r()*3,'#fff6ca');else{x.fillStyle='#fffbca99';x.fillRect(a,b,.5+r(),.5+r())}
 }
 if(fav){
  x.save();x.translate(195,148);x.globalCompositeOperation='screen';
  for(let i=0;i<65;i++){x.rotate(r()*2);x.fillStyle=i%2?'#92bcff13':'#ebf2ff0a';x.beginPath();x.moveTo(-2,0);x.lineTo(120+r()*120,-r()*22);x.lineTo(161,r()*5);x.fill()}
  for(let i=0;i<3;i++){x.beginPath();x.ellipse(0,0,133+i*7,55+i*5,-.33,0,Math.PI*2);x.lineWidth=i===0?1.9:.7;x.strokeStyle=i===0?'#abccffbc':'#bdeeff65';x.stroke()}
  x.restore();star(75,201,8,'#ffffff');star(311,93,7,'#fff4c3');
 }else{
  for(let i=0;i<47;i++){const a=r()*W,b=mid-45+r()*72,w=r()*69+15;x.fillStyle='#ffcf8930';x.fillRect(a,b,w,.4+r()*2)}
  for(let i=0;i<28;i++){
   const a=i*15-8,b=mid+10-r()*38,w=12+r()*16;x.fillStyle='#492b47';x.fillRect(a,b,w,90);if(i%3===0)line(a+6,b,a+6,b-11,'#492b47',2);
   for(let j=0;j<10;j++){x.fillStyle='#ffcca794';x.fillRect(a+r()*w,b+r()*31,1.8,2)}
  }
 }
 const crowdY=235;
 const bowl=(a,b)=>b-39*((a-195)/195)**2;
 for(let a=0;a<390;a++){x.fillStyle='#10192e';x.fillRect(a,bowl(a,crowdY),1.5,145);x.fillStyle=fav?'#68acfc':'#e7a761';x.fillRect(a,bowl(a,crowdY),1.5,2)}
 for(let i=0;i<2350;i++){const a=r()*W,b=bowl(a,crowdY+5+r()*98);x.globalAlpha=.22+r()*.73;x.fillStyle=['#ffffff','#67bbf7','#ffcf81','#6792f4'][i%4];x.fillRect(a,b,.8+r()*2,1.1+r()*1.5);if(i%88===0)star(a,b,3,'#fffde1')}
 x.globalAlpha=1;
 for(const side of [1,-1]){
   const a=195+side*179,b=crowdY-72;
   beam(a,b,a-side*126,b+124,62,'#fffddb80'); glow(a,b,61,'#fffbe6ac');
   x.save();x.translate(a,b);x.rotate(-side*.28);x.fillStyle='#fffef5';for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)x.fillRect(i*4,j*4,3.2,3.2);x.restore();
 }
 if(!fav){
  const a=174,b=137,s=.91;
  beam(a-48,b+23,195,290,85,'#fff6cfc9');
  x.save();x.translate(a,b);x.rotate(-.11);x.scale(s,s);drawHelicopter(x,.804,clubColors(club));glow(164,-34,10,'#fb3636fc');glow(-56,28,21,'#fffcdaad');x.restore();
 }
 for(let i=0;i<(66);i++){
  const a=r()*390,b=54+r()*(205);
  if(a>75&&a<315&&b<(255))continue;
  x.save();x.translate(a,b);x.rotate(Math.PI*r());x.fillStyle=['#ffd05f','#fff3b1','#ffb549','#88cdff'][i%4];x.fillRect(-1,-3,1.5+r()*1.5,2+r()*6);x.restore()
 }
 const fade=x.createLinearGradient(0,193,0,354);fade.addColorStop(0,'#07142000');fade.addColorStop(.4,'#071420d6');fade.addColorStop(1,'#071420');x.fillStyle=fade;x.fillRect(0,193,W,H);
 },'image/webp');
};

function playReport(m){
 const plays=m.plays||m.stops;
 if(!plays?.length)return '';
 const labels={GK:'🧤 Parada',DEF:'🛡️ Blok',ATT:'⚽ Wykończenie',MID:'🎯 Kluczowe podanie'};
 return '<div class=mut>'+plays.map(x=>labels[x.pos]+' · '+esc(x.name)).join(' · ')+'</div>';
}

function sumScr(){const s=G.sum,st=s.st;
 const announced=!s.ballon.pending&&!s.ballon.deferred&&!RV.on;
 const awards=[...s.tro,...s.aw].filter(t=>(announced||!(t.gold||/^Złota Piłka — miejsce/.test(t.t)))&&!(s.raceWait&&SOLO_AWARD.test(t.t)));
 const news=(s.news||[]).filter(n=>announced||!n.startsWith('Złota Piłka trafia do '));
 const earnings=[['Pensja',s.sal0],['Gole i asysty',s.prem],['Reklamy',s.img],['Kontrakt życia',s.deal],['Wyzwanie',s.prime?.bonus],['Cel drużynowy',s.planBonus]];
 const ballot=announced?ballonResults(s.ballon):'';
 const last=G.hist.length-1,showPics=announced&&last>=0&&G.hist[last].m;
 const thumb=showPics?`<span class=thumbs><img src="${cardImage(seasonCard(last))}" alt=""><img src="${coverImage(seasonCover(last))}" alt=""></span>`:ic('book');
 return `<section class="careerUI summaryView seasonRecap">
 ${s.ballon.pending?ballonCard():''}
 <section class="pane seasonPodium"><div class="label">Podsumowanie sezonu ${sy(s.y)}</div><div class="hflex">${careerCrest(s.club,55)}<div><div class="big">${esc(s.club)}</div><div class="sub">${esc(s.lg)} · ${s.row.pts} pkt</div></div><div class="place">${s.pos}.<span> / ${s.sz}</span></div></div>
 <div aria-label="Twoje liczby">${careerFigures([[st.m,'Mecze'],...ownNumbers(G.p.pos,st),[s.avg.toFixed(2).replace('.',','),'Śr. ocena']])}</div>
 ${s.promo||s.rel||s.playoff?`<strong class=${s.rel||s.playoff&&!s.promo&&TOP_OF[s.lgId]?'mi':'pl'}>${divisionResult(s.lgId,s.promo,s.rel,s.playoff)} · ${esc(s.newLg)}</strong>`:''}
 ${s.inj?`<p class=mi style="margin-top:8px">🩹 ${s.inj.name||(s.inj.sv?'Poważna kontuzja':'Kontuzja')} · przerwa na ${s.inj.d} ${s.inj.d===1?'kolejkę':s.inj.d<=4?'kolejki':'kolejek'}</p>`:''}</section>
 <section class="pane progressrows">
 ${careerFold('up','Ocena zawodnika',s.ovr0+' → '+s.ovr1,`<p class=mut style="margin-top:6px">Zmiany umiejętności po sezonie: ${skillsFor(G.p.pos).map(([k,n])=>`${n} ${s.dev[k]>0?'+':''}${s.dev[k]}`).join(' · ')}</p>${st.styleGames?`<p class=pl>⚡ ${st.styleName||'Styl gry'} · mecze z premią do oceny: ${st.styleGames}</p>`:''} ${s.discovery?`<div class=card><h3>🧬 ${s.discovery.first?'Odkrywasz swój talent!':'Rozwijasz talent'}</h3><p>${s.discovery.name} +${s.discovery.delta}</p></div>`:''} ${(s.newTraits||[]).length?`<div class=card><h3>Nowa cecha!</h3>${s.newTraits.map(t=>`<p><span class=bd>${TRAITS[t][0]}</span> ${TRAITS[t][1]}</p>`).join('')}</div>`:''}`,s.ovr1>=s.ovr0?'green':'mi')}
 ${careerFold('star','Punkty do rozdania',s.pts.tot+' pkt',`${s.pts.lines.map(([t,v])=>`<p>${t} <b class="${v>0?'pl':'mi'}" >${v>0?'+':''}${v}</b></p>`).join('')}${s.clinicSaved?`<p class=pl>Prywatna klinika ochroniła ${s.clinicSaved} pkt umiejętności przed spadkiem.</p>`:''}`,'green')}
 ${careerFold('wallet','Zarobki',fmtE(s.sal||0),` ${earnings.filter(([,v],i)=>i<3||v).map(([label,v])=>`<p>${label}<b>${walletE(v||0)}</b></p>`).join('')}
 ${s.serviceCost?`<p>Usługi na ten sezon · opłacone wcześniej <b>${walletE(s.serviceCost)}</b></p>`:''}`,'gold')}
 </section>
  ${danceResult(s.dance)}${upgradeCard(s)}
 ${s.statue?statueCard():''}
 ${s.origin?originCard():''}
 ${s.deal!=null?`<p class=card>💎 Kontrakt życia · ${st.m}/25 występów · ${s.avg.toFixed(2).replace('.',',')}/7,30 · ${s.deal?'+'+fmtE(s.deal):'bez premii'}</p>`:''}
 ${G.wagerResult?.year===s.y?wagerHistoryLine(G.wagerResult):''}
 ${s.decade&&announced?decadeCard(s.decade):''}
 ${announced&&s.ballon.won?`<section class="card album"><h3>🌟 Złota Piłka jest Twoja</h3>${goldPhoto(G.goldShots?.find(x=>x.y===s.y)||{y:s.y,club:s.club},-1.5)}</section>`:''}
 ${s.triple?`<section class="card album"><h3>👑 Złota strona w albumie</h3>${triplePage(s.triple,1)}</section>`:''}
 ${announced&&s.ballon.bronze?bronzeCard():''}
 ${s.plan?`<div class="pane planResult ${s.plan.won?'achieved':''}"><strong>${s.plan.won?'✓ ':''}${esc(s.plan.stage)} · ${esc(s.plan.label)}</strong><p>${esc(s.plan.message)}</p></div>`:''}
  ${scoutReport(s.scout)}
 ${typeof wallResult==='function'?wallResult(s.wall):''}${s.prime?primeCard(s.prime.id,null,s.prime):''} ${sigResult(s.sig)}
 ${s.raceWait?'':raceCard(s.race,s.y)}
 ${awards.length?`<div class=card><h3>Trofea i nagrody</h3>${awards.map(t=>`<span class="bd award">${trophyArt(t.t,t.i)}${t.t}</span>`).join('')}</div>`:''}
 <section class="pane otherrows">
 ${careerFold('cup','Liga, puchary i kadra','',` <div class=card><h3>Liga</h3><p>Miejsce <b>${s.pos}.</b> z ${s.sz} · ${s.row.w}Z ${s.row.d}R ${s.row.l}P · ${s.row.pts} pkt${s.row.minus?` <span class=mi>(kara −${s.row.minus})</span>`:''}${s.promo?' · <span class=pl>AWANS ⬆</span>':''}${s.rel?' · <span class=mi>SPADEK ⬇</span>':''}</p><p class=mut>Cel zarządu: ${s.goalTxt} — ${s.goalOk?'✅ wykonany':'❌ niewykonany'}</p>${s.cup?`<p>${s.cup.name}: ${s.cup.won?'🥇 zwycięstwo!':s.cup.out?'odpadasz: '+s.cup.out:'odpadasz'}</p>`:''}${s.eu?`<p>${s.eu.name}: ${s.eu.won?'⭐ zwycięstwo!':s.eu.out?'odpadasz: '+s.eu.out:'udział'}</p>`:''}${s.ntt&&s.nt?ntCard(s.ntt,s.nt):''}${false?`<p>🌍 ${s.nt.name}: ${s.nt.stage}</p>`:s.called?`<p>${flag("PL")} Kadra: ${s.caps} meczów</p>`:''}</div>`)}
 ${s.rival?careerFold('duel','Pojedynek z rywalem',s.rival.friend?s.rival.sm+':'+s.rival.so:s.rival.w+':'+s.rival.l,` ${s.rival&&s.rival.friend?`<div class="card rv"><h3>⚔️ Pojedynek z rywalem</h3><p class=big2>👤 ${esc(s.rival.name)}</p><p>${esc(s.rival.club)} · ocena <b>${s.rival.ovr}</b> · ${s.rival.pos==='GK'?'Obrony: '+s.rival.saves:s.rival.g+' goli w karierze'}</p><p class=rvres>${s.rival.beat?'✅ Prowadzisz w karierze':'❌ Kumpel prowadzi w karierze'} · punkty ${s.rival.sm} : ${s.rival.so}</p></div>`:s.rival?`<div class="card rv"><h3>⚔️ Pojedynek z rywalem</h3><p><b>${esc(s.rival.name)}</b> · ${esc(s.rival.club)} (${esc(s.rival.lg)})</p><p>${s.rival.g} goli · ${s.rival.a} asyst · ocena ${s.rival.ovr} <span class="${s.rival.d>=0?'pl':'mi'}">${s.rival.d>=0?'+':''}${s.rival.d}</span>${s.rival.won?' · 🏆 mistrz ligi':''}</p><p class=rvres>${s.rival.beat?'✅ Ten sezon dla Ciebie':'❌ Ten sezon dla rywala'} · bilans ${s.rival.w}:${s.rival.l}</p>${s.rival.moved?`<p class=mut>Transfer rywala → ${esc(s.rival.nclub)}</p>`:''}</div>`:''}`,s.rival.beat?'green':'mi'):''}
 ${ballot?careerFold('ball','Złota Piłka',s.ballon.mine?s.ballon.rank+'. miejsce':'',ballot,'gold'):''}
 </section>
 ${ownSeason(s.own)}${homeCard(s.home)}${typeof heirCard!=='undefined'?heirCard(s.heir):''}
 <details class="pane souvenirs"><summary class=mementos>${thumb}<div><strong>Pamiątki i wydarzenia</strong><div class=sub>${showPics?'Karta, gazeta i wieści ze świata':'Gazeta i wieści ze świata'}</div></div>${ic('down',17)}</summary>
 ${announced?seasonMemories():''}
  ${s.fans!=null?`<p class=mut>📣 ${fame(G.p)} · ${s.fans>=0?'+':''}${s.fans.toLocaleString('pl-PL')} fanów w sezonie</p>`:''} ${momentCard(s)}${s.kid?kidCard(s.kid):''} ${sportPaper()}
 ${news.length?`<div class=card><h3>Wieści ze świata</h3>${news.map(n=>`<p>„${n}”</p>`).join('')}</div>`:''}
 ${s.hl.length?`<div class=card><h3>Najważniejsze momenty</h3>${s.hl.map(h=>`<p>${h}</p>`).join('')}</div>`:''}
 </details>
  ${UI.bw||RV.on?'<p class="mut galaHint">Po ogłoszeniu wyników możesz przejść dalej.</p>':`<div class=action><button class=btn data-a=toev>${s.dance?'Zejdź ze sceny':'Dalej →'}</button></div>`}</section>`;}
function primeCard(id,matches,result){
 const e=PRIME[id];if(!e)return '';
 if(result?.cancelled)return '<div class=primeCard><b>'+e.title+'</b><p>'+esc(result.cancelled)+'</p></div>';
 const progress=result?result.value:matches?primeProgress(e,matches):0;
 return `<div class="primeCard"><b>${e.title}</b><p>${e.goal}.</p>
 ${matches||result?`<div class=pg><u style="width:${Math.min(100,progress/e.target*100)}%"></u></div><strong>${progress} / ${e.target}</strong> · `:''}
 ${result?(result.won?`🏅 ${e.prize} · +${walletE(result.bonus)}`:'Wyzwanie niezaliczone'):`🏅 ${e.prize} i 15% pensji za sezon`}</div>`;
}
function primeShelf(){
 const wins=Object.entries(G.primeWins||{}).filter(([id])=>PRIME[id]);
 if(!wins.length)return '';
 return `<div class=card><h3>🏅 Pamiątki z najlepszych lat</h3>${wins.map(([id,y])=>`<p><b>${PRIME[id].prize}</b> · ${sy(y)}<br><small class=mut>${PRIME[id].goal}</small></p>`).join('')}</div>`;
}
// The coach's board: ten teammates, a marked new place and the player's own magnet sliding to it.
const BOARD_SPOT={ATT:[50,20],MID:[50,48],DEF:[37,72]};
const BOARD_TEAM=[[19,25],[81,25],[23,51],[77,51],[13,69],[63,72],[87,69],[50,90]];
function coachBoard(from,to,state){
 const at=([x,y])=>`left:${x}%;top:${y}%`,[a,b]=[BOARD_SPOT[from],BOARD_SPOT[to]],spare=Object.keys(BOARD_SPOT).find(k=>k!==from&&k!==to);
 const mine=state==='stay'?a:b,face=photoTag(person(G.p.name,{you:true}),'face');
 return `<div class="coachBoard ${state}" aria-hidden=true style="--ax:${a[0]}%;--ay:${a[1]}%">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="#ffffff70" stroke-width="2"><path vector-effect="non-scaling-stroke" d="M4 4H96V96H4ZM4 50H96M28 4V17H72V4M28 96V83H72V96"/><ellipse vector-effect="non-scaling-stroke" cx="50" cy="50" rx="13" ry="13"/></g>
 <path class=boardArrow vector-effect="non-scaling-stroke" d="M${a} Q${Math.max(a[0],b[0])+17} ${(a[1]+b[1])/2} ${b}"/></svg>
 ${[...BOARD_TEAM,BOARD_SPOT[spare]].map(p=>`<i style="${at(p)}"></i>`).join('')}
 <u style="${at(state==='stay'?b:a)}"></u><b class=boardMe style="${at(mine)}">${face}</b></div>`;
}
function coachScr(e){
 const p=G.p,done=!!G.eventResult,m=done&&G.move,from=m?m.from:p.pos,to=m?m.to:moveTarget(p);
 const state=!done?'ask':m.ok?'moved':'stay',benched=done&&!m.ok&&!!G.bench;
 const place=(pos,cls)=>`<div class="${cls}"><small>${cls==='was'?state==='moved'?'Wcześniej':'Teraz':state==='moved'?'Teraz':'Pomysł trenera'}</small><strong>${POS[pos].n}</strong></div>`;
 const head=done?(m.ok?'Nowa pozycja!':benched?'Trener Ci tego nie zapomni':'Zostajesz na swoim'):'Zmiana pozycji';
 return `<section class="coachScene ${state}"><div class=coachKicker>${done?`📋 „Widzę Cię ${POS_PLACE[to]}”`:e.t}</div><h2>${head}</h2>
 ${coachBoard(from,to,state)}
 <div class=coachMove>${place(from,'was')}<span aria-hidden=true>→</span>${place(to,'next')}</div>
 ${done?`<p class=coachAnswer>${G.eventResult}</p><button class=btn data-a=evn>Dalej →</button>`:
 `<p>${evText(e.x)}</p><div class=coachPicks>${e.o.map((o,i)=>`<button class="btn ${i?'s':''}" data-a=evo data-i=${i}>${evText(o[0])}</button>`).join('')}</div>`}</section>`;
}
const eventLabel=t=>G.p.pos==='GK'?({'Technika i strzały':'Chwyt i refleks','Siła i obrona':'Siła i ustawienie','Weź piłkę':'Stań w bramce'})[t]||t:t;
// "🧠 Mentor z klubu": the picture goes into a badge and the words become the title.
const eventHead=t=>{const icon=(String(t).match(/^[^\p{L}\p{N}„(]+/u)||[''])[0];return [icon.trim()||'⚽',String(t).slice(icon.length)];};
// The gains and losses inside an answer stand out. Tags are left alone.
const eventGains=html=>String(html).split(/(<[^>]*>)/).map(x=>x[0]==='<'?x:x.replace(/[+−]\s?\d[\d\s.,]*(?:%|(?:pkt|punkt\p{L}*|mln|tys\.)(?:\s€)?|€)?/gu,m=>{const w=m.trimEnd().replace(/[.,]$/,'');return '<b>'+w+'</b>'+m.slice(w.length);})).join('');
// What the decision has brought decides the colour of the answer. Money spent on something good is not a loss.
const eventPurse=()=>[(G.pend?.pts||0)+Object.values(G.p.sk).reduce((a,b)=>a+b,0),G.p.money||0,G.p.fans||0];
function eventMood(before){
 const [pts,money,fans]=eventPurse().map((v,i)=>Math.sign(v-before[i]));
 return pts<0||fans<0&&pts<=0?'bad':pts>0||fans>0||money>0?'good':'plain';
}
function evScr(){
 const id=G.ev[0],e=EV[id];if(!e)return'';
 const n=Math.max(G.evN||0,G.ev.length),i=n-G.ev.length,[icon,title]=eventHead(e.t),done=!!G.eventResult,box=(i*2+done)%2?'article':'section';
 const steps=n>1?`<div class=evSteps><span>Wydarzenie ${i+1} z ${n}</span><div aria-hidden=true>${Array.from({length:n},(_,k)=>`<i class="${k<i||done&&k===i?'done':k===i?'now':''}"></i>`).join('')}</div></div>`:'';
 if(id==='coachIdea')return `<div class=evPage>${steps}${coachScr(e)}</div>`;
 return `<div class=evPage>${steps}<${box} class="evBox ${done?'answered '+(UI.evMood||'plain'):''}" data-keep="wydarzenie-${G.year}-${id}-${done?1:0}"><div class=evIcon aria-hidden=true>${icon}</div><h2>${title}</h2>
 ${done?`<p class=evAnswer role=status>${eventGains(G.eventResult)}</p><button class=btn data-a=evn>Dalej →</button>`:
 `<p class=evText>${evText(e.x)}</p>${e.prime?`<div class=primeCard><b>W następnym sezonie</b><p>${PRIME[id].goal}.${PRIME[id].national?' Bez awansu Polski lub powołania otrzymasz 1 pkt za trening.':''}</p>🏅 ${PRIME[id].prize} i 15% pensji za sezon</div>`:''}
 <div class=evPicks>${e.o.map((o,k)=>`<button class="evPick ${e.prime&&k===1?'main':''}" data-a=evo data-i=${k}><span>${eventLabel(evText(o[0]))}</span><i aria-hidden=true>›</i></button>`).join('')}</div>`}</${box}></div>`;
}
// The best five, everybody from the room among the ten nominees, the player's own place and where the points came from.
function ballonResults(b){
 const m=b.mine,gala=goldGala(b),named=b.rank<=BALLON_NOMINEES;if(!gala&&!(m&&(named||G.p.ovr>=80)))return '';
 const pts=v=>v.toFixed(1).replace('.',','),row=(c,i)=>`<div class="${c.you?'mine':''}"><b>${i+1}.</b><div>${esc(c.name)}<small>${esc(c.club)}</small>${voteStats(c)}</div>${c.you?'<b>Ty</b>':c.fr?'<b>Z pokoju</b>':''}</div>`;
 const near=m&&!b.won&&b.need?[['zwycięstwa',b.need[0],1],['top 5',b.need[1],5],['nominacji',b.need[2],BALLON_NOMINEES]].filter(([,,n])=>b.rank>n).at(-1):null,gap=near?Math.max(.1,near[1]-m.score):0;
 return `<section class="card galaResults"><h3>Plebiscyt Złotej Piłki</h3>
 ${!b.won&&named&&b.rank>5?`<p class=pl><b>🎖️ Nominacja do Złotej Piłki!</b> Jesteś wśród ${BALLON_NOMINEES} najlepszych piłkarzy świata.</p>`:''}
 ${gala||named?b.top.map((c,i)=>i<5||c.you||c.fr?row(c,i):'').join(''):''}
 ${m&&(named||G.p.ovr>=80)?`${named?'':`<p>Twoje miejsce: <b>${b.rank}.</b> Nominację dostaje ${BALLON_NOMINEES} najlepszych.</p>`}
 ${near?`<p class=mut>Do ${near[0]} zabrakło ${pts(gap)} pkt.${m.lacks.length?' Żeby wygrać, potrzebujesz jeszcze: '+m.lacks.join(', ')+'.':''}</p>`:''}
 <details class=voteWhy><summary>Skąd Twoje ${pts(m.score)} pkt</summary>${m.rows.map(([t,v])=>`<p>${t}<b class="${v<0?'mi':'pl'}">${v<0?'−':'+'}${pts(Math.abs(v))}</b></p>`).join('')}</details>`:''}</section>`;
}
function eliteInfo(P){
 const formula={GK:'1,6 za czyste konto + 0,09 za obronę + asysty',ATT:'gole + połowa asyst',MID:'gole + 0,85 za asystę',DEF:'gole + asysty + 1,95 za każde czyste konto'};
 return `<details class=mut><summary>Jak przekroczyć 90 OVR?</summary>
 <p>Same umiejętności prowadzą do około 90 OVR. Wyżej wejdziesz dzięki upgrade’om za super sezony. Do 92 wystarczą dobre sezony, a na każdy kolejny punkt trzeba sezonu życia.</p>
 <p>Super sezon to wysoka średnia ocen, dużo goli, asyst lub czystych kont i trofea w mocnej lidze. Słaby sezon może odebrać upgrade.</p>
 <p>🌟 O Złotej Piłce decydują liczby z sezonu (${formula[P.pos]}), średnia ocen i trofea: Liga Mistrzów, mistrzostwo kraju, złoto z kadrą. Słabe miejsce w tabeli i słabsza liga odbierają głosy. Im dłużej czekasz na nagrodę mimo dobrych sezonów, tym więcej głosów dostajesz. Dziesięciu najlepszych dostaje nominację.</p>
 <p>Żeby wygrać, potrzebujesz co najmniej ${BALLON_MIN_OVR} OVR, ligi holenderskiej, portugalskiej albo jednej z pięciu największych, ${BALLON_MINUTES} minut i ${ballonNumbers(P.pos)} punktów za liczby. Przy ${Math.ceil(greatNumbers(P.pos))} punktach masz pewną nominację, także w Ekstraklasie i z niższym OVR.</p></details>`;
}
function allocScr(){const P=G.p,A=UI.al;return `<h2>Rozdaj punkty umiejętności</h2><div class=card><p>Zostało: <b class=pl style="font-size:22px">${A.pts}</b> · Ocena: <b>${ovrNow(P,A.sk)}</b> <small class=${ovrNow(P,A.sk)>P.ovr?'pl':'mut'}>(${ovrNow(P,A.sk)-P.ovr>=0?'+':''}${ovrNow(P,A.sk)-P.ovr})</small></p><p class=mut>Koszt podniesienia umiejętności o 1 rośnie od poziomu 74 (2 pkt), 87 (3), 90 (5), 93 (7) i 96 (10).</p>${eliteInfo(P)}
 ${skillsFor(P.pos).map(([k,n])=>`<div class=al><span>${n}<br><small class=mut>koszt ${costOf(A.sk[k])}</small></span><button data-a=am data-k=${k}>−</button><div class=v>${A.sk[k]}</div><button data-a=ap data-k=${k}>+</button></div>`).join('')}</div>
 <button class="btn s" data-a=aauto>🪄 Rozdaj automatycznie</button><button class=btn data-a=adone>Zatwierdź</button>`;}
// The finished table still belongs to the league before promotion or relegation.
function lastPlace(club){
 for(const [league,rows] of Object.entries(G.tables||{})){
  const index=rows.findIndex(row=>row.id===club.id);
  if(index>=0)return `${index+1}. miejsce${club.lg===league?'':' · '+LGBY[league].n}`;
 }
 return '';
}
function transferPlace(club,year){
 const place=lastPlace(club);
 return place?`<span>Sezon ${sy(year)}</span><b>${place}</b>`:'<span>Ostatni sezon</span><b>Brak wyników</b>';
}
const EURO_LABEL={CL:'⭐ Liga Mistrzów',EL:'🔶 Liga Europy',ECL:'🔷 Liga Konferencji'};
const noCup=club=>club.name===bannedClub(G)?'Wykluczony z pucharów':'Bez pucharów';
function transferEurope(pools,id){
 const code=euroEntry(pools,id);
 return `<span>Europa</span><b class="cup-${code||'none'}">${EURO_LABEL[code]||noCup(G.clubs[id])}</b>`;
}
// Leagues below the Ekstraklasa never play in Europe, so the row skips the cup there.
function bidFacts(club,pools){
 const place=lastPlace(club),code=euroEntry(pools,club.id),cup=EURO_LABEL[code]||(LGBY[club.lg].t>=8?noCup(club):'');
 if(!place&&!cup)return '';
 return `<span class=bidFacts>${place?`<span class=bidPlace>${place}</span>`:''}${cup?`<span class="bidCup cup-${code||'none'}">${cup}</span>`:''}</span>`;
}
// The three strongest clubs of the next Champions League.
const clFavourites=pools=>pools.cl.map(id=>G.clubs[id]).sort((a,b)=>b.s0-a.s0||a.id-b.id).slice(0,3).map(c=>c.id);
function favouriteBanner(rank){
 return `<div class=favHead>${trophyArt('Liga Mistrzów')}<div><b>Faworyt Ligi Mistrzów</b><span>${['Najsilniejszy klub','Drugi najsilniejszy klub','Trzeci najsilniejszy klub'][rank]} w rozgrywkach</span></div></div>`;
}
function offerTitle(o){
 return o.saga?'📝 Finał sagi transferowej':o.war?'🔥 Wojna o Ciebie':o.extend?'✍️ Klub chce Cię zatrzymać':o.mega?'💎 Kontrakt życia':o.lastCL?'⭐ Ostatnia szansa na Ligę Mistrzów':o.fortune?'🇸🇦 Arabska fortuna':o.own?'🏛️ Zagraj w swoim klubie':o.roots?'❤️ Powrót do korzeni':o.signBonus?'📞 Oferta od agenta':o.ct?(o.yrs===1?'Ostatni rok kontraktu':'Kontrakt trwa — jeszcze '+o.yrs+' lata'):o.stay?'Zostań w klubie':o.buy?'Klub wykupuje Twój kontrakt':o.freeBonus?'Przychodzisz za darmo':'Nowa oferta';
}
function keepLine(o){
 const m=o.match;if(!m)return '';
 if(m.poor)return `<p class="keepLine poor"><b>Klubu nie stać na więcej</b>${esc(m.club)} daje ${fmtE(m.sal)} za sezon. ${o.sal>m.was?`Twój klub podnosi pensję z ${fmtE(m.was)} do <strong>${fmtE(o.sal)}</strong> i to jest jego limit.`:'Twój klub płaci Ci już najwięcej, ile może.'}</p>`;
 return `<p class=keepLine><b>Klub chce Cię zatrzymać</b>${esc(m.club)} daje ${fmtE(m.sal)} za sezon. Żeby Cię zatrzymać, klub podnosi pensję z ${fmtE(m.was)} do <strong>${fmtE(o.sal)}</strong>.</p>`;
}
function offerCard(o,i,pools,fav=[]){
 const c=G.clubs[o.cid],raised=!(o.match&&o.sal>o.match.was)&&(o.k||1)>1?' <small class=pl>+'+Math.round((o.k-1)*100)+'%</small>':'';
 const last=o.ct&&o.yrs===1,rank=o.stay?-1:fav.indexOf(o.cid);
 const record=beatsRecord(G,o),stay=o.cid===G.cid;
 const sign=last?'Gram ostatni rok':o.extend?'Przedłużam':o.stay?'Zostaję':o.own?'Gram u siebie':'Podpisz kontrakt';
 const highlight=o.mega||o.fortune||o.lastCL||o.match||o.roots||c.lg==='sa'||o.own||comesHome(G,o.cid);
 const notes=`${comesHome(G,o.cid)?'<p class=pl>Wyjechałeś jako dzieciak, wracasz jako gwiazda. Miasto szykuje powitanie!</p>':''}${typeof homeOffer!=='undefined'?homeOffer(o.cid):''}${o.tip||G.assistantClub===c.id?`<p class=pl>🧑‍💼 ${assistantLabel()}</p>`:''}${o.mega?`<p class=pl>+${fmtE(Math.round(o.sal*.5))} za minimum 25 występów i średnią 7,30 w pierwszym sezonie.</p>`:''}${o.lastCL?'<p>Roczny kontrakt i miejsce w Lidze Mistrzów. Zdobądź swój pierwszy puchar!</p>':''}${c.lg==='sa'?'<p class=mut>Wysoka pensja, brak europejskich pucharów i −5 pkt w walce o Złotą Piłkę.</p>':o.own?'<p class=pl>To Twój klub, więc masz pewne miejsce w składzie. Kibice czekają na prezesa na boisku.</p>':o.roots?'<p class=mut>Twój pierwszy klub znów chce Cię w składzie.</p>':''}${last?'<p class=mut>Za rok odejdziesz za darmo i nowy klub zapłaci Ci premię za podpis.</p>':o.extend?'<p class=mut>Klub boi się, że za rok odejdziesz za darmo, więc płaci więcej.</p>':''}${keepLine(o)}`;
 return `<div class="pane offerTerms ${o.war||o.saga?'warOffer':''}">
 <div class=bidActions>
 ${canHaggle(o)?`<button class="btn s" data-a=neg data-i=${i} aria-expanded=${UI.neg===i}>${UI.neg===i?'Anuluj':'Negocjuj'}</button>`:''}
 <button class=btn data-a=pickoff data-i=${i} ${UI.neg===i?'disabled':''} aria-label="${sign} · ${esc(c.name)}">${sign}</button>
 </div>
  ${UI.neg===i&&canHaggle(o)?`<div class=haggle><button data-a=haggle data-i=${i} data-k=some><b>Proszę o trochę więcej</b><small>+15% pensji. Zwykle się zgadzają.</small></button><button data-a=haggle data-i=${i} data-k=all><b>Idę na całość</b><small>+40% pensji. Mogą zerwać rozmowy.</small></button></div>`:''}
 ${o.note?`<p class=offerNote>${o.note}</p>`:''}
 <div class=dealTerms><strong>${offerTitle(o)}</strong>${raised}</div>
 <div class=kv>${feeRow(o)}${o.signBonus||o.freeBonus?`<span>Premia za podpis</span><b class=pl>+${walletE((o.signBonus||0)+(o.freeBonus||0))}</b>`:''}<span>Kontrakt</span><b>${o.yrs} ${o.yrs===1?'rok':'lata'}</b></div>
 ${rivalMove(G,c.id)?'<p class=mi>😈 Transfer do rywala. Stracisz 10% fanów, a dawni kibice będą Cię wygwizdywać.</p>':''}
 ${highlight?notes:''}
 ${stay&&stayYears(G)>0?`<p class=loyalty>Za wierność · ${[stayBonus(G,o)?'+'+walletE(stayBonus(G,o)):'',...stayGains(stayYears(G)+1)].filter(Boolean).join(' · ')}</p>`:''}
 ${UI.offerFocus===o?offerScene(record,rank,c,o):''}
 <details><summary class=moreDeal>Szczegóły kontraktu ${ic('down',16)}</summary>
 <div class=kv>${transferEurope(pools,c.id)}${transferPlace(c,G.year)}</div>
 ${rank<0?'':favouriteBanner(rank)}${recordBanner(o)}
 ${highlight?'':notes}
 ${stay?stayOffer(o):''}
 <p class=mut>Wyższa liga to wyższe zarobki i trudniejsza rywalizacja. W niższej lidze łatwiej o grę.</p></details></div>`;
}
function warCard(){
 const w=G.war;if(!w)return '';
 return `<div class="card warCard"><h3>🔥 Licytacja o Ciebie</h3><p>${w.clubs.map(id=>esc(G.clubs[id].name)).join(' i ')}: oba kluby chcą Cię po takim sezonie. Reszta klubów odpuściła.</p>${w.note?`<p class=offerNote>${esc(w.note)}</p>`:''}${w.over?'':'<button class="btn g" data-a=bid>Niech licytują dalej</button><p class=mut>Pensja może wzrosnąć, ale któryś klub może się wycofać.</p>'}</div>`;
}
function offScr(){
 const ow=offWait();if(ow)return ow;
 if(sagaOpen(G))return sagaScr();
 const auction=auctionScr();if(auction)return auction;
 const pools=euroPools(G);return offerOverview(pools,clFavourites(pools));
}
function farewellCard(){
 const m=G.farewell;if(!m)return '';
 return `<div class="card farewell"><h3>🏟️ Ostatni gwizdek</h3>
 <h2>Pożegnanie · ${esc(G.p.name)}</h2>
 <p>Na boisko wracają dawni koledzy. Ten pokazowy mecz nie zmienia statystyk kariery.</p>
 <details><summary>Składy na pożegnanie</summary><p><b>Przyjaciele</b> · ${esc([G.p.name,...m.team].join(', '))}</p>
 <p><b>Gwiazdy ligi</b> · ${esc(m.rivals.join(', '))}</p></details>
 ${m.seen?`<p class=big2>${esc(m.me)} ${m.gf}:${m.ga} ${esc(m.opp)}</p><p>Twoje gole: ${m.g}</p><h4>Gablota z pamiątkami</h4>${giftGrid()}<button class="btn s" data-a=tribute>Zobacz szpaler jeszcze raz</button>`:'<button class=btn data-a=farewell>▶ Obejrzyj mecz pożegnalny</button>'}</div>`;
}
function shirtCard(x){
 if(!x)return '';
 const name=G.p.name.split(' ').at(-1).toUpperCase();
 return `<section class="immortal"><small>★ &nbsp; GALERIA LEGEND &nbsp; ★</small>
 <h2>${esc(x.club)} zastrzega numer ${x.number}</h2>
 <svg viewBox="0 0 300 260" role="img" aria-label="Koszulka z numerem ${x.number}">
 <defs><linearGradient id="silk"><stop stop-color="#081328"/><stop offset=".46" stop-color="#214270"/><stop offset="1" stop-color="#081328"/></linearGradient>
 <linearGradient id="foil" x2="0" y2="1"><stop stop-color="#fffad6"/><stop offset="1" stop-color="#db9b39"/></linearGradient></defs>
 <path d="M75 26 122 10 Q150 31 178 10 L225 26 289 75 252 126 222 104 226 241 Q150 253 74 241 L78 104 48 126 11 75Z" fill="url(#silk)" stroke="#ffda87" stroke-width="3"/>
 <path d="M122 10 Q150 57 178 10 M19 66 56 116 M281 66 244 116 M76 232 Q150 242 224 232" fill="none" stroke="#f3c473" stroke-width="4"/>
 <g text-anchor="middle" fill="url(#foil)" font-weight="900"><text x="150" y="71" font-size="${Math.min(19,175/name.length)}">${esc(name)}</text><text x="150" y="185" font-size="124">${x.number}</text><text x="150" y="217">★ ★ ★</text></g></svg>
 <strong>${esc(G.p.name)}</strong><p>${x.seasons} sez. &nbsp; · &nbsp; ${x.m} meczów &nbsp; · &nbsp; ${x.titles} trofeów</p>
 <em>Nikt już nie wybiegnie tu z Twoim numerem.</em></section>`;
}
function decadePitch(xi,shown=xi.length,fresh=null){
 let index=0;
 const lines=XI_LINES.map(pos=>`<div>${xi.filter(x=>x.pos===pos).map(x=>{
  const n=++index;
  if(n>shown)return '<b class="xiHidden"><i>?</i>—</b>';
  const face=photoTag(person(x.name,{you:!!x.self,cut:null,pos,club:'Dekada',kit:pos==='GK'?null:DECADE_KIT}),'face');
  return `<b class="${x.self?'xiMe':x.human?'xiFriend':''}${fresh!=null&&n>fresh?' xiNew':''}"><i>${face||pos}${x.self||x.human?`<u>${x.self?'★':'◆'}</u>`:''}</i>${esc(x.name)}</b>`;
 }).join('')}</div>`);
 return `<div class=xiField>${lines.reverse().join('')}</div>`;
}
function latestDecade(){
 const d=(G.decades||[]).filter(x=>!x.pool).at(-1);
 return d?decadeCard(d):'';
}
function decadeCard(d){
 return `<section class=decade><small>${d.from} — ${d.to+1} &nbsp; / &nbsp; 4–3–3</small>${d.superBall?`<div class=superBall><i>${trophyArt('SUPER ZŁOTA PIŁKA')}</i><small>SUPER ZŁOTA PIŁKA</small><strong>${esc(d.superBall.name)}</strong><b>+200 pkt kariery</b></div>`:''}<h2>Jedenastka dekady</h2>
 ${decadePitch(d.xi)}
 ${d.xi.some(x=>x.self)?`<p class=xiPrize>★ Jesteś w jedenastce dekady · +${DECADE_XI_POINTS} pkt kariery</p>`:''}
 <small>★ Ty &nbsp; ◆ Znajomi &nbsp; · &nbsp; 10 sezonów</small></section>`;
}
function duelCard(pair){
 const other=pair.find(x=>!x.self),r=G.duels?.[other.uid]||[0,0,0];
 return `<div class=starDuel>${pair.map(x=>`<div><small>${esc(x.club)}</small><b>${esc(x.name)}</b><strong>${x.ovr} OVR</strong><span>${x.profile.points} pkt · ${fmtV(x.profile.value)}</span><span>Poprzedni sezon · ${x.profile.form||'—'}</span></div>`).join('')}</div><p>Twój bilans pojedynków · ${r[0]} W / ${r[1]} R / ${r[2]} P</p>`;
}
function leaveFootball(){endCareer();recordActivity();hofAdd(G.career);mpPublish(true);mpPresence();UI.sub=null;save();}
function endCareer(){
 retire(G);checkSecret(G);if(G.secret&&SECRETS[G.secret.id])mpEmit('zdradza swoje tajne zadanie: „'+SECRETS[G.secret.id][1]+'” '+(G.secret.done?'✅':'❌'));
 const heir=typeof heirScene!=='undefined'&&heirScene();if(heir)UI.celeb.push(heir);
 // The film waits until the boy has the shirt on.
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){if(heir)UI.filmNext=true;else setTimeout(showCareerFilm,0);}
}
function retScr(){
 const c=G.career,hist=G.hist||[],rank=legendRank();
 const best=hist.filter(h=>h.m>0).sort((a,b)=>b.rt-a.rt||b.m-a.m)[0];
 const stats=[[c.m,'Mecze'],...endNumbers(c.pos,c).map(([v,label])=>[v,capital(label)]),[c.caps,'W kadrze'],[c.titles,'Trofea'],[c.balls,'Złote Piłki'],...(c.superBalls?[[c.superBalls,'Super Złote Piłki']]:[]),...(c.decadeXI?[[c.decadeXI,'Jedenastki dekady']]:[]),[c.peak,'Max OVR'],[c.seasons,'Sezony']];
 const details=[['Kibice',(c.fans||0).toLocaleString('pl-PL')],['Najwyższa wartość',fmtV(c.pv||0)],['Stan konta',fmtE(c.money||0)]];
 const chapter=(title,body)=>body?`<details class=endChapter><summary>${title}${ic('down',18)}</summary>${body}</details>`:'';
 const movies=(hist.length?'<button class="btn s" data-a=film>▶ Wspomnienia z kariery</button>':'')+reelButton();
 return `<section class=careerEnd>
 <header class=endHero>
 <div class=endTop><span>Podsumowanie kariery</span><span>${hist.length?hist[0].y+' – '+(hist.at(-1).y+1):''}</span></div>
 <div class=endIdentity><div><h1>${esc(c.name)}</h1><p>${esc(POS[c.pos]?.n||c.pos)} · ${c.age} lat</p></div>
 <div class=endScore><b>${careerScore(c)}</b>pkt</div></div>
 <div class=endGrade>${careerGrade(c)}</div>
 ${rank<=3?`<p class=endRank>Ranking wszech czasów · ${rank}. miejsce</p>`:''}</header>
 <div class="card endStats">${stats.map(([value,label])=>`<div><b>${value??0}</b><span>${label}</span></div>`).join('')}</div>
 ${typeof ManagerView!=='undefined'?ManagerView.invite():''}
 ${best?`<div class="card endBest"><div><h3>Najwyższa średnia · ${sy(best.y)}</h3><b>${esc(best.club)}</b>
 <p class=mut>Mecze ${best.m} · ${endNumbers(c.pos,best).map(([v,label])=>capital(label)+' '+v).join(' · ')}</p></div><strong>${Number(best.rt).toFixed(2).replace('.',',')}</strong></div>`:''}
 ${movies?`<div class=endMovies>${movies}</div>`:''}
 ${playerFriends?.keepCard()||''}
 ${G.wcode?winnerCard()+secretReveal()+watchCard():''}
 ${letterCard()}
 ${chapter('Porównanie karier', (G.wcode?'':winnerCard())+roomCmp())}
 ${chapter('Karty, okładki i zdjęcia',memoryShelf()+momentAlbum())}
 ${chapter('Twoja historia',originCard()+(typeof townCard!=='undefined'?townCard():'')+capsuleCard()+songCard()+shirtCard(G.retiredShirt)+ownStory()+danceResult(G.sum?.dance)+statueCard()+arenaCard())}
 <div class="card endDetails">${details.map(([label,value])=>`<div><span>${label}</span><b>${value}</b></div>`).join('')}
 <details><summary>Historia klubów (${c.clubs.length})</summary>
 ${hist.length?hist.map(h=>`<div class=endYear><span>${sy(h.y)}</span><b>${esc(h.club)}</b><span>${h.ovr??"–"} OVR</span></div>`).join(''):esc(c.clubs.join(', '))}</details></div>
 ${farewellCard()}${G.manager?'<button class=btn data-a=home>Menu główne</button>':'<button class=btn data-a=home2>Nowa kariera</button>'}</section>`;
}
// ===== LIST PO LATACH =====
function kidCard(k){
 return `<div class="card kidCard"><h3>🧒 Mały kibic</h3><p>Po meczu pod szatnią czeka ${k.name}, lat ${k.age}. Prosi o podpis na szaliku klubu ${esc(k.club)}. Oddajesz też swoje ${G.p.pos==='GK'?'rękawice':'ochraniacze'}.</p></div>`;
}
function letterText(){
 const p=G.p,h=G.hist,last=h.at(-1)?.y??G.year,first=h.find(x=>x.m)||h[0],k=G.kid||kidFor(G,first?.y??G.year,first?.club||clubOf().name);
 const f=k.girl,by=(m,w)=>f?w:m,age=k.age+Math.max(0,last-k.y),clubs=clubLegacies(G),home=clubs[0],has=re=>(G.cab||[]).find(x=>re.test(x.t));
 const rescue=has(/^Ratunek dla klubu — /)?.t.split(' — ')[1],loyal=has(/^Wierny w trudnym roku — /)?.t.split(' — ')[1],night=G.nights?.[0],rows=[];
 rows.push(`Dzień dobry! Pewnie Pan mnie nie pamięta. Mam na imię ${k.name}. W ${k.y+1} roku ${by('miałem','miałam')} ${k.age} lat i ${by('czekałem','czekałam')} pod szatnią klubu ${k.club}. Podpisał mi Pan szalik i oddał swoje ${p.pos==='GK'?'rękawice':'ochraniacze'}. ${by('Spałem','Spałam')} z nimi przez rok.`);
 if(k.visit)rows.push(`Potem ${by('leżałem','leżałam')} w szpitalu i nagle otworzyły się drzwi, a w nich stał Pan. Lekarz mówił, że tego dnia pierwszy raz od miesiąca ${by('zjadłem','zjadłam')} cały obiad.`);
 if(has(/^Mistrzostwa Świata.*mistrzostwo/))rows.push('Gdy podnosił Pan z Polską Puchar Świata, cała ulica trąbiła do rana. Mama płakała, a tata udawał, że nie.');
 else if(night)rows.push(`Mecz ${night.club} – ${night.opp}, ten ${night.gf}:${night.ga}, ${by('oglądałem','oglądałam')} w kuchni, po cichu, żeby nie obudzić rodziców. Nie wyszło, bo ${by('krzyczałem','krzyczałam')} na cały blok.`);
 else if(p.balls)rows.push(`Kiedy odbierał Pan Złotą Piłkę, ${by('stałem','stałam')} przed telewizorem w Pana koszulce. Dawno była za mała.`);
 else if(careerScore(G.career||{})<120)rows.push('Nie był Pan w telewizji co tydzień. Ale na naszym podwórku każdy chciał być Panem.');
 else rows.push({ATT:`Na podwórku po każdym golu ${by('krzyczałem','krzyczałam')} Pana nazwisko. Strzelił ich Pan ${p.cs.g}, ${by('liczyłem','liczyłam')} w zeszycie.`,MID:`Wszyscy patrzyli na strzelców, a ja na Pana. ${p.cs.a} asyst, ${by('liczyłem','liczyłam')} w zeszycie.`,DEF:`Wszyscy chcieli grać w ataku, a ja przez Pana tylko w obronie. ${p.cs.cs} czystych kont, ${by('liczyłem','liczyłam')} w zeszycie.`,GK:`Przez Pana zawsze ${by('stawałem','stawałam')} na bramce. ${p.cs.cs} czystych kont, ${by('liczyłem','liczyłam')} w zeszycie.`}[p.pos]);
 if(rescue)rows.push(`Najbardziej pamiętam, jak bankrutował ${rescue}. Wszyscy uciekali, a Pan ratował klub. Wtedy ${by('zrozumiałem','zrozumiałam')}, po co się komuś kibicuje.`);
 else if(loyal)rows.push(`Kiedy wybuchł skandal w klubie ${loyal}, inni pakowali walizki. Pan został. O tym w domu mówiło się więcej niż o pucharach.`);
 else if(G.betrayed?.length)rows.push(`Za odejście do rywala z klubu ${G.betrayed[0]} ${by('gniewałem','gniewałam')} się dwa lata. Już mi przeszło. Prawie.`);
 else if(home?.seasons>=8)rows.push(`${home.seasons} sezonów w jednym klubie! ${home.club} to dla mnie po prostu Pana klub. Tata mówi, że takich piłkarzy już nie robią.`);
 else if(clubs.length>=7)rows.push(`Zmieniał Pan kluby szybciej, niż mama kupowała mi szaliki. Mam ich ${clubs.length} i wszystkie wiszą na ścianie.`);
 rows.push(age<20?`Dalej gram na podwórku, zawsze z numerem ${shirtNumber(p)}. Szkoda, że Pan już kończy.`:k.visit?`Dziś pracuję w tym samym szpitalu, na oddziale dziecięcym. W szufladzie trzymam Pana ${p.pos==='GK'?'rękawice':'ochraniacze'} i pokazuję je tym, którzy się boją.`:
  age>=28&&(p.balls||night)?`Dziś mam własne dziecko. Kopie piłkę w koszulce z numerem ${shirtNumber(p)} i nie wierzy, że ${by('rozmawiałem','rozmawiałam')} z Panem naprawdę.`:`Dziś trenuję dzieciaki, tam gdzie Pan zaczynał. Szalik z podpisem wisi w szatni.`);
 return {rows,name:k.name,age};
}
function letterCard(){
 if(!G.hist?.some(h=>h.m))return '';
 if(!G.letterOpen)return `<button class="card letterBtn" data-a=letter><i aria-hidden=true>✉️</i><span><b>Masz list</b><small>Ktoś napisał do Ciebie na pożegnanie.</small></span></button>`;
 if(G.letter&&typeof lastLetter==='function'){const text=lastLetter();if(text)return text;}
 const l=letterText();
 return `<article class="card fanLetter"><h3>List do Ciebie</h3>${l.rows.map(t=>`<p>${esc(t)}</p>`).join('')}<footer>Dziękuję za wszystko<br><b>${l.name}, lat ${l.age}</b></footer></article>`;
}
function tbCfg(){const t=UI.tb;return `<h2>⏩ Tryb turbo</h2><div class=card><p class=mut>Symuluje sezony jeden po drugim: punkty rozdawane automatycznie, wydarzenia i oferty wybierane przez grę.</p><div class=seg style="margin:10px 0">${[1,3,5,10,40].map(n=>`<button class="${t.n===n?'on':''}" data-a=tbn data-n=${n}>${n===40?'do końca':n}</button>`).join('')}</div>
 <label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type=checkbox style="width:22px" ${t.stop?'checked':''} data-a=tbstop> Zatrzymaj, gdy wygram Złotą Piłkę lub mistrzostwo świata</label></div>
 <button class="btn g" data-a=tbgo>⏩ Start</button><button class="btn s" data-a=back>Wróć</button>`;}
function tbRes(){const r=UI.tbr;return `<h2>⏩ Wynik turbo</h2><p class=mut>${r.note}</p><div class=card><table><tr><th>Sezon</th><th>Klub</th><th>M</th>${ownNumbers(G.p.pos,{}).slice(0,2).map(x=>`<th>${x[2]}</th>`).join('')}<th>OVR</th></tr>${r.rows.map(x=>`<tr><td>${x.y}</td><td>${x.club}${x.t?' '+x.t:''}</td><td>${x.m}</td>${ownNumbers(G.p.pos,x).slice(0,2).map(n=>`<td>${n[0]}</td>`).join('')}<td>${x.o}</td></tr>`).join('')}</table></div>${r.log.length?`<div class=card><h3>Wydarzenia</h3>${r.log.map(l=>`<p>${l}</p>`).join('')}</div>`:''}<button class=btn data-a=back>Dalej</button>`;}
// The last table belongs to the season just played. A promoted club may already
// be registered in a different league when the player opens its squad.
function standingsLeague(){
 return LG.find(l=>G.tables?.[l.id]?.some(row=>row.id===G.cid))?.id||clubOf().lg;
}
function leaguePicker(id,action){
 return `<label class=leaguePicker>${flag(LGBY[id].c)}<select aria-label="Liga" data-a=${action}>${LG.filter(l=>!TOP_OF[l.id]).flatMap(l=>SECOND[l.id]?[l,LGBY[SECOND[l.id]]]:[l]).map(l=>`<option value="${l.id}" ${l.id===id?'selected':''}>${esc(l.n)}</option>`).join('')}</select>${ic('down',17)}</label>`;
}
function viewSwitch(action,selected,options){
 return `<div class=viewSwitch>${options.map(([k,label,full])=>`<button data-a="${action}" data-k="${k}" aria-pressed="${k===selected}" ${full?`aria-label="${esc(full)}" title="${esc(full)}"`:''}>${label}</button>`).join('')}</div>`;
}
function divisionResult(id,up,down,playoff){
 if(!playoff)return up?'Awans ↑':down?'Spadek ↓':'';
 if(up)return 'Awans po barażach ↑';
 if(down)return 'Spadek po barażach ↓';
 return TOP_OF[id]?'Przegrane baraże o awans':'Utrzymanie po barażach';
}
function tableScr(){
 const id=UI.sel.lg,tab=G.tables?.[id],played=!!tab?.length&&tab.every(r=>G.clubs[r.id]);
 const rows=played?tab:G.clubs.filter(c=>c.lg===id).sort((a,b)=>b.s0-a.s0).map(c=>({id:c.id}));
 const place=rows.findIndex(r=>r.id===G.cid),index=Math.max(0,place),row=rows[index];
 const zones=played?leagueZones(id,rows,G.clubs):{},keys=new Set(Object.values(zones));
 const year=played?(G.S?.year??G.hist?.at(-1)?.y??G.year):G.year;
 const team=r=>G.clubs[r.id],tag=place>=0?'Twój klub':played?'Lider':'Najsilniejszy klub';
 const goals=r=>r.gf!=null&&r.ga!=null?r.gf+':'+r.ga:'–';
 const diff=r=>r.gf!=null&&r.ga!=null?(r.gf>r.ga?'+':'')+(r.gf-r.ga):'–';
 const zone=i=>zones[rows[i].id]?'zone'+zones[rows[i].id]:'';
 const summary=row?`<button class="panelHero tableHero" data-a=jumpRow data-k="league-${row.id}" title="Pokaż w tabeli">
  ${careerCrest(team(row).name,56)}
  <span class=heroCopy><span class=label>${tag}</span><strong>${esc(team(row).name)}</strong>
  <span>${played?`${index+1}. miejsce · Bramki ${goals(row)}`:'Przed pierwszą kolejką'}</span></span>
  <span class=heroNumber>${played?row.pts:Math.round(team(row).s0)}<small>${played?'pkt':'Siła'}</small></span>${ic('down',16)}</button>`:'';
 return `<section class="careerUI sideView leagueView"><div class=panelTop>
 <header class=panelTitle><h2>Tabela</h2><span>${sy(year)}</span></header>
 ${leaguePicker(id,'lgsel')}${summary}
 <div class=zoneKey>${played?`${keys.has('Up')?'<span class=zoneUp>Awans</span>':''}${keys.has('Play')?'<span class=zonePlay>Baraże</span>':''}${keys.has('Down')?'<span class=zoneDown>Spadek</span>':''}<span>Wybierz klub, żeby zobaczyć skład.</span>`:'Liga jeszcze nie grała. Kolejność według siły klubów.'}</div>
 </div><div class="pane leagueBoard"><table><thead><tr><th scope=col>#</th><th scope=col>Klub</th>
 ${played?'<th class=wideStat scope=col>M</th><th scope=col title="Zwycięstwa">Z</th><th scope=col title="Remisy">R</th><th scope=col title="Porażki">P</th><th class=wideStat scope=col>Bramki</th><th class=wideStat scope=col>+/−</th><th scope=col>Pkt</th>':'<th scope=col>Siła</th>'}</tr></thead>
 <tbody>${rows.map((r,i)=>{
  const c=team(r),ground=arenaOf(G,c.name);
  return `<tr id="league-${r.id}" class="${zone(i)} ${r.id===G.cid?'me':''}"><td>${i+1}</td>
   <td><button class=clubLink data-a=squadOpen data-i="${r.id}" aria-label="Skład · ${esc(c.name)}">${careerCrest(c.name,27)}<span>${esc(c.name)}${ground?`<small class=groundTag>🏟️ ${esc(arenaTitle(ground.name))}</small>`:''}</span></button></td>
   ${played?`<td class=wideStat>${r.w+r.d+r.l}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td class=wideStat>${goals(r)}</td><td class=wideStat>${diff(r)}</td><td><b>${r.pts}</b>${r.minus?`<small class=mi title="Kara punktowa">−${r.minus}</small>`:''}</td>`:`<td><b>${Math.round(c.s0)}</b></td>`}</tr>`;
 }).join('')}</tbody></table></div></section>`;
}
const squadPositions={GK:'BR',DEF:'OBR',MID:'POM',ATT:'NAP'};
function clubScr(){
 const id=UI.sel.lg,list=G.clubs.filter(c=>c.lg===id).sort((a,b)=>b.s0-a.s0);
 const c=list.find(c=>c.id===UI.sel.club)||list[0],sq=squad(G,c);
 const pos=UI.sel.position||'all',players=sq.filter(p=>pos==='all'||p.pos===pos);
 const average=sq.length?(sq.reduce((s,p)=>s+p.age,0)/sq.length).toFixed(1).replace('.',','):'–';
 const filters=[['all','Wszyscy'],...Object.entries(squadPositions).map(([k,label])=>[k,label,POS[k].n])];
 const mine=c.id===G.cid;
 return `<section class="careerUI sideView squadView"><div class=panelTop>
 <header class=panelTitle><h2>Kluby</h2>${UI.sel.fromTable?`<button class=tableReturn data-a=leagueBack>${ic('arrow',17)} Wróć do tabeli</button>`:`<span>${sy(G.year)}</span>`}</header>
 <div class=squadSelectors>${leaguePicker(id,'lgsel2')}<label class=clubPicker><select aria-label="Klub" data-a=clsel>${list.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>${ic('down',17)}</label></div>
 <div class=panelHero>${careerCrest(c.name,59)}<div class=heroCopy><span class=label>${mine?'Twój klub':esc(LGBY[id].n)}</span>
 <strong>${esc(c.name)}</strong><span>Kadra · ${sq.length} <span aria-hidden=true>·</span> Śr. wieku · ${average}</span></div>
 <div class=heroNumber>${Math.round(c.s0)}<small>Siła</small></div></div>${groundName(c.name)}
 ${mine?`<button class=findPlayer data-a=jumpRow data-k=myPlayer>${ic('user',17)} Pokaż mnie w składzie ${ic('down',16)}</button>`:''}
 </div><div class=squadBody>
 ${viewSwitch('position',pos,filters)}
 <section class="pane roster"><div class=teamLegend><span>Zawodnik</span><span>Poz.</span><span>Wiek</span><span>Ocena</span></div>
 ${players.map(p=>{
  const who=person(p.name,{you:!!p.you,pos:p.pos,club:c.name});
  const mark=p.star?'<span title="Gwiazda światowa" class=gold>★</span>':p.ghost?'<span class=guestLabel>Gracz</span>':p.rl?'<span class=realDot>●</span>':'';
  return `<div class="teamPlayer ${p.you?'mine':''}" ${p.you?'id=myPlayer':''}>
   <div class=playerID>${photoTag(who,'face')}<span>${esc(p.name)} ${p.you?'<b>Ty</b>':mark}</span></div>
   <span class="playerPos pos${p.pos}" title="${POS[p.pos]?.n||p.pos}">${squadPositions[p.pos]||esc(p.pos)}</span>
   <span>${p.age}</span><b class=playerRating>${p.ovr}</b></div>`;
 }).join('')||'<p class=emptyNote>Brak zawodników na tej pozycji.</p>'}
 </section>
 <p class=rosterNote>${c.rks?'● Skład RKS Autyści. Wiek i oceny przypisano na potrzeby gry.':'★ Gwiazdy światowe · ● Prawdziwi zawodnicy z Wikipedii (jesień 2026). Oceny są orientacyjne. W niższych ligach gra generuje kadry.'}</p>
 </div></section>`;
}

const MIL=[['⚽ 50 goli',()=>G.p.cs.g>=50],['⚽ 100 goli',()=>G.p.cs.g>=100],['⚽ 250 goli',()=>G.p.cs.g>=250],['👟 100 meczów',()=>G.p.cs.m>=100],['👟 300 meczów',()=>G.p.cs.m>=300],['📈 Ocena 70',()=>G.p.peak>=70],['📈 Ocena 80',()=>G.p.peak>=80],['📈 Ocena 90',()=>G.p.peak>=90],['🎽 25 meczów w kadrze',()=>G.p.caps>=25],['🏆 Złota Piłka',()=>G.p.balls>=1],['🏆🏆 3 Złote Piłki',()=>G.p.balls>=3]];
function trophyGroups(){
 const groups=new Map();
 for(const {t,i,y} of G.cab||[]){
  if(!groups.has(t))groups.set(t,{t,i,years:[]});
  groups.get(t).years.push(y);
 }
 return [...groups.values()].sort((a,b)=>trophyRank(a.t)-trophyRank(b.t)||b.years.length-a.years.length);
}
function trophyShelf(groups=trophyGroups()){
 if(!groups.length)return `<section class="pane emptyAwards">${ic('cup',36)}<div><strong>Tu stanie Twój pierwszy puchar</strong><p>Za mistrzostwa, puchary i nagrody indywidualne.</p></div></section>`;
 return `<section class="trophyGrid count${Math.min(groups.length,3)}">${groups.map(({t,i,years})=>{
  const count=years.length;
  return `<div class=trophyTile><div class=trophyStand>${trophyArt(t,i)}${count>1?`<b>×${count}</b>`:''}</div>
  <strong>${esc(t)}</strong>${count<=2?`<span>${years.map(sy).join(' · ')}</span>`:`<details><summary>Sezony (${count}) ${ic('down',15)}</summary>${years.map(sy).join(' · ')}</details>`}</div>`;
 }).join('')}</section>`;
}
function achievementList(){
 const items=MIL.map(([name,check])=>({name,done:check()})),won=items.filter(m=>m.done).length;
 return `<details class="pane awardProgress"><summary>
 <span>${ic('star')} Osiągnięcia <b>${won} / ${items.length}</b> ${ic('down',16)}</span>
 ${careerMeter(won,items.length)}</summary>
 <div>${items.map(m=>`<div class="${m.done?'earned':''}">${m.name}<span>${m.done?ic('check',18):'–'}</span></div>`).join('')}</div></details>`;
}
function cabinetHistory(){
 const list=G.hist.slice().reverse().map(h=>`<details class=yearRecord><summary>
 <span>${sy(h.y)}</span>${careerCrest(h.club,32)}<strong>${esc(h.club)}</strong><b>${h.ovr}</b>${ic('down',16)}</summary>
 <div>${h.lg?`<p>${esc(h.lg)}${h.pos?' · '+h.pos+'. miejsce':''}</p>`:''}
 ${careerFigures([[h.m,'Mecze'],...ownNumbers(G.p.pos,h),[h.rt.toFixed(1).replace('.',','),'Śr. ocena']])}</div></details>`).join('');
 return `<section class="pane seasonArchive"><div><strong>Sezony</strong><span>Ocena</span></div>
 ${list||'<p class=emptyNote>Po pierwszym sezonie znajdziesz tu swoje wyniki.</p>'}</section>
 ${ownStory()}${G.fees?.length?recordCard():''}${scoutShelf()}`;
}
function cabinetAlbum(){
 const photos=momentAlbum(),collection=memoryShelf(),capsule=capsuleCard();
 return `${collection}${photos?`<div class="pane cabExtras">${careerFold('book','Zdjęcia z kariery','',photos)}</div>`:''}${capsule}
 ${!collection&&!photos?'<p class="pane emptyNote">Tu znajdziesz swoje zdjęcia, karty i okładki z kolejnych sezonów.</p>':''}`;
}
function cabScr(){
 const page=UI.cabPage||'cups',groups=trophyGroups(),top=groups[0];
 const awards=()=>`${trophyShelf(groups)}${achievementList()}
 <section class="pane cabExtras">${careerFold('dance',G.song?'Cieszynka i śpiew trybun':'Moja cieszynka','',festCard()+songCard())}</section>
 ${typeof townCard!=='undefined'?townCard():''}${latestDecade()}${primeShelf()}${statueCard()}${arenaCard()}`;
 return `<section class="careerUI sideView cabinetView">
 <header class="cabHero ${top?'':'waitingCup'}"><div><div class=label>${esc(G.p.name)}</div><h2>Gablota</h2>
 <div class=cabNumbers><span>Trofea <b>${G.cab?.length||0}</b></span><span>Sezony <b>${G.hist.length}</b></span></div></div>
 <div class=cabSpot aria-hidden=true>${top?trophyArt(top.t,top.i):trophyArt('Liga Mistrzów')}</div></header>
 ${viewSwitch('cabPage',page,[['cups','Trofea'],['album','Album'],['history','Historia']])}
 ${page==='album'?cabinetAlbum():page==='history'?cabinetHistory():awards()}
 </section>`;
}

function seasonMarks(game){
 return game.hist.map(h=>[h.y,h.m,h.rt,h.lift??null]);
}
// The Bronze Ball is only awarded for seasons played in the prime years.
const primeSeason=y=>inPeak({age:G.p.age-(G.year-y)});
function bronzeResult(targetYear){
 if(!G?.wcode)return null;
 const people=MP.wl.filter(p=>p.uid!==MP.uid&&playingCareer(p)&&(!p.world||p.world===G.wcode));
 if(G.phase!=='retired')people.push({name:G.p.name,marks:seasonMarks(G)});
 const seasons=new Map();
 for(const p of people){
  const marks=p.marks||(p.press?[[p.press.year,p.press.m,p.press.rt]]:[]);
  for(const [year,m,rt] of marks){
   if(m<5||!Number.isFinite(rt)||!primeSeason(year))continue;
   if(!seasons.has(year))seasons.set(year,[]);
   seasons.get(year).push({name:p.name,rt});
  }
 }
 const year=targetYear??[...seasons.keys()].sort((a,b)=>b-a).find(y=>seasons.get(y).length>=2);
 const list=seasons.get(year);
 if(!list||list.length<2)return null;
 const low=Math.min(...list.map(x=>x.rt));
 return {year,low,count:list.length,names:list.filter(x=>x.rt===low).map(x=>x.name).sort()};
}
function bronzeCard(){
 if(!G?.wcode||!inPeak(G.p))return '';
 const b=G.sum?.ballon;
 if(b?.pending)return '<p class=mut>🥉 Brązową Piłkę poznamy tuż przed Złotą Piłką.</p>';
 const result=b?.bronze||bronzeResult();
 if(!result)return '<p class=mut>🥉 Brązowa Piłka wymaga dwóch graczy z minimum 5 występami w tym samym sezonie.</p>';
 return `<div class="card bronze"><h3>${trophyArt('Brązowa Piłka')} Brązowa Piłka · ${sy(result.year)}</h3><b>${esc(result.names.join(', '))} · ${result.low.toFixed(2).replace('.',',')}</b>
 <p>Najniższa średnia wśród ${result.count} graczy z minimum 5 występami.</p></div>`;
}
function pressStats(game){
 const h=game.hist.at(-1);
 if(!h)return null;
 return {year:h.y,betrayal:game.lastBetrayal?.year===game.year?game.lastBetrayal.club:null,club:h.club,g:h.g,a:h.a,clean:h.clean||0,rt:h.rt,pos:h.pos,m:h.m,
   triple:game.triples?.at(-1)?.y===h.y,
   final:(f=>f?{won:f.won,text:f.club+' '+finalScore(f)+' '+f.opp,cup:f.cup}:null)(game.roomFinals?.findLast(f=>f.y===h.y)),
   cut:game.cuts?.find(c=>c.y===h.y)?.s||null,
   night:game.nights?.at(-1)?.y===h.y?(n=>n.club+' '+n.gf+':'+n.ga+' '+n.opp)(game.nights.at(-1)):null,
   record:h.g>0&&game.hist.slice(0,-1).every(old=>old.g<h.g)};
}
const PAPER_QUOTES=['„Tabela nie kłamie, ale czasem mruga.”','„Piłka jest okrągła, a boisko nierówne.”','„Najgorszy rzut karny to ten, którego się nie strzela.”','„Dobry trener widzi mecz. Bardzo dobry widzi rezerwowych.”','„W dziewięćdziesiątej minucie wszyscy mają tyle samo lat.”','„Kto nie biega w listopadzie, ten nie tańczy w maju.”','„Derby wygrywa się nogami, a wspomina latami.”'];
const goalWord=n=>n===1?'gol':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'gole':'goli';
function paperStory(p,h){
 const by=withNick(p.name,p.nick),goals=h.g+' '+goalWord(h.g),facts={name:by,club:p.club,old:h.club,goals:h.g,assists:h.a,pos:h.pos,matches:h.m,score:h.final?h.final.text:h.night,cup:h.final?.cup};
 const told=(kind,story)=>{if(typeof pressTell!=='function')return story;const [title,lede]=pressTell(kind,p.name,h.year??h.y,{...facts,...(/^(transfer|betrayal)$/.test(kind)?{}:{club:h.club})},[story.title,story.lede]);return {...story,title,lede};};
 if(h.triple)return told('triple',{kicker:'Potrójna korona',priority:8,title:h.club+' bierze wszystko! '+by+' z trzema pucharami',lede:'Liga, puchar kraju i Liga Mistrzów w jednym sezonie. W klubowej gablocie właśnie zabrakło miejsca.'});
 if(h.night)return told('night',{kicker:'Mecz życia',priority:7,title:by+' zachwyca świat! '+h.night,lede:'Takie mecze ogląda się raz na pokolenie. Kto wyszedł przed końcem, żałuje do dziś.'});
 if(h.final)return told(h.final.won?'final_won':'final_lost',{kicker:'Finał przyjaciół',priority:6.5,sad:!h.final.won,title:h.final.won?by+' zabiera puchar znajomym! '+h.final.text:by+' przegrywa finał ze znajomymi. '+h.final.text,lede:h.final.cup+': przed meczem żartowali w tunelu, po meczu puchar pojechał tylko do jednego domu.'});
 if(h.betrayal&&h.club!==p.club)return told('betrayal',{kicker:'Szok transferowy',priority:6,title:by+' przechodzi do rywala! Kibice '+h.betrayal+' nie kryją złości',lede:'Jeszcze niedawno był pocałunek w herb. Teraz będzie koszulka, na którą trybuny gwizdały latami.'});
 if(h.club!==p.club)return told('transfer',{kicker:'Transfer',priority:5,title:by+' zmienia barwy! '+h.club+' → '+p.club,lede:'Ostatni trening, uścisk dłoni w szatni i nowy adres. '+p.club+' liczy, że to ruch, który odmieni drużynę.'});
 if(Object.hasOwn(CUTS,h.cut||''))return told('haircut',{kicker:'Moda',priority:4.5,title:'„'+cutName(h.cut)+'” hitem sezonu? '+by+' tłumaczy: to był zakład',lede:'Fryzjerzy odmawiają komentarza. Rywale przyznają, że trudno im zachować powagę przy rzutach rożnych.'});
 if(h.pos===1)return told('champion',{kicker:'Mistrzowie',priority:4,title:'Mistrzostwo dla '+h.club+'! '+by+' kończy sezon na szczycie',lede:'Korki od szampana wystrzeliły jeszcze przed końcowym gwizdkiem. Świętowało całe miasto.'});
 if(h.record&&h.g>=3)return told('record',{kicker:'Rekord życia',priority:3,title:by+' bije swój rekord. '+h.g+' goli w sezonie!',lede:'Takiej skuteczności jeszcze tu nie było. Bramkarze ligi mogą wreszcie odetchnąć, przynajmniej do sierpnia.'});
 if(h.a>=15)return told('assists',{kicker:'Reżyser gry',priority:2,title:by+' rozdaje ostatnie podania. Asysty: '+h.a,lede:'Napastnicy zbierają brawa, ale dobrze wiedzą, komu mają dziękować. Bez tych podań nie byłoby bramek.'});
 if(h.m>=8&&h.rt<6.4)return told('slump',{kicker:'Pod lupą',sad:true,priority:2,title:'Trudny sezon w '+h.club+'. '+by+' szuka formy',lede:'Były mecze, o których lepiej zapomnieć. Zapowiada się pracowite lato.'});
 if(!h.m)return told('bench',{kicker:'Na ławce',sad:true,priority:1,title:by+' bez występu. Czy przyjdzie szansa w '+p.club+'?',lede:'Cały sezon w dresie. Cierpliwość to też umiejętność.'});
 return told('liga',{kicker:'Liga',priority:1,title:by+' · '+h.club+' na '+h.pos+'. miejscu w lidze',lede:h.g?goals+' i '+h.m+' występów. Solidnie, choć apetyty były większe.':'Sezon bez fajerwerków, za to z '+h.m+' występami w nogach.'});
}
function sportPaper(){
 const articles=[];
 const people=MP.wl.filter(p=>playingCareer(p)&&p.uid!==MP.uid&&(!p.world||p.world===G.wcode));
 if(G.phase!=='retired')people.push({name:G.p.name,nick:G.p.nick,pos:G.p.pos,club:clubOf().name,press:pressStats(G),you:true});
 for(const p of people)if(p.press)articles.push({...paperStory(p,p.press),...(p.you?frontPage(p.press.year):{}),p,h:p.press});
 articles.sort((a,b)=>b.h.year-a.h.year||b.priority-a.priority||a.title.localeCompare(b.title,'pl'));
 const facts=(h,pos)=>`<p class=paperFacts>Mecze <b>${+h.m}</b>${ownNumbers(pos,h).filter(x=>x[2]!=='Obr.').map(([v,label])=>' · '+capital(label)+' <b>'+(+v)+'</b>').join('')}${h.m?` · Ocena <b>${Number(h.rt).toFixed(2)}</b>`:''}</p>`;
 const face=(x,shot,alt)=>photoTag(person(x.p.name,{you:!!x.p.you,pos:x.p.pos,club:x.p.club,...(x.p.you?{year:x.h.year}:{})}),shot,alt);
 const small=x=>{const v=festPress(x);return `<article class=paperSmall>${v?`<img src="${festPicture(v.fest.m[0],v.who)}" alt="${esc(x.p.name)}: ${FEST_MOVES[v.fest.m[0]][0]}">`:face(x,'face')}<div><small>${esc(x.kicker)} · ${sy(x.h.year)}</small><h3>${esc(x.title)}</h3>${facts(x.h,x.p.pos)}</div></article>`;};
 const [lead,...rest]=articles,year=lead?.h.year??G.year;
 const top=[...articles].filter(x=>x.h.year===year).sort((a,b)=>b.h.g-a.h.g)[0];
 // Last year's winner would spoil nothing, but a vote in progress must stay secret.
 const best=!G.sum?.ballon?.deferred&&!G.sum?.ballon?.pending&&G.rank?.[0];
 return `<section class="card paper">
 <div class=paperTop><span>Rok ${Math.max(1,year-1987)}</span><span>Sezon ${sy(year)}</span><span>Cena 2,50 zł</span></div>
 <header>Piłkarski Kurier</header>
 <div class=paperStrap>Transfery · Wyniki · Opinie</div>
 ${lead?`<article class=paperLead><small>${esc(lead.kicker)}</small><h3>${esc(lead.title)}</h3>
 <figure>${face(lead,lead.h.club!==lead.p.club||lead.sad?'back':'photo',lead.p.name)}<figcaption>${esc(lead.p.name)}, ${esc(lead.p.club)}</figcaption></figure>
 <p class=paperLede>${esc(lead.lede)}</p>${festStrip(festPress(lead))}${facts(lead.h,lead.p.pos)}</article>
 <div class=paperBoxes>${top?.h.g?`<div><small>Liczba sezonu</small><b>${+top.h.g}</b><span>${goalWord(top.h.g)} · ${esc(top.p.name)}</span></div>`:''}
 ${best?`<div><small>Najlepszy na świecie</small><strong>${esc(best.name.replace('👤 ',''))}</strong><span>${esc(best.club)}</span></div>`:''}
 <div class=paperQuote>${G.quote?.y===year?`<small>${esc(G.p.name)} po meczu</small><em>„${esc(G.quote.text)}”</em>`:`<small>Podsłuchane w szatni</small><em>${typeof pressQuote==='function'?pressQuote(year,PAPER_QUOTES[year%PAPER_QUOTES.length]):PAPER_QUOTES[year%PAPER_QUOTES.length]}</em>`}</div></div>`:'<p>Pierwsze wydanie po zakończeniu sezonu.</p>'}
 ${typeof pressBriefs==='function'&&pressBriefs(year).length?`<div class=paperBriefs><small>Krótko</small>${pressBriefs(year).map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:''}
 ${rest.slice(0,3).map(small).join('')}
 ${rest.length>3?`<details><summary>Pozostałe wiadomości (${rest.length-3})</summary>${rest.slice(3).map(small).join('')}</details>`:''}</section>`;
}
// ===== ALBUM: najlepszy mecz z każdego etapu kariery =====
const MOMENT_TITLES={night:'🌟 Mecz życia',young:'Moment młodości',prime:'Moment prime',vet:'Moment weterana'};
function momentText(m){
 const what=m.g>3?goalCount(m.g):m.g===3?'Hat-trick':m.g===2?'Dublet':m.g?'Gol':m.saves>=4?'Obrony: '+m.saves:m.a>1?'Asysty: '+m.a:m.a?'Asysta':m.cs?'Czyste konto':'Ocena '+m.r.toFixed(1).replace('.',',');
 return {what,extra:[m.g&&m.a?'asysty: '+m.a:'','ocena '+m.r.toFixed(1).replace('.',',')].filter(Boolean).join(' · ')};
}
function momentPhoto(phase,m,tilt=0){
 const t=momentText(m),who=person(G.p.name,{you:true,year:m.y,pos:G.p.pos,club:m.club});
 return `<figure class="polaroid ${phase}" style="--tilt:${tilt}deg">${photoTag(who,'photo',t.what)}<figcaption><small>${MOMENT_TITLES[phase]} · ${m.age} lat</small><b>${esc(t.what)} · ${esc(m.opp)} ${m.gf}:${m.ga}</b><span>${esc(m.label)} · ${sy(m.y)}</span><span>${esc(t.extra)}</span></figcaption></figure>`;
}
function goldPhoto(s,tilt=0){
 return `<figure class="polaroid night" style="--tilt:${tilt}deg">${photoTag(person(G.p.name,{you:true,year:s.y,pos:G.p.pos,club:s.club}),'gold','Złota Piłka')}<figcaption><small>🌟 Złota Piłka · ${sy(s.y)}</small><b>${s.text?'„'+esc(s.text)+'”':'Najlepszy piłkarz świata'}</b><span>${esc(s.club)}</span></figcaption></figure>`;
}
function momentCard(s){
 return s.moment&&!s.night?`<section class="card album"><h3>📸 Nowe zdjęcie w albumie</h3>${momentPhoto(s.moment.phase,s.moment,-1.5)}</section>`:'';
}
function momentAlbum(){
 const nights=G.nights||[],same=m=>nights.some(n=>n.y===m.y&&n.label===m.label&&n.opp===m.opp),list=PHASES.filter(([id])=>G.moments?.[id]&&!same(G.moments[id]));
 const cups=(G.cupShots||[]).slice().reverse().map((s,i)=>cupPage(s,i%2?-1:1)).join('');
 const team=(G.teamPhotos||[]).filter(t=>!(G.cupShots||[]).some(s=>s.y===t.y&&s.cup===t.label)).reverse().map((t,i)=>`<figure class="polaroid team" style="--tilt:${i%2?1:-1}deg"><img src="${teamPhoto(t)}" alt="Wspólne zdjęcie"><figcaption><small>Razem · ${sy(t.y)}</small><b>${esc(t.label)}</b><span>${esc(t.club)} · ${t.people.map(p=>esc(p.name)).join(', ')}</span></figcaption></figure>`).join('');
 const crowns=(G.triples||[]).slice(-3).reverse().map((s,i)=>triplePage(s,i%2?-1:1)).join('');
 const finals=(G.roomFinals||[]).slice(-4).reverse().map((f,i)=>finalPage(f,i%2?1:-1)).join('');
 const gold=(G.goldShots||[]).slice(-4).reverse().map((s,i)=>goldPhoto(s,i%2?1.5:-1.5)).join('');
 return list.length||team||nights.length||gold||crowns||finals||cups?`<section class="card album"><h3>📸 Album kariery</h3>${crowns}${gold}${cups}${finals}${nights.map((n,i)=>momentPhoto('night',n,i?1.5:-1.5)).join('')}<div class=momentRow>${list.map(([id],i)=>momentPhoto(id,G.moments[id],[-2,1.5,-1][i])).join('')}</div>
 ${team}<p class=mut>Najlepszy mecz młodości (do 27 lat), prime (28–33) i weterana (od 34). Lepszy występ podmienia zdjęcie.</p></section>`:'';
}
function rankScr(){
 const tabs=G?.wcode?[['room','🏆 Pokój']]:[];
 tabs.push(['paper','📰 Prasa'],['world','🌍 Świat'],['mp','👥 Znajomi']);
 const selected=tabs.some(([id])=>id===UI.rk)?UI.rk:tabs[0][0];
 return `<div class="seg rankTabs" style="margin-bottom:10px">${tabs.map(([id,label])=>`<button class="${selected===id?'on':''}" data-a=rk data-k="${id}">${label}</button>`).join('')}</div>`+
   (selected==='room'?roomRank():selected==='paper'?sportPaper()+recordCard():selected==='mp'?mpScr():worldRank());
}
function rivalTimeline(rows){
 if(rows.length<2||G.phase==='retired')return '';
 const [a,b]=rows;
 const years=(G.rivalHistory||[]).filter(h=>h.pair.every(x=>x.uid===a.uid||x.uid===b.uid));
 const lead=years.filter(h=>h.pair[0].uid===a.uid&&h.pair[0].points>h.pair[1].points).length;
 const behind=years.filter(h=>h.pair[0].uid===b.uid&&h.pair[0].points>h.pair[1].points).length;
 const gap=a.points-b.points;
 const previous=years.filter(h=>h.pair[0].points!==h.pair[1].points).at(-1);
 const oldGap=previous?previous.pair[0].points-previous.pair[1].points:0;
 const story=!gap?'Łeb w łeb. O prowadzeniu rozstrzygnie kolejny punkt.':
  previous&&previous.pair[0].uid!==a.uid?esc(a.name)+' odrabia '+oldGap+' pkt i przejmuje prowadzenie!':
  gap<oldGap?esc(b.name)+' zmniejsza stratę z '+oldGap+' do '+gap+' pkt.':
  gap>oldGap&&oldGap?esc(a.name)+' powiększa przewagę o '+(gap-oldGap)+' pkt.':'';
 return `<section class="card derbyBook"><small>⚔ ODWIECZNI RYWALE</small><h3>${esc(a.name)} vs ${esc(b.name)}</h3>
 <b>${a.points} : ${b.points} pkt</b> · ${a.points===b.points?'Remis':'Przewaga '+(a.points-b.points)+' pkt'}
 ${story?`<p>${story}</p>`:''}${years.length?`<details><summary>Sezony na prowadzeniu · ${lead} : ${behind}</summary><p>Stan na początku każdego wspólnego sezonu w TOP 2.</p>
 ${years.slice().reverse().map(h=>`<p>${sy(h.year)} · ${h.pair[0].points===h.pair[1].points?'Remis':esc(h.pair[0].name)} · ${h.pair[0].points} : ${h.pair[1].points}</p>`).join('')}</details>`:''}</section>`;
}
// New players can come until the fifth season.
const roomInvite=()=>G.year<2030&&G.phase!=='retired'&&playerAccount?.active&&playerFriends?.partyButton(G.wcode,'s')||'';
function roomRank(){
 const source=G.phase==='retired'
   ?[{...G.career,uid:MP.uid,ret:true,secret:secretShare(G),club:G.career.club||clubOf().name},...comparisonPlayers()]
   :MP.wl.filter(playingCareer);
 const rows=source.filter(x=>!x.world||x.world===G.wcode)
   .map(x=>({...x,points:roomPoints(playingCareer(x)?{...x,secret:null}:x)}))
   .sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'pl')||String(a.uid).localeCompare(String(b.uid)));
 const header=`<h2>🏆 Ranking pokoju · ${esc(G.wcode)}</h2>${roomInvite()}`;
 const status=MP.roomStatus==='offline'?'Brak połączenia. Wyniki mogą być nieaktualne.':MP.roomStatus==='loading'?'Pobieram wyniki…':'';
 if(!rows.length)return header+`<div class=card>${status||'Brak aktywnych karier w pokoju.'}</div>`;
 const best=rows[0].points;
 let place=0;
 return header+rivalTimeline(rows)+`<div class=card>
 ${status?`<p class=mut>${status}</p>`:''}
 <table class="hrt roomRank" aria-label="Punkty kariery graczy w pokoju">
 <thead><tr><th scope=col>#</th><th scope=col style="text-align:left">Zawodnik</th><th scope=col>Pkt</th><th scope=col>Strata</th></tr></thead>
 <tbody>${rows.map((x,i)=>{
   if(!i||x.points!==rows[i-1].points)place=i+1;
   const me=x.uid===MP.uid;
   return `<tr class="p${place}${me?' mine':''}"><td>${place}</td>
   <td class=hn><b>${esc(x.name)}${me?' (Ty)':''}</b><small>${esc(x.club)} · ${playingCareer(x)?esc(sy(x.y)):'Koniec kariery'}</small></td>
   <td><b>${x.points}</b></td><td>${place===1?'👑 Lider':best-x.points}</td></tr>`;
 }).join('')}</tbody></table>
 <p class=mut>Liczą się punkty za całą karierę. Strata pokazuje, ile punktów brakuje do pierwszego miejsca.</p>
 </div>${bronzeCard()}`;
}
function mpScr(){
 const retired=new Set(MP.list.filter(x=>!playingCareer(x)).map(x=>x.uid));
 const me=MP.uid,l=MP.list.filter(x=>x.v>=3&&playingCareer(x)).sort((a,b)=>careerScore(b)-careerScore(a)),peers=(Array.isArray(MP.peers)?MP.peers:Object.values(MP.peers||{})).map(p=>p&&p.state?p.state:p).filter(p=>p&&p.name&&playingCareer(p)&&!retired.has(p.uid));
 return `<h2>Liga znajomych</h2>${playerFriends?.card()||''}${MP.ok?'':`<div class=card><p>Multiplayer jest wyłączony (brak połączenia z serwerem). ${esc(MP.err)}</p><p class=mut>Wyślij znajomym link do gry i wpiszcie ten sam kod świata przy nowej karierze.</p></div>`}
${G&&G.wcode?`<div class=card><h3>🌍 Świat: ${esc(G.wcode)}</h3><p class=mut>Ten sam świat i ligi dla wszystkich z tym kodem. Gracze są zawodnikami swoich klubów (👤 w kadrach). Gdy ktoś online jest sezon za Tobą, gra czeka.</p>${MP.wl.map(x=>`<p><b>${esc(x.name)}</b> · ${esc(x.club)} · sezon ${esc(sy(x.y))} · OVR ${esc(x.ovr)}</p>`).join('')||'<p class=mut>Jesteś sam w tym świecie.</p>'}${roomInvite()}<label style="display:flex;gap:8px;align-items:center"><input type=checkbox style="width:22px" data-a=nowait ${UI.nowait?'checked':''}> Nie czekaj na innych</label></div>`:'<div class=card><p class=mut>Gra solo. Wspólny świat włączysz kodem przy tworzeniu nowej kariery.</p></div>'}
<div class=card><h3>Na żywo teraz</h3>${peers.length?peers.map(p=>`<p>🟢 <b>${esc(p.name)}</b> · ${esc(p.club||'')} · ocena ${p.ovr|0}</p>`).join(''):'<p class=mut>Nikt inny nie jest teraz online.</p>'}</div>
<div class=card><h3>Ranking karier</h3>${rankList(l.map(x=>Object.assign({},x,{me:x.uid===me,sub:x.club})),'Brak graczy. Skończ sezon, żeby trafić do rankingu.')}</div>
<div class=card><h3>Wspólna Złota Piłka</h3><p class=mut>Wyniki sezonu znajomych wchodzą do Twojego plebiscytu (ikonka 👤). Wyższa ocena sezonu wygrywa.</p></div>
<div class=card><h3>Dziennik</h3>${MP.feed.length?MP.feed.map(f=>`<p>📣 <b>${esc(f.n)}</b> ${esc(f.t)}</p>`).join(''):'<p class=mut>Cisza… zagraj sezon!</p>'}<div class=row><button class="btn s sm" data-a=react data-e=👏>👏</button><button class="btn s sm" data-a=react data-e=🔥>🔥</button><button class="btn s sm" data-a=react data-e=😮>😮</button></div></div>`;}
function worldRank(){
 const week=!UI.rankAll,list=week?weekCareers():allTimeCareers();
 return `<h2>🏆 Globalny ranking karier</h2>${rankTabs()}<div class=card>${week?weekNote(list):'<p class=mut>Wszystkie zakończone kariery według liczby punktów.</p>'}${rankingStatus()}${rankList(list.slice(0,UI.rankLimit||20),week?'W tym tygodniu nikt jeszcze nie skończył kariery.':'Brak zakończonych karier.')}${moreCareers(list.length,20)}</div>
 <div class=card><h3>Ostatni plebiscyt Złotej Piłki</h3>${G&&G.rank?G.rank.map((c,i)=>`<p class="${c.you?'pl':''}">${i+1}. ${esc(c.name)} <span class=mut>${esc(c.club)}</span></p>`).join(''):'<p class=mut>Pierwszy plebiscyt po sezonie.</p>'}</div>`;}
// ===== RENDER =====
// Change only what differs. Rebuilding a whole screen many times a second is slow on phones.
function morph(from,to){
 const old=[...from.childNodes];const now=[...to.childNodes];
 // Rows with a key move as a whole, so a new match only adds one row on top.
 if(now[0]?.dataset?.k){
  const rows=new Map(old.map(x=>[x.dataset?.k,x]));
  now.forEach((b,i)=>{const a=rows.get(b.dataset?.k);rows.delete(b.dataset?.k);const row=a&&(a.isEqualNode(b)||a.open&&a.innerHTML===b.innerHTML)?a:b;if(from.childNodes[i]!==row)from.insertBefore(row,from.childNodes[i]||null);});
  while(from.childNodes.length>now.length)from.lastChild.remove();
  return;
 }
 now.forEach((b,i)=>{
  const a=old[i];
  if(!a)return from.appendChild(b);
  if(a.nodeName!==b.nodeName)return from.replaceChild(b,a);
  if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}
  // A running celebration keeps its confetti.
  if(a.nodeName==='TEMPLATE'){if(a.innerHTML!==b.innerHTML)from.replaceChild(b,a);return;}
  if(a.isEqualNode(b)||a.dataset?.keep&&a.dataset.keep===b.dataset.keep)return;
  for(const {name} of [...a.attributes])if(!b.hasAttribute(name)&&name!=='open')a.removeAttribute(name);
  for(const {name,value} of b.attributes)if(a.getAttribute(name)!==value)a.setAttribute(name,value);
  morph(a,b);
 });
 old.slice(now.length).forEach(x=>x.remove());
}
function setHtml(el,html,inPlace){
 // Only the room picker is synced explicitly after a refresh.
 if(!inPlace||!el.firstChild||UI.screen!=='lobby'&&/<(input|select|textarea)/.test(html)||!document.createElement)return void(el.innerHTML=html);
 const box=document.createElement('template');box.innerHTML=html;morph(el,box.content);
}
function render(){let h='';const inGame=!!G&&G.phase;
 if(UI.screen==='manager'&&(G?.manager||UI.mgLobby))h=ManagerView.screen();else if(UI.screen==='lobby')h=lobbyScr();else if(UI.screen==='create')h=create();else if(UI.screen==='tasks')h=tasksScr();else if(!G||UI.screen==='home')h=home();else if(UI.tab==='table')h=tableScr();else if(UI.tab==='club')h=clubScr();else if(UI.tab==='cab')h=cabScr();else if(UI.tab==='rank')h=rankScr();
 else{const f={hub,agent:scoutCard,barber:barberScr,playing:playScr,summary:sumScr,events:evScr,alloc:allocScr,offers:offScr,retired:retScr}[UI.sub||G.phase];h=UI.sub==='tbcfg'?tbCfg():UI.sub==='tbres'?tbRes():UI.sub==='shop'?shopScr():f();}
 const nav=UI.screen==='manager'?ManagerView.nav():G&&G.p&&UI.screen==='game'?`<nav>${[['game','⚽','Gra'],['table','📊','Tabela'],['club','🏟','Kluby'],['cab','🏆','Gablota'],['rank','🌍','Ranking']].map(([k,i,t])=>`<button class="${UI.tab===k?'on':''}" data-a=tab data-k=${k}>${i}<br>${t}</button>`).join('')}</nav>`:'';
 const k=[UI.screen,UI.screen==='manager'?UI.mgPage:UI.tab,UI.sub,G&&G.phase,UI.cmp,UI.rk].join('|'),same=UI.sk===k,y=same?(UI.sy||0):0;UI.sk=k;
 // The shop and casino restart their animations on every change.
 setHtml(app,`<div>${UI.toast?`<div class=toast>${esc(UI.toast)}</div>`:''}</div><main>${h}</main>${nav||'<nav hidden></nav>'}<div>${UI.screen==='manager'?'':overlay()}</div>`,same&&(UI.screen==='lobby'||!UI.sub&&['game','home','tasks'].includes(UI.screen)));
 if(UI.screen==='lobby'&&!UI.connecting){
  const picker=document.querySelector('[data-a=lobbyNum]');
  if(picker)picker.value=picker.querySelector('[selected]').value;
 }
 if(!same||window.scrollY!==y)window.scrollTo(0,y);
 while(PHOTOS.size>90)PHOTOS.delete(PHOTOS.keys().next().value);
 if(h.includes('data-wait='))watchMemories();
 playerFriends?.peek();
 runScene();if(typeof runReel==='function')runReel();runSigStage();if(typeof runNye==='function')runNye();}
function startPlay(){
 const season=G.S;
 LIVE.seen={};UI.play={i:season.cursor||0};UI.starts={};UI.fb={};clearInterval(UI.tm);
 if(G.wcode)syncListen();
 if(UI.play.i>=season.m.length)return;
 if(typeof eraOwed==='function')eraOwed(G);
 // Finals of seasons started before the change: the goalkeeper only has the penalties.
 if(G.p.pos==='GK')for(const m of season.m)if(m.lastMinute&&!m.startTeam&&!m.kicker&&!m.shootout)m.lastMinute=false;
 UI.tm=setInterval(()=>{
  if(G?.S!==season||G.phase!=='playing'||UI.screen!=='game')return clearInterval(UI.tm);
  if(UI.tab!=='game'||UI.celeb.length||LIVE.on||typeof ERA!=='undefined'&&ERA.on)return;
  if(UI.play.i>=season.m.length)return clearInterval(UI.tm);
  if(liveCheck()){if(UI.stopped!==season.cursor){UI.stopped=season.cursor;save();}return;}
  season.cursor=++UI.play.i;
  if(season.cursor>=season.m.length){clearInterval(UI.tm);save();}
  UI.sy=window.scrollY;render();
 },90);
}
window.addEventListener('pagehide',()=>{if(G?.phase==='playing')save();});
async function seasonRoster(){
 if(!G.wcode||G.year<2027||G.year%2===0)return;
 if(!MP.ok||!MP.db.nationalRoster)throw Error('offline');
 const players=await MP.db.nationalRoster(G.wcode,G.year,{uid:MP.uid,name:G.p.name,pos:G.p.pos,ovr:G.p.ovr});
 return players.map((x,i)=>({...x,self:x.uid===MP.uid,
   display:players.some(y=>y.uid!==x.uid&&y.name===x.name)?x.name+' #'+(i+1):x.name}));
}
async function simulateSeason(){
 if(G.wager?.offer&&!G.wager.accepted){G.wager.cancel=true;save();await syncWager();}
 if(!G.wcode)return runSeason(G);
 if(!MP.ok||!MP.db.europe)throw Error('offline');
 const me={uid:MP.uid,name:G.p.name,pos:G.p.pos,...clubEntry(G)};
 const [roster,players]=await Promise.all([seasonRoster(),
   MP.db.clubRoster?.(G.wcode,G.year,me,G.year===2026?G.drawPlayers:[])]);
 if(!players)return runSeason(G,roster,await MP.db.europe(G.wcode,G.year,()=>buildEurope(G)));
 const room=players.map((x,i)=>({...x,self:x.uid===MP.uid,...(x.uid===MP.uid&&x.club&&x.club!==me.club?clubEntry(G):{}),
   name:players.some(y=>y.uid!==x.uid&&y.name===x.name)?x.name+' #'+(i+1):x.name}));
 if(!room.some(x=>x.self))room.push({...me,self:true});
 const cups=await MP.db.europe(G.wcode,G.year,()=>buildEurope(G,room));
 const season=runSeason(G,roster,cups,room);
 season.roomNames=Object.fromEntries(room.map(x=>[x.uid,x.name]));
 return season;
}
async function seasonAction(fn){
 UI.connecting=true;
 try{await fn();}
 catch(e){console.error(e);lobbyNotice('Nie udało się zsynchronizować sezonu. Spróbuj ponownie.');}
 finally{UI.connecting=false;render();}
}
async function beginSeason(){
 G.S=await simulateSeason();G.phase='playing';save();mpPublish();startPlay();
}
function shootoutKey(m){return [G.wcode,G.S.year,m.comp,m.label,m.hn,m.an].join('|');}
function myKick(m){
 const name=m.comp==='N'?G.S.myPL:G.S.myClubName;
 return m.min>0&&(!m.kicker||(m.kicker.team===m.me&&m.kicker.name===(name||G.p.name)));
}
async function kickTurn(m){
 const id=shootoutKey(m);
 const turn=await MP.db.shootout(G.wcode,id+'|turn',{kicker:m.kicker,until:Date.now()+45000});
 m.kicker=turn.kicker;
 return turn.until;
}
async function waitForKick(m,until){
 while(Date.now()<until){
  const shot=await MP.db.shootout(G.wcode,shootoutKey(m),null);
  if(shot){resolvePenalty(G,m,shot);return;}
  await new Promise(resolve=>setTimeout(resolve,1500));
 }
}
async function settleKick(m,side,moment=null,guard=null){
 if(m.shootout)return m.shootout;
 if(side!=null&&!myKick(m))throw Error("Wrong shooter");
 const id=shootoutKey(m);
 const keeper=Math.floor(seeded(id+'|keeper')()*3);
 const won=side==null?m.pen==='k+':side!==keeper;
 let result={winner:won?m.me:m.opp,side,keeper,shooter:side==null?null:m.kicker?.name||G.p.name,team:m.me};
 if(guard){
  const [pick,shot]=guard.kicks.at(-1);result={winner:guard.won?m.me:m.opp,side:shot,keeper:pick,shooter:m.kicker?.name||G.p.name,team:m.me,guard:guard.kicks};
 }
 if(moment){
  result.moment=moment;
  if(moment.goal)result.winner=moment.goal>0?m.me:m.opp;
 }
 if(G.wcode)result=await MP.db.shootout(G.wcode,id,result);
 resolvePenalty(G,m,result);
 return result;
}
async function autoFinals(){
 for(const m of G.S.m)if(finalPenalty(m)&&!m.shootout){
  const moment=m.lastMinute&&G.wcode&&m.kicker?await playSequence(m):null;
  if(m.shootout)continue;
  if(G.wcode&&m.kicker){
   const until=await kickTurn(m);
   if(!myKick(m))await waitForKick(m,until);
  }
  await settleKick(m,null,moment);
 }
}
function toSummary(){clearInterval(UI.tm);G.friends=mpFriends();const sum=finishFlow(G,true);settleRaces(G,sum,raceRoom(),MP.uid);if(ballonWaits().length)sum.raceWait=true;friendRivalSum(sum);G.phase='summary';UI.sub=null;
 takeTeamPhoto(sum);takeStarPhoto(sum);settleRoomFinals(sum);seasonScenes(sum);if(sum.buzz)UI.celeb.push({buzzEnd:sum.buzz});if(sum.curse)UI.celeb.push({curse:sum.curse,y:sum.y});if(sum.sig?.up)UI.celeb.push({sig:sum.sig,y:sum.y});if(sum.stay)UI.celeb.push({stay:sum.stay});if(sum.secret)UI.celeb.push({secret:sum.secret});if(sum.move)UI.celeb.push({move:sum.move});
 [...sum.tro,...sum.aw].filter(t=>t.big&&!t.gold&&!(sum.fete&&t.t.startsWith('Mistrzostwo — '))&&t.t!==sum.teamPhoto?.label&&!G.S.cupSeen?.some(c=>t.t.startsWith(c))&&!sum.roomFinals?.some(f=>f.won&&f.cup===t.t)&&!SOLO_AWARD.test(t.t)&&!sum.triple?.trophies.includes(t.t)).forEach(t=>celebrate(t.gold?'ZŁOTA PIŁKA!':t.t,t.gold?`${G.p.name} jest najlepszym piłkarzem świata!`:`Sezon ${sy(sum.y)}`,trophyArt(t.t,t.i),t.gold,{page:{kind:sum.tro.includes(t)?'trophy':'award'}}));
 raceNight(sum);
 if(sum.form?.change>0)celebrate(sum.form.kind==='historic'?'HISTORYCZNY SEZON!':'SUPER SEZON!',`Upgrade: ${sum.form.ovr-sum.form.change} → <b>${sum.form.ovr} OVR</b>`,'⬆️',true,{page:{kind:'form',value:'+'+sum.form.change}});
 if(sum.dance?.won)celebrate('OSTATNI TANIEC!',sum.dance.name+'. Cel życia zrealizowany!','🕺',true,{page:{kind:'dance'}});
 if(sum.statue)celebrate('POMNIK ODSŁONIĘTY!',esc(sum.statue)+' stawia Ci pomnik przed stadionem.',trophyArt('Pomnik przed stadionem'),true,{page:{kind:'statue'}});
 celebrateOrigin(sum.origin);
 if(sum.record?.beaten)celebrate('REKORD KLUBU!',`${sum.record.done} w sezonie. Poprzedni rekord: ${sum.record.text}.`,'📜',false,{page:{kind:'record',value:String(sum.record.value)}});
 if(typeof wallPage==='function')wallPage(sum.wall);
 if(sum.promo)celebrate('AWANS!',`${sum.club} w górę — ${sum.newLg}`,'⬆️',false,{page:{kind:'promo'}});if(sum.rel)celebrate('Spadek…',`${sum.club} spada do ${sum.newLg}`,'⬇️',false,{page:{kind:'rel'}});
 mpAnnounce(sum);mpPublish();mpPresence();ballonStart(sum);if(typeof packReel==='function')packReel(sum);save();}
function mpAnnounce(sum){if(sum.move?.won)mpEmit('przeżywa drugą młodość. Teraz gra '+POS_PLACE[sum.move.to]+' 🔁');if(sum.curse?.kind==='start')mpEmit('przegrywa trzeci finał z rzędu. Kibice mówią o klątwie 🐈‍⬛');if(sum.curse?.kind==='end')mpEmit('zdejmuje klątwę i wygrywa finał: '+sum.curse.cup+'! 🧿');if(sum.sig?.lvl===5&&sum.sig.up)mpEmit('ma zagranie swojego nazwiska: '+sigMove(G)[1].toLowerCase()+' „'+sigName()+'” ✨');if(sum.stars?.people[0].self)mpEmit('i cały pokój: '+sum.stars.gf+':'+sum.stars.ga+' z Gwiazdami świata! 🌟');if(sum.arena)mpEmit(sum.arena.stand?'ma trybunę swojego imienia w klubie '+sum.arena.club+' 🏟️':'ma stadion swojego imienia: '+arenaTitle(G.p.name)+' ('+sum.arena.club+')! 🏟️');for(const f of sum.roomFinals||[])if(f.won)mpEmit('wygrywa finał między Wami! '+f.club+' '+finalScore(f)+' '+f.opp+' ⚡');if(sum.song)mpEmit('ma własną piosenkę na trybunach: „'+songLines(sum.song)[0]+'” 🎵');if(sum.triple)mpEmit('zdobywa POTRÓJNĄ KORONĘ z klubem '+sum.triple.club+'! 👑');if(sum.night)mpEmit('rozgrywa mecz życia: '+sum.night.club+' '+sum.night.gf+':'+sum.night.ga+' '+sum.night.opp+' 🌟');[...sum.tro,...sum.aw].filter(t=>t.big&&!t.gold&&!(sum.raceWait&&SOLO_AWARD.test(t.t))).forEach(t=>mpEmit(t.gold?'wygrywa ZŁOTĄ PIŁKĘ! 🏆':`zdobywa: ${t.t} (${sy(sum.y)})`));if(sum.promo)mpEmit(`awansuje do ${sum.newLg}!`);}
function toEvents(){delete G.eventResult;G.evN=G.ev.length;if(G.ev.length)G.phase='events';else toAlloc();save();}
function toAlloc(){G.phase='alloc';UI.al={pts:Math.max(0,G.pend.pts),sk:{...G.p.sk}};}
async function turbo(n,stop){const rows=[],log=[];let note='';
 for(let i=0;i<n;i++){if(G.phase==='retired')break;if(preseasonChoice()){note='Turbo zatrzymane. '+preseasonChoice()+'.';break;}if(secretOpen(G))takeSecret(G,secretDeal(G,MP.uid||'')[1],MP.uid||'');if(sigOpen(G)){const list=sigDeal(G);pickSig(G,list[Math.floor(seeded('zagranie|'+G.p.name)()*list.length)][0]);}if(i>0&&mpWait()){note='Turbo zatrzymane — czekasz na '+mpWait().name+'.';break;}try{G.S=await simulateSeason();await autoFinals();}catch{note='Turbo zatrzymane — nie udało się zsynchronizować sezonu.';break;}
  G.friends=mpFriends();const sum=finishFlow(G);settleRaces(G,sum,raceRoom(),MP.uid);takeTeamPhoto(sum);takeStarPhoto(sum);takeCupShots();settleRoomFinals(sum);reportWager(sum.y);checkTasks(sum,true);friendRivalSum(sum);mpAnnounce(sum);
  // A change of position is never decided by the fast mode.
  G.ev.filter(id=>id!=='coachIdea').forEach(id=>EV[id].o[EV[id].prime?1:0][1](G));G.ev=[];autoAlloc(G.p,Math.max(0,G.pend.pts));
  const story=sum.origin||G.eventWon;delete G.eventWon;if(story)log.push(sy(sum.y)+' · 📖 Cel życia osiągnięty: '+story.prize);
  const t=[...sum.tro,...sum.aw].map(x=>x.i).join('');rows.push({y:sy(sum.y),club:sum.club,m:sum.st.m,g:sum.st.g,a:sum.st.a,cs:sum.st.cs,saves:sum.st.saves,o:G.p.ovr,t});
  if(sum.prime)log.push(sy(sum.y)+' · '+PRIME[sum.prime.id].title+(sum.prime.cancelled?' · '+sum.prime.cancelled:sum.prime.won?' 🏅 +'+walletE(sum.prime.bonus):' — niezaliczone'));
  if(sum.discovery)log.push(sy(sum.y)+' · 🧬 '+sum.discovery.name+' +'+sum.discovery.delta);
  if(sum.form?.change)log.push(sy(sum.y)+(sum.form.change>0?' · ▲ Super sezon: +'+sum.form.change+' OVR':' · ▼ Słabsza forma: −1 OVR'));
  if(sum.record?.beaten)log.push(sy(sum.y)+' · 📜 Rekord klubu: '+sum.record.done);
  if(sum.plan)log.push(sy(sum.y)+' · '+sum.plan.message);
  sum.tro.concat(sum.aw).filter(x=>x.big).forEach(x=>log.push(`${sy(sum.y)}: ${x.i} ${x.t}`));if(sum.promo)log.push(`${sy(sum.y)}: ⬆️ awans (${sum.newLg})`);
  if(sum.fall)log.push(sy(sum.y)+' · 🏚️ '+sum.fall.club+' bankrutuje');
  if(sum.triple)log.push(sy(sum.y)+' · 👑 Potrójna korona: '+sum.triple.club);
  for(const f of sum.roomFinals||[])log.push(sy(sum.y)+' · ⚡ Finał między Wami: '+f.club+' '+finalScore(f)+' '+f.opp);
  if(sum.stickers?.length)log.push(sy(sum.y)+' · 📒 Do albumu: '+sum.stickers.join(', '));
  if(sum.nye)log.push(sy(sum.y)+' · 🎆 Karta: '+sum.nye.join(', '));
  if(sum.nyePrize)log.push(sy(sum.y)+' · 🎁 Zadania eventowe: '+sum.nyePrize.join(', '));
  if(sum.song)log.push(sy(sum.y)+' · 🎵 Kibice układają o Tobie piosenkę');
  if(sum.night)log.push(sy(sum.y)+' · 🌟 Mecz życia: '+sum.night.club+' '+sum.night.gf+':'+sum.night.ga+' '+sum.night.opp);
  if(sum.back)log.push(sy(sum.y)+(sum.back.kind==='ovation'?' · 👏 Szpaler: ':' · 📢 Gwizdy: ')+sum.back.club);
  if(sum.scandal)log.push(sy(sum.y)+' · 🚨 '+sum.scandal.club+' ukarany za '+sum.scandal.about);
  if(sum.nick)log.push(sy(sum.y)+' · Nowy przydomek: „'+sum.nick+'”');
  if(sum.statue)log.push(sy(sum.y)+' · 🗽 Pomnik: '+sum.statue);
  if(sum.curse){if(sum.curse.kind==='start')answerCurse(G,'granny');log.push(sy(sum.y)+({start:' · 🐈‍⬛ Klątwa: trzeci przegrany finał z rzędu',more:' · 🐈‍⬛ Klątwa trwa, przegrane finały: '+sum.curse.n,end:' · 🧿 Klątwa zdjęta: '+sum.curse.cup})[sum.curse.kind]);}
  if(sum.sig?.up)log.push(sy(sum.y)+' · ✨ '+sigMove(G)[1]+': '+SIG_LEVELS[sum.sig.lvl].toLowerCase());
  if(sum.stay)log.push(sy(sum.y)+' · ❤️ '+sum.stay.n+' lat w klubie '+sum.stay.club);
  if(sum.move)log.push(sy(sum.y)+' · 🔁 '+(sum.move.won?'Druga młodość '+POS_PLACE[sum.move.to]:'Trudny początek '+POS_PLACE[sum.move.to]));
  if(sum.secret)log.push(sy(sum.y)+' · 🤫 Tajne zadanie wykonane');
  if(sum.arena)log.push(sy(sum.y)+(sum.arena.stand?' · 🏟️ Trybuna Twojego imienia: ':' · 🏟️ Stadion Twojego imienia: ')+esc(sum.arena.club));
  if(sum.home?.goal)log.push(sy(sum.y)+' · 🤝 '+(sum.home.won?'Słowo dotrzymane: ':'Nie udało się dotrzymać słowa: ')+sum.home.goal.text);
  if(sum.stars)log.push(sy(sum.y)+' · 🌟 Mecz gwiazd pokoju '+sum.stars.gf+':'+sum.stars.ga);
  if(sum.recordLost)log.push(sy(sum.y)+' · 💶 '+recordLostText(sum.recordLost));
  if(sum.dance){endCareer();note='Ostatni taniec: '+(sum.dance.won?'cel życia zrealizowany!':'cel nieosiągnięty.');break;}
  const gold=sum.aw.some(a=>a.gold)||(sum.nt&&sum.nt.won);
  G.offers=genOffers(G);const pi=autoPick(G);if(!G.offers[pi].stay)log.push(`${sy(sum.y)}: transfer → ${G.clubs[G.offers[pi].cid].name}`);
  if(G.offers[pi].signBonus)log.push(sy(sum.y)+' · Premia za podpis +'+walletE(G.offers[pi].signBonus));
  const paid=applyOffer(G,pi);if(paid?.record){log.push(sy(paid.y)+' · 🚁 Rekord transferowy świata: '+mln(paid.fee));mpEmit(recordNews(paid));}
  if(renewalText())log.push(sy(G.year)+' · 🔁 '+renewalText());
  if(homeOpen(G)){giveHome(G,'promise');log.push(sy(G.year)+' · ❤️ Powrót do domu: '+clubOf().name);}
  if(takeGift(G,'young'))log.push(sy(G.year)+' · ⏳ Nagroda za historię: Wieczna młodość');
  {const lvl=townGrows(G);if(lvl)log.push(sy(G.year)+' · 🏟️ Twoje miasto: '+['','pełny stadion','nowa trybuna','pomnik na rynku'][lvl]);}
  if(takeHeir(G,true))log.push(sy(G.year)+' · 🎽 Pod skrzydła trafia '+G.heir.name+', '+G.heir.age+' lat');
  const lost=watchRecord(G);if(lost)log.push(sy(G.year)+' · 💶 '+recordLostText(lost));
  if(numberClash()){const used=usedNumbers(),n=freeNumber(null,used,G.p.pos);G.p.clubNum=n;(G.p.clubNums??={})[clubOf().name]=n;log.push(sy(G.year)+' · Numer '+ownNumber(G.p)+' jest tu zastrzeżony, grasz z '+n);}
  if(G.p.age>=45){note='Czeka Cię ostatni taniec.';break;}
  if(stop&&gold){note='Zatrzymano: sukces życia! 🏆';break;}}
 if(G.phase==='retired'){hofAdd(G.career);}
 mpPublish(G.phase==='retired');mpPresence();
 UI.tbr={rows,log:log.slice(-14),note:note||`Przewinięto ${rows.length} sezon(y).`};UI.sub=G.phase==='retired'?null:'tbres';save();}
function act(a,d,el){
 if(a==='musicQuick')return toggleMusic();
 if(UI.connecting||UI.screen==='home'&&playerAccount?.loading)return;
 // Any other action cancels the retirement question.
 UI.quit=a==='quit';
 switch(a){
 case'manager':return ManagerView.act(d);
 case'account':playerAccount?.open();return;
 case'friends':playerFriends?.open();return;case'party':playerFriends?.openParty(d.c);return;case'box':playerFriends?.openBox();return;case'keep':playerFriends?.openKeep();return;
 case'settings':openSettings();return;
 case'tasksopen':UI.tasksFrom=UI.screen;UI.screen='tasks';UI.page??=typeof nyeOpen==='function'&&nyeOpen()?'event':PAGES.find(p=>p.tasks.some(t=>!tGet()[t.id]))?.id;syncAlbum();break;
 case'albumlink':openAlbumLink();return;
 case'taskback':UI.screen=UI.tasksFrom==='game'&&G?.p?'game':'home';break;
 case'albumpage':UI.page=d.k;break;
 case'sticker':openSticker(d.k);return;
 case'nye':openNye();return;
 case'barSide':UI.barTop=!UI.barTop;refreshInstall();return;
 case'installGame':installGame();return;
 case'cel':if(UI.celeb[0]?.scene?.type==='song')hushSong();UI.celeb.shift();if(UI.filmNext&&!UI.celeb.length){UI.filmNext=false;if(G?.phase==='retired')setTimeout(showCareerFilm,0);}break;
 case'skrot':reelStep(d.k);break;
 case'sing':playSong();return;
 case'press':answerPress(+d.i);break;
 case'buzz':answerBuzz(d.k);break;
 case'curse':if(UI.celeb[0]?.curse?.kind==='start'&&answerCurse(G,d.k))save();break;
 case'sig':if(sigDeal(G).some(m=>m[0]===d.k)&&pickSig(G,d.k)){UI.choose=null;save();lobbyNotice('Od dziś ćwiczysz: '+sigMove(G)[1].toLowerCase()+' ✨');}break;
 case'secret':if(takeSecret(G,d.k,MP.uid||''))save();break;
 case'talent':if(signTalent(G,+d.i)){UI.sel={lg:clubOf().lg,club:null};if(numberClash())UI.welcomeFrom=' ';else welcomeScene('');save();mpPublish();}break;
 case'fest':openFest();return;
 case'story':UI.cr.story=!!d.k;break;
 case'barber':if(G.wcode&&G.phase==='hub'){UI.casino=false;UI.sub='barber';UI.sy=0;}break;
 case'cutpick':if(G.hairPick&&!G.hairPick.s&&Object.hasOwn(CUTS,d.k)){G.hairPick.s=d.k;save();lobbyNotice(G.hairPick.name+' dostaje: '+cutName(d.k)+' 💈');syncHair();}break;
 case'answer':answerInterview(+d.i);break;
 case'clubnum':takeClubNumber(+d.n);return;
 case'offerView':{
  const offer=G.offers?.[+d.i];if(G.phase!=='offers'||!offer)return;
  UI.offerFocus=UI.offerFocus===offer?null:offer;
  UI.neg=null;render();
  const row=app.querySelector('.bid.selected');
  if(row){
   const bottom=app.querySelector('.bidActions').getBoundingClientRect().bottom;
   const limit=app.querySelector('nav')?.getBoundingClientRect().top||window.innerHeight;
   if(row.getBoundingClientRect().top<0||bottom>limit-12)row.scrollIntoView({block:'start'});
  }
  return;
 }
 case'neg':{
  const offer=G.offers?.[+d.i];if(!offer||offer!==UI.offerFocus||!canHaggle(offer))return;
  UI.neg=UI.neg===+d.i?null:+d.i;render();
  app.querySelector('.haggle')?.scrollIntoView({block:'nearest'});return;
 }
 case'haggle':{
  const offer=G.offers[+d.i];UI.neg=null;haggle(G,+d.i,d.k);
  if(!G.offers.includes(offer)){UI.offerFocus=null;UI.sy=0;}
  save();break;
 }
 case'bid':raiseWar(G);save();break;
 case'crisis':{const i=answerCrisis(G,d.k);save();if(i!=null)return act('pickoff',{i});break;}
 case'probe':{const i=answerProbe(G,d.k);save();if(i!=null)return act('pickoff',{i});break;}
 case'letter':G.letterOpen=true;if(typeof drawLetter==='function')drawLetter();save();break;
 case'capsule':if(G.capsule){G.capsule.open=true;save();}break;
 case'dream':if(buryCapsule(G,d.k)){save();window.scrollTo(0,0);UI.sy=0;if(d.k)lobbyNotice('Kapsuła zakopana. Do zobaczenia po karierze.');}break;
 case'room':return createRoom();
 case'enterRoom':return enterRoomCode();
 case'copyRoom':return copyRoomCode(d.c);
 case'closeRoom':
   UI.room=UI.join=null;
   if(location.search.includes('pokoj=')){
     const url=new URL(location.href);
     url.searchParams.delete('pokoj');
     history.replaceState(null,'',url);
   }
   break;
 case'share':shareLink(d.c);return;
 case'joinnew':
 case'new':{
   const slot=a==='joinnew'?[1,2,3].find(n=>!loadN(n)?.p):+d.n;
   if(!slot){
     const list=document.querySelector('.saveList');
     if(list)list.open=true;
     UI.toast='Wszystkie 3 zapisy są zajęte. Zwolnij miejsce, żeby dołączyć.';
     setTimeout(()=>{UI.toast='';render();},4500);
     break;
   }
   UI.slot=slot;G=null;if(MP.dev)MP.uid=MP.dev;mpWorldSub();
   UI.screen='create';UI.cr={name:'',pos:'ATT',num:9,ex:{},left:15,region:'wlkp_n',cn:'',clg:'okr',cstart:true,code:a==='joinnew'?d.c:'',town:'',task:null};
   break;
 }
 case'del':UI.dl=+d.n;break;case'del2':delN(+d.n);UI.dl=0;break;
 case'cdel':{const a=custGet();a.splice(+d.i,1);custSet(a);break;}
 case'ranktime':UI.rankAll=!!d.k;UI.rankLimit=0;break;
 case'weekcard':claimWeek();return;
 case'moreCareers':UI.rankLimit=(UI.rankLimit||Number(d.limit))+20;break;
 case'rk':UI.rk=d.k;break;case'react':mpEmit(`wysyła ${d.e} dla wszystkich`);break;
 case'home':if(UI.screen==='manager')CoachOnline.stop();UI.screen='home';recordActivity();playerAccount?.sync(true);break;case'home2':if(!d.sure&&playerFriends?.mayKeep()){playerFriends.openKeep(true);return;}UI.screen='home';recordActivity();delN(UI.slot);G=null;break;
 case'cont':UI.slot=+d.n;G=loadN(UI.slot);takeUid();playerAccount?.active&&playerAccount.claim(UI.slot);addSaudi(G.clubs);expandLeagues(G.clubs);resetCareerTasks(G);if(G.phase!=='retired')(G.decades||[]).forEach(d=>creditDecadeXI(G,d));UI.bw=null;if(G.phase==='summary')resumeBallon();if(G.phase!=='retired'){upgradeShop(G);save();}UI.sel={lg:G.clubs[G.cid].lg,club:null};mpWorldSub();if(G.phase!=='retired')mpPublish();mpPresence();UI.screen='game';recordActivity();UI.tab='game';if(G.phase==='playing'){startPlay();}if(G.phase==='alloc')toAlloc();if(G.phase==='retired'&&G.manager)ManagerView.resume();break;
 case'pos':UI.cr.pos=d.k;UI.cr.ex={};UI.cr.left=15;if(!UI.cr.picked)UI.cr.num=NUMBER_BY_POS[d.k];break;
 case'num':if(cleanNumber(d.n)&&!(UI.cr.taken||[]).includes(+d.n)){UI.cr.num=+d.n;UI.cr.picked=true;}break;
 case'cp':if(UI.cr.left>0){UI.cr.ex[d.k]=(UI.cr.ex[d.k]||0)+1;UI.cr.left--;}break;
 case'cm':if((UI.cr.ex[d.k]||0)>0){UI.cr.ex[d.k]--;UI.cr.left++;}break;
 case'start':{
   const player=UI.cr;
   const nm=($('#nm')?.value??player.name).trim()||'Gracz';
   const town=($('#tw')?.value??player.town).trim().replace(/\s+/g,' ').slice(0,30);
   const code=($('#wc')?.value??player.code).trim().toLowerCase().replace(/[^a-z0-9ąćęłńóśźż_-]/g,'');
   const region=Object.keys(REGIONS).find(k=>REGIONS[k].towns.some(t=>t.toLowerCase()===town.toLowerCase()))||player.region;
   const num=cleanNumber(player.num)||NUMBER_BY_POS[player.pos];
   if(!code){startPlayer({town,region,num},nm,null);break;}
   if(!town||/[<>&]/.test(town)){lobbyNotice('Wpisz swoją miejscowość.');break;}
   if(!MP.ok){lobbyNotice('Brak połączenia z pokojem. Spróbuj ponownie.');break;}
   const entry={pos:player.pos,sk:baseSkills(player.pos,player.ex)};
   autoAlloc(entry,player.left);
   UI.lobby={code,picked:!!player.picked,want:num,me:{uid:MP.uid,name:nm,pos:player.pos,num,town,region,ovr:entry.ovr,hall:myHall()}};
   lobbyAction('join');break;
 }
 case'draw':lobbyAction('draw');break;
 case'lobbyStory':lobbyAction('story',!!d.k);break;
 case'kick':case'restoreGuest':return lobbyAction(a,d.uid);
 case'leaveLobby':lobbyAction('leave');break;
 case'tab':
  UI.tab=d.k;UI.sy=0;
  if(G?.p&&(d.k==='table'||d.k==='club'))UI.sel={lg:d.k==='table'?standingsLeague():clubOf().lg,club:G.cid};
  if(d.k==='cab')UI.cabPage='cups';
  break;
 case'cabPage':UI.cabPage=d.k;UI.sy=0;break;
 case'position':UI.sel.position=d.k;break;
 case'squadOpen':{
  const c=G.clubs[+d.i];if(!c)return;
  UI.sel={lg:c.lg,club:c.id,fromTable:{lg:UI.sel.lg,y:window.scrollY}};UI.tab='club';break;
 }
 case'leagueBack':{
  const back=UI.sel.fromTable;if(!back)return;
  UI.sel={lg:back.lg};UI.tab='table';render();window.scrollTo(0,back.y);return;
 }
 case'jumpRow':
  if(d.k==='myPlayer'&&UI.sel.position&&UI.sel.position!=='all'&&UI.sel.position!==G.p.pos){
   UI.sel.position='all';render();
  }
  document.getElementById(d.k)?.scrollIntoView({block:'center'});return;
 case'back':UI.sub=null;UI.tab='game';break;
 case'cmp':UI.cmp=!UI.cmp;render();if(UI.cmp)app.querySelector('.careerCompare')?.scrollIntoView({block:'start'});return;
 case'cmpPlayer':UI.cmpWorld=G.wcode;UI.cmpUid=d.uid;break;
 case'shop':UI.servicesOpen=false;UI.ownOpen=!!d.own;UI.casino=false;UI.sub='shop';UI.roll=null;UI.spinning=false;G.items=G.items||{};break;
 case'wOpen':act('shop',{});openCasino();break;
 case'wStake':UI.stake=+d.n;break;
 case'wOffer':startWager(d.uid);break;
 case'wAccept':if(d.id)startWager(d.uid,d.id);break;
 case'wCancel':if(G.wager?.offer&&!G.wager.accepted){G.wager.cancel=true;save();syncWager();}break;
 case'casino':if(!UI.spinning){if(UI.casino){UI.casino=false;UI.sy=0;}else openCasino();}break;
 case'machine':
   if(!UI.spinning&&Number.isInteger(+d.k)&&+d.k>=0&&+d.k<=WHEEL){UI.machine=+d.k;UI.roll=null;}
   break;
 case'token':case'stakeTool':case'field':case'unfield':case'tableTool':casinoStake(a,d);break;
 case'wager':casinoPlay();break;
 case'services':UI.servicesOpen=+d.i===1;UI.ownOpen=+d.i===2;UI.sy=0;break;
 case'ownbuy':openOwn(+d.i);return;
 case'ownman':if(UI.sub==='shop'&&!UI.casino&&signOwn(G,d.k)){save();mpPublish();}break;
 case'ownground':if(UI.sub==='shop'&&!UI.casino&&buildGround(G))save();break;
 case'autoservice':if(UI.sub==='shop'&&!UI.casino&&toggleRenewal(G,d.k))save();break;
 case'subscribe':
   if(UI.sub==='shop'&&!UI.casino&&subscribe(G,d.k)){
     save();
   }
   break;
 case'buy':{
   const item=SHOP.find(x=>x[0]===d.k);
   if(!item||UI.sub!=='shop'||UI.casino||G.phase!=='hub'||G.items[d.k]||G.p.money<item[3])break;
   G.p.money-=item[3];
   G.items[d.k]=true;
   save();break;
 }
 case'tribute':if(G.phase==='retired'&&G.farewell?.seen&&!document.getElementById('tribute'))tributeShow(null,'Zamknij');return;
 case'farewell':if(G.phase==='retired'&&G.farewell&&!G.farewell.seen&&!LIVE.on)liveStart(G.farewell,'🏟️ MECZ POŻEGNALNY','farewell');return;
 case'scout':
   if(chooseScout(G,+d.cid)){UI.sub=null;save();}
   break;
 case'path':if(G.phase==='hub'&&inPeak(G.p)&&!G.p.path&&PRIME_PATHS[d.k]){G.p.path=d.k;UI.choose=null;save();lobbyNotice(PRIME_PATHS[d.k].icon+' '+PRIME_PATHS[d.k].name+': '+PRIME_PATHS[d.k].short.toLowerCase());}break;
 case'choose':UI.choose=d.k;break;
 case'sigview':UI.sigView=d.k;break;
 case'later':if(d.k)(G.later??={})[d.k]=G.year;UI.choose=null;save();break;
 case'plan':
   if(G.phase==='hub'&&seasonPlan(G)?.options.some(([id])=>id===d.k)){
    if(G.p.age>=33)G.p.veteranSkill=d.k;
    else G.planChoice=d.k;
    save();
   }
   break;
 case'play':
   if(G.phase!=='hub')break;
   if(preseasonChoice()){
    if(!needsVeteran())UI.sub='agent';
    break;
   }
   if(G.p.age>=45&&G.dance?.y!==G.year){UI.sub=null;UI.tab='game';break;}if(mpWait()){UI.toast='Poczekaj na '+mpWait().name;render();setTimeout(()=>{UI.toast='';render();},2500);break;}UI.waitT=0;seasonAction(beginSeason);break;
 case'skip':{const nb=nextBig(UI.play.i);if(nb>=0){UI.play.i=nb;}else{UI.play.i=G.S.m.length;clearInterval(UI.tm);}G.S.cursor=UI.play.i;save();break;}
 case'sum':return seasonAction(async()=>{await autoFinals();toSummary();});
 case'toev':if(UI.bw||RV.on)break;if(G.sum.dance){leaveFootball();break;}toEvents();revealCard();save();break;
 case'dance':if(startDance(G,d.k)){save();window.scrollTo(0,0);UI.sy=0;}break;
 case'skipwait':UI.waitT=Date.now()-WMAX-1;break;
 case'skipow':if(UI.ow)UI.ow.skip=true;break;
 case'evo':{
  if(G.phase!=='events'||G.eventResult)break;
  const had=eventPurse();
  G.eventResult=EV[G.ev[0]].o[+d.i][1](G);UI.evMood=eventMood(had);if(G.eventWon){celebrateOrigin(G.eventWon);delete G.eventWon;}save();break;
 }
 case'evn':
  if(G.phase!=='events'||!G.eventResult)break;
  G.ev.shift();delete G.eventResult;if(!G.ev.length)toAlloc();save();break;
 case'ap':{const A=UI.al,c=costOf(A.sk[d.k]);if(A.pts>=c&&A.sk[d.k]<99){A.pts-=c;A.sk[d.k]++;}break;}
 case'am':{const A=UI.al;if(A.sk[d.k]>G.p.sk[d.k]){A.sk[d.k]--;A.pts+=costOf(A.sk[d.k]);}break;}
 case'aauto':{const P={pos:G.p.pos,sk:{...UI.al.sk},ovr:0};UI.al.pts=autoAlloc(P,UI.al.pts);UI.al.sk=P.sk;break;}
 case'adone':{G.p.sk=UI.al.sk;G.p.ovr=ovrNow(G.p);G.p.peak=Math.max(G.p.peak,G.p.ovr);G.offers=genOffers(G);startSaga(G);G.phase='offers';window.scrollTo(0,0);UI.sy=0;save();break;}
 case'saga':if(answerSaga(G,d.k))save();break;
 case'sagaend':{const s=closeSaga(G);if(s){save();UI.celeb.push(deadlineScene(s));window.scrollTo(0,0);UI.sy=0;}break;}
 case'homegift':if(giveHome(G,d.k)){save();mpPublish();}break;
 case'origingift':if(takeGift(G,d.k)){lobbyNotice('Masz to na stałe: '+(G.origin.gift==='skills'?'Wielki krok':giftName(G.origin.gift))+'.');save();mpPublish();}break;
 case'heir':if(takeHeir(G,d.k==='1')){if(!G.heir.no)mpEmit('bierze pod skrzydła młodego: '+G.heir.name+' 🎽');save();mpPublish();}break;
 case'memory':openMemory(d.k,d.id);return;
 case'pickoff':{if(!G.offers?.[+d.i])return;UI.offerFocus=null;UI.neg=null;if(clubRefuses(G,+d.i)){save();break;}
  const bonus=(G.offers[+d.i].signBonus||0)+(G.offers[+d.i].freeBonus||0),hadStyle=G.p.styleSkill,hadSecond=G.p.secondSkill,oldClub=clubOf(),saga=G.offers[+d.i].saga,paid=applyOffer(G,+d.i),home=homeOpen(G);if(saga)mpEmit('kończy sagę transferową: '+oldClub.name+' → '+clubOf().name+' 🖊️');if(home){mpEmit('wraca do domu: '+clubOf().name+' ❤️');UI.celeb.push(homeScene());}if(typeof homeNews!=='undefined')homeNews(home);UI.welcomeFrom=UI.recordPaid=null;const deal=!home&&typeof bigDealStage==='function'&&ownBest(paid);if(paid?.record)mpEmit(recordNews(paid));if(paid?.record||deal){if(numberClash())UI.recordPaid=paid;else UI.celeb.push(paidScene(paid));}if(!paid?.record&&!home&&clubOf().id!==oldClub.id&&isTopClub(clubOf())){if(numberClash())UI.welcomeFrom=oldClub.name;else welcomeScene(oldClub.name);}
  const style=playStyle(G.p);if(!hadSecond&&G.p.secondSkill)celebrate('Drugi styl · '+stylesFor(G.p.pos)[G.p.secondSkill][0],'Na stałe +0,1 do oceny za '+stylesFor(G.p.pos)[G.p.secondSkill][1],'⚡');else if(style&&!hadStyle)celebrate('Twój styl: '+style[0],'Masz '+G.p.age+' lat i grasz po swojemu. Do końca kariery dostajesz +0,2 do oceny za '+style[1]+'.','⚡');{const lost=watchRecord(G);if(lost)celebrate('Twój rekord pobity',recordLostText(lost),'💶');}{const news=[bonus?'Premia za podpis +'+walletE(bonus):'',renewalText()].filter(Boolean).join('. ');if(news)lobbyNotice(news);}UI.sub=null;save();mpPublish();mpPresence();break;}
 case'asst':{const i=asstTip(G);save();UI.toast=i==null?'Asystent nie ma dziś rady.':'🧑‍💼 Asystent: „'+G.clubs[G.offers[i].cid].name+' — ta taktyka idealnie pasuje do Twojej gry!”';render();setTimeout(()=>{UI.toast='';render();},4500);break;}
 case'film':showCareerFilm();return;
 case'reel':showReel();return;
 case'hall':openHall(d.uid,+d.i||0);return;
 case'aucpick':UI.bid=+d.k;break;
 case'aucsend':case'aucpass':{const auc=G.auction,bid=a==='aucpass'?-1:cleanBid(UI.bid);if(!auctionMine(auc)||auc.mine!=null||auc.over||a==='aucsend'&&bid<0)break;auc.mine=bid;UI.bid=null;save();syncAuction();break;}
 case'aucok':if(G.auction?.over){G.auction.seen=true;save();window.scrollTo(0,0);UI.sy=0;}break;
 case'quit':render();document.querySelector('.quitAsk')?.scrollIntoView({block:'center'});return;
 case'retire':leaveFootball();break;
 case'tbcfg':UI.sub='tbcfg';break;case'tbn':UI.tb.n=+d.n;break;
 case'tbgo':seasonAction(()=>turbo(UI.tb.n,UI.tb.stop));break;
 }
 render();}
window.addEventListener('scroll',()=>{UI.sy=window.scrollY;},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName==='SELECT'||b.type==='checkbox')return;act(b.dataset.a,b.dataset,b);});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.a==='tbstop'){UI.tb.stop=t.checked;return;}if(t.dataset.a==='nowait'){UI.nowait=t.checked;render();return;}if(t.dataset.a==='reg'){UI.cr.region=t.value;return;}if(t.dataset.a==='acad'){UI.cr.acad=t.value.replace(/ U17$/,'');return;}if(t.dataset.a==='clg'){UI.cr.clg=t.value;return;}if(t.dataset.a==='cstart'){UI.cr.cstart=t.checked;return;}
 if(t.dataset.a==='numsel'){act('num',{n:t.value});return;}
 if(t.dataset.a==='lobbyNum'){lobbyAction('num',+t.value);return;}
 if(t.dataset.a==='cmpPlayer'){act('cmpPlayer',{uid:t.value});return;}
 if(['lgsel','lgsel2','clsel'].includes(t.dataset.a)){
  if(t.dataset.a==='clsel')UI.sel.club=+t.value;
  else{UI.sel.lg=t.value;UI.sel.club=null;}
  UI.sel.position='all';UI.sy=0;render();
 }
});
document.addEventListener('input',e=>{const i=e.target.id;if(i==='nm')UI.cr.name=e.target.value;if(i==='wc'){UI.cr.code=e.target.value;$('#academy').hidden=!!(UI.cr.code.trim()||UI.cr.story);$('#story').hidden=!!UI.cr.code.trim();$('#storyRoom').hidden=!UI.cr.code.trim();$('[data-a=start]').textContent=UI.cr.code.trim()?'Przejdź do poczekalni':'Rozpocznij karierę';$('#twh').textContent=townHint(UI.cr.town);}if(i==='tw'){UI.cr.town=e.target.value;const h=$('#twh');if(h)h.textContent=townHint(e.target.value);}});


// ===== SYMULACJA WAŻNYCH MECZÓW NA ŻYWO =====
const LIVE={on:false,seen:{}};
// These screens redraw too often for a click, so their buttons react on touch.
// Closing waits for the whole tap, or it would also press a button underneath.
function bindTaps(el,key,press,close){
 const read=e=>e.target.closest('[data-'+key+']')?.dataset[key];
 let armed=false;
 el.addEventListener('pointerdown',e=>{
  const v=read(e);armed=v==='close';
  if(v&&!armed){e.preventDefault();press(v);}
 });
 el.addEventListener('click',e=>{
  const v=read(e),keyboard=!e.detail;
  if(v==='close'){if(armed||keyboard)close();}
  else if(v&&keyboard)press(v);
  armed=false;
 });
}
function liveTap(v){
 if(v==='nowait')syncGo(0);
 else if(v==='sound'){if(toggleSound(G.song))LIVE.songAt=Date.now();liveRender();}
 else if(v==='skip'&&!LIVE.done)liveSkip();
}
function bigKind(m){if(!m)return null;const l=m.label||'';
 if(m.duel)return '⚡ POJEDYNEK GWIAZD · '+l;
 if(m.back==='ovation')return '👏 POWRÓT LEGENDY · '+l;
 if(m.whistles)return '📢 GWIZDY TRYBUN · '+l;
 if(/— Finał$/.test(l))return (G.curse?.on?'🐈‍⬛ KLĄTWA · ':'')+(/Liga Mistrzów/.test(l)?'⭐ FINAŁ LIGI MISTRZÓW':/Liga Europy/.test(l)?'🔶 FINAŁ LIGI EUROPY':/Liga Konferencji/.test(l)?'🔷 FINAŁ LIGI KONFERENCJI':/Mistrzostwa Świata/.test(l)?'🌍 FINAŁ MISTRZOSTW ŚWIATA':/^Euro \d/.test(l)?'🛡️ FINAŁ EURO':'🏆 FINAŁ — '+l.replace(/ — Finał$/,''));
 if(G.wcode&&G.S.hum?.[m.opp]?.length&&m.comp!=='N')return '👤 MECZ Z GRACZEM: '+G.S.hum[m.opp].map(x=>x.name).join(', ');
 if(m.comp==='E'&&G.wcode&&(UI.starts?.[mkey(m)]||syncFriends(m).length))return '🏆 '+l;
 if(m.comp==='N'&&G.wcode&&G.S.squadPL?.length>1)return '🇵🇱 '+l;
 if(G.wcode&&G.S&&UI.fb&&UI.fb[mkey(m)])return '👤 MECZ Z GRACZEM: '+UI.fb[mkey(m)];const rvv=rivalView();if(rvv&&[m.opp,m.an,m.hn].includes(rvv.club)&&rvv.club!==clubOf().name)return '⚔️ MECZ Z RYWALEM: '+rvv.name;
 const yy=G.S?G.S.year:G.year,gh=(G.ghosts||[]).map(x=>Object.assign({},x,{club:ghClub(x,yy)})).find(x=>x.club!==clubOf().name&&(x.club===m.opp||x.club===m.an||x.club===m.hn));if(gh)return '👤 MECZ Z GRACZEM: '+gh.name;const derby=G.S&&grandDerby(G.S,m);return derby?'🔥 '+derby.toUpperCase():null;}
function nextBig(from){const ms=G.S.m,buzz=buzzMatch(G,G.S);for(let k=from;k<ms.length;k++){if(k===buzz||!LIVE.seen[G.S.year+'|'+k]&&bigKind(ms[k])||typeof eraWaits==='function'&&eraWaits(ms[k]))return k;}return -1;}
function liveCheck(){const i=UI.play.i,ms=G.S.m;if(i>=ms.length)return false;if(typeof eraStop==='function'&&eraStop(i))return true;const k=G.S.year+'|'+i;if(LIVE.seen[k])return false;if(offerBuzz(i)){render();return true;}const t=bigKind(ms[i]);if(!t)return false;if(offerPress(i)){render();return true;}LIVE.seen[k]=1;G.S.cursor=i;save();const m=ms[i],fr=syncFriends(m);if(fr.length||(G.wcode&&UI.starts?.[mkey(m)])){syncWait(m,t,fr);}else liveStart(m,t,G.wcode?mkey(m):null);return true;}
// A VAR check is a rare extra: only some close matches get one, on a single goal. The result is already settled,
// so a disallowed goal is an extra one that never counts towards the score.
function planReview(m,ev,hs,as,maxMin,rnd,scorer){
 const last=ev.at(-1);
 if(m.comp==='F'||m.lastMinute||!last||Math.abs(hs-as)>1||(last.min<60&&!/— Finał$/.test(m.label||'')))return;
 if(rnd()>=VAR_CHECK)return;
 if(rnd()<VAR_UPHELD){last.review='ok';return;}
 const side=hs===as?(rnd()<.5?'h':'a'):hs>as?'a':'h';
 let from=Math.max(60,last.min+2);
 if(from>maxMin-2)from=60;
 const free=Array.from({length:maxMin-1-from},(_,i)=>from+i).filter(min=>!ev.some(e=>e.min===min));
 ev.push({min:free[Math.floor(rnd()*free.length)],side,who:scorer(side),as:'',review:'denied'});
 ev.sort((a,b)=>a.min-b.min);
}
function liveStart(m,title,sk){const meName=m.me,hasHN=m.hn!=null;
 const home=hasHN?m.hn:(m.home===false?m.opp:meName),away=hasHN?m.an:(m.home===false?meName:m.opp);
 const hs=hasHN?m.gh:(m.home===false?m.ga:m.gf),as=hasHN?m.ga2:(m.home===false?m.gf:m.ga);
 const meHome=home===meName||(hasHN&&m.hn===meName),pen=!!m.pen,maxMin=pen&&!m.lastMinute?120:90;
 const rnd=sk?seeded(String(G.wcode)+'|live|'+sk):Math.random,rpick=a=>a[Math.floor(rnd()*a.length)];
 const pname=m.comp==='F'?G.p.name:m.comp==='N'&&G.S.myPL?G.S.myPL:G.S.myClubName||G.p.name,humans=new Set([pname,...(G.ghosts||[]).map(x=>x.name.replace(/ 👤$/,''))]);
 const ghost=(G.ghosts||[]).find(x=>x.club===(meHome?away:home))||(G.rival&&G.rival.club===(meHome?away:home)?{name:G.rival.name+' ⚔️'}:null);
 let mates=[];if(meName!=='Polska')try{mates=squad(G,clubOf()).filter(x=>!x.ghost&&!humans.has(x.name)).slice(0,11).map(x=>x.name);}catch(e){}
 if(!m.homeMinutes)setGoalTimes(m,pname,G.wcode,G.S.year);
 const lbl=n=>n===pname?n+' (TY)':m.comp==='F'?n:n+' 👤';
 const mH=m.homeMinutes,mA=m.awayMinutes;
 const teamList=(team,mine,n)=>{const nr=sk?seeded(String(G.wcode)+'|live|'+sk+'|n|'+team):Math.random,np=a=>a[Math.floor(nr()*a.length)],l=[];
  const hm=mine?Object.assign({[pname]:{g:m.min?(m.g||0):0}},m.mg||{}):(m.og||{});
  Object.keys(hm).sort().forEach(k=>{for(let i=0;i<(hm[k].g||0)&&l.length<n;i++)l.push(lbl(k));});
  let pool=[];if(team!=='Polska')try{const c=G.clubs.find(x=>x.name===team);if(c)pool=squad(G,c).filter(x=>!x.ghost&&!humans.has(x.name)).slice(0,11).map(x=>x.name);}catch(e){}
  while(l.length<n)l.push(pool.length?np(pool):(mine?(meName==='Polska'?'reprezentant Polski':'kolega z drużyny'):(ghost&&!sk&&Math.random()<.45?ghost.name:'zawodnik rywali')));return l;};
 const ev=[];teamList(home,meHome,hs).forEach((w,i)=>ev.push({min:mH[i],side:'h',who:w,as:''}));teamList(away,!meHome,as).forEach((w,i)=>ev.push({min:mA[i],side:'a',who:w,as:''}));ev.sort((a,b)=>a.min-b.min);
 if(m.sig&&sigMove(G)?.[2]==='g'){let left=m.sig;for(const e of ev)if(left&&e.who===lbl(pname)){e.sig=true;left--;}}
 planReview(m,ev,hs,as,maxMin,sk?seeded(String(G.wcode)+'|live|'+sk+'|var'):Math.random,side=>teamList(side==='h'?home:away,(side==='h')===meHome,(side==='h'?hs:as)+1).at(-1));
 let pens=null;if(pen){const meWon=m.pen==='k+',hWon=meHome?meWon:!meWon;const a=3+Math.floor(rnd()*2),b=a-1-Math.floor(rnd()*2);pens=hWon?[a,Math.max(0,b)]:[Math.max(0,b),a];}
 const owner=/^[LCE]$/.test(m.comp)&&!/— Finał$/.test(m.label||'')?arenaOf(G,home):null;
 Object.assign(LIVE,{guardOff:false,match:m,ground:owner?arenaTitle(owner.name):'',songAt:0,score:null,honoured:null,review:null,moment:null,sequence:false,setup:null,moves:[],until:0,running:false,step:null,canChoose:false,opening:false,kickUntil:0,shooting:false,busy:false,error:false,on:true,intro:isRoomFinal(m)?86:m.duel?78:duelIntro(m)?50:24,big:isRoomFinal(m)?'FINAŁ MIĘDZY WAMI!':m.duel?'POJEDYNEK GWIAZD':/— Finał$/.test(m.label||'')?(G.curse?.on&&m.comp!=='F'?'CZAS ZDJĄĆ KLĄTWĘ!':'CZAS NA FINAŁ!'):m.comp==='F'?'OSTATNI RAZ NA BOISKU':grandDerby(G.S,m)?'CZAS NA DERBY!':'CZAS NA MECZ!',title,home,away,hs,as,ev,pens,maxMin,min:0,shown:0,h:0,a:0,done:false,meHome,flash:0});
 LIVE.chances=typeof planChances==='function'?planChances(LIVE,seeded((sk?G.wcode+'|live|'+sk:[G.p.name,G.S.year,m.label,m.opp].join('|'))+'|okazje')):[];
 liveRender();liveClock();}
function liveClock(pace=90){clearInterval(LIVE.tm);LIVE.pace=pace;LIVE.tm=setInterval(liveTick,pace);}
const kickSides=['Lewo','Środek','Prawo'];
function sequenceView(L){
 const s=L.step;
 const log=(s?.log||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
 const options=s&&L.canChoose?s.options.map(({title,hint,id:i})=>
  '<button data-kick="'+i+'"><strong>'+title+'</strong>'+(hint?'<span>'+hint+'</span>':'')+'</button>').join(''):'';
 return '<div class=lv><div class="lbx kicks clutch"><small>90′ · FINAŁ</small><h2>'+esc(L.home)+' '+L.hs+' : '+L.as+' '+esc(L.away)+'</h2>'+
  (L.canChoose&&['ATT','GK'].includes(s?.role)&&typeof MatchScene!=='undefined'?MatchScene.canvas:'')+
  '<ol class=moveLog>'+log+'</ol>'+
  (L.error?'<button data-kick="retry">Ponów połączenie</button>':!s?'<p>Ustawianie drużyn…</p>':
   s.review?'':'<strong>'+esc(s.actor.name)+' · '+esc(s.actor.team)+'</strong><p>'+(L.canChoose?{DEF:'Zatrzymaj atak',MID:'Co robisz z piłką?',ATT:'Gdzie strzelasz?',GK:'Wybierz stronę obrony'}[s.role]:'Czekasz na decyzję…')+'</p>'+options+
   (L.until?'<p>Komputer przejmie decyzję za <b data-clock>'+Math.max(0,Math.ceil((L.until-Date.now())/1000))+'</b> s</p>':''))+'</div></div>';
}
// Write once per turn. Peers that join late replay the stored choices.
async function playSequence(m,L=null,input=null){
 const id=shootoutKey(m),online=G.wcode&&m.kicker;
 const sync=(suffix,data)=>MP.db.shootout(G.wcode,id+'|90|'+suffix,data);
 const name=G.S.myClubName||G.p.name;
 const state=L||{moves:[]};
 if(state.running)return;
 state.running=true;state.error=false;state.canChoose=false;
 clearInterval(state.moveTimer);
 try{
  if(L)liveRender();
  if(!state.setup){
   const setup={lineup:m.finalLineup||[{team:m.me,name,pos:G.p.pos,ovr:G.p.ovr}],team:m.startTeam||m.kicker?.team||m.me};
   state.setup=online?await sync('lineup',setup):setup;
  }
  const {team,lineup}=state.setup,opp=team===m.me?m.opp:m.me;
  while(!L||L.match===m&&L.on){
   const i=state.moves.length,step=finalSequence(lineup,team,opp,id,state.moves);
   if(!step.actor){
    if(step.goal){
     let result={winner:step.team,team:step.team,shooter:step.scorer?.name||null,moment:step};
     if(G.wcode)result=await MP.db.shootout(G.wcode,id,result);
     resolvePenalty(G,m,result);
    }
    if(!L)return step;
    L.moment=step;
    if(step.flight&&typeof MatchScene!=='undefined'){
     await MatchScene.play(L,{...step.flight,saved:!!step.save,team:step.team});
     if(!L.on||L.match!==m)return;
    }
    if(step.reviewed){L.step={log:[...step.log.filter(x=>!x.startsWith('VAR')),'GOOOL! Sędzia idzie do monitora…'],review:true};liveRender();await reviewGoal(90,step.denied);}
    L.sequence=false;L.step=null;
    if(m.shootout)return takeKick(null);
    if(online)return openKick();
    liveRender();return;
   }
   state.step=step;
   const mine=step.actor.name===name&&step.actor.team===m.me&&m.min>0;
   let choice=step.auto;
   if(online){
    const key='step'+i;
    state.until=(await sync(key+'|time',{until:Date.now()+20000})).until;
    let row=await sync(key,null);
    if(!row&&(!mine||!L||input!=null||Date.now()>=state.until)){
     if(L)liveRender();
     while(!mine&&!row&&Date.now()<state.until){
      await new Promise(resolve=>setTimeout(resolve,900));
      if(L&&(!L.on||L.match!==m))return;
      row=await sync(key,null);
      if(L&&!row)liveRender();
     }
     if(!row)row=await sync(key,{choice:mine&&Date.now()<state.until&&input!=null?input:step.auto});
    }
    choice=row?.choice;
   }else if(mine&&L)choice=input;
   if(choice==null){
    state.canChoose=true;liveRender();
    if(online)state.moveTimer=setInterval(()=>{
     if(L.match!==m||!L.on){clearInterval(state.moveTimer);return;}
     if(Date.now()>=state.until)playSequence(m,L);else{
      const clock=document.querySelector('#live [data-clock]');
      if(clock)clock.textContent=Math.ceil((state.until-Date.now())/1000);
     }
    },400);
    return;
   }
   state.moves.push(choice);input=null;
   if(L&&typeof MatchScene!=='undefined'&&(step.role==='DEF'||step.role==='MID'&&choice!==2)){
    const after=finalSequence(lineup,team,opp,id,state.moves);
    const defender=step.role==='DEF',lost=after.log.includes('Rywal przejmuje piłkę');
    await MatchScene.play(L,{mode:defender?'defend':choice?'pass':'hold',
     team:defender?opp:step.actor.team,slide:choice===0,cleared:!lost,
     label:defender?(lost?'Rywal przejmuje piłkę':choice?'Odbiór piłki':'Udany wślizg'):choice?'Podanie do napastnika':'Gra na czas'});
   }
  }
 }catch(e){
  if(!L)throw e;
  L.error=true;liveRender();
 }finally{state.running=false;}
}
async function openKick(){
 const L=LIVE,m=L.match;
 L.opening=true;L.error=false;liveRender();
 try{
  L.kickUntil=await kickTurn(m);
  const saved=await MP.db.shootout(G.wcode,shootoutKey(m),null);
  if(saved)resolvePenalty(G,m,saved);
 }catch{L.error=true;liveRender();return;}
 L.opening=false;
 if(m.shootout||L.kickUntil<=Date.now())return takeKick(null);
 L.kickTimer=setInterval(()=>{
  const left=Math.max(0,Math.ceil((L.kickUntil-Date.now())/1000));
  const clock=document.querySelector('#live [data-clock]');
  if(clock)clock.textContent=left;
  if(!left){clearInterval(L.kickTimer);if(!L.busy&&!L.error)takeKick(null);}
 },500);
 if(myKick(m))liveRender();else return takeKick(null);
}
async function takeKick(side){
 const L=LIVE,m=L.match;
 if(L.busy||!L.shooting)return;
 if(L.sequence){
  if(L.error||L.canChoose)return playSequence(m,L,Number.isInteger(side)?side:null);
  return;
 }
 L.busy=true;L.error=false;liveRender();
 try{
  if(!m.shootout&&!myKick(m)&&G.wcode&&(m.kicker||syncFriends(m).length))await waitForKick(m,L.kickUntil||Date.now()+45000);
  const result=await settleKick(m,myKick(m)&&(!L.kickUntil||Date.now()<L.kickUntil)?side:null,L.moment);
  clearInterval(L.kickTimer);
  if(!result.moment?.goal&&Number.isInteger(result.side)&&Number.isInteger(result.keeper)&&typeof MatchScene!=='undefined'){
   await MatchScene.play(L,{side:result.side,keeper:result.keeper,saved:result.side===result.keeper,penalty:true,team:result.team});
   if(!L.on||L.match!==m)return;
  }
  if(result.moment?.goal){
   L.pens=null;L.hs=m.gh;L.as=m.ga2;
   if(!L.ev.some(x=>x.decision))L.ev.push({decision:true,min:90,side:result.winner===L.home?'h':'a',who:result.moment.scorer?.name||result.shooter||result.winner,as:result.moment.assist?.name||''});
  }else L.pens=result.winner===L.home?[5,4]:[4,5];
  L.shooting=false;L.busy=false;save();liveEnd();
 }catch{L.error=true;L.busy=false;liveRender();}
}
function kickScreen(){
 const L=LIVE,m=L.match,mine=myKick(m),name=m.kicker?.name;
 if(L.sequence)return sequenceView(L);
 if(L.opening)return `<div class="lv"><div class="lbx kicks"><h2>Decydujący karny</h2>${L.error?'<button class=btn data-kick="retry">Ponów połączenie</button>':'Losowanie wykonawcy…'}</div></div>`;
 const prompt=mine?'Wybierz kierunek strzału.':name?'Czekasz na decyzję wykonawcy.':'Oglądasz serię z ławki rezerwowych.';
 return `<div class="lv"><div class="lbx kicks"><h2>Decydujący karny</h2>
 <p>${L.moment?esc(L.moment.action)+' · Nadal remis. ':''}${esc(m.me)} · ${esc(m.opp)}</p>
 ${mine&&typeof MatchScene!=='undefined'?MatchScene.canvas:''}
 <strong class=kickerName>${mine?'⚽ Ty strzelasz!':name?'⚽ '+esc(name)+' · '+esc(m.kicker.team):'Seria rzutów karnych'}</strong>
 <p>${L.error?'Brak połączenia. Spróbuj ponownie.':L.busy&&mine?'Sprawdzam wynik…':prompt}</p>
 ${!mine?(L.error?'<button class=btn data-kick="0">Ponów</button>':''):`<div class=net>${kickSides.map((label,i)=>`<button data-kick="${i}" ${L.busy?'disabled':''}>${['↖','↑','↗'][i]}<br>${label}</button>`).join('')}</div>`}
 ${L.kickUntil?`<p>Automatyczne rozstrzygnięcie za <b data-clock>${Math.max(0,Math.ceil((L.kickUntil-Date.now())/1000))}</b> s</p>`:''}
 <p>Jeśli bramkarz odgadnie kierunek, puchar zdobywa rywal wykonawcy.</p></div></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-kick]');
 if(!b||!LIVE.shooting)return;
 if(LIVE.opening){if(LIVE.error)openKick();return;}
 takeKick(+b.dataset.kick);
});
function liveShow(L,e){L.shown++;if(e.side==='h')L.h++;else L.a++;L.flash=L.pace>90?3:8;if(e.review)L.review=e;}
function liveTick(){const L=LIVE;if(!L.on)return clearInterval(L.tm);if(L.intro>0){L.intro--;liveRender();return;}
 if(L.review){if(L.flash)L.flash--;if(L.flash)liveRender();else liveReview();return;}
 L.min++;
 if(L.min===2&&songDue(L.match))startLiveSong(L);
 if(tributeDue(L)&&L.min>=honourMinute())return liveTribute();
 if(L.min>=88&&typeof eraLive==='function'&&eraLive(L))return;
 while(!L.review&&L.shown<L.ev.length&&L.ev[L.shown].min<=L.min)liveShow(L,L.ev[L.shown]);
 if(L.flash)L.flash--;if(L.min>=L.maxMin&&!L.review){liveEnd();return;}
 if(typeof tensePace==='function'&&tensePace(L)!==L.pace)liveClock(tensePace(L));liveRender();}
// Stop the clock on the goal, show the verdict, then play on from that minute.
async function liveReview(){
 const L=LIVE,m=L.match,e=L.review;
 clearInterval(L.tm);L.flash=0;liveRender();
 await reviewGoal(e.min,e.review==='denied');
 if(LIVE.match!==m||L.review!==e||!L.on||L.done)return;
 settleReview(L,e);L.review=null;liveRender();
 liveClock();
}
function settleReview(L,e){
 e.checked=true;
 if(e.review==='denied'){if(e.side==='h')L.h--;else L.a--;}
}
// Skipping stops at the VAR check if it has not happened yet.
function liveSkip(){
 if(tributeDue(LIVE))return liveTribute(true);
 const L=LIVE,at=L.ev.findIndex(e=>e.review&&!e.checked);
 if(typeof ERA!=='undefined'&&ERA.on)return;
 if(at<0)return typeof eraLive==='function'&&eraLive(L,true)?undefined:liveEnd();
 if(L.review)return;
 L.intro=0;L.min=L.ev[at].min;
 while(L.shown<=at)liveShow(L,L.ev[L.shown]);
 liveRender();
}
function reviewGoal(min,denied){
 if(!document.body)return Promise.resolve();
 const panel=document.createElement('section');
 panel.className='videoReview'+(denied?' denied':'');
 panel.innerHTML=`<div><small>${min}′ · ANALIZA VAR</small><div class=reviewPitch><i></i><b></b></div>
 <strong>Sprawdzanie bramki…</strong><strong>${denied?'SPALONY · GOL ANULOWANY':'GOL UZNANY'}</strong></div>`;
 document.body.appendChild(panel);
 return new Promise(resolve=>setTimeout(()=>{panel.remove();resolve();},3300));
}
function liveEnd(){const L=LIVE;clearInterval(L.tm);L.intro=0;L.min=L.maxMin;L.shown=L.ev.length;L.review=null;L.ev.forEach(e=>{if(e.review)e.checked=true;});L.h=L.hs;L.a=L.as;
 if(finalPenalty(L.match)&&!L.match.shootout){
  if(L.shooting)return;
  L.shooting=true;
  if(L.match.lastMinute){L.sequence=true;return playSequence(L.match,L);}
  if(G.wcode&&L.match.kicker)return openKick();
  if(myKick(L.match))liveRender();else takeKick(null);
  return;
 }
 L.done=true;L.flash=0;liveRender();}
function liveClose(){
 if(!LIVE.done)return;
 hushSong();
 clearInterval(LIVE.moveTimer);clearInterval(LIVE.kickTimer);LIVE.on=false;clearInterval(LIVE.tm);const el=document.getElementById('live');if(el)el.remove();
 if(G.phase==='playing'&&G.S.m[UI.play?.i]===LIVE.match){
  if(isRoomFinal(LIVE.match)){LIVE.match.finalSeen=true;UI.celeb.push(finalWindow(finalRecord(LIVE.match)));}
  if(/^[EN]$/.test(LIVE.match.comp)&&/— Finał$/.test(LIVE.match.label||''))for(const shot of takeCupShots())if(LIVE.match.label.startsWith(shot.cup)&&!cupSeen(shot.cup))UI.celeb.push(cupWindow(shot));
  G.S.cursor=++UI.play.i;save();render();
 }
 if(!pressResult(LIVE.match))offerInterview(LIVE.match);if(UI.celeb.length)render();
 if(LIVE.match.comp==='F'&&!G.farewell.seen){G.farewell.seen=true;save();render();}
}
function liveRender(){const L=LIVE;let el=document.getElementById('live');if(!el){el=document.createElement('div');el.id='live';document.body.appendChild(el);bindTaps(el,'l',liveTap,liveClose);}
 if(L.shooting&&!L.sequence&&!L.opening&&!L.guardOff&&!L.busy&&typeof guards==='function'&&guards(L.match)){guardFinal(L);return;}
 if(L.shooting){el.dataset.m='kick';el.innerHTML=kickScreen();if(typeof MatchScene!=='undefined')MatchScene.preview(el,L);return;}
 const myS=L.meHome?L.h:L.a,opS=L.meHome?L.a:L.h,st=L.done?(L.pens?(((L.meHome?L.pens[0]>L.pens[1]:L.pens[1]>L.pens[0]))?'win':'loss'):myS>opS?'win':myS<opS?'loss':'draw'):'';
 const evs=liveEvents(L);
 if(L.intro>0){if(el.dataset.m==='intro')return;el.dataset.m='intro';el.innerHTML=`<div class="lv intro"><div class=lintro><div class=lbig>${L.big}</div><div class=lsub>${esc(L.title)}</div>${isRoomFinal(L.match)?finalIntro(L.match):duelIntro(L.match)||(L.match.duel?duelCard(L.match.duel):`<div class=lvs><b>${esc(L.home)}</b><i>vs</i><b>${esc(L.away)}</b></div>`)}<div class=lbtn><button class="btn s" data-l=skip>⏭ Pomiń symulację</button></div></div></div>`;if(isRoomFinal(L.match))startTunnel(el,L.match);return;}
 const stage=L.done?'finished':'playing',again=el.dataset.m===stage;el.dataset.m=stage;
 const summary=L.done?(L.pens?`Karne ${L.pens[0]}:${L.pens[1]}`:'Koniec meczu'):L.min+'′'+(L.min>90?' · dogrywka':'');
 const last=L.ev[L.shown-1],flash=!L.done&&L.flash&&last;
 const result=L.done?(st==='win'?'Wygrana!':st==='loss'?'Porażka':'Remis'):
  flash?(!ourGoal(L,last)?'Gol rywali':last.sig?esc(sigLabel()):'Nasz gol!'):'';
 const tense=!flash&&typeof tenseLine==='function'?tenseLine(L):'';
 const team=(name,home)=>{
  const ours=home===L.meHome,won=L.done&&st!=='draw'&&ours===(st==='win');
  return `<div class="matchTeam ${ours?'ourGoal':'theirGoal'}">${careerCrest(name,82)}<span>${esc(name)}</span><small>${won?'Zwycięzca':ours?'Twój zespół':'Rywal'}</small></div>`;
 };
 const latest=el.dataset.shown!==String(L.shown);el.dataset.shown=String(L.shown);
 setHtml(el,`<div class="lv careerUI matchView ${st}"><section class=arena>
 ${matchSky()}<div class=rivalry>${esc(L.title)}</div>${L.ground?`<small>${esc(L.ground)}</small>`:''}
 <div class=scoreboard>${team(L.home,true)}<div class=finalscore>${L.h}<i>:</i>${L.a}</div>${team(L.away,false)}</div>
 <div class="matchOutcome ${flash?(ourGoal(L,last)?'ourGoal':'theirGoal'):''}"><div class=label>${summary}</div><div role=status>${result}</div></div>
 ${tense?`<p class=tense>${tense}</p>`:''}
 ${L.done?'':careerMeter(L.min,L.maxMin)}</section>
 <section class=events aria-label="Przebieg meczu" tabindex=0>
  ${L.done?playReport(L.match):''}${isRoomFinal(L.match)?finalFaces(L.match):''}
 ${L.done&&L.match.shootout?.moment?`<p class=kickResult>90′ · ${esc(L.match.shootout.moment.action)} · ${L.match.shootout.moment.goal<0?'Gol rywali':L.match.shootout.moment.goal?'Zwycięski gol!':'Remis i karne'}</p>`:''}
 ${L.done&&L.match.shootout?.guard?`<p class=kickResult>${esc(L.match.shootout.shooter)} w bramce · ${L.match.shootout.winner===L.match.shootout.team?'KARNY OBRONIONY!':'Rywale trafiają za każdym razem'}</p>`:L.done&&L.match.shootout?.shooter&&!L.match.shootout.moment?.goal?`<p class=kickResult>${esc(L.match.shootout.shooter)} · strzał: ${kickSides[L.match.shootout.side]} · bramkarz: ${kickSides[L.match.shootout.keeper]} · ${L.match.shootout.winner===L.match.shootout.team?'GOL!':'OBRONA!'}</p>`:''}
 ${liveSong(L)}
 <div class=eventheader><span class=${L.meHome?'ourGoal':'theirGoal'}>${esc(L.home)}</span><div>Gole</div><span class=${L.meHome?'theirGoal':'ourGoal'}>${esc(L.away)}</span></div>
 ${evs||`<p class=mut>${L.done?'Mecz bez bramek.':L.min?'Na razie bez bramek.':'Sędzia gwiżdże, zaczynamy…'}</p>`}</section>
 <div class=action>${L.done?'<button class=btn data-l=close>Dalej →</button>':'<button class=btn data-l=skip>Pomiń symulację</button>'}</div>
 </div>`,again);
 // Only the timeline follows live goals. The final whistle starts a fresh, top-aligned report.
 if(!L.done&&latest&&L.shown){const events=el.querySelector?.('.events');if(events)events.scrollTop=events.scrollHeight;}
}

// ===== WIECZNY RYWAL — karta =====
function rivalCard(){if(!G||!G.p)return'';const R=rivalView();if(!R)return'';const P=G.p,diff=P.ovr-R.ovr;
 return `<section class="opponent pane">${careerCrest(R.club||'',42)}<div><div class="label">Rywal · ${esc(R.club)}</div><strong>${esc(R.name)}</strong></div>
 <div class="diff ${diff>0?'green':''}"><b>${R.ovr}</b><span>${diff?'o '+Math.abs(diff)+(diff>0?' mniej':' więcej'):'Remis'}</span></div></section>`;}

// ===== FLAGI =====
const FLAGS={PL:'<rect width="21" height="7" fill="#fff"/><rect y="7" width="21" height="7" fill="#dc143c"/>',
 NL:'<rect width="21" height="4.67" fill="#ae1c28"/><rect y="4.67" width="21" height="4.67" fill="#fff"/><rect y="9.33" width="21" height="4.67" fill="#21468b"/>',
 DE:'<rect width="21" height="4.67" fill="#000"/><rect y="4.67" width="21" height="4.67" fill="#dd0000"/><rect y="9.33" width="21" height="4.67" fill="#ffce00"/>',
 FR:'<rect width="7" height="14" fill="#0055a4"/><rect x="7" width="7" height="14" fill="#fff"/><rect x="14" width="7" height="14" fill="#ef4135"/>',
 IT:'<rect width="7" height="14" fill="#009246"/><rect x="7" width="7" height="14" fill="#fff"/><rect x="14" width="7" height="14" fill="#ce2b37"/>',
 ES:'<rect width="21" height="14" fill="#aa151b"/><rect y="3.5" width="21" height="7" fill="#f1bf00"/>',
 PT:'<rect width="21" height="14" fill="#da291c"/><rect width="8.4" height="14" fill="#046a38"/><circle cx="8.4" cy="7" r="2.6" fill="#ffe900"/>',
 EN:'<rect width="21" height="14" fill="#fff"/><rect x="9" width="3" height="14" fill="#ce1124"/><rect y="5.5" width="21" height="3" fill="#ce1124"/>'};
const flag=c=>c==='SA'?'🇸🇦':FLAGS[c]?`<svg class=flag viewBox="0 0 21 14" width="21" height="14" aria-hidden="true">${FLAGS[c]}</svg>`:'';

// ===== RYWAL: kumpel z pokoju albo losowy =====
function rivalView(){if(!G||!G.p)return null;const fr=(G.wcode&&MP.ok?MP.wl:[]).filter(x=>x.uid!==MP.uid&&!x.ret);
 if(fr.length){let x=fr.find(y=>y.uid===G.rivalUid);if(!x){x=fr.slice().sort((a,b)=>Math.abs(a.ovr-G.p.ovr)-Math.abs(b.ovr-G.p.ovr))[0];G.rivalUid=x.uid;}
  return {friend:true,uid:x.uid,name:x.name,ovr:x.ovr,club:x.club,age:x.age,pos:x.pos,m:x.m||0,saves:x.saves||0,clean:x.clean||0,g:x.g||0,a:x.a||0,titles:x.titles||0,balls:x.balls||0,caps:x.caps||0,peak:x.peak||x.ovr};}
 try{return rivalInit(G);}catch(e){return null;}}
function friendRivalSum(sum){try{const R=rivalView();if(!R||!R.friend)return;const P=G.p,me={pos:P.pos,clean:P.cs.cs,saves:P.cs.saves||0,g:P.cs.g,a:P.cs.a,titles:P.titles,superBalls:P.superBalls||0,decadeXI:P.decadeXI||0,adj:P.adj||0,balls:P.balls,caps:P.caps,peak:P.peak},sm=careerScore(me),so=careerScore(R);
 sum.rival={friend:true,pos:R.pos,saves:R.saves,name:R.name,club:R.club,ovr:R.ovr,g:R.g,sm,so,beat:sm>=so};
 sum.news=(sum.news||[]).filter(n=>!/^⚔️/.test(n));sum.news.unshift(sm>=so?`⚔️ ${P.name} wyprzedza kumpla ${R.name} w wyścigu karier!`:`⚔️ ${R.name} prowadzi w wyścigu karier — ${P.name} musi gonić`);}catch(e){}}

// ===== POKÓJ ZE ZNAJOMYMI (link) =====
function lobbyNotice(text){
 UI.toast=text;
 setTimeout(()=>{if(UI.toast===text){UI.toast='';render();}},4000);
}
const closeParty=()=>document.querySelector('.partyWindow [data-set=close]')?.click();
function startPlayer(w,name,code){
 closeParty();
 const p=UI.cr;
 const town=w.town||null;
 G=newCareer(name,p.pos,p.ex,{region:w.region,customs:w.customs||[],code,town,st:town,sharedStart:!!w.drawn,acad:code||p.story?null:p.acad});
 G.p.num=cleanNumber(w.num)||NUMBER_BY_POS[p.pos];
 if(w.drawPlayers)G.drawPlayers=w.drawPlayers.map(x=>{
  const id=roomStory(w.stories,code,x.uid),story=ORIGINS[id];
  const startClub=G.clubs[G.cid].name;
  return {...x,startClub,...(story?.pairClub?{pairClub:story.pairClub,ovr:story.level[x.pos]}:{})};
 });
 resetCareerTasks(G);autoAlloc(G.p,p.left);G.goal=p.task||null;
 const story=code?roomStory(w.stories,code,MP.uid):null;
 if(code?story&&startOrigin(G,story):p.story&&startOrigin(G))UI.celeb.push(originScene(),{origin:true});
 UI.screen='game';recordActivity();UI.tab='game';UI.sel={lg:G.clubs[G.cid].lg,club:null};UI.sub=null;
 save();mpWorldSub();mpPublish();mpPresence();
 if(w.drawn)lobbyNotice(originOf(G)?.pairClub?'El Clásico · '+clubOf().name:'Wylosowano: '+town+' · '+clubOf().name);
 render();
}
async function createRoom(){
 UI.connecting=true;
 try{
  if(!MP.ok||!MP.uid||!MP.db.saveWorld)throw Error('offline');
  for(let i=0;i<3;i++){
   const code=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('');
   // Reserve ownership before exposing the invite, even if guests create players first.
   if(!await MP.db.saveWorld(code,{pending:true,hostUid:MP.uid,players:[]}))continue;
   UI.room=code;UI.join=null;
   return;
  }
  throw Error('busy');
 }catch{lobbyNotice('Nie udało się utworzyć pokoju. Sprawdź połączenie i spróbuj ponownie.');}
 finally{UI.connecting=false;render();}
}
function lobbyScr(){
 const {code,players,me,hostUid,removed=[],story}=UI.lobby;
 const host=players.find(p=>p.uid===hostUid),isHost=me.uid===hostUid,alone=players.length<2;
 const invite=playerAccount?.active&&playerFriends?.partyButton(code,alone?'':'s');
 const status=isHost?(alone?'Czekamy na drugiego gracza':'Możesz już rozpocząć grę'):host?'Grę rozpocznie '+esc(host.name):'Czekamy na założyciela pokoju';
 const disabled=UI.connecting?'disabled':'';
 const row=p=>{
  const self=p.uid===me.uid,num=numberOf(p);
  const number=self?`<label class=lobbyPick><span>Twój numer</span><select data-a=lobbyNum>${Array.from({length:99},(_,i)=>i+1).map(n=>{
   const busy=players.some(q=>q.uid!==me.uid&&numberOf(q)===n);
   return `<option value=${n} ${n===num?'selected':''} ${busy?'disabled':''}>${n}${busy?' (zajęty)':''}</option>`;
  }).join('')}</select></label>`:`<b class=lobbyNumber>${num}</b>`;
  return `<div class="lobbyPlayer ${self?'mine':''}">${number}<div><b>${esc(p.name)}</b>${self?'<span>Ty</span>':''}${p.uid===hostUid?'<span class=founder>Założyciel</span>':''}
   <small>${esc(POS[p.pos]?.n)} · ${esc(p.town)}</small></div>
   ${isHost&&!self?`<button class=kickPlayer data-a=kick data-uid="${esc(p.uid)}" aria-label="Usuń z pokoju: ${esc(p.name)}">Usuń</button>`:''}</div>`;
 };
 return `<div class=musicRow>Pokój gry${musicButton()}</div><div class=roomWait><section class="card room">
 <header><h3>Kod pokoju</h3><button class=roomBack data-a=leaveLobby>Wyjdź z pokoju</button></header>
 ${roomCodeButton(code)}
 <div class=roomActions>${invite||''}<button class="btn ${alone&&!invite?'':'s'}" data-a=share data-c="${esc(code)}">${invite?'Wyślij link':'Zaproś przez link'}</button></div>
 <p role=status>${status}</p></section>
 <section class=teamSheet><h3>W pokoju <b>${players.length}</b></h3>
 <div>${players.map(row).join('')}</div>
 <div>${isHost&&removed.length?`<h3>Usunięci gracze</h3>${removed.map(p=>`<div class=roomReturn><b>${esc(p.name)}</b><button class="btn s" data-a=restoreGuest data-uid="${esc(p.uid)}">Zezwól na powrót</button></div>`).join('')}`:''}</div></section>
 <section class=lobbyStory>${isHost?`<h3>Początek kariery</h3><div class=seg>${['Zwykły start','Losowe historie'].map((label,i)=>`<button data-a=lobbyStory data-k="${i||''}" aria-pressed="${!!story===!!i}" class="${!!story===!!i?'on':''}" ${disabled}>${label}</button>`).join('')}</div>`:`<h3>${story?'Losowe historie':'Zwykły start'}</h3>`}
 <p>${story?'Każdy losuje historię. Jeśli padnie „Messi kontra Ronaldo”, dwie osoby zaczną w Barcelonie i Realu. Reszta zacznie razem.':'Na starcie każdy ma 16 lat. Losujemy wspólny klub.'}</p></section>
 ${lobbyMuseum()}
 <p class=mut>Do pokoju można dołączyć do początku 5. sezonu.</p>
 ${isHost?`<footer><button class=btn data-a=draw ${alone?'disabled':disabled}>Rozpocznij grę i losuj klub</button></footer>`:''}</div>`;
}
const numberOf=p=>cleanNumber(p.num)||NUMBER_BY_POS[p.pos]||10;
// Somebody playing with a substitute number still owns the original one.
const numbersOf=p=>[numberOf(p),cleanNumber(p.own)].filter(Boolean);
function freeNumber(want,busy,pos){
 return [want,...SHIRT_NUMBERS[pos],...Array.from({length:99},(_,i)=>i+1)].find(n=>cleanNumber(n)&&!busy.includes(n));
}
// Drawn players already have their number. Someone joining later must not take one that is in use.
async function settleNumber(room,w){
 const {me,code}=room,drawn=(w.drawPlayers||[]).find(p=>p.uid===me.uid);
 if(drawn)return numberOf(drawn);
 const room2=await MP.db.roomPlayers?.(code)||[],finished=room2.filter(p=>!playingCareer(p)).map(p=>p.uid);
 const people=[...(w.drawPlayers||[]),...room2].filter(p=>p.uid!==me.uid&&!finished.includes(p.uid)),busy=[...new Set(people.flatMap(numbersOf))];
 for(let i=0;i<99;i++){
  const num=freeNumber(room.want,busy,me.pos);
  if(num!==room.want&&room.picked){
   clearInterval(room.timer);UI.lobby=null;UI.screen='create';
   Object.assign(UI.cr,{name:me.name,town:me.town,code,taken:busy,picked:false,num});
   lobbyNotice('Numer '+room.want+' nosi już ktoś w pokoju. Wybierz inny.');render();return null;
  }
  // Two late players may ask at the same moment. The database keeps only the first claim.
  if(!MP.db.claimNumber||await MP.db.claimNumber(code,num,me.uid,finished))return num;
  busy.push(num);
 }
}
function denyRoom(room,message){
 if(UI.lobby!==room)return;
 closeParty();clearInterval(room.timer);UI.lobby=null;
 UI.screen='home';UI.join=null;
 lobbyNotice(message);render();
}
async function showLobby(room,w){
 if(UI.lobby!==room)return;
 if(w.removed?.some(p=>p.uid===room.me.uid)){
   denyRoom(room,'Założyciel usunął Cię z pokoju.');return;
 }
 if(!w.pending){
   // The shared European bracket is persisted at kickoff, including in Turbo.
   const fifth=await MP.db.doc('europe/'+room.code+'|2030').get();
   if(UI.lobby!==room)return;
   if(fifth.exists){
     denyRoom(room,'Pokój zamknięty. Rozpoczął się już 5. sezon. Własną karierę możesz kontynuować z zapisu.');return;
   }
   if(w.drawn&&(typeof w.town!=='string'||/[<>&]/.test(w.town)))throw Error('town');
   const num=await settleNumber(room,w);
   if(UI.lobby!==room||!num)return;
   clearInterval(room.timer);UI.lobby=null;
   startPlayer({...w,num},room.me.name,room.code);return;
 }
 const hostUid=w.hostUid||w.players[0]?.uid;
 if(room.hostUid!==hostUid||JSON.stringify(room.players)!==JSON.stringify(w.players)||
    JSON.stringify(room.removed)!==JSON.stringify(w.removed||[])||!!room.story!==!!w.story){
   room.removed=w.removed||[];room.story=!!w.story;
   room.hostUid=hostUid;
   room.players=w.players;UI.screen='lobby';render();
 }
 if(!room.timer)room.timer=setInterval(async()=>{
   if(UI.connecting||room.reading)return;
   room.reading=true;
   try{
     const snap=await MP.db.doc('worlds/'+room.code).get();
     if(!UI.connecting&&snap.exists)await showLobby(room,snap.data());
   }catch{lobbyNotice('Przywracam połączenie z pokojem…');render();}
   finally{room.reading=false;}
 },2000);
}
// Compare timestamps so concurrent joins and draws cannot overwrite each other.
async function lobbyAction(action,targetUid){
 if(!UI.lobby||UI.connecting)return;
 const room=UI.lobby,{code,me}=room;
 UI.connecting=true;
 try{
   for(let i=0;i<40;i++){
     const doc=MP.db.doc('worlds/'+code),snap=await doc.get();
     const w=snap.exists?snap.data():{pending:true,players:[]};
     if(!w.pending||w.removed?.some(p=>p.uid===me.uid)){await showLobby(room,w);return;}
     // Older rooms and manually entered codes have no stored creator.
     w.hostUid??=w.players[0]?.uid||me.uid;
     const others=w.players.filter(p=>p.uid!==me.uid);
     const busy=others.map(numberOf);
     if(action==='join'){me.num=freeNumber(room.want,busy,me.pos);w.players=[...others,me];}
     if(action==='num'){
       if(!w.players.some(p=>p.uid===me.uid)||!cleanNumber(targetUid))return;
       if(busy.includes(targetUid)){lobbyNotice('Numer '+targetUid+' ma już '+others.find(p=>numberOf(p)===targetUid).name+'.');await showLobby(room,w);return;}
       me.num=targetUid;room.want=targetUid;w.players=w.players.map(p=>p.uid===me.uid?{...p,num:targetUid}:p);
     }
     if(action==='leave')w.players=others;
     if(action==='story'){if(w.hostUid!==MP.uid||!w.players.some(p=>p.uid===MP.uid))return;w.story=!!targetUid;}
     if(action==='kick'||action==='restoreGuest'){
       if(w.hostUid!==MP.uid||targetUid===w.hostUid||!w.players.some(p=>p.uid===MP.uid))return;
       if(action==='kick'){
         const guest=w.players.find(p=>p.uid===targetUid);
         if(!guest)return;
         (w.removed??=[]).push({uid:guest.uid,name:guest.name});
         w.players=w.players.filter(p=>p.uid!==targetUid);
       }else{
         w.removed=(w.removed||[]).filter(p=>p.uid!==targetUid);
       }
     }
     if(action==='draw'){
       if(w.hostUid!==MP.uid||!w.players.some(p=>p.uid===MP.uid)){
         lobbyNotice('Tylko założyciel pokoju może rozpocząć grę.');
         await showLobby(room,w);return;
       }
       if(w.players.length<2){await showLobby(room,w);return;}
       const towns=[...new Map(w.players.map(p=>[p.town.toLowerCase(),p])).values()];
       const winner=towns[Math.floor(Math.random()*towns.length)];
       w.region=winner.region;w.town=winner.town;w.drawn=true;w.pending=false;
       w.drawPlayers=w.players.map(({uid,name,pos,ovr,num})=>({uid,name,pos,ovr,num}));
       if(w.story)w.stories=dealStories(w.players.map(p=>p.uid));
       delete w.players;
     }
     if(MP.db.saveWorld){
       if(!await MP.db.saveWorld(code,w,snap.stamp)){
         if(window.setTimeout)await new Promise(resolve=>window.setTimeout(resolve,30+Math.random()*Math.min(800,80*(i+1))));
         continue;
       }
     }else await doc.set(w);
     if(action==='leave'){
       clearInterval(room.timer);UI.lobby=null;UI.screen='create';
     }else{
       if(action==='join'&&room.picked&&me.num!==room.want)lobbyNotice('Numer '+room.want+' jest zajęty. Masz '+me.num+', możesz go zmienić przed startem.');
       await showLobby(room,w);
     }
     return;
   }
   throw Error('busy');
 }catch{lobbyNotice('Nie udało się połączyć z pokojem. Spróbuj ponownie.');}
 finally{UI.connecting=false;render();}
}
const roomUrl=c=>'https://karierapilkarza.pl/?pokoj='+encodeURIComponent(c);
function shareLink(c){const url=roomUrl(c),txt='Zagraj ze mną w Karierę Piłkarza! Pokój: '+c;
 if(navigator.share){navigator.share({title:'Kariera Piłkarza',text:txt,url}).catch(e=>{if(e.name!=='AbortError')prompt('Skopiuj link i wyślij znajomym:',url);});return;}
 (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{UI.toast='📋 Link skopiowany — wyślij go znajomym';render();setTimeout(()=>{UI.toast='';render();},3500);}).catch(()=>{prompt('Skopiuj link i wyślij znajomym:',url);});}
function roomCodeButton(code){
 return `<button class=roomCode data-a=copyRoom data-c="${esc(code)}"><b>${esc(code)}</b><span><svg viewBox="0 0 24 24" aria-hidden=true><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16H3V5a2 2 0 0 1 2-2h11v1"/></svg>Kopiuj</span></button>`;
}
async function copyRoomCode(code){
 try{await navigator.clipboard.writeText(code);}
 catch{prompt('Skopiuj kod pokoju',code);return;}
 lobbyNotice('Kod skopiowany');render();
}
function enterRoomCode(){
 const dialog=bodyWindow('roomEntry',`<form class=bx role=dialog aria-modal=true aria-labelledby=roomTitle>
 <h2 id=roomTitle>Kod pokoju</h2><input aria-label="Kod pokoju" maxlength=20 required autocomplete=off autocapitalize=none spellcheck=false>
 <button class=btn type=submit>Dołącz do pokoju</button><button type=button class="btn s" data-set=close>Anuluj</button></form>`);
 const input=dialog.querySelector('input');input.focus();
 input.oninput=()=>input.setCustomValidity('');
 dialog.onsubmit=e=>{
  e.preventDefault();const code=input.value.trim().toLowerCase();
  if(!/^[a-z0-9ąćęłńóśźż_-]+$/.test(code)){input.setCustomValidity('Użyj liter, cyfr, łącznika lub podkreślenia.');input.reportValidity();return;}
  dialog.querySelector('[data-set=close]').click();act('joinnew',{c:code});
 };
}
function roomCard(){
 const code=UI.join||UI.room;
 if(code)return `<section class="card room"><h3>${UI.join?'Zaproszenie do pokoju':'Twój pokój'}</h3>
 ${roomCodeButton(code)}
 <button class=btn data-a=joinnew data-c="${esc(code)}">${UI.join?'Dołącz do pokoju':'Stwórz piłkarza w pokoju'}</button>
 ${UI.join?'':`<div class=roomActions>${playerAccount?.active&&playerFriends?.partyButton(code,'s')||''}<button class="btn s" data-a=share data-c="${esc(code)}">Wyślij link</button></div>`}
 <button class=roomBack data-a=closeRoom>Wróć do menu</button></section>`;
 return `<section class="card room"><h3>Graj ze znajomymi</h3>
 <div class=roomActions><button class="btn s" data-a=room>Stwórz pokój</button><button class="btn s" data-a=enterRoom>Mam kod</button></div></section>`;
}

// ===== CZEKANIE: licznik =====
function waitBanner(){if(!G||!G.wcode)return'';const now=Date.now(),me=mpWait();
 const ahead=(G.ghosts||[]).filter(x=>x.y>G.year&&now-(x.t||0)<600000);
 if(me)return `<div class="card wb"><div class=wbn>${cd(me.end)}</div><div><b>Czekasz na ${esc(me.name.replace(/ 👤$/,''))}</b><p class=mut>Gra ruszy, gdy skończy sezon ${sy(me.y)} i wybierze klub.</p>${Date.now()-UI.waitT>60000?'<button class="btn s sm" data-a=skipwait>Graj bez czekania</button>':''}</div></div>`;
 if(ahead.length){const x=ahead.sort((a,b)=>a.t-b.t)[0];
  return `<div class="card wb hot"><div class=wbn>${cd(x.t+120000)}</div><div><b>${ahead.map(a=>esc(a.name.replace(/ 👤$/,''))).join(', ')} czeka na Ciebie!</b><p class=mut>Kliknij „Zagraj sezon”. Po czasie zagrają bez Ciebie.</p></div></div>`;}
 return '';}


// ===== GABLOTA =====
// ===== KONIEC KARIERY: kto wygrał =====
// Keep completed room results separate until the viewer finishes too.
const roomHistory=()=>roomFiles().map(withLate);
function roomFiles(){
 const byId=new Map();
 for(const x of [...(MP.finished||[]),...(MP.results||[])]){
  if(x.world&&x.world!==G?.wcode)continue;
  const key=x.careerId||careerRecord(x,x.uid).key;
  byId.set(key,{...byId.get(key),...x});
 }
 return [...byId.values()];
}
function comparisonPlayers(){
 if(!G.wcode)return MP.list.filter(x=>x.uid!==MP.uid&&playingCareer(x));
 const past=G.phase==='retired'?roomHistory():[];
 return [...MP.wl,...past].filter(x=>x.uid!==MP.uid);
}
function winnerCard(){const c=G.career;if(!c)return'';const ppl=[{name:c.name,me:true,pos:c.pos,m:c.m,clean:c.clean,saves:c.saves,g:c.g,a:c.a,titles:c.titles,superBalls:c.superBalls||0,decadeXI:c.decadeXI||0,adj:c.adj||0,balls:c.balls,caps:c.caps,peak:c.peak,pv:c.pv,secret:secretShare(G)}];
 const fr=comparisonPlayers();fr.forEach(x=>ppl.push({name:x.name,pos:x.pos,m:x.m,clean:x.clean,saves:x.saves,g:x.g,a:x.a,titles:x.titles,superBalls:x.superBalls||0,decadeXI:x.decadeXI||0,adj:x.adj||0,balls:x.balls,caps:x.caps,peak:x.peak,pv:x.pv,secret:playingCareer(x)?null:x.secret,fr:true}));
 if(G.rival&&!fr.length)ppl.push({name:G.rival.name+' (rywal)',pos:G.rival.pos,g:G.rival.g,a:G.rival.a,titles:G.rival.titles,balls:0,caps:0,peak:G.rival.peak});
 ppl.forEach(p=>p.sc=roomPoints(p));ppl.sort((a,b)=>b.sc-a.sc);const w=ppl[0];if(ppl.length<2)return'';
 return `<div class="card win"><div style="font-size:54px">🏆</div><h3>Zwycięzca porównania</h3><h1>${esc(w.name)}</h1><p class=lead>${w.me?'To Ty! Najlepsza kariera w stawce.':'Tym razem lepszy był rywal.'}</p>${ppl.map((p,i)=>`<div class="wr ${p.me?'me':''}"><b>${i+1}.</b><span>${esc(p.name)}${secretPoints(p.secret)?` <small>w tym ${secretPoints(p.secret)} za tajne zadanie</small>`:''}</span><b>${p.sc} pkt</b></div>`).join('')}</div>`;}

// ===== STRZAŁKI: wyżej / niżej =====
// The U17 league is not a step on the ladder between senior leagues.
const TIERS=[...new Set(LG.filter(l=>l.id!=='u17').map(l=>l.t))];
function leagueSteps(from,to){
 const a=LGBY[from].t,b=LGBY[to].t;
 return b>a?TIERS.filter(t=>t>a&&t<=b).length:-TIERS.filter(t=>t<a&&t>=b).length;
}
function lgMove(cid){
 const d=leagueSteps(clubOf().lg,G.clubs[cid].lg),n=Math.abs(d);
 if(!d)return '<span class="mv eq">↔ <b>Ta sama liga</b></span>';
 const text=(n===1?'Liga':n<5?n+' ligi':n+' lig')+(d>0?' wyżej':' niżej');
 return `<span class="mv ${d>0?'up':'dn'}"><i aria-hidden=true>${(d>0?'⬆':'⬇').repeat(Math.min(n,4))}</i> <b>${text}</b></span>`;
}
const roleTag=role=>`<span class="roleTag role-${esc(role)}">${esc(role[0].toUpperCase()+role.slice(1))}</span>`;

// ===== TURNIEJ: grupy =====
function ntCard(t,nt){const k=t.wc?'🌍':'🏆';
 return `<div class="card ntc"><h3>${k} ${esc(t.name)}</h3><div class=ntw>🥇 Mistrz: <b>${esc(t.winner)}</b></div><p class=mut>Finał: ${t.final.map(esc).join(' – ')}</p>
 ${nt?`<p class=lead>${flag("PL")} Polska z Tobą: <b>${esc(nt.stage)}</b></p>`:t.pl?'<p class=mut>Polska grała bez Ciebie (brak powołania).</p>':'<p class=mut>Polska nie awansowała na turniej.</p>'}
 <details${nt?' open':''}><summary>📋 Pokaż grupy (${t.groups.length})</summary><div class=ngr>${t.groups.map(g=>`<div class=ng><div class=ngh>Grupa ${g.n}</div><table><tr><th>#</th><th>Drużyna</th><th>M</th><th>Br</th><th>Pkt</th></tr>${g.rows.map((r,i)=>`<tr class="${r.id==='PL'?'me':''} ${i<2?'up':''}"><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.w+r.d+r.l}</td><td>${r.gf}:${r.ga}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table></div>`).join('')}</div><p class=mut>Zielony pasek = awans z grupy (2 pierwsze miejsca).</p></details></div>`;}

// ===== PWA =====
let installPrompt=null,installed=false,installHelp=false,installBusy=false;
function isAppleMobile(){
 return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}
function safariGuide(){
 const share='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9H4v13h16V9h-4M12 15V2m-5 5 5-5 5 5"/></svg>';
 return `<div class="iosGuide${UI.barTop?' barTop':''}">
 <section role="dialog" aria-labelledby="iosTitle">
 <div class="iosTitle"><h2 id="iosTitle">Dodaj grę na iPhone’a lub iPada</h2><button data-a=installGame aria-label="Zamknij instrukcję">×</button></div>
 <ol>
 <li>W Safari stuknij ${share} <b>Udostępnij</b>. Jeśli widzisz tylko <b>•••</b>, najpierw otwórz to menu.</li>
 <li>Przewiń listę i wybierz <b>Dodaj do ekranu początkowego</b>.</li>
 <li>Włącz <b>Otwórz jako aplikację</b>, jeśli widzisz tę opcję, i stuknij <b>Dodaj</b>.</li>
 </ol>
 <p class=mut>Brakuje opcji? Na dole listy wybierz „Edytuj czynności” i dodaj ją.</p>
 <button class="btn s" data-a=barSide>Pasek Safari jest ${UI.barTop?'na dole':'u góry'}?</button>
 </section>
 <div class="iosPointer" aria-hidden="true"><span>${share} Udostępnij</span><svg class=iosArrow width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5v30M9 23l12 12 12-12"/></svg></div>
 </div>`;
}
function installCard(){
 if(installed||navigator.standalone||window.matchMedia?.('(display-mode: standalone)').matches)return '';
 if(isAppleMobile())return `<button class="btn s" data-a=installGame aria-expanded="${installHelp}">↓ Pobierz grę</button>${installHelp?safariGuide():''}`;
 const hint= 'Otwórz menu przeglądarki i wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”. Jeśli tej opcji nie ma, otwórz stronę w Chrome lub Edge albo sprawdź, czy gra jest już zainstalowana.';
 return `<button class="btn s" data-a=installGame ${installBusy?'disabled':''} aria-expanded="${installHelp}">↓ Pobierz grę</button>${installHelp?`<div class=card role=status><h3>Dodaj grę do aplikacji</h3><p>${hint}</p></div>`:''}`;
}
function refreshInstall(){if(UI.screen==='home')render();}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installPrompt=event;
 if(installHelp){installHelp=false;refreshInstall();}
});
window.addEventListener('appinstalled',()=>{
 installed=true;installPrompt=null;installHelp=false;refreshInstall();
});
async function installGame(){
 if(installBusy||installed)return;
 if(!installPrompt){installHelp=!installHelp;refreshInstall();return;}
 const event=installPrompt;
 installPrompt=null;installBusy=true;installHelp=false;
 try{
  await event.prompt();
  const choice=await event.userChoice;
  if(choice?.outcome==='accepted')installed=true;
 }catch{installHelp=true;}
 finally{installBusy=false;refreshInstall();}
}
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{});});}

// ===== KUMPEL W TEJ SAMEJ DRUŻYNIE: gole w meczach =====
function mateList(m){if(m&&m.mg&&Object.keys(m.mg).length)return Object.entries(m.mg).filter(([,v])=>v.g>0).map(([name,v])=>({name,n:v.g,a:v.a}));return[];}
function mateGoals(m){const l=m&&m.mg?Object.entries(m.mg):[];return l.length?l.map(([n,v])=>`<span class=mate>👤 ${esc(n)} ${'⚽'.repeat(Math.min(v.g,5))}${'🅰️'.repeat(Math.min(v.a,3))}</span> `).join('')+'<br>':'';}

// ===== PO EMERYTURZE: oglądasz kumpli =====
function watchCard(){if(!G.wcode)return'';const fr=MP.wl.filter(x=>x.uid!==MP.uid&&!x.ret);
 if(!fr.length)return `<div class="card watch"><h3>👀 Oglądasz kumpli</h3><p class=mut>Nikt z pokoju już nie gra.</p></div>`;
 return `<div class="card watch"><h3>👀 Oglądasz kumpli na żywo</h3>${fr.map(x=>{const L=Object.values(LGBY).find(l=>l.n===x.lg);return `<div class=wt><div class=rvo style="background:linear-gradient(160deg,#9fd0ff,#3d7cc4)"><b>${x.ovr}</b><small>OCENA</small></div><div class=pcx><div class=nm>👤 ${esc(x.name)}</div><div class=ln1>${L?flag(L.c):''} <b>${esc(x.club)}</b></div><div class=ln2>${esc(x.lg||'')} · sezon ${sy(x.y)} · ${x.age} lat</div><div class=chips><span>${x.pos==='GK'?'🧤 '+(x.saves||0):'⚽ '+(x.g||0)}</span><span>${x.pos==='GK'?'🔒 '+(x.clean||0):'🅰️ '+(x.a||0)}</span><span>🏆 ${x.titles||0}</span>${x.balls?`<span>🥇 ${x.balls}</span>`:''}</div></div></div>`;}).join('')}<p class=mut>Odświeża się samo, gdy kumpel gra kolejne sezony.</p></div>`;}


// ===== ZADANIA: legendarne momenty =====
const isFinal=(m,re)=>re.test(m.label||'')&&/— Finał$/.test(m.label||'');
function timedGoals(m){
 const times=(m.goalMinutes||[]).slice().sort((a,b)=>a-b);
 return m.g>=4&&times.length===m.g&&times.some((t,i)=>times[i+3]-t<=9);
}
const comebackFinal=m=>clFinal(m)&&m.pen==='k+'&&lead(m,45)<0;
// Match timelines: every goal with its minute, so comebacks can be recognised.
function goalTimes(m){
 const home=m.hn!=null?m.hn===m.me:m.home!==false;return home?[m.homeMinutes||[],m.awayMinutes||[]]:[m.awayMinutes||[],m.homeMinutes||[]];
}
const lead=(m,minute)=>{const [ours,theirs]=goalTimes(m);return ours.filter(t=>t<=minute).length-theirs.filter(t=>t<=minute).length;};
const worst=m=>Math.min(0,...goalTimes(m)[1].map(t=>lead(m,t)));
const wonMatch=m=>m.gf>m.ga||m.pen==='k+';
const clFinal=m=>m.min>0&&m.comp==='E'&&isFinal(m,/Liga Mistrzów/);
const wall=c=>c.pos==='GK'||c.pos==='DEF';
function cleanRun(list){let best=0,run=0;for(const m of list){if(!(m.min>0))continue;run=m.ga===0?run+1:0;best=Math.max(best,run);}return best;}
function winRun(list){let best=0,run=0;for(const m of list){run=m.gf>m.ga?run+1:0;best=Math.max(best,run);}return best;}
const won=(c,title)=>c.cab.filter(x=>x.t===title).length;
const trophyRun=(c,title,n)=>Array.from({length:n},(_,i)=>c.sum.y-i).every(y=>c.cab.some(x=>x.y===y&&x.t===title));
const FINAL=/— Finał$/,clubLand=(G,name)=>LGBY[G.clubs.find(c=>c.name===name)?.lg]?.c;
const lgRow=h=>LG.find(l=>l.n===h.lg),topLg=L=>L.c&&!LG.some(l=>l.c===L.c&&l.t>L.t);
const TASKS=[
 {id:'first',i:'🌱',t:'Pierwsze trafienie',d:'Strzel pierwszego gola w karierze. Bramkarz: zagraj pierwszy mecz bez straty gola.',l:'Każda legenda kiedyś zaczynała.',lv:1,ok:c=>c.st.g>0||c.pos==='GK'&&cleanRun(c.ms)>0},
 {id:'promo',i:'⬆️',t:'Awans!',d:'Awansuj z drużyną do wyższej ligi.',l:'Fiesta w całym mieście.',lv:1,ok:c=>!!c.sum.promo},
 {id:'lewy9',i:'🎯',t:'Szalone 9 minut',d:'Strzel 4 gole w ciągu 9 minut jednego meczu.',l:'Lewandowski, Bayern–Wolfsburg 2015: 5 goli w 9 minut.',lv:5,pl:true,h:{w:'22 września 2015 · Monachium, Allianz Arena',s:'Bayern przegrywał z Wolfsburgiem 0:1. Pep Guardiola wpuścił Roberta Lewandowskiego po przerwie, a ten w niecałe 9 minut strzelił 5 goli. Bayern wygrał 5:1, a Lewy pobił przy tym kilka rekordów Guinnessa, m.in. najszybszego hat-tricka w historii Bundesligi.'},ok:c=>c.ms.some(timedGoals)},
 {id:'climb',i:'🏟️',t:'Z okręgówki na szczyt',d:'Zagraj w Klasie A lub B, a potem w jednej z 5 topowych lig.',l:'Lewandowski: ze Znicza Pruszków do Bayernu.',lv:2,pl:true,h:{w:'2006–2014 · Pruszków, Poznań, Dortmund, Monachium',s:'Lewandowski grał w III lidze w Zniczu Pruszków, gdzie był królem strzelców. Potem przeszedł do Lecha Poznań, Borussii Dortmund i Bayernu Monachium, a w 2020 r. został najlepszym piłkarzem świata według FIFA.'},ok:c=>c.hist.some(h=>/^Klasa [AB]$/.test(h.lg))&&c.hist.some(h=>BIG5.some(b=>LGBY[b].n===h.lg))},
 {id:'wunder',i:'👶',t:'Cudowne dziecko',d:'Zagraj w Ekstraklasie albo wyżej przed 18. urodzinami.',l:'Debiuty Messiego i Lamine Yamala.',lv:2,ok:c=>c.age<=17&&c.L.t>=8&&c.st.m>0},
 {id:'derby3',i:'🔥',t:'Hat-trick w derbach',d:'Strzel 3 gole w meczu derbowym.',l:'Mecz, o którym miasto mówi latami.',lv:2,ok:c=>c.ms.some(m=>m.derby&&m.g>=3)},
 {id:'g40',i:'💯',t:'Maszyna do goli',d:'Strzel 40 goli w jednym sezonie.',l:'Messi 2012: 91 goli w roku kalendarzowym.',lv:3,ok:c=>c.st.g>=40},
 {id:'leicester',i:'🦊',t:'Bajka Leicester',d:'Zdobądź mistrzostwo ligi z klubem z dolnej połowy siły ligi.',l:'Leicester City 2016, kurs 5000:1.',lv:3,ok:c=>c.sum.pos===1&&c.weak},
 {id:'oneclub',i:'🏴',t:'Legenda jednego klubu',d:'Zagraj 10 sezonów w jednym klubie.',l:'Totti w Romie, Maldini w Milanie.',lv:3,goal:10,p:c=>{const n={};c.hist.forEach(h=>n[h.club]=(n[h.club]||0)+1);return Math.max(0,...Object.values(n));}},
{id:'lewyreal',i:'🐝',t:'Cztery gole w półfinale',d:'Strzel 4 gole w jednym meczu półfinału Ligi Mistrzów.',l:'Lewandowski, Borussia–Real 4:1 w 2013: wszystkie 4 gole.',lv:4,pl:true,h:{w:'24 kwietnia 2013 · Dortmund, Signal Iduna Park',s:'W pierwszym meczu półfinału Ligi Mistrzów Borussia Dortmund rozbiła Real Madryt 4:1, a wszystkie 4 gole strzelił Robert Lewandowski. Real prowadził wtedy José Mourinho, a w składzie był Cristiano Ronaldo. Dortmund awansował do finału na Wembley.'},ok:c=>c.ms.some(m=>m.comp==='E'&&m.label==='Liga Mistrzów — Półfinał'&&m.g>=4)},
 {id:'lewy41',i:'💪',t:'Rekord Gerda Müllera',d:'Strzel 41 goli w jednym sezonie Bundesligi.',l:'Lewandowski 2020/21: 41 goli w Bundeslidze.',lv:4,pl:true,h:{w:'22 maja 2021 · Monachium, ostatnia kolejka',s:'Rekord Gerda Müllera z sezonu 1971/72 (40 goli) przetrwał 49 lat. W ostatniej kolejce przeciw Augsburgowi Lewandowski długo nie mógł trafić i dopiero w 90. minucie strzelił 41. gola w sezonie. Pobił rekord, który uważano za nie do pobicia.'},ok:c=>c.L.id==='bund'&&c.st.lgG>=41},
 {id:'wembley',i:'🧤',t:'Mecz na Wembley',d:'Zagraj w meczu Polski z Anglią zakończonym remisem 1:1.',l:'Polska–Anglia 1:1 w 1973: awans na mundial.',lv:3,pl:true,h:{w:'17 października 1973 · Londyn, Wembley',s:'Anglia musiała wygrać, żeby pojechać na mundial. Przez cały mecz atakowała, a Jan Tomaszewski, przez Anglików nazwany „klaunem”, bronił wszystko. Jan Domarski strzelił gola na 1:0, a mecz skończył się remisem 1:1. Polska awansowała na MŚ 1974, a Anglia odpadła.'},ok:c=>c.ms.some(m=>m.comp==='N'&&m.min>0&&m.opp==='Anglia'&&m.gf===1&&m.ga===1&&!m.pen)},
 {id:'boniek82',i:'🎩',t:'Hat-trick Bońka',d:'Strzel 3 gole w wygranym meczu z Belgią na mundialu.',l:'Boniek, Polska–Belgia 3:0 na MŚ 1982.',lv:4,pl:true,h:{w:'28 czerwca 1982 · Barcelona, Camp Nou',s:'W drugiej rundzie Mundialu w Hiszpanii Zbigniew Boniek strzelił Belgii wszystkie 3 gole i Polska wygrała 3:0. Drużyna Antoniego Piechniczka zajęła potem 3. miejsce na świecie, a Boniek trafił do Juventusu.'},ok:c=>c.ms.some(m=>m.comp==='N'&&/Mistrzostwa Świata/.test(m.label)&&m.opp==='Belgia'&&m.g>=3&&m.gf>m.ga)},
 {id:'lato74',i:'🦅',t:'Orły Górskiego',d:'Dojdź z Polską przynajmniej do półfinału Mistrzostw Świata.',l:'MŚ 1974: Polska 3. na świecie, Lato królem strzelców.',lv:4,pl:true,h:{w:'czerwiec–lipiec 1974 · RFN',s:'Drużyna Kazimierza Górskiego pokonała Argentynę, Włochy i Jugosławię. Odpadła dopiero po meczu z RFN rozegranym na zalanym deszczem boisku we Frankfurcie („mecz na wodzie”). W meczu o 3. miejsce Grzegorz Lato strzelił gola Brazylii, a z 7 golami został królem strzelców turnieju.'},ok:c=>c.sum.nt&&/Mistrzostwa Świata/.test(c.sum.nt.name)&&(c.sum.nt.won||/^(Finał|Półfinał)$/.test(c.sum.nt.stage))},
 {id:'euro16',i:'🇵🇱',t:'Ćwierćfinał Euro',d:'Dojdź z Polską przynajmniej do ćwierćfinału Euro.',l:'Euro 2016: Polska odpada dopiero po karnych z Portugalią.',lv:3,pl:true,h:{w:'25 i 30 czerwca 2016 · Saint-Étienne i Marsylia',s:'W 1/8 finału Polska po karnych pokonała Szwajcarię, a decydującego karnego strzelił Grzegorz Krychowiak. W ćwierćfinale z Portugalią Cristiano Ronaldo było 1:1 po golu Lewandowskiego w 2. minucie. Polska odpadła po karnych, a Portugalia wygrała całe Euro.'},ok:c=>c.sum.nt&&/^Euro/.test(c.sum.nt.name)&&(c.sum.nt.won||/^(Finał|Półfinał|Ćwierćfinał)$/.test(c.sum.nt.stage))},
 {id:'kuba',i:'🔁',t:'Wierny kibicom',d:'Zagraj 5 sezonów w jednym klubie i strzel w nich razem 50 goli.',l:'Błaszczykowski: Wisła, Borussia i powrót do Krakowa.',lv:3,pl:true,h:{w:'2019 · Kraków',s:'Jakub Błaszczykowski przez lata był kapitanem Borussii Dortmund i reprezentacji. W 2019 r. wrócił do Wisły Kraków, gdy klubowi groził upadek. Grał za symboliczne pieniądze i jeszcze pożyczył klubowi pieniądze, żeby go uratować.'},ok:c=>{const n={},g={};c.hist.forEach(h=>{n[h.club]=(n[h.club]||0)+1;g[h.club]=(g[h.club]||0)+(h.g||0);});return Object.keys(n).some(k=>n[k]>=5&&g[k]>=50);}},
 {id:'istanbul',i:'🌙',t:'Cud w Stambule',d:'Wygraj finał Ligi Mistrzów po karnych, choć do przerwy Twoja drużyna przegrywała.',l:'Liverpool 2005: od 0:3 do pucharu po karnych.',lv:4,pl:true,h:{w:'25 maja 2005 · Stambuł, Stadion Olimpijski Atatürka',s:'Liverpool przegrywał z Milanem 0:3 do przerwy, ale w 6 minut doprowadził do 3:3. W serii rzutów karnych Jerzy Dudek tańczył na linii bramkowej, by rozproszyć rywali, i obronił decydujący strzał Andrija Szewczenki. Polski bramkarz wygrał Ligę Mistrzów.'},ok:c=>c.ms.some(comebackFinal)},
 {id:'treble',i:'👑',t:'Potrójna korona',d:'W jednym sezonie: mistrzostwo, puchar kraju i Liga Mistrzów.',l:'Barcelona 2009, Bayern 2013 i 2020.',lv:4,ok:c=>c.sum.pos===1&&c.sum.cup&&c.sum.cup.won&&c.sum.eu&&c.sum.eu.won&&c.sum.eu.code==='CL'},
 {id:'ballon23',i:'🥇',t:'Złota Piłka przed 23. urodzinami',d:'Wygraj Złotą Piłkę, mając najwyżej 22 lata.',l:'Ronaldo Nazário 1997, 21 lat.',lv:4,ok:c=>c.sum.ballon&&c.sum.ballon.won&&c.age<=22},
 {id:'eurofinal',i:'🛡️',t:'Bohater Euro',d:'Strzel gola w finale Euro.',l:'Gole, które przechodzą do historii turnieju.',lv:4,ok:c=>c.ms.some(m=>isFinal(m,/^Euro \d/)&&m.g>0)},
 {id:'invinc',i:'🛡️',t:'Prawie niezwyciężeni',d:'Cały sezon ligowy w jednej z 5 topowych lig z najwyżej 1 porażką.',l:'Arsenal 2003/04: 38 meczów bez porażki.',lv:5,ok:c=>{const L=c.ms.filter(m=>m.comp==='L');return BIG5.includes(c.L.id)&&L.length===c.S.rr&&L.filter(m=>m.gf<m.ga).length<=1;}},
 {id:'g60',i:'💥',t:'60 goli w sezonie',d:'Strzel 60 goli dla klubu w jednym sezonie.',l:'Messi 2011/12: 73 gole dla Barcelony.',lv:5,ok:c=>c.st.g-(c.st.ntG||0)>=60},
 {id:'balls5',i:'🌟',t:'Pięć Złotych Piłek',d:'Wygraj Złotą Piłkę 5 razy w jednej karierze.',l:'Cristiano Ronaldo 5, Messi aż 8.',lv:5,goal:5,p:c=>won(c,'ZŁOTA PIŁKA')},
 {id:'g800',i:'🐐',t:'Klub 800',d:'Strzel 800 goli w karierze.',l:'Pełnoprawnie dokonali tego tylko Messi i Ronaldo.',lv:5,goal:800,p:c=>c.hist.reduce((s,h)=>s+(h.g||0),0)},
 {id:'wchat',i:'🎆',t:'Hat-trick w finale mundialu',d:'Strzel 3 gole w finale Mistrzostw Świata.',l:'Mbappé 2022 i Geoff Hurst 1966.',lv:5,ok:c=>c.ms.some(m=>m.comp==='N'&&isFinal(m,/Mistrzostwa Świata/)&&m.g>=3)},
 {id:'grand',i:'💎',t:'Wielki szlem',d:'W jednym sezonie zdobądź 4 z 5: mistrzostwo, puchar kraju, Liga Mistrzów, turniej z Polską, Złota Piłka.',l:'Wszystkich pięciu naraz nie zdobył nikt w historii.',lv:5,ok:({sum:s})=>[s.pos===1,s.cup?.won,s.eu?.won&&s.eu.code==='CL',s.nt?.won,s.ballon?.won].filter(Boolean).length>=4},
 {id:'bToBall',i:'🪜',t:'Od Klasy B do Złotej Piłki',d:'Zacznij karierę w Klasie B i wygraj Złotą Piłkę.',l:'Podtytuł tej gry. Spróbuj go spełnić.',lv:5,ok:c=>c.G.hist.length&&c.G.hist[0].lg==='Klasa B'&&c.sum.ballon&&c.sum.ballon.won},
 {id:'oldball',i:'👴',t:'Wieczny geniusz',d:'Wygraj Złotą Piłkę, mając co najmniej 35 lat.',l:'Stanley Matthews: pierwsza Złota Piłka w 1956 r., w wieku 41 lat.',lv:5,ok:c=>c.sum.ballon&&c.sum.ballon.won&&c.age>=35},
 {id:'pele1000',i:'👑',t:'Klub 900',d:'Miej w karierze razem 900 goli i asyst.',l:'Cristiano Ronaldo: gol numer 900, wrzesień 2024.',lv:6,goal:900,p:c=>c.hist.reduce((s,h)=>s+(h.g||0)+(h.a||0),0)},
 {id:'messi91',i:'🐐',t:'Rok jak Messi',d:'Strzel 60 goli w roku kalendarzowym (wiosna i jesień, klub i kadra).',l:'Messi 2012: 91 goli, rekord wszech czasów.',lv:6,ok:c=>c.calendarGoals>=60},
 {id:'fontaine13',i:'🇫🇷',t:'13 goli na jednym mundialu',d:'Strzel 13 goli na jednych Mistrzostwach Świata.',l:'Just Fontaine, Szwecja 1958.',lv:6,ok:c=>c.ms.filter(m=>m.comp==='N'&&/Mistrzostwa Świata/.test(m.label||'')).reduce((s,m)=>s+(m.g||0),0)>=13,h:{w:'czerwiec 1958 · Szwecja',s:'Francuz Just Fontaine pojechał na mundial jako rezerwowy i grał w pożyczonych butach, bo jego własne się rozpadły. Strzelił 13 goli w 6 meczach, w tym 4 w meczu o 3. miejsce z RFN. Najbliżej był potem Gerd Müller, który w 1970 r. strzelił 10 goli.'}},
 {id:'giggs13',i:'🏴',t:'10 mistrzostw Anglii',d:'Wygraj Premier League 10 razy w jednej karierze.',l:'Ryan Giggs: 13 tytułów Premier League z Manchesterem United.',lv:6,goal:10,p:c=>won(c,'Mistrzostwo — Premier League')},
 {id:'real3',i:'🤍',t:'Trzy Ligi Mistrzów z rzędu',d:'Wygraj Ligę Mistrzów 3 sezony z rzędu.',l:'Real Madryt Zidane’a 2016, 2017, 2018.',lv:6,ok:c=>trophyRun(c,'Liga Mistrzów',3)},
 {id:'messi4',i:'✨',t:'Cztery Złote Piłki z rzędu',d:'Wygraj Złotą Piłkę 4 sezony z rzędu.',l:'Leo Messi 2009–2012.',lv:6,ok:c=>trophyRun(c,'ZŁOTA PIŁKA',4)},
 {id:'wcpl',i:'🌍',t:'Mistrzostwo świata z Polską',d:'Wygraj Mistrzostwa Świata z reprezentacją Polski.',l:'Marzenie, którego nie spełniło żadne pokolenie.',lv:5,ok:c=>c.sum.nt&&c.sum.nt.won&&/Mistrzostwa Świata/.test(c.sum.nt.name)},
 // Pierwsze kroki
 {id:'hat1',i:'🎩',t:'Pierwszy hat-trick',d:'Strzel 3 gole w jednym meczu. Obrońca lub bramkarz: zagraj 3 mecze z rzędu bez straty gola.',l:'Piłkę z takiego meczu zabiera się do domu.',lv:2,ok:c=>c.ms.some(m=>m.g>=3)||wall(c)&&cleanRun(c.ms)>=3},
 {id:'cup1',i:'🏆',t:'Pierwsze trofeum',d:'Wygraj dowolny puchar albo ligę.',l:'Gablota przestaje świecić pustkami.',lv:1,ok:c=>c.sum.tro.length>0},
 {id:'cap1',i:'🇵🇱',t:'Orzełek na piersi',d:'Zagraj pierwszy mecz w reprezentacji Polski.',l:'Mazurek Dąbrowskiego słyszany z murawy.',lv:2,ok:c=>c.P.caps>0},
 {id:'abroad',i:'✈️',t:'Walizki spakowane',d:'Zagraj w lidze zagranicznej.',l:'Nowy kraj, nowy język i ta sama piłka.',lv:2,ok:c=>c.L.c!=='PL'&&c.st.m>0},
 {id:'captain',i:'©️',t:'Opaska kapitana',d:'Zostań kapitanem swojego klubu.',l:'Pierwszy wychodzi z tunelu, ostatni schodzi z boiska.',lv:3,ok:c=>c.G.captainClub!=null},
 {id:'song',i:'🎵',t:'Trybuny śpiewają',d:'Niech kibice ułożą o Tobie piosenkę. Potrzebujesz przydomka i świetnego sezonu.',l:'Tę melodię będzie nucić całe miasto.',lv:3,ok:c=>!!c.G.song},
 // Polskie legendy
 {id:'deyna',i:'🥉',t:'Podium Złotej Piłki',d:'Zajmij miejsce w pierwszej trójce Złotej Piłki.',l:'Kazimierz Deyna 1974 i Zbigniew Boniek 1982: trzecie miejsca.',lv:3,ok:c=>c.sum.ballon&&(c.sum.ballon.won||c.sum.ballon.rank<=3),h:{w:'1974 · plebiscyt France Football',s:'Po świetnym mundialu w RFN Kazimierz Deyna zajął trzecie miejsce w Złotej Piłce. Wyprzedzili go tylko Johan Cruyff i Franz Beckenbauer. Osiem lat później trzeci był Zbigniew Boniek, a w 2021 r. Robert Lewandowski był drugi.'}},
 {id:'gornik70',i:'⛏️',t:'Z Polski na salony',d:'Dojdź z polskim klubem do finału europejskiego pucharu.',l:'Górnik Zabrze w finale Pucharu Zdobywców Pucharów 1970.',lv:4,ok:c=>c.L.c==='PL'&&c.sum.eu&&(c.sum.eu.won||c.sum.eu.out==='Finał'),h:{w:'29 kwietnia 1970 · Wiedeń, Praterstadion',s:'Górnik Zabrze to jedyny polski klub, który zagrał w finale europejskiego pucharu. W półfinale trzy razy zremisował z Romą, więc o awansie zdecydowało losowanie. W finale Manchester City wygrał 2:1, a gola dla Górnika strzelił Stanisław Oślizło.'}},
 // Reprezentacja
 {id:'caps100',i:'💯',t:'Klub stu',d:'Zagraj 100 meczów w reprezentacji.',l:'Są w nim m.in. Robert Lewandowski, Jakub Błaszczykowski i Kamil Glik.',lv:4,goal:100,p:c=>c.P.caps||0},
 {id:'euro04',i:'🏛️',t:'Mistrzostwo Europy',d:'Wygraj Euro z reprezentacją Polski.',l:'Grecja 2004: nikt na nią nie stawiał, a zdobyła złoto.',lv:5,ok:c=>c.sum.nt&&c.sum.nt.won&&/^Euro/.test(c.sum.nt.name)},
 {id:'nthat',i:'🦅',t:'Hat-trick z orzełkiem',d:'Strzel 3 gole w jednym meczu reprezentacji.',l:'Trzy razy ten sam ryk Narodowego.',lv:3,ok:c=>c.ms.some(m=>m.comp==='N'&&m.g>=3)},
 // Wielkie mecze
 {id:'camp99',i:'⏱️',t:'Camp Nou 1999',d:'Wygraj finał Ligi Mistrzów bez karnych, choć po godzinie gry Twoja drużyna przegrywała.',l:'Manchester United–Bayern 2:1, dwa gole w doliczonym czasie.',lv:5,ok:c=>c.ms.some(m=>clFinal(m)&&m.gf>m.ga&&lead(m,60)<0),h:{w:'26 maja 1999 · Barcelona, Camp Nou',s:'Bayern prowadził 1:0 od 6. minuty do końca regulaminowego czasu. W doliczonym czasie Teddy Sheringham wyrównał, a chwilę później Ole Gunnar Solskjær dał Manchesterowi United wygraną 2:1 i potrójną koronę.'}},
 {id:'aguero',i:'🌋',t:'Gol na mistrzostwo',d:'W ostatniej kolejce strzel gola w 80. minucie lub później, wygraj jednym golem i zdobądź mistrzostwo.',l:'Sergio Agüero, Manchester City–QPR 3:2, 93:20.',lv:5,ok:c=>{const m=c.ms.filter(m=>m.comp==='L').at(-1);return c.sum.pos===1&&m&&m.gf-m.ga===1&&(m.goalMinutes||[]).some(t=>t>=80);},h:{w:'13 maja 2012 · Manchester, Etihad Stadium',s:'City potrzebowało wygranej z QPR, a po 90 minutach przegrywało 1:2. Edin Džeko wyrównał w doliczonym czasie, a o 93:20 Sergio Agüero strzelił na 3:2. City zdobyło mistrzostwo po 44 latach, wyprzedzając Manchester United tylko różnicą bramek.'}},
 {id:'brazil71',i:'😱',t:'Siedem do jednego',d:'Wygraj mecz dokładnie 7:1.',l:'Brazylia–Niemcy 1:7, półfinał mundialu 2014.',lv:4,ok:c=>c.ms.some(m=>m.min>0&&m.gf===7&&m.ga===1),h:{w:'8 lipca 2014 · Belo Horizonte, Mineirão',s:'Gospodarze grali bez kontuzjowanego Neymara i zawieszonego Thiago Silvy. Niemcy prowadzili 5:0 już po 29 minutach, a skończyło się 7:1. Miroslav Klose strzelił wtedy swojego 16. gola na mundialach i pobił rekord Ronaldo.'}},
 {id:'messi5',i:'🖐️',t:'Pięć goli w Lidze Mistrzów',d:'Strzel 5 goli w jednym meczu Ligi Mistrzów.',l:'Messi z Leverkusen 2012, Haaland z Lipskiem 2023.',lv:5,ok:c=>c.ms.some(m=>m.comp==='E'&&/^Liga Mistrzów/.test(m.label)&&m.g>=5)},
 {id:'drogba12',i:'🐘',t:'Bohater finału',d:'Strzel gola w finale Ligi Mistrzów i zdobądź puchar.',l:'Didier Drogba, Chelsea 2012.',lv:4,ok:c=>c.ms.some(m=>clFinal(m)&&m.g>0&&wonMatch(m)),h:{w:'19 maja 2012 · Monachium, Allianz Arena',s:'Chelsea grała finał na stadionie rywala. Bayern strzelił w 83. minucie, ale pięć minut później Didier Drogba wyrównał głową. Potem to on wykorzystał ostatniego karnego i Chelsea pierwszy raz wygrała Ligę Mistrzów.'}},
 {id:'penfinal',i:'🥅',t:'Nerwy ze stali',d:'Zagraj w finale i wygraj go po rzutach karnych.',l:'Jedenaście metrów, a nogi jak z waty.',lv:3,ok:c=>c.ms.some(m=>m.min>0&&/— Finał$/.test(m.label||'')&&m.pen==='k+')},
 {id:'remont',i:'🔄',t:'Od 0:2 do wygranej',d:'Wygraj mecz, w którym Twoja drużyna przegrywała dwoma golami.',l:'W przerwie ktoś musiał powiedzieć coś mądrego.',lv:2,ok:c=>c.ms.some(m=>m.min>0&&m.gf>m.ga&&worst(m)<=-2)},
 {id:'clasico',i:'⚔️',t:'Hat-trick w El Clásico',d:'Strzel 3 gole w meczu Barcelony z Realem Madryt.',l:'Leo Messi zrobił to w wieku 19 lat.',lv:4,ok:c=>c.ms.some(m=>m.g>=3&&m.comp!=='N'&&(c.club==='FC Barcelona'&&m.opp==='Real Madrid'||c.club==='Real Madrid'&&m.opp==='FC Barcelona')),h:{w:'10 marca 2007 · Barcelona, Camp Nou',s:'Real trzy razy wychodził na prowadzenie i trzy razy odpowiadał mu Leo Messi. Ostatniego gola strzelił tuż przed końcem i mecz skończył się wynikiem 3:3. Barcelona całą drugą połowę grała w dziesiątkę.'}},
 // Mur
 {id:'jaszyn63',i:'🕷️',t:'Czarny Pająk',d:'Bramkarz: wygraj Złotą Piłkę.',l:'Lew Jaszyn 1963, jedyny bramkarz ze Złotą Piłką.',lv:6,pos:['GK'],ok:c=>c.pos==='GK'&&c.sum.ballon?.won,h:{w:'1963 · plebiscyt France Football',s:'Lew Jaszyn z Dynama Moskwa do dziś jest jedynym bramkarzem, który wygrał Złotą Piłkę. Grał ubrany na ciemno i stąd jego przydomek. Nagroda dla najlepszego bramkarza świata nosi dziś jego imię.'}},
 {id:'cech24',i:'⛑️',t:'Zamurowana bramka',d:'Bramkarz: zachowaj 14 czystych kont w jednym sezonie ligowym w jednej z 5 topowych lig.',l:'Petr Čech 2004/05: 24 czyste konta w Premier League.',lv:4,pos:['GK'],ok:c=>c.pos==='GK'&&BIG5.includes(c.L.id)&&c.ms.filter(m=>m.comp==='L'&&m.min>0&&m.ga===0).length>=14},
 {id:'howard',i:'🧱',t:'Oblężenie',d:'Bramkarz: obroń 7 strzałów w jednym meczu.',l:'Tim Howard przeciw Belgii na mundialu 2014.',lv:2,pos:['GK'],ok:c=>c.ms.some(m=>m.saves>=7)},
 {id:'sar',i:'🔒',t:'Sześć meczów na zero',d:'Bramkarz lub obrońca: zagraj 6 kolejnych meczów ligowych bez straty gola.',l:'Edwin van der Sar 2008/09: 14 meczów ligowych z rzędu.',lv:4,pos:['GK','DEF'],ok:c=>wall(c)&&cleanRun(c.ms.filter(m=>m.comp==='L'))>=6,h:{w:'listopad 2008 – marzec 2009 · Manchester',s:'Edwin van der Sar nie wpuścił gola w Premier League przez 1311 minut. Zagrał wtedy 14 kolejnych meczów ligowych na zero z tyłu, a Manchester United skończył sezon z mistrzostwem.'}},
 {id:'cannavaro',i:'🗿',t:'Mur ze złota',d:'Obrońca: wygraj Złotą Piłkę.',l:'Fabio Cannavaro 2006, kapitan mistrzów świata.',lv:6,pos:['DEF'],ok:c=>c.pos==='DEF'&&c.sum.ballon?.won},
 {id:'glik7',i:'🦏',t:'Stoper z golem',d:'Obrońca: strzel 4 gole w jednym sezonie ligowym.',l:'Kamil Glik 2014/15: 7 goli dla Torino w Serie A.',lv:3,pos:['DEF'],ok:c=>c.pos==='DEF'&&c.st.lgG>=4},
 {id:'maldini5',i:'🛡️',t:'Pięć Pucharów Europy',d:'Wygraj Ligę Mistrzów 5 razy w jednej karierze.',l:'Paolo Maldini, zawsze w barwach Milanu.',lv:5,goal:5,p:c=>won(c,'Liga Mistrzów')},
 {id:'wall5',i:'🧱',t:'Pięć cegieł',d:'Obrońca lub bramkarz: zbuduj Mur z 5 meczów z rzędu bez straty gola.',l:'Cement jeszcze mokry, a już nikt nie przechodzi.',lv:3,pos:['GK','DEF'],goal:5,p:c=>wall(c)?c.wallTop:0},
 {id:'wall7',i:'🏰',t:'Twierdza',d:'Obrońca lub bramkarz: zbuduj Mur z 7 meczów z rzędu bez straty gola.',l:'Rywale pytają, czy można wejść tylnymi drzwiami.',lv:5,pos:['GK','DEF'],goal:7,p:c=>wall(c)?c.wallTop:0},
 {id:'line1',i:'🛑',t:'Z samej linii',d:'Obrońca: wybij piłkę z linii bramkowej w ostatniej minucie.',l:'Kreda na bucie zostaje na pamiątkę.',lv:2,pos:['DEF'],ok:c=>c.era.line>0},
 {id:'duel5',i:'🦵',t:'Tędy nie przejdziesz',d:'Obrońca: zatrzymaj w karierze 5 napastników w pojedynkach jeden na jednego.',l:'Szósty od razu oddaje piłkę.',lv:3,pos:['DEF'],goal:5,p:c=>wall(c)?c.era.duel||0:0},
 {id:'solo5',i:'🥅',t:'Sam na sam',d:'Bramkarz: wygraj w karierze 5 pojedynków sam na sam.',l:'Oni widzą bramkę. Ty widzisz ich strach.',lv:3,pos:['GK'],goal:5,p:c=>wall(c)?c.era.solo||0:0},
 {id:'penhero',i:'🦸',t:'Bohater z jedenastu metrów',d:'Bramkarz: obroń rzut karny, który decyduje o finale.',l:'Puchar należy do Ciebie, a kapitan tylko go niesie.',lv:4,pos:['GK'],ok:c=>c.era.pen>0},
 {id:'saves150',i:'🧤',t:'Sto pięćdziesiąt parad',d:'Bramkarz: obroń 150 strzałów w jednym sezonie.',l:'Rękawice poszły do prania. Same.',lv:3,pos:['GK'],ok:c=>c.pos==='GK'&&(c.st.saves||0)>=150},
 {id:'goalzero',i:'⚽',t:'Z przodu i z tyłu',d:'Obrońca: strzel gola w meczu bez straty gola.',l:'Napastnicy mówią, że tak się nie robi.',lv:2,pos:['DEF'],ok:c=>c.pos==='DEF'&&c.ms.some(m=>m.g>0&&m.ga===0)},
 {id:'rocksolid',i:'🪨',t:'Skała ligi',d:'Obrońca lub bramkarz: zagraj minimum 25 meczów ligowych, w których rywale strzelą razem najwyżej 24 gole.',l:'Fale przychodzą i odchodzą, a Ty stoisz.',lv:4,pos:['GK','DEF'],ok:c=>{const l=c.ms.filter(m=>m.comp==='L'&&m.min>0);return wall(c)&&l.length>=25&&l.reduce((n,m)=>n+m.ga,0)<=24;}},
 {id:'finalclean',i:'🧤',t:'Finał na zero',d:'Bramkarz lub obrońca: wygraj finał Ligi Mistrzów bez straty gola.',l:'W taką noc wystarcza jeden gol z przodu.',lv:4,pos:['GK','DEF'],ok:c=>wall(c)&&c.ms.some(m=>clFinal(m)&&m.ga===0&&wonMatch(m))},
 {id:'zoff82',i:'🧓',t:'Mistrzostwo z siwą skronią',d:'Wygraj Mistrzostwa Świata, mając co najmniej 35 lat.',l:'Dino Zoff 1982: mistrz świata w wieku 40 lat.',lv:5,ok:c=>c.age>=35&&c.sum.nt&&c.sum.nt.won&&/Mistrzostwa Świata/.test(c.sum.nt.name),h:{w:'11 lipca 1982 · Madryt, Santiago Bernabéu',s:'Dino Zoff miał 40 lat, gdy jako kapitan Włoch podniósł Puchar Świata po wygranej 3:1 z RFN. Nadal jest najstarszym piłkarzem, który zdobył mistrzostwo świata. W półfinale tamtego turnieju Włosi pokonali Polskę 2:0.'}},
 // Klubowe legendy
 {id:'ibra3',i:'🗺️',t:'Mistrzostwo w trzech krajach',d:'Zdobądź mistrzostwo ligi w 3 różnych krajach.',l:'Zlatan Ibrahimović wygrywał ligi w Holandii, Włoszech, Hiszpanii i Francji.',lv:4,goal:3,p:c=>new Set(c.cab.filter(x=>x.t.startsWith('Mistrzostwo — ')).map(x=>LG.find(l=>x.t==='Mistrzostwo — '+l.n)?.c).filter(Boolean)).size},
 {id:'rescue',i:'🛟',t:'Nie zostawiam Was',d:'Uratuj swój klub przed bankructwem.',l:'Tak rodzą się pomniki pod stadionem.',lv:4,ok:c=>c.cab.some(x=>x.t.startsWith('Ratunek dla klubu'))},
 {id:'lech',i:'🥁',t:'Mistrzostwo Polski',d:'Zdobądź mistrzostwo Ekstraklasy.',l:'Feta na rynku i autokar bez dachu.',lv:2,ok:c=>won(c,'Mistrzostwo — Ekstraklasa')>0},
 // Gole i asysty
 {id:'kdb20',i:'🎯',t:'Dwadzieścia asyst',d:'Zalicz 20 asyst w jednym sezonie ligowym w jednej z 5 topowych lig.',l:'Thierry Henry 2002/03 i Kevin De Bruyne 2019/20.',lv:4,ok:c=>BIG5.includes(c.L.id)&&c.ms.filter(m=>m.comp==='L').reduce((s,m)=>s+(m.a||0),0)>=20},
 {id:'asyst3',i:'🅰️',t:'Hat-trick asyst',d:'Zalicz 3 asysty w jednym meczu.',l:'Reszta drużyny strzela, a obiad stawia Tobie.',lv:3,ok:c=>c.ms.some(m=>m.a>=3)},
 {id:'a200',i:'🧭',t:'Klub 200 asyst',d:'Zalicz 200 asyst w karierze.',l:'Napastnicy będą wysyłać Ci kartki na święta.',lv:4,goal:200,p:c=>c.hist.reduce((s,h)=>s+(h.a||0),0)},
 // Złote Piłki
 {id:'modric18',i:'🎻',t:'Dyrygent',d:'Pomocnik: wygraj Złotą Piłkę.',l:'Luka Modrić 2018, po dziesięciu latach Messiego i Ronaldo.',lv:5,pos:['MID'],ok:c=>c.pos==='MID'&&c.sum.ballon?.won},
 {id:'superball',i:'💫',t:'Super Złota Piłka',d:'Zdobądź nagrodę dla najlepszego piłkarza dekady.',l:'W historii dostał ją tylko Alfredo Di Stéfano, w 1989 r.',lv:6,ok:c=>(c.P.superBalls||0)>0},
 {id:'decade',i:'🗓️',t:'Jedenastka dekady',d:'Znajdź się w najlepszej jedenastce dekady.',l:'Miejsce w składzie na dziesięć lat.',lv:5,ok:c=>(c.P.decadeXI||0)>0},
 // Z ekipą
 {id:'duo',i:'📸',t:'Razem po puchar',d:'Wygraj puchar w jednej drużynie z graczem z pokoju.',l:'To zdjęcie zostaje w albumie na zawsze.',lv:3,ok:c=>(c.G.teamPhotos||[]).some(p=>!p.stars)},
 {id:'trio',i:'👥',t:'Wielka paczka',d:'Wygraj puchar w drużynie, w której gra co najmniej trzech graczy z pokoju.',l:'Szatnia, w której wszyscy się znają.',lv:4,ok:c=>(c.G.teamPhotos||[]).some(p=>!p.stars&&p.people.length>=3)},
 {id:'roomfinal',i:'⚡',t:'Finał między Wami',d:'Pokonaj w finale gracza z pokoju.',l:'Będzie o czym przypominać latami.',lv:4,ok:c=>(c.G.roomFinals||[]).some(f=>f.won)},
 {id:'telepatia',i:'🧠',t:'Telepatia',d:'W jednym meczu Ty i gracz z pokoju z Twojej drużyny macie po golu i asyście.',l:'Podania z zamkniętymi oczami.',lv:3,ok:c=>c.ms.some(m=>m.g>0&&m.a>0&&Object.values(m.mg||{}).some(v=>v.g>0&&v.a>0))},
 {id:'hairwon',i:'💈',t:'Mistrzostwo nożyczek',d:'Wygraj zakład o fryzurę.',l:'Wybór należy do Ciebie. Bez litości.',lv:2,ok:c=>!!c.G.hairWon},
 {id:'hairlost',i:'🤡',t:'Zakład to zakład',d:'Przegraj zakład o fryzurę i noś ją przez cały sezon.',l:'Włosy odrosną, zdjęcia zostaną.',lv:2,ok:c=>(c.G.cuts||[]).some(x=>x.y===c.sum.y)},
 // Sezon do zapamiętania
 {id:'win10',i:'🔟',t:'Dziesięć z rzędu',d:'Wygraj z drużyną 10 meczów z rzędu. Liczą się wszystkie rozgrywki.',l:'Od szóstego meczu nikt nie zmienia skarpetek.',lv:3,ok:c=>winRun(c.ms.filter(m=>m.comp!=='N'))>=10},
 {id:'fort',i:'🏰',t:'Twierdza',d:'Przejdź cały sezon ligowy bez porażki u siebie.',l:'Autokary gości zawracają już na rondzie.',lv:3,ok:c=>{const h=c.ms.filter(m=>m.comp==='L'&&m.home);return h.length>=10&&h.every(m=>m.gf>=m.ga);}},
 {id:'full',i:'⏱️',t:'Od deski do deski',d:'Zagraj we wszystkich meczach ligowych sezonu.',l:'Rezerwowy na Twojej pozycji nauczył się robić na drutach.',lv:3,ok:c=>{const l=c.ms.filter(m=>m.comp==='L');return l.length>=c.S.rr&&l.every(m=>m.min>0);}},
 {id:'double10',i:'⚖️',t:'Dwucyfrówka',d:'Napastnik lub pomocnik: zalicz w sezonie co najmniej 10 goli i 10 asyst.',l:'Jedni strzelają, drudzy podają. A Ty nie umiesz się zdecydować.',lv:3,pos:['ATT','MID'],ok:c=>!wall(c)&&c.st.g>=10&&c.st.a>=10},
 {id:'one0',i:'🪙',t:'Złote 1:0',d:'Zagraj w sezonie w 8 meczach wygranych 1:0.',l:'Trzy punkty ważą tyle samo, co przy 5:0.',lv:3,ok:c=>c.ms.filter(m=>m.min>0&&m.gf===1&&m.ga===0).length>=8},
 {id:'six0',i:'🎾',t:'Wynik jak w tenisie',d:'Zagraj w meczu wygranym co najmniej sześcioma golami.',l:'Od czwartego gola tablica świetlna prosi o litość.',lv:3,ok:c=>c.ms.some(m=>m.min>0&&m.gf-m.ga>=6)},
 {id:'city',i:'🎨',t:'Kolor miasta',d:'Zagraj w sezonie co najmniej 2 mecze derbowe i wygraj wszystkie.',l:'Do lata cała ulica nosi jeden kolor.',lv:2,ok:c=>{const d=c.ms.filter(m=>m.derby&&m.min>0);return d.length>=2&&d.every(m=>m.gf>m.ga);}},
 {id:'dbl',i:'🏆',t:'Dublet',d:'Wygraj w jednym sezonie ligę i krajowy puchar.',l:'Feta trwa dwa dni, bo na jeden autokar to za dużo srebra.',lv:3,ok:c=>c.sum.pos===1&&!!c.sum.cup?.won},
 {id:'nine5',i:'📈',t:'Prawie dycha',d:'Zagraj mecz na ocenę co najmniej 9,5.',l:'Dziennikarz szukał w regulaminie, czy wolno dać więcej.',lv:3,ok:c=>c.ms.some(m=>m.min>0&&m.r>=9.5)},
 // Długa droga
 {id:'m500',i:'🥾',t:'Pięćset meczów',d:'Rozegraj 500 meczów w karierze.',l:'Trzydzieści par korków i jedno kolano, które czuje deszcz.',lv:3,goal:500,p:c=>c.hist.reduce((s,h)=>s+(h.m||0),0)},
 {id:'t10',i:'🗄️',t:'Druga gablota',d:'Zdobądź z klubami 10 trofeów.',l:'Pierwsza się zapełniła. Stolarz zna już Twój numer.',lv:3,goal:10,p:c=>c.hist.reduce((s,h)=>s+(h.titles||0),0)},
 {id:'clubs6',i:'🧳',t:'Walizka przy drzwiach',d:'Zagraj w 6 różnych klubach.',l:'W szafie wisi sześć szalików i żaden nie pasuje do kurtki.',lv:3,goal:6,p:c=>new Set(c.hist.map(h=>h.club)).size},
 {id:'lands4',i:'🛂',t:'Pieczątki w paszporcie',d:'Zagraj w ligach 4 różnych krajów.',l:'„Dzień dobry” umiesz już powiedzieć wszędzie.',lv:3,goal:4,p:c=>new Set(c.hist.map(h=>LG.find(l=>l.n===h.lg)?.c).filter(Boolean)).size},
 {id:'old38',i:'🧦',t:'Jeszcze jeden sezon',d:'Zagraj co najmniej 15 meczów w sezonie, mając 38 lat lub więcej.',l:'Mówisz to od czterech lat i nikt już nie protestuje.',lv:2,ok:c=>c.age>=38&&c.st.m>=15},
 {id:'ovr90',i:'🚀',t:'Klub 90',d:'Osiągnij ocenę zawodnika 90.',l:'Od tej liczby obrońcy zaczynają się żegnać z rodziną.',lv:3,goal:90,p:c=>c.P.ovr||0},
 {id:'cups5',i:'🏺',t:'Kolekcjoner pucharów',d:'Wygraj 5 krajowych pucharów.',l:'Kwiaty w domu stoją wyłącznie w srebrze.',lv:4,goal:5,p:c=>c.cab.filter(x=>x.i==='🏅').length},
 {id:'ga300',i:'🧮',t:'Trzysta podpisów',d:'Napastnik lub pomocnik: miej w karierze razem 300 goli i asyst.',l:'Statystyk klubu poprosił o nowy zeszyt.',lv:3,pos:['ATT','MID'],goal:300,p:c=>wall(c)?0:c.hist.reduce((s,h)=>s+(h.g||0)+(h.a||0),0)},
 {id:'clean100',i:'🧊',t:'Sto razy zero',d:'Bramkarz lub obrońca: zachowaj 100 czystych kont w karierze.',l:'Siatka w Twojej bramce jest jak nowa.',lv:3,pos:['GK','DEF'],goal:100,p:c=>wall(c)?c.hist.reduce((s,h)=>s+(h.clean||0),0):0},
 // Kronika futbolu
 {id:'reyman27',i:'🎩',t:'Rekord z 1927 roku',d:'Strzel 25 goli w jednym sezonie Ekstraklasy.',l:'Henryk Reyman strzelił dla Wisły 37. Do dziś nikt go nie dogonił.',lv:3,pl:true,ok:c=>c.L.id==='ekl'&&c.ms.filter(m=>m.comp==='L').reduce((s,m)=>s+(m.g||0),0)>=25,h:{w:'1927 · Kraków, pierwszy sezon polskiej ligi',s:'Liga dopiero ruszała, a Henryk Reyman od razu ustawił poprzeczkę na lata. Strzelił 37 goli, został królem strzelców, a Wisła zdobyła mistrzostwo. Tego rekordu nie pobił w polskiej lidze jeszcze nikt.'}},
 {id:'bern54',i:'🌧️',t:'Cud w Bernie',d:'Wygraj finał dowolnych rozgrywek, choć Twoja drużyna w nim przegrywała.',l:'RFN–Węgry 3:2, finał mundialu 1954.',lv:3,ok:c=>c.ms.some(m=>m.min>0&&FINAL.test(m.label||'')&&wonMatch(m)&&worst(m)<0),h:{w:'4 lipca 1954 · Berno, Wankdorfstadion',s:'Węgrzy nie przegrali od czterech lat i po ośmiu minutach finału prowadzili 2:0. Lało jak z cebra. Niemcy wyrównali jeszcze przed 20. minutą, a sześć minut przed końcem Helmut Rahn strzelił na 3:2.'}},
 {id:'puskas60',i:'🎞️',t:'Finał wszech czasów',d:'Wygraj finał europejskiego pucharu co najmniej trzema golami.',l:'Real Madryt–Eintracht 7:3, finał Pucharu Europy 1960.',lv:4,ok:c=>c.ms.some(m=>m.min>0&&m.comp==='E'&&FINAL.test(m.label||'')&&m.gf-m.ga>=3),h:{w:'18 maja 1960 · Glasgow, Hampden Park',s:'Na trybunach siedziało ponad 120 tysięcy ludzi. Ferenc Puskás strzelił 4 gole, a Alfredo Di Stéfano 3. Real wygrał 7:3 i wziął piąty Puchar Europy z rzędu.'}},
 {id:'celtic67',i:'🍀',t:'Lwy z Lizbony',d:'Wygraj europejski puchar z klubem spoza 5 topowych lig.',l:'Celtic–Inter 2:1, finał Pucharu Europy 1967.',lv:4,ok:c=>!BIG5.includes(c.L.id)&&!!c.sum.eu?.won,h:{w:'25 maja 1967 · Lizbona, Estádio Nacional',s:'Wszyscy piłkarze Celticu urodzili się najwyżej 30 mil od swojego stadionu w Glasgow. Przegrywali z Interem po karnym, ale atakowali bez przerwy i wygrali 2:1. To był pierwszy Puchar Europy dla brytyjskiego klubu.'}},
 {id:'azteca70',i:'🌞',t:'Mecz stulecia',d:'Zagraj w meczu wygranym 4:3.',l:'Włochy–RFN 4:3, półfinał mundialu 1970.',lv:2,ok:c=>c.ms.some(m=>m.min>0&&m.gf===4&&m.ga===3),h:{w:'17 czerwca 1970 · Meksyk, Estadio Azteca',s:'Po 90 minutach było 1:1. W dogrywce padło jeszcze pięć goli, a Franz Beckenbauer grał z ręką na temblaku. Pod stadionem wisi dziś tablica upamiętniająca „mecz stulecia”.'}},
 {id:'forest79',i:'🌳',t:'Z zaplecza na tron',d:'Awansuj z klubem do najwyższej ligi, a potem zdobądź z nim mistrzostwo kraju.',l:'Nottingham Forest: awans 1977, mistrzostwo 1978.',lv:4,ok:c=>c.sum.pos===1&&topLg(c.L)&&c.hist.some(h=>h.club===c.club&&h.y<c.sum.y&&lgRow(h)?.c===c.L.c&&lgRow(h).t<c.L.t),h:{w:'1977–1980 · Nottingham',s:'Brian Clough wprowadził Nottingham Forest do najwyższej ligi z trzeciego miejsca. Rok później klub był mistrzem Anglii, a potem wygrał Puchar Europy dwa razy z rzędu, w 1979 i 1980 roku.'}},
 {id:'widzew83',i:'🧣',t:'Wielki Widzew',d:'Wygraj z polskim klubem mecz w fazie pucharowej europejskiego pucharu.',l:'Widzew–Liverpool 2:0, ćwierćfinał Pucharu Europy 1983.',lv:3,pl:true,ok:c=>c.L.c==='PL'&&c.ms.some(m=>m.min>0&&m.comp==='E'&&wonMatch(m)),h:{w:'2 marca 1983 · Łódź',s:'Liverpool był wtedy najlepszą drużyną Anglii. Mirosław Tłokiński i Wiesław Wraga strzelili po golu i Widzew wygrał 2:0. W rewanżu przegrał tylko 2:3 i wszedł do półfinału Pucharu Europy.'}},
 {id:'maradona86',i:'🕺',t:'Dwa gole Diego',d:'Strzel 2 gole w jednym meczu fazy pucharowej Mistrzostw Świata.',l:'Argentyna–Anglia 2:1, ćwierćfinał mundialu 1986.',lv:4,ok:c=>c.ms.some(m=>m.comp==='N'&&/Mistrzostwa Świata/.test(m.label||'')&&!/grupa/.test(m.label)&&m.g>=2),h:{w:'22 czerwca 1986 · Meksyk, Estadio Azteca',s:'Pierwszego gola Diego Maradona wbił ręką, czego sędzia nie zauważył. Cztery minuty później minął pół angielskiej drużyny i strzelił bramkę, którą kibice wybrali golem stulecia.'}},
 {id:'dania92',i:'🏖️',t:'Prosto z wakacji',d:'Pokonaj Niemcy na Euro lub Mistrzostwach Świata.',l:'Dania–Niemcy 2:0, finał Euro 1992.',lv:3,ok:c=>c.ms.some(m=>m.comp==='N'&&m.min>0&&m.opp==='Niemcy'&&/^(Euro|Mistrzostwa Świata) /.test(m.label||'')&&wonMatch(m)),h:{w:'26 czerwca 1992 · Göteborg, Ullevi',s:'Duńczycy nie zakwalifikowali się na Euro. Zaproszono ich na chwilę przed turniejem, w miejsce wykluczonej Jugosławii. Wyrzucili Holandię po karnych, a w finale pokonali mistrzów świata Niemców 2:0.'}},
 // Noce, które pamiętamy
 {id:'baggio94',i:'☀️',t:'Najdłuższe jedenaście metrów',d:'Zagraj w finale przegranym po rzutach karnych.',l:'Brazylia–Włochy, finał mundialu 1994. Po porażce też się wstaje.',lv:3,ok:c=>c.ms.some(m=>m.min>0&&FINAL.test(m.label||'')&&m.pen==='k-'),h:{w:'17 lipca 1994 · Pasadena, Rose Bowl',s:'Roberto Baggio wciągnął Włochów do finału prawie sam. Po 120 minutach było 0:0, a jego karny poleciał nad poprzeczką i Brazylia została mistrzem. Baggio grał potem jeszcze dziesięć lat i strzelił ponad sto goli.'}},
 {id:'milla94',i:'💃',t:'Taniec przy chorągiewce',d:'Strzel gola w reprezentacji, mając co najmniej 36 lat.',l:'Roger Milla, gol na mundialu w wieku 42 lat.',lv:3,ok:c=>c.age>=36&&c.ms.some(m=>m.comp==='N'&&m.g>0),h:{w:'28 czerwca 1994 · Stanford, Kalifornia',s:'Roger Milla z Kamerunu miał 42 lata i 39 dni, gdy strzelił gola Rosji. Nikt starszy nie trafił na mundialu. Cztery lata wcześniej cały świat uczył się jego tańca przy chorągiewce.'}},
 {id:'alaves01',i:'🎢',t:'Dziewięć goli',d:'Zagraj w meczu, w którym padło co najmniej 9 goli.',l:'Liverpool–Alavés 5:4, finał Pucharu UEFA 2001.',lv:2,ok:c=>c.ms.some(m=>m.min>0&&m.gf+m.ga>=9),h:{w:'16 maja 2001 · Dortmund, Westfalenstadion',s:'Alavés grało w europejskich pucharach pierwszy raz i trzy razy goniło Liverpool. Wyrównało w 88. minucie na 4:4. Rozstrzygnął dopiero samobójczy gol w dogrywce, trzy minuty przed karnymi.'}},
 {id:'rooney02',i:'🎒',t:'Zapamiętajcie to nazwisko',d:'Strzel gola w Ekstraklasie albo wyżej przed 18. urodzinami.',l:'Wayne Rooney, 16 lat, Everton–Arsenal 2:1.',lv:2,ok:c=>c.age<=17&&c.L.t>=8&&c.ms.some(m=>m.comp==='L'&&m.g>0),h:{w:'19 października 2002 · Liverpool, Goodison Park',s:'Do 17. urodzin brakowało mu pięciu dni. Wayne Rooney wszedł z ławki w 80. minucie i w ostatniej strzelił z dystansu na 2:1. Arsenal przegrał wtedy w lidze pierwszy raz od 30 meczów.'}},
 {id:'ronaldo09',i:'📸',t:'Najdroższy na świecie',d:'Pobij rekord transferowy świata.',l:'Cristiano Ronaldo, 94 miliony euro, lato 2009.',lv:4,ok:c=>won(c,'Najdroższy piłkarz świata')>0,h:{w:'6 lipca 2009 · Madryt, Santiago Bernabéu',s:'Real zapłacił za Cristiano Ronaldo 94 miliony euro. Na samo powitanie przyszło około 80 tysięcy ludzi, choć nie grano żadnego meczu. W Madrycie strzelił potem 450 goli.'}},
 {id:'poznan10',i:'🕺',t:'Zróbmy Poznań',d:'Pokonaj angielski klub, grając w polskim klubie.',l:'Lech–Manchester City 3:1, Liga Europy 2010.',lv:4,pl:true,ok:c=>c.L.c==='PL'&&c.ms.some(m=>m.min>0&&m.comp==='E'&&wonMatch(m)&&clubLand(c.G,m.opp)==='EN'),h:{w:'4 listopada 2010 · Poznań',s:'Lech pokonał bogaty Manchester City 3:1. Kibicom gości tak spodobało się skakanie tyłem do boiska, że zabrali je do Anglii. Do dziś nazywają je tam „The Poznań”.'}},
 {id:'remontada17',i:'🌋',t:'Sześć w Europie',d:'Wygraj mecz europejskiego pucharu, w którym Twoja drużyna strzeli co najmniej 6 goli.',l:'Barcelona–PSG 6:1, Liga Mistrzów 2017.',lv:4,ok:c=>c.ms.some(m=>m.min>0&&m.comp==='E'&&m.gf>=6&&m.gf>m.ga),h:{w:'8 marca 2017 · Barcelona, Camp Nou',s:'Barcelona przegrała pierwszy mecz 0:4. W rewanżu do 88. minuty prowadziła 3:1 i potrzebowała jeszcze trzech goli. Strzeliła je, ostatniego w 95. minucie. Nikt wcześniej nie odrobił w Lidze Mistrzów czterech bramek.'}},
 {id:'piast19',i:'🏭',t:'Mistrz, na którego nikt nie stawiał',d:'Zdobądź mistrzostwo Ekstraklasy z klubem z dolnej połowy siły ligi.',l:'Piast Gliwice, mistrz Polski 2019.',lv:4,pl:true,ok:c=>c.L.id==='ekl'&&c.sum.pos===1&&c.weak,h:{w:'19 maja 2019 · Gliwice',s:'Rok wcześniej Piast ledwo utrzymał się w lidze. W ostatniej kolejce pokonał Lecha 1:0 po golu Piotra Parzyszka i pierwszy raz w historii został mistrzem Polski.'}},
 {id:'haaland23',i:'🧊',t:'Maszyna z Północy',d:'Strzel 30 goli w jednym sezonie Premier League.',l:'Erling Haaland, 36 goli w pierwszym sezonie w Anglii.',lv:4,ok:c=>c.L.id==='epl'&&c.ms.filter(m=>m.comp==='L').reduce((s,m)=>s+(m.g||0),0)>=30,h:{w:'sezon 2022/23 · Manchester',s:'Erling Haaland przyszedł do Manchesteru City i od razu strzelił w lidze 36 goli. Pobił rekord Andy’ego Cole’a i Alana Shearera, którzy mieli po 34. City zdobyło wtedy potrójną koronę.'}}];
const LVL=['','Łatwe','Średnie','Trudne','Legendarne','Prawie niemożliwe','Rekord wszech czasów'];
const TASK=Object.fromEntries(TASKS.map(t=>[t.id,t]));
// The album: every page is one theme, three stickers in a row.
const PAGES=[
 ['start','🌱','Pierwsze kroki','first promo cup1 hat1 abroad cap1 wunder captain song'],
 ['pl','🇵🇱','Polskie legendy','lewy9 lewyreal lewy41 climb kuba deyna boniek82 istanbul gornik70'],
 ['kadra','🦅','Reprezentacja','nthat wembley euro16 lato74 caps100 eurofinal euro04 wchat wcpl'],
 ['mecze','🏟️','Wielkie mecze','remont derby3 penfinal clasico drogba12 brazil71 aguero messi5 camp99'],
 ['mur','🧤','Mur nie do przejścia','howard glik7 cech24 sar finalclean maldini5 zoff82 cannavaro jaszyn63'],
 ['linia','🧱','Ostatnia linia','wall5 wall7 line1 duel5 solo5 penhero saves150 goalzero rocksolid'],
 ['klub','🏴','Klubowe legendy','lech oneclub leicester rescue ibra3 treble invinc real3 giggs13'],
 ['gole','⚽','Gole i asysty','asyst3 g40 a200 kdb20 g60 g800 messi91 fontaine13 pele1000'],
 ['zlote','🌟','Złote Piłki','ballon23 modric18 oldball bToBall balls5 decade grand messi4 superball'],
 ['ekipa','👥','Z ekipą','hairwon hairlost duo telepatia trio roomfinal'],
 ['sezon','🔥','Sezon do zapamiętania','win10 city fort full double10 one0 six0 nine5 dbl'],
 ['droga','🧳','Długa droga','m500 clubs6 lands4 t10 cups5 ovr90 ga300 clean100 old38'],
 ['kronika','📜','Kronika futbolu','reyman27 bern54 puskas60 celtic67 azteca70 forest79 widzew83 maradona86 dania92'],
 ['noce','🌙','Noce, które pamiętamy','baggio94 milla94 alaves01 rooney02 ronaldo09 poznan10 remontada17 piast19 haaland23']].map(([id,icon,name,ids])=>({id,icon,name,tasks:ids.split(' ').map(x=>TASK[x])}));
PAGES.flatMap(p=>p.tasks).forEach((t,i)=>t.no=i+1);
// One small challenge a day, the same for everybody and possible in a single good season.
const DAILY=[
 {id:'d-puchar',t:'Dzień pucharu',d:'Wygraj krajowy puchar.',ok:c=>c.sum.cup?.won,art:['night','#d7263d','#ffffff','sash',10,'lift','cup']},
 {id:'d-liga',t:'Na szczycie tabeli',d:'Skończ sezon ligowy na 1. miejscu.',ok:c=>c.sum.pos===1,art:['rays','#2456b8','#ffffff','plain',10,'cheer','ball','1.']},
 {id:'d-osiem',t:'Sezon jak marzenie',d:'Skończ sezon ze średnią ocen co najmniej 7,2 (minimum 15 meczów).',ok:c=>c.st.rn>=15&&c.sum.avg>=7.2,art:['rays','#0f8a5f','#ffffff','plain',8,'cheer','ball','7,2']},
 {id:'d-derby',t:'Miasto jest nasze',d:'Zagraj w wygranych derbach.',ok:c=>c.ms.some(m=>m.derby&&m.min>0&&m.gf>m.ga),art:['night','#e8552f','#15161c','halves',9,'cheer','flare']},
 {id:'d-seria',t:'Pięć wygranych z rzędu',d:'Wygraj z drużyną 5 meczów ligowych z rzędu.',ok:c=>winRun(c.ms.filter(m=>m.comp==='L'))>=5,art:['rays','#7a3fd1','#ffffff','plain',7,'run','ball','5×']},
 {id:'d-liczby',t:'Mocne liczby',d:'W jednym sezonie. Napastnik: 20 goli, pomocnik: 12 asyst, obrońca lub bramkarz: 12 meczów na zero z tyłu.',ok:c=>c.pos==='ATT'?c.st.g>=20:c.pos==='MID'?c.st.a>=12:c.ms.filter(m=>m.min>0&&m.ga===0).length>=12,art:['net','#ffb020','#15161c','stripes',9,'cheer','ball','20']},
 {id:'d-europa',t:'Europejska noc',d:'Dojdź przynajmniej do ćwierćfinału europejskiego pucharu.',ok:c=>c.sum.eu&&(c.sum.eu.won||/^(Ćwierćfinał|Półfinał|Finał)$/.test(c.sum.eu.out)),art:['moon','#1d2f86','#ffffff','plain',10,'run','ball']},
 {id:'d-rywal',t:'Rywal na łopatkach',d:'Zagraj lepszy sezon niż Twój rywal.',ok:c=>c.sum.rival?.beat===true,art:['rays','#d7263d','#ffffff','plain',10,'cheer','foe','VS']},
 {id:'d-powrot',t:'Od porażki do wygranej',d:'Wygraj w sezonie 3 mecze, w których Twoja drużyna przegrywała.',ok:c=>c.ms.filter(m=>m.min>0&&m.gf>m.ga&&worst(m)<0).length>=3,art:['rain','#17a673','#ffffff','hoops',11,'run','ball','0:1']},
 {id:'d-koncowka',t:'Ostatnia minuta',d:'Strzel gola w 85. minucie lub później. Obrońca lub bramkarz: wygraj w sezonie 3 mecze wynikiem 1:0.',ok:c=>c.ms.some(m=>(m.goalMinutes||[]).some(t=>t>=85))||wall(c)&&c.ms.filter(m=>m.min>0&&m.gf===1&&m.ga===0).length>=3,art:['net','#0fa3b1','#ffffff','plain',9,'cheer','ball',"90'"]},
 {id:'d-gwiazda',t:'Gwiazda sezonu',d:'Zagraj w sezonie 5 meczów na ocenę co najmniej 8,5.',ok:c=>c.ms.filter(m=>m.r>=8.5).length>=5,art:['gold','#1646b8','#ffffff','plain',10,'cheer','ball','8,5']},
 {id:'d-dom',t:'U siebie najlepiej',d:'Wygraj z drużyną 5 meczów ligowych z rzędu na własnym stadionie.',ok:c=>winRun(c.ms.filter(m=>m.comp==='L'&&m.home))>=5,art:['night','#1f9d55','#ffffff','hoops',6,'cheer','flare','5×']},
 {id:'d-wyjazd',t:'Goście przejmują stadion',d:'Wygraj z drużyną 3 wyjazdowe mecze ligowe z rzędu.',ok:c=>winRun(c.ms.filter(m=>m.comp==='L'&&!m.home))>=3,art:['plane','#d7263d','#ffffff','plain',8,'run','ball','3×']},
 {id:'d-zero',t:'Zamknięte na klucz',d:'Zagraj 3 mecze z rzędu bez straty gola.',ok:c=>cleanRun(c.ms)>=3,art:['net','#e9e04a','#2b2a16','sleeves',1,'dive','ball','3×0']},
 {id:'d-pogrom',t:'Pięć bramek różnicy',d:'Zagraj w meczu wygranym co najmniej pięcioma golami.',ok:c=>c.ms.some(m=>m.min>0&&m.gf-m.ga>=5),art:['rays','#e8552f','#ffffff','plain',9,'cheer','balls5','5:0']},
 {id:'d-forma',t:'Krok do przodu',d:'Skończ sezon z wyższą oceną zawodnika niż na początku.',ok:c=>c.sum.ovr1>c.sum.ovr0,art:['stairs','#2456b8','#ffffff','plain',10,'run','ball','+1']},
 {id:'d-gablota',t:'Coś do gabloty',d:'Zdobądź w sezonie dowolne trofeum z drużyną.',ok:c=>c.sum.tro.length>0,art:['podium','#5b36b5','#ffffff','plain',10,'lift','cup']},
 {id:'d-dyszka',t:'Mecz na dziewiątkę',d:'Zagraj mecz na ocenę co najmniej 9.',ok:c=>c.ms.some(m=>m.min>0&&m.r>=9),art:['gold','#d7263d','#ffffff','plain',9,'cheer','ball','9,0']}];
const dayKey=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function dailyTask(){let h=0;for(const ch of dayKey())h=(h*31+ch.charCodeAt(0))>>>0;return DAILY[h%DAILY.length];}
// Days in a row, counted back from today (or from yesterday while today is still open).
function dailyStreak(all=tGet()){
 const d=new Date();d.setHours(12);let n=0;if(!all['daily:'+dayKey(d)])d.setDate(d.getDate()-1);
 while(all['daily:'+dayKey(d)]){n++;d.setDate(d.getDate()-1);}return n;
}
const days=n=>n+(n===1?' dzień':' dni');
const TASK_VERSION=2;
function resetCareerTasks(game){
 if(!game?.p||game.taskVersion===TASK_VERSION)return false;
 game.tasks={};delete game.goal;delete game._clr;delete game._bRun;
 game.taskFrom=game.year+(game.S?1:0);game.taskVersion=TASK_VERSION;
 return true;
}
function migrateTasks(){
 try{
  if(localStorage.getItem(KEY+'-task-version')===String(TASK_VERSION))return;
  localStorage.removeItem(KEY+'-tasks');
  for(const n of [1,2,3]){
   const game=loadN(n);
   if(resetCareerTasks(game))localStorage.setItem(sk(n),JSON.stringify(game));
  }
  localStorage.setItem(KEY+'-task-version',String(TASK_VERSION));
 }catch(e){}
}
const tGet=()=>{if(playerAccount?.active)return playerAccount.read('stickers');try{return JSON.parse(localStorage.getItem(KEY+'-tasks-v'+TASK_VERSION)||'{}');}catch(e){return{};}};
const tStore=o=>{if(playerAccount?.active)return playerAccount.put('stickers',o);try{localStorage.setItem(KEY+'-tasks-v'+TASK_VERSION,JSON.stringify(o));}catch(e){}};
const tSet=o=>{tStore(o);syncAlbum();};
const taskDone=(t,c)=>t.p?t.p(c)>=t.goal:t.ok(c);
const careerCtx=game=>{const from=game.taskFrom||0;return {G:game,P:game.p,pos:game.p.pos,era:game.era||{},wallTop:Math.max(game.wall?.top||0,game.wall?.run||0),hist:(game.hist||[]).filter(h=>h.y>=from&&h.m>0),cab:(game.cab||[]).filter(x=>x.y>=from)};};
// Everything a season has earned goes into one pack of stickers, opened once.
function checkTasks(sum,silent=false){try{
 const from=G.taskFrom||0;if(sum.y<from)return;
 const S=G.S,C=G.clubs[S.club]||clubOf(),L=LGBY[S.lg]||LGBY[C.lg];
 const lgClubs=G.clubs.filter(c=>c.lg===S.lg).sort((a,b)=>b.s0-a.s0),weak=lgClubs.findIndex(c=>c.id===S.club)>=lgClubs.length/2;
 const base=careerCtx(G),autumn=S.m.reduce((n,m)=>n+(m.slot<S.rr/2?m.g:0),0),spring=sum.st.g-autumn;
 const current=base.hist.find(h=>h.y===sum.y);if(current)current.springGoals=spring;
 const calendarGoals=Math.max(spring,autumn+(base.hist.find(h=>h.y===sum.y-1)?.springGoals||0));
 const ctx={...base,sum,S,st:sum.st,ms:S.m,calendarGoals,age:G.p.age,L,weak,club:C.name};G.tasks=G.tasks||{};
 const all=tGet(),got=[],met=t=>{try{return !!taskDone(t,ctx);}catch(e){return false;}};
 for(const t of TASKS){if(G.tasks[t.id]||!met(t))continue;G.tasks[t.id]=sum.y;if(all[t.id])continue;
  all[t.id]={n:G.p.name,num:shirtNumber(G.p),y:sum.y,club:C.name,age:G.p.age};got.push(t);}
 const daily=dailyTask(),key='daily:'+dayKey(),day=!all[key]&&met(daily);if(day)all[key]=1;
 const party=typeof nyeSeason==='function'&&nyeSeason(ctx,all,silent);
 if(!got.length&&!day){if(party)tSet(all);return;}
 tSet(all);sum.stickers=got.map(t=>t.t);
 if(got.length)mpEmit('wkleja do albumu: '+got.slice(0,3).map(t=>t.i+' '+t.t).join(', ')+(got.length>3?` i jeszcze ${got.length-3}`:''));
 if(!silent)UI.celeb.push({pack:got.map(t=>t.id),day:day?daily.t:null,streak:day?dailyStreak(all):0,full:PAGES.filter(p=>p.tasks.some(t=>got.includes(t))&&p.tasks.every(t=>all[t.id])).map(p=>p.name)});
}catch(e){}}
// The open career's unfinished collections, the closest one first.
function nearTasks(n=3){
 if(!G?.p)return [];const all=tGet(),c=careerCtx(G);
 return TASKS.filter(t=>t.p&&!all[t.id]).map(t=>({t,now:Math.min(t.p(c),t.goal)})).filter(x=>x.now/x.t.goal>=.25).sort((a,b)=>b.now/b.t.goal-a.now/a.t.goal).slice(0,n);
}
const albumCount=(all=tGet())=>TASKS.filter(t=>all[t.id]).length;
const meter=(now,goal)=>`<span class=meter><i style="width:${Math.min(100,now/goal*100)}%"></i></span>`;

// ---- Naklejki ----
// background, shirt colours, pattern, number, pose, prop, big lettering
const STICKER_ART={
 wall5:['day','#1f9d6b','#ffffff','plain',5,'stand','','5'],wall7:['gold','#1f7a8c','#ffffff','plain',4,'cheer','','7'],line1:['net','#2456b8','#ffffff','plain',2,'run','ball'],duel5:['rain','#c8102e','#ffffff','plain',3,'stand','ball','5×'],solo5:['net','#f08a24','#2b1a10','sleeves',1,'dive','ball','5×'],penhero:['night','#5b36b5','#ffe08a','sleeves',1,'cheer','ball','11 m'],saves150:['net','#2fb7a8','#10312d','sleeves',1,'dive','ball','150'],goalzero:['night','#1f9d55','#ffffff','plain',4,'cheer','ball','1:0'],rocksolid:['rays','#3d4a63','#ffffff','plain',5,'stand','','24'],
 first:['day','#e23b3b','#ffffff','plain',9,'cheer','ball'],promo:['day','#1f9d55','#ffffff','halves',10,'cheer','flare','AWANS'],cup1:['rays','#f0b429','#1d2f86','plain',10,'lift','cup'],hat1:['net','#2456b8','#ffffff','stripes',9,'cheer','balls3','×3'],
 abroad:['plane','#14204a','#f0c75e','sash',10,'stand','ball'],cap1:['flag','#ffffff','#d7263d','plain',10,'stand','ball'],wunder:['rays','#a50044','#1d3f8f','stripes',17,'run','ball','17'],captain:['tunnel','#c8102e','#ffffff','plain',4,'run','band','C'],song:['night','#f4c430','#15161c','plain',10,'cheer','notes'],
 lewy9:['rays','#dc052d','#ffffff','plain',9,'cheer','ball',"9'"],lewyreal:['night','#fde100','#15161c','plain',9,'cheer','balls4','4:1'],lewy41:['gold','#dc052d','#ffffff','plain',9,'back','ball','41'],climb:['stairs','#2456b8','#ffffff','plain',9,'run','ball'],kuba:['night','#d7263d','#ffffff','plain',16,'cheer','heart'],deyna:['podium','#ffffff','#1c7a3e','plain',10,'lift','gold','3'],boniek82:['sun','#d7263d','#ffffff','plain',20,'cheer','balls3','3:0'],istanbul:['moon','#e9e04a','#2b2a16','sleeves',1,'dive','ball','3:3'],gornik70:['rays','#1f56b0','#ffffff','plain',5,'cheer','coin','1970'],
 nthat:['flag','#d7263d','#ffffff','plain',9,'cheer','balls3','×3'],wembley:['rain','#1fae7a','#0d2f28','sleeves',1,'dive','ball','1:1'],euro16:['flag','#ffffff','#d7263d','plain',10,'run','ball','1/4'],lato74:['rain','#ffffff','#d7263d','plain',16,'run','ball','1974'],caps100:['flag','#d7263d','#ffffff','plain',9,'back','ball','100'],eurofinal:['net','#ffffff','#d7263d','plain',9,'cheer','ball'],euro04:['sun','#ffffff','#d7263d','plain',10,'lift','cup','EURO'],wchat:['gold','#d7263d','#ffffff','plain',10,'cheer','balls3'],wcpl:['gold','#ffffff','#d7263d','plain',9,'lift','world'],
 remont:['rain','#17a673','#ffffff','hoops',8,'run','ball','0:2'],derby3:['night','#e8552f','#15161c','halves',9,'cheer','flare','×3'],penfinal:['net','#5b36b5','#ffffff','plain',11,'run','ball','11 m'],clasico:['rays','#a50044','#1d3f8f','stripes',19,'cheer','foe','3:3'],drogba12:['night','#1646b8','#ffffff','plain',11,'lift','cup',"88'"],brazil71:['rays','#ffffff','#15161c','sash',11,'cheer','balls3','7:1'],aguero:['night','#7cc4ef','#ffffff','plain',16,'cheer','ball','93:20'],messi5:['net','#a50044','#1d3f8f','stripes',10,'cheer','balls5','×5'],camp99:['night','#d7263d','#ffffff','plain',20,'lift','cup','90+3'],
 howard:['net','#f08a24','#2b1a10','sleeves',1,'dive','ball','7×'],glik7:['rays','#7b1e2b','#ffffff','plain',25,'cheer','ball'],cech24:['net','#2fb7a8','#10312d','sleeves',1,'cheer','lock','0'],sar:['gold','#3fae5a','#0d2f18','sleeves',1,'dive','ball','6×0'],finalclean:['night','#e9e04a','#2b2a16','sleeves',1,'lift','cup','0'],maldini5:['rays','#c8102e','#15161c','stripes',3,'lift','cup','×5'],zoff82:['sun','#8a919c','#2b3038','plain',1,'lift','world','40'],cannavaro:['gold','#1f56b0','#ffffff','plain',5,'lift','gold'],jaszyn63:['web','#15161c','#3a3f4c','plain',1,'lift','gold','1963'],
 lech:['flag','#1646b8','#ffffff','plain',9,'lift','cup'],oneclub:['rays','#8e1f2f','#f0b429','plain',10,'back','heart','10'],leicester:['rays','#1646b8','#ffffff','plain',9,'cheer','fox','5000:1'],rescue:['rain','#d7263d','#ffffff','stripes',10,'cheer','ring'],ibra3:['plane','#15161c','#1f56b0','stripes',9,'cheer','cups2'],treble:['gold','#a50044','#1d3f8f','stripes',10,'lift','cups2'],invinc:['rays','#c8102e','#ffffff','sleeves',14,'cheer','ball','38:1'],real3:['night','#ffffff','#f0c75e','plain',7,'lift','cups2','×3'],giggs13:['rays','#d7263d','#ffffff','plain',11,'run','ball','×10'],
 asyst3:['net','#0fa3b1','#ffffff','plain',8,'run','ball','AAA'],g40:['net','#e8552f','#ffffff','plain',9,'cheer','ball','40'],a200:['rays','#5b36b5','#ffffff','plain',10,'run','ball','200'],kdb20:['rays','#7cc4ef','#ffffff','plain',17,'run','ball','20 A'],g60:['net','#a50044','#1d3f8f','stripes',10,'cheer','ball','60'],g800:['gold','#d7263d','#15161c','plain',7,'back','ball','800'],messi91:['gold','#a50044','#1d3f8f','stripes',10,'back','ball','60'],fontaine13:['sun','#1f3f9f','#ffffff','plain',17,'cheer','ball','13'],pele1000:['rays','#ffffff','#15161c','plain',10,'back','ball','900'],
 ballon23:['gold','#1646b8','#15161c','stripes',10,'lift','gold','22'],modric18:['gold','#ffffff','#f0c75e','plain',10,'lift','gold'],oldball:['podium','#f08a24','#ffffff','plain',7,'lift','gold','35+'],bToBall:['stairs','#1f9d55','#ffffff','plain',10,'lift','gold'],balls5:['gold','#ffffff','#f0c75e','plain',7,'cheer','golds5','×5'],decade:['podium','#14204a','#f0c75e','sash',11,'cheer','ball','XI'],grand:['gold','#d7263d','#ffffff','plain',10,'lift','cups2'],messi4:['gold','#a50044','#1d3f8f','stripes',10,'cheer','golds4','×4'],superball:['royal','#2c1a66','#f0c75e','sash',9,'lift','gold'],
 hairwon:['barber','#0fa3b1','#ffffff','plain',10,'cheer','loser'],hairlost:['barber','#e23b3b','#ffffff','plain',8,'clown','ball'],duo:['night','#1f9d55','#ffffff','plain',10,'lift','mate1'],telepatia:['rays','#0f8a5f','#c8ff3d','plain',10,'cheer','mate1','G+A'],trio:['gold','#2456b8','#ffffff','plain',10,'lift','mate2'],roomfinal:['tunnel','#d7263d','#ffffff','plain',10,'cheer','foe','VS'],
 win10:['rays','#7a3fd1','#ffffff','stripes',10,'run','ball','10×'],fort:['night','#1f9d55','#ffffff','hoops',4,'cheer','flare'],full:['day','#2456b8','#ffffff','plain',6,'run','ball',"90'"],double10:['net','#0fa3b1','#ffffff','halves',10,'cheer','ball','10+10'],one0:['rain','#ffb020','#15161c','plain',5,'cheer','coin','1:0'],six0:['sun','#e23b3b','#ffffff','plain',9,'cheer','balls5','6:0'],city:['night','#1646b8','#ffffff','stripes',8,'cheer','foe','2×'],dbl:['gold','#c8102e','#ffffff','plain',10,'cheer',''],nine5:['royal','#0f8a5f','#ffffff','plain',10,'stand','ball','9,5'],
 m500:['tunnel','#14204a','#f0c75e','sash',8,'back','ball','500'],t10:['podium','#1f9d55','#ffffff','plain',10,'cheer','','×10'],clubs6:['plane','#e8552f','#ffffff','plain',7,'run','ball','6'],lands4:['plane','#5b36b5','#ffffff','sash',11,'stand','ball','4'],old38:['day','#8a919c','#ffffff','plain',10,'run','ball','38'],ovr90:['stairs','#d7263d','#ffffff','plain',10,'cheer','ball','90'],cups5:['rays','#2fb7a8','#ffffff','plain',9,'lift','cup','×5'],ga300:['net','#f4c430','#15161c','stripes',10,'cheer','ball','300'],clean100:['net','#7a3fd1','#1d0f36','sleeves',1,'dive','lock','100×0'],
 reyman27:['day','#ba2523','#fff6db','plain',9,'stand','','37'],bern54:['rain','#f4e7ca','#29211b','plain',12,'run','','3:2'],puskas60:['night','#ffffff','#485161','plain',10,'cheer','','7:3'],celtic67:['day','#128249','#ffffff','hoops',9,'cheer','ball','2:1'],azteca70:['sun','#1760cb','#ffffff','plain',14,'run','ball','4:3'],forest79:['night','#d92137','#ffffff','plain',11,'back','','×2'],widzew83:['night','#ce1737','#ffffff','plain',9,'stand','ball','2:0'],maradona86:['sun','#24408e','#ffffff','plain',10,'run','ball','×2'],dania92:['sun','#d61636','#ffffff','sleeves',18,'cheer','','2:0'],
 baggio94:['sun','#1751c9','#ffffff','plain',10,'sad','','11 m'],milla94:['day','#07844d','#e6262e','plain',9,'cheer','ball','42'],alaves01:['night','#1646b8','#ffd54a','plain',10,'cheer','','5:4'],rooney02:['net','#1746bc','#ffffff','plain',18,'run','','16'],ronaldo09:['night','#ffffff','#153569','plain',9,'back','','94 M'],poznan10:['night','#1459d4','#ffffff','plain',9,'back','','3:1'],remontada17:['night','#9a1846','#1b3892','stripes',20,'cheer','',"95'"],piast19:['day','#1254ca','#d92846','halves',10,'cheer','','2019'],haaland23:['net','#87d5ff','#183367','plain',9,'stand','','36']};
const HELD_CUPS={};
const heldCup=k=>HELD_CUPS[k]??=(Object.hasOwn(PHOTO_CUPS,k)?()=>photoCup(k):k==='super'?(typeof eaSuperBall==='function'?eaSuperBall:superBallArt):k==='gold'?goldBall:k==='world'?worldCup:silverCup)();
function worldCup(){
 const c=document.createElement('canvas');c.width=188;c.height=200;const x=c.getContext('2d'),g=x.createLinearGradient(50,0,140,0);g.addColorStop(0,'#a56a0c');g.addColorStop(.35,'#fff0a8');g.addColorStop(1,'#b77d10');
 x.strokeStyle='#5b3a0a';x.lineWidth=4;x.lineJoin='round';x.fillStyle=g;const body=new Path2D('M62 172Q78 128 66 92L52 60Q58 42 94 42T136 60L122 92Q110 128 126 172Z');x.fill(body);x.stroke(body);
 x.beginPath();x.arc(94,44,36,0,7);x.fill();x.stroke();x.lineWidth=3;x.stroke(new Path2D('M60 34Q94 50 128 34M94 8Q76 44 94 80M94 8Q114 44 94 80'));
 x.fillRect(54,164,80,28);x.fillStyle='#1c7a3e';x.fillRect(54,168,80,7);x.fillRect(54,181,80,7);x.strokeRect(54,164,80,28);return c;
}
const mixHex=(p,q,k)=>{const a=hexRgb(p),b=hexRgb(q);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('');};
function drawBall(x,u,v,r,gold){
 const TAU=Math.PI*2,g=x.createRadialGradient(u-r*.35,v-r*.4,r*.1,u,v,r);g.addColorStop(0,gold?'#fff6c4':'#ffffff');g.addColorStop(.6,gold?'#f2b632':'#eef2f6');g.addColorStop(1,gold?'#a56a0c':'#aeb9c6');
 x.fillStyle=g;x.beginPath();x.arc(u,v,r,0,TAU);x.fill();
 const patch=(cu,cv,s)=>{x.beginPath();for(let i=0;i<5;i++)x.lineTo(cu+Math.sin(i*TAU/5)*s,cv-Math.cos(i*TAU/5)*s);x.fill();};x.save();x.clip();x.fillStyle=gold?'#b77d10':'#10182b';patch(u,v,r*.36);for(let i=0;i<5;i++)patch(u+Math.sin(i*TAU/5)*r*.95,v-Math.cos(i*TAU/5)*r*.95,r*.32);x.restore();
 x.strokeStyle=gold?'#6d440a':'#0b1020';x.lineWidth=Math.max(1.5,r*.12);x.beginPath();x.arc(u,v,r,0,TAU);x.stroke();
}
function stickerScene(x,kind,a,b,rnd,W,H){
 const TAU=Math.PI*2,box=(c,...r)=>{x.fillStyle=c;x.fillRect(...r);},dot=(u,v,r)=>{x.beginPath();x.arc(u,v,r,0,TAU);x.fill();};
 const wash=(stops,low=H)=>{const g=x.createLinearGradient(0,0,0,low);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));x.fillStyle=g;x.fillRect(0,0,W,H);};
 const rays=(p,q,cy=H*.6,n=24)=>{box(p,0,0,W,H);x.fillStyle=q;for(let i=0;i<n;i+=2){x.beginPath();x.moveTo(W/2,cy);for(const k of [i,i+1])x.lineTo(W/2+Math.cos(k/n*TAU)*W*2,cy+Math.sin(k/n*TAU)*W*2);x.fill();}};
 const glow=(u,v,r,c)=>{const g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2);};
 const grass=(top,p='#2f9a5b',q='#237a47')=>{for(let i=0;i<7;i++){x.fillStyle=i%2?p:q;x.beginPath();x.moveTo(W/2+(i-3.5)*W*.17,top);x.lineTo(W/2+(i-2.5)*W*.17,top);x.lineTo(W/2+(i-2.5)*W*.5,H);x.lineTo(W/2+(i-3.5)*W*.5,H);x.fill();}};
 if(kind==='rays'){const base=isLight(a)?isLight(b)?'#e0a92e':b:a;rays(mixHex(base,'#ffffff',.45),mixHex(base,'#ffffff',.2));}
 else if(kind==='sun'){rays('#ff9f3d','#ffc163',H*.38);x.fillStyle='#fff0b8';dot(W/2,H*.38,W*.34);grass(H*.8);}
 else if(kind==='gold'){rays('#8a5a10','#c98f22',H*.5,32);glow(W/2,H*.4,W*.7,'#ffe9a8dd');x.fillStyle='#fff8d8';for(let i=0;i<34;i++){const u=rnd()*W,v=rnd()*H,s=1.5+rnd()*4;x.beginPath();x.moveTo(u,v-s*2);x.lineTo(u+s*.5,v);x.lineTo(u,v+s*2);x.lineTo(u-s*.5,v);x.fill();}}
 else if(kind==='royal'){rays('#1b1040','#3a2386',H*.45,28);glow(W/2,H*.35,W*.75,'#c9a2ffbb');for(let i=0;i<60;i++){x.fillStyle=i%4?'#ffffff':'#ffd766';x.globalAlpha=.3+rnd()*.7;dot(rnd()*W,rnd()*H,.8+rnd()*1.8);}x.globalAlpha=1;}
 else if(kind==='day'){
  // The village pitch: trees, a fence and a goal without a net
  wash(['#66bdf0','#d6f1ff'],H*.7);x.fillStyle='#fff6c9';dot(W*.84,H*.13,20);x.fillStyle='#ffffffdd';for(const [u,v,s] of [[.2,.14,1],[.52,.22,.7]])for(const d of [-16,0,15])dot(W*u+d*s,H*v,(d?11:16)*s);
  for(let i=0;i<13;i++){x.fillStyle=i%2?'#2c7a45':'#236538';dot(i*W/12,H*.66,17+rnd()*13);}for(let i=0;i<13;i++)box('#a06d42',i*W/12,H*.65,4,H*.1);box('#8a5a34',0,H*.68,W,4);box('#3f9d52',0,H*.74,W,H*.3);
  x.fillStyle='#8a6b3f88';for(let i=0;i<16;i++){x.beginPath();x.ellipse(rnd()*W,H*(.8+rnd()*.2),9+rnd()*16,2.5,0,0,TAU);x.fill();}x.strokeStyle='#f4f4ee';x.lineWidth=5;x.beginPath();x.moveTo(W*.04,H*.78);x.lineTo(W*.04,H*.47);x.lineTo(W*.38,H*.47);x.lineTo(W*.38,H*.78);x.stroke();
 }
 else if(kind==='flag'){box('#f4f1ea',0,0,W,H*.5);box('#d7263d',0,H*.5,W,H*.5);for(let i=0;i<8;i++){const g=x.createLinearGradient(i*W/8,0,(i+1)*W/8,0);g.addColorStop(0,'#00000000');g.addColorStop(.5,i%2?'#00000026':'#ffffff38');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(i*W/8,0,W/8,H);}}
 else if(kind==='barber'){box('#f3f0e8',0,0,W,H);for(let i=-3;i<9;i++){x.fillStyle=i%2?'#d7263d':'#2456b8';x.beginPath();x.moveTo(i*46,0);x.lineTo(i*46+20,0);x.lineTo(i*46-70,H);x.lineTo(i*46-90,H);x.fill();}x.fillStyle='#fffffFb0'.toLowerCase();dot(W/2,H*.5,W*.44);}
 else if(kind==='tunnel'){wash(['#0b0f1c','#2a3350']);for(let i=6;i>0;i--){const k=i/6,r=[W/2-W*.62*k,H*.42-H*.5*k,W*1.24*k,H*1.2*k];box(mixHex(mixHex(a,'#10162a',.55),'#fff3d0',(6-i)*.12),...r);x.strokeStyle='#0006';x.lineWidth=3;x.strokeRect(...r);}glow(W/2,H*.4,W*.5,'#fffbe0ee');}
 else if(kind==='stairs'){wash(['#101a3a','#e98a5b','#ffd9a0'],H*.8);for(let i=0;i<7;i++)box(mixHex('#22304f','#ffd15c',i/7),i*W/7,H*(.93-i*.085),W/7+1,H);for(let i=0;i<24;i++)box('#ffffff88',rnd()*W,rnd()*H*.35,2,2);}
 else if(kind==='plane'){
  wash(['#2f8fdc','#bfe6ff','#ffe2b8']);x.fillStyle='#ffffffd0';for(let i=0;i<9;i++){x.beginPath();x.ellipse(rnd()*W,H*(.5+rnd()*.5),30+rnd()*34,11+rnd()*10,0,0,TAU);x.fill();}
  x.strokeStyle='#ffffffb0';x.lineWidth=4;x.setLineDash([9,7]);x.beginPath();x.moveTo(0,H*.34);x.quadraticCurveTo(W*.24,H*.27,W*.46,H*.18);x.stroke();x.setLineDash([]);
  x.save();x.translate(W*.7,H*.13);x.rotate(-.2);x.scale(.95,.95);x.fillStyle='#ffffff';x.strokeStyle='#20304c';x.lineWidth=2.5;for(const s of ['M-46 0Q-40-9 34-9 52-7 56 0 52 7 34 7H-36Z','M4 2-18 32H-6L26 3Z','M-34-6-50-26H-38L-20-7Z']){const q=new Path2D(s);x.fill(q);x.stroke(q);}box('#d7263d',-36,1,86,3);x.restore();
 }
 else if(kind==='web'){rays('#30343f','#454b5a',H*.4,18);x.strokeStyle='#dfe5ee77';x.lineWidth=1.6;const at=(i,r)=>[W/2+Math.cos(i/12*TAU)*r,H*.4+Math.sin(i/12*TAU)*r];for(let i=0;i<12;i++){x.beginPath();x.moveTo(W/2,H*.4);x.lineTo(...at(i,W));x.stroke();}for(let r=26;r<250;r+=26){x.beginPath();for(let i=0;i<=12;i++)x.lineTo(...at(i,r*(i%2?.93:1)));x.stroke();}}
 else{
  // Evening stadium in several moods
  const rain=kind==='rain',moon=kind==='moon';wash(rain?['#4b5a6b','#7d8b98','#56646f']:moon?['#120d33','#4b2a72','#c9607f']:kind==='podium'?['#170f33','#3a2a70']:[mixHex(a,'#060a18',.8),mixHex(a,'#0b1024',.6),mixHex(a,'#1b2547',.4)],H*.8);
  if(moon){x.fillStyle='#fff2c9';dot(W*.86,H*.13,23);x.fillStyle='#1d1343';dot(W*.905,H*.115,20);x.fillStyle='#160d2e';dot(W*.3,H*.6,34);x.fillRect(W*.1,H*.6,W*.42,H*.12);for(const u of [.08,.52]){x.fillRect(W*u,H*.36,7,H*.36);x.beginPath();x.moveTo(W*u-3,H*.36);x.lineTo(W*u+3.5,H*.29);x.lineTo(W*u+10,H*.36);x.fill();}}
  else{
   for(let v=H*.3,row=0;v<H*.7;v+=7,row++)for(let u=(row%2)*4;u<W+6;u+=8){const c=rnd();x.fillStyle=c<.34?a:c<.6?b:c<.8?'#c9a184':'#39435c';x.globalAlpha=.4+.5*(v-H*.3)/(H*.4);dot(u+rnd()*3,v,2.9);}x.globalAlpha=1;
   if(!rain)for(const u of [.1,.9])glow(W*u,H*.07,W*.42,'#fff6d6ee');
  }
  if(kind==='podium'){grass(H*.8,'#3b2f6b','#2f2558');for(const [u,h,c] of [[-.32,.1,'#c9d3df'],[.32,.07,'#d9894f'],[0,.13,'#f2b632']]){box(c,W*(.5+u)-W*.17,H*(1-h),W*.34,H*h);box('#00000033',W*(.5+u)-W*.17,H*(1-h),W*.34,5);}}
  else grass(H*.7,rain?'#3c7a55':'#2f9a5b',rain?'#336a49':'#237a47');
  if(kind==='net'){const [l,r,t,g]=[W*.05,W*.95,H*.29,H*.8];x.strokeStyle='#ffffff66';x.lineWidth=1.2;x.beginPath();for(let u=l;u<=r;u+=11){x.moveTo(u,t);x.lineTo(u,g);}for(let v=t;v<=g;v+=11){x.moveTo(l,v);x.lineTo(r,v);}x.stroke();x.strokeStyle='#ffffff';x.lineWidth=6;x.beginPath();x.moveTo(l,g);x.lineTo(l,t);x.lineTo(r,t);x.lineTo(r,g);x.stroke();}
  if(rain){x.strokeStyle='#dcecff88';x.lineWidth=1.5;x.beginPath();for(let i=0;i<90;i++){const u=rnd()*W*1.1,v=rnd()*H;x.moveTo(u,v);x.lineTo(u-5,v+16);}x.stroke();x.fillStyle='#b9d4e666';for(let i=0;i<6;i++){x.beginPath();x.ellipse(rnd()*W,H*(.78+rnd()*.2),16+rnd()*26,4,0,0,TAU);x.fill();}}
 }
 // Printed dots, like on an old sticker
 x.fillStyle='#00000016';for(let v=H*.7,row=0;v<H;v+=7,row++)for(let u=(row%2)*3.5;u<W;u+=7)dot(u,v,(v-H*.7)/(H*.3)*2.6);
}
// The figure on a sticker you own is the player who earned it; before that, an unknown one.
function stickerArt(t,by){
 const key=['naklejka',t.id,by?.n||'',by?.num||''].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 const W=240,H=270,[bg,a,b,pattern,num,pose,prop,text]=t.art||STICKER_ART[t.id],rnd=seeded('naklejka|'+t.id);cv.width=W;cv.height=H;
 const own=typeof HS_ART!=='undefined'&&Object.hasOwn(HS_ART,t.id)?HS_ART[t.id]:typeof DEF_ART!=='undefined'&&DEF_ART.stickers[t.id]||null;
 if(own){x.save();own.back(x,W,H,rnd);x.restore();}else stickerScene(x,bg,a,b,rnd,W,H);
 const gk=pattern==='sleeves'&&num===1||['jaszyn63','zoff82'].includes(t.id),s=.79,foot=H-(bg==='podium'?34:13);
 const make=(name,o={})=>{const who=person(name,{you:false,pos:gk?'GK':'ATT',club:'',cut:null,kit:{colors:o.colors||[a,b],pattern:o.colors?'plain':pattern}});return {...who,gk,number:o.num??by?.num??num,surname:o.num==null&&by?who.surname:'',look:{...who.look,captain:prop==='band'||who.look.captain}};};
 const put=(who,u,o,k=1)=>{x.save();x.fillStyle='#0004';x.beginPath();x.ellipse(u,foot+1,38*k*s,7*k,0,0,7);x.fill();x.translate(u,foot-140*s*k);x.scale(s*k,s*k);drawFigure(x,who,o);x.restore();};
 const emoji=(e,u,v,size,tilt=0)=>{x.save();x.translate(u,v);x.rotate(tilt);x.textAlign='center';x.textBaseline='middle';x.font=size+'px system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif';x.fillStyle='#fff';x.fillText(e,0,0);x.restore();};
 const clown=who=>({...who,look:{...who.look,...CUTS.clown[1],hair:'clown'}}),me=make(by?.n||'Gracz '+t.id);
 if(prop==='flare')for(const u of [.13,.87]){const g=x.createRadialGradient(W*u,H*.5,0,W*u,H*.5,60);g.addColorStop(0,'#ff6a3dcc');g.addColorStop(1,'#ff6a3d00');x.fillStyle=g;x.fillRect(W*u-60,H*.5-60,120,120);x.fillStyle='#ffe9b0';x.beginPath();x.arc(W*u,H*.5,7,0,7);x.fill();x.fillStyle='#8c1f2c';x.fillRect(W*u-3,H*.52,6,24);}
 if(prop==='foe')put(make('Rywal '+t.id,{colors:isLight(a)?['#1d2f86','#ffffff']:['#ffffff','#15161c'],num:7}),W*.76,{turn:1,sad:1},.88);
 if(prop==='loser')put(clown(make('Przegrany '+t.id,{num:7,colors:['#d7263d','#ffffff']})),W*.22,{turn:1,sad:1},.8);
 if(/^mate/.test(prop)){put(make('Kumpel '+t.id,{num:7}),W*(prop==='mate2'?.2:.26),{turn:1,cheer:.9},.88);if(prop==='mate2')put(make('Druh '+t.id,{num:4}),W*.8,{turn:1,cheer:.8},.88);}
 const cup=pose==='lift'?heldCup(prop==='gold'||prop==='world'?prop:'cup'):null,u=prop==='foe'?W*.33:prop==='loser'?W*.62:prop==='mate1'?W*.66:W/2;
 if(pose==='dive'){x.save();x.translate(W*.4,H*.68);x.rotate(1.02);x.scale(.74,.74);drawFigure(x,me,{turn:1,cheer:1});x.restore();drawBall(x,W*.87,H*.43,17);}
 else if(pose==='run')put(me,u,{turn:.8,walk:1,step:.22});
 else if(pose==='back')put(me,u,{turn:0,cheer:.75});
 else if(pose==='sad')put(me,u,{turn:1,sad:1,nod:.75});
 else if(pose==='clown')put(clown(me),u,{turn:1,sad:1});
 else if(pose==='lift')put(me,u,{turn:1,lift:1,cup},.87);
 else put(me,u,{turn:1,cheer:pose==='cheer'?.95:0});
 const pile=/^(balls|golds)(\d)/.exec(prop);
 if(pile)for(let i=0;i<+pile[2];i++)drawBall(x,W*(.5+(i-(pile[2]-1)/2)*.185),H-20,pile[1]==='golds'?20:17,pile[1]==='golds');
 else if(prop==='ball'&&pose!=='dive')drawBall(x,W*(pose==='run'?.2:.79),H-25,17);
 if(prop==='fox')emoji('🦊',W*.84,H-38,48,.1);if(prop==='heart')emoji('❤️',W*.83,H*.8,40,.15);if(prop==='ring')emoji('🛟',W*.82,H*.8,50,.1);if(prop==='lock')emoji('🔒',W*.83,H*.83,40);if(prop==='coin')drawBall(x,W*.82,H*.86,17);if(prop==='loser')emoji('✂️',W*.2,H*.18,46,-.3);
 if(prop==='notes')['♪','♫','♪','♫'].forEach((n,i)=>emoji(n,W*[.14,.86,.2,.8][i],H*[.2,.16,.46,.44][i],36,i%2?.2:-.2));
 if(prop==='cups2')for(const d of [-1,1])x.drawImage(heldCup('cup'),W/2+d*W*.34-29,H-76,58,62);
 if(own?.front){x.save();own.front(x,W,H,rnd);x.restore();}
 // The lettering sits in the corner, in front of everything, like a stamp
 if(text){const size=text.length>5?34:text.length>3?42:52,left=!/^mate|^foe/.test(prop);x.save();x.translate(left?10:W/2,34);x.transform(1,-.09,-.14,1,0,0);x.textAlign=left?'left':'center';x.textBaseline='middle';x.lineJoin='round';x.font=`900 ${size}px "Arial Black",system-ui,sans-serif`;x.lineWidth=11;x.strokeStyle='#0a1022';x.strokeText(text,0,6,W*.8);x.fillStyle='#ffe14d';x.fillText(text,0,6,W*.8);x.restore();}
 const url=cv.toDataURL('image/jpeg',.9);PHOTOS.set(key,url);return url;
}
const RARITY=['','stkBronze','stkBronze','stkSilver','stkGold','stkGold','stkHolo'],SHORT_POS={GK:'BR',DEF:'OBR',MID:'POM',ATT:'NAP'};
function stickerHtml(t,all,tag='button'){
 const by=all[t.id],mine=by&&typeof by==='object'?by:null;
 return `<${tag} class="stk ${RARITY[t.lv]} ${by?'got':'lack'}"${tag==='button'?` data-a=sticker data-k=${t.id}`:''}><span class=stkPic><img src="${stickerArt(t,mine)}" alt=""><em>${t.no}</em>${t.pos?`<small>${t.pos.map(p=>SHORT_POS[p]).join(' / ')}</small>`:''}</span><b>${esc(t.t)}</b></${tag}>`;
}
function dailyCard(){
 const t=dailyTask(),all=tGet(),done=!!all['daily:'+dayKey()],streak=dailyStreak(all);
 return `<section class="dayTask ${done?'done':''}"><img src="${stickerArt(t,null)}" alt=""><div><small>Zadanie dnia${streak?` · seria: ${days(streak)}`:''}</small><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p><p class=dayNote>${done?'✓ Zaliczone. Jutro czeka nowe.':streak?'Zalicz dziś, żeby nie przerwać serii.':'Zalicz dziś w dowolnej karierze.'}</p></div></section>`;
}
// The way into the album: on the start screen and in the career.
function albumRow(){
 const n=albumCount(),near=UI.screen==='game'?nearTasks(1)[0]:null;
 return `<button class=albumRow data-a=tasksopen><span class=albumIcon aria-hidden=true>📒</span><span><b>Album zadań</b><small>${near?`Najbliżej: ${esc(near.t.t)}, ${near.now} z ${near.t.goal}`:'Naklejki za wielkie chwile'}</small>${meter(n,TASKS.length)}</span><strong>${n}/${TASKS.length}</strong></button>`;
}
function tasksScr(){
 const all=tGet(),n=albumCount(all),near=nearTasks(),event=typeof nyePage==='function',live=event&&nyeOpen(),wants=UI.page==='event'||!UI.page&&live,page=event&&wants?{id:'event',name:'Eventowe',tasks:[]}:PAGES.find(p=>p.id===UI.page)||PAGES[0],have=page.tasks.filter(t=>all[t.id]).length,full=page.id!=='event'&&have===page.tasks.length,eventTab=event?`<button role=tab aria-selected=${page.id==='event'} aria-label="Eventowe" data-a=albumpage data-k=event class=eventTab><i>🎆</i><small>${live?nyeCount(all).join('/'):'Event'}</small></button>`:'';
 return `<div class=albumTop><button class="btn s sm" data-a=taskback>‹ Wróć</button><h2>Album zadań</h2><strong>${n}/${TASKS.length}</strong></div>${meter(n,TASKS.length)}
 ${dailyCard()}
 ${albumLinkRow()}
 ${near.length?`<section class=near><h3>Najbliżej Ciebie</h3>${near.map(({t,now})=>`<button data-a=sticker data-k=${t.id}><img src="${stickerArt(t,null)}" alt=""><span><b>${esc(t.t)}</b>${meter(now,t.goal)}</span><strong>${now}/${t.goal}</strong></button>`).join('')}</section>`:''}
 <div class=albumTabs role=tablist aria-label="Strony albumu">${eventTab}${PAGES.map(p=>{const k=p.tasks.filter(t=>all[t.id]).length;return `<button role=tab aria-selected=${p===page} aria-label="${p.name}: ${k} z ${p.tasks.length}" data-a=albumpage data-k=${p.id} class="${k===p.tasks.length?'full':''}"><i>${p.icon}</i><small>${k}/${p.tasks.length}</small></button>`;}).join('')}</div>
 ${page.id==='event'?nyePage(all):`<section class="albumPage ${full?'full':''}"><header><h3>${page.name}</h3><span>${full?'Komplet!':`${have} z ${page.tasks.length}`}</span></header>${page.id==='ekipa'?'<p>Te naklejki zdobędziesz tylko w pokoju ze znajomymi.</p>':''}<div class=stkGrid>${page.tasks.map(t=>stickerHtml(t,all)).join('')}</div></section>`}`;
}
// One sticker up close, in its own layer above the game.
function openSticker(id){
 const t=TASK[id],all=tGet(),by=all[id],mine=by&&typeof by==='object'?by:null;if(!t||document.querySelector('.stickerView'))return;
 let bar='';if(!by&&t.p&&G?.p){const now=Math.min(t.p(careerCtx(G)),t.goal);bar=`<div class=stkBar>${meter(now,t.goal)}<b>${now} z ${t.goal}</b></div>`;}
 bodyWindow('stickerView',`<div class="bx stkBox" role=dialog aria-modal=true aria-label="${esc(t.t)}">${stickerHtml(t,all,'div')}<span class="tlv l${t.lv}">${LVL[t.lv]}</span><p class=stkTask>${esc(t.d)}</p>${bar}${by?`<p class=stkBy>✓ ${mine?`${esc(mine.n)}, ${mine.age} l. · ${esc(mine.club)} · ${sy(mine.y)}`:'Zdobyta'}</p>`:''}${t.h?`<div class=stkStory><b>${esc(t.h.w)}</b><p>${esc(t.h.s)}</p></div>`:`<p class=mut>${esc(t.l)}</p>`}<button class=btn data-set=close>Zamknij</button></div>`);
}
// The foil tears open and the stickers land on the table.
function packWindow(c){
 const id=c._id??=Math.random().toString(36).slice(2),all=tGet(),list=c.pack.map(k=>TASK[k]),n=list.length,one=n===1?list[0]:null;
 return `<div class=ov data-keep="${id}"><div class="bx packBox">${n?`<h2>${one?'Nowa naklejka!':`Nowe naklejki: ${n}`}</h2><div class="packStage ${one?'one':''}">${list.slice(0,6).map((t,i)=>`<div class=packCard style="--i:${i}">${stickerHtml(t,all,'div')}</div>`).join('')}<div class=foil aria-hidden=true><i></i><u><b>ALBUM</b><small>zadań</small></u></div></div>${n>6?`<p>i jeszcze ${n-6} w albumie</p>`:''}${one?`<p>${esc(one.l)}</p>`:''}`:'<h2>Zadanie dnia zaliczone!</h2>'}
 ${c.day?`<p class=packDay>⭐ ${n?'Zadanie dnia: ':''}<b>${esc(c.day)}</b>${c.streak>1?` · seria: ${days(c.streak)}`:''}</p>`:''}${c.full.map(p=>`<p class=packDay>Komplet na stronie „${esc(p)}”!</p>`).join('')}
 <button class=btn data-a=cel>${n?'Wklej do albumu':'Super!'}</button></div></div>`;
}

// ===== JEDEN ALBUM W KILKU PRZEGLĄDARKACH =====
// A page cannot read what another browser on the same device has saved. Browsers are
// joined once with a private code and from then on share one album kept online.
const ALBUM_ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const ALBUM={busy:false,again:false,failed:false};
function cleanAlbumCode(text){
 const s=String(text||''),link=s.match(/[?&]album=([^&#\s]+)/i),code=(link?link[1]:s).toUpperCase().replace(/[\s-]/g,'');
 return code.length===10&&[...code].every(c=>ALBUM_ABC.includes(c))?code:'';
}
const albumCode=()=>playerAccount?.active?'':cleanAlbumCode(readPref('-album',''));
const showAlbumCode=c=>c.slice(0,5)+'-'+c.slice(5);
const albumUrl=c=>'https://karierapilkarza.pl/?album='+showAlbumCode(c);
const newAlbumCode=()=>Array.from(crypto.getRandomValues(new Uint32Array(10)),n=>ALBUM_ABC[n%ALBUM_ABC.length]).join('');
// The database is readable by every player, so it only ever sees a digest of the code.
async function albumDoc(code){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('album:'+TASK_VERSION+':'+code));
 return MP.db.doc('albums/'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join(''));
}
// Online data can be written by anyone, so only known stickers with sane fields get in.
function cleanStickers(raw){
 const out={},whole=(v,top)=>Number.isInteger(v)&&v>=0&&v<=top;
 for(const [k,v] of Object.entries(raw&&typeof raw==='object'?raw:{})){
  if(!v)continue;
  if(/^daily:\d{4}-\d\d?-\d\d?$/.test(k)){out[k]=1;continue;}
  if(/^nye:(nye|piccolo|dance|sparkler|sleigh|sunrise|ice|king|x[1-8])$/.test(k)){out[k]=1;continue;}
  if(!Object.hasOwn(TASK,k))continue;
  out[k]=whole(v.y,9999)&&whole(v.age,99)?{n:String(v.n||'Gracz').slice(0,40),num:whole(v.num,99)?v.num:10,y:v.y,club:String(v.club||'').slice(0,100),age:v.age}:1;
 }
 return out;
}
async function readAlbum(code){
 const snap=await (await albumDoc(code)).get();return snap.exists?cleanStickers(snap.data()?.t):null;
}
// Stickers are only ever added. Whatever a simultaneous save drops is sent again next time.
async function syncAlbum(){
 const code=albumCode();if(!code||!MP.ok)return false;
 if(ALBUM.busy){ALBUM.again=true;return false;}
 ALBUM.busy=true;let changed=false;
 try{
  const cloud=await readAlbum(code)||{};if(code!==albumCode())return false;
  const own=tGet(),all={...own,...cloud},mine=cleanStickers(own);
  changed=Object.keys(cloud).some(k=>!own[k]);
  if(JSON.stringify(all)!==JSON.stringify(own))tStore(all);
  if(Object.keys(mine).some(k=>!cloud[k]))await (await albumDoc(code)).set({t:{...mine,...cloud}});
  ALBUM.failed=false;return true;
 }catch(e){ALBUM.failed=true;return false;}
 finally{
  ALBUM.busy=false;if(changed&&(UI.screen==='tasks'||UI.screen==='home'))render();
  if(ALBUM.again){ALBUM.again=false;syncAlbum();}
 }
}
window.addEventListener('online',()=>syncAlbum());
window.addEventListener('focus',()=>syncAlbum());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAlbum();});
const stickers=n=>n+' '+(n===1?'naklejka':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'naklejki':'naklejek');
function albumLinkRow(){
 if(playerAccount?.active)return '<p class=mut>Album i osiągnięcia zapisują się na Twoim koncie.</p>';
 const on=!!albumCode();
 return `<button class="albumLink ${on?'on':''}" data-a=albumlink><i aria-hidden=true>${on?'✓':'🔗'}</i><span><b>${on?'Wspólny album':'Grasz też w innej przeglądarce?'}</b><small>${on?'Te same naklejki w każdej połączonej przeglądarce.':'Połącz je raz i miej jeden album na całym urządzeniu.'}</small></span><strong>${on?'Pokaż kod':'Połącz'}</strong></button>`;
}
function albumLinkHtml(note=''){
 const code=albumCode(),msg=`<p class=albumNote role=status>${esc(note)}</p>`;
 return `<div class="bx albumBox" role=dialog aria-modal=true aria-label="Wspólny album">${code?`<h2>Otwórz ten link w drugiej przeglądarce</h2>
 <button class=btn data-set=copy>Skopiuj link</button>${msg}
 <p>Masz grę na ekranie głównym telefonu? Wejdź tam w Album zadań i wpisz kod:</p><b class=albumCode>${showAlbumCode(code)}</b>
 <p class=mut>Nie wysyłaj go znajomym, bo Wasze albumy połączą się w jeden.</p>
 <button class="btn s" data-set=close>Gotowe</button><button class="btn s" data-set=leave>Odłącz tę przeglądarkę</button>`:`<h2>Jeden album na całym urządzeniu</h2>
 <p>Każda przeglądarka trzyma naklejki osobno. Połącz je raz, a potem album będzie wspólny. Kariery zostają tam, gdzie je zaczniesz.</p>
 <button class=btn data-set=make>Połącz inną przeglądarkę</button>
 <label for=albumCodeIn>Masz już kod z innej przeglądarki?</label><div class=albumJoin><input id=albumCodeIn autocomplete=off autocapitalize=characters spellcheck=false placeholder="ABCDE-23456"><button class="btn s" data-set=join>Dalej</button></div>${msg}
 <button class="btn s" data-set=close>Zamknij</button>`}</div>`;
}
const joinAlbumHtml=(here,there,both)=>`<div class="bx albumBox" role=dialog aria-modal=true aria-label="Połączyć albumy?"><h2>Połączyć albumy?</h2>
 <div class=albumSum><div><b>${here}</b><small>tutaj</small></div><i>+</i><div><b>${there}</b><small>w drugim albumie</small></div><i>=</i><div class=sum><b>${both}</b><small>razem</small></div></div>
 <p>Powtórki liczą się raz. Połączonych naklejek nie da się potem rozdzielić.</p><button class=btn data-set=yes>Połącz</button><p class=albumNote role=status></p><button class="btn s" data-set=close>Nie teraz</button></div>`;
const NO_NET='Brak połączenia z internetem. Spróbuj za chwilę.';
function openAlbumLink(start=''){
 if(playerAccount?.active)return;
 document.querySelector('.albumWindow .btn[data-set=close]')?.click();
 const el=bodyWindow('albumWindow',albumLinkHtml());let joining='',busy=false;
 const show=html=>{el.innerHTML=html;el.querySelector('[data-set]')?.focus({preventScroll:true});},say=t=>{const p=el.querySelector('.albumNote');if(p)p.textContent=t;};
 // Saving the code first lets syncAlbum do the rest; a failure puts the old one back.
 const link=async code=>{
  const old=albumCode();writePref('-album',code);
  while(ALBUM.busy)await new Promise(r=>setTimeout(r,60));
  const ok=await syncAlbum();if(!ok)writePref('-album',old);render();return ok;
 };
 const ask=async text=>{
  const code=cleanAlbumCode(text);if(!code){say('Kod ma 10 znaków, np. ABCDE-23456.');return;}
  if(code===albumCode()){show(albumLinkHtml('Ta przeglądarka jest już połączona.'));return;}
  if(!MP.ok){say(NO_NET);return;}
  say('Szukam albumu…');
  try{
   const there=await readAlbum(code);if(!there){say('Nie ma albumu z takim kodem. Sprawdź, czy dobrze go wpisujesz.');return;}
   joining=code;const own=tGet();show(joinAlbumHtml(albumCount(own),albumCount(there),albumCount({...own,...there})));
  }catch(e){say(NO_NET);}
 };
 const press=async id=>{
  if(id==='make'){
   if(!MP.ok){say(NO_NET);return;}
   say('Tworzę wspólny album…');if(await link(newAlbumCode()))show(albumLinkHtml());else say(NO_NET);
  }else if(id==='join')await ask(el.querySelector('#albumCodeIn').value);
  else if(id==='yes'){
   say('Łączę…');if(await link(joining))show(albumLinkHtml('Połączone! Masz teraz '+stickers(albumCount())+'.'));else say(NO_NET);
  }else if(id==='copy'){
   const url=albumUrl(albumCode());try{await navigator.clipboard.writeText(url);say('Link skopiowany. Wklej go w drugiej przeglądarce.');}catch(e){prompt('Skopiuj link:',url);}
  }else if(id==='leave'){writePref('-album','');render();show(albumLinkHtml('Odłączono. Zdobyte naklejki zostają.'));}
 };
 el.addEventListener('click',async e=>{
  const id=e.target.closest('[data-set]')?.dataset.set;if(!id||id==='close'||busy)return;
  busy=true;try{await press(id);}finally{busy=false;}
 });
 el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='albumCodeIn')el.querySelector('[data-set=join]').click();});
 if(start){const field=el.querySelector('#albumCodeIn');if(field)field.value=showAlbumCode(start);ask(start);}
 return el;
}
// A link from the other browser: the code leaves the address bar at once.
function albumFromLink(){
 try{
  const url=new URL(location.href),raw=url.searchParams.get('album');if(!raw)return;
  url.searchParams.delete('album');history.replaceState(null,'',url);UI.albumJoin=cleanAlbumCode(raw);
 }catch(e){}
}

// ===== WEJŚCIE Z LINKU I STATYSTYKI =====
try{const q=new URLSearchParams(location.search).get('pokoj');if(q)UI.join=q.trim().slice(0,24);}catch(e){}
// Do panelu wysyłamy skrót otwartej kariery bez kodu pokoju i identyfikatora konta.
let recordActivity=()=>{};
function startActivity(){
 if(!['karierapilkarza.pl','www.karierapilkarza.pl','karierapilkarza.pages.dev'].includes(location.hostname))return;
 let uid;
 try{uid=localStorage.getItem('kp-uid')||crypto.randomUUID();}catch{return;}
 let last=0,opened=false,inCareer=false;
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'});
 recordActivity=async()=>{
  if(document.hidden||navigator.onLine===false)return;
  const playing=UI.screen==='game'&&G?.phase!=='retired';
  const now=Date.now();
  if(now-last<45000&&playing===inCareer)return;
  last=now;inCareer=playing;
  const open=!opened;opened=true;
  try{
   const career=playing?JSON.stringify({
    name:G.p.name,club:clubOf().name,league:LGBY[clubOf().lg].n,year:G.year,
    age:G.p.age,pos:G.p.pos,ovr:G.p.ovr,multi:!!G.wcode,phase:G.phase
   }):'';
   const bytes=new TextEncoder().encode('visits:'+date.format(now)+':'+uid);
   const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
   await fetch('https://panel.karierapilkarza.pl/visit',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
    body:id+':'+Number(open)+':'+Number(playing)+(career?'\n'+career:'')
   });
  }catch{/* Statystyki nie blokują gry offline. */}
 };
 recordActivity();
 setInterval(recordActivity,60000);
 document.addEventListener('visibilitychange',recordActivity);
 window.addEventListener('online',recordActivity);
}

// ===== LEGENDA: top 3 karier wszech czasów =====
function allTimeCareers(){
 const hidden=new Set(G?.wcode&&G.phase!=='retired'?roomHistory().map(x=>x.careerId||careerRecord(x,x.uid).key):[]);
 return [...archive.records.values()].filter(x=>!hidden.has(x.key)).map(x=>({...x,sc:careerScore(x)}))
   .sort((a,b)=>b.sc-a.sc||(a.key<b.key?-1:a.key>b.key?1:0));
}
function rankingStatus(){
 if(archive.error)return '<p class=mut>Nie udało się odświeżyć rankingu. Ponowię próbę.</p>';
 if(!MP.ok)return '<p class=mut>Ranking jest dostępny online.</p>';
 if(!archive.ready)return '<p class=mut>Łączenie z rankingiem online…</p>';
 return archive.sending?'<p class=mut>Zapisywanie wyników…</p>':'';
}
function moreCareers(total,limit){
 return total>(UI.rankLimit||limit)?`<button class="btn s" data-a=moreCareers data-limit=${limit}>Pokaż więcej (${total})</button>`:'';
}
function legendRank(){
 if(!G.career)return 99;
 const key=careerRecord(G.career,MP.uid).key;
 const index=allTimeCareers().findIndex(x=>x.key===key);
 return index<0?99:index+1;
}


// ===== MECZ RAZEM: czekamy na kumpla i startujemy jednocześnie =====
function mkey(m){if(m.comp==='E')return [G.wcode,G.S.year,'E',m.label,m.hn,m.an].join('|');if(m.comp==='N')return [G.wcode,G.S.year,'N',m.label,m.opp].join('|');return G.wcode+'|'+G.S.year+'|'+m.comp+'|'+m.slot+'|'+[m.me||clubOf().name,m.opp].sort().join('~');}
function syncFriends(m){if(!G||!G.wcode||!MP.room||!m)return[];
 if(m.comp==='N'){
   return (G.S.squadPL||[]).filter(p=>!p.self&&(G.ghosts||[]).some(x=>
     isAct(x)&&x.y===G.S.year&&(!x.phase||['hub','playing'].includes(x.phase))&&
     (p.uid?p.uid===x.uid:p.name===x.name.replace(/ 👤$/,'')))).map(p=>p.name);
 }
 const me=clubOf().name,opp=[m.opp,m.an,m.hn].filter(c=>c&&c!==me),gh=(G.ghosts||[]).filter(x=>isAct(x)&&(x.y??x.my)===G.S.year&&(!x.phase||['hub','playing'].includes(x.phase))).map(x=>Object.assign({},x,{club:ghClub(x,G.S.year)}));
 const shared=m.comp==='E'||/— Finał$/.test(m.label||'')||gh.some(x=>opp.includes(x.club))||!!(UI.fb&&UI.fb[mkey(m)]);if(!shared)return[];
 const fbn=UI.fb&&UI.fb[mkey(m)];const out=gh.filter(x=>x.club===me||opp.includes(x.club)).map(x=>G.S.roomNames?.[x.uid]||x.name.replace(/ 👤$/,''));if(fbn&&!out.includes(fbn))out.push(fbn);return out;}
const SYNC={};
function syncListen(){if(MP.room?.on&&MP.liveL!==MP.room){MP.liveL=MP.room;MP.room.on('live',d=>{if(!G?.wcode||G.phase!=='playing'||d?.uid===MP.uid||!d?.k?.startsWith(G.wcode+'|'+G.S.year+'|'))return;
 if(d.go&&d.at)(UI.starts??={})[d.k]=d.at;
 if(d.k!==SYNC.k){if(!d.go)(UI.fb??={})[d.k]=d.n;return;}
 if(SYNC.go)return;
 if(d.go){syncGo(d.at?Math.max(0,d.at-Date.now()):1200);return;}SYNC.peers.add(d.n); // Each client already sends a heartbeat. Avoid replying to every peer.
 if(SYNC.fr.every(n=>SYNC.peers.has(n))){MP.room.emit('live',{k:SYNC.k,uid:MP.uid,n:SYNC.name,go:1,at:Date.now()+1500});syncGo(1500);}else syncRender();});}}
function syncWait(m,t,fr){clearTimeout(SYNC.timer);syncListen();Object.assign(SYNC,{k:mkey(m),name:m.comp==='N'?G.S.myPL:G.S.myClubName||G.p.name,m,t,fr,t0:Date.now(),go:false,peers:new Set()});LIVE.on=true;LIVE.done=false;
 const at=UI.starts?.[SYNC.k];
 if(at)return syncGo(Math.max(0,at-Date.now()));
 const ping=()=>{try{MP.room.emit('live',{k:SYNC.k,uid:MP.uid,n:SYNC.name});}catch(e){}};ping();clearInterval(SYNC.iv);SYNC.iv=setInterval(()=>{if(SYNC.go)return clearInterval(SYNC.iv);ping();if(Date.now()-SYNC.t0>60000)syncGo(0);},2000);syncRender();}
function syncGo(delay){if(SYNC.go)return;SYNC.go=true;clearInterval(SYNC.iv);syncRender();const {m,t,k}=SYNC,season=G.S;
 SYNC.timer=setTimeout(()=>{
  if(SYNC.k!==k||G?.S!==season)return;
  SYNC.k=null;liveStart(m,t,k);
 },delay);}
function syncRender(){let el=document.getElementById('live');if(!el){el=document.createElement('div');el.id='live';document.body.appendChild(el);bindTaps(el,'l',liveTap,liveClose);}
 el.dataset.m='';
 el.innerHTML=`<div class="lv intro"><div class=lintro><div class=lbig style="font-size:34px">${SYNC.go?'RUSZAMY RAZEM!':'⏳ CZEKAMY NA KUMPLA'}</div><div class=lsub>${esc(SYNC.t)}</div><div class=lvs><b>${SYNC.fr.map(n=>(SYNC.peers&&SYNC.peers.has(n)?'✅ ':'⏳ ')+esc(n)).join('<br>')}</b></div>${SYNC.go?'<p class=lead>Mecz startuje u Was w tym samym momencie.</p>':`<p class=lead>Mecz obejrzycie razem, gdy kumpel też do niego dojdzie.</p><div class=wbn style="margin:14px auto;color:var(--go)">${cd(SYNC.t0+60000)}</div><div class=lbtn><button class="btn s" data-l=nowait>▶ Oglądaj bez czekania</button></div>`}</div></div>`;}

// ===== ZŁOTA PIŁKA RAZEM: czekamy na wszystkich, potem odsłanianie =====
const ballonWaits=()=>G.wcode?(MP.wl||[]).filter(x=>x.uid!==MP.uid&&!x.ret&&isAct(x)):[];
function ballonStart(sum){const now=Date.now();UI.bw=null;
 const act=ballonWaits();
 if(act.length){UI.bw={y:sum.y,t0:now,sum};sum.ballon.pending=true;return true;}
 ballonFinal(sum);return false;}
function ballonPending(){if(!UI.bw)return[];const now=Date.now();return (MP.wl||[]).filter(x=>x.uid!==MP.uid&&!x.ret&&isAct(x)&&x.by!==UI.bw.y&&!(x.y>UI.bw.y+1));}
function ballonFinal(sum){finishRaces(sum);const b=sum.ballon,base=b.base||b.top.map(c=>({name:c.name,club:c.club,score:0,you:c.you}));
 // Also those who ended their careers right after this season.
 const fr=G.wcode?[...(MP.wl||[]),...(MP.finished||[])].filter(x=>x.uid!==MP.uid&&x.by===sum.y&&x.bscore&&(!x.world||x.world===G.wcode)):[];
 const list=base.concat(fr.map(x=>({name:'👤 '+x.name,club:x.club,score:x.bscore,fr:true,pos:x.pos,n:cleanVote(x.bst)}))).sort((a,c)=>c.score-a.score);
 const rk=list.findIndex(c=>c.you)+1+(list.find(c=>c.you)?.skip||0),won=rk===1;
 b.rank=rk;b.won=won;b.need=[0,4,9].map(i=>list[i]?.score??0);b.top=list.slice(0,10).map(voteRow);
 b.pending=false;UI.bw=null;
 b.bronze=bronzeResult(sum.y);
 if(b.bronze||goldGala(b)){
   b.revealing=true;save();revealStart(sum.y,b.top.slice(0,5),b.bronze);
 }else publishBallon(sum);
}
// The whole room watches the Golden Ball ceremony when anybody from it made the top five.
const goldGala=b=>b.top.slice(0,5).some(c=>c.you||c.fr&&G.wcode);
function publishBallon(sum){
 const b=sum.ballon;
 if(!b.deferred)return;
 if(b.superTop){
  if(RV.on)return;
  awardDecade(G,sum,b.superTop[0]);
  delete b.superTop;delete b.superShown;delete b.xiShown;
 }else if(sum.decade){
  const top=electDecade(G,sum,decadePeers());
  if(top?.length){
   b.superTop=top;delete b.revealing;save();
   revealSuper(sum);
   return;
  }
 }
 delete b.deferred;delete b.revealing;
 G.rank=b.top;
 if(b.won){
   G.p.balls++;G.cab.push({y:sum.y,t:'ZŁOTA PIŁKA',i:'🌟'});
   (G.goldShots??=[]).push({y:sum.y,club:sum.club,text:SPEECHES[b.speech]?.[1]||''});
   sum.aw.push({t:'ZŁOTA PIŁKA',i:'🌟',big:true,gold:true});
   if(G.origin?.id==='talent'&&!G.origin.won){settleOrigin(G,G.S,sum);celebrateOrigin(sum.origin);}
 }else{
   if(b.rank<=BALLON_NOMINEES)sum.aw.push({t:`Złota Piłka — miejsce ${b.rank}.`,i:'🎖️',big:false});
   const winner=b.top[0];
   if(winner)sum.news.push(`Złota Piłka trafia do ${esc(winner.name)} (${esc(winner.club)})`);
 }
 if(sum.decade?.superBall?.self)celebrate('SUPER ZŁOTA PIŁKA','Najlepszy zawodnik dekady · +200 pkt kariery',trophyArt('SUPER ZŁOTA PIŁKA'),true,{huge:true});
 if(sum.aw.some(a=>a.t===DECADE_XI))celebrate(DECADE_XI,`Jesteś w składzie dekady · +${DECADE_XI_POINTS} pkt kariery`,trophyArt(DECADE_XI),true,{huge:true});
 reportWager(sum.y);UI.goldPending=b.won;checkTasks(sum);
 if(typeof packReel==='function'){if(!sum.dance)revealCard();packReel(sum);}
 save();mpPublish();
}
function resumeBallon(){
 const s=G.sum,b=s.ballon;
 if(b.pending){
   // Older saves recorded the provisional result before the multiplayer vote.
   if(!b.deferred){
     if(b.won){G.p.balls=Math.max(0,G.p.balls-1);G.cab=G.cab.filter(t=>!(t.y===s.y&&t.t==='ZŁOTA PIŁKA'));}
     s.aw=s.aw.filter(t=>!t.gold&&!/^Złota Piłka — miejsce/.test(t.t));
     s.news=(s.news||[]).filter(n=>!n.startsWith('Złota Piłka trafia do '));
     G.rank=null;b.deferred=true;save();
   }
   UI.bw={y:s.y,t0:Date.now(),sum:s,loading:true};
 }else if(b.xiShown!=null)revealXI(s);
 else if(b.superTop)revealSuper(s);
 else if(b.revealing&&b.bronzeSeen&&!goldGala(b))publishBallon(s);
 else if(b.revealing)revealStart(s.y,b.top.slice(0,5),b.bronzeSeen?null:b.bronze);
}
function celebrateGold(){if(!UI.goldPending)return;UI.goldPending=false;mpEmit('wygrywa ZŁOTĄ PIŁKĘ! 🌟');render();}
setInterval(()=>{try{if(!UI.bw||!G)return;const p=ballonPending();if((!UI.bw.loading&&!p.length)||Date.now()-UI.bw.t0>WMAX){ballonFinal(UI.bw.sum);render();}}catch(e){}},1000);
function ballonCard(){
 const wait=UI.bw;if(!wait)return '';
 const missing=ballonPending(),pending=new Set(missing.map(x=>x.uid));
 const ready=(MP.wl||[]).filter(x=>x.uid!==MP.uid&&!x.ret&&isAct(x)&&!pending.has(x.uid));
 const done=1+ready.length,total=done+missing.length;
 return `<section class="card galaWait"><header><div><small>PLEBISCYT · ${sy(wait.y)}</small><h2>Złota Piłka</h2></div>
 <div class=galaTime>${cd(wait.t0+WMAX)} s<small>limit czasu</small></div></header>
 ${wait.loading?'<p>Łączenie z pokojem…</p>':`<div class=galaCount><b>Gotowi ${done} / ${total}</b><span>${missing.length?'Pozostało '+missing.length:'Rozpoczynamy'}</span></div>
 <div class=galaTrack><i style="width:${100*done/total}%"></i></div>
 ${missing.length?`<h3>Kończą sezon</h3><div class=galaNames>${missing.map(x=>`<span>${esc(x.name)}</span>`).join('')}</div>`:''}
 <p class=galaReady>✓ Ty${ready.map(x=>' · '+esc(x.name)).join('')}</p>`}
 <p class=mut>Wyniki pojawią się, gdy wszyscy skończą sezon lub upłynie czas.</p></section>`;
}

// odsłanianie: koperty od 5. miejsca, a potem zwycięzca na scenie
const RV={};
const SPEECHES={
 family:['Rodzicom','Mamo, tato, to dla Was. Za każdy trening w deszczu.'],
 team:['Kolegom','Jedna piłka, a powinno być jedenaście. Dziękuję, chłopaki.'],
 fans:['Kibicom','Obiecałem, że wrócę z nią do domu. Kibice, jest Wasza!'],
 self:['Sobie','Powiem krótko: a nie mówiłem?']};
function speechBlock(){
 const said=SPEECHES[G.sum.ballon.speech];
 return said?`<blockquote>„${said[1]}”</blockquote>`:`<p>Komu dedykujesz nagrodę?</p><div>${Object.entries(SPEECHES).map(([id,[label]])=>`<button data-r="say:${id}">${label}</button>`).join('')}</div>`;
}
function giveSpeech(id){
 if(!SPEECHES[id]||G.sum.ballon.speech)return;
 G.sum.ballon.speech=id;save();
 const el=document.querySelector('#reveal .speech');if(el)el.innerHTML=speechBlock();
}
const plainName=c=>c.name.replace('👤 ',''),byName=(p,q)=>plainName(p).localeCompare(plainName(q),'pl');
// What the season of a nominee looked like: the numbers of the position, the average mark and the trophies.
function voteStats(c){
 if(!c.n)return '';
 const [g,a,cs,saves,avg,won]=c.n,cups=VOTE_WINS.filter((_,i)=>won>>i&1).map(([,t])=>t);
 return `<span class=voteStats>${ownNumbers(c.pos,{g,a,cs,saves}).slice(0,2).map(([v,t])=>`<b>${v} ${t==='czyste konta'?SHORT_LABEL[t]:counted(v,t)}</b>`).join(' ')} <b>ocena ${avg.toFixed(2).replace('.',',')}</b>${cups.length?`<i>${won&7?'🏆 ':''}${cups.map(t=>`<u>${t}</u>`).join(' ')}</i>`:''}</span>`;
}
const XI_LINES=['GK','DEF','MID','ATT'],XI_LINE_NAMES={GK:'Bramkarz',DEF:'Obrona',MID:'Pomoc',ATT:'Atak'};
// How many players are visible after each whole line.
const xiStops=xi=>XI_LINES.map((_,i)=>xi.filter(x=>XI_LINES.indexOf(x.pos)<=i).length).filter((n,i,all)=>n>(all[i-1]||0));
function revealSuper(sum){
 const top=sum.ballon.superTop.map(x=>({
  name:x.name,you:!!x.self,fr:x.human&&!x.self,pos:x.pos,
  club:[POS[x.pos]?.n,x.human&&!x.self?'Gracz z pokoju'+(x.ret?', po karierze':''):''].filter(Boolean).join(' · ')
 }));
 revealStart(sum.y,top,null,sum.decade);
}
function revealXI(sum){
 const b=sum.ballon;
 if(b.xiShown==null){b.xiShown=0;save();}
 revealStart(sum.y,sum.decade.xi,null,sum.decade,true);
}
function revealStart(y,top,bronze=null,decade=null,xi=false){
 clearTimeout(RV.tm);RV.night?.stop();RV.night=null;RV.shown=false;hushSong();
 const under=!RV.on;Object.assign(RV,{on:true,y,top,i:xi?G.sum.ballon.xiShown:decade?G.sum.ballon.superShown||0:0,bronze,decade,xi});
 if(under)render();
 revealRender();revealTimer();
}
function revealTimer(){
 clearTimeout(RV.tm);
 if(!RV.on||RV.bronze||RV.i>=RV.top.length)return;
 RV.tm=setTimeout(()=>revealPlaces('next'),RV.night?GALA_PART[galaStep(RV.i,RV.top.length)]*1000:2800);
}
function revealPlaces(action){
 if(action.startsWith('say:'))return giveSpeech(action.slice(4));
 if(!RV.on||RV.bronze)return;
 const n=RV.top.length,next=RV.xi?xiStops(RV.top).find(x=>x>RV.i)??n:Math.min(RV.i+1,n);
 if(RV.night){if(RV.i>=n){if(!RV.shown)RV.night.go(n,GALA_FINAL.black);return;}RV.i=action==='next'?next:n;if(RV.decade){G.sum.ballon.superShown=RV.i;save();}RV.night.go(RV.i,action==='next'?0:GALA_FINAL.black);return revealTimer();}
 RV.i=action==='next'?next:n;
 G.sum.ballon.xiShown=RV.i;save();
 revealRender();revealTimer();
}
function advanceGala(){
 if(!RV.on)return;
 if(RV.bronze){
  G.sum.ballon.bronzeSeen=true;save();
  if(goldGala(G.sum.ballon))return revealStart(RV.y,RV.top);
  RV.on=false;revealRender();publishBallon(G.sum);render();
  return;
 }
 if(RV.i<RV.top.length||RV.night&&!RV.shown)return;
 if(RV.decade&&!RV.xi&&RV.decade.xi.length)return revealXI(G.sum);
 clearTimeout(RV.tm);
 RV.on=false;revealRender();publishBallon(G.sum);render();if(!RV.on)celebrateGold();
}
function galaPerson(c,royal){
 return person(c.name,{you:!!c.you,pos:c.pos,club:royal?'Dekada':c.club,kit:royal&&c.pos!=='GK'?DECADE_KIT:null});
}
function revealRender(){let el=document.getElementById('reveal');if(!RV.on){RV.night?.stop();RV.night=null;if(el)el.remove();return;}
 if(!el){el=document.createElement('div');el.id='reveal';document.body.appendChild(el);bindTaps(el,'r',revealPlaces,advanceGala);}
 if(RV.bronze){
  const b=RV.bronze;
  el.innerHTML=`<div class="lv intro bronzeGala"><div class=lintro>
  <div class=lgt>NAJGORSZY SEZON · ${sy(b.year)}</div>
  <div class=galaTrophy>${trophyArt('Brązowa Piłka')}</div><h2>Brązowa Piłka</h2>
  <div class=bronzeNames>${b.names.map(n=>`<b>${esc(n)}</b>`).join('')}</div>
  <p class=bronzeMark>${b.low.toFixed(2).replace('.',',')} <small>średnia ocen</small></p>
  <p class=lead>Najniższa średnia w pokoju. W porównaniu wzięło udział ${b.count} graczy z minimum 5 występami.</p>
  <div class=lbtn><button class=btn data-r=close>${goldGala(G.sum.ballon)?'Przejdź do Złotej Piłki →':'Dalej →'}</button></div></div></div>`;
  return;
 }
 const n=RV.top.length,done=RV.i>=n,decade=RV.decade;
 if(!RV.xi)return galaNight(el).go(RV.i,done?GALA_FINAL.black:0);
 delete el.dataset.night;
  const stops=xiStops(RV.top),upcoming=RV.top.find(x=>XI_LINES.indexOf(x.pos)===XI_LINES.findIndex(p=>RV.top.filter(q=>XI_LINES.indexOf(q.pos)<=XI_LINES.indexOf(p)).length>RV.i));
  el.innerHTML=`<div class="lv intro decadeGala xiGala"><div class=lintro>
   <div class=lgt>Jedenastka dekady</div>
   <div class=decadePrize>${decade.from}–${decade.to+1} · 4–3–3</div>
   ${decadePitch(RV.top,RV.i,stops[stops.indexOf(RV.i)-1]||0)}
   <small>★ Ty &nbsp; ◆ Znajomi</small>
   ${done&&RV.top.some(x=>x.self)?`<p class=xiPrize>★ Jesteś w jedenastce dekady · +${DECADE_XI_POINTS} pkt kariery</p>`:''}
   <div class=lbtn>${done?'<button class=btn data-r=close>Dalej →</button>':`<button class=btn data-r=next>Odsłoń: ${(XI_LINE_NAMES[upcoming?.pos]||'linia').toLowerCase()}</button><button class="btn s" data-r=all>Pokaż cały skład</button>`}</div>
  </div></div>`;
}

// ===== LICZNIKI: zmienia się tylko liczba =====
const cd=end=>`<b class=cd data-end="${end}">${Math.max(0,Math.ceil((end-Date.now())/1000))}</b>`;
setInterval(()=>{document.querySelectorAll('.cd[data-end]').forEach(el=>{const v=String(Math.max(0,Math.ceil((+el.dataset.end-Date.now())/1000)));if(el.textContent!==v)el.textContent=v;});},250);
// przerysuj ekran tylko gdy naprawdę coś się zmieniło (nie co sekundę)
setInterval(()=>{try{if(!G||!G.wcode||UI.screen!=='game'||LIVE.on||RV.on)return;const now=Date.now();
 const sig=JSON.stringify([UI.tab,G.phase,UI.sub,(mpWait()||{}).name||'',(G.ghosts||[]).filter(x=>x.y>G.year&&now-(x.t||0)<600000).map(x=>x.name),ballonPending().map(x=>x.uid),offWaitList().map(x=>x.uid),(MP.wl||[]).map(x=>[x.uid,x.y,x.ovr,x.club,x.g,x.ret])]);
 if(sig!==UI.lastSig){const first=!UI.lastSig;UI.lastSig=sig;if(!first)render();}}catch(e){}},1500);

// ===== KARTY WSZYSTKICH GRACZY W POKOJU =====
function friendCards(){const fr=G&&G.wcode?(MP.wl||[]).filter(x=>x.uid!==MP.uid&&!x.ret):[];if(!fr.length)return rivalCard();const rv=rivalView(),P=G.p;
 return fr.map(x=>{const isR=rv&&rv.friend&&rv.uid===x.uid,diff=P.ovr-(x.ovr||0),L=Object.values(LGBY).find(l=>l.n===x.lg);
  const st=x.y>G.year?'⏳ czeka na Ciebie':x.y<G.year?'🎮 gra sezon '+sy(x.y):'✅ ten sam sezon';
  return `<div class="card rv mini fc"><div class=rvrow><div class=rvo style="background:linear-gradient(160deg,#9fd0ff,#3d7cc4)"><b>${x.ovr}</b><small>${isR?'RYWAL':'KUMPEL'}</small></div><div class=pcx><div class=nm>${isR?'⚔️ ':'👤 '}${esc(x.name)}</div><div class=ln1>${L?flag(L.c):''} <b>${esc(x.club)}</b></div><div class=ln2>${esc(x.lg||'')} · ${x.age} lat · ${st}</div>${Object.hasOwn(ORIGINS,x.org||'')?`<div class=ln2>Historia: ${ORIGINS[x.org].name}</div>`:''}<div class="rvst ${diff>0?'pl':diff<0?'mi':''}">${diff>0?`Jesteś lepszy o ${diff}`:diff<0?`Lepszy od Ciebie o ${-diff}`:'Równa ocena'} · ${x.pos==='GK'?'🧤 '+(x.saves||0):'⚽ '+(x.g||0)}</div></div></div></div>`;}).join('');}

// ===== TRANSFERY: czekamy, aż wszyscy zobaczą podsumowanie =====
function offWaitList(){if(!G||!G.wcode||G.phase!=='offers')return[];return (MP.wl||[]).filter(x=>x.uid!==MP.uid&&!x.ret&&isAct(x)&&!(x.by===G.year||x.y>G.year));}
function offWait(){if(!G.wcode)return'';if(!UI.ow||UI.ow.y!==G.year)UI.ow={y:G.year,t0:Date.now()};const p=offWaitList();if(!p.length||Date.now()-UI.ow.t0>WMAX||UI.ow.skip)return'';
 setTimeout(()=>{if(UI.ow&&Date.now()-UI.ow.t0>WMAX)render();},WMAX+500-(Date.now()-UI.ow.t0));
 return `<h2>🔄 Okno transferowe</h2><div class="card wb"><div class=wbn>${cd(UI.ow.t0+WMAX)}</div><div><b>Czekamy, aż wszyscy zobaczą podsumowanie sezonu</b><p class=mut>Brakuje jeszcze: ${p.map(x=>esc(x.name)).join(', ')}. Transfery otworzą się wszystkim razem.</p>${Date.now()-UI.ow.t0>60000?'<button class="btn s sm" data-a=skipow>Nie czekaj dłużej</button>':''}</div></div>`;}

// ===== TROFEA: każde ma własną grafikę =====
const {trophyArt,trophyRank}=(()=>{
const METAL={gold:['#8a5a12','#f3c04a','#fff4bf','#d79a28'],silver:['#5d6a78','#c3ced9','#ffffff','#93a1b0'],bronze:['#6d3a17','#cf8547','#ffdcb8','#a55d29'],
 rose:['#7d3d3a','#dd9a86','#ffe6da','#b56c5c'],pewter:['#3f4549','#8b959a','#dde3e5','#666f74'],royal:['#3b2580','#8b6cf0','#efe6ff','#5d3fc4']};
const LEAGUE_LOOK={klb:['B','#8a6a45'],kla:['A','#b06f3a'],okr:['OKR','#a8542f'],v:['V','#5d8a4d'],iv:['IV','#3e8f83'],iii:['III','#3d75a8'],ii:['II','#5862b5'],i:['I','#a13e60'],ekl:['EKL','#d42b3f'],
 champ:['EFL','#1356a4'],segunda:['LL2','#b04335'],bund2:['2.BL','#a42f39'],serieb:['SB','#168056'],lig2:['L2','#124875'],
 ere:['ERE','#ef7a1a'],por:['POR','#1b8a4b'],lig1:['L1','#1f3f96'],seria:['SA','#1665b5'],bund:['BUN','#c81f2d'],liga:['LL','#e8562a'],epl:['PL','#5b2a86'],u17:['U17','#22a3c4'],sa:['KSA','#157a4a']};
// w = wypełnienie metalem, c = kolor wstążki lub emalii
const base=(txt='',c='#2b2f3a',w=46)=>`<path d="M${60-w/2} 112h${w}l5 14H${55-w/2}z" fill="${c}"/><path d="M${60-w/2} 112h${w}" stroke="#ffffff55" stroke-width="1.5"/>${txt?`<text x="60" y="122.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffe7ad" font-family="system-ui">${txt}</text>`:''}`;
const stem=(w,y=84,k=5)=>`<path d="M${60-k} ${y}h${k*2}l2 18 10 4v6H${48-k}v-6l10-4z" fill="${w}"/>`;
const ribbon=(...cs)=>cs.map((c,i)=>`<path d="M${44+i*5} 60q-14 20-10 44l5-3 5 4q-3-22 6-43z" fill="${c}" opacity=".94"/>`).join('');
const ball=(x,y,r,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${w}"/><g transform="translate(${x} ${y}) scale(${r/20})" stroke="#3b260699" stroke-width="1.5" fill="none"><path d="M0-8 7.6-2.5 4.7 6.5H-4.7L-7.6-2.5z" fill="#3b260677"/><path d="M0-8V-20M7.6-2.5 18.8-6.5M4.7 6.5 11.5 16M-4.7 6.5-11.5 16M-7.6-2.5-18.8-6.5"/></g>`;
// Scaled shapes need a gradient tied to their own size.
const own=w=>w.replace('#tg-','#tb-');
const crown=(x,y,s,w)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 6-17-9-8-2 0-13 8-2 17-9 14 6z" fill="${own(w)}" stroke="#7a4d0a" stroke-width="1"/><g fill="#e5475b"><circle cx="0" cy="1" r="2"/><circle cx="-8" cy="2" r="1.5"/><circle cx="8" cy="2" r="1.5"/></g></g>`;
const star=(x,y,r,f)=>`<path transform="translate(${x} ${y}) scale(${r/10})" d="M0-10 2.9-3.6 9.8-3 4.6 1.6 6.2 8.4 0 4.8-6.2 8.4-4.6 1.6-9.8-3-2.9-3.6z" fill="${own(f)}"/>`;
const ears=(w,d,k=5)=>`<path d="${d}" fill="none" stroke="${w}" stroke-width="${k}" stroke-linecap="round"/><path transform="matrix(-1 0 0 1 120 0)" d="${d}" fill="none" stroke="${w}" stroke-width="${k}" stroke-linecap="round"/>`;
const shine='<path d="M47 36q-1 22 7 36" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" fill="none"/>';
const LEAGUE_ART={
 klb:['bronze',(w,c)=>`<path d="M42 54h36l-4 30q-14 9-28 0z" fill="${w}"/><rect x="40" y="50" width="40" height="6" rx="3" fill="${w}"/>${stem(w,88)}`,'#5a3a20'],
 kla:['bronze',(w,c)=>`${ears(w,'M42 48q-18-2-15 13t19 13')}<path d="M40 42h40q0 34-20 44Q40 76 40 42z" fill="${w}"/>${shine}${stem(w)}`,'#4a2f1c'],
 okr:['bronze',(w,c)=>`${ears(w,'M50 32q-16 2-14 24',4)}<path d="M48 26h24q-3 12 7 24 10 26-14 42H55Q31 76 41 50q10-12 7-24z" fill="${w}"/>${star(60,62,11,'#fff0d2')}${stem(w,92,6)}`,'#6b3020'],
 v:['rose',(w,c)=>`<path d="M42 24h36q3 40-13 50l-2 30h-6l-2-30Q39 64 42 24z" fill="${w}"/><path d="M42 42h36" stroke="${c}" stroke-width="6"/><path d="M44 104h32v8H44z" fill="${w}"/>`,'#32492b'],
 iv:['silver',(w,c)=>`${ears(w,'M41 52q-15 0-11 14t16 10',4)}<path d="M40 48h40q-1 30-20 38Q41 78 40 48z" fill="${w}"/><path d="M38 46q22-26 44 0z" fill="${w}" stroke="#6b7884"/><circle cx="60" cy="26" r="6" fill="${c}"/>${stem(w)}`,'#23514b'],
 iii:['silver',(w,c)=>`<path d="M44 38h32q1 34-16 44-17-10-16-44z" fill="${w}"/>${star(60,56,9,c)}${stem(w,80)}<g fill="${c}">${[0,1,2,3,4].map(i=>`<ellipse cx="${32-i%4*1.5}" cy="${88-i*13}" rx="4" ry="8" transform="rotate(${-32+i*13} ${32-i%4*1.5} ${88-i*13})"/><ellipse cx="${88+i%4*1.5}" cy="${88-i*13}" rx="4" ry="8" transform="rotate(${32-i*13} ${88+i%4*1.5} ${88-i*13})"/>`).join('')}</g>`,'#213f5a'],
 ii:['silver',(w,c)=>`<path d="M20 48h80q-6 36-40 38Q26 84 20 48z" fill="${w}"/><rect x="17" y="43" width="86" height="7" rx="3.5" fill="${w}"/><path d="M27 62q33 15 66 0" stroke="${c}" stroke-width="5" fill="none"/><g fill="none" stroke="${w}" stroke-width="3"><circle cx="22" cy="70" r="7"/><circle cx="98" cy="70" r="7"/></g>${stem(w,85,8)}`,'#2c3160'],
 i:['silver',(w,c)=>`${ears(w,'M44 30q-20 10-8 40',4)}<path d="M42 20h36q-6 22 0 42-3 20-18 24-15-4-18-24 6-20 0-42z" fill="${w}"/><path d="M52 22q-3 34 4 60M68 22q3 34-4 60M60 22v62" stroke="${c}" stroke-width="2" fill="none"/>${stem(w)}`,'#571f33'],
 ekl:['gold',(w,c)=>`${ears(w,'M39 40Q14 34 20 56t25 18',6)}<path d="M36 34h48q2 42-24 54-26-12-24-54z" fill="${w}"/><path d="M39 52h42v7H40z" fill="#fff"/><path d="M40 59h41l-2 7H42z" fill="#d9283c"/>${crown(60,24,1,w)}${stem(w,86)}`,'#821524'],
 ere:['silver',(w,c)=>`<circle cx="60" cy="58" r="43" fill="${w}"/><circle cx="60" cy="58" r="34" fill="none" stroke="#7b8894" stroke-width="2"/><circle cx="60" cy="58" r="17" fill="${c}"/>${ball(60,58,12,'#fff')}<path d="M34 100q26 12 52 0l4 12H30z" fill="#6b4425"/>`,'#6b4425'],
 por:['gold',(w,c)=>`<path d="M36 22h48q-14 18-15 50 0 14 7 30H44q7-16 7-30-1-32-15-50z" fill="${w}"/><path d="M50 50 38 98l7-3 5 6 8-46z" fill="#17884a"/><path d="M70 50 82 98l-7-3-5 6-8-46z" fill="#cf2533"/><circle cx="60" cy="50" r="9" fill="#ffd84c" stroke="#9b6a14" stroke-width="2"/><path d="M42 102h36v10H42z" fill="${w}"/>`,'#18482d'],
 lig1:['gold',(w,c)=>`<path d="M60 10 102 34v48L60 106 18 82V34z" fill="${w}"/><path d="M60 29 86 44v29L60 88 34 73V44z" fill="#101a35"/><path d="M60 10v19M102 34 86 44M102 82 86 73M60 106V88M18 82l16-9M18 34l16 10" stroke="#8a5a12" stroke-width="2"/>${ball(60,58,12,w)}`,'#1f3f96'],
 seria:['gold',(w,c)=>`<path d="M52 82h16l6 30H46z" fill="${w}"/><circle cx="60" cy="50" r="40" fill="${w}"/><circle cx="60" cy="50" r="31" fill="${c}"/><circle cx="60" cy="50" r="23" fill="${w}"/><path d="M47 35h26v17q0 10-13 16-13-6-13-16z" fill="#fff"/><path d="M47 35h9v30q-9-5-9-13z" fill="#159957"/><path d="M73 35h-9v30q9-5 9-13z" fill="#d23344"/>`,'#143b66'],
 bund:['silver',(w,c)=>`<circle cx="60" cy="58" r="47" fill="${w}"/><circle cx="60" cy="58" r="29" fill="none" stroke="#7a8794" stroke-width="3"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<circle cx="${(60+38*Math.cos(a)).toFixed(1)}" cy="${(58+38*Math.sin(a)).toFixed(1)}" r="4.6" fill="${i%2?'#d8a63b':c}" stroke="#fff" stroke-width="1"/>`;}).join('')}<circle cx="60" cy="58" r="19" fill="${w}" stroke="#d8a63b" stroke-width="4"/>${star(60,58,11,c)}<path d="M36 103q24 9 48 0l3 9H33z" fill="#3b2a23"/>`,'#3b2a23'],
 liga:['silver',(w,c)=>`${ears(w,'M38 34Q14 26 18 48q3 14 16 9t2-15M42 76q-12-2-12-12',5)}<path d="M34 26h52q3 44-18 58h-16Q31 70 34 26z" fill="${w}"/><rect x="31" y="21" width="58" height="8" rx="4" fill="${w}"/><path d="M36 44h48M38 58h44" stroke="#d8a63b" stroke-width="3"/>${ball(60,51,10,'#fff')}${ribbon('#d92c2c','#ffcf33')}${stem(w)}`,'#8d2a1c'],
 epl:['silver',(w,c)=>`${ears('#e2ac3a','M40 42Q14 30 20 58q4 17 25 16',6)}<path d="M38 38h44q4 34-13 48H51Q34 72 38 38z" fill="${w}"/><path d="M38 38q22-16 44 0z" fill="${w}" stroke="#7a8794"/>${crown(60,22,1.15,'#f3c04a')}<path d="M40 60q20 9 40 0" stroke="${c}" stroke-width="6" fill="none"/>${ribbon(c,'#fff')}${stem(w)}`,'#3b1b5b'],
 u17:['rose',(w,c)=>`${ball(60,34,20,'#e9fbff')}<path d="M38 50q22 16 44 0-2 28-22 36-20-8-22-36z" fill="${w}"/><path d="M42 66q18 10 36 0" stroke="${c}" stroke-width="5" fill="none"/>${stem(w)}`,'#176a80'],
 sa:['gold',(w,c)=>`<path d="M60 14q-2 12 0 24M60 38Q42 20 28 34q16-3 32 4 16-7 32-4-14-14-32 4M60 38Q40 34 34 52q12-12 26-14 14 2 26 14-6-18-26-14" fill="none" stroke="#1d9358" stroke-width="5" stroke-linecap="round"/><path d="M56 38h8l4 46H52z" fill="${w}"/><path d="M34 74q26-14 52 0-6 28-26 30-20-2-26-30z" fill="${w}"/><g fill="${c}"><circle cx="46" cy="82" r="4"/><circle cx="60" cy="84" r="5"/><circle cx="74" cy="82" r="4"/></g><path d="M46 102h28v10H46z" fill="${w}"/>`,'#0f5434']
};
const CUP_ART={
 'Puchar Okręgu':['bronze',w=>`<path d="M60 10 98 22v36q-3 32-38 48Q25 90 22 58V22z" fill="#70451f"/><path d="M60 19 90 29v29q-3 25-30 38-27-13-30-38V29z" fill="${w}"/>${ball(60,54,19,'#fff3dc')}`,'#4b2c13','OKRĘG'],
 'Puchar Polski U17':['silver',w=>`<path d="M60 8 82 30 76 104H44L38 30z" fill="#b8ecf5" opacity=".9"/><path d="M60 8v96M38 30h44" stroke="#fff" stroke-width="2"/><path d="M60 8 82 30 76 104H60z" fill="#58b6cc" opacity=".55"/>${star(60,52,13,'#d42b3f')}<path d="M42 104h36v8H42z" fill="${w}"/>`,'#8e1c2c','PP U17'],
 'Puchar Polski':['silver',w=>`<path d="M41 44Q16 18 8 36q4 1 6 6-4 3-2 8 6 0 9 4-2 4 1 7 11-1 21 12zM79 44q25-26 33-8-4 1-6 6 4 3 2 8-6 0-9 4 2 4-1 7-11-1-21 12z" fill="${w}"/><path d="M40 28h40q3 42-20 58-23-16-20-58z" fill="${w}"/><path d="M41 42h38l-1 9H41z" fill="#fff"/><path d="M41 51h37l-2 9H44z" fill="#d42b3f"/>${crown(60,21,.8,'#f3c04a')}${stem(w)}`,'#8e1c2c','PP'],
 'KNVB Beker':['silver',w=>`<path d="M38 38h44l-4 62H42z" fill="${w}"/><path d="M35 38q25-22 50 0z" fill="${w}" stroke="#75838f"/><circle cx="60" cy="22" r="5" fill="#ef7a1a"/><path d="M40 54h40l-.6 10H40.600z" fill="#ef7a1a"/><path d="M41 76h38M42 86h36" stroke="#75838f" stroke-width="2"/><path d="M38 100h44v12H38z" fill="${w}"/>`,'#1f3d7a','KNVB'],
 'Taça de Portugal':['gold',w=>`<g fill="none" stroke="${w}" stroke-width="3.500"><circle cx="60" cy="27" r="17"/><ellipse cx="60" cy="27" rx="7" ry="17"/><path d="M43 27h34M46 16l28 22"/></g><path d="M36 46h48q-4 32-24 40-20-8-24-40z" fill="${w}"/><path d="M39 58h42" stroke="#cf2533" stroke-width="5"/><path d="M41 65h38" stroke="#17884a" stroke-width="5"/>${stem(w)}`,'#6c1a22','TAÇA'],
 'FA Cup':['silver',w=>`${ears(w,'M42 44Q20 28 22 46t12 12q-6 14 12 14',5)}<path d="M40 40h40q6 30-12 46H52Q34 70 40 40z" fill="${w}"/><path d="M40 40q20-20 40 0z" fill="${w}" stroke="#75838f"/><path d="M60 8q5 0 4 6l3 13H53l3-13q-1-6 4-6z" fill="${w}"/><path d="M42 62q9 8 18 0t18 0" stroke="#75838f" stroke-width="3" fill="none"/>${ribbon('#d42b3f','#fff')}${stem(w)}`,'#15171d','FA CUP'],
 'Copa del Rey':['silver',w=>`${ears(w,'M46 48q-14-4-14 10t18 18',4)}<path d="M44 34h32l-6 52H50z" fill="${w}"/><path d="M45 44h30l-.8 6H45.800z" fill="#d92c2c"/><path d="M46 50h28l-1 7H47z" fill="#ffcf33"/><path d="M47 57h26l-.6 6H47.600z" fill="#d92c2c"/>${crown(60,23,1.2,'#f3c04a')}${stem(w)}`,'#5c1a1a','REY'],
 'DFB-Pokal':['gold',w=>`<path d="M36 20h48l-7 48q-7 12-17 14-10-2-17-14z" fill="${w}"/><rect x="33" y="15" width="54" height="8" rx="4" fill="${w}"/><g fill="#149a6b" stroke="#fff3b8" stroke-width="1.5"><path d="m60 32 8 11-8 11-8-11z"/><circle cx="44" cy="40" r="4"/><circle cx="76" cy="40" r="4"/><circle cx="50" cy="62" r="3.500"/><circle cx="70" cy="62" r="3.500"/></g><circle cx="60" cy="88" r="8" fill="#149a6b" stroke="#f3c04a" stroke-width="3"/><path d="M52 96h16l10 16H42z" fill="${w}"/>`,'#173d2f','DFB'],
 'Coppa Italia':['gold',w=>`<path d="M22 30h76q-4 32-38 34Q26 62 22 30z" fill="${w}"/><rect x="19" y="25" width="82" height="7" rx="3.500" fill="${w}"/><path d="M30 44h20l3 8H34z" fill="#159957"/><path d="M50 44h20l-3 8H53z" fill="#fff"/><path d="M70 44h20l-4 8H67z" fill="#d23344"/><path d="M40 60h7l2 44h-8zM73 60h7l-1 44h-8zM56 62h8v42h-8z" fill="${w}"/><path d="M34 104h52v8H34z" fill="${w}"/>`,'#1d4d35','COPPA'],
 'Coupe de France':['silver',w=>`${ears(w,'M33 50Q12 46 18 62t26 14',5)}<path d="M28 44h64q-2 34-32 42-30-8-32-42z" fill="${w}"/><path d="M28 44q32 14 64 0-32-14-64 0z" fill="#5d6a78"/><path d="M45 58 30 100l8-2 5 6 10-42z" fill="#264fb0"/><path d="M53 60 45 104l7-4 6 5 3-44z" fill="#fff"/><path d="M61 61l1 44 6-5 7 3-7-43z" fill="#d42b3f"/>${stem(w)}`,'#4d5563','COUPE'],
 'Puchar Króla':['gold',w=>`${crown(60,36,2.1,w)}<path d="M28 56h64q-8 26-24 30H52Q36 82 28 56z" fill="${w}"/><g fill="#1d9358" stroke="#fff3b8" stroke-width="1.500"><path d="m60 60 7 8-7 8-7-8zM42 60l5 6-5 6-5-6zM78 60l5 6-5 6-5-6z"/></g>${stem(w,84,7)}`,'#0f5434','KRÓL'],
 'Liga Mistrzów':['silver',w=>`${ears(w,'M43 24C2 6 4 66 47 76',8)}<path d="M40 16h40q0 22 4 34 2 26-19 40H55Q34 76 36 50q4-12 4-34z" fill="${w}"/><rect x="37" y="11" width="46" height="8" rx="4" fill="${w}"/><g fill="#1a3fa6">${star(60,50,9,'#1a3fa6')}${star(47,41,4,'#1a3fa6')}${star(73,41,4,'#1a3fa6')}</g>${shine}${stem(w,88,7)}`,'#0f2270','UCL'],
 'Liga Europy':['silver',w=>`<path d="M40 10h40l8 26-12 50H44L32 36z" fill="${w}"/><path d="M40 10 50 40 46 86M80 10 70 40l4 46M32 36l18 4h20l18-4" stroke="#71808d" stroke-width="2" fill="none"/><path d="M36 70q24 14 48 0" stroke="#71808d" stroke-width="3" fill="none"/><path d="M44 86h32l5 26H39z" fill="${w}"/><path d="M39 100h42" stroke="#f08a1d" stroke-width="6"/>`,'#b4570c','UEL'],
 'Liga Konferencji':['silver',w=>`<g fill="none" stroke="${w}" stroke-width="3.500">${[-22,-15,-8,0,8,15,22].map(x=>`<path d="M${60+x} 14Q${60+x*.25} 60 ${60+x} 104"/>`).join('')}</g><ellipse cx="60" cy="14" rx="25" ry="6" fill="${w}"/><ellipse cx="60" cy="58" rx="10" ry="4" fill="#25c268"/><path d="M35 102h50v10H35z" fill="${w}"/>`,'#0d5c34','UECL']
};
const NATION_ART={
 world:['gold',w=>`<path d="M38 104q4-22 14-34-16-14-12-34M82 104q-4-22-14-34 16-14 12-34" fill="none" stroke="${w}" stroke-width="11" stroke-linecap="round"/><path d="M50 104q6-34 10-40 4 6 10 40z" fill="${w}"/><circle cx="60" cy="33" r="25" fill="${w}"/><path d="M45 22q8-8 16-6l2 8-8 5-1 9-9-6zM66 30l12-5 4 9-7 11-9-6zM52 45l9-1 2 8-7 3z" fill="#8a5a12" opacity=".5"/><path d="M36 102h48v5H36z" fill="#13895a"/><path d="M36 107h48v5H36z" fill="${w}"/>`,'#13694a'],
 euro:['silver',w=>`${ears(w,'M48 22q-18 0-16 16t10 16',4)}<path d="M46 12h28q-4 14 6 26 14 30-12 52H52Q26 68 40 38q10-12 6-26z" fill="${w}"/><rect x="43" y="8" width="34" height="7" rx="3.500" fill="${w}"/><path d="M37 54q23 10 46 0" stroke="#1c48b5" stroke-width="7" fill="none"/>${star(60,58,5,'#ffd84c')}${stem(w,89,8)}`,'#1c3a8f']
};
const goldBall=w=>`<path d="M30 112 40 88q20-12 40 0l10 24z" fill="#8a5a12"/><path d="M40 112l6-20q14-7 28 0l6 20z" fill="${w}"/>${ball(60,50,40,w)}<ellipse cx="45" cy="30" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-35 45 30)"/>`;
const superBall=w=>`<g stroke="#ffe79a" stroke-width="2.500" opacity=".85">${Array.from({length:16},(_,i)=>`<path d="M60 12V${i%2?4:0}" transform="rotate(${i*22.5} 60 58)"/>`).join('')}</g>
 <path d="M34 62Q6 54 2 26q10 12 20 12-8-10-8-18 10 14 24 20zM86 62q28-8 32-36-10 12-20 12 8-10 8-18-10 14-24 20z" fill="url(#tg-gold)"/>
 ${ball(60,60,29,w)}<circle cx="60" cy="60" r="29" fill="none" stroke="#f3c04a" stroke-width="3.500"/><ellipse cx="60" cy="62" rx="42" ry="9" fill="none" stroke="#f3c04a" stroke-width="4"/>${crown(60,27,1.25,'#f3c04a')}
 <path d="M46 90h28l8 22H38z" fill="url(#tg-gold)"/><path d="m60 94 7 7-7 8-7-8z" fill="#b9f3ff" stroke="#fff"/>`;
const bootArt=(w,c)=>`<path d="M22 34h26q4 18 20 24l28 9q12 5 11 19H22z" fill="${w}"/><path d="M22 86h85v7H22z" fill="${c}"/><path d="M50 46l12-6M56 53l12-6M63 59l11-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M27 66q24 12 48-3" stroke="${c}" stroke-width="7" fill="none"/><g fill="${c}"><path d="M28 93h8l-2 9h-4zM46 93h8l-2 9h-4zM78 93h8l-2 9h-4zM94 93h8l-2 9h-4z"/></g>${ball(90,36,14,'#fff')}`;
const starArt=(w,c)=>`<circle cx="60" cy="48" r="40" fill="${c}" opacity=".9"/><circle cx="60" cy="48" r="40" fill="none" stroke="${w}" stroke-width="4"/>${star(60,49,34,w)}<path d="M52 82h16l6 30H46z" fill="${w}"/>`;
const assistArt=(w,c)=>`<path d="M22 92Q26 34 78 30" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><path d="M22 92Q26 34 78 30" fill="none" stroke="${w}" stroke-width="8" stroke-linecap="round"/><path d="M74 8 110 30 76 54Z" fill="${w}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>${ball(68,82,24,w)}`;
const shieldArt=(w,c)=>`<path d="M60 4 104 18v36q-4 36-44 52Q20 90 16 54V18z" fill="${w}"/><path d="M60 15 94 26v28q-4 27-34 40Q30 81 26 54V26z" fill="${c}"/>${star(60,54,24,w)}`;
const gloveArt=(w,c)=>`<path d="M36 102V66Q18 50 24 42q7-6 18 8V18q0-8 7-8t7 8v-6q0-8 7.5-8t7.5 8v7q0-7 7-7t7 8v10q0-7 5.5-7t5.5 7v36q-2 18-12 30v6z" fill="${w}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M56 18v26M70.500 19v25M85 30v18" stroke="${c}" stroke-width="2.500"/><rect x="35" y="90" width="50" height="11" rx="4" fill="${c}"/>`;
const xiArt=w=>`<path d="M60 6 104 20v40q-4 34-44 50Q20 94 16 60V20z" fill="${w}"/><path d="M60 15 96 26v34q-4 27-36 41-32-14-36-41V26z" fill="#12513f"/><path d="M24 52h72" stroke="#ffffff55" stroke-width="1.500"/><circle cx="60" cy="52" r="13" fill="none" stroke="#ffffff55" stroke-width="1.500"/><g fill="#ffe79a">${[[60,90],[36,74],[52,78],[68,78],[84,74],[42,56],[60,60],[78,56],[40,33],[60,30],[80,33]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><text x="60" y="58" text-anchor="middle" font-size="31" font-weight="900" fill="#fff6d0" stroke="#0b2f25" stroke-width="4" paint-order="stroke" font-family="Georgia,serif">XI</text>`;
const placeArt=(w,n)=>`<path d="M36 4h20l10 40H50z" fill="#2459b8"/><path d="M84 4H64L54 44h16z" fill="#e8edf5"/><circle cx="60" cy="74" r="35" fill="${w}"/><circle cx="60" cy="74" r="27" fill="none" stroke="#00000040" stroke-width="2"/><text x="60" y="87" text-anchor="middle" font-size="36" font-weight="900" fill="#2b2414" font-family="system-ui">${n}</text>`;
const shirtArt=(w,n)=>`<path d="M42 12q18 14 36 0l26 14 10 30-17 7-7-13v58H30V50l-7 13-17-7 10-30z" fill="#1d3b6c" stroke="${w}" stroke-width="3"/><path d="M42 12q18 22 36 0" fill="none" stroke="${w}" stroke-width="4"/><text x="60" y="84" text-anchor="middle" font-size="${n.length>1?38:46}" font-weight="900" fill="${w}" font-family="system-ui">${n}</text>`;
const statueArt=w=>`<circle cx="58" cy="17" r="9" fill="${w}"/><path d="M50 28h17l19-17 6 6-21 25-3 21 12 27-9 4-13-24-10 24-9-3 10-29-1-18-18 9-4-8z" fill="${w}"/>${ball(88,84,9,'#e9d9b0')}<path d="M34 94h52v18H34z" fill="#8c929c"/><path d="M34 94h52" stroke="#d8dce2" stroke-width="3"/>`;
const arenaIcon=w=>`<path d="M8 88 16 44Q60 18 104 44L112 88Z" fill="${w}"/><path d="M20 82 26 50Q60 32 94 50L100 82Z" fill="#17305a"/><path d="M32 78 36 51M46 78l2-33M60 78V42M74 78l-2-33M88 78l-4-27" stroke="${w}" stroke-width="4"/><path d="M22 58h76v15H22z" fill="#0a1428" stroke="${w}" stroke-width="2.500"/>${star(60,65,6,'#ffe79a')}${star(42,65,5,'#ffe79a')}${star(78,65,5,'#ffe79a')}<path d="M14 44V12M106 44V12" stroke="${w}" stroke-width="4"/><path d="M6 6h16v9H6zM98 6h16v9H98z" fill="#fff6cf"/>`;
const feeIcon=w=>`<circle cx="60" cy="50" r="41" fill="${w}"/><circle cx="60" cy="50" r="32" fill="none" stroke="#00000038" stroke-width="3"/><path d="M76 35Q70 27 60 28 45 30 44 50q1 20 16 22 10 1 16-7M37 45h27M37 55h25" fill="none" stroke="#5b3a0a" stroke-width="7" stroke-linecap="round"/>`;
const medalOf=(w,icon)=>`<path d="M36 4h20l10 38H50z" fill="#d64545"/><path d="M84 4H64L54 42h16z" fill="#2f6fd6"/><circle cx="60" cy="74" r="35" fill="${w}"/><text x="60" y="86" text-anchor="middle" font-size="32">${esc(icon||'🏆')}</text>`;
function trophyDesign(t,icon){
 const [,kind,league]=/^(Mistrzostwo|Król strzelców|Król asyst|Obrońca sezonu|Złota Rękawica|Piłkarz sezonu) — (.+)$/.exec(t)||[];
 const id=league&&LG.find(l=>l.n===league)?.id;
 if(id){
  const [code,c]=LEAGUE_LOOK[id];
  if(kind==='Mistrzostwo'){const [m,f,b]=LEAGUE_ART[TOP_OF[id]||id];return [TOP_OF[id]?'silver':m,w=>f(w,c)+base(code,TOP_OF[id]?c:b)];}
  const m=LGBY[id].t>=9?'gold':LGBY[id].t>=5?'silver':'bronze';
  return [m,w=>({'Król strzelców':bootArt,'Król asyst':assistArt,'Obrońca sezonu':shieldArt,'Złota Rękawica':gloveArt}[kind]||starArt)(w,c)+base(code,c)];
 }
 const cup=CUP_ART[t]||(/^Mistrzostwa Świata/.test(t)?[...NATION_ART.world,(/\d{4}/.exec(t)||['MŚ'])[0]]:/^(Euro|Mistrzostwa Europy)/.test(t)?[...NATION_ART.euro,(/\d{4}/.exec(t)||['EURO'])[0]]:null);
 if(cup)return [cup[0],w=>cup[1](w)+base(cup[3],cup[2])];
 if(/^Potrójna korona/.test(t))return ['gold',w=>crown(60,62,2.9,w)+base('×3','#5b1130',60)];
 if(t==='ZŁOTA PIŁKA')return ['gold',w=>goldBall(w)+base('','#5b3a0a',60)];
 if(t==='SUPER ZŁOTA PIŁKA')return ['royal',w=>superBall(w)+base('DEKADA','#2c1a66',54)];
 if(t==='Brązowa Piłka')return ['bronze',w=>goldBall(w)+'<path d="m44 18 9 13-6 9 11 10-5 12" fill="none" stroke="#45220a" stroke-width="3"/>'+base('','#45220a',60)];
 if(t==='JEDENASTKA DEKADY')return ['gold',w=>xiArt(w)+base('','#14392d',34)];
 const place=/^Złota Piłka — miejsce (\d+)/.exec(t);
 if(place)return [place[1]==='2'?'silver':'bronze',w=>placeArt(w,place[1])];
 const shirt=/^Zastrzeżony numer (\d+)/.exec(t);
 if(shirt)return ['gold',w=>shirtArt(w,shirt[1])];
 if(/^(Stadion|Trybuna) Twojego imienia/.test(t))return ['gold',w=>arenaIcon(w)+base(t[0]==='S'?'STADION':'TRYBUNA','#1c3f6e',58)];
 if(t==='Najdroższy piłkarz świata')return ['gold',w=>feeIcon(w)+base('REKORD','#12513f',56)];
 if(t==='Mecz gwiazd pokoju')return ['gold',w=>starArt(w,'#2a3f8f')+base('POKÓJ','#14204a',54)];
 if(/^Boisko Twojego imienia/.test(t))return ['gold',w=>arenaIcon(w)+base('BOISKO','#1c7a3e',56)];
 if(/^Dotrzymane słowo/.test(t))return ['gold',w=>medalOf(w,icon)+base('DOM','#8a3b1c',54)];
 if(/lat wierności · /.test(t))return ['gold',w=>medalOf(w,icon)+base(t[0]==='P'?'5 LAT':'10 LAT','#8c1c2f',54)];
 if(t==='Zdjęta klątwa')return ['silver',w=>medalOf(w,icon)+base('KLĄTWA','#3a1c5e',58)];
 if(/^Druga młodość/.test(t))return ['gold',w=>medalOf(w,icon)+base('2. MŁODOŚĆ','#0f5a6e',62)];
 if(/^Zagranie Twojego/.test(t))return ['gold',w=>medalOf(w,icon)+base('ZAGRANIE','#a8430f',60)];
 if(/^Moja historia/.test(t))return ['gold',w=>medalOf(w,icon)+base('HISTORIA','#5b2a6e',60)];
 if(/^Pomnik przed stadionem/.test(t))return ['bronze',w=>statueArt(w)+base('LEGENDA','#4c525c',58)];
 return ['gold',w=>medalOf(w,icon)];
}
function trophyArt(t,icon){
 const [metal,draw]=trophyDesign(t||'',icon),id='tg-'+metal;
 // The super ball also uses gold; every copy of a gradient is identical, so repeated ids are harmless.
 const defs=[...new Set([metal,'gold'])].map(m=>{
  const stops=METAL[m].map((c,i)=>`<stop offset="${[0,.3,.5,1][i]}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="tg-${m}" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="22">${stops}</linearGradient><linearGradient id="tb-${m}">${stops}</linearGradient>`;
 }).join('');
 return `<svg class=trophy viewBox="-2 -4 124 132" role="img" aria-label="${esc(t||'Trofeum')}"><defs>${defs}</defs>${draw(`url(#${id})`)}</svg>`;
}
// Najcenniejsze nagrody stoją z przodu gabloty.
const TROPHY_ORDER=[/^SUPER ZŁOTA/,/^ZŁOTA PIŁKA/,/^Potrójna/,/^Mistrzostwa Świata/,/^JEDENASTKA/,/^Liga Mistrzów/,/^Euro/,/^Stadion/,/^Najdroższy/,/^Pomnik/,/^Trybuna/,/^Zastrzeżony/,/^Liga (Europy|Konf)/];
const trophyRank=t=>{const i=TROPHY_ORDER.findIndex(r=>r.test(t));if(i>=0)return i;
 const l=LG.find(l=>t.endsWith('— '+l.n));return l?20-l.t+(t.startsWith('Mistrz')?0:.5):15;};
return {trophyArt,trophyRank};
})();

// ===== FILM KARIERY: lot przez wszystkie kluby =====
const CLUB_COLORS=[[/Barcelona/,'#a50044','#154284'],[/Real Madryt|Real Madrid/,'#f4f5fa','#e0b041'],[/Atl[eé]tico/,'#cb3524','#ffffff'],[/Manchester City|Man City/,'#6cabdd','#ffffff'],[/Manchester U|Man U/,'#d71920','#fbe122'],[/Liverpool/,'#c8102e','#f6eb61'],[/Arsenal/,'#e2231a','#ffffff'],[/Chelsea/,'#064b9f','#ffffff'],[/Tottenham/,'#f5f6fa','#132257'],[/Newcastle/,'#1b1b1d','#ffffff'],[/Aston Villa|West Ham/,'#7a1f43','#95bfe5'],[/Everton/,'#0b3b91','#ffffff'],
 [/Bayern/,'#dc052d','#ffffff'],[/Borussia Dortmund|^BVB/,'#fde100','#17171a'],[/Leverkusen/,'#e32221','#17171a'],[/Lipsk|Leipzig/,'#f2f4f8','#dd0741'],[/Juventus/,'#ffffff','#17171a'],[/Inter\b/,'#0f5fb4','#17171a'],[/Milan/,'#d3122c','#17171a'],[/Napoli/,'#1493d6','#ffffff'],[/Roma\b/,'#8e1f2f','#f0bc42'],[/Lazio/,'#87d8f7','#ffffff'],[/PSG|Paris/,'#0a3a72','#da291c'],[/Mars(ylia|eille)/,'#ffffff','#2faee0'],[/Monaco/,'#e51b22','#ffffff'],
 [/Ajax/,'#ffffff','#d2122e'],[/PSV/,'#ed1c24','#ffffff'],[/Porto/,'#1056a5','#ffffff'],[/Benfica/,'#e6232b','#ffffff'],[/Sporting/,'#0a7c4a','#ffffff'],[/Celtic/,'#168b45','#ffffff'],[/Legia/,'#f5f6f4','#0a7a47'],[/Lech /,'#1561b0','#ffffff'],[/Wisła Kraków/,'#d5202c','#ffffff'],[/Raków/,'#d3202e','#1c4ba0'],[/Jagiellonia/,'#ffd91c','#d5202c'],[/Górnik/,'#1d5fad','#ffffff'],[/Śląsk|Odra/,'#178a4c','#d5202c'],[/Pogoń/,'#7d1535','#17335f'],[/Widzew/,'#d5202c','#ffffff'],[/^Polska$/,'#ffffff','#dc143c']];
const CLUB_PALETTE=[['#c81e34','#ffffff'],['#1a56b0','#ffffff'],['#12814b','#ffffff'],['#f2c91d','#1b2a5c'],['#17171c','#e8b93f'],['#ffffff','#c81e34'],['#6b1d3c','#8fc4ea'],['#f07b1a','#1b1b20'],['#5a2d91','#ffffff'],['#1693a5','#ffffff'],['#18305f','#e33b45'],['#0f6c4b','#f3cd46']];
const textHash=s=>Math.floor(seeded(s)()*4294967296);
function clubColors(name){
 if(G?.own?.colors&&G.clubs?.[G.own.cid]?.name===name)return G.own.colors;
 const known=CLUB_COLORS.find(([match])=>match.test(name));
 return known?known.slice(1):CLUB_PALETTE[textHash(name+'|barwy')%CLUB_PALETTE.length];
}
const hexRgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const isLight=c=>{const [r,g,b]=hexRgb(c);return r*.3+g*.59+b*.11>150;};
// The colour used for light: white and black clubs glow in their second colour.
const clubGlow=([a,b])=>{const spread=c=>{const v=hexRgb(c);return Math.max(...v)-Math.min(...v);};return hexRgb(spread(a)>40?a:spread(b)>40?b:'#8fb7ff');};
function crestLetters(name){
 const words=name.replace(/[^\p{L} ]/gu,' ').split(/\s+/).filter(w=>w.length>1&&!/^(de|la|do|na|of|the)$/i.test(w));
 if(words.length<2)return (words[0]||name).slice(0,3).toUpperCase();
 return words.map(w=>/^\p{Lu}{2,3}$/u.test(w)?w:w[0]).join('').slice(0,4).toUpperCase();
}
function drawCrest(name){
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const x=cv.getContext('2d'),[a,b]=clubColors(name),n=textHash(name);
 const shape=new Path2D(['M18 18Q64 32 110 18V66Q110 106 64 123Q18 106 18 66Z','M64 8A56 56 0 1 1 63.9 8Z','M64 5 112 21 106 80Q92 106 64 123Q36 106 22 80L16 21Z','M18 24Q18 12 30 12H98Q110 12 110 24V68Q110 104 64 123Q18 104 18 68Z'][n%4]);
 x.scale(2,2);
 x.save();x.clip(shape);
 x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b;
 const pattern=name==='Polska'?5:(n>>>3)%5;
 if(pattern===0)for(let i=0;i<4;i++)x.fillRect(22+i*24,0,12,128);
 if(pattern===1)x.fillRect(64,0,64,128);
 if(pattern===2)x.fill(new Path2D('M0 18 18 0 128 110 110 128Z'));
 if(pattern===3)for(let i=0;i<3;i++)x.fillRect(0,20+i*34,128,16);
 if(pattern===4)x.fill(new Path2D('M0 40 64 84 128 40V70L64 114 0 70Z'));
 if(pattern===5)x.fillRect(0,64,128,64);
 const shine=x.createLinearGradient(0,0,128,128);
 shine.addColorStop(0,'#ffffff66');shine.addColorStop(.42,'#ffffff08');shine.addColorStop(.5,'#0000');shine.addColorStop(1,'#00000080');
 x.fillStyle=shine;x.fillRect(0,0,128,128);x.restore();
 x.lineJoin='round';
 x.strokeStyle='#241a08';x.lineWidth=9;x.stroke(shape);
 const rim=x.createLinearGradient(10,0,118,128);
 ['#fff6c9','#d99b33','#fff1b0','#a86c18'].forEach((c,i)=>rim.addColorStop(i/3,c));
 x.strokeStyle=rim;x.lineWidth=5.5;x.stroke(shape);
 const text=crestLetters(name),size=[0,58,50,42,33][text.length];
 x.font=`900 ${size}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';
 const ink=isLight(a)&&isLight(b)?'#17223a':'#ffffff';
 x.lineWidth=9;x.strokeStyle=ink==='#ffffff'?'#0b1322':'#ffffff';x.strokeText(text,64,63);x.fillStyle=ink;x.fillText(text,64,63);
 return cv;
}
// Everything the film shows, read from the career once.
function filmStory(){
 const h=G.hist,c=G.career,units=END_NUMBERS[c.pos].filter(x=>x!=='obrony').map(x=>[{gole:'g',asysty:'a','czyste konta':'clean'}[x],x,x==='czyste konta'?'Cz. konta':capital(x)]),cab=(G.cab||[]).map(x=>({...x}));
 let stints=[];
 h.forEach(x=>{
  const last=stints.at(-1);
  if(last?.club===x.club)last.rows.push(x);else stints.push({club:x.club,rows:[x]});
 });
 const clubs=[...new Set(stints.map(s=>s.club))];
 const games=s=>s.rows.reduce((n,x)=>n+x.m,0);
 if(stints.length>7){
  const keep=new Set([stints[0],stints.at(-1),...stints.slice(1,-1).sort((a,b)=>games(b)-games(a)).slice(0,5)]);
  stints=stints.filter(s=>keep.has(s));
 }
 const national=t=>c.caps>0&&/^(Mistrzostwa Świata|Euro\b)/.test(t);
 const span=(a,b)=>a===b?sy(a):a+' – '+(b+1);
 const chapters=stints.map((s,i)=>{
  // Titles from skipped short spells belong to the next chapter shown.
  const after=i?stints[i-1].rows.at(-1).y:-1,to=s.rows.at(-1).y,upTo=h.filter(x=>x.y<=to);
  const sum=(rows,key)=>rows.reduce((n,x)=>n+(x[key]||0),0);
  return {crest:s.club,colors:clubColors(s.club),cups:cab.filter(x=>!national(x.t)&&x.y>after&&x.y<=to),
   label:(i?'':'Pierwszy klub · ')+span(s.rows[0].y,to),title:s.club,line:[games(s)+' '+counted(games(s),'mecze'),...units.map(([key,few])=>sum(s.rows,key)+' '+counted(sum(s.rows,key),few))].join(' · '),
   total:[sum(upTo,'m'),...units.map(([key])=>sum(upTo,key)),cab.filter(x=>!national(x.t)&&x.y<=to).length]};
 });
 const end=[c.m,...units.map(([key])=>c[key]||0),cab.length];
 if(c.caps>0)chapters.push({crest:'Polska',colors:clubColors('Polska'),cups:cab.filter(x=>national(x.t)),label:'Z orzełkiem na piersi',title:'Reprezentacja Polski',line:c.caps+' występów w kadrze',total:end});
 // The time capsule comes last: one bar for the wish, one for the answer.
 const dream=capsuleResult(G);
 if(dream){const last=chapters.at(-1);chapters.push({crest:last.crest,colors:last.colors,cups:[],dream,label:'Kapsuła czasu · zakopana w '+dream.y,title:dream.name+'?',line:'„'+dream.wish+'”',total:end});}
 // One bar of music per chapter; the richest chapters get a second one.
 chapters.forEach(x=>{x.bars=x.dream?2:1;});
 [...chapters].sort((a,b)=>b.cups.length-a.cups.length).slice(0,12-chapters.length-(dream?1:0)).forEach(x=>{if(x.cups.length>3)x.bars=2;});
 const score=filmScore(chapters.reduce((n,x)=>n+x.bars,0));
 let at=FILM_BAR;
 // Every trophy is separate: three Golden Balls are three balls, each with its season and its own bell.
 const bells=[];
 chapters.forEach(x=>{
  x.at=at;x.long=x.bars*FILM_BAR;at+=x.long;
  const beat=FILM_BAR/16,room=x.bars*16-5,gap=x.cups.length>room?room/x.cups.length:Math.max(1,Math.min(4,Math.floor(room/x.cups.length)));
  x.cups.sort((a,b)=>a.y-b.y||trophyRank(b.t)-trophyRank(a.t));
  x.cups.forEach((c,i)=>{c.at=x.at+(1+i*gap)*beat;bells.push({t:c.at+beat*2,v:.1});});
 });
 const shown=chapters.flatMap(ch=>ch.cups).sort((a,b)=>trophyRank(a.t)-trophyRank(b.t)||b.y-a.y).slice(0,40);
 // In the finale the best ones step forward one by one; the greatest lands on the last chord.
 const roll=shown.slice(0,14).reverse(),gap=Math.min(FILM_BAR*.75,(score.last-at-.6)/Math.max(1,roll.length-1));
 roll.forEach((c,i)=>{c.roll=i===roll.length-1?score.last-.3:score.last-.3-(roll.length-1-i)*gap;c.rollLong=i===roll.length-1?99:gap*1.3;bells.push({t:c.roll+.3,v:.13});});
 bells.sort((a,b)=>a.t-b.t).forEach((b,i)=>{b.midi=filmBell(score,b.t,i);});
 const captions=[{at:0,label:'Koniec kariery',title:c.name,line:'Czas na ostatni lot'},...chapters.flatMap(x=>x.dream?[x,{at:x.at+FILM_BAR,label:x.dream.name+(x.dream.when==null?'':' · '+sy(x.dream.when)),title:x.dream.won?'Spełnione!':'Nie tym razem',line:x.dream.won?'Dzieciak, który to pisał, byłby dumny.':'Niektóre marzenia czekają na następną karierę.'}]:[x]),
  {at,label:'Ostatni gwizdek · '+sy(h.at(-1).y),title:c.name,line:`${careerScore(c)} pkt · ${c.seasons} sezonów · max OVR ${c.peak}`,last:true}];
 return {chapters,captions,clubs:c.caps>0?[...clubs,'Polska']:clubs,cups:shown,score,bells,finale:at,number:shirtNumber(G.p),
  surname:c.name.split(' ').at(-1).toUpperCase(),gk:c.pos==='GK',units:['Mecze',...units.map(x=>x[2]),'Trofea'],end};
}
function showCareerFilm(){
 if(!G?.career||G.phase!=='retired'||!document.body||!G.hist.length||document.getElementById('careerFilm'))return;
 const story=filmStory(),film=document.createElement('section');
 film.id='careerFilm';film.className='careerFilm';
 film.innerHTML=`<canvas aria-hidden=true></canvas><div class=filmStats>${story.units.map(u=>`<div><b>0</b><span>${u}</span></div>`).join('')}</div>
 <div class=filmFrames>${story.captions.map(x=>`<article class="${x.last?'last':''}"><small>${esc(x.label)}</small><h1>${esc(x.title)}</h1><p>${esc(x.line)}</p></article>`).join('')}</div>
 <button class="btn s">Pomiń →</button>`;
 document.body.appendChild(film);document.documentElement?.classList.add('noScroll');
 const button=film.querySelector('button'),canvas=film.querySelector('canvas'),x=canvas.getContext?.('2d');
 let frame=0;
 let music=null;
 const end=()=>{window.cancelAnimationFrame?.(frame);music?.stop();film.remove();document.documentElement?.classList.remove('noScroll');
  // Whoever saw the capsule open in the film does not open it again.
  if(x&&t>=story.finale&&G?.capsule?.id&&!G.capsule.open){G.capsule.open=true;save();render();}};
 button.onclick=end;
 if(!x){setTimeout(end,4000);return;}
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const paint=filmPainter(x,canvas,story);
 const articles=film.querySelectorAll('article'),numbers=film.querySelectorAll('.filmStats b');
 let t=still?story.finale+3:0,last=null,shown=-1;
 const draw=dt=>{
  paint(t,dt);
  const i=story.captions.findLastIndex(c=>c.at<=t);
  if(i!==shown){
   articles[shown]?.classList.remove('on');articles[i].classList.add('on');shown=i;
   if(story.captions[i].last){button.textContent='Zobacz podsumowanie →';film.classList.add('ending');}
  }
  const ending=t>=story.finale,at=story.chapters.findLastIndex(c=>c.at<=t);
  const now=ending?story.end:story.chapters[at]?.total||story.end.map(()=>0),before=story.chapters[ending?at:at-1]?.total||story.end.map(()=>0);
  const k=clamp((t-(ending?story.finale:story.chapters[at]?.at||0))/1.3,0,1);
  numbers.forEach((el,j)=>{const v=String(Math.round(before[j]+(now[j]-before[j])*k));if(el.textContent!==v)el.textContent=v;});
 };
 // Reduced motion: only the final picture, repainted while the trophies load.
 if(still){music=startFilmMusic(story.score,story.bells,story.finale,()=>film.isConnected);if(music){music.timer=setInterval(()=>film.isConnected?music.tick():clearInterval(music.timer),300);}draw(0);const redraw=setInterval(()=>film.isConnected?draw(0):clearInterval(redraw),400);return;}
 music=startFilmMusic(story.score,story.bells,0,()=>film.isConnected);
 const loop=now=>{
  if(!film.isConnected){music?.stop();return;}
  let dt=last==null?0:Math.min(.1,(now-last)/1000);last=now;
  // The picture follows the music: small gaps close gently, big ones at once.
  music?.tick();const heard=music?.time();
  if(heard!=null&&heard>=0){const gap=heard-t-dt;dt=Math.max(0,dt+(Math.abs(gap)>.4?gap:gap*.06));}
  t+=dt;
  if(t>story.score.end)return end();
  if(t>story.score.end-1.3)film.style.opacity=Math.max(0,(story.score.end-t)/1.3);
  draw(dt);frame=requestAnimationFrame(loop);
 };
 frame=requestAnimationFrame(loop);
}
// Canvas scene: a tunnel of light in club colours, with the player in the middle.
function filmPainter(x,canvas,story){
 const {chapters,finale}=story,TAU=Math.PI*2,rnd=seeded('film|'+story.surname);
 const mix=(a,b,k)=>a+(b-a)*k,ease=k=>1-(1-k)**3,smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
 const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
 const stars=Array.from({length:230},()=>({a:rnd()*TAU,r:.7+rnd()*5,z:rnd()*30,c:rnd()<.42}));
 const confetti=Array.from({length:110},()=>({x:rnd(),y:rnd(),v:.09+rnd()*.13,s:4+rnd()*6,r:rnd()*TAU,c:rnd()}));
 const crowd=Array.from({length:220},()=>({side:rnd()<.5?-1:1,x:5+rnd()*6,z:1+rnd()*34,p:rnd()*TAU}));
 const crests=new Map([...story.clubs,...chapters.map(c=>c.crest)].map(name=>[name,null])),images=new Map();
 for(const name of crests.keys())crests.set(name,drawCrest(name));
 const trophy=t=>{
  if(!images.has(t.t)){
   const img=new Image(),box=document.createElement('div');
   box.innerHTML=trophyArt(t.t,t.i);
   const svg=box.firstElementChild;svg.setAttribute('width',248);svg.setAttribute('height',264);
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
   images.set(t.t,img);
  }
  const img=images.get(t.t);
  return img.complete&&img.naturalWidth?img:null;
 };
 // Orbits: trophies on crossed rings, as many as needed; clubs on the wide one.
 const many=story.cups.length,lanes=Math.min(4,Math.ceil(many/9)),small=clamp(Math.sqrt(9/Math.max(many,1)),.56,1);
 const dream=chapters.find(c=>c.dream),capsule=dream&&[capsuleImage(false),capsuleImage(true,dream.dream.won,dream.dream.icon)];
 const items=[...story.cups.map((c,i)=>({cup:c,ring:i%lanes,slot:Math.floor(i/lanes)/Math.ceil((many-i%lanes)/lanes)})),
  ...story.clubs.slice(-9).map((name,i,all)=>({club:name,ring:4,slot:i/all.length}))];
 items.forEach(it=>{
  const ch=it.cup?null:chapters.find(c=>c.crest===it.club);
  // Clubs without their own chapter join along the way.
  it.at=it.cup?it.cup.at:ch?ch.at+ch.long-.75:FILM_BAR+(finale-FILM_BAR)*story.clubs.indexOf(it.club)/story.clubs.length;
 });
 story.cups.forEach(trophy);
 const glowOf=ch=>clubGlow(ch.colors),gold=[255,206,104];
 let W=0,H=0,dist=0,vignette=null;
 const resize=()=>{
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,d=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2.6e6/(w*h)));
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)||!vignette){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   vignette=x.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.45,Math.max(w,h)*.72);
   vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#000000c8');
  }
  W=w;H=h;x.setTransform(d,0,0,d,0,0);
 };
 const light=(px,py,r,c,a)=>{
  if(a<=0||r<=0)return;
  const g=x.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,rgba(c,Math.min(1,a)));g.addColorStop(.35,rgba(c,a*.38));g.addColorStop(1,rgba(c,0));
  x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);
 };
 const sprite=(img,px,py,size,alpha,turn=1,tilt=0)=>{
  if(!img||size<2||alpha<=0)return;
  x.save();x.globalAlpha=alpha;x.translate(px,py);x.rotate(tilt);x.scale(turn,1);
  const h=size*(img.height/img.width);
  x.drawImage(img,-size/2,-h/2,size,h);x.restore();
 };
 return (t,dt)=>{
  resize();
  const done=smooth((t-finale)/1.4),up=smooth((t-1.1)/1.1);
  const now=Math.max(0,chapters.findLastIndex(c=>c.at<=t)),ch=chapters[now],prev=chapters[now-1]||ch;
  const k=clamp((t-ch.at)/.7,0,1),from=glowOf(prev),to=glowOf(ch);
  const hue=from.map((v,i)=>mix(mix(v,to[i],k),gold[i],done));
  const pulse=t>ch.at&&t<finale?Math.exp(-(t-ch.at)*3.2):0;
  const speed=(mix(.4,9,up)+pulse*16)*(1-done*.86);
  dist+=speed*dt;
  const f=Math.min(W,H)*.85+Math.max(0,W-H)*.12,vx=W/2+Math.sin(t*.7)*W*.05*(1-done),vy=H*mix(.3,.4,done)+Math.cos(t*.9)*H*.015;
  const bendX=Math.sin(t*.55)*.02*up*(1-done),bendY=Math.cos(t*.43)*.012*up*(1-done);
  const at=(px,py,z)=>[vx+(px+bendX*z*z)*f/z,vy+(py+bendY*z*z)*f/z];
  // Sky
  x.globalCompositeOperation='source-over';
  const sky=x.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#03060f');sky.addColorStop(.45,rgba(hue.map(v=>v*.2+5),1));sky.addColorStop(1,'#02040a');
  x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.save();
  x.translate(vx,vy);x.rotate(Math.sin(t*.6)*.09*up*(1-done));x.translate(-vx,-vy);
  x.globalCompositeOperation='lighter';
  light(vx,vy,Math.max(W,H)*(.42+pulse*.3+done*.16),hue,.5+pulse*.35);
  // Take-off from the stadium
  const ground=1-smooth((t-1.25)/.95);
  if(ground>0){
   const height=.75+9*Math.max(0,t-.45)**2.2,y=z=>vy+height*f/z,shift=dist%3.2;
   x.globalCompositeOperation='source-over';
   for(let i=30;i>=0;i--){
    const near=Math.max(.3,i*1.6-shift),far=i*1.6+1.6-shift;
    if(far<=near)continue;
    x.beginPath();x.moveTo(vx-5*f/far,y(far));x.lineTo(vx+5*f/far,y(far));x.lineTo(vx+5*f/near,y(near));x.lineTo(vx-5*f/near,y(near));
    x.fillStyle=i%2?`rgba(24,104,58,${ground})`:`rgba(33,130,72,${ground})`;x.fill();
   }
   x.strokeStyle=`rgba(255,255,255,${ground*.8})`;x.lineWidth=3;
   for(const a of [-4.6,4.6]){x.beginPath();x.moveTo(vx+a*f/45,y(45));x.lineTo(vx+a*f/.3,y(.3));x.stroke();}
   x.beginPath();x.ellipse(vx,y(5.4),2.3*f/5.4,height*f/5.4*.3,0,0,TAU);x.stroke();
   x.globalCompositeOperation='lighter';
   crowd.forEach(c=>{
    const px=vx+c.side*c.x*f/c.z,py=vy+(height-(c.x-4.6)*.65)*f/c.z,on=Math.sin(t*9+c.p*7)>.86;
    x.fillStyle=on?`rgba(255,255,255,${ground})`:`rgba(150,190,255,${ground*.38})`;
    const s=(on?.09:.05)*f/c.z;x.fillRect(px-s/2,py-s/2,s,s);
   });
   for(const [a,z] of [[-7,9],[7,9],[-7,20],[7,20]]){
    const px=vx+a*f/z,py=vy+(height-5.2)*f/z;
    light(px,py,f*3.4/z,[220,235,255],ground*.95);
    x.fillStyle=`rgba(255,255,255,${ground})`;
    for(let i=0;i<8;i++)x.fillRect(px+(i%4-1.5)*f*.2/z,py+(i>3?.2:0)*f/z,f*.13/z,f*.13/z);
   }
  }
  // Light tunnel
  const tunnel=up*(1-done);
  if(tunnel>.01)for(let i=8;i>=0;i--){
   const z=i*3.4+3.75-(dist%3.4),a=tunnel*Math.min(1,(34.5-z)/16)*Math.min(1,z/2.5);
   const [px,py]=at(0,0,z),r=3.1*f/z,odd=(i+Math.floor(dist/3.4))%2;
   if(r>Math.max(W,H)*1.6)continue;
   x.strokeStyle=rgba(hue,a*.42);x.lineWidth=Math.max(.8,.13*f/z);
   x.beginPath();x.ellipse(px,py,r,r*.94,0,0,TAU);x.stroke();
   x.strokeStyle=`rgba(255,255,255,${a*.65})`;x.lineWidth=Math.max(.6,.025*f/z);x.stroke();
   x.fillStyle=odd?rgba(gold,a):`rgba(255,255,255,${a})`;
   for(let j=0;j<16;j++){const q=j/16*TAU+dist*.05;x.beginPath();x.arc(px+Math.cos(q)*r,py+Math.sin(q)*r*.94,.055*f/z,0,TAU);x.fill();}
  }
  x.lineCap='round';
  stars.forEach(s=>{
   s.z-=speed*dt*1.25;if(s.z<.35)s.z+=30;
   const a=clamp((30.3-s.z)/9,0,1)*mix(.25,1,up),far=s.z+.06+speed*.12;
   const [ax,ay]=at(Math.cos(s.a)*s.r,Math.sin(s.a)*s.r,s.z),[bx,by]=at(Math.cos(s.a)*s.r,Math.sin(s.a)*s.r,far);
   x.strokeStyle=s.c?rgba(hue.map(v=>v*.6+100),a):`rgba(255,255,255,${a*.85})`;x.lineWidth=Math.min(5,.028*f/s.z+.4);
   x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();
  });
  x.restore();
  // Finale: golden rays
  const cx=W/2+Math.sin(t*1.3)*W*.018,cy=mix(H*.63,H*.5,ease(clamp((t-.35)/1.5,0,1)))+Math.sin(t*2.1)*H*.008-done*H*.07;
  if(done>0){
   x.save();x.globalCompositeOperation='lighter';x.translate(cx,cy-H*.03);
   const R=Math.max(W,H)*.75,ray=x.createRadialGradient(0,0,10,0,0,R);
   ray.addColorStop(0,rgba(gold,.42*done));ray.addColorStop(1,rgba(gold,0));x.fillStyle=ray;
   for(let i=0;i<14;i++){const q=i/14*TAU+t*.11,w=i%2?.09:.15;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(q-w)*R,Math.sin(q-w)*R);x.lineTo(Math.cos(q+w)*R,Math.sin(q+w)*R);x.fill();}
   light(0,0,Math.min(W,H)*.6,gold,.55*done);x.restore();
  }
  // Orbiting trophies and clubs
  const unit=Math.min(H*.36,W*.82),reach=mix(1,1.08,done);
  // Trophy rings turn together, one inside another, so the cups never cover each other.
  const rings=[...[1,.52,1.4,.16].map(k=>({rx:Math.min(W*.39,unit*mix(.86,1.05,done))*(k<.2?.8:1),ry:unit*mix(.24,.36,done)*k,tilt:-.14,v:.5})),{rx:Math.min(W*.4,unit*mix(1.32,1.6,done)),ry:unit*mix(.47,.6,done),tilt:0,v:.34}];
  const placed=items.filter(it=>t>it.at).map(it=>{
   const g=rings[it.ring],q=it.slot*TAU+t*g.v+(it.cup?it.ring*Math.PI/Math.ceil(many/lanes):0),ox=Math.cos(q)*g.rx*reach,oy=Math.sin(q)*g.ry*reach,depth=Math.sin(q);
   const px=cx+ox*Math.cos(g.tilt)-oy*Math.sin(g.tilt),py=cy+ox*Math.sin(g.tilt)+oy*Math.cos(g.tilt);
   return {it,px,py,depth,size:unit*(it.club?.155:.2*small)*mix(.68,1.18,(depth+1)/2)*mix(1,1.28,done)};
  });
  const drawItem=({it,px,py,depth,size})=>{
   const fly=clamp((t-it.at)/(it.club?.75:1.05),0,1),e=smooth(fly);
   let sx=px,top=py,s=size;
   if(fly<1){
    // Clubs leave their big close-up; trophies spiral out of the light.
    const q=(1-e)*5+it.slot*TAU,r=it.club?0:Math.sin(fly*Math.PI)*unit*.42;
    sx=mix(it.club?W/2:vx,px,e)+Math.cos(q)*r;top=mix(it.club?H*.225:vy,py,e)+Math.sin(q)*r*.7;
    s=it.club?mix(unit*.52,size,e):mix(2,size,e)+Math.sin(fly*Math.PI)*size*.9;
   }
   x.globalCompositeOperation='lighter';light(sx,top,s*.95,it.club?hue:gold,.34+(1-e)*.4);x.globalCompositeOperation='source-over';
   sprite(it.club?crests.get(it.club):trophy(it.cup),sx,top,s,depth<0&&fly===1?mix(.62,1,1+depth):1,1-.08*(1+Math.sin(t*1.8+it.slot*20)),Math.sin(t*1.3+it.slot*9)*.07);
  };
  const settling=p=>p.it.club&&t-p.it.at<.75;
  const called=p=>!!p.it.cup&&t>p.it.cup.roll&&t<p.it.cup.roll+p.it.cup.rollLong;
  placed.filter(p=>!called(p)&&(p.depth<0||settling(p))).sort((a,b)=>a.depth-b.depth).forEach(drawItem);
  // Club close-up
  const c=(t-ch.at)/ch.long;
  if(ch.dream&&t<finale){
   // The capsule rises, opens on the second bar and flies away before the finale
   const q=t-ch.at,opened=q>=FILM_BAR,near=ease(clamp(q/.8,0,1)),leave=smooth((q-ch.long+.5)/.5),shake=clamp(q-1.3,0,1),s=unit*.62*near*(1-leave)*(opened?1+.22*Math.exp(-(q-FILM_BAR)*6):1+Math.sin(q*26)*.02*shake),v=mix(H*.7,H*.215,near),img=capsule[+opened];
   x.globalCompositeOperation='lighter';light(W/2,v,s*(opened?1.7:1),opened&&!ch.dream.won?[150,190,255]:gold,opened?.9:.4+.4*shake);x.globalCompositeOperation='source-over';
   if(img.complete&&img.naturalWidth)sprite(img,W/2,v,s,1,1,opened?Math.sin(t*2)*.05:Math.sin(q*30)*.05*shake);
  }else if(t>=ch.at&&c<.72&&t<finale){
   const near=ease(clamp(c/.34,0,1)),s=mix(4,unit*.52,near)*(1+Math.sin(t*5)*.012),px=mix(vx,W/2,near),py=mix(vy,H*.225,near);
   x.globalCompositeOperation='lighter';light(px,py,s*1.25,hue,.75);x.globalCompositeOperation='source-over';
   sprite(crests.get(ch.crest),px,py,s,1,Math.cos((1-near)*7));
  }
  const swap=ch.at+.18;
  filmPlayer(x,{x:cx,y:cy,s:unit/300*mix(1.25,1,clamp(t/1.8,0,1)),t,done,colors:(t<swap?prev:ch).colors,flash:t<finale&&t>1.8?Math.exp(-Math.abs(t-swap)*7):0,speed,hue,story,lift:up});
  placed.filter(p=>!called(p)&&p.depth>=0&&!settling(p)).sort((a,b)=>a.depth-b.depth).forEach(drawItem);
  if(done>0)confetti.forEach(p=>{
   const y=((p.y+(t-finale)*p.v)%1.1)*H-20,px=p.x*W+Math.sin(t*1.6+p.r)*18;
   x.save();x.globalAlpha=done;x.translate(px,y);x.rotate(p.r+t*2.4);x.scale(1,Math.cos(t*5+p.r));
   x.fillStyle=p.c<.45?'#ffd766':p.c<.7?'#ffffff':chapters[Math.floor(p.c*97)%chapters.length].colors[Math.floor(p.c*31)%2];
   x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore();
  });
  // One trophy at a time steps out above the player, with its name and season
  placed.filter(called).forEach(({it,px,py,size})=>{
   const q=t-it.cup.roll,e=smooth(Math.min(q/.32,(it.cup.rollLong-q)/.3)),s=mix(size,unit*(it.cup.rollLong>9?.5:.4),e),cxx=mix(px,W/2,e),cyy=mix(py,H*.175,e);
   x.globalCompositeOperation='lighter';light(cxx,cyy,s*1.15,gold,.5+.4*Math.exp(-q*3));x.globalCompositeOperation='source-over';
   sprite(trophy(it.cup),cxx,cyy,s,1,1,Math.sin(t*2)*.04);
   if(e<.6)return;
   x.globalAlpha=(e-.6)/.4;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#07101d';
   [[it.cup.t,16,'#fff3cf',0],[sy(it.cup.y),14,'#ffcf5c',19]].forEach(([text,fs,color,dy])=>{x.font=`900 ${fs}px system-ui,sans-serif`;x.lineWidth=5;x.fillStyle=color;const v=cyy+s*.56+12+dy;x.strokeText(text,W/2,v,W*.9);x.fillText(text,W/2,v,W*.9);});
   x.globalAlpha=1;
  });
  x.fillStyle=vignette;x.fillRect(0,0,W,H);
  const flash=Math.max(t>1.95?Math.exp(-(t-1.95)*4)*.7:0,t>finale?Math.exp(-(t-finale)*3)*.95:0,t>story.score.last?Math.exp(-(t-story.score.last)*3)*.6:0,dream&&t>dream.at+FILM_BAR?Math.exp(-(t-dream.at-FILM_BAR)*5)*.5:0);
  if(flash>.01){x.fillStyle=`rgba(255,250,232,${flash})`;x.fillRect(0,0,W,H);}
 };
}
// The player from behind: fist up in flight, arms wide open in the finale.
function filmPlayer(x,{x:px,y:py,s,t,done,colors:[a,b],flash,speed,hue,story,lift}){
 const mix=(p,q,k)=>p+(q-p)*k,sway=Math.sin(t*3.1),edge='#060b16',skin='#e0a985',skinShade='#a86f50',glow=hue.map(v=>v|0).join();
 const dark=(c,k)=>`rgb(${hexRgb(c).map(v=>v*k|0)})`;
 const line=(points,width,color)=>{
  x.lineWidth=width;x.strokeStyle=color;x.beginPath();x.moveTo(...points[0]);
  points.length>2?x.quadraticCurveTo(...points[1],...points[2]):x.lineTo(...points[1]);x.stroke();
 };
 const limb=(points,width,color,shade)=>{line(points,width+3,edge);line(points,width,shade);line(points.map(([u,v])=>[u-width*.13,v]),width*.62,color);};
 const oval=(u,v,rx,ry,color)=>{x.fillStyle=color;x.beginPath();x.ellipse(u,v,rx,ry,0,0,7);x.fill();};
 x.save();x.translate(px,py);x.rotate((Math.sin(t*1.3)*.07+.05)*(1-done));x.scale(s,s);
 x.lineCap='round';x.lineJoin='round';
 // Jet trail
 x.globalCompositeOperation='lighter';
 const power=Math.min(1,speed/9)*(.35+.65*lift);
 [[-13,1],[15,.85]].forEach(([u,k],i)=>{
  const len=(110+260*power*k)*(1+Math.sin(t*31+i*2)*.07),g=x.createLinearGradient(0,130,0,130+len);
  g.addColorStop(0,`rgba(255,250,225,${.85*power})`);g.addColorStop(.25,`rgba(${glow},${.6*power})`);g.addColorStop(1,`rgba(${glow},0)`);
  x.fillStyle=g;x.beginPath();x.moveTo(u-9,140);x.quadraticCurveTo(u-22,150+len*.3,u-2+sway*8,140+len);x.quadraticCurveTo(u+22,150+len*.3,u+9,140);x.fill();
 });
 x.globalCompositeOperation='source-over';
 // Scarf
 [-1,1].forEach(side=>{
  const wave=i=>Math.sin(t*9-i*1.15+side)*(3+i*2.6);
  const p=Array.from({length:9},(_,i)=>[side*(15+i*(8+done*3))+wave(i)*.5,-49+i*mix(15,7,done)+wave(i)*.7]);
  for(let i=0;i<8;i++)line([p[i],p[i+1]],14,edge);
  for(let i=0;i<8;i++)line([p[i],p[i+1]],11,i%2?a:b);
 });
 // Legs
 const kick=Math.sin(t*4)*3;
 [{hip:[-12,58],knee:[-15,94],foot:[-13,134+kick]},{hip:[13,58],knee:[mix(31,17,done),88],foot:[mix(17,15,done),mix(116,134,done)-kick]}].forEach(({hip,knee,foot})=>{
  limb([hip,knee,foot],17,skin,skinShade);
  const calf=[mix(knee[0],foot[0],.45),mix(knee[1],foot[1],.45)];
  limb([calf,foot],15.5,a,dark(a,.62));
  line([[calf[0]-6,calf[1]],[calf[0]+6,calf[1]]],4,b);
  oval(foot[0],foot[1]+9,10.5,17,edge);oval(foot[0],foot[1]+9,8,14.5,'#f6f8fc');oval(foot[0],foot[1]+13,4.5,8,`rgb(${glow})`);
 });
 // Shorts
 const shorts=new Path2D('M-27 34H27L31 78Q17 84 4 78L0 62-4 78Q-17 84-31 78Z');
 x.fillStyle=b;x.fill(shorts);x.lineWidth=3;x.strokeStyle=edge;x.stroke(shorts);
 // Arms: from the flying pose to open arms
 const arm=(shoulder,elbow,hand)=>{
  limb([shoulder,elbow,hand],14,skin,skinShade);
  limb([shoulder,[mix(shoulder[0],elbow[0],.62),mix(shoulder[1],elbow[1],.62)]],21,a,dark(a,.62));
  oval(...hand,story.gk?13:10.5,story.gk?13:10.5,edge);oval(...hand,story.gk?11:8.5,story.gk?11:8.5,story.gk?'#7dffb4':skin);
 };
 const up=clamp(lift*1.4,0,1);
 arm([-31,-32],[mix(-58,-66,done),mix(-6,-52,done)],[mix(-43,-104,done),mix(26,-84+sway*3,done)]);
 arm([31,-32],[mix(mix(56,49,up),66,done),mix(mix(-6,-76,up),-52,done)],[mix(mix(44,34,up),104,done),mix(mix(26,-126,up),-84-sway*3,done)]);
 // Shirt
 const shirt=new Path2D('M-15-54Q0-46 15-54L36-43 34-14 28 40Q0 47-28 40L-34-14-36-43Z');
 x.lineWidth=5;x.strokeStyle=edge;x.stroke(shirt);
 x.save();x.clip(shirt);x.fillStyle=a;x.fillRect(-40,-60,80,110);
 x.fillStyle=b;x.fillRect(-40,33,80,4);x.fill(new Path2D('M-40-60H-26L-31 50H-40ZM40-60H26L31 50H40Z'));
 const shade=x.createLinearGradient(-36,-40,36,20);
 shade.addColorStop(0,'#ffffff3d');shade.addColorStop(.35,'#ffffff00');shade.addColorStop(.6,'#0000');shade.addColorStop(1,'#00000075');
 x.fillStyle=shade;x.fillRect(-40,-60,80,110);
 x.restore();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle=isLight(a)?'#10182b':'#ffffff';
 x.font='900 11px system-ui,sans-serif';x.fillText(story.surname,0,-31,50);
 x.font='900 46px system-ui,sans-serif';x.fillText(story.number,0,3);
 // Head
 oval(0,-73,17.5,20.5,edge);x.fillRect(-9,-60,18,12);
 x.fillStyle=skinShade;x.fillRect(-7,-60,14,11);
 oval(-16,-70,3.5,5.5,skin);oval(16,-70,3.5,5.5,skin);oval(0,-72,15,18,skin);
 const hair=x.createLinearGradient(-15,-92,15,-62);hair.addColorStop(0,'#6b4a30');hair.addColorStop(1,'#24160e');
 x.fillStyle=hair;x.fill(new Path2D('M-15.5-70Q-19-94 0-94Q19-94 15.5-70Q13-60 8-59L5-62 1-58-3-62-8-59Q-13-60-15.5-70Z'));
 // Scarf around the neck
 line([[-17,-51],[0,-42],[17,-51]],11,edge);line([[-17,-51],[0,-42],[17,-51]],8,b);
 if(flash>.02){
  x.globalCompositeOperation='lighter';
  const g=x.createRadialGradient(0,0,0,0,0,170);
  g.addColorStop(0,`rgba(255,255,255,${flash})`);g.addColorStop(.4,`rgba(${glow},${flash*.7})`);g.addColorStop(1,`rgba(${glow},0)`);
  x.fillStyle=g;x.fillRect(-170,-170,340,340);
 }
 x.restore();
}

// ===== PIŁKARZE: każdy wygląda inaczej =====
const SKINS=[['#f6d3b5','#cb9877'],['#edbd94','#b97f59'],['#d99c6c','#a0673f'],['#b97848','#7f4b29'],['#8d5a37','#5a351d'],['#5f3c27','#38221a']];
const HAIR={black:'#15110f',dark:'#33211a',brown:'#5c3b24',light:'#8d6236',blond:'#d8b068',ginger:'#a8481f',grey:'#94918d',bleach:'#ece0b8'};
const HAIR_STYLES=['short','short','side','side','fade','fade','buzz','curly','curly','afro','long','bun','mohawk','bald','braids'];
// number, skin, hair style, hair colour, beard, height, surname on the shirt
const STAR_LOOK={
 'Kylian Mbappé':[10,4,'buzz','black','none',1],'Erling Haaland':[9,0,'bun','blond','none',1.07],'Lamine Yamal':[10,3,'curly','black','none',1,'LAMINE YAMAL'],
 'Vinícius Júnior':[7,5,'fade','black','goatee',.99,'VINI JR.'],'Jude Bellingham':[5,3,'fade','black','stubble',1.03],'Harry Kane':[9,0,'side','light','full',1.03],
 'Mohamed Salah':[11,2,'afro','black','full',.98],'Ousmane Dembélé':[10,4,'fade','black','goatee',.99],'Rodri':[16,1,'short','dark','stubble',1.04],
 'Pedri':[8,1,'short','dark','none',.97],'Florian Wirtz':[7,0,'side','light','none',.98],'Jamal Musiala':[10,3,'curly','black','none',1.01],
 'Robert Lewandowski':[9,1,'side','dark','stubble',1.02],'Raphinha':[11,2,'fade','black','goatee',.98],'Bukayo Saka':[7,5,'fade','black','none',.98],
 'Declan Rice':[41,0,'side','brown','stubble',1.03],'William Saliba':[2,5,'buzz','black','goatee',1.05],'Virgil van Dijk':[4,3,'bun','black','full',1.06],
 'Rúben Dias':[3,1,'short','dark','full',1.04],'Achraf Hakimi':[2,2,'fade','black','goatee',1],'Federico Valverde':[8,1,'side','brown','stubble',1.01],
 'Lautaro Martínez':[10,1,'fade','black','full',.97],'Nicolò Barella':[23,1,'side','brown','full',.96],'Alessandro Bastoni':[95,1,'side','dark','none',1.05],
 'Khvicha Kvaratskhelia':[7,1,'long','dark','full',1.01],'Bruno Fernandes':[8,1,'short','dark','full',.99],'Martin Ødegaard':[8,0,'side','light','none',.98],
 'Cole Palmer':[10,1,'fade','brown','none',1.03],'Phil Foden':[47,0,'fade','light','none',.96],'Alexander Isak':[9,4,'fade','black','goatee',1.05],
 'Joshua Kimmich':[6,0,'side','light','stubble',.98],'Michael Olise':[17,3,'curly','black','none',1.01],'Julián Álvarez':[19,1,'short','dark','none',.95],
 'Kenan Yıldız':[10,1,'side','brown','none',1.02],'Rafael Leão':[10,5,'braids','black','goatee',1.04],'Piotr Zieliński':[7,0,'side','brown','stubble',1],
 'Antonio Rüdiger':[22,5,'fade','black','full',1.04],'Gabriel Magalhães':[6,3,'fade','black','full',1.04],'Joško Gvardiol':[24,1,'side','dark','full',1.02],
 'Dominik Szoboszlai':[8,0,'side','brown','stubble',1.02],'Nico Williams':[10,5,'bleachtop','bleach','none',.99],'Matheus Cunha':[10,2,'fade','black','full',1.01],
 'Victor Boniface':[22,5,'fade','black','goatee',1.05],'Serhou Guirassy':[9,5,'buzz','black','full',1.03]};
const SHIRT_NUMBERS={GK:[1,1,12,13,22,31],DEF:[2,3,4,5,13,15,23,24],MID:[6,8,8,10,14,16,18,20],ATT:[7,9,9,10,11,17,19,21]};
const shirtSurname=name=>surnameOf(name).toUpperCase();
function surnameOf(name){
 const words=name.trim().split(/\s+/);
 const from=words.findIndex((w,i)=>i&&/^(van|von|de|da|dos|di|el|al|ten|der)$/i.test(w));
 return from>0?words.slice(from).join(' '):words.at(-1)||name;
}
// The loser of a haircut bet wears one of these for a whole season.
const CUTS={punk:['Różowy irokez',{tint:'#ff3f9b'}],bowl:['Od garnka',{}],tri:['Mundial 2002',{}],pigtails:['Kucyki',{}],palm:['Palma',{tint:'#35c463'}],clown:['Tęcza',{tint:'#8a4fd8'}],mullet:['Plereza',{}],monk:['Zakonnik',{}],ball:['Piłka',{}]};
const seasonNow=()=>G.phase==='retired'?G.year+1:G.year;
const cutAt=y=>G?.cuts?.find(c=>c.y===y);
// Everything needed to draw one person. The same name always gives the same look.
// extra.year picks the haircut of that season, extra.cut forces one (or none, when null).
function person(raw,extra={}){
 const name=String(raw||'').replace(/^👤 /,'').replace(/ 👤$/,'');
 const me=extra.you??(!!G?.p&&name===G.p.name),known=me?null:STAR_LOOK[name],r=seeded('wygląd|'+name);
 const one=list=>list[Math.floor(r()*list.length)];
 const other=me?null:MP.wl.find(x=>x.name===name)||G?.stars?.find(x=>x.name===name);
 const pos=extra.pos||(me?G.p.pos:other?.pos)||'ATT';
 const skin=Math.floor(r()*6),color=one(skin<2?['dark','brown','light','blond','ginger','black']:skin<3?['black','dark','brown']:['black','black','black','dark','bleach']);
 const look={skin,hair:one(HAIR_STYLES),color,beard:one(['none','none','stubble','stubble','full','goatee','mustache']),height:.95+r()*.12,
  boots:one(['#f4f6fb','#ff5a3c','#c8ff3d','#23262e','#36c5ff','#ff4fa0','#ffd23f']),band:r()<.13,captain:r()<.2&&!me&&!MP.wl.includes(other),tape:r()<.25,sleeves:r()<.22};
 let number=me?shirtNumber(G.p):one(SHIRT_NUMBERS[pos]||SHIRT_NUMBERS.ATT),surname=shirtSurname(name);
 if(known){
  const [n,s,hair,c,beard,height,label]=known;
  number=n;Object.assign(look,{skin:s,hair,color:c,beard,height,band:false});surname=label||surname;
 }
 if(!me&&!known&&cleanNumber(other?.num))number=other.num;
 if(cleanNumber(extra.num))number=extra.num;
 if(me&&G.p.age-(extra.year==null?0:Math.max(0,G.year-extra.year))>=37&&look.hair!=='bald')look.color='grey';
 const cut=extra.cut!==undefined?extra.cut:me?cutAt(extra.year??seasonNow())?.s:extra.year==null&&!known?other?.cut:null;
 if(Object.hasOwn(CUTS,cut||''))Object.assign(look,CUTS[cut][1],{hair:cut,band:false},look.color==='bleach'?{color:'dark'}:{},cut==='tri'&&skin>2?{tint:'#e6c15c'}:{});
 const club=extra.club??(me?clubOf().name:other?.club)??'';
 // Only the real captain wears the armband.
 if(me?extra.year==null&&G.phase!=='retired'&&G.captainClub===G.cid&&club===clubOf().name:other&&other.capAt!=null&&other.club===club)look.captain=true;
 return {name,pos,gk:pos==='GK',look,number,surname,club,kit:extra.kit||clubKit(club,pos==='GK')};
}
const DECADE_KIT={colors:['#14204a','#f0c75e'],pattern:'sash'};
function clubKit(club,gk){
 if(gk)return {colors:[['#1fae7a','#0d2f28'],['#f08a24','#2b1a10'],['#6a4bd8','#1c1440'],['#e9e04a','#2b2a16']][textHash(club+'|gk')%4],pattern:'sleeves'};
 const pattern=/Barcelona|Atl[eé]tico|Juventus|Inter\b|Milan/.test(club)?'stripes':/Celtic|Sporting/.test(club)?'hoops':/Paris/.test(club)?'band':
  CLUB_COLORS.some(([m])=>m.test(club))?'plain':['plain','stripes','hoops','sash','halves','sleeves'][textHash(club+'|wzór')%6];
 const colors=clubColors(club);
 return {colors,pattern,shorts:/Liverpool|Paris|Chelsea/.test(club)?colors[0]:/Milan\b/.test(club)&&!/Inter/.test(club)?'#ffffff':''};
}
function paintShirt(x,shirt,a,b,pattern,wide,cos){
 x.save();x.scale(wide,1);x.lineWidth=5;x.strokeStyle='#070b16';x.stroke(shirt);x.clip(shirt);
 x.fillStyle=a;x.fillRect(-40,-60,80,110);x.fillStyle=b;
 if(pattern==='stripes')for(let i=-2;i<=2;i++)x.fillRect(i*16-4,-60,8,110);
 if(pattern==='hoops')for(let i=0;i<5;i++)x.fillRect(-40,-44+i*20,80,9);
 if(pattern==='halves')x.fillRect(0,-60,40,110);
 if(pattern==='band')x.fillRect(-7,-60,14,110);
 if(pattern==='sash')x.fill(new Path2D(cos>0?'M-40-46-24-60 40 22 40 46Z':'M40-46 24-60-40 22-40 46Z'));
 if(pattern==='plain')x.fillRect(-40,34,80,4);
 const shade=x.createLinearGradient(-36,-40,36,20);
 shade.addColorStop(0,'#ffffff3d');shade.addColorStop(.35,'#ffffff00');shade.addColorStop(.6,'#0000');shade.addColorStop(1,'#00000075');
 x.fillStyle=shade;x.fillRect(-40,-60,80,110);x.restore();
}
// Drawn around the middle of a head
function santaHat(x){
 x.lineJoin='round';x.lineWidth=2.6;x.strokeStyle='#070b16';
 const cone=new Path2D('M-17-10Q-15-41 7-41 29-40 33-13L27-10Q23-25 17-24V-10Z');x.fillStyle='#d9192f';x.fill(cone);x.stroke(cone);
 x.fillStyle='#ff5a63';x.fill(new Path2D('M-12-18Q-9-35 5-37-4-30-5-18Z'));
 for(const [u,v,w,h] of [[24,-15,13,13],[-21,-18,42,11]]){x.fillStyle='#fffdf6';x.beginPath();x.roundRect(u,v,w,h,6);x.fill();x.stroke();}
 x.fillStyle='#c9d6e2';for(const [u,v] of [[-14,-11],[-5,-10],[5,-11],[14,-10],[31,-6]]){x.beginPath();x.arc(u,v,1.4,0,7);x.fill();}
}
// 1 is the hat of Christmas 2026, the others come from New Year's Eve.
const partyHat=(x,n)=>n>1&&typeof EA_HATS!=='undefined'&&EA_HATS[n]?EA_HATS[n](x):santaHat(x);
// turn: 0 shows the back, 1 the face. The body is a simple 3D skeleton, so it really rotates.
function drawFigure(x,who,{turn=0,step=0,walk=0,hold=0,lift=0,cheer=0,cup=null,cupAt=null,cupSize=0,sad=0,arms=null,kneel=0,face='',fingers=null,over=null,hat=0,cap=0,nod=0,legs=null}={}){
 const {look,kit:{colors:[a,b],pattern},number,surname,gk}=who,[skin,skinShade]=SKINS[look.skin],edge='#070b16';
 const angle=turn*Math.PI,cos=Math.cos(angle),sin=Math.sin(angle),mix=(p,q,k)=>p+(q-p)*k;
 const at=([X,Y,Z])=>[X*cos+Z*sin,Y,Z*cos-X*sin];
 const dark=(c,k)=>`rgb(${hexRgb(c).map(v=>v*k|0)})`;
 const line=(pts,width,color)=>{x.lineWidth=width;x.strokeStyle=color;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);
  pts.length>2?x.quadraticCurveTo(pts[1][0],pts[1][1],pts[2][0],pts[2][1]):x.lineTo(pts[1][0],pts[1][1]);x.stroke();};
 const limb=(pts,width,color,shade)=>{line(pts,width+3,edge);line(pts,width,shade);line(pts.map(([u,v])=>[u-width*.12,v]),width*.62,color);};
 const oval=(u,v,rx,ry,color)=>{x.fillStyle=color;x.beginPath();x.ellipse(u,v,Math.max(.1,rx),Math.max(.1,ry),0,0,7);x.fill();};
 const wide=Math.abs(cos)+.6*Math.abs(sin);
 x.save();x.lineCap='round';x.lineJoin='round';x.scale(look.height,look.height);
 x.translate(0,(1-look.height)*140/look.height-Math.abs(Math.sin(step*Math.PI*2))*3*walk);
 // Legs
 const leg=side=>{
  const phase=step*Math.PI*2+(side>0?Math.PI:0),swing=Math.sin(phase)*walk,up=Math.max(0,Math.cos(phase))*walk;
  const bend=(p,q)=>at(p.map((v,i)=>mix(v,q[i],kneel)));
  const hip=at([side*12,56,0]),knee=bend([side*14,95-up*5,-swing*9-3],[side*14,100,-12]),foot=bend([side*14,133-up*12,-swing*17],[side*14,104,22]),toe=bend([side*15,140-up*12,-swing*17-9],[side*14,105,34]);
  if(legs?.k){
   const [u,v,w,h]=legs.feet[side*legs.d>0?1:0],{k,d}=legs;
   knee[0]=mix(knee[0],d*u,k);knee[1]=mix(knee[1],v,k);
   foot[0]=mix(foot[0],d*w,k);foot[1]=mix(foot[1],h,k);
   toe[0]=mix(toe[0],d*w,k);toe[1]=mix(toe[1],h+3,k);
  }
  return {z:foot[2],draw(){
   if(legs?.k){limb([hip,knee],17,skin,skinShade);limb([knee,foot],17,skin,skinShade);}
   else limb([hip,knee,foot],17,skin,skinShade);
   const calf=[mix(knee[0],foot[0],.35),mix(knee[1],foot[1],.35)];
   limb([calf,foot],15.5,a,dark(a,.62));line([[calf[0]-6,calf[1]],[calf[0]+6,calf[1]]],4,b);
   oval(toe[0],toe[1],11.5,8.5,edge);oval(toe[0],toe[1]-.5,9.5,6.5,look.boots);
  }};
 };
 [leg(-1),leg(1)].sort((p,q)=>p.z-q.z).forEach(l=>l.draw());
 const shorts=new Path2D('M-27 34H27L31 78Q17 84 4 78L0 62-4 78Q-17 84-31 78Z'),shirt=new Path2D('M-15-54Q0-46 15-54L36-43 34-14 28 40Q0 47-28 40L-34-14-36-43Z');
 const shortColor=who.kit.shorts||(isLight(a)&&isLight(b)?a:b);
 x.save();x.scale(wide*.98,1);x.fillStyle=shortColor;x.fill(shorts);x.lineWidth=3;x.strokeStyle=edge;x.stroke(shorts);x.restore();
 // Arms: walking, holding the trophy at the chest, raising it, or cheering
 const arm=side=>{
  const swing=Math.sin(step*Math.PI*2+(side>0?0:Math.PI))*walk;
  let elbow=[side*41,-6,swing*7+3],hand=[side*39,25,-swing*17-4];
  const to=(e,h,k)=>{elbow=elbow.map((v,i)=>mix(v,e[i],k));hand=hand.map((v,i)=>mix(v,h[i],k));};
  to([side*43,-4,-9],[side*12,2,-29],hold);to([side*43,-68,-6],[side*15,-104,-10],lift);to([side*56,-66,-4],[side*49,-108,-6],cheer);
  if(arms)[elbow,hand]=arms[side>0?1:0].map(([X,Y,Z])=>[side*X,Y,Z]);
  const s=at([side*31,-33,0]),e=at(elbow),h=at(hand),sleeve=pattern==='sleeves'?b:a;
  // Swinging arms stay behind the shirt, so the name is readable all the way.
  return {z:(e[2]+h[2])/2-(cos>0?30*walk:0),draw(){
   limb([s,e,h],14,look.sleeves?sleeve:skin,look.sleeves?dark(sleeve,.62):skinShade);
   limb([s,[mix(s[0],e[0],.62),mix(s[1],e[1],.62)]],21,sleeve,dark(sleeve,.62));
   if(look.captain&&side<0)line([[mix(s[0],e[0],.5)-8,mix(s[1],e[1],.5)],[mix(s[0],e[0],.5)+8,mix(s[1],e[1],.5)]],6,'#ffd23f');
   if(look.tape)oval(mix(h[0],e[0],.16),mix(h[1],e[1],.16),7.5,5,'#f5f5f0');
   const big=gk?11:8.5,count=fingers?.[side>0?1:0];
   if(count!=null){
    // Raised fingers, easy to count: [how many, which way] or just how many
    const [n,way]=Array.isArray(count)?count:[count],tips=(HAND_SIGNS[n]||[[],[[0,-23]],[[-6,-22],[6,-22]],[[-9,-20],[0,-24],[9,-20]],[[-11,-17],[-4,-23],[4,-23],[11,-17]]][Math.min(4,n)]).concat(n>4?[[h[0]<0?19:-19,-3]]:[]);
    x.save();x.translate(h[0],h[1]);x.rotate(way??Math.atan2(h[0]-e[0],e[1]-h[1]));
    for(const [w,c] of [[10.5,edge],[6.6,gk?'#7dffb4':skin]]){for(const [u,v] of tips)line([[u*.35,v*.3],[u,v]],w,c);oval(0,0,w>7?11.5:9.6,w>7?11.5:9.6,c);}
    x.restore();return;
   }
   oval(h[0],h[1],big+2,big+2,edge);oval(h[0],h[1],big,big,gk?'#7dffb4':skin);
  }};
 };
 const parts=[arm(-1),arm(1)];
 if(cup){const c=at(cupAt||[0,mix(-4,-134,lift),mix(-34,-14,lift)]);parts.push({z:c[2],draw(){const size=cupSize||mix(52,78,lift);x.drawImage(cup,c[0]-size*.47,c[1]-size*.55,size*.94,size);}});}
 parts.sort((p,q)=>p.z-q.z);parts.filter(p=>p.z<0).forEach(p=>p.draw());
 // Shirt
 paintShirt(x,shirt,a,b,pattern,wide,cos);
 x.textAlign='center';x.textBaseline='middle';
 const ink=isLight(a)?'#10182b':'#ffffff',halo=isLight(a)?'#ffffffcc':'#0b1020cc';
 const print=(text,size,u,v,max)=>{x.font=`900 ${size}px system-ui,sans-serif`;x.lineWidth=size>20?5:3;x.strokeStyle=halo;x.strokeText(text,u,v,max);x.fillStyle=ink;x.fillText(text,u,v,max);};
 if(cos>.06){x.save();x.translate(15*sin,0);x.scale(cos,1);print(surname,11,0,-31,54);print(String(number),46,0,3,58);x.restore();}
 if(cos<-.06){x.save();x.translate(-15*sin,0);x.scale(-cos,1);
  x.fillStyle=skin;x.fill(new Path2D('M-9-52Q0-47 9-52L0-37Z'));
  oval(15,-25,6,7,edge);oval(15,-25,4.6,5.6,b);print(String(number),14,-14,-24,20);x.restore();}
 // Head
 x.save();x.translate(-7*nod*sin,-73+6*sad+3*nod);x.rotate(-.3*nod);
 const seen=(1-cos)/2,half=13.2*Math.min(1,seen*1.25),fx=-(14.5-half*.9)*sin,natural=HAIR[look.color],hair=look.tint||natural,bald=look.hair==='bald';
 const style=look.hair==='bleachtop'||(hat||cap)&&['palm','punk','mohawk'].includes(look.hair)?'fade':look.hair,volume=!bald&&style!=='buzz';
 const spike=(u,v,w,h,lean,color)=>{x.fillStyle=color;x.beginPath();x.moveTo(u-w,v);x.lineTo(u+lean,v-h);x.lineTo(u+w,v);x.fill();},pent=(u,v,r)=>{x.beginPath();for(let i=0;i<5;i++)x.lineTo(u+r*Math.sin(i*1.2566),v-r*Math.cos(i*1.2566));x.closePath();x.fill();};
 const curls=(r,size,from,to,n)=>{for(const [grow,paint] of [[1.8,()=>edge],[0,i=>['#ff4b5c','#ff9a3c','#ffe14d','#45d97a','#3fb6ff','#a566ff'][i%6]]])for(let i=0;i<n;i++){const w=from+(to-from)*i/(n-1);oval(Math.cos(w)*r,Math.sin(w)*r*1.05-3,size+grow,size+grow,paint(i));}};
 if(style==='clown')curls(21,10,Math.PI*.9,Math.PI*2.1,9);
 if(style==='mullet'){x.fillStyle=edge;x.beginPath();x.roundRect(-20,-10,40,38,9);x.fill();x.fillStyle=hair;x.beginPath();x.roundRect(-18,-10,36,36,8);x.fill();}
 if(style==='punk')for(const [grow,color] of [[2.2,edge],[0,hair]])for(let i=0;i<5;i++){const w=(i-2)*5;spike(w*.8,-9+grow,5.5+grow,32-Math.abs(i-2)*4+grow,w*.55,color);}
 if(style==='palm'){const leaf=(k,color)=>{for(let i=0;i<7;i++){const d=(i-3)/3;line([[0,-28],[d*17,-60+Math.abs(d)*9],[d*33,-42+Math.abs(d)*20]],k,color);}};line([[0,-14],[0,-30]],12,edge);leaf(8.5,edge);line([[0,-14],[0,-30]],8.5,'#9a6a3c');leaf(5,hair);line([[-5,-20],[5,-20]],5,'#ff4fa0');}
 if(style==='pigtails')for(const d of [-1,1]){const u=d*(15*Math.abs(cos)+4);line([[u,-9],[u+d*13,-14],[u+d*13,12]],13,edge);line([[u,-9],[u+d*13,-14],[u+d*13,12]],9.5,hair);oval(u+d*3,-10,4.5,4.5,'#ff4fa0');}
 if(style==='monk')for(const d of [-1,1]){oval(d*15*Math.abs(cos),-2,6.6,9,edge);oval(d*15*Math.abs(cos),-2,5,7.5,hair);}
 if(style==='afro'){oval(0,-7,25,23,edge);oval(0,-7,23,21,hair);}
 if(style==='long'){x.fillStyle=edge;x.beginPath();x.roundRect(-20,-16,40,40,14);x.fill();x.fillStyle=hair;x.beginPath();x.roundRect(-18,-14,36,36,12);x.fill();}
 const bun=at([0,0,17]);if(style==='bun'&&bun[2]<0)oval(bun[0],-10,7.5,7.5,hair);
 oval(0,0,17.5,20.5,edge);x.fillStyle=edge;x.fillRect(-9,13,18,12);x.fillStyle=skinShade;x.fillRect(-7,13,14,11);
 oval(-15.5*Math.abs(cos)-1,2,3.4,5.5,skin);oval(15.5*Math.abs(cos)+1,2,3.4,5.5,skin);
 if(style==='curly')for(let i=0;i<7;i++){const t=Math.PI*(1.03+i*.157);oval(Math.cos(t)*13,Math.sin(t)*15-2,7.5,7.5,edge);oval(Math.cos(t)*13,Math.sin(t)*15-2,6.2,6.2,hair);}
 if(style==='mohawk'){const w=6*Math.abs(cos)+13*Math.abs(sin);x.fillStyle=edge;x.beginPath();x.roundRect(-w-1.5,-28,w*2+3,18,6);x.fill();x.fillStyle=hair;x.beginPath();x.roundRect(-w,-26.5,w*2,18,5);x.fill();}
 oval(0,0,15,18,skin);
 x.save();x.beginPath();x.ellipse(0,0,15.2,18.2,0,0,7);x.clip();
 if(!bald){
  const thin=['buzz','fade','mohawk','punk','tri'].includes(style);
  if(style==='monk'){x.fillStyle=hair;x.fillRect(-16,-8,32,17);}
  else if(style==='ball'){x.fillStyle='#fbfcf8';x.fillRect(-16,-19,32,28);x.fillStyle='#14181f';pent(0,-13,4.6);pent(-12.5,-8,4.2);pent(12.5,-8,4.2);if(half<8){pent(-6,1,4.4);pent(6,1,4.4);}}
  else{x.globalAlpha=thin?(style==='tri'?.3:.55):1;x.fillStyle=style==='punk'?natural:hair;x.fillRect(-16,-19,32,thin?25:28);x.globalAlpha=1;}
  if(style==='clown'&&half<8)for(let i=0;i<9;i++)oval(-10+i%3*10,-13+(i/3|0)*9,6.5,6,['#3fb6ff','#ff9a3c','#45d97a','#ff4b5c','#a566ff','#ffe14d'][i%6]);
  if(style==='fade')x.fillRect(-16,-19,32,11);
  if(half>1){x.fillStyle=skin;x.beginPath();x.ellipse(fx,7,half,17,0,0,7);x.fill();
   if(style==='side')x.fill(new Path2D(`M${fx-half} 2L${fx-half*.8}-9L${fx+half*.5}-6L${fx+half} 2Z`));}
  if(style==='tri'&&half>5){x.fillStyle=hair;x.fill(new Path2D(`M${fx-9*half/13}-15Q${fx}-22 ${fx+9*half/13}-15Q${fx+8*half/13}-7 ${fx}-4Q${fx-8*half/13}-7 ${fx-9*half/13}-15Z`));}
  if(style==='monk'){x.fillStyle='#ffffff55';x.beginPath();x.ellipse(-5,-13,6,3,-.4,0,7);x.fill();}
  if(style==='braids'){x.strokeStyle='#00000066';x.lineWidth=1.4;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(i*6,-19);x.lineTo(i*6.5,half>9?-9:10);x.stroke();}}
 }else{x.fillStyle='#ffffff38';x.beginPath();x.ellipse(-5,-11,6,3.5,-.5,0,7);x.fill();}
 if(half>5){
  x.save();x.translate(fx,0);x.scale(half/13.2,1);x.globalAlpha=Math.min(1,(seen-.4)*4);
  const beard=bald?HAIR.dark:look.color==='bleach'?HAIR.black:natural;
  if(look.beard==='full'||look.beard==='stubble'){x.save();x.globalAlpha*=look.beard==='full'?.95:.3;x.fillStyle=beard;x.fill(new Path2D('M-15 3Q-10 7-7 5Q0 2 7 5Q10 7 15 3V20H-15Z'));x.restore();}
  if(look.beard==='goatee')oval(0,14,5,4.5,beard);
  if(look.beard==='mustache'||look.beard==='goatee')line([[-5,6.5],[0,4.8],[5,6.5]],2.4,beard);
  oval(-5.5,-1,2.7,2.2,'#fff');oval(5.5,-1,2.7,2.2,'#fff');oval(-5.3,-1,1.4,1.7,'#20140f');oval(5.3,-1,1.4,1.7,'#20140f');
  line([[-8.5,-5],[-5.5,-6.4],[-3,-5]],1.8,beard);line([[3,-5],[5.5,-6.4],[8.5,-5]],1.8,beard);
  line([[0,0],[1.3,3],[-.6,3.6]],1.3,skinShade);
  if(face==='calm'){oval(-5.5,-1,3.2,2.8,skin);oval(5.5,-1,3.2,2.8,skin);line([[-8.3,-1.4],[-5.5,1.2],[-2.8,-1.4]],1.6,'#20140f');line([[2.8,-1.4],[5.5,1.2],[8.3,-1.4]],1.6,'#20140f');}
  if(face==='wink'){oval(5.5,-1,3.2,2.8,skin);line([[2.8,-.4],[5.5,-2.6],[8.3,-.4]],1.7,'#20140f');}
  if(face==='shout'){oval(0,10,6,7,'#3d1012');oval(0,14.2,3.8,2.6,'#e2606a');x.fillStyle='#fff';x.beginPath();x.roundRect(-4,4,8,2.6,1);x.fill();line([[-9,-7.5],[-3,-4]],2.4,beard);line([[9,-7.5],[3,-4]],2.4,beard);}
  else if(face==='tongue'){oval(0,9.5,5.6,5,'#3d1012');x.fillStyle='#f0708a';x.beginPath();x.roundRect(-3.4,9,6.8,9.5,3.4);x.fill();line([[0,10],[0,15]],1,'#b3405a');}
  else if(face==='smirk'){line([[-3.4,10.4],[1.6,11],[5.8,7.2]],2,'#7c2f2b');for(const u of [-5.5,5.5]){x.fillStyle=skin;x.fillRect(u-3.2,-3.8,6.4,2.2);line([[u-3,-1.7],[u+3,-1.7]],1.3,'#20140f');}}
  else if(face==='firm')line([[-4,9.6],[0,9],[4.4,9.2]],2,'#7c2f2b');
  else if(sad>.5)line([[-4.5,11.5],[0,7.5],[4.5,11.5]],2.2,'#7c2f2b');
  else{x.fillStyle='#7c2f2b';x.fill(new Path2D('M-5.2 8Q0 9.4 5.2 8Q3.5 13 0 13Q-3.5 13-5.2 8Z'));x.fillStyle='#fff';x.fill(new Path2D('M-4.3 8.4Q0 9.6 4.3 8.4L3.5 10H-3.5Z'));}
  x.restore();
 }
 x.restore();
 if(volume&&!['afro','curly','mohawk','braids','punk','tri','clown','monk','ball','bowl'].includes(style)){
  x.fillStyle=hair;x.fill(new Path2D(style==='side'?'M-16-6Q-20-23-3-22Q15-23 16.5-7Q9-14-2-12Q-10-11-16-6Z':'M-15.5-7Q-17-21 0-21Q17-21 15.5-7Q9-13 0-13Q-9-13-15.5-7Z'));
 }
 if(style==='bowl'){const cap=new Path2D(cos<.3?'M-18 5V-6Q-18-25 0-25Q18-25 18-6V4H13V-8H-13V4Z':'M-18 8V-6Q-18-25 0-25Q18-25 18-6V8Z');x.lineWidth=3;x.strokeStyle=edge;x.stroke(cap);x.fillStyle=hair;x.fill(cap);x.fillStyle='#ffffff30';x.beginPath();x.ellipse(-6,-17,7,3,-.4,0,7);x.fill();}
 if(style==='mullet'&&cos>.35){x.fillStyle=hair;x.beginPath();x.roundRect(-16,-6,32,32,7);x.fill();}
 if(style==='long'&&cos>0){x.globalAlpha=cos;x.fillStyle=hair;x.beginPath();x.roundRect(-16,-12,32,34,11);x.fill();x.globalAlpha=1;}
 if(style==='bun'&&bun[2]>=0){oval(bun[0],-8,8.5,8.5,edge);oval(bun[0],-8,7,7,hair);}
 if(look.band&&!bald&&!hat)line([[-15,-8],[0,-10.5],[15,-8]],4,b);
 if(hat)partyHat(x,hat);
 x.restore();
 over?.(x);
 parts.filter(p=>p.z>=0).forEach(p=>p.draw());
 x.restore();
}
// The ball of the decade: golden wings, a ring, a crown and a base with jewels.
function superBallArt(){
 const c=document.createElement('canvas');c.width=564;c.height=600;const x=c.getContext('2d'),TAU=Math.PI*2;x.scale(2,2);x.lineJoin='round';
 const gold=(v0,v1)=>{const g=x.createLinearGradient(0,v0,0,v1);g.addColorStop(0,'#fffbe0');g.addColorStop(.35,'#ffd65a');g.addColorStop(1,'#9a5f08');return g;},put=(p,fill,w=4)=>{x.strokeStyle='#3a2408';x.lineWidth=w;x.stroke(p);x.fillStyle=fill;x.fill(p);};
 for(const d of [-1,1]){x.save();x.translate(141,0);x.scale(d,1);
  for(let i=0;i<5;i++){const v=92+i*19,w=128-i*13,p=new Path2D(`M58 ${v+34}Q${w*.8} ${v+22} ${w} ${v-34+i*7}Q${w+4} ${v+16} ${w*.72} ${v+36}Q${w*.6} ${v+46} 54 ${v+48}Z`);put(p,gold(v-34,v+48),3.5);}x.restore();}
 put(new Path2D('M106 236H176L186 262H96Z'),gold(230,262));put(new Path2D('M84 262H198L206 294H76Z'),'#3b1f86');x.fillStyle='#ffd65a';x.fillRect(84,262,114,5);x.fillRect(78,287,126,5);
 for(const [u,col] of [[108,'#ff5f8f'],[141,'#e9fbff'],[174,'#5fe0ff']]){const p=new Path2D(`M${u} 269l8 8-8 8-8-8Z`);put(p,col,2);}
 const g=x.createRadialGradient(114,124,6,141,156,92);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#ffe27a');g.addColorStop(.75,'#e0a01c');g.addColorStop(1,'#8a5206');
 const ball=new Path2D();ball.arc(141,156,80,0,TAU);put(ball,g,5);
 x.save();x.translate(47,72);x.strokeStyle='#7a4a08';x.lineWidth=3.5;x.stroke(new Path2D('M94 58 120 77 110 107H78L68 77ZM94 58V24M120 77 153 66M110 107 131 135M78 107 57 135M68 77 35 66M60 14 94 24 128 14M168 66 153 66 160 112M20 66 35 66 28 112M104 160 131 135 156 128M84 160 57 135 32 128'));x.restore();
 x.save();x.beginPath();x.rect(0,162,282,80);x.clip();for(const [w,col] of [[13,'#3a2408'],[8,'#ffe9a0']]){x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.ellipse(141,162,100,24,0,0,TAU);x.stroke();}x.restore();
 put(new Path2D('M100 78 90 28 120 50 141 14 162 50 192 28 182 78Q141 90 100 78Z'),gold(14,82));for(const [u,v,col] of [[90,26,'#ff5f8f'],[141,12,'#e9fbff'],[192,26,'#5fe0ff']]){const p=new Path2D();p.arc(u,v,7,0,TAU);put(p,col,2.5);}
 x.fillStyle='#ffffff';for(const [u,v,r] of [[108,118,15],[186,196,9]]){x.beginPath();for(let i=0;i<8;i++){const w=i/8*TAU,q=i%2?r*.22:r;x.lineTo(u+Math.cos(w)*q,v+Math.sin(w)*q);}x.fill();}
 return c;
}
// A plain drawn ball, ready at once, because photos cannot wait for an image to load.
function goldBall(){
 const c=document.createElement('canvas');c.width=188;c.height=200;const x=c.getContext('2d'),g=x.createRadialGradient(72,62,8,94,86,84);
 g.addColorStop(0,'#fffbe0');g.addColorStop(.35,'#ffd65a');g.addColorStop(1,'#a56a0c');x.fillStyle='#3a2408';x.fillRect(62,164,64,34);x.fillStyle='#ffd65a';x.fillRect(56,160,76,7);
 x.fillStyle=g;x.beginPath();x.arc(94,84,78,0,7);x.fill();x.strokeStyle='#6d440a';x.lineWidth=4;x.stroke();x.lineWidth=3.5;
 x.stroke(new Path2D('M94 58 120 77 110 107H78L68 77ZM94 58V24M120 77 153 66M110 107 131 135M78 107 57 135M68 77 35 66M60 14 94 24 128 14M168 66 153 66 160 112M20 66 35 66 28 112M104 160 131 135 156 128M84 160 57 135 32 128'));
 return c;
}
function playerPhoto(who,shot='face'){
 const key=[shot,who.name,who.number,who.club,who.look.color,who.look.hair,who.look.beard,who.kit.colors].join('|');
 if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');
 if(!x)return '';
 const face=shot==='face';cv.width=face?112:360;cv.height=face?112:270;
 const [a]=who.kit.colors,g=x.createLinearGradient(0,0,0,cv.height),glow=clubGlow(who.kit.colors);
 g.addColorStop(0,`rgb(${glow.map(v=>v*.45+20|0)})`);g.addColorStop(1,'#0a1220');x.fillStyle=g;x.fillRect(0,0,cv.width,cv.height);
 if(face){const tall=['palm','punk','clown'].includes(who.look.hair);x.translate(56,tall?140:150);x.scale(tall?1.02:1.32,tall?1.02:1.32);drawFigure(x,who,{turn:1});}
 else{
  // A stand full of people, floodlights and the player in front of it.
  const r=seeded('zdjęcie|'+who.name);
  for(let i=0;i<520;i++){x.fillStyle=`rgba(${r()<.3?hexRgb(a).join():'225,230,240'},${.12+r()*.3})`;x.beginPath();x.arc(r()*360,20+r()*125,2+r()*2.4,0,7);x.fill();}
  [[60,18],[300,18]].forEach(([u,v])=>{const l=x.createRadialGradient(u,v,0,u,v,90);l.addColorStop(0,'#fffbe6cc');l.addColorStop(1,'#fffbe600');x.fillStyle=l;x.fillRect(0,0,360,150);});
  x.fillStyle='#1c6b47';x.fillRect(0,168,360,102);x.fillStyle='#ffffff55';x.fillRect(0,178,360,3);
  if(shot==='gold'){const l=x.createRadialGradient(180,60,0,180,60,170);l.addColorStop(0,'#ffe9a8cc');l.addColorStop(1,'#ffe9a800');x.fillStyle=l;x.fillRect(0,0,360,270);x.translate(180,212);x.scale(1.08,1.08);drawFigure(x,who,{turn:1,lift:1,cup:goldBall()});}
  else{x.translate(180,200);x.scale(1.2,1.2);drawFigure(x,who,shot==='back'?{turn:0}:{turn:1,cheer:1});if(shot==='crown'){x.translate(0,headTop(who));drawCrown(x);}}
 }
 const url=cv.toDataURL('image/jpeg',.86);PHOTOS.set(key,url);return url;
}
const photoTag=(who,shot,alt='')=>{const url=playerPhoto(who,shot);return url?`<img src="${url}" alt="${esc(alt)}">`:'';};

// Runs one drawn story: full speed until it is told, then calmer, and it stops with its canvas.
function playScene(canvas,{setup,paint,end,images=[]}){
 const x=canvas.getContext?.('2d');if(!x)return;
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let size='';
 const frame=t=>{
  const ratio=Math.min(1.6,window.devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(size!==W+'x'+H){size=W+'x'+H;canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);setup(W,H,ratio);}
  x.setTransform(ratio,0,0,ratio,0,0);x.clearRect(0,0,W,H);paint(x,t,W,H);
 };
 if(still){const draw=()=>frame(end);draw();images.forEach(i=>i.onload=draw);return;}
 let start=null,last=0;
 const loop=now=>{if(!canvas.isConnected)return;start??=now;const t=(now-start)/1000;if(t<end+3||now-last>32){last=now;frame(t);}requestAnimationFrame(loop);};
 requestAnimationFrame(loop);
}
const easeIn=(t,from,to)=>{const k=clamp((t-from)/(to-from),0,1);return k*k*(3-2*k);},blend=(p,q,k)=>p+(q-p)*k;
function layer(W,H,ratio){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*ratio));c.height=Math.max(1,Math.round(H*ratio));const q=c.getContext('2d');q.scale(ratio,ratio);return [c,q];}
// People who only stand and clap are drawn once per pose, so a full stage stays smooth on a phone.
const SPRITE={w:150,h:285,x:75,y:128};
function figureSprite(who,pose,scale){const [c,q]=layer(SPRITE.w,SPRITE.h,scale);q.translate(SPRITE.x,SPRITE.y);drawFigure(q,who,pose);return c;}
const putSprite=(x,c,u,ground,s)=>x.drawImage(c,u-SPRITE.x*s,ground-(SPRITE.y+142)*s,SPRITE.w*s,SPRITE.h*s);
const guest=(name,colors)=>({...person(name,{you:false,kit:{colors,pattern:'plain'}}),surname:'',number:''});
const bitsOf=(rnd,n)=>Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd()]);
function paintConfetti(x,bits,t,W,H,colors){
 bits.forEach(([u,v,p,q],i)=>{x.save();x.globalAlpha=clamp(t*2,0,1);x.translate(u*W+Math.sin(t*1.6+p*9)*14,((v+t*(.12+p*.16))%1.15)*H-10);x.rotate(t*(1+p*3)+q*6);x.fillStyle=colors[i%colors.length];x.fillRect(-4,-2,8,4*Math.abs(Math.cos(t*4+p*8))+1);x.restore();});
}


// ===== POTRÓJNA KORONA: nocna parada z trzema pucharami =====
// One row of fans in three poses: calm, hands apart, hands together.
function fanRow(W,k,ratio,r,[a,b],back=false){
 const high=k*8.4,people=[],one=list=>list[Math.floor(r()*list.length)];
 for(let u=-k+r()*k;u<W+k;u+=k*3.05)people.push([u+r()*k*.6,r()<.5?a:r()<.55?b:one(['#e4e8ef','#26324d','#c9b48a']),one(SKINS)[0],one(Object.values(HAIR))]);
 return {k,high,art:[0,1,2].map(pose=>{
  const [c,f]=layer(W,high,ratio);f.lineCap='round';
  people.forEach(([u,shirt,skin,hair])=>{const y=high-k*4.1;
   if(pose){f.strokeStyle=skin;f.lineWidth=k*.62;for(const d of [-1,1]){f.beginPath();f.moveTo(u+d*k*1.05,y+k*.5);f.quadraticCurveTo(u+d*k*1.9,y-k*1.4,u+d*k*(pose===1?1.25:.22),y-k*3);f.stroke();}}
   f.fillStyle=shirt;f.beginPath();f.roundRect(u-k*1.2,y,k*2.4,k*4.4,k*.8);f.fill();f.fillStyle=hair;f.beginPath();f.arc(u,y-k*1.12,k*.98,0,7);f.fill();
   if(!back){f.fillStyle=skin;f.beginPath();f.arc(u,y-k*.88,k*.84,0,7);f.fill();}});
  return c;})};
}
function drawCrown(x){
 const g=x.createLinearGradient(-24,-26,24,8);g.addColorStop(0,'#fff6c4');g.addColorStop(.5,'#ffc93f');g.addColorStop(1,'#b87710');
 x.lineJoin='round';x.lineWidth=2.5;x.strokeStyle='#5d3a06';x.fillStyle=g;const shape=new Path2D('M-19 7-25-19-11-8 0-27 11-8 25-19 19 7Q0 13-19 7Z');x.fill(shape);x.stroke(shape);
 [[-25,-20,'#ff5a6b'],[0,-29,'#7df0ff'],[25,-20,'#ff5a6b'],[-9,1,'#4fe08d'],[0,2,'#ff5a6b'],[9,1,'#4fe08d']].forEach(([u,v,c])=>{x.fillStyle=c;x.beginPath();x.arc(u,v,3.1,0,7);x.fill();x.lineWidth=1;x.stroke();});
}
// The top of the head inside a drawing made by drawFigure.
const headTop=who=>who.look.height*-88+(1-who.look.height)*140;
const TRIPLE_TIMES={bus:2.3,cups:[2.7,3.6,4.6],lower:5.7,crown:6.7};
function tripleStage(canvas,{who,mates,trophies}){
 const TAU=Math.PI*2,T=TRIPLE_TIMES,[a,b]=who.kit.colors,rnd=seeded('korona|'+who.name+who.club),cups=trophies.map(cupImage),confetti=bitsOf(rnd,80),bursts=bitsOf(rnd,7);
 let scenery=null,rows=[];
 const setup=(W,H,ratio)=>{
  const r=seeded('noc|'+who.club);let q;[scenery,q]=layer(W,H,ratio);
  const sky=q.createLinearGradient(0,0,0,H*.75);sky.addColorStop(0,'#070a24');sky.addColorStop(.6,'#2b2560');sky.addColorStop(1,'#8a4a6a');q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){q.fillStyle=`rgba(255,255,255,${.2+r()*.6})`;q.fillRect(r()*W,r()*H*.4,1.5,1.5);}
  for(let layerNo=0;layerNo<2;layerNo++)for(let u=-10;u<W;){
   const w=W*(.1+r()*.1),h=H*((layerNo?.2:.34)+r()*.16),y=H*.76-h;q.fillStyle=layerNo?'#141233':'#201d49';q.fillRect(u,y,w,h);
   for(let v=y+8;v<H*.72;v+=11)for(let p=u+5;p<u+w-6;p+=9)if(r()<.42){q.fillStyle=r()<.8?'#ffd98a':'#9fd4ff';q.fillRect(p,v,4,5);}
   u+=w+2;}
  const road=q.createLinearGradient(0,H*.74,0,H);road.addColorStop(0,'#2a2940');road.addColorStop(1,'#14131f');q.fillStyle=road;q.fillRect(0,H*.74,W,H*.26);
  rows=[.016,.021,.027].map((k,i)=>({...fanRow(W,H*k,ratio,r,[a,b],true),base:H*(.965+i*.05)}));
 };
 const paint=(x,t,W,H)=>{
  const s=H/500,deck=H*.585+Math.sin(t*8)*(t<T.bus?1.6:.5),bw=W*.9,left=blend(W*1.1,(W-bw)/2,easeIn(t,0,T.bus)),mid=left+bw/2,crowned=easeIn(t,T.lower,T.crown);
  x.drawImage(scenery,0,0,W,H);
  // Fireworks, the big ones only after the crown
  x.globalCompositeOperation='lighter';x.lineCap='round';
  bursts.forEach(([u,v,p,q],i)=>{const from=i<2?1+i*1.3:T.crown-.1+(i-2)*.33,age=t<from?-1:(t-from)%(2.2+p)/1.5;if(age<0||age>1)return;
   const cx=W*(.08+u*.84),cy=H*(.07+v*.25),R=H*(.1+q*.09)*(1-Math.pow(1-age,3)),color=['255,214,120','255,120,140','130,225,255','170,255,170'][i%4];
   for(let j=0;j<22;j++){const w=j/22*TAU,c=Math.cos(w),d=Math.sin(w);x.strokeStyle=`rgba(${color},${(1-age)*.95})`;x.lineWidth=2.2;x.beginPath();x.moveTo(cx+c*R*.72,cy+d*R*.72+age*age*18);x.lineTo(cx+c*R,cy+d*R+age*age*22);x.stroke();}});
  x.globalCompositeOperation='source-over';
  // The team on the open top deck, the rail hides their legs
  const fan=(p,u,size,pose,crown)=>{x.save();x.beginPath();x.rect(0,0,W,deck+6);x.clip();x.translate(u,deck-38*size-Math.abs(Math.sin(t*4+u))*3);x.scale(size,size);drawFigure(x,p,pose);if(crown){x.globalAlpha=Math.min(1,crown*3);x.translate(0,headTop(p)-(1-crown)*190);x.scale(1+.6*(1-crown),1+.6*(1-crown));drawCrown(x);}x.restore();};
  const up=i=>easeIn(t,T.cups[i],T.cups[i]+.6),cup=i=>cups[i].naturalWidth?cups[i]:null;
  [[mates[2],-2],[mates[3],2]].forEach(([p,k])=>p&&fan(p,mid+k*bw*.2,s*.9,{turn:1,cheer:.7+.3*Math.sin(t*5+k)}));
  [[mates[0],-1,0],[mates[1],1,1]].forEach(([p,k,i])=>p&&fan(p,mid+k*bw*.215,s*.95,{turn:1,hold:1-up(i),lift:up(i),cup:cup(i)}));
  const high=up(2)*(1-easeIn(t,T.lower-.5,T.lower));fan(who,mid,s*1.08,{turn:1,hold:1-high,lift:high,cup:cup(2)},crowned);
  if(crowned>.95){const g=x.createRadialGradient(mid,deck-130*s,0,mid,deck-130*s,130*s);g.addColorStop(0,'#ffe9a855');g.addColorStop(1,'#ffe9a800');x.fillStyle=g;x.fillRect(0,0,W,deck);}
  // Bus
  x.fillStyle=a;x.beginPath();x.roundRect(left,deck,bw,H*.27,16);x.fill();x.fillStyle=b;x.fillRect(left,deck+H*.018,bw,H*.014);
  x.fillStyle='#ffe9b0';for(let i=0;i<5;i++)x.fillRect(left+bw*(.045+i*.187),deck+H*.15,bw*.162,H*.066);
  x.fillStyle=isLight(a)?'#10182b':'#fff';x.textAlign='center';x.textBaseline='middle';x.font=`900 ${Math.min(H*.062,bw*.075)}px "Arial Black",system-ui,sans-serif`;x.fillText('POTRÓJNA KORONA',mid,deck+H*.092,bw*.9);
  for(const u of [.2,.8]){x.fillStyle='#0b0b12';x.beginPath();x.arc(left+bw*u,deck+H*.27,H*.045,0,TAU);x.fill();x.fillStyle='#a8adb8';x.beginPath();x.arc(left+bw*u,deck+H*.27,H*.018,0,TAU);x.fill();}
  rows.forEach((r,row)=>{for(let c=0;c<8;c++){const art=r.art[1+Math.floor(t*6+c*.7+row)%2],w=art.width/8;x.drawImage(art,c*w,0,w,art.height,c*W/8,r.base-r.high+r.k*2-Math.abs(Math.sin(t*5+c+row))*r.k*.7,W/8+.6,r.high);}});
  if(t>T.crown)paintConfetti(x,confetti,t-T.crown,W,H,['#ffd766',a,b]);
  const flash=t>T.crown-.1?Math.exp(-Math.abs(t-T.crown)*6)*.6:0;if(flash>.01){x.fillStyle=`rgba(255,246,214,${flash})`;x.fillRect(0,0,W,H);}
 };
 playScene(canvas,{setup,paint,end:T.crown+1.2,images:cups});
}
function tripleScene(s){
 const mates=s.mates.map(m=>person(m.name,{you:false,pos:m.pos,club:s.club}));
 return {t:'Potrójna korona!',sub:`<b>${esc(s.club)}</b> wygrywa ligę, puchar kraju i Ligę Mistrzów w jednym sezonie. Miasto nie idzie dziś spać.`,scene:{type:'triple',who:selfPerson(s.club),mates,trophies:s.trophies,button:'Do złotej księgi'}};
}
function triplePage(s,tilt=0){
 return `<figure class="polaroid night" style="--tilt:${tilt}deg">${photoTag(person(G.p.name,{you:true,year:s.y,pos:G.p.pos,club:s.club}),'crown','Potrójna korona')}<div class=threeCups>${s.trophies.map(t=>`<div>${trophyArt(t)}</div>`).join('')}</div><figcaption><small>👑 Potrójna korona · ${sy(s.y)}</small><b>${esc(s.club)}</b><span>Mistrzostwo, puchar kraju i Liga Mistrzów w jednym sezonie.</span></figcaption></figure>`;
}

// ===== NAGRODY SEZONU: każda pozycja ma swój wyścig =====
const raceValue=(r,v)=>r.decimals?v.toFixed(2).replace('.',','):v;
function raceCard(r,y){
 if(!r)return '';
 return `<section class="card galaResults raceCard"><h3>${r.i} ${esc(r.t)}</h3>${r.rows.map((x,i)=>`<div class="${x.you?'mine':x.fr?'palRow':''}"><b>${i+1}.</b><div>${x.fr?'👤 ':''}${esc(x.name)}<small>${esc(x.club)}</small></div><b>${raceValue(r,x.v)}</b></div>`).join('')}<p class=mut>${capital(r.unit)} w lidze · ${sy(y)}</p></section>`;
}
function raceWindow(c){
 const r=c.race,order=[r.rows[1],r.rows[0],r.rows[2]];
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx raceBox"><small>Gala ligi · ${sy(c.y)}</small>${trophyArt(r.t,r.i)}<h2>${esc(r.t.split(' — ')[0])}!</h2><p>${esc(r.t.split(' — ')[1])}</p>
 <div class=podium>${order.map((x,i)=>`<div class="${x.you?'mine':''}">${photoTag(person(x.name,{you:!!x.you,pos:G.p.pos,club:x.club}),'face')}<b>${esc(shirtSurname(x.name))}</b><i>${raceValue(r,x.v)}</i><u>${[2,1,3][i]}</u></div>`).join('')}</div>
 <p class=mut>${capital(r.unit)} w lidze</p><button class=btn data-a=cel>Odbieram nagrodę</button></div></div>`;
}

// ===== POŻEGNANIE: minuta z numerem, szpaler i pamiątki =====
const TRIBUTE_TIMES={board:2.5,stand:2.7,walk:7.4,bow:10.2},honourMinute=()=>Math.min(88,shirtNumber(G.p));
function tributeStage(canvas,{who,friends,rivals,number,onPart}){
 const TAU=Math.PI*2,T=TRIBUTE_TIMES,[a,b]=who.kit.colors,ink=isLight(a)?'#10182b':'#ffffff',rnd=seeded('szpaler|'+who.name),confetti=bitsOf(rnd,80),phones=bitsOf(rnd,46);
 const official=guest('Sędzia techniczny',['#e8d92f','#14161d']),per=7,cols=10,stands=6;
 let scenery=null,rows=[],line=[],ring=[],part=-1;
 const setup=(W,H,ratio)=>{
  const unit=H/470;let q;[scenery,q]=layer(W,H,ratio);
  const sky=q.createLinearGradient(0,0,0,H*.5);sky.addColorStop(0,'#04081a');sky.addColorStop(1,'#1b2b4d');q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(let r=0;r<stands;r++){q.fillStyle=r%2?'#16203a':'#121a30';q.fillRect(0,H*(.17+r*.062),W,H*.062+1);}
  q.fillStyle='#1b2540';q.beginPath();q.moveTo(0,0);q.lineTo(W,0);q.lineTo(W,H*.105);q.quadraticCurveTo(W/2,H*.05,0,H*.105);q.fill();
  for(const u of [.06,.2,.8,.94]){const g=q.createRadialGradient(W*u,H*.07,0,W*u,H*.07,W*.2);g.addColorStop(0,'#fffdf0');g.addColorStop(.12,'#fff8d8aa');g.addColorStop(1,'#fff8d800');q.fillStyle=g;q.fillRect(0,0,W,H*.5);}
  const grass=q.createLinearGradient(0,H*.58,0,H);grass.addColorStop(0,'#1d6d45');grass.addColorStop(1,'#37a868');q.fillStyle=grass;q.fillRect(0,H*.58,W,H*.42);
  for(let i=0;i<4;i++){q.fillStyle='#ffffff10';q.fillRect(0,H*(.61+i*.105),W,H*.046);}
  q.strokeStyle='#ffffff66';q.lineWidth=2;q.beginPath();q.ellipse(W/2,H*.86,W*.47,H*.1,0,0,TAU);q.stroke();
  const r=seeded('trybuna|'+who.club);
  rows=Array.from({length:stands},(_,row)=>({...fanRow(W,H*(.0125+row*.0016),ratio,r,[a,b]),base:H*(.228+row*.062)}));
  const spot=(p,side,i)=>{const k=i/(per-1),size=unit*blend(.44,.98,k),turn=side<0?1.32:.68;
   return {side,size,ground:H*blend(.645,.945,k),u:W/2+side*Math.min(W*.42,W*blend(.13,.385,k)),art:[{hold:.5},{hold:1}].map(o=>figureSprite(p,{turn,...o},size*ratio))};};
  line=[...friends.slice(0,per).map((p,i)=>spot(p,-1,i)),...rivals.slice(0,per).map((p,i)=>spot(p,1,i))];
  const everyone=friends.flatMap((p,i)=>rivals[i]?[p,rivals[i]]:[p]);
  ring=[[.14,.9,.82,1],[.33,.9,.82,1],[.5,.9,.82,1],[.67,.9,.82,1],[.86,.9,.82,1],[.03,1.13,1.08,0],[.28,1.13,1.08,0],[.72,1.13,1.08,0],[.97,1.13,1.08,0]].flatMap(([u,ground,size,turn],i)=>everyone[i]?
   [{front:!turn,u:W*u,ground:H*ground,size:unit*size,art:[{cheer:1},{lift:.8}].map(o=>figureSprite(everyone[i],{turn,...o},unit*size*ratio))}]:[]);
 };
 const crowd=(x,t,W)=>rows.forEach((r,row)=>{
  for(let c=0;c<cols;c++){
   const from=T.stand+c*.11+row*.07,up=easeIn(t,from,from+.5),pose=up<.5?0:1+Math.floor(t*6.5+c*.7+row*.5)%2,art=r.art[pose],w=art.width/cols;
   x.drawImage(art,c*w,0,w,art.height,c*W/cols,r.base-r.high+r.k*3.1*(1-up)+r.k*2.1-(up>.9?Math.abs(Math.sin(t*5+c+row))*r.k*.35:0),W/cols+.6,r.high);
  }
  x.fillStyle='#0a1122';x.fillRect(0,r.base+r.k*2.1,W,2);});
 const banner=(x,t,W,H)=>{
  const open=easeIn(t,3.6,4.9);if(!open)return;
  const w=Math.min(W*.5,H*.42),left=(W-w)/2,top=H*.055;
  x.save();x.beginPath();x.rect(left-6,top-4,w+12,H*.3*open+8);x.clip();x.fillStyle=a;x.fillRect(left,top,w,H*.3);x.strokeStyle=b;x.lineWidth=5;x.strokeRect(left+5,top+5,w-10,H*.3-10);
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font=`900 ${H*.155}px "Arial Black",system-ui,sans-serif`;x.fillText(number,W/2,top+H*.165);
  x.font=`900 ${Math.min(H*.034,w*.8/who.surname.length*1.5)}px system-ui,sans-serif`;x.fillText(who.surname,W/2,top+H*.055,w*.84);x.font=`800 ${H*.024}px system-ui,sans-serif`;x.fillText('DZIĘKUJEMY',W/2,top+H*.265);x.restore();
 };
 const shadow=(x,u,ground,size)=>{x.fillStyle='#0004';x.beginPath();x.ellipse(u,ground,40*size,7*size,0,0,TAU);x.fill();};
 const paint=(x,t,W,H)=>{
  const unit=H/470,now=t<T.board?0:t<T.walk?1:t<T.bow?2:3;if(now!==part){part=now;onPart?.(now);}
  x.drawImage(scenery,0,0,W,H);crowd(x,t,W);
  if(t>T.stand+.6)phones.forEach(([u,v,p])=>{const f=.5+.5*Math.sin(t*(1.5+p*3)+p*30);x.fillStyle=`rgba(255,255,240,${f*.9})`;x.beginPath();x.arc(u*W,H*(.17+v*.36),1.2+f*1.3,0,TAU);x.fill();});
  banner(x,t,W,H);
  // Advertising boards say thank you
  x.fillStyle='#0a0f1c';x.fillRect(0,H*.54,W,H*.044);x.save();x.beginPath();x.rect(0,H*.54,W,H*.044);x.clip();x.fillStyle='#ffd766';x.font=`900 ${H*.028}px system-ui,sans-serif`;x.textAlign='left';x.textBaseline='middle';
  const text=`DZIĘKUJEMY  ★  ${who.surname} ${number}  ★  `,wide=x.measureText(text).width;for(let u=-(t*34%wide);u<W;u+=wide)x.fillText(text,u,H*.563);x.restore();
  if(t<T.bow){
   const way=easeIn(t,T.stand,T.walk-.3),ground=H*blend(.632,.955,way),size=unit*blend(.42,1.14,way),form=easeIn(t,.9,3.1);
   const cast=line.map((m,i)=>[m.ground,()=>{const u=m.u+m.side*W*.5*(1-form);shadow(x,u,m.ground,m.size);putSprite(x,m.art[form<1?0:Math.floor(t*6+i*.5)%2],u,m.ground,m.size);}]);
   cast.push([ground,()=>{shadow(x,W/2,ground,size);x.save();x.translate(W/2,ground-142*size);x.scale(size,size);
    // One full turn: every stand sees the number once more
    drawFigure(x,who,{turn:1+2*easeIn(t,T.walk+.1,T.bow-.5),walk:t>T.stand&&t<T.walk-.3?.8:0,step:t*1.1,cheer:easeIn(t,T.walk-.2,T.walk+.5)*(.85+.15*Math.sin(t*6))});x.restore();}]);
   cast.sort((p,q)=>p[0]-q[0]).forEach(([,draw])=>draw());
   // The fourth official holds up the board with the player's number
   const gone=easeIn(t,T.board-.4,T.board+.3);
   if(gone<1){const z=H/335,y=H*blend(1.16,2.1,gone)+H*.9*(1-easeIn(t,0,.45));
    x.fillStyle=`rgba(3,7,16,${.62*(1-gone)})`;x.fillRect(0,0,W,H);x.save();x.translate(W/2,y-142*z);x.scale(z,z);drawFigure(x,official,{turn:1,cheer:1});
    x.fillStyle='#05070c';x.beginPath();x.roundRect(-62,-170,124,84,9);x.fill();x.strokeStyle='#ffd23f';x.lineWidth=3;x.stroke();
    x.textAlign='center';x.textBaseline='middle';x.fillStyle='#4dff88';x.shadowColor='#4dff88';x.shadowBlur=16*(.7+.3*Math.sin(t*8));x.font='900 62px "Arial Black",system-ui,sans-serif';x.fillText(number,0,-125,108);x.restore();}
  }else{
   // Up in the air, as many times as they can
   const c=(t-T.bow)%1.75/1.75,air=c<.76?Math.sin(Math.PI*c/.76):0,size=unit*.98,y=H*(.575-air*.3);
   const show=front=>ring.filter(m=>m.front===front).forEach(m=>{shadow(x,m.u,m.ground,m.size);putSprite(x,m.art[air>.3?0:1],m.u,m.ground-(air>.05&&air<.5?4:0),m.size);});
   show(false);
   x.save();x.translate(W/2-16*size,y);x.rotate(-Math.PI/2+.16*Math.sin(t*2.1));x.scale(size,size);drawFigure(x,who,{turn:1,cheer:.5+.5*air});x.restore();
   show(true);
  }
  if(t>T.walk)paintConfetti(x,confetti,t-T.walk,W,H,[a,b,'#ffd766']);
  const flash=t>T.bow-.12?Math.exp(-Math.abs(t-T.bow)*7)*.85:0;if(flash>.01){x.fillStyle=`rgba(255,253,240,${flash})`;x.fillRect(0,0,W,H);}
 };
 playScene(canvas,{setup,paint,end:T.bow+.6});
}
// The keepsakes come from the real career: first club, old friends and the numbers of the position.
function farewellGifts(){
 const p=G.p,c=p.cs,first=G.hist.find(h=>h.m)?.club||clubOf().name,names=(G.farewell?.team||[]).slice(0,3);
 return [{id:'shirt',t:'Koszulka z numerem '+shirtNumber(p),d:'W ramie, z podpisami całej szatni.'},
  {id:'ball',t:'Piłka meczowa',d:names.length?'Podpisali: '+names.join(', ')+'.':'Z podpisami obu drużyn.',names},
  {id:'turf',t:'Kawałek murawy',d:first+'. Tu się wszystko zaczęło.'},
  {ATT:{id:'boot',t:'Złoty but',d:goalCount(c.g)+' w karierze.'},MID:{id:'tray',t:'Srebrna taca',d:'Bo na tacy podawałeś piłki. Asysty: '+c.a+'.'},DEF:{id:'lock',t:'Złota kłódka',d:'Tyle razy zamknąłeś bramkę: '+c.cs+'.'},GK:{id:'gloves',t:'Złote rękawice',d:'Czyste konta: '+c.cs+'.'}}[p.pos],
  ...(p.caps>=10?[{id:'pennant',t:'Proporzec kadry',d:'Mecze z orzełkiem: '+p.caps+'.'}]:[])];
}
function giftArt(g){
 if(g.id==='shirt'){
  if(!document.createElement)return '';
  const who=selfPerson(clubLegacies(G)[0]?.club),key=['rama',who.name,who.number,who.club,...(G.farewell?.team||[])].join('|');if(!PHOTOS.has(key)){
   // The whole dressing room signs the paper around the shirt
   const [c,q]=layer(300,320,1);q.drawImage(shirtImage(who),32,24);q.fillStyle='#1c3fae';q.textAlign='center';
   (G.farewell?.team||[]).slice(0,8).forEach((n,i)=>{q.save();q.translate(i<4?40+i%2*220:[44,114,186,256][i-4],i<2?26:i<4?230:i%2?292:306);q.rotate([-.16,.14,.12,-.13,-.06,.05,-.04,.06][i]);q.font='700 '+(i<4?17:16)+'px "Segoe Script","Bradley Hand","Snell Roundhand",cursive';q.fillText(n.split(' ').at(-1),0,0,i<4?76:70);q.restore();});
   PHOTOS.set(key,c.toDataURL());
  }
  return `<img src="${PHOTOS.get(key)}" alt="">`;
 }
 const metals='<defs><linearGradient id="giftGold" x2="1" y2="1"><stop stop-color="#fff3bf"/><stop offset=".45" stop-color="#f0b93a"/><stop offset="1" stop-color="#9a640f"/></linearGradient><linearGradient id="giftSilver" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b9c4d1"/><stop offset="1" stop-color="#6d7a8a"/></linearGradient></defs>';
 const stand='<path d="M28 104h64l6 12H22z" fill="#2a1a10" stroke="#e0b354" stroke-width="1.5"/>';
 const sign=(name,x,y,r)=>name?`<text transform="translate(${x} ${y}) rotate(${r})" text-anchor="middle" font-family="Segoe Script,Bradley Hand,Snell Roundhand,cursive" font-size="${Math.min(10.5,58/name.split(' ').at(-1).length)}" font-weight="700" fill="#1c3fae">${esc(name.split(' ').at(-1))}</text>`:'';
 const art={
  ball:()=>`<ellipse cx="60" cy="111" rx="36" ry="5" fill="#0006"/><circle cx="60" cy="60" r="48" fill="#f6f8f4" stroke="#10151f" stroke-width="2.5"/><g fill="#161c28"><path d="M60 45 74 55 69 71H51L46 55Z"/><path d="M42 17 60 26 78 17Q60 7 42 17ZM13 50 25 57 20 74Q10 63 13 50ZM107 50 95 57 100 74Q110 63 107 50ZM31 96 45 94 50 107Q37 105 31 96ZM89 96 75 94 70 107Q83 105 89 96Z"/></g><path d="M60 45V26M74 55 95 57M46 55 25 57M69 71 75 94M51 71 45 94" stroke="#161c28" stroke-width="1.6"/>${sign(g.names?.[0],38,42,-24)}${sign(g.names?.[1],84,42,22)}${sign(g.names?.[2],60,85,-4)}`,
  turf:()=>`<path d="M20 66h80l8 14H12z" fill="#3aa861"/><path d="M12 80h96v18H12z" fill="#5a3820"/><path d="M12 80h96v5H12z" fill="#2c7f47"/><path d="${Array.from({length:22},(_,i)=>`M${20+i*3.8} ${72+i%3*2}l${i%2?2:-2}-${9+i%4*2}`).join('')}" stroke="#63d488" stroke-width="1.7" stroke-linecap="round"/><path d="M12 28 22 18h76l10 10v52H12z" fill="#dff4ff26" stroke="#e6f7ff" stroke-width="1.8"/><path d="M12 28h96M24 34 40 66M34 34l8 17" stroke="#fffc" stroke-width="1.5"/><rect x="6" y="98" width="108" height="14" rx="3" fill="#2a1a10" stroke="#e0b354" stroke-width="1.5"/><rect x="40" y="101" width="40" height="8" rx="1.5" fill="url(#giftGold)"/>`,
  boot:()=>`${stand}<path d="M25 40Q38 50 52 41L64 52Q88 57 105 71 114 84 105 91H30Q21 86 22 70Q26 56 25 40Z" fill="url(#giftGold)" stroke="#5d3a06" stroke-width="2.5" stroke-linejoin="round"/><path d="M61 49l-9 10M69 53l-8 10M77 55l-7 10M85 58l-6 10M24 80Q66 87 109 80M34 60Q46 72 66 74" fill="none" stroke="#6b4408" stroke-width="2.4" stroke-linecap="round"/><path d="M34 92v6M48 92v6M80 92v6M96 92v6" stroke="#9a640f" stroke-width="7"/><path d="M31 50Q33 62 29 74" stroke="#fffbe0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  tray:()=>`<ellipse cx="60" cy="84" rx="54" ry="17" fill="#5c6877"/><ellipse cx="60" cy="80" rx="54" ry="17" fill="url(#giftSilver)" stroke="#4e5a69" stroke-width="1.6"/><ellipse cx="60" cy="79" rx="41" ry="11" fill="#d9e1ea" stroke="#8c98a7"/><circle cx="60" cy="51" r="27" fill="#f8faf6" stroke="#10151f" stroke-width="2"/><path d="M60 42 68 48 65 57H55L52 48ZM49 27 60 32 71 27Q60 22 49 27ZM34 46 41 50 38 60Q32 53 34 46ZM86 46 79 50 82 60Q88 53 86 46Z" fill="#161c28"/><path d="M60 42V32M68 48 79 50M52 48 41 50M65 57 70 70M55 57 50 70" stroke="#161c28" stroke-width="1.4"/><path d="M20 77Q36 68 52 67" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  lock:()=>`${stand}<path d="M40 54V38a20 20 0 0 1 40 0v16" fill="none" stroke="#5d3a06" stroke-width="13"/><path d="M40 54V38a20 20 0 0 1 40 0v16" fill="none" stroke="#f0b93a" stroke-width="9"/><rect x="28" y="50" width="64" height="52" rx="9" fill="url(#giftGold)" stroke="#5d3a06" stroke-width="2.5"/><circle cx="60" cy="71" r="7" fill="#4a2d05"/><path d="M57 73h6l3 17H54z" fill="#4a2d05"/><path d="M35 58v30" stroke="#fffbe0" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>`,
  gloves:()=>`${stand}${[-1,1].map(d=>`<g transform="translate(${60+d*24} 60) rotate(${d*8}) scale(${d} 1)"><path d="M-17 40V8Q-28-2-23-9-17-13-10-3V-28q0-6 5-6t5 6v-5q0-6 5.5-6t5.5 6v5q0-6 5-6t5 6v7q0-5 4-5t4 5V14Q24 26 17 40Z" fill="url(#giftGold)" stroke="#5d3a06" stroke-width="2.3" stroke-linejoin="round"/><path d="M0-26V-6M11-26V-6M21-20V-4M-17 28H18" stroke="#6b4408" stroke-width="2" fill="none"/><circle cx="3" cy="12" r="8" fill="none" stroke="#6b4408" stroke-width="1.8"/></g>`).join('')}`,
  pennant:()=>`<path d="M24 14h72" stroke="#f0b93a" stroke-width="6" stroke-linecap="round"/><path d="M60 14V4" stroke="#e0b354" stroke-width="2.5"/><path d="M30 18h60v36H30z" fill="#fff"/><path d="M30 54h60v18L60 108 30 72Z" fill="#dc143c"/><path d="M30 18h60v54L60 108 30 72Z" fill="none" stroke="#e0b354" stroke-width="3.5" stroke-linejoin="round"/><text x="60" y="45" text-anchor="middle" font-size="20" font-weight="900" fill="#dc143c">PL</text><text x="60" y="79" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">${G.p.caps}</text>`
 }[g.id]();
 return `<svg viewBox="0 0 120 120" aria-hidden="true">${metals}${art}</svg>`;
}
function giftGrid(){
 const list=farewellGifts();
 return `<div class="gifts${list.length%2?' odd':''}">${list.map((g,i)=>`<figure class="gift ${g.id}" style="--n:${i}"><div>${giftArt(g)}</div><figcaption><b>${esc(g.t)}</b><span>${esc(g.d)}</span></figcaption></figure>`).join('')}</div>`;
}
function tributeShow(then,label){
 if(!document.body||!document.createElement)return then?.();
 const m=G.farewell,n=shirtNumber(G.p),minute=honourMinute(),club=clubLegacies(G)[0]?.club||clubOf().name;
 const friends=m.team.map(x=>person(x,{you:false,club})),rivals=m.rivals.map(x=>person(x,{you:false,club:'Gwiazdy ligi',kit:{colors:['#f3f5fa','#c9a13b'],pattern:'sash'}}));
 const parts=[`${minute}. minuta${minute===n?', czyli Twój numer':''}. Sędzia przerywa mecz.`,G.song?'Szpaler! Cały stadion wstaje i ostatni raz śpiewa Twoją piosenkę.':'Szpaler! Cały stadion wstaje i klaszcze.',`Ostatni ukłon z numerem ${n} na plecach.`,'I do góry! Jeszcze raz! I jeszcze raz!'];
 const el=document.createElement('div');el.id='tribute';
 el.innerHTML='<div class="lv intro tribute"><div class=lintro><canvas role=img aria-label="Szpaler na pożegnanie"></canvas><p class=tributeSay aria-live=polite></p><div class=tributeSong></div><button class=btn data-t=gifts>Odbierz pamiątki</button></div></div>';
 document.body.appendChild(el);
 el.addEventListener('click',e=>{
  const v=e.target.closest('[data-t]')?.dataset.t;
  if(v==='sound'){if(toggleSound(G.song))runKaraoke(el.querySelector('.karaoke'),G.song);el.querySelector('.soundBtn').outerHTML=soundButton('data-t=sound');}
  if(v==='gifts'){el.querySelector('.lintro').innerHTML=`<h2>Pamiątki na całe życie</h2>${giftGrid()}<button class=btn data-t=done>${label}</button>`;el.querySelector('.lv').scrollTop=0;}
  if(v==='done'){hushSong();el.remove();then?.();}
 });
 const say=el.querySelector('.tributeSay');
 tributeStage(el.querySelector('canvas'),{who:selfPerson(club),friends,rivals,number:n,onPart:i=>{if(i===1&&G.song){el.querySelector('.tributeSong').innerHTML=karaokeHtml(G.song)+soundButton('data-t=sound');runKaraoke(el.querySelector('.karaoke'),G.song);if(soundOn())singSong(G.song);}say.textContent=parts[i];say.style.animation='none';void say.offsetWidth;say.style.animation='';}});
}
// Pauses the farewell match; whoever skips it still sees this minute.
const tributeDue=L=>L.match.comp==='F'&&L.honoured!==L.match;
function liveTribute(skipped){
 const L=LIVE,m=L.match;clearInterval(L.tm);L.honoured=m;L.flash=0;L.intro=0;L.min=Math.max(L.min,honourMinute());
 // Goals scored before the ceremony are on the board, the rest comes later.
 if(skipped)while(L.shown<L.ev.length&&L.ev[L.shown].min<L.min)liveShow(L,L.ev[L.shown]);
 L.flash=0;liveRender();
 tributeShow(()=>{if(LIVE.match!==m||!L.on||L.done)return;if(skipped)return liveEnd();liveClock();},skipped?'Zobacz wynik':'Graj dalej');
}

// ===== FINAŁ MIĘDZY WAMI: tunel, mecz i jedno zdjęcie na całe życie =====
const isRoomFinal=m=>!!G.wcode&&m.comp!=='N'&&/— Finał$/.test(m.label||'')&&!!G.S?.hum?.[m.opp]?.length;
const finalSides=m=>({mine:[roomMe(),...(G.S.mates||[]).map(roomMate)].slice(0,3),theirs:G.S.hum[m.opp].map(roomMate).slice(0,3)});
// Finals against the same person over the whole career: [won, lost].
function finalBalance(people){
 const same=f=>f.theirs.some(a=>people.some(b=>a.uid&&b.uid?a.uid===b.uid:a.name===b.name)),list=(G.roomFinals||[]).filter(same);
 return [list.filter(f=>f.won).length,list.filter(f=>!f.won).length];
}
function finalRecord(m){
 return {y:G.S.year,cup:m.label.replace(/ — Finał$/,''),club:m.me,opp:m.opp,gf:m.gf,ga:m.ga,pen:!!m.pen,won:m.pen?m.pen==='k+':m.gf>m.ga,...finalSides(m)};
}
// Kept once per final, whether it was watched, skipped or played in turbo.
function settleRoomFinals(sum){
 const list=G.S.m.filter(isRoomFinal).map(m=>({...finalRecord(m),seen:!!m.finalSeen}));if(!list.length)return;
 G.roomFinals=[...(G.roomFinals||[]).filter(f=>f.y!==sum.y),...list.map(({seen,...f})=>f)].slice(-20);sum.roomFinals=list;
}
const finalPeople=(list,club)=>list.map(p=>person(p.name,{you:!!p.you,pos:p.pos,club,num:p.num,cut:p.cut||null}));
const namesOf=list=>list.map(p=>p.name).join(', ');
// Both teams wait shoulder to shoulder in the tunnel, look at each other and walk out past the cup.
const TUNNEL_TIMES={look:1.1,back:2.7,go:3.3,out:7.6};
function tunnelStage(canvas,{mine,theirs,cup,title}){
 const T=TUNNEL_TIMES,TAU=Math.PI*2,img=cupImage(cup),[a]=mine[0].kit.colors,[b]=theirs[0].kit.colors,rnd=seeded('tunel|'+title),dust=bitsOf(rnd,36);
 let walls=null;
 const setup=(W,H,ratio)=>{
  let q;[walls,q]=layer(W,H,ratio);const vx=W/2,vy=H*.33,tone=(c,k)=>'rgb('+hexRgb(c).map(v=>v*k|0)+')';q.fillStyle='#04060d';q.fillRect(0,0,W,H);
  const face=(pts,color)=>{q.fillStyle=color;q.beginPath();pts.forEach(([u,v],i)=>i?q.lineTo(u,v):q.moveTo(u,v));q.fill();},at=(X,Y,z)=>[vx+X*W/z,vy+Y*H/z];
  for(let i=9;i>=0;i--){const z0=.62+i*.42,z1=z0+.43,k=clamp(1-z0/5.2,.1,1);
   face([at(-.62,-.42,z0),at(-.62,-.42,z1),at(-.62,.6,z1),at(-.62,.6,z0)],tone(a,(i%2?.55:.44)*k));face([at(.62,-.42,z0),at(.62,-.42,z1),at(.62,.6,z1),at(.62,.6,z0)],tone(b,(i%2?.55:.44)*k));
   face([at(-.62,.6,z0),at(.62,.6,z0),at(.62,.6,z1),at(-.62,.6,z1)],tone('#6d7787',(i%2?.6:.5)*k));face([at(-.62,-.42,z0),at(.62,-.42,z0),at(.62,-.42,z1),at(-.62,-.42,z1)],tone('#39424f',.7*k));
   if(i%2)face([at(-.2,-.41,z0),at(.2,-.41,z0),at(.2,-.41,z1),at(-.2,-.41,z1)],'rgba(255,249,226,'+(.35+k*.6)+')');}
  const g=q.createRadialGradient(vx,vy,0,vx,vy,W*.5);g.addColorStop(0,'#ffe9b044');g.addColorStop(1,'#ffe9b000');q.fillStyle=g;q.fillRect(0,0,W,H);
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(walls,0,0,W,H);
  const go=easeIn(t,T.go,T.out),look=easeIn(t,T.look,T.look+.6)*(1-easeIn(t,T.back,T.back+.5)),unit=H/430;
  const stand=(p,side,row)=>{
   const near=1-row*.17,size=unit*near*blend(.92,1.75,go),ground=H*blend(.93-row*.085,1.36-row*.16,go),u=W/2+side*W*blend(.205+row*.115,.29+row*.13,go);
   x.fillStyle='#0006';x.beginPath();x.ellipse(u,ground,44*size,8*size,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*size);x.scale(size,size);
   // Only the two in front look at each other, the rest stare ahead.
   drawFigure(x,p,{turn:1-side*.4*look*(row?0:1),walk:go>.01&&go<.99?.9:0,step:t*1.15+(side>0?.5:0)});x.restore();
  };
  const cupAt=()=>{const s=unit*blend(.8,1.5,go),u=W/2,y=H*blend(.8,1.2,go);x.fillStyle='#10151f';x.fillRect(u-34*s,y,68*s,H);x.fillStyle='#e0b354';x.fillRect(u-34*s,y,68*s,4*s);
   const g=x.createRadialGradient(u,y-50*s,0,u,y-50*s,95*s);g.addColorStop(0,'#ffe9a888');g.addColorStop(1,'#ffe9a800');x.fillStyle=g;x.fillRect(u-100*s,y-150*s,200*s,200*s);if(img.naturalWidth)x.drawImage(img,u-47*s,y-98*s,94*s,100*s);};
  for(let row=2;row>=0;row--){if(theirs[row])stand(theirs[row],1,row);if(mine[row])stand(mine[row],-1,row);if(row===1)cupAt();}
  dust.forEach(([u,v,p])=>{x.fillStyle=`rgba(255,244,214,${.12+p*.25})`;x.beginPath();x.arc(((u+t*.012*(p+.3))%1)*W,((v-t*.02*(1+p))%1+1)%1*H,.8+p*1.6,0,TAU);x.fill();});
  // Electricity between them, then the floodlights swallow everything.
  if(look>.6){x.save();x.globalAlpha=(look-.6)*2.2*(.6+.4*Math.sin(t*40));x.strokeStyle='#fff3c0';x.lineWidth=2.5;x.beginPath();for(let i=0;i<=8;i++){const u=W/2+(i-4)*W*.034,v=H*.4+(i%2?-1:1)*7*Math.sin(t*23+i*2);i?x.lineTo(u,v):x.moveTo(u,v);}x.stroke();x.restore();}
  const light=easeIn(t,T.out-1.5,T.out);if(light){x.fillStyle=`rgba(255,253,243,${light})`;x.fillRect(0,0,W,H);}
 };
 playScene(canvas,{setup,paint,end:T.go,images:[img]});
}
function finalIntro(m){
 const {mine,theirs}=finalSides(m),[w,l]=finalBalance(theirs);
 return `<canvas class=tunnel role=img aria-label="Wyjście z tunelu"></canvas><div class=finalNames><div><b>${esc(namesOf(mine))}</b><small>${esc(m.me)}</small></div><strong>${w+l?w+':'+l:'vs'}</strong><div><b>${esc(namesOf(theirs))}</b><small>${esc(m.opp)}</small></div></div><p class=lead>${w+l?'Bilans Waszych finałów':'Wasz pierwszy wspólny finał. Puchar jest jeden.'}</p>`;
}
function startTunnel(el,m){
 const cv=el.querySelector?.('canvas.tunnel');if(!cv)return;const {mine,theirs}=finalSides(m);
 tunnelStage(cv,{mine:finalPeople(mine,m.me),theirs:finalPeople(theirs,m.opp),cup:m.label.replace(/ — Finał$/,''),title:m.label+G.S.year});
}
// Faces of both friends above the score for the whole match.
function finalFaces(m){
 const {mine,theirs}=finalSides(m),side=(list,club)=>finalPeople(list,club).map(p=>photoTag(p,'face',p.name)).join('');
 return `<div class=finalFaces><div>${side(mine,m.me)}</div><i>⚡</i><div>${side(theirs,m.opp)}</div></div>`;
}
// A plain drawn cup for photos, which cannot wait for an image to load.
function silverCup(){
 const c=document.createElement('canvas');c.width=188;c.height=200;const x=c.getContext('2d'),g=x.createLinearGradient(40,0,150,0);
 g.addColorStop(0,'#8b98a8');g.addColorStop(.3,'#ffffff');g.addColorStop(.6,'#c3ced9');g.addColorStop(1,'#6b7888');x.strokeStyle='#27303c';x.lineWidth=4;x.lineJoin='round';
 x.save();x.lineWidth=17;x.beginPath();x.arc(46,62,30,1.2,5.1);x.moveTo(153,33);x.arc(142,62,30,-1.95,1.95);x.stroke();x.strokeStyle='#dfe6ee';x.lineWidth=9;x.stroke();x.restore();
 x.fillStyle='#1d2430';x.beginPath();x.roundRect(52,172,84,26,5);x.fill();x.fillStyle=g;for(const d of ['M46 16H142Q144 104 104 122V150L124 174H64L84 150V122Q44 104 46 16Z','M40 8H148V24H40Z']){const s=new Path2D(d);x.fill(s);x.stroke(s);}
 return c;
}
const FINAL_TIMES={lift:2.7,up:3.4};
// The winner lifts the cup, the loser walks past it with the head down. The same drawing makes the photo.
function finalArt({mine,theirs,won,cup}){
 const T=FINAL_TIMES,TAU=Math.PI*2,winners=won?mine:theirs,losers=won?theirs:mine,[a,b]=winners[0].kit.colors,[la,lb]=losers[0].kit.colors,rnd=seeded('finał|'+winners[0].name+losers[0].name+cup),confetti=bitsOf(rnd,80),flashes=bitsOf(rnd,26);
 let back=null;
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('stadion|'+cup),sky=q.createLinearGradient(0,0,0,H*.6);sky.addColorStop(0,'#050817');sky.addColorStop(1,'#1c2a4d');q.fillStyle=sky;q.fillRect(0,0,W,H);
  // Left half of the stands in the loser's colours, right half in the winner's.
  for(let i=0;i<1700;i++){const u=r(),v=r(),lose=u<.5;q.fillStyle=r()<.5?(lose?la:a):r()<.5?(lose?lb:b):'#cfd6e2';q.globalAlpha=(lose?.16:.4)+r()*.4*(lose?.6:1);q.beginPath();q.arc(u*W,H*(.07+v*.47),1.5+v*2,0,TAU);q.fill();}q.globalAlpha=1;
  for(const u of [.56,.76,.95]){const g=q.createRadialGradient(W*u,0,0,W*u,0,W*.33);g.addColorStop(0,'#fffbe0dd');g.addColorStop(1,'#fffbe000');q.fillStyle=g;q.fillRect(0,0,W,H*.6);}
  const grass=q.createLinearGradient(0,H*.55,0,H);grass.addColorStop(0,'#1c6844');grass.addColorStop(1,'#33a066');q.fillStyle=grass;q.fillRect(0,H*.55,W,H*.45);for(let i=0;i<4;i++){q.fillStyle='#ffffff0e';q.fillRect(0,H*(.59+i*.11),W,H*.05);}
  const dark=q.createLinearGradient(0,0,W*.62,0);dark.addColorStop(0,'#02061099');dark.addColorStop(1,'#02061000');q.fillStyle=dark;q.fillRect(0,0,W,H);
 };
 const paint=(x,t,W,H,art)=>{
  x.drawImage(back,0,0,W,H);const s=H/430,up=easeIn(t,T.lift,T.up),joy=up*Math.abs(Math.sin(t*4.6))*8,cx=W*.67;
  flashes.forEach(([u,v,p])=>{const k=Math.max(0,Math.sin(t*(2+p*4)+p*40)-.86)*7;if(k&&t>T.lift){x.fillStyle=`rgba(255,255,245,${k})`;x.beginPath();x.arc(W*(.45+u*.55),H*(.08+v*.44),2.6,0,TAU);x.fill();}});
  const fig=(p,u,ground,size,pose)=>{x.fillStyle='#0005';x.beginPath();x.ellipse(u,ground,42*size,7*size,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*size-(pose.joy||0));x.scale(size,size);drawFigure(x,p,pose);x.restore();};
  // Podium with the winners
  const top=H*.8;if(up){const g=x.createRadialGradient(cx,top-150*s,0,cx,top-150*s,190*s);g.addColorStop(0,`rgba(255,236,170,${.4*up})`);g.addColorStop(1,'#ffecaa00');x.fillStyle=g;x.fillRect(0,0,W,H);}
  x.fillStyle='#0e1526';x.beginPath();x.roundRect(W*.42,top,W*.55,H*.09,8);x.fill();x.fillStyle=a;x.fillRect(W*.42,top,W*.55,H*.02);
  winners.slice(1).forEach((p,i)=>fig(p,cx+(i?-1:1)*W*.16,top+4,s*.8,{turn:1,cheer:.3+.7*up,joy:Math.abs(Math.sin(t*5+i*2))*6*up}));
  const walk=easeIn(t,.3,1.9);fig(winners[0],blend(W*1.08,cx,walk),top+8,s*.92,{turn:walk<1?.72:1,walk:walk>0&&walk<1?.8:0,step:t*1.2,hold:walk*(1-up),lift:up,cup:walk===1&&art?art:null,joy});
  if(walk<1&&art){x.drawImage(art,cx-40*s,top-84*s,80*s,86*s);}
  // The others leave
  const off=easeIn(t,.2,3.2);
  losers.slice(1).reverse().forEach((p,i)=>fig(p,W*blend(.42,.1+i*.09,off),H*(.8+i*.02),s*.74,{turn:.8,sad:1,walk:off<1?.5:0,step:t*.8+i*.3}));
  fig(losers[0],W*blend(.5,.235,off),H*blend(.86,.985,off),s*blend(.86,1.1,off),{turn:blend(1.25,.86,off),sad:1,walk:off<1?.55:0,step:t*.85});
  if(t>T.lift)confetti.forEach(([u,v,p,q],i)=>{x.save();x.translate(W*(.4+u*.62)+Math.sin(t*1.6+p*9)*12,((v+(t-T.lift)*(.12+p*.16))%1.15)*H-10);x.rotate(t*(1+p*3)+q*6);x.fillStyle=[a,b,'#ffd766'][i%3];x.fillRect(-4,-2,8,4);x.restore();});
  const flash=t>T.up?Math.exp(-(t-T.up)*5)*.75:0;if(flash>.01){x.fillStyle=`rgba(255,253,240,${flash})`;x.fillRect(0,0,W,H);}
 };
 return {setup,paint,end:T.up+1.3};
}
function finalStage(canvas,o){
 const art=finalArt(o),img=cupImage(o.cup);
 playScene(canvas,{setup:art.setup,paint:(x,t,W,H)=>art.paint(x,t,W,H,img.naturalWidth?img:null),end:art.end,images:[img]});
}
const finalCast=f=>({mine:finalPeople(f.mine,f.club),theirs:finalPeople(f.theirs,f.opp),won:f.won,cup:f.cup});
function finalPhoto(f){
 const key=['final',f.y,f.cup,f.club,f.opp,f.won,...[...f.mine,...f.theirs].map(p=>p.name+p.num+(p.cut||''))].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';cv.width=520;cv.height=360;
 const art=finalArt(finalCast(f));art.setup(520,360,1);art.paint(x,art.end,520,360,silverCup());
 const url=cv.toDataURL('image/jpeg',.88);PHOTOS.set(key,url);return url;
}
const finalScore=f=>f.gf+':'+f.ga+(f.pen?' po karnych':'');
function finalPage(f,tilt=0){
 return `<figure class="polaroid team" style="--tilt:${tilt}deg"><img src="${finalPhoto(f)}" alt="Finał: ${esc(f.club)} – ${esc(f.opp)}"><figcaption><small>⚡ Finał między Wami · ${sy(f.y)}</small><b>${esc(f.cup)} · ${esc(f.club)} ${finalScore(f)} ${esc(f.opp)}</b><span>Puchar: ${esc(namesOf(f.won?f.mine:f.theirs))}. Spuszczona głowa: ${esc(namesOf(f.won?f.theirs:f.mine))}.</span></figcaption></figure>`;
}
// Right after the match this final is not in the balance yet.
function finalWindow(f){
 const counted=(G.roomFinals||[]).some(x=>x.y===f.y&&x.cup===f.cup);
 const [w,l]=finalBalance(f.theirs),win=w+(counted||!f.won?0:1),lost=l+(counted||f.won?0:1);
 return {t:f.won?'Puchar jest Twój!':'Tym razem nie Ty',sub:`<b>${esc(f.club)} ${finalScore(f)} ${esc(f.opp)}</b> · ${esc(f.cup)}<br>${f.won?'Ta druga strona pokoju idzie do szatni w ciszy.':'Ktoś z pokoju właśnie podnosi puchar, a Ty mijasz go bez słowa.'}<br><span class=finalTally>Bilans finałów: <b>${win}:${lost}</b></span>`,scene:{type:'final',...finalCast(f),button:'Zdjęcie do albumu'}};
}

// ===== ZDJĘCIE Z PUCHAREM: cała drużyna po wygranym finale =====
const CUP_STYLE=[
 [/^Liga Mistrzów/,'ZWYCIĘZCY LIGI MISTRZÓW','Liga Mistrzów jest Wasza!','#18237a','#d5deea'],[/^Liga Europy/,'ZWYCIĘZCY LIGI EUROPY','Liga Europy jest Wasza!','#d9591a','#ffe3c9'],
 [/^Liga Konferencji/,'ZWYCIĘZCY LIGI KONFERENCJI','Liga Konferencji jest Wasza!','#14804a','#d9ffe6'],[/^Mistrzostwa Świata/,'MISTRZOWIE ŚWIATA','Mistrzowie świata!','#7a1030','#ffd766'],[/^Euro/,'MISTRZOWIE EUROPY','Mistrzowie Europy!','#1257a8','#ffd766']];
const cupStyle=cup=>CUP_STYLE.find(([m])=>m.test(cup));
// Nine teammates: people from the room first, then the best of every line.
function cupPeople(national){
 const S=G.S,me=national?S.myPL:null,room=(national?(S.squadPL||[]).filter(x=>x.name!==me&&!x.self):S.mates||[]).map(roomMate).slice(0,9).map(({name,pos,num,cut})=>({name,pos,num,...(cut?{cut}:{})}));
 const have=new Set([G.p.name,...room.map(p=>p.name)]),need={GK:1,DEF:3,MID:3,ATT:2},rest=[];
 const r=seeded('kadra|'+S.year),one=l=>l[Math.floor(r()*l.length)];
 const pool=national?Object.entries({GK:2,DEF:5,MID:5,ATT:4}).flatMap(([pos,n])=>Array.from({length:n},()=>({name:one(NM.PL.f)+' '+one(NM.PL.l),pos}))):squad(G,G.clubs[S.club]).filter(x=>!x.you&&!x.ghost);
 for(const x of pool)if(need[x.pos]>0&&!have.has(x.name)){need[x.pos]--;have.add(x.name);rest.push({name:x.name,pos:x.pos});}
 return [...room,...rest].slice(0,9);
}
// One picture per cup and season, whether the final was watched or not.
function takeCupShots(){
 const S=G.S,won=[];if(!S)return won;
 if(S.eu?.won)won.push([S.eu.name,G.clubs[S.club].name]);if(S.nt?.won)won.push([S.nt.name,'Polska']);
 return won.filter(([cup])=>cupStyle(cup)).map(([cup,club])=>{
  const old=(G.cupShots||[]).find(s=>s.y===S.year&&s.cup===cup);if(old)return old;
  const shot={y:S.year,cup,club,people:cupPeople(club==='Polska')};G.cupShots=[...(G.cupShots||[]),shot].slice(-12);return shot;
 });
}
const CUP_TIMES={lift:1.1,up:1.7,flash:3.1};
function cupTeamArt(shot){
 const T=CUP_TIMES,TAU=Math.PI*2,[,board,,tone,ink]=cupStyle(shot.cup),me=person(G.p.name,{you:true,year:shot.y,pos:G.p.pos,club:shot.club}),rnd=seeded('puchar|'+shot.cup+shot.y+shot.club);
 const team=shot.people.map(p=>person(p.name,{you:false,pos:p.pos,club:shot.club,num:p.num,cut:p.cut||null})),[a,b]=clubColors(shot.club),confetti=bitsOf(rnd,120),flashes=bitsOf(rnd,34),year=/\d{4}/.test(shot.cup)?+/\d{4}/.exec(shot.cup)[0]:shot.y+1;
 // Nobody wears the number of the player who holds the cup.
 for(const p of team)if(p.number===me.number)p.number=p.number===22?14:22;
 let back=null;
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('stadion|'+shot.cup+shot.y),sky=q.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#04060f');sky.addColorStop(1,mixHex(tone,'#0a1020',.45));q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(let i=0;i<2100;i++){q.fillStyle=r()<.5?a:r()<.5?b:'#d5dbe6';q.globalAlpha=.18+r()*.42;q.beginPath();q.arc(r()*W,H*(.05+r()*.6),1.4+r()*1.9,0,TAU);q.fill();}q.globalAlpha=1;
  for(const u of [.06,.32,.68,.94]){const g=q.createRadialGradient(W*u,0,0,W*u,0,H*.5);g.addColorStop(0,'#fffbe6d8');g.addColorStop(1,'#fffbe600');q.fillStyle=g;q.fillRect(0,0,W,H*.6);}
  const grass=q.createLinearGradient(0,H*.66,0,H);grass.addColorStop(0,'#175a3a');grass.addColorStop(1,'#2f9a62');q.fillStyle=grass;q.fillRect(0,H*.66,W,H*.34);
 };
 const paint=(x,t,W,H,art)=>{
  x.drawImage(back,0,0,W,H);
  const up=easeIn(t,T.lift,T.up),s=Math.min(H*.8/352,W/395),front=H*.93,cx=W/2,jump=(i,k=1)=>Math.abs(Math.sin(t*4.4+i*1.35))*9*k*(.25+.75*up);
  flashes.forEach(([u,v,p])=>{const k=Math.max(0,Math.sin(t*(2+p*4)+p*40)-.86)*7;if(k&&up){x.fillStyle=`rgba(255,255,245,${k})`;x.beginPath();x.arc(W*u,H*(.06+v*.5),2.4,0,TAU);x.fill();}});
  const rays=x.createRadialGradient(cx,front-292*s,0,cx,front-292*s,210*s);rays.addColorStop(0,`rgba(255,238,175,${.25+.5*up})`);rays.addColorStop(1,'rgba(255,238,175,0)');x.fillStyle=rays;x.fillRect(0,0,W,H);
  // drawn(p, place, ground, size, pose, jump): a player with the winner's medal
  const stand=(p,u,ground,size,pose,joy)=>{
   x.fillStyle='#0005';x.beginPath();x.ellipse(u,ground,42*size,7*size,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*size-joy*s);x.scale(size,size);drawFigure(x,p,pose);
   x.strokeStyle=tone;x.lineWidth=5;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-13,-45);x.lineTo(0,-10);x.lineTo(13,-45);x.stroke();x.fillStyle='#8a5a08';x.beginPath();x.arc(0,-4,9.5,0,TAU);x.fill();x.fillStyle='#ffd65a';x.beginPath();x.arc(0,-4,7.5,0,TAU);x.fill();x.fillStyle='#fff3b8';x.beginPath();x.arc(-2,-6,2.6,0,TAU);x.fill();x.restore();
  };
  // Back row on a step, front row beside the cup.
  const rear=team.slice(4),step=front-50*s;x.fillStyle='#0c1222';x.beginPath();x.roundRect(cx-196*s,step-2*s,392*s,54*s,8*s);x.fill();x.fillStyle=tone;x.fillRect(cx-196*s,step-2*s,392*s,6*s);
  rear.forEach((p,i)=>{const k=i-(rear.length-1)/2;stand(p,cx+k*80*s,step,s*.88,{turn:1,cheer:.35+.65*up*(.7+.3*Math.sin(t*5+i*2))},jump(i+3));});
  const joy=jump(0,.8),hand=(p,q)=>p.map((v,i)=>blend(v,q[i],up)),hero=[hand([43,-4,-9],[45,-66,-8]),hand([24,4,-29],[27,-117,-12])],size=blend(60,104,up);
  const cup=()=>{if(art)x.drawImage(art,cx-size*.47*s,front-(142+blend(-2,150,up)+size*.5)*s-joy*s,size*.94*s,size*s);};
  // Outside first, so the ones next to the cup reach over them.
  for(const i of [2,3,0,1]){const p=team[i];if(!p)continue;
   const side=i%2?1:-1,near=i<2,reach=[hand([46,-6,-6],[50,-64,-8]),hand([40,22,-8],[45,-117,-12])],fist=[[56,-66,-4],[49,-108,-6]].map((v,j)=>hand([[42,-6,4],[39,25,-6]][j],v));
   // Facing the camera mirrors the body: its left arm is on the right of the picture.
   stand(p,cx+side*(near?76:148)*s,front+(near?0:5*s),s*(near?.96:.94),near?{turn:1,arms:side<0?[reach,fist]:[fist,reach]}:{turn:1,cheer:.3+.7*up},jump(i+1));}
  if(up>.02)cup();stand(me,cx,front+7*s,s,{turn:1,arms:[hero,hero]},joy);if(up<=.02)cup();
  // The board every winning team sits behind
  const bh=H*.095,by=H-bh;x.fillStyle=tone;x.fillRect(0,by,W,bh);x.fillStyle='#ffd766';x.fillRect(0,by,W,Math.max(2,bh*.07));x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';x.font=`900 ${Math.min(bh*.52,W*.055)}px system-ui,sans-serif`;x.fillText(board+' '+year,cx,by+bh*.56,W*.94);
  if(t>T.lift)paintConfetti(x,confetti,t-T.lift,W,H,[a,b,'#ffd766',ink]);
  const flash=t>T.flash?Math.exp(-(t-T.flash)*4.5)*.9:0;if(flash>.01){x.fillStyle=`rgba(255,254,246,${flash})`;x.fillRect(0,0,W,H);}
 };
 return {setup,paint,end:T.flash+1.6};
}
function cupStage(canvas,o){
 const art=cupTeamArt(o.shot),img=cupImage(o.shot.cup);
 playScene(canvas,{setup:art.setup,paint:(x,t,W,H)=>art.paint(x,t,W,H,img.naturalWidth?img:null),end:art.end,images:[img]});
}
// The album picture waits for the drawing of the real cup and then replaces itself.
const CUP_IMAGES=new Map();
function cupPhoto(shot){
 const key=['puchar',shot.y,shot.cup,shot.club,G.p.name,shirtNumber(G.p)].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 let img=CUP_IMAGES.get(shot.cup);if(!img){img=cupImage(shot.cup);CUP_IMAGES.set(shot.cup,img);}
 const ready=img.naturalWidth>0;cv.width=600;cv.height=450;const art=cupTeamArt(shot);art.setup(600,450,1);art.paint(x,art.end,600,450,ready?img:/^Mistrzostwa Świata/.test(shot.cup)?worldCup():silverCup());
 const url=cv.toDataURL('image/jpeg',.9);if(ready)PHOTOS.set(key,url);
 else img.addEventListener('load',()=>{const done=cupPhoto(shot);document.querySelectorAll('img[data-cupshot]').forEach(e=>{if(e.dataset.cupshot===shot.y+shot.cup)e.src=done;});},{once:true});
 return url;
}
const cupMates=shot=>shot.people.filter(p=>p.num).map(p=>p.name).join(', ');
function cupPage(shot,tilt=0){
 return `<figure class="polaroid team cupPage" style="--tilt:${tilt}deg"><img src="${cupPhoto(shot)}" data-cupshot="${esc(shot.y+shot.cup)}" alt="Drużyna z pucharem: ${esc(shot.cup)}"><figcaption><small>${esc(shot.cup)} · ${sy(shot.y)}</small><b>${esc(shot.club)} z pucharem</b>${cupMates(shot)?`<span>Razem z: ${esc(cupMates(shot))}</span>`:''}</figcaption></figure>`;
}
function cupWindow(shot){
 (G.S.cupSeen??=[]).push(shot.cup);
 return {t:cupStyle(shot.cup)[2],sub:`<b>${esc(shot.club)}</b> · ${esc(shot.cup)}<br>Cała drużyna do zdjęcia. ${cupMates(shot)?'Razem z: '+esc(cupMates(shot))+'. ':''}Trafia do albumu.`,scene:{type:'cup',shot,button:'Do albumu'}};
}
const cupSeen=cup=>!!G.S?.cupSeen?.includes(cup);

// ===== WSPÓLNA PAMIĘĆ POKOJU: kwoty i stadiony znajomych =====
// Fees and stadiums of everybody else in this room, also of careers that are already over.
function marketSync(){
 if(!G)return;
 if(!G.wcode){delete G.market;return;}
 const all=new Map();
 for(const x of [...MP.results,...MP.finished,...MP.wl])if(x.uid!==MP.uid&&(x.fees?.length||x.arenas?.length))
  all.set(x.careerId||x.uid,{uid:x.uid,name:String(x.name),fees:(x.fees||[]).filter(f=>Number.isFinite(f?.fee)&&Number.isFinite(f?.y)),arenas:(x.arenas||[]).filter(a=>a?.club&&Number.isFinite(a.y))});
 G.market=[...all.values()];
}
const bigFees=()=>(G.fees||[]).filter(f=>f.fee>=1e8);
// Millions rounded the way newspapers write them.
const mln=v=>Math.round(v/1e6)+'\u00a0mln\u00a0€';

// ===== REKORD TRANSFEROWY: helikopter i licznik milionów =====
const RECORD_TIMES={come:2.4,down:3.3,jump:3.9,land:4.5,away:5,top:6.4};
function drawHelicopter(x,t,[a,b]){
 const body=x.createLinearGradient(0,-34,0,34);body.addColorStop(0,'#ffffff66');body.addColorStop(.4,'#ffffff00');body.addColorStop(1,'#00000088');
 x.lineJoin='round';x.lineCap='round';x.strokeStyle='#070b16';x.lineWidth=4;
 // Tail with its small rotor
 const tail=new Path2D('M34-14 150-24 158-54H172L168-8 40 14Z');x.fillStyle=a;x.fill(tail);x.stroke(tail);x.fillStyle=b;x.fillRect(96,-19,16,17);
 x.save();x.translate(164,-32);x.rotate(t*38);x.fillStyle='#dfe7f2';for(let i=0;i<2;i++){x.rotate(Math.PI/2);x.fillRect(-2,-19,4,38);}x.restore();
 // Skids
 x.lineWidth=6;x.strokeStyle='#070b16';x.beginPath();x.moveTo(-54,54);x.quadraticCurveTo(-66,54,-70,46);x.moveTo(-54,54);x.lineTo(56,54);x.moveTo(-28,30);x.lineTo(-34,54);x.moveTo(26,30);x.lineTo(32,54);x.stroke();x.lineWidth=2.4;x.strokeStyle='#cdd6e3';x.stroke();
 x.lineWidth=4;x.strokeStyle='#070b16';
 const hull=new Path2D('M-84 10Q-80-36-22-40H20Q56-36 58-6 56 30 18 36H-40Q-80 34-84 10Z');x.fillStyle=a;x.fill(hull);
 x.save();x.clip(hull);x.fillStyle=b;x.fillRect(-90,14,160,9);x.fillStyle=body;x.fillRect(-90,-44,160,84);x.restore();x.stroke(hull);
 const glass=new Path2D('M-79 4Q-74-31-26-34V6Z');x.fillStyle='#a9dcff';x.fill(glass);x.fillStyle='#ffffff99';x.fill(new Path2D('M-66-8Q-58-26-38-29L-52-2Z'));x.stroke(glass);
 x.fillStyle='#10203a';x.beginPath();x.roundRect(-14,-30,30,56,5);x.fill();x.stroke();
 // Main rotor: a blur with two blades flashing through it
 x.fillStyle='#070b16';x.fillRect(-6,-54,10,16);x.globalAlpha=.3;x.fillStyle='#e8eef8';x.beginPath();x.ellipse(-1,-55,132,7,0,0,7);x.fill();x.globalAlpha=1;
 x.strokeStyle='#e8eef8';x.lineWidth=4;const w=Math.cos(t*31)*130;x.beginPath();x.moveTo(-1-w,-55);x.lineTo(-1+w,-55);x.stroke();
}
function recordStage(canvas,{who,fee,old}){
 const T=RECORD_TIMES,TAU=Math.PI*2,[a,b]=who.kit.colors,rnd=seeded('rekord|'+who.name+fee),bits=bitsOf(rnd,80),flashes=bitsOf(rnd,40),share=old.fee/fee;
 // The counter reaches the old record first, waits for a breath and then breaks it.
 const beat=5.2,count=t=>t<beat?share*Math.pow(easeIn(t,.5,beat),.8):blend(share,1,easeIn(t,beat+.25,T.top));
 let back=null;
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('lądowisko|'+who.club),sky=q.createLinearGradient(0,0,0,H*.6);sky.addColorStop(0,'#0a1233');sky.addColorStop(.55,'#4b3a78');sky.addColorStop(1,'#f0916a');q.fillStyle=sky;q.fillRect(0,0,W,H);
  // The skyline and lamps stay in the cached background.
  for(let n=0;n<27;n++){
   const left=n*W/26,w=(.025+r()*.045)*W,y=H*(.36+r()*.09);
   q.fillStyle='#302440';q.fillRect(left,y,w,H*.13);
   if(n%4===0)q.fillRect(left+w*.4,y-H*.02,1,H*.03);
   for(let j=0;j<12;j++){q.fillStyle='#ffd38f88';q.fillRect(left+Math.floor(r()*3)*w*.29+1,y+Math.floor(r()*8)*H*.012+2,2,2);}
  }
  q.fillStyle='#0d1428';q.beginPath();q.moveTo(0,H*.42);q.quadraticCurveTo(W/2,H*.5,W,H*.42);q.lineTo(W,H*.72);q.lineTo(0,H*.72);q.fill();
  for(let i=0;i<1300;i++){const u=r(),v=r();q.fillStyle=r()<.5?a:r()<.55?b:'#dfe5ef';q.globalAlpha=.3+r()*.5;q.beginPath();q.arc(u*W,H*(.45+(1-(u*2-1)**2)*.035+v*.2),1.3+v*1.7,0,TAU);q.fill();}q.globalAlpha=1;
  for(const side of [-1,1]){
   const px=W*(.5+side*.44),py=H*.37;
   const glow=q.createRadialGradient(px,py,0,px,py,W*.23);
   glow.addColorStop(0,'#fff8d8dd');glow.addColorStop(1,'#ffb07600');
   q.fillStyle=glow;q.fillRect(0,0,W,H);
   q.save();q.translate(px,py);q.rotate(-side*.28);q.fillStyle='#fffef5';
   for(let j=-5;j<=5;j++)for(let k=0;k<3;k++)q.fillRect(j*4,k*4,3.2,3.2);
   q.restore();
  }
  const grass=q.createLinearGradient(0,H*.68,0,H);grass.addColorStop(0,'#1a6340');grass.addColorStop(1,'#2f9a5f');q.fillStyle=grass;q.fillRect(0,H*.69,W,H*.31);for(let i=0;i<4;i++){q.fillStyle='#ffffff0d';q.fillRect(0,H*(.71+i*.075),W,H*.035);}
  q.strokeStyle='#ffffff88';q.lineWidth=3;q.beginPath();q.ellipse(W/2,H*.885,W*.44,H*.08,0,0,TAU);q.stroke();
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(back,0,0,W,H);const s=H/470,k=count(t),broken=t>=beat+.25;
  flashes.forEach(([u,v,p])=>{const f=Math.max(0,Math.sin(t*(2+p*4)+p*40)-.9)*10;if(f){x.fillStyle=`rgba(255,255,245,${f})`;x.beginPath();x.arc(u*W,H*(.47+v*.19),2.4,0,TAU);x.fill();}});
  // Helicopter: comes in, hangs over the centre circle, leaves
  const come=easeIn(t,.1,T.come),down=easeIn(t,T.come-.2,T.down),go=easeIn(t,T.away,T.away+1.9),hx=blend(blend(W*1.35,W*.5,come),-W*.5,go),hy=blend(blend(H*.36,H*.41,come),H*.53,down)-go*H*.24+Math.sin(t*3)*3,hs=s*blend(.5,.92,come);
  if(t<T.away+1.9){
   if(down>.2&&go<.6){x.save();x.globalAlpha=down*(1-go);const beam=x.createLinearGradient(0,hy,0,H*.93);beam.addColorStop(0,'#fff6cfaa');beam.addColorStop(1,'#fff6cf00');x.fillStyle=beam;x.beginPath();x.moveTo(hx-14*s,hy+30*s);x.lineTo(hx+14*s,hy+30*s);x.lineTo(hx+105*s,H*.93);x.lineTo(hx-105*s,H*.93);x.fill();
    x.strokeStyle='#ffffff55';x.lineWidth=2;for(let i=0;i<3;i++){const g=(t*1.3+i/3)%1;x.globalAlpha=down*(1-go)*(1-g)*.7;x.beginPath();x.ellipse(hx,H*.9,W*(.1+g*.42),H*(.015+g*.07),0,0,TAU);x.stroke();}x.restore();}
   if(t>T.jump-.5&&t<T.away+.3){x.strokeStyle='#e9dfc4';x.lineWidth=2.5;x.beginPath();x.moveTo(hx,hy+30*hs);x.quadraticCurveTo(hx+Math.sin(t*4)*7,H*.74,W/2,H*.86);x.stroke();}
   x.save();x.translate(hx,hy);x.rotate(-.12*Math.sin(come*Math.PI)-go*.12);x.scale(hs,hs);drawHelicopter(x,t,[a,b]);x.restore();
  }
  if(broken){
   const sparkTime=t-beat-.25;
   for(const side of [.1,.9]){
    const px=W*side,py=H*.87;
    const glow=x.createRadialGradient(px,py,0,px,py,W*.24);
    glow.addColorStop(0,'#fff8c6ec');glow.addColorStop(1,'#ffbd2900');
    x.fillStyle=glow;x.fillRect(0,py-W*.24,W,W*.48);
    x.save();
    for(const [u,v,p] of bits){
     const age=(sparkTime*1.35+p)%1;
     x.globalAlpha=1-age*age;x.fillStyle=v>.5?'#fff7dd':'#ffd157';
     x.fillRect(px+(u-.5)*age*W*.27,py-H*age*(.54+v*.28-.43*age),1.9,3+v*5);
    }
    x.restore();
   }
  }
  // The player slides down the rope and turns to the people
  if(t>T.jump-.3){
   const land=easeIn(t,T.jump-.3,T.land),feet=blend(H*.63,H*.955,land),size=s*blend(.42,1,land),joy=easeIn(t,beat+.2,beat+.7),turn=easeIn(t,T.land,T.land+.6);
   x.fillStyle='#0005';x.beginPath();x.ellipse(W/2,H*.958,46*s*land,8*s*land,0,0,TAU);x.fill();
   x.save();x.globalAlpha=Math.min(1,(t-T.jump+.3)*5);x.translate(W/2,feet-142*size-Math.abs(Math.sin(t*5))*8*joy);x.scale(size,size);drawFigure(x,who,{turn,lift:(1-easeIn(t,T.land-.2,T.land+.2)),cheer:joy});x.restore();
  }
  // The board with running millions
  const bw=Math.min(W*.9,H*.92),bh=H*.215,bx=(W-bw)/2,by=H*.035,shake=broken&&t<beat+.7?Math.sin(t*70)*3:0;
  x.save();x.translate(shake,0);x.fillStyle='#05070d';x.strokeStyle=broken?'#ffcf5c':'#33405c';x.lineWidth=4;x.beginPath();x.roundRect(bx,by,bw,bh,12);x.fill();x.stroke();
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=broken?'#ffd766':'#8fb4e8';x.font=`800 ${bh*.15}px system-ui,sans-serif`;x.fillText(broken?'NOWY REKORD ŚWIATA':'KWOTA TRANSFERU',W/2,by+bh*.17);
  const text=mln(fee*k);x.font=`900 ${Math.min(bh*.44,bw*.145)}px "Arial Black",system-ui,sans-serif`;if(broken){x.shadowColor='#ffb52e';x.shadowBlur=18;}x.fillStyle=broken?'#ffe08a':'#f3f7ff';x.fillText(text,W/2,by+bh*.46,bw*.92);x.shadowBlur=0;
  const lx=bx+bw*.07,lw=bw*.86,ly=by+bh*.87;x.fillStyle='#1c2740';x.fillRect(lx,ly-3,lw,6);x.fillStyle=broken?'#ffcf5c':'#5ab0ff';x.fillRect(lx,ly-3,lw*k,6);
  x.fillStyle='#ff6b6b';x.fillRect(lx+lw*share-1.5,ly-9,3,18);x.font=`800 ${bh*.11}px system-ui,sans-serif`;x.textAlign='right';x.fillStyle='#ffb0a8';x.fillText('stary rekord: '+shirtSurname(old.name)+' '+mln(old.fee),lx+lw*share-7,ly-bh*.12,lw*share-7);x.restore();
  if(broken)paintConfetti(x,bits,t-beat,W,H,['#ffd766',a,b]);
  const flash=broken?Math.exp(-(t-beat-.25)*5)*.8:0;if(flash>.01){x.fillStyle=`rgba(255,250,228,${flash})`;x.fillRect(0,0,W,H);}
 };
 playScene(canvas,{setup,paint,end:T.top+.8});
}
const recordNews=paid=>'jest najdroższym piłkarzem świata! '+paid.to+' płaci '+mln(paid.fee)+' 🚁';
// The biggest transfer in the world gets the whole show, the player's own best one a short announcement.
const paidScene=paid=>paid.record?recordScene(paid):dealScene(paid);
function recordShow(canvas,c){
 if(typeof epicTransferStage!=='function')return recordStage(canvas,c);
 const plan=epicPlan(c),live=()=>canvas.isConnected;
 // Picture and music start together.
 showReady().then(()=>{if(live()){canvas.closest?.('.sceneBox')?.classList.add('go');epicTransferStage(canvas,{...c,plan,moments:epicMoments()});epicSound(plan,live);}});
}
function recordScene(paid){
 return {t:'Najdroższy piłkarz świata!',sub:`<span class=recordRoute>${careerCrest(paid.from,34)} ${esc(paid.from)} → ${careerCrest(paid.to,34)} ${esc(paid.to)}</span><strong>${mln(paid.fee)}</strong> · poprzedni rekord ${esc(paid.old.name)} (${mln(paid.old.fee)})`,scene:{type:'record',who:selfPerson(),fee:paid.fee,old:paid.old,from:paid.from,to:paid.to,button:'Na murawę',...(typeof epicTransferStage==='function'?{hold:epicPlan(paid).break+.3}:{})}};
}
function recordLostText(l){
 const time=l.years===1?'rok':l.years+' '+(l.years%10>1&&l.years%10<5&&(l.years<10||l.years>20)?'lata':'lat');
 return `<b>${esc(l.name)}</b> przechodzi do ${esc(l.to)} za <b>${mln(l.fee)}</b>. Twoje ${mln(l.mine)} było rekordem świata przez ${time}.`;
}
function recordCard(){
 const list=transferRecords(G),top=list.at(-1);
 return `<section class="card feeCard"><h3>💶 Rekord transferowy świata</h3><div class=feeTop><b>${mln(top.fee)}</b><div><strong>${esc(top.name)}${top.self?' (Ty)':''}</strong><span>${esc(top.to)} · ${top.y}</span></div></div>
 ${list.length>1?`<ol>${list.slice(-5,-1).reverse().map(r=>`<li class="${r.self?'mine':''}"><span>${r.y}</span><b>${esc(r.name)}</b><span>${mln(r.fee)}</span></li>`).join('')}</ol>`:'<p class=mut>Nikt jeszcze nie pobił tej kwoty.</p>'}</section>`;
}
function feeRow(o){
 const fee=transferFee(G,o);if(!fee)return '';
 return `<span>Kwota transferu</span><b>${fmtV(fee)}</b>`;
}
const recordBanner=o=>beatsRecord(G,o)?`<div class=feeBanner><i aria-hidden=true>🚁</i><div><b>Pobijesz rekord świata</b><span>Ten klub zapłaci ${mln(transferFee(G,o))}. Rekord to ${mln(transferRecords(G,G.year+1).at(-1).fee)}.</span></div></div>`:'';

// ===== KARTY I OKŁADKI: pamiątka z każdego sezonu =====
// Both are worked out from the history, so old careers have them too and saves stay small.
// label, background, accent, text, pattern, special
const CARD_KINDS={
 legend:['Legenda',['#3a2706','#080604'],'#f0c75e','#ffe9ad','rays',1],gold:['Złota Piłka',['#fff3bd','#c07f0d'],'#6b3f05','#2f1a02','rays',1],
 world:['Mistrz świata',['#0f7a5a','#03211a'],'#f0c75e','#f4fff8','rays',1],triple:['Potrójna korona',['#7c1440','#1d0410'],'#f0c75e','#fff0f5','facets',1],
 cl:['Król Europy',['#2338a0','#060a2c'],'#d5deea','#ffffff','stars',1],euro:['Mistrz Europy',['#1763b8','#071a3d'],'#ffd766','#ffffff','stars',1],
 story:['Cel życia',['#7a3f8f','#1d0b2b'],'#ffd9f2','#fff4fc','rays',1],home:['Powrót do korzeni',['#c9622f','#3c1a10'],'#ffd79a','#fff6e8','rays',1],record:['Rekord transferowy',['#0f6a50','#04201a'],'#7dffb8','#effff7','lines',1],
 champion:['Mistrz kraju',['#b3152f','#2a050d'],'#ffd7a0','#ffffff','facets',1],king:['Król sezonu',['#6a35a8','#1a0b33'],'#e5b8ff','#ffffff','lines',1],
 super:['Super Złota Piłka',['#fff8dc','#9c6a12'],'#6b3f05','#2f1a02','burst',1],xi:['Jedenastka dekady',['#39404f','#090b10'],'#f0c75e','#fff6da','hex',1],
 el:['Król czwartków',['#ff7a1a','#341003'],'#ffd9a0','#fff4e8','burst',1],ecl:['Zdobywca Konferencji',['#1fae66','#03240f'],'#c8ffd9','#f3fff6','waves',1],cup:['Zdobywca pucharu',['#3a7cc4','#0a1c33'],'#e3edf7','#ffffff','facets',1],
 best:['Piłkarz sezonu',['#e0407f','#2b0718'],'#ffd3e4','#fff5f9','burst',2],immortal:['Nietykalny',['#1c1d24','#000000'],'#ff4a3d','#fff1ee','cracks',2],perfect:['Sezon idealny',['#f6f0ff','#8d7bd0'],'#4b2f9a','#1d1147','stars',2],
 goals:['Maszyna do goli',['#f0452c','#2c0503'],'#ffd23f','#fff6e8','burst',2],assists:['Dyrygent',['#00a3a3','#032a33'],'#b8fff4','#f0fffd','waves',2],wall:['Mur nie do przejścia',['#7f8ea3','#1c2430'],'#ffffff','#ffffff','bricks',2],
 wonder:['Cudowne dziecko',['#ffcf3f','#d6470f'],'#7a1d00','#3a0d00','stars',2],saviour:['Ratownik klubu',['#ff5a5a','#3d0610'],'#fff0c4','#ffffff','rays',1],low:['Mistrz niższej ligi',['#7fbf5a','#1c3a12'],'#f6ffd9','#ffffff','facets',0],
 iron:['Żelazny',['#a9b4c2','#39424f'],'#141a22','#10151c','hex',0],veteran:['Stary mistrz',['#c8a87a','#4a3018'],'#2a1808','#241505','waves',0],transfer:['Nowe barwy',['#3f8cff','#0a1f52'],'#d6ff5a','#ffffff','lines',0],rough:['Trudny sezon',['#4a5260','#12151b'],'#c4ccd8','#eef2f8','cracks',0],
 elite:['Piłkarz dekady',['#2a1458','#05030c'],'#ffd766','#fff3c9','elite',1],
 fworld:['Noc mistrzów świata',['#c98a1c','#1d0f02'],'#ffe08a','#fff8e2','rays',1],feuro:['Noc mistrzów Europy',['#1c58b8','#040d2a'],'#ffd766','#f5f9ff','stars',1],fcl:['Noc Ligi Mistrzów',['#2a3f9e','#04061c'],'#dfe8f6','#ffffff','stars',1],
 flow:['Święto w okolicy',['#6fa04a','#12220a'],'#f6ffd9','#fbfff0','rays',1],ftitle:['Feta mistrza',['#d9562b','#26080a'],'#ffd9a0','#fff8f0','rays',1],fcup:['Krajowy puchar',['#3f7f8f','#05161d'],'#d6f4ff','#f2fcff','lines',1],feuropa:['Noc w Europie',['#e0651a','#260a02'],'#ffd9a0','#fff6ea','burst',1],
 lworld:['Tak blisko mundialu',['#3b4a63','#05080f'],'#cdd8e6','#eef3fa','lines',1],leuro:['Tak blisko złota',['#33527a','#040914'],'#c4d6ea','#eef4fb','lines',1],lcl:['Tak blisko uszatego',['#3a3f70','#05050f'],'#d0d3ea','#f1f2fb','lines',1],
 sig:['Popisowe zagranie',['#ff6a2b','#2a0616'],'#ffe27a','#fff8ec','lines',1],curse:['Koniec klątwy',['#6a35a8','#0a0414'],'#a8ffb8','#f6efff','cracks',1],loyal:['Wierność barwom',['#c21f3a','#23040b'],'#ffd9c2','#fff6f2','rays',1],
 week:['Gwiazda tygodnia',['#19c2ff','#0b1f6b'],'#fff27a','#ffffff','burst',1],
 tree:['Choinka',['#0f5a3c','#021410'],'#ffd766','#fffbe8','snow',1],
 nye:['Sylwestrowa noc',['#1b2a6b','#050716'],'#ffd766','#fff8e0','stars',1],piccolo:['Piccolo',['#c8385f','#2a0716'],'#ffe2b0','#fff6ee','burst',1],dance:['Król parkietu',['#8a2fd0','#14041f'],'#7df3ff','#fdf2ff','facets',1],
 sparkler:['Zimne ognie',['#23405f','#04080f'],'#ffe28a','#fffaf0','burst',1],sleigh:['Kulig',['#4f9ad0','#0a2036'],'#ffe0b0','#f6fcff','snow',1],sunrise:['Pierwszy trening',['#ff9a6a','#3a1440'],'#ffe9b8','#fff8f0','rays',1],ice:['Noworoczny mors',['#9fe4ff','#12507a'],'#eafcff','#f6feff','snow',1],
 king:['Król Sylwestra',['#2b1a70','#070414'],'#ffcf4a','#fff6d8','elite',1],rocket:['Jedna na miliard',['#ff5a1f','#1a0308'],'#ffe14d','#fff6e0','burst',1],nyecrown:['Sylwestrowa korona',['#2b1a70','#070414'],'#ffcf4a','#fff6d8','facets',1],
 debut:['Debiut',['#f1faf3','#8fbfa2'],'#1c6b47','#0f2b1e','net',0],diamond:['Klasa światowa',['#1a5566','#050f16'],'#7be3ff','#f0fcff','facets',0],
 goldish:['Złota karta',['#f2d06b','#98690f'],'#5b3a05','#2d1c02','lines',0],silver:['Srebrna karta',['#e6ecf1','#8593a1'],'#33424f','#17212b','lines',0],bronze:['Brązowa karta',['#e3a670','#7c4520'],'#4a2610','#271205','lines',0],
 trick:['Król hat-tricków',['#ff5a2a','#3a0a05'],'#ffe14d','#fff6e8','burst',0],derbyking:['Król derbów',['#a3122c','#17040a'],'#ffcf6a','#fff4ee','cracks',0],late:['Ostatnia minuta',['#20489a','#050a1e'],'#ffd24a','#f4f8ff','lines',0],skipper:['Kapitan',['#7a5a24','#1c1206'],'#ffe2a0','#fff8e8','rays',0],
 bricks:['Mur',['#268190','#0d263d'],'#79facf','#ffffff','facets',2],spider:['Pająk',['#8025b9','#230f49'],'#e3adff','#ffffff','cracks',1],goalline:['Wybicie z linii',['#0c4d9e','#0b1f49'],'#79eaff','#ffffff','lines',1],rearguard:['Kapitan obrony',['#b7431b','#401a27'],'#ffd36b','#ffffff','rays',1]
};
// ----- Edycje: rzadsze wydania zwykłych kart -----
// name, background, accent, text, pattern, weight
const EDITIONS={
 fire:['Ogień',['#ff8a1f','#4a0a02'],'#ffe14d','#fff6e0','burst',20],ice:['Lód',['#d8f6ff','#2f7fb0'],'#0d4a75','#062a45','facets',18],neon:['Neon',['#3a0f6e','#07021a'],'#2fe0ff','#ffe6ff','grid',16],
 shade:['Sigma',['#3c4048','#050607'],'#f4f6fa','#ffffff','lines',14],retro:['Retro',['#ffb35c','#7a1f5c'],'#fff0c9','#fff7e6','sunset',11],toxic:['Toksyczna',['#b6ff3d','#123a06'],'#0f3a04','#0a2603','cracks',9],
 storm:['Burza',['#37508f','#060a1c'],'#ffe95a','#f4f8ff','cracks',9],chrome:['Chrom',['#f2f6fa','#5c6b7c'],'#1b2430','#0e151e','facets',5],graffiti:['Graffiti',['#ff4f8b','#26104a'],'#8dff5a','#fff7ff','burst',8],
 bloom:['Kwiat wiśni',['#ffe3ee','#d0648f'],'#8a1f4c','#4a0d28','stars',7],galaxy:['Galaktyka',['#5a2fb8','#050214'],'#ffd9ff','#ffffff','galaxy',3.5],holo:['Hologram',['#dff9ff','#9a8cff'],'#2a1f7a','#140d45','holo',1.5]
};
const RARE_EDITIONS=['galaxy','holo'],PLAIN_KINDS=/^(debut|diamond|goldish|silver|bronze|transfer|iron|veteran|rough|low|trick|derbyking|late|skipper)$/,NO_EDITION=/^(gold|legend|tree|elite|super|world|triple|xi|immortal|week|nye|piccolo|dance|sparkler|sleigh|sunrise|ice|king|rocket|nyecrown)$/;
// Cards that can be won only for some time, and what is already gone for good.
const LIMITED_POSE={nye:'eaNight',piccolo:'eaPiccolo',dance:'eaDance',sparkler:'eaSparkler',sleigh:'eaSleigh',sunrise:'eaSunrise',ice:'eaIce',king:'eaKing',rocket:'eaRocket',nyecrown:'eaTriple'};
// Ordinary cards for seasons with a story of their own.
const MARK_POSE={trick:'eaTrick',derbyking:'eaDerby',late:'eaLate',skipper:'eaSkipper',bricks:'dfBricks',spider:'dfSpider',goalline:'dfGoalline',rearguard:'dfRearguard'};
const BACK_CARDS=['bricks','spider','goalline','rearguard'];
const isLimited=c=>Object.hasOwn(LIMITED_POSE,c.kind)||c.kind==='tree'||c.ed==='retro';
// The painted themes of the event live next to its scenes.
if(typeof EA_THEMES!=='undefined')for(const [k,row] of Object.entries(EA_THEMES)){const all=/^(storm|chrome|graffiti)$/.test(k)?EDITIONS:CARD_KINDS;all[k]=[...row.slice(0,5),all[k][5]];}
// Seasons before the New Year had other editions: Retro is no longer printed, three new ones took its place.
const EDITION_SETS={old:Object.keys(EDITIONS).filter(id=>!/^(storm|chrome|graffiti)$/.test(id)),now:Object.keys(EDITIONS).filter(id=>id!=='retro')};
// The season itself decides, so opening the game again never changes the card.
function cardEdition(kind,name,h){
 if(NO_EDITION.test(kind))return '';
 const r=seeded(['edycja',name,h.y,h.club,h.m,h.g,h.a,h.rt].join('|'));if(r()>(PLAIN_KINDS.test(kind)?.42:.16))return '';
 const set=EDITION_SETS[h.v>=3?'now':'old'];let n=r()*set.reduce((s,id)=>s+EDITIONS[id][5],0);return set.find(id=>(n-=EDITIONS[id][5])<0)||'fire';
}
const cardTheme=c=>{const e=EDITIONS[c.ed],own=CARD_KINDS[c.kind],k=c.pose==='eaTriple'&&typeof CROWN_ART!=='undefined'?[own[0],...(c.kind==='nyecrown'&&CROWN_ART.nyeTheme||CROWN_ART.theme).slice(1)]:own;return e?[k[0],e[1],e[2],e[3],e[4]]:k;};
const cabOf=y=>(G.cab||[]).filter(c=>c.y===y);
const ovrKind=n=>n>=88?'diamond':n>=75?'goldish':n>=60?'silver':'bronze';
const BIG_WIN={gold:/^ZŁOTA PIŁKA$/,world:/^Mistrzostwa Świata/,triple:/^Potrójna korona/,cl:/^Liga Mistrzów$/,euro:/^(Euro\b|Mistrzostwa Europy)/};
function seasonKind(h,i,crown=false){
 const names=cabOf(h.y).map(c=>c.t),has=r=>names.some(t=>r.test(t));
 // The triple crown has a card of its own, next to the card of the season.
 for(const kind in BIG_WIN)if((crown||kind!=='triple')&&has(BIG_WIN[kind]))return kind;
 if(G.origin?.won===h.y)return 'story';
 if(G.homecoming?.y===h.y&&G.homecoming.club===h.club)return 'home';
 if(has(/^Najdroższy/))return 'record';
 if(names.some(t=>t.startsWith('Mistrzostwo — ')&&LG.some(l=>l.t>=7&&t.endsWith('— '+l.n))))return 'champion';
 // Seasons from before the great new deck keep the card they have always had.
 if(!h.v)return has(/^(Król|Obrońca sezonu|Złota Rękawica)/)?'king':i===0?'debut':ovrKind(h.ovr||0);
 const old=(originOf(G)?.age||16)+h.y-G.hist[0].y,busy=h.m>=20;
 if(names.includes('SUPER ZŁOTA PIŁKA'))return 'super';if(names.includes(DECADE_XI))return 'xi';
 if(has(/^Liga Europy$/))return 'el';if(has(/^Liga Konferencji$/))return 'ecl';
 if(has(/^(Ratunek dla klubu|Wierny w trudnym roku)/))return 'saviour';
 if(BACK_CARDS.includes(h.mk))return h.mk;
 if((h.ovr||0)>=95)return 'immortal';if(h.rt>=7.95&&busy)return 'perfect';if(h.g>=36)return 'goals';if(h.a>=30)return 'assists';if(['DEF','GK'].includes(G.p.pos)&&(h.clean||0)>=15)return 'wall';
 if(old<=19&&h.ovr>=66&&i>0)return 'wonder';
 if(has(/^(Król|Obrońca sezonu|Złota Rękawica)/))return 'king';if(has(/^Piłkarz sezonu/))return 'best';if(cabOf(h.y).some(c=>c.i==='🏅'))return 'cup';
 if(i===0)return 'debut';
 if(h.mk&&Object.hasOwn(MARK_POSE,h.mk))return h.mk;
 if(names.some(t=>t.startsWith('Mistrzostwo — ')))return 'low';
 if(old>=35&&h.m>=15)return 'veteran';if(h.m>=39)return 'iron';if(h.rt&&h.rt<6.3&&busy)return 'rough';if(!G.hist.slice(0,i).some(o=>o.club===h.club)&&(h.ovr||0)<88)return 'transfer';
 return ovrKind(h.ovr||0);
}
// The shirt worn in that club back then.
const lookIn=(y,club,pos=G.p.pos)=>person(G.p.name,{you:true,year:y,pos,club,num:cleanNumber(G.p.clubNums?.[club])||ownNumber(G.p)});
const comma=v=>Number(v||0).toFixed(1).replace('.',',');
function seasonCard(i){
 const h=G.hist[i],kind=seasonKind(h,i),pos=G.p.pos,won=cabOf(h.y);
 // Which one of its kind: the fifth Golden Ball is shown with five fingers.
 const nth=BIG_WIN[kind]?(G.cab||[]).filter(c=>c.y<=h.y&&BIG_WIN[kind].test(c.t)).length:0;
 return {id:'s'+h.y,nth,ed:h.v?cardEdition(kind,G.p.name,h):'',hat:h.hat||false,pose:cardPose(kind,pos,G.p.name,i,nth,!h.v),y:h.y,kind,name:G.p.name,pos,club:h.club,ovr:h.ovr||0,who:lookIn(h.y,h.club,pos),foot:sy(h.y),
  stats:[[h.m,'mecze'],...ownNumbers(pos,h).slice(0,2),[comma(h.rt),'ocena'],[h.pos+'.','w lidze'],[won.length,'nagrody']],
  back:{title:h.club,line:h.lg+' · '+h.pos+'. miejsce',won:cardWins(won),text:seasonCover(i).lede}};
}
// The same trophy once, with every season it was won in.
const winName=t=>t.replace(/ \d{4} — mistrzostwo$/,'');
function cardWins(list){
 const all=new Map();
 for(const w of [...list].sort((a,b)=>a.y-b.y)){const t=winName(w.t);if(!all.has(t))all.set(t,{t,i:w.i,y:[]});all.get(t).y.push(w.y);}
 return [...all.values()].sort((a,b)=>trophyRank(a.t)-trophyRank(b.t));
}
// Clubs in order, with the first and the last season of each stay.
function cardClubs(){
 const all=[];
 for(const h of G.hist){if(!h.m)continue;const last=all.at(-1);if(last?.[0]===h.club)last[2]=h.y;else all.push([h.club,h.y,h.y]);}
 return all;
}
function legendCard(){
 const c=G.career;if(!c)return null;
 const club=clubLegacies(G)[0]?.club||clubOf().name;
 return {id:'legenda',y:9999,kind:'legend',nth:c.balls||0,hat:G.hist.at(-1)?.hat||false,pose:cardPose('legend',c.pos,c.name,0,c.balls),name:c.name,pos:c.pos,club,ovr:c.peak,who:person(c.name,{you:true,pos:c.pos,club}),foot:G.hist.length?G.hist[0].y+' – '+(G.hist.at(-1).y+1):'',
  stats:[[c.m,'mecze'],...ownNumbers(c.pos,c).slice(0,2),[c.titles,'trofea'],[c.caps,'w kadrze'],[c.balls,'Złote Piłki']],
  back:{title:'Cała kariera',line:c.seasons+' sezonów · '+careerScore(c)+' pkt',won:cardWins(G.cab||[]),clubs:cardClubs(),text:''}};
}
// ----- Święta: karty z sezonów rozegranych w święta dostają czapki -----
const TREE_ODDS=1/400;
const santaCard=()=>santaDay()?'<section class="card santaDay"><svg viewBox="-26 -46 66 46" width="66" height="46" aria-hidden="true"><path d="M-17-10Q-15-41 7-41 29-40 33-13L27-10Q23-25 17-24V-10Z" fill="#d9192f"/><rect x="24" y="-15" width="13" height="13" rx="6" fill="#fffdf6"/><rect x="-21" y="-18" width="42" height="11" rx="5.5" fill="#fffdf6"/></svg><div><b>Świąteczny dzień kart</b><p>Na kartach z dzisiejszych sezonów czapka Mikołaja zostaje na zawsze.</p></div></section>':'';
// The rarest card of all. Nobody is told how to find it.
function treeCard(){
 const i=G?.tree?G.hist.findIndex(h=>h.y===G.tree.y):-1;if(i<0)return null;
 const c=seasonCard(i);return {...c,id:'choinka',kind:'tree',pose:'tree',nth:0,hat:false,back:{...c.back,text:'Mało kto wierzy, że ta karta istnieje. Pojawiła się w Święta 2026 i nikt nie wie, kiedy wróci.'}};
}
// ----- Super Złota Piłka: osobna karta za całą dekadę -----
const SUPER_BALL='SUPER ZŁOTA PIŁKA',superYears=()=>(G?.cab||[]).filter(c=>c.t===SUPER_BALL&&(G.hist||[]).some(h=>h.y<=c.y&&h.m)).map(c=>c.y);
function eliteCard(y){
 const from=(G.decades||[]).find(d=>d.to===y)?.from??y-9,years=G.hist.filter(h=>h.m&&h.y>=from&&h.y<=y),last=years.at(-1);if(!last)return null;
 const pos=G.p.pos,won=(G.cab||[]).filter(c=>c.y>=from&&c.y<=y),sum=k=>years.reduce((s,h)=>s+(h[k]||0),0),m=sum('m'),balls=won.filter(c=>BIG_WIN.gold.test(c.t)).length;
 return {id:'dekada'+y,nth:0,ed:'',hat:false,pose:'elite',y,kind:'elite',name:G.p.name,pos,club:last.club,ovr:Math.max(...years.map(h=>h.ovr||0)),who:lookIn(last.y,last.club,pos),foot:from+' – '+(y+1),
  stats:[[m,'mecze'],...ownNumbers(pos,{m,g:sum('g'),a:sum('a'),saves:sum('saves'),clean:sum('clean')}).slice(0,2),[comma(years.reduce((s,h)=>s+(h.rt||0)*h.m,0)/m),'ocena'],[won.length,'nagrody'],[balls,'Złote Piłki']],
  back:{title:'Najlepszy piłkarz dekady',line:'Super Złota Piłka · '+from+' – '+(y+1),won:cardWins(won),clubs:[],text:'Taką nagrodę wręcza się raz na dziesięć lat i dostaje ją tylko jeden piłkarz na świecie.'}};
}
// ----- Potrójna korona: osobna karta za każdy taki sezon, obok karty sezonu -----
const crownYears=()=>[...new Set((G?.cab||[]).filter(c=>BIG_WIN.triple.test(c.t)).map(c=>c.y))].sort((a,b)=>a-b);
function crownCard(y){
 const i=(G.hist||[]).findIndex(h=>h.y===y&&h.m);if(i<0)return null;
 const c=seasonCard(i),nth=crownYears().indexOf(y)+1;
 return {...c,id:'korona'+y,kind:'triple',nth:1,ed:'',hat:false,pose:cardPose('triple',c.pos,c.name,i,1),
  back:{...c.back,line:'Potrójna korona'+(nth>1?' · '+nth+'. raz':''),text:'Liga, puchar kraju i Liga Mistrzów w jednym sezonie. Trzy puchary, jedna korona.'}};
}
// ----- Pozy: każda karta zatrzymuje inną chwilę -----
// Arms are listed as on the picture: the right one first. Without a pose of its own the card just cheers.
const POSE_ARMS={siu:[[54,-10,10],[74,22,16]],sky:[[54,-68,-4],[42,-112,-6]],fold:[[46,2,-12],[-13,-9,-30]],foldLow:[[45,6,-12],[-15,4,-28]],rub:[[43,-2,-18],[-20,-22,-30]],point:[[42,-20,-20],[2,-51,-32]],salute:[[60,-56,-4],[29,-86,-14]],temple:[[60,-52,-4],[31,-82,-8]],flex:[[64,-38,0],[56,-78,-4]],roar:[[58,-8,-4],[45,-40,-24]],
 zen:[[56,2,-6],[66,-22,-22]],selfie:[[62,-52,-8],[82,-88,-14]],badge:[[45,-6,-12],[12,-25,-30]],scarf:[[54,-74,-4],[58,-114,-6]],shirt:[[46,-16,-16],[31,-32,-30]],hug:[[44,0,-10],[15,14,-30]],ball:[[46,0,-10],[20,16,-30]],onhead:[[54,-60,-4],[31,-98,-12]],catch:[[46,-2,-12],[20,-10,-32]],stop:[[56,-46,-6],[66,-92,-18]],
 // Sigma
 rest:[[54,2,-6],[58,34,-16]],calm:[[54,-2,-10],[62,8,-26]],open:[[62,-20,2],[98,2,-2]],pray:[[43,4,-14],[3,-20,-30]],jaw:[[46,-20,-16],[15,-50,-28]],mouth:[[48,-26,-18],[4,-62,-32]],eyeV:[[54,-48,-10],[21,-80,-18]],collar:[[54,-28,-12],[23,-46,-26]],backed:[[50,-2,14],[18,18,22]],wrist:[[47,2,-14],[-13,-10,-30]],tap:[[46,-14,-16],[12,-22,-34]],palmHi:[[54,-6,-10],[60,-38,-26]],palmLo:[[54,6,-10],[60,12,-26]],guard:[[46,-10,-14],[19,-36,-30]],micUp:[[47,-10,-16],[8,-40,-30]],strumL:[[56,0,-10],[66,-26,-24]],strumR:[[48,8,-12],[8,16,-32]],tip:[[54,-70,-4],[49,-122,-6]],xL:[[47,4,-14],[-19,-14,-30]],xR:[[47,6,-14],[-19,-8,-34]],tuck:[[52,-2,-4],[30,26,-14]],side:[[56,-34,-4],[70,-84,-10]],perch:[[62,-36,-4],[62,-78,-14]],deck:[[50,4,-12],[42,30,-28]],feed:[[47,-12,-16],[12,-52,-30]],bowl:[[46,2,-12],[16,14,-30]],halfHeart:[[45,-14,-16],[5,-20,-32]],kiss:[[48,-30,-16],[5,-58,-32]],flexUp:[[62,-34,0],[50,-78,-6]]};
// ----- Rekwizyty: rysowane na postaci (głowa ma środek w 0,-73) -----
const HAND_SIGNS={shaka:[[-20,-6],[15,-17]],rock:[[-8,-21],[10,-18]],ok:[[-2,-23],[5,-21],[11,-16]]};
const inkOf=(q,path,fill,w=3)=>{q.lineJoin='round';q.lineWidth=w+2;q.strokeStyle='#070b16';q.stroke(path);q.fillStyle=fill;q.fill(path);};
const TORSO='M-15-54Q0-46 15-54L36-43 34-14 28 40Q0 47-28 40L-34-14-36-43Z';
const GEAR={
 shades(q){inkOf(q,new Path2D('M-15-79H15V-74Q14-67 7-67 1-67 1-74H-1Q-1-67-7-67-14-67-15-74Z'),'#0c0f18',1);q.fillStyle='#ffffff55';q.fill(new Path2D('M-12-77H-7L-10-70ZM4-77H9L6-70Z'));},
 phones(q){q.lineWidth=9;q.strokeStyle='#070b16';const arc=new Path2D('M-18-74Q-20-101 0-101 20-101 18-74');q.stroke(arc);q.lineWidth=5;q.strokeStyle='#f3f5fa';q.stroke(arc);for(const d of [-1,1]){const p=new Path2D();p.roundRect(d*18-6,-82,12,20,5);inkOf(q,p,'#ff3d6e',2);}},
 hood(q){const p=new Path2D('M-32-46Q-33-106 0-108 33-106 32-46 18-36 0-36-18-36-32-46Z');p.ellipse(0,-72,14.5,18.5,0,0,7);q.lineWidth=4;q.strokeStyle='#070b16';q.stroke(p);q.fillStyle='#262b36';q.fill(p,'evenodd');q.strokeStyle='#ffffff22';q.lineWidth=2;q.stroke(new Path2D('M-22-60Q-23-97 0-98 23-97 22-60'));q.strokeStyle='#dfe5ee';q.lineWidth=2.4;q.stroke(new Path2D('M-7-38-9-14M7-38 9-16'));},
 halo(q){q.save();q.shadowColor='#ffe98a';q.shadowBlur=18;q.strokeStyle='#ffe27a';q.lineWidth=5;q.beginPath();q.ellipse(0,-107,19,6,0,0,7);q.stroke();q.restore();},
 horns(q){for(const d of [-1,1])inkOf(q,new Path2D(`M${d*6}-90Q${d*20}-92 ${d*21}-112 ${d*12}-104 ${d*3}-93Z`),'#d9192f',2);},
 tophat(q){inkOf(q,new Path2D('M-24-88H24V-82H-24Z M-15-88-17-122H17L15-88Z'),'#14161f');q.fillStyle='#b3152f';q.fillRect(-15,-96,30,7);},
 cowboy(q){inkOf(q,new Path2D('M-36-92Q-22-82 0-84 22-82 36-92 30-76 0-76-30-76-36-92Z M-16-84Q-19-112-7-110 0-104 7-110 19-112 16-84Z'),'#8a5a2b');q.fillStyle='#3a2410';q.fillRect(-16,-90,32,5);q.fillStyle='#ffd23f';q.beginPath();q.arc(0,-88,4,0,7);q.fill();},
 chef(q){inkOf(q,new Path2D('M-15-86V-100Q-28-104-22-116-14-124-6-118 0-128 8-118 18-124 23-114 27-104 15-100V-86Z'),'#fdfefe');q.fillStyle='#dfe6ee';q.fillRect(-15,-91,30,5);},
 pirate(q){inkOf(q,new Path2D('M-34-84Q-26-112 0-112 26-112 34-84 0-96-34-84Z'),'#14161f');q.fillStyle='#fff';q.beginPath();q.arc(0,-103,5,0,7);q.fill();q.fillRect(-7,-97,14,2);q.fillStyle='#0c0f18';q.beginPath();q.ellipse(6,-74,5,4.6,0,0,7);q.fill();q.lineWidth=2;q.strokeStyle='#0c0f18';q.stroke(new Path2D('M-14-84 14-68'));},
 band(q){q.lineWidth=9;q.strokeStyle='#070b16';const p=new Path2D('M-15-84Q0-88 15-84');q.stroke(p);q.lineWidth=6;q.strokeStyle='#fdfefe';q.stroke(p);q.fillStyle='#d9192f';q.beginPath();q.arc(0,-86,3.4,0,7);q.fill();q.lineWidth=5;q.strokeStyle='#fdfefe';q.stroke(new Path2D('M16-84 34-94M16-83 36-82'));},
 mask(q){inkOf(q,new Path2D('M-17-81Q-8-85 0-79 8-85 17-81 16-68 7-68 1-69 0-73-1-69-7-68-16-68-17-81Z'),'#10131c',1);q.fillStyle='#fff';for(const u of [-7,7]){q.beginPath();q.ellipse(u,-75,4,2.4,u<0?.2:-.2,0,7);q.fill();}},
 ninja(q){inkOf(q,new Path2D('M-16-69Q0-64 16-69L14-52Q0-44-14-52Z'),'#14161f',1);inkOf(q,new Path2D('M-16-80Q-16-97 0-97 16-97 16-80 0-85-16-80Z'),'#14161f',1);},
 laurel(q){for(const d of [-1,1])for(let i=0;i<6;i++){const w=.1+i*.24,u=d*Math.cos(w)*18,v=-78-Math.sin(w)*17;q.save();q.translate(u,v);q.rotate(d*(-1.1+i*.22));q.fillStyle='#3d2a05';q.beginPath();q.ellipse(0,0,4.4,8,0,0,7);q.fill();q.fillStyle='#ffd24a';q.beginPath();q.ellipse(0,0,2.8,6.4,0,0,7);q.fill();q.restore();}},
 viking(q){inkOf(q,new Path2D('M-18-80Q-19-102 0-102 19-102 18-80 0-86-18-80Z'),'#9aa7b6');q.fillStyle='#d9b45a';q.fillRect(-2.5,-101,5,17);for(const d of [-1,1])inkOf(q,new Path2D(`M${d*16}-90Q${d*34}-92 ${d*33}-114 ${d*24}-103 ${d*14}-98Z`),'#fff6dc',2);},
 chain(q){for(const [w,c] of [[8,'#3d2a05'],[5,'#ffd24a']]){q.lineWidth=w;q.strokeStyle=c;q.setLineDash([5,3]);q.stroke(new Path2D('M-17-50Q-16-14 0-10 16-14 17-50'));}q.setLineDash([]);drawBall(q,0,-4,10,true);},
 suit(q){inkOf(q,new Path2D(TORSO),'#161922');q.fillStyle='#fbfcff';q.fill(new Path2D('M-10-51Q0-46 10-51L0 2Z'));inkOf(q,new Path2D('M-14-53-4-38 0 4-22-26ZM14-53 4-38 0 4 22-26Z'),'#232836',1);q.fillStyle='#d9b45a';for(const v of [14,26]){q.beginPath();q.arc(0,v,2,0,7);q.fill();}q.fillStyle='#fff';q.fill(new Path2D('M16-22H25L24-28 21-25 18-29Z'));},
 bow(q){inkOf(q,new Path2D('M0-45-10-51V-39L0-44 10-39V-51Z'),'#b3152f',1);},
 tie(q){inkOf(q,new Path2D('M-4-48H4L2-42 6-14 0-6-6-14-2-42Z'),'#b3152f',1);},
 hoodie(q){inkOf(q,new Path2D(TORSO),'#262b36');q.strokeStyle='#ffffff26';q.lineWidth=2;q.stroke(new Path2D('M-18 12H18L24 34H-24Z'));},
 toga(q){inkOf(q,new Path2D(TORSO),'#fbf7ec');inkOf(q,new Path2D('M-36-43-15-54 34 20 28 40 6 44Z'),'#8c1c3a',1);q.strokeStyle='#ffd24a';q.lineWidth=2.4;q.stroke(new Path2D('M-15-54 34 20'));q.strokeStyle='#cfc7b2';q.lineWidth=1.6;q.stroke(new Path2D('M16-38Q10-28 14-14M-24-2Q-16 14-20 36'));},
 apron(q){inkOf(q,new Path2D('M-14-44H14L18-20Q28-14 27 40H-27Q-28-14-18-20Z'),'#fdfefe');q.fillStyle='#d9192f';q.font='900 11px system-ui,sans-serif';q.textAlign='center';q.fillText('SZEF',0,-6);},
 cape(q){q.fillStyle='#d9192f';for(const d of [-1,1]){q.beginPath();q.arc(d*17,-48,5,0,7);q.fill();}},
 paint(q){q.lineWidth=3;for(const d of [-1,1]){q.strokeStyle='#ffffff';q.stroke(new Path2D(`M${d*6}-68 ${d*13}-66`));q.strokeStyle='#d9192f';q.stroke(new Path2D(`M${d*6}-65 ${d*12}-63`));}},
 tears(q){q.fillStyle='#8fe3ff';for(const d of [-1,1]){q.fill(new Path2D(`M${d*7}-70Q${d*13}-58 ${d*9}-54 ${d*4}-56 ${d*7}-70Z`));}},
 glow(q){q.save();q.shadowColor='#5ff0ff';q.shadowBlur=22;q.fillStyle='#d8fdff';for(let i=0;i<3;i++)for(const u of [-5.5,5.5]){q.beginPath();q.ellipse(u,-74,3.6,2.4,0,0,7);q.fill();}q.restore();q.strokeStyle='#5ff0ff88';q.lineWidth=2;q.stroke(new Path2D('M8-75Q26-80 40-73M-8-75Q-26-80-40-73'));},
 redeyes(q){q.save();q.shadowColor='#ff2a2a';q.shadowBlur=20;q.fillStyle='#ff5a4a';for(let i=0;i<3;i++)for(const u of [-5.5,5.5]){q.beginPath();q.ellipse(u,-74,3.4,2,u<0?.25:-.25,0,7);q.fill();}q.restore();}
};
// Things held in the hands: drawn after the whole figure.
const PROPS={
 mic(q){q.save();q.translate(-8,-50);q.rotate(.5);const p=new Path2D();p.roundRect(-3,0,6,26,2);inkOf(q,p,'#22262f',2);const b=new Path2D();b.arc(0,-4,8,0,7);inkOf(q,b,'#c9d2dd',2);q.restore();},
 mug(q){const p=new Path2D();p.roundRect(-20,-64,20,20,4);q.lineWidth=5;q.strokeStyle='#070b16';q.beginPath();q.arc(-22,-54,6,0,7);q.stroke();inkOf(q,p,'#fdfefe',2);q.strokeStyle='#ffffffaa';q.lineWidth=2.4;q.stroke(new Path2D('M-14-70Q-18-78-13-84M-6-70Q-10-79-5-87'));q.fillStyle='#d9192f';q.fillRect(-20,-56,20,5);},
 popcorn(q){const p=new Path2D('M-20-6H20L15 34H-15Z');inkOf(q,p,'#fdfefe');q.save();q.clip(p);q.fillStyle='#d9192f';for(let i=-3;i<4;i+=2)q.fillRect(i*6-3,-6,6,42);q.restore();for(const [u,v] of [[-14,-9],[-5,-13],[5,-11],[14,-9],[0,-19],[10,-18],[-10,-18],[24,-38],[-22,-44]]){q.fillStyle='#8a6a1d';q.beginPath();q.arc(u,v,6.4,0,7);q.fill();q.fillStyle='#fff3c4';q.beginPath();q.arc(u,v,4.8,0,7);q.fill();}},
 guitar(q){q.save();q.translate(4,18);q.rotate(-.5);const n=new Path2D();n.roundRect(14,-4,78,8,2);inkOf(q,n,'#5b3517',2);inkOf(q,new Path2D('M-34-16Q-24-26-8-16 4-10 16-20 24-8 18 0 24 10 14 20 2 10-10 17-26 26-36 14-42 0-34-16Z'),'#e2262f');q.fillStyle='#fff';q.fill(new Path2D('M-20-8Q-2-8 8-12 10 6-2 8-16 12-20-8Z'));q.strokeStyle='#ffffffcc';q.lineWidth=1;q.stroke(new Path2D('M-20-1H90M-20 2H90'));const h=new Path2D();h.roundRect(88,-8,16,14,3);inkOf(q,h,'#14161f',2);q.restore();},
 deck(q){const p=new Path2D();p.roundRect(-74,18,148,40,8);inkOf(q,p,'#171b27');for(const d of [-1,1]){q.fillStyle='#3a4157';q.beginPath();q.arc(d*44,37,16,0,7);q.fill();q.fillStyle=d<0?'#ff3d9a':'#2fe0ff';q.beginPath();q.arc(d*44,37,6,0,7);q.fill();}for(let i=0;i<5;i++){q.fillStyle=['#ffe14d','#45d97a','#ff4b5c','#3fb6ff','#ffe14d'][i];q.fillRect(-13+i*6,28+i%2*8,4,14);}},
 gloves(q){for(const d of [-1,1]){const p=new Path2D();p.ellipse(d*19,-38,15,17,d*.3,0,7);inkOf(q,p,'#e2262f');q.fillStyle='#ffffff55';q.beginPath();q.ellipse(d*19-5,-45,4,6,.5,0,7);q.fill();const w=new Path2D();w.roundRect(d*26-9,-24,18,9,3);inkOf(q,w,'#fdfefe',2);}},
 katana(q){q.save();q.translate(48,-108);q.rotate(.12);inkOf(q,new Path2D('M-3-4V-86Q4-96 5-98V-4Z'),'#eef4fb',2);const g=new Path2D();g.roundRect(-11,-5,24,6,2);inkOf(q,g,'#d9b45a',2);const h=new Path2D();h.roundRect(-3,0,8,34,2);inkOf(q,h,'#14161f',2);q.restore();},
 cat(q){inkOf(q,new Path2D('M-30 8Q-28-14-4-12 24-14 30 4 28 18 0 18-26 18-30 8Z'),'#f4f6fa');inkOf(q,new Path2D('M-34-8-34-30-24-22H-14L-5-30V-8Q-8 4-20 4-32 4-34-8Z'),'#f4f6fa');q.fillStyle='#2aa36a';for(const u of [-26,-13]){q.beginPath();q.ellipse(u,-11,3,3.6,0,0,7);q.fill();}q.fillStyle='#0c0f18';for(const u of [-26,-13])q.fillRect(u-.8,-14,1.6,6);q.fillStyle='#ff7a9a';q.beginPath();q.arc(-19.5,-5,1.9,0,7);q.fill();q.strokeStyle='#8893a3';q.lineWidth=1.2;q.stroke(new Path2D('M-28-4-40-6M-28-2-39 1M-11-4 1-6M-11-2 0 1'));},
 eagle(q){inkOf(q,new Path2D('M50-92Q40-124 58-132 72-138 78-124L88-120 78-116Q80-96 66-84Z'),'#fdfefe');inkOf(q,new Path2D('M52-104Q34-110 22-136 30-90 54-88ZM74-104Q98-108 112-138 104-92 72-88Z'),'#e8edf4');q.fillStyle='#ffc21f';q.fill(new Path2D('M77-125 92-119 78-116Z'));q.fillStyle='#0c0f18';q.beginPath();q.arc(69,-126,2.2,0,7);q.fill();},
 wand(q){q.save();q.translate(70,-90);q.rotate(.5);q.fillStyle='#070b16';q.fillRect(-3,-44,6,46);q.fillStyle='#fff';q.fillRect(-3,-44,6,8);q.restore();q.fillStyle='#ffe15a';for(const [u,v,s] of [[96,-132,12],[116,-112,7],[74,-146,6],[112,-146,5]])q.fill(starPath(u,v,s));},
 pan(q){q.save();q.translate(74,-54);q.strokeStyle='#070b16';q.lineWidth=9;q.beginPath();q.moveTo(-12,4);q.lineTo(4,0);q.stroke();const p=new Path2D();p.ellipse(32,-4,30,10,0,0,7);inkOf(q,p,'#3a4150');drawBall(q,32,-52,15,false);q.strokeStyle='#ffffffaa';q.lineWidth=2.4;q.stroke(new Path2D('M18-24V-34M32-20V-30M46-24V-34'));q.restore();},
 tipball(q){drawBall(q,49,-148,17,false);q.strokeStyle='#ffffffcc';q.lineWidth=2.4;q.stroke(new Path2D('M26-150Q49-134 72-150M30-140Q49-126 68-140'));},
 rod(q){q.lineWidth=5;q.strokeStyle='#070b16';q.stroke(new Path2D('M10 6Q60-60 118-112'));q.lineWidth=2.6;q.strokeStyle='#d9a55a';q.stroke(new Path2D('M10 6Q60-60 118-112'));q.lineWidth=1.4;q.strokeStyle='#fff';q.stroke(new Path2D('M118-112V-62'));inkOf(q,new Path2D('M102-46Q118-66 134-46 118-26 102-46ZM118-34 110-20H126Z'),'#ff9a3c',2);q.fillStyle='#0c0f18';q.beginPath();q.arc(118,-53,2,0,7);q.fill();},
 watch(q){q.save();q.translate(-13,-16);const p=new Path2D();p.arc(0,0,9,0,7);inkOf(q,p,'#ffd24a',2);q.fillStyle='#fff';q.beginPath();q.arc(0,0,6,0,7);q.fill();q.strokeStyle='#070b16';q.lineWidth=1.6;q.stroke(new Path2D('M0-4V0L3 2'));q.restore();},
 cash(q){for(let i=0;i<5;i++){q.save();q.translate(66,-88);q.rotate(-.7+i*.3);const p=new Path2D();p.roundRect(-9,-46,18,38,2);inkOf(q,p,'#6fcf8a',1);q.fillStyle='#1c6b47';q.beginPath();q.arc(0,-27,5,0,7);q.fill();q.restore();}},
 glass(q){q.save();q.translate(56,-88);inkOf(q,new Path2D('M-9-26H9Q9-8 0-6V10H7V14H-7V10H0V-6Q-9-8-9-26Z'),'#fff3c4',2);q.fillStyle='#ffc83a';q.fillRect(-7,-20,14,8);q.restore();},
 rose(q){q.lineWidth=3;q.strokeStyle='#2f8a4a';q.stroke(new Path2D('M-10-62 16-66'));const p=new Path2D();p.arc(20,-67,7,0,7);inkOf(q,p,'#e2262f',2);},
 whistle(q){q.save();q.translate(0,-62);const p=new Path2D();p.roundRect(-3,-3,10,6,2);p.arc(11,2,7,0,7);inkOf(q,p,'#ffd24a',1);q.restore();},
 card(q){q.save();q.translate(50,-128);q.rotate(.1);const p=new Path2D();p.roundRect(-13,-20,26,36,3);inkOf(q,p,'#e2262f',2);q.restore();},
 book(q){inkOf(q,new Path2D('M-30-8Q-14-14 0-6 14-14 30-8V18Q14 12 0 20-14 12-30 18Z'),'#fdfefe');q.strokeStyle='#8893a3';q.lineWidth=1.6;q.stroke(new Path2D('M0-6V19M-24-2Q-14-5-5 0M-24 5Q-14 2-5 7M24-2Q14-5 5 0M24 5Q14 2 5 7'));}
};
GEAR.whistle=PROPS.whistle;
function starPath(u,v,s){const p=new Path2D();for(let j=0;j<10;j++){const w=j/10*Math.PI*2-Math.PI/2,k=j%2?s*.42:s;p.lineTo(u+Math.cos(w)*k,v+Math.sin(w)*k);}p.closePath();return p;}
// ----- Sceny: to, co dzieje się za plecami i przed zawodnikiem -----
const hill=(x,color,v,amp,r)=>{x.fillStyle=color;x.beginPath();x.moveTo(0,330);for(let u=0;u<=360;u+=18)x.lineTo(u,v+(r()*2-1)*amp);x.lineTo(360,330);x.fill();};
const nightSky=(x,...c)=>{const g=x.createLinearGradient(0,0,0,320);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));x.fillStyle=g;x.fillRect(0,0,360,330);};
const bolt=(x,u,v,h,r,w=5)=>{x.save();x.shadowColor='#bfe6ff';x.shadowBlur=22;x.strokeStyle='#f4fbff';x.lineWidth=w;x.lineJoin='miter';x.beginPath();x.moveTo(u,v);for(let i=1;i<=7;i++)x.lineTo(u+=(r()*2-1)*28,v+h*i/7);x.stroke();x.restore();};
const flame=(x,u,v,w,h,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(u-w,v);x.bezierCurveTo(u-w*1.2,v-h*.45,u-w*.2,v-h*.5,u-w*.1,v-h);x.bezierCurveTo(u+w*.35,v-h*.6,u+w*1.3,v-h*.45,u+w,v);x.fill();};
const fires=(x,r,base,n,high)=>{for(const [k,c] of [[1,'#d9280f'],[.72,'#ff7a1a'],[.45,'#ffd23f']])for(let i=0;i<n;i++)flame(x,i/(n-1)*380-10,base,24*(k*.5+.5),high*k*(.6+r()*.6),c);};
const SCENES={
 throne(x,r,c){const g=x.createLinearGradient(0,20,0,320);g.addColorStop(0,'#ffe08a');g.addColorStop(1,'#a56a0c');const p=new Path2D('M118 320V96Q118 60 146 58L160 26 186 52 212 14 238 52 264 26 278 58Q306 60 306 96V320Z');inkOf(x,p,g,4);inkOf(x,new Path2D('M138 320V104Q140 82 212 80 284 82 286 104V320Z'),'#8c1430',2);x.fillStyle='#0003';for(let i=0;i<5;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(156+j*37+(i%2)*18,110+i*44,4,0,7);x.fill();}for(const [u,col] of [[160,'#3fd0ff'],[212,'#ff3d6e'],[264,'#3fd0ff']]){x.fillStyle=col;x.beginPath();x.arc(u,u===212?36:46,6,0,7);x.fill();}},
 moon(x,r){nightSky(x,'#050817','#141d3f','#2a2f5c');for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.2+r()*.7})`;x.fillRect(r()*360,r()*220,1.6,1.6);}x.save();x.shadowColor='#e8f0ff';x.shadowBlur=50;x.fillStyle='#f0f4ff';x.beginPath();x.arc(226,116,86,0,7);x.fill();x.restore();x.fillStyle='#ccd6ec';for(const [u,v,z] of [[190,84,13],[264,96,17],[246,158,11],[176,136,8]]){x.beginPath();x.arc(u,v,z,0,7);x.fill();}hill(x,'#070a16',276,10,r);},
 wolf(x,r,c){SCENES.moon(x,r,c);const wolf=(u,v,s)=>{x.save();x.translate(u,v);x.scale(s,s);x.fillStyle='#04060d';x.fill(new Path2D('M-34 40Q-40 8-22-6-14-16-10-32L-14-46-2-40 6-54 10-38Q22-46 36-62L30-40Q24-20 18-4 30 14 26 40Z'));x.restore();};wolf(118,248,1.15);wolf(326,262,-.8);},
 lion(x,r){x.save();x.translate(212,150);for(const [k,c] of [[1,'#7a3d0a'],[.84,'#b8630f'],[.68,'#e08a1f']])for(let i=0;i<22;i++){const w=i/22*Math.PI*2;x.fillStyle=c;x.beginPath();x.moveTo(Math.cos(w-.2)*90*k,Math.sin(w-.2)*90*k);x.lineTo(Math.cos(w)*156*k,Math.sin(w)*150*k);x.lineTo(Math.cos(w+.2)*90*k,Math.sin(w+.2)*90*k);x.fill();}x.fillStyle='#f0b04a';x.beginPath();x.arc(0,0,92,0,7);x.fill();for(const d of [-1,1]){x.fillStyle='#e08a1f';x.beginPath();x.arc(d*74,-74,22,0,7);x.fill();x.fillStyle='#fff3c4';x.beginPath();x.ellipse(d*66,-34,15,9,d*.3,0,7);x.fill();x.fillStyle='#1b1206';x.beginPath();x.arc(d*64,-34,6,0,7);x.fill();}x.restore();},
 goat(x,r){nightSky(x,'#f0c75e','#a8741a','#3a2408');x.save();x.translate(96,196);x.scale(1.1,1.1);inkOf(x,new Path2D('M-22-46Q-46-60-40-94-22-88-12-54ZM14-48Q18-88 42-96 44-62 20-44Z'),'#c9b48a');inkOf(x,new Path2D('M-30-48Q0-66 30-48L24 14Q14 44 0 46-14 44-24 14Z'),'#fdfaf1');inkOf(x,new Path2D('M-28-38-54-28-30-20ZM28-38 54-28 30-20Z'),'#f1e8d2');x.fillStyle='#d9a01f';for(const d of [-1,1]){x.beginPath();x.ellipse(d*15,-22,7,5.5,0,0,7);x.fill();x.fillStyle='#14100a';x.fillRect(d*15-5,-23.5,10,3);x.fillStyle='#d9a01f';}x.fillStyle='#e79aa2';x.fill(new Path2D('M-9 14H9L0 24Z'));inkOf(x,new Path2D('M-10 42Q-6 72 0 78 6 72 10 42Z'),'#fdfaf1',2);x.restore();},
 storm(x,r){nightSky(x,'#0a1030','#26356e','#5a6fb0');x.fillStyle='#0a0f26';for(let i=0;i<22;i++){x.beginPath();x.arc(r()*360,r()*46,28+r()*24,0,7);x.fill();}bolt(x,140,30,250,r,6);bolt(x,318,24,210,r,5);bolt(x,70,34,140,r,3);},
 fire(x,r){nightSky(x,'#1c0503','#7a1606','#ff6a12');fires(x,r,330,13,230);},
 blast(x,r){nightSky(x,'#2a0a05','#c23a0a','#ffb02e');x.save();x.translate(212,170);for(const [k,c] of [[190,'#ff7a1a'],[140,'#ffd23f'],[88,'#fffbe0']]){x.fillStyle=c;x.beginPath();for(let i=0;i<32;i++){const w=i/32*Math.PI*2,q=i%2?k*.62:k*(.85+r()*.35);x.lineTo(Math.cos(w)*q,Math.sin(w)*q);}x.fill();}x.restore();x.fillStyle='#14080499';for(let i=0;i<26;i++){x.beginPath();x.arc(r()*360,r()*300,2+r()*6,0,7);x.fill();}},
 city(x,r,c){nightSky(x,'#0a0520','#3a1160','#ff4fa0');for(let i=0;i<13;i++){const w=30+r()*18,h=90+r()*150,u=i*29-10;x.fillStyle=i%2?'#0b0a1e':'#14102e';x.fillRect(u,320-h,w,h);for(let k=0;k<h/14-1;k++)for(let j=0;j<3;j++)if(r()<.5){x.fillStyle=r()<.5?'#ffe08a':'#4fe3ff';x.fillRect(u+5+j*9,326-h+k*14,4,6);}}x.save();x.translate(220,46);x.rotate(-.05);x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff2fa0';x.shadowBlur=24;x.fillStyle='#ffd8ef';for(let i=0;i<2;i++)fitText(x,c.who.surname.toUpperCase(),0,0,46,196,'italic 900 $px "Arial Black",system-ui,sans-serif');x.restore();},
 sun(x,r){nightSky(x,'#ff9a5a','#ff5a4a','#7a1a3a');x.fillStyle='#ffe9b0';x.beginPath();x.arc(212,130,104,0,7);x.fill();x.fillStyle='#e5432f';for(let i=0;i<6;i++)x.fillRect(100,150+i*15,230,3+i*1.6);x.fillStyle='#3a0c22';x.fill(new Path2D('M0 320 84 214 132 268 170 236 246 320Z'));},
 space(x,r){nightSky(x,'#070318','#1c0f4a','#4a1c7a');for(let i=0;i<110;i++){x.fillStyle=`rgba(255,255,255,${.25+r()*.75})`;x.beginPath();x.arc(r()*360,r()*320,.6+r()*1.7,0,7);x.fill();}const ball=(u,v,s,a,b)=>{const g=x.createRadialGradient(u-s*.4,v-s*.4,2,u,v,s);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(u,v,s,0,7);x.fill();};ball(306,66,44,'#ffd9a0','#b0541f');x.strokeStyle='#ffe9c4cc';x.lineWidth=7;x.beginPath();x.ellipse(306,66,72,16,-.3,0,7);x.stroke();ball(306,58,38,'#ffd9a0','#b0541f');ball(132,238,26,'#8fe3ff','#1f5fb0');},
 car(x,r,c){nightSky(x,'#0a0d18','#232c48','#4a587f');for(let i=0;i<5;i++){x.fillStyle='#ffffff10';x.fillRect(0,40+i*34,360,3);}const [a]=c.who.kit.colors,col=isLight(a)?'#e2262f':a;x.fillStyle='#05060b';x.fillRect(0,284,360,40);inkOf(x,new Path2D('M94 282Q88 232 114 218L142 172Q212 158 288 172L314 218Q344 232 336 282Z'),col,4);inkOf(x,new Path2D('M130 214 152 180Q212 170 276 180L298 214Z'),'#0c1322',2);for(const u of [122,308]){x.save();x.shadowColor='#fff8d0';x.shadowBlur=40;x.fillStyle='#fffdf0';for(let i=0;i<3;i++){x.beginPath();x.ellipse(u,238,20,8,u<200?.25:-.25,0,7);x.fill();}x.restore();}x.fillStyle='#0c0f18';x.fillRect(162,246,104,22);},
 stage(x,r){nightSky(x,'#0a0620','#2a0f4a','#120826');for(const [u,c] of [[70,'#ff2fa0'],[150,'#2fe0ff'],[240,'#ffe14d'],[330,'#8a5cff']]){const g=x.createLinearGradient(u,0,212,320);g.addColorStop(0,c+'dd');g.addColorStop(1,c+'00');x.fillStyle=g;x.beginPath();x.moveTo(u-7,0);x.lineTo(u+7,0);x.lineTo(212+(u-212)*.2+60,320);x.lineTo(212+(u-212)*.2-60,320);x.fill();}x.fillStyle='#05030f';for(let i=0;i<14;i++){x.beginPath();x.arc(i*28,322,17,0,7);x.fill();}},
 rays(x,r,c){x.save();x.translate(212,150);x.fillStyle='#ffffff';for(let i=0;i<20;i+=2){x.globalAlpha=.22;x.beginPath();x.moveTo(0,0);x.arc(0,0,330,i/20*Math.PI*2,(i+1)/20*Math.PI*2);x.fill();}x.restore();},
 wall(x,r,c){x.fillStyle='#8a4a3a';x.fillRect(0,0,360,330);x.strokeStyle='#5c2d22';x.lineWidth=3;for(let i=0;i<20;i++){x.beginPath();x.moveTo(0,i*17);x.lineTo(360,i*17);for(let j=-1;j<10;j++){x.moveTo(j*42+(i%2)*21,i*17);x.lineTo(j*42+(i%2)*21,i*17+17);}x.stroke();}x.save();x.translate(214,72);x.rotate(-.08);x.textAlign='center';x.textBaseline='middle';x.font='italic 900 128px "Arial Black",system-ui,sans-serif';x.lineJoin='round';x.lineWidth=20;x.strokeStyle='#070b16';x.strokeText(c.who.number,0,20);x.lineWidth=11;x.strokeStyle='#fff';x.strokeText(c.who.number,0,20);x.fillStyle='#2fe0ff';x.fillText(c.who.number,0,20);x.restore();},
 shot(x,r){x.fillStyle='#dfe5ee';x.fillRect(0,0,360,330);x.strokeStyle='#aab6c6';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(0,28+i*36);x.lineTo(360,28+i*36);x.stroke();x.fillStyle='#8493a8';x.font='700 12px system-ui,sans-serif';x.textAlign='right';x.fillText(String(210-i*10),352,24+i*36);}},
 comic(x,r,c){x.fillStyle='#ffe14d';x.fillRect(0,0,360,330);x.fillStyle='#ff9a1f';for(let i=0;i<20;i++)for(let j=0;j<24;j++){x.beginPath();x.arc(j*16+(i%2)*8,i*17,1+i*.28,0,7);x.fill();}x.save();x.translate(212,150);x.beginPath();for(let i=0;i<28;i++){const w=i/28*Math.PI*2,k=i%2?112:168+r()*20;x.lineTo(Math.cos(w)*k,Math.sin(w)*k*.92);}x.closePath();x.lineWidth=9;x.strokeStyle='#070b16';x.stroke();x.fillStyle='#fff';x.fill();x.restore();},
 field(x,r){nightSky(x,'#4aa8ff','#bfe6ff','#eafff0');x.fillStyle='#fff';for(const [u,v,s] of [[110,70,1],[300,44,.8],[330,120,.6]])for(const [a,b,z] of [[0,0,18],[20,-8,22],[42,0,17]]){x.beginPath();x.arc(u+a*s,v+b*s,z*s,0,7);x.fill();}x.fillStyle='#2f9a5c';x.fillRect(0,250,360,80);x.fillStyle='#38ad69';for(let i=0;i<5;i++)x.fillRect(i*80,250,40,80);},
 ring(x,r){nightSky(x,'#16060a','#5a0f1c','#1a0508');for(let i=0;i<90;i++){x.fillStyle=`rgba(255,210,170,${.1+r()*.3})`;x.beginPath();x.arc(r()*360,40+r()*120,3+r()*3,0,7);x.fill();}for(const [v,c] of [[176,'#fdfefe'],[214,'#3fb6ff'],[252,'#ff3d4d']]){x.strokeStyle='#070b16';x.lineWidth=11;x.beginPath();x.moveTo(0,v);x.quadraticCurveTo(180,v+10,360,v);x.stroke();x.strokeStyle=c;x.lineWidth=7;x.stroke();}},
 sea(x,r){nightSky(x,'#2a6fb0','#ffd9a0','#ffb070');x.fillStyle='#fff3c4';x.beginPath();x.arc(296,96,34,0,7);x.fill();for(let i=0;i<5;i++){x.fillStyle=['#1f6fa8','#1a5f94','#155080','#10416b','#0b3357'][i];x.beginPath();x.moveTo(0,330);x.lineTo(0,214+i*22);for(let u=0;u<=360;u+=30)x.quadraticCurveTo(u+15,204+i*22+(u/30+i)%2*14,u+30,214+i*22);x.lineTo(360,330);x.fill();}},
 rome(x,r){nightSky(x,'#7a3a5c','#e08a5c','#ffd9a0');for(const u of [106,162,262,318]){x.fillStyle='#efe4cc';x.fillRect(u-13,70,26,250);x.fillStyle='#d6c8a8';for(let i=0;i<3;i++)x.fillRect(u-8+i*7,82,2.5,238);x.fillStyle='#fffaf0';x.fillRect(u-19,58,38,13);}x.fillStyle='#fffaf0';x.fillRect(80,40,280,18);},
 tunnel(x,r){nightSky(x,'#05070d','#0c1220','#05070d');x.save();x.shadowColor='#e9f6ff';x.shadowBlur=60;x.fillStyle='#e9f6ff';x.beginPath();x.roundRect(144,34,136,300,60);x.fill();x.restore();for(let i=0;i<4;i++){x.strokeStyle=`rgba(180,215,255,${.5-i*.1})`;x.lineWidth=3;x.beginPath();x.roundRect(128-i*26,18-i*14,168+i*52,330,60);x.stroke();}}
};
const EFFECTS={
 rain(x,r){x.lineCap='round';for(let i=0;i<90;i++){x.strokeStyle=`rgba(200,230,255,${.25+r()*.5})`;x.lineWidth=1+r()*1.6;const u=r()*390,v=r()*320,h=14+r()*22;x.beginPath();x.moveTo(u,v);x.lineTo(u-h*.25,v+h);x.stroke();}},
 money(x,r){for(let i=0;i<20;i++){x.save();x.translate(100+r()*250,r()*310);x.rotate(r()*6);x.scale(1,.5+r()*.5);x.fillStyle='#0d3a22';x.fillRect(-19,-11,38,22);x.fillStyle=i%3?'#7ed99a':'#a8ecbb';x.fillRect(-17,-9,34,18);x.fillStyle='#1c6b47';x.beginPath();x.arc(0,0,5.4,0,7);x.fill();x.restore();}},
 sparks(x,r){for(let i=0;i<40;i++){x.fillStyle=['#ffe15a','#ff9a3c','#fffbe0'][i%3];x.globalAlpha=.5+r()*.5;x.beginPath();x.arc(80+r()*280,r()*320,1+r()*3,0,7);x.fill();}x.globalAlpha=1;},
 fire(x,r){x.save();x.globalAlpha=.9;fires(x,r,332,12,78);x.restore();},
 smoke(x,r){for(let i=0;i<16;i++){const u=r()*360,v=250+r()*70,z=36+r()*44,g=x.createRadialGradient(u,v,2,u,v,z);g.addColorStop(0,'#e8eef866');g.addColorStop(1,'#e8eef800');x.fillStyle=g;x.fillRect(u-z,v-z,z*2,z*2);}},
 confetti(x,r){for(let i=0;i<70;i++){x.save();x.translate(r()*360,r()*320);x.rotate(r()*6);x.fillStyle=['#ff4b5c','#ffd23f','#45d97a','#3fb6ff','#ff7ad1'][i%5];x.fillRect(-4,-2,8,4);x.restore();}},
 leaves(x,r){for(let i=0;i<26;i++){x.save();x.translate(60+r()*300,r()*320);x.rotate(r()*6);x.fillStyle=i%2?'#ffc2d4':'#ff9ab8';x.beginPath();x.ellipse(0,0,6,3.4,0,0,7);x.fill();x.restore();}},
 bars(x){x.fillStyle='#000';x.fillRect(0,0,360,24);x.fillRect(0,288,360,40);},
 notes(x,r){x.fillStyle='#fff';x.font='900 30px system-ui,sans-serif';x.textAlign='center';for(let i=0;i<9;i++){x.save();x.globalAlpha=.55+r()*.45;x.translate(110+r()*240,30+r()*230);x.rotate(r()*.8-.4);x.fillText(i%2?'♪':'♫',0,0);x.restore();}},
 glitch(x,r){for(let i=0;i<16;i++){x.fillStyle=['#ff2fa0aa','#2fe0ffaa','#ffffff88'][i%3];x.fillRect(90+r()*220,r()*310,20+r()*90,2+r()*7);}}
};
// ----- Zdjęcia z finałów: stadion, koledzy i puchar w świetle -----
// Teammates have made-up faces and always the same ones on the same card.
const photoMate=(c,i)=>{const p=person(['druzyna',c.name,c.foot,i].join(' '),{you:false,pos:'ATT',club:c.club});if(p.number===c.who.number)p.number=p.number%30+2;return p;};
const mateOn=(x,c,i,u,v,s,pose)=>{x.save();x.translate(u,v);x.scale(s,s);drawFigure(x,photoMate(c,i),{turn:1,face:i%2?'shout':'',...pose,...(pose.arms?{arms:pose.arms.map(id=>POSE_ARMS[id]||ARMS[id])}:{})});x.restore();};
function finalNight(x,r,{sky,crowd,line=232,lamp='#fff6d6',grass=['#2f9a5c','#0f4a2c'],busy=1}){
 nightSky(x,...sky);const top=78;
 // The stands bend towards the middle
 for(let v=top,row=0;v<line-16;v+=6.4,row++)for(let u=(row%2)*4;u<366;u+=7.4){const w=r(),bend=((u-190)/190)**2*18;x.globalAlpha=(.22+.55*(v-top)/(line-top))*busy;x.fillStyle=crowd[Math.floor(w*crowd.length)];x.beginPath();x.arc(u+w*2,v-bend+14,2.7,0,7);x.fill();}x.globalAlpha=1;
 x.fillStyle='#04060d';x.beginPath();x.moveTo(0,0);x.lineTo(360,0);x.lineTo(360,58);x.quadraticCurveTo(190,96,0,58);x.fill();
 for(const u of [18,104,276,344]){const v=62+(1-((u-190)/190)**2)*14,g=x.createRadialGradient(u,v,0,u,v,96);g.addColorStop(0,lamp+'dd');g.addColorStop(.25,lamp+'66');g.addColorStop(1,lamp+'00');x.fillStyle=g;x.fillRect(u-96,v-96,192,192);x.fillStyle='#ffffff';for(let i=-2;i<3;i++){x.beginPath();x.arc(u+i*7,v,2.8,0,7);x.fill();}}
 const g=x.createLinearGradient(0,line,0,320);g.addColorStop(0,grass[0]);g.addColorStop(1,grass[1]);x.fillStyle=g;x.fillRect(0,line,360,98);x.fillStyle='#ffffff12';for(let i=0;i<5;i+=1)if(i%2){x.beginPath();x.moveTo(180+(i-2.5)*70,line);x.lineTo(180+(i-1.5)*70,line);x.lineTo(180+(i-1.5)*150,330);x.lineTo(180+(i-2.5)*150,330);x.fill();}
}
const ledBoard=(x,text,back,ink,v=216,h=18)=>{x.fillStyle=back;x.fillRect(0,v,360,h);x.save();x.beginPath();x.rect(0,v,360,h);x.clip();x.fillStyle=ink;x.textAlign='left';x.textBaseline='middle';x.font='900 12px system-ui,sans-serif';const w=x.measureText(text+'   ★   ').width||90;for(let u=-30;u<370;u+=w)x.fillText(text+'   ★',u,v+h/2+.5);x.restore();x.fillStyle='#ffffff40';x.fillRect(0,v,360,1.5);};
const beam=(x,u,v,r,color,a='bb')=>{const g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,color+a);g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2);};
const raysFrom=(x,u,v,color,n=22,a=.13)=>{x.fillStyle=color;for(let i=0;i<n;i++){const w=i/n*Math.PI*2;x.globalAlpha=i%2?a:a*.5;x.beginPath();x.moveTo(u,v);x.lineTo(u+Math.cos(w-.07)*420,v+Math.sin(w-.07)*420);x.lineTo(u+Math.cos(w+.07)*420,v+Math.sin(w+.07)*420);x.fill();}x.globalAlpha=1;};
const photoBits=(x,r,colors,n=80,big=1)=>{for(let i=0;i<n;i++){const z=i>n*.86?2.4*big:1;x.save();x.globalAlpha=z>1?.75:.95;x.translate(r()*360,r()*322);x.rotate(r()*6);x.fillStyle=colors[i%colors.length];x.fillRect(-3.4*z,-1.7*z,6.8*z,3.4*z*(.35+r()*.65));x.restore();}};
const plinthCup=(x,c,u,v,size,glow)=>{beam(x,u,v-size*.55,size*1.7,glow,'cc');raysFrom(x,u,v-size*.55,'#ffffff',18,.1);const w=size*.62;x.fillStyle='#04060c88';x.beginPath();x.ellipse(u,v+size*.62,w*.8,7,0,0,7);x.fill();const g=x.createLinearGradient(u-w/2,0,u+w/2,0);g.addColorStop(0,'#1b2233');g.addColorStop(.4,'#5a6884');g.addColorStop(1,'#10151f');x.fillStyle=g;x.fillRect(u-w/2,v-3,w,size*.62);x.fillStyle='#e6edf6';x.fillRect(u-w/2-4,v-7,w+8,6);x.drawImage(heldCup(photoCupKey(c)),u-size*.47,v-size-3,size*.94,size);};
const cardYear=c=>/\d{4}/.exec(c.foot)?.[0]||'';
const crow=(x,u,v,s)=>{x.save();x.translate(u,v);x.scale(s,s);x.fillStyle='#07050d';x.fill(new Path2D('M-22-7Q-12-15-3-3L0-6 3-3Q12-15 22-7 12-7 5 4L0 9-5 4Q-12-7-22-7Z'));x.restore();};
const blackCat=(x,u,v,s)=>{x.save();x.translate(u,v);x.scale(s,s);x.lineCap='round';x.strokeStyle='#07050d';x.lineWidth=6;x.stroke(new Path2D('M16-6Q36-2 32 22 30 34 40 34'));x.fillStyle='#07050d';x.fill(new Path2D('M-16 2Q-20-26-6-36 12-36 20-14 24 0 18 2Z'));x.beginPath();x.arc(-9,-42,13,0,7);x.fill();x.fill(new Path2D('M-21-46-20-64-9-54ZM-9-54 2-64 3-46Z'));x.fillStyle='#d8ff5a';for(const d of [-14,-4]){x.beginPath();x.ellipse(d,-43,2.8,3.6,0,0,7);x.fill();}x.restore();};
// The way of the ball: a glowing tail that gets thicker, and the ball at the end.
const ballTrail=(x,[a,b,c,d],size,color='#ffe27a')=>{const at=t=>[0,1].map(i=>(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i]);x.save();x.lineCap='round';for(const [w,col,al] of [[size*1.5,color,.12],[size*.8,color,.2],[size*.28,'#ffffff',.8]]){x.strokeStyle=col;for(let i=0;i<40;i++){x.globalAlpha=al*(i/40);x.lineWidth=w*(.25+.75*i/40);x.beginPath();x.moveTo(...at(i/40));x.lineTo(...at((i+1)/40));x.stroke();}}x.restore();beam(x,d[0],d[1],size*3.2,color,'99');drawBall(x,d[0],d[1],size,false);};
const farGoal=(x,u,v,w,h)=>{x.save();x.strokeStyle='#ffffff55';x.lineWidth=1;x.beginPath();for(let i=1;i<w/8;i++){x.moveTo(u+i*8,v);x.lineTo(u+i*8,v+h);}for(let i=1;i<h/8;i++){x.moveTo(u,v+i*8);x.lineTo(u+w,v+i*8);}x.stroke();x.lineJoin='round';for(const [z,col] of [[9,'#0a0f1a'],[5,'#ffffff']]){x.strokeStyle=col;x.lineWidth=z;x.beginPath();x.moveTo(u,v+h);x.lineTo(u,v);x.lineTo(u+w,v);x.lineTo(u+w,v+h);x.stroke();}x.restore();};
const flashes=(x,r,n=16)=>{for(let i=0;i<n;i++)beam(x,r()*360,84+r()*118,7+r()*10,'#ffffff','cc');};
const turf=(x,r,u,v,n,spread)=>{for(let i=0;i<n;i++){x.save();x.translate(u+(r()-.5)*spread,v-r()*r()*spread*.45);x.rotate(r()*6);x.fillStyle=['#59c47f','#2f8a50','#7a5230'][i%3];x.fillRect(-3,-1.5,4+r()*6,3);x.restore();}};
Object.assign(SCENES,{
 phSigStage(x,r,c){const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#17070c','#5a1a12','#c4501c'],crowd:[a,b,'#ffd9a0','#6a2a20','#2c1a26'],line:236});raysFrom(x,200,150,'#ffd27a',26,.16);beam(x,200,150,170,'#ffb04a','88');flashes(x,r,20);},
 phSigArc(x,r,c){const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#17070c','#5a1a12','#c4501c'],crowd:[a,b,'#ffd9a0','#6a2a20','#2c1a26'],line:216});beam(x,300,120,130,'#ffb04a','88');flashes(x,r,18);farGoal(x,226,116,122,106);
  // Four rivals jump in the wall and cannot reach it
  for(let i=0;i<4;i++){const u=244+i*23,v=206-(i%2)*5;x.fillStyle='#0a0f1a';x.beginPath();x.roundRect(u-9,v-26,18,44,5);x.fill();x.beginPath();x.arc(u,v-34,8.5,0,7);x.fill();x.fillStyle='#3b4458';x.beginPath();x.roundRect(u-7,v-24,14,24,4);x.fill();x.fillStyle='#c99a74';x.beginPath();x.arc(u,v-34,6.6,0,7);x.fill();x.fillStyle='#e8ecf2';x.fillRect(u-7,v+1,14,9);}
 },
 phCurse(x,r){
  // The storm breaks up right above the cup
  const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#160a2c');g.addColorStop(.55,'#4a2380');g.addColorStop(1,'#120720');x.fillStyle=g;x.fillRect(0,0,360,330);beam(x,212,60,230,'#c8ffb0','aa');raysFrom(x,212,56,'#e6ffc8',24,.24);
  for(let i=0;i<26;i++){const side=i%2?1:-1,z=20+r()*32;x.fillStyle=['#1a0d30','#2a1548','#120822'][i%3];x.globalAlpha=.75;x.beginPath();x.ellipse(212+side*(92+r()*120),10+r()*120,z*1.5,z*.7,0,0,7);x.fill();}x.globalAlpha=1;
  x.strokeStyle='#d9b8ff';x.lineWidth=3;x.lineJoin='miter';for(const d of ['M318 34 300 78 316 76 292 132','M118 30 130 66 118 66 134 108']){x.save();x.shadowColor='#c08aff';x.shadowBlur=14;x.stroke(new Path2D(d));x.restore();}
  for(let i=0;i<13;i++){const w=-.2-r()*2.7,d=104+r()*110;crow(x,212+Math.cos(w)*d,120+Math.sin(w)*d*.8,.55+r()*.75);}
  x.fillStyle='#0b1f16';x.fillRect(0,262,360,70);x.fillStyle='#3f8a5a';x.fillRect(0,262,360,3);
 },
 phMural(x,r,c){
  const [a,b]=c.who.kit.colors,dark=isLight(a)?isLight(b)?'#1b2233':b:a,sky=x.createLinearGradient(0,0,0,120);sky.addColorStop(0,'#6fb7e8');sky.addColorStop(1,'#d8efff');x.fillStyle=sky;x.fillRect(0,0,360,330);
  x.fillStyle='#8d8f97';x.fillRect(0,18,360,260);x.save();x.beginPath();x.rect(0,24,360,250);x.clip();x.fillStyle=dark;x.fillRect(0,24,360,250);x.globalAlpha=.35;x.fillStyle=dark===a?b:a;for(let i=0;i<10;i+=2){x.beginPath();x.moveTo(20+i*52,22);x.lineTo(60+i*52,22);x.lineTo(-46+i*52,280);x.lineTo(-86+i*52,280);x.fill();}x.globalAlpha=1;
  // The number of years, painted across two floors
  x.save();x.translate(146,196);x.rotate(-.05);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';for(const [text,size,u,v,ink,w] of [['10',84,8,-22,'#ffffff',12],['LAT',36,0,38,'#ffd766',8]]){x.font='900 '+size+'px "Arial Black",system-ui,sans-serif';x.strokeStyle='#0b1020';x.lineWidth=w;x.strokeText(text,u,v,150);x.fillStyle=ink;x.fillText(text,u,v,150);}x.restore();
  x.strokeStyle='#00000026';x.lineWidth=1.4;x.beginPath();for(let row=0;row<23;row++){const v=24+row*11;x.moveTo(0,v);x.lineTo(360,v);for(let u=row%2*11;u<360;u+=22){x.moveTo(u,v);x.lineTo(u,v+11);}}x.stroke();x.restore();
  x.fillStyle='#5a5f69';x.fillRect(0,274,360,60);x.fillStyle='#8a909b';x.fillRect(0,274,360,5);
 },
 phCarry(x,r,c){
  const [a,b]=c.who.kit.colors,gold=c.kind==='fworld';finalNight(x,r,{sky:gold?['#1a0f04','#5a3208','#b0701a']:['#050a24','#16327c','#3f6fc0'],crowd:[a,b,'#ffe2a8','#d9b45a','#3a3042']});ledBoard(x,(gold?'MISTRZOWIE ŚWIATA ':c.kind==='fcl'?'LIGA MISTRZÓW ':'MISTRZOWIE EUROPY ')+cardYear(c),gold?'#5a1024':'#101c50','#ffe08a');
  raysFrom(x,212,52,gold?'#ffe9a8':'#dfe9ff');beam(x,212,56,150,gold?'#ffd766':'#cfe0ff');
  mateOn(x,c,1,104,268,.8,{cheer:1});mateOn(x,c,2,324,266,.8,{cheer:1});
  // These two carry the hero on their shoulders
  mateOn(x,c,3,152,304,.98,{arms:['up','phCarryIn']});mateOn(x,c,4,272,304,.98,{arms:['phCarryIn','up']});
 },
 phGold(x,r,c){
  const cl=c.kind==='fcl',eu=c.kind==='feuro',tone=cl?'#c9dcff':eu?'#ffe9a8':'#ffd766';nightSky(x,...(cl?['#04061c','#1c2f86','#5f86d8']:eu?['#04102e','#1d58b0','#7fb4ee']:['#1a0d03','#7a470c','#e0a030']));raysFrom(x,214,170,tone,26,.16);
  // Lights of the stadium out of focus
  for(let i=0;i<46;i++){const u=r()*360,v=r()*300,z=5+r()*19;x.globalAlpha=.1+r()*.26;x.fillStyle=i%4?tone:'#ffffff';x.beginPath();x.arc(u,v,z,0,7);x.fill();x.globalAlpha*=1.4;x.lineWidth=1;x.strokeStyle='#ffffff';x.stroke();}x.globalAlpha=1;beam(x,214,150,170,tone);
 },
 phFireworks(x,r,c){
  const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#030818','#0c1f5c','#2f55a8'],crowd:[a,b,'#ffffff','#d7263d','#2a355c'],line:248});
  for(const [u,v,z,col] of [[128,46,52,'#ffd766'],[300,58,66,'#ff5f7a'],[236,20,38,'#7fd6ff'],[338,132,36,'#c8ff8a']]){beam(x,u,v,z*1.3,col,'66');for(let i=0;i<26;i++){const w=i/26*Math.PI*2+r()*.1,k=z*(.62+r()*.42);x.strokeStyle=i%3?col:'#ffffff';x.globalAlpha=.85;x.lineWidth=1.8;x.lineCap='round';x.beginPath();x.moveTo(u+Math.cos(w)*k*.28,v+Math.sin(w)*k*.28);x.lineTo(u+Math.cos(w)*k,v+Math.sin(w)*k+3);x.stroke();x.beginPath();x.arc(u+Math.cos(w)*k,v+Math.sin(w)*k+3,1.8,0,7);x.fillStyle='#ffffff';x.fill();}}x.globalAlpha=1;
  // A flag spread behind the back
  x.save();x.translate(206,176);const top=new Path2D('M-108-34Q-60-58 0-44 60-30 124-62L128-6Q64 16 0 4-58-8-104 12Z'),low=new Path2D('M-104 12Q-58-8 0 4 64 16 128-6L134 54Q66 78 0 64-56 52-98 70Z'),[p,q]=/^Polska$/.test(c.club)?['#fbfcff','#dc143c']:[a,b];x.lineJoin='round';x.lineWidth=6;x.strokeStyle='#070b16';x.stroke(top);x.stroke(low);x.fillStyle=p;x.fill(top);x.fillStyle=q;x.fill(low);
  x.save();x.clip(top);x.fillStyle='#8fa0bd55';for(const u of [-70,-8,72])x.fillRect(u,-70,16,90);x.restore();x.save();x.clip(low);x.fillStyle='#00000030';for(const u of [-70,-8,72])x.fillRect(u,-10,16,90);x.restore();x.restore();
 },
 phTeam(x,r,c){
  const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#03051a','#121f6a','#3148b8'],crowd:[a,b,'#cfdcff','#7f95e8','#1c2553'],lamp:'#e4ecff'});raysFrom(x,214,60,'#dfe8ff',26,.15);beam(x,214,64,150,'#dbe6ff');
  x.fillStyle='#ffffff';x.globalAlpha=.2;for(let i=0;i<8;i++){const w=i/8*Math.PI*2;x.fill(starPath(214+Math.cos(w)*132,104+Math.sin(w)*92,17));}x.globalAlpha=1;
  // Back row, a step, then the ones next to the captain
  mateOn(x,c,1,128,226,.78,{cheer:1});mateOn(x,c,2,300,226,.78,{cheer:1});mateOn(x,c,3,94,262,.92,{cheer:1});mateOn(x,c,4,338,262,.92,{cheer:1});mateOn(x,c,5,150,262,.96,{arms:['up','phTouch']});mateOn(x,c,6,278,262,.96,{arms:['phTouch','up']});
 },
 phStreet(x,r,c){
  const [a,b]=c.who.kit.colors,smoke=isLight(a)&&!isLight(b)?b:a;nightSky(x,'#1f3f86','#e2784a','#ffc98a');
  // Tenements full of people and flags
  for(const [u,w,h,col] of [[-14,84,216,'#7a4a3c'],[70,60,176,'#a8694a'],[250,58,186,'#8d5544'],[308,70,232,'#6b3f3a']]){x.fillStyle=col;x.fillRect(u,300-h,w,h);x.fillStyle='#00000026';x.fillRect(u,300-h,w,7);for(let i=0;i<h/27-1;i++)for(let j=0;j<w/21-1;j++){x.fillStyle=r()<.6?'#ffe3a0':'#3a2430';x.fillRect(u+8+j*21,300-h+15+i*27,11,15);if(r()<.35){x.fillStyle='#2a1a22';x.beginPath();x.arc(u+13.5+j*21,300-h+24+i*27,4,0,7);x.fill();}}}
  for(const [u,v,z] of [[80,236,70],[330,226,78],[196,250,96],[128,186,44]])beam(x,u,v,z,smoke,'cc');
  for(const [u,v,d] of [[118,150,1],[302,146,-1]]){x.strokeStyle='#e9e2d0';x.lineWidth=3;x.beginPath();x.moveTo(u,v+80);x.lineTo(u,v);x.stroke();for(const [i,col] of [[0,a],[1,b]]){x.fillStyle=col;x.beginPath();x.moveTo(u,v+i*16);x.quadraticCurveTo(u+d*20,v-7+i*16,u+d*46,v+3+i*16);x.lineTo(u+d*46,v+19+i*16);x.quadraticCurveTo(u+d*20,v+9+i*16,u,v+16+i*16);x.fill();}}
  mateOn(x,c,1,122,206,.82,{cheer:1});mateOn(x,c,2,292,206,.82,{cheer:1});mateOn(x,c,3,336,216,.86,{arms:['up','side']});
 },
 phRain(x,r,c){const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#04090f','#12303c','#2f6473'],crowd:[a,b,'#8fb2bd','#24414a'],line:222,lamp:'#e2f6ff',grass:['#2c7a5a','#0a3324'],busy:.7});beam(x,212,150,150,'#cfeeff','88');x.fillStyle='#ffffff22';for(let i=0;i<9;i++){x.beginPath();x.ellipse(60+r()*290,246+r()*66,20+r()*34,3+r()*3,0,0,7);x.fill();}},
 phFlares(x,r,c){
  const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#160502','#6a2206','#e0701c'],crowd:[a,b,'#ffb35c','#3a1208'],line:244});for(let i=0;i<9;i++){const u=20+i*41+r()*12,v=196+r()*20;beam(x,u,v-46,64,i%2?'#ff7a1a':'#ff3d1a','99');beam(x,u,v,22,'#fff3c4','ff');}for(let i=0;i<15;i++)beam(x,r()*360,60+r()*120,34+r()*36,'#ffcf9a','33');raysFrom(x,214,60,'#ffe0a8',22,.14);beam(x,214,70,120,'#ffe9b0');
 },
 // The famous picture: head down, a few steps from the cup that belongs to somebody else
 phLost(x,r,c){
  const wc=c.kind==='lworld';finalNight(x,r,{sky:['#02040a','#0b1526','#22364f'],crowd:['#33455f','#4a5f7d','#1b283b','#6d819e'],line:236,lamp:'#cfe2ff',grass:['#1f5a46','#071d18'],busy:.55});
  for(let i=0;i<46;i++){x.save();x.globalAlpha=.55;x.translate(250+(r()-.5)*190,r()*236);x.rotate(r()*6);x.fillStyle=['#ffd766','#ffffff','#8fb8ff'][i%3];x.fillRect(-3,-1.5,6,3);x.restore();}
  plinthCup(x,c,290,246,wc?112:108,wc?'#ffcf5a':'#dbe8ff');x.fillStyle='#00000055';x.beginPath();x.ellipse(164,312,54,8,0,0,7);x.fill();
 },
 phLostFar(x,r,c){
  const wc=c.kind==='lworld';finalNight(x,r,{sky:['#02040a','#0a1322','#1c2d44'],crowd:['#33455f','#4a5f7d','#1b283b'],line:214,lamp:'#c4dcff',grass:['#1c5040','#061814'],busy:.5});plinthCup(x,c,306,204,78,wc?'#ffcf5a':'#dbe8ff');
  // The others celebrate far away, only as shapes
  for(const [u,s] of [[252,.36],[270,.33],[342,.36]]){x.fillStyle='#060a13';x.save();x.translate(u,196);x.scale(s,s);x.beginPath();x.arc(0,-73,17,0,7);x.fill();x.fill(new Path2D('M-30-46H30L24 40 20 120H4L0 60-4 120H-20L-24 40ZM-30-46-52-120-40-122-14-50ZM30-46 52-120 40-122 14-50Z'));x.restore();}photoBits(x,r,['#ffd76699','#ffffff88'],26,.6);
 }
});
Object.assign(EFFECTS,{
 phGold(x,r,c){photoBits(x,r,c.kind==='fcl'?['#ffffff','#cfdcff','#8fa8ff']:['#ffd766','#fff3c0','#e8a52a',...c.who.kit.colors],92);},
 phSilver(x,r,c){photoBits(x,r,['#ffffff','#cfdcff','#9fb4ff',c.who.kit.colors[0]],74);x.lineCap='round';for(let i=0;i<9;i++){let u=20+r()*330,v=-6;x.strokeStyle=['#ffffff','#b9c9ff','#ffe08a'][i%3];x.globalAlpha=.8;x.lineWidth=2.6;x.beginPath();x.moveTo(u,v);for(let j=0;j<5;j++){const d=(j%2?-1:1)*(12+r()*9);x.quadraticCurveTo(u+d,v+12,u+(r()-.5)*9,v+=22+r()*8);}x.stroke();}x.globalAlpha=1;},
 phBus(x,r,c){
  const [a,b]=c.who.kit.colors,ink=isLight(a)?'#10182b':'#ffffff';x.save();x.lineJoin='round';const body=new Path2D('M40 246Q40 232 54 232H352Q366 232 366 246V330H40Z');x.lineWidth=6;x.strokeStyle='#070b16';x.stroke(body);x.fillStyle=a;x.fill(body);x.fillStyle=b;x.fillRect(40,284,326,7);x.fillStyle='#ffffff40';x.fillRect(46,236,314,4);
  x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';photoBits(x,r,[a,b,'#ffd766','#ffffff'],70);x.fillStyle=ink;fitText(x,titleWords(c),196,265,34,276,'900 $px "Arial Black",system-ui,sans-serif');x.restore();
  // Hands of the crowd below
  for(let i=0;i<13;i++){const u=26+i*28+r()*9,v=280+r()*14,col=SKINS[Math.floor(r()*SKINS.length)][0];x.lineCap='round';for(const [w,k] of [[11,'#070b16'],[7,col]]){x.lineWidth=w;x.strokeStyle=k;x.beginPath();x.moveTo(u,330);x.lineTo(u+(r()-.5)*4,v);x.stroke();}x.fillStyle='#070b16';x.beginPath();x.arc(u,v,8,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(u,v,6,0,7);x.fill();}
 },
 phRain(x,r,c){x.save();x.globalAlpha=.75;EFFECTS.rain(x,r);x.restore();photoBits(x,r,['#ffd766','#ffffff',...c.who.kit.colors],26);},
 phDrizzle(x,r){x.save();x.globalAlpha=.4;EFFECTS.rain(x,r);x.restore();},
 phMist(x,r){for(let i=0;i<9;i++)beam(x,r()*360,282+r()*36,50+r()*46,'#b9cbe2','2e');}
});
// A sea of fans: heads, scarves and hands, from the back row to the front.
function fanSea(x,r,c,top,{rows=3,step=20,s=1,arms=.45}={}){
 const [a,b]=c.who.kit.colors;for(let k=0;k<rows;k++){const v0=top+k*step*s;for(let i=0;i<15/s;i++){
  const u=(i+(k%2)*.5)*26*s+r()*7-8,v=v0+r()*8,skin=SKINS[Math.floor(r()*SKINS.length)][0],shirt=r()<.55?a:r()<.6?b:['#e9edf3','#26304a','#3a4a3c'][Math.floor(r()*3)],q=11*s,up=r()<arms;
  x.lineCap='round';if(up)for(const d of r()<.6?[-1,1]:[1])for(const [w,col] of [[8.5*s,'#070b16'],[5.5*s,skin]]){x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.moveTo(u+d*12*s,v+16*s);x.lineTo(u+d*15*s,v-20*s);x.stroke();}
  x.fillStyle='#070b16';x.beginPath();x.roundRect(u-16.5*s,v+9*s,33*s,60*s,11*s);x.fill();x.fillStyle=shirt;x.beginPath();x.roundRect(u-14.5*s,v+11*s,29*s,60*s,9*s);x.fill();
  x.fillStyle='#070b16';x.beginPath();x.arc(u,v,q+1.8,0,7);x.fill();x.fillStyle=skin;x.beginPath();x.arc(u,v,q,0,7);x.fill();
  x.fillStyle=['#1a1410','#3a2414','#6b4423','#c79a52','#15161c'][Math.floor(r()*5)];x.beginPath();x.arc(u,v-1.5*s,q*.98,Math.PI*.86,Math.PI*2.14);x.fill();
  if(r()<.4){x.fillStyle=a;x.fillRect(u-13*s,v+9*s,26*s,6*s);x.fillStyle=b;for(let j=0;j<3;j++)x.fillRect(u-9*s+j*8*s,v+9*s,4*s,6*s);}
 }}
}
const bannerOn=(x,c,text,u,v,w,h,tilt=0)=>{const [a,b]=c.who.kit.colors,p=new Path2D();x.save();x.translate(u,v);x.rotate(tilt);p.moveTo(-w/2,-h/2);p.quadraticCurveTo(0,-h/2+5,w/2,-h/2);p.lineTo(w/2,h/2);p.quadraticCurveTo(0,h/2+5,-w/2,h/2);p.closePath();x.lineJoin='round';x.lineWidth=5;x.strokeStyle='#070b16';x.stroke(p);x.fillStyle=a;x.fill(p);x.save();x.clip(p);x.fillStyle=b;x.fillRect(-w/2,-h/2-2,w,5);x.fillRect(-w/2,h/2-4,w,10);x.restore();x.fillStyle=isLight(a)?'#10182b':'#ffffff';x.textAlign='center';x.textBaseline='middle';fitText(x,text,0,3,h*.62,w-18,'900 $px "Arial Black",system-ui,sans-serif');x.restore();};
const jet=(x,u0,v0,u1,v1,up,w=5)=>{for(const [k,col] of [[w*2.4,'#cfefff3a'],[w,'#e6f8ffb0'],[w*.4,'#ffffff']]){x.lineCap='round';x.lineWidth=k;x.strokeStyle=col;x.beginPath();x.moveTo(u0,v0);x.quadraticCurveTo((u0+u1)/2,Math.min(v0,v1)-up,u1,v1);x.stroke();}};
Object.assign(SCENES,{
 phLocker(x,r,c){
  const [a,b]=c.who.kit.colors;nightSky(x,mixHex(a,'#1a2030',.55),mixHex(a,'#0b0f1a',.72));x.fillStyle='#f6f8fb';x.fillRect(0,0,360,9);beam(x,120,6,130,'#f4f9ff','88');beam(x,290,6,130,'#f4f9ff','88');
  for(let i=0;i<5;i++){const u=20+i*72;x.fillStyle=i%2?'#6d4a2c':'#7b5533';x.fillRect(u,36,66,190);x.fillStyle='#38230f';x.fillRect(u+5,56,56,164);x.fillStyle='#e9d9b8';x.fillRect(u+12,42,42,9);x.save();x.translate(u+33,112);x.scale(.62,.62);paintShirt(x,new Path2D('M-15-54Q0-46 15-54L36-43 50-22 38-12 31-22 31 44H-31V-22L-38-12-50-22-36-43Z'),a,b,c.who.kit.pattern,1,1);x.fillStyle=isLight(a)?'#10182b':'#fff';x.font='900 30px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String([7,4,11,23,8][i]),0,4);x.restore();}
  x.fillStyle='#4a2f18';x.fillRect(0,222,360,12);x.fillStyle='#c9d2dc';x.fillRect(0,234,360,96);mateOn(x,c,1,112,232,.98,{cheer:1});mateOn(x,c,2,318,230,.98,{cheer:1});
 },
 phPitch(x,r,c){
  const [a,b]=c.who.kit.colors,smoke=isLight(a)&&!isLight(b)?b:a;finalNight(x,r,{sky:['#0b1430','#5a4a86','#f0a06a'],crowd:[a,b,'#e9edf3','#3a3f58'],line:216});x.strokeStyle='#ffffff';x.lineWidth=5;x.strokeRect(110,140,206,92);x.strokeStyle='#ffffff44';x.lineWidth=1.2;x.beginPath();for(let u=118;u<314;u+=10){x.moveTo(u,142);x.lineTo(u,232);}for(let v=150;v<232;v+=10){x.moveTo(112,v);x.lineTo(314,v);}x.stroke();
  for(const [u,v,z] of [[90,190,80],[340,176,86],[250,214,70],[150,222,60]])beam(x,u,v,z,smoke,'aa');raysFrom(x,212,58,'#fff0c9',22,.12);fanSea(x,r,c,232,{rows:1,s:.8,arms:.9});
 },
 phBalcony(x,r,c){
  nightSky(x,'#2a63b8','#8fc4ee','#ffe2b8');x.fillStyle='#e3cda4';x.fillRect(66,34,294,300);x.fillStyle='#c9ad7d';x.fillRect(66,34,294,9);x.fillStyle='#8a3b2c';x.fill(new Path2D('M56 36 140 4H288L372 36Z'));x.fillStyle='#f6ead0';x.beginPath();x.arc(214,24,15,0,7);x.fill();x.strokeStyle='#3a2a18';x.lineWidth=3;x.stroke();x.lineWidth=2.4;x.stroke(new Path2D('M214 24V14M214 24 221 28'));
  for(const u of [104,324]){x.fillStyle='#5b87a8';x.beginPath();x.roundRect(u-17,64,34,82,[17,17,0,0]);x.fill();x.strokeStyle='#fff6e2';x.lineWidth=4;x.stroke();x.beginPath();x.moveTo(u,64);x.lineTo(u,146);x.moveTo(u-17,104);x.lineTo(u+17,104);x.stroke();}
  x.fillStyle='#3a2616';x.beginPath();x.roundRect(152,58,124,200,[60,60,0,0]);x.fill();beam(x,214,120,90,'#ffd98a','88');mateOn(x,c,1,132,226,.9,{cheer:1});mateOn(x,c,2,296,226,.9,{cheer:1});mateOn(x,c,3,344,232,.9,{cheer:1});
 },
 phFountain(x,r,c){
  nightSky(x,'#060a24','#1c2a6a','#a2527e');for(let i=0;i<9;i++){const u=i*44-14,h=70+r()*80;x.fillStyle=i%2?'#141a3c':'#1b2350';x.fillRect(u,230-h,42,h+20);for(let j=0;j<h/18-1;j++)for(let k=0;k<3;k++)if(r()<.55){x.fillStyle='#ffdc8a';x.fillRect(u+6+k*12,238-h+j*18,6,9);}}
  beam(x,212,210,170,'#5fd0ff','77');beam(x,120,250,80,'#ff7ad1','66');beam(x,316,250,80,'#ffd766','66');for(const [u0,u1,up] of [[212,96,190],[212,330,190],[212,140,250],[212,290,250]])jet(x,u0,250,u1,268,up,4);
  x.fillStyle='#d8cfbc';x.beginPath();x.ellipse(212,262,176,30,0,0,7);x.fill();x.fillStyle='#2f86c4';x.beginPath();x.ellipse(212,258,164,23,0,0,7);x.fill();mateOn(x,c,1,118,214,.86,{cheer:1});mateOn(x,c,4,316,214,.86,{cheer:1});
 },
 // Fans hold up a portrait as large as the whole stand
 phTifo(x,r,c){
  const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#05070f','#141d36','#2a3a60'],crowd:[a,b,'#e9edf3','#2a3146'],line:238});const p=new Path2D('M92 34Q214 48 346 34L352 208Q214 196 88 208Z');x.save();x.lineWidth=5;x.strokeStyle='#070b16';x.stroke(p);x.fillStyle=mixHex(a,isLight(a)?'#8a93a5':'#ffffff',.18);x.fill(p);x.clip(p);raysFrom(x,216,120,isLight(a)?mixHex(b,'#ffffff',.2):'#ffffff',26,.3);
  x.save();x.translate(188,248);x.scale(1.9,1.9);drawFigure(x,c.who,{turn:1,arms:[POSE_ARMS.fold,POSE_ARMS.foldLow],face:'firm'});x.restore();
  // Made of thousands of paper sheets
  x.strokeStyle='#00000026';x.lineWidth=1;x.beginPath();for(let u=90;u<354;u+=8){x.moveTo(u,30);x.lineTo(u,212);}for(let v=34;v<212;v+=8){x.moveTo(86,v);x.lineTo(354,v);}x.stroke();x.restore();for(let i=0;i<17;i++){x.fillStyle=SKINS[i%6][0];x.beginPath();x.arc(88+i*16.5,212+(i%2)*3,5,0,7);x.fill();}beam(x,304,96,70,'#fff3c4','88');
 },
 phNight(x,r,c){const [a,b]=c.who.kit.colors,gold=c.kind==='fworld',back=isLight(a)?b:a;finalNight(x,r,{sky:gold?['#1a0f04','#5a3208','#b0701a']:['#040818','#152a66','#3f64b0'],crowd:[a,b,'#ffe2a8','#d5dbe6','#343a55'],line:230});ledBoard(x,/^f(world|euro|cl)$/.test(c.kind)?c.foot.toUpperCase():titleWords(c)+' '+cardYear(c),back,isLight(back)?'#10182b':'#ffffff',212);raysFrom(x,200,40,'#fff3cf',22,.13);beam(x,200,120,150,'#fff0c4','77');},
 phVillage(x,r,c){
  nightSky(x,'#3f9ae4','#bfe4ff','#fff3cf');x.fillStyle='#fff6c9';x.beginPath();x.arc(316,40,22,0,7);x.fill();x.fillStyle='#ffffffdd';for(const [u,v] of [[140,40],[250,66]])for(const d of [-16,0,16]){x.beginPath();x.arc(u+d,v,d?11:15,0,7);x.fill();}
  hill(x,'#7dbb5a',176,8,r);x.fillStyle='#e9e2d0';x.fillRect(290,104,22,84);x.fillStyle='#8a3b2c';x.fill(new Path2D('M286 106 301 62 316 106Z'));x.fillRect(312,146,40,42);x.fillStyle='#b0442f';x.fillRect(104,134,70,60);x.fillStyle='#5b2418';x.fill(new Path2D('M96 138 139 102 182 138Z'));x.strokeStyle='#f4ead6';x.lineWidth=3;x.strokeRect(124,154,30,40);x.stroke(new Path2D('M124 154 154 194M154 154 124 194'));hill(x,'#5ba043',206,5,r);
  for(let i=0;i<9;i++){x.fillStyle=i%2?'#2c7a45':'#236538';x.beginPath();x.arc(i*44+r()*14,204,12+r()*8,0,7);x.fill();}x.fillStyle='#c9ab6a';x.fillRect(0,268,360,62);mateOn(x,c,1,112,206,.86,{cheer:1});mateOn(x,c,2,266,206,.86,{cheer:1});
 },
 phGarden(x,r,c){
  nightSky(x,'#16244e','#6a4a7a','#f09a5a');x.fillStyle='#e6dcc6';x.fillRect(86,84,290,150);x.fillStyle='#7a3426';x.fill(new Path2D('M70 88 120 46H380V88Z'));x.fillStyle='#ffdf94';for(const u of [118,300]){x.fillRect(u,120,38,34);x.strokeStyle='#5b3a24';x.lineWidth=4;x.strokeRect(u,120,38,34);}
  x.fillStyle='#3c8a48';x.fillRect(0,226,360,104);x.strokeStyle='#2a1c12';x.lineWidth=2;x.beginPath();x.moveTo(60,30);x.quadraticCurveTo(210,86,360,24);x.stroke();for(let i=0;i<10;i++){const k=i/9,u=60+k*300,v=30*(1-k)**2+2*86*k*(1-k)+24*k*k+6;beam(x,u,v,20,'#ffe08a','aa');x.fillStyle='#fff3c0';x.beginPath();x.arc(u,v,4,0,7);x.fill();}mateOn(x,c,2,112,236,.8,{cheer:1});mateOn(x,c,3,334,234,.84,{cheer:1});
 },
 phGoal(x,r,c){const [a,b]=c.who.kit.colors;finalNight(x,r,{sky:['#0a1230','#33509a','#f0b27a'],crowd:[a,b,'#e9edf3','#2f3a5c'],line:226});x.strokeStyle='#ffffff66';x.lineWidth=1.3;x.beginPath();for(let u=112;u<350;u+=11){x.moveTo(u,208);x.lineTo(u,320);}for(let v=214;v<320;v+=11){x.moveTo(108,v);x.lineTo(348,v);}x.stroke();x.fillStyle='#070b16';x.fillRect(102,200,250,13);x.fillStyle='#ffffff';x.fillRect(104,202,246,9);for(const u of [104,342]){x.fillStyle='#070b16';x.fillRect(u-2,202,12,128);x.fillStyle='#fff';x.fillRect(u,204,8,126);}raysFrom(x,222,80,'#fff3cf',20,.12);},
 phTiles(x,r,c){
  const [a]=c.who.kit.colors;x.fillStyle='#d9e6ee';x.fillRect(0,0,360,330);x.strokeStyle='#b4c6d2';x.lineWidth=2;x.beginPath();for(let u=0;u<=360;u+=30){x.moveTo(u,0);x.lineTo(u,330);}for(let v=0;v<330;v+=30){x.moveTo(0,v);x.lineTo(360,v);}x.stroke();x.fillStyle=a;x.fillRect(0,60,360,30);x.fillStyle='#ffffff30';for(let i=0;i<6;i++)x.fillRect(i*60,60,30,30);const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#0a1a2c66');g.addColorStop(.5,'#0a1a2c22');g.addColorStop(1,'#0a1a2c88');x.fillStyle=g;x.fillRect(0,0,360,330);
  x.strokeStyle='#8a97a5';x.lineWidth=7;x.beginPath();x.moveTo(330,0);x.lineTo(330,60);x.quadraticCurveTo(330,74,316,74);x.stroke();x.fillStyle='#aab7c4';x.beginPath();x.ellipse(306,78,17,7,0,0,7);x.fill();beam(x,214,110,150,'#ffffff','88');
 },
 phPlane(x,r,c){
  const [a,b]=c.who.kit.colors,wide=isLight(a)&&!isLight(b)?b:a;nightSky(x,'#2c6fc2','#9fd0f4','#ffdcae');x.fillStyle='#ffffffcc';for(let i=0;i<7;i++){x.beginPath();x.ellipse(r()*360,30+r()*60,30+r()*24,9+r()*6,0,0,7);x.fill();}
  const body=new Path2D('M-20 78Q60 58 380 62V252H-20Z');x.lineWidth=5;x.strokeStyle='#070b16';x.stroke(body);x.fillStyle='#f7f9fc';x.fill(body);x.save();x.clip(body);x.fillStyle=wide;x.fillRect(-20,196,400,18);x.fillStyle='#00000014';x.fillRect(-20,214,400,40);x.restore();
  for(const u of [112,140,300,328,356]){x.fillStyle='#1b2c48';x.beginPath();x.roundRect(u-8,122,16,24,7);x.fill();}x.fillStyle=isLight(wide)?'#10182b':wide;x.textAlign='center';x.textBaseline='middle';fitText(x,c.club.toUpperCase(),124,176,24,84,'900 $px system-ui,sans-serif');fitText(x,cardYear(c),322,176,24,60,'900 $px system-ui,sans-serif');
  x.fillStyle='#22304a';x.strokeStyle='#070b16';x.lineWidth=5;x.beginPath();x.roundRect(170,84,90,170,[26,26,0,0]);x.stroke();x.fill();beam(x,214,140,70,'#ffe9b8','aa');jet(x,-10,300,210,20,150,6);jet(x,370,300,226,20,150,6);
 },
 phTunnel(x,r,c){
  nightSky(x,'#04060b','#0a101b','#04060b');const u=250,v=138,wc=c.kind==='lworld';for(let i=5;i>0;i--){x.strokeStyle=`rgba(150,185,225,${.09+.05*(5-i)})`;x.lineWidth=3;x.strokeRect(u-52-i*36,v-62-i*26,104+i*72,150+i*56);}
  x.save();x.beginPath();x.rect(u-60,v-68,120,160);x.clip();const g=x.createLinearGradient(0,v-68,0,v+92);g.addColorStop(0,'#1c3557');g.addColorStop(.55,'#7fa8d8');g.addColorStop(.56,'#2f8a5a');g.addColorStop(1,'#1c6b47');x.fillStyle=g;x.fillRect(u-60,v-68,120,160);for(let i=0;i<90;i++){x.fillStyle=['#ffffff88','#ffd76688','#2a3f6088'][i%3];x.beginPath();x.arc(u-60+r()*120,v-50+r()*66,1.8,0,7);x.fill();}plinthCup(x,c,u+22,v+42,66,wc?'#ffcf5a':'#e6f0ff');for(let i=0;i<34;i++){x.fillStyle=['#ffd766','#ffffff','#8fb8ff'][i%3];x.fillRect(u-60+r()*120,v-68+r()*150,4,2);}x.restore();
  beam(x,u,v+20,170,'#cfe3ff','3a');x.fillStyle='#cfe3ff18';x.fill(new Path2D(`M${u-60} ${v+92}H${u+60}L330 330H60Z`));
 },
 phLostNear(x,r,c){const wc=c.kind==='lworld';finalNight(x,r,{sky:['#02040a','#0b1526','#1f3148'],crowd:['#33455f','#4a5f7d','#1b283b'],line:240,lamp:'#cfe2ff',grass:['#1c5040','#061814'],busy:.4});beam(x,308,170,130,wc?'#ffcf5a':'#dbe8ff','99');raysFrom(x,308,150,'#ffffff',18,.08);x.globalAlpha=.8;x.drawImage(heldCup(photoCupKey(c)),240,86,138,147);x.globalAlpha=1;},
 phBench(x,r,c){
  const wc=c.kind==='lworld';finalNight(x,r,{sky:['#02040a','#0a1322','#1c2d44'],crowd:['#33455f','#4a5f7d','#1b283b'],line:206,lamp:'#c4dcff',grass:['#1c5040','#061814'],busy:.45});plinthCup(x,c,318,196,74,wc?'#ffcf5a':'#dbe8ff');photoBits(x,r,['#ffd76688','#ffffff77'],22,.6);
  // The empty bench under its glass roof
  x.fillStyle='#8fb4d822';x.fill(new Path2D('M20 74H262Q286 74 286 98V214H20Z'));x.strokeStyle='#aac4e0';x.lineWidth=4;x.stroke(new Path2D('M20 74H262Q286 74 286 98V286'));for(let i=0;i<5;i++){const u=42+i*52;x.fillStyle='#22324c';x.beginPath();x.roundRect(u-22,160,44,78,9);x.fill();x.fillStyle='#31486b';x.beginPath();x.roundRect(u-22,226,44,18,6);x.fill();}
 }
});
Object.assign(EFFECTS,{
 phSpray(x,r,c){x.fillStyle='#ffffff';for(let i=0;i<120;i++){const k=r(),w=-1.05+(r()-.5)*.85,d=k*230;x.globalAlpha=.9-k*.55;x.beginPath();x.arc(300+Math.cos(w)*d*.5-k*k*90,86+Math.sin(w)*d*.45+k*k*120,1+r()*3.2,0,7);x.fill();}x.globalAlpha=1;EFFECTS.phGold(x,r,c);},
 phFans(x,r,c){const [a,b]=c.who.kit.colors;for(const u of [64,330]){beam(x,u,214,54,'#ff5a3c','aa');beam(x,u,214,17,'#fff0c0','ff');}fanSea(x,r,c,266,{rows:2,step:24,s:.95,arms:.6});photoBits(x,r,[a,b,'#ffd766','#ffffff'],50);},
 phRailing(x,r,c){x.fillStyle='#b59a6a';x.fillRect(84,228,276,8);x.fillStyle='#efe0bd';x.fillRect(84,222,276,8);x.strokeStyle='#2b2118';x.lineWidth=4;x.beginPath();for(let u=92;u<360;u+=13){x.moveTo(u,236);x.lineTo(u,276);}x.stroke();x.fillStyle='#d9c08f';x.fillRect(84,274,276,12);bannerOn(x,c,titleWords(c),216,254,236,34);fanSea(x,r,c,296,{rows:1,s:.62,arms:.5});photoBits(x,r,[...c.who.kit.colors,'#ffd766','#ffffff'],70);},
 phSplash(x,r,c){x.fillStyle='#3f9ad6cc';x.beginPath();x.ellipse(212,300,190,34,0,0,7);x.fill();x.strokeStyle='#ffffffcc';x.lineWidth=2.5;for(const [u,w] of [[212,54],[120,34],[312,34]]){x.beginPath();x.ellipse(u,276,w,8,0,0,7);x.stroke();}x.fillStyle='#ffffff';for(let i=0;i<90;i++){const u=[212,120,312][i%3]+(r()-.5)*110,v=276-r()*r()*110;x.globalAlpha=.45+r()*.5;x.beginPath();x.arc(u,v,1+r()*3,0,7);x.fill();}x.globalAlpha=1;photoBits(x,r,[...c.who.kit.colors,'#ffd766'],34);},
 phKid(x,r,c){
  const k=r()<.5?1:0,kid={...c.who,look:{...c.who.look,beard:'none',hair:k?'curly':'short',tint:undefined,height:1,captain:false,band:false,tape:false,sleeves:false}};x.fillStyle='#0006';x.beginPath();x.ellipse(292,316,34,6,0,0,7);x.fill();
  x.save();x.translate(292,250);x.scale(.74,.74);drawFigure(x,kid,{turn:1,lift:1,cup:heldCup(photoCupKey(c)),cupSize:86});x.restore();EFFECTS.phGold(x,r,c);
 },
 phSigArc(x,r){turf(x,r,214,268,26,70);ballTrail(x,[[214,258],[228,130],[276,20],[332,132]],11);photoBits(x,r,['#ffe27a','#ffb04a'],24);},
 phSigBike(x,r){ballTrail(x,[[120,276],[250,300],[384,170],[326,56]],15);x.strokeStyle='#ffffffcc';x.lineWidth=3;x.lineCap='round';for(let i=0;i<9;i++){const w=i/9*6.28;x.beginPath();x.moveTo(326+Math.cos(w)*22,56+Math.sin(w)*22);x.lineTo(326+Math.cos(w)*33,56+Math.sin(w)*33);x.stroke();}photoBits(x,r,['#ffe27a','#ffb04a'],24);},
 phSigPass(x,r){
  // Two rivals look the wrong way
  for(const [u,v] of [[286,240],[322,252]]){x.fillStyle='#0a0f1a';x.beginPath();x.roundRect(u-11,v-30,22,56,6);x.fill();x.beginPath();x.arc(u,v-40,10.5,0,7);x.fill();x.fillStyle='#3b4458';x.beginPath();x.roundRect(u-9,v-28,18,30,5);x.fill();x.fillStyle='#c99a74';x.beginPath();x.arc(u,v-40,8.4,0,7);x.fill();x.fillStyle='#2a1c14';x.beginPath();x.arc(u,v-42,8.4,Math.PI,0);x.fill();x.fillStyle='#ffe27a';x.strokeStyle='#0a0f1a';x.lineWidth=4;x.textAlign='center';x.textBaseline='middle';x.font='900 22px system-ui,sans-serif';x.strokeText('?',u,v-66);x.fillText('?',u,v-66);}
  ballTrail(x,[[182,300],[250,322],[372,300],[340,150]],12);photoBits(x,r,['#ffe27a','#ffb04a'],24);
 },
 phSigTackle(x,r){ballTrail(x,[[190,292],[240,300],[290,296],[326,232]],15);turf(x,r,170,300,70,210);x.fillStyle='#ffffff2e';for(let i=0;i<5;i++)x.fillRect(96+i*9,270+i*9,60,3);},
 phSigSave(x,r){ballTrail(x,[[340,320],[352,230],[330,150],[297,108]],19);x.strokeStyle='#ffffffcc';x.lineWidth=3;x.lineCap='round';for(let i=0;i<9;i++){const w=i/9*6.28;x.beginPath();x.moveTo(297+Math.cos(w)*27,108+Math.sin(w)*27);x.lineTo(297+Math.cos(w)*38,108+Math.sin(w)*38);x.stroke();}photoBits(x,r,['#ffe27a','#ffb04a'],20);},
 phCurse(x,r){
  // Broken chains fall on both sides
  const link=(u,v,w,open)=>{for(const [z,col] of [[9,'#07050d'],[5.5,'#aab4c4'],[1.6,'#ffffff']]){x.save();x.translate(u,v);x.rotate(w);x.lineWidth=z;x.strokeStyle=col;x.beginPath();x.ellipse(0,0,14,8.5,0,open?.5:0,open?5.6:7);x.stroke();x.restore();}};
  for(const d of [-1,1])for(let i=0;i<5;i++)link(212+d*(66+i*17),244-Math.sin(i*.9)*26+i*7,d*(i*.7-.5),i===0);
  for(let i=0;i<14;i++){x.save();x.translate(100+r()*250,150+r()*150);x.rotate(r()*6);x.fillStyle='#07050d';x.beginPath();x.ellipse(0,0,8,2.6,0,0,7);x.fill();x.restore();}
  photoBits(x,r,['#c8ffb0','#ffe27a','#ffffff'],50);
 },
 phTrailer(x,r,c){
  // A trailer behind a tractor, with hay and a banner
  x.save();x.lineJoin='round';x.fillStyle='#27481f';x.fillRect(66,284,246,60);x.strokeStyle='#070b16';x.lineWidth=5;const box=new Path2D('M64 226H314V284H64Z');x.stroke(box);x.fillStyle='#a5713f';x.fill(box);x.strokeStyle='#6d4522';x.lineWidth=2.5;x.stroke(new Path2D('M64 245H314M64 265H314M126 226V284M252 226V284'));bannerOn(x,c,titleWords(c),190,254,170,30,-.02);
  for(const u of [104,276]){x.fillStyle='#0c0f16';x.beginPath();x.arc(u,298,23,0,7);x.fill();x.fillStyle='#e8c23a';x.beginPath();x.arc(u,298,9,0,7);x.fill();}for(const [u,w] of [[80,34],[300,30]]){x.fillStyle='#e3bd4f';x.strokeStyle='#8a6a1d';x.lineWidth=2.5;x.beginPath();x.roundRect(u-w/2,204,w,24,5);x.fill();x.stroke();}
  const cab=new Path2D('M326 288V206H350V232H380V288Z');x.strokeStyle='#070b16';x.lineWidth=5;x.stroke(cab);x.fillStyle='#d9281f';x.fill(cab);x.fillStyle='#bfe6ff';x.fillRect(331,211,15,21);x.fillStyle='#0c0f16';x.beginPath();x.arc(348,286,28,0,7);x.fill();x.fillStyle='#e8c23a';x.beginPath();x.arc(348,286,11,0,7);x.fill();x.restore();photoBits(x,r,[...c.who.kit.colors,'#ffd766','#ffffff'],50);
 },
 phGrill(x,r){x.save();x.lineJoin='round';const bowl=new Path2D('M58 236H176Q172 280 117 282 62 280 58 236Z');x.lineWidth=6;x.strokeStyle='#070b16';x.stroke(bowl);x.fillStyle='#2a2f3a';x.fill(bowl);beam(x,117,238,58,'#ff7a1a','99');x.strokeStyle='#aeb8c4';x.lineWidth=3;x.stroke(new Path2D('M56 234H178'));for(let i=0;i<4;i++){x.save();x.translate(78+i*27,226);x.rotate(-.25);x.fillStyle='#3a140a';x.beginPath();x.roundRect(-14,-7,28,13,6.5);x.fill();x.fillStyle='#b5482a';x.beginPath();x.roundRect(-12,-5,24,9,4.5);x.fill();x.strokeStyle='#6b2413';x.lineWidth=1.8;x.stroke(new Path2D('M-6-4-3 3M2-4 5 3'));x.restore();}x.restore();for(let i=0;i<13;i++)beam(x,96+r()*60-i*2,206-i*13+r()*10,16+i*2.2,'#ffffff','2e');},
 phTub(x,r){
  x.save();x.lineJoin='round';const tub=new Path2D('M76 232H352Q356 300 330 330H98Q72 300 76 232Z');x.lineWidth=6;x.strokeStyle='#070b16';x.stroke(tub);const g=x.createLinearGradient(76,0,352,0);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#e3eaf1');g.addColorStop(1,'#a3b2c2');x.fillStyle=g;x.fill(tub);x.fillStyle='#ffffff';x.strokeStyle='#070b16';x.lineWidth=4;x.beginPath();x.roundRect(66,224,296,15,7);x.stroke();x.fill();
  for(let i=0;i<46;i++){const u=80+r()*268,v=222-r()*20*(1-Math.abs(u-214)/170),z=6+r()*10;x.fillStyle='#ffffff';x.strokeStyle='#a9c6da';x.lineWidth=1.3;x.beginPath();x.arc(u,v,z,0,7);x.fill();x.stroke();x.fillStyle='#d8f0ff';x.beginPath();x.arc(u-z*.3,v-z*.3,z*.25,0,7);x.fill();}
  x.translate(318,204);const duck=new Path2D('M-20 6Q-24-8-8-8-14-26 2-28 18-28 16-12 14-4 20 2 18 16 0 16-18 16-20 6Z');x.lineWidth=4;x.strokeStyle='#070b16';x.stroke(duck);x.fillStyle='#ffd23f';x.fill(duck);x.fillStyle='#ff8a1f';x.fill(new Path2D('M-9-19-20-16-9-12Z'));x.fillStyle='#070b16';x.beginPath();x.arc(-1,-19,2.2,0,7);x.fill();x.restore();for(let i=0;i<16;i++){x.fillStyle='#ffffffaa';x.beginPath();x.arc(90+r()*250,40+r()*150,2+r()*5,0,7);x.fill();}
 },
 phStairs(x,r,c){x.strokeStyle='#070b16';x.lineWidth=5;for(let i=0;i<4;i++){const w=54+i*13,v=262+i*17;x.fillStyle=i%2?'#aab8c8':'#dbe3ec';x.fillRect(214-w,v,w*2,17);x.strokeRect(214-w,v,w*2,17);}for(const d of [-1,1])for(const [w,col] of [[8,'#070b16'],[4.5,'#f0b429']]){x.lineWidth=w;x.strokeStyle=col;x.lineCap='round';x.beginPath();x.moveTo(214+d*50,204);x.lineTo(214+d*50,262);x.moveTo(214+d*50,206);x.lineTo(214+d*104,322);x.stroke();}photoBits(x,r,[...c.who.kit.colors,'#ffd766','#ffffff'],50);},
 phGround(x,r,c){beam(x,300,216,92,'#fff0b0','aa');x.fillStyle='#0005';x.beginPath();x.ellipse(300,280,44,8,0,0,7);x.fill();x.drawImage(heldCup(photoCupKey(c)),250,172,102,108);x.fillStyle='#59c47f';for(let i=0;i<34;i++){x.beginPath();x.arc(60+r()*290,270+r()*36,1.4+r()*2,0,7);x.fill();}EFFECTS.phGold(x,r,c);}
});
Object.assign(PROPS,{
 phBottle(q){q.save();q.translate(56,-92);q.rotate(.42);inkOf(q,new Path2D('M-10 16V-10Q-10-20-4.5-26V-42H4.5V-26Q10-20 10-10V16Z'),'#1f6b3f',2);q.fillStyle='#ffd257';q.fillRect(-4.5,-42,9,13);q.fillStyle='#fff6d8';q.fillRect(-9,-8,18,12);q.restore();},
 phSausage(q){q.save();q.translate(57,-88);q.rotate(.15);q.lineCap='round';q.lineWidth=6;q.strokeStyle='#070b16';q.beginPath();q.moveTo(0,8);q.lineTo(0,-24);q.stroke();q.lineWidth=3;q.strokeStyle='#d5dde6';q.stroke();const p=new Path2D();p.roundRect(-20,-40,40,15,7.5);inkOf(q,p,'#c4512d',2);q.strokeStyle='#7a2a15';q.lineWidth=2;q.stroke(new Path2D('M-10-38-7-28M0-38 3-28M10-38 13-28'));q.restore();},
 phSilver(q){q.lineCap='butt';for(const [w,col] of [[9,'#070b16'],[6,'#2f5fae']]){q.lineWidth=w;q.strokeStyle=col;q.stroke(new Path2D('M-13-50Q-16-14-4 0M13-50Q16-14 4 0'));}const g=q.createRadialGradient(-5,3,2,0,8,18);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#cfd9e4');g.addColorStop(1,'#77869a');const p=new Path2D();p.arc(0,8,16,0,7);inkOf(q,p,g,2);q.strokeStyle='#5b687c';q.lineWidth=2;q.beginPath();q.arc(0,8,11,0,7);q.stroke();q.fillStyle='#4a566a';q.font='900 15px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('2',0,9);}
});
GEAR.phTowel=q=>{inkOf(q,new Path2D('M-22-34Q-26-96 0-98 26-96 22-34L15-30Q17-62 13-70 0-78-13-70-17-62-15-30Z'),'#f7fafd',2);q.strokeStyle='#5b87c4';q.lineWidth=2.6;q.stroke(new Path2D('M-21-44-15-42M21-44 15-42'));q.strokeStyle='#c4d0dd';q.lineWidth=1.8;q.stroke(new Path2D('M-14-90Q-20-74-19-54M14-90Q20-74 19-54M0-96V-78'));};
Object.assign(POSE_ARMS,{phHold:[[45,2,-10],[17,2,-30]],phFlag:[[52,-34,8],[88,-44,8]],phCarryIn:[[46,-44,2],[34,-74,8]],phTouch:[[50,-68,-6],[34,-116,-10]],phHead:[[55,-68,6],[12,-88,14]],phRound:[[54,-24,-2],[78,4,-10]],phKnees:[[45,-2,-14],[22,28,-34]]});
const POSES={
 lift:['Puchar w górę',{face:'shout',lift:1,cup:1,s:1.26,u:214,v:240,medal:1}],
 count:['Pokazuje, który to raz',{face:'shout',count:1,s:1.5,v:222,u:208}],
 cupHat:['Puchar na głowie',{arms:['onhead','onhead'],face:'shout',cap:1,s:1.3,v:262,medal:1}],
 cupHug:['Nie oddam!',{arms:['hug','hug'],face:'calm',cup:1,cupAt:[0,-12,-20],cupSize:74,s:1.7,v:220,medal:0}],
 bed:['Śpi z pucharem',{arms:['hug','hug'],face:'calm',cup:1,cupAt:[-4,-20,-20],cupSize:70,s:1.62,v:196,rot:-.1,bed:1}],
 triple:['Trzy w jeden sezon',{arms:['sky','onhead'],fingers:[3,null],face:'shout',cap:1,s:1.28,v:262,u:206,medal:1}],
 crown:['Król',{arms:['fold','foldLow'],face:'firm',crown:1,s:1.62,v:228}],
 scarf:['Nowy szalik',{arms:['scarf','scarf'],scarf:1,s:1.4,v:234,u:218}],
 shirt:['Patrzcie na koszulkę',{arms:['shirt','shirt'],held:1,face:'firm',s:1.6,v:214}],
 badge:['Całe serce',{arms:['sky','badge'],fingers:[1,null],face:'calm',s:1.42,v:238,u:206}],
 siu:['Siuuu!',{arms:['siu','siu'],face:'shout',s:1.5,v:238,say:'SIUUU!'}],
 sky:['Palce do nieba',{arms:['sky','sky'],fingers:[1,1],s:1.32,v:240}],
 cross:['Skrzyżowane ręce',{arms:['fold','foldLow'],face:'firm',s:1.72,v:224}],
 ear:['Nic nie słyszę',{arms:['ear','hip'],s:1.52,v:240,turn:.95,say:'CO?!'}],
 hush:['Cicho sza',{arms:['point','hip'],fingers:[[1,-.08],null],face:'firm',s:1.56,v:244,say:'CIII…'}],
 heart:['Serce',{arms:['heart','heart'],heart:1,s:1.4,v:240}],
 slide:['Ślizg na kolanach',{arms:['high','high'],kneel:1,face:'shout',s:1.28,v:210,u:218,rot:-.13,grass:1}],
 plane:['Samolot',{arms:['wide','wide'],face:'shout',s:1.24,v:204,u:218,rot:.2}],
 bow:['Łucznik',{arms:['bowOut','bowIn'],face:'wink',bow:1,s:1.45,v:210,u:196}],
 cold:['Zimny jak lód',{arms:['rub','rub'],s:1.6,v:246,say:'BRRR',ice:1}],
 salute:['Melduję się',{arms:['salute','down'],fingers:[[2,-1.25],null],face:'firm',s:1.62,v:224}],
 temple:['Gra głową',{arms:['temple','hip'],fingers:[[1,-1.2],null],face:'wink',s:1.65,v:216}],
 selfie:['Selfie z trybunami',{arms:['selfie','hip'],phone:1,face:'wink',s:1.5,v:222,u:196,rot:-.05}],
 cradle:['Kołyska',{arms:['cradle','cradle'],baby:1,face:'calm',s:1.7,v:214,rot:.07}],
 name:['Zapamiętaj to nazwisko',{arms:['thumb','thumb'],turn:.1,s:1.62,v:222}],
 zen:['Spokój',{arms:['zen','zen'],face:'calm',s:1.48,v:240,say:'OMMM'}],
 flex:['Nie do przejścia',{arms:['flex','flex'],face:'shout',s:1.55,v:222}],
 roar:['Ryk',{arms:['roar','roar'],face:'shout',s:1.54,v:242,say:'AAAA!'}],
 catch:['Piłka jest moja',{arms:['catch','catch'],ball:1,face:'firm',s:1.72,v:212}],
 stop:['Ściana',{arms:['stop','stop'],fingers:[5,5],face:'shout',s:1.42,v:226,u:216}],
 dive:['Parada',{arms:['up','up'],dive:1,face:'shout',s:1.12,v:196,u:196,rot:1.12}],
 // ----- Sigma foty -----
 sigma:['Sigma',{arms:['fold','foldLow'],face:'smirk',gear:['shades'],tone:'mono',s:2.2,v:276,u:216,say:'SIGMA',fx:'smoke'}],
 stare:['Spojrzenie',{arms:['down','down'],face:'firm',s:2.75,v:322,u:216,tone:'dark'}],
 lasers:['Niebieski laser',{arms:['down','down'],face:'firm',gear:['glow'],s:2.6,v:312,u:216,tone:'dark',fx:'sparks'}],
 rage:['Czerwone oczy',{arms:['fold','foldLow'],face:'firm',gear:['redeyes'],s:2.15,v:274,tone:'dark',fx:'smoke',back:'storm'}],
 lone:['Samotny wilk',{arms:['fold','foldLow'],face:'firm',s:1.66,v:236,back:'wolf',kit:'dark',gear:['hoodie','hood']}],
 hood:['W kapturze',{arms:['tuck','tuck'],face:'firm',s:1.95,v:262,kit:'dark',gear:['hoodie','hood'],fx:'rain'}],
 beats:['Świat na wyciszeniu',{arms:['down','down'],face:'calm',gear:['phones'],s:2.1,v:272,fx:'notes'}],
 walk:['Nie ogląda się',{arms:['down','down'],turn:0,s:1.42,v:224,back:'blast',fx:'sparks',walk:1}],
 tunnel:['Wyjście z tunelu',{arms:['down','down'],face:'firm',s:1.5,v:228,back:'tunnel',fx:'smoke',tone:'dark'}],
 throne:['Na tronie',{arms:['rest','rest'],face:'smirk',s:1.5,v:240,back:'throne',crown:1}],
 chain:['Złoty łańcuch',{arms:['fold','foldLow'],face:'smirk',gear:['shades','chain'],s:1.9,v:252,back:'city'}],
 rich:['Deszcz pieniędzy',{arms:['side','open'],face:'smirk',gear:['shades'],prop:'cash',s:1.45,v:244,u:206,fx:'money'}],
 lion:['Król dżungli',{arms:['fold','foldLow'],face:'firm',s:1.6,v:246,back:'lion'}],
 goat:['G.O.A.T.',{arms:['fold','foldLow'],face:'smirk',s:1.55,v:240,u:238,back:'goat'}],
 storm:['Pan burzy',{arms:['sky','sky'],fingers:[5,5],face:'shout',s:1.28,v:244,back:'storm'}],
 fire:['Cały w ogniu',{arms:['flex','flex'],face:'shout',s:1.5,v:230,back:'fire',fx:'fire'}],
 angel:['Anioł',{arms:['pray','pray'],face:'calm',gear:['halo'],wings:'#fdfefe',s:1.5,v:240}],
 devil:['Diabeł',{arms:['flexUp','hip'],face:'wink',gear:['horns'],wings:'#8c1020',s:1.5,v:236,back:'fire'}],
 maskHand:['Maska',{arms:['mouth','hip'],face:'firm',s:1.95,v:258,tone:'dark',fingers:[[4,1.35],null]}],
 calma:['Spokojnie, jestem',{arms:['calm','calm'],fingers:[[5,-2.5],[5,2.5]],face:'firm',s:1.5,v:228,say:'SPOKO'}],
 open:['Cały stadion mój',{arms:['open','open'],face:'calm',s:1.42,v:226,back:'stage',fx:'confetti'}],
 tee:['Napis pod koszulką',{arms:['wide','wide'],tee:['ZNOWU','JA?'],face:'firm',s:1.5,v:226}],
 shaka:['Pełen luz',{arms:['side','hip'],fingers:[['shaka',.3],null],face:'tongue',s:1.62,v:240,u:204,back:'sea'}],
 rock:['Rock and roll',{arms:['side','side'],fingers:[['rock',.1],['rock',-.1]],face:'tongue',s:1.45,v:252,back:'stage'}],
 vee:['Znak pokoju',{arms:['eyeV','hip'],fingers:[[2,-.7],null],face:'wink',s:2,v:262,u:208}],
 block:['Kod z osiedla',{arms:['xL','xR'],fingers:[[3,.25],[4,-.25]],face:'smirk',s:1.85,v:246,back:'wall'}],
 one:['Jest tylko jeden',{arms:['point','hip'],fingers:[[1,0],null],face:'firm',gear:['shades'],s:2,v:266,say:'№ 1'}],
 tongue:['Język na wierzchu',{arms:['ear','ear'],face:'tongue',s:1.85,v:256}],
 hello:['Telefon do rywala',{arms:['ear','hip'],fingers:[['shaka',.9],null],face:'smirk',s:1.7,v:246,say:'HALO?'}],
 time:['Mój czas',{arms:['wrist','tap'],fingers:[null,[1,-1.9]],prop:'watch',face:'smirk',s:1.85,v:246,say:'TIK TAK'}],
 knock:['Nokaut',{arms:['guard','guard'],prop:'gloves',face:'firm',s:1.75,v:240,back:'ring'}],
 spin:['Piłka na palcu',{arms:['tip','hip'],fingers:[[1,0],null],prop:'tipball',face:'smirk',s:1.34,v:256,u:200}],
 guitar:['Solówka',{arms:['strumR','strumL'],prop:'guitar',face:'shout',s:1.6,v:232,u:200,back:'stage',fx:'sparks'}],
 dj:['Za konsoletą',{arms:['deck','deck'],prop:'deck',gear:['phones'],face:'smirk',s:1.6,v:226,back:'stage'}],
 mic:['Mówi, jak jest',{arms:['open','micUp'],prop:'mic',face:'shout',s:1.62,v:242,u:224,back:'wall'}],
 samurai:['Samuraj',{arms:['perch','foldLow'],prop:'katana',gear:['band'],face:'firm',s:1.4,v:262,u:194,back:'sun',fx:'leaves'}],
 ninja:['Cień',{arms:['pray','pray'],fingers:[[2,0],null],gear:['ninja'],face:'firm',s:1.75,v:244,back:'moon',kit:'dark',tone:'dark'}],
 pirate:['Pirat z prawego skrzydła',{arms:['hip','side'],fingers:[null,[1,0]],gear:['pirate'],face:'smirk',s:1.55,v:246,u:200,back:'sea'}],
 cowboy:['Szeryf',{arms:['tuck','tuck'],gear:['cowboy'],face:'firm',s:1.75,v:252,back:'sun'}],
 cosmos:['Nie z tej planety',{arms:['wide','high'],face:'calm',s:1.3,v:212,rot:-.32,back:'space'}],
 suit:['W garniturze',{arms:['tuck','collar'],kit:'suit',gear:['suit','bow'],face:'smirk',s:1.8,v:250,back:'city'}],
 boss:['Prezes',{arms:['fold','foldLow'],kit:'suit',gear:['suit','tie','shades'],face:'firm',s:1.85,v:250,back:'car'}],
 car:['Nowa fura',{arms:['hip','hip'],gear:['shades'],face:'smirk',s:1.35,v:176,back:'car',top:1}],
 mug:['Herbatka',{arms:['feed','hip'],prop:'mug',gear:['shades'],face:'smirk',s:1.85,v:252,say:'SIORB'}],
 popcorn:['Oglądam dalej',{arms:['bowl','bowl'],prop:'popcorn',gear:['shades'],face:'smirk',s:1.72,v:232}],
 cat:['Szef i kot',{arms:['bowl','hug'],prop:'cat',face:'smirk',kit:'suit',gear:['suit'],s:1.75,v:234,back:'throne'}],
 eagle:['Orzeł',{arms:['perch','hip'],prop:'eagle',face:'firm',s:1.45,v:252,u:190}],
 marble:['Jak z marmuru',{arms:['flexUp','hip'],face:'firm',tone:'stone',s:1.6,v:238,back:'rome'}],
 emperor:['Cezar',{arms:['open','hip'],kit:'white',gear:['toga','laurel'],face:'firm',s:1.55,v:240,back:'rome'}],
 viking:['Wiking',{arms:['roar','roar'],gear:['viking','paint'],face:'shout',s:1.62,v:246,back:'storm',fx:'rain'}],
 hero:['Superbohater',{arms:['hip','hip'],gear:['mask','cape'],capeBack:1,face:'smirk',s:1.5,v:228,back:'comic'}],
 comic:['Prosto z komiksu',{arms:['flexUp','flexUp'],face:'shout',s:1.4,v:282,back:'comic',tag:'BUM!'}],
 glitch:['Błąd w systemie',{arms:['fold','foldLow'],face:'smirk',s:1.85,v:248,tone:'glitch',fx:'glitch'}],
 triplets:['Jest wszędzie',{arms:['fold','foldLow'],face:'firm',s:1.5,v:236,ghosts:1}],
 cook:['Szef kuchni',{arms:['perch','hip'],prop:'pan',kit:'white',gear:['apron','chef'],face:'smirk',s:1.38,v:250,u:180,say:'GOTUJĘ'}],
 seven:['Sześć, siedem',{arms:['palmHi','palmLo'],fingers:[[5,-1.2],[5,1.2]],face:'smirk',s:1.6,v:238,say:'6 – 7'}],
 aura:['Aura +1000',{arms:['down','down'],face:'calm',s:1.42,v:248,aura:1,say:'+1000',fx:'sparks'}],
 jaw:['Linia szczęki',{arms:['jaw','fold'],fingers:[[1,-1],null],face:'firm',s:2.15,v:276,tone:'mono'}],
 magic:['Magik',{arms:['side','tuck'],prop:'wand',gear:['tophat'],kit:'suit',extraGear:1,face:'wink',s:1.42,v:262,u:190,back:'stage'}],
 fisher:['Taaaka ryba',{arms:['bowl','bowl'],prop:'rod',face:'smirk',s:1.32,v:240,u:166,back:'sea'}],
 toast:['Toast',{arms:['side','hip'],prop:'glass',kit:'suit',gear:['suit','bow'],face:'wink',s:1.6,v:242,u:200,fx:'confetti',back:'city'}],
 rose:['Romantyk',{arms:['hip','fold'],prop:'rose',face:'wink',kit:'suit',gear:['suit','bow'],s:1.9,v:256}],
 redcard:['Do widzenia',{arms:['side','hip'],prop:'card',gear:['whistle'],face:'firm',s:1.55,v:246,u:200,say:'PA PA'}],
 school:['Lekcja futbolu',{arms:['bowl','bowl'],prop:'book',gear:['shades'],face:'smirk',s:1.72,v:234,say:'NOTUJ'}],
 mugshot:['Poszukiwany',{arms:['bowl','bowl'],plate:1,face:'smirk',s:1.75,v:232,back:'shot'}],
 tears:['Łzy szczęścia',{arms:['badge','sky'],fingers:[null,[1,0]],gear:['tears'],face:'calm',s:1.55,v:244,fx:'confetti'}],
 kiss:['Całus dla trybun',{arms:['kiss','open'],face:'wink',s:1.65,v:244,u:200}],
 film:['Główna rola',{arms:['fold','foldLow'],turn:.86,face:'firm',s:1.95,v:246,tone:'mono',fx:'bars',back:'moon'}],
 noise:['Głośniej!',{arms:['ear','ear'],face:'shout',s:1.6,v:246,back:'stage'}],
 meadow:['Wolna niedziela',{arms:['backed','backed'],face:'calm',gear:['shades'],s:1.6,v:238,back:'field'}],
 hands:['Złoty dotyk',{arms:['stop','hip'],fingers:[[5,0],null],face:'firm',tone:'gold',s:1.6,v:248,u:222}],
 cupKiss:['Buziak dla pucharu',{arms:['hug','hug'],face:'calm',cup:1,cupAt:[0,-34,-24],cupSize:62,s:1.85,v:250,medal:0}],
 cupThrone:['Puchar na tronie',{arms:['rest','hug'],face:'smirk',cup:1,cupAt:[14,-6,-24],cupSize:62,s:1.5,v:238,back:'throne',crown:1}],
 cupShades:['Bez stresu',{arms:['hug','hip'],face:'smirk',gear:['shades'],cup:1,cupAt:[-10,-4,-24],cupSize:66,s:1.75,v:240,fx:'confetti',medal:1}],
 cupFire:['Płonie Europa',{face:'shout',lift:1,cup:1,s:1.26,u:214,v:240,medal:1,back:'fire',fx:'sparks'}],
 tree:['Podobno nie istnieje',{arms:['wide','wide'],s:1.34,v:256,u:204}],
 elite:['Super Złota Piłka',{face:'shout',lift:1,cup:1,cupSize:104,s:1.2,u:214,v:262,capeBack:'#5a2bb8'}],
 // ----- Zdjęcia z finałów -----
 phCarry:['Na rękach kolegów',{photo:1,face:'shout',lift:1,cup:1,cupSize:78,s:.98,u:212,v:198,medal:1,back:'phCarry',fx:'phGold'}],
 phKiss:['Pocałunek mistrza',{photo:1,arms:['phHold','phHold'],face:'calm',cup:1,cupAt:[0,-17,-26],cupSize:82,s:1.9,u:214,v:248,back:'phGold',fx:'phGold'}],
 phFlag:['Z flagą na plecach',{photo:1,arms:['up','phFlag'],face:'shout',cup:1,cupAt:[-49,-133,-12],cupSize:74,s:1.16,u:204,v:230,medal:1,back:'phFireworks',fx:'phGold'}],
 phTeam:['Podium całej drużyny',{photo:1,face:'shout',lift:1,cup:1,cupSize:86,s:1.12,u:214,v:229,medal:1,back:'phTeam',fx:'phSilver'}],
 phBus:['Cały autobus śpiewa',{photo:1,face:'shout',lift:1,cup:1,cupSize:66,s:.96,u:206,v:195,back:'phStreet',fx:'phBus'}],
 phRain:['Nie oddam go nikomu',{photo:1,arms:['hug','hug'],face:'calm',cup:1,cupAt:[0,-13,-22],cupSize:76,s:1.72,u:212,v:220,back:'phRain',fx:'phRain'}],
 phFlares:['W ogniu trybun',{photo:1,face:'shout',lift:1,cup:1,cupSize:76,s:1.3,u:214,v:256,medal:1,back:'phFlares',fx:'phGold'}],
 phPassBy:['Kilka kroków od pucharu',{photo:1,turn:.72,sad:1,nod:1,walk:1.7,step:.72,medal:'silver',s:1.03,u:166,v:164,back:'phLost',fx:'phMist'}],
 phAlone:['Zostaje tylko patrzeć',{photo:1,arms:['phHead','phHead'],turn:0,s:1.42,u:176,v:214,back:'phLostFar',fx:'phDrizzle'}],
 phLocker:['Szampan w szatni',{photo:1,arms:['side','hug'],face:'shout',gear:['shades'],cup:1,cupAt:[14,-14,-24],cupSize:70,prop:'phBottle',s:1.5,u:206,v:232,back:'phLocker',fx:'phSpray'}],
 phPitch:['Kibice na murawie',{photo:1,face:'shout',lift:1,cup:1,cupSize:70,s:.98,u:212,v:205,back:'phPitch',fx:'phFans'}],
 phBalcony:['Całe miasto na rynku',{photo:1,face:'',lift:1,cup:1,cupSize:66,s:.94,u:214,v:196,medal:1,back:'phBalcony',fx:'phRailing'}],
 phFountain:['Kąpiel w fontannie',{photo:1,face:'shout',lift:1,cup:1,cupSize:70,s:1.08,u:212,v:223,back:'phFountain',fx:'phSplash'}],
 phTifo:['Oprawa kibiców',{photo:1,turn:0,lift:1,cup:1,cupSize:68,s:.92,u:304,v:216,back:'phTifo',fx:'phGold'}],
 phKid:['Najmłodszy z kibiców',{photo:1,arms:['phRound','hip'],face:'',s:1.32,u:180,v:216,medal:1,back:'phNight',fx:'phKid'}],
 phTractor:['Objazd na przyczepie',{photo:1,face:'shout',lift:1,cup:1,cupSize:58,s:.96,u:196,v:191,back:'phVillage',fx:'phTrailer'}],
 phGrill:['Kiełbasa i złoto',{photo:1,arms:['side','hug'],face:'wink',gear:['apron'],cup:1,cupAt:[14,-8,-24],cupSize:58,prop:'phSausage',s:1.5,u:222,v:228,back:'phGarden',fx:'phGrill'}],
 phBar:['Widok z poprzeczki',{photo:1,arms:['up','hug'],face:'shout',cup:1,cupAt:[10,-6,-24],cupSize:60,s:.98,u:222,v:152,back:'phGoal',fx:'phFans'}],
 phBath:['Kąpiel mistrzów',{photo:1,arms:['side','hug'],fingers:[['shaka',.3],null],face:'smirk',gear:['shades'],cup:1,cupAt:[16,-20,-24],cupSize:64,s:1.6,u:214,v:208,back:'phTiles',fx:'phTub'}],
 phPlane:['Lądowanie z pucharem',{photo:1,face:'',lift:1,cup:1,cupSize:68,s:.96,u:214,v:203,medal:1,back:'phPlane',fx:'phStairs'}],
 phKneel:['Na kolanach z radości',{photo:1,arms:['high','high'],fingers:[5,5],kneel:1,face:'calm',s:1.34,u:182,v:196,medal:1,back:'phNight',fx:'phGround'}],
 phTunnel:['W stronę szatni',{photo:1,sad:1,nod:.8,walk:1.4,step:.72,turn:.94,medal:'silver',s:1.4,u:166,v:206,back:'phTunnel',fx:'phMist'}],
 phMedal:['Srebro w dłoniach',{photo:1,arms:['hug','hug'],sad:1,nod:.6,s:1.95,u:184,v:252,back:'phLostNear',fx:'phDrizzle',prop:'phSilver'}],
 phSigArc:['Prosto w okienko',{photo:1,arms:['wide','wide'],face:'firm',walk:2.1,step:.75,s:1.12,u:158,v:194,rot:-.16,back:'phSigArc',fx:'phSigArc'}],
 phSigBike:['Nogami do góry',{photo:1,arms:['wide','wide'],face:'shout',walk:2.4,step:.75,s:1.1,u:206,v:168,rot:-2.25,back:'phSigStage',fx:'phSigBike'}],
 phSigPass:['Bez patrzenia',{photo:1,arms:['side','hip'],face:'wink',s:1.3,u:176,v:214,back:'phSigStage',fx:'phSigPass'}],
 phSigTackle:['Czysto w piłkę',{photo:1,arms:['high','high'],kneel:1,face:'firm',s:1.2,u:188,v:206,rot:-.34,back:'phSigStage',fx:'phSigTackle'}],
 phSigSave:['Palcami po piłce',{photo:1,arms:['up','up'],dive:1,face:'shout',s:1.12,v:190,u:176,rot:1.08,back:'phSigStage',fx:'phSigSave'}],
 phCurse:['Czary przegrały',{photo:1,face:'shout',lift:1,cup:1,cupSize:74,s:1.1,u:212,v:226,medal:1,back:'phCurse',fx:'phCurse'}],
 phMural:['Jedno serce',{photo:1,arms:['up','badge'],face:'',s:1.3,u:254,v:222,back:'phMural',fx:'phGold'}],
 phTowel:['Ręcznik i cisza',{photo:1,arms:['phKnees','phKnees'],sad:1,kneel:1,gear:['phTowel'],s:1.46,u:172,v:206,back:'phBench',fx:'phMist'}]
};
const POSE_DECK={ATT:['siu','sky','cross','slide','ear','cold','hush','plane','bow','heart','shirt','temple','selfie','name','zen','salute','cradle'],MID:['cross','slide','temple','sky','heart','cold','siu','salute','ear','bow','selfie','name','zen','shirt','cradle','plane'],
 DEF:['flex','cross','roar','salute','slide','hush','badge','temple','siu','name','zen','heart','sky','selfie'],GK:['catch','dive','roar','stop','cross','flex','hush','zen','sky','name']};
// The great new deck: everybody can get these. Trophies have their own.
const CUP_POSES=Object.keys(POSES).filter(id=>POSES[id][1].cup||POSES[id][1].cap),SIGMA_DECK=Object.keys(POSES).slice(Object.keys(POSES).indexOf('sigma')).filter(id=>id!=='tree'&&!POSES[id][1].photo&&!CUP_POSES.includes(id));
// Every kind has its former poses and the new ones, and both keep turning up.
const OLD_LISTS={world:['bed','lift','cupHat'],cl:['cupHat','lift','cupHug'],euro:['lift','cupHat','cupHug'],champion:['cupHat','lift','cupHug'],debut:['scarf'],home:['badge'],record:['shirt'],story:['sky','badge','slide'],king:['crown']};
const FORMER={...OLD_LISTS,super:['lift'],el:['lift','cupHat','cupHug'],ecl:['cupHug','cupHat','lift'],cup:['cupHat','lift','cupHug'],low:['cupHug','cupHat','lift'],saviour:['badge','heart','sky'],wall:['flex','cross','hush'],iron:['flex','roar','cross'],transfer:['scarf','shirt','badge'],rough:['zen','hush','cold']};
const POSE_LISTS={world:['cupThrone','cupKiss','cupFire'],cl:['cupFire','cupThrone','cupShades'],euro:['cupKiss','cupShades','cupFire'],champion:['cupShades','cupKiss','cupThrone'],debut:['tunnel','hello'],home:['tears','kiss'],record:['rich','boss','car'],story:['tears','film'],king:['throne','lion','goat','emperor'],week:['throne','emperor','goat'],
 super:['throne','emperor','hands'],xi:['suit','film','marble'],el:['cupFire','cupShades'],ecl:['cupKiss','cupShades'],cup:['cupKiss','cupShades'],best:['suit','toast','boss','one'],saviour:['hero','angel','eagle'],immortal:['marble','lasers','aura','storm'],perfect:['magic','cosmos','hands','aura'],goals:['fire','rage','lion','knock'],assists:['magic','dj','cook','guitar'],wall:['viking','eagle'],wonder:['school','seven','popcorn','spin'],veteran:['mug','pirate','cat','cowboy'],iron:['viking','rage'],transfer:['car','hello'],low:['cupShades','cupKiss'],rough:['hood','lone','stare','walk']};
// Everybody has an own order, and no pose comes back before its whole deck has been used.
function cardPose(kind,pos,name,at,nth=0,old=false){
 if(Object.hasOwn(PHOTO_POSES,kind))return photoPose(kind,name,nth);
 if(Object.hasOwn(LIMITED_POSE,kind))return Object.hasOwn(POSES,LIMITED_POSE[kind])?LIMITED_POSE[kind]:'open';
 if(Object.hasOwn(MARK_POSE,kind)&&POSES[MARK_POSE[kind]])return MARK_POSE[kind];
 if(kind==='super'&&POSES.eaSuper)return 'eaSuper';
 if(kind==='legend')return nth?'count':'crown';
 if(kind==='triple'&&!old&&POSES.eaTriple)return 'eaTriple';
 if(kind==='tree'||kind==='triple'||kind==='elite')return kind;
 if(kind==='gold'||nth>1)return nth?'count':'lift';
 at=Math.abs(at);const deck=POSE_DECK[pos]||POSE_DECK.ATT,pick=(list,n)=>{const r=seeded('pozy|'+name+'|'+list.length);return list.map(id=>[r(),id]).sort((a,b)=>a[0]-b[0])[n%list.length][1];};
 // Cards from before the great deck stay as they were.
 if(old)return pick(OLD_LISTS[kind]||deck,at);
 // Season by season: once a former pose, once a new one.
 const first=seeded('kolej|'+name)()<.5?0:1;
 return pick((at+first)%2?POSE_LISTS[kind]||SIGMA_DECK:FORMER[kind]||deck,at>>1);
}
const CARD_CUP={gold:'gold',world:'world',triple:'cup',cl:'cup',euro:'cup',champion:'cup',legend:'gold',super:'super',elite:'super',el:'cup',ecl:'cup',cup:'cup',low:'cup',flow:'pSmall',fworld:'pWorld',lworld:'pWorld',feuro:'pEuro',leuro:'pEuro',fcl:'pEars',lcl:'pEars',ftitle:'pLeague',fcup:'pCup',feuropa:'pVase',curse:'pCup'};
// What the line under the name of the card says about the picture.
const poseLine=c=>c.pose==='count'?c.kind==='legend'?c.nth+(c.nth===1?' Złota Piłka':counted(c.nth,'Złote Piłki').replace(/^/,' ')):c.nth>1?c.nth+'. raz':'Pierwszy raz':POSES[c.pose]?.[0]||'';
// The former poses are painted exactly as before: no studio light, no glow.
// The scenes of the event join at the end, so nobody's old cards change.
if(typeof EA_POSES!=='undefined'){Object.assign(POSES,EA_POSES);Object.assign(SCENES,EA_SCENES);Object.assign(EFFECTS,EA_EFFECTS);Object.assign(POSE_ARMS,EA_ARMS);Object.assign(GEAR,EA_GEAR);Object.assign(PROPS,EA_PROPS);POSES.elite=EA_POSES.eaDecade;}
if(typeof CROWN_ART!=='undefined'){POSES.eaTriple=CROWN_ART.pose;SCENES.eaTriple=CROWN_ART.scene;EFFECTS.eaTriple=CROWN_ART.effect;}
if(typeof DEF_ART!=='undefined'){DEF_ART.register();for(const k in DEF_ART.themes)CARD_KINDS[k]=[...DEF_ART.themes[k].slice(0,5),CARD_KINDS[k][5]];}
const NEW_POSES=new Set(Object.keys(POSES).slice(Object.keys(POSES).indexOf('sigma')).filter(id=>id!=='tree'));
// Studio light on the player: bright from the left, dark on the right and at the bottom.
function lightUp(x,c,tone){
 const wash=(comp,color,a=1)=>{x.globalCompositeOperation=comp;x.globalAlpha=a;x.fillStyle=color;x.fillRect(0,0,360,330);};
 x.save();x.setTransform(x.getTransform().a,0,0,x.getTransform().a,0,0);x.beginPath();
 const side=x.createLinearGradient(120,0,320,60);side.addColorStop(0,'#ffffff30');side.addColorStop(.35,'#ffffff00');side.addColorStop(.6,'#00001800');side.addColorStop(1,'#00001866');
 // On top of the painted body only: the empty part of the sheet stays empty.
 const mono=(color,a)=>{const [t,q]=layer(360,330,x.getTransform().a);q.drawImage(x.canvas,0,0,360,330);wash('saturation','#808080',1);if(tone==='stone'||tone==='gold')wash('screen',tone==='gold'?'#6a5a3a':'#77756f');if(tone==='gold')wash('color','#ffb81c');x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(t,0,0,360,330);if(color)wash('source-atop',color,a);};
 if(tone==='mono')mono('#0a1430',.12);
 if(tone==='stone')mono('#f3ead8',.25);
 if(tone==='gold')mono('#ffcf4a',.18);
 if(tone==='dark'){const g=x.createLinearGradient(130,0,300,0);g.addColorStop(0,'#04061200');g.addColorStop(.45,'#04061222');g.addColorStop(.62,'#040612b0');g.addColorStop(1,'#040612dd');wash('source-atop',g);}
 else wash('source-atop',side);
 const low=x.createLinearGradient(0,220,0,320);low.addColorStop(0,'#00000000');low.addColorStop(1,'#00000066');wash('source-atop',low);x.restore();
}
function paintPose(x,c){
 const o=POSES[c.pose]?.[1]||{cheer:1,s:1.5},s=o.s,dress={dark:['#262b36','#3a4150'],suit:['#161922','#161922'],white:['#fbf9f2','#e4dfd0'],held:['#f4f6f8','#dfe5ea']}[o.kit||(o.held?'held':o.tee?'white':'')],who=dress?{...c.who,kit:{colors:dress,pattern:'plain',shorts:o.kit?dress[0]:c.who.kit.shorts},look:o.kit?{...c.who.look,sleeves:o.kit!=='white'}:c.who.look}:c.who,hat=c.hat,plain=!NEW_POSES.has(c.pose),[a,b]=c.who.kit.colors,TAU=Math.PI*2;
 const cup=CARD_CUP[c.kind]&&(o.cup||o.cap||o.count)?heldCup(photoCupKey(c)):null,top=-94,both=o.count&&c.nth>5;
 const arms=o.count?(both?['stop','stop']:['stop','ball']).map(id=>POSE_ARMS[id]):o.arms?.map(id=>POSE_ARMS[id]||ARMS[id]);
 const fingers=o.count?(both?[5,Math.min(5,c.nth-5)]:[Math.max(1,c.nth),null]):o.fingers;
 const r=seeded('scena|'+c.pose+c.name),bigHat=(o.gear||[]).some(g=>/^(tophat|cowboy|chef|pirate|viking|hood|halo|laurel)$/.test(g));
 // Hats and crowns sit on whatever is on top of the head
 const onHead=(kind,lift=0)=>{x.save();x.translate(0,top+lift);if(kind==='hat'){x.translate(0,20);partyHat(x,hat);}else if(kind==='crown')drawCrown(x);x.restore();};
 const over=q=>{
  if(o.medal==='silver'){q.save();q.translate(-13*Math.sin((o.turn??1)*Math.PI),0);q.scale(.8,1);q.lineCap='butt';for(const [w,color] of [[8,'#070b16'],[5,'#2f5fae']]){q.lineWidth=w;q.strokeStyle=color;q.stroke(new Path2D('M-15-50 0-14 15-50'));}const p=new Path2D();p.arc(0,-9,8.5,0,7);inkOf(q,p,'#dfe7f0',2);q.restore();}
  else if(o.medal){q.lineCap='butt';for(const [w,color] of [[8,'#070b16'],[5,'#d7263d']]){q.lineWidth=w;q.strokeStyle=color;q.stroke(new Path2D('M-15-50 0-18 15-50'));}drawBall(q,0,-13,8.5,true);}
  if(o.held){q.save();q.translate(0,10);q.scale(1.02,1.02);const shirt=new Path2D('M-15-54Q0-46 15-54L36-43 50-22 38-12 31-22 31 44H-31V-22L-38-12-50-22-36-43Z');paintShirt(q,shirt,a,b,c.who.kit.pattern,1,1);
   const ink=isLight(a)?'#10182b':'#fff';q.textAlign='center';q.textBaseline='middle';for(const [text,size,v,max] of [[c.who.surname,11,-30,54],[String(c.who.number),46,4,56]]){q.font=`900 ${size}px system-ui,sans-serif`;q.lineWidth=size>20?5:3;q.strokeStyle=isLight(a)?'#ffffffcc':'#0b1020cc';q.strokeText(text,0,v,max);q.fillStyle=ink;q.fillText(text,0,v,max);}q.restore();}
  if(o.tee||o.extraGear){if(o.extraGear)GEAR.suit(q);else{inkOf(q,new Path2D(TORSO),'#fbfcff');q.textAlign='center';q.textBaseline='middle';q.fillStyle='#10182b';o.tee.forEach((t,i)=>fitText(q,t,0,-14+i*21,20,52,'900 $px system-ui,sans-serif'));}}
  for(const id of o.gear||[])if(!(hat&&bigHat&&/^(tophat|cowboy|chef|pirate|viking|laurel)$/.test(id)))GEAR[id](q);
  if(o.baby)drawBall(q,0,-6,19,false);
  if(o.ball)drawBall(q,0,-12,23,false);
  if(both)q.drawImage(cup,-29,top-52,58,62);
  if(o.cap&&cup){q.save();q.translate(0,top+11);q.rotate(.1);q.scale(1,-1);q.drawImage(cup,-37,-7,74,79);q.restore();}
  if((o.crown||c.kind==='legend'&&!both)&&!hat)onHead('crown',3);
  if(hat&&(both||o.cap))onHead('hat',both?-54:-70);
  if(o.scarf){const w=62,g=q.createLinearGradient(0,-130,0,-104);g.addColorStop(0,a);g.addColorStop(1,a);q.save();q.translate(0,-117);q.lineWidth=5;q.strokeStyle='#070b16';for(const d of [-1,1]){q.fillStyle=b;q.beginPath();q.roundRect(d>0?w-6:-w-10,-8,16,40,3);q.stroke();q.fill();q.fillStyle=a;q.fillRect(d>0?w-6:-w-10,8,16,7);}
   q.beginPath();q.moveTo(-w-4,-12);q.quadraticCurveTo(0,2,w+4,-12);q.lineTo(w+4,12);q.quadraticCurveTo(0,26,-w-4,12);q.closePath();q.stroke();q.fillStyle=g;q.fill();q.fillStyle=isLight(a)?'#10182b':'#fff';q.textAlign='center';q.textBaseline='middle';fitText(q,c.club.toUpperCase(),0,7,15,2*w-34,'900 $px system-ui,sans-serif');q.restore();}
  if(o.phone){q.save();q.translate(82,-104);q.rotate(.12);q.fillStyle='#070b16';q.beginPath();q.roundRect(-11,-18,22,36,4);q.fill();q.fillStyle='#8fe3ff';q.fillRect(-8,-14,16,27);q.fillStyle='#fff';q.fillRect(-5,-11,4,9);q.restore();}
  if(o.bow){q.strokeStyle='#ffe08a';q.fillStyle='#ffe08a';q.lineWidth=3.5;q.beginPath();q.moveTo(-26,-54);q.lineTo(112,-54);q.stroke();q.beginPath();q.moveTo(126,-54);q.lineTo(108,-62);q.lineTo(108,-46);q.fill();q.lineWidth=4.5;q.strokeStyle='#8a5a2b';q.beginPath();q.arc(58,-54,54,-1.05,1.05);q.stroke();q.lineWidth=1.5;q.strokeStyle='#fff';q.beginPath();q.moveTo(85,-101);q.lineTo(26,-54);q.lineTo(85,-7);q.stroke();}
 };
 // A rare edition shows its own background instead of the scene.
 const scene=o.back&&(!EDITIONS[c.ed]||/^(throne|lion)$/.test(o.back))?o.back:'';if(scene)SCENES[scene](x,r,c);
 // Big letters behind the player
 if(o.say||o.tag){x.save();x.translate(226,58);x.rotate(-.07);x.globalAlpha=.75;x.textAlign='center';x.textBaseline='middle';x.fillStyle=cardTheme(c)[2];if(o.tag){x.globalAlpha=1;x.fillStyle='#e2262f';}fitText(x,o.say||o.tag,0,0,70,212,'900 $px "Arial Black",system-ui,sans-serif');x.restore();}
 if(o.bed){x.save();x.translate(212,96);x.rotate(-.1);x.fillStyle='#fdfefe';x.strokeStyle='#0a0d14';x.lineWidth=5;x.beginPath();x.roundRect(-102,-58,196,124,34);x.stroke();x.fill();x.strokeStyle='#cfdbe6';x.lineWidth=3;x.stroke(new Path2D('M-82-34Q-60-18-70 14M84-36Q62-12 74 20'));x.restore();}
 if(o.dive){x.save();x.strokeStyle='#ffffff';x.globalAlpha=.35;x.lineWidth=2;for(let i=0;i<14;i++){x.beginPath();x.moveTo(100+i*22,0);x.lineTo(110+i*20,320);x.moveTo(96,i*24);x.lineTo(360,i*24+6);x.stroke();}x.restore();}
 if(o.grass){x.fillStyle='#2f9a5c';x.fillRect(0,262,360,70);x.fillStyle='#ffffff30';x.fillRect(0,262,360,5);}
 // The player is painted on a sheet of its own, so light and shade fall only on the body.
 const card=x,k=x.getTransform?.().a||1,[sheet,q0]=plain?[null,x]:layer(360,330,k);x=q0;
 if(o.ghosts)for(const [u,a] of [[-86,.35],[86,.35],[-46,.6],[46,.6]]){x.save();x.globalAlpha=a;x.translate((o.u??212)+u,(o.v??196)+Math.abs(u)*.12);x.scale(s*.92,s*.92);drawFigure(x,who,{turn:1,arms,face:'firm'});x.restore();}
 x.save();x.translate(o.u??212,(o.v??196)+(both?28:0));x.rotate(o.rot||0);x.scale(s,s);if(both)x.scale(.87,.87);
 if(o.wings)for(const d of [-1,1]){x.save();x.scale(d,1);for(let i=0;i<6;i++){const w=new Path2D();w.ellipse(52+i*5,-52+i*15,46-i*4,11,-.75+i*.24,0,TAU);inkOf(x,w,o.wings,2);}x.restore();}
 if(o.capeBack)inkOf(x,new Path2D('M-20-50H20L62 96Q30 82 0 98-30 82-62 96Z'),o.capeBack===true?'#d9192f':o.capeBack);
 if(o.aura)for(const [z,col] of [[1.16,'#ffb02e66'],[1.02,'#ffe15a88'],[.9,'#fffbe0bb']]){x.fillStyle=col;x.beginPath();for(let i=0;i<=36;i++){const w=i/36*TAU,j=(i%2?.86:1.08)*z;x.lineTo(Math.cos(w)*64*j,-18+Math.sin(w)*104*j);}x.fill();}
 if(o.heart){x.save();x.translate(0,-134);x.scale(1.25,1.25);x.fillStyle='#ff3b5c';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.moveTo(0,14);x.bezierCurveTo(-30,-6,-14,-26,0,-10);x.bezierCurveTo(14,-26,30,-6,0,14);x.fill();x.stroke();x.restore();}
 // A figure drawn from scratch works on the plain card, without the usual move and scale.
 if(o.custom){x.restore();x.save();o.custom(x,r,c);}
 else drawFigure(x,who,{turn:o.turn??1,walk:o.walk===1?.6:o.walk||0,step:o.step||.2,arms,fingers,face:o.face||'',cheer:o.cheer||0,lift:o.lift||0,kneel:o.kneel||0,sad:o.sad||0,nod:o.nod||0,over,hat:!both&&!o.cap&&!(o.gear||[]).includes('hood')?hat:0,cap:o.cap||both||bigHat,
  cup:o.cup||o.count&&!both?cup:null,cupAt:o.count?[13,0,-19]:o.cupAt,cupSize:o.count?58:o.cupSize||0});
 if(o.dive)drawBall(x,-14,-130,17,false);
 if(c.kind==='tree')paintTree(x,c);
 if(o.prop){const left=/L$/.test(o.prop);x.save();if(left)x.scale(-1,1);PROPS[left?o.prop.slice(0,-1):o.prop](x);x.restore();}
 if(o.plate){const p=new Path2D();p.roundRect(-34,-10,68,34,3);inkOf(x,p,'#14161f');x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';fitText(x,c.who.surname.toUpperCase(),0,0,12,60,'900 $px system-ui,sans-serif');x.font='700 9px system-ui,sans-serif';x.fillText('ZA PIĘKNE GOLE',0,14,60);}
 x.restore();
 if(!plain){
 lightUp(x,c,o.tone);x=card;
 x.save();x.shadowColor=o.tone==='mono'?'#ffffffaa':cardTheme(c)[2];x.shadowBlur=20*k;
 if(o.tone==='glitch')for(const [u,comp] of [[-9,'#ff2fa0'],[9,'#2fe0ff']]){const [t,q]=layer(360,330,k);q.drawImage(sheet,0,0,360,330);q.globalCompositeOperation='source-atop';q.fillStyle=comp;q.fillRect(0,0,360,330);x.globalAlpha=.75;x.drawImage(t,u,0,360,330);x.globalAlpha=1;}
 x.drawImage(sheet,0,0,360,330);x.restore();
 }
 if(o.fx)EFFECTS[o.fx](x,r,c);
 if(o.bed){const g=x.createLinearGradient(0,226,0,320);g.addColorStop(0,isLight(a)&&!isLight(b)?b:a);g.addColorStop(1,isLight(a)&&!isLight(b)?b:a);x.save();x.translate(200,262);x.rotate(-.1);x.fillStyle=g;x.strokeStyle='#0a0d14';x.lineWidth=5;x.beginPath();x.roundRect(-150,-22,310,150,18);x.stroke();x.fill();x.fillStyle='#fff';x.fillRect(-150,-14,310,20);x.fillStyle=isLight(a)&&!isLight(b)?a:b;x.globalAlpha=.5;for(let i=0;i<8;i++)x.fillRect(-140+i*40,14,14,120);x.restore();
  x.fillStyle='#ffd766';x.strokeStyle='#0a0d14';x.lineWidth=5;x.lineJoin='round';x.textAlign='center';[[272,84,22],[295,60,30],[324,38,38]].forEach(([u,v,z])=>{x.font=`900 ${z}px system-ui,sans-serif`;x.strokeText('Z',u,v);x.fillText('Z',u,v);});}
 if(o.grass){x.fillStyle='#59c47f';const r=seeded('trawa'+c.name);for(let i=0;i<26;i++){x.beginPath();x.arc(100+r()*240,286-r()*34*(i%2),1.5+r()*3,0,TAU);x.fill();}}
 if(o.ice){x.strokeStyle='#dff6ff';x.lineWidth=2.4;x.lineCap='round';for(const [u,v,z] of [[128,170,13],[318,92,17],[326,214,11],[112,236,9]])for(let i=0;i<3;i++){const w=i*Math.PI/3+.3;x.beginPath();x.moveTo(u-Math.cos(w)*z,v-Math.sin(w)*z);x.lineTo(u+Math.cos(w)*z,v+Math.sin(w)*z);x.stroke();}}
}
// The player inside a Christmas tree: only the face and the hands stick out.
function paintTree(x,c){
 const r=seeded('bombki|'+c.name),TAU=Math.PI*2;x.lineJoin='round';
 const tier=(top,low,w,n)=>{const p=new Path2D();p.moveTo(0,top);p.quadraticCurveTo(w*.35,(top+low)/2+10,w,low);for(let i=0;i<n;i++){const u=w-(i+1)*2*w/n;p.quadraticCurveTo(u+w/n,low+15,u,low);}p.quadraticCurveTo(-w*.35,(top+low)/2+10,0,top);p.closePath();return p;};
 const face=new Path2D();face.ellipse(0,-73,17,20,0,0,TAU);const all=new Path2D('M-400-400H400V400H-400Z');all.addPath(face);x.save();x.clip(all,'evenodd');
 [[-30,64,88,8],[-88,22,72,7],[-146,-38,54,6]].forEach(([top,low,w,n],i)=>{const p=tier(top,low,w,n),g=x.createLinearGradient(0,top,0,low+10);g.addColorStop(0,['#1c8a50','#23995a','#2cab66'][i]);g.addColorStop(1,['#0b4a2c','#0e5a35','#126b40'][i]);x.strokeStyle='#04140d';x.lineWidth=5;x.stroke(p);x.fillStyle=g;x.fill(p);
  x.save();x.clip(p);x.strokeStyle='#ffffffcc';x.lineWidth=5;x.beginPath();x.moveTo(-w,low+3);x.quadraticCurveTo(0,low+12,w,low+3);x.globalAlpha=.55;x.stroke();x.restore();});
 x.lineWidth=2.4;x.strokeStyle='#ffe28a';for(const [v,w] of [[-44,40],[14,62],[52,78]]){x.beginPath();x.moveTo(-w,v-8);x.quadraticCurveTo(0,v+16,w,v-14);x.stroke();}
 const lights=['#ff4b5c','#ffd23f','#4fd0ff','#ff7ad1','#b6ff5c'];for(let i=0;i<34;i++){const v=-126+i*5.4,room=v<-38?(v+146)*.42:v<22?(v+88)*.55:(v+30)*.8,u=(r()*2-1)*room;if(Math.hypot(u,(v+73)*.85)<25)continue;const color=lights[i%5];x.fillStyle=color;x.shadowColor=color;x.shadowBlur=9;x.beginPath();x.arc(u,v,i%4?2.6:5.6,0,TAU);x.fill();}
 x.shadowBlur=0;x.restore();x.strokeStyle='#04140d';x.lineWidth=2.5;x.stroke(face);
 drawBall(x,-30,8,10,true);drawBall(x,30,-4,10,false);drawBall(x,6,34,11,true);
 x.save();x.translate(0,-150);x.shadowColor='#ffe98a';x.shadowBlur=26;x.fillStyle='#ffe15a';x.strokeStyle='#8a5a06';x.lineWidth=2.5;x.beginPath();for(let i=0;i<10;i++){const w=i/10*TAU-TAU/4,q=i%2?9:21;x.lineTo(Math.cos(w)*q,Math.sin(w)*q);}x.closePath();x.fill();x.shadowBlur=0;x.stroke();x.restore();
}
const cardList=()=>[...(G.phase==='retired'?[legendCard()]:[]),...(G.tree?[treeCard()]:[]),...(typeof nyeCards==='function'?nyeCards():[]),...superYears().reverse().map(eliteCard),...crownYears().reverse().map(crownCard),...(G.hist||[]).map((h,i)=>i).filter(i=>G.hist[i].m>0).reverse().flatMap(i=>[...photoCards(i),seasonCard(i)])].filter(Boolean);
// ----- Zdjęcia z finałów: osobne karty za puchary i za przegrane finały -----
// Every trophy gets its picture, and pictures do not repeat before the whole set has been used.
const FINAL_CUPS={
 world:{won:/^Mistrzostwa Świata/,kind:'fworld',lost:'lworld',foot:y=>'Mundial '+(y+1),text:'Ta noc trafi do podręczników. Cała Polska nie poszła spać.',sad:'Jeden mecz od złota. Puchar stoi obok, ale podniesie go ktoś inny.'},
 euro:{won:/^(Euro\b|Mistrzostwa Europy)/,kind:'feuro',lost:'leuro',foot:y=>'Euro '+(y+1),text:'Flaga na plecach, puchar nad głową i cały kontynent u stóp.',sad:'Srebro waży tyle samo co złoto. Tego wieczoru waży więcej.'},
 cl:{won:/^Liga Mistrzów$/,kind:'fcl',lost:'lcl',foot:y=>'Finał '+(y+1),text:'Najważniejszy klubowy puchar świata i drużyna, która go podniosła.',sad:'Puchar z uszami jest na wyciągnięcie ręki. Tylko nie wolno go dotknąć.'},
 champion:{won:t=>t.startsWith('Mistrzostwo — ')&&LG.some(l=>l.t>=7&&t.endsWith('— '+l.n)),kind:'ftitle',foot:(y,c)=>photoPlace(c)+' '+(y+1)},
 el:{won:/^Liga Europy$/,kind:'feuropa',foot:y=>'Finał '+(y+1)},
 ecl:{won:/^Liga Konferencji$/,kind:'feuropa',foot:y=>'Finał '+(y+1)},
 cup:{won:(t,c)=>c.i==='🏅',kind:'fcup',foot:(y,c)=>photoPlace(c)+' '+(y+1)},
 low:{won:t=>t.startsWith('Mistrzostwo — ')&&!LG.some(l=>l.t>=7&&t.endsWith('— '+l.n)),kind:'flow',foot:(y,c)=>photoPlace(c)+' '+(y+1)}
};
const LOST_SHOTS=['phPassBy','phAlone','phTunnel','phMedal','phTowel'];
const PHOTO_POSES={fworld:['phCarry','phKiss','phPlane','phKneel','phKid','phTifo'],feuro:['phFlag','phCarry','phKneel','phPlane','phKiss','phKid'],fcl:['phTeam','phKiss','phTifo','phCarry','phKneel','phKid'],ftitle:['phBus','phLocker','phPitch','phBalcony','phFountain','phTifo','phKid'],flow:['phTractor','phGrill'],fcup:['phRain','phBar','phBath','phLocker','phKneel'],feuropa:['phFlares','phPlane','phTifo','phKiss','phLocker'],lworld:LOST_SHOTS,leuro:LOST_SHOTS,lcl:LOST_SHOTS,sig:['phSigArc','phSigBike','phSigPass','phSigTackle','phSigSave'],curse:['phCurse'],loyal:['phMural']};
const SIG_POSE={curl:'phSigArc',chip:'phSigArc',rocket:'phSigArc',bike:'phSigBike',pass:'phSigPass',long:'phSigPass',slide:'phSigTackle',air:'phSigTackle',line:'phSigSave',fly:'phSigSave',sweep:'phSigSave',
 half:'phSigArc',scorp:'phSigBike',rabona:'phSigArc',solo:'phSigArc',trivela:'phSigArc',roulette:'phSigArc',lob:'phSigPass',backheel:'phSigPass',cross:'phSigPass',block:'phSigTackle',last:'phSigTackle',step:'phSigTackle',shoulder:'phSigTackle',foot:'phSigSave',scorpSave:'phSigSave',double:'phSigSave',claw:'phSigSave',wall:'phSigSave'};
// Every career has its own order, so two players rarely start with the same picture. After a lost final the walk past the cup is always first.
function photoPose(kind,name,nth){
 const all=PHOTO_POSES[kind],keep=all===LOST_SHOTS?1:0,r=seeded('zdjecia|'+kind+'|'+name),order=[...all.slice(0,keep),...all.slice(keep).map(id=>[r(),id]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])];
 return order[(Math.max(1,nth)-1)%order.length];
}
const PHOTO_TEXT={phSigArc:'Każdy na stadionie wiedział, co zaraz się stanie. I tak nikt tego nie zatrzymał.',phSigBike:'Fotografowie wstali z miejsc, zanim piłka wpadła do bramki.',phSigPass:'Obrońcy do dziś pytają, skąd wzięła się tam piłka.',phSigTackle:'Czysto, twardo i zawsze w piłkę.',phSigSave:'Napastnik już się cieszył. Za wcześnie.',phCurse:'Kruki odleciały, łańcuchy puściły, a puchar wreszcie jest na swoim miejscu.',phMural:'Dziesięć lat w tych samych barwach. Miasto namalowało to na ścianie.',phBus:'Autobus jechał przez miasto cztery godziny. Nikomu się nie spieszyło.',phLocker:'Szampan jest wszędzie, najmniej w kieliszkach.',phPitch:'Sędzia ledwo zdążył gwizdnąć, a kibice byli już na murawie.',phBalcony:'Pod ratuszem zebrało się całe miasto.',phFountain:'Woda była lodowata. Nikt tego nie zauważył.',phTifo:'Kibice szykowali tę oprawę przez trzy tygodnie.',phKid:'Najmłodszy kibic na stadionie dostał puchar do rąk.',phTractor:'Autokaru nie było, ale sąsiad miał traktor.',phGrill:'Prezes klubu osobiście pilnował rusztu.',phRain:'Deszcz nikomu nie przeszkadzał.',phBar:'Stąd puchar widać najlepiej.',phBath:'Lód miał być na mięśnie. Trafił do pucharu.',phFlares:'Trybuny świeciły do rana.',phPlane:'Straż pożarna przywitała samolot fontanną wody.',phKiss:'Tej chwili nikt już nie zabierze.',phKneel:'Najpierw łzy, dopiero potem śpiewy.'};
const PLACE_NAMES={PL:'Polska',EN:'Anglia',ES:'Hiszpania',DE:'Niemcy',IT:'Włochy',FR:'Francja',NL:'Holandia',PT:'Portugalia',SA:'Arabia'},PLACE_OF={Polska:'POLSKI',Anglia:'ANGLII',Hiszpania:'HISZPANII',Niemcy:'NIEMIEC',Włochy:'WŁOCH',Francja:'FRANCJI',Holandia:'HOLANDII',Portugalia:'PORTUGALII',Arabia:'ARABII'};
const photoPlace=c=>{const l=LG.find(l=>c.t.endsWith('— '+l.n)),n=Object.keys(CUPN).find(k=>CUPN[k]===c.t);return l?l.c==='PL'&&l.id!=='ekl'?l.n:PLACE_NAMES[l.c]:/Okręgu/.test(c.t)?'Okręg':PLACE_NAMES[LGBY[n]?.c||'PL'];};
// The country stands on the card itself, so a card from a friend is drawn the same way.
const photoCountry=c=>Object.keys(PLACE_NAMES).find(k=>String(c.foot).startsWith(PLACE_NAMES[k]))||'PL';
const titleWords=c=>{const place=String(c.foot).replace(/ \d{4}$/,'');return c.kind==='ftitle'||c.kind==='flow'?'MISTRZ'+(PLACE_OF[place]?' '+PLACE_OF[place]:'!'):'PUCHAR JEST NASZ!';};
const photoCupKey=c=>c.kind==='ftitle'?'pL'+photoCountry(c):CARD_CUP[c.kind];
const isLost=c=>/^l(world|euro|cl)$/.test(c.kind),isPhoto=c=>Object.hasOwn(PHOTO_POSES,c.kind);
function photoCards(i){
 const h=G.hist[i],all=[];if(!h?.m)return all;
 for(const [id,f] of Object.entries(FINAL_CUPS)){
  const hit=(c,g=f)=>typeof g.won==='function'?g.won(c.t,c):g.won.test(c.t),won=(G.cab||[]).find(c=>c.y===h.y&&hit(c)),lost=!won&&!!f.lost&&!!h.fin?.includes(id);
  if(!won&&!lost)continue;
  const kind=won?f.kind:f.lost,same=Object.values(FINAL_CUPS).filter(g=>g.kind===f.kind),nth=won?new Set((G.cab||[]).filter(c=>c.y<=h.y&&same.some(g=>hit(c,g))).map(c=>c.y)).size:G.hist.slice(0,i+1).filter(o=>o.fin?.includes(id)).length,national=id==='world'||id==='euro',club=national?'Polska':h.club,base=seasonCard(i),pose=cardPose(kind,G.p.pos,G.p.name,i,nth);
  all.push({...base,id:'f'+id+h.y,of:id,kind,nth,ed:'',hat:false,pose,club,who:lookIn(h.y,club),foot:f.foot(h.y,won),
   back:{...base.back,title:club,line:won?winName(won.t):'Przegrany finał · '+(id==='cl'?'Liga Mistrzów':id==='world'?'Mistrzostwa Świata':'Mistrzostwa Europy'),text:won?f.text||PHOTO_TEXT[pose]:f.sad}});
 }
 // Not a trophy, but worth a picture: the end of a curse, a move with a name, ten years in one club.
 const extra=(kind,pose,foot,line,more={})=>{const base=seasonCard(i);all.push({...base,id:kind+h.y,of:kind,kind,nth:1,ed:'',hat:false,pose,foot,back:{...base.back,line,text:PHOTO_TEXT[pose]},...more});};
 const free=G.curse?.done?.find(c=>c.y===h.y);if(free)extra('curse','phCurse',String(h.y+1),free.cup+' · po '+free.n+' przegranych finałach');
 if(G.sig?.named===h.y&&sigMove(G))extra('sig',SIG_POSE[G.sig.k],'„'+sigName().slice(0,12)+'”',sigMove(G)[1]+' · '+G.sig.y+' – '+(h.y+1));
 if(h.ten)extra('loyal','phMural','10 lat',clubRoot(h.club)+' · dziesiąty sezon z rzędu');
 return all;
}
// The cups are drawn larger than elsewhere, because here they stand in the light.
const PHOTO_CUPS={pWorld:1,pEuro:1,pEars:1,pLeague:1,pCup:1,pVase:1,pSmall:1,pLPL:1,pLEN:1,pLES:1,pLDE:1,pLIT:1,pLFR:1,pLNL:1,pLPT:1,pLSA:1};
// A league cup: [shape, ribbon, second ribbon, gold]
const LEAGUE_CUPS={pLeague:['crown','#e2263d','#ffffff'],pLPL:['crown','#ffffff','#dc143c'],pLEN:['crown','#3d195b','#ffffff',1],pLES:['wide','#aa151b','#f1bf00'],pLDE:['plate','#111111','#dd0000'],pLIT:['tall','#009246','#ce2b37'],pLFR:['six','#0055a4','#ef4135'],pLNL:['plate','#ae1c28','#21468b'],pLPT:['tall','#046a38','#da291c',1],pLSA:['wide','#006c35','#ffffff',1]};
function photoCup(k){
 const c=document.createElement('canvas');c.width=564;c.height=600;const x=c.getContext('2d'),TAU=Math.PI*2;x.scale(2,2);x.lineJoin=x.lineCap='round';
 const league=LEAGUE_CUPS[k],tones=k==='pWorld'||k==='pCup'||k==='pSmall'||league?.[3]?['#fff8d0','#ffd257','#a4650a','#ffe79a','#7a4806']:['#ffffff','#dfe7f0','#8593a6','#f4f8fc','#66748a'];
 const metal=(l,r)=>{const g=x.createLinearGradient(l,0,r,0);[[0,tones[2]],[.2,tones[0]],[.42,tones[1]],[.68,tones[2]],[.84,tones[3]],[1,tones[4]]].forEach(([p,v])=>g.addColorStop(p,v));return g;};
 const put=(d,fill,w=5)=>{const p=typeof d==='string'?new Path2D(d):d;x.lineWidth=w;x.strokeStyle='#241a10';x.stroke(p);x.fillStyle=fill;x.fill(p);},line=(d,w,col)=>{x.lineWidth=w;x.strokeStyle=col;x.stroke(new Path2D(d));};
 const tube=(d,w)=>{line(d,w+6,'#241a10');line(d,w,tones[2]);line(d,w*.55,tones[0]);},spark=(u,v,r)=>{x.fillStyle='#ffffff';x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.2:r;x.lineTo(u+Math.cos(i/8*TAU)*q,v+Math.sin(i/8*TAU)*q);}x.fill();};
 const ribbons=(a,b)=>{for(const [d,col] of [[-1,a],[1,b]])put(`M${141+d*30} 150Q${141+d*70} 190 ${141+d*48} 246L${141+d*64} 252 ${141+d*76} 238Q${141+d*96} 188 ${141+d*42} 142Z`,col,4);};
 if(k==='pWorld'){
  // Two winding figures hold up the globe
  put('M96 262Q112 214 104 176 92 142 72 116 62 92 82 78L200 78Q220 92 210 116 190 142 178 176 170 214 186 262Z',metal(78,204));
  line('M98 104Q134 132 128 176 124 224 136 258M184 104Q148 132 154 176 158 224 146 258M84 92Q112 116 141 104 170 116 198 92M112 188Q141 204 170 188',4,'#7a4806aa');line('M106 112Q136 140 134 184',3,'#fff6c8cc');
  const g=x.createRadialGradient(118,38,6,141,62,60);g.addColorStop(0,'#fffbe0');g.addColorStop(.45,'#ffd257');g.addColorStop(1,'#97590a');const ball=new Path2D();ball.arc(141,62,54,0,TAU);put(ball,g);
  x.save();x.clip(ball);x.fillStyle='#b5740fbb';for(const d of ['M96 40Q120 18 140 34 146 52 124 60 116 80 100 70Z','M150 60Q172 44 192 58 190 86 170 104 152 92 150 60Z','M116 86Q134 80 138 98 130 112 118 106Z','M156 14Q176 14 186 32L166 38Z'])x.fill(new Path2D(d));x.restore();
  put('M90 256H192L200 294H82Z',metal(82,200));for(const v of [262,280]){x.fillStyle='#157a43';x.fillRect(86,v,110,9);x.fillStyle='#5fd08e';x.fillRect(100,v+1.5,22,3);}spark(112,34,17);spark(182,122,10);
 }
 if(k==='pEuro'){
  for(const d of [-1,1])tube(`M${141+d*42} 66Q${141+d*98} 58 ${141+d*90} 108 ${141+d*82} 150 ${141+d*44} 162`,9);
  put('M108 34H174L170 60Q168 72 184 84 206 108 192 156 178 206 158 226H124Q104 206 90 156 76 108 98 84 114 72 112 60Z',metal(84,198));put('M100 24H182L176 40H106Z',metal(100,182));
  line('M92 118Q141 134 190 118M96 162Q141 178 186 162',4,'#5b687caa');put('M118 224H164L176 252H106Z',metal(106,176));put('M92 250H190L198 292H84Z',metal(84,198));line('M94 266Q141 274 188 266',3,'#5b687c');spark(116,100,18);spark(176,196,10);
 }
 if(k==='pEars'){
  for(const d of [-1,1]){tube(`M${141+d*58} 62Q${141+d*132} 6 ${141+d*122} 84 ${141+d*110} 142 ${141+d*40} 170`,12);}
  put('M66 40H216Q222 118 190 160 172 184 158 196V222H124V196Q110 184 92 160 60 118 66 40Z',metal(64,218));put('M58 26H224L216 48H66Z',metal(58,224));line('M76 88Q141 104 206 88M88 138Q141 152 194 138',4,'#5b687caa');
  put('M118 218H164L182 256H100Z',metal(100,182));put('M88 252H194L200 292H82Z',metal(82,200));spark(98,70,20);spark(196,120,12);
 }
 if(league&&league[0]==='crown'){
  for(const d of [-1,1])tube(`M${141+d*54} 100Q${141+d*106} 86 ${141+d*96} 132 ${141+d*84} 166 ${141+d*40} 172`,10);
  put('M78 92H204Q206 150 176 178L160 196V226H122V196L106 178Q76 150 78 92Z',metal(76,206));put('M86 92Q92 62 141 58 190 62 196 92Z',metal(86,196));put('M108 60 100 22 124 40 141 12 158 40 182 22 174 60Z','#ffd257');line('M112 52H170',4,'#a4650a');
  put('M116 222H166L184 254H98Z',metal(98,184));put('M86 252H196L202 292H80Z','#2a1d52');x.fillStyle='#ffd257';x.fillRect(86,262,110,6);ribbons(league[1],league[2]);spark(104,112,17);spark(182,146,10);
 }
 if(league&&league[0]==='plate'){
  const disc=(r,fill,w)=>{const p=new Path2D();p.arc(141,140,r,0,TAU);put(p,fill,w);};disc(126,metal(14,268));disc(96,metal(40,242),3);for(let i=0;i<16;i++){const w=i/16*TAU,u=141+Math.cos(w)*111,v=140+Math.sin(w)*111,p=new Path2D();p.arc(u,v,8.5,0,TAU);put(p,i%4?'#e8f0f8':'#ffd257',2.5);}disc(64,metal(74,208),3);disc(30,'#ffd257',3);
  line('M141 46V74M141 206V234M47 140H75M207 140H235',5,'#5b687caa');for(const [i,col] of [[0,league[1]],[1,league[2]]])put(`M${120+i*24} 258L${112+i*28} 298 ${126+i*24} 290 ${138+i*22} 298 ${140+i*18} 258Z`,col,4);spark(78,84,20);spark(206,190,12);
 }
 if(league&&league[0]==='wide'){
  for(const d of [-1,1])tube(`M${141+d*70} 74Q${141+d*128} 66 ${141+d*112} 118 ${141+d*92} 160 ${141+d*44} 158`,10);put('M54 46H228Q226 132 180 164L160 182V222H122V182L102 164Q56 132 54 46Z',metal(54,228));put('M44 32H238L230 54H52Z',metal(44,238));line('M66 92Q141 112 216 92',4,'#5b687caa');
  put('M112 216H170L188 252H94Z',metal(94,188));put('M84 250H198L204 292H78Z',league[1]);x.fillStyle='#ffd257';x.fillRect(84,262,114,6);ribbons(league[1],league[2]);spark(90,78,19);spark(202,126,11);
 }
 if(league&&league[0]==='tall'){
  put('M96 60H186Q196 108 168 140 158 156 158 190L164 224H118L124 190Q124 156 114 140 86 108 96 60Z',metal(92,192));const ring=new Path2D();ring.ellipse(141,52,56,17,0,0,TAU);put(ring,metal(84,198));const ball=new Path2D();ball.arc(141,30,20,0,TAU);put(ball,'#ffd257');for(const v of [150,164])line(`M118 ${v}H164`,5,league[v===150?1:2]);put('M108 220H174L188 254H94Z',metal(94,188));put('M84 252H198L204 292H78Z','#143a26');x.fillStyle='#ffd257';x.fillRect(84,264,114,6);ribbons(league[1],league[2]);spark(112,84,17);spark(170,112,9);
 }
 if(league&&league[0]==='six'){
  put('M141 14 226 62V156L141 206 56 156V62Z',metal(56,226));put('M141 44 198 76V142L141 176 84 142V76Z',metal(84,198),3);line('M141 14V44M226 62 198 76M226 156 198 142M141 206V176M56 156 84 142M56 62 84 76',3.5,'#5b687caa');const ball=new Path2D();ball.arc(141,110,24,0,TAU);put(ball,'#ffd257',3);put('M120 200H162L178 252H104Z',metal(104,178));put('M84 250H198L204 292H78Z',league[1]);x.fillStyle='#fff';x.fillRect(84,264,114,6);ribbons(league[1],league[2]);spark(92,70,18);spark(204,138,11);
 }
 if(k==='pSmall'){
  for(const d of [-1,1])tube(`M${141+d*46} 92Q${141+d*96} 84 ${141+d*84} 126 ${141+d*70} 156 ${141+d*34} 160`,8);put('M88 72H194Q196 148 166 172L152 186V214H130V186L116 172Q86 148 88 72Z',metal(86,196));put('M80 62H202L196 80H86Z',metal(80,202));put('M118 210H164L176 236H106Z',metal(106,176));put('M94 234H188V292H94Z','#e9e4d8');x.fillStyle='#ffd257';x.fillRect(110,250,62,24);ribbons('#ffffff','#dc143c');spark(110,98,15);
 }
 if(k==='pCup'){
  for(const d of [-1,1])tube(`M${141+d*50} 60Q${141+d*112} 44 ${141+d*104} 100 ${141+d*92} 146 ${141+d*36} 158`,10);
  put('M80 34H202Q206 124 172 162L156 180V220H126V180L110 162Q76 124 80 34Z',metal(76,206));put('M72 22H210L202 42H80Z',metal(72,210));line('M86 80Q141 94 196 80',4,'#7a4806aa');put('M112 216H170L186 252H96Z',metal(96,186));put('M88 250H194L200 292H82Z','#3a2312');x.fillStyle='#ffd257';x.fillRect(112,262,58,18);ribbons('#ffffff','#e2263d');spark(106,64,18);spark(186,120,10);
 }
 if(k==='pVase'){
  put('M92 24H190L198 96Q204 156 176 204L186 252H96L106 204Q78 156 84 96Z',metal(82,200));for(const u of [112,141,170])line(`M${u} 30Q${141+(u-141)*1.35} 128 ${141+(u-141)*.72} 246`,3.5,'#5b687caa');put('M82 248H200L208 292H74Z','#e8c25a');line('M84 270H198',4,'#9a6a10');spark(110,66,18);spark(182,170,11);
 }
 return c;
}
const CARD_SHAPE='M44 14H316Q328 14 334 24L350 54Q352 58 352 64V418Q352 432 340 438L190 497Q180 501 170 497L20 438Q8 432 8 418V64Q8 58 10 54L26 24Q32 14 44 14Z';
const COUNTED={mecze:['mecz','meczów'],gole:['gol','goli'],asysty:['asysta','asyst'],obrony:['obrona','obron'],nagrody:['nagroda','nagród'],trofea:['trofeum','trofeów'],'czyste konta':['czyste konto','czystych kont'],'Złote Piłki':['Złota Piłka','Złotych Piłek']};
const counted=(n,few)=>{const f=COUNTED[few];n=+n;return !f||n%10>1&&n%10<5&&(n%100<10||n%100>20)?few:n===1?f[0]:f[1];};
const SHORT_LABEL={'czyste konta':'cz. konta','Złote Piłki':'Zł. Piłki'};
// Draws text no wider than the given room.
function fitText(x,text,u,v,size,room,font){let s=size;do{x.font=font.replace('$',s);}while(x.measureText(text).width>room&&(s-=1)>9);x.fillText(text,u,v);return s;}
function paintCard(x,c){
 if(c.kind==='nyecrown')c={...c,nyeTriple:true};
 const [label,[top,low],accent,ink,pattern]=cardTheme(c),shape=new Path2D(CARD_SHAPE),rnd=seeded('karta|'+c.kind+c.id+c.name),TAU=Math.PI*2,rim=x.createLinearGradient(0,0,360,504);
 rim.addColorStop(0,'#ffffff');rim.addColorStop(.25,accent);rim.addColorStop(.5,'#ffffff');rim.addColorStop(.75,accent);rim.addColorStop(1,low);
 const bg=x.createLinearGradient(0,0,80,504);bg.addColorStop(0,top);bg.addColorStop(1,low);x.fillStyle=bg;x.fill(shape);x.save();x.clip(shape);
 x.fillStyle=x.strokeStyle=accent;
 if(pattern==='rays')for(let i=0;i<28;i+=2){x.globalAlpha=.16;x.beginPath();x.moveTo(200,190);x.arc(200,190,480,i/28*TAU,(i+1)/28*TAU);x.fill();}
 if(pattern==='facets')for(let i=0;i<34;i++){const u=rnd()*360,v=rnd()*430,s=40+rnd()*90;x.globalAlpha=.05+rnd()*.13;x.beginPath();x.moveTo(u,v-s*.6);x.lineTo(u+s*.7,v+s*.2);x.lineTo(u-s*.5,v+s*.5);x.fill();}
 if(pattern==='stars')for(let i=0;i<26;i++){const u=rnd()*360,v=rnd()*400,s=4+rnd()*15;x.globalAlpha=.12+rnd()*.25;x.beginPath();for(let j=0;j<10;j++){const w=j/10*TAU-TAU/4,q=j%2?s*.42:s;x.lineTo(u+Math.cos(w)*q,v+Math.sin(w)*q);}x.fill();}
 if(pattern==='lines'){x.lineWidth=9;x.globalAlpha=.13;for(let i=-20;i<26;i+=2){x.beginPath();x.moveTo(i*24,0);x.lineTo(i*24+260,504);x.stroke();}}
 if(pattern==='net'){x.lineWidth=1.6;x.globalAlpha=.3;for(let i=0;i<22;i++){x.beginPath();x.moveTo(i*24-60,0);x.lineTo(i*24-20,340);x.moveTo(0,i*20);x.lineTo(360,i*20+8);x.stroke();}}
 if(pattern==='burst')for(let i=0;i<44;i++){const w=rnd()*TAU,d=90+rnd()*120,z=60+rnd()*220;x.globalAlpha=.1+rnd()*.22;x.beginPath();x.moveTo(212+Math.cos(w-.02)*d,180+Math.sin(w-.02)*d);x.lineTo(212+Math.cos(w)*(d+z),180+Math.sin(w)*(d+z));x.lineTo(212+Math.cos(w+.02)*d,180+Math.sin(w+.02)*d);x.fill();}
 if(pattern==='hex'){x.lineWidth=2;for(let i=0;i<14;i++)for(let j=0;j<10;j++){const u=j*42+(i%2)*21,v=i*36;x.globalAlpha=.07+rnd()*.25;x.beginPath();for(let q=0;q<6;q++)x.lineTo(u+Math.cos(q*TAU/6+TAU/12)*21,v+Math.sin(q*TAU/6+TAU/12)*21);x.closePath();rnd()<.16?x.fill():x.stroke();}}
 if(pattern==='waves'){x.lineWidth=5;for(let i=0;i<17;i++){x.globalAlpha=.08+(i%3)*.08;x.beginPath();for(let u=0;u<=360;u+=12)x.lineTo(u,i*24+Math.sin(u/38+i*.7)*13);x.stroke();}}
 if(pattern==='bricks'){x.lineWidth=2.4;x.globalAlpha=.22;for(let i=0;i<20;i++){x.beginPath();x.moveTo(0,i*24);x.lineTo(360,i*24);for(let j=0;j<9;j++){x.moveTo(j*52+(i%2)*26,i*24);x.lineTo(j*52+(i%2)*26,i*24+24);}x.stroke();}}
 if(pattern==='cracks'){x.lineJoin='miter';for(let i=0;i<13;i++){let u=212,v=180,w=rnd()*TAU;x.globalAlpha=.25+rnd()*.4;x.lineWidth=1.5+rnd()*3;x.beginPath();x.moveTo(u,v);for(let j=0;j<8;j++){w+=(rnd()-.5)*1.1;u+=Math.cos(w)*36;v+=Math.sin(w)*36;x.lineTo(u,v);}x.stroke();}}
 if(pattern==='grid'){x.globalAlpha=.55;x.lineWidth=1.6;for(let i=0;i<13;i++){const v=214+i*i*1.6;x.beginPath();x.moveTo(0,v);x.lineTo(360,v);x.stroke();}for(let i=-10;i<11;i++){x.beginPath();x.moveTo(212+i*18,212);x.lineTo(212+i*90,420);x.stroke();}x.save();x.shadowColor='#ff2fa0';x.shadowBlur=30;x.strokeStyle='#ff5cc0';x.lineWidth=5;x.globalAlpha=1;for(const z of [104,124]){x.beginPath();x.moveTo(212,150-z*1.1);x.lineTo(212+z,150+z*.7);x.lineTo(212-z,150+z*.7);x.closePath();x.stroke();}x.restore();}
 if(pattern==='sunset'){x.globalAlpha=1;x.fillStyle='#ffe08a';x.beginPath();x.arc(212,160,122,0,TAU);x.fill();x.fillStyle=top;for(let i=0;i<8;i++)x.fillRect(80,150+i*17,270,2+i*1.7);x.globalAlpha=.55;[['#e2453f',250],['#b3304f',268],['#7a1f5c',286]].forEach(([k,v])=>{x.fillStyle=k;x.fillRect(0,v,360,18);});}
 if(pattern==='galaxy'){for(const [k,u,v] of [['#ff5fd0',280,90],['#3fb6ff',120,220],['#ffb35c',300,280]]){const g=x.createRadialGradient(u,v,4,u,v,170);g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');x.globalAlpha=1;x.fillStyle=g;x.fillRect(0,0,360,420);}for(let i=0;i<150;i++){x.globalAlpha=.3+rnd()*.7;x.fillStyle='#fff';x.beginPath();x.arc(rnd()*360,rnd()*330,.5+rnd()*1.9,0,TAU);x.fill();}for(let i=0;i<7;i++){x.globalAlpha=.95;x.fill(starPath(rnd()*360,rnd()*300,5+rnd()*8));}}
 if(pattern==='holo'){for(let i=0;i<16;i++){x.globalAlpha=.34;x.fillStyle=['#ff9ad5','#ffe58a','#9affc4','#8fd8ff','#c3a0ff'][i%5];x.beginPath();const u=i*46-190;x.moveTo(u,0);x.lineTo(u+36,0);x.lineTo(u+236,504);x.lineTo(u+200,504);x.fill();}for(let i=0;i<24;i++){x.globalAlpha=.8;x.fillStyle='#fff';x.fill(starPath(rnd()*360,rnd()*320,3+rnd()*7));}}
 if(pattern==='elite'){
  const U=214,V=98,halo=x.createRadialGradient(U,V,8,U,V,250);halo.addColorStop(0,'#ffe9a0');halo.addColorStop(.22,'#d98f1e99');halo.addColorStop(.6,'#6a35c855');halo.addColorStop(1,'#6a35c800');
  for(let i=0;i<36;i++){const w=i/36*TAU+.04,z=i%3?.018:.045;x.globalAlpha=i%3?.2:.34;x.beginPath();x.moveTo(U,V);x.lineTo(U+Math.cos(w-z)*560,V+Math.sin(w-z)*560);x.lineTo(U+Math.cos(w+z)*560,V+Math.sin(w+z)*560);x.fill();}
  x.globalAlpha=1;x.fillStyle=halo;x.fillRect(0,0,360,420);
  // Two golden laurel branches embrace the winner
  for(const d of [-1,1]){x.save();x.translate(U,196);x.scale(d,1);x.strokeStyle='#e8b23a';x.lineWidth=3;x.globalAlpha=.9;x.beginPath();x.arc(0,-6,124,-.95,1.25);x.stroke();
   for(let i=0;i<11;i++){const w=1.2-i*.205;for(const q of [-1,1]){x.save();x.translate(Math.cos(w)*124,-6+Math.sin(w)*124);x.rotate(w-TAU/4+q*.62);const g=x.createLinearGradient(0,-7,0,7);g.addColorStop(0,'#fff0b0');g.addColorStop(1,'#a8690f');x.fillStyle=g;x.beginPath();x.ellipse(15,0,15,5.4,0,0,TAU);x.fill();x.restore();}}x.restore();}
  for(let i=0;i<90;i++){x.globalAlpha=.25+rnd()*.7;x.fillStyle=['#ffe9a0','#ffffff','#c9a2ff'][i%3];x.beginPath();x.arc(rnd()*360,rnd()*318,.6+rnd()*1.9,0,TAU);x.fill();}
  for(let i=0;i<9;i++){x.globalAlpha=.95;x.fillStyle='#fff6d0';x.fill(starPath(rnd()*360,rnd()*290,4+rnd()*6));}
 }
 if(typeof eaPattern==='function')eaPattern(x,pattern,c,rnd);
 if(pattern==='eaTriple')CROWN_ART.pattern(x,c,rnd);
 if(c.hat>1&&typeof eaParty==='function')eaParty(x,c,rnd);
 if(pattern==='snow'||c.hat===true||c.hat===1){x.fillStyle=isLight(top)?'#ffffff':'#eaf6ff';for(let i=0;i<46;i++){x.globalAlpha=.25+rnd()*.55;x.beginPath();x.arc(rnd()*360,rnd()*318,1.2+rnd()*3,0,TAU);x.fill();}}
 x.globalAlpha=1;const glow=x.createRadialGradient(212,170,10,212,170,190);glow.addColorStop(0,'#ffffff70');glow.addColorStop(1,'#ffffff00');x.fillStyle=glow;x.fillRect(0,0,360,360);
 // The player, cut off by the name plate
 x.save();x.beginPath();x.rect(0,0,360,318);x.clip();paintPose(x,c);x.restore();
 const fade=x.createLinearGradient(0,262,0,322);fade.addColorStop(0,low+'00');fade.addColorStop(1,low);x.fillStyle=fade;x.fillRect(0,262,360,60);x.fillStyle=low;x.fillRect(0,320,360,190);
 x.restore();
 const plate=isLight(low)?ink:isLight(ink)?ink:'#fffaf0';
 x.textAlign='center';x.textBaseline='alphabetic';
 // On top of a scene the rating is white with a dark edge, so it reads on anything.
 const busy=!!POSES[c.pose]?.[1].back;x.save();x.fillStyle=busy?'#ffffff':ink;if(busy){x.shadowColor='#000000';x.shadowBlur=14;x.strokeStyle='#0a0d14';x.lineJoin='round';x.lineWidth=8;let z=58;do x.font=`900 ${z}px "Arial Black",system-ui,sans-serif`;while(x.measureText(String(c.ovr)).width>84&&--z>20);x.strokeText(String(c.ovr),62,92);x.font='800 20px system-ui,sans-serif';x.lineWidth=5;x.strokeText(SHORT_POS[c.pos]||c.pos,62,117);x.shadowBlur=0;}
 fitText(x,String(c.ovr),62,92,58,84,'900 $px "Arial Black",system-ui,sans-serif');x.font='800 20px system-ui,sans-serif';x.fillText(SHORT_POS[c.pos]||c.pos,62,117);x.restore();
 x.fillStyle=busy?'#ffffff':accent;x.fillRect(40,127,44,2.5);x.drawImage(drawCrest(c.club||'?'),35,138,54,54);
 if(EDITIONS[c.ed]){x.fillStyle=accent;x.beginPath();x.roundRect(22,202,80,20,10);x.fill();x.fillStyle=isLight(accent)?'#10131c':'#ffffff';x.textBaseline='middle';fitText(x,EDITIONS[c.ed][0].toUpperCase(),62,212.5,12,70,'900 $px system-ui,sans-serif');x.textBaseline='alphabetic';}
 x.fillStyle=plate;fitText(x,c.name.toUpperCase(),180,350,31,300,'900 $px system-ui,sans-serif');x.fillStyle=isLight(low)?accent:isLight(accent)?accent:'#ffe2a8';x.fillRect(70,361,220,2);
 c.stats.slice(0,6).forEach(([v,name],i)=>{const u=76+i%3*104,row=390+(i/3|0)*32;x.fillStyle=plate;x.textAlign='right';fitText(x,String(v),u-5,row,23,46,'900 $px system-ui,sans-serif');x.textAlign='left';x.globalAlpha=.85;fitText(x,SHORT_LABEL[name]||counted(v,name),u+1,row-1,15,54,'600 $px system-ui,sans-serif');x.globalAlpha=1;});
 x.textAlign='center';x.fillStyle=isLight(low)?ink:isLight(accent)?accent:'#ffe2a8';x.font='800 16px system-ui,sans-serif';fitText(x,label+' · '+c.foot,180,452,16,c.nyeTriple?218:244,'800 $px system-ui,sans-serif');x.fillStyle=plate;fitText(x,poseLine(c),180,471,13,146,'600 $px system-ui,sans-serif');
 if(c.kind==='elite'&&typeof eaSuperFrame!=='function'){x.save();x.beginPath();x.rect(0,0,360,322);x.clip();x.translate(180,252);x.scale(.945,.96);x.translate(-180,-252);x.strokeStyle='#ffd766';x.globalAlpha=.85;x.lineWidth=1.8;x.stroke(shape);x.restore();}
 if(c.ed==='holo')for(const [p,k] of [[0,'#ff7ac8'],[.2,'#ffe26a'],[.4,'#7affb4'],[.6,'#6accff'],[.8,'#b98aff'],[1,'#ff7ac8']])rim.addColorStop(p,k);
 x.lineJoin='round';x.strokeStyle='#0a0d14';x.lineWidth=9;x.stroke(shape);if(c.ed==='neon'||c.ed==='fire'||c.kind==='elite'){x.save();x.shadowColor=accent;x.shadowBlur=16;x.strokeStyle=accent;x.lineWidth=5.5;x.stroke(shape);x.restore();}else{x.strokeStyle=rim;x.lineWidth=5.5;x.stroke(shape);}
 if(typeof eaFrame==='function'&&Object.hasOwn(LIMITED_POSE,c.kind)&&c.kind!=='nyecrown')eaFrame(x,c,shape);
 if(typeof eaSuperFrame==='function'&&(c.kind==='super'||c.kind==='elite'))eaSuperFrame(x,c,shape);
 if(c.pose==='eaTriple')CROWN_ART.frame(x,c,shape);
}
// One finished picture, kept in memory. Small for the shelf, large for the viewer.
const SMALL=new Map(),shelfOf=k=>k<1?SMALL:PHOTOS;
function memoryImage(key,W,H,k,paint,type){
 const id=key+'|'+k,PHOTOS=shelfOf(k);if(PHOTOS.has(id))return PHOTOS.get(id);if(PHOTOS===SMALL&&SMALL.size>160)SMALL.delete(SMALL.keys().next().value);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';
 cv.width=W*k;cv.height=H*k;x.scale(k,k);paint(x);const url=cv.toDataURL(type,.88);PHOTOS.set(id,url);return url;
}
const lookKey=w=>[w.number,w.look.hair,w.look.color,w.club].join();
const cardKey=c=>['karta',c.pose,c.ed||'',c.nth,c.hat?'czapka'+(c.hat>1?c.hat:''):'',c.id,c.kind,c.name,c.ovr,c.stats.join(),lookKey(c.who)].join('|');
const cardImage=(c,k=.5)=>memoryImage(cardKey(c),360,504,k,x=>paintCard(x,c),'image/webp');
// ---- Okładki ----
const COVER_WORDS={
 gold:n=>['Złota Piłka','Najlepszy na świecie!',n+' odbiera nagrodę, o której marzy każdy dzieciak z podwórka.'],world:n=>['Mundial','Mistrzowie świata!','Cały kraj wyszedł na ulice. '+n+' wraca do domu ze złotem na szyi.'],
 triple:(n,h)=>['Potrójna korona','Wygrali wszystko!','Liga, puchar i Liga Mistrzów. W gablocie klubu '+h.club+' zabrakło miejsca.'],cl:(n,h)=>['Liga Mistrzów','Europa u ich stóp!',h.club+' na szczycie Europy, a '+n+' podnosi puchar z uszami.'],
 euro:n=>['Reprezentacja','Mamy złoto!','Mistrzostwa Europy wygrywa drużyna, w której gra '+n+'.'],story:()=>[originOf(G).name,originOf(G).prize+'!',originOf(G).won],home:(n,h)=>['Powrót do korzeni','Wrócił do domu','Świat stał otworem, a '+n+' wybiera '+h.club+'. Tam, gdzie wszystko się zaczęło.'],
 champion:(n,h)=>['Mistrzowie',h.club+' mistrzem!',n+' kończy sezon na szczycie. Świętowało całe miasto.'],debut:n=>['Nowa twarz','Zapamiętajcie to nazwisko',n+' stawia pierwsze kroki w dorosłej piłce.']
};
function seasonCover(i){
 const h=G.hist[i],kind=seasonKind(h,i,true),name=G.p.name,won=cabOf(h.y),press={...h,record:h.g>0&&G.hist.slice(0,i).every(o=>o.g<h.g)};
 const cover=COVER_WORDS[kind]?.(name,h),story=cover?null:paperStory({name,club:h.club},press),[kicker,title,lede]=cover?[cover[0],...(typeof pressTell==='function'?pressTell(kind,name,h.y,{name,club:h.club,goals:h.g,assists:h.a,pos:h.pos,matches:h.m},cover.slice(1)):cover.slice(1))]:[story.kicker,story.title,story.lede],pos=G.p.pos;
 return {id:'s'+h.y,y:h.y,kind,kicker,title,lede,color:!!CARD_KINDS[kind][5],sad:!!story?.sad,who:lookIn(h.y,h.club),
  facts:[[h.m,'mecze'],...ownNumbers(pos,h).slice(0,2),[comma(h.rt),'ocena']],strip:won.length?'Do gabloty: '+won.map(w=>w.t).join(', '):h.club+' · '+h.lg+' · '+h.pos+'. miejsce'};
}
// The paper after the season has the same front page as the cover in the cabinet.
function frontPage(y){
 const i=(G.hist||[]).findIndex(h=>h.y===y),c=i<0?null:seasonCover(i);
 return c&&c.color&&COVER_WORDS[c.kind]?{kicker:c.kicker,title:c.title,lede:c.lede,priority:100}:{};
}
function specialCovers(){
 const name=G.p.name,pos=G.p.pos,look=lookIn;
 return [...(G.sagas||[]).map(s=>({id:'t'+s.y,y:s.y,at:0,kind:'record',kicker:'Hit transferowy',title:'To już pewne! Zagra w '+s.to,lede:'Koniec sagi. '+name+' odchodzi z klubu '+s.from+' w ostatnich minutach okna.',color:true,who:look(s.y,s.to),
   facts:[...(s.fee?[[s.fee>=1e6?comma(s.fee/1e6):Math.round(s.fee/1e3),s.fee>=1e6?'mln €':'tys. €']]:[]),['23:58','podpis']],strip:s.from+' → '+s.to})),
  ...(G.buzz||[]).filter(b=>b.done==='won').map(b=>({id:'b'+b.y,y:b.y,at:0,kind:b.wc?'world':'euro',kicker:'Od redakcji',title:'Przepraszamy!',lede:'Pisaliśmy, że już za późno. '+name+' ma złoto, a my mamy nauczkę.',color:true,who:look(b.y,'Polska'),facts:[[b.wc?'MŚ':'ME',String(b.y+1)],['1.','miejsce']],strip:b.name+' · '+BUZZ_WORDS[b.tone][0]})),
  ...(G.curse?.done||[]).map(c=>({id:'k'+c.y,y:c.y,at:0,kind:'cl',kicker:'Koniec klątwy',title:'Czary przegrały',lede:'Po '+c.n+' przegranych finałach z rzędu '+name+' wreszcie podnosi puchar. Czarny kot przeszedł na drugą stronę ulicy.',color:true,who:look(c.y,G.hist.find(h=>h.y===c.y)?.club||clubOf().name),facts:[[c.n,'przegrane'],['1.','puchar']],strip:c.cup+' · '+sy(c.y)})),
  ...(G.nights||[]).map(n=>({id:'n'+n.y,y:n.y,at:1,kind:'night',kicker:'Wydanie specjalne',title:nightTitle(n),lede:n.club+' '+n.gf+':'+n.ga+' '+n.opp+'. '+name+' gra mecz, który będą puszczać w telewizji za trzydzieści lat.',color:true,who:look(n.y,n.club),
   facts:[...ownNumbers(pos,{...n,clean:n.cs?1:0}).filter(([v])=>v).slice(0,2),[comma(n.r),'ocena']],strip:nightPlace(n.label)+' · '+sy(n.y)}))];
}
const coverList=()=>[...(G.hist||[]).map((h,i)=>({...seasonCover(i),at:2})),...specialCovers()].sort((a,b)=>b.y-a.y||b.at-a.at);
function wrapText(x,text,room){const lines=[];let line='';for(const w of text.split(' ')){const next=line?line+' '+w:w;if(line&&x.measureText(next).width>room){lines.push(line);line=w;}else line=next;}if(line)lines.push(line);return lines;}
function paintCover(x,c){
 const serif='"Playfair Display",Didot,"Bodoni MT",Georgia,serif',ink='#1b1a17',rnd=seeded('okładka|'+c.id+c.title),rule=(v,h=2)=>{x.fillStyle=ink;x.fillRect(40,v,640,h);};
 const bg=x.createLinearGradient(0,0,720,960);bg.addColorStop(0,'#fbf5e6');bg.addColorStop(1,'#e2d5b5');x.fillStyle=bg;x.fillRect(0,0,720,960);for(let i=0;i<700;i++){x.fillStyle=rnd()<.5?'#0000000a':'#ffffff22';x.fillRect(rnd()*720,rnd()*960,2,2);}
 x.fillStyle='#4c473c';x.font='600 20px Georgia,serif';x.textBaseline='alphabetic';x.textAlign='left';x.fillText('Sezon '+sy(c.y),40,42);x.textAlign='center';x.fillText('Nr '+(c.y-1987),360,42);x.textAlign='right';x.fillText('Cena 2,50 zł',680,42);
 rule(54);x.textAlign='center';x.fillStyle=ink;fitText(x,'Piłkarski Kurier',360,126,84,640,'900 $px '+serif);rule(146,5);rule(154,1.5);
 x.fillStyle='#a12a17';x.font='700 26px Georgia,serif';x.fillText(c.kicker,360,190);
 // The headline takes as much room as it can in at most three lines
 let size=c.title.length<26?84:66,lines;do{x.font=`900 ${size}px ${serif}`;lines=wrapText(x,c.title,640);size-=2;}while((lines.length>(size>58?2:3)||lines.some(l=>x.measureText(l).width>640))&&size>30);size+=2;
 x.fillStyle=ink;lines.forEach((l,i)=>x.fillText(l,360,200+size*(.95+i*1.02)));
 const y0=Math.round(226+size*(lines.length*1.02)),y1=690,h=y1-y0;
 x.save();x.beginPath();x.rect(40,y0,640,h);x.clip();const glow=clubGlow(c.who.kit.colors),sky=x.createLinearGradient(0,y0,0,y1);sky.addColorStop(0,`rgb(${glow.map(v=>v*.35+18|0)})`);sky.addColorStop(1,'#0a1220');x.fillStyle=sky;x.fillRect(40,y0,640,h);
 for(let i=0;i<900;i++){x.fillStyle=rnd()<.35?`rgba(${glow},${.2+rnd()*.45})`:`rgba(230,234,244,${.12+rnd()*.35})`;x.beginPath();x.arc(40+rnd()*640,y0+20+rnd()*h*.62,2.5+rnd()*4,0,7);x.fill();}
 for(const u of [110,610]){const l=x.createRadialGradient(u,y0+24,0,u,y0+24,170);l.addColorStop(0,'#fffbe6dd');l.addColorStop(1,'#fffbe600');x.fillStyle=l;x.fillRect(40,y0,640,h);}
 x.fillStyle='#1c6b47';x.fillRect(40,y1-h*.2,640,h*.2);x.fillStyle='#ffffff66';x.fillRect(40,y1-h*.17,640,4);
 const cup={gold:goldBall,world:worldCup,triple:silverCup,cl:silverCup,euro:silverCup,champion:silverCup}[c.kind]?.(),s=h/(cup?250:225);
 x.translate(360,y1+h*.1-142*s);x.scale(s,s);drawFigure(x,c.who,cup?{turn:1,lift:1,cup}:c.sad?{turn:0}:{turn:1,cheer:1});x.restore();
 // Ordinary days are printed in black and white, great ones in colour
 if(!c.color){x.save();x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(40,y0,640,h);x.globalCompositeOperation='multiply';x.fillStyle='#e9dcc0';x.fillRect(40,y0,640,h);x.restore();}
 x.strokeStyle=ink;x.lineWidth=2;x.strokeRect(40,y0,640,h);
 x.textAlign='left';x.fillStyle='#2b2923';x.font='26px Georgia,serif';wrapText(x,c.lede,360).slice(0,5).forEach((l,i)=>x.fillText(l,40,732+i*33));
 x.fillStyle=ink;x.fillRect(420,712,1.5,160);x.textAlign='center';const list=c.facts.slice(0,4);
 list.forEach(([v,label],i)=>{const u=list.length<3?550:490+i%2*126,row=list.length<3?760+i*78:762+(i/2|0)*78;x.fillStyle='#a12a17';fitText(x,String(v),u,row,46,118,'900 $px Georgia,serif');x.fillStyle='#4c473c';fitText(x,counted(v,label),u,row+25,20,118,'600 $px Georgia,serif');});
 rule(888,2);x.textAlign='center';x.fillStyle=ink;x.font='italic 23px Georgia,serif';let strip=c.strip;while(x.measureText(strip).width>640&&strip.length>9)strip=strip.replace(/.…?$/,'…').replace(/ …$/,'…');x.fillText(strip,360,922);
}
const coverKey=c=>['okładka',c.id,c.kind,c.title,c.strip,lookKey(c.who)].join('|');
const coverImage=(c,k=.28)=>memoryImage(coverKey(c),720,960,k,x=>paintCover(x,c),'image/jpeg');
// ---- Półka i podgląd ----
const MEMORY={card:{list:cardList,image:cardImage,key:cardKey,small:.5,big:2,name:'Karta',one:c=>CARD_KINDS[c.kind][0]+(EDITIONS[c.ed]?' · '+EDITIONS[c.ed][0]:'')+' · '+c.foot},cover:{list:coverList,image:coverImage,key:coverKey,small:.28,big:1.5,name:'Okładka',one:c=>c.title+' · '+sy(c.y)}};
// A shelf of twenty pictures is drawn one by one, only when they come into view.
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',WAITING=new Map(),QUEUE=[];
function memoryPicture(kind,c){
 const key=MEMORY[kind].key(c),done=SMALL.get(key+'|'+MEMORY[kind].small);
 if(done)return `src="${done}"`;
 if(typeof IntersectionObserver==='undefined')return `src="${BLANK}"`;
 if(WAITING.size>400)WAITING.clear();WAITING.set(key,()=>MEMORY[kind].image(c));return `src="${BLANK}" data-wait="${esc(key)}"`;
}
let memoryEye=null;
function watchMemories(){
 if(typeof IntersectionObserver==='undefined')return;
 memoryEye??=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){memoryEye.unobserve(e.target);if(QUEUE.push(e.target)===1)setTimeout(drawMemory);}},{rootMargin:'250px'});
 document.querySelectorAll('.mem img[data-wait]').forEach(img=>memoryEye.observe(img));
}
function drawMemory(){
 const img=QUEUE[0],key=img?.dataset.wait,make=WAITING.get(key);
 if(img?.isConnected&&make){img.src=make();img.removeAttribute('data-wait');}
 QUEUE.shift();if(QUEUE.length)setTimeout(drawMemory,16);
}
const memoryButton=(kind,c)=>`<button class="mem ${kind}" data-a=memory data-k=${kind} data-id="${esc(c.id)}"><img ${memoryPicture(kind,c)} alt="${esc(MEMORY[kind].name+': '+MEMORY[kind].one(c))}"></button>`;
function memoryShelf(){
 if(!G.hist?.length)return '';
 const cards=cardList(),covers=coverList();
 return `${cards.length?`<section class="card memories"><h3>Karty · ${cards.length}</h3><div class=memStrip tabindex=0>${cards.map(c=>memoryButton('card',c)).join('')}</div></section>`:''}<section class="card memories"><h3>Okładki · ${covers.length}</h3><div class=memStrip tabindex=0>${covers.map(c=>memoryButton('cover',c)).join('')}</div></section>`;
}
function seasonMemories(){
 const i=G.hist.length-1;if(i<0||!G.hist[i].m)return '';
 return `<section class="card memories pair"><h3>Pamiątki z tego sezonu</h3><div>${memoryButton('card',seasonCard(i))}${memoryButton('cover',seasonCover(i))}</div><p class=mut>Obie czekają w Gablocie. Dotknij, żeby powiększyć albo wysłać znajomym.</p></section>`;
}
const seasonsOf=(a,b)=>a===b?sy(a):sy(a)+' – '+sy(b);
function cardBack(c){
 const {title,line,won,clubs=[],text,more=0}=c.back;
 return `<div class=cardBack style="--a:${cardTheme(c)[1][0]};--b:${cardTheme(c)[1][1]}"><div><small>${esc(c.foot)}</small><b>${esc(title)}</b><p>${esc(line)}</p><div class=backList>
  ${won.length?`<h4>Trofea i nagrody</h4><ul>${won.map(w=>`<li>${trophyArt(w.t,w.i)}<span><strong>${esc(w.t)}${w.y.length>1?' ×'+w.y.length:''}</strong><i>${w.y.map(sy).join(', ')}</i></span></li>`).join('')}${more?`<li><span>i jeszcze ${more}</span></li>`:''}</ul>`:text?'':'<p>Bez trofeów.</p>'}
  ${clubs.length?`<h4>Kluby</h4><ul>${clubs.map(([name,a,b])=>`<li><img src="${crestImage(name)}" alt=""><span><strong>${esc(name)}</strong><i>${seasonsOf(a,b)}</i></span></li>`).join('')}</ul>`:''}
  ${text?`<em>${esc(text)}</em>`:''}</div></div></div>`;
}
// Not a real button, because its back can be scrolled.
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.cardFlip')){e.preventDefault();e.target.click();}});
const flipCard=c=>`<div role=button tabindex=0 class=cardFlip data-set=flip aria-label="Odwróć kartę"><span class=cardTurn><span class=cardFront><img src="${cardImage(c,2)}" alt="${esc(c.name+', '+c.ovr+' OVR, '+c.club)}"><i aria-hidden=true style="-webkit-mask-image:url(${cardImage(c)});mask-image:url(${cardImage(c)})"></i></span>${c.back?cardBack(c):''}</span></div>`;
async function sharePicture(url,name,text){
 const [head,data]=url.split(','),blob=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:head.slice(5).split(';')[0]}),file=new File([blob],name+'.'+(blob.type.split('/')[1]||'png').replace('jpeg','jpg'),{type:blob.type});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],text});}catch(e){if(e.name!=='AbortError')throw e;}return;}
 const a=document.createElement('a'),href=URL.createObjectURL(blob);a.href=href;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),4000);return true;
}
// A picture on its own, with the neighbours one tap away.
function openMemory(kind,id,only=null){
 if(document.querySelector('.memoryView'))return;
 const m=MEMORY[kind],list=Array.isArray(only)?only:only?[only]:m.list();let i=Math.max(0,list.findIndex(c=>c.id===id));if(!list.length)return;
 const body=()=>{const c=list[i];return `<div class="bx memoryBox ${kind}" role=dialog aria-modal=true aria-label="${m.name}">${kind==='card'?flipCard(c):`<img class=coverBig src="${coverImage(c,m.big)}" alt="${esc(c.title+'. '+c.lede)}">`}
  ${kind==='card'&&c.back?'<p class=mut>Dotknij karty, żeby ją odwrócić.</p>':''}${list.length>1?`<div class=memNav><button class="btn s" data-set=prev aria-label="Poprzednia" ${i?'':'disabled'}>‹</button><span>${i+1} z ${list.length}</span><button class="btn s" data-set=next aria-label="Następna" ${i<list.length-1?'':'disabled'}>›</button></div>`:''}
  <button class=btn data-set=share>Wyślij obrazek</button><p class=albumNote role=status></p><button class="btn s" data-set=close>Zamknij</button></div>`;};
 const el=bodyWindow('memoryView',body());
 el.addEventListener('click',async e=>{
  const id=e.target.closest('[data-set]')?.dataset.set,c=list[i];
  if(id==='flip')el.querySelector('.cardFlip').classList.toggle('on');
  if(id==='prev'||id==='next'){i=clamp(i+(id==='next'?1:-1),0,list.length-1);el.innerHTML=body();el.querySelector(`[data-set=${id}]:not(:disabled)`)?.focus({preventScroll:true});}
  if(id==='share'){const note=el.querySelector('.albumNote');try{if(await sharePicture(m.image(c,m.big),m.name.toLowerCase()+'-'+c.id,'Kariera Piłkarza: '+(kind==='card'?c.name+' · '+m.one(c):c.title)))note.textContent='Obrazek zapisany na urządzeniu.';}catch(err){note.textContent='Nie udało się przygotować obrazka.';}}
 });
}
// A special card turns round by itself right after the season.
function cardWindow(c){
 if(c.party)return nyeWonWindow(c);
 const card=c.reveal;
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx memoryBox cardReveal"><div class=revealStage><div class=cardTurn><span class=cardFront><img src="${cardImage(card,2)}" alt="${esc(card.name+', '+card.ovr+' OVR')}"></span><div class="cardBack plain" style="--a:${cardTheme(card)[1][0]};--b:${cardTheme(card)[1][1]}"><b>?</b></div></div></div><h2>${card.kind==='tree'?'Co to jest?!':card.kind==='elite'?'Super Złota Piłka!':isLost(card)?CARD_KINDS[card.kind][0]:CARD_KINDS[card.kind][0]+'!'}</h2><p>${card.kind==='triple'?'Trzy puchary w jednym sezonie. Na koniec kariery możesz wybrać tę kartę do ekwipunku.':card.kind==='elite'?'Najlepszy piłkarz dekady. Na koniec kariery możesz wybrać tę kartę do ekwipunku.':card.kind==='week'?'Karta tylko dla najlepszej trójki tygodnia. Czeka już w Twoim ekwipunku.':card.kind==='tree'?'Karta, w którą nikt nie wierzył. Na koniec kariery możesz wybrać ją do ekwipunku.':isPhoto(card)?esc(card.back.text)+' '+(c.more?'W kolekcji '+(c.more===1?'czeka jeszcze jedno zdjęcie':'czekają jeszcze '+c.more+' zdjęcia')+' z tego sezonu.':'Na koniec kariery możesz wybrać to zdjęcie do ekwipunku.'):`${EDITIONS[card.ed]?`Edycja <b>${EDITIONS[card.ed][0]}</b>${RARE_EDITIONS.includes(card.ed)?', jedna z najrzadszych':''}. `:''}Karta specjalna za sezon ${esc(card.foot)}.`}</p><button class=btn data-a=cel>Do kolekcji</button></div></div>`;
}
function revealCard(){
 const i=G.hist.length-1;if(i<0||G.cardSeen===G.hist[i].y||!G.hist[i].m)return;
 if(typeof nyeReveal==='function')nyeReveal();
 const card=seasonCard(i);G.cardSeen=card.y;const flag=CARD_KINDS[card.kind][5],first=flag===2&&!G.hist.slice(0,i).some((h,j)=>h.m&&seasonKind(h,j)===card.kind),photos=photoCards(i);if((flag===1||first||RARE_EDITIONS.includes(card.ed))&&!photos.some(p=>p.of===card.kind))UI.celeb.push({reveal:card});
 // Only the greatest photo turns round by itself. The others wait in the collection.
 if(photos.length)UI.celeb.push({reveal:photos[0],more:photos.length-1});
 if(crownYears().includes(card.y))UI.celeb.push({reveal:crownCard(card.y)});
 if(superYears().includes(card.y)){UI.celeb.push({reveal:eliteCard(card.y)});}
 if(santaDay()&&!G.tree&&Math.random()<TREE_ODDS){G.tree={y:card.y,id:Date.now().toString(36)+Math.random().toString(36).slice(2,10)};UI.celeb.push({reveal:treeCard()});}
}

// ===== SAGA TRANSFEROWA: trzy decyzje i dzień zamknięcia okna =====
const crestImage=name=>memoryImage('herb|'+name+clubColors(name),128,128,1,x=>x.drawImage(drawCrest(name),0,0,128,128),'image/png');
const chanceWord=v=>v<.3?'mała':v<.45?'średnia':v<.62?'spora':'duża';
function sagaScr(){
 const s=G.saga,to=G.clubs[s.cid],own=clubOf(),L=LGBY[to.lg],rival=G.clubs[s.rival]?.name;
 const [title,text]=[[to.name+' chce właśnie Ciebie',`${flag(L.c)} ${esc(L.n)}. Gazety piszą o ofercie${s.fee?' za <b>'+fmtV(s.fee)+'</b>':''}. Masz ważny kontrakt, więc o wszystkim decydują kluby. Co mówisz dziennikarzom?`],
  ['Prezesi usiedli do stołu',`${esc(own.name)} chce więcej, niż ${esc(to.name)} daje. Brakuje niewiele. Pomożesz?`],
  [(rival||'Drugi klub')+' wchodzi do gry','Ktoś zadzwonił do Twojego agenta tuż przed końcem okna. Kogo wybierasz?'],
  ['Dziś o północy zamykają okno','Torba spakowana, telefon w ręce. Teraz już tylko czekanie.']][s.step];
 const days=['Do końca okna: 3 dni','Do końca okna: 2 dni','Do końca okna: 1 dzień','Ostatnie minuty okna'][s.step],shown=clamp(s.chance,.1,.9);
 return `<h2>Saga transferowa</h2><section class="card saga"><div class=sagaLive><b>PILNE</b><span>${days}</span></div>
 <div class=sagaClubs><figure><img src="${crestImage(own.name)}" alt=""><figcaption>${esc(own.name)}</figcaption></figure><i aria-hidden=true>➜</i><figure><img src="${crestImage(to.name)}" alt=""><figcaption>${esc(to.name)}</figcaption></figure></div>
 <h3>${esc(title)}</h3><p>${text}</p>
 <div class=sagaMeter><span>Szansa na transfer: <b>${chanceWord(shown)}</b></span>${meter(shown*100,100)}</div>
 ${s.step<3?`<div class=pathPick>${SAGA_STEPS[s.step].map(([id,name,note])=>`<button data-a=saga data-k=${id}><span><b>${name}</b><small>${note}</small></span></button>`).join('')}</div>`:'<button class="btn g" data-a=sagaend>Włącz relację na żywo</button>'}
 ${s.log.length?`<ul class=sagaLog>${s.log.map(l=>`<li>${esc(l.text)}</li>`).join('')}</ul>`:''}
 <p class=mut>${rival?esc(rival)+' to jedyny inny klub w grze.':'Reszta klubów odpuściła.'} Transfer i tak musisz sam podpisać.</p></section>`;
}
const DEADLINE={end:7.4,verdict:5.6};
function deadlineScene(s){
 return {t:'Dzień zamknięcia okna',sub:`<b>${esc(clubOf().name)}</b> i <b>${esc(G.clubs[s.cid].name)}</b> negocjują do ostatniej minuty.`,scene:{type:'deadline',who:selfPerson(),from:clubOf().name,to:G.clubs[s.cid].name,won:s.won,why:s.why,button:'Zobacz oferty'}};
}
function deadlineStage(canvas,{who,from,to,won,why}){
 const TAU=Math.PI*2,T=DEADLINE,rnd=seeded('okno|'+from+to),bits=bitsOf(rnd,70),A=drawCrest(from),B=drawCrest(to),[a,b]=clubColors(to),glow=clubGlow([a,b]);let back=null;
 const news=['Helikopter nad ośrodkiem treningowym','Prezesi wracają do stołu','Brakuje jednego podpisu','Sekretarka szuka pieczątki'],bad={late:'Papiery dotarły o 00:01',price:'Kluby nie dogadały ceny',medical:'Testy medyczne: jest problem'}[why];
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101a3c');g.addColorStop(1,'#04060f');q.fillStyle=g;q.fillRect(0,0,W,H);
  // A television studio: a wall of screens and a shiny floor
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){q.fillStyle=(i+j)%2?'#1b2a5e66':'#22357533';q.fillRect(W*(.02+i*.196),H*(.03+j*.2),W*.18,H*.18);}
  const l=q.createRadialGradient(W/2,H*.42,0,W/2,H*.42,W*.7);l.addColorStop(0,`rgba(${glow},.35)`);l.addColorStop(1,`rgba(${glow},0)`);q.fillStyle=l;q.fillRect(0,0,W,H);
  q.fillStyle='#0a1024';q.fillRect(0,H*.74,W,H*.26);q.fillStyle='#ffffff14';q.fillRect(0,H*.74,W,2);
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(back,0,0,W,H);const s=H/480,over=t>T.verdict,k=clamp(t/T.verdict,0,1),sec=over?(won?86280+7:86400):Math.round(blend(85260,86385,k*k*.55+k*.45)),pulse=over?0:Math.max(0,Math.sin(t*(4+k*9)));
  // The clock races towards midnight
  const cw=W*.66,ch=H*.15,cy=H*.055,red=!won&&over;x.fillStyle='#05070f';x.strokeStyle=red?'#ff4b4b':'#e0b354';x.lineWidth=2.5;x.beginPath();x.roundRect((W-cw)/2,cy,cw,ch,10);x.fill();x.stroke();
  const digits=[sec/3600%24|0,sec/60%60|0,sec%60|0].map(n=>String(n).padStart(2,'0')).join(':');x.textAlign='center';x.textBaseline='middle';x.fillStyle=red?'#ff5a5a':over?'#7dffb8':`rgba(255,214,120,${.75+pulse*.25})`;x.shadowColor=x.fillStyle;x.shadowBlur=14;fitText(x,digits,W/2,cy+ch*.55,ch*.68,cw*.86,'900 $px ui-monospace,Consolas,monospace');x.shadowBlur=0;
  // The contract travels from one club to the other
  const size=H*.17,y=H*.35,go=won?easeIn(t,.5,T.verdict-.1):Math.min(.78,easeIn(t,.5,T.verdict+1.4)),fall=!won&&over?easeIn(t,T.verdict,T.verdict+1):0;
  x.setLineDash([5,7]);x.strokeStyle='#ffffff55';x.lineWidth=2;x.beginPath();x.moveTo(W*.2+size*.5,y);x.lineTo(W*.8-size*.5,y);x.stroke();x.setLineDash([]);
  const hot=won&&over?1+Math.sin((t-T.verdict)*7)*.05:1;x.globalAlpha=won&&over?.45:1;x.drawImage(A,W*.18-size/2,y-size/2,size,size);x.globalAlpha=!won&&over?.45:1;x.drawImage(B,W*.82-size*hot/2,y-size*hot/2,size*hot,size*hot);x.globalAlpha=1;
  if(!(won&&over)){x.save();x.translate(blend(W*.31,W*.69,go),y-Math.sin(go*Math.PI)*H*.05+fall*H*.32+Math.sin(t*5)*2*(1-fall));x.rotate(-.1+Math.sin(t*3)*.06+fall*2.2);x.scale(s,s);x.fillStyle='#fffdf2';x.strokeStyle='#0008';x.lineWidth=1.5;x.beginPath();x.roundRect(-19,-25,38,50,3);x.fill();x.stroke();x.fillStyle='#8d95a5';for(let i=0;i<5;i++)x.fillRect(-13,-17+i*7,i===4?14:26,2.4);x.fillStyle='#d7263d';x.beginPath();x.arc(10,17,5,0,TAU);x.fill();x.restore();}
  // The player waits with a bag
  const feet=H*.875,joy=won?easeIn(t,T.verdict+.1,T.verdict+.6):0,sad=!won&&over?1:0,fs=s*.86;x.fillStyle='#0007';x.beginPath();x.ellipse(W/2,feet,48*fs,8*fs,0,0,TAU);x.fill();
  x.save();x.translate(W/2+W*.17,feet);x.scale(fs,fs);x.fillStyle=a;x.strokeStyle='#070b16';x.lineWidth=3;x.beginPath();x.roundRect(-30,-34,60,34,9);x.fill();x.stroke();x.fillStyle=b;x.fillRect(-30,-22,60,6);x.lineWidth=4;x.beginPath();x.arc(0,-34,13,Math.PI,0);x.stroke();x.restore();
  x.save();x.translate(W/2-W*.03,feet-142*fs-Math.abs(Math.sin(t*5))*8*joy);x.scale(fs,fs);drawFigure(x,who,{turn:1+(over?0:Math.sin(t*1.3)*.13),cheer:joy,sad});x.restore();
  // The verdict is a stamp
  if(over){const z=1+(1-easeIn(t,T.verdict,T.verdict+.25))*1.4;x.save();x.translate(W/2,H*.715);x.rotate(-.07);x.scale(z,z);x.globalAlpha=easeIn(t,T.verdict,T.verdict+.18);const text=won?'KLUBY SIĘ DOGADAŁY!':'OKNO ZAMKNIĘTE';x.font=`900 ${Math.min(30*s,W*.075)}px "Arial Black",system-ui,sans-serif`;const w=x.measureText(text).width+26;x.fillStyle=won?'#0f6a43':'#a01226';x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.roundRect(-w/2,-22*s,w,44*s,8);x.fill();x.stroke();x.fillStyle='#fff';x.fillText(text,0,1);x.restore();}
  // News ticker
  x.fillStyle='#c4152e';x.fillRect(0,H*.915,W,H*.085);x.fillStyle='#fff';x.font=`800 ${Math.max(13,H*.032)}px system-ui,sans-serif`;const line=over?(won?'Czekamy na podpis zawodnika':bad):news[Math.min(news.length-1,k*news.length|0)];x.fillText(line,W/2,H*.96,W*.94);
  if(won&&over)paintConfetti(x,bits,t-T.verdict,W,H*.9,['#ffd766',a,b]);
 };
 playScene(canvas,{setup,paint,end:T.end});
}
// ===== POWRÓT DO KORZENI: całe miasto czeka przy boisku =====
const HOME_TIMES={walk:2.8,kid:4,end:5.4};
function homeScene(){
 const h=G.homecoming,first=G.hist[0]?.y??G.year;
 return {t:'Witaj w domu',sub:`<b>${esc(h.club)}</b>. Po ${G.year-first} latach wracasz tam, gdzie wszystko się zaczęło. Najmłodszy trampkarz ma już koszulkę z Twoim nazwiskiem.`,scene:{type:'home',who:selfPerson(),club:h.club,button:'Dobrze być z powrotem'}};
}
function homeStage(canvas,{who,club}){
 const TAU=Math.PI*2,T=HOME_TIMES,[a,b]=clubColors(club),rnd=seeded('dom|'+club+who.name),bits=bitsOf(rnd,60),kid={...who,look:{...who.look,beard:'none',color:['grey','bleach'].includes(who.look.color)?'brown':who.look.color,hair:Object.hasOwn(CUTS,who.look.hair)?'short':who.look.hair}};
 const names=['Pani Krysia','Pan Heniek','Trener Zbyszek','Ola','Mietek','Basia','Wujek Leszek','Kasia'],crowd=names.map((n,i)=>guest(n+club,i%3?['#3f5c78','#c9d3df']:[a,b]));let back=null,art=[];
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('wieś|'+club),sky=q.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#3d3f86');sky.addColorStop(.55,'#f08a5a');sky.addColorStop(1,'#ffd98f');q.fillStyle=sky;q.fillRect(0,0,W,H);
  const sun=q.createRadialGradient(W*.72,H*.46,0,W*.72,H*.46,W*.5);sun.addColorStop(0,'#fff6cf');sun.addColorStop(.12,'#ffe9a3cc');sun.addColorStop(1,'#ffd98f00');q.fillStyle=sun;q.fillRect(0,0,W,H*.7);
  // Roofs, the church tower and trees against the evening sky
  q.fillStyle='#3b2a4a';for(let i=0;i<9;i++){const u=W*(i/8.4-.03),w=W*(.1+r()*.05),v=H*(.5-r()*.04);q.fillRect(u,v,w,H*.2);q.beginPath();q.moveTo(u-5,v);q.lineTo(u+w/2,v-H*.05);q.lineTo(u+w+5,v);q.fill();}
  q.fillRect(W*.2,H*.27,W*.07,H*.34);q.beginPath();q.moveTo(W*.185,H*.275);q.lineTo(W*.235,H*.15);q.lineTo(W*.285,H*.275);q.fill();
  for(let i=0;i<16;i++){q.fillStyle='#ffe08a';q.fillRect(W*r(),H*(.51+r()*.05),4,6);}
  q.fillStyle='#24462f';for(let i=0;i<14;i++){q.beginPath();q.arc(W*i/13,H*.61,H*(.035+r()*.035),0,TAU);q.fill();}
  const grass=q.createLinearGradient(0,H*.6,0,H);grass.addColorStop(0,'#4f8a3a');grass.addColorStop(1,'#2a5b2b');q.fillStyle=grass;q.fillRect(0,H*.61,W,H*.39);
  q.fillStyle='#c8a26a';q.beginPath();q.moveTo(W*.47,H*.61);q.lineTo(W*.53,H*.61);q.lineTo(W*.68,H);q.lineTo(W*.32,H);q.fill();
  // A plain wooden goal
  q.strokeStyle='#f3f1ea';q.lineWidth=4;q.strokeRect(W*.76,H*.52,W*.2,H*.12);q.lineWidth=.8;q.globalAlpha=.6;for(let i=1;i<9;i++){q.beginPath();q.moveTo(W*(.76+i*.0222),H*.52);q.lineTo(W*(.76+i*.0222),H*.64);q.stroke();}q.globalAlpha=1;
  art=crowd.map(p=>[.25,1].map(cheer=>figureSprite(p,{turn:1,cheer},ratio*H/500*.72)));
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(back,0,0,W,H);const s=H/500;
  // The banner hangs between two poles
  const by=H*.2,bh=H*.12;x.strokeStyle='#4a3626';x.lineWidth=6;for(const u of [.07,.93]){x.beginPath();x.moveTo(W*u,by-8);x.lineTo(W*u,H*.72);x.stroke();}
  x.fillStyle=a;x.strokeStyle=b;x.lineWidth=3;x.beginPath();for(let i=0;i<=20;i++){const u=W*(.07+i*.043),v=by+Math.sin(i*.6+t*2.4)*3+Math.sin(i/20*Math.PI)*8;i?x.lineTo(u,v):x.moveTo(u,v);}for(let i=20;i>=0;i--)x.lineTo(W*(.07+i*.043),by+bh+Math.sin(i*.6+t*2.4)*3+Math.sin(i/20*Math.PI)*8);x.closePath();x.fill();x.stroke();
  x.fillStyle=isLight(a)?'#10182b':'#fff';x.textAlign='center';x.textBaseline='middle';fitText(x,'WITAJ W DOMU, '+who.surname+'!',W/2,by+bh*.5+7,bh*.5,W*.78,'900 $px "Arial Black",system-ui,sans-serif');
  art.forEach((p,i)=>{const side=i%2?1:-1,row=i>>1,u=W/2+side*W*(.44-row*.055),feet=H*(.93-row*.07),joy=t>T.walk*.6?1:0;putSprite(x,p[joy&&Math.sin(t*6+i*1.9)>-.3?1:0],u,feet-Math.abs(Math.sin(t*5+i))*5*joy,s*(.72-row*.06));});
  const near=easeIn(t,0,T.walk),scale=blend(.24,.92,near)*s,feet=blend(H*.645,H*.955,near),walk=t<T.walk?.8:0,joy=easeIn(t,T.kid,T.kid+.5);
  const draw=(p,u,v,k,pose)=>{x.fillStyle='#0005';x.beginPath();x.ellipse(u,v,44*k,8*k,0,0,TAU);x.fill();x.save();x.translate(u,v-142*k);x.scale(k,k);drawFigure(x,p,pose);x.restore();};
  draw(who,W*blend(.5,.42,easeIn(t,T.walk-.6,T.walk+.4)),feet,scale,{turn:1-.13*easeIn(t,T.walk,T.kid),walk,step:t*1.5,cheer:joy});
  // A child in the shirt with the same name runs up and stops with the back to us
  const run=easeIn(t,T.walk-.5,T.kid);if(run>0){const u=blend(W*1.12,W*.67,run);draw(kid,u,H*.975,s*.56,{turn:run<1?.42:0,walk:run<1?1:0,step:t*2.6,cheer:joy});if(run<1||!joy)drawBall(x,u-W*.075,H*.955-Math.abs(Math.sin(t*7))*8*(run<1?1:0),H*.02,false);else drawBall(x,W*.56,H*.945,H*.02,false);}
  if(joy)paintConfetti(x,bits,t-T.kid,W,H,['#ffd766',a,b]);
 };
 playScene(canvas,{setup,paint,end:T.end});
}
const homeTime=()=>UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&!!G?.p&&homeOpen(G);
function homeWindow(){
 return `<div class=ov data-keep=home><div class="bx homeBox"><div class=big aria-hidden=true>❤️</div><h2>Co dajesz swojemu klubowi?</h2><p>${esc(G.homecoming.club)} nie wierzy, że naprawdę wróciłeś. Taki gest zapamiętają na zawsze.</p>
 <div class=pathPick>${homeGifts(G).map(([id,name,note])=>`<button data-a=homegift data-k=${id}><span><b>${name}</b><small>${note}</small></span></button>`).join('')}</div></div></div>`;
}
function homeCard(h){
 if(!h?.gift)return '';
 const text=h.gift==='wage'?'Cały sezon grałeś za darmo. Na rynku mówią o tym do dziś.':h.gift==='pitch'?'Na boisku Twojego imienia trenuje już trzecia grupa dzieciaków.':h.won?'Obiecałeś '+h.goal.text+' i słowa dotrzymałeś.':'Obiecałeś '+h.goal.text+'. Tym razem się nie udało, ale nikt nie żałuje Twojego powrotu.';
 return `<div class="card homeCard"><h3>❤️ Powrót do domu · ${esc(h.club)}</h3><p>${text}</p>${h.fans?`<p class="${h.fans>0?'pl':'mi'}">Kibice ${h.fans>0?'+':''}${h.fans.toLocaleString('pl-PL')}</p>`:''}</div>`;
}

// ===== WŁASNA CIESZYNKA =====
// Three moves in a row. Arms are given for one side, outward and up, so the same numbers work on both.
const ARMS={down:[[41,-6,3],[39,25,-4]],up:[[56,-66,-4],[49,-108,-6]],wide:[[62,-38,0],[92,-46,0]],back:[[53,-10,10],[68,16,16]],high:[[58,-54,0],[86,-78,0]],hip:[[60,-6,2],[34,18,-8]],ear:[[56,-46,-4],[25,-76,-8]],hush:[[42,-26,-20],[2,-61,-32]],heart:[[54,-74,-4],[9,-112,-8]],cradle:[[37,0,-18],[2,8,-32]],bowOut:[[64,-44,0],[98,-54,0]],bowIn:[[58,-50,0],[24,-52,-22]],thumb:[[56,-30,6],[24,-26,18]],boxUp:[[60,-36,0],[60,-74,0]],boxDown:[[60,-34,0],[60,4,0]],crown:[[50,-72,-6],[17,-92,-12]]};
// id: [name, seconds, pose(q, t)], where q runs from 0 to 1 within the move.
const FEST_MOVES={
 cheer:['Ręce w górę',1.1,(q,t)=>({arms:[ARMS.up,ARMS.up],dy:Math.abs(Math.sin(t*7))*7})],
 plane:['Samolot',1.5,(q,t)=>({arms:[ARMS.wide,ARMS.wide],dx:Math.sin(q*Math.PI*2)*62,rot:Math.cos(q*Math.PI*2)*.2,walk:1,step:t*2})],
 spin:['Wyskok z obrotem',1.6,q=>{const up=clamp(q/.55,0,1),land=q>.55;return {turn:1+2*easeIn(up,0,1),arms:land?[ARMS.back,ARMS.back]:[ARMS.up,ARMS.up],dy:Math.sin(up*Math.PI)*36};}],
 slide:['Ślizg na kolanach',1.6,q=>({kneel:easeIn(q,0,.18),dx:blend(-85,55,1-Math.pow(1-q,2)),arms:[ARMS.high,ARMS.high],rot:-.12*(1-q),grass:q<.75?1:0})],
 flip:['Salto',1.3,q=>{const k=clamp((q-.1)/.7,0,1);return {rot:k*Math.PI*2,dy:Math.sin(k*Math.PI)*88,arms:k>0&&k<1?[ARMS.cradle,ARMS.cradle]:[ARMS.high,ARMS.high]};}],
 ears:['Nic nie słyszę',1.3,(q,t)=>({arms:[ARMS.ear,ARMS.hip],rot:.1+Math.sin(t*5)*.05,turn:.93})],
 hush:['Cicho sza',1.2,(q,t)=>({arms:[ARMS.hush,ARMS.hip],rot:Math.sin(t*3)*.03})],
 heart:['Serce',1.4,(q,t)=>({arms:[ARMS.heart,ARMS.heart],dy:Math.abs(Math.sin(t*4))*4,heart:easeIn(q,.2,.45)})],
 cradle:['Kołyska',1.5,(q,t)=>({arms:[ARMS.cradle,ARMS.cradle],rot:Math.sin(t*4.4)*.13,dx:Math.sin(t*4.4)*9})],
 bow:['Łucznik',1.4,q=>({arms:[ARMS.bowOut,q<.55?ARMS.bowIn:ARMS.high],arrow:clamp((q-.55)/.45,0,1)})],
 robot:['Robot',1.5,(q,t)=>{const k=Math.floor(t*3.4)%4;return {arms:k%2?[ARMS.boxUp,ARMS.boxDown]:[ARMS.boxDown,ARMS.boxUp],turn:k<2?1:.86,rot:(k%2?1:-1)*.04};}],
 name:['Patrz na nazwisko',1.6,q=>({turn:1-easeIn(q,0,.25)+easeIn(q,.85,1),arms:[ARMS.thumb,ARMS.thumb]})],
 dance:['Taniec',1.5,(q,t)=>({arms:Math.sin(t*8)>0?[ARMS.up,ARMS.hip]:[ARMS.hip,ARMS.up],dx:Math.sin(t*8)*16,rot:Math.sin(t*8)*.1,walk:.5,step:t*1.3})],
 crown:['Korona',1.5,q=>({arms:q<.6?[ARMS.crown,ARMS.crown]:[ARMS.hip,ARMS.hip],crown:blend(-58,0,easeIn(q,.05,.5))})]
};
const FEST_FIRST=['plane','cheer','cheer'],festLocked=id=>id==='crown'&&!(G?.p?.balls>0);
function cleanFest(f){
 if(!f||!Array.isArray(f.m)||f.m.length!==3||!f.m.every(id=>typeof id==='string'&&Object.hasOwn(FEST_MOVES,id)))return null;
 return {m:[...f.m],n:typeof f.n==='string'?f.n.trim().slice(0,20):''};
}
// A new career starts with the celebration made last time on this device. Nothing is shown until one is made.
function myFest(){
 let saved=cleanFest(G?.fest);if(!saved)try{saved=cleanFest(JSON.parse(readPref('-cieszynka','null')));}catch{}
 if(saved)saved.m=saved.m.map(id=>festLocked(id)?'cheer':id);
 return saved;
}
const festTime=f=>f.m.reduce((n,id)=>n+FEST_MOVES[id][1],0);
function paintFest(x,who,f,t,u,ground,s){
 let i=0,q=t;while(i<2&&q>=FEST_MOVES[f.m[i]][1])q-=FEST_MOVES[f.m[i++]][1];
 const [,long,make]=FEST_MOVES[f.m[i]],k=clamp(q/long,0,1),p=make(k,t),mix=easeIn(q,0,.2);
 const before=i?FEST_MOVES[f.m[i-1]][2](1,t).arms:[ARMS.down,ARMS.down];
 const arms=p.arms.map((a,side)=>a.map((point,j)=>point.map((v,n)=>blend(before[side][j][n],v,mix)))),dx=(p.dx||0)*s,dy=(p.dy||0)*s;
 x.fillStyle='#0006';x.beginPath();x.ellipse(u+dx,ground,46*s*(1-dy/(240*s)),8*s,0,0,7);x.fill();
 if(p.grass){x.fillStyle='#7ed08c';for(let g=0;g<9;g++){const a=(g*.37+t*3)%1;x.globalAlpha=1-a;x.fillRect(u+dx-(30+a*46)*s,ground-(2+Math.sin(a*Math.PI)*(10+g*3))*s,4*s,2*s);}x.globalAlpha=1;}
 x.save();x.translate(u+dx,ground-52*s-dy);x.rotate(p.rot||0);x.scale(s,s);x.translate(0,-90+(p.kneel||0)*36);
 drawFigure(x,who,{turn:p.turn??1,arms,kneel:p.kneel||0,walk:p.walk||0,step:p.step||0});
 if(p.crown!=null){x.translate(0,headTop(who)+p.crown);drawCrown(x);}
 x.restore();
 if(p.heart){x.save();x.translate(u+dx,ground-(262+Math.sin(t*5)*4)*s);x.scale(s*1.5*p.heart,s*1.5*p.heart);x.fillStyle='#ff3b5c';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.moveTo(0,14);x.bezierCurveTo(-30,-6,-14,-26,0,-10);x.bezierCurveTo(14,-26,30,-6,0,14);x.fill();x.stroke();x.restore();}
 if(p.arrow>0&&p.arrow<1){x.save();x.translate(u+(98+p.arrow*320)*s,ground-(196+p.arrow*30)*s);x.scale(s,s);x.strokeStyle=x.fillStyle='#ffe08a';x.lineWidth=4;x.beginPath();x.moveTo(-34,0);x.lineTo(14,0);x.stroke();x.beginPath();x.moveTo(24,0);x.lineTo(8,-8);x.lineTo(8,8);x.fill();x.restore();}
}
// The preview while composing: floodlights, the stand in club colours and flashes.
function festStage(canvas,who,fest){
 const TAU=Math.PI*2,glow=clubGlow(who.kit.colors),long=festTime(fest),line=.68;let back=null;
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('kibice|'+who.club),sky=q.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#070d20');sky.addColorStop(1,'#122447');q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(let i=0;i<1300;i++){const v=r();q.fillStyle=r()<.45?`rgba(${glow},${.35+r()*.5})`:`rgba(235,238,248,${.12+r()*.34})`;q.beginPath();q.arc(r()*W,H*(.1+v*(line-.12)),1.4+v*2.3,0,TAU);q.fill();}
  for(const u of [.1,.5,.9]){const g=q.createRadialGradient(W*u,H*.05,0,W*u,H*.05,W*.34);g.addColorStop(0,'#fffbe0cc');g.addColorStop(1,'#fffbe000');q.fillStyle=g;q.fillRect(0,0,W,H*.6);}
  const grass=q.createLinearGradient(0,H*line,0,H);grass.addColorStop(0,'#1b6b42');grass.addColorStop(1,'#37a666');q.fillStyle=grass;q.fillRect(0,H*line,W,H*(1-line));for(let i=0;i<5;i++){q.fillStyle='#ffffff10';q.fillRect(0,H*(line+.02+i*.08),W,H*.035);}
  q.fillStyle='#ffffffb0';q.fillRect(0,H*(line+.04),W,2);
 };
 const paint=(x,time,W,H)=>{
  const t=time%(long+.5),s=Math.min(H,W)/330;x.drawImage(back,0,0,W,H);
  for(let i=0;i<9;i++){const f=Math.max(0,Math.sin(time*3.1+i*2.4)-.93)*14;if(f){x.fillStyle=`rgba(255,255,245,${Math.min(1,f)})`;x.beginPath();x.arc(W*((i*.137+.06)%1),H*(.16+(i*.29)%.44),3,0,TAU);x.fill();}}
  paintFest(x,who,fest,Math.min(t,long-.01),W/2,H*.93,s);
 };
 playScene(canvas,{setup,paint,end:1e9});
}
function festCard(){
 const f=myFest();
 return `<section class="card festCard"><h3>Moja cieszynka</h3>${f?`<div class=festRow><img src="${festPicture(f.m[0])}" alt=""><div>${f.n?`<b>„${esc(f.n)}”</b>`:''}<ol>${f.m.map(id=>`<li>${FEST_MOVES[id][0]}</li>`).join('')}</ol><button class="btn s" data-a=fest>Zmień</button></div></div>`:'<p>Ułóż własną z trzech ruchów. Zdjęcia z niej trafią do gazety.</p><button class="btn s" data-a=fest>Ułóż cieszynkę</button>'}</section>`;
}
// One frame of a move, caught by a photographer.
function festPicture(id,who=selfPerson()){
 return memoryImage(['cieszynka',id,who.name,lookKey(who)].join('|'),150,190,2,x=>{const bg=x.createLinearGradient(0,0,0,190);bg.addColorStop(0,'#5f93cf');bg.addColorStop(.72,'#cfe0ee');bg.addColorStop(.73,'#3f9d68');bg.addColorStop(1,'#2b8f59');x.fillStyle=bg;x.fillRect(0,0,150,190);paintFest(x,who,{m:[id,id,id]},FEST_MOVES[id][1]*.42,75,178,.6);},'image/jpeg');
}
// Only the newspaper prints it, and only when there was something to celebrate: goals, or clean sheets at the back.
const festEarned=(pos,h)=>h.g>0||['GK','DEF'].includes(pos)&&(h.clean||0)>0;
function festPress(x){
 if(x.sad||!festEarned(x.p.pos,x.h))return null;
 const fest=x.p.you?myFest():cleanFest(x.p.fest);
 return fest&&{fest,who:person(x.p.name,{you:!!x.p.you,pos:x.p.pos,club:x.h.club,...(x.p.you?{year:x.h.year}:{num:x.p.num})})};
}
function festStrip(v){
 return v?`<figure class=festStrip><div>${v.fest.m.map(id=>`<img src="${festPicture(id,v.who)}" alt="${FEST_MOVES[id][0]}">`).join('')}</div><figcaption>${v.fest.n?`Cieszynka „${esc(v.fest.n)}”`:'Cieszynka sezonu'}: ${v.fest.m.map(id=>FEST_MOVES[id][0].toLowerCase()).join(', ')}. Tak świętuje ${esc(v.who.name)}.</figcaption></figure>`:'';
}
function openFest(){
 if(document.querySelector('.festWindow'))return;
 const f=myFest()||{m:[...FEST_FIRST],n:''};let slot=0;
 const moves=()=>`<div class=festSlots>${f.m.map((id,i)=>`<button data-fest=slot data-i=${i} aria-pressed=${i===slot}><small>${i+1}. ruch</small><b>${FEST_MOVES[id][0]}</b></button>`).join('')}</div>
  <div class=festMoves>${Object.entries(FEST_MOVES).map(([id,[name]])=>`<button data-fest=move data-k=${id} aria-pressed=${f.m[slot]===id} ${festLocked(id)?'disabled':''}>${name}${festLocked(id)?'<small>po Złotej Piłce</small>':''}</button>`).join('')}</div>`;
 const el=bodyWindow('festWindow',`<div class=bx role=dialog aria-modal=true aria-label="Moja cieszynka"><h2>Moja cieszynka</h2><div class=festView></div><div class=festPick>${moves()}</div>
  <label>Nazwa<input name=fest maxlength=20 value="${esc(f.n)}" placeholder="np. Lot orła" autocomplete=off></label><p class=mut>Zdjęcia cieszynki wydrukuje gazeta: po sezonie i po wygranym wielkim meczu.</p><button class=btn data-fest=save>Zapisz</button><button class="btn s" data-set=close>Anuluj</button></div>`);
 const play=()=>{const box=el.querySelector('.festView');box.innerHTML='<canvas role=img aria-label="Podgląd cieszynki"></canvas>';festStage(box.firstChild,selfPerson(),{m:[...f.m]});};play();
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-fest]');if(!b)return;const kind=b.dataset.fest;
  if(kind==='save'){f.n=el.querySelector('input').value;G.fest=cleanFest(f);writePref('-cieszynka',JSON.stringify(G.fest));save();mpPublish();el.querySelector('[data-set=close]').click();render();return;}
  if(kind==='slot')slot=+b.dataset.i;
  if(kind==='move'){f.m[slot]=b.dataset.k;slot=(slot+1)%3;play();}
  el.querySelector('.festPick').innerHTML=moves();el.querySelector(kind==='slot'?`[data-i="${slot}"]`:`[data-k="${b.dataset.k}"]`)?.focus({preventScroll:true});
 });
}

// ===== KONFERENCJA PRASOWA: najwyżej raz na sezon, przed najważniejszym meczem =====
const PRESS={
 final:[
  ['{rywal} to faworyt?',['calm','Szanujemy ich, ale puchar jeszcze nie ma właściciela.'],['bold','Faworyta poznacie po ostatnim gwizdku. To my.'],['funny','Zapytam ich, kiedy będę podnosić puchar.']],
  ['Jak wyglądała ostatnia noc przed finałem?',['calm','Spokojnie. Kolacja, analiza, sen.'],['bold','Śnił mi się puchar. Jutro sprawdzę, czy pasuje do gabloty.'],['funny','Współlokator chrapie w rytmie hymnu.']],
  ['Co powiesz drużynie w szatni?',['calm','Każdy robi swoje i pomaga temu obok.'],['bold','Że bez pucharu nie wracamy.'],['funny','Że autokar jest zapłacony tylko w jedną stronę.']],
  ['Czy presja Cię nie zje?',['calm','Presja to przywilej. Kiedyś o niej marzyłem.'],['bold','Presję ma ten, kto będzie mnie krył.'],['funny','Jem trzy obiady dziennie. To ja zjem presję.']]
 ],
 derby:[
  ['{derby}. Ile znaczy ten mecz?',['calm','Trzy punkty i spokój w mieście. To bardzo dużo.'],['bold','Wszystko. I wygramy.'],['funny','Mój fryzjer kibicuje im. Sami rozumiecie.']],
  ['Kibice pytają, czy zagrasz ostro.',['calm','Zagram uczciwie i do końca.'],['bold','Niech lepiej zapytają o to rywali.'],['funny','Ostre to są tylko kebaby po meczu.']],
  ['Co sądzisz o rywalu? Jutro {rywal}.',['calm','Mają klasę. My też.'],['bold','Jutro będą nas oglądać z bliska. Głównie plecy.'],['funny','Ładne mają koszulki. Szkoda, że się ubrudzą.']],
  ['Pamiętasz swoje pierwsze derby w telewizji?',['calm','Tak. Dlatego wiem, ile to znaczy dla ludzi.'],['bold','Jutrzejsze zapamięta całe miasto. Przeze mnie.'],['funny','Tata krzyczał tak, że sąsiad nie musiał włączać telewizora.']]
 ],
 any:[
  ['Wasz trener nic nam nie zdradził. Zdradzisz Ty?',['calm','Nie. Przepraszam, umowa to umowa.'],['bold','Proszę bardzo: atakujemy od pierwszej minuty.'],['funny','Wyjdzie nas jedenastu. Tyle mogę powiedzieć.']],
  ['Rywale mówią, że wiedzą, jak Cię zatrzymać.',['calm','Zobaczymy na boisku.'],['bold','Wielu wiedziało. Zapytajcie, jak im poszło.'],['funny','Schowali mi buty? To jedyny sposób.']],
  ['Jaki wynik obstawiasz?',['calm','Taki, po którym kibice pójdą do domu z uśmiechem.'],['bold','Nasza wygrana. Możecie to wydrukować.'],['funny','Moja mama obstawia 7:0. Od dziesięciu lat.']],
  ['Czy to mecz Twojego życia?',['calm','Każdy mecz traktuję jak ostatni.'],['bold','To mecz życia dla nich. Dla mnie kolejny do wygrania.'],['funny','Zapytajcie po nim. Teraz liczę na obiad.']],
  ['Ostatnie słowo do kibiców?',['calm','Bądźcie z nami do końca. My z Wami będziemy.'],['bold','Szykujcie głos na świętowanie.'],['funny','Weźcie coś na gardło. I zajmijcie mi miejsce do parkowania.']]
 ]
};
// Before the match starts. Nobody who already waits in the room is kept waiting.
function offerPress(i){
 const S=G.S,m=S.m[i];if(pressMatch(G,S)!==i||G.wcode&&UI.starts?.[mkey(m)])return false;
 const kind=bigFinal(m)?'final':'derby';
 (S.press??={})[i]={tones:[],texts:[]};G.pressYear=S.year;
 const fill=q=>[q[0].replace('{rywal}',m.opp).replace('{derby}',derbyName(m)),...q.slice(1)];
 UI.celeb.push({press:{i,kind,qs:[fill(pick(PRESS[kind])),fill(pick(PRESS.any))],title:kind==='final'?m.label.replace(' — ',' · '):derbyName(m)}});save();return true;
}
function answerPress(n){
 const v=UI.celeb[0]?.press,rec=v&&G.S?.press?.[v.i],a=rec&&v.qs[rec.tones.length]?.[1+n];if(!a)return;
 rec.tones.push(a[0]);rec.texts.push(a[1]);
 if(rec.tones.length===2){G.quote={y:G.S.year,text:a[1]};mpEmit('na konferencji ('+v.title+'): „'+rec.texts[0]+'” 🎤');}
 save();
}
function pressPhoto(v){
 const m=G.S.m[v.i],who=person(G.p.name,{you:true,club:m.me});
 return memoryImage(['konferencja',G.S.year,v.i,who.name,lookKey(who)].join('|'),360,220,2,x=>{
  const [a,b]=clubColors(m.me),rnd=seeded('konf|'+m.me+m.opp),W=360,H=220,A=drawCrest(m.me),B=drawCrest(m.opp);
  x.fillStyle='#eef1f6';x.fillRect(0,0,W,H);for(let r=0;r<5;r++)for(let c=0;c<9;c++)x.drawImage((r+c)%2?A:B,c*44-12+(r%2)*22,r*40-6,26,26);
  const shade=x.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#0a122800');shade.addColorStop(1,'#0a1228bb');x.fillStyle=shade;x.fillRect(0,0,W,H);
  x.save();x.translate(180,112);x.scale(.92,.92);drawFigure(x,who,{turn:1});x.restore();
  // The table with microphones
  x.fillStyle=a;x.fillRect(0,150,W,70);x.fillStyle=b;x.fillRect(0,150,W,5);x.fillStyle='#10182b';x.fillRect(110,157,140,20);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';fitText(x,who.name.toUpperCase(),180,168,15,130,'800 $px system-ui,sans-serif');
  for(let i=0;i<6;i++){const u=118+i*25,h=14+rnd()*12,to=u+(180-u)*.25;x.strokeStyle='#0b1020';x.lineWidth=3;x.beginPath();x.moveTo(u,152);x.lineTo(to,152-h);x.stroke();x.fillStyle=['#e23b3b','#1f8fe0','#f0b429','#22a565','#8a4be0','#15161c'][i];x.beginPath();x.roundRect(to-6,140-h,12,15,4);x.fill();}
  // Reporters from the back
  for(let i=0;i<7;i++){const u=20+i*53+rnd()*10,h=11+rnd()*8;x.fillStyle='#070c18';x.beginPath();x.arc(u,H-h,12,0,7);x.fill();x.beginPath();x.roundRect(u-21,H-h+10,42,50,14);x.fill();if(i%2===0&&i!==4){x.fillRect(u+13,H-h-15,15,22);x.fillStyle='#8fc7ff';x.fillRect(u+15,H-h-13,11,17);}}
 },'image/jpeg');
}
function pressWindow(c){
 const v=c.press,rec=G.S?.press?.[v.i]||{tones:[],texts:[]},n=rec.tones.length,q=v.qs[n];
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}-${n}"><div class="bx interview pressBox"><div class=pressRoom><img src="${pressPhoto(v)}" alt=""><i></i><i></i><i></i></div>
 <small>Konferencja przed meczem · ${esc(v.title)}</small>
 ${q?`<h2>${esc(q[0])}</h2><div class=answers>${q.slice(1).map(([,text],i)=>`<button data-a=press data-i=${i}>${esc(text)}</button>`).join('')}</div>${n?'':'<button class="btn s" data-a=cel>Bez komentarza</button>'}`
 :`<blockquote>${rec.texts.map(t=>'„'+esc(t)+'”').join('<br>')}</blockquote><p>Jutro to będzie w każdej gazecie. Teraz trzeba wyjść na boisko.</p><button class=btn data-a=cel>Na mecz</button>`}</div></div>`;
}
// After the whistle the papers compare the words with the score.
function pressResult(m){
 const S=G.S,rec=S?.press?.[S.m.indexOf(m)],done=rec&&settlePress(G,S,m,rec,matchResult(m));if(!done)return false;
 const fest=done.done==='win'&&festEarned(G.p.pos,{g:m.g,clean:+!!m.cs})?myFest():null;
 UI.celeb.push({pressEnd:{...done,fest,club:m.me,score:`${m.me} ${m.gf}:${m.ga} ${m.opp}`}});save();return true;
}
function pressEndWindow(c){
 const v=c.pressEnd,bold=v.tones.indexOf('bold'),funny=v.tones.indexOf('funny'),text=v.texts[bold>=0?bold:funny>=0?funny:0],win=v.done==='win';
 const title=v.done==='draw'?'Bez zwycięzcy i bez wstydu':bold>=0?win?'Słowa zamienione w czyny':'Dużo słów, mało goli':funny>=0?win?'Śmieje się ostatni':'Dziś nikomu nie do śmiechu':win?'Klasa przed meczem i po nim':'Przegrać też trzeba umieć';
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage"><header>Piłkarski Kurier</header><small>${esc(v.score)}</small><h2>${title}</h2>${festStrip(v.fest&&{fest:v.fest,who:selfPerson(v.club)})}<p>„${esc(text)}”</p>
 <p>${v.fans?`Kibice: <b>${v.fans>0?'+':'−'}${Math.abs(v.fans).toLocaleString('pl-PL')}</b>`:'Kibice szybko o tym zapomną.'}${v.pts?`<br>Szatnia za Tobą: <b>+${v.pts} pkt rozwoju</b>`:''}</p><button class=btn data-a=cel>Do szatni</button></div></div>`;
}

// ===== NAGONKA: gazety przed ostatnim mundialem albo Euro =====
const BUZZ_WORDS={bold:['„Przywiozę ten puchar. Możecie to wydrukować.”','Obiecaj złoto','Złoto da najwięcej kibiców. Porażka najwięcej zabierze.'],calm:['„Gram dla Polski, nie dla gazet.”','Odpowiedz spokojnie','Małe ryzyko, mniejsza nagroda.'],silent:['Ani słowa. Odpowiedź będzie na boisku.','Milcz','Dziennikarze tego nie lubią. Kibice czekają na wynik.']};
const buzzCup=b=>b.wc?{one:'mundial',no:'mundialu',on:'mundialem',name:'Mundial'}:{one:'Euro',no:'Euro',on:'Euro',name:'Euro'};
// Headlines use what has really happened in this career.
function buzzPapers(b){
 const P=G.p,T=buzzCup(b),r=seeded('nagonka|'+P.name+b.name),one=list=>list[Math.floor(r()*list.length)],lost=(G.hist||[]).filter(h=>h.fin?.includes(b.wc?'world':'euro')).length,other=(G.cab||[]).some(c=>tournamentWins(!b.wc).test(c.t)),balls=P.balls||0,name=P.name,caps=Math.max(0,(P.caps||0)-(G.S?.caps||0));
 const main=b.again?one(['Znowu „ostatni” '+T.one+'?','Ile jeszcze ostatnich szans?']):lost?one(['Finał był blisko. Drugi raz nie będzie','Srebro to nie złoto']):balls?balls+' '+counted(balls,'Złote Piłki')+', zero '+(b.wc?'mundiali':'Euro'):other?(b.wc?'Euro ma. A gdzie mundial?':'Mundial ma. A gdzie Euro?'):one(['Tyle lat i pusta gablota','Wielkie nazwisko, zero '+(b.wc?'mundiali':'Euro')]);
 return [
  {css:'loud',paper:'SUPER GAZETA',title:main,text:one(['Kraj czeka od lat. Cierpliwość się skończyła.','Dziś pytamy głośno o to, o czym wszyscy szepczą.'])},
  {css:'grave',paper:'Piłkarski Kurier',title:b.age+' lat. '+one(['Czy to nie czas na młodszych?','Czy nogi jeszcze nadążą za głową?']),text:b.last?'To ostatni '+T.one+' w tej karierze. Następnego nie będzie.':'Za cztery lata może już zabraknąć sił. '+(caps?caps+' '+counted(caps,'mecze')+' w kadrze i wciąż bez tego złota.':'')},
  {css:'web',paper:'Sonda portalu',title:name+' wygra '+T.one+'?',no:58+Math.floor(r()*24)}
 ];
}
const buzzFans=b=>{const r=seeded('komentarze|'+G.p.name+b.name),all=['Bez tego pucharu nie ma legendy.','Zostawcie to nazwisko w spokoju!','Mój dziadek też już nie biega do autobusu.','Jeszcze będziecie przepraszać.','Najlepsi wygrywają '+buzzCup(b).one+'. Koniec tematu.','Ja wierzę. Cała klatka schodowa wierzy.'];return all.map(t=>[r(),t]).sort((p,q)=>p[0]-q[0]).slice(0,1).map(p=>p[1]);};
function offerBuzz(i){
 const S=G.S;if(buzzMatch(G,S)!==i||G.wcode&&UI.starts?.[mkey(S.m[i])])return false;
 UI.celeb.push({buzz:startBuzz(G,S)});save();return true;
}
function answerBuzz(k){
 const b=G.S?.buzz;if(!UI.celeb[0]?.buzz||!b||b.tone||b.done||!Object.hasOwn(BUZZ_WORDS,k))return;
 b.tone=k;if(k!=='silent')G.quote={y:G.S.year,text:BUZZ_WORDS[k][0].replace(/[„”]/g,'')};
 mpEmit(k==='silent'?'nie odpowiada gazetom przed turniejem 🤐':'odpowiada gazetom przed turniejem: '+BUZZ_WORDS[k][0]+' 📰');save();
}
function buzzPhoto(b){
 const who=lookIn(G.S?.year??G.year,'Polska');
 return memoryImage(['nagonka',b.name,who.name,lookKey(who)].join('|'),360,180,2,x=>{
  const r=seeded('flesze|'+b.name+who.name);nightSky(x,'#141a28','#2b3448','#0b0f18');for(const [u,v,z] of [[40,50,70],[320,40,90],[262,120,44],[96,132,40]])beam(x,u,v,z,'#ffffff','66');
  x.save();x.translate(180,166);x.scale(1.28,1.28);drawFigure(x,who,{turn:.93,sad:1,nod:.5});x.restore();
  // Cameras and microphones from every side
  for(const [u,v,w] of [[24,150,-.2],[74,172,.1],[292,170,-.1],[338,146,.25]]){x.save();x.translate(u,v);x.rotate(w);x.fillStyle='#05070c';x.beginPath();x.roundRect(-24,-17,48,34,6);x.fill();x.fillStyle='#1c2436';x.beginPath();x.arc(0,0,13,0,7);x.fill();x.fillStyle='#5c7dae';x.beginPath();x.arc(-3,-3,5,0,7);x.fill();x.restore();}
  for(let i=0;i<7;i++){const u=106+i*25,v=146+r()*14+Math.abs(i-3)*3,to=180+(u-180)*.55;x.strokeStyle='#05070c';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(u,190);x.lineTo(to,v);x.stroke();x.fillStyle=['#e23b3b','#1f8fe0','#f0b429','#22a565','#8a4be0','#f4f6f8','#15161c'][i];x.beginPath();x.roundRect(to-7,v-13,14,18,5);x.fill();}
 },'image/jpeg');
}
function buzzWindow(c){
 const b=G.S?.buzz||c.buzz,T=buzzCup(b),[loud,grave,web]=buzzPapers(b);
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}-${b.tone||''}"><div class="bx buzzBox"><div class="pressRoom buzzRoom"><img src="${buzzPhoto(b)}" alt=""><i></i><i></i><i></i></div>
 <h2>${b.again?'Media znowu to samo':'Nagonka w mediach'}</h2>
 ${b.tone?`<blockquote>${esc(BUZZ_WORDS[b.tone][0])}</blockquote><p>Jutro przeczyta to cały kraj. Teraz liczy się tylko turniej.</p><button class=btn data-a=cel>Jadę na ${T.one}</button>`
 :`<p class=buzzWhy>${b.last?'To Twój ostatni '+T.one+(b.again?'. Tym razem naprawdę.':'.'):'To może być Twój ostatni '+T.one+'.'} Tego pucharu jeszcze nie masz.</p>
 <div class=buzzWall><article class=loud><small>${loud.paper}</small><b>${esc(loud.title)}</b><span>${esc(loud.text)}</span></article><article class=grave><small>${grave.paper}</small><b>${esc(grave.title)}</b><span>${esc(grave.text)}</span></article>
 <article class=web><small>${web.paper}</small><b>${esc(web.title)}</b><div class=buzzPoll><i style="width:${web.no}%"></i><em>Nie ${web.no}%</em><em>Tak ${100-web.no}%</em></div>${buzzFans(b).map(t=>`<q>${esc(t)}</q>`).join('')}</article></div>
 <div class="answers buzzAnswers">${Object.entries(BUZZ_WORDS).map(([k,[say,label,hint]])=>`<button data-a=buzz data-k=${k}><b>${label}</b><span>${say}</span><small>${hint}</small></button>`).join('')}</div>`}</div></div>`;
}
function buzzEndWindow(c){
 const b=c.buzzEnd,T=buzzCup(b),name=G.p.name,won=b.done==='won',silver=b.done==='final';
 const title=won?'Przepraszamy!':silver?'Jeden krok od złota':b.tone==='bold'?'Obietnica bez pokrycia':'A nie mówiliśmy?';
 const text=won?'Ta redakcja pisała, że już za późno. '+name+' wraca ze złotem i nie musi nic dodawać.':silver?'Do pucharu zabrakło jednego meczu. Nawet najostrzejsi krytycy wstali z miejsc.':'Koniec turnieju: '+(b.stage==='odpadasz w grupie'?'faza grupowa':String(b.stage).toLowerCase())+'. '+(b.last?'Następnej szansy już nie będzie.':'Gazety mają używanie, ale ostatnie słowo jeszcze nie padło.');
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx nickPage"><header>Piłkarski Kurier</header><small>${esc(T.name+' '+(/\d{4}/.exec(b.name)||[''])[0])}</small><h2>${title}</h2><p>${esc(text)}</p>
 <p>${b.tone==='silent'?'Przed turniejem nie padło ani jedno słowo.':esc(BUZZ_WORDS[b.tone][0])}</p>${b.fans?`<p>Kibice: <b>${b.fans>0?'+':'−'}${Math.abs(b.fans).toLocaleString('pl-PL')}</b></p>`:''}<button class=btn data-a=cel>${won?'Do gabloty z tym':'Dalej'}</button></div></div>`;
}

// ===== POPISOWE ZAGRANIE, STAŻ, KLĄTWA I TAJNE ZADANIA =====
const winId=c=>c._id??=Math.random().toString(36).slice(2),fansText=n=>`<p>Kibice: <b>${n>0?'+':'−'}${Math.abs(n).toLocaleString('pl-PL')}</b></p>`;
const sigName=()=>surnameOf(G.p.name),sigLabel=()=>G.sig?.lvl>=5?sigName():sigMove(G)?.[1].toLowerCase()||'';
const sigNote=m=>m.sig&&sigMove(G)?` <span class=sigNote>✨ ${esc(sigLabel())}${m.sig>1?' ×'+m.sig:''}</span>`:'';
const sigBar=s=>{const from=SIG_NEED[s.lvl-1]||0,done=s.lvl>=5?100:Math.max(4,Math.min(100,(s.n-from)/(SIG_NEED[s.lvl]-from)*100));return `<div class=sigBar role=img aria-label="Poziom ${s.lvl} z 5">${[0,1,2,3,4].map(i=>`<i><u style="width:${i<s.lvl?100:i===s.lvl?done:0}%"></u></i>`).join('')}</div>`;};
function sigCard(){
 const s=G.sig,move=sigMove(G);
 if(move)return `<button class=hubPick data-a=choose data-k=mine><i>✨</i><span><b>${esc(s.lvl>=5?'„'+sigName()+'”':move[1])}</b>${s.lvl>=5?`<small>${move[1]} · udane: ${s.n}</small>`:`<small>Poziom ${s.lvl} · ${s.n} z ${SIG_NEED[s.lvl]}</small>${sigBar(s)}`}</span></button>`;
 if(!sigOpen(G))return '';
 return '<button class="hubPick open" data-a=choose data-k=sig><i>✨</i><span><b>Wybierz popisowe zagranie</b><small>Tylko raz w karierze</small></span></button>';
}
// Every move can be watched before the choice. The same window later shows the move the player already has.
function sigPickWindow(picked,mine){
 const pos=mine?G.sig.pos||G.p.pos:G.p.pos,all=mine?SIG_MOVES[pos]:sigDeal(G),move=all.find(m=>m[0]===picked)||all[0],s=G.sig;
 return `<div class=ov data-keep="zagranie-${move[0]}${mine?'-moje':''}"><div class="bx choiceBox sigPick"><h2>${mine?(s.lvl>=5?'Zagranie „'+esc(sigName())+'”':'Twoje popisowe zagranie'):'Wybierz popisowe zagranie'}</h2>
 <div class=sigStage><canvas data-sig=${move[0]} data-pos=${pos} width=720 height=560 aria-hidden=true></canvas><p><b>${move[1]}</b><span>${move[3]}</span></p></div>
 ${mine?`<p>${SIG_LEVELS[s.lvl]} · udane: <b>${s.n}</b>${s.lvl>=5?'':' z '+SIG_NEED[s.lvl]}</p>${s.lvl>=5?'':sigBar(s)}<button class=btn data-a=later>Zamknij</button>`:`<div class=sigGrid>${all.map(([k,name])=>`<button data-a=sigview data-k=${k} aria-pressed=${k===move[0]}>${name}</button>`).join('')}</div>
 <p class=mut>Jedno z trzech, raz na całą karierę. Z każdym rokiem wychodzi częściej, a na końcu dostaje Twoje nazwisko.</p>
 <div class=sigChoose><button class=btn data-a=sig data-k=${move[0]}>Biorę to!</button><button class="btn s" data-a=later data-k=sig>Za rok</button></div>`}</div></div>`;
}
// Restarts only when another move is shown, never on a refresh of the screen.
function runSigStage(){
 const cv=app.querySelector?.('canvas[data-sig]'),k=cv?.dataset.sig;if(!cv||typeof loopClip!=='function'||cv.dataset.on===k)return;
 cv.dataset.on=k;UI.stopSig?.();const pos=cv.dataset.pos,need=SIG_MOVES[pos].find(m=>m[0]===k)[2],kind={g:'goal',a:'pass',s:'save',d:'tackle'}[need],club=clubOf().name;
 UI.stopSig=loopClip(cv,clipPlay({k:kind,pos,sig:k,who:lookIn(G.year,club,pos),club,opp:'Rywale',y:G.year},seeded('pokaz|'+k)));
}
function sigResult(r){
 const move=sigMove(G);if(!r||!move)return '';
 return `<div class="card sigLine"><h3>✨ ${esc(r.lvl>=5?'Zagranie „'+sigName()+'”':move[1])}</h3><p>W tym sezonie: <b>${r.add}</b> · razem ${r.n}</p>${r.lvl>=5?'':sigBar(r)}<small>${SIG_LEVELS[r.lvl]}</small></div>`;
}
// The picture of the card that has just been earned.
function earnedCard(kind,y=G.hist.at(-1)?.y){
 const i=G.hist.findIndex(h=>h.y===y),card=i<0?null:photoCards(i).find(c=>c.kind===kind);
 return card?`<img class=earnedCard src="${cardImage(card,2)}" alt="Karta: ${CARD_KINDS[kind][0].toLowerCase()}">`:'';
}
function sigWindow(c){
 const s=c.sig,move=sigMove(G),name=sigName();
 if(s.lvl<5)return `<div class=ov data-keep="${winId(c)}"><div class="bx sigBox"><div class=big>✨</div><h2>${move[1]}</h2><p class=pl>Poziom ${s.lvl}: ${SIG_LEVELS[s.lvl].toLowerCase()}</p>${sigBar(s)}<p>${['','Na treningu udaje się już co drugi raz.','Pierwszy raz bili brawo także kibice gości.','Rywale oglądają to na odprawie. I tak nie pomaga.','Trenerzy rywali rysują na to osobne ustawienie.'][s.lvl]}</p><p class=mut>+2 punkty rozwoju</p><button class=btn data-a=cel>Ćwiczę dalej</button></div></div>`;
 return `<div class=ov data-keep="${winId(c)}"><div class="bx sigBox">${earnedCard('sig',c.y)}<h2>Zagranie „${esc(name)}”</h2><p>Komentator nie powiedział dziś: „${move[1].toLowerCase()}”. Powiedział po prostu: „${esc(name)}!”. I wszyscy zrozumieli.</p><p class=mut>+2 punkty rozwoju i pamiątka w gablocie</p><button class=btn data-a=cel>Tak ma zostać</button></div></div>`;
}
// ----- Staż w klubie -----
const stayGains=n=>{const p=stayPerks(n);return [...(p.pts?['+'+p.pts+' pkt rozwoju']:[]),...(p.plus?['drużyna silniejsza o '+p.plus]:[]),...(n>=6?['pewniejsze miejsce w składzie']:[])];};
function stayLine(){
 const n=stayYears(G)+1;if(n<2)return '';
 return `<p class=stayLine><b>❤️ ${n}. sezon z rzędu w klubie</b>${stayGains(n).join(' · ')}<small>${stayGift(n)}</small></p>`;
}
function stayOffer(o){
 const n=stayYears(G)+1;if(n<2)return '';
 const pay=stayBonus(G,o);
 return `<div class=stayOffer><b>❤️ ${n}. sezon z rzędu w tym klubie</b><ul>${[...(pay?['premia za wierność +'+walletE(pay)]:[]),...stayGains(n)].map(t=>`<li>${t}</li>`).join('')}</ul><small>${stayGift(n)} Po odejściu liczysz od nowa.</small></div>`;
}
function stayWindow(c){
 const s=c.stay,pic=s.n===10?earnedCard('loyal'):'';
 return `<div class=ov data-keep="${winId(c)}"><div class="bx sigBox">${pic||'<div class=big>❤️</div>'}<h2>${s.n===5?'Pięć':'Dziesięć'} lat razem</h2><p>${s.n===5?`Prezes klubu ${esc(s.club)} wręcza Ci oprawioną koszulkę. Kibice śpiewają Twoje nazwisko, zanim wyjdziesz z tunelu.`:`Miasto namalowało Cię na ścianie, a szatnia klubu ${esc(s.club)} nosi teraz Twoje imię.`}</p><button class=btn data-a=cel>Dziękuję</button></div></div>`;
}
// ----- Klątwa -----
const CURSE_WAYS={laugh:['Śmieję się z tego','„Klątwy? Ja gram w piłkę.”','Najwięcej kibiców, gdy ją zdejmiesz. Każda porażka kosztuje.'],boots:['Palę pechowe buty','„Nowe buty, nowa historia.”','Średnie ryzyko.'],granny:['Dzwonię do babci','„Kazała założyć skarpetki na lewą stronę.”','Małe ryzyko, mniejsza nagroda.']};
const finalName=f=>f.cup+(/\d{4}/.test(f.cup)?'':' '+(f.y+1));
function curseLine(){
 const c=G.curse;if(!c?.on)return '';
 return `<p class=curseLine><b>🐈‍⬛ Klątwa trwa</b>Przegrane finały z rzędu: ${c.n}. Zdejmie ją tylko wygrany finał.</p>`;
}
// Night, a full moon, a black cat on the crossbar and a player who has seen it all before.
function cursePhoto(){
 const club=G.hist.at(-1)?.club||clubOf().name,who=lookIn(G.hist.at(-1)?.y??G.year,club);
 return memoryImage(['klatwa',who.name,lookKey(who)].join('|'),360,180,2,x=>{
  const r=seeded('klatwa|'+who.name);nightSky(x,'#0b0716','#2a1746','#120a1e');beam(x,262,40,110,'#d8ffcf','66');x.fillStyle='#e9f7d8';x.beginPath();x.arc(262,40,26,0,7);x.fill();x.fillStyle='#c4d8b0';for(const [u,v,z] of [[254,34,6],[271,47,4],[267,29,3]]){x.beginPath();x.arc(u,v,z,0,7);x.fill();}
  x.fillStyle='#0b1f16';x.fillRect(0,150,360,30);farGoal(x,196,96,150,66);blackCat(x,300,93,.72);for(let i=0;i<7;i++)crow(x,20+r()*210,12+r()*44,.5+r()*.45);
  x.save();x.translate(98,150);x.scale(1.12,1.12);drawFigure(x,who,{turn:1,sad:1,nod:.7});x.restore();
  const fog=x.createLinearGradient(0,120,0,180);fog.addColorStop(0,'#9fb6a800');fog.addColorStop(1,'#9fb6a877');x.fillStyle=fog;x.fillRect(0,120,360,60);
 },'image/jpeg');
}
function curseWindow(c){
 const s=c.curse,way=CURSE_WAYS[s.way];
 if(s.kind==='end')return `<div class=ov data-keep="${winId(c)}"><div class="bx sigBox">${earnedCard('curse',c.y)}<h2>Klątwa zdjęta!</h2><p>${esc(finalName({cup:s.cup,y:c.y}))} jest Twój. Po ${s.n} przegranych finałach z rzędu nikt już nie mówi o czarnym kocie.</p><p>${{laugh:'Okazało się, że wystarczy grać w piłkę.',boots:'Nowe buty idą prosto do gabloty.',granny:'Babcia dzwoni: „A nie mówiłam?”'}[s.way]||'Żadnych czarów, tylko dobry mecz.'}</p>${s.fans?fansText(s.fans):''}<p class=mut>+5 punktów rozwoju</p><button class=btn data-a=cel>Nareszcie!</button></div></div>`;
 const first=s.kind==='start',picked=first?G.curse?.way:null,price=bootsPrice(G);
 return `<div class=ov data-keep="${winId(c)}-${picked||''}"><div class="bx nickPage cursePage"><header>Piłkarski Kurier</header><small>${first?'Trzeci raz z rzędu':'To już '+s.n+'. raz'}</small><h2>${first?'Klątwa!':'Klątwa trwa'}</h2><img src="${cursePhoto()}" alt="Czarny kot siedzi na poprzeczce">
 ${picked?'':first?`<p>Trzy finały i trzy porażki. Kibice mają już tylko jedno wytłumaczenie.</p><ul>${s.lost.map(f=>`<li>${esc(finalName(f))} <i>· ${esc(f.opp)}</i></li>`).join('')}</ul>`:`<p>${esc(finalName(s.lost[0]))}: znowu finał i znowu drugie miejsce.</p>${s.fans?fansText(s.fans):''}`}
 ${first&&!picked?`<div class="answers curseAnswers">${Object.entries(CURSE_WAYS).map(([k,[label,say,hint]])=>`<button data-a=curse data-k=${k}><b>${label}</b><span>${say}</span><small>${k==='boots'&&price?'Nowe kosztują '+walletE(price)+'. ':''}${hint}</small></button>`).join('')}</div>`:`${picked?`<blockquote>${CURSE_WAYS[picked][1]}</blockquote><p>Klątwę zdejmie tylko wygrany finał. Będziemy patrzeć.</p>`:way?`<p>${way[1]}</p>`:''}<button class=btn data-a=cel>Jeszcze ją zdejmę</button>`}</div></div>`;
}
// ----- Tajne zadania w pokoju -----
const roomPoints=x=>careerScore(x)+secretPoints(x.secret);
const secretTime=()=>!!G&&UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&secretOpen(G);
const secretStars=level=>'★'.repeat(level)+'☆'.repeat(3-level);
function secretWindow(){
 return `<div class=ov data-keep=tajne><div class="bx secretBox"><div class=big>🤫</div><h2>Tajne zadanie</h2><p>Wybierz jedno. Inni w pokoju poznają je dopiero, gdy skończysz karierę. Punkty doliczą się wtedy w rankingu pokoju.</p>
 <div class="answers secretAnswers">${secretDeal(G,MP.uid||'').map(id=>`<button data-a=secret data-k=${id}><small>${secretStars(SECRETS[id][0])} · ${SECRET_POINTS[SECRETS[id][0]]} pkt</small><b>${SECRETS[id][1]}</b></button>`).join('')}</div></div></div>`;
}
function secretCard(){
 const s=G.secret,d=SECRETS[s?.id];if(!d)return '';
 return `<details class=secretCard><summary>🤫 Tajne zadanie<small>Dotknij, gdy nikt nie patrzy.</small></summary><p><b>${d[1]}</b></p><p class=${s.done?'pl':'mut'}>${s.done?'Wykonane! Nie zdradź się przed końcem kariery.':(d[2]>1?'Masz już '+secretValue(G)+' z '+d[2]+'. ':'')+'Do zdobycia: '+SECRET_POINTS[d[0]]+' pkt.'}</p></details>`;
}
function secretDoneWindow(c){
 return `<div class=ov data-keep="${winId(c)}"><div class="bx secretBox"><div class=big>🤫</div><h2>Zadanie wykonane</h2><p>Tylko Ty o tym wiesz. Na koniec kariery dostaniesz za nie <b>${SECRET_POINTS[SECRETS[c.secret][0]]} pkt</b> w rankingu pokoju.</p><button class=btn data-a=cel>Ani słowa</button></div></div>`;
}
// Everybody who has finished shows the task; the others keep theirs.
function secretReveal(){
 if(!G.wcode||!SECRETS[G.secret?.id])return '';
 const seen=new Set([MP.uid]),rows=[{name:G.p.name,me:true,secret:secretShare(G)}];
 for(const x of comparisonPlayers()){if(seen.has(x.uid))continue;seen.add(x.uid);rows.push({name:x.name,secret:playingCareer(x)?null:x.secret,open:playingCareer(x)});}
 return `<div class="card secretReveal"><h3>🤫 Tajne zadania</h3>${rows.map(r=>{const d=r.secret&&Object.hasOwn(SECRETS,r.secret.id)?SECRETS[r.secret.id]:null;return `<div><b>${esc(r.name)}${r.me?' (Ty)':''}</b><span>${d?d[1]:r.open?'Jeszcze gra, więc nic nie mówi.':'Bez zadania'}</span>${d?`<em class=${r.secret.won?'pl':'mi'}>${r.secret.won?'+'+secretPoints(r.secret)+' pkt':'Nie wyszło'}</em>`:''}</div>`;}).join('')}</div>`;
}
// ===== LOSOWA HISTORIA =====
// Every story has its own drawing. The same one is used in the draw, on the page and in the career.
function originArt(x,id,who,W=300,H=220){
 const TAU=Math.PI*2,rnd=seeded('historia|'+id),fig=(p,u,ground,s,pose={turn:1})=>{x.fillStyle='#0005';x.beginPath();x.ellipse(u,ground,42*s,7*s,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*s);x.scale(s,s);drawFigure(x,p,pose);x.restore();};
 const sky=(...c)=>{const g=x.createLinearGradient(0,0,0,H);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));x.fillStyle=g;x.fillRect(0,0,W,H);},ground=(v,c)=>{x.fillStyle=c;x.fillRect(0,v,W,H-v);};
 const wear=(colors,pattern='plain',extra={})=>({...who,kit:{colors,pattern},...extra});
 if(CLASSIC_PAIR.includes(id)){
  const barca=id===CLASSIC_PAIR[0];
  sky('#0c1433','#8d3962');x.fillStyle='#214285';x.fillRect(0,0,145,H);
  for(let i=0;i<4;i++){x.fillStyle='#941b4e';x.fillRect(i*42,0,19,H);}
  x.fillStyle='#e2e8fa';x.beginPath();x.moveTo(176,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(120,H);x.fill();
  x.fillStyle='#15182d';x.fillRect(0,0,W,29);x.fillStyle='#ffdc87';x.font='900 16px system-ui';x.textAlign='center';x.fillText('EL CLÁSICO',150,20);
  ground(170,'#163d39');x.fillStyle='#efebd8';x.fillRect(149,170,2,50);
  const a=wear(['#911440','#2052ad'],'stripes'),b=wear(['#fafaff','#d6ae47'],'plain');
  const rival={...who.look,hair:'short',color:'brown',tint:undefined,beard:'none'};
  fig(barca?a:{...a,look:rival,number:''},79,207,.69,{turn:1});fig(barca?{...b,look:rival,number:''}:b,221,207,.69,{turn:-1});drawBall(x,150,194,16);
 }
 if(id==='lod'){
  sky('#092443','#639cbc','#f3ffff');ground(138,'#c7e9f4');
  x.fillStyle='#e5fffe';x.fillRect(0,103,W,34);x.fillStyle='#c92247';x.fillRect(0,101,W,5);
  x.strokeStyle='#e55368';x.lineWidth=3;x.beginPath();x.ellipse(76,178,66,21,0,0,TAU);x.stroke();
  for(let i=0;i<55;i++){x.fillStyle='#ffffffbb';x.fillRect(rnd()*W,rnd()*99,2,2);}
  x.strokeStyle='#533c36';x.lineWidth=7;x.beginPath();x.moveTo(41,49);x.lineTo(75,173);x.lineTo(116,173);x.stroke();x.fillStyle='#161c32';x.fillRect(102,186,19,6);
  fig(wear(['#126195','#efebfd']),211,211,.78);drawBall(x,164,203,12);
 }
 if(id==='zmiana'){
  sky('#0f1934','#547176');ground(146,'#398252');
  x.fillStyle='#202e4c';x.fillRect(0,44,W,100);
  x.fillStyle='#b9daef';x.fillRect(0,35,W,8);
  for(let u=0;u<W;u+=49){x.fillStyle='#344d85';x.fillRect(u,72,41,62);x.fillStyle='#6490c9';x.fillRect(u,123,41,14);}
  x.fillStyle='#061322';x.fillRect(11,138,113,59);x.fillStyle='#9afa55';x.font='bold 34px monospace';x.fillText('↑12',20,178);fig({...who,number:12},207,209,.79);
 }
 if(id==='latarnia'){
  sky('#5a3976','#ffab72','#f8e386');x.fillStyle='#3c979f';x.fillRect(0,122,W,80);ground(156,'#dfba84');
  for(let i=0;i<7;i++){x.fillStyle='#b9f4e3';x.fillRect(i*42,135+rnd()*21,34,2);}
  x.fillStyle='#fff5d5';x.fillRect(53,45,33,81);x.fillStyle='#d54546';x.fillRect(53,68,33,16);x.fillRect(53,100,33,16);x.fillRect(47,41,45,6);
  x.fillStyle='#fff6a4';x.fillRect(58,26,23,16);x.fillStyle='#3f3750';x.fillRect(52,21,35,6);x.fillStyle='#fffbcc70';x.beginPath();x.moveTo(78,28);x.lineTo(300,0);x.lineTo(300,78);x.lineTo(78,39);x.fill();
  fig(who,202,210,.77,{turn:-1,walk:.6});drawBall(x,116,194,16);
 }
 if(id==='hala'){
  sky('#16283e','#326276');ground(129,'#c88a50');
  for(let i=0;i<13;i++){x.fillStyle=i%2?'#ffffff10':'#53280a14';x.fillRect(0,129+i*7,W,7);}
  x.fillStyle='#ffedb5';for(let i=0;i<4;i++)x.fillRect(i*80+8,15,54,5);
  x.strokeStyle='#fff7dc';x.lineWidth=3;x.beginPath();x.ellipse(86,146,112,37,0,0,TAU);x.stroke();
  for(let i=0;i<13;i++){x.fillStyle=i%2?'#e24135':'#fff';x.fillRect(16+i*10,54,10,7);if(i<8)for(const u of [16,139])x.fillRect(u,61+i*10,7,10);}
  x.strokeStyle='#ffffff44';x.lineWidth=1;for(let i=0;i<12;i++)x.strokeRect(24+9*i,62,8,74);
  fig(wear(['#e3ff52','#123659'],'sash'),206,208,.80,{turn:-1,walk:1});drawBall(x,147,194,15);
 }
 if(id==='bus'||id==='walizka'){
  const bus=id==='bus';
  sky(...(bus?['#172044','#796084','#ef996f']:['#7bc6dc','#f9dbc2']));ground(155,'#374652');
  for(let i=0;i<9;i++){x.fillStyle='#17273b70';x.fillRect(i*36,55+rnd()*40,35,110);}
  x.fillStyle=bus?'#ffc03e':'#d9e2e5';x.beginPath();x.roundRect(-22,43,222,115,14);x.fill();
  x.fillStyle=bus?'#bb3b26':'#b4233b';x.fillRect(0,118,200,12);
  for(let i=0;i<4;i++){x.fillStyle='#172739';x.fillRect(i*47,67,40,42);x.fillStyle='#486172';x.fillRect(i*47+3,70,34,18);}
  x.fillStyle='#131c25';x.fillRect(18,47,114,18);x.font='bold 11px monospace';x.fillStyle='#ffda65';x.fillText(bus?'17  STADION':'IC  16:45',30,60);
  if(!bus){
   x.fillStyle='#223d54';x.fillRect(0,132,200,26);x.fillRect(0,39,188,5);
   x.strokeStyle='#253344';x.lineWidth=3;x.beginPath();x.moveTo(70,40);x.lineTo(110,19);x.lineTo(69,5);x.stroke();
   x.fillStyle='#1b2a34';x.fillRect(0,164,W,9);x.fillRect(0,4,W,2);
  }
  for(const u of [26,154]){x.fillStyle='#131e29';x.beginPath();x.arc(u,154,17,0,TAU);x.fill();x.fillStyle='#8396a0';x.beginPath();x.arc(u,154,7,0,TAU);x.fill();}
  ground(173,bus?'#515166':'#9e8c76');x.fillStyle='#ffdd75';x.fillRect(0,174,W,3);
  fig(who,222,209,.79,{turn:-1});
  if(bus)drawBall(x,159,197,12);
  else{for(const u of [117,138]){x.fillStyle='#253344';x.fillRect(u,133,4,50);}x.fillRect(117,131,25,5);
   x.fillStyle='#942f31';x.beginPath();x.roundRect(97,152,62,54,7);x.fill();x.fillStyle='#f9b757';x.fillRect(111,152,5,54);x.fillRect(143,152,5,54);x.fillStyle='#f2e7cb';x.fillRect(119,168,18,14);}
 }
 if(id==='notes'||id==='radio'){
  const mic=id==='radio';
  sky('#122034','#45566c');ground(157,'#182937');
  for(let i=0;i<9;i++){x.fillStyle='#34495a';x.fillRect(i*36,0,3,155);}
  fig(who,218,206,.83,{turn:-1});
  if(mic){
   x.fillStyle='#fd4d51';x.fillRect(16,28,119,35);x.font='900 20px system-ui';x.fillStyle='#fff';x.fillText('NA ŻYWO',24,53);
   x.fillStyle='#885239';x.fillRect(0,172,174,48);
   x.fillStyle='#152032';x.fillRect(71,122,7,57);x.fillRect(44,176,62,7);
   x.fillStyle='#e2d6c5';x.beginPath();x.roundRect(52,78,45,73,21);x.fill();
   for(let i=0;i<6;i++){x.fillStyle='#263947';x.fillRect(57,94+i*7,35,4);}
  }else{
   x.save();x.translate(77,106);x.rotate(-.16);x.fillStyle='#723929';x.fillRect(-62,-77,130,162);x.fillStyle='#fff1ca';x.fillRect(-57,-73,119,152);
   x.strokeStyle='#4b7366';x.lineWidth=2;x.strokeRect(-42,-58,88,114);x.strokeRect(-23,-58,50,24);x.strokeRect(-23,32,50,24);
   x.beginPath();x.arc(2,0,15,0,TAU);x.moveTo(-42,0);x.lineTo(46,0);x.stroke();
   for(const [a,b] of [[-25,32],[17,14],[-29,-16],[18,-38]]){x.fillStyle='#b23c28';x.beginPath();x.arc(a,b,5,0,TAU);x.fill();}
   x.strokeStyle='#15558b';x.beginPath();x.moveTo(-20,28);x.lineTo(12,13);x.lineTo(-23,-14);x.lineTo(12,-36);x.lineTo(6,-26);x.stroke();x.restore();
  }
 }
 if(id==='trybuna'){
  sky('#0c1a31','#305d72');ground(144,'#187354');
  for(let j=0;j<6;j++)for(let i=0;i<24;i++){x.fillStyle=['#a6243d','#ebb346','#25344d','#dce9ec'][rnd()*4|0];x.fillRect(i*13,57+j*14,10,10);}
  x.fillStyle='#101922';x.fillRect(12,14,138,52);x.fillStyle='#eaff9e';x.font='bold 31px monospace';x.fillText('89:59',34,50);
  x.fillStyle='#fff';x.fillRect(0,154,W,4);fig(wear(['#ff922e','#101e40']),201,208,.81);for(const n of [37,73,109])drawBall(x,n,191,16);
 }
 if(id==='bieda'){
  sky('#26304f','#6f6f8e','#d59a78');for(const [u,w,v] of [[-10,110,40],[112,84,70],[206,110,28]]){x.fillStyle='#3d4358';x.fillRect(u,v,w,H);for(let r=0;r<7;r++)for(let c=0;c<w/20-1;c++){x.fillStyle=rnd()<.35?'#ffd98a':'#262c40';x.fillRect(u+9+c*20,v+10+r*20,10,12);}}
  ground(172,'#5a5a55');x.strokeStyle='#d9d4c5';x.lineWidth=1.5;x.beginPath();x.moveTo(0,84);x.quadraticCurveTo(80,104,150,80);x.stroke();for(const [u,c] of [[24,'#d7e3f0'],[58,'#c25b4b'],[94,'#e9d9a8']]){x.fillStyle=c;x.fillRect(u,94,22,30);}
  fig(wear(['#b9a27a','#7f6a48']),190,204,.77);x.fillStyle='#20232e';x.strokeStyle='#000';x.lineWidth=2;for(const u of [166,199]){x.beginPath();x.roundRect(u-9,191,34,16,7);x.fill();x.stroke();}drawBall(x,96,196,12);
 }
 if(id==='legenda'){
  sky('#14102e','#3a2a63');for(const u of [80,215]){const g=x.createLinearGradient(u,0,u,H);g.addColorStop(0,'#ffe9a866');g.addColorStop(1,'#ffe9a800');x.fillStyle=g;x.beginPath();x.moveTo(u-10,0);x.lineTo(u+10,0);x.lineTo(u+80,H);x.lineTo(u-80,H);x.fill();}ground(180,'#241a40');
  const dad=wear(['#8e1f2f','#f0b429'],'sash',{look:{...who.look,color:'grey',beard:'full',tint:undefined,hair:Object.hasOwn(CUTS,who.look.hair)?'short':who.look.hair}});fig(dad,96,212,.63,{turn:1,lift:1,cup:silverCup()});fig(who,214,210,.66);
 }
 if(id==='odrzut'){
  sky('#4d5868','#8d98a6');ground(168,'#59636a');x.fillStyle='#2f3742';x.fillRect(0,40,W,14);x.strokeStyle='#2f3742';x.lineWidth=5;for(let u=8;u<W;u+=19){x.beginPath();x.moveTo(u,40);x.lineTo(u,170);x.stroke();}x.fillStyle='#1c6b47';x.fillRect(86,8,128,30);x.fillStyle='#fff';x.font='900 18px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('AKADEMIA',150,24);
  fig(wear(['#8a94a3','#4a5361']),152,210,.68,{turn:.06,sad:1});x.fillStyle='#24303f';x.beginPath();x.roundRect(190,184,42,26,7);x.fill();x.strokeStyle='#dce8f2aa';x.lineWidth=1.3;x.beginPath();for(let i=0;i<70;i++){const u=rnd()*W,v=rnd()*H;x.moveTo(u,v);x.lineTo(u-4,v+13);}x.stroke();
 }
 if(id==='pozny'){
  sky('#20262f','#39434f');for(const v of [44,96,148]){x.fillStyle='#d9782b';x.fillRect(0,v,W,5);for(let u=4;u<W;u+=36){x.fillStyle=['#b98a55','#a87743','#c79a66'][rnd()*3|0];const h=24+rnd()*16;x.fillRect(u,v-h,31,h);x.fillStyle='#e9d6b4';x.fillRect(u+12,v-h,6,h);}}
  ground(176,'#4a525c');fig(wear(['#ff8a1e','#e8f04a'],'hoops'),150,210,.78);drawBall(x,208,200,12);x.fillStyle='#a87743';x.fillRect(48,176,50,34);x.fillStyle='#e9d6b4';x.fillRect(68,176,9,34);
 }
 if(id==='kontuzja'){
  sky('#0f2f3f','#1f6b78');x.fillStyle='#d8f6ff';x.fillRect(24,26,84,112);x.fillStyle='#0c2330';x.fillRect(29,31,74,102);x.strokeStyle='#bfefff';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(66,40);x.lineTo(66,76);x.moveTo(66,92);x.lineTo(66,124);x.stroke();x.strokeStyle='#ff6b6b';x.lineWidth=3;x.beginPath();x.moveTo(52,80);x.lineTo(80,88);x.stroke();
  ground(176,'#c9e4e8');fig(who,184,210,.76,{turn:1,cheer:.9});x.strokeStyle='#59656f';x.lineWidth=5;for(const u of [252,274]){x.beginPath();x.moveTo(u,96);x.lineTo(u-8,208);x.moveTo(u-9,96);x.lineTo(u+9,96);x.stroke();}
 }
 if(id==='brat'){
  sky('#0e1630','#1f2c55');x.fillStyle='#a5142b';x.beginPath();x.moveTo(0,0);x.lineTo(176,0);x.lineTo(124,H);x.lineTo(0,H);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(174,0);x.lineTo(180,0);x.lineTo(128,H);x.lineTo(122,H);x.fill();
  fig(wear(['#f4f5fa','#c8102e']),76,210,.78,{turn:.86});fig(wear(['#1c4fb8','#ffd23f'],'plain',{number:who.number===7?11:7}),224,210,.78,{turn:1.14});x.fillStyle='#ffd766';x.strokeStyle='#0b1020';x.lineWidth=8;x.lineJoin='round';x.font='900 40px "Arial Black",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.strokeText('VS',150,60);x.fillText('VS',150,60);
 }
 if(id==='talent'){
  sky('#0b1030','#2b2f6b','#c76b4e');for(const [u,w,v] of [[-8,92,48],[92,70,86],[214,96,34]]){x.fillStyle='#151a38';x.fillRect(u,v,w,H);for(let r=0;r<7;r++)for(let c=0;c<w/20-1;c++){x.fillStyle=rnd()<.45?'#ffd98a':'#232a52';x.fillRect(u+9+c*20,v+10+r*20,10,12);}}
  for(const [u,to] of [[30,120],[150,150],[270,180]]){const g=x.createLinearGradient(u,H,to,30);g.addColorStop(0,'#fff3bfaa');g.addColorStop(1,'#fff3bf00');x.fillStyle=g;x.beginPath();x.moveTo(u-5,H);x.lineTo(to-34,0);x.lineTo(to+34,0);x.lineTo(u+5,H);x.fill();}
  ground(178,'#3b3b46');x.fillStyle='#ffd766';x.shadowColor='#ffd766';x.shadowBlur=16;x.beginPath();for(let i=0;i<10;i++){const r=i%2?9:21,q=-Math.PI/2+i*Math.PI/5;x.lineTo(150+Math.cos(q)*r,31+Math.sin(q)*r);}x.fill();x.shadowBlur=0;
  for(const [u,s,c] of [[42,1,'#1b2036'],[92,.9,'#262b45'],[258,1,'#1b2036']]){x.fillStyle=c;x.beginPath();x.arc(u,132,12*s,0,TAU);x.fill();x.beginPath();x.roundRect(u-19*s,144,38*s,66,12);x.fill();x.fillStyle='#0d1022';x.fillRect(u-17*s,122,34*s,5);x.fillRect(u-10*s,112,20*s,11);x.fillStyle='#f4ecd2';x.fillRect(u-9,164,18,23);x.fillStyle='#7d7a6d';for(let r=0;r<4;r++)x.fillRect(u-6,168+r*5,12,1.6);}
  fig(who,172,212,.8,{turn:1,cheer:.5});drawBall(x,222,200,12);
 }
 if(id==='milioner'){
  sky('#3f7fc4','#a9d3ee','#ffe2ad');x.fillStyle='#fff6da';x.beginPath();x.arc(262,40,19,0,TAU);x.fill();x.fillStyle='#2f6f45';for(let i=0;i<16;i++){x.beginPath();x.arc(i*21-4,150-(i%3)*7,17,0,TAU);x.fill();}
  x.fillStyle='#f7f1e3';x.fillRect(18,84,176,86);x.fillStyle='#e6dcc6';x.fillRect(18,84,176,7);x.fillStyle='#fffaf0';x.beginPath();x.moveTo(62,84);x.lineTo(106,50);x.lineTo(150,84);x.fill();x.strokeStyle='#d8cbb0';x.lineWidth=2;x.stroke();
  for(const u of [30,54,150,174]){x.fillStyle='#4c7fa8';x.fillRect(u-7,104,16,28);x.fillStyle='#ffe9a8';x.fillRect(u-7,104,16,9);}x.fillStyle='#6b3f24';x.fillRect(95,118,22,52);x.fillStyle='#fffdf6';for(const u of [70,86,119,135])x.fillRect(u,86,8,84);
  ground(168,'#59a05a');x.fillStyle='#d9cdb4';x.beginPath();x.moveTo(94,168);x.lineTo(118,168);x.lineTo(210,H);x.lineTo(40,H);x.fill();
  x.fillStyle='#14161d';x.beginPath();x.moveTo(6,196);x.quadraticCurveTo(8,180,34,178);x.lineTo(52,162);x.lineTo(118,162);x.lineTo(134,178);x.quadraticCurveTo(154,180,154,196);x.fill();x.fillStyle='#8fb9d6';for(const u of [57,80,103]){x.beginPath();x.roundRect(u-3,166,19,11,2);x.fill();}x.fillStyle='#d9b45a';x.fillRect(8,186,146,2);
  for(const u of [38,124]){x.fillStyle='#050608';x.beginPath();x.arc(u,197,12,0,TAU);x.fill();x.fillStyle='#c9ced8';x.beginPath();x.arc(u,197,6,0,TAU);x.fill();}
  fig(who,222,212,.8);drawBall(x,266,201,11,true);
 }
 if(id==='internet'){
  sky('#2a0b4d','#7a1fa2','#ff5f8f');for(let i=0;i<26;i++){x.fillStyle=`rgba(255,255,255,${.08+rnd()*.18})`;x.beginPath();x.arc(rnd()*W,rnd()*H,2+rnd()*7,0,TAU);x.fill();}
  x.save();x.translate(150,110);x.rotate(-.06);x.fillStyle='#0b0b12';x.shadowColor='#0009';x.shadowBlur=22;x.beginPath();x.roundRect(-66,-104,132,214,17);x.fill();x.shadowBlur=0;const g=x.createLinearGradient(0,-96,0,102);g.addColorStop(0,'#36c5ff');g.addColorStop(1,'#1f9d5c');x.fillStyle=g;x.beginPath();x.roundRect(-59,-96,118,198,11);x.fill();x.fillStyle='#ffffff55';x.fillRect(-59,40,118,3);x.fillStyle='#0b0b12';x.beginPath();x.roundRect(-20,-96,40,9,4);x.fill();x.restore();
  fig(who,146,206,.78,{turn:1,cheer:.7,walk:.6,step:.3});drawBall(x,196,72,13);
  const heart=(u,v,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(u,v+s);x.bezierCurveTo(u-s*1.7,v-s*.2,u-s*.8,v-s*1.3,u,v-s*.35);x.bezierCurveTo(u+s*.8,v-s*1.3,u+s*1.7,v-s*.2,u,v+s);x.fill();};
  for(const [u,v,s] of [[240,150,13],[262,112,10],[236,84,8],[268,60,12],[246,30,7]])heart(u,v,s,'#ff3d6e');
  for(const [v,t] of [[56,'😱 Jak?!'],[98,'🔥🔥🔥'],[140,'Znowu!']]){x.fillStyle='#ffffffee';x.beginPath();x.roundRect(8,v-13,72,26,13);x.fill();x.fillStyle='#26123a';x.font='800 13px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,44,v+1);}
 }
 if(id==='zagranica'){
  sky('#17335f','#f08a5d','#ffd49a');x.fillStyle='#fff3cf';x.beginPath();x.arc(150,118,26,0,TAU);x.fill();ground(166,'#5d6573');x.fillStyle='#fff';for(let u=6;u<W;u+=44)x.fillRect(u,180,24,3);
  x.save();x.translate(96,52);x.rotate(-.2);x.fillStyle='#eef3f9';x.beginPath();x.ellipse(0,0,58,10,0,0,TAU);x.fill();x.fillStyle='#d3122d';x.beginPath();x.moveTo(-54,-3);x.lineTo(-68,-28);x.lineTo(-52,-28);x.lineTo(-34,-7);x.fill();x.fillStyle='#b8c4d3';x.beginPath();x.moveTo(6,3);x.lineTo(-28,34);x.lineTo(-14,34);x.lineTo(28,4);x.fill();x.fillStyle='#315a8c';for(let u=-32;u<44;u+=10)x.fillRect(u,-4,5,4);x.restore();
  const flagOn=(u,rows,side)=>{x.fillStyle='#cfd6df';x.fillRect(u,78,4,98);x.save();x.translate(u+4,80);if(side)side(x);else rows.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*34/rows.length,50,34/rows.length+.5);});x.restore();};
  flagOn(18,['#fff','#d3122d']);flagOn(238,['#ae1c28','#fff','#21468b']);flagOn(88,null,q=>{q.fillStyle='#0a6b3b';q.fillRect(0,0,20,34);q.fillStyle='#d8202f';q.fillRect(20,0,30,34);q.fillStyle='#ffd23f';q.beginPath();q.arc(20,17,7,0,TAU);q.fill();});
  fig(who,182,212,.8);x.fillStyle='#7b4a2b';x.beginPath();x.roundRect(214,172,46,38,5);x.fill();x.fillStyle='#e6b566';x.fillRect(214,182,46,4);x.fillRect(214,198,46,4);x.strokeStyle='#3e2414';x.lineWidth=4;x.beginPath();x.roundRect(228,163,18,10,4);x.stroke();drawBall(x,132,200,11);
 }
 if(id==='sprinter'){
  sky('#112a5a','#3f79c2');for(let i=0;i<150;i++){x.fillStyle=['#ffd766','#ff7a6b','#dfe9ff','#6fd3a8','#4d5f8f'][rnd()*5|0];x.beginPath();x.arc(rnd()*W,34+rnd()*62,3.2,0,TAU);x.fill();}x.fillStyle='#e9eef7';x.fillRect(0,100,W,9);
  ground(109,'#c4472f');x.strokeStyle='#ffffffd0';x.lineWidth=3;for(let i=-2;i<9;i++){x.beginPath();x.moveTo(150+(i-3)*26,109);x.lineTo(150+(i-3)*92,H);x.stroke();}
  x.lineCap='round';for(let i=0;i<18;i++){const v=92+rnd()*100,l=36+rnd()*60;x.strokeStyle=`rgba(255,255,255,${.25+rnd()*.45})`;x.lineWidth=1.5+rnd()*3;x.beginPath();x.moveTo(6+rnd()*50,v);x.lineTo(6+rnd()*50+l,v);x.stroke();}
  for(const [u,a] of [[92,.16],[124,.32]]){x.save();x.globalAlpha=a;fig(who,u,208,.8,{turn:.8,walk:1,step:.25});x.restore();}fig(who,162,210,.82,{turn:.8,walk:1,step:.25});drawBall(x,218,198,12);
  x.fillStyle='#10131d';x.beginPath();x.roundRect(212,18,78,34,6);x.fill();x.fillStyle='#ffd23f';x.font='900 21px ui-monospace,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';x.fillText('10,41',251,36);
 }
 if(id==='pad'){
  sky('#0a0a1c','#1b1440');for(const [u,c] of [[0,'#ff2fa0'],[W,'#20d6ff']]){const g=x.createRadialGradient(u,60,0,u,60,190);g.addColorStop(0,c+'88');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H);}
  x.fillStyle='#05060c';x.beginPath();x.roundRect(26,14,248,132,9);x.fill();x.strokeStyle='#7df0ff';x.lineWidth=2;x.stroke();for(let i=0;i<8;i++){x.fillStyle=i%2?'#1f9a52':'#26ad5f';x.fillRect(34+i*29,22,29.4,116);}x.strokeStyle='#ffffffc0';x.lineWidth=2;x.strokeRect(40,28,220,104);x.beginPath();x.moveTo(150,28);x.lineTo(150,132);x.stroke();x.beginPath();x.arc(150,80,20,0,TAU);x.stroke();
  for(let i=0;i<12;i++){x.fillStyle=i%2?'#ff4b5c':'#ffe14d';x.beginPath();x.arc(52+rnd()*196,38+rnd()*84,4,0,TAU);x.fill();}x.fillStyle='#000b';x.fillRect(40,28,62,17);x.fillStyle='#fff';x.font='900 12px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('JA 7:0',71,37);
  ground(168,'#15102c');fig(who,206,212,.8,{turn:1,cheer:.6});
  x.save();x.translate(88,178);x.rotate(-.12);x.fillStyle='#eef1f8';x.strokeStyle='#0a0a1c';x.lineWidth=3;x.beginPath();x.moveTo(-44,-24);x.quadraticCurveTo(0,-34,44,-24);x.quadraticCurveTo(66,-14,64,18);x.quadraticCurveTo(60,40,42,28);x.lineTo(26,12);x.lineTo(-26,12);x.lineTo(-42,28);x.quadraticCurveTo(-60,40,-64,18);x.quadraticCurveTo(-66,-14,-44,-24);x.fill();x.stroke();x.fillStyle='#23263a';x.fillRect(-46,-9,20,6);x.fillRect(-39,-16,6,20);for(const [u,v,c] of [[37,-15,'#ffd23f'],[46,-6,'#ff4b5c'],[28,-6,'#3aa0ff'],[37,3,'#35c976']]){x.fillStyle=c;x.beginPath();x.arc(u,v,4.6,0,TAU);x.fill();}x.fillStyle='#4a4f6b';for(const u of [-15,15]){x.beginPath();x.arc(u,4,7.5,0,TAU);x.fill();}x.restore();
 }
 if(id==='miasto'){
  sky('#58b4e8','#c9ecff');[['#e8a04c',62],['#d9695a',50],['#f1d27a',70],['#7fb48a',46],['#c98bb0',60]].forEach(([c,v],i)=>{const u=i*60;x.fillStyle=c;x.fillRect(u,v,60,130);x.fillStyle='#9a4632';x.beginPath();x.moveTo(u-2,v);x.lineTo(u+30,v-24);x.lineTo(u+62,v);x.fill();for(let r=0;r<3;r++)for(const k of [12,36]){x.fillStyle='#fff8e6';x.fillRect(u+k-2,v+12+r*30-2,16,22);x.fillStyle='#4b6f8f';x.fillRect(u+k,v+12+r*30,12,18);}});
  x.strokeStyle='#f3f3f3';x.lineWidth=1.5;x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(150,66,W,30);x.stroke();for(let i=0;i<15;i++){const u=8+i*20,v=30+18*(1-Math.pow((u-150)/150,2));x.fillStyle=['#ff4b5c','#ffd23f','#2f7de1'][i%3];x.beginPath();x.moveTo(u-6,v);x.lineTo(u+6,v);x.lineTo(u,v+13);x.fill();}
  ground(166,'#b9ab97');x.strokeStyle='#a1937f';x.lineWidth=1.3;for(let r=0;r<4;r++)for(let u=(r%2)*11;u<W;u+=22)x.strokeRect(u,168+r*13,22,13);
  x.fillStyle='#f8f4e6';x.beginPath();x.roundRect(12,112,96,28,3);x.fill();x.fillStyle='#b3202e';x.font='900 14px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('TO NASZ!',60,127);x.strokeStyle='#6d5537';x.lineWidth=4;for(const u of [18,102]){x.beginPath();x.moveTo(u,138);x.lineTo(u,176);x.stroke();}
  for(const [u,s,c] of [[30,.42,['#c0392b','#fff']],[60,.4,['#f0b429','#222']],[90,.42,['#2f7de1','#fff']]])fig({...who,number:'',look:{...who.look,cut:null,hair:'short',color:['brown','blond','black'][u/30-1],tint:undefined,beard:'none'},kit:{colors:c,pattern:'plain'}},u,208,s,{turn:1,cheer:.9});
  fig(who,196,212,.82,{turn:1,cheer:.4});drawBall(x,246,200,12);
 }
 if(id==='podworko'){
  sky('#ff9d5c','#ffcf87','#f6b26b');for(let i=0;i<4;i++){x.fillStyle=['#8a5a44','#7b4e3b'][i%2];x.fillRect(i*76,56,75,122);x.fillStyle=['#3f6f8c','#4c7a4a','#8c3f3f','#6b6f77'][i];x.fillRect(i*76+9,84,57,94);x.strokeStyle='#0003';x.lineWidth=2;for(let v=92;v<176;v+=12){x.beginPath();x.moveTo(i*76+9,v);x.lineTo(i*76+66,v);x.stroke();}}
  ground(176,'#8d8378');x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(92,70,132,107);x.strokeStyle='#5d5d66';x.lineWidth=6;x.beginPath();x.moveTo(20,206);x.lineTo(20,128);x.lineTo(70,128);x.lineTo(70,206);x.stroke();fig(who,150,210,.77,{turn:1,walk:.7,step:.2});drawBall(x,200,198,12);
 }
}
const originPicture=(id,who=selfPerson())=>memoryImage(['historia',id,who.name,lookKey(who)].join('|'),300,220,2,x=>originArt(x,id,who),'image/jpeg');
const originScene=()=>({t:'Losujemy Twoją historię',sub:'Taśma zaraz się zatrzyma. Tej historii już nie zmienisz.',scene:{type:'origin',id:G.origin.id,who:selfPerson(),button:'Zobacz, co Cię czeka'}});
// A film strip of all the stories runs down and stops at one.
function originStage(canvas,{id,who}){
 const ids=CLASSIC_PAIR.includes(id)?[...ROOM_STORIES,id]:G.wcode?ROOM_STORIES:SOLO_STORIES,total=ids.length*3+ids.indexOf(id),T=4.4;let art=null;
 const setup=(W,H,ratio)=>{art=ids.map(k=>{const scale=Math.min(2,ratio*W*.8/300),[c,q]=layer(300,220,scale);originArt(q,k,who);return c;});};
 const paint=(x,t,W,H)=>{
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#171018');bg.addColorStop(1,'#050407');x.fillStyle=bg;x.fillRect(0,0,W,H);
  const pos=total*(1-Math.pow(1-clamp(t/T,0,1),3)),w=Math.min(W*.74,H*.95),h=w*220/300,gap=h+H*.05,over=easeIn(t,T,T+.5),left=W/2-w*.58;
  x.fillStyle='#0b0a0d';x.fillRect(left,0,w*1.16,H);x.fillStyle='#e9e2d0';const run=(pos*gap)%28;for(let v=-28+run;v<H+28;v+=28)for(const u of [left+w*.02,left+w*1.1]){x.beginPath();x.roundRect(u,v,w*.04,15,3);x.fill();}
  for(let i=Math.floor(pos)-1;i<=Math.floor(pos)+2;i++){const mine=i===total,z=mine?1+over*.05:1;x.save();x.globalAlpha=mine?1:1-over*.75;x.translate(W/2,H/2-(i-pos)*gap);x.scale(z,z);x.drawImage(art[(i%ids.length+ids.length)%ids.length],-w/2,-h/2,w,h);x.strokeStyle=mine&&over?'#ffd766':'#000';x.lineWidth=mine&&over?4:2;x.strokeRect(-w/2,-h/2,w,h);x.restore();}
  if(over){x.save();x.globalAlpha=over;const v=H/2+h/2+H*.075;x.fillStyle='#ffd766';x.fillRect(left,v-H*.06,w*1.16,H*.12);x.fillStyle='#1a1206';x.textAlign='center';x.textBaseline='middle';fitText(x,ORIGINS[id].name.toUpperCase(),W/2,v+2,H*.075,w*1.06,'900 $px "Arial Black",system-ui,sans-serif');x.restore();}
  const flash=t>T-.05?Math.exp(-Math.abs(t-T-.05)*7)*.7:0;if(flash>.01){x.fillStyle=`rgba(255,248,220,${flash})`;x.fillRect(0,0,W,H);}
 };
 playScene(canvas,{setup,paint,end:T+.8});
}
function originWindow(c){
 const o=originOf(G);if(!o)return '';
 const chips=originSkills(G).map(([,n,v])=>`<span class="${v>0?'pl':'mi'}">${n} ${v>0?'+':'−'}${Math.abs(v)}</span>`).join('');
 return `<div class=ov data-keep="${c._id??=Math.random().toString(36).slice(2)}"><div class="bx originBox"><img src="${originPicture(G.origin.id)}" alt=""><h2>${o.name}</h2><p>${esc(originText(G))}</p><div class=originChips>${chips}${o.level?`<span class=pl>OVR ${G.origin.from} → ${G.p.ovr}</span>`:''}${G.origin.bids?`<span class=pl>Oferty 3 ${o.abroad?'klubów z zagranicy':'najlepszych klubów'}</span>`:''}${o.age?`<span>Start w wieku ${o.age} lat</span>`:''}${o.money?`<span class=pl>Na start ${fmtE(o.money)}</span>`:''}${o.fans?`<span class=pl>Kibice +${o.fans.toLocaleString('pl-PL')}</span>`:''}${o.bloom?`<span class=mi>Od 23 lat ${o.bloom<.4?'dużo ':o.bloom>.7?'trochę ':''}wolniejszy rozwój</span>`:''}</div>${o.perk?`<p class=originPerk><small>Bonus na całą karierę: <b>${o.perk[0]}</b></small>${o.perk[1]}</p>`:''}
 <p class=originGoal><small>Cel Twojej historii</small><b>${esc(originText(G,'goal'))}</b></p><button class=btn data-a=cel>Zaczynam</button></div></div>`;
}
// The first contract: three clubs, one choice.
function talentWindow(){
 const abroad=originOf(G).abroad;
 return `<div class=ov data-keep=talent><div class="bx originBox talentBox"><h2>${abroad?'Walizka już spakowana':'Trzy telefony w jeden wieczór'}</h2><p>${abroad?'Trzy zagraniczne kluby chcą Cię od zaraz.':'Dzwonią trzy najsilniejsze kluby świata.'} Każdy daje kontrakt na 3 lata i pewne miejsce w składzie do końca sezonu, w którym masz 18 lat.</p>
 <div class=talentClubs>${talentBids(G).map((o,i)=>{const c=G.clubs[o.cid],l=LGBY[c.lg];return `<button data-a=talent data-i=${i}><img src="${crestImage(c.name)}" alt=""><span><b>${esc(c.name)}</b><small>${flag(l.c)} ${esc(l.n)} · siła ${Math.round(c.s0)}</small><small>Pensja ${fmtE(o.sal)} na sezon</small></span></button>`;}).join('')}</div></div></div>`;
}
function originCard(){
 const o=originOf(G);if(!o)return '';
 const [n,max]=originStep(G,G.phase==='playing'?null:G.S),won=G.origin.won,value=v=>o.unit==='money'?fmtE(v):v.toLocaleString('pl-PL');
 return `<section class="card originCard"><img src="${originPicture(G.origin.id)}" alt=""><div><h3>${o.name}</h3><p>${won?'Cel osiągnięty: '+esc(o.prize):esc(originText(G,'goal'))}</p>${won?`<p class=mut>${esc(o.won)}</p>`:o.late?.(G)?'<p class=mut>Tym razem się nie udało. Zostaje cała reszta kariery.</p>':`${meter(n,max)}<p class=mut>${max===1?'Jeszcze przed Tobą':value(n)+' z '+value(max)}</p>`}${o.perk?`<p class=originBonus><b>${o.perk[0]}.</b> ${o.perk[1]}</p>`:''}${typeof giftLine!=='undefined'?giftLine():''}</div></section>`;
}
function celebrateOrigin(w){
 if(w)celebrate('CEL ŻYCIA OSIĄGNIĘTY!',esc(w.text)+`<br><b>${esc(w.prize)}</b><br>Kibice +${w.fans.toLocaleString('pl-PL')} · 5 punktów rozwoju`,`<img class=originWon src="${originPicture(w.id)}" alt="">`,true);
}
// The choice while making a new player. A room always starts the usual way.
const originChoice=c=>`<div class=card id=story ${c.code?'hidden':''}><p class=mut>Początek kariery</p><div class=seg><button data-a=story data-k="" class="${c.story?'':'on'}">Zwykły start</button><button data-a=story data-k=1 class="${c.story?'on':''}">Losowa historia</button></div><p class=mut style="margin-top:10px">${c.story?'Wylosuj jedną z '+SOLO_STORIES.length+' historii. Zacznij na hali, poznaj tajemnicę notesu dziadka albo zostań dzieckiem legendy. Każda historia ma własny cel i wydarzenia.':'Szesnaście lat, pierwszy klub i wszystko przed Tobą.'}</p></div><div class=card id=storyRoom ${c.code?'':'hidden'}><p class=mut>Początek kariery</p><p>Losowe historie włącza założyciel pokoju w poczekalni.</p></div>`;

// ===== STADION TWOJEGO IMIENIA =====
const ARENA_TIMES={cloth:1,letters:2.1,lit:4,turn:4.4,end:5.8};
// The front of the stadium at night. The same drawing makes the picture for the cards.
function arenaArt({who,club,title}){
 const T=ARENA_TIMES,TAU=Math.PI*2,[a,b]=clubColors(club),rnd=seeded('arena|'+club+title),bits=bitsOf(rnd,60),bursts=bitsOf(rnd,8),glow=clubGlow([a,b]),crest=drawCrest(club),letters=[...title.toUpperCase()];
 let back=null,rows=[];
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('fasada|'+club),sky=q.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#04071a');sky.addColorStop(1,'#2a2b62');q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){q.fillStyle=`rgba(255,255,255,${.2+r()*.6})`;q.fillRect(r()*W,r()*H*.3,1.5,1.5);}
  const halo=q.createRadialGradient(W/2,H*.36,0,W/2,H*.36,W*.7);halo.addColorStop(0,`rgba(${glow},.5)`);halo.addColorStop(1,`rgba(${glow},0)`);q.fillStyle=halo;q.fillRect(0,0,W,H);
  // Bowl with lit ribs
  const bowl=new Path2D(`M${-W*.06} ${H*.72}L${W*.02} ${H*.3}Q${W/2} ${H*.17} ${W*.98} ${H*.3}L${W*1.06} ${H*.72}Z`);q.fillStyle='#121a33';q.fill(bowl);q.save();q.clip(bowl);
  for(let i=0;i<=22;i++){const u=i/22;q.strokeStyle=i%2?a:`rgba(${glow},.55)`;q.globalAlpha=.55;q.lineWidth=W*.012;q.beginPath();q.moveTo(W*(.02+u*.96),H*.16);q.lineTo(W*(-.06+u*1.12),H*.72);q.stroke();}
  q.globalAlpha=1;const low=q.createLinearGradient(0,H*.2,0,H*.72);low.addColorStop(0,'#ffffff1c');low.addColorStop(.5,'#0b112600');low.addColorStop(1,'#04060fdd');q.fillStyle=low;q.fillRect(0,0,W,H);q.restore();
  q.strokeStyle='#f5f8ff';q.lineWidth=3;q.beginPath();q.moveTo(W*.02,H*.3);q.quadraticCurveTo(W/2,H*.17,W*.98,H*.3);q.stroke();
  for(const u of [.09,.91]){q.strokeStyle='#0a0f20';q.lineWidth=7;q.beginPath();q.moveTo(W*u,H*.34);q.lineTo(W*u,H*.09);q.stroke();const g=q.createRadialGradient(W*u,H*.09,0,W*u,H*.09,W*.2);g.addColorStop(0,'#fffbe0ee');g.addColorStop(1,'#fffbe000');q.fillStyle=g;q.fillRect(W*u-W*.2,H*.09-W*.2,W*.4,W*.4);}
  // Glass entrance under the sign
  for(let i=0;i<7;i++){const w=W*.088,u=W*.5+(i-3)*W*.1-w/2;q.fillStyle='#ffd98a';q.globalAlpha=.55+(i%2)*.2;q.fillRect(u,H*.57,w,H*.15);}q.globalAlpha=1;
  const road=q.createLinearGradient(0,H*.72,0,H);road.addColorStop(0,'#33334d');road.addColorStop(1,'#12121f');q.fillStyle=road;q.fillRect(0,H*.72,W,H*.28);
  const carpet=q.createLinearGradient(0,H*.72,0,H);carpet.addColorStop(0,a);carpet.addColorStop(1,b);q.globalAlpha=.75;q.fillStyle=carpet;q.beginPath();q.moveTo(W*.44,H*.72);q.lineTo(W*.56,H*.72);q.lineTo(W*.74,H);q.lineTo(W*.26,H);q.fill();q.globalAlpha=1;
  rows=[{...fanRow(W,H*.021,ratio,r,[a,b],true),base:H*.93}];
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(back,0,0,W,H);const s=H/500;
  // Searchlights and fireworks
  x.save();x.globalCompositeOperation='lighter';for(const [u,d] of [[.2,1],[.8,-1]]){const w=-Math.PI/2+d*.35*Math.sin(t*.9+u);x.fillStyle='#bcd0ff16';x.beginPath();x.moveTo(W*u,H*.3);x.lineTo(W*u+Math.cos(w-.07)*H,H*.3+Math.sin(w-.07)*H);x.lineTo(W*u+Math.cos(w+.07)*H,H*.3+Math.sin(w+.07)*H);x.fill();}
  x.lineCap='round';if(t>T.lit)bursts.forEach(([u,v,p,q],i)=>{const from=T.lit+i*.26,age=t<from?-1:(t-from)%(2+p)/1.4;if(age<0||age>1)return;const cx=W*(.08+u*.84),cy=H*(.05+v*.15),R=H*(.08+q*.07)*(1-Math.pow(1-age,3)),color=['255,214,120',glow.map(v=>Math.min(255,v+60)|0).join(),'255,255,255'][i%3];
   for(let j=0;j<20;j++){const w=j/20*TAU,c=Math.cos(w),d=Math.sin(w);x.strokeStyle=`rgba(${color},${1-age})`;x.lineWidth=2.2;x.beginPath();x.moveTo(cx+c*R*.7,cy+d*R*.7+age*age*16);x.lineTo(cx+c*R,cy+d*R+age*age*20);x.stroke();}});x.restore();
  // The sign: one letter after another
  const bw=W*.88,bh=H*.13,by=H*.335;x.fillStyle='#070b18';x.strokeStyle='#e0b354';x.lineWidth=3;x.beginPath();x.roundRect((W-bw)/2,by,bw,bh,10);x.fill();x.stroke();
  const cs=H*.15;x.drawImage(crest,W/2-cs/2,by-cs*.88,cs,cs);
  x.textAlign='center';x.textBaseline='middle';let size=bh*.62;const font=()=>{x.font=`900 ${size}px "Arial Black",system-ui,sans-serif`;return letters.map(c=>x.measureText(c).width);};
  let widths=font(),total=widths.reduce((n,w)=>n+w,0);if(total>bw*.92){size*=bw*.92/total;widths=font();total=widths.reduce((n,w)=>n+w,0);}
  let u=W/2-total/2;
  letters.forEach((c,i)=>{const at=T.letters+i/letters.length*(T.lit-T.letters),on=t<at?0:t<at+.25?(Math.sin(t*90+i)>0?1:.25):1;x.fillStyle=on?`rgba(255,236,170,${on})`:'#232b44';if(on){x.shadowColor='#ffb52e';x.shadowBlur=16*on;}x.fillText(c,u+widths[i]/2,by+bh*.54);x.shadowBlur=0;u+=widths[i];});
  // The cloth in club colours falls down
  const fall=easeIn(t,T.cloth,T.cloth+1);if(fall<1){x.save();x.beginPath();x.rect(0,0,W,H*.72);x.clip();const top=by-8+fall*H*.42,h=(bh+16)*(1-fall*.35),w=(bw+16)/14,wave=i=>top+Math.sin(i+t*7)*3*(fall?2:1),hem=i=>top+h+Math.sin(i*1.7+t*6)*5;for(let i=0;i<14;i++){const left=(W-bw)/2-8+i*w;x.fillStyle=i%2?a:b;x.beginPath();x.moveTo(left,wave(i));x.lineTo(left+w+1,wave(i+1));x.lineTo(left+w+1,hem(i+1));x.lineTo(left,hem(i));x.fill();}x.restore();}
  // The legend looks at the sign first, then turns round
  const turn=easeIn(t,T.turn,T.turn+.8),joy=easeIn(t,T.turn+.7,T.turn+1.2),feet=H*.965;
  rows.forEach(row=>{for(let c=0;c<8;c++){if(c===3||c===4)continue;const art=row.art[t>T.lit-.4?1+Math.floor(t*6+c*.7)%2:0],w=art.width/8;x.drawImage(art,c*w,0,w,art.height,c*W/8,row.base-row.high+row.k*2,W/8+.6,row.high);}});
  x.fillStyle='#0006';x.beginPath();x.ellipse(W/2,feet,38*s,7*s,0,0,TAU);x.fill();x.save();x.translate(W/2,feet-142*s*.8-Math.abs(Math.sin(t*5))*6*joy);x.scale(s*.8,s*.8);drawFigure(x,who,{turn,cheer:joy});x.restore();
  if(t>T.lit)paintConfetti(x,bits,t-T.lit,W,H,['#ffd766',a,b]);
 };
 return {setup,paint,end:T.end};
}
const arenaStage=(canvas,o)=>playScene(canvas,arenaArt(o));
function arenaPhoto(club,name,you){
 const key=['arena',club,name,you&&shirtNumber(G.p)].join('|');if(PHOTOS.has(key))return PHOTOS.get(key);
 const cv=document.createElement?.('canvas'),x=cv?.getContext?.('2d');if(!x)return '';cv.width=440;cv.height=360;
 const art=arenaArt({who:person(name,{you:!!you,club}),club,title:arenaTitle(name)});art.setup(440,360,1);art.paint(x,art.end,440,360);
 const url=cv.toDataURL('image/jpeg',.88);PHOTOS.set(key,url);return url;
}
const gameWord=n=>n===1?'mecz':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'mecze':'meczów';
function arenaScene(s){
 const games=s.m+' '+gameWord(s.m);
 if(s.stand)return {t:'Trybuna Twojego imienia',sub:`<b>${esc(s.club)}</b> gra już na stadionie ${esc(arenaTitle(s.owner))}. Dlatego Twoje nazwisko dostaje główna trybuna. W tym klubie: ${games}, trofea: ${s.titles}.`,scene:{type:'arena',who:selfPerson(s.club),club:s.club,title:'Trybuna '+shirtSurname(G.p.name),button:'Dziękuję'}};
 return {t:'Stadion Twojego imienia!',sub:`<b>${esc(s.club)}</b> gra od dziś na stadionie <b>${esc(arenaTitle(G.p.name))}</b>. W tym klubie: ${games}, trofea: ${s.titles}.${G.wcode?' Tę nazwę widzą wszyscy w pokoju.':''}`,scene:{type:'arena',who:selfPerson(s.club),club:s.club,title:arenaTitle(G.p.name),button:'Wchodzę pierwszy'}};
}
// The name of the ground, wherever a club is shown. Empty for clubs without a legend.
function groundName(club){
 const a=arenaOf(G,club);if(!a)return '';
 return `<p class=ground>🏟️ <b>${esc(arenaTitle(a.name))}</b> · ${a.self?'stadion Twojego imienia':'patron: '+esc(a.name)}</p>`;
}
// After the statue the next goal is the stadium.
function arenaCard(){
 const best=clubLegacies(G).filter(x=>Object.entries(STATUE_GOAL).every(([k,v])=>x[k]>=v)).sort((p,q)=>arenaScore(q)-arenaScore(p));if(!best.length)return '';
 const mine=best.filter(x=>(G.arenas||[]).some(a=>a.club===x.club)),done=mine.find(x=>arenaOf(G,x.club)?.self)||mine[0],s=done||best[0],first=arenaOf(G,s.club);
 if(done&&first?.self)return `<section class="card statue"><h3>${esc(arenaTitle(G.p.name))}</h3><img src="${arenaPhoto(s.club,G.p.name,true)}" alt="Stadion Twojego imienia"><p class=mut>${esc(s.club)} gra na stadionie, który nosi Twoje nazwisko.</p></section>`;
 if(done)return `<section class="card statue"><h3>Trybuna ${esc(shirtSurname(G.p.name))}</h3><p class=mut>${esc(s.club)} gra już na stadionie ${esc(arenaTitle(first.name))}, więc Twoje nazwisko nosi główna trybuna.</p></section>`;
 const row=(label,k)=>`<div class="${s[k]>=ARENA_GOAL[k]?'ok':''}"><b>${Math.min(s[k],ARENA_GOAL[k])} / ${ARENA_GOAL[k]}</b><small>${label}</small></div>`;
 return `<section class="card statue"><h3>Następny krok: stadion Twojego imienia</h3><div class=statueRows>${row('sezony w klubie','seasons')}${row('mecze','m')}${row('trofea','titles')}</div><p class=mut>${first?`${esc(s.club)} gra już na stadionie ${esc(arenaTitle(first.name))}. Dla Ciebie zostaje główna trybuna.`:'Tylko największa legenda klubu dostaje stadion.'+(G.wcode?' Kto z pokoju będzie pierwszy, ten zajmie nazwę.':'')}</p></section>`;
}

// ===== MECZ GWIAZD POKOJU =====
const STAR_KIT={colors:['#14204a','#f0c75e'],pattern:'sash'},WORLD_KIT={colors:['#f4f5fa','#7a3fd0'],pattern:'plain'};
const STAR_CLUB='Drużyna pokoju';
const starPerson=p=>person(p.name,{you:!!p.self||p.name===G.p.name,pos:p.pos,club:STAR_CLUB,num:p.num,cut:p.cut||null,kit:STAR_KIT});
// Line-up, every goal as a short scene, then everybody poses for one photo.
function starPlan(s){
 const n=s.goals.length,each=clamp(17/Math.max(1,n),1.5,2.4),from=2.6;
 return {from,each,goals:s.goals.map((g,i)=>({...g,at:from+i*each})),over:from+n*each,end:from+n*each+2.2};
}
function starStage(canvas,{s,people}){
 const TAU=Math.PI*2,plan=starPlan(s),rnd=seeded('gwiazdy|'+s.y),bits=bitsOf(rnd,80),lights=bitsOf(rnd,34),cast=new Map(people.map(p=>[p.name,starPerson(p)]));
 const ours=n=>{if(!cast.has(n))cast.set(n,person(n,{you:false,club:STAR_CLUB,kit:STAR_KIT}));return cast.get(n);},theirs=new Map(s.rivals.map(r=>[r.name,person(r.name,{you:false,pos:r.pos,kit:WORLD_KIT})])),foe=n=>theirs.get(n)||person(n,{you:false,kit:WORLD_KIT});
 const row=people.map(p=>ours(p.name)),stars=s.rivals.slice(1,7).map(r=>foe(r.name)),guard=row.find(p=>p.gk)||person('Bramkarz',{you:false,pos:'GK',kit:{colors:['#1fae7a','#0d2f28'],pattern:'sleeves'}});
 let back=null;
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const r=seeded('gala|'+s.y);q.fillStyle='#060a1c';q.fillRect(0,0,W,H);
  for(let i=0;i<1500;i++){const v=r();q.fillStyle=['#f0c75e','#ffffff','#7a3fd0','#6d8fe0'][Math.floor(r()*4)];q.globalAlpha=.16+r()*.34;q.beginPath();q.arc(r()*W,H*(.16+v*.4),1.3+v*1.9,0,TAU);q.fill();}q.globalAlpha=1;
  for(const u of [.08,.36,.64,.92]){const g=q.createRadialGradient(W*u,H*.13,0,W*u,H*.13,W*.24);g.addColorStop(0,'#fffbe0bb');g.addColorStop(1,'#fffbe000');q.fillStyle=g;q.fillRect(0,0,W,H*.55);}
  const grass=q.createLinearGradient(0,H*.55,0,H);grass.addColorStop(0,'#1a6340');grass.addColorStop(1,'#35a468');q.fillStyle=grass;q.fillRect(0,H*.56,W,H*.44);for(let i=0;i<5;i++){q.fillStyle='#ffffff0e';q.fillRect(0,H*(.58+i*.09),W,H*.04);}
  q.strokeStyle='#ffffff66';q.lineWidth=3;q.beginPath();q.moveTo(0,H*.6);q.lineTo(W,H*.6);q.stroke();
 };
 const fig=(x,p,u,ground,size,pose,up=0)=>{x.fillStyle='#0005';x.beginPath();x.ellipse(u,ground,42*size,7*size,0,0,TAU);x.fill();x.save();x.translate(u,ground-142*size-up);x.scale(size,size);drawFigure(x,p,pose);x.restore();};
 const names=(x,text,u,v,size,color,max)=>{x.font=`900 ${size}px system-ui,sans-serif`;x.lineWidth=size*.28;x.lineJoin='round';x.strokeStyle='#060a1c';x.strokeText(text,u,v,max);x.fillStyle=color;x.fillText(text,u,v,max);};
 const goalScene=(x,g,q,t,W,H)=>{
  const k=H/430,d=g.us?1:-1,X=u=>g.us?W*u:W*(1-u),who=g.us?ours(g.who):foe(g.who),mate=g.us?(g.as?ours(g.as):null):stars.find(p=>p.name!==g.who);
  // The goal stands on the side the attack is going to
  x.strokeStyle='#ffffff55';x.lineWidth=1;const bulge=q>.55?Math.sin(Math.min(1,(q-.55)*4)*Math.PI)*12*k*d:0;for(let i=0;i<9;i++){x.beginPath();x.moveTo(X(.83+i*.024)+bulge,H*.47);x.lineTo(X(.83+i*.024),H*.76);x.stroke();x.beginPath();x.moveTo(X(.82),H*(.49+i*.032));x.lineTo(X(1.05),H*(.49+i*.032));x.stroke();}
  x.strokeStyle='#fff';x.lineWidth=5*k;x.beginPath();x.moveTo(X(.82),H*.76);x.lineTo(X(.82),H*.47);x.lineTo(X(1.05),H*.47);x.stroke();
  const run=easeIn(q,0,.42),shot=clamp((q-.42)/.14,0,1),pass=clamp((q-.12)/.16,0,1),face=g.us?1.36:.64;
  const keeper=g.us?theirs.get(s.rivals[0].name):guard;
  if(keeper)fig(x,keeper,X(.8),H*.79,k*.66,{turn:g.us?.72:1.28,cheer:shot*(1-easeIn(q,.6,.75)),sad:easeIn(q,.6,.75)},Math.sin(shot*Math.PI)*16*k);
  const mx=X(blend(-.02,.3,run)),sx=X(blend(.16,.52,run));
  if(mate)fig(x,mate,mx,H*.82,k*.74,{turn:face,walk:q<.42?1:.1,step:t*1.7+.4,cheer:easeIn(q,.62,.75)*.9});
  const cheer=easeIn(q,.56,.66);fig(x,who,sx,H*.955,k*blend(.92,1,cheer),{turn:blend(face,1,cheer),walk:q<.42?1:0,step:t*1.8,cheer},Math.abs(Math.sin(t*7))*9*k*cheer);
  const foot=[sx+34*k*d,H*.945],start=mate?[mx+24*k*d,H*.81]:foot,flying=shot>0,bx=flying?blend(foot[0],X(.93),shot):blend(start[0],foot[0],pass),by=flying?blend(foot[1],q>.6?blend(H*.57,H*.75,easeIn(q,.6,.8)):H*.57,shot):blend(start[1],foot[1],pass)-Math.sin(pass*Math.PI)*10*k;
  x.save();x.translate(bx,by-8*k);x.rotate(Math.min(t*14,1e4)*d*(q<.7?1:0));x.fillStyle='#fff';x.strokeStyle='#0a1022';x.lineWidth=2;x.beginPath();x.arc(0,0,9*k,0,TAU);x.fill();x.stroke();x.fillStyle='#0a1022';x.beginPath();x.arc(0,0,3.4*k,0,TAU);x.fill();x.restore();
  if(cheer>0){x.save();x.translate(W/2,H*.27);const zoom=blend(1.7,1,cheer);x.scale(zoom,zoom);x.globalAlpha=cheer;names(x,g.us?'GOOOL!':'Gol rywali',0,0,g.us?H*.095:H*.065,g.us?'#ffd766':'#d9c6ff',W*.9);names(x,`${g.min}′ ${g.who}`,0,H*.075,H*.048,'#ffffff',W*.92);if(g.as)names(x,'podanie: '+g.as,0,H*.128,H*.036,'#cfe0ff',W*.9);x.restore();}
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(back,0,0,W,H);x.textAlign='center';x.textBaseline='middle';const k=H/430;
  lights.forEach(([u,v,p])=>{const f=Math.max(0,Math.sin(t*(2+p*4)+p*40)-.9)*10;if(f){x.fillStyle=`rgba(255,255,245,${f})`;x.beginPath();x.arc(u*W,H*(.18+v*.36),2.4,0,TAU);x.fill();}});
  const now=plan.goals.findLastIndex(g=>g.at<=t),g=plan.goals[now],over=t>=plan.over,counted=plan.goals.filter(g=>t>=g.at+plan.each*.55);
  if(t<plan.from){
   // Everybody from the room walks in from the left, the world stars from the right
   const inn=easeIn(t,.1,1.5),lines=row.length>6?2:1,gap=Math.min(.2,.88/Math.ceil(row.length/lines)),big=Math.min(k*(lines>1?.72:.9),gap*W/74),far=Math.min(k*.58,W*.15/74,big*.95);
   stars.forEach((p,i)=>fig(x,p,W*(.5+(i-(stars.length-1)/2)*.15+blend(1,0,inn)),H*(lines>1?.63:.67),far,{turn:blend(.6,1,inn),walk:inn<1?1:0,step:t*1.5+i*.3}));
   for(let line=lines-1;line>=0;line--){const part=row.filter((_,i)=>i%lines===line);part.forEach((p,i)=>fig(x,p,W*(.5+((part.length-1)/2-i)*gap-blend(1,0,inn)),H*.96-line*80*big,big,{turn:blend(1.4,1,inn),walk:inn<1?1:0,step:t*1.5+i*.3,cheer:easeIn(t,1.7,2.1)*(i%2?1:.8)}));}
   x.globalAlpha=easeIn(t,.5,1);names(x,'WY kontra RESZTA ŚWIATA',W/2,H*.255,H*.062,'#ffd766',W*.94);x.globalAlpha=1;
  }else if(!over&&g)goalScene(x,g,(t-g.at)/plan.each,t,W,H);
  else{
   // Group photo
   const n=row.length,lines=n>6?2:1,up=easeIn(t,plan.over,plan.over+.7);
   for(let line=lines-1;line>=0;line--){const part=row.filter((_,i)=>i%lines===line),gap=Math.min(.24,.86/part.length),size=Math.min(k*(lines>1?.82:Math.min(1.05,1.2-n*.05)),gap*W/78);part.forEach((p,i)=>fig(x,p,W/2+(i-(part.length-1)/2)*gap*W,H*.965-line*96*size,size,{turn:1,cheer:up*(s.won?(i+line)%2?1:.8:.25)},s.won?Math.abs(Math.sin(t*5+i))*6*k*up:0));}
   if(s.won)paintConfetti(x,bits,t-plan.over,W,H,['#f0c75e','#ffffff','#5d7de0']);
   names(x,s.won?'POKÓJ OGRYWA ŚWIAT!':'ŚWIAT BYŁ LEPSZY',W/2,H*.27,H*.07,s.won?'#ffd766':'#d9c6ff',W*.94);
   names(x,'Gracz meczu: '+s.best,W/2,H*.355,H*.042,'#ffffff',W*.92);
   const flash=Math.exp(-Math.abs(t-plan.end+.7)*7)*.9;if(flash>.01){x.fillStyle=`rgba(255,255,250,${flash})`;x.fillRect(0,0,W,H);}
  }
  // Scoreboard
  const gf=counted.filter(g=>g.us).length,ga=counted.length-gf,first=plan.goals[0]?.min||90,from=g?g.min:0,next=plan.goals[now+1]?.min||90;
  const minute=over?90:g?Math.round(blend(from,next,easeIn((t-g.at)/plan.each,.8,1))):Math.floor(easeIn(t,1.6,plan.from)*first),bw=Math.min(W*.92,H*1.05),bx=(W-bw)/2;
  x.fillStyle='#04070fdd';x.strokeStyle='#f0c75e';x.lineWidth=2;x.beginPath();x.roundRect(bx,H*.03,bw,H*.14,10);x.fill();x.stroke();
  x.fillStyle='#fff';x.font=`900 ${H*.045}px system-ui,sans-serif`;x.fillText('Pokój',bx+bw*.18,H*.1,bw*.3);x.fillText('Świat',bx+bw*.82,H*.1,bw*.3);
  x.fillStyle='#ffd766';x.font=`900 ${H*.07}px "Arial Black",system-ui,sans-serif`;x.fillText(gf+' : '+ga,W/2,H*.085);x.fillStyle='#a9bfce';x.font=`800 ${H*.033}px system-ui,sans-serif`;x.fillText(over?'koniec':minute+'′',W/2,H*.143);
 };
 playScene(canvas,{setup,paint,end:plan.end});
}
// The photo keeps numbers and haircuts from that day.
function takeStarPhoto(sum){
 const s=sum.stars;if(!s||s.photo)return;
 const people=s.people.map(p=>p.self?{...roomMe(),self:true}:roomMate(p)).map(({name,pos,num,cut,self})=>({name,pos,num,...(self?{self:true}:{}),...(cut?{cut}:{})}));
 s.photo={y:s.y,club:STAR_CLUB,label:'Mecz gwiazd pokoju '+s.gf+':'+s.ga,stars:true,...(s.won?{}:{lost:true}),people:people.sort((p,q)=>p.name<q.name?-1:1)};
 G.teamPhotos=[...(G.teamPhotos||[]),s.photo].slice(-12);
}
function starScenes(s){
 const mine=s.people.find(p=>p.self),goals=s.people.filter(p=>p.g).sort((p,q)=>q.g-p.g).map(p=>esc(p.name)+(p.g>1?' ×'+p.g:'')).join(', ');
 return [{t:'Mecz gwiazd pokoju',sub:'Raz na dekadę wszyscy z pokoju grają w jednej drużynie.',scene:{type:'stars',who:selfPerson(),s,people:s.photo.people,button:'Wspólne zdjęcie'}},
  {t:`Pokój ${s.gf}:${s.ga} Gwiazdy świata`,sub:`${goals?'Gole: '+goals+'. ':''}Gracz meczu: <b>${esc(s.best)}</b>.${mine?` Twoja ocena: <b>${mine.r.toFixed(1).replace('.',',')}</b>.`:''}${s.fans?`<br>Nowi kibice: +${s.fans.toLocaleString('pl-PL')}.`:''} Zdjęcie trafia do albumu.`,scene:{type:'photo',photo:teamPhoto(s.photo),button:'Do albumu'}}];
}

// ===== KAPSUŁA CZASU =====
function capsuleArt(open,won,icon=''){
 const light=won===false?'#b7d4ff':'#ffe9a0';
 return `<svg viewBox="-20 -34 160 190" width="160" height="190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kapsuła czasu"><defs><linearGradient id="kc-m" x1="0" x2="1"><stop offset="0" stop-color="#5d6b80"/><stop offset=".3" stop-color="#f3f7fc"/><stop offset=".6" stop-color="#aab7c8"/><stop offset="1" stop-color="#4c586b"/></linearGradient><linearGradient id="kc-g" x1="0" x2="1"><stop offset="0" stop-color="#9a6512"/><stop offset=".35" stop-color="#ffe9a4"/><stop offset="1" stop-color="#a56d14"/></linearGradient><radialGradient id="kc-l${won===false?'b':'a'}"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs>
 ${open?`<circle cx="60" cy="52" r="82" fill="url(#kc-l${won===false?'b':'a'})"/>`:''}<ellipse cx="60" cy="148" rx="46" ry="6" fill="#00000066"/>
 <path d="M22 46h76v84q0 16-38 16t-38-16z" fill="url(#kc-m)" stroke="#1c2533" stroke-width="4"/><path d="M22 84h76v26H22z" fill="url(#kc-g)" stroke="#1c2533" stroke-width="3"/><circle cx="60" cy="97" r="9" fill="#1c2533"/><path d="m60 90 2.200 4.700 5 .6-3.700 3.500 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.500 5-.6z" fill="#ffe9a4"/>
 ${open?`<ellipse cx="60" cy="46" rx="38" ry="9" fill="#141b28" stroke="#1c2533" stroke-width="3"/><g transform="rotate(-7 60 20)"><path d="M30-20h60v66H30z" fill="#fff8e4" stroke="#8a6a2c" stroke-width="2.500"/><text x="60" y="12" text-anchor="middle" font-size="27">${icon}</text><path d="M39 23h42M39 31h30" stroke="#b79c62" stroke-width="2.500"/></g><path d="M22 47q38 14 76 0v14q-38 12-76 0z" fill="url(#kc-m)" stroke="#1c2533" stroke-width="3"/><circle cx="99" cy="-8" r="15" fill="${won?'#1fae66':'#5b6b85'}" stroke="#fff" stroke-width="3"/><path d="${won?'m92-8 5 6 9-11':'M93-8h12'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`:
 `<path d="M18 48V34Q20 8 60 8t42 26v14q-42 12-84 0z" fill="url(#kc-m)" stroke="#1c2533" stroke-width="4"/><path d="M18 41q42 13 84 0v8q-42 13-84 0z" fill="url(#kc-g)" stroke="#1c2533" stroke-width="2.500"/><rect x="50" y="-1" width="20" height="12" rx="5" fill="url(#kc-g)" stroke="#1c2533" stroke-width="3"/>`}</svg>`;
}
const capsuleTime=()=>UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&!!G?.p&&capsuleOpen(G)&&!LIVE.on;
function capsuleWindow(){
 return `<div class=ov data-keep=capsule><div class="bx capsuleBox"><div class=capsulePic>${capsuleArt()}</div><h2>Kapsuła czasu</h2><p>Wybierz jedno marzenie i zakop je pod murawą. Wykopiesz je dopiero po zakończeniu kariery.</p>
 <div class=pathPick>${dreamList(G).map(([id,d])=>`<button data-a=dream data-k=${id}><i>${d.icon}</i><span><b>${d.name}</b><small>„${d.wish}”</small></span></button>`).join('')}</div>
 <button class="btn s" data-a=dream data-k="">Gram bez kapsuły</button></div></div>`;
}
function capsuleCard(){
 const c=G.capsule;if(!c?.id)return '';
 if(G.phase!=='retired')return `<section class="card capsuleCard"><div class=capsulePic>${capsuleArt()}</div><div><h3>Kapsuła czasu</h3><p>Leży pod murawą klubu ${esc(c.club)} od ${c.y} roku. Otworzysz ją po zakończeniu kariery.</p></div></section>`;
 if(!c.open)return `<button class="card letterBtn capsuleBtn" data-a=capsule><span class=capsulePic>${capsuleArt()}</span><span><b>Otwórz kapsułę czasu</b><small>Zakopana w ${c.y} roku. Pamiętasz jeszcze swoje marzenie?</small></span></button>`;
 const r=capsuleResult(G);
 return `<section class="card capsuleCard ${r.won?'won':''}"><div class=capsulePic>${capsuleArt(true,r.won,r.icon)}</div><div><h3>Kapsuła czasu · ${c.y}</h3><blockquote>„${r.wish}”</blockquote><b>${r.won?'Marzenie spełnione':'Tym razem się nie udało'}</b><p>${r.won?r.name+(r.when==null?'.':', sezon '+sy(r.when)+'.'):r.name+' zostaje marzeniem. Może następna kariera?'}</p></div></section>`;
}
function capsuleImage(open,won,icon){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(capsuleArt(open,won,icon));return img;}

// ===== ZAKŁAD O FRYZURĘ: przegrany oddaje głowę w ręce zwycięzcy =====
const cutName=k=>CUTS[k]?.[0]||'Niespodzianka';
const roomPerson=uid=>[...MP.wl,...MP.finished].find(p=>p.uid===uid);
const hairInvites=()=>incomingWagers().filter(p=>p.wager.hair);
const cutFace=(name,extra)=>photoTag(person(name,extra),'face',name);
const cutGrid=(name,extra,action)=>`<div class=cutGrid>${Object.keys(CUTS).map(k=>{const inner=cutFace(name,{...extra,cut:k})+`<b>${cutName(k)}</b>`;return action?`<button data-a=${action} data-k=${k}>${inner}</button>`:`<div>${inner}</div>`;}).join('')}</div>`;
function hairButton(){
 if(!G.wcode)return '';
 const cut=cutAt(G.year),due=G.hairDue,w=G.wager,invite=hairInvites()[0];
 const worn=cut?`<div class="card cutCard">${cutFace(G.p.name,{you:true})}<div><h3>💈 ${cutName(cut.s)}</h3><p>Przegrany zakład. Tak grasz do końca sezonu.</p><small>Fryzjer: ${esc(cut.by)}</small></div></div>`:'';
 const wait=due?`<p class="card cutWait">💈 <b>${esc(due.name)}</b> wybiera dla Ciebie fryzurę. Bój się.</p>`:'';
 const text=invite?`💈 ${esc(invite.name)} chce się założyć o fryzurę!`:w?.hair?(w.accepted?`💈 Gracie o fryzurę: Ty i ${esc(w.name)}`:'💈 Zakład o fryzurę wysłany'):!w&&G.wagerYear!==G.year&&wagerPeers().some(p=>!p.wagerBusy)?'💈 Załóż się o fryzurę':'';
 return worn+wait+(text?`<button class="btn s${invite?' hairInvite':''}" data-a=barber>${text}</button>`:'');
}
function barberScr(){
 const w=G.wager,peers=wagerPeers().filter(x=>!x.wagerBusy),me={you:true};
 const status=w&&!w.hair?['W tym sezonie masz już zakład','Następny możesz założyć przed kolejnym sezonem.']:w?.cancel?['Wycofuję propozycję…','']:w&&!w.accepted?['Czekasz na odpowiedź',esc(w.name)+' ma 2 minuty na przyjęcie zakładu.']:w?.score!=null?['Czekasz na wynik',`Twój wynik: ${w.score} pkt. ${esc(w.name)} musi dokończyć sezon.`]:w?['Zakład trwa','Kto zdobędzie mniej punktów kariery w tym sezonie, idzie do fryzjera.']:G.wagerYear===G.year?['Zakład na ten sezon rozliczony','Następny możesz założyć przed kolejnym sezonem.']:null;
 const versus=w?.hair?`<div class=cutVersus>${cutFace(G.p.name,me)}<i>✂️</i>${cutFace(w.name,{you:false,pos:roomPerson(w.peer)?.pos,club:roomPerson(w.peer)?.club})}</div>`:'';
 return `<section class="card derbyBook barber"><div class=barberPole aria-hidden=true></div><small>SALON „POD PRZEGRANYM” · SEZON ${sy(G.year)}</small><h2>Zakład o fryzurę</h2>
 <p>Kto zdobędzie więcej punktów kariery w sezonie, wybiera drugiemu fryzurę. Przegrany nosi ją przez cały następny sezon: na zdjęciach, w gazecie i na gali.</p>
 ${status?`${versus}<h3>${status[0]}</h3><p>${status[1]}</p>${w?.hair&&w.offer&&!w.accepted&&!w.cancel?'<button class="btn s" data-a=wCancel>Wycofaj propozycję</button>':''}`:
 `${hairInvites().map(p=>`<div class=invite><b>${esc(p.name)} rzuca Ci wyzwanie!</b><button class=btn data-a=wAccept data-uid="${esc(p.uid)}" data-id="${esc(p.wager.id)}">Przyjmuję, włosy odrosną</button></div>`).join('')}
 ${peers.length?`<p class=wStep>Kogo wyzywasz?</p>${peers.map(p=>`<button class=wPeer data-a=wOffer data-uid="${esc(p.uid)}"><span class=cutPeer>${cutFace(p.name,{you:false,pos:p.pos,club:p.club})}<b>${esc(p.name)}<small>${esc(p.club||'')}</small></b></span><em>Załóż się →</em></button>`).join('')}`:'<p>Nikt teraz nie może się założyć. Znajomy musi być online przed tym samym sezonem.</p>'}`}
 ${UI.wagerError?'<p>Brak połączenia. Ponowię automatycznie.</p>':''}
 <h3>Tak możesz wyglądać</h3>${cutGrid(G.p.name,me)}</section><button class=btn data-a=back>Wróć</button>`;
}
function hairPickWindow(){
 const h=G.hairPick;
 return `<div class=ov data-keep="fryzura${esc(h.id)}"><div class="bx pickCut"><h2>Wygrywasz zakład!</h2><p><b>${esc(h.name)}</b> siada na fotelu. Wybierz fryzurę na cały następny sezon.</p>${cutGrid(h.name,{you:false,pos:h.pos,club:h.club},'cutpick')}</div></div>`;
}
// Called once, when both results of the bet are known.
function settleHair(game,w,sign,other){
 if(!w.hair||!sign||other<0||game.wager!==w||game.phase==='retired'&&w.score<0)return;
 const p=roomPerson(w.peer);
 if(sign>0)game.hairWon=true;
 if(sign>0)game.hairPick={id:w.id,peer:w.peer,name:w.name,pos:p?.pos||'ATT',club:p?.club||''};
 else game.hairDue={id:w.id,peer:w.peer,name:w.name,from:Date.now()};
}
let hairBusy=false;
async function syncHair(){
 const game=G,pick=game?.hairPick,due=game?.hairDue;
 if(hairBusy||!MP.ok||!(pick?.s||due))return;
 hairBusy=true;
 const row=(id,data)=>MP.db.firstRecord('wagers',game.wcode,id+'|hair',data);
 try{
  if(pick?.s){await row(pick.id,{s:pick.s});if(game===G){delete game.hairPick;save();}}
  if(due){
   let cut=await row(due.id,null);
   // Nobody picked for a day: the barber decides.
   if(!cut&&Date.now()>due.from+86400000)cut=await row(due.id,{s:Object.keys(CUTS)[Math.floor(Math.random()*9)],auto:true});
   if(cut&&game===G&&game.hairDue===due)wearCut(cut,due);
  }
 }catch(e){}
 finally{hairBusy=false;}
}
function wearCut(cut,due){
 const s=Object.hasOwn(CUTS,cut.s)?cut.s:'clown',y=['hub','playing'].includes(G.phase)?G.year:G.year+1,by=cut.auto?'Salon „Pod Przegranym”':due.name,p=roomPerson(due.peer);
 G.cuts=[...(G.cuts||[]).filter(c=>c.y!==y),{y,s,by}];delete G.hairDue;
 UI.celeb.push({t:cutName(s)+'!',sub:`Zakład to zakład. ${cut.auto?'Fryzurę wybrał salon.':'Fryzurę wybiera <b>'+esc(due.name)+'</b>.'}<br>Sezon ${sy(y)} grasz właśnie tak.`,
  scene:{type:'barber',who:person(G.p.name,{you:true,cut:null}),after:person(G.p.name,{you:true,cut:s}),barber:person(due.name,{you:false,pos:p?.pos,club:p?.club||'Salon',num:p?.num}),button:'Włosy nie ręka'}});
 save();mpPublish();mpEmit(`przegrywa zakład o fryzurę. Nowy wygląd: ${cutName(s)} 💈`);render();
}
setInterval(syncHair,5000);
const BARBER_TIMES={cut:.7,towel:3.3,show:4.1};
function barberStage(canvas,{who,after,barber}){
 const T=BARBER_TIMES,TAU=Math.PI*2,rnd=seeded('fryzjer|'+who.name),hairs=bitsOf(rnd,46),color=who.look.tint||HAIR[who.look.color],bits=bitsOf(rnd,60);let room=null;
 const setup=(W,H,ratio)=>{
  let q;[room,q]=layer(W,H,ratio);q.fillStyle='#173b3f';q.fillRect(0,0,W,H);
  for(let v=0,row=0;v<H;v+=H*.075,row++)for(let u=-(row%2)*W*.05;u<W;u+=W*.1){q.fillStyle=(row*7+Math.round(u))%5?'#1b474b':'#1f5055';q.fillRect(u+1,v+1,W*.1-2,H*.075-2);}
  const mx=W*.45,my=H*.36,R=Math.min(W*.4,H*.34);q.fillStyle='#d9a63e';q.beginPath();q.arc(mx,my,R*1.09,0,TAU);q.fill();const g=q.createLinearGradient(mx-R,my-R,mx+R,my+R);g.addColorStop(0,'#cfe6ea');g.addColorStop(.5,'#8fb3ba');g.addColorStop(1,'#5d868f');q.fillStyle=g;q.beginPath();q.arc(mx,my,R,0,TAU);q.fill();
  q.save();q.clip();q.fillStyle='#ffffff40';q.beginPath();q.moveTo(mx-R*.8,my+R*.5);q.lineTo(mx+R*.1,my-R);q.lineTo(mx+R*.4,my-R);q.lineTo(mx-R*.6,my+R*.9);q.fill();q.restore();
  q.fillStyle='#5a3820';q.fillRect(0,H*.7,W,H*.035);['#e84d5b','#f3c04a','#49b7e8','#7ad07f','#e88bd0'].forEach((c,i)=>{const u=W*(.03+i*.062);q.fillStyle=c;q.beginPath();q.roundRect(u,H*.615,W*.042,H*.085,4);q.fill();q.fillStyle='#f4f4ee';q.fillRect(u+W*.012,H*.59,W*.018,H*.025);});
 };
 const paint=(x,t,W,H)=>{
  x.drawImage(room,0,0,W,H);const s=H/250,cx=W*.45,neck=H*.62,mx=W*.45,my=H*.36,R=Math.min(W*.4,H*.34)*1.045;
  for(let i=0;i<18;i++){const w=i/18*TAU,on=t>T.show?(Math.floor(t*6)+i)%2:1;x.fillStyle=on?'#fff6cf':'#a88a4a';x.shadowColor='#ffe9a8';x.shadowBlur=on?12:0;x.beginPath();x.arc(mx+Math.cos(w)*R,my+Math.sin(w)*R,H*.011,0,TAU);x.fill();}x.shadowBlur=0;
  // Striped pole
  const pw=W*.05,px=W*.915,py=H*.07,ph=H*.3;x.save();x.beginPath();x.roundRect(px,py,pw,ph,pw/2);x.clip();x.fillStyle='#f6f6f2';x.fillRect(px,py,pw,ph);for(let i=-2;i<12;i++){x.fillStyle=i%2?'#d7263d':'#2456b8';const v=py+i*ph*.13+(t*26)%(ph*.26);x.beginPath();x.moveTo(px,v+pw*.8);x.lineTo(px+pw,v);x.lineTo(px+pw,v+ph*.07);x.lineTo(px,v+pw*.8+ph*.07);x.fill();}x.restore();x.strokeStyle='#d9a63e';x.lineWidth=3;x.beginPath();x.roundRect(px,py,pw,ph,pw/2);x.stroke();
  const shown=t>=T.show,work=t>T.cut&&t<T.towel,look=shown?after:who,shake=work?Math.sin(t*34)*.8:0;
  // Barber: the friend who has won
  x.save();x.translate(W*.83+Math.sin(t*2)*3,H*.72-Math.abs(Math.sin(t*(shown?9:3)))*(shown?6:2));x.scale(s*.92,s*.92);drawFigure(x,barber,{turn:shown?1:.84,cheer:shown?.9:.42+.06*Math.sin(t*9)});x.restore();
  // Chair, client and cape
  x.fillStyle='#8c1f2c';x.beginPath();x.roundRect(cx-62*s,neck-28*s,124*s,H,22*s);x.fill();x.strokeStyle='#4a0d16';x.lineWidth=3;x.stroke();
  x.save();x.translate(cx+shake,neck+54*s);x.scale(s,s);drawFigure(x,look,{turn:1,sad:shown||work?1:0});x.restore();
  x.fillStyle='#eef3f4';x.beginPath();x.moveTo(cx-13*s,neck-2*s);x.quadraticCurveTo(cx-56*s,neck+8*s,cx-70*s,H+4);x.lineTo(cx+70*s,H+4);x.quadraticCurveTo(cx+56*s,neck+8*s,cx+13*s,neck-2*s);x.closePath();x.fill();x.strokeStyle='#1a2a30';x.lineWidth=3;x.stroke();x.strokeStyle='#c5d2d6';x.lineWidth=2;for(const d of [-1,0,1]){x.beginPath();x.moveTo(cx+d*14*s,neck+14*s);x.lineTo(cx+d*30*s,H);x.stroke();}
  x.fillStyle='#d7263d';x.beginPath();x.roundRect(cx-15*s,neck-6*s,30*s,8*s,4*s);x.fill();
  const head=neck-19*s*who.look.height;
  if(t>T.cut){
   // Hair flies while the clippers go round the head, then lies on the cape
   hairs.forEach(([u,v,p,q])=>{const from=T.cut+u*(T.towel-T.cut-.3),age=t-from;if(age<0)return;const k=Math.min(age,.9),land=neck+(16+v*52)*s;const y=Math.min(land,head-22*s-60*s*k*(.6+p)+190*s*k*k),w=cx+(q-.5)*(30+140*k)*s;x.save();x.translate(w,y);x.rotate(q*6+k*7*p);x.fillStyle=color;x.fillRect(-4*s,-1.2*s,8*s,2.4*s);x.restore();});
  }
  if(work){
   const w=t*3.1,u=cx+Math.cos(w)*17*s,v=head-15*s+Math.sin(w*1.7)*7*s;x.strokeStyle='#10151f';x.lineWidth=3;x.beginPath();x.moveTo(u+16*s,v+8*s);x.bezierCurveTo(u+60*s,v+60*s,W*.8,H*.35,W*.79,H*.62);x.stroke();
   x.save();x.translate(u,v);x.rotate(.5+Math.sin(t*30)*.05);x.fillStyle='#10151f';x.beginPath();x.roundRect(-6*s,-6*s,31*s,13*s,5*s);x.fill();x.fillStyle='#d9a63e';x.fillRect(5*s,-3*s,10*s,3*s);x.fillStyle='#dfe6ee';x.fillRect(-11*s,-7*s,6*s,15*s);x.restore();
  }
  // A towel hides the disaster until the last moment
  if(t>T.towel-.25){
   const down=easeIn(t,T.towel-.25,T.towel+.1),off=easeIn(t,T.show-.12,T.show+.35);
   if(off<1){x.save();x.translate(cx+off*W*.6,head-6*s-(1-down)*H*.6-off*H*.35);x.rotate(off*1.6);x.fillStyle='#ffffff';x.beginPath();x.moveTo(-26*s,34*s);x.quadraticCurveTo(-36*s,-44*s,0,-46*s);x.quadraticCurveTo(36*s,-44*s,26*s,34*s);x.quadraticCurveTo(0,26*s,-26*s,34*s);x.fill();x.strokeStyle='#1a2a30';x.lineWidth=3;x.stroke();x.strokeStyle='#e88b98';x.lineWidth=4*s;x.beginPath();x.moveTo(-27*s,20*s);x.quadraticCurveTo(0,12*s,27*s,20*s);x.stroke();x.restore();}
  }
  if(shown){paintConfetti(x,bits,t-T.show,W,H,['#ff4b5c','#ffe14d','#3fb6ff','#ffffff']);const f=Math.exp(-(t-T.show)*5)*.7;if(f>.01){x.fillStyle=`rgba(255,255,255,${f})`;x.fillRect(0,0,W,H);}}
 };
 playScene(canvas,{setup,paint,end:T.show+1});
}

// ===== PIOSENKA TRYBUN: chór, bęben i słowa do śpiewania =====
// Bar positions on the scale, eight per line. All tunes are our own.
const SONG_TUNES=[
 {key:146.8,scale:[0,2,4,5,7,9,11],bpm:100,lines:[[0,0,2,2,4,4,2,2],[3,3,2,2,1,1,4,4],[0,0,2,2,4,4,5,4],[3,2,1,1,2,1,0,0],[4,7,4,7,5,4,2,4],[4,4,3,2,1,1,0,0]]},
 {key:130.8,scale:[0,2,3,5,7,8,10],bpm:104,lines:[[4,4,4,3,2,2,4,4],[3,3,3,2,1,1,3,3],[4,4,4,3,2,2,4,4],[3,2,1,1,2,1,0,0],[7,4,7,4,5,4,3,4],[4,3,2,1,2,1,0,0]]},
 {key:164.8,scale:[0,2,4,5,7,9,11],bpm:96,lines:[[2,2,2,1,0,0,2,4],[4,3,2,3,1,1,1,1],[2,2,2,1,0,0,2,4],[5,4,3,2,1,1,0,0],[4,4,7,7,5,5,4,4],[2,4,3,2,1,1,0,0]]}];
const VOWEL_SOUND={a:[720,1180],'ą':[520,880],e:[530,1750],'ę':[530,1650],i:[300,2150],o:[480,860],'ó':[330,720],u:[330,720],y:[390,1600]};
// Every syllable with its time, pitch and place in the text. The same list drives the voices and the karaoke.
function songScore(song){
 const tune=SONG_TUNES[song.tune]||SONG_TUNES[0],beat=60/tune.bpm,notes=[];
 songLines(song).forEach((text,line)=>{const list=syllables(text),step=Math.min(.5,3.5/(list.length-1));
  list.forEach(([i,vowel],n)=>{const last=n===list.length-1,deg=tune.lines[line][Math.round(n*7/(list.length-1))];
   notes.push({t:(line*4+n*step)*beat,d:(last?4-n*step-.12:step)*beat,hz:tune.key*2**((tune.scale[deg%7]+12*Math.floor(deg/7))/12),vowel,line,end:last?text.length:list[n+1][0]});});});
 return {notes,beat,length:songLines(song).length*4*beat};
}
const SOUND={ctx:null,out:null,timer:null,start:0};
const soundOn=()=>readPref('-dzwiek','1')==='1';
const setSound=on=>writePref('-dzwiek',on?1:0);
function hushSong(){
 const {ctx,out}=SOUND;SOUND.out=null;clearTimeout(SOUND.timer);if(!ctx||!out)return;musicFade(.8);
 try{out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(0,ctx.currentTime,.15);setTimeout(()=>{out.disconnect();if(!SOUND.out)ctx.suspend?.();},900);}catch(e){}
}
// A choir of plain oscillators: one set of voices, vowels made by two moving filters, a big empty stadium behind.
function singSong(song){
 hushSong();const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx||!song)return;
 try{
  const ctx=SOUND.ctx??=new Ctx();ctx.resume?.();
  const {notes,beat,length}=songScore(song),t0=ctx.currentTime+.12,rate=ctx.sampleRate,out=ctx.createGain(),stop=t0+length+1.2;out.gain.value=.5;SOUND.out=out;SOUND.end=Date.now()+(length+6)*1000;musicFade();
  const squeeze=ctx.createDynamicsCompressor();out.connect(squeeze);squeeze.connect(ctx.destination);
  const noise=ctx.createBuffer(1,rate*2,rate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const tail=ctx.createBuffer(2,rate*1.6|0,rate);for(let c=0;c<2;c++){const d=tail.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2.6;}
  const hall=ctx.createConvolver(),wet=ctx.createGain();hall.buffer=tail;wet.gain.value=.42;hall.connect(wet);wet.connect(out);
  const throat=ctx.createGain(),mouth=ctx.createGain();throat.gain.value=.16;mouth.gain.value=0;
  const vowel=[[5,1],[8,.62]].map(([q,g])=>{const f=ctx.createBiquadFilter(),v=ctx.createGain();f.type='bandpass';f.Q.value=q;v.gain.value=g*3;throat.connect(f);f.connect(v);v.connect(mouth);return f.frequency;});
  const chest=ctx.createBiquadFilter(),low=ctx.createGain();chest.type='lowpass';chest.frequency.value=320;low.gain.value=.7;throat.connect(chest);chest.connect(low);low.connect(mouth);mouth.connect(out);mouth.connect(hall);
  // Nobody in a stand sings quite in tune or quite in time.
  const voices=[[1,-14,0],[1,9,.03],[1,17,.05],[1,-24,.02],[2,-8,.04],[2,13,.01],[2,24,.06],[.5,4,.02]].map(([oct,cents,late])=>{const o=ctx.createOscillator();o.type='sawtooth';o.detune.value=cents;o.connect(throat);o.start(t0);o.stop(stop);return {f:o.frequency,oct,late};});
  notes.forEach(n=>{const t=t0+n.t;voices.forEach(v=>v.f.setTargetAtTime(n.hz*v.oct,t+v.late,.028));(VOWEL_SOUND[n.vowel]||VOWEL_SOUND.a).forEach((hz,i)=>vowel[i].setTargetAtTime(hz,t,.03));
   mouth.gain.setTargetAtTime(n.line>3?1.15:.9,t,.03);mouth.gain.setTargetAtTime(.12,t+Math.max(.06,n.d-.07),.035);});
  mouth.gain.setTargetAtTime(0,t0+length,.2);
  const burst=(t,type,hz,peak,decay,wetToo)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type=type;f.frequency.value=hz;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+decay);s.connect(f);f.connect(g);g.connect(out);if(wetToo)g.connect(hall);s.start(t,Math.random());s.stop(t+decay+.05);};
  for(let i=0;i*beat<length;i++){
   const t=t0+i*beat,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);g.gain.setValueAtTime(i%2?.5:.85,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.connect(g);g.connect(out);g.connect(hall);o.start(t);o.stop(t+.36);
   if(i%2||i>=16)burst(t+(i>=16?beat/2:0),'bandpass',1500,.5,.1,true);
  }
  // Murmur of the crowd, then a cheer
  const bed=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),level=ctx.createGain();bed.buffer=noise;bed.loop=true;tone.type='bandpass';tone.frequency.value=700;tone.Q.value=.6;level.gain.setValueAtTime(.05,t0);level.gain.setTargetAtTime(.32,t0+length-.1,.12);level.gain.setTargetAtTime(0,t0+length+.55,.25);bed.connect(tone);tone.connect(level);level.connect(out);bed.start(t0);bed.stop(stop+.6);
  SOUND.timer=setTimeout(()=>{if(SOUND.out===out)hushSong();},(length+2.4)*1000);
 }catch(e){console.error(e);hushSong();}
}
const karaokeHtml=song=>`<div class=karaoke aria-label="Słowa piosenki">${songLines(song).map((l,i)=>`<p class="${i>3?'refrain':''}"><b></b><span>${esc(l)}</span></p>`).join('')}</div>`;
// Lights up the words in time. Starting it again simply replaces the old run.
function runKaraoke(el,song){
 if(!el)return;const {notes,length}=songScore(song),lines=songLines(song),rows=[...el.children],run=el._run=(el._run||0)+1,t0=performance.now()+120;let shown=-1;
 const tick=now=>{
  if(!el.isConnected||el._run!==run)return;const t=(now-t0)/1000;let k=-1;while(k+1<notes.length&&notes[k+1].t<=t)k++;
  if(k!==shown){shown=k;const n=notes[k]||{line:-1};rows.forEach((row,i)=>{const cut=i<n.line?lines[i].length:i===n.line?n.end:0;row.classList.toggle('now',i===n.line);row.firstElementChild.textContent=lines[i].slice(0,cut);row.lastElementChild.textContent=lines[i].slice(cut);});}
  if(t<length+.4)requestAnimationFrame(tick);else rows.forEach(r=>r.classList.remove('now'));
 };
 requestAnimationFrame(tick);
}
function playSong(){
 if(!G?.song)return;setSound(true);singSong(G.song);
 const box=document.querySelector('.ov .karaoke')||document.querySelector('.karaoke');runKaraoke(box,G.song);
 const cv=document.querySelector('.ov canvas[data-scene=song]');if(cv)cv.dataset.beat=performance.now()+120;
}
const soundButton=attr=>`<button class=soundBtn ${attr} aria-label="${soundOn()?'Wycisz trybuny':'Włącz dźwięk trybun'}">${soundOn()?'🔊':'🔇'}</button>`;
function songScene(s){
 return {t:'Masz swoją piosenkę!',extra:karaokeHtml(s)+'<button class="btn songPlay" data-a=sing>▶ Posłuchaj trybun</button>',sub:`Kibice klubu <b>${esc(s.club)}</b> ułożyli ją po tym sezonie. Zabrzmi w największych meczach i ostatni raz na Twoim pożegnaniu.`,scene:{type:'song',who:selfPerson(s.club),song:s,button:'Śpiewam razem z nimi'}};
}
function songCard(){
 return G.song?`<section class="card songCard"><h3>🎵 Twoja piosenka</h3>${karaokeHtml(G.song)}<button class="btn s" data-a=sing>▶ Posłuchaj trybun</button><p class=mut>${esc(G.song.club)} · ${sy(G.song.y)}</p></section>`:'';
}
// The stand seen from the pitch; the player conducts it with both arms.
function songStage(canvas,{who,song}){
 const TAU=Math.PI*2,[a,b]=who.kit.colors,ink=isLight(a)?'#10182b':'#fff',{beat}=songScore(song),stands=6,cols=9,rnd=seeded('chór|'+who.name),notes=bitsOf(rnd,12);let back=null,rows=[];
 const setup=(W,H,ratio)=>{
  let q;[back,q]=layer(W,H,ratio);const sky=q.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#070b1d');sky.addColorStop(1,'#26385f');q.fillStyle=sky;q.fillRect(0,0,W,H);
  for(const u of [.08,.92]){const g=q.createRadialGradient(W*u,0,0,W*u,0,W*.42);g.addColorStop(0,'#fffbe6');g.addColorStop(.15,'#fff3c288');g.addColorStop(1,'#fff3c200');q.fillStyle=g;q.fillRect(0,0,W,H*.7);}
  const grass=q.createLinearGradient(0,H*.8,0,H);grass.addColorStop(0,'#1d6b45');grass.addColorStop(1,'#36a469');q.fillStyle=grass;q.fillRect(0,H*.8,W,H*.2);
  const r=seeded('sektor|'+who.club);rows=Array.from({length:stands},(_,i)=>({...fanRow(W,H*(.0165+i*.0024),ratio,r,[a,b]),base:H*(.31+i*.092)}));
 };
 const paint=(x,t,W,H)=>{
  const zero=+canvas.dataset.beat,time=zero?(performance.now()-zero)/1000:t,pulse=time/beat,sway=Math.sin(pulse*Math.PI/2);x.drawImage(back,0,0,W,H);
  rows.forEach((r,row)=>{
   x.fillStyle=row%2?'#141c34':'#101729';x.fillRect(0,r.base-r.high*.42,W,H*.11);
   for(let c=0;c<cols;c++){
    const art=r.art[row%2?2:1],w=art.width/cols,hop=Math.abs(Math.sin(pulse*Math.PI+(row%2?.4:0)))*r.k*1.1,u=c*W/cols;x.drawImage(art,c*w,0,w,art.height,u,r.base-r.high+r.k*2.2-hop,W/cols+.6,r.high);
    // Scarves stretched overhead, whole rows leaning left and right
    if((c+row)%2===0){const k=r.k,mid=u+W/cols/2+sway*k*2.2,y=r.base-r.k*6.2-hop,len=k*6.4;x.save();x.translate(mid,y);x.rotate(sway*.16);for(let i=0;i<6;i++){x.fillStyle=i%2?a:b;x.fillRect(-len/2+i*len/6,-k*.75,len/6+.5,k*1.5);}x.fillStyle=b;for(const d of [-1,1])for(let i=0;i<3;i++)x.fillRect(d*len/2+(d<0?-k*.7:0),-k*.65+i*k*.5,k*.7,k*.25);x.restore();}
   }
  });
  // The banner with the nickname ripples above the stand
  const bw=W*.78,bh=H*.135,n=30,left=(W-bw)/2,y=H*.045;for(const d of [0,1]){x.fillStyle='#c9ced8';x.fillRect(left+d*bw-2,y-H*.015,4,H*.24);}
  for(let i=0;i<n;i++){const v=y+Math.sin(time*3+i*.42)*H*.008,u=left+i*bw/n;x.fillStyle=a;x.fillRect(u,v,bw/n+.6,bh);x.fillStyle=b;x.fillRect(u,v,bw/n+.6,bh*.09);x.fillRect(u,v+bh*.91,bw/n+.6,bh*.09);}
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font=`900 ${H*.09}px "Arial Black",system-ui,sans-serif`;x.fillText(song.nick.toUpperCase(),W/2,y+bh*.53+Math.sin(time*3+6)*H*.006,bw*.92);
  x.fillStyle='#0a0f1c';x.fillRect(0,H*.79,W,H*.028);
  notes.forEach(([u,v,p],i)=>{const k=(time*.16+v+i*.07)%1;x.globalAlpha=Math.sin(k*Math.PI)*.95;x.fillStyle=i%2?'#ffe08a':'#fff';x.font=`900 ${H*(.035+p*.03)}px system-ui,sans-serif`;x.fillText(i%3?'♪':'♫',W*(.06+u*.88)+Math.sin(time*2+i)*8,H*(.72-k*.62));});x.globalAlpha=1;
  // Drum on one side, the conductor in the middle
  const hit=Math.max(0,1-(pulse%1)*3.2),du=W*.2,dy=H*.9,dr=H*.075*(1+hit*.06);x.fillStyle='#0005';x.beginPath();x.ellipse(du,H*.985,dr*1.1,H*.012,0,0,TAU);x.fill();x.fillStyle=a;x.beginPath();x.arc(du,dy,dr,0,TAU);x.fill();x.strokeStyle='#0b1020';x.lineWidth=3;x.stroke();x.fillStyle='#f6f1e2';x.beginPath();x.arc(du,dy,dr*.8,0,TAU);x.fill();x.stroke();x.fillStyle='#0b1020';x.font=`900 ${dr*.8}px system-ui,sans-serif`;x.fillText(who.number,du,dy+dr*.04);
  if(hit>.05){x.strokeStyle=`rgba(255,226,138,${hit})`;x.lineWidth=3;x.beginPath();x.arc(du,dy,dr*(1.15+(1-hit)*.5),0,TAU);x.stroke();}
  const s=H/480;x.fillStyle='#0005';x.beginPath();x.ellipse(W/2,H*.98,44*s,7*s,0,0,TAU);x.fill();x.save();x.translate(W/2,H*.98-142*s-hit*5);x.rotate(sway*.035);x.scale(s,s);drawFigure(x,who,{turn:0,cheer:.55+.45*Math.abs(Math.sin(pulse*Math.PI/2))});x.restore();
 };
 playScene(canvas,{setup,paint,end:3600});
}
// In a match the first verse runs along the bottom of the live screen.
const songDue=m=>!!G.song&&m.min>0&&m.comp!=='F'&&m.comp!=='N'&&(/— Finał$/.test(m.label||'')||!!m.duel||m.back==='ovation');
function startLiveSong(L){L.songAt=Date.now();if(soundOn())singSong(G.song);}
function liveSong(L){
 if(!L.songAt||L.done)return '';
 const {notes,length}=L.score??=songScore(G.song),t=(Date.now()-L.songAt)/1000-.12;if(t>length)return '';
 const n=notes.filter(x=>x.t<=t).at(-1)||notes[0],text=songLines(G.song)[n.line];
 return `<div class=liveSong><span>🎵 <b>${esc(text.slice(0,n.end))}</b>${esc(text.slice(n.end))}</span>${soundButton('data-l=sound')}</div>`;
}
function toggleSound(song,late=0){const on=!soundOn();setSound(on);if(on)singSong(song);else hushSong();return on;}

// ===== MUZYKA W TLE I USTAWIENIA =====
// Songs by other artists (Creative Commons BY). The licence asks for the author, the source and the changes, so each entry carries them.
const peyruisSong=(name,file)=>({name,by:'Peyruis',file:`music/${file}.mp3`,page:`https://www.free-stock-music.com/peyruis-${file}.html`,artist:'https://soundcloud.com/peyruis',src:'Free Stock Music',cc:'3.0'});
const fmaSong=(name,ft,file,page,album='single')=>({name,ft,by:'Tiga Maine',file:`music/${file}.mp3`,page:`https://freemusicarchive.org/music/tiga-maine/${album}/${page}/`,artist:'https://freemusicarchive.org/music/tiga-maine/',src:'Free Music Archive',cc:'4.0'});
const SONGS={
 love:peyruisSong('Little Love','little-love'),
 dance:peyruisSong('Dancefloor','dancefloor'),
 before:peyruisSong('Like Before','like-before'),
 funky:peyruisSong('Funky Days','funky-days'),
 groovin:peyruisSong('Groovin’','groovin'),
 eyes:peyruisSong('In The Eyes','in-the-eyes'),
 feel:peyruisSong('Feel The Love','feel-the-love'),
 call:peyruisSong('Call It Love','call-it-love'),
 make:fmaSong('Make It','','make-it','tiga-maine-make-it'),
 low:fmaSong('Low','ft. Mseventy DeeTee','low','low-ft-mseventy-deetee-1'),
 uhamba:fmaSong('Uhamba Nami','ft. Bhlaklyn & Lady Kay','uhamba-nami','tiga-maine-uhamba-nami-ft-bhlaklyn-lady-kaymp3'),
 bowu:fmaSong('Bowukuphi','ft. Mshizil SA x Bobo 7Eleven x Black Pearl & Voltage183','bowukuphi','tiga-maine-bowukuphi-ft-mshizil-sa-x-bobo-7eleven-x-black-pearl-voltage183mp3'),
 snakes:fmaSong('Snakes Remix','ft. Marka, TheeOri & ROBNORI','snakes-remix','tiga-maine-snakes-remix-ft-marka-theeori-robnori'),
 kasi:fmaSong('Kasi Rapiano','ft. Mshizil SA','kasi-rapiano','tiga-maine-kasi-rapiano-ft-mshizil-sa','amapiano-rapgawd-ep'),
 madido:fmaSong('Madido','z Mizzer ZA, ft. Dlaka Dlaka','madido','tiga-maine-mizzer-za-madido-ft-dlaka-dlaka','amapiano-rapgawd-ep')
};
// After the last song the first one starts again.
const MUSIC_PLAYLIST=['love','make','before','low','funky','kasi','dance','snakes','groovin','uhamba','eyes','madido','feel','bowu','call'].map(k=>SONGS[k]);
const trackLabel=t=>t.by+' – '+t.name;
// Every visit opens with a different song.
const firstTrack=()=>Math.floor(Date.now()/1000)%MUSIC_PLAYLIST.length;
// A short note with the author when a song starts.
function songNote(track,wait){
 if(!document.body)return;
 setTimeout(()=>{
  if(!musicOn()||MUSIC_PLAYLIST[MUSIC.track]!==track||document.hidden)return;
  // The author is shown a moment later when a big scene fills the screen.
  if(document.querySelector('#era,.reelOv,.evPage'))return songNote(track,3);
  document.querySelector('.songNote')?.remove();
  const el=document.createElement('div');el.className='songNote';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<i>♫</i><span><b>${esc(track.name)}</b>${esc(track.by)} · CC BY ${track.cc}</span>`;
  document.body.appendChild(el);setTimeout(()=>el.remove(),5200);
 },Math.max(0,wait*1000));
}
function songCredits(){
 const songs=[...MUSIC_PLAYLIST,...typeof SHOW_SONG!=='undefined'?[SHOW_SONG]:[]];
 const link=(url,text)=>`<a href="${url}" target=_blank rel=noopener>${esc(text)}</a>`;
 return `<details class=songCredits><summary>Autorzy piosenek</summary><ul>${songs.map(t=>`<li>${link(t.page,t.name+(t.ft?` (${t.ft})`:''))} · ${link(t.artist,t.by)} · ${t.src} · ${link(`https://creativecommons.org/licenses/by/${t.cc}/deed.pl`,'CC BY '+t.cc)}</li>`).join('')}</ul><p>Zmieniliśmy głośność i rozmiar plików. Skróciliśmy: Uhamba Nami, Bowukuphi, Snakes Remix, Kasi Rapiano, Madido, Funky Days, In The Eyes i Feel The Love. Drift Phonk Beat też skróciliśmy i dodaliśmy do niego nagrania trybun.</p></details>`;
}
const noteHz=m=>440*2**((m-69)/12);
const noteMidi=s=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0)+12*(+s.at(-1)+1));
// One bar of melody as [half-beat, length, midi].
function melodyBar(text){
 const slots=text.trim().split(' '),out=[];
 slots.forEach((s,i)=>{if(s==='-'){if(out.length)out.at(-1)[1]++;}else if(s!=='.')out.push([i,1,noteMidi(s)]);});return out;
}
const MUSIC={ctx:null,at:0,misses:0,rest:0,track:0,timer:null,faded:0};
const readPref=(key,other)=>{try{return localStorage.getItem(KEY+key)??other;}catch(e){return other;}};
const writePref=(key,v)=>{try{localStorage.setItem(KEY+key,String(v));}catch(e){}};
const musicOn=()=>readPref('-muzyka','1')==='1';
const musicVolume=()=>{const v=Number(readPref('-glosnosc',50));return v>=0&&v<=100?v:50;};
// Films and shows with their own sound hold the songs back. The songs return when the last holder lets go,
// in whatever order the scenes end, and a holder whose scene has disappeared is let go by the guard below.
const MUSIC_HOLDERS=new Map();
function musicHold(owner,live,time=.25){MUSIC_HOLDERS.set(owner,{live,gone:0});musicFade(time);}
function musicFree(owner,time=.8){if(MUSIC_HOLDERS.delete(owner))musicFade(time);}
const musicBusy=()=>MUSIC_HOLDERS.size>0;
// The crowd has the floor: while the chant is sung the music steps aside.
const musicLevel=()=>musicOn()&&!SOUND.out&&!musicBusy()?(musicVolume()/100)**1.6:0;
function musicFade(time=.25){const {ctx,out}=MUSIC;if(!ctx)return;MUSIC.faded=ctx.currentTime;out.gain.setTargetAtTime(musicLevel(),ctx.currentTime,time);}
// Runs with every tick, so nothing can leave the game silent for good.
function musicGuard(){
 for(const [owner,h] of MUSIC_HOLDERS){h.gone=h.live&&!h.live()?h.gone+1:0;if(h.gone>5)musicFree(owner);}
 if(SOUND.out&&SOUND.end&&Date.now()>SOUND.end)hushSong();
 const {ctx,out}=MUSIC;if(ctx?.state==='running'&&ctx.currentTime>MUSIC.faded+4&&Math.abs(out.gain.value-musicLevel())>.02)musicFade();
}
// After a call, a locked screen or another app the browser may leave the sound paused.
function wakeMusic(){
 const {ctx}=MUSIC;if(!ctx||ctx.state==='running'||ctx.state==='closed'||document.hidden||!musicOn())return;
 const now=Date.now();if(now-(MUSIC.woken||0)<1500)return;MUSIC.woken=now;startMusic();
}
// Every note is worked out once and kept, so playing it costs a phone next to nothing.
const MUSIC_VOICES={
 keys:{len:2.4,ratio:1,edge:1.1,fade:.18,ring:1.3},bell:{len:2.2,ratio:3,edge:.24,fade:.3,ring:.9},soft:{len:2.2,ratio:1,edge:.5,fade:.2,ring:.9}};
const SAMPLES=new Map();
function musicSample(ctx,kind,midi=0){
 const id=kind+midi;if(SAMPLES.has(id))return SAMPLES.get(id);
 const v=MUSIC_VOICES[kind],rate=22050,len=v?.len||2.4,buffer=ctx.createBuffer(1,rate*len|0,rate),d=buffer.getChannelData(0),w=Math.PI*2*noteHz(midi);
 for(let i=0;i<d.length;i++){
  const t=i/rate,end=Math.min(1,(len-t)/.03);let y;
  if(v)y=Math.min(1,t/.007)*(.32*Math.exp(-t/v.ring)+.68*Math.exp(-t/.4))*Math.sin(w*t+v.edge*(.12+.88*Math.exp(-t/v.fade))*Math.sin(w*v.ratio*t));
  else y=Math.min(1,t/.012)*(.4+.6*Math.exp(-t/.4))*(Math.sin(w*t)+.24*Math.sin(2*w*t)+.13*Math.sin(3*w*t));
  d[i]=y*end;
 }
 SAMPLES.set(id,buffer);return buffer;
}
function musicRig(ctx){const out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);return {ctx,out};}
function selectMusic(index){
 MUSIC.track=index;
 const select=document.querySelector('.settings [data-track]');
 if(select)select.value=String(index);
}
function advanceMusic(){selectMusic((MUSIC.track+1)%MUSIC_PLAYLIST.length);}
async function loadMusicFile(rig,file){
 const request=rig.request=new AbortController(),timeout=setTimeout(()=>request.abort(),45000);
 try{
  const res=await fetch(file,{signal:request.signal,cache:'force-cache'});
  if(!res.ok)throw new Error('HTTP '+res.status);
  // Decoding can hang on a phone that fell asleep, so the time limit covers it too.
  const late=new Promise((_,no)=>request.signal.addEventListener('abort',()=>no(new Error('late')))),buffer=await Promise.race([res.arrayBuffer().then(data=>rig.ctx.decodeAudioData(data)),late]);
  if(rig!==MUSIC.rig)return;
  rig.buffer=buffer;MUSIC.misses=0;
 }catch{
  // Offline: look for a song the browser has kept; after a full round wait half a minute.
  if(rig!==MUSIC.rig)return;
  advanceMusic();
  if(++MUSIC.misses>=MUSIC_PLAYLIST.length){MUSIC.misses=0;MUSIC.rest=rig.ctx.currentTime+30;}
 }finally{clearTimeout(timeout);rig.request=null;}
 musicTick();
}
function musicTick(){
 const {ctx,rig}=MUSIC;if(!ctx||ctx.state!=='running'||musicBusy()||!musicOn()||rig.request||ctx.currentTime<MUSIC.rest)return;
 if(MUSIC.at<ctx.currentTime)MUSIC.at=ctx.currentTime+.1;
 // Start fetching the next song during the last two seconds of the old one.
 if(MUSIC.at>=ctx.currentTime+2)return;
 if(rig.source){rig.source=null;advanceMusic();}
 const track=MUSIC_PLAYLIST[MUSIC.track];
 if(!rig.buffer){loadMusicFile(rig,track.file);return;}
 const source=rig.source=ctx.createBufferSource();
 source.buffer=rig.buffer;rig.buffer=null;source.connect(rig.out);
 source.start(MUSIC.at);songNote(track,MUSIC.at-ctx.currentTime);MUSIC.at+=source.buffer.duration;
}
// Browsers allow sound only after a tap, so the first tap in the game starts it.
function startMusic(){
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx||!musicOn()||document.hidden)return;
 clearTimeout(MUSIC.sleep);
 try{
  if(!MUSIC.ctx){
   // Mix with whatever the phone is already playing instead of stopping it.
   if(navigator.audioSession)navigator.audioSession.type='ambient';
   MUSIC.ctx=new Ctx();MUSIC.rig=musicRig(MUSIC.ctx);MUSIC.out=MUSIC.rig.out;selectMusic(firstTrack());MUSIC.timer=setInterval(()=>{wakeMusic();musicGuard();musicTick();},400);
   MUSIC.ctx.onstatechange=()=>setTimeout(wakeMusic,300);
  }
  const go=()=>{musicTick();musicFade(.6);};
  if(MUSIC.ctx.state==='running')go();else MUSIC.ctx.resume().then(go,()=>{});
 }catch(e){console.error(e);}
}
function stopMusic(){musicFade(.12);clearTimeout(MUSIC.sleep);MUSIC.sleep=setTimeout(()=>{if(!musicOn())MUSIC.ctx?.suspend();},700);}
function nextTrack(index=(MUSIC.track+1)%MUSIC_PLAYLIST.length){
 if(!MUSIC.ctx)return startMusic();
 // The old song fades away with its own output; the new one gets a fresh one.
 const {ctx,out,rig}=MUSIC;rig.request?.abort();rig.source?.stop(ctx.currentTime+.7);
 out.gain.setTargetAtTime(0,ctx.currentTime,.08);setTimeout(()=>out.disconnect(),700);
 MUSIC.rig=musicRig(ctx);MUSIC.out=MUSIC.rig.out;selectMusic(index);MUSIC.misses=MUSIC.rest=0;MUSIC.at=ctx.currentTime+.25;musicTick();musicFade(.2);
}
for(const kind of ['click','keydown'])document.addEventListener(kind,()=>{if(musicOn()&&MUSIC.ctx?.state!=='running')startMusic();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)MUSIC.ctx?.suspend();else if(MUSIC.ctx)startMusic();});
for(const kind of ['pageshow','focus'])window.addEventListener(kind,wakeMusic);
document.addEventListener('touchend',wakeMusic,{passive:true});

// ===== MUZYKA FILMU KARIERY =====
// Our own piece with a real ending. One chapter of the film lasts one bar, so its length follows the career.
// c: bass and chord (MIDI), d: the chord of the second half, m: melody, eight half-beats per bar, "-" holds the note, "." rests.
const FILM_BAR=240/88;
const FILM_ROAD=[
 {c:[38,57,62,66,69],m:'A4 - D5 - E5 - F#5 -'},{c:[37,57,61,64,69],m:'E5 - - - C#5 - A4 -'},{c:[35,54,59,62,66],m:'B4 - D5 - F#5 - A5 -'},{c:[42,54,57,61,66],m:'A5 - F#5 - - - C#5 -'},
 {c:[43,55,59,62,67],m:'B4 - D5 - G5 - F#5 -'},{c:[42,57,62,66,69],m:'F#5 - E5 - D5 - A4 -'},{c:[40,55,59,62,67],m:'G5 - F#5 - E5 - B4 -'},{c:[45,57,61,64,69],m:'E5 - - - A5 - - -'},
 {c:[35,54,59,62,66],m:'F#5 - - D5 F#5 - B5 -'},{c:[43,55,59,62,67],m:'B5 - A5 - G5 - D5 -'},{c:[40,55,59,62,67],m:'E5 - G5 - B5 - D6 -'},{c:[45,57,62,64,69],d:[45,57,61,64,67],m:'D6 - - - C#6 - E6 -'}];
const FILM_FINALE=[
 {c:[38,57,62,66,69],m:'D5 - - A5 - - F#5 E5'},{c:[37,57,61,64,69],m:'E5 - - - C#5 - E5 -'},{c:[35,54,59,62,66],m:'F#5 - - D5 - - F#5 A5'},{c:[43,55,59,62,67],m:'B5 - - - A5 - G5 -'},
 {c:[40,55,59,62,67],d:[45,57,61,64,67],m:'G5 - F#5 - E5 - C#5 -',slow:1.12},{c:[38,55,58,62,67],m:'Bb5 - - - A5 - G5 -',slow:1.3},{c:[38,57,62,66,69],m:'F#5 - - - - - - -',slow:2.5}];
// Every bar with its start and length. The road is cut from its end, so it always climbs into the finale.
function filmScore(length){
 const road=FILM_ROAD.slice(-length),bars=[{...road[0],m:'',part:'intro'},...road.map((b,i)=>({...b,part:'road',k:(i+1)/road.length})),...FILM_FINALE.map((b,i)=>({...b,part:i<5?'finale':i<6?'sigh':'last',k:1}))];
 let t=0;for(const b of bars){b.t=t;b.len=FILM_BAR*(b.slow||1);t+=b.len;}
 return {bars,finale:bars.find(b=>b.part==='finale').t,last:bars.at(-1).t,end:t};
}
const filmBarAt=(score,t)=>score.bars.findLast(b=>b.t<=t)||score.bars[0];
// A trophy rings one note of the chord sounding at that moment.
function filmBell(score,t,n){
 const b=filmBarAt(score,t),chord=(b.d&&t>=b.t+b.len/2?b.d:b.c).slice(1);
 return chord[n%chord.length]+12+(n%8>3?12:0);
}
// Three slightly detuned saws in one seamless two-second loop: a whole section for the price of one voice.
function filmSection(ctx,hz){
 const id='sekcja'+hz;if(SAMPLES.has(id))return SAMPLES.get(id);
 const rate=22050,buffer=ctx.createBuffer(1,rate*2,rate),d=buffer.getChannelData(0);
 for(const [f,phase] of [[hz-1,.1],[hz,.45],[hz+1.5,.8]]){const step=f/rate;let q=phase;
  for(let i=0;i<d.length;i++){let v=2*q-1;if(q<step){const x=q/step;v-=x+x-x*x-1;}else if(q>1-step){const x=(q-1)/step;v-=x*x+x+x+1;}d[i]+=v*.42;q+=step;if(q>=1)q--;}}
 SAMPLES.set(id,buffer);return buffer;
}
function filmRig(ctx){
 const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g;},filter=(type,hz,q,to)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(to);return f;};
 const out=gain(0,ctx.destination),glue=ctx.createDynamicsCompressor();glue.threshold.value=-16;glue.ratio.value=3;glue.attack.value=.02;glue.release.value=.3;glue.connect(out);
 const rate=ctx.sampleRate,rnd=seeded('hala'),tail=ctx.createBuffer(1,rate*1.9|0,rate),d=tail.getChannelData(0);
 let low=0;for(let i=0;i<d.length;i++){low+=(rnd()*2-1-low)*.3;d[i]=low*(1-i/d.length)**3;}
 const hall=ctx.createConvolver(),wide=ctx.createChannelMerger(2),late=ctx.createDelay(.05);hall.buffer=tail;late.delayTime.value=.017;hall.connect(wide,0,0);hall.connect(late);late.connect(wide,0,1);wide.connect(gain(.75,glue));
 const bus=(v,wet)=>{const g=gain(v,glue);g.connect(gain(wet,hall));return g;};
 const noise=ctx.createBuffer(1,rate*2,rate),n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=rnd()*2-1;
 const warm=filter('lowpass',900,.4,bus(1,.55)),choir=bus(1,.8);
 return {ctx,out,noise,keys:bus(1,.35),bells:bus(1,.6),low:bus(1,.25),drums:bus(1,.4),strings:warm,horn:filter('lowpass',1500,.5,bus(1,.5)),
  choir:gain(1,filter('bandpass',760,4,choir)),bright:gain(.5,filter('bandpass',1180,7,choir))};
}
function playFilmBar(rig,bar,t0){
 const {ctx}=rig,{part,k=0}=bar,at=s=>t0+s*bar.len/16,road=part==='road',full=part==='finale',last=part==='last';
 const tone=(kind,midi,t,len,peak,to,release=.2)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=musicSample(ctx,kind,midi);g.gain.value=peak;g.gain.setTargetAtTime(0,t+len,release);s.connect(g);g.connect(to);s.start(t);s.stop(t+len+release*6);};
 // Bowed and blown sounds: slow in, slow out, a small section on every note.
 const long=(midi,t,len,peak,to,rise=.25,fall=.3)=>{const g=ctx.createGain(),end=t+len+fall*5,base=midi<58?147:330;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(peak,t,rise);g.gain.setTargetAtTime(0,t+len,fall);for(const x of [].concat(to))g.connect(x);
  const s=ctx.createBufferSource();s.buffer=filmSection(ctx,base);s.loop=true;s.playbackRate.value=noteHz(midi)/base;s.connect(g);s.start(t,midi%7*.21);s.stop(end);};
 const hiss=(t,peak,rise,fall,hz)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=rig.noise;s.loop=true;f.type='highpass';f.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+rise+fall);s.connect(f);f.connect(g);g.connect(rig.drums);s.start(t);s.stop(t+rise+fall);};
 const timpani=(t,peak,midi=38)=>{const o=ctx.createOscillator(),g=ctx.createGain(),hz=noteHz(midi);o.frequency.setValueAtTime(hz*1.5,t);o.frequency.exponentialRampToValueAtTime(hz,t+.06);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.006);g.gain.setTargetAtTime(0,t+.02,.38);o.connect(g);g.connect(rig.drums);o.start(t);o.stop(t+2.4);};
 const halves=bar.d?[[bar.c,0,8],[bar.d,8,8]]:[[bar.c,0,16]];
 rig.strings.frequency.setTargetAtTime(full?3400:last?2200:part==='sigh'?1700:700+1900*k*k,t0,.5);
 for(const [[root,...chord],from,len] of halves){
  const t=at(from),sec=len*bar.len/16*(last?.5:.98);
  chord.forEach((m,i)=>{
   long(m,t,sec,(part==='intro'?.012:full?.066:last?.05:part==='sigh'?.044:.02+.026*k),rig.strings,part==='intro'?.9:.22,last?.8:.3);
   if(full&&i)long(m+12,t,sec,.024,rig.strings,.3);
   if((full||last||part==='sigh')&&i)long(m,t,sec,part==='sigh'?.075:.11,[rig.choir,rig.bright],.3,last?.9:.3);
  });
  const low=root>=44?root-12:root;
  tone('bass',low+12>50?low:low+12,t,Math.min(2,sec),part==='intro'?.06:.1+.08*k,rig.low);
  if(k>.45)long(low,t,sec,.055,rig.strings,.2,last?.8:.3);
  // Piano: a rolling broken chord, one long roll at the very end
  if(last)[root,root+12,...chord,...chord.map(m=>m+12),86].forEach((m,i)=>tone('keys',m,t+i*.085,3.5,.1,rig.keys,.7));
  else{const run=[...chord,...chord.slice(1,-1).reverse()],step=part==='intro'||part==='sigh'?2:full?1:2;
   for(let s=0,i=0;s<len;s+=step,i++)tone('keys',run[i%run.length]+(full&&i%2?12:0),at(from+s),1.2,(part==='intro'?.05:full?.05:.075)*(s%4?.8:1.1),rig.keys);}
 }
 melodyBar(bar.m||'. . . . . . . .').forEach(([slot,len,midi])=>{
  const t=at(slot*2),sec=(len*bar.len/8)*(last?.45:.97);
  if(road){tone('bell',midi,t,sec,.15,rig.bells);if(k>.35)long(midi,t,sec,.045*k,rig.strings,.09,.12);}
  else{long(midi-12,t,sec,part==='sigh'?.075:.14,rig.horn,.07,last?.7:.14);long(midi,t,sec,last?.05:.075,rig.strings,.08,last?.8:.14);tone('soft',midi,t,sec,.09,rig.bells);}
 });
 if(part==='intro'){timpani(at(0),.2);timpani(at(3),.12);timpani(at(8),.24);timpani(at(11),.15);hiss(at(9),.05,bar.len*7/16,.5,3500);}
 if(road){
  if(k>.25)timpani(at(0),.1+.14*k);if(k>.6)timpani(at(8),.12*k);
  if(k===1){for(let s=0;s<16;s++)timpani(at(s),.02+.0055*s,33);hiss(at(4),.07,bar.len*.75,.2,2500);}
 }
 if(full){timpani(at(0),.3);timpani(at(8),.2,33);if(bar.first)hiss(t0,.12,.004,2.6,3000);}
 if(last){timpani(t0,.3);hiss(t0,.07,.01,3.5,3500);}
}
// Plays beside the background music, on the same clock; that music waits until the film is over.
function startFilmMusic(score,bells,from=0,live=null){
 if(!musicOn())return null;
 hushSong();startMusic();const {ctx}=MUSIC;if(!ctx)return null;
 let film;
 try{
  const rig=filmRig(ctx);film={score,ctx,start:null,next:0,bell:0};score.bars.find(b=>b.part==='finale').first=true;
  while(score.bars[film.next].t<from-.01)film.next++;while(bells[film.bell]?.t<from)film.bell++;
  musicHold(film,live);rig.out.gain.value=(musicVolume()/100)**1.6*1.15;
  film.time=()=>ctx.state==='running'&&film.start!==null?ctx.currentTime-film.start:null;
  film.tick=()=>{
   if(ctx.state!=='running')return;film.start??=ctx.currentTime+.15-from;
   // A bar that is already late is skipped, never squeezed in.
   for(;film.next<score.bars.length&&score.bars[film.next].t<film.time()+1.2;film.next++)if(score.bars[film.next].t>=film.time()-.02)playFilmBar(rig,score.bars[film.next],film.start+score.bars[film.next].t);
   for(;film.bell<bells.length&&bells[film.bell].t<film.time()+.5;film.bell++){
    const b=bells[film.bell],t=film.start+b.t;if(b.t<film.time())continue;
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=musicSample(ctx,'bell',b.midi);g.gain.value=b.v;s.connect(g);g.connect(rig.bells);s.start(t);
   }
  };
  film.stop=()=>{
   if(film.over)return;film.over=true;musicFree(film);rig.out.gain.setTargetAtTime(0,ctx.currentTime,.18);setTimeout(()=>rig.out.disconnect(),1500);
   if(musicOn())nextTrack();
  };
  film.tick();return film;
 }catch(e){console.error(e);musicFree(film);return null;}
}

// Only in the career menu, next to the players' ratings.
function gearButton(){return UI.screen!=='game'||UI.tab!=='game'||UI.sub||G?.phase!=='hub'?'':'<button class=gear data-a=settings aria-label="Ustawienia"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/></svg></button>';}
const switchRow=(id,title,note,on)=>`<button class=setRow role=switch aria-checked=${on} data-set=${id}><span><b>${title}</b><small>${note}</small></span><i></i></button>`;
function settingsHtml(){
 const on=musicOn(),v=musicVolume();
 return `<div class="bx setBox" role=dialog aria-modal=true aria-label="Ustawienia"><h2>Ustawienia</h2>
 ${switchRow('music','Muzyka w tle',MUSIC_PLAYLIST.length+' piosenek na zmianę',on)}
 <label class="setVol ${on?'':'off'}"><span>Głośność muzyki <b>${v}%</b></span><input type=range min=5 max=100 step=5 value=${v} ${on?'':'disabled'}></label>
 ${on?`<div class=setTracks><select data-track aria-label="Wybierz utwór">${MUSIC_PLAYLIST.map((t,i)=>`<option value="${i}" ${MUSIC.track===i?'selected':''}>${esc(trackLabel(t))}</option>`).join('')}</select>
 <button class="btn s" data-set=next aria-label="Następny utwór" title="Następny utwór"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M5 4v16l12-8zM17 4h3v16h-3z"/></svg></button></div>`:''}
 ${songCredits()}
 ${switchRow('crowd','Śpiew trybun','Twoja piosenka w wielkich meczach',soundOn())}
 <button class=btn data-set=close>Gotowe</button>${G?.phase==='hub'&&G.hist?.length?`<div class=retireSettings>${document.getElementById?.('retireChoice')?.innerHTML||retireControl()}</div>`:''}</div>`;
}
// A window beside the game, so opening it never restarts a match or an animation.
function bodyWindow(kind,html){
 const el=document.createElement('div'),back=document.activeElement;el.className='ov '+kind;el.innerHTML=html;document.body.appendChild(el);
 const close=()=>{el.remove();document.removeEventListener('keydown',keys);back?.focus?.({preventScroll:true});},keys=e=>{if(e.key==='Escape'&&!(el.nextElementSibling?.matches('.ov')))close();};
 document.addEventListener('keydown',keys);el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-set=close]'))close();});
 el.querySelector('[data-set]')?.focus({preventScroll:true});return el;
}
function openSettings(){
 if(document.querySelector('.settings'))return;
 const el=bodyWindow('settings',settingsHtml()),redo=id=>{el.innerHTML=settingsHtml();el.querySelector(`[data-set=${id}]`)?.focus();};
 el.addEventListener('click',e=>{
  const id=e.target.closest('[data-set]')?.dataset.set;
  if(id==='music'){toggleMusic();redo(id);}
  else if(e.target.closest('[data-a=quit]'))el.remove();
  else if(id==='next')nextTrack();
  else if(id==='crowd'){setSound(!soundOn());if(!soundOn())hushSong();redo(id);}
 });
 el.addEventListener('change',e=>{if(e.target.matches('[data-track]'))nextTrack(Number(e.target.value));});
 el.addEventListener('input',e=>{if(e.target.type!=='range')return;writePref('-glosnosc',e.target.value);el.querySelector('.setVol b').textContent=e.target.value+'%';musicFade(.05);});
}

// ===== NOWA POZYCJA I ŁAWKA =====
const evText=v=>typeof v==='function'?v(G):v;
function moveLine(){
 const m=G.move,bench=onBench(G)?'<p class=moveLine><b>🪑 Sezon na ławce</b>Trener pamięta Twoją odmowę, więc część meczów zaczniesz jako rezerwowy.</p>':'';
 return bench||(m?.ok&&m.y===G.year?`<p class=moveLine><b>🔁 Nowa pozycja: ${POS[m.to].n.toLowerCase()}</b>Pierwszy sezon ${POS_PLACE[m.to]}. Zagraj na średnią 6,90, a dostaniesz 4 punkty.</p>`:'');
}
function moveWindow(c){
 const m=c.move;
 return `<div class=ov data-keep="${winId(c)}"><div class="bx sigBox"><div class=big>${m.won?'🔁':'🤷'}</div><h2>${m.won?'Trener miał rację':'Początki są trudne'}</h2><p>${m.won?`Pierwszy sezon ${POS_PLACE[m.to]} i średnia ${m.avg.toFixed(2).replace('.',',')}. Nikt już nie pamięta, że kiedyś Twoje miejsce było ${POS_PLACE[m.from]}.`:`Średnia ${m.avg.toFixed(2).replace('.',',')} ${POS_PLACE[m.to]} to jeszcze nie to. Dwa dodatkowe lata w formie zostają z Tobą, więc jest czas się nauczyć.`}</p>${m.won?'<p class=mut>+4 punkty rozwoju i pamiątka w gablocie</p>':''}<button class=btn data-a=cel>Gram dalej</button></div></div>`;
}
// ===== LICYTACJA O MIEJSCE W KLUBIE =====
const AUC={busy:false,year:0,at:0};
const auctionMine=a=>!!a&&!a.none&&!!a.men?.some(x=>x.uid===MP.uid);
const auctionPeer=a=>a.men.find(x=>x.uid!==MP.uid);
const auctionLive=()=>!!G&&G.phase==='offers'&&auctionYear(G)&&MP.ok&&!!MP.db?.firstRecord&&!!MP.db.roomPlayers;
// Someone in the middle of another story steps aside by himself.
const auctionOut=()=>!!G.saga||crisisOpen(G)||probeOpen(G);
const auctionGuest=(x,year)=>x.uid!==MP.uid&&!x.ret&&x.y===year&&['summary','events','alloc','offers'].includes(x.phase)&&isAct(x);
function readAuction(raw){
 if(!raw||raw.none||!Array.isArray(raw.men)||raw.men.length!==2||!G.clubs.some(c=>c.name===raw.club)||!Number.isFinite(raw.until))return {none:true};
 return {club:raw.club,until:raw.until,men:raw.men.map(x=>({uid:String(x.uid),name:String(x.name||'Gracz').slice(0,40),ovr:clamp(Number(x.ovr)||0,0,99)}))};
}
async function syncAuction(){
 if(AUC.busy||!auctionLive())return;
 const game=G,year=G.year,code=G.wcode,gone=()=>game!==G||game.year!==year||game.phase!=='offers';
 let a=G.auction;if(a?.y===year&&(a.over||!auctionMine(a)))return;
 AUC.busy=true;
 try{
  const row=(key,data)=>MP.db.firstRecord('auctions',code,[code,year,key].join('|'),data);
  if(a?.y!==year){
   // Everybody has to finish the season first.
   if(offWait())return;
   let raw=await row('start',null);
   if(!raw){
    const others=(await MP.db.roomPlayers(code)).filter(x=>auctionGuest(x,year));if(gone())return;
    const me=auctionOut()?[]:[{uid:MP.uid,name:G.p.name,ovr:G.p.ovr,age:G.p.age,club:clubOf().name}];
    raw=await row('start',auctionDraft(G,[...me,...others]));
   }
   if(gone())return;
   a=G.auction={y:year,...readAuction(raw)};save();render();
   if(!auctionMine(a))return;
  }
  const peer=auctionPeer(a);
  if(a.mine==null&&auctionOut()){a.mine=-1;a.seen=true;}
  if(a.mine==null&&Date.now()>=a.until)a.mine=-1;
  if(a.mine!=null&&!a.sent){const kept=await row(MP.uid,{bid:a.mine});if(gone())return;a.mine=cleanBid(kept.bid);a.sent=true;save();render();}
  const other=await row(peer.uid,null);if(gone())return;
  if(!!other!==!!a.ready){a.ready=!!other;render();}
  let proposal=null;
  if(a.sent&&other)proposal={bids:{[MP.uid]:a.mine,[peer.uid]:cleanBid(other.bid)}};
  else if(a.sent&&Date.now()>=a.until+9000)proposal={bids:{[MP.uid]:a.mine,[peer.uid]:-1}};
  const result=await row('result',proposal);if(!result||gone())return;
  const w=auctionWinner(G,a,result.bids),won=w.uid===MP.uid,bid=cleanBid(result.bids?.[MP.uid]);
  a.over={won,none:!w.uid,coin:!!w.coin,mine:bid,peer:cleanBid(result.bids?.[peer.uid])};
  settleAuction(G,won,bid);save();render();
  if(won)mpEmit('wygrywa miejsce w klubie '+a.club+(a.over.peer<0?'. '+peer.name+' odpuszcza 📩':': oddaje '+bid+'% pensji, a '+peer.name+' '+a.over.peer+'% 📩'));
 }catch{if(G===game&&G.auction?.y!==year)AUC.at=0;}
 finally{AUC.busy=false;}
}
setInterval(()=>{if(auctionLive())syncAuction();},2500);
const auctionFace=(x,me)=>`<div>${photoTag(person(x.name,me?{}:{you:false,num:MP.wl.find(p=>p.uid===x.uid)?.num}),'face')}<b>${me?'Ty':esc(x.name)}</b><small>${x.ovr} OVR</small></div>`;
const bidText=v=>v<0?'Odpuszcza':v?'−'+v+'% pensji':'Pełna pensja';
function auctionScr(){
 if(!auctionLive())return '';
 const a=G.auction;
 if(a?.y!==G.year){
  // A slow connection must not keep anybody out of the transfer window.
  if(AUC.year!==G.year){AUC.year=G.year;AUC.at=Date.now();setTimeout(()=>{if(G?.phase==='offers')render();},8100);syncAuction();}
  return Date.now()-AUC.at<8000?'<h2>🔄 Okno transferowe</h2><div class=card><p class=lead>Sprawdzamy, które kluby dzwonią…</p></div>':'';
 }
 if(!auctionMine(a)||a.seen)return '';
 const peer=auctionPeer(a),me=a.men.find(x=>x.uid===MP.uid),who=`<div class=auctionFaces>${auctionFace(me,true)}<img src="${crestImage(a.club)}" alt="">${auctionFace(peer)}</div>`,top='<h2>🔄 Okno transferowe</h2>';
 if(a.over){
  const o=a.over,line=(name,v,win)=>`<div class="${win?'win':''}"><span>${name}</span><b>${bidText(v)}</b></div>`;
  return `${top}<div class="card auctionCard"><h3>Koperty otwarte</h3><h2>${o.won?'Miejsce jest Twoje!':o.none?'Nikt nie chciał':'Miejsce zajęte'}</h2>${who}
  <div class=auctionBids>${line('Ty',o.mine,o.won)}${line(esc(peer.name),o.peer,!o.won&&!o.none)}</div>
  <p>${o.none?`Obie koperty były puste. ${esc(a.club)} szuka dalej.`:`${o.coin?'Kwoty były takie same, więc prezes rzucił monetą. ':''}${o.won?`${esc(a.club)} czeka z kontraktem na 3 lata.`:`W klubie ${esc(a.club)} zagra ${esc(peer.name)}. Pozostałe oferty dalej na Ciebie czekają.`}`}</p>
  <button class=btn data-a=aucok>${o.won?'Idę podpisać':'Zobacz inne oferty'}</button></div>`;
 }
 if(a.mine!=null)return `${top}<div class="card auctionCard"><h3>Koperta zaklejona</h3><h2>${esc(a.club)}</h2>${who}<p>${a.mine<0?'Odpuszczasz to miejsce.':'Twoja oferta: <b>'+bidText(a.mine).toLowerCase()+'</b>.'} ${a.ready?'Obie koperty leżą już na biurku prezesa…':`Czekamy na drugą kopertę. ${esc(peer.name)} ma jeszcze ${cd(a.until)} s.`}</p></div>`;
 const pick=UI.bid,pay=v=>walletE(auctionOffer(G,a.club,v).sal);
 return `${top}<div class="card auctionCard"><h3>Jedno miejsce, dwoje chętnych</h3><h2>${esc(a.club)}</h2>${who}
 <p>Klub weźmie tylko jedno z Was. Ile pensji oddasz, żeby tam zagrać? Wygrywa większa zniżka, a kopert nie widać do samego końca.</p>
 <div class=auctionSteps role=group aria-label="Ile pensji oddajesz">${AUCTION_STEPS.map(v=>`<button data-a=aucpick data-k=${v} aria-pressed=${pick===v}><b>${v?'−'+v+'%':'0%'}</b><small>${pay(v)}</small></button>`).join('')}</div>
 <button class=btn data-a=aucsend ${pick==null?'disabled':''}>${pick==null?'Wybierz kwotę':'Zaklejam kopertę: '+(pick?'−'+pick+'%':'pełna pensja')}</button><button class="btn s" data-a=aucpass>Odpuszczam</button>
 <p class=mut>Wygrana oznacza kontrakt na 3 lata. Zostało\u00a0${cd(a.until)}\u00a0s.</p></div>`;
}
// ===== MUZEUM LEGEND =====
// Everyone brings the best finished careers to the lobby. What comes from others is checked before drawing.
const HALL_MAX=10;
function cleanHall(raw){
 if(!Array.isArray(raw?.l))return {n:0,l:[]};
 const num=(v,top)=>Math.min(top,Math.max(0,Math.round(Number(v)||0))),text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const l=raw.l.slice(0,HALL_MAX).filter(x=>x&&Object.hasOwn(POS,x.p)&&text(x.n,24)).map(x=>({n:text(x.n,24),p:x.p,c:text(x.c,40),k:cleanNumber(x.k)||0,s:num(x.s,99999),m:num(x.m,5000),g:num(x.g,5000),a:num(x.a,5000),w:num(x.w,5000),v:num(x.v,50000),t:num(x.t,999),b:num(x.b,99),o:num(x.o,99),q:num(x.q,60)}));
 return {n:Math.max(l.length,num(raw.n,9999)),l};
}
function myHall(){
 const all=hofGet().filter(c=>c&&Object.hasOwn(POS,c.pos)).map(c=>({n:String(c.name||'Gracz'),p:c.pos,c:c.main||c.clubs?.at(-1)||c.club||'',k:c.num,s:careerScore(c),m:c.m,g:c.g,a:c.a,w:cleanSheets(c),v:c.saves,t:c.titles,b:c.balls,o:c.peak,q:c.seasons})).sort((a,b)=>b.s-a.s);
 return cleanHall({n:all.length,l:all.slice(0,HALL_MAX)});
}
const hallWho=x=>person(x.n,{you:false,pos:x.p,club:x.c,cut:null,...(x.k?{num:x.k}:{})});
// One bay of the room. Bays stand side by side, so walls, floor and ropes meet at the edges.
const HALL_W=150,HALL_H=260;
const HALL_POSES=[{lift:1},{arms:['hip','hip']},{arms:['up','hip']},{arms:['side','side']},{cheer:1},{arms:['hip','side']},{arms:['wide','wide']},{arms:['badge','side']}];
function hallTile(x,i,visitor){
 const who=x&&hallWho(x),guest=visitor&&{...person(visitor.name,{you:false,num:visitor.num,club:'',kit:{colors:[['#e8edf5','#22314a'],['#2f6fd0','#ffffff'],['#d9912b','#1d1408'],['#3b8f63','#ffffff'],['#8a4fd8','#ffffff']][textHash(visitor.name)%5],pattern:'plain'}})};
 return memoryImage(['sala',i===0?'złoto':'',i%HALL_POSES.length,x?[x.n,x.c,x.s,lookKey(who)].join():'pusto',guest?[guest.name,guest.number].join():''].join('|'),HALL_W,HALL_H,2,q=>{
  const wall=q.createLinearGradient(0,0,0,200);wall.addColorStop(0,'#1a0c12');wall.addColorStop(.5,'#5a1a28');wall.addColorStop(1,'#3a0f1a');q.fillStyle=wall;q.fillRect(0,0,HALL_W,200);
  q.fillStyle='#ffffff09';for(let u=0;u<HALL_W;u+=30)q.fillRect(u,0,15,176);
  q.fillStyle='#2a0a12';q.fillRect(0,168,HALL_W,34);q.fillStyle='#c9973c';for(const v of [16,168,198])q.fillRect(0,v,HALL_W,2.5);
  q.strokeStyle='#c9973c88';q.lineWidth=1.5;q.strokeRect(12,174,54,20);q.strokeRect(84,174,54,20);
  const floor=q.createLinearGradient(0,200,0,HALL_H);floor.addColorStop(0,'#5a3a22');floor.addColorStop(1,'#1e110a');q.fillStyle=floor;q.fillRect(0,200,HALL_W,60);q.strokeStyle='#00000040';q.lineWidth=1;q.beginPath();for(const v of [208,220,236]){q.moveTo(0,v);q.lineTo(HALL_W,v);}for(let u=0;u<=HALL_W;u+=25){q.moveTo(u,200);q.lineTo(u,HALL_H);}q.stroke();
  // The lamp and its light
  const cone=q.createLinearGradient(0,14,0,210);cone.addColorStop(0,x?'#fff1c4b0':'#fff1c440');cone.addColorStop(1,'#fff1c400');q.fillStyle=cone;q.beginPath();q.moveTo(66,8);q.lineTo(84,8);q.lineTo(134,212);q.lineTo(16,212);q.fill();
  q.fillStyle='#0e0a08';q.beginPath();q.roundRect(62,0,26,10,3);q.fill();q.fillStyle='#fff6d2';q.fillRect(66,9,18,2.5);
  // The plinth
  const gold=i===0&&!!x,stone=q.createLinearGradient(30,0,120,0);(gold?['#8a5206','#ffe28a','#c98a1e','#7a4806']:['#5e6470','#e3e7ee','#a9b0bd','#555b67']).forEach((c,j)=>stone.addColorStop(j/3,c));
  q.fillStyle='#0006';q.beginPath();q.ellipse(75,238,58,8,0,0,7);q.fill();q.fillStyle=stone;q.strokeStyle='#0a0806';q.lineWidth=2.5;for(const [u,v,w,h] of [[34,196,82,38],[28,190,94,9],[28,231,94,8]]){q.beginPath();q.roundRect(u,v,w,h,2);q.fill();q.stroke();}
  q.fillStyle='#120c08';q.beginPath();q.roundRect(39,202,72,26,3);q.fill();q.strokeStyle='#d9a53c';q.lineWidth=1.2;q.stroke();q.textAlign='center';q.textBaseline='middle';q.fillStyle='#ffe9b0';q.font='900 10.5px system-ui,sans-serif';q.fillText(x?who.surname:'WOLNE',75,210,66);q.fillStyle='#ffffff';q.font='700 9px system-ui,sans-serif';q.fillText(x?x.s+' pkt':'miejsce',75,221,66);
  if(x){
   beam(q,75,104,74,gold?'#ffd766':'#ffffff','44');q.save();const pose=HALL_POSES[i%HALL_POSES.length],s=pose.lift?.54:.6;q.translate(75,190-142*s);q.scale(s,s);
   const arms=pose.arms?.map(a=>POSE_ARMS[a]||ARMS[a]);drawFigure(q,who,{turn:1,...pose,...(arms?{arms}:{}),...(pose.lift?{cup:x.b?goldBall():silverCup()}:{})});q.restore();
  }else{q.globalAlpha=.8;q.fillStyle='#d8dbe2';q.strokeStyle='#8d929d';q.lineWidth=2;const sheet=new Path2D('M75 62Q96 62 97 92L112 186Q104 180 97 188 90 181 82 189 75 182 67 189 59 181 52 188 46 181 38 187L53 92Q54 62 75 62Z');q.fill(sheet);q.stroke(sheet);q.globalAlpha=1;q.fillStyle='#8d929d';q.font='900 40px system-ui,sans-serif';q.fillText('?',75,128);}
  // The rope hangs between posts on the edges of neighbouring bays
  for(const [w,c] of [[6,'#2a0508'],[3.5,'#c4203a']]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(0,222);q.quadraticCurveTo(75,264,150,222);q.stroke();}
  for(const u of [0,150]){q.fillStyle='#e0b04a';q.strokeStyle='#2a1a06';q.lineWidth=1.5;q.beginPath();q.roundRect(u-3,216,6,38,2);q.fill();q.stroke();q.beginPath();q.arc(u,214,5,0,7);q.fill();q.stroke();}
  if(guest){q.save();q.translate(118,248-142*.4);q.scale(.4,.4);drawFigure(q,guest,{turn:.08});q.restore();}
 },'image/jpeg');
}
const hallLine=x=>[POS[x.p].n.toLowerCase(),x.q?x.q+' sez.':'',x.c].filter(Boolean).join(' · ');
const hallStats=x=>[[x.s,'punkty'],[x.m,'mecze'],...(x.p==='GK'?[[x.v,'obrony'],[x.w,'czyste konta']]:x.p==='DEF'?[[x.w,'czyste konta'],[x.g,'gole']]:[[x.g,'gole'],[x.a,'asysty']]),[x.t,'trofea'],[x.b,'Złote Piłki'],[x.o,'max OVR']];
const hallPlayers=()=>UI.screen==='lobby'&&UI.lobby?.players?UI.lobby.players.map(p=>({uid:p.uid,name:p.name,num:p.num,hall:p.uid===MP.uid?myHall():cleanHall(p.hall),me:p.uid===MP.uid})):[{uid:'me',name:'Ty',hall:myHall(),me:true}];
// In the lobby everybody shows one figure, the best one, and stands in front of it.
function lobbyMuseum(){
 const owners=hallPlayers();
 return `<section class="card museumCard"><h3>Muzeum legend</h3><div class=hallStrip tabindex=0>${owners.map(p=>`<button data-a=hall data-uid="${esc(p.uid)}"><img src="${hallTile(p.hall.l[0],p.hall.l.length?0:1,p)}" alt="${esc(p.hall.l[0]?p.hall.l[0].n:'Puste miejsce')}"><b>${esc(p.name)}${p.me?' (Ty)':''}</b><small>${p.hall.n?p.hall.n+' '+legendsWord(p.hall.n):'jeszcze pusto'}</small>${owners.length===1?'<span>Wejdź do muzeum →</span>':''}</button>`).join('')}</div></section>`;
}
const legendsWord=n=>n===1?'legenda':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'legendy':'legend';
function homeMuseum(){
 const hall=myHall();if(!hall.l.length)return '';
 return `<section class="card museumCard"><h3>Twoje muzeum · ${hall.n} ${legendsWord(hall.n)}</h3><div class=hallStrip tabindex=0>${[...hall.l.slice(0,4),null].map((x,i)=>`<button data-a=hall data-uid=me data-i=${i}><img src="${hallTile(x,x?i:1)}" alt="${esc(x?x.n:'Wolne miejsce na następną legendę')}"></button>`).join('')}</div><button class="btn s" data-a=hall data-uid=me>Wejdź do muzeum</button></section>`;
}
function openHall(uid,at=0){
 if(document.querySelector('.museum'))return;
 const people=hallPlayers();let p=Math.max(0,people.findIndex(x=>x.uid===uid)),i=clamp(at,0,Math.max(0,people[p].hall.l.length-1));
 const body=()=>{
  const {name,hall,me}=people[p],x=hall.l[i];
  return `<div class="bx museumBox" role=dialog aria-modal=true aria-label="Muzeum legend"><h2>🏛️ ${me?'Twoje muzeum':'Muzeum · '+esc(name)}</h2>
  ${people.length>1?`<div class=hallTabs>${people.map((q,j)=>`<button data-set=room data-i=${j} aria-pressed=${j===p}>${esc(q.name)}</button>`).join('')}</div>`:''}
  <div class=hallStrip tabindex=0>${[...hall.l,...(hall.n<=hall.l.length?[null]:[])].map((c,j)=>`<button data-set=figure data-i=${j} aria-pressed=${j===i} ${c?'':'disabled'}><img src="${hallTile(c,c?j:1)}" alt="${esc(c?c.n+', '+c.s+' pkt':'Wolne miejsce')}"></button>`).join('')}</div>
  ${x?`<div class=hallPlaque><b>${esc(x.n)}</b><p>${esc(hallLine(x))}</p><div>${hallStats(x).map(([v,t])=>`<span><b>${v}</b>${t}</span>`).join('')}</div></div>${hall.n>hall.l.length?`<p class=mut>Stoi tu ${hall.l.length} najlepszych z ${hall.n} karier.</p>`:''}`:`<p>${me?'Tu stanie Twoja pierwsza legenda. Skończ karierę, a dostanie własną figurę.':'Tu jeszcze nikt nie stoi. Pierwsza skończona kariera dostanie własną figurę.'}</p>`}
  <button class=btn data-set=close>Wyjdź z muzeum</button></div>`;
 };
 const el=bodyWindow('museum',body()),redo=keep=>{const left=keep?el.querySelector('.hallStrip').scrollLeft:0;el.innerHTML=body();el.querySelector('.hallStrip').scrollLeft=left;};
 el.querySelector('.hallStrip').scrollLeft=Math.max(0,i*HALL_W-70);
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-set]');if(!b)return;
  if(b.dataset.set==='room'){p=+b.dataset.i;i=0;redo(false);}
  if(b.dataset.set==='figure'){i=+b.dataset.i;redo(true);}
 });
}
// ===== FILM: NAJLEPSZE AKCJE KARIERY =====
// A vertical film counted down from the tenth to the first play. Picture and sound are made here,
// played for the player and recorded at the same time, so the file is ready when the film ends.
const REEL_BAR=60/128*4,REEL_EDGE=3,REEL_CLOSE=.44,REEL_REWIND=.6,REEL_NUMBERS=['','','','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć'];
const REEL_TYPES={ATT:['solo','rocket','header','curl','volley','chip'],MID:['rocket','curl','solo','volley','chip'],DEF:['header','rocket','volley'],GK:['rocket']};
const REEL_LINES={
 solo:['Mija jednego, mija drugiego…','I wchodzi jak w masło!'],rocket:['Daleko do bramki, ale próbuje…','Co za bomba!'],header:['Dośrodkowanie w pole karne…','Głową! Nie do obrony!'],
 curl:['Rzut wolny. Mur już stoi…','Prosto w okienko!'],volley:['Piłka spada prosto na nogę…','Z pierwszej piłki! Cudo!'],chip:['Sam na sam z bramkarzem…','Podcinka! Jaki spokój!'],
 bike:['Piłka za plecami. Co teraz?','Przewrotka! Niewiarygodne!'],pass:['Podnosi głowę i widzi kolegę…','Podanie marzenie i jest gol!'],save:['Strzał z bliska…','Obronione! Nie do wiary!'],tackle:['Kontra rywali. Został jeden obrońca…','Czyściutko! Sama piłka!'],
 low:['Strzał po ziemi, tuż przy słupku…','Końcami palców! Jest!'],duel:['Napastnik wychodzi sam na sam…','Wyjście i po strachu!'],clear:['Bramkarz minięty, bramka pusta…','Wybite z samej linii!']};
const REEL_ALIKE={save:['save','low','duel'],tackle:['tackle','clear']};
const noName=(name,extra)=>({...person(name,extra),surname:''});
const REEL_SHOUT={goal:'GOOOL!',pass:'ASYSTA!',save:'PARADA!',tackle:'CZYSTO!'};
function reelTitle(list){
 const n=list.length,few=n<5,what=list.every(m=>m.k==='goal')?['gole','goli']:list.every(m=>m.k==='save')?['parady','parad']:['akcje','akcji'];
 return capital(REEL_NUMBERS[n])+' '+(few?'najlepsze':'najlepszych')+' '+what[few?0:1];
}
function reelPlan(){
 const list=reelList(G);if(list.length<3)return null;
 const said=new Set(),used=new Set(),c=G.career,extra=typeof EPIC_LINES!=='undefined'?EPIC_LINES:{};let last='',signed=0,at=REEL_BAR*REEL_EDGE;
 const clips=list.slice().reverse().map((m,i)=>{
  const no=list.length-i,r=seeded(['akcja',m.y,m.opp,m.label].join('|')),pos=m.k==='save'?'GK':G.p.pos,types=(REEL_ALIKE[m.k]||REEL_TYPES[pos]).filter(t=>t!==last);
  // The signature move is worth showing, but not in every second clip.
  const modern=typeof reelTypeFor==='function',sig=modern?rmSignature(m.sig):m.sig;
  const own=signed<3&&sig!==last&&sig,big=m.g>=3||m.min>=85||/— Finał$/.test(m.label);
  const type=modern?reelTypeFor(m.k,pos,own,r,last,big,signed>=3?sig:'',used):m.k==='pass'?'pass':m.k==='goal'&&own&&REEL_TYPES[pos].concat('bike').includes(own)?own:types[Math.floor(r()*types.length)];
  if(type===sig)signed++;used.add(type);last=type;
  const line=typeof reelLine==='function'?reelLine(type,r):REEL_LINES[type];
  const age=m.age,years=age%10>1&&age%10<5&&(age<12||age>14)?'lata':'lat';
  // The weather and the setting have their own dice, so the plays stay the same.
  const w=seeded(['pogoda',m.y,m.opp,m.label].join('|')),final=/— Finał$/.test(m.label),stage=final?'final':big||m.comp==='N'||/DERBY/.test(m.label)||no<4?'big':'normal',sky=w(),weather=sky<.17?'rain':sky<.28&&!final?'snow':sky<.38&&!final?'fog':'';
  const some=list=>list?.length?list.filter(t=>!said.has(t))[Math.floor(w()*list.filter(t=>!said.has(t)).length)]:'';
  const lead=[final&&(some(extra.final)||'Finał. Stadion wstrzymuje oddech…'),m.min>=85&&m.gf>=m.ga&&m.gf-m.ga<2&&m.min+'. minuta. Ostatnia szansa…',m.k==='goal'&&m.g===3&&'Dwa gole już są. Pora na trzeci…',/DERBY/.test(m.label)&&'Derby. Tu nikt nie odpuszcza…',m.comp==='N'&&'Gra Polska. Cały kraj patrzy…',age<=18&&`Dopiero ${age} ${years} i zero strachu…`,age>=35&&`${age} ${years} i dalej ten sam błysk…`,weather&&some(extra[weather])].find(t=>t&&!said.has(t))||line[0];
  said.add(lead);
  const top=no===1,slow=no<4,len=REEL_BAR*(top?5:slow?2.5:2),kick=REEL_BAR*(top?1:.75),hit=REEL_BAR*(top?2:slow?1.5:1.25),again=top?REEL_BAR*3.25:0,cheer=len-REEL_CLOSE-(again||hit),wow=final||m.min>=88||typeof rmBig!=='undefined'&&rmBig[m.k].includes(type),clip={...m,no,type,at,len,kick,hit,again,wow,cheer,slow,replay:top,stage,weather,second:some(extra.replay)||'Jeszcze raz, zza bramki…',dir:r()<.5?-1:1,night:r()<.65,who:lookIn(m.y,m.club,pos),lead,cry:line[1],pose:Math.floor(r()*REEL_POSES.length),
   cup:/— Finał$/.test(m.label)&&(m.gf>m.ga||m.pen==='k+'),
   foes:[0,1,2,3].map(j=>noName([m.opp,'rywal',j].join(' '),{you:false,pos:'DEF',club:m.opp,cut:null})),keeper:person(m.opp+' bramkarz',{you:false,pos:'GK',club:m.opp,cut:null}),mate:noName(['druzyna',m.club,m.y].join(' '),{you:false,pos:'ATT',club:m.club,cut:null})};
  at+=len;return clip;
 });
 const w=seeded('klamra|'+c.name),pick=(list,k,none)=>list?.length?list[Math.floor(k*list.length)]:none,road=w();
 return {title:reelTitle(list),kid:pick(extra.kid,road,'Tu wszystko się zaczęło…'),star:pick(extra.star,road,'A tu wszyscy znają to nazwisko!'),legend:pick(extra.legend,w(),'Tej kariery nikt nie zapomni.'),clips,end:at,total:at+REEL_BAR*REEL_EDGE,name:c.name,who:clips.at(-1).who,totals:[[c.m,'mecze'],...endNumbers(c.pos,c).slice(0,2),[c.titles,'trofea']]};
}
// ----- Rysunek -----
const REEL_POSES=[['sky','sky'],['ear','hip'],['siu','siu'],['wide','wide'],['up','hip'],['heart','heart'],['badge','sky'],['hush','hip'],['flex','flex']];
const REEL_GOAL={u:62,v:186,w:236,h:104,line:290};
const reelScale=v=>.36+(v-REEL_GOAL.line)*.0031,easeOut=k=>1-(1-k)**3,mixTo=(a,b,k)=>a+(b-a)*k;
function reelText(x,text,u,v,size,{max=324,fill='#ffffff',edge='#070b16',wide=6,align='center'}={}){
 x.textAlign=align;x.textBaseline='middle';x.font=`900 ${size}px system-ui,sans-serif`;const k=Math.min(1,max/x.measureText(text).width);if(k<1)x.font=`900 ${size*k}px system-ui,sans-serif`;
 x.lineJoin='round';x.lineWidth=wide;x.strokeStyle=edge;x.strokeText(text,u,v);x.fillStyle=fill;x.fillText(text,u,v);return x.measureText(text).width;
}
const reelGold=(x,v,h)=>{const g=x.createLinearGradient(0,v-h/2,0,v+h/2);g.addColorStop(0,'#fff8cf');g.addColorStop(.5,'#ffd24a');g.addColorStop(1,'#e8941e');return g;};
// Two lines at most, split where they are closest in length.
function reelCaption(x,text,v,{size=27,fill='#ffffff'}={}){
 x.font=`900 ${size}px system-ui,sans-serif`;const words=text.replace(/ (\p{L}) /gu,' $1\u00a0').split(' ');let rows=[text];
 if(x.measureText(text).width>318)rows=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]).sort((a,b)=>Math.max(...a.map(s=>x.measureText(s).width))-Math.max(...b.map(s=>x.measureText(s).width)))[0];
 rows.forEach((s,i)=>reelText(x,s,180,v+(i-(rows.length-1)/2)*size*1.16,size,{max:326,fill,wide:7}));
}
// The stadium stays still, so it is painted once per clip.
function reelStadium(c){
 const cv=document.createElement('canvas');cv.width=720;cv.height=1280;const x=cv.getContext('2d'),r=seeded('stadion|'+c.opp+c.y),[a,b]=c.club==='Polska'?['#ffffff','#dc143c']:clubColors(c.club);x.scale(2,2);
 const sky=x.createLinearGradient(0,0,0,170);(c.night?['#050a1c','#16305c']:['#3f8fd8','#cfeaff']).forEach((v,i)=>sky.addColorStop(i,v));x.fillStyle=sky;x.fillRect(0,0,360,300);
 const back=x.createLinearGradient(0,90,0,272);back.addColorStop(0,'#0c1322');back.addColorStop(1,'#22304c');x.fillStyle=back;x.beginPath();x.moveTo(0,84);x.quadraticCurveTo(180,124,360,84);x.lineTo(360,272);x.lineTo(0,272);x.fill();
 for(let v=112,row=0;v<250;v+=7.4,row++)for(let u=(row%2)*4-2;u<364;u+=8){const w=r(),bend=((u-180)/180)**2*24;x.globalAlpha=(.4+.5*(v-100)/150);x.fillStyle=w<.42?a:w<.72?b:w<.86?'#e9c7a2':'#26324a';x.beginPath();x.arc(u+w*2,v-bend+6,3.1,0,7);x.fill();}x.globalAlpha=1;
 x.fillStyle='#080c16';x.beginPath();x.moveTo(0,52);x.quadraticCurveTo(180,96,360,52);x.lineTo(360,88);x.quadraticCurveTo(180,126,0,88);x.fill();
 if(c.night)for(const u of [34,126,234,326]){const v=70+(1-((u-180)/180)**2)*19;beam(x,u,v,110,'#fff6d6','cc');x.fillStyle='#ffffff';for(let i=-2;i<3;i++){x.beginPath();x.arc(u+i*7,v,3,0,7);x.fill();}}
 ledBoard(x,capital(c.club),isLight(a)?'#101a30':a,isLight(a)?'#ffffff':isLight(b)?b:'#ffffff',252,20);
 const grass=x.createLinearGradient(0,272,0,640);grass.addColorStop(0,'#3fae62');grass.addColorStop(1,'#0f5a30');x.fillStyle=grass;x.fillRect(0,272,360,368);
 // Mown stripes and the penalty area
 x.fillStyle='#ffffff12';for(let i=0,v=272;v<640;i++){const h=9+i*7;if(i%2)x.fillRect(0,v,360,h);v+=h;}
 x.strokeStyle='#ffffffd0';x.lineWidth=2.6;const dress=()=>{if(c.stage&&typeof reDress==='function'){x.save();reDress(x,c);x.restore();}return cv;};if(typeof rmPitch==='function'&&rmPitch(x,c))return dress();
 x.beginPath();x.moveTo(0,290);x.lineTo(360,290);x.moveTo(26,290);x.lineTo(0,318);x.moveTo(334,290);x.lineTo(360,318);x.moveTo(40,290);x.lineTo(14,322);x.lineTo(346,322);x.lineTo(320,290);x.stroke();
 x.lineWidth=3.2;x.beginPath();x.moveTo(-40,402);x.lineTo(400,402);x.stroke();x.beginPath();x.ellipse(180,402,86,30,0,0,Math.PI);x.stroke();x.fillStyle='#ffffffd0';x.beginPath();x.ellipse(180,356,5,2.6,0,0,7);x.fill();
 return dress();
}
// The net gives way where the ball lands.
function reelNet(x,hit,push){
 const {u,v,w,h}=REEL_GOAL,at=(p,q)=>{const d=hit?Math.exp(-((p-hit[0])**2+(q-hit[1])**2)/1300)*push:0;return [p+(p-180)*-.05*d,q-d*13];};
 x.fillStyle='#06102233';x.fillRect(u,v,w,h);x.strokeStyle='#ffffff8a';x.lineWidth=1.1;x.beginPath();
 for(let p=u;p<=u+w+.1;p+=w/22)for(let i=0;i<=9;i++)x[i?'lineTo':'moveTo'](...at(p,v+h*i/9));
 for(let q=v;q<=v+h+.1;q+=h/10)for(let i=0;i<=22;i++)x[i?'lineTo':'moveTo'](...at(u+w*i/22,q));
 x.stroke();
}
function reelPosts(x){const {u,v,w,h}=REEL_GOAL;x.lineJoin='round';for(const [z,col] of [[9.5,'#0a0f1a'],[5.6,'#ffffff']]){x.strokeStyle=col;x.lineWidth=z;x.beginPath();x.moveTo(u,v+h);x.lineTo(u,v);x.lineTo(u+w,v);x.lineTo(u+w,v+h);x.stroke();}}
// Somebody standing on the grass at (u,v). rot turns the body, low brings it to the ground.
function reelMan(x,who,{u,v,rot=0,hop=0,low=0,grow=1,...pose}){
 const s=reelScale(v)*grow;x.fillStyle='#00000055';x.beginPath();x.ellipse(u,v,(26+low*34)*s,7*s,0,0,7);x.fill();
 x.save();x.translate(u,v-hop-(140-112*low)*s);x.rotate(rot);x.scale(s,s);drawFigure(x,who,pose);x.restore();
}
// Everything that happens in one play. p: the run-up, f: the flight, a: seconds after the end of the flight.
function reelAct(c,p,f,a){
 const d=c.dir,men=[],late=clamp(a/.35,0,1),swing=f>0&&f<.35?{walk:2.6,step:.75}:null,corner=180+d*92;
 const arch=(from,to,k,h=0,bend=0)=>({u:mixTo(from[0],to[0],k)+bend*4*k*(1-k),v:mixTo(from[1],to[1],k),z:mixTo(from[2],to[2],k)+h*4*k*(1-k)});
 const fall=(ball,k)=>({u:ball[0],v:288,z:ball[2]*(1-k*k)+3});
 const hero=o=>men.push({who:c.who,me:true,turn:.13,...o}),foe=(i,o)=>men.push({who:c.foes[i],turn:.9,...o}),keep=o=>men.push({who:c.keeper,turn:1,arms:[POSE_ARMS.stop,POSE_ARMS.stop],...o});
 // The keeper is always a moment too late.
 const dive=(side=d,k=clamp((f-.35)/.65,0,1)+late*.12)=>{const e=easeOut(Math.min(1,k));keep({u:180+side*56*e,v:289,rot:side*1.25*e,hop:Math.sin(Math.min(1,k)*Math.PI*.8)*20,low:.75*late,arms:[ARMS.up,ARMS.up]});};
 let ball,trail=0,fire=0;
 const shoot=(from,to,h,bend)=>f<1?arch(from,to,f,h,bend):fall(to,clamp(a/.5,0,1));
 if(typeof REEL_MOVES!=='undefined'&&Object.hasOwn(REEL_MOVES,c.type))return REEL_MOVES[c.type].act(c,p,f,a,{men,d,hero,foe,keep,dive,shoot,arch,fall,corner,late,swing});
 if(c.type==='solo'){
  const path=k=>[180-d*Math.cos(k*Math.PI*1.9)*78*(1-k*.35),500-112*k],[u,v]=path(p);
  hero({u:u+f*d*12,v:v-f*10,walk:1.15,step:p*3.6,...swing,rot:Math.sin(p*Math.PI*1.9)*.16*d});
  [[.3,452],[.66,414]].forEach(([when,v],i)=>{const k=clamp((p-when)/.2,0,1),w=path(when)[0];foe(i,{u:w+(i?1:-1)*d*(mixTo(44,24,p)+k*(i?78:58)),v:v-14,grow:.9,rot:(i?-1:1)*d*1.35*easeOut(k),low:.95*k,walk:k?0:.8,step:p*3});});
  dive(-d);const [bu,bv]=path(1);ball=f>0?shoot([bu+10,bv,4],[corner,290,14],4):{u:u+14*reelScale(v)*2+Math.sin(p*22)*4,v:v+3,z:4};trail=.6;
 }else if(c.type==='curl'){
  hero({u:180-d*mixTo(130,94,p),v:mixTo(510,470,p),walk:p>.35?1.1:0,step:p*2.6,...swing,rot:f?-d*.12:0,...(typeof rmKick==='function'?rmKick(d,rmStrike(p,f)):null)});
  for(let i=0;i<4;i++)foe(i,{u:180+d*(8+i*24),v:376,hop:Math.sin(clamp(f*1.6,0,1)*Math.PI)*20,arms:[ARMS.hip,ARMS.hip],turn:1});
  dive();ball=shoot([180-d*52,470,4],[corner,290,88],116,d*58);trail=1;
 }else if(c.type==='rocket'||c.type==='volley'){
  const fly=c.type==='volley',from=[180-d*50,fly?452:482,fly?26:4];
  hero({u:180-d*mixTo(124,fly?68:95,easeOut(p)),v:mixTo(from[1]+32,from[1],p),walk:1,step:p*3,...swing,rot:f?-d*(fly?.34:.16):0,hop:fly&&f>0&&f<.6?10:0,...(!fly&&typeof rmKick==='function'?rmKick(d,rmStrike(p,f)):null)});
  foe(0,{u:180+d*mixTo(116,84,p),v:396,rot:d*.7*easeOut(f),low:.35*f,walk:.9*(1-f),step:p*3});foe(1,{u:180-d*96,v:368,walk:.6*(1-f),step:p*2});
  dive();ball=f>0?shoot(from,[180+d*(fly?74:88),290,fly?76:64],fly?16:8):fly?{u:mixTo(180-d*190,from[0],p),v:from[1],z:from[2]+(1-p)*(1-p)*300}:{u:mixTo(180-d*86,from[0],p),v:from[1],z:4};trail=1;fire=f>0?1:0;
 }else if(c.type==='chip'){
  hero({u:180-d*mixTo(102,58,p),v:mixTo(500,424,p),walk:1.05,step:p*3.4,...swing,...(typeof rmKick==='function'?rmKick(d,rmStrike(p,f)):null)});
  const k=easeOut(clamp(p*.7+f*.6,0,1));keep({u:180+d*10*k,v:mixTo(289,352,k),rot:d*1.35*easeOut(clamp(f*2.2,0,1)),low:.8*clamp(f*2.2,0,1)});foe(0,{u:180-d*108,v:mixTo(470,418,p),walk:1,step:p*3.2});
  ball=f>0?shoot([180-d*24,424,4],[180+d*18,290,34],118):{u:180-d*mixTo(66,24,p),v:mixTo(497,426,p),z:4+Math.abs(Math.sin(p*12))*3};trail=.8;
 }else if(c.type==='header'){
  const jump=Math.sin(clamp((p-.62)/.38*.5+f*.9,0,1)*Math.PI)*44,head=[180-d*16,366,118];
  hero({u:180-d*mixTo(74,28,easeOut(p)),v:mixTo(430,370,p),hop:jump,walk:p<.7?1:.3,step:p*3,arms:[ARMS.wide,ARMS.wide],rot:f>0?d*.24:-d*.16*p,nod:f>0?1:0});
  foe(0,{u:180+d*20,v:362,hop:jump*.45});foe(1,{u:180-d*88,v:352,walk:.5,step:p*2});dive();
  ball=f>0?shoot(head,[corner,290,16],0):arch([180-d*230,430,10],head,p,62);trail=.8;
 }else if(c.type==='bike'){
  const k=clamp((p-.6)/.4,0,1),spin=k*2.2+f*.35,down=clamp((f-.35)/.5,0,1),at=[180+d*44,408,215];
  hero({u:180-d*12,v:408,turn:.96,hop:Math.sin(k*Math.PI/2)*(1-down)*38,low:.8*down,rot:-d*mixTo(spin,1.5,down),walk:0,legs:typeof rmLegs==='function'?rmLegs(d,k*(1-down),[-41,86,-66,113],[36,89,51,118]):null,arms:[ARMS.wide,ARMS.wide],face:'shout'});
  foe(0,{u:180+d*125,v:380,turn:.8});foe(1,{u:180-d*133,v:372});dive(-d);
  ball=f>0?shoot(at,[180-d*94,290,87],29):arch([180+d*200,440,30],at,p,57);trail=1;fire=f>0?1:0;
 }else if(c.type==='pass'){
  const q=clamp(p/.42,0,1),g=clamp((p-.42)/.58,0,1),from=[180-d*78,478,4],to=[180+d*52,366,4];
  hero({u:180-d*mixTo(116,92,q),v:mixTo(506,482,q),walk:g>0&&g<.25?2.6:g?0:1,step:g?.75:p*4,arms:f>0?[ARMS.up,ARMS.up]:null});
  men.push({who:c.mate,turn:.13,u:180+d*mixTo(128,66,p),v:mixTo(452,370,p),walk:1.1,step:p*3.6,...swing});
  [0,1].forEach(i=>foe(i,{u:180+(i?1:-1)*mixTo(34,20,p)-d*8,v:404+i*18,walk:.7*(1-f),step:p*2.4,rot:(i?1:-1)*.2*g}));dive(-d);
  ball=f>0?shoot(to,[180+d*88,290,22],6):g>0?arch(from,to,g,16):{u:from[0],v:from[1],z:4};trail=1;
 }else if(c.type==='duel'){
  const out=clamp(p*.45+f*.55,0,1),spot=[180+d*10,384,34],swat=clamp(a/.6,0,1);
  men.push({who:c.foes[0],turn:.13,u:180-d*mixTo(118,74,p),v:mixTo(520,462,p),walk:1.1,step:p*3.4,...swing,arms:a>.12?[POSE_ARMS.sky,POSE_ARMS.sky]:null});foe(1,{u:180+d*118,v:mixTo(420,396,p),walk:1,step:p*3});
  hero({turn:1,face:'shout',u:180+d*20*out,v:mixTo(291,378,easeOut(out)),walk:f?0:.9,step:p*3.4,rot:d*.5*f,low:.5*f,arms:f>0?[ARMS.wide,ARMS.wide]:[POSE_ARMS.stop,POSE_ARMS.stop]});
  ball=f<=0?{u:180-d*mixTo(104,58,p),v:mixTo(517,458,p),z:4}:f<1?arch([180-d*58,458,4],spot,f,6):{u:spot[0]-d*170*swat,v:384+20*swat,z:34+120*swat-60*swat*swat};trail=1;
 }else if(c.type==='clear'){
  const k=easeOut(f),out=clamp(a/.7,0,1),spot=[180+d*64,291,16];
  men.push({who:c.foes[0],turn:.13,u:180-d*mixTo(66,30,p),v:mixTo(470,416,p),walk:1.1,step:p*3.2,...swing,arms:a>.12?[POSE_ARMS.sky,POSE_ARMS.sky]:null});
  keep({u:180-d*70,v:mixTo(300,352,p),rot:-d*1.3*easeOut(clamp((p-.45)/.4,0,1)),low:.85*clamp((p-.45)/.4,0,1)});
  hero({turn:.8,u:180+d*mixTo(150,mixTo(118,74,k),p),v:mixTo(330,293,p),walk:f?2:1.2,step:f?.75:p*4,rot:d*.95*k,low:.66*k,arms:f?[ARMS.back,ARMS.wide]:null});
  ball=f<=0?{u:180-d*mixTo(54,20,p),v:mixTo(468,414,p),z:4}:f<1?arch([180-d*20,414,4],spot,f,8):{u:spot[0]+d*150*out,v:291+90*out,z:16+Math.sin(out*Math.PI)*70};trail=1;
 }else if(c.k==='save'){
  const low=c.type==='low',k=easeOut(clamp(f*1.15,0,1)),spot=low?[180+d*98,292,13]:[180+d*84,292,74],swat=clamp(a/.6,0,1);
  men.push({who:c.foes[0],turn:.13,u:180-d*mixTo(70,34,p),v:mixTo(448,406,p),walk:1,step:p*3,...swing,arms:a>.12?[POSE_ARMS.sky,POSE_ARMS.sky]:null});
  men.push({who:c.foes[1],turn:.13,u:180+d*98,v:398,walk:.5*(1-f),step:p*2});
  hero({turn:1,face:'shout',u:180+d*(f?52*k:Math.sin(p*14)*4),v:291,rot:d*1.2*k,hop:f?Math.sin(Math.min(1,k*.62)*Math.PI)*(low?6:24)*(1-swat):Math.abs(Math.sin(p*14))*3,low:low?Math.max(.7*k,.75*swat):.75*swat,arms:f?[ARMS.up,ARMS.up]:[POSE_ARMS.stop,POSE_ARMS.stop]});
  ball=f<=0?{u:180-d*mixTo(56,24,p),v:mixTo(446,404,p),z:4}:f<1?arch([180-d*24,402,4],spot,f,12):{u:spot[0]+d*150*swat,v:292+34*swat,z:Math.max(4,spot[2]+90*swat-80*swat*swat)};trail=1;fire=f>0&&f<1?1:0;
 }else{
  const k=easeOut(f),out=clamp(a/.7,0,1);
  men.push({who:c.foes[0],turn:.13,u:180-d*56,v:mixTo(512,424,Math.min(1,p*.75+f*.25)),walk:out?0:1.1,step:p*3.6+f,rot:-d*.9*out,low:.6*out,arms:out?[ARMS.wide,ARMS.wide]:null});
  hero({turn:.62,u:180+d*(147-34*p-49*k),v:mixTo(440,409,p),walk:f?1.8:1.1,step:f?.75:p*4,rot:d*1.02*k,low:.72*k,arms:f?[ARMS.back,ARMS.wide]:null});
  keep({u:180,v:289,hop:Math.abs(Math.sin(p*9))*3});
  const v=mixTo(500,412,Math.min(1,p*.75+f*.25));ball=f<1?{u:180-d*8,v:v-4,z:4}:{u:180-d*(8+190*out),v:408-20*out,z:4+Math.sin(out*Math.PI)*60};trail=f>=1?1:0;
 }
 return {men,ball,trail,fire};
}
function reelBall(x,ball,{trail,fire},c,f){
 const s=reelScale(ball.v),r=15*s,v=ball.v-ball.z-r*.6;
 x.fillStyle='#00000050';x.beginPath();x.ellipse(ball.u,ball.v,r*1.1,r*.4,0,0,7);x.fill();
 if(trail&&f>0&&f<1){
  if(typeof rmImpact==='function')rmImpact(x,c,f);
  let u=ball.u,y=v;
  x.save();x.lineCap='round';
  for(let i=1;i<=9;i++){
   const k=Math.max(0,f-i*(c.type==='half'?.045:.032)),b=reelAct(c,1,k,0).ball,q=15*reelScale(b.v);
   x.globalAlpha=(1-i/10)*.77*trail;x.strokeStyle=fire?['#ffe78e','#ffa72e','#ff631e'][Math.min(2,i/3|0)]:'#ffffff';
   x.lineWidth=q*(fire?1.7:1.26)*(1-i*.085);x.beginPath();x.moveTo(u,y);u=b.u;y=b.v-b.z-q*.6;x.lineTo(u,y);x.stroke();
   if(!k)break;
  }
  x.restore();
 }
 x.globalAlpha=1;drawBall(x,ball.u,v,r);
}
function reelBits(x,c,t,n=46){
 const r=seeded('konfetti|'+c.y+c.no),[a,b]=clubColors(c.club);
 for(let i=0;i<n;i++){const u=r()*360,speed=90+r()*150,v=(r()*640+t*speed)%680-20,w=r()*6.28+t*(2+r()*5),z=4+r()*5;x.save();x.translate(u+Math.sin(t*2+i)*9,v);x.rotate(w);x.globalAlpha=.92;x.fillStyle=[a,b,'#ffd84d','#ffffff'][i%4];x.fillRect(-z/2,-z/4,z,z/2*Math.abs(Math.cos(w*1.4))+1);x.restore();}x.globalAlpha=1;
}
function reelHeader(x,c){
 const top=c.no===1,label=(c.label||'').replace(/^.*DERBY.*$/,'Derby'),line=[/^Kolejka/.test(label)?'':label.replace(' — ',' · '),sy(c.y)].filter(Boolean).join(' · ');
 x.fillStyle=top?reelGold(x,44,44):'#ffffff';x.strokeStyle='#070b16';x.lineWidth=4;x.beginPath();x.roundRect(16,22,62,44,12);x.stroke();x.fill();x.fillStyle='#0b1326';x.textAlign='center';x.textBaseline='middle';x.font='900 30px system-ui,sans-serif';x.fillText(c.no,47,45.5,50);
 reelText(x,c.club+' – '+c.opp,88,34,18,{align:'left',max:256,wide:5});reelText(x,line,88,55,13.5,{align:'left',max:256,wide:4.5,fill:'#ffe08a'});
}
// In the best plays the ball leaves fast, nearly stops in the air and then finishes in a flash.
const reelSlow=q=>q<.24?q/.24*.6:q<.84?.6+(q-.24)/.6*.17:.77+(q-.84)/.16*.23;
// The second look from behind the goal.
function reelAgain(x,c,t){
 const from=c.hit+REEL_REWIND,q=clamp((t-from-.25)/(c.again-from-.25),0,1),a=Math.max(0,t-c.again);
 reReplay(x,c,reelSlow(q),a);x.globalAlpha=1;
 const dim=x.createLinearGradient(0,470,0,640);dim.addColorStop(0,'#03071200');dim.addColorStop(1,'#030712e0');x.fillStyle=dim;x.fillRect(0,470,360,170);
 reelHeader(x,c);x.fillStyle='#070b16d8';x.beginPath();x.roundRect(16,80,122,25,9);x.fill();
 if((t-from)%.9<.6){x.fillStyle='#ff3b3b';x.beginPath();x.arc(31,92.5,5,0,7);x.fill();}
 reelText(x,'POWTÓRKA',42,93.5,14.5,{align:'left',wide:0,max:90});reelCaption(x,a?c.cry:c.second,528,{fill:a?'#ffe27a':'#ffffff'});
 const wipe=t-from<.14?1-(t-from)/.14:a&&a<.12?1-a/.12:0;if(wipe){x.globalAlpha=wipe;x.fillStyle='#ffffff';x.fillRect(0,0,360,640);x.globalAlpha=1;}
}
function reelClip(x,c,t,stadium){
 const second=c.again&&typeof reReplay==='function';if(second&&t>=c.hit+REEL_REWIND&&t<c.again+REEL_CLOSE)return reelAgain(x,c,t);
 const q=clamp((t-c.kick)/(c.hit-c.kick),0,1),p=clamp(t/c.kick,0,1),f=c.slow?reelSlow(q):q,a=Math.max(0,t-c.hit),close=second?c.again+REEL_CLOSE:c.hit+REEL_CLOSE,still=c.slow?clamp((q-.2)/.1,0,1)*(1-clamp((q-.82)/.06,0,1)):0;
 if(t<close&&(!second||t<c.hit+REEL_REWIND)){
  const act=reelAct(c,p,f,a),{ball}=act;if(a&&c.wow&&typeof reReact==='function')reReact(c,act.men,a);
  const saved=c.k==='save'&&c.type!=='duel'||c.type==='clear',tight=saved?c.type==='sweep'||c.type==='wall'?1.06:1.22:1.04;
  // The camera goes after the ball and shakes when the net does.
  const z=typeof rmFar==='function'&&rmFar(c)?mixTo(tight,2.85,f*f):mixTo(tight,saved?1.85:1.62,easeOut(clamp(f*.9+a*.6,0,1))),shake=a?Math.exp(-a*7)*7:act.fire?1.6*(1-still):0,aim=[mixTo(180,ball.u,.75*Math.min(1,f*1.5)),mixTo(saved?322:c.type==='tackle'?345:320,c.type==='tackle'?395:ball.v-ball.z*.6+30,Math.min(1,f*1.4))];
  if(c.k==='save'||c.k==='tackle'){
   const me=act.men.find(m=>m.me),follow=Math.min(1,f*1.6);
   aim[0]=mixTo(180,mixTo(me.u,ball.u,.52),follow);
   aim[1]=Math.max(mixTo(320,me.v-88*reelScale(me.v),follow),ball.v-ball.z-148/z);
  }
  const cu=clamp(aim[0],180/z,360-180/z)+Math.sin(t*91)*shake,cv=clamp(aim[1],320/z,640-320/z)+Math.cos(t*77)*shake;
  x.save();x.translate(180,320);x.scale(z,z);x.translate(-cu,-cv);x.drawImage(stadium,0,0,360,640);
  // Fans on their feet
  if(c.stage&&typeof reCrowd==='function'){x.save();reCrowd(x,c,t,a);x.restore();}
  else if(a&&c.k!=='tackle'){const r=seeded('skok|'+c.no);for(let i=0;i<60;i++){const u=r()*360,v=130+r()*104;x.fillStyle=i%2?'#ffffffb0':clubColors(c.club)[0];x.beginPath();x.arc(u,v-Math.abs(Math.sin(t*13+i))*7,3,0,7);x.fill();}}
  const inside=a>0&&c.k!=='save'&&c.k!=='tackle',push=inside?Math.exp(-a*3.4)*Math.cos(a*17)*1.1+.25*Math.exp(-a*2):0;
  const frame=()=>{x.save();if(typeof rmFrame==='function')rmFrame(x,c);};
  frame();reelNet(x,inside?(typeof rmNetHit==='function'?rmNetHit(c,ball):[ball.u,mixTo(ball.v-ball.z,250,.1)]):null,push);x.restore();
  if(inside)reelBall(x,ball,act,c,f);frame();reelPosts(x);x.restore();
  const things=act.men.map(m=>({v:m.v,draw:()=>reelMan(x,m.who,m)}));if(!inside)things.push({v:ball.v+(f===0||saved&&f>.8?8:1),draw:()=>reelBall(x,ball,act,c,f)});
  things.sort((m,n)=>m.v-n.v).forEach(o=>o.draw());
  x.restore();
  if(c.stage&&typeof reAir==='function'){x.save();reAir(x,c,t,a);x.restore();}
  if(still){const v=x.createRadialGradient(180,300,120,180,300,390);v.addColorStop(0,'#03071200');v.addColorStop(1,'#030712');x.globalAlpha=still*.85;x.fillStyle=v;x.fillRect(0,0,360,640);x.globalAlpha=1;}
  if(f>0&&f<1&&c.no===1&&!still){x.strokeStyle='#ffffff30';x.lineWidth=2;const r=seeded('pęd'+Math.floor(t*24));x.beginPath();for(let i=0;i<26;i++){const w=r()*6.28,q=250+r()*60;x.moveTo(180+Math.cos(w)*q,300+Math.sin(w)*q);x.lineTo(180+Math.cos(w)*(q+130),300+Math.sin(w)*(q+130));}x.stroke();}
  const dim=x.createLinearGradient(0,470,0,640);dim.addColorStop(0,'#03071200');dim.addColorStop(1,'#030712e0');x.fillStyle=dim;x.fillRect(0,470,360,170);const roof=x.createLinearGradient(0,0,0,110);roof.addColorStop(0,'#030712d0');roof.addColorStop(1,'#03071200');x.fillStyle=roof;x.fillRect(0,0,360,110);
  reelHeader(x,c);reelCaption(x,a?c.cry:c.lead,528,{fill:a?'#ffe27a':'#ffffff'});
  // The number first fills the screen and then jumps to the corner.
  const intro=t*(c.k==='pass'||c.type==='slalom'||c.type==='roulette'?2:1);
  if(intro<.62){const k=clamp((intro-.3)/.32,0,1);x.globalAlpha=(1-k)*.8;x.fillStyle='#050914';x.fillRect(0,0,360,640);x.globalAlpha=1-k;const s=mixTo(1.12-.12*easeOut(clamp(intro/.2,0,1)),.2,k*k);x.save();x.translate(mixTo(180,47,k*k),mixTo(300,45,k*k));x.scale(s,s);reelText(x,c.no===1?'NUMER 1':String(c.no),0,0,c.no===1?84:230,{max:330,wide:14,fill:reelGold(x,0,c.no===1?84:200)});x.restore();x.globalAlpha=1;}
  if(a<.12&&a>0){x.globalAlpha=1-a/.12;x.fillStyle='#ffffff';x.fillRect(0,0,360,640);x.globalAlpha=1;}
  return;
 }
 // Close-up: the cheering, the shout and the score.
 const k=t-close,[ca,cb]=c.club==='Polska'?['#dc143c','#ffffff']:clubColors(c.club),glow=`rgb(${clubGlow([ca,cb]).join()})`,s=1.62+easeOut(clamp(k/.3,0,1))*.12+k*.03,beat=Math.abs(Math.sin(k*Math.PI/(REEL_BAR/4)));
 const team=c.stage&&typeof reCheer==='function';if(team){x.save();reCheer(x,c,k);x.restore();x.globalAlpha=1;}else{
 const bg=x.createRadialGradient(180,330,20,180,330,430);bg.addColorStop(0,glow);bg.addColorStop(.55,'#101a38');bg.addColorStop(1,'#050814');x.fillStyle=bg;x.fillRect(0,0,360,640);
 x.save();x.translate(180,330);x.rotate(k*.25);raysFrom(x,0,0,'#ffffff',18,.2);x.restore();beam(x,180,330,240,'#fff4c8','66');}
 const word=REEL_SHOUT[c.k],pop=easeOut(clamp(k/.22,0,1));x.save();x.translate(180,120);x.rotate(-.05);x.scale(mixTo(1.7,1+beat*.035,pop),mixTo(1.7,1+beat*.035,pop));x.globalAlpha=pop;reelText(x,word,0,0,92,{max:326,wide:15,fill:reelGold(x,0,88)});x.restore();x.globalAlpha=1;
 if(!team){x.save();x.translate(180,352-beat*13);x.scale(s,s);const arms=REEL_POSES[c.pose].map(id=>POSE_ARMS[id]||ARMS[id]);
 drawFigure(x,c.who,c.cup?{turn:1,hold:1,face:'shout',cup:silverCup(),cupSize:74,cupAt:[0,-16,-34]}:{turn:1,arms,face:c.pose===7?'smirk':'shout'});x.restore();
 reelBits(x,c,k+.4,c.no===1?90:46);}
 const dim=x.createLinearGradient(0,430,0,640);dim.addColorStop(0,'#03071200');dim.addColorStop(.5,'#030712d0');dim.addColorStop(1,'#030712');x.fillStyle=dim;x.fillRect(0,430,360,210);reelHeader(x,c);
 reelCaption(x,c.cry,506,{fill:'#ffe27a'});
 const score=[c.gf,c.ga].join(':')+(c.pen?' (k.)':'');x.font='900 26px system-ui,sans-serif';const w=x.measureText(score).width+34;x.fillStyle='#ffffff';x.strokeStyle='#070b16';x.lineWidth=4;x.beginPath();x.roundRect(180-w/2,544,w,38,12);x.stroke();x.fill();x.fillStyle='#0b1326';x.textAlign='center';x.textBaseline='middle';x.fillText(score,180,564);
 if(k<.1){x.globalAlpha=1-k/.1;x.fillStyle='#ffffff';x.fillRect(0,0,360,640);x.globalAlpha=1;}
}
const reelStory=()=>typeof reKid==='function'&&typeof reStar==='function'&&typeof reLegend==='function';
// A kid on a village pitch, then the same person in front of a full stadium.
function reelRoad(x,plan,t){
 const half=REEL_BAR*REEL_EDGE/2,star=t>=half,k=(star?t-half:t)/half,show=from=>easeOut(clamp((t-from)/.3,0,1)),beat=1-(t/(REEL_BAR/4)%1);
 x.save();(star?reStar:reKid)(x,plan,k);x.restore();x.globalAlpha=1;
 const dim=x.createLinearGradient(0,420,0,640);dim.addColorStop(0,'#03050c00');dim.addColorStop(.5,'#03050cc8');dim.addColorStop(1,'#03050c');x.fillStyle=dim;x.fillRect(0,420,360,220);
 if(!star){x.globalAlpha=show(.35);reelCaption(x,plan.kid,520);x.globalAlpha=1;}
 else{
  const title=half+REEL_BAR*.6,[number,...rest]=plan.title.toUpperCase().split(' ');x.globalAlpha=show(half+.1);reelText(x,plan.name.toUpperCase(),180,78,34,{wide:8,fill:reelGold(x,78,34)});
  if(t<title)reelCaption(x,plan.star,520,{fill:'#ffe27a'});
  else{x.globalAlpha=show(title);x.save();x.translate(180,498);const pop=mixTo(1.5,1+beat*.03,show(title));x.scale(pop,pop);reelText(x,number,0,0,58,{wide:11,fill:reelGold(x,0,56)});x.restore();reelText(x,rest.join(' '),180,548,30,{wide:8});}
  x.globalAlpha=1;
 }
 const flash=star&&t-half<.22?1-(t-half)/.22:0;if(flash){x.globalAlpha=flash;x.fillStyle='#fff6da';x.fillRect(0,0,360,640);}
 if(t<.3){x.globalAlpha=1-t/.3;x.fillStyle='#000';x.fillRect(0,0,360,640);}
 x.globalAlpha=1;
}
function reelOpening(x,plan,t){
 if(reelStory())return reelRoad(x,plan,t);
 const k=clamp(t/(REEL_BAR*2),0,1),beat=1-(t/(REEL_BAR/4)%1),glow=`rgb(${clubGlow(clubColors(plan.who.club)).join()})`;
 const bg=x.createLinearGradient(0,0,0,640);bg.addColorStop(0,'#03050c');bg.addColorStop(.6,'#101a34');bg.addColorStop(1,'#04060e');x.fillStyle=bg;x.fillRect(0,0,360,640);
 // The way out of the tunnel
 for(let i=6;i>0;i--){const s=i/6+k*.5;x.strokeStyle=i%2?'#1c2947':'#26375f';x.lineWidth=16*s;x.strokeRect(180-150*s,300-230*s,300*s,520*s);}
 beam(x,180,330,150+k*150,'#ffffff','dd');beam(x,180,330,260,glow.startsWith('rgb')?'#ffe9b0':glow,'55');
 const s=.75+k*.85;x.save();x.translate(180,372+k*22-70*s*.2);x.scale(s,s);drawFigure(x,plan.who,{turn:1,walk:.8,step:t*1.25,face:'firm'});x.restore();
 const dim=x.createLinearGradient(0,400,0,640);dim.addColorStop(0,'#03050c00');dim.addColorStop(.55,'#03050ce0');dim.addColorStop(1,'#03050c');x.fillStyle=dim;x.fillRect(0,400,360,240);
 const [number,...rest]=plan.title.toUpperCase().split(' '),show=(from)=>easeOut(clamp((t-from)/.3,0,1));
 x.globalAlpha=show(.1);reelText(x,plan.name.toUpperCase(),180,78,30,{wide:7});x.globalAlpha=show(REEL_BAR*.5);
 x.save();x.translate(180,478);const pop=mixTo(1.5,1+beat*.03,show(REEL_BAR*.5));x.scale(pop,pop);reelText(x,number,0,0,58,{wide:11,fill:reelGold(x,0,56)});x.restore();x.globalAlpha=show(REEL_BAR);reelText(x,rest.join(' '),180,528,30,{wide:8});x.globalAlpha=1;
}
function reelEnding(x,plan,t){
 const story=reelStory(),end=REEL_BAR*REEL_EDGE,show=from=>easeOut(clamp((t-from)/.4,0,1));
 if(story){x.save();reLegend(x,plan,t);x.restore();x.globalAlpha=1;}else{
 const bg=x.createRadialGradient(180,250,20,180,260,460);bg.addColorStop(0,'#c98a1e');bg.addColorStop(.45,'#3a2408');bg.addColorStop(1,'#060402');x.fillStyle=bg;x.fillRect(0,0,360,640);
 x.save();x.translate(180,250);x.rotate(t*.12);raysFrom(x,0,0,'#ffe9a6',20,.22);x.restore();
 x.save();x.translate(180,300);x.scale(1.2,1.2);drawFigure(x,plan.who,{turn:1,arms:[POSE_ARMS.fold,POSE_ARMS.fold],face:'smirk'});x.restore();}
 const dim=x.createLinearGradient(0,story?380:330,0,520);dim.addColorStop(0,'#06040200');dim.addColorStop(.6,'#060402e8');dim.addColorStop(1,'#060402');x.fillStyle=dim;x.fillRect(0,story?380:330,360,310);
 reelText(x,plan.name.toUpperCase(),180,84,38,{wide:8,fill:reelGold(x,84,40)});
 plan.totals.forEach(([v,label],i)=>{const k=easeOut(clamp((t-.25-i*.18)/.3,0,1)),u=51+i*86;x.globalAlpha=k;reelText(x,String(Math.round((v||0)*k)),u,428,32,{max:80,wide:6});reelText(x,/^\d/.test(label)?label:counted(v||0,label),u,456,13.5,{max:82,wide:4,fill:'#ffe08a'});});
 // One quiet sentence first, the address afterwards.
 const ask=end*.56;if(t<ask){x.globalAlpha=show(.9)*(1-clamp((t-ask+.3)/.3,0,1));reelCaption(x,plan.legend,520,{size:24});}
 x.globalAlpha=show(ask);reelText(x,'A Twoja kariera?',180,506,25,{wide:7});reelText(x,'karierapilkarza.pl',180,542,27,{wide:7,fill:reelGold(x,542,28)});x.globalAlpha=1;
 if(!story)reelBits(x,{y:1,no:0,club:plan.who.club},t,40);
 if(t>end-.35){x.globalAlpha=clamp((t-end+.35)/.35,0,1);x.fillStyle='#000';x.fillRect(0,0,360,640);x.globalAlpha=1;}
}
function reelPainter(x,plan){
 const seen=new Map(),stadium=c=>{if(!seen.has(c)){seen.clear();seen.set(c,reelStadium(c));}return seen.get(c);};
 return t=>{x.globalAlpha=1;if(t<REEL_BAR*REEL_EDGE)return reelOpening(x,plan,t);if(t>=plan.end)return reelEnding(x,plan,Math.min(t-plan.end,REEL_BAR*REEL_EDGE));const c=plan.clips.findLast(c=>c.at<=t);reelClip(x,c,t-c.at,stadium(c));};
}
// ----- Dźwięk: bębny, bas i trybuny -----
const REEL_CHORDS=[[45,[57,60,64]],[41,[57,60,65]],[48,[55,60,64]],[43,[55,59,62]]];
function reelSound(plan){
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;
 let ctx;try{ctx=new Ctx();}catch{return null;}
 const mix=ctx.createGain(),press=ctx.createDynamicsCompressor(),speakers=ctx.createGain(),noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 mix.gain.value=.62;speakers.gain.value=musicOn()?.9:0;mix.connect(press);press.connect(speakers);speakers.connect(ctx.destination);
 // The music has its own tap: it goes quiet when time slows down.
 const tune=ctx.createGain();tune.connect(mix);let bus=mix;
 let tape=null;try{tape=ctx.createMediaStreamDestination();press.connect(tape);}catch{}
 const tone=(type,hz,t,len,v,{to=0,cut=0}={})=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);let out=g;if(cut){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.3),t+len);g.connect(f);out=f;}o.connect(g);out.connect(bus);o.start(t);o.stop(t+len+.05);};
 const hiss=(t,len,v,type,hz,{rise=0,q=.7}={})=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(hz,t);if(rise)f.frequency.exponentialRampToValueAtTime(rise,t+len);g.gain.setValueAtTime(rise?.001:v,t);if(rise)g.gain.exponentialRampToValueAtTime(v,t+len*.95);else g.gain.exponentialRampToValueAtTime(.0008,t+len);g.gain.linearRampToValueAtTime(0,t+len+.03);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random());s.stop(t+len+.05);};
 // The stands murmur all the time and roar when it matters.
 const crowd=ctx.createBufferSource(),band=ctx.createBiquadFilter(),level=ctx.createGain();crowd.buffer=noise;crowd.loop=true;crowd.playbackRate.value=.6;band.type='bandpass';band.frequency.value=640;band.Q.value=.6;level.gain.value=.05;crowd.connect(band);band.connect(level);level.connect(mix);
 const beat=REEL_BAR/4,bars=Math.round(plan.total/REEL_BAR),cues=plan.clips.flatMap(c=>[...(c.weather==='rain'?[[c.at,'rain',c]]:[]),[c.at+c.kick,'kick',c],...(c.slow?[[c.at+c.kick+(c.hit-c.kick)*.2,'slow',c,(c.hit-c.kick)*.8]]:[]),[c.at+c.hit,'hit',c],...(c.again?[[c.at+c.hit+REEL_REWIND,'rewind',c],[c.at+c.hit+REEL_REWIND+.6,'slow',c,c.again-c.hit-REEL_REWIND-.6],[c.at+c.again,'hit',c]]:[])]);let start=null,bar=0,cue=0;
 const playBar=(i,t)=>{
  const [root,chord]=REEL_CHORDS[i%4],time=i*REEL_BAR,quiet=i===0||i===bars-1;
  bus=tune;
  if(i===1)hiss(t,REEL_BAR,.16,'bandpass',400,{rise:6000});
  for(let b=0;b<4;b++){
   if(!quiet){tone('sine',150,t+b*beat,.24,.9,{to:42});if(b%2)hiss(t+b*beat,.17,.34,'highpass',1500);}else if(!b)tone('sine',120,t,.5,.8,{to:36});
   if(!quiet)for(const e of [0,.5])hiss(t+(b+e)*beat,e?.09:.04,e?.13:.07,'highpass',7500);
   if(i)for(const e of [0,.5])tone('sawtooth',noteHz(root),t+(b+e)*beat,beat*.42,quiet?.1:.26,{cut:quiet?300:620});
  }
  if(i)[0,1,2,1,2,0,1,2].forEach((n,j)=>tone('square',noteHz(chord[n]+(j===5?24:12)),t+j*beat/2,.2,quiet?.02:.055,{cut:2600}));
  for(const n of chord)tone('sawtooth',noteHz(n),t,REEL_BAR*.95,.045,{cut:quiet?700:1500});
  bus=mix;
 };
 return {ctx,tape,
  begin(){start=ctx.currentTime+.08;crowd.start(start);},
  time:()=>start==null||ctx.state!=='running'?null:ctx.currentTime-start,
  mute(off){speakers.gain.setTargetAtTime(off?0:.9,ctx.currentTime,.03);},
  tick(){
   const now=ctx.currentTime-start;
   for(;bar<bars&&bar*REEL_BAR<now+.9;bar++)if(bar*REEL_BAR>=now-.05)playBar(bar,Math.max(ctx.currentTime,start+bar*REEL_BAR));
   for(;cue<cues.length&&cues[cue][0]<now+.9;cue++){const [at,kind,c,long]=cues[cue],t=start+at;if(at<now)continue;
    if(kind==='rain'){hiss(t,c.len*1.6,.06,'highpass',4200);continue;}
    if(kind==='rewind'){hiss(t-.1,.35,.3,'bandpass',900,{rise:5200});continue;}
    // Only a heartbeat is left until the ball lands.
    if(kind==='slow'){tune.gain.setTargetAtTime(.1,t,.04);level.gain.setTargetAtTime(.012,t,.06);for(let s=.08;s<long-.2;s+=.52)for(const [d,v] of [[0,.95],[.15,.6]])tone('sine',62,t+s+d,.16,v,{to:38});hiss(t+long-.32,.32,.28,'bandpass',420,{rise:3600});continue;}
    if(kind==='kick'){tone('triangle',190,t,.12,.8,{to:60});hiss(t,.06,.4,'lowpass',2400);hiss(t,c.slow?.35:c.hit-c.kick,.14,'bandpass',500,{rise:3200});}
    else{tune.gain.setTargetAtTime(1,t,.02);tone('sine',95,t,.9,1,{to:28});if(c.slow){tone('sine',55,t,1.5,.9,{to:24});hiss(t,1.1,.22,'lowpass',900);}hiss(t,.5,.3,'highpass',3000);level.gain.setTargetAtTime(c.no===1?1.15:c.stage==='final'?1:.8,t,.05);level.gain.setTargetAtTime(.05,t+(c.no===1?1.5:.85),.32);band.frequency.setTargetAtTime(1050,t,.06);band.frequency.setTargetAtTime(640,t+.9,.3);}
   }
  },
  stop(){ctx.close?.().catch(()=>{});}};
}
// ----- Nagranie -----
const REEL_FORMATS=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'];
function reelRecorder(canvas,sound){
 try{
  if(!window.MediaRecorder||!canvas.captureStream)return null;
  const type=REEL_FORMATS.find(f=>MediaRecorder.isTypeSupported(f));if(!type)return null;
  const stream=canvas.captureStream(30);if(sound?.tape)for(const track of sound.tape.stream.getAudioTracks())stream.addTrack(track);
  const parts=[],rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5e6,audioBitsPerSecond:128000});rec.ondataavailable=e=>{if(e.data?.size)parts.push(e.data);};
  return {start:()=>rec.start(1000),hold:()=>{if(rec.state==='recording')rec.pause();},go:()=>{if(rec.state==='paused')rec.resume();},
   drop(){rec.ondataavailable=null;if(rec.state!=='inactive')rec.stop();stream.getVideoTracks().forEach(t=>t.stop());},
   finish:()=>new Promise((done,fail)=>{rec.onerror=()=>fail(Error('nagranie'));rec.onstop=()=>{stream.getVideoTracks().forEach(t=>t.stop());const kind=type.split(';')[0];parts.length?done(new File([new Blob(parts,{type:kind})],'najlepsze-akcje.'+kind.split('/')[1],{type:kind})):fail(Error('pusto'));};rec.state==='inactive'?fail(Error('koniec')):rec.stop();})};
 }catch{return null;}
}
function saveFile(file){const a=document.createElement('a'),href=URL.createObjectURL(file);a.href=href;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60000);}
function showReel(){
 const plan=G?.career&&G.phase==='retired'?reelPlan():null;if(!plan||!document.body||document.getElementById('reel'))return;
 const film=document.createElement('section');film.id='reel';film.className='reel';film.setAttribute('role','dialog');film.setAttribute('aria-modal','true');film.setAttribute('aria-label',plan.title);
 document.body.appendChild(film);document.documentElement?.classList.add('noScroll');hushSong();
 let stopNow=null,shown=true;musicHold(film,()=>film.isConnected,.15);
 const leave=()=>{if(!shown)return;shown=false;stopNow?.();document.removeEventListener('keydown',keys);film.remove();document.documentElement?.classList.remove('noScroll');musicFree(film,.25);},keys=e=>{if(e.key==='Escape')leave();};
 document.addEventListener('keydown',keys);
 const play=()=>{
  film.innerHTML=`<canvas width=720 height=1280 aria-hidden=true></canvas><div class=reelTop><button class="btn s" data-reel=sound aria-label="Dźwięk" aria-pressed=${musicOn()}>${musicOn()?'🔊':'🔇'}</button><button class="btn s" data-reel=close>Pomiń</button></div>`;
  const canvas=film.querySelector('canvas'),x=canvas.getContext?.('2d');if(!x)return leave();
  x.setTransform(2,0,0,2,0,0);const paint=reelPainter(x,plan),sound=reelSound(plan),tape=reelRecorder(canvas,sound);let frame=0,t=0,last=null,drawn=-99,over=false,loud=musicOn();
  const wake=()=>{if(document.hidden){tape?.hold();sound?.ctx.suspend?.();last=null;}else{sound?.ctx.resume?.();tape?.go();}};
  document.addEventListener('visibilitychange',wake);
  const clean=()=>{over=true;window.cancelAnimationFrame?.(frame);document.removeEventListener('visibilitychange',wake);};
  stopNow=()=>{clean();tape?.drop();sound?.stop();};
  film.querySelector('[data-reel=close]').onclick=leave;film.querySelector('[data-reel=sound]').onclick=e=>{loud=!loud;sound?.mute(!loud);const b=e.currentTarget;b.setAttribute('aria-pressed',loud);b.firstChild.textContent=loud?'🔊':'🔇';};
  const loop=now=>{
   if(over)return;const dt=last==null?0:Math.min(.1,(now-last)/1000);last=now;
   // The picture follows the sound. Without sound it follows the clock.
   sound?.tick();const heard=sound?.time();if(!sound||sound.ctx.state!=='suspended')t+=dt;if(heard!=null){const gap=heard-t;t=Math.max(0,t+(Math.abs(gap)>.25?gap:gap*.08));}
   if(t>=plan.total){paint(plan.total-.4);clean();finish(tape,sound);return;}
   if(now-drawn>=30){paint(t);drawn=now;}
   frame=requestAnimationFrame(loop);
  };
  const go=()=>{if(over)return;sound?.begin();try{tape?.start();}catch{}frame=requestAnimationFrame(loop);};
  paint(0);
  // A phone may refuse sound; the film starts anyway.
  sound?Promise.race([sound.ctx.resume(),new Promise(r=>setTimeout(r,700))]).then(go,go):go();
 };
 const finish=async(tape,sound)=>{
  let file=null;try{file=await tape?.finish();}catch{}sound?.stop();stopNow=null;if(!shown)return;
  const box=document.createElement('div');box.className='reelEnd';box.setAttribute('role','group');
  box.innerHTML=`<h2>${file?'Filmik gotowy':'To już wszystko'}</h2><p>${file?'Wrzuć na TikToka albo wyślij znajomym.':'Ta przeglądarka nie potrafi zapisać filmu. Otwórz grę w Chrome albo Safari, a zapiszesz go na telefonie.'}</p>${file?'<button class=btn data-reel=send>Wyślij filmik</button><button class="btn s" data-reel=save>Zapisz na urządzeniu</button>':''}<p class=reelNote role=status></p><div class=row><button class="btn s" data-reel=again>Jeszcze raz</button><button class="btn s" data-reel=close>Zamknij</button></div>`;
  film.querySelector('.reelTop')?.remove();film.appendChild(box);const note=box.querySelector('.reelNote'),send=box.querySelector('[data-reel=send]');
  if(send&&!navigator.canShare?.({files:[file]})){send.remove();box.querySelector('[data-reel=save]').className='btn';}
  box.onclick=async e=>{const what=e.target.closest('[data-reel]')?.dataset.reel;
   if(what==='close')leave();if(what==='again')play();
   if(what==='save'){saveFile(file);note.textContent='Filmik zapisany w pobranych plikach.';}
   if(what==='send')try{await navigator.share({files:[file],text:plan.name+': '+plan.title.toLowerCase()+' · karierapilkarza.pl'});}catch(err){if(err.name!=='AbortError')note.textContent='Nie udało się wysłać. Zapisz filmik na urządzeniu i dodaj go ręcznie.';}
  };
  box.querySelector('button')?.focus({preventScroll:true});
 };
 play();
}
const reelButton=()=>reelList(G).length<3?'':`<button class="btn g reelBtn" data-a=reel>🎬 ${reelTitle(reelList(G))}<small>Filmik na TikToka z Twojej kariery</small></button>`;

// ===== RANKING: czytelna lista =====
function rankList(list,empty){list=list.map(x=>Object.assign({sc:careerScore(x)},x)).sort((a,b)=>b.sc-a.sc);if(!list.length)return `<p class=mut>${empty}</p>`;
 return `<div class=rkl>${list.map((x,i)=>`<div class="rk ${x.me?'me':''} ${i<3?'p'+(i+1):''}"><div class=rkp>${i<3?['🥇','🥈','🥉'][i]:i+1}</div><div class=rkn><b>${esc(x.name)}</b><small>${esc(x.sub||x.club||'')}</small><div class=chips><span>${x.pos==='GK'?'🧤 '+(x.saves||0):'⚽ '+(x.g||0)}</span>${x.a==null?'':`<span>🅰️ ${x.a}</span>`}<span>🏆 ${x.titles||0}</span>${x.balls?`<span>🌟 ${x.balls}</span>`:''}</div></div><div class=rks><b>${x.sc}</b><small>pkt</small></div></div>`).join('')}</div>`;}

// ===== KONIEC KARIERY: porównanie z każdym w pokoju =====
function roomCmp(){if(!G.wcode)return cmpCard();const c=G.career,me={name:c.name,sub:'Ty',pos:c.pos,m:c.m,clean:c.clean,saves:c.saves,g:c.g,a:c.a,titles:c.titles,superBalls:c.superBalls||0,decadeXI:c.decadeXI||0,adj:c.adj||0,balls:c.balls,caps:c.caps,peak:c.peak,pv:c.pv,me:true,sc:roomPoints({...c,secret:secretShare(G)})};
 const ppl=[me,...comparisonPlayers().map(x=>({name:x.name,sub:x.club+(playingCareer(x)?' · gra dalej':' · koniec kariery'),pos:x.pos,m:x.m,clean:x.clean,saves:x.saves,g:x.g,a:x.a,titles:x.titles,superBalls:x.superBalls||0,decadeXI:x.decadeXI||0,adj:x.adj||0,balls:x.balls,caps:x.caps,peak:x.peak,pv:x.pv,sc:roomPoints(playingCareer(x)?{...x,secret:null}:x)}))];
 return `<div class=card><h3>⚖️ Porównanie z każdym w pokoju</h3>${rankList(ppl,'Nikt inny nie grał w tym pokoju.')}
 <table class=cmpt><tr><th></th>${ppl.map(p=>`<th>${esc(p.name.split(' ')[0])}</th>`).join('')}</tr>${[['Gole','g'],['Asysty','a'],['Trofea','titles'],['Złote Piłki','balls'],['Super Złote Piłki','superBalls'],['Jedenastki dekady','decadeXI'],['Mecze w kadrze','caps'],['Max ocena','peak']].map(([n,k])=>{const mx=Math.max(...ppl.map(p=>p[k]||0));return `<tr><td>${n}</td>${ppl.map(p=>`<td class="${(p[k]||0)===mx&&mx>0?'pl':''}"><b>${p[k]||0}</b></td>`).join('')}</tr>`;}).join('')}</table></div>`;}

function homeRank(){
 const week=!UI.rankAll,list=week?weekCareers():allTimeCareers(),L=list.slice(0,UI.rankLimit||10),note=week&&archive.ready?weekNote(list):'';
 const status=!MP.ok&&!archive.error?'<p class=mut>Połącz się z internetem, żeby zobaczyć ranking.</p>':rankingStatus();
 if(!L.length)return note+(status||`<p class=mut>${week?'W tym tygodniu nikt jeszcze nie skończył kariery. Pierwsze miejsce czeka!':'Jeszcze nikt nie skończył kariery. Pierwsze miejsce czeka!'}</p>`);
 return note+status+'<table class=hrt><tr><th>#</th><th style="text-align:left">Piłkarz</th><th>⚽/🧤</th><th>🏆</th><th>🌟</th><th>pkt</th></tr>'+L.map((x,i)=>'<tr class="'+(i<3?'p'+(i+1):'')+'"><td>'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</td><td class=hn><b>'+esc(x.name)+'</b><small>'+esc((x.club||'')+(x.pos&&POS[x.pos]?' · '+POS[x.pos].n:''))+'</small></td><td>'+(x.pos==='GK'?'🧤 '+(x.saves||0):x.g||0)+'</td><td>'+(x.titles||0)+'</td><td>'+(x.balls||0)+'</td><td><b>'+x.sc+'</b></td></tr>').join('')+'</table>'+moreCareers(list.length,10);}

// ===== START GRY (na końcu, gdy wszystko jest już zdefiniowane) =====
migrateTasks();albumFromLink();UI.screen='home';render();startActivity();
initMP().then(()=>{syncAlbum();if(UI.albumJoin){openAlbumLink(UI.albumJoin);UI.albumJoin='';}});
