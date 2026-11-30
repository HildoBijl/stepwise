import { type EditingOptions, type EditorDraft as PrecisionDraft, type EditorPosition as PrecisionPosition, type EditorState as PrecisionState, clampSelection, copyPrecisionNumber, editPrecisionNumber, exponentKey, pastePrecisionNumber, samePosition } from '../PrecisionNumberInput/editing.ts'
import { copyUnitSelection, pasteUnit } from '../UnitInput/clipboard.ts'
import { type EditorState as UnitState, deleteUnitSelection, editUnit, getUnitSelectionStart, unitSymbolPattern, updateUnitSelection } from '../UnitInput/editing.ts'

export type QuantityDraft = { value: PrecisionDraft, unit: string }
export type Position = PrecisionPosition | { part: 'unit', offset: number }
export type Selection = { anchor: Position, focus: Position }
export type EditorState = { draft: QuantityDraft, selection: Selection }

export const caretAt = (position: Position): Selection => ({ anchor: position, focus: position })
export const sameSelection = (first: Selection, second: Selection): boolean => samePoint(first.anchor, second.anchor) && samePoint(first.focus, second.focus)
const samePoint = (first: Position, second: Position) => first.part === second.part && first.offset === second.offset
const partOrder = { number: 0, power: 1, unit: 2 }
const unitPosition = (offset: number): Position => ({ part: 'unit', offset })

function ordered({ anchor, focus }: Selection): [Position, Position] {
	return (partOrder[anchor.part] - partOrder[focus.part] || anchor.offset - focus.offset) <= 0 ? [anchor, focus] : [focus, anchor]
}

export function precisionEnd(draft: QuantityDraft, includePower = false): PrecisionPosition {
	return draft.value.power || includePower ? { part: 'power', offset: draft.value.power.length } : { part: 'number', offset: draft.value.number.length }
}

export function boundSelection(draft: QuantityDraft, selection: Selection): Selection {
	const collapsed = samePoint(selection.anchor, selection.focus)
	const bound = (position: Position): Position => position.part === 'unit'
		? unitPosition(Math.min(draft.unit.length, Math.max(collapsed ? 0 : getUnitSelectionStart(draft.unit), position.offset)))
		: clampSelection(draft.value, { anchor: position, focus: position }).focus
	return { anchor: bound(selection.anchor), focus: bound(selection.focus) }
}

function update(state: EditorState, selection: Selection, value = state.draft.value, unit = state.draft.unit): EditorState {
	const draft = value === state.draft.value && unit === state.draft.unit ? state.draft : { value, unit }
	return draft === state.draft && sameSelection(state.selection, selection) ? state : { draft, selection }
}

// Split an ordered whole-field selection into ranges in the standalone editors.
function localRanges({ draft, selection }: EditorState) {
	const [start, end] = ordered(selection)
	const value: PrecisionState | undefined = start.part === 'unit' ? undefined : {
		draft: draft.value,
		selection: { anchor: start, focus: end.part === 'unit' ? precisionEnd(draft, start.part === 'power') : end },
	}
	const unit: UnitState | undefined = end.part !== 'unit' ? undefined : {
		draft: draft.unit,
		selection: { anchor: start.part === 'unit' ? start.offset : getUnitSelectionStart(draft.unit), focus: end.offset },
	}
	return { value, unit }
}

function selectionCollapsed({ selection }: EditorState): boolean {
	return samePoint(selection.anchor, selection.focus)
}

export function deleteQuantitySelection(state: EditorState, options: EditingOptions): EditorState {
	if (selectionCollapsed(state)) return state
	const { value, unit } = localRanges(state)
	const numberEdit = value && !samePosition(value.selection.anchor, value.selection.focus)
		? editPrecisionNumber(value, 'Delete', options) : value
	const unitEdit = unit && deleteUnitSelection(unit)
	const caret = numberEdit?.selection.focus ?? unitPosition(unitEdit?.selection.focus ?? 0)
	return update(state, caretAt(caret), numberEdit?.draft, unitEdit?.draft)
}

export function copyQuantitySelection(state: EditorState): string {
	if (selectionCollapsed(state)) return ''
	const { value, unit } = localRanges(state)
	return [value && copyPrecisionNumber(value), unit && copyUnitSelection(unit)].filter(Boolean).join(' ')
}

export function editQuantity(state: EditorState, key: string, options: EditingOptions, extend = false, verticalOffset?: number): EditorState {
	const { draft, selection: { anchor, focus } } = state
	const crossRegion = (anchor.part === 'unit') !== (focus.part === 'unit')
	const collapsed = selectionCollapsed(state)
	const left = key === 'ArrowLeft'
	const right = key === 'ArrowRight'
	const navigation = left || right || key === 'Home' || key === 'End' || key === 'ArrowUp' || key === 'ArrowDown'
	const deleting = key === 'Backspace' || key === 'Delete'
	if (crossRegion && !extend && (left || right)) return update(state, caretAt(ordered(state.selection)[left ? 0 : 1]))
	if (crossRegion && !navigation) {
		const atCaret = deleteQuantitySelection(state, options)
		if (deleting) return atCaret
		const inserted = editQuantity(atCaret, key, options)
		return inserted === atCaret ? state : inserted
	}

	const lastNumber = precisionEnd(draft, focus.part === 'power' || anchor.part === 'power')
	const move = (position: Position) => update(state, { anchor: extend ? anchor : position, focus: position })
	const enterUnit = () => move(unitPosition(extend ? getUnitSelectionStart(draft.unit) : 0))
	if (focus.part === 'unit') {
		if (key === 'TenPower') return state
		if (key === 'Home' && focus.offset === (extend ? getUnitSelectionStart(draft.unit) : 0)) return move({ part: 'number', offset: 0 })
		if (focus.offset <= 0 && (left || key === 'Backspace') && (collapsed || extend)) {
			if (extend && focus.offset === 0 && draft.unit.startsWith('/')) return enterUnit()
			return move(lastNumber)
		}
		const localAnchor = anchor.part === 'unit' ? anchor.offset : getUnitSelectionStart(draft.unit)
		const edited = editUnit({ draft: draft.unit, selection: { anchor: localAnchor, focus: focus.offset } }, key, { extend, verticalOffset })
		return update(state, { anchor: extend && crossRegion ? anchor : unitPosition(edited.selection.anchor), focus: unitPosition(edited.selection.focus) }, undefined, edited.draft)
	}

	if (key === 'End' && samePoint(focus, lastNumber) && draft.unit) return move(unitPosition(draft.unit.length))
	if (samePoint(focus, lastNumber) && (right || (key === 'Delete' && draft.unit)) && (collapsed || extend)) return enterUnit()
	if (key === ' ') return enterUnit()
	if (!navigation && !deleting && !exponentKey.test(key) && (key === '/' || unitSymbolPattern.test(key))) return editQuantity(enterUnit(), key, options)
	const edited = editPrecisionNumber({ draft: draft.value, selection: { anchor: anchor.part === 'unit' ? lastNumber : anchor, focus } }, key, options, extend)
	return update(state, { anchor: extend && crossRegion ? anchor : edited.selection.anchor, focus: edited.selection.focus }, edited.draft)
}

// Match a numeric prefix before looking for the unit, including spaces within scientific notation.
const quantityClipboard = /^(?=[-−.,\d·⋅×*])((?:[-−]?(?:\d+(?:[.,]\d*)?|[.,]\d+))?(?:\s*(?:[eE]|[·⋅×*]\s*10\^?)\s*[-−]?\d*)?)\s*([\p{L}°∘%/].*)$/u
const unitClipboard = /^[\p{L}°∘%/^*]/u

export function pasteQuantity(state: EditorState, clipboard: string, options: EditingOptions): EditorState | undefined {
	const text = clipboard.trim()
	if (!text) return undefined
	const { value, unit } = localRanges(state)
	if (!value) {
		const edited = unit && pasteUnit(unit, text)
		return edited && update(state, caretAt(unitPosition(edited.selection.focus)), undefined, edited.draft)
	}

	const numberOnly = pastePrecisionNumber(value, text, options)
	if (numberOnly) return update(state, numberOnly.selection, numberOnly.draft, unit && deleteUnitSelection(unit).draft)

	const combined = text.match(quantityClipboard)
	if (!combined && !unitClipboard.test(text)) return undefined
	const numberEdit = combined ? pastePrecisionNumber(value, combined[1], options) : samePosition(value.selection.anchor, value.selection.focus) ? value : editPrecisionNumber(value, 'Delete', options)
	if (!numberEdit) return undefined
	const unitEdit = pasteUnit(unit ?? { draft: state.draft.unit, selection: { anchor: 0, focus: 0 } }, combined?.[2] ?? text)
	if (unitEdit) return update(state, caretAt(unitPosition(unitEdit.selection.focus)), numberEdit.draft, unitEdit.draft)
}

export function cleanQuantitySelection(state: EditorState): EditorState {
	const { selection: { anchor, focus } } = state
	const localAnchor = anchor.part === 'unit' ? anchor.offset : focus.part === 'unit' ? getUnitSelectionStart(state.draft.unit) : 0
	const localFocus = focus.part === 'unit' ? focus.offset : anchor.part === 'unit' ? getUnitSelectionStart(state.draft.unit) : 0
	const selection = { anchor: localAnchor, focus: localFocus }
	const unit = updateUnitSelection({ draft: state.draft.unit, selection }, selection)
	return update(state, {
		anchor: anchor.part === 'unit' ? unitPosition(unit.selection.anchor) : anchor,
		focus: focus.part === 'unit' ? unitPosition(unit.selection.focus) : focus,
	}, undefined, unit.draft)
}
