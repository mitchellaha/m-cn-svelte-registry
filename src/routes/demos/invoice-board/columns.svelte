<script lang="ts">
	import InvoiceBoard from '$lib/registry/blocks/invoice-board/invoice-board.svelte';
	import {
		DEMO_TODAY,
		invoiceBoardData
	} from '$lib/registry/blocks/invoice-board/invoice-board-data.js';
	import type { InvoiceColumn } from '$lib/registry/blocks/invoice-board/types.js';
	import type { Density } from '$lib/registry/ui/data-grid/index.js';

	const data = { ...invoiceBoardData, invoices: invoiceBoardData.invoices.slice(0, 6) };

	// Start with fewer columns, tight rows and one line per row.
	let hidden = $state<InvoiceColumn[]>(['expected', 'owner']);
	let density = $state<Density>('compact');
	let detail = $state(false);
	let range = $state<'month' | 'quarter'>('quarter');
</script>

<div class="flex flex-col gap-2">
	<InvoiceBoard
		{data}
		today={DEMO_TODAY}
		bind:hidden
		bind:density
		bind:detail
		bind:range
		searchShortcut={false}
	/>
	<p class="text-xs text-muted-foreground">
		Hidden: {hidden.join(', ') || 'none'}. Density: {density}. Detail: {detail ? 'on' : 'off'}.
		Range: {range}.
	</p>
</div>
