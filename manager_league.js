// Manager career: league seasons after the player's retirement. Appended after engine.js.
// Never touches G or the engine's shared random generator. Only my own results are saved:
// every other score is recomputed from l.seed, so the save stays small and a reload changes nothing.
const ManagerLeague = (() => {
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

  // ----- European cups -----
  // Who plays is known from the last tables. The rounds are spread over the league season: [name, part of the season].
  const CUPS = { cl: 'Liga Mistrzów', el: 'Liga Europy', ecl: 'Liga Konferencji' };
  const STAGES = [['Runda wstępna', .12], ['1/8 finału', .32], ['Ćwierćfinał', .52], ['Półfinał', .72], ['Finał', .92]];
  const stageRound = (l, s) => Math.ceil(l.total * STAGES[s][1]);
  const stagesPlayed = l => STAGES.filter((_, s) => l.round >= stageRound(l, s)).length;
  const cupKey = (key, s, h, a) => ['e', key, s, h, a].join('|');

  // A save from before the cups takes the strongest clubs of each league.
  function places(l) {
    if (l.euro?.y === l.year) return l.euro;
    return euroSeats(lg => members(l, lg).sort((a, b) => l.clubs[b].s0 - l.clubs[a].s0 || a - b), null);
  }

  // The score and the winner. With a draw after 90 minutes the third number decides the penalties.
  function cupMatch(l, key, s, h, a, orders) {
    const r = seeded([l.seed, l.year, cupKey(key, s, h, a)].join('|')), u = [r(), r(), r()];
    const saved = (l.scores ?? l.euro?.res)?.[cupKey(key, s, h, a)];
    let score = saved;
    if (!score) {
      const oh = orders?.get(h), oa = orders?.get(a), strong = (o, id) => o ? clamp(o.power, 25, 99) : strength(l, id);
      const sh = strong(oh, h), sa = strong(oa, a), edge = clamp((sh - sa) / 10, -1, 1), d = (sh - sa) / 24;
      const [ha, hc] = oh ? effects(oh, edge, s < 4) : [0, 0], [aa, ac] = oa ? effects(oa, -edge, false) : [0, 0];
      // The final is played on neutral ground.
      const [mh, ma] = s < 4 ? means(sh, sa) : [1.23 * Math.exp(d), 1.23 * Math.exp(-d)];
      score = [goals(clamp(mh * Math.exp(ha + ac), .15, 6), u[0]), goals(clamp(ma * Math.exp(aa + hc), .15, 6), u[1])];
    }
    const [gh, ga] = score;
    return { h, a, gh, ga, win: gh > ga ? h : gh < ga ? a : u[2] < .5 ? h : a };
  }

  // Everything that has been played in one cup and the pairs of the next round.
  function cup(l, key, upto = stagesPlayed(l)) {
    const str = new Map(places(l)[key].map(id => [id, strength(l, id)]));
    let left = [...str.keys()].sort((a, b) => str.get(b) - str.get(a) || a - b);
    const rounds = [];
    for (let s = 0; s < STAGES.length; s++) {
      // The strongest clubs wait when there are too few or too many teams for a full round.
      const extra = Math.max(0, left.length - (16 >> s)), free = left.slice(0, left.length - 2 * extra), pot = left.slice(free.length);
      if (!extra) continue;
      const r = seeded([l.seed, l.year, key, 'draw', s].join('|'));
      for (let i = pot.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pot[i], pot[j]] = [pot[j], pot[i]]; }
      const pairs = []; for (let i = 0; i < pot.length; i += 2) pairs.push([pot[i], pot[i + 1]]);
      if (s >= upto) { rounds.push({ stage: s, games: pairs.map(([h, a]) => ({ h, a })) }); break; }
      const games = pairs.map(([h, a]) => cupMatch(l, key, s, h, a));
      rounds.push({ stage: s, games });
      left = [...free, ...games.map(g => g.win)].sort((a, b) => str.get(b) - str.get(a) || a - b);
    }
    return { key, rounds, winner: left.length === 1 ? left[0] : null };
  }

  // The cup rounds that came with the last league game. In a room the first manager to get there
  // writes down all the scores, so everybody sees the same ones.
  function playCups(l, from, orders) {
    const out = [], to = stagesPlayed(l);
    if (from >= to) return out;
    if (!l.scores && l.euro?.y !== l.year) l.euro = { ...places(l), y: l.year };
    const box = l.scores ?? (l.euro.res ??= {});
    for (let s = from; s < to; s++) for (const key of Object.keys(CUPS)) {
      for (const { h, a } of cup(l, key, s).rounds.find(r => r.stage === s)?.games || []) {
        const mine = h === l.cid || a === l.cid;
        if (!mine && !l.scores) continue;
        const g = cupMatch(l, key, s, h, a, orders), home = h === l.cid;
        box[cupKey(key, s, h, a)] = [g.gh, g.ga];
        if (mine) out.push({ cup: key, stage: s, opp: home ? a : h, home, gf: home ? g.gh : g.ga, ga: home ? g.ga : g.gh,
          ...(g.gh === g.ga ? { pen: g.win === l.cid } : {}) });
      }
    }
    return out;
  }

  // My own road: the cup, the last round I have played and the rival who waits for me.
  function myCup(l) {
    const p = places(l), key = Object.keys(CUPS).find(k => p[k].includes(l.cid));
    if (!key) return null;
    const { rounds, winner } = cup(l, key), mine = g => g.h === l.cid || g.a === l.cid;
    const games = rounds.flatMap(r => r.games.filter(mine).map(g => ({ ...g, stage: r.stage })));
    const last = games.filter(g => g.win != null).at(-1), next = games.find(g => g.win == null);
    return { cup: key, won: winner === l.cid, out: !!last && last.win !== l.cid, stage: last ? last.stage : null,
      next: next ? { stage: next.stage, opp: next.h === l.cid ? next.a : next.h, home: next.h === l.cid } : null };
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
      if (ids[0] === (l.anchor ?? l.cid)) [ids[0], ids[1]] = [ids[1], ids[0]];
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
      const shared=l.scores?.[h+'-'+a];
      if (shared) [gh,ga]=shared;
      else if (h === l.cid || a === l.cid) {
        const home = h === l.cid, x = mine[(home ? a : h) + '|' + home];
        [gh, ga] = home ? [x.gf, x.ga] : [x.ga, x.gf];
      } else [gh, ga] = draw(l, h, a, ...means(str[h], str[a]));
      add(rows[h], gh, ga); add(rows[a], ga, gh);
    }));
    return Object.values(rows).sort((a, b) =>
      b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || a.id - b.id);
  }

  function season(seed, cid, year, clubs, anchor, euro) {
    const l = { v: 1, seed, cid, year, lg: clubs[cid].lg, round: 0, total: 0, clubs, results: [] };
    if(anchor!=null){l.anchor=anchor;l.scores={};}
    if(euro?.y===year)l.euro={y:year,cl:euro.cl,el:euro.el,ecl:euro.ecl};
    const plan=schedule(l,l.lg);
    l.total=plan.length;
    while(l.round<l.total&&!myMatch(l,plan[l.round])) l.round++;
    return l;
  }

  function create(G, cid, year) {
    if (!G.clubs[cid]) throw new Error('ManagerLeague: unknown club ' + cid);
    const clubs = G.clubs.map((c, id) => ({ id, name: c.name, lg: c.lg, s0: round1(c.s0) }));
    expandLeagues(clubs,true);
    const p = G.p || {}, cs = p.cs || {};
    const r = seeded(['manager', G.wcode, G.region, p.name, p.pos, cs.m, cs.g, cs.a, p.money, cid, year].join('|'));
    return season(Math.floor(r() * 2 ** 32).toString(36), cid, year, clubs, null, { ...euroPools(G), y: year });
  }

  function fixture(l) {
    if (l.round >= l.total) return null;
    const [h, a] = myMatch(l, schedule(l, l.lg)[l.round]);
    return { opp: h === l.cid ? a : h, home: h === l.cid };
  }

  function effects(choice,edge,home) {
    const {style,formation}=choice;
    const parts=[own(STYLES,style,STYLES.balanced)(edge,home),own(FORMATIONS,formation,FORMATIONS['4-3-3']),
      own(FITS,style+'|'+formation,[0,0])];
    return parts.reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]);
  }

  // Always calculate from the home side so both managers see exactly the same score.
  // `orders` holds the tactics of everybody in the room, for the cups.
  function play(l, choice={}, opponent, orders) {
    const match=fixture(l);
    if(!match) return null;
    const {opp,home}=match;
    const [h,a]=home?[l.cid,opp]:[opp,l.cid];
    const me=clamp(Number.isFinite(choice.power)?choice.power:l.clubs[l.cid].s0,25,99);
    const him=opponent?clamp(opponent.power,25,99):strength(l,opp);
    const edge=clamp((me-him)/10,-1,1);
    const [att,con]=effects(choice,edge,home);
    const [oa,oc]=opponent?effects(opponent,-edge,!home):[0,0];
    const [mh,ma]=home?means(me,him):means(him,me);
    const key=h+'-'+a;
    const score=l.scores?.[key] || draw(l,h,a,mh*Math.exp(home?att+oc:oa+con),ma*Math.exp(home?oa+con:att+oc));
    if(l.scores) l.scores[key]=score;
    const [gf,ga]=home?score:[score[1],score[0]];
    const result = { opp, home, gf, ga };
    const cupsBefore = stagesPlayed(l);
    l.results.push(result);
    l.round++;
    // With an odd number of clubs my free round passes together with the match before it.
    const plan = schedule(l, l.lg);
    while (l.round < l.total && !myMatch(l, plan[l.round])) l.round++;
    const cups = playCups(l, cupsBefore, orders ?? new Map([[l.cid, { ...choice, power: me }]]));
    return { ...result, ...(cups.length ? { cups } : {}) };
  }

  // When a friend retires late, take over the club's existing results unchanged.
  function catchUp(l,round) {
    const plan=schedule(l,l.lg);
    while(l.round<Math.min(round,l.total)){
      const pair=myMatch(l,plan[l.round++]);
      if(!pair) continue;
      const [h,a]=pair,home=h===l.cid;
      const [gf,ga]=l.scores[h+'-'+a]||draw(l,h,a,...means(strength(l,h),strength(l,a)));
      l.results.push({home,opp:home?a:h,gf:home?gf:ga,ga:home?ga:gf});
    }
    while(l.round<l.total&&!myMatch(l,plan[l.round]))l.round++;
  }

  const table = l => standings(l, l.lg, l.round);

  function next(l) {
    if (l.round < l.total) throw new Error('ManagerLeague: the season is not over');
    const tables = {};
    for (const id of [...PLS,...BIG5,...Object.values(SECOND)]) tables[id]=standings(l,id,Infinity);
    for (const id of ['por','ere']) tables[id]=standings(l,id,Infinity);
    const euro={...euroSeats(lg=>tables[lg].map(t=>t.id),cup(l,'cl').winner),y:l.year+1};
    const move=leagueMoves(tables,l.clubs,[l.seed,l.year].join('|'));
    // Clubs drift towards the level of their league, as in the player's career.
    const clubs = l.clubs.map(c => {
      const lg = move[c.id] || c.lg, L = LGBY[lg];
      const change = lg===c.lg ? 0 : L.t>LGBY[c.lg].t ? 3 : -3;
      const s0 = c.s0 + change, noise = normal(seeded([l.seed, l.year, 'd', c.id].join('|')), 1.3);
      return { ...c, lg, s0: round1(clamp(s0 + ((L.lo + L.hi) / 2 - s0) * .1 + noise, 25, 99)) };
    });
    expandLeagues(clubs,true);
    return season(l.seed, l.cid, l.year + 1, clubs, l.anchor, euro);
  }

  return { CUPS, STAGES, stageRound, places, cup, myCup, create, fixture, play, table, next, season, catchUp };
})();
