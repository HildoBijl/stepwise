import { type UnitDraft, draftFromText, draftText } from './draft.ts'

export type Selection = { anchor: number, focus: number }
export type EditorState = { draft: UnitDraft, selection: Selection }

export const unitSymbolPattern = /^[\p{L}°∘%]+$/u
const separator = /[*\/]/
const multiplyKeys = new Set(['*', ' ', '·', '×'])

export const caretAt = (offset: number): Selection => ({ anchor: offset, focus: offset })

export function getFactorBounds(text: string, offset: number) {
	const before = text.slice(0, offset)
	const start = Math.max(before.lastIndexOf('*'), before.lastIndexOf('/')) + 1
	const after = text.slice(offset).search(separator)
	const end = after < 0 ? text.length : offset + after
	const caret = text.indexOf('^', start)
	return { start, end, symbolEnd: caret >= start && caret < end ? caret : end }
}

function update(state: EditorState, text: string, selection: Selection): EditorState {
	const draft = text === draftText(state.draft) ? state.draft : draftFromText(text)
	return draft === state.draft && selection.anchor === state.selection.anchor && selection.focus === state.selection.focus ? state : { draft, selection }
}

function replace(state: EditorState, text: string, start: number, end: number, insertion: string): EditorState {
	return update(state, text.slice(0, start) + insertion + text.slice(end), caretAt(start + insertion.length))
}

export function editUnit(state: EditorState, key: string, { extend = false, verticalOffset }: { extend?: boolean, verticalOffset?: number } = {}): EditorState {
	const text = draftText(state.draft)
	const { anchor, focus } = state.selection
	const start = Math.min(anchor, focus)
	const end = Math.max(anchor, focus)
	const slash = text.indexOf('/')
	const factor = getFactorBounds(text, start)

	if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
		let target: number
		if (key === 'Home') target = 0
		else if (key === 'End') target = text.length
		else {
			const left = key === 'ArrowLeft'
			target = !extend && start !== end ? (left ? start : end) : Math.max(0, Math.min(text.length, focus + (left ? -1 : 1)))
		}
		return update(state, text, { anchor: extend ? anchor : target, focus: target })
	}
	if (key === 'ArrowDown') {
		if (slash >= 0 && focus > slash) return state
		if (slash < 0) return update(state, `${text}/`, caretAt(text.length + 1))
		return update(state, text, { anchor: extend ? anchor : verticalOffset ?? slash + 1, focus: verticalOffset ?? slash + 1 })
	}
	if (key === 'ArrowUp') {
		if (slash < 0 || focus <= slash) return state
		const target = verticalOffset ?? slash
		if (slash === text.length - 1 && !extend) return update(state, text.slice(0, -1), caretAt(target))
		return update(state, text, { anchor: extend ? anchor : target, focus: target })
	}
	if (key === 'Backspace' || key === 'Delete') {
		if (start !== end) return replaceUnitSelection(state, '')
		const from = key === 'Backspace' ? Math.max(0, focus - 1) : focus
		const to = key === 'Delete' ? Math.min(text.length, focus + 1) : focus
		const removed = text.slice(from, to)
		// Leave populated factors and fraction rows intact when crossing a boundary.
		if ((removed === '/' || removed === '*') && text[from - 1] && text[to] && !separator.test(text[from - 1]) && !separator.test(text[to])) {
			return update(state, text, caretAt(key === 'Backspace' ? from : to))
		}
		if (removed === '^' && /\d/.test(text[to] ?? '')) return update(state, text, caretAt(key === 'Backspace' ? from : to))
		return replace(state, text, from, to, '')
	}
	if (start !== end && (key === '^' || key === '/' || multiplyKeys.has(key) || key === '-')) return state
	if (key === '/') {
		if (slash >= 0) return focus <= slash ? update(state, text, caretAt(slash + 1)) : state
		// A slash splits the numerator at the caret. An exponent stays with its factor.
		const at = focus >= factor.symbolEnd ? factor.end : focus
		const left = text.slice(0, at).replace(/\*$/, '')
		const right = text.slice(at).replace(/^\*/, '')
		return update(state, `${left}/${right}`, caretAt(left.length + 1))
	}
	if (multiplyKeys.has(key)) {
		if (focus <= factor.start) return state
		const at = focus >= factor.symbolEnd ? factor.end : focus
		if (text[at] === '*') return update(state, text, caretAt(at + 1))
		return replace(state, text, at, at, '*')
	}
	if (key === '^' && focus > factor.start && focus <= factor.symbolEnd) {
		if (factor.symbolEnd < factor.end) return update(state, text, caretAt(factor.symbolEnd + 1))
		return replace(state, text, factor.end, factor.end, '^')
	}
	if (key === '-' && focus > factor.symbolEnd) return moveFactorAcrossFraction(state, factor, focus)
	return replaceUnitSelection(state, key)
}

export function replaceUnitSelection(state: EditorState, insertion: string): EditorState {
	const text = draftText(state.draft)
	const start = Math.min(state.selection.anchor, state.selection.focus)
	const end = Math.max(state.selection.anchor, state.selection.focus)
	if (insertion === '' && start === 0 && end === text.length) return update(state, '', caretAt(0))
	const factor = getFactorBounds(text, start)
	if (end > factor.end) return state
	if (/^\d+$/.test(insertion)) {
		if (factor.symbolEnd === factor.start) return state
		if (end === start && start > factor.start && start <= factor.symbolEnd) {
			const hasPower = factor.symbolEnd < factor.end
			const position = factor.symbolEnd + Number(hasPower)
			return replace(state, text, position, position, hasPower ? insertion : `^${insertion}`)
		}
		if (start > factor.symbolEnd) return replace(state, text, start, end, insertion)
	}
	if (unitSymbolPattern.test(insertion) && end <= factor.symbolEnd) return replace(state, text, start, end, insertion)
	if (insertion === '' && (end <= factor.symbolEnd || start > factor.symbolEnd || end === factor.end)) {
		return replace(state, text, start, end, '')
	}
	return state
}

function moveFactorAcrossFraction(state: EditorState, factor: ReturnType<typeof getFactorBounds>, focus: number): EditorState {
	const text = draftText(state.draft)
	const slash = text.indexOf('/')
	const inDenominator = slash >= 0 && factor.start > slash
	const from = inDenominator ? slash + 1 : 0
	const to = !inDenominator && slash >= 0 ? slash : text.length
	const kept = [text.slice(from, factor.start).replace(/\*$/, ''), text.slice(factor.end, to).replace(/^\*/, '')].filter(Boolean).join('*')
	const destination = (inDenominator ? text.slice(0, slash) : slash >= 0 ? text.slice(slash + 1) : '').replace(/\*$/, '')
	const beforeMoved = destination ? `${destination}*` : ''
	const moved = beforeMoved + text.slice(factor.start, factor.end)
	const numerator = inDenominator ? moved : kept
	const denominator = inDenominator ? kept : moved
	const next = denominator ? `${numerator}/${denominator}` : numerator
	const offset = (inDenominator ? 0 : numerator.length + 1) + beforeMoved.length + focus - factor.start
	return update(state, next, caretAt(offset))
}
