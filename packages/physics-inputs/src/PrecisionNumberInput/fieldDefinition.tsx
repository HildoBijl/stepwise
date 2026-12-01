import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import type { PrecisionNumber, PrecisionNumberInputData } from '@step-wise/physics-core'
import { type PrecisionNumberInputValue, PrecisionNumberType } from '@step-wise/physics-value-types'

import type { EditingOptions, EditorDraft } from './editing.ts'

export const precisionNumberMessages = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['precisionNumber'], allowMissingProvider: true } as const

type PrecisionNumberFieldDefinition = FormFieldDefinition<EditorDraft, PrecisionNumberInputValue, PrecisionNumber>
export type PrecisionNumberDomainValidator = NonNullable<PrecisionNumberFieldDefinition['validateDomainValue']>

export function hydratePrecisionNumber({ number = '', power = '' }: PrecisionNumberInputData): EditorDraft {
	return { number, power }
}

export function normalizePrecisionNumber({ number, power }: EditorDraft): PrecisionNumberInputData {
	return { ...(number && { number }), ...(power && { power }) }
}

export function getPrecisionNumberInterpretationErrorFeedback(code: unknown) {
	if (code === 'Empty') return <Translation {...precisionNumberMessages} id="required">Enter a number.</Translation>
	if (code === 'OutOfRange') return <Translation {...precisionNumberMessages} id="outOfRange">Enter a number within the supported range.</Translation>
	return <Translation {...precisionNumberMessages} id="invalid">Enter a valid number.</Translation>
}

export function getPrecisionNumberValidationFeedback(value: PrecisionNumber, draft: EditorDraft, { positive, allowPower }: EditingOptions) {
	if (!Number.isFinite(value.number)) return getPrecisionNumberInterpretationErrorFeedback('OutOfRange')
	if (positive && draft.number.startsWith('-')) return <Translation {...precisionNumberMessages} id="nonNegative">Enter zero or a positive number.</Translation>
	if (!allowPower && draft.power) return <Translation {...precisionNumberMessages} id="powerNotAllowed">Enter a number without a power of ten.</Translation>
}

// Set up a definition for the input field, based on various options.
export function createPrecisionNumberFieldDefinition({ liveValidation, ...editing }: EditingOptions & { liveValidation: LiveValidation }, validateDomainValue?: PrecisionNumberDomainValidator): PrecisionNumberFieldDefinition {
	return {
		defaultInputValue: { type: PrecisionNumberType, value: {} },
		hydrateInput: ({ value }) => hydratePrecisionNumber(value),
		normalizeInput: draft => ({ type: PrecisionNumberType, value: normalizePrecisionNumber(draft) }),
		isInputValueEmpty: ({ value }) => !value.number && !value.power,
		liveValidation,
		getInterpretationErrorFeedback: error => getPrecisionNumberInterpretationErrorFeedback(error instanceof Error && 'code' in error ? error.code : undefined),
		validateDomainValue: data => {
			const feedback = getPrecisionNumberValidationFeedback(data.domainValue, data.inputState, editing)
			return feedback ? { valid: false, feedback } : validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
