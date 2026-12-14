<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	type Task = {
		id: string;
		title: string;
		owner: string | null;
		due: string | null;
		hours: number | null;
		done: boolean;
	};

	let tasks = $state.raw<Task[]>([
		{
			id: '1',
			title: 'Draft the brief',
			owner: 'Ada King',
			due: '2026-03-02',
			hours: 6,
			done: true
		},
		{
			id: '2',
			title: 'Book the venue',
			owner: 'Ben Ortiz',
			due: '2026-03-09',
			hours: 2,
			done: false
		},
		{ id: '3', title: 'Invite speakers', owner: null, due: '2026-03-16', hours: 12, done: false },
		{ id: '4', title: 'Print the badges', owner: 'Cleo Park', due: null, hours: 3, done: false }
	]);

	const columns: DataGrid.GridColumn<Task>[] = [
		{ id: 'title', header: 'Task', type: 'text', accessor: (t) => t.title, editable: true },
		{
			id: 'owner',
			header: 'Owner',
			type: 'person',
			accessor: (t) => t.owner,
			editable: true,
			options: ['Ada King', 'Ben Ortiz', 'Cleo Park'].map((value) => ({ value }))
		},
		{ id: 'due', header: 'Due', type: 'date', accessor: (t) => t.due, editable: true },
		{
			id: 'hours',
			header: 'Hours',
			type: 'number',
			accessor: (t) => t.hours,
			editable: true,
			total: 'sum'
		},
		{ id: 'done', header: 'Done', type: 'boolean', accessor: (t) => t.done, editable: true }
	];
</script>

<DataGrid.Root bind:rows={tasks} {columns} noun={{ one: 'task', many: 'tasks' }}>
	<DataGrid.Toolbar>
		<DataGrid.Status class="text-start max-lg:not-sr-only" />
		<DataGrid.UndoRedo />
	</DataGrid.Toolbar>
	<DataGrid.Table aria-label="Tasks" />
</DataGrid.Root>
