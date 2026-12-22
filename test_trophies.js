const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{},app={querySelector:()=>null},storage=new Map();
const ctx=vm.createContext({assert,location:{},navigator:{},URLSearchParams,
  document:{querySelector:q=>q==='#app'?app:null,addEventListener:noop},
  window:{scrollTo:noop,addEventListener:noop},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  setTimeout:noop,setInterval:noop,clearInterval:noop,clearTimeout:noop});
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInContext(source+`
// Every trophy the game can award has its own drawing.
const kinds=[...LG.flatMap(l=>['Mistrzostwo','Król strzelców','Piłkarz sezonu'].map(k=>k+' — '+l.n)),
 ...new Set([...Object.values(CUPN),'Puchar Polski']),'Liga Mistrzów','Liga Europy','Liga Konferencji',
 'Mistrzostwa Świata 2030 — mistrzostwo','Euro 2028 — mistrzostwo','ZŁOTA PIŁKA','SUPER ZŁOTA PIŁKA','Brązowa Piłka',
 DECADE_XI,'Złota Piłka — miejsce 2.','Złota Piłka — miejsce 3.','Zastrzeżony numer 10 · Lech Poznań','Pomnik przed stadionem · Lech Poznań'];
const drawings=kinds.map(t=>trophyArt(t).replace(/aria-label="[^"]*"/,''));
assert.equal(new Set(drawings).size,kinds.length);
const fallback=trophyArt('Nieznana nagroda').replace(/aria-label="[^"]*"/,'');
assert.ok(!drawings.includes(fallback));
for(const d of drawings){
 assert.doesNotMatch(d,/undefined|NaN/);
 for(const [,id] of d.matchAll(/url\\(#([^)]+)\\)/g))assert.ok(d.includes('id="'+id+'"'),id);
}
assert.doesNotMatch(trophyArt('<b>"x'),/<b>/);

// The cabinet shows the latest decade only, and older line-ups still pay out once.
const xi=self=>Array.from({length:11},(_,i)=>({name:(self?'Nowy':'Dawny')+i,pos:i<3?'ATT':i<6?'MID':i<10?'DEF':'GK',score:1,self:self&&!i}));
G=newCareer('Jan','ATT',{},{});
G.decades=[{from:2026,to:2035,xi:xi(false)},{from:2036,to:2045,xi:xi(true)}];
const before=careerScore({...G.p,...G.p.cs});
for(let i=0;i<2;i++)G.decades.forEach(d=>creditDecadeXI(G,d));
assert.equal(G.p.decadeXI,1);
assert.equal(careerScore({...G.p,...G.p.cs})-before,DECADE_XI_POINTS);
assert.equal(G.cab.filter(t=>t.t===DECADE_XI).length,1);
assert.match(cabScr(),/Nowy0/);assert.doesNotMatch(cabScr(),/Dawny/);
assert.match(cabScr(),/JEDENASTKA DEKADY/);
// The line-up still being revealed stays hidden.
G.decades.push({from:2046,to:2055,xi:xi(true),pool:[]});
assert.equal(creditDecadeXI(G,G.decades[2]),false);
assert.match(cabScr(),/2036/);assert.doesNotMatch(cabScr(),/2056/);
// Every position can win the Super Ballon after a great decade, but not after an average one.
const wins=(pos,rt)=>{
 const g=newCareer('Jan',pos,{},{});
 g.hist=Array.from({length:10},(_,i)=>({y:2026+i,m:40,rt}));
 g.decades=[{from:2026,to:2035,pool:[{name:'Gwiazda',pos:'ATT',score:260}]}];
 const sum={y:2035,aw:[]};electDecade(g,sum,[]);
 return !!sum.decade.superBall.self;
};
for(const pos of ['ATT','MID','DEF','GK'])assert.ok(wins(pos,7.2)&&!wins(pos,6.4),pos);
// The same ratings are worth more where high ratings are rarer.
assert.ok(!wins('ATT',6.7)&&wins('MID',6.7)&&wins('DEF',6.7)&&wins('GK',6.7));
G.hist=[{y:2026,club:'A',m:1,g:0,a:0,rt:6,ovr:50}];retire(G);
assert.equal(careerRecord(G.career,'x').decadeXI,1);
`,ctx);
console.log('Trophy art and decade XI award OK');
