// Choreography only. Match results come from the engine.
const rmOld={goal:['solo','curl','rocket','volley','chip','header','bike'],pass:['pass'],save:['save','low','duel'],tackle:['tackle','clear']};
const rmBig={goal:['half','scorp','bike','rabona','slalom','bar','scissors','corner','trivela'],pass:['noLook','lob','long','backheel'],save:['double','scorpSave','claw','wall'],tackle:['last','block','air']};
const rmAlias={pass:'noLook',slide:'tackle',line:'save'};
const rmSignature=sig=>Object.hasOwn(rmAlias,sig)?rmAlias[sig]:sig;
function reelTypeFor(k,pos,sig,r,last,big=false,skip='',used=null){
 const own=rmSignature(sig),pool=rmOld[k].concat(Object.keys(REEL_MOVES).filter(t=>REEL_MOVES[t].k===k));
 if(own&&pool.includes(own))return own;
 let fits=pool.filter(t=>t!==last&&t!==skip);
 if(used){
  const fresh=fits.filter(t=>!used.has(t));
  if(fresh.length)fits=fresh;
  else for(const t of pool)used.delete(t);
 }
 let pick=fits;
 if(big&&r()<.76)pick=fits.filter(t=>rmBig[k].includes(t));
 else if(k==='goal'&&r()<.25)pick=fits.filter(t=>({ATT:['heel','dive','solo','volley','roulette'],MID:['knuckle','trivela','half','curl','rocket'],DEF:['header','bar','dive','scissors'],GK:['half','rocket','header']}[pos]||[]).includes(t));
 if(!pick.length)pick=fits;
 return pick[Math.min(pick.length-1,Math.floor(r()*pick.length))];
}
function reelLine(type,r){
 const lines=typeof ACTION_LINES!=='undefined'&&ACTION_LINES[type];
 if(lines?.length)return lines[Math.floor(r()*lines.length)];
 return typeof REEL_LINES!=='undefined'&&REEL_LINES[type]||['…',typeof REEL_SHOUT!=='undefined'&&REEL_SHOUT[REEL_MOVES[type]?.k]||'!'];
}
const rmUnit=t=>clamp(t,0,1),rmX=(d,x)=>180+d*x,rmFar=c=>c.type==='half'||c.type==='long';
const rmGoalScale=.44;
// A distant goal for the two full-pitch shots and an oblique view from the flag.
function rmFrame(x,c){
 if(rmFar(c)){x.translate(180,290);x.scale(rmGoalScale,rmGoalScale);x.translate(-180,-290);}
 if(c.type==='corner'){x.translate(rmX(c.dir,54),305);x.transform(.62,-c.dir*.25,0,.68,0,0);x.translate(-180,-290);}
}
function rmPitch(x,c){
 if(rmFar(c)){
  x.lineWidth=1.6;x.beginPath();x.moveTo(0,290);x.lineTo(360,290);
  x.moveTo(101,290);x.lineTo(89,304);x.lineTo(271,304);x.lineTo(259,290);
  x.moveTo(3,290);x.lineTo(-40,334);x.lineTo(400,334);x.stroke();
  x.beginPath();x.ellipse(180,334,47,13,0,0,Math.PI);x.stroke();
  x.lineWidth=3.5;x.beginPath();x.moveTo(0,465);x.lineTo(360,465);x.stroke();
  x.beginPath();x.ellipse(180,465,151,54,0,0,7);x.stroke();x.fillStyle=x.strokeStyle;
  for(const [y,s] of [[318,3],[465,7]]){x.beginPath();x.ellipse(180,y,s,s*.48,0,0,7);x.fill();}
  return true;
 }
 if(c.type!=='corner')return false;
 x.save();if(c.dir<0){x.translate(360,0);x.scale(-1,1);}
 x.beginPath();x.moveTo(0,272);x.lineTo(316,272);x.lineTo(32,387);x.lineTo(360,541);x.lineTo(360,640);x.lineTo(0,640);x.fillStyle='#063c3766';x.fill();
 x.beginPath();x.moveTo(316,272);x.lineTo(32,387);x.lineTo(360,541);x.moveTo(131,347);x.lineTo(205,383);x.lineTo(360,314);x.moveTo(82,367);x.lineTo(255,450);x.lineTo(360,399);x.stroke();
 x.beginPath();x.ellipse(32,387,43,16,0,-1.17,1.17);x.stroke();
 x.fillStyle='#f9d83c';x.fillRect(30,302,4,86);x.fillStyle='#ff4520';x.beginPath();x.moveTo(30,300);x.lineTo(67,310);x.lineTo(30,321);x.fill();x.restore();
 return true;
}
// Projected knee and boot targets, blended into the regular stride.
const rmLegs=(d,k,left,right)=>({k,d,feet:[left,right]});
const rmWide=()=>[ARMS.wide,ARMS.wide];
function rmKick(d,k){
 return {walk:1-k,rot:-d*.11*k,turn:-d*.15,legs:rmLegs(d,k,[-25,94,-27,137],[20,91,36,128]),arms:k>.35?rmWide():null};
}
const rmStrike=(t,f)=>rmUnit((t-.8)*5)*(1-rmUnit((f-.07)*3));
const rmResult=(h,ball,fire=0,trail=1)=>({men:h.men,ball,trail,fire});
function rmFarField(h,p,t){
 const {d,foe}=h;
 [[-112,353],[90,365],[-57,327],[123,414]].forEach(([u,v],i)=>foe(i,{u:rmX(d,u-(i%2?1:-1)*t*28),v:v-t*16,grow:.57+i*.055,turn:.86-t*.8,walk:.85,step:p*3+t*2}));
}
function rmHalf(c,p,f,a,h){
 const {d,hero,keep,shoot}=h,t=rmUnit((f-.08)/.92),s=rmUnit((f-.64)/.36),k=rmStrike(p,f);
 rmFarField(h,p,f);
 hero({u:rmX(d,-68+31*p-57*f),v:495-25*p+15*f,step:p*3,...rmKick(d,k)});
 keep({u:rmX(d,-16+25*t),v:355-60*t,grow:.68-.23*t,turn:1-rmUnit(f*3),walk:1.35*(1-s),step:p+f*4,arms:s? [ARMS.up,ARMS.up]:null,hop:Math.sin(s*2.7)*11,rot:d*.81*s,low:.75*h.late});
 const ball=shoot([rmX(d,9),470,4],[rmX(d,40),290,29],194,-d*62);
 return rmResult(h,ball,f>0&&f<1?1:0);
}
// Both scorpions fold the knees above the back as the chest dives forward.
function rmScorpion(d,k,down){
 const l=k*(1-down);
 return {turn:-d*.37,rot:d*(1.72*k-.22*down),hop:18*l,low:.43*k+.4*down,
  legs:rmLegs(d,l,[-44,81,-82,62],[-23,97,-62,91]),arms:k>.4?[ARMS.back,ARMS.back]:null,face:'firm'};
}
function rmReach(h,f){
 const k=rmUnit((f-.37)/.63),e=easeOut(k);
 h.keep({u:rmX(h.d,38*e),v:290,rot:h.d*1.31*e,hop:Math.sin(k*2.7)*16,low:.78*h.late,arms:[ARMS.up,ARMS.up]});
}
function rmAcrobat(c,p,f,a,h){
 const {d,hero,foe,arch,shoot,corner}=h,scorp=c.type==='scorp',head=c.type==='dive';
 const jump=Math.sin(rmUnit((p-.64)/.36)*Math.PI/2),down=rmUnit((f-.08)*1.8),up=jump*(1-down);
 const u=rmX(d,-20-50*(1-p)+f*34),v=432-20*p-6*f;
 const pose=scorp?rmScorpion(d,jump,down):head?
  {rot:d*jump*(1.33+.2*down),turn:-d*.3,hop:11*up,low:.48*jump+.34*down,arms:jump>.25?[ARMS.back,ARMS.back]:null,nod:jump,legs:rmLegs(d,jump,[3,95,32,128],[23,92,50,118])}:
  {rot:-d*jump*(1.06+.44*down),turn:-d*.12,hop:46*up,low:.77*down,arms:jump>.25?rmWide():null,legs:rmLegs(d,up,[-42,82,-76,100],[41,84,82,91])};
 hero({u,v,walk:1-jump,step:p*3,...pose});
 foe(0,{u:rmX(d,146-8*p+23*f),v:353,turn:.72,hop:15*up,arms:up>.4?rmWide():null});
 foe(1,{u:rmX(d,-130),v:357,walk:.6,step:p*2});rmReach(h,f);
 const from=scorp?[rmX(d,-76),412,145]:head?[rmX(d,44),412,89]:[rmX(d,75),412,158];
 const ball=f?shoot(from,[corner,290,head?16:scorp?66:83],head?0:12):arch([rmX(d,scorp?-215:213),444,37],from,p,head?49:82);
 return rmResult(h,ball,f>0&&!head?1:0);
}
function rmTrick(c,p,f,a,h){
 const {d,hero,foe,dive,arch,shoot,corner}=h,heel=c.type==='heel',cross=c.type==='rabona',k=rmStrike(p,f);
 const x=heel?-28:cross?-38:33,y=heel?400:445,u=rmX(d,x),v=y+24*(1-p);
 const pose=heel?{turn:1-d*.14,rot:-d*.11*k,legs:rmLegs(d,k,[9,93,30,118],[-23,97,-27,138])}:
  cross?{turn:-d*.04,rot:d*.21*k,legs:rmLegs(d,k,[4,97,53,128],[29,93,13,137])}:rmKick(d,k);
 hero({u:u-d*(1-p)*42,v,walk:1-k,step:p*3,arms:k>.3?rmWide():null,...pose});
 foe(0,{u:rmX(d,heel?-110:145-9*p+36*f),v:heel?356:393,walk:.7,step:p*3,rot:d*f*.28});
 foe(1,{u:rmX(d,heel?139:-130),v:360,turn:.7});if(heel)dive(-d);else rmReach(h,f);
 const from=[u+d*(heel?19:cross?25:39),y,heel?10:4];
 const ball=f?shoot(from,[corner,290,heel?12:cross?65:82],heel?2:cross?28:41,heel?-d*11:cross?d*24:-d*109):
  arch([rmX(d,heel?-192:cross?69:105),y+33,4],from,p,heel?9:0);
 return rmResult(h,ball);
}
function rmDribble(c,p,f,a,h){
 const {d,hero,foe,keep,shoot}=h,spin=c.type==='roulette',turn=rmUnit((p-.27)/.49),k=rmStrike(p,f);
 const x=spin?-67+124*p:Math.sin(p*Math.PI*4.5)*63,v=spin?485-79*p:503-148*p;
 hero({u:rmX(d,x-f*28),v:v-f*7,turn:d*(spin?2*turn-.1:-.12),walk:1.04-k,step:p*4,rot:d*(spin?.21*Math.sin(turn*6.28):.21*Math.cos(p*Math.PI*4.5)),arms:spin&&turn>0&&turn<1?rmWide():null});
 if(spin){
  foe(0,{u:rmX(d,36-134*turn),v:405+58*turn,walk:.9,step:p*3,rot:-d*turn*.76,low:.55*turn});
  foe(1,{u:rmX(d,-112+52*p),v:374,walk:1,step:p*3});rmReach(h,f);
 }else{
  [.10,.32,.54,.76].forEach((at,i)=>{
   const l=rmUnit((p-at+.09)/.18),side=i%2?-1:1,miss=rmUnit((p-at)/.34+f*.42);
   foe(i,{u:rmX(d,-side*(10+72*l+94*miss)),v:489-148*at+44*miss,grow:.81,walk:1-.7*l,step:p*3,rot:-side*d*l*(i===1?.96:.29),low:(i===1?.65:.12)*l});
  });
  const out=rmUnit((p-.65)/.35);keep({u:rmX(d,-48*out),v:290+58*out,rot:-d*out*1.35,low:.8*out,arms:rmWide()});
 }
 const bx=rmX(d,x+18+(spin?27*Math.sin(turn*6.28):5*Math.sin(14*p)*(1-p))),from=[bx,v,4];
 const ball=f?shoot(from,[rmX(d,spin?92:100),290,spin?47:14],spin?19:3):{u:bx,v:v+5*Math.sin(turn*6.28),z:4+Math.abs(Math.sin(p*22))*3};
 return rmResult(h,ball);
}
function rmCorner(c,p,f,a,h){
 const {d,hero,keep,foe,shoot}=h,k=rmStrike(p,f),jump=Math.sin(rmUnit((f-.44)/.56)*Math.PI);
 hero({u:rmX(d,-86-12*p),v:446-47*p,step:p*2,...rmKick(-d,k)});
 [-8,44,106].forEach((u,i)=>foe(i,{u:rmX(d,u-33*f),v:355-i*13,turn:.54*d,hop:jump*(i===1?22:8),grow:.77,walk:.6,step:p*2}));
 keep({u:rmX(d,12+51*f),v:320-23*f,grow:.7,hop:jump*16,rot:d*f*.88,low:.7*h.late,arms:[ARMS.up,ARMS.up]});
 const end=[rmX(d,107),284,52],ball=shoot([rmX(d,-132),397,4],end,129,d*39);
 if(a>0)ball.v=284;
 return rmResult(h,ball);
}
function rmPower(c,p,f,a,h){
 const {d,hero,foe,dive,arch,shoot,corner}=h,bar=c.type==='bar',k=rmStrike(p,f);
 hero({u:rmX(d,-92+45*p),v:498-34*p,step:3*p,...rmKick(d,k)});
 if(bar){
  foe(0,{u:rmX(d,112-36*p),v:402,walk:.8,step:p*3,low:f*.66,rot:-d*f});foe(1,{u:rmX(d,-104),v:355});rmReach(h,f);
 }else{
  for(let i=0;i<4;i++)foe(i,{u:rmX(d,-42+i*27-23*f),v:374,turn:1,hop:Math.sin(Math.PI*rmUnit(f*1.9))*22,arms:[ARMS.hip,ARMS.hip]});
  dive(-d);
 }
 const from=[rmX(d,-4),464,4],post=[rmX(d,65),295,97];
 let ball;
 if(bar)ball=f<.76?arch(from,post,f/.76,16):f<1?arch(post,[rmX(d,75),290,14],(f-.76)/.24):shoot(from,[rmX(d,75),290,14],0);
 else{
  ball=shoot(from,[corner,290,58],124);
  const wobble=Math.sin(f*Math.PI);
  ball.u+=d*wobble*(Math.sin(f*16)*15+Math.sin(f*23)*7);
  ball.z+=wobble*Math.sin(f*19)*9;
 }
 return rmResult(h,ball,f>0&&f<1?1:0);
}
// Pass and finish share the kick boundary. The first touch comes earlier on longer passes.
function rmAssist(c,p,f,a,h){
 const {d,hero,men,foe,keep,dive,arch,shoot}=h,far=c.type==='long',cross=c.type==='cross',back=c.type==='backheel',lob=c.type==='lob';
 const split=far?.29:cross?.35:.44,q=rmUnit(p/split),g=rmUnit((p-split)/(1-split)),k=rmStrike(q,g);
 const u=rmX(d,far?-98:cross?-138:back?-30:-68),v=far?480:cross?419:back?397:459;
 const from=[u+d*(back?19:cross?35:43),v,back?12:4],to=[rmX(d,far?32:cross?46:68),far?338:cross?367:381,cross?139:4];
 const pose=back?{turn:1-d*.2,rot:-d*.11*k,legs:rmLegs(d,k,[7,94,34,117],[-20,97,-25,137])}:
  c.type==='noLook'?{turn:d*(.17+.46*q),rot:-d*.12*k,legs:rmLegs(d,k,[24,94,44,130],[-25,98,-29,137]),arms:[ARMS.back,ARMS.wide]}:rmKick(d,k);
 hero({u:u-19*d*(1-q)-d*(back?41:0)*g,v:v+28*(1-q),walk:1-k,step:q*2,...pose,...(f?{arms:[ARMS.up,ARMS.up]}:{})});
 const jump=cross?Math.sin(rmUnit((p-.75)*2+f*.95)*Math.PI):0;
 men.push({who:c.mate,u:to[0]+d*((1-p)*(back?55:69)-(cross?9:far?12:27)),v:to[1]+(1-p)*(back?76:far?61:68),turn:-d*.11,walk:1,step:p*4,grow:far?.62:1,
  ...(cross?{arms:rmWide(),hop:jump*18,nod:jump,rot:d*.21*jump}:rmKick(d,rmStrike(p,f)))});
 if(far){
  rmFarField(h,p,g);keep({u:rmX(d,16*f),v:292,grow:rmGoalScale,rot:d*1.25*f,low:.63*f,arms:[ARMS.up,ARMS.up]});
 }else{
  for(let i=0;i<(lob?3:2);i++)foe(i,{u:rmX(d,(cross?-54:back?-95:-46)+i*(lob?41:64)-22*g),v:cross?361+i*28:back?352:407+i*6,walk:.68,step:p*2,hop:lob?Math.sin(g*Math.PI)*16:0,turn:1-.81*g});
  dive(-d);
 }
 const ball=f?shoot(to,[rmX(d,far?41:89),290,far?19:cross?16:55],cross?0:6):
  arch(from,to,g,far?184:cross?80:lob?171:back?4:9,far?-d*49:cross?-d*19:0);
 return rmResult(h,ball);
}
// The striker runs onto a rolling ball. The save/clearance starts exactly at the contact point.
function rmShot(h,p,f,v,x=-49){
 const {d,foe}=h,u=rmX(d,x),y=v+48*(1-p),k=rmStrike(p,f);
 foe(0,{u:u-d*(40+36*(1-p)),v:y,step:p*3,...rmKick(d,k)});
 return [u-d*36*(1-p),y,4];
}
function rmDeflect(h,from,spot,f,a,side,height=11){
 const q=rmUnit(a/.58);
 return f<1?h.arch(from,spot,f,height):h.arch(spot,[spot[0]+side*174,spot[1]+42,Math.max(4,spot[2]-22)],q,55);
}
function rmSave(c,p,f,a,h){
 const {d,hero,foe,late}=h,k=easeOut(rmUnit((f-.15)/.85)),foot=c.type==='foot',wall=c.type==='wall';
 const from=rmShot(h,p,f,wall?460:424,wall?-50:c.type==='scorpSave'?-85:-43);
 let spot;
 if(foot){
  hero({u:rmX(d,16*k),v:302+40*k,turn:1,rot:-d*.24*k,low:.19*k,arms:rmWide(),legs:rmLegs(d,k,[48,80,83,101],[-36,93,-49,108])});
  spot=[rmX(d,76),342,8];
 }else if(wall){
  const out=p*.58+f*.42;
  hero({u:rmX(d,-14*out),v:294+99*out,walk:1-k,turn:1,step:p*4,arms:k>.32?[ARMS.high,ARMS.high]:rmWide(),low:.27*k,hop:Math.sin(k*2.7)*10,
   legs:rmLegs(d,k,[43,81,73,109],[-43,81,-73,109])});
  spot=[rmX(d,45),393,116];
 }else if(c.type==='fly'){
  const up=rmUnit((f-.2)/.8),l=Math.sin(up*1.57);
  hero({u:rmX(d,-34+44*l),v:292,turn:1,rot:d*.42*l,hop:36*l*(1-late),low:.3*late,arms:k>.2?[ARMS.up,ARMS.up]:rmWide(),face:'shout'});
  spot=[rmX(d,31),292,117];
 }else if(c.type==='claw'){
  const reach=rmUnit((f-.12)/.88),l=Math.sin(reach*1.57),arms=d>0?[ARMS.up,ARMS.back]:[ARMS.back,ARMS.up];
  hero({u:rmX(d,54*l),v:292,turn:1,rot:d*(.96*l+.44*late),hop:29*l*(1-late),low:.8*late,arms:k>.3?arms:rmWide(),face:'shout'});
  spot=[rmX(d,102),292,89];
 }else{
  const dive=rmUnit((f-.25)/.75);
  hero({u:rmX(d,-11*dive),v:342+31*dive,...rmScorpion(-d,dive,late)});
  spot=[rmX(d,34),373,127];
 }
 if(!wall)foe(1,{u:rmX(d,124),v:374,walk:.65,turn:.05,step:p*2});
 return rmResult(h,rmDeflect(h,from,spot,f,a,d,foot?0:17),f>0&&f<1?1:0);
}
function rmDouble(c,p,f,a,h){
 const {d,foe,hero,late,arch}=h,first=rmUnit(f/.34),bounce=rmUnit((f-.34)/.29),again=rmUnit((f-.63)/.37);
 const from=rmShot(h,p,first,448,-61),hand=[rmX(d,-59),309,69],boot=[rmX(d,74),407,9],end=[rmX(d,85),303,40];
 const l=Math.sin(first*1.57)*(1-bounce),r=Math.sin(again*1.57);
 hero({u:rmX(d,-26*l+39*r),v:309-6*r,turn:1,arms:[ARMS.up,ARMS.up],rot:d*(r*1.24-l*1.04),low:.54*l+.72*r+.1*late,hop:9*Math.sin(again*Math.PI)});
 foe(1,{u:rmX(d,135-24*bounce+46*again),v:425-18*bounce+24*again,step:p*2+bounce,...rmKick(-d,rmStrike(bounce,again))});
 const ball=f<.34?arch(from,hand,first,19):f<.63?arch(hand,boot,bounce,24):rmDeflect(h,boot,end,again,a,d,4);
 return rmResult(h,ball);
}
function rmSweep(c,p,f,a,h){
 const {d,hero,foe,arch}=h,t=.48*p+.52*f,k=rmStrike(f,a*2);
 hero({u:rmX(d,28-41*t),v:294+141*t,turn:1-d*.2,rot:-d*.12*k,walk:1.26-k,step:t*5,arms:k>.25?rmWide():null,legs:rmLegs(d,k,[19,89,43,123],[-23,97,-33,137])});
 foe(0,{u:rmX(d,-137+55*t),v:510-51*t,turn:-d*.18,walk:1.2,step:t*5,low:.65*h.late,rot:-d*h.late});
 const spot=[rmX(d,30),435,7],ball=f<1?arch([rmX(d,142),525,4],spot,t,12):arch(spot,[rmX(d,189),354,87],rmUnit(a/.57),45);
 return rmResult(h,ball);
}
function rmStop(c,p,f,a,h){
 const {d,hero,keep,foe,late,arch}=h,k=easeOut(f),t=p*.56+f*.44;
 let ball;
 if(c.type==='last'){
  const from=rmShot(h,p,f,419,0),spot=[rmX(d,108),291,47];
  keep({u:rmX(d,-46-50*p),v:326+35*p,rot:-d*1.44*p,low:.85*p});
  hero({u:rmX(d,26+49*t),v:332-40*t,turn:1,rot:-d*.58*k,walk:1-k,step:t*4,arms:rmWide(),legs:rmLegs(d,k,[55,65,91,54],[-34,94,-64,122])});
  ball=rmDeflect(h,from,spot,f,a,d,14);
 }else if(c.type==='air'){
  const rise=Math.sin(rmUnit((f-.21)/.79)*1.57)*(1-late),spot=[rmX(d,13),388,177];
  hero({u:rmX(d,-88+88*t),v:430-42*t,hop:36*rise,walk:1-rise,step:t*4,nod:rise,arms:rmWide(),rot:d*.21*rise});
  foe(0,{u:rmX(d,89-51*t),v:378,hop:17*rise,walk:.74,turn:-d*.1,step:t*3});keep({u:147,v:290});
  const cross=[rmX(d,98),410,123];
  ball=f?rmDeflect(h,cross,spot,f,a,-d,31):arch([rmX(d,238),433,15],cross,p,21);
 }else{
  const from=rmShot(h,p,f,452,-7),spot=[rmX(d,40),372,76];
  hero({u:rmX(d,130-101*k),v:390-18*k,turn:1-d*.05,rot:-d*.33*k,low:.19*k,walk:1-k,step:p*3,arms:[ARMS.hip,ARMS.hip],legs:rmLegs(d,k,[37,89,57,126],[-34,97,-53,130])});
  keep({u:180,v:290,rot:d*.3*f});
  ball=rmDeflect(h,from,spot,f,a,-d,7);
 }
 return rmResult(h,ball);
}
function rmSteal(c,p,f,a,h){
 const {d,hero,foe,keep,arch}=h,step=c.type==='step',t=.5*p+.5*f,q=rmUnit(a/.52);
 const spot=[rmX(d,16),406,4],run=rmX(d,-3-70*q);
 keep({u:180,v:290});
 if(step){
  const from=rmShot(h,p,f,458,-93);
  foe(1,{u:rmX(d,69-27*t),v:369,walk:1,step:p*3+f,turn:.11});
  hero({u:run+d*132*(1-f),v:369+37*f+60*q,turn:1-d*.17,walk:1.2,step:p*2+f*2+q*2,rot:-d*.18});
  spot[0]+=d*4;spot[1]+=3;
  return rmResult(h,f<1?arch(from,spot,f,5):arch(spot,[rmX(d,-52),471,4],q,3));
 }
 const meet=rmUnit((f-.18)/.82);
 foe(0,{u:rmX(d,-18+meet*4-44*q),v:499-96*t+30*q,turn:-d*.09,walk:1-q,step:t*5,rot:-d*(meet*.11+q),low:.77*q});
 hero({u:rmX(d,84-49*t-5*meet+53*q),v:506-100*t-39*q,walk:1.05,step:t*5+.5+q,rot:-d*.21*meet,turn:d*.09});
 return rmResult(h,f<1?arch([rmX(d,-6),501,4],spot,t,2):arch(spot,[rmX(d,72),365,4],q,3));
}
const REEL_MOVES={
 half:{k:'goal',act:rmHalf},scorp:{k:'goal',act:rmAcrobat},rabona:{k:'goal',act:rmTrick},
 trivela:{k:'goal',act:rmTrick},roulette:{k:'goal',act:rmDribble},heel:{k:'goal',act:rmTrick},
 slalom:{k:'goal',act:rmDribble},corner:{k:'goal',act:rmCorner},dive:{k:'goal',act:rmAcrobat},
 bar:{k:'goal',act:rmPower},knuckle:{k:'goal',act:rmPower},scissors:{k:'goal',act:rmAcrobat},
 noLook:{k:'pass',act:rmAssist},lob:{k:'pass',act:rmAssist},backheel:{k:'pass',act:rmAssist},
 long:{k:'pass',act:rmAssist},cross:{k:'pass',act:rmAssist},
 foot:{k:'save',act:rmSave},scorpSave:{k:'save',act:rmSave},double:{k:'save',act:rmDouble},
 fly:{k:'save',act:rmSave},claw:{k:'save',act:rmSave},wall:{k:'save',act:rmSave},sweep:{k:'save',act:rmSweep},
 block:{k:'tackle',act:rmStop},shoulder:{k:'tackle',act:rmSteal},step:{k:'tackle',act:rmSteal},
 air:{k:'tackle',act:rmStop},last:{k:'tackle',act:rmStop}
};
// A short impact star at each change of direction, in pitch coordinates.
function rmImpact(x,c,f){
 const at=c.type==='bar'&&f>=.76?.76:c.type==='double'&&f>=.34?(f>=.63?.63:.34):0;
 const t=(f-at)/.115;if(t<=0||t>=1)return;
 const b=reelAct(c,1,at,0).ball,s=reelScale(b.v);
 x.save();x.translate(b.u,b.v-b.z-9*s);x.scale(s,s);x.globalAlpha=(1-t)*.93;
 x.fillStyle='#ffec87';x.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.2,r=14+15*t,l=r+(i%2?11:21);
  x.moveTo(Math.cos(a-.15)*r,Math.sin(a-.15)*r);x.lineTo(Math.cos(a)*l,Math.sin(a)*l);x.lineTo(Math.cos(a+.15)*r,Math.sin(a+.15)*r);
 }
 x.fill();x.restore();
}
function rmNetHit(c,ball){
 const u=ball.u-180,v=ball.v-ball.z-290;
 if(rmFar(c))return [180+u/rmGoalScale,290+v/rmGoalScale];
 if(c.type==='corner'){
  const dx=(u-c.dir*54)/.62;
  return [180+dx,290+(v-15+c.dir*.25*dx)/.68];
 }
 return [ball.u,mixTo(ball.v-ball.z,250,.1)];
}
// Fit the ball and the whole rotated player, anticipating the next quarter second.
// Only the small loop needs this; the film can cut in close on the finish.
const rmCameras=new WeakMap();
function rmBounds({men,ball}){
 const m=men.find(o=>o.me),s=reelScale(m.v)*(m.grow||1),sin=Math.sin(m.rot||0),cos=Math.cos(m.rot||0);
 const y=m.v-(m.hop||0)-(140-112*(m.low||0))*s;
 const r=15*reelScale(ball.v),b=ball.v-ball.z-.6*r;
 let left=ball.u-r,right=ball.u+r,top=Math.min(177,b-r),bottom=b+r;
 const include=(u,v,w)=>{
  const x=m.u+(u*cos-v*sin)*s,h=y+(u*sin+v*cos)*s;
  left=Math.min(left,x-w*s);right=Math.max(right,x+w*s);top=Math.min(top,h-w*s);bottom=Math.max(bottom,h+w*s);
 };
 include(0,-82,35);include(0,0,49);
 for(const d of [-1,1]){
  include(31*d,140,17);
  if(m.legs)include(80*d,90,18);
  if(m.arms){
   const [u,v,z]=m.arms[d>0?1:0][1],angle=m.turn*Math.PI;
   include(d*u*Math.cos(angle)+z*Math.sin(angle),v,21);
  }
 }
 return {left,right,top,bottom};
}
function rmCamera(c,t,H){
 let views=rmCameras.get(c);
 const rate=16;
 if(!views||views.H!==H){
  const count=Math.ceil(c.end*rate)+1,boxes=Array.from({length:count},(_,i)=>{
   const at=i/rate;
   return rmBounds(reelAct(c,rmUnit(at/c.kick),rmUnit((at-c.kick)/(c.hit-c.kick)),Math.max(0,at-c.hit)));
  });
  const targets=boxes.map((_,i)=>{
   const span=boxes.slice(Math.max(0,i-4),i+5);
   const l=Math.min(...span.map(b=>b.left)),r=Math.max(...span.map(b=>b.right)),u=Math.min(...span.map(b=>b.top)),v=Math.max(...span.map(b=>b.bottom));
   const z=Math.min(1.19,(360-32)/(r-l),(H-32)/(v-u)),w=180/z,h=H*.5/z;
   return {z,x:clamp(180,r+14-w,l-14+w),y:clamp(320,v+14-h,u-14+h)};
  });
  views=targets.map((_,i)=>{
   const span=targets.slice(Math.max(0,i-2),i+3),avg=k=>span.reduce((s,b)=>s+b[k],0)/span.length;
   return {x:avg('x'),y:avg('y'),z:avg('z')};
  });
  views.H=H;rmCameras.set(c,views);
 }
 const n=clamp(t*rate,0,views.length-1),lo=views[Math.floor(n)],hi=views[Math.ceil(n)],mix=k=>mixTo(lo[k],hi[k],n%1);
 return {u:mix('x'),v:mix('y'),z:mix('z')};
}
