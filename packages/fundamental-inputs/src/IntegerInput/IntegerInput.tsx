import { type ComponentPropsWithRef, type ReactNode, useCallback, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, type InputHistoryEditKind, InputDisplay, InputFrame, getFeedbackPresentation, useInputField, useInputHistory, useVirtualKeyboardTarget } from '@step-wise/input-components'

import { type IntegerEditState, type IntegerSelection, editInteger, isAllowedIntegerInputState, isCaretBeforeMinus } from './editing.ts'
import { useIntegerInputText } from './messages.tsx'
import { type IntegerDomainValidator, getIntegerFieldDefinition } from './fieldDefinition.ts'
import { IntegerKeyboard } from './IntegerKeyboard.tsx'

const mathematicalMinus = '−'
const editorClass = 'IntegerInput-editor'

export interface IntegerInputProps extends InputFieldFeedbackOptions {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly id?: string

	readonly label?: ReactNode
	readonly prefix?: ReactNode
	readonly placeholder?: string

	readonly fullWidth?: boolean
	readonly 'aria-label'?: string
	readonly 'aria-describedby'?: string
	readonly positive?: boolean
	readonly readOnly?: boolean
	readonly displayOnly?: boolean
	readonly disabled?: boolean
	readonly autoFocus?: boolean

	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: IntegerDomainValidator
}

function IntegerInputBase({
	fieldId, sectionId, id,
	label, prefix, placeholder,
	fullWidth = false, 'aria-label': ariaLabel, 'aria-describedby': describedBy,
	positive = false, readOnly: fieldReadOnly = false, displayOnly: fieldDisplayOnly = false, disabled = false, autoFocus,
	feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue,
}: IntegerInputProps) {
	// Generate a unique ID for the input if none is provided.
	const generatedId = useId()
	const inputId = id ?? generatedId
	const feedbackId = `${inputId}-feedback`

	// Set up the field definition and register it to the form.
	const definition = useMemo(() => getIntegerFieldDefinition(positive, liveValidation, validateDomainValue), [positive, liveValidation, validateDomainValue])
	const { inputState: text, readOnly, displayOnly, setInputState, validationState, feedback: fieldFeedback } = useInputField({ fieldId, sectionId, definition, readOnly: fieldReadOnly, displayOnly: fieldDisplayOnly, disabled, feedbackDependencies })
	const { message: feedback, tone: feedbackTone, invalid, stale: staleValidation } = getFeedbackPresentation(fieldFeedback)

	// Track the native selection separately from the form's normalized value.
	const inputRef = useRef<HTMLInputElement>(null)
	const pendingEdit = useRef<IntegerEditState>(undefined)
	const nativeEdit = useRef<{ before: IntegerEditState, inputType: string }>(undefined)
	const [selection, setSelection] = useState<IntegerSelection>({ anchor: 0, focus: 0 })
	const lastSelection = useRef(selection)
	const syncSelection = useCallback((input: HTMLInputElement) => {
		const next = readSelection(input)
		if (sameSelection(lastSelection.current, next)) return false
		lastSelection.current = next
		setSelection(next)
		return true
	}, [])

	// Handler to apply an edit state (snapshot) to the input field.
	const applySnapshot = (snapshot: IntegerEditState) => {
		const input = inputRef.current
		if (!input) return
		nativeEdit.current = undefined
		if (snapshot.text === text) {
			writeSelection(input, snapshot.selection)
			syncSelection(input)
		} else {
			pendingEdit.current = snapshot
			setInputState(snapshot.text)
		}
	}

	// Set up a history manager for undos.
	const history = useInputHistory<IntegerEditState>({
		restore: applySnapshot,
		areSnapshotsEqual: (first, second) => first.text === second.text && sameSelection(first.selection, second.selection),
	})
	const resetHistory = useEffectEvent(history.reset)

	// Restore the selection after React commits an edit that changes the displayed value.
	useLayoutEffect(() => {
		const input = inputRef.current
		const edit = pendingEdit.current
		pendingEdit.current = undefined
		nativeEdit.current = undefined
		if (edit?.text !== text) resetHistory()
		if (!input) return
		if (edit?.text === text) writeSelection(input, edit.selection)
		syncSelection(input)
	}, [text, fieldId, sectionId, syncSelection])

	// Capture the selection before the browser applies a native edit.
	useLayoutEffect(() => {
		const input = inputRef.current
		if (!input || readOnly || disabled) return
		const beforeInput = (event: InputEvent) => {
			if (history.handleBeforeInput(event) || event.defaultPrevented) return
			nativeEdit.current = { before: { text, selection: readSelection(input) }, inputType: event.inputType }
		}
		input.addEventListener('beforeinput', beforeInput)
		return () => input.removeEventListener('beforeinput', beforeInput)
	}, [text, readOnly, disabled, history.handleBeforeInput])

	// Handle key presses to edit the input value.
	const onKeyPress = (key: string) => {
		const input = inputRef.current
		if (!input || disabled || readOnly) return
		const current = { text, selection: readSelection(input) }
		const edit = editInteger(current, key, positive)
		if (edit === current) return
		if (edit.text === text) history.breakGroup()
		else history.recordEdit({ before: current, after: edit, kind: getEditKind(current, edit, key) })
		applySnapshot(edit)
	}

	// Connect the input to the page's virtual keyboard.
	const editorState = { text, selection }
	const keyboardProps = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <IntegerKeyboard isKeyDisabled={key => editInteger(editorState, key, positive) === editorState} />,
		onKeyPress,
		onFocusLeave: history.breakGroup,
		disabled: disabled || readOnly,
	})

	// Set up the properties for the input element.
	const defaultPlaceholder = useIntegerInputText('placeholder', 'Enter an integer')
	const inputProps: ComponentPropsWithRef<'input'> = {
		...keyboardProps,
		id: inputId,
		ref: inputRef,
		className: editorClass,
		type: 'text',
		inputMode: 'none',
		// Keep the stored minus sign ASCII and render the wider mathematical glyph in the editor.
		value: text.replace('-', mathematicalMinus),
		placeholder: placeholder ?? defaultPlaceholder,
		'aria-label': ariaLabel ?? (label == null || label === '' ? defaultPlaceholder : undefined),
		'aria-invalid': invalid || undefined,
		'aria-busy': validationState.status === 'validating' || undefined,
		'aria-describedby': [describedBy, !staleValidation && feedback != null && feedback !== false && feedback !== '' ? feedbackId : undefined].filter(Boolean).join(' ') || undefined,
		readOnly,
		disabled,
		autoFocus,
		spellCheck: false,
		style: {
			minWidth: 0, width: '100%', border: 0, outline: 0, padding: 0, background: 'transparent', color: 'inherit',
			font: 'inherit', fontFamily: 'KaTeX_Main, "Times New Roman", serif', fontSize: '1.1em',
		},
		onFocus: event => {
			const input = event.currentTarget
			syncSelection(input)
			keyboardProps.onFocus(event)
			// Native focus or mouse placement can adjust the selection after the focus event.
			input.ownerDocument.defaultView?.requestAnimationFrame(() => {
				if (inputRef.current === input && input.ownerDocument.activeElement === input) syncSelection(input)
			})
		},
		onSelect: event => {
			if (syncSelection(event.currentTarget)) history.breakGroup()
		},
		onChange: event => {
			const input = event.currentTarget
			const native = nativeEdit.current
			nativeEdit.current = undefined
			const nextText = input.value.replaceAll(mathematicalMinus, '-')
			if (disabled || readOnly || !isAllowedIntegerInputState(nextText, positive)) return

			const before = native?.before.text === text ? native.before : { text, selection: lastSelection.current }
			const after = { text: nextText, selection: readSelection(input) }
			const inputType = native?.inputType || (event.nativeEvent as InputEvent).inputType
			syncSelection(input)
			if (nextText === text) return
			history.recordEdit({ before, after, kind: getEditKind(before, after, inputType) })
			applySnapshot(after)
		},
		onKeyDown: event => {
			if (readOnly || disabled || history.handleKeyDown(event)) return
			if (event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing) return
			const { key, currentTarget } = event
			const digitBeforeMinus = /^\d$/.test(key) && isCaretBeforeMinus({ text, selection: readSelection(currentTarget) })
			if (key !== '-' && !digitBeforeMinus) return
			event.preventDefault()
			onKeyPress(key)
		},
	}

	// Render the input field with the label and feedback.
	return <InputFrame prefix={prefix} fullWidth={fullWidth} label={label} htmlFor={displayOnly ? undefined : inputId} labelId={displayOnly ? `${inputId}-label` : undefined} filled={text !== ''} disabled={disabled} feedbackTone={feedbackTone} feedback={feedback} feedbackId={feedbackId} feedbackStale={staleValidation} staleFeedback={staleFeedback}
		sx={theme => ({
			[`& .${editorClass}::placeholder`]: {
				fontFamily: theme.typography.fontFamily,
				fontSize: theme.typography.body1.fontSize,
			},
		})}
	>
		{displayOnly
			? <InputDisplay aria-label={inputProps['aria-label']} aria-labelledby={inputProps['aria-label'] ? undefined : `${inputId}-label`} aria-describedby={inputProps['aria-describedby']} style={inputProps.style}>{inputProps.value}</InputDisplay>
			: <input {...inputProps} />}
	</InputFrame>
}

function readSelection(input: HTMLInputElement): IntegerSelection {
	const start = input.selectionStart ?? input.value.length
	const end = input.selectionEnd ?? input.value.length
	return input.selectionDirection === 'backward' ? { anchor: end, focus: start } : { anchor: start, focus: end }
}

function writeSelection(input: HTMLInputElement, { anchor, focus }: IntegerSelection): void {
	const direction = anchor === focus ? 'none' : focus < anchor ? 'backward' : 'forward'
	input.setSelectionRange(Math.min(anchor, focus), Math.max(anchor, focus), direction)
}

function sameSelection(first: IntegerSelection, second: IntegerSelection): boolean {
	return first.anchor === second.anchor && first.focus === second.focus
}

function getEditKind(before: IntegerEditState, after: IntegerEditState, key: string | undefined): InputHistoryEditKind {
	if (before.selection.anchor !== before.selection.focus) return 'atomic'
	if (key === 'Backspace' || key === 'deleteContentBackward' || key === 'deleteContentForward') return 'deleting'
	if (key === 'insertText' && before.text.startsWith('-') === after.text.startsWith('-')) return 'typing'
	if (key && /^\d$/.test(key)) return 'typing'
	return 'atomic'
}

// Wrap the input in a translation HOC to provide translated props.
export const IntegerInput = withTranslation(IntegerInputBase, {
	tag: 'integer-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
