// The moving preview of a signature move, and the chances in the timeline of a live match.
const CLIP_W=360,CLIP_H=280,CLIP_TIMES={kick:.95,hit:1.65,end:2.5};
// One play ready to be drawn, built like the clips of the film.
function clipPlay({k,pos,sig,who,club,opp,y},r){
 const type=typeof reelTypeFor==='function'?reelTypeFor(k,pos,sig,r,''):sig;
 return {k,type,who,club,opp,y,no:2,...CLIP_TIMES,dir:r()<.5?-1:1,night:r()<.65,
  foes:[0,1,2,3].map(j=>noName([opp,'rywal',j].join(' '),{you:false,pos:'DEF',club:opp,cut:null})),
  keeper:person(opp+' bramkarz',{you:false,pos:'GK',club:opp,cut:null}),mate:noName(['druzyna',club,y].join(' '),{you:false,pos:'ATT',club,cut:null})};
}
// Keep the full movement in the short window, including airborne kicks.
function paintClip(x,c,t,stadium,H=CLIP_H){
 const p=clamp(t/c.kick,0,1),f=clamp((t-c.kick)/(c.hit-c.kick),0,1),a=Math.max(0,t-c.hit),act=reelAct(c,p,f,a),{ball}=act,saved=c.k==='save'||c.k==='tackle';
 const {u,v,z}=typeof rmCamera==='function'?rmCamera(c,t,H):{u:180,v:340,z:1};
 x.save();x.beginPath();x.rect(0,0,CLIP_W,H);x.clip();x.translate(180,H/2);x.scale(z,z);x.translate(-u,-v);x.drawImage(stadium,0,0,360,640);
 // Extend the sideline with plain turf, leaving a single centre circle.
 if(u<180/z||u+180/z>360)for(const edge of [-360,360]){
  if(edge<0?u>=180/z:u+180/z<=360)continue;
  x.drawImage(stadium,0,0,720,544,edge,0,360,272);
  x.drawImage(stadium,8,544,12,736,edge,272,360,368);
 }
 const inside=a>0&&!saved,push=inside?Math.exp(-a*3.4)*Math.cos(a*17)*1.1+.25*Math.exp(-a*2):0;
 // A long shot shows a smaller, more distant goal.
 const goal=draw=>{x.save();if(typeof rmFrame==='function')rmFrame(x,c);draw();x.restore();};
 goal(()=>reelNet(x,inside&&typeof rmNetHit==='function'?rmNetHit(c,ball):null,push));if(inside)reelBall(x,ball,act,c,f);goal(()=>reelPosts(x));
 const things=act.men.map(m=>({v:m.v,draw:()=>reelMan(x,m.who,m)}));if(!inside)things.push({v:ball.v+(f===0||saved&&f>.8?8:1),draw:()=>reelBall(x,ball,act,c,f)});
 things.sort((m,n)=>m.v-n.v).forEach(o=>o.draw());x.restore();
 if(a>0&&a<.1){x.globalAlpha=1-a/.1;x.fillStyle='#ffffff';x.fillRect(0,0,CLIP_W,H);x.globalAlpha=1;}
}
const calmScreen=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
// Plays over and over; it stops by itself when the canvas leaves the page.
function loopClip(canvas,c){
 const x=canvas.getContext?.('2d');if(!x||typeof requestAnimationFrame!=='function')return ()=>{};
 const stadium=reelStadium(c),scale=canvas.width/CLIP_W,paint=t=>{x.setTransform(scale,0,0,scale,0,0);x.globalAlpha=1;paintClip(x,c,t,stadium);};
 let start=null,last=-99,over=false;
 if(calmScreen()){paint(c.hit+.2);return ()=>{};}
 const frame=now=>{
  if(over||!canvas.isConnected)return;start??=now;
  if(now-last>=30){paint(Math.min((now-start)/1000%(c.end+.5),c.end));last=now;}
  requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);return ()=>{over=true;};
}

// ----- Okazje w meczu na żywo -----
// The same match gives friends the same chances; only the words depend on whose side they are on.
function planChances(L,r){
 const m=L.match,list=[],used=new Set(),meIn=m.min>=85,lines=typeof CHANCE_LINES==='undefined'?[]:CHANCE_LINES;if(!lines.length||m.comp==='F')return list;
 const n=3+Math.floor(r()*4);
 for(let i=0;i<n;i++){
  const min=4+Math.floor(r()*(L.maxMin-8)),side=r()<.5?'h':'a',luck=r(),word=r(),ours=(side==='h')===L.meHome;
  if(L.ev.some(e=>Math.abs(e.min-min)<2)||list.some(c=>Math.abs(c.min-min)<4))continue;
  const kind=luck<.12?'any':ours?meIn&&G.p.pos!=='GK'&&luck<.62?'me':'us':'them',pool=lines.filter(x=>x.side===kind&&!used.has(x.text)),line=pool[Math.floor(word*pool.length)];
  if(!line)continue;
  used.add(line.text);list.push({min,side,ours,kind,k:line.k,text:line.text.replaceAll('{who}',surnameOf(G.S.myClubName||G.p.name)).replaceAll('{team}',side==='h'?L.home:L.away)});
 }
 return list.sort((a,b)=>a.min-b.min);
}
const chanceRow=c=>`<div class="event chance ${c.ours?'ourGoal':'theirGoal'} ${c.side==='a'?'right':''}"><small>${c.min}′</small><span>${esc(c.text)}</span></div>`;
