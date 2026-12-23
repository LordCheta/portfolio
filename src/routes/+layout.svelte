<script lang="ts">
	import '@fontsource-variable/overpass-mono/wght.css';
	import '../app.css';
	import Icon from '$lib/Icon.svelte';
	import Field from '$lib/Field.svelte';
	import Header from '$lib/Header.svelte';
	import { site } from '$lib/site';

	let { children } = $props();
</script>

<Field />
<a class="skip" href="#main">Skip to content</a>
<Header />

<main id="main">{@render children()}</main>

<div class="dusk"></div>
<footer id="contact" class="band">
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
	@media print {
		footer,
		.skip {
			display: none;
		}
	}
</style>
