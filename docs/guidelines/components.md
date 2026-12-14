# Components: one piece, or parts

## Rule

Make a compound component (`Card.Root`, `Card.Header`) when callers fill in, leave out or reorder the content. Make a single component with props when it is one small thing or draws from data.

Quick test: a prop that holds **content** (a title, an icon, a button) wants to be a part. A prop that holds a **setting** (`tone`, `size`) stays a prop. The number of props does not decide it: `delta-pill` has eight settings and is one component.

| Use parts                                         | Use props                                     |
| ------------------------------------------------- | --------------------------------------------- |
| Callers write the content: `metric-card`, `meter` | One small thing: `delta-pill`, `status-badge` |
| Pieces get swapped, as a list for a table         | The layout never changes: `copy-button`       |
| Props like `showX` or `headerText` keep coming    | It draws from data: grids, `BreakdownList`    |

## Do

```svelte
<script lang="ts">
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';
</script>

<MetricCard.Root tone="sky">
	<MetricCard.Header>
		<MetricCard.Title><GaugeIcon /> API latency</MetricCard.Title>
		<MetricCard.Action>10 days</MetricCard.Action>
	</MetricCard.Header>
	<MetricCard.Content>
		<MetricCard.Value>124</MetricCard.Value>
	</MetricCard.Content>
</MetricCard.Root>
```

**Files and names**

- One file per part: `metric-card-title.svelte`. `Root` is `metric-card.svelte`.
- Reuse shadcn's part names where they fit: `Root`, `Header`, `Title`, `Description`, `Action`, `Content`, `Footer`.
- `index.ts` exports each part short and long (`Title` and `MetricCardTitle`), with its props type when it adds any.
- Every part takes `class`, a bindable `ref` and its element's attributes, and sets `data-slot="metric-card-title"`. Parts that hold content render `children`.
- List every file in `registry.json`.

**Sharing between parts**

- Looks (tone, spacing) go down as CSS variables set on `Root`. Parts read them with `text-(--metric-card-tone)` and need no context.
- State (selection, hover) goes through `createContext`, as a class with `$state` and `$derived` fields in a `.svelte.ts` file. Pass props into it as getters so they stay reactive.
- State the caller cares about is a `$bindable` prop: `bind:selected`.
- A label or id from outside may match nothing. Resolve it against the current data before using it.

**Customizing**

- Pass the shared state to `children` so callers can add their own part, as `Breakdown` does for a `Table`.
- Let the caller's handlers run next to built-in ones; do not let `...restProps` replace them.

## Don't

- Add a prop for each new piece of content (`icon`, `meta`, `action`, `chart`). `metric-card` reached fourteen before it was split.
- Let one part change another behind the caller's back. Selecting a breakdown line sets `selected`; the caller decides what the headline shows.
- Make a part for every element, or for pieces that need all the data at once. A fold and its subtotal stay inside `BreakdownList`.
- Use context for something a CSS variable can carry.

## Exceptions

- Blocks keep `data` as a required prop (see `CLAUDE.md`) and compose the parts inside, as `energy-cards` does. Their root still takes `class`, `ref`, attributes and a `data-slot`. A block that opens from a button, as `scope-switcher` does, puts them on the button. A dialog on its own (`command-palette`) has no root to put them on.
- `DataGrid.Search` takes `class` on its group, and `ref` and attributes on the input, because callers focus the input.
- `side-panel` is an aside, a sheet or a drawer. `ref` and attributes go to the one that shows; `class` goes to the docked one only.
- A part nearly everyone sets up the same way can be a thin wrapper: `MetricCard.BreakdownBar` is a `Meter` already wired to the breakdown.

## Still to change

- `stat-card` and `side-panel` take their content as props (`label`, `value`, `actions`). Splitting them into parts breaks callers.
- `copy-button`: a caller's `onclick` replaces the copy. It was chosen to match the React version, before the rule above.

## Why

- `docs/decisions.md`, 2026-12-14: "`metric-card` is built from parts" and "`meter` is its own ui item".
- [shadcn-svelte Card](https://shadcn-svelte.com/docs/components/card), [Svelte context](https://svelte.dev/docs/svelte/context).
