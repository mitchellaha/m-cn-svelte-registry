<script lang="ts">
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
</script>

<div class="flex items-baseline gap-2 text-sm">
	<span class="font-semibold">$184,000</span>
	<DeltaPill value={184_000} prior={161_000} format="currency" windows={['Oct 2026', 'Sep 2026']} />
	<span class="text-xs text-muted-foreground">Hover or focus the pill</span>
</div>
