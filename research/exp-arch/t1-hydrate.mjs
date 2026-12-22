import { dom, logs, clean } from './dom.mjs'; const tag = process.argv[2]; globalThis.__noCollect = process.argv[3] === 'nocollect';
const S = await import(`./dist/${tag}/server.mjs`); const ctlS = S.makeCtl(); ctlS.mid = true;
let html; try { const r = S.render(S.Full, { props: { ctl: ctlS } }); html = tag.includes('async') ? (await r).body : r.body; } catch (e) { console.log('SSR ERR', e.message); process.exit(); }
console.log('collectError', globalThis.__collectError?.message ?? 'none'); const c = clean(html);
console.log('SSR grid lines', (c.match(/<line /g) || []).length, 'texts', (c.match(/<text x/g) || []).length, 'paths', (c.match(/<path d="M[^"]*"/g) || []).length, 'legend li', (c.match(/<li>/g) || []).length, 'ctx', c.match(/class="ctx">([^<]*)/)?.[1], 'NaN', c.includes('NaN'));
console.log('layer order', [...c.matchAll(/zIndex-layer_(-?\d+)|rc-children/g)].map((m) => m[1] ?? 'children').join(' '));
console.log('server hits', JSON.stringify(S.hits)); for (const k in S.hits) delete S.hits[k];
const w = dom(html); const app = document.getElementById('app'); const nodes = new Map([...app.querySelectorAll('*')].map((n) => [n, n.tagName + '.' + (n.getAttribute('class') ?? '')]));
const C = await import(`./dist/${tag}/client.mjs`); const ctl = C.makeCtl(); ctl.mid = true; const before = clean(app.innerHTML);
const t = C.hydrate(C.Full, { target: app, props: { ctl } }); C.flushSync();
const now = new Set(app.querySelectorAll('*')); const lost = [...nodes].filter(([n]) => !now.has(n)).map(([, l]) => l); const added = [...now].filter((n) => !nodes.has(n)).length;
console.log('html identical after hydrate', clean(app.innerHTML) === before, '| nodes', nodes.size, 'lost', lost.length, lost.slice(0, 8).join(), 'added', added); console.log('client hits', JSON.stringify(C.hits));
console.log('ns', document.querySelector('linearGradient')?.namespaceURI?.slice(-3), document.querySelector('.recharts-line path').namespaceURI.slice(-3)); console.log('logs', logs.length ? logs : 'none');
await new Promise((r) => setTimeout(r, 20)); console.log('identical after settle', clean(app.innerHTML) === before);
C.unmount(t); C.flushSync(); console.log('after unmount: html', JSON.stringify(clean(app.innerHTML)), 'items', ctl.chart.items.length, 'views', ctl.chart.views.length, 'axes', ctl.chart.axes.length, 'logs', logs.slice(0, 5)); process.exit();
