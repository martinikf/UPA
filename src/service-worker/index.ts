import { self } from '$app/service-worker';
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';

const prefix = 'pupa-';
const cacheName = prefix + version;
const paths = new Set([...immutable, ...prerendered, ...assets].map(({ path }) => path));

// Keep large optional downloads out of installation, including lazy JS chunks.
self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(cacheName)
			.then((cache) => cache.addAll(['/manifest.json', '/favicon.png', '/icon512.png']))
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key.startsWith(prefix) && key !== cacheName)
						.map((key) => caches.delete(key))
				)
			)
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	const url = new URL(request.url);
	if (
		request.method !== 'GET' ||
		url.origin !== self.location.origin ||
		request.headers.has('range')
	)
		return;

	const asset = paths.has(url.pathname.slice(1));
	if (!asset && request.mode !== 'navigate') return;

	async function respond() {
		const cache = await caches.open(cacheName);
		if (asset) {
			const cached = await cache.match(request);
			if (cached) return cached;
		}

		let response;
		try {
			response = await fetch(request);
		} catch (error) {
			const cached = await cache.match(request);
			if (cached) return cached;
			throw error;
		}

		if (response.status === 200) {
			// A full disk must never prevent an otherwise successful load.
			event.waitUntil(cache.put(request, response.clone()).catch((error) => console.warn(error)));
		}
		return response;
	}

	event.respondWith(respond());
});
