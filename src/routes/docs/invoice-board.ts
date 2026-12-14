import Columns from '../demos/invoice-board/columns.svelte';
import Grouping from '../demos/invoice-board/grouping.svelte';
import Selection from '../demos/invoice-board/selection.svelte';
import Summary from '../demos/invoice-board/summary.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/invoice-board';

const docs: ItemDocs = {
	lead: 'A receivables table grouped by next step, owner or status, with filters, a timeline and row selection.',
	setup: [
		{
			text: 'The item ships with `invoice-board-data.ts`, the demo invoices. Delete it once the board reads your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import InvoiceBoard from '#lib/components/invoice-board/invoice-board.svelte';
  import type { InvoiceBoardData } from '#lib/components/invoice-board/types.js';

  const data: InvoiceBoardData = {
    groups: [{ id: 'needs-you', label: 'Needs You', tone: 'amber' }],
    invoices: [
      {
        id: 'inv-1',
        number: 'INV-1001',
        customer: { name: 'Acme Ltd' },
        contact: { name: 'Sam Lee' },
        balance: 4200,
        currency: 'USD',
        issued: '2026-06-20',
        due: '2026-07-20',
        outlook: 'at-risk',
        next: { kind: 'call', label: 'Call customer' },
        owner: { name: 'Nadia Okafor' },
        group: 'needs-you'
      }
    ]
  };
</script>

<InvoiceBoard {data} today="2026-10-29" />`
		}
	],
	features: [
		{
			title: 'Rows',
			items: [
				'Balance, with the converted amount when `rate` is set on a foreign invoice',
				'Late or due badge; disputed invoices are paused',
				'Month or quarter timeline from issue to due date',
				'Expected pay date and an outlook badge',
				'Next step as a button when it is your move, as plain text when it waits on the customer'
			]
		},
		{
			title: 'Grouping',
			items: [
				'By next step (your `groups`), owner, status, or not at all',
				'Collapsible groups',
				'Rows whose group is not listed fall under "Other"'
			]
		},
		{
			title: 'Filter and search',
			items: [
				'Quick scope: all, overdue, due in 14 days, disputed',
				'Owner and outlook filters',
				'Search by customer, contact, number or owner, with a key that focuses it'
			]
		},
		{
			title: 'Display',
			items: [
				'Compact or comfortable rows',
				'One-line rows with `detail` off',
				'Show or hide each column'
			]
		},
		{
			title: 'Selection and helpers',
			items: [
				'Row checkboxes and a select-all box for the matching rows',
				'`summarize()` totals each group and the next days of expected payments',
				'`toCsv()` makes a CSV of the rows you pass'
			]
		}
	],
	examples: [
		{
			id: 'grouping',
			title: 'Grouping and scope',
			description:
				'Bind `groupBy` and `scope` to read or set them. Here the board starts grouped by owner and showing overdue invoices.',
			component: Grouping,
			file: `${DIR}/grouping.svelte`
		},
		{
			id: 'columns',
			title: 'Columns and density',
			description:
				'Bind `hidden`, `density`, `detail` and `range`. This one starts with two columns hidden, tight one-line rows and a quarter timeline.',
			component: Columns,
			file: `${DIR}/columns.svelte`
		},
		{
			id: 'selection',
			title: 'Selection, search and next step',
			description:
				'`selected` holds ticked row ids and `query` the search text. `onStep` runs when a next step button is pressed.',
			component: Selection,
			file: `${DIR}/selection.svelte`
		},
		{
			id: 'summary',
			title: 'Summary and CSV helpers',
			description:
				'`summarize(data, today)` returns count and amount per group plus a forecast. Use it for cards above the board. `toCsv(rows, today)` returns the text for an export button.',
			component: Summary,
			file: `${DIR}/summary.svelte`
		}
	],
	api: [
		{
			title: 'InvoiceBoard',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{ name: 'data', type: 'InvoiceBoardData', description: 'The groups and invoices.' },
				{
					name: 'today',
					type: 'string | Date',
					default: 'now',
					description:
						'The day late counts and the timeline are measured from. Pass it for output that matches between server and browser.'
				},
				{
					name: 'currency',
					type: 'string',
					default: "'USD'",
					description: 'Currency that foreign balances are converted into.'
				},
				{
					name: 'scope',
					type: "'all' | 'overdue' | 'due-soon' | 'disputed'",
					default: "'all'",
					description: 'Quick filter in the first menu. Bindable.'
				},
				{
					name: 'groupBy',
					type: "'stage' | 'owner' | 'status' | 'none'",
					default: "'stage'",
					description: 'Bindable.'
				},
				{
					name: 'range',
					type: "'month' | 'quarter'",
					default: "'month'",
					description: 'Months or quarters on the timeline. Bindable.'
				},
				{
					name: 'hidden',
					type: 'InvoiceColumn[]',
					default: '[]',
					description:
						'Hidden columns: `balance`, `status`, `timeline`, `expected`, `next`, `owner`. Bindable.'
				},
				{
					name: 'density',
					type: "'comfortable' | 'compact'",
					default: "'comfortable'",
					description: 'Row padding. Bindable.'
				},
				{
					name: 'detail',
					type: 'boolean',
					default: 'true',
					description: 'The second line of each cell. Off gives one-line rows. Bindable.'
				},
				{
					name: 'selected',
					type: 'string[]',
					default: '[]',
					description: 'Ids of ticked rows. Bindable.'
				},
				{ name: 'query', type: 'string', default: "''", description: 'Search text. Bindable.' },
				{
					name: 'searchShortcut',
					type: 'string | false',
					default: "'k'",
					description:
						'Key that focuses the search with Cmd on Apple platforms or Ctrl elsewhere. `false` turns it off. A command palette on the same key wins, so pass another key there.'
				},
				{
					name: 'searchPlaceholder',
					type: 'string',
					default: "'Search invoices, customers...'",
					description: 'Placeholder in the search box.'
				},
				{
					name: 'onStep',
					type: '(invoice: Invoice) => void',
					description: 'Called by the next step button on a row that is your move.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Extra classes on the outer panel. The root also takes `ref` and the usual div attributes.'
				}
			]
		},
		{
			title: 'InvoiceBoardData',
			rows: [
				{
					name: 'groups',
					type: 'InvoiceGroup[]',
					description:
						'Stages such as "Needs you" or "Waiting": `id`, `label`, `tone`, optional `description`.'
				},
				{ name: 'invoices', type: 'Invoice[]', description: 'One row each.' }
			]
		},
		{
			title: 'Invoice',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id for the row.' },
				{ name: 'number', type: 'string', description: 'The invoice number, such as `INV-1019`.' },
				{
					name: 'customer',
					type: '{ name: string; icon?: Component }',
					description: 'Name and an optional icon for the tile.'
				},
				{
					name: 'contact',
					type: 'InvoicePerson',
					description: "The customer's contact: `name`, optional `role`, `avatar`, `presence`."
				},
				{ name: 'openCount', type: 'number', description: 'Other open invoices for the customer.' },
				{ name: 'balance', type: 'number', description: 'Amount still owed, in `currency`.' },
				{
					name: 'total',
					type: 'number',
					description: 'The full amount. When larger than `balance`, the cell reads "of total".'
				},
				{ name: 'currency', type: 'string', description: 'ISO 4217 code, such as `USD` or `EUR`.' },
				{
					name: 'rate',
					type: 'number',
					description:
						'Multiplies `balance` into the reporting currency. Without it a foreign balance counts 1:1 in totals.'
				},
				{ name: 'issued', type: 'string', description: 'Date as `YYYY-MM-DD`.' },
				{ name: 'due', type: 'string', description: 'Date as `YYYY-MM-DD`.' },
				{
					name: 'disputed',
					type: 'boolean',
					description:
						'A disputed invoice is paused: no late count, and its timeline shows in violet.'
				},
				{ name: 'expected', type: 'string', description: 'Expected pay date, `YYYY-MM-DD`.' },
				{
					name: 'outlook',
					type: "'at-risk' | 'might-slip' | 'likely-late' | 'promised' | 'on-track' | 'on-hold'",
					description: 'How sure the pay date is.'
				},
				{
					name: 'next',
					type: '{ kind: InvoiceStepKind; label: string }',
					description:
						'`collections`, `call`, `dispute` and `resend` are your move and show as a button. `promise` and `reminder` show as text.'
				},
				{ name: 'owner', type: 'InvoicePerson', description: 'Who owns the invoice.' },
				{ name: 'group', type: 'string', description: 'Id of an `InvoiceGroup`.' }
			]
		}
	]
};

export default docs;
