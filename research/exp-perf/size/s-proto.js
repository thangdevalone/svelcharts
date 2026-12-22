import { mount } from 'svelte'; import C from '../src/Fine.svelte'; export const go = (target, data) => mount(C, { target, props: { data } });
