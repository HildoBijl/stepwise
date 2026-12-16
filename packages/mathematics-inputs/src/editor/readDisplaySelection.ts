import { getRenderedMarkers } from './geometry.ts'
import type { renderMath } from './renderMath.ts'
import { type Position, positionKey } from './tree.ts'

// Map browser selection back to editor positions before serializing the expression.
export function readDisplaySelection(content: HTMLElement, selection: Range, markers: ReturnType<typeof renderMath>['markers'], stopIndexes: ReadonlyMap<string, number>) {
	const selected = content.ownerDocument.createRange()
	const index = (position: Position) => stopIndexes.get(positionKey(position))!
	let anchor: Position | undefined
	let focus: Position | undefined
	for (const { element, mapping } of getRenderedMarkers(content, markers)) {
		if (!selection.intersectsNode(element)) continue
		selected.selectNodeContents(element)
		const startsInside = selection.compareBoundaryPoints(selected.START_TO_START, selected) > 0
		const endsInside = selection.compareBoundaryPoints(selected.END_TO_END, selected) < 0
		if (!mapping.showStart && !mapping.showEnd && (startsInside || endsInside)) continue
		if (startsInside) selected.setStart(selection.startContainer, selection.startOffset)
		if (endsInside) selected.setEnd(selection.endContainer, selection.endOffset)
		if (!selected.toString().length) continue
		if (!anchor || index(mapping.start) < index(anchor)) anchor = mapping.start
		if (!focus || index(mapping.end) > index(focus)) focus = mapping.end
	}
	if (anchor && focus) return { anchor, focus }
}
