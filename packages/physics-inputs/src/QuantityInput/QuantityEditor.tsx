import { type ClipboardEvent, type MouseEvent, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { type InputHistoryEditKind, useDisplayOnlyCopy, useVirtualKeyboard, useVirtualKeyboardTarget } from '@step-wise/input-components'

import { type EditingOptions, hasExponent } from '../PrecisionNumberInput/editing.ts'
import { PrecisionNumberExpression, precisionNumberSelectionStyles } from '../PrecisionNumberInput/PrecisionNumberExpression.tsx'
import { PrecisionNumberKeyboard } from '../PrecisionNumberInput/PrecisionNumberKeyboard.tsx'
import { getEmptyDenominatorStart, getUnitSelectionStart } from '../UnitInput/editing.ts'
import { unitMessages } from '../UnitInput/fieldDefinition.tsx'
import { getVerticalOffset } from '../UnitInput/selection.ts'
import { UnitExpression } from '../UnitInput/UnitExpression.tsx'
import { UnitKeyboard } from '../UnitInput/UnitKeyboard.tsx'

import { createEditorKeyDownHandler } from '../editorKeyDown.ts'
import { physicsEditorStyles } from '../editorStyles.ts'
import { useEditorBeforeInput } from '../useEditorBeforeInput.ts'
import { useEditorSelectionChange } from '../useEditorSelectionChange.ts'
import { getUnitKeyEditKind, usePhysicsEditorHistory } from '../usePhysicsEditorHistory.ts'

import { type EditorState, type Position, type QuantityDraft, type Selection, boundSelection, caretAt, cleanQuantitySelection, copyQuantitySelection, deleteQuantitySelection, editQuantity, pasteQuantity, precisionEnd, sameSelection } from './editing.ts'
import { quantityMessages } from './fieldDefinition.tsx'
import { readEditorSelection, restoreEditorSelection } from './selection.ts'

type EditorProps = EditingOptions & {
	draft: QuantityDraft
	setDraft: (draft: QuantityDraft) => void
	placeholder: string
	ariaLabel?: string
	labelId?: string
	invalid: boolean
	validating: boolean
	describedBy?: string
	readOnly: boolean
	displayOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
}

const start: Position = { part: 'number', offset: 0 }

export function QuantityEditor({ draft, setDraft, placeholder, ariaLabel, labelId, invalid, validating, describedBy, readOnly, displayOnly, disabled, onRejectedPaste, positive, allowPower }: EditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const numberRef = useRef<HTMLSpanElement>(null)
	const unitRef = useRef<HTMLSpanElement>(null)
	const pendingSelection = useRef<Selection>(undefined)

	// Internally track the selection and focus.
	const [selection, setSelection] = useState(() => caretAt(start))
	const [isFocused, setFocused] = useState(false)
	const focused = !displayOnly && isFocused
	const currentSelection = useMemo(() => boundSelection(draft, selection), [draft, selection])
	const { anchor, focus } = currentSelection
	const unitSelection = focused && (anchor.part === 'unit' || focus.part === 'unit') ? {
		anchor: anchor.part === 'unit' ? anchor.offset : getUnitSelectionStart(draft.unit),
		focus: focus.part === 'unit' ? focus.offset : getUnitSelectionStart(draft.unit),
	} : undefined

	// Process the given options and properties.
	const editable = !readOnly && !displayOnly && !disabled
	const options = { positive, allowPower }
	const empty = !draft.value.number && !draft.value.power && !draft.unit
	const showPower = !!draft.value.power || (allowPower && focused && hasExponent(draft.value.power, currentSelection))
	const showUnit = !!draft.unit || unitSelection !== undefined

	// Retrieve the current state of the field: the draft and its selection.
	const currentState = (): EditorState => ({ draft, selection: pendingSelection.current ?? readSelection() ?? currentSelection })

	// Apply a new version of the editor state.
	const applyEdit = (state: EditorState, next: EditorState, kind?: InputHistoryEditKind) => {
		if (next === state) return
		if (kind === 'typing' && state.selection.focus.part !== 'unit' && next.selection.focus.part === 'unit') history.breakGroup()
		history.recordEdit(state, next, kind)
		history.applySnapshot(next)
	}

	// Read in the selection from the input field.
	const readSelection = () => {
		const editor = editorRef.current
		const number = numberRef.current
		const unit = unitRef.current
		return editor && number ? readEditorSelection(editor, number, unit, draft) : undefined
	}

	// Apply a given selection, both in the browser and in the React state.
	const applySelection = (next: Selection) => {
		pendingSelection.current = next
		setSelection(next)
	}

	// Apply a selection while also running a clean-up of the quantity.
	const moveSelection = (next: Selection) => {
		const state = currentState()
		const selected = { draft, selection: next }
		applyEdit(state, editable ? cleanQuantitySelection(selected) : selected)
	}

	// Connect to the history hook.
	const history = usePhysicsEditorHistory(draft, setDraft, applySelection, sameSelection)

	// Keep the browser as the source of pointer selection and track its state.
	useEditorSelectionChange(editorRef, pendingSelection, () => {
		const read = readSelection()
		if (!read) return
		if (!sameSelection(currentSelection, read)) history.breakGroup()
		const state = { draft, selection: read }
		const next = editable ? cleanQuantitySelection(state) : state
		setSelection(previous => sameSelection(previous, next.selection) ? previous : next.selection)
		if (next.draft !== draft) {
			pendingSelection.current = next.selection
			history.writeDraft(next.draft)
		}
	})

	// Restore the logical selection when a controlled edit changes the rendered spans.
	useLayoutEffect(() => {
		const next = pendingSelection.current
		if (numberRef.current && next && restoreEditorSelection(numberRef.current, unitRef.current, boundSelection(draft, next))) pendingSelection.current = undefined
	})

	// Apply a key press.
	const pressKey = (key: string, { extend = false, restoreFocus = false } = {}) => {
		const state = currentState()
		const position = state.selection.focus
		const verticalOffset = position.part === 'unit' && unitRef.current && (key === 'ArrowUp' || key === 'ArrowDown') ? getVerticalOffset(unitRef.current, position.offset, draft.unit.indexOf('/')) : undefined
		if (restoreFocus) editorRef.current?.focus()
		const next = cleanQuantitySelection(editQuantity(state, key, options, extend, verticalOffset))
		const hadExponent = hasExponent(state.draft.value.power, state.selection)
		const hasNextExponent = hasExponent(next.draft.value.power, next.selection)
		const powerChanged = hadExponent !== hasNextExponent
		const collapsed = sameSelection(state.selection, caretAt(position))
		const enteringUnitPower = key === '^' && position.part === 'unit' && next.selection.focus.part === 'unit'
		const kind = state.draft !== next.draft || (powerChanged && hasNextExponent) || enteringUnitPower ? getUnitKeyEditKind(key, !collapsed, state.draft.unit, next.draft.unit, powerChanged) : undefined
		applyEdit(state, next, kind)
	}

	// Copy the contents to the clipboard.
	const copySelection = (event: ClipboardEvent<HTMLDivElement>) => {
		const state = currentState()
		const text = copyQuantitySelection(state)
		if (!text) return undefined
		event.preventDefault()
		event.clipboardData.setData('text/plain', text)
		return state
	}

	// Apply a paste to the input field.
	const paste = (text: string) => {
		const state = currentState()
		const next = pasteQuantity(state, text, options)
		if (next) applyEdit(state, next, state.draft !== next.draft ? 'atomic' : undefined)
		else onRejectedPaste()
	}

	// Fix cursor positioning after clicking on a decoration element.
	const onUnitDecorationClick = (event: MouseEvent, offset: number, nextOffset = offset) => {
		if (!editable || !event.currentTarget.ownerDocument.getSelection()?.isCollapsed) return
		const { left, width } = event.currentTarget.getBoundingClientRect()
		moveSelection(caretAt({ part: 'unit', offset: event.clientX < left + width / 2 ? offset : nextOffset }))
	}

	// Route browser text editing through the same rules used by physical and virtual keys.
	useEditorBeforeInput(editorRef, editable, pressKey, {
		handleHistory: history.handleBeforeInput,
		insertText: text => {
			if (text.length === 1) pressKey(text)
			else paste(text)
		},
	})

	// Set up the virtual keyboard for this input field.
	const panel = useVirtualKeyboard()
	const numberLabel = useTextTranslation({ ...quantityMessages, id: 'numberKeyboard', source: 'Number' })
	const unitLabel = useTextTranslation({ ...unitMessages, id: 'unitKeyboard', source: 'Units' })
	const alphabetLabel = useTextTranslation({ ...unitMessages, id: 'alphabetKeyboard', source: 'Letters' })
	const tabs = useMemo(() => {
		const state = { draft, selection: currentSelection }
		const isKeyDisabled = (key: string) => editQuantity(state, key, { positive, allowPower }) === state
		return [
			{ id: 'number', label: numberLabel, icon: '12,3', layout: <PrecisionNumberKeyboard positive={positive} allowPower={allowPower} isKeyDisabled={isKeyDisabled} /> },
			{ id: 'unit', label: unitLabel, icon: 'kg/s', layout: <UnitKeyboard isKeyDisabled={isKeyDisabled} /> },
			{ id: 'letters', label: alphabetLabel, icon: 'abc', layout: <UnitKeyboard alphabetic isKeyDisabled={isKeyDisabled} /> },
		]
	}, [draft, currentSelection, positive, allowPower, numberLabel, unitLabel, alphabetLabel])
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({
		tabs,
		onKeyPress: key => pressKey(key, { restoreFocus: true }),
		onFocusLeave: () => {
			history.breakGroup()
			setFocused(false)
			const numeratorEnd = getEmptyDenominatorStart(draft.unit)
			if (editable && numeratorEnd >= 0) {
				const next = cleanQuantitySelection({ draft, selection: caretAt({ part: 'unit', offset: numeratorEnd }) })
				pendingSelection.current = undefined
				setSelection(next.draft.unit ? next.selection : caretAt(precisionEnd(next.draft)))
				history.writeDraft(next.draft)
			} else if (empty || (!draft.value.power && (anchor.part === 'power' || focus.part === 'power'))) {
				pendingSelection.current = undefined
				setSelection(caretAt(precisionEnd(draft)))
			}
		},
		disabled: !editable,
	})

	// Open up the right keyboard tab when the cursor switches between parts.
	const syncTab = useEffectEvent((inUnit: boolean) => {
		if (panel.anchor !== editorRef.current || !panel.isOpen) return
		if (inUnit && panel.activeTabId === 'number') panel.selectTab('unit')
		if (!inUnit && panel.activeTabId !== 'number') panel.selectTab('number')
	})
	const inUnit = focus.part === 'unit'
	useEffect(() => { syncTab(inUnit) }, [inUnit])

	// Handle physical keys and browser shortcuts.
	const editorKeys = /^(?:Arrow(?:Left|Right|Up|Down)|Home|End|Backspace|Delete|[\p{L}°∘%0-9.,^*/ ·×-])$/u
	const onKeyDown = createEditorKeyDownHandler({
		editable, handleHistory: history.handleKeyDown, pressKey,
		acceptsKey: key => editorKeys.test(key),
		selectAll: () => {
			const end: Position = draft.unit ? { part: 'unit', offset: draft.unit.length } : precisionEnd(draft, showPower)
			moveSelection({ anchor: start, focus: end })
		},
	})

	// Listen to copying even when on display-only.
	useDisplayOnlyCopy(editorRef, displayOnly, () => {
		const selection = readSelection()
		if (selection) return copyQuantitySelection({ draft, selection })
	})

	// Render the editor.
	return <Box ref={editorRef} role="textbox" tabIndex={displayOnly || disabled ? -1 : 0} contentEditable={editable}
		suppressContentEditableWarning inputMode="none" spellCheck={false} dir="ltr"
		aria-label={ariaLabel} aria-labelledby={labelId} aria-placeholder={displayOnly ? undefined : placeholder} aria-invalid={invalid || undefined}
		aria-busy={validating || undefined}
		aria-describedby={describedBy} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined}
		data-placeholder={!displayOnly && empty && !showPower && !showUnit ? placeholder : undefined}
		onFocus={event => {
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={keyboard.onBlur}
		onClick={event => {
			const unit = unitRef.current
			if (editable && !draft.unit && unit && event.clientX > unit.getBoundingClientRect().right &&
				event.currentTarget.ownerDocument.getSelection()?.isCollapsed) {
				moveSelection(caretAt(precisionEnd(draft, showPower)))
			}
		}}
		onKeyDown={onKeyDown}
		onCopy={event => {
			if (!event.defaultPrevented && !displayOnly) copySelection(event)
		}}
		onCut={event => {
			const state = editable ? copySelection(event) : undefined
			event.preventDefault()
			if (!state) return
			const next = deleteQuantitySelection(state, options)
			applyEdit(state, next, state.draft !== next.draft ? 'atomic' : undefined)
		}}
		onPaste={event => {
			event.preventDefault()
			if (editable) paste(event.clipboardData.getData('text/plain'))
		}}
		sx={{
			...physicsEditorStyles(disabled, focused, !!labelId),
			...(displayOnly && { caretColor: 'transparent', userSelect: 'text' }),
			...precisionNumberSelectionStyles(displayOnly),
			'& [data-unit-empty]::selection': { backgroundColor: 'transparent', color: 'inherit' },
			...(!displayOnly && { '& [data-unit-decoration]::selection': { backgroundColor: 'transparent', color: 'inherit' } }),
		}}>
		<span ref={numberRef}><PrecisionNumberExpression draft={draft.value} showPower={showPower} separatorSelected={focused && showPower && (anchor.part === 'number') !== (focus.part === 'number')} onSeparatorClick={position => { if (editable && allowPower) moveSelection(caretAt(position)) }} /></span>
		{showUnit && <Box component="span" ref={unitRef} sx={{
			ml: '0.3em',
			...(!draft.unit && { display: 'inline-block', minWidth: '0.3em' }),
			'&:has([data-unit-fraction])': { display: 'inline-block', verticalAlign: 'middle' },
		}}>
			<UnitExpression draft={draft.unit} selection={unitSelection} onDecorationClick={onUnitDecorationClick} leadingCaretAnchor />
		</Box>}
	</Box>
}
