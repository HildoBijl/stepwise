import { type FocusEvent, useCallback, useRef, useState } from 'react'

import type { FocusableInput, FocusableInputOptions } from './types.ts'

// Allow an input field to be focused, by providing focusProps to be added to a DOM element.
export function useFocusableInput<TElement extends HTMLElement = HTMLElement>({ disabled = false, tabbable = true }: FocusableInputOptions = {}): FocusableInput<TElement> {
	const ref = useRef<TElement>(null)

	// Set up state to track whether the input is currently focused.
	const [isFocused, setIsFocused] = useState(false)
	const onFocus = useCallback(() => setIsFocused(true), [])
	const onBlur = useCallback((event: FocusEvent<TElement>) => {
		if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
	}, [])

	// Set up focus and blur callback functions.
	const focus = useCallback((options?: FocusOptions) => {
		if (!disabled) ref.current?.focus(options)
	}, [disabled])
	const blur = useCallback(() => {
		const element = ref.current
		const activeElement = element?.ownerDocument.activeElement
		if (element && activeElement && element.contains(activeElement) && 'blur' in activeElement && typeof activeElement.blur === 'function') activeElement.blur()
	}, [])

	// Return the focusable input object, which includes the focus props, focus state, and focus/blur functions.
	return {
		focusProps: { ref, tabIndex: disabled || !tabbable ? -1 : 0, onFocus, onBlur },
		isFocused,
		focus,
		blur,
	}
}
