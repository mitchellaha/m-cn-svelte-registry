<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import MatrixGrid from '$lib/registry/blocks/matrix-grid/matrix-grid.svelte';
	import { storeSchema, stores } from '$lib/registry/blocks/matrix-grid/matrix-grid-data.js';

	const data = stores.slice(0, 40);
	let selected = $state<string[]>([]);
</script>

<div class="flex flex-col gap-2">
	<MatrixGrid
		{data}
		schema={storeSchema}
		grouping={['region']}
		selectable
		bind:selected
		height={360}
	>
		{#snippet selectionActions(rows)}
			<Button variant="outline" size="xs">Flag {rows.length} stores</Button>
		{/snippet}
	</MatrixGrid>
	<p class="text-xs text-muted-foreground">{selected.length} selected</p>
</div>
