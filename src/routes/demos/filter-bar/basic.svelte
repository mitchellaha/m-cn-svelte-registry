<script lang="ts">
	import FilterBar from '$lib/registry/blocks/filter-bar/filter-bar.svelte';
	import { filterBarData, tasks } from '$lib/registry/blocks/filter-bar/filter-bar-data.js';
	import { matchRules } from '$lib/registry/blocks/filter-bar/filters.js';
	import type { FilterRule } from '$lib/registry/blocks/filter-bar/types.js';

	let filters = $state<FilterRule[]>([]);
	const shown = $derived(matchRules(tasks, filters, filterBarData.fields));
</script>

<div class="flex flex-col gap-3">
	<FilterBar data={filterBarData} bind:value={filters} />
	<p class="text-xs text-muted-foreground" aria-live="polite">
		{shown.length} of {tasks.length} tasks match.
	</p>
</div>
