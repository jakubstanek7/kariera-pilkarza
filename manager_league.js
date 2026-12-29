// Manager career: league seasons after the player's retirement. Appended after engine.js.
// Never touches G or the engine's shared random generator. Only my own results are saved:
// every other score is recomputed from l.seed, so the save stays small and a reload changes nothing.
const ManagerLeague = (() => {
  const MOVES = 2; // clubs going up and down between neighbouring Polish leagues, as in the player's career
  const BYE = -1;
  const round1 = x => Math.round(x * 10) / 10;

  // Effects are exponents: att changes my expected goals, con the goals I concede (0.10 is about 10%).
  // edge runs from -1 (opponent 10+ OVR better) to 1 (my team 10+ OVR better).
  const STYLES = {
    balanced: () => [0, 0],
    press: (edge, home) => [.06 + .10 * edge + (home ? .03 : 0), .06 - .08 * edge],
    counter: (edge, home) => [-.08 - .08 * edge + (home ? 0 : .03), -.08 + .06 * edge],
    attack: () => [.18, .20]
  };
  const FORMATIONS = { '4-3-3': [.03, .03], '4-4-2': [-.05, -.06], '3-5-2': [.07, .09] };
  // A formation that suits the style gives a small extra.
  const FITS = { 'press|4-3-3': [.03, 0], 'counter|4-4-2': [0, -.03], 'attack|3-5-2': [.03, 0] };

  const own = (o, k, fallback) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : fallback;

  function normal(r, sd) { return (r() + r() + r() + r() - 2) * sd / .577; }

  // One draw per score: with the same luck a better decision never gives a worse score.
  function goals(mean, u) {
    let p = Math.exp(-mean), sum = p, k = 0;
    while (u > sum && k < 15) { k++; p *= mean / k; sum += p; }
    return k;
  }

  // Same strength scale and home advantage as score() in engine.js.
  function means(home, away) {
    const d = (home - away) / 24;
    return [1.38 * Math.exp(d + .08), 1.08 * Math.exp(-d - .04)];
  }

  function draw(l, h, a, mh, ma) {
    const r = seeded([l.seed, l.year, 'm', h, a].join('|'));
    return [goals(clamp(mh, .15, 6), r()), goals(clamp(ma, .15, 6), r())];
  }

  // Season form, so the table does not simply follow s0.
  function strength(l, id) {
    return l.clubs[id].s0 + normal(seeded([l.seed, l.year, 'f', id].join('|')), 2.2);
  }

  const members = (l, lg) => l.clubs.filter(c => c.lg === lg).map(c => c.id);

  function schedule(l, lg) {
    const ids = members(l, lg);
    if (ids.length < 2) return [];
    const r = seeded([l.seed, l.year, 's', lg].join('|'));
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    if (ids.length % 2) {
      // The first club would rest in round 1, and my season always opens with a match.
      if (ids[0] === l.cid) [ids[0], ids[1]] = [ids[1], ids[0]];
      ids.push(BYE);
    }
    return fixtures(ids);
  }

  const myMatch = (l, rd) => rd.find(m => m.includes(l.cid) && !m.includes(BYE));

  function standings(l, lg, rounds) {
    const rows = {}, str = {}, mine = {};
    members(l, lg).forEach(id => {
      rows[id] = { id, m: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
      str[id] = strength(l, id);
    });
    if (lg === l.lg) l.results.forEach(x => { mine[x.opp + '|' + x.home] = x; });
    const add = (row, gf, ga) => {
      row.m++; row.gf += gf; row.ga += ga;
      if (gf > ga) { row.w++; row.pts += 3; } else if (gf < ga) row.l++; else { row.d++; row.pts++; }
    };
    schedule(l, lg).slice(0, rounds).forEach(rd => rd.forEach(([h, a]) => {
      if (h === BYE || a === BYE) return;
      let gh, ga;
      if (h === l.cid || a === l.cid) {
        const home = h === l.cid, x = mine[(home ? a : h) + '|' + home];
        [gh, ga] = home ? [x.gf, x.ga] : [x.ga, x.gf];
      } else [gh, ga] = draw(l, h, a, ...means(str[h], str[a]));
      add(rows[h], gh, ga); add(rows[a], ga, gh);
    }));
    return Object.values(rows).sort((a, b) =>
      b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || a.id - b.id);
  }

  function season(seed, cid, year, clubs) {
    const l = { v: 1, seed, cid, year, lg: clubs[cid].lg, round: 0, total: 0, clubs, results: [] };
    l.total = schedule(l, l.lg).length;
    return l;
  }

  function create(G, cid, year) {
    if (!G.clubs[cid]) throw new Error('ManagerLeague: unknown club ' + cid);
    const clubs = G.clubs.map((c, id) => ({ id, name: c.name, lg: c.lg, s0: round1(c.s0) }));
    const p = G.p || {}, cs = p.cs || {};
    const r = seeded(['manager', G.wcode, G.region, p.name, p.pos, cs.m, cs.g, cs.a, p.money, cid, year].join('|'));
    return season(Math.floor(r() * 2 ** 32).toString(36), cid, year, clubs);
  }

  function fixture(l) {
    if (l.round >= l.total) return null;
    const [h, a] = myMatch(l, schedule(l, l.lg)[l.round]);
    return { opp: h === l.cid ? a : h, home: h === l.cid };
  }

  function play(l, choice) {
    const next = fixture(l);
    if (!next) return null;
    const { power, style, formation } = choice || {}, { opp, home } = next;
    const me = clamp(Number.isFinite(power) ? power : l.clubs[l.cid].s0, 25, 99), him = strength(l, opp);
    const edge = clamp((me - him) / 10, -1, 1);
    const parts = [own(STYLES, style, STYLES.balanced)(edge, home), own(FORMATIONS, formation, FORMATIONS['4-3-3']),
      own(FITS, style + '|' + formation, [0, 0])];
    const att = Math.exp(parts.reduce((s, x) => s + x[0], 0)), con = Math.exp(parts.reduce((s, x) => s + x[1], 0));
    let gf, ga;
    if (home) {
      const [mh, ma] = means(me, him);
      [gf, ga] = draw(l, l.cid, opp, mh * att, ma * con);
    } else {
      const [mh, ma] = means(him, me);
      [ga, gf] = draw(l, opp, l.cid, mh * con, ma * att);
    }
    const result = { opp, home, gf, ga };
    l.results.push(result);
    l.round++;
    // With an odd number of clubs my free round passes together with the match before it.
    const plan = schedule(l, l.lg);
    while (l.round < l.total && !myMatch(l, plan[l.round])) l.round++;
    return { ...result };
  }

  const table = l => standings(l, l.lg, l.round);

  function next(l) {
    if (l.round < l.total) throw new Error('ManagerLeague: the season is not over');
    const move = {}, tables = PLS.map(lg => standings(l, lg, Infinity));
    for (let k = 0; k < PLS.length - 1; k++) {
      const low = tables[k], high = tables[k + 1];
      const n = Math.min(MOVES, Math.floor(low.length / 2), Math.floor(high.length / 2));
      if (!n) continue;
      low.slice(0, n).forEach(r => { move[r.id] = [PLS[k + 1], 3]; });
      high.slice(-n).forEach(r => { move[r.id] = [PLS[k], -3]; });
    }
    // Clubs drift towards the level of their league, as in the player's career.
    const clubs = l.clubs.map(c => {
      const [lg, change] = move[c.id] || [c.lg, 0], L = LGBY[lg];
      const s0 = c.s0 + change, noise = normal(seeded([l.seed, l.year, 'd', c.id].join('|')), 1.3);
      return { ...c, lg, s0: round1(clamp(s0 + ((L.lo + L.hi) / 2 - s0) * .1 + noise, 25, 99)) };
    });
    return season(l.seed, l.cid, l.year + 1, clubs);
  }

  return { create, fixture, play, table, next };
})();
