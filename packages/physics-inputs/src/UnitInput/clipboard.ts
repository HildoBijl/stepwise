import { draftText, hydrateUnit, normalizeUnit } from './draft.ts'
import { type EditorState, replaceUnitDraft, replaceUnitSelection, unitSymbolPattern } from './editing.ts'

const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const barePower = /^\d+$/

export function copyUnitSelection({ draft, selection: { anchor, focus } }: EditorState): string {
	const current = draftText(draft)
	const start = Math.min(anchor, focus)
	const end = Math.max(anchor, focus)
	const text = start === 0 && end === current.length
		? draftText(hydrateUnit(normalizeUnit(draft)))
		: current.slice(start, end).replace(/\^(?=[*/]|$)/g, '')
	if (!text) return ''
	return (text.startsWith('/') ? `1${text}` : text).replaceAll('*', ' * ').replaceAll('/', ' / ')
}

export function pasteUnit(state: EditorState, clipboard: string): EditorState | undefined {
	const text = clipboard.trim().replace(/[·⋅×]/g, '*')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu, digits => `^${Array.from(digits, digit => superscriptDigits.indexOf(digit)).join('')}`)
	if (!text) return undefined

	const current = draftText(state.draft)
	const { anchor, focus } = state.selection
	const empty = [...state.draft.numerator, ...state.draft.denominator].every(({ text, power }) => !text && !power)
	const replacesWholeUnit = empty || (Math.min(anchor, focus) === 0 && Math.max(anchor, focus) === current.length)
	if (!replacesWholeUnit) {
		const next = replaceUnitSelection(state, text)
		return next === state ? undefined : next
	}
	const draft = parseClipboardDraft(text)
	return draft === undefined ? undefined : replaceUnitDraft(state, draft)
}

function parseClipboardDraft(text: string): string | undefined {
	// Preserve editable drafts, including unknown symbols and powers with a missing base.
	const compact = text.replace(/\s*([*/^])\s*/g, '$1')
	const [numerator, denominator, ...extra] = compact.split('/')
	if (extra.length > 0) return undefined
	const rows = [numerator === '1' && denominator !== undefined ? '' : numerator]
	if (denominator !== undefined && denominator !== '1') rows.push(denominator)
	const products = rows.map(row => row.split('*'))
	if (!products.flat().every(isDraftFactor)) return undefined
	return products.map(row => row.map(factor => barePower.test(factor) ? `^${factor}` : factor).join('*')).join('/')
}

function isDraftFactor(factor: string): boolean {
	if (barePower.test(factor)) return true // A selection may contain exponent digits alone.
	const [symbol, power, ...extra] = factor.split('^')
	return extra.length === 0 && (!symbol || unitSymbolPattern.test(symbol)) && (power === undefined || /^-?\d*$/.test(power))
}
