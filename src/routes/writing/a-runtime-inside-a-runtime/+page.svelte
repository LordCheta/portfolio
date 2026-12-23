<script lang="ts">
	import Head from '$lib/Head.svelte';
	import { prUrl } from '$lib/evidence';
	const pr = prUrl('rsksmart/union-bridge-client', 244);
	const guesses = [
		[
			'The settings file',
			'Fair, and it was involved: a missing key started all this. But a missing key should give you a clear message, not a panic.',
			false
		],
		[
			'Tokio itself',
			'Tokio was only the messenger. It refuses to do something unsafe, and it was right to.',
			false
		],
		[
			'Whatever runs when startup fails',
			'Yes. The panic came from the cleanup, not from the original problem.',
			true
		]
	] as const;
	let picked = $state(-1);

	const before = `let mut broker_server = Arc::new(BrokerServer::new(broker_port));

// ...settings, listener and wallet are set up here.
// Any of them can fail and return early.

let broker_fut = tokio::spawn(async move {
    shutdown_flag.wait_for().await;
    tokio::task::spawn_blocking(move || {
        Arc::get_mut(&mut broker_server)
            .expect("Could not get Broker Server to close")
            .close();
        drop(broker_server);
    })
    // ...
});`;
	const after = `let broker_server = Arc::new(BrokerServer::new(broker_port));

let broker_fut = {
    let broker_server = broker_server.clone();
    let shutdown_flag = shutdown_flag.clone();
    tokio::spawn(async move {
        shutdown_flag.wait_for().await;
        tokio::task::spawn_blocking(move || {
            drop(broker_server);
        })
        // ...
    })
};

// ...settings, listener and wallet are set up here.`;
</script>

<Head
	title="A runtime inside a runtime: a Rust bug story"
	description="How a missing setting turned into a Tokio panic that hid the real error, and the small fix."
/>

<div class="band wash top">
	<div class="inner">
		<h1>A runtime inside a runtime</h1>
		<p>One missing setting crashed our Rust service, and the crash hid the reason.</p>
	</div>
</div>

<article class="band">
	<div class="inner">
		<p>
			In October 2025 I was working on the Union Bridge client, a set of Rust services that connect
			Bitcoin and Rootstock. If you started it without a wallet key in your environment, it should
			have told you so. It panicked instead:
		</p>
		<pre>Cannot drop a runtime in a context where blocking is not allowed</pre>
		<p>That message says nothing about a wallet key. So where would you look first?</p>

		<div class="guess" role="group" aria-label="Where would you look first?">
			{#each guesses as [label], i (label)}
				<button class="btn alt" aria-pressed={picked === i} onclick={() => (picked = i)}
					>{label}</button
				>
			{/each}
		</div>
		<p class="verdict" aria-live="polite">{picked >= 0 ? guesses[picked][1] : ''}</p>

		<h2>What was going on</h2>
		<p>
			Tokio is the engine that runs asynchronous Rust code. The service had one, as most do. But its
			message broker quietly started a second one of its own.
		</p>
		<p>
			Shutting down a Tokio runtime can block, so Tokio won’t let you do it from inside asynchronous
			code. The original author knew that, and wrote a careful shutdown task that dropped the broker
			somewhere safe. The trouble was where that task sat:
		</p>
		<pre><code>{before}</code></pre>
		<p>
			It was created last. If anything failed before that line, the function returned early, Rust
			cleaned up the broker on the spot, and that was inside asynchronous code. Tokio panicked, and
			the panic replaced the useful error.
		</p>

		<h2>The fix</h2>
		<p>Create the shutdown task straight after the broker, before anything can fail:</p>
		<pre><code>{after}</code></pre>
		<p>
			The task holds its own reference to the broker, so returning early no longer drops the last
			one in the wrong place. The real error gets through. It also removed the awkward <code
				>get_mut</code
			>
			and
			<code>close</code> calls, because dropping the broker already closes it.
		</p>

		<h2>What I took from it</h2>
		<p>
			The path where everything works was well looked after. The bug was in the path where something
			else had already gone wrong. When a resource needs special cleanup, I now set up the cleanup
			on the very next line.
		</p>
		<p><a href={pr}>Read the pull request on GitHub</a>. The code above is shortened from it.</p>
	</div>
</article>

<style>
	.top {
		--tone: var(--sage-200);
	}
	.top p {
		font-size: 21px;
		font-weight: 500;
		margin: 0;
	}
	article .inner {
		background: var(--white);
		border-radius: 12px;
		padding: clamp(18px, 3vw, 40px);
		max-width: 760px;
	}
	article {
		font-size: 18px;
	}
	h2 {
		margin-top: 1.4em;
		font-size: 30px;
	}
	pre {
		font: 15px/1.6 var(--mono);
		background: var(--sage-900);
		color: var(--white);
		padding: 18px 20px;
		border-radius: 8px;
		overflow-x: auto;
		margin: 0 0 1.2em;
	}
	code {
		font-family: var(--mono);
		font-size: 0.92em;
	}
	.guess {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 16px;
	}
	.guess [aria-pressed='true'] {
		background: var(--sage-900);
		color: var(--white);
	}
	.verdict {
		min-height: 2.7em;
	}
</style>
