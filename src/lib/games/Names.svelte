<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { onDestroy } from 'svelte';
	import { MIN_AGE, cleanName, revealName, type NameEnd, type NameMove } from './logic';

	let { onwin }: { onwin?: () => void } = $props();
	let raw = $state('');
	let move = $state<NameMove | null>(null);
	let age = $state(0);
	let end = $state<NameEnd | null>(null);
	let hash = $state('');
	let timer: ReturnType<typeof setInterval> | undefined;
	const name = $derived(cleanName(raw) || 'cheta');
	onDestroy(() => clearInterval(timer));

	async function play(m: NameMove) {
		raw = name;
		const text =
			m === 'secret' ? `${name}:${crypto.getRandomValues(new Uint32Array(2)).join('')}` : name;
		const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
		hash = Array.from(new Uint8Array(digest).slice(0, 10), (b) =>
			b.toString(16).padStart(2, '0')
		).join('');
		move = m;
		age = 0;
		if (m === 'secret') timer = setInterval(() => (age = Math.min(age + 1, MIN_AGE + 3)), 1000);
		else end = revealName(m, 0);
	}
	function reveal() {
		clearInterval(timer);
		end = revealName(move!, age);
		if (end === 'won') onwin?.();
	}
	function again() {
		clearInterval(timer);
		move = end = null;
		age = 0;
	}
</script>

<div class="panel">
	{#if !move}
		<label for="wanted">The name you want</label>
		<div class="field">
			<input
				id="wanted"
				bind:value={raw}
				placeholder="cheta"
				maxlength="14"
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
			/>
			<span>.rsk</span>
		</div>
		<p>The bot reads every message you send, and pays more to go first. What do you send?</p>
		<div class="row">
			<button class="btn alt" onclick={() => play('open')}>“Register {name}.rsk”</button>
			<button class="btn alt" onclick={() => play('bare')}>A fingerprint of the name</button>
			<button class="btn alt" onclick={() => play('secret')}
				>A fingerprint of the name plus a secret</button
			>
		</div>
	{:else}
		<p class="seen">
			The bot sees
			<b class="mono">{move === 'open' ? `register ${name}.rsk` : `${hash}…`}</b>
		</p>
		{#if move === 'secret'}
			<div
				class="blocks"
				role="img"
				aria-label="{age} blocks since your commitment, {MIN_AGE} needed"
			>
				{#each { length: MIN_AGE + 3 } as _, i (i)}
					<i class={{ done: i < age, need: i === MIN_AGE - 1 }}></i>
				{/each}
			</div>
			<p>{age} of {MIN_AGE} blocks. Reveal too soon and the bot has time to copy you.</p>
		{/if}
		{#if !end}
			<button class="btn" onclick={reveal}>Reveal the name</button>
		{:else}
			<div role="status">
				<p class="verdict">
					{#if end === 'won'}{name}.rsk is yours. By the time the bot learned the name, its own
						five-block wait had only just begun.
					{:else if end === 'front-run'}The bot copied your message, paid a higher fee and owns
						{name}.rsk.
					{:else if end === 'guessed'}The bot fingerprints every likely name in advance. Yours
						matched, so it knew at once.
					{:else}Rejected: your commitment was only {age}
						{age === 1 ? 'block' : 'blocks'} old. Now the name is public, and the bot is racing you.{/if}
				</p>
			</div>
			<button class="btn" onclick={again}
				><Icon name="again" /> {end === 'won' ? 'Play again' : 'Try another way'}</button
			>
		{/if}
	{/if}
</div>

<style>
	label {
		font-weight: 700;
	}
	.field {
		display: flex;
		align-items: baseline;
		gap: 4px;
		margin: 6px 0 20px;
		font-size: clamp(30px, 6vw, 52px);
		font-weight: 800;
	}
	input {
		font: inherit;
		color: inherit;
		border: 0;
		border-bottom: 4px solid var(--ink);
		width: 8em;
		padding: 4px 0 0;
		background: none;
		border-radius: 0;
	}
	input::placeholder {
		color: var(--slate);
	}
	.seen b {
		display: block;
		font-size: clamp(18px, 3vw, 28px);
		overflow-wrap: anywhere;
	}
	.blocks {
		display: flex;
		gap: 6px;
		margin-bottom: 12px;
	}
	i {
		flex: 1;
		height: 40px;
		border-radius: 4px;
		background: var(--sage-200);
	}
	i.done {
		background: var(--sage-600);
	}
	i.need {
		border-right: 6px solid var(--coral);
	}
	.verdict {
		margin-bottom: 18px;
	}
</style>
