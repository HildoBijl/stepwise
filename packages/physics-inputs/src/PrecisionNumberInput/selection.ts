import { type EditorDraft, type EditorPosition, type EditorSelection, clampSelection } from './editing.ts'

export const emptyPart = '\u200b'
type PartElements = { number: HTMLElement, power: HTMLElement | null, separator: HTMLElement | null }

// Given the HTML editor, obtain the HTML nodes of the two parts of the PrecisionNumber.
function getParts(editor: HTMLElement): PartElements | undefined {
	const number = editor.querySelector<HTMLElement>('[data-part="number"]')
	const power = editor.querySelector<HTMLElement>('[data-part="power"]')
	const separator = editor.querySelector<HTMLElement>('[data-separator]')
	return number ? { number, power, separator } : undefined
}

// From a node and a given offset, determine the position.
export function readEditorPosition(editor: HTMLElement, draft: EditorDraft, node: Node, offset: number): EditorPosition {
	const parts = getParts(editor)
	if (!parts) return { part: 'number', offset: 0 }

	// Check which part the node refers to. If the node is the full span, and we're after it, then assume the caret is at the end.
	const part = parts.power?.contains(node) ? 'power' : 'number'
	const element = parts[part]
	if (element?.contains(node)) return { part, offset: node === element && offset > 0 ? draft[part].length : offset }

	// Snap an endpoint within the separator to the nearest of its two logical edges.
	const separator = parts.separator
	if (node && separator?.contains(node)) {
		const range = editor.ownerDocument.createRange()
		range.selectNodeContents(separator)
		range.setEnd(node, offset)
		if (range.toString().length * 2 >= (separator.textContent?.length ?? 0)) return { part: 'power', offset: 0 }
	}

	// The browser can also put a range endpoint on the editor or the separator.
	if (parts.power && node === editor) {
		const powerIndex = Array.from<Node>(editor.childNodes).indexOf(parts.power)
		if (offset >= powerIndex) return { part: 'power', offset: offset === powerIndex ? 0 : draft.power.length }
	}
	return { part: 'number', offset: node === editor && offset === 0 ? 0 : draft.number.length }
}

// Given the HTML editor, obtain the selection.
export function readEditorSelection(editor: HTMLElement, draft: EditorDraft): EditorSelection | undefined {
	// If the editor has no selection, return undefined.
	const selection = editor.ownerDocument.getSelection()
	if (!selection?.anchorNode || !selection.focusNode || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return undefined

	// Return the result, ensuring it's within bounds.
	return clampSelection(draft, {
		anchor: readEditorPosition(editor, draft, selection.anchorNode, selection.anchorOffset),
		focus: readEditorPosition(editor, draft, selection.focusNode, selection.focusOffset),
	})
}

export function getEditorPoint(editor: HTMLElement, position: EditorPosition): { node: Node, offset: number } | undefined {
	const node = getParts(editor)?.[position.part]?.firstChild
	if (node) return { node, offset: position.offset }
}

// Apply the given EditorSelection to the HTML nodes in the browser.
export function restoreEditorSelection(editor: HTMLElement, { anchor, focus }: EditorSelection): boolean {
	const selection = editor.ownerDocument.getSelection()
	const from = getEditorPoint(editor, anchor)
	const to = getEditorPoint(editor, focus)
	if (!selection || !from || !to) return false
	selection.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
	return true
}
