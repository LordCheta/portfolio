<script lang="ts">
	import { onDestroy } from 'svelte';
	import { PER_REPLICA, REPLICAS, SERVICES, TICKS, serve, traffic } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let t = $state(0);
	let replicas = $state([3, 3, 3, 3]);
	let served = $state(0);
	let total = $state(0);
	let timer = $state<ReturnType<typeof setInterval> | undefined>();
	const plan = $derived(traffic(seed));
	const load = $derived(plan[Math.min(t, TICKS - 1)]);
	const ahead = $derived(plan[Math.min(t + 5, TICKS - 1)]);
	const spare = $derived(REPLICAS - replicas.reduce((a, b) => a + b, 0));
	const rate = $derived(total ? (served / total) * 100 : 100);
	const over = $derived(t >= TICKS);
	// Round down, so 99.96 never shows as a perfect 100.
	const shown = $derived((Math.floor(rate * 10) / 10).toFixed(1));
	onDestroy(() => clearInterval(timer));

	function begin() {
		if (over) seed++;
		t = served = total = 0;
		replicas = [3, 3, 3, 3];
		timer = setInterval(() => {
			const s = serve(plan[t], replicas);
			served += s.served;
			total += s.total;
			t++;
			if (t >= TICKS) {
				clearInterval(timer);
				timer = undefined;
				if (rate >= 99.9) onwin?.();
			}
		}, 500);
	}
	const add = (i: number, by: number) => (replicas[i] += by);
</script>

<div class="panel">
	<div class="top">
		<p class="verdict">
			{shown}% of requests complete
			{#if timer}<small>{Math.ceil((TICKS - t) / 2)} seconds remain</small>{/if}
		</p>
		<p>
			Each copy can process {PER_REPLICA} requests at the same time. Remove a copy from a service with
			low traffic. Then add it to a busy service. <b>{spare} copies are available.</b>
		</p>
	</div>
	<div class="services">
		{#each SERVICES as name, i (name)}
			{@const cap = replicas[i] * PER_REPLICA}
			<div class={['service', { hot: load[i] > cap }]}>
				<b>{name}</b>
				<div class="gauge" aria-hidden="true">
					<i class="load" style:height="{(load[i] / 70) * 100}%"></i>
					<i class="cap" style:bottom="{Math.min(cap / 70, 1) * 100}%"></i>
				</div>
				<span class="state">
					{load[i] > cap
						? `${load[i] - cap} lost`
						: timer && ahead[i] > load[i] + 6
							? 'Load increases'
							: 'Normal'}
				</span>
				<div class="controls">
					<button
						onclick={() => add(i, -1)}
						disabled={!timer || replicas[i] <= 1}
						aria-label="Remove a copy of {name}">−</button
					>
					<span aria-label="{replicas[i]} copies">{replicas[i]}</span>
					<button
						onclick={() => add(i, 1)}
						disabled={!timer || spare < 1}
						aria-label="Add a copy of {name}">+</button
					>
				</div>
			</div>
		{/each}
	</div>
	{#if !timer}
		<div class="foot" role="status">
			{#if over}
				<p class="verdict">
					{rate >= 99.9
						? 'You kept the services available. The result is 99.9% or more.'
						: rate >= 97
							? 'The result is almost 99.9%. Move the copies when the load starts to increase. Do not wait for lost requests.'
							: 'Too many requests were lost. Look for “Load increases” and add copies immediately.'}
				</p>
			{/if}
			<button class="btn" onclick={begin}>{over ? 'Start again' : 'Start the traffic'}</button>
		</div>
	{/if}
</div>

<style>
	small {
		font-size: 16px;
		font-weight: 500;
		margin-left: 10px;
	}
	.top .verdict {
		font-size: 28px;
		font-variant-numeric: tabular-nums;
	}
	.services {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(6px, 2vw, 24px);
	}
	.service {
		text-align: center;
	}
	.gauge {
		position: relative;
		height: 170px;
		background: var(--stone-100);
		margin: 6px 0;
		overflow: hidden;
	}
	.load {
		position: absolute;
		inset: auto 0 0;
		background: var(--sage-600);
		transition: height 0.4s linear;
	}
	.hot .load {
		background: var(--coral);
	}
	.cap {
		position: absolute;
		inset-inline: 0;
		height: 5px;
		background: var(--ink);
		transition: bottom 0.2s;
	}
	.state {
		font-size: 15px;
		display: block;
		min-height: 24px;
	}
	.hot .state {
		font-weight: 700;
	}
	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		font-weight: 800;
		font-size: 20px;
	}
	.controls span {
		width: 24px;
	}
	.controls button {
		width: 48px;
		height: 48px;
		border: 2px solid var(--ink);
		background: var(--white);
		font-size: 24px;
		padding: 0;
		touch-action: manipulation;
	}
	.controls button:disabled {
		opacity: 0.4;
	}
	.foot {
		margin-top: 20px;
		display: grid;
		gap: 14px;
		justify-items: start;
	}
	@media (max-width: 600px) {
		.controls {
			flex-direction: column-reverse;
		}
		.service b {
			font-size: 15px;
		}
	}
</style>
