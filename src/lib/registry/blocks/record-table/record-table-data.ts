// Sample data for the demo. Every company and person here is invented. Delete this file once
// the table reads your own rows.
import BuildingIcon from '@lucide/svelte/icons/building-2';
import CalendarIcon from '@lucide/svelte/icons/calendar';
import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
import DollarSignIcon from '@lucide/svelte/icons/dollar-sign';
import GlobeIcon from '@lucide/svelte/icons/globe';
import TagIcon from '@lucide/svelte/icons/tag';
import UserIcon from '@lucide/svelte/icons/user';
import UsersIcon from '@lucide/svelte/icons/users';
import type { RecordColumn } from './types.js';

export type Account = {
	id: string;
	company: string;
	domain: string;
	stage: string;
	owner: string | null;
	revenue: number | null;
	seats: number | null;
	renewal: string | null;
	fit: boolean | null;
};

const OWNERS = ['Nadia Okafor', 'Ravi Kapoor', 'Ines Baptiste', 'Theo Marsh'];

export const accountColumns: RecordColumn<Account>[] = [
	{
		id: 'company',
		header: 'Company',
		icon: BuildingIcon,
		type: 'text',
		accessor: (r) => r.company,
		width: 220,
		minWidth: 140,
		editable: true,
		aggregate: 'count',
		// No logo URLs in the sample data, so each row shows its first letter.
		avatar: () => null,
		placeholder: 'Company'
	},
	{
		id: 'domain',
		header: 'Domain',
		icon: GlobeIcon,
		type: 'domain',
		accessor: (r) => r.domain,
		width: 200,
		grow: true,
		editable: true
	},
	{
		id: 'stage',
		header: 'Stage',
		icon: TagIcon,
		type: 'tag',
		accessor: (r) => r.stage,
		editable: true,
		options: [
			{ value: 'new', label: 'New', tone: 'sky' },
			{ value: 'qualified', label: 'Qualified', tone: 'violet' },
			{ value: 'talks', label: 'In talks', tone: 'amber' },
			{ value: 'won', label: 'Won', tone: 'emerald' },
			{ value: 'lost', label: 'Lost', tone: 'neutral' }
		]
	},
	{
		id: 'owner',
		header: 'Owner',
		icon: UserIcon,
		type: 'person',
		accessor: (r) => r.owner,
		width: 170,
		editable: true,
		options: OWNERS.map((value) => ({ value }))
	},
	{
		id: 'revenue',
		header: 'Revenue',
		icon: DollarSignIcon,
		type: 'currency',
		accessor: (r) => r.revenue,
		editable: true,
		aggregate: 'sum'
	},
	{
		id: 'seats',
		header: 'Seats',
		icon: UsersIcon,
		type: 'number',
		accessor: (r) => r.seats,
		editable: true,
		aggregate: 'avg'
	},
	{
		id: 'renewal',
		header: 'Renewal',
		icon: CalendarIcon,
		type: 'date',
		accessor: (r) => r.renewal,
		editable: true
	},
	{
		id: 'fit',
		header: 'Good fit',
		icon: CircleCheckIcon,
		type: 'boolean',
		accessor: (r) => r.fit,
		editable: true
	}
];

const row = (
	id: string,
	company: string,
	domain: string,
	stage: string,
	owner: string | null,
	revenue: number | null,
	seats: number | null,
	renewal: string | null,
	fit: boolean | null
): Account => ({ id, company, domain, stage, owner, revenue, seats, renewal, fit });

const seed: Account[] = [
	row(
		'a1',
		'Halden Freight',
		'haldenfreight.example',
		'won',
		'Nadia Okafor',
		184000,
		42,
		'2027-03-01',
		true
	),
	row(
		'a2',
		'Brightwater Dental',
		'brightwater.example',
		'talks',
		'Ravi Kapoor',
		36500,
		12,
		'2027-01-15',
		true
	),
	row(
		'a3',
		'Kestrel Robotics',
		'kestrel.example',
		'qualified',
		'Ines Baptiste',
		92000,
		28,
		null,
		null
	),
	row('a4', 'Marlow & Finch', 'marlowfinch.example', 'new', null, null, null, null, null),
	row(
		'a5',
		'Osprey Analytics',
		'osprey.example',
		'won',
		'Nadia Okafor',
		240500,
		65,
		'2027-06-30',
		true
	),
	row('a6', 'Tidewater Supply', 'tidewater.example', 'lost', 'Theo Marsh', 18000, 6, null, false),
	row(
		'a7',
		'Juniper Health',
		'juniperhealth.example',
		'talks',
		'Ines Baptiste',
		71250,
		19,
		'2027-02-10',
		true
	),
	row('a8', 'Corvid Studio', 'corvid.example', 'new', 'Ravi Kapoor', null, 4, null, null),
	row(
		'a9',
		'Northgate Logistics',
		'northgate.example',
		'qualified',
		'Theo Marsh',
		128900,
		37,
		'2027-04-22',
		true
	),
	row(
		'a10',
		'Pellucid Labs',
		'pellucid.example',
		'won',
		'Nadia Okafor',
		56000,
		15,
		'2026-12-19',
		true
	),
	row('a11', 'Saffron Kitchens', 'saffron.example', 'lost', null, 9800, 3, null, false),
	row(
		'a12',
		'Verdant Energy',
		'verdant.example',
		'talks',
		'Ines Baptiste',
		310000,
		88,
		'2027-09-05',
		true
	),
	row('a13', 'Quillon Legal', 'quillon.example', 'new', 'Theo Marsh', null, null, null, null),
	row(
		'a14',
		'Ironbridge Tools',
		'ironbridge.example',
		'qualified',
		'Ravi Kapoor',
		44700,
		11,
		'2027-05-12',
		false
	),
	row('a15', 'Lumen Optics', 'lumen.example', 'won', 'Nadia Okafor', 99300, 24, '2027-07-18', true),
	row('a16', 'Dovetail Joinery', 'dovetail.example', 'new', null, 12400, 5, null, null)
];

const PLACES = ['North', 'Coastal', 'Summit', 'Harbor', 'Prairie', 'Lakeside', 'Canyon', 'Midtown'];
const TRADES = [
	'Logistics',
	'Dental',
	'Robotics',
	'Analytics',
	'Foods',
	'Energy',
	'Studios',
	'Labs'
];
const STAGES = ['new', 'qualified', 'talks', 'won', 'lost'];

/** More invented rows, made the same way every time, so the table has enough to scroll. */
const more = (count: number): Account[] =>
	Array.from({ length: count }, (_, i) => {
		const place = PLACES[i % PLACES.length];
		const trade = TRADES[(i * 3 + Math.floor(i / PLACES.length)) % TRADES.length];
		return row(
			`g${i + 1}`,
			`${place} ${trade} ${Math.floor(i / 64) + 1}`,
			`${place}${trade}${i + 1}.example`.toLowerCase(),
			STAGES[(i * 7) % STAGES.length],
			i % 6 === 5 ? null : OWNERS[(i * 5) % OWNERS.length],
			i % 9 === 8 ? null : 12000 + ((i * 7919) % 180) * 1000,
			i % 11 === 10 ? null : 3 + ((i * 31) % 60),
			i % 4 === 3
				? null
				: `2027-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
			i % 5 === 4 ? null : i % 3 !== 0
		);
	});

export const accountRows: Account[] = [...seed, ...more(600)];
