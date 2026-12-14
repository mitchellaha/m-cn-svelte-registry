# Styling

## Rule

Match style `mira`. When in doubt, open the nearest shadcn component in `src/lib/components/ui/` and use its classes. Use Tailwind's scale, not arbitrary values.

## What follows the project's theme

shadcn-svelte lets each project pick a theme. Follow every setting that is a CSS variable, and support one choice of each that is written into the code.

| Setting           | How it reaches a component               | We                                                                                                                    |
| ----------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Base color, theme | `--background`, `--primary` and so on    | Follow it: use the tokens (see [color.md](./color.md))                                                                |
| Radius            | `--radius`, and steps worked out from it | Follow it: `rounded-sm` to `rounded-4xl`                                                                              |
| Font              | `--font-sans`                            | Follow it: never set a font family                                                                                    |
| Heading font      | `--font-heading`                         | Follow it: `cn-font-heading` on titles, see below                                                                     |
| Chart color       | `--chart-1` to `--chart-5`               | Follow it only in a chart with no `tone`. In our theme `chart-1` is near white, so `metric-ledger` draws in `primary` |
| Menu, menu accent | Classes on shadcn's menus                | Follow it by using shadcn's menus, not our own                                                                        |
| Style             | Different code per style                 | `mira` only                                                                                                           |
| Icon library      | Icons swapped at install                 | Lucide only                                                                                                           |

`tone` does not follow the theme. A project that picks Pink wants pink buttons, not a pink "Late" dot.

**Heading font.** `cn-font-heading` is shadcn's marker, not a real class. The CLI turns it into `font-heading` when the project sets a heading font, and removes it otherwise. It only finds the marker in a plain `class`, or a string inside `cn()`, on an element that is **not** inside a `{#snippet}`. There, and in `tv()`, write `font-(family-name:--font-heading)`, which falls back to the body font. shadcn's own titles (`Card.Title`, `Sheet.Title`) already have it.

## Scale

| What        | Use                                                                                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Radius**  | `rounded-lg` cards and panels, `rounded-md` controls and rows, `rounded-sm` small chips, `rounded-full` dots and pills                                    |
| **Text**    | `text-2xl font-semibold tracking-tight` a figure, `text-xl` with the same a page title, `text-sm` content and titles, `text-xs` labels, meta and controls |
| **Height**  | `h-7` a control, `h-6` small, `h-8` large: the same as `Button`                                                                                           |
| **Spacing** | `p-4` in a card, `gap-3` between cards, `gap-2` between an icon and its text, `gap-1` between stacked lines                                               |
| **Icon**    | `size-4` beside `text-sm`, `size-3.5` beside `text-xs`. Inside a `Button`, `data-icon` and no size                                                        |
| **Edge**    | `border bg-card` on a card. A shadow only on something that floats                                                                                        |

Numbers that line up or change take `tabular-nums`.

## States

| State                   | Use                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| **Hover**               | `hover:bg-muted/50`                                                                                   |
| **Selected**            | `bg-muted`, with `aria-pressed` or `data-state="selected"`                                            |
| **Focus, has a border** | `focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30`, as `Button`              |
| **Focus, no border**    | `focus-visible:ring-3 focus-visible:ring-ring/50`, the ring `Badge` uses. Add `ring-inset` at an edge |
| **Disabled**            | `disabled:pointer-events-none disabled:opacity-50`                                                    |

Always pair a focus style with `outline-none`, and never remove the outline without one.

## Motion

- Feedback (hover, color, opacity): `transition-colors` or `transition-opacity` with no duration, which is Tailwind's 150ms and what mira does. Something of ours that opens or moves: 200 to 280ms with `ease-[cubic-bezier(0.23,1,0.32,1)]`. This one is our choice; mira's popups take 100ms.
- Animate `transform`, `opacity` and `clip-path`. Say why in a comment when it has to be a layout property.
- Add `motion-reduce:transition-none` to anything that moves or resizes.

## Do

```svelte
class={cn(
	'flex w-full items-baseline gap-2 rounded-md px-2 py-1 text-left transition-colors outline-none',
	'hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50',
	active && 'bg-muted hover:bg-muted',
	className
)}
```

- `className` goes last, so the caller wins.
- Variants go in `tv()` in the module script, exported as `xVariants`.
- Titles end in an ellipsis (`min-w-0 truncate`). Labels in a list wrap, so nothing is lost on a phone.
- Lay out by the container (`@container`, `@xl:`) when an item may sit in a narrow column. Use the window (`sm:`, `lg:`) for page layout.

## Don't

- Write `text-[11px]` or `rounded-[5px]` when a step of the scale is close.
- Set a margin on an item's root. The caller owns the space around it.
- Restyle a file in `src/lib/components/ui/`. Wrap it, or pass `class`.

## Exceptions

- `text-[0.625rem]` is mira's own size for badges, keyboard hints and `xs` buttons. Use it only for that kind of thing, which includes the initials in an `xs` avatar and a label inside a chart's band, where `text-xs` runs into the line.
- Dense grids (`record-table`, `matrix-grid`, `bom-tree-grid`) may go below the height and text scale. Their cells and headers take `focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset`, because a wider ring covers the figure.
- Grid cells are opaque, so pinned columns hide what scrolls under them. Hover, selected and band fills are mixed into the background with `color-mix()` instead of `bg-muted/50`, and selected takes a primary tint. `DataGrid.Panel` is `bg-background` to match. In `record-table` the active cell takes `ring-primary`, focused or not: it marks the current cell.
- A card with a border may show selected as a ring: `border-ring ring-1 ring-ring/40`, as `stat-card` does.
- On a solid fill, such as `compound-tag`, a muted overlay does not show. Hover changes the brightness, and a control rings in `ring-current/50`.
- A part may set a margin that places it inside its own item (`MetricCard.Chart` takes `mt-auto`). `DataGrid.RowToggle` has `-ms-1.5`, so its icon lines up with the cell's text.
- The grids are page wide, so their toolbars and pager may use the window (`sm:`).
- `app-shell`'s page and panels are `rounded-xl`, like shadcn's inset sidebar.
- A corner smaller than `rounded-sm` is worked out from it, so it still follows the theme: `rounded-[calc(var(--radius-sm)/2)]`.
- `star-rating` is vendored and keeps its own classes.

## Still to change

- `energy-cards` sets its columns by the window, so in a narrow column callers must override them. Following the container breaks those overrides.

## Why

- Taken from the mira components installed here: their controls are `rounded-md`, `text-xs/relaxed` and `h-7`, and their cards `rounded-lg`.
- `docs/decisions.md`: 2026-11-11 "Style mira, neutral, Inter, default radius, lucide", 2026-12-14 "Every component follows the guidelines".
