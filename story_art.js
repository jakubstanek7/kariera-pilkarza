// Skrót sezonu. Dekoracje powstają raz, tekst strony należy do HTML.
const STORY_ART = (() => {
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
    ease = (v) => 1 - (1 - clamp(v)) ** 3;
  const fold = [
      [50, 2, -12],
      [-12, -11, -30],
    ],
    low = [
      [53, -10, -6],
      [47, 21, -4],
    ],
    flex = [
      [68, -14, -8],
      [74, -65, -10],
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
  function stadium(y, col = '#1686aa', field = true, lamps = 2, empty = false) {
    let p = y - 119;
    glow(180, p, 245, col + 'ba');
    for (let d of lamps === 2 ? [-1, 1] : []) {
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
      for (let i = 0; !empty && i < 650; i++) {
        let x = r() * 360,
          z = v + 9 - 25 * ((x - 180) / 180) ** 2 + r() * 40;
        box(x, z, r() * 3 + 1, r() * 4 + 1, [col, col, '#365067', '#070e22', '#ddf1ff99', '#437186'][i % 6], 1);
      }
      draw('M-10 ' + (v - 19) + ' Q180 ' + (v + 31) + ' 370 ' + (v - 19), null, j ? col : '#d6faff', 3);
    }
    for (let d of lamps === 2 ? [-1, 1] : lamps ? [1] : [])
      at(180 + d * 139, p - 32, 1, -d * 0.14, () => {
        box(-47, -11, 94, 23, '#0b1c34', 3);
        for (let i = -5; i <= 5; i++) for (let j of [-4, 4]) box(i * 8 - 3, j - 3, 6, 6, white, 1);
        glow(0, 0, 76, '#adfaff99');
        glow(0, 0, 43, '#ffffffac');
      });
    for (let i = 0; !empty && i < 12; i++) star(r() * 360, p + 10 + r() * 88, r() * 5 + 2);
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
  function fade(y, b, end = navy) {
    box(0, y, 360, b - y, vg(y, b, end + '00', end));
    box(0, b, 360, 2, end);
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

  function scarf(x, y, w, label, [team, trim], a = 0) {
    at(x, y, w / 300, a, () => {
      for (let d of [-1, 1])
        at(
          d * 126,
          8,
          d,
          0,
          () => {
            box(-11, -15, 33, 78, ink, 3);
            box(-8, -12, 27, 73, team);
            for (let i = 0; i < 3; i++) box(-8, 25 + i * 12, 27, 5, white);
            for (let i = 0; i < 6; i++) line(trim, 3, i * 4.8 - 7, 61, i * 4.8 - 7, 68);
          },
          1,
        );
      box(-150, -25, 300, 50, ink, 6);
      box(-147, -22, 294, 44, mixHex(team, ink, 0.42), 4);
      for (let t of [-1, 1]) {
        box(-146, t * 18 - 1, 292, 2, trim);
        for (let j of [114, 133]) box(t * j - 4, -22, 8, 44, white);
      }
      txt(label, 0, -1, 24, white, 207, 'center', 900, 2);
    });
  }

  function ribbon(t, x, y, w, bg, fg = ink) {
    at(x, y, 1, -0.035, () => {
      path([-w / 2, -14, w / 2, -14, w / 2 - 6, 14, -w / 2 - 6, 14], bg);
      txt(t, -2, -1, 14, fg, w - 15);
    });
  }

  const skies = {
    promo: ['#092448', '#0d989c', '#02db9a'],
    rel: ['#071322', '#435b76', '#7aacc8'],
    record: ['#4b162b', '#ef7121', '#fa9347'],
    form: ['#321142', '#dc3840', '#ff7843'],
    trophy: ['#161345', '#6d38d5', '#9984ff'],
    award: ['#170f28', '#621845', '#ffd55e'],
    statue: ['#243756', '#e78051', '#de7748'],
    dance: ['#040924', '#18324e', '#638ecc'],
    saved: ['#733a74', '#ff9965', '#ffbd5b'],
    fee: ['#0b1c42', '#135a88', '#39d0fc'],
    mur: ['#073e43', '#0e2440', '#36ffcc'],
    end: ['#0b3542', '#067e6d', '#01c998'],
  };
  const kinds = Object.keys(skies),
    running = new WeakMap();
  function fans(y, colors) {
    for (let i = 0; i < 35; i++) {
      const u = i * 12 - 18,
        v = y + r() * 25;
      at(u, v, 0.62 + r() * 0.46, r() * 0.3 - 0.15, () => {
        for (const d of [-1, 1]) {
          const h = -18 - r() * 30;
          line(ink, 7, 0, 9, d * 14, h);
          circ(d * 14, h, 4, 5, ink);
        }
        circ(0, -4, 9, 10, ink);
        box(-12, 5, 24, 80, ink, 6);
        if (i % 3 === 0) line(colors[i % 2], 4, -9, 4, 9, 4, 10, 22);
      });
    }
  }
  function podium(u, y, w, col) {
    at(u, y, 1, 0, () => {
      box(-w * 0.5, 0, w, 100, grad(-w * 0.5, 0, w * 0.5, 0, '#1c2033', '#535472', '#141526'), 4, ink, 3);
      box(-w * 0.56, -6, w * 1.12, 12, vg(-6, 6, white, col, '#6b4030'), 3, ink, 3);
      box(-w * 0.3, 16, w * 0.6, 26, grad(-45, 0, 45, 0, col, '#fff5b4', col), 3, ink, 2);
      star(0, 29, 11, ink, 5, 0.5);
    });
  }
  function spotlight(u, v, w, col) {
    path([u - 18, -20, u + 18, -20, u + w, v, u - w, v], vg(0, v, col + '08', col + '54'));
    circ(u, v, w, 14, col + '45', col + '77', 1.5);
    glow(u, v, w, col + '55');
  }
  function backdrop(kind, H, k, colors) {
    const [top, mid, accent] = skies[kind],
      cy = H - 220 * k,
      ground = H - 118 * k;
    box(0, 0, 360, H, vg(0, H, top, mid, navy));
    if (['record', 'trophy', 'mur', 'saved', 'form'].includes(kind)) rays(180, cy, 26, accent + '30');
    if (kind === 'end')
      for (let j = -5; j < 10; j++)
        path([j * 75, 0, j * 75 + 39, 0, j * 75 - 180, 700, j * 75 - 230, 700], '#03183838');
    glow(180, cy, 230, accent + 'ae');
    if (kind === 'award') {
      for (let i = 0; i < 16; i++)
        box(i * 24, 0, 24, H, grad(i * 24, 0, i * 24 + 24, 0, '#320d29', '#9d2851', '#3c112e'));
      for (const d of [-1, 1]) {
        const u = 180 + d * 148;
        path(
          [u - 20, 25, u + 20, 25, 180 + d * 3, ground + 50, 180 - d * 125, ground + 50],
          vg(0, ground, '#fffba633', '#fff9d079'),
        );
        for (let j = 0; j < 12; j++) circ(u + d * 13, H - 375 + 28 * j, 4, 4, '#fff4ac');
      }
      box(0, ground, 360, 240, vg(ground, H, '#481c40', '#17132f'));
      glow(116, cy, 147, '#ffb326bd');
      circ(180, H - 72 * k, 194, 41, '#84203a', gold, 4);
    } else if (kind === 'mur') {
      wall(H - 198 * k, 8);
      box(0, H - 198 * k, 360, 198 * k, vg(H - 198 * k, H, '#11395129', '#091729'));
    } else {
      if (kind === 'saved' || kind === 'statue') {
        glow(232, ground - 149, 176, '#ffdf76');
        circ(232, ground - 149, 55, 55, '#fff4bd');
        rays(232, ground - 149, 17, '#fff5ad32');
        for (let i = 0; i < 26; i++) circ(r() * 360, ground - 153 - r() * 68, r() * 50, 2 + r() * 4, '#fff4cc40');
      }
      stadium(
        ground,
        accent,
        true,
        kind === 'rel' ? 1 : kind === 'dance' || kind === 'saved' ? 0 : 2,
        kind === 'dance',
      );
      if (kind === 'saved') fans(ground + 18, colors);
      if (kind === 'rel' || kind === 'dance') {
        box(0, 0, 360, H, vg(0, H, '#07162c38', kind === 'dance' ? '#040a20f5' : '#091729b3'));
        if (kind === 'dance') {
          spotlight(180, H - 75 * k, 112, '#bdffff');
          circ(180, H - 75 * k, 142, 24, null, '#ffffff3d', 2);
        } else {
          path(
            [293, ground - 158, 341, ground - 145, 195, H - 63, 12, H - 63],
            vg(ground - 145, H, '#d7faff81', '#fcd59815'),
          );
          glow(318, ground - 150, 77, '#fff9ccbd');
          for (let i = 0; i < 98; i++) circ(r() * 360, ground + r() * 115, r() * 18, 1, '#dbedff29');
        }
      }
    }
    specks(360, H * 0.56, 85, ['#fff4c788', '#ffffff44'], 55);
    box(0, 0, 360, 93, vg(0, 93, '#040c22ac', '#040c2200'));
  }
  function makeScene(kind, d, H, density) {
    const who = player(d.who, d.colors),
      colors = d.colors || who.kit.colors,
      club = (d.club || who.club || 'NASZ KLUB').toUpperCase();
    const mates = [0, 1].map((i) => player(d.mates?.[i], colors, i ? 2 : 5)),
      rain = kind === 'rel' || (kind === 'saved' && d.sad);
    const k = Math.max(0.56, Math.min(1.09, (H - (kind === 'end' ? 160 : 110)) / 337)),
      ratio = Math.min(2, density * k);
    const seed = 'skrót|' + kind + '|' + club,
      rand = seeded(seed);
    function picture(w, h, fn, scale = ratio) {
      const [img, ctx] = layer(w, h, scale);
      paint(ctx, rand, fn);
      return img;
    }
    const bg = picture(360, H, () => backdrop(rain ? 'rel' : kind, H, k, colors), density);
    const palette =
      kind === 'record' || kind === 'award' ? [gold, '#ff9944', '#fff4ba'] : [...colors, white, gold, mint];
    const pieces = Array.from({ length: rain ? 100 : 62 }, (_, i) => [
      rand() * 360,
      rand() * 460,
      0.32 + rand() * 0.78,
      rand() * tau,
      palette[i % palette.length],
    ]);
    const bursts =
      kind === 'promo'
        ? ['#4cffe5', '#ffee83', '#ffffff'].map((col) => picture(210, 210, () => fire(105, 105, 92, col)))
        : null;
    const cup = kind === 'trophy' ? heldCup('cup') : null;
    const stand =
      kind === 'statue'
        ? picture(270, 300, () => {
            fig(
              who,
              135,
              141,
              1.02,
              {
                arms: [
                  [
                    [54, -71, -4],
                    [48, -114, -8],
                  ],
                  low,
                ],
                fingers: [1, null],
                face: 'firm',
                legs: {
                  k: 1,
                  d: 1,
                  feet: [
                    [-32, 92, -51, 132],
                    [26, 93, 40, 132],
                  ],
                },
              },
              0.045,
            );
            // Recast the player's silhouette in bronze, retaining the dark outlines.
            const data = q.getImageData(0, 0, q.canvas.width, q.canvas.height),
              p = data.data;
            for (let i = 0; i < p.length; i += 4)
              if (p[i + 3]) {
                const l = (p[i] * 0.32 + p[i + 1] * 0.54 + p[i + 2] * 0.14) / 255;
                const t = l < 0.09 ? 0.03 : 0.26 + 0.64 * l + 0.1 * s((((i / 4) % data.width) * 16) / data.width);
                p[i] = 31 + 237 * t;
                p[i + 1] = 15 + 163 * t * t + 45 * t;
                p[i + 2] = 20 + 97 * t * t;
              }
            q.putImageData(data, 0, 0);
            q.globalCompositeOperation = 'source-atop';
            box(0, 0, 270, 300, grad(30, 0, 230, 90, '#3e252a66', '#ffcd8055', '#fedda40a', '#341d2a75'));
            q.globalCompositeOperation = 'source-over';
            drawBall(q, 102, 265, 18, true);
          })
        : null;
    const crowd = stand ? picture(360, 90, () => fans(38, colors)) : null;
    const gala =
      kind === 'award'
        ? picture(220, 288, () => {
            podium(110, 193, 104, gold);
            at(110, 188, 1, 0, () => {
              const metal = grad(-42, 0, 45, 0, '#a24a08', '#ffe285', '#fffaca', '#f5a914', '#8e360d');
              draw('M-34 -11 Q-4 -46 -36 -99 Q-9 -85 0 -61 Q32 -92 30 -126 Q55 -64 23 -42 L31 -11Z', metal, ink, 4);
              drawBall(q, -5, -112, 41, true);
              box(-42, -17, 84, 17, metal, 4, ink, 4);
            });
          })
        : null;
    const count = Math.max(1, Math.min(100, parseInt(d.value, 10) || 5));
    const rows = Math.ceil(count / 6),
      cols = Math.ceil(count / rows),
      bw = Math.min(110, Math.min(348, 354 / k) / cols),
      bh = Math.min(47, 76 / rows);
    const block =
      kind === 'mur' ? picture(bw, bh, () => brick(1, 1, bw - 2, bh - 2, true, '#339582', '#adffce')) : null;
    function particles(t) {
      for (const [u, v, z, a, col] of pieces) {
        const y = ((v + t * (rain ? 390 * z : 24 + 19 * z)) % 460) - 20;
        const x = ((u + (rain ? -y * 0.24 : 14 * s(t + a)) + 410) % 410) - 25;
        if (rain) {
          line('#b9deff6c', z, x, y, x - 4 * z, y + 16 * z);
          continue;
        }
        if (x > 135 && x < 225 && y > 109 && y < 244) continue;
        if (kind === 'dance' || kind === 'statue' || kind === 'award') {
          if (y < 337) star(x, y, (2 + s(t * 2 + a)) * z, '#fff6caac');
        } else
          at(
            x,
            y,
            z,
            a + t * 2,
            () => {
              q.fillStyle = col;
              q.fillRect(-2, -4, 4, 8);
              q.fillStyle = '#ffffff70';
              q.fillRect(-2, -4, 4, 2);
            },
            z * (0.2 + 0.8 * Math.abs(c(a + t * 3))),
          );
      }
    }
    return function frame(t) {
      q.drawImage(bg, 0, 0, 360, H);
      const a = ease(t / 1.1),
        b = ease((t - 0.18) / 1.44),
        rise = 45 * (1 - a),
        breath = s(2.6 * t) * 2.1;
      q.save();
      q.translate(180, H);
      q.scale(k, k);
      q.translate(-180, -420);
      if (bursts)
        bursts.forEach((img, i) => {
          const p = (Math.max(0, t - i * 0.3) % 3.8) / 3.8;
          at([49, 307, 195][i], [140, 106, 144][i], 0.2 + 0.83 * ease(p * 3), 0, () => {
            q.globalAlpha = clamp(p * 12) * (0.76 + 0.24 * c(p * tau));
            q.drawImage(img, -105, -105, 210, 210);
          });
        });
      switch (kind) {
        case 'promo': {
          const y = 320 + rise + breath - 10 * s(t * 9) * (1 - b);
          for (const i of [0, 1])
            fig(
              mates[i],
              i ? 307 : 53,
              y - 26,
              1.32,
              { turn: i ? 0.97 : 1.04, cheer: 1, face: 'shout' },
              i ? 0.1 : -0.1,
            );
          fig(who, 180, y, 1.72, { cheer: 1, face: 'shout' });
          scarf(180, y - 194, 298, club, colors, -0.043 + 0.016 * s(t * 2));
          break;
        }
        case 'rel':
          circ(160, 338, 95, 9, '#06162b84');
          fig(
            who,
            157,
            212,
            0.86,
            { turn: 0.83, sad: 1, nod: 0.83 + 0.09 * s(t * 2), face: 'calm', arms: [low, low] },
            -0.09,
          );
          at(243, 341, 0.54, -0.07, () => scarf(0, 0, 300, club, colors), 0.25);
          break;
        case 'record':
          at(180, 190, (0.68 + 0.32 * a + 0.04 * s(t * 6) * (1 - b)) * Math.min(1, 1 / k), 0, () => {
            head(String(d.value ?? ''), 0, 6, 229, '#803218', 321, 10);
            head(String(d.value ?? ''), 0, 0, 229, vg(-94, 92, '#fffcd7', '#ffdb52', '#ed7306'), 321, 7);
          });
          fig(who, 180, 343 + rise + breath, 1.76, {
            turn: 0.014,
            arms: [
              [
                [54, -71, -4],
                [48, -114, -8],
              ],
              flex,
            ],
            fingers: [1, null],
          });
          star(118, 90, 11 + 4 * s(t * 3));
          star(304, 210, 10 + 4 * c(t * 3));
          break;
        case 'form':
          at(0, 45 * (1 - a), 1, 0, () => {
            for (let i = 0; i < 13; i++) {
              const u = 61 + i * 18,
                y = 145 + 42 * s(i * 4 + t * 3) + Math.abs(i - 6) * 9;
              path(
                [u - 53, 330, u + 8, y + 65, u, y + 22, u + 27, y + 37, u + 45, y - 12, u + 35, 365],
                vg(y, 365, '#ffda5480', '#ff6f17', '#d9261300'),
              );
            }
            path(
              [
                38, 319, 204, 167, 241, 199, 305, 120, 280, 112, 333, 80, 329, 159, 321, 140, 246, 236, 205, 204, 64,
                351,
              ],
              lime,
              ink,
              4,
            );
            head(String(d.value ?? ''), 104, 150, 129, vg(-45, 44, '#ffffff', '#fff38a', gold), 165, 7);
          });
          fig(who, 192, 329 + rise + breath, 1.53, { arms: [flex, flex], face: 'shout' }, 0.06);
          break;
        case 'trophy': {
          const lift = ease((t - 0.15) / 1.54);
          fig(who, 180, 336 + breath, 1.39, {
            cup,
            lift,
            hold: 1 - lift,
            face: 'shout',
            cupSize: 73,
            cupAt: [0, -22 - 111 * lift, -35],
          });
          if (lift > 0.94) star(220, 113, 9 + 4 * c(t * 4));
          break;
        }
        case 'award':
          at(111, 273, 0.76 + 0.24 * a, 0, () => {
            q.drawImage(gala, -110, -193, 220, 288);
            star(-22, -143, 9 + 5 * c(4 * t));
          });
          fig(who, 249 + 34 * (1 - a), 217, 0.89, {
            turn: 0.91,
            face: 'smirk',
            nod: 0.06 * s(t * 2),
            arms: [
              low,
              [
                [42, -12, -12],
                [4, -23, -36],
              ],
            ],
          });
          break;
        case 'statue': {
          podium(180, 320, 174, '#cc9660');
          q.drawImage(stand, 64, 89, 232, 240);
          const p = clamp((t - 0.12) / 1.82),
            fall = p * p * (3 - 2 * p);
          at(
            180,
            77 + 251 * fall,
            1,
            0,
            () => {
              const silk = grad(
                -114,
                0,
                114,
                0,
                '#491330',
                '#dd2950',
                '#71143a',
                '#ef3d56',
                '#971531',
                '#ff5262',
                '#61143b',
              );
              draw('M-70 5 Q-40 -9 -6 6 T71 1 L114 250 Q87 276 40 256 T-59 258 Q-92 270 -114 250Z', silk, ink, 3);
              draw('M-111 243 Q-55 268 2 247 T109 245', null, gold, 5);
            },
            1 - 0.88 * fall,
          );
          q.drawImage(crowd, 0, 330, 360, 90);
          break;
        }
        case 'dance': {
          const step = t * 4.6,
            w = s(step),
            swing = 31 * w;
          circ(180, 344, 60, 8, '#061a3477');
          fig(
            who,
            180 + 14 * w,
            218 + 4 * c(2 * step),
            0.86,
            {
              turn: 1 + 0.16 * w,
              face: 'calm',
              arms: [
                [
                  [63, -25 + swing, -9],
                  [76, -60 + swing, -6],
                ],
                [
                  [63, -25 - swing, -9],
                  [76, -60 - swing, -6],
                ],
              ],
              legs: {
                k: 1,
                d: 1,
                feet: [
                  [-24 - 10 * w, 91, -37 - 14 * w, 134 - 25 * Math.max(0, w)],
                  [28 - 14 * w, 91, 36 - 14 * w, 134 + 25 * Math.min(0, w)],
                ],
              },
            },
            0.11 * w,
          );
          break;
        }
        case 'saved':
          if (rain) {
            const reach = 32 * (1 - a);
            for (const i of [0, 1]) {
              const arm = [
                [57, -9, -18],
                [78, 4, -35],
              ];
              fig(i ? mates[0] : who, i ? 271 + reach : 89 - reach, 214 + breath, 1.07, {
                turn: i ? 0.87 : 1.13,
                sad: 0.58,
                nod: 0.26,
                arms: i ? [low, arm] : [arm, low],
              });
            }
          } else {
            for (const i of [0, 1])
              fig(mates[i], i ? 296 : 64, 282 + rise, 1.31, {
                arms: i
                  ? [
                      low,
                      [
                        [42, -10, -6],
                        [27, 16, -24],
                      ],
                    ]
                  : [
                      [
                        [42, -10, -6],
                        [27, 16, -24],
                      ],
                      low,
                    ],
                face: 'shout',
              });
            fig(who, 180, 291 + breath + rise, 1.64, {
              face: 'smirk',
              arms: [
                [
                  [56, -12, -9],
                  [55, 14, -25],
                ],
                [
                  [56, -12, -9],
                  [55, 14, -25],
                ],
              ],
            });
            scarf(180, 307 + rise + breath, Math.min(337, 346 / k), club, colors, -0.04);
            shield(180, 348, 0.72, gold);
          }
          break;
        case 'fee': {
          const rot = pi * 2 * (1 - ease(t / 1.55));
          at(180, 151, 1, -0.04, () => {
            box(-150, -55, 300, 110, ink, 12, '#b3edff', 4);
            for (let i = -6; i <= 6; i++) for (let d of [-1, 1]) circ(i * 21, 45 * d, 2, 2, i % 2 ? mint : white);
            at(
              0,
              0,
              1,
              0,
              () => {
                box(-139, -35, 278, 70, vg(-35, 35, '#19395a', '#06172e'), 6);
                head(String(d.value ?? ''), 0, 0, 64, lime, 258);
                line('#071a3396', 2, -137, 0, 137, 0);
              },
              Math.max(0.025, Math.abs(c(rot))),
            );
          });
          fig(who, 195, 345 + rise + breath, 1.33, { turn: 0.83, nod: -0.55, arms: [low, flex] }, -0.14);
          break;
        }
        case 'mur': {
          for (const i of [0, 1])
            fig(mates[i], i ? 286 : 74, 293 + rise, 1.29, { arms: i ? [flex, low] : [low, flex] }, i ? 0.07 : -0.07);
          fig(who, 180, 276 + breath + rise, 1.8, { arms: [fold, fold], face: 'firm' });
          box(-72, 378, 504, 48, navy);
          for (let i = 0; i < count; i++) {
            const progress = ease((t - (i * 1.72) / count) / 0.42);
            if (!progress) break;
            const row = Math.floor(i / cols),
              n = Math.min(cols, count - row * cols);
            const u = 180 + ((i % cols) - n * 0.5) * bw,
              v = 378 - bh * (row + 1);
            q.drawImage(block, u, v - 104 * (1 - progress), bw, bh);
          }
          const pop = ease((t - 1.74) / 0.58);
          if (pop) shield(180, 378 - bh * rows, pop * 0.95);
          break;
        }
        case 'end':
          fig(who, 180, 307 + rise + breath, 1.96, { arms: [fold, fold], face: 'smirk' }, -0.04);
          if (d.text) ribbon(d.text, 180 + 320 * (1 - b), 331, 293, lime);
          break;
      }
      particles(t);
      q.restore();
      fade(H - 73, H - 1);
    };
  }
  function stage(canvas, kind, d = {}) {
    if (
      !kinds.includes(kind) ||
      typeof requestAnimationFrame !== 'function' ||
      typeof canvas?.getContext !== 'function'
    )
      return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const token = {};
    running.set(canvas, token);
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let start, frame, w, h, ratio;
    function tick(now) {
      if (!canvas.isConnected || running.get(canvas) !== token) return;
      const width = canvas.clientWidth,
        height = canvas.clientHeight,
        scale = Math.min(globalThis.devicePixelRatio || 1, 2);
      if (!width || !height) {
        if (!still) requestAnimationFrame(tick);
        return;
      }
      if (width !== w || height !== h || scale !== ratio) {
        w = width;
        h = height;
        ratio = scale;
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        const density = canvas.width / 360;
        ctx.setTransform(density, 0, 0, density, 0, 0);
        frame = makeScene(kind, d, canvas.height / density, density);
      }
      start ??= now;
      paint(ctx, null, () => frame(still ? 2.75 : (now - start) / 1000));
      if (!still) requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  return { kinds, stage };
})();
