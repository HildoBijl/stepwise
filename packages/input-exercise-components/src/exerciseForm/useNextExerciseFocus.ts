import { type FocusEvent, useLayoutEffect, useRef } from 'react'

// Hook that allows the focus onto the next-exercise button when the exercise is completed.
export function useNextExerciseFocus(done: boolean, pending: boolean) {
	// Set up memory.
	const focusedEditor = useRef<HTMLElement | null>(null)
	const focusAfterSubmit = useRef(false)
	const nextButton = useRef<HTMLButtonElement>(null)

	// Apply the focus in specific situations.
	useLayoutEffect(() => {
		if (pending) return
		const button = nextButton.current
		const editor = focusedEditor.current
		const shouldFocus = focusAfterSubmit.current || editor !== null
		focusAfterSubmit.current = false
		if (!button || button.disabled || !shouldFocus) return
		const { activeElement, body } = button.ownerDocument
		if (activeElement === editor || activeElement === body) button.focus()
		focusedEditor.current = null
	}, [done, pending])

	// Return handlers to be attached to the right components.
	return {
		nextButton,
		markSubmitted: () => { focusAfterSubmit.current = true },
		onFocusCapture: (event: FocusEvent<HTMLElement>) => {
			focusedEditor.current = event.target.matches('input, textarea, select, [role="textbox"], [role="group"][tabindex]') ? event.target : null
		},
		onBlurCapture: () => { focusedEditor.current = null },
	}
}
