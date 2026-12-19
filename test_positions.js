const fs = require('node:fs');
const assert = require('node:assert/strict');
const engine = fs.readFileSync(__dirname + '/engine.js', 'utf8');
// Repeatable match noise, with the same club and fixture list for all three positions.
eval(engine.replace('const RB=Math.random', 'const RB=seeded("position-test")') + `
const positions=['ATT','MID','DEF'];
const totals=[0,0,0];
const count=180;
for(let i=0;i<count;i++){
 const base=newCareer('Bot','ATT',{},{code:'balance'+i});
 const lg=['klb','ekl','epl'][Math.floor(i/(count/3))];
 const club=ordered(base,lg)[i%12];
 const team=positions.map((pos,k)=>({pos,name:['Adam','Bartek','Celina'][(k+i)%3],club:club.name,ovr:Math.round(club.base)}));
 for(const [k,player] of team.entries()){
  const game=structuredClone(base);
  game.cid=club.id;
  Object.assign(game.p,player,{age:22});
  game.ghosts=team.filter(x=>x!==player);
  game.S=runSeason(game);
  const sum=finishSeason(game,game.S);
  const bonus=sum.pts.lines.find(([label])=>label.startsWith('Regularna gra'))?.[1]||0;
  const min=sum.st.min;
  assert.equal(bonus,k===0?0:k===1?Math.min(3,Math.floor(min/720)):Number(min>=1350));
  assert.ok(sum.pts.tot<=50);
  totals[k]+=sum.pts.tot;
 }
}
assert.ok(Math.max(...totals)-Math.min(...totals)<3*count);
console.log('Shared club points ATT/MID/DEF:',totals.map(x=>(x/count).toFixed(2)));
`);
