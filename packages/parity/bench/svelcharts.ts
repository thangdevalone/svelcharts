import { mount, unmount } from 'svelte';
import App from './App.svelte';
import { expose } from './page.js';
import { BenchModel } from './model.svelte.js';

expose((target, props) => {
  const model = new BenchModel(props);
  const app = mount(App, { target, props: { model } });
  return {
    update: (data) => (model.data = data),
    destroy: () => void unmount(app),
  };
});
