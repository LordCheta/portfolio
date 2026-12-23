<script lang="ts">
	import '@fontsource-variable/overpass-mono/wght.css';
	import '../app.css';
	import Icon from '$lib/Icon.svelte';
	import Field from '$lib/Field.svelte';
	import Tide from '$lib/Tide.svelte';
	import Header from '$lib/Header.svelte';
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { projects } from '$lib/projects';
	import { site } from '$lib/site';
	import { solved } from '$lib/solved.svelte';

	let { children } = $props();
	let copied = $state('');

	onMount(() => solved.restore(projects.map((p) => p.slug)));

	// Pages fade into each other, and a game's picture travels with you.
	onNavigate((nav) => {
		if (!document.startViewTransition || nav.from?.url.pathname === nav.to?.url.pathname) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			const change = document.startViewTransition(async () => {
				resolve();
				await nav.complete;
			});
			// Skipped, for example because the tab is hidden. The page still changes.
			change.ready.catch(() => {});
		});
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(site.email);
			copied = 'Copied';
		} catch {
			copied = 'Not copied';
		}
		setTimeout(() => (copied = ''), 2500);
	}
</script>

<Field />
<a class="skip" href="#main">Skip to content</a>
<Header />

<main id="main">{@render children()}</main>

<Tide up />
<footer id="contact" class="band">
	<div class="inner">
		<h2>Contact</h2>
		<p>I am available for remote and hybrid roles.</p>
		<p class="address">{site.email}</p>
		<div class="row">
			<a class="btn alt" href="mailto:{site.email}"><Icon name="mail" /> Send an email</a>
			<button class="btn clear" onclick={copy} aria-live="polite"
				>{copied || 'Copy the address'}</button
			>
			<a class="btn clear" href="/cv"><Icon name="document" /> Read the CV</a>
		</div>
		<p class="row contact">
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
	footer {
		background: var(--deep);
		padding-top: 28px;
		color: var(--white);
	}
	footer .contact {
		gap: 12px 28px;
		margin: 28px 0 0;
		font-size: 20px;
		font-weight: 600;
	}
	.address {
		font-size: clamp(15px, 4.7vw, 34px);
		font-weight: 700;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
		max-width: none;
	}
	.clear {
		background: transparent;
		border-color: var(--white);
	}
	.contact a {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		overflow-wrap: anywhere;
	}
	@media print {
		footer,
		.skip {
			display: none;
		}
	}
</style>
