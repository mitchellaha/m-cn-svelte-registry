<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts = [
		{ label: 'Photos', value: 81 },
		{ label: 'Video', value: 58 },
		{ label: 'Apps', value: 41 },
		{ label: 'Docs', value: 32 }
	];
</script>

<Meter.Root {parts} total={256} unit="GB" tone="sky" class="max-w-lg">
	<Meter.Header>Storage</Meter.Header>
	<Meter.Bar />
	<Meter.Legend />
</Meter.Root>
