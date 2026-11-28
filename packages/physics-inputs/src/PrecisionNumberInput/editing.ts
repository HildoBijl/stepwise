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
		// On a TenPower, move the cursor to the power, unless we're already there.
		if (!options.allowPower || part === 'power') return state
		edit = { draft, selection: caretAt('power', draft.power.length) }
	} else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
		// On caret movement, update the caret location.
		const left = key === 'ArrowLeft'
		let target: EditorPosition
		if (key === 'Home') { // Move to the start.
			target = { part: 'number', offset: 0 }
		} else if (key === 'End') { // Move to the end of the last existing part.
			const lastPart = options.allowPower && (draft.power || part === 'power') ? 'power' : 'number'
			target = { part: lastPart, offset: draft[lastPart].length }
		} else if (!collapsed && !extend) { // On a selection, for an arrow key, move to the edge of the selection.
			target = left ? start : end
		} else { // Move one step to the left/right.
			target = stepPosition(draft, selection.focus, left, options.allowPower, extend)
		}
		edit = { draft, selection: { anchor: extend ? selection.anchor : target, focus: target } }
	} else if (key === 'Backspace' || key === 'Delete') {
		// On backspace/delete, remove the respective contents.
		if (!collapsed) {
			// On a selection, remove it.
			edit = replaceSelection(draft, start, end, '')
		} else if ((key === 'Backspace' && part === 'power' && offset === 0) || (key === 'Delete' && part === 'number' && offset === draft.number.length && draft.power)) {
			// When the user tries to remove "*10" then remove the entire power.
			edit = { draft: { ...draft, power: '' }, selection: caretAt('number', draft.number.length) }
		} else {
			// Remove a single character.
			const from = key === 'Backspace' ? Math.max(0, offset - 1) : offset
			const to = key === 'Delete' ? Math.min(draft[part].length, offset + 1) : offset
			edit = replaceSelection(draft, { part, offset: from }, { part, offset: to }, '')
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
		// Remove a potential selection and put the decimal separator at the given location.
		if (start.part === 'number') {
			const removed = replaceSelection(draft, start, end, '')
			const number = removed.draft.number
			const decimal = number.indexOf('.')
			const insertion = Math.max(number.startsWith('-') ? 1 : 0, start.offset - Number(decimal >= 0 && decimal < start.offset))
			const withoutDecimal = number.replace('.', '')
			edit = replaceSelection({ ...removed.draft, number: withoutDecimal }, { part: 'number', offset: insertion }, { part: 'number', offset: insertion }, '.')
		}
	} else if (/^\d$/.test(key)) {
		// On number keys, add them to the respective part.
		edit = replaceSelection(draft, start, end, key)
	}

	return edit ? preserveEditorState(state, edit) : state
}

// Keep the draft reference for selection-only changes and the whole state for no-ops.
function preserveEditorState(previous: EditorState, next: EditorState): EditorState {
	if (next.draft.number !== previous.draft.number || next.draft.power !== previous.draft.power) return next
	if (sameSelection(next.selection, previous.selection)) return previous
	return { draft: previous.draft, selection: next.selection }
}

// Given a EditorDraft and a EditorPosition, move the position to the left/right by one character, taking into account part ends.
function stepPosition(draft: EditorDraft, { part, offset }: EditorPosition, left: boolean, allowPower: boolean, extend: boolean): EditorPosition {
	// If we're at the start of the power, move to the number. Note: the rules for extending selections are different, as they instantly include the first character.
	if (left && part === 'power') {
		if (offset === 0) return { part: 'number', offset: Math.max(0, draft.number.length - Number(extend)) }
		if (extend && offset === 1) return { part: 'number', offset: draft.number.length }
	}

	// If there is a power, and we're at the end of the number, go to the power.
	if (!left && allowPower && part === 'number' && offset === draft.number.length && draft.power) return { part: 'power', offset: extend ? 1 : 0 }

	// Move within the current part.
	return { part, offset: Math.max(0, Math.min(draft[part].length, offset + (left ? -1 : 1))) }
}

// Replace the given selection by the given text.
function replaceSelection(draft: EditorDraft, start: EditorPosition, end: EditorPosition, text: string): EditorState {
	// When removing contents across parts, put the new text in the number and the caret at its end.
	const { part } = start
	if (part !== end.part) {
		return {
			draft: { number: draft.number.slice(0, start.offset) + text, power: draft.power.slice(end.offset) },
			selection: caretAt('number', start.offset + text.length),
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

// Apply pasting of text.
export function pastePrecisionNumber(state: EditorState, text: string, options: EditingOptions): EditorState | undefined {
	const { draft, selection } = state
	const [start, end] = orderedSelection(selection)

	// Prepare the pasted text.
	const [number, power, ...extra] = text.trim().replaceAll('−', '-').replaceAll(',', '.').split(/\s*(?:[eE]|[·⋅×*]\s*10\^?)\s*/)
	if (!number || extra.length) return undefined

	// If the paste has a power, check if it's allowed and if we have selected the full contents. If so, apply it.
	if (power !== undefined) {
		if (!options.allowPower || !numberPattern.test(number) || !powerPattern.test(power) || (options.positive && number.startsWith('-'))) return undefined
		const allSelected = start.part === 'number' && start.offset === 0 && end.offset === draft[end.part].length && (end.part === 'power' || !draft.power)
		if (!allSelected) return undefined
		return preserveEditorState(state, { draft: { number, power }, selection: caretAt('power', power.length) })
	}

	// If the pasted text has no power, it's probably a plain number. If so, try to add it in the current part.
	if (!(start.part === 'number' ? numberPattern : powerPattern).test(number)) return undefined
	const edit = replaceSelection(draft, start, end, number)
	if (options.positive && edit.draft.number.startsWith('-')) return undefined
	if (edit.draft.number && !/^-?\d*\.?\d*$/.test(edit.draft.number)) return undefined
	if (!/^-?\d*$/.test(edit.draft.power)) return undefined
	return preserveEditorState(state, edit)
}
