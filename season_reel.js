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
