export type CommandAction = () => void
export type CommandValue<T> = T | (() => T)

export interface Command {
	/** The name to use when looking up keyboard shortcuts. */
	name?: string
	/** Function to run when command is selected. */
	action: CommandAction
	/** The label to display when action is active. */
	label: CommandValue<string>
	/** Indication of whether option is disabled. */
	disabled?: CommandValue<boolean | undefined>
}

export type CommandMapInput =
	| CommandAction
	| Omit<Command, 'name' | 'label'> & Partial<Pick<Command, 'label'>>

export function createCommandsMap<Name extends string>(
	commands: Record<Name, CommandMapInput>
) {
	const names = Object.keys(commands) as Name[]
	const mapped = Object.fromEntries(
		names.map(
			function (name): [Name, Command] {
				const command = commands[name]

				if (typeof command === 'function')
					return [name, { name, action: command, label: name }]

				const { action, label = name, disabled } = command
				return [name, { name, action, label, disabled }]
			}
		)
	) as Record<Name, Command>

	return mapped
}

export function createCommand(
	command:
		| Command
		| [action: CommandAction, label: CommandValue<string>]
		| [action: CommandAction, label: CommandValue<string>, disabled: CommandValue<boolean>]
): Command {
	if (Array.isArray(command))
		return {
			action: command[0],
			label: command[1],
			disabled: command[2]
		}

	return {
		action: command.action,
		label: command.label,
		disabled: command.disabled
	}
}
