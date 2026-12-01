import { type ClipboardEvent, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useVirtualKeyboardTarget } from '@step-wise/input-components'

import { physicsEditorStyles } from '../editorStyles.ts'
import { useEditorBeforeInput } from '../useEditorBeforeInput.ts'

import { type EditingOptions, type EditorDraft, type EditorSelection, type EditorState, caretAt, clampSelection, copyPrecisionNumber, editPrecisionNumber, exponentKey, pastePrecisionNumber, sameSelection } from './editing.ts'
import { readEditorSelection, restoreEditorSelection } from './selection.ts'
import { PrecisionNumberExpression, precisionNumberSelectionStyles } from './PrecisionNumberExpression.tsx'
import { PrecisionNumberKeyboard } from './PrecisionNumberKeyboard.tsx'

type EditorProps = EditingOptions & {
	draft: EditorDraft
	setDraft: (draft: EditorDraft) => void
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

const editorKeys = /^[0-9.,-]$|^(?:ArrowLeft|ArrowRight|Home|End|Backspace|Delete)$/

export function PrecisionNumberEditor({ draft, setDraft, positive, allowPower, placeholder, ariaLabel, labelId, invalid, validating, describedBy, readOnly, disabled, onRejectedPaste }: EditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const pendingSelection = useRef<EditorSelection>(undefined)

	// Internally track the selection and focus.
	const [selection, setSelection] = useState(() => caretAt('number', 0))
	const [focused, setFocused] = useState(false)

	// Process the given options and properties.
	const editable = !readOnly && !disabled
	const options = { positive, allowPower }
	const showPower = !!draft.power || (allowPower && editable && focused && (selection.anchor.part === 'power' || selection.focus.part === 'power'))
	const separatorSelected = focused && selection.anchor.part !== selection.focus.part

	// Keep the browser as the source of pointer selection and reflect it in keypad availability.
	useEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const syncSelection = () => {
			if (editor.ownerDocument.activeElement !== editor) return
			const current = readEditorSelection(editor, draft)
			if (current) setSelection(previous => sameSelection(previous, current) ? previous : current)
		}
		editor.ownerDocument.addEventListener('selectionchange', syncSelection)
		return () => editor.ownerDocument.removeEventListener('selectionchange', syncSelection)
	}, [draft])

	// Restore the logical selection when a controlled edit changes the rendered spans.
	useLayoutEffect(() => {
		const editor = editorRef.current
		const next = pendingSelection.current
		if (editor && next && restoreEditorSelection(editor, clampSelection(draft, next))) pendingSelection.current = undefined
	})

	// Retrieve the current state of the field: the draft and its selection.
	const currentState = (): EditorState => {
		const nativeSelection = editorRef.current && readEditorSelection(editorRef.current, draft)
		return { draft, selection: clampSelection(draft, nativeSelection || selection) }
	}

	// Apply a given selection, both in the browser and in the React state.
	const select = (next: EditorSelection, afterRender = false) => {
		const editor = editorRef.current
		if (!editor) return
		pendingSelection.current = afterRender || !restoreEditorSelection(editor, next) ? next : undefined
		setSelection(next)
	}

	// Apply a new version of the editor state.
	const applyEdit = (previous: EditorState, next: EditorState) => {
		if (!editable || next === previous) return
		const changed = next.draft !== previous.draft
		select(next.selection, changed)
		if (changed) setDraft(next.draft)
	}

	// Apply a key press.
	const pressKey = (key: string, { extend = false, restoreFocus = false } = {}) => {
		const state = currentState()
		if (restoreFocus) editorRef.current?.focus()
		applyEdit(state, editPrecisionNumber(state, key, options, extend))
	}

	// Apply a paste to the input field.
	const paste = (text: string): boolean => {
		const state = currentState()
		const next = pastePrecisionNumber(state, text, options)
		if (!next) return false
		applyEdit(state, next)
		return true
	}

	// Upon copying, set up a piece of text to write to the clipboard.
	const copySelection = (event: ClipboardEvent<HTMLDivElement>) => {
		const state = currentState()
		const text = copyPrecisionNumber(state)
		if (!text) return undefined
		event.preventDefault()
		event.clipboardData.setData('text/plain', text)
		return state
	}

	// Route browser text editing through the same rules used by physical and virtual keys.
	useEditorBeforeInput(editorRef, editable, pressKey, text => {
		if (text.length === 1) pressKey(text)
		else paste(text)
	})

	// Set up the virtual keyboard for this input field.
	const keyboardState = { draft, selection: clampSelection(draft, selection) }
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({
		layout: <PrecisionNumberKeyboard {...options} isKeyDisabled={key => editPrecisionNumber(keyboardState, key, options) === keyboardState} />,
		onKeyPress: key => pressKey(key, { restoreFocus: true }),
		onFocusLeave: () => {
			setFocused(false)
			if (!draft.power && (selection.anchor.part === 'power' || selection.focus.part === 'power')) {
				pendingSelection.current = undefined
				setSelection(caretAt('number', draft.number.length))
			}
		},
		disabled: !editable,
	})

	// Deal with other special key presses.
	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const { key } = event

		// Ctrl+a selects all.
		if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
			event.preventDefault()
			const lastPart = showPower ? 'power' : 'number'
			select({ anchor: { part: 'number', offset: 0 }, focus: { part: lastPart, offset: draft[lastPart].length } })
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
		if (editorKeys.test(key) || exponentKey.test(key)) {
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
		suppressContentEditableWarning
		inputMode="none"
		spellCheck={false}
		dir="ltr"
		aria-label={ariaLabel}
		aria-labelledby={labelId}
		aria-placeholder={placeholder}
		aria-invalid={invalid || undefined}
		aria-busy={validating || undefined}
		aria-describedby={describedBy}
		aria-readonly={readOnly || undefined}
		aria-disabled={disabled || undefined}
		data-placeholder={!draft.number && !showPower ? placeholder : undefined}
		onFocus={event => {
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={keyboard.onBlur}
		onKeyDown={onKeyDown}
		onPaste={event => {
			event.preventDefault()
			if (!editable) return
			if (!paste(event.clipboardData.getData('text/plain'))) onRejectedPaste()
		}}
		onCopy={copySelection}
		onCut={event => {
			if (!editable) return
			const state = copySelection(event)
			event.preventDefault()
			if (state) applyEdit(state, editPrecisionNumber(state, 'Delete', options))
		}}
		sx={{
			...physicsEditorStyles(disabled, focused, !!labelId),
			...precisionNumberSelectionStyles,
			'&[data-placeholder]::selection': { backgroundColor: 'transparent', color: 'inherit' },
		}}>
		<PrecisionNumberExpression draft={draft} showPower={showPower} separatorSelected={separatorSelected}
			onSeparatorClick={({ part, offset }) => {
				if (!editable || !allowPower) return
				editorRef.current?.focus()
				select(caretAt(part, offset))
			}} />
	</Box>
}
