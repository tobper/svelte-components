import { goto } from '$app/navigation'
import { resolve } from '$app/paths'
import { createCommandsMap, match, type KeyMap } from '$lib'
import type { Context } from './context.svelte'
import { nav_items } from './data'

export function create_commands(context: Context) {
	const current_dark_mode = () => match(context.scheme, {
		'dark': 'Current: Dark',
		'light': 'Current: Light',
		'system': 'Current: Browser preferred',
	})

	const commands = createCommandsMap({
		'Show command palette': () => context.command_palette_visible = true,
		'Switch to dark mode': () => context.scheme = 'dark',
		'Switch to light mode': () => context.scheme = 'light',
		'Toggle dark mode': () => context.scheme = match(context.scheme, {
			'dark': 'light',
			'light': 'system',
			'system': 'dark',
		}),
	})

	const nav_options = nav_items.map(([name, path]) => ({
		icon: name,
		label: name,
		command: {
			action: () => goto(resolve(`/neomorphism${path}`)),
			label: `Goto "${name}" page`,
		}
	}))

	const options = [
		...nav_options.map(option => ({
			...option,
			caption: 'Page',
		})),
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
	]

	const key_map: KeyMap = {
		'Show command palette': ['§'],
		'Switch to dark mode': ['d'],
		'Switch to light mode': ['l'],
		'Toggle dark mode': ['t'],
	}

	return {
		commands,
		options,
		key_map,
	}
}
