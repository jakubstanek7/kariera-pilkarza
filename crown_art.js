// Potrójna korona. All coordinates refer to the 360 × 504 card.
const CROWN_ART=(()=>{
'use strict';
const theme=['Potrójna korona',['#700f34','#24091f'],'#ffda80','#fff7e6','eaTriple'];
const nyeTheme=['Sylwestrowa korona',['#291561','#100b32'],'#ffe384','#f4f9ff','eaTriple'];
const ink='#240e20',cream='#fff6bd',wine='#680b29',bronze='#783115';
const gold=['#a24a16','#ffa824','#fffbc0','#ffd755','#df790c','#863509','#ffbf30','#fff19b'];
const silver=['#5e5374','#c3e6ff','#fff','#d6eeff','#88a9d8','#364574','#94c4eb','#fff'];
const sides=[-1,1],U=199;
function grad(x,a,b,c,d,colors){
 const g=x.createLinearGradient(a,b,c,d);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
 return g;
}
const metal=(x,w,colors=gold)=>grad(x,-w,0,w,0,colors);
function path(x,p,fill,line,w=1){
 if(typeof p==='string')p=new Path2D(p);
 if(fill){x.fillStyle=fill;x.fill(p);}
 if(line){x.strokeStyle=line;x.lineWidth=w;x.stroke(p);}
}
function oval(x,u,v,a,b,fill,line,w){
 const p=new Path2D();p.ellipse(u,v,a,b,0,0,Math.PI*2);path(x,p,fill,line,w);
}
function at(x,u,v,s,draw){
 x.save();x.translate(u,v);x.scale(s,s);x.lineJoin='round';x.lineCap='round';
 draw();x.restore();
}
function glow(x,u,v,z,color){
 const g=x.createRadialGradient(u,v,0,u,v,z);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 x.fillStyle=g;x.fillRect(u-z,v-z,z*2,z*2);
}
function glint(x,u,v,z){
 at(x,u,v,z,()=>{
  glow(x,0,0,1.35,'#ffd250cf');
  path(x,'M0 -1.15Q.06 -.1 .85 0Q.06 .09 0 1.15Q-.06 .09 -.85 0Q-.06 -.1 0 -1.15','#ffffef');
 });
}
function ruby(x,u,v,s){
 at(x,u,v,s,()=>{
  path(x,'M0 -10L7 0 0 10 -7 0Z','#940228',ink,3.8);
  path(x,'M0 -10L7 0 0 10 -7 0Z','#f50b3e','#ffdf81',1.65);
  path(x,'M0 -8L-5 0 0 -2Z','#fff2dd');path(x,'M0 -8L5 0 0 -2Z','#ff8293');
  path(x,'M-5 0L0 8 5 0 0 3Z','#72032b');
 });
}
function crown(x,u,v,s,large){
 at(x,u,v,s,()=>{
  if(large)x.scale(1,.86);
  const g=metal(x,43);
  path(x,'M-36 2L-46 -37Q-30 -21 -19 -20L0 -49 19 -20Q30 -21 46 -37L36 2Q0 8 -36 2Z',g,ink,large?3.5:5);
  path(x,'M-43 -33L-33 -6 -37 -24 -18 -14 0 -44 19 -15 42 -31 19 -19 0 -47 -19 -18Z',cream);
  path(x,'M-33 -8L-37 -21 -17 -11 0 -36 17 -11 37 -21 33 -8Z',bronze);
  path(x,'M-31 -8L-33 -16 -15 -8 0 -30 15 -8 33 -16 31 -8Z',wine);
  path(x,'M-36 -9Q0 -4 36 -9L35 2Q0 8 -35 2Z',g,ink,2.4);
  path(x,'M-34 -7Q0 -2 34 -7',null,cream,2);
  ruby(x,0,-12,1.29);
  for(const d of sides){
   ruby(x,24*d,-5,.68);
   if(large)for(const a of [10,16,31])oval(x,d*a,-1-a*.08,1.55,1.55,cream,bronze,.9);
  }
  for(const [a,b] of [[-45,-36],[0,-48],[45,-36]]){
   oval(x,a,b,4.4,4.4,'#ffb822',ink,2);
   oval(x,a-1,b-1,2.25,2.25,cream);
  }
 });
}
// The edition belongs to the saved card, even when the party is over.
function fireworks(x,r){
 for(const [u,v,z,color] of [[292,77,57,'#55f9ff'],[131,79,41,'#ffb239'],[54,246,47,'#fe4fa9'],[317,268,42,'#9b69ff']]){
  at(x,u,v,z/50,()=>{
   glow(x,0,0,63,color+'7f');
   for(let j=0;j<2;j++){
    const p=new Path2D(),dots=new Path2D();
    for(let i=0;i<18;i++){
     const a=(i+j*.5)*Math.PI/9,dx=Math.sin(a),dy=Math.cos(a),end=(j?27:42)+r()*11;
     p.moveTo(dx*8,dy*8);p.quadraticCurveTo(dx*end*.7,dy*end*.7-4,dx*end,dy*end+4);
     dots.moveTo(dx*(end+5),dy*(end+5)+6);dots.lineTo(dx*(end+6),dy*(end+6)+7);
    }
    path(x,p,null,j?'#fffbd8':color,j?1.2:2);
    path(x,dots,null,j?color:'#fff',2.4);
   }
   glint(x,0,0,18);
  });
 }
}
function pattern(x,c,rnd){
 x.save();
 if(c.nyeTriple){
  x.fillStyle=grad(x,0,0,0,318,['#090932','#191563','#461078','#0c1141']);
  x.fillRect(0,0,360,318);
 }else{
  x.fillStyle=grad(x,0,0,0,315,['#210b38','#58072e','#ae1b40','#400b32']);
  x.fillRect(0,0,360,318);
  // Velvet folds and the gold edging of the canopy.
  at(x,180,0,1,()=>{
   for(let i=0;i<5;i++){
    const u=40+i*19;
    path(x,'M'+u+' 0Q'+(u+14)+' 86 178 170V0Z',grad(x,u,50,u+67,20,['#ee3752','#89072f','#390924']));
   }
   path(x,'M52 0Q75 100 180 170M59 0Q82 100 180 162',null,'#f68d4770',2);
  });
 }
 for(let i=0;i<85;i++){
  const u=rnd()*360,v=rnd()*300;
  if(u>108||v>200)oval(x,u,v,.4+rnd(),.4+rnd(),'#fff6b8bf');
 }
 x.restore();
}
function scene(x,r,c){
 x.save();x.lineJoin='round';
 const nye=c.nyeTriple;
 if(nye){
  glow(x,U,121,113,'#d32fff');
  glow(x,U,121,75,'#ffac49');
  fireworks(x,r);
 }else{
  // Gilded fanlight above the podium. The left banner carries the rating.
  at(x,U,121,1,()=>{
   oval(x,0,0,120,120,'#260d42','#813049',7);
   oval(x,0,0,115,115,'#49144d','#f69b46',1.6);
   for(let i=-9;i<=9;i++){
    x.save();x.rotate(i*Math.PI/14);
    path(x,'M0 -36L-11 -98 0 -114 11 -98Z',i%2?'#7c1d57':'#9a2c46','#ffbd5b88',1.4);
    path(x,'M0 -103L4 -95 0 -85 -4 -95Z','#ffc460aa');
    x.restore();
   }
   oval(x,0,0,78,78,null,'#ffbb5799',3);
   oval(x,0,0,73,73,null,'#ffc27299',1);
   glow(x,0,5,109,'#ff9220');
   for(const d of [-1,0,1]){
    x.save();x.rotate(d*.93);
    path(x,'M-22 0L-8 -116 0 -123 8 -116 22 0Z',grad(x,0,-116,0,0,['#ffe7a820','#ffde79b0','#fff4ba']));
    glint(x,0,-104,9);x.restore();
   }
  });
  glow(x,U,129,79,'#fff686');
 }
 path(x,'M0 5H104V177L62 213 0 175Z',grad(x,30,30,108,44,nye?['#090f37','#222067','#1b0c41']:['#350822','#800a35','#3d0926']),'#eb9e42',2);
 path(x,'M99 23V174L62 206 13 175',null,'#f5ba675e',1.5);
 const confetti=nye?[cream,'#56eefa','#ff4e97','#c593ff']:[cream,'#ffac29','#ffdf54','#ff7894'];
 for(let i=0;i<94;i++){
  const u=19+322*r(),v=26+254*r();
  if(nye&&Math.hypot(u-292,v-77)<15)continue;
  if((u<110&&v<197)||(Math.abs(u-U)<47&&v<150))continue;
  at(x,u,v,.5+r()*.75,()=>{
   x.rotate(r()*3);
   path(x,'M-1 -4L2 -3 1 4 -2 3Z',confetti[i%4]);
  });
 }
 x.restore();
}
// The jewel and the ribbon stay above the centre cup.
function portrait(x,r,c){
 const who={...c.who,look:{...c.who.look,height:1}};
 at(x,U,254,1.96,()=>{
  drawFigure(x,who,{turn:1,cap:1,face:'smirk',arms:[
   [[58,4,-12],[45,-17,-35]],[[57,5,-12],[42,-15,-35]]
  ]});
  if(who.look.skin>=4)path(x,'M-3 -63Q1 -62 5 -66Q2 -62 -3 -63','#fff1dd');
 });
 at(x,U,157,1,()=>{
  for(const [w,col] of [[12,ink],[8,'#da0b39'],[2,'#ffbd51']])path(x,'M-24 0L0 25 24 0',null,col,w);
  oval(x,0,25,11,11,metal(x,11),ink,2.4);
  oval(x,0,25,8,8,'#ffb91e',bronze,1.3);
  path(x,'M0 18L2 23 7 23 3 26 4 31 0 28 -4 31 -3 26 -7 23 -2 23Z',cream);
 });
}
// Draw the stems over the palms, then curl the fingers back around them.
function grip(x,who,d){
 const [skin,shade]=who.gk?['#7dffb4','#138770']:SKINS[who.look.skin];
 x.save();x.scale(d,1);x.rotate(-.08);
 if(who.gk)x.scale(1.17,1.17);
 path(x,'M5 -14Q19 -14 18 2Q18 15 6 15L-3 13Q-10 8 -6 -11Z',skin,ink,2.4);
 for(let i=0;i<4;i++){
  const y=-10+i*6;
  x.beginPath();x.roundRect(-10+Math.abs(i-1)*1.5,y,18-i,7.7,3.8);
  x.fillStyle=skin;x.fill();x.strokeStyle=shade;x.lineWidth=1.65;x.stroke();
 }
 path(x,'M12 -5Q8 -10 1 -7L-6 -6Q-12 -7 -10 -12Q-9 -16 2 -16Q12 -17 15 -11',skin,ink,2);
 if(who.gk)path(x,'M10 -6L14 0 10 7',null,'#174559',2.4);
 x.restore();
}
function foot(x,g){
 path(x,'M-8 -25Q-4 12 -16 20L-20 23H20L16 20Q4 12 8 -25Z',g,ink,2.6);
 path(x,'M-22 22H22L26 35Q0 41 -26 35Z','#261329',ink,2.8);
 path(x,'M-22 22H22M-25 34Q0 39 25 34',null,g,3);
 path(x,'M-11 25H11V32H-11Z',g);
}
function league(x,who){
 at(x,116,225,1,()=>{
  const g=metal(x,31);
  foot(x,g);
  // Broad fluted gold chalice with an open, crenellated lip.
  path(x,'M-31 -81Q0 -90 31 -81L22 -72H-22Z',bronze,ink,3);
  path(x,'M-31 -91L-17 -78 0 -99 17 -78 31 -91 27 -69Q34 -42 10 -30L10 -22H-10V-30Q-34 -42 -27 -69Z',g,ink,3.4);
  path(x,'M-27 -82L-15 -72 0 -92 15 -72 27 -82 24 -71Q0 -65 -24 -71Z',wine);
  path(x,'M-28 -71Q0 -65 28 -71L28 -64Q0 -58 -28 -64Z',g,bronze,1.8);
  for(const d of sides){
   x.save();x.scale(d,1);
   path(x,'M12 -60Q16 -43 6 -33Q23 -41 22 -61Z','#fff7a4aa');
   path(x,'M24 -61Q25 -45 15 -38Q27 -45 27 -62Z',bronze);
   x.restore();
  }
  path(x,'M-10 -31Q0 -28 10 -31L13 -24Q0 -20 -13 -24Z',g,ink,2);
  path(x,'M0 -55L5 -47 0 -37 -5 -47Z','#fff2a1',bronze,1.3);
  path(x,'M0 -53V-40L3 -47Z','#bc5d0b');
  ruby(x,0,-68,.87);
  glint(x,-20,-64,10);
  grip(x,who,-1);
 });
}
function national(x,who,nye){
 at(x,288,221,1,()=>{
  const g=metal(x,23,silver),f=metal(x,24);
  foot(x,f);
  for(const d of sides){
   x.save();x.scale(d,1);
   const p='M17 -51C39 -57 39 -102 20 -79';
   for(const [w,col] of [[8,ink],[4.4,f],[1.3,cream]])path(x,p,null,col,w);
   x.save();
   if(d<0){x.translate(28,-80);x.scale(.51,.58);x.translate(-28,80);}
   path(x,'M29 -80Q50 -64 41 -35Q37 -25 47 -5L38 -10 34 -2Q22 -23 30 -39Q39 -60 24 -76Z',grad(x,0,-77,0,-7,nye?['#4fffee','#0649cf','#00dafe','#09549b']:['#ff4767','#970521','#fa164d','#7d0629']),ink,2);
   path(x,'M31 -75Q45 -61 36 -36Q32 -24 39 -10',null,'#fff5cd',3.3);
   x.restore();
   path(x,'M24 -82L35 -84 32 -74 22 -72Z',nye?'#20ceff':'#ff174c',ink,1.6);
   x.restore();
  }
  path(x,'M-21 -81Q-16 -71 -19 -60Q-24 -44 -8 -33L-10 -22H10L8 -33Q24 -44 19 -60Q16 -71 21 -81Z',g,ink,3);
  path(x,'M-14 -73Q-11 -64 -15 -56Q-15 -43 -6 -40Q-11 -46 -9 -55Q-7 -67 -10 -73Z','#ffffffc9');
  path(x,'M-22 -83Q-19 -95 -5 -98L-3 -106H3L5 -98Q19 -95 22 -83Z',f,ink,2.7);
  oval(x,0,-107,5.5,6.5,f,ink,2.1);
  path(x,'M-23 -85Q0 -81 23 -85V-79Q0 -75 -23 -79ZM-11 -34H11L13 -28H-13Z',f,ink,2);
  path(x,'M-16 -68Q0 -59 16 -68',null,bronze,2.4);
  ruby(x,0,-62,.68);
  glint(x,-12,-88,9);
  grip(x,who,1);
 });
}
function europe(x){
 at(x,U,198,1,()=>{
  const g=metal(x,34,silver),f=metal(x,27);
  for(const d of sides){
   x.save();x.scale(d,1);
   const ear='M25 42C47 28 57 -24 41 -22C30 -22 44 3 25 6';
   for(const [w,col] of [[12,ink],[7,g],[2.5,'#fff']])path(x,ear,null,col,w);
   x.restore();
  }
  path(x,'M-10 51Q-4 72 -21 77L-26 83H26L21 77Q4 72 10 51Z',g,ink,3);
  path(x,'M-29 81Q0 85 29 81L34 94Q0 99 -34 94Z','#24112a',ink,3);
  path(x,'M-29 82Q0 86 29 82M-33 93Q0 98 33 93',null,f,3);
  path(x,'M-33 4C-25 24 -40 44 -11 56L-10 61H10L11 56C40 44 25 24 33 4Z',g,ink,3.4);
  path(x,'M-27 10Q-24 34 -21 38Q-17 48 -10 50Q-20 44 -16 10Z','#ffffffbd');
  path(x,'M27 14Q23 50 6 53Q22 51 27 36Z','#364479');
  path(x,'M-30 20Q-6 28 28 13Q28 21 29 27Q6 39 -29 34Z','#ffffff42');
  path(x,'M-13 56Q0 59 13 56V62Q0 66 -13 62Z',g,ink,2);
  path(x,'M-35 3Q0 -5 35 3L33 10Q0 14 -33 10Z',g,ink,2.6);
  oval(x,0,3,31,2.6,'#494564','#f3ffff',1.3);
  path(x,'M0 19L4 27 13 28 6 34 8 43 0 38 -8 43 -6 34 -13 28 -4 27Z',f,'#444264',1.7);
  glint(x,-16,10,14);glint(x,42,-21,9);
 });
}
function effect(x,r,c){
 x.save();
 crown(x,U,82,1,true);
 glint(x,U-44,51,13);glint(x,U+27,77,8);
 league(x,c.who);national(x,c.who,c.nyeTriple);
 path(x,'M18 303L66 282H323L352 303V320H18Z',grad(x,0,282,0,317,c.nyeTriple?['#0a1c71','#652cb1','#0a072b']:['#8c1938','#bf1646','#460c23']),bronze,2);
 oval(x,U,293,64,5,'#170b26cc');
 europe(x);
 x.restore();
}
function frame(x,c,shape){
 x.save();x.lineJoin='round';
 const nye=c.nyeTriple;
 const g=grad(x,0,10,75,469,nye?['#fff','#60faff','#fff7a4','#ff83ce','#9e66ff','#dfffff','#75dfff','#bd79ff','#fff3b7']:['#ffeb96','#e78b23','#fff9cd','#ffb43c','#7d3816','#ffdb64','#fff9b7','#c86b16','#ffef91']);

 path(x,shape,null,ink,11);path(x,shape,null,g,8);
 path(x,shape,null,nye?'#3b1a6c':bronze,3.8);path(x,shape,null,'#ffec93',1.25);
 for(const d of sides)at(x,180,0,1,()=>{
  x.scale(d,1);
  path(x,'M0 13H134Q151 12 157 27L175 57 170 107 164 63 139 33 115 24 74 28 37 22 0 28Z',g,ink,1.8);
  path(x,'M10 16H137L162 48 139 28 112 19 74 24Z',wine);
  path(x,'M106 20Q153 25 161 59Q147 40 106 20Z',g,ink,1.6);
  ruby(x,143,27,.91);glint(x,134,19,7);
  path(x,'M166 64V412L155 429 144 435',null,g,1.4);
  path(x,'M171 251L176 309 169 365 162 334 148 311 159 302Z',g,ink,1.7);
  path(x,'M169 272L172 319 164 330 155 313Z',wine);
  path(x,'M0 307L114 305Q145 303 166 294L159 315 122 319 141 311 91 311 0 315Z',g,ink,1.6);
  path(x,'M0 310L130 307 155 301 144 307Z',wine);
  // Laurel shoots grow out of the side settings, clear of the name.
  path(x,'M158 305Q127 299 112 268',null,g,2.2);
  for(let i=0;i<4;i++)at(x,148-i*10,301-i*3-i*i*1.18,1-i*.11,()=>{
   x.rotate(.32+i*.17);
   path(x,'M0 0Q-16 0 -21 -16Q-2 -12 0 0M-5 0Q-19 13 -30 4Q-15 -4 -5 0',g,ink,1.3);
   path(x,'M-2 -2L-18 -14 -9 -5M-9 1L-27 4 -14 4',bronze);
  });
  ruby(x,165,310,1.18);
  path(x,'M172 377L176 430 154 444 132 446 150 434 163 416Z',g,ink,1.7);
  path(x,'M169 403L170 428 146 438 159 427Z',wine);
  ruby(x,161,429,.83);
  path(x,'M0 492L58 474 0 499Z',g,ink,1);
  path(x,'M0 491L33 479 13 491Z',wine);
 });
 for(const u of [84,180,276])crown(x,u,u===180?30:27,u===180?.52:.4,false);
 if(nye)at(x,180,310,1,()=>{
  const badge='M-95 0L-78 -11H78L95 0 78 11H-78Z';
  path(x,badge,'#141044',ink,5);path(x,badge,null,g,2.4);
  x.textAlign='center';x.textBaseline='middle';x.font='900 15px system-ui,sans-serif';
  x.fillStyle=cream;x.fillText('LIMITED',-34,0,66);
  x.fillStyle='#edffff';x.fillText('2026/27',35,0,63);
  glint(x,-80,0,6);glint(x,80,0,6);
 });
 else ruby(x,180,311,1.03);
 ruby(x,180,490,.92);
 for(const d of sides){
  if(!nye)ruby(x,180+d*20,311,.5);
  glint(x,180+d*141,306,9);
 }
 x.restore();
}
return {theme,nyeTheme,pattern,pose:['Trzy w jeden sezon',{photo:1,back:'eaTriple',fx:'eaTriple',s:1,custom:portrait}],scene,effect,frame};
})();
