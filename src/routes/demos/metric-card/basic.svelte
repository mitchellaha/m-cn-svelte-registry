<script lang="ts">
	import UsersIcon from '@lucide/svelte/icons/users';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';
</script>

<MetricCard
	class="max-w-xs"
	title="Active users"
	icon={UsersIcon}
	tone="emerald"
	meta="Last 7 days"
	value="382"
	caption="Highest this quarter"
/>
