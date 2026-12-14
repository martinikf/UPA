import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit({ adapter: adapter({ precompress: false }), alias: { '$lib': 'src/lib' } })],
	ssr: { noExternal: ['three'] }
});
