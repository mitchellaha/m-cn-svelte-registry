<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts = [
		{ label: 'Crew labor', value: 48_200 },
		{ label: 'Materials', value: 21_500 },
		{ label: 'Fuel', value: 9_800 }
	];
	const money = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});
</script>

<Meter.Root {parts} total={75_000} format={money.format} tone="red" class="max-w-lg">
	<Meter.Header>Job budget</Meter.Header>
	<Meter.Bar />
	<Meter.Legend />
</Meter.Root>
