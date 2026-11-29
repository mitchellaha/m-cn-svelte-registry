import Root, { type DeltaPillProps } from './delta-pill.svelte';
import {
	type DeltaFormat,
	type DeltaChange,
	type DeltaFormatOptions,
	type Pill,
	type PillOptions,
	deltaOf,
	formatValue,
	pillOf
} from './delta.js';

export {
	Root,
	type DeltaPillProps as Props,
	//
	Root as DeltaPill,
	deltaOf,
	formatValue,
	pillOf,
	type DeltaChange,
	type DeltaFormat,
	type DeltaFormatOptions,
	type DeltaPillProps,
	type Pill,
	type PillOptions
};
