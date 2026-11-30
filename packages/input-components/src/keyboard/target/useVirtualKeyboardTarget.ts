import { useCallback, useContext, useId, useLayoutEffect, useRef } from 'react'

import { containsFocusTarget } from '../containsFocusTarget.ts'

import type { VirtualKeyboardTargetOptions, VirtualKeyboardTargetProps } from './types.ts'
import { KeyboardTargetContext } from './context.ts'

// The hook that returns the props that should be spread onto a virtual keyboard target element.
export function useVirtualKeyboardTarget<TElement extends HTMLElement = HTMLElement>({ layout, tabs, onKeyPress, onFocusLeave, disabled = false }: VirtualKeyboardTargetOptions): VirtualKeyboardTargetProps<TElement> {
	const id = useId()

	// Get the actions from the KeyboardTargetContext, which provides methods to activate, update, and deactivate virtual keyboard targets.
	const actions = useContext(KeyboardTargetContext)
	if (!actions) throw new Error('useVirtualKeyboardTarget must be used within a VirtualKeyboardProvider.')

	// Keep the registered callbacks stable while using the handlers from the latest commit.
	const handlers = useRef({ onKeyPress, onFocusLeave })
	useLayoutEffect(() => { handlers.current = { onKeyPress, onFocusLeave } }, [onKeyPress, onFocusLeave])
	const pressKey = useCallback((key: string) => handlers.current.onKeyPress(key), [])
	const leaveFocus = useCallback(() => handlers.current.onFocusLeave?.(), [])

	// On becoming disabled or upon dismounting, deactivate the virtual keyboard target.
	useLayoutEffect(() => {
		if (disabled) actions.deactivate(id)
		return () => actions.deactivate(id)
	}, [actions, disabled, id])

	// On becoming enabled or upon changing the layout, update the virtual keyboard target.
	useLayoutEffect(() => {
		if (!disabled) actions.update(id, { layout, tabs, onKeyPress: pressKey })
	}, [actions, disabled, id, layout, tabs, pressKey])

	// Return the focus and blur event handlers that should be spread onto the virtual keyboard target element.
	return {
		onFocus: event => {
			if (disabled || containsFocusTarget(event.currentTarget, event.relatedTarget)) return
			actions.activate({ id, anchor: event.currentTarget, layout, tabs, onKeyPress: pressKey, onFocusLeave: leaveFocus })
		},
		onBlur: event => {
			if (containsFocusTarget(event.currentTarget, event.relatedTarget) || actions.containsPanelTarget(event.relatedTarget)) return
			actions.deactivate(id)
			leaveFocus()
		},
	}
}
