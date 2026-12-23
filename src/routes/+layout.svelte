<script lang="ts">
	import '@fontsource-variable/overpass-mono/wght.css';
	import '../app.css';
	import { page } from '$app/state';
	import Icon from '$lib/Icon.svelte';
	import Field from '$lib/Field.svelte';
	import Logo from '$lib/Logo.svelte';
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
<header>
	<a class="name" href="/" aria-label="Home">
		<Logo />
		{#if !home}{site.name}{/if}
	</a>
	<nav aria-label="Main">
		{#each links as [href, label] (href)}
			<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>
		{/each}
	</nav>
</header>

<main id="main">{@render children()}</main>

<div class="dusk"></div>
<footer class="band">
	<div class="inner">
		<h2>Say hello</h2>
		<p>I’m open to remote and hybrid roles.</p>
		<p class="row contact">
			<a href="mailto:{site.email}"><Icon name="mail" /> {site.email}</a>
			<a href={site.github}><Icon name="github" /> GitHub</a>
			<a href={site.linkedin}><Icon name="linkedin" /> LinkedIn</a>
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
	footer {
		background: var(--sage-900);
		color: var(--white);
	}
	footer .contact {
		gap: 12px 28px;
		margin: 0;
		font-size: 20px;
		font-weight: 600;
	}
	footer a {
		display: inline-flex;
		align-items: center;
		gap: 8px;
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
