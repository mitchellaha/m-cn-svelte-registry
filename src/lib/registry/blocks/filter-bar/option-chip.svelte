<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { CHIP_TONES } from './filters.js';
	import type { FilterOption } from './types.js';

	let { option, class: className }: { option: FilterOption; class?: string } = $props();
</script>

<span
	class={cn(
		'inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3',
		CHIP_TONES[option.tone ?? 'neutral'],
		className
	)}
>
	{#if option.icon}
		<option.icon />
	{:else}
		<span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
	{/if}
	{option.label}
</span>
