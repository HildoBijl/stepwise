import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'

import { type FormFieldId, type FormSectionId, type LiveValidation, useFormStore } from '@step-wise/form'
import { type InputFieldFeedbackOptions, type InputFrameProps, InputFrame, getFeedbackPresentation, useInputField } from '@step-wise/input-components'
import { isEmptyExpressionValue } from '@step-wise/math-input-value'

import { type MathFeatures, type MathPreset, resolveMathFeatures, useMathNotation } from '../settings/index.ts'
import { MathEditor } from '../editor/index.ts'

import { type MathDomainValidator, type MathInputKind, type MathInputSettings, createMathFieldDefinition } from './fieldDefinition.tsx'

export interface MathInputProps<TKind extends MathInputKind> extends InputFieldFeedbackOptions, MathInputSettings {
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
	readonly validateDomainValue?: MathDomainValidator<TKind>
}

export function MathInput<TKind extends MathInputKind>({ kind, defaultPlaceholder, fieldId, sectionId, label, prefix, placeholder, 'aria-label': ariaLabel, fullWidth, readOnly: fieldReadOnly = false, disabled = false, preset, features, interpretationSettings, expressionSettings, feedbackDependencies, liveValidation = false, staleFeedback, validateDomainValue }: MathInputProps<TKind> & { kind: TKind, defaultPlaceholder: string }) {
	const equation = kind === 'Equation'
	const math = useMathNotation()
	const store = useFormStore()
	const settings = { interpretationSettings, expressionSettings }
	const options = useRef({ notation: math.notation, settings, validateDomainValue })
	options.current = { notation: math.notation, settings, validateDomainValue }
	const definition = useMemo(() => createMathFieldDefinition(kind, liveValidation, () => options.current), [kind, liveValidation])
	const { inputState, readOnly, setInputState, feedback, validationState } = useInputField({ fieldId, sectionId, definition, readOnly: fieldReadOnly, disabled, feedbackDependencies })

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
	const [warningFlashKey, setWarningFlashKey] = useState<number>()

	return <InputFrame
		label={label}
		labelId={labelId}
		prefix={prefix}
		fullWidth={equation || fullWidth}
		disabled={disabled}
		filled={!isEmptyExpressionValue(inputState.value)}
		feedback={message}
		feedbackId={feedbackId}
		feedbackTone={tone}
		feedbackStale={stale}
		staleFeedback={staleFeedback}
		warningFlashKey={warningFlashKey}>
		<MathEditor
			centered={equation}
			allowEquals={equation}
			draft={inputState.value}
			setDraft={value => setInputState(current => ({ ...current, value, edited: true }))}
			notation={math.notation}
			features={resolveMathFeatures(preset, features)}
			readOnly={readOnly}
			disabled={disabled}
			ariaLabel={ariaLabel ?? (labelId ? undefined : defaultPlaceholder)}
			labelId={ariaLabel ? undefined : labelId}
			placeholder={placeholder ?? defaultPlaceholder}
			describedBy={describedBy}
			invalid={invalid}
			validating={validationState.status === 'validating'}
			onRejectedPaste={() => setWarningFlashKey(key => (key ?? 0) + 1)}
			decimal={new Intl.NumberFormat(math.locale).formatToParts(1.1).find(part => part.type === 'decimal')?.value ?? '.'} />
	</InputFrame>
}
