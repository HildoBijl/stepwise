import type { renderMath } from './renderMath.ts'
import { type Path, type Position, positionKey, samePath, samePosition } from './tree.ts'

type Rectangle = { x: number, y: number, width: number, height: number }
type Caret = { position: Position, rect: Rectangle, bracketScope?: number }
type Highlight = { start: Position, end: Position, rect: Rectangle }
export type Geometry = { carets: Caret[], highlights: Highlight[] }

function measureCaret(position: Position, { y, height }: Rectangle, x: number): Caret {
	// Leave room above the caret for the radical or accent mark.
	const slot = position.path.at(-1)?.slot
	const trimTop = slot === 'radicand' || slot === 'value' ? height * 0.2 : 0
	const trimBottom = slot === 'value' ? height * 0.05 : 0
	return { position, rect: { x, y: y + trimTop, width: 0, height: height - trimTop - trimBottom } }
}

type Marker = ReturnType<typeof renderMath>['markers'][number]

export function measureEditor(element: HTMLElement, markers: Marker[], stopIndexes: ReadonlyMap<string, number>): Geometry {
	const bounds = element.getBoundingClientRect()
	const carets: Caret[] = []
	const highlights: Highlight[] = []
	const bracketRanges = markers.flatMap((marker, id) => {
		if (marker.closingMarker === undefined) return []
		const start = stopIndexes.get(positionKey(marker.end))
		const end = stopIndexes.get(positionKey(markers[marker.closingMarker].start))
		return start === undefined || end === undefined ? [] : [{ id, start, end }]
	})
	const addCaret = (position: Position, rect: Rectangle, x: number) => {
		const stop = stopIndexes.get(positionKey(position))
		const scope = stop === undefined ? undefined : bracketRanges.reduce<typeof bracketRanges[number] | undefined>((innermost, range) => {
			return range.start <= stop && stop <= range.end && (!innermost || range.start >= innermost.start) ? range : innermost
		}, undefined)
		carets.push({ ...measureCaret(position, rect, x), bracketScope: scope?.id })
	}
	const measure = (marker: Element, mapping: Marker) => {
		const rect = marker.getBoundingClientRect()
		if (!rect.height) return
		const local = { x: rect.left - bounds.left, y: rect.top - bounds.top, width: rect.width, height: rect.height }
		if (mapping.showStart) {
			const emptyRadicand = mapping.centeredPlaceholder && mapping.start.path.at(-1)?.slot === 'radicand'
			const x = local.x + (mapping.centeredPlaceholder ? local.width * (emptyRadicand ? 0.44 : 0.5) : 0)
			addCaret(mapping.start, local, x)
		}
		if (mapping.showEnd) addCaret(mapping.end, local, local.x + local.width)
		if (mapping.highlight) highlights.push({ start: mapping.start, end: mapping.end, rect: local })
	}
	for (const marker of element.querySelectorAll<HTMLElement>('[data-math-marker]')) {
		const mapping = markers[Number(marker.dataset.mathMarker)]
		if (!mapping) continue
		if (mapping.closingMarker === undefined) {
			measure(marker, mapping)
			continue
		}
		// The wrapper holds the KaTeX delimiter group. Measure its two edges separately.
		const group = marker.firstElementChild
		const left = group?.firstElementChild
		const right = group?.lastElementChild
		if (left?.classList.contains('mopen')) measure(left, mapping)
		if (right?.classList.contains('mclose')) measure(right, markers[mapping.closingMarker])
	}
	return { carets, highlights }
}

export function hitTest(carets: Caret[], x: number, y: number): Position | undefined {
	return carets.reduce<{ distance: number, position?: Position }>((best, { position, rect }) => {
		const dy = Math.max(rect.y - y, y - rect.y - rect.height, 0)
		const distance = Math.abs(rect.x - x) + 3 * dy
		return distance < best.distance ? { distance, position } : best
	}, { distance: Infinity }).position
}

function closestInRow(carets: Caret[], row: Path, x: number, y: number): Position | undefined {
	let nearest: { position: Position, horizontal: number, vertical: number } | undefined
	for (const { position, rect } of carets) {
		if (!samePath(position.path.slice(0, row.length), row)) continue
		const horizontal = Math.abs(rect.x - x)
		const vertical = Math.abs(rect.y + rect.height / 2 - y)
		if (!nearest || horizontal < nearest.horizontal - 0.5 || Math.abs(horizontal - nearest.horizontal) <= 0.5 && vertical < nearest.vertical) {
			nearest = { position, horizontal, vertical }
		}
	}
	return nearest?.position
}

function enterFractionRow(carets: Caret[], row: Path, from: Caret, entrySlot: 'numerator' | 'denominator'): Position | undefined {
	const { x, y, height } = from.rect
	const closest = closestInRow(carets, row, x, y + height / 2)
	if (!closest) return undefined

	// Once a nested fraction is chosen, enter it on the side facing the source row.
	const opposite = entrySlot === 'numerator' ? 'denominator' : 'numerator'
	const wrongRow = closest.path.findIndex((step, index) => index >= row.length && step.slot === opposite)
	if (wrongRow < 0) return closest
	const entry = [...closest.path.slice(0, wrongRow), { part: closest.path[wrongRow].part, slot: entrySlot }] as const
	return enterFractionRow(carets, entry, from, entrySlot)
}

export function verticalPosition(carets: Caret[], from: Position, up: boolean): Position | undefined {
	const current = carets.find(caret => samePosition(caret.position, from))
	if (!current) return undefined
	const sourceSlot = up ? 'denominator' : 'numerator'
	const fractionIndex = from.path.findLastIndex(step => step.slot === sourceSlot)
	const midpoint = current.rect.y + current.rect.height / 2
	if (fractionIndex >= 0) {
		const targetSlot = up ? 'numerator' : 'denominator'
		const sibling = [...from.path.slice(0, fractionIndex), { part: from.path[fractionIndex].part, slot: targetSlot }] as const
		return enterFractionRow(carets, sibling, current, sourceSlot)
	}
	const slot = from.path.at(-1)?.slot
	if (slot === 'numerator' || slot === 'denominator') return undefined
	const inDirection = carets.filter(({ rect, bracketScope }) => {
		if (bracketScope !== current.bracketScope) return false
		const candidateY = rect.y + rect.height / 2
		return up ? candidateY < midpoint - 3 : candidateY > midpoint + 3
	})
	return hitTest(inDirection, current.rect.x, midpoint)
}
