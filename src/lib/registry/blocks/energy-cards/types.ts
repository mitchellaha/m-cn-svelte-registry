import type { Component } from 'svelte';
import type { DeltaPillOptions } from '$lib/registry/ui/delta-pill/index.js';
import type { MetricCardTone } from '$lib/registry/ui/metric-card/index.js';
import type { TrendChartProps } from './trend-chart.svelte';

/** Everything a `TrendChart` draws, plus the sentence a screen reader hears for it. */
export type EnergyChart = Pick<
	TrendChartProps,
	'x' | 'y' | 'series' | 'bars' | 'lines' | 'bands' | 'marks' | 'events' | 'now' | 'aspect'
> & { label: string };

export type EnergyCard = {
	/** Passed to `onOpen`. */
	id: string;
	title: string;
	icon?: Component;
	/** Colours the icon and the chart. */
	tone?: MetricCardTone;
	/** Small text at the top right, such as "Today · kW". */
	meta?: string;
	/** The headline figure, already formatted. */
	value: string;
	unit?: string;
	/** The change from a prior figure, drawn by `DeltaPill`. */
	delta?: DeltaPillOptions;
	caption?: string;
	chart: EnergyChart;
};

export type EnergyCardsData = { cards: EnergyCard[] };
