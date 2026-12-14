<script lang="ts">
	import * as Meter from '$lib/registry/ui/meter/index.js';

	const parts: Meter.Part[] = [
		{ label: 'Photos', value: 81, tone: 'sky' },
		{ label: 'Video', value: 58, tone: 'orange' },
		{ label: 'Apps', value: 41, tone: 'emerald' },
		{ label: 'Docs', value: 32, tone: 'violet' }
	];
	const plain = parts.map(({ label, value }) => ({ label, value }));
</script>

<div class="flex w-full max-w-xl flex-col gap-8 p-6">
	<Meter.Root {parts} total={256} unit="GB">
		<Meter.Header>Storage</Meter.Header>
		<Meter.Bar />
		<Meter.Legend />
	</Meter.Root>
	<Meter.Root parts={plain} total={256} unit="GB" tone="sky">
		<Meter.Header>Storage, in shades</Meter.Header>
		<Meter.Bar />
		<Meter.Legend />
	</Meter.Root>
</div>
