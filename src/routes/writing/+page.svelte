<script lang="ts">
	import Head from '$lib/Head.svelte';
	import { stories, storyPath } from '$lib/stories';
</script>

<Head
	title="Engineering reports: Chinaechetam Maduabuchi"
	description="Short reports about real problems in the Union Bridge client, with links to the public code."
/>

<section class="band">
	<div class="inner">
		<h1>Engineering reports</h1>
		<p class="lead">
			These are short reports about real problems. Each report has a link to the public code.
		</p>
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
