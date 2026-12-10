<script lang="ts">
	import * as StarRating from '$lib/registry/ui/star-rating/index.js';

	let value = $state(3.5);
</script>

<div class="flex flex-col items-center gap-2 text-sm">
	<StarRating.Root bind:value allowHalf>
		{#snippet children({ items })}
			{#each items as item (item.index)}
				<StarRating.Star {...item} />
			{/each}
		{/snippet}
	</StarRating.Root>
	<span>Value: {value}</span>
</div>
