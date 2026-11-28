<script lang="ts">
	import { StatCard } from '$lib/registry/ui/stat-card/index.js';

	let active = $state('open');
</script>

<div class="grid gap-3 p-4 sm:grid-cols-3">
	<StatCard
		label="Open"
		tone="sky"
		count="12 orders"
		value="$18,420"
		caption="Press to filter"
		active={active === 'open'}
		onclick={() => (active = 'open')}
	/>
	<StatCard
		label="Late"
		tone="red"
		count="3 orders"
		value="$4,910"
		caption="Press to filter"
		active={active === 'late'}
		onclick={() => (active = 'late')}
	/>
	<StatCard label="Shipped" tone="emerald" count="41 orders" value="$62,075" caption="This month" />
</div>
