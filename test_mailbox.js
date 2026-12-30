// Farewell letters and the newspaper do not repeat, and the clock slows down only when the match is open.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,console,storage,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},window:{scrollTo:noop,addEventListener:noop},
 localStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 setTimeout:noop,setInterval:()=>1,clearInterval:noop,clearTimeout:noop});
vm.runInContext(['engine.js','action_texts.js','live_action.js','letters.js','press.js','mailbox.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
render=()=>{};
const clean=(html,what)=>assert.ok(html&&!/undefined|NaN|null|object Object|\\{\\w+\\}/.test(html),what+': '+String(html).slice(0,300));
// ----- List na pożegnanie -----
assert.ok(LAST_LETTERS.length>=200,String(LAST_LETTERS.length));assert.equal(new Set(LAST_LETTERS.map(mailId)).size,LAST_LETTERS.length);
assert.equal(new Set(LAST_LETTERS.map(l=>l.from)).size,LAST_LETTERS.length);assert.equal(new Set(LAST_LETTERS.map(l=>l.t[0].toLowerCase().split(' ').slice(0,3).join(' '))).size,LAST_LETTERS.length);
const MOODS=['any','legend','quiet','loyal','nomad','world','ball','traitor','rescuer','att','mid','def','gk'];for(const w of MOODS)assert.ok(LAST_LETTERS.filter(l=>l.w===w).length>=6,w);assert.ok(LAST_LETTERS.every(l=>MOODS.includes(l.w)));
const start=(name,pos='ATT')=>{G=newCareer(name,pos,{},{region:'wlkp_n',code:''});G.hist=[];return G;};
const year=(y,club='Lech Poznań')=>{G.p.age=17+y-2026;G.hist.push({y,club,m:30,g:3,a:2,clean:4,rt:7,pos:4,lg:'Ekstraklasa'});};
const over=(i,name='Jan <b>Kowalski')=>{start(name,['ATT','MID','DEF','GK'][i%4]);for(let k=0;k<4+i%15;k++)year(2026+k,i%3?'Klub '+k:'Lech Poznań');
 if(i%5===1)G.p.balls=1;if(i%7===2)G.betrayed=['Legia'];if(i%9===3)G.cab.push({t:'Mistrzostwa Świata 2042 — mistrzostwo',y:2042});if(i%11===4)G.cab.push({t:'Ratunek dla klubu — Juventus',y:2040});
 G.year=2044;retire(G);assert.ok(letterCard().includes('Masz list'));act('letter',{});const html=letterCard();clean(html,'list');assert.ok(!html.includes('<b>Kow')&&html.includes('fanLetter'));return html;};
// A hundred careers in a row, the same name every time, and never the same letter.
const read=new Set();for(let i=0;i<100;i++){const html=over(i);assert.ok(!read.has(G.letter),'the same letter twice');read.add(G.letter);const before=G.letter;drawLetter();assert.equal(G.letter,before);assert.equal(letterCard(),html);}
// Every letter can be read, and when all have been, the oldest one returns.
for(const l of LAST_LETTERS){G.letter=mailId(l);clean(lastLetter(),l.from);}
storage.set(KEY+'-listy',JSON.stringify(LAST_LETTERS.map(mailId)));over(1);const oldest=LAST_LETTERS.find(l=>l.w==='any'||mailMoods().includes(l.w));assert.equal(G.letter,mailId(oldest));
storage.set(KEY+'-listy','zepsute');over(2);assert.ok(G.letter);
// ----- Gazeta -----
start('Jan Kowalski');for(let i=0;i<20;i++)year(2026+i);
// One long career without a repeated headline, and the next one of the same player starts with new ones.
const told=new Set();for(const career of [0,1])for(let i=0;i<20;i++){if(career&&!i){start('Jan Kowalski');for(let k=0;k<20;k++)year(2026+k);}const c=seasonCover(i);clean(c.title+c.lede,'okładka');assert.equal(seasonCover(i).title,c.title);if(i<15)assert.ok(!told.has(c.title),c.title);told.add(c.title);}
for(const [kind,h] of Object.entries({triple:{triple:1},night:{night:'Lech 3:1 Legia'},final_won:{final:{won:true,text:'A 2:1 B',cup:'Puchar Polski'}},final_lost:{final:{won:false,text:'A 1:2 B',cup:'Puchar Polski'}},betrayal:{betrayal:'Legia',club:'Legia'},transfer:{club:'Legia'},haircut:{cut:Object.keys(CUTS)[0]},champion:{pos:1},record:{record:true,g:9},assists:{a:17},slump:{rt:6},bench:{m:0},liga:{}})){
 const seen=new Set();for(let y=2026;y<2046;y++){const tell=name=>paperStory({name,club:'Lech'},{club:'Lech',m:20,g:2,a:1,rt:7,pos:5,...h,year:y}),s=tell('Jan Kowalski'),f=tell('Kumpel');for(const x of [s,f]){clean(x.title+x.lede,kind);assert.ok(x.kicker&&x.priority);}seen.add(s.title);}
 assert.equal(seen.size,20,kind+' repeats');
}
for(const kind of ['gold','world','euro','cl','debut','home'])assert.ok(PRESS_STORIES[kind].length>=20,kind);
const notes=new Set();for(let y=2026;y<2051;y++)for(const t of pressBriefs(y))notes.add(t);assert.equal(notes.size,75);
assert.equal(new Set(Array.from({length:25},(_,i)=>pressQuote(2026+i))).size,25);
// ----- Końcówka -----
const match=(h,a,min,extra={})=>({on:true,done:false,intro:0,maxMin:90,min,h,a,meHome:true,home:'Lech',away:'Legia',match:{comp:'C',label:'Puchar — Finał'},ev:[],shown:0,...extra});
for(const [L,mood] of [[match(1,1,86),'level'],[match(2,1,86),'lead1'],[match(1,2,86),'behind1'],[match(3,1,86),'safe'],[match(0,3,86),'lost'],[match(1,1,117,{maxMin:120,pens:[3,2]}),'penalties'],[match(1,1,87,{ev:[{min:80,side:'h'}],shown:1}),'equalised'],[match(1,1,87,{ev:[{min:80,side:'a'}],shown:1}),'conceded'],[match(1,1,60),''],[match(1,1,90),'']]){
 assert.equal(tenseMood(L),mood);assert.equal(tensePace(L),mood&&mood!=='safe'&&mood!=='lost'?TENSE_PACE:90);if(mood)clean(tenseLine(L),mood);else assert.equal(tenseLine(L),'');}
console.log('Listy, gazeta i końcówka OK · '+read.size+' karier, za każdym razem inny list');
`,ctx);
