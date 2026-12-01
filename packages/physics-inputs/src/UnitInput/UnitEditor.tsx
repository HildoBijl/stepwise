import { type ClipboardEvent, type KeyboardEvent, type MouseEvent, useLayoutEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { type InputHistoryEditKind, useVirtualKeyboardTarget } from '@step-wise/input-components'

import { physicsEditorStyles } from '../editorStyles.ts'
import { useEditorBeforeInput } from '../useEditorBeforeInput.ts'
import { getUnitKeyEditKind, usePhysicsEditorHistory } from '../usePhysicsEditorHistory.ts'

import { type EditorState, type Selection, caretAt, deleteUnitSelection, editUnit, getEmptyDenominatorStart, getUnitSelectionStart, unitSymbolPattern, updateUnitSelection } from './editing.ts'
import { copyUnitSelection, pasteUnit } from './clipboard.ts'
import { readEditorSelection, restoreEditorSelection, getVerticalOffset } from './selection.ts'
import { unitMessages } from './fieldDefinition.tsx'
import { UnitExpression } from './UnitExpression.tsx'
import { UnitKeyboard } from './UnitKeyboard.tsx'

type UnitEditorProps = {
	draft: string
	setDraft: (draft: string) => void
	placeholder: string
	ariaLabel: string | undefined
	labelId: string | undefined
	invalid: boolean
	validating: boolean
	describedBy: string | undefined
	readOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
}

const editorKeys = /^(?:Arrow(?:Left|Right|Up|Down)|Home|End|Backspace|Delete|[0-9^*/ ·×-])$/
const sameSelection = (first: Selection, second: Selection) => first.anchor === second.anchor && first.focus === second.focus

// Render the editor through which the unit can be adjusted.
export function UnitEditor({ draft, setDraft, placeholder, ariaLabel, labelId, invalid, validating, describedBy, readOnly, disabled, onRejectedPaste }: UnitEditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const pendingSelection = useRef<Selection>(undefined)

	// Internally track the selection and focus.
	const [selection, setSelection] = useState(() => caretAt(0))
	const [focused, setFocused] = useState(false)

	// Process the given options and properties.
	const editable = !readOnly && !disabled
	const hasUnitContent = draft !== '' && draft !== '^'
	const slash = draft.indexOf('/')
	const bound = ({ anchor, focus }: Selection) => {
		const first = anchor === focus ? 0 : getUnitSelectionStart(draft)
		return { anchor: Math.max(first, Math.min(anchor, draft.length)), focus: Math.max(first, Math.min(focus, draft.length)) }
	}

	// Restore the logical selection when a controlled edit changes the rendered spans.
	useLayoutEffect(() => {
		if (editorRef.current && pendingSelection.current && restoreEditorSelection(editorRef.current, bound(pendingSelection.current))) pendingSelection.current = undefined
	})

	// Retrieve the current state of the field: the draft and its selection.
	const currentState = (): EditorState => {
		const browserSelection = editorRef.current && readEditorSelection(editorRef.current)
		return { draft, selection: bound(pendingSelection.current ?? browserSelection ?? selection) }
	}

	// Apply a given selection, both in the browser and in the React state.
	const select = (next: Selection) => {
		pendingSelection.current = next
		setSelection(next)
	}

	// Connect to the history hook.
	const applySnapshot = (next: EditorState) => {
		select(next.selection)
		if (next.draft !== draft) history.writeDraft(next.draft)
	}
	const history = usePhysicsEditorHistory(draft, setDraft, applySnapshot, sameSelection)

	// Keep the browser as the source of pointer selection and track its state.
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const sync = () => {
			if (pendingSelection.current || editor.ownerDocument.activeElement !== editor) return
			const next = readEditorSelection(editor)
			if (!next) return
			if (!sameSelection(selection, next)) history.breakGroup()
			const updated = editable ? updateUnitSelection({ draft, selection: next }, next) : { draft, selection: next }
			if (updated.draft !== draft) pendingSelection.current = updated.selection
			setSelection(current => sameSelection(current, updated.selection) ? current : updated.selection)
			if (updated.draft !== draft) history.writeDraft(updated.draft)
		}
		editor.ownerDocument.addEventListener('selectionchange', sync)
		return () => editor.ownerDocument.removeEventListener('selectionchange', sync)
	}, [draft, editable, selection, history.breakGroup, history.writeDraft])

	// Apply a selection while also running a clean-up of the unit.
	const moveSelection = (next: Selection) => {
		const state = currentState()
		const updated = editable ? updateUnitSelection(state, next) : { draft, selection: next }
		history.recordEdit(state, updated)
		applySnapshot(updated)
	}

	// Apply a new version of the editor state.
	const applyEdit = (state: EditorState, next: EditorState, kind?: InputHistoryEditKind) => {
		if (!editable || next === state) return
		history.recordEdit(state, next, kind)
		applySnapshot(next)
	}

	// Apply a key press.
	const pressKey = (key: string, { extend = false, restoreFocus = false } = {}) => {
		const state = currentState()
		const editor = editorRef.current
		const verticalOffset = editor && (key === 'ArrowUp' || key === 'ArrowDown') ? getVerticalOffset(editor, state.selection.focus, slash) : undefined
		if (restoreFocus) editor?.focus()
		const next = editUnit(state, key, { extend, verticalOffset })
		const kind = state.draft !== next.draft || key === '^' ? getUnitKeyEditKind(key, state.selection.anchor !== state.selection.focus, state.draft, next.draft) : undefined
		applyEdit(state, next, kind)
	}

	// Copy the contents to the clipboard.
	const copySelection = (event: ClipboardEvent<HTMLDivElement>) => {
		const state = currentState()
		const copied = copyUnitSelection(state)
		if (!copied) return
		event.preventDefault()
		event.clipboardData.setData('text/plain', copied)
	}

	// Fix cursor positioning after clicking on a decoration element.
	const onDecorationClick = (event: MouseEvent, offset: number, nextOffset = offset) => {
		if (!editable || !event.currentTarget.ownerDocument.getSelection()?.isCollapsed) return
		const { left, width } = event.currentTarget.getBoundingClientRect()
		moveSelection(caretAt(event.clientX < left + width / 2 ? offset : nextOffset))
	}

	// Route browser text editing through the same rules used by physical and virtual keys.
	useEditorBeforeInput(editorRef, editable, pressKey, { handleHistory: history.handleBeforeInput })

	// Set up the virtual keyboard for this input field.
	const keypadLabel = useTextTranslation({ ...unitMessages, id: 'unitKeyboard', source: 'Units' })
	const alphabetLabel = useTextTranslation({ ...unitMessages, id: 'alphabetKeyboard', source: 'Letters' })
	const keyboardState = { draft, selection: bound(selection) }
	const isKeyDisabled = (key: string) => editUnit(keyboardState, key) === keyboardState
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({
		tabs: [
			{ id: 'unit', label: keypadLabel, icon: 'kg/s', layout: <UnitKeyboard isKeyDisabled={isKeyDisabled} /> },
			{ id: 'letters', label: alphabetLabel, icon: 'abc', layout: <UnitKeyboard alphabetic isKeyDisabled={isKeyDisabled} /> },
		],
		onKeyPress: key => pressKey(key, { restoreFocus: true }),
		onFocusLeave: () => {
			history.breakGroup()
			setFocused(false)
			const numeratorEnd = getEmptyDenominatorStart(draft)
			if (!editable || numeratorEnd < 0) return
			const next = updateUnitSelection({ draft, selection }, caretAt(numeratorEnd))
			pendingSelection.current = undefined
			setSelection(next.selection)
			history.writeDraft(next.draft)
		},
		disabled: !editable,
	})

	// Deal with other special key presses.
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const { key } = event

		// Let the history hook handle undo/redo and other special keys.
		if (editable && history.handleKeyDown(event)) return

		// Ctrl+a selects all.
		if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
			event.preventDefault()
			moveSelection({ anchor: getUnitSelectionStart(draft), focus: draft.length })
			return
		}

		// Other special keys are ignored.
		if (!editable || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return

		// Enters try to submit the form.
		if (key === 'Enter') {
			event.preventDefault()
			event.currentTarget.closest('form')?.requestSubmit()
			return
		}

		// Other keys might still be applied.
		if (editorKeys.test(key) || unitSymbolPattern.test(key) && key.length === 1) {
			event.preventDefault()
			pressKey(key, { extend: event.shiftKey })
		}
	}

	// Render the editor.
	return <Box
		ref={editorRef}
		role="textbox"
		tabIndex={disabled ? -1 : 0}
		contentEditable={editable}
		suppressContentEditableWarning inputMode="none" spellCheck={false} dir="ltr"
		aria-label={ariaLabel} aria-labelledby={labelId} aria-placeholder={placeholder} aria-invalid={invalid || undefined}
		aria-busy={validating || undefined}
		aria-describedby={describedBy} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined}
		data-placeholder={!hasUnitContent && (!focused || !draft) ? placeholder : undefined}
		onFocus={event => {
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={keyboard.onBlur}
		onKeyDown={onKeyDown}
		onCopy={copySelection}
		onCut={event => {
			event.preventDefault()
			if (!editable) return
			const state = currentState()
			const next = deleteUnitSelection(state)
			if (next === state) return
			copySelection(event)
			applyEdit(state, next, state.draft !== next.draft ? 'atomic' : undefined)
		}}
		onPaste={event => {
			event.preventDefault()
			if (!editable) return
			const state = currentState()
			const next = pasteUnit(state, event.clipboardData.getData('text/plain'))
			if (next) applyEdit(state, next, state.draft !== next.draft ? 'atomic' : undefined)
			else onRejectedPaste()
		}}
		sx={{
			...physicsEditorStyles(disabled, focused, !!labelId),
			'& :is([data-unit-decoration], [data-unit-empty])::selection': { backgroundColor: 'transparent', color: 'inherit' },
		}}>
		<UnitExpression draft={draft} selection={focused ? bound(selection) : undefined} onDecorationClick={onDecorationClick} />
	</Box>
}
