import { getEditorPoint as getPrecisionPoint, readEditorPosition } from '../PrecisionNumberInput/selection.ts'
import { getEditorPoint as getUnitPoint, readEditorOffset } from '../UnitInput/selection.ts'

import { type Position, type QuantityDraft, type Selection, boundSelection, precisionEnd } from './editing.ts'

// Given the HTML editor, obtain the selection.
export function readEditorSelection(editor: HTMLElement, number: HTMLElement, unit: HTMLElement | null, draft: QuantityDraft): Selection | undefined {
	const selection = editor.ownerDocument.getSelection()
	if (!selection?.anchorNode || !selection.focusNode || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return undefined
	const position = (node: Node, offset: number): Position => {
		if (unit?.contains(node)) return { part: 'unit', offset: readEditorOffset(unit, node, offset) }
		if (number.contains(node)) return readEditorPosition(number, draft.value, node, offset)
		if (offset === 0) return { part: 'number', offset: 0 }
		if (!unit || offset === 1) return precisionEnd(draft, number.querySelector('[data-part="power"]') !== null)
		return { part: 'unit', offset: draft.unit.length }
	}
	return boundSelection(draft, {
		anchor: position(selection.anchorNode, selection.anchorOffset),
		focus: position(selection.focusNode, selection.focusOffset),
	})
}

// Apply the given selection to the HTML nodes in the browser.
export function restoreEditorSelection(number: HTMLElement, unit: HTMLElement | null, { anchor, focus }: Selection): boolean {
	const selection = number.ownerDocument.getSelection()
	const point = (position: Position) => position.part === 'unit'
		? unit && getUnitPoint(unit, position.offset)
		: getPrecisionPoint(number, position)
	const from = point(anchor)
	const to = point(focus)
	if (!selection || !from || !to) return false
	selection.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
	return true
}
