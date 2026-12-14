// Sample data: invented stores with a month of sales against a plan.
import type { GridColumn } from '$lib/registry/ui/data-grid/index.js';

export type Store = {
	id: string;
	name: string;
	region: string;
	district: string;
	manager: string;
	status: string;
	sales: number;
	profit: number;
	plan: number;
};

const DISTRICTS: [region: string, district: string, managers: [string, string]][] = [
	['North', 'Ironwood', ['Nadia Okafor', 'Theo Marsh']],
	['North', 'Lakeside', ['Ravi Kapoor', 'Nadia Okafor']],
	['North', 'Summit', ['Theo Marsh', 'Ines Baptiste']],
	['East', 'Colonial', ['Morgan Ellis', 'Ines Baptiste']],
	['East', 'Harbor', ['Priya Natarajan', 'Morgan Ellis']],
	['East', 'Piedmont', ['Sam Ortiz', 'Priya Natarajan']],
	['South', 'Delta', ['Lena Vogt', 'Sam Ortiz']],
	['South', 'Gulf', ['Jo Whitaker', 'Lena Vogt']],
	['South', 'Magnolia', ['Dev Patel', 'Jo Whitaker']],
	['West', 'Cascade', ['Clara Bishop', 'Dev Patel']],
	['West', 'Mesa', ['Ray Dunn', 'Clara Bishop']],
	['West', 'Pacific', ['Noor Haddad', 'Ray Dunn']]
];
const FIRST =
	'Alder Amber Bay Birch Bridge Canyon Cedar Clover Copper Fern Glen Granite Hazel Juniper Linden Maple Orchard Quarry River Stone'.split(
		' '
	);
const SECOND =
	'Bend Corner Court Creek Crossing Cross Field Gate Grove Heights Hill Hollow Junction Landing Lane Market Meadow Mill Park Plaza Point Pond Ridge Row Run Square Station Terrace Village Walk'.split(
		' '
	);

// A fixed seed, so the prerendered page and the browser agree.
function random(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function makeStores(count = 600): Store[] {
	const rnd = random(20261214);
	return Array.from({ length: count }, (_, i) => {
		const [region, district, managers] = DISTRICTS[i % 12];
		const plan = Math.round((28_000 + rnd() * 92_000) / 500) * 500;
		const sales = Math.round(plan * (0.76 + rnd() * 0.42));
		const profit = Math.round(sales * (0.16 + rnd() * 0.24));
		const ratio = sales / plan;
		const status =
			rnd() < 0.05 ? 'paused' : ratio < 0.84 ? 'risk' : ratio < 0.94 ? 'watch' : 'track';
		return {
			id: `s${i + 1}`,
			name: `${FIRST[i % 20]} ${SECOND[(Math.floor(i / 20) * 3 + i) % 30]}`,
			region,
			district,
			manager: managers[rnd() < 0.6 ? 0 : 1],
			status,
			sales,
			profit,
			plan
		};
	});
}

const people = [...new Set(DISTRICTS.flatMap((d) => d[2]))].sort();
const regionOf = (district: string) => DISTRICTS.find((d) => d[1] === district)?.[0] ?? '';

export const columns: GridColumn<Store>[] = [
	{
		id: 'name',
		header: 'Store',
		type: 'text',
		accessor: (s) => s.name,
		editable: true,
		placeholder: 'New store',
		width: 232
	},
	{
		id: 'region',
		header: 'Region',
		type: 'text',
		accessor: (s) => s.region,
		facet: true,
		width: 96,
		groupable: true
	},
	{
		id: 'district',
		header: 'District',
		type: 'text',
		accessor: (s) => s.district,
		facet: true,
		editable: true,
		options: DISTRICTS.map(([, value]) => ({ value })),
		width: 108,
		groupable: true,
		// A district sits in one region, so moving a store to another moves its region too.
		write: (store, value) => ({
			...store,
			district: String(value),
			region: regionOf(String(value))
		})
	},
	{
		id: 'manager',
		header: 'Manager',
		type: 'person',
		accessor: (s) => s.manager,
		width: 148,
		groupable: true,
		editable: true,
		options: people.map((value) => ({ value }))
	},
	{
		id: 'status',
		header: 'Status',
		type: 'tag',
		accessor: (s) => s.status,
		width: 116,
		groupable: true,
		editable: true,
		options: [
			{ value: 'risk', label: 'At risk', tone: 'red' },
			{ value: 'watch', label: 'Watch', tone: 'amber' },
			{ value: 'track', label: 'On track', tone: 'emerald' },
			{ value: 'paused', label: 'Paused', tone: 'violet' }
		],
		summary: (rows) => `${rows.filter((r) => r.status === 'risk').length} at risk`
	},
	{
		id: 'sales',
		header: 'Sales',
		type: 'currency',
		band: 'October',
		accessor: (s) => s.sales,
		width: 112,
		editable: true,
		total: 'sum'
	},
	{
		id: 'profit',
		header: 'Profit',
		type: 'currency',
		band: 'October',
		accessor: (s) => s.profit,
		width: 104,
		editable: true,
		total: 'sum'
	},
	{
		id: 'margin',
		header: 'Margin',
		type: 'percent',
		band: 'October',
		accessor: (s) => (s.sales ? s.profit / s.sales : null),
		width: 84,
		total: { of: (s) => s.profit, per: (s) => s.sales }
	},
	{
		id: 'plan',
		header: 'Plan',
		type: 'currency',
		band: 'Against plan',
		accessor: (s) => s.plan,
		width: 112,
		editable: true,
		total: 'sum'
	},
	{
		id: 'attainment',
		header: 'Attained',
		type: 'percent',
		band: 'Against plan',
		accessor: (s) => (s.plan ? s.sales / s.plan : null),
		width: 92,
		total: { of: (s) => s.sales, per: (s) => s.plan }
	},
	{
		id: 'gap',
		header: 'Gap',
		type: 'currency',
		band: 'Against plan',
		accessor: (s) => s.sales - s.plan,
		width: 108,
		total: 'sum'
	}
];

let added = 0;
/** An empty store that already fits the section it is added to. */
export function newStore(within: Record<string, string>): Store {
	const [region, district, managers] =
		DISTRICTS.find(
			(d) =>
				(!within.district || d[1] === within.district) && (!within.region || d[0] === within.region)
		) ?? DISTRICTS[0];
	return {
		id: `new${++added}`,
		name: '',
		region,
		district,
		manager: within.manager ?? managers[0],
		status: within.status ?? 'track',
		sales: 0,
		profit: 0,
		plan: 0
	};
}

/** The same store again, under its own id. */
export const copyOf = (store: Store): Store => ({ ...store, id: `new${++added}` });
