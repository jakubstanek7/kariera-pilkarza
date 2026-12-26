// Friends of logged-in players: what a stranger's server row may put on the screen.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map(),calls=[];let answer={};
const sb={rpc:(name,args)=>({abortSignal:async()=>{calls.push([name,args]);return answer instanceof Error?{error:answer}:{data:structuredClone(answer)};}})};
const ctx=vm.createContext({Buffer:s=>Buffer.byteLength(s),assert,console,sb,location:{},navigator:{},URLSearchParams,AbortSignal,TextEncoder,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop,createElement:()=>({setAttribute:noop,addEventListener:noop,remove(){this.gone=true;},dataset:{}}),body:{appendChild:noop}},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const run=code=>vm.runInContext(code,ctx);
run(['engine.js','ui.js','friends.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n').replace('return {card,open,peek,refresh,','return {card,open,peek,refresh,data:()=>data,body,cleanCard,myStatus,join,packed,drawn,keep,boxCards,boxBody,guestBox,')+';render=()=>{};const fr=playerFriends=createFriends(sb);');
(async()=>{
 await run('fr.refresh()');assert.equal(calls.length,0);assert.match(run('fr.card()'),/Zaloguj się/);
 run("const slots={};playerAccount={active:true,id:'me',name:'ja',slot:(n,g)=>{slots[n]=JSON.parse(JSON.stringify(g));},load:n=>slots[n]||null,sync(){}};G=null");
 const bad='<img src=x onerror=1>';
 answer={friends:[{id:'1',login:'ola',ago:5,status:{n:bad,pos:'ATT',club:bad,ovr:'999',y:2030,card:{kind:'gold',club:bad,ovr:1e9,foot:bad,stats:[[bad,bad],'x',[7,'gole']],cut:'constructor',num:'<b>'}}},
  {id:'2',login:'"><b>',ago:1},{id:'3',login:'staś',ago:1},{id:'4',login:'jan',ago:9000,status:{n:'Jan',pos:'constructor'}},{id:'5',login:'nowy',ago:null,status:null}],
  asks:[{id:'6',login:'ewa'}],sent:'x',invites:[{id:'1',login:'ola',code:'ab12'},{id:'1',login:'ola',code:'"onclick='}]};
 await run('fr.refresh()');assert.deepEqual([...calls[0][1].my_status===null?['null']:[]],['null']);
 const d=run('fr.data()');assert.equal(d.friends.map(f=>f.login).join(),'ola,jan,nowy');assert.equal(d.invites.length,1);assert.equal(d.friends[1].status,null);
 assert.equal(d.friends[0].status.ovr,99);assert.equal(d.friends[0].status.card.cut,null);assert.equal(d.friends[0].status.card.stats.length,2);
 const html=run('fr.body()');assert.ok(!html.includes('<img')&&html.includes('&lt;img')&&html.includes('ola zaprasza')&&html.includes('ewa chce')&&html.includes('ostatnio 3 godz. temu')&&!html.includes('undefined'));
 assert.match(run('fr.card()'),/<em>2<\/em>/);
 // Cards on the table: a broken one disappears, a hostile one is only text.
 answer={friends:[],trades:[{id:'1',login:'ola',mine:false,card_id:7,want_id:70,want:{n:bad,pos:'ATT',kind:'cl',club:bad,ovr:70,foot:'2031',stats:[],p:'constructor',q:'<b>',h:'x'},card:{p:'count',q:5,h:1,n:bad,pos:'GK',kind:'gold',club:bad,ovr:88,foot:bad,stats:[[bad,bad]],b:{l:bad,m:'x',w:[[bad,[2030,'<b>',9],bad],[7,[1]],'x'],k:[[bad,2030,2031],['X','a',1]]}}},{id:'6',login:'olek',card_id:3,want_id:4,card:{n:'Jan',pos:'ATT',kind:'silver',stats:[]}},{id:'2',login:'jan',mine:true,card_id:8,want_id:80,want:{n:'W',pos:'ATT',kind:'tree',stats:[]},card:{n:'Jan',pos:'ATT',kind:'silver',club:'X',ovr:60,foot:'2030',stats:[]}},{id:'3',login:'ewa',card_id:9,card:{n:'E',pos:'ATT',kind:'toString',stats:[]}},{id:'4',login:'iza',card_id:1,card:null},{id:'5',login:'ula',card_id:'1"',card:{n:'U',pos:'ATT',kind:'silver',stats:[]}}],deck:{all:'7',fresh:2,last:5,gift:bad}};
 await run('fr.refresh()');const swap=run('fr.boxBody("")');assert.equal(run('fr.data().trades.length'),2);assert.ok(!swap.includes('<img src=x')&&swap.includes('ola proponuje wymianę')&&swap.includes('Czekasz na odpowiedź: jan')&&swap.includes('data-friend=accept data-id="1"')&&!swap.includes('data-friend=accept data-id="2"'));assert.equal(run('fr.data().deck.gift'),'');
 {const [a,b]=run('[fr.data().trades[0].card,fr.data().trades[0].want].map(c=>fr.drawn("x",c))');assert.deepEqual([a.pose,a.nth,a.hat],['count',5,true]);assert.ok(run('Object.keys(POSES)').includes(b.pose)&&b.hat===false);assert.equal(run('poseLine(fr.drawn("x",fr.data().trades[0].card))'),'5. raz');}
 {const back=run('cardBack(fr.drawn("x",fr.data().trades[0].card))');assert.ok(!back.includes('<img src=x')&&!back.includes('<b>&lt;b')&&back.includes('&lt;img')&&back.includes('2030/31')&&!/undefined|NaN/.test(back));assert.equal(run('fr.data().trades[0].card.b.w[0][1].join()'),'2030');}
 assert.ok(run('cardBack(fr.drawn("x",fr.data().trades[1].card))').includes('starsza'));assert.match(run('fr.box()'),/ola proponuje wymianę.*<em>3<\/em>/s);
 answer={friends:[{id:'1',login:'ola',ago:5},{id:'4',login:'jan'},{id:'5',login:'nowy'}],invites:[{id:'1',login:'ola',code:'ab12'}]};await run('fr.refresh()');assert.equal(run('fr.data().trades.length+fr.data().deck.all'),0);
 {const kept=['holo','constructor','<b>',7].map(e=>run(`fr.cleanCard({kind:'perfect',stats:[],p:'sigma',e:${JSON.stringify(e)}}).e`));assert.deepEqual(kept,['holo','','','']);}
 // The status of a full career stays below the limit of the database.
 run("G=newCareer('Jan Kowalski-Nowakowski','GK',{},{region:'wlkp_n',code:''});for(let i=0;i<4;i++){G.S=runSeason(G);finishFlow(G);G.ev=[];G.offers=genOffers(G);applyOffer(G,autoPick(G));}");
 const s=run('fr.myStatus()');assert.ok(Buffer.byteLength(JSON.stringify(s,null,1))<1950);assert.equal(s.end,false);assert.ok(s.card.stats.length>=5);
 run('save();UI.screen="home"');assert.equal(run('G.p.name.length'),24-1);assert.ok(run('cardList().every(c=>Buffer(JSON.stringify({n:c.name,pos:c.pos,...fr.packed(c)},null,1))<1536)'));
 // Even a career full of trophies fits, and the most important ones stay.
 run("var cab=G.cab;G.cab=[];for(let y=2026;y<2050;y++)for(const l of LG)G.cab.push({y,t:'Mistrzostwo — '+l.n,i:'🏆'},{y,t:'Piłkarz sezonu — '+l.n,i:'💫'});G.cab.push({y:2031,t:'ZŁOTA PIŁKA',i:'🌟'});var big=JSON.parse(JSON.stringify(G));retire(big);var was=G;G=big;G.phase='retired';var top=fr.packed(legendCard());G=was;G.cab=cab");
 assert.equal(run('top.b.w[0][0]'),'ZŁOTA PIŁKA');assert.ok(run('top.b.m>0&&Buffer(JSON.stringify(top))<1450'));
 // One card of a finished career: a guest keeps them in the browser, an account on the server.
 run("var live=G;G=JSON.parse(JSON.stringify(live));retire(G);G.career.careerId=undefined");assert.ok(run('fr.mayKeep()')&&run('fr.keepCard()').includes('data-a=keep'));
 run('playerAccount.active=false');assert.equal(await run('fr.keep(cardList().slice(0,1))'),'kept');assert.equal(await run('fr.keep(cardList().slice(0,1))'),'kept');
 assert.equal(run('fr.guestBox().length'),1);assert.equal(run('G.kept.join()'),run('cardList().slice(0,1).map(c=>c.id).join()'));assert.ok(!run('fr.mayKeep()')&&!run('fr.keepCard()').includes('data-a=keep'));
 assert.equal(await run('fr.keep(cardList().slice(2,3))'),'limit');assert.equal((await run('fr.boxCards(true)')).length,1);assert.match(run('fr.box()'),/Album kart: 1/);
 run('playerAccount.active=true;G=JSON.parse(JSON.stringify(live));retire(G);G.career.careerId=undefined');answer=Error('offline');await assert.rejects(run('fr.keep(cardList().slice(0,1))'));assert.ok(run('fr.mayKeep()')&&!run('G.kept?.length'));answer='kept';assert.equal(await run('fr.keep(cardList().slice(0,1))'),'kept');assert.ok(!run('fr.mayKeep()'));
 const sent=calls.at(-1);assert.equal(sent[0],'friend_keep_card');assert.ok(sent[1].key==='legenda'&&sent[1].career_id&&sent[1].new_card.n);
 answer=[{id:1,login:'ola',card:{n:bad,pos:'ATT',kind:'gold',club:bad,ovr:90,foot:'x',stats:[]},fresh:true},{id:'2',login:'ola',card:{n:'A',pos:'ATT',kind:'gold',stats:[]}},{id:3,login:bad,card:{n:'A',pos:'ATT',kind:'gold',stats:[]}}];
 assert.equal((await run('fr.boxCards(false)')).length,1);run("G=live;save();UI.screen='home'");
 // The secret tree goes to the box by itself, once, and never takes the place of the one chosen card.
 answer=Error('offline');run("G=JSON.parse(JSON.stringify(live));G.tree={y:G.hist[1].y,id:'abc'}");await run('fr.saveTree()');assert.ok(!run('G.tree.kept'));answer='kept';await run('fr.saveTree()');assert.equal(run('G.tree.kept'),1);
 {const [name,args]=calls.at(-1),n=calls.length;assert.equal(name,'friend_keep_card');assert.deepEqual([args.career_id,args.key,args.new_card.kind,args.new_card.p],['choinka-abc','choinka','tree','tree']);await run('fr.saveTree()');assert.equal(calls.length,n);}
 // Every Super Golden Ball sends its card there too, once, and a failed try is repeated.
 run("before=G;G=JSON.parse(JSON.stringify(live));G.cab=[...(G.cab||[]),{y:G.hist[1].y,t:'SUPER ZŁOTA PIŁKA',i:'👑'}];G.superId='abc'");answer=Error('offline');await run('fr.saveSuper()');assert.ok(!run('G.superKept'));answer='kept';await run('fr.saveSuper()');assert.equal(run('G.superKept.length'),1);
 {const [name,args]=calls.at(-1),n=calls.length;assert.equal(name,'friend_keep_card');assert.deepEqual([args.career_id,args.key,args.new_card.kind,args.new_card.p],['super-abc-'+run('G.hist[1].y'),'dekada'+run('G.hist[1].y'),'elite','elite']);assert.ok(JSON.stringify(args.new_card).length<1300);await run('fr.saveSuper()');assert.equal(calls.length,n);run('G=before');}
 assert.ok(run('cardList().some(c=>c.kind==="tree")'));run('retire(G);G.phase="retired"');assert.ok(run('fr.mayKeep()'));
 // A card of a season played on the holiday keeps its hat; the day of taking it changes nothing.
 for(const day of [true,false]){run(`G=JSON.parse(JSON.stringify(live));retire(G);G.career.careerId=undefined;santaDay=()=>${!day};G.hist.forEach(h=>{if(${day})h.hat=1;else delete h.hat;})`);await run('fr.keep(cardList().slice(0,1))');assert.equal(calls.at(-1)[1].new_card.h,day?1:undefined);}
 run("G=live;save();UI.screen='home'");
 // An invitation leads to a new player and never touches the running career.
 run("UI.screen='game';UI.tab='game';UI.slot=1;save();recordActivity=()=>{};fr.join('1')");
 assert.equal(run('UI.screen'),'create');assert.equal(run('UI.cr.code'),'ab12');assert.equal(run('UI.slot'),2);assert.equal(run('loadN(1).p.name'),'Jan Kowalski-Nowakowski'.slice(0,24));
 assert.ok(calls.some(([n,a])=>n==='friend_invite_done'&&a.friend==='1'));assert.equal(run('fr.data().invites.length'),0);
 answer=Error('offline');await run('fr.refresh()');assert.ok(run('fr.data().error')&&run('fr.data().friends.length')===3);
 run('playerAccount.active=false');await run('fr.refresh()');assert.equal(run('fr.data().friends.length'),0);
 console.log('Friends: untrusted data, status size, invitations, offline and logout OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
