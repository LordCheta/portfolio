<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { onMount, tick } from 'svelte';
	import BridgeScene, { type Scene } from './BridgeScene.svelte';
	import Tide from '$lib/Tide.svelte';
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
			text: 'A user wants to use bitcoin on Rootstock. The user sends it to an address that all the operators control together.',
			scene: at({ user: 'left' })
		},
		{
			text: 'The bitcoin stays locked at this address. The Union client of each operator sees the deposit. A proof of the deposit moves to Rootstock.',
			scene: at({ user: 'left', proof: 'right' })
		},
		{
			text: 'Rootstock examines the proof. Then it gives the user the same amount in rBTC, to spend on Rootstock.',
			scene: at({ rbtc: true })
		},
		{
			text: 'Later, the user returns the rBTC and requests the bitcoin. This request moves in the opposite direction.',
			scene: at({ proof: 'left' })
		},
		{
			text: 'Usually, the operators sign together and release the bitcoin. If the signatures are late, one operator pays the user with their own bitcoin.',
			scene: at({ user: 'left', fronted: true })
		},
		{
			text: 'That operator then claims the locked bitcoin, with a proof of the payment. The other operators have time to object. What occurs if the proof is false?',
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

<section class="hero" aria-label="Dispute a false claim, a game">
	<div class="title">{@render children?.()}</div>

	<div class="scene" aria-hidden="true">
		<BridgeScene
			{scene}
			masked={phase !== 'choose' && phase !== 'tour'}
			asleep={bought}
			idle={phase === 'choose'}
			alarm={phase === 'choose' || phase === 'tour' ? -1 : challenger}
		/>
	</div>

	<div class="water" bind:this={water}>
		<div class="inner" aria-live="polite">
			{#if phase === 'choose'}
				<div class="split">
					<p class="verdict">
						The bitcoin does not move across this bridge. It stays locked on the left, and only
						proofs move across. You are one of the operators that protect it.
					</p>
					<div class="row">
						<button class="btn sun" onclick={() => go('bribe')}
							><Icon name="steal" /> Try to steal it</button
						>
						<button class="btn ghost" onclick={() => show(0)}
							><Icon name="tour" /> Show the procedure</button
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
							<button class="btn sun" onclick={() => go('bribe')}>Make a false claim</button>
						{/if}
					</div>
				</div>
			{:else if phase === 'bribe'}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							You claim the bitcoin, but you did not pay the user. Your proof is false. Each
							operator can object. Select the operators to bribe.
						</p>
						<div class="row bribes">
							{#each OTHERS as name, i (name)}
								<label><input type="checkbox" bind:checked={bought[i]} /> {name}</label>
							{/each}
						</div>
					</div>
					<button class="btn sun" onclick={claim} disabled={!engine}>
						{failed
							? 'The engine did not start'
							: engine
								? 'Send the false claim'
								: 'The engine starts…'}
					</button>
				</div>
			{:else if phase === 'hide'}
				<div class="split">
					<div>
						{#if round === 0}
							<p class="verdict">
								{OTHERS[challenger]} ran the same program of {f(4096)} steps and got a different result.
								One of your steps is false. Select a section to hide it.
							</p>
						{:else}
							<p class="verdict">
								{OTHERS[challenger]} compared the hashes and found the correct section. {f(
									range.len
								)} steps remain. Hide the false step again.
							</p>
						{/if}
					</div>
					{#if last}{@render hashes(last)}{/if}
				</div>
				{@render cells()}
			{:else if phase === 'court' && step && last}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							Only step {f(range.lo + 1)} remains. Bitcoin cannot run {f(4096)} steps, but it can run
							one step.
						</p>
						<p class="mono sum">
							{f(step.before)}, {step.text}<br />
							Your result: {f(step.claimed)}
						</p>
					</div>
					<button class="btn sun" onclick={() => go('caught')}>Let Bitcoin examine it</button>
				</div>
			{:else if phase === 'caught' && step}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							Bitcoin rejected your claim. The correct result is <span class="mono"
								>{f(step.actual)}</span
							>. You lose your deposit of {DEPOSIT} BTC, and the bitcoin stays locked.
						</p>
						<p class="note">
							I tested all {f(4096)} positions. The search finds the false step in each of them.
						</p>
					</div>
					<div class="row">
						<button class="btn sun" onclick={reset}><Icon name="again" /> Try again</button>
						<a class="btn ghost" href="/#games">Go to the other games</a>
					</div>
				</div>
			{:else if phase === 'stolen'}
				<div class="split">
					<div>
						<p class="verdict" tabindex="-1" data-focus>
							You stole the bitcoin. No operator objected, so Bitcoin did not examine the claim.
						</p>
						<p class="note">
							The bridge has one condition: a minimum of one operator must be honest.
						</p>
					</div>
					<div class="row">
						<button class="btn sun" onclick={reset}>Try with one honest operator</button>
						<a class="btn ghost" href="/#games">Go to the other games</a>
					</div>
				</div>
			{/if}
		</div>
	</div>
</section>
<Tide />

{#snippet cells()}
	<!-- Eight sections, each one an eighth of what is in dispute. -->
	<div class="cells" role="group" aria-label="Sections of the program">
		{#each { length: 8 } as _, i (i)}
			{@const from = range.lo + width * i}
			<button
				class={{ lie: hover >= 0 && i >= hover }}
				data-focus={i === 0 ? '' : undefined}
				onclick={() => hide(i)}
				onpointerenter={() => (hover = i)}
				onpointerleave={() => (hover = -1)}
				aria-label="Hide the false step in {width > 1
					? `steps ${f(from + 1)} to ${f(from + width)}`
					: `step ${f(from + 1)}`}"><span class="mono">{f(from + 1)}</span></button
			>
		{/each}
	</div>
{/snippet}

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
		min-height: min(calc(100svh - 64px), 900px);
	}
	.title {
		padding: 22px max(5vw, 16px) 0;
		width: 100%;
		max-width: calc(1280px + 10vw);
		margin-inline: auto;
	}
	.scene {
		flex: 100 1 auto;
		min-height: clamp(270px, 33vw, 420px);
		max-height: max(36vw, 300px); /* any taller and the side labels leave the window */
		position: relative;
		z-index: 1;
		margin-top: 20px;
		overflow-x: clip;
	}
	.title {
		position: relative;
		z-index: 1;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		margin-top: 18px;
		border: 1.5px solid var(--white);
	}
	.cells button {
		height: 56px;
		border: 0;
		border-left: 1.5px solid var(--deep);
		padding: 0;
		background: var(--white);
		color: var(--ink);
	}
	.cells button:first-child {
		border-left: 0;
	}
	.cells button:hover,
	.cells .lie {
		background: var(--coral);
		color: var(--white);
	}
	.cells button:focus-visible {
		outline: 4px solid var(--amber);
		outline-offset: -4px;
	}
	.cells span {
		font-size: clamp(11.5px, 1.4vw, 17px);
		font-weight: 600;
	}
	.water {
		flex: 1 0 auto;
		background: var(--deep);
		color: var(--white);
		padding: 22px max(5vw, 16px) 26px;
		min-height: 130px;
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
	@media (max-width: 1000px) {
		.hero {
			min-height: 0;
		}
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
			margin-top: 34px;
		}
	}
</style>
