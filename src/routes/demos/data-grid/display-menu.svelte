<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	const columns = [
		{ id: 'owner', label: 'Owner' },
		{ id: 'stage', label: 'Stage' },
		{ id: 'revenue', label: 'Revenue' }
	];

	let density = $state<DataGrid.Density>('comfortable');
	let detail = $state(false);
	let visible = $state(['owner', 'stage', 'revenue']);
</script>

<div class="flex flex-col items-start gap-3">
	<DataGrid.DisplayMenu {columns} detailLabel="Row detail" bind:density bind:detail bind:visible />
	<p class="text-xs text-muted-foreground">
		{density}, detail {detail ? 'on' : 'off'}, showing {visible.join(', ') || 'nothing'}.
	</p>
</div>
