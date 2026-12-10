<script lang="ts">
	import { CompoundTag } from '$lib/registry/ui/compound-tag/index.js';

	let cities = $state(['London', 'New York', 'Seattle']);
</script>

<div class="flex flex-wrap items-center gap-2">
	{#each cities as city (city)}
		<CompoundTag
			left="City"
			minimal
			removeLabel="Remove {city}"
			onRemove={() => (cities = cities.filter((c) => c !== city))}
		>
			{city}
		</CompoundTag>
	{/each}
</div>
