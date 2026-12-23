<script lang="ts">
	// Side projects in progress. Add another to the list and it gets its own row.
	import Icon from '$lib/Icon.svelte';

	const building = [
		{
			name: 'Ekko',
			line: 'A clipboard that remembers.',
			about:
				'Ekko runs quietly in the background and keeps the text you copy, so you can bring back that link from this morning with one command. It’s written in Rust, for macOS and Linux.',
			url: 'https://ekko-website.chxta.workers.dev',
			steps: [
				{ what: 'History on one computer', when: 'Works today', state: 'done' },
				{ what: 'Sync between your computers', when: 'Building now', state: 'now' },
				{ what: 'End-to-end encryption', when: 'Planned', state: 'later' },
				{ what: 'iPhone and Android', when: 'Planned', state: 'later' }
			]
		}
	];
	/** A clipboard's outline, drawn around 0,0. */
	const CLIP =
		'M-24-46h-22a12 12 0 0 0-12 12v82a12 12 0 0 0 12 12h92a12 12 0 0 0 12-12v-82a12 12 0 0 0-12-12h-22v-6a8 8 0 0 0-8-8h-32a8 8 0 0 0-8 8z';
</script>

<h2>Currently building</h2>
{#each building as b (b.name)}
	<article>
		<svg viewBox="-160 -140 320 280" aria-hidden="true">
			{#each [2.15, 1.75, 1.36] as size, i (size)}
				<g class="echo" style:--late="{(2 - i) * 0.28}s">
					<path
						d={CLIP}
						transform="scale({size})"
						fill="var(--{['white', 'coral-200', 'coral'][i]})"
					/>
				</g>
			{/each}
			<path d={CLIP} fill="var(--ink)" />
			<path d="M-46-32h92v80h-92z" fill="#fff" />
			<path d="M-18-52h36" stroke="var(--sage-400)" stroke-width="6" stroke-linecap="round" />
			<path
				d="M-32-14h64M-32 4h50M-32 22h38"
				stroke="var(--ink)"
				stroke-width="7"
				stroke-linecap="round"
			/>
		</svg>
		<div>
			<h3>{b.name}</h3>
			<p class="line">{b.line}</p>
			<p>{b.about}</p>
			<a class="btn" href={b.url}>Visit {b.name} <Icon name="out" /></a>
		</div>
		<ol aria-label="Progress on {b.name}">
			{#each b.steps as s (s.what)}
				<li class={s.state}><b>{s.what}</b><span>{s.when}</span></li>
			{/each}
		</ol>
	</article>
{/each}

<style>
	article {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 28px 48px;
		align-items: center;
		margin-top: 8px;
	}
	article + article {
		margin-top: 56px;
	}
	svg {
		width: 100%;
		max-width: 340px;
	}
	h3 {
		font-size: 34px;
		margin-bottom: 4px;
	}
	.line {
		font-size: 21px;
		font-weight: 600;
		margin-bottom: 10px;
	}
	/* Each copy echoes outwards, one outline after another. */
	.echo {
		animation: echo 3.6s ease-in-out var(--late) infinite;
	}
	@keyframes echo {
		0%,
		45%,
		100% {
			transform: scale(1);
		}
		18% {
			transform: scale(1.07);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.echo {
			animation: none;
		}
	}
	/* Progress runs down a line: filled dots are done, the ringed one is now. */
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		position: relative;
		padding: 0 0 20px 32px;
		line-height: 1.35;
	}
	li:last-child {
		padding-bottom: 0;
	}
	li span {
		display: block;
		font-size: 15px;
	}
	li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 3px;
		z-index: 1;
		width: 16px;
		height: 16px;
		box-sizing: border-box;
		border-radius: 50%;
		border: 3px solid var(--ink);
		background: var(--white);
	}
	li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: 6.5px;
		top: 12px;
		bottom: -6px;
		width: 3px;
		background: var(--ink);
	}
	.done::before {
		background: var(--ink);
	}
	.now::before {
		border-color: var(--crimson);
		box-shadow: 0 0 0 4px var(--coral-200);
	}
	.now span {
		color: var(--crimson-700);
		font-weight: 700;
	}
	.later b {
		font-weight: 500;
	}
	@media (max-width: 960px) {
		article {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		}
		ol {
			grid-column: 2;
		}
	}
	@media (max-width: 640px) {
		article {
			grid-template-columns: 1fr;
		}
		ol {
			grid-column: 1;
		}
		svg {
			max-width: 240px;
		}
	}
</style>
