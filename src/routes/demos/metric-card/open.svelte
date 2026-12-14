<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	let opened = $state(0);
</script>

<div class="flex flex-col gap-2">
	<MetricCard.Root tone="sky" class="max-w-xs">
		<MetricCard.Header>
			<MetricCard.Title><GaugeIcon /> API latency</MetricCard.Title>
			<MetricCard.Action>
				<Button
					variant="ghost"
					size="sm"
					class="-me-2 font-normal"
					aria-label="Open API latency"
					onclick={() => opened++}
				>
					10 days <ChevronRightIcon data-icon="inline-end" />
				</Button>
			</MetricCard.Action>
		</MetricCard.Header>
		<MetricCard.Content>
			<MetricCard.Value>124 <MetricCard.Unit>ms p95</MetricCard.Unit></MetricCard.Value>
		</MetricCard.Content>
	</MetricCard.Root>
	<p class="text-xs text-muted-foreground">Opened {opened} times.</p>
</div>
