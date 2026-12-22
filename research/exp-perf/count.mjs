import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true }); try { const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); await p.setContent('<body></body>'); await p.addScriptTag({ path: 'dist/p.js', type: 'module' }); await p.waitForFunction(() => window.run);
  console.log(await p.evaluate(async () => { const o = Element.prototype.getBoundingClientRect; let c = 0, d = new Map(); Element.prototype.getBoundingClientRect = function () { if (this.id === 'recharts_measurement_span') { c++; d.set(this.textContent, (d.get(this.textContent) ?? 0) + 1); } return o.call(this); }; const r = {};
    for (const n of [1000, 10000]) for (const v of ['full', 'noXAxis', 'lineOnly']) { c = 0; d = new Map(); await window.mountv(n, v); r[v + '/' + n] = { measuresPer4Mounts: c, distinct: d.size }; } return r; }));
} finally { await b.close(); }
