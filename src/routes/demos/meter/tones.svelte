<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts: Meter.Part[] = [
		{ label: 'Photos', value: 81, tone: 'sky' },
		{ label: 'Video', value: 58, tone: 'orange' },
		{ label: 'Apps', value: 41, tone: 'emerald' },
		{ label: 'Docs', value: 32, tone: 'violet' }
	];
</script>

<Meter.Root {parts} total={256} unit="GB" class="max-w-lg">
	<Meter.Header>Storage</Meter.Header>
	<Meter.Bar />
	<Meter.Legend />
</Meter.Root>
