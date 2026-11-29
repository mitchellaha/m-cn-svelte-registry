import type { MetricCardProps } from '$lib/registry/ui/metric-card/index.js';
import type { TrendChartProps } from './trend-chart.svelte';

/** Everything a `TrendChart` draws, plus the sentence a screen reader hears for it. */
export type EnergyChart = Pick<
	TrendChartProps,
	'x' | 'y' | 'series' | 'bars' | 'lines' | 'bands' | 'marks' | 'events' | 'now' | 'aspect'
> & { label: string };

export type EnergyCard = Pick<
	MetricCardProps,
	'title' | 'icon' | 'tone' | 'meta' | 'value' | 'unit' | 'delta' | 'caption'
> & { id: string; chart: EnergyChart };

export type EnergyCardsData = { cards: EnergyCard[] };
