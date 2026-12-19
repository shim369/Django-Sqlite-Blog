const CACHE_NAME = 'caches-pwa-v2';
const urlsToCache = [
	'/static/fonts/montserrat-600.woff2',
	'/static/fonts/montserrat-700.woff2',
	'/static/fonts/montserrat-800.woff2',
	'/static/fonts/montserrat-subrayada-700.woff2',
	'/static/fonts/inter-400.woff2',
	'/static/fonts/inter-600.woff2',
	'/static/fonts/inter-700.woff2',
	'/static/images/hero-bg.webp',
	'/static/images/author-bg.webp',
	'/static/images/author.webp',
	'/static/js/vendor/gsap.min.js',
	'/static/js/vendor/ScrollTrigger.min.js'
];
self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
		.open(CACHE_NAME)
		.then((cache) => {
			return cache.addAll(urlsToCache);
		})
	);
});
// Drop the files cached for the previous design
self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
		.keys()
		.then((keys) => {
			return Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
		})
	);
});
self.addEventListener('fetch', (event) => {
	event.respondWith(
		caches
		.match(event.request)
		.then((response) => {
			return response ? response : fetch(event.request);
		})
	);
});
