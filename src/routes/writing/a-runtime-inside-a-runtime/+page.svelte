<script lang="ts">
	import StoryPage from '$lib/StoryPage.svelte';
	import { prUrl } from '$lib/evidence';
	const pr = prUrl('rsksmart/union-bridge-client', 244);
	const guesses = [
		[
			'The settings file',
			'This setting was the first cause. But a missing key must give a clear message, not a panic.',
			false
		],
		[
			'Tokio itself',
			'Tokio only showed the problem. It prevented an unsafe operation, and this was correct.',
			false
		],
		[
			'The code that runs when startup fails',
			'This is correct. The cleanup caused the panic. The initial problem did not cause it.',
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

<StoryPage
	slug="a-runtime-inside-a-runtime"
	description="A missing setting caused a Tokio panic that hid the real error. This report shows the cause and the correction."
>
	<p>
		In October 2025, I worked on the Union Bridge client. This is a set of Rust services that
		connect Bitcoin and Rootstock. If you started it without a wallet key, it did not tell you about
		the missing key. It gave this panic:
	</p>
	<pre>Cannot drop a runtime in a context where blocking is not allowed</pre>
	<p>This message does not refer to a wallet key. Where do you look first?</p>

	<div class="guess" role="group" aria-label="Where do you look first?">
		{#each guesses as [label], i (label)}
			<button class="btn alt" aria-pressed={picked === i} onclick={() => (picked = i)}
				>{label}</button
			>
		{/each}
	</div>
	<p class="verdict" aria-live="polite">{picked >= 0 ? guesses[picked][1] : ''}</p>

	<h2>The cause</h2>
	<p>
		Tokio is the engine that runs asynchronous Rust code. The service had one Tokio runtime, which
		is usual. But its message broker started a second runtime.
	</p>
	<p>
		When a Tokio runtime stops, it can block. Thus, Tokio does not let you stop a runtime from
		asynchronous code. The initial author knew this. The author wrote a shutdown task that removed
		the broker in a safe location. The position of that task was the problem:
	</p>
	<pre><code>{before}</code></pre>
	<p>
		The code created this task last. If a step before it failed, the function returned early. Rust
		then removed the broker immediately, in asynchronous code. Tokio caused a panic, and the panic
		replaced the useful error.
	</p>

	<h2>The correction</h2>
	<p>Create the shutdown task immediately after the broker, before a step can fail:</p>
	<pre><code>{after}</code></pre>
	<p>
		The task has its own reference to the broker. If the function returns early, the broker stays in
		memory until the task removes it safely. The user then sees the real error. This change also
		removed the calls to <code>get_mut</code> and <code>close</code>, because Rust closes the broker
		when it removes it.
	</p>

	<h2>What I learned</h2>
	<p>
		The usual path was correct. The error was in the path that runs after a different failure. If a
		resource needs special cleanup, I now write the cleanup on the next line.
	</p>
	<p>
		<a href={pr}>Read the pull request on GitHub</a>. The code on this page is a shorter version.
	</p>
</StoryPage>

<style>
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
