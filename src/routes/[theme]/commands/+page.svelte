<script lang="ts">
	import { goto } from '$app/navigation'
	import { resolve } from '$app/paths'
	import { createCommandsMap } from '$lib/commands'
	import { Button, Card, CardContent, CommandPalette, Kbd, KeyBindings, match, PageContent, type KeyMap } from '$lib/index.js'
	import { IconAppWindow } from '@tabler/icons-svelte-runes'
	import { get_icon, nav_items } from '../data'
	import { get_scheme } from '../theme_context.svelte'

	let visible = $state(false)
	const show = () => visible = true
	const scheme = get_scheme()
	const current_dark_mode = () => match(scheme.current, {
		'dark': 'Current: Dark',
		'light': 'Current: Light',
		'system': 'Current: Browser preferred',
	})

	const commands = createCommandsMap({
		'Show command palette': show,
		'Switch to dark mode': () => scheme.current = 'dark',
		'Switch to light mode': () => scheme.current = 'light',
		'Toggle dark mode': () => scheme.current = match(scheme.current, {
			'dark': 'light',
			'light': 'system',
			'system': 'dark',
		}),
	})

	const key_map: KeyMap = {
		'Show command palette': ['§'],
		'Switch to dark mode': ['d'],
		'Switch to light mode': ['l'],
		'Toggle dark mode': ['t'],
	}

	const nav_options = nav_items.map(([name, path]) => ({
		icon: name,
		label: name,
		command: {
			action: () => goto(resolve(`/neomorphism${path}`)),
			label: `Goto "${name}" page`,
		}
	}))
</script>

<PageContent header="Command palette">
	<Card>
		<CardContent>
			<Button type="outlined" text="Open" onclick={() => visible = true}>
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

<KeyBindings
	{commands}
	mapping={key_map}
/>

<CommandPalette
	bind:visible
	keys={command => key_map[command]}
	icon={get_icon}
	options={[
		...nav_options.map(option => ({ caption: 'Page', ...option })),
		{
			icon: 'Pages',
			label: 'Pages',
			command: {
				options: nav_options,
				label: 'Show pages',
			}
		},
		{
			icon: 'Settings',
			label: 'Theme',
			caption: current_dark_mode,
			command: commands['Toggle dark mode'],
			modifiers: {
				shift: commands['Switch to dark mode'],
				meta: commands['Switch to light mode'],
			}
		},
		{
			icon: 'Settings',
			label: 'Dark mode',
			caption: current_dark_mode,
			command: commands['Switch to dark mode']
		},
		{
			icon: 'Settings',
			label: 'Light mode',
			caption: current_dark_mode,
			command: commands['Switch to light mode']
		}
	]}
/>
