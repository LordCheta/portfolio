<script lang="ts">
	import GasCap from '$lib/GasCap.svelte';
	import StoryPage from '$lib/StoryPage.svelte';
	import { prUrl } from '$lib/evidence';
	const pr = prUrl('rsksmart/union-bridge-client', 214);

	const detect = `fn likely_oog(receipt: &TransactionReceipt, gas_limit: u64) -> bool {
    let margin = gas_limit * 5 / 100;
    !receipt.status() && receipt.gas_used() >= gas_limit - margin
}`;
	const mine = `const MAX_GAS_LIMIT: u64 = 30_000_000;`;
	const merged = `const MAX_GAS_LIMIT: u64 = 5_000_000; // 6.8 million block limit in Rootstock`;
</script>

<StoryPage
	slug="a-limit-that-limited-nothing"
	description="A gas cap for blockchain retries that was set higher than the chain itself allows, and the review that caught it."
>
	<p>
		The Union Bridge client sends transactions to Rootstock, a blockchain linked to Bitcoin. Every
		transaction carries a gas limit: the most work the network may do before it gives up. Set it too
		low and the transaction runs out of gas and fails. You still pay for the attempt.
	</p>
	<p>
		So our client left some room. It took the network’s estimate and added 20%. If the transaction
		still ran out, it tried again with 10% more.
	</p>
	<p>
		That code already worked when I picked it up in September 2025. But it had no tests, it set no
		time limits of its own, and nothing said how high the limit was allowed to climb.
	</p>

	<h2>When is it worth trying again?</h2>
	<p>
		More gas only helps if gas was the problem. If a contract turned the request down for another
		reason, paying to ask again gets you the same answer.
	</p>
	<p>
		A failed transaction’s receipt doesn’t say why it failed. It does say how much gas was used, so
		the client makes an educated guess. If a failed transaction used at least 95% of its limit, it
		probably ran out:
	</p>
	<pre><code>{detect}</code></pre>
	<p>
		I kept that rule and tested its edges: exactly on the 5% line, just either side of it, and
		transactions that used all their gas but succeeded.
	</p>

	<h2>What I added</h2>
	<p>
		The longest waits got time limits: 30 seconds for the estimate, a minute to send and two minutes
		for the receipt. And I added a cap, so that retries couldn’t keep raising the limit unchecked:
	</p>
	<pre><code>{mine}</code></pre>
	<p>
		Thirty million looked sensible to me. It was in line with Ethereum, and I explained my reasons
		when a teammate asked where the number came from.
	</p>

	<h2>What the reviewer saw</h2>
	<p>
		Another teammate pointed out that a whole Rootstock block held only 6.8 million gas at the time.
		My cap was more than four times that. The network would run out of room long before my safety
		check noticed anything.
	</p>
	<p>Try it. This assumes the estimate stays the same between tries:</p>
	<GasCap />
	<p>
		The code did what I meant. The number was wrong. The cap compiled, it read well, and it couldn’t
		do the one thing it was there for. That teammate set it below the block limit and split the long
		function into smaller ones, and then we merged it:
	</p>
	<pre><code>{merged}</code></pre>

	<h2>What it still doesn’t cover</h2>
	<p>
		The 19 unit tests check the two decisions: how much gas to ask for, and whether a failure looks
		like running out. They don’t run the whole retry loop against a pretend network.
	</p>
	<p>
		Time limits have a catch, too. If the client stops waiting for a receipt, the transaction may
		still go through later. A timeout means “I don’t know”, not “it failed”.
	</p>

	<h2>What I took from it</h2>
	<p>
		A safety limit is a claim about the system around it, so it has to come from that system. None
		of my tests could catch this, because they never asked whether the number made sense. A person
		who knew the network did.
	</p>

	<p>
		<a href={pr}>Read the pull request and its review on GitHub</a>. The code above is shortened
		from it.
	</p>
</StoryPage>
