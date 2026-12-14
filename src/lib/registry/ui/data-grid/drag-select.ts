// Tick several rows by dragging down the checkbox column, as in a mail list.
// Every row the pointer passes gets the state the first one got. Shift-click ticks
// everything between the last box and this one. Near an edge the viewport scrolls.
// A plain click without movement is left to the checkbox.

export type DragSelectOptions = {
	/** Row ids in display order. */
	ids: () => string[];
	selection: () => string[];
	setSelection: (ids: string[]) => void;
	/** The selection while the drag runs; `null` when it ends. */
	preview: (ids: string[] | null) => void;
	viewport: () => HTMLElement | null;
	/**
	 * The place in `ids` at a height on screen, for a drag that began at `from`. Without it the row
	 * is the one under the pointer (`data-ri`), which fails where something covers the rows.
	 */
	rowAt?: (y: number, from: number) => number;
	/** Heights of what covers the rows at the top and the bottom of the viewport. */
	covered?: () => { top: number; bottom: number };
};

const EDGE = 36;
const SPEED = 14;

export function createDragSelect(options: DragSelectOptions) {
	// The row last ticked, by id: a sort or a filter between two clicks moves its index.
	let anchor: string | null = null;
	let cleanup: (() => void) | null = null;

	// Keeps the display order, so the selection reads the same however it was made.
	function pick(from: number, to: number, on: boolean, base: string[]) {
		const list = options.ids();
		const shown = new Set(list);
		const set = new Set(base);
		for (const id of list.slice(Math.min(from, to), Math.max(from, to) + 1)) {
			if (on) set.add(id);
			else set.delete(id);
		}
		return [
			...base.filter((id) => set.has(id) && !shown.has(id)),
			...list.filter((id) => set.has(id))
		];
	}

	// The click that ends a drag or a shift-click must not toggle the box back.
	function swallowNextClick() {
		const stop = (event: MouseEvent) => {
			event.preventDefault();
			event.stopPropagation();
		};
		window.addEventListener('click', stop, { capture: true, once: true });
		setTimeout(() => window.removeEventListener('click', stop, true), 0);
	}

	function pointerdown(event: PointerEvent, index: number) {
		if (event.button !== 0 || event.pointerType === 'touch') return;
		const id = options.ids()[index];
		if (id === undefined) return;
		const base = options.selection();

		const from = anchor === null ? -1 : options.ids().indexOf(anchor);
		if (event.shiftKey && from >= 0) {
			event.preventDefault();
			options.setSelection(pick(from, index, true, base));
			anchor = id;
			swallowNextClick();
			return;
		}

		anchor = id;
		const on = !base.includes(id);
		let last = index;
		let moved = false;
		let pointer = { x: event.clientX, y: event.clientY };
		let frame = 0;
		let dirty = false;
		let latest: string[] | null = null;
		const viewport = options.viewport();

		const update = () => {
			const under = () => {
				const row = document
					.elementFromPoint(pointer.x, pointer.y)
					?.closest<HTMLElement>('[data-ri]');
				return row ? Number(row.dataset.ri) : null;
			};
			const at = options.rowAt ? options.rowAt(pointer.y, index) : under();
			if (at === null || at === last) return;
			if (!moved) {
				moved = true;
				viewport?.setAttribute('data-drag-selecting', '');
			}
			last = at;
			latest = pick(index, at, on, base);
			options.preview(latest);
		};

		// One update a frame: the pointer moves more often than the screen paints.
		const tick = () => {
			if (dirty) {
				dirty = false;
				update();
			}
			if (viewport && moved) {
				const box = viewport.getBoundingClientRect();
				const { top, bottom } = options.covered?.() ?? { top: 0, bottom: 0 };
				const up = pointer.y < box.top + top + EDGE;
				const down = pointer.y > box.bottom - bottom - EDGE;
				const dy = up ? -SPEED : down ? SPEED : 0;
				if (dy) {
					viewport.scrollTop += dy;
					update();
				}
			}
			frame = requestAnimationFrame(tick);
		};
		const move = (next: PointerEvent) => {
			pointer = { x: next.clientX, y: next.clientY };
			dirty = true;
		};
		const up = () => {
			if (dirty) update();
			if (latest) options.setSelection(latest);
			options.preview(null);
			cleanup?.();
			if (moved) swallowNextClick();
		};

		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up, { once: true });
		window.addEventListener('pointercancel', up, { once: true });
		frame = requestAnimationFrame(tick);
		cleanup = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
			cancelAnimationFrame(frame);
			viewport?.removeAttribute('data-drag-selecting');
			cleanup = null;
		};
	}

	return { pointerdown, destroy: () => cleanup?.() };
}
