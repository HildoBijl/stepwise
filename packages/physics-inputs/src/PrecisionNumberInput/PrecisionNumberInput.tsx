import { type ReactNode, useMemo } from 'react'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputDisplay, InputFrame, useInputField } from '@step-wise/input-components'

import { physicsDisplayStyles } from '../editorStyles.ts'
import { usePhysicsInputFrame } from '../usePhysicsInputFrame.ts'

import { type PrecisionNumberDomainValidator, createPrecisionNumberFieldDefinition, precisionNumberMessages } from './fieldDefinition.tsx'
import { PrecisionNumberEditor } from './PrecisionNumberEditor.tsx'
import { PrecisionNumberExpression, precisionNumberSelectionStyles } from './PrecisionNumberExpression.tsx'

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
	readonly displayOnly?: boolean
	readonly disabled?: boolean
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: PrecisionNumberDomainValidator
}

function PrecisionNumberInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, positive = false, allowPower = true, readOnly: fieldReadOnly = false, displayOnly: fieldDisplayOnly = false, disabled = false, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: PrecisionNumberInputProps) {
	// Set up the field definition and register the field.
	const definition = useMemo(() => createPrecisionNumberFieldDefinition({ positive, allowPower, liveValidation }, validateDomainValue), [positive, allowPower, liveValidation, validateDomainValue])
	const { inputState, readOnly, displayOnly, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly: fieldReadOnly, displayOnly: fieldDisplayOnly, disabled, feedbackDependencies })

	// Set up a (translated) placeholder.
	const defaultPlaceholder = useTextTranslation({ ...precisionNumberMessages, id: 'placeholder', source: 'Enter a number' })

	const { frameProps, editorProps } = usePhysicsInputFrame({ label, ariaLabel, placeholder, defaultPlaceholder, feedback, validationState })

	// Render the editor within an input frame.
	return <InputFrame
		{...frameProps}
		prefix={prefix}
		fullWidth={fullWidth}
		disabled={disabled}
		filled={!!(inputState.number || inputState.power)}
		staleFeedback={staleFeedback}>
		{displayOnly
			? <InputDisplay aria-label={editorProps.ariaLabel} aria-labelledby={editorProps.labelId} aria-describedby={editorProps.describedBy} sx={{ ...physicsDisplayStyles, ...precisionNumberSelectionStyles }}>
				<PrecisionNumberExpression draft={inputState} showPower={!!inputState.power} />
			</InputDisplay>
			: <PrecisionNumberEditor
				{...editorProps}
				draft={inputState}
				setDraft={setInputState}
				positive={positive}
				allowPower={allowPower}
				readOnly={readOnly}
				disabled={disabled} />}
	</InputFrame>
}

export const PrecisionNumberInput = withTranslation(PrecisionNumberInputBase, {
	tag: 'precision-number-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
