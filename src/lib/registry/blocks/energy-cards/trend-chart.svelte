<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type TrendPoint = { x: number; y: number };
	export type TrendTick = {
		value: number;
		label: string;
		/** Drawn in the foreground colour. */ strong?: boolean;
	};

	export type TrendSeries = {
		points: TrendPoint[];
		curve?: 'linear' | 'step' | 'smooth';
		/** Fills under the line, up to `now` when set. */
		area?: boolean;
		/** Grey instead of the chart colour, for context such as a price under a plan. */
		muted?: boolean;
		/** Dashed all along, for a plan or target. Otherwise only the part after `now` is dotted. */
		dashed?: boolean;
		/** Its own y range, for a series on a different scale from the axis. */
		domain?: [number, number];
	};

	export type TrendBar = {
		x: number;
		y: number;
		/** Shown above the bar. */
		label?: string;
		/** low and mid are paler; high is the full chart colour. */
		level?: 'low' | 'mid' | 'high';
	};

	/** A dashed horizontal line. `label` sits in the y column; `note` sits inside the plot, above the line at the left. */
	export type TrendLine = { y: number; label?: string; note?: string };

	/** A shaded stretch: across x (a time window, labelled at its top) or across y (a target range, labelled at its bottom). */
	export type TrendBand = { x?: [number, number]; y?: [number, number]; label?: string };

	export type TrendMark = {
		x: number;
		y: number;
		/** now: a solid dot in a ring. ring: a hollow dot, for a peak, low or end. */
		kind?: 'now' | 'ring';
		label?: string;
		labelPosition?: 'above' | 'below';
	};

	export type TrendAxis = { min: number; max: number; ticks?: TrendTick[] };

	export type TrendChartProps = WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		x: TrendAxis;
		y: TrendAxis;
		series?: TrendSeries[];
		bars?: TrendBar[];
		lines?: TrendLine[];
		bands?: TrendBand[];
		marks?: TrendMark[];
		/** Small triangles on the baseline at these x values, for events. */
		events?: number[];
		/** Where actuals end: a vertical rule, lines dotted after it, areas cut at it. */
		now?: number;
		/** Width over height of the plot. */
		aspect?: number;
		/** Required: the chart is an image to assistive tech. */
		'aria-label': string;
	};

	type XY = { x: number; y: number };

	/** Monotone cubic through the points (from metric-ledger's sparkline): no overshoot at peaks. */
	export function smoothPath(xy: XY[]) {
		const n = xy.length;
		if (n < 2) return '';
		const slope = (i: number) => (xy[i + 1].y - xy[i].y) / (xy[i + 1].x - xy[i].x || 1);
		const tangent = xy.map((_, i) => {
			if (i === 0) return slope(0);
			if (i === n - 1) return slope(n - 2);
			const a = slope(i - 1);
			const b = slope(i);
			if (a * b <= 0) return 0;
			const cap = 3 * Math.min(Math.abs(a), Math.abs(b));
			return Math.sign(a) * Math.min(Math.abs(a + b) / 2, cap);
		});
		let d = `M${xy[0].x},${xy[0].y}`;
		for (let i = 1; i < n; i++) {
			const dx = (xy[i].x - xy[i - 1].x) / 3;
			d +=
				` C${xy[i - 1].x + dx},${xy[i - 1].y + tangent[i - 1] * dx}` +
				` ${xy[i].x - dx},${xy[i].y - tangent[i] * dx} ${xy[i].x},${xy[i].y}`;
		}
		return d;
	}

	export function linePath(xy: XY[], curve: TrendSeries['curve'] = 'linear') {
		if (xy.length < 2) return '';
		if (curve === 'smooth') return smoothPath(xy);
		let d = `M${xy[0].x},${xy[0].y}`;
		for (let i = 1; i < xy.length; i++)
			d += curve === 'step' ? ` H${xy[i].x} V${xy[i].y}` : ` L${xy[i].x},${xy[i].y}`;
		return d;
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		x,
		y,
		series = [],
		bars = [],
		lines = [],
		bands = [],
		marks = [],
		events = [],
		now,
		aspect = 3,
		...restProps
	}: TrendChartProps = $props();

	const uid = $props.id();
	// Plot box in viewBox units. Shapes only; every label is HTML placed by percent, so text
	// keeps its size while the SVG scales.
	const W = 300;
	const H = $derived(W / aspect);
	const PAD = 6;

	const sx = (v: number) => PAD + ((v - x.min) / (x.max - x.min || 1)) * (W - PAD * 2);
	const sy = (v: number, d: [number, number] = [y.min, y.max]) =>
		PAD + (1 - (v - d[0]) / (d[1] - d[0] || 1)) * (H - PAD * 2);
	const pctX = (v: number) => (sx(v) / W) * 100;
	const pctY = (v: number) => (sy(v) / H) * 100;

	const nowX = $derived(now === undefined ? undefined : sx(now));
	const base = $derived(H - PAD);
	const grid = $derived((y.ticks ?? []).filter((t) => t.value !== y.min));

	const paths = $derived(
		series.map((s) => {
			const xy = s.points.map((p) => ({ x: sx(p.x), y: sy(p.y, s.domain) }));
			const line = linePath(xy, s.curve);
			const area =
				s.area && xy.length > 1
					? `${line} L${xy[xy.length - 1].x},${base} L${xy[0].x},${base} Z`
					: '';
			return { s, line, area };
		})
	);

	const step = $derived(bars.length > 1 ? (sx(bars[1].x) - sx(bars[0].x)) * 0.55 : 20);
	const BAR_LEVEL = { low: 'opacity-35', mid: 'opacity-65', high: 'opacity-100' };
</script>

<div
	bind:this={ref}
	data-slot="trend-chart"
	role="img"
	class={cn('grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 text-xs', className)}
	{...restProps}
>
	<div class="relative" style:aspect-ratio={aspect} aria-hidden="true">
		<svg viewBox="0 0 {W} {H}" class="absolute inset-0 size-full overflow-visible">
			<defs>
				{#if nowX !== undefined}
					<clipPath id="{uid}-past"><rect x="0" y="-20" width={nowX} height={H + 40} /></clipPath>
					<clipPath id="{uid}-future">
						<rect x={nowX} y="-20" width={W - nowX + 20} height={H + 40} />
					</clipPath>
				{/if}
			</defs>

			{#each bands as band, i (i)}
				{@const x0 = band.x ? sx(band.x[0]) : PAD}
				{@const x1 = band.x ? sx(band.x[1]) : W - PAD}
				{@const y0 = band.y ? sy(band.y[1]) : PAD}
				{@const y1 = band.y ? sy(band.y[0]) : base}
				<rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} class="fill-current opacity-12" />
			{/each}

			{#each grid as tick (tick.value)}
				<line
					x1={PAD}
					x2={W - PAD}
					y1={sy(tick.value)}
					y2={sy(tick.value)}
					class="stroke-muted-foreground/40"
					stroke-width="0.6"
					stroke-dasharray="1 2.5"
				/>
			{/each}
			{#each lines as l (l.y)}
				<line
					x1={PAD}
					x2={W - PAD}
					y1={sy(l.y)}
					y2={sy(l.y)}
					class="stroke-muted-foreground/70"
					stroke-width="0.8"
					stroke-dasharray="3 2.5"
				/>
			{/each}
			<line x1={PAD} x2={W - PAD} y1={base} y2={base} class="stroke-border" stroke-width="1" />

			{#each bars as bar (bar.x)}
				<rect
					x={sx(bar.x) - step / 2}
					y={sy(bar.y)}
					width={step}
					height={Math.max(base - sy(bar.y), 0)}
					rx="1"
					class={cn('fill-current', BAR_LEVEL[bar.level ?? 'mid'])}
				/>
			{/each}

			{#each paths as p, i (i)}
				{@const stroke = p.s.muted ? 'stroke-muted-foreground/70' : 'stroke-current'}
				{#if p.area}
					<path
						d={p.area}
						class="fill-current opacity-15"
						clip-path={nowX !== undefined ? `url(#${uid}-past)` : undefined}
					/>
				{/if}
				{#if p.s.dashed}
					<path d={p.line} fill="none" class={stroke} stroke-width="1.5" stroke-dasharray="3 3" />
				{:else}
					<path
						d={p.line}
						fill="none"
						class={stroke}
						stroke-width={p.s.muted ? 1.2 : 1.8}
						stroke-linejoin="round"
						clip-path={nowX !== undefined ? `url(#${uid}-past)` : undefined}
					/>
					{#if nowX !== undefined}
						<path
							d={p.line}
							fill="none"
							class={stroke}
							stroke-width="1.5"
							stroke-dasharray="1.5 3"
							stroke-linecap="round"
							clip-path="url(#{uid}-future)"
						/>
					{/if}
				{/if}
			{/each}

			{#if nowX !== undefined}
				<line x1={nowX} x2={nowX} y1={PAD - 4} y2={base} class="stroke-muted-foreground/60" />
			{/if}

			{#each events as e (e)}
				<path
					d="M{sx(e) - 3},{base - 1} L{sx(e)},{base - 6} L{sx(e) + 3},{base - 1} Z"
					class="fill-current"
				/>
			{/each}

			{#each marks as m, i (i)}
				{#if m.kind === 'now'}
					<circle cx={sx(m.x)} cy={sy(m.y)} r="8" class="fill-current stroke-current opacity-20" />
					<circle cx={sx(m.x)} cy={sy(m.y)} r="3.5" class="fill-foreground" />
				{:else}
					<circle
						cx={sx(m.x)}
						cy={sy(m.y)}
						r="3"
						class="fill-background stroke-current"
						stroke-width="1.5"
					/>
				{/if}
			{/each}
		</svg>

		{#each bands as band, i (i)}
			{#if band.label}
				<span
					class={cn(
						'absolute truncate px-1 leading-tight',
						band.y && !band.x && '-translate-y-full text-[0.625rem]'
					)}
					style:left="{band.x ? pctX(band.x[0]) : (PAD / W) * 100}%"
					style:top="{band.x ? (PAD / H) * 100 : pctY(band.y?.[0] ?? y.min)}%"
				>
					{band.label}
				</span>
			{/if}
		{/each}
		{#each lines as l (l.y)}
			{#if l.note}
				<span
					class="absolute -translate-y-full px-1 leading-tight"
					style:left="{(PAD / W) * 100}%"
					style:top="{pctY(l.y)}%"
				>
					{l.note}
				</span>
			{/if}
		{/each}
		{#each [...marks, ...bars.map( (b) => ({ x: b.x, y: b.y, label: b.label, labelPosition: 'above' as const }) )] as m, i (i)}
			{#if m.label}
				<span
					class={cn(
						'absolute -translate-x-1/2 font-medium whitespace-nowrap text-foreground tabular-nums',
						m.labelPosition === 'below' ? 'translate-y-1.5' : '-translate-y-[calc(100%+0.375rem)]'
					)}
					style:left="{pctX(m.x)}%"
					style:top="{pctY(m.y)}%"
				>
					{m.label}
				</span>
			{/if}
		{/each}
	</div>

	<div class="relative min-w-6 text-muted-foreground tabular-nums" aria-hidden="true">
		{#each y.ticks ?? [] as tick (tick.value)}
			<span
				class={cn('absolute -translate-y-1/2 whitespace-nowrap', tick.strong && 'text-foreground')}
				style:top="{pctY(tick.value)}%"
			>
				{tick.label}
			</span>
		{/each}
		{#each lines as l (l.y)}
			{#if l.label}
				<span class="absolute -translate-y-1/2 whitespace-nowrap" style:top="{pctY(l.y)}%">
					{l.label}
				</span>
			{/if}
		{/each}
	</div>

	<div class="relative h-4 text-muted-foreground tabular-nums" aria-hidden="true">
		{#each x.ticks ?? [] as tick (tick.value)}
			<span
				class={cn('absolute -translate-x-1/2 whitespace-nowrap', tick.strong && 'text-foreground')}
				style:left="{pctX(tick.value)}%"
			>
				{tick.label}
			</span>
		{/each}
	</div>
</div>
