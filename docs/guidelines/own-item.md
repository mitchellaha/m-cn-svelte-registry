# When something becomes its own item

## Rule

Give a piece its own registry item when someone would install it **without** the thing it came from. Until then keep it as close to its only user as you can.

## The steps

Move one step down only when the current one stops working.

| Step                          | Move here when                                    | Example                           |
| ----------------------------- | ------------------------------------------------- | --------------------------------- |
| 1. Markup in the component    | It starts here                                    |                                   |
| 2. A private file beside it   | It has its own logic, or the file is hard to read | `record-table/record-fill.svelte` |
| 3. A part of a compound       | Callers want to leave it out, move it or swap it  | `MetricCard.BreakdownList`        |
| 4. Its own `registry:ui` item | All four checks below pass                        | `meter`                           |

## The four checks for step 4

1. **You can describe it without its parent.** "A usage bar split into parts" passes. "The rows under a metric card's figure" does not.
2. **It has a second use you can name.** Another item uses it, a third copy of it is about to appear, or a real screen needs it alone. "It might be handy" is not a use.
3. **It can stop knowing its parent.** No parent context, no parent CSS variable, no parent data type. It takes plain values and a `format` function.
4. **It is the real thing.** You would support its props for good. A stand-in stays private until the real one exists.

One more sign: it has behavior of its own, such as keyboard steps, a hover readout or states like "over the total". That needs its own docs and examples.

## Do

- Let the parent depend on the new item, never the other way round. List its URL in the parent's `registryDependencies`.
- Keep the parent's API with a thin wrapper that only connects the two. `MetricCard.BreakdownBar` passes the lines, the format, the tone and the hover to a `Meter`, and draws nothing itself.
- Move the logic, do not copy it. The shade steps live in `meter`; `metric-card` imports them.
- Give it a `registry.json` entry, a demo, a docs page and a line in `docs/decisions.md`.

## Don't

- Split because a file is long. That is step 2.
- Split a piece that needs its parent's state for everything it does. `BreakdownList` needs the lines, the selection and the hover, so it stays a part.
- Publish something to share it between two of our own blocks when a private file would do. Every item is a public API.
- Build a second version of an item we have. Add an option to the first one, or say in its comment why it differs.

## Exceptions

- A piece of the grids goes into `data-grid`, not an item of its own. `DataGrid.DisplayMenu` moved there at its third copy, and the cells, filters and keyboard of `record-table` when the Data Grid needed them.
- A vendored component is an item from the start, with its license.

## Worth a look

Pieces that may have outgrown their place. None has passed all four checks yet.

- `metric-ledger/sparkline`: passes 1, 3 and 4, and needs a second use.
- `treasury-waterfall-grid/attainment-ring`: a small progress ring. `bom-tree-grid` draws the same ring inline, so there are two copies. It fails check 3, because the 80% line is treasury's. At a third copy it goes into the `data-grid` kit, with a `tone` prop.
- `matrix-grid/group-menu` and `DataGrid.GroupMenu` both pick what rows are grouped by. Matrix's takes a longer list that the user reorders; the Data Grid's takes two. Moving `matrix-grid` onto `DataGrid.Root` would leave one.
- `app-shell/account-menu`: `app-header` draws a second one, with its own copy of the initials rule.

## Why

- `docs/decisions.md`: 2026-12-14 "`meter` is its own ui item", 2026-11-29 "The Display menu is a kit piece".
