<script lang="ts">
	import { page } from '$app/state';
	import { site } from '$lib/site';
	let {
		title,
		description,
		card = 'home'
	}: {
		title: string;
		description: string;
		/** Picture shown when the page is shared; made by scripts/share-cards.mjs. */
		card?: string;
	} = $props();
	const url = $derived(site.url + page.url.pathname);
	const image = $derived(`${site.url}/share/${card}.jpg`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
