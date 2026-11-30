import type { Selection } from './editing.ts'

type Segment = { element: HTMLElement, node: ChildNode, start: number, length: number, leadingOffset: number }

// Given the HTML editor, obtain the HTML nodes of the various unit segments.
function getSegments(editor: HTMLElement): Segment[] {
	return Array.from(editor.querySelectorAll<HTMLElement>('[data-unit-offset]')).flatMap(element => {
		const node = element.firstChild
		if (!node) return []
		return [{
			element, node, start: Number(element.dataset.unitOffset), length: Number(element.dataset.unitLength),
			leadingOffset: Number(element.hasAttribute('data-unit-caret-anchor')),
		}]
	})
}

// Find the point in the segment with the right offset.
function getPoint(segments: Segment[], offset: number): { node: Node, offset: number } | undefined {
	const segment = segments.find(({ start, length }) => start < 0 ? offset === start : offset >= start && offset <= start + length)
	if (!segment) return undefined
	return { node: segment.node, offset: offset - segment.start + segment.leadingOffset }
}

export function readEditorOffset(editor: HTMLElement, node: Node, offset: number): number {
	const segments = getSegments(editor)
	const segment = segments.find(({ element }) => element.contains(node))
	if (segment) {
		const partOffset = node === segment.element ? (offset > 0 ? segment.length : 0) : offset - segment.leadingOffset
		return segment.start + Math.max(0, Math.min(partOffset, segment.length))
	}
	const point = editor.ownerDocument.createRange()
	point.setStart(node, offset)
	const boundary = segments.findIndex(({ node }) => point.comparePoint(node, 0) >= 0)
	if (boundary === 0) return segments[0]?.start ?? 0
	const previous = boundary === -1 ? segments.at(-1) : segments[boundary - 1]
	return previous ? previous.start + previous.length : 0
}

// Given the HTML editor, obtain the selection.
export function readEditorSelection(editor: HTMLElement): Selection | undefined {
	const selection = editor.ownerDocument.getSelection()
	if (!selection?.anchorNode || !selection.focusNode || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return undefined
	const anchor = readEditorOffset(editor, selection.anchorNode, selection.anchorOffset)
	const focus = readEditorOffset(editor, selection.focusNode, selection.focusOffset)
	if (anchor === focus && anchor < 0) return { anchor: 0, focus: 0 }
	return { anchor, focus }
}

export function getEditorPoint(editor: HTMLElement, offset: number): { node: Node, offset: number } | undefined {
	return getPoint(getSegments(editor), offset)
}

// Apply the given selection to the HTML nodes in the browser.
export function restoreEditorSelection(editor: HTMLElement, { anchor, focus }: Selection): boolean {
	const selection = editor.ownerDocument.getSelection()
	const from = getEditorPoint(editor, anchor)
	const to = getEditorPoint(editor, focus)
	if (!selection || !from || !to) return false
	selection.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
	return true
}

// Find the cursor location, based on the cursor position in one part of the unit, that's nearest in the other part of the unit.
export function getVerticalOffset(editor: HTMLElement, focus: number, slash: number): number | undefined {
	if (slash < 0) return undefined

	// Check that we can actually find x-coordinates of elements.
	const segments = getSegments(editor)
	const point = getPoint(segments, Math.max(0, focus))
	const range = editor.ownerDocument.createRange()
	if (!point || typeof range.getBoundingClientRect !== 'function') return undefined

	// Find the x-coordinate of the cursor.
	const getX = (node: Node, offset: number) => {
		range.setStart(node, offset)
		range.collapse(true)
		return range.getBoundingClientRect().left
	}
	const x = getX(point.node, point.offset)

	// Find the potential cursor position that's nearest.
	let nearest: number | undefined
	let distance = Infinity
	for (const { node, start, length, leadingOffset } of segments) {
		if (start < 0 || (start > slash) === (focus > slash)) continue
		for (let offset = 0; offset <= length; offset++) {
			const delta = Math.abs(getX(node, offset + leadingOffset) - x)
			if (delta >= distance) continue
			nearest = start + offset
			distance = delta
		}
	}
	return nearest
}
