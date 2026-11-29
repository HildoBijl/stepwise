import type { FormFieldDefinition } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import type { PrecisionNumber } from '@step-wise/physics-core'
import { type PrecisionNumberInputValue, PrecisionNumberType } from '@step-wise/physics-value-types'

import type { EditorDraft } from './editing.ts'

export const precisionNumberMessages = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['precisionNumber'], allowMissingProvider: true } as const

type PrecisionNumberFieldDefinition = FormFieldDefinition<EditorDraft, PrecisionNumberInputValue, PrecisionNumber>
export type PrecisionNumberDomainValidator = NonNullable<PrecisionNumberFieldDefinition['validateDomainValue']>

// Set up a definition for the input field, based on various options.
export function createPrecisionNumberFieldDefinition(positive: boolean, allowPower: boolean, validateDomainValue?: PrecisionNumberDomainValidator): PrecisionNumberFieldDefinition {
	return {
		defaultInputValue: { type: PrecisionNumberType, value: {} },
		hydrateInput: ({ value }) => ({ number: value.number ?? '', power: value.power ?? '' }),
		normalizeInput: ({ number, power }) => ({
			type: PrecisionNumberType,
			value: { ...(number && { number }), ...(power && { power }) },
		}),
		isInputValueEmpty: ({ value }) => !value.number && !value.power,
		getInterpretationErrorFeedback: () => <Translation {...precisionNumberMessages} id="invalid">Enter a valid number.</Translation>,
		validateDomainValue: data => {
			if (!Number.isFinite(data.domainValue.number)) return { valid: false, feedback: <Translation {...precisionNumberMessages} id="outOfRange">Enter a number within the supported range.</Translation> }
			if (positive && data.inputState.number.startsWith('-')) return { valid: false, feedback: <Translation {...precisionNumberMessages} id="nonNegative">Enter zero or a positive number.</Translation> }
			if (!allowPower && data.inputState.power !== '') return { valid: false, feedback: <Translation {...precisionNumberMessages} id="powerNotAllowed">Enter a number without a power of ten.</Translation> }
			return validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
