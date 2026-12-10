<script lang="ts">
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
</script>

<div class="flex flex-wrap items-baseline gap-x-8 gap-y-3 text-sm">
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Load</span>
		<DeltaPill
			value={1.9}
			prior={1.4}
			change="absolute"
			unit="kW"
			formatOptions={{ decimals: 1 }}
		/>
	</span>
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">New orders</span>
		<DeltaPill value={42} prior={0} change="absolute" />
	</span>
	<span class="flex items-baseline gap-2">
		<span class="text-muted-foreground">Spend</span>
		<DeltaPill value={184_000} prior={161_000} format="currency" change="absolute" />
	</span>
</div>
