import { hydrateUnit, normalizeUnit } from './draft.ts'
import { type EditorState, getFactorBounds, replaceUnitDraft, replaceUnitSelection, unitSymbolPattern } from './editing.ts'

const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const barePower = /^\d+$/

// Turn the selection into a text for the clipboard.
export function copyUnitSelection({ draft, selection: { anchor, focus } }: EditorState): string {
	const start = Math.max(0, Math.min(anchor, focus))
	const end = Math.max(anchor, focus)
	const text = start === 0 && end === draft.length
		? hydrateUnit(normalizeUnit(draft))
		: draft.slice(start, end).replace(/\^(?=[*/]|$)/g, '')
	const numerator = Math.min(anchor, focus) < 0 ? '1' : ''
	return (numerator + text).replaceAll('*', ' * ').replaceAll('/', ' / ').trim()
}

// Try to paste the clipboard into the current state.
export function pasteUnit(state: EditorState, clipboard: string): EditorState | undefined {
	// Process the clipboard.
	const text = clipboard.trim().replace(/[·⋅×]/g, '*')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu, digits => `^${Array.from(digits, digit => superscriptDigits.indexOf(digit)).join('')}`)
		.replace(/\s*([*/^])\s*/g, '$1')
	if (!text) return undefined

	// When all is selected, overwrite everything.
	const current = state.draft
	const { anchor, focus } = state.selection
	const start = Math.max(0, Math.min(anchor, focus))
	const end = Math.max(anchor, focus)
	if (start === 0 && end === current.length) {
		const draft = parseClipboardDraft(text)
		return draft === undefined ? undefined : replaceUnitDraft(state, draft)
	}

	// On a numeric insert, just put the numbers in.
	const before = current.slice(0, start)
	if (before.includes('/') && text.includes('/')) return undefined
	if (barePower.test(text)) {
		const next = replaceUnitSelection(state, text)
		return next === state ? undefined : next
	}

	// Split the pasted text up into leading digits and a remaining fragment.
	const factor = getFactorBounds(current, start)
	const inPower = start > factor.unitTextEnd
	const digits = inPower ? (text.match(/^\d+/)?.[0] ?? '') : ''
	const fragment = parseClipboardDraft(text.slice(digits.length))
	if (fragment === undefined) return undefined

	// Keep a unit symbol separate from an exponent at either edge of the insertion.
	const boundary = inPower && fragment && !/^[*/]/.test(fragment) ? '*' : ''
	const insertion = digits + boundary + fragment
	const endsInPower = getFactorBounds(fragment, fragment.length).unitTextEnd < fragment.length
	let after = current.slice(end)
	if (endsInPower && end < getFactorBounds(current, end).unitTextEnd) after = '*' + after
	else if (inPower && end < factor.end && fragment && !endsInPower) after = '^' + after
	const draft = before + insertion + after

	// If the result didn't work out, deny the paste. If it did, update the cursor.
	if (!isDraftUnit(draft)) return undefined
	return replaceUnitDraft(state, draft, start + insertion.length)
}

// Apply some fixes to the given draft text, like adding a power symbol before numbers.
function parseClipboardDraft(text: string): string | undefined {
	const [numerator, denominator, ...extra] = text.split('/')
	if (extra.length > 0) return undefined
	const rows = [numerator === '1' && denominator !== undefined ? '' : numerator]
	if (denominator !== undefined && denominator !== '1') rows.push(denominator)
	const draft = rows.map(row => row.split('*').map(factor => barePower.test(factor) ? `^${factor}` : factor).join('*')).join('/')
	return isDraftUnit(draft) ? draft : undefined
}

// Is the given string a text matching a unit.
function isDraftUnit(text: string): boolean {
	return text.split('/').length <= 2 && text.split(/[*/]/).every(isDraftFactor)
}

// Is the given string a text matching a unit factor.
function isDraftFactor(factor: string): boolean {
	const [symbol, power, ...extra] = factor.split('^')
	return extra.length === 0 && (!symbol || unitSymbolPattern.test(symbol)) && (power === undefined || /^-?\d*$/.test(power))
}
