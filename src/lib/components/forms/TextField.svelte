<script lang="ts">
	import { type ComponentProps, type Snippet } from 'svelte'
	import type { ClassValue, HTMLInputAttributes } from 'svelte/elements'
	import { unique_id } from '../../unique_id.js'
	import Button from '../Button.svelte'
	import ClearIcon from '../icons/ClearIcon.svelte'
	import Loading from '../Loading.svelte'
	import Render, { type Content } from '../Render.svelte'
	import Field from './Field.svelte'

	type FieldProps = ComponentProps<typeof Field>;

	interface TextField {
		aria_activedescendant?: HTMLInputAttributes['aria-activedescendant']
		aria_autocomplete?: HTMLInputAttributes['aria-autocomplete']
		aria_controls?: HTMLInputAttributes['aria-controls']
		aria_expanded?: HTMLInputAttributes['aria-expanded']
		aria_haspopup?: HTMLInputAttributes['aria-haspopup']
		autocomplete?: HTMLInputAttributes['autocomplete']
		autofocus?: HTMLInputAttributes['autofocus']
		class?: ClassValue
		can_clear?: boolean
		content_element?: HTMLElement | undefined
		field_element?: HTMLElement | undefined
		disabled?: boolean
		focused?: boolean
		input_class?: ClassValue
		input_element?: HTMLInputElement
		inputmode?: HTMLInputAttributes['inputmode']
		list?: HTMLInputAttributes['list']
		loading?: boolean
		min?: HTMLInputAttributes['min']
		max?: HTMLInputAttributes['max']
		name?: string
		pattern?: HTMLInputAttributes['pattern']
		placeholder?: HTMLInputAttributes['placeholder']
		role?: HTMLInputAttributes['role']
		readonly?: boolean
		required?: boolean
		title?: HTMLInputAttributes['title']
		type?: HTMLInputAttributes['type']
		value?: string | null

		error_hint?: FieldProps['error_hint']
		errors?: FieldProps['errors']
		id?: FieldProps['id']
		label?: FieldProps['label']

		onclick?: HTMLInputAttributes['onclick']
		onkeydown?: HTMLInputAttributes['onkeydown']
		oninput?: HTMLInputAttributes['oninput']
		onpaste?: HTMLInputAttributes['onpaste']
		onselectionchange?: HTMLInputAttributes['onselectionchange']
		on_clear?: () => void
		on_focus_in?: () => void
		on_focus_out?: () => void

		children?: Snippet
		prefix?: Content
		prefix_icon?: Content
		suffix?: Content
		suffix_icon?: Content
	}

	let {
		aria_activedescendant,
		aria_autocomplete,
		aria_controls,
		aria_expanded,
		aria_haspopup,
		autocomplete = 'off',
		autofocus,
		can_clear = true,
		class: field_class,
		content_element = $bindable(),
		field_element = $bindable(),
		disabled = false,
		error_hint,
		errors,
		focused = $bindable(false),
		id = $bindable(unique_id()),
		input_class,
		input_element = $bindable(),
		inputmode,
		label,
		list,
		loading: input_loading = false,
		min,
		max,
		name,
		pattern,
		placeholder,
		role,
		readonly = false,
		required = false,
		title,
		type = 'text',
		value = $bindable(''),

		onclick,
		oninput,
		onkeydown,
		onpaste,
		onselectionchange,
		on_clear,
		on_focus_in,
		on_focus_out,

		children,
		prefix,
		prefix_icon,
		suffix,
		suffix_icon,

		...attachments
	}: TextField = $props()

	export function blur() {
		input_element?.blur()
	}

	export function focus() {
		input_element?.focus()
	}

	let children_element = $state<HTMLElement>()
	let clear_element = $state<HTMLElement>()
</script>

<Field
	bind:element={field_element}
	{error_hint}
	{errors}
	{id}
	{label}
	{name}
	{required}
	class={field_class}
>
	{#snippet content({ content_id, error_text, loading, in_progress })}
		<div
			bind:this={content_element}
			class={[
				'field-content',
				{
					'skeleton': loading
				}
			]}
		>
			{#if prefix}
				<Render content={prefix} />
			{/if}

			<div class="field-input">
				{@render field_prefix_icon()}
				{@render input(content_id, error_text, in_progress)}
				{@render field_clear(in_progress)}
				{@render field_suffix_icon()}
				{@render field_loading()}
			</div>

			{#if suffix}
				<Render content={suffix} />
			{/if}
		</div>

		{#if children && !in_progress && !disabled}
			<div bind:this={children_element}>
				{@render children()}
			</div>
		{/if}
	{/snippet}
</Field>

{#snippet input(content_id: string, error_text: string | null, in_progress: boolean)}
	<!-- svelte-ignore a11y_autofocus -->
	<input
		{...attachments}
		{autocomplete}
		{autofocus}
		{disabled}
		{inputmode}
		{list}
		{min}
		{max}
		{name}
		{pattern}
		{placeholder}
		{required}
		{role}
		{title}
		{type}
		bind:this={input_element}
		bind:value
		aria-activedescendant={aria_activedescendant}
		aria-autocomplete={aria_autocomplete}
		aria-controls={aria_controls}
		aria-expanded={aria_expanded}
		aria-haspopup={aria_haspopup ? true : undefined}
		aria-invalid={error_text ? true : undefined}
		class={['field-value', input_class]}
		id={content_id}
		readonly={in_progress || readonly}
		{onclick}
		{oninput}
		{onkeydown}
		{onpaste}
		{onselectionchange}
		onfocusin={() => {
			if (focused)
				return

			focused = true
			on_focus_in?.()
		}}
		onfocusout={event => {
			const { relatedTarget } = event
			const child_focused =
				relatedTarget instanceof Element &&
				(
					relatedTarget === clear_element ||
					children_element?.contains(relatedTarget)
				)

			if (child_focused) {
				// Reset focus to input element
				focus()
			}
			else if (focused) {
				focused = false
				on_focus_out?.()
			}
		}}
	>
{/snippet}

{#snippet field_clear(in_progress: boolean)}
	{#if can_clear}
		<Button
			bind:element={clear_element}
			class={[
				'field-clear',
				{
					'field-clear--enabled': !!value && !disabled && !input_loading && !readonly && !in_progress
				}
			]}
			focusable={false}
			rounded={false}
			onclick={() => {
				// Make sure both bound value and input value is updated before calling callback
				value = input_element!.value = ''
				on_clear?.()
			}}
		>
			{#snippet icon()}
				<ClearIcon />
			{/snippet}
		</Button>
	{/if}
{/snippet}

{#snippet field_prefix_icon()}
	{#if prefix_icon}
		<div class="field-prefix-icon">
			<Render content={prefix_icon} />
		</div>
	{/if}
{/snippet}

{#snippet field_suffix_icon()}
	{#if suffix_icon}
		<div class={['field-suffix-icon', { visible: !input_loading }]}>
			<Render content={suffix_icon} />
		</div>
	{/if}
{/snippet}

{#snippet field_loading()}
	<div class={['field-loading', { visible: input_loading }]}>
		<Loading bars />
	</div>
{/snippet}
