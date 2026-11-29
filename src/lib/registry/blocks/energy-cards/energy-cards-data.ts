// Sample data for the demo: one evening at 18:00. Every figure in a caption is worked out from
// the series under it, so the headline and the chart cannot disagree. Delete this file once the
// cards read your own meters.
import BatteryChargingIcon from '@lucide/svelte/icons/battery-charging';
import CarIcon from '@lucide/svelte/icons/car';
import FlameIcon from '@lucide/svelte/icons/flame';
import HousePlugIcon from '@lucide/svelte/icons/house-plug';
import SolarPanelIcon from '@lucide/svelte/icons/solar-panel';
import ZapIcon from '@lucide/svelte/icons/zap';
import type { TrendPoint, TrendTick } from './trend-chart.svelte';
import type { EnergyCard, EnergyCardsData } from './types.js';

/** The demo's "now", in hours since midnight. */
const NOW = 18;

const hh = (h: number) => String(Math.floor(h) % 24).padStart(2, '0');
const clock = (h: number) => `${hh(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
// A day axis ends at 24; a night axis that crosses midnight reads 00 there.
const hourTicks = (hours: number[], wrap = false): TrendTick[] =>
	hours.map((h) => ({ value: h, label: h === 24 && !wrap ? '24' : hh(h) }));
const series = (values: number[], start = 0): TrendPoint[] =>
	values.map((y, i) => ({ x: start + i, y }));
const at = (points: TrendPoint[], x: number) => points.find((p) => p.x === x)!.y;
const peakOf = (points: TrendPoint[]) => points.reduce((a, b) => (b.y > a.y ? b : a));
const lowOf = (points: TrendPoint[]) => points.reduce((a, b) => (b.y < a.y ? b : a));

// ── Solar ─────────────────────────────────────────────────────────────────────
const solarKw = series(
	[0, 0.2, 0.6, 1.1, 1.7, 2.3, 2.8, 3.1, 3.0, 2.8, 2.5, 2.2, 1.9, 1.1, 0.4, 0.05],
	6
);
const solarPeak = peakOf(solarKw.filter((p) => p.x <= NOW));
const solar: EnergyCard = {
	id: 'solar',
	title: 'Solar',
	icon: SolarPanelIcon,
	tone: 'amber',
	meta: 'Today · kW',
	value: at(solarKw, NOW).toFixed(1),
	unit: 'kW',
	// Against the same hour yesterday.
	delta: {
		value: at(solarKw, NOW),
		prior: at(solarKw, NOW) - 0.5,
		change: 'absolute',
		unit: 'kW',
		formatOptions: { decimals: 1 }
	},
	caption: `Peak ${solarPeak.y.toFixed(1)} kW at ${clock(solarPeak.x)}`,
	chart: {
		label: `Solar output today, peaking at ${solarPeak.y} kW, now ${at(solarKw, NOW)} kW`,
		x: { min: 6, max: 21, ticks: hourTicks([6, 12, 18, 21]) },
		y: {
			min: 0,
			max: 3.5,
			ticks: [
				{ value: 3, label: '3' },
				{ value: 1.5, label: '' },
				{ value: 0, label: '0' }
			]
		},
		series: [{ points: solarKw, curve: 'smooth', area: true }],
		now: NOW,
		marks: [
			{ x: solarPeak.x, y: solarPeak.y, kind: 'ring', label: solarPeak.y.toFixed(1) },
			{ x: NOW, y: at(solarKw, NOW), kind: 'now' }
		]
	}
};

// ── Grid price ───────────────────────────────────────────────────────────────
const price = series([
	0.14, 0.13, 0.12, 0.12, 0.12, 0.13, 0.17, 0.25, 0.29, 0.29, 0.26, 0.22, 0.2, 0.19, 0.18, 0.2,
	0.24, 0.29, 0.33, 0.36, 0.31, 0.26, 0.21, 0.17, 0.16
]);
const priceAvg = 0.21;
const priceNow = at(price, NOW);
const priceNext = peakOf(price.filter((p) => p.x > NOW));
const grid: EnergyCard = {
	id: 'grid',
	title: 'Grid price',
	icon: ZapIcon,
	tone: 'orange',
	meta: 'Today · €/kWh',
	value: priceNow.toFixed(2),
	unit: '€/kWh',
	delta: { value: priceNow, prior: priceAvg, lowerIsBetter: true },
	caption: `Above avg ${priceAvg.toFixed(2)} · cheap from 00:00`,
	chart: {
		label: `Grid price today, now ${priceNow} €/kWh against an average of ${priceAvg}`,
		x: { min: 0, max: 24, ticks: hourTicks([0, 6, 12, 18, 24]) },
		y: {
			min: 0.1,
			max: 0.4,
			ticks: [
				{ value: 0.4, label: '.40' },
				{ value: 0.1, label: '.10' }
			]
		},
		series: [{ points: price, curve: 'step', area: true }],
		lines: [{ y: priceAvg, label: 'avg' }],
		bands: [{ x: [0, 6], label: 'cheap' }],
		now: NOW,
		marks: [
			{ x: NOW, y: priceNow, kind: 'now' },
			{ x: priceNext.x, y: priceNext.y, kind: 'ring', label: priceNext.y.toFixed(2).slice(1) }
		]
	}
};

// ── Self-sufficiency ─────────────────────────────────────────────────────────
const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const selfPct = [74, 82, 70, 88, 85, 79, 86];
const selfTarget = 80;
const onTarget = selfPct.filter((v) => v >= selfTarget).length;
const selfAvg = Math.round(selfPct.reduce((a, b) => a + b, 0) / selfPct.length);
const selfLastWeek = 75;
const self: EnergyCard = {
	id: 'self',
	title: 'Self-sufficiency',
	icon: HousePlugIcon,
	tone: 'violet',
	meta: '7 days · %',
	value: String(selfAvg),
	unit: '%',
	delta: { value: selfAvg / 100, prior: selfLastWeek / 100, format: 'percent' },
	caption: `${onTarget} of ${selfPct.length} days on target`,
	chart: {
		label: `Self-sufficiency over seven days, ${onTarget} days at or above ${selfTarget}%`,
		x: {
			min: -0.5,
			max: 6.5,
			ticks: days.map((d, i) => ({ value: i, label: d, strong: i === days.length - 1 }))
		},
		y: {
			min: 60,
			max: 100,
			ticks: [100, 80, 60].map((v) => ({ value: v, label: String(v) }))
		},
		lines: [{ y: selfTarget }],
		bars: selfPct.map((y, i) => ({
			x: i,
			y,
			level: i === selfPct.length - 1 ? 'high' : y >= selfTarget ? 'mid' : 'low',
			label: i === selfPct.length - 1 ? String(y) : undefined
		}))
	}
};

// ── Heat pump ────────────────────────────────────────────────────────────────
const defrosts = [5, 9.5, 15.5];
const copBase = [
	4.0, 4.02, 4.05, 4.08, 4.07, 4.1, 4.12, 4.1, 4.08, 4.07, 4.0, 3.98, 3.95, 3.95, 3.93, 3.9, 3.85,
	3.82, 3.84
];
const cop: TrendPoint[] = series(copBase).flatMap((p) => {
	const d = defrosts.find((e) => e > p.x && e < p.x + 1);
	return d === undefined
		? [p]
		: [p, { x: d - 0.25, y: p.y }, { x: d, y: 3.62 }, { x: d + 0.25, y: p.y }];
});
const copNow = at(cop, NOW);
const heat: EnergyCard = {
	id: 'heat',
	title: 'Heat pump',
	icon: FlameIcon,
	tone: 'lime',
	meta: 'Today · COP · ▲ defrost',
	value: copNow.toFixed(1),
	unit: 'COP',
	// Against yesterday's average.
	delta: { value: copNow, prior: copNow - 0.2, change: 'absolute', formatOptions: { decimals: 1 } },
	caption: `1.4 kW · ${defrosts.length} defrosts today`,
	chart: {
		label: `Heat pump efficiency today, COP ${copNow.toFixed(1)}, ${defrosts.length} defrost cycles`,
		x: { min: 0, max: 24, ticks: hourTicks([0, 6, 12, 18, 24]) },
		y: {
			min: 3,
			max: 4.5,
			ticks: [
				{ value: 4.5, label: '4.5' },
				{ value: 3, label: '3' }
			]
		},
		bands: [{ y: [3.8, 4.15], label: 'target' }],
		series: [{ points: cop, curve: 'linear' }],
		events: defrosts,
		now: NOW,
		marks: [{ x: NOW, y: copNow, kind: 'now' }]
	}
};

// ── Battery ──────────────────────────────────────────────────────────────────
const charge: TrendPoint[] = [
	{ x: 0, y: 58 },
	{ x: 3, y: 52 },
	{ x: 6, y: 46 },
	{ x: 8, y: 38 },
	{ x: 10, y: 30 },
	{ x: 11, y: 34 },
	{ x: 13, y: 60 },
	{ x: 14, y: 72 },
	{ x: 16, y: 80 },
	{ x: 17, y: 81 },
	{ x: 18, y: 86 }
];
const chargePlan: TrendPoint[] = [
	{ x: 18, y: 86 },
	{ x: 19.08, y: 100 },
	{ x: 24, y: 100 }
];
const reserve = 20;
const chargeLow = lowOf(charge);
const battery: EnergyCard = {
	id: 'battery',
	title: 'Battery',
	icon: BatteryChargingIcon,
	tone: 'emerald',
	meta: 'Today · %',
	value: String(at(charge, NOW)),
	unit: '%',
	caption: `+1.2 kW · full by ${clock(chargePlan[1].x)}`,
	chart: {
		label: `Battery charge today, low of ${chargeLow.y}%, now ${at(charge, NOW)}% and charging`,
		x: { min: 0, max: 24, ticks: hourTicks([0, 6, 12, 18, 24]) },
		y: {
			min: 0,
			max: 100,
			ticks: [
				{ value: 100, label: '100' },
				{ value: reserve, label: String(reserve) }
			]
		},
		lines: [{ y: reserve, note: 'reserve' }],
		series: [
			{ points: charge, curve: 'smooth', area: true },
			{ points: chargePlan, curve: 'linear', dashed: true }
		],
		now: NOW,
		marks: [
			{
				x: chargeLow.x,
				y: chargeLow.y,
				kind: 'ring',
				label: String(chargeLow.y),
				labelPosition: 'below'
			},
			{ x: NOW, y: at(charge, NOW), kind: 'now' }
		]
	}
};

// ── EV charger: 18:00 tonight to 07:00 tomorrow (hours 18 to 31) ────────────
const evNow = 62;
const evPlan: TrendPoint[] = [
	{ x: 18, y: evNow },
	{ x: 24, y: evNow },
	{ x: 27, y: 100 },
	{ x: 31, y: 100 }
];
const evWindow: [number, number] = [24, 27];
const nightPrice = series(
	[0.33, 0.36, 0.31, 0.26, 0.21, 0.17, 0.16, 0.14, 0.13, 0.12, 0.12, 0.12, 0.13, 0.17],
	18
);
const ev: EnergyCard = {
	id: 'ev',
	title: 'EV charger',
	icon: CarIcon,
	tone: 'pink',
	meta: 'Tonight · plan over price',
	value: String(evNow),
	unit: '%',
	caption: `Charging ${clock(evWindow[0])}-${clock(evWindow[1])} · ready ${clock(31)}`,
	chart: {
		label: `EV charge plan: ${evNow}% now, charging ${clock(evWindow[0])} to ${clock(evWindow[1])} when power is cheapest, full by ${clock(31)}`,
		x: {
			min: 18,
			max: 31,
			ticks: [...hourTicks([18, 24, 30], true), { value: 31, label: '07', strong: true }]
		},
		y: {
			min: 0,
			max: 100,
			ticks: [100, evNow, 0].map((v) => ({ value: v, label: String(v) }))
		},
		bands: [{ x: evWindow, label: `${hh(evWindow[0])}-${hh(evWindow[1])}` }],
		series: [
			{ points: nightPrice, curve: 'step', muted: true, domain: [0, 0.6] },
			{ points: evPlan, curve: 'linear', dashed: true }
		],
		marks: [
			{ x: 18, y: evNow, kind: 'now' },
			{ x: 31, y: 100, kind: 'ring' }
		]
	}
};

export const energyCardsData: EnergyCardsData = {
	cards: [ev, grid, self, solar, heat, battery]
};
