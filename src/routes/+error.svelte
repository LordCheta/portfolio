<script lang="ts">
	import { page } from '$app/state';
</script>

<div class="band">
	<div class="inner">
		<h1>{page.status === 404 ? 'That page isn’t here' : 'Something broke'}</h1>
		<p>The bridge still is, though.</p>
		<a class="btn" href="/">Back to the start</a>
	</div>
</div>
