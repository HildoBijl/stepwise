import { type ReactNode, useMemo } from 'react'
import { Box } from '@mui/material'

import type { FormFieldId, FormSectionId, LiveValidation } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputDisplay, InputFrame, useInputField } from '@step-wise/input-components'

import { PrecisionNumberExpression, precisionNumberSelectionStyles } from '../PrecisionNumberInput/PrecisionNumberExpression.tsx'
import { UnitExpression } from '../UnitInput/UnitExpression.tsx'
import { physicsDisplayStyles } from '../editorStyles.ts'
import { fractionFrameStyles, usePhysicsInputFrame } from '../usePhysicsInputFrame.ts'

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
	readonly displayOnly?: boolean
	readonly disabled?: boolean
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: QuantityDomainValidator
}

function QuantityInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, positive = false, allowPower = true, requireUnit = true, readOnly: fieldReadOnly = false, displayOnly: fieldDisplayOnly = false, disabled = false, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: QuantityInputProps) {
	// Set up the field definition to register with the Form.
	const definition = useMemo(() => createQuantityFieldDefinition({ positive, allowPower, requireUnit, liveValidation }, validateDomainValue), [positive, allowPower, requireUnit, liveValidation, validateDomainValue])
	const { inputState, readOnly, displayOnly, inputValue, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly: fieldReadOnly, displayOnly: fieldDisplayOnly, disabled, feedbackDependencies })

	// Set up other properties for the input frame.
	const defaultPlaceholder = useTextTranslation({ ...quantityMessages, id: 'placeholder', source: 'Enter a number with a unit' })
	const { frameProps, editorProps } = usePhysicsInputFrame({ label, ariaLabel, placeholder, defaultPlaceholder, feedback, validationState })

	// Render the editor within an input frame.
	return <InputFrame
		{...frameProps}
		prefix={prefix}
		fullWidth={fullWidth}
		disabled={disabled}
		filled={!definition.isInputValueEmpty?.(inputValue)}
		sx={fractionFrameStyles}
		staleFeedback={staleFeedback}>
		{displayOnly
			? <InputDisplay aria-label={editorProps.ariaLabel} aria-labelledby={editorProps.labelId} aria-describedby={editorProps.describedBy} sx={{ ...physicsDisplayStyles, ...precisionNumberSelectionStyles }}>
				<PrecisionNumberExpression draft={inputState.value} showPower={!!inputState.value.power} />
				{inputState.unit && <Box component="span" sx={{ ml: '0.3em', verticalAlign: 'middle' }}><UnitExpression draft={inputState.unit} /></Box>}
			</InputDisplay>
			: <QuantityEditor
				{...editorProps}
				draft={inputState}
				setDraft={setInputState}
				positive={positive}
				allowPower={allowPower}
				readOnly={readOnly}
				disabled={disabled} />}
	</InputFrame>
}

export const QuantityInput = withTranslation(QuantityInputBase, {
	tag: 'quantity-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
