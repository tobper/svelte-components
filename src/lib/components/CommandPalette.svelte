<script lang="ts" generics="Icon">
	import type { Command, CommandValue } from '#lib/commands.js'
	import { handle_keyboard_event } from '#lib/html.js'
	import { getModifierKeys } from '#lib/key_bindings.svelte.js'
	import { create_normalized_lookup } from '#lib/normalization.js'
	import { tick, untrack } from 'svelte'
	import type { CommandPaletteOption } from './CommandPalette.types'
	import Dialog from './Dialog.svelte'
	import DialogContent from './DialogContent.svelte'
	import DialogFooter from './DialogFooter.svelte'
	import Kbd from './Kbd.svelte'
	import type { Content } from './Render.svelte'
	import SelectList from './SelectList.svelte'

	type Option = CommandPaletteOption<Icon>

	interface CommandPaletteProps {
		icon: (value: Icon) => Content
		keys?: (command: string) => string | string[] | undefined
		options: Option[]
		query?: string
		visible?: boolean
	}

	const modifier_keys = getModifierKeys()

	let {
		icon,
		keys,
		options: root_options,
		query = $bindable(''),
		visible = $bindable(false),
	}: CommandPaletteProps = $props()

	let input_element = $state<HTMLInputElement>()
	let list = $state<SelectList<Option>>()
	let selected_group = $state<{ query: string; label: string; options: Option[] }>()
	let active_option = $state<Option>()
	let all_commands_visible = $state(false)

	const find_options = $derived.by(() => {
		const options = selected_group
			? getValue(selected_group.options)
			: root_options

		const lookup = create_normalized_lookup(options, option => option.label)

		return lookup.find_all
	})

	const filtered_options = $derived(
		query
			? find_options(query)
			: getValue(selected_group?.options ?? [])
	)

	$effect(() => {
		// Refresh options in selected group
		const updated_options = root_options

		untrack(() => {
			if (!selected_group)
				return

			const selected_label = selected_group.label
			const updated_group = updated_options.find(o => o.label === selected_label)

			if (updated_group && 'options' in updated_group.command)
				selected_group.options = getValue(updated_group.command.options)
			else
				selected_group = undefined
		})
	})

	$effect(() => {
		// Refresh currently selected item based on updated filtered options
		const updated_options = filtered_options

		untrack(() => {
			if (active_option) {
				const active_option_label = active_option.label

				// Find the previous option in the updated list
				active_option = updated_options.find(o => o.label === active_option_label)
			}

			if (!active_option && updated_options.length)
				active_option = updated_options[0]

			activateActiveOptionListItem()
		})
	})

	function activateActiveOptionListItem() {
		if (active_option)
			list?.activate_item_starting_with(active_option.label)
	}

	function clear() {
		if (query)
			query = ''
		else
			popGroup()
	}

	function closeDialog() {
		visible = false
	}

	function select(option: Option) {
		const command = getModifiedCommand(option)
		if (command) {
			if (isDisabled(command))
				return

			visible = false
			command.action()
		}
		else if ('options' in option.command) {
			selectGroup(option)
		}
	}

	function selectActiveOption() {
		if (active_option)
			select(active_option)
	}

	function selectGroup(option: Option) {
		if ('options' in option.command) {
			selected_group = {
				query,
				label: option.label,
				options: getValue(option.command.options)
		 	}
			query = ''
		}
	}

	function toggleAllCommandsVisible() {
		all_commands_visible = !all_commands_visible
	}

	function popGroup() {
		if (!selected_group)
			return

		query = selected_group.query
		selected_group = undefined

		tick().then(() => {
			input_element?.select()
		})
	}

	function getModifiedCommand(option: Option): Command | undefined {
		const { modifiers } = option
		return (
			(modifier_keys.alt && modifiers?.alt) ||
			(modifier_keys.control && modifiers?.control) ||
			(modifier_keys.meta && modifiers?.meta) ||
			(modifier_keys.shift && modifiers?.shift) ||
			('action' in option.command ? option.command : undefined)
		)
	}

	function getValue<T>(arg: CommandValue<T>) {
		return arg instanceof Function ? arg() : arg
	}

	function getKbd(option: Option) {
		if (!keys)
			return undefined

		const command = getModifiedCommand(option)
		const name = command?.name
		const kbd = name && keys(name)

		return kbd
	}

	function isDisabled(command: Command) {
		const disabled = getValue(command.disabled) ?? false
		return disabled
	}
</script>

<Dialog
	{visible}
	class="command-palette"
	propagate_key_events
	width="50rem"
	on_open={() => {
		tick().then(() => {
			input_element?.select()
			activateActiveOptionListItem()
		})
	}}
	on_closed={() =>
		visible = false
	}
>
	<header class="dialog-header">
		<search>
			{#if selected_group}
				<button
					onclick={() => {
						popGroup()
						input_element?.select()
					}}
					tabindex={-1}
				>
					{selected_group.label}:
				</button>
			{/if}
			<input
				bind:this={input_element}
				placeholder={parent ? '' : 'Search'}
				type="text"
				bind:value={query}
				onkeydown={event => handle_keyboard_event(event, {
					'Enter': selectActiveOption,
					'Backspace': selected_group && query.length === 0 ? clear : undefined,
					'Escape': event.shiftKey
						? closeDialog
						: (selected_group || query.length) ? clear : closeDialog,
					'Tab': active_option ? toggleAllCommandsVisible : undefined,
				})}
			/>
		</search>
		<hr />
	</header>
	{#if filtered_options.length}
		<DialogContent>
			<SelectList
				bind:this={list}
				controlled_by={input_element}
				options={visible ? filtered_options : []}
				option_icon={option => icon(getValue(option.icon))}
				option_value={option => option.label}
				option_kbd={option => getKbd(option)}
				option_details={option => getValue(option.caption)}
				virtualized
				on_activate={option => {
					active_option = option

					if (option.activate)
						return option.activate()
				}}
				on_select={option => select(option)}
			/>
		</DialogContent>
	{/if}
	<DialogFooter>
		{#if active_option}
			{const option = $derived(active_option)}

			{#if option.modifiers}
				<div class={['show-all-commands', { folded: all_commands_visible }]}>
					<button onclick={toggleAllCommandsVisible}>
						<span class="caption">
							Show all commands
						</span>
						<Kbd key='tab' />
					</button>
				</div>

				{const modifiers = $derived(Object.entries(option.modifiers).filter(([, command]) => command))}
				{#each modifiers as [modifier, command] (modifier)}
					{const active = $derived(modifier_keys.matches({ [modifier]: true }))}
					<div
						class={[
							'command',
							{
								'active': active,
								'folded': !active && !all_commands_visible,
							}
						]}
					>
						<button
							disabled={isDisabled(command)}
							onclick={selectActiveOption}
						>
							<span class="caption">
								{getValue(command.label)}
							</span>
							<Kbd key={[modifier, 'enter']} />
						</button>
					</div>
				{/each}
			{/if}

			<div class="command">
				{#if 'options' in option.command}
					<button onclick={() => selectGroup(option)}>
						{option.command.label}
						<Kbd key="enter" />
					</button>
				{:else}
					<button
						disabled={isDisabled(option.command)}
						onclick={selectActiveOption}
					>
						{getValue(option.command.label)}
						<Kbd key="enter" />
					</button>
				{/if}
			</div>
		{/if}
	</DialogFooter>
</Dialog>
