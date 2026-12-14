// Sample data for the demo. Delete this file once the bar filters your own rows.
import ChevronsUpIcon from '@lucide/svelte/icons/chevrons-up';
import CircleDashedIcon from '@lucide/svelte/icons/circle-dashed';
import FlagIcon from '@lucide/svelte/icons/flag';
import HashIcon from '@lucide/svelte/icons/hash';
import SignalHighIcon from '@lucide/svelte/icons/signal-high';
import SignalLowIcon from '@lucide/svelte/icons/signal-low';
import SignalMediumIcon from '@lucide/svelte/icons/signal-medium';
import TypeIcon from '@lucide/svelte/icons/type';
import type { FilterBarData, FilterRule } from './types.js';

export type Task = {
	id: string;
	title: string;
	status: string;
	priority: string | null;
	estimate: number | null;
};

export const tasks: Task[] = [
	{
		id: 'T-101',
		title: 'Rotate signing keys',
		status: 'in-progress',
		priority: 'urgent',
		estimate: 3
	},
	{ id: 'T-102', title: 'Archive old exports', status: 'backlog', priority: 'low', estimate: 1 },
	{
		id: 'T-103',
		title: 'Fix timezone drift in reports',
		status: 'in-review',
		priority: 'urgent',
		estimate: 5
	},
	{
		id: 'T-104',
		title: 'Onboarding checklist copy',
		status: 'todo',
		priority: 'medium',
		estimate: 2
	},
	{
		id: 'T-105',
		title: 'Bulk edit for tags',
		status: 'in-progress',
		priority: 'high',
		estimate: 8
	},
	{
		id: 'T-106',
		title: 'Retry failed webhooks',
		status: 'in-review',
		priority: 'high',
		estimate: 3
	},
	{ id: 'T-107', title: 'Dark mode for invoices', status: 'done', priority: 'medium', estimate: 5 },
	{
		id: 'T-108',
		title: 'Rate limit the search API',
		status: 'in-progress',
		priority: 'urgent',
		estimate: null
	},
	{ id: 'T-109', title: 'Audit log export', status: 'todo', priority: null, estimate: 13 },
	{
		id: 'T-110',
		title: 'Remove legacy settings page',
		status: 'canceled',
		priority: 'low',
		estimate: 2
	}
];

export const filterBarData: FilterBarData<Task> = {
	fields: [
		{
			id: 'status',
			label: 'Status',
			icon: CircleDashedIcon,
			type: 'option',
			get: (t) => t.status,
			options: [
				{ value: 'backlog', label: 'Backlog' },
				{ value: 'todo', label: 'Todo', tone: 'neutral' },
				{ value: 'in-progress', label: 'In progress', tone: 'sky' },
				{ value: 'in-review', label: 'In review', tone: 'amber' },
				{ value: 'done', label: 'Done', tone: 'emerald' },
				{ value: 'canceled', label: 'Canceled', tone: 'neutral' }
			]
		},
		{
			id: 'priority',
			label: 'Priority',
			icon: FlagIcon,
			type: 'option',
			get: (t) => t.priority,
			options: [
				{ value: 'urgent', label: 'Urgent', tone: 'red', icon: ChevronsUpIcon },
				{ value: 'high', label: 'High', tone: 'amber', icon: SignalHighIcon },
				{ value: 'medium', label: 'Medium', icon: SignalMediumIcon },
				{ value: 'low', label: 'Low', icon: SignalLowIcon }
			]
		},
		{
			id: 'estimate',
			label: 'Estimate',
			icon: HashIcon,
			type: 'number',
			unit: 'pt',
			get: (t) => t.estimate
		},
		{ id: 'title', label: 'Title', icon: TypeIcon, type: 'text', get: (t) => t.title }
	]
};

export const initialFilters: FilterRule[] = [
	{ id: 'status', field: 'status', op: 'is-any-of', value: ['in-progress', 'in-review'] },
	{ id: 'priority', field: 'priority', op: 'is', value: ['urgent'] }
];
