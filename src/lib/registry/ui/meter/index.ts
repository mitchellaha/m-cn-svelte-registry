import Bar, { type MeterBarProps } from './meter-bar.svelte';
import Header from './meter-header.svelte';
import Legend from './meter-legend.svelte';
import Swatch, { type MeterSwatchProps } from './meter-swatch.svelte';
import Root, { type MeterProps, type MeterTone, meterToneVariants } from './meter.svelte';
import { shadeOf } from './shade.js';
import { type MeterPart, type MeterState, useMeter } from './state.svelte.js';

export {
	Root,
	Header,
	Bar,
	Legend,
	Swatch,
	type MeterProps as Props,
	type MeterBarProps as BarProps,
	type MeterSwatchProps as SwatchProps,
	type MeterPart as Part,
	type MeterTone as Tone,
	//
	Root as Meter,
	Header as MeterHeader,
	Bar as MeterBar,
	Legend as MeterLegend,
	Swatch as MeterSwatch,
	meterToneVariants,
	shadeOf,
	useMeter,
	type MeterBarProps,
	type MeterPart,
	type MeterProps,
	type MeterState,
	type MeterSwatchProps,
	type MeterTone
};
