// Karty, naklejki i wielkie chwile obrońców oraz bramkarzy.
const DEF_ART = (() => {
  const pi = Math.PI,
    tau = 2 * pi,
    s = Math.sin,
    c = Math.cos,
    ink = '#070e1e',
    white = '#f6ffff',
    lime = '#baff54',
    mint = '#64ffca',
    gold = '#ffd65c',
    navy = '#091729';
  let q, r;
  function paint(ctx, rnd, fn) {
    const prev = q,
      old = r;
    q = ctx;
    r = rnd;
    q.save();
    q.lineCap = q.lineJoin = 'round';
    try {
      fn();
    } finally {
      q.restore();
      q = prev;
      r = old;
    }
  }
  const clamp = (v) => Math.max(0, Math.min(1, v)),
    mix = (a, b, t) => a + (b - a) * t,
    ease = (v) => 1 - (1 - clamp(v)) ** 3;
  const fold = [
      [50, 2, -12],
      [-12, -11, -30],
    ],
    low = [
      [53, -10, -6],
      [47, 21, -4],
    ];
  function player(p, colors, number = 9) {
    const kit = p?.kit || {},
      look = p?.look || {};
    return {
      ...p,
      number: p?.number ?? number,
      surname: p?.surname || p?.name?.split(' ').pop()?.toUpperCase() || '',
      kit: { pattern: 'plain', ...kit, colors: kit.colors || colors || ['#0bd396', '#eefaff'] },
      look: {
        skin: number % 5,
        hair: number % 2 ? 'curly' : 'side',
        color: 'dark',
        height: 1,
        boots: '#ffda2e',
        ...look,
      },
    };
  }
  // Keep the grip and the line of sight fixed for players of different heights.
  function fig(who, x, y, k, o = {}, a = 0) {
    at(x, y, k / who.look.height, a, () => {
      q.translate(0, (who.look.height - 1) * 140);
      drawFigure(q, who, { turn: 1, ...o });
    });
  }
  function at(x, y, k, a, f, sy = k) {
    q.save();
    q.translate(x, y);
    q.rotate(a);
    q.scale(k, sy);
    f();
    q.restore();
  }
  function fill(col) {
    q.fillStyle = col;
    q.fill();
  }
  function edge(col, w) {
    if (w) {
      q.strokeStyle = col;
      q.lineWidth = w;
      q.stroke();
    }
  }
  function box(x, y, w, h, col, b = 0, st, l) {
    q.beginPath();
    q.roundRect(x, y, w, h, b);
    if (col) fill(col);
    edge(st, l);
  }
  function circ(x, y, u, v, col, st, l, a = 0) {
    q.beginPath();
    q.ellipse(x, y, u, v, a, 0, tau);
    if (col) fill(col);
    edge(st, l);
  }
  function path(p, col, st, l) {
    q.beginPath();
    for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]);
    if (col) {
      q.closePath();
      fill(col);
    }
    edge(st, l);
  }
  function draw(d, col, st, l) {
    let p = new Path2D(d);
    if (col) {
      q.fillStyle = col;
      q.fill(p);
    }
    if (l) {
      q.strokeStyle = st;
      q.lineWidth = l;
      q.stroke(p);
    }
  }
  function line(col, w, ...p) {
    path(p, null, col, w);
  }
  function grad(x, y, u, v, ...cols) {
    let g = q.createLinearGradient(x, y, u, v);
    cols.forEach((a, i) => g.addColorStop(i / (cols.length - 1), a));
    return g;
  }
  function vg(y, h, ...cs) {
    return grad(0, y, 0, h, ...cs);
  }
  function glow(x, y, r, col) {
    let g = q.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    box(x - r, y - r, r * 2, r * 2, g);
  }
  function txt(
    t,
    x,
    y,
    size,
    color = white,
    width = 330,
    align = 'center',
    style = 900,
    stroke = 0,
    sc = ink,
    tilt = 0,
  ) {
    at(x, y, 1, 0, () => {
      q.transform(1, 0, tilt, 1, 0, 0);
      q.font =
        style === 'd'
          ? '900 ' + size + 'px Impact,"Arial Black",system-ui,sans-serif'
          : style + ' ' + size + 'px "Segoe UI",system-ui,sans-serif';
      q.textAlign = align;
      q.textBaseline = 'middle';
      if (stroke) {
        q.strokeStyle = sc;
        q.lineWidth = stroke;
        q.strokeText(t, 0, 0, width);
      }
      q.fillStyle = color;
      q.fillText(t, 0, 0, width);
    });
  }
  function head(t, x, y, size, color = white, width = 326, stroke = 0, align = 'center') {
    txt(t, x, y, size, color, width, align, 'd', stroke, ink, -0.09);
  }
  function star(x, y, h, col = white, n = 4, k = 0.26, a = 0) {
    let p = [];
    for (let i = 0; i < n * 2; i++) {
      let b = a + (i * pi) / n,
        j = h * (i % 2 ? k : 1);
      p.push(x + s(b) * j, y - c(b) * j);
    }
    path(p, col);
  }
  function rays(x, y, n, col, z = 610) {
    for (let i = 0; i < n; i++) {
      let a = (tau * i) / n;
      path([x, y, x + z * s(a), y + z * c(a), x + z * s(a + 2.6 / n), y + z * c(a + 2.6 / n)], col);
    }
  }
  function specks(w, h, n, pal = [white], y = 0) {
    for (let i = 0; i < n; i++) {
      let a = r() * w,
        b = y + r() * h,
        k = r() * 2 + 0.4;
      circ(a, b, k, k, pal[i % pal.length]);
    }
  }
  function fire(x, y, k, col) {
    glow(x, y, k, col + '52');
    for (let i = 0; i < 38; i++) {
      let a = (i * tau) / 38,
        b = k * (0.45 + r() * 0.6),
        u = s(a) * b,
        v = c(a) * b;
      line(
        grad(x, y, x + u, y + v, col + '00', col),
        1.6,
        x + u * 0.14,
        y + v * 0.14,
        x + u * 0.8,
        y + v * 0.8,
        x + u,
        y + v + 6,
      );
      circ(x + u, y + v + 6, 1.3, 1.3, white);
    }
    star(x, y, 10);
  }
  function stadium(y, col = '#1686aa', field = true) {
    let p = y - 119;
    glow(180, p, 245, col + 'ba');
    for (let d of [-1, 1]) {
      let u = 180 + d * 150;
      path(
        [u - 20, p - 23, u + 23, p - 25, 180 + d * 45, y + 45, 180 - d * 75, y + 50],
        vg(p - 25, y, '#ffffff32', '#ffffff00'),
      );
    }
    for (let j = 0; j < 2; j++) {
      let v = p + j * 56;
      draw(
        'M-10 ' + (v - 21) + ' Q180 ' + (v + 29) + ' 370 ' + (v - 21) + 'v95H-10Z',
        j ? '#0c2036' : '#152b46',
        '#070e20',
        3,
      );
      for (let i = 0; i < 650; i++) {
        let x = r() * 360,
          z = v + 9 - 25 * ((x - 180) / 180) ** 2 + r() * 40;
        box(x, z, r() * 3 + 1, r() * 4 + 1, [col, col, '#365067', '#070e22', '#ddf1ff99', '#437186'][i % 6], 1);
      }
      draw('M-10 ' + (v - 19) + ' Q180 ' + (v + 31) + ' 370 ' + (v - 19), null, j ? col : '#d6faff', 3);
    }
    for (let d of [-1, 1])
      at(180 + d * 139, p - 32, 1, -d * 0.14, () => {
        box(-47, -11, 94, 23, '#0b1c34', 3);
        for (let i = -5; i <= 5; i++) for (let j of [-4, 4]) box(i * 8 - 3, j - 3, 6, 6, white, 1);
        glow(0, 0, 76, '#adfaff99');
        glow(0, 0, 43, '#ffffffac');
      });
    for (let i = 0; i < 12; i++) star(r() * 360, p + 10 + r() * 88, r() * 5 + 2);
    box(0, y - 18, 360, 18, '#0b2031');
    for (let i = -4; i < 360; i += 40) path([i, y - 15, i + 36, y - 15, i + 31, y - 4, i - 5, y - 4], col);
    if (field) {
      box(0, y, 360, 470, vg(y, y + 275, '#37bd71', '#117f57', '#083e38'));
      for (let i = -9; i < 10; i += 2)
        path([180 + i * 25, y, 205 + i * 25, y, 180 + (i + 1) * 143, y + 340, 180 + i * 143, y + 340], '#022d3525');
      line('#eaffff99', 2, 0, y + 23, 360, y + 23);
      for (let i = 0; i < 1200; i++) {
        let x = r() * 360,
          v = y + r() * 300;
        line(i % 2 ? '#ffffff22' : '#03333c33', 1, x, v, x + r() * 4, v - r() * 2);
      }
    }
  }
  function brick(x, y, w, h, active = true, col = '#728ba0', light = '#b8d5dc') {
    path(
      [
        x + 6,
        y,
        x + w - 5,
        y,
        x + w,
        y + 5,
        x + w,
        y + h - 5,
        x + w - 5,
        y + h,
        x + 5,
        y + h,
        x,
        y + h - 4,
        x,
        y + 5,
      ],
      active ? vg(y, y + h, light, col, col) : '#162f40',
      ink,
      2,
    );
    if (active) {
      line('#ffffff6c', 1.8, x + 4, y + 6, x + 8, y + 3, x + w - 8, y + 3);
      path(
        [
          x + 2,
          y + h - 6,
          x + w - 6,
          y + h - 6,
          x + w - 2,
          y + 5,
          x + w - 2,
          y + h - 5,
          x + w - 6,
          y + h - 1,
          x + 6,
          y + h - 1,
        ],
        '#04192d54',
      );
      for (let i = 0; i < 8; i++) circ(x + 5 + r() * (w - 10), y + 5 + r() * (h - 10), 1.6, 1, '#0e20312b');
    }
  }
  function wall(y, n, w = 360) {
    for (let j = 0; j < n; j++) for (let i = -1; i <= w / 76; i++) brick(i * 76 + 38 * (j % 2), y + j * 35, 76, 35);
  }
  function shield(x, y, k, col = lime) {
    at(x, y, k, 0, () => {
      draw('M0 -34L29 -23L27 6Q24 24 0 36Q-24 24 -27 6L-29 -23Z', col, ink, 3);
      draw('M0 -26L21 -18L19 5Q17 18 0 27Q-17 18 -19 5L-21 -18Z', '#0e3542');
      star(0, -1, 15, col, 5, 0.53);
    });
  }

  function ball(x, y, k, a = 0) {
    at(x, y, k / 30, a, () => {
      drawBall(q, 0, 0, 30, false);
      circ(-10, -13, 9, 4, '#ffffff88', null, 0, -0.55);
    });
  }

  function mesh(x, y, w, h, step = 22, col = '#ecffff55') {
    q.save();
    box(x, y, w, h);
    q.clip();
    for (let i = -h; i < w + h; i += step) {
      line(col, 1.2, x + i, y, x + i + h * 0.48, y + h);
      line(col, 1.2, x + i, y, x + i - h * 0.48, y + h);
    }
    q.restore();
  }

  function glove(x, y, k, d, a, col = lime) {
    at(
      x,
      y,
      k * d,
      a,
      () => {
        let shape =
          'M-26 39 L-33 10 L-38 -32 Q-39 -45 -26 -42 L-21 -23 L-24 -55 Q-23 -67 -11 -62 L-6 -36 L-6 -65 Q-2 -77 8 -67 L12 -35 L15 -55 Q23 -65 30 -54 L28 -5 L42 -19 Q55 -22 55 -8 L33 26 L23 40Z';
        draw(shape, vg(-64, 47, '#ffffff', '#d6eafa', '#889eb6'), ink, 5);
        draw('M-25 16L-28 -12L-16 -23L18 -20L24 -6L31 -9L19 24L-16 29Z', '#203053', ink, 3);
        path([-21, -11, -13, -18, 0, 9, 17, -13, 23, -7, 0, 22], col);
        for (let [u, v] of [
          [-30, -26],
          [-16, -47],
          [2, -56],
          [22, -43],
        ]) {
          line('#142344', 4, u - 5, v, u + 5, v - 1);
          line(col, 6, u - 4, v + 7, u + 5, v + 6);
        }
        box(-28, 32, 55, 26, col, 5, ink, 5);
        box(-16, 37, 29, 16, ink, 3);
        line(white, 2, -7, 42, 3, 42);
      },
      k,
    );
  }

  function kicking(who, x, y, k) {
    at(
      x,
      y,
      k,
      0,
      () => {
        circ(0, 59, 157, 13, '#06212f64');
        for (let j = 0; j < 20; j++) {
          let v = r() * 40 + 32,
            u = r() * 145;
          path([u, v, u + 15 + r() * 42, v - 8 - r() * 17, u + 16, v], j % 2 ? '#8dfd8faa' : '#ffffffaa');
        }
        fig(
          who,
          26,
          -16,
          1.04,
          {
            turn: 0.96,
            face: 'firm',
            arms: [
              [
                [64, -50, -6],
                [101, -39, -9],
              ],
              [
                [62, -21, -8],
                [82, -4, -7],
              ],
            ],
            legs: {
              k: 1,
              d: 1,
              feet: [
                [32, 76, 33, 108],
                [-12, 91, -4, 117],
              ],
            },
          },
          1.09,
        );
      },
      k,
    );
  }

  function post(y, card = false) {
    let top = y - (card ? 111 : 157);
    mesh(293, top, 166, 290, 21, '#e9ffff97');
    path([286, top, 303, top + 6, 334, y + 96, 312, y + 96], grad(289, top, 308, top, '#e1fcff', '#aacddb'), ink, 3);
    line(white, 4, 291, top + 5, 317, y + 90);
    line(white, 12, 292, top, 450, top - 27);
    path([-100, y + 185, 460, y + 45, 460, y + 59, -100, y + 211], '#e7fff5');
  }
  function sparks(u, v, k, col = '#f8ff66') {
    if (k <= 0) return;
    at(u, v, k, 0, () => {
      glow(0, 0, 57, '#ffb02cbd');
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16,
          l = i % 3 ? 58 : 78;
        path([0, 0, l * c(a), l * s(a), l * 0.45 * c(a + 0.2), l * 0.45 * s(a + 0.2)], i % 2 ? col : white);
      }
      star(0, 0, 24);
    });
  }
  function streaks(u, v, k, d = 1) {
    for (let j = 0; j < 8; j++) {
      const y = v + (j - 3) * k * 6;
      path(
        [u - d * k * (88 + 21 * (j % 3)), y - 45 * k, u, y, u - d * k * (88 + 21 * (j % 3)), y - 40 * k],
        j % 3 ? '#ffffffaf' : gold,
      );
    }
  }
  const themes = {
    bricks: ['Mur', ['#268190', '#0d263d'], '#79facf', white, 'rays'],
    spider: ['Pająk', ['#8025b9', '#230f49'], '#e3adff', white, 'lines'],
    goalline: ['Wybicie z linii', ['#0c4d9e', '#0b1f49'], '#79eaff', white, 'stars'],
    rearguard: ['Kapitan obrony', ['#b7431b', '#401a27'], '#ffd36b', white, 'rays'],
  };
  function register() {
    for (const [kind, id, label] of [
      ['bricks', 'dfBricks', 'Nie do przejścia'],
      ['spider', 'dfSpider', 'Osiem rąk'],
      ['goalline', 'dfGoalline', 'O centymetry'],
      ['rearguard', 'dfRearguard', 'Dowodzi obroną'],
    ]) {
      const wrap = (fn) => (ctx, rnd, card) => paint(ctx, rnd, () => fn(kind, card.who));
      POSES[id] = [label, { back: id, fx: id, s: 1, custom: wrap(cardPlayer) }];
      SCENES[id] = wrap(cardBack);
      EFFECTS[id] = wrap(cardFront);
    }
  }
  function cardBack(kind) {
    glow(205, 151, 154, themes[kind][2] + 'b8');
    specks(360, 300, 68, ['#ffffff8a']);
    if (kind === 'bricks') wall(151, 6);
    if (kind === 'spider') {
      for (let j = 0; j < 16; j++)
        line('#ffffff65', 1.7, 203, 174, 203 + 291 * s((j * pi) / 8), 174 + 291 * c((j * pi) / 8));
      for (let j = 1; j <= 6; j++) {
        const k = j * 37;
        q.beginPath();
        q.moveTo(203, 174 + k);
        for (let i = 0; i < 16; i++) {
          const a = pi / 8;
          q.quadraticCurveTo(
            203 + k * 0.85 * s((i + 0.5) * a),
            174 + k * 0.85 * c((i + 0.5) * a),
            203 + k * s((i + 1) * a),
            174 + k * c((i + 1) * a),
          );
        }
        edge('#ffffff68', 1.6);
      }
    }
    if (kind === 'goalline') {
      stadium(152, '#238fcb');
      post(152, true);
    }
    if (kind === 'rearguard') fire(294, 112, 92, '#ffce69');
  }
  function cardPlayer(kind, who) {
    switch (kind) {
      case 'bricks':
        fig(who, 206, 246, 1.89, { arms: [fold, fold], face: 'firm' });
        break;
      case 'spider': {
        const [primary] = who.kit.colors;
        for (const d of [-1, 1])
          for (const [u, v] of [
            [62, -105],
            [103, -56],
            [98, 22],
          ]) {
            const x = 205 + d * u,
              y = 178 + v;
            line(ink, 25, 205 + d * 32, 171, x, y);
            line(primary, 18, 205 + d * 32, 171, x, y);
            line('#ffffff4a', 4, 205 + d * 32, 168, x, y - 4);
            glove(x, y, 0.4, d, d * (0.63 + v * 0.005), mint);
          }
        const arm = [
          [62, -6, -4],
          [74, 47, -8],
        ];
        fig({ ...who, gk: true, look: { ...who.look, sleeves: true } }, 205, 201, 1.28, {
          arms: [arm, arm],
          face: 'shout',
        });
        for (const d of [-1, 1]) glove(205 + d * 95, 261, 0.4, d, d * 2.08, mint);
        break;
      }
      case 'goalline':
        kicking(who, 202, 225, 1.07);
        break;
      case 'rearguard':
        fig(who, 176, 257, 1.72, {
          arms: [
            [
              [61, -38, -3],
              [70, -53, -6],
            ],
            low,
          ],
          fingers: [[1, 1.15], null],
          face: 'shout',
        });
        at(262, 192, 1, -0.15, () => {
          box(-21, -14, 43, 29, gold, 4, ink, 3);
          txt('K', 0, 0, 22, ink, 36);
        });
        shield(102, 259, 1.12, gold);
        break;
    }
  }
  function cardFront(kind) {
    if (kind === 'bricks') {
      wall(283, 2);
      for (const d of [-1, 1])
        for (let j = 0; j < 4; j++)
          at(192 + d * (104 + r() * 43), 80 + r() * 177, 0.55 + r() * 0.4, r() * 0.9, () => brick(-22, -12, 49, 32));
    }
    if (kind === 'goalline') {
      streaks(96, 249, 1);
      sparks(117, 244, 1);
      ball(83, 253, 32, -0.35);
      glow(115, 255, 29, '#ffe972dc');
      star(115, 255, 14);
    }
    for (let j = 0; j < 8; j++) star(80 + r() * 255, 36 + r() * 242, 3 + r() * 6, '#ffffffe6');
  }

  // Naklejki 240 × 270. Środek jest zarezerwowany dla postaci z albumu.
  function sticker(back, front) {
    const wrap = (fn) => (ctx, W, H, rnd) =>
      paint(ctx, rnd, () => {
        q.scale(W / 240, H / 270);
        fn();
      });
    return { back: wrap(back), ...(front ? { front: wrap(front) } : {}) };
  }
  function ground(top, base, y = 155, tint = '#3b8ddd') {
    box(0, 0, 240, 270, vg(0, 270, top, base));
    at(0, y * 0.3, 0.7, 0, () => stadium(y, tint));
  }
  function goal(x, y, w, h) {
    mesh(x, y, w, h, 13, '#edffff83');
    line(ink, 10, x, y + h, x, y, x + w, y, x + w, y + h);
    line(white, 6, x, y + h, x, y, x + w, y, x + w, y + h);
  }
  function tally(u, v, k) {
    at(u, v, k, -0.09, () => {
      box(-49, -35, 98, 70, '#0e2031', 6, ink, 7);
      box(-49, -35, 98, 70, null, 6, mint, 2);
      for (let i = -30; i <= 30; i += 20) line(white, 6, i, 21, i + 5, -20);
      line(gold, 7, -38, 15, 37, -12);
    });
  }
  function arrow(u, v, k, a) {
    at(u, v, k, a, () => {
      path([-7, -42, 7, -42, 7, 5, 20, 5, 0, 28, -20, 5, -7, 5], gold, ink, 3);
      line('#fffbc9', 3, -3, -35, -3, 11);
    });
  }
  function wave(d) {
    at(
      120,
      0,
      d,
      0,
      () => {
        draw('M125 179Q80 228 33 193Q23 169 73 190Q34 155 17 177Q-5 212 44 227Q83 257 126 222Z', '#42c5f9', ink, 3);
        draw(
          'M123 182Q79 224 40 195Q25 178 59 190Q44 164 25 176Q4 185 23 212Q21 194 46 209Q79 228 123 190Z',
          '#e7ffff',
        );
        for (let i = 0; i < 30; i++) {
          let x = 25 + r() * 92,
            y = 145 + r() * 85;
          circ(x, y, 1 + r() * 2, 2 + r() * 3, i % 3 ? white : '#4cdfff');
        }
      },
      1,
    );
  }
  function training(rows) {
    return sticker(
      () => {
        box(0, 0, 240, 270, vg(0, 270, '#071d42', '#195681', '#157855'));
        goal(7, 29, 226, 214);
        const gap = 210 / rows;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < 10; i++)
            ball(20 + i * 22 + (j % 2 ? 3 : -3), 31 + (j + 0.5) * gap, rows === 10 ? 10 : 8, r() * tau);
        box(8, 31, 224, 213, '#09284d73');
        mesh(7, 29, 226, 214, 21, '#b4ffff8a');
        glow(120, 145, 105, '#103962ce');
      },
      () => shield(193, 217, 0.96, gold),
    );
  }
  const stickers = {
    wall5: sticker(
      () => {
        ground('#123f63', '#35d8c6', 170, '#03bb9d');
        rays(120, 150, 20, '#ffffff14', 360);
      },
      () => {
        box(-4, 224, 248, 48, '#d7cfc2');
        for (let j = 0; j < 3; j++) brick(j * 80, 230, 80, 40, true, '#c35631', '#ffbc6b');
        for (let j = 0; j < 2; j++) brick(40 + j * 80, 191, 80, 38, true, '#df7142', '#ffd58a');
        draw(
          'M36 193Q45 182 69 187Q104 181 121 187Q162 181 198 188L205 196H177Q169 197 169 208Q163 218 159 203L157 196H76Q73 211 67 204L65 196Z',
          '#e2e8e1',
          '#33485b',
          2,
        );
        at(40, 166, 0.9, -0.35, () => {
          path([-23, 13, 35, -11, 53, 19, -18, 24], '#bedaea', ink, 3);
          line(ink, 6, 24, 13, 15, -9, -18, -20);
          line(ink, 17, 9, -11, -22, -22);
          line(gold, 11, 9, -11, -22, -22);
          line(white, 2, -12, 16, 19, 4);
        });
      },
    ),
    wall8: sticker(
      () => {
        box(0, 0, 240, 270, vg(0, 215, '#532c70', '#ff8a4c', '#ffe690'));
        circ(120, 118, 63, 63, '#ffec9a');
        rays(120, 118, 25, '#fff6bb55', 280);
        wall(133, 5, 240);
        for (let i = 0; i < 5; i++) brick(i * 56 - 14, 108, 32, 28);
        for (const u of [26, 210]) {
          line(ink, 4, u, 30, u, 120);
          circ(u, 29, 4, 4, gold);
          at(
            u,
            34,
            u > 100 ? -1 : 1,
            0,
            () => {
              draw('M0 0Q15 -4 30 3L52 3L42 15L53 28Q33 34 19 24L0 24Z', '#e7324f', ink, 2);
              star(16, 12, 10, gold, 5, 0.5);
            },
            1,
          );
          for (let i = 0; i < 5; i++) brick(u - 34, 94 + i * 34, 68, 34);
          for (let j = -1; j < 2; j++) brick(u + j * 24 - 11, 72, 22, 25);
          box(u - 7, 134, 14, 24, ink, 6);
        }
      },
      () => {
        for (const u of [17, 224]) shield(u, 211, 0.78, gold);
      },
    ),
    line1: sticker(
      () => {
        ground('#0c1a47', '#35d4ee', 135);
        mesh(0, 55, 240, 129, 20);
        line(ink, 13, 219, 182, 208, 42, -5, 51);
        line(white, 8, 219, 182, 208, 42, -5, 51);
        path([0, 179, 240, 226, 240, 238, 0, 190], white);
      },
      () => {
        circ(46, 262, 42, 6, '#00142866');
        for (let i = 0; i < 66; i++) {
          const u = r() * 106,
            y = 161 + r() * 50;
          line('#ffffffcc', r() * 2.2, u, y, u + 3, y + r() * 4);
        }
        ball(46, 226, 33, -0.24);
        star(40, 192, 10);
      },
    ),
    duel5: sticker(
      () => {
        ground('#052d4a', '#79e68c', 140, '#23bc9d');
        for (const x of [4, 35, 135, 169]) {
          path([x - 54, 280, x + 45, 157, x + 49, 162, x - 31, 280], '#123c31');
          line('#a0dc5b', 3, x - 37, 269, x + 40, 169);
          for (let j = 0; j < 25; j++) {
            let v = r() * 105;
            circ(x + 42 - v * 0.8 + r() * 18, 166 + v, 1 + r() * 3, 1 + r() * 2, j % 2 ? '#92e653' : '#675139');
          }
        }
        tally(187, 79, 0.87);
      },
      () => {
        for (let i = 0; i < 14; i++) {
          const u = r() * 240,
            y = 220 + r() * 57;
          line('#cbff83', 2, u, y, u + 6, y - 4);
        }
      },
    ),
    solo5: sticker(() => {
      box(0, 0, 240, 270, vg(0, 270, '#187354', '#064339'));
      for (let u = 0; u < 240; u += 60) box(u, 0, 30, 270, '#65ff941f');
      line(white, 3, 14, 242, 14, 112, 226, 112, 226, 242);
      line(white, 3, 61, 243, 61, 181, 179, 181, 179, 243);
      line(white, 3, 0, 243, 240, 243);
      circ(120, 154, 4, 4, white);
      goal(73, 245, 94, 30);
      q.beginPath();
      q.arc(120, 124, 53, pi + 0.24, tau - 0.24);
      edge(white, 3);
      for (const d of [-1, 1]) {
        line('#ffc74fa8', 6, 120 + d * 105, 8, 120 + d * 93, 60, 120 + d * 63, 112);
        arrow(120 + d * 63, 114, 1.14, d * 0.64);
      }
      arrow(120, 34, 1, 0);
      glow(120, 159, 80, '#68ffd082');
    }),
    penhero: sticker(
      () => {
        ground('#030f2d', '#164ba1', 167, '#335dc9');
        specks(240, 75, 92, ['#fff4ba', '#e3ffff'], 64);
        goal(14, 79, 212, 100);
        line(white, 3, 0, 180, 240, 180);
        for (let i = 0; i < 20; i++) star(r() * 240, 55 + r() * 80, 2 + r() * 5);
        for (let u of [20, 218]) glow(u, 57, 51, '#ffd9a1aa');
      },
      () => {
        circ(190, 262, 16, 3, white);
        circ(190, 261, 38, 7, null, '#ffffff73', 2);
      },
    ),
    saves100: training(10),
    goalzero: sticker(
      () => {
        ground('#250b44', '#b93577', 168, '#fc6075');
        goal(29, 98, 180, 91);
        box(133, 8, 99, 51, ink, 8, gold, 3);
        head('1:0', 183, 33, 40, lime, 80);
        for (const u of [144, 222]) for (let i = 0; i < 4; i++) circ(u, i * 10 + 18, 2, 2, white);
        streaks(56, 130, 0.65);
        ball(57, 130, 19, 0.25);
        star(40, 127, 11);
      },
      () => {
        box(174, 151, 35, 52, null, 16, ink, 15);
        box(174, 151, 35, 52, null, 16, white, 9);
        box(161, 173, 61, 48, vg(173, 220, '#fffbab', gold, '#f28a13'), 7, ink, 4);
        circ(192, 192, 7, 7, ink);
        line(ink, 7, 192, 194, 192, 206);
        star(168, 180, 10);
        path([161, 231, 173, 222, 215, 222, 226, 231, 219, 264, 162, 264], ink);
        shield(192, 241, 0.76, gold);
      },
    ),
    rocksolid: sticker(
      () => {
        ground('#11476f', '#43c9ed', 145, '#b8e4ed');
        line(white, 3, 0, 251, 35, 160, 205, 160, 240, 251);
        path([0, 211, 74, 201, 138, 220, 240, 186, 240, 270, 0, 270], '#0a689f');
        path([17, 240, 53, 139, 65, 112, 92, 95, 112, 43, 157, 63, 198, 144, 224, 251], '#48607a', ink, 4);
        path([112, 43, 157, 63, 181, 125, 133, 98, 82, 158], '#b9d1da');
        path([157, 63, 198, 144, 224, 251, 162, 210, 177, 166, 133, 98], '#263b5d');
        path([17, 240, 53, 139, 92, 95, 71, 179, 103, 143, 85, 227], '#91abc1');
        path([74, 246, 116, 137, 156, 196, 186, 252], '#1b304d');
      },
      () => {
        wave(-1);
        wave(1);
      },
    ),
  };

  // The active album also uses the seven-match and 150-save milestones.
  stickers.wall7 = stickers.wall8;
  stickers.saves150 = training(15);

  // Wielkie chwile. Coordinates are relative to the foot of a 360 × 420 stage.
  const duration = 1860;
  function camera(H, k) {
    q.translate(180, H);
    q.scale(k, k);
    q.translate(-180, -420);
  }
  function pitch(kind, H, k) {
    box(0, 0, 360, H, vg(0, H, '#0b1936', '#2762af', '#092540'));
    const y = { pen: 205, solo: 188, line: 192, duel: 201 }[kind];
    stadium(H - (420 - y) * k, kind === 'line' ? '#238fcb' : '#3270dc');
    camera(H, k);
    switch (kind) {
      case 'pen':
        circ(180, 232, 98, 12, null, '#ffffffaa', 2);
        line('#ffffffc0', 3, -100, 318, 460, 318);
        line('#ffffffc0', 3, 75, 232, -50, 399);
        line('#ffffffc0', 3, 285, 232, 410, 399);
        circ(180, 301, 17, 4, white);
        break;
      case 'solo':
        path([0, 318, 360, 256, 360, 260, 0, 327], white);
        line(white, 5, 0, 363, 234, 302, 360, 312);
        mesh(-64, 122, 118, 232, 18, '#cfefff80');
        line(ink, 17, 56, 342, 36, 117, -75, 111);
        line(white, 11, 56, 342, 36, 117, -75, 111);
        line('#b0e1fc', 3, 52, 342, 32, 118);
        break;
      case 'line':
        post(y);
        break;
      case 'duel':
        mesh(323, 143, 141, 125, 14);
        line(white, 8, 325, 267, 322, 143, 463, 129);
        path([99, 231, 324, 268, 360, 270, 360, 276, 88, 235, 0, 265, 0, 260], '#ffffffcf');
        path([0, 375, 360, 299, 360, 306, 0, 387], '#ffffffb5');
        break;
    }
  }
  function shadow(u, v, w) {
    circ(u, v, w, w * 0.14, '#06203c6b');
  }
  function football(x, y, z, angle, floor) {
    if (floor) shadow(x, floor, z * 1.25);
    ball(x, y, z, angle);
  }
  function turf(u, v, k, d = 1) {
    if (k <= 0) return;
    at(
      u,
      v,
      d * k,
      0,
      () => {
        for (let i = 0; i < 15; i++) {
          let x = i * 7,
            h = s(i * 34) * 13;
          path([x, h, x + 22 + (i % 5) * 5, h - 8 - (i % 3) * 5, x + 14, h], i % 3 ? '#acff938c' : '#ffffffae');
        }
      },
      k,
    );
  }
  function attack(foe, x, y, k, t, run, kick = 0, lean = 0, turn = 1.2) {
    const step = t * tau,
      sw = s(step) * run;
    shadow(x, y + 143 * k, 59 * k);
    fig(
      foe,
      x,
      y,
      k,
      {
        turn,
        face: 'firm',
        arms: [
          [
            [60, -18 - 14 * sw, -3],
            [88, 0 - 23 * sw, -8],
          ],
          [
            [59, -31 + 22 * sw, 0],
            [82, -27 + 24 * sw, 4],
          ],
        ],
        legs: {
          k: 1,
          d: 1,
          feet: [
            [-32 - 10 * sw, 90, -32 - 20 * sw, 136 - 22 * Math.max(0, sw)],
            [
              19 + 11 * sw,
              96 - 24 * kick,
              44 + 17 * sw + (turn < 1 ? -102 : 24) * kick,
              114 + 21 * Math.min(0, sw) - 24 * kick,
            ],
          ],
        },
      },
      lean,
    );
  }
  function netShock(x, y, p) {
    const z = clamp(p),
      shock = s(18 * z) * (1 - z) * 25;
    q.save();
    q.globalAlpha = clamp(p * 6) * 0.86;
    for (let d of [1, -1])
      for (let i = -16; i <= 16; i++) {
        const h = i * 29;
        q.beginPath();
        for (let j = -15; j <= 15; j++) {
          const u = j * 29,
            v = h + d * u * 0.65,
            stretch = 1 + (shock / 70 - 0.35) * Math.exp(-(u * u + v * v) / 8500);
          q.lineTo(x + u * stretch, y + v * stretch);
        }
        edge('#ffffffa8', 2.4);
      }
    q.restore();
  }
  // The ball stretches the net where it lands.
  function bulge(x, y, p, dir = 1) {
    if (p <= 0) return;
    const pull = 17 * s(pi * clamp(p * 1.6) * 0.5) + 5 * s(20 * p) * (1 - clamp(p));
    q.save();
    q.globalAlpha = clamp(p * 6) * 0.9;
    for (const flat of [0, 1])
      for (let i = -3; i <= 3; i++) {
        q.beginPath();
        for (let j = -12; j <= 12; j++) {
          const u = (flat ? j * 4 : i * 15),
            v = (flat ? i * 15 : j * 4),
            w = Math.exp(-(u * u + v * v) / 620);
          q.lineTo(x + u + dir * pull * w, y + v + pull * 0.3 * w);
        }
        edge('#f2fbffc8', 1.8);
      }
    q.restore();
    sparks(x, y, Math.max(0, 1 - p * 2.4) * 0.8, white);
  }
  function penalty(who, foe, t, p, { pick = 1, side = 1, ok }) {
    const shoot = clamp(p / 0.29),
      flight = clamp((p - 0.27) / 0.32),
      dive = ease((p - 0.3) / 0.32),
      settle = ease((p - 0.62) / 0.33);
    const breath = s(3 * t) * 2 * (1 - shoot);
    attack(
      foe,
      143 + 14 * shoot,
      161 + breath + 22 * shoot,
      0.77 + 0.07 * shoot,
      t * 0.6,
      0.08,
      shoot,
      0.07 + 0.08 * shoot,
      1.04,
    );
    const bx = 180 + (side - 1) * 106 * flight + 0.55 * s(t * 9) * (1 - shoot),
      by = 278 - 77 * flight - 31 * s(pi * flight) + settle * (ok ? 44 : 18);
    const radius = 22 + flight * flight * (ok ? 24 : 40);
    const catchX = 180 + (pick - 1) * 106;
    if (!ok && p > 0.57) netShock(bx, by, (p - 0.57) / 0.43);
    if (!ok || p < 0.53) football(bx, by, radius, flight * 8 + 0.08, 302 + flight * 36);
    for (const d of [-1, 1]) {
      const u = mix(180 + d * 122, catchX + d * 42, dive),
        v = mix(344 + breath, ok ? 216 : 243, dive) + settle * (ok ? 42 : 77);
      const a = -d * (0.29 + 0.48 * dive) + (pick - 1) * dive * 0.24;
      at(u, v, 1, a, () => {
        box(-29, 27, 58, 287, who.kit.colors[0], 14, ink, 6);
        box(-25, 68, 50, 12, who.kit.colors[1], 1);
      });
      glove(u, v, 1.02, -d, a);
    }
    if (ok && p >= 0.53) ball(bx, by, radius, flight * 8 + 0.08);
    if (ok) sparks(bx, by + 36, Math.max(0, 1 - Math.abs(p - 0.59) * 12) * 0.75, mint);
  }
  function solo(who, foe, t, p, { pick = 0, ok }) {
    const charge = ease(p / 0.48),
      jump = ease((p - 0.28) / 0.27),
      after = clamp((p - 0.53) / 0.47);
    const reach = [180, 92, 193][pick],
      cy = [258, 279, 293][pick];
    const x = mix(120, reach, charge),
      y = mix(246, cy, jump) + s(t * 3) * 2 * (1 - charge);
    const run = clamp(p * 9) * (1 - after);
    const ax = 274 - 54 * charge + 55 * after,
      ay = 157 + 20 * charge + 22 * after;
    attack(foe, ax, ay, 0.74 + 0.1 * charge, t * 1.64, 0.18 + 0.78 * run, clamp((p - 0.21) * 5), -0.13, 0.84);
    const dive = pick === 2 ? jump : 0,
      lunge = pick === 0 ? jump : 0;
    shadow(x, 351 - 29 * lunge, 74);
    const arm = [
      [57, -12 - 13 * lunge, -4],
      [86, -32 - 26 * lunge, -5],
    ];
    const arm2 = [
      [61, -25, -7],
      [86, -33 + 54 * jump - 60 * lunge, -6],
    ];
    fig(
      who,
      x,
      y,
      0.79 - 0.09 * lunge,
      {
        turn: 0.16 + 0.12 * jump,
        arms: [arm, arm2],
        legs: {
          k: 1,
          d: 1,
          feet: [
            [-27, 86, -44 - lunge * 9, 124 - 15 * lunge],
            [37, 83, 52, 128 - 15 * jump],
          ],
        },
      },
      0.08 + 1.04 * dive + 0.18 * lunge,
    );
    if (dive) turf(x - 118, 341, dive);
    const fly = clamp((p - 0.25) / 0.28),
      endX = ok ? [218, 148, 253][pick] : [179, 130, 198][pick];
    const endY = ok ? [225, 286, 278][pick] : [144, 179, 156][pick];
    let bx = mix(244 - 19 * charge, endX, fly),
      by = mix(274 + 14 * charge, endY, fly) - 19 * s(fly * pi);
    if (after) {
      if (ok) {
        bx = mix(endX, 331, after);
        by = mix(endY, 287, after) - 99 * s(pi * after);
      } else {
        const hit = clamp(after / 0.5),
          drop = ease((after - 0.62) / 0.38);
        bx = mix(endX, 15, hit);
        by = mix(endY, 214, hit) - 26 * s(hit * pi) + 86 * drop;
        bulge(13, 214, (after - 0.5) / 0.5, -1);
      }
    }
    if (ok) sparks(endX, endY, Math.max(0, 1 - Math.abs(p - 0.53) * 11), mint);
    football(bx, by, 14 + 5 * fly, 8 * p + t * 0.13, 310 + 14 * after);
    // The near post stays in front of a ball that is already in the goal.
    if (!ok && after > 0.3) {
      line(ink, 17, 56, 342, 36, 117);
      line(white, 11, 56, 342, 36, 117);
    }
  }
  function clearance(who, t, p, { ok, perfect }) {
    const slide = ease((p - (ok ? 0 : 0.22)) / 0.52),
      roll = clamp(p / 0.46),
      out = clamp((p - 0.46) / 0.54);
    const wait = s(1.7 * t) * (1 - slide);
    const u = 193 + 32 * (1 - slide) + wait * 4,
      v = 258 + wait * 2;
    turf(u + 7, v + 44, 0.6 + 0.5 * slide);
    kicking(who, u, v, 0.99);
    const target = ok ? 80 : 287;
    let x = mix(42 + wait * 10, target, roll),
      y = mix(306 + wait * 2, ok ? 282 : 263, roll),
      z = 24 - 3 * roll;
    if (out > 0) {
      if (ok) {
        x = mix(target, perfect ? 244 : 35, ease(out));
        y = mix(282, perfect ? 129 : 214, out) - (perfect ? 74 : 61) * s(pi * out);
        z *= 1 - (perfect ? 0.84 : 0.43) * out;
      } else {
        x = mix(287, 338, ease(out * 2));
        y = mix(263, 246, ease(out * 2)) + 34 * ease((out - 0.55) / 0.45);
        z *= 1 - 0.28 * ease(out * 2);
        bulge(340, 244, (out - 0.3) / 0.7);
      }
    }
    if (p < 0.48) streaks(x, y, 0.47);
    const burst = Math.max(0, 1 - Math.abs(p - 0.46) * 9);
    sparks(target + 16, ok ? 281 : 263, burst * (perfect ? 1.67 : ok ? 1 : 0.53), ok ? gold : white);
    if (perfect && out > 0 && out < 0.9) line('#ffee8599', 4, x, y, x - 12, y + 30);
    football(x, y, z, (ok ? -1 : 1) * out * 9 + roll * 4 + wait * 0.52, y > 250 ? y + z : 0);
    if (ok && perfect && out > 0.88) star(x, y, 10 * ease((out - 0.88) / 0.12));
  }
  function duel(who, foe, t, p, { pick = 0, ok }) {
    const charge = clamp(p / 0.47),
      contact = ease((p - 0.14) / 0.35),
      pass = clamp((p - 0.47) / 0.53);
    const run = clamp(0.17 + charge - pass),
      step = t * 1.45;
    const ax = 81 + 61 * charge + (ok ? -34 : 136) * pass,
      ay = 196 + 16 * charge + (ok ? -16 : 6) * pass;
    const dx = 248 - [44, 52, 35][pick] * contact + pass * (ok ? 19 : 2),
      dy = 201 + 17 * contact;
    const kick = !ok ? ease((pass - 0.38) / 0.3) : 0;
    const drawFoe = () => attack(foe, ax, ay, 0.8, step, run, kick, 0.1 + 0.11 * run - (ok ? 0.24 : 0) * pass, 1.23);
    if (ok || pass < 0.16) drawFoe();
    if (pick === 0) {
      const tilt = 0.1 + 1.03 * contact;
      turf(dx, 325, contact * 0.94);
      shadow(dx, 333, 77);
      fig(
        who,
        dx + 18 * contact,
        dy + 58 * contact,
        0.78,
        {
          turn: 0.83,
          face: 'firm',
          arms: [
            [
              [64, -50, -6],
              [101, -39, -9],
            ],
            low,
          ],
          legs: {
            k: 1,
            d: 1,
            feet: [
              [22, 76, 15, 113],
              [-14, 91, -8, 125],
            ],
          },
        },
        tilt,
      );
    } else {
      shadow(dx, 333, 55);
      const block = [
          [58, -17, -8],
          [74, -4, -12],
        ],
        brace = [
          [39, -6, -12],
          [24, 17, -20],
        ];
      fig(
        who,
        dx,
        dy,
        0.8,
        {
          turn: 0.79,
          face: 'firm',
          arms: pick === 1 ? [brace, low] : [block, block],
          legs: {
            k: 1,
            d: 1,
            feet: [
              [-22, 92, -42, 132],
              [33, 90, 42, 132],
            ],
          },
        },
        pick === 1 ? -0.07 * contact : -0.08,
      );
    }
    if (!ok && pass >= 0.16) drawFoe();
    const target = [153, 170, 181][pick],
      shot = clamp((pass - 0.42) / 0.58);
    let bx = mix(131, target, charge),
      by = 311 + 8 * charge;
    if (ok) {
      bx = mix(target, 69, pass);
      by = mix(319, 339, pass) - 92 * s(pi * pass);
      sparks(target, 315, Math.max(0, 1 - Math.abs(p - 0.47) * 12), mint);
    } else {
      const fly = clamp(shot / 0.5),
        drop = ease((shot - 0.6) / 0.4);
      bx = mix(target, 271, clamp(pass / 0.42)) + 76 * fly;
      by = 319 - 108 * fly - 12 * s(pi * fly) + 9 * s(pi * clamp(pass / 0.42)) + 52 * drop;
      bulge(347, 211, (shot - 0.5) / 0.5);
    }
    football(bx, by, 16 - 8 * shot, p * 13 + t * 0.4, by > 290 ? by + 16 : 0);
  }
  function makeMoment(kind, d, H, density) {
    const who = player(d.who, d.colors, 1),
      foe = player(d.foe, ['#ff4659', '#ffe9c3'], 7);
    const k = Math.max(0.6, Math.min(1, (H - 116) / 335));
    const [bg, ctx] = layer(360, H, density);
    paint(ctx, seeded('era|' + kind), () => pitch(kind, H, k));
    const rand = seeded('błyski|' + kind),
      lights = Array.from({ length: 10 }, () => [rand() * 360, rand() * 76, rand() * tau]);
    return (t, p, result) => {
      q.drawImage(bg, 0, 0, 360, H);
      camera(H, k);
      for (const [x, y, a] of lights) star(x, y + (kind === 'pen' ? 93 : 81), Math.max(0, 4 * s(3 * t + a)));
      switch (kind) {
        case 'pen':
          penalty(who, foe, t, p, result);
          break;
        case 'solo':
          solo(who, foe, t, p, result);
          break;
        case 'line':
          clearance(who, t, p, result);
          break;
        case 'duel':
          duel(who, foe, t, p, result);
          break;
      }
      box(-150, 370, 660, 50, vg(370, 420, navy + '00', navy));
    };
  }
  function moment(canvas, kind, d = {}) {
    const idle = { show: () => Promise.resolve(), stop() {} };
    if (typeof canvas?.getContext !== 'function' || typeof requestAnimationFrame !== 'function') return idle;
    const ctx = canvas.getContext('2d');
    if (!ctx) return idle;
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let frame,
      w,
      h,
      ratio,
      raf,
      timeout,
      finish,
      promise,
      result,
      start,
      stopped = false;
    const born = performance.now();
    function stop() {
      stopped = true;
      clearTimeout(timeout);
      if (raf != null) globalThis.cancelAnimationFrame?.(raf);
      frame = null;
      finish?.();
      finish = null;
    }
    function tick(now) {
      if (stopped || !canvas.isConnected) {
        stop();
        return;
      }
      const width = canvas.clientWidth,
        height = canvas.clientHeight,
        scale = Math.min(globalThis.devicePixelRatio || 1, 2);
      const p = result ? (still ? 1 : clamp((now - start) / duration)) : 0;
      if (width && height) {
        if (width !== w || height !== h || scale !== ratio) {
          w = width;
          h = height;
          ratio = scale;
          canvas.width = Math.round(width * scale);
          canvas.height = Math.round(height * scale);
          const density = canvas.width / 360;
          ctx.setTransform(density, 0, 0, density, 0, 0);
          frame = makeMoment(kind, d, canvas.height / density, density);
        }
        paint(ctx, seeded('wślizg'), () => frame((now - born) / 1000, p, result || {}));
      }
      if (still) return;
      if (p >= 1) stop();
      else raf = requestAnimationFrame(tick);
    }
    function show(outcome = {}) {
      if (promise) return promise;
      if (stopped || !canvas.isConnected) {
        stop();
        return Promise.resolve();
      }
      result = outcome;
      start = performance.now();
      promise = new Promise((done) => {
        finish = done;
      });
      // A hidden tab may suspend animation frames while the caller waits.
      timeout = setTimeout(stop, still ? 500 : duration + 220);
      if (still) tick(start);
      return promise;
    }
    tick(born);
    return { show, stop };
  }
  return { themes, register, moment, stickers };
})();
