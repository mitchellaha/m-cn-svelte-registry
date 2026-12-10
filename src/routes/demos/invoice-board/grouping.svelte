<script lang="ts">
	import InvoiceBoard from '$lib/registry/blocks/invoice-board/invoice-board.svelte';
	import {
		DEMO_TODAY,
		invoiceBoardData
	} from '$lib/registry/blocks/invoice-board/invoice-board-data.js';
	import type { InvoiceGroupBy, InvoiceScope } from '$lib/registry/blocks/invoice-board/types.js';

	const data = { ...invoiceBoardData, invoices: invoiceBoardData.invoices.slice(0, 8) };

	// Both are bindable. The board's own menus change them, and so can your code.
	let groupBy = $state<InvoiceGroupBy>('owner');
	let scope = $state<InvoiceScope>('overdue');
</script>

<div class="flex flex-col gap-2">
	<InvoiceBoard {data} today={DEMO_TODAY} bind:groupBy bind:scope searchShortcut={false} />
	<p class="text-xs text-muted-foreground">groupBy: {groupBy}. scope: {scope}.</p>
</div>
