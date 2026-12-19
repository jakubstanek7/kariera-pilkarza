const fs=require('node:fs');
const assert=require('node:assert/strict');
const engine=fs.readFileSync(__dirname+'/engine.js','utf8');
eval(engine.replace('const RB=Math.random','const RB=seeded("goal50")')+`
const game=newCareer('Jan','ATT',{},{});
game.cid=game.clubs.find(c=>c.name==='Real Madrid').id;
game.p.age=25;
game.p.sk.sta=85;
for(const ovr of [90,95]){
 game.p.ovr=ovr;
 let goals=0,hit=0,normal=0;
 const n=1000;
 for(let i=0;i<n;i++){
  game.year=2026+i%4;
  const {g}=runSeason(game).st;
  goals+=g;
  hit+=g>=50;
  normal+=g>=20&&g<=30;
 }
 console.log({ovr,average:goals/n,hit,normal});
 if(ovr===90){
  assert.ok(goals/n>=23&&goals/n<=27);
  assert.ok(normal>=n*.45);
 }else assert.ok(hit>=n*.04&&hit<=n*.16);
}
// Two elite forwards must share the same pool of team goals fairly.
WS='shared-attack';
let first=0,last=0;
for(let i=0;i<2000;i++){
 const players=['Adam','Zenon'].map(name=>({name,pos:'ATT',ovr:99}));
 const [a,b]=shAlloc('match'+i,'Real Madrid',players,5,0,2026+i);
 assert.ok(a.g+b.g<=5);
 first+=a.g;last+=b.g;
}
assert.ok(Math.abs(first-last)<(first+last)*.05);
console.log('Shared goals',first,last);
`);
