import type { FocusEventHandler, ReactNode } from 'react'

export type VirtualKeyboardTab = {
	id: string
	label: string
	icon: ReactNode
	layout: ReactNode
}

// The options that can be provided to a virtual keyboard target upon creation.
export type VirtualKeyboardTargetOptions = {
	layout?: ReactNode // The layout to display for a target with one keyboard.
	tabs?: readonly VirtualKeyboardTab[] // Available layouts for a target with multiple keyboards.
	onKeyPress: (key: string) => void // A callback function that is called when a key is pressed on the virtual keyboard.
	onFocusLeave?: () => void // Called when focus leaves both the target and the panel.
	disabled?: boolean // Whether the virtual keyboard target is disabled.
}

// The props that should be spread onto the virtual keyboard target element.
export type VirtualKeyboardTargetProps<TElement extends HTMLElement> = {
	onFocus: FocusEventHandler<TElement>
	onBlur: FocusEventHandler<TElement>
}
