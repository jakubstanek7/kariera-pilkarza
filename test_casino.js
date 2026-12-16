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
    const payout = a===b && b===c ? m.triple : a===b || b===c || a===c ? 2 : 0;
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
console.log('Casino OK');
