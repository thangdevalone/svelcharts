// node run.mjs <a|b|c|d|e> [throttle] [round] [json args]
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import { chromium } from 'playwright-core';
const [, , bench, thr = '1', round = '1', args = '{}'] = process.argv;
const cpu = () => os.cpus().reduce((s, c) => { const t = c.times, all = t.user + t.nice + t.sys + t.idle + t.irq; return [s[0] + all - t.idle, s[1] + all]; }, [0, 0]);
const load = (a, b) => Math.round((b[0] - a[0]) / (b[1] - a[1]) * 1000) / 10;
let c0, idle; for (let i = 0; i < 40; i++) { c0 = cpu(); await new Promise(r => setTimeout(r, 1500)); idle = load(c0, cpu()); if (idle < 20) break; } if (idle >= 20) { console.log('machine busy, skipped'); process.exit(4); }
const srv = http.createServer((q, s) => { const h = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' };
  if (q.url === '/') s.writeHead(200, { ...h, 'content-type': 'text/html' }).end(`<!doctype html><style>body{margin:0;font:12px sans-serif}</style><body><script type=module src=/dist/${bench}.js></script>`);
  else if (q.url === `/dist/${bench}.js`) s.writeHead(200, { ...h, 'content-type': 'text/javascript' }).end(fs.readFileSync(`dist/${bench}.js`)); else s.writeHead(204, h).end(); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); let browser; const t0 = Date.now();
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } }); page.on('pageerror', e => console.error('PAGEERROR', e.message)); page.on('console', m => m.type() === 'error' && console.error('console:', m.text()));
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  await page.exposeFunction('__metrics', async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value])));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.run);
  const env = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const x = g?.getExtension('WEBGL_debug_renderer_info'); return { ua: navigator.userAgent, isolated: crossOriginIsolated, gl: x && g.getParameter(x.UNMASKED_RENDERER_WEBGL), dpr: devicePixelRatio }; });
  if (thr !== '1') await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  c0 = cpu(); const res = await page.evaluate(a => window.run(a), JSON.parse(args)); const during = load(c0, cpu());
  const part = JSON.parse(args).part ?? ''; const o = { bench, part, throttle: +thr, round: +round, version: browser.version(), env, cpuIdlePct: idle, cpuDuringPct: during, seconds: (Date.now() - t0) / 1000, res };
  const ok = during <= 30; if (!ok) process.exitCode = 3; fs.writeFileSync(`${ok ? 'results' : 'rejected'}/${bench}${part}-x${thr}-r${round}${ok ? '' : '-' + Date.now()}.json`, JSON.stringify(o, null, 1)); console.log(ok ? 'OK ' : 'REJECTED', bench, part, 'x' + thr, 'r' + round, `load ${idle}%/${during}%`, o.seconds + 's');
} finally { await browser?.close(); srv.close(); }
