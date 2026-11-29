import { type ClipboardEvent, type KeyboardEvent, type MouseEvent, useLayoutEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { useVirtualKeyboardTarget } from '@step-wise/input-components'

import { type UnitDraft, draftText } from './draft.ts'
import { type EditorState, type Selection, caretAt, deleteUnitSelection, editUnit, getUnitSelectionStart, unitSymbolPattern, updateUnitSelection } from './editing.ts'
import { copyUnitSelection, pasteUnit } from './clipboard.ts'
import { readEditorSelection, restoreEditorSelection, getVerticalOffset } from './selection.ts'
import { unitMessages } from './fieldDefinition.tsx'
import { UnitExpression } from './UnitExpression.tsx'
import { UnitKeyboard } from './UnitKeyboard.tsx'

type UnitEditorProps = {
	draft: UnitDraft
	setDraft: (draft: UnitDraft) => void
	placeholder: string
	ariaLabel: string | undefined
	labelId: string | undefined
	invalid: boolean
	describedBy: string | undefined
	readOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
}

const editorKeys = /^(?:Arrow(?:Left|Right|Up|Down)|Home|End|Backspace|Delete|[0-9^*/ ·×-])$/
const sameSelection = (first: Selection, second: Selection) => first.anchor === second.anchor && first.focus === second.focus

// Render the editor through which the unit can be adjusted.
export function UnitEditor({ draft, setDraft, placeholder, ariaLabel, labelId, invalid, describedBy, readOnly, disabled, onRejectedPaste }: UnitEditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const pendingSelection = useRef<Selection>(undefined)

	// Internally track the selection and focus.
	const [selection, setSelection] = useState(() => caretAt(0))
	const [focused, setFocused] = useState(false)

	// Process the given options and properties.
	const editable = !readOnly && !disabled
	const text = draftText(draft)
	const hasUnitContent = draft.numerator.length > 1 || draft.denominator.length > 0 || draft.numerator.some(factor => factor.text || factor.power)
	const slash = text.indexOf('/')
	const bound = ({ anchor, focus }: Selection) => {
		const first = anchor === focus ? 0 : getUnitSelectionStart(text)
		return { anchor: Math.max(first, Math.min(anchor, text.length)), focus: Math.max(first, Math.min(focus, text.length)) }
	}

	// Keep the browser as the source of pointer selection and reflect it in keypad availability.
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const sync = () => {
			if (pendingSelection.current || editor.ownerDocument.activeElement !== editor) return
			const next = readEditorSelection(editor)
			if (!next) return
			const updated = editable ? updateUnitSelection({ draft, selection: next }, next) : { draft, selection: next }
			if (updated.draft !== draft) pendingSelection.current = updated.selection
			setSelection(current => sameSelection(current, updated.selection) ? current : updated.selection)
			if (updated.draft !== draft) setDraft(updated.draft)
		}
		editor.ownerDocument.addEventListener('selectionchange', sync)
		return () => editor.ownerDocument.removeEventListener('selectionchange', sync)
	}, [draft, editable, setDraft])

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

	// Apply a selection while also running a clean-up of the unit.
	const moveSelection = (next: Selection) => {
		const state = currentState()
		const updated = editable ? updateUnitSelection(state, next) : { draft, selection: next }
		select(updated.selection)
		if (updated.draft !== draft) setDraft(updated.draft)
	}

	// Apply a new version of the editor state.
	const applyEdit = (state: EditorState, next: EditorState) => {
		if (!editable || next === state) return
		select(next.selection)
		if (next.draft !== state.draft) setDraft(next.draft)
	}

	// Apply a key press.
	const pressKey = (key: string, extend = false, restoreFocus = false) => {
		const state = currentState()
		const editor = editorRef.current
		const verticalOffset = editor && (key === 'ArrowUp' || key === 'ArrowDown') ? getVerticalOffset(editor, state.selection.focus, slash) : undefined
		if (restoreFocus) editor?.focus()
		applyEdit(state, editUnit(state, key, { extend, verticalOffset }))
	}

	// Copy the contents to the clipboard.
	const copy = (event: ClipboardEvent<HTMLDivElement>) => {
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
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor || !editable) return
		const beforeInput = (event: InputEvent) => {
			event.preventDefault()
			if (event.inputType === 'deleteContentBackward') pressKey('Backspace')
			if (event.inputType === 'deleteContentForward') pressKey('Delete')
			if ((event.inputType === 'insertText' || event.inputType === 'insertReplacementText') && event.data) pressKey(event.data)
		}
		editor.addEventListener('beforeinput', beforeInput)
		return () => editor.removeEventListener('beforeinput', beforeInput)
	})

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
		onKeyPress: key => pressKey(key, false, true),
		disabled: !editable,
	})

	// Deal with other special key presses.
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const { key } = event

		// Ctrl+a selects all.
		if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
			event.preventDefault()
			moveSelection({ anchor: getUnitSelectionStart(text), focus: text.length })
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
			pressKey(key, event.shiftKey)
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
		aria-describedby={describedBy} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined}
		data-placeholder={!hasUnitContent && (!focused || !text) ? placeholder : undefined}
		onFocus={event => {
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={event => {
			setFocused(false)
			keyboard.onBlur(event)
		}}
		onKeyDown={onKeyDown}
		onCopy={copy}
		onCut={event => {
			event.preventDefault()
			if (!editable) return
			const state = currentState()
			const next = deleteUnitSelection(state)
			if (next === state) return
			copy(event)
			applyEdit(state, next)
		}}
		onPaste={event => {
			event.preventDefault()
			if (!editable) return
			const state = currentState()
			const next = pasteUnit(state, event.clipboardData.getData('text/plain'))
			if (next) applyEdit(state, next)
			else onRejectedPaste()
		}}
		sx={{
			position: 'relative',
			width: '100%',
			minWidth: 0,
			outline: 0,
			whiteSpace: 'pre',
			overflowX: 'auto',
			overflowY: 'hidden',
			scrollbarWidth: 'none',
			fontFamily: 'KaTeX_Main, "Times New Roman", serif',
			fontSize: '1.1em',
			lineHeight: 1.6,
			cursor: disabled ? 'default' : 'text',
			'&[data-placeholder]::before': {
				content: 'attr(data-placeholder)', position: 'absolute', insetInlineStart: 0, pointerEvents: 'none', userSelect: 'none',
				fontFamily: theme => theme.typography.fontFamily, fontSize: theme => theme.typography.body1.fontSize,
				opacity: labelId && !focused ? 0 : 0.3,
				transition: theme => theme.transitions.create('opacity', { duration: 200 }),
			},
			'& :is([data-unit-decoration], [data-unit-empty])::selection': { backgroundColor: 'transparent', color: 'inherit' },
		}}>
		<UnitExpression draft={draft} selection={focused ? bound(selection) : undefined} onDecorationClick={onDecorationClick} />
	</Box>
}
