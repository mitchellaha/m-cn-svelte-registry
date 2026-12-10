import type { ItemDocs } from '../../../docs/types.js';
import type { PageLoad } from './$types';

// One chunk per item: a page loads its own docs and examples, not every item's.
const modules = import.meta.glob<{ default: ItemDocs }>([
	'../../../docs/*.ts',
	'!../../../docs/index.ts',
	'!../../../docs/types.ts'
]);

export const load: PageLoad = async ({ data }) => {
	const load = modules[`../../../docs/${data.name}.ts`];
	return { ...data, entry: load ? (await load()).default : undefined };
};
