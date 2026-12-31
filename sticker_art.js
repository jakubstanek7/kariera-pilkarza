// Album zadań. Współrzędne w formacie naklejki 240 × 270.
// Rysunki otaczają sylwetkę gracza. Gra nakłada napis i numer jako ostatnie.
const HS_ART=(()=>{
 let sparkle;
 const ink='#101a32',white='#fff',gold='#ffd651',red='#ed243e',blue='#165ad8';
 function layer(paint){
  return (x,W,H,rnd)=>{
   x.save();x.scale(W/240,H/270);x.lineJoin=x.lineCap='round';
   const rect=(c,u,v,w,h)=>{x.fillStyle=c;x.fillRect(u,v,w,h);};
   const shape=(path,c,b,w=2)=>{
    if(c){x.fillStyle=c;x.fill(path);}
    if(b){x.strokeStyle=b;x.lineWidth=w;x.stroke(path);}
   };
   const path=(d,...style)=>shape(new Path2D(d),...style);
   const box=(u,v,a,h,r,...style)=>{const p=new Path2D();p.roundRect(u,v,a,h,r);shape(p,...style);};
   const oval=(u,v,r,h,c,b,w)=>{const p=new Path2D();p.ellipse(u,v,r,h,0,0,Math.PI*2);shape(p,c,b,w);};
   const dot=(u,v,r,c,b,w=2)=>{
    x.beginPath();x.arc(u,v,r,0,Math.PI*2);
    if(c){x.fillStyle=c;x.fill();}
    if(b){x.strokeStyle=b;x.lineWidth=w;x.stroke();}
   };
   const line=(c,w,...pts)=>{
    const p=new Path2D();p.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);
    shape(p,null,c,w);
   };
   const at=(u,v,k,a,fn)=>{x.save();x.translate(u,v);x.scale(k,k);x.rotate(a);fn();x.restore();};
   const text=(s,u,v,f,c,m=230)=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font='900 '+f+'px Arial,sans-serif';x.fillText(s,u,v,m);};
   const grad=(u,v,a,h,...colors)=>{
    const g=x.createLinearGradient(u,v,a,h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
   };
   const sky=(...colors)=>rect(grad(0,0,0,215,...colors),0,0,240,270);
   const glow=(u,v,r,c)=>{
    const g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(g,u-r,v-r,r*2,r*2);
   };
   const star=(u,v,r,c=white)=>at(u,v,r,0,()=>shape(sparkle??=new Path2D('M0 -1L.14 -.14L.8 0L.14 .14L0 1L-.14 .14L-.8 0L-.14 -.14Z'),c));
   const sun=(u,v,r,c='#ffe04a')=>{
    at(u,v,1,0,()=>{for(let i=0;i<18;i++){x.rotate(Math.PI/9);path('M0 0L-16 -230H16Z','#fff8c328');}});
    glow(u,v,r*3.4,c);dot(u,v,r,'#fffbee');
   };
   const turf=(y,c,d)=>{
    rect(c,0,y,240,270-y);
    for(let i=-3;i<4;i+=2)path('M'+(120+i*40)+' '+y+'h40L'+(120+(i+1)*85)+' 270h-85Z',d);
    rect('#ffffff6b',0,y,240,3);
   };
   const crowd=(y,rows,colors,step=5)=>{
    for(let j=0;j<rows;j++)for(let u=-2;u<243;u+=step){
     const v=y+j*step*.85+rnd()*3;
     rect(colors[Math.floor(rnd()*colors.length)],u+rnd()*2,v,step*.76,step*.86);
    }
   };
   const confetti=(n,colors,start=45,end=270)=>{
    for(let i=0;i<n;i++)at(rnd()*240,start+rnd()*(end-start),.45+rnd(),rnd()*3,()=>rect(colors[i%colors.length],-1,-3,2.7,7));
   };
   const lamp=(u,v,k=1)=>at(u,v,k,u<120?-.18:.18,()=>{
    path('M-3 10L-8 140H7L3 10Z',ink);
    box(-28,-15,56,30,3,ink);glow(0,0,68,'#edffffbc');
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)dot(i*10,j*9,3.8,white);
    star(15,-7,19);
   });
   const clock=(u,v,r,c,b)=>at(u,v,r/30,0,()=>{
    dot(0,0,30,c,b,4);
    for(let i=0;i<12;i++){x.rotate(Math.PI/6);rect(b,-1.2,-26,2.4,i%3===2?6:3);}
    line(b,3,-12,-6,0,0,12,-16);dot(0,0,2.7,b);
   });
   const film=(c,holes=false)=>{
    for(let i=0;i<290;i++)rect(i%2?'#fff5':'#130e172b',rnd()*240,rnd()*270,rnd()*2,1);
    for(const u of [18,75,212])rect('#ffffeb36',u,rnd()*70,.7,rnd()*220);
    if(holes)for(const y of [0,260]){
     rect(c,0,y,240,10);for(let u=4;u<240;u+=16)box(u,y+2,9,6,1,'#eee4c9');
    }
   };
   const cup=(u,v,k)=>at(u,v,k,0,()=>{
    const metal=grad(-21,0,21,0,'#738398','#fff','#acbac9','#62758a','#f7fcff');
    const ears='M-14 3C-45 -30 -42 29 -15 34M14 3C45 -30 42 29 15 34';
    path(ears,null,ink,8);path(ears,null,'#d7e8f4',4);
    path('M-19 0H19C12 15 26 37 6 46L5 57L17 62V67H-17V62L-5 57L-6 46C-26 37 -12 15 -19 0Z',metal,ink,2.5);
    oval(0,0,19,3,'#77819a','#eefeff',2);line(white,2,-11,11,-11,29,-8,36);
    rect(ink,-18,67,36,5);star(-16,1,10);
   });
   try{paint({x,rnd,rect,box,path,oval,dot,line,at,text,grad,sky,glow,star,sun,turf,crowd,confetti,lamp,clock,film,cup});}
   finally{x.restore();}
  };
 }
 const scene=(back,front)=>front?{back:layer(back),front:layer(front)}:{back:layer(back)};
 // Kaszkiety i kapelusze widziane z murawy.
 function terrace({x,rnd},y,rows,light,dark,hats){
  // Wszystkie rzędy korzystają z tych samych trzech kształtów.
  const coat=new Path2D('M-11 17V9Q-10 2 0 2T11 9V17Z');
  const face=new Path2D('M-6 -3H6Q6 6 0 6T-6 -3Z');
  const hat=new Path2D(hats?'M-10 -2V-5H-6V-11H6V-5H10V-2Z':'M-8 -2Q-4 -14 7 -6L11 -3L5 -2Z');
  for(let j=0;j<rows;j++){
   const k=.56+j*.17;
   for(let u=-5;u<250;u+=k*19){
    x.save();x.translate(u,y+j*13+rnd()*5);x.scale(k,k);
    x.fillStyle=dark;x.fill(coat);x.fillStyle=light;x.fill(face);
    x.fillStyle=dark;x.fill(hat);
    if(!hats){x.fillStyle=light;x.fillRect(-6,-6,9,1.8);}
    x.restore();
   }
  }
 }
 function bowl({x,rnd,rect,oval,path},top,colors){
  for(let j=0;j<3;j++){
   const y=top+j*33;
   path('M-2 '+y+'q122 56 244 0v55H-2Z',j===0?'#364058':'#222c49');
   x.save();x.translate(0,y);
   for(let i=0;i<210;i++){
    const u=rnd()*240,v=30-(u-120)**2/510+rnd()*24;
    rect(colors[i%colors.length],u,v,3+rnd()*3,2.5);
   }
   path('M0 1Q120 57 240 1',null,'#fffae4',5);
   path('M0 6Q120 62 240 6',null,'#b19175',2);
   x.restore();
  }
  oval(120,203,212,29,'#39674a');
 }
 function goal({x,line,path,rect},u,v,w,h,c=white,bulge=false){
  x.save();x.translate(u,v);
  rect('#16243940',0,0,w,h);
  const net='#f0ffffb8';
  for(let i=0;i<=w;i+=11){
   const b=bulge?Math.max(0,42-Math.abs(i-w*.72)*.75):0;
   path('M'+i+' 0q'+b+' -2 0 '+h,null,net,1.35);
  }
  for(let j=0;j<=h;j+=10){
   const b=bulge?Math.max(0,32-j*.42):0;
   path('M0 '+j+'q'+(w*.78)+' '+(-b)+' '+w+' 0',null,net,1.4);
  }
  line(ink,9,0,h,0,0,w,0,w,h);line(c,6,0,h,0,0,w,0,w,h);x.restore();
 }
 function bus({at,rect,box,dot,line,path},u,v,k,c,b){
  at(u,v,k,0,()=>{
   for(const i of [25,139]){dot(i,66,14,ink);dot(i,66,7,'#c7dce4');dot(i,66,3,ink);}
   box(0,0,165,65,10,c,ink,3);box(3,28,158,17,6,'#163151',ink);
   for(let i=10;i<152;i+=22)line('#aac5db',2,i,29,i-5,43);
   path('M3 52L161 46V53L3 60Z',b);box(151,57,10,5,2,'#fff4ac');
   line(ink,3,2,1,2,-14,162,-14,162,4);line(white,2,2,-13,162,-13);
  });
 }
 function burst({at,line,x,rnd},u,v,k,c){
  at(u,v,k,0,()=>{
   for(let i=0;i<22;i++){x.rotate(Math.PI/11);line(i%2?c:white,1.5,0,9+rnd()*10,0,24+rnd()*27);}
  });
 }
 return {
  // Kronika futbolu
  bern54:scene(d=>{
   const {sky,path,rect,clock,rnd,oval,box,line,text,turf}=d;
   sky('#4c4039','#b8996f','#efe0b3');
   path('M0 97L29 69L49 77L74 57L153 106L240 64V157H0Z','#76634c');
   path('M0 107L71 85L158 126L216 87L240 100V144H0Z','#504330');
   rect('#372822',0,120,240,82);terrace(d,135,5,'#c7af86','#432f23');
   rect('#443127',175,65,41,97);box(161,84,69,32,3,'#483225','#dfc398');text('BERN',196,103,16,'#ffebc4');
   clock(196,55,33,'#f8deb4','#31261f');
   path('M-5 97L67 107L87 120L-5 114Z','#30271d','#d5ba89',3);
   turf(194,'#927147','#775333');line('#e2c99b',4,0,204,240,204);
   for(let i=0;i<24;i++){
    const u=rnd()*240,v=211+rnd()*61;oval(u,v,6+rnd()*22,2+rnd()*3,'#422a1db3');oval(u-4,v-1,8,1,'#dfba80');
   }
  },({rnd,line,film,oval})=>{
   for(let i=0;i<90;i++){const u=rnd()*250,v=rnd()*270;line('#fff2cd8a',.6+rnd(),u,v,u-5,v+9+rnd()*10);}
   for(let i=0;i<23;i++)oval(66+rnd()*100,223+rnd()*36,rnd()*3,1.8,'#442d1e');
   film('#32231f');
  }),
  puskas60:scene(d=>{
   const {sky,lamp,path,rect,crowd,turf,star}=d;
   sky('#06070b','#464854','#ced5db');
   for(const u of [46,191])path('M'+u+' 78L9 207H225Z','#f1f7ff20');
   lamp(38,89,.94);lamp(196,53,1.2);
   rect('#17171f',0,132,240,82);crowd(125,6,['#9da0a8','#3a3b44','#eee','#272737'],4);
   terrace(d,149,5,'#adb1bd','#171823');rect('#d9dce6',0,213,240,5);turf(218,'#5d616b','#494e55');
   for(const u of [12,69,169,215])star(u,147+u%29,9);
  },({film})=>film('#111219',true)),
  celtic67:scene(({sky,sun,rect,oval,rnd,box,path,line,crowd,turf})=>{
   sky('#299edb','#c4f5ff','#fff1ac');sun(201,38,23);
   for(let i=0;i<24;i++){
    const u=i*11,v=82+rnd()*28;
    rect('#665426',u,v,4,50);oval(u,v,19,19,'#195944');oval(u-5,v-8,20,13,i%2?'#529834':'#78b93e');
   }
   rect('#d1bd8f',0,122,240,60);rect('#746648',0,142,240,37);
   box(137,101,110,56,1,'#b9a784','#654c37');rect('#465746',143,109,91,36);
   for(let u=143;u<=240;u+=18){rect('#f9efce',u,105,7,39);rect('#fff9dc',u-2,106,11,5);}
   path('M132 104L149 94H240V104Z','#fff7d6','#755e48');rect('#fff2c7',129,143,111,8);
   crowd(153,8,['#fcffda','#017d42','#ffdc91','#185843']);
   rect('#f6ede0',0,186,240,24);line('#058044',6,0,191,240,191);line('#058044',6,0,204,240,204);
   turf(210,'#76bf37','#60ab28');line('#ffffdb',3,0,264,210,210);
  }),
  azteca70:scene(d=>{
   const {sky,sun,rect,turf,line}=d;
   sky('#02a8cd','#ffef8a','#f4791b');sun(190,40,30,'#ffb423');
   bowl(d,68,['#ffce17','#ea391d','#1ad6d1','#f5eede','#faf3da']);
   turf(184,'#77c127','#52aa22');line('#fffde5',3,0,221,240,221);line('#fffde5',4,230,184,158,270);
   for(const [i,c] of ['#ffda27','#00bb94','#e34c25','#2869bb','#f6f1cd'].entries())rect(c,0,160+4*i,240,4);
  },({path,oval,line,rect})=>{
   oval(196,244,36,6,'#16321563');
   path('M156 227Q183 212 195 194L217 215Q224 227 215 240L192 246Z','#fffdec',ink,3);
   path('M156 227Q176 235 198 220L220 222L215 240L192 246Z','#e2d9c7',ink,2);
   path('M193 200L171 190L189 188L200 193L215 183L206 201Z','#fff2dc',ink,2);
   line('#ae9b84',2,196,204,199,215);line('#f8f6dd',3,184,235,203,231);
   for(let y=0;y<270;y+=4)rect('#271b4714',0,y,240,1);
  }),
  reyman27:scene(d=>{
   const {rnd,rect,text,path,line,sky,turf}=d;
   sky('#ead7ad','#fff6cf','#ad8454');
   for(let j=0;j<3;j++)for(let i=0;i<38;i++)rect('#5d402c46',j*83,3+i*4,52+rnd()*27,2);
   rect('#ecdab4',0,49,240,31);line('#4a3321',2,0,49,240,49);line('#4a3321',3,0,80,240,80);
   text('KRAKÓW   •   1927',159,66,17,'#4e311e',146);
   path('M-3 100L144 119L243 86V195H-3Z','#69422a');
   path('M-5 94L144 112L247 82V94L144 127L-5 109Z','#b88852','#482c1b',3);
   for(let u=0;u<=240;u+=10)rect('#402a1d',u,122,3,80);
   terrace(d,138,4,'#e1c092','#40271f',true);
   for(const u of [14,68,168,223]){
    line('#d8ad71',5,u,191,u,110);line('#d8ad71',4,u-15,117,u,140,u+15,117);
   }
   for(let y=186;y<210;y+=8){rect('#452916',0,y,240,8);rect('#ad7642',0,y,240,6);}
   turf(210,'#ad935e','#c5a676');
  },({at,dot,line,path,grad,film})=>{
   at(193,225,1,-.38,()=>{
    dot(0,0,31,grad(-13,-26,14,26,'#d7a665','#92582c','#442414'),'#301c13',3);
    path('M-22 -21Q-9 -7 -19 24M22 -21Q9 -5 19 24M-15 -4H15M-14 3H14',null,'#452510',2);
    for(let i=-10;i<14;i+=5)line('#ffdfa1',2,i,-7,i,6);
   });film('#312117');
  }),
  forest79:scene(({sky,glow,rect,path,at,rnd,turf,cup,grad})=>{
   sky('#410d23','#f24b47','#ffe0c4');glow(120,116,106,'#ffe9c3');
   for(let j=0;j<3;j++){
    for(let u=-8;u<260;u+=16)at(u,148+j*29,.52+rnd()*.85,0,()=>{
     path('M0 -88L-12 -54H-7L-21 -31H-14L-28 0H28L14 -31H21L7 -54H12Z',['#a43744','#582034','#231626'][j]);
    });
    rect(grad(0,105+j*31,0,155+j*31,'#ffded400','#ffcdc486'),0,105+j*31,240,52);
   }
   turf(205,'#8e1e35','#6c1630');
   for(const u of [42,198]){
    rect('#371224',u-34,206,68,14);rect('#ffbb7a',u-35,205,70,4);cup(u,112,1.3);
   }
  },({confetti})=>confetti(24,['#ff4141','#ffbc82','#fff5dc'],55)),
  widzew83:scene(({sky,rect,oval,rnd,path,box,crowd,turf,line,at,dot})=>{
   sky('#36455e','#adc3cc','#e2f1e7');
   for(const [u,v] of [[22,72],[174,65],[210,42]]){
    for(let i=0;i<10;i++)oval(u-i*8,v-5-i*3,9+i*1.6,6+i,'#cad3d959');
    path('M'+(u-6)+' '+v+'h12l4 101h-20Z','#733f40','#433038');
    rect('#a35c4f',u-8,v,16,6);for(let i=0;i<4;i++)rect('#ce9984',u-5,v+10+i*8,6,2);
   }
   for(let u=0;u<240;u+=36){
    path('M'+u+' 118l36 -19v52h-36Z','#814b49','#452b39');
    for(let i=0;i<3;i++)box(u+4+10*i,121,6,15,2,'#ffd082','#4f3544');
   }
   rect('#632639',0,145,240,66);crowd(141,11,[white,'#bd1c34',red,'#8d2031','#fff1ce'],6);
   for(const u of [4,184])at(u,180,1,-.18,()=>{rect(white,0,0,57,20);rect('#d51b39',0,10,57,10);});
   turf(202,'#48807a','#537967');line('#dae2dc',4,0,237,240,216);
   for(let i=0;i<60;i++)dot(rnd()*240,rnd()*270,rnd()*1.4,'#edfaff91');
  },({oval})=>{
   for(let i=0;i<6;i++)oval(136+i*8,99-i*3,5+i*2,3+i*1.5,'#eeffff5e');
  }),
  maradona86:scene(d=>{
   const {sky,sun,turf,path,oval,line,x,dot}=d;
   sky('#0560ba','#72daff','#ecfbfe');sun(196,41,20);
   bowl(d,46,['#ffcc6c','#1d9bec','#feeee5','#ff8a43']);
   turf(148,'#7fc91c','#67b425');oval(120,201,97,32,null,'#fffed2',3);line('#fffed2',3,0,201,240,201);
   x.save();x.translate(120,194);x.scale(1,.52);
   for(let i=0;i<14;i++){x.rotate(Math.PI/7);path('M0 -30L-11 -98L-4 -151H5L10 -98Z','#123447ad');}
   dot(0,0,95,null,'#123447ba',8);dot(0,0,51,null,'#15364388',6);x.restore();
   const route='M198 144C120 158 283 186 203 201S14 153 28 197S97 205 50 248';
   path(route,null,'#0a462da6',6);x.setLineDash([6,6]);path(route,null,white,3);x.setLineDash([]);
   for(const [u,v] of [[183,156],[205,183],[175,213],[40,169],[34,225]]){oval(u,v+5,9,3,'#09281375');dot(u,v,6,'#18356c',white);}
  }),
  dania92:scene(({sky,sun,rect,turf,crowd,at,oval,dot,path,line,cup,rnd})=>{
   sky('#26bbea','#ffebac','#ffca62');sun(189,36,21);
   rect('#009fbc',0,113,240,80);path('M0 166Q68 138 119 172L100 203H0Z','#f7fcde');
   path('M0 177Q63 149 146 181L240 228V270H0Z','#ffdd8e');
   path('M72 182Q152 77 240 76V210H72Z','#95253c');
   at(110,137,1,-.38,()=>crowd(0,9,[white,red,'#b71131'],6));
   turf(207,'#70b846','#56a650');path('M0 187L120 210L42 270H0Z','#ffda86');
   for(let i=0;i<5;i++)at(147+21*i,155+rnd()*10,.95,0,()=>{
    oval(0,23,15,21,red,ink);dot(0,0,12,red,ink);
    line(white,4,-10,0,10,0);line(white,4,-2,-10,-2,10);dot(4,-3,1.6,ink);dot(-5,-3,1.6,ink);oval(0,5,3,2,ink);
   });
   for(const [u,v,k] of [[58,136,.75],[6,155,1]])at(u,v,k,0,()=>{
    for(let j=0;j<5;j++)path('M'+(j*8)+' 0h8l10 46h-8Z',j%2?white:red);
    line('#763d29',4,0,0,13,51,60,78);line('#763d29',4,40,0,50,45);line('#763d29',4,6,76,58,43);
   });
   cup(197,181,1.1);
  }),
  // Noce, które pamiętamy
  baggio94:scene(d=>{
   const {x,sky,sun,path,line,crowd,turf,oval,rect}=d;
   sky('#0c77bd','#90d7ef','#ffca9b');sun(50,85,25);
   path('M0 128L67 87L126 121L181 75L240 112V163H0Z','#7c879b');
   rect('#555273',0,144,240,54);crowd(143,9,['#ffb96a','#fffdde','#ad5451','#536497'],6);
   turf(191,'#70a730','#78b937');
   goal(d,22,121,196,74);line('#fffdeb',3,0,211,240,211);oval(165,236,14,4,white);
   path('M120 239L48 270H9L113 221Z','#2336465e');
   x.setLineDash([6,7]);path('M165 236Q185 106 199 36',null,white,3);x.setLineDash([]);
   drawBall(x,199,35,16);
  }),
  alaves01:scene(d=>{
   const {x,sky,crowd,rect,box,glow,line,text,confetti,star,turf,lamp,dot}=d;
   sky('#07112d','#17428b','#30adb7');lamp(34,90,.9);glow(182,87,100,'#ffaa44a8');
   rect('#102347',0,141,240,62);crowd(141,11,[white,'#0a51c8','#f43630','#ffb146','#1d3265'],6);
   // Tablica z dziewięcioma zapalonymi lampkami bramek.
   x.save();x.translate(55,0);x.scale(.77,1);line(ink,8,157,94,157,149);line(ink,8,220,94,220,149);
   box(140,32,93,95,6,'#141533',ink,4);box(144,36,85,87,3,null,'#ffc844',2);
   rect('#ed2c38',149,43,35,7);rect('#1685ed',189,43,35,7);
   text('5 : 4',186,72,35,'#ffd85d',79);
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const u=157+i*15,v=96+j*14;
    if(j&&i===4)dot(u,v,4,'#352f44');else{dot(u,v,5,j?'#57baff':'#ff424e');dot(u-1,v-1,2.4,white);}
   }
   star(228,36,15);x.restore();turf(197,'#1c9a67','#137851');line('#c9fff2',4,0,240,240,200);
   confetti(95,['#ffcd45','#ef383d','#52c1ff',white],75);
  },({confetti})=>confetti(24,[red,'#63ceff',gold,white],110)),
  rooney02:scene(d=>{
   const {x,sky,lamp,turf,line,crowd,path,star}=d;
   sky('#172861','#3786b4','#1d3a6a');lamp(205,32,.8);crowd(114,15,['#78adfc',white,'#305bbc','#354679'],6);
   turf(194,'#179757','#36b357');goal(d,15,80,209,116,white,true);
   line(white,5,0,229,240,240);path('M24 202L182 87L53 208L111 151Z','#ffffc274');
   star(186,102,40,'#ffec4d');drawBall(x,186,102,18);
  },({box,at,line,oval,rect})=>{
   oval(196,250,39,7,'#10223270');
   at(196,220,1,.13,()=>{
    box(-9,-36,18,16,6,null,ink,5);box(-29,-11,58,40,9,'#245394',ink,3);
    box(-24,-30,48,62,14,'#2187e5',ink,3);line('#91d7ff',3,-16,-18,14,-18);
    box(-17,-2,34,26,6,'#f57e30',ink,3);rect('#ffe7a7',-12,3,24,4);line(ink,3,9,4,9,10);
   });
  }),
  milla94:scene(d=>{
   const {sky,path,rect,sun,line,at,turf,crowd,confetti,oval}=d;
   sky('#13a48b','#ffca43','#ff891d');sun(193,43,29);
   path('M0 116Q120 173 240 86V181H0Z','#174a43');crowd(137,9,['#ffc92a','#00965e','#ff4545','#fff9bd'],6);
   for(const [i,c] of ['#008544','#ed2633','#ffd21a'].entries())rect(c,0,165+7*i,240,7);
   turf(186,'#37ac37','#68bf25');line(white,5,0,193,40,233,240,205);
   path('M17 210Q57 193 87 226',null,white,4);
   at(39,233,1,.035,()=>{
    line(ink,7,0,0,0,-154);line(white,4,0,0,0,-154);
    path('M0 -155C20 -144 38 -163 61 -152L59 -113Q35 -121 0 -107Z','#f53640',ink,3);
    path('M1 -153Q12 -149 21 -151L20 -115L1 -109Z','#028659');
    path('M40 -154L60 -151L58 -115L39 -116Z','#ffde29');
   });
   for(let j=0;j<2;j++)at(178+j*28,119-j*19,1,j*.2,()=>{
    path('M-7 0H7V-26L21 -28V-20L7 -17',null,ink,4);oval(0,0,8,6,ink);
   });
   confetti(28,['#ffe337',red,white],80,200);
  }),
  ronaldo09:scene(d=>{
   const {sky,path,glow,crowd,star,turf,oval,rect,box,rnd,line,grad}=d;
   sky('#152554','#44579d','#cbdcff');
   for(let j=0;j<3;j++){
    rect('#24346d',0,67+42*j,240,41);crowd(68+42*j,6,[white,'#bbc8ed','#5f6ea5','#223c89'],7);
    rect(white,0,102+42*j,240,4);
   }
   for(let i=0;i<27;i++){
    const u=rnd()*240,v=65+rnd()*116;glow(u,v,17,'#e7fcff');star(u,v,5+rnd()*12);
   }
   path('M2 62L134 246H34Z','#ffffff59');path('M217 0L45 239H155Z','#fbffff6b');
   glow(217,28,50,'#ffffff');star(217,28,36);turf(190,'#14916d','#168568');
   path('M92 186L67 270H177L148 186Z','#253fb3');
   box(14,230,212,59,19,grad(14,0,226,0,'#939bcc',white,'#9bafe7'),ink,3);
   oval(120,234,106,32,white,ink,3);oval(120,234,95,28,null,'#e8c344',3);
   for(const u of [26,210]){line(ink,2,u,188,u,227);oval(u,188,7,4,ink);}
  }),
  poznan10:scene(d=>{
   const {rnd,sky,lamp,crowd,glow,box,dot,oval,line,rect,at,turf}=d;
   sky('#041038','#185ee9','#88ccff');lamp(197,44,1);lamp(28,85,.74);
   crowd(105,8,['#254bba','#91caff',white,'#114ad0'],6);glow(120,134,104,'#68deff');
   turf(208,'#2c53a8','#255fac');
   for(let j=0;j<2;j++){
    const k=j?1.17:.83;
    for(let i=0;i<=(j?5:7);i++)at(i*41*k+j*9,137+j*40+(i%2)*7,k,0,()=>{
     box(-17,5,34,45,9,i%2?'#1567ec':'#10328e',ink,2.5);
     line(ink,14,-27,1,-12,13,12,13,27,1);line(i%2?'#3f8df5':'#214fb9',10,-27,1,-12,13,12,13,27,1);
     oval(0,0,11,13,'#172748',ink);box(-13,-5,26,6,2,white);
     rect(white,-16,11,32,5);rect(white,5,16,6,14);dot(-26,0,5,'#ffcb94',ink);
     rect('#0c1e52',-16,40,32,9);
    });
   }
   rect('#11234d',0,230,240,7);rect('#ddebff',0,230,240,3);
   for(let i=0;i<72;i++)rect('#e8faffdb',rnd()*240,rnd()*270,1.4+rnd(),2);
  },({rnd,dot})=>{for(let i=0;i<18;i++)dot(rnd()*240,rnd()*270,1+rnd()*1.7,'#fffD');}),
  remontada17:scene(d=>{
   const {sky,rect,crowd,box,glow,text,path,turf,line,confetti,at,rnd}=d;
   sky('#0b164c','#643487','#ed3151');glow(40,108,88,'#fa3d6c');
   burst(d,32,102,1.3,'#ffcc42');burst(d,191,113,1.6,'#e98eff');
   box(157,9,78,76,6,'#121333','#06091a',4);box(161,13,70,68,4,null,'#ffd862');
   text('6:1',196,36,38,white);rect('#942747',163,57,66,22);text("95′",196,69,20,'#ffec83');
   crowd(138,12,['#db3354','#527dfc','#fca336','#2b1d5c'],7);
   for(let i=0;i<20;i++)at(i*13,195+rnd()*20,.7+rnd()*.8,rnd()*.4-.2,()=>{
    path('M-8 9L-6 -15L-17 -32L-14 -36L-4 -24Q-10 -38 0 -38T4 -24L15 -40L19 -36L7 -14L10 9Z','#19153d');
   });
   for(const u of [5,173])at(u,210,1,-.28,()=>{
    line(ink,4,0,0,33,-92);path('M32 -93L79 -96L63 -58L19 -60Z','#c32351',ink);
    path('M45 -93L63 -94L48 -59H32Z','#2544b6');
   });
   turf(221,'#302475','#3f3499');confetti(57,['#ff4169','#ffc847','#78a9ff'],90);
  },({confetti})=>confetti(14,[gold,white],153)),
  piast19:scene(d=>{
   const {sky,path,rect,box,clock,glow,rnd,line,at,confetti,oval,star}=d;
   sky('#19164b','#e1325d','#ffac54');
   rect('#f9c578',170,74,43,86);path('M161 76L183 44L191 5L199 44L222 76Z','#173455',ink,3);
   clock(191,93,15,'#ffe297','#55313e');
   for(let i=0;i<7;i++)at(i*41-3,124+rnd()*16,1,0,()=>{
    rect(i%2?'#e0955b':'#ffd89d',0,0,41,75);path('M-3 0L20 -25L43 0Z','#952647',ink);
    for(let j=0;j<3;j++)box(3+13*j,6,9,16,2,'#73354f','#f7a353');
   });
   rect('#45204a',0,196,240,74);
   bus(d,41,163,1.08,blue,red);
   for(const u of [25,208]){
    for(let i=0;i<11;i++)oval(u+rnd()*25-12,166-i*6,10+i,14,'#ff33443a');
    line(ink,7,u,192,u,169);glow(u,164,63,'#ff350f');glow(u,164,26,'#ffcc2c');star(u,164,18);
   }
   confetti(44,[red,blue,white]);
  },({at,rect,line})=>{
   for(const u of [-12,159])at(u,214,1,u<0?.29:-.27,()=>{
    line(ink,25,0,9,75,9);rect(blue,0,0,75,18);
    for(let i=0;i<4;i++)rect(red,6+i*20,0,9,18);
    for(const pos of [11,65]){
     line(ink,14,pos,90,pos,17);line('#f7ddac',9,pos,90,pos,17);line(blue,14,pos,90,pos,39);
    }
   });
  }),
  haaland23:scene(d=>{
   const {x,sky,glow,path,line,star,rnd,rect}=d;
   sky('#0c1948','#006ed4','#89efff');glow(190,66,100,'#5feaff');
   for(let i=0;i<24;i++)star(rnd()*240,rnd()*184,rnd()*6);
   goal(d,9,93,222,144,'#c8fbff');
   rect('#6fc7ef',0,236,240,34);
   for(let i=0;i<12;i++){
    const u=i*22;line('#dcfbff98',2,u,237,u*1.9-95,270);
   }
   // Dwa stosy po 18 piłek po obu stronach zawodnika.
   const patches=new Path2D('M0 -5L5 -1L3 4H-3L-5 -1ZM-4 -11L0 -8L4 -11ZM8 -4L10 2L11 -5ZM-8 -4L-10 2L-11 -5ZM-6 10L0 8L6 10Z');
   for(const side of [0,163])for(let j=0;j<6;j++)for(let i=0;i<3;i++){
    const u=side+14+i*23+j%2*4,v=115+j*23;
    d.dot(u,v,11.8,'#e1faff',ink,2);
    x.save();x.translate(u,v);x.rotate((i+j)*.6);x.fillStyle=ink;x.fill(patches);x.restore();
   }
   path('M17 240L2 218L20 226L25 205L37 233L57 229L66 251L27 260Z','#99e4ff','#eaffff',2);
  },({at,path,grad,line,star})=>{
   at(190,55,.85,-.13,()=>{
    path('M-20 1Q-57 -5 -48 -43Q-38 -19 -15 -19L15 -19Q38 -19 48 -43Q57 -5 20 1Z','#8addff',ink,4);
    path('M-46 -34L-32 -10L-17 -10M46 -34L32 -10L17 -10',null,white,4);
    path('M-28 15Q-29 -21 0 -29Q29 -21 28 15Z',grad(-28,0,28,0,'#1c7bb5','#dbffff','#3487e3'),ink,3);
    path('M-31 6H31V17H5L0 32L-5 17H-31Z','#aff8ff',ink,3);line(white,5,0,-25,0,6);star(28,9,16);
   });
  }),
  // Zadania ligowe
  win10:scene(({sky,glow,rect,line,dot,turf,path,star})=>{
   sky('#261353','#7531ac','#f97586');turf(213,'#493078','#342868');
   for(const u of [34,206]){
    line(ink,8,u,51,u,236);
    for(let i=0;i<5;i++){
     const v=68+34*i;
     rect('#b57737',u-7,v+8,14,9);dot(u,v,14,'#ffc429',ink,3);glow(u,v,30,'#ffec41');dot(u,v,9,'#fff6b8');star(u-6,v-7,10);
    }
   }
   path('M60 221L105 182L141 182L187 221Z','#ff9860');
  }),
  city:scene(({sky,rect,rnd,path,oval,star,glow,line})=>{
   sky('#021960','#106afa','#7bddff');glow(104,126,105,'#86d8ff');oval(195,41,20,20,'#cef4ff');
   for(let j=0;j<2;j++)for(let u=-5;u<240;u+=26){
    const y=85+rnd()*63+j*33;
    rect(j?'#081851':'#1554ac',u,y,24,235-y);
    line('#163786',2,u+12,y,u+12,y-17);
    for(let v=y+6;v<218;v+=10)for(let i=0;i<3;i++)if(rnd()>.45)rect('#92faff',u+4+i*6,v,3,5);
   }
   rect('#1269e1',0,215,240,55);path('M0 204Q120 222 240 204L240 225Q120 245 0 225Z','#01215a','#80deff',3);
   for(let i=0;i<15;i++)star(rnd()*240,rnd()*90,rnd()*5);
  }),
  fort:scene(({sky,oval,path,line,at,rect,turf,box})=>{
   sky('#142852','#7967bd','#ffb776');oval(178,58,39,39,'#fff3c8');
   rect('#575884',0,154,240,80);rect('#2e345e',0,148,240,7);
   for(const u of [33,207])at(u,0,1,0,()=>{
    line(ink,3,0,59,0,105);path('M0 58L-34 65L0 77Z','#25d178',ink);
    path('M-29 90H-17V102H-6V90H6V102H17V90H29V118L23 125L27 224H-27L-23 125L-29 118Z','#8791ba',ink,3);
    rect('#454571',-23,121,46,8);
    for(let i=0;i<4;i++){rect('#646791',-23,141+i*22,46,3);rect('#646791',i%2?-13:12,143+i*22,3,20);}
    box(-6,132,12,24,6,ink);rect('#ffbf52',-2,138,4,12);
   });
   turf(219,'#159055','#127258');
  }),
  full:scene(({sky,clock,turf,rect,crowd,line,at,path})=>{
   sky('#13adcc','#7bd8ff','#fff5aa');rect('#133352',0,134,240,80);crowd(135,12,[white,blue,'#fc9449']);
   turf(191,'#1c9a58','#26b669');
   at(176,96,1,-.16,()=>{
    path('M-11 -62V-82H11V-62M41 -46L54 -59L64 -49L51 -37','#ef463e',ink,4);
    clock(0,0,56,'#fffde4',ink);line(red,4,0,0,0,-45);
   });
   line(white,4,0,216,240,209);
  }),
  double10:scene(({x,sky,glow,line,path,at,oval,turf})=>{
   sky('#07334f','#1396ac','#8cf2c3');glow(120,151,108,'#fff7a4');
   line(ink,12,120,207,120,74);line(ink,11,26,75,214,75);line(gold,5,26,73,214,73);
   for(const u of [36,204])at(u,75,1,0,()=>{
    line(ink,3,-32,82,0,0,32,82);oval(0,0,6,6,gold,ink);
    if(u<120)drawBall(x,0,59,21);
    else path('M-23 80Q-25 46 4 46V34L26 53L3 68V57Q-12 58 -23 80Z',white,ink,3);
    path('M-35 81H35Q27 105 0 105T-35 81Z','#ffb51c',ink,3);line('#fff7ab',4,-29,84,29,84);
   });
   turf(218,'#0e756c','#0a8675');
  }),
  one0:scene(({sky,sun,oval,grad,text,star,line,at})=>{
   sky('#871f24','#e56222','#ffab25');sun(120,148,80);
   at(151,133,1,.25,()=>{
    oval(8,0,81,91,'#b5520f','#59270a',5);
    for(let i=-6;i<=6;i++){const u=Math.sqrt(81*81-(i*12)**2);line('#722c07',2,u,i*14,u+8,i*14);}
    oval(0,0,81,91,grad(0,-90,0,90,'#fff796','#f5a00c','#ffda46'),'#7d3509',4);
    oval(0,0,69,76,null,'#c8730f',5);text('1',22,4,101,'#a2460e');text('1',19,1,101,'#fff88e');star(40,-72,23);
   });
  }),
  six0:scene(({sky,rect,line,path,dot,crowd,oval})=>{
   sky('#56b6e2','#ade3f1','#ffe48a');rect('#0d5958',0,87,240,59);crowd(88,8,[white,'#0f7973','#ffcc7b']);
   rect('#d85828',0,132,240,140);path('M0 264L43 137H197L240 264Z','#ed733d',white,4);
   line(white,3,16,215,224,215);line(white,3,120,137,120,215);
   rect('#203043ab',0,159,240,37);for(let u=0;u<240;u+=8)rect('#182549',u,159,1,37);for(let y=163;y<196;y+=7)rect('#182549',0,y,240,1);
   rect(white,0,157,240,5);oval(196,101,28,34,null,ink,8);line(ink,8,196,135,195,182);
   for(let i=-2;i<3;i++){line(white,1,196+i*8,78,196+i*8,124);line(white,1,175,101+i*10,217,101+i*10);}
   dot(34,136,18,'#d0fa28',ink,3);path('M20 126Q42 132 36 153',null,white,3);
  }),
  nine5:scene(({sky,at,rect,line,box,text,path,star})=>{
   sky('#561856','#a2316d','#f39d60');
   at(118,138,1,-.14,()=>{
    box(-99,-80,198,200,7,'#6f3a26',ink,4);box(-96,-85,192,193,6,'#fff4c9',ink,3);
    for(let u=-80;u<96;u+=18)box(u,-93,6,20,3,'#9394a2',ink);
    for(let y=-62;y<108;y+=17)rect('#9ac9d3',-94,y,188,1);
    line('#e68486',2,-70,-83,-70,106);text('9,5',60,-44,34,'#cb3038');path('M35 -26L84 -28',null,'#cb3038',4);
   });
   at(47,164,1,.31,()=>{box(-10,-50,20,98,2,'#ffb930',ink,3);rect('#f26687',-9,-48,18,14);path('M-10 48L0 72L10 48Z','#fbdbaa',ink);});
   star(203,47,19);
  }),
  dbl:scene(d=>{
   const {sky,rect,confetti,glow,star,line,oval,cup}=d;
   sky('#218dd2','#ffbc74','#ee7a4c');glow(120,124,111,'#fff8c0');
   rect('#453b56',0,206,240,65);line(white,4,0,241,240,241);
   bus(d,6,107,1.38,'#b7163e','#ffe788');
   for(const u of [40,197]){
    cup(u,39,.91);oval(u,147,24,23,'#254771',ink,3);star(u,147,18);
   }
   confetti(77,[white,red,gold]);
  }),
  // Zadania za całą karierę
  m500:scene(({sky,rect,at,path,rnd,line,box})=>{
   sky('#0c1e39','#655442','#cf8643');
   for(let i=0;i<5;i++){rect('#5a321e',i*51,0,4,270);rect('#fcbb563d',i*51+4,0,3,270);}
   const colors=['#fa6040','#ffc52f','#50bcf0','#83d223','#f7f1cf'];
   for(let j=0;j<5;j++)for(let i=0;i<3;i++)at(33+i*86,92+j*36,.85+rnd()*.23,rnd()*.6-.3,()=>{
    path('M-32 -19Q-20 -7 -8 -19L9 -4Q42 -3 37 12L-34 11Z',colors[(i+j*2)%5],ink,3);
    line(ink,4,-33,12,35,12);for(let n=0;n<4;n++)box(-30+n*19,13,7,6,1,white,ink);
    for(let n=0;n<3;n++)line(white,2,-14+n*6,-12+n*4,-18+n*6,-6+n*4);
   });
  }),
  clubs6:scene(({sky,rect,at,box,line,path})=>{
   sky('#affaef','#fda85c','#f0744b');rect('#64354a',0,216,240,54);
   box(91,53,58,50,12,null,ink,10);box(10,77,220,145,16,'#a04c2d',ink,4);
   box(19,86,202,126,9,'#52233a','#ed9d47',3);
   for(const [i,c] of [blue,red,'#17b86e','#893cd2','#fab82b','#129ead'].entries())at(32+i*35,100,1,(i-2)*.05,()=>{
    box(-16,0,32,118,5,c,ink,3);for(let j=0;j<3;j++)rect(white,-14,8+j*35,28,11);
    for(let j=0;j<5;j++)line(white,3,-12+j*6,116,-12+j*6,123);
   });
   path('M6 172H234L221 229H19Z','#b46233',ink,4);line('#f6a855',4,13,180,227,180);
   for(const u of [38,176])box(u,173,23,30,4,'#ffd164',ink,3);
  }),
  lands4:scene(({sky,at,rect,box,oval,line,path,text})=>{
   sky('#053269','#387dc6','#87dfd7');
   at(120,146,1,.12,()=>{
    box(-107,-91,214,177,9,'#f3edc6',ink,5);line('#ba9270',3,0,-87,0,79);
    for(let y=-69;y<=75;y+=15)rect('#86b4a654',-102,y,204,1);
    for(let i=0;i<4;i++)at(i%2?70:-70,i<2?-49:40,.94,i%2?-.4:.23,()=>{
     const c=[blue,'#a61c35','#11724f','#773993'][i];
     oval(0,0,31,31,null,c,3);oval(0,0,26,26,null,c,1.5);
     text(['I','II','III','IV'][i],0,-16,11,c);
     path('M-21 -1H-7L5 -12H11L6 -1H19L21 3H4L8 16H2L-8 3H-18Z',c);
    });
   });
  }),
  t10:scene(({sky,rect,line,cup,path,star})=>{
   sky('#18222b','#774326','#dd8c46');
   for(let i=0;i<3;i++){
    const y=70+i*56;
    rect('#351d23',0,y,240,57);
    for(const u of i===2?[40,200]:[23,65,175,217])cup(u,y+9,.55);
    line('#f1a657',6,0,y+51,240,y+51);
   }
   for(const u of [0,162])path('M'+u+' 70h42L'+(u-38)+' 232H'+(u-80)+'Z','#dbfaff2e');
   star(60,106,13);star(204,166,19);
  }),
  cups5:scene(({sky,at,dot,line,cup,oval,rect})=>{
   sky('#b03077','#fc8795','#ffe6a1');rect('#782d47',0,221,240,49);
   for(const [u,v] of [[37,111],[202,111],[121,33],[44,194],[200,194]]){
    for(let j=-1;j<2;j++)at(u,v,v===33?.57:.78,j*.41,()=>{
     line('#197444',5,0,6,0,-35);oval(7,-17,9,4,'#40952b');
     for(let i=0;i<6;i++)dot(10*Math.sin(i*1.047),-35+10*Math.cos(i*1.047),8,j?white:'#ec2344','#9d2c49',1);
     dot(0,-35,7,gold);
    });
    if(v!==33)cup(u,v,.86);
   }
  }),
  ovr90:scene(d=>{
   const {sky,dot,at,glow,star,path,oval,rnd}=d;
   sky('#121342','#542690','#fa6852');glow(180,157,96,'#ffb054');
   for(let i=0;i<42;i++)star(rnd()*240,rnd()*223,rnd()*6);
   dot(34,112,24,'#e574ac');at(34,112,1,-.38,()=>oval(0,0,40,9,null,'#ffb777',4));
   at(188,98,1,.36,()=>{
    path('M-16 39L-2 129L16 39Z','#ff6629');path('M-8 39L0 99L9 39Z','#fff186');
    path('M-15 2L-32 19L-33 49L0 33L33 49L32 19L14 2Z',red,ink,3);
    path('M0 -68Q-32 -37 -15 39H15Q32 -37 0 -68Z','#f1f8ff',ink,3);
    path('M0 -67L-15 -41H15Z',red,ink,2);dot(0,-12,12,'#72deff',ink,4);
   });
   for(let i=0;i<10;i++)dot(i*28,245+rnd()*24,22+rnd()*17,'#ffe0b9');
  }),
  ga300:scene(({sky,box,rect,line,at,path})=>{
   sky('#258386','#0e394c','#072439');
   at(121,146,1,-.085,()=>{
    box(-109,-92,218,191,8,'#e2efe9',ink,5);
    for(let i=-92;i<108;i+=16)rect('#95becc',i,-89,1,184);
    for(let i=-74;i<96;i+=16)rect('#95becc',-106,i,212,1);
    for(let i=-79;i<90;i+=20)box(-115,i,20,7,3,'#93a2b1',ink);
    for(let i=0;i<4;i++){rect(i%2?'#207e77':'#f09621',32+i*17,44-i*22,12,39+i*22);}
    path('M28 0L45 -22L59 -19L92 -63M74 -63H92V-44',null,'#cb2941',5);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)line(ink,2,-83+j*9,-59+i*35,-83+j*9,-40+i*35);
    for(let i=0;i<4;i++)line('#c4253d',3,-89,-42+i*35,-51,-57+i*35);
   });
  }),
  clean100:scene(d=>{
   const {sky,rnd,path,star,rect,glow}=d;
   sky('#192d76','#008ec9','#abf6fa');glow(151,76,114,'#a2fff5');
   rect('#8fe0ff',0,210,240,60);goal(d,17,75,206,142,'#d7ffff');
   for(let i=0;i<16;i++){
    const u=15+i*13;path('M'+u+' 72h15l-9 '+(12+rnd()*37)+'Z','#94e8ff','#eeffff',2);
   }
   for(const u of [0,188])path('M'+u+' 270v-100l19 42 21 -34 11 92Z','#5ac4ff','#dcfbff',3);
   for(let i=0;i<24;i++)star(rnd()*240,rnd()*270,rnd()*8);
  }),
  old38:scene(({sky,sun,path,turf,line,at,rect,oval,rnd})=>{
   sky('#ec694c','#ffbe55','#ffefd7');sun(51,106,38);
   for(let i=0;i<16;i++)oval(i*17,150,18,18+rnd()*32,'#735339');
   rect('#4c422f',0,154,240,25);turf(179,'#83a13d','#739234');line(white,4,0,203,240,258);
   at(190,188,1,.05,()=>{
    oval(0,54,44,6,'#25151c6b');
    const wood='M-38 39Q-8 66 44 38M-26 48L-18 7H20L28 44M-31 6H21L32 -67M-28 4L-32 -21H25';
    path(wood,null,'#45211c',9);path(wood,null,'#c57634',4);
    path('M17 0L3 -62L26 -67L21 0Z','#f2d594','#512b22',3);
    path('M-30 -6Q-8 -15 14 -6V4H-30Z','#e7b970','#512b22',3);
   });
  })
 };
})();
