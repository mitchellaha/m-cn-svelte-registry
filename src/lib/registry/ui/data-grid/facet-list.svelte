<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import * as Command from '#lib/components/ui/command/index.js';
	import { cn } from '#lib/utils.js';
	import type { Facet } from './logic.js';
	import Chip from './chip.svelte';

	/**
	 * The values a column holds as a searchable checkbox list, each with how many rows hold it.
	 * Picking toggles a value; the list stays open, so several can be picked in a row.
	 */
	let {
		facets,
		picked,
		variant,
		onChange,
		'aria-label': ariaLabel = 'Values'
	}: {
		facets: Facet[];
		picked: string[];
		/** How a value shows: a tag pill, a person, or plain text. */
		variant: 'tag' | 'person' | 'text';
		onChange: (picked: string[]) => void;
		'aria-label'?: string;
	} = $props();

	let input = $state<HTMLElement | null>(null);
	// preventScroll: the popup is not placed yet, and the page would jump to where it starts.
	$effect(() => input?.focus({ preventScroll: true }));

	function toggle(value: string) {
		onChange(picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
	}
</script>

<!-- No initial scroll: it runs before the popup is placed and scrolls the page instead. -->
<Command.Root class="rounded-lg border" shouldFilter disableInitialScroll>
	<Command.Input bind:ref={input} placeholder="Search values" aria-label={ariaLabel} />
	<Command.List class="max-h-60">
		<Command.Empty>No values</Command.Empty>
		{#each facets as facet (facet.value)}
			{@const on = picked.includes(facet.value)}
			<Command.Item
				value={facet.value}
				keywords={[facet.label]}
				data-checked={on ? '' : undefined}
				onSelect={() => toggle(facet.value)}
				class="gap-2"
			>
				<!-- Mirrors Checkbox, so the whole row stays one Command item. -->
				<span
					class={cn(
						'grid size-3.5 shrink-0 place-content-center rounded-[calc(var(--radius-sm)-2px)] border border-input',
						on && 'border-primary bg-primary text-primary-foreground'
					)}
					aria-hidden="true"
				>
					{#if on}<CheckIcon class="size-3" />{/if}
				</span>
				<span class="sr-only">{on ? 'Picked:' : 'Not picked:'}</span>
				<span class="min-w-0 flex-1 truncate">
					{#if variant === 'text'}
						{facet.label}
					{:else}
						<Chip {variant} label={facet.label} tone={facet.tone} />
					{/if}
				</span>
				{#if facet.count !== undefined}
					<span class="ml-auto text-muted-foreground tabular-nums">{facet.count}</span>
				{/if}
			</Command.Item>
		{/each}
	</Command.List>
</Command.Root>
