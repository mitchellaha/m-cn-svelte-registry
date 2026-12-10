import type { Component } from 'svelte';

export type CodeLang = 'svelte' | 'typescript' | 'css' | 'bash';

/** A snippet written inline in the docs file. */
export type Snippet = { lang: CodeLang; code: string; file?: string };

export type PropRow = { name: string; type: string; default?: string; description: string };

export type ItemDocs = {
	/** One sentence under the title. `registry.json`'s description stays the published one. */
	lead: string;
	/** Steps after the install command, like a line to add to the stylesheet. */
	setup?: { text: string; snippet?: Snippet }[];
	usage: Snippet[];
	features: { title: string; items: string[] }[];
	examples: {
		id: string;
		title: string;
		description: string;
		component: Component;
		/** Path from the repo root, read and highlighted at prerender. */
		file: string;
	}[];
	api: { title: string; description?: string; rows: PropRow[] }[];
};

/** Highlighted at prerender. */
export type Code = { source: string; html: string; lang: CodeLang; file?: string };

export type TocItem = { id: string; label: string; depth: 1 | 2 };
