<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	// Level 1 shows the top rows only; level 3 shows every row.
	let level = $state(1);
</script>

<div class="flex flex-col items-start gap-3">
	<DataGrid.DepthMenu levelCount={3} {level} onLevelChange={(next) => (level = next)} />
	<p class="text-xs text-muted-foreground">Level {level} of 3.</p>
</div>
