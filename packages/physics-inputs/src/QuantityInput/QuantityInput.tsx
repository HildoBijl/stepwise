import { type ReactNode, useId, useMemo, useState } from 'react'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputFrame, getFeedbackPresentation, useInputField } from '@step-wise/input-components'

import { type QuantityDomainValidator, createQuantityFieldDefinition, quantityMessages } from './fieldDefinition.tsx'
import { QuantityEditor } from './QuantityEditor.tsx'

export interface QuantityInputProps extends InputFieldFeedbackOptions {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly label?: ReactNode
	readonly prefix?: ReactNode
	readonly placeholder?: string
	readonly 'aria-label'?: string
	readonly fullWidth?: boolean
	readonly positive?: boolean
	readonly allowPower?: boolean
	readonly requireUnit?: boolean
	readonly readOnly?: boolean
	readonly disabled?: boolean
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: QuantityDomainValidator
}

function QuantityInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, positive = false, allowPower = true, requireUnit = true, readOnly = false, disabled = false, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: QuantityInputProps) {
	// Define field IDs.
	const id = useId()
	const labelId = label == null || label === '' ? undefined : `${id}-label`
	const feedbackId = `${id}-feedback`

	// Set up the field definition to register with the Form.
	const definition = useMemo(() => createQuantityFieldDefinition({ positive, allowPower, requireUnit, liveValidation }, validateDomainValue), [positive, allowPower, requireUnit, liveValidation, validateDomainValue])
	const { inputState, inputValue, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly, disabled, feedbackDependencies })

	// Determine the field feedback.
	const { message, tone, invalid, stale } = getFeedbackPresentation(feedback)
	const describedBy = !stale && message != null && message !== false && message !== '' ? feedbackId : undefined

	// Set up other properties for the input frame.
	const [warningFlashKey, setWarningFlashKey] = useState<number>()
	const defaultPlaceholder = useTextTranslation({ ...quantityMessages, id: 'placeholder', source: 'Enter a number with a unit' })

	// Render the editor within an input frame.
	return <InputFrame
		prefix={prefix}
		label={label}
		labelId={labelId}
		fullWidth={fullWidth}
		disabled={disabled}
		filled={!definition.isInputValueEmpty?.(inputValue)}
		sx={{ '& .InputFrame-editor:has([data-unit-fraction])': { pt: '0.1875rem', pb: '0.0625rem' } }}
		feedback={message}
		feedbackId={feedbackId}
		feedbackTone={tone}
		feedbackStale={stale}
		staleFeedback={staleFeedback}
		warningFlashKey={warningFlashKey}>
		<QuantityEditor
			draft={inputState}
			setDraft={setInputState}
			positive={positive}
			allowPower={allowPower}
			placeholder={placeholder ?? defaultPlaceholder}
			ariaLabel={ariaLabel ?? (labelId ? undefined : defaultPlaceholder)}
			labelId={ariaLabel ? undefined : labelId}
			invalid={invalid} describedBy={describedBy}
			validating={validationState.status === 'validating'}
			readOnly={readOnly} disabled={disabled}
			onRejectedPaste={() => setWarningFlashKey(key => (key ?? 0) + 1)} />
	</InputFrame>
}

export const QuantityInput = withTranslation(QuantityInputBase, {
	tag: 'quantity-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
