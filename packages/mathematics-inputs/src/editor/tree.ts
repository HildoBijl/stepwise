import { type ExpressionValue, type InputValuePart, findClosingBracket, getExpressionEndCursor, mergeAdjacentTextParts, sliceExpressionValue } from '@step-wise/math-input-value'

export type Slot = 'numerator' | 'denominator' | 'degree' | 'radicand' | 'base' | 'subscript' | 'superscript' | 'value'
export type Path = readonly { part: number, slot: Slot }[]
export type Position = { path: Path, part: number, offset: number }
export type Selection = { anchor: Position, focus: Position }
export type EditorState = { draft: ExpressionValue, selection: Selection }

export const at = (path: Path, part = 0, offset = 0): Position => ({ path, part, offset })
export const caretAt = (position: Position): Selection => ({ anchor: position, focus: position })
const pathKey = (path: Path) => path.map(({ part, slot }) => `${part}:${slot}/`).join('')
export const positionKey = ({ path, part, offset }: Position) => `${pathKey(path)}${part}:${offset}`
export const samePath = (a: Path, b: Path) => a.length === b.length && a.every(({ part, slot }, index) => b[index].part === part && b[index].slot === slot)
export const samePosition = (a: Position, b: Position) => a.part === b.part && a.offset === b.offset && samePath(a.path, b.path)
export const sameSelection = (a: Selection, b: Selection) => samePosition(a.anchor, b.anchor) && samePosition(a.focus, b.focus)

export function getSlots(node: Exclude<InputValuePart, string>): Slot[] {
	switch (node.type) {
		case 'Fraction': return ['numerator', 'denominator']
		case 'Root': return ['degree', 'radicand']
		case 'SquareRoot': return ['radicand']
		case 'Logarithm': return ['base']
		case 'SubSup': return [...(node.subscript !== undefined ? ['subscript' as const] : []), ...(node.superscript !== undefined ? ['superscript' as const] : [])]
		case 'Accent': return ['value']
	}
}

export function getSlotValue(node: InputValuePart, slot: Slot): string | ExpressionValue {
	if (typeof node === 'string' || !(slot in node)) throw new Error('Invalid math editor slot.')
	return (node as unknown as Record<Slot, string | ExpressionValue>)[slot]
}

export function getGroup(draft: ExpressionValue, path: Path): ExpressionValue {
	for (const { part, slot } of path) {
		const value = getSlotValue(draft[part], slot)
		draft = typeof value === 'string' ? [value] : value
	}
	return draft
}

function setGroup(draft: ExpressionValue, path: Path, group: ExpressionValue): ExpressionValue {
	const [step, ...rest] = path
	if (!step) return group
	const node = draft[step.part]
	const value = getSlotValue(node, step.slot)
	const next = typeof value === 'string' ? group.join('') : setGroup(value, rest, group)
	return draft.toSpliced(step.part, 1, { ...(node as Exclude<InputValuePart, string>), [step.slot]: next })
}

export function endOf(group: ExpressionValue, path: Path = []): Position {
	const { part, cursor } = getExpressionEndCursor(group)
	return at(path, part, cursor)
}

export function getStops(group: ExpressionValue, path: Path = []): Position[] {
	return group.flatMap((node, part) => {
		if (typeof node !== 'string') return getSlots(node).flatMap(slot => {
			const child = [...path, { part, slot }]
			return getStops(getGroup(group, [{ part, slot }]), child)
		})
		let offset = 0
		return [at(path, part), ...Array.from(node, character => at(path, part, offset += character.length))]
	})
}

export function boundSelection(draft: ExpressionValue, selection: Selection): Selection {
	const stops = getStops(draft)
	const bound = (position: Position) => stops.find(stop => samePosition(stop, position)) ?? stops.at(-1)!
	return { anchor: bound(selection.anchor), focus: bound(selection.focus) }
}

// Lift endpoints to the first shared group so a selection crossing slots includes the complete construct.
export function selectedRange(draft: ExpressionValue, { anchor, focus }: Selection): [Position, Position] {
	const stops = getStops(draft)
	const index = (position: Position) => stops.findIndex(stop => samePosition(stop, position))
	const [first, last] = index(anchor) <= index(focus) ? [anchor, focus] : [focus, anchor]
	let shared = 0
	while (shared < first.path.length && shared < last.path.length &&
		first.path[shared].part === last.path[shared].part && first.path[shared].slot === last.path[shared].slot) shared++
	const path = first.path.slice(0, shared)
	const group = getGroup(draft, path)
	const left = first.path[shared]
	const right = last.path[shared]
	const start = left ? at(path, left.part - 1, (group[left.part - 1] as string).length) : first
	let end = right ? at(path, right.part + 1) : last
	// A logarithm stores its argument after the base node. Keep that external group together.
	for (let index = start.part + 1; index < end.part; index += 2) {
		const node = group[index]
		if (typeof node === 'string' || node.type !== 'Logarithm') continue
		const closing = findClosingBracket(group, { part: index + 1, cursor: 0 })
		const offset = closing.cursor + Number((group[closing.part] as string)[closing.cursor] === ')')
		if (closing.part > end.part || closing.part === end.part && offset > end.offset) end = at(path, closing.part, offset)
	}
	return [start, end]
}

export const slice = (group: ExpressionValue, start?: Position, end?: Position) =>
	sliceExpressionValue(group, start && { part: start.part, cursor: start.offset }, end && { part: end.part, cursor: end.offset })

export function replaceRange(state: EditorState, start: Position, end: Position, fragment: ExpressionValue): EditorState {
	const group = getGroup(state.draft, start.path)
	const prefix = mergeAdjacentTextParts([...slice(group, undefined, start), ...fragment])
	const next = mergeAdjacentTextParts([...prefix, ...slice(group, end)])
	return {
		draft: setGroup(state.draft, start.path, next),
		selection: caretAt(endOf(prefix, start.path)),
	}
}

export function mapExpressionText(value: ExpressionValue, transform: (text: string) => string): ExpressionValue {
	let changed = false
	const next = value.map(node => {
		if (typeof node === 'string') {
			const text = transform(node)
			changed ||= text !== node
			return text
		}
		let result = node
		for (const slot of getSlots(node)) {
			const child = getSlotValue(node, slot)
			if (typeof child === 'string') continue
			const updated = mapExpressionText(child, transform)
			if (updated !== child) result = { ...result, [slot]: updated }
		}
		changed ||= result !== node
		return result
	})
	return changed ? next : value
}

// Put text boundaries between adjacent constructs before exposing them as caret positions.
export function prepareEditorTree(value: ExpressionValue): ExpressionValue {
	const result: ExpressionValue = ['']
	for (const part of value) {
		if (typeof part === 'string') {
			result[result.length - 1] += part
			continue
		}
		let next = part
		for (const slot of getSlots(part)) {
			const inner = getSlotValue(part, slot)
			if (typeof inner !== 'string') next = { ...next, [slot]: prepareEditorTree(inner) }
		}
		result.push(next, '')
	}
	return result
}

// Remove abandoned script slots and translate the endpoints through any text runs that merge.
export function cleanEmptyScripts(state: EditorState, keepSelected = true): EditorState {
	const endpoints = [state.selection.anchor, state.selection.focus]
	const remapped = [...endpoints]
	const paths = endpoints.map(endpoint => pathKey(endpoint.path))

	const cleanGroup = (group: ExpressionValue, oldPath: Path, newPath: Path): ExpressionValue => {
		const result: ExpressionValue = ['']
		let changed = false
		const groupKey = pathKey(oldPath)
		group.forEach((node, part) => {
			if (typeof node === 'string') {
				const offset = (result.at(-1) as string).length
				endpoints.forEach((endpoint, index) => {
					if (paths[index] === groupKey && endpoint.part === part) remapped[index] = at(newPath, result.length - 1, offset + endpoint.offset)
				})
				result[result.length - 1] += node
				return
			}

			const newPart = result.length
			let next = node
			const removedSlots: string[] = []
			for (const slot of getSlots(node)) {
				const child = getSlotValue(node, slot)
				const oldSlot = [...oldPath, { part, slot }]
				const newSlot = [...newPath, { part: newPart, slot }]
				const childGroup = typeof child === 'string' ? [child] : child
				const childKey = pathKey(oldSlot)
				const cleaned = cleanGroup(childGroup, oldSlot, newSlot)
				const empty = cleaned.length === 1 && cleaned[0] === ''
				if ((slot === 'subscript' || slot === 'superscript') && empty && !(keepSelected && paths.some(path => path.startsWith(childKey)))) {
					next = { ...next }
					delete (next as Extract<InputValuePart, { type: 'SubSup' }>)[slot]
					removedSlots.push(childKey)
				} else if (cleaned !== childGroup) next = { ...next, [slot]: cleaned }
			}

			const removeNode = next.type === 'SubSup' && next.subscript === undefined && next.superscript === undefined
			for (const removed of removedSlots) {
				paths.forEach((path, index) => {
					if (!path.startsWith(removed)) return
					remapped[index] = removeNode ? endOf(result, newPath) : at(newPath, newPart + 1)
				})
			}
			if (!removeNode) result.push(next, '')
			changed ||= removeNode || next !== node
		})
		return changed ? result : group
	}

	const draft = cleanGroup(state.draft, [], [])
	return draft === state.draft ? state : { draft, selection: { anchor: remapped[0], focus: remapped[1] } }
}
