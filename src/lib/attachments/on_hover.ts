import { on } from '#lib/html.js'
import type { Attachment } from 'svelte/attachments'

type HoverIn = () => HoverOut | void
type HoverOut = () => void

export function on_hover(
	on_enter?: HoverIn,
	on_exit?: HoverOut
): Attachment<HTMLElement> {
	return element => {
		let entered = false
		let enter_result: HoverOut | void

		const remove_handlers = on(element, {
			mouseover(event) {
				if (!is_child(event.relatedTarget))
					enter()
			},
			mouseout(event) {
				if (!is_child(event.relatedTarget))
					exit()
			}
		})

		return () => {
			remove_handlers()

			if (entered)
				exit()
		}

		function enter() {
			entered = true
			enter_result = on_enter?.()
		}

		function exit() {
			if (enter_result) {
				enter_result()
				enter_result = undefined
			}

			on_exit?.()
		}

		function is_child(related: EventTarget | null) {
			return (
				related instanceof Element &&
				element.contains(related)
			)
		}
	}
}
