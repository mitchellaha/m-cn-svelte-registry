<script lang="ts">
	import UsersIcon from '@lucide/svelte/icons/users';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';
</script>

<MetricCard.Root tone="emerald" class="max-w-xs">
	<MetricCard.Header>
		<MetricCard.Title><UsersIcon /> Active users</MetricCard.Title>
		<MetricCard.Action>Last 7 days</MetricCard.Action>
	</MetricCard.Header>
	<MetricCard.Content>
		<MetricCard.Value>382</MetricCard.Value>
		<MetricCard.Description>Highest this quarter</MetricCard.Description>
	</MetricCard.Content>
</MetricCard.Root>
