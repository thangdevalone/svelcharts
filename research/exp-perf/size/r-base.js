import { createElement as h } from 'react'; import { createRoot } from 'react-dom/client'; export const go = el => createRoot(el).render(h('p', null, 'x'));
