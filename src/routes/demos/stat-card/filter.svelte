<script lang="ts">
	import { StatCard } from '$lib/registry/ui/stat-card/index.js';

	let active = $state<'open' | 'late' | null>('open');

	const toggle = (key: 'open' | 'late') => (active = active === key ? null : key);
</script>

<div class="flex flex-col gap-3">
	<div class="grid gap-3 sm:grid-cols-2">
		<StatCard
			label="Open"
			tone="sky"
			count="12 orders"
			value="$18,420"
			active={active === 'open'}
			onclick={() => toggle('open')}
		/>
		<StatCard
			label="Late"
			tone="red"
			count="3 orders"
			value="$4,910"
			active={active === 'late'}
			onclick={() => toggle('late')}
		/>
	</div>
	<p class="text-xs text-muted-foreground">Filter: {active ?? 'none'}</p>
</div>
