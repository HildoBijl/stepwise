import { type ClipboardEvent, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useVirtualKeyboardTarget } from '@step-wise/input-components'
import { defaultTexDisplayOptions } from '@step-wise/physics-core'

import { MultiplicationDot } from '../MultiplicationDot.tsx'

import { type EditingOptions, type EditorDraft, type EditorSelection, type EditorState, caretAt, clampSelection, editPrecisionNumber, exponentKey, orderedSelection, pastePrecisionNumber, samePosition, sameSelection } from './editing.ts'
import { emptyPart, readEditorSelection, restoreEditorSelection } from './selection.ts'
import { PrecisionNumberKeyboard } from './PrecisionNumberKeyboard.tsx'

type EditorProps = EditingOptions & {
	draft: EditorDraft
	setDraft: (draft: EditorDraft) => void
	placeholder: string
	ariaLabel: string | undefined
	labelId: string | undefined
	invalid: boolean
	describedBy: string | undefined
	readOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
}

const editorKeys = /^[0-9.,-]$|^(?:ArrowLeft|ArrowRight|Home|End|Backspace|Delete)$/
const displayText = (value: string) => value.replace('-', '−').replace('.', defaultTexDisplayOptions.decimalSeparator) || emptyPart

export function PrecisionNumberEditor({ draft, setDraft, positive, allowPower, placeholder, ariaLabel, labelId, invalid, describedBy, readOnly, disabled, onRejectedPaste }: EditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const pendingSelection = useRef<EditorSelection>(undefined)

	// Internally track the selection and focus.
	const [selection, setSelection] = useState(() => caretAt('number', 0))
	const [focused, setFocused] = useState(false)

	// Process the given options.
	const editable = !readOnly && !disabled
	const options = { positive, allowPower }
	const showPower = !!draft.power || (allowPower && editable && focused && (selection.anchor.part === 'power' || selection.focus.part === 'power'))
	const separatorSelected = focused && selection.anchor.part !== selection.focus.part

	// Keep the browser as the source of pointer selection and reflect it in keypad availability.
	useEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const syncSelection = () => {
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
	const pressKey = (key: string, extend = false) => {
		const state = currentState()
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
		const [start, end] = orderedSelection(state.selection)
		if (samePosition(start, end)) return undefined
		event.preventDefault()
		const number = draft.number.slice(start.offset)
		const power = draft.power.slice(0, end.offset)
		const text = start.part === end.part ? draft[start.part].slice(start.offset, end.offset) : `${number ? number + ' ' : ''}* 10^${power}`
		event.clipboardData.setData('text/plain', text)
		return state
	}

	// Route browser text editing through the same rules used by physical and virtual keys.
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor || !editable) return
		const beforeInput = (event: InputEvent) => {
			event.preventDefault()
			switch (event.inputType) {
				case 'insertText':
				case 'insertReplacementText': {
					if (event.data?.length === 1) pressKey(event.data)
					else if (event.data) paste(event.data)
					break
				}
				case 'deleteContentBackward': pressKey('Backspace'); break
				case 'deleteContentForward': pressKey('Delete'); break
			}
		}
		editor.addEventListener('beforeinput', beforeInput)
		return () => editor.removeEventListener('beforeinput', beforeInput)
	})

	// Set up the virtual keyboard for this input field.
	const keyboardState = { draft, selection: clampSelection(draft, selection) }
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({
		layout: <PrecisionNumberKeyboard {...options} isKeyDisabled={key => editPrecisionNumber(keyboardState, key, options) === keyboardState} />,
		onKeyPress: key => {
			const editor = editorRef.current
			if (!editor) return
			const state = currentState()
			editor.focus()
			applyEdit(state, editPrecisionNumber(state, key, options))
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
			pressKey(key, event.shiftKey)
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
		aria-describedby={describedBy}
		aria-readonly={readOnly || undefined}
		aria-disabled={disabled || undefined}
		data-placeholder={!draft.number && !showPower ? placeholder : undefined}
		onFocus={event => {
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={event => {
			setFocused(false)
			keyboard.onBlur(event)
		}}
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
			'& sup': { fontSize: '0.72em', lineHeight: 0 },
			'&[data-placeholder]::selection, & :is([data-empty-part], [data-separator], [data-separator] *)::selection': { backgroundColor: 'transparent', color: 'inherit' },
		}}>
		<span data-part="number" data-empty-part={!draft.number || undefined}>{displayText(draft.number)}</span>
		{showPower && <>
			<Box component="span" data-separator contentEditable={false} sx={theme => separatorSelected
				? { bgcolor: 'Highlight', color: 'HighlightText' }
				: { color: `color-mix(in srgb, currentColor 50%, ${theme.palette.text.secondary})` }}
				onClick={event => {
					const separator = event.currentTarget
					if (!editable || !allowPower || !separator.ownerDocument.getSelection()?.isCollapsed) return
					const { left, width } = separator.getBoundingClientRect()
					editorRef.current?.focus()
					select(event.clientX < left + width / 2 ? caretAt('number', draft.number.length) : caretAt('power', 0))
				}}>{' '}<MultiplicationDot />{' 10'}</Box>
			<sup data-part="power" data-empty-part={!draft.power || undefined}>{displayText(draft.power)}</sup>
		</>}
	</Box>
}
