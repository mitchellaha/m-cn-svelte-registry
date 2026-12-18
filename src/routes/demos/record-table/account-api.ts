// A pretend server for the "Rows from a server" example: it holds every account and answers with
// one page at a time, after a wait. It runs the table's own search, filter and sort, as a server in
// Node could; any other server reads the same `filters` (see `ColumnFilter` for how a value is written).
import {
	facetsOf,
	filterRows,
	searchRows,
	sortRows,
	type ColumnFilter,
	type FacetOption,
	type SortState
} from '$lib/registry/ui/data-grid/index.js';
import {
	accountColumns,
	accountRows,
	type Account
} from '$lib/registry/blocks/record-table/record-table-data.js';

/** An account with the figure only the server works out, when asked for it. */
export type ServerAccount = Account & { forecast?: number | null };

export type AccountRequest = {
	query: string;
	filters: ColumnFilter[];
	sort: SortState;
	/** Where the page starts. */
	offset: number;
	limit: number;
	/** Also work out the forecast. */
	forecast: boolean;
};

export type AccountPage = { rows: ServerAccount[]; total: number; all: number };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const forecastOf = (a: Account) => (a.revenue === null ? null : Math.round(a.revenue * 1.08));

function matching({ query, filters, sort }: Pick<AccountRequest, 'query' | 'filters' | 'sort'>) {
	const searched = searchRows(accountRows, accountColumns, query);
	return sortRows(filterRows(searched, accountColumns, filters), accountColumns, sort);
}

export async function fetchAccounts(request: AccountRequest): Promise<AccountPage> {
	await wait(700);
	const found = matching(request);
	const page = found.slice(request.offset, request.offset + request.limit);
	return {
		rows: request.forecast ? page.map((a) => ({ ...a, forecast: forecastOf(a) })) : page,
		total: found.length,
		all: accountRows.length
	};
}

/** A column's filter list, counted among the accounts every other filter lets through. */
export async function fetchFacets(
	columnId: string,
	request: Pick<AccountRequest, 'query' | 'filters'>
): Promise<FacetOption[]> {
	await wait(400);
	const column = accountColumns.find((c) => c.id === columnId);
	if (!column) return [];
	const others = request.filters.filter((f) => f.columnId !== columnId);
	const searched = searchRows(accountRows, accountColumns, request.query);
	return facetsOf(column, accountRows, filterRows(searched, accountColumns, others));
}

/** Every matching account, for Export. */
export const exportAccounts = (request: Pick<AccountRequest, 'query' | 'filters' | 'sort'>) =>
	matching(request);
