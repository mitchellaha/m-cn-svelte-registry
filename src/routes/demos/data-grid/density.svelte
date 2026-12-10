<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	let density = $state<DataGrid.Density>('comfortable');
</script>

<div class="flex flex-col items-start gap-3">
	<DataGrid.DensitySelect bind:value={density} />
	<p class="text-xs text-muted-foreground">
		Density is {density}; <code>densityCellClass</code> gives
		<code>{DataGrid.densityCellClass(density)}</code>.
	</p>
</div>
