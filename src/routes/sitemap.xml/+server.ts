import { projects } from '$lib/projects';
import { site } from '$lib/site';

export const prerender = true;

export function GET() {
	const paths = [
		'/',
		'/work',
		'/cv',
		'/writing/a-runtime-inside-a-runtime',
		...projects.map((p) => `/play/${p.slug}`)
	];
	const urls = paths.map((p) => `<url><loc>${site.url}${p}</loc></url>`).join('');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml' } }
	);
}
