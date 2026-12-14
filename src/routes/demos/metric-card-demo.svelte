<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import CircleDollarSignIcon from '@lucide/svelte/icons/circle-dollar-sign';
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import HardDriveIcon from '@lucide/svelte/icons/hard-drive';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import PackageIcon from '@lucide/svelte/icons/package';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { DeltaPill, formatValue } from '$lib/registry/ui/delta-pill/index.js';
	import * as Meter from '$lib/registry/ui/meter/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';
	import TrendChart from '$lib/registry/blocks/energy-cards/trend-chart.svelte';

	const money = (value: number) => formatValue('currency', value);

	const latency = [180, 172, 190, 160, 150, 142, 138, 145, 131, 124].map((y, x) => ({ x, y }));
	const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
	const orders = [42, 51, 47, 58, 64, 38, 30];

	const storage = [
		{ label: 'Photos', value: 81 },
		{ label: 'Video', value: 58 },
		{ label: 'Docs', value: 32 }
	];

	const revenue = [
		{ label: 'Traffic', value: 612_400 },
		{ label: 'Rental', value: 284_900 },
		{ label: 'Striping', value: 148_300 },
		{ label: 'Signs', value: 96_750 },
		{ label: 'Other', value: 21_650 }
	];

	const costs = {
		MTD: [
			{ label: 'Crew labor', value: 15_900, prior: 19_400 },
			{ label: 'Equipment', value: 6_200, prior: 5_100 },
			{ label: 'Materials', value: 3_850, prior: 6_700 },
			{ label: 'Fuel', value: 2_140, prior: 2_600 },
			{ label: 'Insurance', value: 1_900, prior: 1_750 }
		],
		YTD: [
			{ label: 'Crew labor', value: 398_200, prior: 362_900 },
			{ label: 'Equipment', value: 142_600, prior: 131_400 },
			{ label: 'Materials', value: 118_500, prior: 109_800 },
			{ label: 'Fuel', value: 54_300, prior: 58_700 },
			{ label: 'Insurance', value: 45_600, prior: 42_000 }
		]
	};
	let period = $state<keyof typeof costs>('YTD');
	let selected = $state<string | null>(null);
	const cost = $derived(costs[period]);
	const costTotal = $derived({
		value: MetricCard.totalOf(cost),
		prior: cost.reduce((sum, l) => sum + l.prior, 0)
	});
	const costLine = $derived(cost.find((l) => l.label === selected));
	const shown = $derived(costLine ?? costTotal);

	const branches = [
		{ label: 'North', value: 482, prior: 431 },
		{ label: 'Harbor', value: 356, prior: 372 },
		{ label: 'Valley', value: 291, prior: 248 },
		{ label: 'Airport', value: 155, prior: 149 }
	];
</script>

<!-- Columns follow the width of the preview, not the window: the docs page puts sidebars beside it. -->
<div class="@container">
	<div class="grid gap-3 p-4 @xl:grid-cols-2 @4xl:grid-cols-3">
		<MetricCard.Root tone="sky">
			<MetricCard.Header>
				<MetricCard.Title><GaugeIcon /> API latency</MetricCard.Title>
				<MetricCard.Action>10 days</MetricCard.Action>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					124
					<MetricCard.Unit>ms p95</MetricCard.Unit>
					<DeltaPill value={124} prior={180} lowerIsBetter windows={['Today', '10 days ago']} />
				</MetricCard.Value>
				<MetricCard.Description>Lowest since the cache change</MetricCard.Description>
				<MetricCard.Chart>
					<TrendChart
						aspect={4}
						aria-label="p95 latency over ten days, falling from 180 to 124 ms"
						x={{ min: 0, max: 9 }}
						y={{
							min: 100,
							max: 200,
							ticks: [200, 100].map((v) => ({ value: v, label: String(v) }))
						}}
						series={[{ points: latency, curve: 'smooth', area: true }]}
						marks={[{ x: 9, y: 124, kind: 'now' }]}
					/>
				</MetricCard.Chart>
			</MetricCard.Content>
		</MetricCard.Root>

		<MetricCard.Root tone="violet">
			<MetricCard.Header>
				<MetricCard.Title><PackageIcon /> Orders</MetricCard.Title>
				<MetricCard.Action>This week</MetricCard.Action>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					330
					<DeltaPill value={330} prior={304} change="absolute" />
				</MetricCard.Value>
				<MetricCard.Description>Busiest on Friday</MetricCard.Description>
				<MetricCard.Chart>
					<TrendChart
						aspect={4}
						aria-label="Orders by day this week, highest on Friday at 64"
						x={{ min: -0.5, max: 6.5, ticks: days.map((label, value) => ({ value, label })) }}
						y={{ min: 0, max: 70 }}
						bars={orders.map((y, x) => ({ x, y, level: y === 64 ? 'high' : 'low' }))}
					/>
				</MetricCard.Chart>
			</MetricCard.Content>
		</MetricCard.Root>

		<MetricCard.Root tone="amber">
			<MetricCard.Header>
				<MetricCard.Title><HardDriveIcon /> Storage</MetricCard.Title>
				<MetricCard.Action>Team plan</MetricCard.Action>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					171
					<MetricCard.Unit>of 256 GB</MetricCard.Unit>
				</MetricCard.Value>
				<MetricCard.Description>Full in about four months</MetricCard.Description>
				<Meter.Root
					parts={storage}
					total={256}
					unit="GB"
					class="pt-2 [--meter-tone:var(--metric-card-tone)]"
				>
					<Meter.Bar aria-label="Storage" />
					<Meter.Legend />
				</Meter.Root>
			</MetricCard.Content>
		</MetricCard.Root>

		<MetricCard.Root tone="emerald">
			<MetricCard.Header>
				<MetricCard.Title><CircleDollarSignIcon /> Earned Revenue</MetricCard.Title>
				<MetricCard.Action>YTD</MetricCard.Action>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					$1,164,000
					<DeltaPill value={1_164_000} prior={1_084_000} />
				</MetricCard.Value>
				<MetricCard.Description>$1,084,000 at this point last year</MetricCard.Description>
			</MetricCard.Content>
			<MetricCard.Breakdown lines={revenue} format="currency">
				<MetricCard.BreakdownBar />
				<MetricCard.BreakdownList share />
			</MetricCard.Breakdown>
		</MetricCard.Root>

		<MetricCard.Root tone="orange">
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
									aria-label="Period: {period}"
								>
									{period}
									<ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
								</Button>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="end" class="w-36">
							<DropdownMenu.RadioGroup bind:value={period}>
								<DropdownMenu.RadioItem value="MTD" closeOnSelect
									>Month to date</DropdownMenu.RadioItem
								>
								<DropdownMenu.RadioItem value="YTD" closeOnSelect
									>Year to date</DropdownMenu.RadioItem
								>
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
					{#if costLine}
						{costLine.label}, {MetricCard.shareOf(costLine, cost)} of {money(costTotal.value)}
					{:else}
						Press a line to see its change
					{/if}
				</MetricCard.Description>
			</MetricCard.Content>
			<MetricCard.Breakdown lines={cost} format="currency" bind:selected>
				<MetricCard.BreakdownList limit={3} selectable />
			</MetricCard.Breakdown>
		</MetricCard.Root>

		<MetricCard.Root>
			<MetricCard.Header>
				<MetricCard.Title><MapPinIcon /> Jobs by branch</MetricCard.Title>
				<MetricCard.Action>This quarter</MetricCard.Action>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					1,284
					<DeltaPill value={1_284} prior={1_200} />
				</MetricCard.Value>
				<MetricCard.Description>North leads for the third quarter</MetricCard.Description>
			</MetricCard.Content>
			<MetricCard.Breakdown lines={branches}>
				{#snippet children(breakdown)}
					<Table.Root>
						<Table.Header>
							<Table.Row>
								<Table.Head>Branch</Table.Head>
								<Table.Head>Change</Table.Head>
								<Table.Head class="text-right">Jobs</Table.Head>
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{#each branches as line (line.label)}
								<Table.Row {...breakdown.row(line)}>
									<Table.Cell class="font-medium">{line.label}</Table.Cell>
									<Table.Cell><DeltaPill value={line.value} prior={line.prior} /></Table.Cell>
									<Table.Cell class="text-right tabular-nums"
										>{breakdown.format(line.value)}</Table.Cell
									>
								</Table.Row>
							{/each}
						</Table.Body>
					</Table.Root>
				{/snippet}
			</MetricCard.Breakdown>
		</MetricCard.Root>
	</div>
</div>
