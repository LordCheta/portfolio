<script lang="ts">
	import '@fontsource-variable/overpass/wght.css';
	import '@fontsource-variable/overpass-mono/wght.css';
	import '../app.css';
	import { page } from '$app/state';
	import Field from '$lib/Field.svelte';
	import { site } from '$lib/site';

	let { children } = $props();
	const links = [
		['/work', 'Work and evidence'],
		['/writing/a-runtime-inside-a-runtime', 'A bug story'],
		['/cv', 'CV']
	];
	const home = $derived(page.url.pathname === '/');
</script>

<Field />
<a class="skip" href="#main">Skip to content</a>
<header class={{ home }}>
	<a class="name" href="/" aria-label="Home">
		<svg viewBox="0 0 32 32" aria-hidden="true">
			<path d="M9 5v19M23 5v19M0 15Q6 13 9 6q7 15 14 0 3 7 9 9M0 24h32" />
		</svg>
		{#if !home}{site.name}{/if}
	</a>
	<nav aria-label="Main">
		{#each links as [href, label] (href)}
			<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>
		{/each}
	</nav>
</header>

<main id="main">{@render children()}</main>

<footer class="band">
	<div class="inner">
		<h2>Say hello</h2>
		<p>I’m open to remote and hybrid roles.</p>
		<p class="row contact">
			<a href="mailto:{site.email}">{site.email}</a>
			<a href={site.github}>GitHub</a>
			<a href={site.linkedin}>LinkedIn</a>
		</p>
	</div>
</footer>

<style>
	.skip {
		position: absolute;
		left: 16px;
		top: -80px;
		background: var(--white);
		padding: 12px 16px;
		z-index: 9;
	}
	.skip:focus {
		top: 8px;
	}
	header {
		position: relative;
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 24px;
		padding: 10px max(5vw, 16px);
		font-weight: 600;
	}
	header.home {
		/* overlap the hero, so no hairline shows between them */
		margin-bottom: -1px;
		background: var(--orange);
	}
	header a {
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	header a:hover,
	header a[aria-current] {
		text-decoration: underline;
		text-decoration-thickness: 3px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 22px;
	}
	.name {
		gap: 10px;
	}
	.name svg {
		width: 34px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.8;
	}
	footer {
		background: var(--ink);
		color: var(--white);
	}
	footer .contact {
		gap: 12px 28px;
		margin: 0;
		font-size: 20px;
		font-weight: 600;
	}
	footer a {
		overflow-wrap: anywhere;
	}
	@media (max-width: 600px) {
		header {
			font-size: 15px;
		}
		nav {
			gap: 0 18px;
		}
	}
	@media print {
		header,
		footer,
		.skip {
			display: none;
		}
	}
</style>
