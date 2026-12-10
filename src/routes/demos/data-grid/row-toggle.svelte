<script lang="ts">
	import * as Table from '#lib/components/ui/table/index.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	const people = ['Ada King', 'Ben Ortiz'];
	let open = $state(false);
</script>

<DataGrid.Viewport>
	<Table.Root>
		<Table.Body>
			<Table.Row class={DataGrid.GRID_ROW_CLASS}>
				<Table.Cell class={DataGrid.densityCellClass('comfortable')}>
					<div class="flex items-center gap-2">
						<DataGrid.RowToggle
							expanded={open}
							label={open ? 'Collapse Design' : 'Expand Design'}
							onclick={() => (open = !open)}
						/>
						<span class="font-medium">Design</span>
					</div>
				</Table.Cell>
			</Table.Row>
			{#if open}
				{#each people as person (person)}
					<Table.Row>
						<Table.Cell class="ps-10 text-muted-foreground">{person}</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
		</Table.Body>
	</Table.Root>
</DataGrid.Viewport>
