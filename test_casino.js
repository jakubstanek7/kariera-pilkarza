const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/ui.js', 'utf8');
const code = source.slice(source.indexOf('const stakes='), source.indexOf('function casinoScr'));
let random;
const {machines, spinSlots, playDice} = vm.runInNewContext(
  code + '\n({machines, spinSlots, playDice})',
  {Math: Object.assign(Object.create(Math), {random: () => random.shift()})}
);
for (const m of machines) {
  const n = m.icons.length;
  for (let i=0; i<n**3; i++) {
    const indices = [i%n, Math.floor(i/n)%n, Math.floor(i/n**2)];
    random = indices.map(x => (x+.5)/n);
    const player = {money:100};
    const result = spinSlots(player,100,m);
    const [a,b,c] = indices;
    let payout=0;
    if(a===b && b===c)payout=m.triple;
    else if(m.name==='Wulkan')payout=indices.filter(x=>x===0).length===2?4:0;
    else if(a===b || b===c || (m.name!=='Ocean' && a===c))payout=2;
    assert.equal(player.money, payout*100);
    assert.equal(result.delta, player.money-100);
    assert.deepEqual([...result.reels],indices.map(x=>m.icons[x]));
  }
}
for(let i=0;i<36;i++){
  random=[(i%6+.5)/6,(Math.floor(i/6)+.5)/6];
  const player={money:100};
  playDice(player,100);
  assert.equal(player.money,i%7===0?500:0);
}
for(const play of [spinSlots,playDice]){
  for(const stake of [-100,0,50,1000,NaN]){
    const player={money:100};
    assert.equal(play(player,stake,machines[0]),null);
    assert.equal(player.money,100);
  }
}
for(const m of machines){
  const player={money:12345};
  assert.equal(spinSlots(player,12345,m),null);
  assert.equal(spinSlots(player,12344,m,true),null);
  random=[0,0,0];
  assert.equal(spinSlots(player,12345,m,true).mult,m.triple);
  assert.equal(player.money,12345*m.triple);
  random=[0,.2,.4];
  spinSlots(player,player.money,m,true);
  assert.equal(player.money,0);
  assert.equal(spinSlots(player,0,m,true),null);
  assert.equal(spinSlots({money:Number.MAX_SAFE_INTEGER},Number.MAX_SAFE_INTEGER,m,true),null);
}
const dicePlayer={money:57};
random=[0,0,0,.8];
playDice(dicePlayer,57,true);
assert.equal(dicePlayer.money,285);
playDice(dicePlayer,285,true);
assert.equal(dicePlayer.money,0);
console.log('Casino OK');
