<script lang="ts">
	import type { Snippet } from 'svelte'
	import Kbd from './Kbd.svelte'
	import Render, { type Content } from './Render.svelte'

	export interface ListItemContentProps {
		/** Icon displayed left of the content */
		icon?: Content | string
		/** Text for list item */
		label: string
		/** Keyboard shortcut for action */
		kbd?: string | string[]
		/** Content displayed under the text */
		details?: Content | string
		/** Content displayed under the text */
		children?: Snippet
	}

	let {
		icon,
		label,
		kbd,
		details,
		children,
	}: ListItemContentProps = $props()
</script>

<div class="list-item__content">
	<header>
		{#if icon}
			{#if typeof icon === 'string'}
				<div class="list-item__icon list-item__icon--text">
					{icon[0].toUpperCase()}
				</div>
			{:else}
				<div class="list-item__icon">
					<Render content={icon} />
				</div>
			{/if}
		{/if}

		<div class="list-item__label text-truncate">
			{label}
		</div>
	</header>

	{#if kbd}
		<div class="list-item__kbd">
			<Kbd key={kbd} />
		</div>
	{/if}

	{#if details}
		<div class="list-item__details">
			<Render content={details} />
		</div>
	{:else if children}
		<div class="list-item__details">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.list-item__content {
		display: grid;
		grid-template-areas: "icon text kbd";
		grid-template-columns: auto 1fr auto;

		&:has(.list-item__details:not(:empty)) {
			grid-template-areas:
				"icon text     kbd"
				"icon children _";

			.list-item__icon {
				place-self: start;
				margin-top: var(--space__tiny);
			}

			.list-item__details {
				grid-area: children;
			}
		}
	}

	header {
		display: contents;
	}

	.list-item__icon {
		grid-area: icon;
		margin-right: var(--space__medium);

		/* Remove white space around icon */
		display: flex;
		align-items: center;
	}

	.list-item__label {
		grid-area: text;
		align-self: center;
	}

	.list-item__kbd {
		grid-area: kbd;
		align-self: center;
		margin-left: var(--space);
	}

	.list-item__details:empty {
		display: none;
	}

	.list-item__icon--text {
		border: 1px solid currentColor;
		border-radius: 50%;
		width: 1.5rem;
		height: 1.5rem;
		justify-content: center;
		font-weight: 700;
	}
</style>
