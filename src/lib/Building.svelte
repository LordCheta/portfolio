<script lang="ts">
	// Side projects in progress. Add another to the list and it gets its own row.
	import Icon from '$lib/Icon.svelte';

	const building = [
		{
			name: 'Ekko',
			art: 'clipboard',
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
		},
		{
			name: 'Pass d’Aux',
			art: 'aux',
			line: 'Pass the aux. Keep your phone.',
			about:
				'A shared music queue for parties. Guests scan a code, add songs from their own phones and see them on the TV. It began as a Human-Computer Interaction project at Georgia Tech with Onyeka and Chisom.',
			url: 'https://passdaux-website.chxta.workers.dev',
			steps: [
				{ what: 'Research and prototype', when: 'Done', state: 'done' },
				{ what: 'Spotify playback', when: 'Up next', state: 'now' },
				{ what: 'Live parties with a TV', when: 'Planned', state: 'later' },
				{ what: 'Voting for bigger crowds', when: 'Planned', state: 'later' }
			]
		}
	];
	/** Three phones plugged into one speaker. */
	const guests = [
		{ x: 38, y: 196, color: 'var(--coral)', cable: 'M38 196C30 130 50 92 84 92' },
		{ x: 124, y: 206, color: 'var(--sage-400)', cable: 'M124 206V186' },
		{ x: 210, y: 200, color: 'var(--amber-200)', cable: 'M210 200V186' }
	];
	/** A clipboard's outline, drawn around 0,0. */
	const CLIP =
		'M-24-46h-22a12 12 0 0 0-12 12v82a12 12 0 0 0 12 12h92a12 12 0 0 0 12-12v-82a12 12 0 0 0-12-12h-22v-6a8 8 0 0 0-8-8h-32a8 8 0 0 0-8 8z';
</script>

{#snippet clipboard()}
	<svg viewBox="-132 -142 264 284" aria-hidden="true">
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
{/snippet}

{#snippet speaker()}
	<svg viewBox="0 0 264 284" aria-hidden="true">
		<rect x="84" y="8" width="160" height="178" rx="16" fill="var(--ink)" />
		<circle cx="164" cy="48" r="19" fill="var(--slate)" />
		<g class="cone">
			<circle cx="164" cy="122" r="50" fill="var(--slate)" />
			<circle cx="164" cy="122" r="19" fill="var(--coral)" />
		</g>
		{#each guests as g (g.x)}
			<path d={g.cable} fill="none" stroke="var(--ink)" stroke-width="13" stroke-linecap="round" />
			<path d={g.cable} fill="none" stroke={g.color} stroke-width="7" stroke-linecap="round" />
			<rect
				x={g.x - 25}
				y={g.y}
				width="50"
				height="74"
				rx="9"
				fill={g.color}
				stroke="var(--ink)"
				stroke-width="7"
			/>
		{/each}
	</svg>
{/snippet}

<h2>Currently building</h2>
{#each building as b (b.name)}
	<article>
		<div class="top">
			{#if b.art === 'aux'}{@render speaker()}{:else}{@render clipboard()}{/if}
			<div>
				<h3>{b.name}</h3>
				<p class="line">{b.line}</p>
			</div>
		</div>
		<div>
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
	h2 {
		font-size: 30px;
	}
	article {
		display: grid;
		gap: 22px 40px;
		padding: 22px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--white) 78%, transparent);
	}
	article + article {
		margin-top: 20px;
	}
	.top {
		display: grid;
		grid-template-columns: 112px minmax(0, 1fr);
		gap: 16px;
		align-items: center;
	}
	svg {
		width: 100%;
	}
	.top :is(h3, p) {
		margin: 0;
	}
	h3 {
		font-size: 30px;
	}
	.line {
		font-weight: 600;
		line-height: 1.3;
	}
	/* Each copy echoes outwards, one outline after another. */
	.echo {
		animation: echo 3.6s ease-in-out var(--late) infinite;
	}
	.cone {
		transform-origin: 164px 122px;
		animation: echo 1.8s ease-in-out infinite;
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
		.echo,
		.cone {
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
	/* Under the projects' two-column layout but wider than a phone. */
	@media (min-width: 680px) and (max-width: 1000px) {
		article {
			grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		}
		ol {
			grid-area: 1 / 2 / span 2;
		}
	}
</style>
