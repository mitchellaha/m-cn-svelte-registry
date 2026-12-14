<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts = [
		{ label: 'Desktop', value: 5_210 },
		{ label: 'Phone', value: 3_480 },
		{ label: 'Tablet', value: 640 }
	];
</script>

<Meter.Root {parts} unit="visits" tone="emerald" class="max-w-lg">
	<Meter.Header>Visits by device</Meter.Header>
	<Meter.Bar />
	<Meter.Legend />
</Meter.Root>
