<script lang="ts">
	import * as StarRating from '$lib/registry/ui/star-rating/index.js';
</script>

<div class="flex flex-col items-center gap-3 text-sm">
	{#each [{ label: 'Readonly', readonly: true, disabled: false }, { label: 'Disabled', readonly: false, disabled: true }] as state (state.label)}
		<div class="flex items-center gap-3">
			<span class="w-16">{state.label}</span>
			<StarRating.Root value={4} readonly={state.readonly} disabled={state.disabled}>
				{#snippet children({ items })}
					{#each items as item (item.index)}
						<StarRating.Star {...item} />
					{/each}
				{/snippet}
			</StarRating.Root>
		</div>
	{/each}
</div>
