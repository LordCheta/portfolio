<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { onMount, tick } from 'svelte';
	import BridgeScene, { type Scene } from './BridgeScene.svelte';
	import { solved } from '$lib/solved.svelte';
	import { loadEngine, type Engine, type LastStep, type Round } from '$lib/bridge';

	let { children }: { children?: import('svelte').Snippet } = $props();

	type Phase = 'choose' | 'tour' | 'bribe' | 'hide' | 'court' | 'caught' | 'stolen';
	const OTHERS = ['Ade', 'Mina', 'Theo'];
	const DEPOSIT = 0.5;

	let phase = $state<Phase>('choose');
	let engine = $state<Engine | null>(null);
	let failed = $state(false);
	let bought = $state([false, false, false]);
	let challenger = $state(-1);
	let range = $state({ lo: 0, len: 4096 });
	let round = $state(0);
	let last = $state<Round | null>(null);
	let lastRange = $state({ lo: 0, len: 4096 });
	let step = $state<LastStep | null>(null);
	let hover = $state(-1);
	let seed = 2026;
	let water: HTMLElement;

	const at = (s: Partial<Scene>): Scene => ({
		coin: 'vault',
		user: 'right',
		rbtc: false,
		fronted: false,
		proof: 'none',
		...s
	});
	// The real order of events, from the Union Bridge client's own flow docs.
	const TOUR: { text: string; scene: Scene }[] = [
		{
			text: 'A user wants to use their bitcoin on Rootstock. They send it to an address that all the operators control together.',
			scene: at({ user: 'left' })
		},
		{
			text: 'The bitcoin stays there, locked. Each operator’s Union client sees the deposit, and a proof of it crosses to Rootstock.',
			scene: at({ user: 'left', proof: 'right' })
		},
		{
			text: 'Rootstock checks the proof and gives the user the same amount in rBTC to spend there.',
			scene: at({ rbtc: true })
		},
		{
			text: 'Later, the user hands the rBTC back and asks for their bitcoin. Now the request crosses the other way.',
			scene: at({ proof: 'left' })
		},
		{
			text: 'Usually the operators sign together and release it. If the signatures stall, one operator pays the user from their own pocket.',
			scene: at({ user: 'left', fronted: true })
		},
		{
			text: 'That operator then claims the locked bitcoin, with a proof that they paid. The others have time to object. So, what if you lied?',
			scene: at({ user: 'left', fronted: true, coin: 'operator' })
		}
	];
	let tour = $state(0);
	/** True for a moment at the start, so the coin is seen going into the vault. */
	let depositing = $state(false);
	const scene = $derived(
		phase === 'tour'
			? depositing
				? { ...TOUR[0].scene, coin: 'user' as const }
				: TOUR[tour].scene
			: phase === 'choose'
				? at({ rbtc: true })
				: at({ coin: phase === 'stolen' ? 'thief' : 'vault' })
	);
	async function show(n: number) {
		tour = n;
		depositing = n === 0;
		if (depositing) setTimeout(() => (depositing = false), 1300);
		await go('tour');
	}

	const f = (n: number) => n.toLocaleString('en-CA');
	const width = $derived(range.len / 8);
	const playing = $derived(phase === 'hide');

	onMount(async () => {
		try {
			engine = await loadEngine();
		} catch {
			failed = true;
		}
	});

	async function go(next: Phase) {
		phase = next;
		// Both endings teach the point, so either one counts.
		if (next === 'caught' || next === 'stolen') solved.add('union-bridge');
		await tick();
		water.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
	}
	function reset() {
		bought = [false, false, false];
		challenger = -1;
		range = lastRange = { lo: 0, len: 4096 };
		round = 0;
		last = step = null;
		go('choose');
	}
	function claim() {
		if (!engine) return;
		engine.start(++seed);
		challenger = engine.challenger(bought);
		range = engine.range();
		go(challenger < 0 ? 'stolen' : 'hide');
	}
	function hide(section: number) {
		if (!engine || !playing) return;
		hover = -1;
		lastRange = range;
		last = engine.publish(section);
		range = engine.range();
		round++;
		if (range.len === 1) {
			step = engine.lastStep();
			go('court');
		}
	}
</script>

<section class="hero" aria-label="Rob the bridge, a playable demo">
	<div class="title">{@render children?.()}</div>

	<div class="scene" aria-hidden="true">
		<BridgeScene
			{scene}
			masked={phase !== 'choose' && phase !== 'tour'}
			asleep={bought}
			alarm={phase === 'choose' || phase === 'tour' ? -1 : challenger}
		/>
	</div>

	<!-- The road is the program: eight sections, each one an eighth of what is in dispute. -->
	<div class={['road', { live: playing }]} role="group" aria-label="Sections of the program">
		{#each { length: 8 } as _, i (i)}
			{@const from = range.lo + width * i}
			<button
				class={{ lie: playing && hover >= 0 && i >= hover }}
				disabled={!playing}
				data-focus={playing && i === 0 ? '' : undefined}
				onclick={() => hide(i)}
				onpointerenter={() => (hover = i)}
				onpointerleave={() => (hover = -1)}
				aria-label="Hide the lie in {width > 1
					? `steps ${f(from + 1)} to ${f(from + width)}`
					: `step ${f(from + 1)}`}"
			>
				<span class="mono">{playing ? f(from + 1) : ''}</span>
			</button>
		{/each}
	</div>

	<div class="water" bind:this={water}>
		<div class="inner" aria-live="polite">
			{#if phase === 'choose'}
				<div class="split">
					<p class="verdict">
						The bitcoin never crosses this bridge. It’s locked on the left, and proofs cross
						instead. You’re one of the operators guarding it.
					</p>
					<div class="row">
						<button class="btn sun" onclick={() => go('bribe')}
							><Icon name="steal" /> Steal it</button
						>
						<button class="btn ghost" onclick={() => show(0)}
							><Icon name="tour" /> Show me how it works</button
						>
					</div>
				</div>
			{:else if phase === 'tour'}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>{TOUR[tour].text}</p>
						<p class="note">Step {tour + 1} of {TOUR.length}</p>
					</div>
					<div class="row">
						{#if tour > 0}<button class="btn ghost" onclick={() => show(tour - 1)}
								><Icon name="back" /> Back</button
							>{/if}
						{#if tour < TOUR.length - 1}
							<button class="btn sun" onclick={() => show(tour + 1)}
								>Next <Icon name="next" /></button
							>
						{:else}
							<button class="btn sun" onclick={() => go('bribe')}>Try lying</button>
						{/if}
					</div>
				</div>
			{:else if phase === 'bribe'}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							You’ll claim the bitcoin without paying the user, and forge the proof. Any operator
							can challenge you. Who will you bribe?
						</p>
						<div class="row bribes">
							{#each OTHERS as name, i (name)}
								<label><input type="checkbox" bind:checked={bought[i]} /> {name}</label>
							{/each}
						</div>
					</div>
					<button class="btn sun" onclick={claim} disabled={!engine}>
						{failed ? 'The engine didn’t load' : engine ? 'Submit the forged claim' : 'Loading…'}
					</button>
				</div>
			{:else if phase === 'hide'}
				<div class="split">
					<div>
						{#if round === 0}
							<p class="verdict">
								{OTHERS[challenger]} ran the same {f(4096)}-step program and got a different answer.
								Your lie is in one of those steps. Pick a section of road to hide it in.
							</p>
						{:else}
							<p class="verdict">
								{OTHERS[challenger]} found the right section by comparing hashes. {f(range.len)} steps
								left. Hide it again.
							</p>
						{/if}
					</div>
					{#if last}{@render hashes(last)}{/if}
				</div>
			{:else if phase === 'court' && step && last}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							One step left: number {f(range.lo + 1)}. Running {f(4096)} steps is too much for Bitcoin.
							Running one isn’t.
						</p>
						<p class="mono sum">
							{f(step.before)}, {step.text}<br />
							You claimed {f(step.claimed)}
						</p>
					</div>
					<button class="btn sun" onclick={() => go('caught')}>Let Bitcoin check it</button>
				</div>
			{:else if phase === 'caught' && step}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							Caught. The answer is <span class="mono">{f(step.actual)}</span>. You lose your
							{DEPOSIT} BTC deposit, and the bitcoin stays put.
						</p>
						<p class="note">
							I tested all {f(4096)} hiding places. None of them work.
						</p>
					</div>
					<div class="row">
						<button class="btn sun" onclick={reset}><Icon name="again" /> Try another way</button>
						<a class="btn ghost" href="/#games">Play the other games</a>
					</div>
				</div>
			{:else if phase === 'stolen'}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							You got away with it. Nobody was left to object, so Bitcoin never looked.
						</p>
						<p class="note">
							That’s the bridge’s one assumption: at least one operator is honest. Not most of them,
							just one.
						</p>
					</div>
					<div class="row">
						<button class="btn sun" onclick={reset}>Leave one honest</button>
						<a class="btn ghost" href="/#games">Play the other games</a>
					</div>
				</div>
			{/if}
		</div>
	</div>
</section>
<div class="dawn"></div>

{#snippet hashes(r: Round)}
	<table class="mono">
		<caption class="sr">
			Hashes for steps {f(lastRange.lo + 1)} to {f(lastRange.lo + lastRange.len)}
		</caption>
		<tbody>
			<tr>
				<th scope="row">You</th>
				{#each r.published as h, i (i)}<td class={{ bad: i >= r.picked }}>{h}</td>{/each}
			</tr>
			<tr>
				<th scope="row">{OTHERS[challenger]}</th>
				{#each r.own as h, i (i)}<td class={{ first: i === r.picked }}>{h}</td>{/each}
			</tr>
		</tbody>
	</table>
{/snippet}

<style>
	.hero {
		display: flex;
		flex-direction: column;
		background: var(--paper);
		min-height: calc(100svh - 64px);
	}
	.title {
		padding: 22px max(5vw, 16px) 0;
		width: 100%;
		max-width: calc(1240px + 10vw);
		margin-inline: auto;
	}
	.scene {
		flex: 1;
		min-height: 230px;
		position: relative;
		z-index: 1;
		margin-top: 28px;
		overflow-x: clip;
	}
	.title {
		position: relative;
		z-index: 1;
	}
	.road {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		background: var(--sage-900);
		border-block: 6px solid var(--ink);
		gap: 3px;
	}
	.road button {
		height: 58px;
		border: 0;
		padding: 0;
		background: linear-gradient(
			var(--sage-800) 0 46%,
			var(--stone-300) 46% 54%,
			var(--sage-800) 54%
		);
		color: var(--ink);
		border-radius: 0;
		transition: background-color 0.15s;
	}
	.road.live button {
		background: var(--stone-100);
	}
	.road.live button:hover,
	.road.live button.lie {
		background: var(--coral-200);
	}
	.road.live button:focus-visible {
		outline: 4px solid var(--amber);
		outline-offset: -4px;
		box-shadow: none;
	}
	.road span {
		font-size: clamp(13px, 1.4vw, 17px);
		font-weight: 600;
	}
	.water {
		background: var(--sage-900);
		color: var(--white);
		padding: 26px max(5vw, 16px) 30px;
		min-height: 190px;
		display: grid;
		align-items: center;
	}
	.water .inner {
		width: 100%;
	}
	.water [tabindex='-1']:focus {
		outline: none;
		box-shadow: none;
	}
	.split {
		display: flex;
		flex-wrap: wrap;
		gap: 20px 48px;
		align-items: center;
		justify-content: space-between;
	}
	.split > :first-child {
		flex: 1 1 380px;
		max-width: 720px;
	}
	.sun {
		background: var(--white);
		border-color: var(--white);
		color: var(--ink);
	}
	.sun:hover:not(:disabled) {
		background: var(--stone-200);
	}
	.ghost {
		background: transparent;
		border-color: var(--white);
	}
	.ghost:hover {
		background: var(--sage-800) !important;
	}
	.water :focus-visible {
		outline-color: var(--amber);
		box-shadow: none;
	}
	.bribes {
		margin-top: 12px;
		gap: 4px 24px;
	}
	.bribes label {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		font-weight: 600;
		cursor: pointer;
	}
	.bribes input {
		width: 22px;
		height: 22px;
		accent-color: var(--amber);
	}
	.sum,
	.note {
		margin: 10px 0 0;
	}
	table {
		border-collapse: collapse;
		font-size: 14px;
	}
	th {
		text-align: left;
		font-family: var(--sans);
		padding-right: 12px;
	}
	td {
		padding: 4px 6px;
	}
	.bad {
		color: var(--coral-200);
	}
	.first {
		background: var(--amber);
		color: var(--ink);
	}
	@media (max-width: 600px) {
		table {
			font-size: 13px;
			display: block;
		}
		/* Eight hashes don't fit a phone: show them as two rows of four. */
		tbody,
		tr {
			display: grid;
		}
		tbody {
			gap: 8px;
		}
		tr {
			grid-template-columns: 52px repeat(4, minmax(0, 1fr));
		}
		th {
			grid-row: span 2;
		}
		.verdict {
			font-size: 18px;
		}
		.scene {
			margin-top: 0;
		}
	}
</style>
