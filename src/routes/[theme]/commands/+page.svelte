<script lang="ts">
	import { Button, Card, CardContent, Kbd, PageContent } from '$lib/index.js'
	import { IconAppWindow } from '@tabler/icons-svelte-runes'
	import { get_context } from '../context.svelte'

	const context = get_context()
</script>

<PageContent header="Command palette">
	<Card>
		<CardContent>
			<Button type="outlined" text="Open" onclick={() => context.command_palette_visible = true}>
				{#snippet icon()}
					<IconAppWindow />
				{/snippet}
			</Button>
			<div class="flow-items gap-tiny">
				Or press
				<Kbd key={['§']} />
			</div>
		</CardContent>
	</Card>
</PageContent>
