import type { FocusEventHandler, ReactNode } from 'react'

// The options that can be provided to a virtual keyboard target upon creation.
export type VirtualKeyboardTargetOptions = {
	layout: ReactNode // The layout of the virtual keyboard to be displayed when this target is active.
	onKeyPress: (key: string) => void // A callback function that is called when a key is pressed on the virtual keyboard.
	disabled?: boolean // Whether the virtual keyboard target is disabled.
}

// The props that should be spread onto the virtual keyboard target element.
export type VirtualKeyboardTargetProps<TElement extends HTMLElement> = {
	onFocus: FocusEventHandler<TElement>
	onBlur: FocusEventHandler<TElement>
}
