# Color

## Rule

Pick the color by what it means:

1. **Structure** (surfaces, text, lines, focus) uses shadcn's tokens. Always.
2. **Status** (done, at risk, late) uses `StatusBadge`, or the tone paired with that status.
3. **Category** (telling things apart) uses a `tone`, drawn from Tailwind's palette at fixed shades.

This is how shadcn-svelte does it: CSS variables for colors with a meaning, and palette classes with a `dark:` pair for custom colors, as in its Badge docs.

## 1. Structure

`bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `ring-ring`, `bg-primary text-primary-foreground`. A background token pairs with its `-foreground`.

`destructive` is for deleting, errors and a bad change. Tinted, it is one token at two strengths: `bg-destructive/10 text-destructive dark:bg-destructive/20`.

Never write `bg-white`, `text-black` or a gray from the palette. On solid `destructive`, which has no `-foreground` in our theme, use `text-background`: white in light mode, dark in dark mode, where white is only 2.8:1. `text-white` is fine on a solid `-700` fill, where every tone gives 5:1.

## 2. Status

| Status | Means                  | Paired tone |
| ------ | ---------------------- | ----------- |
| `ok`   | Done, healthy, on time | `emerald`   |
| `warn` | Needs attention        | `amber`     |
| `crit` | Failed, late, blocked  | `red`       |
| `idle` | Not started, no news   | `neutral`   |
| `hold` | Paused or disputed     | `violet`    |

- A label for a status is a `StatusBadge`. Its `ok` to `hold` tokens ship in its `cssVars`, so they exist in a project only once it is installed. Only an item that lists `status-badge` in `registryDependencies` may use them.
- Anything else that shows a status (a dot, a card, a bar) takes the paired tone. `invoice-board` does both: its "At risk" group has a `crit` badge and a `red` marker.
- The caller maps status to tone. An item's own `tone` prop takes hues, never `ok` or `crit`.
- A change for better or worse is `emerald` or `destructive`, as in `delta-pill`.

## 3. Category tones

One list, named by hue, the same in every item that takes a `tone`:

`neutral` (default), `red`, `orange`, `amber`, `lime`, `emerald`, `sky`, `violet`, `pink`

An item may offer only the ones it needs, but not other names: `sky` not `blue`, `emerald` not `green`, `amber` not `yellow`.

| Drawn as                       | Light     | Dark      |
| ------------------------------ | --------- | --------- |
| **Mark**: dot, bar, line, icon | `-600`    | `-400`    |
| **Text**                       | `-700`    | `-300`    |
| **Tint** behind text           | `-500/10` | `-500/10` |
| **Line** around a tint         | `-500/25` | `-500/25` |

`neutral` uses tokens instead: `muted-foreground` for marks and text, `muted` for the tint, `border` for the line.

## Do

Classes, when one element takes the color:

```ts
sky: 'bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300';
```

A CSS variable on the root, when several parts take it:

```ts
sky: '[--metric-card-tone:var(--color-sky-600)] dark:[--metric-card-tone:var(--color-sky-400)]';
```

Write class names out in full. Tailwind cannot see `bg-${tone}-500`.

## Don't

- Pair a status with another tone than the one above, or use `red` and `amber` for plain categories next to statuses. Red then reads as late.
- Let color carry the meaning alone. Add a label, an icon or a sign: `delta-pill` has an arrow and a plus or minus.
- Use `-500` for a mark in light mode. Most are too faint on white; amber is 2.1:1.
- Use `chart-1` to `chart-5` for tones. In our theme they are grays.

## Exceptions

- Steps of one hue may fade below the mark contrast when each is named beside it, as in `meter`.
- A strong tint (`-500/25`) needs stronger text, `-800`: `-700` on it is 4.2:1. `compound-tag` uses this for its two halves.
- A solid amber fill takes dark text (`bg-amber-500 text-amber-950`), because a fill dark enough for white is brown.
- An icon on a solid mark takes `text-background`, so it is white on `-600` and dark on `-400`.
- Gold stars. `star-rating` demos use `amber-500`.

## Adding a color

A new meaning needs a token. Follow shadcn's steps: a variable in `:root` and `.dark`, then `--color-x: var(--x)` in `@theme inline`. In a registry item those are `cssVars.light`, `cssVars.dark` and `cssVars.theme`, and `layout.css` carries the same values for the preview.

A new tone is a row in the list above, added to every item that has the full list.

## Still to change

- `record-table` column options take `tone: 'gray' | 'blue' | 'green' | ...` in the caller's data. They are drawn in the right shades now, but the names are off the list. Renaming them to `neutral`, `sky` and `emerald` breaks callers, so it needs the old names kept for a while, or a note in the release.
- `bom-tree-grid` draws its supply status with its own badge tones (`info`, `warning`, `destructive`) instead of `StatusBadge`. "Single source" has no status in the table above, so it needs a ruling first.

## Why

- Contrast, worked out from Tailwind's values on our card colors. Marks need 3:1 and small text 4.5:1 (WCAG 2.2). At `-600` every tone's mark is 3.1:1 or better on white; at `-400`, 6.2:1 or better on the dark card. On a selected row (`bg-muted`) lime and amber marks drop to 2.8:1 and 2.9:1, so a mark there needs its label. Text at `-700` on its tint is 4.6:1 or better; at `-300`, 8.6:1 or better.
- Palette colors travel with Tailwind, so an item installs with no extra tokens. They are variables too: a consumer can set `--color-sky-600` in `@theme`.
- [Theming](https://shadcn-svelte.com/docs/theming), [Badge: custom colors](https://shadcn-svelte.com/docs/components/badge#custom-colors), [cssVars](https://shadcn-svelte.com/docs/registry/registry-item-json).
- `docs/decisions.md`: 2026-11-11 "`status-badge` ships its tokens", 2026-11-28 "Three ui items come out of `invoice-board`", 2026-12-14 "Each status has a paired tone".
