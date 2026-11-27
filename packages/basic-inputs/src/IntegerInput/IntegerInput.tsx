import { type ComponentPropsWithRef, type ReactNode, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import type { FormFieldId, FormSectionId, LiveValidationOptions } from '@step-wise/form'
import { withTranslation } from '@step-wise/i18n'
import { useInputField, useVirtualKeyboardTarget } from '@step-wise/input-components'
import { type InputFrameProps, InputFrame } from '@step-wise/react-components'
import type { IntegerInputValue } from '@step-wise/value-types'

import { type IntegerEditState, editInteger, isAllowedIntegerInputState, isCaretBeforeMinus } from './editing.ts'
import { useIntegerInputText } from './messages.tsx'
import { type IntegerDomainValidator, getIntegerFieldDefinition } from './fieldDefinition.ts'
import { IntegerKeyboard } from './IntegerKeyboard.tsx'

const mathematicalMinus = '−'
const editorClass = 'IntegerInput-editor'

export interface IntegerGradingFeedback {
	readonly inputValue: IntegerInputValue
	readonly correct: boolean
	readonly message?: ReactNode
}

export interface IntegerInputProps {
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
	readonly disabled?: boolean
	readonly autoFocus?: boolean

	readonly gradingFeedback?: IntegerGradingFeedback | undefined
	readonly liveValidation?: boolean | LiveValidationOptions
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: IntegerDomainValidator
}

function IntegerInputBase({
	fieldId, sectionId, id,
	label, prefix, placeholder,
	fullWidth = false, 'aria-label': ariaLabel, 'aria-describedby': describedBy,
	positive = false, readOnly = false, disabled = false, autoFocus,
	gradingFeedback, liveValidation = false, staleFeedback, validateDomainValue,
}: IntegerInputProps) {
	// Generate a unique ID for the input if none is provided.
	const generatedId = useId()
	const inputId = id ?? generatedId
	const feedbackId = `${inputId}-feedback`

	// Get the input field state and validation from the form.
	const liveValidationEnabled = !!liveValidation
	const debounceMs = typeof liveValidation === 'object' ? liveValidation.debounceMs : undefined
	const definition = useMemo(() => getIntegerFieldDefinition(positive, liveValidationEnabled, debounceMs, validateDomainValue), [positive, liveValidationEnabled, debounceMs, validateDomainValue])
	const field = useInputField({ fieldId, sectionId, definition, readOnly, disabled })
	const { inputState: text, inputValue, setInputState, validationState } = field
	const invalid = validationState.status === 'invalid'
	const staleValidation = validationState.status === 'validating' ? validationState.previousInvalid : undefined
	const currentGradingFeedback = gradingFeedback?.inputValue.value === inputValue.value ? gradingFeedback : undefined
	const feedback = invalid ? validationState.feedback : staleValidation ? staleValidation.feedback : currentGradingFeedback?.message
	const feedbackTone = invalid || staleValidation ? 'warning' : currentGradingFeedback && (currentGradingFeedback.correct ? 'success' : 'error')

	// Track the native selection separately from the form's normalized value.
	const inputRef = useRef<HTMLInputElement>(null)
	const pendingEdit = useRef<IntegerEditState>(undefined)
	const [selection, setSelection] = useState({ start: 0, end: 0 })
	const syncSelection = useCallback((input: HTMLInputElement) => {
		const { start, end } = readSelection(input)
		setSelection(current => current.start === start && current.end === end ? current : { start, end })
	}, [])

	// Restore the selection after React commits an edit that changes the displayed value.
	useLayoutEffect(() => {
		const input = inputRef.current
		const edit = pendingEdit.current
		pendingEdit.current = undefined
		if (!input) return
		if (edit?.text === text) input.setSelectionRange(edit.start, edit.end)
		syncSelection(input)
	}, [text, syncSelection])

	// Handle key presses to edit the input value.
	const onKeyPress = (key: string) => {
		const input = inputRef.current
		if (!input || disabled || readOnly) return
		const current = { text, ...readSelection(input) }
		const edit = editInteger(current, key, positive)
		if (edit === current) return
		if (edit.text === text) {
			input.setSelectionRange(edit.start, edit.end)
			syncSelection(input)
		} else {
			pendingEdit.current = edit
			setInputState(edit.text)
		}
	}

	// Connect the input to the page's virtual keyboard.
	const editorState = { text, ...selection }
	const keyboardProps = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <IntegerKeyboard isKeyDisabled={key => editInteger(editorState, key, positive) === editorState} />,
		onKeyPress,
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
		onSelect: event => syncSelection(event.currentTarget),
		onChange: event => {
			const input = event.currentTarget
			const nextText = input.value.replaceAll(mathematicalMinus, '-')
			if (disabled || readOnly || !isAllowedIntegerInputState(nextText, positive)) return

			const displayText = nextText.replace('-', mathematicalMinus)
			if (displayText !== input.value && nextText !== text) {
				pendingEdit.current = { text: nextText, ...readSelection(input) }
			}
			syncSelection(input)
			setInputState(nextText)
		},
		onKeyDown: event => {
			if (event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing || readOnly || disabled) return
			const { key, currentTarget } = event
			const digitBeforeMinus = /^\d$/.test(key) && isCaretBeforeMinus({ text, ...readSelection(currentTarget) })
			if (key !== '-' && !digitBeforeMinus) return
			event.preventDefault()
			onKeyPress(key)
		},
	}

	// Render the input field with the label and feedback.
	return <InputFrame prefix={prefix} fullWidth={fullWidth} label={label} htmlFor={inputId} filled={text !== ''} disabled={disabled} feedbackTone={feedbackTone} feedback={feedback} feedbackId={feedbackId} feedbackStale={!!staleValidation} staleFeedback={staleFeedback}
		sx={theme => ({
			[`& .${editorClass}::placeholder`]: {
				fontFamily: theme.typography.fontFamily,
				fontSize: theme.typography.body1.fontSize,
			},
		})}
	>
		<input {...inputProps} />
	</InputFrame>
}

function readSelection(input: HTMLInputElement) {
	return { start: input.selectionStart ?? input.value.length, end: input.selectionEnd ?? input.value.length }
}

// Wrap the input in a translation HOC to provide translated props.
export const IntegerInput = withTranslation(IntegerInputBase, {
	tag: 'integer-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
