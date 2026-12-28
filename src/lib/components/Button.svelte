<script lang="ts" module>
	export type ButtonType = 'plain' | 'outlined' | 'cta';
	export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'add' | 'delete';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLButtonAttributes } from 'svelte/elements'
	import { unique_id } from '../unique_id.js'
	import ButtonBorder from './ButtonBorder.svelte'
	import Loading from './Loading.svelte'
	import Render, { type Content } from './Render.svelte'

	interface Button {
		autofocus?: boolean
		current?: 'page' | 'step' | 'location' | 'date' | 'time' | boolean
		disabled?: boolean
		element?: HTMLElement
		focusable?: boolean
		id?: string
		loading?: boolean
		rounded?: boolean
		small?: boolean
		submit?: boolean
		title?: string
		type?: ButtonType
		variant?: ButtonVariant

		children?: Snippet
		icon?: Content
		text?: unknown

		onclick?: HTMLButtonAttributes['onclick']
		onfocusout?: HTMLButtonAttributes['onfocusout']
		onfocusin?: HTMLButtonAttributes['onfocusin']

		// Rest
		class?: HTMLButtonAttributes['class']
		formaction?: HTMLButtonAttributes['formaction']
	}

	let {
		autofocus,
		class: class_name,
		current,
		disabled = false,
		element = $bindable(),
		focusable = true,
		id = $bindable(unique_id()),
		loading = false,
		rounded,
		small = false,
		submit = false,
		type = 'plain',
		variant = 'primary',

		children,
		icon,
		text,

		onclick,
		...button_props
	}: Button = $props()
</script>

<!-- svelte-ignore a11y_autofocus -->
<button
	bind:this={element}
	{id}
	{autofocus}
	aria-current={current === false ? undefined : current}
	aria-disabled={disabled || loading ? true : undefined}
	class={[
		class_name,
		{
			'button-cta': type === 'cta',
			'button-plain': type === 'plain',
			'button-outlined': type === 'outlined',
			'button--round': rounded !== undefined ? rounded : !!icon && !text,
			'button--small': small,
			'variant-secondary': variant === 'secondary',
			'variant-tertiary': variant === 'tertiary',
			'variant-add': variant === 'add',
			'variant-delete': variant === 'delete',
		}
	]}
	tabindex={focusable ? 0 : -1}
	type={submit ? 'submit' : 'button'}
	onclick={event => {
		if (disabled || loading) {
			event.preventDefault()
			event.stopImmediatePropagation()
		}
		else {
			onclick?.(event)
		}
	}}
	{...button_props}
>
	{#if children}
		{@render children()}
	{/if}

	{#if text}
		<span class="button-text">
			{text}
		</span>
	{/if}

	{#if loading}
		<Loading bars />
	{:else if icon}
		<span class="button-icon">
			<Render content={icon} />
		</span>
	{/if}

	<ButtonBorder {type} />
</button>
