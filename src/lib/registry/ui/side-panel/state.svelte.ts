import { createContext } from 'svelte';

/** Docked beside or below the page, or over it as a sheet (right) or a drawer (bottom). */
export type SidePanelLayout = 'docked' | 'sheet' | 'drawer';

type Source = { readonly layout: SidePanelLayout; close: () => void };

/** What the parts inside `SidePanel.Root` share. */
export class SidePanelState {
	#source: Source;

	/** Ids of the Title and the Description while they are mounted. They name a docked panel. */
	titleId = $state<string>();
	descriptionId = $state<string>();

	constructor(source: Source) {
		this.#source = source;
	}

	get layout() {
		return this.#source.layout;
	}

	close() {
		this.#source.close();
	}
}

const [get, set] = createContext<SidePanelState>();

export const setSidePanel = set;

/** The panel around a part of your own: its `layout`, and `close()`. */
export const useSidePanel = get;
