import { createContext } from 'svelte';
import type { AppShellPanel, AppShellRegion } from './types.js';

/** What a component inside `<AppShell>` can do with its panels. */
export type AppShellContext = {
	/** Id of the open right-hand panel, or null. */
	readonly panel: AppShellPanel | null;
	/** Id of the open bottom panel, or null. */
	readonly bottomPanel: AppShellPanel | null;
	/** Opens a panel in the region its `ShellPanel` sits in, replacing what was open there. */
	open: (id: AppShellPanel) => void;
	close: (id: AppShellPanel) => void;
	toggle: (id: AppShellPanel) => void;
	isOpen: (id: AppShellPanel) => boolean;
	/** Used by `ShellPanel`: the element it portals into, null while that region is closed. */
	body: (region: AppShellRegion) => HTMLElement | null;
	/**
	 * Used by `ShellPanel`. Returns a function that unregisters it, or null when another
	 * ShellPanel already has the id (the first one wins).
	 */
	register: (id: AppShellPanel, region: AppShellRegion, title: () => string) => (() => void) | null;
};

/** Throws when called outside `<AppShell>`. */
export const [useAppShell, setAppShellContext] = createContext<AppShellContext>();
