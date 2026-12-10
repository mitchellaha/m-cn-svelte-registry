<script lang="ts">
	import * as StarRating from '$lib/registry/ui/star-rating/index.js';
</script>

<StarRating.Root value={2} max={3}>
	{#snippet children({ items })}
		{#each items as item (item.index)}
			<StarRating.Star {...item} class="size-7 text-amber-500" />
		{/each}
	{/snippet}
</StarRating.Root>
