import { draftText, hydrateUnit, normalizeUnit } from './draft.ts'
import { type EditorState, getFactorBounds, replaceUnitDraft, replaceUnitSelection, unitSymbolPattern } from './editing.ts'

const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const barePower = /^\d+$/

export function copyUnitSelection({ draft, selection: { anchor, focus } }: EditorState): string {
	const current = draftText(draft)
	const start = Math.max(0, Math.min(anchor, focus))
	const end = Math.max(anchor, focus)
	const text = start === 0 && end === current.length
		? draftText(hydrateUnit(normalizeUnit(draft)))
		: current.slice(start, end).replace(/\^(?=[*/]|$)/g, '')
	const numerator = Math.min(anchor, focus) < 0 ? '1' : ''
	return (numerator + text).replaceAll('*', ' * ').replaceAll('/', ' / ').trim()
}

export function pasteUnit(state: EditorState, clipboard: string): EditorState | undefined {
	const text = clipboard.trim().replace(/[·⋅×]/g, '*')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu, digits => `^${Array.from(digits, digit => superscriptDigits.indexOf(digit)).join('')}`)
		.replace(/\s*([*/^])\s*/g, '$1')
	if (!text) return undefined

	const current = draftText(state.draft)
	const { anchor, focus } = state.selection
	const start = Math.max(0, Math.min(anchor, focus))
	const end = Math.max(anchor, focus)
	if (start === 0 && end === current.length) {
		const draft = parseClipboardDraft(text)
		return draft === undefined ? undefined : replaceUnitDraft(state, draft)
	}
	const before = current.slice(0, start)
	if (before.includes('/') && text.includes('/')) return undefined
	if (barePower.test(text)) {
		const next = replaceUnitSelection(state, text)
		return next === state ? undefined : next
	}

	const factor = getFactorBounds(current, start)
	const inPower = start > factor.symbolEnd
	const digits = inPower ? (text.match(/^\d+/)?.[0] ?? '') : ''
	const fragment = parseClipboardDraft(text.slice(digits.length))
	if (fragment === undefined) return undefined

	// A symbol starts a new factor inside an exponent. Explicit separators already provide that boundary.
	const boundary = inPower && fragment && !/^[*/]/.test(fragment) ? '*' : ''
	const insertion = digits + boundary + fragment
	let after = current.slice(end)
	// Keep an unselected exponent suffix attached to the last pasted factor, as when typing a symbol inside a power.
	if (inPower && end < factor.end && fragment && getFactorBounds(fragment, fragment.length).symbolEnd === fragment.length) after = '^' + after
	const draft = before + insertion + after
	if (!isDraftUnit(draft)) return undefined
	return replaceUnitDraft(state, draft, start + insertion.length)
}

function parseClipboardDraft(text: string): string | undefined {
	// Preserve editable drafts, including unknown symbols and powers with a missing base.
	const [numerator, denominator, ...extra] = text.split('/')
	if (extra.length > 0) return undefined
	const rows = [numerator === '1' && denominator !== undefined ? '' : numerator]
	if (denominator !== undefined && denominator !== '1') rows.push(denominator)
	const draft = rows.map(row => row.split('*').map(factor => barePower.test(factor) ? `^${factor}` : factor).join('*')).join('/')
	return isDraftUnit(draft) ? draft : undefined
}

function isDraftUnit(text: string): boolean {
	return text.split('/').length <= 2 && text.split(/[*/]/).every(isDraftFactor)
}

function isDraftFactor(factor: string): boolean {
	const [symbol, power, ...extra] = factor.split('^')
	return extra.length === 0 && (!symbol || unitSymbolPattern.test(symbol)) && (power === undefined || /^-?\d*$/.test(power))
}
