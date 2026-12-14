import Close, { type SidePanelCloseProps } from './side-panel-close.svelte';
import Content from './side-panel-content.svelte';
import Description from './side-panel-description.svelte';
import Header from './side-panel-header.svelte';
import Title from './side-panel-title.svelte';
import Root, { type SidePanelProps } from './side-panel.svelte';
import { type SidePanelLayout, type SidePanelState, useSidePanel } from './state.svelte.js';

export {
	Root,
	Header,
	Title,
	Description,
	Close,
	Content,
	type SidePanelProps as Props,
	type SidePanelCloseProps as CloseProps,
	//
	Root as SidePanel,
	Header as SidePanelHeader,
	Title as SidePanelTitle,
	Description as SidePanelDescription,
	Close as SidePanelClose,
	Content as SidePanelContent,
	useSidePanel,
	type SidePanelCloseProps,
	type SidePanelLayout,
	type SidePanelProps,
	type SidePanelState
};
