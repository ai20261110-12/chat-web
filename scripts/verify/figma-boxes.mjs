// get_metadata XML 에서 프레임별 레이어의 절대 좌표(프레임 기준)를 뽑는다.
// 사용: node scripts/verify/figma-boxes.mjs <meta.xml> <frameId> [maxDepth]
import { readFileSync } from 'node:fs';

const [file, frameId, depthArg = '4'] = process.argv.slice(2);
const xml = readFileSync(file, 'utf8');
const maxDepth = Number(depthArg);
const tagRe = /<(\/)?(\w+)([^>]*?)(\/)?>/g;
const attr = (s, k) => (s.match(new RegExp(`${k}="([^"]*)"`)) ?? [])[1];

const stack = [];
let inFrame = false, frameDepth = 0;
const rows = [];
for (const m of xml.matchAll(tagRe)) {
  const [, close, , attrs, selfClose] = m;
  if (close) { const n = stack.pop(); if (inFrame && n?.id === frameId) inFrame = false; continue; }
  const node = { id: attr(attrs, 'id'), name: attr(attrs, 'name'), x: +attr(attrs, 'x'), y: +attr(attrs, 'y'), w: +attr(attrs, 'width'), h: +attr(attrs, 'height'), hidden: attr(attrs, 'hidden') === 'true' };
  const parent = stack[stack.length - 1];
  if (node.id === frameId) { inFrame = true; frameDepth = stack.length; node.ax = 0; node.ay = 0; }
  else if (inFrame) {
    node.ax = parent.ax + node.x; node.ay = parent.ay + node.y;
    const d = stack.length - frameDepth;
    if (d <= maxDepth && !node.hidden) rows.push(`${'  '.repeat(d - 1)}${node.name} [${node.id}] x=${node.ax} y=${node.ay} w=${node.w} h=${node.h}`);
  }
  if (!selfClose) stack.push(node);
}
console.log(rows.join('\n'));
