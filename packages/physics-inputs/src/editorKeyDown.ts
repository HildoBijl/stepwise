import type { KeyboardEvent } from 'react'

type EditorKeyDownOptions = {
	editable: boolean
	handleHistory: (event: KeyboardEvent<HTMLDivElement>) => boolean
	selectAll: () => void
	acceptsKey: (key: string) => boolean
	pressKey: (key: string, options: { extend: boolean }) => void
}

// Set up a handler for key presses in an editor, routing them through the history and editing logic.
export function createEditorKeyDownHandler({ editable, handleHistory, selectAll, acceptsKey, pressKey }: EditorKeyDownOptions) {
	return (event: KeyboardEvent<HTMLDivElement>) => {
		const { key } = event

		// Let the history hook handle undo/redo and other special keys.
		if (editable && handleHistory(event)) return

		// Ctrl+a selects all.
		if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
			event.preventDefault()
			selectAll()
			return
		}

		// Other special keys are ignored.
		if (!editable || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return

		// Enters try to submit the form.
		if (key === 'Enter') {
			event.preventDefault()
			event.currentTarget.closest('form')?.requestSubmit()
			return
		}

		// Other keys might still be applied.
		if (acceptsKey(key)) {
			event.preventDefault()
			pressKey(key, { extend: event.shiftKey })
		}
	}
}
