// Film art. The pitch, stands and camera use the same 360 x 640 coordinates.
const RE_ART=new WeakMap(),reUnit=n=>Math.min(1,Math.max(0,n)),reBend=u=>20*((u-180)/180)**2;
function reCanvas(w,h,paint,scale=2){
 const cv=document.createElement('canvas');cv.width=w*scale;cv.height=h*scale;
 const x=cv.getContext('2d');x.scale(scale,scale);paint(x);return cv;
}
function reBox(x,col,u,v,w,h){x.fillStyle=col;x.fillRect(u,v,w,h);}
function reOval(x,col,u,v,w,h=w){x.beginPath();x.ellipse(u,v,w,h,0,0,7);x.fillStyle=col;x.fill();}
function reLine(x,col,w,...pts){
 x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke();
}
function rePoly(x,col,...pts){
 x.fillStyle=col;x.beginPath();for(let i=0;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.fill();
}
function reWash(x,v,h,...cols){
 const g=x.createLinearGradient(0,v,0,v+h);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));reBox(x,g,0,v,360,h);
}
function reArt(c){
 let o=RE_ART.get(c);
 if(!o){
  const club=c.club||c.who.club,seed=['re',club,c.y,c.no].join('|'),r=seeded(seed);
  const [a,b]=club==='Polska'?['#dc143c','#ffffff']:clubColors(club);
  const dots=Array.from({length:144},()=>[r()*360,r(),r(),r()*6.283,r()]);
  o={a,b,seed,dots,level:c.stage==='final'?2:c.stage==='big'?1:0};
  RE_ART.set(c,o);
 }
 return o;
}
// Only the current large matte stays resident during export.
let RE_MATTE=null;
function reBack(x,c,id,paint){
 const art=reArt(c);
 if(RE_MATTE?.art!==art||RE_MATTE.id!==id)RE_MATTE={art,id,cv:reCanvas(360,640,paint)};
 x.drawImage(RE_MATTE.cv,0,0,360,640);
}
function reStarlet(x,u,v,r,col){
 x.fillStyle=col;x.beginPath();
 for(let i=0;i<10;i++){const a=i*Math.PI/5,l=i%2?r*.46:r;x.lineTo(u+Math.sin(a)*l,v-Math.cos(a)*l);}x.fill();
}
function reRail(x,v,h,col){
 x.fillStyle=col;x.beginPath();x.moveTo(-2,v-20);x.quadraticCurveTo(180,v+20,362,v-20);x.lineTo(362,v+h-20);x.quadraticCurveTo(180,v+h+20,-2,v+h-20);x.fill();
}
function reLights(x,v,gold){
 for(const u of [26,107,253,334]){
  const y=v-reBend(u);
  x.save();x.translate(u,y);x.rotate((180-u)*.00115);
  reBox(x,'#080f22',-23,-7,46,15);
  rePoly(x,'#d7efff19',-20,5,20,5,110+(180-u)*.5,124,-86+(180-u)*.5,124);
  beam(x,0,0,63,gold?'#ffcd5c':'#8bd9ff','9a');beam(x,0,0,34,'#ffffff','c5');
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j+=2)reBox(x,'#fffef3',i*6-2.25,j*3-2.2,4.5,4.4);
  reBox(x,'#ffffffaa',-45,-.5,90,1);x.restore();
 }
}
function reFan(x,u,v,s,col,skin,pose,scarf){
 const w=2*s,top=v-5*s;
 x.lineWidth=1.55*s;x.strokeStyle=col;x.beginPath();
 x.moveTo(u-1.6*s,v-3*s);x.lineTo(u-4*s,v-(pose?5:1)*s);x.lineTo(u-4.9*s,v-(pose?9:0)*s);
 x.moveTo(u+1.6*s,v-3*s);x.lineTo(u+4*s,v-(pose===2?5:2)*s);x.lineTo(u+4.9*s,v-(pose===2?9:1)*s);x.stroke();
 reBox(x,col,u-w,v-4*s,w*2,s*5);reOval(x,skin,u,top-s,w*.9);
 if(scarf){
  reBox(x,scarf,u-6*s,top-5*s,12*s,2*s);
  for(const d of [-1,1])reBox(x,'#fff9e0',u+(d*4.5-.55)*s,top-5*s,s,2.1*s);
 }
}
function reFlag(x,u,v,w,d,a,b,t){
 const wave=Math.sin(t)*w*.09,tilt=w*(.12+Math.cos(t)*.12);
 x.save();x.translate(u,v);x.scale(d,1);x.rotate(tilt/w);
 reLine(x,'#eff2f8',1.25,0,0,0,-w*1.1);
 const ribbon=(col,y,h)=>{
  x.fillStyle=col;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(.28*w,y-.2*w,.64*w,y+.28*w,w,y+wave);
  x.lineTo(w,y+h+wave);x.bezierCurveTo(.64*w,y+h+.28*w,.28*w,y+h-.2*w,0,y+h);x.fill();
 };
 ribbon(a,-1.1*w,.59*w);ribbon(b,-.9*w,.21*w);ribbon('#ffffff9a',-1.1*w,.04*w);
 rePoly(x,'#03081944',w*.55,-w,w*.72,-.98*w,w*.61,-.41*w,w*.49,-.44*w);x.restore();
}
function reTifo(x,a,b){
 x.save();x.translate(180,143);
 const sheet=new Path2D('M-65 -36 Q0 -29 65 -36 L58 28 Q0 44 -58 28Z');
 x.lineWidth=4;x.strokeStyle='#ffcf5c';x.stroke(sheet);x.clip(sheet);
 reBox(x,a,-68,-38,136,82);
 for(let i=0;i<16;i++){
  const t=i*Math.PI/8;
  rePoly(x,b,0,2,89*Math.cos(t),89*Math.sin(t),89*Math.cos(t+.18),89*Math.sin(t+.18));
 }
 for(let i=-64;i<=64;i+=13)rePoly(x,'#0b0a243b',i,-36,i+5,-36,i+10,36,i+1,36);
 reOval(x,'#ffde82',0,1,29);reOval(x,'#101932',0,1,27);
 for(const d of [-1,1]){
  reStarlet(x,d*42,-1,10,'#fff9ce');
  reLine(x,'#e8a731',3,d*10,-12,d*17,-12,d*15,-4,d*10,1,d*5,2);
 }
 x.fillStyle='#ffcb48';x.fill(new Path2D('M-12 -16H12Q12 1 3 6V13L10 16V19H-10V16L-3 13V6Q-12 0 -12 -16Z'));
 reLine(x,'#fff9dd',2.4,-12,-15,12,-15);reLine(x,'#fff5b0',2,-8,-11,-7,-5,-4,0);
 x.restore();
}
function reStand(x,c,portrait=false){
 const {a,b,seed,level}=reArt(c),r=seeded(seed+'|end'),gold=level===2;
 x.save();x.beginPath();x.rect(0,0,360,252);x.clip();x.lineCap='round';
 reRail(x,99,180,'#0a1429');
 const shirts=[a,b,'#eff3fb','#2d4260','#121b2c'],skins=['#deb08d','#ac7359','#ffe0b0','#141624'];
 const tier=reCanvas(280,70,q=>{
  q.lineCap='round';
  for(let i=0;i<20;i++)for(let j=0;j<5;j++)reFan(q,i*14+7,j*14+11,1,shirts[i>>2],skins[i%4],Math.min(j,2),j===3?a:j===4?b:null);
 },3);
 for(let j=0;j<15;j++){
  const s=.68+j*.038,y=114+j*10.4;
  for(let u=-4+(j%2)*4;u<367;u+=7.8*s){
   const f=r(),px=u+r()*2,py=y-reBend(u)+r()*3,shirt=r()<.54?j%2:r()*5|0,skin=r()*4|0;
   const pose=f<.035+.034*level?4-j%2:f<.1+.08*level?2:f<.31?1:0;
   x.drawImage(tier,42*(shirt*4+skin),42*pose,42,42,px-7*s,py-11*s,14*s,14*s);
  }
 }
 reWash(x,78,174,'#0c173699','#14244837','#090f2682');
 reRail(x,164,9,'#0a1326');reRail(x,165,4,a);reRail(x,169,1.6,gold?'#ffc64c':b);
 reRail(x,74,32,'#080f20');
 for(let i=-12;i<=360;i+=18){
  const y=77-reBend(i);reLine(x,'#2d3e56',2,i,y,i+9,y+20,i+18,y);
 }
 reRail(x,75,2,'#486083');reRail(x,101,2,gold?'#ffda78':'#6283a4');
 if(c.night||gold||portrait)reLights(x,89,gold);
 for(let i=0;i<2+level*2;i++){
  const d=i%2?-1:1,u=d>0?6+(i>>1)*40:354-(i>>1)*40;
  reFlag(x,u,154-reBend(u)+(i%3)*7,18+level*3,d,i%3?a:b,i%3?b:a,r()*6);
 }
 if(gold)reTifo(x,a,b);
 for(const u of [0,90,180,270]){
  reBox(x,'#080f21',u,228,90,23);
  reBox(x,a,u+1,230,88,18);reBox(x,b,u+1,235,88,7);
  for(let i=3;i<88;i+=10)rePoly(x,'#12153133',u+i,230,u+i+4,230,u+i+1,248,u+i-2,248);
  if(gold)for(const d of [-1,0,1])reStarlet(x,u+45+d*15,238,5,'#ffdf76');
 }
 reBox(x,gold?'#ffd66c':'#334863',0,249,360,2);
 if(c.weather==='fog')reWash(x,95,157,'#cedefc11','#cbe2f694');
 x.restore();
}
function reDress(x,c){
 reStand(x,c);
 const r=seeded(reArt(c).seed+'|pitch'),wet=c.weather==='rain',snow=c.weather==='snow';
 x.save();x.beginPath();x.rect(0,272,360,368);x.clip();
 // Screen keeps the white markings visible through the snow and reflections.
 x.globalCompositeOperation='screen';
 if(c.weather==='fog')reWash(x,272,300,'#e4efffa6','#b0d7ee38','#c3dbff00');
 if(snow)reWash(x,272,368,'#e1f3ff98','#c6e1f578','#a7dafa4a');
 if(wet){
  x.globalCompositeOperation='overlay';reWash(x,272,368,'#132f52a6','#081f44a0');x.globalCompositeOperation='screen';
  for(let i=0;i<280;i++){
   const u=[26,107,253,334][i%4],v=r()**2*230;
   reOval(x,'#d2f3ff36',u+(r()-.5)*(25+v*.45),274+v,1+r()*12,.2+r()*.8);
  }
 }
 if(snow||wet)for(let i=0;i<520;i++){
  const v=272+r()**1.5*368;
  reOval(x,snow?'#ffffff88':'#9aeaff30',r()*360,v,1+r()*(snow?5:7),.2+r()*(snow?1.6:.6));
 }
 x.restore();
}
function reCrowd(x,c,t,a){
 const art=reArt(c),{dots,level,a:home,b:away}=art,pop=reUnit(a*9);
 art.fans??=reCanvas(216,18,q=>{
  q.lineCap='round';
  for(let i=0;i<12;i++)reFan(q,i*18+9,15,1.25,i%2?home:away,i%3?'#e1ad87':'#81513e',2,i%4?null:away);
 });
 x.save();x.beginPath();x.rect(0,69,360,182);x.clip();x.lineCap='round';
 for(let i=0;i<12+level*5;i++){
  const u=(i*53)%360,d=i%3,hop=Math.abs(Math.sin(t*5+a*5+i*.76));
  x.drawImage(art.fans,(i%12)*36,0,36,36,u-9,214-10*d-hop*(1+level+pop*9),18,18);
 }
 for(let i=0;i<2+level*2;i++){
  const d=i%2?-1:1,u=10+(i>>1)*40;
  reFlag(x,d===1?u:360-u,218-(i%3)*10-pop*6,20+level*4+pop*5,d,i%3?home:away,i%3?away:home,t*(3+level)+a*2+i);
 }
 for(let i=0;i<40+level*24+pop*54;i++){
  const [u,h,w,p]=dots[i],v=115+h*108-reBend(u),b=Math.sin(t*(3+5*w)+p);
  if(b<.22-pop*.6||level===2&&v<180&&Math.abs(u-180)<66)continue;
  const s=.5+w*.85+pop*.6;
  reBox(x,'#def8ff',u,v,s,s);
  if(b>.95){reBox(x,'#c7eaffaa',u-3*s,v,7*s,.7);reBox(x,'#effaffaa',u,v-3*s,.7,7*s);}
 }
 x.restore();
}

function reWeather(x,c,t,count=144){
 const {dots}=reArt(c);x.save();
 if(c.weather==='rain'){
  for(let j=0;j<2;j++){
   x.strokeStyle=j?'#e1faff88':'#ccedff55';x.lineWidth=j?1.1:.65;x.beginPath();
   for(let i=j;i<count;i+=2){
    const [u,h,w]=dots[i],v=(h*670+t*(450+220*w))%670-18,q=(u+400-v*.24)%400;
    x.moveTo(q,v);x.lineTo(q-2-w*2,v+8+w*8);
   }
   x.stroke();
  }
 }else if(c.weather==='snow'){
  x.beginPath();x.fillStyle='#f6ffffcd';
  for(let i=0;i<count;i++){
   const [u,h,w,p]=dots[i],v=(h*660+t*(33+w*57))%660-10,q=(u+380+Math.sin(p+t*1.6)*11+t*13)%380-10,s=.55+1.55*w*w;
   x.moveTo(q+s,v);x.arc(q,v,s,0,Math.PI*2);
  }
  x.fill();
 }else if(c.weather==='fog'){
  const art=reArt(c);
  art.fog??=reCanvas(120,120,q=>beam(q,60,60,60,'#d7eaff','64'),1);
  for(let i=0;i<5;i++)x.drawImage(art.fog,(i%2?343:7)+72*Math.sin(i+t*.53)-245,68+i*93,490,140);
 }
 x.restore();
}
function reFlares(x,c,t,v){
 const art=reArt(c);
 if(art.level!==2)return;
 art.flare??=reCanvas(160,160,q=>{
  beam(q,80,80,80,'#ff401d','b8');beam(q,80,80,40,'#ff9b37','f0');beam(q,80,80,15,'#fffada','ff');
  reBox(q,'#fff2cdab',20,79,120,1);reOval(q,'#fffbdc',80,80,4);
 },1);
 art.plume??=reCanvas(160,160,q=>{
  const r=seeded(art.seed),col='rgb('+clubGlow([art.a,art.b]).join()+',';
  for(let i=0;i<24;i++){
   const u=41+r()*77,y=44+r()*73,g=q.createRadialGradient(u,y,1,u,y,37);
   g.addColorStop(0,col+'.27)');g.addColorStop(1,col+'0)');reBox(q,g,u-37,y-37,74,74);
  }
 },1);
 x.save();
 for(const d of [-1,1]){
  const u=180+d*161+Math.sin(t*5+d)*4,y=v+d*16+Math.sin(t*4)*4;
  for(let j=0;j<3;j++){
   const q=(j/3+t*.29)%1,s=62+q*113;x.globalAlpha=(1-q)*.72;
   x.drawImage(art.plume,u-d*q*52-s*.5+Math.sin(t+j)*8,y-130*q-s*.55,s,s);
  }
  x.globalAlpha=.87+.13*Math.cos(t*23+d);x.drawImage(art.flare,u-80,y-80,160,160);
 }
 x.restore();
}
function reBurst(x,c,t,close){
 if(t<=0)return;
 const {dots,a,b,level}=reArt(c),colors=[a,b,'#ffcc39','#fffcda'];
 x.save();
 for(let i=0;i<(close?98:39)+level*17;i++){
  const [u,h,w,p,l]=dots[i],d=i%2?-1:1,age=t-.13*w;
  if(age<0)continue;
  const e=1-Math.exp(-age*3.4),q=180+d*(188-(30+u*.48)*e),y=240+h*128-(90+l*220)*e+age*age*110;
  if(!close&&q>85&&q<275&&y>155)continue;
  const z=2.6+w*4;
  x.save();x.translate(q+Math.sin(p+age*4)*12,y);x.rotate(p+age*(4+h*7));x.fillStyle=colors[i%4];x.fillRect(-z*.5,-1,z,1+z*.45*Math.abs(Math.sin(p+t*5)));x.restore();
 }
 x.restore();
}
function reAir(x,c,t,a){
 reFlares(x,c,t,180);reWeather(x,c,t);reBurst(x,c,a,false);
}
function reArena(x,c,base,night){
 const {a,b,seed}=reArt(c),r=seeded(seed+'|lawn');
 reWash(x,0,base,night?'#040920':'#203f6c',night?'#29416b':'#9bcee9');
 x.save();x.translate(0,base-252);reStand(x,c,true);x.restore();
 reBox(x,'#0c182b',0,base,360,10);reBox(x,b,0,base+2,360,2);reBox(x,a,0,base+5,360,3);
 reWash(x,base+10,630-base,night?'#247856':'#56ad65','#125038','#041123');
 for(let i=-5;i<6;i+=2)rePoly(x,'#08142b21',180+i*42,base+10,180+(i+1)*42,base+10,180+(i+1)*134,610,180+i*134,610);
 for(let i=0;i<520;i++){
  const u=r()*360,v=base+12+r()**1.5*180;
  reLine(x,i%2?'#ffffff1b':'#00243430',.85,u,v,u+1+r()*3,v-r()*2);
 }
 if(c.weather==='snow')reWash(x,base+10,200,'#deecffc4','#ffffff33');
 if(c.weather==='fog')reWash(x,base-32,164,'#d5e6ff99','#d0e7f900');
 reWash(x,0,140,'#050817d9','#05081600');
 reWash(x,443,197,'#05081700','#030612');
}
function reFigure(x,who,u,v,s,rot,pose){
 x.save();x.translate(u,v);x.rotate(rot);x.scale(s,s);drawFigure(x,who,pose);x.restore();
}
// The huddle keeps the same poses after landing. Cache them just for this cut.
function reHuddle(x,key,who,u,v,s,rot,pose){
 const cv=RE_MATTE[key]??=reCanvas(204,312,q=>reFigure(q,who,102,142,1,0,pose),key==='hero'?3:2.5);
 x.save();x.translate(u,v);x.rotate(rot);x.scale(s,s);x.drawImage(cv,-102,-142,204,312);x.restore();
}
function reCheer(x,c,k){
 const art=reArt(c),len=c.cheer||1,beat=Math.abs(Math.sin(k*6.7)),stop=c.k==='save'||c.k==='tackle';
 const base=376;
 reBack(x,c,'cheer',q=>{
  reArena(q,c,base,c.night);reWash(q,123,270,'#070e2500','#070e2570','#09142b59');
  beam(q,180,302,214,'#ffd265','88');
 });
 x.save();x.translate(0,base-252);reCrowd(x,c,k,k+.1);x.restore();
 reFlares(x,c,k,270);reBurst(x,c,k+.25,true);
 art.pal??=noName('re|'+c.club+'|'+c.y+'|2',{you:false,club:c.club,pos:'MID',cut:null});
 for(const d of [-1,1]){
  const start=d>0?Math.min(.24,len*.16):0,q=reUnit((k-start)/.47),run=1-(1-q)**2,jump=Math.sin(reUnit((q-.38)/.62)*Math.PI);
  const u=180+d*(249-(c.pose===0||c.pose===4||c.pose===6?130:144)*run),s=.83+.47*run,v=371-31*jump-16*beat*run+7*d;
  const near=stop?ARMS.high:ARMS.wide,far=stop?POSE_ARMS.flex:POSE_ARMS.sky;
  const who=d<0?c.mate:art.pal,rot=-d*(.04+.08*jump);
  const pose={turn:1-d*.12,step:k*3.5,walk:1.55*(1-run),face:'shout',arms:q>.24?d<0?[near,far]:[far,near]:null};
  if(q===1)reHuddle(x,d,who,u,v,s,rot,pose);else reFigure(x,who,u,v,s,rot,pose);
 }
 const s=1.48+.11*easeOut(reUnit(k/.27))+.055*reUnit(k/len),v=368-beat*12;
 const arms=REEL_POSES[c.pose].map(id=>POSE_ARMS[id]||ARMS[id]);
 reHuddle(x,'hero',c.who,180+Math.sin(k*6)*2,v,s/c.who.look.height,Math.sin(k*7)*.035,c.cup?
  {turn:1,hold:1,face:'shout',cup:art.cup??=silverCup(),cupSize:69,cupAt:[0,-10,-34]}:
  {turn:1,arms,face:c.pose===7?'smirk':'shout'});
 reWeather(x,c,k);
}

// Reverse camera. The right post from midfield is the left post from the net.
function reMesh(x,u,v,a){
 const push=a?Math.sin(Math.min(1,a*6)*1.57)*Math.exp(-a*3.4)*(1.3+.45*Math.sin(a*28)):0;
 x.beginPath();
 for(let side=0;side<2;side++)for(let i=-1;i<=(side?17:10);i++){
  const steps=push?16:side?8:1;
  for(let j=0;j<=steps;j++){
   const p=side?j*384/steps-12:i*40-20,q=side?i*40+5:j*672/steps-16;
   const dx=p-u,dy=q-v,dist=dx*dx+dy*dy,k=push&&push*Math.exp(-dist/4900);
   const cx=p+dx*k+(q-320)*.00014*(p-180),cy=q+dy*k+Math.cos((p-180)*.012)*5;
   if(j===0)x.moveTo(cx,cy);else x.lineTo(cx,cy);
  }
 }
 x.lineWidth=3.4;x.strokeStyle='#0711224a';x.stroke();
 x.lineWidth=1.65+push*.55;x.strokeStyle=push>.12?'#fffef9b0':'#f1ffff70';x.stroke();
}
function reReverse(x,m,u,ground,s,extra={}){
 const {low=0,rot=0,hop=0,turn=0,legs,who}=m;
 const lift=hop*s/reelScale(m.v);
 reOval(x,'#02091b59',u,ground,s*(38+low*53),s*7);
 reFigure(x,who,u,ground-lift-(140-112*low)*s,s,-rot,{...m,turn:turn+1,legs:legs&&{...legs,d:-legs.d},...extra});
}
function reStrike(x,c,act,art,f,a){
 const pass=c.k==='pass',d=-c.dir,type=c.type,m=act.men.find(p=>pass?p.who===c.mate:p.me);
 const r=art.shot,head=type==='header'||type==='cross'||type==='dive',acrobatic=head||['scorp','bike','scissors'].includes(type);
 const s=type==='half'?.36:pass?.56:.52,ground=373,side=r.side;
 if(pass){
  const hero=act.men.find(p=>p.me);
  reReverse(x,hero,180-d*115,349,.37,{turn:1-d*.16,cheer:f,arms:null});
 }
 const shooter=180+side*(pass?83:100)-clamp((m.u-r.man.u)*.32,-28,28);
 const start=180+side*(pass?83:100)-clamp((r.start.u-r.man.u)*.61,-47,47);
 const dy=ground-10-(head?(type==='dive'?70:143):type==='scorp'?92:type==='bike'?132:type==='scissors'?102:type==='volley'?22:0);
 const kick=reUnit(1-f*2.7),flip=start>shooter?1:-1;
 reReverse(x,m,shooter,ground,s,acrobatic||m.legs?{}:{turn:1-flip*.12,legs:rmLegs(flip,kick,[-22,93,-27,136],[28,92,50,123]),walk:0});
 // The keeper is late. Use the actual dive direction, even on a wrong-footed finish.
 const reach=reUnit((f-.36)/.64),fall=reUnit(a/.36),l=Math.sin(reach*1.57),way=r.dive;
 const keeper=180+way*l*37,low=r.y>350,high=r.y<255;
 const lift=(high?60:low?8:33)*Math.sin(reach*1.95)*(1-fall);
 reOval(x,'#03091c55',keeper,439,38+42*l,8);
 reFigure(x,{...c.keeper,surname:''},keeper,315+(low?68:31)*l+(low?19:56)*fall-lift,.8,way*l*(1.17+.28*fall),
  {turn:-.04*way,arms:reach?[ARMS.up,ARMS.up]:[POSE_ARMS.stop,POSE_ARMS.stop],legs:rmLegs(-way,l,[-14,88,-24,119],[22,76,37,120])});
 const p=f/(2.2-1.2*f),bend=f===0||f===1?0:act.ball.u-mixTo(r.start.u,r.end.u,f),loft=f===0||f===1?0:act.ball.z-mixTo(r.start.z,r.end.z,f);
 let u=mixTo(start,r.x,p)-bend*.75,v=mixTo(dy,r.y,p)-loft*.86;
 if(type==='bar'){
  const q=reUnit((f-.76)/.24);v=f<.76?mixTo(dy,164,f/.76)-55*f*(.76-f):mixTo(164,r.y,q);
 }
 const push=Math.sin(reUnit(a*6)*Math.PI)*10;
 return {u,v:v+reUnit(a/.45)**2*(406-v),size:8+38*p*p+push};
}
function reShot(c){
 const one=reelAct(c,1,.00001,0),last=reelAct(c,1,.99999,0),end=last.ball;
 const man=one.men.find(m=>c.k==='pass'?m.who===c.mate:m.me),keeper=last.men.find(m=>m.who===c.keeper);
 const [p,q]=rmNetHit(c,end);
 return {start:one.ball,end,man,side:c.k==='pass'?-c.dir:Math.sign(180-man.u)||c.dir,
  dive:Math.sign(180-(keeper?.u||180))||-c.dir,x:180-clamp((p-180)*1.23,-118,118),y:clamp(420-(290-q)*2.65,186,400)};
}
// At ground level the decisive touch is on a glove, a boot or the forehead.
function reStop(x,c,act,art,f,a){
 const d=-c.dir,type=c.type,save=c.k==='save',r=art.shot,late=reUnit(a/.45);
 const m=act.men.find(p=>p.me),foe=act.men.find(p=>p.who===c.foes[0]);
 const steal=type==='step'||type==='shoulder'||type==='tackle',air=type==='air',twice=type==='double',scorp=type==='scorpSave';
 const run=easeOut(reUnit((f-.08)/.92)),jump=Math.sin(f*Math.PI*.53),s=.93;
 const h=type==='low'||type==='foot'||type==='sweep'||steal||type==='clear',lateral=type==='wall'||type==='duel';
 const enemy=180-d*(steal||air?61:107)+(type==='shoulder'?d*run*36:0);
 reReverse(x,foe,enemy,steal||air?423:386,steal||air?.8:.57,{turn:1-d*.13,walk:steal?1:.2});
 if(twice)reReverse(x,act.men.find(p=>p.who===c.foes[1]),180+d*112,373,.48);
 let u,v,rot=-d*.26,turn=-d*.12,arms=[ARMS.wide,ARMS.wide],legs=null;
 let touch,height,start=180-d*(steal?43:85),from=steal?411:376;
 if(save&&!scorp&&!lateral&&type!=='foot'&&type!=='sweep'){
  const high=type==='fly'||type==='claw',l=twice?Math.sin(reUnit(f/.34)*1.57)*(reUnit((f-.34)/.29)-1)+Math.sin(reUnit((f-.63)/.37)*1.57):jump;
  const drop=h?91:twice?47:high?-17:8;
  u=180+d*l*39;v=318+Math.abs(l)*drop+late*(94-drop)-Math.sin(f*Math.PI)*20;
  rot=d*l*(h?1.48:high?.77:1.04)+d*late*(high?.65:.27);arms=[ARMS.up,ARMS.up];
  touch=high?78:h?138:111;height=h?349:twice?265:high?182:230;
 }else if(scorp){
  u=180-d*12;v=309+run*66;rot=-d*1.49*run;turn=.32*d;
  legs=rmLegs(d,run,[23,82,53,114],[53,84,108,98]);arms=[ARMS.back,ARMS.back];touch=89;height=271;
 }else if(lateral){
  u=180-d*17;v=317+run*19;rot=d*.09;legs=rmLegs(d,run,[-39,82,-76,105],[39,82,76,105]);
  if(type==='wall')arms=[ARMS.high,ARMS.high];touch=69;height=type==='wall'?267:310;
 }else if(air){
  u=180+d*(85-46*run);v=314-49*jump*(1-late);rot=.22*d;touch=55;height=185;start=180+d*154;from=258;
 }else if(type==='block'){
  u=180+d*(105-75*run);v=324;arms=[ARMS.hip,ARMS.hip];touch=25;height=307;
 }else if(type==='last'||type==='foot'||type==='sweep'){
  u=180+d*19;v=310+16*run;rot=-d*.25*run;
  legs=rmLegs(d,run,[-33,90,-40,118],[44,85,78,type==='last'?63:118]);
  touch=114;height=type==='last'?359:414;
  if(type==='sweep'){start=180+d*166;from=357;}
 }else{
  u=180+d*(127-83*run);v=311;
  if(type==='tackle'||type==='clear'){
   rot=d*run*1.12;v+=run*75;legs=rmLegs(d,run,[-16,88,-11,126],[20,88,37,110]);touch=-75;height=430;
  }else{
   u+=d*(type==='step'?-51:39)*late;
   legs=rmLegs(d,run,[-27,89,-45,127],[24,89,31,122]);touch=24;height=436;
  }
 }
 reOval(x,'#050d255c',u,448,65+20*run,10);
 reFigure(x,{...m.who,surname:''},u,v-s*140*(1-m.who.look.height)/m.who.look.height,s/m.who.look.height,rot,{turn,arms,legs,walk:1-run,step:f*2,nod:air?run:0});
 let q=f,bu=180+d*touch,bv=height;
 if(twice){
  if(f<.34){q=f/.34;bu=180-d*111;bv=248;}
  else if(f<.63){q=(f-.34)/.29;start=180-d*111;from=248;bu=180+d*87;bv=363;}
  else{q=(f-.63)/.37;start=180+d*87;from=363;}
 }
 const dx=act.ball.u-r.end.u;
 return {u:mixTo(start,bu,q)-dx*(a?1.08:0),v:mixTo(from,bv,q)-4*q*(1-q)*(air?43:h?7:31)-late*(type==='step'?16:type==='shoulder'?63:84)+late*late*41,size:10+9*f};
}
function reReplay(x,c,f,a){
 const art=reArt(c),act=reelAct(c,1,Math.max(f,.00001),a),stop=c.k==='save'||c.k==='tackle',base=312;
 art.shot??=reShot(c);
 reBack(x,c,'replay',q=>{
  reArena(q,c,base,c.night);reWash(q,112,210,'#0b132500','#08142888');
  reLine(q,'#f1fff0ac',2,0,361,360,361);reOval(q,'#f7fff0bf',180,384,6,2);
  reLine(q,'#f7fff0e8',5,0,459,360,459);
  if(c.type==='corner'){
   const u=180+c.dir*144;reLine(q,'#fff3b0',2,u,353,u,293);rePoly(q,'#ff5426',u,293,u-21*c.dir,300,u,306);
  }
  if(!stop){
   for(const [w,col] of [[17,'#131d33'],[12,'#fcfff7'],[5,'#c7d7e1']])reLine(q,col,w,7,461,7,144,353,144,353,461);
   reLine(q,'#ffffffaa',3,7,144,-11,98);reLine(q,'#ffffffaa',3,353,144,371,98);
  }
 });
 // The opposite end is further away. Only its two biggest flags read through the mesh.
 for(const d of [-1,1])reFlag(x,180+d*167,base-41,25,-d,art.a,art.b,3*(f+a)+d);
 reFlares(x,c,f+a,257);
 const {u,v,size}=stop?reStop(x,c,act,art,f,a):reStrike(x,c,act,art,f,a);
 reOval(x,'#06112955',u,375+f*72,size*1.15,size*.32);
 art.ball??=reCanvas(120,120,q=>drawBall(q,60,60,55));
 x.save();x.translate(u,v);x.rotate((f*5+a*3)*c.dir);x.scale(size/55,size/55);x.drawImage(art.ball,-60,-60,120,120);x.restore();
 if(!stop){
  if(a)reMesh(x,u,v,a);
  else{
   RE_MATTE.net??=reCanvas(360,640,q=>reMesh(q,0,0,0));
   x.drawImage(RE_MATTE.net,0,0,360,640);
  }
 }
 reWeather(x,c,f+a,68);
}

// Last light over the estate.
function reVillage(x){
 const r=seeded('re|boisko');
 reWash(x,0,350,'#121831','#58406e','#dc6671','#ffc266','#ffde93');
 beam(x,267,221,153,'#ffb854','ee');reOval(x,'#fff2ad',267,221,35);
 for(let i=0;i<36;i++){
  const u=r()*360,v=113+r()*139;
  rePoly(x,'#ffce9973',u-44,v+1,u,v-2-r()*4,u+25,v-1,u+46,v+1);
 }
 for(let i=0;i<11;i++){
  const u=22+r()*195,v=132+r()*67;
  reLine(x,'#342541b5',1.25,u-4,v,u,v+2,u+4,v-1);
 }
 for(const [u,v,w] of [[-5,215,73],[42,194,61],[116,234,50],[196,253,41],[295,218,81]]){
  reBox(x,'#754457',u,v,w,322-v);reBox(x,'#ae605b',u+w-10,v,10,322-v);
  reBox(x,'#633757',u-2,v-3,w+4,4);reBox(x,'#643651',u+8,v-10,15,8);
  reLine(x,'#572f4a',1,u+29,v,u+29,v-23,u+29,v-19,u+35,v-19);
  for(let i=u+5;i<u+w-14;i+=10)for(let y=v+6;y<307;y+=12)reBox(x,r()<.25?'#ffd687':'#492f4b',i,y,5,7);
 }
 for(let i=0;i<30;i++){
  const u=r()*360,y=271+r()*31;
  reBox(x,'#312238',u-3,y,6,56);reOval(x,'#48283e',u,y,15,29);
  for(let j=0;j<12;j++)reOval(x,'#492940',u-12+r()*24,y-25+r()*42,4+r()*8);
 }
 rePoly(x,'#311f3b',0,305,240,299,360,301,360,349,0,349);
 for(let j=0;j<=360;j+=24)reLine(x,'#211d36',2,j,288,j,325);
 for(let i=0;i<4;i++)reLine(x,'#211d36',1,0,290+i*6,360,290+i*6);
 for(const d of [-1,1]){
  const u=180+d*153;
  reLine(x,'#271d32',5,u,318,u-d*5,157,u-d*16,157);reOval(x,'#ffdc98',u-d*16,158,7,3);beam(x,u-d*16,158,25,'#ffc172','6b');
 }
 reWash(x,318,322,'#a78140','#61623a','#22303b','#0a1021','#040714');
 for(let i=0;i<680;i++){
  const u=r()*360,y=319+r()**1.5*170;
  reLine(x,r()<.5?'#ffe48150':'#43283d66',.5+r()*1.8,u,y,u+1+r()*4,y-r()*4);
 }
 rePoly(x,'#fce5b680',10,335,316,337,341,345,316,340,9,337);
 rePoly(x,'#fce5b680',33,337,36,337,-16,405,-20,405);
 rePoly(x,'#33213e66',26,337,122,337,15,368,-10,354);
 for(let i=1;i<12;i++){
  const u=22+i*9;reLine(x,'#fff5cf70',.9,u,265+i*.56,u+6,301,u+1,333);
 }
 for(let i=1;i<8;i++)reLine(x,'#fff5cf6e',.9,22+i*.5,264+i*9,71,271+i*9,128-i*.6,269+i*8.6);
 for(const [col,w] of [['#34243a',7],['#f5dab0',4]])reLine(x,col,w,26,337,21,264,128,270,124,337);
 reLine(x,'#9b4b38',4,24,301,25,314);reLine(x,'#9b4b38',4,126,287,125,298);
 beam(x,263,259,155,'#ff9637','a8');beam(x,272,228,78,'#ffce67','ca');
 reWash(x,0,107,'#07091cce','#07091c00');reWash(x,393,180,'#06091500','#060915d9','#030611');
}
function reChild(x,plan,u,y,s,walk,step,turn){
 const art=reArt(plan),who=plan.who;
 art.kid??={...who,gk:false,surname:'',number:'',look:{...who.look,beard:'none',height:1,band:false,captain:false,tape:false,sleeves:false},kit:{colors:['#fff0c8','#245576'],pattern:'plain'}};
 const [skin,shade]=SKINS[who.look.skin],edge='#0b1021',swing=walk*Math.sin(step);
 x.save();x.translate(u,y);x.scale(s,s);x.lineJoin='round';x.lineCap='round';
 reOval(x,'#160d2055',0,2,43,6);
 for(const d of [-1,1]){
  const q=d*13,foot=q+d*4,up=Math.max(0,d*swing)*10;
  reLine(x,edge,16,q,-56,foot,-6-up);reLine(x,skin,12,q,-56,foot,-6-up);
  reLine(x,'#f5e4bd',12,foot,-20-up,foot,-7-up);reLine(x,'#206587',3,foot-5,-21-up,foot+5,-21-up);
  reOval(x,edge,foot,-4-up,11,6.6);reOval(x,'#334565',foot,-5-up,9,4);
 }
 x.translate(0,-Math.abs(swing)*3);
 for(const d of [-1,1]){
  const hand=d*(33+5*swing);
  reLine(x,edge,13,d*22,-96,d*32,-79,hand,-60+6*swing*d);
  reLine(x,skin,9,d*22,-96,d*32,-79,hand,-60+6*swing*d);
  reOval(x,edge,hand,-60+6*swing*d,7);reOval(x,skin,hand,-60+6*swing*d,5);
 }
 const shorts=new Path2D('M-21 -69H21L25 -38L4 -36L0 -47L-3 -36L-25 -38Z');
 x.fillStyle='#245576';x.strokeStyle=edge;x.lineWidth=3;x.fill(shorts);x.stroke(shorts);
 const tee=new Path2D('M-11 -108L-30 -100L-36 -85L-24 -80L-23 -62Q0 -57 23 -62L24 -80L36 -85L30 -100L11 -108Z');
 x.fillStyle='#fff0c8';x.fill(tee);x.stroke(tee);
 rePoly(x,'#e4bb92',-22,-86,-14,-65,22,-66,22,-62,-22,-62);
 reLine(x,shade,12,0,-115,0,-104);
 // Keep the player's exact face, at a child's head-to-body ratio.
 x.beginPath();x.rect(-48,-216,96,109);x.clip();
 reFigure(x,art.kid,0,-40,1.22,0,{turn});
 x.restore();
}
function reDust(x,plan,t,low){
 const {dots}=reArt(plan);
 for(let i=0;i<54;i++){
  const [u,h,w,p]=dots[i],v=low-((h*250+t*(7+w*18))%250);
  if(u>125&&u<235)continue;
  reOval(x,i%3?'#ffe3a2ad':'#fff7dd80',u+Math.sin(p+t)*7,v,.5+1.3*w*w);
 }
}
function reKid(x,plan,k){
 const s=.92+.42*k,ground=381+k*44,step=k*12.566;
 reBack(x,plan,'kid',reVillage);reDust(x,plan,k*2.8,392);
 rePoly(x,'#301e3680',161,ground-6,205,ground,94,474,21,457);
 reChild(x,plan,180+Math.sin(step)*3,ground,s,1-k*.7,step,1+.12*(1-k));
 const u=228+14*k,v=ground+2;
 reOval(x,'#11172988',u,v,20*s,6*s);
 x.save();x.translate(u,v-18*s-12*Math.abs(Math.sin(k*9.425))*(1-k));x.rotate(-k*3.1);drawBall(x,0,0,18*s);x.restore();
}
function rePhones(x,c,t,base){
 const {dots}=reArt(c);
 for(let j=0;j<2;j++){
  x.beginPath();x.fillStyle=j?'#fffcf6':'#d4ebff55';
  for(const [u,h,w,p] of dots){
   const v=base-112+h*97-reBend(u)+Math.sin(t*2+p)*2,k=Math.max(0,Math.sin(t*(2+w*3)+p));
   const s=j?.7+k:1.1+k*2;
   x.moveTo(u+s,v);x.arc(u,v,s,0,Math.PI*2);
   if(!j&&k>.95&&w>.5){x.rect(u-5,v,10,.8);x.rect(u,v-5,.8,10);}
  }
  x.fill();
 }
}
function reStar(x,plan,k){
 const base=343,t=k*2.8,out=easeOut(k),{a,b}=reArt(plan);
 reBack(x,plan,'star',q=>{
  reArena(q,plan,base,true);reWash(q,105,245,'#080d2500','#070d295c','#08133299');
  beam(q,180,302,199,'#fff5b4','ba');
  reLine(q,'#fff6ced9',3,0,390,360,390);
 });
 x.save();x.translate(0,base-252);reCrowd(x,plan,t,.4);x.restore();rePhones(x,plan,t,base);
 // Passing the last ribs of the tunnel, the opening grows beyond the frame.
 const gate=73+154*k**1.7,y=155-34*k;
 for(const d of [-1,1]){
  x.save();x.translate(180,0);x.scale(d,1);
  rePoly(x,'#111830',gate,y,220,0,220,630,gate,365);
  rePoly(x,'#263455',gate,y,gate+9,y-8,gate+9,379,gate,366);
  rePoly(x,a,gate,258,220,203,220,363,gate,297);
  rePoly(x,b,gate,301,220,378,220,388,gate,305);
  for(let j=0;j<3;j++){
   const h=gate+14+j*j*21;reLine(x,'#0c1128',7,h,y-(h-gate),h,367+(h-gate)*1.5);
   reLine(x,'#98c9e6',2,h-2,y-(h-gate),h-2,367+(h-gate)*1.5);
  }
  reLine(x,'#fff6cc',3,gate,365,220,365+(220-gate)*1.6);x.restore();
 }
 x.save();x.globalAlpha=1-reUnit((k-.55)/.3);
 reBox(x,'#060a19',0,0,360,y);reBox(x,'#203050',0,y-18,360,13);
 reBox(x,'#fff4c4',180-gate,y-6,gate*2,4);reBox(x,'#fffbd83d',180-gate,y-9,gate*2,10);x.restore();
 reDust(x,plan,t,390);
 const s=(.95+out*.24+k*.22)/plan.who.look.height,feet=430+60*k,step=k*3.25;
 reOval(x,'#03102688',180,feet,78,10);
 reFigure(x,plan.who,180+Math.sin(step*6.28)*3,feet-140*s,s,0,{turn:1+.065*Math.sin(step*6.28),walk:1.04,step,face:k<.79?'firm':''});
}
function reLegend(x,plan,t){
 const base=310,show=easeOut(reUnit(t/2)),s=1.03+.048*show;
 reBack(x,plan,'legend',q=>{
  reArena(q,plan,base,true);reWash(q,0,base,'#030514','#081025c4','#050d26ad');
  reWash(q,base,330,'#07112722','#040813','#02040a');
  reLine(q,'#ffffff93',2,0,340,360,340);
  beam(q,146,238,166,'#ffa348','ab');beam(q,217,307,115,'#ffe19f','85');
  for(const d of [-1,1]){
   const u=180+158*d;
   rePoly(q,'#fff4bc1a',u-12,145,u+12,145,223-d*81,393,90-d*57,393);
   beam(q,u,145,69,'#ffe0a2','b8');
  }
  reWash(q,382,86,'#04071900','#040818');
 });
 rePhones(x,plan,t,base);reDust(x,plan,t,386);
 reOval(x,'#05081380',139,383,82,9);reOval(x,'#05081988',233,387,61,8);
 const turn=1+.13*Math.sin(reUnit(t/3.2)*Math.PI);
 reFigure(x,plan.who,138,379-140*s,s,.012*Math.sin(2*t),{turn,arms:[POSE_ARMS.fold,POSE_ARMS.fold],face:t<1.6?'smirk':''});
 reChild(x,plan,236,385,.85,.08,t*3,.81+.19*show);
 reOval(x,'#051324aa',277,389,21,5);drawBall(x,277,371,17);
}

// Secondary reactions only. The original hero, ball and match data stay untouched.
function reReact(c,men,a){
 if(!c.wow||a<=0)return;
 const stop=c.k==='save'||c.k==='tackle';
 const blend=(from,to,k)=>from.map((p,i)=>p.map((w,j)=>mixTo(w,to[i][j],k)));
 for(const m of men){
  if(m.me||m.who===c.who)continue;
  const mate=m.who===c.mate,gk=m.who===c.keeper,i=Math.max(0,c.foes.indexOf(m.who));
  if(gk&&stop)continue;
  const q=reUnit((a-(mate?.025:i*.037))/(gk?.24:.28)),k=q*q*(3-2*q);
  if(!k)continue;
  let left=[[52,-48,-4],[13,-77,-10]],right=left;
  if(mate)left=right=ARMS.up;
  else if(gk){
   const d=Math.sign(m.rot)||c.dir;
   m.rot=mixTo(m.rot||0,d*1.52,k);m.low=mixTo(m.low||0,.79,k);m.hop=(m.hop||0)*(1-k);
   const punch=[[8,-61,0],[46-55*Math.abs(Math.sin((a-.24)*19)),-99,0]];
   left=d>0?punch:ARMS.back;right=d>0?ARMS.back:punch;
  }else{
   const down=Math.abs(m.rot||0)>.65||(m.low||0)>.5;
   if(!stop&&i%3===0&&!down){
    m.kneel=k;m.low=mixTo(m.low||0,.32,k);
   }else if(!stop&&i%3===2){
    left=right=ARMS.down;
    const turn=m.turn??1;m.turn=mixTo(turn,2*Math.round((turn-c.dir*.09)/2)+c.dir*.09,k);
   }
   m.sad=k;m.nod=k*.46;
  }
  m.walk=(m.walk||0)*(1-k);
  const old=stop&&i===0&&!mate&&m.arms?.[0]===POSE_ARMS.sky?[ARMS.down,ARMS.down]:m.arms||[ARMS.down,ARMS.down];
  m.arms=[blend(old[0],left,k),blend(old[1],right,k)];
 }
}

