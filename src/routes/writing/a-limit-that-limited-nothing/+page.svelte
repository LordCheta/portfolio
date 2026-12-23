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
	description="A gas limit for blockchain retries was higher than the limit of the network. This report shows how a review found the error."
>
	<p>
		The Union Bridge client sends transactions to Rootstock, a blockchain that is connected to
		Bitcoin. Each transaction has a gas limit. This is the maximum work that the network does for
		the transaction. If the limit is too low, the transaction fails, and you still pay for it.
	</p>
	<p>
		Thus, our client added a margin. It added 20% to the estimate from the network. If the
		transaction still used all its gas, the client tried again with 10% more.
	</p>
	<p>
		This code operated correctly when I started work on it in September 2025. But it had no tests
		and no time limits of its own. It also had no maximum for the gas limit.
	</p>

	<h2>When is a retry useful?</h2>
	<p>
		More gas is useful only if gas was the problem. If a contract rejected the request for a
		different reason, a retry costs money and gives the same result.
	</p>
	<p>
		The receipt of a failed transaction does not show the cause. But it shows the quantity of gas
		that the transaction used. If a failed transaction used 95% or more of its limit, gas was
		probably the cause:
	</p>
	<pre><code>{detect}</code></pre>
	<p>
		I kept this rule and added tests for its limits. The tests include values at the 5% margin and
		on each side of it. They also include transactions that used all their gas and did not fail.
	</p>

	<h2>My changes</h2>
	<p>
		I added time limits to the longest waits: 30 seconds for the estimate, one minute to send, and
		two minutes for the receipt. I also added a maximum, so that the retries could not increase the
		gas limit too much:
	</p>
	<pre><code>{mine}</code></pre>
	<p>
		I thought that thirty million was a good value, because it agreed with Ethereum. A teammate
		asked about the source of the number, and I explained my reasons.
	</p>

	<h2>What the reviewer found</h2>
	<p>
		A different teammate told me that a full Rootstock block had a limit of only 6.8 million gas at
		that time. My maximum was more than four times larger. Thus, a transaction became too large for
		the network before my check had an effect.
	</p>
	<p>
		Use the controls to see the effect. In this example, the estimate stays the same for each try:
	</p>
	<GasCap />
	<p>
		The code was correct, but the number was wrong. The check compiled and was easy to read, but it
		did not give protection. The same teammate set the maximum below the block limit and divided the
		long function into smaller functions. Then we merged the change:
	</p>
	<pre><code>{merged}</code></pre>

	<h2>Limits of this work</h2>
	<p>
		The 19 unit tests examine two decisions: the quantity of gas to request, and the probable cause
		of a failure. They do not run the full retry loop with a simulated network.
	</p>
	<p>
		Time limits also have a risk. If the client stops its wait for a receipt, the network can still
		complete the transaction later. A timeout means that the result is unknown. It does not mean
		that the transaction failed.
	</p>

	<h2>What I learned</h2>
	<p>
		A safety limit is a statement about the system around it. Thus, you must get the value from that
		system. My tests could not find this error, because they did not examine the value. A person who
		knew the network found it.
	</p>

	<p>
		<a href={pr}>Read the pull request and its review on GitHub</a>. The code on this page is a
		shorter version.
	</p>
</StoryPage>
