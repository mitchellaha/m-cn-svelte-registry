<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts = [
		{ label: 'Photos', value: 81 },
		{ label: 'Video', value: 58 },
		{ label: 'Apps', value: 41 },
		{ label: 'Docs', value: 32 }
	];
</script>

<Meter.Root {parts} total={256} unit="GB" tone="amber" class="max-w-40">
	<Meter.Bar aria-label="Storage" />
</Meter.Root>
