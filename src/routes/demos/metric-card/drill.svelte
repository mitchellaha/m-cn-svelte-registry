<script lang="ts">
	import CircleDollarSignIcon from '@lucide/svelte/icons/circle-dollar-sign';
	import { DeltaPill, formatValue } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const total = { value: 1_164_000, prior: 1_084_000 };
	const lines = [
		{ label: 'Traffic Control', value: 612_400, prior: 548_200 },
		{ label: 'Equipment Rental', value: 284_900, prior: 301_500 },
		{ label: 'Pavement Marking', value: 148_300, prior: 121_000 },
		{ label: 'Sign Shop', value: 96_750, prior: 88_400 },
		{ label: 'Other', value: 21_650, prior: 24_900 }
	];
	const money = (value: number) => formatValue('currency', value);

	let selected = $state<string | null>(null);
	const line = $derived(lines.find((l) => l.label === selected));
	const shown = $derived(line ?? total);
</script>

<MetricCard.Root tone="sky" class="max-w-sm">
	<MetricCard.Header>
		<MetricCard.Title><CircleDollarSignIcon /> Earned Revenue</MetricCard.Title>
		<MetricCard.Action>YTD</MetricCard.Action>
	</MetricCard.Header>
	<MetricCard.Content aria-live="polite">
		<MetricCard.Value>
			{money(shown.value)}
			<DeltaPill value={shown.value} prior={shown.prior} />
		</MetricCard.Value>
		<MetricCard.Description>
			{#if line}
				{line.label}, {MetricCard.shareOf(line, lines)} of {money(total.value)}
			{:else}
				{money(total.prior)} at this point last year
			{/if}
		</MetricCard.Description>
	</MetricCard.Content>
	<MetricCard.Breakdown {lines} format="currency" bind:selected>
		<MetricCard.BreakdownList selectable />
	</MetricCard.Breakdown>
</MetricCard.Root>
