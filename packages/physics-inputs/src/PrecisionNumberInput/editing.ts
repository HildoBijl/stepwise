import type { PrecisionNumberInputData } from '@step-wise/physics-core'

// Storage types.
export type EditorDraft = Required<PrecisionNumberInputData>
export type EditorPosition = { part: keyof EditorDraft, offset: number }
export type EditorSelection = { anchor: EditorPosition, focus: EditorPosition }
export type EditorState = { draft: EditorDraft, selection: EditorSelection }

// Options.
export type EditingOptions = { positive: boolean, allowPower: boolean }

// Physical and virtual keyboard keys for opening the exponent.
export const exponentKey = /^(?:[eE^*]|TenPower)$/

// Check if exponent is visible in the given draft.
export function hasExponent(power: string, selection: { anchor: { part: string }, focus: { part: string } }): boolean {
	return !!power || selection.anchor.part === 'power' || selection.focus.part === 'power'
}

// Get the caret (the selection) placed at the given position.
export const caretAt = (part: EditorPosition['part'], offset: number): EditorSelection => {
	const position = { part, offset }
	return { anchor: position, focus: position }
}

// Get a selection as ordered pair: the end is after the start.
export function orderedSelection({ anchor, focus }: EditorSelection): [EditorPosition, EditorPosition] {
	const backwards = anchor.part === focus.part ? anchor.offset > focus.offset : anchor.part === 'power'
	return backwards ? [focus, anchor] : [anchor, focus]
}

// Check if two positions are the same.
export function samePosition(first: EditorPosition, second: EditorPosition): boolean {
	return first.part === second.part && first.offset === second.offset
}

// Check if two selections are the same.
export function sameSelection(first: EditorSelection, second: EditorSelection): boolean {
	return samePosition(first.anchor, second.anchor) && samePosition(first.focus, second.focus)
}

// Make sure that a selection is bounded by the given contents.
export function clampSelection(draft: EditorDraft, selection: EditorSelection): EditorSelection {
	const clamp = ({ part, offset }: EditorPosition) => ({ part, offset: Math.min(offset, draft[part].length) })
	return { anchor: clamp(selection.anchor), focus: clamp(selection.focus) }
}

// Apply a keypress, extending the selection for navigation keys when requested.
export function editPrecisionNumber(state: EditorState, key: string, options: EditingOptions, extend = false): EditorState {
	const { draft, selection } = state
	const [start, end] = orderedSelection(selection)
	const collapsed = samePosition(start, end)
	const { part, offset } = selection.focus
	let edit: EditorState | undefined

	// Check various keys.
	if (exponentKey.test(key)) {
		if (!options.allowPower) return state
		if (draft.power || end.part === 'power') {
			// When a power exists, move the cursor to its end.
			edit = { draft, selection: caretAt('power', draft.power.length) }
		} else {
			// Move the suffix into the exponent, which cannot contain a decimal separator.
			const number = draft.number.slice(0, offset)
			const power = draft.number.slice(offset).replace('.', '')
			edit = { draft: { number, power }, selection: caretAt('power', 0) }
		}
	} else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
		// On caret movement, update the caret location.
		const left = key === 'ArrowLeft'
		const showPower = options.allowPower && (!!draft.power || end.part === 'power')
		let target: EditorPosition
		if (key === 'Home') { // Move to the start.
			target = { part: 'number', offset: 0 }
		} else if (key === 'End') { // Move to the end of the last existing part.
			const lastPart = showPower ? 'power' : 'number'
			target = { part: lastPart, offset: draft[lastPart].length }
		} else if (!collapsed && !extend) { // On a selection, for an arrow key, move to the edge of the selection.
			target = left ? start : end
		} else { // Move one step to the left/right.
			target = stepPosition(draft, selection.focus, left, showPower)
		}
		edit = { draft, selection: { anchor: extend ? selection.anchor : target, focus: target } }
	} else if (key === 'Backspace' || key === 'Delete') {
		// On backspace/delete, remove the respective contents.
		if (!collapsed) {
			// On a selection, remove it.
			edit = replaceSelection(draft, start, end, '', options.positive)
		} else if ((key === 'Backspace' && part === 'power' && offset === 0) || (key === 'Delete' && part === 'number' && offset === draft.number.length && draft.power)) {
			// Upon removing the "*10^", merge the number with the power.
			edit = replaceSelection(draft, { part: 'number', offset: draft.number.length }, { part: 'power', offset: 0 }, '', options.positive)
		} else {
			// Remove a single character.
			const from = key === 'Backspace' ? Math.max(0, offset - 1) : offset
			const to = key === 'Delete' ? Math.min(draft[part].length, offset + 1) : offset
			edit = replaceSelection(draft, { part, offset: from }, { part, offset: to }, '', options.positive)
		}
	} else if (key === '-') {
		// Apply a minus sign to the current part if allowed.
		const { part: signPart, offset: signOffset } = start
		if (signPart === 'power' || !options.positive) {
			const value = draft[signPart]
			const negative = value.startsWith('-')
			const signed = negative ? value.slice(1) : `-${value}`
			edit = { draft: { ...draft, [signPart]: signed }, selection: caretAt(signPart, Math.max(0, signOffset + (negative ? -1 : 1))) }
		}
	} else if (key === ',' || key === '.') {
		// Put the decimal separator at the given location.
		if (start.part === 'number') {
			const removed = replaceSelection(draft, start, end, '', options.positive)
			const number = removed.draft.number
			const decimal = number.indexOf('.')
			const insertion = Math.max(number.startsWith('-') ? 1 : 0, start.offset - Number(decimal >= 0 && decimal < start.offset))
			const withoutDecimal = number.replace('.', '')
			edit = replaceSelection({ ...removed.draft, number: withoutDecimal }, { part: 'number', offset: insertion }, { part: 'number', offset: insertion }, '.', options.positive)
		}
	} else if (/^\d$/.test(key)) {
		// Write the number key on the indicated place.
		edit = replaceSelection(draft, start, end, key, options.positive)
	}

	// Return the result, maintaining reference equality where possible.
	return edit ? preserveEditorState(state, edit) : state
}

// Keep the draft reference for selection-only changes and the whole state for no-ops.
function preserveEditorState(previous: EditorState, next: EditorState): EditorState {
	if (next.draft.number !== previous.draft.number || next.draft.power !== previous.draft.power) return next
	if (sameSelection(next.selection, previous.selection)) return previous
	return { draft: previous.draft, selection: next.selection }
}

// Given a EditorDraft and a EditorPosition, move the position to the left/right by one character, taking into account part ends.
function stepPosition(draft: EditorDraft, { part, offset }: EditorPosition, left: boolean, showPower: boolean): EditorPosition {
	// The separator takes one step between the end of the number and the start of the power.
	if (left && part === 'power' && offset === 0) return { part: 'number', offset: draft.number.length }

	// If there is a power, and we're at the end of the number, go to the power.
	if (!left && showPower && part === 'number' && offset === draft.number.length) return { part: 'power', offset: 0 }

	// Move within the current part.
	return { part, offset: Math.max(0, Math.min(draft[part].length, offset + (left ? -1 : 1))) }
}

// Replace the given selection by the given text.
function replaceSelection(draft: EditorDraft, start: EditorPosition, end: EditorPosition, text: string, positive: boolean): EditorState {
	// A range across both parts removes the separator and joins the remaining digits.
	const { part } = start
	if (part !== end.part) {
		const prefix = draft.number.slice(0, start.offset) + text
		const suffix = draft.power.slice(end.offset)
		return {
			draft: { number: prefix + (prefix || positive ? suffix.replace(/^-/, '') : suffix), power: '' },
			selection: caretAt('number', prefix.length),
		}
	}

	// Replace the text within the respective part.
	const value = draft[part]
	const offset = text && start.offset === 0 && end.offset === 0 && value.startsWith('-') ? 1 : start.offset
	return {
		draft: { ...draft, [part]: value.slice(0, offset) + text + value.slice(Math.max(offset, end.offset)) },
		selection: caretAt(part, offset + text.length),
	}
}

// Define patterns to check the format of pasted text.
const numberPattern = /^-?(?:\d+(?:\.\d*)?|\.\d+)$/
const powerPattern = /^-?\d+$/

export function copyPrecisionNumber({ draft, selection }: EditorState): string {
	const [start, end] = orderedSelection(selection)
	if (start.part === end.part) return draft[start.part].slice(start.offset, end.offset)
	const number = draft.number.slice(start.offset)
	return `${number ? number + ' ' : ''}* 10^${draft.power.slice(0, end.offset)}`
}

// Apply pasting of text.
export function pastePrecisionNumber(state: EditorState, text: string, options: EditingOptions): EditorState | undefined {
	const { draft, selection } = state
	const [start, end] = orderedSelection(selection)

	// Pastes before any minus sign are ignored.
	if (start.offset === 0 && samePosition(start, end) && draft[start.part].startsWith('-')) return undefined

	// Prepare the pasted text.
	const [number, power, ...extra] = text.trim().replaceAll('−', '-').replaceAll(',', '.').split(/\s*(?:[eE]|[·⋅×*]\s*10\^?)\s*/)
	if (extra.length || (!number && power === undefined)) return undefined

	// Try to incorporate the pasted text.
	let edit: EditorState
	if (power !== undefined) {
		// Upon adding a power, move the remainder of the number to the exponent.
		if (!options.allowPower || start.part === 'power' || (draft.power && end.part === 'number')) return undefined
		const suffix = end.part === 'number' ? draft.number.slice(end.offset).replace('.', '') : draft.power.slice(end.offset)
		edit = { draft: { number: draft.number.slice(0, start.offset) + number, power: power + suffix }, selection: caretAt('power', power.length) }
	} else {
		// Upon inserting plain text, add it to whatever part we're at.
		if (!(start.part === 'number' ? numberPattern : powerPattern).test(number)) return undefined
		edit = replaceSelection(draft, start, end, number, options.positive)
	}

	// Check various cases that should be denied.
	if (options.positive && edit.draft.number.startsWith('-')) return undefined
	if (!/^-?\d*\.?\d*$/.test(edit.draft.number)) return undefined
	if (!/^-?\d*$/.test(edit.draft.power)) return undefined

	// Return the result, maintaining reference equality where possible.
	return preserveEditorState(state, edit)
}
