// The farewell letter, a newspaper that does not repeat itself, and the nervous end of a big match.
// ----- List na pożegnanie -----
const mailId=l=>{let h=5381;for(const c of l.from+l.t.join('|'))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);};
// This phone remembers which letters have been read, so every career ends with another one.
function mailSeen(){try{const list=JSON.parse(localStorage.getItem(KEY+'-listy'));return Array.isArray(list)?list.filter(x=>typeof x==='string'):[];}catch{return [];}}
function mailRemember(id){try{localStorage.setItem(KEY+'-listy',JSON.stringify([...mailSeen().filter(x=>x!==id),id].slice(-400)));}catch{}}
function mailMoods(){
 const p=G.p,clubs=clubLegacies(G),score=careerScore(G.career||{}),has=re=>(G.cab||[]).some(x=>re.test(x.t));
 return [has(/^Mistrzostwa Świata.*mistrzostwo/)&&'world',p.balls&&'ball',G.betrayed?.length&&'traitor',has(/^Ratunek dla klubu — /)&&'rescuer',clubs[0]?.seasons>=8&&'loyal',clubs.length>=7&&'nomad',score>=450&&'legend',score<120&&'quiet',p.pos.toLowerCase()].filter(Boolean);
}
// The letter fits what really happened. Anything already read comes back only when nothing else is left.
function drawLetter(){
 if(G.letter||typeof LAST_LETTERS==='undefined')return;
 const r=seeded(['list na koniec',G.p.name,G.hist?.[0]?.club,G.hist?.length,G.p.cs.m,G.p.cs.g].join('|')),seen=mailSeen(),moods=mailMoods(),age=l=>seen.indexOf(mailId(l));
 const fits=LAST_LETTERS.filter(l=>l.w==='any'||moods.includes(l.w)),fresh=fits.filter(l=>age(l)<0),own=fresh.filter(l=>l.w!=='any'),pool=own.length&&r()<.65?own:fresh;
 const letter=pool.length?pool[Math.floor(r()*pool.length)]:fits.sort((a,b)=>age(a)-age(b))[0];
 G.letter=mailId(letter);mailRemember(G.letter);
}
function lastLetter(){
 const l=G.letter&&LAST_LETTERS.find(l=>mailId(l)===G.letter);if(!l)return '';
 const s=G.p.cs,c=G.career||{},clubs=clubLegacies(G),played=(G.hist||[]).filter(h=>h.m),facts={surname:surnameOf(G.p.name),num:shirtNumber(G.p),firstclub:played[0]?.club,lastclub:played.at(-1)?.club,topclub:clubs[0]?.club||played[0]?.club,matches:s.m,goals:s.g,assists:s.a,clean:s.cs,trophies:c.titles??0,years:played.length,endyear:(played.at(-1)?.y??G.year)+1};
 const fill=t=>esc(t.replace(/\{(\w+)\}/g,(whole,k)=>facts[k]??''));
 return `<article class="card fanLetter"><h3>List do Ciebie</h3>${l.t.map(t=>`<p>${fill(t)}</p>`).join('')}<footer><b>${fill(l.from)}</b></footer></article>`;
}

// ----- Gazeta -----
// This phone counts how far it has read every list, so the next issue and the next career go on from there.
// Friends have no list here: their headlines depend on the name and the year.
function pressAt(kind,name,y,n=1){
 if(name!==G.p.name)return Math.floor(seeded(['prasa',kind,name].join('|'))()*9973)+y*n;
 const id=kind+y,book=G.press??={};if(Object.hasOwn(book,id))return book[id];
 let read={};try{read=JSON.parse(localStorage.getItem(KEY+'-prasa'))||{};}catch{}
 const next=Number.isSafeInteger(read[kind])?read[kind]:Math.floor(seeded(['prasa',kind,name].join('|'))()*97);
 book[id]=next;try{localStorage.setItem(KEY+'-prasa',JSON.stringify({...read,[kind]:next+n}));}catch{}
 return next;
}
function pressTell(kind,name,y,facts,old){
 const list=typeof PRESS_STORIES!=='undefined'&&PRESS_STORIES[kind];if(!list?.length)return old;
 return list[pressAt(kind,name,y)%list.length].map(t=>t.replace(/\{(\w+)\}/g,(whole,k)=>facts[k]??''));
}
function pressBriefs(y,n=3){
 if(typeof PRESS_BRIEFS==='undefined')return [];
 const first=pressAt('krótko',G.p.name,y,n);return Array.from({length:n},(_,i)=>PRESS_BRIEFS[(first+i)%PRESS_BRIEFS.length]);
}
const pressQuote=(y,old)=>typeof PRESS_QUOTES==='undefined'?old:PRESS_QUOTES[pressAt('cytat',G.p.name,y)%PRESS_QUOTES.length];

// ----- Nikt nie siada -----
// Close to the final whistle the clock slows down, but only while something can still change.
const TENSE_FROM=6,TENSE_PACE=420;
function tenseMood(L){
 if(!L.on||L.done||L.intro>0||L.match.comp==='F'||L.min<L.maxMin-TENSE_FROM||L.min>=L.maxMin)return '';
 const d=(L.h-L.a)*(L.meHome?1:-1),last=L.ev[L.shown-1],fresh=last&&last.min>=L.maxMin-14&&ourGoal(L,last);
 if(d)return d>1?'safe':d<-1?'lost':d>0?'lead1':'behind1';
 return L.pens?'penalties':last&&last.min>=L.maxMin-14?(fresh?'equalised':'conceded'):'level';
}
const tensePace=L=>{const mood=tenseMood(L);return mood&&mood!=='safe'&&mood!=='lost'?TENSE_PACE:90;};
function tenseLine(L){
 const mood=tenseMood(L),list=mood&&typeof TENSE_LINES!=='undefined'&&TENSE_LINES[mood];if(!list)return '';
 const half=L.maxMin-L.min>TENSE_FROM/2?0:1,r=seeded([L.home,L.away,L.match.label,G.S?.year??0,mood].join('|'));
 return list[(Math.floor(r()*list.length)+half)%list.length];
}
