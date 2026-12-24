import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { darkCharts } from './dark.js';

export default defineConfig({
  plugins: [darkCharts(), sveltekit({ adapter: adapter({ fallback: '404.html' }) })],
});
