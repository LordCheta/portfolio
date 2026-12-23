<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { CHECKS, alerts, day } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let timeout = $state(400);
	let misses = $state(1);
	let ran = $state(false);
	const d = $derived(day(seed));
	const a = $derived(alerts(d, timeout, misses));
	const perfect = $derived(a.caught === 3 && a.falseAlarms === 0 && a.delay <= 3);
	const y = (ms: number) => 200 - Math.min(ms, 3000) / 15.8;
	const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
	function run() {
		ran = true;
		if (perfect) onwin?.();
	}
	function tomorrow() {
		seed++;
		ran = false;
	}
</script>

<div class="panel">
	<p>
		Each bar shows one check of the API. A taller bar is a slower response. Set the alarm. Then run
		the day to see when the alarm starts.
	</p>
	<div class="chart">
		<svg
			viewBox="0 0 {CHECKS * 10} 220"
			preserveAspectRatio="none"
			role="img"
			aria-label="Response time for {CHECKS} checks. {ran
				? `The alarm started ${plural(a.fired.length, 'time')}.`
				: ''}"
		>
			{#if ran}
				{#each d.outages as o (o.from)}
					<rect
						x={o.from * 10 - 2}
						width={(o.to - o.from + 1) * 10 + 2}
						height="200"
						fill="var(--coral-100)"
					/>
				{/each}
			{/if}
			{#each d.latency as ms, i (i)}
				<rect
					x={i * 10}
					y={y(ms)}
					width="7"
					height={200 - y(ms)}
					fill={ms > timeout ? 'var(--coral)' : 'var(--sage-600)'}
				/>
			{/each}
			<path
				d="M0 {y(timeout)} H{CHECKS * 10}"
				stroke="var(--ink)"
				stroke-width="3"
				vector-effect="non-scaling-stroke"
			/>
			{#if ran}
				{#each a.fired as t (t)}<rect
						x={t * 10 - 2}
						y="204"
						width="11"
						height="16"
						fill="var(--crimson)"
					/>{/each}
			{/if}
		</svg>
	</div>
	{#if ran}<p class="key">
			The shaded areas show real problems. The red marks show when your alarm started.
		</p>{/if}
	<div class="set">
		<label for="slow">
			Maximum response time: <b>{timeout} ms</b>
			<input
				id="slow"
				type="range"
				min="200"
				max="2600"
				step="100"
				bind:value={timeout}
				oninput={() => (ran = false)}
			/>
		</label>
		<label for="misses">
			Slow checks before the alarm: <b>{misses}</b>
			<input
				id="misses"
				type="range"
				min="1"
				max="8"
				bind:value={misses}
				oninput={() => (ran = false)}
			/>
		</label>
	</div>
	<div aria-live="polite">
		{#if ran}
			<p class="verdict">
				The alarm found {a.caught} of 3 problems, with {plural(a.falseAlarms, 'false alarm')}.
				{#if perfect}This is the best result.
				{:else if a.falseAlarms}People ignore an alarm that is frequently false.
				{:else if a.caught < 3}The customers found a problem before you did.
				{:else}But the alarm started after {a.delay} checks. The target is 3 checks or fewer.{/if}
			</p>
		{/if}
		<div class="row">
			<button class="btn" disabled={ran} onclick={run}>Run the day</button>
			{#if ran && perfect}<button class="btn alt" onclick={tomorrow}
					><Icon name="again" /> Use the same settings for the next day</button
				>{/if}
		</div>
	</div>
</div>

<style>
	svg {
		width: 100%;
		height: 220px;
		display: block;
	}
	.key {
		font-size: 15px;
		margin: 6px 0 0;
	}
	.set {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
		gap: 12px 32px;
		margin: 20px 0;
	}
	input {
		display: block;
		width: 100%;
		height: 44px;
		accent-color: var(--sage-600);
		margin: 0;
	}
	.verdict {
		margin-bottom: 14px;
	}
</style>
