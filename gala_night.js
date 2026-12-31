// One stage. World coordinates are relative to the centre line, 800 units tall.
function gnShow(canvas,{cast,royal,label}){
 const x=canvas.getContext('2d'),noop=()=>{};
 if(!x)return {go:noop,stop:noop};
 const F=GALA_FINAL,E=easeIn,B=blend,pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const gold='#ffda83',silk=royal?'#542395':'#8c1233',accent=royal?'#cb91ff':'#ffaf3d',ice=royal?'#bdadff':'#98d7ff';
 const rand=seeded('gala|'+label),dust=bitsOf(rand,124),fire=bitsOf(rand,154);
 const sides=[-1,1],alpha=(a,b)=>a.name.localeCompare(b.name,'pl')||String(a.tag).localeCompare(String(b.tag),'pl');
 const order=cast.slice().sort(alpha),pair=order.filter(c=>c.place<=2);
 const grad=(q,a,b,c,d,...stops)=>{const g=q.createLinearGradient(a,b,c,d);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;};
 const rect=(q,u,v,w,h,c)=>{q.fillStyle=c;q.fillRect(u,v,w,h);};
 const oval=(q,u,v,w,h,c,edge,l=1)=>{
  q.beginPath();q.ellipse(u,v,w,h,0,0,tau);
  if(c){q.fillStyle=c;q.fill();}if(edge){q.lineWidth=l;q.strokeStyle=edge;q.stroke();}
 };
 const path=(q,p,c,edge,l=1)=>{
  if(typeof p==='string')p=new Path2D(p);
  if(c){q.fillStyle=c;q.fill(p);}if(edge){q.lineWidth=l;q.strokeStyle=edge;q.stroke(p);}
 };
 const line=(q,u,v,U,V,w,c)=>{q.beginPath();q.moveTo(u,v);q.lineTo(U,V);q.strokeStyle=c;q.lineWidth=w;q.stroke();};
 const halo=(q,u,v,r,c,a='aa')=>{
  const g=q.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,c+a);g.addColorStop(1,c+'00');rect(q,u-r,v-r,r*2,r*2,g);
 };
 const metal=(q,u,w)=>grad(q,u,0,u+w,0,'#8e4519','#ffd471','#fff9bd','#d58224','#894011','#ffe990');
 const jewel=new Path2D('M0-1Q.05-.07.78 0Q.05.07 0 1Q-.05.07-.78 0Q-.05-.07 0-1');
 const star=(q,u,v,r,c='#fffce3')=>{q.save();q.translate(u,v);q.scale(r,r);path(q,jewel,c);q.restore();};
 const text=(q,str,u,v,sz,w,c,font='700 $px system-ui')=>{
  q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.font=font.replace('$',sz);
  q.fillText(str,u,v,w);
 };
 const logo=(q,u,v,r,ink)=>{
  q.save();q.translate(u,v);q.scale(r/20,r/20);
  oval(q,0,0,19,19,null,ink,1.4);
  path(q,'M0-9L9-3 5 7H-5L-9-3Z M-5-18H5L0-14Z M15-10L18 0 14-4Z M15 12L5 18 9 12Z M-15 12L-5 18-9 12Z M-15-10L-18 0-14-4Z',ink);
  path(q,'M0-16V-8M-16-5L-8-3M16-5L8-3M-10 14L-5 6M10 14L5 6',null,ink,1.3);q.restore();
 };
 const laurel=(q,u,v,r,c)=>{
  for(const d of sides){q.save();q.translate(u,v);q.scale(d*r/40,r/40);
   path(q,'M-5 39Q47 27 35-17',null,c,1.4);
   for(let i=0;i<9;i++){
    q.save();q.rotate(-.16-i*.20);q.translate(0,37);
    path(q,'M0 0Q6 1 11 5Q4 6 0 0M0 0Q4-8 9-9Q6-2 0 0',c);q.restore();
   }q.restore();
  }
 };
 const glowCache={};
 for(const c of new Set([accent,ice,'#ffc252','#ffffff'])){
  const [cv,q]=layer(128,128,1);halo(q,64,64,64,c,'ff');glowCache[c]=cv;
 }
 const glow=(u,v,w,h,c,a)=>{if(a<=0)return;x.save();x.globalAlpha*=Math.min(1,a);x.drawImage(glowCache[c],u-w,v-h,2*w,2*h);x.restore();};
 let W,H,D,L,span,back,audience,phones,hands,caption,stand;
 // The illuminated drum and the opera boxes share the same vanishing point.
 function theatre(){
  const r=seeded('opera'),violet=royal?'#4c1b86':'#263352',brass=royal?'#cd93ff':'#ffc372';
  let q;[back,q]=layer(2*L,700,D);q.translate(L,0);
  rect(q,-L,0,L*2,700,grad(q,0,0,0,640,'#060512',violet,'#100d1c','#070617'));
  const R=span*.93,Y=307;
  for(let i=-38;i<=38;i++){
   const k=i*.042;line(q,0,Y,L*3*sin(k),Y-1100*cos(k),i%4?1:4,'#e7b37a22');
  }
  for(const d of sides){
   q.save();q.scale(d,1);
   // Velvet wall panels and gilt mouldings
   for(let u=R*.74;u<L;u+=24)rect(q,u,0,25,430,grad(q,u,0,u+24,0,'#0e0716',silk,'#35112e','#0f091a'));
   for(let j=0;j<3;j++){
    const a=R*(.75+j*.054),y=188+j*93;
    q.save();q.translate(a,y);q.transform(1,-.16,0,1,0,0);
    rect(q,0,-60,L,71,grad(q,0,-63,0,0,'#080616','#28172a'));
    for(let i=0;i<2;i++)for(let u=4;u<L-a;u+=10+r()*6){
     const v=-6-i*16-r()*6;
     oval(q,u,v+5,8,9,r()<.25?silk:'#191827');oval(q,u,v-6,5,6,['#77484b','#bf775d','#dfab80','#825456'][r()*4|0]);
     oval(q,u,v-9,5.6,4,'#241421');if(r()>.65)rect(q,u+3,v-6,2,3,'#cef4ff');
    }
    rect(q,0,0,L,37,grad(q,0,0,0,37,'#140c17',silk,'#160b17'));
    for(const dy of [0,5,29,33])rect(q,0,dy,L,dy?1:3,brass);
    for(let u=5;u<L-a+10;u+=22){star(q,u,17,7,brass);oval(q,u+11,17,1.5,1.5,'#fffada');halo(q,u+11,17,15,'#ffb537');}
    q.restore();
   }q.restore();
  }
  q.save();q.translate(0,Y);q.scale(R/233,1);
  oval(q,0,0,248,244,grad(q,0,-235,0,20,'#080617',royal?'#271048':'#101428',royal?'#7b35c0':'#b86832'));
  for(let i=-42;i<=42;i++){
   const a=i*pi/84;
   line(q,0,14,231*sin(a),-231*cos(a),i%3?1:3,i%3?'#ffc76333':'#ffb84c47');
   line(q,171*sin(a),-171*cos(a),190*sin(a),-190*cos(a),2,'#ffdf9255');
  }
  for(const [rad,w,c] of [[248,6,'#392136'],[244,2,brass],[237,7,'#6d3e2d'],[233,2,'#fff5b4'],[217,1,brass],[212,3,'#cc822c'],[202,1,'#ffdfae'],[169,1,'#ffd89766']])oval(q,0,0,rad,rad,null,c,w);
  for(let i=-36;i<=36;i++){
   const a=i*pi/72,u=225*sin(a),v=-225*cos(a);
   halo(q,u,v,11,'#ffb734');oval(q,u,v,2,2,'#fffcd6');
  }
  q.restore();
  for(const d of sides){
   q.save();q.scale(d,1);
   for(let j=0;j<4;j++){
    const u=R*(.76+.05*j),v=200-18*j;
    rect(q,u,v,R*.045,310-v,metal(q,u,R*.045));rect(q,u,v+4,2,300-v,'#fffddf');
    star(q,u,v,6,gold);
   }q.restore();
  }
  halo(q,0,294,173,accent,'ad');
  for(let i=0;i<410;i++){
   const u=(r()-.5)*R*1.6,v=103+r()*210;
   oval(q,u,v,r()*1.25,r()*1.25,'#ffe7a376');
  }
  // Faceted crystal drops, loops of beads and candle sconces.
  function chandelier(u,y,k){
   q.save();q.translate(u,y);q.scale(k,k);
   line(q,0,-260,0,-12,2,brass);halo(q,0,5,88,'#ffad40','65');
   for(let i=-6;i<=6;i++){
    const a=abs(i),v=8+a*3,U=i*7;
    line(q,0,-50,U,v,1.4,'#c18239');
    for(let j=0;j<=10;j++){
     const f=j/10;oval(q,U*f,-50+(v+50)*Math.sqrt(f),1.25,1.75,'#ffe8ae');
    }
    line(q,U,v,U,v+37-a*5,1,'#ffd694');
    for(let j=0;j<7-a;j++)oval(q,U,v+4+j*5,1.9,3,'#fff6ca');
    if(i%2===0){rect(q,U-1,v-15,2,15,'#fffdda');halo(q,U,v-14,22,'#ffb732');star(q,U,v-16,9);}
   }
   for(let j=0;j<3;j++)oval(q,0,13+j*10,44-j*10,5,null,brass,2.4);
   star(q,0,45,11);q.restore();
  }
  for(const d of sides){
   chandelier(d*span*.77,96,.51+.37*E(span,200,450));
   if(L>span*1.4)chandelier(d*span*1.28,62,1.15);
  }
  rect(q,-L,0,2*L,85,grad(q,0,0,0,85,'#040311ff','#04031100'));
  // Reflecting floor, scalloped lip and footlights
  const w=Math.min(L*1.04,span*1.23);
  rect(q,-L,303,2*L,415,grad(q,0,300,0,630,'#100e20','#231b2d','#050511'));
  for(let i=3;i>=0;i--){
   oval(q,0,380+i*17,w+16*i,96,'#0c0914',null);
   oval(q,0,378+i*17,w+16*i,96,i?'#191323':grad(q,0,282,0,470,royal?'#8149aa':'#915038','#1e1627','#363047','#0d0a18'),brass,i?1.3:3);
  }
  q.save();q.beginPath();q.ellipse(0,378,w,96,0,0,tau);q.clip();
  for(let i=-14;i<=14;i++){
   const u=w*i/14;
   line(q,u*.58,284,u*1.7,480,1,'#fff2bf38');
   line(q,u*.78,284,u,460,3+r()*8,'#ffc78d10');
  }
  for(let i=0;i<630;i++){
   const u=(r()-.5)*w*2,v=295+r()*172;
   rect(q,u,v,r()*33,.8,'#ffd3a419');
  }
  for(let i=0;i<3;i++)oval(q,0,383,w*(.64+i*.14),61+13*i,null,'#ffe19480');
  q.restore();
  for(let i=-21;i<=21;i++){
   const a=i*.072,u=w*sin(a),v=380+96*cos(a);
   halo(q,u,v,10,accent);oval(q,u,v,2,1.7,'#fff4c4');
  }
  rect(q,-L,470,L*2,210,grad(q,0,470,0,640,'#08071600','#060511'));
  audience=[];phones=[];hands=[];
  for(let j=0;j<3;j++){
   const [cv,f]=layer(L*2,218,D);audience.push(cv);f.translate(L,0);
   const k=9+j*5;
   for(let u=-L;u<L;u+=k*(2.45+r()*.9)){
    const v=77+r()*25-55*Math.min(1,(u/span)**2),c=j?'#0c0916':'#191324';
    oval(f,u,v+3*k,2.2*k,2.1*k,c,'#855338',1);
    oval(f,u,v,k,k*1.25,c,'#ba7645',1);
    if(r()<.35)oval(f,u+.5*k,v-k,k*.66,k*.66,c,'#a8694d',1);
    if(r()<.38){line(f,u,v+3*k,u+k*1.45,v-k,6,c);phones.push([u+k*1.45,v-k,j,r()]);}
    else if(r()<.55)hands.push([u,v,j,k,r()]);
    f.beginPath();f.roundRect(u-k*1.65,v+k*2,k*3.3,k*5,k*.68);f.fillStyle=royal?'#251442':'#341226';f.fill();f.strokeStyle='#815047';f.stroke();
   }
  }
 }
 // Cache the actual in-game faces, including custom hair and headbands.
 function face(c,mood){
  const [cv,q]=layer(84,84,2);q.translate(42,53);q.clip(new Path2D('M-42-53H42V17H11L8 25H-8L-11 17H-42Z'));
  q.translate(0,73);drawFigure(q,{...c.who,look:{...c.who.look,height:1}},{turn:1,face:mood});
  return cv;
 }
 const people=order.map((c,i)=>{
  const [skin,shade]=SKINS[c.who.look.skin],kit=c.who.kit.colors;
  const [coat,q]=layer(90,128,2);q.translate(45,64);
  const suit=grad(q,-37,-20,35,21,'#565468','#222439','#0f1022','#343146');
  path(q,'M-12-52L-36-42 -29 12 -33 57Q-4 60 0 42Q4 60 33 57L29 12 36-42 12-52Z',suit,'#070917',3);
  path(q,'M-15-51L0 6 15-51Z','#fffbea');
  for(const d of sides){q.save();q.scale(d,1);
   path(q,'M13-53L29-36 19-33 26-28 0 12Z',grad(q,1,0,25,-36,'#171423','#5c5b6b'),'#0c0a19',1.5);
   path(q,'M0-40L12-46 12-33Z','#101121','#090915',2);
   q.restore();
  }
  path(q,'M11-11L18-18 20-15 25-18 26-12Z',kit[0],gold,.9);line(q,11,-10,27,-12,2,kit[1]);
  oval(q,0,-40,4,4,'#312539');for(let j=0;j<2;j++)oval(q,0,10+j*17,2,2,gold);
  return {c,i,skin,shade,coat,head:face(c,''),joy:c.place===1?face(c,'shout'):null,side:pair.length===1?-1:pair.indexOf(c)*2-1};
 });
 const [body,bx]=layer(184,384,1.55);
 for(const p of people){
  player(p,0,0,1,1,0,0,0,0,0,0,0,0);
  const [pose,f]=layer(128,322,1.55),[shadow,g]=layer(128,322,1.55);
  f.drawImage(body,-28,-56,184,384);
  g.drawImage(pose,0,0,128,322);g.globalCompositeOperation='source-atop';rect(g,0,0,128,322,'#07071c');
  p.pose=pose;p.shadow=shadow;
 }
 function player(p,u,v,s,lit,step,walk,bow,clap,joy,grab,lift,t){
  const q=bx,breath=sin(t*3+p.i)*1.25,lean=sin(step*pi*2)*walk*4;
  if(p.pose&&!walk&&!bow&&!clap&&!joy&&!grab){
   const h=s*(1-breath/250);
   x.drawImage(p.pose,u-64*s,v-311*h,128*s,322*h);
   if(lit<1){x.save();x.globalAlpha*=1-lit;x.drawImage(p.shadow,u-64*s,v-311*h,128*s,322*h);x.restore();}
   return v;
  }
  q.clearRect(0,0,184,384);q.save();q.translate(92,367);q.lineCap='round';q.lineJoin='round';
  for(const d of sides){
   const stride=sin(step*tau)*d*walk,up=Math.max(0,d*cos(step*tau))*walk;
   const foot=d*16+stride*14;
   for(const [w,c] of [[26,'#050611'],[22,'#1d1d30'],[13,'#303044']]){
    q.beginPath();q.moveTo(12*d,-104);q.lineTo(15*d+stride*16,-56-up*9);q.lineTo(foot,-10-up*16);
    q.lineWidth=w;q.strokeStyle=c;q.stroke();
   }
   oval(q,foot+3*d,-6-up*16,15,7,'#060611');line(q,foot,-9-up*16,foot+8*d,-9-up*16,1.8,'#92868a');
  }
  const dip=grab*(1-lift)*(1-E(t,F.grab,F.grab+.52));
  q.translate(lean,-144+breath+22*bow+dip*46-abs(sin(tau*step))*walk*5);
  q.drawImage(p.coat,-45,-64,90,128);
  q.save();q.translate(0,-79+bow*15+dip*8);q.rotate((bow*.21+clap*.1)*(u<0?1:-1)+lean*.01);q.scale(1.33,1.33-.15*bow);
  q.drawImage(joy>.46?p.joy:p.head,-42,-53,84,84);q.restore();
  const beat=abs(sin(t*10+p.i));
  for(const d of sides){
   let a=40+walk*d*13*sin(tau*step),b=33-abs(lean)*2,h=43,k=-3;
   a=B(a,8+beat*19,clap);b=B(b,-22+d*4,clap);k-=13*clap;
   a=B(a,48,joy);b=B(b,-106,joy);h+=14*joy;k-=63*joy;
   a=B(a,18,grab);b=B(b,6-133*lift,grab);h=B(h,48+13*sin(lift*pi),grab);k=B(k,1-78*lift,grab);
   for(const [w,c] of [[23,'#0b0a15'],[19,'#2c2d43'],[9,'#444559']]){
    q.beginPath();q.moveTo(30*d,-33);q.lineTo(h*d,k);q.lineTo(d*a,b);q.lineWidth=w;q.strokeStyle=c;q.stroke();
   }
   line(q,d*B(a,h,.22),B(b,k,.22),d*B(a,h,.26),B(b,k,.26),16,'#fff8de');
   oval(q,d*a,b,10.4,11,p.shade,'#1c1120',2);oval(q,d*a-1,b-2,9,8.5,p.skin);
  }
  q.restore();
  if(lit<1){
   q.save();q.globalCompositeOperation='source-atop';q.globalAlpha=1-lit;rect(q,0,0,184,384,'#07071c');q.restore();
  }
  if(p.pose)x.drawImage(body,u-92*s,v-367*s,184*s,384*s);
  return v+(-144+breath+dip*46+6-133*lift)*s;
 }
 // Cut the twelve vertices of an icosahedron to form the rotating ball's panels.
 const verts=[[0,1,0],[0,-1,0]];
 for(let i=0;i<10;i++)verts.push([cos(i*pi/5)*2/Math.sqrt(5),(i%2?1:-1)/Math.sqrt(5),sin(i*pi/5)*2/Math.sqrt(5)]);
 const mesh=verts.map(p=>{
  const near=verts.filter(v=>abs(v[0]*p[0]+v[1]*p[1]+v[2]*p[2]-.4472)<.01);
  const n=near[0],a=n.map((v,i)=>v-p[i]/Math.sqrt(5)),b=[p[1]*a[2]-p[2]*a[1],p[2]*a[0]-p[0]*a[2],p[0]*a[1]-p[1]*a[0]];
  const dot=(v,w)=>v[0]*w[0]+v[1]*w[1]+v[2]*w[2],angle=v=>Math.atan2(dot(v,b),dot(v,a));
  return near.sort((v,w)=>angle(v)-angle(w)).map(v=>[...p.map((m,i)=>(2*m+v[i])/2.497),...p.map((m,i)=>(m+2*v[i])/2.497)]);
 });
 function prize(u,base,z,t,shine){
  glow(u,base-38*z,90*z,88*z,'#ffc252',.45*shine);
  x.save();x.translate(u,base);x.scale(z,z);x.lineJoin='round';
  if(royal)for(const d of sides){
   x.save();x.scale(d,1);
   path(x,'M18-10Q49-29 54-66L33-57 26-39Z M21-59L17-83 6-74 0-88-2-63Z',metal(x,0,56),'#ffdf89',1.6);
   for(let i=0;i<3;i++)line(x,29,-27-i*6,48,-38-i*9,2,'#8e431d');x.restore();
  }
  path(x,'M-23 0L-16-16H16L23 0Z',metal(x,-19,39),'#ffde84',1.4);
  rect(x,-23,-6,46,6,royal?'#5e228d':'#341b19');rect(x,-24,-2,48,2,gold);
  x.translate(0,-40);x.scale(30,30);
  const g=x.createRadialGradient(-.36,-.58,.08,-.14,-.25,1.28);
  ['#fffed1','#ffdc56','#ed8d19','#8a3605','#ffd660'].forEach((c,i)=>g.addColorStop(i/4,c));
  oval(x,0,0,1,1,g,'#fff1a7',.055);x.clip();
  const yaw=t*.62,C=cos(yaw),S=sin(yaw);
  for(const poly of mesh){
   x.beginPath();let depth=0;
   for(const v of poly){
    const U=C*v[0]+S*v[2],Z=C*v[2]-S*v[0],V=.94*v[1]-.342*Z;
    const d=.94*Z+.342*v[1];depth+=d;
    x.lineTo(U,V);
   }
   if(depth<=0)continue;
   x.fillStyle='#9b420b80';x.fill();x.strokeStyle='#ffed87';x.lineWidth=.035;x.stroke();
   x.beginPath();
   for(const v of poly){
    if(.94*(C*v[2]-S*v[0])+.342*v[1]<0)continue;
    for(const j of [0,3]){
     const U=C*v[j]+S*v[j+2],Z=C*v[j+2]-S*v[j],V=.94*v[j+1]-.342*Z;
     if(!j)x.moveTo(U,V);else x.lineTo(U,V);
    }
   }x.strokeStyle='#ac4f0e';x.stroke();
  }
  oval(x,-.38,-.55,.23,.13,'#fffde5aa');x.restore();
  star(x,u-z*15,base-z*59,z*(6+9*(.5+.5*cos(t*5))));
 }
 function plinth(){
  let q;[stand,q]=layer(84,96,2);q.translate(42,0);
  path(q,'M-29 6H29L33 83H-33Z',grad(q,-32,0,32,0,'#a46b38','#36212a','#131329','#39304b','#171229'),'#ffcb71',2);
  for(const y of [5,83,89])rect(q,-37,y,74,6,metal(q,-37,74));
  for(const d of sides)line(q,24*d,14,26*d,79,1,gold);
  logo(q,0,44,13,gold);laurel(q,0,45,19,gold);
  oval(q,0,5,37,4,'#ffe596');
 }
 // The letter stays inside the pocket. Only the final one is face down.
 function stationery(p){
  const c=p?.c,mine=c?.mine,friend=c?.friend;
  const [cv,q]=layer(304,281,2);
  const ink=mine?'#0c5d40':friend?'#173f87':'#69330d';
  rect(q,0,0,304,281,grad(q,0,0,290,167,mine?'#b8f5d5':friend?'#c3dfff':'#ffe6a4','#fffef6',mine?'#dcffeb':friend?'#edf7ff':'#fff4d2'));
  for(const d of [5,9]){q.strokeStyle=d===5?'#b17325':'#ddb462';q.lineWidth=d===5?1.8:1;q.strokeRect(d,d,304-2*d,281-2*d);}
  for(const d of sides)star(q,152+133*d,20,7,'#ad7224');
  if(!c){
   logo(q,152,99,36,'#aa650d');laurel(q,152,98,51,'#d2982f');return cv;
  }
  q.save();oval(q,152,58,40,40,grad(q,125,18,178,99,ink,'#efbb53'),'#c59031',2);q.clip();
  q.drawImage(p.coat,114,76,76,108);q.drawImage(p.head,98,-16,108,108);q.restore();
  laurel(q,152,56,48,'#bb8125');
  for(const d of sides){line(q,152+69*d,115,152+123*d,115,1,'#c79843');star(q,152+124*d,115,5,'#b7791a');}
  text(q,c.place+'. miejsce',152,114,20,125,ink,'bold $px Georgia');
  text(q,c.name,152,144,26,270,'#1b1522','bold $px Georgia');
  text(q,c.tag,152,169,16,268,ink);
  text(q,c.stats,152,194,15,271,'#2d2130');
  if(c.cups){
   const lines=c.cups.split(' · '),cut=Math.ceil(lines.length/2);
   const awards=c.cups.length>31?[lines.slice(0,cut).join(' · '),lines.slice(cut).join(' · ')]:[c.cups];
   awards.forEach((v,i)=>text(q,v,152,(awards.length===1?222:214)+i*17,14,269,ink,'600 $px system-ui'));
  }
  return cv;
 }
 const blank=stationery(null);
 for(const p of people)if(p.c.place>2)p.paper=stationery(p);
 const [wax,wq]=layer(76,76,2);wq.translate(38,38);
 const seal=new Path2D();
 for(let i=0;i<80;i++){const a=i*tau/80,r=32+1.5*sin(9*a)+rand();seal.lineTo(cos(a)*r,sin(a)*r);}
 seal.closePath();path(wq,seal,grad(wq,-11,-30,3,33,royal?'#cc97ff':'#ff7053',silk,'#3f061a'),'#4b0d1b',2);
 oval(wq,0,0,26,26,grad(wq,0,-23,0,26,'#460920',silk,royal?'#aa56fa':'#ef2e25'),'#ffb573',1.8);
 logo(wq,0,0,15,gold);laurel(wq,0,1,21,gold);
 const tear='M-38-4L-24 0-19-4-7 4 0-3 9 3 19-4 38 3';
 const halves=[new Path2D(tear+'V-38H-38Z'),new Path2D(tear+'V38H-38Z')];
 const glove=(q,u,v)=>grad(q,u,v,u+22,v+49,'#fffef3','#e6e2e8','#9e99b1','#fff9ec');
 function envelope(p,t,final,leave=0){
  const enter=E(t,final?F.hands:0,final?1.73:.34),away=Math.max(leave,final?E(t,3.83,4.35):E(t,3.32,3.76));
  const visible=enter*(1-away);if(visible<=0)return;
  const split=final?E(t,F.seal,2.7):E(t,.32,.44),open=final?E(t,2.58,3.28):E(t,.37,.69);
  const rise=final?E(t,F.letter,3.92):E(t,.57,.91),reach=final?E(t,1.71,2.45):E(t,.03,.35);
  const flap=cos(pi*open),tip=101*flap,edge='#8d501b',z=Math.min(W/370,final?1.32:1.12)*(1+(final?.07:.02)*enter);
  x.save();x.globalAlpha=visible*.71;rect(x,-W/2,0,W,800,'#040411');x.globalAlpha=visible;
  const y=final?Math.max(260,94+163*z*rise):Math.max(207,96+245*z*rise);
  x.translate(0,y+570*(1-visible)+sin(t*3)*1.3);x.scale(z,z);x.rotate((.065-.14*(1-visible))*(1-rise));
  x.lineJoin='round';x.lineCap='round';
  path(x,'M-196 110L-123 170-147 214-225 165Z','#fffbea','#3e3348',2);
  path(x,'M-213 126L-123 207-638 747H-950Z',grad(x,-213,126,-123,207,'#0d0e1e','#454558','#0c0b22'),'#0b0b17',2);
  path(x,'M-193 135Q-203 68-146 31L-59 127-134 184Z',glove(x,-184,72),'#2d1f39',2);
  const paper=grad(x,-86,-42,10,188,...(final?['#fff9c6','#f3be4e','#ffdf83','#c77c1d']:['#fffef3','#ffe8ac','#fff6cf','#e6ac50']));
  rect(x,-161,0,322,175,'#5d2732');
  const fold=()=>{
   x.save();x.scale(1,flap);
   path(x,'M-161 0H161L0 105Z',flap<0?grad(x,0,0,0,100,silk,'#320b21'):paper,edge,2);
   for(const i of [6,12])path(x,'M-'+(161-i*2)+' 3L0 '+(105-i)+'L'+(161-i*2)+' 3',null,flap<0?gold:'#b17c34',1.5);
   x.restore();
  };
  if(flap<0)fold();
  const top=5-rise*(final?166:253);
  x.save();x.beginPath();x.rect(-154,-260,308,424);x.clip();
  rect(x,-152,top,304,400,'#fff1c8');x.drawImage(p?.paper||blank,-152,top,304,281);x.restore();
  path(x,'M-161 0L0 105 161 0V175H-161Z',paper,edge,2);
  path(x,'M-161 175L-19 87Q0 73 19 87L161 175Z',paper,'#c58935',2);
  path(x,'M-154 15V168H154V15M-150 19V164H150V19',null,'#b17f34',1.4);
  if(flap>=0)fold();
  for(let i=1;i>=0;i--){
   x.save();x.translate(0,i?101+split*5:tip-5*split);x.rotate((i?.11:-.14)*split);
   if(!i)x.globalAlpha*=1-E(open,.36,.53);x.clip(halves[i]);x.drawImage(wax,-38,-38,76,76);x.restore();
  }
  if(split&&open<.7){glow(0,101,68,54,'#ffc252',split);star(x,0,101,26*split);}
  path(x,'M-194 128Q-197 90-155 65L-123 48Q-105 36-98 50Q-94 62-111 73L-136 95Q-142 126-161 143',glove(x,-149,57),'#483950',2);
  path(x,'M-175 122Q-150 109-149 91M-164 134Q-150 122-147 116',null,'#a4a0b7',1.6);
  x.save();x.translate(3+260*(1-reach)+900*E(open,.64,1),tip-12-90*(1-reach)-42*open);x.rotate(-.16-.24*open);
  path(x,'M85-49L111-78L158-46L161-2L135 5Z','#fff6da','#393149',2);
  path(x,'M110-80L159 0L990-175V-365Z',grad(x,140,-92,167,-10,'#141325','#433b52','#0b0d1a'),'#090a18',2);
  oval(x,144,-14,5,5,gold);
  path(x,'M3-17Q-1-26 20-40L64-63Q81-70 101-64L133-23Q113-11 84-10L60-12L32-4Q10 1 3-17Z',glove(x,55,-66),'#473850',2);
  path(x,'M48-26L16-14Q-2-8 3 2Q7 11 23 8L58-1Q80 4 101-10',glove(x,35,-27),'#473850',2);
  path(x,'M34-31L53-40M50-18L64-23',null,'#a8a0b1',1.8);x.restore();
  if(final&&rise>0){
   glow(0,0,205,58,'#ffc252',rise);glow(0,-5,166,19,'#ffffff',rise);
   for(const [u,v,b] of dust)star(x,(u-.5)*307,-rise*v*176,(1+4*b)*rise);
  }
  x.restore();
 }
 function spot(source,u,y,r,c,a){
  if(a<.01)return;
  x.save();x.globalAlpha*=Math.min(1,a);
  const beam=grad(x,source,0,u,y,'#fffada00','#fffada84',c+'37',c+'10');
  for(const z of [1,1.32]){
   x.beginPath();x.moveTo(source-6,0);x.lineTo(source+6,0);x.lineTo(u+z*r,y);x.lineTo(u-z*r,y);x.fillStyle=beam;x.fill();x.globalAlpha*=.48;
  }
  glow(u,y-122,r*2.15,168,c,.82);glow(u,y,r*1.72,24,c,.96);
  oval(x,u,y,r,8,'#fff3b657');x.restore();
 }
 function fountains(t,w,h){
  if(t<=0||t>3.5)return;
  const power=E(t,0,.19)*(1-E(t,2.1,3.5));
  for(const d of sides){
   glow(d*w,430,66,103,'#ffc252',power);
   glow(d*w,381,18,124,'#ffc252',power);
   glow(d*w,421,11,45,'#ffffff',power);
  }
  x.save();x.lineCap='round';
  for(let i=0;i<fire.length;i++){
   const [u,v,p,b]=fire[i],age=(t*(.86+.5*p)+v)%1;
   if(age>1.5*t)continue;
   const a=Math.max(0,age-.02-p*.034),V=h*(.55+.47*b),U=(u-.5)*w*1.04,side=i%2?w:-w;
   x.globalAlpha=(1-age)*power;
   const X=side+age*U,Y=430-V*age*(4-3.7*age);
   line(x,side+a*U,430-V*a*(4-3.7*a),X,Y,1+p*2.3,i%3?'#ffcd58':'#fffce7');
   if(i%4===0)star(x,X,Y,4+b*5);
   rect(x,side+U*age*.52,430-V*age,1.2+p,1.8+p*4,'#fff1a7');
  }
  x.restore();
 }
 function confetti(t,u,y){
  if(t<0)return;
  x.save();
  for(let i=0;i<fire.length;i++){
   const [a,b,c,d]=fire[i],drift=t*(.28+c*.17),k=(b+drift)%1;
   if(k>drift)continue;
   const U=(a-.5)*W+sin(d*41+t*3)*22,V=640*k;
   if(abs(u-U)<40&&abs(y-V)<45)continue;
   x.globalAlpha=1-E(k,.61,1);x.fillStyle=i%4?i%3?gold:'#fffcee':accent;
   x.save();x.translate(U,V);x.rotate(t*4+d*6);x.fillRect(-3,-1,4+4*d,1+3*abs(sin(t*6+b*51)));x.restore();
  }x.restore();
 }
 function crowd(t,up,on,house){
  x.save();x.globalAlpha=.6+.4*house;
  for(let j=0;j<3;j++){
   const y=440+j*68-up*(41-j*8)+up*sin(t*4+j)*4;
   x.drawImage(audience[j],-L,y,L*2,218);
   if(up>0){
    x.lineCap='round';
    for(const [u,v,row,k,s] of hands){
     if(j!==row)continue;
     const a=abs(sin(t*(8+3*s)+60*s)),V=y+v;
     for(const d of sides){
      const U=u+d*k*(.36+1.6*a),tip=V+k*(1-3.1*up);
      line(x,u+d*k*1.35,V+k*2,U,tip,k*.6,'#100d1c');
      oval(x,U,tip,.36*k,.63*k,'#1c1120','#966344',.9);
     }
    }
   }
   for(const [u,v,row,s] of phones){
    if(j!==row)continue;
    const V=y+v;
    rect(x,u-4,V-4,9,15,'#151326');rect(x,u-3,V-3,7,11,ice+'cc');
    const f=Math.max(0,(sin(s*80+t*(4+s*4))-(on?.86:.972))/(on?.14:.028));
    if(f>0){glow(u,V,38,38,ice,f);star(x,u,V,14*f);}
   }
  }x.restore();
 }
 function setup(w,h){
  H=h;W=w*800/H;D=Math.min(2,H/800*Math.min(1.7,window.devicePixelRatio||1));
  canvas.width=Math.round(W*D);canvas.height=Math.round(800*D);
  L=Math.ceil(W*.65);span=Math.min(W*.502,471);
  theatre();plinth();
  let q;[caption,q]=layer(W,92,D);q.translate(W/2,0);
  rect(q,-W/2,0,W,90,grad(q,0,0,0,90,'#040312ad','#04031200'));
  const r=Math.min(W*.34,173);
  text(q,label,0,39,Math.min(24,W*.052),W*.83,'#fff0c1','bold $px Georgia');
  rect(q,-r,61,2*r,1,grad(q,-r,0,r,0,'#ffd87800',gold,'#ffd87800'));star(q,0,61,6);
 }
 let kind='',place=0,from=0,start=0,origin=0,raf=0,stopped=false,prev=null,nowState=null,observer,stillTimer,verdict=false;
 function paint(t,time){
  const final=kind==='final',opening=kind==='open',placing=kind==='place',duo=kind==='two';
  x.setTransform(D,0,0,D,canvas.width*.5,0);rect(x,-W/2-1,0,W+2,801,'#050411');
  if(final&&t>=F.black&&t<F.hit){rect(x,-W/2-1,0,W+2,801,'#000');return;}
  const at=final?t-F.hit:-10,on=at>=0,walk=final?E(t,F.walk,F.grab):0,grab=final?E(t,F.grab-.4,F.grab):0;
  const lift=final?E(t,F.lift-.51,F.lift+.16):0,up=final?E(t,F.lift-.08,F.lift+.68):0;
  const recoil=on?Math.exp(-at*7):0,joy=E(at,.03,.35)*(1-E(at,.87,1.35)),backstep=E(at,.8,2.66);
  const mix=prev?E(t-from,0,final?.48:.35):1,join=(key,v)=>prev?B(prev[key],v,mix):v;
  const open=join('open',opening?E(t,0,3.4):1);
  const move=duo?E(t,.08,2.34):final?1:0,gap=Math.min(W*.249,168);
  const winner=people.find(p=>p.c.place===1);
  const hero=on?winner.side*gap*(1-walk):0;
  const together=join('together',move),push=E(at,.02,1.2),pull=final?E(t,F.grab-.8,F.lift+.03):0;
  const zoom=join('zoom',.85+.15*open+.069*together+.08*(final?E(t,0,4):0)+.121*push-.37*pull-.054*E(at,4.22,6.45)+.006*sin(time*1.3));
  const pan=join('pan',hero*.49*push);
  const sweep=final&&!on?E(t,F.sweep,F.sweep+.25):0;
  const aim=final?1.72-3.18*E(t,4.02,5.08)+.46*E(t,5.08,5.45):1;
  const lights=F.lights.map((a,i)=>join('lamp'+i,final?on?E(at,.12+i*.1,1.13+i*.38):1-E(t,a,a+.18):1));
  const house=lights[0]*.3+lights[1]*.32+lights[2]*.38;
  const panel=on?canvas.parentNode?.querySelector?.('.galaPanel'):null;
  const room=panel?clamp((800-panel.offsetHeight*800/H-19)/452,.58,1):1;
  const scale=zoom*room;
  const camY=300*room+34*(1-open)-21*together*room+34*pull;
  nowState={zoom,pan,together,lamp0:lights[0],lamp1:lights[1],lamp2:lights[2],kind,t,place,open};
  x.save();x.translate(-pan*scale,camY);x.scale(scale,scale);x.translate(0,-300);
  const trim=Math.max(1,W/(L*2*scale)+abs(pan)/L);
  x.drawImage(back,-L*trim,0,L*2*trim,700);
  if(house<1)rect(x,-L*trim,0,L*2*trim,700,'rgba(3,3,17,'+(.91*(1-house))+')');
  for(const d of sides){
   if(lights[0])spot(d*span*.78,d*span*(.6+.3*sin(time*.8)),383,87,accent,.37*lights[0]);
   if(sweep)spot(d*span*.82,d*gap*aim,421,67,ice,sweep);
  }
  for(const [u,v,b,k] of dust){
   const U=(u-.5)*2*L,V=425-((v+.028*time)%1)*360;
   const f=Math.max(0,cos(k*50+time*(1.9+b*3)));
   if(abs(U)>span*.79&&V>125&&f>.95){
    const flash=(f-.95)*20*(on?1:.5);
    glow(U,V,42,42,ice,flash);star(x,U,V,flash*13);
   }else if(house>.1&&f>.18)star(x,U,V,(1+3*b)*f*house,gold);
  }
  const standY=450,plinthH=B(55,85,together),base=standY-plinthH,weight=on?1:lights[1];
  if(weight>.01){glow(0,base-40,114,188,'#ffc252',.31*weight);spot(0,0,standY,51,'#ffc252',.56*weight);}
  const spark=on?t-F.lift:-1;
  fountains(spark,Math.min(W*.411,342),315);
  const step=Math.min(W*(order.length===3?.274:.187),158),size=Math.min(.71,W/715);
  let heldY=base,heldScale=1,faceY=0;
  for(const p of people){
   const c=p.c,n=c.place,best=n<=2,win=on&&n===1,other=on&&n===2;
   const slot=p.i-(order.length-1)*.5,centre=abs(slot)<.01&&order.length>2;
   const y=order.length<3?358:centre?291:315+abs(slot)*28;
   const m=best?together:0,turn=best&&(duo||final)?sin(pi*together):0;
   const u=win?hero:B(order.length<3?p.side*gap:slot*step,p.side*gap,m)+(other?p.side*Math.min(W*.1,90)*backstep:0);
   const v=B(y,412,m)+(win?35*walk:other?-48*backstep:0);
   const s=B(order.length<3?.78:centre?Math.min(size,.647):size,Math.min(1.04,W/383),m)*B(c.who.look.height,1,m)*(win?1+.045*walk:other?1-.19*backstep:1);
   const bow=placing&&n===place?sin(pi*E(t,3.44,4)):0;
   const dim=join('dim'+n,placing?n>place?1:n===place?E(t,3.65,4):0:best||opening?0:1);
   nowState['dim'+n]=dim;
   const lit=win?1:other?.2+.51*E(at,.06,.65):best&&final?.07+.93*lights[2]+sweep*.78*Math.exp(-10*(abs(aim)-1)**2):(1-dim*.88)*house;
   const opacity=best?1:1-E(together,0,.55);
   if(!opacity)continue;
   x.save();x.globalAlpha=opacity;
   if(win){
    spot(u*1.11,u,v,77+recoil*48,'#ffc252',1);
    glow(u,v-181,164,203,'#ffc252',.64+recoil);
    faceY=v-221*s;
    if(at<1.6)for(const [a,b,k] of fire){
     const R=(72+b*208)*(1-Math.exp(-at*3.1)),U=cos(tau*a),V=sin(tau*a);
     const X=u+U*R,Y=faceY+V*R+97*at*at;
     line(x,X,Y,X+U*17*recoil,Y+V*17*recoil,1+2*k,k>.3?gold:'#fffeeb');
    }
   }else if(!final||other||lights[2])spot(u*.84,u,v,64*s,'#ffc252',lit*.74);
   oval(x,u,v+2,51*s,9*s,'#050411b0');
   const walking=win?sin(pi*walk):other?sin(pi*backstep):Math.max(0,turn-1e-5);
   const hand=player(p,u,v,s,lit,t*1.38,walking,bow,other?E(at,.18,.62):0,win?joy:0,win?grab:0,win?lift:0,final?t:time);
   if(win){heldY=hand+4*s;heldScale=s;}
   const nametag=(final?1-E(t,0,.64):1)*(1-dim)*(1-turn)*(1-E(together,0,.36)+E(together,.7,1));
   if(nametag>.01){
    x.save();x.globalAlpha*=nametag;
    const full=m>.5||order.length<3,name=full?c.name:c.name.trim().split(/\s+/).pop();
    const maxW=full?Math.min(gap*1.26,242):step*.95;
    const sz=full?Math.min(22,W*.041):Math.min(18,W*.034);
    const v1=v+sz*.92+5;
    x.shadowColor='#080514';x.shadowBlur=6;
    const parts=name.length>12&&!full&&name.includes('-')?name.split('-'):[name];
    parts.forEach((v,j)=>text(x,v+(j<parts.length-1?'-':''),u,v1+sz*j,sz,maxW,'#fff7dd','bold $px Georgia'));x.restore();
   }
   x.restore();
  }
  const sink=on?E(t,F.grab+.07,F.grab+.6):0;
  x.save();x.globalAlpha=.07+.93*weight;
  if(sink<1){x.save();x.globalAlpha*=1-sink;x.drawImage(stand,-42,standY-(plinthH+5)*(1-sink),84,(plinthH+11)*(1-sink));x.restore();}
  const take=on?E(t,F.grab-.06,F.grab+.25):0;
  prize(0,B(base,heldY,take),B(.91,heldScale,take),time,weight);x.restore();
  x.scale(trim,1);crowd(time,up,on,house);
  x.restore();
  if(on){
   confetti(spark+.12,(hero-pan)*scale,camY+(faceY-300)*scale);
   if(recoil>.005){x.save();x.globalAlpha=recoil*.57;rect(x,-W/2,0,W,800,'#fff8d7');x.restore();}
  }
  const fade=on?Math.min(460,400*room+40):424;
  rect(x,-W/2,fade,W,801-fade,grad(x,0,fade,0,748,'#06031100','#060311bc','#060311ed','#04030b'));
  if(prev&&prev.kind==='place'&&mix<1)envelope(people.find(p=>p.c.place===prev.place),prev.t,false,mix);
  if(placing)envelope(people.find(p=>p.c.place===place),t,false);
  if(final)envelope(null,t,true);
  x.drawImage(caption,-W/2,0,W,92);
 }
 function frame(now){
  if(stopped||!kind)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w&&h){
   if(H!==h||abs(W*h/800-w)>.1)setup(w,h);
   const t=reduced?({open:3.4,place:2,two:3.2,final:verdict?F.end:2.48})[kind]:from+Math.max(0,now-start)/1000;
   paint(t,reduced?2:(now-origin)/1000);
  }
  if(!reduced&&canvas.isConnected)raf=requestAnimationFrame(frame);
 }
 function go(next,options={}){
  if(stopped)return;
  cancelAnimationFrame(raf);clearTimeout(stillTimer);start=performance.now();if(!kind)origin=start;
  prev=reduced||options.from?null:nowState;kind=next;from=options.from||0;place=options.place;
  verdict=from>=F.hit;
  if(reduced&&kind==='final'&&!verdict)stillTimer=setTimeout(()=>{verdict=true;frame(start);},(F.hit-from)*1000+25);
  frame(start);
 }
 if(reduced&&typeof ResizeObserver!=='undefined'){
  observer=new ResizeObserver(()=>frame(start));observer.observe(canvas);
 }
 return {go,stop(){stopped=true;cancelAnimationFrame(raf);clearTimeout(stillTimer);observer?.disconnect();}};
}
