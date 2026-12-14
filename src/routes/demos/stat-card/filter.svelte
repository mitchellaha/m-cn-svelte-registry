<script lang="ts">
	import * as StatCard from '$lib/registry/ui/stat-card/index.js';

	let active = $state<'open' | 'late' | null>('open');

	const toggle = (key: 'open' | 'late') => (active = active === key ? null : key);
</script>

<div class="flex flex-col gap-3">
	<div class="grid gap-3 sm:grid-cols-2">
		<StatCard.Root tone="sky" active={active === 'open'} onclick={() => toggle('open')}>
			<StatCard.Header>
				<StatCard.Title>Open</StatCard.Title>
				<StatCard.Count>12 orders</StatCard.Count>
			</StatCard.Header>
			<StatCard.Value>$18,420</StatCard.Value>
		</StatCard.Root>
		<StatCard.Root tone="red" active={active === 'late'} onclick={() => toggle('late')}>
			<StatCard.Header>
				<StatCard.Title>Late</StatCard.Title>
				<StatCard.Count>3 orders</StatCard.Count>
			</StatCard.Header>
			<StatCard.Value>$4,910</StatCard.Value>
		</StatCard.Root>
	</div>
	<p class="text-xs text-muted-foreground">Filter: {active ?? 'none'}</p>
</div>
