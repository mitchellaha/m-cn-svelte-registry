<script lang="ts">
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
</script>

<div class="flex flex-wrap items-baseline gap-x-8 gap-y-3 text-sm">
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Revenue</span>
		<DeltaPill value={120} prior={100} />
	</span>
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Late orders</span>
		<DeltaPill value={12} prior={10} lowerIsBetter />
	</span>
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Late orders</span>
		<DeltaPill value={8} prior={10} lowerIsBetter />
	</span>
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Flat</span>
		<DeltaPill value={5.6} prior={5.6} />
	</span>
</div>
