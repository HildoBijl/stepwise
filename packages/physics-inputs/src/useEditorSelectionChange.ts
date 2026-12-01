import { type RefObject, useEffectEvent, useLayoutEffect } from 'react'

// Track the selection in the editor, and call a callback when it changes.
export function useEditorSelectionChange<Selection>(editorRef: RefObject<HTMLElement | null>, pendingSelection: RefObject<Selection | undefined>, onSelectionChange: (editor: HTMLElement) => void): void {
	const syncSelection = useEffectEvent((editor: HTMLElement) => {
		if (pendingSelection.current !== undefined || editor.ownerDocument.activeElement !== editor) return
		onSelectionChange(editor)
	})

	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const sync = () => syncSelection(editor)
		editor.ownerDocument.addEventListener('selectionchange', sync)
		return () => editor.ownerDocument.removeEventListener('selectionchange', sync)
	}, [editorRef])
}
