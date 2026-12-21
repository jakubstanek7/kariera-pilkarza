// Roulette: every pocket and field, payouts, refused bets, table tools and shared stakes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const noop=()=>{},timers=[];
const node=()=>({dataset:{},classList:{add:noop,remove:noop},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[]});
const app=node();
const c=vm.createContext({console,assert,structuredClone,timers,app0:app,location:{},navigator:{},URLSearchParams,
 document:{querySelector:q=>q==='#app'?app:null,getElementById:()=>null,addEventListener:noop},
 window:{scrollTo:noop,addEventListener:noop,scrollY:0,matchMedia:()=>({matches:false})},localStorage:{removeItem:noop,getItem:()=>null,setItem:noop},
 setTimeout:(fn,ms)=>{timers.push([fn,ms]);},clearTimeout:noop,setInterval:noop,clearInterval:noop});
vm.runInContext(source+`
const realRandom=Math.random,force=n=>{Math.random=()=>(ROULETTE.indexOf(n)+.5)/37;};
assert.deepEqual([...ROULETTE].sort((a,b)=>a-b),Array.from({length:37},(_,i)=>i));
assert.equal(RED.size,18);
// Every field returns 36/37 of the stake on average, except that zero loses all outside bets.
for(const [key,[,mult,test]] of Object.entries(FIELDS)){
 const wins=ROULETTE.filter(test).length;
 assert.equal(wins*mult,36,key);
 for(const n of ROULETTE){
  force(n);const p={money:1000},r=spinRoulette(p,{[key]:100});
  assert.equal(r.number,n);assert.equal(p.money,test(n)?900+100*mult:900);assert.equal(r.delta,p.money-1000);
 }
}
force(17);
const p={money:2300},mixed=spinRoulette(p,{red:1000,d2:1000,n17:200,n32:100});
assert.equal(mixed.paid,3000+7200);assert.equal(p.money,10200);
for(const table of [{},{red:-5},{red:.5},{red:NaN},{nope:10},{n37:10},{toString:10},{red:600,black:600}]){
 const q={money:1000};assert.equal(spinRoulette(q,table),null);assert.equal(q.money,1000);
}
Math.random=realRandom;
// Displayed chances match every possible draw.
for(const m of machines){
 const [[,,triple],[,pay,pair]]=payTable(m),n=m.icons.length;let t=0,q=0;
 for(const a of m.icons)for(const b of m.icons)for(const d of m.icons){const x=slotMult([a,b,d],m);if(a===b&&b===d)t++;else if(x){q++;assert.equal(x,pay);}}
 assert.equal(triple,t/n**3);assert.equal(pair,q/n**3);
}
assert.deepEqual([...chipSet(57)],[100,1e3,1e4,1e5,1e6]);assert.deepEqual([...chipSet(5e8)],[1e4,1e5,1e6,1e7,1e8]);
// The screen: chips, coupon, tools, one draw at a time.
G=newCareer('Jan','ATT',{},{});G.phase='hub';G.p.money=5000.7;UI.screen='game';UI.tab='game';
act('shop',{});act('casino',{});
assert.equal(UI.machine,WHEEL);assert.match(app0.innerHTML,/Postaw żetony/);
act('token',{n:'1000'});act('field',{k:'red'});act('field',{k:'red'});act('field',{k:'n7'});
assert.deepEqual({...UI.table},{red:2000,n7:1000});assert.match(app0.innerHTML,/36[^<]*000 €/);
act('tableTool',{k:'double'});assert.equal(tableTotal(UI.table),3000);
act('tableTool',{k:'undo'});assert.deepEqual({...UI.table},{red:2000});
act('tableTool',{k:'double'});assert.equal(UI.table.red,4000);
act('field',{k:'black'});act('field',{k:'black'});assert.equal(tableTotal(UI.table),5000);
act('unfield',{k:'black'});assert.deepEqual({...UI.table},{red:4000});
act('token',{n:'all'});act('field',{k:'d1'});assert.equal(UI.table.d1,1000);
assert.match(app0.innerHTML,/wszystko, co masz/);
act('tableTool',{k:'undo'});
force(7);act('wager',{});Math.random=realRandom;
assert.ok(UI.spinning);const money=G.p.money;assert.equal(Math.floor(money),9000);
assert.ok(!app0.innerHTML.includes('Wypadło 7'));
act('wager',{});act('field',{k:'n1'});act('machine',{k:'0'});assert.equal(G.p.money,money);assert.equal(UI.machine,WHEEL);
timers.filter(t=>t[1]===4600).pop()[0]();
assert.ok(!UI.spinning);assert.match(app0.innerHTML,/Wypadło 7/);assert.match(app0.innerHTML,/Postaw to samo/);
assert.equal(tableTotal(UI.table),0);
act('tableTool',{k:'repeat'});assert.deepEqual({...UI.table},{red:4000});
act('tableTool',{k:'clear'});assert.deepEqual({...UI.table},{});
// Shared stake for the slots and the dice.
act('machine',{k:String(DICE)});act('token',{n:'1000'});act('token',{n:'100'});act('token',{n:'10000'});assert.equal(UI.bet,1100);
act('stakeTool',{k:'half'});assert.equal(UI.bet,550);act('stakeTool',{k:'double'});assert.equal(UI.bet,1100);
Math.random=()=>0;act('wager',{});assert.equal(UI.roll.delta,4400);assert.equal(UI.bet,1100);
act('stakeTool',{k:'all'});assert.equal(UI.bet,13400);
Math.random=()=>0;act('wager',{});assert.equal(UI.bet,0);assert.match(app0.innerHTML,/Dodaj żetony, żeby zagrać/);
console.log('Roulette, chips, coupon and stakes OK');
`,c);
