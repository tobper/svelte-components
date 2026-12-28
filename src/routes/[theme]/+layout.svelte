<script lang="ts">
	import { resolve } from '$app/paths'
	import { page } from '$app/state'
	import { CommandPalette, Device, device, KeyBindings, Layout, ListItemLink, SidebarToggleButton, Theme, ToggleButton, type Scheme } from '#lib/index.js'
	import { IconAppWindow, IconBrandGithub, IconMenu2, IconMoon, IconSun, IconX } from '@tabler/icons-svelte-runes'
	import { type LayoutRouteId } from './$types.js'
	import { create_commands } from './commands.svelte.js'
	import { create_context } from './context.svelte.js'
	import { get_icon, nav_items } from './data.js'

	let { children, data } = $props()
	let { theme: current_theme } = $derived(data)

	const available_themes = [
		{ name: 'lines', text: 'Lines' },
		{ name: 'neomorphism', text: 'Neomorphism' },
	]
	const context = create_context()
	const { commands, options, key_map } = create_commands(context)

	let header_and_footer_visible = $derived(!device.mobile || device.portrait)
</script>

<!-- <ElementClickOnMouseDown /> -->

<svelte:head>
	<title>Components · {available_themes.find(({ name }) => name === current_theme)!.text}</title>
</svelte:head>

<Theme
	palette={{
		// primary: 'oklch(75% 0.05 150)',
		// secondary: 'oklch(83% 0.1 84)',
		// tertiary: 'oklch(83% 0.075 220)',
		// background_light: '#e5e4e4',
		// background_dark: '#272625'
	}}
	scheme={context.scheme}
	style={current_theme}
/>

<CommandPalette
	bind:visible={context.command_palette_visible}
	keys={command => key_map[command]}
	icon={get_icon}
	options={options}
/>

<KeyBindings
	commands={commands}
	mapping={key_map}
/>

<Layout>
	{#snippet header({ sidebar_fixed })}
		{#if header_and_footer_visible}
			<div class="header">
				<div class="flow-items">
					<Device mobile={false}>
						{#if !sidebar_fixed}
							{@render sidebar_toggle()}
						{/if}
					</Device>

					<h1>Components</h1>
				</div>
				<ToggleButton
					animation="rotate"
					options={['light', 'dark', 'system'] as Array<Scheme>}
					value={context.scheme}
					onchange={new_scheme => context.scheme = new_scheme}
				>
					{#snippet content(scheme)}
						{#if scheme === 'light'}
							<IconSun />
						{:else if scheme === 'dark'}
							<IconMoon />
						{:else}
							<IconAppWindow />
						{/if}
					{/snippet}
				</ToggleButton>
			</div>
		{/if}
	{/snippet}

	{#snippet sidebar()}
		<nav>
			<ul>
				{#each nav_items as [text, relative_url] (text)}
					{const route_id = $derived(`/[theme]${relative_url}` as LayoutRouteId)}
					<ListItemLink
						current={page.route.id === route_id}
						href={resolve(route_id, { theme: current_theme })}
						icon={get_icon(text)}
						label={text}
					/>
				{/each}
			</ul>
			<ul>
				<Device mobile>
					<hr />
				</Device>
				{#each available_themes as { name, text } (name)}
					{const route_id = $derived(page.route.id as LayoutRouteId)}
					<ListItemLink
						current={current_theme === name}
						href={resolve(route_id, { theme: name })}
						label={text}
					/>
				{/each}
			</ul>
		</nav>
	{/snippet}

	{#snippet main()}
		{@render children()}
	{/snippet}

	{#snippet footer()}
		{#if header_and_footer_visible}
			<div class="footer">
				<a class="link link--underlined" href="https://github.com/tobper/svelte-components" target="_blank">
					<IconBrandGithub />

					<Device mobile={false}>
						GitHub
					</Device>
				</a>

				<Device mobile>
					{@render sidebar_toggle()}
				</Device>
			</div>
		{/if}
	{/snippet}
</Layout>

{#snippet sidebar_toggle()}
	<SidebarToggleButton>
		{#snippet content(open)}
			{#if open}
				<IconX />
			{:else}
				<IconMenu2 />
			{/if}
		{/snippet}
	</SidebarToggleButton>
{/snippet}

<style>
	:root {
		--layout__max-width: 1200px;
	}

	h1 {
		font-size: 1.25rem;
	}

	.header, .footer {
		padding-block: 1rem;

		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.header {
		/* Do not add extra top padding if layout is already padded */
		padding-top: max(0px, 1rem - var(--layout__padding-top));
	}

	.footer {
		/* Do not add extra bottom padding if layout is already padded */
		padding-bottom: max(0px, 1rem - var(--layout__padding-bottom));
	}
</style>
