<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { MAX_COLUMN_WIDTH, MIN_COLUMN_WIDTH, clampWidth } from './logic.js';

	/**
	 * The drag handle on a header cell's right edge. Drag to resize, double-click to go back to the
	 * column's own width. Focused, the arrow keys step 16px (64px with Shift) and Enter or
	 * Backspace resets. Events stop here, so the grid does not also start a column move or a sort.
	 */
	let {
		width,
		min = MIN_COLUMN_WIDTH,
		label,
		onResize,
		onReset
	}: {
		/** Pixels: the width the column shows at now. */
		width: number;
		/** Pixels: the narrowest it can be dragged (the column's `minWidth`). */
		min?: number;
		/** The column's header, for the screen reader name. */
		label: string;
		onResize: (px: number) => void;
		onReset: () => void;
	} = $props();

	let start: { x: number; width: number } | null = $state(null);

	function down(event: PointerEvent) {
		if (event.button !== 0) return;
		event.stopPropagation();
		event.preventDefault();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		start = { x: event.clientX, width };
	}

	function move(event: PointerEvent) {
		if (!start) return;
		event.stopPropagation();
		onResize(clampWidth(start.width + event.clientX - start.x, min));
	}

	function up(event: PointerEvent) {
		if (!start) return;
		event.stopPropagation();
		start = null;
	}

	function key(event: KeyboardEvent) {
		const step = event.shiftKey ? 64 : 16;
		if (event.key === 'ArrowLeft') onResize(clampWidth(width - step, min));
		else if (event.key === 'ArrowRight') onResize(clampWidth(width + step, min));
		else if (event.key === 'Enter' || event.key === 'Backspace') onReset();
		else return;
		event.preventDefault();
		event.stopPropagation();
	}
</script>

<!-- A focusable separator with a value is ARIA's window splitter pattern; Svelte's a11y rules
     count every separator as static. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
	role="separator"
	aria-orientation="vertical"
	aria-label="Resize {label}"
	aria-valuenow={Math.round(width)}
	aria-valuemin={min}
	aria-valuemax={MAX_COLUMN_WIDTH}
	tabindex="0"
	data-resizing={start ? '' : undefined}
	class={cn(
		'absolute inset-y-0 right-0 z-20 w-2 cursor-col-resize touch-none outline-none select-none',
		'after:absolute after:inset-y-1.5 after:right-0 after:w-0.5 after:rounded-full',
		'hover:after:bg-primary/50 focus-visible:after:bg-primary data-resizing:after:bg-primary'
	)}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onclick={(event) => event.stopPropagation()}
	ondblclick={(event) => {
		event.stopPropagation();
		onReset();
	}}
	onkeydown={key}
></div>
