import type { FocusEventHandler, RefObject } from 'react'

// The options that can be provided to a focusable input upon creation.
export type FocusableInputOptions = {
	disabled?: boolean
	tabbable?: boolean
}

// The props that should be spread onto the focusable input element.
export type FocusableInputProps<TElement extends HTMLElement> = {
	ref: RefObject<TElement | null>
	tabIndex: 0 | -1
	onFocus: FocusEventHandler<TElement>
	onBlur: FocusEventHandler<TElement>
}

// The useFocusableInput hook returns a FocusableInput, which includes the focus props, focus state, and focus/blur functions.
export type FocusableInput<TElement extends HTMLElement> = {
	focusProps: FocusableInputProps<TElement>
	isFocused: boolean
	focus: (options?: FocusOptions) => void
	blur: () => void
}
