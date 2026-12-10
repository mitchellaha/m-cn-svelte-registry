<script lang="ts">
	import InvoiceBoard from '$lib/registry/blocks/invoice-board/invoice-board.svelte';
	import {
		DEMO_TODAY,
		invoiceBoardData
	} from '$lib/registry/blocks/invoice-board/invoice-board-data.js';
	import { formatMoney, summarize, toCsv } from '$lib/registry/blocks/invoice-board/invoice.js';

	const data = { ...invoiceBoardData, invoices: invoiceBoardData.invoices.slice(0, 6) };

	// Totals are in the reporting currency; `toCsv` keeps each balance in its own currency.
	const summary = $derived(summarize(data, DEMO_TODAY));
	const csvLines = $derived(toCsv(data.invoices, DEMO_TODAY).split('\n').length - 1);
</script>

<div class="flex flex-col gap-2">
	<ul class="text-sm">
		{#each summary.groups as g (g.group.id)}
			<li>{g.group.label}: {g.count} invoices, {formatMoney(g.amount, 'USD')}</li>
		{/each}
		<li>
			Next {summary.forecast.days} days: {summary.forecast.count} invoices,
			{formatMoney(summary.forecast.amount, 'USD')}
		</li>
	</ul>
	<InvoiceBoard {data} today={DEMO_TODAY} searchShortcut={false} />
	<p class="text-xs text-muted-foreground">
		`toCsv` makes a header and {csvLines} lines for these rows.
	</p>
</div>
