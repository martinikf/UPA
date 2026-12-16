import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Server } from '../.svelte-kit/output/server/index.js';
import { manifest } from '../.svelte-kit/output/server/manifest.js';

// Run after npm run build with node --test scripts/check-metadata.mjs
test('every sitemap URL renders unique metadata without client JavaScript', async () => {
	const server = new Server(manifest);
	await server.init({ env: process.env });
	const sitemap = await readFile(new URL('../static/sitemap.xml', import.meta.url), 'utf8');
	const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)];
	assert.ok(urls.length > 0);
	const titles = new Set();
	const descriptions = new Set();
	for (const [, url] of urls) {
		const response = await server.respond(new Request(url, { headers: { accept: 'text/html' } }), {
			getClientAddress: () => '127.0.0.1'
		});
		assert.equal(response.status, 200, url);
		const html = await response.text();
		const tags = (pattern) => [...html.matchAll(pattern)].map((match) => match[1]);
		assert.deepEqual(tags(/<link rel="canonical" href="([^"]+)"/g), [url]);
		const title = tags(/<title>([^<]+)<\/title>/g);
		const description = tags(/<meta name="description" content="([^"]+)"/g);
		assert.equal(title.length, 1, url);
		assert.equal(description.length, 1, url);
		titles.add(title[0]);
		descriptions.add(description[0]);
	}
	assert.equal(titles.size, urls.length);
	assert.equal(descriptions.size, urls.length);
});
