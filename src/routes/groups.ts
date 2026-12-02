import registry from '../../registry.json';

type Item = (typeof registry.items)[number];

const categoriesOf = (item: Item) => (item as { categories?: string[] }).categories ?? [];

// Sub-groups inside a group, by registry `categories`. An item with none of these sits at the
// top of its group, under no sub-heading.
const SUBGROUPS: Record<string, { category: string; label: string }[]> = {
	Components: [
		{ category: 'badges', label: 'Badges & Indicators' },
		{ category: 'cards', label: 'Cards' },
		{ category: 'data-display', label: 'Data Display' },
		{ category: 'actions', label: 'Actions & Inputs' },
		{ category: 'layout', label: 'Layout' }
	],
	Composites: [
		{ category: 'navigation', label: 'Navigation' },
		{ category: 'data-grid', label: 'Data Tables / Grids' }
	]
};

function group(label: string, items: Item[]) {
	const subgroups = SUBGROUPS[label] ?? [];
	const named = subgroups.map((s) => ({
		label: s.label as string | undefined,
		items: items.filter((i) => categoriesOf(i).includes(s.category))
	}));
	const rest = items.filter((i) => !subgroups.some((s) => categoriesOf(i).includes(s.category)));
	const sections = [{ label: undefined as string | undefined, items: rest }, ...named].filter(
		(s) => s.items.length
	);
	// `items` is every item in sidebar order, for pages that list the group flat.
	return { label, sections, items: sections.flatMap((s) => s.items) };
}

// Every page and the sidebar share this order.
export const groups = [
	group(
		'Components',
		registry.items.filter((i) => i.type === 'registry:ui')
	),
	group(
		'Composites',
		// Page-level blocks (categories: ["page"]) live on /blocks instead.
		registry.items.filter((i) => i.type === 'registry:block' && !categoriesOf(i).includes('page'))
	)
].filter((g) => g.items.length);

export type Group = (typeof groups)[number];
