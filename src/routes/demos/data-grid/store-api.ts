// A pretend server for the "Rows from a server" example: it holds every store, and answers with
// one page of them. It runs the grid's own search, filter and sort, as a server in Node could; any
// other server reads the same `filters` (see `ColumnFilter` for how a value is written).
import {
	facetsOf,
	filterRows,
	searchRows,
	sortRows,
	totalOf,
	type ColumnFilter,
	type FacetOption,
	type SortState
} from '$lib/registry/ui/data-grid/index.js';
import { columns, makeStores, type Store } from './stores.js';

export type StoreRequest = {
	query: string;
	filters: ColumnFilter[];
	sort: SortState;
	pageIndex: number;
	pageSize: number;
};

export type StorePage = {
	rows: Store[];
	/** Stores that match, on every page. */
	rowCount: number;
	/** Each total, over every store that matches. */
	totals: Record<string, number | null>;
	/** The values each filter list offers, counted among the stores the other filters let through. */
	facets: Record<string, FacetOption[]>;
};

let stores = makeStores(600);
const listed = columns.filter((c) => c.facet || c.type === 'tag' || c.type === 'person');

/** The answer itself, with no wait: the first page is in the page before any fetch. */
export function findStores({ query, filters, sort, pageIndex, pageSize }: StoreRequest): StorePage {
	const searched = searchRows(stores, columns, query);
	const found = sortRows(filterRows(searched, columns, filters), columns, sort);
	// A page past the end, as after a filter or an edit left fewer rows, is the last one.
	const at = Math.min(pageIndex, Math.max(0, Math.ceil(found.length / pageSize) - 1));
	return {
		rows: found.slice(at * pageSize, (at + 1) * pageSize),
		rowCount: found.length,
		totals: Object.fromEntries(
			columns.flatMap((c) => (c.total ? [[c.id, totalOf(c, found)]] : []))
		),
		facets: Object.fromEntries(
			listed.map((column) => {
				const others = filters.filter((f) => f.columnId !== column.id);
				return [column.id, facetsOf(column, stores, filterRows(searched, columns, others))];
			})
		)
	};
}

export const fetchStores = (request: StoreRequest) =>
	new Promise<StorePage>((resolve) => setTimeout(() => resolve(findStores(request)), 350));

/** Keeps the rows an edit changed. */
export function saveStores(changed: Store[]) {
	const byId = new Map(changed.map((store) => [store.id, store]));
	stores = stores.map((store) => byId.get(store.id) ?? store);
}
