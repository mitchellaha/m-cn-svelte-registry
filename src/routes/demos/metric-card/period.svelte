<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { DeltaPill, formatValue } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const periods = [
		{
			label: 'MTD',
			name: 'Month to date',
			lines: [
				{ label: 'Crew labor', value: 15_900, prior: 19_400 },
				{ label: 'Equipment and repairs', value: 6_200, prior: 5_100 },
				{ label: 'Materials', value: 3_850, prior: 6_700 },
				{ label: 'Fuel', value: 2_140, prior: 2_600 },
				{ label: 'Insurance', value: 1_900, prior: 1_750 },
				{ label: 'Permits', value: 310, prior: 420 }
			]
		},
		{
			label: 'YTD',
			name: 'Year to date',
			lines: [
				{ label: 'Crew labor', value: 398_200, prior: 362_900 },
				{ label: 'Equipment and repairs', value: 142_600, prior: 131_400 },
				{ label: 'Materials', value: 118_500, prior: 109_800 },
				{ label: 'Fuel', value: 54_300, prior: 58_700 },
				{ label: 'Insurance', value: 45_600, prior: 42_000 },
				{ label: 'Permits', value: 8_250, prior: 7_900 }
			]
		}
	];

	const money = (value: number) => formatValue('currency', value);

	let label = $state('YTD');
	let selected = $state<string | null>(null);
	const period = $derived(periods.find((p) => p.label === label)!);
	const total = $derived({
		value: MetricCard.totalOf(period.lines),
		prior: period.lines.reduce((sum, l) => sum + l.prior, 0)
	});
	const line = $derived(period.lines.find((l) => l.label === selected));
	const shown = $derived(line ?? total);
</script>

<MetricCard.Root tone="orange" class="max-w-sm">
	<MetricCard.Header>
		<MetricCard.Title><ReceiptIcon /> Operating Cost</MetricCard.Title>
		<MetricCard.Action>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="outline"
							size="sm"
							class="text-foreground"
							aria-label="Period: {period.name}"
						>
							{period.label}
							<ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="w-36">
					<DropdownMenu.RadioGroup bind:value={label}>
						{#each periods as p (p.label)}
							<DropdownMenu.RadioItem value={p.label} closeOnSelect>
								{p.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</MetricCard.Action>
	</MetricCard.Header>
	<MetricCard.Content aria-live="polite">
		<MetricCard.Value>
			{money(shown.value)}
			<DeltaPill value={shown.value} prior={shown.prior} lowerIsBetter />
		</MetricCard.Value>
		<MetricCard.Description>
			{#if line}
				{line.label}, {MetricCard.shareOf(line, period.lines)} of {money(total.value)}
			{:else}
				{money(total.prior)} at this point last year
			{/if}
		</MetricCard.Description>
	</MetricCard.Content>
	<MetricCard.Breakdown lines={period.lines} format="currency" bind:selected>
		<MetricCard.BreakdownBar />
		<MetricCard.BreakdownList share limit={3} selectable />
	</MetricCard.Breakdown>
</MetricCard.Root>
