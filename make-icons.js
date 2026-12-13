// Generuje ikony PWA (PNG) bez zewnętrznych bibliotek: node make-icons.js
const fs = require('fs'), zlib = require('zlib'), path = require('path');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const mix = (a, b, t) => a + (b - a) * t;
function pentagon(cx, cy, r, rot) { const p = []; for (let i = 0; i < 5; i++) { const a = rot + i * 2 * Math.PI / 5; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; }

function draw(S, maskable) {
  const px = Buffer.alloc(S * S * 4), SS = 3; // supersampling
  const c = S / 2, ballR = S * (maskable ? 0.30 : 0.36);
  const pents = [pentagon(c, c, ballR * 0.36, -Math.PI / 2)];
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; pents.push(pentagon(c + Math.cos(a) * ballR * 0.92, c + Math.sin(a) * ballR * 0.92, ballR * 0.30, a + Math.PI)); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let R = 0, G = 0, B = 0, A = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const X = x + (sx + .5) / SS, Y = y + (sy + .5) / SS;
      // tło: zaokrąglony kwadrat (albo pełny dla maskable), gradient boiska
      const rr = maskable ? 0 : S * 0.22, inset = 0;
      const qx = Math.max(Math.abs(X - c) - (c - rr - inset), 0), qy = Math.max(Math.abs(Y - c) - (c - rr - inset), 0);
      if (!maskable && Math.hypot(qx, qy) > rr) continue;
      const t = Y / S, stripe = Math.floor(Y / (S / 8)) % 2 ? 0.06 : 0;
      let r = mix(20, 6, t) + stripe * 255 * .15, g = mix(120, 50, t) + stripe * 255 * .35, b = mix(70, 30, t) + stripe * 255 * .15;
      const d = Math.hypot(X - c, Y - c);
      // złota obwódka piłki
      if (d < ballR * 1.10) { r = 255; g = 205; b = 80; }
      if (d < ballR) {
        // piłka: biała z cieniem
        const sh = Math.max(0, (X - c + Y - c) / (ballR * 2.4));
        r = g = b = 250 - sh * 70;
        if (pents.some(p => inPoly(X, Y, p))) { r = g = b = 28 + sh * 10; }
      }
      R += r; G += g; B += b; A += 255;
    }
    const n = SS * SS, i = (y * S + x) * 4;
    if (A) { px[i] = R / (A / 255); px[i + 1] = G / (A / 255); px[i + 2] = B / (A / 255); }
    px[i + 3] = A / n;
  }
  return png(S, S, px);
}
const out = path.join(__dirname, 'icons'); fs.mkdirSync(out, { recursive: true });
for (const s of [192, 512]) { fs.writeFileSync(path.join(out, `icon-${s}.png`), draw(s, false)); fs.writeFileSync(path.join(out, `icon-maskable-${s}.png`), draw(s, true)); }
fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), draw(180, true));
console.log('ikony gotowe');
