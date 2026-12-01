import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import type { Unit, UnitInputData } from '@step-wise/physics-core'
import { type UnitInputValue, UnitType } from '@step-wise/physics-value-types'

import { hydrateUnit, isFactorPowerValid, normalizeUnit } from './draft.ts'

export const unitMessages = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['unit'], allowMissingProvider: true } as const

type UnitFieldDefinition = FormFieldDefinition<string, UnitInputValue, Unit>
export type UnitDomainValidator = NonNullable<UnitFieldDefinition['validateDomainValue']>

export function getUnitInterpretationErrorFeedback(code: unknown) {
	if (code === 'EmptyUnitFactor') return <Translation {...unitMessages} id="missingFactor">Fill in the missing unit factor.</Translation>
	if (code === 'InvalidPower' || code === 'MinusSign') {
		return <Translation {...unitMessages} id="invalidPower">Enter a positive whole number as the unit exponent.</Translation>
	}
	return <Translation {...unitMessages} id="invalid">Enter a valid unit.</Translation>
}

export function getUnitValidationFeedback(unit: Unit, { numerator = [], denominator = [] }: UnitInputData, required: boolean) {
	if (required && unit.isEmpty()) return <Translation {...unitMessages} id="required">Enter a unit.</Translation>
	if ([...numerator, ...denominator].some(({ power }) => power && !isFactorPowerValid(power))) {
		return getUnitInterpretationErrorFeedback('InvalidPower')
	}
}

// Set up the definition for a UnitField to give to the Form.
export function createUnitFieldDefinition({ required, liveValidation }: { required: boolean, liveValidation: LiveValidation }, validateDomainValue?: UnitDomainValidator): UnitFieldDefinition {
	return {
		defaultInputValue: { type: UnitType, value: {} },
		hydrateInput: ({ value }) => hydrateUnit(value),
		normalizeInput: draft => ({ type: UnitType, value: normalizeUnit(draft) }),
		isInputValueEmpty: ({ value }) => !value.numerator?.length && !value.denominator?.length,
		liveValidation,
		getInterpretationErrorFeedback: error => getUnitInterpretationErrorFeedback(error instanceof Error && 'code' in error ? error.code : undefined),
		validateDomainValue: data => {
			const feedback = getUnitValidationFeedback(data.domainValue, data.inputValue.value, required)
			return feedback ? { valid: false, feedback } : validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
