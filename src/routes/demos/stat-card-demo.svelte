<script lang="ts">
	import * as StatCard from '$lib/registry/ui/stat-card/index.js';

	let active = $state('open');
</script>

<div class="grid gap-3 p-4 sm:grid-cols-3">
	<StatCard.Root tone="sky" active={active === 'open'} onclick={() => (active = 'open')}>
		<StatCard.Header>
			<StatCard.Title>Open</StatCard.Title>
			<StatCard.Count>12 orders</StatCard.Count>
		</StatCard.Header>
		<StatCard.Value>$18,420</StatCard.Value>
		<StatCard.Description>Press to filter</StatCard.Description>
	</StatCard.Root>
	<StatCard.Root tone="red" active={active === 'late'} onclick={() => (active = 'late')}>
		<StatCard.Header>
			<StatCard.Title>Late</StatCard.Title>
			<StatCard.Count>3 orders</StatCard.Count>
		</StatCard.Header>
		<StatCard.Value>$4,910</StatCard.Value>
		<StatCard.Description>Press to filter</StatCard.Description>
	</StatCard.Root>
	<StatCard.Root tone="emerald">
		<StatCard.Header>
			<StatCard.Title>Shipped</StatCard.Title>
			<StatCard.Count>41 orders</StatCard.Count>
		</StatCard.Header>
		<StatCard.Value>$62,075</StatCard.Value>
		<StatCard.Description>This month</StatCard.Description>
	</StatCard.Root>
</div>
