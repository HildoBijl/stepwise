import { interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

import { type UnitDraft, draftFromText, draftText } from './draft.ts'

// Types for the InputState with cursor.
export type Selection = { anchor: number, focus: number }
export type EditorState = { draft: UnitDraft, selection: Selection }

// Patterns to check for.
export const unitSymbolPattern = /^[\p{L}°∘%]+$/u
const separator = /[*\/]/
const multiplyKeys = new Set(['*', ' ', '·', '×'])
const digits = /^\d+$/

// Put the caret at a certain position (without selection).
export const caretAt = (offset: number): Selection => ({ anchor: offset, focus: offset })

// Get the selection (number) denoting the start of a unit text.
export const implicitNumeratorStart = -1
export function getUnitSelectionStart(text: string): number {
	return text.startsWith('/') ? implicitNumeratorStart : 0
}

// For the given text, and the cursor offset, find the factor which the cursor is in and return its bounds.
type FactorBounds = { start: number, end: number, unitTextEnd: number }
export function getFactorBounds(text: string, offset: number): FactorBounds {
	const before = text.slice(0, offset)
	const start = Math.max(before.lastIndexOf('*'), before.lastIndexOf('/')) + 1
	const after = text.slice(offset).search(separator)
	const end = after < 0 ? text.length : offset + after
	const caret = text.indexOf('^', start)
	return { start, end, unitTextEnd: caret >= start && caret < end ? caret : end }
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

export function replaceUnitDraft(state: EditorState, text: string, offset = text.length): EditorState {
	return update(state, text, caretAt(offset), true)
}

function replace(state: EditorState, text: string, start: number, end: number, insertion: string): EditorState {
	return update(state, text.slice(0, start) + insertion + text.slice(end), caretAt(start + insertion.length))
}

export function editUnit(state: EditorState, key: string, { extend = false, verticalOffset }: { extend?: boolean, verticalOffset?: number } = {}): EditorState {
	const text = draftText(state.draft)
	const { anchor, focus: selectionFocus } = state.selection
	const focus = Math.max(0, selectionFocus)
	const start = Math.max(0, Math.min(anchor, selectionFocus))
	const end = Math.max(anchor, selectionFocus)
	const slash = text.indexOf('/')

	if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
		const first = extend ? getUnitSelectionStart(text) : 0
		let target: number
		if (key === 'Home') target = first
		else if (key === 'End') target = text.length
		else {
			const left = key === 'ArrowLeft'
			target = !extend && anchor !== selectionFocus ? (left ? start : end) : Math.max(first, Math.min(text.length, selectionFocus + (left ? -1 : 1)))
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
		if (anchor !== selectionFocus) return deleteUnitSelection(state)
		const from = key === 'Backspace' ? Math.max(0, focus - 1) : focus
		const to = key === 'Delete' ? Math.min(text.length, focus + 1) : focus
		const removed = text.slice(from, to)
		const populatedRight = text[to] && !separator.test(text[to])
		if (removed === '*' && populatedRight) {
			const leftFactor = getFactorBounds(text, from)
			if (leftFactor.unitTextEnd + 1 < from) return update(state, text, caretAt(key === 'Backspace' ? from : to))
			return replace(state, text, leftFactor.unitTextEnd, to, '')
		}
		if (removed === '^' && /\d/.test(text[to] ?? '')) return update(state, text, caretAt(key === 'Backspace' ? from : to))
		return deleteUnitRange(state, text, from, to)
	}

	const atCaret = anchor === selectionFocus ? state : deleteUnitSelection(state)
	const inserted = insertUnitKey(atCaret, key)
	return inserted === atCaret ? state : inserted
}

function insertUnitKey(state: EditorState, key: string): EditorState {
	const text = draftText(state.draft)
	const focus = state.selection.focus
	const factor = getFactorBounds(text, focus)

	if (key === '/') {
		const slash = text.indexOf('/')
		if (slash >= 0) return focus <= slash ? update(state, text, caretAt(slash + 1)) : state
		// A slash splits the numerator at the caret. An exponent stays with its factor.
		const at = focus >= factor.unitTextEnd ? factor.end : focus
		const left = text.slice(0, at).replace(/\*$/, '')
		const right = text.slice(at).replace(/^\*/, '')
		return update(state, `${left}/${right}`, caretAt(left.length + 1))
	}

	if (multiplyKeys.has(key)) {
		const at = focus >= factor.unitTextEnd ? factor.end : focus
		return replace(state, text, at, at, '*')
	}

	if (focus > factor.start && focus < factor.unitTextEnd && (key === '^' || digits.test(key))) {
		const power = key === '^' ? '' : key
		return update(state, `${text.slice(0, focus)}^${power}*${text.slice(focus)}`, caretAt(focus + 1 + power.length))
	}

	if (key === '^' && focus === factor.unitTextEnd) {
		if (factor.unitTextEnd < factor.end) return update(state, text, caretAt(factor.unitTextEnd + 1))
		return replace(state, text, factor.end, factor.end, '^')
	}

	if (focus > factor.unitTextEnd && unitSymbolPattern.test(key)) {
		const powerStart = factor.unitTextEnd + 1
		if (focus === powerStart) return replace(state, text, factor.unitTextEnd, factor.unitTextEnd, key)
		const remainingPower = text.slice(focus, factor.end)
		const nextFactor = remainingPower ? `*${key}^${remainingPower}` : `*${key}`
		return update(state, text.slice(0, focus) + nextFactor + text.slice(factor.end), caretAt(focus + 1 + key.length))
	}

	if (key === '-' && focus > factor.unitTextEnd) return moveFactorAcrossFraction(state, factor, focus)

	return replaceUnitSelection(state, key)
}

export function deleteUnitSelection(state: EditorState): EditorState {
	const { anchor, focus } = state.selection
	if (anchor === focus) return state
	const text = draftText(state.draft)
	const start = Math.max(0, Math.min(anchor, focus))
	return deleteUnitRange(state, text, start, Math.max(anchor, focus))
}

export function replaceUnitSelection(state: EditorState, insertion: string): EditorState {
	const text = draftText(state.draft)
	const start = Math.max(0, Math.min(state.selection.anchor, state.selection.focus))
	const end = Math.max(state.selection.anchor, state.selection.focus)
	const factor = getFactorBounds(text, start)
	if (end > factor.end) return state
	if (digits.test(insertion)) {
		if (end === start && start > factor.start && start <= factor.unitTextEnd) {
			const hasPower = factor.unitTextEnd < factor.end
			const position = factor.unitTextEnd + Number(hasPower)
			return replace(state, text, position, position, hasPower ? insertion : `^${insertion}`)
		}
		if (start > factor.unitTextEnd) return replace(state, text, start, end, insertion)
	}
	if (unitSymbolPattern.test(insertion) && end <= factor.unitTextEnd) return replace(state, text, start, end, insertion)
	return state
}

function deleteUnitRange(state: EditorState, text: string, start: number, end: number): EditorState {
	const slash = text.indexOf('/', start)
	if (slash >= 0 && slash < end) return joinFractionRows(state, text, start, end, slash)
	const factor = getFactorBounds(text, start)
	if (end > factor.end) {
		const rightFactor = getFactorBounds(text, end)
		const left = text.slice(0, start)
		const rightHasPowerOnly = end >= rightFactor.unitTextEnd && end < rightFactor.end
		const right = (rightHasPowerOnly && end > rightFactor.unitTextEnd ? '^' : '') + text.slice(end)
		// Keep the boundary when joining the survivors would attach a power to a different symbol.
		const dot = start > factor.start && end < rightFactor.end && (start > factor.unitTextEnd || rightHasPowerOnly) ? '*' : ''
		const offset = left.endsWith('^') ? start : start + dot.length
		return update(state, left + dot + right, caretAt(offset))
	}
	if (start <= factor.unitTextEnd && end > factor.unitTextEnd && end < factor.end) {
		// A surviving exponent needs its marker, even if the selection covered it.
		return update(state, text.slice(0, start) + '^' + text.slice(end), caretAt(start))
	}
	const removesWholePower = start < end && start === factor.unitTextEnd + 1 && end === factor.end
	return replace(state, text, removesWholePower ? factor.unitTextEnd : start, end, '')
}

function joinFractionRows(state: EditorState, text: string, start: number, end: number, slash: number): EditorState {
	const prefix = text.slice(0, start)
	const suffix = text.slice(end)
	// Trim leftover delimiters where the selection removed a factor or its exponent.
	const left = start < slash ? prefix.replace(/[*^]$/, '') : prefix
	const rightFactor = getFactorBounds(text, end)
	const startsInsidePower = end > rightFactor.unitTextEnd && end < rightFactor.end
	const right = startsInsidePower ? `^${suffix}` : end > slash + 1 ? suffix.replace(/^\*/, '') : suffix
	const leftFactor = getFactorBounds(text, start)
	// A selection that cuts into both symbols can join them. Removing just the bar joins the factor lists.
	const mergeSymbols = start > leftFactor.start && start < leftFactor.end && start <= leftFactor.unitTextEnd		&& end > rightFactor.start && end < rightFactor.unitTextEnd
	const dot = left && right && !mergeSymbols ? '*' : ''
	return update(state, left + dot + right, caretAt(left.length))
}

function moveFactorAcrossFraction(state: EditorState, factor: FactorBounds, focus: number): EditorState {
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
