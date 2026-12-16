import { type RefObject, useEffect, useEffectEvent } from 'react'

// For display-only components listen to the browser's copy events on the document, in case the field misses them. If the selection only contains contents of this field, still apply the copying.
export function useDisplayOnlyCopy<TElement extends HTMLElement>(
	ref: RefObject<TElement | null>,
	displayOnly: boolean,
	getText: (editor: TElement, range: Range) => string | undefined,
) {
	const readText = useEffectEvent(getText)
	useEffect(() => {
		const editor = ref.current
		if (!displayOnly || !editor) return
		const document = editor.ownerDocument
		const copy = (event: ClipboardEvent) => {
			if (event.defaultPrevented || !event.clipboardData) return
			const selection = document.getSelection()
			if (!selection || selection.rangeCount !== 1 || selection.isCollapsed) return
			const range = selection.getRangeAt(0)
			if (!editor.contains(range.commonAncestorContainer)) return
			const text = readText(editor, range)
			if (!text) return
			event.clipboardData.setData('text/plain', text)
			event.preventDefault()
		}
		document.addEventListener('copy', copy, true)
		return () => document.removeEventListener('copy', copy, true)
	}, [ref, displayOnly])
}
