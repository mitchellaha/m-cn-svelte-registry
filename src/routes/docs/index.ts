import recordTable from './record-table.js';
import type { ItemDocs } from './types.js';

// Items with an entry get the full docs page; the rest keep description, preview and install.
export const docs: Record<string, ItemDocs> = {
	'record-table': recordTable
};

// Code on the page shows the paths the CLI installs to, not the ones this repo uses.
export const displaySource = (source: string) =>
	source
		.replaceAll('$lib/registry/blocks/', '#lib/components/')
		.replaceAll('$lib/registry/ui/', '#lib/components/ui/');
