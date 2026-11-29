<script lang="ts" generics="Row">
	import * as Command from '#lib/components/ui/command/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import OptionChip from './option-chip.svelte';
	import type { ValueKind } from './filters.js';
	import type { FilterField, FilterValue } from './types.js';

	/** The editor inside the value popover: an option list, one or two number boxes, or a text box. */
	let {
		field,
		kind,
		value,
		onChange,
		onDone
	}: {
		field: FilterField<Row>;
		kind: ValueKind;
		value: FilterValue | undefined;
		onChange: (value: FilterValue) => void;
		/** Called when a single choice is picked or Enter is pressed. */
		onDone: () => void;
	} = $props();

	const chosen = $derived(Array.isArray(value) ? (value as string[]) : []);
	const range = $derived(
		(Array.isArray(value) ? value : [null, null]) as [number | null, number | null]
	);
	const num = (s: string) => (s.trim() === '' || isNaN(Number(s)) ? null : Number(s));

	function pick(option: string) {
		if (kind === 'one') {
			onChange([option]);
			onDone();
		} else
			onChange(chosen.includes(option) ? chosen.filter((v) => v !== option) : [...chosen, option]);
	}

	// Closes on key up, so the key is over before focus leaves: closing on key down let the same
	// press reach the button that took focus and reopen its menu. Only for a press that began
	// in the box: the Enter that picked the condition ends here too, and must not close it.
	let pressed = false;
	function enterDown(event: KeyboardEvent) {
		if (event.key === 'Enter') pressed = true;
	}
	function enter(event: KeyboardEvent) {
		if (event.key !== 'Enter') return;
		if (pressed) onDone();
		pressed = false;
	}
</script>

{#if field.type === 'option'}
	<Command.Root disableInitialScroll>
		{#if field.options.length > 6}
			<Command.Input placeholder="Search {field.label.toLowerCase()}..." />
		{/if}
		<Command.List>
			<Command.Empty>No match.</Command.Empty>
			<Command.Group>
				{#each field.options as option (option.value)}
					<Command.Item
						value="{option.label} {option.value}"
						data-checked={chosen.includes(option.value)}
						onSelect={() => pick(option.value)}
					>
						<span class="flex-1"><OptionChip {option} /></span>
					</Command.Item>
				{/each}
			</Command.Group>
		</Command.List>
	</Command.Root>
{:else if kind === 'range'}
	<div class="flex items-center gap-2 p-2">
		<Input
			type="number"
			aria-label="From"
			placeholder="From"
			value={range[0] ?? ''}
			oninput={(e) => onChange([num(e.currentTarget.value), range[1]])}
			onkeydown={enterDown}
			onkeyup={enter}
		/>
		<span class="text-xs text-muted-foreground">and</span>
		<Input
			type="number"
			aria-label="To"
			placeholder="To"
			value={range[1] ?? ''}
			oninput={(e) => onChange([range[0], num(e.currentTarget.value)])}
			onkeydown={enterDown}
			onkeyup={enter}
		/>
	</div>
{:else if kind === 'number'}
	<div class="p-2">
		<Input
			type="number"
			aria-label={field.label}
			placeholder="Value"
			value={typeof value === 'number' ? value : ''}
			oninput={(e) => onChange(num(e.currentTarget.value))}
			onkeydown={enterDown}
			onkeyup={enter}
		/>
	</div>
{:else}
	<div class="p-2">
		<Input
			aria-label={field.label}
			placeholder="Text"
			value={typeof value === 'string' ? value : ''}
			oninput={(e) => onChange(e.currentTarget.value)}
			onkeydown={enterDown}
			onkeyup={enter}
		/>
	</div>
{/if}
