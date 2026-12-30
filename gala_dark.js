// The last envelope. The search is mirrored until the blackout.
const gdSounds=[[.22,'lights'],[.47,'lights'],[.72,'lights'],[1.04,'heart'],[1.73,'heart'],[2.15,'seal'],[3.42,'sweep'],[4.34,'heart'],[4.78,'black'],[5.08,'hit']];
function gdEnvelope(canvas,{two,winner,royal,label},done){
 const x=canvas.getContext('2d'),still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const hit=5.08,end=6.56,tau=2*Math.PI,gold='#ffda78',ice=royal?'#ccadff':'#a7d6ff',velvet=royal?'#53249d':'#901130';
 const cup=cupImage(royal?'SUPER ZŁOTA PIŁKA':'ZŁOTA PIŁKA'),rnd=seeded('koperta'),dust=bitsOf(rnd,76),spark=bitsOf(rnd,104);
 const grad=(q,a,b,c,d,...colors)=>{const g=q.createLinearGradient(a,b,c,d);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;};
 const oval=(q,u,v,w,h,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(u,v,w,h,0,0,tau);q.fill();};
 const path=(q,p,c,line,w=1)=>{if(typeof p==='string')p=new Path2D(p);if(c){q.fillStyle=c;q.fill(p);}if(line){q.strokeStyle=line;q.lineWidth=w;q.stroke(p);}};
 const star=new Path2D('M0-1Q.06-.08.78 0Q.06.08 0 1Q-.06.08-.78 0Q-.06-.08 0-1');
 const glint=(u,v,r)=>{x.save();x.translate(u,v);x.scale(r,r);path(x,star,'#fffae5');x.restore();};
 let W,H,C,s,feet,gap,deck,back,stand,rows,phones,actor,ctx,wax,curtain;
 const setup=(w,h,d)=>{
  W=w;H=h;C=w/2;s=Math.min(w/267,h/474);feet=h*.766;gap=Math.min(W*.25,s*94);deck=feet-21*s;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);x.setTransform(d,0,0,d,0,0);
  [actor,ctx]=layer(150,310,s*d*1.12);
  const r=seeded('balkony');let q;
  [back,q]=layer(W,H,d);
  q.fillStyle=grad(q,0,0,0,H,'#05040e',royal?'#241444':'#122139','#03030b');q.fillRect(0,0,W,H);
  beam(q,C,H*.44,H*.47,royal?'#6c2fc6':'#315995','77');
  // Ribbed vaulted ceiling and three independently lit balconies.
  for(let i=-16;i<=16;i++){
   q.strokeStyle=i%3?'#ffde9a14':'#ffde9a32';q.lineWidth=i%3?1:2;
   q.beginPath();q.moveTo(C+i*W*.018,0);q.lineTo(C+i*W*.108,H*.45);q.stroke();
  }
  rows=[];phones=[];
  for(let j=0;j<3;j++){
   const y=H*(.205+j*.159),high=H*.225,k=H*(.008+j*.0015),arc=u=>y+H*.072*(1-((u-C)/C)**2);
   const [art,f]=layer(W,high,d);f.translate(0,H*.102-y);
   for(let i=0;i<2;i++)for(let u=-k;u<W+k;u+=k*(2.45+r()*.65)){
    const v=arc(u)-k*(1.15+i*2.85+r()*.9);
    oval(q,u,v,k,k*1.18,'#090916');oval(q,u,v+2.7*k,k*1.66,1.8*k,'#090916');
    oval(f,u,v,k*.92,k*1.06,['#926053','#634447','#c28b6c','#795258'][r()*4|0]);
    oval(f,u,v-k*.56,k,k*.65,'#201522');
    oval(f,u,v+2.6*k,k*1.48,k*1.72,royal?'#312447':'#301c2c');
    if(r()<.48)phones.push([u,v-k*.66,r(),r()]);
   }
   for(const g of [q,f]){
    const lit=g===f;
    for(const [dy,width,color] of [[.021,.044,lit?velvet:'#0c0c19'],[.011,.019,lit?'#230f20':'#080813'],[0,.003,lit?'#ffe9a6':'#505478'],[.038,.002,lit?gold:'#393851']]){
     g.lineWidth=width*H;g.strokeStyle=color;g.beginPath();g.moveTo(0,y+dy*H);g.quadraticCurveTo(C,y+H*(.144+dy),W,y+dy*H);g.stroke();
    }
   }
   for(let u=0;u<W;u+=H*.031){
    const v=arc(u)+H*.011;beam(f,u,v,k*2.5,royal?'#edb7ff':'#ffad31','dd');oval(f,u,v,k*.32,k*.32,'#fffada');
   }
   rows.push([art,y-H*.102,high]);
  }
  // Polished steps, footlights and the reflection of the pedestal.
  q.fillStyle=grad(q,0,deck-68*s,0,H,'#0c0b1700','#090917','#010106');q.fillRect(0,deck-68*s,W,H);
  for(let j=2;j>=0;j--){
   const y=deck+j*11*s,wide=Math.max(C*1.18,190*s)+j*s*24;
   oval(q,C,y,wide,42*s,grad(q,0,y-34*s,0,y+40*s,royal?'#342352':'#242640','#080916','#101020'));
   q.lineWidth=1.2*s;q.strokeStyle=j?'#7d643e':'#f2ce89';q.stroke();
  }
  [stand,q]=layer(48*s,120*s,d);q.translate(24*s-C,116*s-deck);
  for(const a of [-1,1]){
   q.save();q.translate(C,deck);q.scale(a*s,s);
   path(q,'M0 0H19L15-112H0Z',grad(q,0,0,19,0,'#84603e','#302135','#100c1e'),'#dab965',.8);
   path(q,'M0-111H21V-115H0M0-1H23V-5H0',gold);
   path(q,'M0-10L10-28V-95L0-105',null,'#efc477',.8);q.restore();
  }
  oval(q,C,deck+1*s,23*s,2*s,'#fadb8d');
  [curtain,q]=layer(Math.min(W*.52,H*.65),H,d);
  const fold=curtain.width/d/10;
  for(let i=0;i<10;i++){
   q.fillStyle=grad(q,i*fold,0,(i+1)*fold,0,'#16051d',velvet,royal?'#7950d2':'#c02542','#29041c');
   q.fillRect(i*fold,0,fold+1,H);q.fillStyle='#ffdb76';q.fillRect(i*fold,H*.961,fold+1,3);
  }
  [wax,q]=layer(68,68,Math.max(2,s*d*1.35));q.translate(34,34);
  const seal=new Path2D();
  for(let j=0;j<60;j++){const a=j*tau/60,l=28+1.25*Math.cos(9*a)+r()*1.5;seal.lineTo(l*Math.cos(a),l*Math.sin(a));}seal.closePath();
  path(q,seal,grad(q,-12,-30,10,26,royal?'#d385fa':'#ff7253',velvet,'#490823'),'#4b1120',1.8);
  oval(q,0,0,24,24,'#ffb485');oval(q,0,1,23.5,23.5,grad(q,0,-20,0,23,'#430925',velvet,royal?'#ac59ec':'#fd453a'));
  for(let j=0;j<24;j++)oval(q,20*Math.cos(j*tau/24),20*Math.sin(j*tau/24),.83,.83,gold);
  q.scale(.18,.18);q.translate(-94,-84);q.drawImage(goldBall(),0,0,188,164,0,0,188,164);
 };
 // Coordinates are local to the fold. A finger follows its free edge as it lifts.
 const tear='M-34-5L-18 1L-14-4L-3 3L3-3L8 4L20-2L34 4';
 const halves=[new Path2D(tear+'V-34H-34Z'),new Path2D(tear+'V34H-34Z')];
 const hand=(open)=>{
  const skin=grad(x,0,-36,10,26,'#ffdea6','#f3ac72','#b75847'),edge='#421d22';
  x.lineJoin='round';x.lineCap='round';
  if(open){
   path(x,'M85-49L111-78L158-46L161-2L135 5Z','#fff6da',edge,2);
   path(x,'M110-80L159 0L990-175V-365Z',grad(x,140,-92,167,-10,'#141325','#433b52','#0b0d1a'),edge,2);
   oval(x,144,-14,5,5,gold);
   path(x,'M3-17Q-1-26 20-40L64-63Q81-70 101-64L133-23Q113-11 84-10L60-12L32-4Q10 1 3-17Z',skin,edge,2.4);
   path(x,'M48-26L16-14Q-2-8 3 2Q7 11 23 8L58-1Q80 4 101-10',skin,edge,2);
   path(x,'M20-9Q7-6 7 0Q8 6 22 3L25-6Z','#ffe3bd','#ba755e',1);
   path(x,'M34-31L53-40M50-18L64-23',null,'#b7664a',1.8);
  }else{
   path(x,'M-165 99L-113 122L-126 163L-194 128Z','#fff7db',edge,2);
   path(x,'M-190 100L-111 151L-430 681H-660Z',grad(x,-195,105,-119,154,'#0e1221','#47405c','#0c0f1d'),edge,2);
   path(x,'M-162 103Q-164 66-142 26L-125 3L-66 41Q-53 77-86 104L-118 133Z',skin,edge,2.4);
  }
 };
 const letter=t=>{
  const enter=easeIn(t,1.3,1.68),split=easeIn(t,2.15,2.3),lift=easeIn(t,2.22,2.9),shine=easeIn(t,2.29,3.04),reach=easeIn(t,1.64,2.1);
  const a=Math.PI*lift,flap=85*Math.cos(a),tip=flap-67,z=Math.min(W/345,H/344)*(.94+.09*easeIn(t,1.52,3.3));
  x.save();x.fillStyle='rgba(4,3,14,'+(.96*enter*(1-easeIn(t,3.22,3.48)))+')';x.fillRect(0,0,W,H);
  x.translate(C,H*(.5+.09*lift+.72*(1-enter)-1.12*easeIn(t,3.2,3.49)));x.scale(z,z);x.rotate(-.07+.1*lift);
  beam(x,0,-14,232,royal?'#7b33e5':'#e48230','66');
  for(const [u,v,p,b] of dust){
   const y=((v+1-t*.045)%1-.5)*H/z;
   oval(x,(u-.5)*W/z,y,1+3*p,1+3*p,b>.5?'#ffbf613a':'#ffe3bd20');
  }
  hand(false);
  const paper=grad(x,-133,-55,114,80,'#ad6325','#ffe795','#fff6cc','#d69841','#fff0ad'),edge='#6a3716';
  path(x,'M-136-67H136V80H-136Z',velvet,edge,3);
  const fold=()=>{
   x.save();x.translate(0,-67);x.scale(1,Math.cos(a));
   path(x,'M-136 0L-8 84Q0 90 8 84L136 0Z',flap<0?grad(x,0,0,0,85,velvet,'#360d27'):grad(x,0,0,0,89,'#fffce2','#ffdf94','#e5a84f'),edge,2);
   for(const i of [5,10])path(x,'M-'+(136-i*3)+' 2L0 '+(89-i)+'L'+(136-i*3)+' 2Z',null,flap<0?gold:'#b97c2b',1.2);
   x.restore();
  };
  if(flap<0)fold();
  const top=-62-26*easeIn(t,2.68,3.16);
  x.fillStyle='#fffae2';x.fillRect(-127,top,254,128);x.strokeStyle='#dca23b';x.lineWidth=1.5;x.strokeRect(-122,top+5,244,117);
  path(x,'M-136-67L0 22L136-67V80H-136Z',paper,edge,1.6);
  path(x,'M-136 80L-17-1Q0-13 17-1L136 80Z',paper,'#b77a2a',1.5);
  path(x,'M-129-54V73H129V-54M-125-51V69H125V-51',null,'#ac6926',1);
  if(flap>=0)fold();
  // Both pieces start on the same jagged edge. Only the upper one travels with the flap.
  for(let i=1;i>=0;i--){
   x.save();x.translate(0,i?17+3*split:tip-1-5*split);x.rotate(i?.09*split:-.13*split);
   x.clip(halves[i]);x.drawImage(wax,-34,-34,68,68);x.restore();
  }
  if(split>0&&lift<.6){
   x.save();x.translate(0,17);path(x,tear,null,'#fff6b8',1+split*2);beam(x,0,0,48,'#ffb61a');glint(6,0,24*split);x.restore();
  }
  path(x,'M-156 74Q-149 37-123 24L-99 11Q-87 4-82 14Q-78 24-89 34L-112 52Q-119 76-138 83',grad(x,-129,26,-100,59,'#ffdeb4','#efaa70','#b75847'),'#421d22',2.2);
  path(x,'M-103 18Q-88 8-86 17Q-85 25-97 31L-105 24Z','#ffd8b1','#b7624c');
  x.save();x.translate(7+(1-reach)*184+Math.max(0,lift-.84)*350,tip-15-(1-reach)*90-34*lift);x.rotate(-.16-.24*lift);hand(true);x.restore();
  if(shine>0){
   x.save();x.translate(0,-35);x.scale(1,shine);
   const g=grad(x,0,0,0,-224,'#fffedc','#ffbe3a66','#ffcd4400');
   for(let i=-5;i<=5;i++){x.save();x.rotate(i*.2+.06*Math.sin(i+t*3));path(x,'M-13 0L-43-224H38L12 0Z',g);x.restore();}
   x.restore();
   x.globalAlpha=shine;beam(x,0,-38,129,'#ffc01b','ee');x.save();x.translate(0,-46);x.scale(1,.38);beam(x,0,0,158,'#fffde4','ff');x.restore();
   dust.forEach(([u,v,p,b])=>{const h=(1-v)*shine;glint((u-.5)*(155+120*h),-34-h*(196+32*b),(.7+4*p)*(1-h));});
   x.globalAlpha=1;
  }
  x.restore();
 };
 const spotlight=(source,target,y,r,hot)=>{
  const u=source+(target-source)*feet/y,color=hot?'#ffcd57':ice;
  x.save();x.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){
   const w=r*(1+i*.36);
   path(x,'M'+(source-4)+' 0H'+(source+4)+'L'+(u+w)+' '+feet+'H'+(u-w)+'Z',grad(x,0,0,0,feet,'#ffffea66',color+(i?'16':'52'),color+'13'));
  }
  beam(x,target,y,1.5*r,color,'88');oval(x,u,feet,r,r*.18,color+'5c');oval(x,u,feet,r*.86,r*.14,'#fffada67');x.restore();
 };
 const finalist=(i,t,lit,after)=>{
  const who=two[i],dir=i?1:-1,u=C+dir*gap,win=after>=0&&i===winner;
  const react=easeIn(after,.12,.58),clap=win?0:react,up=win?react:0,beat=Math.abs(Math.sin((after-.56)*10)),breath=Math.sin(6*t);
  const elbow=[43+18*up-5*clap,-5-57*up-6*clap,-10-17*clap],palm=[10+breath+9*up+clap*(19*beat-2),9+2*breath-86*up-42*clap,-24+13*up-8*clap];
  const pose={turn:1-dir*.176*clap,arms:[[elbow,palm],[elbow,palm]],nod:dir*(.06*breath+clap*.11),face:win?(after<.96?'shout':'calm'):clap>.32?'':'firm'};
  const a=ctx;a.clearRect(0,0,150,310);a.save();a.translate(75,158);
  a.scale(1,1+.012*breath+.032*up);a.translate(0,-1.7*breath-4*up);drawFigure(a,who,pose);
  // Short, curved fingers wrap around the temples.
  if(up>.64){
   const h=who.look.height,grip=easeIn(up,.64,.98);
   a.translate(0,(1-h)*140);a.scale(h,h);a.lineCap='round';
   for(const side of [-1,1]){
    a.save();a.translate(side*palm[0],palm[1]);a.scale(side*grip,grip);
    const skin=who.gk?'#7dffb4':SKINS[who.look.skin][0];
    for(const [w,c] of [[8,'#070b16'],[5,skin]]){
     path(a,'M-5-3Q-6-10-12-13M0-4Q-2-12-8-16M4-4Q5-10-2-15',null,c,w);
    }
    oval(a,0,0,8.5,8.5,skin);a.restore();
   }
  }
  a.restore();
  a.save();a.globalCompositeOperation='source-atop';a.globalAlpha=1-lit;
  a.fillStyle=grad(a,0,26,0,303,'#071024cc','#01051cec','#020419dc');a.fillRect(0,0,150,310);a.restore();
  oval(x,u,feet+4*s,46*s,7*s,'#0009');
  x.drawImage(actor,u-75*s,feet-300*s,150*s,310*s);
 };
 const hall=t=>{
  const after=t-hit,on=after>=0,search=easeIn(t,3.39,3.6),house=on?.44:1-easeIn(t,.12,.97);
  const push=on?easeIn(after,.09,1.38):easeIn(t,0,1.4)*.36+.5*search;
  const zoom=1+push*Math.min(.165,W/H*.18),hero=on?C+(winner?gap:-gap):C;
  x.save();x.translate(C-(hero-C)*push*.19,H*.45);x.scale(zoom,zoom);x.translate(-C,-H*.45);
  x.drawImage(back,0,0,W,H);
  rows.forEach(([art,y,h],i)=>{
   x.globalAlpha=on?.54*easeIn(after,.15+i*.08,.69+i*.08):1-easeIn(t,.19+i*.25,.27+i*.25);
   if(x.globalAlpha)x.drawImage(art,0,y,W,h);
  });
  x.globalAlpha=1;
  for(const [u,v,p,b] of phones){
   const f=.5+.5*Math.sin(t*(3+3*p)+45*b),r=s*(.6+p*.58);
   x.globalAlpha=(1-.8*house)*(.45+.55*f);
   if(p>.6)beam(x,u,v,r*6,ice,'80');
   x.fillStyle='#f0fbff';x.fillRect(u-r,v-r*1.6,r*2,r*3.2);
  }
  x.globalAlpha=1;
  x.drawImage(stand,C-24*s,deck-116*s,48*s,120*s);
  const z=59*s,top=deck-115*s;
  beam(x,C,top-.5*z,z*(1.9+.09*Math.sin(t*7)),'#ffb22b','a4');
  if(cup.naturalWidth)x.drawImage(cup,C-z*.47,top-z,z*.94,z);
  glint(C-z*.17,top-.76*z,z*(.085+.059*Math.cos(9*t)));
  const face=feet-215*s;
  // Each cone meets both faces, then the two hold for the same heartbeat.
  const aim=blend(1.95,-1.48,easeIn(t,3.41,4.14))+.48*easeIn(t,4.14,4.38);
  if(on){
   const fire=Math.exp(-after*6);
   x.save();x.translate(hero,face);x.rotate(t*.17);x.scale(s*1.45,s*1.45);
   raysFrom(x,0,0,gold,26,.07+fire*.22);x.restore();
   beam(x,hero,face,169*s,'#ffaf20','c4');
   spotlight(hero+(hero-C)*.22,hero,face,(59+fire*43)*s,true);
   const tint=clubGlow(two[winner].kit.colors);
   oval(x,hero,feet,59*s,8*s,'rgba('+tint.join()+',.42)');
   spark.forEach(([u,v,p,b],i)=>{
    const a=u*tau,k=(60+218*v)*(1-Math.exp(-after*3.5)),r=s*(.65+p*1.35);
    const left=hero+Math.cos(a)*k*s,y=face+(Math.sin(a)*k+after*after*57)*s;
    x.fillStyle=i%4?gold:'#ffffef';x.save();x.translate(left,y);x.rotate(a+after*5*b);
    x.fillRect(-r,-r,r*(2+16*fire),r*(.5+Math.abs(Math.cos(after*6+p*8))));x.restore();
   });
  }else if(search>0){
   x.globalAlpha=search;
   for(const side of [-1,1])spotlight(C+side*W*.39,C+side*gap*aim,face,s*53,false);
   x.globalAlpha=1;
  }
  const bright=.1+.64*house+.78*search*Math.exp(-(((Math.abs(aim)-1)*2.65)**2));
  for(let i=0;i<2;i++)finalist(i,t,on?(i===winner?1:.22+.51*easeIn(after,.2,.75)):bright,after);
  if(on){
   const flash=Math.exp(-after*9);
   x.globalAlpha=.72*flash;x.fillStyle='#fff5cb';x.fillRect(0,0,W,H);x.globalAlpha=1;
   dust.forEach(([u,v,p,b],i)=>{
    const y=((v+after*(.18+p*.15))%1.12-.06)*H,left=u*W+Math.sin(after*4+v*60)*9;
    if(Math.abs(y-face)<41*s&&Math.abs(Math.abs(left-C)-gap)<36*s)return;
    if(i%4===0)glint(left,y,(1+3*p)*s);
    else{x.save();x.translate(left,y);x.rotate(b*12+after*3);x.fillStyle=i%3?gold:royal?'#bd93ff':'#fff4c4';x.fillRect(-s,0,(1+3*Math.abs(Math.sin(t*6+b*10)))*s,2*s);x.restore();}
   });
  }
  x.restore();
 };
 const caption=(str,y,size,max,color,weight)=>{
  x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';
  x.font=weight+' '+size+'px system-ui,sans-serif';
  const w=x.measureText(str).width;
  if(w>max)x.font=weight+' '+(size*max/w)+'px system-ui,sans-serif';
  x.fillText(str,C,y,max);
 };
 const paint=t=>{
  const after=t-hit;
  if(t>=4.78&&after<0){x.fillStyle='#000';x.fillRect(0,0,W,H);return;}
  if(t<1.68||t>3.22)hall(t);
  else{x.fillStyle='#070611';x.fillRect(0,0,W,H);}
  if(t>1.3&&t<3.49)letter(t);
  x.fillStyle=grad(x,0,0,0,.19*H,'#040312','#04031200');x.fillRect(0,0,W,.19*H);
  caption(label,.082*H,Math.min(.046*W,.032*H),.89*W,'#ffe9b2',800);
  const rule=Math.min(W*.25,H*.22),y=.123*H;
  x.fillStyle=grad(x,C-rule,0,C+rule,0,'#ffd87800',gold,'#ffd87800');x.fillRect(C-rule,y,2*rule,1);
  glint(C,y,4*s);
  if(t>4.09){
   x.fillStyle=grad(x,0,.706*H,0,H,'#06031100','#060311eb','#05030d');x.fillRect(0,.706*H,W,.294*H);
   x.globalAlpha=after>=0?1:easeIn(t,4.09,4.42);
   caption('Zwycięża…',H*(after>=0?(W>H?.837:.812):.862),Math.min(.056*W,.036*H),.8*W,gold,700);
   if(after>=0){
    const show=easeIn(after,.13,.36);
    x.globalAlpha=show;
    caption(two[winner].name,H*((W>H?.899:.868)+.01*(1-show)),Math.min(.096*W,.072*H),.9*W,'#fff6d8',900);
   }
   x.globalAlpha=1;
  }
  if(t>6.21){
   const width=W*.512*easeIn(t,6.21,end);
   for(const dir of [-1,1]){x.save();if(dir<0){x.translate(W,0);x.scale(-1,1);}x.drawImage(curtain,0,0,width,H);x.fillStyle=gold;x.fillRect(width-4,0,2,H);x.restore();}
  }
 };
 let frame,start,stopped=false,waiting=false;
 const stop=()=>{if(stopped)return;stopped=true;cancelAnimationFrame(frame);done();};
 const loop=now=>{
  if(stopped||!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,resize=w&&h&&(w!==W||h!==H);
  if(resize)setup(w,h,Math.min(1.6,window.devicePixelRatio||1));
  start??=now;
  const t=(now-start)/1000;
  if(w&&h&&(!still||resize||(waiting&&cup.complete))){paint(still?6.03:Math.min(t,end));waiting=!cup.complete;}
  if(t>=(still?1.15:end))stop();else frame=requestAnimationFrame(loop);
 };
 frame=requestAnimationFrame(loop);
 return stop;
}
