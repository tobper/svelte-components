import type { Command, CommandValue } from '#lib/commands.js'

export type CommandPaletteOptionActivation = () => CommandPaletteOptionDeactivation | undefined
export type CommandPaletteOptionDeactivation = () => void

export interface CommandPaletteOption<Icon> {
	/** Icon to display */
	icon: CommandValue<Icon>

	/** Primary text to display */
	label: string

	/** Secondary text to display under label */
	caption?: CommandValue<string | undefined>

	/** The command to run, or group to display */
	command: Command | CommandPaletteOptionGroupCommand<Icon>

	/** Alternative commands to run when keyboard modifiers are pressed */
	modifiers?: {
		alt?: Command
		control?: Command
		meta?: Command
		shift?: Command
	}

	/** Function called when option is activated */
	activate?: CommandPaletteOptionActivation
}

export type CommandPaletteOptionGroupCommand<Icon> = {
	label: string
	options: CommandValue<CommandPaletteOption<Icon>[]>
}
