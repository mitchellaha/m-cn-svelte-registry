<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';

	/** How much of a column is filled in: a bar and a percentage. Made for the second header row. */
	let { value, label = 'filled' }: { value: number; label?: string } = $props();

	const percent = $derived(Math.round(Math.min(1, Math.max(0, value)) * 100));
	const full = $derived(percent === 100);
</script>

<span class="flex w-full min-w-0 items-center gap-2" title="{percent}% {label}">
	<span
		class="h-0.5 max-w-12 min-w-4 flex-1 overflow-hidden rounded-full bg-muted"
		aria-hidden="true"
	>
		<!-- Width, not scale: the bar's rounded end would stretch under a transform. -->
		<span
			class="block h-full rounded-full bg-emerald-600 transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none dark:bg-emerald-400"
			style:width="{percent}%"
		></span>
	</span>
	<span
		class="flex items-center gap-0.5 tabular-nums {full
			? 'text-emerald-700 dark:text-emerald-300'
			: ''}"
	>
		{#if full}<CheckIcon class="size-3" aria-hidden="true" />{/if}
		{percent}%<span class="sr-only"> {label}</span>
	</span>
</span>
