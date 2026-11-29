import type { Component } from 'svelte';
import type { AvatarLabelPresence } from '$lib/registry/ui/avatar-label/index.js';
import type { PeriodTrackTone } from '$lib/registry/ui/period-track/index.js';

/** A calendar date, `YYYY-MM-DD`. Read as a whole day, with no time zone. */
export type IsoDate = string;

export type InvoicePresence = AvatarLabelPresence;

export type InvoicePerson = {
	name: string;
	/** Shown under an owner's name. */
	role?: string;
	/** Image URL; initials show without it. */
	avatar?: string;
	presence?: InvoicePresence;
};

export type InvoiceCustomer = {
	name: string;
	/** Lucide (or any) icon component for the customer's tile. */
	icon?: Component;
};

/** When the money is expected to land, and how sure that is. */
export type InvoiceOutlook =
	'at-risk' | 'might-slip' | 'likely-late' | 'promised' | 'on-track' | 'on-hold';

/**
 * The next step. `collections`, `call`, `dispute` and `resend` are your move and show as a
 * button; `promise` and `reminder` wait on the customer and show as plain text.
 */
export type InvoiceStepKind =
	'collections' | 'call' | 'dispute' | 'resend' | 'promise' | 'reminder';

export type InvoiceStep = { kind: InvoiceStepKind; label: string };

export type Invoice = {
	id: string;
	/** The invoice number shown under the status, such as `INV-1019`. */
	number: string;
	customer: InvoiceCustomer;
	/** The customer's contact for this invoice. */
	contact: InvoicePerson;
	/** Other open invoices for the customer, shown beside the contact. */
	openCount?: number;
	/** Amount still owed, in `currency`. */
	balance: number;
	/** The invoice's full amount. When larger than `balance`, the cell reads "of <total>". */
	total?: number;
	/** ISO 4217 code, such as `USD` or `EUR`. */
	currency: string;
	/** Multiplies `balance` into the board's reporting currency. Without it a foreign balance counts 1:1 in totals and shows no converted amount. */
	rate?: number;
	issued: IsoDate;
	due: IsoDate;
	/** A disputed invoice is paused: no late count, and its timeline shows in violet. */
	disputed?: boolean;
	expected?: IsoDate;
	outlook: InvoiceOutlook;
	next: InvoiceStep;
	owner: InvoicePerson;
	/** Id of an `InvoiceGroup`. */
	group: string;
};

export type InvoiceTone = PeriodTrackTone;

/** A stage in `data.groups`, such as "Needs you" or "Waiting". Rows show under it in "Next step" grouping. */
export type InvoiceGroup = {
	id: string;
	label: string;
	/** A line beside the label in the group row. */
	description?: string;
	tone: InvoiceTone;
};

export type InvoiceBoardData = {
	groups: InvoiceGroup[];
	invoices: Invoice[];
};

export type InvoiceScope = 'all' | 'overdue' | 'due-soon' | 'disputed';
export type InvoiceGroupBy = 'stage' | 'owner' | 'status' | 'none';
export type InvoiceRange = 'month' | 'quarter';
export type InvoiceColumn = 'balance' | 'status' | 'timeline' | 'expected' | 'next' | 'owner';
