# m-cn-svelte-registry

A shadcn-svelte component registry on Bits UI (`data-grid` and `record-table` also use UI SDK for grid behaviour, see `docs/decisions.md`), style `mira`, icons lucide, font Inter. Svelte sibling of `mitchellaha/m-cn-registry` (React, Base UI). Same look: both use mira, neutral, default radius, Inter.

Why things are the way they are: `docs/decisions.md`. Read it before changing layout, aliases, lint config, or hosting.

How to build and style components: `docs/guidelines/README.md`. Read it, and the file it points to, before creating or restyling one.

## Stack

SvelteKit 3, Svelte 5 (runes), Tailwind v4, shadcn-svelte 1.8, Bits UI 2, `@sveltejs/adapter-static`, hosted on GitHub Pages.

SvelteKit 3 differs from training data: `$lib` is gone (use `#lib`, Node subpath imports in `package.json`), there is no `svelte.config.js` (kit options are passed to `sveltekit()` in `vite.config.ts`), and `tsconfig.json` extends `$app/tsconfig`. Read `node_modules/@sveltejs/kit` docs or https://svelte.dev/docs/kit/migrating-to-sveltekit-3 before guessing.

## Layout

- `registry.json`: every item. All of `dependencies`, `devDependencies`, `registryDependencies` must be present (empty arrays are fine) or `registry build` fails.
- `src/lib/registry/ui/<name>/<name>.svelte` + `index.ts`: `registry:ui` items.
- `src/lib/registry/blocks/<name>/<name>.svelte` + `<name>-demo.svelte` + helpers: `registry:block` items. Component takes `data` as a required prop; the demo holds sample data. Files import each other relatively, and each `files` entry in `registry.json` sets `"target": "<name>/<file>"`.
- `src/lib/components/ui/` and `src/lib/hooks/`: installed by the shadcn-svelte CLI, for the preview app and as dependencies. Never published, never hand-edited, excluded from Prettier and ESLint.
- `src/routes/groups.ts`: the sidebar groups. Components = `registry:ui`; Composites = `registry:block` without `"categories": ["page"]`. Other `categories` put an item in a sub-group (`"data-grid"` = "Data Tables / Grids", `"badges"` = "Badges & Indicators"; the map is `SUBGROUPS` in that file, and a new item needs one of its categories or it sits ungrouped at the top). Page blocks (with that category) are left out and shown on `/blocks`.
- `src/routes/(docs)/`: layout with header and sidebar. `+page.svelte` is the index of cards; `components/[name]/` is one prerendered page per Component or Composite: title, description, demo in `preview-frame.svelte` (Phone / Tablet / Desktop toggle), install command.
- `src/routes/docs/`: per-item docs (lead, setup, usage, features, examples, props tables) for the full shadcn-style item page. One `<name>.ts` per item, registered in `index.ts` (every Component and Composite has one; a new item needs one too). `components/[name]/+page.ts` loads it lazily per page. Examples live in `src/routes/demos/<name>/` and stay out of the `demos` map. Code is highlighted in `components/[name]/+page.server.ts`.
- `src/routes/blocks/`: page blocks in a shadcn-svelte style viewer (Preview / Code tabs). Code is highlighted by Shiki in `+page.server.ts` at prerender.
- `src/routes/sink/`: every Component and Composite demo on one page.
- `src/routes/demos/index.ts`: one entry per item (demo component, iframe height). Add an entry for every new item. ui-item demos live in `src/routes/demos/`; block demos are the published `*-demo.svelte` files.
- `src/routes/preview/[name]/`: standalone, prerendered page per item. Phone and Tablet load it in an iframe at 390 / 768px so Tailwind breakpoints respond to that width.
- `src/lib/site.ts`: `REGISTRY_URL`, the GitHub Pages address of the built JSON.
- `static/r/`: build output of `pnpm registry:build`, gitignored. CI builds it.

## Rules

- Imports in registry sources: shadcn-svelte components and utils via `#lib/components/ui/x/index.js` and `#lib/utils.js`; our own ui items via `$lib/registry/ui/x/index.js`, other blocks via `$lib/registry/blocks/<block>/<file>`. The CLI rewrites `$lib/registry/ui/...` by default and `$lib/registry/blocks/...` because `registry.json` sets `aliases.components`; nothing else under `$lib/registry`, and never `#lib/registry/...`.
- `$lib/registry` is defined by us in two places that must match: `resolve.alias` in `vite.config.ts` and `paths` in `tsconfig.json`.
- `registryDependencies`: bare name = official shadcn-svelte item; our own items = full URL `https://mitchellaha.github.io/m-cn-svelte-registry/r/<name>.json` (resolves only after deploy).
- `dependencies` lists every npm package the item imports (`@lucide/svelte`, `tailwind-variants`, `bits-ui` when imported directly).
- Component shape follows shadcn-svelte: module script exports variants and a `XProps` type; instance script destructures `ref = $bindable(null)`, `class: className`, `...restProps`; `index.ts` exports `Root`, `Props`, and the named component.
- Icons: `import XIcon from '@lucide/svelte/icons/x'` (per-icon path).
- Verify before calling anything done: `pnpm check && pnpm lint && pnpm build`, then click through the preview.
- Commit only when asked.

## Dev server

`pnpm dev --port 5173 --strictPort`. `.claude/launch.json` has a `dev` entry; when this repo is not the session's primary project, start it with Bash in the background and open `http://localhost:5173` with `preview_start { url }`.

## Docs lookup

- Svelte and SvelteKit 3: use the Svelte MCP (official `svelte` plugin, enabled in `.claude/settings.json` via `sv add ai-tools`). It serves current svelte.dev docs; run its autofixer on new or edited `.svelte` files. Context7 is not reliable for SvelteKit 3.
- shadcn-svelte: Context7 `/websites/shadcn-svelte`.
- UI SDK (`@ui-sdk/core` and `@ui-sdk/svelte`, pinned beta): in use for grid behaviour in `data-grid` and `record-table`; popups stay on Bits UI (see `docs/decisions.md`). Read `node_modules/@ui-sdk/svelte/docs/llms.txt` first; to build a primitive, search `docs/core.md` there by heading and read `rendering.md` next to it. The docs ship with the pinned version, so they match the installed beta.
- TanStack Table (`@tanstack/svelte-table` 9): before writing or changing table code, read the matching skill. They ship with the installed version, so they beat training data (which is mostly v8).
  - Svelte adapter, in `node_modules/@tanstack/svelte-table/skills/`: `getting-started/SKILL.md` (setup, rendering, `createTableHook`, Query, Virtual) and `table-state/SKILL.md` (reactive reads, controlled slices).
  - Shared core, in `node_modules/.pnpm/node_modules/@tanstack/table-core/skills/`: `core`, `table-features` (sorting, filtering, grouping, selection, pinning), `table-state`, `custom-features`, each with a `SKILL.md`.
  - Where a skill says `intent load <package>#<skill>`, read `skills/<skill>/SKILL.md` in that package instead; the Intent CLI is not installed. Where a skill and `docs/decisions.md` disagree, `docs/decisions.md` wins.
