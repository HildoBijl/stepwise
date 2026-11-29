import { Unit, interpretUnitInputValue, unitToInputValue } from '@step-wise/physics-core'

import { draftText, hydrateUnit, normalizeUnit } from './draft.ts'
import { type EditorState, caretAt, replaceUnitSelection } from './editing.ts'

const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹'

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
	const replacesWholeUnit = !current || (Math.min(anchor, focus) === 0 && Math.max(anchor, focus) === current.length)
	if (!replacesWholeUnit) {
		const next = replaceUnitSelection(state, text)
		return next === state ? undefined : next
	}
	try {
		const value = unitToInputValue(new Unit(text))
		interpretUnitInputValue(value)
		const draft = hydrateUnit(value)
		const length = draftText(draft).length
		return { draft: draftText(draft) === current ? state.draft : draft, selection: caretAt(length) }
	} catch {
		return undefined
	}
}
