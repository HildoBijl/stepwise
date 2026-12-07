import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'

import { type FormFieldId, type FormSectionId, type LiveValidation, useFormStore } from '@step-wise/form'
import { useTextTranslation, withTranslation } from '@step-wise/i18n'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputFrame, getFeedbackPresentation, useInputField } from '@step-wise/input-components'
import { type ExpressionInputValue, isEmptyExpressionValue } from '@step-wise/math-input-value'

import { ExpressionEditor } from './ExpressionEditor.tsx'
import { type MathFeatures, type MathPreset, resolveMathFeatures } from './features.ts'
import { type ExpressionDomainValidator, createExpressionFieldDefinition } from './fieldDefinition.tsx'
import { mathMessages } from './MathKeyboard.tsx'
import { useMathNotation } from './MathNotationProvider.tsx'

export interface ExpressionInputProps extends InputFieldFeedbackOptions, Pick<ExpressionInputValue, 'interpretationSettings' | 'expressionSettings'> {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly label?: ReactNode
	readonly prefix?: ReactNode
	readonly placeholder?: string
	readonly 'aria-label'?: string
	readonly fullWidth?: boolean
	readonly readOnly?: boolean
	readonly disabled?: boolean
	readonly preset?: MathPreset
	readonly features?: Partial<MathFeatures>
	readonly liveValidation?: LiveValidation
	readonly staleFeedback?: InputFrameProps['staleFeedback']
	readonly validateDomainValue?: ExpressionDomainValidator
}

function ExpressionInputBase({ fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, readOnly = false, disabled = false, preset, features, interpretationSettings, expressionSettings, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: ExpressionInputProps) {
	const math = useMathNotation()
	const store = useFormStore()
	const settings = { interpretationSettings, expressionSettings }
	const options = useRef({ notation: math.notation, settings, validateDomainValue })
	options.current = { notation: math.notation, settings, validateDomainValue }
	const definition = useMemo(() => createExpressionFieldDefinition(liveValidation, () => options.current), [liveValidation])
	const { inputState, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly, disabled, feedbackDependencies })

	// Preserve the draft during editing and preserve the canonical value when refreshing loaded work.
	const previousMath = useRef(math)
	useEffect(() => {
		if (previousMath.current === math) return
		previousMath.current = math
		if (inputState.edited) setInputState(current => current)
		else store.rehydrateFieldInput(fieldId)
	}, [fieldId, inputState.edited, math, setInputState, store])

	const id = useId()
	const labelId = label == null || label === '' ? undefined : `${id}-label`
	const feedbackId = `${id}-feedback`
	const { message, tone, stale, invalid } = getFeedbackPresentation(feedback)
	const describedBy = !stale && message != null && message !== false && message !== '' ? feedbackId : undefined
	const defaultPlaceholder = useTextTranslation({ ...mathMessages, id: 'placeholder', source: 'Enter an expression' })
	const [warningFlashKey, setWarningFlashKey] = useState<number>()

	return <InputFrame label={label} labelId={labelId} prefix={prefix} fullWidth={fullWidth} disabled={disabled}
		filled={!isEmptyExpressionValue(inputState.value)}
		feedback={message} feedbackId={feedbackId} feedbackTone={tone} feedbackStale={stale}
		staleFeedback={staleFeedback} warningFlashKey={warningFlashKey}>
		<ExpressionEditor draft={inputState.value} setDraft={value => setInputState(current => ({ ...current, value, edited: true }))}
			notation={math.notation} features={resolveMathFeatures(preset, features)} readOnly={readOnly} disabled={disabled}
			ariaLabel={ariaLabel ?? (labelId ? undefined : defaultPlaceholder)} labelId={ariaLabel ? undefined : labelId}
			placeholder={placeholder ?? defaultPlaceholder} describedBy={describedBy} invalid={invalid}
			validating={validationState.status === 'validating'} onRejectedPaste={() => setWarningFlashKey(key => (key ?? 0) + 1)}
			decimal={new Intl.NumberFormat(math.locale).formatToParts(1.1).find(part => part.type === 'decimal')?.value ?? '.'} />
	</InputFrame>
}

export const ExpressionInput = withTranslation(ExpressionInputBase, {
	tag: 'expression-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
