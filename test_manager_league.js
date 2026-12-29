// Manager career league: schedule, table, tactics, promotion and relegation, saves.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const ctx = vm.createContext({ console });
vm.runInContext(['engine.js', 'manager_league.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') +
  '\n;globalThis.T={ML:ManagerLeague,newCareer,PLS,LG,SECOND,setRand:f=>{rand=f;}};', ctx);
const { ML, newCareer, PLS, LG, SECOND, setRand } = ctx.T;
const J = JSON.stringify, copy = x => JSON.parse(J(x)), same = (a, b, m) => assert.equal(J(a), J(b), m);
const G = newCareer('Jan Kos', 'ATT', {}, { region: 'wlkp_n', code: 'liga-test' });
const cidOf = lg => G.clubs.find(c => c.lg === lg).id;
const TAC = { style: 'balanced', formation: '4-3-3' };
const finish = (l, power = l.clubs[l.cid].s0, t = TAC) => { while (ML.fixture(l)) ML.play(l, { power, ...t }); return l; };
// From here on nothing may use the engine's or the system's randomness.
const boom = () => { throw new Error('unseeded randomness'); };
setRand(boom); vm.runInContext('Math.random=()=>{throw new Error("Math.random")}', ctx);
const before = J(G);

// Full double round robin in every league, table correct after each round.
for (const { id: lg } of LG) {
  const l = ML.create(G, cidOf(lg), 2040), n = G.clubs.filter(c => c.lg === lg).length, seen = new Set();
  assert.deepEqual([l.cid, l.year, l.lg, l.round, l.total, l.results.length], [cidOf(lg), 2040, lg, 0, 2 * (n - 1), 0]);
  assert.equal(ML.table(l).length, n); let run = 0, last = null;
  while (ML.fixture(l)) {
    const f = ML.fixture(l), r = ML.play(l, { power: 60, ...TAC }), t = ML.table(l);
    assert.deepEqual([r.opp, r.home], [f.opp, f.home]); assert.equal(l.clubs[f.opp].lg, lg);
    seen.add(f.opp + '|' + f.home); run = f.home === last ? run + 1 : 1; last = f.home; assert.ok(run <= 3, 'home/away run');
    assert.ok(t.every(x => x.m === l.round && x.w + x.d + x.l === x.m && x.pts === 3 * x.w + x.d));
    assert.equal(t.reduce((s, x) => s + x.gf - x.ga, 0), 0);
    assert.ok(t.every((x, i) => !i || t[i - 1].pts >= x.pts));
    const me = t.find(x => x.id === l.cid), sum = k => l.results.reduce((s, x) => s + x[k], 0);
    assert.deepEqual([me.gf, me.ga], [sum('gf'), sum('ga')]);
  }
  assert.equal(seen.size, l.total); assert.ok(!seen.has(l.cid + '|true'));
  const end = J(l); assert.equal(ML.play(l, { power: 60, ...TAC }), null); assert.equal(J(l), end);
}

// Reading changes nothing, and a reload in the middle of a season gives the same career.
{
  const a = ML.create(G, cidOf('iv'), 2041); let b = copy(a);
  same(a, ML.create(G, cidOf('iv'), 2041));
  for (let y = 0; y < 3; y++) {
    while (ML.fixture(a)) {
      const s = J(a); ML.fixture(a); ML.table(a); assert.equal(J(a), s);
      ML.play(a, { power: 60, ...TAC }); b = copy(b); ML.play(b, { power: 60, ...TAC });
      same(ML.table(a), ML.table(b)); same(a, b);
    }
    assert.ok(J(a).length < 34000, 'save size ' + J(a).length);
    const s = J(a), n = ML.next(a); assert.equal(J(a), s); same(n, ML.next(b)); assert.notEqual(n.clubs[0], a.clubs[0]);
    assert.throws(() => ML.next(n)); Object.assign(a, n); b = copy(n);
  }
}

// Two up and two down between Polish leagues, sizes kept for 30 years, foreign clubs stay in their national pyramid.
{
  let l = ML.create(G, cidOf('ii'), 2040); const size = {}; l.clubs.forEach(c => { size[c.lg] = (size[c.lg] || 0) + 1; });
  for (let y = 0; y < 30; y++) {
    finish(l); const t = ML.table(l), n = ML.next(l), k = PLS.indexOf(l.lg);
    assert.equal(n.year, l.year + 1); assert.equal(n.round, 0); assert.equal(n.lg, n.clubs[n.cid].lg);
    t.forEach((r, i) => assert.equal(n.clubs[r.id].lg,
      i < 2 && PLS[k + 1] ? PLS[k + 1] : i >= t.length - 2 && k ? PLS[k - 1] : l.lg));
    const now = {}; n.clubs.forEach((c, i) => {
      assert.equal(c.id, i); now[c.lg] = (now[c.lg] || 0) + 1; assert.ok(c.s0 >= 25 && c.s0 <= 99);
      const was = l.clubs[i].lg; if (!PLS.includes(was)) assert.ok(c.lg===was || SECOND[c.lg]===was || SECOND[was]===c.lg);
      else assert.ok(Math.abs(PLS.indexOf(c.lg) - PLS.indexOf(was)) <= 1);
    });
    assert.deepEqual(now, size); l = n;
  }
  const up = ML.next(finish(ML.create(G, cidOf('klb'), 2040), 99)); assert.equal(up.lg, 'kla');
  const down = ML.next(finish(ML.create(G, cidOf('ekl'), 2040), 25)); assert.equal(down.lg, 'i');
  assert.equal(ML.next(finish(ML.create(G, cidOf('epl'), 2040), 25)).lg, 'champ');
  assert.equal(ML.next(finish(ML.create(G, cidOf('klb'), 2040), 25)).lg, 'klb');
}

// Odd number of clubs: everybody plays everybody, my free round is skipped, the season still ends.
for (const c of G.clubs.filter(x => x.lg === 'klb').slice(1)) {
  const H = copy(G); H.clubs.find(x => x.lg === 'klb').lg = 'none';
  const l = ML.create(H, c.id, 2040); assert.equal(l.total, 26); assert.ok(ML.fixture(l));
  finish(l); assert.equal(l.round, 26); assert.equal(l.results.length, 24); assert.ok(ML.table(l).every(x => x.m === 24));
}

// Bad input never poisons the save.
{
  const l = ML.create(G, cidOf('i'), 2040); ML.play(l, { power: NaN, style: 'constructor', formation: 'x' }); ML.play(l);
  assert.ok(l.results.every(x => Number.isInteger(x.gf) && Number.isInteger(x.ga)));
  assert.throws(() => ML.create(G, 9999, 2040));
}

// Tactics: average over many seasons, against equal, weaker and stronger opponents.
const avg = {};
{
  const base = ML.create(G, cidOf('i'), 2040); base.clubs.forEach(c => { if (c.lg === 'i') c.s0 = 70; });
  const run = (power, style, formation) => {
    let gf = 0, ga = 0, pts = 0, m = 0;
    for (let i = 0; i < 150; i++) {
      const l = { ...base, seed: 's' + i, results: [] };
      finish(l, power, { style, formation }).results.forEach(x => { gf += x.gf; ga += x.ga; pts += x.gf > x.ga ? 3 : x.gf === x.ga ? 1 : 0; m++; });
    }
    return { gf: gf / m, ga: ga / m, pts: pts / m };
  };
  for (const [name, p] of [['weaker', 60], ['equal', 70], ['stronger', 80]]) for (const s of ['balanced', 'press', 'counter', 'attack'])
    for (const f of ['4-3-3', '4-4-2', '3-5-2']) avg[name + ' ' + s + ' ' + f] = run(p, s, f);
  const v = (n, s, f = '4-3-3') => avg[n + ' ' + s + ' ' + f];
  assert.ok(v('stronger', 'press').pts > v('stronger', 'balanced').pts && v('stronger', 'balanced').pts > v('stronger', 'counter').pts);
  assert.ok(v('weaker', 'counter').pts > v('weaker', 'balanced').pts && v('weaker', 'balanced').pts > v('weaker', 'press').pts);
  for (const n of ['weaker', 'equal', 'stronger']) {
    assert.ok(v(n, 'attack').gf > v(n, 'balanced').gf && v(n, 'attack').ga > v(n, 'balanced').ga);
    assert.ok(v(n, 'balanced', '4-4-2').ga < v(n, 'balanced').ga && v(n, 'balanced', '4-4-2').gf < v(n, 'balanced').gf);
    assert.ok(v(n, 'balanced', '3-5-2').gf > v(n, 'balanced').gf && v(n, 'balanced', '3-5-2').ga > v(n, 'balanced').ga);
  }
  // The squad matters more than any tactic.
  assert.ok(v('stronger', 'counter').pts > v('equal', 'press').pts + .3);
}
assert.equal(J(G), before, 'G untouched');
if (process.argv.includes('--stats')) console.table(Object.fromEntries(Object.entries(avg).map(([k, x]) => [k, { gf: x.gf.toFixed(2), ga: x.ga.toFixed(2), pts: x.pts.toFixed(2) }])));
console.log('test_manager_league OK');
