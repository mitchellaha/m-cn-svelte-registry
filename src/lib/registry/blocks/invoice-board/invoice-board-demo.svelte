<script lang="ts">
	import DownloadIcon from '@lucide/svelte/icons/download';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as StatCard from '$lib/registry/ui/stat-card/index.js';
	import InvoiceBoard from './invoice-board.svelte';
	import { DEMO_TODAY, invoiceBoardData } from './invoice-board-data.js';
	import { formatMoney, summarize, toCsv } from './invoice.js';
	import type { Invoice } from './types.js';

	let selected = $state<string[]>([]);
	let lastStep = $state('');

	const summary = $derived(summarize(invoiceBoardData, DEMO_TODAY));
	const plural = (n: number) => `${n} invoice${n === 1 ? '' : 's'}`;

	const CAPTIONS: Record<string, string> = {
		'needs-you': 'Action required on your end',
		waiting: 'Awaiting the customer'
	};

	function exportCsv() {
		const rows = selected.length
			? invoiceBoardData.invoices.filter((i) => selected.includes(i.id))
			: invoiceBoardData.invoices;
		const url = URL.createObjectURL(
			new Blob([toCsv(rows, DEMO_TODAY)], { type: 'text/csv;charset=utf-8' })
		);
		const link = Object.assign(document.createElement('a'), {
			href: url,
			download: 'invoices.csv'
		});
		link.click();
		// Revoking at once can cancel the download in some browsers; give it a moment to start.
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	const onStep = (invoice: Invoice) =>
		(lastStep = `${invoice.next.label}: ${invoice.customer.name}, ${invoice.number}`);
</script>

<div class="flex flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground">
	<div class="flex items-start justify-between gap-4">
		<div class="min-w-0">
			<h2 class="cn-font-heading font-semibold">Invoices</h2>
			<p class="text-sm text-muted-foreground">
				What customers owe, when they will pay and what to do next
			</p>
		</div>
		<Button variant="outline" onclick={exportCsv}>
			<DownloadIcon data-icon="inline-start" />
			{selected.length ? `Export ${selected.length}` : 'Export'}
		</Button>
	</div>

	<div class="grid gap-3 sm:grid-cols-3">
		{#each summary.groups as g (g.group.id)}
			<StatCard.Root tone={g.group.tone}>
				<StatCard.Header>
					<StatCard.Title>{g.group.label}</StatCard.Title>
					<StatCard.Count>{plural(g.count)}</StatCard.Count>
				</StatCard.Header>
				<StatCard.Value>{formatMoney(g.amount, 'USD')}</StatCard.Value>
				<StatCard.Description>{CAPTIONS[g.group.id]}</StatCard.Description>
			</StatCard.Root>
		{/each}
		<StatCard.Root tone="emerald">
			<StatCard.Header>
				<StatCard.Title>Next {summary.forecast.days} Days</StatCard.Title>
				<StatCard.Count>{plural(summary.forecast.count)}</StatCard.Count>
			</StatCard.Header>
			<StatCard.Value>{formatMoney(summary.forecast.amount, 'USD')}</StatCard.Value>
			<StatCard.Description>From promises and pay habits</StatCard.Description>
		</StatCard.Root>
	</div>

	<InvoiceBoard
		data={invoiceBoardData}
		today={DEMO_TODAY}
		bind:selected
		searchShortcut="/"
		{onStep}
	/>

	<p class="min-h-4 text-xs text-muted-foreground" aria-live="polite">{lastStep}</p>
</div>
