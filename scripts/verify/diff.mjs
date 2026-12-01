// Figma PNG 와 브라우저 PNG 를 픽셀 단위로 비교. 외부 의존성 없음 (node:zlib).
// 사용: node scripts/verify/diff.mjs <figmaDir> <browserDir> <outDir>
import { inflateSync, deflateSync } from 'node:zlib';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [figmaDir, browserDir, outDir] = process.argv.slice(2).map((p) => resolve(p));
mkdirSync(outDir, { recursive: true });

function decodePng(buf) {
  let pos = 8, width, height, bitDepth, colorType, interlace;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (bitDepth !== 8 || interlace !== 0 || ![2, 6].includes(colorType)) {
    throw new Error(`unsupported PNG: depth ${bitDepth} type ${colorType} interlace ${interlace}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const out = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[i] = v & 255;
    }
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      out[o] = line[x * bpp]; out[o + 1] = line[x * bpp + 1]; out[o + 2] = line[x * bpp + 2];
      out[o + 3] = bpp === 4 ? line[x * bpp + 3] : 255;
    }
    prev = line;
  }
  return { width, height, data: out };
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function encodePng({ width, height, data }) {
  const chunk = (type, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(type), d]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) data.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const THRESHOLD = 40; // 채널 최대 차이 (안티앨리어싱/폰트 렌더링 노이즈 허용)
const TILE = 40;
const results = [];

for (const file of readdirSync(figmaDir).filter((f) => f.endsWith('.png'))) {
  const name = file.replace('.png', '');
  let A, B;
  try { A = decodePng(readFileSync(join(figmaDir, file))); B = decodePng(readFileSync(join(browserDir, `${name}.pc.png`))); }
  catch (e) { results.push({ screen: name, error: e.message }); continue; }
  const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
  const out = { width: w, height: h, data: Buffer.alloc(w * h * 4) };
  const tiles = new Map();
  let diff = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ia = (y * A.width + x) * 4, ib = (y * B.width + x) * 4, io = (y * w + x) * 4;
    const d = Math.max(Math.abs(A.data[ia] - B.data[ib]), Math.abs(A.data[ia + 1] - B.data[ib + 1]), Math.abs(A.data[ia + 2] - B.data[ib + 2]));
    const g = Math.round((A.data[ia] + A.data[ia + 1] + A.data[ia + 2]) / 3 * 0.35 + 165);
    if (d > THRESHOLD) {
      diff++;
      out.data[io] = 230; out.data[io + 1] = 30; out.data[io + 2] = 60; out.data[io + 3] = 255;
      const key = `${Math.floor(x / TILE) * TILE},${Math.floor(y / TILE) * TILE}`;
      tiles.set(key, (tiles.get(key) ?? 0) + 1);
    } else { out.data[io] = g; out.data[io + 1] = g; out.data[io + 2] = g; out.data[io + 3] = 255; }
  }
  writeFileSync(join(outDir, `${name}.diff.png`), encodePng(out));
  const hot = [...tiles.entries()].filter(([, n]) => n > TILE * TILE * 0.05).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${k}(${n})`);
  results.push({ screen: name, size: `${B.width}x${B.height}`, mismatchPct: +(diff / (w * h) * 100).toFixed(2), hotTiles: hot.join(' ') });
}
writeFileSync(join(outDir, 'diff-results.json'), JSON.stringify(results, null, 2));
console.table(results.map(({ hotTiles, ...r }) => r));
for (const r of results) if (r.hotTiles) console.log(r.screen, '→', r.hotTiles);
