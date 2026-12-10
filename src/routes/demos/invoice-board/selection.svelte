<script lang="ts">
	import InvoiceBoard from '$lib/registry/blocks/invoice-board/invoice-board.svelte';
	import {
		DEMO_TODAY,
		invoiceBoardData
	} from '$lib/registry/blocks/invoice-board/invoice-board-data.js';
	import type { Invoice } from '$lib/registry/blocks/invoice-board/types.js';

	const data = { ...invoiceBoardData, invoices: invoiceBoardData.invoices.slice(0, 6) };

	let selected = $state<string[]>([]);
	let query = $state('');
	let lastStep = $state('');

	// Called only by a next step that is your move (a button), not by a wait note.
	const onStep = (invoice: Invoice) => (lastStep = `${invoice.next.label}: ${invoice.number}`);
</script>

<div class="flex flex-col gap-2">
	<InvoiceBoard
		{data}
		today={DEMO_TODAY}
		bind:selected
		bind:query
		{onStep}
		searchShortcut={false}
	/>
	<p class="text-xs text-muted-foreground" aria-live="polite">
		Selected: {selected.length}. Search: {query || 'none'}. Last step: {lastStep || 'none'}.
	</p>
</div>
