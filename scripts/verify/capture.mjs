// 헤드리스 Edge(CDP)로 각 화면·상태를 재현해 스크린샷을 저장한다. 외부 의존성 없음.
// 사용: node scripts/verify/capture.mjs [outDir] [baseUrl]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const OUT = resolve(process.argv[2] ?? 'docs/verification/browser');
const BASE = process.argv[3] ?? 'http://localhost:5173';
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 페이지 안에서 실행할 도우미 (문자열로 주입) ──
const HELPERS = `
window.__t = {
  setInput(sel, v) {
    const el = document.querySelector(sel);
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  },
  open(labelPrefix) {
    [...document.querySelectorAll('button[aria-haspopup=listbox]')]
      .find((b) => b.getAttribute('aria-label').startsWith(labelPrefix)).click();
  },
  // React 18 은 이산 이벤트 렌더를 마이크로태스크로 처리하므로 몇 틱 기다린 뒤 옵션을 찾는다
  async choose(labelPrefix, text) {
    this.open(labelPrefix);
    let opt;
    for (let i = 0; i < 50 && !opt; i++) {
      await Promise.resolve();
      opt = [...document.querySelectorAll('[role=option]')].find((o) => o.textContent === text);
    }
    opt.click();
    for (let i = 0; i < 10; i++) await Promise.resolve();
  },
  submit() { document.querySelector('form[role=search] button[type=submit]').click(); },
  blur() { document.activeElement && document.activeElement.blur(); },
};
`;

// 각 장면: 이름, 경로, 화면 안에서 실행할 단계(JS), 캡처 전 대기(ms)
const SEARCH = '/#/search';
const scenes = [
  { name: 'home', path: '/#/' },
  { name: 'search-01-default', path: SEARCH },
  { name: 'search-02-typing', path: SEARCH, js: `__t.setInput('#search-input','가동률')` },
  { name: 'search-03-category-open', path: SEARCH, js: `__t.setInput('#search-input','가동률'); __t.open('데이터 도메인')` },
  { name: 'search-04-filter-open', path: SEARCH, js: `__t.setInput('#search-input','가동률'); await __t.choose('데이터 도메인','설비 데이터'); __t.open('기간')` },
  { name: 'search-05-loading', path: SEARCH, js: `__t.setInput('#search-input','가동률'); await __t.choose('데이터 도메인','설비 데이터'); await __t.choose('기간','최근 30일'); __t.submit(); __t.blur()`, wait: 300 },
  { name: 'search-06-results', path: SEARCH, js: `__t.setInput('#search-input','가동률'); await __t.choose('데이터 도메인','설비 데이터'); await __t.choose('기간','최근 30일'); __t.submit(); __t.blur()`, wait: 1700 },
  { name: 'search-07-no-results', path: SEARCH, js: `__t.setInput('#search-input','용접 불량률 예측'); await __t.choose('데이터 도메인','설비 데이터'); await __t.choose('기간','최근 7일'); __t.submit(); __t.blur()`, wait: 1700 },
  { name: 'search-08-error', path: '/?engine=down#/search', js: `__t.setInput('#search-input','가동률'); await __t.choose('데이터 도메인','설비 데이터'); __t.submit(); __t.blur()`, wait: 1700 },
  { name: 'search-09-empty-history', path: '/?history=empty#/search' },
  { name: 'chat-grid', path: '/#/chat' },
  { name: 'chat-rolling', path: '/?view=rolling#/chat' },
  { name: 'chat-accordion', path: '/?view=accordion#/chat' },
];

const viewports = [
  { tag: 'pc', width: 1440, height: 1024, mobile: false },
  { tag: 'mobile', width: 375, height: 812, mobile: true },
];

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'edge-verify-'));
  const edge = spawn(EDGE, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--force-color-profile=srgb',
    'about:blank',
  ], { stdio: 'ignore' });

  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); break; }
    catch { await sleep(200); }
  }
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));

  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evaluate = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'eval error');
    return r.result.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  const report = [];

  for (const vp of viewports) {
    await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
    for (const s of scenes.filter((x) => !process.argv[4] || x.name.includes(process.argv[4]))) {
      const target = BASE + s.path;
      const waitFor = async (expr) => {
        for (let i = 0; ; i++) {
          await sleep(150);
          try { if (await evaluate(expr)) return; } catch (e) { if (i > 60) throw e; }
          if (i > 60) throw new Error(`timeout: ${expr}`);
        }
      };
      await send('Page.navigate', { url: 'about:blank' });
      await waitFor(`return location.href === 'about:blank' && document.readyState === 'complete'`);
      await send('Page.navigate', { url: target });
      // 대상 URL 의 앱이 그려지고 폰트가 준비될 때까지 대기
      await waitFor(`return location.href === ${JSON.stringify(target)} && document.readyState === 'complete' && !!document.querySelector('#root main')`);
      await evaluate(`await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))])`);
      await sleep(200);
      process.stdout.write(`${vp.tag} ${s.name} … `);
      await evaluate(HELPERS);
      if (s.js) {
        try { await evaluate(s.js); }
        catch (e) {
          await sleep(500);
          const where = await evaluate(`return location.href + ' | main=' + !!document.querySelector('#root main') + ' | helpers=' + !!window.__t`).catch((x) => x.message);
          throw new Error(`${s.name}: ${e.message} → ${where}`);
        }
      }
      console.log('ok');
      await sleep(s.wait ?? 250);
      await evaluate('await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))])');
      const metrics = await evaluate(`return { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, innerW: innerWidth, innerH: innerHeight }`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const file = join(OUT, `${s.name}.${vp.tag}.png`);
      writeFileSync(file, Buffer.from(shot.data, 'base64'));
      // 모바일은 전체 길이도 캡처 (잘림 확인용)
      if (vp.mobile) {
        const full = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: vp.width, height: metrics.scrollH, scale: 1 } });
        writeFileSync(join(OUT, `${s.name}.${vp.tag}-full.png`), Buffer.from(full.data, 'base64'));
      }
      report.push({ scene: s.name, viewport: vp.tag, ...metrics });
    }
  }
  writeFileSync(join(OUT, 'capture-metrics.json'), JSON.stringify(report, null, 2));
  console.table(report);
  ws.close();
  edge.kill();
}

main().catch((e) => { console.error(e); process.exit(1); });
