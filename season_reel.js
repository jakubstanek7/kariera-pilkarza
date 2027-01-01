// ===== SKRÓT SEZONU: jedna opowieść zamiast kilku okienek =====
// The greatest moments and the windows that wait for an answer keep a screen of their own.
const reelBig=c=>!!(c.party||c.huge||c.press||c.pressEnd||c.buzz||c.interview||c.origin||c.curse?.kind==='start'||/^(final|cup|triple|welcome|deadline|home|origin|deal|record|barber|town|heir)$/.test(c.scene?.type||''));
const reelItem=()=>{const c=UI.celeb[0];return c?.reel?c.reel[c.i]:c;};
// Everything small goes to the end of the queue as one show. Late results join the show that is still waiting.
function packReel(sum){
 const small=UI.celeb.filter(c=>!c.reel&&!reelBig(c));if(!small.length)return;
 let show=UI.celeb.find(c=>c.reel);
 if(!show)show={reel:[],i:0,y:sum.y};
 show.reel=show.reel.filter(c=>!c.end);
 // Cards and stickers close the evening.
 const last=c=>c.reveal?2:c.pack||c.nyePaid?1:0,seen=show.reel.slice(0,show.i+(UI.celeb[0]===show?1:0)),rest=[...show.reel.slice(seen.length),...small].map((c,n)=>[c,n]).sort((a,b)=>last(a[0])-last(b[0])||a[1]-b[1]).map(x=>x[0]);
 show.reel=[...seen,...rest];
 if(show.reel.length>2)show.reel.push({end:sum});
 const big=UI.celeb.filter(c=>!c.reel&&reelBig(c));
 UI.celeb=UI.celeb[0]===show&&show.i>0?[show,...big]:[...big,show];
}
function reelStep(k){
 const c=UI.celeb[0];if(!c?.reel)return;
 // A second tap right after the first one would skip a page nobody has seen.
 const now=Date.now();if(k!=='skip'&&now-(c.at||0)<300)return;c.at=now;
 if(c.reel[c.i]?.scene?.type==='song')hushSong();
 if(k==='back')c.i=Math.max(0,c.i-1);
 else if(k==='skip'||c.i>=c.reel.length-1)UI.celeb.shift();
 else c.i++;
}
// A painted page: the scene behind, big letters above and one or two sentences below.
function reelPage(c,y){
 if(c.end){
  const s=c.end,f=[[s.st.m,'Mecze'],...ownNumbers(G.p.pos,s.st).slice(0,2).map(x=>[x[0]||0,capital(x[1])]),[s.avg.toFixed(2).replace('.',','),'Ocena']];
  return {kind:'end',t:'Twój sezon',big:sy(s.y),sub:`<div class=reelFigures>${f.map(([v,l])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>`,name:G.p.name,data:{text:s.club+' · '+s.pos+'. miejsce'}};
 }
 return c.page?{kind:c.page.kind,t:c.t,big:c.page.big||'',sub:c.sub?`<p>${c.sub}</p>`:'',name:c.page.name||'',data:c.page}:null;
}
const reelArt=kind=>typeof STORY_ART!=='undefined'&&STORY_ART.kinds.includes(kind);
function reelWindow(show){
 const c=show.reel[show.i],n=show.reel.length,page=reelPage(c,show.y),last=show.i===n-1;
 let inside;
 if(page&&(reelArt(page.kind)||c.end))inside=`<div class="storyPage s-${page.kind}"><canvas data-story=${page.kind} role=img aria-label="${esc(String(c.t||page.t).replace(/<[^>]*>/g,''))}"></canvas><header><h2>${String(page.t).replace(' — ','<br>')}</h2>${page.big?`<strong>${page.big}</strong>`:''}</header><footer>${page.name?`<h3>${esc(page.name)}</h3>`:''}${page.sub}</footer></div>`;
 else inside=celebWindow(c).replace(/^<div class="?ov[^>]*>/,'').replace(/<\/div>\s*$/,'').replace(/<span class=cf [^>]*>[^<]*<\/span>/g,'').replace(/<button class="?btn[^>]*data-a=cel>[^<]*<\/button>/g,'');
 return `<div class="ov reelOv" data-keep="skrot-${show.y}-${show.i}-${n}" data-a=skrot data-k=next role=dialog aria-modal=true aria-label="Skrót sezonu">
 <div class=skrotTop><div class=reelBars role=img aria-label="${show.i+1} z ${n}">${show.reel.map((_,i)=>`<i class="${i<show.i?'done':i===show.i?'on':''}"></i>`).join('')}</div>
 <div><b>Skrót sezonu ${sy(show.y)}</b>${n>1&&!last?'<button data-a=skrot data-k=skip>Pomiń wszystko</button>':''}</div></div>
 ${show.i?'<button class=reelBack data-a=skrot data-k=back aria-label="Poprzednia strona"></button>':''}
 <div class=reelBody>${inside}</div>
 ${last?'<button class="btn reelNext" data-a=skrot data-k=next>Dalej</button>':'<button class="reelNext hint" data-a=skrot data-k=next>Dotknij, żeby iść dalej ›</button>'}</div>`;
}
// Starts the painted scene of the page once it is in the document.
function runReel(){
 const cv=app.querySelector?.('canvas[data-story]'),show=UI.celeb[0];if(!cv||!show?.reel||cv.dataset.on||!reelArt(cv.dataset.story))return;
 cv.dataset.on='1';
 const c=show.reel[show.i],page=reelPage(c,show.y),s=G.sum,club=page.data.club||s?.club||clubOf().name,who=person(G.p.name,{you:true,year:show.y,club});
 const old=G.S&&G.clubs[G.S.club],mates=old?squad(G,old).filter(x=>!x.you).map(x=>person(x.name.replace(/ 👤$/,''),{you:false,pos:x.pos,club})).filter((x,i,all)=>x.number!==who.number&&all.findIndex(y=>y.number===x.number)===i).slice(0,2):[];
 STORY_ART.stage(cv,cv.dataset.story,{who,mates,club,colors:clubColors(club),cup:c.t,...page.data});
}

// ===== WYDARZENIA: ten sam pokaz, ale z decyzją na dole =====
// Every event has a place where it happens. A new one without an entry goes to the training pitch.
const EVENT_PLACES={
 training:'rksCross rksThousand rksCoach camp gym strikerLab pharmacy penalty age16_4 age19_7 age22_7 age34_4 age39_3 age39_4 orgTrick backCement gloveWall orgSpikes orgRace gloveGrip mentor nyeBet',
 locker:'rksRow captain captainTalk superstition age16_0 age28_1 age34_3 orgPad orgShoes orgPierogi orgDriver nyePlan nyeBroom board orgSub orgSubLast legendvisit backTape mentorDay age39_0 age39_6 studio',
 coach:'conflict nominutes fight coach filmRoom playbook age16_5 age28_3 orgOffline gloveScout oldboss orgNotebook orgNotebookLast lastLine orgCoach loan translator orgOffice',
 doctor:'acl physio sickness heat orgRehab age34_0 orgScar',
 phone:'viral haters slumpval age22_4 bigclub orgRating orgAnthem nyeSms nyeCall gloveCam age19_3 age22_0 agent',
 media:'documentary podcast var1 benchCam orgHype orgCompare age28_0 age28_2 age28_5 radioOld age19_6 age34_6 orgMic orgAir nyeTv orgTunnel orgClassic age22_5 age19_1 age19_4',
 money:'rksPay sponsor contractbonus bet bootsDeal memoirs age28_4 auction parrot age34_5 age34_2 orgShift age39_2',
 home:'family twin age19_0 orgHouse orgDinner nyeDog nyeWax age16_6 orgBun gloveSleep gloveGlue nyeSalad barista',
 fans:'fans hattrickball fanArt parade age28_7 age39_5 primeRoad hostile mascot chess wedding backThanks gloveKid orgSector tram',
 kids:'rksPitch youthfan boots charity school sibling age16_1 age16_3 orgLetter orgSchool orgCourt orgBallBoy nyeKids orgWall orgHallKey orgHallFinal chalk',
 travel:'bus station age34_7 orgTicket orgBusStop orgBusRide age19_5 homesick nyeTaxi nyeLift rksCaptain orgReunion',
 town:'party age19_2 age22_1 age22_6 age28_6 orgMural backDoor age16_2 age39_7',
 night:'slump desert dawn age22_2 orgOld rain',
 rival:'rivalclub archive orgSwap nyeSuit',
 dog:'lostdog gloveDog',
 beach:'age22_3 orgSand orgSandLast age16_7',
 snow:'snow nyeRun nyeSnow orgIce orgIceLast',
 party:'nyeRocket nyeKaraoke nyeClock nyeDance nyeCake',
 gloves:'gloveZero primeGloves primePolandSaves vetWall',
 past:'age34_1 patch backShin orgTape orgShirt age39_1',
 poland:'youth primeEagle'
};
const EVENT_PLACE=Object.fromEntries(Object.entries(EVENT_PLACES).flatMap(([kind,ids])=>ids.split(' ').map(id=>[id,kind])));
const eventPlace=id=>EVENT_PLACE[id]||(/^primePoland/.test(id)?'poland':EV[id]?.prime?'prime':'training');
const eventShown=()=>typeof SCENE_ART!=='undefined'&&G?.phase==='events'&&!!EV[G.ev?.[0]]&&UI.screen==='game'&&UI.tab==='game'&&!UI.sub;
// The title stands in big letters, so the little picture in front of it stays at home.
const eventTitle=t=>String(t).replace(/^[^\p{L}\p{N}„(]+/u,'');
function eventShow(){
 const id=G.ev[0],e=EV[id],n=Math.max(G.evN||0,G.ev.length),i=n-G.ev.length,done=!!G.eventResult,tag=i%2?'article':'section';
 const bars=`<div class=skrotTop><div class=reelBars role=img aria-label="${i+1} z ${n}">${Array.from({length:n},(_,k)=>`<i class="${k<i?'done':k===i?'on':''}"></i>`).join('')}</div><div><b>${done?'':'Twoja decyzja'}</b></div></div>`;
 const next=done?`<button class="reelNext hint" data-a=evn>Dotknij, żeby iść dalej ›</button>`:'';
 if(id==='coachIdea')return `<div class="ov reelOv evShow evCoach" role=dialog aria-modal=true aria-label="Wydarzenie">${bars}<${tag} class=reelBody>${coachScr(e)}</${tag}></div>`;
 const title=eventTitle(e.t),kind=eventPlace(id),picks=e.o.map((o,k)=>`<button class="evPick ${e.prime&&k===1?'main':''}" data-a=evo data-i=${k}>${eventLabel(evText(o[0]))}</button>`).join('');
 return `<div class="ov reelOv evShow ${done?'answered':''}" ${done?'data-a=evn':''} role=dialog aria-modal=true aria-label="${esc(title)}">${bars}
 <${tag} class=reelBody><div class="storyPage evPage"><div class=evArt data-keep="scena-${G.year}-${id}"><canvas data-scene=${kind} aria-hidden=true></canvas></div><header><h2 class="${title.length>34?'long small':title.length>22?'long':''}">${title}</h2></header>
 <footer aria-live=polite>${done?`<p class=evAnswer>${G.eventResult}</p>`:`<p>${evText(e.x)}</p>${e.prime?`<div class=primeCard><b>W następnym sezonie</b><p>${PRIME[id].goal}.${PRIME[id].national?' Bez awansu Polski lub powołania otrzymasz 1 pkt za trening.':''}</p>🏅 ${PRIME[id].prize} i 15% pensji za sezon</div>`:''}<div class=evPicks>${picks}</div>`}</footer></div></${tag}>${next}</div>`;
}
// What the decision has brought: a smile, a grimace or a nod of the player.
const eventPurse=()=>[(G.pend?.pts||0)+Object.values(G.p.sk).reduce((a,b)=>a+b,0),G.p.money||0,G.p.fans||0];
function eventMood(before){
 // Money spent on something good is no reason for a long face.
 const [pts,money,fans]=eventPurse().map((v,i)=>Math.sign(v-before[i]));
 return pts<0||fans<0&&pts<=0?'bad':pts>0||fans>0||money>0?'good':'plain';
}
let evScene=null;
function runEvent(){
 const cv=app.querySelector?.('canvas[data-scene]');if(!cv||typeof SCENE_ART==='undefined')return;
 if(!cv.dataset.on){
  cv.dataset.on='1';evScene?.stop?.();
  const club=clubOf().name,pos=G.p.pos,who=person(G.p.name,{you:true,club}),mates=squad(G,clubOf()).filter(x=>!x.you).map(x=>person(x.name.replace(/ 👤$/,''),{you:false,pos:x.pos,club})).filter((x,i,all)=>x.number!==who.number&&all.findIndex(y=>y.number===x.number)===i).slice(0,2);
  evScene=SCENE_ART.stage(cv,cv.dataset.scene,{who,mates,coach:person('Trener '+club,{you:false,pos:'DEF',club}),club,colors:clubColors(club),gk:pos==='GK'});
 }
 if(G.eventResult&&!cv.dataset.mood){cv.dataset.mood=UI.evMood||'plain';evScene?.react?.(cv.dataset.mood);}
}
