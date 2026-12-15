<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { ATTAINMENT_GOOD } from './derive.js';

	/** Plan attainment as a ring. Green once the group is within a fifth of plan. */
	let { value }: { value: number } = $props();

	const r = 7;
	const c = 2 * Math.PI * r;
	const good = $derived(value >= ATTAINMENT_GOOD);
	const pct = $derived(Math.round(value * 100));
</script>

<span
	class={cn(
		'inline-flex items-center gap-1.5 text-xs tabular-nums',
		good ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
	)}
	title={`${pct}% of plan attained, ${good ? 'at or above' : 'below'} ${Math.round(ATTAINMENT_GOOD * 100)}%`}
>
	<svg viewBox="0 0 18 18" class="size-4 -rotate-90" aria-hidden="true">
		<circle cx="9" cy="9" {r} fill="none" stroke-width="2" class="stroke-muted" />
		<circle
			cx="9"
			cy="9"
			{r}
			fill="none"
			stroke-width="2"
			stroke-linecap="round"
			stroke-dasharray={`${c * value} ${c}`}
			class={good
				? 'stroke-emerald-600 dark:stroke-emerald-400'
				: 'stroke-amber-600 dark:stroke-amber-400'}
		/>
	</svg>
	{pct}%
	<span class="sr-only">
		of plan attained, {good ? 'at or above' : 'below'}
		{Math.round(ATTAINMENT_GOOD * 100)}%
	</span>
</span>
