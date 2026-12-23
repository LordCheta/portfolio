<script lang="ts">
	import { page } from '$app/state';
</script>

<div class="band">
	<div class="inner">
		<h1>{page.status === 404 ? 'This page does not exist' : 'An error occurred'}</h1>
		<p>Go to the home page and select a different page.</p>
		<a class="btn" href="/">Go to the home page</a>
	</div>
</div>
