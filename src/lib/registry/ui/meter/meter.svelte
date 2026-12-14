<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';
	import type { MeterPart, MeterState } from './state.svelte.js';

	// Only sets the colour variable the parts draw in, so a single part can override it.
	export const meterToneVariants = tv({
		variants: {
			tone: {
				neutral: '[--meter-tone:var(--muted-foreground)]',
				red: '[--meter-tone:var(--color-red-600)] dark:[--meter-tone:var(--color-red-400)]',
				pink: '[--meter-tone:var(--color-pink-600)] dark:[--meter-tone:var(--color-pink-400)]',
				orange:
					'[--meter-tone:var(--color-orange-600)] dark:[--meter-tone:var(--color-orange-400)]',
				amber: '[--meter-tone:var(--color-amber-600)] dark:[--meter-tone:var(--color-amber-400)]',
				lime: '[--meter-tone:var(--color-lime-600)] dark:[--meter-tone:var(--color-lime-400)]',
				emerald:
					'[--meter-tone:var(--color-emerald-600)] dark:[--meter-tone:var(--color-emerald-400)]',
				sky: '[--meter-tone:var(--color-sky-600)] dark:[--meter-tone:var(--color-sky-400)]',
				violet: '[--meter-tone:var(--color-violet-600)] dark:[--meter-tone:var(--color-violet-400)]'
			}
		}
	});

	export type MeterTone = NonNullable<VariantProps<typeof meterToneVariants>['tone']>;

	export type MeterProps = WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> & {
		/** Drawn in the order given. */
		parts: MeterPart[];
		/** What the whole bar stands for; the rest is drawn as free space. Unset, the parts fill the bar. */
		total?: number;
		/** Follows every value, such as "GB". */
		unit?: string;
		/** How values are written. Default: grouped digits. */
		format?: (value: number) => string;
		/** Names the free space. */
		freeLabel?: string;
		/** Colour of the parts with no tone of their own. */
		tone?: MeterTone;
		/** The label of the part picked out, by pointer or arrow keys. */
		active?: string | null;
		/** The parts. Takes the shared state, for a part of your own. */
		children?: Snippet<[MeterState]>;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { MeterState as State, setMeter } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		parts,
		total,
		unit,
		format = (value) => value.toLocaleString('en-US'),
		freeLabel = 'Free',
		tone = 'neutral',
		active = $bindable(null),
		children,
		...restProps
	}: MeterProps = $props();

	const id = $props.id();
	const meter = new State(
		{
			get parts() {
				return parts;
			},
			get total() {
				return total;
			},
			get unit() {
				return unit;
			},
			get format() {
				return format;
			},
			get freeLabel() {
				return freeLabel;
			},
			get active() {
				return active;
			},
			set active(label) {
				active = label;
			}
		},
		id
	);
	setMeter(meter);
</script>

<div
	bind:this={ref}
	data-slot="meter"
	class={cn('flex w-full min-w-0 flex-col gap-2', meterToneVariants({ tone }), className)}
	{...restProps}
>
	{@render children?.(meter)}
</div>
