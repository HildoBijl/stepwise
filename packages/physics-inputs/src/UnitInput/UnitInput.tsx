import { type ReactNode, useMemo } from 'react'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputDisplay, InputFrame, useInputField } from '@step-wise/input-components'

import { physicsDisplayStyles } from '../editorStyles.ts'

import { fractionFrameStyles, usePhysicsInputFrame } from '../usePhysicsInputFrame.ts'

import { type UnitDomainValidator, createUnitFieldDefinition, unitMessages } from './fieldDefinition.tsx'
import { UnitEditor } from './UnitEditor.tsx'
import { UnitExpression } from './UnitExpression.tsx'

export interface UnitInputProps extends InputFieldFeedbackOptions {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly label?: ReactNode
	readonly prefix?: ReactNode
	readonly placeholder?: string
	readonly 'aria-label'?: string
	readonly fullWidth?: boolean
	readonly required?: boolean
	readonly readOnly?: boolean
	readonly displayOnly?: boolean
	readonly disabled?: boolean
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: UnitDomainValidator
}

function UnitInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, required = true, readOnly: fieldReadOnly = false, displayOnly: fieldDisplayOnly = false, disabled = false, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: UnitInputProps) {
	// Set up the field definition to register with the Form.
	const definition = useMemo(() => createUnitFieldDefinition({ required, liveValidation }, validateDomainValue), [required, liveValidation, validateDomainValue])
	const { inputState, readOnly, displayOnly, inputValue, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly: fieldReadOnly, displayOnly: fieldDisplayOnly, disabled, feedbackDependencies })

	// Set up other properties for the input frame.
	const { numerator, denominator } = inputValue.value
	const filled = !!(numerator?.length || denominator?.length)
	const defaultPlaceholder = useTextTranslation({ ...unitMessages, id: 'placeholder', source: 'Enter a unit' })
	const { frameProps, editorProps } = usePhysicsInputFrame({ label, ariaLabel, placeholder, defaultPlaceholder, feedback, validationState })

	// Render the editor within an input frame.
	return <InputFrame
		{...frameProps}
		prefix={prefix}
		fullWidth={fullWidth}
		disabled={disabled}
		filled={filled}
		sx={fractionFrameStyles}
		staleFeedback={staleFeedback}>
		{displayOnly
			? <InputDisplay aria-label={editorProps.ariaLabel} aria-labelledby={editorProps.labelId} aria-describedby={editorProps.describedBy} sx={physicsDisplayStyles}>
				<UnitExpression draft={inputState} />
			</InputDisplay>
			: <UnitEditor
				{...editorProps}
				draft={inputState}
				setDraft={setInputState}
				readOnly={readOnly}
				disabled={disabled} />}
	</InputFrame>
}

export const UnitInput = withTranslation(UnitInputBase, {
	tag: 'unit-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
