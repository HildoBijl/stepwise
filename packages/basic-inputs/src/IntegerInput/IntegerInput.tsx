import { type ComponentPropsWithRef, type ReactNode, useId, useLayoutEffect, useRef } from 'react'

import type { FormFieldId, FormSectionId } from '@step-wise/form'
import { withTranslation } from '@step-wise/i18n'
import { useInputField, useVirtualKeyboardTarget } from '@step-wise/input-components'
import { InputFrame } from '@step-wise/react-components'

import { editInteger, isAllowedIntegerInputState } from './editing.ts'
import { useIntegerInputText } from './messages.tsx'
import { getIntegerFieldDefinition } from './fieldDefinition.ts'
import { IntegerKeyboard } from './IntegerKeyboard.tsx'

export interface IntegerInputProps {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly id?: string
	readonly label?: ReactNode
	readonly placeholder?: string
	readonly 'aria-label'?: string
	readonly 'aria-describedby'?: string
	readonly positive?: boolean
	readonly readOnly?: boolean
	readonly disabled?: boolean
	readonly autoFocus?: boolean
	readonly virtualKeyboard?: boolean
}

function IntegerInputBase({ fieldId, sectionId, id, label, placeholder, 'aria-label': ariaLabel, 'aria-describedby': describedBy, positive = false, readOnly = false, disabled = false, autoFocus, virtualKeyboard = false }: IntegerInputProps) {
	// Generate a unique ID for the input if none is provided.
	const generatedId = useId()
	const inputId = id ?? generatedId
	const feedbackId = `${inputId}-feedback`

	// Get the input field state and validation from the form.
	const field = useInputField({ fieldId, sectionId, definition: getIntegerFieldDefinition(positive), readOnly, disabled })
	const { inputState: text, setInputState, validationState } = field
	const invalid = validationState.status === 'invalid'
	const feedback = invalid ? validationState.feedback : undefined

	// Create refs to the input element and the pending edit state.
	const inputRef = useRef<HTMLInputElement>(null)
	const pendingEdit = useRef<ReturnType<typeof editInteger>>(undefined)

	// Apply virtual caret changes after React commits the new value to the input.
	useLayoutEffect(() => {
		const edit = pendingEdit.current
		pendingEdit.current = undefined
		if (edit?.text === text) inputRef.current?.setSelectionRange(edit.start, edit.end)
	}, [text])

	// Handle key presses to edit the input value.
	const onKeyPress = (key: string) => {
		const input = inputRef.current
		if (!input || disabled || readOnly) return
		const edit = editInteger(text, input.selectionStart ?? text.length, input.selectionEnd ?? text.length, key, positive)
		if (!edit) return
		if (edit.text === text) {
			input.setSelectionRange(edit.start, edit.end)
		} else {
			pendingEdit.current = edit
			setInputState(edit.text)
		}
	}

	// Set up the properties for the input element.
	const defaultPlaceholder = useIntegerInputText('placeholder', 'Enter an integer')
	const inputProps: ComponentPropsWithRef<'input'> = {
		id: inputId,
		ref: inputRef,
		type: 'text',
		inputMode: virtualKeyboard ? 'none' : positive ? 'numeric' : 'text',
		value: text,
		placeholder: placeholder ?? defaultPlaceholder,
		'aria-label': ariaLabel ?? (label == null || label === '' ? defaultPlaceholder : undefined),
		'aria-invalid': invalid || undefined,
		'aria-describedby': [describedBy, feedback != null && feedback !== false && feedback !== '' ? feedbackId : undefined].filter(Boolean).join(' ') || undefined,
		readOnly,
		disabled,
		autoFocus,
		spellCheck: false,
		style: { minWidth: 0, width: '100%', border: 0, outline: 0, padding: 0, background: 'transparent', color: 'inherit', font: 'inherit' },
		onChange: event => {
			if (!disabled && !readOnly && isAllowedIntegerInputState(event.target.value, positive)) setInputState(event.target.value)
		},
		onKeyDown: event => {
			if (event.key !== '-' || event.ctrlKey || event.altKey || event.metaKey || event.nativeEvent.isComposing || readOnly || disabled) return
			event.preventDefault()
			onKeyPress('-')
		},
	}

	// Render the input field with the label and feedback.
	return <InputFrame label={label} htmlFor={inputId} filled={text !== ''} disabled={disabled} invalid={invalid} feedback={feedback} feedbackId={feedbackId}>
		{virtualKeyboard
			? <IntegerKeyboardTarget inputProps={inputProps} onKeyPress={onKeyPress} positive={positive} disabled={disabled || readOnly} />
			: <input {...inputProps} />}
	</InputFrame>
}

// Wrap the input in a translation HOC to provide translated props.
export const IntegerInput = withTranslation(IntegerInputBase, {
	tag: 'integer-input',
	translatedProps: ['label'],
	canCopy: false,
	canDelete: false,
})

// A wrapper for the input that handles virtual keyboard input.
function IntegerKeyboardTarget({ inputProps, onKeyPress, positive, disabled }: {
	inputProps: ComponentPropsWithRef<'input'>
	onKeyPress: (key: string) => void
	positive: boolean
	disabled: boolean
}) {
	const keyboardProps = useVirtualKeyboardTarget<HTMLInputElement>({ layout: <IntegerKeyboard positive={positive} />, onKeyPress, disabled })
	return <input {...inputProps} {...keyboardProps} />
}
