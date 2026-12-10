<script lang="ts">
	import { PeriodTrack } from '$lib/registry/ui/period-track/index.js';

	const periods = [
		{ label: 'Jan', start: 0, end: 31 },
		{ label: 'Feb', start: 31, end: 59 },
		{ label: 'Mar', start: 59, end: 90 }
	];
	const segments = [{ start: 20, end: 75, tone: 'emerald' as const }];
</script>

<div class="flex w-full max-w-md flex-col gap-4">
	<div>
		<p class="mb-1 text-xs text-muted-foreground">dense</p>
		<PeriodTrack {periods} {segments} dense aria-label="Running, dense" />
	</div>
	<div>
		<p class="mb-1 text-xs text-muted-foreground">hideLabels</p>
		<PeriodTrack {periods} {segments} hideLabels aria-label="Running, no labels" />
	</div>
</div>
