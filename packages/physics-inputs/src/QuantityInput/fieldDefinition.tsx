import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { type Quantity, QuantityInterpretationError } from '@step-wise/physics-core'
import { type QuantityInputValue, QuantityType } from '@step-wise/physics-value-types'

import type { EditingOptions } from '../PrecisionNumberInput/editing.ts'
import { getPrecisionNumberInterpretationErrorFeedback, getPrecisionNumberValidationFeedback, hydratePrecisionNumber, normalizePrecisionNumber } from '../PrecisionNumberInput/fieldDefinition.tsx'
import { hydrateUnit, normalizeUnit } from '../UnitInput/draft.ts'
import { getUnitInterpretationErrorFeedback, getUnitValidationFeedback } from '../UnitInput/fieldDefinition.tsx'

import type { QuantityDraft } from './editing.ts'

export const quantityMessages = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['quantity'], allowMissingProvider: true } as const

type QuantityFieldDefinition = FormFieldDefinition<QuantityDraft, QuantityInputValue, Quantity>
export type QuantityDomainValidator = NonNullable<QuantityFieldDefinition['validateDomainValue']>

// Set up a definition for the input field, based on various options.
export function createQuantityFieldDefinition({ requireUnit, liveValidation, ...editing }: EditingOptions & { requireUnit: boolean, liveValidation: LiveValidation }, validateDomainValue?: QuantityDomainValidator): QuantityFieldDefinition {
	return {
		defaultInputValue: { type: QuantityType, value: { value: {} } },
		hydrateInput: ({ value: quantityData }) => ({ value: hydratePrecisionNumber(quantityData.value), unit: hydrateUnit(quantityData.unit ?? {}) }),
		normalizeInput: ({ value, unit }) => {
			const normalizedUnit = normalizeUnit(unit)
			return { type: QuantityType, value: { value: normalizePrecisionNumber(value), ...(Object.keys(normalizedUnit).length && { unit: normalizedUnit }) } }
		},
		isInputValueEmpty: ({ value: { value, unit } }) => !value.number && !value.power && !unit?.numerator?.length && !unit?.denominator?.length,
		liveValidation,
		getInterpretationErrorFeedback: error => {
			if (!(error instanceof QuantityInterpretationError)) return <Translation {...quantityMessages} id="invalid">Enter a valid quantity.</Translation>
			return error.part === 'value' ? getPrecisionNumberInterpretationErrorFeedback(error.code) : getUnitInterpretationErrorFeedback(error.code)
		},
		validateDomainValue: data => {
			const feedback = getPrecisionNumberValidationFeedback(data.domainValue.value, data.inputState.value, editing) ?? getUnitValidationFeedback(data.domainValue.unit, data.inputValue.value.unit ?? {}, requireUnit)
			return feedback ? { valid: false, feedback } : validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
