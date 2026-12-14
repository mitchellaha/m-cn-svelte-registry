<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import SearchIcon from '@lucide/svelte/icons/search';
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import { cn } from '#lib/utils.js';

	let {
		value = $bindable(''),
		ref = $bindable(null),
		placeholder = 'Search...',
		class: className,
		children,
		...restProps
	}: Omit<
		HTMLInputAttributes,
		'value' | 'children' | 'class' | 'type' | 'files' | 'placeholder'
	> & {
		value?: string;
		/** The input element, for focusing it from a shortcut. */
		ref?: HTMLInputElement | null;
		placeholder?: string;
		class?: string;
		/** Shown at the end of the box, such as a `Kbd` hint. */
		children?: Snippet;
	} = $props();
</script>

<InputGroup.Root data-grid="search" class={cn('w-full max-w-sm', className)}>
	<InputGroup.Addon>
		<SearchIcon />
	</InputGroup.Addon>
	<InputGroup.Input {placeholder} bind:value bind:ref {...restProps} />
	{#if children}
		<InputGroup.Addon align="inline-end">{@render children()}</InputGroup.Addon>
	{/if}
</InputGroup.Root>
