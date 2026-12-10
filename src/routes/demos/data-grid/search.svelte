<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	const names = ['Ada King', 'Ben Ortiz', 'Cleo Park', 'Dev Shah', 'Eli Moss'];
	let query = $state('');
	const shown = $derived(names.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase())));
</script>

<div class="flex flex-col gap-3">
	<DataGrid.Search class="max-w-64" placeholder="Search people..." bind:value={query} />
	<p class="text-xs text-muted-foreground">{shown.join(', ') || 'No one matches.'}</p>
</div>
