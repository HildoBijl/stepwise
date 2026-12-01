import { type ReactNode, useId, useMemo, useState } from 'react'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputFrame, getFeedbackPresentation, useInputField } from '@step-wise/input-components'

import { type PrecisionNumberDomainValidator, createPrecisionNumberFieldDefinition, precisionNumberMessages } from './fieldDefinition.tsx'
import { PrecisionNumberEditor } from './PrecisionNumberEditor.tsx'

export interface PrecisionNumberInputProps extends InputFieldFeedbackOptions {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly label?: ReactNode
	readonly prefix?: ReactNode
	readonly placeholder?: string
	readonly 'aria-label'?: string
	readonly fullWidth?: boolean
	readonly positive?: boolean
	readonly allowPower?: boolean
	readonly readOnly?: boolean
	readonly disabled?: boolean
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: PrecisionNumberDomainValidator
}

function PrecisionNumberInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, positive = false, allowPower = true, readOnly = false, disabled = false, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: PrecisionNumberInputProps) {
	// Set up field IDs.
	const id = useId()
	const labelId = label == null || label === '' ? undefined : `${id}-label`
	const feedbackId = `${id}-feedback`

	// Set up the field definition and register the field.
	const definition = useMemo(() => createPrecisionNumberFieldDefinition({ positive, allowPower, liveValidation }, validateDomainValue), [positive, allowPower, liveValidation, validateDomainValue])
	const { inputState, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly, disabled, feedbackDependencies })
	const { message, tone, invalid, stale } = getFeedbackPresentation(feedback)

	// Set up a (translated) placeholder.
	const defaultPlaceholder = useTextTranslation({ ...precisionNumberMessages, id: 'placeholder', source: 'Enter a number' })

	// Upon certain errors we can flash the border of the input frame.
	const [warningFlashKey, setWarningFlashKey] = useState<number>()

	// Render the editor within an input frame.
	return <InputFrame
		prefix={prefix}
		label={label}
		labelId={labelId}
		fullWidth={fullWidth}
		disabled={disabled}
		filled={!!(inputState.number || inputState.power)}
		feedback={message}
		feedbackId={feedbackId}
		feedbackTone={tone}
		feedbackStale={stale}
		staleFeedback={staleFeedback}
		warningFlashKey={warningFlashKey}>
		<PrecisionNumberEditor
			draft={inputState}
			setDraft={setInputState}
			positive={positive}
			allowPower={allowPower}
			readOnly={readOnly}
			disabled={disabled}
			placeholder={placeholder ?? defaultPlaceholder}
			ariaLabel={ariaLabel ?? (labelId ? undefined : defaultPlaceholder)}
			labelId={ariaLabel ? undefined : labelId}
			invalid={invalid}
			validating={validationState.status === 'validating'}
			describedBy={!stale && message != null && message !== false && message !== '' ? feedbackId : undefined}
			onRejectedPaste={() => setWarningFlashKey(key => (key ?? 0) + 1)} />
	</InputFrame>
}

export const PrecisionNumberInput = withTranslation(PrecisionNumberInputBase, {
	tag: 'precision-number-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
