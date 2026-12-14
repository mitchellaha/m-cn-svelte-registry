<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type MeterBarProps = WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> & {
		/** Hides the bar from assistive tech and the Tab order, for one beside a list of the same figures. */
		decorative?: boolean;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { meterToneVariants } from './meter.svelte';
	import { shadeOf } from './shade.js';
	import { useMeter } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		decorative = false,
		onkeydown,
		onblur,
		...restProps
	}: MeterBarProps = $props();

	const meter = useMeter();
	// Over its total, the bar is as long as the parts need.
	const whole = $derived(Math.max(meter.total, meter.used));
	// Out of 100: flex-grow values that add up to less than 1 would leave the bar short.
	const grow = (value: number) => (whole === 0 ? 100 : (value / whole) * 100);

	type BarEvent<E extends Event> = E & { currentTarget: EventTarget & HTMLDivElement };

	function step(e: BarEvent<KeyboardEvent>) {
		onkeydown?.(e);
		// With a modifier the keys are the browser's: Alt+Left and Cmd+Left go back.
		if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		// Parts with no length are not drawn, so the keys skip them.
		const drawn = meter.parts.filter((p) => p.value > 0);
		const last = drawn.length - 1;
		const at = drawn.findIndex((p) => p.label === meter.active);
		const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
		let to: number;
		if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) to = Math.min(last, at + 1);
		else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) to = at < 0 ? last : Math.max(0, at - 1);
		else if (e.key === 'Home') to = 0;
		else if (e.key === 'End') to = last;
		else if (e.key === 'Escape' && at >= 0) to = -1;
		else return;
		e.preventDefault();
		meter.active = drawn[to]?.label ?? null;
	}

	// Focusable so a keyboard can step through the parts; the value text then names the part.
	const a11y = $derived(
		decorative
			? { 'aria-hidden': true, onkeydown, onblur }
			: {
					role: 'meter',
					tabindex: 0,
					'aria-labelledby': restProps['aria-label'] ? undefined : meter.labelId,
					'aria-valuemin': 0,
					'aria-valuemax': meter.total,
					'aria-valuenow': Math.min(meter.used, meter.total),
					'aria-valuetext': meter.readout,
					onkeydown: step,
					onblur: (e: BarEvent<FocusEvent>) => {
						onblur?.(e);
						meter.active = null;
					}
				}
	);
</script>

<div
	bind:this={ref}
	data-slot="meter-bar"
	class={cn(
		'reveal flex h-2.5 gap-0.5 overflow-hidden rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
		className
	)}
	{...a11y}
	{...restProps}
>
	{#each meter.parts as part, i (part.label)}
		{@const dim = meter.active != null && meter.active !== part.label}
		{#if part.value > 0}
			<!-- flex-grow is a layout property, but the bar is thin and nothing depends on its parts. -->
			<span
				role="presentation"
				class={cn(
					'relative min-w-1 basis-0 transition-[flex-grow] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
					part.tone && meterToneVariants({ tone: part.tone })
				)}
				style:flex-grow={grow(part.value)}
				{...meter.hover(part)}
			>
				<span
					class="absolute inset-0 bg-(--meter-tone) transition-opacity"
					style:opacity={dim ? 0.1 : part.tone ? 1 : shadeOf(i)}
				></span>
			</span>
		{/if}
	{/each}
	{#if meter.free > 0 || whole === 0}
		<span class="basis-0 bg-foreground/10" style:flex-grow={grow(meter.free)}></span>
	{/if}
</div>

<style>
	.reveal {
		animation: reveal 280ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	@keyframes reveal {
		from {
			clip-path: inset(0 100% 0 0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.reveal {
			animation: none;
		}
	}
</style>
