import Compact from '../demos/period-track/compact.svelte';
import Marker from '../demos/period-track/marker.svelte';
import Segments from '../demos/period-track/segments.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/period-track';

const docs: ItemDocs = {
	lead: 'A row of period bars, such as months, with colored stretches drawn across them.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { PeriodTrack } from '#lib/components/ui/period-track/index.js';

  // Day numbers from 1 Jan.
  const periods = [
    { label: 'Jan', start: 0, end: 31 },
    { label: 'Feb', start: 31, end: 59 }
  ];
</script>

<PeriodTrack
  {periods}
  segments={[{ start: 20, end: 45, tone: 'sky' }]}
  aria-label="Open from day 20 to 45"
/>`
		}
	],
	features: [
		{
			title: 'Bars',
			items: [
				'One bar per period, each with a label underneath',
				'`start` and `end` use any unit, as long as periods and segments share it',
				'A segment can cross several periods; each bar shows the part inside it'
			]
		},
		{
			title: 'Segments',
			items: [
				'Six tones: `neutral`, `red`, `amber`, `violet`, `emerald`, `sky`',
				'`faded` draws a stretch lighter, for the lead-up to the main one'
			]
		},
		{
			title: 'Layout',
			items: [
				'A `marker` snippet after the last bar, centered on the bars',
				'`hideLabels` removes the labels; `dense` pulls them closer',
				'With an `aria-label` the track is exposed as an image',
				'Color alone does not say a stretch is late; add a `marker` or a label'
			]
		}
	],
	examples: [
		{
			id: 'segments',
			title: 'Segments',
			description:
				'A segment across two months fills part of each bar. A `faded` segment leads up to a stronger one.',
			component: Segments,
			file: `${DIR}/segments.svelte`
		},
		{
			id: 'marker',
			title: 'Marker',
			description:
				'The `marker` snippet draws something after the last bar, such as a status icon.',
			component: Marker,
			file: `${DIR}/marker.svelte`
		},
		{
			id: 'compact',
			title: 'Dense and no labels',
			description: '`dense` pulls the labels against the bars. `hideLabels` removes them.',
			component: Compact,
			file: `${DIR}/compact.svelte`
		}
	],
	api: [
		{
			title: 'PeriodTrack',
			description: 'Other `div` attributes pass through.',
			rows: [
				{
					name: 'periods',
					type: 'PeriodTrackPeriod[]',
					description: 'One bar each.'
				},
				{
					name: 'segments',
					type: 'PeriodTrackSegment[]',
					description: 'Filled stretches. A stretch may cross several periods.'
				},
				{
					name: 'marker',
					type: 'Snippet',
					description: 'Shown after the last bar, such as a status icon.'
				},
				{
					name: 'hideLabels',
					type: 'boolean',
					default: 'false',
					description: 'Hides the labels under the bars.'
				},
				{
					name: 'dense',
					type: 'boolean',
					default: 'false',
					description: 'Pulls the labels up against the bars.'
				},
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					default: 'null',
					description: 'The element. Bindable.'
				}
			]
		},
		{
			title: 'PeriodTrackPeriod',
			rows: [
				{ name: 'label', type: 'string', description: 'Text under the bar.' },
				{
					name: 'start',
					type: 'number',
					description: 'Start in any unit, the same for every period and segment.'
				},
				{ name: 'end', type: 'number', description: 'End, in the same unit.' }
			]
		},
		{
			title: 'PeriodTrackSegment',
			rows: [
				{ name: 'start', type: 'number', description: 'Start, in the unit the periods use.' },
				{ name: 'end', type: 'number', description: 'End, in the same unit.' },
				{
					name: 'tone',
					type: "'neutral' | 'red' | 'amber' | 'violet' | 'emerald' | 'sky'",
					default: "'neutral'",
					description: 'Color of the stretch.'
				},
				{
					name: 'faded',
					type: 'boolean',
					description: 'Drawn lighter, for the part that leads up to the main stretch.'
				}
			]
		}
	]
};

export default docs;
