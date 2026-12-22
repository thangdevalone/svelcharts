import { mount, unmount } from 'svelte';
import App from './App.svelte';
import { expose } from './page.js';

expose((target, props) => {
  const app = mount(App, { target, props });
  return () => void unmount(app);
});
