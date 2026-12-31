// Sylwester 2026/27. Loaded before ui.js – resolve all deck helpers lazily.
const {EA_THEMES,EA_SCENES,EA_EFFECTS,EA_ARMS,EA_GEAR,EA_PROPS,EA_POSES,EA_HATS,
 eaParty,eaPattern,eaFrame,eaSuperFrame,eaSuperBall,eaBanner,eaReveal}=(()=>{
'use strict';
const EA_THEMES={
 nye:['Sylwestrowa noc',['#231250','#130a36'],'#ffe082','#fff7f9','eaMidnight'],
 piccolo:['Piccolo',['#126765','#062d37'],'#fff590','#f6fff4','eaMidnight'],
 dance:['Król parkietu',['#71128d','#2f073f'],'#7efcff','#fff1ff','eaMidnight'],
 sparkler:['Zimne ognie',['#142956','#081634'],'#ffbc74','#fff7e6','eaMidnight'],
 sleigh:['Kulig',['#204c84','#0b254a'],'#a5efff','#f4faff','eaMidnight'],
 sunrise:['Pierwszy trening',['#ff9859','#551935'],'#ffdd9b','#fff7ed','eaMidnight'],
 ice:['Noworoczny mors',['#50c0d8','#043954'],'#8effec','#f2ffff','eaMidnight'],
 king:['Król Sylwestra',['#10225b','#080e24'],'#ffd45e','#fff6da','eaMidnight'],
 rocket:['Jedna na miliard',['#ff4935','#380b24'],'#ffea49','#ffffff','eaRocket'],
 trick:['Król hat-tricków',['#008c79','#032a34'],'#dfff56','#f3fffa','net'],
 derbyking:['Król derbów',['#b40c38','#2d071a'],'#ffae79','#fff6f1','cracks'],
 late:['Ostatnia minuta',['#2934af','#080e3a'],'#79faff','#f8fbff','lines'],
 skipper:['Kapitan',['#a85e26','#241323'],'#ffcb73','#fff7e2','rays'],
 super:['Super Złota Piłka',['#113558','#030e21'],'#91edff','#eefaff','eaSuper'],
 elite:['Piłkarz dekady',['#381074','#100723'],'#efbaff','#fff7ff','eaDecade'],
 storm:['Burza',['#272254','#0b1230'],'#9ef6ff','#ffffff','eaPlasma'],
 chrome:['Chrom',['#4d6c92','#172138'],'#cef7ff','#ffffff','eaChrome'],
 graffiti:['Graffiti',['#302344','#210e31'],'#dfff42','#ffffff','eaGraffiti']
};
const TAU=Math.PI*2,ink='#070b16',white='#ffffff',lemon='#ffe055',pink='#ff497c',aqua='#69f8ff',
 foil=['#ec992f','#ffefa0','#fffde3','#ffbd2f','#ad5414','#ffdd67','#ffffd9'],
 metal=['#809dff','#fff','#83d9ff','#5963b2','#e1eaff','#fff','#7aaafa'];
function at(x,u,v,z,angle,fn){
 x.save();x.translate(u,v);x.rotate(angle);x.scale(z,z);fn();x.restore();
}
function gradient(x,u,v,a,b,colors){
 const g=x.createLinearGradient(u,v,a,b);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
const vertical=(x,h,...colors)=>gradient(x,0,0,0,h,colors);
function box(x,c,...args){x.fillStyle=c;x.fillRect(...args);}
function path(x,p,c,edge,width=2){
 if(typeof p==='string')p=new Path2D(p);
 if(c){x.fillStyle=c;x.fill(p);}
 if(edge){x.strokeStyle=edge;x.lineWidth=width;x.lineJoin='round';x.lineCap='round';x.stroke(p);}
 return p;
}
function oval(x,u,v,a,b,c,edge,w,t=0){
 const p=new Path2D();p.ellipse(u,v,a,b,t,0,TAU);return path(x,p,c,edge,w);
}
function word(x,str,u,v,s,c,max=300,stroke,w=3){
 x.textAlign='center';x.textBaseline='middle';x.font='900 '+s+'px "Arial Black",system-ui,sans-serif';
 if(stroke){x.strokeStyle=stroke;x.lineWidth=w;x.lineJoin='round';x.strokeText(str,u,v,max);}
 x.fillStyle=c;x.fillText(str,u,v,max);
}
function glow(x,u,v,s,c,opacity='aa'){
 const g=x.createRadialGradient(u,v,0,u,v,s);g.addColorStop(0,c+opacity);g.addColorStop(1,c+'00');
 box(x,g,u-s,v-s,s*2,s*2);
}
function radial(n,u,v,s,k,theta=0){
 const p=new Path2D();
 for(let i=0;i<2*n;i++){
  const t=theta+i*Math.PI/n,d=i%2?s*k:s;p.lineTo(u+Math.cos(t)*d,v+Math.sin(t)*d);
 }
 p.closePath();return p;
}
const flash=(x,u,v,s,c=white)=>path(x,radial(4,u,v,s,.22),c);
function stars(x,r,n,w=360,h=310){
 for(let i=0;i<n;i++){
  const u=w*r(),v=h*r();if(i%13)oval(x,u,v,r()*1.25+.3,1,white+'a0');
  else flash(x,u,v,3+r()*5);
 }
}
// A firework consists of a luminous head, curved trails and falling tips.
function bloom(x,r,u,v,s,c,n=36){
 glow(x,u,v,s*1.25,c,'70');
 const long=new Path2D(),tips=new Path2D();
 for(let i=0;i<n;i++){
  const t=i*TAU/n+r()*.08,d=s*(.55+r()*.48),a=Math.cos(t)*d,b=Math.sin(t)*d,f=s*.18;
  long.moveTo(u+a*.12,v+b*.12);long.quadraticCurveTo(u+a*.67,v+b*.67,u+a,v+b+f);
  tips.moveTo(u+a*.88,v+b*.88+f*.7);tips.lineTo(u+a,v+b+f);
  oval(x,u+a*1.08,v+b*1.08+f*1.27,1+r(),1.7,i%3?c:white);
 }
 path(x,long,null,c+'66',3);path(x,long,null,c,1);path(x,tips,null,'#fffada',1.8);
 flash(x,u,v,s*.23);glow(x,u,v,s*.28,white);
}
function confetti(x,r,n,palette=[pink,aqua,lemon,white],s=1){
 for(let i=0;i<n;i++){
  const u=r()*360,v=r()*310;
  if(u>153&&u<272&&v<205)continue;
  at(x,u,v,s*(.55+r()*.7),r()*TAU,()=>box(x,palette[i%palette.length],-2,-4,4,9));
 }
}
function rays(x,r,u,v,n,c){
 for(let i=0;i<n;i++)at(x,u,v,1,TAU*i/n,()=>{
  path(x,'M'+(28+r()*110)+' 0L490 -'+(5+r()*34)+'V16Z',c);
 });
}
function pattern(x,p,c,r){
 const accent=EA_THEMES[c.ed||c.kind]?.[2]||white;
 x.save();
 switch(p){
 case 'eaMidnight':
  rays(x,r,187,172,26,accent+'16');stars(x,r,86);break;
 case 'eaRocket':
  box(x,vertical(x,315,'#50157c','#fc2250','#ff7a0e','#ff3156'),0,0,360,330);
  rays(x,r,164,203,32,'#ffec3966');
  for(let i=0;i<48;i++)for(let j=0;j<39;j++){
   const u=8*i+4*(j%2),v=8*j;oval(x,u,v,1.9+Math.cos(u/39),2.1,'#640e4866');
  }
  path(x,radial(15,164,203,156,.41,.13),'#ff852b','#bf192f',4);
  path(x,radial(15,164,203,148,.33,.13),'#ffe63e');break;
 case 'eaPlasma':
  box(x,vertical(x,318,'#0b1128','#51438c','#0a1133'),0,0,360,318);
  for(let i=0;i<58;i++)glow(x,360*r(),160*r(),30+80*r(),i%3?'#131132':'#7b66ff','bd');
  for(const [u,v] of [[145,0],[334,0],[244,-52],[33,136]]){
   const bolt=new Path2D();let a=u;bolt.moveTo(a,v);
   for(let j=1;j<=16;j++){
    const b=v+j*18;a+=r()*54-31;bolt.lineTo(a,b);
    if(j%4===0){bolt.lineTo(a+44,b+27);bolt.lineTo(a+35,b+41);bolt.lineTo(a+66,b+81);bolt.moveTo(a,b);}
   }
   for(const [w,k] of [[16,'#306aff50'],[7,'#609affaa'],[4,aqua],[2,white]])path(x,bolt,null,k,w);
  }
  break;
 case 'eaChrome':
  for(let i=-2;i<8;i++){
   const v=i*47;
   const g=gradient(x,75,v-34,84,v+53,['#e7fcff','#8194ad','#212841','#050c20','#84a4c7','#ffffff','#abd3e4','#4d6383']);
   path(x,'M-20 '+v+'c128 -136 223 97 405 -40v120H-20Z',g,'#c7eaff',1);
  }
  for(const [u,v,s] of [[116,169,17],[305,62,24],[315,245,30],[287,100,10],[94,270,9]]){
   oval(x,u,v,s,s,gradient(x,u,v-s,u,v+s,metal),'#121935',1.5);flash(x,u-s*.48,v-s*.7,s*.57);
  }
  break;
 case 'eaGraffiti':
  for(let i=0;i<15;i++)for(let j=-1;j<6;j++)box(x,r()<.5?'#392c50':'#453254',j*68+34*(i%2),i*23,66,21);
  for(const [d,k] of [['M35 257L153 54L115 151L292 22L232 96L315 64L154 254L322 150L260 286','#ff3385'],['M119 126L90 208L166 159L111 265L321 100L281 203L340 175','#20e5ef']]){
   path(x,d,null,ink,39);path(x,d,null,k,27);path(x,d,null,'#ffffff90',3);
   for(let j=0;j<65;j++){
    const u=r()*340+10,v=r()*260+19;oval(x,u,v,1+r()*3,2+r()*2,k);
    if(j%12===0)box(x,k,u,v,3,r()*60);
   }
  }
  path(x,'M263 83L246 38L281 55L290 27L303 50L331 30L326 70Z',null,'#dfff42',5);
  break;
 case 'eaSuper': case 'eaDecade':
  for(let i=0;i<7;i++)for(let j=-1;j<6;j++){
   const u=j*80+40*(i%2),v=i*56;
   path(x,'M'+u+' '+v+'l40 56 -40 56 -40 -56Z',gradient(x,u-44,v,u+44,v+66,['#9ddefb50','#08062060','#020414bb']),'#ccdfff28',1);
  }
  glow(x,214,129,190,p==='eaDecade'?'#d85aff':'#37deff');stars(x,r,105);break;
 default:x.restore();return false;
 }
 if(/^(eaPlasma|eaGraffiti|eaChrome)$/.test(p))glow(x,50,112,135,'#080c25','ff');
 x.restore();return true;
}
function party(x,c,r){
 x.save();x.globalAlpha=.74;
 bloom(x,r,313,72,48,pink,22);bloom(x,r,55,247,40,lemon,22);
 confetti(x,r,43,undefined,.8);
 for(const [u,v,k] of [[115,17,lemon],[318,115,aqua],[39,22,pink]]){
  at(x,u,v,1,.21,()=>path(x,'M0 -12C-38 24 24 22 9 10S-35 47 6 50Q26 48 10 39T-4 75',null,k,3));
 }
 x.restore();
}
// drawFigure has already moved and rotated to the head. Keep the brim at the
// hairline even on tight portraits. Measure clearance along the tilted hat.
function fitHat(x,height,width,angle,paint,short){
 x.save();x.translate(0,-15);x.rotate(angle);
 const m=x.getTransform(),k=x.canvas.width/360;
 let scale=1;
 if(m.d>0)scale=Math.min(scale,(m.f-21*k-width*Math.abs(m.b))/(m.d*height));
 if(m.c)scale=Math.min(scale,((m.c>0?m.e:360*k-m.e)-15*k-width*Math.abs(m.a))/(Math.abs(m.c)*height));
 if(scale<.57){
  // A full-height accessory cannot fit a close-up. Fold the springs or
  // tip the cone sideways, keeping the year and stars legible.
  x.rotate(-angle);
  const t=x.getTransform(),room=(t.f-19*k-32*Math.abs(t.b))/(t.d||1);
  const drop=Math.max(0,Math.min(5,18-room));
  x.translate(0,drop);
  x.scale(1,Math.max(.23,Math.min(1,(room+drop)/26)));short(x);
 }else{
  x.scale(1,scale);paint(x);
 }
 x.restore();
}
function cone(x){
 const gold=gradient(x,-21,0,21,0,foil);
 const p=path(x,'M-21 0L0 -46L21 0Z',gradient(x,-17,0,16,0,['#8d1259','#ff2685','#ec005a','#870776']),ink,3);
 x.save();x.clip(p);
 for(const [v,col] of [[-24,lemon],[-12,aqua],[1,lemon]]){
  path(x,'M-23 '+v+'l47 -21',null,'#431159',10);
  path(x,'M-23 '+v+'l47 -21',null,col,7.5);
 }
 path(x,'M-15 -1L0 -46L-6 0Z','#ffffff70');
 path(x,'M9 0L0 -46L21 0Z','#4a005540');x.restore();
 path(x,'M-22 -5Q0 -10 22 -5L23 4Q0 0 -23 4Z',gold,ink,2.4);
 for(const u of [-14,0,14])path(x,starPath(u,u?-1:-2,4.2),'#6b124c');
 // Loose strips of tinsel around the foil rosette.
 const curls='M0 -43Q-11 -55 -13 -44M1 -43Q7 -58 13 -47M-1 -44L-7 -55M3 -44L6 -54';
 path(x,curls,null,ink,4);path(x,curls,null,lemon,2);
 path(x,radial(9,0,-45,12,.54),lemon,ink,2);flash(x,-1,-46,8);
 flash(x,13,-13,6);flash(x,-19,0,5);
}
function cylinder(x){
 const gold=gradient(x,-26,0,23,0,foil);
 const velvet=gradient(x,-27,0,28,0,['#120d34','#522997','#211455','#070923','#301263']);
 path(x,'M-23 -1L-28 -39Q0 -45 28 -39L23 -1Z',velvet,ink,3);
 path(x,'M-27 -38Q0 -43 27 -38',null,gold,2.5);
 for(let i=0;i<16;i++)oval(x,-24+3*i,-34+i*13%7,.8,.8,i%2?lemon:white);
 path(x,'M-25 -9Q0 -13 25 -9V0H-25Z','#ff216e',ink,1.7);
 word(x,'2027',0,-21,18,'#ffde52',46,ink,2.8);
 path(x,'M-33 -3Q0 -1 33 -3Q32 6 22 5Q0 1 -22 5Q-32 6 -33 -3Z',velvet,ink,2.6);
 path(x,'M-32 -2Q0 1 32 -2',null,gold,2.1);
 path(x,'M21 -5Q23 -28 38 -27L36 -19L31 -17L35 -17Q34 -9 21 -5Z','#ff3785',ink,2.2);
 path(x,'M21 -5L33 -22',null,'#ffd3cf',1.6);
 path(x,starPath(21,-6,9),lemon,ink,2);
 for(const [u,v,s] of [[-20,-35,7],[13,-32,4],[20,-7,5],[-29,1,4]])flash(x,u,v,s);
}
function headband(x){
 for(const d of [-1,1])at(x,d*13,-7,1,d*.38,()=>{
  const coil='M0 0q-9 -4 0 -7t0 -6t0 -6t0 -6';
  path(x,coil,null,ink,5);path(x,coil,null,'#ffeb8c',2.4);
  const star=starPath(0,-26,18);
  path(x,star,d<0?'#ff3e97':'#ffe340',ink,3);
  path(x,starPath(0,-26,12),d<0?'#ff99dc':'#ffaf15');
  path(x,'M0 -41L0 -26L-8 -28Z',white);flash(x,-3,-28,6);
 });
 path(x,'M-19 6Q-15 -19 0 -17Q15 -19 19 6',null,ink,7);
 path(x,'M-19 6Q-15 -19 0 -17Q15 -19 19 6',null,'#fa29a1',4);
 path(x,'M-24 -15Q0 -21 24 -15L21 1Q0 -3 -21 1Z','#45116a',ink,2.5);
 word(x,'2027',0,-9,16,white,40,ink,2.2);
 flash(x,22,-14,5,aqua);flash(x,-21,0,4);
}
const EA_HATS={
 2(x){
  const elastic='M-17 -12Q-15 17 0 21Q15 17 17 -12';
  path(x,elastic,null,ink,2.4);path(x,elastic,null,'#ffdf78',1.2);
  fitHat(x,58,14,.12,cone,q=>{
   at(q,9,-3,.65,1.18,()=>cone(q));
   path(q,'M-21 -6Q0 -11 21 -6V4Q0 0 -21 4Z',gradient(q,-21,0,21,0,foil),ink,2.4);
   for(const u of [-12,0,12])path(q,starPath(u,-2,4.6),'#b20b64');
  });
 },
 3(x){fitHat(x,44,30,-.06,cylinder,q=>{
  path(q,'M-21 0L-25 -23Q0 -27 25 -23L21 0Z','#201044',ink,2.5);
  path(q,'M-24 -22Q0 -26 24 -22',null,lemon,2);
  word(q,'2027',0,-13,15,lemon,41);
  oval(q,0,0,30,4,'#ff2781',ink,2);
  path(q,starPath(23,-4,8),lemon,ink,1.6);flash(q,-22,-19,5);
 });},
 4(x){fitHat(x,50,38,0,headband,q=>{
  path(q,'M-23 4Q0 -5 23 4',null,ink,8);
  path(q,'M-23 4Q0 -5 23 4',null,'#ff33a3',4);
  for(const d of [-1,1]){
   path(q,starPath(d*24,-12,13),d<0?pink:lemon,ink,2.3);flash(q,d*24,-13,5);
  }
  word(q,'2027',0,-8,15,white,37,ink,3.8);
 });}
};

// The rocket points along +X. Its nose is the origin, shared with the reveal.
function missile(x){
 path(x,'M-27 10H-133',null,ink,7);path(x,'M-27 10H-133',null,'#f1ba73',3.4);
 path(x,'M-79 0Q-93 -15 -102 -3T-119 -12',null,ink,4);
 path(x,'M-79 0Q-93 -15 -102 -3T-119 -12',null,'#ffe79d',1.8);
 path(x,radial(9,-120,-12,15,.36),lemon,'#e42a13',2);flash(x,-120,-12,10);
 path(x,'M-80 -12H-24V12H-80Z','#fffbea',ink,4);
 path(x,'M-79 5H-24V10H-79Z','#bec2ff');
 for(let i=0;i<3;i++)at(x,-79+i*19,0,1,0,()=>path(x,'M0 -10H10L21 10H10Z','#ef1c3c'));
 path(x,'M-84 -13H-77V13H-84Z','#463685',ink,3);
 path(x,'M-33 -20L2 0L-33 20Z',gradient(x,0,-18,0,17,['#ff8728','#ff2626','#b60939']),ink,4);
 path(x,'M-29 -14L-11 -3L-29 -8Z','#fff1d2');path(x,'M-73 -7H-38',null,'#ffffffaa',3);
}
function smoke(x,u,v,z){
 at(x,u,v,z,0,()=>{
  const puff='M0 0C11 -17 -14 -21 -7 -34C-21 -31 -22 -54 -11 -56C-20 -66 -9 -78 3 -72Q16 -67 10 -54C25 -45 15 -31 5 -34C-1 -22 20 -19 0 0Z';
  path(x,puff,'#675684',ink,2.4);path(x,'M-12 -43Q-16 -54 -4 -52Q-17 -69 -1 -70Q10 -69 8 -59Q-4 -65 0 -52Z','#c6bcdd');
 });
}
function rocketFigure(x,r,c){
 const {look,kit,number,gk}=c.who,[a,b]=kit.colors,[skin,shade]=SKINS[look.skin],
 shorts=kit.shorts||(isLight(a)&&isLight(b)?a:b),sleeve=kit.pattern==='sleeves'?b:a;
 x.save();
 const limb=(p,w,col,shadow='#14153855')=>{
  path(x,p,null,ink,w+6);path(x,p,null,col,w);
  x.save();x.translate(2,3);path(x,p,null,shadow,w*.55);x.restore();
 };
 // Bent legs and studs well above the ground.
 oval(x,232,297,73,6,'#360d46aa');
 for(const [u,v,t] of [[288,247,-.42],[205,266,.27]]){
  const front=u===205;
  limb(front?'M201 207L234 230L206 257':'M224 200L265 192L286 237',22,skin,shade);
  limb(front?'M225 239L205 259':'M274 211L287 238',19,a);
  path(x,front?'M215 237L226 249M265 219L281 212':'M268 225L284 218',null,b,4);
  at(x,u,v,1,t,()=>{
   path(x,'M-13 9V14M-4 9V14M9 9V14M19 8V13',null,ink,4);
   path(x,'M-16 -9Q-14 -14 -6 -10L1 -8L6 -11L21 -4Q32 6 22 10H-14Q-19 9 -16 -9Z',look.boots,ink,3.8);
   path(x,'M-13 6H21M6 -8L2 -3M11 -6L8 -2',null,white,2.5);
  });
 }
 // Arms seen from the back with splayed hands.
 for(const d of [-1,1]){
  const left=d<0;
  limb(left?'M208 133Q158 151 139 97':'M258 151Q306 180 312 111',17,look.sleeves?sleeve:skin,look.sleeves?undefined:shade);
  limb(left?'M209 131L182 133':'M251 147L280 155',29,sleeve);
  if(left&&look.captain)path(x,'M180 119L181 146',null,lemon,7);
  at(x,left?137:313,left?92:105,1,d*.22,()=>{
   const p='M-10 7L-21 -6Q-25 -14 -18 -14L-10 -9L-14 -22Q-14 -31 -7 -27L-2 -15L-2 -30Q2 -36 6 -29L6 -15L11 -25Q18 -27 17 -18L13 -8Q23 -17 24 -9L13 7Q5 16 -10 7Z';
   path(x,p,gk?'#7dffb4':skin,ink,3.7);
   path(x,'M-10 -8Q0 -7 0 2M7 -6L10 -8',null,gk?'#25865b':shade,2);
   if(look.tape)path(x,'M-8 9L8 9',null,white,6);
  });
 }
 // Seat, hem and club stripes. The flame stops outside the fabric.
 path(x,'M192 162Q157 171 163 204Q165 218 188 230L216 246L238 215L232 211L254 209L249 179L219 168Z',shorts,ink,4.7);
 path(x,'M166 204Q188 220 202 211L226 226L215 242Q167 219 166 204Z','#00033144');
 path(x,'M192 174Q173 189 187 207L221 229M195 180Q181 192 193 204L224 224',null,a,3);
 path(x,'M188 184Q180 194 188 202',null,'#ffffffaa',3);
 at(x,220,154,1,.46,()=>{
  x.scale(1.05,.86);paintShirt(x,new Path2D('M-16 -52Q0 -44 16 -52L37 -44L34 -10L30 38Q0 45 -33 36L-35 -19L-37 -45Z'),a,b,kit.pattern,1,1);
  word(x,String(number),-1,4,50,isLight(a)?ink:white,57,isLight(a)?white:ink,5);
 });
 // Reuse the game's hair, beard, tint, headband, ears and complexion at caricature scale.
 at(x,245,99,2,.17,()=>{
  x.save();
  x.clip(new Path2D('M-39 -60H39V10L18 17L9 20L7 23H-7L-9 20L-18 17L-39 10Z'));
  x.translate(0,73);drawFigure(x,{...c.who,look:{...look,height:1}},{turn:1,cap:1});x.restore();
  for(const d of [-1,1]){
   oval(x,d*6.4,-1.7,6.35,7.65,white,ink,1.3,d*.15);
   oval(x,d*6.4-1.6,.3,1.75,2.3,ink);oval(x,d*6.4-2.1,-.5,.55,.6,white);
   at(x,d*7,-12.1,1,d*.23,()=>path(x,'M-4 0Q0 -3 4 0',null,ink,2));
  }
  path(x,'M-7 12Q-8 5 0 5Q7 6 7 12Q8 19 0 19Q-7 19 -7 12Z','#3f0e2a',ink,1.4);
  path(x,'M-5 9Q-4 5 4 7L5 9Z',white);oval(x,0,15.4,4.6,2.4,'#ff5770');
 });
 path(x,'M284 74Q295 56 300 67Q301 75 284 74ZM286 85Q302 81 299 90Q295 96 286 85Z',aqua,ink,2.5);
 at(x,207,62,1.02,-1.02,()=>cone(x));
 path(x,'M188 72L181 77M209 43L203 32',null,ink,3);
 at(x,174,94,.8,-.24,()=>word(x,'?!',0,0,45,lemon,46,ink,7));
 smoke(x,163,192,.87);smoke(x,146,193,.58);
 for(const [u,v,s] of [[136,146,4],[153,121,3],[171,138,3],[130,164,2]])oval(x,u,v,s,s,'#8972a7',ink,1.6);
 path(x,radial(11,157,202,41,.48,.23),'#ff3e10',ink,3.3);
 path(x,radial(11,157,202,36,.39,.23),lemon);
 path(x,radial(8,155,202,23,.42),white);
 for(const [u,v,s] of [[21,264,17],[34,268,12],[50,257,14],[34,244,10]]){
  oval(x,u,v,s,s,'#fff6dd',ink,2.8);
 }
 at(x,160,201,1.06,-.4,()=>{
  path(x,'M-81 0L-128 -15L-116 0L-145 5L-109 13L-121 17L-82 7Z','#ff6223',ink,3);
  path(x,'M-81 -6L-111 0L-107 4L-130 5L-86 10Z',lemon);missile(x);
 });
 for(const [u,v,z] of [[114,171,8],[182,254,10],[137,245,6],[82,206,7],[314,196,10],[291,270,5]])path(x,starPath(u,v,z),lemon,ink,1.8);
 path(x,'M180 252L171 266M168 242L153 259M249 252L239 269M305 218L316 233',null,ink,3);
 x.restore();
}

// Ten stars, a faceted sapphire football, platinum compass points and a crown.
let trophy;
function jewel(x,u,v,z,c=aqua){
 at(x,u,v,z,0,()=>{
  path(x,'M0 -12L9 0L0 12L-9 0Z',c,ink,1.8);
  path(x,'M0 -10L0 0L-7 0Z',white);path(x,'M0 10L0 0H7Z','#12053f99');
 });
}
function coronet(x,u,v,z,shining){
 at(x,u,v,z,0,()=>{
  const g=gradient(x,-38,0,38,10,foil);
  path(x,'M-32 10L-42 -24L-19 -8L-11 -24L0 -39L11 -24L19 -8L42 -24L32 10Z',g,ink,3);
  path(x,'M-29 1L-34 -11L-15 -1L0 -25L15 -1L34 -11L29 1Z','#8a451b');
  path(x,'M-33 3Q0 -4 33 3V13Q0 7 -33 13Z',g,ink,2.4);
  jewel(x,0,0,1.05,shining?pink:aqua);
  for(const [a,b] of [[-41,-24],[41,-24],[0,-38]]){
   oval(x,a,b,4,4,lemon,ink,1.6);flash(x,a-1,b-1,7);
   if(shining){glow(x,a,b,29,lemon);path(x,radial(9,a,b,18,.21),white);}
  }
 });
}
function superBall(){
 if(trophy)return trophy;
 const [cv,x]=layer(200,216,1);
 x.save();x.translate(100,111);
 const platinum=gradient(x,-70,-69,48,81,metal),gold=gradient(x,-50,0,56,22,foil);
 path(x,'M-27 53L-38 87H38L27 53Z',platinum,ink,4);
 path(x,'M-46 80H46L54 100H-54Z','#170f40',platinum,5);
 for(const u of [-28,0,28])jewel(x,u,90,.72,u?pink:aqua);
 path(x,radial(10,0,0,97,.67,-Math.PI/2),gold,ink,5);
 for(let i=0;i<10;i++)at(x,0,0,1,i*TAU/10,()=>{
  path(x,'M0 -95L18 -61L0 -42Z','#a34e21');
  path(x,'M0 -95L-18 -61L0 -42Z','#fffbe3');
 });
 oval(x,0,0,75,75,'#0e124e',platinum,4);
 const g=x.createRadialGradient(-23,-23,4,0,0,59);
 ['#fffdf3','#ffea84','#ffb433','#a24b0a'].forEach((c,i)=>g.addColorStop(i/3,c));
 oval(x,0,0,56,56,g,platinum,3);
 for(let i=0;i<5;i++)at(x,0,0,1,i*TAU/5,()=>{
  path(x,'M0 -24V-39L-18 -51Q0 -57 18 -51L0 -39',null,'#63255d',2.4);
  path(x,'M-17 -51L0 -39L17 -51Q0 -58 -17 -51Z','#252054');
  path(x,'M0 -39L31 -42L22 -8Z','#ffffdc72');
  path(x,'M0 -24L0 -39L-23 -7Z','#76225e47');
 });
 path(x,starPath(0,0,46),'#30218f',ink,4);
 path(x,starPath(0,0,44),gradient(x,-30,-24,24,24,['#a0ffff','#5539eb','#350976']),white,2);
 for(let i=0;i<5;i++)at(x,0,0,1,i*TAU/5,()=>path(x,'M0 -40L0 0L10 -14Z','#82eaff'));
 jewel(x,0,0,1.42);
 for(let i=0;i<10;i++){
  const t=(i+.5)*TAU/10;path(x,starPath(Math.sin(t)*65,Math.cos(t)*65,9.5),'#fffed4','#ffcd46',1.2);
 }
 coronet(x,0,-80,.65,false);flash(x,-39,-39,19);flash(x,49,22,14);
 x.restore();return trophy=cv;
}
function laurel(x,u,v,z,material){
 for(const d of [-1,1])at(x,u,v,z,0,()=>{
  x.scale(d,1);
  path(x,'M16 98Q131 71 97 -47',null,ink,6);
  path(x,'M16 98Q131 71 97 -47',null,material,3);
  for(let i=0;i<9;i++){
   const t=i*.18-.42;
   at(x,103*Math.cos(t),102*Math.sin(t),1,t,()=>{
    path(x,'M0 0Q-3 -18 18 -32Q20 -9 0 0ZM0 0Q-19 -3 -20 -27Q-3 -23 0 0Z',material,ink,1.3);
    path(x,'M0 0L15 -26Q13 -6 0 0Z','#ffffff85');
   });
  }
 });
}
function cosmic(x,r,elite){
 x.save();
 const u=211,v=elite?194:98,lit=elite?'#d568ff':'#76eeff';
 glow(x,u,v,235,elite?'#9813ef':'#006dcd','ff');
 rays(x,r,u,v,48,lit+'52');stars(x,r,95);
 for(let j=0;j<3;j++)oval(x,u,v,106+j*13,106+j*13,null,lit+(j?'66':'bf'),j?1.4:3);
 if(elite){
  for(const d of [-1,1])at(x,u,0,1,0,()=>{
   x.scale(d,1);
   for(let i=0;i<5;i++)at(x,61,163+i*17,1,.18*i,()=>{
    path(x,'M0 20L70 -109L53 -21L0 48Z',gradient(x,0,0,70,-75,['#552693','#97a4ff','#fff3ff']),ink,2);
    path(x,'M0 20L70 -109L31 -12Z','#ffffff87');
   });
  });
 }
 laurel(x,u,v,elite?1.05:.88,gradient(x,80,74,291,222,elite?foil:metal));
 x.restore();
}
// Align the player's grip to the plinth regardless of avatar height.
function player(x,c,u,v,s,angle,pose){
 at(x,u,v,s,angle,()=>drawFigure(x,{...c.who,look:{...c.who.look,height:1}},pose));
}
function winner(x,r,c){
 const elite=c.kind==='elite',u=211;
 x.save();
 if(elite){
  player(x,c,u,205,1.63,0,{turn:1,cap:1,arms:[[[63,15,-9],[33,38,-32]],[[63,15,-9],[33,38,-32]]],face:'smirk'});
  coronet(x,u,55,.91,false);
 }else player(x,c,u,293,1.3,0,{turn:1,cap:1,face:'shout',arms:[[[68,-60,0],[25.4,-101.5,-20]],[[68,-60,0],[25.4,-101.5,-20]]]});
 x.restore();
}
function award(x,r,c){
 x.save();
 const elite=c.kind==='elite',u=211,v=elite?213:104;
 const size=elite?174:150;
 glow(x,u,v,size*.72,'#fff7dd','99');
 x.drawImage(superBall(),u-size*.47,v-size*.55,size*.94,size);
 for(const d of [-1,1]){
  const a=u+d*(elite?53:33),b=elite?267:161,[skin,shade]=SKINS[c.who.look.skin];
  oval(x,a,b,elite?14:11,elite?12:10,c.who.gk?'#7dffb4':skin,ink,3);
  for(let j=-1;j<2;j++)path(x,'M'+(a+j*5)+' '+(b-7)+'v6',null,shade,1.6);
 }
 for(const [a,b,z] of [[-43,-46,16],[59,18,14],[-60,29,9],[18,-58,6]])flash(x,u+a,v+b,z);
 x.restore();
}
function trim(x,shape,colors,w,low){
 const g=gradient(x,10,20,294,443,colors);
 path(x,shape,null,ink,w+3);path(x,shape,null,g,w);
 x.save();x.clip(new Path2D('M0 438H360V499H0Z'));
 path(x,shape,null,low,w+1);path(x,shape,null,g,2.6);
 for(const d of [-1,1])at(x,180,498,1,0,()=>{
  x.scale(d,1);
  path(x,'M0 -6L70 -27L0 3Z',g);
 });
 x.restore();
 x.save();x.clip(new Path2D('M0 0H360V430H0Z'));x.translate(180,252);x.scale(.955,.969);x.translate(-180,-252);path(x,shape,null,g,1.35);x.restore();
 return g;
}
function longCaption(x,c){
 // Keep the longest subtitles clear of the two sloping edges.
 const label=EA_POSES[c.pose]?.[0];
 if(!label||label.length<20)return;
 const [,,,text]=EA_THEMES[c.kind];
 x.save();x.clip(new Path2D(CARD_SHAPE));
 path(x,'M97 457H263L244 476H116Z',EA_THEMES[c.kind][1][1]);
 x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=text;
 x.font='600 12px system-ui,sans-serif';x.fillText(label,180,468,133);x.restore();
}
function superFrame(x,c,shape){
 x.save();
 longCaption(x,c);
 const elite=c.kind==='elite',g=trim(x,shape,elite?['#ec9aff','#fff','#9466df','#ffdc91','#fff','#ae8cf6']:metal,elite?9:7,EA_THEMES[c.kind][1][1]);
 for(const d of [-1,1])at(x,180,0,1,0,()=>{
  x.scale(d,1);
  path(x,'M8 14L70 7L97 15L141 10L174 50L172 108L160 56L135 30L101 26L84 19Z',g,ink,2);
  path(x,'M130 15L160 50L124 28L92 17Z',elite?'#7a31b0':'#254a88');
  path(x,'M173 221L162 253L172 315L151 291L169 362L175 310Z',g,ink,1.7);
  path(x,'M172 392L176 432L118 453L150 428L161 426Z',g,ink,2);
  jewel(x,168,287,1.12,elite?pink:aqua);
  flash(x,145,22,10);
 });
 jewel(x,180,18,1.38,elite?'#c86aff':aqua);
 jewel(x,180,489,.94,elite?pink:aqua);
 // Ten individual hallmarks just above the name.
 for(let i=0;i<10;i++){
  const u=180+(i-4.5)*24,v=311-Math.abs(i-4.5)*2;
  path(x,starPath(u,v,elite?11:9),elite?'#ffdd75':'#b4efff',ink,1.5);
 }
 x.restore();
}
function frame(x,c,shape){
 x.save();
 longCaption(x,c);
 const rocket=c.kind==='rocket',g=trim(x,shape,rocket?['#ff790b','#ffff86','#ff4715','#561421','#ffa318','#ffeda3']:foil,7,EA_THEMES[c.kind][1][1]);
 for(const d of [-1,1])at(x,180,0,1,0,()=>{
  x.scale(d,1);
  path(x,'M88 14H144L172 56L172 92L163 68L155 47L136 25Z',g,ink,1.8);
  path(x,'M110 17L139 19L159 49L139 29Z',rocket?'#ff3916':EA_THEMES[c.kind]?.[2]||aqua);
  if(rocket){
   const r=seeded('spalony'+d);
   for(const v of [85,215,304,363])at(x,170,v,1,0,()=>{
    path(x,'M4 -32L0 -16L-6 -26L-4 -7L-18 -16L-9 -3L-14 3L-7 5L-9 24L-4 18L4 29Z','#250d1b','#ff6819',1.8);
    for(let i=0;i<9;i++)oval(x,-4-r()*13,r()*57-30,1,2.7,i%2?lemon:'#ff4e05');
   });
  }
  flash(x,148,30,9);flash(x,172,136,6);flash(x,170,363,6);
  path(x,'M167 411L173 434L128 452L152 433Z',g,ink,1.5);
 });
 flash(x,181,491,8);
 at(x,68,295,1,-.065,()=>{
  path(x,'M-56 -17H46L38 -2L49 16H-56Z',rocket?'#d8172a':'#15112e',ink,4);
  path(x,'M-56 -17H46L38 -2L49 16H-56Z',null,g,2.4);
  word(x,'LIMITED',-7,-6,17,rocket?white:'#ffe788',82);word(x,'2026/27',-7,8,11.5,white,64);
 });
 x.restore();
}

// Event scenes. Fixed grips and feet use the same local coordinates as drawFigure.
function year(x,r,script){
 const p=script?'M105 64C118 27 154 47 127 72L101 94Q126 84 143 91M176 44C145 35 133 108 164 93Q192 75 176 44M189 57C213 18 239 54 212 71L181 93Q208 80 224 87M233 41Q255 47 282 37Q250 67 246 88L288 80':
 'M124 55C124 33 158 34 158 54C158 68 123 75 123 90H159M172 52C172 35 206 35 206 52V78C206 98 172 98 172 78ZM221 55C221 33 255 34 255 54C255 68 220 75 220 90H256M268 41H307L282 92';
 const col=script?'#ff8b23':'#ffd437';
 for(const [w,k] of [[16,'#180b2766'],[13,col+'44'],[8,col],[4,'#fffada']])path(x,p,null,k,w);
 if(!script){
  x.save();x.setLineDash([.2,6]);path(x,p,null,white,6);x.restore();
 }
 for(let i=0;i<90;i++){
  const u=100+r()*210,v=33+r()*60;oval(x,u,v,r()+.25,1.3,i%2?lemon:white);
 }
 for(const [u,v] of script?[[113,51],[157,91],[221,45],[259,60]]:[[124,55],[188,91],[252,45],[282,91]])flash(x,u,v,9);
}
function packed(x,r){
 box(x,vertical(x,282,'#100d40','#66208a','#fa568a'),0,0,360,318);stars(x,r,125);
 for(const [u,v,s,k] of [[92,110,80,pink],[296,152,95,aqua],[169,171,53,lemon],[343,65,57,pink],[42,32,49,aqua]])bloom(x,r,u,v,s,k,38);
 for(let j=0;j<3;j++){
  const y=151+j*33;
  path(x,'M0 '+y+'q180 75 360 0v55q-180 75 -360 0Z','#140f35','#ffcca0',2);
  for(let i=0;i<225;i++){
   const u=360*r(),v=y+6+24*r()+37*(1-((u-180)/180)**2);
   oval(x,u,v,1.9,2.4,[white,pink,'#6e75dc','#ffa760','#43377c'][i%5]);
  }
 }
 for(const u of [105,317]){
  path(x,'M'+u+' 213v-63',null,ink,6);
  glow(x,u,150,44,white);
  for(let i=-2;i<=2;i++)box(x,white,u+i*7-3,146,5,9);
 }
 at(x,36,1,.82,0,()=>year(x,r,false));
}
function toast(x,r){
 box(x,vertical(x,305,'#061439','#088e8a','#42b578'),0,0,360,320);
 for(let i=0;i<58;i++){
  const u=r()*360,v=r()*300,s=2+r()*13;
  oval(x,u,v,s,s,'#dbfff329','#faffca55',1);oval(x,u-s*.44,v-s*.4,s*.24,s*.16,'#fff9');
 }
 at(x,138,81,.79,0,()=>{
  glow(x,0,0,95,'#fff068');
  oval(x,0,0,58,58,gradient(x,-44,-43,38,53,foil),ink,4);
  oval(x,0,0,49,49,'#fffae7',ink,3);
  for(let i=0;i<12;i++)at(x,0,0,1,i*TAU/12,()=>box(x,ink,-1.7,-45,3.4,6));
  word(x,'12',0,-30,15,ink);path(x,'M-2 2L-2 -23M2 3L2 -37',null,ink,4);
  oval(x,0,0,6,6,pink,ink,2);
 });
}
function bottle(x){
 at(x,0,0,1,.28,()=>{
  path(x,'M-10 -59H10V-27C10 -18 31 -21 31 2V55Q31 63 22 63H-22Q-31 63 -31 55V2C-31 -21 -10 -18 -10 -27Z',gradient(x,-31,0,31,0,['#066364','#28d99f','#008c67','#03425a']),ink,4);
  path(x,'M-11 -59H11L14 -23L0 -14L-14 -23Z',gradient(x,-11,0,12,0,foil),ink,2.6);
  oval(x,0,-58,13,4,'#ffe765',ink,2);path(x,'M-22 4V47',null,'#ffffffaa',5);
  path(x,'M-31 3Q0 -7 31 3V45Q0 54 -31 45Z','#ffde3d',ink,2.8);
  path(x,'M-31 11Q0 5 31 11V31Q0 37 -31 31Z','#e82457');
  word(x,'PICCOLO',0,20,16,white,57,ink,2);word(x,'0%',0,40,12,ink);
  for(const [u,v] of [[-12,-62],[8,-66],[-4,-69],[2,-60]])oval(x,u,v,8,7,'#fffbd5');
  for(const t of [-.9,-.35,.2,.81])at(x,0,-62,1,t,()=>path(x,'M0 0Q-5 -18 1 -34',null,'#fffdd1',3));
  at(x,-9,-111,1,.43,()=>path(x,'M-8 -3Q-16 -5 -11 -14H11Q16 -5 8 -3V9H-8Z','#e5a667',ink,3));
  path(x,'M-10 -104L-7 -94M0 -104V-89',null,white,2);
 });
}
function disco(x,r){
 box(x,vertical(x,270,'#110936','#800787','#16092d'),0,0,360,320);
 for(let i=0;i<9;i++){
  const u=i*58-65;path(x,'M'+u+' 0L'+(360-u-48)+' 237h106Z',[pink+'63',aqua+'55','#bc67ff66'][i%3]);
 }
 for(let j=0;j<5;j++)for(let i=-6;i<6;i++){
  const a=20+j*10,b=a+10,y=202+j*17+j*j*2;
  path(x,'M'+(180+a*i)+' '+y+'h'+a+'L'+(180+b*(i+1))+' '+(y+19+j*4)+'h-'+b+'Z',[pink,'#794aff',aqua,'#ffbb36'][Math.abs(i+j)%4],ink,2);
 }
 at(x,161,75,1,0,()=>{
  path(x,'M0 -70V0',null,ink,5);glow(x,0,0,88,aqua);
  const ball=oval(x,0,0,47,47,'#413579',ink,3);
  x.save();x.clip(ball);
  for(let j=-5;j<5;j++)for(let i=-6;i<6;i++){
   const t=i*.28,a=47*Math.sin(t),b=47*Math.sin(t+.28);
   box(x,[white,'#8dc7ff','#b752ff','#6249cc','#34efff'][r()*5|0],a,j*10,b-a-1,9);
  }
  x.restore();glow(x,-16,-15,33,white);flash(x,-19,-19,20);flash(x,41,9,13);
 });
 for(let i=0;i<8;i++)flash(x,80+270*r(),180*r(),3+6*r());
}
function dance(x,r,c){
 player(x,c,233,165,1.02,.16,{turn:1,hat:4,face:'tongue',arms:[[[56,-72,0],[62,-92,0]],[[52,5,-12],[24,3,-23]]],fingers:[[1,.17],null],
 legs:{k:1,d:1,feet:[[-32,92,-67,104],[38,97,60,119]]},over:q=>{
  GEAR.shades(q);path(q,'M-15 -78H15',null,aqua,2);flash(q,9,-75,4);
 }});
}
function evergreen(x,u,v,z){
 at(x,u,v,z,0,()=>{
  box(x,'#182949',-4,-75,8,77);
  for(let i=0;i<3;i++){
   const w=30-i*6,h=-10-i*26;
   path(x,'M0 '+(h-54)+'L'+w+' '+h+'H-'+w+'Z','#133755');
   path(x,'M0 '+(h-57)+'l'+w+' 50q-'+(w*.5)+' -11 -'+w+' -5l-6 -6 -'+(w-6)+' 11Z',i===2?'#f0fcff':'#a7cdea');
  }
 });
}
function winter(x,r,mode){
 const day=mode==='sun',ice=mode==='ice',night=!day&&!ice;
 box(x,vertical(x,196,...(day?['#513568','#ff805e','#ffde9e']:ice?['#186d9c','#57d7e3','#e1ffed']:['#0b1236','#134688','#bd92ff'])),0,0,360,320);
 if(night)stars(x,r,84);
 const u=day?284:137,v=day?127:78;
 glow(x,u,v,107,day?'#ffdf5b':white);oval(x,u,v,day?42:27,day?42:27,day?'#fff9b4':white);
 if(day)rays(x,r,u,v,16,'#fff0b444');
 path(x,'M0 150L65 86L112 142L161 112L207 147L255 120L300 158L360 80V217H0Z',day?'#b26171':'#477ba7');
 path(x,'M31 120L65 86L90 116L67 107L59 114L53 109ZM325 126L360 80V119L346 109Z','#f0f7ff');
 for(let i=0;i<33;i++)evergreen(x,r()*360,173+r()*13,.15+r()*.24);
 box(x,gradient(x,0,179,0,305,[day?'#ffe9cb':'#eefcff',ice?'#6bd9f8':'#87b1ed',white]),0,182,360,133);
 if(night)for(const [a,b,s] of [[32,236,1.62],[82,206,1.06],[291,199,.9],[346,251,1.79]])evergreen(x,a,b,s);
 for(let i=0;i<29;i++)box(x,'#ffffffa6',360*r(),188+120*r(),4+r()*32,1+r()*2);
}
function powder(x,r,n){
 for(let i=0;i<n;i++){
  const u=360*r(),v=310*r(),s=.55+r()*2.2;
  if(u>177&&u<249&&v<165)continue;
  oval(x,u,v,s,s,'#ffffffcd');
 }
}
function sled(x,r,c){
 winter(x,r,'night');
 for(const [u,v,t] of [[118,149,-.25],[303,159,.14]])at(x,u,v,1,t,()=>{
  path(x,'M0 -26V96',null,ink,8);path(x,'M0 -26V96',null,'#aa5729',4);
  glow(x,0,-39,65,'#ff7b13','ff');
  path(x,'M0 -8Q-21 -18 -14 -51L-7 -38L-5 -71Q14 -50 9 -34L17 -41Q18 -16 0 -8Z','#ff6b09','#ae1f0b',2);
  path(x,'M0 -12Q-10 -27 -3 -46Q17 -21 0 -12Z','#fff778');
 });
 x.save();x.clip(new Path2D("M0 0H360V231H0Z"));
 for(const [u,v,d] of [[139,165,1],[280,162,-1]]){
  player(x,{who:{...c.who,number:d===1?8:9,look:{...c.who.look,skin:d===1?4:0,hair:'fade',beard:'none'}}},u,v,.88,d*.1,{turn:1,cheer:.47,hat:d===1?3:4});
 }
 x.restore();
}
function runners(x,r,c){
 x.save();
 for(const [u,t] of [[163,.28],[257,-.28]])at(x,u,233,1,t,()=>{
  oval(x,0,0,23,31,ink,'#f1e7df',4);oval(x,0,-4,18,23,c.who.look.boots,ink,3);
  path(x,'M-10 -11H10M-11 -4H11M-8 3H8',null,white,3);
 });
 for(const d of [-1,1])at(x,208,0,1,0,()=>{
  x.scale(d,1);
  path(x,'M-1 273H86Q129 263 112 218Q100 201 87 221Q81 233 99 235',null,ink,13);
  path(x,'M-1 273H86Q129 263 112 218Q100 201 87 221Q81 233 99 235',null,'#ef4a35',7);
  path(x,'M72 251V272',null,ink,7);
 });
 path(x,'M115 234H300L289 259H127Z','#b04022',ink,4);
 path(x,'M121 241H295M130 252H285',null,'#ffbe56',3);
 for(let i=0;i<46;i++){
  const d=i%2?1:-1;oval(x,208+d*(80+r()*76),266-r()*53,1+4*r(),1+3*r(),white);
 }
 powder(x,r,70);x.restore();
}
function morning(x,r){
 winter(x,r,'sun');
 for(let i=0;i<3;i++)at(x,54+i*39,158,1,0,()=>{
  box(x,'#643952',-18,-20,36,33);path(x,'M-22 -18L0 -36L22 -18Z','#ffe4d7');
  box(x,'#190f3a',-11,-12,8,11);box(x,'#190f3a',4,-12,8,11);
 });
 for(const [u,v,s] of [[107,112,17],[123,97,22],[143,77,27]])word(x,'Z',u,v,s,white,28,'#542655',3);
 path(x,'M13 230L158 195H350M130 201L77 288M292 216Q243 219 177 277',null,'#cd856d',2.4);
 for(let j=0;j<8;j++)path(x,'M'+(250+12*j)+' 145v56M250 '+(145+j*8)+'h85',null,'#ffffff99',1);
 path(x,'M250 202V145H335V202',null,'#603550',7);path(x,'M250 202V145H335V202',null,white,4);
 at(x,283,55,1,.04,()=>{
  path(x,'M-40 -18H40V18H-40Z','#ffefcf',ink,3);
  box(x,'#cf1940',-39,-17,78,10);word(x,'1 STY',0,5,21,'#471432',68);
  for(const d of [-1,1])path(x,'M'+(d*23)+' -23v10',null,ink,4);
 });
 oval(x,193,271,69,7,'#482a5a55');
}
function breath(x,u,v,d){
 for(let i=0;i<5;i++)oval(x,u+d*(6+9*i),v-i*4,5+i*2,3+i*1.6,'#ffffff88');
}
function run(x,r,c){
 x.save();
 player(x,c,189,157,.98,.17,{turn:-.81,hat:2,face:'firm',arms:[[[62,-6,9],[72,-42,6]],[[51,-6,-26],[7,-35,-42]]],legs:{k:1,d:1,feet:[[-10,95,-54,108],[51,80,44,119]]}});
 breath(x,214,97,1);
 oval(x,277,272,32,5,'#52335066');drawBall(x,276,252,22);
 path(x,'M133 232L90 227M120 239L72 235M106 246H82',null,white,3);
 powder(x,r,26);x.restore();
}
function water(x,r){
 x.save();
 path(x,'M54 224Q88 211 116 221Q146 235 187 224T286 222L329 222L290 265L215 284L90 272Z',gradient(x,0,216,0,272,['#037fa5','#002b5b']),white,4);
 for(const [u,v,z] of [[105,245,1],[246,265,.9],[311,252,.8],[148,279,1.2],[59,219,.6]])at(x,u,v,z,-.11,()=>{
  path(x,'M-25 0L-10 -9L21 -6L31 5L22 17L-18 17Z','#78cae1','#27609d',2);
  path(x,'M-25 0L-10 -9L21 -6L31 5L-9 10Z',white);
 });
 drawBall(x,284,216,25);path(x,'M247 228Q284 222 319 228Q294 249 247 228Z','#0097bb');
 for(let i=0;i<8;i++){
  const u=60+r()*226,v=227+r()*37;
  path(x,'M'+u+' '+v+'q12 4 25 0',null,'#abfaff',2);
 }
 for(const u of [116,141,238,326])at(x,u,230,1,-.12,()=>{
  path(x,'M0 0Q-16 -23 -1 -43Q7 -56 0 -69Q19 -53 8 -34Q-3 -18 0 0Z','#ffffff92');
 });
 breath(x,224,112,1);powder(x,r,58);x.restore();
}

function throne(x,r){
 box(x,vertical(x,315,'#030923','#19398a','#040718'),0,0,360,318);
 rays(x,r,211,154,40,'#ffd56c44');glow(x,211,144,157,'#ffb530');
 for(const [u,v,s] of [[121,80,61],[300,76,67],[212,49,39]])bloom(x,r,u,v,s,lemon);
 const gold=gradient(x,98,36,292,200,foil);
 path(x,'M124 268L136 126L160 85L212 54L264 85L288 126L300 268Z','#8a1749',gold,9);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)oval(x,153+i*29,122+j*28,3,3,gold);
 for(const d of [-1,1])at(x,211,0,1,0,()=>{
  x.scale(d,1);
  for(let i=0;i<3;i++)at(x,68+i*22,213,1,.02+i*.06,()=>{
   const h=-133+i*30;
   path(x,'M-11 0V'+h+'h22V0Z',gradient(x,-12,0,12,0,['#572343','#fa4664','#5b1131']),ink,3);
   path(x,'M-16 '+h+'l16 -28 16 28Z',gold,ink,2);
   for(let j=0;j<4;j++)box(x,gold,-11,h+j*19,22,6);
  });
  for(let i=0;i<2;i++)at(x,97,208+i*51,1,0,()=>{
   path(x,'M-30 -25H32V27H-30Z','#10164b',gold,4);
   for(let j=-1;j<2;j++)oval(x,j*19,-24,8,4,ink,gold,2);
   path(x,radial(12,0,1,22,.58),gold);path(x,starPath(0,1,13),'#8f173b');
  });
 });
}
// Ordinary season cards. Backgrounds can be replaced by an edition. The key
// props stay with the pose, including when a party hat is equipped.
function goalNet(x,r){
 box(x,vertical(x,315,'#022838','#047677','#1fe79d','#025246'),0,0,360,320);
 glow(x,220,165,170,'#8effa5');
 const net=new Path2D();
 for(let i=-5;i<18;i++){
  net.moveTo(i*35,-20);net.quadraticCurveTo(i*26+21,134,i*20+33,312);
  net.moveTo(0,i*27+46);net.quadraticCurveTo(170,i*22-4,360,i*24-23);
 }
 path(x,net,null,'#dcfff680',1.8);
 path(x,'M-20 99L370 2M0 275L370 210',null,'#adfff970',7);
 for(let i=0;i<18;i++){
  const u=r()*380,v=r()*285;
  path(x,'M'+u+' '+v+'l-55 27',null,i%3?'#78ffeeb0':'#eaff70',r()*4);
 }
}
function trick(x,r,c){
 at(x,141,54,c.hat===4?.72:.85,-.12,()=>{
  word(x,'×3',-3,5,62,ink,90,ink,8);
  word(x,'×3',0,0,62,'#eaff51',90,ink,5);
 });
 const s=1.5,u=217,v=250;
 player(x,c,u,v,s,0,{turn:1,hat:c.hat,face:'wink',arms:[[[84,26,-1],[43,6,-22]],[[60,-3,-9],[60,-32,-12]]],fingers:[null,[1,0]]});
 // Keep all three at different depths and leave the rating column clear.
 for(const d of [0,10,20])path(x,'M'+(300-d)+' 67l-25 46',null,white,3);
 drawBall(x,303,61,28);
 drawBall(x,u-60*s,v-58*s-29,29);
 path(x,'M93 131C70 148 147 162 163 137M105 99Q142 86 158 109',null,white,3);
 drawBall(x,u+44*s,v-19*s,38);
 const [skin,shade]=SKINS[c.who.look.skin];
 at(x,281,259,1,-.28,()=>{
  oval(x,0,0,16,12,c.who.gk?'#7dffb4':skin,ink,3);
  path(x,'M-6 -9V-3M0 -10V-4M6 -9V-3',null,shade,2);
 });
}
function derbyEnd(x,r){
 box(x,vertical(x,320,'#160d31','#b31349','#ff6531','#240818'),0,0,360,320);
 // Backlit smoke and terraces of supporters.
 for(const [u,v] of [[43,170],[311,124],[169,171]]){
  glow(x,u,v,142,'#ff4322','ff');
  for(let i=0;i<20;i++){
   const s=10+r()*30;
   oval(x,u+44*r()-22-i*1.9,v-i*6,s,s*.8,i%3?'#ff8b832f':'#ffc18636');
  }
 }
 for(let row=0;row<3;row++){
  const y=161+row*49;
  box(x,['#590f32','#320d26','#150b20'][row],0,y+8,360,50);
  for(let i=0;i<13;i++)at(x,i*32-8+r()*12,y+15*r(),.65+.22*row,r()*.3-.15,()=>{
   const col=['#590f32','#320d26','#150b20'][row];
   oval(x,0,0,10,12,col);
   path(x,'M-21 -22L-7 12H7L21 -22',null,col,7);
   if(i%2===row%2){
    box(x,i%3?'#ff3442':'#ffb161',-25,-28,50,9);
    for(const d of [-1,1])box(x,'#fff0c7',d*17-2,-28,4,9);
   }
  });
 }
 for(const [u,v] of [[34,184],[317,131],[106,191],[288,204]]){
  at(x,u,v-26,1,0,()=>{
   path(x,'M2 0C11 -17 -16 -18 -9 -34C-25 -45 -13 -64 1 -58C-2 -75 33 -73 30 -49C18 -52 14 -33 5 -33Q18 -18 2 0Z','#ffd1ba47');
   path(x,'M3 -3Q9 -12 0 -19T-2 -39Q-13 -32 -5 -20T3 -3Z','#ffebc359');
  });
  path(x,'M'+u+' '+v+'l-12 44',null,ink,8);
  glow(x,u,v,67,'#ff230b','ff');glow(x,u,v,37,'#ffaf32','ff');
  path(x,'M'+u+' '+v+'q-7 -15 5 -34q-3 15 3 19q5 9 -8 15Z','#ffffae');
  oval(x,u,v,5,8,white);
 }
}
function derby(x,r,c){
 const u=214,v=c.hat?271:258,s=c.hat?1.32:1.52;
 const grip=[[67,-91,-1],[83/s,(56-v)/s,-4]];
 player(x,c,u,v,s,0,{turn:1,hat:c.hat,arms:[grip,grip],face:'shout'});
 const [a,b]=c.who.kit.colors,[skin,shade]=SKINS[c.who.look.skin];
 at(x,u,53,1,0,()=>{
  for(const d of [-1,1])at(x,90*d,0,1,-d*.13,()=>{
   path(x,'M-10 0H10V53H-10Z',b,ink,4);
   box(x,a,-10,25,20,10);box(x,a,-10,40,20,5);
   for(let j=-2;j<3;j++)box(x,j%2?a:b,j*4-1,52,2.7,10);
  });
  path(x,'M-100 -21Q0 -12 100 -21V17Q0 26 -100 17Z',a,ink,5);
  path(x,'M-99 -16Q0 -7 99 -16M-99 11Q0 20 99 11',null,b,5);
  word(x,(c.club||'DERBY').toUpperCase(),0,1,23,isLight(a)?ink:white,129);
  for(const d of [-1,1])at(x,d*83,2,1,-d*.17,()=>{
   oval(x,0,0,14,15,c.who.gk?'#7dffb4':skin,ink,3);
   path(x,'M-6 -12L-6 -5M0 -13V-6M6 -12V-5',null,shade,2);
  });
 });
}
function floodlights(x,r){
 box(x,vertical(x,313,'#0d1035','#34229b','#579eff','#05134d'),0,0,360,320);
 for(const u of [65,284,338]){
  path(x,'M'+u+' 47l-220 240h145Z','#73cfff42');
  glow(x,u,60,93,'#63dcff');
  at(x,u,60,1,-.18,()=>{
   for(let i=-2;i<3;i++)for(let j=0;j<2;j++)box(x,white,i*12-5,10*j,9,7);
  });
 }
 for(let j=0;j<3;j++)at(x,0,188+34*j,1,-.18,()=>{
  box(x,'#141352',0,0,380,34);box(x,j%2?'#e653ff':aqua,0,0,380,4);
  for(let i=0;i<88;i++)oval(x,r()*380,8+r()*23,1.8,2,i%4?'#7273f2':white);
 });
 path(x,'M0 283L360 213V320H0Z','#216084');
 path(x,'M0 305L360 234M0 315L360 248',null,'#8cefffa1',3);
 confetti(x,r,73,[aqua,'#ff5984','#ffe470',white],1.2);
}
function late(x,r,c){
 at(x,155,62,.85,-.1,()=>{
  path(x,'M-61 -32H61L67 -26V26L61 32H-61L-67 26V-26Z',ink,'#a4cafa',3);
  for(let j=-4;j<=4;j++)for(let i=-10;i<=10;i++)oval(x,i*6,j*6,1.35,1.35,'#253349');
  // Seven-segment stadium board.
  path(x,'M-47 20H-22V-20H-47V0H-22M-6 -20H19V20H-6Z',null,'#fff347',7);
  path(x,'M32 0H55M43 -12V12',null,'#65ff85',7);
 });
 path(x,'M138 179L69 202M172 222L55 256M117 260L45 280',null,'#c7ffff',3);
 player(x,c,224,178,1.02,.29,{turn:1,hat:c.hat,face:'shout',arms:[[[62,-64,-4],[60,-105,-10]],[[58,-40,-6],[94,-28,-10]]],
  legs:{k:1,d:1,feet:[[-43,86,-82,76],[48,79,47,114]]}});
}
function locker(x,r,c){
 box(x,vertical(x,310,'#2c1420','#a34927','#ffb555','#532233'),0,0,360,320);
 path(x,'M0 0H360L259 105H148Z','#49202c');
 for(let j=0;j<3;j++)at(x,204,30+j*31,1-j*.21,0,()=>{
  path(x,'M-68 0H68L59 10H-59Z','#fff6c1',ink,3);glow(x,0,8,92,'#ffcb63');
 });
 for(const d of [-1,1])at(x,204,0,1,0,()=>{
  x.scale(d,1);
  for(let i=0;i<3;i++){
   const a=53+i*47,b=a+46,v=103-26*i;
   path(x,'M'+a+' '+v+'L'+b+' '+(v-25)+'V310H'+a+'Z','#321825','#b45e34',3);
   box(x,'#fb9040',a+2,v+4,42,4);
   if(i>0){
    const [main,trim]=c.who.kit.colors;
    at(x,a+24,v+55,.86,0,()=>{
     path(x,'M-6 -33Q0 -26 6 -33L23 -24V-7H16V28H-16V-7H-23V-24Z',main,ink,3);
     box(x,trim,-22,-12,6,6);box(x,trim,16,-12,6,6);
     word(x,String(9+d*i),0,1,22,isLight(main)?ink:white,24);
     box(x,'#5b222675',-23,-34,46,64);
    });
   }
  }
  path(x,'M56 202L212 257V279L56 214Z','#dc8540',ink,4);
 });
 glow(x,203,166,135,'#ffb23c','f8');
 for(let i=0;i<32;i++)oval(x,r()*360,r()*287,1,1.4,'#ffe7a69c');
}
const captainPose=c=>c.hat?[206,285,1.77]:[206,279,2];
function skipper(x,r,c){
 const who={...c.who,look:{...c.who.look,captain:false}};
 player(x,{who},...captainPose(c),0,{turn:1,hat:c.hat,face:'firm',arms:[[[51,-6,-3],[45,22,-4]],[[54,5,-12],[-12,-24,-36]]]});
}
function armband(x,r,c){
 const [u,v,s]=captainPose(c);
 at(x,u+41*s,v-17*s,s,-.35,()=>{
  path(x,'M-13 -10Q0 -7 13 -10V10Q0 13 -13 10Z','#ffe02f',ink,2.2);
  path(x,'M-12 -7Q0 -4 12 -7M-12 7Q0 10 12 7',null,'#ff8712',1.6);
  word(x,'C',0,1,16,ink,19);
 });
}
const EA_ARMS={eaToast:[[56,-5,-16],[52,-35,-26]],eaRoyal:[[55,-5,-12],[65,-14,-24]]};
const EA_PROPS={};
const EA_GEAR={
 eaCrown(x){coronet(x,0,-94,.73,true);}
};
const EA_SCENES={
 eaTrick:goalNet,eaDerby:derbyEnd,eaLate:floodlights,eaSkipper:locker,
 eaNight:packed,eaPiccolo:toast,eaDance:disco,
 eaSparkler(x,r){
  box(x,vertical(x,315,'#030c26','#172961','#dd5d3c'),0,0,360,320);
  stars(x,r,118);
  for(let i=0;i<30;i++){
   const h=r()*65+38;
   box(x,'#0e1337',i*13,320-h,14,h);
   for(let j=1;j<h/9;j++)if(r()>.3)box(x,'#ffcd58',i*13+3,320-j*9,4,4);
  }
  at(x,39,2,.8,0,()=>year(x,r,true));
 },
 eaSleigh:sled,eaSunrise:morning,
 eaIce(x,r){
  winter(x,r,'ice');
  path(x,'M50 222L91 201L146 199L193 187L260 193L321 203L329 224L299 263L160 260Z','#035785',white,6);
 },
 eaKing:throne,
 eaRocket(x,r){bloom(x,r,148,55,69,aqua);bloom(x,r,303,43,41,lemon,21);},
 eaSuper(x,r){cosmic(x,r,false);},
 eaDecade(x,r){cosmic(x,r,true);}
};
const EA_EFFECTS={
 eaSkipper:armband,
 eaCheer(x,r){confetti(x,r,48);},
 eaPiccolo(x,r,c){
  at(x,276,172,1,0,()=>bottle(x));
  const skin=SKINS[c.who.look.skin][0];
  for(let i=0;i<3;i++)oval(x,248-i*1.6,154+i*7,7,4.2,c.who.gk?'#7dffb4':skin,ink,1.8,.26);
  confetti(x,r,20);
 },
 eaSparkler(x,r){
  for(const [u,v,a,b] of [[289,152,293,93],[128,198,103,145]]){
   const p='M'+u+' '+v+'L'+a+' '+b;
   path(x,p,null,ink,5);path(x,p,null,white,2);
   bloom(x,r,a,b,40,'#ffb232',30);glow(x,a,b,24,white,'ff');flash(x,a,b,18);
   for(let j=0;j<27;j++)oval(x,a+60*r()-30,b+r()*87,1,1.9,lemon);
  }
 },
 eaSleigh:runners,eaIce:water,eaAward:award,
 eaKing(x,r){
  confetti(x,r,69,[lemon,white,'#ffa629']);
  for(const [u,v] of [[155,96],[268,109],[241,54],[114,227],[305,173],[293,260]])flash(x,u,v,10);
 }
};
// Keep scene drawing state local even when a caller paints directly on a shared card.
for(const table of [EA_SCENES,EA_EFFECTS])for(const [id,draw] of Object.entries(table)){
 table[id]=(x,r,c)=>{x.save();draw(x,r,c);x.restore();};
}
const EA_POSES={
 eaTrick:['Trzy do kolekcji',{back:'eaTrick',s:1,custom:trick}],
 eaDerby:['Barwy miasta',{back:'eaDerby',s:1,custom:derby}],
 eaLate:['Rzutem na taśmę',{back:'eaLate',s:1,custom:late}],
 eaSkipper:['Serce drużyny',{back:'eaSkipper',fx:'eaSkipper',s:1,custom:skipper}],
 eaNight:['Niebo pełne ognia',{photo:1,back:'eaNight',fx:'eaCheer',s:1,custom(x,r,c){
  player(x,c,210,276,1.29,0,{turn:1,hat:2,arms:[POSE_ARMS.side,POSE_ARMS.side],face:'shout',fingers:[2,2]});
 }}],
 eaPiccolo:['Piccolo o północy',{photo:1,back:'eaPiccolo',fx:'eaPiccolo',s:1,custom(x,r,c){player(x,c,197,225,1.52,0,{turn:1,hat:3,arms:[EA_ARMS.eaToast,[[60,-6,2],[34,18,-8]]],face:'wink'});}}],
 eaDance:['Król parkietu',{photo:1,back:'eaDance',s:1,custom:dance}],
 eaSparkler:['Zimne ognie',{photo:1,back:'eaSparkler',fx:'eaSparkler',s:1,custom(x,r,c){
  player(x,c,206,271,1.3,0,{turn:1,hat:4,arms:[[[50,-59,0],[61,-92,-5]],[[56,-23,0],[57,-56,-4]]]});
 }}],
 eaSleigh:['Kulig całej drużyny',{photo:1,back:'eaSleigh',fx:'eaSleigh',s:1,custom(x,r,c){
  x.save();x.clip(new Path2D("M0 0H360V241H0Z"));
  player(x,c,209,179,1.08,0,{turn:1,hat:2,face:'shout',arms:[[[55,-3,0],[55,20,-7]],[[55,-3,0],[55,20,-7]]]});x.restore();
 }}],
 eaSunrise:['Pierwszy trening roku',{photo:1,back:'eaSunrise',s:1,custom:run}],
 eaIce:['Noworoczny mors',{photo:1,back:'eaIce',fx:'eaIce',s:1,custom(x,r,c){
  x.save();x.clip(new Path2D('M0 0H360V235H0Z'));
  player(x,c,209,228,1.54,0,{turn:1,hat:3,arms:[POSE_ARMS.flex,POSE_ARMS.flex],face:'firm'});
  x.restore();
 }}],
 eaKing:['Król Sylwestra',{photo:1,back:'eaKing',fx:'eaKing',s:1,custom(x,r,c){
  player(x,c,211,222,1.41,0,{turn:1,face:'smirk',arms:[EA_ARMS.eaRoyal,EA_ARMS.eaRoyal],cap:1,over:EA_GEAR.eaCrown});
 }}],
 eaRocket:['Odpalony',{photo:1,back:'eaRocket',s:1,custom:rocketFigure}],
 eaSuper:['Najlepszy sezonu i dekady',{photo:1,back:'eaSuper',fx:'eaAward',s:1,custom:winner}],
 eaDecade:['Piłkarz dekady',{photo:1,back:'eaDecade',fx:'eaAward',s:1,custom:winner}]
};

// Both animations run on a CSS pixel clock. Only the sparks move over the cached skyline.
function skyline(x,w,h,day){
 const r=seeded('panorama|'+w);
 box(x,vertical(x,h,...(day?['#263e80','#ef8b82','#ffca78','#ffdcd6']:['#060d29','#281955','#a63c86','#071735'])),0,0,w,h);
 stars(x,r,Math.floor(w*.19),w,h*.64);
 if(day){
  const u=w*.796,v=h*.6;
  glow(x,u,v,h*.7,'#ffb73c','f8');oval(x,u,v,h*.24,h*.24,'#fff6bb');
  for(let i=0;i<8;i++)box(x,'#ffda89aa',u-h*.31+r()*18,v+r()*38,h*.61,1+r()*3);
 }
 for(let j=0;j<2;j++)for(let u=0;u<w;){
  const s=9+r()*19,y=h*(.57+j*.12+r()*.21);
  const c=j?'#121736':day?'#725978':'#392857';
  box(x,c,u,y,s,h-y);
  if(day)box(x,'#eaedff',u,y,s,2);
  if(r()<.32){box(x,c,u+5,y-12,2,12);box(x,pink,u+5,y-13,2,2);}
  for(let v=y+5;v<h;v+=6)for(let a=u+4;a<u+s-2;a+=5)if(r()>.64)box(x,r()>.6?'#fff39c':'#ad90e2',a,v,2,3);
  u+=s+1;
 }
 at(x,w*.786,h*.855,Math.min(w/516,h/150),0,()=>{
  for(const d of [-1,1])at(x,84*d,-19,1,d*.2,()=>{
   path(x,'M0 -25V20',null,ink,3);glow(x,0,-21,23,white);
   box(x,'#ccebff',-10,-24,20,7);
   for(let j=-2;j<3;j++)box(x,white,j*4-1,-23,2,5);
  });
  const shell=path(x,'M-108 -12Q-68 -38 0 -18Q70 -38 108 -12L87 18H-87Z','#12183a',ink,3);
  x.save();x.clip(shell);
  for(let i=-110;i<113;i+=9)path(x,'M'+i+' -27l'+(-i*.17)+' 45',null,day?'#87a2c2':'#544392',3);
  path(x,'M-112 -8Q0 21 112 -8',null,day?'#ffcd6a':pink,4);
  for(let i=0;i<155;i++)box(x,r()>.6?white:'#fff16f',r()*204-102,r()*15-13,1.5,1.5);
  x.restore();
  path(x,'M-108 -12Q-68 -38 0 -18Q70 -38 108 -12',null,white,3);
  path(x,'M-63 -17Q0 -62 63 -17',null,'#8dc6ef',2);
 });
 path(x,'M0 '+h*.96+'q'+w*.35+' -13 '+w*.62+' -2t'+w*.4+' -3v20H0Z',day?'#e1efff':'#080c24');
 box(x,gradient(x,w*.25,0,w*.74,0,['#060d28f7','#091535d9','#101639ae','#03051a00']),0,0,w,h);
}
function flare(x,u,v,s,c,t,n){
 if(t<=0||t>=1)return;
 x.save();
 if(t<.2){
  const y=v+s*(1-t*5)*1.8;
  path(x,'M'+u+' '+y+'l-3 15',null,c,1.5);flash(x,u,y,3);
 }else{
  const a=(t-.2)*1.25,z=s*(1-(1-a)**3),dy=s*a*a*.54,trail=new Path2D(),tips=new Path2D();
  x.globalAlpha=Math.min(1,(1-a)*1.7);
  glow(x,u,v+dy,z*.88+1,c,'60');
  for(let i=0;i<n;i++){
   const angle=i*TAU/n,d=z*(.72+.28*Math.sin(i*17+u)),dx=d*Math.cos(angle),b=d*Math.sin(angle);
   const p=u+dx,q=v+b+dy;
   trail.moveTo(u+dx*a,v+b*a+dy*a);trail.quadraticCurveTo(u+dx*(.5+a*.5),v+b*(.5+a*.5)+dy*a,p,q);
   tips.moveTo(p,q);tips.lineTo(p+dx*.055,q+b*.055+dy*.12);
  }
  path(x,trail,null,c,1.3);path(x,tips,null,'#fff9ce',1.8);
  flash(x,u,v,10*(1-a));
 }
 x.restore();
}
function animate(canvas,paint,still,limit){
 const x=canvas.getContext('2d'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let id=0,last=null,elapsed=0,ended=false,observer;
 function stop(){
  ended=true;cancelAnimationFrame(id);observer?.disconnect();document.removeEventListener('visibilitychange',wake);
 }
 function wake(){
  cancelAnimationFrame(id);id=0;last=null;
  if(!ended&&!document.hidden&&canvas.isConnected)frame(performance.now());
 }
 function frame(now){
  if(ended||document.hidden||!canvas.isConnected){last=null;return;}
  if(last===null||now-last>=1000/30-.04){
   if(last!==null)elapsed+=Math.min(.2,(now-last)/1000);
   last=now;
   const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
   if(w>0&&h>0){
    const W=Math.round(w*d),H=Math.round(h*d);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    x.save();x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    paint(x,w,h,reduced?still:elapsed,d);x.restore();
    if(limit&&elapsed>=limit){stop();return;}
   }else return;
  }
  if(!reduced)id=requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',wake);
 if(typeof ResizeObserver!=='undefined'){
  let oldW=canvas.clientWidth,oldH=canvas.clientHeight;
  observer=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(w===oldW&&h===oldH)return;
   oldW=w;oldH=h;wake();
  });observer.observe(canvas);
 }
 wake();return {stop};
}
function banner(canvas,{mode}){
 const day=mode==='new';let base;
 return animate(canvas,(x,w,h,t,d)=>{
  if(!base||base.width!==canvas.width||base.height!==canvas.height){
   const [sheet,q]=layer(w,h,d);skyline(q,w,h,day);base=sheet;
  }
  x.drawImage(base,0,0,w,h);
  const k=Math.min(h/150,w/360),S=day?.6:1;
  for(const [a,b,size,c,delay] of [[.72,.29,39,'#ffb539',.43],[.9,.26,35,'#83ecff',.62],[.814,.21,30,'#ff5db9',.28],[.65,.42,22,'#cd95ff',.76]]){
   const phase=(t/(day?4.7:2.35)+delay)%1;
   flare(x,a*w,b*h,size*k*S,c,phase*(day?1.55:1),25);
  }
  if(day)for(let i=0;i<48;i++){
   const u=(i*89+Math.sin(i+t)*7)%w;
   box(x,u<w*.6?'#ffffff49':'#ffffffbd',u,(i*39+t*(12+i%9))%h,1.5,1.5);
  }
 },.01);
}
function reveal(canvas,{kind}){
 const rocket=kind==='rocket';
 return animate(canvas,(x,w,h,t)=>{
  const k=Math.min(w/420,h/420),s=Math.min(w,h);
  if(rocket&&t<.77){
   const p=t/.77;
   at(x,w*(1.15-.99*p),h*(.68-.45*p),k,Math.PI+Math.atan2(h*.45,w*.99),()=>{
    path(x,'M-81 -9L-148 6L-91 11Z','#ff9e14');missile(x);
   });
   return;
  }
  if(rocket){
   t-=.77;
   flare(x,w*.16,h*.23,s*.46,'#ff652d',.2+t*.64,60);
   flare(x,w*.16,h*.23,s*.32,lemon,.2+t*.8,44);
  }
  for(let i=0;i<16;i++){
   const p=(t-i*.262)/1.44;
   if(p<=0||p>=1)continue;
   const u=(i%2?.87:.13)+.085*Math.sin(i*34),v=.22+.4*(i%5)/5;
   flare(x,w*u,h*v,s*(.16+.033*(i%4)),[lemon,pink,aqua,'#ae86ff'][i%4],p,31);
  }
 },rocket?1.16:1.04,rocket?6.25:5.5);
}
return {EA_THEMES,EA_SCENES,EA_EFFECTS,EA_ARMS,EA_GEAR,EA_PROPS,EA_POSES,EA_HATS,
 eaParty:party,eaPattern:pattern,eaFrame:frame,eaSuperFrame:superFrame,eaSuperBall:superBall,eaBanner:banner,eaReveal:reveal};
})();
