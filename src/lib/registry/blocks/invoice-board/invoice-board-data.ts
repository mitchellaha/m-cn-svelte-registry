// Sample data for the demo. Every company and person here is invented. Delete this file once
// the board reads your own invoices.
import BikeIcon from '@lucide/svelte/icons/bike';
import CoffeeIcon from '@lucide/svelte/icons/coffee';
import DumbbellIcon from '@lucide/svelte/icons/dumbbell';
import FeatherIcon from '@lucide/svelte/icons/feather';
import FlaskConicalIcon from '@lucide/svelte/icons/flask-conical';
import LayoutGridIcon from '@lucide/svelte/icons/layout-grid';
import MonitorIcon from '@lucide/svelte/icons/monitor';
import PaletteIcon from '@lucide/svelte/icons/palette';
import StethoscopeIcon from '@lucide/svelte/icons/stethoscope';
import StoreIcon from '@lucide/svelte/icons/store';
import TruckIcon from '@lucide/svelte/icons/truck';
import VideoIcon from '@lucide/svelte/icons/video';
import ZapIcon from '@lucide/svelte/icons/zap';
import type { InvoiceBoardData, InvoicePerson } from './types.js';

/** The demo's fixed "today", so late counts never drift. */
export const DEMO_TODAY = '2026-10-29';

const nadia: InvoicePerson = { name: 'Nadia Okafor', role: 'Finance Lead', presence: 'online' };
const ines: InvoicePerson = { name: 'Ines Baptiste', role: 'AR Specialist', presence: 'online' };
const ravi: InvoicePerson = { name: 'Ravi Kapoor', role: 'AR Specialist', presence: 'away' };
const theo: InvoicePerson = { name: 'Theo Marsh', role: 'Account Manager', presence: 'offline' };

const pinecrest = { name: 'Pinecrest Athletics', icon: DumbbellIcon };
const brightwater = { name: 'Brightwater Logistik GmbH', icon: TruckIcon };
const northgate = { name: 'Northgate Studio', icon: PaletteIcon };

export const invoiceBoardData: InvoiceBoardData = {
	groups: [
		{
			id: 'needs-you',
			label: 'Needs You',
			description: 'Stalled until someone here acts: escalate, call, settle or resend',
			tone: 'amber'
		},
		{
			id: 'waiting',
			label: 'Waiting',
			description: 'Covered by a promise or a scheduled reminder',
			tone: 'violet'
		}
	],
	invoices: [
		{
			id: 'inv-2019',
			number: 'INV-2019',
			customer: pinecrest,
			contact: { name: 'Morgan Ellis' },
			openCount: 2,
			balance: 4420,
			currency: 'USD',
			issued: '2026-06-20',
			due: '2026-07-20',
			outlook: 'at-risk',
			next: { kind: 'collections', label: 'Send to Collections' },
			owner: nadia,
			group: 'needs-you'
		},
		{
			id: 'inv-2027',
			number: 'INV-2027',
			customer: { ...pinecrest, icon: MonitorIcon },
			contact: { name: 'Sam Ortiz' },
			openCount: 2,
			balance: 3180,
			currency: 'USD',
			issued: '2026-07-20',
			due: '2026-08-19',
			outlook: 'at-risk',
			next: { kind: 'collections', label: 'Send to Collections' },
			owner: nadia,
			group: 'needs-you'
		},
		{
			id: 'inv-2032',
			number: 'INV-2032',
			customer: brightwater,
			contact: { name: 'Lena Vogt' },
			openCount: 2,
			balance: 17350,
			currency: 'EUR',
			rate: 1.08,
			issued: '2026-07-26',
			due: '2026-08-25',
			outlook: 'at-risk',
			next: { kind: 'call', label: 'Call Lena Vogt' },
			owner: nadia,
			group: 'needs-you'
		},
		{
			id: 'inv-2039',
			number: 'INV-2039',
			customer: { name: 'Copperfield Electric', icon: ZapIcon },
			contact: { name: 'Ray Dunn' },
			balance: 6940,
			currency: 'USD',
			issued: '2026-08-31',
			due: '2026-09-30',
			outlook: 'at-risk',
			next: { kind: 'call', label: 'Call Ray Dunn' },
			owner: ravi,
			group: 'needs-you'
		},
		{
			id: 'inv-2047',
			number: 'INV-2047',
			customer: { name: 'Quartz Labs', icon: FlaskConicalIcon },
			contact: { name: 'Priya Natarajan' },
			balance: 9800,
			currency: 'USD',
			issued: '2026-09-12',
			due: '2026-10-12',
			disputed: true,
			outlook: 'on-hold',
			next: { kind: 'dispute', label: 'Review Dispute' },
			owner: theo,
			group: 'needs-you'
		},
		{
			id: 'inv-2051',
			number: 'INV-2051',
			customer: { name: 'Meridian Media', icon: VideoIcon },
			contact: { name: 'Jo Whitaker' },
			balance: 7900,
			currency: 'USD',
			issued: '2026-10-02',
			due: '2026-11-01',
			expected: '2026-11-04',
			outlook: 'might-slip',
			next: { kind: 'resend', label: 'Resend Invoice' },
			owner: theo,
			group: 'needs-you'
		},
		{
			id: 'inv-2036',
			number: 'INV-2036',
			customer: { name: 'Saltmarsh Grocers', icon: StoreIcon },
			contact: { name: 'Dev Patel' },
			balance: 5300,
			currency: 'USD',
			issued: '2026-08-23',
			due: '2026-09-22',
			expected: '2026-10-31',
			outlook: 'promised',
			next: { kind: 'promise', label: 'Wait for Oct 31' },
			owner: ines,
			group: 'waiting'
		},
		{
			id: 'inv-2044',
			number: 'INV-2044',
			customer: northgate,
			contact: { name: 'Clara Bishop' },
			openCount: 2,
			balance: 4960,
			total: 12400,
			currency: 'USD',
			issued: '2026-09-14',
			due: '2026-10-14',
			expected: '2026-11-03',
			outlook: 'promised',
			next: { kind: 'promise', label: 'Wait for Nov 3' },
			owner: ines,
			group: 'waiting'
		},
		{
			id: 'inv-2057',
			number: 'INV-2057',
			customer: { ...northgate, icon: LayoutGridIcon },
			contact: { name: 'Owen Hale' },
			openCount: 2,
			balance: 3900,
			currency: 'USD',
			issued: '2026-10-16',
			due: '2026-11-15',
			expected: '2026-11-17',
			outlook: 'on-track',
			next: { kind: 'reminder', label: 'Reminder Nov 13' },
			owner: ines,
			group: 'waiting'
		},
		{
			id: 'inv-2058',
			number: 'INV-2058',
			customer: { name: 'Juniper Coffee Co.', icon: CoffeeIcon },
			contact: { name: 'Maya Lund' },
			balance: 2750,
			currency: 'USD',
			issued: '2026-10-04',
			due: '2026-11-03',
			expected: '2026-11-03',
			outlook: 'on-track',
			next: { kind: 'reminder', label: 'Reminder Nov 2' },
			owner: ravi,
			group: 'waiting'
		},
		{
			id: 'inv-2053',
			number: 'INV-2053',
			customer: brightwater,
			contact: { name: 'Jonas Albrecht' },
			openCount: 2,
			balance: 6200,
			currency: 'EUR',
			rate: 1.08,
			issued: '2026-10-06',
			due: '2026-11-05',
			expected: '2026-11-19',
			outlook: 'likely-late',
			next: { kind: 'reminder', label: 'Reminder Nov 4' },
			owner: nadia,
			group: 'waiting'
		},
		{
			id: 'inv-2049',
			number: 'INV-2049',
			customer: { name: 'Tidewater Bikes', icon: BikeIcon },
			contact: { name: 'Ana Ruiz' },
			balance: 2180,
			currency: 'USD',
			issued: '2026-09-25',
			due: '2026-10-25',
			expected: '2026-11-06',
			outlook: 'promised',
			next: { kind: 'promise', label: 'Wait for Nov 6' },
			owner: ravi,
			group: 'waiting'
		},
		{
			id: 'inv-2062',
			number: 'INV-2062',
			customer: { name: 'Ridgeway Dental', icon: StethoscopeIcon },
			contact: { name: 'Hugo Grant' },
			balance: 2450,
			currency: 'USD',
			issued: '2026-10-21',
			due: '2026-11-20',
			expected: '2026-11-21',
			outlook: 'on-track',
			next: { kind: 'reminder', label: 'Reminder Nov 18' },
			owner: ravi,
			group: 'waiting'
		},
		{
			id: 'inv-2066',
			number: 'INV-2066',
			customer: { name: 'Alder & Finch', icon: FeatherIcon },
			contact: { name: 'Rosa Klein' },
			balance: 3600,
			currency: 'USD',
			issued: '2026-11-02',
			due: '2026-12-02',
			expected: '2026-12-04',
			outlook: 'on-track',
			next: { kind: 'reminder', label: 'Reminder Nov 30' },
			owner: ines,
			group: 'waiting'
		}
	]
};
