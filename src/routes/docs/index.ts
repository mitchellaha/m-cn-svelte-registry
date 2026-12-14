import appHeader from './app-header.js';
import avatarLabel from './avatar-label.js';
import bomTreeGrid from './bom-tree-grid.js';
import commandPalette from './command-palette.js';
import compoundTag from './compound-tag.js';
import copyButton from './copy-button.js';
import dataGrid from './data-grid.js';
import deltaPill from './delta-pill.js';
import energyCards from './energy-cards.js';
import featureMenu from './feature-menu.js';
import filterBar from './filter-bar.js';
import iconTile from './icon-tile.js';
import indicator from './indicator.js';
import invoiceBoard from './invoice-board.js';
import matrixGrid from './matrix-grid.js';
import meter from './meter.js';
import metricCard from './metric-card.js';
import metricLedger from './metric-ledger.js';
import periodTrack from './period-track.js';
import recordTable from './record-table.js';
import scopeSwitcher from './scope-switcher.js';
import sidePanel from './side-panel.js';
import starRating from './star-rating.js';
import statCard from './stat-card.js';
import statusBadge from './status-badge.js';
import treasuryWaterfallGrid from './treasury-waterfall-grid.js';
import type { ItemDocs } from './types.js';

// Items with an entry get the full docs page; the rest keep description, preview and install.
export const docs: Record<string, ItemDocs> = {
	'app-header': appHeader,
	'avatar-label': avatarLabel,
	'bom-tree-grid': bomTreeGrid,
	'command-palette': commandPalette,
	'compound-tag': compoundTag,
	'copy-button': copyButton,
	'data-grid': dataGrid,
	'delta-pill': deltaPill,
	'energy-cards': energyCards,
	'feature-menu': featureMenu,
	'filter-bar': filterBar,
	'icon-tile': iconTile,
	indicator: indicator,
	'invoice-board': invoiceBoard,
	'matrix-grid': matrixGrid,
	meter: meter,
	'metric-card': metricCard,
	'metric-ledger': metricLedger,
	'period-track': periodTrack,
	'record-table': recordTable,
	'scope-switcher': scopeSwitcher,
	'side-panel': sidePanel,
	'star-rating': starRating,
	'stat-card': statCard,
	'status-badge': statusBadge,
	'treasury-waterfall-grid': treasuryWaterfallGrid
};

// Code on the page shows the paths the CLI installs to, not the ones this repo uses. Mirrors
// the rewrite `aliases.components` in registry.json gives the CLI (see docs/decisions.md).
export const displaySource = (source: string) =>
	source
		.replaceAll('$lib/registry/blocks/', '#lib/components/')
		.replaceAll('$lib/registry/ui/', '#lib/components/ui/');
