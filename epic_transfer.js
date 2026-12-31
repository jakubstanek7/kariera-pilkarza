// A shared palette of canvas primitives for the transfer and home scenes.
function epicInk(x){
 const box=(c,...r)=>{x.fillStyle=c;x.fillRect(...r);};
 const oval=(c,u,v,w,h=w)=>{x.fillStyle=c;x.beginPath();x.ellipse(u,v,w,h,0,0,7);x.fill();};
 const path=p=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);};
 const poly=(c,...p)=>{path(p);x.fillStyle=c;x.fill();};
 const line=(c,w,...p)=>{path(p);x.lineWidth=w;x.strokeStyle=c;x.stroke();};
 const grad=(v,y,...cs)=>{const g=x.createLinearGradient(0,v,0,y);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;};
 const glow=(c,u,v,r,h=r)=>{x.save();x.translate(u,v);x.scale(1,h/r);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');box(g,-r,-r,r*2,r*2);x.restore();};
 const star=(u,v,r,c='#ffffff')=>{poly(c,u-r,v,u-r*.11,v-r*.11,u,v-r*.72,u+r*.11,v-r*.11,u+r,v,u+r*.11,v+r*.11,u,v+r*.72,u-r*.11,v+r*.11);oval('#fff',u,v,r*.1);};
 const figure=(p,u,feet,k,pose={},thin=1)=>{x.save();x.translate(u,feet-142*k);x.scale(k*thin,k);drawFigure(x,p,pose);x.restore();};
 return {box,oval,poly,line,grad,glow,star,figure};
}
// Tall lettering stays inside the safe area even with a double surname.
function epicTitle(x,text,u,v,size,width,color,fill=false){
 x.save();x.translate(u,v);x.font='900 '+size+'px "Arial Black",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
 const w=x.measureText(text).width||1;x.scale(Math.min(fill?1.45:1,width/w),1);
 x.fillStyle='#020611aa';x.fillText(text,0,size*.05);x.fillStyle=color;x.fillText(text,0,0);x.restore();
}
function epicGround(W,H,r,lit,colors){
 const [cv,x]=layer(W,H,r),{box,oval,poly,line,grad,glow,star}=epicInk(x),rnd=seeded('trybuny|'+colors),C=W/2,[a,b]=colors;
 box(grad(0,340,'#030515',lit?'#21467a':'#0b1930',lit?'#ef987e':'#101827'),0,0,W,H);
 const bend=u=>34*(1-((u-C)/C)**2);
 for(let i=0;i<36;i++){
  const u=i*W/36,y=110+bend(u),z=(i+1)*W/36,h=110+bend(z);
  poly('#060b1a',u-1,y,z,h,z,342,u-1,342);
  line(lit?'#8ebcef':'#1c3049',2,u,y,z,h);line('#23314b',1,u,y,z,h+14,u,y+14,z,h);
  if(lit&&i%3===0){
   const f=u+W/72;
   poly('#bbdeff19',u,y+10,z,y+10,C+(f-C)*.35+40,360,C+(f-C)*.35-40,360);
   glow('#a1dcffbb',f,y+14,60);star(f,y+13,18);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++)box('#fff',f-5+j*4,y+9+k*5,3.3,4);
  }
 }
 for(let row=0;row<32;row++)for(let u=rnd()*4;u<W;u+=3+rnd()*2){
  const v=138+bend(u)+row*5+(row>13?10:0)+rnd()*3;
  x.globalAlpha=.35+rnd()*.65;
  box(lit?[a,b,'#9bafd4','#ede6cf','#344978'][rnd()*5|0]:'#15233a',u,v,3,4);
  oval(lit?'#ffcdad':'#263345',u+1.5,v-1,1.2);
  if(rnd()<.16)oval('#fff',u,v,.4+rnd()*.9);
 }
 x.globalAlpha=1;
 for(let i=0;i<36;i++){
  const u=i*W/36,z=(i+1)*W/36;
  for(const y of [208,310]){
   line('#060c1a',10,u,y+bend(u),z,y+bend(z));
   line(lit?i%4?'#71d9ff':'#fff':'#254063',2,u,y+bend(u),z,y+bend(z));
  }
 }
 box(grad(340,440,lit?'#296361':'#112333','#020815'),0,346,W,94);
 for(let i=0;i<850;i++)box('#abfff419',rnd()*W,346+rnd()*94,rnd()*6,1);
 x.beginPath();x.ellipse(C,398,C*.9,26,0,0,7);x.strokeStyle='#b9ffff4d';x.lineWidth=2;x.stroke();
 if(lit)for(const d of [-1,1]){
  const u=C+d*W*.4;
  glow('#ff1818ee',u,302,132);glow('#ffb031',u,301,53);star(u,302,31);
  for(let i=0;i<36;i++){const y=rnd();glow('#ff50352a',u+Math.sin(y*12)*16+rnd()*28,300-y*105,20+y*27);}
 }
 return cv;
}
function epicTransferStage(canvas,{who,fee,old,to,moments=[],plan:T}){
 const H=440,[a,b]=who.kit.colors,colors=clubColors(to),gold='#ffdb76',white='#f6fbff',rnd=seeded('transfer|'+who.name);
 const lights=bitsOf(rnd,135),bits=bitsOf(rnd,72),smoke=bitsOf(rnd,28),clubs=T.voice.filter(v=>v.kind==='club'),beat=T.drums[1]-T.drums[0];
 const names=T.voice.find(v=>v.kind==='name')?.text||who.name,first=names.trim().split(/\s+/)[0],last=shirtSurname(names);
 const badges=new Map(T.voice.filter(v=>v.club).map(v=>{const img=new Image();img.src=crestImage(v.club.name);return [v.club.name,img];}));
 const cups={cup:cupImage('Liga Mistrzów'),ballon:cupImage('ZŁOTA PIŁKA'),flag:cupImage(moments.some(m=>m.kind==='flag'&&m.text.includes('Europy'))?'Mistrzostwa Europy':'Mistrzostwa Świata')};
 // The domestic title can belong to any league.
 const [domestic,q]=layer(124,132,2),metal=q.createLinearGradient(22,0,105,6);
 ['#ad601b','#ffe588','#fffad5','#f6b549','#ae6123'].forEach((c,i)=>metal.addColorStop(i/4,c));
 q.strokeStyle=metal;q.lineWidth=7;q.stroke(new Path2D('M38 31Q5 21 17 51Q24 68 47 69M86 31Q119 21 107 51Q100 68 77 69'));
 q.fillStyle=metal;q.fill(new Path2D('M29 15H95Q95 68 68 79V94L84 102H40L56 94V79Q29 68 29 15'));
 q.fillStyle='#542839';q.fillRect(36,102,52,15);q.fillStyle=metal;q.fillRect(31,117,62,7);
 q.fillStyle='#fff9d6';q.fillRect(26,12,72,6);epicInk(q).star(63,41,20);
 const shots=['boots','eyes','band','hands','number','badge','roar','net'].map(kind=>({kind}));
 moments.forEach((m,i)=>{shots[Math.floor((i+.5)*T.drums.length/moments.length)]={...m,alt:i>0&&moments[i-1].kind===m.kind};});
 let night,day,shadow,cards;
 const setup=(w,h,ratio)=>{
  const W=w*H/h,r=ratio*h/H;
  night=epicGround(W,H,r,false,colors);day=epicGround(W,H,r,true,colors);
  shadow=figureSprite(who,{turn:.18},r*1.35);
  const sx=shadow.getContext('2d');sx.resetTransform();sx.globalCompositeOperation='source-in';sx.fillStyle='#030610';sx.fillRect(0,0,shadow.width,shadow.height);
  const [,q]=layer(88,94,1);q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.font='900 96px "Arial Black",system-ui';q.fillText(who.number,44,44,82);
  const pixels=q.getImageData(0,0,88,94).data;cards=[];
  for(let i=0;i<88;i+=4)for(let j=0;j<94;j+=4)if(pixels[(j*88+i)*4+3]>100)cards.push([i-44,j-47]);
 };
 const paint=(x,time,w,h)=>{
  const t=Math.min(time,T.end),W=w*H/h,C=W/2,{box,oval,poly,line,grad,glow,star,figure}=epicInk(x),lit=t>=T.drop,win=t>=T.break;
  const pulse=Math.exp(-7*(((t-T.drop)%beat+beat)%beat)/beat),punch=dt=>Math.exp(-dt*9);
  x.save();x.scale(h/H,h/H);
  const camera=(k,v=225)=>{x.translate(C,v);x.scale(k,k);x.translate(-C,-v);};
  const ground=on=>{
   x.drawImage(on?day:night,0,0,W,H);
   for(const [u,v,p,q] of lights){
    const l=Math.sin(t*(3+q*4)+p*65);
    if(l>.58){const y=144+v*161+32*(1-(u*2-1)**2);x.globalAlpha=(l-.58)*2.35;star(W*u,y,(on?13:7)*q+2);}
   }
   x.globalAlpha=1;
  };
  const beam=(u,v,c,k)=>{
   x.save();x.globalAlpha=k;poly(grad(v,397,c+'af',c+'10',c+'40'),u-5,v,u+5,v,C+86,398,C-86,398);
   glow(c,u,v,46);star(u,v,23);glow(c+'aa',C,398,117,16);x.restore();
  };
  const dust=(u,v,scale)=>{
   for(let i=0;i<6;i++){const p=(t*.61+i*.035)%1;x.globalAlpha=Math.sin(p*Math.PI)*.24;glow('#e2f5ff',u-scale*(p*51+i),v-scale*(p*19+Math.sin(i)*4),scale*(6+p*18));}x.globalAlpha=1;
  };
  const fans=(dt)=>{
   for(const d of [-1,1]){
    x.save();x.translate(C+d*C,435);x.scale(-d,1);x.rotate(.06*Math.sin(dt*5));
    for(let i=0;i<3;i++){
     const u=9+39*i,v=i*13-22-Math.abs(Math.sin(dt*4+i))*9;
     oval('#050818',u,v+12,26,28);oval('#050818',u,v-14,13,16);
     for(const side of [-1,1]){line('#050818',11,u+side*14,v,u+side*20,v-27,u+side*27,v-48);oval('#050818',u+side*27,v-49,7);}
    }
    x.restore();
   }
  };
  if(!lit){
   const v=T.voice.filter(s=>s.t<=t).at(-1),dt=t-(v?.t||0),i=clubs.indexOf(v),now=v?.kind==='now',silent=t>=T.name,k=i<0?1:i/Math.max(1,clubs.length-1);
   camera(1+pulse*.009+Math.max(0,dt)*.012);ground(false);
   if(silent)box('#00020cf0',0,0,W,H);
   const c=v?.club?.colors||colors,light=mixHex(c[0],white,.68);
   if(!silent){
    for(let j=0;j<=i;j++)beam(C+(j%2?1:-1)*W*(.26+.08*(j%3)),133,mixHex(clubs[j].club.colors[0],white,.6),j===i?.94:.38);
    if(i<0)beam(C,143,light,.74);
    if(now)for(const [u,y,p,q] of smoke){
     const f=(dt*.21+p)%1;glow(mixHex(c[u>.5?0:1],white,.19)+'83',u*W+Math.sin(dt*2+q*6)*17,405-f*169,42+q*58);
    }
   }else beam(C,158,'#bddfff',.36);
   const size=(i<0?.95:blend(.47,.92,k)+dt*.025)/who.look.height;
   oval('#01040de6',C,399,48*size,6);
   if(i>=0){
    const p={...who,club:v.club.name,kit:{...clubKit(v.club.name,who.gk),colors:c},look:{...who.look,beard:k<.5?'none':who.look.beard,color:k<.5&&who.look.color==='grey'?'brown':who.look.color}};
    figure(p,C,396,size,{turn:.84+.16*k,nod:(1-easeIn(dt,0,.7))*.54},.79+.21*k);
    drawBall(x,C+31*size,390,11*size,false);
   }else putSprite(x,shadow,C,398,size);
   dust(C-13*size,398-size*205*who.look.height,size);
   if(v&&!silent){
    if(v.club){
     const img=badges.get(v.club.name);
     glow(light+'50',C,127,53);
     if(img.complete&&img.naturalWidth)x.drawImage(img,C-24,103,48,48);
    }
    if(v.lead)epicTitle(x,v.lead,C,25,17,W*.7,light);
    epicTitle(x,v.text,C,v.lead?66:76,Math.min(50,W*.16)*(1+.08*punch(dt)),W*.91,white,true);
   }else if(silent){x.globalAlpha=easeIn(t,T.name,T.drop-beat*.55);epicTitle(x,first,C,97,30,W*.72,white);x.globalAlpha=1;}
  }else if(t<T.drums[0]){
   const dt=t-T.drop;
   camera(1+.036*pulse+dt*.026);ground(true);
   for(const d of [-1,1])beam(C+d*W*.39,134,'#c8ebff',.85);
   glow('#fff4ca',C,226,141);
   fans(dt);paintConfetti(x,bits,dt,W,H,[a,b,gold]);
   figure(who,C,581,(1.86+dt*.04)/who.look.height,{turn:0});
   epicTitle(x,last,C,68,Math.min(91,W*.29,W*2.15/last.length),W*.86,white,true);
   box('#ffffff'+Math.round(155*punch(dt)).toString(16).padStart(2,'0'),0,0,W,H);
  }else if(t<T.count){
   const n=T.drums.findLastIndex(hit=>hit<=t),dt=t-T.drums[n],shot=shots[n],{kind,alt}=shot;
   camera(1+.16*punch(dt)+dt*.035);
   ground(true);
   const tilt=(u,v,r)=>{x.translate(C,220);x.rotate(r);x.translate(-u,-v);};
   x.save();
   if(kind==='goal'||kind==='net'){
    tilt(C,218,alt?.13:-.09);
    for(let j=-2;j<18;j++){
     line('#ffffff85',1.8,-60,92+j*21,C,64+j*21,W+60,92+j*21);
     line('#ffffff80',1.8,j*26-38,70,j*26-14,410);
    }
    line(white,10,-70,70,W+70,70);
    const f=easeIn(dt,0,beat*.78),u=C+W*(alt?-.15:.15)*(.5+f*.42),v=251-79*f;
    glow('#fff4ab',u,v,148);
    if(kind==='goal'&&!alt)figure(who,C-W*.24,360,.89,{turn:.17,legs:{k:1,d:1,feet:[[-14,94,-22,136],[36,55,72,48]]},cheer:.49});
    x.translate(u,v);x.rotate(dt*8);drawBall(x,0,0,(alt||kind==='net'?64:20)+f*44,false);
   }else if(['cup','ballon','flag','record'].includes(kind)){
    const ball=kind==='ballon'||kind==='record',img=kind==='cup'&&!/Liga Mistrzów/.test(shot.text)?domestic:cups[kind]||cups.ballon;
    box(grad(0,440,'#130616d9','#93431cc4','#240a13de'),0,0,W,H);glow('#ffe29f',C,154,218);
    paintConfetti(x,bits,dt+1,W,H,[gold,white,'#ff9348']);
    if(kind==='flag')for(let j=0;j<2;j++)for(let i=0;i<W;i+=3)box(j?'#de1640':'#ffffff',i,174+j*67+11*Math.sin(i/41+dt*6),3.3,68);
    if(ball){if(img.complete)x.drawImage(img,C-132,68,264,281);star(C+59,102,48);}
    else{
     const s=(alt?1.59:1.41)/who.look.height,up=easeIn(dt,0,beat*.64);
     figure(who,C,alt?552:510,s,{turn:1,face:'shout',lift:.83+.17*up,cup:img===domestic||img.complete?img:null,cupSize:alt?87:99});
    }
   }else if(kind==='boots'){
    tilt(C,222,-.21);
    box(grad(269,410,'#47a576','#13283a'),-100,270,W+200,258);
    for(const [u,v,p] of bits)line('#a1e16e',2,u*W,262+v*105,u*W+7,251+v*105-p*24);
    const boot=who.look.boots;
    box('#060c1b',C-81,-50,104,240);box(a,C-73,-50,88,231);box(b,C-73,38,88,20);
    x.translate(C-31,200);x.rotate(.23*dt);
    for(let i=-2;i<5;i++)box('#101726',i*30,52,15,23);
    const shoe=new Path2D('M-54-50Q-12-11 38-52L93-13Q167-5 149 53Q77 69-57 53Q-67 13-54-50Z');
    x.strokeStyle='#060b16';x.lineWidth=12;x.stroke(shoe);x.fillStyle=boot;x.fill(shoe);
    for(let i=0;i<4;i++)line('#10182b',6,25+i*14,-27+i*8,6+i*14,-9+i*8);
    line('#ffffffaa',6,-43,31,86,39,133,33);
   }else if(kind==='hands'){
    figure(who,C,785,4,{turn:1,hold:1});drawBall(x,C,228,86,false);
    for(const d of [-1,1])for(let i=0;i<4;i++)for(const [c,k] of [['#070b16',20],[SKINS[who.look.skin][0],15]])line(c,k,C+d*88,216+i*17,C+d*(57+i*2),199+i*19);
   }else if(kind==='badge'){
    box('#080d23aa',0,0,W,H);glow('#a7d8ff',C,208,195);const img=badges.get(to);
    if(img?.complete)x.drawImage(img,C-W*.4,215-W*.4,W*.8,W*.8);
   }else{
    const eye=kind==='eyes',band=kind==='band',roar=kind==='roar',s=eye?12:band?5.4:roar?5.6:3.5;
    tilt(C+(band?36*s:0),220,band?-.23:eye?-.075:.05);
    figure(band?{...who,look:{...who.look,captain:true}}:who,C,220+s*(2+who.look.height*(140+(eye||roar?74:band?20:10))),s,{turn:eye||band||roar?1:0,face:roar?'shout':'firm',cheer:roar?1:0});
   }
   x.restore();
   box(grad(310,440,'#03071900','#030719e6'),0,310,W,130);
   if(shot.text)epicTitle(x,shot.text,C,374,39,W*.83,white,true);
  }else{
   const dt=t-T.break,k=easeIn(dt,0,beat*1.45),freeze=t>=T.breath&&!win;
   camera(1+(freeze?0:.014*pulse));ground(win);
   if(win){
    for(const d of [-1,1]){
     const u=C+d*W*.341;glow('#03091be6',u,187,89,85);
     for(const [i,j] of cards)box('#fff4bf',u+i*Math.min(.94,W/353),187+j,Math.min(3.4,W/420*4),3.45);
     for(const [i,j,p,q] of bits){
      const f=(dt/(beat*2)+(d>0?.5:0))%1,theta=i*6.28,dist=(.6+j*.4)*(.16+.84*f)*81;
      x.globalAlpha=1-f*.7;line(q>.5?gold:white,1.8,u+Math.cos(theta)*dist,268+Math.sin(theta)*dist+29*f*f,u+Math.cos(theta)*dist*1.24,268+Math.sin(theta)*dist*1.24+29*f*f);
     }
     x.globalAlpha=1;glow('#ffb13a99',u,268,55);
    }
    glow('#fff1aa',C,266,160);fans(dt);paintConfetti(x,bits,dt,W,H,[gold,white,a]);
   }else beam(C,151,'#daeaff',.74);
   const arm=[[43+k*22,-4-k*29,-3],[39+k*55,25-k*65,-5]];
   oval('#030519a6',C,405,54,9);figure(who,C,401,1.04/who.look.height,{turn:k,arms:[arm,arm],face:k>.25?'shout':'firm'});
   const amount=win?fee:old.fee*Math.pow(easeIn(t,T.count,T.breath),1.55);
   if(win||freeze)epicTitle(x,win?'NOWY REKORD ŚWIATA':shirtSurname(old.name),C,36,23,W*.88,win?gold:'#ffb7a3');
   epicTitle(x,mln(amount),C,win||freeze?88:75,60,W*.91,win?gold:white,true);
   if(win){star(C+W*.36,60,21);x.globalAlpha=punch(dt)*.8;box('#ffedac',0,0,W,H);x.globalAlpha=1;}
  }
  x.restore();
 };
 playScene(canvas,{setup,paint,end:T.end,images:[...badges.values(),...Object.values(cups)]});
}

function bigDealStage(canvas,{who,fee,to}){
 const T=DEAL_TIMES,H=440,shirt=shirtImage(who),[a,b]=clubColors(to),suit={...who,gk:false,number:'',kit:{colors:['#243148','#11192d'],pattern:'plain'},look:{...who.look,sleeves:true,captain:false}};
 let back;
 const setup=(w,h,ratio)=>{
  const W=w*H/h,[cv,x]=layer(W,H,ratio*h/H),{box,grad,glow}=epicInk(x),badge=drawCrest(to);
  box(grad(0,H,'#192337','#46587b','#111825'),0,0,W,H);
  for(let i=-4;i<=4;i++)for(let j=0;j<6;j++){
   const u=W/2+i*78,v=28+j*48;
   box((i+j)%2?'#ffffffdc':mixHex(a,'#111a30',.46),u-38,v-23,76,46);
   x.drawImage(badge,u-19,v-19,38,38);
  }
  glow('#090e21ba',W/2,179,187);box('#0c1424',0,302,W,138);box(b,0,305,W,4);back=cv;
 };
 const paint=(x,time,w,h)=>{
  const t=Math.min(time,T.end),W=w*H/h,C=W/2,{box,grad,oval,line,glow,poly,figure,star}=epicInk(x),up=easeIn(t,T.hit,T.fee),slide=easeIn(t,T.fee,T.fee+.5);
  x.save();x.scale(h/H,h/H);x.drawImage(back,0,0,W,H);
  const k=Math.min(1.4,W/213),y=201-31*up,hand=54*k,arm=[[48,0,-12],[54,(y-199)/k,-36]];
  figure(suit,C,199+142*k,k/suit.look.height,{turn:1,arms:[arm,arm],nod:(1-up)*.55});
  poly('#fff',C-13,199-48*k,C+13,199-48*k,C,199-19*k);
  x.drawImage(shirt,C-73*k,y-25*k,146*k,156*k);
  for(const d of [-1,1]){
   oval('#060b19',C+d*hand,y,12);oval(SKINS[who.look.skin][0],C+d*hand,y,10);
   line('#101522',5,C+d*W*.43,345,C+d*W*.34,270);oval('#0b1120',C+d*W*.34,270,13,16);
   box(a,C+d*W*.34-11,276,22,12);box(b,C+d*W*.34-11,283,22,3);
  }
  box(grad(332,440,'#314361','#0b1222'),0,332,W,108);box('#98aec9',0,332,W,3);
  if(slide)epicTitle(x,mln(fee),C-W*(1-slide),382,44,W*.82,'#fff');
  if(t<T.hit)box(t<T.dark?'#02040bfc':'#02040bea',0,0,W,H);
  else{
   glow('#fff5cc66',C,0,213);
   [T.hit,1.3,2.2,2.5,3.1,3.6].forEach((at,i)=>{
    const f=t-at;if(f<0||f>.34)return;
    const u=W*(i%2?.1:.9);x.globalAlpha=Math.exp(-f*13);glow('#ffffff',u,173,225);star(u,173,95);box('#ffffff99',0,0,W,H);x.globalAlpha=1;
   });
  }
  x.restore();
 };
 playScene(canvas,{setup,paint,end:T.end});
}
