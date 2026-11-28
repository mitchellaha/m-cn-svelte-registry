<script lang="ts">
	import FilterBar from './filter-bar.svelte';
	import { filterBarData, initialFilters, tasks } from './filter-bar-data.js';
	import { matchRules } from './filters.js';

	let filters = $state(initialFilters);
	const shown = $derived(matchRules(tasks, filters, filterBarData.fields));
</script>

<div class="flex flex-col gap-4">
	<FilterBar data={filterBarData} bind:value={filters} />
	<div class="rounded-lg border">
		<p class="border-b px-3 py-2 text-xs text-muted-foreground" aria-live="polite">
			{shown.length} of {tasks.length} tasks
		</p>
		<ul class="divide-y text-sm">
			{#each shown as task (task.id)}
				<li class="flex items-center gap-3 px-3 py-2">
					<span class="w-12 shrink-0 text-xs text-muted-foreground tabular-nums">{task.id}</span>
					<span class="min-w-0 flex-1 truncate">{task.title}</span>
					<span class="shrink-0 text-xs text-muted-foreground tabular-nums">
						{task.estimate ?? '–'} pt
					</span>
				</li>
			{:else}
				<li class="px-3 py-6 text-center text-muted-foreground">No tasks match.</li>
			{/each}
		</ul>
	</div>
</div>
