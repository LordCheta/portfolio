<script lang="ts">
	// Stays at the top while you scroll, and marks the section or page you're on.
	import { page } from '$app/state';
	import Logo from '$lib/Logo.svelte';
	import { site } from '$lib/site';

	const links = [
		['/#games', 'Projects'],
		['/#building', 'Building now'],
		['/#facts', 'What I can do'],
		['/work', 'Evidence'],
		['/writing', 'Stories'],
		['/cv', 'CV'],
		['#contact', 'Contact']
	];
	const home = $derived(page.url.pathname === '/');
	let open = $state(false);
	let section = $state('');
	/** Projects and Building now sit side by side, so they're marked together. */
	let beside = $state(false);
	let bar: HTMLElement;
	let button: HTMLButtonElement;

	/** The last section whose top has passed the upper third of the window. */
	function findSection() {
		if (!home) return (section = '');
		const box = (id: string) => document.getElementById(id)?.getBoundingClientRect();
		const games = box('games');
		const building = box('building');
		beside = !!games && !!building && building.left >= games.right;
		let best = '';
		let bestTop = -Infinity;
		for (const id of ['games', 'building', 'facts', 'contact']) {
			if (id === 'building' && beside) continue;
			const top = box(id)?.top;
			if (top !== undefined && top <= innerHeight / 3 && top > bestTop) [best, bestTop] = [id, top];
		}
		if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4)
			best = 'contact';
		section = best;
	}
	$effect(() => {
		void page.url.pathname;
		open = false;
		findSection();
	});

	function current(href: string) {
		if (href === page.url.pathname) return 'page';
		if (href === '/writing' && page.url.pathname.startsWith('/writing/')) return 'true';
		if (beside && section === 'games' && href === '/#building') return 'location';
		return section && href.endsWith('#' + section) ? 'location' : undefined;
	}
</script>

<svelte:window
	onscroll={findSection}
	onresize={findSection}
	onkeydown={(e) => {
		if (e.key === 'Escape' && open) {
			open = false;
			button.focus();
		}
	}}
	onpointerdown={(e) => {
		if (open && !bar.contains(e.target as Node)) open = false;
	}}
/>

<header bind:this={bar}>
	<a class="name" href="/" aria-label="Home">
		<Logo />
		{#if !home}<span>{site.name}</span>{/if}
	</a>
	<button
		bind:this={button}
		aria-expanded={open}
		aria-controls="menu"
		onclick={() => (open = !open)}
	>
		<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
			<path
				d={open ? 'M4 4l12 12M16 4L4 16' : 'M2 5h16M2 10h16M2 15h16'}
				stroke="currentColor"
				stroke-width="2.6"
				stroke-linecap="round"
			/>
		</svg>
		Menu
	</button>
	<nav id="menu" aria-label="Main" class={{ open }}>
		{#each links as [href, label] (href)}
			<a {href} aria-current={current(href)} onclick={() => (open = false)}>{label}</a>
		{/each}
	</nav>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 5;
		view-transition-name: header; /* holds still while pages change */
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		height: 64px;
		padding: 0 max(5vw, 16px);
		font-weight: 600;
		background: color-mix(in srgb, var(--paper) 93%, transparent);
		backdrop-filter: blur(10px);
	}
	/* The page fades out under the header instead of being cut off by it. */
	header::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		height: 18px;
		background: linear-gradient(color-mix(in srgb, var(--paper) 93%, transparent), transparent);
		pointer-events: none;
	}
	a {
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	a:hover,
	a[aria-current] {
		text-decoration: underline;
		text-decoration-thickness: 3px;
	}
	.name {
		gap: 10px;
		white-space: nowrap;
	}
	nav {
		display: flex;
		gap: 0 22px;
		white-space: nowrap;
	}
	button {
		display: none;
		align-items: center;
		gap: 9px;
		min-height: 44px;
		padding: 0 14px;
		border: 2px solid var(--ink);
		border-radius: 8px;
		background: var(--white);
		font-weight: 600;
	}
	@media (max-width: 1220px) {
		.name span {
			display: none;
		}
	}
	@media (max-width: 960px) {
		.name span {
			display: inline;
		}
		button {
			display: inline-flex;
		}
		nav {
			display: none;
			position: absolute;
			inset: 100% 0 auto;
			max-height: calc(100svh - 64px);
			overflow-y: auto;
			flex-direction: column;
			padding: 4px max(5vw, 16px) 20px;
			background: var(--paper);
			box-shadow: 0 18px 24px -14px rgb(0 0 0 / 0.28);
			font-size: 20px;
		}
		nav.open {
			display: flex;
		}
		nav a {
			min-height: 48px;
		}
	}
	@media (max-width: 480px) {
		.name span {
			display: none;
		}
	}
	@media print {
		header {
			display: none;
		}
	}
</style>
