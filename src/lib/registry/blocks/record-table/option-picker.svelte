<script lang="ts">
	import * as Command from '#lib/components/ui/command/index.js';
	import RecordChip from './record-chip.svelte';
	import type { ColumnOption } from './types.js';

	/** A searchable list of a column's options. The same in a cell and in a filter. */
	let {
		options,
		value = null,
		variant = 'tag',
		onPick,
		'aria-label': ariaLabel = 'Choose value'
	}: {
		options: ColumnOption[];
		value?: string | null;
		/** "person" shows an initial and the name, "tag" the pill. */
		variant?: 'tag' | 'person';
		onPick: (value: string) => void;
		'aria-label'?: string;
	} = $props();

	let input = $state<HTMLElement | null>(null);
	// Shown inside a form as well as a popup, so it takes focus itself.
	// preventScroll: the popup is not placed yet, and the page would jump to where it starts.
	$effect(() => input?.focus({ preventScroll: true }));
</script>

<!-- No initial scroll: it runs before the popup is placed and scrolls the page instead. -->
<Command.Root value={value ?? ''} class="rounded-lg" disableInitialScroll>
	<Command.Input bind:ref={input} placeholder="Search" aria-label={ariaLabel} />
	<Command.List class="max-h-64">
		<Command.Empty>No results</Command.Empty>
		{#each options as option (option.value)}
			<Command.Item
				value={option.value}
				keywords={[option.label ?? option.value]}
				onSelect={() => onPick(option.value)}
			>
				<RecordChip {variant} label={option.label ?? option.value} tone={option.tone} />
			</Command.Item>
		{/each}
	</Command.List>
</Command.Root>
