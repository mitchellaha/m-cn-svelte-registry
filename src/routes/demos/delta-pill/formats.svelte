<script lang="ts">
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
</script>

<div class="flex flex-wrap items-baseline gap-x-8 gap-y-3 text-sm">
	<span class="flex items-baseline gap-2">
		<span class="font-semibold">214</span>
		<DeltaPill value={214} prior={209} />
	</span>
	<span class="flex items-baseline gap-2">
		<span class="font-semibold">$184.0K</span>
		<DeltaPill
			value={184_000}
			prior={161_000}
			format="currency"
			formatOptions={{ compact: true, decimals: 1 }}
		/>
	</span>
	<span class="flex items-baseline gap-2">
		<span class="font-semibold">7.4%</span>
		<DeltaPill value={0.074} prior={0.091} format="percent" />
	</span>
</div>
