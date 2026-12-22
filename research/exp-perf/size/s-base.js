import { mount } from 'svelte'; import C from './Hello.svelte'; export const go = target => mount(C, { target, props: { x: 1 } });
