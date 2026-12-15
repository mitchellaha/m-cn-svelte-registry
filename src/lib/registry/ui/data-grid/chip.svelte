<script lang="ts">
	import { cn } from '#lib/utils.js';
	import type { TagTone } from './types.js';

	/** A tag pill, a person with an initial, or a domain: the same in cells, pickers and filters. */
	let {
		variant,
		label,
		tone = 'neutral',
		class: className
	}: {
		variant: 'tag' | 'person' | 'domain';
		label: string;
		tone?: TagTone;
		class?: string;
	} = $props();

	const DOT: Record<TagTone, string> = {
		neutral: 'bg-muted-foreground',
		sky: 'bg-sky-600 dark:bg-sky-400',
		emerald: 'bg-emerald-600 dark:bg-emerald-400',
		amber: 'bg-amber-600 dark:bg-amber-400',
		red: 'bg-red-600 dark:bg-red-400',
		violet: 'bg-violet-600 dark:bg-violet-400'
	};
</script>

{#if variant === 'tag'}
	<span
		class={cn(
			'inline-flex h-5 min-w-0 items-center gap-1.5 rounded-sm bg-muted px-2 whitespace-nowrap',
			className
		)}
	>
		<span class={cn('size-1.5 shrink-0 rounded-full', DOT[tone])}></span>
		<span class="truncate">{label}</span>
	</span>
{:else if variant === 'person'}
	<span class={cn('inline-flex min-w-0 items-center gap-1.25', className)}>
		<span
			class="grid size-3.5 shrink-0 place-content-center rounded-full bg-muted text-[7px] leading-none font-semibold text-muted-foreground ring-1 ring-border ring-inset"
			aria-hidden="true"
		>
			{label.trim().charAt(0).toUpperCase()}
		</span>
		<span class="truncate">{label}</span>
	</span>
{:else}
	<span class={cn('inline-flex h-5 max-w-full items-center rounded-full border px-2', className)}>
		<span class="truncate">{label}</span>
	</span>
{/if}
