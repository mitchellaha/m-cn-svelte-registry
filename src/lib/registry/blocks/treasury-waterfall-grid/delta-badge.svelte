<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { cn } from '#lib/utils.js';
	import { SEVERE_MISS_PCT } from './derive.js';

	/**
	 * A line's worst month against plan. Red once an unfavorable miss is severe, amber otherwise,
	 * never green: it flags how big a miss is, where `delta-pill` shows better or worse.
	 */
	let { delta }: { delta: number } = $props();

	const severe = $derived(delta <= -SEVERE_MISS_PCT);
</script>

<Badge
	variant="secondary"
	class={cn(
		'tabular-nums',
		severe
			? 'bg-destructive/10 text-destructive dark:bg-destructive/20'
			: 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
	)}
>
	{delta > 0 ? '+' : ''}{delta}%
	{#if severe}
		<TriangleAlertIcon data-icon="inline-end" />
	{:else}
		<InfoIcon data-icon="inline-end" />
	{/if}
</Badge>
