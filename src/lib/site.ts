// Where the built registry JSON is served (GitHub Pages). Same-registry
// registryDependencies in registry.json must use this prefix too.
export const REGISTRY_URL = 'https://mitchellaha.github.io/m-cn-svelte-registry/r';

export type PackageManager = 'pnpm' | 'npm' | 'bun';

export const packageManagers: PackageManager[] = ['pnpm', 'npm', 'bun'];

const runners: Record<PackageManager, string> = { pnpm: 'pnpm dlx', npm: 'npx', bun: 'bun x' };

export const installCommand = (name: string, pm: PackageManager = 'pnpm') =>
	`${runners[pm]} shadcn-svelte@latest add ${REGISTRY_URL}/${name}.json`;
