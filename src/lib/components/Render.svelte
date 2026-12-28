<script lang="ts" module>
	export type Content = Component | Snippet
</script>

<script lang="ts">
	import { is_snippet } from '#lib/snippets.js'
	import type { Component, Snippet } from 'svelte'

	export interface RenderProps {
		content: Content | string
	}

	const { content }: RenderProps = $props()
</script>


{#if typeof content === 'string'}
	{content}
{:else if is_snippet(content)}
	{@render content()}
{:else}
	{const Content = $derived(content)}
	<Content />
{/if}
