<script lang="ts">
	import { cn } from '#lib/utils.js';
	import type { TagTone } from './types.js';

	/** A tag pill, a person with an initial, or a domain: the same in cells, pickers and filters. */
	let {
		variant,
		label,
		tone = 'gray'
	}: { variant: 'tag' | 'person' | 'domain'; label: string; tone?: TagTone } = $props();

	const DOT: Record<TagTone, string> = {
		gray: 'bg-zinc-400',
		blue: 'bg-blue-500',
		green: 'bg-emerald-500',
		amber: 'bg-amber-500',
		red: 'bg-red-500',
		violet: 'bg-violet-500'
	};
</script>

{#if variant === 'tag'}
	<span
		class="inline-flex h-5 min-w-0 items-center gap-1.5 rounded-sm bg-muted px-2 whitespace-nowrap"
	>
		<span class={cn('size-1.5 shrink-0 rounded-full', DOT[tone])}></span>
		<span class="truncate">{label}</span>
	</span>
{:else if variant === 'person'}
	<span class="inline-flex min-w-0 items-center gap-[5px]">
		<span
			class="grid size-3.5 shrink-0 place-content-center rounded-full bg-muted text-[7px] leading-none font-semibold text-muted-foreground ring-1 ring-border ring-inset"
			aria-hidden="true"
		>
			{label.trim().charAt(0).toUpperCase()}
		</span>
		<span class="truncate">{label}</span>
	</span>
{:else}
	<span class="inline-flex h-5 max-w-full items-center rounded-full border px-2">
		<span class="truncate">{label}</span>
	</span>
{/if}
