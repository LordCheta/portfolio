<script lang="ts">
	import Head from '$lib/Head.svelte';
	import { stories, storyPath } from '$lib/stories';
</script>

<Head
	title="Engineering stories: Chinaechetam Maduabuchi"
	description="Short, true stories from building the Union Bridge client in Rust, each with the public code behind it."
/>

<section class="band wash">
	<div class="inner">
		<h1>Engineering stories</h1>
		<p class="lead">Short and true, with the public code behind each one.</p>
		<ul>
			{#each stories as s (s.slug)}
				<li>
					<a class="panel" href={storyPath(s)}>
						<h2>{s.title}</h2>
						<p>{s.line}</p>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	section {
		--tone: var(--sage-200);
	}
	.lead {
		font-size: 21px;
		font-weight: 500;
	}
	ul {
		list-style: none;
		margin: 32px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 20px;
	}
	li {
		display: grid;
	}
	a {
		text-decoration: none;
	}
	h2 {
		font-size: 30px;
		margin-bottom: 10px;
	}
	a p {
		font-size: 19px;
		margin: 0;
	}
	a:hover h2 {
		text-decoration: underline;
		text-decoration-thickness: 3px;
	}
</style>
