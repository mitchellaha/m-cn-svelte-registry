<script lang="ts">
	import FilterBar from '$lib/registry/blocks/filter-bar/filter-bar.svelte';
	import { filterBarData, tasks } from '$lib/registry/blocks/filter-bar/filter-bar-data.js';
	import { matchRules } from '$lib/registry/blocks/filter-bar/filters.js';
	import type { FilterRule } from '$lib/registry/blocks/filter-bar/types.js';

	// An option rule takes a list of values; `is` takes one, `is-any-of` takes several.
	let filters = $state<FilterRule[]>([
		{ id: 'a', field: 'status', op: 'is-any-of', value: ['in-progress', 'in-review'] },
		{ id: 'b', field: 'estimate', op: 'between', value: [2, 5] }
	]);
	const shown = $derived(matchRules(tasks, filters, filterBarData.fields));
</script>

<div class="flex flex-col gap-3">
	<FilterBar data={filterBarData} bind:value={filters} />
	<p class="text-xs text-muted-foreground">
		{shown.map((t) => t.id).join(', ') || 'No tasks match.'}
	</p>
</div>
