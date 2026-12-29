// Match decisions are already resolved by the engine. This renderer never rolls a result.
const MatchScene=(()=>{
 const W=760,H=480,ballX=380,ballY=398;
 const clip=t=>Math.max(0,Math.min(1,t)),ease=t=>clip(t)**2*(3-2*clip(t));
 const mix=(a,b,t)=>a+(b-a)*t;
 function line(x,c,w,...pts){
  x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...pts[0]);
  for(const p of pts.slice(1))x.lineTo(...p);
  x.stroke();
 }
 function ellipse(x,c,u,v,a,b,angle=0){
  x.fillStyle=c;x.beginPath();x.ellipse(u,v,a,b,angle,0,Math.PI*2);x.fill();
 }
 function shade(x,y,z,...colors){
  const g=x.createLinearGradient(0,y,0,z);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
 }
 function stadium(){
  const surface=document.createElement('canvas');surface.width=W;surface.height=H;
  const x=surface.getContext('2d'),r=seeded('night-final');
  x.fillStyle=shade(x,0,253,'#060f22','#193051','#101b35');x.fillRect(0,0,W,H);
  for(let j=0;j<20;j++){
   const y=42+j*8;
   if(j===8||j===16){x.fillStyle='#74879c';x.fillRect(0,y,W,3);continue;}
   for(let i=0;i<100;i++){
    const u=i*8+r()*4, v=y+Math.sin(u/240)*10+r()*3;
    if((i+j*.18)%20<1.6)continue;
    x.fillStyle=['#a25146','#5a92a4','#405773','#1b3754','#f3cb85','#799cae','#20334f'][Math.floor(r()*7)];
    x.fillRect(u,v,4+r()*3,5);x.fillStyle='#08233680';x.fillRect(u,v+2,5,3);
   }
  }
  x.fillStyle='#10203988';x.fillRect(0,31,W,180);
  for(const cx of [69,380,691]){
   const g=x.createRadialGradient(cx,24,0,cx,24,154);
   g.addColorStop(0,'#e0faffee');g.addColorStop(.28,'#88cfff66');g.addColorStop(1,'#5589ee00');
   x.fillStyle=g;x.fillRect(cx-160,0,320,192);
   x.shadowColor='#ddffff';x.shadowBlur=10;x.fillStyle='#fff';
   for(let j=-4;j<=4;j++)for(let k=0;k<2;k++)x.fillRect(cx+j*12-5,16+k*11,9,7);
   x.shadowBlur=0;
  }
  x.fillStyle='#16253a';x.fillRect(0,204,W,48);x.fillStyle='#93ffcf';
  x.textAlign='center';x.font='italic 900 17px system-ui';
  for(let i=0;i<4;i++)x.fillText('KARIERA  /  KP',i*196+86,233);
  x.fillStyle=shade(x,249,H,'#41915b','#157044','#09402f');x.fillRect(0,249,W,H);
  for(let j=0;j<6;j++){x.fillStyle=j%2?'#ffffff08':'#072d2814';x.fillRect(0,250+6*j*j,W,6+12*j);}
  for(let i=0;i<8500;i++){x.fillStyle=r()<.5?'#e1ff971a':'#02231933';x.fillRect(r()*W,249+r()*232,1+r()*3,1);}
  line(x,'#e8fff5d9',4,[0,277],[W,277]);line(x,'#e8fff5bf',5,[0,328],[W,328]);
  ellipse(x,'#f3fff5',380,400,14,4);
  return surface;
 }
 function goal(x,u,v,ripple){
  x.fillStyle='#0a1a2c6e';x.fillRect(112,98,536,177);
  const point=(a,b)=>{
   const d=Math.hypot(a-u,b-v),k=ripple*Math.exp(-d*d/4800);
   return [a+k*(380-a)*.10,b-k*14];
  };
  x.beginPath();
  for(let i=0;i<=36;i++){
   const a=112+i*536/36;
   x.moveTo(a,98);x.lineTo(380+(a-380)*.91,111);
   for(let j=0;j<=11;j++)x.lineTo(...point(380+(a-380)*.91,111+13.5*j));
   x.lineTo(a,277);
  }
  for(let j=0;j<=11;j++){
   const b=111+13.5*j;
   x.moveTo(112,98+179*j/11);
   for(let i=0;i<=36;i++)x.lineTo(...point(136+i*488/36,b));
   x.lineTo(648,98+179*j/11);
  }
  x.lineWidth=1.2;x.strokeStyle='#e3f7ff88';x.stroke();
  line(x,'#0e2534',12,[114,276],[114,101],[650,101],[650,276]);
  line(x,'#f4fcff',9,[112,276],[112,98],[648,98],[648,276]);
 }
 const skin='#cd875b',dark='#101d2a';
 function limb(x,a,b,c,kit,end,glove){
  line(x,'#09162488',14,a,b,c);
  line(x,kit,12,a,b);line(x,end,10,b,c);
  if(glove){
   ellipse(x,'#1c344b',c[0],c[1],9,10);ellipse(x,'#f6fcff',c[0],c[1]-1,8,9);
   line(x,'#67dffd',3,[c[0]-5,c[1]+1],[c[0]+5,c[1]+1]);
  }
 }
 function leg(x,a,b,c,socks,boot){
  line(x,'#0b1729',19,a,b);
  line(x,skin,13,[mix(a[0],b[0],.78),mix(a[1],b[1],.78)],b);
  line(x,socks,12,b,c);
  line(x,boot,10,[c[0]-3,c[1]],[c[0]+7,c[1]+1]);
  line(x,'#122333',3,[c[0]-5,c[1]+5],[c[0]+9,c[1]+5]);
 }
 function torso(x,kit,trim,number,front){
  x.fillStyle=kit;x.beginPath();x.moveTo(-14,1);x.lineTo(-19,-38);x.quadraticCurveTo(0,-49,19,-38);x.lineTo(14,1);x.closePath();x.fill();
  x.fillStyle='#0002';x.fillRect(-14,-33,5,33);x.fillRect(-12,-5,25,4);
  line(x,trim,3,[-17,-38],[0,-43],[17,-38]);
  line(x,skin,12,[0,-46],[0,-41]);
  ellipse(x,skin,0,-55,11.5,13);
  ellipse(x,'#201e27',0,-59,12,front?7:12);
  if(front){line(x,'#25151c',2,[-7,-55],[-3,-55]);line(x,'#25151c',2,[3,-55],[7,-55]);}
  x.fillStyle=trim;x.font='900 22px system-ui';x.textAlign='center';x.fillText(number,0,-10);
 }
 function keeper(x,t,k,low){
  const shift=ease((t+.03)*1.13),fall=ease((t-1)*2.1),reach=ease((t-.05)*1.33);
  const u=380+k*((low?24:96)*shift+24*fall);
  const y=218+Math.sin(t*7)*4*(1-shift)+fall*(k?39:0)+(low?18:0)*shift*(1-fall)-Math.sin(shift*Math.PI)*14;
  ellipse(x,'#041c2380',u,279,38+Math.abs(k)*shift*38,6);
  x.save();x.translate(u,y);x.rotate(k*shift*(1.15+.39*fall));
  for(const s of [-1,1]){
   const a=s*9,b=s*(22-10*reach);
   leg(x,[a,0],[b-k*11*reach,27],[s*(32-16*reach)-k*20*shift,54-s*k*10*reach],'#ffc448','#f6fff4');
   const arm=k?reach:0;
   limb(x,[s*15,-36],[s*(30-arm*11),-18-arm*45],[s*(35-arm*25),-6-arm*86-(k?0:reach*20)],'#ffb01f','#ffca42',true);
  }
  torso(x,'#ffb326','#382415',1,true);x.restore();
 }
 function runner(x,u,y,scale,phase,swing,shirt,number,slide=0){
  x.save();x.translate(u,y);x.scale(scale,scale);
  ellipse(x,'#05212c70',0,1,39,6);
  x.translate(0,-61+slide*38);x.rotate(-.08-slide*.95);
  for(const s of [-1,1]){
   const stride=Math.sin(phase)*s*(1-swing),kick=s===1?swing:0;
   leg(x,[s*9,0],[s*13+stride*8+kick*7,28-stride*5],[s*15+stride*14+kick*21,54-Math.abs(stride)*11-kick*12],shirt,s===1?'#fc7745':'#e6f4f4');
   limb(x,[s*16,-35],[s*(27+swing*10),-20-swing*7],[s*(32+swing*21),-6-stride*10-swing*17],shirt,skin,false);
  }
  torso(x,shirt,'#fff',number,false);x.restore();
 }
 function ball(x,u,v,r,spin){
  x.save();x.translate(u,v);x.rotate(spin);
  ellipse(x,'#142234',0,0,r+1,r+1);ellipse(x,'#f8ffff',0,0,r,r);
  for(let i=0;i<5;i++){
   x.rotate(2*Math.PI/5);line(x,'#1e2b40',r*.09,[0,0],[r*.89,0]);
   ellipse(x,'#152538',r*.84,0,r*.17,r*.28);
  }
  x.fillStyle='#152538';x.beginPath();
  for(let i=0;i<5;i++)x.lineTo(r*.38*Math.cos(1.2566*i),r*.38*Math.sin(1.2566*i));
  x.fill();x.restore();
 }
 function strike(x,a,ms){
  const k=a.keeper-1,d=a.side-1,saved=a.saved,low=saved&&d!==k;
  const t=(ms-680)/720, flight=clip(t),after=clip((t-1)*1.8);
  const target=a.miss?380+304*d:saved?380+(low?(k?27:34):177)*d:380+202*d;
  const height=a.miss?(d?171:56):saved?(low&&k?228:k?174:192):151;
  const u=mix(ballX,target,flight)+after*(saved?(d||1)*94:-d*15);
  const v=mix(ballY,height,flight)-Math.sin(flight*Math.PI)*39+
    (saved?after*63-after*(1-after)*204:a.miss?-after*27:after*after*101);
  const r=14-flight*6;
  goal(x,target,height,!saved&&!a.miss&&t>1?Math.sin(after*Math.PI):0);
  keeper(x,Math.max(-.03,t),k,low);
  const run=ease(ms/670),swing=ease((ms-510)/170)*(1-ease((ms-770)/420));
  runner(x,226+103*run-29*ease(t),458-49*run,1.52,ms/65,swing,a.shirt,a.number);
  ellipse(x,'#0b251f77',u,mix(405,278,flight),r+4,3);
  if(t>0&&t<1)for(let i=1;i<=5;i++)ellipse(x,'#ecffff30',u-(target-ballX)*i*.016,v+5*i,r*(1-i*.11),r*(1-i*.11));
  ball(x,u,v,r,flight*8+after*3);
 }
 function buildUp(x,a,t){
  const p=ease(t/970),pass=a.mode==='pass',defend=a.mode==='defend';
  goal(x,0,0,0);keeper(x,0,0,false);
  const u=228+p*78,v=424-p*45;
  runner(x,u,v,1.19,t/74,pass?Math.sin(p*Math.PI):0,a.shirt,a.number);
  if(defend){
   runner(x,493-p*136,335+p*52,1.14,t/71,0,'#e95360',4,a.slide?ease(p*1.6):0);
  }else if(pass)runner(x,558-p*34,376-p*55,1.02,t/69,0,a.shirt,9);
  const travel=pass?ease((p-.25)/.72):0;
  let bx=mix(u+36,493,travel),by=mix(v-9,325,travel);
  if(defend&&a.cleared){bx+=203*ease((p-.59)/.41);by-=65*ease((p-.59)/.41);}
  ellipse(x,'#0b251f77',bx,by+10,14,4);ball(x,bx,by-Math.sin(travel*Math.PI)*36,12,p*6);
 }
 function paint(cv,a,ms){
  const x=cv.getContext('2d');
  if(!x)return;
  x.lineCap=x.lineJoin='round';
  x.drawImage(a.field,0,0);
  if(a.mode)buildUp(x,a,ms);else strike(x,a,ms);
 }
 function kit(L,team){
  const mine=team===L.match.me;
  const color=clubColors(team||'')[0];
  return {shirt:isLight(color)||color==='#000000'?(mine?'#2075c9':'#d6364e'):color,number:mine&&G.p.pos!=='GK'?G.p.clubNum||G.p.num||9:9};
 }
 const canvas='<canvas class=shotCanvas width=760 height=480 aria-hidden=true></canvas>';
 function preview(el,L){
  const cv=el.querySelector?.('.shotCanvas');
  if(!cv||!cv.getContext)return;
  const m=L.match;
  const team=L.step?.role==='GK'?m.opp:L.step?.actor?.team||m.kicker?.team||m.me;
  paint(cv,{field:stadium(),side:1,keeper:1,...kit(L,team)},0);
 }
 function play(L,a){
  const m=L.match,el=document.getElementById('live');
  if(!el||typeof requestAnimationFrame!=='function'||!L.on||!L.shooting)return;
  const short=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const duration=a.mode?1370:2200, reveal=a.mode?860:1400;
  const header=a.mode?'90′ · Ostatnia akcja':a.penalty?'Decydujący karny':'90′ · Strzał';
  const label=a.mode?a.label:a.miss?'Niecelny strzał':a.saved?'Obrona!':'Gol!';
  el.innerHTML=`<div class="lv shotFrame"><section class="lbx kicks"><small>${header}</small>
   <h2>${esc(L.home)} ${L.hs} : ${L.as} ${esc(L.away)}</h2>${canvas}
   <div class=shotCaption aria-live=polite></div><button type=button data-fastshot>Pomiń</button></section></div>`;
  const cv=el.querySelector('.shotCanvas'),caption=el.querySelector('.shotCaption');
  Object.assign(a,kit(L,a.team),{field:stadium()});
  caption.textContent=a.mode?a.label:kickSides[a.side]+' · '+a.team;
  const start=performance.now();
  return new Promise(resolve=>{
   let done=false,frame,timeout;
   const finish=()=>{if(done)return;done=true;cancelAnimationFrame(frame);clearTimeout(timeout);resolve();};
   el.querySelector('[data-fastshot]').onclick=finish;
   const draw=now=>{
    if(done||!cv.isConnected||!L.on||m!==L.match)return finish();
    const ms=short?reveal+20:Math.max(0,now-start);
    paint(cv,a,ms);
    if(ms>=reveal){
     caption.textContent=label;
     caption.className='shotCaption hit '+(a.mode?'':!!(a.saved||a.miss)===(a.team===m.me)?'bad':'good');
    }
    if(ms>=duration)return finish();
    if(!short)frame=requestAnimationFrame(draw);
   };
   timeout=setTimeout(finish,short?750:duration+300);
   draw(start);
  });
 }
 return {canvas,preview,play};
})();
