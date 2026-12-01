// 같은 영역을 Figma(위) / 브라우저(아래)로 잘라 확대 비교 이미지를 만든다.
// 사용: node scripts/verify/crop.mjs <screen> <x> <y> <w> <h> [scale] [outDir]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { decodePng, encodePng } from './png.mjs';

const [screen, xs, ys, ws, hs, ss = '2', outArg = 'docs/verification/crops'] = process.argv.slice(2);
const [x0, y0, w, h, s] = [xs, ys, ws, hs, ss].map(Number);
const root = resolve('docs/verification');
const A = decodePng(readFileSync(join(root, 'figma', `${screen}.png`)));
const B = decodePng(readFileSync(join(root, 'browser', `${screen}.pc.png`)));
const gap = 6;
const W = w * s, H = h * s * 2 + gap;
const out = { width: W, height: H, data: Buffer.alloc(W * H * 4, 255) };
for (const [img, oy] of [[A, 0], [B, h * s + gap]]) {
  for (let y = 0; y < h * s; y++) for (let x = 0; x < W; x++) {
    const sx = x0 + Math.floor(x / s), sy = y0 + Math.floor(y / s);
    const i = (sy * img.width + sx) * 4, o = ((oy + y) * W + x) * 4;
    img.data.copy(out.data, o, i, i + 4);
  }
}
for (let y = h * s; y < h * s + gap; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; out.data[o] = 230; out.data[o + 1] = 30; out.data[o + 2] = 60; }
mkdirSync(resolve(outArg), { recursive: true });
const file = join(resolve(outArg), `${screen}_${x0}_${y0}.png`);
writeFileSync(file, encodePng(out));
console.log(file);
