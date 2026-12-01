import { type RefObject, useLayoutEffect } from 'react'

export function useEditorBeforeInput(editorRef: RefObject<HTMLElement | null>, editable: boolean, pressKey: (key: string) => void, { insertText = pressKey, handleHistory }: {
	insertText?: (text: string) => void
	handleHistory: (event: InputEvent) => boolean
}): void {
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor || !editable) return
		const beforeInput = (event: InputEvent) => {
			if (handleHistory(event) || event.defaultPrevented) return
			event.preventDefault()
			if (event.inputType === 'deleteContentBackward') pressKey('Backspace')
			if (event.inputType === 'deleteContentForward') pressKey('Delete')
			if ((event.inputType === 'insertText' || event.inputType === 'insertReplacementText') && event.data) insertText(event.data)
		}
		editor.addEventListener('beforeinput', beforeInput)
		return () => editor.removeEventListener('beforeinput', beforeInput)
	})
}
