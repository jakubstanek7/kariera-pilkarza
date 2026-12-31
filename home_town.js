// The same skyline from the touchline and from the new square.
function townGround(W,H,r,club,level){
 const [cv,x]=layer(W,H,r),{box,grad,oval,poly,line,glow,star}=epicInk(x),[a,b]=clubColors(club),C=W/2,rnd=seeded('rynek|'+club),square=level===3;
 const dusk=level===1,ink='#2e2942',sun='#fff6bc',sx=W*.77,sy=dusk?154:95;
 box(grad(0,242,...(dusk?['#39467f','#d77579','#ffbd6e','#ffdf8d']:['#396eb0','#74bee0','#ffdaab','#ffb56a'])),0,0,W,H);
 glow('#ffdb85e6',sx,sy,187);oval(sun,sx,sy,33);
 for(let i=0;i<34;i++){
  const u=rnd()*W,v=25+rnd()*126;
  poly('#ffe7bd61',u-56,v+3,u-6,v-3,u+23,v-1,u+52,v+2);
 }
 for(let i=0;i<3;i++)for(let u=-80;u<W+100;u+=98)oval(['#a36774','#874e64','#593f5d'][i],u,254+14*i,132,52+40*rnd());
 // Slate roofs, dormers, chimneys and the clock.
 for(let u=-12;u<W+35;){
  const w=30+rnd()*36,y=171+rnd()*35;
  box(rnd()>.5?'#b76850':'#985454',u,y,w,70);box('#5a3952',u,y,w*.32,68);box('#63384a',u+w*.65,y-23,6,21);
  poly('#462f4a',u-4,y,u+w*.26,y-19,u+w*.78,y-19,u+w+4,y);
  poly('#854052',u+w*.26,y-19,u+w*.78,y-19,u+w+4,y,u+w*.43,y);
  line('#ffaf63',1.5,u+w*.26,y-19,u+w*.78,y-19,u+w+4,y);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(rnd()>.5?'#ffcd78':'#513447',u+6+i*w*.3,y+6+j*15,5,8);
  u+=w+1;
 }
 const tower=W*.18;
 x.save();x.translate(tower,dusk?101:86);
 box('#b7694b',-16,0,32,115);box('#6b4255',-16,0,10,115);box('#ffc67a',12,0,4,115);
 for(const i of [-8,0,8]){box(ink,i-2,33,4,14);oval(ink,i,33,2,4);}
 poly(ink,-20,1,-9,-11,0,-53,8,-11,20,1);poly('#8f4d57',0,-53,8,-11,20,1,6,1);
 line(ink,2,0,-64,0,-47);line(ink,2,-5,-59,5,-59);oval(ink,1,15,10);oval(sun,1,15,8);line(ink,1.4,1,9,1,15,6,17);
 x.restore();
 for(let i=0;i<60;i++){const u=rnd()*W,v=211+rnd()*19;oval('#313848',u,v,16,24);oval('#525344',u+5,v-9,11,15);}
 const palette=[a,b,'#fce5b5','#ec855c','#eff0da','#414564','#354665'];
 const crowd=(l,right,top,bottom,step)=>{
  for(let y=top;y<bottom;y+=step*1.29)for(let u=l+rnd()*step;u<right;u+=step){
   const v=y+rnd()*step*.5,c=palette[rnd()*palette.length|0];
   oval(ink,u,v,step*.42);oval(rnd()>.5?'#bf805e':'#f1bc8a',u+1,v+1,step*.29);
   box(c,u-step*.44,v+step*.42,step*.88,step);
   if(rnd()<.18){line(c,step*.23,u-step*.68,v-step*.67,u-step*.36,v+step*.68,u+step*.36,v+step*.68,u+step*.68,v-step*.67);line(rnd()>.5?a:b,step*.32,u-step*.83,v-step*.72,u+step*.83,v-step*.72);}
  }
 };
 if(!dusk){
  const left=W*.065,right=W*.965;
  for(const u of [W*.076,W*.91]){
   for(const d of [-1,1])line(ink,3,u+d*4,83,u+d*7,210);
   for(let j=0;j<8;j++)line(ink,1.8,u-5,83+13*j,u+5,96+13*j,u-5,109+13*j);
   x.save();x.translate(u,82);x.rotate(u<C?.14:-.14);box(ink,-24,-13,48,26);
   for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)oval('#fffde5',i*6.6,j*7,2.65);
   glow('#fff4abbb',0,0,58);star(-11,-3,19);x.restore();
  }
  if(!square){
   poly(ink,left,162,right,132,right,292,left,286);
   for(let j=0;j<5;j++)box('#4e4657',left,187+j*16,right-left,3);
   crowd(left+6,right-6,184,275,6);
   for(let u=left+5;u<right;u+=53)line('#c9a588',3,u,158,u,278);
   poly('#181f32',left-12,145,right+13,115,right-4,164,left+3,186);
   poly('#e3d8bd',left-12,143,right+13,113,right+10,124,left-10,155);
   line(a,5,left-10,157,right+10,126);
   for(let i=0;i<18;i++){
    const u=left-7+(right-left+11)*i/18,y=160-30*i/18;
    line('#9194a2',1.6,u,y,u+8,y+13,u+(right-left+11)/18,y-1);
    if(i%3===0)glow('#fffcd1cc',u+4,y+12,14);
   }
   for(let j=0;j<9;j++){const u=left+(right-left)*j/9;box(j%2?a:b,u,255,(right-left)/9,15);}
  }else{
   // Ribs and a continuous glazed facade around the bowl.
   oval('#263041',C,155,W*.54,50);
   x.save();x.beginPath();x.ellipse(C,150,W*.55,49,0,0,7);x.clip();
   for(let u=0;u<W;u+=12)line('#8191a0',2,u,95,C+(u-C)*.86,158);
   oval('#ffdea0',C,158,W*.42,39);x.restore();
   poly('#34435d',-20,139,C,172,W+20,139,W-17,283,15,283);
   for(let j=0;j<25;j++){
    const u=-14+j*(W+28)/24,y=139+34*Math.sin(j/24*Math.PI),z=C+(u-C)*.81;
    line('#9ba8b5',6,u,y,z,281);line('#ffe4bc',2,u-2,y,z-2,281);
   }
   for(const [off,c,k] of [[0,'#efeee7',15],[10,a,7],[20,b,6],[62,'#142339',14],[67,'#f3d288',3]]){
    x.beginPath();x.moveTo(-12,140+off);x.quadraticCurveTo(C,207+off,W+12,140+off);x.strokeStyle=c;x.lineWidth=k;x.stroke();
   }
   box('#27283a',0,262,W,32);
   for(let i=0;i<W;i+=27)box('#e4aa74',i,266,16,17);
  }
 }
 if(dusk){
  box('#624452',0,230,W,72);box('#322635',0,222,W*.31,36);box('#936049',0,219,W*.33,6);
  for(let j=0;j<4;j++){const p=figureSprite(guest(club+j,[a,b]),{turn:1,cheer:j%2},.35);putSprite(x,p,12+j*21,221,.16);}
 }
 crowd(-5,W+5,dusk?236:272,298,8);
 box(grad(295,440,...(square?['#efbe8f','#aa6e60','#624459']:['#8eac47','#4c8044','#214839'])),0,294,W,148);
 for(let j=0;j<8;j++){
  const y=295+7*j+1.65*j*j;
  box(square?'#633c503d':'#ecfbab17',0,y,W,square?1.5:8+2*j);
  if(square)for(let i=-15;i<=15;i+=2)line('#643a4936',1,C+(i+j%2)*(y-270)*.37,y,C+(i+j%2)*(y-258)*.37,y+9+j*3);
 }
 if(!square){
  for(let j=0;j<500;j++){const u=rnd()*W,v=310+rnd()*130;line('#fbfeae32',1,u,v,u+2,v-rnd()*5);}
  line('#f2f6d395',3,0,365,W,365);line('#f2f6d395',3,C,294,C,440);
  const u=W*.72;
  for(let j=0;j<10;j++)line('#ffffff8c',1,u+j*8,271,u+j*8,312);
  for(let j=0;j<5;j++)line('#ffffff8c',1,u,273+j*8,u+72,273+j*8);
  line('#faf4dc',4,u,313,u,270,u+72,270,u+72,313);
  for(let j=0;j<W+36;j+=19)if(Math.abs(j-C)>W*.2){
   line('#4a3540',4,j,270,j,330);
   line('#4a3540',5,j-10,281,j+10,281);line('#986556',3,j-10,304,j+10,304);
  }
 }
 glow('#ffb55b59',sx,sy,161);
 return cv;
}
function townBronze(who){
 const [cv,x]=layer(184,296,1.7);
 x.translate(92,135);x.scale(1/who.look.height,1/who.look.height);
 const arm=[[[56,-59,-2],[73,-90,-8]],[[56,-9,4],[33,13,-21]]];
 drawFigure(x,{...who,number:'',kit:{colors:['#c9b29a','#897262'],pattern:'plain'},look:{...who.look,boots:'#765846',captain:false}},{turn:.91,arms:arm,legs:{k:1,d:1,feet:[[-32,79,-43,105],[16,97,20,136]]}});
 x.scale(who.look.height,who.look.height);drawBall(x,-43,127,16,false);
 // Map the actual hair and pose to patinated bronze, with a bright edge facing the sun.
 const w=cv.width,h=cv.height,p=x.getImageData(0,0,w,h),d=p.data,metal=['#202831','#36453e','#587267','#8c633e','#b88142','#e6bb76','#ffe8a4'].map(hexRgb);
 for(let j=0;j<d.length;j+=4)if(d[j+3]){
  const edge=!d[j+15]||!d[j-8*w+3],lum=(d[j]+2*d[j+1]+d[j+2])/4;
  const u=(j/4%w)/w,v=j/(w*h*4),k=clamp(lum/55+u*1.6-.7+Math.sin(13*u+v*5)*.7,0,5);
  const lo=metal[Math.floor(k)],hi=metal[Math.ceil(k)];for(let z=0;z<3;z++)d[j+z]=edge?metal[6][z]:blend(lo[z],hi[z],k%1);
 }
 x.putImageData(p,0,0);return cv;
}

function townView({level,club,who,kid}){
 const H=440,[a,b]=clubColors(club),square=level===3,ink='#2e2942',rnd=seeded('festyn|'+club),bits=bitsOf(rnd,47);
 let back,statue,kids,fans,badge;
 const setup=(w,h,ratio)=>{
  const W=w*H/h;
  back=townGround(W,H,ratio*h/H,club,level);badge=drawCrest(club);
  if(square)statue=townBronze(who);
  kids=Array.from({length:6},(_,i)=>{
   const p=i===0&&kid?kid:guest(club+'|'+i,i%2?[a,b]:[b,a]);
   return figureSprite({...p,look:{...p.look,beard:'none'}},{turn:square?.12:1,cheer:i%2?.84:.2},.64);
  });
  fans=Array.from({length:5},(_,i)=>figureSprite(guest(club+'|ławka'+i,i%2?[a,b]:['#344563','#efb374']),{turn:1,cheer:i%2?.82:1},.6));
 };
 const paint=(x,time,w,h)=>{
  const t=Math.min(5,time),W=w*H/h,C=W/2,{box,grad,oval,poly,line,figure,glow}=epicInk(x),rise=easeIn(t,.6,2.4),fall=easeIn(t,1.05,2.45);
  x.save();x.scale(h/H,h/H);
  const zoom=1+.045*easeIn(t,0,5);x.translate(C,239);x.scale(zoom,zoom);x.translate(-C,-239);
  x.drawImage(back,0,0,W,H);
  if(level===2){
   const u=blend(W*.64,W+149,easeIn(t,0,4.6));
   x.save();x.translate(u,50);line('#b96633',5,0,82,0,-18);line('#75423a',1.8,-90,0,0,-18,42,0);
   box('#e49b47',-99,-2,148,5);box('#704447',27,2,18,10);box('#ba652a',-8,3,14,12);box('#ffc988',-6,5,7,6);
   line(ink,1,-57,0,-57,26,-54,29,-51,26);x.restore();
  }
  for(let j=0;j<8;j++){
   const age=t-(square?1.12:0);if(age<0)break;
   const u=(square?C:W*.42)+Math.sin(j*13.4)*(21+age*38)+age*13,v=(square?252:69)-age*(square?55:9)+Math.cos(j*11)*22;
   const flap=Math.sin(age*10+j)*6,c=square?'#fff9de':ink;
   line(c,square?3:1.6,u-8,v+flap,u,v,u+8,v+flap);if(square)oval(c,u,v,4,2);
  }
  // Flags run down both sides of the pitch.
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const u=C+d*W*(.48-i*.112),v=(square?222:201)+i*17+Math.sin(t*3+i)*3,f=4*Math.sin(t*4+i);
   line(ink,2.4,u,300,u,v-4);
   for(let j=0;j<3;j++){
    const y=v+j*8;poly(j===1?b:a,u,y,u-d*22,y+f,u-d*40,y-2,u-d*40,y+7,u-d*22,y+9+f,u,y+9);
   }
  }
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const u=C+d*W*(.47-j*.085),v=341-j*4,idx=j+(d>0?3:0);
   oval('#30213666',u,square?v:305,16,4);
   if(square)putSprite(x,fans[idx%5],u,v,.3);
   else{
    putSprite(x,kids[idx],u,305+2*Math.sin(t*3+j),.24);
    if(level===2){
     const y=243+j*2+Math.sin(t*4+j)*3;
     line(a,6,u-16,y,u+16,y);for(const n of [-13,-9,9,13])line(b,2,u+n,y-3,u+n,y+3);
    }
   }
  }
  if(square){
   const u=C+Math.min(42,W*.095);
   x.save();x.translate(u,0);
   oval('#32233977',-21,369,95,13);
   box('#493a42',-66,353,132,17);box('#ecc597',-66,353,132,4);box('#79534c',-55,342,110,11);
   box(grad(290,344,'#9b755f','#d3ac83'),-47,288,94,55);box('#7d5f55',-47,288,14,55);
   box('#4f4140',-55,281,110,12);box('#ecc68c',-55,281,110,4);box('#4c4043',-30,302,60,31);box('#c49450',-28,304,56,27);
   x.drawImage(badge,-14,304,28,28);x.drawImage(statue,-78,46,156,251);
   if(fall<1){
    const y=43+fall*309,low=292+fall*73,dx=36*fall;
    x.translate(dx,0);
    for(let i=0;i<11;i++){
     const l=(i-5.5)*13.4,f=(i-5.5)*14,top=y+Math.abs(i-5.5)*2*(1-fall);
     poly(mixHex(a,i%2?'#ffffff':'#131126',i%2?.2:.37),l,top,l+14,top+(i<5?-2:2),f+16,low+4*Math.sin(i+1),f,low+4*Math.sin(i));
    }
    line(b,6,-76,low-6,0,low-10,76,low-6);
   }
   x.restore();
   for(let i=0;i<4;i++){const u=C+W*[.39,.263,-.034,.176][i],v=400+Math.sin(i)*13;oval('#30213666',u,v,18,5);putSprite(x,kids[i],u,v,.32+i*.018);}
   if(t>1.3)paintConfetti(x,bits,t-1.3,W,H,[a,b,'#f9d171']);
  }
  const u=square?C-Math.min(132,W*.307):C,v=square?408:412,k=(square?.58:.78)/who.look.height;
  oval('#21183177',u-4,v,54*k,8*k);
  figure(who,u,v,k,{turn:square?.77:.95,cheer:square?0:.85*rise,nod:square?Math.sin(rise*Math.PI)*.52:0});
  if(!square){
   drawBall(x,C+37,v-9,12,false);
   for(const d of [-1,1])for(let j=0;j<3;j++){
    const u=C+d*(W*.46-j*Math.min(W*.087,54)),feet=431-j*21,k=.43-.054*j;
    oval('#192c2866',u,feet,21,5);putSprite(x,fans[(j+(d>0?2:0))%5],u,feet-5*Math.abs(Math.sin(t*4+j)),k);
   }
   glow('#ffb24137',C,264,135);
  }
  x.restore();
 };
 return {setup,paint,end:5};
}
function townStage(canvas,opts){playScene(canvas,townView(opts));}
function townPicture(level,club,who){
 const key=['town',level,club,clubColors(club),who.name,lookKey(who),who.look.skin].join('|');
 return memoryImage(key,640,300,1,x=>{
  const view=townView({level,club,who});view.setup(640,300,1);view.paint(x,view.end,640,300);
 },'image/webp');
}

// A cut on the embrace takes us from the wooden lockers to the player's view of the tunnel.
function heirRoom(W,H,r,club,tunnel){
 const [cv,x]=layer(W,H,r),{box,grad,oval,poly,line,glow}=epicInk(x),C=W/2,[a,b]=clubColors(club),rnd=seeded('szatnia|'+club),ink='#111321';
 if(tunnel){
  const u=W*.61;
  box(grad(0,H,'#15141c','#695451','#26202c'),0,0,W,H);
  for(const d of [-1,1]){
   const at=f=>u+d*f;
   poly(grad(45,355,'#15172b','#4a4050','#1b1929'),at(71),96,at(292),-161,at(292),524,at(71),267);
   for(const [y,c,k] of [[169,a,21],[187,b,5],[226,ink,5]])poly(c,at(71),y,at(254),y+(y-180)*3,at(254),y+(y-180)*3+5*k,at(71),y+k);
   for(let j=0;j<8;j++){
    const t=(1.34**j-1)*21;
    line('#231e2b',3,at(71+t),96-t*1.14,at(71+t),267+t*1.17);
    line('#e1b99270',2,at(73+t),96-t*1.14,at(73+t),267+t*1.17);
   }
   line('#ffdf9a',3,at(71),266,at(292),524);
  }
  for(const k of [1,1.56,2.4]){
   const y=168-64*k;
   box('#0e111c',u-37*k,y-2,74*k,8*k);box('#ffedc5',u-32*k,y,64*k,4*k);glow('#fff2bb59',u,y,79*k,25);
  }
  box(grad(96,255,'#b1daea','#fff6bf','#ffbd5b'),u-71,96,142,171);
  for(let i=0;i<500;i++)box(['#ac6957','#524c6a',a,b][i%4],u-71+rnd()*139,202+rnd()*24,3,3);
  box('#9bbb5d',u-71,227,142,40);box('#fff1bd',u-71,242,142,2);
  poly(grad(267,440,'#dec18a','#7f604d','#29202c'),u-71,267,u+71,267,W+60,440,-60,440);
  for(let j=0;j<7;j++)box('#382c373f',0,267+j*j*4,W,1.6);
  for(const d of [-1,1])line('#ffd67788',2,u+d*49,267,u+d*118,440);
  glow('#fffde4',u,173,136);glow('#fff8ccdf',u,218,101);
  poly('#fff2a928',u-70,123,u+71,116,W,440,0,440);
 }else{
  box(grad(0,440,'#171423','#62453e','#241b29'),0,0,W,H);
  for(let i=-3;i<=3;i++){
   const u=C+i*89;
   box('#392433',u-44,40,88,266);box(grad(51,287,'#140f19','#683c30','#352435'),u-39,51,78,246);
   box('#935834',u-45,40,7,268);box('#d18c56',u-45,40,2,268);box('#9b6039',u-39,79,79,6);
   for(let j=0;j<8;j++)box('#ffd07916',u-39+j*10,86,1,206);
   line('#a97b56',3,u,92,u,105,u+6,103);
   if(i!==0){
    line('#251c25',3,u,105,u-24,121,u+24,121,u,105);
    poly(i%2?a:b,u-13,112,u-30,122,u-38,150,u-23,157,u-20,145,u-22,198,u+23,198,u+19,145,u+23,157,u+38,150,u+30,122,u+13,112);
    line(i%2?b:a,5,u-21,190,u+21,190);
    poly('#080d1b55',u-19,123,u-6,198,u-21,198);poly('#080d1b55',u+16,125,u+20,198,u+7,198);
   }else{
    x.drawImage(drawCrest(club),u-36,112,72,72);
    for(let j=0;j<3;j++)box(j%2?'#b9bbc4':'#e4d7b8',u-28,72-j*7,53,6);
   }
  }
  box('#a86a41',0,36,W,7);box('#402832',0,303,W,12);
  box(grad(315,H,'#513a35','#956345','#412633'),0,315,W,125);
  for(let j=-10;j<=10;j++)line('#2a1b2680',1,C+j*31,315,C+j*58,440);
  for(let u=10;u<W;u+=97)box(ink,u,290,9,65);
  box('#261721',0,290,W,12);box('#c0864c',0,276,W,15);box('#ffc988',0,288,W,2);box('#815132',0,281,W,2);
  box('#060c1c',C-66,7,132,17);box('#fff5cc',C-60,15,120,7);glow('#ffd793ad',C,26,174,128);
  poly(grad(16,392,'#fff2be41','#ffe1820a'),C-63,20,C+63,20,W+71,391,-71,391);
  drawBall(x,W-24,340,18,false);
  for(let i=0;i<2;i++){box('#211d29',9+i*19,246,13,30);box('#b0c6ce',10+i*19,252,11,13);box(a,12+i*19,243,7,5);}
 }
 return cv;
}
function heirStage(canvas,{who,kid,num,club}){
 const H=440,[a,b]=clubColors(club),dust=bitsOf(seeded('tunel|'+kid.name),40),ink='#090c18';
 const veteran={...who,surname:'',number:'',gk:false,look:{...who.look,sleeves:true,captain:false,height:1},kit:{colors:['#28344b',a],pattern:'plain',shorts:'#182336'}};
 const youth={...kid,number:num,look:{...kid.look,height:1,beard:'none',captain:false}},pupil={...youth,number:'',surname:''};
 let room,tunnel;
 const setup=(w,h,ratio)=>{
  const W=w*H/h,r=ratio*h/H;
  room=heirRoom(W,H,r,club,false);tunnel=heirRoom(W,H,r,club,true);
 };
 const paint=(x,time,w,h)=>{
  const t=Math.min(time,6.4),W=w*H/h,C=W/2,{box,grad,oval,line,poly,glow,figure}=epicInk(x);
  x.save();x.scale(h/H,h/H);x.lineCap='round';x.lineJoin='round';
  if(t<3.65){
   const give=easeIn(t,.35,1.65),hold=easeIn(t,1.72,2.48),push=easeIn(t,0,3.55),k=Math.min(W/286,1.15),s=k*.878;
   const A=C-k*blend(68,17,hold),B=C+k*blend(71,17,hold),feet=383;
   x.translate(C,215);x.scale(1+push*.32,1+push*.32);x.translate(-C,-215);
   x.drawImage(room,0,0,W,H);
   const shirtX=blend(A+36*k,B-32*k,give)+hold*39*k,shirtY=feet-k*(132+Math.sin(give*Math.PI)*21-15*hold);
   // Inverse projection keeps the hand on the same fold as the torso turns.
   const arm=(side,u,size,dir,p,q)=>{
    const angle=dir*Math.PI,dx=(p-u)/size,dy=(q-feet)/size+142;
    return [[39,dy*.4+1,-22],[side*(dx*Math.cos(angle)+30*Math.sin(angle)),dy,dx*Math.sin(angle)-30*Math.cos(angle)]];
   };
   const turnA=1.29+.045*hold,turnB=.71-.04*hold,reach=easeIn(t,.55,1.35),release=easeIn(t,1.34,1.85);
   const hx=blend(A-32*k,B+29*s,hold),hy=blend(feet-120*k,feet-173*s,hold);
   const nearA=arm(1,A,k,turnA,blend(shirtX-30*k,hx,release),blend(shirtY+13*k,hy,release));
   const nearB=arm(-1,B,s,turnB,blend(B+32*s,shirtX+30*k,reach),blend(feet-109*s,shirtY+12*k,reach));
   oval('#150e1caa',A,feet,49*k,9);oval('#150e1caa',B,feet,42*s,8);
   figure(veteran,A,feet,k,{turn:turnA,face:hold>.5?'calm':'',nod:.22+hold*.48,arms:[[[42,1,-9],[31,5,-36]],nearA]});
   figure(pupil,B,feet,s,{turn:turnB,face:hold>.46?'calm':'',nod:-.4*hold,arms:[nearB,arm(1,B,s,turnB,blend(B-32*s,A-27*k,hold),feet-(135+8*hold)*s)]});
   x.save();x.translate(shirtX,shirtY);x.rotate(-.16+.2*give+.16*hold);x.scale(k,k);
   x.fillStyle=ink;x.beginPath();x.roundRect(-38,-31,76,68,9);x.fill();x.fillStyle=a;x.beginPath();x.roundRect(-35,-28,70,62,7);x.fill();
   box(b,-35,23,70,5);box('#080e233b',-35,28,70,5);poly('#ffffff25',-34,-25,-7,-25,-33,17);
   x.textAlign='center';x.textBaseline='middle';x.font='900 48px "Arial Black",system-ui';x.fillStyle=isLight(a)?ink:'#fff';x.fillText(num,0,-1,56);
   x.restore();
   const touch=(p,u,v)=>{oval(ink,u,v,10*k);oval(SKINS[p.look.skin][0],u,v,8*k);};
   if(release<.8)touch(who,shirtX-32*k,shirtY+12*k);
   if(reach>.6)touch(kid,shirtX+32*k,shirtY+13*k);
   if(hold>0){
    const handX=blend(B-32*s,A-27*k,hold),handY=feet-(135+8*hold)*s;
    if(hold>.6)touch(kid,handX,handY);
    const u=hx,v=hy;
    for(const [c,width] of [[ink,21],['#34445e',17]])line(c,width*k,A-24*k,feet-171*k,A-(35-33*hold)*k,feet-(132+11*hold)*k,u,v);
    touch(who,u,v);
   }
  }else{
   const go=easeIn(t,3.72,6.39),u=W*.61,v=blend(408,266,go),s=blend(1.09,.49,go),k=1.5+.09*go;
   x.drawImage(tunnel,0,0,W,H);
   const p=u+17*(1-go)+3*Math.sin(t*7)*(1-go);
   poly('#291e305e',p-11*s,v,p+11*s,v,p+47,440,p-37,440);
   oval('#21152b85',p,v,36*s,5*s);
   figure(youth,p,v,s,{turn:.05*(1-go),walk:.86*(1-easeIn(t,6,6.4)),step:(t-3.65)*1.57});
   glow('#fff5c345',u,202,130);
   // He stays in the shade, waving once.
   const wave=Math.sin(easeIn(t,4.2,6.35)*Math.PI),arm=[[46,-7-58*wave,4],[43+13*wave,22-128*wave,1]];
   figure(veteran,W*.126,559,k,{turn:-.17,nod:.18*go,arms:[[[41,-6,3],[39,25,-4]],arm]});
   box(grad(307,440,'#0c102000','#090b1a99'),0,307,W,133);
   glow('#fff3cd4a',u,114,169);
  }
  for(const [u,v,p,q] of dust){x.globalAlpha=.22+.2*Math.sin(t+p*7);oval('#ffe8ad',W*u+Math.sin(t+q*7)*17,((v+t*.035)%1)*H,.5+q*1.4);}
  x.globalAlpha=1;
  const cut=1-easeIn(Math.abs(t-3.65),0,.32);if(cut){x.globalAlpha=cut;box('#fff0c8',0,0,W,H);}
  x.restore();
 };
 playScene(canvas,{setup,paint,end:6.4});
}
