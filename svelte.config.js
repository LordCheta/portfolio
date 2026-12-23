import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
export default {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ fallback: '404.html' }),
		// Styles ship inside each page, so it can never load without them.
		inlineStyleThreshold: 20_000,
		// Renamed from _app: some browsers cached 404s under the old path for a year.
		appDir: 'app'
	}
};
