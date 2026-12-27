import type { Scheme } from '$lib'
import { getContext, setContext } from 'svelte'

const key = Symbol('Context')

export interface Context {
	command_palette_visible: boolean
	scheme: Scheme
}

export function create_context() {
	const context = $state<Context>({
		command_palette_visible: false,
		scheme: 'system'
	})

	setContext(key, context)

	return context
}

export function get_context() {
	return getContext<Context>(key)
}
