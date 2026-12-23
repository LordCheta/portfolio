<script lang="ts">
	import type { Snippet } from 'svelte';
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { stories, storyPath } from '$lib/stories';
	let { slug, description, children }: { slug: string; description: string; children: Snippet } =
		$props();
	const story = $derived(stories.find((s) => s.slug === slug)!);
	const other = $derived(stories.find((s) => s.slug !== slug)!);
</script>

<Head title="{story.title}: a Rust report" {description} />

<div class="band top">
	<div class="inner">
		<h1>{story.title}</h1>
		<p>{story.line}</p>
	</div>
</div>

<article class="band story">
	<div class="inner">
		{@render children()}
		<p class="other">
			Read a different report: <a href={storyPath(other)}>{other.title}</a>
			<Icon name="next" />
		</p>
	</div>
</article>

<style>
	.top p {
		font-size: 21px;
		font-weight: 500;
		margin: 0;
	}
	.story {
		font-size: 18px;
		padding-top: 0;
	}
	.story .inner {
		/* The backdrop fades out behind the text instead of being cut off by it. */
		background: linear-gradient(
			90deg,
			transparent,
			var(--white) 90px calc(100% - 90px),
			transparent
		);
		padding-inline: clamp(0px, 9vw - 40px, 90px);
		max-width: 880px;
	}
	.other {
		margin: 36px 0 0;
		font-weight: 600;
	}
	.story :global(h2) {
		margin-top: 1.4em;
		font-size: 30px;
	}
	.story :global(pre) {
		font: 15px/1.6 var(--mono);
		background: var(--sage-900);
		color: var(--white);
		padding: 18px 20px;
		overflow-x: auto;
		margin: 0 0 1.2em;
	}
	.story :global(code) {
		font-family: var(--mono);
		font-size: 0.92em;
	}
</style>
