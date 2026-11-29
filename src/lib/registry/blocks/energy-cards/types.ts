import type { Component } from 'svelte';
import type { MetricCardDelta, MetricCardTone } from '$lib/registry/ui/metric-card/index.js';
import type { TrendChartProps } from './trend-chart.svelte';

/** Everything a `TrendChart` draws, plus the sentence a screen reader hears for it. */
export type EnergyChart = Pick<
	TrendChartProps,
	'x' | 'y' | 'series' | 'bars' | 'lines' | 'bands' | 'marks' | 'events' | 'now' | 'aspect'
> & { label: string };

export type EnergyCard = {
	id: string;
	title: string;
	icon?: Component;
	tone?: MetricCardTone;
	meta?: string;
	value: string;
	unit?: string;
	delta?: MetricCardDelta;
	caption?: string;
	chart: EnergyChart;
};

export type EnergyCardsData = { cards: EnergyCard[] };
