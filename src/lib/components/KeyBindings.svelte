<script lang="ts" generics="CommandName extends string">
	import type { Command } from '#lib/commands.js'

	export interface KeyBindingsProps<CommandName extends string> {
		commands: Record<CommandName, Command>
		mapping: KeyMap<CommandName>
	}

	export type KeyBinding = string | [key: string, ...modifiers: KeyModifier[]]
	export type KeyModifier = 'alt' | 'ctrl' | 'meta' | 'shift';
	export type KeyMap<Command extends string = string> = {
		[P in Command]?: KeyBinding
	}

	const {
		commands,
		mapping,
	}: KeyBindingsProps<CommandName> = $props()

	const keys = $derived(
		Map.groupBy(
			Object
				.entries<KeyBinding | undefined>(mapping)
				.map(([command_name, binding]) => {
					if (!binding)
						return

					const command = commands[command_name as CommandName]
					if (!command)
						return

					const [key, ...modifiers] = Array.isArray(binding) ? binding : [binding]
					const { action, disabled } = command

					return {
						key,
						modifiers: {
							alt: modifiers.includes('alt'),
							ctrl: modifiers.includes('ctrl'),
							meta: modifiers.includes('meta'),
							shift: modifiers.includes('shift'),
						},
						action,
						disabled,
					}
				})
				.filter(binding => !!binding),
			binding => binding.key
		)
	)

	function handle(event: KeyboardEvent) {
		const group = keys.get(event.key)
		const command = group?.find(({ disabled, modifiers }) => (
			modifiers.alt === event.altKey &&
			modifiers.ctrl === event.ctrlKey &&
			modifiers.meta === event.metaKey &&
			modifiers.shift === event.shiftKey &&
			(typeof disabled === 'function' ? disabled() : disabled) !== true
		))

		if (command) {
			event.preventDefault()
			command.action()
		}
	}

	const safe_inputs = new Set(['button', 'checkbox', 'color', 'file', 'hidden', 'radio', 'range', 'reset', 'submit'])

	function is_text_input(element: unknown) {
		return (
			element instanceof HTMLSelectElement ||
			element instanceof HTMLTextAreaElement ||
			(element instanceof HTMLElement && element.isContentEditable) ||
			(element instanceof HTMLInputElement && !safe_inputs.has(element.tagName.toLowerCase()))
		)
	}
</script>

<svelte:window
	onkeydown={event => {
		// Keyboard events using meta key does not trigger keypress so catch them in 'down' instead
		if (event.metaKey)
			handle(event)
	}}
	onkeypress={event => {
		if (event.repeat || event.isComposing)
			return

		if (is_text_input(event.target) && !event.ctrlKey && !event.metaKey)
			return

		handle(event)
	}}
/>
