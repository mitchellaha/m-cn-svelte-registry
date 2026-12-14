<!-- Every part by name and value, then the free space. Pointing at one picks it out in the bar. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { type WithElementRef, cn } from '#lib/utils.js';
	import Swatch from './meter-swatch.svelte';
	import { useMeter } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<
		Omit<HTMLAttributes<HTMLUListElement>, 'children'>,
		HTMLUListElement
	> = $props();

	const meter = useMeter();
</script>

{#snippet text(label: string, value: number)}
	<span class="font-medium">{label}</span>
	<span class="text-muted-foreground tabular-nums">{meter.amount(value)}</span>
{/snippet}

<ul
	bind:this={ref}
	data-slot="meter-legend"
	class={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs', className)}
	{...restProps}
>
	{#each meter.parts as part, i (part.label)}
		<li
			class={cn(
				'flex items-center gap-1.5 transition-opacity',
				meter.active != null && meter.active !== part.label && 'opacity-50'
			)}
			{...meter.hover(part)}
		>
			<Swatch step={i} tone={part.tone} solid={!!part.tone} />
			{@render text(part.label, part.value)}
		</li>
	{/each}
	{#if meter.free > 0}
		<li
			class={cn(
				'flex items-center gap-1.5 transition-opacity',
				meter.active != null && 'opacity-50'
			)}
		>
			<span
				class="size-2.5 shrink-0 rounded-[calc(var(--radius-sm)/2)] bg-foreground/10"
				aria-hidden="true"
			></span>
			{@render text(meter.freeLabel, meter.free)}
		</li>
	{/if}
</ul>
