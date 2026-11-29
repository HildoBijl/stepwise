import { interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

import { type UnitDraft, draftFromText, draftText } from './draft.ts'

export type Selection = { anchor: number, focus: number }
export type EditorState = { draft: UnitDraft, selection: Selection }

export const unitSymbolPattern = /^[\p{L}°∘%]+$/u
const separator = /[*\/]/
const multiplyKeys = new Set(['*', ' ', '·', '×'])
const digits = /^\d+$/

export const caretAt = (offset: number): Selection => ({ anchor: offset, focus: offset })

export function getFactorBounds(text: string, offset: number) {
	const before = text.slice(0, offset)
	const start = Math.max(before.lastIndexOf('*'), before.lastIndexOf('/')) + 1
	const after = text.slice(offset).search(separator)
	const end = after < 0 ? text.length : offset + after
	const caret = text.indexOf('^', start)
	return { start, end, symbolEnd: caret >= start && caret < end ? caret : end }
}

function update(state: EditorState, text: string, selection: Selection, replaceAliases = false): EditorState {
	const current = draftText(state.draft)
	if (replaceAliases || text !== current) ({ text, selection } = canonicalizeUnitSymbols(text, selection))
	const { anchor, focus } = selection
	let nextAnchor = anchor
	let nextFocus = focus
	// An empty exponent is an editing position that only exists while the selection touches it.
	const cleaned = text.replace(/\^(?=[*/]|$)/g, (marker, index: number) => {
		const powerStart = index + 1
		if (anchor === powerStart || focus === powerStart) return marker
		if (anchor > powerStart) nextAnchor--
		if (focus > powerStart) nextFocus--
		return ''
	})
	const draft = cleaned === current ? state.draft : draftFromText(cleaned)
	if (draft === state.draft && nextAnchor === state.selection.anchor && nextFocus === state.selection.focus) return state
	return { draft, selection: { anchor: nextAnchor, focus: nextFocus } }
}

function canonicalizeUnitSymbols(text: string, { anchor, focus }: Selection) {
	let nextAnchor = anchor
	let nextFocus = focus
	const canonical = text.replace(/(^|[*/])([^*/^]+)/g, (_, boundary: string, symbol: string, index: number) => {
		const { prefix, unit } = interpretPrefixAndUnitDefinitionString(symbol)
		const prefixStart = index + boundary.length
		const unitStart = prefixStart + prefix.original.length
		nextAnchor += replacementShift(anchor, prefixStart, prefix.original, prefix.str) + replacementShift(anchor, unitStart, unit.original, unit.str)
		nextFocus += replacementShift(focus, prefixStart, prefix.original, prefix.str) + replacementShift(focus, unitStart, unit.original, unit.str)
		return boundary + prefix.str + unit.str
	})
	return { text: canonical, selection: { anchor: nextAnchor, focus: nextFocus } }
}

function replacementShift(offset: number, start: number, original: string, replacement: string): number {
	if (offset <= start || original.length === replacement.length) return 0
	if (offset >= start + original.length) return replacement.length - original.length
	return Math.min(offset - start, replacement.length) - (offset - start)
}

export function updateUnitSelection(state: EditorState, selection: Selection): EditorState {
	return update(state, draftText(state.draft), selection)
}

export function replaceUnitDraft(state: EditorState, text: string): EditorState {
	return update(state, text, caretAt(text.length), true)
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
		const populatedRight = text[to] && !separator.test(text[to])
		if (removed === '*' && populatedRight) {
			const leftFactor = getFactorBounds(text, from)
			if (leftFactor.symbolEnd + 1 < from) return update(state, text, caretAt(key === 'Backspace' ? from : to))
			return replace(state, text, leftFactor.symbolEnd, to, '')
		}
		if (removed === '^' && /\d/.test(text[to] ?? '')) return update(state, text, caretAt(key === 'Backspace' ? from : to))
		return deleteUnitRange(state, text, from, to)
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
		const at = focus >= factor.symbolEnd ? factor.end : focus
		return replace(state, text, at, at, '*')
	}
	if (start === end && focus > factor.start && focus < factor.symbolEnd && (key === '^' || digits.test(key))) {
		const power = key === '^' ? '' : key
		return update(state, `${text.slice(0, focus)}^${power}*${text.slice(focus)}`, caretAt(focus + 1 + power.length))
	}
	if (key === '^' && focus === factor.symbolEnd) {
		if (factor.symbolEnd < factor.end) return update(state, text, caretAt(factor.symbolEnd + 1))
		return replace(state, text, factor.end, factor.end, '^')
	}
	if (start === end && focus > factor.symbolEnd && unitSymbolPattern.test(key)) {
		const powerStart = factor.symbolEnd + 1
		if (focus === powerStart) return replace(state, text, factor.symbolEnd, factor.symbolEnd, key)
		const remainingPower = text.slice(focus, factor.end)
		const nextFactor = remainingPower ? `*${key}^${remainingPower}` : `*${key}`
		return update(state, text.slice(0, focus) + nextFactor + text.slice(factor.end), caretAt(focus + 1 + key.length))
	}
	if (key === '-' && focus > factor.symbolEnd) return moveFactorAcrossFraction(state, factor, focus)
	return replaceUnitSelection(state, key)
}

export function replaceUnitSelection(state: EditorState, insertion: string): EditorState {
	const text = draftText(state.draft)
	const start = Math.min(state.selection.anchor, state.selection.focus)
	const end = Math.max(state.selection.anchor, state.selection.focus)
	if (insertion === '' && start === 0 && end === text.length) return update(state, '', caretAt(0))
	if (insertion === '' && text.slice(start, end).includes('/')) return deleteUnitRange(state, text, start, end)
	const factor = getFactorBounds(text, start)
	if (end > factor.end) return state
	if (digits.test(insertion)) {
		if (end === start && start <= factor.symbolEnd && (start > factor.start || start === factor.symbolEnd)) {
			const hasPower = factor.symbolEnd < factor.end
			const position = factor.symbolEnd + Number(hasPower)
			return replace(state, text, position, position, hasPower ? insertion : `^${insertion}`)
		}
		if (start > factor.symbolEnd) return replace(state, text, start, end, insertion)
	}
	if (unitSymbolPattern.test(insertion) && end <= factor.symbolEnd) return replace(state, text, start, end, insertion)
	if (insertion === '' && (end <= factor.symbolEnd || start > factor.symbolEnd || end === factor.end)) {
		return deleteUnitRange(state, text, start, end)
	}
	return state
}

function deleteUnitRange(state: EditorState, text: string, start: number, end: number): EditorState {
	const slash = text.indexOf('/', start)
	if (slash >= 0 && slash < end) return joinFractionRows(state, text, start, end, slash)
	const factor = getFactorBounds(text, start)
	const removesWholePower = start < end && start === factor.symbolEnd + 1 && end === factor.end
	return replace(state, text, removesWholePower ? factor.symbolEnd : start, end, '')
}

function joinFractionRows(state: EditorState, text: string, start: number, end: number, slash: number): EditorState {
	const prefix = text.slice(0, start)
	const suffix = text.slice(end)
	// Trim leftover delimiters where the selection removed a factor or its exponent.
	const left = start < slash ? prefix.replace(/[*^]$/, '') : prefix
	const rightFactor = getFactorBounds(text, end)
	const startsInsidePower = end > rightFactor.symbolEnd && end < rightFactor.end
	const right = startsInsidePower ? `^${suffix}` : end > slash + 1 ? suffix.replace(/^\*/, '') : suffix
	const product = left && right ? `${left}*${right}` : left + right
	return update(state, product, caretAt(left.length))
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
