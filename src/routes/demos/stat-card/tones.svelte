<script lang="ts">
	import { StatCard } from '$lib/registry/ui/stat-card/index.js';
</script>

<div class="grid gap-3 sm:grid-cols-3">
	<StatCard label="Draft" value="$2,300" />
	<StatCard label="Open" tone="sky" count="12 orders" value="$18,420" caption="Due this week" />
	<StatCard label="Late" tone="red" count="3 orders" value="$4,910" caption="Over 30 days" />
	<StatCard label="Review" tone="amber" count="2 orders" value="$1,120" />
	<StatCard label="On hold" tone="violet" count="1 order" value="$640" />
	<StatCard label="Shipped" tone="emerald" count="41 orders" value="$62,075" caption="This month" />
</div>
