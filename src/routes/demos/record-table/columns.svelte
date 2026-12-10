<script lang="ts">
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows
	} from '$lib/registry/blocks/record-table/record-table-data.js';

	const rows = accountRows.slice(0, 8);

	// All three are bindable, so you can save the layout the user makes.
	let order = $state(['owner', 'stage', 'domain', 'revenue', 'seats', 'renewal', 'fit']);
	let hidden = $state(['seats']);
	let widths = $state<Record<string, number>>({});
</script>

<div class="flex flex-col gap-2">
	<RecordTable
		data={{ rows, columns: accountColumns }}
		getRowId={(r) => r.id}
		bind:order
		bind:hidden
		bind:widths
		exportName={null}
		aria-label="Accounts"
	/>
	<p class="text-xs text-muted-foreground">
		Hidden: {hidden.join(', ') || 'none'}. Resized: {Object.entries(widths)
			.map(([id, px]) => `${id} ${Math.round(px)}px`)
			.join(', ') || 'none'}.
	</p>
</div>
